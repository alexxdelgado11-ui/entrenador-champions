// Los cuatro modos: reglas del equipo, colas separadas, un Elo por modo y migración sin pérdidas.
import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { WebSocket } from 'ws'
import { PGlite } from '@electric-sql/pglite'
import { entorno } from './entorno-prueba.mjs'
import { MODOS, criaturas, fallosModo, generar, objetos, validar } from './catalogo.mjs'

const leer = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const Pagina = vm.runInNewContext(leer('../combates-modos.js') + ';ModosArena')
const ficha = (nombre) => ({ nombre, tipos: criaturas[nombre].tipos, mega: !!criaturas[nombre].megas?.length })
const con = (nombre) => ({ nombre, objeto: '', habilidad: criaturas[nombre].habilidades[0], naturaleza: 'Fuerte', puntos: [0, 0, 0, 0, 0, 0], movs: criaturas[nombre].movimientos.slice(0, 1) })
// Los n primeros Pokémon, de especies distintas, que cumplen algo.
function busca(n, fn) {
  const l = new Map()
  for (const [k, c] of Object.entries(criaturas)) if (k !== 'Ditto' && fn(c) && l.size < n) l.set(c.id.split('-')[0], k)
  assert.equal(l.size, n)
  return [...l.values()].map(con)
}
const de = (n, t, no) => busca(n, (c) => c.tipos.includes(t) && !c.tipos.includes(no))
const AGUA = [...de(4, 'Agua', 'Volador'), con('Gyarados'), con('Swampert')]
const mal = (liga, l) => fallosModo(liga, l)

test('Un solo tipo: seis con un tipo en común, aunque el segundo sea distinto', () => {
  assert.deepEqual(criaturas.Gyarados.tipos, ['Agua', 'Volador'])
  assert.deepEqual(criaturas.Swampert.tipos, ['Agua', 'Tierra'])
  const seis = [...busca(4, (c) => c.tipos.join() === 'Agua'), con('Gyarados'), con('Swampert')]
  assert.deepEqual(mal('tipo', validar(seis)), [])
  assert.deepEqual(mal('tipo', [...seis.slice(0, 5), con('Arcanine')]), ['Arcanine no es de tipo Agua'])
  assert.equal(mal('tipo', [...de(3, 'Agua', 'Fuego'), ...de(3, 'Fuego', 'Agua')]).length, 3)
  // Mega Charizard X es de tipo Dragón, pero cuenta el tipo de antes: Fuego y Volador.
  const dragones = de(5, 'Dragón', 'Fuego')
  assert.deepEqual(mal('tipo', [...dragones, { ...con('Charizard'), objeto: 'Charizardite X' }]), ['Charizard no es de tipo Dragón'])
})
test('Solo Megas: seis especies que pueden megaevolucionar', () => {
  const seis = validar(busca(6, (c) => c.megas?.length))
  assert.deepEqual(mal('megas', seis), [])
  assert(!criaturas.Rillaboom.megas?.length)
  assert.deepEqual(mal('megas', [...seis.slice(0, 5), con('Rillaboom')]), ['Rillaboom no puede megaevolucionar'])
})
test('dos formas de la misma especie no pueden ir juntas', () => {
  assert.throws(() => validar([con('Rotom Heat'), con('Rotom Wash'), ...de(4, 'Agua', 'Eléctrico')]), /repetido/)
})
test('los equipos del servidor son legales, completos y valen para su modo', () => {
  for (const liga of Object.keys(MODOS))
    for (let i = 0; i < 60; i++) {
      const g = validar(generar(liga))
      assert.deepEqual(mal(liga, g), [])
      assert(g.every((x) => x.objeto && x.habilidad && x.movs.length && x.puntos.reduce((a, b) => a + b) === 66))
      assert(g.filter((x) => objetos[x.objeto].mega).length <= (liga === 'megas' ? 2 : 1))
    }
})
test('la página y el servidor dicen lo mismo de cada equipo', () => {
  assert.equal(JSON.stringify(Pagina.MODOS.map((m) => m.slice(0, 2))), JSON.stringify(Object.entries(MODOS)))
  for (const liga of Object.keys(MODOS))
    for (let i = 0; i < 80; i++) {
      const g = [...generar(liga).slice(0, 5), ...generar().slice(0, 1)]
      assert.deepEqual([...Pagina.fallos(liga, g.map((x) => ficha(x.nombre))).map((f) => f.t)], mal(liga, g))
    }
  // El buscador no enseña Pokémon que estropeen el equipo.
  const agua = AGUA.slice(0, 2).map((x) => ficha(x.nombre))
  assert(Pagina.cabe('tipo', agua, ficha('Gyarados')) && !Pagina.cabe('tipo', agua, ficha('Arcanine')))
  assert(Pagina.cabe('tipo', [ficha('Gyarados')], ficha('Corviknight')), 'con uno de dos tipos aún valen los dos')
  assert(!Pagina.cabe('megas', [], ficha('Rillaboom')) && Pagina.cabe('megas', [], ficha('Charizard')))
})

