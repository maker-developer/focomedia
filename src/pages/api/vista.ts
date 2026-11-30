import type { APIRoute } from 'astro';
import { getDB } from '../../lib/news';
import { sha256 } from '../../lib/auth';

/**
 * Señales del público para el algoritmo (las envía el navegador del lector).
 * Cuerpo: "<id>" (visita), "<id> l" (lectura real) o "<id> c" (compartido).
 *
 * Anti-manipulación:
 *  - solo se aceptan desde el propio sitio y de navegadores (no robots);
 *  - cada conexión cuenta una sola vez por artículo y tipo durante 6 horas
 *    (marca temporal con la IP transformada de forma irreversible y una clave
 *    que cambia cada día; la IP no se guarda en ningún sitio);
 *  - el peso del público es logarítmico, así que inflar cifras rinde muy poco.
 */
const TIPOS = { v: 'vistas', l: 'lecturas', c: 'compartidos' } as const;
const NADA = () => new Response(null, { status: 204 });

export const POST: APIRoute = async ({ request, locals, url }) => {
  const [rawId, rawTipo = 'v'] = (await request.text()).slice(0, 20).trim().split(/\s+/);
  const id = parseInt(rawId, 10);
  const col = TIPOS[rawTipo as keyof typeof TIPOS];
  if (!Number.isFinite(id) || id <= 0 || !col) return NADA();

  const ua = request.headers.get('user-agent') ?? '';
  if (!ua || /bot|crawl|spider|preview|slurp|fetch|curl|wget|python|headless|lighthouse/i.test(ua)) return NADA();
  const origen = request.headers.get('origin');
  if (origen && origen !== url.origin) return NADA();
  if (request.headers.get('sec-fetch-site') && request.headers.get('sec-fetch-site') !== 'same-origin') return NADA();

  const env = locals.cf.env;
  const ahora = new Date();
  const dia = ahora.toISOString().slice(0, 10);
  const hora = ahora.toISOString().slice(0, 13);
  const ip = request.headers.get('cf-connecting-ip') ?? '';

  locals.cf.ctx.waitUntil(
    (async () => {
      // Una vez por conexión, artículo y tipo cada 6 horas
      const huella = await sha256(`${ip}|${ua}|${id}|${rawTipo}|${dia}|${env.API_TOKEN ?? env.ADMIN_PASSWORD ?? ''}`);
      const marca = new Request(`${url.origin}/__senal/${huella}`);
      const cache = (caches as unknown as { default: Cache }).default;
      try {
        if (await cache.match(marca)) return;
        await cache.put(marca, new Response('1', { headers: { 'Cache-Control': 'max-age=21600' } }));
      } catch {
        /* sin caché (entorno local): se cuenta igualmente */
      }

      const db = getDB(locals);
      const pub = `FROM noticias WHERE id = ? AND estado = 'publicado'`;
      const stmts = [
        db.prepare(`INSERT INTO actividad (noticia_id, hora, ${col}) SELECT id, ?, 1 ${pub} ON CONFLICT (noticia_id, hora) DO UPDATE SET ${col} = ${col} + 1`).bind(hora, id),
      ];
      // Las visitas también se guardan como total diario (histórico permanente)
      if (col === 'vistas') {
        stmts.push(db.prepare(`INSERT INTO vistas (noticia_id, dia, n) SELECT id, ?, 1 ${pub} ON CONFLICT (noticia_id, dia) DO UPDATE SET n = n + 1`).bind(dia, id));
      }
      // Limpieza ocasional: las señales por hora se conservan 14 días
      if (Math.random() < 0.01) {
        stmts.push(db.prepare(`DELETE FROM actividad WHERE hora < ?`).bind(new Date(Date.now() - 14 * 86400_000).toISOString().slice(0, 13)));
      }
      await db.batch(stmts).catch(() => {});
    })(),
  );
  return NADA();
};
