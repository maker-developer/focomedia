import { z } from 'astro/zod';
import { EditorError, formatZodError } from './editor';

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

export async function readJSON(request: Request): Promise<unknown> {
  const ct = request.headers.get('content-type') ?? '';
  if (!ct.includes('application/json')) throw new EditorError('Envía el cuerpo como JSON (Content-Type: application/json)', 415);
  try {
    return await request.json();
  } catch {
    throw new EditorError('JSON inválido', 400);
  }
}

/** Envuelve un handler y convierte errores en respuestas JSON claras para los agentes */
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof z.ZodError) return json(422, { error: 'Datos inválidos', detalles: formatZodError(e) });
    if (e instanceof EditorError) return json(e.status, { error: e.message });
    console.error(e);
    return json(500, { error: 'Error interno', mensaje: e instanceof Error ? e.message : String(e) });
  }
}
