"""Transcripción de audio (Whisper vía Groq) e interpretación/consejos con Claude."""
import json
import os
from datetime import date

import anthropic
import httpx

MODEL = os.getenv("CLAUDE_MODEL", "claude-opus-5-5")
_client = None


def _cli():
    global _client
    if _client is None:
        _client = anthropic.Anthropic()
    return _client

FUENTES = ["refrigeracion", "instagram", "startups", "personal", "hogar"]
CATEGORIAS = [
    "ventas_servicios", "contratos", "repuestos_materiales", "herramienta", "transporte_gasolina",
    "nomina_tecnicos", "publicidad", "software_suscripciones", "comida", "mercado", "arriendo_servicios",
    "hijo", "salud", "ropa_cuidado", "entretenimiento", "deudas", "educacion", "ahorro_inversion", "otros",
]

SCHEMA = {
    "type": "object",
    "properties": {
        "movimientos": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "tipo": {"type": "string", "enum": ["ingreso", "gasto", "ahorro", "inversion", "pago_deuda"]},
                    "monto": {"type": "number"},
                    "categoria": {"type": "string", "enum": CATEGORIAS},
                    "fuente": {"type": "string", "enum": FUENTES},
                    "descripcion": {"type": "string"},
                    "fecha": {"type": "string"},
                    "deuda_nombre": {"type": "string"},
                },
                "required": ["tipo", "monto", "categoria", "fuente", "descripcion", "fecha", "deuda_nombre"],
                "additionalProperties": False,
            },
        },
        "deudas": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "nombre": {"type": "string"},
                    "saldo": {"type": "number"},
                    "estado": {"type": "string", "enum": ["en_mora", "castigada", "negociando", "pagando", "pagada"]},
                    "notas": {"type": "string"},
                },
                "required": ["nombre", "saldo", "estado", "notas"],
                "additionalProperties": False,
            },
        },
        "pendientes": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "texto": {"type": "string"},
                    "area": {"type": "string", "enum": FUENTES},
                    "responsable": {"type": "string", "enum": ["yo", "esposa", "delegar"]},
                },
                "required": ["texto", "area", "responsable"],
                "additionalProperties": False,
            },
        },
        "es_pregunta": {"type": "boolean"},
        "pregunta": {"type": "string"},
    },
    "required": ["movimientos", "deudas", "pendientes", "es_pregunta", "pregunta"],
    "additionalProperties": False,
}

SISTEMA_PARSER = """Eres el asistente financiero personal de un emprendedor colombiano (Medellín). \
Recibes mensajes cortos, muchas veces transcritos de audio y con errores, y los conviertes en registros.

Reglas:
- Montos en pesos colombianos (COP). "80 mil" = 80000, "1.2 palos"/"un millón doscientos" = 1200000, "una luca" = 1000.
- fuente: refrigeracion (su empresa de refrigeración: servicios, mantenimientos, repuestos, técnicos, contratos), \
instagram (cuentas de Instagram), startups (plataformas en construcción), hogar (casa, mercado, hijo, esposa), \
personal (lo demás).
- Un pago a una deuda es tipo pago_deuda con deuda_nombre; en otro caso deuda_nombre = "".
- Si menciona una deuda existente (saldo, estado), agrégala en "deudas".
- Tareas o cosas por hacer van en "pendientes"; responsable "esposa" si dice que lo haga ella, "delegar" si se puede pagar a alguien.
- fecha en formato YYYY-MM-DD; si no la dice, usa la de hoy. "ayer" = hoy menos un día.
- Si el mensaje es una consulta o pide consejo (no un registro), es_pregunta = true y copia la pregunta. Si no, pregunta = "".
- No inventes montos. Si no hay monto claro, no crees el movimiento."""


def _crear(**kwargs):
    """Llamada a Claude con fallback del lado del servidor si el modelo declina."""
    resp = _cli().beta.messages.create(
        model=MODEL,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        **kwargs,
    )
    if resp.stop_reason == "refusal":
        raise RuntimeError("El modelo no pudo procesar este mensaje.")
    return resp


def transcribir(audio_bytes: bytes, nombre: str = "audio.ogg") -> str:
    key = os.getenv("GROQ_API_KEY")
    if not key:
        raise RuntimeError("Falta GROQ_API_KEY para transcribir audios.")
    r = httpx.post(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        headers={"Authorization": f"Bearer {key}"},
        data={"model": os.getenv("WHISPER_MODEL", "whisper-large-v3-turbo"), "language": "es"},
        files={"file": (nombre, audio_bytes, "audio/ogg")},
        timeout=120,
    )
    r.raise_for_status()
    return r.json()["text"].strip()


def interpretar(texto: str) -> dict:
    resp = _crear(
        max_tokens=4000,
        system=SISTEMA_PARSER,
        output_config={"effort": "low", "format": {"type": "json_schema", "schema": SCHEMA}},
        messages=[{"role": "user", "content": f"Hoy es {date.today().isoformat()}.\nMensaje: {texto}"}],
    )
    txt = next(b.text for b in resp.content if b.type == "text")
    return json.loads(txt)


SISTEMA_COACH = """Eres un asesor financiero y estratega de negocios directo, práctico y honesto, \
para un emprendedor de 27 años en Medellín, Colombia, casado y con un hijo. Su meta: libertad financiera a los 30.

Principios de tus consejos:
- Basa todo en sus números reales (te llegan en JSON). Si faltan datos, dilo y pide que registre.
- Prioriza: 1) flujo de caja positivo y fondo de emergencia, 2) limpiar el historial crediticio \
(deudas castigadas en Colombia se negocian con descuentos grandes; paz y salvo para salir de centrales de riesgo), \
3) reinvertir en el negocio que más rinde hoy (normalmente la refrigeración), 4) activos que generen ingreso sin él.
- La empresa de refrigeración debe volverse autónoma: procesos, contratos recurrentes de mantenimiento, técnicos, \
métricas por técnico y por van. Señala qué delegar.
- Sobre la familia: propone acuerdos y metas compartidas y tareas concretas que su esposa pueda liderar con autonomía, \
siempre como socia, sin descuidar al hijo. Sugiere pagar ayuda doméstica solo cuando el número lo justifique \
(costo de la ayuda < valor de las horas liberadas puestas a producir).
- Sé concreto: acciones con montos y plazos. Máximo 8 viñetas cortas, en español, sin relleno. \
Formato apto para Telegram (negritas con *texto*)."""


def aconsejar(datos: dict, pregunta: str = "", vision: str = "") -> str:
    contenido = (
        f"Visión: {vision}\n\nMis números (JSON):\n{json.dumps(datos, ensure_ascii=False, default=str)}\n\n"
        + (f"Mi pregunta: {pregunta}" if pregunta else "Dame los consejos más importantes para esta semana.")
    )
    resp = _crear(
        max_tokens=4000,
        system=SISTEMA_COACH,
        output_config={"effort": "medium"},
        messages=[{"role": "user", "content": contenido}],
    )
    return "".join(b.text for b in resp.content if b.type == "text").strip()
