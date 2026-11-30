/**
 * Utilidades de seguridad: límites de intentos de acceso, verificación de tipos
 * de archivo por su firma binaria y cabeceras para servir archivos subidos.
 */
import { sha256 } from './auth';
import { registrar } from './registro';

export const LOGIN = {
  /** Intentos fallidos permitidos por IP en la ventana */
  porIp: 5,
  /** Intentos fallidos totales (todas las IP) antes de bloquear el panel temporalmente */
  global: 40,
  /** Ventana y duración del bloqueo */
  minutos: 15,
};

export async function ipHashLogin(request: Request) {
  const ip = request.headers.get('cf-connecting-ip') ?? 'local';
  return (await sha256('abn-login:' + ip)).slice(0, 32);
}

/** ¿Está bloqueado el acceso para esta IP (o globalmente)? */
export async function loginBloqueado(db: D1Database, hash: string) {
  const desde = new Date(Date.now() - LOGIN.minutos * 60_000).toISOString();
  const [ip, total] = await db.batch<{ c: number }>([
    db.prepare('SELECT COUNT(*) AS c FROM intentos_login WHERE ip_hash = ? AND ok = 0 AND fecha >= ?').bind(hash, desde),
    db.prepare('SELECT COUNT(*) AS c FROM intentos_login WHERE ok = 0 AND fecha >= ?').bind(desde),
  ]);
  return (ip.results[0]?.c ?? 0) >= LOGIN.porIp || (total.results[0]?.c ?? 0) >= LOGIN.global;
}

export async function anotarIntento(db: D1Database, hash: string, ok: boolean, request: Request, quien = 'panel') {
  const pais = request.headers.get('cf-ipcountry') ?? '?';
  await db.batch([
    db.prepare('INSERT INTO intentos_login (ip_hash, ok) VALUES (?, ?)').bind(hash, +ok),
    // limpieza: se conservan 90 días
    db.prepare('DELETE FROM intentos_login WHERE fecha < ?').bind(new Date(Date.now() - 90 * 86400_000).toISOString()),
  ]);
  await registrar(db, {
    entidad: 'acceso',
    entidad_id: hash.slice(0, 8),
    accion: ok ? 'entrar' : 'fallo',
    actor: quien,
    resumen: ok ? `Inicio de sesión en el panel (país: ${pais})` : `Contraseña incorrecta (país: ${pais})`,
  });
}

/** Comprueba que el contenido corresponde de verdad al tipo declarado (firma binaria) */
export function firmaValida(buf: ArrayBuffer, tipo: string): boolean {
  const b = new Uint8Array(buf.slice(0, 16));
  const asc = (o: number, n: number) => String.fromCharCode(...b.slice(o, o + n));
  const t = tipo.split(';')[0].trim();
  switch (t) {
    case 'image/jpeg':
      return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    case 'image/png':
      return b[0] === 0x89 && asc(1, 3) === 'PNG';
    case 'image/gif':
      return asc(0, 4) === 'GIF8';
    case 'image/webp':
      return asc(0, 4) === 'RIFF' && asc(8, 4) === 'WEBP';
    case 'image/avif':
    case 'image/heic':
    case 'image/heif':
    case 'video/mp4':
    case 'video/quicktime':
      return asc(4, 4) === 'ftyp' || ['moov', 'mdat', 'wide', 'free'].includes(asc(4, 4));
    case 'video/webm':
      return b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3;
    default:
      return false;
  }
}

/** Cabeceras para servir archivos subidos sin que puedan ejecutarse como página */
export function cabecerasArchivo(tipo: string, extra: Record<string, string> = {}) {
  return {
    'Content-Type': tipo,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox",
    'Cross-Origin-Resource-Policy': 'same-origin',
    ...extra,
  };
}
