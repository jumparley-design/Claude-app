// Generates the bakery campaign post images (1080x1080 PNG) with Playwright.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = '/home/user/Claude-app/campanas/panaderias/posts';
fs.mkdirSync(OUT, { recursive: true });
const LOGO = 'data:image/png;base64,' + fs.readFileSync('/home/user/Claude-app/logo.png').toString('base64');

const C = { red: '#D7352B', red2: '#B3271F', yel: '#FFC531', ora: '#F28C28', ink: '#2B1D14', wheat: '#F6E3C1', cream: '#FFF8EE', wa: '#1F9D55' };

// ---------- SVG pieces ----------
const defs = `<defs>
<linearGradient id="st" x1="0" x2="1"><stop offset="0" stop-color="#c9ccd1"/><stop offset=".5" stop-color="#f1f2f4"/><stop offset="1" stop-color="#a9adb4"/></linearGradient>
<linearGradient id="fi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd36b"/><stop offset="1" stop-color="#f28c28"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef7f9" stop-opacity=".95"/><stop offset="1" stop-color="#bfe0e8" stop-opacity=".7"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1d14"/><stop offset=".6" stop-color="#7a3a22"/><stop offset="1" stop-color="#f28c28"/></linearGradient>
<g id="loaf"><ellipse rx="34" ry="16" fill="#c97a2c"/><ellipse cy="-4" rx="30" ry="11" fill="#e2a052"/><path d="M-16-8q6 6 0 10M-2-10q6 6 0 10M12-8q6 6 0 10" stroke="#a8601f" stroke-width="3" fill="none" stroke-linecap="round"/></g>
<g id="bun"><circle r="13" fill="#e8b25e"/><circle cx="-3" cy="-4" r="7" fill="#f3cd83"/></g>
</defs>`;

const oven = (open = false) => `<g>
<ellipse cx="115" cy="318" rx="130" ry="10" fill="#000" opacity=".18"/>
<rect width="230" height="312" rx="8" fill="url(#st)"/><rect width="230" height="40" rx="8" fill="#8d9299"/>
<circle cx="30" cy="20" r="8" fill="${C.red}"/><circle cx="56" cy="20" r="8" fill="${C.yel}"/>
<rect x="140" y="12" width="70" height="16" rx="3" fill="${C.ink}"/><rect x="146" y="16" width="34" height="8" fill="${C.yel}"/>
<rect x="22" y="58" width="186" height="226" rx="10" fill="${C.ink}"/>
<rect x="30" y="66" width="170" height="210" rx="6" fill="url(#fi)"/>
<g fill="#8d4a17"><rect x="48" y="90" width="134" height="6"/><rect x="48" y="140" width="134" height="6"/><rect x="48" y="190" width="134" height="6"/><rect x="48" y="240" width="134" height="6"/><rect x="48" y="80" width="6" height="176"/><rect x="176" y="80" width="6" height="176"/></g>
${[[86,82],[146,82],[86,132],[146,132],[86,182],[146,182],[116,232]].map(([x,y])=>`<use href="#loaf" x="${x}" y="${y}"/>`).join('')}
${open ? `<path d="M208 58 300 30v282l-92-28Z" fill="#b5b9bf"/><path d="M220 70 288 50v230l-68-20Z" fill="${C.ink}" opacity=".85"/><rect x="270" y="150" width="8" height="70" rx="4" fill="#6b7077"/>` : `<rect x="214" y="120" width="8" height="90" rx="4" fill="#6b7077"/>`}
<rect y="300" width="230" height="12" fill="#6b7077"/></g>`;

const mixer = () => `<g>
<ellipse cx="105" cy="206" rx="110" ry="9" fill="#000" opacity=".18"/>
<rect x="20" y="170" width="170" height="32" rx="6" fill="#6b7077"/>
<rect x="120" width="70" height="180" rx="10" fill="url(#st)"/>
<rect x="40" y="10" width="150" height="54" rx="14" fill="#d9dce0"/>
<rect x="140" y="22" width="36" height="12" rx="3" fill="${C.ink}"/><circle cx="150" cy="48" r="6" fill="${C.wa}"/><circle cx="168" cy="48" r="6" fill="${C.red}"/>
<path d="M70 64v40q0 6 4 12" stroke="#8d9299" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M10 100h130l-14 70H24Z" fill="#c9ccd1"/><path d="M10 100h130l-3 14H13Z" fill="#eef0f2"/>
<ellipse cx="75" cy="108" rx="58" ry="10" fill="${C.wheat}"/></g>`;