test('la migración 002 no pierde nada, se puede repetir y deja las tablas cerradas', async (t) => {
  const db = new PGlite()
  t.after(() => db.close())
  await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth; CREATE TABLE auth.users(id UUID PRIMARY KEY);')
  await db.exec(leer('./001.sql'))
  // Como en Supabase: el servidor entra con un usuario con permisos justos que no es el dueño de las tablas.
  await db.exec(`CREATE ROLE ec_combates; GRANT USAGE ON SCHEMA arena TO ec_combates;
    GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA arena TO ec_combates;`)
  await db.exec(`INSERT INTO auth.users SELECT gen_random_uuid() FROM generate_series(1,2);
    INSERT INTO arena.usuarios(cuenta,nombre,avatar,visto) SELECT id,'Ana'||row_number() OVER(),'red',0 FROM auth.users;
    INSERT INTO arena.temporadas VALUES('2026-12',0);
    INSERT INTO arena.clasificaciones VALUES('2026-12','personalizado',1,1016,1,0,0,1),('2026-12','personalizado',2,984,0,1,0,0),('2026-12','aleatorio',1,1040,3,0,0,3);
    INSERT INTO arena.combates VALUES('x',1,2,'clasificatorio','personalizado','2026-12',0,'{}',1,1);`)
  const foto = async () => JSON.stringify([
    (await db.query('SELECT * FROM arena.clasificaciones ORDER BY liga,usuario')).rows,
    (await db.query('SELECT * FROM arena.combates')).rows,
    (await db.query('SELECT * FROM arena.usuarios ORDER BY id')).rows,
  ])
  const antes = await foto()
  await db.exec(leer('./002.sql'))
  await db.exec(leer('./002.sql'))
  assert.equal(await foto(), antes)
  assert.deepEqual((await db.query('SELECT id FROM arena.versiones ORDER BY id')).rows, [{ id: 1 }, { id: 2 }])
  await assert.rejects(db.query("INSERT INTO arena.clasificaciones(temporada,liga,usuario) VALUES('2026-12','otro',1)"), /clasificaciones_modo/)
  await db.exec('SET ROLE ec_combates')
  assert.equal((await db.query('SELECT * FROM arena.clasificaciones')).rows.length, 3)
  await db.query("INSERT INTO arena.clasificaciones(temporada,liga,usuario) VALUES('2026-12','megas',1)")
  await db.exec('RESET ROLE')
  for (const rol of ['anon', 'authenticated']) {
    await db.exec('SET ROLE ' + rol)
    await assert.rejects(db.query('SELECT * FROM arena.usuarios'), /permission denied/)
    await db.exec('RESET ROLE')
  }
})

