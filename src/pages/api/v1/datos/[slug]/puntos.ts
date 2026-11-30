import type { APIRoute } from 'astro';
import { json, readJSON, handle } from '../../../../../lib/api';
import { getDB } from '../../../../../lib/news';
import { registrar } from '../../../../../lib/registro';
import { PuntosSchema } from '../../../../../lib/datos';
import { EditorError } from '../../../../../lib/editor';

/** POST /api/v1/datos/<slug>/puntos — añade o corrige puntos de una serie (hasta 5000 por llamada) */
export const POST: APIRoute = ({ locals, params, request }) =>
  handle(async () => {
    const db = getDB(locals);
    const f = await db.prepare('SELECT tipo FROM datos WHERE slug = ?').bind(params.slug).first<{ tipo: string }>();
    if (!f) throw new EditorError('No existe ese conjunto: créalo antes con POST /api/v1/datos', 404);
    if (f.tipo !== 'serie') throw new EditorError('Solo los conjuntos de tipo «serie» llevan puntos', 422);
    const { puntos } = PuntosSchema.parse(await readJSON(request));
    const stmts = puntos.map((p) =>
      db.prepare('INSERT INTO datos_puntos (dato, serie, x, y) VALUES (?, ?, ?, ?) ON CONFLICT (dato, serie, x) DO UPDATE SET y = excluded.y').bind(params.slug, p.serie, new Date(p.x).toISOString(), p.y),
    );
    for (let i = 0; i < stmts.length; i += 400) await db.batch(stmts.slice(i, i + 400));
    await db.prepare(`UPDATE datos SET actualizado = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE slug = ?`).bind(params.slug).run();
    await registrar(db, { entidad: 'dato', entidad_id: params.slug ?? '', accion: 'editar', actor: locals.agente ?? 'api', resumen: `${puntos.length} puntos` });
    return json(200, { ok: true, guardados: puntos.length });
  });
