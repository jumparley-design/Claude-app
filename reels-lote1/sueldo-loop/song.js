// THE SONG — a bouncy loop (5 bars at 120 bpm = exactly 10 s, no fade, so it loops) + the machine's sounds. -> out/music.wav
const path = require('path');
const { Bus, reverb, SR } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, clock, ev, EMIT, DEST } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), keys = bus(), fx = bus(), verb = bus();
// add wrapping around the loop end, so tails continue into the next loop
const wrapAdd = (b, buf, t, g, pan = 0) => { b.addMono(buf, t, g, pan); if (t + buf.length / SR > DURATION) b.addMono(buf, t - DURATION, g, pan); };

const K = I.kick({ punch: 1 }), CL = I.clap(), HH = I.hat(false, 11), SH = I.shaker(0.7, 15);
const busy = (t) => t < ev.stop || t >= ev.restart; // music thins out during the drama
clock.eachStep(0, 5, 16, (t, b, s) => {
  if (s % 4 === 0 && (busy(t) || s === 0)) drums.addMono(K, t, 0.8);
  if ((s === 4 || s === 12) && busy(t)) drums.addMono(CL, t, 0.35);
  if (s % 2 === 1) drums.addMono(s % 4 === 3 ? SH : HH, t, busy(t) ? 0.12 : 0.05, 0.3);
});
clock.eachStep(0, 5, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return;
  if (s % 2 === 0) wrapAdd(bass, I.bass(c.bass + 12, BEAT * 0.4, { bright: 0.6 }), t, 0.5);
  if (busy(t) && s % 2 === 0) { const n = c.notes[[0, 1, 2, 1][(s / 2) % 4]] + 12; wrapAdd(keys, I.marimba(n), t, s % 4 ? 0.25 : 0.35, s % 4 ? 0.3 : -0.3); }
});
// the machine: a tick per coin, a chomp per bite
const COINS = [];
EMIT.forEach((e, i) => COINS.push({ e, d: DEST[i % DEST.length] }));
COINS.forEach((c, i) => { wrapAdd(fx, I.woodTick(1.6 + (i % 3) * 0.2), c.e, 0.18, 0.4); });
sc.BITES.forEach((c) => { if (Math.abs(c.t - ev.clin) > 0.25) wrapAdd(fx, I.thud(c.d === 'T' ? 75 : 110, 0.06), c.t, 0.22, -0.2); });
// the story
wrapAdd(fx, I.pop(900, 3), ev.roll, 0.3);
for (let k = 0; k < 4; k++) wrapAdd(fx, I.woodTick(2.4), ev.roll + 0.12 + k * 0.14, 0.12);
wrapAdd(fx, I.boing(), ev.hop, 0.25);
const clin = (t, g) => { fx.addMono(I.bell(2637, 0.22, 1.6, 2.0), t, g); fx.addMono(I.bell(3520, 0.3, 1.2, 2.0), t + 0.07, g * 0.8); verb.addMono(I.bell(3520, 0.3, 1.2, 2.0), t + 0.07, g * 0.4); };
clin(ev.clin, 0.8); fx.addMono(I.pop(3000, 4), ev.clin, 0.5);
fx.addMono(I.noiseSweep(0.35, 400, 2600, { q: 2, shape: (x) => x }), ev.tongue, 0.35); // slurp down
fx.addMono(I.pop(2200, 5), ev.grab, 0.7); fx.addMono(I.thud(90, 0.08), ev.grab, 0.6);
fx.addMono(I.noiseSweep(0.4, 2600, 300, { q: 2, shape: (x) => 1 - x }), ev.grab + 0.02, 0.3); // slurp up
fx.addMono(I.bwomp(), ev.gulp, 0.6);
[67, 66, 65, 62].forEach((n, i) => keys.addMono(I.brassNote(n - 12, i === 3 ? 0.7 : 0.22), ev.gulp + 0.25 + i * 0.25, 0.3)); // wah-wah-wah-waaah
for (const [k, b] of Object.entries({ drums, bass, keys, fx, verb })) { let n = 0; for (const v of b.L) if (!isFinite(v)) n++; if (n) console.log('NaN in', k, n); }
const MSTEMS = { drums, bass, keys, fx, verb: reverb(verb, { room: 0.5, damp: 0.5 }) };
const mix = MIX.mixdown(MSTEMS, { drums: 0.6, bass: 0.7, keys: 0.9, fx: 1.0, verb: 1 });
MIX.highpass(mix, 22);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION}s, ${M.lufs !== undefined ? M.lufs.toFixed(1) + ' LUFS' : ''})`);
