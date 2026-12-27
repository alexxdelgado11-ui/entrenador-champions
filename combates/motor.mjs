import { estrategia } from './ia.mjs'
import { campeon } from './campeon.mjs'
import { createRequire } from 'node:module'
import { criaturas, movimientos, habilidades, objetos, naturalezas, eficacia, exigir, catalogo } from './catalogo.mjs'

// Motor de dobles de Pokémon Champions. Cada turno lo simula Pokémon Showdown (mod Champions, VGC Reg M-D):
// todos los movimientos, habilidades, efectos extra, objetos, megaevoluciones, formas de combate y Ditto.
// El estado que se guarda es JSON: la semilla y las órdenes de la partida. La batalla se rehace al recibir órdenes
// (es determinista) y aquí solo se guarda un retrato público y privado para pintar la vista.
const requerir = createRequire(import.meta.url)
const id = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '')
const FORMATO = 'gen9championsvgc2026regmd'
// Con «reglas.seis» juega el equipo entero, siempre dos contra dos: mismas reglas, sin dejar a nadie fuera.
const TODOS = '@@@!!Picked Team Size = 6'
const saca = (g) => (g.reglas.seis ? 6 : 4)
export const REGULACION = 'M-D'
// Showdown con M-D (ver showdown-md/LEEME.md): la versión de npm todavía termina en M-B.
const MD = requerir('./showdown-md')
const { PRNG } = MD
const SD = MD.Dex.mod('champions')

// Una partida empezada con el simulador anterior se termina con él: al rehacerla con otras reglas cambiaría lo ya jugado.
// Solo se carga si hace falta, porque ocupa memoria.
let anterior
function simulador(g) {
  if (g.sd.formato) return MD
  if (anterior) return anterior
  const viejo = requerir('pokemon-showdown')
  const dex = viejo.Dex.mod('champions')
  dex.data.Abilities.auraguard ??= {
    name: 'Aura Guard', flags: { breakable: 1 },
    onSourceModifyDamage(damage, source, target, move) {
      if (move.flags.contact) return this.chainModify(0.5)
    },
  }
  dex.data.Abilities.specialorder ??= {
    name: 'Special Order', flags: {},
    onStart(pokemon) {
      this.boost({ spa: 1 }, pokemon)
    },
  }
  for (const c of Object.values(criaturas)) {
    for (const m of c.megas || []) {
      const key = id(m.id)
      const especie = dex.data.Pokedex[key]
      const habilidad = dex.abilities.get(habilidades[m.habilidad].id)
      if (especie && habilidad.exists && especie.abilities[0] !== habilidad.name)
        dex.data.Pokedex[key] = { ...especie, abilities: { 0: habilidad.name } }
    }
  }
  return (anterior = viejo)
}

// ---- Nombres en español a partir del catálogo ----
const ES = { mov: {}, hab: {}, obj: {}, esp: { ...catalogo.formas } }
for (const [n, m] of Object.entries(movimientos)) ES.mov[m.id] = n
for (const [n, h] of Object.entries(habilidades)) ES.hab[h.id] = n
for (const [n, o] of Object.entries(objetos)) ES.obj[o.id] = n
for (const [n, c] of Object.entries(criaturas)) {
  ES.esp[c.id] = n
  for (const m of c.megas || []) ES.esp[m.id] = m.nombre
}
// Formas que solo aparecen durante el combate.
Object.assign(ES.esp, { 'Mimikyu-Busted': 'Mimikyu descubierto', 'Morpeko-Hangry': 'Morpeko Voraz', 'Palafin-Hero': 'Palafin Heroico', 'Aegislash-Blade': 'Aegislash Filo' })
const TIPO = Object.fromEntries(catalogo.tiposEn.map((t, i) => [t, catalogo.tipos[i]]))
const ESTADO = { brn: 'quemadura', par: 'parálisis', psn: 'veneno', tox: 'tóxico', slp: 'sueño', frz: 'congelación' }
const STAT = { atk: 1, def: 2, spa: 3, spd: 4, spe: 5, accuracy: 'puntería', evasion: 'evasión' }
const NOMBRE_STAT = { atk: 'Ataque', def: 'Defensa', spa: 'Ataque Especial', spd: 'Defensa Especial', spe: 'Velocidad', accuracy: 'Precisión', evasion: 'Evasión' }
const CLIMA = { sunnyday: 'sol', desolateland: 'sol', raindance: 'lluvia', primordialsea: 'lluvia', sandstorm: 'arena', snowscape: 'nieve', snow: 'nieve', hail: 'nieve', deltastream: 'turbulencia' }
const TERRENO = { grassyterrain: 'hierba', electricterrain: 'eléctrico', psychicterrain: 'psíquico', mistyterrain: 'niebla' }
const COND = { tailwind: 'viento', reflect: 'reflejo', lightscreen: 'pantalla', auroraveil: 'velo', stealthrock: 'rocas', spikes: 'púas', toxicspikes: 'toxipúas', stickyweb: 'red', safeguard: 'velosagrado', mist: 'neblina' }
const OBJETIVO = {
  normal: 'rival', any: 'rival', adjacentFoe: 'rival', randomNormal: 'azar', adjacentAlly: 'aliado', adjacentAllyOrSelf: 'aliadoyo',
  allAdjacentFoes: 'ambos', allAdjacent: 'todos', self: 'propio', allySide: 'lado', allies: 'aliados', foeSide: 'ladoRival', all: 'campo', scripted: 'propio',
}
const TEXTO_CLIMA = { sol: 'El sol pega fuerte', lluvia: 'Empieza a llover', arena: 'Se levanta una tormenta de arena', nieve: 'Empieza a nevar', turbulencia: 'Soplan unas turbulencias misteriosas' }
const TEXTO_TERRENO = { hierba: 'El campo se cubre de hierba', eléctrico: 'Se electrifica el campo', psíquico: 'El campo se vuelve muy raro', niebla: 'Una niebla cubre el campo' }
const NOMBRE_COND = { viento: 'Viento Afín', reflejo: 'Reflejo', pantalla: 'Pantalla de Luz', velo: 'Velo Aurora', rocas: 'Trampa Rocas', púas: 'Púas', toxipúas: 'Púas Tóxicas', red: 'Red Viscosa', velosagrado: 'Velo Sagrado', neblina: 'Neblina' }

