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

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE: false, DURATION, clock, T, BEAT, m, chords, chordAt, GUION, TL, frases, byPlano, cierre, grito, tGrito, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
