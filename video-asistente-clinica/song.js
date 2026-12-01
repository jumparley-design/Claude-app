// LA MÚSICA: cada sonido sale de un evento de score.js.   node song.js   (STEMS=1 escribe stems)
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const { mtof } = require('./engine/music');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), lead = bus(), brass = bus(), fx = bus();
const verb = bus(), dly = bus();
const inBreath = (t) => t >= ev.breath[0] && t < ev.breath[1];
const sad = (t) => t >= T(7) && t < T(8); // la mañana del "visto": sin batería

// ---------- batería: empuja desde el primer golpe ----------
const K = I.kick({ tail: 0.22, punch: 1.2 }), CL = I.clap(), SN = I.snare(), HC = [I.hat(false, 11), I.hat(false, 12)], HO = I.hat(true, 14), CR = I.crash(18);
const kicks = [];
clock.eachStep(0, 12, 16, (t, b, s) => {
  if (inBreath(t)) return;
  if (sad(t)) { if (s === 0) { drums.addMono(K, t, 0.7); kicks.push(t); } if (s === 8) drums.addMono(CL, t, 0.35); return; } // medio tiempo en el "visto"
  const full = b === 6 || b >= 10, frase = b === 8 || b === 9;
  const kick = full || frase ? s % 4 === 0 : (s % 8 === 0 || s === 14 || s === 10);
  if (kick) { drums.addMono(K, t, full ? 0.95 : 0.85); kicks.push(t); }
  if (s % 8 === 4) { drums.addMono(CL, t, full ? 0.6 : 0.5); drums.addMono(SN, t, 0.25); verb.addMono(CL, t, 0.15); }
  drums.addMono(HC[s % 2], t, s % 4 === 2 ? 0.2 : 0.1, -0.3); // semicorcheas: el reloj que corre
  if (full && s % 4 === 2) drums.addMono(HO, t, 0.12, 0.3);
});
for (let i = 0; i < 8; i++) drums.addMono(SN, T(5, 2) + i * BEAT / 4, 0.12 + i * 0.03, 0.05); // redoble hacia la respiración
for (const tt of [ev.hook, ev.cita, ev.cta]) drums.addMono(CR, tt, 0.45, -0.2);

// ---------- bajo: corcheas que no paran ----------
clock.eachStep(0, 12, 8, (t, b, s) => {
  if (inBreath(t)) return;
  const c = sc.chordAt(t); if (!c) return;
  const R = c.bass + 12;
  if (sad(t)) { if (s === 0 || s === 4) bass.addMono(I.bass(R, BEAT * 1.6, { sub: 1 }), t, 0.5); return; }
  bass.addMono(I.bass(s % 2 && (b === 6 || b >= 10) ? R + 12 : R, BEAT / 2 * 0.75, { sub: 0.9, bright: 0.5 }), t, 0.55);
});
bass.addMono(I.bass(m('C2'), 1.6, { bright: 0.3, sub: 1 }), T(12), 0.5);

// ---------- pads ----------
for (const c of sc.chords) {
  const t1 = c.t0 < ev.breath[0] && c.t1 > ev.breath[0] ? ev.breath[0] : c.t1;
  const opts = c.t0 >= ev.cita ? { cutoff: 2600, attack: 0.05 } : { cutoff: 1800, attack: 0.1, release: 0.8 };
  for (const n of c.notes) { const { L, R } = I.padNote(n, t1 - c.t0 + (c.t0 >= T(12) ? 1 : 0), opts); pad.addStereo(L, R, c.t0, 0.085); }
}

// ---------- GANCHO: dos impactos, la notificación y un arpegio que empuja ----------
for (const [k, tt] of [ev.hook, ev.hook2].entries()) { fx.addMono(I.subBoom(0.9), tt, 0.6); fx.addMono(I.thud(80 - k * 10, 0.08), tt, 0.7); fx.addMono(I.thwack(), tt, 0.25); }
fx.addMono(I.noiseSweep(0.22, 8000, 400, { q: 0.8 }), ev.hook, 0.3);
for (const [i, f] of ['E6', 'A6'].entries()) keys.addMono(I.bell(mtof(m(f)), 0.5, 1.4, 3.5), ev.notif + i * 0.08, 0.1, 0.3); // ding de notificación
for (let i = 0; i < 2; i++) fx.addMono(I.noiseSweep(0.16, 150, 120, { q: 4 }), ev.notif + i * 0.2, 0.3, -0.1); // bzz bzz
fx.addMono(I.thud(120, 0.05), ev.hook3, 0.3);
for (const n of sc.hookNotes) { if (inBreath(n.t)) continue; const p = I.pluck(n.midi, { decay: 0.16, cutoff: n.acc ? 4200 : 2600 }); lead.addMono(p, n.t, n.acc ? 0.16 : 0.11, 0.2); dly.addMono(p, n.t, 0.03); }

