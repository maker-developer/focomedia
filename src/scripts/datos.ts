export {};
/**
 * Dibuja los conjuntos de datos: series (líneas), barras y elecciones.
 * Se activa en cualquier elemento [data-dato]; si trae data-json lo usa directamente
 * (página propia) y si no, lo pide a /api/datos/<slug> (insertado en noticias).
 * Las elecciones en directo se actualizan solas cada 30 s.
 */
type Cfg = {
  candidatos?: { id: string; nombre: string; partido?: string | null; color?: string | null }[];
  territorios?: { id: string; nombre: string }[];
  series?: { id: string; nombre: string; color?: string | null }[];
  umbral?: number | null;
};
type Dato = {
  slug: string;
  tipo: 'serie' | 'barras' | 'elecciones';
  titulo: string;
  subtitulo?: string | null;
  unidad?: string | null;
  fuente?: string | null;
  enDirecto: boolean;
  actualizado: string;
  config: Cfg;
  resultados: any;
  series?: { id: string; puntos: [string, number][] }[];
};

const NS = 'http://www.w3.org/2000/svg';
const TZ = 'America/Havana';
const CLARO = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
const OSCURO = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'];
const oscuro = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};
const color = (i: number, propio?: string | null) => propio || (oscuro() ? OSCURO : CLARO)[i % 8];
const num = (v: number, dec = 0) => v.toLocaleString('es-ES', { maximumFractionDigits: dec, minimumFractionDigits: 0 });
const pct = (v: number) => `${num(v, 1)} %`;
const hora = (s: string) => new Intl.DateTimeFormat('es-ES', { timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(s));
const fecha = (s: string) => new Intl.DateTimeFormat('es-ES', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(s));

/** Crea elementos con texto seguro (textContent, nunca innerHTML con datos) */
function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', texto?: string, attrs: Record<string, string> = {}) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texto !== undefined) e.textContent = texto;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}
const s = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
};
const add = (p: Node, ...hs: Node[]) => hs.forEach((x) => p.appendChild(x));

function cabecera(d: Dato) {
  const cab = h('header', 'dt-cab');
  const fila = h('div', 'dt-fila');
  add(fila, h('h3', 'dt-tit', d.titulo));
  if (d.enDirecto) {
    const v = h('span', 'dt-vivo', 'En directo');
    v.insertBefore(h('i'), v.firstChild);
    add(fila, v);
  }
  add(cab, fila);
  if (d.subtitulo) add(cab, h('p', 'dt-sub', d.subtitulo));
  return cab;
}
function pie(d: Dato, extra?: string) {
  const p = h('p', 'dt-pie', [extra, d.fuente ? `Fuente: ${d.fuente}` : '', `Actualizado: ${hora(d.actualizado)}`].filter(Boolean).join(' · '));
  return p;
}
function tablaVista(cabeceras: string[], filas: string[][]) {
  const det = h('details', 'dt-tabla');
  add(det, h('summary', '', 'Datos'));
  const t = h('table');
  const th = h('tr');
  cabeceras.forEach((c) => add(th, h('th', '', c)));
  const thead = h('thead');
  add(thead, th);
  const tb = h('tbody');
  filas.forEach((f) => {
    const tr = h('tr');
    f.forEach((c) => add(tr, h('td', '', c)));
    add(tb, tr);
  });
  add(t, thead, tb);
  add(det, t);
  return det;
}

