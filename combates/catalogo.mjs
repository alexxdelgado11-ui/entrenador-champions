import { randomInt } from 'node:crypto'

export function exigir(ok, mensaje = 'Datos incorrectos') {
  if (!ok) throw Object.assign(new Error(mensaje), { publico: true })
}
export const azar = () => randomInt(1 << 24) / (1 << 24)
const elegir = (lista) => lista[randomInt(lista.length)]
export const avatares = ['🦊', '🦉', '🐙', '🐝', '🐢', '🐺', '🐯', '🦈']
export const tipos = ['Brasa', 'Marea', 'Brote', 'Rayo', 'Roca', 'Viento']
export const naturalezas = {
  Serena: [4, 1],
  Audaz: [1, 3],
  Veloz: [5, 3],
  Ágil: [5, 1],
  Sabia: [3, 1],
  Sólida: [2, 3],
  Neutra: [],
}
export const objetos = {
  Ascua: 'Potencia física ×1,2',
  Prisma: 'Potencia especial ×1,2',
  Vela: 'Velocidad ×1,15',
  Néctar: 'Recupera un cuarto de PS al bajar a la mitad, una vez',
  Coraza: 'Reduce el primer daño recibido a la mitad',
  Lente: 'Precisión ×1,2',
  Raíz: 'Recupera 1/16 de PS al final del turno',
}
export const habilidades = {
  Estío: 'Con sol, velocidad doble',
  Aguacero: 'Con lluvia, velocidad doble',
  Cosecha: 'Con pradera, potencia ×1,3',
  Dinamo: 'Con carga, potencia ×1,3',
  Reflejo: 'Resiste el primer golpe letal si tenía todos los PS',
  Aliento: 'Al entrar, baja un nivel el ataque físico rival',
  Impulso: 'Potencia ×1,3 al bajar a un tercio de PS',
  Remanso: 'Recupera un cuarto de PS al retirarse',
}
// Cada fila indica ventajas, resistencias e inmunidades del defensor frente a ese ataque.
export const tabla = {
  Brasa: [['Brote'], ['Marea', 'Brasa'], []],
  Marea: [['Roca', 'Brasa'], ['Brote', 'Marea'], []],
  Brote: [['Roca', 'Marea'], ['Brasa', 'Viento'], []],
  Rayo: [['Marea', 'Viento'], ['Brote'], ['Roca']],
  Roca: [['Viento', 'Brasa'], ['Brote'], []],
  Viento: [['Brote'], ['Roca', 'Rayo'], []],
}
export function eficacia(tipo, def) {
  const [fuerte, debil, inmune] = tabla[tipo]
  return inmune.includes(def) ? 0 : fuerte.includes(def) ? 2 : debil.includes(def) ? 0.5 : 1
}
export const movimientos = {}
for (const tipo of tipos) {
  for (const [prefijo, clase, potencia, precision, prioridad, objetivo] of [
    ['Garra', 'físico', 85, 100, 0, 'rival'],
    ['Pulso', 'especial', 90, 95, 0, 'rival'],
    ['Ráfaga', 'especial', 65, 90, 0, 'ambos'],
    ['Carga', 'físico', 40, 100, 1, 'rival'],
  ])
    movimientos[prefijo + ' de ' + tipo] = { tipo, clase, potencia, precision, prioridad, objetivo }
}
for (const [nombre, objetivo, efecto, prioridad = 0, precision = 100] of [
  ['Amparo', 'propio', 'bloqueo', 4],
  ['Socorro', 'aliado', 'cura', 2],
  ['Enfoque', 'propio', 'ataques'],
  ['Espejismo', 'propio', 'evasión'],
  ['Polvo', 'rival', 'precisión', 0, 95],
  ['Esporas', 'rival', 'veneno', 0, 90],
  ['Brasero', 'rival', 'quemadura', 0, 85],
  ['Descarga', 'rival', 'parálisis', 0, 85],
  ['Mediodía', 'campo', 'sol'],
  ['Chaparrón', 'campo', 'lluvia'],
  ['Sembrar', 'campo', 'pradera'],
  ['Electrificar', 'campo', 'carga'],
])
  movimientos[nombre] = { objetivo, efecto, clase: 'estado', prioridad, precision }

