import { z } from 'astro/zod';
import { sha256 } from './auth';
import { EditorError } from './editor';
import { registrar } from './registro';
import { firmaValida } from './seguridad';

export const PROVINCIAS = [
  'Pinar del Río', 'Artemisa', 'La Habana', 'Mayabeque', 'Matanzas', 'Cienfuegos', 'Villa Clara',
  'Sancti Spíritus', 'Ciego de Ávila', 'Camagüey', 'Las Tunas', 'Holguín', 'Granma', 'Santiago de Cuba',
  'Guantánamo', 'Isla de la Juventud', 'Fuera de Cuba',
] as const;

export type EstadoDenuncia = 'nueva' | 'revisada' | 'en-redaccion' | 'descartada';
export const ESTADOS: Record<EstadoDenuncia, string> = {
  nueva: 'Nueva',
  revisada: 'Revisada',
  'en-redaccion': 'En redacción',
  descartada: 'Descartada',
};

export interface Archivo {
  key: string;
  tipo: string;
  nombre: string;
  bytes: number;
}

export interface Denuncia {
  id: number;
  creada: string;
  titulo: string;
  texto: string;
  provincia: string | null;
  lugar: string | null;
  nombre: string | null;
  contacto: string | null;
  anonimo: boolean;
  archivos: Archivo[];
  estado: EstadoDenuncia;
  nota: string | null;
  noticia_slug: string | null;
  acepto_version: string | null;
  acepto_en: string | null;
}

export const LIMITES = {
  archivos: 4,
  bytesArchivo: 25 * 1024 * 1024,
  bytesTotal: 60 * 1024 * 1024,
  porDia: 5,
};

const TIPOS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
};

export const DenunciaInput = z.object({
  titulo: z.string().trim().min(8, 'Escribe un título de al menos 8 caracteres').max(140),
  texto: z.string().trim().min(30, 'Cuéntanos un poco más (al menos 30 caracteres)').max(8000),
  provincia: z.string().max(40).optional(),
  lugar: z.string().trim().max(120).optional(),
  nombre: z.string().trim().max(80).optional(),
  contacto: z.string().trim().max(120).optional(),
  anonimo: z.boolean(),
});

const row = (r: Record<string, unknown>): Denuncia => ({
  id: Number(r.id),
  creada: String(r.creada),
  titulo: String(r.titulo),
  texto: String(r.texto),
  provincia: (r.provincia as string) ?? null,
  lugar: (r.lugar as string) ?? null,
  nombre: (r.nombre as string) ?? null,
  contacto: (r.contacto as string) ?? null,
  anonimo: !!r.anonimo,
  archivos: (() => {
    try {
      return JSON.parse(String(r.archivos ?? '[]'));
    } catch {
      return [];
    }
  })(),
  estado: String(r.estado) as EstadoDenuncia,
  nota: (r.nota as string) ?? null,
  noticia_slug: (r.noticia_slug as string) ?? null,
  acepto_version: (r.acepto_version as string) ?? null,
  acepto_en: (r.acepto_en as string) ?? null,
});

export async function ipHash(request: Request) {
  const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for') ?? 'local';
  return (await sha256('abn-denuncias:' + ip)).slice(0, 32);
}

export async function recientesDeIp(db: D1Database, hash: string) {
  const desde = new Date(Date.now() - 86400_000).toISOString();
  const r = await db.prepare('SELECT COUNT(*) AS c FROM denuncias WHERE ip_hash = ? AND creada >= ?').bind(hash, desde).first<{ c: number }>();
  return r?.c ?? 0;
}

/** Guarda los archivos de una denuncia en R2 (zona privada "denuncias/") */
export async function guardarArchivos(bucket: R2Bucket | undefined, files: File[]): Promise<Archivo[]> {
  const validos = files.filter((f) => f && f.size > 0);
  if (!validos.length) return [];
  if (!bucket) throw new EditorError('No se pueden recibir archivos en este momento', 500);
  if (validos.length > LIMITES.archivos) throw new EditorError(`Puedes enviar como máximo ${LIMITES.archivos} archivos`);
  const total = validos.reduce((a, f) => a + f.size, 0);
  if (total > LIMITES.bytesTotal) throw new EditorError('Los archivos superan 60 MB en total');
  const d = new Date();
  const out: Archivo[] = [];
  for (const f of validos) {
    const ext = TIPOS[f.type];
    if (!ext) throw new EditorError(`Formato no admitido: ${f.name}. Usa fotos (JPG, PNG, HEIC) o videos (MP4, MOV).`);
    if (f.size > LIMITES.bytesArchivo) throw new EditorError(`«${f.name}» supera 25 MB`);
    const key = `denuncias/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${crypto.randomUUID()}.${ext}`;
    const data = await f.arrayBuffer();
    if (!firmaValida(data, f.type)) throw new EditorError(`«${f.name}» no es una foto o video válido.`);
    await bucket.put(key, data, { httpMetadata: { contentType: f.type } });
    out.push({ key, tipo: f.type, nombre: f.name.slice(0, 120), bytes: f.size });
  }
  return out;
}

