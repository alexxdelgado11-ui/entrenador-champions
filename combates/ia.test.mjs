// Los niveles de la IA: órdenes válidas, juego limpio y la ayuda de daño solo contra la máquina.
import test from 'node:test'
import assert from 'node:assert/strict'
import { generar } from './catalogo.mjs'
import { batalla, crear, decidir, ia, validarOrden, vista } from './motor.mjs'
import { contexto } from './campeon.mjs'

const reglas = (mas) => ({ hoja: 'OTS', bo: 1, seleccion: 90, turno: 60, duracion: 1e6, ...mas })
const T = 1e12
// Juega con los dos lados llevados por la máquina. mira(g, lado, orden) ve cada orden antes de darla.
function partida(r, niveles, mira = () => {}, equipos = [generar(), generar()]) {
  const g = crear(equipos, r, T)
  for (let v = 0; g.fase !== 'fin' && v < 300; v++) {
    const ver = g.version
    for (const l of [0, 1])
      if (!g.pendientes[l] && g.version === ver) {
        const o = ia(g, l, niveles[l])
        mira(g, l, o)
        decidir(g, l, ver, o, T)
      }
    assert.notEqual(g.version, ver, 'la partida avanza')
  }
  assert.equal(g.fase, 'fin')
  return g
}

for (const hoja of ['OTS', 'CTS'])
  test('Campeón da siempre órdenes válidas · ' + hoja, () => {
    const fallo = console.error,
      errores = []
    console.error = (...a) => errores.push(a.map(String).join(' '))
    try {
      for (let k = 0; k < 6; k++) partida(reglas({ hoja, dificultad: 'campeon' }), ['campeon', 'campeon'], (g, l, o) => validarOrden(g, l, o))
    } finally {
      console.error = fallo
    }
    assert.deepEqual(errores, [])
  })

test('los cuatro niveles terminan la partida', () => {
  for (const n of ['facil', 'medio', 'dificil', 'campeon']) partida(reglas({ dificultad: n }), ['facil', n])
})

test('Campeón no usa la orden que ya has confirmado', () => {
  let n = 0
  partida(reglas({ dificultad: 'campeon' }), ['facil', 'campeon'], (g, l, o) => {
    if (l !== 1 || g.fase !== 'turno' || !g.pendientes[0] || n > 5) return
    const sin = structuredClone(g)
    sin.pendientes[0] = null
    assert.deepEqual(ia(sin, 1, 'campeon'), o)
    n++
  })
  assert(n > 0)
})

test('Campeón elige sus cuatro sin conocer tus puntos ni, con hoja cerrada, tus movimientos', () => {
  const [a, b] = [generar(), generar()]
  const otro = structuredClone(a)
  for (const x of otro) Object.assign(x, { puntos: [32, 0, 32, 0, 2, 0], naturaleza: 'Osada', movs: x.movs.slice(0, 1) })
  const elige = (yo) => ia(crear([yo, b], reglas({ hoja: 'CTS', dificultad: 'campeon' }), T), 1)
  assert.deepEqual([...elige(a)], [...elige(otro)])
})

