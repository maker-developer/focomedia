import type { APIRoute } from 'astro';
import { getDB } from '../../../lib/news';
import { getDato } from '../../../lib/datos';

/** Datos públicos para los gráficos (las elecciones en directo se piden cada 30 s) */
export const GET: APIRoute = async ({ locals, params }) => {
  const d = await getDato(getDB(locals), params.slug ?? '');
  if (!d) return new Response(JSON.stringify({ error: 'No encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(d), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${d.enDirecto ? 15 : 300}`, 'X-Robots-Tag': 'noindex' },
  });
};
