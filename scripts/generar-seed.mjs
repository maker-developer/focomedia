#!/usr/bin/env node
/**
 * Genera seed/demo.sql a partir de las noticias de ejemplo en seed/noticias/**.md
 * Uso: node scripts/generar-seed.mjs && npm run db:seed
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';
import { renderMarkdown, countWords } from '../src/lib/markdown.ts';

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const q = (v) => (v === null || v === undefined || v === '' ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const b = (v) => (v ? 1 : 0);
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const out = ['-- Generado por scripts/generar-seed.mjs — noticias de DEMOSTRACIÓN', 'DELETE FROM noticias WHERE ejemplo = 1;'];
for (const file of walk('seed/noticias').filter((f) => f.endsWith('.md'))) {
  const src = readFileSync(file, 'utf8');
  const m = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`Sin frontmatter: ${file}`);
  const d = yaml.load(m[1], { schema: yaml.JSON_SCHEMA });
  const body = m[2].trim();
  const slug = file.split('/').pop().replace(/\.md$/, '');
  const fecha = new Date(d.fecha).toISOString();
  const etiquetas = d.etiquetas ?? [];
  out.push(
    `INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES (` +
      [
        q(slug), q(d.titulo), q(d.entradilla), q(d.antetitulo), q(fecha), q(d.actualizado ? new Date(d.actualizado).toISOString() : null),
        q(d.seccion), q(d.autor ?? 'redaccion'), q(d.lugar), q(d.imagen), q(d.imagenAlt), q(d.imagenCredito),
        q(JSON.stringify(etiquetas)), q(d.tipo ?? 'noticia'), b(d.destacado), b(d.urgente), b(d.tendencia),
        q(JSON.stringify(d.fuentes ?? [])), b(d.asistidoPorIA), b(d.ejemplo), q('publicado'),
        q(body), q(renderMarkdown(body)), countWords(body),
      ].join(', ') +
      ');',
  );
  for (const t of etiquetas) {
    out.push(`INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, ${q(slugify(t))}, ${q(t)} FROM noticias WHERE slug = ${q(slug)};`);
  }
  out.push(
    `INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, ${q(etiquetas.join(' '))} FROM noticias WHERE slug = ${q(slug)};`,
  );
}
writeFileSync('seed/demo.sql', out.join('\n') + '\n');
console.log(`✔ seed/demo.sql (${out.length} sentencias)`);
