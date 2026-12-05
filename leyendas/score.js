// THE SCORE — a legend episode is timed by its narration (timeline.js) and dressed by its guion (guion.js).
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
  const clock = makeClock({ bpm: 60, offset: 0 });
  const { T, BEAT } = clock;
  const DURATION = TL.DURATION;
  const bars = Math.ceil(DURATION / (BEAT * 4)) + 1;

  // slow minor drone: Am · F · Dm · E (4 s each)
  const loop = ['Am', 'F', 'Dm', 'E'];
  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    Dm: { notes: ['D3', 'F3', 'A3'], bass: 'D2' }, E: { notes: ['E3', 'G#3', 'B3'], bass: 'E1' },
  }, Array.from({ length: bars }, (_, b) => [b, 0, 4, loop[b % 4]]));

  const frases = GUION.frases.map((f, i) => ({ ...f, ...TL.frases[i], i }));
  const byPlano = (p) => frases.find((f) => f.plano === p);
  const cierre = frases[frases.length - 1];
  const grito = byPlano('grito');
  // the scream: hard cut + flash + hit, a beat into the phrase (after "llorando...")
  const tGrito = grito ? +(grito.t + (grito.end - grito.t) * 0.38).toFixed(3) : null;
  const markers = { cierre: { t: cierre.t, sync: 'av' } };
  if (grito) markers.grito = { t: tGrito, sync: 'av' };
  frases.forEach((f, i) => { if (i > 0 && i < frases.length - 1) markers['p' + (i + 1)] = f.t; });

  // ---- SHOT LIST (ESTANDAR-VIDEO.md §1): every phrase is cut into 2–3 tomas, cuts land on word starts ----
  const parse = (x) => { const o = typeof x === 'string' ? { s: x } : { ...x }; const [e, enc = 'general', mov = 'push'] = o.s.split(/\s+/); return { e, enc, mov, trans: o.trans || 'corte', at: o.at }; };
  const TOMAS = [];
  frases.forEach((f, k) => {
    const a = k === 0 ? 0 : f.t, b = k + 1 < frases.length ? frases[k + 1].t : DURATION;
    const list = (f.tomas || [f.plano + ' general push']).map(parse), n = list.length;
    const starts = list.map((tm, j) => {
      if (j === 0) return a;
      if (tm.at !== undefined) return +(f.t + (f.end - f.t) * tm.at).toFixed(3);
      const want = a + (b - a) * j / n; // even split, snapped to the nearest word start
      let best = want, bd = 0.45; for (const w of f.words) { const dd = Math.abs(w.t - want); if (dd < bd) { bd = dd; best = w.t; } }
      return +best.toFixed(3);
    });
    list.forEach((tm, j) => TOMAS.push({ ...tm, f: k, plano: f.plano, t0: starts[j], t1: j + 1 < n ? starts[j + 1] : b }));
  });
  // ---- SUBTITLES (§4): blocks of ≤3 words / ≤18 chars, break on punctuation ----
  const SUBS = [];
  frases.forEach((f, k) => {
    if (f.plano === 'cierre') return;
    let cur = [];
    const flush = () => { if (cur.length) SUBS.push({ f: k, words: cur, t0: cur[0].t }); cur = []; };
    f.words.forEach((w) => {
      const len = [...cur, w].map((x) => x.w).join(' ').length;
      if (cur.length && (cur.length >= 3 || len > 18)) flush();
      cur.push(w);
      if (/[.,:;!?…]$/.test(w.w)) flush();
    });
    flush();
  });
  SUBS.forEach((s, i) => { const nx = SUBS[i + 1], f = frases[s.f]; s.t1 = nx && nx.f === s.f ? nx.t0 : f.end + 0.35; });

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE: false, DURATION, clock, T, BEAT, m, chords, chordAt, GUION, TL, frases, byPlano, cierre, grito, tGrito, markers, TOMAS, SUBS };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
