-- Onboarding del staff: perfil profesional, firma de documentos y expediente
ALTER TABLE usuarios ADD COLUMN perfil TEXT;              -- JSON con el perfil profesional
ALTER TABLE usuarios ADD COLUMN onboarding_version TEXT;  -- versión del paquete documental firmado
ALTER TABLE usuarios ADD COLUMN onboarding_fecha TEXT;

CREATE TABLE IF NOT EXISTS firmas (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  paquete     TEXT NOT NULL,          -- versión del paquete documental
  documentos  TEXT NOT NULL,          -- JSON [{id, titulo, version, hash}]
  nombre      TEXT NOT NULL,          -- nombre escrito por el firmante
  firma_png   TEXT NOT NULL,          -- firma manuscrita (data URL PNG)
  conflictos  TEXT,                   -- declaración de conflictos de interés (JSON)
  ip          TEXT,
  pais        TEXT,
  user_agent  TEXT,
  fecha       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  evidencia   TEXT NOT NULL           -- SHA-256 del conjunto (documentos + firmante + fecha)
);
CREATE INDEX IF NOT EXISTS idx_firmas_usuario ON firmas (usuario_id, fecha);
