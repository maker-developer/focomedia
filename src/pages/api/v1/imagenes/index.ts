import type { APIRoute } from 'astro';
import { json, handle } from '../../../../lib/api';
import { guardarImagen } from '../../../../lib/imagenes';
import { EditorError } from '../../../../lib/editor';

/**
 * POST /api/v1/imagenes
 *  - multipart/form-data con un campo "archivo", o
 *  - cuerpo binario con Content-Type image/jpeg|png|webp (nombre opcional en ?nombre=)
 * Devuelve { url } para usar en el campo "imagen" de la noticia.
 */
export const POST: APIRoute = ({ locals, request, url, site }) =>
  handle(async () => {
    const bucket = locals.cf.env.IMAGENES;
    const ct = request.headers.get('content-type') ?? '';
    let ruta: string;
    if (ct.startsWith('multipart/form-data')) {
      const form = await request.formData();
      const f = form.get('archivo');
      if (!f || typeof f === 'string') throw new EditorError('Falta el campo "archivo"');
      ruta = await guardarImagen(bucket, await f.arrayBuffer(), f.type, f.name);
    } else {
      ruta = await guardarImagen(bucket, await request.arrayBuffer(), ct, url.searchParams.get('nombre') ?? 'imagen');
    }
    return json(201, { ok: true, url: ruta, urlAbsoluta: new URL(ruta, site).toString() });
  });
