// THE FILM — Plata con Patas: "Red flags de Visa-lentina". Every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.KIT, BB = globalThis.BABBLE;
  const { BEAT, ev, T, clock } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const { INK, RED, FLOOR } = K;
  const GOLD = '#F7C948';
  const PX = 250, VX = 830, DX = 640;

  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));
  const between = (t, a, b) => t >= a && t < b;
  const talk = (who, t) => BB.mouth(S.lines, who, t);
  const line = (id) => S.lines.find((l) => l.id === id);
  const say = (ctx, id, x, y, tx, ty, t, size = 54) => { const l = line(id); K.bubble(ctx, l.text, x, y, tx, ty, t, l.t - 0.05, l.end + 0.3, size); };
  const land = (t) => Math.max(0, 1 - clock.phase(t) * 5);
  const punch = (t, hits, amt = 0.07) => hits.reduce((z, h) => z + (t >= h ? amt * Math.exp(-(t - h) * 7) : 0), 0);

  function visa(ctx, o) {
    const { x, y, s = 1, t = 0, talk: tk = 0, rot = 0, sad = false } = o;
    ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 10); ctx.rotate(rot + Math.sin(t * 2) * 0.05); ctx.scale(s, s);
    G.rrect(ctx, -150, -95, 300, 190, 26, { fill: '#B07CE8', seed: 180, lw: 5 });
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-140, 30, 280, 26);
    G.rrect(ctx, -120, -60, 56, 42, 8, { fill: GOLD, seed: 181, lw: 3 });
    for (const s2 of [-1, 1]) {
      const ex = 30 + s2 * 44;
      G.ellipse(ctx, ex, -30, 17, 20, { fill: '#FFFFFF', seed: 182 + s2, lw: 4 });
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex - 4, -26 + (sad ? 4 : 0), 8, 0, Math.PI * 2); ctx.fill();
      for (let k = 0; k < 3; k++) G.line(ctx, [[ex - 14 + k * 12, -48], [ex - 18 + k * 14, -64]], { lw: 4, seed: 184 + k + s2, step: 6 });
      if (sad) G.line(ctx, [[ex + s2 * 20, -58], [ex - s2 * 14, -70]], { lw: 5, seed: 192 + s2, step: 6 });
    }
    if (tk > 0.06) G.ellipse(ctx, 30, 20, 18, 5 + 14 * tk, { fill: '#E0336A', seed: 188, lw: 4 });
    else if (sad) G.line(ctx, [[10, 26], [30, 16], [50, 26]], { lw: 6, color: '#E0336A', seed: 191, step: 6 });
    else { G.ellipse(ctx, 30, 18, 22, 10, { fill: '#E0336A', seed: 189, lw: 4 }); G.line(ctx, [[10, 18], [50, 18]], { lw: 3, seed: 190, step: 6 }); }
    ctx.restore();
  }

  // La Deuda: a purple-grey blob that grows every month
  function deuda(ctx, o) {
    const { x, y, s = 1, t = 0, talk: tk = 0, chew = 0 } = o;
    if (s <= 0.02) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + Math.PI * i / 24, r = 160 + 10 * Math.sin(t * 5 + i * 1.7);
      pts.push([Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.25]);
    }
    ctx.fillStyle = 'rgba(30,20,40,0.2)'; ctx.beginPath(); ctx.ellipse(0, 4, 170, 18, 0, 0, Math.PI * 2); ctx.fill();
    G.shape(ctx, pts, { fill: '#8A7CA8', seed: 300, lw: 6 });
    for (const s2 of [-1, 1]) {
      G.ellipse(ctx, s2 * 50, -120, 24, 26, { fill: '#FFF7C2', seed: 302 + s2, lw: 4 });
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(s2 * 50 - 22 * (s2 > 0 ? 1 : 0) + 6, -116, 10, 0, Math.PI * 2); ctx.fill();
      G.line(ctx, [[s2 * 82, -160], [s2 * 26, -146]], { lw: 8, seed: 304 + s2, step: 8 });
    }
    const op = Math.max(tk, chew);
    const mh = 14 + 50 * op;
    G.ellipse(ctx, 0, -56, 56, mh / 2 + 4, { fill: '#3B1F33', seed: 306, lw: 5 });
    for (let k = -2; k <= 2; k++) G.poly(ctx, [[k * 20 - 8, -56 - mh / 2], [k * 20 + 8, -56 - mh / 2], [k * 20, -56 - mh / 2 + 14]], { fill: '#FFFFFF', seed: 307 + k, lw: 2, step: 8 });
    G.text(ctx, 'DEUDA', 0, -2 - 14, { size: 46, fam: 'Bungee', weight: 400, color: '#FFFFFF', align: 'center', stroke: INK, strokeW: 8 });
    ctx.restore();
  }

  function flag(ctx, x, y, t, t0) {
    if (t < t0) return;
    const u = ease.outBack(clamp((t - t0) / 0.3), 2.5);
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.rotate(Math.sin(t * 6) * 0.06);
    G.line(ctx, [[0, 60], [0, -70]], { lw: 8, seed: 320 });
    const wv = Math.sin(t * 9) * 8;
    G.poly(ctx, [[0, -70], [90, -56 + wv], [80, -20 + wv], [0, -14]], { fill: RED, seed: 321, lw: 5, step: 12 });
    ctx.restore();
  }

  const coinsBefore = (t) => ev.coins.filter((c) => t >= c + 0.1).length;
  function deudaScale(t) {
    if (t < ev.deuda) return 0;
    let s = 0.7 * ease.outBack(clamp((t - ev.deuda) / 0.35), 2);
    s += ev.coins.reduce((a, c) => a + 0.09 * ease.outBack(clamp((t - c - 0.1) / 0.25), 3), 0);
    if (t >= ev.bag) s *= lerp(1, 0.28, ease.outBack(clamp((t - ev.bag) / 0.35), 2));
    return s;
  }

  function stage(ctx, t) {
    const toxic = between(t, ev.toxic, ev.total), lesson = t >= ev.total;
    // background: the date (pink), toxic (grey), lesson (mint)
    ctx.fillStyle = toxic ? '#5B5470' : lesson ? '#CFEFE0' : '#FFD6E2'; ctx.fillRect(0, 0, W, FLOOR);
    ctx.fillStyle = toxic ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.35)';
    for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 40, FLOOR);
    ctx.fillStyle = toxic ? '#3E3850' : '#C98F5E'; ctx.fillRect(0, FLOOR - 10, W, H - FLOOR + 10);
    G.rrect(ctx, -20, FLOOR - 26, W + 40, 26, 0, { fill: toxic ? '#6E6787' : '#F1D3AE', seed: 140, lw: 4 });
    if (t < ev.deuda) for (let i = 0; i < 7; i++) { // floating hearts on the date
      const ph = (t * 0.35 + i / 7) % 1, hx = 120 + (i * 151) % 860, hy = 1350 - ph * 900;
      ctx.save(); ctx.globalAlpha = 0.7 * Math.sin(Math.PI * ph); ctx.translate(hx, hy); ctx.scale(1.4, 1.4);
      ctx.fillStyle = '#FF7FA8'; ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-26, -6, -12, -26, 0, -12); ctx.bezierCurveTo(12, -26, 26, -6, 0, 12); ctx.fill(); ctx.restore();
    }
    const z = 1 + punch(t, [...ev.flags, ev.toxic, ev.total, ev.bag, ev.nope]) + (toxic ? 0.12 * ease.outCubic(clamp((t - ev.toxic) / 1.5)) : 0);
    const pv = toxic ? PX + 80 : W / 2;
    ctx.save(); ctx.translate(pv, 1150); ctx.scale(z, z); ctx.translate(-pv, -1150);
    // La Deuda + coins flying in
    const ds = deudaScale(t);
    const chew = ev.coins.reduce((a, c) => Math.max(a, between(t, c, c + 0.4) ? Math.abs(Math.sin((t - c) * 22)) : 0), 0);
    deuda(ctx, { x: DX, y: FLOOR + 10, s: ds, t, talk: talk('deuda', t), chew });
    if (between(t, ev.deuda + 0.2, ev.toxic)) G.text(ctx, 'MES ' + Math.max(1, coinsBefore(t)), DX, FLOOR - 470 * ds - 40, { size: 44, fam: 'Bungee', weight: 400, color: INK, align: 'center', stroke: '#FFFFFF', strokeW: 9 });
    for (const c of ev.coins) if (between(t, c - 0.3, c + 0.1)) {
      const u = (t - (c - 0.3)) / 0.4;
      const cx = lerp(PX + 100, DX, u), cy = lerp(FLOOR - 260, FLOOR - 70 * ds - 60, u) - Math.sin(Math.PI * u) * 220;
      G.ellipse(ctx, cx, cy, 26, 26, { fill: GOLD, seed: 330, lw: 4 });
      G.text(ctx, '$', cx, cy + 10, { size: 28, fam: 'Bungee', weight: 400, align: 'center', color: '#9A6A10', boil: 0 });
    }
    // the big bag of payment
    if (between(t, ev.bag - 0.35, ev.bag + 0.6)) {
      const u = clamp((t - (ev.bag - 0.35)) / 0.35);
      const by = lerp(-200, FLOOR - 120, ease.inQuad(u));
      ctx.save(); ctx.globalAlpha = 1 - clamp((t - ev.bag - 0.3) / 0.3);
      G.ellipse(ctx, DX, by, 120, 110, { fill: '#C9A06A', seed: 340, lw: 6 });
      G.rrect(ctx, DX - 50, by - 130, 100, 40, 10, { fill: '#A57B45', seed: 341, lw: 5 });
      G.text(ctx, 'PAGO', DX, by + 4, { size: 44, fam: 'Bungee', weight: 400, color: '#FFFFFF', align: 'center', stroke: INK, strokeW: 8 });
      G.text(ctx, 'TOTAL', DX, by + 50, { size: 40, fam: 'Bungee', weight: 400, color: '#FFFFFF', align: 'center', stroke: INK, strokeW: 8 });
      ctx.restore();
    }
    // Visa-lentina floats; leaves after "hoy no"
    const vOut = ease.inCubic(clamp((t - T(6, 2)) / 0.5));
    if (vOut < 1) visa(ctx, { x: VX + vOut * 600, y: 820 - vOut * 300, s: 0.95, t, talk: talk('visa', t), rot: -0.1 + vOut, sad: t >= ev.bag });
    // Pancho
    const happy = t < ev.flags[1];
    const k = land(t) * 0.5;
    K.pancho(ctx, {
      x: PX, y: FLOOR - (happy && t > 0.3 ? Math.abs(hop(t, 22)) : 0), s: 1.0, sy: 1 - 0.07 * k, sx: 1 + 0.05 * k, t,
      eyes: toxic ? 'cry' : happy ? 'happy' : lesson ? (t >= ev.nope ? 'happy' : 'normal') : 'wide', mouth: toxic ? 'sad' : happy || lesson ? 'grin' : 'o',
      tears: toxic ? 1 : 0, look: 1, armL: lesson ? 1.4 : 0.3, armR: t >= ev.nope && t < T(6, 2) ? 1.9 : lesson ? 1.2 : happy ? 1.1 : 0.9,
      blush: happy ? 1.4 : 0.3, brows: lesson ? (t >= ev.nope ? 'angry' : null) : happy ? null : 'worried', talk: talk('pancho', t),
    });
    if (between(t, ev.bag, ev.bag + 0.8)) for (let i = 0; i < 8; i++) { // poof
      const a = i / 8 * Math.PI * 2, r = 60 + (t - ev.bag) * 320;
      ctx.save(); ctx.globalAlpha = 1 - (t - ev.bag) / 0.8; G.ellipse(ctx, DX + Math.cos(a) * r, FLOOR - 120 + Math.sin(a) * r * 0.6, 34, 30, { fill: '#FFFFFF', seed: 350 + i, lw: 3 }); ctx.restore();
    }
    ctx.restore();
    if (toxic) { const g = ctx.createRadialGradient(PX, 1150, 200, PX, 1150, 1100); g.addColorStop(0, 'rgba(10,10,40,0)'); g.addColorStop(1, 'rgba(10,10,40,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  }

  const FLAGS = [
    'Te dice: "paga solo el mínimo"',
    'Pagas cada mes... y la deuda casi no baja',
    'Casi todo tu pago se va en intereses',
  ];
  function overlay(ctx, t) {
    K.bigText(ctx, 'Red flags de Visa-lentina', W / 2, SAFE.y + 90, t, -0.2, ev.flags[0] - 0.05, { size: 80, maxW: 820, color: '#FF8FB0', pop: false });
    FLAGS.forEach((f, i) => {
      const t0 = ev.flags[i], t1 = i < 2 ? ev.flags[i + 1] - 0.05 : ev.toxic - 0.05;
      if (!between(t, t0, t1 + 0.2)) return;
      K.stamp(ctx, 'RED FLAG ' + (i + 1), W / 2 + 40, SAFE.y + 90, t, t0, t1, { size: 64, rot: -0.04 });
      flag(ctx, W / 2 - 300, SAFE.y + 100, t, t0);
      K.card(ctx, f, W / 2, SAFE.y + 190, t, t0 + 0.12, t1, { size: 50, maxW: 760, rot: i % 2 ? 0.02 : -0.02, hi: i === 2 ? 'intereses' : i === 0 ? 'mínimo' : undefined });
    });
    say(ctx, 'minimo', 700, 540, VX - 40, 740, t, 52);
    say(ctx, 'bonita', 300, 800, PX + 40, FLOOR - 380, t, 56);
    say(ctx, 'aqui', 420, 660, DX, FLOOR - 220, t, 50);
    say(ctx, 'nam', 420, 660, DX, FLOOR - 220, t, 50);
    K.bigText(ctx, '¡Esto es TÓXICO!', W / 2, 560, t, ev.toxic + 0.05, ev.total - 0.05, { size: 92, color: '#FF8FB0' });
    if (t >= ev.total) {
      K.stamp(ctx, 'PAGA EL TOTAL', W / 2, SAFE.y + 90, t, ev.total, ev.wink, { size: 70, color: '#2F7D3A', rot: -0.04 });
      K.card(ctx, 'Y si no puedes, paga lo más que puedas. Nunca solo el mínimo.', W / 2, SAFE.y + 190, t, ev.total + 0.4, ev.nope - 0.05, { size: 46, maxW: 760, rot: 0.02, hi: 'Nunca solo el mínimo.' });
      K.card(ctx, 'Antes de pasarla: ¿la puedo pagar completa a fin de mes?', W / 2, SAFE.y + 190, t, ev.nope, ev.wink, { size: 46, maxW: 760, rot: -0.02 });
      G.text(ctx, 'Educación financiera, no asesoría.', W / 2, 1530, { size: 30, fam: 'Inter', weight: 700, color: '#3B5B4C', align: 'center', boil: 0 });
    }
    say(ctx, 'dejando', 720, 600, VX - 20, 740, t, 52);
    say(ctx, 'hoyno', 330, 820, PX + 40, FLOOR - 380, t, 56);
  }

  function sceneOutro(ctx, t) {
    ctx.fillStyle = '#FFE08A'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, 1160); ctx.rotate((t - ev.wink) * 0.3);
    for (let i = 0; i < 20; i++) { ctx.fillStyle = i % 2 ? '#FFD15C' : '#FFC03D'; const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 1800, Math.sin(a0) * 1800); ctx.lineTo(Math.cos(a1) * 1800, Math.sin(a1) * 1800); ctx.fill(); }
    ctx.restore();
    const k = t - ev.wink, s = 1.15 * (0.6 + 0.4 * ease.outBack(clamp(k / 0.4), 2.5)), sq = land(t) * 0.5;
    K.pancho(ctx, { x: W / 2, y: 1400 - hop(t, 16), s, sy: 1 - 0.08 * sq, sx: 1 + 0.06 * sq, eyes: k < 0.25 ? 'happy' : 'wink', mouth: 'grin', armR: 1.7 + hop(t, 0.2), armL: 0.5 + hop(t, 0.3), blush: 1, t, glow: 0.6, talk: talk('pancho', t) });
    K.bigText(ctx, 'Clin clin, aprendí.', W / 2, SAFE.y + 130, t, ev.wink, 99, { size: 78 });
    K.card(ctx, 'Etiqueta a alguien que necesita dejar a su Visa-lentina', W / 2, SAFE.y + 250, t, ev.wink + 0.5, 99, { size: 44, maxW: 720, rot: -0.02 });
    G.text(ctx, '@plataconpatas', W / 2, 1470, { size: 54, fam: 'Inter', weight: 800, color: INK, align: 'center', alpha: clamp((t - ev.wink - 0.8) / 0.3), boil: 0 });
    G.confetti(ctx, t, ev.wink, { n: 90, seed: 5, spawn: 1.5 });
  }

  Studio.film({
    draw(ctx, t) {
      let shake = 0;
      for (const h of [...ev.flags, ev.toxic, ev.total, ev.bag]) if (t >= h) shake = Math.max(shake, 14 * Math.exp(-(t - h) * 10));
      ctx.save();
      ctx.translate(U.noise1(t * 30, 1) * shake, U.noise1(t * 30, 2) * shake);
      if (t < ev.wink) {
        stage(ctx, t); overlay(ctx, t);
        const i0 = ev.wink - 0.4;
        if (t >= i0) { const r = lerp(1500, 0, ease.inCubic(clamp((t - i0) / 0.4))); ctx.fillStyle = INK; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(PX + r, 1100); ctx.arc(PX, 1100, r, 0, Math.PI * 2); ctx.fill('evenodd'); }
      } else sceneOutro(ctx, t);
      ctx.restore();
      let flash = 0;
      for (const h of [...ev.flags, ev.toxic, ev.total, ev.bag, ev.wink]) if (t >= h) flash = Math.max(flash, 0.5 * Math.exp(-(t - h) * 14));
      if (flash > 0.01) { ctx.fillStyle = `rgba(255,252,240,${flash})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0.35, vignette: 0.2, grain: 0.04 },
    fadeOut: 0.6,
  });
})();
