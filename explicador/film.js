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

  // ---------- subtitles (ESTANDAR §4): ≤3 words, big, keyword in a mint box ----------
  function subtitles(ctx, t) {
    const sb = S.SUBS.find((x) => t >= x.t0 - 0.04 && t < x.t1);
    if (!sb) return;
    const f = FR[sb.f], clave = (f.clave || '').toLowerCase().split(' ');
    let size = 84; const fam = 'Inter', sp = G.measure(ctx, ' ', size, fam, 800);
    const ws = sb.words.map((w) => ({ w: w.w, ww: G.measure(ctx, w.w + ' ', size, fam, 800) }));
    let tot = ws.reduce((a, w) => a + w.ww, 0);
    const k = Math.min(1, (SAFE.w - 40) / tot); size *= k; ws.forEach((w) => (w.ww *= k)); tot *= k;
    const p = clamp((t - sb.t0) / 0.12), sc = lerp(1.22, 1, ease.outCubic(p)), y = SAFE.y + 150;
    ctx.save(); ctx.globalAlpha = p; ctx.translate(W / 2, y - size * 0.35); ctx.scale(sc, sc); ctx.translate(-W / 2, -(y - size * 0.35));
    ctx.fillStyle = 'rgba(28,24,56,0.82)'; ctx.beginPath(); ctx.roundRect(W / 2 - tot / 2 - 26, y - size * 1.02, tot + 40, size * 1.42, 24); ctx.fill();
    let x = W / 2 - tot / 2;
    for (const w of ws) {
      const isKey = clave.includes(w.w.toLowerCase().replace(/[¿?¡!.,:;…]/g, ''));
      if (isKey) { ctx.fillStyle = MINT; ctx.beginPath(); ctx.roundRect(x - 10, y - size * 0.86, w.ww - sp * k + 20, size * 1.14, 14); ctx.fill(); }
      G.text(ctx, w.w, x, y, { size, fam, weight: 800, color: isKey ? BG0 : WHITE, stroke: isKey ? undefined : BG0, strokeW: 10, boil: 0 });
      x += w.ww;
    }
    ctx.restore();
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
  // night street for December scenes
  function nightStreet(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B0A22'); g.addColorStop(1, '#241640');
    ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    for (let i = 0; i < 90; i++) { const x = (i * 137) % W, y = (i * 263) % 900; ctx.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)); ctx.fillStyle = '#FFF'; ctx.fillRect(x, y, 3, 3); }
    ctx.globalAlpha = 1;
  }
  function candle(ctx, x, y, s, t, lit = 1, col = PINK, seed = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (lit > 0) { const gl = ctx.createRadialGradient(0, -110, 5, 0, -110, 170); gl.addColorStop(0, `rgba(255,200,100,${0.55 * lit})`); gl.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = gl; ctx.fillRect(-170, -280, 340, 340); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-20, -90, 40, 90, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-14, -84, 8, 76);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(0, -102); ctx.stroke();
    if (lit > 0) { const fl = 1 + 0.12 * Math.sin(t * 17 + seed) * Math.sin(t * 7 + seed); ctx.save(); ctx.scale(lit, lit * fl); ctx.fillStyle = '#FFB347'; ctx.beginPath(); ctx.ellipse(0, -122, 11, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#FFF4C2'; ctx.beginPath(); ctx.ellipse(0, -116, 5, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  function farol(ctx, x, y, s, t, col, seed) { // paper lantern
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + seed) * 6); ctx.rotate(Math.sin(t * 1.5 + seed) * 0.05); ctx.scale(s, s);
    const gl = ctx.createRadialGradient(0, 0, 10, 0, 0, 160); gl.addColorStop(0, 'rgba(255,190,110,0.45)'); gl.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = gl; ctx.fillRect(-160, -160, 320, 320);
    ctx.fillStyle = col; ctx.globalAlpha = 0.92; ctx.beginPath(); ctx.ellipse(0, 0, 60, 80, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * 20 + 1, 80, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.fillRect(-30, -90, 60, 12); ctx.fillRect(-30, 78, 60, 12);
    ctx.restore();
  }
  const SC = {
    velas(ctx, e, u, d, t) { // a row of candles lighting one by one + lanterns
      nightStreet(ctx, t);
      ctx.fillStyle = '#120C24'; ctx.fillRect(-200, 1180, W + 400, 800);
      const cols = [PINK, MINT, GOLD, '#8FB8FF', RED];
      for (let i = 0; i < 5; i++) farol(ctx, 140 + i * 200, 560 + (i % 2) * 70, 0.9, t, cols[(i + 2) % 5], i);
      const n = e.n || 7;
      for (let i = 0; i < n; i++) { const x = W / 2 + (i - (n - 1) / 2) * 130, lit = clamp((u - 0.15 - i * 0.12) / 0.15); candle(ctx, x, 1190, 1.1, t, lit, cols[i % 5], i); }
      if (e.nota) small(ctx, e.nota, W / 2, 1290, clamp((u - 0.6) * 3), WHITE);
    },
    calendario(ctx, e, u, d, t) { // a calendar page; optional flip de -> a
      const flip = e.a !== undefined ? d * 0.5 : 99, done = u >= flip;
      const num = done ? e.a : e.dia, p = done ? 1 + 0.2 * Math.exp(-(u - flip) * 8) : pop(u, 0.35);
      ctx.save(); ctx.translate(W / 2, MID); ctx.rotate(-0.04); ctx.scale(p, p);
      ctx.fillStyle = '#FFF8EC'; ctx.beginPath(); ctx.roundRect(-300, -330, 600, 640, 30); ctx.fill();
      ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-300, -330, 600, 160, [30, 30, 0, 0]); ctx.fill();
      for (const rx of [-180, 180]) { ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(rx - 14, -370, 28, 80, 14); ctx.fill(); }
      G.text(ctx, e.mes || 'DICIEMBRE', 0, -225, { size: 62, fam: 'Bungee', weight: 400, color: WHITE, align: 'center' });
      G.text(ctx, String(num), 0, 170, { size: 300, fam: 'Bungee', weight: 400, color: INK, align: 'center' });
      if (e.anio) G.text(ctx, e.anio, 0, 260, { size: 54, fam: 'Bungee', weight: 400, color: RED, align: 'center' });
      ctx.restore();
      if (e.nota) small(ctx, e.nota, W / 2, MID + 400, clamp((u - 0.5) * 3), WHITE);
    },
    pergamino(ctx, e, u, d, t) { // an old document unrolling, with a wax seal
      const o = ease.outCubic(clamp(u / 0.6)), h = 120 + 540 * o;
      ctx.save(); ctx.translate(W / 2, MID); ctx.rotate(0.03);
      ctx.fillStyle = '#F1E2BC'; ctx.fillRect(-330, -h / 2, 660, h);
      ctx.fillStyle = '#D9C493'; for (const yy of [-h / 2, h / 2]) { ctx.beginPath(); ctx.roundRect(-360, yy - 30, 720, 60, 30); ctx.fill(); }
      if (o > 0.6) {
        const a = clamp((o - 0.6) / 0.4);
        (e.lineas || []).forEach((l, i) => G.text(ctx, l, 0, -170 + i * 90, { size: i ? 44 : 64, fam: i ? 'Inter' : 'Bungee', weight: 800, color: '#4A3418', align: 'center', alpha: a, boil: 0 }));
        for (let i = 0; i < 4; i++) { ctx.fillStyle = `rgba(74,52,24,${0.25 * a})`; ctx.fillRect(-240, 110 + i * 34, 480 - (i % 2) * 90, 10); }
      }
      const sp = u > 0.9 ? (u < 1.05 ? lerp(2, 1, (u - 0.9) / 0.15) : 1) : 0;
      if (sp > 0) { ctx.save(); ctx.translate(220, 260); ctx.scale(sp, sp); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill(); G.text(ctx, '✝', 0, 22, { size: 64, fam: 'Inter', weight: 800, color: '#7A1020', align: 'center', boil: 0 }); ctx.restore(); }
      ctx.restore();
      if (e.nota) small(ctx, 'Fuente: ' + e.nota, W / 2, MID + 420, clamp((u - 0.8) * 3));
    },
    roma(ctx, e, u, d, t) { // night skyline with a dome; windows light up
      nightStreet(ctx, t);
      ctx.fillStyle = '#FFF4D6'; ctx.beginPath(); ctx.arc(820, 420, 70, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0D0A1E';
      ctx.beginPath(); ctx.arc(W / 2, 980, 230, Math.PI, 0); ctx.fill(); ctx.fillRect(W / 2 - 40, 700, 80, 60); ctx.fillRect(W / 2 - 6, 640, 12, 70); ctx.fillRect(W / 2 - 26, 662, 52, 10);
      ctx.fillRect(W / 2 - 330, 980, 660, 400);
      for (const [x, w, h] of [[40, 160, 260], [190, 140, 340], [840, 170, 300], [960, 160, 230]]) ctx.fillRect(x, 1380 - h, w, h);
      ctx.fillRect(-200, 1380, W + 400, 700);
      const r = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
      for (let i = 0; i < 40; i++) { const x = W / 2 - 300 + r(i) * 600, y = 1020 + r(i + 99) * 320, on = clamp((u - r(i + 7) * 1.5) / 0.2); ctx.fillStyle = `rgba(255,200,100,${on * (0.7 + 0.3 * Math.sin(t * 9 + i))})`; ctx.fillRect(x, y, 22, 30); }
      if (e.nota) small(ctx, e.nota, W / 2, 1300, clamp((u - 0.5) * 3), GOLD);
    },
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

  function sceneCierre(ctx, t, f, part = 'all') {
    const u = t - f.t;
    if (part !== 'text') {
    ctx.save(); ctx.translate(W / 2, 1000); ctx.rotate(u * 0.25);
    for (let i = 0; i < 20; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,143,176,0.18)' : 'rgba(255,255,255,0)'; const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 1800, Math.sin(a0) * 1800); ctx.lineTo(Math.cos(a1) * 1800, Math.sin(a1) * 1800); ctx.fill(); }
    ctx.restore();
    const s = 1.1 * pop(u, 0.45, 2.5), beat = Math.max(0, 1 - S.clock.phase(t) * 5) * 0.5;
    K.pancho(ctx, { x: W / 2, y: 1380 - Math.abs(Math.sin(Math.PI * S.clock.phase(t))) * 16, s, sy: 1 - 0.07 * beat, sx: 1 + 0.05 * beat, eyes: u > 0.6 ? 'wink' : 'happy', mouth: 'grin', armR: 1.7, armL: 0.6, blush: 1, t, glow: 0.5, talk: mouthAt(t) });
    G.confetti(ctx, t, f.t, { n: 80, seed: 5, spawn: 1.4 });
    }
    if (part === 'bg') return;
    const lines = K.wrap(ctx, f.escena.cta || f.txt, 860, 74, 'Bungee');
    lines.forEach((l, i) => big(ctx, l, W / 2, SAFE.y + 150 + i * 88, 74, i ? MINT : WHITE, clamp(u * 4)));
    G.text(ctx, 'Te leo en los comentarios 👇'.replace(' 👇', ''), W / 2, SAFE.y + 170 + lines.length * 88 + 20, { size: 44, fam: 'Inter', weight: 800, color: GOLD, align: 'center', alpha: clamp((u - 0.5) * 3), boil: 0 });
    G.text(ctx, 'Clin clin, aprendí. · @plataconpatas', W / 2, 1470, { size: 38, fam: 'Inter', weight: 800, color: WHITE, align: 'center', alpha: clamp((u - 1) * 3), boil: 0 });
  }

  const ENC = { general: [540, 960, 1], medio: [540, MID, 1.3], detalle: [540, MID, 1.75], arriba: [540, 720, 1.4], abajo: [540, 1180, 1.4] };
  function camera(ctx, tm, t) {
    const [cx, cy, z0] = ENC[tm.enc] || ENC.medio;
    const len = Math.max(0.1, tm.t1 - tm.t0), u = clamp((t - tm.t0) / len), e = ease.inOutQuad(u);
    let z = z0 * 1.04, x = cx, y = cy, sh = 3, fq = 1;
    switch (tm.mov) {
      case 'push': z *= lerp(1, 1.16, e); break;
      case 'pull': z *= lerp(1.16, 1, e); break;
      case 'panL': z *= 1.1; x += lerp(90, -90, e) / z0; break;
      case 'panR': z *= 1.1; x += lerp(-90, 90, e) / z0; break;
      case 'up': z *= 1.1; y += lerp(90, -90, e) / z0; break;
      case 'down': z *= 1.1; y += lerp(-90, 90, e) / z0; break;
      case 'crash': z *= 1 + 0.32 * ease.outCubic(clamp((t - tm.t0) / 0.3)) + 0.05 * e; break;
      case 'shake': z *= lerp(1.04, 1.12, e); sh = 14; fq = 6; break;
    }
    x += (Math.sin(t * 1.3 * fq) * 0.6 + Math.sin(t * 3.7 * fq + 1) * 0.4) * sh / z;
    y += (Math.cos(t * 1.1 * fq) * 0.6 + Math.sin(t * 2.9 * fq + 2) * 0.4) * sh / z;
    const hw = W / (2 * z), hh = H / (2 * z), M = 150;
    x = clamp(x, hw - M, W + M - hw); y = clamp(y, hh - M, H + M - hh);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-x, -y);
  }
  function drawToma(ctx, tm, t) {
    const f = FR[tm.f];
    backdrop(ctx, t);
    if (tm.tipo === 'cierre') { ctx.save(); camera(ctx, tm, t); sceneCierre(ctx, t, f, 'bg'); ctx.restore(); return sceneCierre(ctx, t, f, 'text'); }
    const fn = SC[tm.tipo] || SC.texto, u = t - f.t + (tm.f === 0 ? 0.6 : 0), d = Math.max(0.5, f.end - f.t);
    ctx.save(); camera(ctx, tm, t); fn(ctx, tm.escena, u, d, t); ctx.restore();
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

  const TM = S.TOMAS;
  const tomaAt = (t) => { let k = 0; for (let i = 0; i < TM.length; i++) if (t >= TM[i].t0) k = i; return k; };
  let bufA = null, bufB = null;
  const mk = (ctx) => { const c = document.createElement('canvas'); c.width = ctx.canvas.width; c.height = ctx.canvas.height; return c; };
  function into(buf, ctx, tm, t) { const b = buf.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, buf.width, buf.height); b.setTransform(ctx.getTransform()); drawToma(b, tm, t); }

  Studio.film({
    draw(ctx, t) {
      const k = tomaAt(t), tm = TM[k], prev = TM[k - 1], v = t - tm.t0, f = FR[tm.f];
      if (!bufA) { bufA = mk(ctx); bufB = mk(ctx); }
      if (prev && tm.trans === 'fundido' && v < 0.35) {
        drawToma(ctx, tm, t); into(bufA, ctx, prev, t);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ease.inOutQuad(v / 0.35); ctx.drawImage(bufA, 0, 0); ctx.restore();
      } else if (prev && tm.trans === 'whip' && v < 0.24) {
        const e = ease.inOutCubic(v / 0.24), cw = ctx.canvas.width;
        into(bufA, ctx, prev, t); into(bufB, ctx, tm, t);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = BG0; ctx.fillRect(0, 0, cw, ctx.canvas.height);
        for (let j = 0; j < 6; j++) { const o = j * 0.035 * cw; ctx.globalAlpha = 0.3; ctx.drawImage(bufA, -e * cw * 1.1 - o, 0); ctx.drawImage(bufB, (1 - e) * cw * 1.1 + o, 0); }
        ctx.restore();
      } else drawToma(ctx, tm, t);
      subtitles(ctx, t);
      narrator(ctx, t, tm.f);
      if (f.escena.tipo !== 'cierre') progress(ctx, t);
      if (TL.modo === 'borrador') G.text(ctx, 'BORRADOR · falta la voz', SAFE.x + SAFE.w - 10, 1460, { size: 26, fam: 'Inter', weight: 800, color: GOLD, align: 'right', boil: 0 });
      const fl = 0.3 * Math.exp(-Math.max(0, v) * 12) * (tm.mov === 'crash' || (f.escena.tipo === 'dato' && v < 0.5 && tm.t0 === f.t) ? 1 : 0);
      if (fl > 0.01) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0.15, vignette: 0.3, grain: 0.03 },
    fadeOut: 0.6,
  });
})();
