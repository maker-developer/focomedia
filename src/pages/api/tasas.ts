import type { APIRoute } from 'astro';
import { getDB } from '../../lib/news';
import { serie, base, RANGOS, type Rango } from '../../lib/tasas';

/** Serie pública para los gráficos interactivos: /api/tasas?moneda=USD&rango=1s */
export const GET: APIRoute = async ({ locals, url }) => {
  const moneda = (url.searchParams.get('moneda') ?? 'USD').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
  const r = url.searchParams.get('rango');
  const rango = (RANGOS.some((x) => x.id === r) ? r : '1m') as Rango;
  const [puntos, ref] = await Promise.all([serie(getDB(locals), moneda, rango).catch(() => []), base(getDB(locals), moneda, rango)]);
  return new Response(JSON.stringify({ moneda, rango, base: ref, puntos: puntos.map((p) => [p.ts, p.valor]) }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=120', 'X-Robots-Tag': 'noindex' },
  });
};
