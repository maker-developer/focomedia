import type { APIRoute } from 'astro';
import { json, readJSON, handle } from '../../../../lib/api';
import { NoticiaInput, crearNoticia } from '../../../../lib/editor';
import { importarImagen, importarCuerpo } from '../../../../lib/imagenes';
import { getDB, listAdmin, toJSON, type Estado } from '../../../../lib/news';
import { purge, pathsFor } from '../../../../lib/cache';

/** GET /api/v1/noticias?estado=borrador&seccion=cuba&q=apagones&limite=20&pagina=1 */
export const GET: APIRoute = ({ locals, url, site }) =>
  handle(async () => {
    const limite = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limite') ?? '20', 10) || 20));
    const pagina = Math.max(1, parseInt(url.searchParams.get('pagina') ?? '1', 10) || 1);
    const estado = (url.searchParams.get('estado') ?? undefined) as Estado | 'todas' | undefined;
    const { items, total } = await listAdmin(
      getDB(locals),
      { estado, seccion: url.searchParams.get('seccion') ?? undefined, q: url.searchParams.get('q') ?? undefined },
      limite,
      (pagina - 1) * limite,
    );
    return json(200, { total, pagina, limite, noticias: items.map((n) => toJSON(n, site)) });
  });

/** POST /api/v1/noticias — crea una noticia */
export const POST: APIRoute = ({ locals, request, site }) =>
  handle(async () => {
    const input = NoticiaInput.parse(await readJSON(request));
    // Una foto externa se copia a nuestro almacenamiento (más ligera y sin depender de otra web)
    input.imagen = (await importarImagen(locals.cf.env.IMAGENES, input.imagen)) ?? undefined;
    input.cuerpo = (await importarCuerpo(locals.cf.env.IMAGENES, input.cuerpo)) ?? input.cuerpo;
    const n = await crearNoticia(getDB(locals), input, locals.agente ?? 'api');
    locals.cf.ctx.waitUntil(purge(site, pathsFor(n)));
    return json(201, { ok: true, noticia: toJSON(n, site) });
  });
