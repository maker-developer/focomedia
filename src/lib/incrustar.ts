/**
 * Incrustaciones: un enlace solo en su propia línea se convierte en la
 * publicación real (X, Instagram, Facebook, YouTube, TikTok, Telegram,
 * Vimeo, Spotify) o en un reproductor de video. Todo se carga de forma
 * diferida y siempre hay un enlace de respaldo por si la red lo bloquea.
 */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export type Red = 'youtube' | 'vimeo' | 'x' | 'instagram' | 'facebook' | 'tiktok' | 'telegram' | 'spotify' | 'video';

export interface Incrustacion {
  red: Red;
  html: string;
  /** URL para un iframe o reproductor (útil para JSON-LD) */
  embedUrl?: string;
}

const NOMBRE: Record<Red, string> = {
  youtube: 'YouTube',
  vimeo: 'Vimeo',
  x: 'X',
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  telegram: 'Telegram',
  spotify: 'Spotify',
  video: 'video',
};

const respaldo = (red: Red, url: string) =>
  red === 'video' ? '' : `<figcaption class="emb-cap"><a href="${esc(url)}" target="_blank" rel="noopener nofollow">Ver en ${NOMBRE[red]}</a></figcaption>`;

const iframe = (src: string, titulo: string, extra = '') =>
  `<iframe src="${esc(src)}" title="${esc(titulo)}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"${extra}></iframe>`;

const figura = (red: Red, url: string, cuerpo: string, clase = '') =>
  `<figure class="emb emb-${red}${clase ? ' ' + clase : ''}">${cuerpo}${respaldo(red, url)}</figure>`;

/** ¿Es un archivo de video propio o externo? */
export const esVideoArchivo = (url: string) => /^\/video\//.test(url) || /^https?:\/\/[^?#]+\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url);