const vitrina = () => `<g>
<rect y="120" width="330" height="62" rx="6" fill="${C.red}"/><rect y="120" width="330" height="10" fill="${C.red2}"/>
<path d="M10 120 40 20h270l20 100Z" fill="url(#gl)" stroke="#8d9299" stroke-width="4"/>
<rect x="40" y="14" width="270" height="10" rx="3" fill="#8d9299"/><rect x="30" y="74" width="290" height="5" fill="#8d9299"/>
<g transform="translate(70 66)"><use href="#bun"/><use href="#bun" x="32"/><use href="#bun" x="64"/></g>
<g transform="translate(200 60) scale(.8)"><use href="#loaf"/><use href="#loaf" x="80"/></g>
<g transform="translate(70 112)">${[0,32,64,96,128,160,192].map(x=>`<use href="#bun" x="${x}"/>`).join('')}</g></g>`;

const cart = (spark) => `<g stroke="${C.ink}" stroke-width="10" fill="none" stroke-linecap="round">
<path d="M10 0v250M150 0v250"/>${[30,80,130,180,230].map(y=>`<path d="M10 ${y}h140"/>`).join('')}
</g><circle cx="10" cy="262" r="12" fill="${C.ink}"/><circle cx="150" cy="262" r="12" fill="${C.ink}"/>
<g transform="translate(150 120)"><path d="M0 0l40-30M0 0l46 6M0 0l30 34M0 0l8-46" stroke="${spark}" stroke-width="6" stroke-linecap="round"/><circle r="10" fill="#fff"/></g>`;

const toolbox = () => `<g><rect y="40" width="200" height="110" rx="10" fill="${C.red}"/><rect y="40" width="200" height="30" rx="10" fill="${C.red2}"/>
<path d="M60 40v-22h80v22" stroke="${C.ink}" stroke-width="12" fill="none"/><rect x="86" y="62" width="28" height="18" rx="4" fill="${C.yel}"/>
<g transform="translate(150 150) rotate(-30)"><rect x="-8" y="-4" width="110" height="16" rx="8" fill="#8d9299"/><circle cx="104" cy="4" r="20" fill="#8d9299"/><circle cx="114" cy="4" r="10" fill="${C.cream}"/></g></g>`;

const phone = () => `<g><rect width="230" height="440" rx="34" fill="${C.ink}"/><rect x="14" y="40" width="202" height="380" rx="16" fill="#fff"/>
<rect x="85" y="16" width="60" height="10" rx="5" fill="#4a3a30"/>
<text x="30" y="80" font-family="Montserrat" font-weight="800" font-size="20" fill="${C.ink}">Reporte de visita</text>
${[0,1].map(i=>`<rect x="${30+i*90}" y="100" width="80" height="80" rx="8" fill="${i?C.wheat:'#ffd9a8'}"/><use href="#loaf" x="${70+i*90}" y="146"/>`).join('')}
${[0,1,2,3].map(i=>`<circle cx="42" cy="${215+i*44}" r="12" fill="${i<3?C.wa:C.yel}"/>${i<3?`<path d="M36 ${215+i*44}l5 5 9-10" stroke="#fff" stroke-width="3" fill="none"/>`:''}<rect x="64" y="${207+i*44}" width="${[130,110,140,100][i]}" height="14" rx="7" fill="#e6dccf"/>`).join('')}
</g>`;

const calendar = () => {
  const m = ['E','F','M','A','M','J','J','A','S','O','N','D'];
  const col = [C.wa, C.wa, C.yel, C.wa, C.wa, C.ora, C.wa, C.wa, C.yel, C.wa, C.wa, C.red];
  const rows = ['Hornos','Mojadora','Neveras','Vitrinas'];
  let s = `<rect width="760" height="360" rx="22" fill="#fff"/>`;
  m.forEach((x,i)=> s += `<text x="${190+i*46}" y="48" text-anchor="middle" font-family="Inter" font-weight="700" font-size="20" fill="${C.ink}">${x}</text>`);
  rows.forEach((r,j)=>{ s += `<text x="30" y="${110+j*66}" font-family="Inter" font-weight="600" font-size="22" fill="${C.ink}">${r}</text>`;
    m.forEach((_,i)=>{ s += `<circle cx="${190+i*46}" cy="${103+j*66}" r="14" fill="${col[(i+j*3)%12]}"/>`; }); });
  return s;
};

