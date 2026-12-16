// Envía notificaciones push al equipo de la barbería y a los clientes.
// - Llamada desde el disparador de la tabla docs: {col, id}  (plataforma: sdocs con {shop, col, id})
//     equipo: cita nueva, cancelada por el cliente, cambio de hora.
//     cliente: cita confirmada, cancelada por la barbería.
//     lista de espera: avisa cuando se libera un cupo.
// - Llamada desde pg_cron cada 5 minutos: {task:'tick'}
//     equipo: recordatorios, "¿atendiste?" y resumen de la mañana.
//     cliente: recordatorio 24 h y 2 h antes. Anticipos vencidos: cancela la cita.
// - {task:'seed'} marca como ya avisadas todas las citas existentes (se usa al instalar).
// Es idempotente: cada aviso se registra en push_sent y nunca se repite, así que no necesita clave secreta.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

// Datos de una barbería: shop = null usa la tabla antigua (docs); con shop usa sdocs filtrado por esa barbería.
// deno-lint-ignore no-explicit-any
type Db = { shop: string | null; sel: (c: string) => any; upd: (d: unknown) => any; del: () => any; key: (k: string) => string; base: string };
const mkDb = (shop: string | null, home = false): Db => {
  const T = shop ? "sdocs" : "docs";
  // deno-lint-ignore no-explicit-any
  const f = (q: any) => (shop ? q.eq("shop", shop) : q);
  return { shop, sel: (c) => f(sb.from(T).select(c)), upd: (d) => f(sb.from(T).update(d)), del: () => f(sb.from(T).delete()), key: (k) => (shop ? shop + "|" + k : k), base: shop && !home ? "/" + shop : "" };
};
webpush.setVapidDetails("mailto:avisos@barberia.app", Deno.env.get("VAPID_PUBLIC")!, Deno.env.get("VAPID_PRIVATE")!);

const ACTIVE = ["pendiente", "confirmada"];
const TZ = -5; // Colombia, sin horario de verano
type Dep = { amount?: number; status?: string; until?: string; method?: string };
type Item = { id: string; pay?: string; name?: string; barberId?: string; serviceId?: string; date?: string; time?: string; dur?: number; status?: string; remind?: number; createdAt?: string; created?: string; canceledBy?: string; prev?: { date?: string; time?: string; barberId?: string }; dep?: Dep; _owner?: string; _uid?: string };
type Wait = { id: string; date: string; barberId?: string; serviceId?: string; createdAt?: string };
const STAFF_URL = "/#panel", CLIENT_URL = "/#mis-citas", BOOK_URL = "/#reservar";

const whenUtc = (i: Item) => new Date(`${i.date}T${i.time}:00${TZ < 0 ? "-" : "+"}${String(Math.abs(TZ)).padStart(2, "0")}:00`);
const localNow = () => new Date(Date.now() + TZ * 3600e3);
const todayLocal = () => localNow().toISOString().slice(0, 10);
const hora = (t = "") => { const [h, m] = t.split(":").map(Number); const h12 = h % 12 || 12; return `${h12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "a. m." : "p. m."}`; };
const DOW = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const dia = (d = "") => { const t = todayLocal(); if (d === t) return "hoy"; const m = new Date(t + "T12:00:00Z"); m.setUTCDate(m.getUTCDate() + 1); if (d === m.toISOString().slice(0, 10)) return "mañana"; return DOW[new Date(d + "T12:00:00Z").getUTCDay()] + " " + Number(d.slice(8)); };