export function reproductor(url: string, poster?: string | null, titulo = 'Video') {
  const tipo = /\.webm(\?|#|$)/i.test(url) ? 'video/webm' : 'video/mp4';
  return `<figure class="emb emb-video"><video controls playsinline preload="metadata"${poster ? ` poster="${esc(poster)}"` : ''} aria-label="${esc(titulo)}"><source src="${esc(url)}" type="${tipo}" /><a href="${esc(url)}">Descargar el video</a></video></figure>`;
}

export function incrustar(raw: string, opciones: { poster?: string | null; titulo?: string } = {}): Incrustacion | null {
  const url = raw.trim();
  let u: URL;
  try {
    u = new URL(url, 'https://x.invalid');
  } catch {
    return null;
  }
  if (esVideoArchivo(url)) return { red: 'video', html: reproductor(url, opciones.poster, opciones.titulo), embedUrl: url };
  if (u.hostname === 'x.invalid') return null;
  const host = u.hostname.replace(/^(www\.|m\.|mobile\.)/, '');
  const p = u.pathname;
  let m: RegExpMatchArray | null;

  // YouTube: miniatura con botón de reproducir (el reproductor carga al pulsar: rápido y sin rastreo)
  let yt: string | null = null;
  let vertical = false;
  if (host === 'youtu.be') yt = p.slice(1).split('/')[0];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    if (p === '/watch') yt = u.searchParams.get('v');
    else if ((m = p.match(/^\/(shorts|embed|live|v)\/([\w-]{6,})/))) {
      yt = m[2];
      vertical = m[1] === 'shorts';
    }
  }
  if (yt && /^[\w-]{6,20}$/.test(yt)) {
    const inicio = Number.parseInt(u.searchParams.get('t') ?? u.searchParams.get('start') ?? '0', 10) || 0;
    const src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0${inicio ? `&start=${inicio}` : ''}`;
    return {
      red: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${yt}`,
      html: figura(
        'youtube',
        url,
        `<div class="yt${vertical ? ' vert' : ''}" data-yt="${esc(src)}"><img src="https://i.ytimg.com/vi/${yt}/hqdefault.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove()" /><button type="button" class="yt-play" aria-label="Reproducir video de YouTube"><svg viewBox="0 0 68 48" width="68" height="48" aria-hidden="true"><path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.3.3 34 .3 34 .3s-21.3 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 1.4 16.3a8.5 8.5 0 0 0 6 6C12.7 47.7 34 47.7 34 47.7s21.3 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3Z" fill="red"/><path d="M45 24 27 14v20z" fill="#fff"/></svg></button></div>`,
      ),
    };
  }

  // Vimeo
  if (host === 'vimeo.com' && (m = p.match(/^\/(?:video\/)?(\d{5,})/))) {
    const src = `https://player.vimeo.com/video/${m[1]}?dnt=1`;
    return { red: 'vimeo', embedUrl: src, html: figura('vimeo', url, `<div class="ratio">${iframe(src, 'Video de Vimeo')}</div>`) };
  }

  // X / Twitter: se muestra con el widget oficial (se carga solo cuando se acerca a la pantalla)
  if ((host === 'x.com' || host === 'twitter.com') && (m = p.match(/^\/([\w]{1,30})\/status(?:es)?\/(\d{5,25})/))) {
    const canon = `https://twitter.com/${m[1]}/status/${m[2]}`;
    return {
      red: 'x',
      html: figura('x', url, `<blockquote class="twitter-tweet" data-dnt="true" data-lang="es" data-conversation="none"><a href="${esc(canon)}">Publicación de @${esc(m[1])} en X</a></blockquote>`),
    };
  }

  // Instagram: publicaciones, reels y vídeos
  if (host === 'instagram.com' && (m = p.match(/^\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]{5,})/))) {
    const tipo = m[1] === 'reels' ? 'reel' : m[1];
    const src = `https://www.instagram.com/${tipo}/${m[2]}/embed/captioned/`;
    return { red: 'instagram', embedUrl: src, html: figura('instagram', url, iframe(src, 'Publicación de Instagram', ' scrolling="no" data-ajusta="instagram"')) };
  }

  // Facebook: publicaciones y vídeos
  if (host === 'facebook.com' || host === 'fb.watch' || host === 'fb.com') {
    const esVideo = host === 'fb.watch' || /\/(videos|watch|reel|share\/v|share\/r)\b/.test(p) || u.searchParams.has('v');
    const src = esVideo
      ? `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&width=560`
      : `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(url)}&show_text=true&width=500`;
    return {
      red: 'facebook',
      embedUrl: src,
      html: figura('facebook', url, esVideo ? `<div class="ratio">${iframe(src, 'Video de Facebook')}</div>` : iframe(src, 'Publicación de Facebook', ' scrolling="no"'), esVideo ? '' : 'fb-post'),
    };
  }

  // TikTok
  if (host === 'tiktok.com' && (m = p.match(/\/video\/(\d{8,25})/))) {
    const src = `https://www.tiktok.com/embed/v2/${m[1]}?lang=es`;
    return { red: 'tiktok', embedUrl: src, html: figura('tiktok', url, iframe(src, 'Video de TikTok')) };
  }

  // Telegram: publicaciones de canales públicos
  if ((host === 't.me' || host === 'telegram.me') && (m = p.match(/^\/(?:s\/)?([\w]{4,40})\/(\d{1,9})/))) {
    const src = `https://t.me/${m[1]}/${m[2]}?embed=1&mode=tme`;
    return { red: 'telegram', embedUrl: src, html: figura('telegram', url, iframe(src, 'Publicación de Telegram', ' scrolling="no" data-ajusta="telegram"')) };
  }

  // Spotify: canciones, episodios, pódcasts, álbumes y listas
  if (host === 'open.spotify.com' && (m = p.match(/^\/(?:intl-[\w-]+\/)?(track|episode|show|album|playlist)\/([\w]{10,40})/))) {
    const src = `https://open.spotify.com/embed/${m[1]}/${m[2]}`;
    const alto = m[1] === 'track' || m[1] === 'episode' ? 152 : 352;
    return { red: 'spotify', embedUrl: src, html: figura('spotify', url, iframe(src, 'Spotify', ` style="height:${alto}px"`)) };
  }

  return null;
}

/** Tarjeta de enlace para URLs sueltas que no son de ninguna red conocida */
export function tarjetaEnlace(url: string) {
  let host = '';
  try {
    host = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
  return `<a class="emb-link" href="${esc(url)}" target="_blank" rel="noopener nofollow"><span class="el-host">${esc(host)}</span><span class="el-url">${esc(url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 90))}</span></a>`;
}
