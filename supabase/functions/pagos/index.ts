// Pagos en línea con Wompi (tarjeta, PSE, Nequi, Bancolombia).
// - {task:'checkout', uid, id}  -> devuelve el enlace de pago de esa cita (el valor sale del servicio, no del cliente).
// - {task:'verify', txid}       -> al volver de Wompi, consulta la transacción y, si está aprobada, marca la cita pagada.
// - Webhook de Wompi (event: transaction.updated) -> lo mismo, verificado con WOMPI_EVENTS.
// Secretos (Supabase › Edge Functions › Secrets): WOMPI_INTEGRITY (obligatorio) y WOMPI_EVENTS (para el webhook).
// La llave pública va en el Panel › Reglas (config/shop.rules.online.pub).
// Plataforma: con {shop} lee la tabla sdocs de esa barbería. La referencia de Wompi lleva la barbería: "<shop>~<idCita>_<marca>".
// Los secretos de Wompi son de una sola cuenta: solo la barbería WOMPI_SHOP (por defecto thebrothers) cobra en línea.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const ACTIVE = ["pendiente", "confirmada"];
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Content-Type": "application/json" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: cors });
const WOMPI_SHOP = Deno.env.get("WOMPI_SHOP") || "thebrothers";
// deno-lint-ignore no-explicit-any
type Db = { shop: string | null; sel: (c: string) => any; upd: (d: unknown) => any };
const mkDb = (shop: string | null): Db => {
  const T = shop ? "sdocs" : "docs";
  // deno-lint-ignore no-explicit-any
  const f = (q: any) => (shop ? q.eq("shop", shop) : q);
  return { shop, sel: (c) => f(sb.from(T).select(c)), upd: (d) => f(sb.from(T).update(d)) };
};
const okShop = (v: unknown) => typeof v === "string" && /^[a-z0-9-]{3,40}$/.test(v) ? v : null;

async function sha256(s: string) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function shop(db: Db) {
  const { data } = await db.sel("data").eq("col", "config").eq("id", "shop").maybeSingle();
  const on = data?.data?.rules?.online || {};
  const pub: string = on.pub || "";
  const allowed = !db.shop || db.shop === WOMPI_SHOP;
  const site = data?.data?.siteUrl || (db.shop ? `https://barbero-io.pages.dev/${db.shop}` : "https://thebrothershub.pages.dev");
  return { on: allowed && !!on.on && !!pub, pub, api: pub.startsWith("pub_test_") ? "https://sandbox.wompi.co/v1" : "https://production.wompi.co/v1", site };
}
async function servicePrice(db: Db, id?: string) {
  if (!id) return 0;
  const { data } = await db.sel("data").eq("col", "services").eq("id", id).maybeSingle();
  return Math.round(Number(data?.data?.price) || 0);
}
async function extrasPrice(db: Db, ex?: { id?: string; qty?: number }[]) {
  if (!Array.isArray(ex) || !ex.length) return 0;
  const ids = ex.map((x) => String(x.id || "")).filter(Boolean);
  const { data } = await db.sel("id,data").eq("col", "products").in("id", ids);
  const pr: Record<string, number> = {};
  for (const r of data || []) pr[r.id] = Math.round(Number(r.data?.price) || 0);
  return ex.reduce((t, x) => t + (pr[String(x.id)] || 0) * Math.max(1, Math.min(9, Math.round(Number(x.qty) || 1))), 0);
}
// la referencia es "<idCita>_<marca>"; buscamos el documento del cliente que tiene esa cita
async function findItem(db: Db, itemId: string) {
  const { data } = await db.sel("id,data").eq("col", "bookings");
  for (const r of data || []) {
    const items = r.data?.items || [];
    const i = items.findIndex((x: { id: string }) => x.id === itemId);
    if (i >= 0) return { row: r, items, i };
  }
  return null;
}

