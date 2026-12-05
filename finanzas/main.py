"""Arranca el bot de Telegram y el panel web en un solo proceso."""
import asyncio
import logging
import os

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

import uvicorn  # noqa: E402

import db  # noqa: E402
from bot import build_app  # noqa: E402
from web import app as web_app  # noqa: E402

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")


async def main():
    db.init()
    server = uvicorn.Server(uvicorn.Config(web_app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")), log_level="info"))
    tg = build_app() if os.getenv("TELEGRAM_BOT_TOKEN") else None
    if tg:
        await tg.initialize()
        await tg.start()
        await tg.updater.start_polling()
    else:
        logging.warning("Sin TELEGRAM_BOT_TOKEN: solo corre el panel.")
    try:
        await server.serve()
    finally:
        if tg:
            await tg.updater.stop()
            await tg.stop()
            await tg.shutdown()


if __name__ == "__main__":
    asyncio.run(main())
