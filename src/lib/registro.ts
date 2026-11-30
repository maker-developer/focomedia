/**
 * Registro de auditoría: cada cambio relevante queda anotado con fecha, autor,
 * resumen y una copia del estado anterior. La tabla no admite modificaciones ni
 * borrados (lo impiden triggers en la base de datos).
 */
export interface Entrada {
  id: number;
  fecha: string;
  entidad: string;
  entidad_id: string;
  accion: string;
  actor: string;
  resumen: string | null;
  antes: string | null;
  despues: string | null;
}

export function registrarStmt(
  db: D1Database,
  e: { entidad: string; entidad_id: string | number; accion: string; actor: string; resumen?: string; antes?: unknown; despues?: unknown },
) {
  return db
    .prepare('INSERT INTO registro (entidad, entidad_id, accion, actor, resumen, antes, despues) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(
      e.entidad,
      String(e.entidad_id),
      e.accion,
      e.actor,
      e.resumen ?? null,
      e.antes === undefined ? null : JSON.stringify(e.antes),
      e.despues === undefined ? null : JSON.stringify(e.despues),
    );
}

export async function registrar(db: D1Database, e: Parameters<typeof registrarStmt>[1]) {
  try {
    await registrarStmt(db, e).run();
  } catch (err) {
    console.error('registro', err);
  }
}

export async function historial(db: D1Database, entidad: string, entidad_id: string | number, limit = 100) {
  const { results } = await db
    .prepare('SELECT * FROM registro WHERE entidad = ? AND entidad_id = ? ORDER BY fecha DESC LIMIT ?')
    .bind(entidad, String(entidad_id), limit)
    .all<Entrada>();
  return results;
}

export async function ultimos(db: D1Database, filtro: { entidad?: string; actor?: string }, limit = 100, offset = 0) {
  const w: string[] = [];
  const a: unknown[] = [];
  if (filtro.entidad) (w.push('entidad = ?'), a.push(filtro.entidad));
  if (filtro.actor) (w.push('actor = ?'), a.push(filtro.actor));
  const where = w.length ? 'WHERE ' + w.join(' AND ') : '';
  const { results } = await db.prepare(`SELECT * FROM registro ${where} ORDER BY fecha DESC LIMIT ? OFFSET ?`).bind(...a, limit, offset).all<Entrada>();
  return results;
}

/** Campos de una noticia que se guardan en cada versión */
export const CAMPOS_VERSION = ['titulo', 'entradilla', 'antetitulo', 'seccion', 'autor', 'estado', 'fecha', 'imagen', 'imagenCredito', 'etiquetas', 'fuentes', 'cuerpo'] as const;

export const ETIQUETA_CAMPO: Record<string, string> = {
  titulo: 'título',
  entradilla: 'entradilla',
  antetitulo: 'antetítulo',
  seccion: 'sección',
  autor: 'autor',
  estado: 'estado',
  fecha: 'fecha',
  imagen: 'imagen',
  imagenCredito: 'crédito de imagen',
  etiquetas: 'etiquetas',
  fuentes: 'fuentes',
  cuerpo: 'cuerpo',
  slug: 'URL',
  destacado: 'destacado',
  urgente: 'última hora',
};
