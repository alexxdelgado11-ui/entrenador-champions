-- Clasificación aparte para las series al mejor de 3.
-- No borra, mueve ni cambia ninguna fila: el Elo que ya existe es de una partida (BO1) y se queda donde está.
-- La clave sigue siendo (temporada, liga, usuario). El BO3 de cada modo es otra «liga»: personalizado_bo3, aleatorio_bo3, tipo_bo3 y megas_bo3.
-- Así el servidor anterior sigue puntuando igual mientras se cambia: usa esa misma clave y solo conoce las cuatro de antes.
BEGIN;
SET LOCAL search_path = arena, pg_catalog;
SET LOCAL lock_timeout = '5s';
ALTER TABLE clasificaciones DROP CONSTRAINT IF EXISTS clasificaciones_modo;
ALTER TABLE clasificaciones ADD CONSTRAINT clasificaciones_modo CHECK (liga IN (
 'personalizado','aleatorio','tipo','megas',
 'personalizado_bo3','aleatorio_bo3','tipo_bo3','megas_bo3'));
INSERT INTO versiones(id) VALUES (3) ON CONFLICT DO NOTHING;
COMMIT;
