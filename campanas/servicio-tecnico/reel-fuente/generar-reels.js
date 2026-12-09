// Reels verticales (1080x1920) hechos con las fotos reales: reparación y fabricación.
// Uso: node reel-fuente/generar-reels.js   (requiere playwright y ffmpeg). Salida: reel-reparacion.mp4, reel-fabricacion.mp4
// Sin música a propósito: agrega un audio en tendencia desde Instagram al publicar.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..');
const FOT = path.join(DIR, 'fotos');
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'reels-'));
const FPS = 30;
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(DIR, '../../logo.png')).toString('base64');
const wa = `<svg viewBox="0 0 24 24" fill="#fff" style="width:70px;height:70px"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.2 1.3z"/></svg>`;

const css = `*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:transparent;font-family:Inter}
.pill{position:absolute;top:130px;left:50%;transform:translateX(-50%);background:#fff;border-radius:999px;padding:12px 28px}.pill img{height:56px;display:block}
.box{position:absolute;top:300px;left:60px;right:60px;text-align:center}
.k{display:inline-block;background:#FFC531;color:#2B1D14;font-family:Montserrat;font-weight:900;font-size:36px;padding:10px 24px;border-radius:999px;margin-bottom:22px}
.t{font-family:Montserrat;font-weight:900;color:#fff;font-size:96px;line-height:1.04;text-shadow:0 5px 24px rgba(0,0,0,.75),0 0 4px rgba(0,0,0,.6)}
.t em{font-style:normal;background:#D7352B;padding:0 20px;border-radius:16px;text-shadow:none}
.t i{font-style:normal;background:#1F9D55;padding:0 20px;border-radius:16px;text-shadow:none}
.cta{width:1080px;height:1920px;background:#D7352B;color:#fff;padding:150px 70px;display:flex;flex-direction:column}
.cta .lg{background:#fff;border-radius:999px;padding:14px 30px;align-self:flex-start}.cta .lg img{height:64px;display:block}
.cta h1{font-family:Montserrat;font-weight:900;font-size:104px;line-height:1.02;margin-top:110px}
.cta p{font-size:44px;font-weight:700;margin-top:40px;line-height:1.3}
.cta .w{margin-top:auto;margin-bottom:260px;background:#1F9D55;border-radius:34px;padding:36px}
.cta .w .l{font-size:36px;font-weight:700}.cta .w .n{display:flex;align-items:center;gap:18px;font-family:Montserrat;font-weight:900;font-size:84px;margin-top:6px}
.cta .w .z{font-size:30px;font-weight:600;margin-top:6px}`;
const txt = (k, t) => `<div class="pill"><img src="${logo}"></div><div class="box">${k ? `<div class="k">${k}</div>` : ''}<div class="t">${t}</div></div>`;
const cta = (h, p) => `<div class="cta"><div class="lg"><img src="${logo}"></div><h1>${h}</h1><p>${p}</p><div class="w"><div class="l">Mándanos fotos por WhatsApp</div><div class="n">${wa}311 667 6799</div><div class="z">De La Estrella a Bello · @vorticefrio</div></div></div>`;

