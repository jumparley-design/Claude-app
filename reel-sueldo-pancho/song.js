// THE SONG — renders every sound of "El Sueldo llega a casa" from score.js -> out/music.wav
const path = require('path');
const { Bus, reverb, pingpong } = require('./engine/audio/dsp');
const { SR } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), brass = bus(), fx = bus();
const verb = bus(), dly = bus();

// sections that groove (bars) and the silent/sad ones
const GROOVE = [[1, 10], [13, 19]];
const grooving = (b) => GROOVE.some(([a, z]) => b >= a && b < z);

// ---------- drums: bouncy comedy beat ----------
const K = I.kick({ punch: 1.1 }), SN = I.snare(), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], CR = I.crash(18);
const SH = [I.shaker(1, 15), I.shaker(0.6, 16)];
const kicks = [];
clock.eachStep(1, 19, 16, (t, b, s) => {
  if (!grooving(b)) return;
  const big = b >= 17;
  if (s === 0 || s === 6 || s === 8 || (big && s === 12)) { drums.addMono(K, t, 0.9); kicks.push(t); }
  if (s === 4 || s === 12) { drums.addMono(CL, t, 0.5); drums.addMono(SN, t, 0.22); verb.addMono(CL, t, 0.2); }
  if (s % 2 === 0) drums.addMono(HC[(s / 2) % 2], t, s % 4 === 2 ? 0.2 : 0.11, -0.3);
  else drums.addMono(SH[s % 4 === 1 ? 0 : 1], t, 0.08, 0.35);
});
drums.addMono(CR, ev.doorOpen, 0.35, 0.2);
drums.addMono(CR, ev.coin, 0.3, -0.2);
drums.addMono(CR, ev.wink, 0.4, 0.2);
// the hook bar (bar 0): just a tick-tock clock, sets up the joke
for (let i = 0; i < 4; i++) drums.addMono(I.woodTick(i % 2 ? 1.6 : 1.2), T(0, i), 0.35, i % 2 ? 0.3 : -0.3);

// ---------- bass: bouncy root-fifth ----------
clock.eachStep(1, 19, 8, (t, b, s) => {
  if (!grooving(b)) return;
  const c = sc.chordAt(t);
  if (!c) return;
  const R = c.bass + 12;
  if (s === 0 || s === 3 || s === 4 || s === 6) bass.addMono(I.bass(s === 4 ? R + 7 : R, BEAT * 0.4, { bright: 0.5 }), t, 0.55);
});
bass.addMono(I.bass(m('F2'), 1.5, { sub: 1 }), ev.end, 0.5);

// ---------- pads (soft), only under the groove and the sad part ----------
for (const c of sc.chords) {
  const b = Math.round(c.bar);
  const sad = b >= 10 && b < 12;
  for (const n of c.notes) {
    const { L, R } = I.padNote(n, c.t1 - c.t0, sad ? { cutoff: 900, attack: 0.6, release: 1.2 } : { cutoff: 1800, attack: 0.08, release: 0.4 });
    pad.addStereo(L, R, c.t0, sad ? 0.11 : 0.06);
  }
}

// ---------- keys: pizzicato hook, and a sad music box on "día 5" ----------
for (const n of sc.pizz) {
  const x = I.pizz(n.midi, { seed: n.midi });
  keys.addMono(x, n.t, 0.55, 0.15);
  const y = I.marimba(n.midi, { thock: 0.2 });
  keys.addMono(y, n.t, 0.22, -0.15);
  verb.addMono(y, n.t, 0.12);
}
for (const n of sc.sadBox) { const mb = I.musicBox(n.midi); keys.addMono(mb, n.t, 0.3); verb.addMono(mb, n.t, 0.3); dly.addMono(mb, n.t, 0.12); }

// ---------- brass fanfare on "Clin clin, aprendí." ----------
for (const n of sc.brass) {
  const a = I.brassNote(n.midi, n.dur * 0.9), b = I.brassNote(n.midi - 12, n.dur * 0.9, { bright: 0.8, seed: 99 });
  brass.addStereo(a.L, a.R, n.t, 0.28); brass.addStereo(b.L, b.R, n.t, 0.15);
  verb.addStereo(a.L, a.R, n.t, 0.1);
}

