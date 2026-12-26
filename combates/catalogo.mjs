import { randomInt } from 'node:crypto'
import { readFileSync } from 'node:fs'

export function exigir(ok, mensaje = 'Datos incorrectos') {
  if (!ok) throw Object.assign(new Error(mensaje), { publico: true })
}
export const azar = () => randomInt(1 << 24) / (1 << 24)
const elegir = (lista) => lista[randomInt(lista.length)]
// Entrenadores de Pokémon Showdown (play.pokemonshowdown.com/sprites/trainers/<nombre>.png). La imagen la pide el navegador.
export const avatares = (
  'red blue leaf-gen3 yellow ethan lyra kris silver brendan may wally lucas dawn barry hilbert hilda n cheren bianca nate ' +
  'rosa hugh calem serena shauna tierno trevor elio selene hau lillie gladion chase elaine trace victor gloria hop marnie ' +
  'bede florian-s juliana-s nemona-s arven-s penny kieran carmine urbain taunie rei akari liko ash ash-kalos serena-anime ' +
  'cynthia-anime teamrocket brock misty ltsurge erika koga sabrina blaine giovanni falkner bugsy whitney morty chuck ' +
  'jasmine pryce clair roxanne brawly wattson flannery norman winona tate liza juan roark gardenia maylene crasherwake ' +
  'fantina byron candice volkner cilan chili cress lenora burgh elesa clay skyla brycen drayden roxie marlon viola grant ' +
  'korrina ramos clemont valerie olympia wulfric milo nessa kabu bea allister opal gordie melony piers raihan katy ' +
  'brassius iono kofu larry ryme tulip grusha will karen bruno lance steven wallace sidney-gen3 phoebe-gen6 glacia ' +
  'drake-gen3 aaron bertha flint lucian cynthia shauntal marshal grimsley caitlin alder iris malva siebold wikstrom drasna ' +
  'diantha acerola kahili olivia hala molayne kukui leon mustard peony geeta rika poppy hassel drayton lacey crispin ' +
  'amarys archie-gen6 maxie-gen6 cyrus mars jupiter saturn ghetsis colress lysandre guzma plumeria lusamine rose oleana ' +
  'giacomo mela atticus ortega eri ariana archer petrel proton rocketgrunt rocketgruntf plasmagrunt galacticgrunt ' +
  'skullgrunt skullgruntf yellgrunt oak-gen3 elm birch rowan juniper sycamore burnet magnolia sonia laventon jacq sada ' +
  'turo zinnia az volo adaman irida ingo emmet palmer riley mina lana mallow kiawe sophocles ilima hapu klara avery lisia ' +
  'youngster lass bugcatcher camper picnicker hiker fisherman swimmer swimmerf sailor blackbelt battlegirl psychic ' +
  'psychicf acetrainer acetrainerf veteran veteranf pokemonbreeder pokemonbreederf pokemonranger pokemonrangerf ' +
  'backpacker backpackerf scientist scientistf birdkeeper dragontamer ninjaboy kimonogirl clown guitarist dancer ' +
  'harlequin artist baker nurse doctor maid pokekid pokemaniac hexmaniac-gen6 furisodegirl-pink ruinmaniac ballguy beauty ' +
  'gentleman richboy lady roughneck punkgirl punkguy '
).trim().split(' ')
// Los perfiles creados con los emojis de antes se ven con un entrenador fijo. En la base no se cambia nada.
const ANTIGUOS = { '🦊': 'red', '🦉': 'cynthia', '🐙': 'steven', '🐝': 'lyra', '🐢': 'lucas', '🐺': 'n', '🐯': 'leon', '🦈': 'marnie' }
export const avatarValido = (a) => avatares.includes(a) || Object.hasOwn(ANTIGUOS, a)
export const avatarDe = (a) => (avatares.includes(a) ? a : ANTIGUOS[a] || 'red')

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
// Dos formas de la misma especie (Rotom Calor y Rotom Lavado) no pueden ir en el mismo equipo.
const especie = (nombre) => criaturas[nombre].id.split('-')[0]

// ---------- Modos de combate ----------
export const MODOS = { personalizado: 'Clasificatorio', aleatorio: 'Aleatorio', tipo: 'Un solo tipo', megas: 'Solo Megas' }
// Qué Pokémon no valen para el modo y por qué. Cuenta el tipo de antes de megaevolucionar.
// La página hace la misma comprobación en combates-modos.js y una prueba compara las dos.
export function fallosModo(liga, equipo) {
  const fichas = equipo.map((x) => ({ nombre: x.nombre, ...criaturas[x.nombre] }))
  if (liga === 'megas') return fichas.filter((c) => !c.megas?.length).map((c) => c.nombre + ' no puede megaevolucionar')
  if (liga !== 'tipo') return []
  const veces = new Map()
  for (const c of fichas) for (const t of c.tipos) veces.set(t, (veces.get(t) || 0) + 1)
  const comun = [...veces].sort((a, b) => b[1] - a[1])[0][0]
  return fichas.filter((c) => !c.tipos.includes(comun)).map((c) => c.nombre + ' no es de tipo ' + comun)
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
        !especies.has(especie(nombre)),
      'Pokémon desconocido o repetido',
    )
    especies.add(especie(nombre))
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
    return { nombre, objeto, habilidad, naturaleza, puntos, movs, ...(x.brillo === true ? { brillo: true } : {}) }
  })
}

