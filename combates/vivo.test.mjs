// La batalla que se guarda viva en memoria da exactamente lo mismo que rehacerla con la semilla y las órdenes. node --test combates/vivo.test.mjs
// CUANTOS=300 node --test vivo.test.mjs juega más combates.
import test from 'node:test'
import assert from 'node:assert/strict'
import { crear, decidir, ia, vista } from './motor.mjs'
import { criaturas, generar, validar } from './catalogo.mjs'

const CUANTOS = +process.env.CUANTOS || 40
const uno = (l) => l[Math.floor(Math.random() * l.length)]
// Movimientos y habilidades al azar entre todos los que puede llevar: salen casos que un equipo normal no toca (Plegaria Vital, trampas, repeticiones…).
const raro = () =>
  validar(
    generar().map((x) => {
      const c = criaturas[x.nombre],
        m = [...c.movimientos].sort(() => Math.random() - 0.5).slice(0, 4)
      if (c.movimientos.includes('Plegaria Vital')) m[0] = 'Plegaria Vital'
      return { ...x, movs: [...new Set(m)], habilidad: uno(c.habilidades) }
    }),
  )
// Una orden cualquiera de las que se pueden dar.
function cualquiera(g, l) {
  const v = vista(g, l).lados[l]
  if (g.fase === 'seleccion') return [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, g.reglas.seis ? 6 : 4)
  const banco = [...v.banco].sort(() => Math.random() - 0.5),
    caidos = [...v.caidos]
  if (g.fase === 'relevo') return [0, 1].map((i) => (!v.faltan.includes(i) ? null : { cambio: v.reviven.includes(i) ? caidos.shift() : banco.shift() }))
  return v.campo.map((n) => {
    if (n === null || v.equipo[n].pasivo) return null
    const x = v.equipo[n],
      libres = x.movs.map((_, j) => j).filter((j) => !x.bloqueados.includes(j))
    if (!x.atrapado && banco.length && Math.random() < 0.15) return { cambio: banco.shift() }
    return { mov: uno(libres) ?? 0, obj: Math.floor(Math.random() * 2), mega: Math.random() < 0.5, ...(Math.random() < 0.1 ? { aliado: true } : {}) }
  })
}
test('también con equipos raros y órdenes al azar', () => {
  let n = 0,
    revividos = 0
  for (let k = 0; k < CUANTOS; k++) {
    const g = crear([raro(), raro()], { hoja: 'OTS', bo: 1, seleccion: 90, turno: 45, duracion: 1800, propio: 600, ...(k % 5 ? {} : { seis: true }) }, 0)
    while (g.fase !== 'fin' && g.turno < 35) {
      const l = g.pendientes[0] ? 1 : 0,
        h = copia(g)
      let orden = cualquiera(g, l),
        e1,
        e2
      const prueba = (x) => {
        try {
          decidir(x, l, x.version, orden, 2)
        } catch (e) {
          if (!e.publico) throw e
          return e.message
        }
      }
      e1 = prueba(g)
      e2 = prueba(h)
      assert.equal(e1, e2)
      // Atrapado sin saberlo o algo parecido: se rechaza igual en las dos y se sigue con la máquina.
      if (e1) {
        assert.equal(JSON.stringify(g), JSON.stringify(h))
        orden = ia(g, l, 'facil')
        assert.equal(prueba(g), undefined)
        prueba(h)
      }
      if (g.pasos.some((p) => /revive/.test(p.t || ''))) revividos++
      assert.equal(JSON.stringify(g), JSON.stringify(h))
      n++
    }
  }
  console.log('órdenes raras comparadas', n, '· turnos con Plegaria Vital', revividos)
})
const copia = (g) => JSON.parse(JSON.stringify(g))
test(`viva y rehecha coinciden en ${CUANTOS} combates, también tras órdenes imposibles`, () => {
  let turnos = 0,
    rechazos = 0
  for (let k = 0; k < CUANTOS; k++) {
    const liga = ['aleatorio', 'megas', 'tipo'][k % 3]
    const g = crear([generar(liga), generar(liga)], { hoja: 'OTS', bo: 1, seleccion: 90, turno: 45, duracion: 1800, propio: 600, dificultad: 'facil', ...(k % 4 ? {} : { seis: true }) }, 0)
    while (g.fase !== 'fin' && g.turno < 40) {
      const lado = g.pendientes[0] ? 1 : 0
      // De vez en cuando, algo que no se puede hacer: ni cambia nada ni estropea la batalla.
      if (Math.random() < 0.3) {
        const antes = JSON.stringify(g)
        for (const mala of [[{ mov: 9 }, { mov: 0 }], [{ cambio: 0 }, { cambio: 0 }], [{ mov: 0 }, { mov: 0 }, { mov: 0 }], 'x', null]) assert.throws(() => decidir(g, lado, g.version, mala, 2), (e) => e.publico === true), rechazos++
        assert.equal(JSON.stringify(g), antes)
      }
      const orden = ia(g, lado),
        h = copia(g)
      // Un cambio al azar para que no todo sean ataques.
      const banco = vista(g, lado).lados[lado].banco || []
      if (g.fase === 'turno' && orden[0] && banco.length && Math.random() < 0.25) {
        const con = [{ cambio: banco[0] }, orden[1]?.cambio === banco[0] ? null : orden[1]]
        try {
          decidir(h, lado, h.version, con, 2)
          decidir(g, lado, g.version, con, 2)
          assert.equal(JSON.stringify(g), JSON.stringify(h))
          turnos++
          continue
        } catch (e) {
          if (!e.publico) throw e
          const z = JSON.stringify(g)
          assert.throws(() => decidir(g, lado, g.version, con, 2), (x) => x.publico === true)
          assert.equal(JSON.stringify(g), z)
        }
      }
      const h2 = copia(g)
      decidir(g, lado, g.version, orden, 2)
      decidir(h2, lado, h2.version, orden, 2)
      assert.equal(JSON.stringify(g), JSON.stringify(h2))
      turnos++
    }
  }
  assert(turnos > CUANTOS * 5 && rechazos > 20)
  console.log('órdenes comparadas', turnos, '· rechazos', rechazos)
})