// Tres parejas por equipo. Cada pareja tiene un iniciador de campo y un atacante.
const parejas = [
  [
    ['Fulgora', 'Brasa', 'Mediodía', 'Aliento', 'Brasero'],
    ['Lumbrín', 'Brote', 'Estío', 'Brasa', 'Enfoque'],
  ],
  [
    ['Ascuerno', 'Roca', 'Mediodía', 'Remanso', 'Polvo'],
    ['Vespral', 'Brasa', 'Estío', 'Viento', 'Espejismo'],
  ],
  [
    ['Nácaris', 'Marea', 'Chaparrón', 'Reflejo', 'Esporas'],
    ['Voltrín', 'Rayo', 'Aguacero', 'Marea', 'Descarga'],
  ],
  [
    ['Brisote', 'Viento', 'Chaparrón', 'Aliento', 'Descarga'],
    ['Ondal', 'Marea', 'Aguacero', 'Roca', 'Enfoque'],
  ],
  [
    ['Musgote', 'Brote', 'Sembrar', 'Remanso', 'Esporas'],
    ['Sílexa', 'Roca', 'Cosecha', 'Brote', 'Polvo'],
  ],
  [
    ['Chispal', 'Rayo', 'Electrificar', 'Reflejo', 'Descarga'],
    ['Cierzal', 'Viento', 'Dinamo', 'Rayo', 'Brasero'],
  ],
]
export const criaturas = {}
for (const [i, par] of parejas.entries()) {
  for (const [j, [nombre, tipo, a, b, extra]] of par.entries()) {
    const fisico = i % 2 === 1,
      cobertura = j ? b : par[1][1]
    const golpe = (t) => (fisico ? 'Garra' : 'Pulso') + ' de ' + t
    criaturas[nombre] = {
      tipo,
      base: j
        ? fisico
          ? [80, 118, 90, 54, 78, 100]
          : [78, 55, 80, 118, 89, 100]
        : fisico
          ? [106, 92, 98, 57, 102, 65]
          : [106, 57, 102, 92, 98, 65],
      habilidades: [j ? a : b, 'Impulso'],
      movimientos: [
        golpe(tipo),
        j ? golpe(cobertura) : a,
        j ? (fisico ? 'Carga' : 'Ráfaga') + ' de ' + tipo : 'Socorro',
        'Amparo',
        extra,
        j ? 'Enfoque' : 'Espejismo',
        j ? 'Polvo' : golpe(cobertura),
        (fisico ? 'Pulso' : 'Garra') + ' de ' + tipo,
      ].filter((m, k, l) => l.indexOf(m) === k),
    }
  }
}
export const catalogo = {
  avatares,
  tipos,
  naturalezas,
  objetos,
  habilidades,
  movimientos,
  criaturas,
  tabla,
}

const vector = (v, max) =>
  Array.isArray(v) && v.length === 6 && v.every((n) => Number.isInteger(n) && n >= 0 && n <= max)
export function validar(equipo) {
  exigir(Array.isArray(equipo) && equipo.length === 6, 'Elige seis criaturas')
  const especies = new Set(),
    items = new Set()
  return equipo.map((x, i) => {
    const { nombre, objeto, habilidad, naturaleza, forma, ev, iv, movs } = x || {}
    const comprobar = (ok, msg) => exigir(ok, 'Puesto ' + (i + 1) + ' · ' + msg)
    comprobar(
      typeof nombre === 'string' && Object.hasOwn(criaturas, nombre) && !especies.has(nombre),
      'Especie desconocida o repetida',
    )
    especies.add(nombre)
    const ficha = criaturas[nombre]
    comprobar(
      typeof objeto === 'string' && Object.hasOwn(objetos, objeto) && !items.has(objeto),
      'Objeto desconocido o repetido',
    )
    items.add(objeto)
    comprobar(
      ficha.habilidades.includes(habilidad) &&
        tipos.includes(forma) &&
        typeof naturaleza === 'string' &&
        Object.hasOwn(naturalezas, naturaleza),
      'Revisa habilidad, forma y naturaleza',
    )
    comprobar(
      vector(ev, 252) && ev.reduce((a, b) => a + b) <= 510 && vector(iv, 31),
      'EV de 0 a 252, suma máxima 510. IV de 0 a 31',
    )
    comprobar(
      Array.isArray(movs) &&
        movs.length === 4 &&
        new Set(movs).size === 4 &&
        movs.every((m) => ficha.movimientos.includes(m)) &&
        movs.some((m) => movimientos[m].potencia),
      'Elige cuatro movimientos compatibles distintos con al menos un ataque',
    )
    return { nombre, objeto, habilidad, naturaleza, forma, ev, iv, movs }
  })
}
export function generar() {
  const ofensivos = ['Ascua', 'Prisma', 'Vela', 'Lente'],
    defensivos = ['Néctar', 'Coraza', 'Raíz']
  // Dos parejas de orientación opuesta y una tercera de terreno. Evitar sol y lluvia juntos.
  const clima = randomInt(2) * 2
  const indices = [clima, clima + 1, elegir([4, 5])]
  if (randomInt(2)) indices.reverse()
  return validar(
    indices.flatMap((i) =>
      parejas[i].map(([nombre], j) => {
        const c = criaturas[nombre],
          fisico = i % 2 === 1
        const preferido = fisico ? 'Ascua' : 'Prisma'
        const lista = j ? ofensivos : defensivos
        const objeto = lista.splice(
          j && lista.includes(preferido) ? lista.indexOf(preferido) : randomInt(lista.length),
          1,
        )[0]
        const movs = c.movimientos.slice(0, 4)
        if (randomInt(2)) movs[2] = c.movimientos[4]
        return {
          nombre,
          objeto,
          movs,
          habilidad: c.habilidades[0],
          forma: elegir([c.tipo, parejas[i][1 - j][1]]),
          naturaleza: fisico
            ? j
              ? elegir(['Veloz', 'Audaz'])
              : 'Sólida'
            : j
              ? elegir(['Ágil', 'Sabia'])
              : 'Serena',
          ev: j ? (fisico ? [4, 252, 0, 0, 0, 252] : [4, 0, 0, 252, 0, 252]) : [252, 0, 128, 0, 128, 0],
          iv: [31, fisico ? 31 : 0, 31, 31, 31, 31],
        }
      }),
    ),
  )
}
export function estadisticas(x) {
  const [sube, baja] = naturalezas[x.naturaleza]
  return criaturas[x.nombre].base.map((base, i) => {
    const n = Math.floor((2 * base + x.iv[i] + Math.floor(x.ev[i] / 4)) / 2)
    return i ? Math.floor((n + 5) * (i === sube ? 1.1 : i === baja ? 0.9 : 1)) : n + 60
  })
}
