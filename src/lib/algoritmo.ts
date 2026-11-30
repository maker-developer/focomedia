/**
 * Algoritmo de Al Blanco News
 * ------------------------------------------------------------------
 * Decide el orden de la portada, «Lo más leído», «Sigue leyendo» y la
 * búsqueda combinando cuatro ingredientes:
 *
 *   puntuación = frescura × criterio editorial × interés del público × calidad
 *
 * y después aplica DIVERSIDAD (que no salgan tres piezas del mismo tema
 * o de la misma sección juntas).
 *
 * Principios:
 *  - El criterio editorial manda (destacado / urgente), pero el público
 *    puede subir una pieza que interesa de verdad.
 *  - Se premia la LECTURA REAL, no el clic: una visita que lee el texto vale
 *    3 veces más que una que entra y se va (antídoto contra el clickbait).
 *  - Nada personal: solo cifras agregadas por artículo y hora.
 */
import type { Noticia, Tipo } from './news';

/* ======================= Parámetros ======================= */

/** Valor de cada señal del público */
export const PESOS = { vista: 1, lectura: 3, compartido: 6 } as const;

/** El interés del público se reduce a la mitad cada 12 horas */
const VIDA_MEDIA_INTERES_H = 12;

/** Cuánto «aguanta» cada formato en portada (horas hasta perder la mitad de su frescura) */
const VIDA_MEDIA_TIPO: Record<Tipo, number> = {
  'en-vivo': 8,
  noticia: 20,
  opinion: 48,
  analisis: 60,
  entrevista: 72,
  reportaje: 96,
  explicador: 120,
  video: 24,
  galeria: 48,
  verificacion: 72,
};

/** Peso del criterio editorial */
const EDITORIAL = { destacado: 2.2, urgente: 1.4, tendencia: 1.2 } as const;

/** Ventana de señales que se tiene en cuenta */
export const VENTANA_H = 72;

/* ======================= Señales ======================= */

export interface Senal {
  /** Interés ponderado y con caducidad (vistas + 3·lecturas + 6·compartidos) */
  interes: number;
  vistas: number;
  lecturas: number;
  compartidos: number;
  /** Interés de las últimas 3 horas y de las 21 anteriores (para detectar lo que sube) */
  ultimas3h: number;
  previas21h: number;
}

const vacia = (): Senal => ({ interes: 0, vistas: 0, lecturas: 0, compartidos: 0, ultimas3h: 0, previas21h: 0 });

type Mapa = Map<number, Senal>;
let memo: { t: number; datos: Mapa } | null = null;

/** Señales de las últimas 72 h por artículo (se reutilizan 60 s dentro de cada servidor) */
export async function getSenales(db: D1Database): Promise<Mapa> {
  if (memo && Date.now() - memo.t < 60_000) return memo.datos;
  const desde = new Date(Date.now() - VENTANA_H * 3600_000).toISOString().slice(0, 13);
  let filas: { noticia_id: number; hora: string; vistas: number; lecturas: number; compartidos: number }[] = [];
  try {
    filas = (await db.prepare('SELECT noticia_id, hora, vistas, lecturas, compartidos FROM actividad WHERE hora >= ?').bind(desde).all<(typeof filas)[number]>()).results;
  } catch {
    filas = []; // sin tabla (entorno sin migrar): el algoritmo funciona solo con frescura y criterio editorial
  }
  const ahora = Date.now();
  const datos: Mapa = new Map();
  for (const f of filas) {
    const s = datos.get(f.noticia_id) ?? vacia();
    const edadH = Math.max(0, (ahora - Date.parse(`${f.hora}:30:00Z`)) / 3600_000);
    const bruto = f.vistas * PESOS.vista + f.lecturas * PESOS.lectura + f.compartidos * PESOS.compartido;
    s.interes += bruto * Math.pow(0.5, edadH / VIDA_MEDIA_INTERES_H);
    s.vistas += f.vistas;
    s.lecturas += f.lecturas;
    s.compartidos += f.compartidos;
    if (edadH < 3) s.ultimas3h += bruto;
    else if (edadH < 24) s.previas21h += bruto;
    datos.set(f.noticia_id, s);
  }
  memo = { t: ahora, datos };
  return datos;
}

/** Olvida la memoria de señales (tras cambios que deben verse al momento) */
export const olvidarSenales = () => (memo = null);

/* ======================= Factores ======================= */

const edadHoras = (n: Noticia) => Math.max(0, (Date.now() - n.data.fecha.getTime()) / 3600_000);

/** 1 = recién publicada; 0,5 = ha pasado su vida media */
export function frescura(n: Noticia) {
  const vida = (VIDA_MEDIA_TIPO[n.data.tipo] ?? 20) * (n.data.urgente ? 1.5 : 1);
  return Math.pow(0.5, edadHoras(n) / vida);
}

export function editorial(n: Noticia) {
  let f = 1;
  if (n.data.destacado) f *= EDITORIAL.destacado;
  if (n.data.urgente) f *= EDITORIAL.urgente;
  if (n.data.tendencia) f *= EDITORIAL.tendencia;
  return f;
}

/**
 * Tasa de lectura real suavizada (estimador bayesiano): con pocas visitas
 * se parte del 30 % habitual y solo los datos abundantes mueven la cifra.
 */
