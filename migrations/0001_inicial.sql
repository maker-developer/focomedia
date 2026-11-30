-- Al Blanco News — esquema inicial

CREATE TABLE autores (
  id        TEXT PRIMARY KEY,
  nombre    TEXT NOT NULL,
  cargo     TEXT NOT NULL DEFAULT '',
  bio       TEXT NOT NULL DEFAULT '',
  avatar    TEXT,
  x         TEXT,
  email     TEXT
);

CREATE TABLE noticias (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  slug            TEXT NOT NULL UNIQUE,
  titulo          TEXT NOT NULL,
  entradilla      TEXT NOT NULL,
  antetitulo      TEXT,
  fecha           TEXT NOT NULL,              -- ISO 8601 en UTC
  actualizado     TEXT,
  seccion         TEXT NOT NULL,
  autor           TEXT NOT NULL DEFAULT 'redaccion',
  lugar           TEXT,
  imagen          TEXT,
  imagen_alt      TEXT,
  imagen_credito  TEXT,
  etiquetas       TEXT NOT NULL DEFAULT '[]', -- JSON
  tipo            TEXT NOT NULL DEFAULT 'noticia',
  destacado       INTEGER NOT NULL DEFAULT 0,
  urgente         INTEGER NOT NULL DEFAULT 0,
  tendencia       INTEGER NOT NULL DEFAULT 0,
  fuentes         TEXT NOT NULL DEFAULT '[]', -- JSON
  asistido_ia     INTEGER NOT NULL DEFAULT 0,
  ejemplo         INTEGER NOT NULL DEFAULT 0,
  estado          TEXT NOT NULL DEFAULT 'publicado', -- publicado | borrador | eliminado
  cuerpo_md       TEXT NOT NULL DEFAULT '',
  cuerpo_html     TEXT NOT NULL DEFAULT '',
  palabras        INTEGER NOT NULL DEFAULT 0,
  creado          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  modificado      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX idx_noticias_estado_fecha  ON noticias (estado, fecha DESC);
CREATE INDEX idx_noticias_seccion_fecha ON noticias (estado, seccion, fecha DESC);
CREATE INDEX idx_noticias_autor_fecha   ON noticias (estado, autor, fecha DESC);
CREATE INDEX idx_noticias_destacado     ON noticias (estado, destacado, fecha DESC);
CREATE INDEX idx_noticias_urgente       ON noticias (estado, urgente, fecha DESC);

-- Etiquetas normalizadas (para /etiqueta/<slug>)
CREATE TABLE noticia_etiquetas (
  noticia_id  INTEGER NOT NULL REFERENCES noticias(id) ON DELETE CASCADE,
  slug        TEXT NOT NULL,
  nombre      TEXT NOT NULL,
  PRIMARY KEY (noticia_id, slug)
);
CREATE INDEX idx_etiquetas_slug ON noticia_etiquetas (slug);

-- Búsqueda de texto completo
CREATE VIRTUAL TABLE noticias_fts USING fts5 (
  titulo, entradilla, cuerpo, etiquetas,
  tokenize='unicode61 remove_diacritics 2'
);

-- Redirecciones cuando cambia el slug de una noticia
CREATE TABLE redirecciones (
  desde  TEXT PRIMARY KEY,   -- ruta antigua, p. ej. /cuba/titulo-viejo
  hacia  TEXT NOT NULL
);

-- Visitas por día (para "Lo más leído")
CREATE TABLE vistas (
  noticia_id  INTEGER NOT NULL REFERENCES noticias(id) ON DELETE CASCADE,
  dia         TEXT NOT NULL,   -- YYYY-MM-DD
  n           INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (noticia_id, dia)
);
CREATE INDEX idx_vistas_dia ON vistas (dia);

-- Ajustes y datos de portada (p. ej. tasas de cambio)
CREATE TABLE ajustes (
  clave  TEXT PRIMARY KEY,
  valor  TEXT NOT NULL
);

INSERT INTO autores (id, nombre, cargo, bio) VALUES
  ('redaccion', 'Redacción Al Blanco News', 'Equipo editorial', 'La redacción de Al Blanco News cubre la actualidad de Cuba, la región y el mundo, con verificación y contexto.'),
  ('mesa-internacional', 'Mesa Internacional', 'Internacional y América Latina', 'Equipo de Al Blanco News dedicado a la cobertura internacional, con especial atención a América Latina y Estados Unidos.'),
  ('mesa-economia', 'Mesa de Economía', 'Economía y datos', 'Seguimos precios, tasas de cambio, remesas y la economía cotidiana de los cubanos, con datos y explicaciones claras.'),
  ('consejo-editorial', 'Consejo Editorial', 'Opinión', 'Las columnas del Consejo Editorial expresan la posición institucional de Al Blanco News sobre los temas de actualidad.'),
  ('redaccion-ia', 'Al Blanco IA', 'Redacción asistida por IA · revisada por editores', 'Piezas elaboradas con asistencia de agentes de inteligencia artificial que monitorean fuentes y redactan borradores. Todas pasan por revisión editorial humana antes de publicarse.');

INSERT INTO ajustes (clave, valor) VALUES ('indicadores', '{"ejemplo":true,"actualizado":"2026-11-29T08:00:00-05:00","fuente":"Valores de ejemplo","tasas":[{"moneda":"USD","nombre":"Dólar","valor":425,"cambio":5},{"moneda":"EUR","nombre":"Euro","valor":460,"cambio":3},{"moneda":"MLC","nombre":"MLC","valor":310,"cambio":-2}]}');
