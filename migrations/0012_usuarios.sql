-- Cuentas personales del equipo (el propietario sigue entrando con la contraseña maestra)
CREATE TABLE IF NOT EXISTS usuarios (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  nombre        TEXT NOT NULL,
  rol           TEXT NOT NULL CHECK (rol IN ('editor_jefe', 'editor', 'redactor')),
  clave         TEXT NOT NULL,              -- pbkdf2$iteraciones$sal$hash
  sesion_ver    INTEGER NOT NULL DEFAULT 1, -- al cambiar la contraseña o desactivar, se cierran sus sesiones
  activo        INTEGER NOT NULL DEFAULT 1,
  cambiar_clave INTEGER NOT NULL DEFAULT 1, -- debe cambiar la contraseña temporal al entrar
  creado        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ultimo_acceso TEXT
);
