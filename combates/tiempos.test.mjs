// Los relojes de torneo y el combate con los seis. node --test combates/tiempos.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { crear, decidir, ia, reloj, vista } from './motor.mjs'
import { criaturas, generar, movimientos } from './catalogo.mjs'

const reglas = (mas) => ({ hoja: 'OTS', bo: 1, seleccion: 90, turno: 45, duracion: 1800, propio: 600, dificultad: 'facil', ...mas })
const nueva = (mas) => crear([generar(), generar()], reglas(mas), 0)
const sale = (g, orden = [0, 1, 2, 3], t = 1000) => [0, 1].forEach((l) => decidir(g, l, g.version, orden, t))

test('no tocar nada no acaba la partida: se elige solo hasta el final', () => {
  const g = nueva()
  assert.equal(g.limite, 90000)
  reloj(g, 90000)
  assert.deepEqual([g.fase, g.lados.map((s) => s.elegidos)], ['turno', [[0, 1, 2, 3], [0, 1, 2, 3]]])
  for (let i = 0; i < 4 && g.fase === 'turno'; i++) {
    const { turno } = g
    assert.equal(g.limite, g.abre + 45000)
    assert(!reloj(g, g.limite - 1))
    reloj(g, g.limite)
    if (g.fase !== 'fin') assert(g.turno > turno || g.fase === 'relevo')
  }
  assert.notEqual(g.motivo, 'Tiempo agotado')
})
test('cada uno gasta solo su tiempo, y mirar el turno no cuenta', () => {
  const g = nueva()
  sale(g)
  assert.deepEqual(g.tiempo, [600000, 600000], 'elegir equipo va aparte')
  const abre = g.abre
  assert(abre > 1000, 'primero se ve la entrada')
  decidir(g, 0, g.version, ia(g, 0), abre + 5000)
  // El rival no nota que ya has decidido: ni en su límite ni en tu tiempo.
  assert.deepEqual([vista(g, 1).limite, vista(g, 1).tiempo], [abre + 45000, [600000, 600000]])
  assert.equal(vista(g, 0).tiempo[0], 595000)
  decidir(g, 1, g.version, ia(g, 1), abre + 40000)
  assert.deepEqual(g.tiempo, [595000, 560000])
})
test('quien gasta todo su tiempo pierde esa partida; cambiar la elección no regala tiempo', () => {
  const g = nueva()
  sale(g)
  g.tiempo = [600000, 20000]
  assert.equal(vista(g, 1).limite, g.abre + 20000)
  decidir(g, 0, g.version, ia(g, 0), g.abre + 1000)
  assert.throws(() => decidir(g, 1, g.version, ia(g, 1), g.abre + 20000), /ya se cerró/)
  reloj(g, g.limite)
  assert.deepEqual([g.fase, g.ganador, g.motivo], ['fin', 0, 'Tiempo agotado'])
  const h = nueva()
  sale(h)
  decidir(h, 0, h.version, ia(h, 0), h.abre + 1000)
  decidir(h, 0, h.version, null, h.abre + 2000)
  decidir(h, 0, h.version, ia(h, 0), h.abre + 30000)
  decidir(h, 1, h.version, ia(h, 1), h.abre + 31000)
  assert.equal(h.tiempo[0], 570000)
})
test('a los 30 minutos gana quien tenga más Pokémon en pie', () => {
  const g = nueva()
  sale(g)
  g.lados[1].equipo[0].ps = 0
  g.lados[1].equipo[1].ps = 0
  g.fin = g.limite = g.abre + 10
  reloj(g, g.fin)
  assert.deepEqual([g.fase, g.ganador, g.motivo], ['fin', 0, 'Tiempo agotado'])
})
test('contra la máquina no hay límite por turno', () => {
  const g = nueva({ libre: true })
  sale(g)
  assert.equal(vista(g, 0).limite, g.abre + 600000)
  assert(!reloj(g, g.abre + 599000))
})
test('los seis: dos contra dos, con cuatro detrás, en los cuatro niveles', () => {
  for (const dificultad of ['facil', 'medio', 'dificil', 'campeon']) {
    const g = nueva({ seis: true, dificultad })
    assert.throws(() => decidir(g, 0, g.version, [0, 1, 2, 3], 1), /seis/)
    decidir(g, 0, g.version, [5, 4, 3, 2, 1, 0], 1)
    decidir(g, 1, g.version, ia(g, 1), 1)
    assert.deepEqual([g.lados[0].campo, g.lados[0].elegidos, vista(g, 0).lados[0].banco.length], [[5, 4], [5, 4, 3, 2, 1, 0], 4])
    assert.equal(new Set(g.lados[1].elegidos).size, 6)
    for (let n = 0; g.fase !== 'fin' && n < 400; n++) {
      const l = g.pendientes[0] ? 1 : 0
      decidir(g, l, g.version, ia(g, l, l ? dificultad : 'facil'), g.abre + 1000)
    }
    assert.deepEqual([g.fase, g.motivo], ['fin', 'Fin del combate'])
    // Quien pierde ha visto caer a los seis.
    if (g.ganador !== null) assert.equal(g.lados[1 - g.ganador].equipo.filter((x) => !x.ps).length, 6)
  }
})
// Zoroark: se disfraza del último del equipo que siga en pie, juegue uno con cuatro o con los seis, y al recibir un golpe vuelve a ser él.
const con = (nombre, movs, habilidad = criaturas[nombre].habilidades[0]) => ({ nombre, objeto: '', habilidad, naturaleza: 'Fuerte', puntos: [0, 0, 0, 0, 0, 0], movs })
const explota = Object.keys(movimientos).find((n) => movimientos[n].id === 'explosion')
const bomba = Object.keys(criaturas).find((n) => explota && criaturas[n].movimientos.map((m) => (typeof m === 'number' ? Object.keys(movimientos)[m] : m)).includes(explota))
const golpea = con('Garchomp', ['Garra Dragón', 'Protección'])
const rival = [golpea, con('Scizor', ['Protección']), ...['Charizard', 'Venusaur', 'Milotic', 'Incineroar'].map((n) => con(n, ['Protección']))]
for (const seis of [false, true])
  test(`Zoroark se disfraza del último y se descubre al recibir un golpe, con ${seis ? 'seis' : 'cuatro'}`, () => {
    const mio = [con('Zoroark', ['Protección', 'Pulso Umbrío'], 'Ilusión'), con('Clefable', ['Protección']), con('Gengar', ['Protección']), con('Milotic', ['Protección']), con('Venusaur', ['Protección']), con('Incineroar', ['Protección'])]
    const g = crear([mio, rival], reglas({ seis }), 0)
    const orden = seis ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3]
    sale(g, orden)
    const ultimo = orden.at(-1)
    assert.equal(g.lados[0].disfraz[0].i, ultimo)
    // El rival ve al último; su dueño sabe quién es.
    assert.equal(vista(g, 1).lados[0].puestos[0].especie, mio[ultimo].nombre)
    assert.equal(vista(g, 0).lados[0].puestos[0].especie, 'Zoroark')
    decidir(g, 0, g.version, [{ mov: 1, obj: 1 }, { mov: 0 }], g.abre + 1)
    decidir(g, 1, g.version, [{ mov: 0, obj: 0 }, { mov: 0 }], g.abre + 2)
    const golpe = g.pasos.findIndex((p) => p.k === 'daño' && p.l === 0 && p.p === 0),
      revela = g.pasos.findIndex((p) => p.k === 'revela' && p.l === 0)
    assert(golpe >= 0 && revela > golpe, 'se descubre justo después del golpe')
    assert.deepEqual(g.lados[0].disfraz, {})
    if (g.lados[0].campo[0] === 0) assert.equal(vista(g, 1).lados[0].puestos[0].especie, 'Zoroark')
  })