async function ctx(db: Db) {
  const { data } = await db.sel("col,id,data").in("col", ["team", "services", "barbers"]);
  // deno-lint-ignore no-explicit-any
  const rows: { col: string; id: string; data: any }[] = data || [];
  const roles = rows.find((r) => r.col === "team" && r.id === "roles")?.data || {};
  const svc = Object.fromEntries(rows.filter((r) => r.col === "services").map((r) => [r.id, r.data?.name || "Servicio"]));
  const bar = Object.fromEntries(rows.filter((r) => r.col === "barbers").map((r) => [r.id, r.data?.name || "Barbero"]));
  const staff: Record<string, string> = roles.staff || {};
  const master: string | undefined = roles.master;
  // barberos con cuenta; si el barbero no tiene cuenta, el aviso va al dueño
  const forBarber = (b?: string) => { const u = Object.entries(staff).filter(([, v]) => v === b).map(([k]) => k); if (master && roles.masterBarber === b) u.push(master); return u; };
  // dueños: la cuenta maestra y los administradores (reciben todos los avisos de la barbería)
  const owners: string[] = [...new Set([...(master ? [master] : []), ...Object.keys(roles.admins || {}), ...Object.keys(roles.reception || {})])];
  return { roles, svc, bar, staff, master, owners, forBarber };
}

async function allItems(db: Db): Promise<Item[]> {
  const { data } = await db.sel("col,id,data,owner").in("col", ["appts", "bookings"]);
  const out: Item[] = [];
  for (const r of data || []) {
    if (r.col === "appts") out.push({ ...r.data, id: r.id, _owner: r.owner });
    else for (const i of r.data?.items || []) out.push({ ...i, name: i.name || r.data?.profile?.name, _uid: r.id });
  }
  return out;
}

async function claim(db: Db, key: string) { // true si este aviso aún no se había enviado
  const { error } = await sb.from("push_sent").insert({ k: db.key(key) });
  return !error;
}

async function send(db: Db, uids: string[], msg: { title: string; body: string; tag?: string; url?: string }) {
  const ids = [...new Set(uids.filter(Boolean))];
  if (!ids.length) return 0;
  const { data } = await sb.from("push_subs").select("endpoint,sub").in("uid", ids);
  let n = 0;
  await Promise.all((data || []).map(async (s) => {
    try { await webpush.sendNotification(s.sub, JSON.stringify({ ...msg, url: db.base + (msg.url || STAFF_URL) }), { TTL: 3600, urgency: "high" }); n++; }
    catch (e) { const c = (e as { statusCode?: number }).statusCode; if (c === 404 || c === 410) await sb.from("push_subs").delete().eq("endpoint", s.endpoint); else console.error("push", c, (e as Error).message); }
  }));
  return n;
}

const isRecent = (i: Item) => { const c = i.createdAt ? new Date(i.createdAt).getTime() : i.created === todayLocal() ? Date.now() : 0; return Date.now() - c < 3 * 3600e3; };

const svcName = (c: { svc: Record<string, string> }, i: Item) => c.svc[i.serviceId || ""] || "tu servicio";
const staffFor = (c: Awaited<ReturnType<typeof ctx>>, b?: string, skip?: string) => { const u = c.forBarber(b); for (const o of c.owners) if (!u.includes(o)) u.push(o); return u.filter((x) => x !== skip); };
const future = (i: Item) => !!i.date && !!i.time && whenUtc(i).getTime() > Date.now();

// avisa a quienes están en lista de espera para ese día (y ese barbero o "cualquiera")
async function freed(db: Db, c: Awaited<ReturnType<typeof ctx>>, i: { id: string; date?: string; time?: string; barberId?: string }) {
  if (!i.date || !i.time || whenUtc(i as Item).getTime() < Date.now()) return 0;
  const { data } = await db.sel("id,data").eq("col", "bookings");
  let n = 0;
  for (const r of data || []) for (const w of (r.data?.wait || []) as Wait[]) {
    if (w.date !== i.date || (w.barberId && w.barberId !== "any" && w.barberId !== i.barberId)) continue;
    if (!(await claim(db, `wl|${w.id}|${i.id}|${i.date}|${i.time}`))) continue;
    n += await send(db, [r.id], { title: "Se liberó un cupo", body: `${dia(i.date)} a las ${hora(i.time)} con ${c.bar[i.barberId || ""] || "la barbería"}. Resérvalo antes que otra persona.`, tag: "wl-" + w.id, url: BOOK_URL });
  }
  return n;
}

