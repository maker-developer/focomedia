import type { APIRoute } from 'astro';
import { json, readJSON, handle } from '../../../../lib/api';
import { NoticiaPatchSchema, actualizarNoticia, eliminarNoticia } from '../../../../lib/editor';
import { importarImagen, importarCuerpo } from '../../../../lib/imagenes';
import { getDB, getNoticia, toJSON } from '../../../../lib/news';
import { purge, pathsFor } from '../../../../lib/cache';

export const GET: APIRoute = ({ locals, params, site }) =>
  handle(async () => {
    const n = await getNoticia(getDB(locals), params.slug ?? '', true);
    if (!n) return json(404, { error: 'Noticia no encontrada' });
    return json(200, { noticia: toJSON(n, site, true) });
  });

export const PATCH: APIRoute = ({ locals, params, request, site }) =>
  handle(async () => {
    const db = getDB(locals);
    const prev = await getNoticia(db, params.slug ?? '', true);
    const patch = NoticiaPatchSchema.parse(await readJSON(request));
    if (patch.imagen) patch.imagen = (await importarImagen(locals.cf.env.IMAGENES, patch.imagen)) ?? undefined;
    if (patch.cuerpo) patch.cuerpo = (await importarCuerpo(locals.cf.env.IMAGENES, patch.cuerpo)) ?? patch.cuerpo;
    const n = await actualizarNoticia(db, params.slug ?? '', patch, locals.agente ?? 'api');
    locals.cf.ctx.waitUntil(purge(site, [...pathsFor(n), ...(prev ? pathsFor(prev) : [])]));
    return json(200, { ok: true, noticia: toJSON(n, site) });
  });

/** DELETE /api/v1/noticias/:slug           → la retira (la URL responde 410)
 *  DELETE /api/v1/noticias/:slug?definitivo=true → la borra de la base de datos */
export const DELETE: APIRoute = ({ locals, params, url, site }) =>
  handle(async () => {
    const db = getDB(locals);
    const prev = await getNoticia(db, params.slug ?? '', true);
    const r = await eliminarNoticia(db, params.slug ?? '', url.searchParams.get('definitivo') === 'true', locals.agente ?? 'api');
    if (prev) locals.cf.ctx.waitUntil(purge(site, pathsFor(prev)));
    return json(200, { ok: true, ...r });
  });
