// El nivel Campeón. Piensa con el mismo cerebro que el panel de OBS (jugada.js) y calcula cada golpe con el motor de Showdown.
// Juega limpio: del rival solo usa lo que vería una persona (hoja abierta, lo que ha enseñado y el % de vida). Lo demás lo supone con los sets más usados.
import { readFileSync } from 'node:fs'
import { criaturas, habilidades, objetos, movimientos } from './catalogo.mjs'

const leer = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
export const Jugada = new Function(leer('./jugada.js') + ';return Jugada')()
const SETS = JSON.parse(leer('./sets.json'))
const id = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '')
const KE = ['hp', 'atk', 'def', 'spa', 'spd', 'spe']
const CLIMA = { sunnyday: 'Sun', desolateland: 'Sun', raindance: 'Rain', primordialsea: 'Rain', sandstorm: 'Sand', snowscape: 'Snow', snow: 'Snow' }
const ORDEN = { choice: 'move', priority: 0, move: { category: 'Physical', priority: 0, id: 'tackle', flags: {} } }

// Lo que se supone de un Pokémon rival: el set habitual que mejor cuadra con lo que ya se sabe.
function suponer(x, v, abierta) {
  const sabe = {
    m: (abierta ? x.movs : v.movs).map((m) => movimientos[m]?.id).filter(Boolean),
    i: abierta || v.objeto ? objetos[x.objeto]?.id || '' : null,
    a: abierta || v.habilidad ? habilidades[x.habilidad]?.id : null,
  }
  const c = criaturas[x.nombre]
  const nota = ([i, a, , , m, peso]) =>
    Math.log(peso + 1) + 3 * sabe.m.filter((k) => m.includes(k)).length + (sabe.i === i ? 3 : 0) + (sabe.a === a ? 1 : 0)
  const s = (SETS[c.id] || []).slice().sort((p, q) => nota(q) - nota(p))[0]
  const fisico = c.base[1] >= c.base[3],
    rapido = c.base[5] >= 85
  const base = s || [
    '',
    habilidades[c.habilidades[0]].id,
    rapido ? (fisico ? 'Jolly' : 'Timid') : fisico ? 'Adamant' : 'Modest',
    [rapido ? 2 : 32, fisico ? 32 : 0, rapido ? 0 : 2, fisico ? 0 : 32, 0, rapido ? 32 : 0],
    [],
  ]
  const movs = sabe.m.map((k) => ({ k, p: 1 }))
  if (!abierta) for (const k of base[4]) if (movs.length < 4 && !sabe.m.includes(k)) movs.push({ k, p: 0.7 })
  return { i: sabe.i ?? base[0], a: sabe.a ?? base[1], n: base[2], p: base[3], movs }
}

// Lo que cambia al dar un golpe de prueba y hay que dejar como estaba.
const CAMPOS = [
  'hp', 'status', 'statusState', 'item', 'itemState', 'lastItem', 'ability', 'abilityState', 'species', 'types', 'addedType', 'fainted', 'faintQueued', 'switchFlag',
  'forceSwitchFlag', 'isActive', 'position', 'moveThisTurn', 'moveThisTurnResult', 'lastMove', 'lastMoveUsed', 'usedItemThisTurn', 'hurtThisTurn', 'timesAttacked',
  'activeMoveActions', 'statsLoweredThisTurn', 'statsRaisedThisTurn', 'transformed', 'ateBerry', 'volatiles', 'boosts', 'storedStats', 'attackedBy',
]
const COPIA = ['volatiles', 'boosts', 'storedStats', 'attackedBy', 'abilityState', 'itemState', 'statusState'].map((c) => CAMPOS.indexOf(c))
const copia = (v) => (Array.isArray(v) ? [...v] : v && typeof v === 'object' ? { ...v } : v)

