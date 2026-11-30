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

export function checkApiToken(request: Request, env: Env): boolean {
  const token = env.API_TOKEN;
  if (!token || token.length < 16) return false; // sin token configurado la API queda cerrada
  const h = request.headers.get('authorization') ?? '';
  const m = h.match(/^Bearer\s+(.+)$/i);
  return !!m && timingSafeEqual(m[1].trim(), token);
}

export const COOKIE = 'foco_admin';
const SESSION_HOURS = 12;

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode('foco-admin:' + secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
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
