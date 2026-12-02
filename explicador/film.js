// THE FILM — "¿Por qué…? Pancho te lo explica". A generic explainer: every phrase of guion.js is a scene.
// Scene types: pregunta · comparar · digito · dato · grafica · precio · texto · lista · cierre
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.KIT;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const { INK } = K;
  const BG0 = '#1C1838', BG1 = '#2B1F4A', PINK = '#FF8FB0', MINT = '#7FE3C0', GOLD = '#F7C948', RED = '#FF5C6C', WHITE = '#FFFFFF', DIM = 'rgba(255,255,255,0.55)';
  const COL = { mint: MINT, red: RED, pink: PINK, gold: GOLD };
  const FR = S.frases, TL = S.TL, CI = S.cierre;
  const SUBY = SAFE.y + 115; // subtitles (first line baseline; lines grow downward)
  const MID = 930; // scene centre
  const NARR = { x: SAFE.x + 150, y: 1480 }; // Pancho, the narrator

  const at = (t) => { let k = 0; for (let i = 0; i < FR.length; i++) if (t >= FR[i].t - 0.12) k = i; return k; };
  const mouthAt = (t) => {
    if (TL.modo === 'voz') return TL.mouth[Math.floor(t * S.FPS)] || 0;
    const f = FR.find((x) => t >= x.t && t < x.end); // draft: fake chatter while a phrase "plays"
    return f ? 0.35 + 0.4 * Math.abs(Math.sin(t * 17)) : 0;
  };
  const pop = (u, d = 0.35, k = 2.2) => ease.outBack(clamp(u / d), k);

  // ---------- backdrop ----------
  function backdrop(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, BG0); g.addColorStop(1, BG1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [cx, cy, r, c, sp] of [[200, 500, 420, 'rgba(255,143,176,0.16)', 0.3], [900, 1300, 520, 'rgba(127,227,192,0.13)', 0.22], [700, 300, 300, 'rgba(120,140,255,0.14)', 0.4]]) {
      const x = cx + Math.sin(t * sp) * 80, y = cy + Math.cos(t * sp * 1.3) * 60;
      const rg = ctx.createRadialGradient(x, y, 10, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let y = 60; y < H; y += 60) for (let x = 30 + ((y / 60) % 2) * 30; x < W; x += 60) ctx.fillRect(x, y, 3, 3);
  }

  // ---------- subtitles: the phrase builds word by word, the keyword sits in a box ----------
  function subtitles(ctx, t) {
    const f = FR[at(t)];
    if (!f || f.escena.tipo === 'cierre') return;
    const size = 60, fam = 'Inter', maxW = SAFE.w - 40, lh = size * 1.25;
    const clave = (f.clave || '').toLowerCase().split(' ');
    const ws = f.words, lines = [];
    let cur = [], w0 = 0;
    for (const w of ws) { const ww = G.measure(ctx, w.w + ' ', size, fam, 800); if (w0 + ww > maxW && cur.length) { lines.push(cur); cur = []; w0 = 0; } cur.push({ ...w, ww }); w0 += ww; }
    if (cur.length) lines.push(cur);
    const out = clamp((t - (f.end + 0.25)) / 0.15);
    lines.forEach((ln, li) => {
      const lw = ln.reduce((a, w) => a + w.ww, 0);
      let x = W / 2 - lw / 2;
      const y = SUBY + li * lh;
      for (const w of ln) {
        const u = clamp((t - w.t + 0.05) / 0.12);
        const isKey = clave.includes(w.w.toLowerCase().replace(/[¿?¡!.,:;]/g, ''));
        if (u > 0) {
          ctx.save(); ctx.globalAlpha = u * (1 - out);
          const dy = (1 - ease.outCubic(u)) * 18;
          if (isKey) { ctx.fillStyle = MINT; ctx.beginPath(); ctx.roundRect(x - 8, y - size * 0.86 + dy, w.ww - G.measure(ctx, ' ', size, fam, 800) + 16, size * 1.12, 12); ctx.fill(); }
          G.text(ctx, w.w, x, y + dy, { size, fam, weight: 800, color: isKey ? BG0 : WHITE, boil: 0 });
          ctx.restore();
        }
        x += w.ww;
      }
    });
  }

  // ---------- reusable pieces ----------
  function panel(ctx, x, y, w, h, { fill = 'rgba(255,255,255,0.08)', stroke = 'rgba(255,255,255,0.25)', r = 30 } = {}) {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = stroke; ctx.stroke();
  }
  function tag(ctx, str, x, y, s, t, { fill = GOLD, rot = 0.08 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 2.5) * 0.04); ctx.scale(s, s);
    const w = Math.max(300, G.measure(ctx, str, 96, 'Bungee', 400) + 120);
    G.poly(ctx, [[-w / 2, -90], [w / 2 - 70, -90], [w / 2, 0], [w / 2 - 70, 90], [-w / 2, 90]], { fill, seed: 500, lw: 6, step: 18 });
    ctx.fillStyle = BG0; ctx.beginPath(); ctx.arc(w / 2 - 60, 0, 16, 0, Math.PI * 2); ctx.fill();
    G.text(ctx, str, -30, 34, { size: 96, fam: 'Bungee', weight: 400, color: INK, align: 'center' });
    ctx.restore();
  }
  const big = (ctx, str, x, y, size, color = WHITE, a = 1) => G.text(ctx, str, x, y, { size, fam: 'Bungee', weight: 400, color, align: 'center', stroke: BG0, strokeW: 10, alpha: a });
  const small = (ctx, str, x, y, a = 1, color = DIM) => G.text(ctx, str, x, y, { size: 30, fam: 'Inter', weight: 700, color, align: 'center', alpha: a, boil: 0 });

  // ---------- scenes (u = seconds since the phrase started, d = its length) ----------
  const SC = {
    pregunta(ctx, e, u, d, t) {
      tag(ctx, e.valor, W / 2, MID, pop(u, 0.45, 2.6), t);
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2 + t * 0.8, r = 330 + 20 * Math.sin(t * 3 + i);
        big(ctx, '?', W / 2 + Math.cos(a) * r, MID + Math.sin(a) * r * 0.75 + 30, 90, i % 2 ? PINK : MINT, clamp((u - 0.2 - i * 0.08) * 4));
      }
    },
    comparar(ctx, e, u, d, t) {
      [[e.izq, -1], [e.der, 1]].forEach(([c, s], k) => {
        const p = pop(u - k * 0.18, 0.4), x = W / 2 + s * 225;
        ctx.save(); ctx.translate(x, MID); ctx.scale(p, p);
        const col = COL[c.color] || (k ? PINK : MINT);
        panel(ctx, 0, 0, 400, 380, { stroke: col });
        small(ctx, c.label, 0, -110, 1, col);
        big(ctx, c.valor, 0, 30, c.valor.length > 7 ? 62 : 76, WHITE);
        ctx.restore();
      });
      const vp = pop(u - 0.4, 0.3, 3);
      ctx.save(); ctx.translate(W / 2, MID); ctx.scale(vp, vp);
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
      G.text(ctx, 'VS', 0, 18, { size: 46, fam: 'Bungee', weight: 400, color: BG0, align: 'center' });
      ctx.restore();
      if (e.nota) small(ctx, e.nota, W / 2, MID + 260, clamp((u - 0.6) * 3), WHITE);
    },
    digito(ctx, e, u, d, t) {
      const rows = e.filas || [];
      rows.forEach((str, r) => {
        const y = MID - 120 + r * 240, chars = [...str], cw = 118;
        const x0 = W / 2 - (chars.length - 1) * cw / 2;
        chars.forEach((ch, i) => {
          const p = pop(u - r * 0.2 - i * 0.05, 0.3);
          const first = i === 0, hl = first && u > 0.9;
          ctx.save(); ctx.translate(x0 + i * cw, y); ctx.scale(p * (hl ? 1 + 0.12 * Math.sin(t * 8) * 0.5 + 0.12 : 1), p);
          if (ch !== '.') panel(ctx, 0, 0, 104, 150, { fill: hl ? (r ? RED : MINT) : 'rgba(255,255,255,0.08)', stroke: hl ? WHITE : 'rgba(255,255,255,0.25)', r: 18 });
          G.text(ctx, ch, 0, 34, { size: 96, fam: 'Bungee', weight: 400, color: hl ? BG0 : first ? WHITE : DIM, align: 'center' });
          ctx.restore();
        });
      });
      // the reading arrow
      const a = clamp((u - 0.3) / 0.8);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 10; ctx.lineCap = 'round';
      const ax0 = 160, ax1 = lerp(ax0, W - 160, ease.inOutCubic(a)), ay = MID + 290;
      ctx.beginPath(); ctx.moveTo(ax0, ay); ctx.lineTo(ax1, ay); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax1 - 30, ay - 24); ctx.lineTo(ax1, ay); ctx.lineTo(ax1 - 30, ay + 24); ctx.stroke();
      small(ctx, 'así lee tu cerebro', W / 2, ay + 60, a, GOLD);
    },
    dato(ctx, e, u, d, t) {
      const p = u < 0.15 ? lerp(2.2, 1, ease.inQuad(u / 0.15)) : 1 + 0.05 * Math.exp(-(u - 0.15) * 10) * Math.sin((u - 0.15) * 40);
      ctx.save(); ctx.translate(W / 2, MID); ctx.rotate(-0.06); ctx.scale(p, p); ctx.globalAlpha = clamp(u / 0.08);
      const lines = K.wrap(ctx, e.sello, 760, 76, 'Bungee');
      const h = lines.length * 92 + 70;
      ctx.lineWidth = 10; ctx.strokeStyle = MINT; ctx.strokeRect(-420, -h / 2, 840, h);
      lines.forEach((l, i) => G.text(ctx, l, 0, -h / 2 + 100 + i * 92, { size: 76, fam: 'Bungee', weight: 400, color: MINT, align: 'center' }));
      ctx.restore();
      if (e.nota) small(ctx, 'Fuente: ' + e.nota, W / 2, MID + 230, clamp((u - 0.5) * 3));
    },
    grafica(ctx, e, u, d, t) {
      const bs = e.barras || [], bw = 200, gap = 60, base = MID + 260, maxH = 480, mx = Math.max(...bs.map((b) => b.valor));
      const x0 = W / 2 - ((bs.length - 1) * (bw + gap)) / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x0 - bw / 2 - 30, base, (bs.length - 1) * (bw + gap) + bw + 60, 4);
      bs.forEach((b, i) => {
        const g = ease.outCubic(clamp((u - 0.2 - i * 0.15) / 0.6)) * (b.resalta ? 1 + 0.03 * Math.sin(t * 6) : 1);
        const h = maxH * b.valor / mx * g, x = x0 + i * (bw + gap);
        ctx.fillStyle = b.resalta ? MINT : 'rgba(255,255,255,0.3)';
        ctx.beginPath(); ctx.roundRect(x - bw / 2, base - h, bw, h, [18, 18, 0, 0]); ctx.fill();
        G.text(ctx, b.label, x, base + 60, { size: 40, fam: 'Bungee', weight: 400, color: b.resalta ? MINT : WHITE, align: 'center' });
        if (b.resalta && g > 0.9) big(ctx, '¡MÁS!', x, base - h - 30, 54, GOLD);
      });
      if (e.nota) small(ctx, e.nota, W / 2, base + 120, clamp((u - 0.6) * 3));
    },
    precio(ctx, e, u, d, t) {
      const sw = d * 0.45, done = u >= sw;
      tag(ctx, done ? e.a : e.de, W / 2, MID, (done ? 1 + 0.25 * Math.exp(-(u - sw) * 8) : 1) * pop(u, 0.35), t, { fill: done ? MINT : GOLD });
      if (!done && u > sw * 0.4) { // strike-through drawn across
        const a = clamp((u - sw * 0.4) / (sw * 0.5));
        ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(W / 2 - 240, MID + 20); ctx.lineTo(W / 2 - 240 + 480 * a, MID - 30 * a + 20); ctx.stroke();
      }
      if (done) big(ctx, '¡CLIN!', W / 2, MID - 200 - (u - sw) * 60, 70, GOLD, 1 - clamp((u - sw - 0.6) / 0.3));
    },
    texto(ctx, e, u, d, t) {
      const lines = K.wrap(ctx, e.grande, 900, 96, 'Bungee');
      const p = pop(u, 0.4, 2.4);
      ctx.save(); ctx.translate(W / 2, MID); ctx.scale(p, p);
      lines.forEach((l, i) => big(ctx, l, 0, (i - (lines.length - 1) / 2) * 110 + 30, 96, i % 2 ? MINT : WHITE));
      ctx.restore();
    },
    lista(ctx, e, u, d, t) {
      (e.items || []).forEach((it, i) => {
        const ti = (d * 0.8) * i / Math.max(1, e.items.length), p = pop(u - ti, 0.3);
        const y = MID - 200 + i * 170;
        ctx.save(); ctx.translate(W / 2, y); ctx.scale(p, p);
        panel(ctx, 0, 0, 860, 130, { stroke: i % 2 ? PINK : MINT });
        G.text(ctx, it, -380, 18, { size: 48, fam: 'Inter', weight: 800, color: WHITE, boil: 0 });
        ctx.restore();
      });
    },
  };

  function sceneCierre(ctx, t, f) {
    const u = t - f.t;
    ctx.save(); ctx.translate(W / 2, 1000); ctx.rotate(u * 0.25);
    for (let i = 0; i < 20; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,143,176,0.18)' : 'rgba(255,255,255,0)'; const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 1800, Math.sin(a0) * 1800); ctx.lineTo(Math.cos(a1) * 1800, Math.sin(a1) * 1800); ctx.fill(); }
    ctx.restore();
    const s = 1.1 * pop(u, 0.45, 2.5), beat = Math.max(0, 1 - S.clock.phase(t) * 5) * 0.5;
    K.pancho(ctx, { x: W / 2, y: 1380 - Math.abs(Math.sin(Math.PI * S.clock.phase(t))) * 16, s, sy: 1 - 0.07 * beat, sx: 1 + 0.05 * beat, eyes: u > 0.6 ? 'wink' : 'happy', mouth: 'grin', armR: 1.7, armL: 0.6, blush: 1, t, glow: 0.5, talk: mouthAt(t) });
    const lines = K.wrap(ctx, f.escena.cta || f.txt, 860, 74, 'Bungee');
    lines.forEach((l, i) => big(ctx, l, W / 2, SAFE.y + 150 + i * 88, 74, i ? MINT : WHITE, clamp(u * 4)));
    G.text(ctx, 'Te leo en los comentarios 👇'.replace(' 👇', ''), W / 2, SAFE.y + 170 + lines.length * 88 + 20, { size: 44, fam: 'Inter', weight: 800, color: GOLD, align: 'center', alpha: clamp((u - 0.5) * 3), boil: 0 });
    G.text(ctx, 'Clin clin, aprendí. · @plataconpatas', W / 2, 1470, { size: 38, fam: 'Inter', weight: 800, color: WHITE, align: 'center', alpha: clamp((u - 1) * 3), boil: 0 });
    G.confetti(ctx, t, f.t, { n: 80, seed: 5, spawn: 1.4 });
  }

  function scene(ctx, t, k) {
    const f = FR[k], tipo = f.escena.tipo;
    if (tipo === 'cierre') return sceneCierre(ctx, t, f);
    const fn = SC[tipo] || SC.texto, u = t - f.t + (k === 0 ? 0.6 : 0), d = Math.max(0.5, f.end - f.t);
    fn(ctx, f.escena, u, d, t);
  }

  function narrator(ctx, t, k) {
    if (FR[k].escena.tipo === 'cierre') return;
    const tk = mouthAt(t), p = pop(t + 0.5, 0.5);
    K.pancho(ctx, { x: NARR.x, y: NARR.y + (1 - p) * 300, s: 0.62, t, eyes: 'normal', look: 1, lookY: -0.6, mouth: 'smile', armR: 1.1 + 0.4 * Math.sin(t * 4) * Math.min(1, tk * 2), armL: 0.3, blush: 0.8, talk: tk });
  }

  function progress(ctx, t) {
    const y = SAFE.y + 10, w = SAFE.w - 40, x = SAFE.x + 20, u = clamp(t / CI.t);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.roundRect(x, y, w, 10, 5); ctx.fill();
    ctx.fillStyle = PINK; ctx.beginPath(); ctx.roundRect(x, y, Math.max(10, w * u), 10, 5); ctx.fill();
  }

  Studio.film({
    draw(ctx, t) {
      backdrop(ctx, t);
      const k = at(t), f = FR[k];
      // scene change: the old scene whips out to the left, the new one slides in from the right
      const tIn = f.t - 0.12, u = clamp((t - tIn) / 0.28);
      const z = 1 + 0.05 * Math.exp(-Math.max(0, t - f.t) * 6);
      if (k > 0 && u < 1) {
        const e = ease.inOutCubic(u);
        ctx.save(); ctx.translate(-e * W, 0); ctx.globalAlpha = 1 - e; scene(ctx, t, k - 1); ctx.restore();
        ctx.save(); ctx.translate((1 - e) * W * 0.6, 0); ctx.globalAlpha = e; scene(ctx, t, k); ctx.restore();
      } else {
        ctx.save(); ctx.translate(W / 2, MID); ctx.scale(z, z); ctx.translate(-W / 2, -MID); scene(ctx, t, k); ctx.restore();
      }
      subtitles(ctx, t);
      narrator(ctx, t, k);
      if (f.escena.tipo !== 'cierre') progress(ctx, t);
      if (TL.modo === 'borrador') G.text(ctx, 'BORRADOR · falta la voz', SAFE.x + SAFE.w - 10, 1460, { size: 26, fam: 'Inter', weight: 800, color: GOLD, align: 'right', boil: 0 });
      const fl = 0.35 * Math.exp(-Math.max(0, t - f.t) * 12) * (t >= f.t ? 1 : 0);
      if (fl > 0.01) { ctx.fillStyle = `rgba(255,255,255,${fl * (f.escena.tipo === 'dato' || f.escena.tipo === 'cierre' ? 1 : 0.35)})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0.15, vignette: 0.3, grain: 0.03 },
    fadeOut: 0.6,
  });
})();
