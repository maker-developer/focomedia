import type { APIRoute } from 'astro';
import { getDB } from '../../lib/news';

/** Registra una visita a una noticia (lo llama el navegador del lector). */
export const POST: APIRoute = async ({ request, locals }) => {
  const id = parseInt((await request.text()).slice(0, 12), 10);
  if (!Number.isFinite(id) || id <= 0) return new Response(null, { status: 204 });
  const ua = request.headers.get('user-agent') ?? '';
  if (/bot|crawler|spider|preview/i.test(ua)) return new Response(null, { status: 204 });
  const dia = new Date().toISOString().slice(0, 10);
  const db = getDB(locals);
  locals.runtime.ctx.waitUntil(
    db
      .prepare(
        `INSERT INTO vistas (noticia_id, dia, n) SELECT id, ?, 1 FROM noticias WHERE id = ? AND estado = 'publicado'
         ON CONFLICT (noticia_id, dia) DO UPDATE SET n = n + 1`,
      )
      .bind(dia, id)
      .run()
      .catch(() => {}),
  );
  return new Response(null, { status: 204 });
};
