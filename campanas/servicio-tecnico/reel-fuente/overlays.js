const { chromium } = require('playwright');
const fs = require('fs');
const logo = 'data:image/png;base64,' + fs.readFileSync('/home/user/Claude-app/logo.png').toString('base64');
const wa = `<svg viewBox="0 0 24 24" fill="#fff" style="width:64px;height:64px"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.2 1.3z"/></svg>`;
const css = `*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:transparent;font-family:Inter}
.pill{position:absolute;top:150px;left:50%;transform:translateX(-50%);background:#fff;border-radius:999px;padding:14px 30px}.pill img{height:60px;display:block}
.h{position:absolute;top:290px;left:60px;right:60px;text-align:center;font-family:Montserrat;font-weight:900;color:#fff;font-size:86px;line-height:1.04;text-shadow:0 4px 18px rgba(0,0,0,.6)}
.h em{font-style:normal;background:#FFC531;color:#2B1D14;padding:0 18px;border-radius:14px;text-shadow:none}
.s{position:absolute;top:1290px;left:60px;right:60px;text-align:center;color:#fff;font-weight:700;font-size:46px;line-height:1.2;text-shadow:0 3px 14px rgba(0,0,0,.7)}
.f{position:absolute;bottom:190px;left:60px;right:60px;background:#1F9D55;border-radius:30px;color:#fff;padding:28px 30px;text-align:center}
.f .l{font-weight:700;font-size:34px}.f .n{display:flex;justify-content:center;align-items:center;gap:16px;font-family:Montserrat;font-weight:900;font-size:76px;margin-top:4px}
.f .z{font-size:28px;font-weight:600;margin-top:4px}`;
const pages = {
  a: `<div class="pill"><img src="${logo}"></div><div class="h">Cuarto de congelación <em>bajo cero</em></div><div class="s">Control de temperatura y deshielo automático</div>`,
  b: `<div class="pill"><img src="${logo}"></div><div class="h">¿Tu cuarto frío <em>no enfría</em>?</div><div class="s">Fabricamos y reparamos cuartos fríos y neveras. Sin contratos.</div>`,
  c: `<div class="f"><div class="l">Mándanos fotos y te cotizamos</div><div class="n">${wa}311 667 6799</div><div class="z">De La Estrella a Bello · @vorticefrio</div></div>`,
};
(async () => {
  const b = await chromium.launch();
  for (const [k, body] of Object.entries(pages)) {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@900&family=Inter:wght@600;700&display=swap" rel="stylesheet"><style>${css}</style></head><body>${body}</body></html>`, { waitUntil: 'networkidle' });
    await p.screenshot({ path: `${k}.png`, omitBackground: true });
  }
  await b.close();
})();
