/**
 * Histórico de tasas de cambio (CUP por unidad) y series para los gráficos.
 * Cada punto lleva su fuente. Nunca se generan ni se interpolan valores.
 */
export interface Punto {
  moneda: string;
  fecha: string; // ISO con zona horaria
  valor: number;
}

export type Rango = '1d' | '1s' | '1m' | '3m' | '1a' | 'todo';
export const RANGOS: { id: Rango; etiqueta: string; dias: number | null }[] = [
  { id: '1d', etiqueta: '24 h', dias: 1 },
  { id: '1s', etiqueta: '7 días', dias: 7 },
  { id: '1m', etiqueta: '1 mes', dias: 30 },
  { id: '3m', etiqueta: '3 meses', dias: 92 },
  { id: '1a', etiqueta: '1 año', dias: 366 },
  { id: 'todo', etiqueta: 'Todo', dias: null },
];

/** Normaliza a UTC redondeando al minuto */
export const aUTC = (fecha: string) => {
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCSeconds(0, 0);
  return d.toISOString().replace(/\.\d{3}Z$/, 'Z');
};

export function guardarPuntosStmts(db: D1Database, puntos: Punto[], fuente: string) {
  return puntos
    .map((p) => ({ ...p, ts: aUTC(p.fecha), moneda: p.moneda.toUpperCase() }))
    .filter((p) => p.ts && Number.isFinite(p.valor) && p.valor > 0)
    .map((p) =>
      db
        .prepare(
          `INSERT INTO tasas_historial (moneda, ts, valor, fuente) VALUES (?, ?, ?, ?)
           ON CONFLICT (moneda, ts) DO UPDATE SET valor = excluded.valor, fuente = excluded.fuente`,
        )
        .bind(p.moneda, p.ts, p.valor, fuente),
    );
}

/**
 * Serie para un rango. Para no enviar miles de puntos:
 *  24 h y 7 días → todos los puntos (cada 30 min) · 1 y 3 meses → cierre de cada 6 h / día
 *  1 año y todo → cierre diario / semanal. Siempre valores reales (el último de cada tramo).
 */
export async function serie(db: D1Database, moneda: string, rango: Rango) {
  const r = RANGOS.find((x) => x.id === rango) ?? RANGOS[2];
  const desde = r.dias ? new Date(Date.now() - r.dias * 86400_000).toISOString() : '0000';
  // Longitud del prefijo de ts que define el tramo (13 = hora, 10 = día)
  const tramo: Record<Rango, string> = {
    '1d': 'ts',
    '1s': 'ts',
    '1m': `substr(ts, 1, 11) || (CAST(substr(ts, 12, 2) AS INTEGER) / 6)`,
    '3m': 'substr(ts, 1, 10)',
    '1a': 'substr(ts, 1, 10)',
    todo: `strftime('%Y-%W', ts)`,
  };
  const { results } = await db
    .prepare(
      `SELECT ts, valor, fuente FROM (
         SELECT ts, valor, fuente, ROW_NUMBER() OVER (PARTITION BY ${tramo[r.id]} ORDER BY ts DESC) AS rn
         FROM tasas_historial WHERE moneda = ? AND ts >= ?
       ) WHERE rn = 1 ORDER BY ts`,
    )
    .bind(moneda.toUpperCase(), desde)
    .all<{ ts: string; valor: number; fuente: string }>();
  return results;
}

/** Variación respecto a hace ~24 h (null si no hay dato de entonces) */
export async function variaciones24h(db: D1Database) {
  const hace = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { results } = await db
    .prepare(
      `SELECT moneda, valor FROM (
         SELECT moneda, valor, ROW_NUMBER() OVER (PARTITION BY moneda ORDER BY ts DESC) AS rn
         FROM tasas_historial WHERE ts <= ?
       ) WHERE rn = 1`,
    )
    .bind(hace)
    .all<{ moneda: string; valor: number }>()
    .catch(() => ({ results: [] as { moneda: string; valor: number }[] }));
  return new Map(results.map((r) => [r.moneda, r.valor]));
}

/** Últimos 7 días (cierre cada 6 h) para las mini-gráficas de portada */
export async function minis(db: D1Database) {
  const desde = new Date(Date.now() - 7 * 86400_000).toISOString();
  const { results } = await db
    .prepare(
      `SELECT moneda, ts, valor FROM (
         SELECT moneda, ts, valor, ROW_NUMBER() OVER (PARTITION BY moneda, substr(ts, 1, 11) || (CAST(substr(ts, 12, 2) AS INTEGER) / 6) ORDER BY ts DESC) AS rn
         FROM tasas_historial WHERE ts >= ?
       ) WHERE rn = 1 ORDER BY ts`,
    )
    .bind(desde)
    .all<{ moneda: string; ts: string; valor: number }>()
    .catch(() => ({ results: [] as { moneda: string; ts: string; valor: number }[] }));
  const m = new Map<string, number[]>();
  for (const r of results) m.set(r.moneda, [...(m.get(r.moneda) ?? []), r.valor]);
  return m;
}

/** Último valor anterior al inicio del rango (referencia para la variación, como el cierre anterior) */
export async function base(db: D1Database, moneda: string, rango: Rango) {
  const r = RANGOS.find((x) => x.id === rango);
  if (!r?.dias) return null;
  const desde = new Date(Date.now() - r.dias * 86400_000).toISOString();
  const f = await db
    .prepare('SELECT valor FROM tasas_historial WHERE moneda = ? AND ts < ? ORDER BY ts DESC LIMIT 1')
    .bind(moneda.toUpperCase(), desde)
    .first<{ valor: number }>()
    .catch(() => null);
  return f?.valor ?? null;
}

/**
 * Tasas vigentes: las publicadas en «indicadores», sustituidas por el punto más reciente
 * del histórico cuando este es más nuevo (p. ej. si se cargó por /historial).
 */
export async function vigentes<T extends { actualizado: string; tasas: { moneda: string; valor: number }[] }>(db: D1Database, ind: T | null): Promise<T | null> {
  if (!ind) return ind;
  const { results } = await db
    .prepare(
      `SELECT moneda, ts, valor FROM (
         SELECT moneda, ts, valor, ROW_NUMBER() OVER (PARTITION BY moneda ORDER BY ts DESC) AS rn FROM tasas_historial
       ) WHERE rn = 1`,
    )
    .all<{ moneda: string; ts: string; valor: number }>()
    .catch(() => ({ results: [] as { moneda: string; ts: string; valor: number }[] }));
  const ult = new Map(results.map((r) => [r.moneda, r]));
  const tPub = Date.parse(ind.actualizado);
  let max = tPub;
  const tasas = ind.tasas.map((t) => {
    const h = ult.get(t.moneda.toUpperCase());
    if (h && Date.parse(h.ts) > tPub) {
      max = Math.max(max, Date.parse(h.ts));
      return { ...t, valor: h.valor };
    }
    return t;
  });
  return { ...ind, tasas, actualizado: max > tPub ? new Date(max).toISOString() : ind.actualizado };
}
