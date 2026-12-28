import test from 'node:test'
import assert from 'node:assert/strict'
import { WebSocket } from 'ws'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { entorno } from './entorno-prueba.mjs'
import { readFileSync } from 'node:fs'
import { crear, decidir, vista, ia, reloj, rendir } from './motor.mjs'
import { createRequire } from 'node:module'
import { generar, validar, eficacia, criaturas, habilidades, objetos, movimientos } from './catalogo.mjs'
import { equipoShowdown, verificar } from './red.mjs'

const reglas = { hoja: 'CTS', bo: 1, seleccion: 45, turno: 30, duracion: 600 }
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
    for (const eq of g.equipos) validar(eq)
    assert.deepEqual(Object.keys(vista(g, 0).lados[1].equipo[5]), ['nombre', 'especie', 'especieId', 'tipos'])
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
// Equipo hecho a mano con Pokémon reales, para probar reglas concretas (las simula Pokémon Showdown).
const set = (nombre, objeto, habilidad, movs, naturaleza = 'Modesta') => ({ nombre, objeto, habilidad, naturaleza, puntos: [2, 32, 0, 32, 0, 0], movs })
const relleno = [
  set('Incineroar', 'Baya Zidra', 'Intimidación', ['Sorpresa', 'Envite Ígneo', 'Última Palabra', 'Protección']),
  set('Sneasler', 'Banda Aguante', 'Liviano', ['A Bocajarro', 'Garra Nociva', 'Sorpresa', 'Protección']),
]
const partida = (a, b) => {
  const g = crear([validar([...a, ...relleno]), validar([...b, ...relleno])], reglas, 0)
  for (const i of [0, 1]) decidir(g, i, 1, elegir, 1)
  return g
}
test('catálogo completo y megaevoluciones de ambos lados', () => {
  const require = createRequire(import.meta.url)
  const dex = require('./showdown-md').Dex.mod('champions') // el simulador que usa el motor
  const datos = require('../juego/datos.json')
  for (const [tabla, origen, motor] of [[objetos, datos.items, dex.items], [habilidades, datos.abil, dex.abilities]]) {
    const ids = new Set(Object.values(tabla).map(x => x.id))
    for (const k of Object.keys(origen)) {
      assert(ids.has(k), k)
      assert(motor.get(k).exists, k)
    }
  }
  const apoyo = ['Raichu', 'Blastoise', 'Venusaur', 'Scizor', 'Garchomp', 'Charizard']
  const protege = n => set(n, '', criaturas[n].habilidades[0], ['Protección'])
  for (const [n, c] of Object.entries(criaturas)) for (const m of c.megas || []) {
    const grupo = [n, ...apoyo.filter(x => x !== n).slice(0, 3)].map(protege)
    grupo[0].objeto = m.piedra
    const grupoRival = apoyo.slice(0, 4).map(protege)
    const g = partida(grupo, grupoRival)
    assert(vista(g, 0).lados[0].equipo[0].megable, m.id)
    decidir(g, 0, 2, [{mov:0, mega:true}, {mov:0}], 2)
    decidir(g, 1, 2, [{mov:0}, {mov:0}], 2)
    for (const yo of [0,1]) {
      const x = vista(g, yo).lados[0].equipo[0]
      assert.equal(x.especieId, m.id, m.id)
      assert(x.mega, m.id)
      if (!yo) {
        if (m.habilidad === 'Calco') assert(grupoRival.slice(0, 2).some(p => p.habilidad === x.habilidad))
        else assert.equal(x.habilidad, m.habilidad, m.id)
      }
    }
  }
})
test('datos reales de Champions: tipos dobles, eficacias y puntos', () => {
  assert.equal(eficacia('Eléctrico', ['Agua', 'Volador']), 4)
  assert.equal(eficacia('Tierra', ['Fuego', 'Volador']), 0)
  assert.equal(eficacia('Fuego', ['Planta', 'Acero']), 4)
  assert.deepEqual(criaturas.Garchomp.tipos, ['Dragón', 'Tierra'])
  for (const c of Object.values(criaturas)) assert(c.tipos.length && c.base.length === 6)
  assert.throws(() => validar(generar().map((x, i) => (i ? x : { ...x, puntos: [32, 32, 32, 0, 0, 0] }))))
  assert.throws(() => validar(generar().map((x, i) => (i ? x : { ...x, movs: ['Transformación', ...x.movs.slice(1)] }))))
  // Ditto ya se puede usar: solo aprende Transformación.
  assert.doesNotThrow(() => validar(generar().map((x, i) => (i ? x : { ...x, nombre: 'Ditto', habilidad: 'Impostor', movs: ['Transformación'] }))))
})
test('prioridad, protección, clima, campo, inmunidad, megaevolución y tiempos', () => {
  const g = partida(
    [
      set('Charizard', 'Charizardite Y', 'Mar Llamas', ['Onda Ígnea', 'Protección', 'Día Soleado', 'Lanzallamas']),
      set('Venusaur', 'Restos', 'Clorofila', ['Bomba Lodo', 'Protección', 'Campo de Hierba', 'Energibola']),
      set('Ditto', 'Pañuelo Elección', 'Impostor', ['Transformación']),
      set('Garchomp', 'Vidasfera', 'Piel Tosca', ['Terremoto', 'Protección', 'Garra Dragón', 'Avalancha']),
    ],
    [
      set('Garchomp', 'Vidasfera', 'Piel Tosca', ['Terremoto', 'Protección', 'Garra Dragón', 'Avalancha']),
      set('Scizor', 'Casco Dentado', 'Experto', ['Puño Bala', 'Protección', 'Tijera X', 'Ala de Acero']),
      set('Charizard', 'Charizardite Y', 'Mar Llamas', ['Onda Ígnea', 'Protección', 'Día Soleado', 'Lanzallamas']),
      set('Venusaur', 'Restos', 'Clorofila', ['Bomba Lodo', 'Protección', 'Campo de Hierba', 'Energibola']),
    ],
  )
  const v = () => vista(g, 0).lados
  assert(v()[0].equipo[0].megable)
  assert.throws(() => decidir(g, 0, 2, [{ cambio: 2 }, { cambio: 2 }], 2))
  decidir(g, 0, 2, [{ mov: 2, mega: true }, { mov: 2 }], 2)
  decidir(g, 1, 2, [{ mov: 1 }, { mov: 0, obj: 0 }], 2)
  assert(g.log.indexOf('Scizor usa Puño Bala') < g.log.indexOf('Charizard usa Día Soleado'))
  assert(g.log.includes('Charizard megaevoluciona en Mega Charizard Y'))
  assert.equal(v()[0].equipo[0].especie, 'Mega Charizard Y')
  assert(v()[0].usada && !v()[0].equipo[0].megable)
  assert.equal(g.clima.nombre, 'sol')
  assert.equal(g.terreno.nombre, 'hierba')
  decidir(g, 0, 3, [{ mov: 3, obj: 0 }, { mov: 1 }], 3)
  decidir(g, 1, 3, [{ mov: 0 }, { mov: 1 }], 3)
  assert(g.log.includes('Charizard es inmune'))
  assert(g.log.includes('Venusaur se protege'))
  decidir(g, 0, g.version, [{ mov: 1 }, { mov: 1 }], 4)
  // El tiempo para decidir se cuenta desde que se ha podido ver el turno.
  assert(g.limite > 4 + 30000 && !reloj(g, 4 + 30000))
  // Al acabarse el turno se elige por quien no ha decidido y la partida sigue.
  const turno = g.turno
  assert(reloj(g, g.limite))
  assert(g.fase !== 'fin' && g.log.includes('Se acaba el tiempo y se elige solo · lado 2') && !g.log.includes('Se acaba el tiempo y se elige solo · lado 1'))
  assert(g.fase === 'relevo' || g.turno === turno + 1)
})
test('estados, efectos extra, cambios de estadísticas, Ditto y relevo', () => {
  const g = partida(
    [
      set('Gengar', 'Restos', 'Cuerpo Maldito', ['Fuego Fatuo', 'Bola Sombra', 'Protección', 'Onda Certera']),
      set('Ditto', 'Pañuelo Elección', 'Impostor', ['Transformación']),
      set('Gardevoir', 'Gafas Especiales', 'Sincronía', ['Fuerza Lunar', 'Brillo Mágico', 'Protección', 'Psíquico']),
      set('Garchomp', 'Vidasfera', 'Piel Tosca', ['Terremoto', 'Protección', 'Garra Dragón', 'Avalancha']),
    ],
    [
      set('Gyarados', 'Restos', 'Intimidación', ['Cascada', 'Danza Dragón', 'Protección', 'Colmillo Hielo'], 'Firme'),
      set('Snorlax', 'Baya Ziuela', 'Sebo', ['Golpe Cuerpo', 'Terremoto', 'Protección', 'Fuerza Bruta'], 'Firme'),
      set('Garchomp', 'Vidasfera', 'Piel Tosca', ['Terremoto', 'Protección', 'Garra Dragón', 'Avalancha']),
      set('Scizor', 'Casco Dentado', 'Experto', ['Puño Bala', 'Protección', 'Tijera X', 'Ala de Acero']),
    ],
  )
  assert(g.log.includes('Ditto se transforma en Snorlax')) // copia al de su columna
  assert.equal(vista(g, 0).lados[0].equipo[1].movs[0], 'Golpe Cuerpo')
  decidir(g, 0, g.version, [{ mov: 0, obj: 0 }, { mov: 2 }], 3)
  decidir(g, 1, g.version, [{ mov: 1 }, { mov: 2 }], 3)
  const b = vista(g, 1).lados[1].equipo
  assert(b[0].estado === 'quemadura' || g.log.includes('Fallo frente a Gyarados'))
  assert.equal(b[0].mod[5], 1)
  for (let n = 0; n < 30 && g.fase !== 'relevo' && g.fase !== 'fin'; n++) {
    decidir(g, 0, g.version, ia(g, 0), 4)
    decidir(g, 1, g.version, ia(g, 1), 4)
  }
  assert.equal(g.fase, 'relevo')
  const s = vista(g, 0).lados[0]
  assert(s.faltan.length && s.banco.length)
  const orden = [0, 1].map((i) => (s.faltan.includes(i) ? { cambio: s.banco[s.faltan.indexOf(i)] } : null))
  decidir(g, 0, g.version, orden, 5)
  assert.equal(g.fase, 'turno')
})
test('relevos a la izquierda, a la derecha y dobles sin repetir reserva', () => {
  const grupo = [
    set('Regieleki', 'Gafas Elección', 'Transistor', ['Explosión', 'Protección'], 'Miedosa'),
    set('Camerupt', '', 'Roca Sólida', ['Autodestrucción', 'Protección'], 'Mansa'),
    set('Farigiraf', 'Restos', 'Cola Armadura', ['Protección'], 'Serena'),
    set('Rillaboom', '', 'Espesura', ['Protección']),
  ]
  for (const puestos of [[0],[1],[0,1]]) {
    const g = partida(grupo, grupo)
    decidir(g, 0, 2, [0,1].map(i => ({mov: puestos.includes(i) ? 0 : 1})), 2)
    decidir(g, 1, 2, [{mov:1},{mov:1}], 2)
    assert.equal(g.fase, 'relevo')
    assert.deepEqual(vista(g, 0).lados[0].faltan, puestos)
    assert(vista(g,1).confirmado)
    assert.throws(() => decidir(g,0,3,[null,null],3), /reserva/)
    if (puestos.length === 2)
      assert.throws(() => decidir(g,0,3,[{cambio:3},{cambio:3}],3), /repetida/)
    decidir(g, 0, 3, [0,1].map(i => puestos.includes(i) ? {cambio:3-i} : null), 3)
    assert.equal(g.fase, 'turno')
    for (const yo of [0,1])
      assert.deepEqual(vista(g,yo).lados[0].campo, [0,1].map(i => puestos.includes(i) ? 3-i : i))
    assert(!vista(g,1).confirmado)
  }
})
test('Voltiocambio e Ida y Vuelta encadenan relevos y reanudan el turno', () => {
  const grupo = [
    set('Regieleki', '', 'Transistor', ['Voltiocambio']),
    set('Scizor', '', 'Experto', ['Ida y Vuelta']),
    set('Farigiraf', '', 'Cola Armadura', ['Protección']),
    set('Camerupt', '', 'Roca Sólida', ['Protección']),
  ]
  const rival = [
    set('Rillaboom', '', 'Espesura', ['Desarme']),
    set('Raichu', '', 'Electricidad Estática', ['Protección']),
    grupo[2], grupo[3],
  ]
  const g = partida(grupo, rival)
  decidir(g, 0, 2, [{mov:0,obj:0},{mov:0,obj:0}], 2)
  decidir(g, 1, 2, [{mov:0,obj:0},{mov:0}], 2)
  assert.deepEqual(vista(g,0).lados[0].faltan,[0])
  decidir(g, 0, 3, [{cambio:3},null], 3)
  assert.deepEqual(vista(g,0).lados[0].faltan,[1])
  decidir(g, 0, 4, [null,{cambio:2}], 4)
  // Una tirada alta de Ida y Vuelta puede debilitar también al rival.
  if (!g.lados[1].equipo[0].ps) {
    assert.deepEqual(vista(g,1).lados[1].faltan,[0])
    assert(vista(g,0).confirmado)
    decidir(g, 1, 5, [{cambio:2},null], 5)
  }
  assert.equal(g.fase,'turno')
  assert.deepEqual(g.lados[0].campo,[3,2])
  assert.equal(g.turno,2)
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
        : // El primer ataque que no esté bloqueado: con equipos al azar puede tocar Última Baza y similares.
          { mov: Math.max(0, s.equipo[n].movs.findIndex((_, j) => !s.equipo[n].bloqueados?.includes(j))), obj: r.campo.findIndex((v) => v !== null) },
  )
}
// ---------- La página reproduce el turno paso a paso ----------
// Se carga la interfaz real sin navegador: solo hacen falta sus dos funciones puras.
const interfaz = new Function(
  'window',
  'document',
  'matchMedia',
  'localStorage',
  'addEventListener',
  readFileSync(new URL('../combates-modos.js', import.meta.url), 'utf8') + readFileSync(new URL('../combates-narra.js', import.meta.url), 'utf8') + readFileSync(new URL('../combates-ui.js', import.meta.url), 'utf8') + ';return VistaArena',
)({}, { getElementById: () => null, addEventListener() {} }, () => ({ matches: false, addEventListener() {} }), { getItem: () => null }, () => {})
const comprobarPasos = (g, yo) => {
  const c = JSON.parse(JSON.stringify(vista(g, yo)))
  if (!c.antes) return
  const V = interfaz.escenaInicial(c)
  interfaz.medirPasos(c)
  for (const p of c.pasos) {
    const barra = () => V.lados[p.l]?.puestos[p.p]
    const { i, vida, ps } = barra() || {}
    interfaz.aplicar(V, p)
    // El número que se enseña es lo que se mueve la barra. PS exactos, solo en los propios.
    if (!p.va) continue
    const y = barra()
    assert.equal(p.va.pct === '<1' ? 0 : p.va.pct, Math.abs(y.vida - vida), p.t)
    assert.equal(p.va.ps, p.l === yo ? Math.abs(y.ps - ps) : null, p.t)
    if (p.va.pct !== '<1') assert.equal(p.va.sube, y.vida > vida, p.t)
    if (p.k === 'daño') assert(!p.va.sube && i === y.i, p.t)
  }
  const que = 'yo ' + yo + ' · ' + g.pasos.map((p) => p.k + ':' + p.t).join(' / ')
  assert.equal(V.clima?.nombre, c.clima?.nombre, que)
  assert.equal(V.terreno?.nombre, c.terreno?.nombre, que)
  assert.equal(!!V.espacio, !!c.espacio, que)
  c.lados.forEach((s, l) => {
    const v = V.lados[l]
    assert.deepEqual(v.puestos.map((x) => x?.i ?? null), s.campo, que)
    assert.deepEqual(Object.keys(v.cond).sort(), Object.keys(s.cond).sort(), que)
    s.puestos.forEach((y, k) => {
      if (!y) return
      for (const d of ['vida', 'ps', 'estado', 'especieId', 'tipos', 'mega', 'transformado', 'mod', 'vol']) assert.deepEqual(v.puestos[k][d], y[d], d + ' · ' + que)
    })
  })
  // Los PS exactos solo se ven en el lado propio.
  assert(!c.pasos.some((p) => p.l !== undefined && p.l !== yo && 'ps' in p), que)
  assert(!/undefined|null|NaN/.test(c.pasos.map((p) => p.t).join()), que)
}
test('los pasos del turno llevan la escena de antes a la de después, para los dos jugadores y quien mira', () => {
  const n = (k) => Math.floor(Math.random() * k)
  // Equipos con muchos movimientos de estado, Ditto y Zoroark para que salga de todo.
  const variado = () => {
    const e = generar()
    for (const x of e) {
      const m = criaturas[x.nombre].movimientos.filter((y) => movimientos[y].clase === 'estado').sort(() => Math.random() - 0.5)
      x.movs = [...new Set([x.movs[0], ...m, ...x.movs])].slice(0, 4)
    }
    if (n(2) && !e.some((x) => x.nombre === 'Ditto')) Object.assign(e[0], { nombre: 'Ditto', habilidad: 'Impostor', movs: ['Transformación'] })
    if (n(2) && !e.some((x) => x.nombre === 'Zoroark')) Object.assign(e[1], { nombre: 'Zoroark', habilidad: 'Ilusión', movs: criaturas.Zoroark.movimientos.slice(5, 9) })
    return e
  }
  for (let k = 0; k < 14; k++) {
    const g = crear([variado(), variado()], reglas, 0)
    for (const l of [0, 1]) decidir(g, l, 1, elegir, 1)
    for (let t = 0; t < 40; t++) {
      for (const yo of [0, 1, -1]) comprobarPasos(g, yo)
      if (g.fase === 'fin') break
      const l = g.pendientes[0] ? 1 : 0
      const orden = ia(g, l)
      if (g.fase === 'turno')
        orden.forEach((o, i) => {
          const x = g.lados[l].campo[i] != null && vista(g, l).lados[l].equipo[g.lados[l].campo[i]]
          const libres = o?.mov !== undefined && x ? x.movs.map((_, j) => j).filter((j) => !x.bloqueados.includes(j)) : []
          if (libres.length) Object.assign(o, { mov: libres[n(libres.length)], obj: n(2) })
        })
      decidir(g, l, g.version, orden, 2)
    }
  }
})
test('Empapar a un Zoroark disfrazado enseña el tipo Agua a los dos', () => {
  // Zoroark entra con el aspecto del último de los cuatro elegidos. Según quién esté al lado, Empapar puede fallar: se repite hasta que da.
  const quien = Object.keys(criaturas).find((n) => criaturas[n].movimientos.includes('Empapar'))
  const de = (nombre, habilidad, movs) => ({ nombre, objeto: '', habilidad, naturaleza: 'Modesta', puntos: [32, 0, 0, 0, 0, 0], movs })
  let visto = 0
  for (let k = 0; k < 40 && visto < 3; k++) {
    const otros = generar().filter((x) => !['Zoroark', quien].includes(x.nombre)).slice(0, 5)
    const g = crear([[de('Zoroark', 'Ilusión', ['Protección', 'Pulso Umbrío']), ...otros], [de(quien, criaturas[quien].habilidades[0], ['Empapar']), ...otros]], reglas, 0)
    for (const l of [0, 1]) decidir(g, l, 1, elegir, 1)
    for (const l of [0, 1]) decidir(g, l, 2, ia(g, l).map((x, i) => (i ? x : { mov: l ? 0 : 1, obj: 0 })), 2)
    const paso = g.pasos.find((p) => p.l === 0 && p.r !== undefined && /ahora es de tipo/.test(p.t))
    if (!paso) continue
    visto++
    assert.deepEqual(paso.tipos, ['Agua'])
    assert.match(paso.t, /de tipo Agua$/)
    for (const yo of [0, 1, -1]) comprobarPasos(g, yo)
  }
  assert(visto > 0)
})
test('Empapar se ve también si el Pokémon imitado megaevoluciona al lado del disfraz', () => {
  const de = (nombre, objeto, habilidad, movs) => ({ nombre, objeto, habilidad, naturaleza: 'Modesta', puntos: [32, 0, 0, 0, 0, 0], movs })
  const quien = Object.keys(criaturas).find((n) => criaturas[n].movimientos.includes('Empapar'))
  const piedra = criaturas.Kangaskhan.megas[0].piedra
  const banda = (n) => de(n, '', criaturas[n].habilidades[0], ['Protección'])
  const mios = [de('Zoroark', '', 'Ilusión', ['Pulso Umbrío']), banda('Milotic'), banda('Snorlax'), de('Kangaskhan', piedra, criaturas.Kangaskhan.habilidades[0], ['Protección']), banda('Pikachu'), banda('Garchomp')]
  const suyos = [de(quien, '', criaturas[quien].habilidades[0], ['Empapar', 'Protección']), ...['Milotic', 'Snorlax', 'Pikachu', 'Garchomp', 'Kangaskhan'].filter((n) => n !== quien).map(banda)].slice(0, 6)
  const g = crear([mios, suyos], reglas, 0)
  for (const l of [0, 1]) decidir(g, l, 1, elegir, 1)
  const quieto = { mov: 0, obj: 0 }
  // Zoroark sale disfrazado de Kangaskhan. Entra a su lado el de verdad, megaevoluciona, y después llega Empapar.
  const pulso = { mov: 0, obj: 1 }
  const turno = (mio, suyo) => {
    const v = g.version
    decidir(g, 0, v, mio, 2)
    decidir(g, 1, v, suyo, 2)
  }
  turno([pulso, { cambio: 3 }], [{ mov: 1 }, quieto])
  turno([pulso, { mov: 0, mega: true }], [{ mov: 1 }, quieto])
  turno([pulso, quieto], [{ mov: 0, obj: 0 }, quieto])
  const visto = vista(g, 1).lados[0].puestos[0]
  assert.equal(visto.i, 3, 'va disfrazado de Kangaskhan')
  assert(g.pasos.some((p) => /ahora es de tipo Agua/.test(p.t)))
  assert.deepEqual(visto.tipos, ['Agua'])
  for (const yo of [0, 1, -1]) comprobarPasos(g, yo)
})
test('Plegaria Vital: se elige a un debilitado, vuelve con media vida y la partida no se atasca', () => {
  const una = (n, movs) => ({ nombre: n, objeto: '', habilidad: criaturas[n].habilidades[0], naturaleza: 'Modesta', puntos: [0, 0, 0, 0, 0, 0], movs })
  const pawmot = una('Pawmot', ['Plegaria Vital', 'Protección']),
    fuera = una('Pelipper', ['Protección'])
  let hechas = { reserva: 0, sola: 0 }
  for (let k = 0; k < 60 && !(hechas.reserva && hechas.sola); k++) {
    const g = crear([[pawmot, una('Gengar', ['Mismo Destino', 'Protección']), una('Milotic', ['Surf']), una('Snorlax', ['Descanso']), fuera, una('Raichu', ['Rayo'])], generar()], reglas, 0)
    // Una de cada dos, Pawmot sale el último y la usa cuando ya no quedan reservas: ahí se atascaba.
    const tarde = k % 2
    decidir(g, 0, 1, tarde ? [1, 2, 3, 0] : elegir, 1)
    decidir(g, 1, 1, elegir, 1)
    let usada = false
    for (let t = 0; t < 60 && g.fase !== 'fin'; t++) {
      assert(!g.pendientes.every(Boolean), 'alguien tiene que decidir')
      const l = g.pendientes[0] ? 1 : 0,
        s = vista(g, 0).lados[0]
      if (l || (g.fase === 'relevo' && !s.reviven.length)) decidir(g, l, g.version, ia(g, l, 'facil'), 2)
      else if (g.fase === 'relevo') {
        const caido = s.caidos[0],
          puesto = s.reviven[0],
          orden = (n) => [0, 1].map((i) => (i === puesto ? { cambio: n } : null))
        hechas[s.banco.length ? 'reserva' : 'sola']++
        usada = true
        assert.deepEqual(s.faltan, [puesto])
        assert.throws(() => decidir(g, 0, g.version, orden(s.campo[puesto]), 2), /no válida/)
        const max = g.lados[0].equipo[caido].max
        decidir(g, 0, g.version, orden(caido), 2)
        assert(g.pasos.some((p) => p.k === 'cura' && p.i === caido && /revive$/.test(p.t) && p.ps === Math.floor(max / 2)))
        for (const yo of [0, 1, -1]) comprobarPasos(g, yo)
      } else {
        const orden = s.campo.map((n) => {
          if (n === null) return null
          const x = s.equipo[n],
            j = !usada && !(tarde && s.banco.length) && g.lados[0].equipo.some((y, i) => s.elegidos.includes(i) && !y.ps) ? x.movs.indexOf('Plegaria Vital') : x.movs.indexOf('Protección')
          return { mov: j >= 0 && !x.bloqueados.includes(j) ? j : 0, obj: 0 }
        })
        try {
          decidir(g, 0, g.version, orden, 2)
        } catch {
          decidir(g, 0, g.version, ia(g, 0, 'facil'), 2)
        }
      }
    }
  }
  assert(hechas.reserva && hechas.sola, JSON.stringify(hechas))
})
const mas = [set('Milotic', '', 'Escama Especial', ['Surf', 'Recuperación', 'Rayo Hielo', 'Protección']), set('Raichu', '', 'Electricidad Estática', ['Rayo', 'Onda Trueno', 'Sorpresa', 'Protección'])]
test('con el mismo Pokémon en los dos lados, cada golpe y cada cambio van a su puesto', () => {
  const chomp = set('Garchomp', '', 'Piel Tosca', ['Danza Espada', 'Garra Dragón', 'Terremoto', 'Protección'], 'Alegre')
  const g = partida([chomp, set('Whimsicott', '', 'Bromista', ['Viento Afín', 'Protección', 'Fuerza Lunar', 'Otra Vez']), ...mas], [chomp, set('Talonflame', '', 'Cuerpo Llama', ['Protección', 'Viento Afín', 'Pájaro Osado', 'Fuego Fatuo']), ...mas])
  decidir(g, 0, g.version, [{ mov: 0 }, { mov: 0 }], 2)
  decidir(g, 1, g.version, [{ mov: 1, obj: 0 }, { mov: 0 }], 2)
  const sube = g.pasos.find((p) => p.k === 'mod')
  assert.deepEqual([sube.l, sube.p, sube.v], [0, 0, 2])
  const golpe = g.pasos.find((p) => p.k === 'daño')
  assert.deepEqual([golpe.l, golpe.p, golpe.a], [0, 0, [1, 0]])
  assert.equal(golpe.ef, 'muy eficaz')
  assert.deepEqual([golpe.tipo, golpe.clase], ['Dragón', 'físico'])
  assert(g.pasos.findIndex((p) => p.k === 'usa' && p.l === 1 && p.p === 0) < g.pasos.indexOf(golpe))
  assert.equal(g.pasos.find((p) => p.k === 'lado').l, 0)
  for (const yo of [0, 1, -1]) comprobarPasos(g, yo)
})
test('el Sustituto se paga con PS y recibe los golpes; rendirse o agotar el tiempo no repite el turno', () => {
  const g = partida(
    [set('Clefable', '', 'Ignorante', ['Sustituto', 'Señuelo', 'Fuerza Lunar', 'Protección']), set('Whimsicott', '', 'Bromista', ['Protección', 'Viento Afín', 'Fuerza Lunar', 'Otra Vez']), ...mas],
    [set('Torkoal', '', 'Caparazón', ['Lanzallamas', 'Protección', 'Fuego Fatuo', 'Onda Ígnea']), set('Whimsicott', '', 'Bromista', ['Protección', 'Viento Afín', 'Fuerza Lunar', 'Otra Vez']), ...mas],
  )
  decidir(g, 0, g.version, [{ mov: 0 }, { mov: 0 }], 2)
  decidir(g, 1, g.version, [{ mov: 0, obj: 0 }, { mov: 0 }], 2)
  const crea = g.pasos.find((p) => p.que === 'sustituto')
  assert(crea.vida < 100 && crea.empieza)
  assert(!g.pasos.some((p) => p.k === 'daño' && p.l === 0 && p.p === 0))
  assert(g.pasos.some((p) => p.k === 'sustituto' && p.l === 0 && p.p === 0))
  for (const yo of [0, 1, -1]) comprobarPasos(g, yo)
  const otra = structuredClone(g)
  rendir(g, 0, 3)
  assert.deepEqual(g.pasos.map((p) => p.k), ['final'])
  reloj(otra, 1e9)
  assert.equal(otra.pasos.filter((p) => p.k === 'usa').length, 0)
})
test(
  'PostgreSQL y WebSocket · dos perfiles, cola, reconexión, Elo y repetición',
  { timeout: 60000 },
  async (t) => {
    let ahora = Date.now()
    const e = await entorno(cfg, () => ahora)
    t.after(() => e.cerrar())
    const salud = await (await fetch(e.url + '/salud')).json()
    assert(salud.listo)
    assert.equal(salud.regulacion, 'M-D')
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
    assert.deepEqual(Object.keys((await z('observar', { id })).lados[0].equipo[0]), ['nombre', 'especie', 'especieId', 'tipos'])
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
    // Elo de antes y de después, en la vista de los dos.
    const signo = c.ganador === null ? 0 : c.ganador === 0 ? 16 : -16
    assert.deepEqual(c.elo, { antes: [1000, 1000], cambio: [signo, -signo] })
    // El enlace compartido se abre sin cuenta, solo desde la web, y no lleva nada que no se viera.
    const enlace = (x, origin = cfg.origen) => fetch(e.url + '/repeticion?id=' + x, { headers: { origin } })
    const publica = await (await enlace(id)).json()
    assert.deepEqual(publica.pasos, pasos)
    assert.deepEqual(publica.jugadores, [{ nombre: 'Luz', avatar: 'red' }, { nombre: 'Rio', avatar: 'cynthia' }])
    const secretos = /"(stats|puntos|naturaleza|elegidos|banco|semilla|entradas|cuenta|correo|email|bloqueados|ayudas|ps)"/
    assert(!secretos.test(JSON.stringify(publica)), secretos.exec(JSON.stringify(publica))?.[0])
    for (const v of publica.pasos)
      for (const s of v.lados)
        for (const x of s.equipo) assert(x.vida !== undefined || (!x.movs && !x.habilidad), 'un Pokémon que no ha salido no enseña nada')
    assert.equal((await enlace('00000000-0000-4000-8000-000000000000')).status, 404)
    assert.equal((await enlace("x' OR 1=1")).status, 404)
    assert.equal((await enlace(id, 'https://otra.web')).status, 404)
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
      turno: 300,
      propio: 60,
    })
    const codigo = invitacion.sala.codigo
    await assert.rejects(z('entrar', { codigo }))
    assert.equal((await reconectado('estado')).invitaciones[0].codigo, codigo)
    const equipo = (await reconectado('guardar', { datos: generar(), nombre: 'Nuevo' })).id
    const priv = (await reconectado('entrar', { codigo, equipo })).combate
    assert.equal((await enlace(priv.id)).status, 404, 'una serie en juego no se puede ver con el enlace')
    assert.equal(priv.lados[0].equipo[0].movs.length, 4)
    assert.equal(priv.lados[0].equipo[0].stats, undefined)
    for (let i = 0; i < 2; i++) {
      const m = (await a('estado')).combate
      await a('orden', { id: priv.id, version: m.version, orden: elegir })
      ahora += 11000
      await e.app.ejecutar('reloj')
      // A quien no eligió se le ponen sus cuatro primeros. Pierde la partida al gastar todo su tiempo propio.
      const juega = (await a('estado')).combate
      assert.deepEqual([juega.fase, juega.turno, juega.tiempo], ['turno', 1, [60000, 60000]])
      ahora = juega.abre + 1000
      await a('orden', { id: priv.id, version: juega.version, orden: acciones(juega) })
      ahora = juega.abre + 60000
      await e.app.ejecutar('reloj')
      assert.deepEqual((await a('estado', { anterior: priv.id })).combate.partidas.at(-1).motivo, 'Tiempo agotado')
      ahora += 10100
      await e.app.ejecutar('reloj')
    }
    assert.deepEqual((await a('estado', { anterior: priv.id })).combate.marcador, [2, 0])
    assert.equal((await a('ranking', { liga: 'personalizado' })).top.length, 0)
    const practica = { ...cfgPartida, modo: 'ia', dificultad: 'campeon', comunidad: generar() }
    await assert.rejects(a('entrar', { ...practica, dificultad: 'inventada' }))
    await assert.rejects(a('entrar', { ...practica, comunidad: practica.comunidad.slice(1) }))
    const bot = (await a('entrar', practica)).combate
    assert.equal(bot.reglas.dificultad, 'campeon')
    assert.deepEqual(bot.lados[1].equipo.map(x => x.nombre), practica.comunidad.map(x => x.nombre))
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
    // Revancha con el mismo equipo aleatorio, y solo con partidas propias.
    const mios = (x) => x.lados[0].equipo.map((y) => y.nombre)
    const otra = (await a('entrar', { ...cfgPartida, modo: 'ia', revancha: bot.id })).combate
    assert.deepEqual(mios(otra), mios(bot))
    await a('rendir', { id: otra.id })
    const ajena = (await z('entrar', { ...cfgPartida, modo: 'ia', revancha: bot.id })).combate
    assert.notDeepEqual(mios(ajena), mios(bot))
    await z('rendir', { id: ajena.id })
    const guiada = (await z('entrar', { modo: 'ia', guiado: true })).combate
    assert(guiada.reglas.guiado && guiada.lados[0].equipo[0].nombre === 'Charizard')
    await z('rendir', { id: guiada.id })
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