const doc = () => `<g><rect width="360" height="460" rx="12" fill="#fff"/><rect x="30" y="34" width="220" height="22" rx="6" fill="${C.ink}"/>
${[0,1,2,3,4,5].map(i=>`<rect x="30" y="${84+i*34}" width="${[300,280,300,240,290,200][i]}" height="12" rx="6" fill="#e6dccf"/>`).join('')}
<path d="M40 360c20-30 40 20 60-10s30 20 50 0" stroke="${C.ink}" stroke-width="4" fill="none"/><path d="M200 360c20-30 40 20 60-10s30 20 50 0" stroke="${C.red}" stroke-width="4" fill="none"/>
<rect x="30" y="376" width="130" height="3" fill="${C.ink}"/><rect x="196" y="376" width="130" height="3" fill="${C.ink}"/>
<text x="95" y="404" text-anchor="middle" font-family="Inter" font-size="16" fill="#6b5546">Vortice E&amp;C</text><text x="261" y="404" text-anchor="middle" font-family="Inter" font-size="16" fill="#6b5546">Cliente</text>
<g transform="translate(300 420) rotate(-12)"><circle r="44" fill="${C.yel}"/><text y="-4" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="20" fill="${C.ink}">90 días</text><text y="18" text-anchor="middle" font-family="Inter" font-weight="600" font-size="13" fill="${C.ink}">garantía</text></g></g>`;

const flame = () => `<g><path d="M0 120C-50 120-70 80-60 50c8-24 30-34 34-70 28 20 30 46 26 60 10-10 14-24 12-40 30 24 44 56 34 84-8 24-26 36-46 36Z" fill="${C.yel}"/><path d="M0 120c-24 0-34-20-30-36 4-14 18-20 20-40 16 14 18 30 14 40 8-6 12-14 10-24 16 16 22 34 16 46-4 10-14 14-30 14Z" fill="${C.ora}"/></g>`;

const person = () => `<g><circle cx="0" cy="-196" r="34" fill="#c98b5e"/><path d="M-36-206a36 36 0 0 1 72 0Z" fill="${C.yel}"/><rect x="-40" y="-214" width="80" height="10" rx="5" fill="${C.ora}"/>
<path d="M-50-150h100l14 130H-64Z" fill="${C.red}"/><rect x="-50" y="-20" width="44" height="120" rx="10" fill="#33415c"/><rect x="6" y="-20" width="44" height="120" rx="10" fill="#33415c"/>
<rect x="-60" y="94" width="56" height="18" rx="8" fill="${C.ink}"/><rect x="4" y="94" width="56" height="18" rx="8" fill="${C.ink}"/>
<path d="M50-140l40 90" stroke="${C.red}" stroke-width="28" stroke-linecap="round"/><g transform="translate(60 -50) scale(.6)">${toolbox()}</g></g>`;

const svg = (w, h, body, extra = '') => `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" ${extra}>${defs}${body}</svg>`;

