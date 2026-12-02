// THE SCORE — Plata con Patas: "¿Cuánto cuesta 'es poquito'?" (gastos hormiga, 14.5 s).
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
  const DURATION = T(6) + 2.5;

  const { chords, chordAt } = makeChords(clock, {
    D: { notes: ['A3', 'D4', 'F#4'], bass: 'D2' }, G: { notes: ['B3', 'D4', 'G4'], bass: 'G1' },
    A: { notes: ['A3', 'C#4', 'E4'], bass: 'A1' }, Bm: { notes: ['B3', 'D4', 'F#4'], bass: 'B1' },
  }, [[0, 0, 4, 'D'], [1, 0, 4, 'D'], [2, 0, 4, 'G'], [3, 0, 4, 'A'], [4, 0, 4, 'Bm'], [5, 0, 4, 'A'], [6, 0, 4, 'D']]);

  const HK = {
    a: [['F#5', 0, 1], ['F#5', 1, 1], ['A5', 2, 1], ['F#5', 3, 1], ['E5', 4, 1], ['D5', 5, 1], ['E5', 6, 2]],
    b: [['G5', 0, 1], ['G5', 1, 1], ['B5', 2, 1], ['G5', 3, 1], ['A5', 4, 2], ['C#6', 6, 2]],
    c: [['D5', 0, 1], ['F#5', 1, 1], ['A5', 2, 2], ['D6', 4, 3]],
  };

  const DAYS = 22, MONTHS = 12, PRICE = 6000;
  const ev = {
    price: T(0, 1.2), // "$ 6.000" price tag lands
    days0: T(1), days1: T(2) - 0.12,
    mes: T(2), // = $ 132.000 al mes
    months0: T(3), months1: T(4) - 0.12,
    year: T(4), // = $ 1.584.000 al año
    tip: T(4, 2.5),
    wink: T(6),
  };
  const dayTicks = Array.from({ length: DAYS }, (_, i) => ev.days0 + (ev.days1 - ev.days0) * i / (DAYS - 1));
  const monthTicks = Array.from({ length: MONTHS }, (_, i) => ev.months0 + (ev.months1 - ev.months0) * i / (MONTHS - 1));

  const melody = [...placeBar(clock, HK.a, 1), ...placeBar(clock, HK.b, 2), ...placeBar(clock, HK.a, 3, 2), ...placeBar(clock, HK.a, 5), ...placeBar(clock, HK.c, 6)];
  const brass = [{ t: ev.mes, dur: 1, midi: m('G4') }, { t: ev.year, dur: 1.2, midi: m('B4') }, ...placeBar(clock, HK.c, 6, -12)];

  const lines = BB.make([
    { id: 'poquito', who: 'hormiga', t: 0.15, text: '¡Es poquito!', ex: 1 },
    { id: 'cafecito', who: 'pancho', t: T(0, 2.3), text: 'Un cafecito...' },
    { id: 'coro', who: 'hormiga', t: T(1, 0.4), text: 'Poquito, poquito, poquito, poquito', speed: 0.9 },
    { id: 'ciento', who: 'pancho', t: T(2, 0.6), text: '¿¡Ciento treinta y dos mil!?', q: 1 },
    { id: 'solo', who: 'hormiga', t: T(3, 0.2), text: 'Y eso es solo el café...' },
    { id: 'vivo', who: 'pancho', t: T(4, 0.5), text: '¡Me están comiendo vivo!', ex: 1, pitch: 2 },
    { id: 'anoto', who: 'pancho', t: T(5, 0.2), text: 'Una semana anotando todo.' },
    { id: 'clin', who: 'pancho', t: T(6, 0.4), text: 'Clin clin, aprendí.' },
  ]);

  const fx = [
    [0.05, 'swish'], [ev.price, 'stamp'], [ev.price, 'coin', 0.5],
    ...dayTicks.map((t, i) => [t, 'tick', 0.8, -0.5 + (i % 5) * 0.25]), ...dayTicks.filter((_, i) => i % 3 === 0).map((t) => [t, 'coin', 0.2]),
    [ev.mes, 'stamp'], [ev.mes, 'crash'], [ev.mes, 'clin', 0.7],
    ...monthTicks.map((t) => [t, 'coin', 0.35]), ...monthTicks.map((t) => [t, 'tick', 0.6]),
    [ev.year, 'stamp', 1.2], [ev.year, 'boom'], [ev.year, 'crash'], [T(4, 0.5), 'bwomp'],
    [ev.tip - 0.4, 'whoosh'], [ev.tip, 'pop'], [ev.wink, 'clin'], [ev.wink + BEAT, 'coin', 0.6], [ev.wink, 'crash'],
  ];

  const markers = {
    price: { t: ev.price, sync: 'av' }, mes: { t: ev.mes, sync: 'av' }, year: { t: ev.year, sync: 'av' }, wink: { t: ev.wink, sync: 'av' },
  };

  const SCORE = {
    FPS, FORMAT, W, H, SAFE, WIDE: false, DURATION, clock, T, BEAT, m, chords, chordAt, ev, DAYS, MONTHS, PRICE, dayTicks, monthTicks,
    groove: [[1, 4], [5, 7]], big: [[6, 7]], sad: [[4, 5]], ticks: [0], melody, brass, lines, fx, markers,
  };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
