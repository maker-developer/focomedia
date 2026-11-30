-- Histórico de tasas de cambio (un punto por moneda y momento, en UTC)
CREATE TABLE IF NOT EXISTS tasas_historial (
  moneda  TEXT NOT NULL,              -- USD, EUR, MLC…
  ts      TEXT NOT NULL,              -- YYYY-MM-DDTHH:MM:00Z
  valor   REAL NOT NULL,              -- CUP por unidad
  fuente  TEXT NOT NULL,
  creado  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (moneda, ts)
);
CREATE INDEX IF NOT EXISTS idx_tasas_ts ON tasas_historial (ts);

-- Primer punto: la tasa vigente publicada
INSERT OR IGNORE INTO tasas_historial (moneda, ts, valor, fuente)
SELECT json_extract(t.value, '$.moneda'),
       strftime('%Y-%m-%dT%H:%M:00Z', json_extract(a.valor, '$.actualizado')),
       json_extract(t.value, '$.valor'),
       json_extract(a.valor, '$.fuente')
FROM ajustes a, json_each(json_extract(a.valor, '$.tasas')) t
WHERE a.clave = 'indicadores' AND COALESCE(json_extract(a.valor, '$.ejemplo'), 0) = 0;
