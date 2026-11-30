import type { APIRoute } from 'astro';
import { json, readJSON, handle } from '../../../../lib/api';
import { getDB } from '../../../../lib/news';
import { guardarTema, TemaSchema } from '../../../../lib/editor';
import { getTema, resolverTema, temasRelacionados } from '../../../../lib/temas';

/** GET /api/v1/temas/<slug> → detalle del tema con temas relacionados */
export const GET: APIRoute = ({ locals, params }) =>
  handle(async () => {
    const db = getDB(locals);
    const r = await resolverTema(db, params.slug ?? '');
    const t = r ? await getTema(db, r.slug) : null;
    if (!t) return json(404, { error: 'Tema no encontrado' });
    return json(200, { tema: t, relacionados: await temasRelacionados(db, t.slug, 10) });
  });

/**
 * PATCH /api/v1/temas/<slug>  { "nombre": "…", "descripcion": "…", "alias": ["trump", "donald-j-trump"] }
 * Un alias que ya es otro tema UNE ese tema a este (sus noticias pasan a este).
 */
export const PATCH: APIRoute = ({ locals, params, request }) =>
  handle(async () => {
    const t = TemaSchema.parse(await readJSON(request));
    return json(200, { ok: true, ...(await guardarTema(getDB(locals), params.slug ?? '', t, locals.agente ?? 'api')) });
  });
