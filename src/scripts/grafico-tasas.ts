export {};
/**
 * Gráfico interactivo de tasas de cambio (SVG propio, sin librerías).
 * - Línea de 2 px con área suave, eje de valores a la derecha, rejilla tenue.
 * - Cruz que sigue al dedo/ratón y se ajusta al punto más cercano; tooltip con valor y fecha.
 * - Teclado: flechas para moverse por los puntos.
 * - Al cambiar de moneda o rango, mantiene el dibujo anterior atenuado mientras carga.
 */
type P = [string, number];
const NS = 'http://www.w3.org/2000/svg';
const TZ = 'America/Havana';

const fmtValor = (v: number) => v.toLocaleString('es-ES', { maximumFractionDigits: v < 100 ? 2 : 0 });
const fmtFecha = (ts: string, rango: string) => {
  const d = new Date(ts);
  const o: Intl.DateTimeFormatOptions =
    rango === '1d'
      ? { hour: '2-digit', minute: '2-digit', timeZone: TZ }
      : rango === '1s' || rango === '1m'
        ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: TZ }
        : { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ };
  return new Intl.DateTimeFormat('es-ES', o).format(d);
};
const fmtEje = (t: number, rango: string, span: number) => {
  const d = new Date(t);
  const o: Intl.DateTimeFormatOptions =
    rango === '1d' || span < 2 * 86400_000
      ? { hour: '2-digit', minute: '2-digit', timeZone: TZ }
      : span < 120 * 86400_000
        ? { day: 'numeric', month: 'short', timeZone: TZ }
        : { month: 'short', year: '2-digit', timeZone: TZ };
  return new Intl.DateTimeFormat('es-ES', o).format(d).replace('.', '');
};

function bonitos(min: number, max: number, n = 4) {
  const span = max - min || Math.abs(max) || 1;
  const paso0 = span / n;
  const mag = 10 ** Math.floor(Math.log10(paso0));
  const paso = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((x) => x >= paso0) ?? 10 * mag;
  const ini = Math.floor(min / paso) * paso;
  const fin = Math.ceil(max / paso) * paso;
  const out: number[] = [];
  for (let v = ini; v <= fin + paso / 2; v += paso) out.push(Number(v.toFixed(6)));
  return out;
}

/** appendChild de varios nodos (evita el choque de tipos de append con los tipos del servidor) */
const add = (padre: Node, ...hijos: Node[]) => hijos.forEach((h) => padre.appendChild(h));

const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
};

