import { azar, criaturas, movimientos, exigir, estadisticas, eficacia } from './catalogo.mjs'

const vivos = (s) => s.elegidos.filter((i) => s.equipo[i].ps > 0)
const banco = (s) => vivos(s).filter((i) => !s.campo.includes(i))
const activos = (s) => s.campo.map((i) => s.equipo[i]).filter((x) => x?.ps)
const tipo = (x) => (x.transformado ? x.forma : criaturas[x.nombre].tipo)
const factor = (n) => (n < 0 ? 2 / (2 - n) : (2 + n) / 2)
const nivel = (x, k, d) => {
  x.mod[k] = Math.max(-6, Math.min(6, (x.mod[k] || 0) + d))
}
const curar = (x, p) => {
  x.ps = Math.min(x.stats[0], x.ps + Math.floor(x.stats[0] * p))
}
function revelar(g, x, k) {
  if (!x.visto[k]) g.log.push(x.nombre + ' activa ' + x[k])
  x.visto[k] = true
}
function unidad(x) {
  const stats = estadisticas(x)
  return { ...x, stats, ps: stats[0], mod: {}, estado: '', visto: { movs: [] }, racha: 0 }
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
  g.lados = g.equipos.map((eq) => ({
    equipo: eq.map(unidad),
    campo: [null, null],
    elegidos: [],
    usada: false,
  }))
  g.clima = g.terreno = null
  g.fin = ahora + g.reglas.duracion * 1000
  abrir(g, 'seleccion', ahora)
}
function faltan(s) {
  return s.campo
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i >= 0)
    .slice(0, banco(s).length)
}
function abrir(g, fase, ahora) {
  g.version++
  g.fase = fase
  g.limite = Math.min(g.fin, ahora + 1000 * (fase === 'seleccion' ? g.reglas.seleccion : g.reglas.turno))
  g.pendientes = g.lados.map((s) => (fase === 'relevo' && !faltan(s).length ? [null, null] : null))
}
function entradas(g, lista) {
  for (const [lado, x] of lista) {
    g.log.push('Entra ' + x.nombre + ' · lado ' + (lado + 1))
    if (x.habilidad === 'Aliento') {
      revelar(g, x, 'habilidad')
      for (const rival of activos(g.lados[1 - lado])) nivel(rival, 1, -1)
    }
  }
}
function colocar(g, lado, puesto, indice, lista) {
  const s = g.lados[lado],
    previo = s.equipo[s.campo[puesto]]
  if (previo) {
    previo.mod = {}
    previo.racha = 0
    if (previo.habilidad === 'Remanso') {
      revelar(g, previo, 'habilidad')
      curar(previo, 0.25)
    }
  }
  s.campo[puesto] = indice
  s.equipo[indice].visto.campo = true
  lista.push([lado, s.equipo[indice]])
}

