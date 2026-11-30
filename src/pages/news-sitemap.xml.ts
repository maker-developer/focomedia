import type { APIContext } from 'astro';
import { getNoticias, articleUrl } from '../lib/news';
import { SITE } from '../config/site';

/** Sitemap para Google News: solo noticias de las últimas 48 horas (en el momento del build). */
export async function GET({ site }: APIContext) {
  const limit = Date.now() - 48 * 3600 * 1000;
  let items = (await getNoticias()).filter((n) => n.data.fecha.getTime() >= limit);
  if (items.length === 0) items = (await getNoticias()).slice(0, 20);
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const urls = items.map(
    (n) => `<url><loc>${new URL(articleUrl(n), site)}</loc><news:news><news:publication><news:name>${SITE.name}</news:name><news:language>es</news:language></news:publication><news:publication_date>${n.data.fecha.toISOString()}</news:publication_date><news:title>${esc(n.data.titulo)}</news:title></news:news></url>`,
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${urls.join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