test('Zoroark: si el último ya ha caído, copia al último que siga en pie', () => {
  assert(bomba, 'hace falta alguien con Explosión')
  const mio = [con(bomba, [explota]), con('Gengar', ['Protección']), con('Zoroark', ['Protección'], 'Ilusión'), con('Milotic', ['Protección']), con('Venusaur', ['Protección']), con('Incineroar', ['Protección'])]
  const g = crear([mio, rival], reglas(), 0)
  sale(g)
  decidir(g, 0, g.version, [{ mov: 0 }, { mov: 0 }], g.abre + 1)
  decidir(g, 1, g.version, [{ mov: 1 }, { mov: 0 }], g.abre + 2)
  assert.equal(g.fase, 'relevo')
  // Entra Milotic por el caído, que pasa a ser el último. Después, Zoroark entra por Gengar.
  decidir(g, 0, g.version, [{ cambio: 3 }, null], g.abre + 1)
  decidir(g, 0, g.version, [{ mov: 0 }, { cambio: 2 }], g.abre + 1)
  decidir(g, 1, g.version, [{ mov: 1 }, { mov: 0 }], g.abre + 2)
  assert.equal(g.lados[0].equipo[0].ps, 0)
  assert.equal(g.lados[0].disfraz[2].i, 1, 'copia a Gengar, no al caído')
})