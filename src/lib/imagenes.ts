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
