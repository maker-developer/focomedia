import type { APIRoute } from 'astro';
import { cabecerasArchivo } from '../../lib/seguridad';

/**
 * Sirve los videos guardados en R2 con soporte de rangos (Range):
 * imprescindible para poder avanzar en el video y para que el iPhone lo reproduzca.
 */
const servir: APIRoute = async ({ locals, params, request }) => {
  const rel = params.key ?? '';
  if (!/^[\w\-/.]+$/.test(rel) || rel.includes('..')) return new Response('No encontrado', { status: 404 });
  const key = `video/${rel}`;
  const bucket = locals.cf.env.IMAGENES;
  if (!bucket) return new Response('No encontrado', { status: 404 });

  const head = await bucket.head(key);
  if (!head) return new Response('No encontrado', { status: 404 });
  const tipo = head.httpMetadata?.contentType ?? 'video/mp4';
  if (!tipo.startsWith('video/')) return new Response('No encontrado', { status: 404 });
  const total = head.size;

  const h = new Headers(cabecerasArchivo(tipo));
  h.set('Accept-Ranges', 'bytes');
  h.set('Cache-Control', 'public, max-age=31536000, immutable');
  h.set('ETag', head.httpEtag);

  const rango = request.headers.get('range')?.match(/^bytes=(\d*)-(\d*)$/);
  if (rango && (rango[1] || rango[2])) {
    let inicio = rango[1] ? Number(rango[1]) : Math.max(0, total - Number(rango[2]));
    let fin = rango[1] && rango[2] ? Number(rango[2]) : total - 1;
    fin = Math.min(fin, total - 1);
    if (inicio > fin || inicio >= total) {
      h.set('Content-Range', `bytes */${total}`);
      return new Response(null, { status: 416, headers: h });
    }
    const largo = fin - inicio + 1;
    h.set('Content-Range', `bytes ${inicio}-${fin}/${total}`);
    h.set('Content-Length', String(largo));
    if (request.method === 'HEAD') return new Response(null, { status: 206, headers: h });
    const obj = await bucket.get(key, { range: { offset: inicio, length: largo } });
    if (!obj || !('body' in obj)) return new Response('No encontrado', { status: 404 });
    return new Response(obj.body, { status: 206, headers: h });
  }

  h.set('Content-Length', String(total));
  if (request.method === 'HEAD') return new Response(null, { headers: h });
  const obj = await bucket.get(key);
  if (!obj || !('body' in obj)) return new Response('No encontrado', { status: 404 });
  return new Response(obj.body, { headers: h });
};

export const GET = servir;
export const HEAD = servir;
