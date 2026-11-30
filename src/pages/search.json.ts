import type { APIRoute } from 'astro';
import { getNoticias, articleUrl } from '../lib/news';
import { getSection } from '../config/site';

export const GET: APIRoute = async () => {
  const all = await getNoticias();
  const data = all.map((n) => ({
    t: n.data.titulo,
    e: n.data.entradilla,
    u: articleUrl(n),
    s: getSection(n.data.seccion).name,
    c: getSection(n.data.seccion).color,
    d: n.data.fecha.toISOString(),
    k: n.data.etiquetas.join(' '),
  }));
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
