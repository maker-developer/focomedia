/**
 * Configuración central de Al Blanco News.
 * Todo lo que define la marca, las secciones y la publicidad vive aquí.
 */

export const SITE = {
  name: 'Al Blanco News',
  shortName: 'ABN',
  tagline: 'Cuba y el mundo, directo al blanco.',
  description:
    'Al Blanco News es un medio digital independiente con noticias de Cuba, América Latina, Estados Unidos y el mundo. Información verificada, contexto y análisis.',
  locale: 'es',
  ogLocale: 'es_ES',
  timeZone: 'America/Havana',
  /** Correo de contacto. Vacío = no se muestra (aún no está configurado). */
  email: '',
  /** Redes sociales. Solo se muestran las que tienen enlace. */
  social: {
    x: 'https://x.com/alblanconews',
    facebook: '',
    instagram: '',
    youtube: '',
    telegram: '',
    whatsapp: '',
  } as Record<'x' | 'facebook' | 'instagram' | 'youtube' | 'telegram' | 'whatsapp', string>,
  /** Noticias por página en las portadas de sección */
  pageSize: 12,
} as const;

/** Publicidad (Google AdSense) — se configura con variables de entorno. */
/**
 * Datos legales del titular (aparecen en Aviso legal, Privacidad y Términos).
 * Rellena estos campos: los textos legales se adaptan solos.
 */
export const LEGAL = {
  /** Nombre de la persona física o empresa titular del sitio, p. ej. «Alejandro …» o «Al Blanco Media LLC» */
  titular: '',
  /** Identificación fiscal opcional (EIN, NIF…) */
  idFiscal: '',
  /** Domicilio a efectos de notificaciones (opcional) */
  domicilio: '',
  /** País/estado cuya ley rige los términos, p. ej. «el Estado de Florida (Estados Unidos)» */
  jurisdiccion: '',
  /** Identificador de la versión vigente (se registra al aceptar los términos) */
  version: '2026-11-30',
  /** Fecha de la versión vigente de los textos legales */
  actualizado: '30 de noviembre de 2026',
  /** Historial de versiones de los textos legales (la más reciente primero) */
  historial: [
    { version: '2026-11-30 (rev. 4)', resumen: 'Cookies: se informa del contenido incrustado de redes sociales y plataformas de video.' },
    { version: '2026-11-30 (rev. 3)', resumen: 'Privacidad: se añade el registro agregado y anónimo de términos de búsqueda (90 días).' },
    { version: '2026-11-30 (rev. 2)', resumen: 'Privacidad y cookies: se detalla la medición agregada de lecturas completas y veces compartido que ordena la portada, con sus plazos de conservación.' },
    { version: '2026-11-30', resumen: 'Nueva Política de privacidad (RGPD y CCPA/CPRA), Política de cookies, Términos de uso, Aviso legal y Principios editoriales; registro de consentimiento en denuncias.' },
  ],
} as const;

/** Redes con enlace configurado, en orden de aparición */
export const SOCIAL_LINKS = (
  [
    { key: 'x', label: 'X', icon: 'x', size: 15 },
    { key: 'telegram', label: 'Telegram', icon: 'telegram', size: 17 },
    { key: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp', size: 17 },
    { key: 'facebook', label: 'Facebook', icon: 'facebook', size: 17 },
    { key: 'instagram', label: 'Instagram', icon: 'instagram', size: 17 },
    { key: 'youtube', label: 'YouTube', icon: 'youtube', size: 18 },
  ] as const
)
  .map((s) => ({ ...s, href: SITE.social[s.key] }))
  .filter((s) => !!s.href);

export const ADS = {
  client: import.meta.env.PUBLIC_ADSENSE_CLIENT ?? '',
  /** Muestra cajas de muestra cuando aún no hay cuenta de AdSense configurada */
  showPlaceholders: false,
  /** IDs de bloques de anuncio creados en AdSense (opcional; vacíos = anuncios automáticos) */
  slots: {
    leaderboard: '',
    sidebar: '',
    inArticle: '',
    inFeed: '',
    footer: '',
  },
} as const;

export const ANALYTICS = {
  ga4: import.meta.env.PUBLIC_GA_ID ?? '',
  /** Cloudflare Web Analytics (sin cookies): token del sitio. Vacío = desactivado. */
  cfBeacon: import.meta.env.PUBLIC_CF_BEACON || '571b0668e684416f86e6ffd9dd6084c3',
} as const;

export const NEWSLETTER = {
  action: import.meta.env.PUBLIC_NEWSLETTER_ACTION ?? '',
} as const;

export type SectionId =
  | 'cuba'
  | 'internacional'
  | 'america-latina'
  | 'estados-unidos'
  | 'economia'
  | 'migracion'
  | 'deportes'
  | 'cultura'
  | 'tecnologia'
  | 'opinion';

export interface Section {
  id: SectionId;
  name: string;
  short?: string;
  description: string;
  /** Color de acento de la sección (para etiquetas e ilustraciones) */
  color: string;
}

export const SECTIONS: Section[] = [
  { id: 'cuba', name: 'Cuba', description: 'Actualidad de la isla: sociedad, política, servicios y vida cotidiana.', color: '#d62828' },
  { id: 'internacional', name: 'Internacional', description: 'Lo que pasa en el mundo y por qué importa.', color: '#1d4e89' },
  { id: 'america-latina', name: 'América Latina', short: 'Latam', description: 'La región, país por país.', color: '#0f7b6c' },
  { id: 'estados-unidos', name: 'Estados Unidos', short: 'EE. UU.', description: 'Política, sociedad y la comunidad cubana en EE. UU.', color: '#3a3f8f' },
  { id: 'economia', name: 'Economía', description: 'Mercados, precios, remesas y el bolsillo de la gente.', color: '#b7791f' },
  { id: 'migracion', name: 'Migración', description: 'Rutas, trámites, leyes y las historias de quienes se van.', color: '#7b4397' },
  { id: 'deportes', name: 'Deportes', description: 'Béisbol, fútbol, atletismo y los cubanos en el mundo.', color: '#2f855a' },
  { id: 'cultura', name: 'Cultura', description: 'Música, cine, libros, arte y espectáculos.', color: '#c2410c' },
  { id: 'tecnologia', name: 'Tecnología', short: 'Tecno', description: 'Ciencia, internet, conectividad y tecnología.', color: '#0e7490' },
  { id: 'opinion', name: 'Opinión', description: 'Columnas, análisis y voces.', color: '#4a4a4a' },
];

export const SECTION_IDS = SECTIONS.map((s) => s.id) as [SectionId, ...SectionId[]];

export function getSection(id: string): Section {
  return SECTIONS.find((s) => s.id === id) ?? SECTIONS[0];
}

export const FOOTER_LINKS = [
  { href: '/denuncias', label: 'Envía tu denuncia' },
  { href: '/temas', label: 'Temas' },
  { href: '/archivo', label: 'Archivo' },
  { href: '/quienes-somos', label: 'Quiénes somos' },
  { href: '/principios-editoriales', label: 'Principios editoriales' },
  { href: '/contacto', label: 'Contacto' },
  { href: '/publicidad', label: 'Publicidad' },
  { href: '/privacidad', label: 'Privacidad' },
  { href: '/cookies', label: 'Cookies' },
  { href: '/aviso-legal', label: 'Aviso legal' },
  { href: '/terminos', label: 'Términos de uso' },
];
