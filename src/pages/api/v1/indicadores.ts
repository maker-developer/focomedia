import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { json, readJSON, handle } from '../../../lib/api';
import { getDB, getIndicadores } from '../../../lib/news';
import { purge } from '../../../lib/cache';
import { registrar } from '../../../lib/registro';

export const IndicadoresSchema = z.object({
  actualizado: z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'Fecha inválida'),
  fuente: z.string().min(2).max(200),
  ejemplo: z.boolean().default(false),
  tasas: z
    .array(z.object({ moneda: z.string().min(2).max(6), nombre: z.string().min(2).max(30), valor: z.number(), cambio: z.number().default(0) }))
    .min(1)
    .max(8),
});

export const GET: APIRoute = ({ locals }) => handle(async () => json(200, { indicadores: await getIndicadores(getDB(locals)) }));

export const PUT: APIRoute = ({ locals, request, site }) =>
  handle(async () => {
    const data = IndicadoresSchema.parse(await readJSON(request));
    await getDB(locals)
      .prepare(`INSERT INTO ajustes (clave, valor) VALUES ('indicadores', ?) ON CONFLICT (clave) DO UPDATE SET valor = excluded.valor`)
      .bind(JSON.stringify(data))
      .run();
    await registrar(getDB(locals), { entidad: 'indicadores', entidad_id: 'tasas', accion: 'editar', actor: locals.agente ?? 'api', despues: data });
    locals.runtime.ctx.waitUntil(purge(site, ['/']));
    return json(200, { ok: true, indicadores: data });
  });
