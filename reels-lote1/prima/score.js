// THE SCORE — Plata con Patas, cap. 2: "Llegó la Prima" (versión corta, 20 s).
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
  const DURATION = T(9) + 2.5;

  const { chords, chordAt } = makeChords(clock, {
    G: { notes: ['B3', 'D4', 'G4'], bass: 'G2' }, C: { notes: ['C4', 'E4', 'G4'], bass: 'C2' },
    D: { notes: ['A3', 'D4', 'F#4'], bass: 'D2' }, Em: { notes: ['B3', 'E4', 'G4'], bass: 'E2' },
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
  }, [[0, 0, 4, 'G'], [1, 0, 4, 'G'], [2, 0, 4, 'C'], [3, 0, 4, 'D'], [4, 0, 4, 'Em'], [5, 0, 4, 'Am'],
    [6, 0, 4, 'G'], [7, 0, 4, 'C'], [8, 0, 4, 'D'], [9, 0, 4, 'G']]);

  // a jingle-bells-ish comedy hook (original)
  const HK = {
    a: [['D5', 0, 1], ['B5', 1, 1], ['A5', 2, 1], ['G5', 3, 1], ['D5', 4, 3]],
    b: [['E5', 0, 1], ['C6', 1, 1], ['B5', 2, 1], ['A5', 3, 1], ['F#5', 4, 3]],
    c: [['G5', 0, 1], ['G5', 1, 1], ['B5', 2, 2], ['D6', 4, 3]],
    sad: [['B4', 0, 3], ['G4', 3, 1], ['F#4', 4, 2], ['E4', 6, 2]],
  };

  const ev = {
    land: T(0, 2), // La Prima cae del techo
    gang: T(2), // llegan Visa-lentina y las hormigas
    cuts: [T(3, 0), T(3, 1), T(3, 2), T(3, 3)], // REGALOS, NOVENAS, ESTRENO, PASEO
    enero: T(4), // corte seco: ENERO
    rewind: T(5), // rebobina
    split: T(5, 2.5), // "la parto en tres"
    jars: [T(6, 0), T(6, 2), T(7, 0)], // 50 / 30 / 20
    dato: T(7, 2.5),
    wink: T(9),
  };
  const cutsLabel = ['REGALOS', 'NOVENAS', 'ESTRENO', 'PASEO'];
  const remain = [[0, 1], [ev.cuts[0], 0.78], [ev.cuts[1], 0.55], [ev.cuts[2], 0.33], [ev.cuts[3], 0.1]];

  const melody = [...placeBar(clock, HK.a, 1), ...placeBar(clock, HK.b, 2), ...placeBar(clock, HK.a, 6), ...placeBar(clock, HK.b, 7), ...placeBar(clock, HK.c, 8)];
  const box = placeBar(clock, HK.sad, 4);
  const brass = [...placeBar(clock, HK.c, 9).map((n) => ({ ...n, midi: n.midi - 12 }))];

  const lines = BB.make([
    { id: 'prima', who: 'pancho', t: 0.15, text: '¿¡La PRIMA!?', q: 1 },
    { id: 'vengo', who: 'prima', t: T(1, 0.2), text: '¡Vengo una vez por semestre!', ex: 1 },
    { id: 'gozo', who: 'pancho', t: T(1, 2.2), text: '¡Este diciembre la gozo toda!', ex: 1 },
    { id: 'cuotas', who: 'visa', t: T(2, 0.4), text: 'Tranqui, papi... en cuotas.' },
    { id: 'natilla', who: 'hormiga', t: T(2, 2.3), text: '¡Natilla! ¡Buñuelos! ¡Regalos!', ex: 1 },
    { id: 'mijo', who: 'arriendo', t: T(4, 0.7), text: 'Lo mío, mijo.' },
    { id: 'rendija', who: 'pancho', t: T(4, 2.2), text: '¡Se me fue por la rendija!', ex: 1, pitch: 2 },
    { id: 'tres', who: 'pancho', t: T(5, 2.6), text: 'Mejor... la parto en tres.' },
    { id: 'clin', who: 'pancho', t: T(9, 0.4), text: 'Clin clin, aprendí.' },
  ]);

  const fx = [
    [0.05, 'swish'], [ev.land - 0.35, 'whistle', 0.8], [ev.land, 'stamp'], [ev.land, 'jingle', 1.4], [ev.land, 'crash'],
    [T(1), 'jingle'], [ev.gang, 'whoosh'], [ev.gang, 'boing', 0.8],
    ...ev.cuts.map((t, i) => [t, 'snip', 1, -0.3 + i * 0.2]), ...ev.cuts.map((t) => [t + 0.06, 'coin', 0.5]),
    [ev.enero, 'scratch'], [ev.enero + 0.5, 'ding', 0.8], [T(4, 2.2), 'bwomp'],
    [ev.rewind, 'rewind'], [ev.split, 'stamp'], [ev.split, 'crash', 0.8],
    ...ev.jars.map((t) => [t, 'clin']), [ev.dato, 'pop'], [ev.wink, 'clin'], [ev.wink + BEAT, 'coin', 0.6], [ev.wink, 'crash'],
  ];

  const markers = {
    land: { t: ev.land, sync: 'av' }, cut1: { t: ev.cuts[0], sync: 'av' }, enero: { t: ev.enero, sync: 'av' },
    jar1: { t: ev.jars[0], sync: 'av' }, jar3: { t: ev.jars[2], sync: 'av' }, wink: { t: ev.wink, sync: 'av' },
  };

  const SCORE = {
    FPS, FORMAT, W, H, SAFE, WIDE: false, DURATION, clock, T, BEAT, m, chords, chordAt, ev, remain, cutsLabel,
    groove: [[1, 4], [6, 10]], big: [[8, 10]], sad: [[4, 5]], ticks: [], melody, box, brass, lines, fx, gates: [[ev.rewind + 0.9, ev.split - 0.01]], markers,
  };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
