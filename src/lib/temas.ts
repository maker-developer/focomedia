/**
 * Temas (#etiquetas) de Al Blanco News
 * ------------------------------------------------------------------
 * - Cada tema tiene un nombre canónico y alias: «Trump», «trump» y
 *   «Donald Trump» acaban en el mismo #Donald Trump.
 * - Singular y plural se unifican solos (apagón → Apagones).
 * - Temas relacionados (aparecen juntos), temas del momento y estadísticas.
 */
import { slugify, rowToNoticia, LIST_COLS_PUBLIC } from './news';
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
            relacionados AS (
              SELECT e2.slug, MAX(e2.nombre) AS nombre, COUNT(*) AS juntos
              FROM mias JOIN noticia_etiquetas e2 ON mias.noticia_id = e2.noticia_id
              WHERE e2.slug != ? GROUP BY e2.slug
            ),
            puntuados AS (
              SELECT slug, nombre, juntos,
                (SELECT COUNT(*) FROM noticia_etiquetas WHERE slug = relacionados.slug) AS df
              FROM relacionados
            )
       SELECT slug, nombre, juntos, df FROM puntuados
       ORDER BY (juntos * 1.0 / (1 + df * 0.15)) DESC, juntos DESC LIMIT ?`,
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
 * Tendencias (como las de X): no premia lo que siempre es grande, sino lo que
 * está CRECIENDO ahora frente a su ritmo normal.
 *
 *  Actividad de un tema en un periodo =
 *      lecturas de sus noticias (visita 1 · lectura real 3 · compartido 6, repartidas entre sus etiquetas)
 *    + 4 × búsquedas de ese tema en el buscador (intención explícita)
 *    + 5 × noticias publicadas sobre el tema (impulso editorial; ×1,5 si es destacada o urgente)
 *
 *  Ahora = últimas 24 h · Normal = media diaria de los 7 días anteriores
 *  Aceleración (z) = (Ahora − Normal) / √(Normal + 1)   ← detección de picos tipo Poisson
 *  Puntuación = máx(z, 0) × log2(2 + Ahora)            ← además exige volumen real
 *
 *  - Sin temas que ya son sección (Cuba, Estados Unidos…).
 *  - Sin duplicados: si dos temas comparten casi las mismas noticias, queda el más fuerte.
 *  - Con poco tráfico (arranque), se completa con lo más reciente para que nunca salga vacío.
 */
export interface Tendencia {
  slug: string;
  nombre: string;
  p: number;
  ahora: number;
  normal: number;
  z: number;
  noticias24: number;
  enAlza: boolean;
  /** Sección donde más aparece (para la etiqueta «Tendencia en …») */
  seccion: SectionId;
  noticias: number;
}

let memoTend: { t: number; datos: Tendencia[] } | null = null;

export async function temasDelMomento(db: D1Database, limit = 10): Promise<Tendencia[]> {
  if (memoTend && Date.now() - memoTend.t < 120_000) return memoTend.datos.slice(0, limit);
  const H = 3600_000;
  const ahoraMs = Date.now();
  const t24 = new Date(ahoraMs - 24 * H).toISOString();
  const t8d = new Date(ahoraMs - 8 * 24 * H).toISOString();
  const d24 = t24.slice(0, 10);
  const d8 = t8d.slice(0, 10);

  const [etq, act, pubs, busq, alias] = await db.batch<Record<string, unknown>>([
    // Etiquetas de las noticias publicadas (con su nº de etiquetas para repartir el mérito)
    db.prepare(
      `SELECT e.noticia_id AS id, e.slug, COALESCE(t.nombre, e.nombre) AS nombre, n.seccion,
              (SELECT COUNT(*) FROM noticia_etiquetas x WHERE x.noticia_id = e.noticia_id) AS ntags
       FROM noticia_etiquetas e JOIN noticias n ON n.id = e.noticia_id AND ${PUB} LEFT JOIN temas t ON t.slug = e.slug`,
    ).bind(ahora()),
    // Lecturas por noticia: últimas 24 h y 7 días anteriores
    db.prepare(
      `SELECT noticia_id AS id,
              SUM(CASE WHEN hora >= ?1 THEN vistas + 3 * lecturas + 6 * compartidos ELSE 0 END) AS a,
              SUM(CASE WHEN hora < ?1 THEN vistas + 3 * lecturas + 6 * compartidos ELSE 0 END) AS b
       FROM actividad WHERE hora >= ?2 GROUP BY noticia_id`,
    ).bind(t24.slice(0, 13), t8d.slice(0, 13)),
    // Publicaciones recientes
    db.prepare(
      `SELECT n.id, n.fecha, n.destacado, n.urgente FROM noticias n WHERE ${PUB} AND n.fecha >= ?`,
    ).bind(ahora(), t8d),
    // Búsquedas (agregadas por día)
    db.prepare(`SELECT q, dia, n FROM busquedas WHERE dia >= ?`).bind(d8),
    db.prepare(`SELECT alias, slug FROM tema_alias`),
  ]);

  type Acc = { slug: string; nombre: string; a: number; b: number; n24: number; ids: Set<number>; secs: Map<string, number> };
  const temas = new Map<string, Acc>();
  const porNoticia = new Map<number, { slug: string; peso: number }[]>();
  for (const r of etq.results as { id: number; slug: string; nombre: string; ntags: number; seccion: string }[]) {
    const x = temas.get(r.slug) ?? { slug: r.slug, nombre: r.nombre, a: 0, b: 0, n24: 0, ids: new Set<number>(), secs: new Map<string, number>() };
    x.ids.add(r.id);
    x.secs.set(r.seccion, (x.secs.get(r.seccion) ?? 0) + 1);
    temas.set(r.slug, x);
    porNoticia.set(r.id, [...(porNoticia.get(r.id) ?? []), { slug: r.slug, peso: 1 / Math.sqrt(Math.max(1, r.ntags)) }]);
  }
  // 1) Lecturas
  for (const r of act.results as { id: number; a: number; b: number }[]) {
    for (const { slug, peso } of porNoticia.get(r.id) ?? []) {
      const x = temas.get(slug)!;
      x.a += r.a * peso;
      x.b += r.b * peso;
    }
  }
  // 2) Publicaciones
  for (const r of pubs.results as { id: number; fecha: string; destacado: number; urgente: number }[]) {
    const v = 5 * (r.destacado || r.urgente ? 1.5 : 1);
    const reciente = r.fecha >= t24;
    for (const { slug } of porNoticia.get(r.id) ?? []) {
      const x = temas.get(slug)!;
      if (reciente) (x.a += v), x.n24++;
      else x.b += v;
    }
  }
  // 3) Búsquedas que nombran el tema (o uno de sus alias)
  const claves = new Map<string, string>();
  for (const t of temas.keys()) claves.set(t, t);
  for (const r of alias.results as { alias: string; slug: string }[]) if (temas.has(r.slug)) claves.set(r.alias, r.slug);
  for (const r of busq.results as { q: string; dia: string; n: number }[]) {
    const q = `-${temaSlug(r.q)}-`;
    const vistos = new Set<string>();
    for (const [clave, slug] of claves) {
      if (clave.length < 3 || vistos.has(slug) || !q.includes(`-${clave}-`)) continue;
      vistos.add(slug);
      const x = temas.get(slug)!;
      // El día de hoy y el de ayer cuentan como «ahora» (las búsquedas se guardan por día)
      if (r.dia >= d24) x.a += 4 * r.n;
      else x.b += 4 * r.n;
    }
  }

  const secciones = new Set<string>(SECTION_IDS);
  const calc = [...temas.values()]
    .filter((x) => !secciones.has(x.slug) && x.a + x.b > 0)
    .map((x) => {
      const normal = x.b / 7;
      const z = (x.a - normal) / Math.sqrt(normal + 1);
      return { ...x, normal, z, p: Math.max(z, 0) * Math.log2(2 + x.a) };
    })
    // Primero lo que se acelera; con poco tráfico, lo más activo ahora y luego en la semana
    .sort((a, b) => b.p - a.p || b.a - a.a || b.b - a.b);

  // Sin duplicados: temas que comparten casi todas sus noticias
  const elegidos: (typeof calc)[number][] = [];
  for (const c of calc) {
    const dup = elegidos.some((e) => {
      let comun = 0;
      for (const id of c.ids) if (e.ids.has(id)) comun++;
      return comun / Math.min(c.ids.size, e.ids.size) >= 0.8 && Math.min(c.ids.size, e.ids.size) >= 2;
    });
    if (!dup) elegidos.push(c);
    if (elegidos.length >= 30) break;
  }
  const datos: Tendencia[] = elegidos.map((x) => ({
    slug: x.slug,
    nombre: x.nombre,
    p: Math.round(x.p * 100) / 100,
    ahora: Math.round(x.a * 10) / 10,
    normal: Math.round(x.normal * 10) / 10,
    z: Math.round(x.z * 100) / 100,
    noticias24: x.n24,
    enAlza: x.z >= 2 && x.a >= 15,
    seccion: [...x.secs.entries()].sort((a, b) => b[1] - a[1])[0][0] as SectionId,
    noticias: x.ids.size,
  }));
  memoTend = { t: ahoraMs, datos };
  return datos.slice(0, limit);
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

/** Lo más buscado en las últimas 24 h (solo búsquedas con resultados) */
export async function masBuscado(db: D1Database, limit = 6) {
  const desde = new Date(Date.now() - 24 * 3600_000).toISOString().slice(0, 10);
  const { results } = await db
    .prepare(`SELECT q, SUM(n) AS n FROM busquedas WHERE dia >= ? AND resultados > 0 GROUP BY q HAVING SUM(n) >= 2 ORDER BY n DESC LIMIT ?`)
    .bind(desde, limit)
    .all<{ q: string; n: number }>()
    .catch(() => ({ results: [] as { q: string; n: number }[] }));
  return results;
}
