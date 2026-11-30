import { z } from 'astro/zod';
import { canonizar } from './temas';
import { SECTION_IDS } from '../config/site';
import { renderMarkdown, countWords } from './markdown';
import { getNoticia, slugify, tagSlug, type Noticia } from './news';
import { registrarStmt, ETIQUETA_CAMPO } from './registro';

/** Copia de los campos relevantes de una noticia (para el registro de auditoría) */
function instantanea(n: Noticia) {
  const d = n.data;
  return {
    slug: n.id,
    titulo: d.titulo,
    entradilla: d.entradilla,
    antetitulo: d.antetitulo ?? null,
    seccion: d.seccion,
    autor: d.autor,
    estado: d.estado,
    fecha: d.fecha.toISOString(),
    imagen: d.imagen ?? null,
    imagenCredito: d.imagenCredito ?? null,
    video: d.video ?? null,
    etiquetas: d.etiquetas,
    fuentes: d.fuentes,
    destacado: d.destacado,
    urgente: d.urgente,
    cuerpo: n.body,
  } as Record<string, unknown>;
}

/* =========================================================
   Validación de entrada (API y panel)
   ========================================================= */

const tipos = ['noticia', 'analisis', 'opinion', 'reportaje', 'entrevista', 'explicador', 'en-vivo', 'video', 'galeria', 'verificacion'] as const;
const fecha = z
  .string()
  .refine((s) => !Number.isNaN(Date.parse(s)), 'Fecha inválida: usa ISO 8601, p. ej. 2026-11-30T09:15:00-05:00');
const urlOrPath = z
  .string()
  .max(2000)
  .refine((s) => s === '' || /^https?:\/\//.test(s) || s.startsWith('/'), 'Debe ser una URL https:// o una ruta /…');

/** Campos de una noticia SIN valores por defecto (base para crear y para editar) */
const campos = {
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'El slug solo admite minúsculas, números y guiones')
    .max(120),
  titulo: z.string().trim().min(10).max(160),
  entradilla: z.string().trim().min(20).max(320),
  antetitulo: z.string().trim().max(40).nullable(),
  fecha: fecha,
  actualizado: fecha.nullable(),
  seccion: z.enum(SECTION_IDS),
  autor: z.string(),
  lugar: z.string().trim().max(80).nullable(),
  imagen: urlOrPath.nullable(),
  imagenAlt: z.string().max(300).nullable(),
  imagenCredito: z.string().max(200).nullable(),
  /** Video principal: archivo propio (/video/…) o enlace de YouTube, Facebook, X, Instagram, TikTok… */
  video: urlOrPath.nullable(),
  etiquetas: z.array(z.string().trim().min(2).max(40)).max(10),
  tipo: z.enum(tipos),
  destacado: z.boolean(),
  urgente: z.boolean(),
  tendencia: z.boolean(),
  fuentes: z.array(z.object({ nombre: z.string().min(2).max(200), url: z.string().url().optional() })).max(20),
  asistidoPorIA: z.boolean(),
  ejemplo: z.boolean(),
  estado: z.enum(['publicado', 'borrador']),
  cuerpo: z.string().min(50, 'El cuerpo debe tener al menos 50 caracteres').max(200_000),
};

/** Crear: obligatorios + valores por defecto */
export const NoticiaInput = z.object({
  ...campos,
  slug: campos.slug.optional(),
  antetitulo: campos.antetitulo.optional(),
  fecha: campos.fecha.optional(),
  actualizado: campos.actualizado.optional(),
  autor: campos.autor.default('redaccion'),
  lugar: campos.lugar.optional(),
  imagen: campos.imagen.optional(),
  imagenAlt: campos.imagenAlt.optional(),
  imagenCredito: campos.imagenCredito.optional(),
  video: campos.video.optional(),
  etiquetas: campos.etiquetas.default([]),
  tipo: campos.tipo.default('noticia'),
  destacado: campos.destacado.default(false),
  urgente: campos.urgente.default(false),
  tendencia: campos.tendencia.default(false),
  fuentes: campos.fuentes.default([]),
  asistidoPorIA: campos.asistidoPorIA.default(false),
  ejemplo: campos.ejemplo.default(false),
  estado: campos.estado.default('publicado'),
});
export type NoticiaInput = z.infer<typeof NoticiaInput>;

