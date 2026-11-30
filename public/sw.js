/* Al Blanco News — service worker
 * - Páginas: primero la red; si no hay conexión, la última copia guardada.
 * - Diseño (/_astro) e imágenes (/img): se guardan y se sirven al instante.
 * - Nunca toca el panel (/admin) ni la API (/api).
 */
const V = 'abn-v1';
const PAGES = `${V}-paginas`;
const STATIC = `${V}-estaticos`;
const IMAGES = `${V}-imagenes`;
const OFFLINE = '/offline';
const MAX_PAGES = 60;
const MAX_IMAGES = 150;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(PAGES).then((c) => c.addAll([OFFLINE, '/'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(V)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(name, max) {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

async function networkFirst(req) {
  const cache = await caches.open(PAGES);
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(req, { signal: ctrl.signal });
    clearTimeout(t);
    if (res.ok) {
      cache.put(req, res.clone()).then(() => trim(PAGES, MAX_PAGES));
    }
    return res;
  } catch {
    return (await cache.match(req)) || (await cache.match(OFFLINE)) || Response.error();
  }
}

async function cacheFirst(req, name, max) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone()).then(() => max && trim(name, max));
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const p = url.pathname;
  if (p.startsWith('/admin') || p.startsWith('/api')) return;

  if (p.startsWith('/_astro/') || p.startsWith('/icons/') || p.startsWith('/marca/')) {
    e.respondWith(cacheFirst(req, STATIC));
  } else if (p.startsWith('/img/')) {
    e.respondWith(cacheFirst(req, IMAGES, MAX_IMAGES));
  } else if (req.mode === 'navigate') {
    e.respondWith(networkFirst(req));
  }
});