// ---------- slide shell ----------
const css = `
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1080px;font-family:Inter,sans-serif;overflow:hidden}
.s{position:relative;width:1080px;height:1080px;padding:84px 84px 0;display:flex;flex-direction:column}
.red{background:${C.red};color:#fff}.dark{background:${C.ink};color:${C.wheat}}.cream{background:${C.cream};color:${C.ink}}.wheat{background:${C.wheat};color:${C.ink}}
h1{font-family:Montserrat,sans-serif;font-weight:800;line-height:1.02;letter-spacing:-.025em;font-size:84px}
h1.m{font-size:70px}h1.s{font-size:58px}
.y{color:${C.yel}}.r{color:${C.red}}
p.sub{font-size:36px;line-height:1.3;margin-top:26px;font-weight:600}
.art{flex:1;position:relative;margin-top:20px}
.art svg{position:absolute;inset:0}
.foot{flex:none;height:118px;display:flex;align-items:center;justify-content:space-between;margin:0 -84px;padding:0 60px;position:relative}
.foot .lg{background:#fff;border-radius:16px;padding:12px 20px;display:flex}.foot img{height:56px}
.foot b{font-size:30px;font-weight:700}
.red .foot{background:${C.red2}}.dark .foot{background:#1c130d}.cream .foot,.wheat .foot{background:${C.ink};color:${C.wheat}}
.cnt{position:absolute;top:30px;right:40px;font-weight:700;font-size:24px;padding:6px 16px;border-radius:99px;background:rgba(0,0,0,.18)}
.cream .cnt,.wheat .cnt{background:rgba(43,29,20,.1)}
.pill{display:inline-flex;align-items:center;gap:14px;background:${C.yel};color:${C.ink};border-radius:99px;padding:14px 30px;font-weight:800;font-size:34px;font-family:Montserrat;align-self:flex-start}
.chk{list-style:none;padding:0;margin-top:30px;display:grid;gap:18px;font-size:34px;font-weight:600}
.chk li{display:flex;gap:18px;align-items:center}.chk i{flex:none;width:44px;height:44px;border-radius:50%;background:${C.yel};display:grid;place-items:center;color:${C.ink};font-style:normal;font-weight:800;font-size:26px}
.big{font-family:Montserrat;font-weight:800;font-size:190px;line-height:.9;color:${C.red}}
.red .big{color:${C.yel}}
table{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0;font-size:27px;line-height:1.25;margin-top:32px;background:#fff;border-radius:22px;overflow:hidden}
th,td{padding:17px 18px;text-align:left;vertical-align:top;border-bottom:2px solid #efe3d1}
th{font-family:Montserrat;font-weight:800;font-size:28px}
td:first-child,th:first-child{font-weight:700;width:25%}
th:last-child,td:last-child{background:#fff1c7;font-weight:700}
tr:last-child td{border-bottom:0}
`;

