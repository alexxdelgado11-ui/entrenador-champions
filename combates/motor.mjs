import { createRequire } from 'node:module'
import { criaturas, movimientos, habilidades, objetos, naturalezas, eficacia, exigir, catalogo } from './catalogo.mjs'

// Motor de dobles de Pokémon Champions. Cada turno lo simula Pokémon Showdown (mod Champions, VGC Reg M-B):
// todos los movimientos, habilidades, efectos extra, objetos, megaevoluciones, formas de combate y Ditto.
// El estado que se guarda es JSON: la semilla y las órdenes de la partida. La batalla se rehace al recibir órdenes
// (es determinista) y aquí solo se guarda un retrato público y privado para pintar la vista.
const { Battle, PRNG, Dex } = createRequire(import.meta.url)('pokemon-showdown')
const FORMATO = 'gen9championsvgc2026regmb'
const SD = Dex.mod('champions')
const id = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '')

// La versión instalada del mod conserva habilidades antiguas en algunas megas.
// Registrar las dos ausentes antes de que Showdown almacene las especies en caché.
SD.data.Abilities.auraguard ??= {
  name: 'Aura Guard', flags: { breakable: 1 },
  onSourceModifyDamage(damage, source, target, move) {
    if (move.flags.contact) return this.chainModify(0.5)
  },
}
SD.data.Abilities.specialorder ??= {
  name: 'Special Order', flags: {},
  onStart(pokemon) {
    this.boost({ spa: 1 }, pokemon)
  },
}
for (const c of Object.values(criaturas)) {
  for (const m of c.megas || []) {
    const key = id(m.id)
    const especie = SD.data.Pokedex[key]
    const habilidad = SD.abilities.get(habilidades[m.habilidad].id)
    if (especie && habilidad.exists && especie.abilities[0] !== habilidad.name)
      SD.data.Pokedex[key] = { ...especie, abilities: { 0: habilidad.name } }
  }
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
const TIPO = Object.fromEntries(catalogo.tiposEn.map((t, i) => [t, catalogo.tipos[i]]))
const ESTADO = { brn: 'quemadura', par: 'parálisis', psn: 'veneno', tox: 'tóxico', slp: 'sueño', frz: 'congelación' }
const STAT = { atk: 1, def: 2, spa: 3, spd: 4, spe: 5, accuracy: 'puntería', evasion: 'evasión' }
const NOMBRE_STAT = { atk: 'Ataque', def: 'Defensa', spa: 'Ataque Especial', spd: 'Defensa Especial', spe: 'Velocidad', accuracy: 'Precisión', evasion: 'Evasión' }
const CLIMA = { sunnyday: 'sol', desolateland: 'sol', raindance: 'lluvia', primordialsea: 'lluvia', sandstorm: 'arena', snowscape: 'nieve', snow: 'nieve', hail: 'nieve', deltastream: 'turbulencia' }
const TERRENO = { grassyterrain: 'hierba', electricterrain: 'eléctrico', psychicterrain: 'psíquico', mistyterrain: 'niebla' }
const COND = { tailwind: 'viento', reflect: 'reflejo', lightscreen: 'pantalla', auroraveil: 'velo', stealthrock: 'rocas', spikes: 'púas', toxicspikes: 'toxipúas', stickyweb: 'red', safeguard: 'velosagrado', mist: 'neblina' }
const OBJETIVO = {
  normal: 'rival', any: 'rival', adjacentFoe: 'rival', randomNormal: 'azar', adjacentAlly: 'aliado', adjacentAllyOrSelf: 'aliado',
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
  }
}
// Rehace la batalla de la partida actual con la misma semilla y las mismas órdenes.
function batalla(g) {
  const b = new Battle({
    formatid: FORMATO,
    seed: g.sd.semilla,
    p1: { name: 'Lado 1', team: g.equipos[0].map(conjunto) },
    p2: { name: 'Lado 2', team: g.equipos[1].map(conjunto) },
  })
  b.sides.forEach((s) => s.pokemon.forEach((p, i) => (p.ec = i)))
  for (const [l, c] of g.sd.entradas) b.choose('p' + (l + 1), c)
  return b
}
const deIdent = (t) => {
  const m = /^p([12])[ab]?: P(\d)/.exec(t || '')
  return m ? [+m[1] - 1, +m[2]] : null
}

