/**
 * Correo transaccional del panel (invitaciones y restablecimiento de contraseña).
 * Usa Cloudflare Email Sending a través del binding `EMAIL` (send_email) si está configurado.
 * Sin binding, devuelve { ok: false, motivo: 'sin-config' } y el panel ofrece compartir el enlace a mano.
 */
export const REMITENTE = { email: 'equipo@alblanconews.com', name: 'Al Blanco News' };

type Envio = { to: string; subject: string; html: string; text: string };
type SendBinding = { send: (m: Record<string, unknown>) => Promise<unknown> };

export function correoDisponible(env: Env) {
  return typeof (env as unknown as { EMAIL?: SendBinding }).EMAIL?.send === 'function';
}

export async function enviarCorreo(env: Env, m: Envio): Promise<{ ok: boolean; motivo?: string }> {
  const b = (env as unknown as { EMAIL?: SendBinding }).EMAIL;
  if (!b || typeof b.send !== 'function') return { ok: false, motivo: 'sin-config' };
  try {
    await b.send({ from: REMITENTE, to: m.to, subject: m.subject, html: m.html, text: m.text });
    return { ok: true };
  } catch (e) {
    const err = e as { code?: string; message?: string };
    return { ok: false, motivo: err.code || err.message || 'error' };
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Invitación o enlace nuevo de contraseña */
export function correoAcceso(p: { nombre: string; rol: string; url: string; nueva: boolean; dias: number; panel: string; email: string }) {
  const subject = p.nueva ? 'Tu acceso al panel de Al Blanco News' : 'Crea una nueva contraseña · Al Blanco News';
  const intro = p.nueva
    ? `Te damos acceso al panel editorial de Al Blanco News como <b>${esc(p.rol.toLowerCase())}</b>.`
    : 'Se generó un enlace para crear una nueva contraseña del panel. La anterior ya no funciona.';
  const text = [
    `Hola ${p.nombre}:`,
    '',
    p.nueva ? `Te damos acceso al panel editorial de Al Blanco News como ${p.rol.toLowerCase()}.` : 'Se generó un enlace para crear una nueva contraseña del panel. La anterior ya no funciona.',
    '',
    `Crea tu contraseña aquí (un solo uso, caduca en ${p.dias} días):`,
    p.url,
    '',
    `Después entrarás en ${p.panel} con ${p.email}.`,
    '',
    'Si no esperabas este correo, ignóralo.',
  ].join('\n');
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f3f4f6;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border:1px solid #e5e7eb;border-radius:12px">
<tr><td style="padding:28px 28px 8px;font:800 20px Georgia,serif;letter-spacing:-.01em"><span style="color:#c1121f">AL BLANCO</span> NEWS</td></tr>
<tr><td style="padding:8px 28px 0;font-size:16px;line-height:1.55">
<p style="margin:0 0 12px">Hola ${esc(p.nombre)}:</p>
<p style="margin:0 0 20px">${intro}</p>
<p style="margin:0 0 20px"><a href="${esc(p.url)}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px">Crear mi contraseña</a></p>
<p style="margin:0 0 8px;font-size:14px;color:#4b5563">El enlace sirve una sola vez y caduca en ${p.dias} días. Después entrarás en <b>${esc(p.panel)}</b> con <b>${esc(p.email)}</b>.</p>
<p style="margin:0 0 24px;font-size:12.5px;color:#6b7280;word-break:break-all">Si el botón no funciona, copia este enlace: ${esc(p.url)}</p>
</td></tr>
<tr><td style="padding:16px 28px 24px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280">Si no esperabas este correo, ignóralo. Nadie de Al Blanco News te pedirá tu contraseña.</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, html, text };
}
