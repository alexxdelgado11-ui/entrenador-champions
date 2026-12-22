-- Modos de combate y un Top 100 por modo.
-- No borra ni cambia ninguna fila. La clave de clasificaciones ya separa por modo (liga):
--   personalizado = Clasificatorio (aquí se queda el Elo que ya existía) · aleatorio = Aleatorio · tipo = Un solo tipo · megas = Solo Megas
BEGIN;
SET LOCAL search_path = arena, pg_catalog;
-- Solo se admiten los cuatro modos. Si hubiera una fila con otro valor, la migración se cancela entera.
ALTER TABLE clasificaciones DROP CONSTRAINT IF EXISTS clasificaciones_modo;
ALTER TABLE clasificaciones ADD CONSTRAINT clasificaciones_modo CHECK (liga IN ('personalizado','aleatorio','tipo','megas'));
ALTER TABLE combates DROP CONSTRAINT IF EXISTS combates_modo;
ALTER TABLE combates ADD CONSTRAINT combates_modo CHECK (liga IN ('personalizado','aleatorio','tipo','megas'));
ALTER TABLE salas DROP CONSTRAINT IF EXISTS salas_modo;
ALTER TABLE salas ADD CONSTRAINT salas_modo CHECK (liga IN ('personalizado','aleatorio','tipo','megas'));
CREATE INDEX IF NOT EXISTS top_por_modo ON clasificaciones(liga, temporada, elo DESC, victorias DESC, usuario);
-- Las tablas siguen cerradas: solo entra el servidor, que es su dueño.
DO $$ DECLARE t text; BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'arena' LOOP
    EXECUTE format('ALTER TABLE arena.%I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;
REVOKE ALL ON SCHEMA arena FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL TABLES IN SCHEMA arena FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA arena FROM PUBLIC, anon, authenticated;
INSERT INTO versiones(id) VALUES (2) ON CONFLICT DO NOTHING;
COMMIT;
