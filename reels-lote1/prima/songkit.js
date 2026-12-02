// SONG KIT — renders a Plata con Patas reel soundtrack from its score.js -> out/music.wav
// Score fields used: DURATION, T, BEAT, clock, chords, chordAt, groove [[barA, barB]], sad [[barA, barB]],
// melody / box / brass [{t, dur, midi}], fx [[t, kind, gain, pan]], lines (babble schedule), gates [[t0, t1]], ticks [bars]
const path = require('path');
module.exports = function build(dir, sc) {
  const { Bus, reverb, pingpong, SR } = require(path.join(dir, 'engine/audio/dsp'));
  const I = require(path.join(dir, 'engine/audio/instruments'));
  const MIX = require(path.join(dir, 'engine/audio/mix'));
  const { T, BEAT, DURATION, clock } = sc;
  const N = Math.ceil(DURATION * SR);
  const bus = () => new Bus(N);
  const drums = bus(), bass = bus(), pad = bus(), keys = bus(), brass = bus(), fx = bus(), vo = bus(), verb = bus(), dly = bus();
  const inBars = (list, b) => (list || []).some(([a, z]) => b >= a && b < z);
  const lastBar = Math.ceil(DURATION / (BEAT * 4));

  // drums
  const K = I.kick({ punch: 1.1 }), SN = I.snare(), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)];
  const SH = [I.shaker(1, 15), I.shaker(0.6, 16)];
  const kicks = [];
  clock.eachStep(0, lastBar, 16, (t, b, s) => {
    if (t >= DURATION || !inBars(sc.groove, b)) return;
    if (s === 0 || s === 6 || s === 8 || (sc.big && inBars(sc.big, b) && s === 12)) { drums.addMono(K, t, 0.9); kicks.push(t); }
    if (s === 4 || s === 12) { drums.addMono(CL, t, 0.5); drums.addMono(SN, t, 0.22); verb.addMono(CL, t, 0.2); }
    if (s % 2 === 0) drums.addMono(HC[(s / 2) % 2], t, s % 4 === 2 ? 0.2 : 0.11, -0.3);
    else drums.addMono(SH[s % 4 === 1 ? 0 : 1], t, 0.08, 0.35);
  });
  for (const b of sc.ticks || []) for (let i = 0; i < 4; i++) drums.addMono(I.woodTick(i % 2 ? 1.6 : 1.2), T(b, i), 0.35, i % 2 ? 0.3 : -0.3);

  // bass
  clock.eachStep(0, lastBar, 8, (t, b, s) => {
    if (t >= DURATION || !inBars(sc.groove, b)) return;
    const c = sc.chordAt(t);
    if (!c) return;
    const R = c.bass + 12;
    if (s === 0 || s === 3 || s === 4 || s === 6) bass.addMono(I.bass(s === 4 ? R + 7 : R, BEAT * 0.4, { bright: 0.5 }), t, 0.55);
  });

  // pads
  for (const c of sc.chords) {
    const sad = inBars(sc.sad, Math.round(c.bar));
    for (const n of c.notes) {
      const { L, R } = I.padNote(n, c.t1 - c.t0, sad ? { cutoff: 900, attack: 0.6, release: 1.2 } : { cutoff: 1800, attack: 0.08, release: 0.4 });
      pad.addStereo(L, R, c.t0, sad ? 0.11 : 0.06);
    }
  }
  // melodies
  for (const n of sc.melody || []) {
    keys.addMono(I.pizz(n.midi, { seed: n.midi }), n.t, 0.55, 0.15);
    const y = I.marimba(n.midi, { thock: 0.2 });
    keys.addMono(y, n.t, 0.22, -0.15); verb.addMono(y, n.t, 0.12);
  }
  for (const n of sc.box || []) { const mb = I.musicBox(n.midi); keys.addMono(mb, n.t, 0.3); verb.addMono(mb, n.t, 0.3); dly.addMono(mb, n.t, 0.12); }
  for (const n of sc.brass || []) {
    const a = I.brassNote(n.midi, n.dur * 0.9), b = I.brassNote(n.midi - 12, n.dur * 0.9, { bright: 0.8, seed: 99 });
    brass.addStereo(a.L, a.R, n.t, 0.28); brass.addStereo(b.L, b.R, n.t, 0.15); verb.addStereo(a.L, a.R, n.t, 0.1);
  }

  // fx
  const coin = (t, g = 0.35, pan = 0) => {
    fx.addMono(I.bell(2637, 0.22, 1.6, 2.0), t, g, pan);
    fx.addMono(I.bell(3520, 0.3, 1.2, 2.0), t + 0.07, g * 0.8, pan);
    verb.addMono(I.bell(3520, 0.3, 1.2, 2.0), t + 0.07, g * 0.3);
  };
  const FX = {
    coin, clin: (t, g, p) => { coin(t, 0.6 * g, p); fx.addMono(I.thud(100, 0.08), t, 0.4 * g); },
    thud: (t, g, p) => fx.addMono(I.thud(80, 0.1), t, 0.7 * g, p),
    stamp: (t, g, p) => { fx.addMono(I.thud(70, 0.1), t, 0.7 * g, p); fx.addMono(I.pop(1500, 7), t, 0.5 * g, p); },
    pop: (t, g, p) => fx.addMono(I.pop(1800, Math.round(t * 10)), t, 0.4 * g, p),
    snip: (t, g, p) => { fx.addMono(I.pop(4200, Math.round(t * 10)), t, 0.6 * g, p); fx.addMono(I.thwack(), t, 0.35 * g, p); fx.addMono(I.noiseSweep(0.12, 6000, 2500, { q: 2 }), t, 0.25 * g, p); },
    scratch: (t, g) => { fx.addMono(I.scratch(0.3), t - 0.3, 0.5 * g); fx.addMono(I.thud(60, 0.15), t, 0.8 * g); },
    whoosh: (t, g, p) => fx.addMono(I.noiseSweep(0.4, 400, 4000, { q: 1, pink: true }), t - 0.4, 0.3 * g, p),
    swish: (t, g, p) => fx.addMono(I.paperFwip(1.1, Math.round(t * 7)), t, 0.35 * g, p),
    bwomp: (t, g) => fx.addMono(I.bwomp(), t, 0.45 * g),
    boing: (t, g, p) => fx.addMono(I.boing(), t, 0.35 * g, p),
    crash: (t, g, p) => drums.addMono(I.crash(18), t, 0.35 * g, p),
    ding: (t, g, p) => { const d1 = I.bell(659, 0.6, 0.8, 1.0), d2 = I.bell(523, 0.8, 0.8, 1.0); fx.addMono(d1, t, 0.55 * g, p); fx.addMono(d2, t + BEAT, 0.55 * g, p); verb.addMono(d1, t, 0.25); verb.addMono(d2, t + BEAT, 0.25); },
    jingle: (t, g, p) => { for (let k = 0; k < 6; k++) fx.addMono(I.bell(5200 + (k % 3) * 640, 0.12, 2.4, 1.41), t + k * 0.055, 0.16 * g, p); },
    rewind: (t, g) => { fx.addMono(I.noiseSweep(0.9, 300, 5000, { q: 3, shape: (x) => x }), t, 0.3 * g); for (let i = 0; i < 10; i++) fx.addMono(I.woodTick(3 + i * 0.25), t + i * 0.08, 0.1 * g); },
    tick: (t, g, p) => fx.addMono(I.woodTick(2.2), t, 0.25 * g, p),
    heart: (t, g) => fx.addMono(I.heartbeat(), t, 0.5 * g),
    boom: (t, g) => fx.addMono(I.subBoom(1.4, 70, 30), t, 0.6 * g),
    whistle: (t, g, p) => fx.addMono(I.whistle(0.42), t, 0.3 * g, p),
  };
  for (const [t, kind, g = 1, p = 0] of sc.fx || []) { if (!FX[kind]) throw new Error('unknown fx ' + kind); FX[kind](t, g, p); }

  // babble voices
  for (const l of sc.lines || []) for (const s of l.syl) {
    const x = I.voice(s.midi, s.d, { syl: s.v, type: s.type, seed: Math.round(s.t * 100), vib: 0.05, breath: 0.05, shout: 1.2 });
    vo.addMono(x, s.t, 0.5, l.pan || 0);
    if (l.echo) verb.addMono(x, s.t, 0.3);
  }
  MIX.duck([drums, bass, pad, keys, brass, verb, dly], vo, { depth: 0.45, threshold: 0.02, release: 0.3 });

  MIX.sidechain([pad, bass], kicks, { depth: 0.4 });
  const stems = { drums, bass, pad, keys, brass, fx, vo, verb: reverb(verb, { room: 0.8, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3500) };
  const GAIN = { drums: 0.45, bass: 0.7, pad: 2.2, keys: 0.9, brass: 1.3, fx: 0.7, vo: 1.1, verb: 1, dly: 1, ...(sc.gain || {}) };
  const mix = MIX.mixdown(stems, GAIN);
  MIX.highpass(mix, 22);
  for (const [a, b] of sc.gates || []) MIX.gate(mix, a, b);
  MIX.fadeOut(mix, DURATION - 0.8, DURATION);
  const M = MIX.master(mix, 0.8, undefined, { lufs: -13 });
  MIX.writeWav(path.join(dir, 'out', 'music.wav'), mix);
  console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs !== undefined ? M.lufs.toFixed(1) + ' LUFS' : ''})`);
};
