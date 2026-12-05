// THE FILM — "¿A dónde se va tu sueldo?": a building in cross-section. You pedal, coins climb a glass pipe,
// the Card, the Rent and the Cravings eat them; one coin reaches Pancho... and the Card's tongue steals it. Loops.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.KIT;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  // loop-safe frequency: every oscillation completes whole cycles in DURATION, so the last frame meets the first
  const lp = (k) => Math.max(1, Math.round(k * S.DURATION / (2 * Math.PI))) * 2 * Math.PI / S.DURATION;
  const ev = S.ev;
  const INK = '#2A2320', GOLD = '#F7C948', GOLD_D = '#D9A21B', CREAM = '#FFF6E4', WOOD = '#9A6A43', WOOD_D = '#6E4A2E';
  const PIPE = 'rgba(200,225,235,0.55)', PIPE_E = '#7C96A3';

  // ---------- layout ----------
  const FLOORS = [ // y0, y1, wall colour
    [225, 500, '#E9E2F7'], [510, 770, '#F7E7D6'], [780, 1030, '#E2F2E9'], [1040, 1500, '#DCE7F5'],
  ];
  const { TUBE_X, LOW_Y, MOUTH } = S.GEO;
  const pathFor = (d) => { const [mx, my] = MOUTH[d]; return [[455, 1287], [455, LOW_Y], [TUBE_X, LOW_Y], [TUBE_X, my], [mx + 40, my], [mx, my]]; };
  const SPEED = 1100;
  const segLen = (P) => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
  const along = (P, d) => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l) return [lerp(P[i - 1][0], P[i][0], d / l), lerp(P[i - 1][1], P[i][1], d / l)]; d -= l; } return P[P.length - 1]; };
  const COINS = []; // every coin of the loop, plus the previous loop's tail so frame 0 == frame 300
  S.EMIT.forEach((e, i) => { const d = S.DEST[i % S.DEST.length], P = pathFor(d), L = segLen(P); for (const off of [0, -S.DURATION, S.DURATION]) COINS.push({ e: e + off, d, P, L, arr: e + off + L / SPEED }); });
  const openness = (d, t) => { let o = 0; for (const c of COINS) if (c.d === d) { const x = t - c.arr; if (x > -0.22 && x < 0.18) o = Math.max(o, x < 0 ? 1 + x / 0.22 : 1 - x / 0.18); } return clamp(o); };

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

  // ---------- the eaters ----------
  function tarjeta(ctx, t) { // the Card: a fat purple card on a pile of coins, mouth facing the pipe
    const o = Math.max(openness('T', t), t > ev.tongue && t < ev.gulp ? 1 : 0, t >= ev.gulp && t < ev.gulp + 0.3 ? 1 - (t - ev.gulp) / 0.3 : 0);
    for (let i = 0; i < 26; i++) coin(ctx, 330 + (i % 13) * 26 + (i > 12 ? 13 : 0), 478 - (i > 12 ? 18 : 0), 0.8, i);
    const bob = Math.sin(t * lp(4)) * 4 + (t >= ev.gulp && t < ev.gulp + 0.4 ? -18 * Math.sin((t - ev.gulp) / 0.4 * Math.PI) : 0);
    ctx.save(); ctx.translate(540, 385 + bob); ctx.rotate(-0.05); ctx.scale(0.8, 0.8);
    G.rrect(ctx, -170, -100, 340, 200, 26, { fill: '#7B61E0', seed: 31, lw: 6 });
    ctx.fillStyle = '#5A43B8'; ctx.fillRect(-166, -56, 332, 30);
    G.rrect(ctx, -140, -10, 60, 44, 8, { fill: GOLD, seed: 32, lw: 4 });
    eyes(ctx, -10, -120, 34, 22, { look: 1, wide: t > ev.clin - 0.2 && t < ev.tongue + 0.1 });
    // angry brows
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-60, -158); ctx.lineTo(-22, -146); ctx.moveTo(40, -146); ctx.lineTo(78, -158); ctx.stroke();
    mouth(ctx, 120, 30, 90, o);
    ctx.restore();
    plate(ctx, 'Tarjeta', 330, 400);
  }
  function arriendo(ctx, t) { // the Rent: a house with window-eyes and a door-mouth
    const o = openness('A', t), bob = Math.sin(t * lp(3.6) + 1) * 3;
    ctx.save(); ctx.translate(500, 700 + bob); ctx.scale(0.8, 0.8);
    G.poly(ctx, [[-150, -110], [0, -230], [150, -110]], { fill: '#D9534F', seed: 41, lw: 6, step: 14 });
    G.rrect(ctx, -125, -112, 250, 160, 6, { fill: '#F4D9A8', seed: 42, lw: 6 });
    eyes(ctx, 0, -60, 52, 24, { look: 1 });
    mouth(ctx, 75, 10, 70, o);
    ctx.restore();
    // a hand holding the key, stretching to the pipe
    plate(ctx, 'Arriendo', 500, 756);
  }
  function antojos(ctx, t) { // the Cravings: a phone with a burger on screen
    const o = openness('N', t), bob = Math.sin(t * lp(4.4) + 2) * 4;
    desk(ctx, 500, 975, 260);
    ctx.save(); ctx.translate(500, 905 + bob); ctx.rotate(0.06); ctx.scale(0.75, 0.75);
    G.rrect(ctx, -80, -140, 160, 270, 26, { fill: '#2F3A44', seed: 51, lw: 6 });
    ctx.fillStyle = '#FFD9A0'; ctx.fillRect(-62, -118, 124, 220);
    // burger
    ctx.fillStyle = '#E0A050'; ctx.beginPath(); ctx.arc(0, -40, 40, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#5C3A1E'; ctx.fillRect(-42, -40, 84, 14); ctx.fillStyle = '#7CC36A'; ctx.fillRect(-44, -26, 88, 8); ctx.fillStyle = '#E0A050'; ctx.fillRect(-40, -18, 80, 14);
    eyes(ctx, 0, 30, 26, 15, { look: 1 });
    mouth(ctx, 40, 78, 50, o, true);
    ctx.restore();
    plate(ctx, 'Antojos', 330, 900);
  }

  // ---------- you, on the coin bike ----------
  function ik(hx, hy, fx, fy, l1, l2) { // knee forward (+x)
    const dx = fx - hx, dy = fy - hy, d = Math.min(l1 + l2 - 1, Math.hypot(dx, dy));
    const a = Math.atan2(dy, dx), b = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
    return [hx + Math.cos(a - b) * l1, hy + Math.sin(a - b) * l1];
  }
  function tu(ctx, t) {
    ctx.save(); ctx.translate(370, 1470); ctx.scale(0.85, 0.85); ctx.translate(-370, -1470);
    const a = S.crank(t), sp = S.speed(t);
    const tired = t >= ev.stop && t < ev.restart;
    // bike
    ctx.strokeStyle = INK; ctx.lineCap = 'round';
    G.rrect(ctx, 200, 1440, 340, 30, 10, { fill: '#8C99A6', seed: 61, lw: 5 });
    ctx.lineWidth = 16; ctx.strokeStyle = '#E5484D';
    ctx.beginPath(); ctx.moveTo(300, 1245); ctx.lineTo(380, 1390); ctx.lineTo(470, 1170); ctx.moveTo(380, 1390); ctx.lineTo(470, 1340); ctx.moveTo(250, 1440); ctx.lineTo(380, 1390); ctx.lineTo(520, 1440); ctx.stroke();
    // flywheel full of coins
    ctx.save(); ctx.translate(470, 1340); ctx.rotate(a * 1.6);
    ctx.fillStyle = '#DDE6EC'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 85, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * Math.PI / 3) * 85, Math.sin(k * Math.PI / 3) * 85); ctx.stroke(); }
    for (let k = 0; k < 6; k++) coin(ctx, Math.cos(k * Math.PI / 3 + 0.5) * 55, Math.sin(k * Math.PI / 3 + 0.5) * 55, 0.7, k);
    ctx.restore();
    G.rrect(ctx, 255, 1232, 90, 22, 10, { fill: INK, seed: 62, lw: 3 }); // seat
    ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(470, 1170); ctx.lineTo(505, 1160); ctx.stroke(); // handlebar
    // crank + legs
    const cx = 380, cy = 1390, r = 40, p1 = [cx + Math.cos(a) * r, cy + Math.sin(a) * r], p2 = [cx - Math.cos(a) * r, cy - Math.sin(a) * r];
    const hip = [305, 1225], sh = [tired ? 330 : 360, tired ? 1105 : 1115], head = [tired ? 350 : 392, tired ? 1050 : 1048];
    for (const [p, col] of [[p2, '#3B4A6B'], [p1, '#4C5E86']]) {
      const kn = ik(hip[0], hip[1], p[0], p[1], 100, 100);
      ctx.strokeStyle = col; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(kn[0], kn[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(p[0] + 12, p[1] + 4, 22, 11, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    // torso (shirt + tie)
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(hip[0] - 30, hip[1] + 10); ctx.lineTo(sh[0] - 36, sh[1]); ctx.lineTo(sh[0] + 34, sh[1] + 6); ctx.lineTo(hip[0] + 38, hip[1] + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3A6FB0'; ctx.beginPath(); ctx.moveTo(sh[0], sh[1] + 6); ctx.lineTo(sh[0] - 8, sh[1] + 60); ctx.lineTo(sh[0] + 4, sh[1] + 72); ctx.lineTo(sh[0] + 12, sh[1] + 58); ctx.fill();
    // arms
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 22;
    const hand = tired ? [sh[0] + 40, sh[1] + 120] : [490, 1162 + Math.sin(a * 2) * 3];
    ctx.beginPath(); ctx.moveTo(sh[0] + 20, sh[1] + 20); ctx.lineTo(lerp(sh[0], hand[0], 0.55), lerp(sh[1], hand[1], 0.55) + 20); ctx.lineTo(hand[0], hand[1]); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#FFE0C8'; ctx.beginPath(); ctx.arc(hand[0], hand[1], 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // head
    const hb = sp > 0.5 ? Math.sin(a * 2) * 4 : 0;
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(head[0], head[1] + hb, 62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const happy = t >= ev.clin && t < ev.grab, shock = t >= ev.grab && t < ev.grab + 0.9;
    const hx = head[0] + 14, hy = head[1] + hb;
    if (tired && !happy && !shock) { eyes(ctx, hx, hy - 6, 22, 10, { shut: true }); mouth(ctx, hx + 4, hy + 30, 30, 0.6 + 0.2 * Math.sin(t * lp(6)), false); }
    else if (shock) { eyes(ctx, hx, hy - 8, 22, 13, { wide: true, look: 1 }); mouth(ctx, hx + 4, hy + 32, 30, 1, false); }
    else if (happy) { eyes(ctx, hx, hy - 6, 22, 10, { shut: true }); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hx + 4, hy + 18, 22, 0.2, Math.PI - 0.2); ctx.stroke(); }
    else { // pedalling hard: gritted teeth, wobbly eyes
      eyes(ctx, hx, hy - 8, 22, 12, { look: 0.5 });
      G.rrect(ctx, hx - 22, hy + 18, 48, 24, 6, { fill: '#FFF', seed: 63, lw: 4 }); ctx.strokeStyle = INK; ctx.lineWidth = 3; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(hx - 22 + k * 12, hy + 18); ctx.lineTo(hx - 22 + k * 12, hy + 42); ctx.stroke(); }
    }
    // sweat
    if (!happy) for (let k = 0; k < 2; k++) { const u = ((t * (tired ? 0.8 : 1.6) + k * 0.5) % 1); ctx.fillStyle = `rgba(120,190,240,${1 - u})`; ctx.beginPath(); ctx.ellipse(head[0] - 50 - k * 14, head[1] - 30 + u * 70, 7, 11, 0, 0, Math.PI * 2); ctx.fill(); }
    plate(ctx, 'Tú', 370, 1462);
    ctx.restore();
  }

  // ---------- pipes and coins ----------
  function pipes(ctx) {
    const seg = (pts, w) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = PIPE_E; ctx.lineWidth = w + 10; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.strokeStyle = PIPE; ctx.lineWidth = w; ctx.stroke(); };
    seg([[455, 1287], [455, LOW_Y], [TUBE_X, LOW_Y], [TUBE_X, MOUTH.T[1]]], 52);
    for (const d of ['A', 'N', 'T']) seg([[TUBE_X, MOUTH[d][1]], [MOUTH[d][0] + 60, MOUTH[d][1]]], 52);
  }
  function coins(ctx, t) {
    for (const c of COINS) { const u = t - c.e; if (u < 0 || t > c.arr) continue; const [x, y] = along(c.P, u * SPEED); coin(ctx, x, y, 0.95, u * 8); }
  }
  // the one coin that makes it to Pancho
  function lucky(ctx, t) {
    if (t < ev.roll || t >= ev.grab) return null;
    if (t < ev.hop) { const u = (t - ev.roll) / (ev.hop - ev.roll); coin(ctx, lerp(455, 700, ease.outQuad(u)), 1448, 1, u * 12); return null; }
    if (t < ev.clin) { const u = (t - ev.hop) / (ev.clin - ev.hop); coin(ctx, lerp(700, 800, u), lerp(1448, 1285, u) - Math.sin(u * Math.PI) * 120, 1, u * 10); return null; }
    return null;
  }

  // ---------- Pancho, the savings, and the tongue ----------
  const TONGUE = [[MOUTH.T[0] + 30, MOUTH.T[1] + 20], [TUBE_X, MOUTH.T[1] + 20], [TUBE_X, LOW_Y], [800, LOW_Y], [800, 1288]];
  function tongue(ctx, t) {
    if (t < ev.tongue || t > ev.gulp) return;
    const L = segLen(TONGUE);
    const ext = t < ev.grab ? ease.outCubic((t - ev.tongue) / (ev.grab - ev.tongue)) : 1 - ease.inCubic((t - ev.grab) / (ev.gulp - ev.grab));
    const n = 40, pts = []; for (let i = 0; i <= n; i++) pts.push(along(TONGUE, L * ext * i / n));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.strokeStyle = '#F07C9A'; ctx.lineWidth = 24; ctx.stroke();
    const tip = pts[pts.length - 1];
    if (t >= ev.grab) coin(ctx, tip[0], tip[1] + 8, 1, t * 6);
  }
  function pancho(ctx, t) {
    const happy = t >= ev.clin && t < ev.grab, shock = t >= ev.grab && t < ev.grab + 0.6, sad = t >= ev.grab + 0.6 && t < 9.6;
    const hop = happy ? Math.abs(Math.sin((t - ev.clin) * 9)) * 18 * Math.exp(-(t - ev.clin) * 2) : 0;
    K.pancho(ctx, { x: 800, y: 1468 - hop, s: 0.55, t: t * lp(3.4) / 3.4, look: shock ? 0.6 : 0, lookY: -0.5,
      eyes: happy ? 'happy' : shock ? 'wide' : sad ? 'cry' : 'normal', mouth: happy ? 'grin' : shock ? 'o' : sad ? 'sad' : 'smile',
      armL: happy ? 1.6 : 0.3, armR: happy ? 1.6 : shock ? 1.2 : 0.3, glow: happy ? 0.8 : 0, tears: sad ? 1 : 0, blush: 0.6 });
    plate(ctx, 'Ahorro', 690, 1212);
  }

  Studio.film({
    draw(ctx, t) {
      building(ctx, t);
      tarjeta(ctx, t); arriendo(ctx, t); antojos(ctx, t);
      pipes(ctx);
      tu(ctx, t);
      pancho(ctx, t);
      coins(ctx, t);
      lucky(ctx, t);
      tongue(ctx, t);
      // the clin flash: a little sparkle on Pancho's slot
      const sp = t - ev.clin;
      if (sp >= 0 && sp < 0.25) { ctx.fillStyle = `rgba(255,240,180,${0.45 * (1 - sp / 0.25)})`; ctx.fillRect(0, 0, W, H); }
      if (sp >= 0 && sp < 0.5) { ctx.save(); ctx.translate(800, 1270); ctx.rotate(sp * 3); ctx.fillStyle = `rgba(255,230,120,${1 - sp * 2})`; for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.fillRect(0, -4, 40 + sp * 120, 8); } ctx.restore(); }
    },
    post: { paper: 0.12, vignette: 0.12, grain: 0.02 },
    fadeOut: 0,
  });
})();