const cfg = { origen: 'http://127.0.0.1:8080', supabase: 'https://demo.invalid', publica: 'sb_publishable_demo' }
async function cliente(url, token) {
  const ws = new WebSocket(url.replace('http', 'ws') + '/jugar', { origin: cfg.origen })
  await once(ws, 'open')
  let n = 0
  const p = new Map()
  ws.on('message', (raw) => {
    const m = JSON.parse(raw)
    if (!p.has(m.n)) return
    const [ok, no] = p.get(m.n)
    p.delete(m.n)
    m.error ? no(Error(m.error)) : ok(m.datos)
  })
  const op = (op, d = {}) => new Promise((ok, no) => (p.set(++n, [ok, no]), ws.send(JSON.stringify({ n, op, d }))))
  await op('sesion', { token })
  return op
}
test('cuatro colas y cuatro Top 100 que no se mezclan, también tras reiniciar', { timeout: 60000 }, async (t) => {
  const e = await entorno(cfg)
  t.after(() => e.cerrar())
  const nombres = ['Luz', 'Rio', 'Sol', 'Mar', 'Pez', 'Voz', 'Paz', 'Ola']
  let J = []
  for (const n of nombres) {
    await e.cuenta(n)
    J.push(await cliente(e.url, n))
    await J.at(-1)('alta', { nombre: n, avatar: 'red' })
  }
  const base = { modo: 'clasificatorio', hoja: 'OTS', bo: 1 }
  const equipo = async (j, datos) => (await j('guardar', { nombre: 'E', datos })).id
  const ids = await Promise.all(J.map(async (j) => ({ tipo: await equipo(j, generar('tipo')), megas: await equipo(j, generar('megas')), personalizado: await equipo(j, generar()), mezcla: await equipo(j, [...de(5, 'Agua', 'Fuego'), con('Arcanine')]) })))
  // Llamando directo al servidor tampoco se entra con un equipo que no vale.
  await assert.rejects(J[0]('entrar', { ...base, liga: 'tipo', equipo: ids[0].mezcla }), /Un solo tipo · Arcanine no es de tipo Agua/)
  await assert.rejects(J[0]('entrar', { ...base, liga: 'megas', equipo: ids[0].mezcla }), /no puede megaevolucionar/)
  await assert.rejects(J[0]('entrar', { ...base, liga: 'megas' }), /Elige un equipo/)
  await assert.rejects(J[0]('entrar', { ...base, liga: 'inventado', equipo: ids[0].tipo }))
  await assert.rejects(J[0]('entrar', { ...base, liga: 'aleatorio', bo: 2 }), /Formato no válido/)
  assert.equal((await J[0]('estado')).sala, null)
  const ligas = Object.keys(MODOS)
  const entra = (i, liga) => J[i]('entrar', { ...base, liga, equipo: ids[i][liga] })
  // Uno en cada cola: nadie se cruza.
  for (const [i, liga] of ligas.entries()) assert.equal((await entra(i, liga)).sala.liga, liga)
  await e.app.ejecutar('reloj')
  for (const i of [0, 1, 2, 3]) assert.equal((await J[i]('estado')).combate, null)
  const tablas = async (j) => Object.fromEntries(await Promise.all(ligas.map(async (l) => [l, (await j('ranking', { liga: l })).top.map((x) => [x.nombre, x.elo, x.victorias, x.derrotas])])))
  assert.deepEqual(await tablas(J[0]), { personalizado: [], aleatorio: [], tipo: [], megas: [] })
  // Llega el rival de cada modo y gana el que esperaba. Solo cambia la tabla de ese modo.
  let antes = await tablas(J[0])
  for (const [i, liga] of ligas.entries()) {
    const { combate } = await entra(4 + i, liga)
    assert.equal(combate.liga, liga)
    assert.deepEqual(combate.jugadores.map((x) => x.nombre), [nombres[i], nombres[4 + i]])
    await J[4 + i]('rendir', { id: combate.id })
    const ahora = await tablas(J[0])
    assert.deepEqual(ahora[liga], [[nombres[i], 1016, 1, 0], [nombres[4 + i], 984, 0, 1]])
    for (const l of ligas) if (l !== liga) assert.deepEqual(ahora[l], antes[l])
    antes = ahora
  }
  assert.equal((await J[0]('ranking', { liga: 'megas' })).yo.puesto, null)
  assert.deepEqual((await J[0]('perfil')).ligas.map((l) => [l.liga, l.elo]), [['personalizado', 1016], ['aleatorio', 1000], ['tipo', 1000], ['megas', 1000]])
  await e.reiniciar()
  const otra = await cliente(e.url, 'Luz')
  assert.deepEqual(await tablas(otra), antes)
})
