// "Perdiste este cliente a las 11:04 p. m." (9:16, ~26s). Versión inmobiliaria, ficticia. Fuente única de verdad:
// la música (song.js) y la imagen (film.js) leen los mismos eventos.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = '9:16';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 118, offset: 0.04 });
  const { T, BEAT, BAR } = clock; // BEAT ≈0.51s, BAR ≈2.03s
  const DURATION = T(12) + 1.2; // ≈ 25.7s

  // escenas, una por compás
  const S = {
    noche: [0, T(1)], chat1: [T(1), T(2)], cerrada: [T(2), T(3)], espera: [T(3), T(4)],
    chat2: [T(4), T(6)], agendada: [T(6), T(7)], manana: [T(7), T(8)],
    precio: [T(8), T(9)], horario: [T(9), T(10)], cta: [T(10), DURATION],
  };

  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
    Esus: { notes: ['A3', 'B3', 'E4'], bass: 'E2' },
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' },
  }, [
    [0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'Am'], [3, 0, 4, 'Esus'],
    [4, 0, 4, 'F'], [5, 0, 4, 'G'],
    [6, 0, 4, 'C'], [7, 0, 4, 'Am'], [8, 0, 4, 'F'], [9, 0, 4, 'G'],
    [10, 0, 4, 'C'], [11, 0, 2, 'F'], [11, 2, 2, 'G'], [12, 0, 4, 'C'],
  ]);

  const ev = {
    hook: T(0, 0), // GOLPE 1: "Perdiste este paciente"
    hook2: T(0, 1), // GOLPE 2: "a las 11:04 p. m."
    notif: T(0, 2), // notificación del mensaje
    hook3: T(0, 3), // "mientras tu clínica dormía"
    envio1: T(1, 1), // "¿cuánto cuesta…?" a tu clínica
    cerrado: T(2, 0), // corte a la clínica cerrada
    envio2: T(4, 0.5), // el mismo mensaje a la competencia
    typing: T(4, 2), // la competencia escribe…
    resp: T(5, 0), // responde (30 s después en la historia)
    elige: T(5, 2), // "10 am porfa"
    breath: [T(5, 3.5), T(6)],
    cita: T(6), // CITA AGENDADA: el golpe
    visto: T(7, 2.5), // tu clínica escribe a las 9 am… y queda en visto
    precio: T(8), horario: T(9),
    cta: T(10),
    enviar: T(11, 2), // envía el comentario
  };

  // relojes que avanzan en cada pulso (escenas de espera)
  const relojCerrada = [0, 1, 2, 3].map((i) => ({ t: T(2, i), txt: ['23:05', '23:12', '23:20', '23:31'][i], midi: m(['E5', 'D5', 'C5', 'B4'][i]) }));
  const relojEspera = [0, 1, 2, 3].map((i) => ({ t: T(3, i), txt: ['23:48', '00:15', '00:42', '01:10'][i], midi: m(['A4', 'G#4', 'G4', 'F#4'][i]) }));

  // chats (cada burbuja es una nota: paciente = e-piano, clínica = guitarra)
  const PREGUNTA = 'Hola, ¿el apartamento en Laureles sigue disponible?';
  const chat1 = [{ t: ev.envio1, who: 'me', text: PREGUNTA, midi: m('E5') }];
  const chat2 = [
    { t: ev.envio2, who: 'me', text: PREGUNTA, midi: m('E5') },
    { t: ev.resp, who: 'them', text: '¡Hola! Sí, sigue disponible. ¿Lo ves mañana 10\u00a0a.\u00a0m. o 4\u00a0p.\u00a0m.?', midi: m('G5') },
    { t: ev.elige, who: 'me', text: '10 a. m. porfa', midi: m('C5') },
  ];
  const chatManana = [
    { t: T(7, 0), who: 'them', text: PREGUNTA, midi: null, viejo: true },
    { t: T(7, 1), who: 'me', text: 'Hola, ¿sigues interesado?', midi: m('A4') },
  ];

  // frases finales: una palabra por pulso
  const frase1 = ['No', 'lo', 'perdiste', 'por precio.'].map((w, i) => ({ w, t: T(8, i) }));
  const frase2 = ['Lo', 'perdiste', 'por', 'horario.'].map((w, i) => ({ w, t: T(9, i) }));
  // ASISTENTE se teclea letra por letra en corcheas
  const tecleo = 'ASISTENTE'.split('').map((c, i) => ({ c, t: T(10, 1 + i * 0.5), midi: m(['C5', 'D5', 'E5', 'G5', 'E5', 'G5', 'A5', 'G5', 'C6'][i]) }));

  // arpegio en semicorcheas que empuja (compases 0–5), sigue el acorde
  const ARP = { Am: ['A4', 'C5', 'E5', 'A5'], F: ['A4', 'C5', 'F5', 'A5'], Esus: ['B4', 'E5', 'A5', 'B5'], G: ['B4', 'D5', 'G5', 'B5'] };
  const hookNotes = [];
  for (let b = 0; b < 6; b++) for (let k = 0; k < 16; k++) {
    const t = T(b, k / 4); const c = chordAt(t); const a = ARP[c && c.name] || ARP.Am;
    hookNotes.push({ t, dur: BEAT / 4, midi: m(a[[0, 1, 2, 3, 2, 1][k % 6]]), acc: k % 4 === 0 });
  }
  const hookDrop = [
    ...placeBar(clock, [['E5', 0, 1], ['G5', 1, 1], ['C6', 2, 2], ['G5', 4, 1], ['E5', 5, 1], ['D5', 6, 2]], 6),
    ...placeBar(clock, [['E5', 0, 1], ['G5', 1, 1], ['C6', 2, 2], ['D6', 4, 2], ['E6', 6, 2]], 10),
  ];
  const confeti = [];
  { const r = U.mulberry32(7); for (let i = 0; i < 70; i++) confeti.push({ x: r(), d: r() * 0.35, s: 0.6 + r() * 0.8, spin: r() * 8, c: i % 4, seed: i }); }
  const estrellas = [];
  { const r = U.mulberry32(3); for (let i = 0; i < 40; i++) estrellas.push({ x: r(), y: r() * 0.55, r: 2 + r() * 4, ph: r() * 6 }); }

  const markers = {
    envio1: ev.envio1,
    hook: { t: ev.hook, sync: 'av' },
    cerrado: { t: ev.cerrado, sync: 'v' },
    resp: ev.resp,
    breath: ev.breath[0],
    cita: { t: ev.cita, sync: 'av' },
    visto: ev.visto,
    precio: { t: ev.precio, sync: 'av' },
    horario: { t: ev.horario, sync: 'av' },
    cta: { t: ev.cta, sync: 'av' },
    enviar: { t: ev.enviar, sync: 'a' },
  };

  const SCORE = {
    FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, markers,
    relojCerrada, relojEspera, chat1, chat2, chatManana, frase1, frase2, tecleo, hookNotes, hookDrop, confeti, estrellas,
  };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