// ---------- FX: every one tied to a score event ----------
const coin = (t, g = 0.35, pan = 0) => { // "clin": two bright bell partials
  fx.addMono(I.bell(2637, 0.22, 1.6, 2.0), t, g, pan);
  fx.addMono(I.bell(3520, 0.3, 1.2, 2.0), t + 0.07, g * 0.8, pan);
  verb.addMono(I.bell(3520, 0.3, 1.2, 2.0), t + 0.07, g * 0.3);
};
const dingDong = (t) => { // the doorbell: E5 then C5
  const d1 = I.bell(m('E5') > 0 ? 659 : 659, 0.6, 0.8, 1.0), d2 = I.bell(523, 0.8, 0.8, 1.0);
  fx.addMono(I.pop(1800, 3), t, 0.25, 0.4);
  fx.addMono(d1, t, 0.55, 0.4); verb.addMono(d1, t, 0.25);
  fx.addMono(d2, t + BEAT, 0.55, 0.4); verb.addMono(d2, t + BEAT, 0.25);
};
const snip = (t, pan = 0.2) => { // scissors: a sharp click and a short metallic zip
  fx.addMono(I.pop(4200, Math.round(t * 10)), t, 0.6, pan);
  fx.addMono(I.thwack(), t, 0.35, pan);
  fx.addMono(I.noiseSweep(0.12, 6000, 2500, { q: 2 }), t, 0.25, pan);
};

// hook: "Día 1 vs día 5" whoosh-in
fx.addMono(I.paperFwip(1.1, 3), 0.15, 0.3);
// door bangs open + heroic whoosh
fx.addMono(I.noiseSweep(0.45, 400, 4000, { q: 1, pink: true }), ev.doorOpen - 0.45, 0.3);
fx.addMono(I.thud(90, 0.12), ev.doorOpen, 0.8, 0.4);
// payday stamp
fx.addMono(I.thud(70, 0.1), ev.payday, 0.7);
fx.addMono(I.pop(1500, 7), ev.payday, 0.5);
coin(T(2, 2), 0.3, -0.2); coin(T(3, 0), 0.3, 0.2);
// the bills
dingDong(ev.bell1);
snip(ev.snipRent);
fx.addMono(I.thud(80, 0.08), ev.snipRent, 0.5);
dingDong(ev.bell2);
ev.snipBills.forEach((t, i) => snip(t, -0.3 + i * 0.3));
// ants: a tiny tick on every step, a coin each
for (const a of sc.ants) {
  for (let k = 0; k < 2; k++) fx.addMono(I.woodTick(2.4 + k * 0.3), a.t + k * BEAT / 4, 0.12, -0.5);
  coin(a.t + BEAT / 4, 0.12, -0.4);
}
fx.addMono(I.thud(70, 0.1), ev.ants20, 0.5);
fx.addMono(I.pop(1500, 9), ev.ants20, 0.4);
// record scratch into "DÍA 5": the music stops dead on the cut
fx.addMono(I.scratch(0.3), ev.day5 - 0.3, 0.5);
fx.addMono(I.thud(60, 0.15), ev.day5, 0.8);
fx.addMono(I.noiseSweep(1.6, 900, 200, { q: 0.7, pink: true }), ev.day5 + 0.2, 0.15); // wind
// the cry
fx.addMono(I.bwomp(), ev.cry, 0.45);
// rewind: a rising tape-squeal, then hard silence, then CLIN
fx.addMono(I.noiseSweep(0.9, 300, 5000, { q: 3, shape: (x) => x }), ev.rewind, 0.3);
for (let i = 0; i < 10; i++) fx.addMono(I.woodTick(3 + i * 0.25), ev.rewind + i * 0.08, 0.1);
coin(ev.coin, 0.6);
fx.addMono(I.thud(100, 0.08), ev.coin, 0.4);
fx.addMono(I.thud(70, 0.1), ev.rule, 0.5);
// "Clin clin, aprendí."
coin(ev.wink, 0.5, -0.2); coin(ev.wink + BEAT, 0.5, 0.2);

// ---------- voices (out/vo.json from voices.js), music ducked under them ----------
const vo = bus();
const VO = JSON.parse(require('fs').readFileSync(path.join(__dirname, 'out', 'vo.json'), 'utf8'));
for (const l of VO.lines) {
  const b = MIX.loadAudio(path.join(__dirname, 'out', 'vo', l.id + '.wav'), { at: l.t, length: DURATION });
  for (let i = 0; i < Math.min(vo.n, b.n); i++) { vo.L[i] += b.L[i]; vo.R[i] += b.R[i]; }
  if (l.who === 'ghost' || l.who === 'cry') verb.addStereo(b.L, b.R, 0, 0.15);
}
MIX.duck([drums, bass, pad, keys, brass, fx, verb, dly], vo, { depth: 0.72, threshold: 0.02, release: 0.35 });

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks, { depth: 0.4 });
const stems = {
  drums, bass, pad, keys, brass, fx, vo,
  verb: reverb(verb, { room: 0.8, damp: 0.35 }),
  dly: pingpong(dly, BEAT * 0.75, 0.35, 3500),
};
const GAIN = { drums: 0.45, bass: 0.7, pad: 2.2, keys: 0.9, brass: 1.3, fx: 0.6, vo: 2.6, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.gate(mix, ev.rewind + 0.95, ev.coin - 0.01); // a held breath before the CLIN
MIX.fadeOut(mix, DURATION - 1.2, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -13 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