// Deja a un Pokémon rival solo con lo que ha visto el jugador. Todo lo demás (objeto, habilidad, naturaleza, puntos, PS exactos)
// se cambia por lo que se supone de él, así que nada de lo que venga después puede usar un dato oculto.
function olvidar(b, p, equipo, visto, abierta) {
  // Con Ilusión se ve, y se calcula, el disfraz: también su especie de base, que decide si puede megaevolucionar.
  const disfraz = p.illusion,
    n = disfraz ? disfraz.ec : p.ec,
    z = suponer(equipo[n], visto[n], abierta),
    sabeObjeto = !disfraz && (abierta || visto[n].objeto),
    sabeHabilidad = !disfraz && (abierta || visto[n].habilidad || p.transformed || p.species.isMega),
    vida = Math.ceil((100 * p.hp) / p.maxhp) / 100
  if (disfraz) {
    p.baseSpecies = disfraz.baseSpecies
    p.setSpecies(disfraz.species)
    p.illusion = null
  }
  p.set = { ...p.set, nature: z.n, evs: Object.fromEntries(KE.map((k, i) => [k, z.p[i]])) }
  p.maxhp = p.baseMaxhp = b.spreadModify(p.baseSpecies.baseStats, p.set).hp
  p.hp = p.hp > 0 ? Math.max(1, Math.round(vida * p.maxhp)) : 0
  // Un transformado tiene las estadísticas del que copia, que ya se conocen.
  if (!p.transformed) {
    const st = b.spreadModify(p.species.baseStats, p.set)
    for (const k of KE.slice(1)) p.storedStats[k] = p.baseStoredStats[k] = st[k]
  }
  if (!sabeObjeto) {
    p.item = z.i
    p.itemState = { id: z.i, target: p }
    delete p.volatiles.choicelock // estar atado a un movimiento delata el objeto Elegido
  }
  if (!sabeHabilidad) {
    p.ability = z.a
    p.abilityState = { id: z.a, target: p }
    delete p.volatiles.unburden // Liviandad no avisa cuando se activa
  }
  return z
}

