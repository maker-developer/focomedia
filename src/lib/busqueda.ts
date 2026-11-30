/**
 * Buscador de Al Blanco News
 * ------------------------------------------------------------------
 * - Sin tildes ni mayúsculas: «Díaz-Canel» = «diaz canel».
 * - "frase exacta" entre comillas, -palabra para excluir, #tema para ir al tema.
 * - Sinónimos y alias de temas: «EEUU» también busca «Estados Unidos».
 * - Filtros: sección, formato, fecha. Orden: relevancia o recientes.
 * - Fragmentos con las palabras resaltadas y «¿Quisiste decir…?».
 */
import { rowToNoticia, type Noticia } from './news';
import { contexto } from './algoritmo';
import { temaSlug } from './temas';
import { SECTION_IDS, type SectionId } from '../config/site';

export const POR_PAGINA = 20;
const MAX = 300;

/** Sinónimos frecuentes en la cobertura de Cuba (además de los alias de temas) */
const SINONIMOS: Record<string, string[]> = {
  eeuu: ['estados unidos'],
  'ee uu': ['estados unidos'],
  usa: ['estados unidos'],
  eua: ['estados unidos'],
  'estados unidos': ['eeuu'],
  une: ['union electrica'],
  apagon: ['apagones', 'corte electrico'],
  apagones: ['apagon', 'cortes electricos'],
  luz: ['electricidad', 'apagones'],
  dolar: ['usd'],
  usd: ['dolar'],
  mlc: ['moneda libremente convertible'],
  trump: ['donald trump'],
  canel: ['diaz canel'],
  remesa: ['remesas'],
  emigracion: ['migracion'],
  migrantes: ['migracion', 'inmigrantes'],
  beisbol: ['pelota', 'mlb'],
  pelota: ['beisbol'],
  guagua: ['transporte'],
  mipyme: ['mipymes'],
  mipymes: ['mipyme'],
};

export type Desde = '24h' | '7d' | '30d' | '1a' | '';
export interface Filtros {
  q: string;
  seccion?: SectionId;
  tipo?: string;
  desde?: Desde;
  orden?: 'relevancia' | 'recientes';
  pagina?: number;
}

const normal = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}\s"#-]/gu, ' ');

interface Consulta {
  terminos: string[]; // palabras (prefijo)
  frases: string[]; // "frase exacta"
  excluir: string[];
  tema?: string; // #tema
}

