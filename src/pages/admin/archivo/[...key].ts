import type { APIRoute } from 'astro';
import { cabecerasArchivo } from '../../../lib/seguridad';

/** Sirve archivos privados de denuncias (solo con sesión de administrador; lo protege el middleware) */
export const GET: APIRoute = async ({ locals, params }) => {
  const key = params.key ?? '';
  if (!key.startsWith('denuncias/') || key.includes('..')) return new Response('No encontrado', { status: 404 });
  const obj = await locals.runtime.env.IMAGENES?.get(key);
  if (!obj || !('body' in obj)) return new Response('No encontrado', { status: 404 });
  return new Response(obj.body, {
    headers: cabecerasArchivo(obj.httpMetadata?.contentType ?? 'application/octet-stream', {
      'Cache-Control': 'private, max-age=3600',
      'X-Robots-Tag': 'noindex',
    }),
  });
};