// Cada escena: foto (f) o video (v) con texto encima, o tarjeta final (cta). d = segundos.
const reels = {
  'reel-reparacion.mp4': [
    { f: 'compresor-quemado.jpg', d: 2.2, html: txt('', 'Así encontramos este <em>compresor</em>') },
    { f: 'reparacion-banco.jpg', d: 1.3, html: txt('PASO 1', 'Desarmamos todo') },
    { f: 'prueba-nitrogeno.jpg', d: 1.3, html: txt('PASO 2', 'Prueba de fugas con nitrógeno') },
    { f: 'vacio-carga.jpg', d: 1.3, html: txt('PASO 3', 'Vacío y carga de gas') },
    { f: 'unidad-nueva.jpg', d: 2.4, html: txt('', 'Y así <i>quedó</i>') },
    { f: 'escarcha-evaporador.jpg', d: 1.6, html: txt('', 'Enfriando otra vez') },
    { cta: true, d: 2.8, html: cta('¿Tu cuarto frío no enfría?', 'Reparamos cuartos fríos y neveras. Sin contratos: pagas solo el trabajo.') },
  ],
  'reel-fabricacion.mp4': [
    { f: 'montaje-1.jpg', d: 2.0, html: txt('', 'Así fabricamos un <em>cuarto frío</em>') },
    { f: 'montaje-2.jpg', d: 1.2, html: txt('PASO 1', 'Montaje de paneles') },
    { f: 'cuarto-puertas.jpg', d: 1.2, html: txt('PASO 2', 'Puertas y herrajes') },
    { f: 'condensadora-rieles.jpg', d: 1.2, html: txt('PASO 3', 'Unidad condensadora') },
    { f: 'evaporador-3v.jpg', d: 1.2, html: txt('PASO 4', 'Evaporador y luz') },
    { v: 'video-tablero.mp4', ss: 0.4, d: 2.0, html: txt('', 'Prendido y <i>bajo cero</i>') },
    { f: 'cuarto-terminado.jpg', d: 2.0, html: txt('', 'Listo para trabajar') },
    { cta: true, d: 2.8, html: cta('¿Necesitas un cuarto frío?', 'Lo fabricamos a la medida de tu negocio. También rieles para colgar cerdo y res.') },
  ],
};

const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });

(async () => {
  const b = await chromium.launch();
  const png = async (html, out) => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@900&family=Inter:wght@600;700&display=swap" rel="stylesheet"><style>${css}</style></head><body>${html}</body></html>`, { waitUntil: 'networkidle' });
    await p.screenshot({ path: out, omitBackground: true });
    await p.close();
  };
  for (const [name, scenes] of Object.entries(reels)) {
    const parts = [];
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      const ov = path.join(TMP, `${name}-${i}.png`);
      const out = path.join(TMP, `${name}-${i}.mp4`);
      await png(s.html, ov);
      const N = Math.round(s.d * FPS);
      // Zoom lento alternando entrar/salir para que cada corte se sienta vivo.
      const zin = i % 2 === 0;
      const z = zin ? `1+0.12*on/${N}` : `1.12-0.12*on/${N}`;
      const zp = `zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${N}:s=1080x1920:fps=${FPS}`;
      if (s.cta) {
        ff(['-i', ov, '-filter_complex', `[0]scale=2160:3840,${zp},format=yuv420p`, '-frames:v', `${N}`, '-c:v', 'libx264', '-crf', '20', out]);
      } else if (s.v) {
        ff(['-ss', `${s.ss}`, '-t', `${s.d}`, '-i', path.join(FOT, s.v), '-i', ov, '-filter_complex',
          `[0:v]fps=${FPS},split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:3,eq=brightness=-0.15[bg];[b]scale=1600:-2,crop=1080:ih[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2+120[m];[m][1]overlay,format=yuv420p`,
          '-frames:v', `${N}`, '-an', '-c:v', 'libx264', '-crf', '20', out]);
      } else {
        ff(['-i', path.join(FOT, s.f), '-i', ov, '-filter_complex',
          `[0]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,${zp},eq=brightness=-0.04[bg];[bg][1]overlay,format=yuv420p`,
          '-frames:v', `${N}`, '-c:v', 'libx264', '-crf', '20', out]);
      }
      parts.push(out);
    }
    const inputs = parts.flatMap((p) => ['-i', p]);
    const total = scenes.reduce((a, s) => a + s.d, 0);
    ff([...inputs, '-f', 'lavfi', '-t', `${total}`, '-i', 'anullsrc=r=44100:cl=stereo', '-filter_complex',
      `${parts.map((_, i) => `[${i}:v]`).join('')}concat=n=${parts.length}:v=1:a=0[v]`,
      '-map', '[v]', '-map', `${parts.length}:a`, '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-r', `${FPS}`,
      '-c:a', 'aac', '-shortest', '-movflags', '+faststart', path.join(DIR, name)]);
    console.log(name, total.toFixed(1) + ' s');
  }
  await b.close();
  fs.rmSync(TMP, { recursive: true, force: true });
})();
