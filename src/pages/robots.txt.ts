export const prerender = true;
import type { APIContext } from 'astro';
export function GET({ site }: APIContext) {
  return new Response(
    `User-agent: *\nAllow: /\nDisallow: /buscar\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${new URL('/sitemap.xml', site)}\nSitemap: ${new URL('/news-sitemap.xml', site)}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
}
