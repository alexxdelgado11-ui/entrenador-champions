// Reglas de combate que ve el jugador, comprobadas de punta a punta: orden → motor → vista y pasos.
// Los daños esperados se calculan aquí con la fórmula, sin usar el simulador, con la tirada máxima y sin críticos.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { batalla, crear, decidir, ia, vista } from './motor.mjs'
import { GUIADO, avatares, avatarDe, validar, estadisticas, movimientos, criaturas, eficacia } from './catalogo.mjs'
const { Battle } = createRequire(import.meta.url)('./showdown-md')

let critico = false
Battle.prototype.randomizer = (d) => d // tirada máxima
const azar = Battle.prototype.randomChance
Battle.prototype.randomChance = function (n, d) {
  // Críticos a voluntad; precisión y efectos extra: ocurre lo que tenga al menos un 50 %.
  if (d === 24 || (n === 1 && [8, 2].includes(d) && critico)) return critico
  return azar ? n / d >= 0.5 : false
}
const reglas = { hoja: 'CTS', bo: 1, seleccion: 45, turno: 30, duracion: 600 }
const P0 = [0, 0, 0, 0, 0, 0]
const set = (nombre, movs, { objeto = '', habilidad, naturaleza = 'Fuerte', puntos = P0 } = {}) => ({
  nombre, objeto, habilidad: habilidad || criaturas[nombre].habilidades[0], naturaleza, puntos, movs,
})
const RESERVAS = ['Audino', 'Snorlax', 'Milotic', 'Corviknight', 'Espeon', 'Umbreon'].map((n) => set(n, ['Protección']))
const completar = (l) => validar([...l, ...RESERVAS.filter((x) => !l.some((y) => y.nombre === x.nombre))].slice(0, 6))
function partida(a, b, hoja = 'CTS') {
  const g = crear([completar(a), completar(b)], { ...reglas, hoja }, 0)
  g.sd.semilla = 'sodium,00112233445566778899aabbccddeeff'
  for (const l of [0, 1]) decidir(g, l, 1, [0, 1, 2, 3], 1)
  return g
}
const n = (m, eq) => eq.movs.indexOf(m)
// Orden corta: o('Terremoto'), o('Lanzallamas', 1), o('Protección', null, true) con mega.
const juega = (g, a, b) => {
  const orden = (l, x) => x && x.map((y, i) => {
    if (!y) return null
    if (y.cambio !== undefined) return y
    const [mov, obj, mega] = [].concat(y)
    const ficha = vista(g, l).lados[l].equipo[vista(g, l).lados[l].campo[i]]
    assert(n(mov, ficha) >= 0, mov)
    return { mov: n(mov, ficha), obj, mega }
  })
  const v = g.version
  if (!g.pendientes[0]) decidir(g, 0, v, orden(0, a), 2)
  if (g.version === v && !g.pendientes[1]) decidir(g, 1, v, orden(1, b), 2)
}
const PRO = 'Protección'
const FILO = Object.keys(movimientos).find((k) => movimientos[k].id === 'doubleedge') // sin efectos que cambien la velocidad
const ps = (g, l, i) => g.lados[l].equipo[i].ps
const perdido = (g, l, i) => g.lados[l].equipo[i].max - ps(g, l, i)
const dice = (g, t) => g.log.some((x) => (t instanceof RegExp ? t.test(x) : x === t))
const usos = (g) => g.pasos.filter((p) => p.k === 'usa' && p.t).map((p) => p.t.replace(/⟦(\d)\.(\d)\.\d⟧ usa .*/, '$1.$2'))

// Fórmula de daño a nivel 50, con los redondeos del juego.
const pr = (x) => Math.ceil(x - 0.5) // redondeo a la baja en .5
const nivel = (stat, etapa) => Math.floor(etapa >= 0 ? (stat * (2 + etapa)) / 2 : (stat * 2) / (2 - etapa))
function dano(at, de, mov, { varios, clima = 1, crit, pot = 1, stab, final = 1, at1 = 1, etapa = 0, tipos } = {}) {
  const m = movimientos[mov], fis = m.clase === 'físico'
  const A = pr(nivel(estadisticas(at)[fis ? 1 : 3], etapa) * at1), D = estadisticas(de)[fis ? 2 : 4]
  let d = Math.floor(Math.floor((22 * pr(m.potencia * pot) * A) / D) / 50) + 2
  if (varios) d = pr(d * 0.75)
  if (clima !== 1) d = pr(d * clima)
  if (crit) d = Math.floor(d * 1.5)
  const propio = stab ?? (criaturas[at.nombre].tipos.includes(m.tipo) ? 1.5 : 1)
  if (propio !== 1) d = pr(d * propio)
  d = Math.floor(d * eficacia(m.tipo, tipos || criaturas[de.nombre].tipos))
  return final !== 1 ? pr(d * final) : d
}

