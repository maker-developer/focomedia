import type { APIRoute } from 'astro';
import { json, readJSON, handle } from '../../../../../lib/api';
import { getDB } from '../../../../../lib/news';
import { registrar } from '../../../../../lib/registro';
import { ResultadosEleccion, ResultadosBarras } from '../../../../../lib/datos';
import { EditorError } from '../../../../../lib/editor';

/**
 * PUT /api/v1/datos/<slug>/resultados — estado completo actual (barras o elecciones).
 * En elecciones, envía el corte entero cada vez (total + territorios); los % se calculan si faltan.
 */
export const PUT: APIRoute = ({ locals, params, request }) =>
  handle(async () => {
    const db = getDB(locals);
    const f = await db.prepare('SELECT tipo, config FROM datos WHERE slug = ?').bind(params.slug).first<{ tipo: string; config: string }>();
    if (!f) throw new EditorError('No existe ese conjunto: créalo antes con POST /api/v1/datos', 404);
    if (f.tipo === 'serie') throw new EditorError('Las series se cargan con POST /api/v1/datos/<slug>/puntos', 422);
    const body = await readJSON(request);
    let res: unknown;
    if (f.tipo === 'elecciones') {
      const r = ResultadosEleccion.parse(body);
      const pct = (lista: { id: string; votos: number; pct?: number | null }[]) => {
        const suma = lista.reduce((s, x) => s + x.votos, 0) || 1;
        return lista.map((x) => ({ ...x, pct: x.pct ?? Math.round((x.votos / suma) * 10000) / 100 }));
      };
      const cfg = JSON.parse(f.config) as { candidatos?: { id: string }[] };
      const ids = new Set((cfg.candidatos ?? []).map((c) => c.id));
      const desconocidos = [...r.total.map((x) => x.id), ...r.territorios.flatMap((t) => t.resultados.map((x) => x.id))].filter((id) => ids.size && !ids.has(id));
      if (desconocidos.length) throw new EditorError(`Candidatos no definidos en config: ${[...new Set(desconocidos)].join(', ')}`, 422);
      res = { ...r, total: pct(r.total), territorios: r.territorios.map((t) => ({ ...t, resultados: pct(t.resultados) })) };
    } else res = ResultadosBarras.parse(body);
    await db.prepare(`UPDATE datos SET resultados = ?, actualizado = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE slug = ?`).bind(JSON.stringify(res), params.slug).run();
    await registrar(db, { entidad: 'dato', entidad_id: params.slug ?? '', accion: 'editar', actor: locals.agente ?? 'api', resumen: 'Resultados actualizados', despues: res });
    return json(200, { ok: true });
  });
