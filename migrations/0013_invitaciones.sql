-- Invitaciones de un solo uso: la persona crea su propia contraseña desde un enlace
ALTER TABLE usuarios ADD COLUMN invitacion TEXT;
ALTER TABLE usuarios ADD COLUMN invitacion_expira TEXT;
CREATE INDEX IF NOT EXISTS idx_usuarios_invitacion ON usuarios (invitacion);
