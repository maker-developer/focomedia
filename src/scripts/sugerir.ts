/**
 * Sugerencias mientras se escribe: temas (#) y titulares.
 * Se activa en cualquier <input data-sugerir> dentro de un formulario de búsqueda.
 */
type Resp = { temas: { n: string; s: string; c: number }[]; noticias: { t: string; u: string }[] };

const cache = new Map<string, Resp>();

function crear(input: HTMLInputElement) {
  const form = input.form;
  if (!form || input.dataset.sugerirListo) return;
  input.dataset.sugerirListo = '1';
  const id = `sug-${Math.random().toString(36).slice(2, 8)}`;
  const box = document.createElement('div');
  box.className = 'sug';
  box.id = id;
  box.setAttribute('role', 'listbox');
  box.hidden = true;
  form.appendChild(box);
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', id);
  input.setAttribute('aria-expanded', 'false');

  let activo = -1;
  let ctrl: AbortController | null = null;
  let timer = 0;

  const opciones = () => [...box.querySelectorAll<HTMLAnchorElement>('a')];
  const cerrar = () => {
    box.hidden = true;
    activo = -1;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  };
  const marcar = (i: number) => {
    const ops = opciones();
    if (!ops.length) return;
    activo = (i + ops.length) % ops.length;
    ops.forEach((o, k) => o.classList.toggle('act', k === activo));
    input.setAttribute('aria-activedescendant', ops[activo].id);
    ops[activo].scrollIntoView({ block: 'nearest' });
  };
  const enlace = (href: string, contenido: (a: HTMLAnchorElement) => void, cls = '') => {
    const a = document.createElement('a');
    a.href = href;
    a.setAttribute('role', 'option');
    a.id = `${id}-${box.querySelectorAll('a').length}`;
    if (cls) a.className = cls;
    contenido(a);
    return a;
  };
  const titulo = (txt: string) => {
    const p = document.createElement('p');
    p.className = 'sug-h';
    p.textContent = txt;
    return p;
  };

  const pintar = (q: string, r: Resp) => {
    box.replaceChildren();
    if (r.temas.length) {
      box.appendChild(titulo('Temas'));
      for (const t of r.temas)
        box.appendChild(
          enlace(`/etiqueta/${t.s}`, (a) => {
            const n = document.createElement('span');
            n.textContent = `#${t.n}`;
            const c = document.createElement('small');
            c.textContent = `${t.c} ${t.c === 1 ? 'noticia' : 'noticias'}`;
            a.appendChild(n);
            a.appendChild(c);
          }, 'sug-tema'),
        );
    }
    if (r.noticias.length) {
      box.appendChild(titulo('Noticias'));
      for (const n of r.noticias) box.appendChild(enlace(n.u, (a) => (a.textContent = n.t), 'sug-not'));
    }
    box.appendChild(
      enlace(`/buscar?q=${encodeURIComponent(q)}`, (a) => {
        a.textContent = `Buscar «${q}»`;
      }, 'sug-all'),
    );
    box.hidden = false;
    activo = -1;
    input.setAttribute('aria-expanded', 'true');
  };

  const pedir = async () => {
    const q = input.value.trim();
    if (q.replace(/^#/, '').length < 2) return cerrar();
    const clave = q.toLowerCase();
    if (cache.has(clave)) return pintar(q, cache.get(clave)!);
    ctrl?.abort();
    ctrl = new AbortController();
    try {
      const r = (await (await fetch(`/api/sugerencias?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })).json()) as Resp;
      cache.set(clave, r);
      if (input.value.trim() === q && document.activeElement === input) pintar(q, r);
    } catch {
      /* sin conexión o cancelada: no se muestra nada */
    }
  };

  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(pedir, 140);
  });
  input.addEventListener('focus', () => input.value.trim().length >= 2 && pedir());
  input.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'ArrowDown') (e.preventDefault(), marcar(activo + 1));
    else if (e.key === 'ArrowUp') (e.preventDefault(), marcar(activo - 1));
    else if (e.key === 'Escape') cerrar();
    else if (e.key === 'Enter' && activo >= 0) {
      e.preventDefault();
      location.href = opciones()[activo].href;
    }
  });
  document.addEventListener('pointerdown', (e) => !form.contains(e.target as Node) && cerrar());
}

document.querySelectorAll<HTMLInputElement>('input[data-sugerir]').forEach(crear);
