// Prepara combates/juego.json con los Pokémon reales de Pokémon Champions para el servidor de Combates.
// Solo usa datos que ya tiene la página: juego/datos.json (Pokémon, movimientos, habilidades y objetos),
// juego/calc.js (tabla de tipos y detalles de cada movimiento) y app.js (nombres de tipos y naturalezas).
// Uso: node scripts/combates-juego.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import vm from 'node:vm'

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
const tipo = (t) => TY[t][0]

// ---- Tipos y tabla real de eficacias (solo lo que no es ×1) ----
const tipos = Object.keys(TY).map(tipo)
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

// ---- Movimientos de estado que el simulador aplica tal y como funcionan en el juego ----
const sube = (mods, objetivo = 'propio', extra = {}) => ({ objetivo, mods, ...extra })
const ESTADO = {
  protect: { objetivo: 'propio', efecto: 'bloqueo' },
  detect: { objetivo: 'propio', efecto: 'bloqueo' },
  sunnyday: { objetivo: 'campo', clima: 'sol' },
  raindance: { objetivo: 'campo', clima: 'lluvia' },
  grassyterrain: { objetivo: 'campo', terreno: 'hierba' },
  electricterrain: { objetivo: 'campo', terreno: 'eléctrico' },
  willowisp: { objetivo: 'rival', estado: 'quemadura' },
  thunderwave: { objetivo: 'rival', estado: 'parálisis' },
  glare: { objetivo: 'rival', estado: 'parálisis' },
  stunspore: { objetivo: 'rival', estado: 'parálisis', polvo: 1 },
  poisonpowder: { objetivo: 'rival', estado: 'veneno', polvo: 1 },
  toxic: { objetivo: 'rival', estado: 'tóxico' },
  swordsdance: sube({ 1: 2 }),
  nastyplot: sube({ 3: 2 }),
  calmmind: sube({ 3: 1, 4: 1 }),
  dragondance: sube({ 1: 1, 5: 1 }),
  bulkup: sube({ 1: 1, 2: 1 }),
  quiverdance: sube({ 3: 1, 4: 1, 5: 1 }),
  irondefense: sube({ 2: 2 }),
  acidarmor: sube({ 2: 2 }),
  amnesia: sube({ 4: 2 }),
  agility: sube({ 5: 2 }),
  rockpolish: sube({ 5: 2 }),
  cosmicpower: sube({ 2: 1, 4: 1 }),
  coil: sube({ 1: 1, 2: 1, puntería: 1 }),
  growth: sube({ 1: 1, 3: 1 }, 'propio', { solDoble: 1 }),
  shellsmash: sube({ 1: 2, 3: 2, 5: 2, 2: -1, 4: -1 }),
  shiftgear: sube({ 1: 1, 5: 2 }),
  tidyup: sube({ 1: 1, 5: 1 }),
  cottonguard: sube({ 2: 3 }),
  doubleteam: sube({ evasión: 1 }),
  minimize: sube({ evasión: 2 }),
  howl: sube({ 1: 1 }, 'aliados'),
  bellydrum: { objetivo: 'propio', efecto: 'tambor' },
  clangoroussoul: { objetivo: 'propio', efecto: 'alma' },
  charm: sube({ 1: -2 }, 'rival'),
  featherdance: sube({ 1: -2 }, 'rival'),
  screech: sube({ 2: -2 }, 'rival'),
  faketears: sube({ 4: -2 }, 'rival'),
  metalsound: sube({ 4: -2 }, 'rival'),
  scaryface: sube({ 5: -2 }, 'rival'),
  eerieimpulse: sube({ 3: -2 }, 'rival'),
  nobleroar: sube({ 1: -1, 3: -1 }, 'rival'),
  tearfullook: sube({ 1: -1, 3: -1 }, 'rival'),
  tickle: sube({ 1: -1, 2: -1 }, 'rival'),
  babydolleyes: sube({ 1: -1 }, 'rival'),
  cottonspore: sube({ 5: -2 }, 'ambos', { polvo: 1 }),
  stringshot: sube({ 5: -2 }, 'ambos'),
  sweetscent: sube({ evasión: -2 }, 'ambos'),
  recover: { objetivo: 'propio', cura: 0.5 },
  slackoff: { objetivo: 'propio', cura: 0.5 },
  milkdrink: { objetivo: 'propio', cura: 0.5 },
  moonlight: { objetivo: 'propio', cura: 'clima' },
  morningsun: { objetivo: 'propio', cura: 'clima' },
  synthesis: { objetivo: 'propio', cura: 'clima' },
  lifedew: { objetivo: 'aliados', cura: 0.25 },
  healpulse: { objetivo: 'aliado', cura: 0.5 },
  helpinghand: { objetivo: 'aliado', efecto: 'refuerzo' },
  tailwind: { objetivo: 'lado', efecto: 'viento' },
  reflect: { objetivo: 'lado', efecto: 'reflejo' },
  lightscreen: { objetivo: 'lado', efecto: 'pantalla' },
  wideguard: { objetivo: 'lado', efecto: 'vasta' },
  quickguard: { objetivo: 'lado', efecto: 'anticipo' },
  trickroom: { objetivo: 'campo', efecto: 'espacio' },
  haze: { objetivo: 'campo', efecto: 'niebla' },
  followme: { objetivo: 'propio', efecto: 'centro' },
  ragepowder: { objetivo: 'propio', efecto: 'centro', polvo: 1 },
  taunt: { objetivo: 'rival', efecto: 'mofa' },
}
// Ataques que sí se simulan aunque tengan una regla especial.
const ESPECIAL = { fakeout: { primer: 1, amedrenta: 1 }, firstimpression: { primer: 1 }, freezedry: { liofiliza: 1 } }
// Ataques cuyo funcionamiento principal aún no simula el motor: se muestran como «pendiente».
const NO = new Set(
  `hyperbeam gigaimpact blastburn hydrocannon frenzyplant rockwrecker roaroftime prismaticlaser meteorassault eternabeam
  solarbeam solarblade skyattack meteorbeam electroshot fly dig dive bounce phantomforce shadowforce geomancy razorwind skullbash freezeshock iceburn
  explosion selfdestruct mistyexplosion mindblown outrage petaldance thrash ragingfury uproar rollout iceball
  uturn voltswitch flipturn suckerpunch thunderclap focuspunch futuresight doomdesire belch steelroller poltergeist lastresort synchronoise dreameater
  burnup doubleshock aurawheel ragefist lashout burningjealousy alluringvoice collisioncourse electrodrift expandingforce risingvoltage terrainpulse
  weatherball facade hex venoshock brine knockoff acrobatics avalanche payback revenge assurance storedpower powertrip punishment stompingtantrum
  temperflare retaliate fusionflare fusionbolt round echoedvoice furycutter trumpcard wringout waterspout eruption dragonenergy foulplay bodypress
  psyshock psystrike secretsword photongeyser thousandarrows multiattack judgment technoblast revelationdance ivycudgel ragingbull triplekick
  tripleaxel populationbomb dragondarts surgingstrikes wickedblow flowertrick stormthrow frostbreath highjumpkick jumpkick struggle
  bloodmoon gigatonhammer hardpress`.split(/\s+/),
)
const EXTRA = /puede|probabilidad|baja|reduce|disminu|sube|aumenta|después|tras |retroced|confund|quema|parali|envenen|congel|dorm|cambia|recupera|no puede|siempre|crítico|ignora|turno/i
const clases = { P: 'físico', S: 'especial', '-': 'estado' }
const objetivoDe = (t) => ({ allAdjacentFoes: 'ambos', allAdjacent: 'todos' })[t] || 'rival'
const movimientos = {}
for (const [id, m] of Object.entries(D.moves)) {
  const c = G.moves.get(id) || {}
  const clase = clases[m.c]
  const base = {
    id,
    tipo: tipo(m.t),
    clase,
    potencia: m.p || 0,
    precision: m.q || null,
    prioridad: m.r || 0,
    desc: m.d,
  }
  let sim = false
  if (clase === 'estado') {
    if (ESTADO[id]) Object.assign(base, ESTADO[id]), (sim = true)
    else base.objetivo = 'rival'
  } else {
    base.objetivo = objetivoDe(c.target)
    for (const f of ['contact', 'punch', 'bite', 'pulse', 'slicing', 'sound', 'bullet']) if (c.flags?.[f]) base[f] = 1
    if (c.multihit) base.golpes = [].concat(c.multihit)
    if (c.recoil) base.autodaño = c.recoil[0] / c.recoil[1]
    if (c.drain) base.drenaje = c.drain[0] / c.drain[1]
    if (c.self?.boosts) base.propios = Object.fromEntries(Object.entries(c.self.boosts).map(([k, v]) => [{ atk: 1, def: 2, spa: 3, spd: 4, spe: 5 }[k], v]))
    if (c.secondaries) base.secundario = 1
    Object.assign(base, ESPECIAL[id])
    sim = m.p > 0 && !NO.has(id)
    // Efectos extra que el simulador aún no aplica (por ejemplo, bajar la defensa propia o hacer retroceder).
    if (sim && !ESPECIAL[id] && (c.secondaries || (!c.self && !c.recoil && !c.drain && !c.multihit && EXTRA.test(m.d)))) base.extra = 1
  }
  if (!sim) base.pendiente = 1
  movimientos[m.e] = base
}