async function onDoc(db: Db, col: string, id: string) {
  const { data: row } = await db.sel("col,id,data,owner").eq("col", col).eq("id", id).maybeSingle();
  if (!row) return 0;
  const items: Item[] = col === "appts" ? [{ ...row.data, id: row.id, _owner: row.owner }] : (row.data?.items || []).map((i: Item) => ({ ...i, name: i.name || row.data?.profile?.name, _uid: row.id }));
  const c = await ctx(db);
  let n = 0;
  for (const i of items) {
    const st = i.status || "", who = i.name || "Cliente", when = `${dia(i.date)} a las ${hora(i.time)}`;
    // cita nueva -> equipo
    if (ACTIVE.includes(st) && future(i) && isRecent(i) && await claim(db, "new|" + i.id)) {
      const quien = col === "bookings" ? "Nueva reserva en línea" : "Nueva cita en tu agenda";
      const body = `${who} · ${c.svc[i.serviceId || ""] || "Servicio"} · ${when}`;
      const barberos = c.forBarber(i.barberId).filter((u) => u !== i._owner);
      const dueño = c.owners.filter((u) => u !== i._owner);
      n += await send(db, barberos, { title: quien, body, tag: "new-" + i.id });
      n += await send(db, dueño.filter((u) => !barberos.includes(u)), { title: quien, body: `${body} con ${c.bar[i.barberId || ""] || "el equipo"}`, tag: "new-" + i.id });
    }
    // el cliente cambió la hora -> equipo, y el cupo anterior queda libre
    if (ACTIVE.includes(st) && i.prev && future(i) && await claim(db, `mv|${i.id}|${i.date}|${i.time}`)) {
      n += await send(db, staffFor(c, i.barberId, row.owner), { title: "Cita movida por el cliente", body: `${who} pasó de ${dia(i.prev.date)} ${hora(i.prev.time)} a ${when}; confírmala en la agenda`, tag: "mv-" + i.id });
      if (i.prev.barberId && i.prev.barberId !== i.barberId) n += await send(db, c.forBarber(i.prev.barberId), { title: "Cita movida a otro barbero", body: `${who} ya no viene ${dia(i.prev.date)} a las ${hora(i.prev.time)}`, tag: "mv-" + i.id });
      n += await freed(db, c, { id: i.id + "~", date: i.prev.date, time: i.prev.time, barberId: i.prev.barberId || i.barberId });
    }
    // pago en línea recibido -> equipo
    if (i.pay === "online" && i.dep?.status === "recibido" && await claim(db, "paid|" + i.id)) {
      const monto = "$" + Number(i.dep.amount || 0).toLocaleString("es-CO");
      n += await send(db, staffFor(c, i.barberId), st === "cancelada"
        ? { title: "Pago de una cita ya cancelada", body: `${who} pagó ${monto} pero su cita de ${when} ya estaba cancelada; revísala o devuélvele el dinero`, tag: "paid-" + i.id }
        : { title: `Pago recibido: ${monto}`, body: `${who} · ${when} · la cita quedó confirmada`, tag: "paid-" + i.id });
    }
    // confirmada -> cliente
    if (st === "confirmada" && i._uid && future(i) && await claim(db, "conf|" + i.id))
      n += await send(db, [i._uid], { title: "Tu cita está confirmada", body: `${when} · ${svcName(c, i)} con ${c.bar[i.barberId || ""] || "la barbería"}. Te esperamos.`, tag: "cita-" + i.id, url: CLIENT_URL });
    // cancelada
    if (st === "cancelada" && future(i) && await claim(db, "cancel|" + i.id)) {
      const by = i.canceledBy || (col === "bookings" ? "cliente" : "equipo");
      if (by === "cliente") n += await send(db, staffFor(c, i.barberId, row.owner), { title: "Cita cancelada por el cliente", body: `${who} · ${when} · el espacio quedó libre`, tag: "cancel-" + i.id });
      else if (i._uid) n += await send(db, [i._uid], { title: "Tu cita fue cancelada", body: by === "sistema" ? `No recibimos el pago a tiempo para tu cita de ${when}; puedes reservar de nuevo.` : `La barbería canceló tu cita de ${when}; escríbenos o reserva otra hora.`, tag: "cita-" + i.id, url: CLIENT_URL });
      if (by === "sistema") n += await send(db, staffFor(c, i.barberId), { title: "Cita cancelada: sin pago", body: `${who} · ${when} · el espacio quedó libre`, tag: "cancel-" + i.id });
      n += await freed(db, c, i);
    }
  }
  return n;
}

