"""Bot de Telegram: registra finanzas por audio o texto."""
import asyncio
import logging
import os

from telegram import Update
from telegram.constants import ParseMode
from telegram.ext import Application, CommandHandler, ContextTypes, MessageHandler, filters

import db
import ia
import metricas

log = logging.getLogger("bot")
ALLOWED = {int(x) for x in os.getenv("TELEGRAM_ALLOWED_IDS", "").replace(" ", "").split(",") if x}
PANEL_URL = os.getenv("PANEL_URL", "")
PANEL_TOKEN = os.getenv("PANEL_TOKEN", "")


def pesos(x: float) -> str:
    return f"${x:,.0f}".replace(",", ".")


def autorizado(update: Update) -> bool:
    uid = update.effective_user.id if update.effective_user else 0
    return not ALLOWED or uid in ALLOWED


async def enviar(update: Update, texto: str):
    try:
        await update.message.reply_text(texto, parse_mode=ParseMode.MARKDOWN)
    except Exception:
        await update.message.reply_text(texto)


async def cmd_start(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    uid = update.effective_user.id
    await enviar(update, (
        "💰 *Tu asistente de finanzas*\n\n"
        "Mándame un *audio* o texto, por ejemplo:\n"
        "• _Me pagaron 450 mil por el mantenimiento de la panadería_\n"
        "• _Gasté 80 mil en gasolina para la van_\n"
        "• _La deuda de la moto es de 6 millones, está castigada_\n"
        "• _Pendiente: cotizar contrato con Postobón_\n"
        "• _¿Cómo voy este mes?_\n\n"
        "Comandos: /resumen /consejo /deudas /pendientes /hecho N /deshacer /panel\n\n"
        f"Tu ID de Telegram: `{uid}`"
    ))


async def procesar_texto(update: Update, texto: str):
    try:
        res = await asyncio.to_thread(ia.interpretar, texto)
    except Exception as e:
        log.exception("interpretar")
        await enviar(update, f"No pude interpretar el mensaje: {e}")
        return

    lineas = []
    for m in res["movimientos"]:
        db.add_movimiento(m, texto)
        signo = "➕" if m["tipo"] == "ingreso" else "➖"
        lineas.append(f"{signo} {m['tipo']} {pesos(m['monto'])} · {m['fuente']} / {m['categoria']} — {m['descripcion']}")
        if m["tipo"] == "pago_deuda" and m["deuda_nombre"]:
            nombre, saldo = db.abonar_deuda(m["deuda_nombre"], m["monto"])
            if nombre:
                lineas.append(f"   ↳ {nombre}: queda {pesos(saldo)}")
    for d in res["deudas"]:
        db.upsert_deuda(d["nombre"], d["saldo"] or None, d["estado"], d["notas"] or None)
        lineas.append(f"📌 Deuda {d['nombre']}: {pesos(d['saldo'])} ({d['estado']})")
    for p in res["pendientes"]:
        pid = db.add_pendiente(p["texto"], p["area"], p["responsable"])
        lineas.append(f"☑️ #{pid} {p['texto']} ({p['responsable']})")

    if lineas:
        await enviar(update, "✅ Registrado:\n" + "\n".join(lineas))

    if res["es_pregunta"]:
        await update.message.chat.send_action("typing")
        datos = metricas.resumen()
        try:
            resp = await asyncio.to_thread(ia.aconsejar, datos, res["pregunta"], metricas.perfil()["vision"])
        except Exception as e:
            resp = f"No pude generar la respuesta: {e}"
        await enviar(update, resp)
    elif not lineas:
        await enviar(update, "No encontré montos ni tareas en el mensaje. Dime algo como: _gasté 50 mil en almuerzo_.")


async def on_text(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if not autorizado(update):
        return
    await update.message.chat.send_action("typing")
    await procesar_texto(update, update.message.text)


async def on_voice(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if not autorizado(update):
        return
    await update.message.chat.send_action("typing")
    media = update.message.voice or update.message.audio
    f = await ctx.bot.get_file(media.file_id)
    audio = bytes(await f.download_as_bytearray())
    try:
        texto = await asyncio.to_thread(ia.transcribir, audio)
    except Exception as e:
        log.exception("transcribir")
        await enviar(update, f"No pude transcribir el audio: {e}")
        return
    await enviar(update, f"🎙️ _{texto}_")
    await procesar_texto(update, texto)


async def cmd_resumen(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if autorizado(update):
        await enviar(update, metricas.texto_resumen(metricas.resumen()))


async def cmd_consejo(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if not autorizado(update):
        return
    await update.message.chat.send_action("typing")
    pregunta = " ".join(ctx.args) if ctx.args else ""
    try:
        resp = await asyncio.to_thread(ia.aconsejar, metricas.resumen(), pregunta, metricas.perfil()["vision"])
    except Exception as e:
        resp = f"No pude generar el consejo: {e}"
    await enviar(update, resp)


async def cmd_deudas(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if not autorizado(update):
        return
    ds = db.deudas()
    if not ds:
        await enviar(update, "No hay deudas registradas. Dime: _la deuda del celular es de 1.5 millones, en mora_.")
        return
    total = sum(d["saldo"] for d in ds)
    txt = "\n".join(f"• {d['nombre']}: {pesos(d['saldo'])} ({d['estado']})" for d in ds)
    await enviar(update, f"*Deudas* — total {pesos(total)}\n{txt}")


async def cmd_pendientes(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if not autorizado(update):
        return
    ps = db.pendientes()
    if not ps:
        await enviar(update, "Sin pendientes 🎉")
        return
    txt = "\n".join(f"#{p['id']} {p['texto']} — {p['area']} ({p['responsable']})" for p in ps)
    await enviar(update, f"*Pendientes*\n{txt}\n\nMárcalos con /hecho N")


async def cmd_hecho(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if not autorizado(update):
        return
    try:
        pid = int(ctx.args[0].lstrip("#"))
    except (IndexError, ValueError):
        await enviar(update, "Uso: /hecho 3")
        return
    await enviar(update, "✅ Hecho" if db.marcar_hecho(pid) else "No encontré ese pendiente.")


async def cmd_deshacer(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if not autorizado(update):
        return
    m = db.delete_last_movimiento()
    await enviar(update, f"↩️ Borré: {m['tipo']} {pesos(m['monto'])} — {m['descripcion']}" if m else "No hay nada que borrar.")


async def cmd_panel(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if not autorizado(update):
        return
    if PANEL_URL:
        await update.message.reply_text(f"{PANEL_URL.rstrip('/')}/?token={PANEL_TOKEN}")
    else:
        await enviar(update, "Configura PANEL_URL en el archivo .env para tener el enlace al panel.")


def build_app() -> Application:
    app = Application.builder().token(os.environ["TELEGRAM_BOT_TOKEN"]).build()
    app.add_handler(CommandHandler("start", cmd_start))
    app.add_handler(CommandHandler("resumen", cmd_resumen))
    app.add_handler(CommandHandler("consejo", cmd_consejo))
    app.add_handler(CommandHandler("deudas", cmd_deudas))
    app.add_handler(CommandHandler("pendientes", cmd_pendientes))
    app.add_handler(CommandHandler("hecho", cmd_hecho))
    app.add_handler(CommandHandler("deshacer", cmd_deshacer))
    app.add_handler(CommandHandler("panel", cmd_panel))
    app.add_handler(MessageHandler(filters.VOICE | filters.AUDIO, on_voice))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, on_text))
    return app