export async function crearDenuncia(db: D1Database, d: z.infer<typeof DenunciaInput>, archivos: Archivo[], hash: string, versionTerminos: string) {
  const ahora = new Date().toISOString();
  const r = await db
    .prepare(
      `INSERT INTO denuncias (titulo, texto, provincia, lugar, nombre, contacto, anonimo, archivos, ip_hash, acepto_version, acepto_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    )
    .bind(d.titulo, d.texto, d.provincia || null, d.lugar || null, d.nombre || null, d.contacto || null, +d.anonimo, JSON.stringify(archivos), hash, versionTerminos, ahora)
    .first<{ id: number }>();
  const id = r?.id ?? 0;
  // En el registro no se guardan datos personales del denunciante
  await registrar(db, {
    entidad: 'denuncia',
    entidad_id: id,
    accion: 'recibir',
    actor: 'lector',
    resumen: `Denuncia recibida con ${archivos.length} archivo(s). Aceptó Términos y Privacidad versión ${versionTerminos} el ${ahora}. Anónima: ${d.anonimo ? 'sí' : 'no'}.`,
  });
  return id;
}

/** Conservación máxima de 24 meses (Política de privacidad): borra denuncias antiguas no usadas en noticias */
export async function purgarAntiguas(db: D1Database, bucket: R2Bucket | undefined) {
  const limite = new Date(Date.now() - 730 * 86400_000).toISOString();
  const { results } = await db
    .prepare(`SELECT * FROM denuncias WHERE creada < ? AND estado != 'en-redaccion' LIMIT 50`)
    .bind(limite)
    .all<Record<string, unknown>>();
  for (const r of results) {
    const d = row(r);
    if (bucket && d.archivos.length) await bucket.delete(d.archivos.map((a) => a.key));
    await db.prepare('DELETE FROM denuncias WHERE id = ?').bind(d.id).run();
    await registrar(db, { entidad: 'denuncia', entidad_id: d.id, accion: 'borrar', actor: 'sistema', resumen: 'Borrada automáticamente al cumplir 24 meses (plazo de conservación)' });
  }
  return results.length;
}

export async function listarDenuncias(db: D1Database, estado?: string, limit = 50, offset = 0) {
  const w = estado ? 'WHERE estado = ?' : '';
  const args = estado ? [estado] : [];
  const [rows, cnt] = await db.batch<Record<string, unknown>>([
    db.prepare(`SELECT * FROM denuncias ${w} ORDER BY creada DESC LIMIT ? OFFSET ?`).bind(...args, limit, offset),
    db.prepare(`SELECT estado, COUNT(*) AS c FROM denuncias GROUP BY estado`),
  ]);
  const conteo = Object.fromEntries(cnt.results.map((x) => [String(x.estado), Number(x.c)])) as Record<string, number>;
  return { items: rows.results.map(row), conteo };
}

export async function getDenuncia(db: D1Database, id: number) {
  const r = await db.prepare('SELECT * FROM denuncias WHERE id = ?').bind(id).first<Record<string, unknown>>();
  return r ? row(r) : null;
}

export async function actualizarDenuncia(db: D1Database, id: number, cambios: { estado?: EstadoDenuncia; nota?: string | null; noticia_slug?: string | null }, actor = 'panel') {
  const sets: string[] = [];
  const args: unknown[] = [];
  if (cambios.estado) (sets.push('estado = ?'), args.push(cambios.estado));
  if (cambios.nota !== undefined) (sets.push('nota = ?'), args.push(cambios.nota));
  if (cambios.noticia_slug !== undefined) (sets.push('noticia_slug = ?'), args.push(cambios.noticia_slug));
  if (!sets.length) return;
  await db.prepare(`UPDATE denuncias SET ${sets.join(', ')} WHERE id = ?`).bind(...args, id).run();
  await registrar(db, {
    entidad: 'denuncia',
    entidad_id: id,
    accion: cambios.estado ? 'estado' : 'editar',
    actor,
    resumen: [cambios.estado && `Estado: ${ESTADOS[cambios.estado]}`, cambios.noticia_slug && `Borrador de noticia: ${cambios.noticia_slug}`, cambios.nota !== undefined && 'Nota interna actualizada']
      .filter(Boolean)
      .join(' · '),
  });
}

export async function borrarDenuncia(db: D1Database, bucket: R2Bucket | undefined, d: Denuncia, actor = 'panel') {
  if (bucket && d.archivos.length) await bucket.delete(d.archivos.map((a) => a.key));
  await db.prepare('DELETE FROM denuncias WHERE id = ?').bind(d.id).run();
  await registrar(db, { entidad: 'denuncia', entidad_id: d.id, accion: 'borrar', actor, resumen: `Borrada con ${d.archivos.length} archivo(s): «${d.titulo}»` });
}

export const esImagen = (a: Archivo) => a.tipo.startsWith('image/') && !/hei[cf]/.test(a.tipo);
export const esVideo = (a: Archivo) => a.tipo.startsWith('video/');
export const tamano = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
