// THE SCORE — Plata con Patas · "Tu plata en el banco": format "Máquina en loop" (ESTANDAR-VIDEO.md §9). 10 s, loops.
// You feed coins up into the Bank; Comisiones nibbles every coin, Cuota de manejo eats some whole.
// Then the Bank pays your "Intereses": one tiny coin, with fanfare. You need a magnifying glass to see it.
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
    C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, Am: { notes: ['E4', 'A4', 'C5'], bass: 'A1' },
    F: { notes: ['F4', 'A4', 'C5'], bass: 'F1' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' },
  }, [[0, 0, 4, 'C'], [1, 0, 4, 'Am'], [2, 0, 4, 'F'], [3, 0, 4, 'G'], [4, 0, 4, 'C']]);
  // story: deposits until 4.8 · Tú waits · the Bank drops the interest · it lands (punchline) · magnifier · Bank burps · restart
  const ev = { wait: 6.0, hatch: 6.3, drop: 6.45, lupa: 7.6, lupaOff: 8.9, burp: 8.6, restart: 9.2 };
  const GEO = { X: 920, BOT: 1330, TOP: 395, SPEED: 1150, NIB: 700, MOUTH: { B: [735, 395], C: [610, 960] } };
  GEO.path = (d) => { const [mx, my] = GEO.MOUTH[d]; return [[GEO.X, GEO.BOT], [GEO.X, my], [mx, my]]; };
  GEO.len = (P) => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
  const PAT = ['B', 'B', 'C', 'B', 'B', 'C', 'B', 'C'];
  const COINS = [];
  // deposits every 0.3 s from 9.4 (previous loop) through 4.8: e may be negative = it started in the previous loop
  let k = 0;
  for (let e = -0.6; e <= 4.81; e += 0.3, k++) COINS.push({ e: +e.toFixed(2), d: PAT[k % PAT.length] });
  COINS.forEach((c) => {
    c.P = GEO.path(c.d); c.arr = +(c.e + GEO.len(c.P) / GEO.SPEED).toFixed(3);
    c.nib = c.d === 'B' ? +(c.e + (GEO.BOT - GEO.NIB) / GEO.SPEED).toFixed(3) : null; // Comisiones bites it here
  });
  // the interest coin: out of the Bank, down the pipe, into your hand
  GEO.down = [[GEO.MOUTH.B[0], GEO.MOUTH.B[1]], [GEO.X, GEO.TOP], [GEO.X, GEO.BOT + 40], [830, 1250]];
  ev.land = +(ev.drop + GEO.len(GEO.down) / 1400).toFixed(3);
  const markers = { intereses: { t: ev.land, sync: 'av' }, burp: ev.burp };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE: false, DURATION, clock, T, BEAT, m, chords, chordAt, ev, GEO, COINS, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
