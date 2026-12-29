// Series al mejor de 3 y su clasificación: migración 003, colas, 2–0 y 2–1 en los cuatro modos, rendirse, desconectarse y volver.
import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { WebSocket } from 'ws'
import { PGlite } from '@electric-sql/pglite'
import { entorno } from './entorno-prueba.mjs'
import { generar, MODOS } from './catalogo.mjs'
import { crear, decidir, reloj, rendir, vista, ia } from './motor.mjs'

const leer = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const cfg = { origen: 'http://127.0.0.1:8080', supabase: 'https://demo.invalid', publica: 'sb_publishable_demo' }
const ligas = Object.keys(MODOS)

test('la migración 003 conserva el Elo, se puede repetir y el servidor anterior sigue puntuando', async (t) => {
  const db = new PGlite()
  t.after(() => db.close())
  await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth; CREATE TABLE auth.users(id UUID PRIMARY KEY);')
  await db.exec(leer('./001.sql'))
  await db.exec(`CREATE ROLE ec_combates; GRANT USAGE ON SCHEMA arena TO ec_combates;
    GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA arena TO ec_combates;`)
  await db.exec(leer('./002.sql'))
  await db.exec(`INSERT INTO auth.users SELECT gen_random_uuid() FROM generate_series(1,40);
    INSERT INTO arena.usuarios(cuenta,nombre,avatar,visto) SELECT id,'Ana'||row_number() OVER(),'red',0 FROM auth.users;
    INSERT INTO arena.temporadas VALUES('2026-11',0),('2026-12',1);
    INSERT INTO arena.clasificaciones SELECT m,l,u,900+u*7,u,3,1,u%4 FROM unnest(ARRAY['2026-11','2026-12']) m,unnest(ARRAY['personalizado','aleatorio','tipo','megas']) l,generate_series(1,40) u;`)
  const foto = async () => JSON.stringify((await db.query('SELECT * FROM arena.clasificaciones ORDER BY temporada,liga,usuario')).rows)
  const antes = await foto()
  assert.equal(JSON.parse(antes).length, 320)
  await db.exec(leer('./003.sql'))
  await db.exec(leer('./003.sql'))
  assert.equal(await foto(), antes)
  assert.deepEqual((await db.query('SELECT id FROM arena.versiones ORDER BY id')).rows.map((x) => x.id), [1, 2, 3])
  await db.exec('SET ROLE ec_combates; SET search_path = arena, pg_catalog')
  // La consulta exacta del servidor anterior, sin nombrar columnas.
  const vieja = `INSERT INTO clasificaciones AS p VALUES($1,$2,$3,1000+$4,$5,$6,$7,$5)
            ON CONFLICT(temporada,liga,usuario) DO UPDATE SET elo=p.elo+$4,victorias=p.victorias+$5,
            derrotas=p.derrotas+$6,empates=p.empates+$7,racha=(p.racha+1)*$5`
  await db.query(vieja, ['2026-12', 'tipo', 3, 16, 1, 0, 0])
  assert.deepEqual((await db.query("SELECT elo,victorias FROM clasificaciones WHERE temporada='2026-12' AND liga='tipo' AND usuario=3")).rows, [{ elo: 937, victorias: 4 }])
  for (const l of ligas) await db.query('INSERT INTO clasificaciones(temporada,liga,usuario) VALUES($1,$2,1)', ['2026-12', l + '_bo3'])
  await assert.rejects(db.query("INSERT INTO clasificaciones(temporada,liga,usuario) VALUES('2026-12','otro_bo3',1)"), /clasificaciones_modo/)
  await db.exec('RESET ROLE; SET ROLE anon')
  await assert.rejects(db.query('SELECT * FROM arena.clasificaciones'), /permission denied/)
})

