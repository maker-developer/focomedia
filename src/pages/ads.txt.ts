export const prerender = true;
import type { APIRoute } from 'astro';
import { ADS } from '../config/site';
/** ads.txt — requerido por Google AdSense. Se genera con tu ID de editor. */
export const GET: APIRoute = () => {
  const pub = ADS.client.replace(/^ca-/, '');
  const body = pub
    ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`
    : `# Configura PUBLIC_ADSENSE_CLIENT para generar este archivo automáticamente.\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