/* ============================ Series ============================ */
function serie(caja: HTMLElement, d: Dato) {
  const series = (d.series ?? []).filter((x) => x.puntos.length);
  const nombres = new Map((d.config.series ?? []).map((x, i) => [x.id, { nombre: x.nombre, color: color(i, x.color) }]));
  series.forEach((x, i) => !nombres.has(x.id) && nombres.set(x.id, { nombre: x.id, color: color(nombres.size + i) }));
  add(caja, cabecera(d));
  if (series.length > 1) {
    const ley = h('ul', 'dt-ley');
    series.forEach((x) => {
      const li = h('li', '', nombres.get(x.id)!.nombre);
      const k = h('i', 'dt-key');
      k.style.background = nombres.get(x.id)!.color;
      li.insertBefore(k, li.firstChild);
      add(ley, li);
    });
    add(caja, ley);
  }
  const area = h('div', 'dt-area');
  const lienzo = h('div', 'dt-lienzo', undefined, { tabindex: '0', role: 'img', 'aria-label': d.titulo });
  const tip = h('div', 'dt-tip');
  tip.hidden = true;
  add(area, lienzo, tip);
  add(caja, area);
  if (!series.length) {
    add(area, h('p', 'dt-vacio', 'Sin datos.'));
    add(caja, pie(d));
    return;
  }
  const dibujar = () => {
    lienzo.replaceChildren();
    const W = lienzo.clientWidth || 600;
    const H = lienzo.clientHeight || 300;
    const m = { t: 12, r: series.length <= 4 ? 56 : 12, b: 26, l: 4 };
    const xs = series.flatMap((x) => x.puntos.map((p) => Date.parse(p[0])));
    const ys = series.flatMap((x) => x.puntos.map((p) => p[1]));
    const t0 = Math.min(...xs);
    const t1 = Math.max(...xs) === t0 ? t0 + 86400_000 : Math.max(...xs);
    let lo = Math.min(...ys);
    let hi = Math.max(...ys);
    const pad = (hi - lo) * 0.1 || Math.abs(hi) * 0.05 || 1;
    lo -= pad;
    hi += pad;
    const x = (t: number) => m.l + ((t - t0) / (t1 - t0)) * (W - m.l - m.r);
    const y = (v: number) => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b);
    const svg = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` });
    // rejilla
    const paso = Math.pow(10, Math.floor(Math.log10((hi - lo) / 4)));
    const pasoB = [1, 2, 2.5, 5, 10].map((k) => k * paso).find((k) => (hi - lo) / k <= 5) ?? paso * 10;
    for (let v = Math.ceil(lo / pasoB) * pasoB; v <= hi; v += pasoB) {
      add(svg, s('line', { x1: m.l, x2: W - m.r, y1: Math.round(y(v)) + 0.5, y2: Math.round(y(v)) + 0.5, class: 'dt-grid' }));
      const t = s('text', { x: m.l, y: y(v) - 4, class: 'dt-eje' });
      t.textContent = num(v, pasoB < 1 ? 2 : 0);
      add(svg, t);
    }
    [t0, (t0 + t1) / 2, t1].forEach((t, i) => {
      const tx = s('text', { x: x(t), y: H - 6, class: 'dt-eje', 'text-anchor': ['start', 'middle', 'end'][i] });
      tx.textContent = fecha(new Date(t).toISOString());
      add(svg, tx);
    });
    // líneas + etiqueta directa al final (≤ 4 series)
    series.forEach((se) => {
      const c = nombres.get(se.id)!.color;
      const dPath = se.puntos.map((p, i) => `${i ? 'L' : 'M'}${x(Date.parse(p[0])).toFixed(1)},${y(p[1]).toFixed(1)}`).join('');
      add(svg, s('path', { d: dPath, fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
      const u = se.puntos[se.puntos.length - 1];
      add(svg, s('circle', { cx: x(Date.parse(u[0])), cy: y(u[1]), r: 4, fill: c, stroke: 'var(--card)', 'stroke-width': 2 }));
      if (series.length <= 4) {
        const et = s('text', { x: x(Date.parse(u[0])) + 8, y: y(u[1]) + 4, class: 'dt-et' });
        // La leyenda nombra cada línea; al final solo el último valor
        et.textContent = num(u[1], 2);
        add(svg, et);
      }
    });
    const guia = s('line', { y1: m.t, y2: H - m.b, class: 'dt-guia', visibility: 'hidden' });
    add(svg, guia);
    add(lienzo, svg);
    const todos = [...new Set(xs)].sort((a, b) => a - b);
    const mostrar = (cx: number) => {
      let best = todos[0];
      for (const t of todos) if (Math.abs(x(t) - cx) < Math.abs(x(best) - cx)) best = t;
      guia.setAttribute('x1', String(x(best)));
      guia.setAttribute('x2', String(x(best)));
      guia.setAttribute('visibility', 'visible');
      tip.replaceChildren(h('span', 'dt-tip-f', fecha(new Date(best).toISOString())));
      series.forEach((se) => {
        let p = se.puntos[0];
        for (const q of se.puntos) if (Math.abs(Date.parse(q[0]) - best) < Math.abs(Date.parse(p[0]) - best)) p = q;
        const row = h('span', 'dt-tip-r');
        const k = h('i', 'dt-lk');
        k.style.background = nombres.get(se.id)!.color;
        add(row, k, h('strong', '', `${num(p[1], 2)}${d.unidad ? ` ${d.unidad}` : ''}`), h('span', '', series.length > 1 ? nombres.get(se.id)!.nombre : ''));
        add(tip, row);
      });
      tip.hidden = false;
      const tw = tip.offsetWidth;
      tip.style.transform = `translate(${Math.min(Math.max(x(best) - tw / 2, 0), W - tw)}px, 0)`;
    };
    svg.addEventListener('pointermove', (e) => mostrar(e.clientX - svg.getBoundingClientRect().left));
    svg.addEventListener('pointerdown', (e) => mostrar(e.clientX - svg.getBoundingClientRect().left));
    svg.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') {
        tip.hidden = true;
        guia.setAttribute('visibility', 'hidden');
      }
    });
  };
  dibujar();
  new ResizeObserver(() => dibujar()).observe(lienzo);
  add(
    caja,
    tablaVista(
      ['Fecha', ...series.map((x) => nombres.get(x.id)!.nombre)],
      [...new Set(series.flatMap((x) => x.puntos.map((p) => p[0])))].sort().reverse().slice(0, 300).map((f) => [fecha(f), ...series.map((x) => {
        const p = x.puntos.find((q) => q[0] === f);
        return p ? num(p[1], 2) : '—';
      })]),
    ),
    pie(d),
  );
}

/* ============================ Barras ============================ */
function barras(caja: HTMLElement, d: Dato) {
  const r = d.resultados as { items?: { id: string; etiqueta: string; valor: number; color?: string | null }[]; nota?: string | null; corte?: string | null };
  const items = r.items ?? [];
  add(caja, cabecera(d));
  const max = Math.max(...items.map((i) => Math.abs(i.valor)), 1);
  const lista = h('ul', 'dt-barras');
  items.forEach((it) => {
    const li = h('li', 'dt-b', undefined, { tabindex: '0' });
    const val = `${num(it.valor, 1)}${d.unidad ? ` ${d.unidad}` : ''}`;
    li.setAttribute('aria-label', `${it.etiqueta}: ${val}`);
    const barra = h('span', 'dt-b-barra');
    const relleno = h('span', 'dt-b-rel');
    relleno.style.width = `${(Math.abs(it.valor) / max) * 100}%`;
    relleno.style.background = it.color || 'var(--accent)';
    add(barra, relleno);
    add(li, h('span', 'dt-b-et', it.etiqueta), barra, h('strong', 'dt-b-val', val));
    add(lista, li);
  });
  add(caja, lista);
  add(caja, pie(d, r.nota ?? undefined));
}

/* ============================ Elecciones ============================ */
function elecciones(caja: HTMLElement, d: Dato) {
  const r = d.resultados as {
    escrutado?: number;
    participacion?: number | null;
    corte?: string;
    total?: { id: string; votos: number; pct: number }[];
    ganador?: string | null;
    territorios?: { id: string; escrutado?: number | null; resultados: { id: string; votos: number; pct: number }[]; ganador?: string | null }[];
  };
  const cands = d.config.candidatos ?? [];
  const info = new Map(cands.map((c, i) => [c.id, { ...c, col: color(i, c.color) }]));
  (r.total ?? []).forEach((t, i) => !info.has(t.id) && info.set(t.id, { id: t.id, nombre: t.id, partido: null, color: null, col: color(cands.length + i) }));
  add(caja, cabecera(d));

  // Escrutinio
  const esc = h('div', 'el-esc');
  const lab = h('div', 'el-esc-l');
  add(lab, h('strong', '', `${num(r.escrutado ?? 0, 1)} %`), h('span', '', ' escrutado'));
  if (r.participacion != null) add(lab, h('span', 'el-part', ` · Participación ${pct(r.participacion)}`));
  const bar = h('div', 'el-esc-b');
  const fill = h('span');
  fill.style.width = `${Math.min(100, r.escrutado ?? 0)}%`;
  add(bar, fill);
  add(esc, lab, bar);
  add(caja, esc);

  // Candidatos
  const total = [...(r.total ?? [])].sort((a, b) => b.votos - a.votos);
  const lista = h('ol', 'el-cands');
  total.forEach((t) => {
    const c = info.get(t.id)!;
    const li = h('li', 'el-c' + (r.ganador === t.id ? ' gana' : ''), undefined, { tabindex: '0' });
    const k = h('i', 'el-key');
    k.style.background = c.col;
    const nom = h('div', 'el-nom');
    add(nom, k, h('strong', '', c.nombre));
    if (c.partido) add(nom, h('span', 'el-par', c.partido));
    if (r.ganador === t.id) add(nom, h('span', 'el-gana', '✓ Ganador'));
    const barra = h('div', 'el-barra');
    const rel = h('span');
    rel.style.width = `${t.pct}%`;
    rel.style.background = c.col;
    add(barra, rel);
    if (d.config.umbral) {
      const u = h('i', 'el-umbral', undefined, { title: `Umbral: ${d.config.umbral} %` });
      u.style.left = `${d.config.umbral}%`;
      add(barra, u);
    }
    const nums = h('div', 'el-nums');
    add(nums, h('strong', '', pct(t.pct)), h('span', '', `${num(t.votos)} votos`));
    add(li, nom, barra, nums);
    add(lista, li);
  });
  add(caja, lista);

  // Territorios
  const terrs = r.territorios ?? [];
  if (terrs.length) {
    const nombresT = new Map((d.config.territorios ?? []).map((t) => [t.id, t.nombre]));
    const sec = h('section', 'el-terr');
    const cabT = h('div', 'el-terr-cab');
    add(cabT, h('h4', '', 'Por territorio'));
    let filtro: HTMLInputElement | null = null;
    if (terrs.length > 12) {
      filtro = h('input', 'el-filtro', undefined, { type: 'search', placeholder: 'Buscar…', 'aria-label': 'Buscar territorio' });
      add(cabT, filtro);
    }
    add(sec, cabT);
    const grid = h('ul', 'el-grid');
    terrs.forEach((t) => {
      const lider = [...t.resultados].sort((a, b) => b.votos - a.votos)[0];
      const c = lider ? info.get(lider.id) : null;
      const li = h('li', 'el-t', undefined, { 'data-n': (nombresT.get(t.id) ?? t.id).toLowerCase() });
      if (c) li.style.setProperty('--c', c.col);
      add(li, h('strong', 'el-t-n', nombresT.get(t.id) ?? t.id));
      if (c && lider) add(li, h('span', 'el-t-l', `${t.ganador ? '✓ ' : ''}${c.nombre} ${pct(lider.pct)}`));
      if (t.escrutado != null) add(li, h('span', 'el-t-e', `${num(t.escrutado, 1)} % escrutado`));
      add(grid, li);
    });
    add(sec, grid);
    filtro?.addEventListener('input', () => {
      const q = filtro!.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      grid.querySelectorAll<HTMLElement>('.el-t').forEach((li) => (li.hidden = !!q && !(li.dataset.n ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q)));
    });
    add(caja, sec);
  }
  add(
    caja,
    tablaVista(['Candidato', 'Votos', '%'], total.map((t) => [info.get(t.id)!.nombre, num(t.votos), pct(t.pct)])),
    pie(d, r.corte ? `Corte: ${hora(r.corte)}` : undefined),
  );
}

/* ============================ Montaje ============================ */
const DIBUJA = { serie, barras, elecciones };

async function montar(caja: HTMLElement) {
  const pedir = async (): Promise<Dato | null> => {
    if (caja.dataset.json && !caja.dataset.cargado) {
      caja.dataset.cargado = '1';
      return JSON.parse(caja.dataset.json) as Dato;
    }
    const r = await fetch(`/api/datos/${encodeURIComponent(caja.dataset.dato ?? '')}`);
    return r.ok ? ((await r.json()) as Dato) : null;
  };
  const pintar = (d: Dato) => {
    const nuevo = h('div', `dt dt-${d.tipo}`);
    DIBUJA[d.tipo]?.(nuevo, d);
    caja.replaceChildren(nuevo);
  };
  try {
    const d = await pedir();
    if (!d) return;
    pintar(d);
    if (d.enDirecto) {
      setInterval(async () => {
        if (document.hidden) return;
        caja.classList.add('dt-cargando');
        const n = await pedir().catch(() => null);
        caja.classList.remove('dt-cargando');
        if (n) pintar(n);
      }, 30_000);
    }
  } catch {
    /* sin conexión: queda el enlace de respaldo */
  }
}

const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        io.unobserve(e.target);
        montar(e.target as HTMLElement);
      }
    }),
  { rootMargin: '400px' },
);
document.querySelectorAll<HTMLElement>('[data-dato]').forEach((c) => io.observe(c));
