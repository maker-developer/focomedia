import type { APIRoute } from 'astro';
import { getDB } from '../../lib/news';
import { buscarTemas } from '../../lib/temas';
import { sugerencias } from '../../lib/busqueda';

/** Sugerencias mientras se escribe en el buscador: temas (#) y titulares */
export const GET: APIRoute = async ({ url, locals }) => {
  const q = (url.searchParams.get('q') ?? '').trim().replace(/^#/, '').slice(0, 60);
  const json = (body: unknown) =>
    new Response(JSON.stringify(body), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'X-Robots-Tag': 'noindex' },
    });
  if (q.length < 2) return json({ temas: [], noticias: [] });
  const db = getDB(locals);
  const [temas, { noticias }] = await Promise.all([buscarTemas(db, q, 5), sugerencias(db, q)]);
  return json({ temas: temas.map((t) => ({ n: t.nombre, s: t.slug, c: t.total })), noticias });
};
