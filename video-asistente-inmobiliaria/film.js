// LA PELÍCULA (9:16), versión inmobiliaria: noche → tu inmobiliaria cerrada → la competencia responde y agenda → visto a las 9 am → CTA.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, BEAT, BAR, ev, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;

  UI.setTheme({ accent: '#1F8A5B', accent2: '#0B6E99', ok: '#1F8A5B', ink: '#14212B', muted: '#6B7A85', app: '#ECE5DD', onAccent: '#FFFFFF' });
  const C = { noche: '#14213D', noche2: '#1E2F55', luna: '#FFF3C4', cama: '#3D5A80', manta: '#98C1D9', lima: '#C6F432', rojo: '#E4572E', dia: '#FFF4E0', crema: '#FBF6EE' };
  const PACIENTE = { hairStyle: 'short', hair: '#1E1410', skin: '#C68E64', facialHair: 'stubble', outfit: 'hoodie', shirt: '#0B6E99', bottoms: 'pants', shorts: '#2B2F45' };
  const RECEP = { hairStyle: 'ponytail', hair: '#3A2418', skin: '#D9A47A', outfit: 'shirt', shirt: '#FFFFFF', collar: '#1F8A5B', bottoms: 'pants', shorts: '#2B2F45' };
  globalThis.CAST = { paciente: PACIENTE, recep: RECEP };
  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));

  // ---------- texto con ajuste de línea ----------
  function wrap(ctx, str, maxW, size, weight) {
    const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const tryS = cur ? cur + ' ' + w : w; if (UI.measure(ctx, tryS, size, weight) > maxW && cur) { lines.push(cur); cur = w; } else cur = tryS; }
    if (cur) lines.push(cur);
    return lines;
  }
  function titulo(ctx, str, y, t, t0, { size = 78, color = '#FFFFFF', bg = null, fg = null } = {}) {
    const p = UI.pop(t, t0, 0.3, 2);
    if (p <= 0) return;
    const lines = wrap(ctx, str, SAFE.w - 40, size, 900);
    ctx.save(); ctx.translate(SAFE.x + SAFE.w / 2, y); ctx.scale(p, p);
    if (bg) {
      const bw = Math.max(...lines.map((l) => UI.measure(ctx, l, size, 900))) + 60;
      UI.card(ctx, -bw / 2, -size * 0.95, bw, lines.length * size * 1.12 + size * 0.5, 26, { fill: bg, shadow: false });
    }
    lines.forEach((l, i) => UI.text(ctx, l, 0, i * size * 1.12, { size, weight: 900, color: fg || color, align: 'center' }));
    ctx.restore();
  }
  // dos palomitas de "entregado/leído"
  function ticks(ctx, x, y, color, s = 1) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const dx of [0, 7 * s]) { ctx.beginPath(); ctx.moveTo(x + dx, y); ctx.lineTo(x + dx + 4 * s, y + 4 * s); ctx.lineTo(x + dx + 12 * s, y - 5 * s); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- pantalla de chat (puntos de teléfono: 412 de ancho) ----------
  function chatScreen(nombre, sub, msgs, opts = {}) {
    return (ctx, w, h, t) => {
      ctx.fillStyle = UI.theme.app; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = opts.barra || '#0F5E43'; ctx.fillRect(0, 0, w, 150);
      UI.text(ctx, '‹', 20, 116, { size: 38, weight: 400, color: '#FFFFFF' });
      ctx.fillStyle = opts.avatar || '#FFFFFF'; ctx.beginPath(); ctx.arc(74, 104, 24, 0, Math.PI * 2); ctx.fill();
      UI.text(ctx, nombre[0], 74, 112, { size: 20, weight: 800, color: '#0F5E43', align: 'center' });
      UI.text(ctx, nombre, 110, 100, { size: 23, weight: 800, color: '#FFFFFF', maxW: 280 });
      const subTxt = typeof sub === 'function' ? sub(t) : sub;
      UI.text(ctx, subTxt, 110, 126, { size: 16, weight: 500, color: '#CFEBDD' });
      let y = 180;
      msgs.forEach((c, i) => {
        // escribiendo…
        if (c.who === 'them' && !c.viejo && t < c.t && t > c.t - BEAT * 1.6 && (i === 0 || t >= msgs[i - 1].t)) {
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(16, y, 78, 42, 21); ctx.fill();
          for (let k = 0; k < 3; k++) { ctx.fillStyle = '#9AA5AD'; ctx.beginPath(); ctx.arc(39 + k * 16, y + 21 - Math.abs(Math.sin(t * 9 + k)) * 6, 5, 0, Math.PI * 2); ctx.fill(); }
        }
        const a = c.viejo ? 1 : UI.pop(t, c.t, 0.28, 2.4);
        if (a <= 0) return;
        const me = c.who === 'me', size = 25;
        const lines = wrap(ctx, c.text, 300, size, 500);
        const bw = Math.max(...lines.map((l) => UI.measure(ctx, l, size, 500))) + 34, bh = lines.length * size * 1.3 + 46;
        const bx = me ? w - 14 - bw : 14;
        ctx.save(); ctx.translate(bx + (me ? bw : 0), y + bh); ctx.scale(a, a); ctx.translate(-(me ? bw : 0), -bh);
        UI.card(ctx, 0, 0, bw, bh, 18, { fill: me ? '#D9FDD3' : '#FFFFFF', shadow: false });
        lines.forEach((l, k) => UI.text(ctx, l, 17, 36 + k * size * 1.3, { size, weight: 500, color: UI.theme.ink }));
        const hora = c.hora || opts.hora || '';
        UI.text(ctx, hora, bw - (me ? 44 : 12), bh - 9, { size: 14, weight: 500, color: '#7A8790', align: 'right' });
        if (me) ticks(ctx, bw - 34, bh - 14, (opts.leido && opts.leido(t)) ? '#34B7F1' : '#9AA5AD', 1);
        ctx.restore();
        y += bh + 14;
      });
      if (opts.extra) opts.extra(ctx, w, h, t, y);
      // barra de escribir
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(12, h - 92, w - 80, 50, 25); ctx.fill();
      UI.text(ctx, 'Mensaje', 34, h - 60, { size: 17, weight: 500, color: '#9AA5AD' });
      ctx.fillStyle = '#1F8A5B'; ctx.beginPath(); ctx.arc(w - 38, h - 67, 25, 0, Math.PI * 2); ctx.fill();
    };
  }
  const pantallaTuClinica1 = chatScreen('Tu inmobiliaria', 'en línea a las 6:58 p. m.', S.chat1, { hora: '23:04' });
  const pantallaCompetencia = chatScreen('Inmobiliaria de la competencia', (t) => (t > ev.typing && t < ev.resp ? 'escribiendo…' : 'en línea'), S.chat2.map((c, i) => ({ ...c, hora: ['23:31', '23:31', '23:32'][i] })), {
    leido: (t) => t > ev.typing,
    extra: (ctx, w, h, t, y) => {
      const p = UI.pop(t, ev.resp + BEAT, 0.3, 2.2);
      if (p <= 0 || t >= ev.breath[0]) return;
      ctx.save(); ctx.translate(w / 2, y + 30); ctx.scale(p, p);
      const pw = UI.measure(ctx, 'Respondió en 30 segundos', 22, 800) + 44;
      UI.pill(ctx, -pw / 2, -24, 'Respondió en 30 segundos', { bg: '#0B6E99', size: 22, h: 48, weight: 800 });
      ctx.restore();
    },
  });
  const pantallaManana = chatScreen('Cliente', 'últ. vez hoy a las 9:05 a. m.', S.chatManana.map((c, i) => ({ ...c, hora: ['23:04', '9:02'][i] })), {
    leido: (t) => t > ev.visto,
    extra: (ctx, w, h, t, y) => {
      const p = UI.pop(t, ev.visto, 0.3, 2);
      if (p <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(p);
      UI.text(ctx, 'Visto 9:05 a. m.', w - 18, y + 10, { size: 22, weight: 700, color: '#6B7A85', align: 'right' });
      ctx.restore();
    },
  });

  // ---------- escenas ----------
  function cielo(ctx, t, k = 1) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, C.noche); g.addColorStop(1, C.noche2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const e of S.estrellas) { ctx.fillStyle = `rgba(255,243,196,${k * (0.45 + 0.4 * Math.sin(t * 2 + e.ph))})`; G.star(ctx, e.x * W, e.y * H, e.r, { fill: ctx.fillStyle }); }
  }
  function dormitorio(ctx, t, { cara = 'normal' } = {}) {
    cielo(ctx, t, 0.7);
    // ventana con luna
    G.rrect(ctx, 600, 560, 360, 420, 20, { fill: '#0E1830', lw: 6, seed: 3, stroke: '#0A1124' });
    ctx.fillStyle = C.luna; ctx.beginPath(); ctx.arc(830, 680, 54, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0E1830'; ctx.beginPath(); ctx.arc(808, 664, 48, 0, Math.PI * 2); ctx.fill();
    G.line(ctx, [[780, 566], [780, 976]], { lw: 6, color: '#0A1124', seed: 4 });
    G.line(ctx, [[606, 770], [954, 770]], { lw: 6, color: '#0A1124', seed: 5 });
    // cama
    G.rrect(ctx, 40, 1240, 1000, 220, 30, { fill: C.cama, lw: 5, seed: 6 });
    G.rrect(ctx, 60, 1120, 260, 130, 40, { fill: '#F1F5F9', lw: 5, seed: 7 });
    const s = cara === 'sueno';
    Ch.person(ctx, { x: 420, y: 1300, s: 1.5, pose: 'sit', style: PACIENTE, gesture: 'phone', seed: 300,
      eyes: s ? 'sleep' : 'normal', look: 0.3, lookY: 0.6, brows: cara === 'espera' ? 'worried' : 'neutral', mouth: s ? 'o' : cara === 'espera' ? 'wavy' : 'flat' });
    // luz del teléfono en la cara
    const gl = ctx.createRadialGradient(470, 1060, 10, 470, 1060, 380);
    gl.addColorStop(0, 'rgba(180,230,255,0.35)'); gl.addColorStop(1, 'rgba(180,230,255,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 600, W, 900);
  }
  function relojGrande(ctx, t, lista, y) {
    const cur = [...lista].reverse().find((r) => t >= r.t) || lista[0];
    const p = 1 + 0.12 * pulse(t, cur.t, 9);
    ctx.save(); ctx.translate(SAFE.x + SAFE.w / 2, y); ctx.scale(p, p);
    UI.card(ctx, -230, -100, 460, 150, 30, { fill: '#0A1124', stroke: '#2C4170', shadow: false });
    UI.text(ctx, cur.txt, 0, 26, { size: 110, weight: 800, color: C.lima, align: 'center', spacing: 4 });
    ctx.restore();
  }

  // golpe de texto: entra grande (x2.4) y aterriza en 0.14 s con un temblor
  function slam(ctx, str, x, y, t, t0, { size = 100, color = '#FFFFFF', bg = null, fg = null, rot = 0 } = {}) {
    if (t < t0) return;
    const u = clamp((t - t0) / 0.14), k = lerp(2.4, 1, ease.outCubic(u)) * (1 + 0.06 * Math.exp(-(t - t0 - 0.14) * 14) * (u >= 1 ? 1 : 0));
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha = clamp(u * 3);
    const w = UI.measure(ctx, str, size, 900);
    if (bg) { ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-w / 2 - 26, -size * 0.86, w + 52, size * 1.16, 20); ctx.fill(); }
    UI.text(ctx, str, 0, 0, { size, weight: 900, color: fg || color, align: 'center', maxW: SAFE.w + 40 });
    ctx.restore();
  }
  function shotNoche(ctx, t) {
    // cámara: entra con zoom rápido y se sacude en cada golpe
    const hits = [ev.hook, ev.hook2, ev.notif, ev.hook3];
    const sh = hits.reduce((a, h) => a + (t >= h ? Math.exp(-(t - h) * 12) : 0), 0);
    const z = lerp(1.45, 1.08, ease.outCubic(clamp((t - ev.hook) / 0.5))) + 0.03 * clamp((t - ev.hook2) / BAR);
    ctx.save();
    ctx.translate(W / 2 + Math.sin(t * 83) * 18 * sh, 1000 + Math.cos(t * 71) * 14 * sh); ctx.scale(z, z); ctx.translate(-W / 2, -1000);
    dormitorio(ctx, t);
    // notificación que vibra junto a la paciente
    const np = UI.pop(t, ev.notif, 0.22, 2.6);
    if (np > 0) {
      ctx.save(); ctx.translate(720 + Math.sin(t * 95) * 8 * Math.exp(-(t - ev.notif) * 5), 1010); ctx.scale(np, np);
      UI.card(ctx, -190, -60, 380, 120, 26, { fill: '#FFFFFF' });
      ctx.fillStyle = '#1F8A5B'; ctx.beginPath(); ctx.arc(-130, 0, 34, 0, Math.PI * 2); ctx.fill();
      UI.text(ctx, '1', -130, 12, { size: 34, weight: 900, color: '#FFFFFF', align: 'center' });
      UI.text(ctx, 'Mensaje nuevo', -80, -6, { size: 32, weight: 800, color: UI.theme.ink });
      UI.text(ctx, '23:04 · sin leer', -80, 32, { size: 26, weight: 600, color: C.rojo });
      ctx.restore();
    }
    ctx.restore();
    // oscurece la parte de arriba para que el texto golpee
    const gr = ctx.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, 'rgba(8,12,24,0.85)'); gr.addColorStop(1, 'rgba(8,12,24,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, 900);
    const cx = SAFE.x + SAFE.w / 2;
    slam(ctx, 'Perdiste este', cx, SAFE.y + 120, t, ev.hook, { size: 104 });
    slam(ctx, 'cliente', cx, SAFE.y + 240, t, ev.hook, { size: 104 });
    slam(ctx, 'a las 11:04 p. m.', cx, SAFE.y + 380, t, ev.hook2, { size: 92, bg: C.rojo, rot: -0.03 });
    slam(ctx, 'mientras tu inmobiliaria dormía', cx, SAFE.y + 505, t, ev.hook3, { size: 58, bg: '#0A1124', fg: C.lima, rot: 0.02 });
    // destello en cada impacto
    const fl = [ev.hook, ev.hook2].reduce((a, h) => a + (t >= h ? 0.7 * Math.exp(-(t - h) * 16) : 0), 0);
    if (fl > 0.01) { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.8, fl)})`; ctx.fillRect(0, 0, W, H); }
  }
  function shotTelefono(ctx, t, pantalla, { fondo = C.noche, titulo: tit, t0, oscuro = false } = {}) {
    if (typeof fondo === 'function') fondo(ctx, t); else { ctx.fillStyle = fondo; ctx.fillRect(0, 0, W, H); }
    const sc = ease.outCubic(clamp((t - (t0 - 0.05)) / 0.3));
    UI.phone(ctx, W / 2 - 40, lerp(1700, 1040, sc), 1240, pantalla, t, { rot: lerp(0.08, 0, sc), dark: oscuro });
    if (tit) titulo(ctx, tit.text, SAFE.y + 80, t, tit.t, { size: 66, bg: tit.bg, fg: tit.fg });
  }
  function shotCerrada(ctx, t) {
    cielo(ctx, t);
    // edificio
    G.rrect(ctx, 120, 820, 720, 680, 10, { fill: '#2A3550', lw: 6, seed: 20, hatch: { color: 'rgba(0,0,0,0.18)', gap: 12 } });
    G.rrect(ctx, 90, 780, 780, 70, 10, { fill: '#1B2238', lw: 6, seed: 21 });
    UI.text(ctx, 'TU INMOBILIARIA', 480, 830, { size: 44, weight: 900, color: '#55617E', align: 'center', spacing: 6 });
    for (const [x, y] of [[180, 900], [400, 900], [620, 900]]) G.rrect(ctx, x, y, 160, 150, 8, { fill: '#121A2E', lw: 5, seed: x + y });
    G.rrect(ctx, 380, 1150, 200, 350, 8, { fill: '#121A2E', lw: 5, seed: 23 });
    // letrero CERRADO que se balancea con el pulso
    const sw = Math.sin((t - ev.cerrado) * 5) * 0.12 * Math.exp(-(t - ev.cerrado) * 1.2);
    ctx.save(); ctx.translate(480, 1180); ctx.rotate(sw);
    G.line(ctx, [[-50, 0], [0, -40], [50, 0]], { lw: 4, color: '#CBD2E0', seed: 24 });
    UI.card(ctx, -110, 0, 220, 80, 12, { fill: C.rojo, shadow: false });
    UI.text(ctx, 'CERRADO', 0, 54, { size: 40, weight: 900, color: '#FFFFFF', align: 'center' });
    ctx.restore();
    G.rrect(ctx, -20, 1500, W + 40, 500, 0, { fill: '#0B1222', lw: 0, seed: 25, stroke: 'transparent' });
    relojGrande(ctx, t, S.relojCerrada, SAFE.y + 330);
    titulo(ctx, 'Tu inmobiliaria: cerrada.', SAFE.y + 90, t, ev.cerrado, { size: 72 });
    // destello de corte
    const fl = 0.6 * Math.exp(-(t - ev.cerrado) * 14);
    if (fl > 0.01) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  }
  function shotEspera(ctx, t) {
    dormitorio(ctx, t, { cara: t > T(3, 2.5) ? 'sueno' : 'espera' });
    relojGrande(ctx, t, S.relojEspera, SAFE.y + 330);
    titulo(ctx, 'Nadie responde…', SAFE.y + 90, t, T(3, 0.1), { size: 72 });
  }
  function shotCita(ctx, t) {
    ctx.fillStyle = '#0F5E43'; ctx.fillRect(0, 0, W, H);
    G.rays(ctx, W / 2, 980, { n: 18, r0: 120, r1: 1500, color: 'rgba(198,244,50,0.16)', lw: 70, spin: (t - ev.cita) * 0.3 });
    const p = UI.pop(t, ev.cita, 0.35, 2.4);
    ctx.save(); ctx.translate(W / 2 - 40, 980); ctx.scale(p, p); ctx.rotate(-0.04);
    UI.card(ctx, -380, -300, 760, 600, 50, { fill: '#FFFFFF' });
    ctx.fillStyle = C.lima; ctx.beginPath(); ctx.arc(0, -110, 110, 0, Math.PI * 2); ctx.fill();
    UI.check(ctx, 0, -110, 70, clamp((t - ev.cita - 0.1) / 0.3));
    UI.text(ctx, 'Visita agendada', 0, 70, { size: 84, weight: 900, color: UI.theme.ink, align: 'center' });
    UI.text(ctx, 'Mañana · 10:00 a. m.', 0, 150, { size: 44, weight: 600, color: UI.theme.muted, align: 'center' });
    UI.text(ctx, 'con tu competencia', 0, 222, { size: 44, weight: 800, color: C.rojo, align: 'center' });
    ctx.restore();
    for (const c of S.confeti) {
      const a = t - ev.cita - c.d; if (a < 0 || a > 2.6) continue;
      const x = c.x * W + Math.sin(a * 2 + c.seed) * 50, y = -40 + a * 700;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a * c.spin); ctx.scale(c.s, c.s * Math.abs(Math.cos(a * 4 + c.seed)));
      ctx.fillStyle = [C.lima, '#FFFFFF', '#34B7F1', '#FFD166'][c.c]; ctx.fillRect(-12, -6, 24, 12); ctx.restore();
    }
    const fl = 0.8 * Math.exp(-(t - ev.cita) * 10);
    if (fl > 0.01) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  }
  function fondoDia(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FFE6B8'); g.addColorStop(1, C.dia);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.arc(900, 420, 90, 0, Math.PI * 2); ctx.fill();
  }
  function shotFrase(ctx, t, palabras, tHit, color) {
    ctx.fillStyle = '#14212B'; ctx.fillRect(0, 0, W, H);
    const size = 112, lines = [[palabras[0], palabras[1]], [palabras[2]], [palabras[3]]];
    let k = 0;
    lines.forEach((ln, li) => {
      const tot = ln.reduce((a, w) => a + UI.measure(ctx, w.w, size, 900), 0) + (ln.length - 1) * 30;
      let x = SAFE.x + SAFE.w / 2 - tot / 2;
      ln.forEach((w) => {
        const p = UI.pop(t, w.t, 0.22, 2.6);
        const ww = UI.measure(ctx, w.w, size, 900);
        if (p > 0) {
          const last = k === 3;
          ctx.save(); ctx.translate(x + ww / 2, 700 + li * 150); ctx.scale(p, p);
          if (last) { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-ww / 2 - 20, -size * 0.85, ww + 40, size * 1.15, 18); ctx.fill(); }
          UI.text(ctx, w.w, 0, 0, { size, weight: 900, color: last ? '#14212B' : '#FFFFFF', align: 'center' });
          ctx.restore();
        }
        x += ww + 30; k++;
      });
    });
    const fl = 0.35 * Math.exp(-(t - tHit) * 12);
    if (fl > 0.01) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  }
  function shotCTA(ctx, t) {
    ctx.fillStyle = C.lima; ctx.fillRect(0, 0, W, H);
    G.rays(ctx, W / 2, 900, { n: 16, r0: 80, r1: 1400, color: 'rgba(15,94,67,0.08)', lw: 80, spin: t * 0.2 });
    const b = hop(t, 10);
    titulo(ctx, 'Comenta', SAFE.y + 120 - b, t, ev.cta, { size: 120, color: '#0F3D2C' });
    // caja de comentario
    const cp = UI.pop(t, ev.cta + 0.15, 0.3, 2);
    if (cp > 0) {
      ctx.save(); ctx.translate(SAFE.x + SAFE.w / 2, 760); ctx.scale(cp, cp);
      UI.card(ctx, -420, -90, 840, 180, 90, { fill: '#FFFFFF' });
      ctx.fillStyle = '#0F5E43'; ctx.beginPath(); ctx.arc(-330, 0, 50, 0, Math.PI * 2); ctx.fill();
      UI.text(ctx, 'Tú', -330, 14, { size: 34, weight: 800, color: '#FFFFFF', align: 'center' });
      const n = S.tecleo.filter((l) => t >= l.t).length;
      const txt = 'ASISTENTE'.slice(0, n);
      UI.text(ctx, txt, -250, 26, { size: 82, weight: 900, color: '#14212B', spacing: 2 });
      if (n < 9 && Math.floor(t * 3) % 2 === 0) { const cx = -250 + UI.measure(ctx, txt, 82, 900, 2) + 6; ctx.fillStyle = '#14212B'; ctx.fillRect(cx, -38, 6, 76); }
      const sent = t >= ev.enviar;
      const bp = sent ? 1 - 0.2 * pulse(t, ev.enviar, 10) : 1;
      ctx.save(); ctx.translate(330, 0); ctx.scale(bp, bp);
      ctx.fillStyle = n >= 9 ? '#0B6E99' : '#B8C4CC'; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-22, -26); ctx.lineTo(30, 0); ctx.lineTo(-22, 26); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.restore();
    }
    titulo(ctx, 'y te envío la demo', 1080, t, T(10, 0.5), { size: 70, color: '#0F3D2C' });
    // respuesta automática después de enviar
    const rp = UI.pop(t, ev.enviar + BEAT, 0.3, 2.2);
    if (rp > 0) {
      ctx.save(); ctx.translate(SAFE.x + SAFE.w / 2, 1320); ctx.scale(rp, rp);
      UI.card(ctx, -400, -80, 800, 160, 40, { fill: '#0F3D2C', shadow: false });
      UI.text(ctx, 'Te llegó la demo por DM ✓', 0, 16, { size: 50, weight: 800, color: C.lima, align: 'center', maxW: 740 });
      ctx.restore();
    }
    const fl = 0.5 * Math.exp(-(t - ev.cta) * 12);
    if (fl > 0.01 && t >= ev.cta) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  }

  Studio.film({
    draw(ctx, t) {
      if (t < S.S.chat1[0]) shotNoche(ctx, t);
      else if (t < S.S.cerrada[0]) shotTelefono(ctx, t, pantallaTuClinica1, { fondo: C.noche, t0: T(1), titulo: { text: 'Le escribe a tu inmobiliaria', t: T(1, 0.1) } });
      else if (t < S.S.espera[0]) shotCerrada(ctx, t);
      else if (t < S.S.chat2[0]) shotEspera(ctx, t);
      else if (t < ev.breath[0]) shotTelefono(ctx, t, pantallaCompetencia, { fondo: C.noche, t0: T(4), titulo: { text: 'Le escribe a otra inmobiliaria', t: T(4, 0.1) } });
      else if (t < ev.cita) { // respiración: el cuadro se congela y oscurece
        shotTelefono(ctx, ev.breath[0] - 0.001, pantallaCompetencia, { fondo: C.noche, t0: T(4), titulo: { text: 'Le escribe a otra inmobiliaria', t: T(4, 0.1) } });
        ctx.fillStyle = 'rgba(5,10,20,0.45)'; ctx.fillRect(0, 0, W, H);
      } else if (t < S.S.manana[0]) shotCita(ctx, t);
      else if (t < S.S.precio[0]) shotTelefono(ctx, t, pantallaManana, { fondo: fondoDia, t0: T(7), titulo: { text: 'Tu inmobiliaria, 9:00\u00a0a.\u00a0m.', t: T(7, 0.05), bg: '#14212B', fg: '#FFFFFF' } });
      else if (t < S.S.horario[0]) shotFrase(ctx, t, S.frase1, ev.precio, '#FFFFFF');
      else if (t < S.S.cta[0]) shotFrase(ctx, t, S.frase2, ev.horario, C.lima);
      else shotCTA(ctx, t);
    },
    post: { paper: 0.15, vignette: 0.15, grain: 0.03 },
    fadeOut: 0.8,
  });
})();
