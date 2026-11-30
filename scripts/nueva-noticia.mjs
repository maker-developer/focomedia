#!/usr/bin/env node
/**
 * Crea una noticia nueva con la plantilla correcta.
 *
 * Uso:
 *   npm run nueva -- --seccion cuba --titulo "Título de la noticia"
 *   npm run nueva -- --seccion economia --titulo "..." --entradilla "..." --ia
 */
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SECCIONES = ['cuba', 'internacional', 'america-latina', 'estados-unidos', 'economia', 'migracion', 'deportes', 'cultura', 'tecnologia', 'opinion'];

const args = process.argv.slice(2);
const get = (k) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const seccion = get('seccion');
const titulo = get('titulo');
const entradilla = get('entradilla') ?? 'Escribe aquí una entradilla de una o dos frases que resuma la noticia.';
const ia = args.includes('--ia');

if (!seccion || !SECCIONES.includes(seccion) || !titulo) {
  console.error(`Uso: npm run nueva -- --seccion <${SECCIONES.join('|')}> --titulo "Título" [--entradilla "..."] [--ia]`);
  process.exit(1);
}

const slug = titulo
  .toLowerCase()
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/(^-|-$)/g, '')
  .split('-')
  .slice(0, 9)
  .join('-');

// Fecha actual con zona horaria de La Habana
const now = new Date();
const parts = Object.fromEntries(
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Havana', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'longOffset',
  }).formatToParts(now).map((p) => [p.type, p.value]),
);
const offset = (parts.timeZoneName || 'GMT-05:00').replace('GMT', '') || '-05:00';
const fecha = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:00${offset}`;

const dir = join('src/content/noticias', parts.year, parts.month);
mkdirSync(dir, { recursive: true });
const file = join(dir, `${slug}.md`);
if (existsSync(file)) {
  console.error(`Ya existe: ${file}`);
  process.exit(1);
}

const esc = (s) => s.replace(/"/g, '\\"');
writeFileSync(
  file,
  `---
titulo: "${esc(titulo)}"
entradilla: "${esc(entradilla)}"
fecha: ${fecha}
seccion: ${seccion}
autor: ${ia ? 'foco-ia' : 'redaccion'}
lugar: ""
etiquetas: []
tipo: noticia
asistidoPorIA: ${ia}
fuentes: []
borrador: true
---

Primer párrafo: qué pasó, dónde, cuándo y a quién afecta.

Segundo párrafo: contexto y datos.

## Subtítulo

Desarrollo de la noticia.
`,
);
console.log(`✔ Creada: ${file}\n  (está como borrador: cambia "borrador: true" a false para publicarla)`);