const nombreEfecto = (t) => {
  const s = String(t || '').replace(/^(move|ability|item|condition): */, '')
  const k = id(s)
  return ES.mov[k] || ES.hab[k] || ES.obj[k] || ESTADO[k] || NOMBRE_STAT[k] || NOMBRE_COND[COND[k]] || s
}
const naturaleza = (n) => {
  const [sube, baja] = naturalezas[n] || []
  const k = [null, 'atk', 'def', 'spa', 'spd', 'spe']
  if (!sube) return 'Serious'
  return SD.natures.all().find((x) => x.plus === k[sube] && x.minus === k[baja])?.name || 'Serious'
}
function conjunto(x, i) {
  const [hp, atk, def, spa, spd, spe] = x.puntos
  return {
    name: 'P' + i,
    species: criaturas[x.nombre].id,
    item: objetos[x.objeto]?.id || '',
    ability: habilidades[x.habilidad]?.id || '',
    moves: x.movs.map((m) => movimientos[m].id),
    nature: naturaleza(x.naturaleza),
    evs: { hp, atk, def, spa, spd, spe },
    ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
    level: 50,
    ...(x.brillo ? { shiny: true } : {}),
  }
}
// En nuestras tres vistas p0 queda frente a r0 y p1 frente a r1.
// Showdown numera al rival en espejo. Solo adaptamos Impostor de Ditto en esta batalla.
function impostorFrente(b) {
  const original = b.getCallback
  b.getCallback = function (p, efecto, evento) {
    if (evento === 'onSwitchIn' && efecto.id === 'imposter' && efecto.effectType === 'Ability' && p.baseSpecies?.id === 'ditto') {
      return (ditto) => {
        const rival = ditto.side.foe.active[ditto.position]
        if (rival?.hp) ditto.transformInto(rival, efecto)
      }
    }
    return original.call(this, p, efecto, evento)
  }
}
// Rehace la batalla de la partida actual con la misma semilla y las mismas órdenes.
export function batalla(g) {
  const { Battle } = simulador(g)
  const preparar = (x, i) => {
    const set = conjunto(x, i)
    if (g.sd.dittoFrente && x.nombre === 'Ditto') set.ability = 'imposter'
    return set
  }
  const b = new Battle({
    formatid: (g.sd.formato || 'gen9championsvgc2026regmb') + (g.reglas.seis ? TODOS : ''),
    seed: g.sd.semilla,
    p1: { name: 'Lado 1', team: g.equipos[0].map(preparar) },
    p2: { name: 'Lado 2', team: g.equipos[1].map(preparar) },
  })
  if (g.sd.dittoFrente) impostorFrente(b)
  b.sides.forEach((s) => s.pokemon.forEach((p, i) => (p.ec = i)))
  for (const [l, c] of g.sd.entradas) b.choose('p' + (l + 1), c)
  return b
}
// La batalla de una partida que sigue en memoria (salas por código) no se rehace en cada orden: se guarda viva junto a su estado.
// Si no está, o no cuadra con las órdenes guardadas, se rehace. «tiempos.test.mjs» comprueba que las dos dan lo mismo.
// Quien vaya a tocarla para hacer cálculos (campeon.mjs) tiene que pedir una nueva con batalla(g).
const vivas = new WeakMap()
function viva(g) {
  const x = vivas.get(g)
  if (x && x.sd === g.sd && x.n === g.sd.entradas.length) return x.b
  const b = batalla(g)
  vivas.set(g, { b, sd: g.sd, n: g.sd.entradas.length })
  return b
}
// Comprueba una orden sin jugarla: deja la batalla como estaba.
function prueba(g, lado, texto) {
  const b = viva(g),
    s = b.sides[lado],
    antes = JSON.stringify(g.peticiones[lado]),
    marcas = s.active.map((p) => p?.switchFlag), // Plegaria Vital la quita ya al elegir
    { prng } = b
  b.prng = prng.clone()
  const vale = s.choose(texto) && s.isChoiceDone()
  b.prng = prng
  s.active.forEach((p, i) => p && (p.switchFlag = marcas[i]))
  if (vale) {
    s.choice.cantUndo = false
    s.clearChoice()
    return null
  }
  // Un rechazo puede cambiar lo que Showdown le pide al jugador: se tira y se rehace.
  const { error } = s.choice
  vivas.delete(g)
  g.peticiones[lado] = JSON.parse(antes)
  return error || 'Incomplete choice'
}
// ---- Registro: pasa el protocolo de Showdown a pasos que la interfaz reproduce en orden ----
// Cada paso lleva lo que cambia (lado, puesto, Pokémon, vida, estado…) y su frase en español.
// En las frases, un Pokémon va como ⟦lado.ficha.real⟧: «real» solo difiere con Ilusión y no sale hacia el rival.
const COMBATE = { struggle: 'Combate', recharge: 'Recarga' }
const PROTEGEN = ['protect', 'detect', 'kingsshield', 'spikyshield', 'banefulbunker', 'silktrap', 'burningbulwark', 'obstruct', 'maxguard']
const EQUIPO_PROTEGE = ['wideguard', 'quickguard', 'matblock', 'craftyshield']
// Efectos que duran y que los dos jugadores ven.
const VOLATIL = {
  substitute: 'sustituto', confusion: 'confuso', leechseed: 'drenadoras', taunt: 'mofa', encore: 'otra vez', disable: 'anulación',
  attract: 'enamorado', torment: 'tormento', yawn: 'bostezo', perishsong: 'canto mortal', saltcure: 'salazón', curse: 'maldición',
  focusenergy: 'concentrado', dragoncheer: 'concentrado', healblock: 'anticura', throatchop: 'sin sonido', ingrain: 'arraigo', aquaring: 'acua aro',
  partiallytrapped: 'atrapado', syrupbomb: 'caramelo', magnetrise: 'levitón', commanding: 'comandando', mustrecharge: 'recarga',
  fly: 'oculto', bounce: 'oculto', dig: 'oculto', dive: 'oculto', phantomforce: 'oculto', shadowforce: 'oculto',
}
const EMPIEZA = {
  confusion: ' está confuso', taunt: ' cae en la Mofa', substitute: ' crea un sustituto', encore: ' tiene que repetir movimiento (Otra Vez)',
  disable: ' no puede usar un movimiento', leechseed: ' queda plantado', yawn: ' tiene sueño', attract: ' se enamora', torment: ' sufre Tormento',
  healblock: ' no puede curarse', focusenergy: ' se concentra', dragoncheer: ' se anima', saltcure: ' queda en salazón', futuresight: ' prevé un ataque', doomdesire: ' prevé un ataque',
  curse: ' queda maldito', ingrain: ' echa raíces', aquaring: ' se rodea de agua', magnetrise: ' levita', charge: ' se carga de energía', imprison: ' sella movimientos',
  flashfire: ' absorbe el fuego', slowstart: ' no rinde al máximo', smackdown: ' cae al suelo', uproar: ' arma un alboroto', powertrick: ' intercambia su Ataque y su Defensa', octolock: ' queda inmovilizado', noretreat: ' ya no puede retirarse',
  autotomize: ' se aligera', syrupbomb: ' queda cubierto de caramelo', tarshot: ' queda cubierto de alquitrán', throatchop: ' no puede usar movimientos de sonido',
}
// Movimientos que avisan de que han hecho efecto: qué ha pasado, y no que «usa su» movimiento.
const HACE = {
  trick: ' intercambia su objeto', switcheroo: ' intercambia su objeto', skillswap: ' intercambia su habilidad', guardsplit: ' reparte sus defensas', powersplit: ' reparte su fuerza', speedswap: ' intercambia su Velocidad',
  lockon: ' fija el blanco: su próximo ataque no fallará', electrify: ' queda electrificado', instruct: ' repite su movimiento', afteryou: ' actuará a continuación', quash: ' actuará en último lugar', spite: ' pierde PP', eeriespell: ' pierde PP',
  healbell: ' hace sonar un cascabel', courtchange: '', tidyup: ' deja el campo limpio', poltergeist: ' es atacado por su propio objeto', ficklebeam: ' ataca con toda su fuerza',
}
const TERMINA = {
  confusion: ' ya no está confuso', substitute: ': su sustituto se rompe', taunt: ' se libra de la Mofa', encore: ' ya puede cambiar de movimiento', disable: ' recupera su movimiento',
  futuresight: ' recibe el ataque previsto', doomdesire: ' recibe el ataque previsto', leechseed: ' se libra de las Drenadoras', attract: ' ya no está enamorado',
  healblock: ' ya puede curarse', torment: ' se libra del Tormento', throatchop: ' ya puede usar movimientos de sonido', magnetrise: ' deja de levitar', syrupbomb: ' se quita el caramelo', embargo: ' ya puede usar su objeto',
  slowstart: ' ya rinde al máximo', stockpile: ' gasta sus reservas', uproar: ' se calma',
}
const DANA = {
  brn: ['la quemadura', 'Fuego'], psn: ['el veneno', 'Veneno'], tox: ['el veneno', 'Veneno'], recoil: ['el retroceso', 'Normal'], sandstorm: ['la tormenta de arena', 'Roca'],
  confusion: ['la confusión', 'Psíquico'], leechseed: ['las Drenadoras', 'Planta'], saltcure: ['la salazón', 'Roca'], curse: ['la maldición', 'Fantasma'], stealthrock: ['Trampa Rocas', 'Roca'],
  spikes: ['las Púas', 'Tierra'], baddreams: ['Mal Sueño', 'Siniestro'], mimikyubusted: ['su disfraz roto', 'Fantasma'],
}
const deIdent = (t) => {
  const m = /^p([12])([ab])?: P(\d)/.exec(t || '')
  return m ? { l: +m[1] - 1, p: m[2] ? 'ab'.indexOf(m[2]) : null, i: +m[3] } : null
}
const porcentaje = (hp, max) => (hp ? Math.max(1, Math.ceil((100 * hp) / max)) : 0)
const retratoCampo = (b) => {
  const w = id(b.field.weather),
    t = id(b.field.terrain),
    tr = b.field.pseudoWeather.trickroom
  return {
    clima: CLIMA[w] ? { nombre: CLIMA[w], restan: b.field.weatherState.duration || '∞' } : null,
    terreno: TERRENO[t] ? { nombre: TERRENO[t], restan: b.field.terrainState.duration || '∞' } : null,
    espacio: tr ? { restan: tr.duration } : null,
  }
}
const condiciones = (s) =>
  Object.fromEntries(Object.entries(s.sideConditions).filter(([k]) => COND[k]).map(([k, v]) => [COND[k], v.duration || v.layers || 1]))
