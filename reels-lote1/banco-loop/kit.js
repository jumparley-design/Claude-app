// PANCHO KIT — shared characters, text helpers and the room for every Plata con Patas reel.
// Extracted from reel-sueldo-pancho/film.js. Load after the engine, before film.js: globalThis.KIT.
(function () {
  const U = globalThis.U, G = globalThis.G;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const FLOOR = 1430, DOORX = 900;
  const INK = '#2A2320';
  const PINK = '#F6A9BC', PINK_D = '#E07D98', PINK_DD = '#B9566F', SNOUT = '#F28DA8';
  const MONEY = '#A6DA9E', MONEY_D = '#5E9E5A';
  const RED = '#E5484D';
  // ---------- text helpers ----------
  function wrap(ctx, str, maxW, size, fam) {
    const words = str.split(' '), lines = [];
    let cur = '';
    for (const w of words) {
      const tryS = cur ? cur + ' ' + w : w;
      if (G.measure(ctx, tryS, size, fam, 400) > maxW && cur) { lines.push(cur); cur = w; } else cur = tryS;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function bigText(ctx, str, cx, y, t, t0, t1, { size = 72, fam = 'Bungee', color = '#FFFFFF', stroke = INK, strokeW = 14, maxW = 860, lh = 1.12, pop = true } = {}) {
    if (t < t0 || t > t1 + 0.2) return 0;
    const u = pop ? ease.outBack(clamp((t - t0) / 0.28), 2.4) : 1;
    const out = clamp((t - t1) / 0.2);
    const lines = wrap(ctx, str, maxW, size, fam);
    ctx.save();
    ctx.globalAlpha *= clamp((t - t0) * 8) * (1 - out);
    ctx.translate(cx, y);
    ctx.scale(0.6 + 0.4 * u, 0.6 + 0.4 * u);
    lines.forEach((l, i) => G.text(ctx, l, 0, i * size * lh, { size, fam, weight: 400, color, align: 'center', stroke, strokeW }));
    ctx.restore();
    return lines.length;
  }
  function card(ctx, str, cx, y, t, t0, t1, { size = 52, fam = 'Patrick Hand', maxW = 760, fill = '#FFFDF6', rot = 0, hi } = {}) {
    if (t < t0 || t > t1 + 0.2) return;
    const u = ease.outBack(clamp((t - t0) / 0.3), 2.2), out = clamp((t - t1) / 0.2);
    const lines = wrap(ctx, str, maxW, size, fam);
    const w = Math.max(...lines.map((l) => G.measure(ctx, l, size, fam, 400))) + 80, h = lines.length * size * 1.15 + 50;
    ctx.save();
    ctx.globalAlpha *= clamp((t - t0) * 6) * (1 - out);
    ctx.translate(cx, y + h / 2 - 30 * (1 - u));
    ctx.rotate(rot);
    ctx.scale(0.7 + 0.3 * u, 0.7 + 0.3 * u);
    G.tornPaper(ctx, -w / 2, -h / 2, w, h, { seed: Math.round(t0 * 10), fill });
    G.tape(ctx, -w / 2 + 20, -h / 2, 70, 26, -0.5, Math.round(t0 * 3));
    G.tape(ctx, w / 2 - 20, -h / 2, 70, 26, 0.5, Math.round(t0 * 7));
    lines.forEach((l, i) => G.text(ctx, l, 0, -h / 2 + 25 + size * 0.9 + i * size * 1.15, { size, fam, weight: 400, align: 'center', color: hi && l.includes(hi) ? RED : INK }));
    ctx.restore();
  }
  function bubble(ctx, str, x, y, tx, ty, t, t0, t1, size = 54) { G.bubble(ctx, str, x, y, tx, ty, t, t0, t1, { size }); }
  function stamp(ctx, str, x, y, t, t0, t1 = Infinity, { size = 90, color = RED, rot = -0.12 } = {}) {
    if (t < t0 || t > t1 + 0.2) return;
    const a = t - t0;
    const sc = a < 0.12 ? lerp(2.2, 1, ease.inQuad(a / 0.12)) : 1 + 0.06 * Math.exp(-(a - 0.12) * 10) * Math.sin((a - 0.12) * 40);
    const out = clamp((t - t1) / 0.2);
    ctx.save();
    ctx.globalAlpha *= clamp(a / 0.06) * (1 - out);
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    const w = G.measure(ctx, str, size, 'Bungee', 400) + 50, h = size * 1.35;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.lineWidth = 9; ctx.strokeStyle = color; ctx.strokeRect(-w / 2, -h / 2, w, h);
    G.text(ctx, str, 0, size * 0.36, { size, fam: 'Bungee', weight: 400, color, align: 'center', boil: 0.3 });
    ctx.restore();
  }

  // ---------- characters ----------
  function pancho(ctx, o) {
    let { x, y, s = 1.2, sx = 1, sy = 1, rot = 0, eyes = 'normal', mouth = 'smile', talk = 0, armL = 0.3, armR = 0.3, look = 0, lookY = 0, thin = 0, blush = 0.5, brows = null, tears = 0, glow = 0, t = 0 } = o;
    if (eyes === 'normal' && ((t + 0.7) % 3.3) < 0.11) eyes = 'closed'; // blink
    const br = Math.sin(t * 3.4) * 0.018; // breathing
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx * (1 - br * 0.6), s * sy * (1 + br));
    // shadow
    ctx.fillStyle = 'rgba(40,20,30,0.18)';
    ctx.beginPath(); ctx.ellipse(0, 4, 150, 16, 0, 0, Math.PI * 2); ctx.fill();
    if (glow > 0) {
      const g = ctx.createRadialGradient(0, -180, 40, 0, -180, 320);
      g.addColorStop(0, `rgba(255,220,120,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = g; ctx.fillRect(-340, -520, 680, 680);
    }
    const bw = 155 * (1 - 0.32 * thin);
    // back legs, tail
    G.rrect(ctx, -bw * 0.62 - 22, -70, 44, 70, 14, { fill: PINK_D, seed: 3, lw: 4 });
    G.rrect(ctx, bw * 0.62 - 22, -70, 44, 70, 14, { fill: PINK_D, seed: 4, lw: 4 });
    const tl = [];
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2.4 + t * 3; const r = 8 + i * 1.5; tl.push([-bw - 6 - i * 2.2 + Math.cos(a) * r * 0.6, -170 + Math.sin(a) * r * 0.6]); }
    G.line(ctx, tl, { color: PINK_DD, lw: 7, seed: 5, step: 8 });
    // ears (behind)
    G.poly(ctx, [[-bw * 0.72, -255], [-bw * 0.82, -350], [-bw * 0.28, -292]], { fill: PINK_D, seed: 6, lw: 4, step: 12 });
    G.poly(ctx, [[bw * 0.72, -255], [bw * 0.82, -350], [bw * 0.28, -292]], { fill: PINK_D, seed: 7, lw: 4, step: 12 });
    // body
    G.ellipse(ctx, 0, -180, bw, 135, { fill: PINK, seed: 8, lw: 5 });
    // belly highlight
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.ellipse(-bw * 0.35, -250, bw * 0.28, 32, -0.4, 0, Math.PI * 2); ctx.fill();
    // coin slot
    G.rrect(ctx, -40, -312, 80, 18, 9, { fill: '#7A3550', seed: 9, lw: 4 });
    // front legs
    G.rrect(ctx, -bw * 0.32 - 24, -60, 48, 62, 14, { fill: PINK, seed: 10, lw: 4 });
    G.rrect(ctx, bw * 0.32 - 24, -60, 48, 62, 14, { fill: PINK, seed: 11, lw: 4 });
    // arms
    const arm = (side, ang) => {
      const sx0 = side * bw * 0.88, sy0 = -170;
      const a = side > 0 ? -ang : Math.PI + ang;
      G.limb(ctx, [[sx0, sy0], [sx0 + Math.cos(a) * 62, sy0 + Math.sin(a) * 62]], { color: PINK, lw: 26, seed: 12 + side });
    };
    arm(-1, armL); arm(1, armR);
    // blush
    if (blush > 0) { ctx.fillStyle = `rgba(240,90,130,${0.35 * blush})`; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * bw * 0.6, -150, 26, 16, 0, 0, Math.PI * 2); ctx.fill(); } }
    // eyes
    const ex = 52, ey = -218;
    const eye = (side, kind) => {
      const cx = side * ex;
      if (kind === 'happy' || (kind === 'wink' && side > 0)) {
        G.line(ctx, [[cx - 20, ey + 6], [cx, ey - 12], [cx + 20, ey + 6]], { lw: 7, seed: 20 + side, step: 6 });
      } else if (kind === 'closed') {
        G.line(ctx, [[cx - 20, ey], [cx + 20, ey]], { lw: 7, seed: 22 + side, step: 8 });
      } else if (kind === 'cry') {
        G.line(ctx, [[cx - 20, ey - 6], [cx, ey + 8], [cx + 20, ey - 6]], { lw: 7, seed: 24 + side, step: 6 });
      } else {
        const big = kind === 'wide' ? 1.25 : 1;
        G.ellipse(ctx, cx, ey, 24 * big, 29 * big, { fill: '#FFFFFF', seed: 26 + side, lw: 4 });
        const pr = kind === 'wide' ? 9 : 13;
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(cx + look * 8, ey + 3 + lookY * 8, pr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(cx + look * 8 - 4, ey - 3 + lookY * 8, pr * 0.35, 0, Math.PI * 2); ctx.fill();
      }
    };
    eye(-1, eyes); eye(1, eyes);
    const bk = brows || (eyes === 'cry' || eyes === 'sad' ? 'worried' : null);
    if (bk === 'worried') { for (const s2 of [-1, 1]) G.line(ctx, [[s2 * (ex + 24), ey - 32], [s2 * (ex - 18), ey - 48]], { lw: 6, seed: 30 + s2, step: 8 }); }
    if (bk === 'angry') { for (const s2 of [-1, 1]) G.line(ctx, [[s2 * (ex + 24), ey - 48], [s2 * (ex - 18), ey - 34]], { lw: 6, seed: 32 + s2, step: 8 }); }
    // snout
    G.ellipse(ctx, 0, -158, 52, 36, { fill: SNOUT, seed: 34, lw: 4.5 });
    ctx.fillStyle = PINK_DD;
    for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * 17, -158, 8, 12, 0, 0, Math.PI * 2); ctx.fill(); }
    // mouth
    const my = -106;
    if (talk > 0.06) {
      const h = 8 + 34 * talk, mw = 24 + 10 * talk;
      const pts = [];
      for (let i = 0; i <= 16; i++) { const a = Math.PI * 2 * i / 16; pts.push([mw * Math.cos(a), my + 4 + h * 0.5 * Math.sin(a)]); }
      G.shape(ctx, pts, { fill: '#7A2E45', seed: 39, lw: 5 });
      ctx.fillStyle = '#F57E9B'; ctx.beginPath(); ctx.ellipse(0, my + 4 + h * 0.28, mw * 0.5, h * 0.18, 0, 0, Math.PI * 2); ctx.fill();
    }
    else if (mouth === 'smile') G.line(ctx, [[-26, my - 4], [0, my + 10], [26, my - 4]], { lw: 6, seed: 36, step: 6 });
    else if (mouth === 'sad') G.line(ctx, [[-24, my + 8], [0, my - 6], [24, my + 8]], { lw: 6, seed: 37, step: 6 });
    else if (mouth === 'o') G.ellipse(ctx, 0, my + 2, 12, 15, { fill: '#7A2E45', seed: 38, lw: 4 });
    else if (mouth === 'open' || mouth === 'grin') {
      const h = mouth === 'open' ? 30 : 20;
      ctx.save();
      const pts = [];
      for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pts.push([-34 * Math.cos(a), my - 6 + h * Math.sin(a)]); }
      G.shape(ctx, pts, { fill: '#7A2E45', seed: 39, lw: 5 });
      ctx.fillStyle = '#F57E9B';
      ctx.beginPath(); ctx.ellipse(0, my - 6 + h * 0.7, 16, h * 0.25, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // tears
    if (tears > 0) {
      for (const s2 of [-1, 1]) for (let k = 0; k < 4; k++) {
        const ph = (t * 2.2 + k / 4 + (s2 > 0 ? 0.13 : 0)) % 1;
        const tx = s2 * (ex + 14 + ph * 80), ty = ey + 10 + ph * ph * 120 - ph * 30;
        ctx.globalAlpha = tears * (1 - ph * 0.6);
        ctx.fillStyle = '#7CC8F2';
        ctx.beginPath(); ctx.ellipse(tx, ty, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  function sueldo(ctx, o) {
    const { x, y, s = 1.15, rem = 1, eyes = 'happy', mouth = 'grin', cape = 1, t = 0, alpha = 1, ghost = false, armL = 0.6, armR = 0.6, rot = 0, talk = 0, walk = null } = o;
    if (rem <= 0.001 && !ghost) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const NW = 300, NH = 160, top = -330;
    const w = NW * (ghost ? 1 : rem), x0 = -NW / 2, cx = x0 + w / 2;
    const fill = ghost ? '#EAF7EE' : MONEY;
    if (!ghost) {
      ctx.fillStyle = 'rgba(30,40,30,0.18)';
      ctx.beginPath(); ctx.ellipse(cx, 4, 90 * Math.max(0.5, rem), 12, 0, 0, Math.PI * 2); ctx.fill();
    }
    // cape
    if (cape > 0 && !ghost) {
      const wv = Math.sin(t * 9) * 18, wv2 = Math.sin(t * 9 + 1.3) * 22;
      G.poly(ctx, [[x0 + 18, top + 18], [x0 + w - 10, top + 18], [x0 + w + 40 + wv, top + 210], [cx + wv2, top + 250], [x0 - 70 + wv, top + 225]], { fill: RED, seed: 40, lw: 4, step: 16 });
    }
    // legs + arms
    if (!ghost) {
      for (const s2 of [-1, 1]) {
        const lx = cx + s2 * Math.min(40, w * 0.25);
        const sw = walk === null ? 0 : Math.sin(walk + (s2 > 0 ? Math.PI : 0));
        const fx2 = lx + sw * 26, fy2 = -10 - Math.max(0, sw) * 26;
        G.line(ctx, [[lx, top + NH - 4], [(lx + fx2) / 2, (top + NH + fy2) / 2], [fx2, fy2]], { lw: 8, seed: 41 + s2, step: 12 });
        G.ellipse(ctx, fx2 + s2 * 10, fy2 + 4, 22, 11, { fill: INK, seed: 43 + s2, lw: 2 });
      }
      const arm = (side, ang) => {
        const ax = side < 0 ? x0 : x0 + w, ay = top + NH * 0.55;
        const a = side > 0 ? -ang : Math.PI + ang;
        G.line(ctx, [[ax, ay], [ax + Math.cos(a) * 70, ay + Math.sin(a) * 70]], { lw: 8, seed: 45 + side, step: 10 });
        G.ellipse(ctx, ax + Math.cos(a) * 76, ay + Math.sin(a) * 76, 13, 13, { fill: '#FFFFFF', seed: 47 + side, lw: 4 });
      };
      arm(-1, armL); arm(1, armR);
    }
    // the note itself (ragged right edge when cut)
    const pts = [[x0, top], [x0 + w, top]];
    if (rem < 0.999 && !ghost) { for (let i = 1; i < 8; i++) pts.push([x0 + w + (i % 2 ? -12 : 4), top + NH * i / 8]); }
    pts.push([x0 + w, top + NH]);
    if (ghost) { for (let i = 1; i < 8; i++) pts.push([x0 + w - NW * i / 8, top + NH + (i % 2 ? 34 : 6) + Math.sin(t * 6 + i) * 6]); }
    pts.push([x0, top + NH]);
    G.poly(ctx, pts, { fill, seed: 50, lw: 5, step: 18 });
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, top, w, NH); ctx.clip();
    ctx.strokeStyle = ghost ? 'rgba(94,158,90,0.4)' : MONEY_D; ctx.lineWidth = 4;
    ctx.strokeRect(x0 + 14, top + 14, NW - 28, NH - 28);
    G.text(ctx, '$', x0 + 36, top + 54, { size: 36, fam: 'Bungee', weight: 400, color: MONEY_D, align: 'center', boil: 0.3 });
    G.text(ctx, '$', x0 + NW - 36, top + NH - 24, { size: 36, fam: 'Bungee', weight: 400, color: MONEY_D, align: 'center', boil: 0.3 });
    ctx.restore();
    // face
    const fs = clamp(0.45 + rem * 0.7, 0.55, 1);
    const fx = ghost ? 0 : cx, fy = top + NH * 0.48;
    ctx.save(); ctx.translate(fx, fy); ctx.scale(fs, fs);
    for (const s2 of [-1, 1]) {
      const ex = s2 * 38;
      if (eyes === 'happy') G.line(ctx, [[ex - 16, 4], [ex, -10], [ex + 16, 4]], { lw: 7, seed: 52 + s2, step: 6 });
      else if (eyes === 'sad') { G.ellipse(ctx, ex, 0, 10, 13, { fill: INK, seed: 54 + s2, lw: 0 }); G.line(ctx, [[ex + s2 * 18, -16], [ex - s2 * 14, -26]], { lw: 5, seed: 56 + s2, step: 8 }); }
      else { const r = eyes === 'wide' ? 20 : 15; G.ellipse(ctx, ex, 0, r, r * 1.15, { fill: '#FFFFFF', seed: 58 + s2, lw: 4 }); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex, 2, eyes === 'wide' ? 6 : 8, 0, Math.PI * 2); ctx.fill(); }
    }
    if (talk > 0.06) G.ellipse(ctx, 0, 34, 16 + 6 * talk, 6 + 20 * talk, { fill: '#7A2E45', seed: 64, lw: 4 });
    else if (mouth === 'grin') { const p = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; p.push([-26 * Math.cos(a), 26 + 18 * Math.sin(a)]); } G.shape(ctx, p, { fill: '#7A2E45', seed: 60, lw: 4 }); }
    else if (mouth === 'o') G.ellipse(ctx, 0, 34, 11, 14, { fill: '#7A2E45', seed: 61, lw: 4 });
    else if (mouth === 'sad') G.line(ctx, [[-20, 40], [0, 30], [20, 40]], { lw: 6, seed: 62, step: 6 });
    else G.line(ctx, [[-22, 30], [0, 42], [22, 30]], { lw: 6, seed: 63, step: 6 });
    ctx.restore();
    ctx.restore();
  }

  function scissors(ctx, x, y, open, rot, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    for (const sgn of [-1, 1]) {
      const a = sgn * open * 0.5;
      ctx.save(); ctx.rotate(a);
      G.poly(ctx, [[0, -5], [-95, -2], [0, 7]], { fill: '#D7DCE2', seed: 70 + sgn, lw: 3.5, step: 10 });
      G.ellipse(ctx, 34, sgn * 14, 17, 12, { fill: sgn > 0 ? '#3D7AD8' : '#3D7AD8', seed: 72 + sgn, lw: 4 });
      ctx.restore();
    }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function house(ctx, o) {
    const { x, y, s = 1, t = 0, snip = 0, eyes = 'angry', talk = 0 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,20,20,0.18)'; ctx.beginPath(); ctx.ellipse(0, 4, 110, 14, 0, 0, Math.PI * 2); ctx.fill();
    for (const s2 of [-1, 1]) { G.line(ctx, [[s2 * 45, -40], [s2 * 45, -8]], { lw: 9, seed: 80 + s2 }); G.ellipse(ctx, s2 * 52, -6, 24, 11, { fill: INK, seed: 82 + s2, lw: 2 }); }
    G.rrect(ctx, -105, -240, 210, 200, 10, { fill: '#F3D9A4', seed: 84, lw: 5 });
    G.poly(ctx, [[-135, -230], [0, -350], [135, -230]], { fill: '#C4553D', seed: 85, lw: 5, step: 18 });
    G.rrect(ctx, -26, -120, 52, 80, 6, { fill: '#8A5A3B', seed: 86, lw: 4 });
    // grumpy face
    for (const s2 of [-1, 1]) {
      G.ellipse(ctx, s2 * 45, -180, 18, 18, { fill: '#FFFFFF', seed: 87 + s2, lw: 4 });
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(s2 * 45 - 6, -176, 8, 0, Math.PI * 2); ctx.fill();
      G.line(ctx, [[s2 * 70, -212], [s2 * 22, -196]], { lw: 8, seed: 89 + s2, step: 8 });
    }
    if (talk > 0.06) G.ellipse(ctx, 0, -140, 22, 4 + 18 * talk, { fill: '#7A2E45', seed: 93, lw: 4 });
    else G.line(ctx, [[-24, -142], [24, -142]], { lw: 6, seed: 91, step: 8 });
    // arm with the scissors, reaching left toward El Sueldo
    const hx = -170, hy = -150;
    G.line(ctx, [[-105, -140], [hx + 30, hy]], { lw: 9, seed: 92 });
    scissors(ctx, hx + 20, hy, 0.9 * (1 - snip), 0, 1.1);
    ctx.restore();
  }

  function envelope(ctx, o) {
    const { x, y, s = 1, label, color, t = 0, snip = 0, i = 0, talk = 0 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,20,20,0.16)'; ctx.beginPath(); ctx.ellipse(0, 4, 70, 10, 0, 0, Math.PI * 2); ctx.fill();
    for (const s2 of [-1, 1]) G.line(ctx, [[s2 * 28, -36], [s2 * 30, -4]], { lw: 7, seed: 100 + i * 3 + s2 });
    G.rrect(ctx, -80, -150, 160, 112, 8, { fill: color, seed: 102 + i, lw: 4.5 });
    G.line(ctx, [[-78, -148], [0, -96], [78, -148]], { lw: 4, seed: 104 + i, step: 10 });
    G.text(ctx, label, 0, -54, { size: 30, fam: 'Bungee', weight: 400, align: 'center', boil: 0.3 });
    for (const s2 of [-1, 1]) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(s2 * 22, -118, 7, 0, Math.PI * 2); ctx.fill(); }
    if (talk > 0.06) G.ellipse(ctx, 0, -98, 10, 3 + 12 * talk, { fill: '#7A2E45', seed: 107 + i, lw: 3 });
    else G.line(ctx, [[-14, -102], [0, -94], [14, -102]], { lw: 4, seed: 106 + i, step: 5 });
    // a tiny pair of scissors in hand
    G.line(ctx, [[-80, -90], [-112, -100]], { lw: 6, seed: 108 + i });
    scissors(ctx, -122, -100, 0.9 * (1 - snip), 0, 0.55);
    ctx.restore();
  }

  function ant(ctx, o) {
    const { x, y, s = 1, dir = 1, t = 0, item, carry = false, i = 0 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    const ph = t * 14 + i;
    for (let k = -1; k <= 1; k++) {
      const sw = Math.sin(ph + k * 2) * 8;
      G.line(ctx, [[k * 14, -22], [k * 18 + sw, -2]], { lw: 4, seed: 120 + k, step: 6 });
    }
    G.ellipse(ctx, -24, -26, 18, 14, { fill: INK, seed: 123, lw: 2 });
    G.ellipse(ctx, 0, -28, 12, 10, { fill: INK, seed: 124, lw: 2 });
    G.ellipse(ctx, 22, -32, 13, 12, { fill: INK, seed: 125, lw: 2 });
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(27, -35, 4, 0, Math.PI * 2); ctx.fill();
    G.line(ctx, [[28, -42], [40, -62]], { lw: 3, seed: 126, step: 6 });
    G.line(ctx, [[24, -42], [30, -64]], { lw: 3, seed: 127, step: 6 });
    // what it carries, held overhead
    ctx.save(); ctx.translate(-2, -58);
    const it = carry ? 'coin' : item;
    if (it === 'coffee') { G.rrect(ctx, -14, -26, 28, 30, 4, { fill: '#FFFFFF', seed: 128, lw: 3 }); G.rrect(ctx, -16, -30, 32, 8, 3, { fill: '#8A5A3B', seed: 129, lw: 3 }); }
    else if (it === 'bag') G.rrect(ctx, -18, -30, 36, 32, 4, { fill: '#E0A458', seed: 130, lw: 3 });
    else if (it === 'phone') G.rrect(ctx, -11, -34, 22, 36, 5, { fill: '#5B5F97', seed: 131, lw: 3 });
    else { G.ellipse(ctx, 0, -14, 17, 17, { fill: '#F2C14B', seed: 132, lw: 3 }); G.text(ctx, '$', 0, -6, { size: 20, fam: 'Bungee', weight: 400, align: 'center', color: '#9A6A10', boil: 0 }); }
    ctx.restore();
    ctx.restore();
  }

  // ---------- the room ----------
  function room(ctx, t, { night = 0, doorOpen = 0 } = {}) {
    ctx.fillStyle = '#FCE8CF'; ctx.fillRect(0, 0, W, FLOOR);
    // wallpaper stripes
    ctx.fillStyle = 'rgba(232,170,140,0.18)';
    for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 40, FLOOR);
    // skirting + floor
    ctx.fillStyle = '#C98F5E'; ctx.fillRect(0, FLOOR - 10, W, H - FLOOR + 10);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let x = -40; x < W; x += 160) ctx.fillRect(x + ((Math.floor(x / 160)) % 2) * 40, FLOOR + 60, 4, 140);
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    for (let y = FLOOR + 50; y < H; y += 70) ctx.fillRect(0, y, W, 4);
    G.rrect(ctx, -20, FLOOR - 26, W + 40, 26, 0, { fill: '#F1D3AE', seed: 140, lw: 4 });
    // picture frame
    G.rrect(ctx, 380, 760, 220, 160, 6, { fill: '#FFFFFF', seed: 141, lw: 5 });
    G.text(ctx, 'Hogar', 490, 830, { size: 42, align: 'center', color: '#C4553D' });
    G.text(ctx, 'dulce hogar', 490, 880, { size: 36, align: 'center', color: '#C4553D' });
    // door frame (right)
    G.rrect(ctx, DOORX - 135, 900, 290, FLOOR - 900, 8, { fill: '#3B2A22', seed: 142, lw: 5 });
    if (doorOpen > 0) {
      const g = ctx.createLinearGradient(0, 900, 0, FLOOR);
      g.addColorStop(0, '#FFF6D0'); g.addColorStop(1, '#FFD98A');
      ctx.fillStyle = g; ctx.fillRect(DOORX - 120, 915, 260, FLOOR - 915 - 26);
    }
    // the door leaf: hinged on the right, swings open toward the viewer
    const dw = 260 * (1 - 0.82 * doorOpen);
    G.rrect(ctx, DOORX + 140 - dw, 915, dw, FLOOR - 915 - 26, 6, { fill: '#9C6B46', seed: 143, lw: 5 });
    if (dw > 60) { ctx.fillStyle = '#F2C14B'; ctx.beginPath(); ctx.arc(DOORX + 140 - dw + 30, 1190, 12, 0, Math.PI * 2); ctx.fill(); }
    if (night > 0) { ctx.fillStyle = `rgba(30,40,90,${0.45 * night})`; ctx.fillRect(0, 0, W, H); }
  }

  globalThis.KIT = { INK, PINK, PINK_D, PINK_DD, SNOUT, MONEY, MONEY_D, RED, FLOOR, DOORX, wrap, bigText, card, bubble, stamp, pancho, sueldo, scissors, house, envelope, ant, room };
})();