// cancela las citas cuyo anticipo venció sin pagarse
async function expireDeposits(db: Db) {
  const { data } = await db.sel("id,data").eq("col", "bookings");
  const now = Date.now();
  let n = 0;
  for (const r of data || []) {
    const items: Item[] = r.data?.items || [];
    const late = items.filter((i) => ACTIVE.includes(i.status || "") && i.dep?.status === "pendiente" && i.dep.until && new Date(i.dep.until).getTime() < now);
    if (!late.length) continue;
    const ids = new Set(late.map((i) => i.id));
    const next = items.map((i) => ids.has(i.id) ? { ...i, status: "cancelada", canceledBy: "sistema", dep: { ...i.dep, status: "vencido" } } : i);
    const { error } = await db.upd({ data: { ...r.data, items: next } }).eq("col", "bookings").eq("id", r.id);
    if (error) { console.error("dep", error.message); continue; }
    await db.del().eq("col", "busy").in("id", [...ids]);
    n += late.length; // los avisos salen por el disparador (onDoc)
  }
  return n;
}

async function tickShop(db: Db) {
  const c = await ctx(db);
  const items = (await allItems(db)).filter((i) => ACTIVE.includes(i.status || "") && i.date && i.time);
  const now = Date.now();
  let n = 0;
  const target = (i: Item) => { const u = c.forBarber(i.barberId); return u.length ? u : c.owners; };
  for (const i of items) {
    const t = whenUtc(i).getTime(), end = t + Number(i.dur || 30) * 60000;
    const rem = Number(i.remind || 0);
    if (rem > 0 && now >= t - rem * 60000 && now < t && await claim(db, `rem|${i.id}|${i.date}|${i.time}`))
      n += await send(db, target(i), { title: "Recordatorio de cita", body: `${i.name || "Cliente"} a las ${hora(i.time)} · ${c.svc[i.serviceId || ""] || ""}`, tag: "rem-" + i.id });
    if (now >= end && now - end < 6 * 3600e3 && await claim(db, "att|" + i.id))
      n += await send(db, target(i), { title: "¿Atendiste esta cita?", body: `${i.name || "Cliente"} · ${hora(i.time)} · márcala en la agenda`, tag: "att-" + i.id });
    // recordatorios al cliente (solo reservas en línea; no si la reservó hace muy poco)
    if (i._uid && now < t) {
      const made = i.createdAt ? new Date(i.createdAt).getTime() : 0;
      const msg = (title: string) => ({ title, body: `${dia(i.date)} a las ${hora(i.time)} · ${svcName(c, i)} con ${c.bar[i.barberId || ""] || "la barbería"}. Si no puedes venir, cámbiala o cancélala en la app.`, tag: "cita-" + i.id, url: CLIENT_URL });
      if (now >= t - 2 * 3600e3 && t - made > 3 * 3600e3 && await claim(db, `c2|${i.id}|${i.date}|${i.time}`)) n += await send(db, [i._uid], msg("Tu cita es en 2 horas"));
      else if (now >= t - 24 * 3600e3 && now < t - 3 * 3600e3 && t - made > 26 * 3600e3 && await claim(db, `c24|${i.id}|${i.date}|${i.time}`)) n += await send(db, [i._uid], msg("Tu cita es mañana"));
    }
  }
  n += await expireDeposits(db);
  // resumen de la mañana, 7:00 a 7:59 hora de Colombia
  const ln = localNow();
  if (ln.getUTCHours() === 7) {
    const td = todayLocal();
    const people = new Set<string>([...c.owners, ...Object.keys(c.staff)]);
    for (const u of people) {
      const mine = items.filter((i) => i.date === td && (c.owners.includes(u) || c.staff[u] === i.barberId)).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
      if (!mine.length || !(await claim(db, `dia|${td}|${u}`))) continue;
      n += await send(db, [u], { title: `Tienes ${mine.length} ${mine.length === 1 ? "cita" : "citas"} hoy`, body: `La primera: ${mine[0].name || "Cliente"} a las ${hora(mine[0].time)}.`, tag: "dia-" + td });
    }
  }
  return n;
}