const cambios = (p) => Object.fromEntries(Object.entries(p.boosts).filter(([, v]) => v).map(([k, v]) => [STAT[k], v]))
const efectos = (p) => [...new Set(Object.keys(p.volatiles).filter((k) => VOLATIL[k]).map((k) => (k === 'perishsong' ? 'canto mortal ' + p.volatiles[k].duration : VOLATIL[k])))]
// Si a un Pokémon le cambian el tipo (Empapar…), Showdown lo anuncia a todos: un disfraz ya no lo tapa.
const tipoCambiado = (p) => p.types.join() !== p.species.types.join()
// Lo que se ve de un Pokémon en el campo. Con Ilusión se ve el disfraz.
function aspecto(p, disfraz = true) {
  // El disfraz no cambia aunque el imitado se transforme a su lado.
  const e = (disfraz && p.illusion?.baseSpecies) || p.species
  return {
    especie: ES.esp[e.name] || e.name,
    especieId: e.name,
    // Respiro quita el tipo Volador solo mientras dura el turno y sin avisar: no se enseña.
    // El tipo que añaden Halloween o Condena Silvana lo ven todos.
    tipos: (disfraz && p.illusion && !tipoCambiado(p) ? p.illusion.baseSpecies.types : p.volatiles.roost ? p.types : p.getTypes(true)).concat(p.addedType || []).filter((y) => y !== '???').map((y) => TIPO[y] || y),
    altura: e.heightm,
    sexo: ((disfraz && p.illusion) || p).gender,
    vida: porcentaje(p.hp, p.maxhp),
    estado: ESTADO[p.status] || '',
    mod: cambios(p),
    vol: efectos(p),
    transformado: !!p.transformed,
    mega: !!e.isMega,
    ...(((disfraz && p.illusion) || p).set.shiny ? { brillo: true } : {}),
  }
}
// Mientras se resuelve una decisión, guarda cómo está el campo en el momento de cada línea del registro.
function vigilar(b) {
  const fotos = []
  let diferido = null
  const cerrar = () => {
    if (!diferido) return
    const { f, p, q } = diferido
    if (q) f.modOtro = cambios(q)
    if (p) Object.assign(f, { modDespues: cambios(p), volDespues: efectos(p), tiposDespues: aspecto(p).tipos })
    f.condDespues = b.sides.map(condiciones)
    diferido = null
  }
  const push = b.log.push,
    splice = b.log.splice
  b.log.push = function (...lineas) {
    for (const linea of lineas) {
      cerrar()
      const r = deIdent(linea.split('|')[2])
      const p = r && (r.p !== null ? b.sides[r.l].active[r.p] : b.sides[r.l].pokemon.find((x) => x.ec === r.i))
      const r2 = deIdent(linea.split('|')[3])
      const f = {
        ...retratoCampo(b),
        cond: b.sides.map(condiciones),
        reales: b.sides.map((s) => s.active.map((x) => x?.ec ?? null)),
        tipo: TIPO[b.activeMove?.type],
        clase: { Physical: 'físico', Special: 'especial', Status: 'estado' }[b.activeMove?.category],
      }
      if (p) Object.assign(f, { real: p.ec, visto: aspecto(p), propio: aspecto(p, false), ps: p.hp })
      fotos.push(f)
      diferido = { f, p, q: r2 && r2.p !== null ? b.sides[r2.l].active[r2.p] : null }
    }
    return push.apply(this, lineas)
  }
  // Showdown puede retirar la línea de una animación que al final no ocurre.
  const base = b.log.length
  b.log.splice = function (a, n, ...x) {
    fotos.splice(a - base, n)
    return splice.call(this, a, n, ...x)
  }
  return () => {
    cerrar()
    delete b.log.push
    delete b.log.splice
    return fotos
  }
}
function traducir(g, lineas, fotos) {
  const out = []
  let f, sujeto, actorDe = null, golpe = {}
  // Efectos duraderos de quien ocupa cada puesto, para mandar solo lo que cambia.
  const vol = g.lados.map((s) => s.campo.map((n) => JSON.stringify((n !== null && s.equipo[n].vol) || [])))
  const nombre = (t) => {
    const r = deIdent(t)
    if (!r) return String(t || '').replace(/^p\d[ab]?: /, '')
    const real = r.p !== null ? (f.reales[r.l][r.p] ?? r.i) : r.i
    return `⟦${r.l}.${r.i}.${real}⟧`
  }
  const ver = (t, k, v) => {
    const r = deIdent(t)
    if (!r) return
    const o = g.visto[r.l][r.i]
    if (k === 'movs') o.movs.includes(v) || o.movs.push(v)
    else o[k] = true
  }
  // Paso referido a un Pokémon.
  const de = (t, k, texto, extra = {}) => {
    const r = deIdent(t)
    const paso = { k, t: texto, ...(r || {}), ...extra }
    const real = r && r.p !== null ? f.reales[r.l][r.p] : null
    if (real !== null && real !== r.i && extra.i === undefined) paso.r = real
    // La foto de los efectos es del primer Pokémon que nombra la línea.
    if (r && r.p !== null && t === sujeto) {
      let ahora = f.volDespues || []
      // Al anunciar un movimiento, lo que este crea (Sustituto, Vuelo…) todavía no se ve.
      if (k === 'usa') ahora = ahora.filter((x) => (vol[r.l][r.p] || '').includes(JSON.stringify(x)))
      const v = JSON.stringify(ahora)
      if (v !== vol[r.l][r.p] || k === 'entra' || k === 'revela') paso.vol = ahora
      vol[r.l][r.p] = v
    }
    out.push(paso)
    return paso
  }
  const otro = (t) => {
    const r = deIdent(t)
    return r && r.p !== null ? [r.l, r.p] : undefined
  }
  const psDe = (cond) => {
    const m = /^(\d+)(?:\/(\d+))?/.exec(cond || '')
    return m ? { ps: +m[1], vida: m[2] ? porcentaje(+m[1], +m[2]) : 0 } : {}
  }
  for (let n = 0; n < lineas.length; n++) {
    let linea = lineas[n]
    f = fotos[n]
    let secreta
    if (linea.startsWith('|split|')) {
      // Dos versiones de la misma línea: la primera trae los PS exactos y la segunda es la pública.
      secreta = lineas[n + 1].split('|').slice(1)
      f = fotos[n + 2]
      linea = lineas[n + 2]
      n += 2
    }
    const p = linea.split('|').slice(1)
    const [tipo, a, b, c] = p
    sujeto = a
    const mudo = p.includes('[silent]')
    const ofrece = p.find((x) => x.startsWith('[of]'))?.slice(5).trim()
    const origen = p.find((x) => x.startsWith('[from]'))?.slice(7).trim() || ''
    const causa = id(origen.replace(/^(move|ability|item|pokemon): */, ''))
    if (/^ability:/.test(origen)) ver(tipo === '-immune' || tipo === '-ability' ? a : ofrece || a, 'habilidad')
    if (/^item:/.test(origen)) ver(ofrece || a, 'objeto')
    const x = f.visto && { visto: f.visto, propio: f.propio }
    switch (tipo) {
      case '':
      case 'upkeep':
        // Final del turno: lo que venga ya no es de quien actuó por última vez.
        actorDe = null
        golpe = {}
        break
      case 'switch':
      case 'drag':
      case 'replace': {
        const r = deIdent(a)
        g.visto[r.l][r.i].campo = true
        const texto = tipo === 'replace' ? nombre(a) + ' se descubre' : (tipo === 'drag' ? 'Es arrastrado al campo ' : 'Entra ') + nombre(a) + ' · lado ' + (r.l + 1)
        de(a, tipo === 'replace' ? 'revela' : 'entra', texto, { x, ps: f.ps })
        break
      }
      case 'swap':
        de(a, 'permuta', nombre(a) + ' cambia de sitio con su compañero')
        vol[deIdent(a).l].reverse()
        break
      case 'move': {
        const m = ES.mov[id(b)] || COMBATE[id(b)] || b
        ver(a, 'movs', m)
        actorDe = otro(a)
        golpe = {}
        const reparto = p.find((z) => z.startsWith('[spread]'))?.slice(9).trim()
        const obj = reparto
          ? reparto.split(',').filter(Boolean).map((z) => [+z[1] - 1, 'ab'.indexOf(z[2])])
          : otro(c) ? [otro(c)] : []
        de(a, 'usa', nombre(a) + ' usa ' + m + (origen && causa !== 'lockedmove' ? ' (' + nombreEfecto(origen) + ')' : ''), {
          mov: m, tipo: f.tipo, clase: f.clase, obj, ...(p.includes('[still]') ? { quieto: true } : {}),
        })
        break
      }
      case '-anim':
        de(a, 'usa', '', { mov: ES.mov[id(b)] || b, tipo: f.tipo, clase: f.clase, obj: otro(c) ? [otro(c)] : [] })
        break
      case 'cant': {
        const q = nombre(a)
        const t = {
          flinch: ' retrocede', par: ' no puede actuar', slp: ' sigue dormido', frz: ' está congelado', recharge: ' tiene que recargar', nopp: ' no tiene PP',
          attract: ' está enamorado y no ataca', focuspunch: ' pierde la concentración', shelltrap: ' no puede activar su trampa', truant: ' holgazanea',
        }[id(String(b).replace(/^(move|ability): */, ''))]
        if (/^ability:/.test(b)) ver(a, 'habilidad')
        if (/^ability:/.test(b) && c) de(a, 'para', nombreEfecto(b) + ' de ' + q + ' impide usar ' + nombreEfecto(c), { motivo: 'habilidad' })
        else de(a, 'para', q + (t || ' no puede usar ' + (c ? nombreEfecto(c) : 'el movimiento') + ' (' + nombreEfecto(b) + ')'), { motivo: id(b) })
        break
      }
      case '-crit':
        golpe[a] = { ...golpe[a], crit: 1 }
        break
      case '-supereffective':
        golpe[a] = { ...golpe[a], ef: ' muy eficaz' }
        break
      case '-resisted':
        golpe[a] = { ...golpe[a], ef: ' poco eficaz' }
        break
      case '-damage': {
        const { ps, vida } = psDe((secreta || p)[2])
        const ultimo = out.at(-1)
        if (!origen && actorDe && String(actorDe) === String(otro(a))) {
          // Coste del propio movimiento (Sustituto, Barriga Tambor…): no es un golpe.
          if (ultimo?.k === 'efecto' && ultimo.que === 'sustituto') Object.assign(ultimo, { ps, vida })
          else de(a, 'herido', mudo ? '' : nombre(a) + ' gasta parte de sus PS', { ps, vida, tipo: f.tipo })
        } else if (!origen) {
          const z = golpe[a] || {}
          delete golpe[a]
          // El golpe que se lleva el Disfraz no quita PS: ya lo cuenta la línea anterior.
          const roto = ultimo?.k === 'activa' && ultimo.que === 'Disfraz' && String([ultimo.l, ultimo.p]) === String(otro(a))
          de(a, 'daño', mudo || roto ? '' : nombre(a) + ' recibe daño' + (z.crit ? ' crítico' : '') + (z.ef || ''), {
            ps, vida, tipo: f.tipo, clase: f.clase, a: actorDe || undefined, crit: z.crit, ef: z.ef?.trim(),
          })
        } else {
          const [motivo, t] = DANA[causa] || [nombreEfecto(origen), TIPO[SD.moves.get(causa).type] || 'Normal']
          de(a, 'herido', mudo ? '' : nombre(a) + ' pierde PS por ' + motivo, { ps, vida, tipo: t })
        }
        break
      }
      case '-heal': {
        if (causa === 'revivalblessing') {
          de(a, 'cura', nombre(a) + ' revive', psDe((secreta || p)[2]))
          break
        }
        const por = origen && causa !== 'drain' ? ' por ' + nombreEfecto(origen) : ''
        de(a, 'cura', nombre(a) + ' recupera PS' + por, psDe((secreta || p)[2]))
        break
      }
      case '-sethp':
        de(a, 'cura', mudo ? '' : nombre(a) + ' reparte sus PS', { ...psDe((secreta || p)[2]), reparte: true })
        break
      case 'faint': {
        const r = deIdent(a),
          real = r.p === null ? r.i : (f.reales[r.l][r.p] ?? r.i)
        if (real !== r.i) {
          // Al caer se acaba la Ilusión: se ve quién era.
          g.visto[r.l][real].campo = true
          const q = `⟦${r.l}.${real}.${real}⟧`
          de(a, 'revela', q + ' se descubre', { i: real, x: { visto: f.propio, propio: f.propio }, ps: 0 })
          de(a, 'cae', q + ' cae', { i: real })
        } else de(a, 'cae', nombre(a) + ' cae')
        break
      }
      case '-miss':
        if (b) de(b, 'fallo', 'Fallo frente a ' + nombre(b), { a: otro(a) })
        else de(a, 'falla', nombre(a) + ' falla su ataque')
        break
      case '-immune':
        de(a, 'inmune', nombre(a) + ' es inmune' + (origen ? ' por ' + nombreEfecto(origen) : ''))
        break
      case '-ohko':
        out.push({ k: 'texto', t: '¡K.O. de un golpe!' })
        break
      case '-block':
        if (/^ability:/.test(b || '')) ver(ofrece || a, 'habilidad')
        de(a, 'resiste', nombreEfecto(b) + ' protege a ' + nombre(a))
        break
      case '-fail': {
        const que = id(String(b || '').replace(/^move: */, ''))
        const q = nombre(a)
        if (que === 'unboost') {
          const st = c && !c.startsWith('[') ? c.split(',').map((s) => NOMBRE_STAT[{ attack: 'atk', defense: 'def', specialattack: 'spa', specialdefense: 'spd', speed: 'spe' }[id(s)] || id(s)] || s).join(' y ') : ''
          de(a, 'resiste', q + ' evita que baje ' + (st || 'sus estadísticas') + (origen ? ' por ' + nombreEfecto(origen) : ''))
        } else
          de(a, 'falla', que === 'heal' ? q + ' ya tiene todos sus PS'
            : ESTADO[que] ? q + ' ya tiene un problema de estado'
              : que === 'substitute' ? q + (p.includes('[weak]') ? ' no tiene PS suficientes para el sustituto' : ' ya tiene un sustituto')
                : q + ': el movimiento falla')
        break
      }
      case '-notarget':
        out.push({ k: 'texto', t: 'No hay objetivo' })
        break
      case '-nothing':
        out.push({ k: 'texto', t: 'No pasa nada' })
        break
      case '-status':
        de(a, 'sufre', nombre(a) + ' sufre ' + (ESTADO[b] || b) + (/^(ability|item)/.test(origen) ? ' por ' + nombreEfecto(origen) : ''), { estado: ESTADO[b] || b, a: actorDe || undefined })
        break
      case '-curestatus':
        de(a, 'sana', mudo ? '' : nombre(a) + ' se cura de ' + (ESTADO[b] || b))
        break
      case '-cureteam':
        de(a, 'sanaTodos', 'Se curan los problemas de estado del equipo')
        break
      case '-boost':
      case '-unboost': {
        const v = Number(c),
          sube = tipo === '-boost'
        const st = NOMBRE_STAT[b] || b
        de(a, 'mod', mudo ? '' : v ? nombre(a) + (sube ? ' sube ' : ' baja ') + st + (v > 2 ? ' muchísimo' : v > 1 ? ' mucho' : '') : st + ' de ' + nombre(a) + ' no puede ' + (sube ? 'subir' : 'bajar') + ' más', { que: st, v: sube ? v : -v, mod: f.visto.mod })
        break
      }
      case '-setboost':
        de(a, 'mod', nombre(a) + ' sube ' + (NOMBRE_STAT[b] || b) + ' al máximo', { que: NOMBRE_STAT[b] || b, v: 6, mod: f.modDespues })
        break
      case '-clearallboost':
        out.push({ k: 'modTodos', t: 'Se anulan todos los cambios de estadísticas' })
        break
      case '-clearboost':
      case '-clearnegativeboost':
      case '-clearpositiveboost':
        de(a, 'mod', mudo ? '' : 'Se anulan los cambios de estadísticas de ' + nombre(a), { v: 0, mod: f.modDespues })
        break
      case '-copyboost':
      case '-swapboost':
      case '-invertboost': {
        de(a, 'mod', 'Cambian las estadísticas de ' + nombre(a), { v: 0, mod: f.modDespues })
        const o = tipo === '-invertboost' ? null : deIdent(b)
        if (tipo === '-swapboost' && o) out.push({ k: 'mod', t: '', ...o, v: 0, mod: f.modOtro })
        break
      }
      case '-weather': {
        const k = CLIMA[id(a)]
        if (p.includes('[upkeep]')) out.push({ k: 'sigue', t: '', clima: f.clima })
        else if (k) {
          if (/^ability:/.test(origen)) out.push({ k: 'activa', t: nombre(ofrece) + ' activa ' + nombreEfecto(origen), ...deIdent(ofrece), que: nombreEfecto(origen) })
          out.push({ k: 'clima', t: TEXTO_CLIMA[k], clima: f.clima })
        } else out.push({ k: 'clima', t: 'El tiempo vuelve a la normalidad', clima: null })
        break
      }
      case '-fieldstart': {
        const k = id(a.replace('move: ', ''))
        if (/^ability:/.test(origen) && ofrece) out.push({ k: 'activa', t: nombre(ofrece) + ' activa ' + nombreEfecto(origen), ...deIdent(ofrece), que: nombreEfecto(origen) })
        if (TERRENO[k]) out.push({ k: 'terreno', t: TEXTO_TERRENO[TERRENO[k]], terreno: f.terreno })
        else if (k === 'trickroom') out.push({ k: 'espacio', t: 'Se crea un Espacio Raro: los más lentos van primero', espacio: f.espacio })
        else out.push({ k: 'texto', t: 'Empieza ' + nombreEfecto(a) })
        break
      }
      case '-fieldend': {
        const k = id(a.replace('move: ', ''))
        if (TERRENO[k]) out.push({ k: 'terreno', t: 'El campo vuelve a la normalidad', terreno: null })
        else if (k === 'trickroom') out.push({ k: 'espacio', t: 'El Espacio Raro desaparece', espacio: null })
        else out.push({ k: 'texto', t: 'Se acaba ' + nombreEfecto(a) })
        break
      }
      case '-fieldactivate':
        out.push({ k: 'texto', t: id(a) === 'moveperishsong' ? 'Quien ha oído el Canto Mortal caerá en tres turnos' : nombreEfecto(a) + ' afecta a todo el campo' })
        break
      case '-sidestart':
      case '-sideend': {
        const l = a.startsWith('p1') ? 0 : 1,
          empieza = tipo === '-sidestart'
        out.push({ k: 'lado', l, empieza, que: nombreEfecto(b), cond: (empieza ? f.cond : f.condDespues)[l], t: mudo ? '' : empieza ? nombreEfecto(b) + ' se activa en el lado ' + (l + 1) : 'Se acaba ' + nombreEfecto(b) + ' del lado ' + (l + 1) })
        break
      }
      case '-swapsideconditions':
        for (const l of [0, 1]) out.push({ k: 'lado', l, cond: f.condDespues[l], t: l ? '' : 'Se intercambian los efectos de cada lado' })
        break
      case '-ability':
        ver(a, 'habilidad')
        de(a, 'activa', mudo ? '' : nombre(a) + (causa === 'trace' ? ' copia ' : /^move:/.test(origen) ? ' ahora tiene ' : ' activa ') + (ES.hab[id(b)] || b), { que: ES.hab[id(b)] || b })
        break
      case '-endability':
        de(a, 'texto', mudo ? '' : nombre(a) + ' pierde su habilidad')
        break
      case '-item':
        ver(a, 'objeto')
        de(a, 'activa', mudo ? '' : nombre(a) + (causa === 'frisk' || !origen ? ' lleva ' : ' consigue ') + (ES.obj[id(b)] || b), { que: ES.obj[id(b)] || b })
        break
      case '-enditem': {
        ver(a, 'objeto')
        const ob = ES.obj[id(b)] || b
        const quitado = /^move:|stealeat/.test(origen) && causa !== 'fling'
        de(a, 'activa', mudo ? '' : nombre(a) + (p.includes('[eat]') ? ' come ' : quitado ? ' pierde ' : ' activa ') + ob, { que: ob })
        break
      }
      case 'detailschange':
      case '-formechange': {
        const especie = b.split(',')[0]
        const forma = SD.species.get(especie)
        const y = { especie: ES.esp[especie] || especie, especieId: especie, tipos: forma.types.map((z) => TIPO[z] || z), altura: forma.heightm, mega: !!forma.isMega }
        if (forma.isMega) g.lados[deIdent(a).l].usada = true
        de(a, 'forma', mudo ? '' : nombre(a) + (forma.isMega ? ' megaevoluciona en ' : ' cambia a ') + y.especie, { x: { visto: y, propio: y }, mega: y.mega || undefined })
        break
      }
      case '-transform':
        de(a, 'forma', nombre(a) + ' se transforma en ' + nombre(b), { x, transforma: true })
        break
      case '-start': {
        const k = id(b.replace(/^(move|ability|item): /, ''))
        const quien = ['futuresight', 'doomdesire'].includes(k)
        if (/^perish/.test(k)) de(a, 'efecto', mudo ? '' : nombre(a) + ': cuenta atrás ' + k.slice(-1))
        else if (k === 'typechange' || k === 'typeadd') {
          const tipos = f.tiposDespues
          de(a, 'efecto', mudo ? '' : nombre(a) + (tipos.length ? ' ahora es de tipo ' + tipos.join('/') : ' se queda sin tipo'), { tipos })
        } else de(a, 'efecto', mudo ? '' : nombre(a) + (EMPIEZA[k] || ' queda afectado por ' + nombreEfecto(b)), { empieza: !quien, que: VOLATIL[k] })
        break
      }
      case '-end': {
        const k = id(b.replace(/^(move|ability|item): /, ''))
        if (['futuresight', 'doomdesire'].includes(k)) actorDe = null
        // Ilusión ya se cuenta al descubrirse.
        if (k === 'substitute' && actorDe && String(actorDe) !== String(otro(a))) {
          delete golpe[a]
          de(a, 'sustituto', nombre(a) + ': su sustituto se rompe', { tipo: f.tipo, clase: f.clase, a: actorDe, roto: true })
          break
        }
        de(a, 'efecto', mudo || k === 'illusion' ? '' : nombre(a) + (TERMINA[k] || ' ya no está afectado por ' + nombreEfecto(b)), k === 'typechange' ? { tipos: f.tiposDespues } : {})
        break
      }
      case '-singleturn':
      case '-singlemove':
      case '-activate': {
        const q = nombre(a)
        const k = id(b).replace(/^(move|ability|item)/, '')
        const activa = tipo === '-activate'
        if (/^ability:/.test(b || '')) ver(a, 'habilidad')
        if (/^item:/.test(b || '')) ver(a, 'objeto')
        if (mudo) {
          de(a, 'efecto', '')
          break
        }
        if (PROTEGEN.includes(k)) {
          const roto = p.includes('[broken]')
          de(a, 'protege', q + (roto ? ' pierde su protección' : activa ? ' se protege del ataque' : ' se protege'), { empieza: !activa })
        } else if (EQUIPO_PROTEGE.includes(k)) de(a, 'protege', activa ? q + ' se protege del ataque' : q + ' protege a su equipo', { empieza: !activa, equipo: !activa || undefined })
        else if (['followme', 'ragepowder', 'spotlight'].includes(k)) de(a, 'activa', q + ' atrae la atención', { que: 'Atrae ataques' })
        else if (k === 'helpinghand') {
          if (ofrece) de(a, 'activa', nombre(ofrece) + ' ayuda a ' + q, { que: 'Refuerzo' })
          else de(a, 'activa', q + ' ayuda a su compañero', { que: 'Refuerzo' })
        } else if (k === 'confusion') de(a, 'efecto', q + ' está confuso', { que: 'confuso', empieza: true })
        else if (k === 'substitute') {
          delete golpe[a]
          de(a, 'sustituto', 'El sustituto de ' + q + ' recibe el golpe', { tipo: f.tipo, clase: f.clase, a: actorDe || undefined })
        } else if (k === 'trapped') de(a, 'texto', q + ' no puede escapar')
        else if (k === 'endure') de(a, 'protege', q + (activa ? ' aguanta el golpe' : ' se prepara para aguantar'), { empieza: !activa })
        else if (k === 'focuspunch' || k === 'beakblast' || k === 'shelltrap') de(a, 'texto', q + ' se concentra')
        else if (k === 'destinybond') de(a, 'texto', activa ? q + ' se lleva consigo a su rival' : q + ' quiere llevarse a su rival')
        else if (k === 'roost') break
        else if (SD.moves.get(k).volatileStatus === 'partiallytrapped') de(a, 'efecto', q + ' queda atrapado por ' + nombreEfecto(b), { que: 'atrapado', empieza: true })
        else if (k in HACE) HACE[k] && de(a, 'texto', q + HACE[k])
        else if (/terrain$/.test(k)) de(a, 'resiste', nombreEfecto(b) + ' protege a ' + q)
        else if (k) de(a, 'activa', q + ' activa ' + nombreEfecto(b), { que: nombreEfecto(b) })
        break
      }
      case '-hitcount':
        if (+b > 1) out.push({ k: 'golpes', t: 'Golpea ' + b + ' veces', n: +b })
        break
      case '-prepare':
        de(a, 'prepara', nombre(a) + ' se prepara para ' + (ES.mov[id(b)] || b), { tipo: f.tipo })
        break
      case '-mustrecharge':
        de(a, 'efecto', nombre(a) + ' tendrá que recargar')
        break
      default:
        break
    }
  }
  return out
}
const nombreEn = (g, t) => t.replace(/⟦(\d)\.(\d)\.\d⟧/g, (_, l, i) => g.equipos[l][i].nombre)
const aLog = (g, pasos) => pasos.filter((p) => p.t).map((p) => nombreEn(g, p.t))

