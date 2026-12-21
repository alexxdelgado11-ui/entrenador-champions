import { randomInt } from 'node:crypto'
import { readFileSync } from 'node:fs'

export function exigir(ok, mensaje = 'Datos incorrectos') {
  if (!ok) throw Object.assign(new Error(mensaje), { publico: true })
}
export const azar = () => randomInt(1 << 24) / (1 << 24)
const elegir = (lista) => lista[randomInt(lista.length)]
export const avatares = ['🦊', '🦉', '🐙', '🐝', '🐢', '🐺', '🐯', '🦈']

// Pokémon, movimientos, habilidades, objetos, tipos y naturalezas reales de Pokémon Champions.
// Se genera con scripts/combates-juego.mjs a partir de los datos que ya usa la página.
// El combate lo simula Pokémon Showdown (mod Champions): todos los movimientos, habilidades, objetos y megas funcionan.
const juego = JSON.parse(readFileSync(new URL('./juego.json', import.meta.url), 'utf8'))
export const { tipos, tabla, naturalezas, movimientos, habilidades, objetos } = juego
const lista = Object.keys(movimientos)
// En el servidor cada Pokémon guarda sus movimientos por nombre. Al navegador viajan como posiciones.
export const criaturas = Object.fromEntries(
  Object.entries(juego.criaturas).map(([n, c]) => [n, { ...c, movimientos: c.movimientos.map((i) => lista[i]) }]),
)
export const catalogo = { avatares, ...juego }

// Eficacia de un ataque contra uno o dos tipos.
export function eficacia(tipo, defensa) {
  return [].concat(defensa).reduce((p, t) => p * (tabla[tipo]?.[t] ?? 1), 1)
}
export const MAX_PUNTO = 32
export const MAX_PUNTOS = 66
const vector = (v) =>
  Array.isArray(v) && v.length === 6 && v.every((n) => Number.isInteger(n) && n >= 0 && n <= MAX_PUNTO)
export function validar(equipo) {
  exigir(Array.isArray(equipo) && equipo.length === 6, 'Elige seis Pokémon')
  const especies = new Set(),
    items = new Set()
  return equipo.map((x, i) => {
    const { nombre, objeto, habilidad, naturaleza, puntos, movs } = x || {}
    const comprobar = (ok, msg) => exigir(ok, 'Puesto ' + (i + 1) + ' · ' + msg)
    comprobar(
      typeof nombre === 'string' &&
        Object.hasOwn(criaturas, nombre) &&
        !especies.has(nombre),
      'Pokémon desconocido o repetido',
    )
    especies.add(nombre)
    const ficha = criaturas[nombre]
    comprobar(
      objeto === '' || (typeof objeto === 'string' && Object.hasOwn(objetos, objeto) && !items.has(objeto)),
      'Objeto desconocido o repetido',
    )
    if (objeto) items.add(objeto)
    comprobar(
      ficha.habilidades.includes(habilidad) &&
        typeof naturaleza === 'string' &&
        Object.hasOwn(naturalezas, naturaleza),
      'Revisa habilidad y naturaleza',
    )
    comprobar(
      vector(puntos) && puntos.reduce((a, b) => a + b) <= MAX_PUNTOS,
      'Puntos de 0 a ' + MAX_PUNTO + ' por estadística y ' + MAX_PUNTOS + ' en total',
    )
    comprobar(
      Array.isArray(movs) &&
        movs.length >= 1 &&
        movs.length <= 4 &&
        new Set(movs).size === movs.length &&
        movs.every((m) => ficha.movimientos.includes(m)),
      'Elige de uno a cuatro movimientos distintos que aprenda',
    )
    return { nombre, objeto, habilidad, naturaleza, puntos, movs }
  })
}

