/**
 * Motor de datos: conjuntos que se muestran como gráfico interactivo dentro de una
 * noticia (:::datos slug) o en su página (/datos/slug).
 *  - serie: una o varias líneas en el tiempo (inflación, precios, apagones por día…)
 *  - barras: categorías con valor (encuestas, comparativas)
 *  - elecciones: candidatos, votos, % escrutado, ganador y resultados por territorio
 */
import { z } from 'astro/zod';

/** Paleta categórica validada (orden fijo; se comprueba la separación para daltonismo) */
export const PALETA = {
  claro: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'],
  oscuro: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'],
};

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(80);
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const DatoSchema = z.object({
  slug,
  tipo: z.enum(['serie', 'barras', 'elecciones']),
  titulo: z.string().min(3).max(140),
  subtitulo: z.string().max(240).nullish(),
  unidad: z.string().max(20).nullish(),
  fuente: z.string().min(3).max(300),
  mostrarFuente: z.boolean().default(false),
  estado: z.enum(['publicado', 'borrador']).default('publicado'),
  enDirecto: z.boolean().default(false),
  config: z
    .object({
      /** Elecciones: candidatos u opciones en orden de presentación */
      candidatos: z.array(z.object({ id: z.string().max(40), nombre: z.string().max(80), partido: z.string().max(80).nullish(), color: color.nullish() })).max(30).optional(),
      /** Elecciones: territorios (provincias, estados, municipios…) */
      territorios: z.array(z.object({ id: z.string().max(40), nombre: z.string().max(80) })).max(400).optional(),
      /** Series: nombre y color opcional de cada línea */
      series: z.array(z.object({ id: z.string().max(40), nombre: z.string().max(80), color: color.nullish() })).max(8).optional(),
      /** Elecciones: % necesario para ganar (p. ej. 50 en segunda vuelta) */
      umbral: z.number().min(0).max(100).nullish(),
    })
    .default({}),
});
export type DatoInput = z.infer<typeof DatoSchema>;

export const ResultadosEleccion = z.object({
  /** Porcentaje escrutado del total */
  escrutado: z.number().min(0).max(100),
  participacion: z.number().min(0).max(100).nullish(),
  /** Hora a la que corresponde el corte según la fuente */
  corte: z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'Fecha inválida'),
  total: z.array(z.object({ id: z.string(), votos: z.number().min(0), pct: z.number().min(0).max(100).nullish() })).min(1),
  /** Ganador SOLO cuando la fuente lo declara */
  ganador: z.string().nullish(),
  territorios: z
    .array(
      z.object({
        id: z.string(),
        escrutado: z.number().min(0).max(100).nullish(),
        resultados: z.array(z.object({ id: z.string(), votos: z.number().min(0), pct: z.number().min(0).max(100).nullish() })),
        ganador: z.string().nullish(),
      }),
    )
    .max(400)
    .default([]),
});

export const ResultadosBarras = z.object({
  corte: z.string().nullish(),
  items: z.array(z.object({ id: z.string().max(40), etiqueta: z.string().max(80), valor: z.number(), color: color.nullish() })).min(1).max(40),
  /** Nota corta (p. ej. ficha técnica de una encuesta) */
  nota: z.string().max(400).nullish(),
});

export const PuntosSchema = z.object({
  puntos: z
    .array(z.object({ serie: z.string().max(40), x: z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'Fecha inválida'), y: z.number() }))
    .min(1)
    .max(5000),
});

export interface DatoPublico {
  slug: string;
  tipo: 'serie' | 'barras' | 'elecciones';
  titulo: string;
  subtitulo?: string | null;
  unidad?: string | null;
  fuente?: string | null;
  enDirecto: boolean;
  actualizado: string;
  config: DatoInput['config'];
  resultados: Record<string, unknown>;
  series?: { id: string; puntos: [string, number][] }[];
}

type Fila = {
  slug: string;
  tipo: DatoPublico['tipo'];
  titulo: string;
  subtitulo: string | null;
  unidad: string | null;
  fuente: string;
  mostrar_fuente: number;
  estado: string;
  en_directo: number;
  config: string;
  resultados: string;
  actualizado: string;
};

const json = <T>(s: string, def: T): T => {
  try {
    return JSON.parse(s) as T;
  } catch {
    return def;
  }
};

/** Para el público: nunca expone la fuente interna salvo que se haya pedido mostrarla */
export async function getDato(db: D1Database, s: string, incluirBorrador = false): Promise<DatoPublico | null> {
  const f = await db.prepare('SELECT * FROM datos WHERE slug = ?').bind(s).first<Fila>().catch(() => null);
  if (!f || (f.estado !== 'publicado' && !incluirBorrador)) return null;
  const d: DatoPublico = {
    slug: f.slug,
    tipo: f.tipo,
    titulo: f.titulo,
    subtitulo: f.subtitulo,
    unidad: f.unidad,
    fuente: f.mostrar_fuente ? f.fuente : null,
    enDirecto: !!f.en_directo,
    actualizado: f.actualizado,
    config: json(f.config, {}),
    resultados: json(f.resultados, {}),
  };
  if (f.tipo === 'serie') {
    const { results } = await db.prepare('SELECT serie, x, y FROM datos_puntos WHERE dato = ? ORDER BY x LIMIT 20000').bind(s).all<{ serie: string; x: string; y: number }>();
    const m = new Map<string, [string, number][]>();
    for (const r of results) m.set(r.serie, [...(m.get(r.serie) ?? []), [r.x, r.y]]);
    const orden = (d.config.series ?? []).map((x) => x.id);
    d.series = [...m.entries()].sort((a, b) => (orden.indexOf(a[0]) + 99) % 999 - (orden.indexOf(b[0]) + 99) % 999).map(([id, puntos]) => ({ id, puntos }));
  }
  return d;
}

export async function listarDatos(db: D1Database) {
  const { results } = await db
    .prepare('SELECT slug, tipo, titulo, estado, en_directo, actualizado FROM datos ORDER BY actualizado DESC LIMIT 500')
    .all<{ slug: string; tipo: string; titulo: string; estado: string; en_directo: number; actualizado: string }>()
    .catch(() => ({ results: [] as { slug: string; tipo: string; titulo: string; estado: string; en_directo: number; actualizado: string }[] }));
  return results;
}