// ---- Ayudas para dar órdenes: PP, por qué no se puede usar un movimiento y eficacia contra cada rival ----
// La eficacia sale del propio motor (Meteorobola, Piel Feérica, Liofilización…), pero solo con lo que el jugador ya ve:
// el tipo visible del rival y su habilidad si se conoce.
const ABSORBE = {
  Ground: ['levitate', 'eartheater'], Fire: ['flashfire', 'wellbakedbody'], Water: ['waterabsorb', 'stormdrain', 'dryskin'],
  Electric: ['voltabsorb', 'lightningrod', 'motordrive'], Grass: ['sapsipper'],
}
const ROMPEMOLDES = ['moldbreaker', 'teravolt', 'turboblaze']
const PORQUE = {
  taunt: 'Mofa: solo puede usar ataques', encore: 'Otra Vez: tiene que repetir movimiento', disable: 'Anulación: no puede usar este movimiento', torment: 'Tormento: no puede repetir movimiento',
  imprison: 'Sellado por el rival', healblock: 'Anticura: no puede curarse', throatchop: 'Golpe Mordaza: no puede usar movimientos de sonido', gravity: 'Gravedad: no se puede usar',
  fakeout: 'Solo funciona en el primer turno en el campo', firstimpression: 'Solo funciona en el primer turno en el campo', lastresort: 'Antes tiene que usar sus otros movimientos',
  belch: 'Antes tiene que comerse una baya', stuffcheeks: 'Necesita llevar una baya',
  assaultvest: 'Chaleco Asalto: solo puede usar ataques', choicelock: 'Elección: tiene que repetir el mismo movimiento',
}
function ayudas(g, b, l, p, puesto, req) {
  const dex = b.dex
  const rivales = b.sides[1 - l].active
  const sabe = (y) => y.ec !== undefined && (g.reglas.hoja === 'OTS' || g.visto[1 - l][y.ec].habilidad)
  const contra = (slot) => {
    const m = dex.getActiveMove(slot.id)
    let tipo = m.type
    const efs = rivales.map((y) => {
      if (!y || y.fainted || !y.hp) return null
      const a = dex.getActiveMove(slot.id)
      b.singleEvent('ModifyType', a, null, p, y, a, a)
      b.runEvent('ModifyType', p, y, a, a)
      tipo = a.type
      if (a.category === 'Status') return null
      const vistos = aspecto(y).tipos.map((t) => Object.keys(TIPO).find((k) => TIPO[k] === t) || t)
      const rompe = ROMPEMOLDES.includes(p.ability) || a.ignoreAbility
      const hab = sabe(y) && !y.illusion && !rompe ? y.ability : ''
      const nombreHab = ES.hab[hab]
      if (ABSORBE[a.type]?.includes(hab) && !(a.id === 'thousandarrows')) return { x: 0, por: nombreHab }
      if ((hab === 'soundproof' && a.flags.sound) || (hab === 'bulletproof' && a.flags.bullet)) return { x: 0, por: nombreHab }
      const punza = ['scrappy', 'mindseye'].includes(p.ability) && ['Normal', 'Fighting'].includes(a.type)
      const ignora = a.ignoreImmunity === true || a.ignoreImmunity?.[a.type]
      let x = 1
      for (const t of vistos) {
        if (!ignora && !(punza && t === 'Ghost') && !dex.getImmunity(a.type, t)) {
          // Gravedad, Bola Férrea… bajan al suelo a los de tipo Volador.
          if (a.type === 'Ground' && t === 'Flying' && y.isGrounded()) continue
          return { x: 0 }
        }
        const base = dex.getEffectiveness(a.type, t)
        const e = b.singleEvent('Effectiveness', a, null, y, t, a, base)
        x *= 2 ** (typeof e === 'number' ? e : base)
      }
      return { x }
    })
    if (tipo === m.type && !efs.some(Boolean)) {
      const a = dex.getActiveMove(slot.id)
      b.singleEvent('ModifyType', a, null, p, null, a, a)
      tipo = a.type
    }
    return { tipo: TIPO[tipo] || tipo, ef: efs }
  }
  const lista = (req?.moves || []).map((m) => {
    const slot = p.moveSlots.find((x) => x.id === m.id)
    const fuente = id(slot?.disabledSource?.name || slot?.disabledSource)
    const porque = !m.disabled ? '' : m.pp === 0 ? 'No le quedan PP' : p.volatiles.choicelock && slot?.id !== p.volatiles.choicelock.move ? PORQUE.choicelock
      : PORQUE[fuente] || ES.mov[fuente] || Object.keys(PORQUE).filter((k) => p.volatiles[k]).map((k) => PORQUE[k])[0] || 'No disponible este turno'
    return { pp: m.pp, max: m.maxpp, porque, ...contra(m) }
  })
  if (req?.canMegaEvo) {
    // Si al megaevolucionar cambia el tipo de sus ataques, también se dice.
    const hab = dex.abilities.get(dex.species.get(req.canMegaEvo === true ? p.canMegaEvo : req.canMegaEvo).abilities[0])
    const antes = [p.ability, p.abilityState]
    if (hab.exists && hab.onModifyType) {
      p.ability = hab.id
      p.abilityState = { id: hab.id, target: p }
      ;(req.moves || []).forEach((m, j) => {
        const z = contra(m)
        if (z.tipo !== lista[j].tipo) lista[j].mega = z
      })
      ;[p.ability, p.abilityState] = antes
    }
  }
  return lista
}

