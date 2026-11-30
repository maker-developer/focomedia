/**
 * abn-og — Genera la imagen para compartir (1200×630) de cada noticia de Al Blanco News.
 * El sitio principal la llama por service binding en /og/<slug>.png
 */
import { ImageResponse } from 'workers-og';
// @ts-ignore — ficheros binarios (regla "Data" en wrangler.jsonc)
import grotesk700 from '../fonts/grotesk-700.woff';
// @ts-ignore
import grotesk500 from '../fonts/grotesk-500.woff';
// @ts-ignore
import fraunces900 from '../fonts/fraunces-900.woff';

interface Env {
  DB: D1Database;
}

const SECCIONES: Record<string, string> = {
  cuba: 'Cuba',
  internacional: 'Internacional',
  'america-latina': 'América Latina',
  'estados-unidos': 'Estados Unidos',
  economia: 'Economía',
  migracion: 'Migración',
  deportes: 'Deportes',
  cultura: 'Cultura',
  tecnologia: 'Tecnología',
  opinion: 'Opinión',
};

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fecha = (iso: string) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Havana' }).format(new Date(iso));

const svg = (s: string) => `data:image/svg+xml;base64,${btoa(s)}`;

const RINGS = svg(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 640 640">
  <g fill="none" stroke="#ffffff">
    <circle cx="320" cy="320" r="300" stroke-opacity=".06" stroke-width="2"/>
    <circle cx="320" cy="320" r="220" stroke-opacity=".09" stroke-width="2"/>
    <circle cx="320" cy="320" r="140" stroke-opacity=".13" stroke-width="2"/>
  </g>
  <circle cx="320" cy="320" r="62" fill="none" stroke="#c60811" stroke-opacity=".75" stroke-width="4"/>
  <circle cx="320" cy="320" r="16" fill="#c60811"/>
  <path d="M320 60V200M320 440V560M300 320H200M440 320H640" stroke="#c60811" stroke-opacity=".45" stroke-width="3"/>
</svg>`);

const LENS = svg(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="40" fill="none" stroke="#ffffff" stroke-width="12"/>
  <circle cx="50" cy="50" r="22" fill="none" stroke="#ffffff" stroke-width="6" opacity=".55"/>
  <circle cx="50" cy="50" r="10" fill="#c60811"/>
  <path d="M50 0v12M50 88v12M0 50h12M88 50h12" stroke="#c60811" stroke-width="7" stroke-linecap="round"/>
</svg>`);

function tamTitulo(t: string) {
  const n = t.length;
  if (n <= 60) return 68;
  if (n <= 90) return 60;
  if (n <= 120) return 52;
  return 46;
}

function plantilla(d: { titulo: string; seccion: string; antetitulo?: string | null; fecha?: string | null }) {
  const sec = SECCIONES[d.seccion] ?? 'Noticias';
  const t = d.titulo.length > 150 ? d.titulo.slice(0, 147).trimEnd() + '…' : d.titulo;
  const size = tamTitulo(t);
  return `
<div style="display:flex;width:1200px;height:630px;background:#000e2c;color:#ffffff;font-family:'Grotesk';position:relative;">
  <img src="${RINGS}" width="640" height="640" style="position:absolute;right:-250px;top:-5px;" />
  <div style="display:flex;position:absolute;left:0;top:0;width:1200px;height:8px;background:#c60811;"></div>
  <div style="display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;width:1200px;height:630px;padding:58px 72px 54px;">
    <div style="display:flex;align-items:center;">
      <div style="display:flex;align-items:center;font-family:'Fraunces';font-size:50px;letter-spacing:-1.5px;line-height:1;">
        <span style="color:#e0262f;margin-right:10px;">AL</span><span>BLANC</span>
        <img src="${LENS}" width="40" height="40" style="margin-left:4px;" />
      </div>
      <div style="display:flex;width:3px;height:40px;background:#c60811;margin:0 16px 0 18px;"></div>
      <div style="display:flex;font-size:18px;font-weight:700;letter-spacing:6px;">NEWS</div>
    </div>
    <div style="display:flex;flex-direction:column;width:860px;">
      <div style="display:flex;align-items:center;margin-bottom:20px;">
        <div style="display:flex;background:#0045da;color:#ffffff;font-size:22px;font-weight:700;padding:8px 16px;border-radius:6px;">${esc(sec)}</div>
        ${d.antetitulo ? `<div style="display:flex;margin-left:16px;font-size:22px;font-weight:500;color:#a9b4cc;">${esc(d.antetitulo)}</div>` : ''}
      </div>
      <div style="display:flex;font-size:${size}px;font-weight:700;line-height:1.08;letter-spacing:-1.5px;">${esc(t)}</div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;width:1056px;font-size:22px;font-weight:500;color:#a9b4cc;">
      <div style="display:flex;flex-grow:1;">alblanconews.com</div>
      <div style="display:flex;">${d.fecha ? esc(fecha(d.fecha)) : 'Cuba y el mundo, directo al blanco.'}</div>
    </div>
  </div>
</div>`;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/og\/([a-z0-9-]{1,140})\.png$/);
    if (!m) return new Response('No encontrado', { status: 404 });

    const cache = caches.default;
    const hit = await cache.match(request);
    if (hit) return hit;

    const row = await env.DB.prepare(
      `SELECT titulo, seccion, antetitulo, fecha FROM noticias WHERE slug = ? AND estado = 'publicado'`,
    )
      .bind(m[1])
      .first<{ titulo: string; seccion: string; antetitulo: string | null; fecha: string }>();
    if (!row) return new Response('No encontrado', { status: 404 });

    const img = new ImageResponse(plantilla(row), {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Grotesk', data: grotesk700 as ArrayBuffer, weight: 700, style: 'normal' },
        { name: 'Grotesk', data: grotesk500 as ArrayBuffer, weight: 500, style: 'normal' },
        { name: 'Fraunces', data: fraunces900 as ArrayBuffer, weight: 900, style: 'normal' },
      ],
    });
    const res = new Response(img.body, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=86400',
      },
    });
    ctx.waitUntil(cache.put(request, res.clone()));
    return res;
  },
};