const foot = () => `<div class="foot"><span class="lg"><img src="${LOGO}"></span><b>WhatsApp 311 667 6799</b></div>`;
const page = (cls, inner, cnt) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@800&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>${css}</style></head><body><div class="s ${cls}">${cnt ? `<span class="cnt">${cnt}</span>` : ''}${inner}${foot()}</div></body></html>`;

// ---------- the slides ----------
const S = [];
const add = (name, cls, inner, cnt) => S.push({ name, html: page(cls, inner, cnt) });
const art = (w, h, body, fit = 'xMidYMax meet', style = '') => `<div class="art" style="${style}">${svg(w, h, body, `preserveAspectRatio="${fit}"`)}</div>`;

// P2 · horno rotativo en visita
add('p02-horno-visita', 'red', `<h1 class="m">Así se ve un horno rotativo en una visita programada</h1>
<div class="art" style="display:flex;gap:40px;align-items:flex-end">
<div style="flex:none;width:400px;height:100%;position:relative">${svg(320, 330, `<g transform="translate(6 6)">${oven(true)}</g>`, 'preserveAspectRatio="xMidYMax meet"')}</div>
<ul class="chk" style="margin:0 0 40px"><li><i>✓</i>Quemadores y llama</li><li><i>✓</i>Ventilador, motor y giro</li><li><i>✓</i>Sensor de llama e ignición</li><li><i>✓</i>Fugas de gas</li></ul></div>`);

// P3 · plan firmado (5)
add('p03-1-plan-firmado', 'red', `<h1 style="font-size:104px;margin-top:10px">¿Tu técnico te entrega esto?</h1>
${art(1000, 520, `<g transform="translate(80 60) rotate(-6)">${doc()}</g><g transform="translate(560 40) rotate(5) scale(.9)">${phone()}</g>`)}`, '1/5');
add('p03-2-plan-firmado', 'cream', `<h1>Cronograma anual <span class="r">por equipo</span></h1>
<p class="sub" style="color:#6b5546">Cada mes sabes qué se revisa y en qué equipo.</p>
${art(800, 400, `<g transform="translate(20 20)">${calendar()}</g>`, 'xMidYMid meet')}
<p style="font-size:22px;color:#6b5546;margin:0 0 16px">Ejemplo ilustrativo</p>`, '2/5');
add('p03-3-plan-firmado', 'dark', `<h1>Cada equipo con <span class="y">sus tareas</span></h1>
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:22px;margin:56px 0 auto">
${[['Mensual','Limpieza, lubricación, quemadores'],['Trimestral','Presiones, sensores, fugas de gas'],['Semestral','Calibración, eléctrica, empaques'],['Anual','Refrigerante, aceite del reductor']].map(([a,b],i)=>`<div style="background:${[C.wa,C.yel,C.ora,C.red][i]};color:${i==1?C.ink:'#fff'};border-radius:24px;padding:34px"><div style="font:800 46px Montserrat">${a}</div><div style="font-size:30px;margin-top:12px;font-weight:600">${b}</div></div>`).join('')}</div>`, '3/5');
add('p03-4-plan-firmado', 'wheat', `<div style="display:flex;gap:50px;flex:1;align-items:center">
<div style="flex:1"><h1>Reporte <span class="r">con fotos</span> después de cada visita</h1><p class="sub" style="color:#6b5546">Lo que está bien, lo que hay que atender y las recomendaciones. Directo a tu WhatsApp.</p></div>
<div style="flex:none;width:330px;height:640px;position:relative">${svg(230, 440, phone(), 'preserveAspectRatio="xMidYMid meet"')}</div></div>`, '4/5');
add('p03-5-plan-firmado', 'red', `<h1 style="font-size:96px">Plan firmado por las dos partes.</h1>
<div style="display:flex;flex-direction:column;gap:26px;margin:60px 0 auto">
<span class="pill">Garantía de 90 días en mano de obra</span><span class="pill" style="background:#fff">Cronograma de 12 meses</span><span class="pill" style="background:#fff">Cuenta de cobro formal</span></div>
<p class="sub" style="margin:0 0 50px">Pide tu diagnóstico gratis.</p>`, '5/5');

// P4 · comparativo
add('p04-tecnico-vs-plan', 'cream', `<h1 style="font-size:60px">Antes de contratar un técnico de planta, <span class="r">haz la cuenta</span></h1>
<table><tr><th></th><th>Técnico de nómina</th><th>Plan Vortice</th></tr>
<tr><td>Costo</td><td>Más de $&nbsp;2.300.000 + prestaciones</td><td>Desde $&nbsp;1.000.000 al mes</td></tr>
<tr><td>Cubre</td><td>Lo que él sepa</td><td>Hornos, refrigeración, maquinaria, electricidad y soldadura</td></tr>
<tr><td>Incapacidad y vacaciones</td><td>Te quedas sin técnico</td><td>Siempre hay respuesta</td></tr>
<tr><td>Reporte</td><td>Depende</td><td>Con fotos, cada visita</td></tr></table>
<p style="font-size:20px;color:#6b5546;margin:14px 0 auto">Salario de referencia: vacantes publicadas de técnico de mantenimiento en plantas de alimentos de Medellín, 2026.</p>`);

// P5 · mojadora
add('p05-mojadora', 'wheat', `<h1>Tu mojadora trabaja <span class="r">todos los días</span></h1>
<div class="art" style="display:flex;gap:30px;align-items:flex-end">
<div style="flex:none;width:400px;height:100%;position:relative">${svg(220, 220, `<g transform="translate(5 8)">${mixer()}</g>`, 'preserveAspectRatio="xMidYMax meet"')}</div>
<div style="margin-bottom:40px"><p style="font:800 32px Montserrat">Por eso entra en cada visita del plan:</p>
<ul class="chk" style="margin-top:18px;font-size:30px"><li><i>✓</i>Lubricación</li><li><i>✓</i>Correas, cadenas, rodillos y ganchos</li><li><i>✓</i>Revisión eléctrica y paros</li><li><i>✓</i>Aceite del reductor</li></ul></div></div>`);

// P6 · zona
const stops = ['La Estrella','Itagüí','Sabaneta','Envigado','Medellín','Bello'];
add('p06-zona', 'dark', `<h1>Atendemos de <span class="y">La Estrella a Bello</span></h1>
<div style="position:relative;margin:44px 0 0 20px;flex:1">
<div style="position:absolute;left:23px;top:30px;height:${84*5}px;width:12px;background:${C.yel};border-radius:6px"></div>
${stops.map(s=>`<div style="position:relative;display:flex;align-items:center;gap:34px;height:84px"><span style="flex:none;width:58px;height:58px;border-radius:50%;background:${C.red};border:8px solid ${C.ink};box-shadow:0 0 0 5px ${C.yel}"></span><span style="font:800 42px Montserrat;color:#fff">${s}</span></div>`).join('')}
<p style="position:absolute;right:0;top:150px;width:420px;font-size:32px;line-height:1.35">Una sola ruta para cumplir la respuesta a fallas en <b class="y">máximo 4 horas</b>.</p></div>`);

// P7 · 5 señales (7)
const sig = [
  ['La llama se ve amarilla o se apaga sola.', svg(300,300,`<g transform="translate(150 160)">${flame()}</g>`, 'preserveAspectRatio="xMidYMid meet"')],
  ['El pan sale más dorado de un lado que del otro.', svg(300,200,`<g transform="translate(150 100) scale(3.6)"><ellipse rx="34" ry="16" fill="#e2a052"/><path d="M0-16A34 16 0 0 1 0 16Z" fill="#7a3a12"/><path d="M-16-6q6 6 0 10M-2-8q6 6 0 10M12-6q6 6 0 10" stroke="#a8601f" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`, 'preserveAspectRatio="xMidYMid meet"')],
  ['El carro gira con golpes o ruido.', svg(400,300,`<g transform="translate(120 20)">${cart(C.red)}</g><text x="290" y="70" font-family="Montserrat" font-weight="800" font-size="48" fill="${C.red}">¡Pum!</text>`, 'preserveAspectRatio="xMidYMid meet"')],
  ['Se demora más en calentar.', svg(300,300,`<circle cx="150" cy="150" r="120" fill="#fff" stroke="${C.ink}" stroke-width="12"/><path d="M150 150V60M150 150l60 40" stroke="${C.red}" stroke-width="12" stroke-linecap="round"/><circle cx="150" cy="150" r="12" fill="${C.ink}"/>`, 'preserveAspectRatio="xMidYMid meet"')],
];
add('p07-1-senales-horno', 'red', `<h1 style="font-size:96px">5 señales de que tu horno necesita revisión</h1>
${art(320, 330, `<g transform="translate(45 6)">${oven()}</g>`)}`, '1/7');
sig.forEach(([t, a], i) => add(`p07-${i+2}-senales-horno`, 'cream', `<div class="big">${i+1}</div><h1 class="m" style="margin-top:18px">${t}</h1>
<div class="art" style="margin-bottom:30px">${a}</div>`, `${i+2}/7`));
add('p07-6-senales-horno', 'red', `<div class="big">5</div><h1 class="m" style="margin-top:18px">Huele a gas cerca del horno.</h1>
<div style="margin:50px 0 auto;background:#fff;color:${C.ink};border-radius:26px;padding:40px 44px;border-left:22px solid ${C.yel}">
<p style="font:800 44px Montserrat;color:${C.red}">Esta es urgente.</p>
<p style="font-size:38px;font-weight:600;margin-top:14px;line-height:1.3">Cierra el gas, ventila y llama.</p></div>`, '6/7');
add('p07-7-senales-horno', 'dark', `<h1 style="font-size:96px">¿Viste alguna?</h1>
<p class="sub" style="font-size:44px">El diagnóstico es <span class="y">gratis</span>.</p>
${art(640, 330, `<g transform="translate(60 6)">${oven()}</g><g transform="translate(380 170)">${toolbox()}</g>`)}`, '7/7');

// P8 · madrugada
add('p08-madrugada', 'dark', `<div style="position:absolute;inset:0 0 118px">${svg(1080, 962, `<rect width="1080" height="962" fill="url(#sky)"/>
<circle cx="900" cy="300" r="64" fill="${C.yel}" opacity=".9"/>
${[[120,330],[300,380],[520,350],[700,400],[980,440]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity=".7"/>`).join('')}
<g transform="translate(0 70)"><rect x="480" y="470" width="520" height="440" fill="${C.cream}"/><path d="M460 470h560v70H460Z" fill="${C.red}"/>
${[0,1,2,3,4,5,6].map(i=>`<path d="M${460+i*80} 540h80l-40 46Z" fill="${i%2?C.cream:C.red}"/>`).join('')}
<text x="740" y="520" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="40" fill="#fff">PANADERÍA</text>
<rect x="540" y="630" width="200" height="190" rx="6" fill="#ffd36b"/><rect x="800" y="630" width="140" height="280" rx="6" fill="${C.ink}"/>
<g transform="translate(640 740) scale(.8)"><use href="#loaf"/><use href="#loaf" x="80" y="-30"/><use href="#loaf" x="-80" y="-30"/></g>
</g><rect y="910" width="1080" height="52" fill="#1c130d"/>
<g transform="translate(300 800)">${person()}</g>`, 'preserveAspectRatio="xMidYMax slice"')}</div>
<h1 style="position:relative;color:#fff;max-width:820px">Las panaderías empiezan temprano. <span class="y">Nosotros también.</span></h1>
<p class="sub" style="position:relative;color:${C.wheat};max-width:430px;font-size:32px">Visitas programadas para no parar tu producción.</p>
<div style="flex:1"></div>`);

