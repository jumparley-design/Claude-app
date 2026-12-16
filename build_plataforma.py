# Genera plataforma/app.html: la misma app, en modo barbero.io (una barbería por enlace /slug, tabla sdocs)
s=open('compartida/barberia-agenda.html',encoding='utf-8').read()
i=s.index('<header class="top">')
head=s[:i].rstrip('\n').replace('<title>Barbería Agenda</title>','<title>Reserva tu cita</title>').replace('<link rel="artifact-thumbnail" href="thumb.png">\n','').replace('<meta name="claude:viewport-fit-sides" content="cover">\n','')
cfg=('<base href="/">\n<link rel="icon" href="media/av.png">\n<meta name="theme-color" content="#0b0b0c">\n'
 '<meta name="description" content="Reserva tu cita en línea: elige barbero, día y hora.">\n<meta name="robots" content="noindex">\n'
 '<script src="supabase.js"></script>\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
 '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
 '<script>window.SUPA={platform:true,hosts:{},url:"https://fhbsqeekowrmkefaxsuw.supabase.co",key:"sb_publishable_8P5CBeLpOQtrQ3C9C3iQTg_ERLCzP7Z",vapid:"BFQIF5cH1hMi3iBb9xZFLbgu_0XwR5v7EXW3y5tnuVCiw9PMU1bAG-YH-ocCWMb4ZVX-nx-7SUb5HWXiRjRpKYc"};</script>\n')
out='<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+cfg+head+'\n</head>\n<body>\n'+s[i:].rstrip('\n')+'\n</body>\n</html>\n'
import os;os.makedirs('plataforma',exist_ok=True)
open('plataforma/app.html','w',encoding='utf-8').write(out)
sw=open('publicar/sw.js',encoding='utf-8').read().replace("'The Brothers hub barber'","'Tu barbería'").replace("'img/icon-192.png'","'media/av.png'")
open('plataforma/sw.js','w',encoding='utf-8').write(sw)
open('plataforma/_worker.js','w',encoding='utf-8').write(r"""// barbero.io: /<barberia> abre la app de esa barbería; todo lo demás son archivos normales
const RESERVED = new Set(['app', 'media', 'img', 'inicio', 'assets', 'index', 'favicon', 'sw', 'supabase', 'robots', 'sitemap', 'plataforma', 'admin']);
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/([a-z0-9][a-z0-9-]{1,38}[a-z0-9])\/?$/);
    if (m && !RESERVED.has(m[1])) {
      const r = await env.ASSETS.fetch(new URL('/app', url.origin));
      const h = new Headers(r.headers);
      h.set('Cache-Control', 'no-cache');
      h.set('X-Robots-Tag', 'noindex');
      return new Response(r.body, { status: 200, headers: h });
    }
    return env.ASSETS.fetch(request);
  }
};
""")
print('plataforma/ listo')
