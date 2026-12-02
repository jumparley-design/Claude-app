// THE SCORE — Plata con Patas: "Red flags de Visa-lentina" (16.5 s).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const BB = node ? require('./babble') : globalThis.BABBLE;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT } = clock;
  const DURATION = T(7) + 2.5;

  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' }, F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' }, G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' }, E: { notes: ['G#3', 'B3', 'E4'], bass: 'E2' },
  }, [[0, 0, 4, 'Am'], [1, 0, 4, 'Am'], [2, 0, 4, 'F'], [3, 0, 4, 'E'], [4, 0, 4, 'Am'], [5, 0, 4, 'C'], [6, 0, 4, 'G'], [7, 0, 4, 'C']]);

  // sultry tango-ish hook (original)
  const HK = {
    a: [['E5', 0, 1], ['F5', 1, 1], ['E5', 2, 1], ['D#5', 3, 1], ['E5', 4, 2], ['A4', 6, 2]],
    b: [['C5', 0, 1], ['D5', 1, 1], ['E5', 2, 1], ['F5', 3, 1], ['E5', 4, 2], ['B4', 6, 2]],
    c: [['C5', 0, 1], ['E5', 1, 1], ['G5', 2, 2], ['C6', 4, 3]],
  };

  const ev = {
    flags: [T(1), T(2), T(3)],
    coins: [T(2, 0.5), T(2, 2.5), T(3, 0.5), T(3, 2.5)], // a coin a month into La Deuda
    deuda: T(2), // La Deuda appears
    toxic: T(4), // scratch: "¡Esto es TÓXICO!"
    total: T(5), // PAGA EL TOTAL
    bag: T(5, 1), // the big bag lands, La Deuda shrinks
    nope: T(6), // "Hoy no, Visa-lentina."
    wink: T(7),
  };

  const melody = [...placeBar(clock, HK.a, 0), ...placeBar(clock, HK.b, 1), ...placeBar(clock, HK.a, 2), ...placeBar(clock, HK.b, 3, -1), ...placeBar(clock, HK.a, 5, 3), ...placeBar(clock, HK.b, 6, 3)];
  const brass = placeBar(clock, HK.c, 7, -12);
  const box = placeBar(clock, [['A4', 0, 3], ['G#4', 3, 1], ['E4', 4, 4]], 4, 12);

  const lines = BB.make([
    { id: 'minimo', who: 'visa', t: 0.25, text: 'Tranqui... paga el mínimo.' },
    { id: 'bonita', who: 'pancho', t: T(0, 2.9), text: '¡Ay, qué linda!', ex: 1 },
    { id: 'aqui', who: 'deuda', t: T(2, 1.4), text: 'Sigo aquí...', echo: 1 },
    { id: 'nam', who: 'deuda', t: T(3, 1.4), text: 'Ñam... intereses.', echo: 1 },
    { id: 'toxico', who: 'pancho', t: T(4, 0.3), text: '¡Esto es TÓXICO!', ex: 1, pitch: 2 },
    { id: 'dejando', who: 'visa', t: T(5, 2.2), text: '¿Me estás dejando?', q: 1 },
    { id: 'hoyno', who: 'pancho', t: T(6, 0.2), text: 'Hoy no, Visa-lentina.' },
    { id: 'clin', who: 'pancho', t: T(7, 0.4), text: 'Clin clin, aprendí.' },
  ]);

  const fx = [
    [0.05, 'swish'],
    ...ev.flags.map((t) => [t, 'stamp']), ...ev.flags.map((t) => [t, 'whistle', 0.5]),
    [ev.deuda, 'boom', 0.7],
    ...ev.coins.map((t) => [t, 'coin', 0.6]), ...ev.coins.map((t) => [t + 0.12, 'pop', 0.8]),
    [ev.toxic, 'scratch'], [T(4, 0.3), 'bwomp'],
    [ev.total, 'stamp'], [ev.total, 'crash'], [ev.bag - 0.3, 'whoosh'], [ev.bag, 'thud', 1.2], [ev.bag, 'clin'], [ev.bag + 0.15, 'boing'],
    [ev.nope, 'stamp'], [T(6, 2), 'swish'], [ev.wink, 'clin'], [ev.wink + BEAT, 'coin', 0.6], [ev.wink, 'crash'],
  ];

  const markers = {
    flag1: { t: ev.flags[0], sync: 'av' }, flag3: { t: ev.flags[2], sync: 'av' }, toxic: { t: ev.toxic, sync: 'av' },
    total: { t: ev.total, sync: 'av' }, bag: { t: ev.bag, sync: 'av' }, wink: { t: ev.wink, sync: 'av' },
  };

  const SCORE = {
    FPS, FORMAT, W, H, SAFE, WIDE: false, DURATION, clock, T, BEAT, m, chords, chordAt, ev,
    groove: [[1, 4], [5, 8]], big: [[7, 8]], sad: [[4, 5]], ticks: [0], melody, box, brass, lines, fx, markers,
  };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
