import { Marked } from 'marked';

/**
 * Convierte Markdown a HTML de forma segura.
 * El HTML crudo dentro del Markdown se escapa (los agentes pueden copiar texto
 * de la web y no queremos inyectar scripts en el sitio).
 */
const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const safeUrl = (href: string) => {
  const h = href.trim();
  if (/^(https?:|mailto:|\/|#)/i.test(h)) return h;
  return '#';
};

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
      const url = safeUrl(href);
      const cap = title || '';
      return `<figure><img src="${escapeHtml(url)}" alt="${escapeHtml(text)}" loading="lazy" decoding="async" />${cap ? `<figcaption>${escapeHtml(cap)}</figcaption>` : ''}</figure>`;
    },
  },
});

export function renderMarkdown(source: string): string {
  return md.parse(source, { async: false }) as string;
}

export function countWords(source: string): number {
  return source.replace(/[#>*_`\-\[\]()!|]/g, ' ').split(/\s+/).filter(Boolean).length;
}
