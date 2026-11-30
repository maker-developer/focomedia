import { defineMiddleware } from 'astro:middleware';
import { env as cfEnv } from 'cloudflare:workers';
import { checkApiToken, verifySession, COOKIE } from './lib/auth';
import { rutaPermitida, type Usuario } from './lib/permisos';
import { PAQUETE } from './lib/onboarding';
import { edgeCache, EDGE_TTL } from './lib/cache';

const RUTAS_LEGADO: Record<string, string> = {
  algoritmo: 'ranking', alta: 'invite', archivo: 'files', busquedas: 'search-insights', claves: 'api-keys', cuenta: 'account', datos: 'data',
  denuncias: 'tips', editar: 'edit', indicadores: 'fx', manual: 'style-guide', nueva: 'new', registro: 'audit-log', temas: 'taxonomy', usuarios: 'users',
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

/* =========================================================
   Cabeceras de seguridad
   ========================================================= */

/** Comunes a todo el sitio */
const BASE: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), magnetometer=(), gyroscope=(), accelerometer=(), display-capture=()',
  'X-Permitted-Cross-Domain-Policies': 'none',
};

/** Parte pública: compatible con Google AdSense (no restringe sus scripts ni marcos) */
const PUBLICO: Record<string, string> = {
  'Content-Security-Policy': "upgrade-insecure-requests; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'",
  'X-Frame-Options': 'SAMEORIGIN',
};

/** Panel editorial: política estricta, sin recursos de terceros */
const PANEL: Record<string, string> = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "media-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://www.instagram.com https://www.facebook.com https://www.tiktok.com https://t.me https://open.spotify.com https://platform.twitter.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; '),
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'no-store',
};

/** API: sin caché ni posibilidad de interpretarse como página */
const API: Record<string, string> = {
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'no-store',
};

function blindar(res: Response, ...grupos: Record<string, string>[]) {
  const r = new Response(res.body, res); // copia con cabeceras modificables
  const aislado = r.headers.get('Content-Security-Policy')?.includes('sandbox');
  for (const g of [BASE, ...grupos]) {
    for (const [k, v] of Object.entries(g)) {
      // Los archivos subidos conservan su política aislada (sandbox)
      if (aislado && (k === 'Content-Security-Policy' || k === 'X-Frame-Options')) continue;
      r.headers.set(k, v);
    }
  }
  r.headers.delete('X-Powered-By');
  return r;
}

/* =========================================================
   Middleware
   ========================================================= */

