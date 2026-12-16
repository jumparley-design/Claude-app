// barbero.io: /<barberia> abre la app de esa barbería; todo lo demás son archivos normales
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
