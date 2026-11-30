import type { APIRoute } from 'astro';
import { json, handle } from '../../../../lib/api';
import { getDB } from '../../../../lib/news';
import { listarDenuncias } from '../../../../lib/denuncias';

/** GET /api/v1/denuncias?estado=nueva — denuncias ciudadanas (para agentes de la redacción) */
export const GET: APIRoute = ({ locals, url }) =>
  handle(async () => {
    const estado = url.searchParams.get('estado') || undefined;
    const limite = Math.min(100, Number(url.searchParams.get('limite')) || 30);
    const { items, conteo } = await listarDenuncias(getDB(locals), estado, limite);
    return json(200, {
      conteo,
      denuncias: items.map((d) => ({
        ...d,
        archivos: d.archivos.map((a, i) => ({ ...a, url: `/api/v1/denuncias/${d.id}?archivo=${i}` })),
      })),
    });
  });
