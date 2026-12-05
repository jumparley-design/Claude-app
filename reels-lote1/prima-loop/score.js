// THE SCORE — Plata con Patas · "La prima de diciembre": format "Máquina en loop" (ESTANDAR-VIDEO.md §9). 10 s, loops.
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
  const DURATION = 10;
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, F: { notes: ['F4', 'A4', 'C5'], bass: 'F1' },
    G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' }, Am: { notes: ['E4', 'A4', 'C5'], bass: 'A1' },
  }, [[0, 0, 4, 'C'], [1, 0, 4, 'F'], [2, 0, 4, 'G'], [3, 0, 4, 'Am'], [4, 0, 4, 'G']]);
  const ev = { drop: 0.3, burst: 0.6, enter: 6.0, reach: 6.9, grab: 7.3, munch: 7.6, leave: 8.1, gone: 8.9, back: 9.2 };
  const GEO = { X: 920, TOP: 470, SPEED: 1100, MOUTH: { G: [640, 690], E: [640, 950], B: [560, 1286] } };
  GEO.path = (d) => { const [mx, my] = GEO.MOUTH[d]; return d === 'B' ? [[GEO.X, GEO.TOP], [GEO.X, 1150], [mx, 1150], [mx, my]] : [[GEO.X, GEO.TOP], [GEO.X, my], [mx + 40, my], [mx, my]]; };
  GEO.len = (P) => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
  const PAT = ['G', 'E', 'G', 'G', 'E', 'G', 'E', 'E'];
  const COINS = [];
  for (let k = 0, e = ev.burst; e < 3.45; e += 0.1, k++) COINS.push({ e: +e.toFixed(2), d: PAT[k % PAT.length] });
  COINS.push({ e: 3.6, d: 'B' }, { e: 3.85, d: 'B' });
  COINS.forEach((c) => { c.P = GEO.path(c.d); c.arr = +(c.e + GEO.len(c.P) / GEO.SPEED).toFixed(3); });
  ev.bowl = COINS[COINS.length - 1].arr;
  const markers = { robo: { t: ev.grab, sync: 'av' }, bowl: ev.bowl };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE: false, DURATION, clock, T, BEAT, m, chords, chordAt, ev, GEO, COINS, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
