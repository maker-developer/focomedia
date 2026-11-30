import type { APIRoute } from 'astro';
import { json, readJSON, handle } from '../../../../lib/api';
import { getDB } from '../../../../lib/news';
import { reindexarTemas } from '../../../../lib/editor';
import { temaSlug } from '../../../../lib/temas';

/**
 * GET  /api/v1/temas?q=apag   → temas existentes con nº de noticias y alias (para reutilizarlos)
 * POST /api/v1/temas  { "accion": "reindexar" } → normaliza los temas de todas las noticias
 */
export const GET: APIRoute = ({ locals, url }) =>
  handle(async () => {
    const db = getDB(locals);
    const q = temaSlug(url.searchParams.get('q') ?? '');
    const { results } = await db
      .prepare(
        `SELECT t.slug, t.nombre, t.descripcion,
           (SELECT COUNT(*) FROM noticia_etiquetas e JOIN noticias n ON n.id = e.noticia_id AND n.estado = 'publicado' WHERE e.slug = t.slug) AS noticias,
           (SELECT group_concat(alias, ',') FROM tema_alias a WHERE a.slug = t.slug) AS alias
         FROM temas t
         WHERE ?1 = '' OR t.slug LIKE '%' || ?1 || '%' OR t.slug IN (SELECT slug FROM tema_alias WHERE alias LIKE '%' || ?1 || '%')
         ORDER BY noticias DESC, t.nombre LIMIT 500`,
      )
      .bind(q)
      .all<{ slug: string; nombre: string; descripcion: string | null; noticias: number; alias: string | null }>();
    return json(200, {
      total: results.length,
      temas: results.map((t) => ({ ...t, alias: t.alias ? t.alias.split(',') : [], url: new URL(`/etiqueta/${t.slug}`, url).toString() })),
    });
  });

export const POST: APIRoute = ({ locals, request }) =>
  handle(async () => {
    const body = (await readJSON(request)) as { accion?: string };
    if (body.accion !== 'reindexar') return json(422, { error: 'Acción no válida. Usa { "accion": "reindexar" }' });
    return json(200, { ok: true, ...(await reindexarTemas(getDB(locals), locals.agente ?? 'api')) });
  });
