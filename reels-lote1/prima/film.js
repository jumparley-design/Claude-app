// THE FILM — Plata con Patas, cap. 2 (corto): "Llegó la Prima". Every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.KIT, BB = globalThis.BABBLE;
  const { BEAT, ev, T, clock } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const { INK, RED, FLOOR } = K;
  const GOLD = '#F7C948', GOLD_D = '#D99A1E', MINT = '#BFE9D6';
  const PX = 280, QX = 680; // Pancho, La Prima

  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));
  const between = (t, a, b) => t >= a && t < b;
  const talk = (who, t) => BB.mouth(S.lines, who, t);
  const line = (id) => S.lines.find((l) => l.id === id);
  const say = (ctx, id, x, y, tx, ty, t, size = 54) => { const l = line(id); K.bubble(ctx, l.text, x, y, tx, ty, t, l.t - 0.05, l.end + 0.3, size); };
  const land = (t) => Math.max(0, 1 - clock.phase(t) * 5);

  // ---------- La Prima: golden envelope with a red bow ----------
  function prima(ctx, o) {
    const { x, y, s = 1, rem = 1, t = 0, eyes = 'happy', talk: tk = 0, sq = 0, alpha = 1 } = o;
    if (rem <= 0.02) return;
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.translate(x, y); ctx.scale(s * (1 + sq * 0.12), s * (1 - sq * 0.12));
    const NW = 290, NH = 190, top = -250, w = NW * rem, x0 = -NW / 2, cx = x0 + w / 2;
    ctx.fillStyle = 'rgba(60,40,10,0.18)'; ctx.beginPath(); ctx.ellipse(cx, 4, 100 * Math.max(0.4, rem), 13, 0, 0, Math.PI * 2); ctx.fill();
    for (const s2 of [-1, 1]) { // legs
      const lx = cx + s2 * Math.min(45, w * 0.25), sw = Math.sin(t * 10 + (s2 > 0 ? Math.PI : 0)) * 6;
      G.line(ctx, [[lx, top + NH - 4], [lx + sw, -8]], { lw: 8, seed: 41 + s2, step: 12 });
      G.ellipse(ctx, lx + sw + s2 * 10, -4, 22, 11, { fill: INK, seed: 43 + s2, lw: 2 });
    }
    // sparkle halo
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + t * 2, r = 190 + 14 * Math.sin(t * 6 + i);
      G.star(ctx, cx + Math.cos(a) * r, top + NH / 2 + Math.sin(a) * r * 0.7, 12 + 5 * Math.sin(t * 8 + i), { fill: '#FFF4B8', seed: 170 + i });
    }
    const pts = [[x0, top], [x0 + w, top]];
    if (rem < 0.999) for (let i = 1; i < 8; i++) pts.push([x0 + w + (i % 2 ? -12 : 4), top + NH * i / 8]);
    pts.push([x0 + w, top + NH], [x0, top + NH]);
    G.poly(ctx, pts, { fill: GOLD, seed: 150, lw: 5, step: 18 });
    ctx.save(); ctx.beginPath(); ctx.rect(x0, top, w, NH); ctx.clip();
    G.line(ctx, [[x0 + 4, top + 4], [0, top + NH * 0.55], [x0 + NW - 4, top + 4]], { lw: 5, color: GOLD_D, seed: 151, step: 12 });
    ctx.fillStyle = RED; ctx.fillRect(-14, top, 28, NH);
    ctx.restore();
    // bow
    if (rem > 0.45) {
      G.ellipse(ctx, -34, top - 16, 36, 22, { fill: RED, seed: 152, lw: 4 });
      G.ellipse(ctx, 34, top - 16, 36, 22, { fill: RED, seed: 153, lw: 4 });
      G.ellipse(ctx, 0, top - 12, 14, 14, { fill: '#B8323A', seed: 154, lw: 4 });
    }
    // face
    const fs = clamp(0.5 + rem * 0.6, 0.55, 1);
    ctx.save(); ctx.translate(cx, top + NH * 0.62); ctx.scale(fs, fs);
    for (const s2 of [-1, 1]) {
      const ex = s2 * 46;
      if (eyes === 'happy') G.line(ctx, [[ex - 16, 4], [ex, -10], [ex + 16, 4]], { lw: 7, seed: 155 + s2, step: 6 });
      else if (eyes === 'sad') { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex, 0, 10, 13, 0, 0, Math.PI * 2); ctx.fill(); G.line(ctx, [[ex + s2 * 18, -16], [ex - s2 * 14, -26]], { lw: 5, seed: 157 + s2, step: 8 }); }
      else { G.ellipse(ctx, ex, 0, 16, 19, { fill: '#FFFFFF', seed: 159 + s2, lw: 4 }); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex, 2, 8, 0, Math.PI * 2); ctx.fill(); }
    }
    if (tk > 0.06) G.ellipse(ctx, 0, 34, 14 + 6 * tk, 5 + 18 * tk, { fill: '#7A2E45', seed: 161, lw: 4 });
    else if (eyes === 'sad') G.line(ctx, [[-20, 40], [0, 30], [20, 40]], { lw: 6, seed: 162, step: 6 });
    else { const p = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; p.push([-24 * Math.cos(a), 26 + 16 * Math.sin(a)]); } G.shape(ctx, p, { fill: '#7A2E45', seed: 163, lw: 4 }); }
    ctx.restore();
    ctx.restore();
  }

  // ---------- Visa-lentina: a flirty credit card ----------
  function visa(ctx, o) {
    const { x, y, s = 1, t = 0, talk: tk = 0, rot = 0 } = o;
    ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 10); ctx.rotate(rot + Math.sin(t * 2) * 0.05); ctx.scale(s, s);
    G.rrect(ctx, -150, -95, 300, 190, 26, { fill: '#B07CE8', seed: 180, lw: 5 });
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-140, 30, 280, 26);
    G.rrect(ctx, -120, -60, 56, 42, 8, { fill: GOLD, seed: 181, lw: 3 });
    for (const s2 of [-1, 1]) {
      const ex = 30 + s2 * 44;
      G.ellipse(ctx, ex, -30, 17, 20, { fill: '#FFFFFF', seed: 182 + s2, lw: 4 });
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex - 4, -26, 8, 0, Math.PI * 2); ctx.fill();
      for (let k = 0; k < 3; k++) G.line(ctx, [[ex - 14 + k * 12, -48], [ex - 18 + k * 14, -64]], { lw: 4, seed: 184 + k + s2, step: 6 });
    }
    // lips
    if (tk > 0.06) G.ellipse(ctx, 30, 20, 18, 5 + 14 * tk, { fill: '#E0336A', seed: 188, lw: 4 });
    else { G.ellipse(ctx, 30, 18, 22, 10, { fill: '#E0336A', seed: 189, lw: 4 }); G.line(ctx, [[10, 18], [50, 18]], { lw: 3, seed: 190, step: 6 }); }
    ctx.restore();
  }

  // ---------- a piggy jar that fills up ----------
  function jar(ctx, o) {
    const { x, y, fill = 0, pct, label, t = 0, pop = 0, color = '#7CCB9E' } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + pop * 0.12, 1 - pop * 0.08);
    const w = 220, h = 250;
    G.rrect(ctx, -w / 2, -h, w, h, 34, { fill: 'rgba(235,250,255,0.55)', seed: 200 + Math.round(x), lw: 6 });
    ctx.save();
    ctx.beginPath(); ctx.rect(-w / 2 + 8, -h + 8, w - 16, h - 14); ctx.clip();
    const lvl = -6 - (h - 30) * fill;
    ctx.fillStyle = color; ctx.fillRect(-w / 2, lvl, w, h);
    ctx.fillStyle = GOLD;
    for (let i = 0; i < Math.round(fill * 9); i++) { ctx.beginPath(); ctx.ellipse(-70 + (i % 4) * 46, -24 - Math.floor(i / 4) * 30, 20, 9, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    G.rrect(ctx, -w / 2, -h, w, h, 34, { fill: 'rgba(0,0,0,0)', seed: 200 + Math.round(x), lw: 6 });
    G.rrect(ctx, -w / 2 - 12, -h - 22, w + 24, 30, 10, { fill: '#E9B4C4', seed: 210 + Math.round(x), lw: 5 });
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-w / 2 + 22, -h + 30, 14, h - 70);
    if (pct) G.text(ctx, pct, 0, -h - 70, { size: 76, fam: 'Bungee', weight: 400, color: INK, align: 'center', stroke: '#FFFFFF', strokeW: 10 });
    if (label) label.forEach((l, i) => G.text(ctx, l, 0, -h + 70 + i * 50, { size: 40, fam: 'Bungee', weight: 400, color: '#FFFFFF', align: 'center', stroke: INK, strokeW: 9 }));
    ctx.restore();
  }

  function hud(ctx, t) {
    const y = SAFE.y + 30;
    G.rrect(ctx, SAFE.x, y, SAFE.w, 110, 22, { fill: '#FFFDF6', seed: 150, lw: 5 });
    G.text(ctx, 'PRIMA', SAFE.x + 30, y + 74, { size: 50, fam: 'Bungee', weight: 400, color: GOLD_D, boil: 0.2 });
    const bx = SAFE.x + 250, bw = SAFE.w - 280, by = y + 36, r = remAt(t);
    ctx.fillStyle = '#EFE4D6'; ctx.fillRect(bx, by, bw, 40);
    ctx.fillStyle = r < 0.3 ? RED : r < 0.6 ? '#F2A33B' : '#5CB85C'; ctx.fillRect(bx, by, bw * r, 40);
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(bx, by, bw, 40);
    G.text(ctx, Math.round(r * 100) + '%', bx + bw / 2, by + 32, { size: 32, fam: 'Inter', weight: 800, color: INK, align: 'center', boil: 0 });
  }
  function remAt(t) {
    let v = 1;
    for (let i = 1; i < S.remain.length; i++) { const [t0, r] = S.remain[i], prev = S.remain[i - 1][1]; if (t >= t0) v = lerp(prev, r, ease.outCubic(clamp((t - t0) / 0.25))); }
    return v;
  }
  const punch = (t, hits, amt = 0.07) => hits.reduce((z, h) => z + (t >= h ? amt * Math.exp(-(t - h) * 7) : 0), 0);

  // ---------- scene A: the room, the prima arrives and December eats it ----------
  function sceneParty(ctx, t, { rewound = false } = {}) {
    const z = 1 + punch(t, [ev.land, ...ev.cuts]) + 0.04 * clamp(t / T(2));
    ctx.save(); ctx.translate(W / 2, 1150); ctx.scale(z, z); ctx.translate(-W / 2, -1150);
    K.room(ctx, t);
    const tt = rewound ? ev.land + 0.9 : t;
    // La Prima falls from the ceiling and lands with a squash
    const fall = clamp((tt - (ev.land - 0.45)) / 0.45);
    const qy = tt < ev.land ? lerp(-200, FLOOR, ease.inQuad(fall)) : FLOOR - (tt < T(1) ? 0 : Math.abs(hop(tt, 26)));
    const sq = tt >= ev.land ? Math.exp(-(tt - ev.land) * 8) : 0;
    const rem = rewound ? 1 : remAt(t);
    prima(ctx, { x: QX, y: qy, s: 1, rem, t, sq, eyes: rem < 0.4 ? 'sad' : 'happy', talk: talk('prima', t) });
    // the gang: Visa-lentina floats in, ants march in
    if (!rewound && t >= ev.gang) {
      const u = ease.outBack(clamp((t - ev.gang) / 0.5), 1.6);
      visa(ctx, { x: lerp(W + 250, 860, u), y: 880, s: 0.8, t, talk: talk('visa', t), rot: -0.12 });
      for (let i = 0; i < 4; i++) {
        const t0 = T(2, 2) + i * 0.22, a = clamp((t - t0) / 0.6);
        const grab = t >= ev.cuts[i];
        const ax = lerp(-80, 70 + i * 70, ease.outCubic(a)) + (grab ? 0 : 0);
        K.ant(ctx, { x: ax, y: FLOOR + 70 - (grab ? Math.abs(hop(t, 30)) : 0), s: 1.1, t, item: ['coffee', 'bag', 'phone', 'bag'][i], carry: grab, i });
      }
    }
    // Pancho
    const happy = rewound || t < ev.cuts[1];
    const k = land(t) * 0.5;
    K.pancho(ctx, {
      x: PX, y: FLOOR - (t >= T(1) && happy && !rewound ? Math.abs(hop(t, 34)) : 0), s: 1.05, sy: 1 - 0.07 * k, sx: 1 + 0.05 * k, t,
      eyes: t < ev.land && !rewound ? 'wide' : happy ? 'happy' : 'wide', mouth: happy ? 'grin' : 'o', lookY: t < ev.land ? -1 : 0, look: 1,
      armL: happy ? 1.2 + hop(t, 0.4) : -0.2, armR: happy ? 1.2 + hop(t, 0.4) : 0.9, blush: happy ? 1 : 0.2, brows: happy ? null : 'worried', talk: talk('pancho', t),
    });
    ctx.restore();
    if (rewound) return;
    if (t >= ev.gang) hud(ctx, t);
    K.bigText(ctx, 'POV: te llegó la PRIMA', W / 2, SAFE.y + 90, t, -0.2, T(1, 3.6), { size: 80, maxW: 820, color: GOLD, pop: false });
    say(ctx, 'prima', 300, 720, PX + 40, FLOOR - 400, t, 70);
    say(ctx, 'vengo', 640, 720, QX, FLOOR - 300, t, 54);
    say(ctx, 'gozo', 330, 760, PX + 40, FLOOR - 400, t, 54);
    say(ctx, 'cuotas', 720, 640, 860, 800, t, 50);
    say(ctx, 'natilla', 360, 1180, 200, FLOOR - 20, t, 48);
    ev.cuts.forEach((c, i) => K.stamp(ctx, S.cutsLabel[i], W / 2 + (i % 2 ? 120 : -120), 420 + i * 95, t, c, ev.enero - 0.05, { size: 56, rot: i % 2 ? 0.08 : -0.08 }));
  }

  // ---------- scene B: January ----------
  function sceneEnero(ctx, t) {
    const z = 1.0 + 0.1 * ease.outCubic(clamp((t - ev.enero) / 1.8));
    ctx.save(); ctx.translate(PX + 80, 1150); ctx.scale(z, z); ctx.translate(-PX - 80, -1150);
    K.room(ctx, t, { night: 1 });
    K.house(ctx, { x: 800, y: FLOOR + 10, s: 0.95, t, talk: talk('arriendo', t) });
    K.envelope(ctx, { x: 560, y: FLOOR + 90, s: 1.1, label: 'SOAT', color: '#9FD3F0', t, i: 1 });
    K.envelope(ctx, { x: 980, y: FLOOR + 110, s: 1, label: 'LUZ', color: '#FFE08A', t, i: 2 });
    K.pancho(ctx, { x: PX, y: FLOOR, s: 1.05, thin: 0.8, t, eyes: t > T(4, 2) ? 'cry' : 'wide', mouth: 'sad', tears: t > T(4, 2) ? 1 : 0, armL: -0.5, armR: -0.5, blush: 0, talk: talk('pancho', t) });
    ctx.restore();
    const g = ctx.createRadialGradient(PX, 1200, 200, PX, 1200, 1100);
    g.addColorStop(0, 'rgba(10,10,40,0)'); g.addColorStop(1, 'rgba(10,10,40,0.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    K.stamp(ctx, 'ENERO', W / 2, SAFE.y + 120, t, ev.enero, ev.rewind, { size: 130, color: '#FFFFFF', rot: -0.05 });
    K.card(ctx, 'Mientras tanto, en enero...', W / 2, SAFE.y + 240, t, ev.enero + 0.15, ev.rewind - 0.1, { size: 50, rot: 0.02 });
    say(ctx, 'mijo', 760, 1010, 800, FLOOR - 330, t, 56);
    K.bigText(ctx, '¡Se me fue por la rendija!', W / 2, 640, t, line('rendija').t, ev.rewind - 0.05, { size: 66, color: '#FFE27A', maxW: 880 });
  }

  function vhs(ctx, t) {
    ctx.fillStyle = 'rgba(20,20,40,0.35)'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { const yy = (i * 237 + t * 2400) % H; ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, yy, W, 10 + (i % 3) * 6); }
    const bx = W / 2 - 200, by = 640;
    ctx.fillStyle = '#FFFFFF';
    for (const o of [0, 70]) { ctx.beginPath(); ctx.moveTo(bx + o + 70, by - 45); ctx.lineTo(bx + o, by); ctx.lineTo(bx + o + 70, by + 45); ctx.fill(); }
    G.text(ctx, 'REBOBINANDO', bx + 160, by + 24, { size: 58, fam: 'Bungee', weight: 400, color: '#FFFFFF', stroke: INK, strokeW: 10 });
  }

  // ---------- scene C: the plan, three jars ----------
  const JARS = [
    { x: 215, pct: '50%', label: ['DEUDAS', 'O AHORRO'], color: '#7CCB9E' },
    { x: 540, pct: '30%', label: ['GOZAR', 'DICIEMBRE'], color: '#F6A9BC' },
    { x: 865, pct: '20%', label: ['CUESTA', 'DE ENERO'], color: '#8EC5F0' },
  ];
  const JY = 1480, FROMY = 860;
  function scenePlan(ctx, t) {
    const z = 1 + punch(t, ev.jars, 0.05);
    ctx.save(); ctx.translate(W / 2, 1100); ctx.scale(z, z); ctx.translate(-W / 2, -1100);
    ctx.fillStyle = MINT; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, 900); ctx.rotate(t * 0.15);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0)'; const a0 = i / 16 * Math.PI * 2, a1 = (i + 1) / 16 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 1800, Math.sin(a0) * 1800); ctx.lineTo(Math.cos(a1) * 1800, Math.sin(a1) * 1800); ctx.fill(); }
    ctx.restore();
    const done = ev.jars.filter((j) => t >= j).length;
    // the prima, above Pancho, shrinks a third at a time
    const remP = 1 - ev.jars.reduce((s, j, i) => s + (t >= j - 0.35 ? [0.5, 0.3, 0.2][i] : 0), 0);
    K.pancho(ctx, { x: W / 2, y: 1070 - Math.abs(hop(t, 18)), s: 0.74, t, eyes: done === 3 ? 'happy' : 'normal', mouth: 'grin', armL: 1.6, armR: 1.6, blush: 1, look: 0, lookY: 1, talk: talk('pancho', t) });
    prima(ctx, { x: W / 2, y: FROMY - 60, s: 0.8, rem: Math.max(0.03, remP), t, eyes: 'happy' });
    JARS.forEach((J, i) => {
      const tj = ev.jars[i], f = t >= tj ? ease.outCubic(clamp((t - tj) / 0.5)) * [0.85, 0.6, 0.45][i] : 0;
      const pop = t >= tj ? Math.exp(-(t - tj) * 9) : 0;
      jar(ctx, { x: J.x, y: JY, fill: f, pct: t >= tj ? J.pct : null, label: J.label, t, pop, color: J.color });
      // a mini envelope flies from the prima into the jar
      if (between(t, tj - 0.35, tj)) {
        const u = (t - (tj - 0.35)) / 0.35;
        const ex = lerp(W / 2, J.x, u), ey = lerp(FROMY - 120, JY - 160, u) - Math.sin(Math.PI * u) * 260;
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(u * 6);
        G.rrect(ctx, -50, -32, 100, 64, 6, { fill: GOLD, seed: 230 + i, lw: 4 }); ctx.fillStyle = RED; ctx.fillRect(-6, -32, 12, 64);
        ctx.restore();
      }
      if (t >= tj) G.text(ctx, '¡CLIN!', J.x, JY - 380 - (t - tj) * 120, { size: 54, fam: 'Bungee', weight: 400, color: GOLD, stroke: INK, strokeW: 10, align: 'center', alpha: 1 - clamp((t - tj - 0.4) / 0.3) });
    });
    ctx.restore();
    K.stamp(ctx, 'PLAN:', W / 2, SAFE.y + 90, t, ev.split, ev.wink, { size: 80, color: '#2F7D3A', rot: -0.05 });
    K.card(ctx, 'Antes de gastarla, pártela en 3', W / 2, SAFE.y + 170, t, ev.split + 0.25, ev.dato - 0.1, { size: 54, maxW: 760, rot: -0.02 });
    K.card(ctx, 'La prima se paga a más tardar el 20 de diciembre.', W / 2, SAFE.y + 170, t, ev.dato, ev.wink, { size: 46, maxW: 760, rot: 0.02, hi: '20 de diciembre' });
    if (t > ev.jars[0]) G.text(ctx, 'Porcentajes de ejemplo: ajústalos a tu vida.', W / 2, 1530, { size: 30, fam: 'Inter', weight: 700, color: '#3B5B4C', align: 'center', boil: 0, alpha: clamp((t - ev.jars[0]) * 3) });
    say(ctx, 'tres', 640, 560, W / 2 + 40, 840, t, 52);
  }

  // ---------- outro ----------
  function sceneOutro(ctx, t) {
    ctx.fillStyle = '#FFE08A'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, 1160); ctx.rotate((t - ev.wink) * 0.3);
    for (let i = 0; i < 20; i++) { ctx.fillStyle = i % 2 ? '#FFD15C' : '#FFC03D'; const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 1800, Math.sin(a0) * 1800); ctx.lineTo(Math.cos(a1) * 1800, Math.sin(a1) * 1800); ctx.fill(); }
    ctx.restore();
    const k = t - ev.wink, s = 1.15 * (0.6 + 0.4 * ease.outBack(clamp(k / 0.4), 2.5)), sq = land(t) * 0.5;
    K.pancho(ctx, { x: W / 2, y: 1400 - hop(t, 16), s, sy: 1 - 0.08 * sq, sx: 1 + 0.06 * sq, eyes: k < 0.25 ? 'happy' : 'wink', mouth: 'grin', armR: 1.7 + hop(t, 0.2), armL: 0.5 + hop(t, 0.3), blush: 1, t, glow: 0.6, talk: talk('pancho', t) });
    K.bigText(ctx, 'Clin clin, aprendí.', W / 2, SAFE.y + 130, t, ev.wink, 99, { size: 78 });
    K.card(ctx, '¿En qué se te va la prima a ti? Comenta abajo', W / 2, SAFE.y + 250, t, ev.wink + 0.6, 99, { size: 46, maxW: 720, rot: -0.02 });
    G.text(ctx, '@plataconpatas', W / 2, 1470, { size: 54, fam: 'Inter', weight: 800, color: INK, align: 'center', alpha: clamp((t - ev.wink - 0.8) / 0.3), boil: 0 });
    G.confetti(ctx, t, ev.wink, { n: 90, seed: 5, spawn: 1.5 });
  }

  Studio.film({
    draw(ctx, t) {
      let shake = 0;
      for (const h of [ev.land, ...ev.cuts, ev.enero, ...ev.jars]) if (t >= h) shake = Math.max(shake, 14 * Math.exp(-(t - h) * 10));
      ctx.save();
      ctx.translate(U.noise1(t * 30, 1) * shake, U.noise1(t * 30, 2) * shake);
      const w0 = ev.split - 0.25;
      if (t < ev.enero) sceneParty(ctx, t);
      else if (t < ev.rewind) sceneEnero(ctx, t);
      else if (t < w0) { sceneParty(ctx, t, { rewound: true }); if (t < ev.rewind + 0.9) vhs(ctx, t); else { G.text(ctx, 'DICIEMBRE (otra vez)', W / 2, SAFE.y + 110, { size: 60, fam: 'Bungee', weight: 400, color: INK, align: 'center', stroke: '#FFFFFF', strokeW: 10 }); } }
      else if (t < ev.split) { // whip-pan into the plan
        const u = ease.inCubic((t - w0) / 0.25);
        for (let k = 0; k < 3; k++) {
          ctx.save(); ctx.globalAlpha = k ? 0.25 : 1; ctx.translate(-u * W - k * 40 * u, 0); sceneParty(ctx, t, { rewound: true }); ctx.restore();
          ctx.save(); ctx.globalAlpha = k ? 0.25 : 1; ctx.translate(W - u * W - k * 40 * u, 0); scenePlan(ctx, t); ctx.restore();
        }
      }
      else if (t < ev.wink) {
        scenePlan(ctx, t);
        const i0 = ev.wink - 0.4;
        if (t >= i0) { const r = lerp(1500, 0, ease.inCubic(clamp((t - i0) / 0.4))); ctx.fillStyle = INK; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(W / 2 + r, 900); ctx.arc(W / 2, 900, r, 0, Math.PI * 2); ctx.fill('evenodd'); }
      }
      else sceneOutro(ctx, t);
      ctx.restore();
      let flash = 0;
      for (const h of [ev.land, ...ev.cuts, ev.enero, ev.split, ...ev.jars, ev.wink]) if (t >= h) flash = Math.max(flash, 0.5 * Math.exp(-(t - h) * 14));
      if (flash > 0.01) { ctx.fillStyle = `rgba(255,252,240,${flash})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0.35, vignette: 0.2, grain: 0.04 },
    fadeOut: 0.6,
  });
})();
