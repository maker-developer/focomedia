-- Motor de datos: series, barras y elecciones que se insertan en noticias o tienen página propia
CREATE TABLE IF NOT EXISTS datos (
  slug        TEXT PRIMARY KEY,
  tipo        TEXT NOT NULL CHECK (tipo IN ('serie', 'barras', 'elecciones')),
  titulo      TEXT NOT NULL,
  subtitulo   TEXT,
  unidad      TEXT,                     -- «CUP», «%», «votos»…
  fuente      TEXT NOT NULL,            -- interna (no se muestra salvo que se pida)
  mostrar_fuente INTEGER NOT NULL DEFAULT 0,
  estado      TEXT NOT NULL DEFAULT 'publicado' CHECK (estado IN ('publicado', 'borrador')),
  en_directo  INTEGER NOT NULL DEFAULT 0, -- elecciones en curso: la página se refresca sola
  config      TEXT NOT NULL DEFAULT '{}', -- candidatos, colores, territorios…
  resultados  TEXT NOT NULL DEFAULT '{}', -- barras y elecciones: estado actual completo
  actualizado TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  creado      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Series temporales (una o varias líneas por conjunto)
CREATE TABLE IF NOT EXISTS datos_puntos (
  dato   TEXT NOT NULL REFERENCES datos(slug) ON DELETE CASCADE,
  serie  TEXT NOT NULL,
  x      TEXT NOT NULL,                   -- fecha ISO
  y      REAL NOT NULL,
  PRIMARY KEY (dato, serie, x)
);
