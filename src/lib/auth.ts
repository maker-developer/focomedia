/**
 * Autenticación:
 *  - API de agentes: cabecera `Authorization: Bearer <API_TOKEN>`
 *  - Panel /admin: contraseña (ADMIN_PASSWORD) + cookie firmada con HMAC
 */
const enc = new TextEncoder();

function timingSafeEqual(a: string, b: string) {
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < Math.max(ab.length, bb.length); i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

export async function sha256(text: string) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Genera una clave nueva para un agente: abn_<48 caracteres aleatorios> */
export function generarClave() {
  const bytes = crypto.getRandomValues(new Uint8Array(36));
  const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `abn_${b64}`;
}

/**
 * Comprueba la cabecera Authorization. Acepta:
 *  - la clave principal (secreto API_TOKEN) → agente "principal"
 *  - cualquier clave de agente activa en la tabla claves_api → su nombre
 * Devuelve el nombre del agente o null si no está autorizado.
 */
export async function checkApiToken(request: Request, env: Env, waitUntil?: (p: Promise<unknown>) => void): Promise<string | null> {
  const h = request.headers.get('authorization') ?? '';
  const m = h.match(/^Bearer\s+(.+)$/i);
  if (!m) return null;
  const token = m[1].trim();
  if (env.API_TOKEN && env.API_TOKEN.length >= 16 && timingSafeEqual(token, env.API_TOKEN)) return 'principal';
  if (!token.startsWith('abn_') || token.length < 20 || !env.DB) return null;
  const hash = await sha256(token);
  const row = await env.DB.prepare('SELECT id, nombre FROM claves_api WHERE hash = ? AND activa = 1')
    .bind(hash)
    .first<{ id: number; nombre: string }>();
  if (!row) return null;
  const ahora = new Date();
  const p = env.DB.prepare('UPDATE claves_api SET ultimo_uso = ? WHERE id = ? AND (ultimo_uso IS NULL OR ultimo_uso < ?)')
    .bind(ahora.toISOString(), row.id, new Date(ahora.getTime() - 10 * 60_000).toISOString())
    .run()
    .catch(() => {});
  waitUntil?.(p);
  return row.nombre;
}

export const COOKIE = 'ab_admin';
const SESSION_HOURS = 12;

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode('ab-admin:' + secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function adminEnabled(env: Env) {
  return !!env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length >= 5;
}

export function checkPassword(env: Env, password: string) {
  return adminEnabled(env) && timingSafeEqual(password, env.ADMIN_PASSWORD!);
}

export async function createSession(env: Env) {
  const exp = Date.now() + SESSION_HOURS * 3600_000;
  return `${exp}.${await hmac(env.ADMIN_PASSWORD!, String(exp))}`;
}

export async function verifySession(env: Env, value: string | undefined) {
  if (!value || !adminEnabled(env)) return false;
  const [exp, sig] = value.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return timingSafeEqual(sig, await hmac(env.ADMIN_PASSWORD!, exp));
}

export const sessionMaxAge = SESSION_HOURS * 3600;

/* ---------- Vista previa compartible de borradores ---------- */
const secretoVista = (env: Env) => env.ADMIN_PASSWORD || env.API_TOKEN || '';

/** Token para ver una noticia no publicada: /<seccion>/<slug>?vista=<token> */
export async function tokenVista(env: Env, slug: string) {
  const s = secretoVista(env);
  return s ? (await hmac(s, `vista:${slug}`)).slice(0, 24) : '';
}

export async function vistaValida(env: Env, slug: string, token: string | null) {
  if (!token || token.length !== 24) return false;
  const esperado = await tokenVista(env, slug);
  return !!esperado && timingSafeEqual(token, esperado);
}
