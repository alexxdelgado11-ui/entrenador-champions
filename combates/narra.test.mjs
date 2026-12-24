// Cada frase que narra el motor tiene su patrón y sale traducida, sin restos de español. PARTIDAS=200 para buscar más a fondo.
import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { crear, decidir, ia, vista } from './motor.mjs'
import { criaturas, generar, movimientos } from './catalogo.mjs'

const lee = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const Narra = vm.runInNewContext(lee('../combates-narra.js') + ';NarraArena')
const datos = JSON.parse(lee('../juego/datos.json')),
  en = JSON.parse(lee('../juego/nombres-en.json')),
  dic = JSON.parse(lee('../juego/combates-en.json'))
const nombres = {
  P: Object.fromEntries(datos.mons.map((m) => [m.e, en.P[m.n]])),
  T: { Normal: 'Normal' },
  ...Object.fromEntries([['M', 'moves'], ['I', 'items'], ['A', 'abil']].map(([k, o]) => [k, Object.fromEntries(Object.entries(datos[o]).map(([x, v]) => [v.e, en[k][x]?.[0]]))])),
}
const lista = Object.keys(movimientos)
const al = (l) => l[Math.floor(Math.random() * l.length)]
// Ataques al azar entre los que aprende: salen muchos más efectos que con los equipos de siempre.
const equipo = () =>
  generar().map((x) => {
    const sabe = criaturas[x.nombre].movimientos.map((i) => lista[i] ?? i)
    return { ...x, movs: [...new Set(Array.from({ length: 12 }, () => al(sabe)))].slice(0, 4) }
  })
// Devuelve lo que falta por traducir en una frase.
function falta(t, c) {
  const mal = []
  const T = (s, ...v) => {
    const k = s.join('{}')
    if (!Object.hasOwn(dic, k)) mal.push(k)
    let i = 0
    return (dic[k] ?? k).replace(/\{(\d*)\}/g, (_, n) => v[n === '' ? i++ : +n])
  }
  const nom = (k, x) => (k === 'T' ? 'tipo ' + x : nombres[k][x] ?? x)
  // Un efecto que se llama igual en los dos idiomas no es un fallo.
  const iguales = new Set(Object.values(nombres).flatMap((o) => Object.entries(o).filter(([a, b]) => a === b).map(([a]) => a)))
  if (!Narra.buscar(t)) mal.push('sin patrón')
  Narra.traducir(t, c, { T, nom })
  return mal.filter((x) => !iguales.has(x))
}

