-- Claves de API por agente (solo se guarda la huella SHA-256, nunca la clave)
CREATE TABLE claves_api (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre      TEXT NOT NULL,
  hash        TEXT NOT NULL UNIQUE,
  prefijo     TEXT NOT NULL,
  activa      INTEGER NOT NULL DEFAULT 1,
  creada      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ultimo_uso  TEXT
);

-- Quién creó y quién modificó por última vez cada noticia
ALTER TABLE noticias ADD COLUMN creado_por TEXT;
ALTER TABLE noticias ADD COLUMN modificado_por TEXT;
