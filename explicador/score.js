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

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE: false, DURATION, clock, T, BEAT, m, chords, chordAt, GUION, TL, frases, cierre, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