// ---- Registro: pasa el protocolo de Showdown a frases en español (las que entiende la interfaz) ----
function traducir(g, lineas) {
  const out = []
  const nombre = (t) => {
    const r = deIdent(t)
    return r ? g.equipos[r[0]][r[1]].nombre : String(t || '').replace(/^p\d[ab]?: /, '')
  }
  const ver = (t, k, v) => {
    const r = deIdent(t)
    if (!r) return
    const o = g.visto[r[0]][r[1]]
    if (k === 'movs') o.movs.includes(v) || o.movs.push(v)
    else o[k] = true
  }
  const desde = (partes, quien) => {
    const f = partes.find((p) => p.startsWith('[from]'))
    if (!f) return ''
    const of = partes.find((p) => p.startsWith('[of]'))
    const src = f.slice(7).trim()
    const duenio = of ? of.slice(5).trim() : quien
    if (/^ability:/.test(src)) ver(duenio, 'habilidad')
    if (/^item:/.test(src)) ver(duenio, 'objeto')
    return src
  }
  let golpe = {}
  let saltar = false
  for (const linea of lineas) {
    if (saltar) {
      saltar = false
      continue
    }
    const p = linea.split('|').slice(1)
    const [tipo, a, b, c] = p
    switch (tipo) {
      case 'split':
        saltar = true
        break
      case 'switch':
      case 'drag':
      case 'replace': {
        const r = deIdent(a)
        if (r) g.visto[r[0]][r[1]].campo = true
        out.push('Entra ' + nombre(a) + ' · lado ' + (r ? r[0] + 1 : 1))
        break
      }
      case 'move': {
        const m = ES.mov[id(b)] || b
        ver(a, 'movs', m)
        const f = desde(p, a)
        out.push(nombre(a) + ' usa ' + m + (f && !/lockedmove/.test(f) ? ' (' + nombreEfecto(f) + ')' : ''))
        break
      }
      case 'cant':
        if (b === 'flinch') out.push(nombre(a) + ' retrocede')
        else if (b === 'par') out.push(nombre(a) + ' no puede actuar')
        else if (b === 'slp') out.push(nombre(a) + ' sigue dormido')
        else if (b === 'frz') out.push(nombre(a) + ' está congelado')
        else if (b === 'recharge') out.push(nombre(a) + ' tiene que recargar')
        else out.push(nombre(a) + ' no puede usar el movimiento (' + nombreEfecto(c || b) + ')')
        break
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
        const f = desde(p, a)
        if (!f) {
          const x = golpe[a] || {}
          out.push(nombre(a) + ' recibe daño' + (x.crit ? ' crítico' : '') + (x.ef || ''))
          delete golpe[a]
        } else {
          const n = nombreEfecto(f)
          const motivo = { quemadura: 'la quemadura', veneno: 'el veneno', tóxico: 'el veneno', Recoil: 'el retroceso', recoil: 'el retroceso', sandstorm: 'la tormenta de arena', confusion: 'la confusión' }[n] || n
          out.push(nombre(a) + ' pierde PS por ' + motivo)
        }
        break
      }
      case '-heal':
        desde(p, a)
        out.push(nombre(a) + ' recupera PS')
        break
      case '-sethp':
        out.push(nombre(a) + ' reparte sus PS')
        break
      case 'faint':
        out.push(nombre(a) + ' cae')
        break
      case '-miss':
        out.push('Fallo frente a ' + nombre(b || a))
        break
      case '-immune':
        desde(p, a)
        out.push(nombre(a) + ' es inmune')
        break
      case '-fail':
        out.push(nombre(a) + ': el movimiento falla')
        break
      case '-notarget':
        out.push('No hay objetivo')
        break
      case '-nothing':
        out.push('No pasa nada')
        break
      case '-status':
        desde(p, a)
        out.push(nombre(a) + ' sufre ' + (ESTADO[b] || b))
        break
      case '-curestatus':
        out.push(nombre(a) + ' se cura de ' + (ESTADO[b] || b))
        break
      case '-cureteam':
        out.push('Se curan los problemas de estado del equipo')
        break
      case '-boost':
      case '-unboost': {
        desde(p, a)
        const n = Number(c)
        if (!n) break
        out.push(nombre(a) + (tipo === '-boost' ? ' sube ' : ' baja ') + (NOMBRE_STAT[b] || b) + (n > 1 ? ' mucho' : ''))
        break
      }
      case '-setboost':
        out.push(nombre(a) + ' sube ' + (NOMBRE_STAT[b] || b) + ' al máximo')
        break
      case '-clearallboost':
        out.push('Se anulan todos los cambios de estadísticas')
        break
      case '-clearboost':
      case '-clearnegativeboost':
        out.push('Se anulan los cambios de estadísticas de ' + nombre(a))
        break
      case '-copyboost':
      case '-swapboost':
      case '-invertboost':
        out.push('Cambian las estadísticas de ' + nombre(a))
        break
      case '-weather': {
        if (p.includes('[upkeep]')) break
        const k = CLIMA[id(a)]
        desde(p, p.find((x) => x.startsWith('[of]'))?.slice(5))
        out.push(k ? TEXTO_CLIMA[k] : 'El tiempo vuelve a la normalidad')
        break
      }
      case '-fieldstart': {
        const k = id(a.replace('move: ', ''))
        if (TERRENO[k]) out.push(TEXTO_TERRENO[TERRENO[k]])
        else if (k === 'trickroom') out.push('Se crea un Espacio Raro: los más lentos van primero')
        else out.push('Empieza ' + nombreEfecto(a))
        break
      }
      case '-fieldend': {
        const k = id(a.replace('move: ', ''))
        out.push(TERRENO[k] ? 'El campo vuelve a la normalidad' : k === 'trickroom' ? 'El Espacio Raro desaparece' : 'Se acaba ' + nombreEfecto(a))
        break
      }
      case '-sidestart': {
        const l = a.startsWith('p1') ? 1 : 2
        out.push(nombreEfecto(b) + ' se activa en el lado ' + l)
        break
      }
      case '-sideend': {
        const l = a.startsWith('p1') ? 1 : 2
        out.push('Se acaba ' + nombreEfecto(b) + ' del lado ' + l)
        break
      }
      case '-swapsideconditions':
        out.push('Se intercambian los efectos de cada lado')
        break
      case '-ability':
        ver(a, 'habilidad')
        out.push(nombre(a) + ' activa ' + (ES.hab[id(b)] || b))
        break
      case '-endability':
        out.push(nombre(a) + ' pierde su habilidad')
        break
      case '-item':
        ver(a, 'objeto')
        desde(p, a)
        out.push(nombre(a) + ' muestra ' + (ES.obj[id(b)] || b))
        break
      case '-enditem':
        ver(a, 'objeto')
        out.push(nombre(a) + ' activa ' + (ES.obj[id(b)] || b))
        break
      case '-mega':
        break
      case 'detailschange': {
        const especie = b.split(',')[0]
        const r = deIdent(a)
        if (/-Mega/.test(especie)) {
          if (r) g.lados[r[0]].usada = true
          out.push(nombre(a) + ' megaevoluciona en ' + (ES.esp[especie] || especie))
        } else out.push(nombre(a) + ' cambia a ' + (ES.esp[especie] || especie))
        break
      }
      case '-formechange': {
        const especie = b.split(',')[0]
        out.push(nombre(a) + ' cambia a ' + (ES.esp[especie] || especie))
        break
      }
      case '-transform':
        out.push(nombre(a) + ' se transforma en ' + nombre(b))
        break
      case '-start': {
        desde(p, a)
        const k = id(b.replace(/^(move|ability|item): /, ''))
        const t = {
          confusion: ' está confuso',
          taunt: ' cae en la Mofa',
          substitute: ' crea un sustituto',
          encore: ' tiene que repetir movimiento (Otra Vez)',
          disable: ' no puede usar un movimiento',
          leechseed: ' queda plantado',
          yawn: ' tiene sueño',
          perishsong: ' oye el Canto Mortal',
          typechange: ' cambia de tipo',
          attract: ' se enamora',
          torment: ' sufre Tormento',
          healblock: ' no puede curarse',
          focusenergy: ' se concentra',
          saltcure: ' queda en salazón',
          dynamax: ' crece',
        }[k]
        if (k.startsWith('perish')) out.push(nombre(a) + ': cuenta atrás ' + k.slice(-1))
        else if (k === 'typechange') out.push(nombre(a) + ' ahora es de tipo ' + String(c || '').split('/').map((x) => TIPO[x] || x).join('/'))
        else out.push(nombre(a) + (t || ' queda afectado por ' + nombreEfecto(b)))
        break
      }
      case '-end':
        if (!p.includes('[silent]')) out.push(nombre(a) + ' ya no está afectado por ' + nombreEfecto(b))
        break
      case '-singleturn':
      case '-activate': {
        const k = id((tipo === '-activate' ? b : b) || '').replace(/^(move|ability|item)/, '')
        if (['protect', 'detect', 'kingsshield', 'spikyshield', 'banefulbunker', 'silktrap', 'burningbulwark', 'obstruct', 'maxguard'].includes(k)) {
          if (tipo === '-activate') out.push(nombre(a) + ' se protege')
          break
        }
        if (/^ability:/.test(b || '')) ver(a, 'habilidad')
        if (/^item:/.test(b || '')) ver(a, 'objeto')
        if (['followme', 'ragepowder', 'spotlight'].includes(k)) out.push(nombre(a) + ' atrae la atención')
        else if (k === 'helpinghand') out.push(nombre(a) + ' ayuda a su compañero')
        else if (k === 'wideguard' || k === 'quickguard') out.push(nombre(a) + ' se protege')
        else if (k === 'confusion') out.push(nombre(a) + ' está confuso')
        else if (k === 'substitute') out.push('El sustituto de ' + nombre(a) + ' recibe el golpe')
        else if (k && tipo === '-activate') out.push(nombre(a) + ' activa ' + nombreEfecto(b))
        break
      }
      case '-hitcount':
        out.push('Golpea ' + b + ' veces')
        break
      case '-prepare':
        out.push(nombre(a) + ' se prepara para ' + (ES.mov[id(b)] || b))
        break
      case '-mustrecharge':
        out.push(nombre(a) + ' tendrá que recargar')
        break
      case '-message':
        out.push(a)
        break
      default:
        break
    }
  }
  return out
}

