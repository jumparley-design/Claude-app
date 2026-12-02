// BABBLE — cartoon "voices": each spoken line becomes a run of sung syllables (Animal-Crossing style).
// One schedule, read by song (sound) and film (mouth): line.syl = [{ t, d, midi, v }].
(function () {
  const VOICES = { // midi base, syllable length, voice type, contour range
    pancho: { midi: 74, d: 0.085, type: 'alto', range: 4 },
    prima: { midi: 81, d: 0.075, type: 'alto', range: 5 },
    visa: { midi: 69, d: 0.12, type: 'alto', range: 3 },
    hormiga: { midi: 88, d: 0.055, type: 'alto', range: 5 },
    arriendo: { midi: 45, d: 0.13, type: 'tenor', range: 2 },
    deuda: { midi: 40, d: 0.14, type: 'tenor', range: 2 },
    don: { midi: 50, d: 0.15, type: 'tenor', range: 2 },
  };
  const VOW = { a: 'a', e: 'e', i: 'e', o: 'o', u: 'u', á: 'a', é: 'e', í: 'e', ó: 'o', ú: 'u' };
  function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // syllables ≈ vowel groups of each word (good enough for gibberish that "reads" like the caption)
  function syllables(text) {
    const words = text.toLowerCase().replace(/[^a-záéíóúñü\s]/g, ' ').split(/\s+/).filter(Boolean);
    const out = [];
    for (const w of words) {
      const groups = w.match(/[aeiouáéíóúü]+/g) || ['a'];
      groups.forEach((g, i) => out.push({ v: VOW[g[g.length - 1]] || 'a', last: i === groups.length - 1 }));
    }
    return out;
  }
  function make(lines, { maxSyl = 14 } = {}) {
    return lines.map((L) => {
      const V = VOICES[L.who] || VOICES.pancho;
      let s = syllables(L.text);
      if (s.length > maxSyl) s = s.filter((_, i) => i % Math.ceil(s.length / maxSyl) === 0);
      const d = V.d * (L.speed || 1);
      let h = hash(L.text), t = L.t;
      const syl = s.map((x, i) => {
        h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0;
        const step = ((h % 1000) / 1000 - 0.5) * 2 * V.range;
        const q = L.q && i === s.length - 1 ? 4 : L.ex && i === s.length - 1 ? 2 : 0; // question / exclamation lift
        const o = { t: +t.toFixed(3), d: +(d * (x.last ? 1.25 : 1)).toFixed(3), midi: Math.round(V.midi + step + q + (L.pitch || 0)), v: x.v, type: V.type };
        t += o.d + (x.last ? 0.05 : 0.012);
        return o;
      });
      return { ...L, syl, end: +t.toFixed(3) };
    });
  }
  // mouth openness 0..1 for a character at time t
  function mouth(lines, who, t) {
    for (const l of lines) {
      if (l.who !== who || t < l.t || t > l.end) continue;
      for (const s of l.syl) if (t >= s.t && t < s.t + s.d) return 0.35 + 0.65 * Math.sin(Math.PI * (t - s.t) / s.d);
      return 0.05;
    }
    return 0;
  }
  const API = { VOICES, make, mouth };
  if (typeof module !== 'undefined') module.exports = API; else globalThis.BABBLE = API;
})();
