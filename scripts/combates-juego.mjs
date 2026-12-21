// Prepara combates/juego.json con los Pokémon reales de Pokémon Champions para el servidor de Combates.
// Usa los datos de la página (juego/datos.json, juego/calc.js y app.js) y el simulador de Pokémon Showdown (mod Champions).
// juego/calc.js (tabla de tipos y detalles de cada movimiento) y app.js (nombres de tipos y naturalezas).
// Uso: node scripts/combates-juego.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import vm from 'node:vm'
import { createRequire } from 'node:module'

const raiz = new URL('../', import.meta.url)
const leer = (r) => readFileSync(new URL(r, raiz), 'utf8')
const D = JSON.parse(leer('juego/datos.json'))
const app = leer('app.js')
const ctx = { console }
ctx.globalThis = ctx
vm.createContext(ctx)
vm.runInContext(leer('juego/calc.js'), ctx)
const G = ctx.smogon.gen
const TY = vm.runInNewContext('(' + app.match(/const TY=(\{.*?\});/)[1] + ')')
const NT = vm.runInNewContext('(' + app.match(/const NT=(\{.*?\});/)[1] + ')')
const tipo = (t) => (TY[t] || TY.Normal)[0]

// ---- Tipos y tabla real de eficacias (solo lo que no es ×1) ----
const tipos = Object.keys(TY).map(tipo)
const tiposEn = Object.keys(TY)
const tabla = {}
for (const t of Object.keys(TY)) {
  const ef = G.types.get(t.toLowerCase()).effectiveness
  tabla[tipo(t)] = Object.fromEntries(
    Object.keys(TY)
      .filter((d) => (ef[d] ?? 1) !== 1)
      .map((d) => [tipo(d), ef[d]]),
  )
}
const naturalezas = Object.fromEntries(Object.values(NT).map(([n, a, b]) => [n, a ? [a, b] : []]))

// ---- Movimientos, habilidades y objetos: los simula Pokémon Showdown (mod Champions), así que todos funcionan ----
const { Dex } = createRequire(new URL('combates/package.json', raiz))('./showdown-md')
const SD = Dex.mod('champions')
const clases = { P: 'físico', S: 'especial', '-': 'estado' }
// Objetivos de Showdown pasados a los nombres de la interfaz.
const OBJETIVO = {
  normal: 'rival',
  any: 'rival',
  adjacentFoe: 'rival',
  randomNormal: 'azar',
  adjacentAlly: 'aliado',
  adjacentAllyOrSelf: 'aliadoyo',
  allAdjacentFoes: 'ambos',
  allAdjacent: 'todos',
  self: 'propio',
  allySide: 'lado',
  allies: 'aliados',
  foeSide: 'ladoRival',
  all: 'campo',
  scripted: 'propio',
}
const movimientos = {}
const ponMov = (id, nombre, desc) => {
  const c = SD.moves.get(id)
  const m = D.moves[id]
  const base = {
    id,
    tipo: tipo(m?.t || c.type),
    clase: m ? clases[m.c] : { Physical: 'físico', Special: 'especial', Status: 'estado' }[c.category],
    potencia: m ? m.p || 0 : c.basePower,
    precision: m ? m.q || null : c.accuracy === true ? null : c.accuracy,
    prioridad: m ? m.r || 0 : c.priority,
    // Algún texto sigue en inglés en los datos de la página.
    desc: desc || (/^No additional effect/i.test(m.d) ? 'Hace daño, sin efectos extra.' : m.d),
    objetivo: OBJETIVO[c.target] || 'rival',
  }
  movimientos[nombre] = base
}
for (const [id, m] of Object.entries(D.moves)) ponMov(id, m.e)

const habilidades = {}
const objetos = {}
for (const [id, o] of Object.entries(D.items)) {
  const it = SD.items.get(id)
  objetos[o.e] = { id, desc: o.d, ...(it.megaStone ? { mega: Object.values(it.megaStone)[0] } : {}) }
}

// ---- Pokémon que se eligen en el juego. Las megaevoluciones van dentro de su Pokémon base ----
const IMG = JSON.parse(leer('juego/imagenes.js').match(/window\.IMG=(\{.*\})/)[1])
const criaturas = {}
const porId = {}
for (const p of D.mons) {
  for (const a of p.a) habilidades[D.abil[a].e] ??= { id: a, desc: D.abil[a].d }
  if (!p.m || p.bo) continue
  const movs = p.m.map((i) => D.mk[i]).map((id) => D.moves[id].e)
  porId[p.n] = criaturas[p.e] = {
    id: p.n,
    tipos: p.t.map(tipo),
    base: p.b,
    habilidades: p.a.map((a) => D.abil[a].e),
    movimientos: movs,
    ...(IMG.p[p.n] ? {} : { sinImagen: 1 }),
  }
}
for (const p of D.mons) {
  if (!p.st || !porId[p.of]) continue
  ;(porId[p.of].megas ||= []).push({
    id: p.n,
    nombre: p.e,
    piedra: D.items[p.st].e,
    tipos: p.t.map(tipo),
    base: p.b,
    habilidad: D.abil[p.a[0]].e,
  })
}
// Formas que solo existen durante el combate (Aegislash Filo, Palafin Heroico…): nombre para mostrarlas.
const formas = {}
for (const p of D.mons) formas[p.n] = p.e
for (const sp of SD.species.all()) {
  if (sp.isNonstandard && sp.isNonstandard !== 'Past') continue
  if (sp.battleOnly && porId[[].concat(sp.battleOnly)[0]] && !formas[sp.name]) formas[sp.name] = sp.name
}

// Solo los movimientos que aprende algún Pokémon, más los que el combate puede imponer.
const usados = new Set(Object.values(criaturas).flatMap((c) => c.movimientos))
for (const k of Object.keys(movimientos)) if (!usados.has(k)) delete movimientos[k]
ponMov('struggle', 'Forcejeo', 'Ataque que usa cuando no le quedan movimientos. También le quita PS.')
ponMov('recharge', 'Recargar', 'Descansa este turno tras un ataque muy potente.')

// Para que el catálogo pese poco, cada Pokémon guarda sus movimientos como posiciones de la lista de movimientos.
const lista = Object.keys(movimientos)
for (const c of Object.values(criaturas)) c.movimientos = c.movimientos.map((m) => lista.indexOf(m)).sort((a, b) => a - b)
const juego = { tipos, tiposEn, tabla, naturalezas, criaturas, movimientos, habilidades, objetos, formas }
writeFileSync(new URL('combates/juego.json', raiz), JSON.stringify(juego))
const n = (o) => Object.keys(o).length
console.log(`${n(criaturas)} Pokémon, ${n(movimientos)} movimientos, ${n(habilidades)} habilidades, ${n(objetos)} objetos.`, 'Tamaño', JSON.stringify(juego).length)
