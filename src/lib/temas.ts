/**
 * Temas (#etiquetas) de Al Blanco News
 * ------------------------------------------------------------------
 * - Cada tema tiene un nombre canónico y alias: «Trump», «trump» y
 *   «Donald Trump» acaban en el mismo #Donald Trump.
 * - Singular y plural se unifican solos (apagón → Apagones).
 * - Temas relacionados (aparecen juntos), temas del momento y estadísticas.
 */
import { slugify, rowToNoticia, LIST_COLS_PUBLIC } from './news';
import { getSenales } from './algoritmo';
import { SECTION_IDS, type SectionId } from '../config/site';

export const temaSlug = (t: string) => slugify(t, 20);

export interface Tema {
  slug: string;
  nombre: string;
  descripcion?: string;
  total: number;
  primera?: string;
  ultima?: string;
}

const PUB = `n.estado = 'publicado' AND n.fecha <= ?`;
const ahora = () => new Date().toISOString();

/** Variantes de singular/plural para unificar etiquetas */
function variantes(s: string) {
  const v = new Set([s]);
  v.add(s + 's');
  v.add(s + 'es');
  if (s.endsWith('es')) v.add(s.slice(0, -2));
  if (s.endsWith('s')) v.add(s.slice(0, -1));
  // apagón → apagones / apagones → apagon
  if (s.endsWith('on')) v.add(s + 'es');
  return [...v].filter((x) => x.length >= 2);
}

