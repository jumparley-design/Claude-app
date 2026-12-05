// THE SONG — light, curious groove under the narration; a sound on every scene change. -> out/music.wav
const fs = require('fs');
const path = require('path');
const { Bus, reverb, pingpong, SR } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, clock, frases, cierre, TL } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), vo = bus(), verb = bus(), dly = bus();
const bars = Math.ceil(DURATION / (BEAT * 4));

// drums: soft and steady (it's an explainer, the voice leads)
const K = I.kick({ punch: 0.9 }), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], SH = I.shaker(0.7, 15);
const kicks = [];
clock.eachStep(0, bars, 16, (t, b, s) => {
  if (t >= cierre.t + 0.01 && t < cierre.t + 0.5) return;
  if (s === 0 || s === 10) { drums.addMono(K, t, 0.8); kicks.push(t); }
  if (s === 4 || s === 12) drums.addMono(CL, t, 0.35);
  if (s % 2 === 0) drums.addMono(HC[(s / 2) % 2], t, s % 4 === 2 ? 0.16 : 0.08, -0.3);
  else if (s % 4 === 3) drums.addMono(SH, t, 0.07, 0.3);
});
clock.eachStep(0, bars, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return;
  if (s === 0 || s === 3 || s === 6) bass.addMono(I.bass(c.bass + 12, BEAT * 0.45, { bright: 0.4 }), t, 0.5);
});
for (const c of sc.chords) for (const n of c.notes) { const { L, R } = I.padNote(n - 12, c.t1 - c.t0, { cutoff: 1400, attack: 0.1, release: 0.5 }); pad.addStereo(L, R, c.t0, 0.05); }
// plucked arpeggio, the "curious" sound
clock.eachStep(0, bars, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c || s % 2) return;
  const n = c.notes[[0, 1, 2, 1][(s / 2) % 4]] + 12;
  const p = I.pluck(n, { decay: 0.2 }); keys.addMono(p, t, 0.22, s % 4 ? 0.3 : -0.3); dly.addMono(p, t, 0.08);
});

// fx: a swish on every scene change, special hits per scene type
const coin = (t, g = 0.4) => { fx.addMono(I.bell(2637, 0.22, 1.6, 2.0), t, g); fx.addMono(I.bell(3520, 0.3, 1.2, 2.0), t + 0.07, g * 0.8); verb.addMono(I.bell(3520, 0.3, 1.2, 2.0), t + 0.07, g * 0.3); };
for (const f of frases) {
  const tipo = f.escena && f.escena.tipo;
  fx.addMono(I.paperFwip(1.1, f.i + 3), Math.max(0, f.t - 0.12), 0.32);
  if (tipo === 'dato') { fx.addMono(I.thud(70, 0.1), f.t + 0.15, 0.6); fx.addMono(I.pop(1500, 7), f.t + 0.15, 0.4); }
  if (tipo === 'precio') coin(f.t + (f.end - f.t) * 0.45, 0.5);
  if (tipo === 'grafica') fx.addMono(I.noiseSweep(0.6, 300, 2400, { q: 2 }), f.t + 0.1, 0.15);
  if (tipo === 'pregunta') fx.addMono(I.boing(), f.t + 0.05, 0.25);
}
for (const tm of sc.TOMAS) { // ESTANDAR §6
  if (tm.trans === 'whip') fx.addMono(I.noiseSweep(0.4, 250, 3500, { q: 1.4, shape: (x) => Math.sin(Math.PI * x) ** 2, seed: 40 + tm.f }), Math.max(0, tm.t0 - 0.12), 0.35);
  if (tm.mov === 'crash') { fx.addMono(I.thud(70, 0.1), tm.t0, 0.5); fx.addMono(I.pop(1800, 9), tm.t0, 0.25); }
}
coin(cierre.t, 0.6); coin(cierre.t + BEAT, 0.5);
drums.addMono(I.crash(18), cierre.t, 0.3);

// narration
if (TL.modo === 'voz' && fs.existsSync(path.join(__dirname, 'out', 'voz.wav'))) {
  const b = MIX.loadAudio(path.join(__dirname, 'out', 'voz.wav'), { at: TL.LEAD, length: DURATION });
  for (let i = 0; i < Math.min(vo.n, b.n); i++) { vo.L[i] += b.L[i]; vo.R[i] += b.R[i]; }
  MIX.duck([drums, bass, pad, keys, fx, verb, dly], vo, { depth: 0.6, threshold: 0.015, release: 0.4 });
}

MIX.sidechain([pad, bass], kicks, { depth: 0.3 });
const stems = { drums, bass, pad, keys, fx, vo, verb: reverb(verb, { room: 0.7, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3000) };
const GAIN = { drums: 0.4, bass: 0.6, pad: 2.0, keys: 0.8, fx: 0.7, vo: 2.4, verb: 1, dly: 1 };
const mix = MIX.mixdown(stems, GAIN);
MIX.highpass(mix, 22);
MIX.fadeOut(mix, DURATION - 1.0, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${TL.modo}${M.lufs !== undefined ? ', ' + M.lufs.toFixed(1) + ' LUFS' : ''})`);
