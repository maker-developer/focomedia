import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getNoticias, articleUrl } from '../lib/news';
import { SITE, getSection } from '../config/site';

export async function GET(context: APIContext) {
  const all = (await getNoticias()).slice(0, 50);
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site!,
    items: all.map((n) => ({
      title: n.data.titulo,
      description: n.data.entradilla,
      pubDate: n.data.fecha,
      link: articleUrl(n),
      categories: [getSection(n.data.seccion).name, ...n.data.etiquetas],
    })),
    customData: `<language>es</language>`,
  });
}
