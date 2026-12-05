"""Cálculo de métricas para el panel y para los consejos."""
import json
import os
from collections import defaultdict
from datetime import date

import db


def _p(x: float) -> str:
    return f"${x:,.0f}".replace(",", ".")

PERFIL_PATH = os.path.join(os.path.dirname(__file__), "perfil.json")


def perfil() -> dict:
    with open(PERFIL_PATH, encoding="utf-8") as f:
        return json.load(f)


def _mes(fecha: str) -> str:
    return fecha[:7]


def _ultimos_meses(n: int) -> list[str]:
    hoy = date.today()
    y, m = hoy.year, hoy.month
    out = []
    for _ in range(n):
        out.append(f"{y:04d}-{m:02d}")
        m -= 1
        if m == 0:
            y, m = y - 1, 12
    return list(reversed(out))


def resumen() -> dict:
    p = perfil()
    movs = db.movimientos()
    hoy = date.today()
    mes_actual = hoy.strftime("%Y-%m")
    meses = _ultimos_meses(6)

    por_mes = {m: {"ingreso": 0.0, "gasto": 0.0, "ahorro": 0.0, "inversion": 0.0, "pago_deuda": 0.0} for m in meses}
    fuente_mes = defaultdict(lambda: {"ingreso": 0.0, "gasto": 0.0})
    cat_mes = defaultdict(float)
    total = defaultdict(float)

    for mv in movs:
        mes = _mes(mv["fecha"])
        total[mv["tipo"]] += mv["monto"]
        if mes in por_mes:
            por_mes[mes][mv["tipo"]] += mv["monto"]
        if mes == mes_actual:
            if mv["tipo"] in ("ingreso", "gasto"):
                fuente_mes[mv["fuente"]][mv["tipo"]] += mv["monto"]
            if mv["tipo"] == "gasto":
                cat_mes[mv["categoria"]] += mv["monto"]

    act = por_mes[mes_actual]
    ingreso_mes, gasto_mes = act["ingreso"], act["gasto"]
    neto_mes = ingreso_mes - gasto_mes
    tasa_ahorro = round(100 * neto_mes / ingreso_mes, 1) if ingreso_mes else 0.0

    # Promedios de los meses con datos (para proyectar)
    con_datos = [v for v in por_mes.values() if v["ingreso"] or v["gasto"]]
    prom_ing = sum(v["ingreso"] for v in con_datos) / len(con_datos) if con_datos else 0.0
    prom_gas = sum(v["gasto"] for v in con_datos) / len(con_datos) if con_datos else 0.0
    prom_neto = prom_ing - prom_gas

    patrimonio_liquido = total["ingreso"] - total["gasto"] - total["pago_deuda"]
    deudas = db.deudas()
    deuda_total = sum(d["saldo"] for d in deudas)
    patrimonio_neto = patrimonio_liquido - deuda_total

    fecha_meta = date.fromisoformat(p["fecha_meta"])
    meses_restantes = max(0, (fecha_meta.year - hoy.year) * 12 + fecha_meta.month - hoy.month)
    proyeccion_meta = patrimonio_neto + prom_neto * meses_restantes
    meta = p["meta_patrimonio"]
    ahorro_necesario = (meta - patrimonio_neto) / meses_restantes if meses_restantes else 0

    # Curva de proyección: lo que llevas al ritmo actual vs. lo que necesitas
    curva = []
    for i in range(0, meses_restantes + 1, max(1, meses_restantes // 12 or 1)):
        curva.append({
            "mes": i,
            "ritmo_actual": round(patrimonio_neto + prom_neto * i),
            "necesario": round(patrimonio_neto + ahorro_necesario * i),
        })

    alertas = []
    if ingreso_mes and gasto_mes > ingreso_mes:
        alertas.append("Este mes estás gastando más de lo que entra.")
    if tasa_ahorro < p["meta_ahorro_pct"] and ingreso_mes:
        alertas.append(f"Tu tasa de ahorro ({tasa_ahorro}%) está por debajo de tu meta ({p['meta_ahorro_pct']}%).")
    if deuda_total:
        alertas.append(f"Tienes {len(deudas)} deuda(s) por {_p(deuda_total)} afectando tu historial crediticio.")
    if prom_neto > 0 and ahorro_necesario > prom_neto:
        alertas.append(
            f"Al ritmo actual no llegas a la meta: necesitas guardar {_p(ahorro_necesario)}/mes y vas en {_p(prom_neto)}/mes."
        )

    return {
        "perfil": {k: p[k] for k in ("nombre", "edad", "edad_meta", "fecha_meta", "moneda", "meta_patrimonio",
                                      "meta_ingreso_pasivo_mensual", "meta_ahorro_pct")},
        "mes_actual": mes_actual,
        "ingreso_mes": ingreso_mes,
        "gasto_mes": gasto_mes,
        "neto_mes": neto_mes,
        "tasa_ahorro": tasa_ahorro,
        "promedio_ingreso": round(prom_ing),
        "promedio_gasto": round(prom_gas),
        "promedio_neto": round(prom_neto),
        "patrimonio_liquido": patrimonio_liquido,
        "deuda_total": deuda_total,
        "patrimonio_neto": patrimonio_neto,
        "meses_restantes": meses_restantes,
        "proyeccion_meta": round(proyeccion_meta),
        "avance_meta_pct": round(max(0, 100 * patrimonio_neto / meta), 2) if meta else 0,
        "ahorro_mensual_necesario": round(ahorro_necesario),
        "curva": curva,
        "por_mes": [{"mes": m, **v} for m, v in por_mes.items()],
        "por_fuente": [{"fuente": f, **v} for f, v in sorted(fuente_mes.items(), key=lambda x: -x[1]["ingreso"])],
        "por_categoria": [{"categoria": c, "monto": v} for c, v in sorted(cat_mes.items(), key=lambda x: -x[1])],
        "deudas": deudas,
        "pendientes": db.pendientes(),
        "ultimos": movs[:15],
        "alertas": alertas,
    }


def texto_resumen(r: dict) -> str:
    f = lambda x: f"${x:,.0f}".replace(",", ".")
    lineas = [
        f"📊 *Resumen {r['mes_actual']}*",
        f"Ingresos: {f(r['ingreso_mes'])}",
        f"Gastos: {f(r['gasto_mes'])}",
        f"Neto: {f(r['neto_mes'])} (ahorro {r['tasa_ahorro']}%)",
        f"Deudas: {f(r['deuda_total'])}",
        f"Meta: {r['avance_meta_pct']}% · necesitas {f(r['ahorro_mensual_necesario'])}/mes",
    ]
    if r["por_fuente"]:
        lineas.append("\n*Por fuente:*")
        for x in r["por_fuente"]:
            lineas.append(f"• {x['fuente']}: +{f(x['ingreso'])} / -{f(x['gasto'])}")
    if r["alertas"]:
        lineas.append("\n⚠️ " + "\n⚠️ ".join(r["alertas"]))
    return "\n".join(lineas)
