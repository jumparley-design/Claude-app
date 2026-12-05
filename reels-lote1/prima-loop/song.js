// THE SONG — Christmas-bouncy loop (5 bars at 120 bpm = 10 s, no fade) + the machine's sounds. -> out/music.wav
const path = require('path');
const { Bus, reverb, SR } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, clock, ev, COINS } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), keys = bus(), bells = bus(), fx = bus(), verb = bus();
const wrapAdd = (b, buf, t, g, pan = 0) => { b.addMono(buf, t, g, pan); if (t + buf.length / SR > DURATION) b.addMono(buf, t - DURATION, g, pan); };
const busy = (t) => t < ev.grab || t >= ev.back;
const K = I.kick({ punch: 1 }), CL = I.clap(), HH = I.hat(false, 11), SH = I.shaker(0.9, 15);
clock.eachStep(0, 5, 16, (t, b, s) => {
  if (s % 4 === 0 && (busy(t) || s === 0)) drums.addMono(K, t, 0.75);
  if ((s === 4 || s === 12) && busy(t)) drums.addMono(CL, t, 0.3);
  if (s % 2 === 1) wrapAdd(drums, SH, t, busy(t) ? 0.16 : 0.05, 0.3); // sleigh-ish shaker
});
clock.eachStep(0, 5, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return;
  if (s % 2 === 0) wrapAdd(bass, I.bass(c.bass + 12, BEAT * 0.4, { bright: 0.6 }), t, 0.5);
});
// an original little bell tune (not a carol), only while the story is happy
const TUNE = [[0, 76], [0.5, 79], [1, 84], [1.5, 79], [2, 77], [2.5, 81], [3, 84], [3.5, 81], [4, 79], [4.5, 83], [5, 86], [5.5, 83], [6, 76], [7, 72]];
for (const [bt, n] of TUNE) { const t = bt * BEAT * 2; if (busy(t)) { const b = I.musicBox(n, { decay: 0.9 }); wrapAdd(bells, b, t, 0.3, 0.2); verb.addMono(b, t, 0.12); } }
for (const [bt, n] of TUNE.slice(0, 4)) { const t = 9.2 + bt * 0.25; if (t < DURATION) wrapAdd(bells, I.musicBox(n, { decay: 0.6 }), t, 0.2); }
// machine
wrapAdd(fx, I.noiseSweep(0.3, 300, 1500, { q: 1.2, shape: (x) => x }), ev.drop, 0.3); // the sack falls
fx.addMono(I.crash(7), ev.burst, 0.25); fx.addMono(I.thud(80, 0.1), ev.burst, 0.5);
COINS.forEach((c, i) => { wrapAdd(fx, I.woodTick(1.7 + (i % 3) * 0.2), c.e, 0.12, 0.4); if (c.d !== 'B') wrapAdd(fx, I.thud(c.d === 'G' ? 85 : 120, 0.05), c.arr, 0.22, -0.2); });
const clin = (t, g) => { fx.addMono(I.bell(2637, 0.22, 1.6, 2.0), t, g); fx.addMono(I.bell(3520, 0.3, 1.2, 2.0), t + 0.07, g * 0.8); };
COINS.filter((c) => c.d === 'B').forEach((c) => clin(c.arr, 0.45));
for (let k = 0; k < 6; k++) fx.addMono(I.woodTick(k % 2 ? 0.8 : 0.7), ev.enter + k * 0.15, 0.3, 0.5); // January's steps
fx.addMono(I.noiseSweep(0.3, 500, 2500, { q: 2, shape: (x) => x }), ev.reach, 0.25);
fx.addMono(I.pop(2200, 5), ev.grab, 0.8); fx.addMono(I.thud(90, 0.08), ev.grab, 0.7);
for (let k = 0; k < 4; k++) fx.addMono(I.thud(140, 0.04), ev.munch + k * 0.12, 0.35);
[67, 66, 65, 62].forEach((n, i) => keys.addMono(I.brassNote(n - 12, i === 3 ? 0.7 : 0.22), ev.munch + 0.3 + i * 0.25, 0.3));
for (let k = 0; k < 6; k++) fx.addMono(I.woodTick(0.75), ev.leave + k * 0.15, 0.25, 0.6);
fx.addMono(I.noiseSweep(0.4, 1500, 300, { q: 1.2, shape: (x) => 1 - x }), ev.back, 0.2);
const stems = { drums, bass, keys, bells, fx, verb: reverb(verb, { room: 0.6, damp: 0.5 }) };
const mix = MIX.mixdown(stems, { drums: 0.6, bass: 0.7, keys: 0.9, bells: 1.0, fx: 1.0, verb: 1 });
MIX.highpass(mix, 22);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION}s, ${M.lufs.toFixed(1)} LUFS)`);