export function validarOrden(g, lado, orden) {
  const s = g.lados[lado]
  if (g.fase === 'seleccion') {
    exigir(
      Array.isArray(orden) &&
        orden.length === 4 &&
        new Set(orden).size === 4 &&
        orden.every((i) => Number.isInteger(i) && i >= 0 && i < 6),
      'Elige cuatro criaturas distintas',
    )
    return orden
  }
  exigir(Array.isArray(orden) && orden.length === 2, 'Completa las dos acciones')
  let forma = false
  const cambios = new Set()
  return orden.map((a, i) => {
    const x = s.equipo[s.campo[i]]
    if (g.fase === 'relevo' ? !faltan(s).includes(i) : !x) {
      exigir(a === null, 'Ese puesto no actúa')
      return null
    }
    exigir(a && typeof a === 'object', 'Falta una acción')
    if (a.cambio !== undefined) {
      exigir(
        banco(s).includes(a.cambio) && !cambios.has(a.cambio) && !a.forma && a.mov === undefined,
        'Reserva no válida o repetida',
      )
      cambios.add(a.cambio)
      return { cambio: a.cambio }
    }
    exigir(g.fase === 'turno' && Number.isInteger(a.mov) && a.mov >= 0 && a.mov < 4, 'Movimiento no válido')
    const m = movimientos[x.movs[a.mov]]
    if (a.forma) {
      exigir(
        a.forma === true && g.reglas.transformacion && !s.usada && !forma,
        'Transformación no disponible',
      )
      forma = true
    }
    const objetivo = m.objetivo === 'rival' || m.objetivo === 'aliado'
    if (objetivo) {
      const destino = g.lados[m.objetivo === 'rival' ? 1 - lado : lado]
      exigir([0, 1].includes(a.obj) && destino.campo[a.obj] !== null, 'Objetivo no disponible')
    }
    return { mov: a.mov, obj: objetivo ? a.obj : null, forma: !!a.forma }
  })
}
function velocidad(g, x) {
  let v = x.stats[5] * factor(x.mod[5] || 0) * (x.estado === 'parálisis' ? 0.5 : 1)
  if (x.objeto === 'Vela') {
    revelar(g, x, 'objeto')
    v *= 1.15
  }
  if (
    (x.habilidad === 'Estío' && g.clima?.nombre === 'sol') ||
    (x.habilidad === 'Aguacero' && g.clima?.nombre === 'lluvia')
  ) {
    revelar(g, x, 'habilidad')
    v *= 2
  }
  return v
}
function golpear(g, x, y, m, rng) {
  if (y.bloqueo) {
    g.log.push(y.nombre + ' se protege')
    return
  }
  const ef = m.tipo ? eficacia(m.tipo, tipo(y)) : 1
  if (!ef) {
    g.log.push(y.nombre + ' es inmune')
    return
  }
  let acierto = ((m.precision / 100) * factor(x.mod.puntería || 0)) / factor(y.mod.evasión || 0)
  if (x.objeto === 'Lente' && acierto < 1) {
    revelar(g, x, 'objeto')
    acierto *= 1.2
  }
  if (rng() >= acierto) {
    g.log.push('Fallo frente a ' + y.nombre)
    return
  }
  if (!m.potencia) {
    if (m.efecto === 'precisión') nivel(y, 'puntería', -1)
    else if (!y.estado) {
      y.estado = m.efecto
      g.log.push(y.nombre + ' sufre ' + y.estado)
    }
    return
  }
  const fis = m.clase === 'físico',
    k = fis ? 1 : 3,
    crit = rng() < 1 / 16
  const atk = x.stats[k] * factor(x.mod[k] || 0),
    def = y.stats[k + 1] * factor(y.mod[k + 1] || 0)
  let mult = ef * (crit ? 1.5 : 1) * (0.85 + 0.15 * rng()) * (m.objetivo === 'ambos' ? 0.8 : 1)
  if (tipo(x) === m.tipo) mult *= x.transformado ? 1.8 : 1.5
  if (fis && x.estado === 'quemadura') mult *= 0.5
  if (g.clima && ['Marea', 'Brasa'].includes(m.tipo))
    mult *= (g.clima.nombre === 'sol') === (m.tipo === 'Brasa') ? 1.5 : 0.5
  if (g.terreno?.nombre === 'carga' && m.tipo === 'Rayo') mult *= 1.3
  if (x.objeto === (fis ? 'Ascua' : 'Prisma')) {
    revelar(g, x, 'objeto')
    mult *= 1.2
  }
  if (
    (x.habilidad === 'Impulso' && x.ps * 3 <= x.stats[0]) ||
    (x.habilidad === 'Cosecha' && g.terreno?.nombre === 'pradera') ||
    (x.habilidad === 'Dinamo' && g.terreno?.nombre === 'carga')
  ) {
    revelar(g, x, 'habilidad')
    mult *= 1.3
  }
  if (y.objeto === 'Coraza' && !y.gastado) {
    revelar(g, y, 'objeto')
    y.gastado = true
    mult *= 0.5
  }
  let daño = Math.max(1, Math.floor(((22 * m.potencia * atk) / def / 50 + 2) * mult))
  if (y.habilidad === 'Reflejo' && y.ps === y.stats[0] && daño >= y.ps) {
    revelar(g, y, 'habilidad')
    daño = y.ps - 1
  }
  y.ps = Math.max(0, y.ps - daño)
  g.log.push(
    y.nombre +
      ' recibe daño' +
      (crit ? ' crítico' : '') +
      (ef > 1 ? ' muy eficaz' : ef < 1 ? ' poco eficaz' : ''),
  )
  if (y.objeto === 'Néctar' && !y.gastado && y.ps && y.ps * 2 <= y.stats[0]) {
    revelar(g, y, 'objeto')
    y.gastado = true
    curar(y, 0.25)
  }
}
function actuar(g, { x, lado, a, m }, rng) {
  if (!x.ps) return
  if (x.estado === 'parálisis' && rng() < 0.25) {
    g.log.push(x.nombre + ' no puede actuar')
    x.racha = 0
    return
  }
  const nombre = x.movs[a.mov]
  if (!x.visto.movs.includes(nombre)) x.visto.movs.push(nombre)
  g.log.push(x.nombre + ' usa ' + nombre)
  if (m.efecto !== 'bloqueo') x.racha = 0
  const rival = g.lados[1 - lado]
  switch (m.efecto) {
    case 'bloqueo':
      x.bloqueo = rng() < 1 / 3 ** x.racha++
      if (!x.bloqueo) g.log.push('Amparo falla')
      break
    case 'cura': {
      const s = g.lados[lado],
        y = s.equipo[s.campo[a.obj]]
      if (y?.ps) curar(y, 1 / 3)
      break
    }
    case 'ataques':
      nivel(x, 1, 1)
      nivel(x, 3, 1)
      break
    case 'evasión':
      nivel(x, 'evasión', 1)
      break
    case 'sol':
    case 'lluvia':
      g.clima = { nombre: m.efecto, restan: 5 }
      break
    case 'carga':
    case 'pradera':
      g.terreno = { nombre: m.efecto, restan: 5 }
      break
    default: {
      const lista = activos(rival)
      if (m.objetivo === 'ambos') lista.forEach((y) => golpear(g, x, y, m, rng))
      else if (lista.length) {
        const y = rival.equipo[rival.campo[a.obj]]
        golpear(g, x, y?.ps ? y : lista[0], m, rng)
      }
    }
  }
}
function resolver(g, rng) {
  const acciones = [],
    lista = []
  g.log.push('Turno ' + g.turno)
  g.pendientes.forEach((orden, lado) =>
    orden.forEach((a, i) => {
      if (!a) return
      if (a.cambio !== undefined) return colocar(g, lado, i, a.cambio, lista)
      const s = g.lados[lado],
        x = s.equipo[s.campo[i]]
      if (a.forma) {
        x.transformado = s.usada = true
        g.log.push(x.nombre + ' adopta ' + x.forma)
      }
      acciones.push({ x, lado, a, m: movimientos[x.movs[a.mov]] })
    }),
  )
  entradas(g, lista)
  for (const ac of acciones) {
    ac.vel = velocidad(g, ac.x)
    ac.sorteo = rng()
  }
  acciones.sort((a, b) => b.m.prioridad - a.m.prioridad || b.vel - a.vel || a.sorteo - b.sorteo)
  acciones.forEach((ac) => actuar(g, ac, rng))
  for (const s of g.lados)
    s.campo.forEach((n, i) => {
      if (n === null) return
      const x = s.equipo[n]
      x.bloqueo = false
      if (x.ps && ['veneno', 'quemadura'].includes(x.estado))
        x.ps = Math.max(0, x.ps - Math.floor(x.stats[0] / (x.estado === 'veneno' ? 8 : 16)))
      if (!x.ps) {
        s.campo[i] = null
        g.log.push(x.nombre + ' cae')
        return
      }
      if (x.objeto === 'Raíz' && x.ps < x.stats[0]) {
        revelar(g, x, 'objeto')
        curar(x, 1 / 16)
      }
      if (g.terreno?.nombre === 'pradera') curar(x, 1 / 16)
    })
  for (const k of ['clima', 'terreno']) if (g[k] && !--g[k].restan) g[k] = null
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
export function reloj(g, ahora) {
  if (g.fase === 'fin' || ahora < g.limite) return false
  if (g.fase === 'entre') {
    comenzar(g, ahora)
    return true
  }
  let ganador = null
  if (g.fin <= g.limite) {
    const puntos = g.lados.map((s) =>
      vivos(s).reduce((total, i) => total + 10 + s.equipo[i].ps / s.equipo[i].stats[0], 0),
    )
    if (puntos[0] !== puntos[1]) ganador = puntos[0] > puntos[1] ? 0 : 1
  } else if (g.pendientes.some(Boolean)) ganador = g.pendientes[0] ? 0 : 1
  resultado(g, ganador, 'Tiempo agotado', ahora)
  return true
}
export function decidir(g, lado, version, orden, ahora, rng = azar) {
  exigir(
    [0, 1].includes(lado) &&
      version === g.version &&
      ahora < g.limite &&
      ['seleccion', 'turno', 'relevo'].includes(g.fase),
    'La fase ya se cerró',
  )
  if (orden === null) {
    exigir(
      g.pendientes[lado] && (g.fase !== 'relevo' || faltan(g.lados[lado]).length),
      'No hay decisión que cancelar',
    )
    g.pendientes[lado] = null
    return
  }
  exigir(!g.pendientes[lado], 'Ya confirmaste')
  g.pendientes[lado] = validarOrden(g, lado, orden)
  if (!g.pendientes.every(Boolean)) return
  g.log = []
  if (g.fase === 'turno') {
    resolver(g, rng)
    const [a, b] = g.lados.map((s) => vivos(s).length)
    if (!a || !b) return resultado(g, a === b ? null : a ? 0 : 1, 'Fin del combate', ahora)
    if (g.lados.some((s) => faltan(s).length)) return abrir(g, 'relevo', ahora)
  } else {
    const lista = []
    g.pendientes.forEach((orden, l) => {
      if (g.fase === 'seleccion') g.lados[l].elegidos = orden
      orden.slice(0, 2).forEach((a, i) => {
        if (a !== null) colocar(g, l, i, g.fase === 'seleccion' ? a : a.cambio, lista)
      })
    })
    entradas(g, lista)
  }
  g.turno++
  abrir(g, 'turno', ahora)
}

export function ia(g, lado) {
  const s = g.lados[lado],
    r = g.lados[1 - lado],
    reservas = banco(s)
  if (g.fase === 'seleccion') return [0, 1, 2, 3]
  return s.campo.map((n, i) => {
    if (g.fase === 'relevo') return faltan(s).includes(i) ? { cambio: reservas.shift() } : null
    if (n === null) return null
    const x = s.equipo[n],
      candidatos = []
    x.movs.forEach((nombre, mov) => {
      const m = movimientos[nombre]
      if (m.objetivo === 'campo' && g.turno === 1) candidatos.push({ mov, p: 110 })
      if (!m.potencia) return
      r.campo.forEach((k, obj) => {
        if (k === null) return
        const y = r.equipo[k]
        const p =
          m.potencia *
          eficacia(m.tipo, tipo(y)) *
          (m.objetivo === 'ambos' && activos(r).length === 2 ? 1.55 : 1)
        candidatos.push({ mov, obj, p: p * (0.9 + azar() * 0.2) })
      })
    })
    const { mov, obj } = candidatos.sort((a, b) => b.p - a.p)[0]
    return { mov, obj, forma: g.reglas.transformacion && !s.usada && i === (s.campo[1] === null ? 0 : 1) }
  })
}

// Lista explícita de campos públicos. Ni los IDs del banco ni las órdenes viajan al rival.
export function vista(g, yo = -1) {
  const {
    reglas,
    fase,
    limite,
    turno,
    partida,
    version,
    marcador,
    clima,
    terreno,
    log,
    ganador,
    motivo,
    fin,
  } = g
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
    log,
    ganador,
    motivo,
    fin,
    yo,
    confirmado: yo >= 0 && !!g.pendientes[yo],
    lados: g.lados.map((s, l) => {
      const propio = yo === l
      return {
        campo: s.campo,
        usada: s.usada,
        ...(propio ? { elegidos: s.elegidos, banco: banco(s), faltan: faltan(s) } : {}),
        equipo: s.equipo.map((x) => {
          const ots = propio || reglas.hoja === 'OTS',
            v = x.visto
          const ficha = { nombre: x.nombre, tipo: tipo(x) }
          if (ots || v.movs.length) ficha.movs = ots ? x.movs : v.movs
          if (ots || v.objeto) ficha.objeto = x.objeto
          if (ots || v.habilidad) ficha.habilidad = x.habilidad
          if (ots || x.transformado) ficha.forma = x.forma
          if (propio || v.campo)
            Object.assign(ficha, {
              vida: Math.ceil((100 * x.ps) / x.stats[0]),
              estado: x.estado,
              mod: x.mod,
              transformado: !!x.transformado,
            })
          if (propio)
            Object.assign(ficha, { stats: x.stats, ps: x.ps, naturaleza: x.naturaleza, ev: x.ev, iv: x.iv })
          return ficha
        }),
      }
    }),
  }
}