// ---- Habilidades y objetos cuyo efecto aplica el motor ----
const HAB = new Set(
  `intimidate chlorophyll swiftswim drought drizzle grassysurge electricsurge levitate eartheater flashfire waterabsorb voltabsorb stormdrain
  motordrive sapsipper thickfat hugepower purepower adaptability blaze torrent overgrow swarm sturdy regenerator technician multiscale filter
  solidrock sheerforce ironfist toughclaws strongjaw megalauncher sharpness reckless guts prankster galewings speedboost moxie defiant competitive
  clearbody whitesmoke innerfocus owntempo oblivious scrappy solarpower raindish static flamebody poisonpoint roughskin noguard compoundeyes hustle
  skilllink magicguard marvelscale furcoat fluffy transistor dragonsmaw quickfeet sniper battlearmor shellarmor stamina justified limber waterveil
  immunity goodasgold bulletproof soundproof queenlymajesty armortail pixilate refrigerate punkrock waterbubble unaware poisonheal`.split(/\s+/),
)
const OBJ = new Set(
  `leftovers sitrusberry oranberry lifeorb focussash choiceband choicespecs choicescarf assaultvest expertbelt muscleband wiseglasses charcoal
  mysticwater miracleseed magnet nevermeltice blackbelt poisonbarb softsand sharpbeak twistedspoon silverpowder hardstone spelltag dragonfang
  blackglasses metalcoat silkscarf fairyfeather widelens scopelens brightpowder occaberry passhoberry wacanberry rindoberry yacheberry chopleberry
  kebiaberry shucaberry cobaberry payapaberry tangaberry chartiberry kasibberry habanberry colburberry babiriberry roseliberry chilanberry
  lumberry cheriberry rawstberry pechaberry weaknesspolicy rockyhelmet heatrock damprock lightclay terrainextender grassyseed electricseed
  shellbell flameorb toxicorb whiteherb airballoon bigroot lightball normalgem`.split(/\s+/),
)
const habilidades = {}
const objetos = {}