// Una barbería con dominio propio (host) abre su app en "/", las demás en barbero-io.pages.dev/<barbería>
async function dbFor(shop: string | null): Promise<Db> {
  if (!shop) return mkDb(null);
  const { data } = await sb.from("shops").select("host").eq("id", shop).maybeSingle();
  return mkDb(shop, !!data?.host);
}

// cron: cada barbería activa o en prueba (la tabla antigua ya no se recorre)
async function tick() {
  let n = 0;
  const { data: shops } = await sb.from("shops").select("id,host").neq("status", "suspendida").eq("live", true);
  for (const s of shops || []) { try { n += await tickShop(mkDb(s.id, !!s.host)); } catch (e) { console.error("tick", s.id, e); } }
  return n;
}

async function seed(db: Db) {
  const items = await allItems(db);
  const keys = items.flatMap((i) => ["new|" + i.id, "att|" + i.id, `rem|${i.id}|${i.date}|${i.time}`, "conf|" + i.id, "cancel|" + i.id, "paid|" + i.id, `mv|${i.id}|${i.date}|${i.time}`]).map((k) => ({ k: db.key(k) }));
  for (let x = 0; x < keys.length; x += 500) await sb.from("push_sent").upsert(keys.slice(x, x + 500), { onConflict: "k", ignoreDuplicates: true });
  return keys.length;
}

// Nueva solicitud de demo desde la página de barbero.io: aviso a las cuentas de la plataforma (una sola vez)
async function onDemo(db: Db, id: number) {
  const { data: d } = await sb.from("demos").select("name,shop,city,chairs").eq("id", id).maybeSingle();
  if (!d || !(await claim(db, "demo|" + id))) return 0;
  const { data: admins } = await sb.from("platform_admins").select("uid");
  const uids = (admins || []).map((a: { uid: string }) => a.uid);
  const extra = [d.city, d.chairs ? d.chairs + (d.chairs === "1" ? " silla" : " sillas") : ""].filter(Boolean).join(" · ");
  return await send(db, uids, { title: "Nueva demo: " + d.shop, body: d.name + (extra ? " · " + extra : ""), tag: "demo-" + id, url: "https://barbero-io.pages.dev/plataforma#demos" });
}

Deno.serve(async (req) => {
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const b = await req.json().catch(() => ({}));
    let sent = 0;
    const shop = typeof b.shop === "string" && /^[a-z0-9-]{3,40}$/.test(b.shop) ? b.shop : null;
    const db = await dbFor(shop);
    if (b.task === "tick") sent = await tick();
    else if (b.task === "seed") sent = await seed(db);
    else if (b.task === "demo" && Number.isInteger(b.id)) sent = await onDemo(db, b.id);
    else if (b.task === "test" && b.uid && await claim(db, `test|${b.uid}|${Math.floor(Date.now() / 60000)}`)) sent = await send(db, [String(b.uid)], { title: "Notificaciones activadas", body: "Así te avisaremos de tus citas.", tag: "test" });
    else if ((b.col === "bookings" || b.col === "appts") && b.id) sent = await onDoc(db, b.col, String(b.id));
    return new Response(JSON.stringify({ ok: true, sent }), { headers: cors });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ ok: false }), { status: 500, headers: cors });
  }
});