// Prepara lo que Jugada necesita. b es una batalla rehecha solo para pensar: se puede estropear.
export function contexto(g, b, lado) {
  const abierta = g.reglas.hoja === 'OTS',
    previa = g.fase === 'seleccion'
  const S = [b.sides[lado], b.sides[1 - lado]],
    f = b.field,
    P = {},
    M = {},
    sabidos = {}
  b.add = () => {}
  b.faintMessages = b.resolveFaints = () => false
  b.random = (m, n) => (n === undefined ? (m ? m - 1 : 0.99) : n - 1)
  b.randomChance = (n, d) => n >= d
  b.sample = (l) => l[l.length >> 1]
  b.randomizer = (x) => x
  b.queue.willMove = (p) => ({ ...ORDEN, pokemon: p })
  b.queue.willSwitch = () => null
  const mov = (k) => {
    if (M[k]) return M[k]
    const m = b.dex.moves.get(k)
    return (M[k] = {
      c: { Physical: 'P', Special: 'S', Status: '-' }[m.category],
      t: m.type,
      r: m.priority,
      q: m.accuracy === true ? 100 : m.accuracy,
      amplio: ['allAdjacentFoes', 'allAdjacent'].includes(m.target),
    })
  }
  S.forEach((s, n) => {
    const l = n ? 1 - lado : lado
    for (const p of s.pokemon) {
      const v = g.visto[l][p.ec],
        w = n * 10 + p.ec
      if (n) {
        // Quien no ha salido no se sabe si está entre los cuatro.
        if (!previa && !v.campo && !p.isActive) continue
        sabidos[w] = olvidar(b, p, g.equipos[l], g.visto[l], abierta)
      }
      if (!p.fainted && p.hp) P[w] = p
    }
  })
  // En cuanto se pueda se megaevoluciona: se piensa con la forma, el tipo y el clima de después.
  const megas = S.map((s, n) => {
    if (!previa && g.lados[n ? 1 - lado : lado].usada) return []
    return (previa ? s.pokemon : s.active)
      .filter((p) => p && !p.fainted && p.hp && !p.species.isMega)
      .map((p) => [p, b.actions.canMegaEvo(p)])
      .filter((x) => x[1])
  })
  function evoluciona([p, m]) {
    p.setSpecies(b.dex.species.get(m))
    p.ability = id(p.species.abilities[0])
    p.abilityState = { id: p.ability, target: p }
    const w = { drought: 'sunnyday', drizzle: 'raindance', sandstream: 'sandstorm', snowwarning: 'snowscape' }[p.ability]
    if (w && !previa) {
      f.weather = w
      f.weatherState = { id: w, duration: 5 }
    }
  }
  if (previa) megas.flat().forEach(evoluciona)
  else if (megas[1][0]) evoluciona(megas[1][0])

  function ficha(w) {
    const p = P[w],
      n = w > 9 ? 1 : 0,
      puesto = S[n].active.indexOf(p),
      pide = !n && g.fase === 'turno' && puesto >= 0 ? S[0].activeRequest?.active?.[puesto] : null,
      vol = p.volatiles
    let movs = n ? sabidos[w].movs : p.moveSlots.filter((m) => m.pp > 0).map((m) => ({ k: m.id, p: 1 }))
    if (pide) movs = pide.moves.filter((m) => !m.disabled && !['recharge', 'struggle'].includes(m.id)).map((m) => ({ k: m.id, p: 1 }))
    else if (p.transformed) movs = p.moveSlots.map((m) => ({ k: m.id, p: 1 }))
    if (vol.mustrecharge) movs = []
    if (vol.taunt) movs = movs.filter((m) => mov(m.k).c !== '-')
    if (n && vol.disable) movs = movs.filter((m) => m.k !== vol.disable.move)
    movs.forEach((m) => mov(m.k))
    const pega = movs.reduce((s, m) => s + (M[m.k].c === 'P' ? 1 : M[m.k].c === 'S' ? -1 : 0), 0)
    const seguidas = vol.stall?.counter || 1
    return {
      id: w,
      n,
      ps: Math.max(1, (100 * p.hp) / p.maxhp),
      st: p.status,
      tipos: p.getTypes(true),
      h: p.ability,
      i: p.item,
      suelo: !!p.isGrounded(),
      fis: pega ? pega > 0 : p.storedStats.atk >= p.storedStats.spa,
      bo: [0, ...KE.slice(1).map((k) => p.boosts[k])],
      movs,
      nuevo: puesto < 0 || !p.activeMoveActions,
      ult: p.moveLastTurnResult !== undefined ? p.lastMove?.id : '',
      pro: seguidas >= 9 ? 2 : seguidas >= 3 ? 1 : 0,
      fijo: pide ? '' : vol.choicelock?.move || vol.encore?.move || vol.twoturnmove?.move || vol.lockedmove?.move || '',
      cargado: vol.twoturnmove ? 1 : 0,
      atrapado: !!(pide?.trapped || pide?.maybeTrapped),
    }
  }

  // ---- Un golpe de verdad, dado por el motor. Después todo vuelve a su sitio ----
  const todos = S.flatMap((s) => s.pokemon)
  const guarda = (p) => CAMPOS.map((c, j) => (COPIA.includes(j) ? copia(p[c]) : p[c]))
  function foto() {
    const ps = todos.map(guarda),
      act = S.map((s) => [...s.active]),
      lados = S.map((s) => ({ ...s.sideConditions })),
      campo = [f.weather, copia(f.weatherState), f.terrain, copia(f.terrainState), { ...f.pseudoWeather }]
    return () => {
      todos.forEach((p, i) => CAMPOS.forEach((c, j) => (p[c] = COPIA.includes(j) ? copia(ps[i][j]) : ps[i][j])))
      S.forEach((s, n) => {
        s.active.splice(0, s.active.length, ...act[n])
        s.sideConditions = { ...lados[n] }
      })
      f.weather = campo[0]
      f.weatherState = copia(campo[1])
      f.terrain = campo[2]
      f.terrainState = copia(campo[3])
      f.pseudoWeather = { ...campo[4] }
      b.faintQueue = []
      b.log.length = 0
      // Un golpe que se corta a medias deja abierto el evento que lo estaba resolviendo
      b.eventDepth = 0
      b.activeMove = b.activePokemon = b.activeTarget = null
    }
  }
  // En la selección aún no hay nadie en el campo: se ponen dos de cada para poder probar golpes.
  if (previa)
    for (const s of S)
      [0, 1].forEach((k) => {
        s.active[k] = s.pokemon[k]
        s.pokemon[k].isActive = true
        s.pokemon[k].position = k
      })
  let vuelve = foto(),
    memo = new Map(),
    veloz = {}
  function ponEnCampo(p, menos) {
    const s = p.side
    if (s.active.includes(p)) return
    let k = s.active.findIndex((q) => !q || q.fainted || !q.hp)
    if (k < 0) k = s.active[0] === menos ? 1 : 0
    if (s.active[k]) s.active[k].isActive = false
    s.active[k] = p
    p.position = k
    p.isActive = true
  }
  const SUELTOS = ['fakeout', 'firstimpression', 'lastresort', 'focuspunch', 'suckerpunch', 'thunderclap', 'upperhand', 'belch']
  function golpe(a, t, k, hh) {
    if (a === t) return null
    const clave = a + '|' + t + '|' + k + (hh ? '+' : '')
    if (memo.has(clave)) return memo.get(clave)
    const A = P[a],
      B = P[t]
    let suma = 0,
      golpes = 0,
      sal = null
    const saca = b.actions.getDamage,
      ps = B.hp
    try {
      ponEnCampo(A, B)
      ponEnCampo(B, A)
      if (hh) A.volatiles.helpinghand = { id: 'helpinghand', target: A, multiplier: 1.5 }
      delete A.volatiles.twoturnmove
      const m = b.dex.getActiveMove(k)
      m.accuracy = true
      m.hit = 0
      if (Array.isArray(m.multihit)) m.multihit = A.ability === 'skilllink' ? 5 : A.item === 'loadeddice' ? 4 : 3
      delete m.onTryMove
      if (SUELTOS.includes(k)) {
        delete m.onTry
        delete m.onTryHit
        delete m.beforeMoveCallback
      }
      if (k === 'electroshot' || k === 'meteorbeam') A.boosts.spa = Math.min(6, A.boosts.spa + 1)
      b.actions.getDamage = function (s, z, mv, q) {
        const d = saca.call(b.actions, s, z, mv, q)
        if (z === B && typeof d === 'number') {
          suma += d
          golpes++
        }
        return d
      }
      for (const p of todos) p.damage = (d) => ((p.hp = Math.max(1, p.hp - d)), d)
      b.actions.useMove(m, A, { target: B })
    } catch {
      // Algunos efectos de después del golpe necesitan cosas que aquí no hay. El daño ya está contado.
    }
    if (suma > 0) {
      const pct = (100 * B.maxhp) / A.maxhp,
        dr = b.dex.moves.get(k)
      sal = {
        r: Array.from({ length: 16 }, (_, i) => (100 * Math.floor((suma * (85 + i)) / 100)) / B.maxhp),
        ps: B.maxhp,
        rc: dr.recoil && !['rockhead', 'magicguard'].includes(A.ability) ? (pct * dr.recoil[0]) / dr.recoil[1] : 0,
        cu: dr.drain ? (pct * dr.drain[0]) / dr.drain[1] : 0,
      }
    }
    b.actions.getDamage = saca
    for (const p of todos) delete p.damage
    vuelve()
    if (sal) {
      sal.ag = ps >= B.maxhp && golpes < 2 && (B.item === 'focussash' || B.ability === 'sturdy') ? 1 : 0
      sal.fijo = A.item === 'lifeorb' && !['magicguard', 'sheerforce'].includes(A.ability) ? 10 : 0
    }
    memo.set(clave, sal)
    return sal
  }
  // Velocidad de ahora, sin contar Viento Afín: ese lo pone quien pregunta.
  function rapidez(w) {
    if (veloz[w]) return veloz[w]
    const p = P[w]
    ponEnCampo(p)
    const v = p.getStat('spe', false, false) / (p.side.sideConditions.tailwind ? 2 : 1)
    vuelve()
    return (veloz[w] = Math.max(1, v))
  }
  const raro = !!f.pseudoWeather.trickroom
  function antes(a, c, v0, v1) {
    const x = rapidez(a) * ((a > 9 ? v1 : v0) ? 2 : 1),
      y = rapidez(c) * ((c > 9 ? v1 : v0) ? 2 : 1)
    // Los puntos del rival no se saben: si van parejos, puede ser cualquiera de los dos.
    const p = a > 9 === c > 9 ? (x === y ? 0.5 : x > y ? 1 : 0) : Math.max(0, Math.min(1, 0.5 + (x / y - 1) * 4.5))
    return raro ? 1 - p : p
  }
  const enCampo = (n) =>
    S[n].active.filter((p) => p && P[n * 10 + p.ec] === p && !p.volatiles.commanding).map((p) => n * 10 + p.ec)
  function arma(lados = [enCampo(0), enCampo(1)]) {
    const u = {}
    // De los rivales, solo los que están delante: los del banquillo no cuentan para este turno
    for (const w in P) if (w < 10 || !lados[1].length || lados[1].includes(+w)) u[w] = ficha(+w)
    return {
      M,
      lados,
      u,
      golpe,
      antes,
      raro,
      reserva: Object.keys(P).map(Number).filter((w) => w < 10 && !lados[0].includes(w)),
      quedan: S.map((s, n) => (n ? 4 - s.pokemon.filter((p) => p.fainted).length : s.pokemon.filter((p) => !p.fainted && p.hp).length)),
      campo: { w: CLIMA[f.weather], t: f.terrain ? f.terrain.replace('terrain', '').replace(/^./, (c) => c.toUpperCase()) : undefined },
      queda: raro ? Math.max(0, (f.pseudoWeather.trickroom.duration || 1) - 1) : 0,
      viento: S.map((s) => !!s.sideConditions.tailwind),
      pan: S.map((s) => ({ r: s.sideConditions.reflect && 1, l: s.sideConditions.lightscreen && 1, v: s.sideConditions.auroraveil && 1 })),
      amplio: (k) => mov(k).amplio,
    }
  }
  // Prueba con una mega mía ya puesta y después la quita.
  function conMega(m, piensa) {
    const deja = vuelve,
      m0 = memo
    evoluciona(m)
    vuelve = foto()
    memo = new Map()
    veloz = {}
    try {
      return piensa()
    } finally {
      deja()
      vuelve = deja
      memo = m0
      veloz = {}
    }
  }
  // De la más rápida a la más lenta posible, porque los puntos y la naturaleza del rival no se saben.
  function margen(w) {
    const p = P[w],
      v = rapidez(w) * (p.side.sideConditions.tailwind ? 2 : 1)
    if (w < 10) return [v, v]
    const base = p.species.baseStats.spe,
      k = v / p.storedStats.spe
    return [Math.floor((base + 20) * 0.9) * k, Math.floor((base + 52) * 1.1) * k]
  }
  return { arma, megas: megas[0], golpe, rapidez, margen, conMega, raro, P }
}

