const { chromium } = require('playwright');
const fs = require('fs');
const caps = JSON.parse(fs.readFileSync('captions.json','utf8'));
const head = `<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Inter:wght@500;700&display=swap" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent;font-family:Montserrat,sans-serif;overflow:hidden}
.cap{position:absolute;left:70px;right:70px;top:1330px;text-align:center}
.cap span{display:inline;font-weight:900;font-size:64px;line-height:1.22;color:#fff;background:#2B1D14;padding:6px 18px;box-decoration-break:clone;-webkit-box-decoration-break:clone;border-radius:14px}
.cap b{color:#FFC531}
.warn{position:absolute;top:150px;left:50%;transform:translateX(-50%);background:#FFC531;color:#2B1D14;font-weight:800;font-size:38px;padding:14px 28px;border-radius:999px;white-space:nowrap;display:flex;align-items:center;gap:14px;box-shadow:0 6px 24px rgba(0,0,0,.35)}
.tri{width:0;height:0;border-left:22px solid transparent;border-right:22px solid transparent;border-bottom:38px solid #D7352B;position:relative}
.tri:after{content:"!";position:absolute;left:-6px;top:6px;color:#fff;font-size:26px;font-weight:900}
.label{position:absolute;left:60px;top:260px;background:#D7352B;color:#fff;font-weight:800;font-size:46px;padding:16px 28px;border-radius:18px;box-shadow:0 6px 24px rgba(0,0,0,.35)}
.big{position:absolute;right:60px;top:300px;background:#D7352B;color:#fff;font-weight:900;font-size:120px;padding:10px 36px;border-radius:26px;box-shadow:0 8px 30px rgba(0,0,0,.45)}
.card{position:absolute;left:60px;right:60px;top:230px;background:#FFF8EE;border-radius:40px;padding:56px 54px;box-shadow:0 20px 60px rgba(0,0,0,.45);color:#2B1D14}
.card h2{font-weight:900;font-size:62px;line-height:1.08;margin-bottom:34px}
.row{margin:26px 0}.row .t{font-family:Inter;font-weight:700;font-size:38px;margin-bottom:14px;display:flex;justify-content:space-between}
.bar{height:70px;border-radius:16px;background:#eadfcf;position:relative;overflow:hidden}
.fill{position:absolute;left:0;top:0;bottom:0;border-radius:16px}
.verdict{margin-top:34px;background:#D7352B;color:#fff;font-weight:900;font-size:48px;padding:22px 26px;border-radius:20px;text-align:center}
.ok{width:150px;height:150px;border-radius:50%;background:#1F9D55;margin:0 auto 34px;display:flex;align-items:center;justify-content:center}
.wa{display:flex;align-items:center;justify-content:center;gap:18px;background:#1F9D55;color:#fff;font-weight:900;font-size:60px;padding:26px;border-radius:24px;margin-top:30px}
</style>`;
const check = `<svg width="90" height="90" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const hl = s => s.replace(/(17 amperios|4,8 y 5 amperios|3 veces|nunca giró|relé|capacitor|mucho más barato|escríbeme|muerto|salvar)/g,'<b>$1</b>');
const pages = {};
caps.forEach((c,i)=> pages[`cap${String(i).padStart(2,'0')}`] = `<div class="cap"><span>${hl(c.text)}</span></div>`);
pages.warn = `<div class="warn"><div class="tri"></div>Prueba con tensión · Solo técnicos</div>`;
pages.label1 = `<div class="label" style="top:250px">Nevera industrial · Compresor 1/3 HP</div>`;
pages.amp = `<div class="big">≈ 17 A</div>`;
const bars = (n) => `<div class="card"><h2>¿Cuánto debería jalar?</h2>
<div class="row"><div class="t"><span>Trabajando normal</span><span style="color:#1F9D55">4,8 – 5 A</span></div><div class="bar"><div class="fill" style="width:27%;background:#1F9D55"></div></div></div>
${n>=2?`<div class="row"><div class="t"><span>Este, forzado</span><span style="color:#D7352B">≈ 17 A</span></div><div class="bar"><div class="fill" style="width:94%;background:#D7352B"></div></div></div>
<div style="font-family:Inter;font-weight:700;font-size:36px;margin-top:20px">Más de 3 veces lo normal… <b style="color:#D7352B">y nunca giró</b></div>`:''}
${n>=3?`<div class="verdict">Pegado o motor dañado</div>`:''}</div>`;
pages.card1 = bars(1); pages.card2 = bars(2); pages.card3 = bars(3);
pages.done = `<div class="card" style="top:330px;text-align:center"><div class="ok">${check}</div><h2 style="margin-bottom:18px">Compresor reemplazado</h2><div style="font-family:Inter;font-weight:700;font-size:44px">La nevera volvió a enfriar</div></div>`;
pages.tip = `<div class="card" style="top:280px"><div style="font-family:Inter;font-weight:700;font-size:36px;color:#D7352B;letter-spacing:2px;margin-bottom:16px">CONSEJO DE TÉCNICO</div><h2>Antes de cambiar un compresor, <span style="color:#D7352B">pruébalo.</span></h2><div style="font-family:Inter;font-weight:700;font-size:42px;line-height:1.3">A veces es solo el <b>relé</b> o el <b>capacitor</b>… y sale mucho más barato.</div></div>`;
pages.cta = `<div class="card" style="top:260px;text-align:center"><div style="background:#fff;border-radius:999px;padding:22px 40px;display:inline-block;margin-bottom:34px;box-shadow:0 4px 18px rgba(0,0,0,.12)"><img src="logo.png" style="height:110px"></div>
<h2>¿Tu nevera no arranca?</h2><div style="font-family:Inter;font-weight:700;font-size:40px">Diagnóstico en Medellín y el Valle de Aburrá</div>
<div class="wa">WhatsApp 311 667 6799</div><div style="font-weight:800;font-size:44px;margin-top:28px;color:#D7352B">@vorticefrio</div></div>`;
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1080,height:1920}});
  for (const [k,v] of Object.entries(pages)) {
    await p.goto('file://'+process.cwd()+'/blank.html');
    await p.setContent(`<html><head>${head}</head><body>${v}</body></html>`,{waitUntil:'networkidle'});
    await p.screenshot({path:`ov/${k}.png`,omitBackground:true});
  }
  await b.close();
})();
