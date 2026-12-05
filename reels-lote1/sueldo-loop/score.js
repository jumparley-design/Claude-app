// THE SCORE — Plata con Patas · "¿A dónde se va tu sueldo?" — a wordless 10 s machine that loops seamlessly.
// Format "Máquina en loop" (ESTANDAR-VIDEO.md §9), learned from a ~1M-view reference.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT } = clock;
  const DURATION = 10; // = 5 bars at 120 bpm, so the music loops too
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, Am: { notes: ['E4', 'A4', 'C5'], bass: 'A1' },
    F: { notes: ['F4', 'A4', 'C5'], bass: 'F1' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' },
  }, [[0, 0, 4, 'C'], [1, 0, 4, 'Am'], [2, 0, 4, 'F'], [3, 0, 4, 'G'], [4, 0, 4, 'C']]);

  // the story beats
  const ev = {
    stop: 5.0,      // you run out of breath
    roll: 5.2,      // one coin escapes and rolls to Pancho
    hop: 5.8,
    clin: 6.2,      // ...into Pancho: clin!
    tongue: 6.8,    // the Card's tongue shoots down the pipe
    grab: 7.15,     // and steals it
    gulp: 7.6,      // gulp
    restart: 8.8,   // you start pedalling again
  };
  // pedal speed (rad/s) and coin emission
  const W0 = 9;
  const speed = (t) => t < ev.stop ? 1 : t < ev.stop + 0.6 ? 1 - (t - ev.stop) / 0.6 : t < ev.restart ? 0 : t < ev.restart + 0.4 ? (t - ev.restart) / 0.4 : 1;
  let tot = 0; for (let x = 0; x < DURATION; x += 1 / 240) tot += speed(x) * W0 / 240;
  const K = (Math.round(tot / (2 * Math.PI)) * 2 * Math.PI) / tot; // whole turns per loop -> seamless
  const crank = (t) => { let a = 0; for (let x = 0; x < t; x += 1 / 240) a += speed(x) * W0 * K / 240; return a; };
  const EMIT = [];
  for (let e = 0; e < DURATION - 1e-6; e += 0.2) { const ee = +e.toFixed(2); if (ee < ev.stop - 0.1 || ee >= ev.restart + 0.4) EMIT.push(ee); }
  const DEST = ['T', 'A', 'T', 'N', 'T', 'T', 'A', 'N', 'T', 'A'];
  // pipe geometry (shared by film and song so every bite sounds exactly when it happens)
  const GEO = { TUBE_X: 960, LOW_Y: 1110, SPEED: 1100, MOUTH: { T: [640, 410], A: [562, 708], N: [538, 962] } };
  GEO.path = (d) => { const [mx, my] = GEO.MOUTH[d]; return [[455, 1287], [455, GEO.LOW_Y], [GEO.TUBE_X, GEO.LOW_Y], [GEO.TUBE_X, my], [mx + 40, my], [mx, my]]; };
  GEO.len = (P) => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
  const BITES = EMIT.map((e, i) => { const d = DEST[i % DEST.length]; return { d, t: +((e + GEO.len(GEO.path(d)) / GEO.SPEED) % DURATION).toFixed(3) }; });
  const markers = { clin: { t: ev.clin, sync: 'av' }, robo: ev.grab };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE: false, DURATION, clock, T, BEAT, m, chords, chordAt, ev, speed, crank, EMIT, DEST, GEO, BITES, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