// ---- Retrato de la batalla: lo que hace falta para pintar la vista ----
function retrato(g, b) {
  g.turno = b.turn
  const w = id(b.field.weather)
  g.clima = CLIMA[w] ? { nombre: CLIMA[w], restan: b.field.weatherState.duration || '∞' } : null
  const t = id(b.field.terrain)
  g.terreno = TERRENO[t] ? { nombre: TERRENO[t], restan: b.field.terrainState.duration || '∞' } : null
  const tr = b.field.pseudoWeather.trickroom
  g.espacio = tr ? { restan: tr.duration } : null
  g.peticiones = b.sides.map((s) => s.activeRequest || null)
  b.sides.forEach((s, l) => {
    const lado = g.lados[l]
    const de = (i) => s.pokemon.find((p) => p.ec === i)
    lado.campo = s.active.map((p) => (p && !p.fainted && p.hp ? p.ec : null))
    if (b.requestState !== 'teampreview' && s.pokemon.length <= 4) lado.elegidos = s.pokemon.map((p) => p.ec)
    lado.cond = {}
    for (const [k, v] of Object.entries(s.sideConditions)) if (COND[k]) lado.cond[COND[k]] = v.duration || v.layers || 1
    lado.equipo = g.equipos[l].map((x, i) => {
      const p = de(i)
      const base = criaturas[x.nombre]
      if (!p)
        return { nombre: x.nombre, especie: x.nombre, especieId: base.id, tipos: base.tipos, movs: x.movs, objeto: x.objeto, habilidad: x.habilidad, ps: 0, max: 0, vida: 100, estado: '', mod: {} }
      const mod = {}
      for (const [k, v] of Object.entries(p.boosts)) if (v) mod[STAT[k]] = v
      return {
        nombre: x.nombre,
        especie: ES.esp[p.species.name] || p.species.name,
        especieId: p.species.name,
        tipos: p.getTypes(true).map((y) => TIPO[y] || y),
        movs: p.moveSlots.map((m) => ES.mov[m.id] || m.move),
        objeto: ES.obj[p.item] || '',
        objUsado: !p.item && !!x.objeto,
        habilidad: ES.hab[p.ability] || ES.hab[p.baseAbility] || x.habilidad,
        ps: p.hp,
        max: p.maxhp,
        vida: p.hp ? Math.max(1, Math.ceil((100 * p.hp) / p.maxhp)) : 0,
        estado: ESTADO[p.status] || '',
        mod,
        stats: [p.maxhp, ...['atk', 'def', 'spa', 'spd', 'spe'].map((k) => p.storedStats[k])],
        transformado: !!p.transformed,
        mega: !!p.species.isMega,
      }
    })
  })
}
function faltan(g, l) {
  const r = g.peticiones?.[l]
  if (g.fase !== 'relevo' || !r?.forceSwitch) return []
  // Si caen los dos y solo queda una reserva, solo se rellena un puesto.
  return r.forceSwitch.map((f, i) => (f ? i : -1)).filter((i) => i >= 0).slice(0, banco(g, l).length)
}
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
  g.log = ['Partida ' + g.partida + ' · Elige dos titulares y dos reservas']
  g.sd = { semilla: PRNG.generateSeed(), entradas: [] }
  g.visto = [0, 1].map(() => g.equipos[0].map(() => ({ movs: [] })))
  g.lados = [0, 1].map(() => ({ campo: [null, null], elegidos: null, usada: false, cond: {}, equipo: [] }))
  const b = batalla(g)
  retrato(g, b)
  g.lados.forEach((s) => (s.elegidos = null))
  g.fin = ahora + g.reglas.duracion * 1000
  abrir(g, 'seleccion', ahora)
}
function abrir(g, fase, ahora) {
  g.version++
  g.fase = fase
  g.limite = Math.min(g.fin, ahora + 1000 * (fase === 'seleccion' ? g.reglas.seleccion : g.reglas.turno))
  // Un lado que no tiene que decidir (espera mientras el otro hace un relevo) queda confirmado solo.
  g.pendientes = [0, 1].map((l) => {
    if (fase === 'seleccion') return null
    const r = g.peticiones[l]
    return !r || r.wait || (fase === 'relevo' && !faltan(g, l).length) ? 'espera' : null
  })
}

