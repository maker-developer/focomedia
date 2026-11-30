import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { json, readJSON, handle } from '../../../lib/api';
import { getDB, listAutores } from '../../../lib/news';
import { registrar } from '../../../lib/registro';

const AutorSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  nombre: z.string().min(2).max(80),
  cargo: z.string().max(120).default(''),
  bio: z.string().max(600).default(''),
  avatar: z.string().url().optional().nullable(),
  x: z.string().max(200).optional().nullable(),
  email: z.string().email().optional().nullable(),
});

export const GET: APIRoute = ({ locals }) => handle(async () => json(200, { autores: await listAutores(getDB(locals)) }));

/** Crea o actualiza un autor */
export const POST: APIRoute = ({ locals, request }) =>
  handle(async () => {
    const a = AutorSchema.parse(await readJSON(request));
    await getDB(locals)
      .prepare(
        `INSERT INTO autores (id, nombre, cargo, bio, avatar, x, email) VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET nombre=excluded.nombre, cargo=excluded.cargo, bio=excluded.bio,
           avatar=excluded.avatar, x=excluded.x, email=excluded.email`,
      )
      .bind(a.id, a.nombre, a.cargo, a.bio, a.avatar ?? null, a.x ?? null, a.email ?? null)
      .run();
    await registrar(getDB(locals), { entidad: 'autor', entidad_id: a.id, accion: 'guardar', actor: locals.agente ?? 'api', despues: a });
    return json(200, { ok: true, autor: a });
  });