async function checkout(db: Db, uid: string, id: string) {
  const s = await shop(db);
  const secret = Deno.env.get("WOMPI_INTEGRITY");
  if (!s.on || !secret) return json({ ok: false, error: "pagos_apagados" }, 400);
  const { data: row } = await db.sel("data").eq("col", "bookings").eq("id", uid).maybeSingle();
  const it = (row?.data?.items || []).find((x: { id: string }) => x.id === id);
  if (!it || !ACTIVE.includes(it.status) || it.pay !== "online" || it.dep?.status !== "pendiente") return json({ ok: false, error: "no_pendiente" }, 400);
  const price = (await servicePrice(db, it.serviceId) || Math.round(Number(it.price) || 0)) + await extrasPrice(db, it.extras);
  if (price < 1000) return json({ ok: false, error: "precio" }, 400);
  const cents = price * 100, ref = `${db.shop ? db.shop + "~" : ""}${id}_${Date.now().toString(36)}`;
  const sig = await sha256(`${ref}${cents}COP${secret}`);
  const q = new URLSearchParams({ "public-key": s.pub, currency: "COP", "amount-in-cents": String(cents), reference: ref, "signature:integrity": sig, "redirect-url": `${s.site.replace(/\/$/, "")}/?pago=1` });
  return json({ ok: true, url: `https://checkout.wompi.co/p/?${q}` });
}

type Tx = { id: string; status: string; reference: string; amount_in_cents: number; currency: string; payment_method_type?: string };
async function apply(tx: Tx) {
  const refx = String(tx.reference || "");
  const shopId = refx.includes("~") ? okShop(refx.split("~")[0]) : null;
  const db = mkDb(shopId);
  const itemId = refx.split("~").pop()!.split("_")[0];
  const f = itemId && await findItem(db, itemId);
  if (!f) return "sin_cita";
  const it = f.items[f.i];
  if (it.pay !== "online") return "no_online";
  if (it.dep?.status === "recibido") return "ya_pagada";
  const price = (await servicePrice(db, it.serviceId) || Math.round(Number(it.price) || 0)) + await extrasPrice(db, it.extras);
  if (tx.currency !== "COP" || Number(tx.amount_in_cents) !== price * 100) return "monto_distinto";
  let next;
  if (tx.status === "APPROVED") next = { ...it, dep: { ...it.dep, amount: price, status: "recibido", txid: tx.id, method: tx.payment_method_type || "", at: new Date().toISOString() }, status: it.status === "pendiente" ? "confirmada" : it.status };
  else if (["DECLINED", "ERROR", "VOIDED"].includes(tx.status)) next = { ...it, dep: { ...it.dep, last: tx.status } };
  else return "en_proceso";
  const items = f.items.map((x: unknown, k: number) => k === f.i ? next : x);
  const { error } = await db.upd({ data: { ...f.row.data, items } }).eq("col", "bookings").eq("id", f.row.id);
  if (error) throw error;
  return tx.status === "APPROVED" ? "pagada" : "rechazada";
}

async function verify(db: Db, txid: string) {
  const s = await shop(db);
  const r = await fetch(`${s.api}/transactions/${encodeURIComponent(txid)}`);
  if (!r.ok) return json({ ok: false, status: "no_encontrada" });
  const tx = (await r.json()).data as Tx;
  const res = await apply(tx);
  return json({ ok: true, status: tx.status, result: res });
}

async function webhook(ev: { event?: string; data?: { transaction?: Tx }; signature?: { properties?: string[]; checksum?: string }; timestamp?: number }) {
  const secret = Deno.env.get("WOMPI_EVENTS");
  if (!secret || ev.event !== "transaction.updated" || !ev.data?.transaction) return json({ ok: false }, 400);
  const val = (path: string) => path.split(".").reduce((o: any, k) => o?.[k], ev.data);
  const raw = (ev.signature?.properties || []).map((p) => String(val(p) ?? "")).join("") + String(ev.timestamp ?? "") + secret;
  if ((await sha256(raw)).toLowerCase() !== String(ev.signature?.checksum || "").toLowerCase()) return json({ ok: false, error: "firma" }, 401);
  return json({ ok: true, result: await apply(ev.data.transaction) });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const b = await req.json().catch(() => ({}));
    const db = mkDb(okShop(b.shop));
    if (b.task === "checkout" && b.uid && b.id) return await checkout(db, String(b.uid), String(b.id));
    if (b.task === "verify" && b.txid) return await verify(db, String(b.txid));
    if (b.event) return await webhook(b);
    return json({ ok: false }, 400);
  } catch (e) {
    console.error(e);
    return json({ ok: false }, 500);
  }
});
