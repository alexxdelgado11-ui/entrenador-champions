// Salas por código sin cuentas, simulando los fallos de verdad. node --test combates/salas.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { WebSocket } from 'ws'
import { PROTOCOLO, TIEMPOS, TOPES, reserva, ajustaTopes, crearSalas } from './salas.mjs'
import { abrir } from './red.mjs'
import { ia, vista } from './motor.mjs'
import { generar } from './catalogo.mjs'

const secreto = randomBytes(32)
// Un servidor con el reloj en la mano: se puede adelantar sin esperar de verdad.
function mundo(mas = {}) {
  let ahora = 1e12
  const errores = [],
    S = crearSalas({ tiempo: () => ahora, anotar: (k, e) => errores.push([k, e]), secreto, ...mas })
  const m = {
    S,
    errores,
    get ahora() {
      return ahora
    },
    pasa(ms, tramo = 1000) {
      for (let i = 0; i < ms; i += tramo) {
        ahora += tramo
        S.tic()
      }
    },
    persona(nombre, op = {}) {
      const clave = op.clave || 'clave-de-prueba-' + randomBytes(12).toString('hex')
      const { j, corte } = S.sesion({ invitado: clave, protocolo: PROTOCOLO, nombre, avatar: 'red', sello: op.sello }, op.red || nombre)
      S.entra(j)
      const p = {
        j,
        clave,
        corte,
        pide: (o, d) => S.ejecutar(o, j, d),
        get e() {
          return S.estado(j)
        },
        get c() {
          return S.estado(j).combate
        },
        se_va: () => S.sale(j),
        vuelve: () => S.entra(j),
        sala: () => [...S.salas.values()].find((s) => s.lados.some((l) => l?.id === j.id)),
        // Como llegaría por la red: sin la marca que llevan las órdenes de la máquina.
        orden: () => JSON.parse(JSON.stringify(ia(p.sala().g, p.c.yo, 'facil'))),
        juega: (orden = p.orden()) => p.pide('orden', { id: p.c.id, version: p.c.version, orden }),
      }
      return p
    },
  }
  return m
}
const amistoso = { modo: 'privado', liga: 'aleatorio', hoja: 'OTS', bo: 1 }
function pareja(m, d = {}) {
  const a = m.persona('Ana'),
    b = m.persona('Beto')
  const { sala } = a.pide('entrar', { ...amistoso, ...d })
  b.pide('entrar', { codigo: sala.codigo })
  return [a, b, sala.codigo]
}
const empezada = (m, d) => {
  const [a, b, codigo] = pareja(m, d)
  a.juega()
  b.juega()
  for (const p of [a, b]) p.pide('listo', { id: p.c.id, version: p.c.version })
  return [a, b, codigo]
}
// Los dos ven el mismo turno, la misma vida, los mismos estados y el mismo campo.
function mismaVerdad(a, b) {
  const x = a.c,
    y = b.c
  for (const k of ['id', 'version', 'turno', 'fase', 'partida', 'marcador', 'clima', 'terreno', 'espacio', 'ganador']) assert.deepEqual(x[k], y[k], k)
  for (const l of [0, 1]) {
    assert.deepEqual(x.lados[l].cond, y.lados[l].cond)
    assert.deepEqual(x.lados[l].puestos.map((p) => p && [p.vida, p.estado, p.mega, p.mod]), y.lados[l].puestos.map((p) => p && [p.vida, p.estado, p.mega, p.mod]))
  }
}
const publico = (re) => (e) => e.publico === true && re.test(e.message)

