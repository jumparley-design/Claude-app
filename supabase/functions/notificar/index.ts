// Envía notificaciones push al equipo de la barbería.
// - Llamada desde el disparador de la tabla docs: {col, id}  -> avisa citas nuevas.
// - Llamada desde pg_cron cada 5 minutos: {task:'tick'}      -> recordatorios, "¿atendiste?" y resumen de la mañana.
// - {task:'seed'} marca como ya avisadas todas las citas existentes (se usa al instalar).
// Es idempotente: cada aviso se registra en push_sent y nunca se repite, así que no necesita clave secreta.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
webpush.setVapidDetails("mailto:avisos@barberia.app", Deno.env.get("VAPID_PUBLIC")!, Deno.env.get("VAPID_PRIVATE")!);

const ACTIVE = ["pendiente", "confirmada"];
const TZ = -5; // Colombia, sin horario de verano
type Item = { id: string; name?: string; barberId?: string; serviceId?: string; date?: string; time?: string; dur?: number; status?: string; remind?: number; createdAt?: string; created?: string; _owner?: string };

const whenUtc = (i: Item) => new Date(`${i.date}T${i.time}:00${TZ < 0 ? "-" : "+"}${String(Math.abs(TZ)).padStart(2, "0")}:00`);
const localNow = () => new Date(Date.now() + TZ * 3600e3);
const todayLocal = () => localNow().toISOString().slice(0, 10);
const hora = (t = "") => { const [h, m] = t.split(":").map(Number); const h12 = h % 12 || 12; return `${h12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "a. m." : "p. m."}`; };
const DOW = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const dia = (d = "") => { const t = todayLocal(); if (d === t) return "hoy"; const m = new Date(t + "T12:00:00Z"); m.setUTCDate(m.getUTCDate() + 1); if (d === m.toISOString().slice(0, 10)) return "mañana"; return DOW[new Date(d + "T12:00:00Z").getUTCDay()] + " " + Number(d.slice(8)); };

async function ctx() {
  const { data } = await sb.from("docs").select("col,id,data").in("col", ["team", "services", "barbers"]);
  const rows = data || [];
  const roles = rows.find((r) => r.col === "team" && r.id === "roles")?.data || {};
  const svc = Object.fromEntries(rows.filter((r) => r.col === "services").map((r) => [r.id, r.data?.name || "Servicio"]));
  const bar = Object.fromEntries(rows.filter((r) => r.col === "barbers").map((r) => [r.id, r.data?.name || "Barbero"]));
  const staff: Record<string, string> = roles.staff || {};
  const master: string | undefined = roles.master;
  // barberos con cuenta; si el barbero no tiene cuenta, el aviso va al dueño
  const forBarber = (b?: string) => { const u = Object.entries(staff).filter(([, v]) => v === b).map(([k]) => k); if (master && roles.masterBarber === b) u.push(master); return u; };
  return { roles, svc, bar, staff, master, forBarber };
}

async function allItems(): Promise<Item[]> {
  const { data } = await sb.from("docs").select("col,id,data,owner").in("col", ["appts", "bookings"]);
  const out: Item[] = [];
  for (const r of data || []) {
    if (r.col === "appts") out.push({ ...r.data, id: r.id, _owner: r.owner });
    else for (const i of r.data?.items || []) out.push({ ...i, name: i.name || r.data?.profile?.name });
  }
  return out;
}

async function claim(key: string) { // true si este aviso aún no se había enviado
  const { error } = await sb.from("push_sent").insert({ k: key });
  return !error;
}

async function send(uids: string[], msg: { title: string; body: string; tag?: string }) {
  const ids = [...new Set(uids.filter(Boolean))];
  if (!ids.length) return 0;
  const { data } = await sb.from("push_subs").select("endpoint,sub").in("uid", ids);
  let n = 0;
  await Promise.all((data || []).map(async (s) => {
    try { await webpush.sendNotification(s.sub, JSON.stringify({ ...msg, url: "/#panel" }), { TTL: 3600, urgency: "high" }); n++; }
    catch (e) { const c = (e as { statusCode?: number }).statusCode; if (c === 404 || c === 410) await sb.from("push_subs").delete().eq("endpoint", s.endpoint); else console.error("push", c, (e as Error).message); }
  }));
  return n;
}

const isRecent = (i: Item) => { const c = i.createdAt ? new Date(i.createdAt).getTime() : i.created === todayLocal() ? Date.now() : 0; return Date.now() - c < 3 * 3600e3; };

