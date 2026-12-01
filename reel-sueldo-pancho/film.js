// THE FILM — Plata con Patas, cap. 1: "El Sueldo llega a casa". Every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { BEAT, ev, T, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const FLOOR = 1430;
  const PX = 280; // Pancho's spot
  const SX = 690; // El Sueldo's spot
  const DOORX = 900;

  const INK = '#2A2320';
  const PINK = '#F6A9BC', PINK_D = '#E07D98', PINK_DD = '#B9566F', SNOUT = '#F28DA8';
  const MONEY = '#A6DA9E', MONEY_D = '#5E9E5A';
  const RED = '#E5484D';

  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));
  const between = (t, a, b) => t >= a && t < b;
  const inn = (t, t0, d = 0.3) => ease.outBack(clamp((t - t0) / d), 2);
  // voices: out/vo.json (voices.js) gives each line's real start, end and mouth envelope
  let VO = { lines: [] };
  const line = (id) => VO.lines.find((l) => l.id === id) || { t: 0, end: 0, mouth: [], text: '' };
  function talk(who, t) {
    for (const l of VO.lines) if (l.who === who && t >= l.t && t < l.end) return l.mouth[Math.floor((t - l.t) * S.FPS)] || 0;
    return 0;
  }
  // landing squash on every beat (1 right on the beat)
  const land = (t) => Math.max(0, 1 - clock.phase(t) * 5);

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

  // ---------- HUD: the day + what's left of the salary ----------
  function remAt(t) {
    if (t >= ev.coin) return 0.9;
    if (t >= ev.rewind) return 1;
    if (t >= ev.day5) return 0;
    let v = 1;
    for (let i = 1; i < S.remain.length; i++) {
      const [t0, r] = S.remain[i], prev = S.remain[i - 1][1];
      if (t >= t0) v = lerp(prev, r, ease.outCubic(clamp((t - t0) / 0.25)));
    }
    return v;
  }
  function hud(ctx, t, day) {
    const y = SAFE.y + 30;
    G.rrect(ctx, SAFE.x, y, SAFE.w, 120, 22, { fill: '#FFFDF6', seed: 150, lw: 5 });
    const flipT = [ev.bell1, ev.bell2, ev.antsIn].filter((b) => t >= b).pop();
    const fu = flipT === undefined ? 1 : clamp((t - flipT) / 0.3);
    ctx.save(); ctx.translate(SAFE.x + 30, y + 62); ctx.scale(1, fu < 1 ? Math.abs(Math.cos(Math.PI * fu)) : 1);
    G.text(ctx, fu < 0.5 ? dayAt(flipT - 0.01) : day, 0, 18, { size: 50, fam: 'Bungee', weight: 400, color: INK, boil: 0.2 });
    ctx.restore();
    if (fu < 1) { ctx.save(); ctx.globalAlpha = 1 - fu; G.text(ctx, '+1 día', SAFE.x + 150, y - 10 - 30 * fu, { size: 40, color: '#C4553D' }); ctx.restore(); }
    const bx = SAFE.x + 330, bw = SAFE.w - 360, by = y + 52;
    const r = remAt(t);
    G.text(ctx, 'SUELDO', bx, y + 38, { size: 26, fam: 'Inter', weight: 800, color: '#6B5E57', boil: 0 });
    G.text(ctx, Math.round(r * 100) + '%', bx + bw, y + 38, { size: 30, fam: 'Inter', weight: 800, color: r < 0.3 ? RED : '#2F7D3A', align: 'right', boil: 0 });
    ctx.fillStyle = '#EFE4D6'; ctx.fillRect(bx, by, bw, 40);
    ctx.fillStyle = r < 0.3 ? RED : r < 0.6 ? '#F2A33B' : '#5CB85C'; ctx.fillRect(bx, by, bw * r, 40);
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(bx, by, bw, 40);
  }
  const dayAt = (t) => t < ev.bell1 ? 'DÍA 1' : t < ev.bell2 ? 'DÍA 2' : t < ev.antsIn ? 'DÍA 3' : t < ev.day5 ? 'DÍA 4' : 'DÍA 5';

  // ---------- scenes ----------
  function sceneHook(ctx, t) {
    ctx.fillStyle = '#FFF3DC'; ctx.fillRect(0, 0, W, H);
    const top = 470, bot = 1440;
    // left: day 1
    G.rrect(ctx, 40, top, 490, bot - top, 26, { fill: '#FFE08A', seed: 160, lw: 6 });
    // right: day 5
    G.rrect(ctx, 550, top, 490, bot - top, 26, { fill: '#AEB9CC', seed: 161, lw: 6 });
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + t * 1.5;
      G.star(ctx, 285 + Math.cos(a) * 200, 960 + Math.sin(a) * 260, 18, { fill: '#FFFFFF', seed: 162 + i });
    }
    pancho(ctx, { x: 285, y: 1340, s: 0.95, eyes: 'happy', mouth: 'grin', talk: talk('pancho', t), armL: 1.1 + hop(t, 0.3), armR: 1.1 + hop(t, 0.3), blush: 1, t });
    pancho(ctx, { x: 795, y: 1340, s: 0.95, sx: 0.8, thin: 1, eyes: 'sad', mouth: 'sad', armL: -0.6, armR: -0.6, blush: 0, t });
    // a fly circling the empty pig
    const fa = t * 6;
    const fx = 795 + Math.cos(fa) * 120, fy = 900 + Math.sin(fa * 1.3) * 50;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(fx - 6, fy - 10, 8, 5, -0.5, 0, Math.PI * 2); ctx.ellipse(fx + 6, fy - 10, 8, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    G.text(ctx, 'DÍA 1', 285, top + 100, { size: 70, fam: 'Bungee', weight: 400, color: INK, align: 'center' });
    G.text(ctx, 'DÍA 5', 795, top + 100, { size: 70, fam: 'Bungee', weight: 400, color: INK, align: 'center' });
    bigText(ctx, 'Día 1 vs. día 5 del mes', W / 2, SAFE.y + 60, t, 0.12, 9, { size: 74, maxW: 760 });
  }


  // ---------- camera: zoom z around a pivot that stays put on screen ----------
  const HOLD = (t0, v) => [t0, v, ease.inOutCubic];
  const camZ = [
    [ev.doorOpen, 1.12], [T(1, 2), 1.0, ease.outCubic], [T(3, 3), 1.04], HOLD(ev.bell1, 1.04), HOLD(T(4, 1.6), 1.16), [ev.snipRent - 0.01, 1.16], [ev.snipRent + 0.15, 1.22, ease.outCubic], HOLD(T(5, 3), 1.0),
    HOLD(ev.bell2, 1.0), HOLD(T(6, 1.6), 1.14), [ev.snipBills[0] - 0.01, 1.14], [ev.snipBills[2] + 0.2, 1.2, ease.outCubic], HOLD(T(7, 3.5), 1.0),
    HOLD(ev.antsIn, 1.0), HOLD(T(8, 2), 1.16), [T(9, 3.9), 1.18], [ev.day5 - 0.01, 1.18],
    [ev.day5, 1.0], [ev.cry - 0.01, 1.1], [ev.cry + 0.12, 1.28, ease.outBack], [ev.rewind, 1.34],
    [ev.rewind + 0.95, 1.0, ease.inOutCubic], [ev.coin - 0.01, 1.0], [ev.coin + 0.15, 1.1, ease.outCubic], HOLD(ev.rule, 1.0), [ev.wink, 1.0],
  ];
  const camX = [
    [ev.doorOpen, DOORX], HOLD(T(1, 2), W / 2), HOLD(ev.bell1, W / 2), HOLD(T(4, 1.6), 780), HOLD(T(5, 3), W / 2),
    HOLD(ev.bell2, W / 2), HOLD(T(6, 1.6), 800), HOLD(T(7, 3.5), W / 2), HOLD(ev.antsIn, W / 2), HOLD(T(8, 2), 380), [ev.day5 - 0.01, 380],
    [ev.day5, W / 2], [ev.cry - 0.01, PX + 60], [ev.rewind, PX + 60], [ev.rewind + 0.95, W / 2, ease.inOutCubic], [ev.coin, PX + 60], HOLD(ev.rule, W / 2),
  ];
  const camY = [[0, 1180], [ev.antsIn, 1180], HOLD(T(8, 2), 1350), [ev.day5 - 0.01, 1350], [ev.day5, 1180], [ev.cry, 1150]];
  function cam(t) {
    return {
      z: U.keys(t, camZ), px: U.keys(t, camX) + U.noise1(t * 0.7, 3) * 8, py: U.keys(t, camY) + U.noise1(t * 0.6, 4) * 6,
    };
  }
  const toScreen = (c, x, y) => [c.px + (x - c.px) * c.z, c.py + (y - c.py) * c.z];
  function say(ctx, c, id, x, y, tx, ty, t, size) {
    const l = line(id), [sx, sy] = toScreen(c, tx, ty);
    bubble(ctx, l.text, x, y, sx, sy, t, l.t - 0.05, l.end + 0.25, size);
  }

  // ---------- the room: everything inside the camera ----------
  function world(ctx, t) {
    const night = t >= ev.day5 && t < ev.rewind ? 1 : 0;
    const dOpen = between(t, ev.doorOpen, T(2)) ? clamp((t - ev.doorOpen) / 0.12) * (1 - clamp((t - T(1, 3)) / 0.4))
      : between(t, ev.bell1 + BEAT * 1.8, T(6)) ? clamp((t - ev.bell1 - BEAT * 1.8) / 0.15) * (1 - clamp((t - T(5, 3)) / 0.4))
      : between(t, ev.bell2 + BEAT * 1.8, T(8)) ? clamp((t - ev.bell2 - BEAT * 1.8) / 0.15) * (1 - clamp((t - T(7, 3.4)) / 0.4)) : 0;
    room(ctx, t, { night, doorOpen: dOpen });
    if (between(t, ev.doorOpen, T(2, 2))) {
      const a = 1 - clamp((t - T(2)) / 1);
      ctx.save(); ctx.globalAlpha = 0.5 * a;
      G.rays(ctx, DOORX, 1150, { n: 20, r0: 60, r1: 700, color: '#FFE9A0', lw: 14, spin: t * 0.4 });
      ctx.restore();
    }

    // ----- El Sueldo -----
    const rem = remAt(t);
    const so = { x: SX, y: FLOOR, rem, eyes: 'happy', mouth: 'grin', armL: 0.6, armR: 0.6, alpha: 1, ghost: false, rot: 0, t, talk: talk('sueldo', t) };
    if (t < ev.doorOpen) so.alpha = 0;
    else if (t < T(1, 2)) {
      const u = clamp((t - ev.doorOpen - 0.1) / 0.8);
      so.x = lerp(DOORX, SX, ease.outCubic(u)); so.armR = so.armL = 1.4;
      if (u < 1) { so.walk = t * 22; so.y = FLOOR - Math.abs(Math.sin(t * 11)) * 14; so.rot = -0.08; }
    }
    if (between(t, T(1, 2), T(2))) { so.armL = 1.5; so.armR = 0.4 + 0.3 * Math.sin(t * 8); }
    if (between(t, T(2), T(4))) { so.y = FLOOR - hop(t, 40); so.armL = so.armR = 1 + hop(t, 0.6); so.rot = Math.sin(t * Math.PI) * 0.06; }
    if (between(t, ev.bell1, ev.antsIn)) { so.eyes = 'normal'; so.mouth = 'line'; }
    for (const st of [ev.snipRent, ...ev.snipBills]) if (between(t, st, st + 0.5)) { so.eyes = 'wide'; so.mouth = 'o'; so.rot = 0.1 * Math.exp(-(t - st) * 6) * Math.sin((t - st) * 40); }
    if (between(t, ev.antsIn, ev.day5)) { so.eyes = 'sad'; so.mouth = 'sad'; so.armL = so.armR = -0.5; so.rot = Math.sin(t * 2) * 0.03; }
    if (between(t, ev.day5, ev.rewind)) {
      so.ghost = true; so.eyes = 'happy'; so.mouth = 'smile'; so.talk = talk('ghost', t);
      const u = ease.inOutQuad(clamp((t - ev.day5 - 0.3) / 1.8));
      so.y = FLOOR - 40 - u * 520 + Math.sin(t * 3) * 12; so.x = SX + Math.sin(t * 2.2) * 20;
      so.alpha = 0.75 * (1 - clamp((t - (line('ghost').end + 0.1)) / 0.4));
    }
    if (t >= ev.rewind) { so.eyes = 'happy'; so.mouth = 'grin'; so.armL = so.armR = 0.8; }
    if (between(t, ev.rewind, ev.rewind + 0.95)) so.x = SX + Math.sin(t * 50) * 6;
    if (t >= ev.coin) { so.y = FLOOR - hop(t, 26); }

    // ----- Pancho -----
    const p = { x: PX, y: FLOOR, eyes: 'normal', mouth: 'smile', armL: 0.3, armR: 0.3, look: 0, t, blush: 0.5, talk: talk('pancho', t) };
    const bounce = (amp) => { p.y = FLOOR - hop(t, amp); const sq = land(t); p.sy = 1 - 0.1 * sq; p.sx = 1 + 0.07 * sq; };
    if (t < ev.doorOpen + 0.3) { p.eyes = 'wide'; p.mouth = 'o'; p.look = 1; p.sy = 1.06; p.sx = 0.96; }
    else if (t < T(2)) { p.eyes = 'cry'; p.mouth = 'open'; p.tears = 1; p.armL = p.armR = 1.3 + Math.sin(t * 14) * 0.15; p.blush = 1; }
    else if (t < ev.bell1) { p.eyes = 'happy'; p.mouth = 'grin'; bounce(50); p.armL = p.armR = 1 + hop(t, 0.7); p.blush = 1; p.rot = -Math.sin(t * Math.PI) * 0.06; }
    else if (t < ev.antsIn) { p.eyes = 'normal'; p.look = U.keys(t, [[ev.bell1, 0], [ev.bell1 + 0.2, 1]]); p.mouth = 'o'; p.brows = 'worried'; }
    else if (t < ev.day5) { p.eyes = 'closed'; p.mouth = 'smile'; bounce(24); p.rot = Math.sin(t * Math.PI) * 0.08; p.armL = p.armR = 1.2 + hop(t, 0.3); }
    else if (t < ev.cry) { p.eyes = 'sad'; p.mouth = 'sad'; p.thin = 1; p.look = 1; p.lookY = -1; p.blush = 0; p.armL = p.armR = -0.7; }
    else if (t < ev.rewind) { p.eyes = 'cry'; p.mouth = 'open'; p.thin = 1; p.tears = 1; p.sy = 0.86; p.sx = 1.06; p.armL = p.armR = 1.5 + Math.sin(t * 20) * 0.15; p.blush = 0; p.x += Math.sin(t * 60) * 4; }
    else if (t < ev.rewind + 0.95) { p.eyes = 'cry'; p.mouth = 'open'; p.x += Math.sin(t * 50) * 6; }
    else if (t < ev.coin) { p.eyes = 'normal'; p.look = 1; p.lookY = -0.6; p.mouth = 'smile'; p.armR = 0.9; }
    else if (t < ev.wink) { p.eyes = 'happy'; p.mouth = 'grin'; p.glow = 1 - 0.5 * clamp((t - ev.coin) / 2); p.blush = 1; bounce(18); p.armR = 0.6 + (p.talk > 0.06 ? 0.4 * Math.sin(t * 7) : 0); }
    else { p.eyes = 'wink'; p.mouth = 'grin'; p.armR = 1.6; p.armL = 0.4; p.glow = 0.5; p.blush = 1; }
    for (const st of [ev.snipRent, ...ev.snipBills]) if (between(t, st, st + 0.45)) { p.eyes = 'wide'; p.mouth = 'open'; p.armL = p.armR = 1.5; p.brows = null; const k = Math.exp(-(t - st) * 8); p.sy = 1 + 0.12 * k; p.sx = 1 - 0.08 * k; }
    if (between(t, ev.coin, ev.coin + 0.3)) { const k = 1 - (t - ev.coin) / 0.3; p.sy = 1 - 0.18 * k; p.sx = 1 + 0.12 * k; }

    // ----- the visitors -----
    if (between(t, ev.bell1 + BEAT * 1.9, T(6))) {
      const inU = ease.outBack(clamp((t - ev.bell1 - BEAT * 1.9) / 0.5), 1.5);
      const outU = ease.inQuad(clamp((t - T(5, 2)) / 0.6));
      const moving = inU < 0.98 || outU > 0;
      const hx = lerp(DOORX + 60, 870, inU) + outU * 360;
      house(ctx, { x: hx, y: FLOOR - (moving ? Math.abs(Math.sin(t * 12)) * 16 : 0), s: 1.15, t, snip: clamp(pulse(t, ev.snipRent, 14) * 3), talk: talk('arriendo', t) });
    }
    if (between(t, ev.bell2 + BEAT * 1.9, T(8))) {
      const cols = ['#FFE27A', '#8FD3F4', '#C9B6F2'], labs = ['LUZ', 'AGUA', 'WIFI'];
      const tk = talk('cuentas', t);
      for (let i = 2; i >= 0; i--) {
        const t0 = ev.bell2 + BEAT * 1.9 + i * 0.15;
        const inU = ease.outBack(clamp((t - t0) / 0.35), 1.5);
        const outU = ease.inQuad(clamp((t - T(7, 3) - i * 0.08) / 0.5));
        const ex = lerp(DOORX + 160, 820 + i * 120 - 120, inU) + outU * 420;
        envelope(ctx, { x: ex, y: (i === 1 ? FLOOR - 230 : FLOOR) - Math.abs(Math.sin((t - t0) * Math.PI * 2)) * 24, s: 1, label: labs[i], color: cols[i], t, i, snip: clamp(pulse(t, ev.snipBills[i], 14) * 3), talk: tk });
      }
    }

    sueldo(ctx, so);
    const cuts = [[ev.snipRent, 0.4, 860, 1050], [ev.snipBills[0], 0.08, 760, 1200], [ev.snipBills[1], 0.08, 900, 1000], [ev.snipBills[2], 0.08, 1000, 1200]];
    for (const [t0, frac, tx, ty] of cuts) {
      const a = t - t0;
      if (a < 0 || a > 0.7) continue;
      const u = ease.outCubic(a / 0.7);
      const px = lerp(SX + 40, tx, u), py = lerp(FLOOR - 250, ty, u) - Math.sin(u * Math.PI) * 120;
      ctx.save(); ctx.translate(px, py); ctx.rotate(u * 4);
      G.rrect(ctx, -150 * frac, -40, 300 * frac, 80, 4, { fill: MONEY, seed: 170, lw: 4 });
      ctx.restore();
    }
    pancho(ctx, p);

    // ants (foreground), each one bobbing as it walks
    if (between(t, ev.antsIn, ev.day5)) {
      for (const a of S.ants) {
        const k = t - a.t;
        if (k < 0 || k > 1.8) continue;
        const go = 0.9;
        let x, dir = 1, carry = false;
        if (k < go) x = lerp(-60, SX - 40, ease.inOutQuad(k / go));
        else { x = lerp(SX - 40, -80, ease.inOutQuad(clamp((k - go) / 0.9))); dir = -1; carry = true; }
        ant(ctx, { x, y: FLOOR + 110 + (a.i % 2) * 40 - Math.abs(Math.sin(t * 16 + a.i)) * 6, s: 1.15, dir, t, item: a.item, carry, i: a.i });
      }
    }

    // the coin: flips through the air from El Sueldo into Pancho's slot, landing on ev.coin
    const c0 = ev.coin - 0.6;
    if (between(t, c0, ev.coin)) {
      const u = (t - c0) / 0.6;
      const cx = lerp(SX - 60, PX, u), cy = lerp(FLOOR - 300, FLOOR - 375, u) - Math.sin(u * Math.PI) * 300;
      const flip = Math.abs(Math.cos(u * Math.PI * 5));
      ctx.save(); ctx.translate(cx, cy); ctx.scale(0.25 + 0.75 * flip, 1);
      G.ellipse(ctx, 0, 0, 30, 30, { fill: '#F2C14B', seed: 180, lw: 4 });
      if (flip > 0.5) G.text(ctx, '$', 0, 12, { size: 34, fam: 'Bungee', weight: 400, color: '#9A6A10', align: 'center', boil: 0 });
      ctx.restore();
    }
    if (between(t, ev.coin, ev.coin + 0.9)) {
      const a = t - ev.coin;
      ctx.save(); ctx.globalAlpha = 1 - a / 0.9;
      G.rays(ctx, PX, FLOOR - 380, { n: 14, r0: 40 + a * 120, r1: 120 + a * 300, color: '#F2C14B', lw: 8 });
      ctx.restore();
      G.text(ctx, '¡CLIN!', PX + 150, FLOOR - 470 - a * 60, { size: 72, fam: 'Bungee', weight: 400, color: '#F2C14B', stroke: INK, strokeW: 12, align: 'center', alpha: 1 - clamp((a - 0.6) / 0.3) });
    }
  }

  // ---------- words, HUD and overlays: screen space ----------
  function overlay(ctx, t, c) {
    if (t < ev.day5) hud(ctx, t, dayAt(t));
    say(ctx, c, 'llegaste', 300, 760, PX, FLOOR - 380, t, 70);
    say(ctx, c, 'pago', 720, 740, SX, FLOOR - 380, t, 62);
    stamp(ctx, 'DÍA DE PAGO', W / 2, 500, t, ev.payday, T(3, 3.6), { size: 60, color: '#2F7D3A', rot: -0.06 });
    say(ctx, c, 'extrane', 400, 750, PX + 40, FLOOR - 380, t);
    say(ctx, c, 'ahorro', 420, 750, PX + 40, FLOOR - 380, t);
    for (const b of [ev.bell1, ev.bell2]) {
      if (between(t, b, b + BEAT * 1.8)) {
        const k = (t - b) % BEAT;
        G.text(ctx, t - b < BEAT ? 'DING' : 'DONG', 820, 820 - 30 * ease.outBack(clamp(k / 0.15)), { size: 70, fam: 'Bungee', weight: 400, color: '#F2C14B', align: 'center', stroke: INK, strokeW: 12 });
      }
    }
    say(ctx, c, 'arriendo', 600, 760, 860, FLOOR - 380, t);
    stamp(ctx, '-40%', SX, 560, t, ev.snipRent, T(5, 3.6), { size: 110 });
    say(ctx, c, 'cuentas', 640, 740, 820, FLOOR - 480, t, 64);
    stamp(ctx, '-25%', SX, 560, t, ev.snipBills[2], T(7, 3.6), { size: 110, rot: 0.1 });
    say(ctx, c, 'hormiga', 560, 820, 300, FLOOR + 60, t);
    stamp(ctx, '-20%', SX, 640, t, ev.ants20, T(9, 3.6), { size: 110, rot: -0.08 });
    card(ctx, 'Los gastos hormiga', W / 2, SAFE.y + 175, t, ev.antsIn + 0.1, T(9, 3.6), { size: 46, rot: 0.03 });
    if (between(t, ev.day5, ev.rewind)) {
      stamp(ctx, 'DÍA 5', W / 2, SAFE.y + 110, t, ev.day5, ev.rewind - 0.1, { size: 120, color: INK, rot: -0.04 });
      say(ctx, c, 'ghost', SX - 40, 640, SX, FLOOR - 480, t);
      bigText(ctx, '¡Se me fue la plata por la rendija!', W / 2, 560, t, line('cry').t - 0.05, ev.rewind - 0.1, { size: 64, color: '#FFE27A', maxW: 900 });
    }
    if (between(t, ev.rewind, ev.rewind + 0.95)) {
      ctx.fillStyle = 'rgba(20,20,40,0.35)'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) {
        const yy = ((i * 237 + t * 2400) % H);
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, yy, W, 10 + (i % 3) * 6);
      }
      const bx = W / 2 - 200, by = 640;
      ctx.fillStyle = '#FFFFFF';
      for (const o of [0, 70]) { ctx.beginPath(); ctx.moveTo(bx + o + 70, by - 45); ctx.lineTo(bx + o, by); ctx.lineTo(bx + o + 70, by + 45); ctx.fill(); }
      G.text(ctx, 'REBOBINANDO', bx + 160, by + 24, { size: 58, fam: 'Bungee', weight: 400, color: '#FFFFFF', stroke: INK, strokeW: 10 });
    }
    if (between(t, ev.rewind + 0.95, ev.wink)) {
      G.rrect(ctx, SAFE.x, SAFE.y + 30, SAFE.w, 120, 22, { fill: '#FFFDF6', seed: 150, lw: 5 });
      G.text(ctx, 'DÍA 1', SAFE.x + 30, SAFE.y + 110, { size: 50, fam: 'Bungee', weight: 400, color: INK, boil: 0.2 });
      G.text(ctx, '(otra vez)', SAFE.x + 250, SAFE.y + 108, { size: 50, color: '#6B5E57' });
      G.text(ctx, Math.round(remAt(t) * 100) + '%', SAFE.x + SAFE.w - 30, SAFE.y + 108, { size: 50, fam: 'Bungee', weight: 400, color: '#2F7D3A', align: 'right', boil: 0.2 });
    }
    const tr = line('truco'), ap = line('apenas'), so = line('sobra');
    card(ctx, 'El truco:', W / 2, SAFE.y + 230, t, tr.t - 0.1, ev.rule - 0.15, { size: 64, rot: -0.03 });
    if (between(t, ev.rule, ev.wink)) {
      stamp(ctx, 'PÁGATE A TI', W / 2, SAFE.y + 250, t, ev.rule, ev.wink - 0.1, { size: 62, color: '#2F7D3A', rot: -0.04 });
      stamp(ctx, 'PRIMERO', W / 2, SAFE.y + 360, t, ev.rule + BEAT, ev.wink - 0.1, { size: 62, color: '#2F7D3A', rot: 0.03 });
      card(ctx, 'Apenas llega el sueldo, separa un poquito para ti.', W / 2, 700, t, ap.t - 0.1, so.t - 0.3, { size: 50, maxW: 760 });
      card(ctx, 'Si esperas a que sobre... nunca sobra.', W / 2, 700, t, so.t - 0.1, ev.wink - 0.1, { size: 54, maxW: 700, hi: 'nunca' });
    }
  }

  function sceneRoom(ctx, t) {
    const c = cam(t);
    ctx.save();
    ctx.translate(c.px, c.py); ctx.scale(c.z, c.z); ctx.translate(-c.px, -c.py);
    world(ctx, t);
    ctx.restore();
    if (between(t, ev.day5, ev.rewind)) { // a cold vignette closes in on Pancho
      const [vx, vy] = toScreen(c, PX, FLOOR - 200);
      const g = ctx.createRadialGradient(vx, vy, 200, vx, vy, 1100);
      g.addColorStop(0, 'rgba(10,10,40,0)'); g.addColorStop(1, 'rgba(10,10,40,0.6)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    overlay(ctx, t, c);
    // iris closes on Pancho right into the outro (closed exactly on ev.wink)
    const i0 = ev.wink - 0.45;
    if (t >= i0) {
      const u = ease.inCubic(clamp((t - i0) / 0.45));
      const [ix, iy] = toScreen(c, PX, FLOOR - 220);
      const r = lerp(1500, 0, u);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(ix + r, iy); ctx.arc(ix, iy, r, 0, Math.PI * 2); ctx.fill('evenodd');
    }
  }

  function sceneOutro(ctx, t) {
    ctx.fillStyle = '#FFE08A'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, 1160); ctx.rotate((t - ev.wink) * 0.3);
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = i % 2 ? '#FFD15C' : '#FFC03D';
      const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 1800, Math.sin(a0) * 1800); ctx.lineTo(Math.cos(a1) * 1800, Math.sin(a1) * 1800); ctx.fill();
    }
    ctx.restore();
    const k = t - ev.wink;
    const s = 1.25 * (0.6 + 0.4 * ease.outBack(clamp(k / 0.4), 2.5));
    const sq = land(t) * 0.5;
    pancho(ctx, { x: W / 2, y: 1450 - hop(t, 16), s, sy: 1 - 0.08 * sq, sx: 1 + 0.06 * sq, eyes: k < 0.25 ? 'happy' : 'wink', mouth: 'grin', armR: 1.7 + hop(t, 0.2), armL: 0.5 + hop(t, 0.3), blush: 1, t, glow: 0.6, talk: talk('pancho', t) });
    bigText(ctx, 'Clin clin, aprendí.', W / 2, SAFE.y + 150, t, ev.wink, 99, { size: 76, color: '#FFFFFF' });
    card(ctx, 'Guárdalo para el próximo día de pago', W / 2, SAFE.y + 260, t, line('guarda').t - 0.1, 99, { size: 46, maxW: 700, rot: -0.02 });
    if (t > T(17, 3)) {
      const a = clamp((t - T(17, 3)) / 0.3);
      G.text(ctx, '@plataconpatas', W / 2, 1600, { size: 58, fam: 'Inter', weight: 800, color: INK, align: 'center', alpha: a, boil: 0 });
    }
    G.confetti(ctx, t, ev.wink, { n: 90, seed: 5, spawn: 1.5 });
  }

  Studio.film({
    async init() { VO = (await Studio.loadJSON('out/vo.json')) || VO; },
    draw(ctx, t) {
      let shake = 0;
      for (const h of [ev.doorOpen, ev.payday, ev.snipRent, ...ev.snipBills, ev.ants20, ev.day5, ev.coin]) if (t >= h) shake = Math.max(shake, 16 * Math.exp(-(t - h) * 10));
      if (between(t, ev.cry, ev.rewind)) shake = Math.max(shake, 6);
      ctx.save();
      ctx.translate(U.noise1(t * 30, 1) * shake, U.noise1(t * 30, 2) * shake);
      // whip-pan from the hook into the room, landing exactly on the door bang
      const w0 = ev.doorOpen - 0.25;
      if (t < w0) sceneHook(ctx, t);
      else if (t < ev.doorOpen) {
        const u = ease.inCubic((t - w0) / 0.25);
        for (let k = 0; k < 4; k++) { // motion-blurred copies
          ctx.save(); ctx.globalAlpha = k === 0 ? 1 : 0.25; ctx.translate(-u * W - k * 40 * u, 0); sceneHook(ctx, t); ctx.restore();
          ctx.save(); ctx.globalAlpha = k === 0 ? 1 : 0.25; ctx.translate(W - u * W - k * 40 * u, 0); sceneRoom(ctx, t); ctx.restore();
        }
      }
      else if (t < ev.wink) sceneRoom(ctx, t);
      else sceneOutro(ctx, t);
      ctx.restore();
      let flash = 0;
      for (const h of [ev.doorOpen, ev.payday, ev.snipRent, ...ev.snipBills, ev.coin, ev.wink]) if (t >= h) flash = Math.max(flash, 0.55 * Math.exp(-(t - h) * 14));
      if (flash > 0.01) { ctx.fillStyle = `rgba(255,252,240,${flash})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0.35, vignette: 0.2, grain: 0.04 },
    fadeOut: 0.8,
  });
})();
