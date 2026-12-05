"""Almacenamiento en SQLite: movimientos, deudas, pendientes y metas."""
import os
import sqlite3
from contextlib import contextmanager
from datetime import date

DB_PATH = os.getenv("DB_PATH", os.path.join(os.path.dirname(__file__), "finanzas.db"))

SCHEMA = """
CREATE TABLE IF NOT EXISTS movimientos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('ingreso','gasto','ahorro','inversion','pago_deuda')),
    monto REAL NOT NULL,
    categoria TEXT NOT NULL,
    fuente TEXT NOT NULL,
    descripcion TEXT,
    texto_original TEXT,
    creado TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS deudas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    saldo REAL NOT NULL DEFAULT 0,
    estado TEXT NOT NULL DEFAULT 'en_mora',
    notas TEXT,
    actualizado TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS pendientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    texto TEXT NOT NULL,
    area TEXT NOT NULL DEFAULT 'personal',
    responsable TEXT NOT NULL DEFAULT 'yo',
    hecho INTEGER NOT NULL DEFAULT 0,
    creado TEXT DEFAULT CURRENT_TIMESTAMP
);
"""


@contextmanager
def conn():
    c = sqlite3.connect(DB_PATH)
    c.row_factory = sqlite3.Row
    try:
        yield c
        c.commit()
    finally:
        c.close()


def init():
    with conn() as c:
        c.executescript(SCHEMA)


def add_movimiento(m: dict, texto_original: str = "") -> int:
    with conn() as c:
        cur = c.execute(
            "INSERT INTO movimientos (fecha,tipo,monto,categoria,fuente,descripcion,texto_original)"
            " VALUES (?,?,?,?,?,?,?)",
            (
                m.get("fecha") or date.today().isoformat(),
                m["tipo"],
                float(m["monto"]),
                m.get("categoria", "otros"),
                m.get("fuente", "personal"),
                m.get("descripcion", ""),
                texto_original,
            ),
        )
        return cur.lastrowid


def delete_last_movimiento():
    with conn() as c:
        row = c.execute("SELECT * FROM movimientos ORDER BY id DESC LIMIT 1").fetchone()
        if row:
            c.execute("DELETE FROM movimientos WHERE id=?", (row["id"],))
        return dict(row) if row else None


def movimientos(desde: str | None = None):
    with conn() as c:
        if desde:
            rows = c.execute("SELECT * FROM movimientos WHERE fecha>=? ORDER BY fecha DESC, id DESC", (desde,))
        else:
            rows = c.execute("SELECT * FROM movimientos ORDER BY fecha DESC, id DESC")
        return [dict(r) for r in rows.fetchall()]


def upsert_deuda(nombre: str, saldo: float | None = None, estado: str | None = None, notas: str | None = None):
    with conn() as c:
        row = c.execute("SELECT * FROM deudas WHERE lower(nombre)=lower(?)", (nombre,)).fetchone()
        if row:
            c.execute(
                "UPDATE deudas SET saldo=COALESCE(?,saldo), estado=COALESCE(?,estado),"
                " notas=COALESCE(?,notas), actualizado=CURRENT_TIMESTAMP WHERE id=?",
                (saldo, estado, notas, row["id"]),
            )
        else:
            c.execute(
                "INSERT INTO deudas (nombre,saldo,estado,notas) VALUES (?,?,?,?)",
                (nombre, saldo or 0, estado or "en_mora", notas),
            )


def abonar_deuda(nombre: str, monto: float):
    with conn() as c:
        row = c.execute("SELECT * FROM deudas WHERE lower(nombre) LIKE lower(?)", (f"%{nombre}%",)).fetchone()
        if row:
            nuevo = max(0.0, row["saldo"] - monto)
            c.execute(
                "UPDATE deudas SET saldo=?, estado=?, actualizado=CURRENT_TIMESTAMP WHERE id=?",
                (nuevo, "pagada" if nuevo == 0 else "pagando", row["id"]),
            )
            return row["nombre"], nuevo
    return None, None


def deudas():
    with conn() as c:
        return [dict(r) for r in c.execute("SELECT * FROM deudas ORDER BY saldo DESC").fetchall()]


def add_pendiente(texto: str, area: str = "personal", responsable: str = "yo") -> int:
    with conn() as c:
        return c.execute(
            "INSERT INTO pendientes (texto,area,responsable) VALUES (?,?,?)", (texto, area, responsable)
        ).lastrowid


def pendientes(incluir_hechos: bool = False):
    with conn() as c:
        q = "SELECT * FROM pendientes" + ("" if incluir_hechos else " WHERE hecho=0") + " ORDER BY id DESC"
        return [dict(r) for r in c.execute(q).fetchall()]


def marcar_hecho(pid: int) -> bool:
    with conn() as c:
        return c.execute("UPDATE pendientes SET hecho=1 WHERE id=?", (pid,)).rowcount > 0
