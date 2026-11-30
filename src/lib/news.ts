import { SITE, type SectionId } from '../config/site';

/* =========================================================
   Tipos
   ========================================================= */

export type Tipo = 'noticia' | 'analisis' | 'opinion' | 'reportaje' | 'entrevista' | 'explicador' | 'en-vivo';
export type Estado = 'publicado' | 'borrador' | 'eliminado';

export interface Fuente {
  nombre: string;
  url?: string;
}

export interface Noticia {
  /** slug (parte final de la URL) */
  id: string;
  /** id numérico en la base de datos */
  nid: number;
  /** Markdown original (solo en consultas de detalle) */
  body: string;
  /** HTML renderizado (solo en consultas de detalle) */
  html: string;
  data: {
    titulo: string;
    entradilla: string;
    antetitulo?: string;
    fecha: Date;
    actualizado?: Date;
    seccion: SectionId;
    autor: string;
    lugar?: string;
    imagen?: string;
    imagenAlt?: string;
    imagenCredito?: string;
    etiquetas: string[];
    tipo: Tipo;
    destacado: boolean;
    urgente: boolean;
    tendencia: boolean;
    fuentes: Fuente[];
    asistidoPorIA: boolean;
    ejemplo: boolean;
    estado: Estado;
    palabras: number;
    creadoPor?: string;
    modificadoPor?: string;
  };
}

export interface Autor {
  id: string;
  nombre: string;
  cargo: string;
  bio: string;
  avatar?: string | null;
  x?: string | null;
  email?: string | null;
}

export interface Indicadores {
  ejemplo?: boolean;
  actualizado: string;
  fuente: string;
  tasas: { moneda: string; nombre: string; valor: number; cambio: number }[];
}

type Row = Record<string, unknown>;

/* =========================================================
   Acceso a la base de datos
   ========================================================= */

export function getDB(locals: App.Locals): D1Database {
  const db = locals.runtime?.env?.DB;
  if (!db) throw new Error('No hay base de datos D1 (binding "DB"). Revisa wrangler.jsonc.');
  return db;
}

const LIST_COLS = `n.id, n.slug, n.titulo, n.entradilla, n.antetitulo, n.fecha, n.actualizado, n.seccion, n.autor,
  n.lugar, n.imagen, n.imagen_alt, n.imagen_credito, n.etiquetas, n.tipo, n.destacado, n.urgente, n.tendencia,
  n.fuentes, n.asistido_ia, n.ejemplo, n.estado, n.palabras, n.creado_por, n.modificado_por`;
const FULL_COLS = `${LIST_COLS}, n.cuerpo_md, n.cuerpo_html`;

