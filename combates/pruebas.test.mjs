import test from 'node:test'
import assert from 'node:assert/strict'
import { WebSocket } from 'ws'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { entorno } from './entorno-prueba.mjs'
import { crear, decidir, vista, ia, reloj } from './motor.mjs'
import { generar, validar, eficacia, criaturas } from './catalogo.mjs'
import { verificar } from './red.mjs'

const reglas = { hoja: 'CTS', bo: 1, seleccion: 45, turno: 30, duracion: 600, transformacion: true }
const cfg = {
  origen: 'http://127.0.0.1:8080',
  supabase: 'https://demo.invalid',
  publica: 'sb_publishable_demo',
}
const elegir = [0, 1, 2, 3]
const preparar = () => {
  const g = crear([generar(), generar()], reglas, 0)
  for (const i of [0, 1]) decidir(g, i, 1, elegir, 1)
  return g
}
test('100 equipos legales y partidas completas, hojas sin datos privados', () => {
  for (let i = 0; i < 100; i++) {
    const g = preparar()
    for (const s of g.lados) validar(s.equipo)
    assert.deepEqual(Object.keys(vista(g, 0).lados[1].equipo[5]), ['nombre', 'tipos'])
    while (g.fase !== 'fin' && g.turno < 80) {
      const lado = g.pendientes[0] ? 1 : 0
      decidir(g, lado, g.version, ia(g, lado), 2)
      for (const s of vista(g).lados) {
        assert(!s.banco && !s.elegidos)
        assert(
          s.equipo.every(
            (x) => !('ps' in x || 'stats' in x || 'puntos' in x || 'naturaleza' in x),
          ),
        )
      }
    }
    assert.equal(g.fase, 'fin')
  }
})
// Pone a mano un Pokémon real con sus datos, para probar reglas concretas.
const poner = (x, nombre, movs, extra = {}) => {
  const c = criaturas[nombre]
  Object.assign(x, { nombre, tipos: c.tipos, movs, mod: {}, estado: '', hab: null, obj: null, ...extra })
  x.stats = c.base.map((b, i) => (i ? b + 20 : b + 75))
  x.ps = x.stats[0]
}
test('datos reales de Champions: tipos dobles, eficacias y puntos', () => {
  assert.equal(eficacia('Eléctrico', ['Agua', 'Volador']), 4)
  assert.equal(eficacia('Tierra', ['Fuego', 'Volador']), 0)
  assert.equal(eficacia('Fuego', ['Planta', 'Acero']), 4)
  assert.deepEqual(criaturas.Garchomp.tipos, ['Dragón', 'Tierra'])
  for (const c of Object.values(criaturas)) assert(c.tipos.length && c.base.length === 6)
  assert.throws(() => validar(generar().map((x, i) => (i ? x : { ...x, puntos: [32, 32, 32, 0, 0, 0] }))))
  assert.throws(() => validar(generar().map((x, i) => (i ? x : { ...x, movs: ['Transformación', ...x.movs.slice(1)] }))))
})
test('prioridad, ataques en área, protección, clima, campo, inmunidad y tiempos', () => {
  const g = preparar()
  const a = g.lados[0].equipo,
    b = g.lados[1].equipo
  poner(a[0], 'Charizard', ['Onda Ígnea', 'Protección', 'Día Soleado', 'Lanzallamas'])
  poner(a[1], 'Venusaur', ['Bomba Lodo', 'Protección', 'Campo de Hierba', 'Energibola'])
  poner(b[0], 'Garchomp', ['Terremoto', 'Protección', 'Garra Dragón', 'Roca Afilada'])
  poner(b[1], 'Scizor', ['Puño Bala', 'Protección', 'Tijera X', 'Ala de Acero'])
  a[0].forma = 'Volador'
  const rng = () => 0.5
  assert.throws(() => decidir(g, 0, 2, [{ cambio: 2 }, { cambio: 2 }], 2))
  assert.throws(() => decidir(g, 0, 2, [{ mov: 0, forma: true }, { mov: 3, obj: 0, forma: true }], 2))
  decidir(g, 0, 2, [{ mov: 2 }, { mov: 2 }], 2)
  decidir(g, 1, 2, [{ mov: 1 }, { mov: 0, obj: 0 }], 2, rng)
  assert(g.log.indexOf('Scizor usa Puño Bala') < g.log.indexOf('Charizard usa Día Soleado'))
  assert(a[0].ps < a[0].stats[0])
  assert.equal(g.clima.nombre, 'sol')
  assert.equal(g.terreno.nombre, 'hierba')
  decidir(g, 0, 3, [{ mov: 0, forma: true }, { mov: 1 }], 3)
  decidir(g, 1, 3, [{ mov: 0 }, { mov: 1 }], 3, rng)
  assert(a[0].transformado)
  assert(g.log.includes('Charizard es inmune'))
  assert(g.log.includes('Venusaur se protege'))
  assert(g.log.includes('Scizor se protege'))
  assert(b[0].ps < b[0].stats[0])
  decidir(g, 0, 4, [{ mov: 1 }, { mov: 1 }], 4)
  assert(reloj(g, 40000))
  assert.equal(g.ganador, 0)
})
test('estados, crítico, fallo, cambios de estadísticas y relevo', () => {
  const g = preparar()
  const a = g.lados[0].equipo,
    b = g.lados[1].equipo
  poner(a[0], 'Gengar', ['Fuego Fatuo', 'Bola Sombra', 'Protección', 'Onda Certera'])
  poner(a[1], 'Gardevoir', ['Fuerza Lunar', 'Brillo Mágico', 'Protección', 'Psíquico'])
  poner(b[0], 'Gyarados', ['Cascada', 'Danza Dragón', 'Protección', 'Colmillo Hielo'])
  poner(b[1], 'Snorlax', ['Golpe Cuerpo', 'Terremoto', 'Protección', 'Fuerza Bruta'])
  const turno = (orden, n, contra = [{ mov: 1 }, { mov: 2 }]) => {
    decidir(g, 0, g.version, orden, 3)
    decidir(g, 1, g.version, contra, 3, () => n)
  }
  turno([{ mov: 0, obj: 0 }, { mov: 2 }], 0.1)
  assert.equal(b[0].estado, 'quemadura')
  assert.equal(b[0].mod[1], 1)
  assert.equal(b[0].mod[5], 1)
  const antes = b[0].ps
  turno([{ mov: 1, obj: 0 }, { mov: 2 }], 0.999)
  assert(b[0].ps < antes)
  a[0].mod.puntería = -6
  turno([{ mov: 3, obj: 1 }, { mov: 2 }], 0.99)
  assert(g.log.includes('Fallo frente a Snorlax'))
  a[0].mod.puntería = 0
  b[1].ps = 1
  turno([{ mov: 3, obj: 1 }, { mov: 2 }], 0, [{ mov: 1 }, { mov: 0, obj: 0 }])
  assert(g.log.some((l) => l.includes('crítico')))
  assert(g.log.includes('Snorlax cae'))
  assert.equal(g.fase, 'relevo')
  decidir(g, 1, g.version, [null, { cambio: 3 }], 5)
  assert.equal(g.lados[1].campo[1], 3)
})
async function cliente(url, token) {
  const w = new WebSocket(url.replace('http', 'ws') + '/jugar', { origin: cfg.origen })
  await once(w, 'open')
  let n = 0
  const cola = new Map(),
    eventos = []
  w.on('close', () => {
    for (const r of cola.values()) r.no(Error('Conexión cerrada'))
  })
  w.on('message', (raw) => {
    const r = JSON.parse(raw)
    if (r.evento) return eventos.push(r.evento)
    const { ok, no } = cola.get(r.n)
    cola.delete(r.n)
    if (r.error) no(Error(r.error))
    else ok(r.datos)
  })
  const pedir = (op, d = {}) =>
    new Promise((ok, no) => {
      if (w.readyState !== 1) return no(Error('Socket cerrado'))
      cola.set(++n, { ok, no })
      w.send(JSON.stringify({ n, op, d }))
    })
  pedir.cerrar = () => w.close()
  pedir.eventos = eventos
  await pedir('sesion', { token })
  return pedir
}
function acciones(c) {
  const s = c.lados[c.yo],
    r = c.lados[1 - c.yo],
    b = [...s.banco]
  return s.campo.map((n, i) =>
    c.fase === 'relevo'
      ? s.faltan.includes(i)
        ? { cambio: b.shift() }
        : null
      : n === null
        ? null
        : { mov: 0, obj: r.campo.findIndex((v) => v !== null) },
  )
}
test(
  'PostgreSQL y WebSocket · dos perfiles, cola, reconexión, Elo y repetición',
  { timeout: 60000 },
  async (t) => {
    let ahora = Date.now()
    const e = await entorno(cfg, () => ahora)
    t.after(() => e.cerrar())
    const salud = await (await fetch(e.url + '/salud')).json()
    assert(salud.listo)
    for (const nombre of ['Luz', 'Rio', 'Sol']) await e.cuenta(nombre)
    const a = await cliente(e.url, 'Luz'),
      b = await cliente(e.url, 'Rio'),
      z = await cliente(e.url, 'Sol')
    await a('alta', { nombre: 'Luz', avatar: '🦊' })
    await assert.rejects(b('alta', { nombre: 'luz', avatar: '🦊' }))
    await b('alta', { nombre: 'Rio', avatar: '🦉' })
    await z('alta', { nombre: 'Sol', avatar: '🦈' })
    const cfgPartida = { modo: 'clasificatorio', liga: 'aleatorio', hoja: 'CTS', bo: 1 }
    assert.equal((await a('ranking', cfgPartida)).top.length, 0)
    assert((await a('entrar', cfgPartida)).sala)
    const id = (await b('entrar', cfgPartida)).combate.id
    assert.equal((await z('directos'))[0].id, id)
    assert.deepEqual(Object.keys((await z('observar', { id })).lados[0].equipo[0]), ['nombre', 'tipos'])
    await assert.rejects(z('orden', { id, orden: elegir, version: 1 }))
    await assert.rejects(a('orden', { id, orden: [0, 0, 1, 2], version: 1 }))
    const sel = { id, orden: elegir, version: 1 }
    await a('orden', sel)
    assert.equal((await b('estado')).combate.confirmado, false)
    await a('orden', { ...sel, orden: null })
    await b('orden', sel)
    await a('orden', sel)
    await assert.rejects(a('orden', sel))
    assert(a.eventos.length > 0)
    b.cerrar()
    const reconectado = await cliente(e.url, 'Rio')
    assert.equal((await reconectado('estado')).combate.version, 2)
    let c
    for (let i = 0; i < 80; i++) {
      for (const p of [a, reconectado]) {
        c = (await p('estado', { anterior: id })).combate
        if (c.fase === 'fin') break
        if (!c.confirmado) await p('orden', { id, version: c.version, orden: acciones(c) })
      }
      if (c.fase === 'fin') break
    }
    assert.equal(c.fase, 'fin')
    await assert.rejects(a('rendir', { id }))
    const r = await a('ranking', cfgPartida)
    assert.equal(r.top.length, 2)
    assert.deepEqual(
      r.top.map((x) => x.elo),
      c.ganador === null ? [1000, 1000] : [1016, 984],
    )
    assert.equal((await z('ranking', cfgPartida)).yo.puesto, null)
    assert.equal((await a('perfil')).historial[0].id, id)
    const pasos = (await z('repeticion', { id })).pasos
    assert.equal(pasos.at(-1).fase, 'fin')
    assert.equal(pasos[0].lados[0].equipo[0].movs, undefined)
    assert(pasos.some((p) => p.lados[0].equipo.some((x) => x.movs?.length)))
    assert(!JSON.stringify(pasos).includes('"stats"'))
    assert.equal((await a('ranking', { liga: 'personalizado' })).top.length, 0)
    await a('amistad', { nombre: 'Rio' })
    assert.equal((await reconectado('amistad', { nombre: 'Luz' }))[0].estado, 'amigos')
    const datos = await a('generar')
    assert.equal(datos.length, 6)
    await assert.rejects(a('validar', { datos: [...datos.slice(1), datos[1]] }))
    const eq = await a('guardar', { nombre: 'Equipo', datos })
    await assert.rejects(z('eliminar', { id: eq.id }))
    const copia = await a('duplicar', { id: eq.id })
    await a('guardar', { nombre: 'Cambio', id: copia.id, datos })
    assert.equal((await a('eliminar', { id: eq.id })).length, 1)
    const invitacion = await a('entrar', {
      ...cfgPartida,
      modo: 'privado',
      bo: 3,
      hoja: 'OTS',
      liga: 'personalizado',
      equipo: copia.id,
      invitado: 'Rio',
      seleccion: 10,
    })
    const codigo = invitacion.sala.codigo
    await assert.rejects(z('entrar', { codigo }))
    assert.equal((await reconectado('estado')).invitaciones[0].codigo, codigo)
    const equipo = (await reconectado('guardar', { datos: generar(), nombre: 'Nuevo' })).id
    const priv = (await reconectado('entrar', { codigo, equipo })).combate
    assert.equal(priv.lados[0].equipo[0].movs.length, 4)
    assert.equal(priv.lados[0].equipo[0].stats, undefined)
    for (let i = 0; i < 2; i++) {
      const m = (await a('estado')).combate
      await a('orden', { id: priv.id, version: m.version, orden: elegir })
      ahora += 11000
      await e.app.ejecutar('reloj')
      ahora += 5100
      await e.app.ejecutar('reloj')
    }
    assert.deepEqual((await a('estado', { anterior: priv.id })).combate.marcador, [2, 0])
    assert.equal((await a('ranking', { liga: 'personalizado' })).top.length, 0)
    const bot = (await a('entrar', { ...cfgPartida, modo: 'ia' })).combate
    let partidaIA = (await a('orden', { ...sel, id: bot.id })).combate
    assert.equal(partidaIA.fase, 'turno')
    for (let i = 0; i < 40 && partidaIA.fase !== 'fin'; i++) {
      partidaIA = (await a('orden', {
        id: bot.id,
        version: partidaIA.version,
        orden: acciones(partidaIA),
      })).combate
    }
    assert.equal(partidaIA.fase, 'fin')
    await a('entrar', { ...cfgPartida, modo: 'amistoso' })
    assert.equal((await a('cancelarSala')).sala, null)
    const liga = 'personalizado'
    const op = { ...cfgPartida, liga, hoja: 'OTS', modo: 'clasificatorio' }
    await a('entrar', { ...op, equipo: copia.id })
    const final = (await reconectado('entrar', { ...op, equipo })).combate
    await reconectado('rendir', { id: final.id })
    const anterior = await a('ranking', { liga })
    assert.equal(anterior.yo.elo, 1016)
    assert.equal(anterior.yo.insignia, '🥇')
    ahora += 32 * 86400000
    assert.equal((await a('ranking', { liga })).yo.elo, 1000)
    assert.equal((await a('ranking', { liga, mes: anterior.mes })).yo.elo, 1016)
    // Participantes únicamente en la base desechable del test.
    await e.db.exec(`INSERT INTO auth.users SELECT gen_random_uuid() FROM generate_series(1,101);
   INSERT INTO arena.usuarios(cuenta,nombre,avatar,visto)
   SELECT id,'Test'||row_number() OVER(),'🦊',0 FROM auth.users WHERE id NOT IN(SELECT cuenta FROM arena.usuarios);
   INSERT INTO arena.clasificaciones(temporada,liga,usuario,elo,victorias)
   SELECT '${anterior.mes}','personalizado',id,1200,12 FROM arena.usuarios WHERE nombre LIKE 'Test%';`)
    const mas = await a('ranking', { liga, mes: anterior.mes })
    assert.equal(mas.top.length, 100)
    assert.equal(mas.yo.puesto, 102)
  },
)
test('contrato de Auth con proveedor HTTP de prueba · exige correo confirmado y token válido', async (t) => {
  const mock = createServer((req, res) => {
    assert.equal(req.url, '/auth/v1/user')
    assert.equal(req.headers.apikey, cfg.publica)
    if (req.headers.authorization === 'Bearer incorrecto') res.writeHead(401)
    const confirmado = req.headers.authorization !== 'Bearer sinconfirmar'
    res.end(JSON.stringify({ id: 'sujeto', email_confirmed_at: confirmado ? '2026-01-10' : null }))
  })
  await new Promise((ok) => mock.listen(0, '127.0.0.1', ok))
  t.after(() => mock.close())
  const config = { ...cfg, supabase: 'http://127.0.0.1:' + mock.address().port }
  await assert.rejects(verificar('incorrecto', config), /sesión/)
  await assert.rejects(verificar('sinconfirmar', config), /correo/)
  const token =
    'local.' +
    Buffer.from(JSON.stringify({ exp: Math.ceil(Date.now() / 1000) + 3600 })).toString('base64url') +
    '.prueba'
  assert.equal((await verificar(token, config)).cuenta, 'sujeto')
})