function montar(caja: HTMLElement) {
  const lienzo = caja.querySelector<HTMLElement>('[data-lienzo]')!;
  const tip = caja.querySelector<HTMLElement>('[data-tip]')!;
  const vacio = caja.querySelector<HTMLElement>('[data-vacio]')!;
  const tabla = caja.querySelector<HTMLTableSectionElement>('[data-tabla]');
  let moneda = caja.dataset.moneda ?? 'USD';
  let rango = caja.dataset.rango ?? '1m';
  let puntos: P[] = JSON.parse(caja.dataset.inicial ?? '[]');
  let ref: number | null = caja.dataset.base ? Number(caja.dataset.base) : null;
  const cache = new Map<string, { puntos: P[]; base: number | null }>([[`${moneda}:${rango}`, { puntos, base: ref }]]);
  let foco = -1;
  let geom: { x: (t: number) => number; y: (v: number) => number; ts: number[] } | null = null;

  const actualizarResumen = () => {
    const set = (sel: string, txt: string, cls?: string) => {
      const n = caja.querySelector<HTMLElement>(sel);
      if (!n) return;
      n.textContent = txt;
      if (cls !== undefined) n.className = cls;
    };
    // Variación respecto al cierre anterior al periodo (como en los mercados); si no hay, respecto al primer punto
    if (puntos.length >= 1 && ref !== null) {
      const fin0 = puntos[puntos.length - 1][1];
      const dif0 = fin0 - ref;
      const pct0 = (dif0 / ref) * 100;
      set('[data-cambio]', `${dif0 > 0 ? '▲ +' : dif0 < 0 ? '▼ ' : '■ '}${fmtValor(dif0)} (${pct0 > 0 ? '+' : ''}${pct0.toFixed(1).replace('.', ',')} %)`, dif0 > 0 ? 'up' : dif0 < 0 ? 'down' : 'flat');
      const vals0 = puntos.map((p) => p[1]);
      set('[data-min]', fmtValor(Math.min(...vals0)));
      set('[data-max]', fmtValor(Math.max(...vals0)));
      return;
    }
    if (puntos.length < 2) {
      set('[data-cambio]', '—', 'flat');
      set('[data-min]', puntos.length ? fmtValor(puntos[0][1]) : '—');
      set('[data-max]', puntos.length ? fmtValor(puntos[0][1]) : '—');
      return;
    }
    const ini = puntos[0][1];
    const fin = puntos[puntos.length - 1][1];
    const dif = fin - ini;
    const pct = (dif / ini) * 100;
    const signo = dif > 0 ? '▲ +' : dif < 0 ? '▼ ' : '■ ';
    set('[data-cambio]', `${signo}${fmtValor(dif)} (${pct > 0 ? '+' : ''}${pct.toFixed(1).replace('.', ',')} %)`, dif > 0 ? 'up' : dif < 0 ? 'down' : 'flat');
    const vals = puntos.map((p) => p[1]);
    set('[data-min]', fmtValor(Math.min(...vals)));
    set('[data-max]', fmtValor(Math.max(...vals)));
  };

  const pintarTabla = () => {
    if (!tabla) return;
    tabla.replaceChildren();
    for (const [ts, v] of [...puntos].reverse().slice(0, 200)) {
      const tr = document.createElement('tr');
      const a = document.createElement('td');
      a.textContent = fmtFecha(ts, rango === '1d' ? '1s' : rango);
      const b = document.createElement('td');
      b.textContent = fmtValor(v);
      add(tr, a, b);
      tabla.appendChild(tr);
    }
  };

  const dibujar = () => {
    lienzo.replaceChildren();
    tip.hidden = true;
    vacio.hidden = puntos.length >= 1;
    actualizarResumen();
    pintarTabla();
    if (puntos.length < 1) {
      geom = null;
      return;
    }
    const W = lienzo.clientWidth || 600;
    const H = lienzo.clientHeight || 300;
    const m = { t: 14, r: 54, b: 26, l: 4 };
    const ts = puntos.map((p) => Date.parse(p[0]));
    const vals = puntos.map((p) => p[1]);
    let lo = Math.min(...vals);
    let hi = Math.max(...vals);
    const pad = (hi - lo) * 0.12 || hi * 0.02 || 1;
    lo -= pad;
    hi += pad;
    const ticks = bonitos(lo, hi, 4).filter((v) => v >= lo && v <= hi);
    // Un solo punto: se centra en una ventana de ±12 h
    const t0 = ts.length > 1 ? ts[0] : ts[0] - 12 * 3600_000;
    const t1 = ts.length > 1 ? ts[ts.length - 1] : ts[0] + 12 * 3600_000;
    const x = (t: number) => m.l + ((t - t0) / (t1 - t0 || 1)) * (W - m.l - m.r);
    const y = (v: number) => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b);
    geom = { x, y, ts };

    const svg = el('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Evolución del ${moneda} en CUP` });
    const defs = el('defs');
    const grad = el('linearGradient', { id: `g-${moneda}`, x1: 0, y1: 0, x2: 0, y2: 1 });
    add(grad, el('stop', { offset: '0', 'stop-color': 'var(--accent)', 'stop-opacity': 0.18 }), el('stop', { offset: '1', 'stop-color': 'var(--accent)', 'stop-opacity': 0 }));
    add(defs, grad);
    add(svg, defs);

    // Rejilla y eje de valores (a la derecha, como en los mercados)
    for (const v of ticks) {
      const yy = Math.round(y(v)) + 0.5;
      add(svg, el('line', { x1: m.l, x2: W - m.r, y1: yy, y2: yy, class: 'gt-grid' }));
      const t = el('text', { x: W - m.r + 8, y: yy + 4, class: 'gt-eje' });
      t.textContent = fmtValor(v);
      add(svg, t);
    }
    // Eje de tiempo: 4–6 etiquetas
    const nEt = Math.max(2, Math.min(6, Math.floor((W - m.r) / 110)));
    if (ts.length === 1) {
      const tx = el('text', { x: x(ts[0]), y: H - 6, class: 'gt-eje', 'text-anchor': 'middle' });
      tx.textContent = fmtFecha(puntos[0][0], rango === '1d' ? '1s' : rango);
      add(svg, tx);
    }
    for (let i = 0; i < (ts.length > 1 ? nEt : 0); i++) {
      const t = t0 + ((t1 - t0) * i) / (nEt - 1);
      const tx = el('text', { x: x(t), y: H - 6, class: 'gt-eje', 'text-anchor': i === 0 ? 'start' : i === nEt - 1 ? 'end' : 'middle' });
      tx.textContent = fmtEje(t, rango, t1 - t0);
      add(svg, tx);
    }

    const d = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(ts[i]).toFixed(1)},${y(p[1]).toFixed(1)}`).join('');
    if (ts.length > 1) add(svg, el('path', { d: `${d}L${x(t1).toFixed(1)},${H - m.b}L${x(t0).toFixed(1)},${H - m.b}Z`, fill: `url(#g-${moneda})` }));
    if (ts.length > 1) add(svg, el('path', { d, class: 'gt-linea' }));
    // Datos espaciados: cada lectura real se marca con un punto
    if (ts.length > 1 && ts.length <= 60) {
      for (let i = 0; i < ts.length - 1; i++) add(svg, el('circle', { cx: x(ts[i]), cy: y(vals[i]), r: 2.5, class: 'gt-dato' }));
    }
    // Último valor
    const ux = x(ts[ts.length - 1]);
    const uy = y(vals[vals.length - 1]);
    add(svg, el('circle', { cx: ux, cy: uy, r: 4, class: 'gt-ultimo' }));

    // Capa de interacción
    const guia = el('line', { y1: m.t, y2: H - m.b, class: 'gt-guia', visibility: 'hidden' });
    const punto = el('circle', { r: 5, class: 'gt-punto', visibility: 'hidden' });
    add(svg, guia, punto);
    lienzo.appendChild(svg);

    const mostrar = (i: number) => {
      foco = i;
      const px = x(ts[i]);
      const py = y(vals[i]);
      guia.setAttribute('x1', String(px));
      guia.setAttribute('x2', String(px));
      guia.setAttribute('visibility', 'visible');
      punto.setAttribute('cx', String(px));
      punto.setAttribute('cy', String(py));
      punto.setAttribute('visibility', 'visible');
      tip.hidden = false;
      tip.querySelector('strong')!.textContent = `${fmtValor(vals[i])} CUP`;
      tip.querySelector('span')!.textContent = fmtFecha(puntos[i][0], rango);
      const tw = tip.offsetWidth;
      const izq = Math.min(Math.max(px - tw / 2, 0), W - tw);
      tip.style.transform = `translate(${izq}px, ${Math.max(0, py - 58)}px)`;
    };
    const ocultar = () => {
      guia.setAttribute('visibility', 'hidden');
      punto.setAttribute('visibility', 'hidden');
      tip.hidden = true;
    };
    const cercano = (cx: number) => {
      // búsqueda binaria del punto más cercano en el eje X
      let a = 0;
      let b = ts.length - 1;
      while (b - a > 1) {
        const mid = (a + b) >> 1;
        if (x(ts[mid]) < cx) a = mid;
        else b = mid;
      }
      return Math.abs(x(ts[a]) - cx) <= Math.abs(x(ts[b]) - cx) ? a : b;
    };
    svg.addEventListener('pointermove', (e) => mostrar(cercano(e.clientX - svg.getBoundingClientRect().left)));
    svg.addEventListener('pointerdown', (e) => mostrar(cercano(e.clientX - svg.getBoundingClientRect().left)));
    svg.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && ocultar());
    lienzo.onkeydown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const i = foco < 0 ? ts.length - 1 : Math.min(ts.length - 1, Math.max(0, foco + (e.key === 'ArrowRight' ? 1 : -1)));
        mostrar(i);
      } else if (e.key === 'Escape') ocultar();
    };
  };

  const cargar = async () => {
    const k = `${moneda}:${rango}`;
    caja.classList.add('cargando');
    try {
      if (!cache.has(k)) {
        const r = await fetch(`/api/tasas?moneda=${encodeURIComponent(moneda)}&rango=${rango}`);
        const j = (await r.json()) as { puntos: P[]; base: number | null };
        cache.set(k, { puntos: j.puntos, base: j.base ?? null });
      }
      ({ puntos, base: ref } = cache.get(k)!);
      foco = -1;
      dibujar();
    } catch {
      /* sin conexión: se mantiene el gráfico anterior */
    } finally {
      caja.classList.remove('cargando');
    }
  };

  caja.querySelectorAll<HTMLButtonElement>('[data-r]').forEach((b) =>
    b.addEventListener('click', () => {
      rango = b.dataset.r!;
      caja.querySelectorAll('[data-r]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      cargar();
    }),
  );
  document.querySelectorAll<HTMLButtonElement>(`[data-moneda-de="${caja.id}"]`).forEach((b) =>
    b.addEventListener('click', () => {
      moneda = b.dataset.m!;
      document.querySelectorAll(`[data-moneda-de="${caja.id}"]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const titulo = caja.querySelector('[data-titulo]');
      if (titulo) titulo.textContent = b.dataset.nombre ?? moneda;
      cargar();
    }),
  );
  let ancho = 0;
  new ResizeObserver(() => {
    if (lienzo.clientWidth !== ancho) {
      ancho = lienzo.clientWidth;
      dibujar();
    }
  }).observe(lienzo);
}

document.querySelectorAll<HTMLElement>('[data-grafico]').forEach(montar);