const parseJSON = <T>(v: unknown, fallback: T): T => {
  try {
    return typeof v === 'string' ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const opt = (v: unknown) => (v === null || v === undefined || v === '' ? undefined : String(v));

export function rowToNoticia(r: Row): Noticia {
  return {
    id: String(r.slug),
    nid: Number(r.id),
    body: String(r.cuerpo_md ?? ''),
    html: String(r.cuerpo_html ?? ''),
    data: {
      titulo: String(r.titulo),
      entradilla: String(r.entradilla),
      antetitulo: opt(r.antetitulo),
      fecha: new Date(String(r.fecha)),
      actualizado: r.actualizado ? new Date(String(r.actualizado)) : undefined,
      seccion: String(r.seccion) as SectionId,
      autor: String(r.autor),
      lugar: opt(r.lugar),
      imagen: opt(r.imagen),
      imagenAlt: opt(r.imagen_alt),
      imagenCredito: opt(r.imagen_credito),
      etiquetas: parseJSON<string[]>(r.etiquetas, []),
      tipo: String(r.tipo) as Tipo,
      destacado: !!r.destacado,
      urgente: !!r.urgente,
      tendencia: !!r.tendencia,
      fuentes: parseJSON<Fuente[]>(r.fuentes, []),
      asistidoPorIA: !!r.asistido_ia,
      ejemplo: !!r.ejemplo,
      estado: String(r.estado) as Estado,
      palabras: Number(r.palabras ?? 0),
      creadoPor: opt(r.creado_por),
      modificadoPor: opt(r.modificado_por),
    },
  };
}

/* =========================================================
   Consultas públicas (solo noticias publicadas y con fecha ya cumplida)
   ========================================================= */

export interface Filtro {
  seccion?: SectionId;
  autor?: string;
  etiqueta?: string; // slug
  tipos?: Tipo[];
  destacado?: boolean;
  urgente?: boolean;
  tendencia?: boolean;
  mes?: string; // YYYY-MM
  excluir?: number[];
}

function where(f: Filtro = {}) {
  const parts = [`n.estado = 'publicado'`, `n.fecha <= ?`];
  const args: unknown[] = [new Date().toISOString()];
  let join = '';
  if (f.seccion) (parts.push('n.seccion = ?'), args.push(f.seccion));
  if (f.autor) (parts.push('n.autor = ?'), args.push(f.autor));
  if (f.destacado) parts.push('n.destacado = 1');
  if (f.urgente) parts.push('n.urgente = 1');
  if (f.tendencia) parts.push('n.tendencia = 1');
  if (f.tipos?.length) (parts.push(`n.tipo IN (${f.tipos.map(() => '?').join(',')})`), args.push(...f.tipos));
  if (f.mes) (parts.push('substr(n.fecha, 1, 7) = ?'), args.push(f.mes));
  if (f.excluir?.length) (parts.push(`n.id NOT IN (${f.excluir.map(() => '?').join(',')})`), args.push(...f.excluir));
  if (f.etiqueta) {
    join = 'JOIN noticia_etiquetas e ON e.noticia_id = n.id';
    parts.push('e.slug = ?');
    args.push(f.etiqueta);
  }
  return { sql: `FROM noticias n ${join} WHERE ${parts.join(' AND ')}`, args };
}

export function listStmt(db: D1Database, f: Filtro = {}, limit = 20, offset = 0) {
  const w = where(f);
  return db.prepare(`SELECT ${LIST_COLS} ${w.sql} ORDER BY n.fecha DESC LIMIT ? OFFSET ?`).bind(...w.args, limit, offset);
}

export async function listNoticias(db: D1Database, f: Filtro = {}, limit = 20, offset = 0): Promise<Noticia[]> {
  const { results } = await listStmt(db, f, limit, offset).all<Row>();
  return results.map(rowToNoticia);
}

export async function countNoticias(db: D1Database, f: Filtro = {}): Promise<number> {
  const w = where(f);
  const r = await db.prepare(`SELECT COUNT(*) AS c ${w.sql}`).bind(...w.args).first<{ c: number }>();
  return r?.c ?? 0;
}

/** Página de resultados + datos de paginación */
export async function paginate(db: D1Database, f: Filtro, page: number, pageSize: number) {
  const current = Math.max(1, page);
  const [items, total] = await Promise.all([
    listNoticias(db, f, pageSize, (current - 1) * pageSize),
    countNoticias(db, f),
  ]);
  const last = Math.max(1, Math.ceil(total / pageSize));
  return { items, total, current, last };
}

/** Noticia por slug. `incluirNoPublicadas` para el panel/API. */
export async function getNoticia(db: D1Database, slug: string, incluirNoPublicadas = false): Promise<Noticia | null> {
  const r = await db.prepare(`SELECT ${FULL_COLS} FROM noticias n WHERE n.slug = ?`).bind(slug).first<Row>();
  if (!r) return null;
  const n = rowToNoticia(r);
  if (!incluirNoPublicadas && (n.data.estado !== 'publicado' || n.data.fecha.getTime() > Date.now())) {
    // las eliminadas se devuelven para poder responder 410
    return n.data.estado === 'eliminado' ? n : null;
  }
  return n;
}

export async function getRelacionadas(db: D1Database, n: Noticia, limit = 3): Promise<Noticia[]> {
  const now = new Date().toISOString();
  const slugs = n.data.etiquetas.map(tagSlug).filter(Boolean);
  let rel: Noticia[] = [];
  if (slugs.length) {
    const { results } = await db
      .prepare(
        `SELECT ${LIST_COLS}, COUNT(*) AS score FROM noticias n JOIN noticia_etiquetas e ON e.noticia_id = n.id
         WHERE n.estado = 'publicado' AND n.fecha <= ? AND n.id != ? AND e.slug IN (${slugs.map(() => '?').join(',')})
         GROUP BY n.id ORDER BY score DESC, n.fecha DESC LIMIT ?`,
      )
      .bind(now, n.nid, ...slugs, limit)
      .all<Row>();
    rel = results.map(rowToNoticia);
  }
  if (rel.length < limit) {
    const more = await listNoticias(db, { seccion: n.data.seccion, excluir: [n.nid, ...rel.map((r) => r.nid)] }, limit - rel.length);
    rel.push(...more);
  }
  return rel;
}

/** Lo más leído: visitas reales de los últimos 3 días; se completa con `tendencia` y lo último. */
export async function getMasLeidas(db: D1Database, limit = 5, excluir: number[] = []): Promise<Noticia[]> {
  const desde = new Date(Date.now() - 3 * 86400_000).toISOString().slice(0, 10);
  const now = new Date().toISOString();
  const { results } = await db
    .prepare(
      `SELECT ${LIST_COLS}, SUM(v.n) AS total FROM vistas v JOIN noticias n ON n.id = v.noticia_id
       WHERE v.dia >= ? AND n.estado = 'publicado' AND n.fecha <= ?
       GROUP BY n.id HAVING total >= 5 ORDER BY total DESC LIMIT ?`,
    )
    .bind(desde, now, limit + excluir.length)
    .all<Row>();
  let out = results.map(rowToNoticia).filter((n) => !excluir.includes(n.nid));
  if (out.length < limit) {
    const ids = [...excluir, ...out.map((n) => n.nid)];
    out.push(...(await listNoticias(db, { tendencia: true, excluir: ids }, limit - out.length)));
  }
  if (out.length < limit) {
    const ids = [...excluir, ...out.map((n) => n.nid)];
    out.push(...(await listNoticias(db, { excluir: ids }, limit - out.length)));
  }
  return out.slice(0, limit);
}

export async function getUltimaHora(db: D1Database, limit = 8): Promise<Noticia[]> {
  const urg = await listNoticias(db, { urgente: true }, limit);
  return urg.length ? urg : listNoticias(db, {}, limit);
}

/** Búsqueda de texto completo (FTS5) */
export async function buscar(db: D1Database, q: string, limit = 40): Promise<Noticia[]> {
  const terms = q
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1)
    .slice(0, 8);
  if (!terms.length) return [];
  const match = terms.map((t) => `"${t}"*`).join(' ');
  const { results } = await db
    .prepare(
      `SELECT ${LIST_COLS} FROM noticias_fts f JOIN noticias n ON n.id = f.rowid
       WHERE noticias_fts MATCH ? AND n.estado = 'publicado' AND n.fecha <= ?
       ORDER BY bm25(noticias_fts, 6.0, 3.0, 1.0, 4.0), n.fecha DESC LIMIT ?`,
    )
    .bind(match, new Date().toISOString(), limit)
    .all<Row>();
  return results.map(rowToNoticia);
}

/** Meses con noticias (para /archivo) */
export async function getArchivo(db: D1Database): Promise<{ mes: string; n: number }[]> {
  const { results } = await db
    .prepare(
      `SELECT substr(fecha, 1, 7) AS mes, COUNT(*) AS n FROM noticias
       WHERE estado = 'publicado' AND fecha <= ? GROUP BY mes ORDER BY mes DESC`,
    )
    .bind(new Date().toISOString())
    .all<{ mes: string; n: number }>();
  return results;
}

export async function getEtiquetaNombre(db: D1Database, slug: string): Promise<string | null> {
  const r = await db.prepare('SELECT nombre FROM noticia_etiquetas WHERE slug = ? LIMIT 1').bind(slug).first<{ nombre: string }>();
  return r?.nombre ?? null;
}

export async function getAutor(db: D1Database, id: string): Promise<Autor | null> {
  return db.prepare('SELECT * FROM autores WHERE id = ?').bind(id).first<Autor>();
}

export async function listAutores(db: D1Database): Promise<Autor[]> {
  const { results } = await db.prepare('SELECT * FROM autores ORDER BY nombre').all<Autor>();
  return results;
}

export async function getIndicadores(db: D1Database): Promise<Indicadores | null> {
  const r = await db.prepare(`SELECT valor FROM ajustes WHERE clave = 'indicadores'`).first<{ valor: string }>();
  return r ? parseJSON<Indicadores | null>(r.valor, null) : null;
}

export async function getRedireccion(db: D1Database, path: string): Promise<string | null> {
  const r = await db.prepare('SELECT hacia FROM redirecciones WHERE desde = ?').bind(path).first<{ hacia: string }>();
  return r?.hacia ?? null;
}

/* =========================================================
   Utilidades
   ========================================================= */

export function articleUrl(n: Noticia) {
  return `/${n.data.seccion}/${n.id}`;
}

export function slugify(s: string, maxWords = 10) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .split('-')
    .slice(0, maxWords)
    .join('-');
}