const saco = (nombre, op) => set(nombre, [PRO, criaturas[nombre].movimientos.find((m) => movimientos[m].id === 'rest') || criaturas[nombre].movimientos.find((m) => movimientos[m].objetivo === 'propio' && movimientos[m].id !== 'protect')], op)
const quieto = (x) => x.movs[1]

test('daño a dos objetivos: ×0,75 a cada uno, y daño completo si solo queda uno al alcance', () => {
  const a = set('Garchomp', ['Terremoto', 'Avalancha', PRO]), b = set('Corviknight', [PRO])
  const x = saco('Snorlax'), y = saco('Umbreon')
  const g = partida([a, b], [x, y])
  juega(g, ['Avalancha', PRO], [quieto(x), quieto(y)])
  const [d0, d1] = g.pasos.filter((p) => p.k === 'daño' && p.l === 1).map((p) => p.i)
  assert.deepEqual([d0, d1].sort(), [0, 1])
  assert.equal(g.pasos.find((p) => p.k === 'daño' && p.i === 0).ps, estadisticas(x)[0] - dano(a, x, 'Avalancha', { varios: true }))
  assert.equal(g.pasos.find((p) => p.k === 'daño' && p.i === 1).ps, estadisticas(y)[0] - dano(a, y, 'Avalancha', { varios: true }))
  // Uno se protege: el otro sigue recibiendo el daño repartido.
  const h = partida([a, b], [x, y])
  juega(h, ['Avalancha', PRO], [PRO, quieto(y)])
  assert.equal(h.pasos.find((p) => p.k === 'daño' && p.l === 1).ps, estadisticas(y)[0] - dano(a, y, 'Avalancha', { varios: true }))
  assert(h.pasos.some((p) => p.k === 'protege' && !p.empieza && p.l === 1 && p.i === 0))
})
test('STAB, crítico y eficacia doble', () => {
  const a = set('Garchomp', ['Garra Dragón', 'Avalancha', PRO]), b = set('Corviknight', [PRO])
  const x = saco('Snorlax'), y = saco('Charizard')
  let g = partida([a, b], [x, y])
  juega(g, [['Garra Dragón', 0], PRO], [quieto(x), PRO])
  assert.equal(g.pasos.find((p) => p.k === 'daño').ps, estadisticas(x)[0] - dano(a, x, 'Garra Dragón'))
  critico = true
  try {
    g = partida([a, b], [x, y])
    juega(g, [['Garra Dragón', 0], PRO], [quieto(x), PRO])
  } finally {
    critico = false
  }
  const p = g.pasos.find((q) => q.k === 'daño')
  assert.equal(p.crit, 1)
  assert.equal(p.ps, estadisticas(x)[0] - dano(a, x, 'Garra Dragón', { crit: true }))
  // Avalancha contra Charizard: ×4. Lo que se anuncia antes de atacar es lo mismo que pasa.
  g = partida([a, b], [x, y])
  const ay = vista(g, 0).lados[0].equipo[0].ayudas
  assert.equal(ay[1].ef[1].x, 4)
  assert.equal(ay[0].ef[1].x, 1)
  assert.deepEqual([ay[0].pp, ay[0].max], [ay[0].max, ay[0].max])
  juega(g, ['Avalancha', PRO], [PRO, PRO])
  assert.equal(vista(g, 0).lados[0].equipo[0].ayudas[1].pp, ay[1].max - 1)
  juega(g, ['Avalancha', PRO], [quieto(x), quieto(y)])
  assert.equal(g.pasos.find((q) => q.k === 'daño' && q.i === 1).ef, 'muy eficaz')
})
test('clima: habilidades que lo ponen, daño, turnos restantes y fin', () => {
  const a = set('Torkoal', ['Onda Ígnea', 'Lanzallamas', PRO], { habilidad: 'Sequía' }), b = set('Umbreon', [PRO])
  const x = saco('Snorlax'), y = saco('Milotic', { habilidad: 'Escama Especial' })
  const g = partida([a, b], [x, y])
  assert.deepEqual(g.clima, { nombre: 'sol', restan: 5 })
  juega(g, [['Lanzallamas', 0], PRO], [quieto(x), PRO])
  assert.equal(g.pasos.find((p) => p.k === 'daño').ps, estadisticas(x)[0] - dano(a, x, 'Lanzallamas', { clima: 1.5 }))
  assert.equal(vista(g, 1).clima.restan, 4)
  for (let i = 0; i < 4 && g.fase === 'turno'; i++) juega(g, [PRO, PRO], [PRO, PRO])
  assert.equal(g.clima, null)
  assert(dice(g, 'El tiempo vuelve a la normalidad'))
  // Llovizna cambia la lluvia por el sol según quien entra después (el más lento).
  const h = partida([a, b], [set('Pelipper', [PRO], { habilidad: 'Llovizna' }), y])
  assert.equal(h.clima.nombre, 'sol')
})
test('campos: potencia en el suelo, bloqueo de prioridad y turnos', () => {
  const a = set('Raichu', ['Rayo', 'Ataque Rápido', 'Campo Eléctrico', PRO].filter((m) => criaturas.Raichu.movimientos.includes(m)))
  const x = saco('Snorlax'), y = saco('Umbreon')
  const g = partida([a, set('Corviknight', [PRO])], [x, y])
  juega(g, ['Campo Eléctrico', PRO], [PRO, PRO])
  assert.deepEqual(g.terreno, { nombre: 'eléctrico', restan: 4 })
  juega(g, [['Rayo', 0], PRO], [quieto(x), quieto(y)])
  assert.equal(g.pasos.find((p) => p.k === 'daño').ps, estadisticas(x)[0] - dano(a, x, 'Rayo', { pot: 5325 / 4096 }))
})
test('pantallas: Reflejo reduce a 2/3 el daño físico en dobles y no el especial', () => {
  const a = set('Garchomp', ['Garra Dragón', 'Lanzallamas', PRO])
  const x = set('Espeon', ['Reflejo', PRO, 'Paz Mental']), y = saco('Umbreon')
  const g = partida([a, set('Corviknight', [PRO])], [y, x])
  juega(g, [PRO, PRO], [PRO, 'Reflejo'])
  assert.deepEqual(vista(g, 0).lados[1].cond, { reflejo: 4 })
  juega(g, [['Garra Dragón', 0], PRO], [quieto(y), 'Paz Mental'])
  assert.equal(g.pasos.find((p) => p.k === 'daño').ps, estadisticas(y)[0] - dano(a, y, 'Garra Dragón', { final: 2732 / 4096 }))
})
test('objetos: Vidasfera sube el daño y cuesta un 10 %; el objeto se revela al usarse', () => {
  const a = set('Garchomp', ['Garra Dragón', PRO], { objeto: 'Vidasfera' }), x = saco('Snorlax')
  const g = partida([a, set('Corviknight', [PRO])], [x, saco('Umbreon')])
  assert(!('objeto' in vista(g, 1).lados[0].equipo[0]))
  juega(g, [['Garra Dragón', 0], PRO], [quieto(x), PRO])
  assert.equal(g.pasos.find((p) => p.k === 'daño').ps, estadisticas(x)[0] - dano(a, x, 'Garra Dragón', { final: 5324 / 4096 }))
  assert.equal(perdido(g, 0, 0), Math.floor(estadisticas(a)[0] / 10))
  assert.equal(vista(g, 1).lados[0].equipo[0].objeto, 'Vidasfera')
})
test('Intimidación baja el ataque a los dos rivales y vuelve a hacerlo en cada entrada', () => {
  const a = set('Incineroar', [PRO], { habilidad: 'Intimidación' }), x = set('Garchomp', ['Garra Dragón', PRO])
  const g = partida([a, set('Umbreon', [PRO, 'Luz Lunar'])], [x, saco('Snorlax')])
  assert.deepEqual([0, 1].map((i) => vista(g, 0).lados[1].equipo[i].mod[1]), [-1, -1])
  assert.equal(vista(g, 1).lados[0].equipo[0].habilidad, 'Intimidación')
  juega(g, [PRO, 'Luz Lunar'], [['Garra Dragón', 1], PRO])
  const u = set('Umbreon', [PRO])
  assert.equal(g.pasos.find((p) => p.k === 'daño').ps, estadisticas(u)[0] - dano(x, u, 'Garra Dragón', { etapa: -1 }))
})
test('inmunidades por tipo y por habilidad, también en el aviso previo', () => {
  const a = set('Garchomp', ['Terremoto', 'Garra Dragón', PRO])
  const x = set('Corviknight', [PRO, 'Respiro']), y = set('Rotom', [PRO, 'Fuego Fatuo'], { habilidad: 'Levitación' })
  let g = partida([a, set('Charizard', [PRO])], [x, y])
  // Hoja cerrada: no se chiva de una habilidad que todavía no se ha visto.
  assert.deepEqual(vista(g, 0).lados[0].equipo[0].ayudas[0].ef.map((q) => q.x), [0, 2])
  juega(g, ['Terremoto', PRO], ['Respiro', ['Fuego Fatuo', 1]])
  assert(dice(g, /^Rotom es inmune por Levitación/))
  assert.equal(perdido(g, 1, 1), 0)
  assert.deepEqual(vista(g, 0).lados[0].equipo[0].ayudas[0].ef[1], { x: 0, por: 'Levitación' })
  g = partida([a, set('Charizard', [PRO])], [x, y], 'OTS')
  assert.deepEqual(vista(g, 0).lados[0].equipo[0].ayudas[0].ef[1], { x: 0, por: 'Levitación' })
})
test('la mega cambia la habilidad y se nota en ese mismo turno', () => {
  const a = set('Charizard', ['Lanzallamas', PRO], { objeto: 'Charizardite Y' }), x = saco('Snorlax')
  const g = partida([a, set('Umbreon', [PRO])], [x, saco('Milotic')])
  juega(g, [['Lanzallamas', 0, true], PRO], [quieto(x), PRO])
  assert.equal(g.clima.nombre, 'sol')
  const mega = criaturas.Charizard.megas.find((m) => m.piedra === 'Charizardite Y')
  const sp = mega.base[3] + 20
  const d1 = Math.floor(Math.floor((22 * movimientos.Lanzallamas.potencia * sp) / estadisticas(x)[4]) / 50) + 2
  const esperado = pr(pr(d1 * 1.5) * 1.5)
  const p = g.pasos.find((q) => q.k === 'daño' && q.l === 1)
  assert.equal(p.ps, estadisticas(x)[0] - esperado)
  const v = vista(g, 1).lados[0].equipo[0]
  assert.deepEqual([v.especie, v.mega], ['Mega Charizard Y', true])
  // Una habilidad de la mega que cambia el tipo de sus ataques se anuncia antes de megaevolucionar.
  const [nombre, con] = Object.entries(criaturas).map(([k, c]) => [k, c.megas?.find((m) => m.habilidad === 'Piel Feérica')]).find(([, m]) => m) || []
  if (con) {
    const normal = criaturas[nombre].movimientos.find((m) => movimientos[m].tipo === 'Normal' && movimientos[m].potencia >= 40)
    const h = partida([set(nombre, [normal, PRO], { objeto: con.piedra, habilidad: criaturas[nombre].habilidades.find((q) => q !== 'Piel Feérica') }), set('Umbreon', [PRO])], [saco('Garchomp'), x])
    const ay = vista(h, 0).lados[0].equipo[0].ayudas[0]
    assert.equal(ay.tipo, 'Normal')
    assert.equal(ay.mega.tipo, 'Hada')
    assert.equal(ay.mega.ef[0].x, 2)
  }
})
test('Protección para el golpe y falla más al repetirse; Sorpresa solo el primer turno', () => {
  const a = set('Incineroar', ['Sorpresa', 'Envite Ígneo', PRO], { habilidad: 'Mar Llamas' }), x = saco('Snorlax'), y = set('Milotic', ['Escaldar', PRO])
  let g = partida([a, set('Umbreon', [PRO])], [x, y])
  juega(g, [['Sorpresa', 1], PRO], [quieto(x), ['Escaldar', 0]])
  assert(g.pasos.some((p) => p.k === 'para' && p.motivo === 'flinch' && p.l === 1 && p.p === 1))
  assert(!dice(g, 'Milotic usa Escaldar'))
  // En Champions, Sorpresa queda bloqueada a partir del segundo turno, y se explica.
  const inc = vista(g, 0).lados[0].equipo[0]
  assert.deepEqual(inc.bloqueados, [0])
  assert.match(inc.ayudas[0].porque, /primer turno/)
  g = partida([a, set('Umbreon', [PRO])], [x, y])
  juega(g, [['Envite Ígneo', 1], PRO], [quieto(x), PRO])
  assert.equal(perdido(g, 1, 1), 0)
  juega(g, [['Envite Ígneo', 1], PRO], [quieto(x), PRO])
  assert(dice(g, /Milotic: el movimiento falla/) && perdido(g, 1, 1) > 0) // segunda seguida: 1/3, aquí no sale
})
test('orden del turno: prioridad, Viento Afín y Espacio Raro', () => {
  const lento = set('Snorlax', [FILO, PRO]), rapido = set('Garchomp', ['Garra Dragón', PRO])
  const x = set('Scizor', ['Puño Bala', 'Tijera X', PRO]), y = set('Farigiraf', ['Espacio Raro', 'Psíquico', PRO], { habilidad: 'Herbívoro' })
  let g = partida([rapido, lento], [x, y])
  juega(g, [['Garra Dragón', 0], [FILO, 0]], [['Puño Bala', 1], ['Espacio Raro']])
  assert.deepEqual(usos(g), ['1.0', '0.0', '0.1', '1.1'])
  assert.deepEqual(vista(g, 0).espacio, { restan: 4 })
  juega(g, [['Garra Dragón', 0], [FILO, 0]], [['Tijera X', 1], ['Psíquico', 1]])
  assert.deepEqual(usos(g).slice(0, 2), ['0.1', '1.1'])
  assert.equal(usos(g).at(-1), '0.0')
  // Viento Afín dobla la velocidad desde el mismo turno y dura cuatro.
  const v = set('Whimsicott', ['Viento Afín', PRO], { habilidad: 'Bromista' })
  g = partida([v, lento], [rapido, set('Umbreon', [PRO])])
  const [vl, vr] = [estadisticas(lento)[5], estadisticas(rapido)[5]]
  juega(g, [['Viento Afín'], [FILO, 0]], [['Garra Dragón', 1], PRO])
  assert.deepEqual(vista(g, 1).lados[0].cond, { viento: 3 })
  assert.equal(usos(g).indexOf('0.1') < usos(g).indexOf('1.0'), vl * 2 > vr)
  const medio = set('Milotic', ['Escaldar', PRO])
  g = partida([v, medio], [rapido, set('Umbreon', [PRO])])
  assert(estadisticas(medio)[5] < vr && estadisticas(medio)[5] * 2 > vr)
  juega(g, [['Viento Afín'], ['Escaldar', 0]], [['Garra Dragón', 1], PRO])
  assert(usos(g).indexOf('0.1') < usos(g).indexOf('1.0'))
  for (let i = 0; i < 3; i++) juega(g, [PRO, PRO], [PRO, PRO])
  assert.deepEqual(vista(g, 1).lados[0].cond, {})
})
test('redirección: Señuelo se lleva los golpes dirigidos a su compañero, no los que dan a los dos', () => {
  const quien = Object.keys(criaturas).find((k) => criaturas[k].movimientos.includes('Señuelo') && criaturas[k].tipos.join() !== 'Hada')
  const s = set(quien, ['Señuelo', PRO]), y = saco('Snorlax')
  const a = set('Garchomp', ['Garra Dragón', 'Avalancha', PRO])
  const g = partida([a, set('Corviknight', [PRO])], [s, y])
  juega(g, [['Garra Dragón', 1], PRO], ['Señuelo', quieto(y)])
  const golpe = g.pasos.find((p) => p.k === 'daño' || p.k === 'inmune')
  assert.equal(golpe.i, 0)
  assert(dice(g, quien + ' atrae la atención'))
  if (g.fase === 'turno' && ps(g, 1, 0)) {
    juega(g, ['Avalancha', PRO], ['Señuelo', quieto(y)])
    assert.deepEqual([...new Set(g.pasos.filter((p) => p.k === 'daño' && p.l === 1).map((p) => p.i))].sort(), [0, 1])
  }
})
test('relevos dobles: caen los dos, entran los elegidos en su puesto y sus habilidades actúan', () => {
  const a = set('Garchomp', ['Terremoto', PRO]), b = set('Corviknight', [PRO])
  const x = set('Regieleki', ['Explosión', PRO]), y = set('Camerupt', ['Autodestrucción', PRO])
  const g = partida([a, b], [x, y, set('Incineroar', [PRO], { habilidad: 'Intimidación' }), set('Pelipper', [PRO], { habilidad: 'Llovizna' })])
  juega(g, [PRO, PRO], ['Explosión', 'Autodestrucción'])
  while (g.fase === 'turno') juega(g, [PRO, PRO], [g.lados[1].campo[0] !== null ? 'Explosión' : null, g.lados[1].campo[1] !== null ? 'Autodestrucción' : null])
  assert.equal(g.fase, 'relevo')
  const f = vista(g, 1).lados[1].faltan
  decidir(g, 1, g.version, [0, 1].map((i) => (f.includes(i) ? { cambio: f.length === 2 ? 3 - i : 2 + i } : null)), 3)
  assert.equal(g.fase, 'turno')
  if (f.length === 2) {
    assert.deepEqual(vista(g, 0).lados[1].campo, [3, 2])
    assert.equal(g.clima.nombre, 'lluvia')
    assert.equal(vista(g, 1).lados[0].equipo[0].mod[1], -1)
  }
})
test('un movimiento bloqueado dice por qué', () => {
  const a = set('Garchomp', ['Garra Dragón', 'Danza Espada', PRO], { objeto: 'Pañuelo Elección' })
  const x = set('Whimsicott', ['Mofa', PRO], { habilidad: 'Bromista' }), y = saco('Snorlax')
  const g = partida([a, set('Umbreon', [PRO, 'Luz Lunar'])], [x, y])
  juega(g, [['Garra Dragón', 1], PRO], [['Mofa', 1], quieto(y)])
  const [m, o] = vista(g, 0).lados[0].equipo
  assert.deepEqual(m.bloqueados, [1, 2])
  assert.match(m.ayudas[1].porque, /Elección/)
  assert.equal(o.bloqueados.length, 0) // Umbreon se protegió de la Mofa
  juega(g, [['Garra Dragón', 1], PRO], [['Mofa', 1], PRO])
  const o2 = vista(g, 0).lados[0].equipo[1]
  if (o2.bloqueados.length) assert.match(o2.ayudas[o2.bloqueados[0]].porque, /Mofa/)
})
test('una partida empezada con el simulador anterior se termina con él', () => {
  const g = partida([set('Garchomp', ['Avalancha', PRO]), set('Corviknight', [PRO])], [saco('Snorlax'), saco('Umbreon')])
  const vieja = structuredClone(g)
  delete vieja.sd.formato // así se guardaban hasta ahora
  juega(vieja, ['Avalancha', PRO], [PRO, PRO])
  juega(g, ['Avalancha', PRO], [PRO, PRO])
  assert.deepEqual([vieja.fase, vieja.turno, g.turno], ['turno', 2, 2])
  assert(!vieja.sd.formato && g.sd.formato.endsWith('regmd'))
})
test('avatares: lista sin repetidos y emojis antiguos convertidos sin tocar la base', () => {
  assert.equal(new Set(avatares).size, avatares.length)
  assert(avatares.every((a) => /^[a-z0-9-]+$/.test(a) && !a.endsWith('-')))
  for (const viejo of ['🦊', '🦉', '🐙', '🐝', '🐢', '🐺', '🐯', '🦈', '⚙️', '', null]) assert(avatares.includes(avatarDe(viejo)))
  assert.equal(avatarDe('cynthia'), 'cynthia')
})
test('los equipos del combate guiado son legales y la partida es corta', () => {
  for (const eq of GUIADO) assert.equal(validar(eq).length, 6)
  let total = 0
  for (let k = 0; k < 12; k++) {
    const g = crear(structuredClone(GUIADO), { ...reglas, guiado: true }, 0)
    for (const l of [0, 1]) decidir(g, l, 1, [0, 1, 2, 3], 1)
    while (g.fase !== 'fin' && g.turno < 40) for (const l of [0, 1]) if (g.fase !== 'fin' && !g.pendientes[l]) decidir(g, l, g.version, ia(g, l), 2)
    assert.equal(g.fase, 'fin')
    total += g.turno
  }
  assert(total / 12 <= 6, 'media de turnos ' + total / 12)
})
test('Shiny: se ve en el campo, sigue al megaevolucionar y nadie más lo lleva', () => {
  const s = set('Scizor', ['Danza Espada', PRO], { habilidad: 'Experto' })
  s.objeto = criaturas.Scizor.megas[0].piedra
  s.brillo = true
  const g = partida([s, set('Umbreon', [PRO])], [set('Snorlax', [PRO]), set('Corviknight', [PRO])])
  const campo = () => [0, 1].flatMap((l) => vista(g, 1).lados[l].puestos.map((x) => x.brillo))
  assert.deepEqual(campo(), [true, undefined, undefined, undefined])
  juega(g, [['Danza Espada', undefined, true], PRO], [PRO, PRO])
  assert.equal(vista(g, 1).lados[0].puestos[0].especieId, 'Scizor-Mega')
  assert.deepEqual(campo(), [true, undefined, undefined, undefined])
})
test('Ilusión: el disfraz no megaevoluciona con el imitado y los intercambios van al Pokémon real', () => {
  const z = set('Zoroark', ['Triturar', PRO], { habilidad: 'Ilusión' })
  const s = set('Scizor', ['Danza Espada', PRO], { objeto: 'Scizorita', habilidad: 'Experto' })
  s.objeto = criaturas.Scizor.megas[0].piedra
  const g = partida([z, set('Umbreon', [PRO]), set('Milotic', [PRO]), s], [set('Snorlax', [PRO]), set('Corviknight', [PRO])])
  assert.equal(vista(g, 1).lados[0].puestos[0].especieId, 'Scizor')
  juega(g, [PRO, { cambio: 3 }], [PRO, PRO])
  juega(g, [PRO, ['Danza Espada', undefined, true]], [PRO, PRO])
  const v = vista(g, 1).lados[0].puestos
  assert.deepEqual([v[0].especieId, v[0].mega, v[1].especieId, v[1].mega], ['Scizor', false, 'Scizor-Mega', true])
  // Su dueño lo ve disfrazado en el campo, pero sus datos son los de verdad.
  const mio = vista(g, 0).lados[0].puestos[0]
  assert.deepEqual([mio.especieId, mio.dis.especieId], ['Zoroark', 'Scizor'])
})
test('Ilusión: entra con el aspecto del último de los cuatro y se descubre al recibir un golpe', () => {
  const g = partida([set('Zoroark de Hisui', [PRO, 'Bola Sombra'], { habilidad: 'Ilusión' }), set('Umbreon', [PRO]), set('Milotic', [PRO]), set('Corviknight', [PRO])], [set('Garchomp', ['Garra Dragón', PRO]), set('Snorlax', [PRO])])
  const entra = vista(g, 0).pasos.find((p) => p.k === 'entra' && p.l === 0 && p.p === 0)
  assert.equal(entra.x.dis.especieId, 'Corviknight')
  juega(g, [['Bola Sombra', 0], PRO], [['Garra Dragón', 0], PRO])
  const sale = vista(g, 0).pasos.find((p) => p.k === 'revela')
  assert.equal(sale.x.dis, null)
  assert.equal(vista(g, 1).pasos.find((p) => p.k === 'revela').x.especieId, 'Zoroark-Hisui')
  assert.equal(vista(g, 0).lados[0].puestos[0]?.dis, undefined)
})
test('Ditto copia al rival de su columna desde ambos lados y puestos', () => {
  for (const lado of [0, 1]) for (const puesto of [0, 1]) for (const habilidad of ['Impostor', 'Flexibilidad']) {
    const equipo = [set('Umbreon', [PRO])]
    equipo.splice(puesto, 0, set('Ditto', ['Transformación'], { habilidad }))
    const rivales = [set('Garchomp', ['Garra Dragón', PRO]), set('Snorlax', [PRO])]
    const g = lado ? partida(rivales, equipo) : partida(equipo, rivales)
    for (const yo of [0, 1]) {
      const { lados } = vista(g, yo)
      const copia = lados[lado].puestos[puesto]
      assert(copia.transformado)
      assert.equal(copia.especieId, lados[1 - lado].puestos[puesto].especieId)
      assert.deepEqual(copia.tipos, lados[1 - lado].puestos[puesto].tipos)
    }
    assert.deepEqual(vista(g, lado).lados[lado].equipo[puesto].movs, rivales[puesto].movs)
    assert.equal(g.equipos[lado][puesto].habilidad, habilidad)
    const paso = vista(g, lado).pasos.find((p) => p.transforma)
    assert.equal(paso.x.especieId, rivales[puesto].nombre)
    const reconstruida = batalla(JSON.parse(JSON.stringify(g)))
    assert.equal(reconstruida.sides[lado].active[puesto].species.name, rivales[puesto].nombre)
  }
})
test('Las partidas previas de Impostor conservan la colocación original', () => {
  const g = partida([set('Ditto', ['Transformación'], { habilidad: 'Impostor' }), set('Umbreon', [PRO])], [set('Garchomp', [PRO]), set('Snorlax', [PRO])])
  delete g.sd.dittoFrente
  assert.equal(batalla(g).sides[0].active[0].species.name, 'Snorlax')
})
test('Ditto copia la posición de entrada al salir del banquillo', () => {
  const g = partida([set('Audino', [PRO]), set('Umbreon', [PRO]), set('Ditto', ['Transformación'])], [set('Garchomp', [PRO]), set('Snorlax', [PRO])])
  juega(g, [PRO, { cambio: 2 }], [PRO, PRO])
  const x = vista(g, 0).lados[0].puestos[1]
  assert(x.transformado)
  assert.equal(x.especieId, 'Snorlax')
})
test('un movimiento de un solo objetivo también puede dirigirse al compañero', () => {
  const cura = Object.keys(movimientos).find((m) => movimientos[m].id === 'healpulse')
  const quien = Object.keys(criaturas).find((k) => criaturas[k].movimientos.includes(cura))
  const g = partida([set(quien, [cura, PRO]), saco('Snorlax')], [set('Garchomp', ['Garra Dragón', PRO]), saco('Umbreon')])
  juega(g, [PRO, quieto(saco('Snorlax'))], [['Garra Dragón', 1], PRO])
  const antes = ps(g, 0, 1)
  const j = vista(g, 0).lados[0].equipo[0].movs.indexOf(cura)
  decidir(g, 0, g.version, [{ mov: j, obj: 1, aliado: true }, { mov: 0 }], 2)
  decidir(g, 1, g.version, [{ mov: 1 }, { mov: 0 }], 2)
  assert(g.pasos.some((p) => p.k === 'usa' && p.mov === cura && p.obj[0][0] === 0 && p.obj[0][1] === 1))
  assert(ps(g, 0, 1) >= antes)
})