const APOYO = {
  fakeout: 0.05, tailwind: 0.08, trickroom: 0.05, followme: 0.06, ragepowder: 0.06, helpinghand: 0.02, spore: 0.07, willowisp: 0.02,
  snarl: 0.02, icywind: 0.04, electroweb: 0.04, partingshot: 0.03,
}
function elige4(X) {
  const C = X.arma([[], []]),
    n = [0, 1, 2, 3, 4, 5]
  const saca = (a, t) =>
    Math.max(
      0,
      ...C.u[a].movs.map(({ k, p }) => {
        const x = C.M[k].c !== '-' && k !== 'fakeout' && X.golpe(a, t, k)
        return x ? ((x.r[7] * C.M[k].q) / 100) * p : 0
      }),
    )
  const V = n.map((i) =>
    n.map((j) => {
      const da = saca(i, 10 + j),
        re = saca(10 + j, i),
        va = X.rapidez(i) > X.rapidez(10 + j)
      return Math.min(1.1, da / 100) - Math.min(1.1, re / 100) + (va ? 0.15 : -0.15) * (da > 45 || re > 45 ? 1 : 0.4)
    }),
  )
  const e = Jugada.cuatro(
    V,
    n.map((i) => C.u[i].movs.reduce((t, m) => t + (APOYO[m.k] || 0), 0) + (C.u[i].h === 'intimidate' ? 0.06 : 0)),
  )
  return [...e.salen, ...e.detras]
}

