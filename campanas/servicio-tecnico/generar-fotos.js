// Publicaciones con fotos reales de trabajos: carrusel IG (6 x 1080x1350) y anuncio con fotos (feed + historia).
// Uso: node generar-fotos.js   (requiere playwright, ../../logo.png y la carpeta fotos/)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const img = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'fotos', f)).toString('base64');
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '../../logo.png')).toString('base64');
const wa = `<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.2 1.3z"/></svg>`;

const base = (w, h, css, body) => `<html><head><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Inter:wght@500;600;700&display=swap" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;font-family:Inter;color:#2B1D14;background:#FFF8EE;overflow:hidden}
.pill{background:#fff;border-radius:999px;padding:12px 26px;display:inline-block}.pill img{height:54px;display:block}
.tag{background:#FFC531;color:#2B1D14;font-family:Montserrat;font-weight:900;font-size:26px;padding:10px 20px;border-radius:999px;white-space:nowrap;display:inline-block}
${css}</style></head><body>${body}</body></html>`;

// ---------- Carrusel ----------
const slides = [
  { f: 'cuarto-terminado.jpg', pos: '50% 50%', k: 'TRABAJOS REALES', t: 'Así queda un cuarto frío hecho por nosotros', s: 'Medellín y el Valle de Aburrá · desliza 👉' },
  { f: 'montaje-1.jpg', pos: '50% 72%', k: '1 · FABRICACIÓN', t: 'Montamos el cuarto en panel aislado', s: 'A la medida del espacio de tu negocio' },
  { f: 'condensadora-rieles.jpg', pos: '50% 72%', k: '2 · EQUIPO INSTALADO', t: 'Unidad condensadora, control y ganchos', s: 'Ganchos de acero para colgar la carne' },
  { f: 'evaporador.jpg', pos: '50% 50%', k: '3 · FRÍO PAREJO', t: 'Evaporadores que enfrían todo el cuarto', s: 'Temperatura controlada día y noche' },
  { f: 'nevera-manometro.jpg', pos: '50% 30%', k: '4 · REPARACIONES', t: 'Revisamos presiones antes de cargar gas', s: 'Neveras, vitrinas, congeladores y cuartos fríos' },
];
const slideCss = `
.s{position:relative;width:1080px;height:1350px;overflow:hidden;background:#2B1D14}
.s .ph{position:absolute;top:0;left:0;width:1080px;height:910px;object-fit:cover}
.s .split{position:absolute;inset:0;display:grid;grid-template-rows:1fr 1fr;gap:8px;background:#2B1D14}
.s .split img{width:100%;height:100%;object-fit:cover;display:block}
.s .grad{position:absolute;top:0;left:0;width:1080px;height:910px;background:linear-gradient(180deg,rgba(43,29,20,.45) 0%,rgba(43,29,20,0) 20%,rgba(43,29,20,0) 82%,rgba(43,29,20,1) 100%)}
.s .top{position:absolute;top:44px;left:56px;right:56px;display:flex;justify-content:space-between;align-items:center}
.s .n{color:#fff;font-family:Montserrat;font-weight:800;font-size:26px;background:rgba(43,29,20,.6);padding:8px 18px;border-radius:999px}
.s .bot{position:absolute;left:56px;right:56px;top:880px}
.s h1{font-family:Montserrat;font-weight:900;color:#fff;font-size:72px;line-height:1.04;margin-top:20px}
.s p{color:#f3e6d6;font-size:32px;font-weight:600;margin-top:18px}
.s .ft{position:absolute;left:56px;right:56px;bottom:44px;display:flex;align-items:center;gap:12px;color:#FFC531;font-family:Montserrat;font-weight:800;font-size:30px;border-top:2px solid rgba(255,255,255,.15);padding-top:22px}
.s .ft svg{width:34px;height:34px}
.cta{width:1080px;height:1350px;background:#D7352B;color:#fff;padding:56px;display:flex;flex-direction:column}
.cta h1{font-family:Montserrat;font-weight:900;font-size:84px;line-height:1.02;margin-top:70px}
.cta ul{list-style:none;padding:0;margin-top:56px}
.cta li{font-size:40px;font-weight:700;padding:24px 0;border-bottom:2px solid rgba(255,255,255,.25)}
.cta li::before{content:'✓';color:#FFC531;font-weight:900;margin-right:18px}
.cta .wa{margin-top:auto;background:#1F9D55;border-radius:30px;padding:30px 36px}
.cta .wa .l{font-size:28px;font-weight:700}
.cta .wa .num{display:flex;align-items:center;gap:16px;font-family:Montserrat;font-weight:900;font-size:68px;margin-top:6px}
.cta .wa svg{width:60px;height:60px}
.cta .z{font-size:25px;font-weight:600;margin-top:8px;opacity:.95}`;

