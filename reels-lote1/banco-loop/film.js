// THE FILM — "Tu plata en el banco": you feed the Bank, Comisiones nibbles every coin, Cuota de manejo eats some,
// and the Bank pays you one microscopic coin of Intereses. Loops. (format "Máquina en loop", ESTANDAR-VIDEO.md §9)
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
  const D = S.DURATION;
  // how open a mouth is around a list of event times (wraps across the loop seam)
  const openAt = (times, t) => { let o = 0; for (const e of times) for (const off of [-D, 0, D]) { const x = t - e - off; if (x > -0.22 && x < 0.18) o = Math.max(o, x < 0 ? 1 + x / 0.22 : 1 - x / 0.18); } return clamp(o); };
  const ARR = { B: S.COINS.filter((c) => c.d === 'B').map((c) => c.arr), C: S.COINS.filter((c) => c.d === 'C').map((c) => c.arr) };
  const NIBS = S.COINS.filter((c) => c.nib != null).map((c) => c.nib);
  const DEPS = S.COINS.map((c) => (c.e + D) % D);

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

  function coin(ctx, x, y, s = 1, rot = 0, bitten = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (bitten) { ctx.beginPath(); ctx.rect(-30, -30, 60, 60); ctx.arc(17, -15, 13, 0, Math.PI * 2); ctx.clip('evenodd'); }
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


  // ---------- F1: the Bank (a smug steel safe in a top hat) ----------
  // it swells with every coin since the restart and burps it all down at ev.burp
  const sinceRestart = (t) => (t - ev.restart + D) % D;
  function fatness(t) {
    const tau = sinceRestart(t), tb = sinceRestart(ev.burp);
    const n = ARR.B.filter((a) => sinceRestart(a) <= tau).length;
    const full = ARR.B.length;
    if (tau < tb) return n / full;
    return 1 - ease.inOutQuad(clamp((tau - tb) / 0.35));
  }
  function banco(ctx, t) {
    const f = fatness(t), o = Math.max(openAt(ARR.B, t), openAt([ev.hatch + 0.12], t), t >= ev.burp && t < ev.burp + 0.4 ? Math.sin((t - ev.burp) / 0.4 * Math.PI) : 0);
    const cx = 560, by = 492, w = 290 + f * 80, h = 205 + f * 22 + Math.sin(t * lp(3)) * 3;
    ctx.save();
    // body
    G.rrect(ctx, cx - w / 2, by - h, w, h, 18, { fill: '#8E9AA6', seed: 121, lw: 6 });
    G.rrect(ctx, cx - w / 2 + 16, by - h + 16, w - 32, h - 32, 12, { fill: '#A7B2BC', seed: 122, lw: 4 });
    // dial (spins slowly)
    ctx.save(); ctx.translate(cx - w / 2 + 70, by - 70); ctx.rotate(t * lp(1.2));
    ctx.fillStyle = '#D9DEE3'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -20); ctx.stroke(); }
    ctx.restore();
    // feet
    ctx.fillStyle = INK; ctx.fillRect(cx - w / 2 + 20, by, 40, 8); ctx.fillRect(cx + w / 2 - 60, by, 40, 8);
    // top hat
    const hx = cx + 10, hy = by - h;
    ctx.fillStyle = '#222'; ctx.fillRect(hx - 70, hy - 12, 140, 14); ctx.fillRect(hx - 45, hy - 82, 90, 72);
    ctx.fillStyle = RED; ctx.fillRect(hx - 45, hy - 30, 90, 12);
    // face: one monocle eye, smug brow, mouth on the right where the pipe arrives
    const ex = cx + w / 2 - 120, ey = by - h + 70;
    eyes(ctx, ex, ey, 34, 15, { look: 0.6 });
    ctx.strokeStyle = GOLD_D; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ex + 34, ey, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex + 34, ey + 24); ctx.quadraticCurveTo(ex + 50, ey + 60, ex + 30, ey + 90); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ex - 52, ey - 30); ctx.lineTo(ex - 18, ey - 24); ctx.stroke();
    // grin + mouth
    ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ex - 10, ey + 52, 26, 0.2, Math.PI - 0.6); ctx.stroke();
    ctx.restore();
    mouth(ctx, GEO.MOUTH.B[0] - 6, GEO.MOUTH.B[1], 56, o);
    // burp cloud
    const b = t - ev.burp; if (b >= 0.05 && b < 0.8) { ctx.globalAlpha = 1 - b / 0.8; for (let k = 0; k < 3; k++) { G.ellipse(ctx, GEO.MOUTH.B[0] + 40 + b * 120 + k * 30, GEO.MOUTH.B[1] - 40 - b * 80 - k * 22, 24 + k * 6, 18 + k * 4, { fill: '#E8E2C8', seed: 130 + k, lw: 3 }); } ctx.globalAlpha = 1; }
    plate(ctx, 'Banco', 230, 462);
  }

  // ---------- F2: Comisiones (a little rat in a tie that bites a chunk off every coin) ----------
  function comisiones(ctx, t) {
    const o = openAt(NIBS, t), bob = Math.sin(t * lp(5)) * 4;
    const x = 822, y = GEO.NIB + 10 + bob;
    ctx.save(); ctx.translate(x, y);
    // tail
    ctx.strokeStyle = '#C98C9A'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-90, 40); ctx.quadraticCurveTo(-170, 50 + Math.sin(t * lp(4)) * 20, -180, -10); ctx.stroke();
    // body + tie
    G.ellipse(ctx, -40, 30, 75, 55, { fill: '#9AA1A8', seed: 141, lw: 5 });
    ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(-20, -10); ctx.lineTo(-34, 40); ctx.lineTo(-20, 58); ctx.lineTo(-6, 40); ctx.fill();
    // head leaning to the pipe
    ctx.rotate(-0.1 - o * 0.12);
    for (const ex of [-30, 20]) G.ellipse(ctx, ex, -70, 26, 26, { fill: '#C98C9A', seed: 142 + ex, lw: 4 });
    G.ellipse(ctx, 20, -20, 70, 52, { fill: '#AEB5BC', seed: 144, lw: 5 });
    ctx.fillStyle = '#E58BA0'; ctx.beginPath(); ctx.arc(86, -24, 10, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, 30, -40, 18, 10, { look: 1 });
    // buck teeth that chomp
    ctx.fillStyle = '#FFF'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillRect(62, -6 + o * 8, 12, 22); ctx.strokeRect(62, -6 + o * 8, 12, 22);
    ctx.fillRect(74, -6 + o * 8, 12, 22); ctx.strokeRect(74, -6 + o * 8, 12, 22);
    ctx.restore();
    // crumbs of gold when it bites
    for (const e of NIBS) { const u = ((t - e) % D + D) % D; if (u < 0.5) { ctx.fillStyle = GOLD; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(880 - k * 14, GEO.NIB + u * 160 + k * 6, 4, 0, Math.PI * 2); ctx.fill(); } } }
    plate(ctx, 'Comisiones', 250, 735);
  }

  // ---------- F3: Cuota de manejo (an envelope; the flap is its mouth) ----------
  function cuota(ctx, t) {
    const o = openAt(ARR.C, t), bob = Math.sin(t * lp(4.4) + 1) * 4;
    ctx.save(); ctx.translate(0, bob);
    const x0 = 290, x1 = 590, y0 = 860, y1 = 1020;
    G.rrect(ctx, x0, y0, x1 - x0, y1 - y0, 10, { fill: '#F4EBD3', seed: 151, lw: 6 });
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo((x0 + x1) / 2, 950); ctx.lineTo(x1, y1); ctx.stroke();
    // flap swings up like a jaw
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(-o * 0.25);
    G.poly(ctx, [[0, 0], [x1 - x0, 0], [(x1 - x0) / 2, 80]], { fill: '#E8DCBC', seed: 152, lw: 5, step: 12 });
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc((x1 - x0) / 2, 60, 16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    eyes(ctx, 470, 930, 30, 15, { look: 1 });
    ctx.restore();
    mouth(ctx, GEO.MOUTH.C[0] - 14, GEO.MOUTH.C[1] + bob, 50, o);
    plate(ctx, 'Cuota manejo', 190, 992);
  }

  // ---------- F4: you, feeding the slot; then waiting; then the magnifying glass ----------
  const deposit = (t) => { let r = 0; for (const e of DEPS) for (const off of [0, D]) { const x = e + off - t; if (x >= 0 && x < 0.22) r = Math.max(r, 1 - x / 0.22); const y = t - e - off; if (y >= 0 && y < 0.08) r = Math.max(r, 1 - y / 0.08); } return r; };
  function slot(ctx) {
    G.rrect(ctx, GEO.X - 70, GEO.BOT - 10, 140, 130, 10, { fill: '#5E6B75', seed: 161, lw: 5 });
    ctx.fillStyle = INK; ctx.fillRect(GEO.X - 50, GEO.BOT + 50, 60, 10);
    ctx.fillStyle = '#4CC38A'; ctx.beginPath(); ctx.arc(GEO.X + 40, GEO.BOT + 30, 8, 0, Math.PI * 2); ctx.fill();
  }
  function tu(ctx, t) {
    const waiting = t >= ev.wait && t < ev.restart, landed = t >= S.ev.land && t < ev.restart, lupa = t >= ev.lupa && t < ev.lupaOff;
    const x = 650, feet = 1478, bounce = waiting ? 0 : Math.abs(Math.sin(t * lp(10.5))) * 6;
    const y = feet - bounce;
    // legs
    ctx.strokeStyle = '#3B4A6B'; ctx.lineWidth = 30; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 25, y - 150); ctx.lineTo(x - 35, y - 10); ctx.moveTo(x + 25, y - 150); ctx.lineTo(x + 35, y - 10); ctx.stroke();
    // torso
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 60, y - 140); ctx.lineTo(x - 50, y - 300); ctx.lineTo(x + 50, y - 300); ctx.lineTo(x + 60, y - 140); ctx.closePath(); ctx.fill(); ctx.stroke();
    // right arm: feeding the slot, or palm up waiting for the interest
    const sh = [x + 45, y - 280];
    let hand;
    if (waiting) hand = [830, 1262];
    else { const r = deposit(t); hand = [lerp(790, GEO.X - 60, r), lerp(1330, GEO.BOT + 52, r)]; }
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(lerp(sh[0], hand[0], 0.5), lerp(sh[1], hand[1], 0.5) + 30); ctx.lineTo(hand[0], hand[1]); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hand[0], hand[1], 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (!waiting && deposit(t) > 0.05 && deposit(t) < 0.999) coin(ctx, hand[0] + 6, hand[1] - 18, 0.9);
    // left arm: rests, or holds the magnifying glass
    const lh = lupa ? [800, 1205] : [x - 70, y - 160];
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x - 45, y - 280); ctx.lineTo(lupa ? 720 : x - 80, lupa ? 1220 : y - 220); ctx.lineTo(lh[0], lh[1]); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    // head
    const hx = x + (waiting ? 15 : 0), hy = y - 365;
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(hx, hy, 62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (lupa) { // deadpan
      eyes(ctx, hx + 14, hy - 6, 22, 11, { look: 1 }); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hx - 12, hy - 32); ctx.lineTo(hx + 30, hy - 26); ctx.moveTo(hx + 4, hy + 30); ctx.lineTo(hx + 40, hy + 30); ctx.stroke();
      const u = ((t - ev.lupa) * 1.2) % 1; ctx.fillStyle = `rgba(90,170,240,${1 - u})`; ctx.beginPath(); ctx.ellipse(hx - 50, hy - 20 + u * 50, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
    } else if (landed) { eyes(ctx, hx + 14, hy - 8, 22, 13, { wide: true, look: 1 }); mouth(ctx, hx + 18, hy + 30, 26, 0.7, false); }
    else if (waiting) { eyes(ctx, hx + 14, hy - 14, 22, 12, { look: 0.8 }); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hx + 18, hy + 18, 20, 0.15, Math.PI - 0.15); ctx.stroke(); }
    else { eyes(ctx, hx + 14, hy - 8, 22, 12, { look: 1 }); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hx + 16, hy + 16, 16, 0.2, Math.PI - 0.2); ctx.stroke(); }
    // the tiny interest coin in your palm
    if (landed) { coin(ctx, 830, 1238, 0.22); if (!lupa) { ctx.strokeStyle = GOLD; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + t * 4; ctx.beginPath(); ctx.moveTo(830 + Math.cos(a) * 12, 1238 + Math.sin(a) * 12); ctx.lineTo(830 + Math.cos(a) * 24, 1238 + Math.sin(a) * 24); ctx.stroke(); } } }
    if (lupa) { // magnifying glass: the coin is still tiny
      const lx = 830, ly = 1150, a = ease.outBack(clamp((t - ev.lupa) / 0.3));
      ctx.save(); ctx.translate(lx, ly); ctx.scale(a, a);
      ctx.strokeStyle = WOOD_D; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-40, 60); ctx.lineTo(-80, 110); ctx.stroke();
      ctx.fillStyle = 'rgba(220,240,255,0.85)'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      coin(ctx, 0, 6, 0.5); // ×2.3 magnified... still smaller than one real coin
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-36, -40, 18, 8, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    plate(ctx, 'Tú', 520, 1468);
  }

  // the interest coin: spat out by the Bank, down the pipe, with a spotlight and its own little sign
  function interes(ctx, t) {
    const u = t - ev.drop; if (u < 0 || t >= S.ev.land) return;
    const [x, y] = along(S.GEO.down, u * 1400);
    const g = ctx.createRadialGradient(x, y, 0, x, y, 120); g.addColorStop(0, 'rgba(255,240,170,0.55)'); g.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 120, 0, Math.PI * 2); ctx.fill();
    coin(ctx, x, y, 0.22, u * 10);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + u * 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); ctx.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x - 70, y); ctx.stroke();
    plate(ctx, 'Intereses', x - 175, y + 14);
  }
  function interesSign(ctx, t) { if (t >= S.ev.land && t < ev.lupa) plate(ctx, 'Intereses', 830, 1180); }

  function pipes(ctx) {
    const seg = (pts, w) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = PIPE_E; ctx.lineWidth = w + 10; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.strokeStyle = PIPE; ctx.lineWidth = w; ctx.stroke(); };
    seg([[GEO.X, GEO.BOT], [GEO.X, GEO.TOP], [GEO.MOUTH.B[0] + 30, GEO.TOP]], 52);
    seg([[GEO.X, GEO.MOUTH.C[1]], [GEO.MOUTH.C[0] + 30, GEO.MOUTH.C[1]]], 52);
  }
  function coins(ctx, t) {
    for (const c of S.COINS) for (const off of [0, D]) {
      const u = t - c.e - off; if (u < 0 || u * GEO.SPEED > GEO.len(c.P)) continue;
      const [x, y] = along(c.P, u * GEO.SPEED); coin(ctx, x, y, 0.95, u * 8, c.nib != null && y < GEO.NIB);
    }
  }

  Studio.film({
    draw(ctx, t) {
      building(ctx, t); lights(ctx, t);
      cuota(ctx, t);
      pipes(ctx);
      comisiones(ctx, t);
      banco(ctx, t);
      slot(ctx);
      coins(ctx, t);
      tu(ctx, t);
      interes(ctx, t); interesSign(ctx, t);
      const sp = t - S.ev.land;
      if (sp >= 0 && sp < 0.25) { ctx.fillStyle = `rgba(255,236,160,${0.45 * (1 - sp / 0.25)})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0.12, vignette: 0.12, grain: 0.02 },
    fadeOut: 0,
  });
})();
