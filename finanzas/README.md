# Finanzas por voz (piloto en Telegram)

Le mandas un audio o un texto al bot, por ejemplo *"me pagaron 450 mil por el mantenimiento de la panadería"*,
y queda registrado: tipo, monto, fuente (refrigeración, Instagram, startups, hogar, personal) y categoría.
También registra deudas y pendientes, y responde preguntas como *"¿cómo voy este mes?"*.

El panel web muestra ingresos y gastos de los últimos 6 meses, gastos por categoría, resultados por fuente,
deudas, pendientes, alertas, la proyección hacia la meta y consejos generados con IA.

## Qué necesitas (una sola vez)

1. **Bot de Telegram**: en Telegram, habla con `@BotFather` → `/newbot` → copia el token.
2. **Clave de Claude**: console.anthropic.com → API Keys.
3. **Clave de Groq** (para pasar el audio a texto, tiene plan gratis): console.groq.com → API Keys.
4. Copia `.env.example` a `.env` y llena los valores.

## Correrlo

```bash
cd finanzas
pip install -r requirements.txt
python main.py
```

Abre el bot en Telegram, escribe `/start`, copia tu ID en `TELEGRAM_ALLOWED_IDS` del `.env` y reinicia.
El panel queda en `http://localhost:8000/?token=TU_PANEL_TOKEN`.

Para tenerlo encendido 24/7, súbelo a Railway, Render o Fly.io con el `Dockerfile`. Monta un volumen en `/data`
para no perder la base de datos y pon `PANEL_URL` con la dirección pública.

## Comandos del bot

| Comando | Qué hace |
|---|---|
| audio o texto | Registra movimientos, deudas y pendientes, o responde la pregunta |
| `/resumen` | Resumen del mes |
| `/consejo [pregunta]` | Consejo según tus números y tu meta |
| `/deudas` | Lista de deudas |
| `/pendientes`, `/hecho N` | Tareas pendientes |
| `/deshacer` | Borra el último movimiento |
| `/panel` | Enlace al panel |

## Tu meta

Edita `perfil.json`: edad, fecha meta, patrimonio objetivo (por defecto $1.000 millones COP),
ingreso pasivo objetivo, porcentaje de ahorro y tu visión. Los consejos y las proyecciones salen de ahí.

## Paso a WhatsApp (cuando haga falta)

La lógica (`ia.py`, `db.py`, `metricas.py`) es independiente del canal. Para WhatsApp solo hay que agregar
un webhook de WhatsApp Cloud API (Meta) que reciba el audio y llame las mismas funciones.

## Versión sin configuración (claude.ai)

`app-claude.html` es la misma idea publicada como página en claude.ai: dictado por voz, interpretación con Claude
y datos guardados en tu cuenta, sin claves ni servidor. Incluye el panel y el plan 27→30.