// ---- Retrato de la batalla: lo que hace falta para pintar la vista ----
function retrato(g, b) {
  g.turno = b.turn
  Object.assign(g, retratoCampo(b))
  g.peticiones = b.sides.map((s) => s.activeRequest || null)
  b.sides.forEach((s, l) => {
    const lado = g.lados[l]
    const de = (i) => s.pokemon.find((p) => p.ec === i)
    lado.campo = s.active.map((p) => (p && !p.fainted && p.hp ? p.ec : null))
    if (b.requestState !== 'teampreview' && s.pokemon.length <= saca(g)) lado.elegidos = s.pokemon.map((p) => p.ec)
    lado.cond = condiciones(s)
    const act = s.activeRequest?.active,
      { prng } = b
    b.prng = prng.clone() // las ayudas son solo información: no pueden gastar el azar de la partida
    lado.ayudas = s.active.map((p, k) => {
      if (!act?.[k] || !p || p.fainted) return null
      try {
        return ayudas(g, b, l, p, k, act[k])
      } catch (err) {
        // Es solo información: si algo falla, se juega igual sin ella.
        console.error('Ayudas de órdenes', err.message)
        return null
      }
    })
    b.prng = prng
    // Con Ilusión, el rival ve otro Pokémon del equipo hasta que se descubre.
    // El disfraz es el aspecto que tenía al entrar: no megaevoluciona porque lo haga el Pokémon imitado.
    const previo = lado.disfraz || {}
    lado.disfraz = Object.fromEntries(
      s.active.filter((p) => p?.illusion && !p.fainted).map((p) => {
        const entra = (g.pasos || []).some((q) => q.k === 'entra' && q.l === l && (q.r ?? q.i) === p.ec)
        const { especie, especieId, altura, mega, tipos } = previo[p.ec] || {}
        return [p.ec, { i: p.illusion.ec, ...aspecto(p), ...(!entra && previo[p.ec]?.i === p.illusion.ec ? { especie, especieId, altura, mega, ...(mega !== aspecto(p).mega && !tipoCambiado(p) ? { tipos } : {}) } : {}) }]
      }),
    )
    lado.equipo = g.equipos[l].map((x, i) => {
      const p = de(i)
      const base = criaturas[x.nombre]
      if (!p)
        return { nombre: x.nombre, especie: x.nombre, especieId: base.id, tipos: base.tipos, movs: x.movs, objeto: x.objeto, habilidad: x.habilidad, ps: 0, max: 0, vida: 100, estado: '', mod: {} }
      return {
        nombre: x.nombre,
        ...aspecto(p, false),
        movs: p.moveSlots.map((m) => ES.mov[m.id] || m.move),
        objeto: ES.obj[p.item] || '',
        objUsado: !p.item && !!x.objeto,
        habilidad: ES.hab[p.ability] || ES.hab[p.baseAbility] || x.habilidad,
        actuo: !!p.activeMoveActions,
        protegido: !!p.volatiles.stall,
        ps: p.hp,
        max: p.maxhp,
        stats: [p.maxhp, ...['atk', 'def', 'spa', 'spd', 'spe'].map((k) => p.storedStats[k])],
      }
    })
  })
}
// Lo visible justo antes de una resolución: la interfaz parte de aquí y aplica los pasos en orden.
const VISIBLE = ['especie', 'especieId', 'tipos', 'altura', 'sexo', 'vida', 'estado', 'mod', 'vol', 'transformado', 'mega', 'brillo']
const visible = (x) => Object.fromEntries(VISIBLE.filter((k) => k !== 'brillo' || x.brillo).map((k) => [k, x[k]]))
const recordar = (g) => ({
  clima: g.clima,
  terreno: g.terreno,
  espacio: g.espacio,
  lados: g.lados.map((s, l) => ({
    campo: s.campo,
    cond: s.cond,
    disfraz: s.disfraz,
    equipo: s.equipo.map((x, i) => ({ ...visible(x), ps: x.ps, visto: !!g.visto[l][i].campo })),
  })),
})
function faltan(g, l) {
  const r = g.peticiones?.[l]
  if (g.fase !== 'relevo' || !r?.forceSwitch) return []
  const revive = reviven(g, l)
  // Si caen los dos y solo queda una reserva, solo se rellena un puesto.
  const entran = [0, 1].filter((i) => r.forceSwitch[i] && !revive.includes(i)).slice(0, banco(g, l).length)
  return [0, 1].filter((i) => entran.includes(i) || (revive.includes(i) && caidos(g, l).length))
}
// Puestos que han usado Plegaria Vital: Showdown lo pide como un relevo, pero se elige a un debilitado y nadie cambia de sitio.
const reviven = (g, l) => {
  const r = g.peticiones?.[l]
  return g.fase === 'relevo' && r?.forceSwitch ? [0, 1].filter((i) => r.forceSwitch[i] && r.side.pokemon[i]?.reviving) : []
}
const caidos = (g, l) => (g.lados[l].elegidos || []).filter((i) => !g.lados[l].equipo[i].ps)
const banco = (g, l) => {
  const s = g.lados[l]
  return (s.elegidos || []).filter((i) => s.equipo[i].ps > 0 && !s.campo.includes(i))
}

