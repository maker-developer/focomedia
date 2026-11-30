import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { json, readJSON, handle } from '../../../../lib/api';
import { getDB } from '../../../../lib/news';
import { getDenuncia, actualizarDenuncia } from '../../../../lib/denuncias';
import { cabecerasArchivo } from '../../../../lib/seguridad';

/** GET /api/v1/denuncias/:id (o ?archivo=N para descargar un archivo) */
export const GET: APIRoute = ({ locals, params, url }) =>
  handle(async () => {
    const d = await getDenuncia(getDB(locals), Number(params.id));
    if (!d) return json(404, { error: 'Denuncia no encontrada' });
    const n = url.searchParams.get('archivo');
    if (n !== null) {
      const a = d.archivos[Number(n)];
      const obj = a ? await locals.runtime.env.IMAGENES?.get(a.key) : null;
      if (!a || !obj || !('body' in obj)) return json(404, { error: 'Archivo no encontrado' });
      return new Response(obj.body, { headers: cabecerasArchivo(a.tipo) });
    }
    return json(200, { denuncia: d });
  });

/** PATCH /api/v1/denuncias/:id  { estado?, nota?, noticia_slug? } */
export const PATCH: APIRoute = ({ locals, params, request }) =>
  handle(async () => {
    const body = z
      .object({
        estado: z.enum(['nueva', 'revisada', 'en-redaccion', 'descartada']).optional(),
        nota: z.string().max(2000).nullable().optional(),
        noticia_slug: z.string().max(140).nullable().optional(),
      })
      .parse(await readJSON(request));
    const db = getDB(locals);
    const id = Number(params.id);
    if (!(await getDenuncia(db, id))) return json(404, { error: 'Denuncia no encontrada' });
    await actualizarDenuncia(db, id, body, locals.agente ?? 'api');
    return json(200, { ok: true, denuncia: await getDenuncia(db, id) });
  });
