import type { APIRoute } from 'astro';
import { guardarImagen, guardarVideo } from '../../lib/imagenes';
import { EditorError } from '../../lib/editor';

/** Subida desde el editor del panel (fotos y videos para el cuerpo de la noticia). Requiere sesión. */
export const POST: APIRoute = async ({ locals, request }) => {
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  if (!locals.admin) return json(401, { error: 'Sesión caducada. Vuelve a entrar.' });
  try {
    const f = (await request.formData()).get('archivo');
    if (!f || typeof f === 'string') return json(400, { error: 'Falta el archivo' });
    const bucket = locals.cf.env.IMAGENES;
    const url = f.type.startsWith('video/')
      ? await guardarVideo(bucket, await f.arrayBuffer(), f.type, f.name)
      : await guardarImagen(bucket, await f.arrayBuffer(), f.type, f.name);
    return json(201, { url, tipo: f.type.startsWith('video/') ? 'video' : 'imagen' });
  } catch (e) {
    return json(e instanceof EditorError ? e.status : 500, { error: e instanceof EditorError ? e.message : 'No se pudo subir el archivo' });
  }
};