export const tagSlug = (tag: string) => slugify(tag, 20);

export function readingTime(n: Noticia) {
  return Math.max(1, Math.round(n.data.palabras / 220));
}

export function pageParam(url: URL) {
  const p = parseInt(url.searchParams.get('pagina') ?? '1', 10);
  return Number.isFinite(p) && p > 0 ? p : 1;
}

export function pageUrl(url: URL, page: number) {
  const u = new URL(url);
  if (page <= 1) u.searchParams.delete('pagina');
  else u.searchParams.set('pagina', String(page));
  return u.pathname + u.search;
}

const dateFmt = new Intl.DateTimeFormat('es-ES', { timeZone: SITE.timeZone, day: 'numeric', month: 'long', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('es-ES', {
  timeZone: SITE.timeZone,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const timeFmt = new Intl.DateTimeFormat('es-ES', { timeZone: SITE.timeZone, hour: '2-digit', minute: '2-digit' });
const shortFmt = new Intl.DateTimeFormat('es-ES', { timeZone: SITE.timeZone, day: 'numeric', month: 'short' });
const monthFmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', month: 'long', year: 'numeric' });

export const formatDate = (d: Date) => dateFmt.format(d);
export const formatDateTime = (d: Date) => dateTimeFmt.format(d).replace(',', ' ·');
export const formatTime = (d: Date) => timeFmt.format(d);
export const formatShort = (d: Date) => shortFmt.format(d).replace('.', '');
/** "27 nov · 18:30" (fechas compactas en tarjetas) */
export const formatDayTime = (d: Date) => `${formatShort(d)} · ${formatTime(d)}`;
export const formatMonth = (ym: string) => {
  const s = monthFmt.format(new Date(`${ym}-15T12:00:00Z`));
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export const TIPO_LABEL: Record<string, string> = {
  noticia: 'Noticia',
  analisis: 'Análisis',
  opinion: 'Opinión',
  reportaje: 'Reportaje',
  entrevista: 'Entrevista',
  explicador: 'Explicador',
  'en-vivo': 'En vivo',
};

/* =========================================================
   Consultas internas (panel y API): incluyen borradores y programadas
   ========================================================= */

export interface FiltroAdmin {
  estado?: Estado | 'todas';
  seccion?: string;
  q?: string;
}

export async function listAdmin(db: D1Database, f: FiltroAdmin, limit = 50, offset = 0) {
  const parts: string[] = [];
  const args: unknown[] = [];
  if (!f.estado) parts.push(`n.estado != 'eliminado'`);
  else if (f.estado !== 'todas') (parts.push('n.estado = ?'), args.push(f.estado));
  if (f.seccion) (parts.push('n.seccion = ?'), args.push(f.seccion));
  if (f.q) (parts.push('(n.titulo LIKE ? OR n.slug LIKE ?)'), args.push(`%${f.q}%`, `%${f.q}%`));
  const w = parts.length ? `WHERE ${parts.join(' AND ')}` : '';
  const [rows, count] = await db.batch<Record<string, unknown>>([
    db.prepare(`SELECT ${LIST_COLS} FROM noticias n ${w} ORDER BY n.fecha DESC LIMIT ? OFFSET ?`).bind(...args, limit, offset),
    db.prepare(`SELECT COUNT(*) AS c FROM noticias n ${w}`).bind(...args),
  ]);
  return { items: rows.results.map(rowToNoticia), total: Number(count.results[0]?.c ?? 0) };
}

/** Representación JSON pública de una noticia (API) */
export function toJSON(n: Noticia, site?: URL, conCuerpo = false) {
  const d = n.data;
  return {
    id: n.nid,
    slug: n.id,
    url: site ? new URL(articleUrl(n), site).toString() : articleUrl(n),
    titulo: d.titulo,
    entradilla: d.entradilla,
    antetitulo: d.antetitulo ?? null,
    fecha: d.fecha.toISOString(),
    actualizado: d.actualizado?.toISOString() ?? null,
    seccion: d.seccion,
    autor: d.autor,
    lugar: d.lugar ?? null,
    imagen: d.imagen ?? null,
    imagenAlt: d.imagenAlt ?? null,
    imagenCredito: d.imagenCredito ?? null,
    etiquetas: d.etiquetas,
    tipo: d.tipo,
    destacado: d.destacado,
    urgente: d.urgente,
    tendencia: d.tendencia,
    fuentes: d.fuentes,
    asistidoPorIA: d.asistidoPorIA,
    ejemplo: d.ejemplo,
    estado: d.estado,
    programada: d.estado === 'publicado' && d.fecha.getTime() > Date.now(),
    palabras: d.palabras,
    creadoPor: d.creadoPor ?? null,
    modificadoPor: d.modificadoPor ?? null,
    ...(conCuerpo ? { cuerpo: n.body } : {}),
  };
}
