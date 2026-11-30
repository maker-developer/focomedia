import { defineMiddleware } from 'astro:middleware';
import { checkApiToken, verifySession, COOKIE } from './lib/auth';
import { edgeCache, EDGE_TTL } from './lib/cache';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

export const onRequest = defineMiddleware(async (ctx, next) => {
  const { pathname } = ctx.url;
  const env = ctx.locals.runtime?.env;

  // www → dominio principal (una sola versión del sitio para Google)
  if (ctx.url.hostname.startsWith('www.')) {
    const u = new URL(ctx.url);
    u.hostname = u.hostname.slice(4);
    return Response.redirect(u.toString(), 301);
  }

  // Páginas prerenderizadas (legales) e imágenes (ya llevan su propia caché) pasan directo
  if (ctx.isPrerendered || !env || pathname.startsWith('/img/')) return next();

  // ---------- API de agentes ----------
  if (pathname === '/api/v1' || pathname.startsWith('/api/v1/')) {
    const agente = await checkApiToken(ctx.request, env, (p) => ctx.locals.runtime.ctx.waitUntil(p));
    if (!agente) {
      return json(401, { error: 'No autorizado. Envía la cabecera Authorization: Bearer <tu clave de API>.' });
    }
    ctx.locals.agente = agente;
    const res = await next();
    res.headers.set('Cache-Control', 'no-store');
    return res;
  }

  // ---------- Panel de administración ----------
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    // Protección CSRF: los envíos de formularios del panel deben venir del propio sitio
    if (ctx.request.method !== 'GET' && ctx.request.method !== 'HEAD') {
      const origin = ctx.request.headers.get('origin');
      if (origin !== ctx.url.origin) return new Response('Origen no permitido', { status: 403 });
    }
    ctx.locals.admin = await verifySession(env, ctx.cookies.get(COOKIE)?.value);
    if (!ctx.locals.admin && pathname !== '/admin/login') {
      return ctx.redirect('/admin/login?volver=' + encodeURIComponent(pathname + ctx.url.search));
    }
    const res = await next();
    res.headers.set('Cache-Control', 'no-store');
    res.headers.set('X-Robots-Tag', 'noindex');
    res.headers.set('X-Frame-Options', 'DENY');
    return res;
  }

  // ---------- Páginas públicas: caché en el borde ----------
  const cache = ctx.request.method === 'GET' && !pathname.startsWith('/api/') ? edgeCache() : null;
  // La clave incluye la versión publicada: tras cada despliegue no se sirven páginas viejas
  const keyUrl = new URL(ctx.url);
  keyUrl.searchParams.set('__v', __BUILD_ID__);
  const key = cache ? new Request(keyUrl.toString()) : null;
  // El navegador siempre revalida el HTML (evita páginas viejas que piden CSS que ya no existe)
  const BROWSER = 'no-cache';
  if (cache && key) {
    const hit = await cache.match(key);
    if (hit) {
      const r = new Response(hit.body, hit);
      r.headers.set('Cache-Control', BROWSER);
      r.headers.set('X-AB-Cache', 'HIT');
      return r;
    }
  }

  const res = await next();
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (cache && key && res.status === 200 && !res.headers.has('Set-Cookie')) {
    const copy = res.clone();
    const stored = new Response(copy.body, copy);
    stored.headers.set('Cache-Control', `public, s-maxage=${EDGE_TTL}`);
    ctx.locals.runtime.ctx.waitUntil(cache.put(key, stored));
    res.headers.set('X-AB-Cache', 'MISS');
  }
  if ((res.headers.get('Content-Type') ?? '').includes('text/html')) res.headers.set('Cache-Control', BROWSER);
  return res;
});
