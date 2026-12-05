// THE SONG — night ambience for a legend: drone, wind, river, crickets, a music box, a heartbeat and the wail. -> out/music.wav
const fs = require('fs');
const path = require('path');
const { Bus, reverb, pingpong, SR } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, frases, cierre, grito, tGrito, TL } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const pad = bus(), amb = bus(), keys = bus(), fx = bus(), hits = bus(), vo = bus(), verb = bus(), dly = bus();
const P = (p) => frases.find((f) => f.plano === p);
const NIGHT = ['aparicion', 'rio_noche', 'agua', 'busqueda', 'nunca', 'alma', 'grito', 'ventana'];
const isNight = (t) => { const f = [...frases].reverse().find((x) => t >= x.t - 0.1) || frases[0]; return NIGHT.includes(f.plano); };
let seed = 100; const S = () => ++seed;

// 1. drone: low pad on the minor loop, darker at night
for (const c of sc.chords) {
  if (c.t0 >= DURATION) break;
  const dur = Math.min(c.t1, DURATION) - c.t0;
  for (const n of c.notes) { const { L, R } = I.padNote(n - 12, dur, { cutoff: 700, attack: 1.2, release: 1.5 }); pad.addStereo(L, R, c.t0, 0.05); }
  const { L, R } = I.padNote(c.bass + 12, dur, { cutoff: 380, attack: 1.5, release: 1.5 }); pad.addStereo(L, R, c.t0, 0.06);
}

// 2. river (constant) and wind (gusts, stronger at night)
amb.addMono(I.noiseSweep(DURATION, 160, 260, { q: 0.5, pink: true, shape: (x) => Math.min(1, x * 20, (1 - x) * 20), seed: 3 }), 0, 0.05);
for (let t = -1, k = 0; t < DURATION; t += 3.2, k++) {
  const len = 5.5, hi = 500 + (k % 3) * 250;
  amb.addMono(I.noiseSweep(len, 260, hi, { q: 1.6, pink: true, seed: S() }), Math.max(0, t), (isNight(t + 2) ? 0.09 : 0.04), k % 2 ? 0.5 : -0.5);
}

// 3. crickets at night: little triple chirps
for (let t = 0.2, k = 0; t < DURATION; t += 0.72 + (k % 5) * 0.11, k++) {
  if (!isNight(t)) continue;
  const pan = ((k * 37) % 10) / 5 - 1;
  for (let j = 0; j < 3; j++) amb.addMono(I.bell(4300 + (k % 3) * 160, 0.025, 0.6, 1.0), t + j * 0.045, 0.035, pan);
}

// 4. music box: the "érase una vez" theme over the story (planos 2–5) and the grandmother (13)
const THEME = [69, 72, 76, 74, 72, 71, 69, 64, 65, 69, 72, 71, 68, 69]; // A C E D C B A E F A C B G# A
function caja(t0, t1, gain) {
  let i = 0;
  for (let t = t0; t < t1 - 0.3; t += BEAT * (i % 4 === 3 ? 2 : 1), i++) {
    const n = THEME[i % THEME.length], p = I.musicBox(n + 12, { decay: 1.6 });
    keys.addMono(p, t, gain, (i % 2 ? 0.25 : -0.25)); dly.addMono(p, t, gain * 0.35); verb.addMono(p, t, gain * 0.4);
  }
}
const p2 = P('pueblo'), p6 = P('rio_noche'), p13 = P('abuela');
if (p2 && p6) caja(p2.t - 0.3, p6.t, 0.16);
if (p13) caja(p13.t, cierre.t, 0.13);

// 5. heartbeat from the search to the scream, getting faster
const hb0 = P('busqueda'), hb1 = tGrito;
if (hb0 && hb1) for (let t = hb0.t; t < hb1 - 0.2;) { hits.addMono(I.heartbeat(), t, 0.5); t += 1.0 - 0.45 * (t - hb0.t) / (hb1 - hb0.t); }

// 6. the wail: faint under the hook, full on the scream
const wail = (t, midi, len, g, shout = 1) => {
  for (const [d, type, sd] of [[0, 'alto', 1], [0.07, 'alto', 2], [0.03, 'tenor', 3]]) {
    const v = I.voice(midi + (type === 'tenor' ? -12 : 0), len, { syl: 'a', type, glide: -6, vib: 0.7, breath: 0.35, shout, seed: sd });
    fx.addMono(v, t + d, g * (type === 'tenor' ? 0.4 : 1), sd === 2 ? 0.3 : -0.2); verb.addMono(v, t + d, g * 1.3);
  }
};
wail(0.5, 76, 2.6, 0.09);
if (grito) {
  wail(tGrito, 79, 2.8, 0.3, 1.6);
  hits.addMono(I.thud(55, 0.25), tGrito, 1.0); hits.addMono(I.crash(9), tGrito, 0.45);
  hits.addMono(I.subBoom(2.4, 70, 26), tGrito, 0.9);
  hits.addMono(I.noiseSweep(0.9, 300, 4000, { q: 1.5, shape: (x) => x * x }), tGrito - 0.9, 0.22); // the rise into it
}

// 7. transitions: a breath of wind on every cut; a bell on the closing card
for (const f of frases) {
  if (f.i === 0 || f === cierre || f === grito) continue;
  fx.addMono(I.noiseSweep(1.1, 700, 200, { q: 1.0, pink: true, seed: S() }), Math.max(0, f.t - 0.5), 0.12);
}
const toll = (t, g) => { const b = I.bell(220, 2.4, 1.3, 1.41); hits.addMono(b, t, g); verb.addMono(b, t, g * 0.8); };
hits.addMono(I.thud(70, 0.12), cierre.t, 0.6); toll(cierre.t, 0.45); toll(cierre.t + BEAT * 2, 0.3);

// 7b. ESTANDAR §6: a whoosh on every whip, a hit on every crash zoom
for (const tm of sc.TOMAS) {
  if (tm.trans === 'whip') fx.addMono(I.noiseSweep(0.4, 250, 3500, { q: 1.4, shape: (x) => Math.sin(Math.PI * x) ** 2, seed: S() }), Math.max(0, tm.t0 - 0.12), 0.35);
  if (tm.mov === 'crash') { hits.addMono(I.thud(60, 0.14), tm.t0, 0.55); fx.addMono(I.noiseSweep(0.3, 2500, 400, { q: 1.2, seed: S() }), tm.t0, 0.18); }
}

// 8. narration
if (TL.modo === 'voz' && fs.existsSync(path.join(__dirname, 'out', 'voz.wav'))) {
  const b = MIX.loadAudio(path.join(__dirname, 'out', 'voz.wav'), { at: TL.LEAD, length: DURATION });
  for (let i = 0; i < Math.min(vo.n, b.n); i++) { vo.L[i] += b.L[i]; vo.R[i] += b.R[i]; }
  MIX.duck([pad, amb, keys, fx, verb, dly], vo, { depth: 0.5, threshold: 0.015, release: 0.5 });
}

const stems = { pad, amb, keys, fx, hits, vo, verb: reverb(verb, { room: 0.92, damp: 0.5 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 2500) };
const GAIN = { pad: 2.2, amb: 1.2, keys: 1.0, fx: 1.0, hits: 0.9, vo: 2.4, verb: 1.1, dly: 0.8 };
const mix = MIX.mixdown(stems, GAIN);
MIX.highpass(mix, 22);
MIX.fadeOut(mix, DURATION - 1.5, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${TL.modo}${M.lufs !== undefined ? ', ' + M.lufs.toFixed(1) + ' LUFS' : ''})`);
