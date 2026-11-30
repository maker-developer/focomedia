-- Señales finas por hora para el algoritmo (se conservan 14 días; los totales diarios siguen en `vistas`)
CREATE TABLE IF NOT EXISTS actividad (
  noticia_id   INTEGER NOT NULL REFERENCES noticias(id) ON DELETE CASCADE,
  hora         TEXT NOT NULL,              -- YYYY-MM-DDTHH (UTC)
  vistas       INTEGER NOT NULL DEFAULT 0, -- aperturas del artículo
  lecturas     INTEGER NOT NULL DEFAULT 0, -- lecturas reales (tiempo + desplazamiento)
  compartidos  INTEGER NOT NULL DEFAULT 0, -- veces que se comparte
  PRIMARY KEY (noticia_id, hora)
);
CREATE INDEX IF NOT EXISTS idx_actividad_hora ON actividad (hora);

-- Arranque: las visitas diarias recientes se reparten al mediodía de cada día
INSERT OR IGNORE INTO actividad (noticia_id, hora, vistas)
  SELECT noticia_id, dia || 'T12', n FROM vistas WHERE dia >= date('now', '-14 days');
