/**
 * Comportamiento de las incrustaciones y la galería dentro de una noticia.
 */

// YouTube: el reproductor solo se carga al pulsar (página rápida y sin rastreo previo)
document.querySelectorAll<HTMLElement>('.yt[data-yt]').forEach((caja) => {
  caja.querySelector('button')?.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = caja.dataset.yt!;
    f.title = 'Video de YouTube';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    caja.replaceChildren(f);
  });
});

// X: el widget oficial se descarga solo si hay publicaciones y cuando se acercan a la pantalla
const tuits = document.querySelectorAll('.twitter-tweet');
if (tuits.length) {
  let cargado = false;
  const cargar = () => {
    if (cargado) return;
    cargado = true;
    const s = document.createElement('script');
    s.src = 'https://platform.twitter.com/widgets.js';
    s.async = true;
    s.charset = 'utf-8';
    document.body.appendChild(s);
  };
  const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && (cargar(), io.disconnect()), { rootMargin: '600px' });
  tuits.forEach((t) => io.observe(t));
}

// Instagram y Telegram avisan de su altura real: el marco se ajusta sin barras de desplazamiento
window.addEventListener('message', (e) => {
  let datos: unknown = e.data;
  if (typeof datos === 'string') {
    try {
      datos = JSON.parse(datos);
    } catch {
      return;
    }
  }
  const d = datos as { type?: string; event?: string; details?: { height?: number }; height?: number };
  let alto = 0;
  let red = '';
  if (/(^|\.)instagram\.com$/.test(new URL(e.origin).hostname) && d?.type === 'MEASURE') (alto = Number(d.details?.height)), (red = 'instagram');
  if (e.origin === 'https://t.me' && d?.event === 'resize') (alto = Number(d.height)), (red = 'telegram');
  if (!red || !alto || alto < 80 || alto > 4000) return;
  document.querySelectorAll<HTMLIFrameElement>(`iframe[data-ajusta="${red}"]`).forEach((f) => {
    if (f.contentWindow === e.source) f.style.height = `${Math.ceil(alto)}px`;
  });
});

// Galería: visor a pantalla completa con flechas, teclado y deslizar
const galerias = document.querySelectorAll<HTMLElement>('[data-galeria]');
if (galerias.length) {
  const visor = document.createElement('dialog');
  visor.className = 'visor';
  visor.innerHTML =
    '<div class="visor-top"><span data-n></span><button type="button" data-cerrar aria-label="Cerrar">✕</button></div>' +
    '<div class="visor-img"><img alt="" /></div>' +
    '<div class="visor-bot"><button type="button" data-ant aria-label="Anterior">‹</button><p class="visor-cap" data-cap></p><button type="button" data-sig aria-label="Siguiente">›</button></div>';
  document.body.appendChild(visor);
  const img = visor.querySelector('img')!;
  const cap = visor.querySelector<HTMLElement>('[data-cap]')!;
  const num = visor.querySelector<HTMLElement>('[data-n]')!;
  let items: HTMLAnchorElement[] = [];
  let i = 0;
  const mostrar = (k: number) => {
    i = (k + items.length) % items.length;
    img.src = items[i].href;
    img.alt = items[i].querySelector('img')?.alt ?? '';
    cap.textContent = items[i].dataset.cap ?? '';
    num.textContent = `${i + 1} / ${items.length}`;
  };
  galerias.forEach((g) => {
    const propios = [...g.querySelectorAll<HTMLAnchorElement>('.g-item')];
    propios.forEach((a, k) =>
      a.addEventListener('click', (e) => {
        e.preventDefault();
        items = propios;
        mostrar(k);
        visor.showModal();
      }),
    );
  });
  visor.querySelector('[data-cerrar]')!.addEventListener('click', () => visor.close());
  visor.querySelector('[data-ant]')!.addEventListener('click', () => mostrar(i - 1));
  visor.querySelector('[data-sig]')!.addEventListener('click', () => mostrar(i + 1));
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(i - 1);
    if (e.key === 'ArrowRight') mostrar(i + 1);
  });
  let x0 = 0;
  visor.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  visor.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) mostrar(i + (dx < 0 ? 1 : -1));
  });
}