// P9 · así trabajamos (5)
add('p09-1-asi-trabajamos', 'red', `<h1 style="font-size:120px;margin-top:30px">Así trabajamos</h1><p class="sub" style="font-size:42px">4 pasos, con todo por escrito.</p>
${art(900, 300, `<path d="M80 150H820" stroke="${C.yel}" stroke-width="14" stroke-linecap="round"/>${[0,1,2,3].map(i=>`<circle cx="${80+i*246}" cy="150" r="56" fill="#fff"/><text x="${80+i*246}" y="172" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="60" fill="${C.red}">${i+1}</text>`).join('')}`, 'xMidYMid meet')}`, '1/5');
const steps = [
  ['Diagnóstico gratis de todos tus equipos.', 'Más o menos 1 hora. Te dejamos por escrito cómo están.', `<g transform="translate(40 30)">${oven()}</g><g transform="translate(330 140)">${mixer()}</g>`, 600, 360],
  ['Propuesta con tus equipos y el valor exacto.', 'Escoges el plan que te sirve.', `<g transform="translate(140 10)">${doc()}</g>`, 640, 490],
  ['Plan anual firmado con cronograma.', 'Condiciones claras para los dos.', `<g transform="translate(20 20)">${calendar()}</g>`, 800, 400],
  ['Visitas programadas y reporte con fotos.', 'Sin parar tu producción.', `<g transform="translate(40 20)">${phone()}</g><g transform="translate(320 300)">${toolbox()}</g>`, 580, 480],
];
steps.forEach(([t, d, a, w, h], i) => add(`p09-${i+2}-asi-trabajamos`, i % 2 ? 'wheat' : 'cream', `<span class="pill" style="background:${C.red};color:#fff">Paso ${i+1}</span>
<h1 class="m" style="margin-top:28px">${t}</h1><p class="sub" style="color:#6b5546;font-weight:400;margin-top:16px">${d}</p>
${art(w, h, a, 'xMidYMid meet', 'margin-bottom:24px')}`, `${i+2}/5`));