export function analizar(q: string): Consulta {
  const c: Consulta = { terminos: [], frases: [], excluir: [] };
  let s = normal(q.slice(0, 160));
  s = s.replace(/"([^"]{2,80})"/g, (_m, f: string) => {
    const t = f.replace(/[#"-]/g, ' ').trim().replace(/\s+/g, ' ');
    if (t) c.frases.push(t);
    return ' ';
  });
  for (const raw of s.replace(/"/g, ' ').split(/\s+/)) {
    if (!raw) continue;
    if (raw.startsWith('#') && raw.length > 2) {
      c.tema ??= raw.slice(1);
      c.terminos.push(raw.slice(1).replace(/-/g, ' '));
      continue;
    }
    if (raw.startsWith('-') && raw.length > 2) {
      c.excluir.push(raw.slice(1).replace(/[#-]/g, ''));
      continue;
    }
    const w = raw.replace(/[#-]/g, ' ').trim();
    for (const p of w.split(/\s+/)) if (p.length > 1 || /\d/.test(p)) c.terminos.push(p);
  }
  c.terminos = [...new Set(c.terminos)].slice(0, 8);
  return c;
}

const fts = (t: string) => `"${t.replace(/"/g, '')}"`;

/** Construye la expresión FTS5; `modo` = 'y' (todas) u 'o' (alguna) */
function expresion(c: Consulta, alias: Map<string, string[]>, modo: 'y' | 'o') {
  const grupos: string[] = [];
  const unidos = c.terminos.join(' ');
  const usadas = new Set<string>();
  // Sinónimos de varias palabras («estados unidos») como bloque
  for (const [clave, sins] of [...Object.entries(SINONIMOS), ...alias.entries()]) {
    if (clave.includes(' ') && ` ${unidos} `.includes(` ${clave} `)) {
      grupos.push(`(${[clave, ...sins].map(fts).join(' OR ')})`);
      clave.split(' ').forEach((w) => usadas.add(w));
    }
  }
  for (const t of c.terminos) {
    if (usadas.has(t)) continue;
    const sins = [...(SINONIMOS[t] ?? []), ...(alias.get(t) ?? [])];
    const base = t.length >= 3 ? `${fts(t)}*` : fts(t);
    grupos.push(sins.length ? `(${[base, ...sins.map(fts)].join(' OR ')})` : base);
  }
  for (const f of c.frases) grupos.push(fts(f));
  if (!grupos.length) return '';
  let expr = grupos.join(modo === 'y' ? ' AND ' : ' OR ');
  if (c.excluir.length) expr = `(${expr}) NOT (${c.excluir.map((x) => `${fts(x)}*`).join(' OR ')})`;
  return expr;
}

/** Alias de temas para las palabras buscadas («trump» → «donald trump») */
async function aliasDe(db: D1Database, c: Consulta) {
  const claves = [...new Set([...c.terminos, ...c.terminos.slice(0, -1).map((t, i) => `${t}-${c.terminos[i + 1]}`)].map(temaSlug).filter(Boolean))];
  const map = new Map<string, string[]>();
  if (!claves.length) return map;
  const ph = claves.map(() => '?').join(',');
  const { results } = await db
    .prepare(
      `SELECT a.alias AS clave, t.nombre FROM tema_alias a JOIN temas t ON t.slug = a.slug WHERE a.alias IN (${ph})
       UNION ALL SELECT t.slug AS clave, a.alias AS nombre FROM temas t JOIN tema_alias a ON a.slug = t.slug WHERE t.slug IN (${ph})`,
    )
    .bind(...claves, ...claves)
    .all<{ clave: string; nombre: string }>()
    .catch(() => ({ results: [] as { clave: string; nombre: string }[] }));
  for (const r of results) {
    const k = r.clave.replace(/-/g, ' ');
    const v = normal(r.nombre).replace(/-/g, ' ').trim();
    if (v && v !== k) map.set(k, [...(map.get(k) ?? []), v]);
  }
  return map;
}

const DESDE_MS: Record<string, number> = { '24h': 86400_000, '7d': 7 * 86400_000, '30d': 30 * 86400_000, '1a': 365 * 86400_000 };

export interface Resultado {
  noticia: Noticia;
  /** Título y fragmento con <mark> (HTML ya escapado) */
  tituloHtml: string;
  fragmentoHtml: string;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Limpia Markdown del fragmento y convierte las marcas en <mark> */
const marcar = (s: string) =>
  esc(
    s
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`>#|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  )
    .replace(/\u0001/g, '<mark>')
    .replace(/\u0002/g, '</mark>');

const COLS = `n.id, n.slug, n.titulo, n.entradilla, n.antetitulo, n.fecha, n.actualizado, n.seccion, n.autor,
  n.lugar, n.imagen, n.imagen_alt, n.imagen_credito, n.etiquetas, n.tipo, n.destacado, n.urgente, n.tendencia,
  n.fuentes, n.asistido_ia, n.ejemplo, n.estado, n.palabras, n.creado_por, n.modificado_por`;

export interface Respuesta {
  resultados: Resultado[];
  total: number;
  pagina: number;
  paginas: number;
  parcial: boolean; // se relajó a «alguna palabra»
  consulta: Consulta;
  porSeccion: { seccion: SectionId; c: number }[];
}

export async function buscarAvanzado(db: D1Database, f: Filtros): Promise<Respuesta> {
  const c = analizar(f.q);
  const pagina = Math.max(1, f.pagina ?? 1);
  const vacio: Respuesta = { resultados: [], total: 0, pagina, paginas: 0, parcial: false, consulta: c, porSeccion: [] };
  const alias = await aliasDe(db, c);

  const filtros: string[] = [`n.estado = 'publicado'`, `n.fecha <= ?`];
  const args: unknown[] = [new Date().toISOString()];
  if (f.seccion && SECTION_IDS.includes(f.seccion)) (filtros.push('n.seccion = ?'), args.push(f.seccion));
  if (f.tipo) (filtros.push('n.tipo = ?'), args.push(f.tipo));
  if (f.desde && DESDE_MS[f.desde]) (filtros.push('n.fecha >= ?'), args.push(new Date(Date.now() - DESDE_MS[f.desde]).toISOString()));

  const correr = async (expr: string) => {
    const where = `noticias_fts MATCH ? AND ${filtros.join(' AND ')}`;
    const [filas, secciones] = await db.batch<Record<string, unknown>>([
      db
        .prepare(
          `SELECT ${COLS}, bm25(noticias_fts, 8.0, 3.0, 1.0, 5.0) AS rel,
             highlight(noticias_fts, 0, char(1), char(2)) AS h_titulo,
             snippet(noticias_fts, 2, char(1), char(2), '…', 22) AS h_cuerpo,
             snippet(noticias_fts, 1, char(1), char(2), '…', 30) AS h_entradilla
           FROM noticias_fts f JOIN noticias n ON n.id = f.rowid WHERE ${where} ORDER BY rel LIMIT ${MAX}`,
        )
        .bind(expr, ...args),
      db
        .prepare(`SELECT n.seccion, COUNT(*) AS c FROM noticias_fts f JOIN noticias n ON n.id = f.rowid WHERE noticias_fts MATCH ? AND n.estado = 'publicado' AND n.fecha <= ? GROUP BY n.seccion ORDER BY c DESC`)
        .bind(expr, args[0]),
    ]);
    return { filas: filas.results, secciones: secciones.results as { seccion: SectionId; c: number }[] };
  };

  const exprY = expresion(c, alias, 'y');
  if (!exprY) return vacio;
  let parcial = false;
  let r = await correr(exprY).catch(() => ({ filas: [] as Record<string, unknown>[], secciones: [] as { seccion: SectionId; c: number }[] }));
  if (!r.filas.length && c.terminos.length + c.frases.length > 1) {
    const exprO = expresion(c, alias, 'o');
    r = await correr(exprO).catch(() => r);
    parcial = r.filas.length > 0;
  }

  // Orden: relevancia (matizada por actualidad e interés real) o fecha
  const cx = await contexto(db);
  const puntuadas = r.filas.map((row) => {
    const n = rowToNoticia(row as never);
    const dias = (Date.now() - n.data.fecha.getTime()) / 86400_000;
    const s = cx.senales.get(n.nid);
    const v = -Number(row.rel) * (0.55 + 0.45 * Math.pow(0.5, dias / 45)) * (1 + 0.08 * Math.log2(1 + (s?.interes ?? 0)));
    return { row, n, v };
  });
  puntuadas.sort((a, b) => (f.orden === 'recientes' ? b.n.data.fecha.getTime() - a.n.data.fecha.getTime() : b.v - a.v));

  const total = puntuadas.length;
  const pag = puntuadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  return {
    resultados: pag.map(({ row, n }) => {
      const cuerpo = String(row.h_cuerpo ?? '');
      const entr = String(row.h_entradilla ?? '');
      // El fragmento del cuerpo solo si contiene coincidencias; si no, la entradilla
      const frag = cuerpo.includes('\u0001') ? cuerpo : entr || n.data.entradilla;
      return { noticia: n, tituloHtml: marcar(String(row.h_titulo ?? n.data.titulo)), fragmentoHtml: marcar(frag) };
    }),
    total,
    pagina,
    paginas: Math.ceil(total / POR_PAGINA),
    parcial,
    consulta: c,
    porSeccion: r.secciones,
  };
}

/* ======================= ¿Quisiste decir…? ======================= */

function distancia(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 99);
  return d[a.length][b.length];
}

/** Propone la consulta corregida usando el vocabulario real de las noticias */
export async function quisisteDecir(db: D1Database, q: string): Promise<string | null> {
  const c = analizar(q);
  if (!c.terminos.length) return null;
  let cambio = false;
  const corregidos: string[] = [];
  for (const t of c.terminos) {
    if (t.length < 4 || /\d/.test(t)) {
      corregidos.push(t);
      continue;
    }
    const existe = await db.prepare('SELECT doc FROM noticias_fts_vocab WHERE term = ?').bind(t).first<{ doc: number }>().catch(() => null);
    if (existe) {
      corregidos.push(t);
      continue;
    }
    const { results } = await db
      .prepare(`SELECT term, doc FROM noticias_fts_vocab WHERE length(term) BETWEEN ? AND ? AND (substr(term, 1, 1) = ? OR substr(term, 2, 1) = ?) ORDER BY doc DESC LIMIT 1500`)
      .bind(t.length - 2, t.length + 2, t[0], t[1])
      .all<{ term: string; doc: number }>()
      .catch(() => ({ results: [] as { term: string; doc: number }[] }));
    const max = t.length >= 7 ? 2 : 1;
    let mejor: { term: string; doc: number; d: number } | null = null;
    for (const r of results) {
      const d = distancia(t, r.term);
      if (d <= max && (!mejor || d < mejor.d || (d === mejor.d && r.doc > mejor.doc))) mejor = { ...r, d };
    }
    if (mejor) {
      corregidos.push(mejor.term);
      cambio = true;
    } else corregidos.push(t);
  }
  return cambio ? [...corregidos, ...c.frases.map((f) => `"${f}"`)].join(' ') : null;
}

/* ======================= Registro de búsquedas ======================= */

/** Guarda la búsqueda de forma agregada (sin datos de quien busca) */
export function anotarBusqueda(db: D1Database, q: string, resultados: number) {
  const k = normal(q).replace(/\s+/g, ' ').trim().slice(0, 80);
  if (k.length < 2) return Promise.resolve();
  const dia = new Date().toISOString().slice(0, 10);
  const stmts = [
    db.prepare(`INSERT INTO busquedas (dia, q, n, resultados) VALUES (?, ?, 1, ?) ON CONFLICT (dia, q) DO UPDATE SET n = n + 1, resultados = excluded.resultados`).bind(dia, k, resultados),
  ];
  if (Math.random() < 0.02) stmts.push(db.prepare(`DELETE FROM busquedas WHERE dia < ?`).bind(new Date(Date.now() - 90 * 86400_000).toISOString().slice(0, 10)));
  return db.batch(stmts).then(() => undefined).catch(() => undefined);
}

/* ======================= Sugerencias mientras se escribe ======================= */

export async function sugerencias(db: D1Database, q: string) {
  const c = analizar(q);
  if (!c.terminos.length) return { noticias: [] as { t: string; u: string; s: string }[] };
  const expr = c.terminos.map((t) => `titulo : ${fts(t)}*`).join(' AND ');
  const { results } = await db
    .prepare(
      `SELECT n.slug, n.titulo, n.seccion FROM noticias_fts f JOIN noticias n ON n.id = f.rowid
       WHERE noticias_fts MATCH ? AND n.estado = 'publicado' AND n.fecha <= ?
       ORDER BY bm25(noticias_fts, 8.0, 1.0, 1.0, 1.0) - (julianday(n.fecha) - julianday('now')) * 0.02 LIMIT 5`,
    )
    .bind(expr, new Date().toISOString())
    .all<{ slug: string; titulo: string; seccion: string }>()
    .catch(() => ({ results: [] as { slug: string; titulo: string; seccion: string }[] }));
  return { noticias: results.map((r) => ({ t: r.titulo, u: `/${r.seccion}/${r.slug}`, s: r.seccion })) };
}