/** Primera letra en mayúscula sin tocar siglas ni nombres propios */
const capitalizar = (t: string) => {
  const s = t.trim().replace(/\s+/g, ' ').replace(/^#+/, '');
  return s.charAt(0).toLocaleUpperCase('es') + s.slice(1);
};

/**
 * Convierte las etiquetas que llegan (de un agente o del panel) en temas
 * canónicos, sin duplicados. Devuelve [{ slug, nombre }].
 */
export async function canonizar(db: D1Database, etiquetas: string[]) {
  const entrada = etiquetas.map((t) => ({ original: capitalizar(t), slug: temaSlug(t) })).filter((x) => x.slug);
  if (!entrada.length) return [];
  const candidatos = [...new Set(entrada.flatMap((e) => variantes(e.slug)))];
  const ph = candidatos.map(() => '?').join(',');
  const [alias, existentes] = await db.batch<{ clave: string; slug: string; nombre: string }>([
    db.prepare(`SELECT a.alias AS clave, t.slug, t.nombre FROM tema_alias a JOIN temas t ON t.slug = a.slug WHERE a.alias IN (${ph})`).bind(...candidatos),
    db.prepare(`SELECT slug AS clave, slug, nombre FROM temas WHERE slug IN (${ph})`).bind(...candidatos),
  ]);
  const porAlias = new Map(alias.results.map((r) => [r.clave, r]));
  const porSlug = new Map(existentes.results.map((r) => [r.clave, r]));

  const out = new Map<string, { slug: string; nombre: string }>();
  for (const e of entrada) {
    // 1) alias exacto, 2) tema exacto, 3) singular/plural de un tema o alias existente, 4) tema nuevo
    const hit =
      porAlias.get(e.slug) ??
      porSlug.get(e.slug) ??
      variantes(e.slug).map((v) => porAlias.get(v) ?? porSlug.get(v)).find(Boolean);
    const t = hit ? { slug: hit.slug, nombre: hit.nombre } : { slug: e.slug, nombre: e.original };
    if (!out.has(t.slug)) out.set(t.slug, t);
  }
  return [...out.values()].slice(0, 10);
}

/** Resuelve un slug (o alias) al tema canónico */
export async function resolverTema(db: D1Database, slug: string): Promise<{ slug: string; esAlias: boolean } | null> {
  const r = await db
    .prepare(`SELECT slug, 0 AS alias FROM temas WHERE slug = ? UNION ALL SELECT slug, 1 AS alias FROM tema_alias WHERE alias = ? LIMIT 1`)
    .bind(slug, slug)
    .first<{ slug: string; alias: number }>()
    .catch(() => null);
  if (r) return { slug: r.slug, esAlias: !!r.alias };
  // Compatibilidad: etiquetas sin fila en `temas`
  const e = await db.prepare('SELECT slug FROM noticia_etiquetas WHERE slug = ? LIMIT 1').bind(slug).first<{ slug: string }>();
  return e ? { slug: e.slug, esAlias: false } : null;
}

export async function getTema(db: D1Database, slug: string): Promise<Tema | null> {
  const r = await db
    .prepare(
      `SELECT COALESCE(t.nombre, MAX(e.nombre)) AS nombre, t.descripcion, COUNT(n.id) AS total, MIN(n.fecha) AS primera, MAX(n.fecha) AS ultima
       FROM noticia_etiquetas e JOIN noticias n ON n.id = e.noticia_id AND ${PUB}
       LEFT JOIN temas t ON t.slug = e.slug
       WHERE e.slug = ?`,
    )
    .bind(ahora(), slug)
    .first<{ nombre: string | null; descripcion: string | null; total: number; primera: string | null; ultima: string | null }>();
  if (!r || !r.total || !r.nombre) return null;
  return { slug, nombre: r.nombre, descripcion: r.descripcion ?? undefined, total: r.total, primera: r.primera ?? undefined, ultima: r.ultima ?? undefined };
}

/** Temas que aparecen junto a este (ordenados por afinidad, no solo por frecuencia) */
export async function temasRelacionados(db: D1Database, slug: string, limit = 10) {
  const { results } = await db
    .prepare(
      `WITH mias AS (SELECT e.noticia_id FROM noticia_etiquetas e JOIN noticias n ON n.id = e.noticia_id AND ${PUB} WHERE e.slug = ?),
            df AS (SELECT slug, COUNT(*) AS df FROM noticia_etiquetas GROUP BY slug)
       SELECT e2.slug, MAX(e2.nombre) AS nombre, COUNT(*) AS juntos, df.df
       FROM noticia_etiquetas e2 JOIN mias ON mias.noticia_id = e2.noticia_id JOIN df ON df.slug = e2.slug
       WHERE e2.slug != ?
       GROUP BY e2.slug ORDER BY (COUNT(*) * 1.0 / (1 + df.df * 0.15)) DESC, juntos DESC LIMIT ?`,
    )
    .bind(ahora(), slug, slug, limit)
    .all<{ slug: string; nombre: string; juntos: number }>();
  return results;
}

/** Secciones en las que aparece el tema (para filtrar) */
export async function seccionesDeTema(db: D1Database, slug: string) {
  const { results } = await db
    .prepare(
      `SELECT n.seccion, COUNT(*) AS c FROM noticia_etiquetas e JOIN noticias n ON n.id = e.noticia_id AND ${PUB}
       WHERE e.slug = ? GROUP BY n.seccion ORDER BY c DESC`,
    )
    .bind(ahora(), slug)
    .all<{ seccion: SectionId; c: number }>();
  return results;
}

/** Todos los temas con su número de noticias */
export async function todosLosTemas(db: D1Database) {
  const { results } = await db
    .prepare(
      `SELECT e.slug, COALESCE(t.nombre, MAX(e.nombre)) AS nombre, COUNT(*) AS total, MAX(n.fecha) AS ultima
       FROM noticia_etiquetas e JOIN noticias n ON n.id = e.noticia_id AND ${PUB}
       LEFT JOIN temas t ON t.slug = e.slug
       GROUP BY e.slug ORDER BY nombre COLLATE NOCASE`,
    )
    .bind(ahora())
    .all<{ slug: string; nombre: string; total: number; ultima: string }>();
  return results;
}

/**
 * Temas del momento: lo reciente y lo que se lee de verdad, sin que los temas
 * «de siempre» (Cuba, Estados Unidos…) acaparen la lista.
 */
export async function temasDelMomento(db: D1Database, limit = 10) {
  const desde = new Date(Date.now() - 10 * 86400_000).toISOString();
  const [recientes, df] = await db.batch<{ slug: string; nombre: string; noticia_id: number; fecha: string; df: number }>([
    db
      .prepare(
        `SELECT e.slug, COALESCE(t.nombre, e.nombre) AS nombre, e.noticia_id, n.fecha FROM noticia_etiquetas e
         JOIN noticias n ON n.id = e.noticia_id AND ${PUB} AND n.fecha >= ?
         LEFT JOIN temas t ON t.slug = e.slug`,
      )
      .bind(ahora(), desde),
    db.prepare(`SELECT slug, COUNT(*) AS df FROM noticia_etiquetas GROUP BY slug`),
  ]);
  const senales = await getSenales(db);
  const dfMap = new Map(df.results.map((r) => [r.slug, r.df]));
  const puntos = new Map<string, { slug: string; nombre: string; p: number; n: number }>();
  for (const r of recientes.results) {
    const edadH = (Date.now() - Date.parse(r.fecha)) / 3600_000;
    const interes = senales.get(r.noticia_id)?.interes ?? 0;
    const p = Math.pow(0.5, edadH / 48) * (1 + 0.35 * Math.log2(1 + interes));
    const x = puntos.get(r.slug) ?? { slug: r.slug, nombre: r.nombre, p: 0, n: 0 };
    x.p += p;
    x.n++;
    puntos.set(r.slug, x);
  }
  // Los temas que ya son una sección (Cuba, Estados Unidos…) no cuentan como «del momento»
  const secciones = new Set<string>(SECTION_IDS);
  return [...puntos.values()]
    .filter((x) => !secciones.has(x.slug))
    .map((x) => ({ ...x, p: x.p / Math.sqrt(1 + (dfMap.get(x.slug) ?? 1) * 0.25) }))
    .sort((a, b) => b.p - a.p)
    .slice(0, limit);
}

/** Temas cuyo nombre coincide con lo escrito (sugerencias y buscador) */
export async function buscarTemas(db: D1Database, q: string, limit = 6) {
  const s = temaSlug(q);
  if (s.length < 2) return [];
  const { results } = await db
    .prepare(
      `WITH cand AS (
         SELECT slug FROM temas WHERE slug LIKE ?1 || '%' OR slug LIKE '%-' || ?1 || '%'
         UNION SELECT slug FROM tema_alias WHERE alias LIKE ?1 || '%'
       )
       SELECT c.slug, COALESCE(t.nombre, MAX(e.nombre)) AS nombre, COUNT(n.id) AS total
       FROM cand c LEFT JOIN temas t ON t.slug = c.slug
       JOIN noticia_etiquetas e ON e.slug = c.slug JOIN noticias n ON n.id = e.noticia_id AND n.estado = 'publicado' AND n.fecha <= ?2
       GROUP BY c.slug ORDER BY (c.slug = ?1) DESC, total DESC LIMIT ?3`,
    )
    .bind(s, ahora(), limit)
    .all<{ slug: string; nombre: string; total: number }>()
    .catch(() => ({ results: [] as { slug: string; nombre: string; total: number }[] }));
  return results;
}

/** Noticias de un tema, con filtro de sección y orden (recientes o más leídas) */
export async function noticiasDeTema(
  db: D1Database,
  slug: string,
  o: { seccion?: SectionId; orden?: 'recientes' | 'leidas'; pagina?: number; porPagina: number },
) {
  const pagina = Math.max(1, o.pagina ?? 1);
  const filtro = `FROM noticias n JOIN noticia_etiquetas e ON e.noticia_id = n.id AND e.slug = ? WHERE ${PUB}${o.seccion ? ' AND n.seccion = ?' : ''}`;
  const args: unknown[] = [slug, ahora(), ...(o.seccion ? [o.seccion] : [])];
  const orden =
    o.orden === 'leidas'
      ? `ORDER BY (SELECT COALESCE(SUM(v.n), 0) FROM vistas v WHERE v.noticia_id = n.id) DESC, n.fecha DESC`
      : `ORDER BY n.fecha DESC`;
  const [filas, total] = await db.batch<Record<string, unknown>>([
    db.prepare(`SELECT ${LIST_COLS_PUBLIC} ${filtro} ${orden} LIMIT ? OFFSET ?`).bind(...args, o.porPagina, (pagina - 1) * o.porPagina),
    db.prepare(`SELECT COUNT(*) AS c ${filtro}`).bind(...args),
  ]);
  const t = Number(total.results[0]?.c ?? 0);
  return { items: filas.results.map((r) => rowToNoticia(r as never)), total: t, pagina, paginas: Math.max(1, Math.ceil(t / o.porPagina)) };
}
