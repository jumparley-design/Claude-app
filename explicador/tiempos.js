// TIEMPOS — the timeline of an explainer comes from its narration.
//   node tiempos.js
// Reads ./guion.js. Always writes voz/PARA_ELEVENLABS.txt (what to paste into ElevenLabs).
// With voz/narracion.(mp3|wav|m4a|ogg): trims it, finds the pauses, assigns one pause-delimited chunk per phrase,
//   -> out/voz.wav + timeline.js (modo 'voz', real times, mouth envelope).
// Without it: estimates times from text length -> timeline.js (modo 'borrador').
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const G = require(path.resolve('guion.js'));

const FPS = 30, SR = 48000, LEAD = 0.3, TAIL = 2.6;
const frases = G.frases;
fs.mkdirSync('out', { recursive: true });
fs.mkdirSync('voz', { recursive: true });

// 1. the text for ElevenLabs: one phrase per line, an explicit pause between phrases
const forEleven = frases.map((f) => f.voz || f.txt).join(' <break time="0.6s" />\n');
fs.writeFileSync('voz/PARA_ELEVENLABS.txt', forEleven + '\n');

const audio = ['mp3', 'wav', 'm4a', 'ogg', 'aac'].map((e) => `voz/narracion.${e}`).find((f) => fs.existsSync(f));
const chars = frases.map((f) => (f.voz || f.txt).replace(/[^\p{L}\p{N}]/gu, '').length);
const words = (f, t, end) => { // word times proportional to their length inside the phrase
  const ws = f.txt.split(/\s+/), len = ws.map((w) => w.length + 1), tot = len.reduce((a, b) => a + b, 0);
  let acc = 0;
  return ws.map((w, i) => { const o = { w, t: +(t + (end - t) * acc / tot).toFixed(3) }; acc += len[i]; return o; });
};

let timed, mouth = [], modo, warn = [];
if (audio) {
  modo = 'voz';
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', audio, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,highpass=f=70', '-ac', '1', '-ar', String(SR), '-c:a', 'pcm_f32le', 'out/voz.wav']);
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', 'out/voz.wav', '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4);
  const dur = x.length / SR;
  // RMS in 10 ms hops
  const hop = SR / 100, rms = [];
  let peak = 1e-6;
  for (let i = 0; i < x.length; i += hop) { let s = 0; const n = Math.min(hop, x.length - i); for (let k = 0; k < n; k++) s += x[i + k] * x[i + k]; const r = Math.sqrt(s / n); rms.push(r); peak = Math.max(peak, r); }
  const thr = peak * Math.pow(10, -32 / 20);
  // pauses: runs of quiet >= 220 ms
  const gaps = [];
  for (let i = 0; i < rms.length;) {
    if (rms[i] < thr) { let j = i; while (j < rms.length && rms[j] < thr) j++; if ((j - i) >= 22 && i > 0 && j < rms.length) gaps.push({ a: i / 100, b: j / 100, d: (j - i) / 100 }); i = j; } else i++;
  }
  // pick N-1 pauses: the one closest to where each boundary should fall by text length, longer pauses preferred
  const N = frases.length, total = chars.reduce((a, b) => a + b, 0);
  let picked = [];
  // 1st choice: the <break> pauses are the N-1 longest ones (clearly longer than any pause inside a phrase)
  const byLen = [...gaps].sort((p, q) => q.d - p.d);
  if (byLen.length >= N - 1 && byLen[N - 2].d >= 0.4 && (byLen.length === N - 1 || byLen[N - 1].d < byLen[N - 2].d * 0.85)) {
    picked = byLen.slice(0, N - 1).sort((p, q) => p.a - q.a);
    console.log('  alineación: pausas largas (<break>)');
  } else console.log('  alineación: por longitud de texto (las pausas no son claras)');
  let cum = 0, from = 0;
  for (let k = 0; k < N - 1 && picked.length < N - 1; k++) {
    cum += chars[k];
    const want = dur * cum / total;
    let best = -1, bestScore = Infinity;
    for (let g = from; g < gaps.length - (N - 2 - k); g++) {
      const mid = (gaps[g].a + gaps[g].b) / 2, score = Math.abs(mid - want) - gaps[g].d * 2.5;
      if (score < bestScore) { bestScore = score; best = g; }
    }
    if (best < 0) { warn.push(`pocas pausas: la frase ${k + 2} se estimó por longitud`); picked.push({ a: want, b: want }); continue; }
    picked.push(gaps[best]); from = best + 1;
  }
  timed = frases.map((f, k) => {
    const t = LEAD + (k === 0 ? 0 : picked[k - 1].b), end = LEAD + (k === N - 1 ? dur : picked[k].a);
    return { t: +t.toFixed(3), end: +end.toFixed(3), words: words(f, t, end) };
  });
  // mouth envelope per video frame
  const per = SR / FPS, env = [];
  for (let i = 0; i < x.length; i += per) { let s = 0; const n = Math.min(per, x.length - i); for (let k = 0; k < n; k++) s += x[i + k] * x[i + k]; env.push(Math.sqrt(s / n)); }
  mouth = new Array(Math.round(LEAD * FPS)).fill(0).concat(env.map((r) => +Math.min(1, (r / peak) * 1.6).toFixed(2)));
  if (gaps.length < N - 1) warn.push(`encontré ${gaps.length} pausas para ${N} frases: revisa que ElevenLabs respete los <break>`);
} else {
  modo = 'borrador';
  let t = LEAD;
  timed = frases.map((f, k) => {
    const d = Math.max(1.3, chars[k] / 14.5), o = { t: +t.toFixed(3), end: +(t + d).toFixed(3), words: words(f, t, t + d) };
    t += d + 0.45;
    return o;
  });
}
const last = timed[timed.length - 1];
const DURATION = +(last.end + TAIL).toFixed(3);
const TL = { modo, audio: audio || null, LEAD, DURATION, frases: timed, mouth };
fs.writeFileSync('timeline.js', `// generado por tiempos.js — no editar\n(function(){const TL=${JSON.stringify(TL)};if(typeof module!=='undefined')module.exports=TL;else globalThis.TIMELINE=TL;})();\n`);
console.log(`timeline.js: modo ${modo}, ${timed.length} frases, ${DURATION.toFixed(1)} s`);
timed.forEach((f, k) => console.log(`  ${String(k + 1).padStart(2)}  ${f.t.toFixed(2)} → ${f.end.toFixed(2)}  ${frases[k].txt}`));
warn.forEach((w) => console.log('  ⚠ ' + w));
if (DURATION > 45) console.log('  ⚠ dura más de 45 s: recorta el guion (la retención cae)');
