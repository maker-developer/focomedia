-- Intentos de acceso al panel (protección contra fuerza bruta)
CREATE TABLE intentos_login (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ip_hash  TEXT NOT NULL,
  ok       INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_intentos_ip ON intentos_login (ip_hash, fecha);
CREATE INDEX idx_intentos_fecha ON intentos_login (fecha);
