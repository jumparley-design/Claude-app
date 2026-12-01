// VOICES — synthesizes every spoken line with Piper (offline TTS), pitches each character with
// ffmpeg rubberband, and writes out/vo/<id>.wav + out/vo.json (start, duration, mouth envelope).
//   node voices.js        (needs `piper` on PATH and the models in voices/)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const sc = require('./score');

const DIR = path.join(__dirname, 'voices');
const OUT = path.join(__dirname, 'out', 'vo');
fs.mkdirSync(OUT, { recursive: true });

// each character = a Piper model + pitch (semitones) + speed (length_scale < 1 = faster)
const CAST = {
  pancho: { model: 'es-carlfm-x-low', pitch: 5, length: 0.82 },
  sueldo: { model: 'es-carlfm-x-low', pitch: -1, length: 0.85, formant: 'preserved' },
  ghost: { model: 'es-carlfm-x-low', pitch: 2, length: 0.95, echo: true },
  arriendo: { model: 'es-carlfm-x-low', pitch: -5, length: 1.0, formant: 'preserved' },
  cuentas: { model: 'es-carlfm-x-low', pitch: 9, length: 0.9 },
  hormiga: { model: 'es-carlfm-x-low', pitch: 12, length: 0.62 },
};

const FPS = sc.FPS;
const result = [];
for (const L of sc.vo) {
  const c = CAST[L.who];
  const raw = path.join(OUT, `${L.id}.raw.wav`), wav = path.join(OUT, `${L.id}.wav`);
  // a recorded/ElevenLabs take in voices/eleven/<id>.(mp3|wav|m4a|ogg) wins over Piper, and is used unpitched
  const rec = ['mp3', 'wav', 'm4a', 'ogg'].map((e) => path.join(DIR, 'eleven', `${L.id}.${e}`)).find((f) => fs.existsSync(f));
  if (rec) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', rec, '-ac', '1', raw]);
  else execFileSync('piper', ['--model', path.join(DIR, c.model + '.onnx'), '--length_scale', String(L.length || c.length), '--output_file', raw], { input: L.say || L.text, stdio: ['pipe', 'ignore', 'ignore'] });
  const ratio = rec ? 1 : Math.pow(2, (L.pitch ?? c.pitch) / 12);
  // trim leading/trailing silence, pitch the character, resample to 48 kHz mono
  const af = [
    'silenceremove=start_periods=1:start_threshold=-45dB',
    'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB', 'areverse',
    ...(rec ? [] : [`rubberband=pitch=${ratio.toFixed(4)}:formant=${c.formant || 'shifted'}`]), ...(c.echo ? ['aecho=0.8:0.6:180|360:0.35|0.2'] : []),
    'aresample=48000', 'highpass=f=90', 'acompressor=threshold=-20dB:ratio=3:attack=5:release=80',
  ].join(',');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', af, '-ac', '1', '-c:a', 'pcm_f32le', wav]);
  fs.unlinkSync(raw);
  // mouth envelope (per frame), from the RMS of the pitched line
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', wav, '-f', 'f32le', '-ac', '1', '-ar', '48000', '-'], { maxBuffer: 1 << 26 });
  const x = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4);
  const per = 48000 / FPS, env = [];
  let peak = 1e-6;
  for (let i = 0; i < x.length; i += per) {
    let s = 0; const n = Math.min(per, x.length - i);
    for (let k = 0; k < n; k++) s += x[i + k] * x[i + k];
    const r = Math.sqrt(s / Math.max(1, n)); env.push(r); peak = Math.max(peak, r);
  }
  const mouth = env.map((r) => +Math.min(1, (r / peak) * 1.3).toFixed(2));
  const dur = x.length / 48000;
  result.push({ id: L.id, who: L.who, t: L.t, dur: +dur.toFixed(3), end: +(L.t + dur).toFixed(3), text: L.text, mouth });
  const next = sc.vo[sc.vo.indexOf(L) + 1];
  const warn = next && L.t + dur > next.t - 0.05 ? `  ⚠ overlaps "${next.id}"` : '';
  console.log(`${L.id.padEnd(10)} ${L.who.padEnd(9)} ${L.t.toFixed(2)}s → ${(L.t + dur).toFixed(2)}s  "${L.text}"${warn}`);
}
fs.writeFileSync(path.join(__dirname, 'out', 'vo.json'), JSON.stringify({ fps: FPS, lines: result }));
console.log('wrote out/vo.json');