test('todas las frases del combate se traducen', () => {
  const fallos = new Map()
  let frases = 0
  for (let n = 0; n < +(process.env.PARTIDAS || 15); n++) {
    const g = crear([equipo(), equipo()], { hoja: 'OTS', bo: 1, seleccion: 90, turno: 60, duracion: 1e6 }, 1e12)
    for (let v = 0; g.fase !== 'fin' && v < 120; v++) {
      const ver = g.version
      for (const l of [0, 1]) {
        if (g.pendientes[l] || g.version !== ver) continue
        const o = ia(g, l, 'facil')
        const raro = g.fase === 'turno' && o.map((x) => x && (x.mov === undefined ? x : { ...x, mov: Math.floor(Math.random() * 4), obj: Math.floor(Math.random() * 2) }))
        try {
          decidir(g, l, ver, raro || o, 1e12)
        } catch {
          decidir(g, l, ver, o, 1e12)
        }
      }
      for (const yo of [0, -1]) {
        const c = { ...vista(g, yo), jugadores: [{ nombre: 'Ana de Luz' }, { nombre: 'Leo' }] }
        for (const p of c.pasos || []) {
          if (!p.t) continue
          const crudo = p.t.replace(/⟦(\d)\.(\d)⟧/g, (_, l, i) => {
            const m = c.lados[l].equipo[i].nombre
            return p.k === 'entra' ? m : yo < 0 ? m + ' de ' + c.jugadores[l].nombre : +l === yo ? m : m + ' rival'
          })
          const t = Narra.explica(crudo, c, c.jugadores.map((x) => x.nombre))
          frases++
          const mal = falta(t, c)
          if (mal.length) fallos.set(mal.join(' + '), t)
        }
      }
    }
  }
  assert(frases > 500)
  assert.deepEqual([...fallos], [])
})
test('cada golpe y cada cura dicen cuánto, en PS y porcentaje si es tuyo y solo en porcentaje si no', () => {
  const c = { yo: 0, jugadores: [{ nombre: 'a' }, { nombre: 'b' }] }
  const T = (s, ...v) => { let i = 0; return (dic[s.join('{}')] ?? s.join('{}')).replace(/\{(\d*)\}/g, (_, n) => v[n === '' ? i++ : +n]) }
  const di = (t, p) => Narra.conCantidad(t, p)
  const casos = [
    ['Pikachu rival recibe un golpe muy eficaz.', { k: 'daño', va: { pct: 48, ps: null } }, 'Pikachu rival recibe un golpe muy eficaz. Pierde un 48 % de sus PS.', 'Foe Pikachu takes a super effective hit. It loses 48% of its HP.'],
    ['Pikachu recibe un golpe.', { k: 'daño', va: { pct: 48, ps: 83 } }, 'Pikachu recibe un golpe. Pierde 83 PS (48 %).'],
    ['Pikachu rival pierde PS por el veneno.', { k: 'herido', va: { pct: 12, ps: null } }, 'Pikachu rival pierde un 12 % de sus PS por el veneno.'],
    ['Pikachu gasta parte de sus PS.', { k: 'herido', va: { pct: 50, ps: 80 } }, 'Pikachu gasta 80 PS (50 %).'],
    ['Pikachu recupera PS por Restos.', { k: 'cura', va: { pct: 6, ps: 12, sube: true } }, 'Pikachu recupera 12 PS (6 %) por Restos.'],
    ['Pikachu rival recupera PS.', { k: 'cura', va: { pct: '<1', ps: null, sube: true } }, 'Pikachu rival recupera un <1 % de sus PS.'],
    ['Pikachu crea un sustituto.', { k: 'efecto', va: { pct: 25, ps: 40 } }, 'Pikachu crea un sustituto. Pierde 40 PS (25 %).'],
  ]
  for (const [t, p, es, en] of casos) {
    assert.equal(di(t, p), es)
    for (const f of es.split(/(?<=\.) (?=Pierde|Recupera)/)) assert.deepEqual(falta(f, c), [], f)
    if (en) assert.equal(Narra.traducir(es, c, { T, nom: (_, x) => x }), en)
  }
  assert.equal(di('Pikachu se quema.', { k: 'sufre' }), 'Pikachu se quema.')
})
test('el final y los nombres de los jugadores', () => {
  const T = (s, ...v) => (dic[s.join('{}')] ?? s.join('{}')).replace(/\{(\d*)\}/g, (_, n) => (n === '' ? v.shift() : v[n]))
  const c = { yo: -1, jugadores: [{ nombre: 'Ana_1' }, { nombre: 'Máquina' }] }
  const dice = (t) => Narra.traducir(Narra.explica(t, c, ['Ana_1', 'Máquina']), c, { T, nom: (_, x) => x })
  assert.equal(dice('Rendición · Gana el lado 2'), 'Forfeit: AI wins.')
  assert.equal(dice('Fin del combate · Gana el lado 1'), 'Battle over: Ana_1 wins.')
  assert.equal(dice('Tiempo agotado · Empate'), 'Time’s up: draw.')
  assert.equal(dice('Entra Pikachu · lado 2'), 'Pikachu enters the battle (AI).')
  assert.equal(dice('Púas se activa en el lado 2'), 'Spikes takes effect on AI’s side.')
})
test('ningún patrón tapa a otro', () => {
  const pon = { P: 'Pikachu rival', E: 'Rayo', S: 'Ataque y Defensa', T: 'Agua/Hada', Z: 'el lado rival', G: 'tu equipo', J: 'Rendición', N: '3' }
  for (const f of Narra.FRASES) assert.equal(Narra.buscar(f.replace(/\{([A-Z])\}/g, (_, k) => pon[k])).clave, f.replace(/\{[A-Z]\}/g, '{}'), f)
})
test('un nombre de ataque o de jugador no confunde a los patrones', () => {
  const c = { yo: 0, jugadores: [{ nombre: 'a' }, { nombre: 'b' }] }
  const nom = (k, x) => ({ M: { 'Otra Vez': 'Encore' }, P: { Pikachu: 'Pika' } })[k]?.[x] ?? x
  const T = (s, ...v) => (dic[s.join('{}')] ?? s.join('{}')).replace(/\{\}/g, () => v.shift())
  assert.equal(Narra.traducir('Pikachu rival usa Otra Vez.', c, { T, nom }), 'Foe Pika uses Encore.')
  assert.equal(Narra.traducir('A Pikachu no le afecta.', c, { T, nom }), 'It doesn’t affect Pika.')
})
