// REVISAR — checks the episode against ESTANDAR-VIDEO.md before anything is rendered. Exit 1 = do not render.
const S = require('./score');
const { TOMAS, SUBS, DURATION, frases } = S;
const fail = [], warn = [];
const MOVS = ['push', 'pull', 'panL', 'panR', 'up', 'down', 'crash', 'shake'];
const dur = (x) => x.t1 - x.t0;
const avg = TOMAS.reduce((a, x) => a + dur(x), 0) / TOMAS.length;
if (avg > 2.3) fail.push(`toma promedio ${avg.toFixed(2)} s (máx 2,3)`);
TOMAS.forEach((x, i) => {
  const lim = x.tipo === 'cierre' ? 5 : 3.5;
  if (dur(x) > lim) fail.push(`toma ${i + 1} (${x.tipo} ${x.enc}) dura ${dur(x).toFixed(2)} s (máx ${lim})`);
  if (dur(x) < 0.5) warn.push(`toma ${i + 1} muy corta (${dur(x).toFixed(2)} s)`);
  const p = TOMAS[i - 1];
  if (p && p.escena === x.escena && p.enc === x.enc) fail.push(`tomas ${i} y ${i + 1} repiten ${x.tipo} ${x.enc}`);
});
const first = TOMAS[1] ? TOMAS[1].t0 : DURATION;
if (first > 2.2) fail.push(`primer corte en ${first.toFixed(2)} s (máx 2,2)`);
const quietas = TOMAS.filter((x) => !MOVS.includes(x.mov) && x.plano !== 'cierre').length;
if (quietas > TOMAS.length * 0.1) fail.push(`${quietas} tomas sin movimiento de cámara (máx 10 %)`);
SUBS.forEach((s) => { const txt = s.words.map((w) => w.w).join(' '); if (s.words.length > 3 || txt.length > 22) fail.push(`subtítulo largo: "${txt}"`); });
if (DURATION < 25 || DURATION > 40) (S.TL.modo === 'voz' ? fail : warn).push(`duración ${DURATION.toFixed(1)} s (explicador 25–40)`);
frases.forEach((f, i) => { const e = f.escena || {}; const big = [e.grande, e.valor].filter(Boolean).join(' '); if (big.length > 14) fail.push(`frase ${i + 1}: texto grande "${big}" (máx 14 caracteres; el subtítulo ya dice la frase)`); });
if (!frases[frases.length - 1].txt.match(/coment/i)) fail.push('el cierre no pide comentar');
console.log(`revisar: ${TOMAS.length} tomas · promedio ${avg.toFixed(2)} s · primer corte ${first.toFixed(2)} s · ${SUBS.length} subtítulos · ${DURATION.toFixed(1)} s`);
warn.forEach((w) => console.log('  ⚠ ' + w));
if (fail.length) { fail.forEach((f) => console.log('  ✗ ' + f)); console.log('✗ NO CUMPLE ESTANDAR-VIDEO.md: corrige el guion'); process.exit(1); }
console.log('✓ cumple ESTANDAR-VIDEO.md');
