// KEY ART — "Leyendas de Latinoamérica", ep. 1: La Llorona. Night river, moon, fog, the woman in white.
(function () {
  const U = globalThis.U, G = globalThis.G, Studio = globalThis.Studio;
  const W = G.W, H = G.H;
  const rnd = (s) => { let x = s; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; };
  const HORIZON = 1080, BANK = 1330;

  function sky(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
    g.addColorStop(0, '#050816'); g.addColorStop(0.55, '#0E2236'); g.addColorStop(1, '#1D4A55');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, HORIZON + 10);
    const r = rnd(7);
    for (let i = 0; i < 220; i++) { const x = r() * W, y = r() * HORIZON * 0.8, s = r() * 2.2 + 0.4; ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * (1 + r()) + i)); ctx.fillStyle = '#DDE8FF'; ctx.fillRect(x, y, s, s); }
    ctx.globalAlpha = 1;
    // moon + halo
    const mx = 720, my = 620;
    const halo = ctx.createRadialGradient(mx, my, 60, mx, my, 520);
    halo.addColorStop(0, 'rgba(210,235,255,0.45)'); halo.addColorStop(0.35, 'rgba(140,190,220,0.14)'); halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, W, HORIZON);
    const mg = ctx.createRadialGradient(mx - 30, my - 30, 10, mx, my, 150);
    mg.addColorStop(0, '#FBFDFF'); mg.addColorStop(1, '#BFD3E6');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 140, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(120,150,180,0.25)';
    for (const [x, y, rr] of [[-40, -30, 30], [30, 40, 22], [50, -50, 16], [-20, 60, 14], [-70, 20, 12]]) { ctx.beginPath(); ctx.arc(mx + x, my + y, rr, 0, Math.PI * 2); ctx.fill(); }
    // thin clouds across the moon
    for (let k = 0; k < 2; k++) {
      const y = 430 + k * 90, x = ((t * 12 * (k + 1)) % 600) - 300;
      const cg = ctx.createLinearGradient(0, y - 20, 0, y + 20); cg.addColorStop(0, 'rgba(20,40,60,0)'); cg.addColorStop(0.5, `rgba(30,55,75,${0.22 + k * 0.08})`); cg.addColorStop(1, 'rgba(20,40,60,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(W / 2 + x + k * 90, y, 620, 40 + k * 10, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function ridge(ctx, base, amp, seed, color, rough = 1) {
    const r = rnd(seed); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, HORIZON + 20);
    let y = base;
    for (let x = 0; x <= W; x += 18) { y += (r() - 0.5) * 26 * rough; y = Math.max(base - amp, Math.min(base + amp * 0.3, y)); ctx.lineTo(x, y + Math.sin(x / 210 + seed) * amp * 0.5); }
    ctx.lineTo(W, HORIZON + 20); ctx.closePath(); ctx.fill();
  }

  function water(ctx, t) {
    const g = ctx.createLinearGradient(0, HORIZON, 0, BANK);
    g.addColorStop(0, '#16394A'); g.addColorStop(1, '#081822');
    ctx.fillStyle = g; ctx.fillRect(0, HORIZON, W, BANK - HORIZON + 40);
    // moon path on the water
    const r = rnd(11);
    for (let i = 0; i < 90; i++) {
      const y = HORIZON + 8 + Math.pow(r(), 1.4) * (BANK - HORIZON - 20), spread = 30 + (y - HORIZON) * 0.55;
      const x = 720 + (r() - 0.5) * spread * 2 + Math.sin(t * 2 + i) * 6, w = 14 + r() * 60 * (1 - (y - HORIZON) / 400);
      ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * 1.7 + i * 0.7));
      ctx.fillStyle = '#CFE6F5'; ctx.fillRect(x - w / 2, y, w, 2.5);
    }
    ctx.globalAlpha = 1;
  }

  function fog(ctx, t, y0, alpha, seed) {
    const r = rnd(seed);
    for (let i = 0; i < 7; i++) {
      const x = ((r() * W + t * (8 + r() * 14)) % (W + 600)) - 300, y = y0 + (r() - 0.5) * 80, rx = 300 + r() * 260;
      const fg = ctx.createRadialGradient(x, y, 10, x, y, rx);
      fg.addColorStop(0, `rgba(190,215,225,${alpha})`); fg.addColorStop(1, 'rgba(190,215,225,0)');
      ctx.fillStyle = fg; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.22); ctx.translate(-x, -y); ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2); ctx.restore();
    }
  }

  function bank(ctx) {
    ctx.fillStyle = '#050B10';
    ctx.beginPath(); ctx.moveTo(0, BANK + 30);
    for (let x = 0; x <= W; x += 30) ctx.lineTo(x, BANK + 20 + Math.sin(x / 70) * 10 + Math.sin(x / 23) * 5);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    // reeds
    const r = rnd(21);
    ctx.strokeStyle = '#050B10'; ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const x = r() * W, h = 60 + r() * 160, lean = (r() - 0.5) * 40;
      ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); ctx.moveTo(x, BANK + 30); ctx.quadraticCurveTo(x + lean * 0.3, BANK + 30 - h * 0.6, x + lean, BANK + 30 - h); ctx.stroke();
    }
  }

  function trees(ctx, t) {
    // guadua / bamboo framing, left and right
    const sway = Math.sin(t * 0.8) * 6;
    for (const [x0, dir, seed] of [[40, 1, 31], [1040, -1, 37]]) {
      const r = rnd(seed);
      for (let i = 0; i < 6; i++) {
        const x = x0 + dir * i * 34 + (r() - 0.5) * 20, lean = dir * (10 + r() * 40) + sway;
        ctx.strokeStyle = '#03070A'; ctx.lineWidth = 16 - i; ctx.beginPath(); ctx.moveTo(x, H); ctx.quadraticCurveTo(x + lean * 0.5, 700, x + lean * 2.4, 120 + r() * 200); ctx.stroke();
        for (let k = 0; k < 8; k++) { // leaves
          const ly = 160 + r() * 700, lx = x + lean * (2.2 - ly / 700) + dir * (20 + r() * 40);
          ctx.fillStyle = '#03070A'; ctx.save(); ctx.translate(lx, ly); ctx.rotate(dir * (0.6 + r() * 0.8) + Math.sin(t + k) * 0.05);
          ctx.beginPath(); ctx.ellipse(dir * 50, 0, 60, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
      }
    }
  }

  function llorona(ctx, t, x, y, s) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 1.2) * 4); ctx.scale(s, s);
    // aura
    const ag = ctx.createRadialGradient(0, -190, 20, 0, -190, 320);
    ag.addColorStop(0, 'rgba(200,235,255,0.35)'); ag.addColorStop(1, 'rgba(200,235,255,0)');
    ctx.fillStyle = ag; ctx.fillRect(-340, -560, 680, 680);
    // dress: long, fading into mist at the hem
    const dg = ctx.createLinearGradient(0, -300, 0, 40);
    dg.addColorStop(0, 'rgba(240,248,255,0.98)'); dg.addColorStop(0.7, 'rgba(215,232,245,0.85)'); dg.addColorStop(1, 'rgba(215,232,245,0)');
    ctx.fillStyle = dg; ctx.beginPath(); ctx.moveTo(-34, -300);
    ctx.bezierCurveTo(-60, -200, -90, -60, -120 + Math.sin(t * 2) * 8, 30); ctx.lineTo(120 + Math.sin(t * 2 + 1) * 8, 30);
    ctx.bezierCurveTo(90, -60, 60, -200, 34, -300); ctx.closePath(); ctx.fill();
    // sleeves: wide, draped, one arm reaching toward the water
    ctx.fillStyle = 'rgba(235,245,255,0.92)';
    ctx.beginPath(); ctx.moveTo(-40, -285); ctx.quadraticCurveTo(-120, -230, -128 + Math.sin(t) * 5, -150); ctx.lineTo(-96, -146); ctx.quadraticCurveTo(-80, -210, -30, -250); ctx.fill();
    ctx.beginPath(); ctx.moveTo(40, -285); ctx.quadraticCurveTo(96, -250, 104, -175); ctx.lineTo(78, -172); ctx.quadraticCurveTo(70, -230, 30, -250); ctx.fill();
    ctx.strokeStyle = '#C9D6E0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-112, -150); ctx.lineTo(-138 + Math.sin(t) * 5, -112); ctx.stroke();
    for (let f = 0; f < 3; f++) { ctx.beginPath(); ctx.moveTo(-138 + Math.sin(t) * 5, -112); ctx.lineTo(-146 + f * 6 + Math.sin(t) * 5, -94); ctx.lineWidth = 3; ctx.stroke(); }
    // head
    ctx.fillStyle = '#C9D6E0'; ctx.beginPath(); ctx.ellipse(0, -338, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
    // long black hair over the face: strands, a pale sliver of face between them
    ctx.fillStyle = '#06080B';
    ctx.beginPath(); ctx.moveTo(-30, -352); ctx.quadraticCurveTo(0, -386, 30, -352);
    ctx.bezierCurveTo(44, -300, 52 + Math.sin(t * 1.5) * 5, -230, 40, -170);
    ctx.quadraticCurveTo(20, -150, 6, -176); ctx.quadraticCurveTo(-8, -146, -26, -168);
    ctx.bezierCurveTo(-50 + Math.sin(t * 1.5 + 1) * 5, -230, -44, -300, -30, -352); ctx.fill();
    ctx.fillStyle = 'rgba(201,214,224,0.55)'; ctx.beginPath(); ctx.ellipse(3, -322, 4, 18, 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#06080B'; ctx.lineWidth = 3;
    for (let k = 0; k < 7; k++) { const x = -34 + k * 11, sw = Math.sin(t * 1.8 + k) * 6; ctx.beginPath(); ctx.moveTo(x, -200); ctx.quadraticCurveTo(x + sw, -170, x + sw * 1.5, -140 - (k % 3) * 12); ctx.stroke(); }
    ctx.restore();
    // reflection
    ctx.save(); ctx.globalAlpha = 0.18; ctx.translate(x, y + 40); ctx.scale(s, -s * 0.6);
    ctx.fillStyle = '#DDEBF5'; ctx.beginPath(); ctx.ellipse(0, -180, 70, 190, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  function house(ctx, t) { // a far-off hut with one lit window
    const x = 230, y = HORIZON - 6;
    ctx.fillStyle = '#0A1820'; ctx.fillRect(x - 46, y - 50, 92, 50);
    ctx.beginPath(); ctx.moveTo(x - 60, y - 48); ctx.lineTo(x, y - 92); ctx.lineTo(x + 60, y - 48); ctx.fill();
    const fl = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3);
    ctx.fillStyle = `rgba(255,190,90,${fl})`; ctx.fillRect(x + 8, y - 36, 18, 16);
    const wg = ctx.createRadialGradient(x + 17, y - 28, 2, x + 17, y - 28, 70); wg.addColorStop(0, `rgba(255,170,70,${0.35 * fl})`); wg.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = wg; ctx.fillRect(x - 60, y - 100, 160, 140);
  }

  Studio.film({
    draw(ctx, t) {
      sky(ctx, t);
      ridge(ctx, 930, 90, 3, '#0B1A26', 1.2);
      ridge(ctx, 1000, 60, 5, '#081420', 1);
      house(ctx, t);
      ridge(ctx, 1060, 30, 9, '#06101A', 0.8);
      water(ctx, t);
      fog(ctx, t, 1090, 0.22, 41);
      llorona(ctx, t, 640, 1290, 1.25);
      bank(ctx);
      fog(ctx, t, 1320, 0.28, 43);
      trees(ctx, t);
      // vignette
      const vg = ctx.createRadialGradient(W / 2, H * 0.55, 300, W / 2, H * 0.55, 1250);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      // titles
      G.text(ctx, 'LEYENDAS DE LATINOAMÉRICA · EP. 1', W / 2, 290, { size: 30, fam: 'Inter', weight: 800, color: '#9FC3D6', align: 'center', boil: 0 });
      G.text(ctx, 'LA LLORONA', W / 2, 400, { size: 118, fam: 'Inter', weight: 800, color: '#F2F7FB', align: 'center', boil: 0 });
      G.text(ctx, 'Si escuchas un llanto cerca del río...', W / 2, 1410, { size: 50, fam: 'Inter', weight: 800, color: '#FFFFFF', align: 'center', boil: 0 });
      G.text(ctx, 'no mires.', W / 2, 1480, { size: 64, fam: 'Inter', weight: 800, color: '#FFD27A', align: 'center', boil: 0 });
    },
    post: { paper: 0, vignette: 0.1, grain: 0.05 },
    fadeOut: 0,
  });
})();
