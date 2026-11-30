import { EditorError } from './editor';
import { firmaValida } from './seguridad';

const TIPOS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
};
export const MAX_BYTES = 10 * 1024 * 1024;

/** Guarda una imagen en R2 y devuelve su ruta pública (/img/AAAA/MM/xxxx.jpg) */
export async function guardarImagen(bucket: R2Bucket | undefined, data: ArrayBuffer, tipo: string, nombre = 'imagen') {
  if (!bucket) throw new EditorError('No hay almacenamiento de imágenes (binding "IMAGENES")', 500);
  const ext = TIPOS[tipo.split(';')[0].trim()];
  if (!ext) throw new EditorError(`Formato no permitido (${tipo}). Usa JPG, PNG, WebP, AVIF o GIF.`, 415);
  if (data.byteLength > MAX_BYTES) throw new EditorError('La imagen supera 10 MB', 413);
  if (data.byteLength < 100) throw new EditorError('Imagen vacía', 400);
  if (!firmaValida(data, tipo)) throw new EditorError('El archivo no es una imagen válida del tipo indicado', 415);
  const base = nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\.[a-z0-9]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 50) || 'imagen';
  const d = new Date();
  const key = `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${base}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  await bucket.put(key, data, { httpMetadata: { contentType: tipo, cacheControl: 'public, max-age=31536000, immutable' } });
  return `/img/${key}`;
}

/* =========================================================
   Fotos externas → copia propia, ligera y estable
   ========================================================= */

/** Navegador genérico: algunos servidores de fotos rechazan peticiones sin identificar */
const UA = 'Mozilla/5.0 (compatible; NewsImageImporter/1.0)';
/** Anchos estándar de miniaturas de Wikimedia (piden no usar otros) */
const ANCHO_GRANDE = 1280;
const ANCHO_PEQUENO = 500;

export const esExterna = (url?: string | null) => {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  try {
    const h = new URL(url).hostname;
    return !(h === 'alblanconews.com' || h.endsWith('.alblanconews.com'));
  } catch {
    return false;
  }
};

/** URL de la miniatura de Wikimedia a un ancho dado (null si no es un archivo de Wikimedia) */
export function miniaturaWikimedia(url: string, ancho: number): string | null {
  const m = url.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/([a-z-]+)\/(?!thumb\/)([0-9a-f])\/([0-9a-f]{2})\/([^/?#]+)$/i);
  if (!m) return null;
  const [, proyecto, a, ab, archivo] = m;
  let nombre = `${ancho}px-${archivo}`;
  if (/\.svg$/i.test(archivo)) nombre += '.png';
  else if (/\.tiff?$/i.test(archivo)) nombre = `lossy-page1-${ancho}px-${archivo}.jpg`;
  else if (/\.pdf$/i.test(archivo)) return null;
  return `https://upload.wikimedia.org/wikipedia/${proyecto}/thumb/${a}/${ab}/${archivo}/${nombre}`;
}

async function bajar(url: string) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'image/avif,image/webp,image/jpeg,image/png,image/*' }, redirect: 'follow' });
  if (!r.ok) return null;
  const tipo = (r.headers.get('content-type') ?? '').split(';')[0].trim();
  if (!TIPOS[tipo]) return null;
  const largo = Number(r.headers.get('content-length') ?? 0);
  if (largo > MAX_BYTES) return null;
  const data = await r.arrayBuffer();
  if (data.byteLength < 100 || data.byteLength > MAX_BYTES || !firmaValida(data, tipo)) return null;
  return { data, tipo };
}

/**
 * Copia una foto externa al almacenamiento propio (R2) en dos tamaños:
 *   /img/ext/<huella>.<ext>      → 1280 px (portada y noticia)
 *   /img/ext/<huella>-500.<ext>  → 500 px (tarjetas y móviles)
 * Si algo falla, devuelve la URL original: nunca rompe la publicación.
 */