export function tasaLectura(s?: Senal) {
  const K = 10;
  const PREVIA = 0.3;
  return ((s?.lecturas ?? 0) + PREVIA * K) / ((s?.vistas ?? 0) + K);
}

/** Calidad: lectura real, foto propia, fuentes citadas y extensión suficiente */
export function calidad(n: Noticia, s?: Senal) {
  let f = Math.min(1.25, Math.max(0.85, 0.85 + 0.6 * tasaLectura(s)));
  if (n.data.imagen) f *= 1.08;
  if (n.data.fuentes.length) f *= 1.05;
  if (n.data.palabras && n.data.palabras < 150) f *= 0.9;
  return f;
}

/** Interés del público relativo al resto del sitio (escala logarítmica: nadie arrasa por fuerza bruta) */
export function interes(s: Senal | undefined, referencia: number) {
  if (!s || s.interes <= 0) return 1;
  return 1 + 0.35 * Math.log2(1 + s.interes / Math.max(8, referencia));
}

/** Referencia = mediana del interés de los artículos con actividad */
export function referencia(senales: Mapa) {
  const v = [...senales.values()].map((s) => s.interes).filter((x) => x > 0).sort((a, b) => a - b);
  return v.length ? v[Math.floor(v.length / 2)] : 8;
}

/** ¿Está subiendo con fuerza? (interés de las últimas 3 h muy por encima de su ritmo previo) */
export function enAlza(s?: Senal) {
  if (!s || s.ultimas3h < 12) return false;
  const ritmoPrevio = (s.previas21h / 21) * 3;
  return s.ultimas3h > 2 * ritmoPrevio + 6;
}

/* ======================= Puntuaciones ======================= */

export interface Contexto {
  senales: Mapa;
  ref: number;
}

export async function contexto(db: D1Database): Promise<Contexto> {
  const senales = await getSenales(db);
  return { senales, ref: referencia(senales) };
}

/** Puntuación de portada */
export function puntuacion(n: Noticia, cx: Contexto) {
  const s = cx.senales.get(n.nid);
  return frescura(n) * editorial(n) * interes(s, cx.ref) * calidad(n, s);
}

/** Desglose (para el panel) */
export function desglose(n: Noticia, cx: Contexto) {
  const s = cx.senales.get(n.nid);
  return {
    total: puntuacion(n, cx),
    frescura: frescura(n),
    editorial: editorial(n),
    interes: interes(s, cx.ref),
    calidad: calidad(n, s),
    tasa: tasaLectura(s),
    enAlza: enAlza(s),
    senal: s ?? vacia(),
  };
}

/* ======================= Diversidad ======================= */

const VACIAS = new Set(
  'para como pero sobre entre desde hasta tras ante bajo segun durante mediante contra este esta estos estas ese esa eso aquel otra otro otros otras todo toda todos todas cuba cubano cubana cubanos cubanas tras nuevo nueva nuevos nuevas mas menos muy ya hay han ser sus son fue era sido tiene tienen dice dicen anos año años dias cada donde cuando quien porque'.split(
    ' ',
  ),
);

/** Palabras significativas de un título */
export function palabrasClave(t: string) {
  return new Set(
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9ñ\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !VACIAS.has(w)),
  );
}

const jaccard = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) return 0;
  let i = 0;
  for (const x of a) if (b.has(x)) i++;
  return i / (a.size + b.size - i);
};

/** Parecido temático entre dos piezas (etiquetas y palabras del título) */
export function parecido(a: Noticia, b: Noticia) {
  const ta = new Set(a.data.etiquetas.map((t) => t.toLowerCase()));
  const tb = new Set(b.data.etiquetas.map((t) => t.toLowerCase()));
  return Math.max(jaccard(ta, tb), jaccard(palabrasClave(a.data.titulo), palabrasClave(b.data.titulo)));
}

/**
 * Selección con diversidad: elige la mejor, y cada siguiente se penaliza
 * si repite sección o tema con lo ya elegido.
 */
export function elegir(
  candidatas: Noticia[],
  n: number,
  valor: (x: Noticia) => number,
  opciones: { yaElegidas?: Noticia[]; penalizarSeccion?: boolean; excluir?: (x: Noticia) => boolean } = {},
) {
  const { yaElegidas = [], penalizarSeccion = true, excluir } = opciones;
  const base = new Map(candidatas.map((x) => [x.id, valor(x)]));
  const pool = candidatas.filter((x) => !excluir?.(x));
  const out: Noticia[] = [];
  while (out.length < n && pool.length) {
    let mejor = -1;
    let mejorV = -Infinity;
    pool.forEach((x, i) => {
      const elegidas = [...yaElegidas, ...out];
      let v = base.get(x.id) ?? 0;
      if (penalizarSeccion) v *= Math.pow(0.8, elegidas.filter((e) => e.data.seccion === x.data.seccion).length);
      const p = elegidas.reduce((m, e) => Math.max(m, parecido(x, e)), 0);
      v *= 1 - 0.6 * p; // mismo tema → mucho menos valor
      if (v > mejorV) (mejorV = v), (mejor = i);
    });
    out.push(pool.splice(mejor, 1)[0]);
  }
  return out;
}

/** Ordena por puntuación sin diversidad (bloques de sección) */
export const ordenar = (lista: Noticia[], cx: Contexto) =>
  [...lista].sort((a, b) => puntuacion(b, cx) - puntuacion(a, cx));
