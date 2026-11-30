-- Registro de auditoría (inalterable desde la web): quién hizo qué y cuándo
CREATE TABLE registro (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  entidad     TEXT NOT NULL,          -- noticia | denuncia | autor | indicadores | clave
  entidad_id  TEXT NOT NULL,          -- id o slug
  accion      TEXT NOT NULL,          -- crear | editar | retirar | restaurar | borrar | estado | ...
  actor       TEXT NOT NULL,          -- panel | nombre del agente de la API | sistema
  resumen     TEXT,                   -- descripción legible del cambio
  antes       TEXT,                   -- JSON: copia del estado anterior (campos relevantes)
  despues     TEXT                    -- JSON: estado posterior (campos relevantes)
);
CREATE INDEX idx_registro_entidad ON registro (entidad, entidad_id, fecha DESC);
CREATE INDEX idx_registro_fecha ON registro (fecha DESC);

-- No se puede modificar ni borrar el registro (solo añadir)
CREATE TRIGGER registro_sin_cambios BEFORE UPDATE ON registro
BEGIN SELECT RAISE(ABORT, 'El registro de auditoría no se puede modificar'); END;
CREATE TRIGGER registro_sin_borrado BEFORE DELETE ON registro
BEGIN SELECT RAISE(ABORT, 'El registro de auditoría no se puede borrar'); END;

-- Consentimiento de quien envía una denuncia
ALTER TABLE denuncias ADD COLUMN acepto_version TEXT;  -- versión de Términos/Privacidad aceptada
ALTER TABLE denuncias ADD COLUMN acepto_en TEXT;       -- fecha y hora de la aceptación
