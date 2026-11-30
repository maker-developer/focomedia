import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE, type SectionId } from '../config/site';

export type Noticia = CollectionEntry<'noticias'>;

let cache: Noticia[] | null = null;

/** Todas las noticias publicadas, de la más reciente a la más antigua. */
export async function getNoticias(): Promise<Noticia[]> {
  if (cache) return cache;
  const all = await getCollection('noticias', ({ data }) => !data.borrador);
  cache = all.sort((a, b) => b.data.fecha.getTime() - a.data.fecha.getTime());
  return cache;
}

export async function getBySection(seccion: SectionId) {
  return (await getNoticias()).filter((n) => n.data.seccion === seccion);
}

export function articleUrl(n: Noticia) {
  return `/${n.data.seccion}/${n.id}`;
}

export function tagSlug(tag: string) {
  return tag
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function readingTime(body = '') {
  const words = body.replace(/[#>*_`\-\[\]()!]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

const dateFmt = new Intl.DateTimeFormat('es-ES', {
  timeZone: SITE.timeZone,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const dateTimeFmt = new Intl.DateTimeFormat('es-ES', {
  timeZone: SITE.timeZone,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const timeFmt = new Intl.DateTimeFormat('es-ES', {
  timeZone: SITE.timeZone,
  hour: '2-digit',
  minute: '2-digit',
});
const shortFmt = new Intl.DateTimeFormat('es-ES', {
  timeZone: SITE.timeZone,
  day: 'numeric',
  month: 'short',
});

export const formatDate = (d: Date) => dateFmt.format(d);
export const formatDateTime = (d: Date) => dateTimeFmt.format(d).replace(',', ' ·');
export const formatTime = (d: Date) => timeFmt.format(d);
export const formatShort = (d: Date) => shortFmt.format(d).replace('.', '');

/** Elimina duplicados conservando el orden */
export function uniq<T extends { id: string }>(list: T[]) {
  const seen = new Set<string>();
  return list.filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true)));
}

export const TIPO_LABEL: Record<string, string> = {
  noticia: 'Noticia',
  analisis: 'Análisis',
  opinion: 'Opinión',
  reportaje: 'Reportaje',
  entrevista: 'Entrevista',
  explicador: 'Explicador',
  'en-vivo': 'En vivo',
};
