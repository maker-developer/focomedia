import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { SECTION_IDS } from './config/site';

/**
 * NOTICIAS
 * Cada noticia es un archivo .md dentro de src/content/noticias/ (se permiten
 * subcarpetas, p. ej. 2026/11/). El nombre del archivo es la URL (slug).
 * Ver AGENTS.md para la guía completa de publicación.
 */
const noticias = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/noticias',
    generateId: ({ entry }) =>
      entry
        .split('/')
        .pop()!
        .replace(/\.md$/, ''),
  }),
  schema: z.object({
    titulo: z.string().min(10).max(160),
    /** Entradilla / subtítulo: 1–2 frases que resumen la noticia */
    entradilla: z.string().min(20).max(320),
    /** Antetítulo corto opcional (p. ej. "Crisis energética") */
    antetitulo: z.string().max(40).optional(),
    fecha: z.coerce.date(),
    actualizado: z.coerce.date().optional(),
    seccion: z.enum(SECTION_IDS),
    autor: z.string().default('redaccion'),
    /** Ciudad o lugar desde donde se informa */
    lugar: z.string().optional(),
    /** URL absoluta o ruta en /public (p. ej. /imagenes/2026/foto.jpg). Si falta, se genera una ilustración. */
    imagen: z.string().optional(),
    imagenAlt: z.string().optional(),
    imagenCredito: z.string().optional(),
    etiquetas: z.array(z.string()).default([]),
    /** Aparece como noticia principal de portada */
    destacado: z.boolean().default(false),
    /** Aparece en la cinta de "Última hora" */
    urgente: z.boolean().default(false),
    /** Aparece en "Lo más leído" */
    tendencia: z.boolean().default(false),
    /** Tipo de pieza */
    tipo: z.enum(['noticia', 'analisis', 'opinion', 'reportaje', 'entrevista', 'explicador', 'en-vivo']).default('noticia'),
    /** Fuentes consultadas (se muestran al final del artículo) */
    fuentes: z.array(z.object({ nombre: z.string(), url: z.string().url().optional() })).default([]),
    /** Transparencia: el texto fue redactado con asistencia de IA y revisado */
    asistidoPorIA: z.boolean().default(false),
    /** Contenido de demostración (muestra un aviso). Elimínalo en noticias reales. */
    ejemplo: z.boolean().default(false),
    /** Si es true, no se publica */
    borrador: z.boolean().default(false),
  }),
});

const autores = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/autores' }),
  schema: z.object({
    nombre: z.string(),
    cargo: z.string(),
    bio: z.string(),
    avatar: z.string().optional(),
    x: z.string().optional(),
    email: z.string().optional(),
  }),
});

export const collections = { noticias, autores };