test('el tipo que añaden Halloween y Condena Silvana lo ven los dos, y cada movimiento cuenta lo que ha hecho', () => {
  const con = (idm) => Object.keys(movimientos).find((k) => movimientos[k].id === idm)
  const quien = (m) => Object.keys(criaturas).find((n) => criaturas[n].movimientos.includes(m))
  for (const [idm, tipo] of [['trickortreat', 'Fantasma'], ['forestscurse', 'Planta']]) {
    const m = con(idm), g = partida([set(quien(m), [m]), saco('Audino')], [saco('Snorlax'), saco('Milotic')])
    juega(g, [[m, 0], quieto(set('Audino', saco('Audino').movs))], [quieto(saco('Snorlax')), quieto(saco('Milotic'))])
    for (const yo of [0, 1]) assert.deepEqual(vista(g, yo).lados[1].puestos[0].tipos, ['Normal', tipo], m)
  }
  const m = con('trick'), g = partida([set(quien(m), [m], { objeto: 'Restos' }), saco('Audino')], [saco('Snorlax'), saco('Milotic')])
  juega(g, [[m, 0], quieto(saco('Audino'))], [quieto(saco('Snorlax')), quieto(saco('Milotic'))])
  assert(g.log.some((x) => / intercambia su objeto$/.test(x)), g.log.join(' | '))
  assert(!g.log.some((x) => /stockpile|activa Truco/.test(x)))
})