// Pasa una orden de la interfaz al texto de Showdown.
function aTexto(g, lado, orden) {
  if (g.fase === 'seleccion') {
    exigir(
      Array.isArray(orden) && orden.length === 4 && new Set(orden).size === 4 && orden.every((i) => Number.isInteger(i) && i >= 0 && i < 6),
      'Elige cuatro Pokémon distintos',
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
      exigir(Number.isInteger(a.cambio) && banco(g, lado).includes(a.cambio) && !usados.has(a.cambio), 'Reserva no válida o repetida')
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
      if (ob === 'rival' || ob === 'aliado') {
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
  const b = batalla(g)
  const ok = b.choose('p' + (lado + 1), texto)
  exigir(ok, 'Acción no válida: ' + (b.sides[lado].choice.error || '').replace(/^\[[^\]]*\] */, ''))
  return texto
}
function resultado(g, ganador, motivo, ahora, definitivo = false) {
  if (ganador !== null) g.marcador[ganador]++
  g.log.push(motivo + ' · ' + (ganador === null ? 'Empate' : 'Gana el lado ' + (ganador + 1)))
  g.pendientes = [null, null]
  g.version++
  if (!definitivo && g.partida < g.reglas.bo && Math.max(...g.marcador) < (g.reglas.bo + 1) / 2) {
    g.fase = 'entre'
    g.limite = ahora + 5000
  } else {
    g.fase = 'fin'
    const [a, b] = g.marcador
    g.ganador = definitivo ? ganador : a === b ? null : a > b ? 0 : 1
    g.motivo = motivo
    g.limite = null
  }
}
export function rendir(g, lado, ahora) {
  exigir(g.fase !== 'fin')
  resultado(g, 1 - lado, 'Rendición', ahora, true)
}
const vivos = (s) => (s.elegidos || [0, 1, 2, 3]).filter((i) => s.equipo[i].ps > 0 || !s.equipo[i].max)
export function reloj(g, ahora) {
  if (g.fase === 'fin' || ahora < g.limite) return false
  if (g.fase === 'entre') {
    comenzar(g, ahora)
    return true
  }
  let ganador = null
  if (g.fin <= g.limite) {
    const puntos = g.lados.map((s) => vivos(s).reduce((t, i) => t + 10 + (s.equipo[i].max ? s.equipo[i].ps / s.equipo[i].max : 1), 0))
    if (puntos[0] !== puntos[1]) ganador = puntos[0] > puntos[1] ? 0 : 1
  } else if (g.pendientes.some(Boolean)) ganador = g.pendientes[0] ? 0 : 1
  resultado(g, ganador, 'Tiempo agotado', ahora)
  return true
}
export function decidir(g, lado, version, orden, ahora) {
  exigir(
    [0, 1].includes(lado) && version === g.version && ahora < g.limite && ['seleccion', 'turno', 'relevo'].includes(g.fase),
    'La fase ya se cerró',
  )
  if (orden === null) {
    exigir(g.pendientes[lado] && g.pendientes[lado] !== 'espera', 'No hay decisión que cancelar')
    g.pendientes[lado] = null
    return
  }
  exigir(!g.pendientes[lado], 'Ya confirmaste')
  let texto
  try {
    texto = validarOrden(g, lado, orden)
  } catch (err) {
    // La máquina nunca se queda atascada: si su orden no vale, Showdown elige por ella.
    if (!orden?.ia) throw err
    texto = g.fase === 'seleccion' ? 'team 1, 2, 3, 4' : 'default'
  }
  g.pendientes[lado] = texto
  if (!g.pendientes.every(Boolean)) return
  const b = batalla(g)
  const antes = b.log.length
  const fase = g.fase,
    turno = b.turn
  for (const l of [0, 1]) {
    const c = g.pendientes[l]
    if (c === 'espera') continue
    g.sd.entradas.push([l, c])
    b.choose('p' + (l + 1), c)
  }
  g.log = fase === 'turno' ? ['Turno ' + turno] : []
  g.log.push(...traducir(g, b.log.slice(antes)))
  retrato(g, b)
  if (b.ended) {
    const ganador = b.winner === 'Lado 1' ? 0 : b.winner === 'Lado 2' ? 1 : null
    return resultado(g, ganador, 'Fin del combate', ahora)
  }
  abrir(g, b.requestState === 'switch' ? 'relevo' : 'turno', ahora)
}

// IA sencilla: el ataque que más daño hace contando tipos, megaevoluciona si puede y protege de vez en cuando.
export function ia(g, lado) {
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

// Lista explícita de campos públicos. Ni los IDs del banco ni las órdenes viajan al rival.
export function vista(g, yo = -1) {
  const { reglas, fase, limite, turno, partida, version, marcador, clima, terreno, espacio, log, ganador, motivo, fin } = g
  return {
    reglas,
    fase,
    limite,
    turno,
    partida,
    version,
    marcador,
    clima,
    terreno,
    espacio,
    log,
    ganador,
    motivo,
    fin,
    yo,
    confirmado: yo >= 0 && !!g.pendientes[yo],
    lados: g.lados.map((s, l) => {
      const propio = yo === l
      const r = propio ? g.peticiones?.[l] : null
      return {
        campo: s.campo,
        usada: s.usada,
        cond: s.cond,
        ...(propio ? { elegidos: s.elegidos || [], banco: banco(g, l), faltan: faltan(g, l), espera: g.pendientes[l] === 'espera' } : {}),
        equipo: s.equipo.map((x, i) => {
          const ots = propio || reglas.hoja === 'OTS',
            v = g.visto?.[l]?.[i] || x.visto || { movs: [] }
          const ficha = { nombre: x.nombre, especie: v.campo || propio ? x.especie : x.nombre, especieId: v.campo || propio ? x.especieId : criaturas[x.nombre].id, tipos: v.campo || propio ? x.tipos : criaturas[x.nombre].tipos }
          if (ots || v.movs?.length) ficha.movs = ots ? x.movs : v.movs
          if (ots || v.objeto) ficha.objeto = x.objeto
          if (ots || v.habilidad) ficha.habilidad = x.habilidad
          if (propio || v.campo)
            Object.assign(ficha, { altura: SD.species.get(ficha.especieId || criaturas[x.nombre].id).heightm, vida: x.vida, estado: x.estado, mod: x.mod, transformado: !!x.transformado, mega: !!x.mega })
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
