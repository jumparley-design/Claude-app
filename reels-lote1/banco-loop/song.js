// THE SONG — smug "bank lobby" loop (5 bars at 120 bpm = 10 s, no fade) + the machine's sounds. -> out/music.wav
const path = require('path');
const { Bus, reverb, SR } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, clock, ev, COINS } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), keys = bus(), fx = bus(), verb = bus();
const wrap = (t) => ((t % DURATION) + DURATION) % DURATION;
const wrapAdd = (b, buf, t, g, pan = 0) => { t = wrap(t); b.addMono(buf, t, g, pan); if (t + buf.length / SR > DURATION) b.addMono(buf, t - DURATION, g, pan); };
const busy = (t) => t < ev.wait || t >= ev.restart;
const K = I.kick({ punch: 1 }), CL = I.clap(), HH = I.hat(false, 11);
clock.eachStep(0, 5, 16, (t, b, s) => {
  if (s % 4 === 0 && (busy(t) || s === 0)) drums.addMono(K, t, 0.7);
  if ((s === 4 || s === 12) && busy(t)) drums.addMono(CL, t, 0.28);
  if (s % 2 === 1) wrapAdd(drums, HH, t, busy(t) ? 0.12 : 0.04, 0.3);
});
clock.eachStep(0, 5, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return;
  if (s % 2 === 0 && busy(t)) wrapAdd(bass, I.bass(c.bass + 12, BEAT * 0.4, { bright: 0.5 }), t, 0.5);
  if (s % 4 === 2 && busy(t)) c.notes.forEach((n, i) => wrapAdd(keys, I.marimba(n, { decay: 0.5 }), t, 0.12, i * 0.2 - 0.2));
});
// machine: deposit clinks, the rat's nibble, the envelope's gulp, the Bank's gulp
COINS.forEach((c, i) => {
  wrapAdd(fx, I.woodTick(1.9 + (i % 3) * 0.15), c.e, 0.2, 0.4);
  if (c.nib != null) wrapAdd(fx, I.pop(3200 + (i % 2) * 400, 9), c.nib, 0.22, 0.2);
  wrapAdd(fx, I.thud(c.d === 'B' ? 70 : 120, 0.05), c.arr, c.d === 'B' ? 0.3 : 0.25, -0.2);
});
// the waiting: a little drum roll, then the fanfare as the Bank spits out the interest
for (let k = 0; k < 10; k++) fx.addMono(I.woodTick(1.2), ev.wait + 0.05 + k * 0.04, 0.12 + k * 0.01);
fx.addMono(I.pop(900, 4), ev.hatch + 0.12, 0.5);
[[72, 0], [76, 0.15], [79, 0.3], [84, 0.5]].forEach(([n, d]) => keys.addMono(I.brassNote(n - 12, d === 0.5 ? 0.45 : 0.14), ev.drop + d, 0.32));
fx.addMono(I.noiseSweep(0.9, 3000, 600, { q: 3, shape: (x) => 1 - x }), ev.drop, 0.12);
// the punchline: one tiny "tink"
fx.addMono(I.bell(4186, 0.12, 2.2, 2.0), ev.land, 0.6); fx.addMono(I.pop(4800, 12), ev.land, 0.5);
// the magnifier: sad trombone
fx.addMono(I.noiseSweep(0.25, 800, 2500, { q: 2, shape: (x) => x }), ev.lupa, 0.18);
[67, 66, 65, 62].forEach((n, i) => keys.addMono(I.brassNote(n - 12, i === 3 ? 0.6 : 0.2), ev.lupa + 0.15 + i * 0.22, 0.3));
// the Bank's burp
fx.addMono(I.bwomp ? I.bwomp() : I.thud(60, 0.3), ev.burp, 0.5); fx.addMono(I.thud(55, 0.25), ev.burp, 0.4);
const stems = { drums, bass, keys, fx, verb: reverb(verb, { room: 0.6, damp: 0.5 }) };
const mix = MIX.mixdown(stems, { drums: 0.6, bass: 0.7, keys: 0.9, fx: 1.0, verb: 1 });
MIX.highpass(mix, 22);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION}s, ${M.lufs.toFixed(1)} LUFS)`);