export function crear(equipos, reglas, ahora) {
  const g = { reglas, equipos, marcador: [0, 0], partida: 0, version: 0 }
  comenzar(g, ahora)
  return g
}
function comenzar(g, ahora) {
  g.partida++
  g.turno = 0
  g.log = ['Partida ' + g.partida + (g.reglas.seis ? ' · Elige a los dos que salen y el orden de los demás' : ' · Elige dos titulares y dos reservas')]
  g.pasos = []
  g.antes = null
  g.sd = { formato: FORMATO, semilla: PRNG.generateSeed(), entradas: [] }
  // Las partidas anteriores se reconstruyen con las reglas con las que empezaron.
  if (g.equipos.some((equipo) => equipo.some((x) => x.nombre === 'Ditto'))) g.sd.dittoFrente = true
  g.visto = [0, 1].map(() => g.equipos[0].map(() => ({ movs: [] })))
  g.lados = [0, 1].map(() => ({ campo: [null, null], elegidos: null, usada: false, cond: {}, equipo: [] }))
  const b = viva(g)
  retrato(g, b)
  g.lados.forEach((s) => (s.elegidos = null))
  // La partida empieza a contar al salir al campo: elegir equipo lleva su propio tiempo.
  g.fin = ahora + (g.reglas.duracion + deElegir(g)) * 1000
  // Lo que le queda a cada uno para pensar en toda la partida. Solo baja mientras decide.
  g.tiempo = g.reglas.propio ? [0, 1].map(() => g.reglas.propio * 1000) : null
  g.solos = [0, 0]
  abrir(g, 'seleccion', ahora)
}
// Lo que se tarda en ver el turno que se acaba de resolver, a ritmo tranquilo: se suma al reloj para que nadie pierda tiempo de decidir por mirar.
export function paraVer(pasos = []) {
  let ms = 0
  for (const p of pasos) ms += p.k === 'usa' && p.t ? 5500 : p.mega ? 5500 : p.k === 'entra' ? 3000 : p.k === 'cae' ? 4000 : p.t ? 1500 : 0
  // Al empezar, además, la carga del campo y el vuelo de entrada.
  if (pasos.filter((p) => p.k === 'entra').length > 3 && !pasos.some((p) => p.k === 'turno')) ms += 9000
  return Math.min(75000, ms)
}
// Relojes, como en un torneo oficial: la partida entera (g.fin), el turno (reglas.turno) y el tiempo propio de cada uno (g.tiempo).
// Si se acaba el turno, se elige solo y se sigue jugando. Si alguien gasta todo su tiempo propio, pierde la partida.
// Con «reglas.libre» (contra la máquina) el turno no tiene límite: solo cuenta el tiempo propio.
const deElegir = (g) => (g.reglas.libre ? 600 : g.reglas.seleccion)
function limiteDe(g, l) {
  if (g.abre === undefined) return g.limite // partida guardada antes de que hubiera tiempo propio
  const propio = g.fase === 'seleccion' || !g.tiempo ? Infinity : g.tiempo[l]
  const turno = g.fase === 'seleccion' ? deElegir(g) * 1000 : g.reglas.libre && g.tiempo ? Infinity : g.reglas.turno * 1000
  return Math.min(g.fin, g.abre + Math.min(turno, propio))
}
// El reloj de la fase es el de quien todavía no ha decidido.
const ponerLimite = (g) => {
  const faltan = [0, 1].filter((l) => !g.pendientes[l])
  if (faltan.length) g.limite = Math.min(...faltan.map((l) => limiteDe(g, l)))
}
// Lo que lleva gastado de su tiempo en esta decisión.
const gasta = (g, l, ahora) => (g.pendientes[l] === 'espera' || g.abre === undefined ? 0 : Math.max(0, Math.min(g.decide?.[l] ?? ahora, limiteDe(g, l)) - g.abre))
function abrir(g, fase, ahora) {
  const ver = fase === 'seleccion' ? 0 : paraVer(g.pasos)
  g.fin += ver
  ahora += ver
  g.version++
  g.fase = fase
  g.abre = ahora
  g.decide = [null, null]
  // Un lado que no tiene que decidir (espera mientras el otro hace un relevo) queda confirmado solo.
  g.pendientes = [0, 1].map((l) => {
    if (fase === 'seleccion') return null
    const r = g.peticiones[l]
    return !r || r.wait || (fase === 'relevo' && !faltan(g, l).length) ? 'espera' : null
  })
  ponerLimite(g)
}

