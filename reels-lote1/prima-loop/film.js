// THE FILM — "La prima de diciembre": the Company drops the Prima sack, Gifts and the Christmas outfit eat it,
// two coins reach you... and January walks in and takes them. Loops. (format "Máquina en loop", ESTANDAR-VIDEO.md §9)
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.KIT;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  // loop-safe frequency: every oscillation completes whole cycles in DURATION, so the last frame meets the first
  const lp = (k) => Math.max(1, Math.round(k * S.DURATION / (2 * Math.PI))) * 2 * Math.PI / S.DURATION;
  const ev = S.ev, GEO = S.GEO;
  const INK = '#2A2320', GOLD = '#F7C948', GOLD_D = '#D9A21B', CREAM = '#FFF6E4', WOOD = '#9A6A43', WOOD_D = '#6E4A2E', RED = '#E5484D';
  const PIPE = 'rgba(200,225,235,0.55)', PIPE_E = '#7C96A3';
  const FLOORS = [[225, 500, '#F3E3E3'], [510, 770, '#E3F0E3'], [780, 1030, '#F5EBD8'], [1040, 1500, '#DCE7F5']];
  const segLen = GEO.len;
  const along = (P, d) => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l) return [lerp(P[i - 1][0], P[i][0], d / l), lerp(P[i - 1][1], P[i][1], d / l)]; d -= l; } return P[P.length - 1]; };
  const openness = (d, t) => { let o = 0; for (const c of S.COINS) if (c.d === d) { const x = t - c.arr; if (x > -0.22 && x < 0.18) o = Math.max(o, x < 0 ? 1 + x / 0.22 : 1 - x / 0.18); } return clamp(o); };

  // ---------- building ----------
  function building(ctx, t) {
    ctx.fillStyle = '#C9D3DC'; ctx.fillRect(0, 0, W, H);
    FLOORS.forEach(([y0, y1, col], i) => {
      ctx.fillStyle = col; ctx.fillRect(40, y0, W - 80, y1 - y0);
      // window with a skyline
      const wx = 70, wy = y0 + 40, ww = 300, wh = (y1 - y0) * 0.45;
      ctx.fillStyle = '#BFE3F2'; ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = 'rgba(120,150,170,0.45)';
      for (let k = 0; k < 6; k++) ctx.fillRect(wx + 10 + k * 48, wy + wh - 30 - ((k * 37 + i * 13) % 50), 34, 40 + ((k * 37 + i * 13) % 50));
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(wx, wy, ww, wh); ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
      // ceiling lamp
      ctx.fillStyle = '#FFF3C4'; ctx.fillRect(470, y0, 140, 10);
      const lg = ctx.createLinearGradient(0, y0, 0, y0 + 140); lg.addColorStop(0, 'rgba(255,240,190,0.5)'); lg.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(470, y0 + 10); ctx.lineTo(610, y0 + 10); ctx.lineTo(680, y0 + 140); ctx.lineTo(400, y0 + 140); ctx.fill();
      // floor slab
      ctx.fillStyle = '#5E6B75'; ctx.fillRect(30, y1, W - 60, 12);
    });
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.strokeRect(40, 225, W - 80, 1275);
  }

  function plate(ctx, str, x, y) {
    ctx.font = '800 40px "Inter", system-ui, sans-serif'; const w = ctx.measureText(str).width + 44;
    G.rrect(ctx, x - w / 2, y - 34, w, 52, 8, { fill: CREAM, seed: str.length, lw: 4 });
    G.text(ctx, str, x, y + 6, { size: 40, fam: 'Inter', weight: 800, color: INK, align: 'center', boil: 0 });
  }

  function desk(ctx, x, y, w) { G.rrect(ctx, x - w / 2, y, w, 70, 8, { fill: WOOD, seed: x, lw: 5 }); ctx.fillStyle = WOOD_D; ctx.fillRect(x - w / 2 + 10, y + 70, 14, 40); ctx.fillRect(x + w / 2 - 24, y + 70, 14, 40); }

  function coin(ctx, x, y, s = 1, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GOLD_D; ctx.font = '800 24px "Inter", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('$', 0, 9);
    ctx.restore();
  }

  function eyes(ctx, x, y, gap, r, { look = 0, shut = false, wide = false } = {}) {
    for (const s of [-1, 1]) {
      const ex = x + s * gap;
      if (shut) { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ex, y, r * 0.8, 0.2, Math.PI - 0.2); ctx.stroke(); continue; }
      ctx.fillStyle = '#FFF'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ex, y, r * (wide ? 1.3 : 1), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + look * r * 0.4, y, r * (wide ? 0.35 : 0.5), 0, Math.PI * 2); ctx.fill();
    }
  }
  function mouth(ctx, x, y, w, open, teeth = true) {
    const h = 6 + open * w * 0.7;
    ctx.fillStyle = '#5A1E2A'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (teeth && open > 0.2) { ctx.fillStyle = '#FFF'; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * w / 6 - 7, y - h / 2 + 2); ctx.lineTo(x + k * w / 6 + 7, y - h / 2 + 2); ctx.lineTo(x + k * w / 6, y - h / 2 + 14); ctx.fill(); } }
  }

  // Christmas lights along every ceiling
  function lights(ctx, t) {
    const cols = ['#E5484D', '#F7C948', '#4CC38A', '#5AA9F0'];
    FLOORS.forEach(([y0], f) => {
      ctx.strokeStyle = '#3B4A3B'; ctx.lineWidth = 3; ctx.beginPath();
      for (let x = 50; x <= W - 50; x += 10) ctx.lineTo(x, y0 + 18 + Math.abs(Math.sin((x - 50) / 140 * Math.PI)) * 22); ctx.stroke();
      for (let k = 0; k < 14; k++) { const x = 80 + k * 70, y = y0 + 24 + Math.abs(Math.sin((x - 50) / 140 * Math.PI)) * 22, on = Math.sin(t * lp(6) + k * 1.7 + f) > -0.3; ctx.fillStyle = on ? cols[(k + f) % 4] : '#6B6B6B'; ctx.beginPath(); ctx.ellipse(x, y + 8, 7, 11, 0, 0, Math.PI * 2); ctx.fill(); if (on) { ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(x, y + 8, 18, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; } }
    });
  }

  // ---------- F1: the Company's hand drops the Prima ----------
  function empresa(ctx, t) {
    // funnel into the pipe
    ctx.fillStyle = '#9FB3BF'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(GEO.X - 110, 400); ctx.lineTo(GEO.X + 110, 400); ctx.lineTo(GEO.X + 28, GEO.TOP); ctx.lineTo(GEO.X - 28, GEO.TOP); ctx.closePath(); ctx.fill(); ctx.stroke();
    // hand position: holds above the funnel, lets go, leaves, comes back with a new sack
    let hy = 0, sackY = 0, sack = true, open = 0;
    if (t < ev.drop) { hy = 0; }
    else if (t < ev.burst) { open = 1; sackY = ease.inQuad((t - ev.drop) / (ev.burst - ev.drop)) * 130; }
    else if (t < ev.back) { open = 1; sack = false; hy = -ease.inOutQuad(clamp((t - ev.burst - 0.2) / 0.6)) * 260; }
    else { sack = true; hy = -260 * (1 - ease.outCubic(clamp((t - ev.back) / 0.6))); }
    ctx.save(); ctx.beginPath(); ctx.rect(40, 225, W - 80, 275); ctx.clip();
    if (sack) { // the gold sack with PRIMA on it
      const sx = GEO.X - 20, sy = 345 + hy + sackY, sw = 1 + 0.05 * Math.sin(t * lp(5));
      ctx.save(); ctx.translate(sx, sy); ctx.scale(sw * 1.35, 1.35 / sw);
      G.ellipse(ctx, 0, 0, 78, 64, { fill: GOLD, seed: 71, lw: 5 });
      ctx.fillStyle = GOLD_D; ctx.beginPath(); ctx.moveTo(-22, -60); ctx.lineTo(22, -60); ctx.lineTo(34, -84); ctx.lineTo(-34, -84); ctx.fill();
      G.text(ctx, 'PRIMA', 0, 14, { size: 34, fam: 'Bungee', weight: 400, color: INK, align: 'center', boil: 0 });
      ctx.restore();
    }
    // sleeve + hand from the top
    const hx = GEO.X - 20, top = 232 + hy;
    ctx.fillStyle = '#2E3440'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(hx - 36, top - 200, 72, 200); ctx.strokeRect(hx - 36, top - 200, 72, 200);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(hx - 40, top - 10, 80, 18);
    ctx.fillStyle = '#FFE0C8'; ctx.beginPath(); ctx.ellipse(hx, top + 26, 40, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.ellipse(hx + k * 22 + k * open * 14, top + 50 + open * 6, 9, 16, k * open * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    // burst sparkle
    const b = t - ev.burst; if (b >= 0 && b < 0.5) { ctx.save(); ctx.translate(GEO.X, 420); ctx.fillStyle = `rgba(255,220,100,${1 - b * 2})`; for (let k = 0; k < 10; k++) { ctx.rotate(Math.PI / 5); ctx.fillRect(0, -5, 50 + b * 200, 10); } ctx.restore(); }
    plate(ctx, 'Empresa', 600, 330);
  }

  // ---------- F2: the Gifts (a stack of presents, the top lid is the mouth) ----------
  function regalos(ctx, t) {
    const o = openness('G', t), bob = Math.sin(t * lp(4)) * 4;
    ctx.save(); ctx.translate(470, 700 + bob);
    G.rrect(ctx, -150, -20, 170, 90, 6, { fill: '#4CC38A', seed: 81, lw: 5 }); ctx.fillStyle = RED; ctx.fillRect(-75, -20, 18, 90);
    G.rrect(ctx, 30, 0, 110, 70, 6, { fill: '#5AA9F0', seed: 82, lw: 5 }); ctx.fillStyle = GOLD; ctx.fillRect(78, 0, 14, 70);
    G.rrect(ctx, -60, -150, 190, 130, 6, { fill: RED, seed: 83, lw: 5 }); ctx.fillStyle = GOLD; ctx.fillRect(25, -150, 20, 130);
    // lid opens like a mouth toward the pipe
    ctx.save(); ctx.translate(130, -150); ctx.rotate(-o * 0.7);
    G.rrect(ctx, -200, -36, 210, 36, 6, { fill: '#C63A3F', seed: 84, lw: 5 });
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(-95, -44, 30, 16, 0.3, 0, Math.PI * 2); ctx.ellipse(-65, -44, 30, 16, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (o > 0.1) { ctx.fillStyle = '#5A1E2A'; ctx.beginPath(); ctx.ellipse(35, -150, 95, 30 * o, 0, 0, Math.PI * 2); ctx.fill(); }
    eyes(ctx, 35, -90, 34, 18, { look: 1 });
    ctx.restore();
    plate(ctx, 'Regalos', 300, 600);
  }

  // ---------- F3: the Christmas outfit (a shopping bag with a mouth) ----------
  function ropa(ctx, t) {
    const o = openness('E', t), bob = Math.sin(t * lp(4.4) + 1) * 4;
    ctx.save(); ctx.translate(470, 960 + bob);
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(-40, -150, 34, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(60, -150, 34, Math.PI, 0); ctx.stroke();
    G.poly(ctx, [[-120, -150], [140, -150], [160, 50], [-140, 50]], { fill: '#F08BB0', seed: 91, lw: 6, step: 14 });
    // a shirt peeking out
    G.poly(ctx, [[-60, -150], [-30, -190], [30, -190], [60, -150]], { fill: '#FFFFFF', seed: 92, lw: 4, step: 10 });
    eyes(ctx, 10, -90, 36, 18, { look: 1 });
    mouth(ctx, 110, -10, 70, o);
    ctx.restore();
    plate(ctx, 'Ropa del 24', 280, 860);
  }

  // ---------- F4: you on the sofa with the bowl; January walks in ----------
  const bowlCoins = (t) => S.COINS.filter((c) => c.d === 'B' && t >= c.arr && t < ev.grab).length;
  function tu(ctx, t) {
    // sofa
    G.rrect(ctx, 150, 1300, 380, 140, 30, { fill: '#7E6BC4', seed: 101, lw: 6 });
    G.rrect(ctx, 130, 1220, 80, 220, 30, { fill: '#6A58B0', seed: 102, lw: 6 });
    G.rrect(ctx, 470, 1260, 80, 180, 30, { fill: '#6A58B0', seed: 103, lw: 6 });
    ctx.fillStyle = WOOD_D; ctx.fillRect(170, 1440, 20, 30); ctx.fillRect(490, 1440, 20, 30);
    const happy = t >= S.ev.bowl - 0.05 && t < ev.grab, shock = t >= ev.grab && t < ev.grab + 0.6, sad = t >= ev.grab + 0.6 && t < ev.back;
    const hop = happy ? Math.abs(Math.sin((t - S.ev.bowl) * 8)) * 14 * Math.exp(-(t - S.ev.bowl)) : 0;
    const x = 330, y = 1300 - hop;
    // legs
    ctx.strokeStyle = '#3B4A6B'; ctx.lineWidth = 28; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + 90, y + 10); ctx.lineTo(x + 100, y + 150); ctx.stroke();
    // torso
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 55, y + 10); ctx.lineTo(x - 45, y - 140); ctx.lineTo(x + 35, y - 140); ctx.lineTo(x + 45, y + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(x - 4, y - 135); ctx.lineTo(x - 12, y - 80); ctx.lineTo(x, y - 68); ctx.lineTo(x + 8, y - 82); ctx.fill();
    // arms to the bowl (raised when he looks up waiting)
    const bx = GEO.MOUTH.B[0], by = GEO.MOUTH.B[1] + 30;
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x + 20, y - 120); ctx.lineTo(x + 110, y - 40); ctx.lineTo(bx - 40, by); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    // the bowl
    ctx.fillStyle = '#E9D2A8'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx - 70, by - 30); ctx.quadraticCurveTo(bx, by + 60, bx + 70, by - 30); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let k = 0; k < bowlCoins(t); k++) coin(ctx, bx - 14 + k * 28, by - 34, 0.9, k);
    // head
    const hx = x - 5, hy = y - 205;
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(hx, hy, 62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (happy) { eyes(ctx, hx + 10, hy - 6, 22, 10, { shut: true }); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hx + 12, hy + 16, 24, 0.15, Math.PI - 0.15); ctx.stroke(); }
    else if (shock) { eyes(ctx, hx + 10, hy - 8, 22, 13, { wide: true, look: 1 }); mouth(ctx, hx + 12, hy + 32, 30, 1, false); }
    else if (sad) { eyes(ctx, hx + 10, hy - 6, 22, 10, { shut: true }); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hx + 12, hy + 40, 20, Math.PI + 0.3, -0.3); ctx.stroke();
      for (let k = 0; k < 2; k++) { const u = ((t * 1.6 + k * 0.5) % 1); ctx.fillStyle = `rgba(90,170,240,${1 - u})`; ctx.beginPath(); ctx.ellipse(hx - 12 + k * 46, hy + 6 + u * 60, 6, 10, 0, 0, Math.PI * 2); ctx.fill(); } }
    else { eyes(ctx, hx + 10, hy - 10, 22, 12, { look: 0.4 }); ctx.save(); ctx.translate(0, -6); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hx + 12, hy + 22, 16, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore(); }
    plate(ctx, 'Tú', 340, 1462);
  }
  function enero(ctx, t) {
    if (t < ev.enter || t > ev.gone) return;
    let x;
    if (t < ev.reach) x = lerp(1180, 820, ease.outQuad((t - ev.enter) / (ev.reach - ev.enter)));
    else if (t < ev.leave) x = 820;
    else x = lerp(820, 1180, ease.inQuad((t - ev.leave) / (ev.gone - ev.leave)));
    const walking = t < ev.reach || t >= ev.leave, ph = t * 12, y = 1470;
    ctx.save(); ctx.translate(x, y - (walking ? Math.abs(Math.sin(ph)) * 8 : 0));
    // skinny legs
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { const a = walking ? Math.sin(ph) * 0.4 * s : 0; ctx.beginPath(); ctx.moveTo(s * 25, -130); ctx.lineTo(s * 25 + Math.sin(a) * 125, -130 + Math.cos(a) * 125); ctx.stroke(); }
    // calendar body
    G.rrect(ctx, -90, -360, 180, 230, 12, { fill: '#FFFFFF', seed: 111, lw: 6 });
    G.rrect(ctx, -90, -360, 180, 60, 12, { fill: RED, seed: 112, lw: 6 });
    G.text(ctx, 'ENERO', 0, -318, { size: 34, fam: 'Bungee', weight: 400, color: '#FFFFFF', align: 'center', boil: 0 });
    ctx.fillStyle = 'rgba(42,35,32,0.15)'; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) ctx.fillRect(-74 + c * 30, -200 + r * 22, 20, 14);
    const chew = t >= ev.munch && t < ev.leave ? Math.abs(Math.sin((t - ev.munch) * 18)) : 0;
    eyes(ctx, -10, -262, 26, 14, { look: -1 });
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, -290); ctx.lineTo(-14, -280); ctx.moveTo(14, -280); ctx.lineTo(40, -290); ctx.stroke();
    mouth(ctx, -10, -215, 50, t >= ev.grab - 0.1 && t < ev.munch ? 0.9 : chew * 0.6, true);
    // the long arm that reaches the bowl
    const reach = t < ev.reach ? 0 : t < ev.grab ? ease.outCubic((t - ev.reach) / (ev.grab - ev.reach)) : t < ev.munch ? 1 - (t - ev.grab) / (ev.munch - ev.grab) : 0;
    const tx = lerp(-90, GEO.MOUTH.B[0] - x + 10, reach), ty = lerp(-180, GEO.MOUTH.B[1] - y + 4, reach);
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-85, -200); ctx.quadraticCurveTo(lerp(-120, tx / 2, reach), -250, tx, ty); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(tx, ty, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // carrying the coins to his mouth
    if (t >= ev.grab && t < ev.munch) { const u = (t - ev.grab) / (ev.munch - ev.grab); coin(ctx, lerp(tx, -10, u), lerp(ty, -215, u), 0.9); coin(ctx, lerp(tx, -10, u) + 22, lerp(ty, -215, u) + 6, 0.9); }
    ctx.restore();
  }

  function pipes(ctx) {
    const seg = (pts, w) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = PIPE_E; ctx.lineWidth = w + 10; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.strokeStyle = PIPE; ctx.lineWidth = w; ctx.stroke(); };
    seg(GEO.path('B').slice(0, -1), 52);
    seg([[GEO.X, GEO.MOUTH.G[1]], [GEO.MOUTH.G[0] + 60, GEO.MOUTH.G[1]]], 52);
    seg([[GEO.X, GEO.MOUTH.E[1]], [GEO.MOUTH.E[0] + 60, GEO.MOUTH.E[1]]], 52);
  }
  function coins(ctx, t) { for (const c of S.COINS) { const u = t - c.e; if (u < 0 || t > c.arr) continue; const [x, y] = along(c.P, u * GEO.SPEED); coin(ctx, x, y, 0.95, u * 8); } }

  Studio.film({
    draw(ctx, t) {
      building(ctx, t); lights(ctx, t);
      regalos(ctx, t); ropa(ctx, t);
      pipes(ctx);
      empresa(ctx, t);
      tu(ctx, t);
      coins(ctx, t);
      enero(ctx, t);
      const sp = t - ev.grab;
      if (sp >= 0 && sp < 0.22) { ctx.fillStyle = `rgba(255,255,255,${0.4 * (1 - sp / 0.22)})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0.12, vignette: 0.12, grain: 0.02 },
    fadeOut: 0,
  });
})();
