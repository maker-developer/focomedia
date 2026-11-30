-- Temas canónicos (las etiquetas #) con alias y búsquedas agregadas

CREATE TABLE IF NOT EXISTS temas (
  slug         TEXT PRIMARY KEY,
  nombre       TEXT NOT NULL,
  descripcion  TEXT,
  creado       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Otras formas de escribir el mismo tema: "trump" → "donald-trump", "eeuu" → "estados-unidos"
CREATE TABLE IF NOT EXISTS tema_alias (
  alias  TEXT PRIMARY KEY,
  slug   TEXT NOT NULL REFERENCES temas(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_tema_alias_slug ON tema_alias (slug);

-- Temas existentes
INSERT OR IGNORE INTO temas (slug, nombre) SELECT slug, MAX(nombre) FROM noticia_etiquetas GROUP BY slug;

-- Nombres canónicos de uso frecuente
INSERT OR IGNORE INTO temas (slug, nombre) VALUES
  ('estados-unidos', 'Estados Unidos'),
  ('donald-trump', 'Donald Trump'),
  ('nicolas-maduro', 'Nicolás Maduro'),
  ('miguel-diaz-canel', 'Miguel Díaz-Canel'),
  ('marco-rubio', 'Marco Rubio'),
  ('xi-jinping', 'Xi Jinping'),
  ('alberto-nunez-feijoo', 'Alberto Núñez Feijóo'),
  ('union-electrica', 'Unión Eléctrica'),
  ('inteligencia-artificial', 'Inteligencia artificial'),
  ('corte-penal-internacional', 'Corte Penal Internacional'),
  ('union-europea', 'Unión Europea'),
  ('onu', 'ONU'),
  ('oms', 'OMS'),
  ('mlc', 'MLC');

INSERT OR IGNORE INTO tema_alias (alias, slug) VALUES
  ('eeuu', 'estados-unidos'), ('ee-uu', 'estados-unidos'), ('usa', 'estados-unidos'), ('eua', 'estados-unidos'),
  ('trump', 'donald-trump'),
  ('maduro', 'nicolas-maduro'),
  ('diaz-canel', 'miguel-diaz-canel'), ('canel', 'miguel-diaz-canel'),
  ('rubio', 'marco-rubio'),
  ('xi', 'xi-jinping'),
  ('feijoo', 'alberto-nunez-feijoo'), ('nunez-feijoo', 'alberto-nunez-feijoo'),
  ('une', 'union-electrica'),
  ('ia', 'inteligencia-artificial'),
  ('cpi', 'corte-penal-internacional'),
  ('ue', 'union-europea'),
  ('naciones-unidas', 'onu'),
  ('organizacion-mundial-de-la-salud', 'oms'),
  ('moneda-libremente-convertible', 'mlc');

-- Las etiquetas que eran alias pasan a su tema canónico
UPDATE OR IGNORE noticia_etiquetas
  SET slug = (SELECT a.slug FROM tema_alias a WHERE a.alias = noticia_etiquetas.slug),
      nombre = (SELECT t.nombre FROM tema_alias a JOIN temas t ON t.slug = a.slug WHERE a.alias = noticia_etiquetas.slug)
  WHERE slug IN (SELECT alias FROM tema_alias);
DELETE FROM noticia_etiquetas WHERE slug IN (SELECT alias FROM tema_alias);
DELETE FROM temas WHERE slug IN (SELECT alias FROM tema_alias);

-- Lo que busca la gente (agregado por día, sin datos de quien busca; se conserva 90 días)
CREATE TABLE IF NOT EXISTS busquedas (
  dia         TEXT NOT NULL,
  q           TEXT NOT NULL,
  n           INTEGER NOT NULL DEFAULT 0,
  resultados  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, q)
);

-- Vocabulario del buscador (para «¿Quisiste decir…?»)
CREATE VIRTUAL TABLE IF NOT EXISTS noticias_fts_vocab USING fts5vocab(noticias_fts, 'row');