async function onDoc(col: string, id: string) {
  const { data: row } = await sb.from("docs").select("col,id,data,owner").eq("col", col).eq("id", id).maybeSingle();
  if (!row) return 0;
  const items: Item[] = col === "appts" ? [{ ...row.data, id: row.id, _owner: row.owner }] : (row.data?.items || []).map((i: Item) => ({ ...i, name: i.name || row.data?.profile?.name }));
  const c = await ctx();
  let n = 0;
  for (const i of items) {
    if (!ACTIVE.includes(i.status || "") || whenUtc(i).getTime() < Date.now() || !isRecent(i)) continue;
    if (!(await claim("new|" + i.id))) continue;
    const quien = col === "bookings" ? "Nueva reserva en línea" : "Nueva cita en tu agenda";
    const body = `${i.name || "Cliente"} · ${c.svc[i.serviceId || ""] || "Servicio"} · ${dia(i.date)} a las ${hora(i.time)}`;
    const barberos = c.forBarber(i.barberId).filter((u) => u !== i._owner);
    const dueño = c.master && c.master !== i._owner ? [c.master] : [];
    n += await send(barberos, { title: quien, body, tag: "new-" + i.id });
    n += await send(dueño.filter((u) => !barberos.includes(u)), { title: quien, body: `${body} con ${c.bar[i.barberId || ""] || "el equipo"}`, tag: "new-" + i.id });
  }
  return n;
}

async function tick() {
  const c = await ctx();
  const items = (await allItems()).filter((i) => ACTIVE.includes(i.status || "") && i.date && i.time);
  const now = Date.now();
  let n = 0;
  const target = (i: Item) => { const u = c.forBarber(i.barberId); return u.length ? u : c.master ? [c.master] : []; };
  for (const i of items) {
    const t = whenUtc(i).getTime(), end = t + Number(i.dur || 30) * 60000;
    const rem = Number(i.remind || 0);
    if (rem > 0 && now >= t - rem * 60000 && now < t && await claim(`rem|${i.id}|${i.date}|${i.time}`))
      n += await send(target(i), { title: "Recordatorio de cita", body: `${i.name || "Cliente"} a las ${hora(i.time)} · ${c.svc[i.serviceId || ""] || ""}`, tag: "rem-" + i.id });
    if (now >= end && now - end < 6 * 3600e3 && await claim("att|" + i.id))
      n += await send(target(i), { title: "¿Atendiste esta cita?", body: `${i.name || "Cliente"} · ${hora(i.time)}. Márcala en la agenda.`, tag: "att-" + i.id });
  }
  // resumen de la mañana, 7:00 a 7:59 hora de Colombia
  const ln = localNow();
  if (ln.getUTCHours() === 7) {
    const td = todayLocal();
    const people = new Set<string>([...(c.master ? [c.master] : []), ...Object.keys(c.staff)]);
    for (const u of people) {
      const mine = items.filter((i) => i.date === td && (u === c.master || c.staff[u] === i.barberId)).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
      if (!mine.length || !(await claim(`dia|${td}|${u}`))) continue;
      n += await send([u], { title: `Tienes ${mine.length} ${mine.length === 1 ? "cita" : "citas"} hoy`, body: `La primera: ${mine[0].name || "Cliente"} a las ${hora(mine[0].time)}.`, tag: "dia-" + td });
    }
  }
  return n;
}

async function seed() {
  const items = await allItems();
  const keys = items.flatMap((i) => ["new|" + i.id, "att|" + i.id, `rem|${i.id}|${i.date}|${i.time}`]).map((k) => ({ k }));
  for (let x = 0; x < keys.length; x += 500) await sb.from("push_sent").upsert(keys.slice(x, x + 500), { onConflict: "k", ignoreDuplicates: true });
  return keys.length;
}

Deno.serve(async (req) => {
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const b = await req.json().catch(() => ({}));
    let sent = 0;
    if (b.task === "tick") sent = await tick();
    else if (b.task === "seed") sent = await seed();
    else if (b.task === "test" && b.uid && await claim(`test|${b.uid}|${Math.floor(Date.now() / 60000)}`)) sent = await send([String(b.uid)], { title: "Notificaciones activadas", body: "Así te avisaremos de las citas nuevas.", tag: "test" });
    else if ((b.col === "bookings" || b.col === "appts") && b.id) sent = await onDoc(b.col, String(b.id));
    return new Response(JSON.stringify({ ok: true, sent }), { headers: cors });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ ok: false }), { status: 500, headers: cors });
  }
});
