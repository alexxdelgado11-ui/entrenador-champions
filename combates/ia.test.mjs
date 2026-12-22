// Los niveles de la IA: órdenes válidas, juego limpio y la ayuda de daño solo contra la máquina.
import test from 'node:test'
import assert from 'node:assert/strict'
import { generar } from './catalogo.mjs'
import { crear, decidir, ia, validarOrden, vista } from './motor.mjs'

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
