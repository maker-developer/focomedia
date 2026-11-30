import type { APIRoute } from 'astro';
import { json, handle } from '../../../../lib/api';
import { getDB } from '../../../../lib/news';
import { importarImagen, esExterna } from '../../../../lib/imagenes';
import { registrarStmt } from '../../../../lib/registro';

/**
 * POST /api/v1/imagenes/importar?limite=12
 * Copia a nuestro almacenamiento las fotos externas de las noticias existentes
 * (por tandas: repetir hasta que "pendientes" sea 0).
 */
export const POST: APIRoute = ({ locals, url }) =>
  handle(async () => {
    const db = getDB(locals);
    const limite = Math.min(15, Math.max(1, Number(url.searchParams.get('limite')) || 12));
    const { results } = await db
      .prepare(`SELECT id, slug, imagen FROM noticias WHERE estado != 'eliminado' AND imagen LIKE 'http%' ORDER BY fecha DESC`)
      .all<{ id: number; slug: string; imagen: string }>();
    const externas = results.filter((r) => esExterna(r.imagen));
    const fallidas: string[] = [];
    let importadas = 0;
    for (const r of externas.slice(0, limite)) {
      const nueva = await importarImagen(locals.cf.env.IMAGENES, r.imagen);
      if (nueva && nueva !== r.imagen) {
        await db.batch([
          db.prepare('UPDATE noticias SET imagen = ? WHERE id = ?').bind(nueva, r.id),
          registrarStmt(db, { entidad: 'noticia', entidad_id: r.id, accion: 'editar', actor: locals.agente ?? 'api', resumen: 'Foto copiada al almacenamiento propio', antes: { imagen: r.imagen }, despues: { imagen: nueva } }),
        ]);
        importadas++;
      } else fallidas.push(r.slug);
    }
    return json(200, { ok: true, importadas, fallidas, pendientes: Math.max(0, externas.length - limite) + fallidas.length });
  });