export const onRequest = defineMiddleware(async (ctx, next) => {
  const { pathname } = ctx.url;
  // Puente con los servicios de Cloudflare (base de datos, archivos, tareas en segundo plano)
  const cf = (ctx.locals as unknown as { cfContext?: ExecutionContext }).cfContext;
  ctx.locals.cf = { env: cfEnv as unknown as Env, ctx: cf ?? ({ waitUntil: () => {}, passThroughOnException: () => {} } as unknown as ExecutionContext) };
  const env = ctx.isPrerendered ? undefined : ctx.locals.cf.env;

  // www → dominio principal (una sola versión del sitio para Google)
  if (ctx.url.hostname.startsWith('www.')) {
    const u = new URL(ctx.url);
    u.hostname = u.hostname.slice(4);
    return Response.redirect(u.toString(), 301);
  }

  // Archivos subidos: llevan sus propias cabeceras aisladas (sandbox)
  if (pathname.startsWith('/img/') || pathname.startsWith('/video/')) return blindar(await next());
  if (ctx.isPrerendered || !env) return blindar(await next(), PUBLICO);

  // ---------- API de agentes ----------
  if (pathname === '/api/v1' || pathname.startsWith('/api/v1/')) {
    const agente = await checkApiToken(ctx.request, env, (p) => ctx.locals.cf.ctx.waitUntil(p));
    if (!agente) {
      return blindar(json(401, { error: 'No autorizado. Envía la cabecera Authorization: Bearer <tu clave de API>.' }), API);
    }
    ctx.locals.agente = agente;
    return blindar(await next(), API);
  }

  // ---------- Panel de administración ----------
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    // Rutas antiguas del panel → slugs nuevos (301)
    const viejo = pathname.match(/^\/admin\/(algoritmo|alta|archivo|busquedas|claves|cuenta|datos|denuncias|editar|indicadores|manual|nueva|registro|temas|usuarios)(?=\/|$)/);
    if (viejo) {
      const u = new URL(ctx.url);
      u.pathname = pathname.replace(viejo[0], '/admin/' + RUTAS_LEGADO[viejo[1]]);
      if (viejo[1] === 'alta' && u.searchParams.has('t')) (u.searchParams.set('token', u.searchParams.get('t')!), u.searchParams.delete('t'));
      return blindar(Response.redirect(u.toString(), 301), PANEL);
    }
    // Protección CSRF: los envíos de formularios del panel deben venir del propio sitio
    if (ctx.request.method !== 'GET' && ctx.request.method !== 'HEAD') {
      const origin = ctx.request.headers.get('origin');
      if (origin !== ctx.url.origin) return blindar(new Response('Origen no permitido', { status: 403 }), PANEL);
    }
    // Quién ha entrado: propietario (contraseña maestra) o una cuenta personal activa
    const ses = await verifySession(env, ctx.cookies.get(COOKIE)?.value);
    let usuario: Usuario | undefined;
    if (ses?.uid === 0) usuario = { id: 0, nombre: 'Propietario', rol: 'propietario' };
    else if (ses) {
      const u = await env.DB.prepare('SELECT id, nombre, email, rol, sesion_ver, activo, cambiar_clave, onboarding_version FROM usuarios WHERE id = ?')
        .bind(ses.uid)
        .first<{ id: number; nombre: string; email: string; rol: Usuario['rol']; sesion_ver: number; activo: number; cambiar_clave: number; onboarding_version: string | null }>()
        .catch(() => null);
      // Desactivada o con la contraseña cambiada: la sesión deja de valer
      if (u && u.activo && u.sesion_ver === ses.ver) usuario = { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, cambiarClave: !!u.cambiar_clave, onboarding: u.onboarding_version !== PAQUETE };
    }
    ctx.locals.admin = !!usuario;
    ctx.locals.usuario = usuario;
    // Páginas sin sesión: entrar y crear contraseña desde una invitación
    if (!usuario && pathname !== '/admin/login' && pathname !== '/admin/invite') {
      return blindar(ctx.redirect('/admin/login?next=' + encodeURIComponent(pathname + ctx.url.search)), PANEL);
    }
    if (usuario) {
      // Contraseña temporal: primero hay que cambiarla
      if (usuario.cambiarClave && !['/admin/account', '/admin/logout', '/admin/login'].includes(pathname)) {
        return blindar(ctx.redirect('/admin/account?onboarding=1'), PANEL);
      }
      // Onboarding pendiente (o documentos nuevos que firmar): primero, completar el expediente
      if (!usuario.cambiarClave && usuario.onboarding && !['/admin/onboarding', '/admin/logout', '/admin/login'].includes(pathname) && !pathname.startsWith('/admin/documents/')) {
        return blindar(ctx.redirect('/admin/onboarding'), PANEL);
      }
      if (!rutaPermitida(usuario, pathname)) {
        return blindar(ctx.redirect('/admin?ok=' + encodeURIComponent('Tu rol no tiene acceso a esa sección.')), PANEL);
      }
    }
    return blindar(await next(), PANEL);
  }

  // ---------- Páginas públicas: caché en el borde ----------
  // Las vistas previas de borradores nunca se guardan en caché
  const cache = ctx.request.method === 'GET' && !pathname.startsWith('/api/') && !ctx.url.searchParams.has('vista') ? edgeCache() : null;
  // La clave incluye la versión publicada: tras cada despliegue no se sirven páginas viejas
  const keyUrl = new URL(ctx.url);
  keyUrl.searchParams.set('__v', __BUILD_ID__);
  const key = cache ? new Request(keyUrl.toString()) : null;
  // El navegador siempre revalida el HTML
  const BROWSER = 'no-cache';
  if (cache && key) {
    const hit = await cache.match(key);
    if (hit) {
      const r = blindar(hit, PUBLICO);
      r.headers.set('Cache-Control', BROWSER);
      return r;
    }
  }

  const res = blindar(await next(), PUBLICO);
  if (cache && key && res.status === 200 && !res.headers.has('Set-Cookie')) {
    const copy = res.clone();
    const stored = new Response(copy.body, copy);
    stored.headers.set('Cache-Control', `public, s-maxage=${EDGE_TTL}`);
    ctx.locals.cf.ctx.waitUntil(cache.put(key, stored));
  }
  if ((res.headers.get('Content-Type') ?? '').includes('text/html')) res.headers.set('Cache-Control', BROWSER);
  return res;
});