// ---------- chats: paciente = e-piano, clínica = guitarra ----------
const nota = (c) => {
  if (!c.midi) return;
  if (c.who === 'me' && c.t < T(7)) { const e = I.epiano(c.midi, 0.6); keys.addMono(e, c.t, 0.34, -0.3); verb.addMono(e, c.t, 0.12); fx.addMono(I.pop(2600, 70), c.t, 0.12, -0.3); }
  else { const g = I.guitar(c.midi, 0.7, { bright: 0.6, seed: 30 }); lead.addMono(g, c.t, 0.55, 0.3); verb.addMono(g, c.t, 0.12); fx.addMono(I.pop(2200, 71), c.t, 0.12, 0.3); }
};
[...sc.chat1, ...sc.chat2, ...sc.chatManana].forEach(nota);
// el reloj en las escenas de espera: cada cambio de hora es una nota que baja
for (const r of [...sc.relojCerrada, ...sc.relojEspera]) { const mb = I.marimba(r.midi); keys.addMono(mb, r.t, 0.25, 0.1); }
// corte a la clínica cerrada: un golpe seco
fx.addMono(I.thud(70, 0.1), ev.cerrado, 0.55);
fx.addMono(I.tvClick(), ev.cerrado, 0.35);
// "Respondió en 30 segundos": campanita
for (const [i, f] of ['C6', 'E6', 'G6'].entries()) keys.addMono(I.bell(mtof(m(f)), 0.7, 1.2, 3.5), ev.resp + BEAT + i * 0.05, 0.06, 0.3);
fx.addMono(I.noiseSweep(ev.breath[0] - T(5, 1), 300, 7000, { q: 0.9, shape: (x) => x * x, pink: true }), T(5, 1), 0.3); // subida

// ---------- CITA AGENDADA: el golpe y el gancho en guitarra + metales ----------
fx.addMono(I.subBoom(1.6), ev.cita, 0.6);
fx.addMono(I.thud(85, 0.09), ev.cita, 0.6);
for (const n of sc.hookDrop) {
  const g = I.guitar(n.midi, n.dur, { bright: 0.7, seed: 40 });
  lead.addMono(g, n.t, 0.4, 0.15);
  const a = I.brassNote(n.midi, n.dur * 0.9), b = I.brassNote(n.midi - 12, n.dur * 0.9, { bright: 0.8, seed: 99 });
  brass.addStereo(a.L, a.R, n.t, 0.18); brass.addStereo(b.L, b.R, n.t, 0.09); verb.addStereo(a.L, a.R, n.t, 0.08); dly.addStereo(a.L, a.R, n.t, 0.04);
}

// ---------- 9 a. m.: visto (desinflado) ----------
fx.addMono(I.bwomp(), ev.visto, 0.4);

// ---------- frases: un golpe de metales por palabra ----------
for (const [k, w] of [...sc.frase1, ...sc.frase2].entries()) {
  const st = I.brassNote(m(['C5', 'C5', 'E5', 'G5', 'D5', 'D5', 'F5', 'G5'][k]), 0.3, { stab: true });
  brass.addStereo(st.L, st.R, w.t, k % 4 === 3 ? 0.5 : 0.32);
}
fx.addMono(I.thud(90, 0.08), ev.precio, 0.4);
fx.addMono(I.thud(90, 0.08), ev.horario, 0.5);
drums.addMono(CR, ev.horario, 0.25);

// ---------- CTA: cada letra de ASISTENTE es una nota de marimba; enviar = pop + campanas ----------
for (const l of sc.tecleo) { const mb = I.marimba(l.midi); keys.addMono(mb, l.t, 0.3, 0.1); fx.addMono(I.woodTick(1.6), l.t, 0.08); }
fx.addMono(I.pop(1500, 90), ev.enviar, 0.35);
fx.addMono(I.noiseSweep(0.25, 800, 5000, { q: 1, pink: true }), ev.enviar, 0.2);
for (const [i, f] of ['C6', 'E6', 'G6', 'C7'].entries()) keys.addMono(I.bell(mtof(m(f)), 1.2, 1.6, 3.5), ev.enviar + BEAT + i * 0.06, 0.07, -0.3 + i * 0.2);
for (const f of ['C4', 'E4', 'G4', 'C5']) { const a = I.brassNote(m(f), 1.2); brass.addStereo(a.L, a.R, T(12), 0.12); }

// ---------- mezcla ----------
MIX.sidechain([pad, bass], kicks);
const stems = {
  drums, bass, pad, keys, lead, brass, fx,
  verb: reverb(verb, { room: 0.82, damp: 0.35 }),
  dly: pingpong(dly, BEAT * 0.75, 0.35, 3500),
};
const GAIN = { drums: 0.42, bass: 0.7, pad: 2.4, keys: 1.0, lead: 3.2, brass: 1.6, fx: 0.8, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.gate(mix, ev.breath[0], ev.breath[1]);
MIX.fadeOut(mix, DURATION - 1.0, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