export async function importarImagen(bucket: R2Bucket | undefined, url?: string | null): Promise<string | null | undefined> {
  if (!bucket || !esExterna(url)) return url;
  const original = url!;
  try {
    const huella = (await sha256Hex(original)).slice(0, 20);
    // ¿Ya se importó antes? (misma foto en otra noticia)
    const previa = await bucket.list({ prefix: `ext/${huella}.`, limit: 1 });
    if (previa.objects[0]) return `/img/${previa.objects[0].key}`;

    const wm = miniaturaWikimedia(original, ANCHO_GRANDE);
    const grande = (wm && (await bajar(wm))) || (await bajar(original));
    if (!grande) return original;
    const ext = TIPOS[grande.tipo];
    const meta = { httpMetadata: { contentType: grande.tipo, cacheControl: 'public, max-age=31536000, immutable' }, customMetadata: { origen: original } };
    const pequenaUrl = miniaturaWikimedia(original, ANCHO_PEQUENO);
    const pequena = pequenaUrl ? await bajar(pequenaUrl) : null;
    // La versión pequeña siempre existe (si no hay miniatura, se guarda la grande) para poder usar srcset
    await bucket.put(`ext/${huella}-500.${ext}`, pequena && TIPOS[pequena.tipo] === ext ? pequena.data : grande.data, meta);
    await bucket.put(`ext/${huella}.${ext}`, grande.data, meta);
    return `/img/ext/${huella}.${ext}`;
  } catch {
    return original;
  }
}

async function sha256Hex(s: string) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* =========================================================
   Videos
   ========================================================= */

const TIPOS_VIDEO: Record<string, string> = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
/** Límite de una subida a Cloudflare Workers (100 MB) con margen */
export const MAX_VIDEO = 95 * 1024 * 1024;

/** Guarda un video en R2 y devuelve su ruta pública (/video/AAAA/MM/nombre-xxxx.mp4) */
export async function guardarVideo(bucket: R2Bucket | undefined, data: ArrayBuffer, tipo: string, nombre = 'video') {
  if (!bucket) throw new EditorError('No hay almacenamiento (binding "IMAGENES")', 500);
  const t = tipo.split(';')[0].trim();
  const ext = TIPOS_VIDEO[t];
  if (!ext) throw new EditorError(`Formato de video no permitido (${tipo}). Usa MP4, WebM o MOV.`, 415);
  if (data.byteLength > MAX_VIDEO) throw new EditorError('El video supera 95 MB. Súbelo a YouTube o Facebook y pega el enlace.', 413);
  if (data.byteLength < 1000) throw new EditorError('Video vacío', 400);
  if (!firmaValida(data, t)) throw new EditorError('El archivo no es un video válido del tipo indicado', 415);
  const base =
    nombre
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/\.[a-z0-9]+$/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 50) || 'video';
  const d = new Date();
  const key = `video/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${base}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  // MOV se sirve como MP4 (los navegadores lo reproducen igual si es H.264)
  await bucket.put(key, data, { httpMetadata: { contentType: t === 'video/quicktime' ? 'video/mp4' : t, cacheControl: 'public, max-age=31536000, immutable' } });
  return `/${key}`;
}

/** Copia a nuestro almacenamiento las fotos externas del cuerpo (Markdown y galerías). Máx. 10 por guardado. */
export async function importarCuerpo(bucket: R2Bucket | undefined, cuerpo?: string | null): Promise<string | null | undefined> {
  if (!bucket || !cuerpo) return cuerpo;
  const urls = [...new Set([...cuerpo.matchAll(/!\[[^\]]*\]\(\s*(https?:\/\/[^\s)]+)/g)].map((m) => m[1]).filter(esExterna))].slice(0, 10);
  let out = cuerpo;
  for (const u of urls) {
    const nueva = await importarImagen(bucket, u);
    if (nueva && nueva !== u) out = out.split(u).join(nueva);
  }
  return out;
}