// Lo que se enseña al jugador en los combates contra la IA: cuánto quita cada ataque suyo a cada rival y quién va antes.
// Del rival se usa lo mismo que sabe el jugador; lo demás se estima con el set más usado.
export function previsiones(g, lado, b) {
  const X = contexto(g, b, lado),
    s = b.sides[lado],
    rivales = b.sides[1 - lado].active,
    pide = s.activeRequest?.active || []
  const danos = () =>
    s.active.map((p, i) =>
      !pide[i] || !X.P[p?.ec]
        ? null
        : pide[i].moves.map((m) =>
            rivales.map((q) => {
              const w = q ? 10 + q.ec : -1,
                x = X.P[w] && b.dex.moves.get(m.id).category !== 'Status' ? X.golpe(p.ec, w, m.id) : null
              if (!x) return null
              const vida = (100 * q.hp) / q.maxhp,
                caen = x.r.filter((d) => d >= vida - 0.01).length
              // k: 2 lo debilita, 1 puede, 0 no. Banda Aguante y Robustez salvan de un golpe con la vida llena.
              return { a: Math.floor(x.r[0]), z: Math.ceil(x.r[15]), k: x.ag ? 0 : caen === 16 ? 2 : caen ? 1 : 0 }
            }),
          ),
    )
  const dano = danos()
  const mega = X.megas.length ? s.active.map((p) => { const m = X.megas.find((x) => x[0] === p); return m ? X.conMega(m, danos)[s.active.indexOf(p)] : null }) : null
  const l = [s.active, rivales].flatMap((a, n) =>
    a.flatMap((p, k) => (p && X.P[n * 10 + p.ec] === p && !p.volatiles.commanding ? [{ l: n ? 1 - lado : lado, p: k, m: X.margen(n * 10 + p.ec) }] : [])),
  )
  l.sort((a, c) => (c.m[0] + c.m[1] - a.m[0] - a.m[1]) * (X.raro ? -1 : 1))
  const orden = l.map((x, i) => {
    const y = l[i + 1]
    return { l: x.l, p: x.p, seguro: !y || (X.raro ? x.m[1] < y.m[0] : x.m[0] > y.m[1]) }
  })
  return { dano, mega, orden }
}

