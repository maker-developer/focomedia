import type { APIRoute } from 'astro';
import { cabecerasArchivo } from '../../lib/seguridad';

/** Sirve las imágenes guardadas en R2 con caché de larga duración */
export const GET: APIRoute = async ({ locals, params, request }) => {
  const key = params.key ?? '';
  if (!/^[\w\-/.]+$/.test(key) || key.includes('..') || key.startsWith('denuncias/')) return new Response('No encontrado', { status: 404 });
  const bucket = locals.runtime.env.IMAGENES;
  const inm = request.headers.get('if-none-match')?.replace(/^W\//, '').replace(/"/g, '');
  const obj = await bucket?.get(key, inm ? { onlyIf: { etagDoesNotMatch: inm } } : undefined);
  if (!obj) return new Response('No encontrado', { status: 404 });
  const tipo = obj.httpMetadata?.contentType ?? 'application/octet-stream';
  if (!tipo.startsWith('image/')) return new Response('No encontrado', { status: 404 });
  const headers = new Headers(cabecerasArchivo(tipo));
  headers.set('etag', obj.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  if (!('body' in obj) || !obj.body) return new Response(null, { status: 304, headers });
  return new Response(obj.body, { headers });
};