/** Para PATCH: todos los campos opcionales y sin valores por defecto */
/** Editar: todos opcionales y SIN valores por defecto (un campo ausente no se toca) */
export const NoticiaPatchSchema = z.object(campos).partial().extend({
  estado: z.enum(['publicado', 'borrador', 'eliminado']).optional(),
});
export type NoticiaPatchInput = z.infer<typeof NoticiaPatchSchema>;

export function formatZodError(err: z.ZodError) {
  return err.issues.map((i) => ({ campo: i.path.join('.') || '(raíz)', error: i.message }));
}

/* =========================================================
   Escritura
   ========================================================= */

const iso = (s?: string | null) => (s ? new Date(s).toISOString() : null);
const nowIso = () => new Date().toISOString();

async function slugLibre(db: D1Database, base: string, excluirId?: number) {
  let slug = base || 'noticia';
  for (let i = 2; i < 100; i++) {
    const r = await db
      .prepare('SELECT id FROM noticias WHERE slug = ?')
      .bind(slug)
      .first<{ id: number }>();
    if (!r || r.id === excluirId) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

function sideTables(
  db: D1Database,
  id: number,
  d: { titulo: string; entradilla: string; cuerpo: string; etiquetas: string[] },
  temas: { slug: string; nombre: string }[],
) {
  return [
    db.prepare('DELETE FROM noticia_etiquetas WHERE noticia_id = ?').bind(id),
    ...temas.flatMap(({ slug, nombre }) => [
      db.prepare('INSERT OR IGNORE INTO temas (slug, nombre) VALUES (?, ?)').bind(slug, nombre),
      db.prepare('INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) VALUES (?, ?, ?)').bind(id, slug, nombre),
    ]),
    db.prepare('DELETE FROM noticias_fts WHERE rowid = ?').bind(id),
    db
      .prepare('INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) VALUES (?, ?, ?, ?, ?)')
      .bind(id, d.titulo, d.entradilla, d.cuerpo, d.etiquetas.join(' ')),
  ];
}

async function autorExiste(db: D1Database, id: string) {
  return !!(await db.prepare('SELECT 1 AS x FROM autores WHERE id = ?').bind(id).first());
}

export class EditorError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export async function crearNoticia(db: D1Database, input: NoticiaInput, actor = 'panel'): Promise<Noticia> {
  if (!(await autorExiste(db, input.autor))) throw new EditorError(`El autor "${input.autor}" no existe`);
  const slug = await slugLibre(db, input.slug ?? slugify(input.titulo));
  // Etiquetas → temas canónicos (sin duplicados ni variantes)
  const temas = await canonizar(db, input.etiquetas);
  input = { ...input, etiquetas: temas.map((t) => t.nombre) };
  const html = renderMarkdown(input.cuerpo);
  const now = nowIso();
  const r = await db
    .prepare(
      `INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen,
        imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado,
        cuerpo_md, cuerpo_html, palabras, creado, modificado, creado_por, modificado_por, video)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    )
    .bind(
      slug,
      input.titulo,
      input.entradilla,
      input.antetitulo || null,
      iso(input.fecha) ?? now,
      iso(input.actualizado),
      input.seccion,
      input.autor,
      input.lugar || null,
      input.imagen || null,
      input.imagenAlt || null,
      input.imagenCredito || null,
      JSON.stringify(input.etiquetas),
      input.tipo,
      +input.destacado,
      +input.urgente,
      +input.tendencia,
      JSON.stringify(input.fuentes),
      +input.asistidoPorIA,
      +input.ejemplo,
      input.estado,
      input.cuerpo,
      html,
      countWords(input.cuerpo),
      now,
      now,
      actor,
      actor,
      input.video || null,
    )
    .first<{ id: number }>();
  if (!r) throw new EditorError('No se pudo guardar la noticia', 500);
  const creada = (await getNoticia(db, slug, true))!;
  await db.batch([
    ...sideTables(db, r.id, { ...input, cuerpo: input.cuerpo }, temas),
    registrarStmt(db, {
      entidad: 'noticia',
      entidad_id: r.id,
      accion: 'crear',
      actor,
      resumen: `Creada como ${input.estado}: «${input.titulo}»`,
      despues: instantanea(creada),
    }),
  ]);
  return creada;
}

export async function actualizarNoticia(db: D1Database, slugActual: string, patch: NoticiaPatchInput, actor = 'panel'): Promise<Noticia> {
  const prev = await getNoticia(db, slugActual, true);
  if (!prev) throw new EditorError('Noticia no encontrada', 404);
  const d = prev.data;
  if (patch.autor && !(await autorExiste(db, patch.autor))) throw new EditorError(`El autor "${patch.autor}" no existe`);

  const merged = {
    titulo: patch.titulo ?? d.titulo,
    entradilla: patch.entradilla ?? d.entradilla,
    antetitulo: patch.antetitulo === undefined ? d.antetitulo : patch.antetitulo,
    fecha: patch.fecha ? iso(patch.fecha)! : d.fecha.toISOString(),
    seccion: patch.seccion ?? d.seccion,
    autor: patch.autor ?? d.autor,
    lugar: patch.lugar === undefined ? d.lugar : patch.lugar,
    imagen: patch.imagen === undefined ? d.imagen : patch.imagen,
    imagenAlt: patch.imagenAlt === undefined ? d.imagenAlt : patch.imagenAlt,
    imagenCredito: patch.imagenCredito === undefined ? d.imagenCredito : patch.imagenCredito,
    video: patch.video === undefined ? d.video : patch.video,
    etiquetas: patch.etiquetas ?? d.etiquetas,
    tipo: patch.tipo ?? d.tipo,
    destacado: patch.destacado ?? d.destacado,
    urgente: patch.urgente ?? d.urgente,
    tendencia: patch.tendencia ?? d.tendencia,
    fuentes: patch.fuentes ?? d.fuentes,
    asistidoPorIA: patch.asistidoPorIA ?? d.asistidoPorIA,
    ejemplo: patch.ejemplo ?? d.ejemplo,
    estado: patch.estado ?? d.estado,
    cuerpo: patch.cuerpo ?? prev.body,
  };

  // Si cambia el contenido de una noticia ya publicada, se marca la fecha de actualización
  const contenidoCambia =
    merged.titulo !== d.titulo || merged.entradilla !== d.entradilla || merged.cuerpo !== prev.body;
  let actualizado: string | null = d.actualizado?.toISOString() ?? null;
  if (patch.actualizado !== undefined) actualizado = iso(patch.actualizado);
  else if (contenidoCambia && d.estado === 'publicado' && d.fecha.getTime() < Date.now() - 10 * 60_000) actualizado = nowIso();

  const temas = await canonizar(db, merged.etiquetas);
  merged.etiquetas = temas.map((t) => t.nombre);
  const slug = patch.slug && patch.slug !== prev.id ? await slugLibre(db, patch.slug, prev.nid) : prev.id;
  const html = merged.cuerpo === prev.body ? prev.html : renderMarkdown(merged.cuerpo);

  const stmts = [
    db
      .prepare(
        `UPDATE noticias SET slug=?, titulo=?, entradilla=?, antetitulo=?, fecha=?, actualizado=?, seccion=?, autor=?, lugar=?,
          imagen=?, imagen_alt=?, imagen_credito=?, etiquetas=?, tipo=?, destacado=?, urgente=?, tendencia=?, fuentes=?,
          asistido_ia=?, ejemplo=?, estado=?, cuerpo_md=?, cuerpo_html=?, palabras=?, modificado=?, modificado_por=?, video=? WHERE id=?`,
      )
      .bind(
        slug,
        merged.titulo,
        merged.entradilla,
        merged.antetitulo || null,
        merged.fecha,
        actualizado,
        merged.seccion,
        merged.autor,
        merged.lugar || null,
        merged.imagen || null,
        merged.imagenAlt || null,
        merged.imagenCredito || null,
        JSON.stringify(merged.etiquetas),
        merged.tipo,
        +merged.destacado,
        +merged.urgente,
        +merged.tendencia,
        JSON.stringify(merged.fuentes),
        +merged.asistidoPorIA,
        +merged.ejemplo,
        merged.estado,
        merged.cuerpo,
        html,
        countWords(merged.cuerpo),
        nowIso(),
        actor,
        merged.video || null,
        prev.nid,
      ),
    ...sideTables(db, prev.nid, merged, temas),
  ];

  // Si cambia la URL (slug o sección), la antigua redirige a la nueva
  const oldPath = `/${d.seccion}/${prev.id}`;
  const newPath = `/${merged.seccion}/${slug}`;
  if (oldPath !== newPath) {
    stmts.push(
      db.prepare('INSERT OR REPLACE INTO redirecciones (desde, hacia) VALUES (?, ?)').bind(oldPath, newPath),
      db.prepare('UPDATE redirecciones SET hacia = ? WHERE hacia = ?').bind(newPath, oldPath),
      db.prepare('DELETE FROM redirecciones WHERE desde = ?').bind(newPath),
    );
  }
  await db.batch(stmts);
  const nueva = (await getNoticia(db, slug, true))!;
  const a = instantanea(prev);
  const b = instantanea(nueva);
  const cambiados = Object.keys(b).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
  if (cambiados.length) {
    const accion =
      d.estado !== 'eliminado' && merged.estado === 'eliminado'
        ? 'retirar'
        : d.estado === 'eliminado' && merged.estado !== 'eliminado'
          ? 'restaurar'
          : d.estado !== 'publicado' && merged.estado === 'publicado'
            ? 'publicar'
            : 'editar';
    await registrarStmt(db, {
      entidad: 'noticia',
      entidad_id: prev.nid,
      accion,
      actor,
      resumen: `Cambios en: ${cambiados.map((k) => ETIQUETA_CAMPO[k] ?? k).join(', ')}`,
      antes: Object.fromEntries(cambiados.map((k) => [k, a[k]])),
      despues: Object.fromEntries(cambiados.map((k) => [k, b[k]])),
    })
      .run()
      .catch((e) => console.error('registro', e));
  }
  return nueva;
}

/**
 * Eliminar:
 *  - por defecto, borrado suave (estado "eliminado": la URL responde 410 y deja de aparecer en el sitio)
 *  - definitivo = true, la borra de la base de datos
 */
export async function eliminarNoticia(db: D1Database, slug: string, definitivo = false, actor = 'panel') {
  const prev = await getNoticia(db, slug, true);
  if (!prev) throw new EditorError('Noticia no encontrada', 404);
  if (definitivo) {
    await db.batch([
      registrarStmt(db, {
        entidad: 'noticia',
        entidad_id: prev.nid,
        accion: 'borrar',
        actor,
        resumen: `Borrada definitivamente: «${prev.data.titulo}» (se conserva una copia en este registro)`,
        antes: instantanea(prev),
      }),
      db.prepare('DELETE FROM noticias_fts WHERE rowid = ?').bind(prev.nid),
      db.prepare('DELETE FROM noticia_etiquetas WHERE noticia_id = ?').bind(prev.nid),
      db.prepare('DELETE FROM vistas WHERE noticia_id = ?').bind(prev.nid),
      db.prepare('DELETE FROM noticias WHERE id = ?').bind(prev.nid),
    ]);
  } else {
    await db.batch([
      db.prepare(`UPDATE noticias SET estado = 'eliminado', modificado = ?, modificado_por = ? WHERE id = ?`).bind(nowIso(), actor, prev.nid),
      registrarStmt(db, {
        entidad: 'noticia',
        entidad_id: prev.nid,
        accion: 'retirar',
        actor,
        resumen: `Retirada del sitio: «${prev.data.titulo}»`,
        antes: { estado: prev.data.estado },
        despues: { estado: 'eliminado' },
      }),
    ]);
  }
  return { slug, definitivo };
}

/**
 * Vuelve a normalizar los temas de todas las noticias (tras unir temas o crear alias)
 * y reconstruye el índice del buscador. Devuelve cuántas noticias se revisaron y cambiaron.
 */
export async function reindexarTemas(db: D1Database, actor = 'panel', soloTemas?: string[]) {
  const filtro = soloTemas?.length
    ? ` AND id IN (SELECT noticia_id FROM noticia_etiquetas WHERE slug IN (${soloTemas.map(() => '?').join(',')}))`
    : '';
  const { results } = await db
    .prepare(`SELECT id, titulo, entradilla, cuerpo_md, etiquetas FROM noticias WHERE estado != 'eliminado'${filtro}`)
    .bind(...(soloTemas ?? []))
    .all<{ id: number; titulo: string; entradilla: string; cuerpo_md: string; etiquetas: string }>();
  let cambiadas = 0;
  for (let i = 0; i < results.length; i += 20) {
    const stmts: D1PreparedStatement[] = [];
    for (const r of results.slice(i, i + 20)) {
      let antes: string[] = [];
      try {
        antes = JSON.parse(r.etiquetas);
      } catch {}
      const temas = await canonizar(db, antes);
      const despues = temas.map((t) => t.nombre);
      if (JSON.stringify(antes) !== JSON.stringify(despues)) {
        cambiadas++;
        stmts.push(db.prepare('UPDATE noticias SET etiquetas = ? WHERE id = ?').bind(JSON.stringify(despues), r.id));
      }
      stmts.push(...sideTables(db, r.id, { titulo: r.titulo, entradilla: r.entradilla, cuerpo: r.cuerpo_md, etiquetas: despues }, temas));
    }
    if (stmts.length) await db.batch(stmts);
  }
  // Temas que ya no usa ninguna noticia ni son destino de un alias
  await db.batch([
    db.prepare(`DELETE FROM temas WHERE slug NOT IN (SELECT slug FROM noticia_etiquetas) AND slug NOT IN (SELECT slug FROM tema_alias) AND descripcion IS NULL`),
    registrarStmt(db, { entidad: 'tema', entidad_id: 0, accion: 'reindexar', actor, resumen: `Temas normalizados en ${results.length} noticias (${cambiadas} con cambios)` }),
  ]);
  return { revisadas: results.length, cambiadas };
}

export const TemaSchema = z.object({
  nombre: z.string().trim().min(2).max(60).optional(),
  descripcion: z.string().trim().max(400).nullable().optional(),
  /** Otras formas de escribirlo. Si un alias es otro tema existente, ese tema se UNE a este. */
  alias: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
});
export type TemaInput = z.infer<typeof TemaSchema>;

/** Edita un tema: nombre visible, descripción y alias (uniendo temas duplicados) */
export async function guardarTema(db: D1Database, slug: string, t: TemaInput, actor = 'panel') {
  const prev = await db.prepare('SELECT slug, nombre, descripcion FROM temas WHERE slug = ?').bind(slug).first<{ slug: string; nombre: string; descripcion: string | null }>();
  if (!prev) throw new EditorError('Tema no encontrado', 404);
  const stmts: D1PreparedStatement[] = [];
  const unidos: string[] = [];
  if (t.nombre !== undefined || t.descripcion !== undefined) {
    stmts.push(db.prepare('UPDATE temas SET nombre = ?, descripcion = ? WHERE slug = ?').bind(t.nombre ?? prev.nombre, t.descripcion === undefined ? prev.descripcion : t.descripcion || null, slug));
  }
  if (t.alias) {
    const nuevos = [...new Set(t.alias.map(tagSlug).filter((a) => a && a !== slug))];
    stmts.push(db.prepare('DELETE FROM tema_alias WHERE slug = ?').bind(slug));
    for (const a of nuevos) {
      const otro = await db.prepare('SELECT slug FROM temas WHERE slug = ?').bind(a).first<{ slug: string }>();
      if (otro) {
        // Unir: el otro tema pasa a ser un alias de este y sus alias también
        unidos.push(a);
        stmts.push(db.prepare('UPDATE tema_alias SET slug = ? WHERE slug = ?').bind(slug, a), db.prepare('DELETE FROM temas WHERE slug = ?').bind(a));
      }
      stmts.push(db.prepare('INSERT OR REPLACE INTO tema_alias (alias, slug) VALUES (?, ?)').bind(a, slug));
    }
  }
  stmts.push(
    registrarStmt(db, {
      entidad: 'tema',
      entidad_id: slug,
      accion: 'guardar',
      actor,
      resumen: unidos.length ? `Tema «${t.nombre ?? prev.nombre}» actualizado; se le unen: ${unidos.join(', ')}` : `Tema «${t.nombre ?? prev.nombre}» actualizado`,
      antes: prev,
      despues: t,
    }),
  );
  await db.batch(stmts);
  // Las noticias afectadas adoptan el nombre canónico
  const r = await reindexarTemas(db, actor, [slug, ...unidos]);
  return { slug, unidos, ...r };
}
