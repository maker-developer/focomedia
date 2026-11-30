import { Marked, type Tokens } from 'marked';
import { incrustar, tarjetaEnlace } from './incrustar';

/**
 * Convierte Markdown a HTML de forma segura.
 * El HTML crudo dentro del Markdown se escapa (los agentes pueden copiar texto
 * de la web y no queremos inyectar scripts en el sitio).
 *
 * Además del Markdown normal entiende:
 *  - Un enlace solo en su línea → publicación incrustada (X, Instagram, Facebook,
 *    YouTube, TikTok, Telegram, Vimeo, Spotify) o reproductor de video.
 *  - Bloques:  :::claves · :::contexto · :::cita Autor · :::veredicto falso · :::galeria
 *  - En directos: «## 14:32 Título» se muestra como entrada con hora.
 */
const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const safeUrl = (href: string) => {
  const h = href.trim();
  if (/^(https?:|mailto:|\/|#)/i.test(h)) return h;
  return '#';
};

const imagen = (href: string, alt: string, cap: string) =>
  `<figure class="fig"><img src="${escapeHtml(safeUrl(href))}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async" />${cap ? `<figcaption>${escapeHtml(cap)}</figcaption>` : ''}</figure>`;

const HORA = /^(\d{1,2}[:.]\d{2})\s*(?:h\b)?\s*[·\-–—|:]?\s*(.*)$/;

const md = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const url = safeUrl(href);
      const external = /^https?:/i.test(url);
      const t = title ? ` title="${escapeHtml(title)}"` : '';
      return `<a href="${escapeHtml(url)}"${t}${external ? ' target="_blank" rel="noopener nofollow"' : ''}>${text}</a>`;
    },
    image({ href, title, text }) {
      return imagen(href, text, title || '');
    },
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const plano = tokens.map((t) => ('text' in t ? t.text : '')).join('');
      const m = depth === 2 ? plano.match(HORA) : null;
      if (m) {
        const resto = text.replace(/^\s*\d{1,2}[:.]\d{2}\s*(?:h\b)?\s*[·\-–—|:]?\s*/, '');
        return `<h2 class="vivo-h"><time>${escapeHtml(m[1].replace('.', ':'))}</time><span>${resto}</span></h2>\n`;
      }
      return `<h${depth}>${text}</h${depth}>\n`;
    },
    paragraph({ tokens }) {
      // Un enlace solo en su línea → incrustación (o tarjeta de enlace)
      const solos = tokens.filter((t) => !(t.type === 'text' && !t.raw.trim()));
      if (solos.length === 1 && solos[0].type === 'link') {
        const l = solos[0] as Tokens.Link;
        const textoPlano = l.text.trim();
        if (textoPlano === l.href || textoPlano === l.href.replace(/^https?:\/\//, '') || l.raw.trim() === l.href || l.raw.trim() === `<${l.href}>`) {
          const e = incrustar(l.href);
          if (e) return e.html + '\n';
          if (/^https?:\/\//.test(l.href)) {
            const t = tarjetaEnlace(l.href);
            if (t) return t + '\n';
          }
        }
      }
      // Una ruta de video propia sola en su línea → reproductor
      if (solos.length === 1 && solos[0].type === 'text' && /^\/video\/[\w\-/.]+$/.test(solos[0].raw.trim())) {
        const e = incrustar(solos[0].raw.trim());
        if (e) return e.html + '\n';
      }
      // Una imagen sola → figura (sin <p> alrededor)
      if (solos.length === 1 && solos[0].type === 'image') {
        const i = solos[0] as Tokens.Image;
        return imagen(i.href, i.text, i.title || '') + '\n';
      }
      return `<p>${this.parser.parseInline(tokens)}</p>\n`;
    },
  },
});

/* ---------- Bloques ::: ---------- */

const VEREDICTOS: Record<string, [string, string]> = {
  falso: ['Falso', 'v-falso'],
  enganoso: ['Engañoso', 'v-enganoso'],
  'engañoso': ['Engañoso', 'v-enganoso'],
  parcial: ['Parcialmente cierto', 'v-parcial'],
  'sin-contexto': ['Falta contexto', 'v-parcial'],
  'sin-pruebas': ['Sin pruebas', 'v-sinpruebas'],
  verdadero: ['Verdadero', 'v-verdadero'],
  cierto: ['Verdadero', 'v-verdadero'],
};

