// THE SCORE — Plata con Patas, capítulo 1: "El Sueldo llega a casa".
// Single source of truth: every hit below is read by song.js (sound) AND film.js (picture).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 120, offset: 0 }); // 1 beat = 0.5 s, 1 bar = 2 s
  const { T, BEAT } = clock;
  const DURATION = T(19) + 0.5; // 38.5 s

  // ---------- sections ----------
  const S = {
    hook: [0, T(1)],
    payday: [T(1), T(4)],
    rent: [T(4), T(6)],
    bills: [T(6), T(8)],
    ants: [T(8), T(10)],
    day5: [T(10), T(12)],
    rewind: [T(12), T(13)],
    lesson: [T(13), T(17)],
    outro: [T(17), DURATION],
  };

  // ---------- harmony (F major, bouncy; sad Dm in "día 5") ----------
  const { chords, chordAt } = makeChords(clock, {
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' },
    Bb: { notes: ['Bb3', 'D4', 'F4'], bass: 'Bb1' },
    Gm: { notes: ['Bb3', 'D4', 'G4'], bass: 'G1' },
    A: { notes: ['A3', 'C#4', 'E4'], bass: 'A1' },
  }, [
    [0, 0, 4, 'F'],
    [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'Bb'],
    [4, 0, 4, 'Dm'], [5, 0, 4, 'Bb'],
    [6, 0, 4, 'Gm'], [7, 0, 4, 'C'],
    [8, 0, 4, 'Dm'], [9, 0, 4, 'A'],
    [10, 0, 4, 'Dm'], [11, 0, 4, 'Bb'],
    [13, 0, 4, 'F'], [14, 0, 4, 'C'], [15, 0, 4, 'Bb'],
    [16, 0, 4, 'C'], [17, 0, 4, 'F'], [18, 0, 4, 'F'],
  ]);

  // ---------- hook (8th grid: [note, start8th, dur8ths]) ----------
  const HOOK = {
    a: [['C5', 0, 1], ['F5', 1, 1], ['A5', 2, 2], ['G5', 4, 1], ['F5', 5, 1], ['D5', 6, 2]],
    b: [['C5', 0, 1], ['E5', 1, 1], ['G5', 2, 2], ['F5', 4, 1], ['E5', 5, 1], ['C5', 6, 2]],
    c: [['D5', 0, 2], ['F5', 2, 2], ['Bb5', 4, 3]],
    sad: [['A4', 0, 3], ['F4', 3, 1], ['E4', 4, 2], ['D4', 6, 2]],
    sad2: [['D5', 0, 3], ['C5', 3, 1], ['Bb4', 4, 2], ['A4', 6, 2]],
  };

  // ---------- events ----------
  const ev = {
    doorOpen: T(1), // the door bangs open, El Sueldo arrives
    payday: T(2), // "DÍA DE PAGO" stamp
    bell1: T(4), // ding-dong: el Arriendo
    snipRent: T(5), // -40%
    bell2: T(6), // ding-dong: las Cuentas
    snipBills: [T(7, 0), T(7, 1), T(7, 2)], // three snips, -25%
    antsIn: T(8), // ants climb through the window
    ants20: T(9, 2), // -20% stamp
    day5: T(10), // hard cut: DÍA 5, the ghost
    cry: T(11), // "¡Se me fue la plata por la rendija!"
    rewind: T(12), // rewind back to day 1
    coin: T(13), // Pancho pays himself first: CLIN
    rule: T(14), // "Págate a ti primero"
    wink: T(17), // "Clin clin, aprendí."
    end: T(18),
  };
  // the ants: each one walks in on an 8th note and steals a coin
  const ants = Array.from({ length: 8 }, (_, i) => ({ i, t: T(8) + i * BEAT / 2, item: ['coffee', 'bag', 'coin', 'phone'][i % 4] }));

  // pieces of El Sueldo left (1 = whole)
  const remain = [[0, 1], [ev.snipRent, 0.6], [ev.snipBills[0], 0.52], [ev.snipBills[1], 0.44], [ev.snipBills[2], 0.35], [ev.ants20, 0.15]];

  // ---------- melody lines ----------
  const pizz = [
    ...placeBar(clock, HOOK.a, 1), ...placeBar(clock, HOOK.b, 2), ...placeBar(clock, HOOK.c, 3),
    ...placeBar(clock, HOOK.a, 5, -2), ...placeBar(clock, HOOK.b, 7, -2),
    ...placeBar(clock, HOOK.a, 13), ...placeBar(clock, HOOK.b, 14), ...placeBar(clock, HOOK.a, 15), ...placeBar(clock, HOOK.c, 16),
  ];
  const sadBox = [...placeBar(clock, HOOK.sad, 10, 12), ...placeBar(clock, HOOK.sad2, 11, 12)];
  const brass = [...placeBar(clock, HOOK.a, 17), { t: T(18), dur: 1.5, midi: m('F5') }];


  // ---------- voices (rendered by voices.js; bubbles and lip-sync read out/vo.json) ----------
  const vo = [
    { id: 'hook', who: 'pancho', t: 0.2, text: 'Día 1... vs. día 5.', say: 'Día uno... versus, día cinco.' },
    { id: 'llegaste', who: 'pancho', t: T(1, 0.5), text: '¡LLEGASTE!', say: '¡Llegaste!' },
    { id: 'pago', who: 'sueldo', t: T(1, 2.1), text: '¡Día de pago!', say: '¡Día de pagooo!' },
    { id: 'extrane', who: 'pancho', t: T(2, 0.9), text: '¡Te extrañé tanto!' },
    { id: 'ahorro', who: 'pancho', t: T(3, 0.2), text: '¡Este mes SÍ ahorro!', say: '¡Este mes, sí que ahorro!' },
    { id: 'arriendo', who: 'arriendo', t: T(4, 1.9), text: 'Lo mío, mijo.' },
    { id: 'cuentas', who: 'cuentas', t: T(6, 2), text: '¡Holaaa!', say: '¡Holaaaa!' },
    { id: 'hormiga', who: 'hormiga', t: T(8, 1), text: 'Es poquito, es poquito...', say: 'Es poquito, es poquito, es poquito.' },
    { id: 'ghost', who: 'ghost', t: T(10, 0.6), text: 'Chao, nos vemos el 30', say: 'Chao... nos vemos el treinta.' },
    { id: 'cry', who: 'pancho', t: T(11, 0.1), text: '¡Se me fue la plata por la rendija!', length: 0.75 },
    { id: 'truco', who: 'pancho', t: T(13, 1), text: 'El truco:', say: 'El truco.' },
    { id: 'regla', who: 'pancho', t: T(14, 0.3), text: 'Págate a ti primero.' },
    { id: 'apenas', who: 'pancho', t: T(14, 3), text: 'Apenas llega el sueldo, separa un poquito para ti.' },
    { id: 'sobra', who: 'pancho', t: T(16, 0), text: 'Si esperas a que sobre... nunca sobra.', say: 'Si esperas a que sobre... nunca sobra.' },
    { id: 'clin', who: 'pancho', t: T(17, 0.5), text: 'Clin clin, aprendí.', say: 'Clin, clin. Aprendí.' },
    { id: 'guarda', who: 'pancho', t: T(18, 0), text: 'Guárdalo para el próximo día de pago', say: '¡Guárdalo para el próximo día de pago!', length: 0.75 },
  ];

  // ---------- named moments (verify measures the 'av' ones) ----------
  const markers = {
    door: { t: ev.doorOpen, sync: 'av' },
    payday: { t: ev.payday, sync: 'av' },
    rent: { t: ev.snipRent, sync: 'av' },
    bills: { t: ev.snipBills[0], sync: 'av' },
    ants: ev.antsIn,
    day5: { t: ev.day5, sync: 'av' },
    cry: ev.cry,
    rewind: ev.rewind,
    coin: { t: ev.coin, sync: 'av' },
    rule: ev.rule,
    wink: { t: ev.wink, sync: 'av' },
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, ev, ants, remain, pizz, sadBox, brass, markers, vo };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