// Pasa una orden de la interfaz al texto de Showdown.
function aTexto(g, lado, orden) {
  if (g.fase === 'seleccion') {
    exigir(
      Array.isArray(orden) && orden.length === saca(g) && new Set(orden).size === orden.length && orden.every((i) => Number.isInteger(i) && i >= 0 && i < 6),
      g.reglas.seis ? 'Ordena a los seis Pokémon' : 'Elige cuatro Pokémon distintos',
    )
    return 'team ' + orden.map((i) => i + 1).join(', ')
  }
  const r = g.peticiones[lado]
  exigir(r && Array.isArray(orden) && orden.length === 2, 'Completa las dos acciones')
  const pos = (k) => r.side.pokemon.findIndex((p) => p.ident.endsWith(': P' + k)) + 1
  const usados = new Set()
  const partes = orden.map((a, i) => {
    const debe = g.fase === 'relevo' ? faltan(g, lado).includes(i) : !!r.active?.[i] && !r.side.pokemon[i]?.commanding && !r.side.pokemon[i]?.condition.endsWith(' fnt')
    if (!debe) {
      exigir(a == null, 'Ese puesto no actúa')
      return 'pass'
    }
    exigir(a && typeof a === 'object', g.fase === 'relevo' ? 'Elige una reserva para el puesto ' + (i + 1) : 'Falta una acción')
    if (a.cambio !== undefined) {
      const valen = reviven(g, lado).includes(i) ? caidos(g, lado) : banco(g, lado)
      exigir(Number.isInteger(a.cambio) && valen.includes(a.cambio) && !usados.has(a.cambio), 'Reserva no válida o repetida')
      usados.add(a.cambio)
      return 'switch ' + pos(a.cambio)
    }
    exigir(g.fase === 'turno', 'Ahora solo puedes elegir relevos')
    const movs = r.active[i].moves
    exigir(Number.isInteger(a.mov) && a.mov >= 0 && a.mov < movs.length, 'Movimiento no válido')
    const m = movs[a.mov]
    exigir(!m.disabled, 'Ese movimiento no se puede usar este turno')
    let t = ''
    if (movs.length > 1 || !['recharge'].includes(m.id)) {
      const ob = OBJETIVO[m.target]
      const destino = g.lados[ob === 'aliado' ? lado : 1 - lado]
      if (ob === 'aliadoyo') t = ' -' + ((a.obj === 1 - i && g.lados[lado].campo[1 - i] !== null ? 1 - i : i) + 1)
      // Casi todos los movimientos de un solo objetivo también pueden dirigirse al compañero (Pulso Cura, por ejemplo).
      else if (ob === 'rival' && a.aliado === true && ['normal', 'any'].includes(m.target) && g.lados[lado].campo[1 - i] !== null) t = ' -' + (2 - i)
      else if (ob === 'rival' || ob === 'aliado') {
        let k = [0, 1].includes(a.obj) ? a.obj : destino.campo.findIndex((x, j) => x !== null && (ob === 'rival' || j !== i))
        if (k < 0) k = ob === 'aliado' ? 1 - i : 0
        t = ' ' + (ob === 'aliado' ? -(k + 1) : k + 1)
      }
    }
    const mega = (a.mega || a.forma) && r.active[i].canMegaEvo ? ' mega' : ''
    return 'move ' + (a.mov + 1) + t + mega
  })
  return partes.join(', ')
}
export function validarOrden(g, lado, orden) {
  const texto = aTexto(g, lado, orden)
  const error = prueba(g, lado, texto)
  exigir(!error, 'Acción no válida: ' + (error || '').replace(/^\[[^\]]*\] */, ''))
  return texto
}
// Descanso entre dos partidas de una serie: da tiempo a ver cómo ha acabado la anterior y el marcador.
export const DESCANSO = 10
// «definitivo» cierra la serie entera (rendirse o no volver), vaya como vaya el marcador.
function resultado(g, ganador, motivo, ahora, definitivo = false) {
  // Quien se rinde en el descanso no pierde otra partida más: pierde la serie.
  if (g.fase !== 'entre') {
    if (ganador !== null) g.marcador[ganador]++
    g.partidas = [...(g.partidas || []), { n: g.partida, ganador, motivo, turnos: g.turno }]
  }
  const paso = { k: 'final', l: ganador ?? undefined, t: motivo + ' · ' + (ganador === null ? 'Empate' : 'Gana el lado ' + (ganador + 1)) }
  g.log.push(paso.t)
  g.pasos.push(paso)
  g.pendientes = [null, null]
  g.version++
  if (!definitivo && g.partida < g.reglas.bo && Math.max(...g.marcador) < (g.reglas.bo + 1) / 2) {
    g.fase = 'entre'
    g.limite = ahora + DESCANSO * 1000
  } else {
    g.fase = 'fin'
    const [a, b] = g.marcador
    g.ganador = definitivo ? ganador : a === b ? null : a > b ? 0 : 1
    g.motivo = motivo
    g.limite = null
  }
}
// Rendirse o agotar el tiempo cierra la partida sin repetir lo que pasó en el turno anterior.
function sinJugar(g) {
  g.log = []
  g.pasos = []
  g.antes = recordar(g)
}
export function rendir(g, lado, ahora) {
  exigir(g.fase !== 'fin')
  sinJugar(g)
  resultado(g, 1 - lado, 'Rendición', ahora, true)
}
// Quien se va y no vuelve pierde la serie entera (salas.mjs lleva la cuenta de cuánto falta).
export function abandonar(g, lado, ahora) {
  exigir(g.fase !== 'fin')
  sinJugar(g)
  resultado(g, 1 - lado, 'Abandono', ahora, true)
}
// Adelanta o retrasa el momento en que empieza a contar el tiempo de esta decisión. El de la partida se mueve igual.
export function moverInicio(g, abre) {
  if (g.fase === 'entre' || g.fase === 'fin') return
  g.fin += abre - g.abre
  g.abre = abre
  ponerLimite(g)
}
const vivos = (g, s) => (s.elegidos || [0, 1, 2, 3, 4, 5].slice(0, saca(g))).filter((i) => s.equipo[i].ps > 0 || !s.equipo[i].max)
const SOLOS = 3 // turnos seguidos que se eligen solos a quien no está, antes de darlo por ido
// ausentes = [a, b]: quién no está conectado. Al acabarse el turno se elige por quien no ha decidido y se sigue jugando.
// Quien no está ni al elegir equipo, o deja pasar tres turnos seguidos sin volver, pierde la serie entera: el otro no tiene que esperarle.
export function reloj(g, ahora, ausentes = [false, false]) {
  if (g.fase === 'fin' || ahora < g.limite) return false
  if (g.fase === 'entre') {
    comenzar(g, ahora)
    return true
  }
  let ganador = null,
    abandona = false
  const tarde = [0, 1].map((l) => !g.pendientes[l] && ahora >= limiteDe(g, l)),
    idos = [0, 1].map((l) => tarde[l] && ausentes[l] && (g.fase === 'seleccion' || (g.solos?.[l] || 0) + 1 >= SOLOS)),
    secos = [0, 1].map((l) => tarde[l] && g.fase !== 'seleccion' && !!g.tiempo && g.tiempo[l] - gasta(g, l, ahora) <= 0)
  if (ahora >= g.fin && !idos.some(Boolean)) {
    const puntos = g.lados.map((s) => vivos(g, s).reduce((t, i) => t + 10 + (s.equipo[i].max ? s.equipo[i].ps / s.equipo[i].max : 1), 0))
    if (puntos[0] !== puntos[1]) ganador = puntos[0] > puntos[1] ? 0 : 1
  } else if (idos.some(Boolean)) {
    abandona = true
    if (!idos.every(Boolean)) ganador = idos[0] ? 1 : 0
  } else if (secos.some(Boolean)) {
    if (!secos.every(Boolean)) ganador = secos[0] ? 1 : 0
  } else {
    // Se elige por él: los primeros del equipo o, en un turno, lo primero que se pueda hacer.
    for (const l of [0, 1])
      if (tarde[l]) {
        g.pendientes[l] = g.fase === 'seleccion' ? 'team ' + [1, 2, 3, 4, 5, 6].slice(0, saca(g)).join(', ') : 'default'
        g.solos = (g.solos || [0, 0]).map((n, i) => (i === l && g.fase !== 'seleccion' ? n + 1 : n))
        g.decide = (g.decide || [null, null]).map((n, i) => (i === l ? ahora : n))
      }
    if (g.pendientes.every(Boolean)) resolver(g, ahora, g.fase === 'seleccion' ? [] : [0, 1].filter((l) => tarde[l]))
    else ponerLimite(g)
    return true
  }
  sinJugar(g)
  resultado(g, ganador, abandona ? 'Abandono' : 'Tiempo agotado', ahora, abandona)
  return true
}
export function decidir(g, lado, version, orden, ahora) {
  exigir(
    [0, 1].includes(lado) && version === g.version && ['seleccion', 'turno', 'relevo'].includes(g.fase) && ahora < limiteDe(g, lado),
    'La fase ya se cerró',
  )
  if (orden === null) {
    exigir(g.pendientes[lado] && g.pendientes[lado] !== 'espera', 'No hay decisión que cancelar')
    g.pendientes[lado] = null
    if (g.decide) g.decide[lado] = null
    ponerLimite(g)
    return
  }
  exigir(!g.pendientes[lado], 'Ya confirmaste')
  let texto
  try {
    texto = validarOrden(g, lado, orden)
  } catch (err) {
    // La máquina nunca se queda atascada: si su orden no vale, Showdown elige por ella.
    if (!orden?.ia) throw err
    texto = g.fase === 'seleccion' ? 'team ' + [1, 2, 3, 4, 5, 6].slice(0, saca(g)).join(', ') : 'default'
  }
  g.pendientes[lado] = texto
  if (g.solos) g.solos[lado] = 0
  if (g.decide) g.decide[lado] = ahora
  if (!g.pendientes.every(Boolean)) return ponerLimite(g)
  resolver(g, ahora)
}
// Las dos decisiones están: se juega. «solos» son los lados a los que se les acabó el turno y se ha elegido por ellos.
function resolver(g, ahora, solos = []) {
  if (g.fase === 'seleccion') g.fin = ahora + g.reglas.duracion * 1000
  else if (g.tiempo) g.tiempo = g.tiempo.map((n, l) => Math.max(0, n - gasta(g, l, ahora)))
  const b = viva(g)
  const antes = b.log.length
  const fase = g.fase,
    turno = b.turn
  const previo = recordar(g)
  const soltar = vigilar(b)
  for (const l of [0, 1]) {
    const c = g.pendientes[l]
    if (c === 'espera') continue
    g.sd.entradas.push([l, c])
    b.choose('p' + (l + 1), c)
  }
  vivas.get(g).n = g.sd.entradas.length
  g.antes = previo
  g.pasos = [...(fase === 'turno' ? [{ k: 'turno', t: 'Turno ' + turno }] : []), ...solos.map((l) => ({ k: 'texto', t: 'Se acaba el tiempo y se elige solo · lado ' + (l + 1) })), ...traducir(g, b.log.slice(antes), soltar())]
  g.log = aLog(g, g.pasos)
  retrato(g, b)
  if (b.ended) {
    const ganador = b.winner === 'Lado 1' ? 0 : b.winner === 'Lado 2' ? 1 : null
    return resultado(g, ganador, 'Fin del combate', ahora)
  }
  abrir(g, b.requestState === 'switch' ? 'relevo' : 'turno', ahora)
}

