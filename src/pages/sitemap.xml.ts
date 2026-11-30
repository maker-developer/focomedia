import type { APIContext } from 'astro';
import { getNoticias, articleUrl, tagSlug } from '../lib/news';
import { SECTIONS } from '../config/site';

const STATIC = ['/', '/ultimas', '/quienes-somos', '/principios-editoriales', '/contacto', '/publicidad', '/privacidad', '/cookies', '/aviso-legal'];

export async function GET({ site }: APIContext) {
  const all = await getNoticias();
  const abs = (p: string) => new URL(p, site).toString();
  const tags = [...new Set(all.flatMap((n) => n.data.etiquetas.map(tagSlug)))];
  const urls = [
    ...STATIC.map((p) => `<url><loc>${abs(p)}</loc><changefreq>hourly</changefreq></url>`),
    ...SECTIONS.map((s) => `<url><loc>${abs('/' + s.id)}</loc><changefreq>hourly</changefreq></url>`),
    ...tags.map((t) => `<url><loc>${abs('/etiqueta/' + t)}</loc></url>`),
    ...all.map(
      (n) => `<url><loc>${abs(articleUrl(n))}</loc><lastmod>${(n.data.actualizado ?? n.data.fecha).toISOString()}</lastmod></url>`,
    ),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
