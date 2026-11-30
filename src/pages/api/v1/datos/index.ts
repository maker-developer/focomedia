import type { APIRoute } from 'astro';
import { json, readJSON, handle } from '../../../../lib/api';
import { getDB } from '../../../../lib/news';
import { registrar } from '../../../../lib/registro';
import { DatoSchema, listarDatos } from '../../../../lib/datos';

/** GET: lista de conjuntos · POST: crea o actualiza la definición de un conjunto */
export const GET: APIRoute = ({ locals }) => handle(async () => json(200, { datos: await listarDatos(getDB(locals)) }));

export const POST: APIRoute = ({ locals, request }) =>
  handle(async () => {
    const d = DatoSchema.parse(await readJSON(request));
    const db = getDB(locals);
    await db
      .prepare(
        `INSERT INTO datos (slug, tipo, titulo, subtitulo, unidad, fuente, mostrar_fuente, estado, en_directo, config, actualizado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
         ON CONFLICT (slug) DO UPDATE SET tipo = excluded.tipo, titulo = excluded.titulo, subtitulo = excluded.subtitulo,
           unidad = excluded.unidad, fuente = excluded.fuente, mostrar_fuente = excluded.mostrar_fuente, estado = excluded.estado,
           en_directo = excluded.en_directo, config = excluded.config, actualizado = excluded.actualizado`,
      )
      .bind(d.slug, d.tipo, d.titulo, d.subtitulo ?? null, d.unidad ?? null, d.fuente, +d.mostrarFuente, d.estado, +d.enDirecto, JSON.stringify(d.config))
      .run();
    await registrar(db, { entidad: 'dato', entidad_id: d.slug, accion: 'guardar', actor: locals.agente ?? 'api', resumen: `${d.tipo}: ${d.titulo}`, despues: d });
    return json(200, { ok: true, slug: d.slug, url: `/datos/${d.slug}`, insertar: `:::datos ${d.slug}\n:::` });
  });
