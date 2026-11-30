import type { APIContext } from 'astro';
import { getDB, getArchivo } from '../lib/news';

/** Índice de sitemaps: uno general + uno por mes (escala a cientos de miles de noticias). */
export async function GET({ site, locals }: APIContext) {
  const meses = await getArchivo(getDB(locals));
  const abs = (p: string) => new URL(p, site).toString();
  const items = [`<sitemap><loc>${abs('/sitemap/general.xml')}</loc></sitemap>`, ...meses.map((m) => `<sitemap><loc>${abs(`/sitemap/${m.mes}.xml`)}</loc></sitemap>`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join('\n')}\n</sitemapindex>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