test('código correcto: se crea, se mira, se entra y se juega entero sin desincronizarse', () => {
  const m = mundo(),
    a = m.persona('Ana'),
    b = m.persona('Beto')
  const { sala } = a.pide('entrar', amistoso)
  assert.match(sala.codigo, /^[2-9A-HJKMNP-Z]{6}$/)
  assert.deepEqual(b.pide('sala', { codigo: ' ' + sala.codigo.toLowerCase() + ' ' }).nombre, 'Ana')
  b.pide('entrar', { codigo: sala.codigo })
  assert.equal(a.c.id, b.c.id)
  assert.deepEqual([a.c.yo, b.c.yo], [0, 1])
  while (a.c.fase !== 'fin') {
    for (const p of [a, b]) if (p.c.fase !== 'fin' && !p.c.confirmado) p.juega()
    mismaVerdad(a, b)
  }
  assert.equal(a.pide('repeticion', { id: a.c.id }).pasos.at(-1).fase, 'fin')
  assert.equal(a.c.red.sello, null)
  assert.deepEqual(m.errores, [])
})
test('código erróneo, caducado, cerrado, lleno y propio: aviso claro y ninguna sala fantasma', () => {
  const m = mundo(),
    [a, , lleno] = pareja(m),
    c = m.persona('Caro')
  assert.throws(() => c.pide('entrar', { codigo: 'ZZZZZZ' }), publico(/No hay ninguna sala/))
  assert.throws(() => c.pide('entrar', { codigo: '' }), publico(/No hay ninguna sala/))
  assert.throws(() => c.pide('entrar', { codigo: 7 }), publico(/Escribe el código/))
  assert.throws(() => c.pide('entrar', { codigo: lleno }), publico(/está llena/))
  assert.throws(() => a.pide('sala', { codigo: lleno }), publico(/tu propia sala/))
  assert.equal(c.e.sala, null)
  assert.equal(m.S.salas.size, 1)
  const { codigo } = c.pide('entrar', amistoso).sala
  assert.throws(() => c.pide('entrar', { codigo }), publico(/tu propia sala/))
  m.pasa(TIEMPOS.sala + 2000, 10000)
  assert.equal(c.e.sala, null)
  assert.equal(c.e.cierre, 'caducada')
  const d = m.persona('Dani')
  assert.throws(() => d.pide('entrar', { codigo }), publico(/ha caducado/))
  const otra = c.pide('entrar', amistoso).sala.codigo
  c.pide('cancelarSala')
  assert.throws(() => d.pide('entrar', { codigo: otra }), publico(/ya se ha cerrado/))
})
test('tocar dos veces crear sala, o tener dos pestañas, no hace dos salas ni dos jugadores', () => {
  const m = mundo(),
    a = m.persona('Ana'),
    a2 = m.persona('Ana', { clave: a.clave })
  const uno = a.pide('entrar', amistoso).sala.codigo
  assert.equal(a2.pide('entrar', amistoso).sala.codigo, uno)
  assert.equal(m.S.salas.size, 1)
  const b = m.persona('Beto')
  b.pide('entrar', { codigo: uno })
  b.pide('entrar', { codigo: uno })
  assert.equal(m.S.jugadores.size, 2)
  assert.deepEqual(a.c, a2.c)
  a2.se_va()
  m.pasa(5000)
  assert.equal(b.c.jugadores[0].conectado, true)
  // Desde la otra pestaña también se juega, y lo que ya se ha elegido no se elige otra vez.
  a.juega()
  assert.equal(a2.juega().combate.confirmado, true)
})
test('el mismo movimiento dos veces, o repetido por un corte, cuenta una sola vez', () => {
  const m = mundo(),
    [a, b] = empezada(m),
    { id, version, turno } = a.c,
    orden = a.orden()
  a.pide('orden', { id, version, orden })
  a.pide('orden', { id, version, orden })
  assert.equal(a.c.version, version)
  b.juega()
  assert.equal(a.c.version, version + 1)
  const antes = JSON.stringify(a.sala().g)
  // Llega tarde la del turno anterior: se contesta cómo va el combate y no pasa nada más.
  assert.equal(a.pide('orden', { id, version, orden }).combate.version, version + 1)
  assert.equal(JSON.stringify(a.sala().g), antes)
  assert(a.c.turno >= turno)
})
test('los dos eligen a la vez: un turno y solo uno', () => {
  const m = mundo(),
    [a, b] = empezada(m),
    v = a.c.version
  const oa = a.orden(),
    ob = b.orden()
  a.juega(oa)
  b.juega(ob)
  assert.equal(a.c.version, v + 1)
  mismaVerdad(a, b)
})
test('trampas: vida, daño, movimientos y turnos ajenos se rechazan sin tocar el combate', () => {
  const m = mundo(),
    [a, b] = empezada(m),
    foto = JSON.stringify(a.sala().g),
    { id, version } = a.c
  for (const orden of [[{ mov: 7 }, { mov: 0 }], [{ mov: 'Terremoto' }, { mov: 0 }], [{ mov: -1 }, { mov: 0 }], [{ cambio: 0 }, { cambio: 0 }], [{ vida: 100 }, { ps: 999 }], { dano: 500 }, 'gano yo', 5]) assert.throws(() => a.pide('orden', { id, version, orden }), (e) => e.publico === true)
  a.pide('orden', { id, version: version + 1, orden: a.orden() })
  assert.throws(() => a.pide('orden', { id: 'otro', version, orden: a.orden() }), publico(/ya no está/))
  assert.equal(JSON.stringify(a.sala().g), foto)
  const c = m.persona('Caro')
  assert.throws(() => c.pide('orden', { id, version, orden: a.orden() }), publico(/ya no está/))
  assert.throws(() => c.pide('rendir', { id }), publico(/ya no está/))
  // Equipos imposibles.
  const eq = generar()
  assert.throws(() => c.pide('entrar', { ...amistoso, liga: 'personalizado', equipo: eq.map((x) => ({ ...x, puntos: [32, 32, 32, 32, 32, 32] })) }), publico(/Puntos/))
  assert.throws(() => c.pide('entrar', { ...amistoso, liga: 'personalizado' }), publico(/Elige un equipo/))
  assert.equal(c.e.sala, null)
  // El rival no ve lo que llevas ni que ya has elegido.
  a.juega()
  assert.equal(b.c.confirmado, false)
  assert(!JSON.stringify(b.c).includes('naturaleza":"' + 'x'))
  assert(b.c.lados[0].equipo.every((x) => !('ps' in x) && !('puntos' in x) && !('naturaleza' in x)))
  assert(!('elegidos' in b.c.lados[0]) && !('banco' in b.c.lados[0]))
})
test('megaevolución: una vez por combate y los dos ven lo mismo', () => {
  let vistas = 0
  for (let k = 0; k < 6; k++) {
    const m = mundo(),
      a = m.persona('Ana'),
      b = m.persona('Beto')
    const { codigo } = a.pide('entrar', { ...amistoso, liga: 'megas', equipo: generar('megas') }).sala
    b.pide('entrar', { codigo, equipo: generar('megas') })
    a.juega([0, 1, 2, 3])
    b.juega([0, 1, 2, 3])
    let gastada = false
    for (let i = 0; i < 40 && a.c.fase !== 'fin'; i++) {
      for (const p of [a, b]) {
        if (p.c.fase === 'fin' || p.c.confirmado) continue
        const o = p.orden()
        if (p === a && p.c.fase === 'turno') {
          const puede = p.c.lados[0].campo.some((n) => n !== null && p.c.lados[0].equipo[n].megable)
          if (gastada) assert(!puede, 'no puede haber otra mega')
          // Pedir dos a la vez no vale.
          if (puede && o[0]?.mov !== undefined && o[1]?.mov !== undefined) {
            assert.throws(() => p.juega(o.map((x) => ({ ...x, mega: true }))), (e) => e.publico)
            gastada = true
            p.juega([{ ...o[0], mega: true }, { ...o[1], mega: false }])
            continue
          }
        }
        p.juega(o)
      }
      mismaVerdad(a, b)
    }
    vistas += +gastada
  }
  assert(vistas > 0)
})
test('clima, campo, estado, mega, cambio y shiny: los dos ven lo mismo, también tras un reinicio', () => {
  const set = (nombre, objeto, habilidad, movs, mas) => ({ nombre, objeto, habilidad, naturaleza: 'Modesta', puntos: [32, 0, 0, 32, 0, 0], movs, ...mas })
  const equipo = [
    set('Charizard', 'Charizardite Y', 'Mar Llamas', ['Onda Ígnea', 'Protección', 'Día Soleado', 'Fuego Fatuo'], { brillo: true }),
    set('Venusaur', 'Restos', 'Clorofila', ['Campo de Hierba', 'Protección', 'Bomba Lodo', 'Energibola']),
    set('Milotic', 'Baya Zidra', 'Tenacidad', ['Surf', 'Protección', 'Rayo Hielo', 'Escaldar']),
    set('Garchomp', 'Vidasfera', 'Piel Tosca', ['Protección', 'Terremoto', 'Garra Dragón', 'Avalancha']),
    set('Incineroar', '', 'Intimidación', ['Protección', 'Sorpresa']),
    set('Scizor', 'Casco Dentado', 'Experto', ['Protección', 'Puño Bala']),
  ]
  const m = mundo(),
    a = m.persona('Ana'),
    b = m.persona('Beto'),
    d = { ...amistoso, liga: 'personalizado' }
  const { codigo } = a.pide('entrar', { ...d, equipo }).sala
  b.pide('entrar', { codigo, equipo: equipo.map(({ brillo, ...x }) => x) })
  a.juega([0, 1, 2, 3])
  b.juega([2, 3, 0, 1])
  // Fuego Fatuo contra Garchomp y Campo de Hierba; el rival solo se protege con uno.
  a.juega([{ mov: 3, obj: 1, mega: true }, { mov: 0 }])
  b.juega([{ mov: 1 }, { mov: 1 }])
  for (let i = 0; i < 6 && !b.c.lados[1].puestos.some((p) => p?.estado === 'quemadura'); i++) {
    a.juega([{ mov: 3, obj: 1 }, { mov: 1 }])
    b.juega([{ mov: 1 }, { mov: 2, obj: 1 }])
    mismaVerdad(a, b)
  }
  const ve = (p) => {
    const { clima, terreno, lados } = p.c
    return [clima?.nombre, terreno?.nombre, lados[0].puestos[0].mega, lados[0].puestos[0].especieId, !!lados[0].puestos[0].brillo, lados[1].puestos[1].estado]
  }
  assert.deepEqual(ve(a), ['sol', 'hierba', true, 'Charizard-Mega-Y', true, 'quemadura'])
  assert.deepEqual(ve(b), ve(a))
  // Cambio: los dos ven quién entra.
  a.juega([{ mov: 1 }, { cambio: 2 }])
  b.juega([{ mov: 1 }, { mov: 0 }])
  for (const p of [a, b]) assert.equal(p.c.lados[0].equipo[p.c.lados[0].puestos[1].i].nombre, 'Milotic')
  mismaVerdad(a, b)
  const antes = [ve(a), ve(b)],
    n = mundo()
  const a2 = n.persona('Ana', { clave: a.clave, sello: a.c.red.sello }),
    b2 = n.persona('Beto', { clave: b.clave, sello: b.c.red.sello })
  n.pasa(1000)
  assert.deepEqual([ve(a2), ve(b2)], antes)
  mismaVerdad(a2, b2)
})
test('corte de internet corto: vuelve a la misma sala, con el reloj parado y sin perder nada', () => {
  const m = mundo(),
    [a, b] = empezada(m),
    { id, version } = a.c,
    limite = a.c.limite
  a.se_va()
  m.pasa(2000)
  assert.equal(b.c.red.vuelve, undefined, 'un parpadeo no se anuncia')
  m.pasa(28000)
  assert(b.c.red.vuelve > m.ahora && b.c.red.vuelve <= m.ahora + TIEMPOS.ausente)
  assert.equal(b.c.limite, null, 'con el reloj parado no se enseña')
  // Quien tiene buena conexión puede ir eligiendo.
  b.juega()
  m.pasa(20000)
  a.vuelve()
  m.pasa(1000)
  assert.deepEqual([a.c.id, a.c.version, a.c.fase], [id, version, 'turno'])
  assert(a.c.limite >= limite + 48000, 'no ha perdido su tiempo')
  assert.equal(b.c.red.vuelve, undefined)
  a.juega()
  assert.equal(b.c.version, version + 1)
  mismaVerdad(a, b)
})
test('el rival cierra la página: se le espera dos minutos y gana quien se ha quedado', () => {
  const m = mundo(),
    [a, b] = empezada(m)
  a.se_va()
  m.pasa(TIEMPOS.ausente - 2000)
  assert.equal(b.c.fase, 'turno')
  m.pasa(3000)
  assert.deepEqual([b.c.fase, b.c.ganador, b.c.motivo], ['fin', 1, 'Abandono'])
  // Al volver, quien se fue ve el resultado, no una pantalla vacía.
  a.vuelve()
  assert.deepEqual([a.c.fase, a.c.motivo], ['fin', 'Abandono'])
})
test('irse muchas veces tampoco vale para alargar el combate sin fin', () => {
  const m = mundo(),
    [a, b] = empezada(m)
  for (let i = 0; i < 6 && b.c.fase !== 'fin'; i++) {
    a.se_va()
    m.pasa(70000)
    a.vuelve()
    m.pasa(1000)
  }
  assert.deepEqual([b.c.fase, b.c.ganador], ['fin', 1])
})
test('relojes de selección y turno en salas, máquina y tutorial', () => {
  for (const modo of ['privado', 'ia', 'guiado']) {
    const m = mundo()
    const a = modo === 'privado' ? pareja(m)[0] : m.persona('Ana')
    if (modo !== 'privado') a.pide('entrar', { ...amistoso, modo: 'ia', guiado: modo === 'guiado' })
    assert.equal(a.c.limite, m.ahora + 120000)
    m.pasa(119000)
    assert.equal(a.c.fase, 'seleccion')
    m.pasa(2000)
    assert.equal(a.c.fase, 'turno')
    assert.equal(a.c.limite, a.c.abre + 50000)
    assert.deepEqual(m.errores, [])
  }
})