// Equipo aleatorio legal: el mejor ataque de cada tipo propio, cobertura y Protección si la aprende.
const PROTEGE = ['Protección', 'Detección']
function ficha(nombre, usados, megas = 1) {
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
  // Si puede megaevolucionar, a veces lleva su megapiedra (solo una por equipo; dos en Solo Megas).
  const piedra = [...usados].filter((o) => objetos[o]?.mega).length < megas && c.megas?.find((m) => !usados.has(m.piedra))
  if (piedra && megas > 1) preferidos.splice(0, preferidos.length, piedra.piedra)
  else if (piedra && randomInt(2)) preferidos.unshift(piedra.piedra)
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
export function generar(liga) {
  const tipo = liga === 'tipo' && elegir(tipos)
  const nombres = Object.keys(criaturas).filter(
      (n) => n !== 'Ditto' && (liga !== 'megas' || criaturas[n].megas?.length) && (!tipo || criaturas[n].tipos.includes(tipo)),
    ),
    elegidos = new Map(),
    usados = new Set()
  while (elegidos.size < 6) {
    const n = elegir(nombres)
    elegidos.set(especie(n), n)
  }
  return validar([...elegidos.values()].map((n) => ficha(n, usados, liga === 'megas' ? 2 : 1)))
}
// Equipos del combate guiado: el tuyo enseña clima, mega, apoyo y ataques a dos; el rival va sin objetos ni puntos para que sea corto.
const guia = (nombre, objeto, habilidad, naturaleza, puntos, movs) => ({ nombre, objeto, habilidad, naturaleza, puntos, movs })
const sin = [0, 0, 0, 0, 0, 0]
export const GUIADO = [
  [
    guia('Charizard', 'Charizardite Y', 'Mar Llamas', 'Miedosa', [2, 0, 0, 32, 0, 32], ['Onda Ígnea', 'Rayo Solar', 'Tajo Aéreo', 'Protección']),
    guia('Incineroar', 'Baya Zidra', 'Intimidación', 'Firme', [32, 32, 2, 0, 0, 0], ['Sorpresa', 'Envite Ígneo', 'Lariat Oscuro', 'Protección']),
    guia('Garchomp', 'Vidasfera', 'Piel Tosca', 'Alegre', [2, 32, 0, 0, 0, 32], ['Garra Dragón', 'Avalancha', 'Terremoto', 'Protección']),
    guia('Milotic', 'Restos', 'Tenacidad', 'Modesta', [32, 0, 2, 32, 0, 0], ['Escaldar', 'Rayo Hielo', 'Surf', 'Protección']),
    guia('Venusaur', 'Semilla Milagro', 'Clorofila', 'Modesta', [2, 0, 0, 32, 0, 32], ['Bomba Lodo', 'Energibola', 'Gigadrenado', 'Protección']),
    guia('Raichu', 'Banda Aguante', 'Pararrayos', 'Miedosa', [2, 0, 0, 32, 0, 32], ['Rayo', 'Electrotela', 'Sorpresa', 'Protección']),
  ],
  [
    guia('Scizor', '', 'Enjambre', 'Fuerte', sin, ['Tijera X']),
    guia('Leafeon', '', 'Defensa Hoja', 'Fuerte', sin, ['Hoja Aguda']),
    guia('Beartic', '', 'Manto Níveo', 'Fuerte', sin, ['Chuzos']),
    guia('Glaceon', '', 'Manto Níveo', 'Fuerte', sin, ['Rayo Hielo']),
    guia('Audino', '', 'Regeneración', 'Fuerte', sin, ['Golpe Cuerpo']),
    guia('Flareon', '', 'Absorbe Fuego', 'Fuerte', sin, ['Lanzallamas']),
  ],
]
// Fórmula de Pokémon Champions a nivel 50: PS = base + puntos + 75; resto = (base + puntos + 20) × naturaleza.
export function estadisticas(x) {
  const [sube, baja] = naturalezas[x.naturaleza]
  return criaturas[x.nombre].base.map((base, i) =>
    i ? Math.floor((base + x.puntos[i] + 20) * (i === sube ? 1.1 : i === baja ? 0.9 : 1) + 1e-9) : base + x.puntos[0] + 75,
  )
}