test('motor: mismos seis en toda la serie, marcador, descanso, rendirse en él y abandono', () => {
  const reglas = { hoja: 'OTS', bo: 3, seleccion: 90, turno: 60, duracion: 1200, propio: 600 }
  const g = crear([generar(), generar()], reglas, 0)
  const equipos = JSON.stringify(g.equipos)
  const pierde = (l, t, fuera) => {
    for (const k of [0, 1]) decidir(g, k, g.version, [0, 1, 2, 3], t)
    // Sin tiempo propio, pierde esa partida.
    g.tiempo[l] = 1
    g.limite = g.abre + 1
    assert(reloj(g, g.abre + 1, fuera))
    return g.abre + 1
  }
  let fin = pierde(1, 0)
  assert.deepEqual([g.fase, g.marcador, g.partidas.map((x) => x.ganador)], ['entre', [1, 0], [0]])
  assert.equal(g.limite, fin + 10000)
  assert(!reloj(g, fin + 9000))
  reloj(g, fin + 10000)
  assert.deepEqual([g.fase, g.partida, g.lados[0].elegidos], ['seleccion', 2, null])
  assert.equal(JSON.stringify(g.equipos), equipos)
  fin = pierde(0, fin + 10000)
  assert.deepEqual(vista(g, -1).partidas.map((x) => x.ganador), [0, 1])
  // En el descanso, rendirse cierra la serie sin inventar otra partida.
  const r = structuredClone(g)
  rendir(r, 0, fin + 1000)
  assert.deepEqual([r.fase, r.ganador, r.marcador, r.partidas.length], ['fin', 1, [1, 1], 2])
  reloj(g, fin + 10000)
  pierde(1, fin + 10000)
  assert.deepEqual([g.fase, g.ganador, g.marcador], ['fin', 0, [2, 1]])
  // Quien no está ni al elegir equipo pierde la serie entera. Si no está ninguno, empate y se cierra.
  const h = crear([generar(), generar()], reglas, 0)
  decidir(h, 0, 1, [0, 1, 2, 3], 1)
  reloj(h, 90000, [false, true])
  assert.deepEqual([h.fase, h.ganador, h.marcador, h.motivo], ['fin', 0, [1, 0], 'Abandono'])
  const n = crear([generar(), generar()], reglas, 0)
  reloj(n, 90000, [true, true])
  assert.deepEqual([n.fase, n.ganador], ['fin', null])
  // Al que está pero no ha confirmado se le eligen sus cuatro primeros y se juega.
  const k = crear([generar(), generar()], reglas, 0)
  decidir(k, 0, 1, [0, 1, 2, 3], 1)
  reloj(k, 90000, [true, false])
  assert.deepEqual([k.fase, k.marcador, k.lados[1].elegidos], ['turno', [0, 0], [0, 1, 2, 3]])
  // En pleno combate, quien se va tiene tres turnos para volver antes de perder la serie.
  let turnos = 0
  while (k.fase !== 'entre' && k.fase !== 'fin' && turnos < 9) {
    if (!k.pendientes[0]) decidir(k, 0, k.version, ia(k, 0, 'facil'), k.abre)
    if (!k.pendientes[1]) reloj(k, k.limite, [false, true]), turnos++
  }
  assert(k.motivo === 'Abandono' ? turnos === 3 : k.partidas.length === 1)
})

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
  op.cerrar = async () => {
    ws.close()
    await once(ws, 'close')
    await new Promise((ok) => setTimeout(ok, 50))
  }
  await op('sesion', { token })
  return op
}
test('BO3 por puntos en los cuatro modos: colas, 2–0, 2–1, tablas aparte, rendirse, irse y volver', { timeout: 60000 }, async (t) => {
  let ahora = Date.UTC(2026, 11, 10)
  const e = await entorno(cfg, () => ahora)
  t.after(() => e.cerrar())
  const J = {}
  for (const n of ['Luz', 'Rio', 'Sol', 'Mar']) {
    await e.cuenta(n)
    J[n] = await cliente(e.url, n)
    await J[n]('alta', { nombre: n, avatar: 'red' })
    J[n].eq = {}
    for (const l of ligas) if (l !== 'aleatorio') J[n].eq[l] = (await J[n]('guardar', { nombre: l, datos: generar(l === 'personalizado' ? undefined : l) })).id
  }
  const entra = (n, liga, bo, mas = {}) => J[n]('entrar', { modo: 'clasificatorio', hoja: 'CTS', bo, liga, equipo: J[n].eq[liga], ...mas })
  const tick = async (ms) => ((ahora += ms), e.app.ejecutar('reloj'))
  // Con el mismo código que usa la página, sin pasar por el límite de peticiones de una conexión.
  const cuentaLuz = (await e.db.query("SELECT cuenta FROM arena.usuarios WHERE nombre='Luz'")).rows[0].cuenta
  const tablas = async () => {
    const r = {}
    for (const bo of [1, 3]) for (const l of ligas) r[l + bo] = (await e.app.ejecutar('ranking', cuentaLuz, { liga: l, bo })).top.map((x) => [x.nombre, x.elo, x.victorias, x.derrotas, x.racha])
    return r
  }
  const vacias = await tablas()
  assert(Object.values(vacias).every((x) => !x.length))
  // BO1 y BO3 no se cruzan, ni por puntos ni sin puntos.
  for (const modo of ['clasificatorio', 'amistoso']) {
    assert.equal((await entra('Luz', 'aleatorio', 1, { modo })).sala.reglas.bo, 1)
    assert.equal((await entra('Rio', 'aleatorio', 3, { modo })).sala.reglas.bo, 3)
    await tick(30000)
    for (const n of ['Luz', 'Rio']) {
      assert.equal((await J[n]('estado')).combate, null)
      await J[n]('cancelarSala')
    }
  }
  // «gana» juega una partida entera: el otro se queda sin tiempo propio (está conectado, así que pierde solo esa).
  const gana = async (n) => {
    const c = (await J[n]('estado')).combate
    assert.equal(c.fase, 'seleccion')
    await J[n]('orden', { id: c.id, version: c.version, orden: [0, 1, 2, 3] })
    await tick(c.reglas.seleccion * 1000 + 1000)
    const lee = async () => JSON.parse((await e.db.query('SELECT estado FROM arena.combates WHERE id=$1', [c.id])).rows[0].estado)
    const g = await lee()
    if (g.fase === 'turno') {
      g.tiempo[1 - c.yo] = 1
      g.limite = g.abre + 1
      await e.db.query('UPDATE arena.combates SET estado=$1 WHERE id=$2', [JSON.stringify(g), c.id])
      await tick(g.limite - ahora)
    }
    return c
  }
  const seis = (c) => c.lados.map((l) => l.equipo.map((x) => x.nombre))
  let antes = vacias
  for (const liga of ligas)
    for (const [orden, marca] of [[['Luz', 'Luz'], [2, 0]], [['Luz', 'Rio', 'Rio'], [1, 2]]]) {
      await entra('Luz', liga, 3)
      const c0 = (await entra('Rio', liga, 3)).combate
      assert.equal(c0.reglas.hoja, 'OTS', 'por puntos al mejor de 3 siempre es hoja abierta')
      for (const [i, n] of orden.entries()) {
        const c = await gana(n)
        assert.equal(c.partida, i + 1)
        assert.deepEqual(seis(c), seis(c0), 'los mismos seis en toda la serie')
        assert.deepEqual(c.lados[c.yo].elegidos, [], 'los cuatro se eligen otra vez')
        if (i < orden.length - 1) {
          assert.equal((await J.Sol('observar', { id: c0.id })).fase, 'entre')
          // A mitad de serie no se toca ninguna tabla.
          assert.deepEqual(await tablas(), antes)
          await tick(10100)
        }
      }
      const fin = (await J.Luz('estado', { anterior: c0.id })).combate
      assert.deepEqual([fin.fase, fin.marcador, fin.partidas.length], ['fin', marca, orden.length])
      const luego = await tablas()
      for (const k of Object.keys(luego)) if (k !== liga + 3) assert.deepEqual(luego[k], antes[k], k + ' no tenía que cambiar')
      const total = luego[liga + 3].reduce((a, x) => a + x[2] + x[3], 0) - (antes[liga + 3].reduce((a, x) => a + x[2] + x[3], 0) || 0)
      assert.equal(total, 2, 'una serie es una victoria y una derrota')
      assert.equal(fin.elo.antes[0] + fin.elo.cambio[0], luego[liga + 3].find((x) => x[0] === 'Luz')[1])
      antes = luego
    }
  // Un BO1 sigue igual y no toca el BO3. La hoja, la que se elija.
  await entra('Luz', 'tipo', 1)
  const uno = (await entra('Rio', 'tipo', 1)).combate
  assert.equal(uno.reglas.hoja, 'CTS')
  await J.Rio('rendir', { id: uno.id })
  let luego = await tablas()
  assert.deepEqual(luego.tipo1, [['Luz', 1016, 1, 0, 1], ['Rio', 984, 0, 1, 0]])
  for (const k of Object.keys(luego)) if (k !== 'tipo1') assert.deepEqual(luego[k], antes[k])
  // Rendirse con 1–0 a favor cierra la serie y cuenta como derrota.
  await entra('Sol', 'megas', 3)
  const s1 = (await entra('Mar', 'megas', 3)).combate
  await gana('Sol')
  await J.Sol('rendir', { id: s1.id })
  const r1 = (await J.Mar('estado', { anterior: s1.id })).combate
  assert.deepEqual([r1.fase, r1.ganador, r1.motivo], ['fin', 1, 'Rendición'])
  // Irse a mitad de serie y volver: se sigue donde estaba.
  await entra('Sol', 'aleatorio', 3)
  const s2 = (await entra('Mar', 'aleatorio', 3)).combate
  await gana('Sol')
  await J.Mar.cerrar()
  await tick(10100)
  J.Mar = Object.assign(await cliente(e.url, 'Mar'), { eq: J.Mar.eq })
  const vuelve = (await J.Mar('estado')).combate
  assert.deepEqual([vuelve.id, vuelve.partida, vuelve.fase, vuelve.marcador], [s2.id, 2, 'seleccion', [1, 0]])
  await gana('Mar')
  // No volver: al acabarse su tiempo pierde la serie, sin más partidas.
  await J.Mar.cerrar()
  await tick(10100)
  await tick(35000)
  await J.Sol('estado')
  await gana('Sol')
  const s3 = (await J.Sol('estado', { anterior: s2.id })).combate
  assert.deepEqual([s3.fase, s3.ganador, s3.motivo], ['fin', 0, 'Abandono'])
  assert.equal((await J.Sol('estado')).combate, null, 'queda libre para jugar otra vez')
  // Si se cae el servidor y a alguien se le acaba el tiempo mientras tanto, se elige por él y la partida sigue.
  J.Mar = Object.assign(await cliente(e.url, 'Mar'), { eq: J.Mar.eq })
  await entra('Sol', 'aleatorio', 3)
  const s4 = (await entra('Mar', 'aleatorio', 3)).combate
  await J.Sol('orden', { id: s4.id, version: s4.version, orden: [0, 1, 2, 3] })
  ahora += s4.reglas.seleccion * 1000 + 1000
  await e.reiniciar()
  const [{ estado }] = (await e.db.query('SELECT estado FROM arena.combates WHERE id=$1', [s4.id])).rows
  assert.deepEqual([JSON.parse(estado).fase, JSON.parse(estado).marcador], ['turno', [0, 0]])
  J.Luz = await cliente(e.url, 'Luz')
  // Perfil: las dos clasificaciones y el resultado de cada serie.
  const p = await J.Luz('perfil')
  assert.deepEqual(p.ligas3.map((x) => [x.liga, x.bo, x.victorias, x.derrotas]), ligas.map((l) => [l, 3, 1, 1]))
  assert.equal(p.ligas.find((x) => x.liga === 'tipo').elo, 1016)
  assert.deepEqual([p.historial[0].bo, p.historial[1].bo, p.historial[1].marcador], [1, 3, [1, 2]])
})
test('sin la migración 003 el BO3 por puntos no empieza y lo demás sigue igual', async (t) => {
  const e = await entorno(cfg)
  t.after(() => e.cerrar())
  await e.db.exec('DELETE FROM arena.versiones WHERE id=3')
  await e.cuenta('Luz')
  const a = await cliente(e.url, 'Luz')
  await a('alta', { nombre: 'Luz', avatar: 'red' })
  await assert.rejects(a('entrar', { modo: 'clasificatorio', liga: 'aleatorio', hoja: 'OTS', bo: 3 }), /BO3 por puntos se activa muy pronto/)
  assert((await a('entrar', { modo: 'amistoso', liga: 'aleatorio', hoja: 'OTS', bo: 3 })).sala)
  await a('cancelarSala')
  assert((await a('entrar', { modo: 'clasificatorio', liga: 'aleatorio', hoja: 'OTS', bo: 1 })).sala)
})
