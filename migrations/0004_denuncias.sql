-- Denuncias ciudadanas enviadas por los lectores
CREATE TABLE denuncias (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  creada        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  titulo        TEXT NOT NULL,
  texto         TEXT NOT NULL,
  provincia     TEXT,
  lugar         TEXT,
  nombre        TEXT,
  contacto      TEXT,
  anonimo       INTEGER NOT NULL DEFAULT 1,
  archivos      TEXT NOT NULL DEFAULT '[]',   -- JSON: [{ key, tipo, nombre, bytes }]
  estado        TEXT NOT NULL DEFAULT 'nueva', -- nueva | revisada | en-redaccion | descartada
  nota          TEXT,
  noticia_slug  TEXT,
  ip_hash       TEXT
);
CREATE INDEX idx_denuncias_estado ON denuncias (estado, creada DESC);
CREATE INDEX idx_denuncias_ip ON denuncias (ip_hash, creada);
