// Genera el anuncio de servicio técnico sin contrato (feed 1080x1350 e historia 1080x1920).
// Uso: node generar-anuncio.js   (requiere playwright y ../../logo.png)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '../../logo.png')).toString('base64');
const S = '#fff';
const ic = {
  cuarto: `<svg viewBox="0 0 64 64"><rect x="8" y="10" width="48" height="46" rx="4" fill="none" stroke="${S}" stroke-width="4"/><line x1="32" y1="10" x2="32" y2="56" stroke="${S}" stroke-width="4"/><rect x="36" y="28" width="4" height="12" rx="2" fill="${S}"/><g stroke="${S}" stroke-width="3" stroke-linecap="round"><line x1="20" y1="24" x2="20" y2="42"/><line x1="12" y1="33" x2="28" y2="33"/><line x1="14" y1="27" x2="26" y2="39"/><line x1="26" y1="27" x2="14" y2="39"/></g></svg>`,
  repara: `<svg viewBox="0 0 64 64"><rect x="6" y="18" width="36" height="38" rx="4" fill="none" stroke="${S}" stroke-width="4"/><line x1="6" y1="30" x2="42" y2="30" stroke="${S}" stroke-width="4"/><path d="M52 6a10 10 0 0 0-9.6 12.8L28 33.2l4.8 4.8 14.4-14.4A10 10 0 0 0 58 13l-6 3-3-3 3-6z" fill="${S}"/></svg>`,
  nevera: `<svg viewBox="0 0 64 64"><rect x="14" y="4" width="36" height="56" rx="5" fill="none" stroke="${S}" stroke-width="4"/><line x1="14" y1="24" x2="50" y2="24" stroke="${S}" stroke-width="4"/><rect x="20" y="11" width="4" height="8" rx="2" fill="${S}"/><rect x="20" y="30" width="4" height="12" rx="2" fill="${S}"/></svg>`,
  riel: `<svg viewBox="0 0 64 64"><rect x="4" y="10" width="56" height="7" rx="3.5" fill="${S}"/><line x1="10" y1="17" x2="10" y2="6" stroke="${S}" stroke-width="4"/><line x1="54" y1="17" x2="54" y2="6" stroke="${S}" stroke-width="4"/><g fill="none" stroke="${S}" stroke-width="4" stroke-linecap="round"><path d="M20 17v14a6 6 0 1 0 6 6"/><path d="M40 17v14a6 6 0 1 0 6 6"/></g></svg>`,
};
const items = [
  ['cuarto', 'Fabricación de cuartos fríos', 'A la medida de tu negocio'],
  ['repara', 'Reparación de cuartos fríos', 'Gas, compresores, eléctrico y puertas'],
  ['nevera', 'Reparación de neveras', 'Vitrinas, congeladores y neveras en general'],
  ['riel', 'Rieles y tubería para colgar', 'Canales de cerdo y res, ganchos y soldadura'],
];
const wa = `<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.2 1.3z"/></svg>`;

const html = (h) => `<html><head><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Inter:wght@500;600;700&display=swap" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}
body{width:1080px;height:${h}px;font-family:Inter;color:#2B1D14;background:#FFF8EE}
.w{height:${h}px;display:flex;flex-direction:column}
.hero{background:#D7352B;padding:${h > 1500 ? 150 : 48}px 64px ${h > 1500 ? 64 : 36}px}
.top{display:flex;align-items:center;justify-content:space-between}
.pill{background:#fff;border-radius:999px;padding:14px 30px}.pill img{height:62px;display:block}
.tag{background:#FFC531;color:#2B1D14;font-family:Montserrat;font-weight:900;font-size:26px;padding:12px 22px;border-radius:999px;white-space:nowrap}
h1{font-family:Montserrat;font-weight:900;color:#fff;font-size:${h > 1500 ? 76 : 62}px;line-height:1.03;margin-top:${h > 1500 ? 64 : 30}px}
.sub{color:#ffe7e3;font-size:${h > 1500 ? 30 : 27}px;margin-top:14px;line-height:1.3}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:${h > 1500 ? 56 : 30}px 64px 0}
.card{background:#2B1D14;color:#fff;border-radius:26px;padding:${h > 1500 ? 34 : 22}px 24px}
.card svg{width:${h > 1500 ? 84 : 58}px;height:${h > 1500 ? 84 : 58}px;display:block;margin-bottom:${h > 1500 ? 16 : 12}px}
.card b{display:block;font-family:Montserrat;font-weight:800;font-size:${h > 1500 ? 34 : 31}px;line-height:1.1}
.card span{display:block;color:#e9d9c6;font-size:${h > 1500 ? 25 : 23}px;margin-top:8px;line-height:1.25}
.why{display:flex;gap:14px;flex-wrap:wrap;padding:${h > 1500 ? 44 : 24}px 64px 0}
.why div{flex:1 1 0;min-width:0;background:#fff;border:3px solid #2B1D14;border-radius:20px;padding:16px 14px;text-align:center;font-weight:700;font-size:${h > 1500 ? 27 : 25}px;line-height:1.2}
.why div b{display:block;font-family:Montserrat;font-weight:900;color:#D7352B;font-size:${h > 1500 ? 34 : 31}px}
.foot{margin-top:auto;background:#1F9D55;color:#fff;padding:${h > 1500 ? 44 : 20}px 64px ${h > 1500 ? 120 : 22}px}
.foot .l{font-weight:700;font-size:26px;opacity:.95}
.foot .n{display:flex;align-items:center;gap:16px;font-family:Montserrat;font-weight:900;font-size:${h > 1500 ? 64 : 56}px;margin-top:4px}
.foot .n svg{width:${h > 1500 ? 58 : 50}px;height:${h > 1500 ? 58 : 50}px}
.foot .z{font-weight:600;font-size:24px;margin-top:6px;opacity:.95}
</style></head><body><div class="w">
<div class="hero"><div class="top"><div class="pill"><img src="${logo}"></div><div class="tag">SIN CONTRATOS</div></div>
<h1>¿Se te dañó el cuarto frío o la nevera?</h1>
<div class="sub">Técnicos en refrigeración para carnicerías, panaderías, restaurantes y negocios.</div></div>
<div class="grid">${items.map(([k, t, d]) => `<div class="card">${ic[k]}<b>${t}</b><span>${d}</span></div>`).join('')}</div>
<div class="why"><div><b>Pagas</b>solo el trabajo</div><div><b>Cotiza</b>con fotos por WhatsApp</div><div><b>90 días</b>de garantía en mano de obra</div></div>
<div class="foot"><div class="l">Escríbenos y mándanos fotos del equipo</div><div class="n">${wa}311 667 6799</div><div class="z">De La Estrella a Bello · @vorticefrio</div></div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  for (const [h, name] of [[1350, 'anuncio-feed.png'], [1920, 'anuncio-historia.png']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: h } });
    await p.setContent(html(h), { waitUntil: 'networkidle' });
    const over = await p.evaluate(() => {
      const f = document.querySelector('.foot').getBoundingClientRect();
      const w = document.querySelector('.why').getBoundingClientRect();
      return { footTop: f.top, whyBottom: w.bottom, bodyH: document.body.scrollHeight };
    });
    console.log(name, over);
    await p.screenshot({ path: path.join(__dirname, name) });
    await p.close();
  }
  await b.close();
})();
