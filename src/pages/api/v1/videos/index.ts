import type { APIRoute } from 'astro';
import { json, handle } from '../../../../lib/api';
import { guardarVideo } from '../../../../lib/imagenes';
import { EditorError } from '../../../../lib/editor';

/**
 * POST /api/v1/videos — sube un video (MP4, WebM o MOV, máx. 95 MB)
 *  - multipart/form-data con el campo "archivo"
 *  - o el binario directo con Content-Type video/mp4 (nombre opcional en ?nombre=)
 * Devuelve { url } para usar en el campo "video" de la noticia o en el cuerpo.
 */
export const POST: APIRoute = ({ locals, request, url, site }) =>
  handle(async () => {
    const bucket = locals.cf.env.IMAGENES;
    const ct = request.headers.get('content-type') ?? '';
    let ruta: string;
    if (ct.startsWith('multipart/form-data')) {
      const f = (await request.formData()).get('archivo');
      if (!f || typeof f === 'string') throw new EditorError('Falta el campo "archivo"', 400);
      ruta = await guardarVideo(bucket, await f.arrayBuffer(), f.type, f.name);
    } else {
      ruta = await guardarVideo(bucket, await request.arrayBuffer(), ct, url.searchParams.get('nombre') ?? 'video');
    }
    return json(201, { ok: true, url: ruta, urlAbsoluta: new URL(ruta, site).toString() });
  });