// Lo que Campeón (lado 1) sabe del Pokémon rival que está delante, tras jugar un turno.
const mon = (nombre, objeto, habilidad, movs) => ({ nombre, objeto, habilidad, naturaleza: 'Fuerte', puntos: [0, 0, 0, 0, 0, 0], movs })
const RELLENO = [
  mon('Milotic', 'Restos', 'Tenacidad', ['Escaldar', 'Protección']),
  mon('Garchomp', 'Vidasfera', 'Piel Tosca', ['Garra Dragón', 'Protección']),
  mon('Venusaur', 'Semilla Milagro', 'Clorofila', ['Bomba Lodo', 'Protección']),
  mon('Raichu', '', 'Pararrayos', ['Rayo', 'Protección']),
]
const RIVAL = [mon('Audino', '', 'Regeneración', ['Golpe Cuerpo', 'Protección']), mon('Snorlax', '', 'Sebo', ['Golpe Cuerpo', 'Protección']), ...RELLENO]
function trasUnTurno(equipo, hoja, orden) {
  const g = crear([equipo, RIVAL], reglas({ hoja, dificultad: 'campeon' }), T)
  for (const l of [0, 1]) decidir(g, l, g.version, [0, 1, 2, 3], T)
  if (orden) {
    const v = g.version
    decidir(g, 0, v, orden, T)
    decidir(g, 1, v, [{ mov: 1 }, { mov: 1 }], T)
  }
  assert.equal(g.fase, 'turno')
  const X = contexto(g, batalla(g), 1)
  return { u: X.arma().u[10], vel: X.rapidez(10) }
}
test('con hoja cerrada, Campeón no deduce un objeto Elegido que no se ha visto', () => {
  const con = (o, hoja) => trasUnTurno([mon('Incineroar', o, 'Intimidación', ['Envite Ígneo', 'Protección']), ...RELLENO.slice(0, 3), RIVAL[0], RIVAL[1]], hoja, [{ mov: 0, obj: 0 }, { mov: 1 }])
  assert.deepEqual(con('Pañuelo Elección', 'CTS'), con('Baya Zidra', 'CTS'))
  assert.equal(con('Pañuelo Elección', 'OTS').u.fijo, 'flareblitz', 'con hoja abierta sí se sabe')
})
test('con hoja cerrada, un Ditto transformado no delata su objeto', () => {
  const con = (o) => trasUnTurno([mon('Ditto', o, 'Impostor', ['Transformación']), ...RELLENO.slice(0, 3), RIVAL[0], RIVAL[1]], 'CTS')
  assert.deepEqual(con('Pañuelo Elección'), con('Baya Zidra'))
})
// La prueba general: se cambia al azar todo lo que no se ha visto del rival y Campeón tiene que saber exactamente lo mismo.
test('nada de lo que Campeón calcula depende de un dato oculto', () => {
  const al = (l) => l[Math.floor(Math.random() * l.length)]
  const sabe = (g, b, l) => {
    const X = contexto(g, b, l),
      { u, lados } = X.arma()
    const golpes = lados[1].flatMap((r) => lados[0].flatMap((m) => [...u[r].movs.map((k) => X.golpe(r, m, k.k)), ...u[m].movs.map((k) => X.golpe(m, r, k.k))]))
    return JSON.stringify([u, lados[1].map((r) => [X.rapidez(r), X.margen(r)]), golpes])
  }
  let n = 0
  for (const hoja of ['OTS', 'CTS'])
    for (let k = 0; k < 6; k++)
      partida(reglas({ hoja, dificultad: 'campeon' }), ['facil', 'facil'], (g, l) => {
        if (l !== 1 || g.fase !== 'turno') return
        const b = batalla(g)
        for (const p of b.sides[0].pokemon) {
          const v = g.visto[0][p.ec],
            vida = p.hp / p.maxhp
          p.set.nature = al(['Adamant', 'Bold', 'Timid', 'Quiet'])
          p.set.evs = { hp: al([0, 32]), atk: al([0, 32]), def: al([0, 32]), spa: 0, spd: 0, spe: al([0, 32]) }
          if (!p.transformed) {
            p.maxhp += al([0, 16, 32]) * (vida === 1 || !p.hp ? 1 : 0)
            if (vida === 1) p.hp = p.maxhp
            for (const s of ['atk', 'def', 'spa', 'spd', 'spe']) p.storedStats[s] += al([0, 10, 30])
          }
          if (hoja === 'OTS') continue
          if (!v.objeto) {
            p.item = al(['', 'choicescarf', 'lifeorb', 'assaultvest'])
            if (al([0, 1]) && p.moveSlots[0]) p.volatiles.choicelock = { id: 'choicelock', target: p, move: p.moveSlots[0].id }
          }
          if (!v.habilidad && !p.species.isMega && !p.transformed) {
            p.ability = al(['hugepower', 'levitate', 'unburden', 'sturdy'])
            if (al([0, 1])) p.volatiles.unburden = { id: 'unburden', target: p }
          }
        }
        assert.equal(sabe(g, b, 1), sabe(g, batalla(g), 1))
        n++
      })
  assert(n > 20)
})
test('un Ditto transformado no delata sus puntos de PS', () => {
  const con = (ps) => trasUnTurno([{ ...mon('Ditto', 'Baya Zidra', 'Impostor', ['Transformación']), puntos: [ps, 0, 0, 0, 0, 0] }, ...RELLENO.slice(0, 3), RIVAL[0], RIVAL[1]], 'OTS')
  assert.deepEqual(con(32), con(0))
})
test('un Zoroark disfrazado se trata como el Pokémon que aparenta', () => {
  const con = (o, orden) => trasUnTurno([mon('Zoroark', o, 'Ilusión', ['Pulso Umbrío', 'Protección']), RELLENO[1], RELLENO[0], RELLENO[2], RIVAL[0], RIVAL[1]], 'OTS', orden)
  const { u } = con('Banda Aguante')
  assert.deepEqual(u, con('Pañuelo Elección').u)
  assert.notEqual(u.h, 'illusion')
  // Tampoco después de atacar, cuando el objeto Elegido ya lo ata
  assert.equal(con('Pañuelo Elección', [{ mov: 0, obj: 0 }, { mov: 1 }]).u.fijo, '')
})

test('el daño estimado solo lo ve quien juega contra la máquina', () => {
  let visto = 0
  partida(reglas({ dificultad: 'facil' }), ['facil', 'facil'], (g) => {
    if (g.fase !== 'turno') return
    const { previa } = vista(g, 0).lados[0]
    assert(previa.orden.length >= 2)
    for (const ataques of previa.dano)
      for (const d of (ataques || []).flat()) if (d) assert(d.a <= d.z && d.a >= 0 && [0, 1, 2].includes(d.k), JSON.stringify(d))
    assert.equal(vista(g, 1).lados[0].previa, undefined)
    assert.equal(vista(g).lados[0].previa, undefined)
    visto++
  })
  assert(visto > 0)
  partida(reglas(), ['facil', 'facil'], (g) => assert.equal(vista(g, 0).lados[0].previa, undefined))
})