function bloque(tipo: string, args: string, cuerpo: string): string {
  const interior = () => md.parse(cuerpo, { async: false }) as string;
  const titulo = args.trim();
  switch (tipo) {
    case 'claves':
      return `<div class="bx bx-claves" role="note"><p class="bx-t">${escapeHtml(titulo || 'Las claves')}</p>${interior()}</div>`;
    case 'contexto':
    case 'nota':
      return `<div class="bx bx-contexto" role="note"><p class="bx-t">${escapeHtml(titulo || (tipo === 'nota' ? 'Nota' : 'Contexto'))}</p>${interior()}</div>`;
    case 'cita':
      return `<figure class="pull"><blockquote>${md.parseInline(cuerpo.trim(), { async: false })}</blockquote>${titulo ? `<figcaption>${escapeHtml(titulo)}</figcaption>` : ''}</figure>`;
    case 'veredicto': {
      const clave = titulo.toLowerCase().normalize('NFC').split(/\s+/)[0] ?? '';
      const [etq, cls] = VEREDICTOS[clave] ?? [titulo || 'Veredicto', 'v-parcial'];
      return `<div class="veredicto ${cls}" role="note"><p class="v-etq"><span>Veredicto</span><strong>${escapeHtml(etq)}</strong></p><div class="v-txt">${interior()}</div></div>`;
    }
    case 'galeria':
    case 'galería': {
      const fotos = [...cuerpo.matchAll(/!\[([^\]]*)\]\(\s*(\S+?)(?:\s+"([^"]*)")?\s*\)/g)].map(([, alt, src, cap]) => ({ alt, src: safeUrl(src), cap: cap ?? '' }));
      if (!fotos.length) return interior();
      const items = fotos
        .map(
          (f, i) =>
            `<a class="g-item" href="${escapeHtml(f.src)}" data-cap="${escapeHtml([f.alt, f.cap].filter(Boolean).join(' · '))}"${i === 0 && fotos.length >= 3 && fotos.length % 2 === 1 ? ' data-grande' : ''}><img src="${escapeHtml(f.src)}" alt="${escapeHtml(f.alt)}" loading="lazy" decoding="async" /></a>`,
        )
        .join('');
      return `<figure class="galeria" data-galeria><div class="g-grid n${Math.min(fotos.length, 5)}">${items}</div><figcaption><span class="g-n">${fotos.length} fotos</span>${titulo ? ` · ${escapeHtml(titulo)}` : ''}</figcaption></figure>`;
    }
    default:
      return interior();
  }
}

/** Gráfico de datos: se dibuja en el navegador (y se actualiza solo si está en directo) */
const bloqueDatos = (slug: string) =>
  `<figure class="dato" data-dato="${escapeHtml(slug)}"><a class="dt-enlace" href="/datos/${escapeHtml(slug)}">Ver gráfico</a></figure>`;

export function renderMarkdown(source: string): string {
  const bloques: string[] = [];
  // :::datos slug   (con o sin ::: de cierre)
  source = source
    .replace(/^:::[ \t]*datos[ \t]+([a-z0-9-]{1,80})[ \t]*\n:::[ \t]*$/gim, (_m, slug: string) => {
      bloques.push(bloqueDatos(slug.toLowerCase()));
      return `\n\nABNBLOQUE${bloques.length - 1}FIN\n\n`;
    })
    .replace(/^:::[ \t]*datos[ \t]+([a-z0-9-]{1,80})[ \t]*$/gim, (_m, slug: string) => {
      bloques.push(bloqueDatos(slug.toLowerCase()));
      return `\n\nABNBLOQUE${bloques.length - 1}FIN\n\n`;
    });
  const conMarcas = source.replace(
    /^:::[ \t]*(claves|contexto|nota|cita|veredicto|galer[ií]a)([^\n]*)\n([\s\S]*?)\n:::[ \t]*$/gim,
    (_m, tipo: string, args: string, cuerpo: string) => {
      bloques.push(bloque(tipo.toLowerCase(), args, cuerpo));
      return `\n\nABNBLOQUE${bloques.length - 1}FIN\n\n`;
    },
  );
  const html = md.parse(conMarcas, { async: false }) as string;
  return html.replace(/<p>ABNBLOQUE(\d+)FIN<\/p>/g, (_m, i) => bloques[Number(i)] ?? '');
}

export function countWords(source: string): number {
  return source
    .replace(/^:::.*$/gm, ' ')
    .replace(/^https?:\/\/\S+$/gm, ' ')
    .replace(/[#>*_`\-\[\]()!|]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
}