// P10 · cierre
add('p10-diagnostico-gratis', 'red', `<h1 style="font-size:92px">Diagnóstico <span class="y">GRATIS</span> para tu panadería</h1>
<p class="sub">Hornos, mojadoras, cilindros, neveras y vitrinas. Un solo técnico responsable de todo.</p>
${art(1000, 340, `<circle cx="500" cy="420" r="300" fill="${C.yel}"/><g transform="translate(140 130) scale(.9)">${mixer()}</g><g transform="translate(390 20)">${oven()}</g><g transform="translate(650 150) scale(.95)">${vitrina()}</g>`)}
<div style="display:flex;justify-content:space-between;align-items:center;margin:16px 0 28px;gap:20px"><span class="pill" style="white-space:nowrap;font-size:32px">Planes desde $&nbsp;1.000.000 al mes</span><span style="font-size:26px;font-weight:700;white-space:nowrap">La Estrella a Bello</span></div>`);

(async () => {
  const only = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  for (const s of S) {
    if (only && !s.name.startsWith(only)) continue;
    await p.setContent(s.html, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const bad = await p.evaluate(() => { const out = []; const f = document.querySelector('.foot').getBoundingClientRect(); for (const e of document.querySelectorAll('h1,p,table,ul,.pill,.big')) { const x = e.getBoundingClientRect(); if (x.right > 1000 && e.tagName !== 'TABLE' || x.bottom > f.top + 1) out.push(e.tagName + ':' + e.textContent.slice(0, 24) + ' r=' + Math.round(x.right) + ' b=' + Math.round(x.bottom)); } return out; });
    await p.screenshot({ path: path.join(OUT, s.name + '.png') });
    console.log(s.name, bad.length ? 'CHECK ' + bad.join(' | ') : 'ok');
  }
  await b.close();
})();
