import type { APIContext } from 'astro';
import { getDB } from '../../lib/news';
import { SECTIONS } from '../../config/site';

const STATIC = ['/', '/ultimas', '/archivo', '/quienes-somos', '/principios-editoriales', '/contacto', '/publicidad', '/privacidad', '/cookies', '/aviso-legal', '/terminos', '/denuncias'];

export async function GET({ site, locals, params }: APIContext) {
  const abs = (p: string) => new URL(p, site).toString();
  const db = getDB(locals);
  const now = new Date().toISOString();
  let urls: string[] = [];
  if (params.mes === 'general') {
    const { results: tags } = await db.prepare('SELECT DISTINCT slug FROM noticia_etiquetas LIMIT 5000').all<{ slug: string }>();
    urls = [
      ...STATIC.map((p) => `<url><loc>${abs(p)}</loc></url>`),
      ...SECTIONS.map((s) => `<url><loc>${abs('/' + s.id)}</loc></url>`),
      ...tags.map((t) => `<url><loc>${abs('/etiqueta/' + t.slug)}</loc></url>`),
    ];
  } else if (/^\d{4}-\d{2}$/.test(params.mes ?? '')) {
    const { results } = await db
      .prepare(
        `SELECT slug, seccion, COALESCE(actualizado, fecha) AS mod FROM noticias
         WHERE estado = 'publicado' AND fecha <= ? AND substr(fecha, 1, 7) = ? ORDER BY fecha DESC LIMIT 50000`,
      )
      .bind(now, params.mes)
      .all<{ slug: string; seccion: string; mod: string }>();
    if (!results.length) return new Response('No encontrado', { status: 404 });
    urls = results.map((r) => `<url><loc>${abs(`/${r.seccion}/${r.slug}`)}</loc><lastmod>${r.mod}</lastmod></url>`);
  } else {
    return new Response('No encontrado', { status: 404 });
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