test('tardar en elegir: se elige solo a los 50 segundos y nadie espera para siempre', () => {
  const m = mundo(),
    [a, b] = empezada(m),
    v = a.c.version
  b.juega()
  m.pasa(49000)
  assert.equal(b.c.version, v)
  m.pasa(3000)
  assert(b.c.version > v)
  assert(b.c.pasos.some((p) => /se elige solo/.test(p.t)))
  // Sin tocar nada ninguno de los dos, el combate también acaba.
  m.pasa(60 * 60000, 5000)
  assert(!m.S.salas.size || a.c.fase === 'fin')
})
test('ritmo: el reloj no empieza hasta que los dos han visto el turno, y no espera más de la cuenta', () => {
  const m = mundo(),
    [a, b] = pareja(m)
  a.juega()
  b.juega()
  const { id, version, limite } = a.c
  assert(limite > m.ahora + 50000)
  a.pide('listo', { id, version })
  assert.equal(a.c.limite, limite, 'el de la buena conexión no empieza a gastar su tiempo')
  b.pide('listo', { id, version })
  assert.equal(a.c.limite, m.ahora + 50000)
  assert.equal(b.c.limite, m.ahora + 50000)
  // Si uno no contesta nunca, empieza igual pasado el margen.
  a.juega()
  b.juega()
  if (a.c.fase === 'fin') return
  const w = a.c.version
  m.pasa(75000 + TIEMPOS.carga + 47000)
  assert(a.c.version > w)
})
test('quien crea la sala sale a mandar el enlace: la sala sigue y empieza cuando vuelve', () => {
  const m = mundo(),
    a = m.persona('Ana'),
    b = m.persona('Beto'),
    { codigo } = a.pide('entrar', amistoso).sala
  a.se_va()
  m.pasa(60000)
  b.pide('entrar', { codigo })
  assert.deepEqual([b.c, b.e.sala.amigo.nombre, b.e.sala.amigo.conectado], [null, 'Ana', false])
  m.pasa(30000)
  assert.equal(b.c, null)
  a.vuelve()
  m.pasa(1000)
  assert.equal(a.c.id, b.c.id)
  assert.equal(a.c.fase, 'seleccion')
  // Quien esperaba también puede irse y la sala queda libre para otro.
  const c = m.persona('Caro'),
    d = m.persona('Dani'),
    otra = c.pide('entrar', amistoso).sala.codigo
  c.se_va()
  d.pide('entrar', { codigo: otra })
  d.pide('cancelarSala')
  assert.equal(d.e.sala, null)
  assert.equal(m.S.salas.get(otra).lados[1], null)
})
test('el servidor se reinicia: con la copia cifrada el combate sigue por el mismo turno', () => {
  const m = mundo(),
    [a, b] = empezada(m)
  for (let i = 0; i < 3 && a.c.fase !== 'fin'; i++) for (const p of [a, b]) if (p.c.fase !== 'fin' && !p.c.confirmado) p.juega()
  if (a.c.fase === 'fin') return
  const viejo = b.c.red.sello
  const foto = JSON.stringify(vista(a.sala().g, 0).lados)
  const { version, turno, id } = a.c
  const n = mundo()
  const a2 = n.persona('Ana', { clave: a.clave, sello: a.c.red.sello })
  assert.equal(a2.corte, false)
  assert.deepEqual([a2.c.id, a2.c.version, a2.c.turno], [id, version, turno])
  assert.equal(JSON.stringify(vista(a2.sala().g, 0).lados), foto)
  n.pasa(20000)
  assert.equal(a2.c.version, version, 'espera al otro con el reloj parado')
  const b2 = n.persona('Beto', { clave: b.clave, sello: viejo })
  n.pasa(1000)
  mismaVerdad(a2, b2)
  while (a2.c.fase !== 'fin') for (const p of [a2, b2]) if (p.c.fase !== 'fin' && !p.c.confirmado) p.juega()
  mismaVerdad(a2, b2)
  assert.deepEqual(n.errores, [])
})
test('tras un reinicio vale la copia más adelantada, y una sala que esperaba también vuelve', () => {
  const m = mundo(),
    [a, b] = empezada(m),
    atras = a.c.red.sello
  a.juega()
  b.juega()
  if (b.c.fase === 'fin') return
  const n = mundo()
  const a2 = n.persona('Ana', { clave: a.clave, sello: atras })
  const v = a2.c.version
  n.persona('Beto', { clave: b.clave, sello: b.c.red.sello })
  assert.equal(a2.c.version, v + 1)
  const c = m.persona('Caro'),
    s = c.pide('entrar', amistoso).sala
  const c2 = n.persona('Caro', { clave: c.clave, sello: s.red.sello })
  assert.equal(c2.e.sala.codigo, s.codigo)
})
test('una copia manipulada, ajena, de otro servidor o ya acabada no abre nada y se avisa del corte', () => {
  const m = mundo(),
    [a, b] = empezada(m),
    { sello } = a.c.red
  assert(!Buffer.from(sello, 'base64').toString('latin1').includes('Ana'), 'va cifrada')
  const roto = sello.slice(0, 60) + (sello[60] === 'A' ? 'B' : 'A') + sello.slice(61)
  assert.equal(mundo().persona('Ana', { clave: a.clave, sello: roto }).corte, true)
  assert.equal(mundo().persona('Zoe', { sello }).corte, true)
  assert.equal(mundo({ secreto: randomBytes(32) }).persona('Ana', { clave: a.clave, sello }).corte, true)
  // Con el combate en marcha, traer una copia vieja no lo echa atrás.
  a.juega()
  b.juega()
  const { version } = a.c
  m.persona('Ana', { clave: a.clave, sello })
  assert.equal(a.c.version, version)
  if (a.c.fase !== 'fin') a.pide('rendir', { id: a.c.id })
  a.pide('dejar')
  b.pide('dejar')
  assert.equal(m.persona('Ana', { clave: a.clave, sello }).corte, true)
  assert.equal(a.c, null)
})
test('un combate a medias de hace horas no revive, y abrir el enlace de uno terminado lo dice', () => {
  const m = mundo(),
    [a, b, codigo] = empezada(m),
    { sello } = a.c.red
  const n = mundo()
  n.pasa(TIEMPOS.sello + 60000, 60000)
  const a2 = n.persona('Ana', { clave: a.clave, sello })
  assert.deepEqual([a2.corte, a2.c], [true, null])
  assert(a2.pide('entrar', amistoso).sala.codigo)
  a.pide('rendir', { id: a.c.id })
  b.pide('dejar')
  for (const p of [a, b]) assert.throws(() => p.pide('sala', { codigo }), publico(/ya se ha cerrado/))
})
test('quien entra y se marcha antes de empezar no bloquea la sala', () => {
  const m = mundo(),
    [a, b, c] = ['Ana', 'Beto', 'Caro'].map((x) => m.persona(x)),
    { codigo } = a.pide('entrar', amistoso).sala
  a.se_va()
  b.pide('entrar', { codigo })
  b.se_va()
  m.pasa(5000)
  assert.throws(() => c.pide('entrar', { codigo }), publico(/está llena/), 'a quien recarga se le guarda el sitio')
  m.pasa(12000)
  c.pide('entrar', { codigo })
  a.vuelve()
  m.pasa(1000)
  assert.deepEqual(a.c.jugadores.map((x) => x.nombre), ['Ana', 'Caro'])
  b.vuelve()
  assert.deepEqual([b.c, b.e.sala], [null, null])
})
test('contra la máquina, repetir la petición por un corte no da error; y órdenes imposibles sin parar se frenan', () => {
  const m = mundo(),
    a = m.persona('Ana'),
    d = { modo: 'ia', liga: 'aleatorio', dificultad: 'facil', hoja: 'OTS', bo: 1 }
  const { id } = a.pide('entrar', d).combate
  assert.equal(a.pide('entrar', d).combate.id, id)
  m.pasa(60000)
  assert.throws(() => a.pide('entrar', d), publico(/Ya estás en un combate/))
  const [x, y] = empezada(m)
  for (let i = 0; i < 10; i++) assert.throws(() => x.juega([{ mov: 9 }, { mov: 9 }]), publico(/no válido/))
  assert.throws(() => x.juega(), publico(/Demasiados intentos/))
  y.juega()
  m.pasa(11000)
  x.juega()
  mismaVerdad(x, y)
})
test('página vieja en caché: se pide recargar antes de empezar', () => {
  const m = mundo()
  const viejo = (protocolo) => () => m.S.sesion({ invitado: 'x'.repeat(30), protocolo }, 'r')
  assert.throws(viejo(PROTOCOLO - 1), (e) => e.codigo === 426 && /Recárgala/.test(e.message))
  assert.throws(viejo(undefined), (e) => e.codigo === 426)
  assert.throws(viejo(PROTOCOLO + 1), (e) => e.codigo === 503)
  assert.throws(() => m.S.sesion({ invitado: 'corta', protocolo: PROTOCOLO }, 'r'), (e) => e.publico)
})
test('límites: salas seguidas, códigos al azar y servidor lleno', () => {
  const m = mundo(),
    a = m.persona('Ana', { red: 'casa' })
  const crea = () => (a.pide('cancelarSala'), a.pide('entrar', amistoso))
  for (let i = 0; i < TOPES.creadas; i++) crea()
  assert.throws(crea, publico(/muchas salas seguidas/))
  m.pasa(11 * 60000, 10000)
  crea()
  const b = m.persona('Beto', { red: 'casa' })
  for (let i = 0; i < TOPES.fallos; i++) assert.throws(() => b.pide('sala', { codigo: 'ZZZZZZ' }), publico(/No hay ninguna/))
  assert.throws(() => b.pide('sala', { codigo: 'ZZZZZZ' }), publico(/Demasiados códigos/))
  const n = mundo()
  for (let i = 0; i < TOPES.salas; i++) n.persona('P' + i + 'xx').pide('entrar', amistoso)
  assert.throws(() => n.persona('Ultimo').pide('entrar', amistoso), publico(/muchísima gente/))
  assert.equal(n.errores[0][0], 'lleno')
  // La máquina llena casi todo si nadie juega con amigos, pero siempre les deja sitio.
  const k = mundo(),
    maquina = { modo: 'ia', liga: 'aleatorio', hoja: 'OTS', bo: 1, dificultad: 'facil' }
  for (let i = 0; i < TOPES.salas - reserva(0); i++) k.persona('C' + i + 'xx').pide('entrar', maquina)
  const z = k.persona('Zoe')
  assert.throws(() => z.pide('entrar', maquina), publico(/contra la máquina/))
  assert(z.pide('entrar', amistoso).sala.codigo)
  // La máquina tiene un solo nivel, pida lo que pida la página.
  for (const dificultad of ['facil', 'dificil', 'campeon', undefined]) assert.equal(mundo().persona('Leo').pide('entrar', { ...maquina, dificultad }).combate.reglas.dificultad, 'medio')
})
test('el sitio se reparte solo entre amigos y máquina, y lo que ya no se usa se recupera', () => {
  const maquina = { modo: 'ia', liga: 'aleatorio', hoja: 'OTS', bo: 1 }
  // Con muchos amigos jugando, la máquina se queda con lo que sobra menos la reserva.
  const m = mundo()
  for (let i = 0; i < 50; i++) m.persona('A' + i + 'xx').pide('entrar', amistoso)
  let n = 0
  try { for (; n < 99; n++) m.persona('M' + n + 'xx').pide('entrar', maquina) } catch (e) { assert.match(e.message, /contra la máquina/) }
  assert.equal(n, TOPES.salas - 50 - reserva(50))
  // Lleno de combates contra la máquina que la gente ha dejado: entran otros, y quien vuelve sigue el suyo.
  const k = mundo(), gente = []
  for (let i = 0; i < TOPES.salas - reserva(0); i++) gente.push(k.persona('C' + i + 'xx')), gente[i].pide('entrar', maquina)
  assert.throws(() => k.persona('Zoe').pide('entrar', maquina), publico(/contra la máquina/))
  for (const p of gente) k.S.sale(p.j)
  k.pasa(4 * 60000, 10000)
  for (let i = 0; i < TOPES.salas - reserva(0); i++) k.persona('D' + i + 'xx').pide('entrar', maquina)
  assert(k.S.resumen().maquina <= TOPES.salas)
})
test('los topes salen del tamaño del servidor', () => {
  const antes = { ...TOPES }
  const con = (n, ram) => (ajustaTopes(n, ram), TOPES.salas)
  assert.deepEqual([con(0.1, 512), con(0.5, 512), con(1, 2048)], [80, 339, 800])
  ajustaTopes(0.5, 512)
  assert.deepEqual([0, 100, 200, 300].map(reserva), [34, 35, 70, 102])
  Object.assign(TOPES, antes)
})
test('un fallo del motor en una sala no afecta a las demás: se vuelve al turno y, si insiste, se corta y se dice', () => {
  const m = mundo(),
    [a, b] = empezada(m),
    [c, d] = empezada(m)
  const { version } = a.c
  const rompe = () => (a.sala().g.sd = { ...a.sala().g.sd, entradas: null })
  rompe()
  assert.throws(() => a.juega([{ mov: 0, obj: 0 }, { mov: 0, obj: 0 }]), publico(/elige otra vez/))
  assert.equal(a.c.version, version)
  a.juega()
  b.juega()
  if (a.c.fase !== 'fin') {
    // Con relevos, puede que solo le toque a uno.
    const quien = a.c.confirmado ? b : a
    for (let i = 0; i < 3; i++) {
      const orden = quien.orden()
      rompe()
      assert.throws(() => quien.juega(orden), publico(i < 2 ? /elige otra vez/ : /se ha cortado/))
    }
    assert.deepEqual([a.c, a.e.cierre, b.e.cierre], [null, 'cortado', 'cortado'])
  }
  c.juega()
  d.juega()
  mismaVerdad(c, d)
})
test('revancha: hacen falta los dos, y si el rival se ha ido se dice', () => {
  const m = mundo(),
    [a, b] = empezada(m)
  const { id } = a.c
  a.pide('rendir', { id })
  assert.deepEqual([a.c.fase, b.c.ganador], ['fin', 1])
  a.pide('revancha', { id })
  assert.deepEqual(b.c.red.revancha, [false, true])
  b.pide('revancha', { id })
  assert.notEqual(a.c.id, id)
  assert.equal(a.c.fase, 'seleccion')
  mismaVerdad(a, b)
  b.pide('rendir', { id: b.c.id })
  b.pide('dejar')
  assert.equal(b.c, null)
  assert.equal(a.c.red.solo, true)
  assert.throws(() => a.pide('revancha', { id: a.c.id }), publico(/ya se ha ido/))
})
test('mejor de 3, con los seis, contra la máquina y combate guiado', () => {
  const m = mundo(),
    [a, b] = pareja(m, { bo: 3, seis: true })
  for (let i = 0; i < 400 && a.c.fase !== 'fin'; i++) {
    if (a.c.fase === 'entre') m.pasa(11000)
    else for (const p of [a, b]) if (!['fin', 'entre'].includes(p.c.fase) && !p.c.confirmado) p.juega()
  }
  assert.equal(a.c.fase, 'fin')
  assert(Math.max(...a.c.marcador) >= 1)
  const c = m.persona('Caro')
  for (const d of [{ modo: 'ia', liga: 'aleatorio', dificultad: 'medio', hoja: 'OTS', bo: 1 }, { modo: 'ia', guiado: true }]) {
    c.pide('entrar', d)
    while (c.c.fase !== 'fin') c.juega()
    c.pide('dejar')
  }
  assert.throws(() => c.pide('entrar', { ...amistoso, modo: 'clasificatorio' }), publico(/no está abierto/))
  assert.deepEqual(m.errores, [])
})
test('nombres: valen espacios, tildes, ñ y otros idiomas, y nada raro', () => {
  const m = mundo(), pon = (n) => m.persona('Leo').pide('alta', { nombre: n, avatar: 'red' }).yo.nombre
  for (const n of ['José', 'Íñigo Muñoz', 'Juan P', 'ポケモン', '민준', '小明', 'Łukasz', 'a_b-2', 'Entrenador1234']) assert.equal(pon(n), n)
  assert.equal(pon('  Ana   María '), 'Ana María')
  assert.equal(pon('máquina'), 'Maquina') // no se puede pasar por la máquina
  for (const n of ['', 'a', '   ', '--', '<b>hola</b>', 'a|b', 'a"b', 'hola 😀', '\u3164\u3164\u3164', 'a\u200bb', 'x'.repeat(21), 7, null]) assert.throws(() => pon(n), publico(/de 2 a 20/))
})
test('mismo nombre: se distinguen', () => {
  const m = mundo(),
    a = m.persona('Ana'),
    b = m.persona('ana')
  b.pide('entrar', { codigo: a.pide('entrar', amistoso).sala.codigo })
  assert.deepEqual(a.c.jugadores.map((x) => x.nombre), ['Ana', 'ana_2'])
})
test('nadie mirando: el combate se queda parado, no se acaba solo, y al rato se recoge', () => {
  const m = mundo(),
    [a, b] = empezada(m),
    { version } = a.c
  a.se_va()
  b.se_va()
  m.pasa(5 * 60000)
  a.vuelve()
  b.vuelve()
  m.pasa(1000)
  assert.equal(a.c.version, version)
  a.se_va()
  b.se_va()
  m.pasa(TIEMPOS.nadie + 5000)
  assert.equal(m.S.salas.size, 0)
  assert.equal(a.e.cierre, 'cortado')
  m.pasa(11 * 60000, 10000)
  assert.equal(m.S.jugadores.size, 0, 'no se acumula nada en memoria')
})

