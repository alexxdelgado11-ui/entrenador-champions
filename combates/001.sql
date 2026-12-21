BEGIN;
CREATE SCHEMA IF NOT EXISTS arena;
REVOKE ALL ON SCHEMA arena FROM PUBLIC, anon, authenticated;
SET LOCAL search_path = arena, pg_catalog;
CREATE TABLE IF NOT EXISTS versiones (id INTEGER PRIMARY KEY, creada TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS usuarios (
 id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 cuenta UUID NOT NULL UNIQUE REFERENCES auth.users(id),
 nombre TEXT NOT NULL CHECK(nombre ~ '^[A-Za-z0-9_]{3,20}$'),
 avatar TEXT NOT NULL, visto BIGINT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS nombre_unico ON usuarios(lower(nombre));
CREATE TABLE IF NOT EXISTS amistades (
 origen INTEGER REFERENCES usuarios, destino INTEGER REFERENCES usuarios, aceptada INTEGER DEFAULT 0,
 PRIMARY KEY(origen,destino), CHECK(origen<>destino)
);
CREATE TABLE IF NOT EXISTS criaturas(nombre TEXT PRIMARY KEY, datos TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS movimientos(nombre TEXT PRIMARY KEY, datos TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS objetos(nombre TEXT PRIMARY KEY, datos TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS habilidades(nombre TEXT PRIMARY KEY, datos TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS equipos (
 id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, usuario INTEGER NOT NULL REFERENCES usuarios,
 nombre TEXT NOT NULL, datos TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS miembros (
 equipo INTEGER REFERENCES equipos ON DELETE CASCADE, puesto INTEGER, criatura TEXT REFERENCES criaturas,
 objeto TEXT REFERENCES objetos, habilidad TEXT REFERENCES habilidades, PRIMARY KEY(equipo,puesto)
);
CREATE TABLE IF NOT EXISTS tecnicas (
 equipo INTEGER, puesto INTEGER, movimiento TEXT REFERENCES movimientos,
 PRIMARY KEY(equipo,puesto,movimiento), FOREIGN KEY(equipo,puesto) REFERENCES miembros ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS temporadas(id TEXT PRIMARY KEY, inicio BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS clasificaciones(
 temporada TEXT REFERENCES temporadas, liga TEXT, usuario INTEGER REFERENCES usuarios,
 elo INTEGER DEFAULT 1000, victorias INTEGER DEFAULT 0, derrotas INTEGER DEFAULT 0,
 empates INTEGER DEFAULT 0, racha INTEGER DEFAULT 0, PRIMARY KEY(temporada,liga,usuario)
);
CREATE TABLE IF NOT EXISTS salas(
 usuario INTEGER PRIMARY KEY REFERENCES usuarios, codigo TEXT UNIQUE, invitado INTEGER REFERENCES usuarios,
 modo TEXT, liga TEXT, reglas TEXT, equipo TEXT, elo INTEGER, creada BIGINT
);
CREATE TABLE IF NOT EXISTS combates(
 id TEXT PRIMARY KEY, a INTEGER NOT NULL REFERENCES usuarios, b INTEGER REFERENCES usuarios,
 modo TEXT, liga TEXT, temporada TEXT REFERENCES temporadas, creado BIGINT,
 estado TEXT NOT NULL, cerrado BIGINT, ganador INTEGER REFERENCES usuarios
);
CREATE INDEX IF NOT EXISTS historial_a ON combates(a,cerrado);
CREATE INDEX IF NOT EXISTS historial_b ON combates(b,cerrado);
CREATE TABLE IF NOT EXISTS activos(usuario INTEGER PRIMARY KEY REFERENCES usuarios, combate TEXT REFERENCES combates);
CREATE TABLE IF NOT EXISTS turnos(
 combate TEXT REFERENCES combates, version INTEGER, partida INTEGER, turno INTEGER,
 fase TEXT, fecha BIGINT, PRIMARY KEY(combate,version)
);
CREATE TABLE IF NOT EXISTS repeticiones(
 combate TEXT, version INTEGER, vista TEXT NOT NULL, PRIMARY KEY(combate,version),
 FOREIGN KEY(combate,version) REFERENCES turnos
);
CREATE INDEX IF NOT EXISTS en_curso ON combates(cerrado) WHERE cerrado IS NULL;
REVOKE ALL ON ALL TABLES IN SCHEMA arena FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA arena FROM PUBLIC, anon, authenticated;
INSERT INTO versiones(id) VALUES (1) ON CONFLICT DO NOTHING;
COMMIT;
