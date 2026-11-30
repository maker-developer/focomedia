/**
 * Caché en el borde de Cloudflare (Cache API).
 * Las páginas públicas se guardan 60 s en cada centro de datos.
 * Al publicar/editar se purgan las URLs afectadas en el centro de datos actual;
 * en el resto caducan solas en menos de un minuto.
 */
export const EDGE_TTL = 60;

export function edgeCache(): Cache | null {
  const c = (globalThis as { caches?: CacheStorage & { default?: Cache } }).caches;
  return c?.default ?? null;
}

export async function purge(site: URL | undefined, paths: string[]) {
  const cache = edgeCache();
  if (!cache || !site) return;
  await Promise.all(
    [...new Set(paths)].map((p) => {
      const u = new URL(p, site);
      u.searchParams.set('__v', __BUILD_ID__);
      return cache.delete(new Request(u.toString())).catch(() => false);
    }),
  );
}

export function pathsFor(n: { id: string; data: { seccion: string; etiquetas: string[] } }, extra: string[] = []) {
  return ['/', '/ultimas', `/${n.data.seccion}`, `/${n.data.seccion}/${n.id}`, '/rss.xml', '/news-sitemap.xml', ...extra];
}