// Fácil (y el combate guiado): el ataque que más daño hace contando tipos, megaevoluciona si puede y protege de vez en cuando.
// Medio: además mira el turno entero. Difícil: en cada turno, daño exacto del motor contra todo lo que puedes hacer (campeon.mjs); elegir equipo y relevos, con la estrategia, que cuesta la décima parte y gana lo mismo.
// Campeón: todo con el daño exacto. Medido el 27-12-2026: Difícil gana el 59 % al Difícil anterior, igual que Campeón, con la mitad de trabajo. Campeón no se ofrece en las salas (salas.mjs).
const ESTRATEGIA = { medio: 'dificil', dificil: 'campeon', campeon: 'campeon' }
export function ia(g, lado, nivel = g.reglas.dificultad) {
  const orden = piensa(g, lado, nivel)
  // Con los seis, detrás de los cuatro que elegiría van los otros dos.
  if (g.fase === 'seleccion' && g.reglas.seis) for (let i = 0; i < 6; i++) if (!orden.includes(i)) orden.push(i)
  return orden
}
function piensa(g, lado, nivel) {
  if (reviven(g, lado).length) {
    // Con Plegaria Vital vuelve el debilitado con mejores estadísticas.
    const suma = (i) => g.lados[lado].equipo[i].stats.reduce((a, b) => a + b, 0)
    const libres = { true: caidos(g, lado).sort((a, b) => suma(b) - suma(a)), false: banco(g, lado) }
    const orden = [0, 1].map((i) => (faltan(g, lado).includes(i) ? { cambio: libres[reviven(g, lado).includes(i)].shift() } : null))
    orden.ia = true
    return orden
  }
  if (ESTRATEGIA[nivel]) {
    let orden
    if (nivel === 'campeon' || (nivel === 'dificil' && g.fase === 'turno'))
      try {
        orden = campeon(g, lado, batalla(g), nivel === 'campeon' ? 1500 : 300)
      } catch (err) {
        // Si algo raro del combate no se puede calcular, juega como Difícil en vez de dejar la partida parada.
        console.error('Campeón', err)
      }
    orden ??= estrategia(vista(g, lado), ESTRATEGIA[nivel], g.lados[lado].equipo)
    orden.ia = true
    return orden
  }
  const r = g.peticiones[lado],
    s = g.lados[lado],
    rival = g.lados[1 - lado]
  let orden
  if (g.fase === 'seleccion') orden = [0, 1, 2, 3]
  else if (g.fase === 'relevo') {
    const libres = banco(g, lado)
    orden = [0, 1].map((i) => (r?.forceSwitch?.[i] ? (libres.length ? { cambio: libres.shift() } : null) : null))
  } else {
    let mega = false
    orden = [0, 1].map((i) => {
      const act = r?.active?.[i]
      const n = s.campo[i]
      if (!act || n === null) return null
      const x = s.equipo[n]
      const cand = []
      act.moves.forEach((mv, j) => {
        if (mv.disabled) return
        const m = movimientos[ES.mov[mv.id]] || { potencia: 0, clase: 'estado', tipo: 'Normal' }
        const ob = OBJETIVO[mv.target]
        if (!m.potencia) {
          let p = 15
          if (['protect', 'detect', 'kingsshield', 'spikyshield', 'banefulbunker', 'silktrap', 'burningbulwark'].includes(mv.id)) p = g.turno > 1 && Math.random() < 0.3 ? 70 : 5
          if (['tailwind', 'trickroom', 'sunnyday', 'raindance', 'sandstorm', 'snowscape', 'reflect', 'lightscreen', 'auroraveil'].includes(mv.id)) p = g.turno <= 2 ? 110 : 25
          if (['swordsdance', 'nastyplot', 'dragondance', 'calmmind', 'quiverdance', 'bulkup'].includes(mv.id)) p = Object.keys(x.mod).length ? 5 : 55
          if (mv.id === 'fakeout') p = g.turno <= 1 ? 120 : 0
          const obj = ob === 'aliado' ? 1 - i : Math.max(0, rival.campo.findIndex((k) => k !== null))
          cand.push({ mov: j, obj, p: p * (0.8 + Math.random() * 0.4) })
          return
        }
        rival.campo.forEach((k, obj) => {
          if (k === null) return
          const y = rival.equipo[k]
          let p = m.potencia * eficacia(m.tipo, y.tipos) * (x.tipos.includes(m.tipo) ? 1.5 : 1) * ((x.stats?.[m.clase === 'físico' ? 1 : 3] || 100) / 100)
          if (ob === 'ambos' || ob === 'todos') p *= rival.campo.filter((q) => q !== null).length === 2 ? 1.4 : 1
          if (mv.id === 'fakeout') p = g.turno <= 1 ? 160 : 0
          cand.push({ mov: j, obj, p: p * (0.9 + Math.random() * 0.2) })
        })
      })
      if (!cand.length) cand.push({ mov: 0, obj: 0, p: 1 })
      const { mov, obj } = cand.sort((a, b) => b.p - a.p)[0]
      const m = act.canMegaEvo && !mega
      if (m) mega = true
      return { mov, obj, mega: m }
    })
  }
  orden.ia = true
  return orden
}

// La máquina puede resolver un relevo suyo sin esperar: se enseña todo como un solo registro.
export function encadenar(g, previo) {
  g.log = previo.log.concat(g.log)
  g.pasos = (previo.pasos || []).concat(g.pasos)
  g.antes = previo.antes || g.antes
}

// Cada jugador ve los PS exactos y el Pokémon real de su lado. Del rival solo lo público.
function pasosPara(g, yo) {
  const limpiar = (t) => t.replace(/⟦(\d)\.(\d)\.(\d)⟧/g, (_, l, i, r) => `⟦${l}.${+l === yo ? r : i}⟧`)
  return (g.pasos || []).map(({ r, ps, x, ...p }) => {
    const propio = p.l === yo
    p.t = limpiar(p.t)
    if (propio && r !== undefined) p.i = r
    if (propio && ps !== undefined) p.ps = ps
    if (x) p.x = propio ? { ...x.propio, ...(p.k === 'entra' || p.k === 'revela' ? { dis: p.k === 'entra' && r !== undefined ? comoSeVe(x.visto) : null } : {}) } : x.visto
    return p
  })
}
// Quién se ve en cada puesto. Con Ilusión, el rival ve el disfraz, aunque el imitado también esté en el campo.
// «dis»: con qué aspecto se dibuja en el campo de su dueño, que en la placa sigue viendo quién es de verdad.
const comoSeVe = (x) => x && { especieId: x.especieId, altura: x.altura, brillo: !!x.brillo }
const ocupantes = (s, propio) =>
  s.campo.map((n) => {
    if (n === null) return null
    const x = s.equipo[n]
    return propio ? { i: n, ...visible(x), ps: x.ps, ...(s.disfraz?.[n] ? { dis: comoSeVe(s.disfraz[n]) } : {}) } : { i: n, ...visible(x), ...s.disfraz?.[n] }
  })
function antesPara(g, yo) {
  if (!g.antes) return null
  const { lados, ...campo } = g.antes
  return {
    ...campo,
    lados: lados.map((s, l) => {
      const propio = l === yo
      const puestos = ocupantes(s, propio)
      return { campo: puestos.map((x) => x?.i ?? null), cond: s.cond, puestos, vidas: s.equipo.map((x) => (propio || x.visto ? x.vida : undefined)) }
    }),
  }
}

// Lista explícita de campos públicos. Ni los IDs del banco ni las órdenes viajan al rival.
export function vista(g, yo = -1) {
  const { reglas, fase, limite, turno, partida, partidas = [], version, marcador, clima, terreno, espacio, log, ganador, motivo, fin } = g
  // El reloj de cada uno es el suyo. Que el rival ya haya decidido no se nota en ninguno.
  const decide = yo >= 0 && !g.pendientes[yo] && ['seleccion', 'turno', 'relevo'].includes(fase)
  return {
    reglas,
    fase,
    limite: decide ? limiteDe(g, yo) : limite,
    ...(g.tiempo && g.abre !== undefined ? { abre: g.abre, tiempo: g.tiempo.map((n, l) => (l === yo && g.pendientes[l] && fase !== 'fin' && fase !== 'entre' && fase !== 'seleccion' ? Math.max(0, n - gasta(g, l, g.abre)) : n)) } : {}),
    turno,
    partida,
    partidas,
    version,
    marcador,
    clima,
    terreno,
    espacio,
    log,
    pasos: pasosPara(g, yo),
    antes: antesPara(g, yo),
    ganador,
    motivo,
    fin,
    yo,
    confirmado: yo >= 0 && !!g.pendientes[yo],
    lados: g.lados.map((s, l) => {
      const propio = yo === l
      const r = propio ? g.peticiones?.[l] : null
      const puestos = ocupantes(s, propio)
      const enCampo = (i) => puestos.find((x) => x?.i === i)
      return {
        campo: puestos.map((x) => x?.i ?? null),
        puestos,
        usada: s.usada,
        cond: s.cond,
        ...(propio ? { elegidos: s.elegidos || [], banco: banco(g, l), faltan: faltan(g, l), reviven: reviven(g, l), caidos: caidos(g, l), espera: g.pendientes[l] === 'espera' } : {}),
        equipo: s.equipo.map((y, i) => {
          const x = propio ? y : { ...y, ...enCampo(i) }
          const ots = propio || reglas.hoja === 'OTS',
            v = g.visto?.[l]?.[i] || x.visto || { movs: [] }
          const ficha = { nombre: x.nombre, especie: v.campo || propio ? x.especie : x.nombre, especieId: v.campo || propio ? x.especieId : criaturas[x.nombre].id, tipos: v.campo || propio ? x.tipos : criaturas[x.nombre].tipos }
          if (ots || v.movs?.length) ficha.movs = ots ? x.movs : v.movs
          if (ots || v.objeto) ficha.objeto = x.objeto
          if (ots || v.habilidad) ficha.habilidad = x.habilidad
          if (propio || v.campo)
            Object.assign(ficha, { altura: SD.species.get(ficha.especieId || criaturas[x.nombre].id).heightm, sexo: x.sexo, vida: x.vida, estado: x.estado, mod: x.mod, vol: x.vol || [], transformado: !!x.transformado, mega: !!x.mega, ...(x.brillo ? { brillo: true } : {}) })
          if (propio) {
            const orig = g.equipos[l][i]
            const puesto = s.campo.indexOf(i)
            const act = puesto >= 0 && fase === 'turno' ? r?.active?.[puesto] : null
            Object.assign(ficha, {
              stats: x.stats || [],
              ps: x.ps,
              naturaleza: orig.naturaleza,
              puntos: orig.puntos,
              objUsado: !!x.objUsado,
              megable: !!act?.canMegaEvo,
              bloqueados: [],
            })
            if (act) {
              ficha.movs = act.moves.map((m) => ES.mov[m.id] || m.move)
              ficha.bloqueados = act.moves.map((m, j) => (m.disabled ? j : -1)).filter((j) => j >= 0)
              ficha.objetivos = act.moves.map((m) => OBJETIVO[m.target] || 'rival')
              ficha.ayudas = s.ayudas?.[puesto] || null
              ficha.atrapado = !!act.trapped
              ficha.pasivo = !!r.side.pokemon[puesto]?.commanding
            }
          }
          return ficha
        }),
      }
    }),
  }
}