const slideHtml = (x, i, n) => base(1080, 1350, slideCss, `<div class="s">
${x.f2 ? `<div class="split"><img src="${img(x.f)}" style="object-position:${x.pos}"><img src="${img(x.f2)}" style="object-position:50% 45%"></div>` : `<img class="ph" src="${img(x.f)}" style="object-position:${x.pos}">`}
<div class="grad"></div>
<div class="top"><div class="pill"><img src="${logo}"></div><div class="n">${i}/${n}</div></div>
<div class="bot"><div class="tag">${x.k}</div><h1>${x.t}</h1><p>${x.s}</p></div>
<div class="ft">${wa}311 667 6799 · @vorticefrio</div></div>`);

const ctaHtml = (i, n) => base(1080, 1350, slideCss, `<div class="cta">
<div style="display:flex;justify-content:space-between;align-items:center"><div class="pill"><img src="${logo}"></div><div class="tag">SIN CONTRATOS</div></div>
<h1>¿Necesitas un cuarto frío o una reparación?</h1>
<ul><li>Fabricación de cuartos fríos</li><li>Reparación de cuartos fríos y neveras</li><li>Rieles y tubería para colgar</li><li>90 días de garantía en mano de obra</li></ul>
<div class="wa"><div class="l">Mándanos fotos por WhatsApp y te cotizamos</div><div class="num">${wa}311 667 6799</div><div class="z">De La Estrella a Bello · @vorticefrio</div></div></div>`);

// ---------- Anuncio con fotos ----------
const tiles = [
  ['cuarto-terminado.jpg', '50% 45%', 'Fabricación de cuartos fríos'],
  ['prueba-presion.jpg', '50% 30%', 'Reparación de cuartos fríos'],
  ['nevera-manometro.jpg', '50% 35%', 'Reparación de neveras'],
  ['condensadora-rieles.jpg', '20% 100%', 'Ganchos y rieles para colgar'],
];
const adCss = (h) => {
  const L = h > 1500;
  return `.w{height:${h}px;display:flex;flex-direction:column}
.hero{background:#D7352B;padding:${L ? 140 : 40}px 56px ${L ? 48 : 30}px}
.hero .top{display:flex;justify-content:space-between;align-items:center}
.hero h1{font-family:Montserrat;font-weight:900;color:#fff;font-size:${L ? 74 : 58}px;line-height:1.03;margin-top:${L ? 50 : 24}px}
.hero .sub{color:#ffe7e3;font-size:${L ? 30 : 26}px;margin-top:12px}
.grid{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px;padding:12px}
.t{position:relative;border-radius:22px;overflow:hidden;background:#2B1D14;min-height:0}
.t img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.t b{position:absolute;left:12px;right:12px;bottom:12px;background:rgba(43,29,20,.88);color:#fff;font-family:Montserrat;font-weight:800;font-size:${L ? 30 : 27}px;line-height:1.1;padding:12px 16px;border-radius:14px}
.foot{background:#1F9D55;color:#fff;padding:${L ? 36 : 18}px 56px ${L ? 110 : 20}px;display:flex;justify-content:space-between;align-items:center}
.foot .l{font-weight:700;font-size:25px}
.foot .num{display:flex;align-items:center;gap:14px;font-family:Montserrat;font-weight:900;font-size:${L ? 60 : 52}px}
.foot svg{width:${L ? 54 : 46}px;height:${L ? 54 : 46}px}
.foot .z{font-weight:600;font-size:22px;margin-top:4px;opacity:.95}
.foot .g{background:#FFC531;color:#2B1D14;font-family:Montserrat;font-weight:900;font-size:${L ? 26 : 23}px;text-align:center;border-radius:18px;padding:12px 16px;line-height:1.1}`;
};
const adHtml = (h) => base(1080, h, adCss(h), `<div class="w">
<div class="hero"><div class="top"><div class="pill"><img src="${logo}"></div><div class="tag">SIN CONTRATOS</div></div>
<h1>Cuartos fríos y neveras: trabajos reales, no fotos de internet</h1>
<div class="sub">Pagas solo el trabajo · Cotiza con fotos por WhatsApp</div></div>
<div class="grid">${tiles.map(([f, p, t]) => `<div class="t"><img src="${img(f)}" style="object-position:${p}"><b>${t}</b></div>`).join('')}</div>
<div class="foot"><div><div class="l">Escríbenos por WhatsApp</div><div class="num">${wa}311 667 6799</div><div class="z">De La Estrella a Bello · @vorticefrio</div></div><div class="g">90 días<br>de garantía</div></div>
</div>`);