test('un enlace de Showdown solo pide ese equipo a Showdown y devuelve lo justo', async () => {
  const pedidas = []
  const pedir = (cuerpo) => async (url) => (pedidas.push(url), new Response(cuerpo))
  assert.deepEqual(
    await equipoShowdown('/equipo-showdown?id=12&clave=ab9', pedir(']{"team":"Pikachu|||","title":"T","ownerid":"x"}')),
    { team: 'Pikachu|||', title: 'T' },
  )
  assert.equal(pedidas[0], 'https://teams.pokemonshowdown.com/api/getteam?full=1&teamid=12&password=ab9')
  assert.deepEqual(await equipoShowdown('/equipo-showdown?id=1', pedir(']{"team":null}')), { team: null, title: '' })
  await assert.rejects(equipoShowdown('/equipo-showdown?id=1&url=https://malo.es', pedir('{}')))
  await assert.rejects(equipoShowdown('/equipo-showdown?id=1', pedir('<html>')))
})
test('jugadores en línea: lista, retos a desconocidos, rechazo y desconexión', { timeout: 30000 }, async (t) => {
  const e = await entorno(cfg)
  t.after(() => e.cerrar())
  const p = {}
  for (const n of ['Luz', 'Rio', 'Sol']) {
    await e.cuenta(n)
    p[n] = await cliente(e.url, n)
    await assert.rejects(p[n]('linea', { activo: true }), 'sin perfil no se puede')
    await p[n]('alta', { nombre: n, avatar: '🦊' })
  }
  const { Luz, Rio, Sol } = p
  const reto = { modo: 'privado', liga: 'aleatorio', hoja: 'OTS', bo: 1, invitado: 'Rio' }
  assert.deepEqual((await Luz('estado')).linea, { yo: false, total: 0, jugadores: [], ocultos: 2 })
  await assert.rejects(Luz('entrar', reto), /en línea/)
  await assert.rejects(Rio('linea', { activo: 'sí' }))
  assert.equal((await Rio('linea', { activo: true })).linea.yo, true)
  const { linea } = await Luz('estado')
  assert.deepEqual([linea.jugadores.map((x) => [x.nombre, x.estado]), linea.ocultos], [[['Rio', 'libre']], 1])
  assert.deepEqual(Object.keys(linea.jugadores[0]), ['nombre', 'avatar', 'estado', 'liga'])
  // Nadie se reta a sí mismo.
  await assert.rejects(Rio('entrar', reto))
  const { sala } = await Luz('entrar', reto)
  assert.equal(sala.invitado, 'Rio')
  assert.equal((await Rio('estado')).invitaciones[0].de, 'Luz')
  await Sol('rechazar', { codigo: sala.codigo })
  assert.equal((await Rio('estado')).invitaciones.length, 1, 'otro no puede rechazar por ti')
  assert.equal((await Rio('rechazar', { codigo: sala.codigo })).invitaciones.length, 0)
  assert.equal((await Luz('estado')).sala, null)
  const otra = (await Luz('entrar', reto)).sala
  await Rio('entrar', { codigo: otra.codigo })
  assert.equal((await Sol('estado')).linea.jugadores[0].estado, 'jugando')
  await assert.rejects(Sol('entrar', reto), /libre/)
  await Luz('rendir', { id: (await Luz('estado')).combate.id })
  // Retos cruzados: se puede aceptar aunque tengas el tuyo enviado, y no queda ninguna sala.
  await Luz('linea', { activo: true })
  const ida = (await Luz('entrar', reto)).sala
  await Rio('entrar', { ...reto, invitado: 'Luz' })
  await assert.rejects(Rio('entrar', { ...reto, invitado: 'Luz' }), /Ya estás/)
  const cruzado = (await Rio('entrar', { codigo: ida.codigo })).combate
  assert.equal((await Luz('estado')).combate.id, cruzado.id)
  assert.equal((await e.db.query('SELECT * FROM arena.salas')).rows.length, 0)
  await Luz('rendir', { id: cruzado.id })
  // Y a quien está buscando rival también.
  await Rio('entrar', { ...reto, modo: 'amistoso', invitado: undefined })
  const mientras = (await Luz('entrar', reto)).sala
  await Rio('rendir', { id: (await Rio('entrar', { codigo: mientras.codigo })).combate.id })
  await Luz('linea', { activo: false })
  await Rio('entrar', { ...reto, modo: 'amistoso', invitado: undefined })
  const busca = (await Sol('estado')).linea.jugadores[0]
  assert.deepEqual([busca.estado, busca.liga], ['buscando', 'aleatorio'])
  // Otra pestaña de la misma persona ya está en línea. Al cerrarlas todas, desaparece.
  const Rio2 = await cliente(e.url, 'Rio')
  assert.equal((await Rio2('estado')).linea.yo, true)
  Rio.cerrar()
  assert.equal((await Sol('estado')).linea.total, 1)
  Rio2.cerrar()
  await new Promise((ok) => setTimeout(ok, 200))
  assert.deepEqual((await Sol('estado')).linea, { yo: false, total: 0, jugadores: [], ocultos: 1 })
})
