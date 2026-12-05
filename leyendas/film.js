// THE FILM — "Leyendas de Latinoamérica". One drawn shot (plano) per phrase of guion.js.
// Crossfades between shots, a hard cut + flash on the scream, word-by-word subtitles at the bottom.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const FR = S.frases, TL = S.TL, GU = S.GUION;
  const YEL = '#FFD27A', WHITE = '#FFFFFF', PALE = '#9FC3D6';
  const rnd = (s) => { let x = s; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; };
  const HARD = { grito: false, cierre: true }; // shots that start with a hard cut
  const XF = 0.45; // crossfade length

  // ================= scenery =================
  const PAL = {
    night: { sky: ['#050816', '#0E2236', '#1D4A55'], water: ['#16394A', '#081822'], glint: '#CFE6F5', ridge: ['#0B1A26', '#081420', '#06101A'], ground: '#050B10' },
    dusk: { sky: ['#2A1B3D', '#B5524A', '#F4A259'], water: ['#C0704E', '#3A1D2E'], glint: '#FFE0A8', ridge: ['#5B3150', '#43243F', '#2E1830'], ground: '#1C0E1E' },
    late: { sky: ['#14112E', '#4A2C5A', '#B0605A'], water: ['#5A3A5A', '#1A1028'], glint: '#F4C08A', ridge: ['#2E2140', '#231833', '#181026'], ground: '#0E0816' },
  };

  function sky(ctx, t, p, { horizon = 1080, moon = [720, 620], sun = null, stars = 1 } = {}) {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, p.sky[0]); g.addColorStop(0.55, p.sky[1]); g.addColorStop(1, p.sky[2]);
    ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, horizon + 210);
    if (stars) {
      const r = rnd(7);
      for (let i = 0; i < 220; i++) { const x = r() * W, y = r() * horizon * 0.8, s = r() * 2.2 + 0.4; ctx.globalAlpha = stars * (0.3 + 0.7 * Math.abs(Math.sin(t * (1 + r()) + i))); ctx.fillStyle = '#DDE8FF'; ctx.fillRect(x, y, s, s); }
      ctx.globalAlpha = 1;
    }
    if (moon) {
      const [mx, my] = moon;
      const halo = ctx.createRadialGradient(mx, my, 60, mx, my, 520);
      halo.addColorStop(0, 'rgba(210,235,255,0.45)'); halo.addColorStop(0.35, 'rgba(140,190,220,0.14)'); halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo; ctx.fillRect(mx - 520, my - 520, 1040, 1040);
      const mg = ctx.createRadialGradient(mx - 30, my - 30, 10, mx, my, 150);
      mg.addColorStop(0, '#FBFDFF'); mg.addColorStop(1, '#BFD3E6');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 140, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(120,150,180,0.25)';
      for (const [x, y, rr] of [[-40, -30, 30], [30, 40, 22], [50, -50, 16], [-20, 60, 14], [-70, 20, 12]]) { ctx.beginPath(); ctx.arc(mx + x, my + y, rr, 0, Math.PI * 2); ctx.fill(); }
      for (let k = 0; k < 2; k++) {
        const y = my - 190 + k * 90, x = ((t * 12 * (k + 1)) % 600) - 300;
        const cg = ctx.createLinearGradient(0, y - 20, 0, y + 20); cg.addColorStop(0, 'rgba(20,40,60,0)'); cg.addColorStop(0.5, `rgba(30,55,75,${0.22 + k * 0.08})`); cg.addColorStop(1, 'rgba(20,40,60,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(W / 2 + x + k * 90, y, 620, 40 + k * 10, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (sun) {
      const [sx, sy, sr] = sun;
      const hg = ctx.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 5);
      hg.addColorStop(0, 'rgba(255,200,120,0.55)'); hg.addColorStop(1, 'rgba(255,140,80,0)');
      ctx.fillStyle = hg; ctx.fillRect(sx - sr * 5, sy - sr * 5, sr * 10, sr * 10);
      ctx.fillStyle = '#FFE2A0'; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }
  }

  function ridge(ctx, base, amp, seed, color, rough = 1, bottom = 1100) {
    const r = rnd(seed); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-200, bottom + 20);
    let y = base;
    for (let x = -200; x <= W + 200; x += 18) { y += (r() - 0.5) * 26 * rough; y = Math.max(base - amp, Math.min(base + amp * 0.3, y)); ctx.lineTo(x, y + Math.sin(x / 210 + seed) * amp * 0.5); }
    ctx.lineTo(W + 200, bottom + 20); ctx.closePath(); ctx.fill();
  }

  function water(ctx, t, p, { top = 1080, bottom = 1330, gx = 720, n = 90, flow = 0 } = {}) {
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, p.water[0]); g.addColorStop(1, p.water[1]);
    ctx.fillStyle = g; ctx.fillRect(-200, top, W + 400, bottom - top + 60);
    const r = rnd(11);
    for (let i = 0; i < n; i++) {
      const y = top + 8 + Math.pow(r(), 1.4) * (bottom - top - 20), spread = 30 + (y - top) * 0.55;
      const x = gx + (r() - 0.5) * spread * 2 + Math.sin(t * 2 + i) * 6 + ((t * flow * (0.5 + (y - top) / 300)) % 80), w = 14 + r() * 60 * Math.max(0.3, 1 - (y - top) / 400);
      ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * 1.7 + i * 0.7));
      ctx.fillStyle = p.glint; ctx.fillRect(x - w / 2, y, w, 2.5);
    }
    ctx.globalAlpha = 1;
  }

  function fog(ctx, t, y0, alpha, seed, tint = '190,215,225') {
    const r = rnd(seed);
    for (let i = 0; i < 7; i++) {
      const x = ((r() * W + t * (8 + r() * 14)) % (W + 600)) - 300, y = y0 + (r() - 0.5) * 80, rx = 300 + r() * 260;
      const fg = ctx.createRadialGradient(x, y, 10, x, y, rx);
      fg.addColorStop(0, `rgba(${tint},${alpha})`); fg.addColorStop(1, `rgba(${tint},0)`);
      ctx.fillStyle = fg; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.22); ctx.translate(-x, -y); ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2); ctx.restore();
    }
  }

  function bank(ctx, color, y0 = 1330, seed = 21, reeds = 70, sway = 0, t = 0) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(-200, y0 + 30);
    for (let x = -200; x <= W + 200; x += 30) ctx.lineTo(x, y0 + 20 + Math.sin(x / 70) * 10 + Math.sin(x / 23) * 5);
    ctx.lineTo(W + 200, H + 200); ctx.lineTo(-200, H + 200); ctx.closePath(); ctx.fill();
    const r = rnd(seed);
    ctx.strokeStyle = color; ctx.lineCap = 'round';
    for (let i = 0; i < reeds; i++) {
      const x = r() * (W + 200) - 100, h = 60 + r() * 160, lean = (r() - 0.5) * 40 + Math.sin(t * 1.3 + i) * sway;
      ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); ctx.moveTo(x, y0 + 30); ctx.quadraticCurveTo(x + lean * 0.3, y0 + 30 - h * 0.6, x + lean, y0 + 30 - h); ctx.stroke();
    }
  }

  function trees(ctx, t, color = '#03070A') { // guadua framing, left and right
    const sway = Math.sin(t * 0.8) * 6;
    for (const [x0, dir, seed] of [[40, 1, 31], [1040, -1, 37]]) {
      const r = rnd(seed);
      for (let i = 0; i < 6; i++) {
        const x = x0 + dir * i * 34 + (r() - 0.5) * 20, lean = dir * (10 + r() * 40) + sway;
        ctx.strokeStyle = color; ctx.lineWidth = 16 - i; ctx.beginPath(); ctx.moveTo(x, H + 100); ctx.quadraticCurveTo(x + lean * 0.5, 700, x + lean * 2.4, 120 + r() * 200); ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const ly = 160 + r() * 700, lx = x + lean * (2.2 - ly / 700) + dir * (20 + r() * 40);
          ctx.fillStyle = color; ctx.save(); ctx.translate(lx, ly); ctx.rotate(dir * (0.6 + r() * 0.8) + Math.sin(t + k) * 0.05);
          ctx.beginPath(); ctx.ellipse(dir * 50, 0, 60, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
      }
    }
  }

  function hut(ctx, t, x, y, s, { wall = '#0A1820', roof = null, lit = 1, seed = 1 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = wall; ctx.fillRect(-46, -50, 92, 50);
    ctx.fillStyle = roof || wall; ctx.beginPath(); ctx.moveTo(-60, -48); ctx.lineTo(0, -92); ctx.lineTo(60, -48); ctx.fill();
    if (lit) {
      const fl = lit * (0.75 + 0.25 * Math.sin(t * 9 + seed) * Math.sin(t * 5.3 + seed));
      ctx.fillStyle = `rgba(255,190,90,${fl})`; ctx.fillRect(8, -36, 18, 16);
      const wg = ctx.createRadialGradient(17, -28, 2, 17, -28, 70); wg.addColorStop(0, `rgba(255,170,70,${0.35 * fl})`); wg.addColorStop(1, 'rgba(255,170,70,0)');
      ctx.fillStyle = wg; ctx.fillRect(-60, -100, 160, 140);
    }
    ctx.restore();
  }

  function house(ctx, t, x, y, s, { wall = '#E9D8BE', roof = '#A8462E', door = '#5A3524', win = '#FFC46B', shade = 0.35, chimney = true, seed = 3 } = {}) {
    // whitewashed house with clay-tile roof
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = wall; ctx.fillRect(-90, -120, 180, 120);
    ctx.fillStyle = `rgba(40,10,40,${shade})`; ctx.fillRect(-90, -120, 180, 120);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(-110, -112); ctx.lineTo(-70, -175); ctx.lineTo(70, -175); ctx.lineTo(110, -112); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3;
    for (let k = -90; k <= 90; k += 18) { ctx.beginPath(); ctx.moveTo(k, -114); ctx.lineTo(k * 0.75, -173); ctx.stroke(); }
    ctx.fillStyle = door; ctx.fillRect(-25, -78, 50, 78);
    const fl = 0.8 + 0.2 * Math.sin(t * 7 + seed);
    ctx.fillStyle = win; ctx.globalAlpha = fl; ctx.fillRect(40, -86, 32, 28); ctx.fillRect(-72, -86, 32, 28); ctx.globalAlpha = 1;
    if (chimney) {
      ctx.fillStyle = roof; ctx.fillRect(40, -200, 16, 40);
      for (let k = 0; k < 5; k++) { const u = ((t * 0.25 + k / 5 + seed * 0.13) % 1); ctx.fillStyle = `rgba(230,220,220,${0.25 * (1 - u)})`; ctx.beginPath(); ctx.arc(48 + Math.sin(u * 6 + k) * 14 * u, -205 - u * 140, 10 + u * 26, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }

  function church(ctx, x, y, s, wall, roof) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = wall; ctx.fillRect(-70, -150, 140, 150); ctx.fillRect(-36, -300, 72, 160);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(-44, -296); ctx.lineTo(0, -360); ctx.lineTo(44, -296); ctx.fill();
    ctx.fillRect(-3, -410, 6, 52); ctx.fillRect(-16, -394, 32, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(0, -240, 16, Math.PI, 0); ctx.fillRect(-16, -240, 32, 26); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -40, 24, Math.PI, 0); ctx.fillRect(-24, -40, 48, 40); ctx.fill();
    ctx.restore();
  }

  function birds(ctx, t, x0, y0, n, color, seed = 5) {
    const r = rnd(seed); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * 300 + t * 30, y = y0 + r() * 150 + Math.sin(t + i) * 8, w = 10 + r() * 8, f = Math.sin(t * 8 + i * 2) * 5;
      ctx.beginPath(); ctx.moveTo(x - w, y - f); ctx.quadraticCurveTo(x - w / 2, y - 6, x, y); ctx.quadraticCurveTo(x + w / 2, y - 6, x + w, y - f); ctx.stroke();
    }
  }

  function vignette(ctx, a = 0.75, cy = H * 0.55) {
    const vg = ctx.createRadialGradient(W / 2, cy, 300, W / 2, cy, 1250);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${a})`);
    ctx.fillStyle = vg; ctx.fillRect(-200, -200, W + 400, H + 400);
  }

  // ================= characters =================
  // feet at (x, y); an adult is ~300 units tall. o.col = silhouette colour; skin/hair/cloth override for lit figures.
  function limb(ctx, x, y, a, len, w, col) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(a) * len, y + Math.cos(a) * len); ctx.stroke();
    return [x + Math.sin(a) * len, y + Math.cos(a) * len];
  }
  function person(ctx, x, y, s, o = {}) {
    const col = o.col || '#06080B', skin = o.skin || col, hair = o.hair || col, cloth = o.cloth || col, cloth2 = o.cloth2 || cloth;
    const kind = o.kind || 'mujer', dir = o.dir || 1, t = o.t || 0;
    const ph = o.walk || 0, run = !!o.run;
    const sw = o.walk !== undefined ? Math.sin(ph) : 0;
    ctx.save(); ctx.translate(x, y - (run ? Math.abs(Math.sin(ph)) * 14 : Math.abs(sw) * 4)); ctx.scale(s * dir, s);
    if (run) ctx.rotate(0.12);
    const legSw = run ? 0.75 : 0.32, armSw = run ? 1.0 : 0.3;
    if (kind === 'mujer' || kind === 'nina') {
      const hem = run ? -70 : -6, hw = run ? 46 : 58;
      if (run || o.walk !== undefined) { // legs under the hem
        limb(ctx, -8, hem - 10, sw * legSw, -hem + 4, 13, skin === col ? col : skin);
        limb(ctx, 8, hem - 10, -sw * legSw, -hem + 4, 13, skin === col ? col : skin);
      }
      // hair behind
      const wind = (o.wind || 0) + (run ? 1 : 0);
      ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(-22, -270);
      ctx.bezierCurveTo(-30 - wind * 30, -220, -26 - wind * 70, -190 + Math.sin(t * 6) * 6 * wind, -14 - wind * 90, -150 - wind * 10);
      ctx.lineTo(18 - wind * 60, -160); ctx.bezierCurveTo(30, -200, 30, -240, 22, -270); ctx.fill();
      // dress
      ctx.fillStyle = cloth; ctx.beginPath(); ctx.moveTo(-26, -236);
      ctx.quadraticCurveTo(-16, -190, -20, -172); ctx.bezierCurveTo(-36, -120, -hw + 4 + sw * 6, -60, -hw + sw * 10 - (run ? 20 : 0), hem);
      ctx.lineTo(hw + sw * 10 - (run ? 20 : 0), hem); ctx.bezierCurveTo(hw - 4 + sw * 6, -60, 36, -120, 20, -172);
      ctx.quadraticCurveTo(16, -190, 26, -236); ctx.closePath(); ctx.fill();
      if (cloth2 !== cloth) { ctx.fillStyle = cloth2; ctx.fillRect(-21, -178, 42, 8); }
      // arms
      const aL = o.armL !== undefined ? o.armL : -sw * armSw + 0.15, aR = o.armR !== undefined ? o.armR : sw * armSw - 0.15;
      const hL = limb(ctx, -24, -228, -aL - 0.05, 92, 13, cloth), hR = limb(ctx, 24, -228, aR + 0.05, 92, 13, cloth);
      ctx.fillStyle = skin; for (const [hx, hy] of [hL, hR]) { ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill(); }
      // neck + head
      ctx.fillStyle = skin; ctx.fillRect(-6, -250, 12, 16);
      ctx.beginPath(); ctx.ellipse(0, -266, 18, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hair;
      if (o.back) { ctx.beginPath(); ctx.ellipse(0, -268, 20, 24, 0, 0, Math.PI * 2); ctx.fill(); }
      else {
        ctx.beginPath(); ctx.ellipse(0, -279, 20, 14, 0, Math.PI, 0); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-20, -280); ctx.quadraticCurveTo(-24, -250, -16, -238); ctx.lineTo(-12, -270); ctx.fill();
        if (o.face) { // simple lit face looking to +x
          ctx.fillStyle = '#1A0F0C'; ctx.beginPath(); ctx.ellipse(6, -268, 2.6, 3.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(-5, -268, 2.6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(220,90,90,0.35)'; ctx.beginPath(); ctx.arc(10, -258, 5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(-9, -258, 5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#9A3A3A'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(1, -255, 5, 0.2, Math.PI - 0.2); ctx.stroke();
          ctx.fillStyle = '#E05A6A'; ctx.beginPath(); ctx.arc(-14, -284, 6, 0, Math.PI * 2); ctx.arc(-20, -279, 5, 0, Math.PI * 2); ctx.fill(); // a flower in her hair
        }
      }
    } else { // hombre / nino
      limb(ctx, -9, -140, sw * legSw, 136, 16, cloth2);
      limb(ctx, 9, -140, -sw * legSw, 136, 16, cloth2);
      ctx.fillStyle = cloth; ctx.beginPath(); ctx.roundRect(-25, -238, 50, 104, 10); ctx.fill();
      const aL = o.armL !== undefined ? o.armL : -sw * armSw, aR = o.armR !== undefined ? o.armR : sw * armSw;
      limb(ctx, -22, -228, -aL - 0.08, 96, 14, cloth); limb(ctx, 22, -228, aR + 0.08, 96, 14, cloth);
      if (kind === 'hombre') { // ruana over the shoulders
        ctx.fillStyle = o.ruana || cloth; ctx.beginPath(); ctx.moveTo(-50, -170 + sw * 4); ctx.lineTo(-22, -240); ctx.lineTo(22, -240); ctx.lineTo(50, -170 - sw * 4); ctx.quadraticCurveTo(0, -150, -50, -170 + sw * 4); ctx.fill();
      }
      ctx.fillStyle = skin; ctx.fillRect(-6, -252, 12, 16);
      ctx.beginPath(); ctx.ellipse(0, -268, 18, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hair;
      if (kind === 'hombre') { // sombrero
        ctx.beginPath(); ctx.ellipse(0, -284, 50, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-20, -284); ctx.quadraticCurveTo(-18, -312, 0, -314); ctx.quadraticCurveTo(18, -312, 20, -284); ctx.fill();
      } else { ctx.beginPath(); ctx.ellipse(0, -276, 19, 15, 0, Math.PI * 1.05, -0.05); ctx.fill(); }
    }
    ctx.restore();
  }

  function llorona(ctx, t, x, y, s, { reflect = true, arm = 1 } = {}) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 1.2) * 4); ctx.scale(s, s);
    const ag = ctx.createRadialGradient(0, -190, 20, 0, -190, 320);
    ag.addColorStop(0, 'rgba(200,235,255,0.35)'); ag.addColorStop(1, 'rgba(200,235,255,0)');
    ctx.fillStyle = ag; ctx.fillRect(-340, -560, 680, 680);
    const dg = ctx.createLinearGradient(0, -300, 0, 40);
    dg.addColorStop(0, 'rgba(240,248,255,0.98)'); dg.addColorStop(0.7, 'rgba(215,232,245,0.85)'); dg.addColorStop(1, 'rgba(215,232,245,0)');
    ctx.fillStyle = dg; ctx.beginPath(); ctx.moveTo(-34, -300);
    ctx.bezierCurveTo(-60, -200, -90, -60, -120 + Math.sin(t * 2) * 8, 30); ctx.lineTo(120 + Math.sin(t * 2 + 1) * 8, 30);
    ctx.bezierCurveTo(90, -60, 60, -200, 34, -300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(235,245,255,0.92)';
    const ra = arm * Math.sin(t) * 5;
    ctx.beginPath(); ctx.moveTo(-40, -285); ctx.quadraticCurveTo(-120, -230, -128 + ra, -150); ctx.lineTo(-96, -146); ctx.quadraticCurveTo(-80, -210, -30, -250); ctx.fill();
    ctx.beginPath(); ctx.moveTo(40, -285); ctx.quadraticCurveTo(96, -250, 104, -175); ctx.lineTo(78, -172); ctx.quadraticCurveTo(70, -230, 30, -250); ctx.fill();
    ctx.strokeStyle = '#C9D6E0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-112, -150); ctx.lineTo(-138 + ra, -112); ctx.stroke();
    for (let f = 0; f < 3; f++) { ctx.beginPath(); ctx.moveTo(-138 + ra, -112); ctx.lineTo(-146 + f * 6 + ra, -94); ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = '#C9D6E0'; ctx.beginPath(); ctx.ellipse(0, -338, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#06080B';
    ctx.beginPath(); ctx.moveTo(-30, -352); ctx.quadraticCurveTo(0, -386, 30, -352);
    ctx.bezierCurveTo(44, -300, 52 + Math.sin(t * 1.5) * 5, -230, 40, -170);
    ctx.quadraticCurveTo(20, -150, 6, -176); ctx.quadraticCurveTo(-8, -146, -26, -168);
    ctx.bezierCurveTo(-50 + Math.sin(t * 1.5 + 1) * 5, -230, -44, -300, -30, -352); ctx.fill();
    ctx.fillStyle = 'rgba(201,214,224,0.55)'; ctx.beginPath(); ctx.ellipse(3, -322, 4, 18, 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#06080B'; ctx.lineWidth = 3;
    for (let k = 0; k < 7; k++) { const xx = -34 + k * 11, s2 = Math.sin(t * 1.8 + k) * 6; ctx.beginPath(); ctx.moveTo(xx, -200); ctx.quadraticCurveTo(xx + s2, -170, xx + s2 * 1.5, -140 - (k % 3) * 12); ctx.stroke(); }
    ctx.restore();
    if (reflect) { ctx.save(); ctx.globalAlpha = 0.18; ctx.translate(x, y + 40); ctx.scale(s, -s * 0.6); ctx.fillStyle = '#DDEBF5'; ctx.beginPath(); ctx.ellipse(0, -180, 70, 190, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }

  function flower(ctx, x, y, s, t, a = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s * 0.55); ctx.rotate(t * 0.3); ctx.globalAlpha = a;
    ctx.fillStyle = '#F2F7FB';
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.ellipse(0, -22, 10, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#FFD27A'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ================= the shots (u = seconds since the phrase began, d = time until the next shot) =================
  const nightRiver = (ctx, t, { moon = [720, 620], ghost = null, fogA = 0.22 } = {}) => {
    const p = PAL.night;
    sky(ctx, t, p, { moon });
    ridge(ctx, 930, 90, 3, p.ridge[0], 1.2); ridge(ctx, 1000, 60, 5, p.ridge[1], 1);
    hut(ctx, t, 230, 1074, 1);
    ridge(ctx, 1060, 30, 9, p.ridge[2], 0.8);
    water(ctx, t, p, { gx: moon[0] });
    fog(ctx, t, 1090, fogA, 41);
  };

  const SHOT = {
    aparicion(ctx, u, d, t) {
      const k = clamp(u / (d + 0.5));
      nightRiver(ctx, t);
      llorona(ctx, t, 640, 1290, lerp(1.2, 1.38, ease.inOutQuad(k)));
      bank(ctx, PAL.night.ground); fog(ctx, t, 1320, 0.28, 43); trees(ctx, t); vignette(ctx);
    },
    pueblo(ctx, u, d, t) {
      const p = PAL.dusk;
      sky(ctx, t, p, { moon: null, sun: [560, 1010, 90], stars: 0 });
      birds(ctx, t, 160, 560, 7, 'rgba(60,20,40,0.8)');
      ridge(ctx, 920, 80, 13, p.ridge[0], 1.1); ridge(ctx, 990, 50, 15, p.ridge[1], 1);
      // the village on the far bank
      church(ctx, 760, 1110, 0.9, '#D9B8A0', '#7A3A30');
      [[140, 1112, 0.6, 1], [300, 1118, 0.75, 2], [480, 1110, 0.55, 3], [930, 1116, 0.7, 4], [620, 1124, 0.5, 5]].forEach(([x, y, s, sd]) => house(ctx, t, x, y, s, { seed: sd, shade: 0.45 }));
      water(ctx, t, p, { top: 1120, bottom: 1340, gx: 560, flow: 6 });
      bank(ctx, p.ground, 1340, 23, 60);
      trees(ctx, t, '#1C0E1E'); vignette(ctx, 0.55);
    },
    maria(ctx, u, d, t) {
      // warm plaza at sunset, María in the centre, the village turns to look
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3A1E3E'); g.addColorStop(0.5, '#C46A4E'); g.addColorStop(1, '#5A2C3A');
      ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
      sky(ctx, t, PAL.dusk, { horizon: 760, moon: null, sun: [540, 700, 140], stars: 0 });
      // a wall of houses behind her
      for (let i = 0; i < 6; i++) house(ctx, t, -60 + i * 240, 1010, 1.25, { seed: i + 7, shade: 0.55, wall: i % 2 ? '#E9D8BE' : '#D8B48C', roof: '#8E3A2A', chimney: false });
      ctx.fillStyle = '#6B3A32'; ctx.fillRect(-200, 1000, W + 400, 700);
      // bunting
      for (let r = 0; r < 2; r++) {
        const y0 = 820 + r * 70; ctx.strokeStyle = 'rgba(40,20,30,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-50, y0); ctx.quadraticCurveTo(W / 2, y0 + 70, W + 50, y0); ctx.stroke();
        for (let i = 0; i < 14; i++) { const x = -20 + i * 82, y = y0 + 70 * (1 - Math.pow((x - W / 2) / (W / 2 + 50), 2)) * 0.5 + 2; ctx.fillStyle = ['#E05A6A', '#F2C14E', '#5BC0BE', '#F7F3E9'][(i + r) % 4]; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + 20, y); ctx.lineTo(x, y + 36 + Math.sin(t * 3 + i) * 3); ctx.fill(); }
      }
      const glow = ctx.createRadialGradient(W / 2, 1050, 30, W / 2, 1050, 500); glow.addColorStop(0, 'rgba(255,220,160,0.45)'); glow.addColorStop(1, 'rgba(255,220,160,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 400, W, 1300);
      person(ctx, W / 2, 1520, 2.25, { kind: 'mujer', skin: '#B07A55', hair: '#140C0A', cloth: '#F3E9D6', cloth2: '#C0505A', face: true, t, armL: 0.25, armR: 0.2, wind: 0.25 + 0.15 * Math.sin(t) });
      // sparkles
      const r = rnd(77); for (let i = 0; i < 14; i++) { const a = r() * 6.28, rr = 260 + r() * 160, tw = Math.max(0, Math.sin(t * 3 + i * 1.7)); ctx.fillStyle = `rgba(255,240,200,${0.8 * tw})`; const x = W / 2 + Math.cos(a) * rr, y = 1000 + Math.sin(a) * rr * 0.9; ctx.beginPath(); ctx.moveTo(x, y - 12 * tw); ctx.lineTo(x + 3, y); ctx.lineTo(x, y + 12 * tw); ctx.lineTo(x - 3, y); ctx.fill(); }
      // villagers in the foreground, turning toward her
      const turn = ease.outCubic(clamp((u - 0.2) / 0.8));
      [[110, 1640, 2.3, 1, 'hombre'], [260, 1700, 2.0, 1, 'mujer'], [830, 1690, 2.1, -1, 'mujer'], [980, 1650, 2.4, -1, 'hombre']].forEach(([x, y, s, dir, kind], i) => {
        person(ctx, x + dir * (1 - turn) * -20, y, s, { kind, col: '#24121E', dir: turn > 0.5 ? dir : -dir, t, back: false });
      });
      vignette(ctx, 0.5);
    },
    pareja(ctx, u, d, t) {
      const p = { ...PAL.dusk, sky: ['#3A1E4E', '#E0735A', '#FFC07A'] };
      sky(ctx, t, p, { moon: null, sun: [540, 1060, 170], stars: 0 });
      birds(ctx, t, 600, 520, 5, 'rgba(60,20,40,0.8)', 9);
      ridge(ctx, 1010, 50, 17, '#6A3450', 1, 1100);
      water(ctx, t, { ...p, water: ['#F0A070', '#4A2238'] }, { top: 1080, bottom: 1400, gx: 540, n: 130 });
      bank(ctx, '#1C0E1E', 1400, 25, 40);
      // the two of them, close together, holding hands
      const lean = Math.sin(t * 0.7) * 0.03;
      ctx.save(); ctx.translate(540, 1440); ctx.rotate(lean); ctx.translate(-540, -1440);
      person(ctx, 470, 1440, 1.55, { kind: 'mujer', col: '#1C0E1E', armR: 0.55, wind: 0.3, t });
      person(ctx, 610, 1440, 1.6, { kind: 'hombre', col: '#1C0E1E', armL: 0.55, dir: -1, t });
      ctx.restore();
      // a small heart that rises and fades
      const hu = clamp((u - 0.8) / 2.5);
      if (hu > 0 && hu < 1) { ctx.save(); ctx.globalAlpha = Math.sin(hu * Math.PI) * 0.9; ctx.translate(540, 920 - hu * 160); ctx.scale(1.4, 1.4); ctx.fillStyle = '#FFE2D0'; ctx.beginPath(); ctx.moveTo(0, 14); ctx.bezierCurveTo(-30, -10, -14, -32, 0, -16); ctx.bezierCurveTo(14, -32, 30, -10, 0, 14); ctx.fill(); ctx.restore(); }
      trees(ctx, t, '#1C0E1E'); vignette(ctx, 0.5);
    },
    camino(ctx, u, d, t) {
      const p = PAL.late;
      sky(ctx, t, p, { moon: null, stars: 0.3, horizon: 1060 });
      ridge(ctx, 960, 70, 19, p.ridge[0], 1.1, 1080); ridge(ctx, 1030, 40, 21, p.ridge[1], 1, 1080);
      ctx.fillStyle = '#2A1A30'; ctx.fillRect(-200, 1060, W + 400, H);
      // the road to the horizon
      ctx.fillStyle = '#6A4A50'; ctx.beginPath(); ctx.moveTo(600, 1062); ctx.lineTo(630, 1062); ctx.lineTo(1100, H); ctx.lineTo(260, H); ctx.closePath(); ctx.fill();
      // the man walking away, getting smaller
      const k = clamp(u / Math.max(1, d));
      const s = lerp(1.25, 0.18, ease.outCubic(k)), y = lerp(1560, 1070, ease.outCubic(k)), x = lerp(700, 616, ease.outCubic(k));
      person(ctx, x, y, s, { kind: 'hombre', col: '#120A16', walk: t * 5, t, back: true });
      // María at the door with the two children (left foreground)
      ctx.fillStyle = '#3A2430'; ctx.fillRect(-60, 820, 360, 900);
      ctx.fillStyle = '#7A3A2A'; ctx.beginPath(); ctx.moveTo(-80, 830); ctx.lineTo(330, 790); ctx.lineTo(330, 830); ctx.fill();
      const dg = ctx.createLinearGradient(0, 1000, 0, 1640); dg.addColorStop(0, '#FFC46B'); dg.addColorStop(1, '#E08A3A');
      ctx.fillStyle = dg; ctx.fillRect(40, 1000, 200, 640);
      const lg = ctx.createRadialGradient(140, 1500, 40, 140, 1500, 520); lg.addColorStop(0, 'rgba(255,190,100,0.35)'); lg.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = lg; ctx.fillRect(-200, 1000, 900, 900);
      person(ctx, 150, 1640, 1.95, { kind: 'mujer', col: '#140A12', armR: 0.25 + 0.05 * Math.sin(t * 2), t });
      person(ctx, 280, 1660, 1.0, { kind: 'nina', col: '#140A12', armL: 0.4, t });
      person(ctx, 60, 1660, 0.9, { kind: 'nino', col: '#140A12', armR: 0.3, t, dir: -1 });
      vignette(ctx, 0.6);
    },
    rio_noche(ctx, u, d, t) {
      nightRiver(ctx, t, { moon: [540, 560], fogA: 0.3 });
      bank(ctx, PAL.night.ground, 1330, 27, 30);
      const k = clamp(u / Math.max(1, d)), y = lerp(1700, 1560, k), s = lerp(1.9, 1.55, k);
      // from behind: María in the middle, a child on each side holding her hands
      person(ctx, 540, y, s, { kind: 'mujer', col: '#04070A', back: true, armL: 0.35, armR: 0.35, walk: t * 3, wind: 0.2, t });
      person(ctx, 540 - 120 * s / 1.7, y + 10, s * 0.52, { kind: 'nina', col: '#04070A', back: true, armR: -0.4, walk: t * 3 + 1, t });
      person(ctx, 540 + 120 * s / 1.7, y + 10, s * 0.48, { kind: 'nino', col: '#04070A', back: true, armL: -0.4, walk: t * 3 + 2, t, dir: -1 });
      fog(ctx, t, 1500, 0.22, 45); trees(ctx, t); vignette(ctx, 0.8);
    },
    agua(ctx, u, d, t) {
      const p = PAL.night;
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0C2532'); g.addColorStop(1, '#03090E');
      ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
      water(ctx, t, p, { top: 0, bottom: H, gx: 540, n: 220, flow: 10 });
      // ripple rings
      for (let i = 0; i < 4; i++) {
        const rr = (((u * 90 + i * 110) % 440) + 440) % 440; ctx.strokeStyle = `rgba(200,225,240,${0.4 * (1 - rr / 440)})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(540, 900, rr * 1.4, rr * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
      }
      // two flowers drifting away with the current
      const k = clamp(u / Math.max(1, d + 0.5));
      flower(ctx, lerp(470, 760, k), lerp(980, 640, k), lerp(1.3, 0.5, k), t, 1 - k * 0.5);
      flower(ctx, lerp(600, 860, k * 0.9), lerp(1080, 700, k * 0.9), lerp(1.1, 0.45, k), t + 2, 1 - k * 0.5);
      fog(ctx, t, 500, 0.18, 47); vignette(ctx, 0.85);
    },
    busqueda(ctx, u, d, t) {
      const p = PAL.night;
      sky(ctx, t, p, { moon: [800, 520] });
      // parallax: the camera tracks her along the bank
      const cam = u * 260;
      ctx.save(); ctx.translate(-(cam * 0.15) % 400, 0); ridge(ctx, 950, 80, 29, p.ridge[0], 1.2); ridge(ctx, 1020, 50, 31, p.ridge[1]); ctx.restore();
      water(ctx, t, p, { top: 1060, bottom: 1360, gx: 800, flow: -40 });
      fog(ctx, t * 3, 1100, 0.2, 49);
      ctx.save(); ctx.translate(-(cam * 0.6) % 600, 0); bank(ctx, p.ground, 1360, 33, 90); ctx.save(); ctx.translate(600, 0); bank(ctx, p.ground, 1360, 33, 90); ctx.restore(); ctx.restore();
      // María running, arms reaching to the water, her dress pale in the moonlight
      person(ctx, 520, 1400, 1.7, { kind: 'mujer', skin: '#6E7F8C', hair: '#05070A', cloth: '#A9BCC8', run: true, walk: t * 11, armL: -1.3 + Math.sin(t * 11) * 0.3, armR: 1.5 + Math.sin(t * 7) * 0.2, t, wind: -0.4 });
      // foreground reeds whipping past
      ctx.save(); ctx.translate(-(cam * 1.6) % 900, 0);
      const r = rnd(91); ctx.strokeStyle = '#020406'; ctx.lineCap = 'round';
      for (let i = 0; i < 18; i++) { const x = r() * 1800, h = 200 + r() * 300; ctx.lineWidth = 6 + r() * 6; ctx.beginPath(); ctx.moveTo(x, H + 50); ctx.quadraticCurveTo(x + 20, H - h * 0.6, x + 40, H - h); ctx.stroke(); }
      ctx.restore();
      vignette(ctx, 0.85);
    },
    nunca(ctx, u, d, t) {
      nightRiver(ctx, t, { fogA: 0.4 });
      bank(ctx, PAL.night.ground, 1330, 35, 50, 6, t);
      fog(ctx, t, 1250, 0.4, 51); fog(ctx, t, 1400, 0.35, 53);
      // the last petal going under
      const k = clamp(u / Math.max(1, d)); flower(ctx, 720, 1180, 0.35, t, 0.6 * (1 - k));
      // desaturate
      ctx.fillStyle = 'rgba(10,18,24,0.35)'; ctx.fillRect(-200, -200, W + 400, H + 400);
      vignette(ctx, 0.85);
    },
    alma(ctx, u, d, t) {
      nightRiver(ctx, t, { fogA: 0.3 });
      const k = clamp(u / Math.max(1, d + 0.4));
      llorona(ctx, t, lerp(860, 380, ease.inOutQuad(k)), 1250, 0.9);
      bank(ctx, PAL.night.ground, 1330, 37, 60);
      fog(ctx, t, 1320, 0.3, 55); trees(ctx, t); vignette(ctx);
    },
    grito(ctx, u, d, t) {
      const tc = S.tGrito - (FR.find((f) => f.plano === 'grito').t); // when the cut happens (shot time)
      if (u < tc) { // she stands still, far, turned away... the camera creeps in
        const k = clamp(u / Math.max(0.5, tc));
        ctx.save(); ctx.translate(W / 2, 1100); ctx.scale(1 + 0.25 * k, 1 + 0.25 * k); ctx.translate(-W / 2, -1100);
        nightRiver(ctx, t, { fogA: 0.35 }); llorona(ctx, t * 0.3, 540, 1260, 0.95, { arm: 0 }); bank(ctx, PAL.night.ground); fog(ctx, t, 1320, 0.3, 57);
        ctx.restore(); vignette(ctx, 0.9);
        return;
      }
      const v = u - tc, shake = 18 * Math.exp(-v * 3) + 3;
      ctx.save(); ctx.translate(Math.sin(t * 61) * shake, Math.cos(t * 47) * shake);
      // extreme close-up: the face behind the hair, mouth open
      ctx.fillStyle = '#02050A'; ctx.fillRect(-200, -200, W + 400, H + 400);
      const zz = 1 + 0.08 * v;
      ctx.translate(W / 2, 900); ctx.scale(zz, zz);
      const ag = ctx.createRadialGradient(0, 0, 50, 0, 0, 700); ag.addColorStop(0, 'rgba(180,220,255,0.35)'); ag.addColorStop(1, 'rgba(180,220,255,0)'); ctx.fillStyle = ag; ctx.fillRect(-800, -900, 1600, 1800);
      ctx.fillStyle = '#C9D6E0'; ctx.beginPath(); ctx.ellipse(0, 0, 300, 400, 0, 0, Math.PI * 2); ctx.fill();
      // hollow eyes
      for (const ex of [-110, 110]) { const eg = ctx.createRadialGradient(ex, -60, 5, ex, -60, 90); eg.addColorStop(0, '#000'); eg.addColorStop(0.7, '#0A0E14'); eg.addColorStop(1, 'rgba(10,14,20,0)'); ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(ex, -60, 90, 70, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(220,240,255,0.9)'; ctx.beginPath(); ctx.arc(ex + 8, -55, 6, 0, Math.PI * 2); ctx.fill(); }
      // the mouth opening into the scream
      const mo = ease.outBack(clamp(v / 0.25), 1.5);
      ctx.fillStyle = '#050708'; ctx.beginPath(); ctx.ellipse(0, 190, 70 + 20 * mo, 30 + 150 * mo, 0, 0, Math.PI * 2); ctx.fill();
      // hair falling over both sides of the face
      ctx.fillStyle = '#06080B'; ctx.strokeStyle = '#06080B';
      ctx.beginPath(); ctx.moveTo(-460, -700); ctx.quadraticCurveTo(-120, -620, -170, -380); ctx.bezierCurveTo(-250, -60, -300 + Math.sin(t * 2) * 10, 300, -240, 800); ctx.lineTo(-760, 800); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(460, -700); ctx.quadraticCurveTo(120, -620, 170, -380); ctx.bezierCurveTo(250, -60, 310 + Math.sin(t * 2 + 1) * 10, 300, 250, 800); ctx.lineTo(760, 800); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-300, -330); ctx.quadraticCurveTo(0, -470, 300, -330); ctx.lineTo(300, -700); ctx.lineTo(-300, -700); ctx.closePath(); ctx.fill(); // fringe line
      for (let k = 0; k < 10; k++) { const side = k < 5 ? -1 : 1, x0 = side * (120 + (k % 5) * 22), sw = Math.sin(t * 3 + k) * 14; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 * 0.7, -360); ctx.quadraticCurveTo(x0 + sw, -100, x0 * 1.1 + sw, 160 + (k % 4) * 40); ctx.stroke(); }
      ctx.restore();
      // cold tint + flash
      ctx.fillStyle = 'rgba(40,80,140,0.18)'; ctx.fillRect(-200, -200, W + 400, H + 400);
      const fl = Math.exp(-v * 7);
      if (fl > 0.01) { ctx.fillStyle = `rgba(255,255,255,${0.95 * fl})`; ctx.fillRect(-200, -200, W + 400, H + 400); }
      vignette(ctx, 0.9, 900);
    },
    ventana(ctx, u, d, t) {
      // outside a house at night: a child at the lit window; far off by the river, a white figure... closer each time
      const p = PAL.night;
      sky(ctx, t, p, { moon: [300, 420] });
      ridge(ctx, 980, 60, 39, p.ridge[1], 1);
      water(ctx, t, p, { top: 1040, bottom: 1200, gx: 300 });
      fog(ctx, t, 1100, 0.3, 59);
      const k = clamp(u / Math.max(1, d));
      llorona(ctx, t, lerp(240, 330, k), 1150, lerp(0.22, 0.42, ease.inCubic(k)), { reflect: false });
      ctx.fillStyle = PAL.night.ground; ctx.fillRect(-200, 1190, W + 400, H);
      // the house wall (right) with the window
      ctx.fillStyle = '#1A1E24'; ctx.fillRect(560, 300, 700, 1700);
      ctx.fillStyle = '#2A1A14'; ctx.beginPath(); ctx.moveTo(520, 320); ctx.lineTo(1300, 180); ctx.lineTo(1300, 320); ctx.fill();
      const fl = 0.85 + 0.15 * Math.sin(t * 8) * Math.sin(t * 5.1);
      const wg = ctx.createLinearGradient(0, 760, 0, 1240); wg.addColorStop(0, `rgba(255,200,110,${fl})`); wg.addColorStop(1, `rgba(220,130,60,${fl})`);
      ctx.fillStyle = wg; ctx.fillRect(640, 760, 340, 480);
      const lg = ctx.createRadialGradient(810, 1000, 40, 810, 1000, 600); lg.addColorStop(0, 'rgba(255,190,100,0.3)'); lg.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = lg; ctx.fillRect(200, 500, 1000, 1200);
      // the child, silhouetted, hands on the glass
      person(ctx, 810, 1330, 1.35, { kind: 'nino', col: '#140A08', armL: 2.5, armR: 2.5, t, dir: -1 });
      ctx.fillStyle = '#1A1E24'; ctx.fillRect(640, 1240, 340, 120); // window sill hides the legs
      ctx.strokeStyle = '#1A1E24'; ctx.lineWidth = 16; ctx.strokeRect(640, 760, 340, 480); ctx.beginPath(); ctx.moveTo(810, 760); ctx.lineTo(810, 1240); ctx.moveTo(640, 1000); ctx.lineTo(980, 1000); ctx.stroke();
      vignette(ctx, 0.8);
    },
    abuela(ctx, u, d, t) {
      // candlelit room: the grandmother rocking, a child at her feet listening
      const fl = 0.9 + 0.1 * Math.sin(t * 13) * Math.sin(t * 7.3);
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2A160E'); g.addColorStop(1, '#120804');
      ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
      // window with the night outside
      const wx = 640, wy = 560, ww = 300, wh = 380;
      const ng = ctx.createLinearGradient(0, wy, 0, wy + wh); ng.addColorStop(0, '#0A1828'); ng.addColorStop(1, '#1D4A55');
      ctx.fillStyle = ng; ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = '#DDEBF5'; ctx.beginPath(); ctx.arc(wx + 210, wy + 90, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#081420'; ctx.fillRect(wx, wy + wh - 90, ww, 90);
      // ...and at the end, something white passes outside
      const gk = clamp((u - d * 0.45) / (d * 0.5));
      if (gk > 0 && gk < 1) { ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip(); llorona(ctx, t, wx + ww * (1.2 - gk * 1.4), wy + wh - 40, 0.42, { reflect: false }); ctx.restore(); }
      ctx.strokeStyle = '#1E0F08'; ctx.lineWidth = 18; ctx.strokeRect(wx, wy, ww, wh); ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
      // the candle glow
      const cx = 330, cy = 1170;
      const cg = ctx.createRadialGradient(cx, cy - 60, 10, cx, cy - 60, 900 * fl); cg.addColorStop(0, 'rgba(255,190,100,0.55)'); cg.addColorStop(0.4, 'rgba(255,140,60,0.18)'); cg.addColorStop(1, 'rgba(255,140,60,0)');
      ctx.fillStyle = cg; ctx.fillRect(-200, -200, W + 400, H + 400);
      ctx.fillStyle = '#3A1E10'; ctx.fillRect(180, cy, 300, 30); ctx.fillRect(200, cy + 30, 18, 330); ctx.fillRect(442, cy + 30, 18, 330);
      ctx.fillStyle = '#F2E6CC'; ctx.fillRect(cx - 14, cy - 80, 28, 80);
      ctx.fillStyle = `rgba(255,200,90,${fl})`; ctx.beginPath(); ctx.ellipse(cx + Math.sin(t * 9) * 2, cy - 100, 10, 22 * fl, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF4D0'; ctx.beginPath(); ctx.ellipse(cx, cy - 96, 4, 9, 0, 0, Math.PI * 2); ctx.fill();
      // the rocking chair + grandmother (shawl, bun), warm rim on the candle side
      const rock = Math.sin(t * 1.4) * 0.06;
      ctx.save(); ctx.translate(720, 1520); ctx.rotate(rock);
      ctx.strokeStyle = '#1A0C06'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -400, 420, Math.PI * 0.38, Math.PI * 0.62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-120, -40); ctx.lineTo(-150, -560); ctx.moveTo(110, -40); ctx.lineTo(80, -440); ctx.stroke();
      ctx.fillStyle = '#1A0C06'; // body
      ctx.beginPath(); ctx.moveTo(-130, -200); ctx.quadraticCurveTo(-140, -420, -40, -470); ctx.quadraticCurveTo(40, -460, 60, -380); ctx.lineTo(120, -220); ctx.lineTo(160, -60); ctx.lineTo(40, -60); ctx.lineTo(10, -190); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-30, -500, 46, 54, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-70, -540, 26, 0, Math.PI * 2); ctx.fill(); // bun
      ctx.strokeStyle = `rgba(255,170,80,${0.65 * fl})`; ctx.lineWidth = 5; // rim light
      ctx.beginPath(); ctx.ellipse(-30, -500, 46, 54, 0.2, Math.PI * 0.6, Math.PI * 1.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-128, -220); ctx.quadraticCurveTo(-138, -420, -60, -462); ctx.stroke();
      ctx.restore();
      // the child sitting on the floor, listening
      ctx.save(); ctx.translate(500, 1560);
      ctx.fillStyle = '#1A0C06'; ctx.beginPath(); ctx.ellipse(0, -60, 70, 60, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(10, -150, 36, 40, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,170,80,${0.6 * fl})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(10, -150, 36, 40, 0, Math.PI * 0.7, Math.PI * 1.4); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#0C0603'; ctx.fillRect(-200, 1560, W + 400, 500);
      vignette(ctx, 0.7);
    },
  };

  // the closing card: background (under the camera) + text (fixed, inside the safe area)
  SHOT.cierre = (ctx, u, d, t) => {
    ctx.fillStyle = '#03060B'; ctx.fillRect(-200, -200, W + 400, H + 400);
    fog(ctx, t, 1250, 0.18, 61); fog(ctx, t, 600, 0.08, 63);
    llorona(ctx, t, 540, 1150, 0.62, { reflect: false });
    ctx.fillStyle = 'rgba(3,6,11,0.45)'; ctx.fillRect(-200, -200, W + 400, H + 400);
  };
  function cierreText(ctx, u) {
    const a = (d0) => clamp((u - d0) * 3);
    G.text(ctx, '¿Qué leyenda te', W / 2, SAFE.y + 120, { size: 74, fam: 'Inter', weight: 800, color: WHITE, align: 'center', alpha: a(0), boil: 0 });
    G.text(ctx, 'contaban en tu pueblo?', W / 2, SAFE.y + 210, { size: 74, fam: 'Inter', weight: 800, color: WHITE, align: 'center', alpha: a(0), boil: 0 });
    const cp = ease.outBack(clamp((u - 0.4) / 0.35), 2);
    ctx.save(); ctx.translate(W / 2, SAFE.y + 330); ctx.scale(cp, cp);
    ctx.fillStyle = YEL; ctx.beginPath(); ctx.roundRect(-210, -58, 420, 104, 22); ctx.fill();
    G.text(ctx, 'COMÉNTALA', 0, 20, { size: 60, fam: 'Inter', weight: 800, color: '#03060B', align: 'center', boil: 0 });
    ctx.restore();
    G.text(ctx, 'PRÓXIMO EPISODIO', W / 2, 1290, { size: 34, fam: 'Inter', weight: 800, color: PALE, align: 'center', alpha: a(1.0), boil: 0 });
    G.text(ctx, GU.siguiente || '', W / 2, 1385, { size: 96, fam: 'Inter', weight: 800, color: WHITE, align: 'center', alpha: a(1.2), boil: 0 });
    G.text(ctx, 'Sigue la cuenta para no perdértelo', W / 2, 1460, { size: 36, fam: 'Inter', weight: 800, color: YEL, align: 'center', alpha: a(1.6), boil: 0 });
  }

  // ================= CAMERA (ESTANDAR-VIDEO.md §2): framings per scene [cx, cy, zoom] =================
  const ENC = {
    aparicion: { general: [540, 960, 1], medio: [640, 1050, 1.5], cara: [640, 870, 2.7] },
    pueblo: { general: [540, 960, 1], casas: [330, 1060, 1.8], iglesia: [760, 950, 1.9] },
    maria: { general: [540, 960, 1], gente: [540, 1450, 1.5], cara: [540, 925, 2.6] },
    pareja: { general: [540, 1000, 1], sol: [540, 980, 1.5], manos: [540, 1230, 2.6] },
    camino: { general: [540, 960, 1], ninos: [170, 1520, 1.9], hombre: [640, 1120, 2.0], puerta: [200, 1300, 1.5] },
    rio_noche: { general: [540, 960, 1], manos: [540, 1400, 2.2], espalda: [540, 1250, 1.5] },
    agua: { general: [540, 960, 1], flores: [560, 950, 1.9] },
    busqueda: { general: [540, 960, 1], medio: [540, 1150, 1.5], cara: [575, 950, 2.4] },
    nunca: { general: [540, 960, 1], rio: [700, 1180, 1.7] },
    alma: { general: [540, 960, 1], agua: [540, 1200, 1.5] },
    grito: { general: [540, 960, 1], cara: [540, 960, 1] },
    ventana: { general: [540, 960, 1], lejos: [290, 1100, 2.4], nino: [810, 1050, 1.8] },
    abuela: { general: [540, 960, 1], vela: [330, 1080, 2.3], abuela: [690, 1150, 1.5], ventana: [790, 750, 2.0] },
    cierre: { general: [540, 960, 1], final: [540, 1000, 1.12] },
  };
  function camera(ctx, tm, t) {
    const [cx, cy, z0] = (ENC[tm.e] || {})[tm.enc] || [540, 960, 1];
    const len = Math.max(0.1, tm.t1 - tm.t0), u = clamp((t - tm.t0) / len), e = ease.inOutQuad(u);
    let z = z0 * 1.05, x = cx, y = cy, sh = 3, fq = 1;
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

  const span = (k) => (k + 1 < FR.length ? FR[k + 1].t : S.DURATION) - FR[k].t;
  function drawToma(ctx, tm, t) {
    const f = FR[tm.f], u = t - f.t + (tm.f === 0 ? 0.6 : 0), d = span(tm.f);
    ctx.save(); camera(ctx, tm, t);
    (SHOT[tm.e] || SHOT.nunca)(ctx, u, d, t);
    ctx.restore();
    if (tm.e === 'cierre') cierreText(ctx, t - f.t);
  }

  // ================= SUBTITLES (§4): ≤3 words, big, centred, keyword in yellow =================
  function subtitles(ctx, t) {
    const sb = S.SUBS.find((x) => t >= x.t0 - 0.04 && t < x.t1);
    if (!sb) return;
    const f = FR[sb.f], clave = (f.clave || '').toLowerCase();
    let size = 88; const fam = 'Inter';
    const ws = sb.words.map((w) => ({ w: w.w, ww: G.measure(ctx, w.w + ' ', size, fam, 800) }));
    let tot = ws.reduce((a, w) => a + w.ww, 0);
    const k = Math.min(1, (SAFE.w - 40) / tot); size *= k; ws.forEach((w) => (w.ww *= k)); tot *= k;
    const p = clamp((t - sb.t0) / 0.12), sc = lerp(1.22, 1, ease.outCubic(p)), y = 1290;
    const bg = ctx.createRadialGradient(W / 2, y - 30, 40, W / 2, y - 30, 520); bg.addColorStop(0, 'rgba(0,0,0,0.45)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, y - 330, W, 560);
    ctx.save(); ctx.translate(W / 2, y - size * 0.35); ctx.scale(sc, sc); ctx.translate(-W / 2, -(y - size * 0.35));
    let x = W / 2 - tot / 2;
    for (const w of ws) {
      const isKey = w.w.toLowerCase().replace(/[¿?¡!.,:;…]/g, '') === clave;
      G.text(ctx, w.w, x, y, { size, fam, weight: 800, color: isKey ? YEL : WHITE, stroke: '#000', strokeW: 12, alpha: p, boil: 0 });
      x += w.ww;
    }
    ctx.restore();
  }

  function header(ctx, t) { // series title: only on the hook, max 2.5 s
    const a = 1 - clamp((t - 2.1) / 0.4);
    if (a <= 0) return;
    G.text(ctx, `LEYENDAS DE LATINOAMÉRICA · EP. ${GU.ep}`, W / 2, SAFE.y + 70, { size: 30, fam: 'Inter', weight: 800, color: PALE, align: 'center', alpha: a, boil: 0 });
    G.text(ctx, GU.titulo, W / 2, SAFE.y + 180, { size: 118, fam: 'Inter', weight: 800, color: '#F2F7FB', align: 'center', alpha: a, boil: 0 });
  }

  // ================= EDIT (§3): hard cuts by default, whip pans, rare dissolves =================
  const TM = S.TOMAS;
  const tomaAt = (t) => { let k = 0; for (let i = 0; i < TM.length; i++) if (t >= TM[i].t0) k = i; return k; };
  let bufA = null, bufB = null;
  const mk = (ctx) => { const c = document.createElement('canvas'); c.width = ctx.canvas.width; c.height = ctx.canvas.height; return c; };
  function into(buf, ctx, tm, t) { const b = buf.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, buf.width, buf.height); b.setTransform(ctx.getTransform()); drawToma(b, tm, t); }

  Studio.film({
    draw(ctx, t) {
      const k = tomaAt(t), tm = TM[k], prev = TM[k - 1], v = t - tm.t0;
      if (!bufA) { bufA = mk(ctx); bufB = mk(ctx); }
      if (prev && tm.trans === 'fundido' && v < 0.35) {
        drawToma(ctx, tm, t); into(bufA, ctx, prev, t);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ease.inOutQuad(v / 0.35); ctx.drawImage(bufA, 0, 0); ctx.restore();
      } else if (prev && tm.trans === 'whip' && v < 0.24) {
        const e = ease.inOutCubic(v / 0.24), cw = ctx.canvas.width;
        into(bufA, ctx, prev, t); into(bufB, ctx, tm, t);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cw, ctx.canvas.height);
        for (let j = 0; j < 6; j++) { // motion-blur smear
          const o = j * 0.035 * cw;
          ctx.globalAlpha = 0.3; ctx.drawImage(bufA, -e * cw * 1.1 - o, 0); ctx.drawImage(bufB, (1 - e) * cw * 1.1 + o, 0);
        }
        ctx.restore();
      } else drawToma(ctx, tm, t);
      subtitles(ctx, t);
      header(ctx, t);
      if (TL.modo === 'borrador') G.text(ctx, 'BORRADOR · falta la voz', SAFE.x + SAFE.w - 10, SAFE.y + 18, { size: 24, fam: 'Inter', weight: 800, color: YEL, align: 'right', boil: 0, alpha: 0.8 });
    },
    post: { paper: 0, vignette: 0.15, grain: 0.06 },
    fadeOut: 0.8,
  });
})();