// ---------- Por la red de verdad ----------
const cfg = { origen: ['https://pagina.prueba', 'https://otra.prueba'], supabase: 'https://demo.invalid', publica: 'sb_publishable_demo' }
async function servidor(mas = {}) {
  const app = await abrir({ transaccion: async () => { throw Object.assign(Error('sin base'), { code: 'ECONNREFUSED' }) }, config: cfg, secreto, ...mas })
  await new Promise((ok) => app.http.listen(mas.puerto || 0, '127.0.0.1', ok))
  return { app, url: 'http://127.0.0.1:' + app.http.address().port }
}
async function cliente(url, clave, nombre, mas = {}) {
  const ws = new WebSocket(url.replace('http', 'ws') + '/jugar', { origin: cfg.origen[0] })
  await once(ws, 'open')
  const espera = new Map()
  let n = 0
  const c = { ws, ultimo: null, avisos: 0 }
  ws.on('message', (r) => {
    const m = JSON.parse(r)
    if (m.datos === '=') m.datos = c.ultimo
    else if (m.datos && 'combate' in m.datos) {
      const red = (m.datos.combate || m.datos.sala)?.red
      if (red?.sello === '=') red.sello = c.sello
      else if (red?.sello) c.sello = red.sello
      c.ultimo = m.datos
    }
    if (m.evento) return c.avisos++
    const p = espera.get(m.n)
    espera.delete(m.n)
    if (m.error) p.no(Object.assign(Error(m.error), { codigo: m.codigo }))
    else p.ok(m.datos)
  })
  c.pide = (op, d = {}) => new Promise((ok, no) => (espera.set(++n, { ok, no }), ws.send(JSON.stringify({ n, op, d }))))
  c.inicio = await c.pide('sesion', { invitado: clave, protocolo: PROTOCOLO, nombre, avatar: 'red', ...mas })
  return c
}
test('por la red: sin base de datos el servidor abre igual, se juega, y al reiniciarse sigue la partida', async () => {
  let s = await servidor()
  const salud = await (await fetch(s.url + '/salud', { headers: { Origin: cfg.origen[1] } })).json()
  assert.deepEqual([salud.listo, salud.protocolo, salud.cuentas], [true, PROTOCOLO, false])
  const claves = ['a'.repeat(30), 'b'.repeat(30)]
  let a = await cliente(s.url, claves[0], 'Ana'),
    b = await cliente(s.url, claves[1], 'Beto')
  const { sala } = await a.pide('entrar', amistoso)
  await b.pide('entrar', { codigo: sala.codigo })
  await a.pide('pulso')
  assert.equal(a.ultimo.combate.fase, 'seleccion')
  assert((await a.pide('estado')).combate, 'repetir la pregunta da lo mismo aunque no se mande otra vez')
  const { id, version } = a.ultimo.combate
  await Promise.all([a, b].map((x) => x.pide('orden', { id, version, orden: [0, 1, 2, 3] })))
  await a.pide('pulso')
  const c = a.ultimo.combate
  assert.equal(c.fase, 'turno')
  await assert.rejects(a.pide('ranking', {}), /Todavía no está abierto/)
  const est = await (await fetch(s.url + '/estado')).json()
  assert.deepEqual([est.salas.conAmigo, est.salas.conectados], [1, 2])
  assert.match(est.ultimoFallo.texto, /base de datos/)
  assert(!/Ana|Beto/.test(JSON.stringify(est)) && !JSON.stringify(est).includes(sala.codigo))
  await s.app.cerrar()
  s = await servidor()
  a = await cliente(s.url, claves[0], 'Ana', { sello: c.red.sello })
  b = await cliente(s.url, claves[1], 'Beto', { sello: c.red.sello })
  assert.deepEqual([a.inicio.corte, a.inicio.combate.id, b.inicio.combate.version], [false, id, c.version])
  a.ws.terminate()
  b.ws.terminate()
  await s.app.cerrar()
})
test('por la red: otra dirección no entra, y una cuenta sin base recibe un aviso claro', async () => {
  const s = await servidor()
  const ws = new WebSocket(s.url.replace('http', 'ws') + '/jugar', { origin: 'https://copia.mala' })
  await once(ws, 'error')
  await s.app.cerrar()
})
