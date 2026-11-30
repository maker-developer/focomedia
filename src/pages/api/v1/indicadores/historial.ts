import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { json, readJSON, handle } from '../../../../lib/api';
import { getDB } from '../../../../lib/news';
import { registrar } from '../../../../lib/registro';
import { guardarPuntosStmts, serie, RANGOS, type Rango } from '../../../../lib/tasas';
import { purge } from '../../../../lib/cache';

/**
 * POST /api/v1/indicadores/historial — carga datos pasados VERIFICADOS (hasta 5000 puntos por llamada)
 * { "fuente": "elTOQUE — TRMI", "fuenteUrl": "https://…", "puntos": [{ "moneda": "USD", "fecha": "2026-11-01T12:00:00-05:00", "valor": 410 }] }
 * Si ya existe un punto para esa moneda y minuto, se sustituye.
 *
 * GET /api/v1/indicadores/historial?moneda=USD&rango=1m → los puntos guardados
 */
const Schema = z.object({
  fuente: z.string().min(3).max(200),
  fuenteUrl: z.string().url().optional(),
  puntos: z
    .array(
      z.object({
        moneda: z.string().regex(/^[A-Za-z]{2,6}$/),
        fecha: z.string().refine((s) => !Number.isNaN(Date.parse(s)) && Date.parse(s) <= Date.now() + 3600_000, 'Fecha inválida o futura'),
        valor: z.number().positive().max(100000),
      }),
    )
    .min(1)
    .max(5000),
});

export const POST: APIRoute = ({ locals, request, site }) =>
  handle(async () => {
    const d = Schema.parse(await readJSON(request));
    const db = getDB(locals);
    const fuente = d.fuenteUrl ? `${d.fuente} (${d.fuenteUrl})` : d.fuente;
    const stmts = guardarPuntosStmts(db, d.puntos, fuente);
    for (let i = 0; i < stmts.length; i += 400) await db.batch(stmts.slice(i, i + 400));
    const monedas = [...new Set(d.puntos.map((p) => p.moneda.toUpperCase()))];
    await registrar(db, {
      entidad: 'indicadores',
      entidad_id: 'historial',
      accion: 'guardar',
      actor: locals.agente ?? 'api',
      resumen: `${stmts.length} puntos de historial (${monedas.join(', ')}) · ${fuente}`,
    });
    locals.cf.ctx.waitUntil(purge(site, ['/', '/tasas']));
    return json(200, { ok: true, guardados: stmts.length, monedas });
  });

export const GET: APIRoute = ({ locals, url }) =>
  handle(async () => {
    const moneda = (url.searchParams.get('moneda') ?? 'USD').toUpperCase();
    const rango = (RANGOS.some((r) => r.id === url.searchParams.get('rango')) ? url.searchParams.get('rango') : 'todo') as Rango;
    return json(200, { moneda, rango, puntos: await serie(getDB(locals), moneda, rango) });
  });