// La orden de la máquina para la fase actual. tope: milisegundos para pensar, por si el servidor va lento.
export function campeon(g, lado, b, tope = 1500) {
  const X = contexto(g, b, lado),
    s = b.sides[lado]
  if (g.fase === 'seleccion') return elige4(X)
  if (g.fase === 'relevo') {
    const pide = s.activeRequest.forceSwitch,
      C0 = X.arma(),
      quedan = s.active.filter((p, i) => !pide[i] && p && !p.fainted && p.hp).map((p) => p.ec),
      libres = C0.reserva.filter((w) => !s.active.some((p) => p?.ec === w)),
      dos = Math.min(libres.length, pide.filter(Boolean).length) > 1
    const grupos = dos ? libres.flatMap((x, i) => libres.slice(i + 1).map((y) => [x, y])) : libres.map((x) => [x])
    let mejor = null
    for (const q of grupos) {
      const j = grupos.length > 1 && C0.lados[1].length ? Jugada.mejor(X.arma([[...quedan, ...q], C0.lados[1]]), '', tope / grupos.length) : null
      if (!mejor || (j && j.v > mejor.v)) mejor = { q, v: j?.v ?? 0 }
    }
    const l = [...(mejor?.q || [])]
    return pide.map((x) => (x && l.length ? { cambio: l.shift() } : null))
  }
  const pide = s.activeRequest.active,
    rivales = b.sides[1 - lado].active,
    pruebas = X.megas.length ? X.megas : [null]
  let mejor = null
  for (const m of pruebas) {
    const piensa = () => Jugada.mejor(X.arma(), '', tope / pruebas.length)
    const j = m ? X.conMega(m, piensa) : piensa()
    if (j && (!mejor || j.v > mejor.j.v)) mejor = { j, m }
  }
  return s.active.map((p, i) => {
    if (!p || p.fainted || !p.hp || !pide?.[i] || p.volatiles.commanding) return null
    const a = mejor?.j.j.find((x) => x.u === p.ec)
    if (a?.q === 'c') return { cambio: a.r }
    const mov = Math.max(0, pide[i].moves.findIndex((m) => (a?.k ? m.id === a.k : !m.disabled)))
    const t = a?.ts?.length ? rivales.findIndex((q) => q && 10 + q.ec === a.ts[0]) : -1
    // Sin objetivo (Refuerzo, por ejemplo) lo pone el motor
    return { mov, obj: t < 0 ? undefined : t, mega: mejor?.m?.[0] === p }
  })
}
