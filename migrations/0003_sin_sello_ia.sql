-- Por decisión editorial, las piezas no se firman como "IA" ni muestran aviso de IA.
UPDATE autores
SET nombre = 'Redacción Al Blanco News',
    cargo  = 'Equipo editorial',
    bio    = 'La redacción de Al Blanco News cubre la actualidad de Cuba, la región y el mundo, con verificación y contexto.'
WHERE id = 'redaccion-ia';

UPDATE noticias SET autor = 'redaccion' WHERE autor = 'redaccion-ia';
UPDATE noticias SET asistido_ia = 0 WHERE asistido_ia = 1;