// Equipo aleatorio legal: el mejor ataque de cada tipo propio, cobertura y Protección si la aprende.
const PROTEGE = ['Protección', 'Detección']
function ficha(nombre, usados) {
  const c = criaturas[nombre]
  const fisico = c.base[1] >= c.base[3],
    rapido = c.base[5] >= 85
  const valor = (m) => {
    const a = movimientos[m]
    if (!a.potencia || ['fakeout', 'firstimpression', 'hyperbeam', 'gigaimpact', 'explosion', 'selfdestruct', 'solarbeam', 'skyattack', 'focuspunch'].includes(a.id)) return 0
    const golpes = a.golpes ? a.golpes[a.golpes.length - 1] * 0.7 : 1
    return (
      a.potencia *
      golpes *
      ((a.precision || 100) / 100) *
      (c.tipos.includes(a.tipo) ? 1.5 : 1) *
      ((a.clase === 'físico') === fisico ? 1 : 0.55) *
      (a.extra || a.autodaño ? 0.92 : 1) *
      (0.85 + azar() * 0.3)
    )
  }
  const ataques = c.movimientos.filter((m) => valor(m) > 0).sort((a, b) => valor(b) - valor(a))
  const movs = []
  for (const t of c.tipos) {
    const m = ataques.find((x) => movimientos[x].tipo === t && !movs.includes(x))
    if (m) movs.push(m)
  }
  for (const m of ataques) {
    if (movs.length >= 3) break
    if (!movs.includes(m) && !movs.some((x) => movimientos[x].tipo === movimientos[m].tipo)) movs.push(m)
  }
  const protege = PROTEGE.find((m) => c.movimientos.includes(m))
  if (protege && movs.length >= 3 && randomInt(4)) movs.splice(3, 0, protege)
  for (const m of [...ataques, ...c.movimientos.filter((m) => !movimientos[m].pendiente)])
    if (movs.length < 4 && !movs.includes(m)) movs.push(m)
  const hab = c.habilidades.filter((h) => !habilidades[h].pendiente)
  const estado = movs.some((m) => movimientos[m].clase === 'estado')
  const preferidos = [
    fisico ? 'Cinta Elección' : 'Gafas Elección',
    'Vidasfera',
    'Baya Zidra',
    'Restos',
    'Banda Aguante',
    'Cinta Experto',
    rapido ? 'Pañuelo Elección' : 'Chaleco Asalto',
    fisico ? 'Cinta Fuerte' : 'Gafas Especiales',
  ].filter((o) => !(estado && /Elección|Chaleco/.test(o)))
  // Si puede megaevolucionar, a veces lleva su megapiedra (solo una por equipo).
  const piedra = c.megas?.find((m) => !usados.has(m.piedra) && ![...usados].some((o) => objetos[o]?.mega))
  if (piedra && randomInt(2)) preferidos.unshift(piedra.piedra)
  const libres = preferidos.filter((o) => objetos[o] && !usados.has(o))
  const objeto = libres.length
    ? libres[randomInt(Math.min(4, libres.length))]
    : elegir(Object.keys(objetos).filter((o) => !usados.has(o) && !objetos[o].mega))
  usados.add(objeto)
  const ataca = fisico ? 1 : 3
  return {
    nombre,
    objeto,
    habilidad: hab.length ? elegir(hab) : c.habilidades[0],
    naturaleza: rapido ? (fisico ? 'Alegre' : 'Miedosa') : fisico ? 'Firme' : 'Modesta',
    // Rápido: ataque y velocidad al máximo. Lento: ataque y PS al máximo. Los 2 restantes, a PS o defensa.
    puntos: [0, 1, 2, 3, 4, 5].map((i) =>
      i === ataca ? 32 : rapido ? { 5: 32, 0: 2 }[i] || 0 : { 0: 32, 2: 2 }[i] || 0,
    ),
    movs: movs.slice(0, 4),
  }
}
export function generar() {
  const nombres = Object.keys(criaturas).filter((n) => n !== 'Ditto'),
    elegidos = new Set(),
    usados = new Set()
  while (elegidos.size < 6) elegidos.add(elegir(nombres))
  return validar([...elegidos].map((n) => ficha(n, usados)))
}
// Fórmula de Pokémon Champions a nivel 50: PS = base + puntos + 75; resto = (base + puntos + 20) × naturaleza.
export function estadisticas(x) {
  const [sube, baja] = naturalezas[x.naturaleza]
  return criaturas[x.nombre].base.map((base, i) =>
    i ? Math.floor((base + x.puntos[i] + 20) * (i === sube ? 1.1 : i === baja ? 0.9 : 1) + 1e-9) : base + x.puntos[0] + 75,
  )
}
