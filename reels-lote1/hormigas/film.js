// THE FILM — Plata con Patas: "¿Cuánto cuesta 'es poquito'?". Every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.KIT, BB = globalThis.BABBLE;
  const { BEAT, ev, T, clock } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const { INK, RED, FLOOR } = K;
  const GOLD = '#F7C948';
  const PX = 300;

  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));
  const between = (t, a, b) => t >= a && t < b;
  const talk = (who, t) => BB.mouth(S.lines, who, t);
  const line = (id) => S.lines.find((l) => l.id === id);
  const say = (ctx, id, x, y, tx, ty, t, size = 54) => { const l = line(id); K.bubble(ctx, l.text, x, y, tx, ty, t, l.t - 0.05, l.end + 0.3, size); };
  const land = (t) => Math.max(0, 1 - clock.phase(t) * 5);
  const punch = (t, hits, amt = 0.07) => hits.reduce((z, h) => z + (t >= h ? amt * Math.exp(-(t - h) * 7) : 0), 0);
  const cop = (n) => '$ ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const count = (ticks, t) => ticks.filter((x) => t >= x).length;

  function cup(ctx, x, y, s = 1, t = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; ctx.globalAlpha = 0.6 * Math.sin(Math.PI * ph); G.line(ctx, [[-16 + i * 16, -70 - ph * 60], [-8 + i * 16, -90 - ph * 60], [-16 + i * 16, -110 - ph * 60]], { lw: 5, color: '#FFFFFF', seed: 400 + i, step: 8 }); }
    ctx.globalAlpha = 1;
    G.poly(ctx, [[-44, -66], [44, -66], [34, 30], [-34, 30]], { fill: '#FFFFFF', seed: 410, lw: 5, step: 12 });
    G.rrect(ctx, -50, -80, 100, 18, 6, { fill: '#8A5A3B', seed: 411, lw: 4 });
    G.rrect(ctx, -40, -26, 80, 30, 4, { fill: '#C98F5E', seed: 412, lw: 3 });
    ctx.restore();
  }

  function priceTag(ctx, str, x, y, t, t0, sub) {
    if (t < t0) return;
    const u = ease.outBack(clamp((t - t0) / 0.3), 2.4);
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.12 + Math.sin(t * 3) * 0.04); ctx.scale(u, u);
    G.poly(ctx, [[-130, -60], [110, -60], [160, 0], [110, 60], [-130, 60]], { fill: '#FFF3B0', seed: 420, lw: 5, step: 14 });
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(118, 0, 10, 0, Math.PI * 2); ctx.fill();
    G.text(ctx, str, -10, 18, { size: 56, fam: 'Bungee', weight: 400, color: INK, align: 'center' });
    if (sub) G.text(ctx, sub, -10, 100, { size: 30, fam: 'Inter', weight: 700, color: '#6B5E57', align: 'center', boil: 0 });
    ctx.restore();
  }

  // the counter panel: "$ 6.000 × 14 días"
  function counter(ctx, t, top, bottom, color = INK) {
    G.rrect(ctx, SAFE.x + 20, SAFE.y + 40, SAFE.w - 40, 190, 26, { fill: '#FFFDF6', seed: 430, lw: 6 });
    G.text(ctx, top, W / 2, SAFE.y + 120, { size: 52, fam: 'Bungee', weight: 400, color: '#6B5E57', align: 'center' });
    G.text(ctx, bottom, W / 2, SAFE.y + 200, { size: 64, fam: 'Bungee', weight: 400, color, align: 'center' });
  }

  function coinPile(ctx, x, y, n, t) {
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 2), col = i % 2;
      const cy = y - row * 34, cx = x + (col ? 70 : -70) + (row % 2) * 20;
      G.ellipse(ctx, cx, cy, 60, 20, { fill: GOLD, seed: 440 + i, lw: 4 });
      G.text(ctx, '$', cx, cy + 10, { size: 26, fam: 'Bungee', weight: 400, align: 'center', color: '#9A6A10', boil: 0 });
    }
  }

  function scene(ctx, t) {
    const lesson = t >= ev.tip;
    const z = 1 + punch(t, [ev.price, ev.mes, ev.year]) + (between(t, ev.year, ev.tip) ? 0.08 * ease.outCubic(clamp((t - ev.year) / 1)) : 0);
    ctx.save(); ctx.translate(W / 2, 1150); ctx.scale(z, z); ctx.translate(-W / 2, -1150);
    if (lesson) {
      ctx.fillStyle = '#CFEFE0'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 40, FLOOR);
      ctx.fillStyle = '#C98F5E'; ctx.fillRect(0, FLOOR - 10, W, H - FLOOR + 10);
    } else K.room(ctx, t, { night: between(t, ev.year, ev.tip) ? 0.6 : 0 });
    // ants: one per day, then they stay
    const nd = lesson ? 0 : count(S.dayTicks, t);
    for (let i = 0; i < nd; i++) {
      const t0 = S.dayTicks[i], a = clamp((t - t0) / 0.35);
      const row = Math.floor(i / 8), col = i % 8;
      const tx = 520 + col * 68 + row * 30, ty = FLOOR + 50 + row * 70;
      K.ant(ctx, { x: lerp(W + 60, tx, ease.outCubic(a)), y: ty - Math.abs(Math.sin(t * 9 + i)) * 8, s: 0.95, dir: -1, t, item: 'coffee', i });
    }
    // the coin pile grows a month at a time
    if (t >= S.monthTicks[0] && !lesson) coinPile(ctx, 800, FLOOR - 20, count(S.monthTicks, t) * 2, t);
    const scared = t >= ev.mes;
    K.pancho(ctx, {
      x: PX, y: FLOOR - (t < ev.mes && t > T(1) ? Math.abs(hop(t, 14)) : lesson ? Math.abs(hop(t, 12)) : 0), s: 1.05, t,
      eyes: lesson ? 'normal' : between(t, ev.year, ev.tip) ? 'cry' : scared ? 'wide' : 'happy', mouth: lesson ? 'grin' : scared ? 'o' : 'smile',
      tears: between(t, ev.year, ev.tip) ? 1 : 0, armL: 0.3, armR: lesson ? 1.2 : 0.9, blush: scared && !lesson ? 0.2 : 1, brows: scared && !lesson ? 'worried' : null, talk: talk('pancho', t), look: 1,
    });
    if (!lesson) cup(ctx, PX + 180, FLOOR - 270, 1, t);
    if (lesson) { // a notebook: the 7-day list
      ctx.save(); ctx.translate(PX + 330, FLOOR - 330); ctx.rotate(0.06);
      G.rrect(ctx, -120, -170, 240, 330, 12, { fill: '#FFFFFF', seed: 450, lw: 5 });
      ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].forEach((d, i) => {
        const on = t >= ev.tip + 0.25 + i * 0.12;
        G.text(ctx, d, -95, -120 + i * 42, { size: 26, fam: 'Bungee', weight: 400, color: on ? INK : '#CCCCCC' });
        if (on) G.line(ctx, [[-10, -128 + i * 42], [90, -128 + i * 42 + (i % 2 ? 4 : -3)]], { lw: 4, color: '#C4553D', seed: 460 + i, step: 10 });
      });
      ctx.restore();
    }
    ctx.restore();
  }

  function overlay(ctx, t) {
    if (t < ev.days0) K.bigText(ctx, '¿Cuánto cuesta "es poquito"?', W / 2, SAFE.y + 90, t, -0.2, ev.days0 - 0.05, { size: 78, maxW: 860, color: '#FFE27A', pop: false });
    if (t < ev.tip) priceTag(ctx, cop(S.PRICE), 700, 640, t, ev.price, t < ev.days0 ? 'un café (ejemplo)' : null);
    if (between(t, ev.days0, ev.mes)) counter(ctx, t, cop(S.PRICE) + ' ×', count(S.dayTicks, t) + ' días');
    if (between(t, ev.mes, ev.months0)) {
      counter(ctx, t, '22 días hábiles =', cop(S.PRICE * S.DAYS), '#C4553D');
      K.stamp(ctx, 'AL MES', W / 2, SAFE.y + 330, t, ev.mes, ev.months0 - 0.05, { size: 70, rot: -0.06 });
    }
    if (between(t, ev.months0, ev.year)) counter(ctx, t, cop(S.PRICE * S.DAYS) + ' ×', count(S.monthTicks, t) + ' meses');
    if (between(t, ev.year, ev.tip)) {
      counter(ctx, t, 'en un año:', cop(S.PRICE * S.DAYS * S.MONTHS), RED);
      K.stamp(ctx, 'EN CAFÉ', W / 2, SAFE.y + 330, t, ev.year, ev.tip - 0.05, { size: 70, rot: 0.05 });
    }
    say(ctx, 'poquito', 760, 1150, 900, FLOOR - 60, t, 54);
    say(ctx, 'cafecito', 360, 900, PX + 40, FLOOR - 400, t, 54);
    say(ctx, 'coro', 700, 1200, 800, FLOOR + 30, t, 44);
    say(ctx, 'ciento', 380, 860, PX + 40, FLOOR - 400, t, 52);
    say(ctx, 'solo', 720, 1180, 800, FLOOR + 30, t, 48);
    say(ctx, 'vivo', 380, 860, PX + 40, FLOOR - 400, t, 54);
    if (t >= ev.tip) {
      K.stamp(ctx, 'EL TRUCO', W / 2, SAFE.y + 90, t, ev.tip, ev.wink, { size: 72, color: '#2F7D3A', rot: -0.04 });
      K.card(ctx, 'Anota TODOS tus gastos hormiga una semana.', W / 2, SAFE.y + 190, t, ev.tip + 0.2, T(5, 2) - 0.05, { size: 48, maxW: 760, rot: 0.02 });
      K.card(ctx, 'No es dejar el café: es decidir cuál sí vale la pena.', W / 2, SAFE.y + 190, t, T(5, 2), ev.wink, { size: 48, maxW: 760, rot: -0.02, hi: 'cuál sí' });
      G.text(ctx, 'Cifras de ejemplo.', W / 2, 1530, { size: 30, fam: 'Inter', weight: 700, color: '#3B5B4C', align: 'center', boil: 0 });
    }
    say(ctx, 'anoto', 360, 800, PX + 40, FLOOR - 400, t, 50);
  }

  function sceneOutro(ctx, t) {
    ctx.fillStyle = '#FFE08A'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, 1160); ctx.rotate((t - ev.wink) * 0.3);
    for (let i = 0; i < 20; i++) { ctx.fillStyle = i % 2 ? '#FFD15C' : '#FFC03D'; const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 1800, Math.sin(a0) * 1800); ctx.lineTo(Math.cos(a1) * 1800, Math.sin(a1) * 1800); ctx.fill(); }
    ctx.restore();
    const k = t - ev.wink, s = 1.15 * (0.6 + 0.4 * ease.outBack(clamp(k / 0.4), 2.5)), sq = land(t) * 0.5;
    K.pancho(ctx, { x: W / 2, y: 1400 - hop(t, 16), s, sy: 1 - 0.08 * sq, sx: 1 + 0.06 * sq, eyes: k < 0.25 ? 'happy' : 'wink', mouth: 'grin', armR: 1.7 + hop(t, 0.2), armL: 0.5 + hop(t, 0.3), blush: 1, t, glow: 0.6, talk: talk('pancho', t) });
    K.bigText(ctx, '¿Cuál es TU gasto hormiga?', W / 2, SAFE.y + 120, t, ev.wink, 99, { size: 72, maxW: 860, color: '#FFFFFF' });
    K.card(ctx, 'Te leo en los comentarios', W / 2, SAFE.y + 330, t, ev.wink + 0.4, 99, { size: 50, maxW: 720, rot: -0.02 });
    G.text(ctx, 'Clin clin, aprendí. · @plataconpatas', W / 2, 1470, { size: 40, fam: 'Inter', weight: 800, color: INK, align: 'center', alpha: clamp((t - ev.wink - 0.8) / 0.3), boil: 0 });
    G.confetti(ctx, t, ev.wink, { n: 90, seed: 5, spawn: 1.5 });
  }

  Studio.film({
    draw(ctx, t) {
      let shake = 0;
      for (const h of [ev.price, ev.mes, ev.year]) if (t >= h) shake = Math.max(shake, 16 * Math.exp(-(t - h) * 10));
      if (between(t, ev.year, ev.year + 1.2)) shake = Math.max(shake, 5);
      ctx.save();
      ctx.translate(U.noise1(t * 30, 1) * shake, U.noise1(t * 30, 2) * shake);
      if (t < ev.wink) {
        scene(ctx, t); overlay(ctx, t);
        const i0 = ev.wink - 0.4;
        if (t >= i0) { const r = lerp(1500, 0, ease.inCubic(clamp((t - i0) / 0.4))); ctx.fillStyle = INK; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(PX + r, 1150); ctx.arc(PX, 1150, r, 0, Math.PI * 2); ctx.fill('evenodd'); }
      } else sceneOutro(ctx, t);
      ctx.restore();
      let flash = 0;
      for (const h of [ev.price, ev.mes, ev.year, ev.tip, ev.wink]) if (t >= h) flash = Math.max(flash, 0.5 * Math.exp(-(t - h) * 14));
      if (flash > 0.01) { ctx.fillStyle = `rgba(255,252,240,${flash})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0.35, vignette: 0.2, grain: 0.04 },
    fadeOut: 0.6,
  });
})();