// ---------- Carrusel 2: reparación paso a paso + posts de dos fotos ----------
const slides2 = [
  { f: 'compresor-quemado.jpg', pos: '50% 45%', k: '1 · DIAGNÓSTICO', t: 'Encontramos el compresor quemado', s: 'Retiramos el compresor y la tubería dañada' },
  { f: 'prueba-nitrogeno.jpg', pos: '50% 42%', k: '2 · PRUEBA DE FUGAS', t: 'Presurizamos con nitrógeno', s: 'Así encontramos fugas antes de cargar gas' },
  { f: 'vacio-carga.jpg', pos: '50% 50%', k: '3 · VACÍO Y CARGA', t: 'Hacemos vacío y cargamos el gas', s: 'Bomba de vacío, manómetros y refrigerante según el equipo' },
  { f: 'unidad-nueva.jpg', pos: '50% 55%', k: '4 · UNIDAD NUEVA', t: 'Compresor y condensador nuevos', s: 'Tubería en cobre y filtro secador nuevo' },
  { f: 'escarcha-evaporador.jpg', pos: '50% 50%', k: '5 · VUELVE EL FRÍO', t: 'El evaporador vuelve a enfriar', s: 'Revisamos que el frío llegue a todo el cuarto' },
];
const duoCss = slideCss + `
.d{width:1080px;height:1350px;background:#2B1D14;color:#fff;position:relative}
.d .hd{padding:44px 56px 0;display:flex;justify-content:space-between;align-items:center}
.d h1{font-family:Montserrat;font-weight:900;font-size:64px;line-height:1.04;padding:26px 56px 0}
.d .sb{color:#f3e6d6;font-size:30px;font-weight:600;padding:12px 56px 0}
.d .ph2{position:absolute;left:24px;right:24px;top:400px;height:780px;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.d .ph2 div{position:relative;border-radius:24px;overflow:hidden}
.d .ph2 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.d .ph2 b{position:absolute;left:16px;top:16px;font-family:Montserrat;font-weight:900;font-size:32px;padding:8px 18px;border-radius:999px}
.d .ft{position:absolute;left:56px;right:56px;bottom:40px;display:flex;align-items:center;gap:12px;color:#FFC531;font-family:Montserrat;font-weight:800;font-size:32px}
.d .ft svg{width:36px;height:36px}
.d .n{color:#fff;font-family:Montserrat;font-weight:800;font-size:26px;background:rgba(255,255,255,.15);padding:8px 18px;border-radius:999px}`;
const duoHtml = (t, sb, a, b2, cnt) => base(1080, 1350, duoCss, `<div class="d">
<div class="hd"><div class="pill"><img src="${logo}"></div>${cnt ? `<div class="n">${cnt}</div>` : '<div class="tag">SIN CONTRATOS</div>'}</div>
<h1>${t}</h1><div class="sb">${sb}</div>
<div class="ph2">${[a, b2].map(([f, pos, lab, bg, fg]) => `<div><img src="${img(f)}" style="object-position:${pos}"><b style="background:${bg};color:${fg}">${lab}</b></div>`).join('')}</div>
<div class="ft">${wa}311 667 6799 · @vorticefrio</div></div>`);
const antes = ['compresor-quemado.jpg', '50% 55%', 'ANTES', '#D7352B', '#fff'];
const despues = ['unidad-nueva.jpg', '60% 55%', 'DESPUÉS', '#1F9D55', '#fff'];

(async () => {
  const b = await chromium.launch();
  const shot = async (html, w, h, out) => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html, { waitUntil: 'networkidle' });
    const m = await p.evaluate(() => ({ bodyH: document.body.scrollHeight }));
    console.log(out, m);
    await p.screenshot({ path: path.join(__dirname, out) });
    await p.close();
  };
  const n = slides.length + 1;
  for (let i = 0; i < slides.length; i++) await shot(slideHtml(slides[i], i + 1, n), 1080, 1350, `carrusel-${i + 1}.png`);
  await shot(ctaHtml(n, n), 1080, 1350, `carrusel-${n}.png`);
  await shot(adHtml(1350), 1080, 1350, 'anuncio-fotos-feed.png');
  const n2 = slides2.length + 2;
  await shot(duoHtml('Compresor quemado → cuarto frío funcionando', 'Así reparamos una unidad condensadora · desliza 👉', antes, despues, `1/${n2}`), 1080, 1350, 'reparacion-1.png');
  for (let i = 0; i < slides2.length; i++) await shot(slideHtml(slides2[i], i + 2, n2), 1080, 1350, `reparacion-${i + 2}.png`);
  await shot(ctaHtml(n2, n2), 1080, 1350, `reparacion-${n2}.png`);
  await shot(duoHtml('Antes y después de una reparación', 'Reparamos cuartos fríos y neveras · Pagas solo el trabajo', antes, despues), 1080, 1350, 'antes-despues.png');
  await shot(duoHtml('También hornos y tableros eléctricos', 'Quemadores, válvulas de gas y control eléctrico', ['horno-quemadores.jpg', '50% 40%', 'HORNOS', '#FFC531', '#2B1D14'], ['tablero-electrico.jpg', '50% 45%', 'TABLEROS', '#FFC531', '#2B1D14']), 1080, 1350, 'hornos-tableros.png');
  await shot(adHtml(1920), 1080, 1920, 'anuncio-fotos-historia.png');
  await b.close();
})();