// ---- Pokémon: solo formas que se eligen en el juego (sin megaevoluciones ni formas de combate) ----
const IMG = JSON.parse(leer('juego/imagenes.js').match(/window\.IMG=(\{.*\})/)[1])
const criaturas = {}
for (const p of D.mons) {
  if (!p.m || p.bo) continue
  const movs = p.m.map((i) => D.mk[i]).map((id) => D.moves[id].e)
  criaturas[p.e] = {
    id: p.n,
    tipos: p.t.map(tipo),
    base: p.b,
    habilidades: p.a.map((a) => D.abil[a].e),
    movimientos: movs,
    ...(IMG.p[p.n] ? {} : { sinImagen: 1 }),
  }
  for (const a of p.a) habilidades[D.abil[a].e] ??= { id: a, desc: D.abil[a].d, ...(HAB.has(a) ? {} : { pendiente: 1 }) }
}
for (const [id, o] of Object.entries(D.items)) if (OBJ.has(id)) objetos[o.e] = { id, desc: o.d }
for (const id of OBJ) if (!D.items[id]) throw Error('Objeto que no está en Champions: ' + id)
for (const id of HAB) if (!D.abil[id]) throw Error('Habilidad que no está en Champions: ' + id)
for (const id of [...Object.keys(ESTADO), ...Object.keys(ESPECIAL)]) if (!D.moves[id]) console.warn('Movimiento ausente:', id)

// Solo los movimientos que aprende algún Pokémon.
const usados = new Set(Object.values(criaturas).flatMap((c) => c.movimientos))
for (const k of Object.keys(movimientos)) if (!usados.has(k)) delete movimientos[k]

// Para que el catálogo pese poco, cada Pokémon guarda sus movimientos como posiciones de la lista de movimientos.
const lista = Object.keys(movimientos)
for (const c of Object.values(criaturas)) c.movimientos = c.movimientos.map((m) => lista.indexOf(m)).sort((a, b) => a - b)
// Si no tiene cuatro movimientos simulados con al menos un ataque, el Pokémon queda pendiente (por ejemplo, Ditto).
for (const c of Object.values(criaturas)) {
  const ok = c.movimientos.filter((m) => !movimientos[lista[m]].pendiente)
  if (ok.length < 4 || !ok.some((m) => movimientos[lista[m]].potencia)) c.pendiente = 1
}
const juego = { tipos, tabla, naturalezas, criaturas, movimientos, habilidades, objetos }
writeFileSync(new URL('combates/juego.json', raiz), JSON.stringify(juego))
const n = (o) => Object.keys(o).length
console.log(
  `${n(criaturas)} Pokémon, ${n(movimientos)} movimientos (${Object.values(movimientos).filter((m) => !m.pendiente).length} simulados),`,
  `${n(habilidades)} habilidades (${Object.values(habilidades).filter((m) => !m.pendiente).length} simuladas), ${n(objetos)} objetos.`,
  'Tamaño', JSON.stringify(juego).length,
)
