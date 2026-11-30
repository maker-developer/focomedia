import type { APIRoute } from 'astro';
import { json, handle } from '../../../../../lib/api';
import { getDB } from '../../../../../lib/news';
import { registrar } from '../../../../../lib/registro';
import { getDato } from '../../../../../lib/datos';

export const GET: APIRoute = ({ locals, params }) =>
  handle(async () => {
    const db = getDB(locals);
    const d = await getDato(db, params.slug ?? '', true);
    if (!d) return json(404, { error: 'No existe ese conjunto de datos' });
    const f = await db.prepare('SELECT fuente, estado FROM datos WHERE slug = ?').bind(d.slug).first<{ fuente: string; estado: string }>();
    return json(200, { dato: { ...d, fuente: f?.fuente, estado: f?.estado } });
  });

export const DELETE: APIRoute = ({ locals, params }) =>
  handle(async () => {
    const db = getDB(locals);
    await db.batch([db.prepare('DELETE FROM datos_puntos WHERE dato = ?').bind(params.slug), db.prepare('DELETE FROM datos WHERE slug = ?').bind(params.slug)]);
    await registrar(db, { entidad: 'dato', entidad_id: params.slug ?? '', accion: 'borrar', actor: locals.agente ?? 'api' });
    return json(200, { ok: true });
  });
