"""Panel web: métricas, gráficas, deudas, pendientes y consejos."""
import asyncio
import os

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse

import db
import ia
import metricas

app = FastAPI(title="Finanzas")
STATIC = os.path.join(os.path.dirname(__file__), "panel.html")


def _check(token: str):
    esperado = os.getenv("PANEL_TOKEN", "")
    if esperado and token != esperado:
        raise HTTPException(status_code=401, detail="Token inválido")


@app.on_event("startup")
def _startup():
    db.init()


@app.get("/")
def index():
    return FileResponse(STATIC)


@app.get("/chart.js")
def chartjs():
    return FileResponse(os.path.join(os.path.dirname(__file__), "chart.umd.min.js"), media_type="text/javascript")


@app.get("/api/resumen")
def api_resumen(token: str = Query("")):
    _check(token)
    return metricas.resumen()


@app.get("/api/movimientos")
def api_movimientos(token: str = Query(""), desde: str | None = None):
    _check(token)
    return db.movimientos(desde)


@app.post("/api/pendientes/{pid}/hecho")
def api_hecho(pid: int, token: str = Query("")):
    _check(token)
    return {"ok": db.marcar_hecho(pid)}


@app.post("/api/registrar")
async def api_registrar(payload: dict, token: str = Query("")):
    """Registrar por texto desde el panel (mismo flujo que el bot)."""
    _check(token)
    texto = (payload.get("texto") or "").strip()
    if not texto:
        raise HTTPException(400, "Texto vacío")
    res = await asyncio.to_thread(ia.interpretar, texto)
    for m in res["movimientos"]:
        db.add_movimiento(m, texto)
        if m["tipo"] == "pago_deuda" and m["deuda_nombre"]:
            db.abonar_deuda(m["deuda_nombre"], m["monto"])
    for d in res["deudas"]:
        db.upsert_deuda(d["nombre"], d["saldo"] or None, d["estado"], d["notas"] or None)
    for p in res["pendientes"]:
        db.add_pendiente(p["texto"], p["area"], p["responsable"])
    return res


@app.get("/api/consejo")
async def api_consejo(token: str = Query(""), pregunta: str = ""):
    _check(token)
    texto = await asyncio.to_thread(ia.aconsejar, metricas.resumen(), pregunta, metricas.perfil()["vision"])
    return {"consejo": texto}
