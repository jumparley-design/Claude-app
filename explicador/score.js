// THE SCORE — an explainer is timed by its narration (timeline.js) and dressed by its guion (guion.js).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const GUION = node ? require('./guion') : globalThis.GUION;
  const TL = node ? require('./timeline') : globalThis.TIMELINE;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 110, offset: 0 });
  const { T, BEAT } = clock;
  const DURATION = TL.DURATION;
  const bars = Math.ceil(DURATION / (BEAT * 4)) + 1;

  const loop = ['C', 'G', 'Am', 'F'];
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' },
    Am: { notes: ['E4', 'A4', 'C5'], bass: 'A1' }, F: { notes: ['F4', 'A4', 'C5'], bass: 'F1' },
  }, Array.from({ length: bars }, (_, b) => [b, 0, 4, loop[b % 4]]));

  // phrases = guion text + narration times
  const frases = GUION.frases.map((f, i) => ({ ...f, ...TL.frases[i], i }));
  const cierre = frases[frases.length - 1];
  const markers = { cierre: { t: cierre.t, sync: 'av' } };
  frases.forEach((f) => { if (f.escena.tipo === 'precio') markers.clin = { t: f.t + (f.end - f.t) * 0.45, sync: 'av' }; }); // the price flips on the coin
  frases.forEach((f, i) => { if (i > 0 && i < frases.length - 1) markers['f' + (i + 1)] = f.t; });

  // ---- SHOT LIST (ESTANDAR-VIDEO.md §1). tomas: ['enc mov', { s:'enc mov', escena:{...}, trans:'whip'|'fundido', at:0.4 }]
  // enc: general · medio · detalle · arriba · abajo   mov: push pull panL panR up down crash shake fijo
  const AUTO = ['medio push', 'detalle pull', 'general panR'];
  const parse = (x, f) => { const o = typeof x === 'string' ? { s: x } : { ...x }; const [enc = 'medio', mov = 'push'] = o.s.split(/\s+/); return { escena: o.escena || f.escena, enc, mov, trans: o.trans || 'corte', at: o.at }; };
  const TOMAS = [];
  frases.forEach((f, k) => {
    const a = k === 0 ? 0 : f.t, b = k + 1 < frases.length ? frases[k + 1].t : DURATION;
    const n0 = f.escena.tipo === 'cierre' ? 1 : (b - a) < 1.8 ? 1 : (b - a) < 3.8 ? 2 : 3;
    const list = (f.tomas || AUTO.slice(0, n0)).map((x) => parse(x, f)), n = list.length;
    const starts = list.map((tm, j) => {
      if (j === 0) return a;
      if (tm.at !== undefined) return +(f.t + (f.end - f.t) * tm.at).toFixed(3);
      const want = a + (b - a) * j / n;
      let best = want, bd = 0.45; for (const w of f.words) { const dd = Math.abs(w.t - want); if (dd < bd) { bd = dd; best = w.t; } }
      return +best.toFixed(3);
    });
    list.forEach((tm, j) => TOMAS.push({ ...tm, f: k, tipo: tm.escena.tipo, t0: starts[j], t1: j + 1 < n ? starts[j + 1] : b }));
  });
  // ---- SUBTITLES (§4): blocks of ≤3 words / ≤18 chars ----
  const SUBS = [];
  frases.forEach((f, k) => {
    if (f.escena.tipo === 'cierre') return;
    let cur = [];
    const flush = () => { if (cur.length) SUBS.push({ f: k, words: cur, t0: cur[0].t }); cur = []; };
    f.words.forEach((w) => { const len = [...cur, w].map((x) => x.w).join(' ').length; if (cur.length && (cur.length >= 3 || len > 18)) flush(); cur.push(w); if (/[.,:;!?…]$/.test(w.w)) flush(); });
    flush();
  });
  SUBS.forEach((s, i) => { const nx = SUBS[i + 1], f = frases[s.f]; s.t1 = nx && nx.f === s.f ? nx.t0 : f.end + 0.35; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE: false, DURATION, clock, T, BEAT, m, chords, chordAt, GUION, TL, frases, cierre, markers, TOMAS, SUBS };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
