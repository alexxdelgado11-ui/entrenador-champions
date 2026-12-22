import { criaturas, eficacia, movimientos } from './catalogo.mjs'

const azar = (xs) => xs[Math.floor(Math.random() * xs.length)]
const suma = (xs) => xs.reduce((a, b) => a + b, 0)
const factor = (n) => (n > 0 ? 1 + n / 2 : 2 / (2 - (n || 0)))
const proteger = [
  'protect',
  'detect',
  'kingsshield',
  'spikyshield',
  'banefulbunker',
  'silktrap',
  'burningbulwark',
  'obstruct',
]
const mega = (x) => criaturas[x.nombre].megas?.find((m) => m.piedra === x.objeto)
function stat(x, i) {
  const base = criaturas[x.nombre].base
  const valor = x.stats?.[i] || base[i] + (i ? 36 : 90)
  return (valor + (x.megable ? (mega(x)?.base[i] ?? base[i]) - base[i] : 0)) * factor(x.mod?.[i])
}
function golpes(x) {
  const lista = (x.movs || []).map((n) => movimientos[n]).filter((m) => m?.potencia)
  // En hoja cerrada se estima la cobertura propia de la especie.
  if (!x.stats && !lista.length)
    return x.tipos.map((tipo) => ({
      objetivo: 'rival',
      tipo,
      potencia: 85,
      clase: stat(x, 1) > stat(x, 3) ? 'físico' : 'especial',
    }))
  return lista
}

// Daño esperado como porcentaje. Se usan las ayudas de tipo del motor cuando están disponibles.
function dano(x, y, m, c, ayuda) {
  const tipo = ayuda?.tipo || m.tipo
  const fis = m.clase === 'físico'
  const ef = ayuda?.x ?? eficacia(tipo, y.tipos)
  if (!ef || (tipo === 'Tierra' && y.habilidad === 'Levitación' && ayuda?.x == null)) return 0
  let mod = ef * (x.tipos.includes(tipo) ? 1.5 : 1)
  if (fis && x.estado === 'quemadura' && x.habilidad !== 'Agallas') mod *= 0.5
  if (x.objeto === 'Vidasfera') mod *= 1.3
  if (x.objeto === (fis ? 'Cinta Elección' : 'Gafas Elección')) mod *= 1.5
  if (c.sol || c.lluvia) {
    if (tipo === 'Fuego') mod *= c.sol ? 1.5 : 0.5
    if (tipo === 'Agua') mod *= c.lluvia ? 1.5 : 0.5
  }
  if (c.velo || (fis ? c.reflejo : c.pantalla)) mod *= 0.67
  const veces = m.golpes ? (m.golpes[0] + m.golpes.at(-1)) / 2 : 1
  const potencia = m.potencia || { lowkick: 80, grassknot: 80, heavyslam: 90, bodypress: 80 }[m.id] || 0
  if (!potencia) return 0
  return (
    ((2 + (0.44 * potencia * stat(x, m.id === 'bodypress' ? 2 : fis ? 1 : 3)) / stat(y, fis ? 2 : 4)) *
      mod *
      veces *
      92.5) /
    stat(y, 0)
  )
}

function encaje(x, rivales) {
  return (
    suma(
      rivales.map((y) => {
        const mejor = (a, b) => Math.max(0, ...golpes(a).map((m) => Math.min(115, dano(a, b, m, {}))))
        return mejor(x, y) - 0.55 * mejor(y, x) + (stat(x, 5) > stat(y, 5) ? 10 : 0)
      }),
    ) /
      Math.max(1, rivales.length) +
    (mega(x) ? 18 : 0)
  )
}

export function estrategia(v, nivel, propios) {
  const facil = nivel === 'facil',
    experto = nivel === 'campeon'
  const yo = v.lados[v.yo],
    rival = v.lados[1 - v.yo]
  const campo = (s) => s.campo.map((i) => s.equipo[i])
  const enemigos = campo(rival).filter(Boolean)
  const ordenar = (indices, vs) =>
    indices
      .map((i) => {
        const x = yo.equipo[i]
        const abre = x.movs.some((n) =>
          ['fakeout', 'tailwind', 'trickroom', 'followme'].includes(movimientos[n]?.id),
        )
        return { i, p: facil ? Math.random() : encaje(x, vs) + (abre ? 14 : 0) + x.vida * 0.12 }
      })
      .sort((a, b) => b.p - a.p)
      .map((o) => o.i)
  if (v.fase === 'seleccion') {
    const orden = ordenar([0, 1, 2, 3, 4, 5], rival.equipo)
    if (experto) {
      const primero = yo.equipo[orden[0]]
      // Buscar un compañero que cubra los emparejamientos malos del titular.
      const riesgos = rival.equipo.filter((y) => encaje(primero, [y]) < 25)
      const socios = orden.slice(1).filter((i) => !mega(primero) || !mega(yo.equipo[i]))
      if (socios.length) {
        const segundo = ordenar(socios, riesgos.length ? riesgos : rival.equipo)[0]
        orden.splice(1, 0, ...orden.splice(orden.indexOf(segundo), 1))
      }
    }
    return orden.slice(0, 4)
  }
  if (v.fase === 'relevo') {
    const libres = ordenar(yo.banco, enemigos)
    return [0, 1].map((i) => (yo.faltan.includes(i) ? { cambio: libres.shift() } : null))
  }
  const activos = [...campo(yo), ...campo(rival)]
  const clima = { sol: v.clima?.nombre === 'sol', lluvia: v.clima?.nombre === 'lluvia' }
  const vel = (x, i) =>
    stat(x, 5) *
    (x.estado === 'parálisis' ? 0.5 : 1) *
    (x.objeto === 'Pañuelo Elección' ? 1.5 : 1) *
    ((i < 2 ? yo : rival).cond.viento ? 2 : 1)
  function opciones(x, i) {
    if (!x || x.pasivo) return [null]
    const lista = [],
      lado = i < 2 ? 0 : 2,
      frente = 2 - lado
    const destinos = [frente, frente + 1].filter((j) => activos[j])
    const movs = i < 2 ? x.movs.map((n) => movimientos[n]) : golpes(x)
    movs.forEach((m, k) => {
      if (x.bloqueados?.includes(k)) return
      const ob = x.objetivos?.[k] || m?.objetivo
      const area = ['todos', 'ambos'].includes(ob)
      const ids = ob === 'rival' ? destinos : [ob === 'aliado' ? i ^ 1 : (destinos[0] ?? frente)]
      for (const j of ids) {
        const id = m?.id
        if (i >= 2 && v.turno > 1 && ['fakeout', 'firstimpression'].includes(id)) continue
        if (i < 2 && ['fakeout', 'firstimpression'].includes(id) && propios[yo.campo[i]].actuo) continue
        if (i < 2 && proteger.includes(id) && propios[yo.campo[i]]?.protegido) continue
        const orden = { mov: k, obj: j % 2, mega: !!x.megable }
        const bromista = x.habilidad === 'Bromista' && m?.clase === 'estado'
        const a = { i, j, id, orden, prio: (m?.prioridad || 0) + Number(bromista), area, m, k }
        lista.push(a)
      }
    })
    if (!lista.length)
      lista.push({
        i,
        j: frente,
        orden: { mov: x.movs.findIndex((_, k) => !x.bloqueados?.includes(k)), obj: (destinos[0] ?? 0) % 2 },
        prio: 0,
      })
    if (experto && i < 2 && !x.atrapado)
      for (const cambio of yo.banco) lista.push({ i, orden: { cambio }, prio: 7, relevo: yo.equipo[cambio] })
    return lista
  }
  const opcionesPorPuesto = activos.map(opciones)
  const planes = (i) =>
    opcionesPorPuesto[i]
      .flatMap((a) => opcionesPorPuesto[i + 1].map((b) => [a, b]))
      .filter(([a, b]) => !a?.relevo || a.relevo !== b?.relevo)
  const parejas = planes(0)
  const ordenes = (par) =>
    par.map((a, i) =>
      !a ? null : i && par[0]?.orden.mega && a.orden.mega ? { ...a.orden, mega: false } : a.orden,
    )
  if (facil) return ordenes(azar(parejas))

  // Resolver un turno aproximado por prioridad y velocidad, sin consultar órdenes pendientes.
  function evaluar(plan) {
    const equipo = activos.slice(),
      vida = equipo.map((x) => x?.vida ?? 100)
    const bloqueado = new Set(),
      cubierto = new Set()
    let puntos = 0,
      viento = false,
      atraer = -1,
      ayuda = -1,
      guardia = false
    const cola = plan.filter(Boolean)
    while (cola.length) {
      const rapidez = (a) => vel(equipo[a.i], a.i) * (viento && a.i < 2 ? 2 : 1) * (v.espacio ? -1 : 1)
      cola.sort((a, b) => b.prio - a.prio || rapidez(b) - rapidez(a))
      const a = cola.shift(),
        { i, id, m } = a,
        x = equipo[i]
      if (vida[i] <= 0 || bloqueado.has(i)) continue
      if (a.relevo) {
        equipo[i] = a.relevo
        vida[i] = a.relevo.vida
        puntos -= 24
        continue
      }
      if (proteger.includes(id)) {
        cubierto.add(i)
        puntos -= 8
        continue
      }
      if (id === 'wideguard') {
        guardia = true
        puntos -= 6
        continue
      }
      if (['followme', 'ragepowder'].includes(id)) {
        atraer = i
        continue
      }
      if (id === 'helpinghand') {
        ayuda = i ^ 1
        continue
      }
      if (id === 'tailwind' && !yo.cond.viento && !viento && !v.espacio) {
        viento = true
        puntos += 46
        continue
      }
      if (id === 'trickroom') {
        const lento = enemigos.every((y) => stat(y, 5) > stat(x, 5))
        puntos += lento !== !!v.espacio ? 38 : -30
        continue
      }
      if (!m) continue
      const lado = i < 2 ? 0 : 2,
        frente = 2 - lado
      const objetivos = a.area ? [frente, frente + 1] : [i >= 2 && atraer >= 0 && vida[atraer] > 0 ? atraer : a.j]
      if ((m.objetivo === 'todos' || x.objetivos?.[a.k] === 'todos') && a.area) objetivos.push(i ^ 1)
      const varios = objetivos.filter((j) => equipo[j] && vida[j] > 0).length > 1
      for (const j of objetivos) {
        const y = equipo[j]
        if (!y || vida[j] <= 0 || cubierto.has(j) || (guardia && a.area && j < 2)) continue
        if (
          a.prio > 0 &&
          v.terreno?.nombre === 'psíquico' &&
          !y.tipos.includes('Volador') &&
          y.habilidad !== 'Levitación'
        )
          continue
        const info = x.ayudas?.[a.k],
          tipo = info?.mega || info
        const ef = i < 2 && j >= 2 ? tipo?.ef?.[j - 2]?.x : undefined
        let d = dano(x, y, m, { ...clima, ...(j < 2 ? yo : rival).cond }, { tipo: tipo?.tipo, x: ef })
        if (!d) {
          if (
            i < 2 &&
            !m.potencia &&
            !y.estado &&
            ['spore', 'sleeppowder', 'willowisp', 'thunderwave'].includes(id)
          ) {
            if (['spore', 'sleeppowder'].includes(id) && !y.tipos.includes('Planta')) {
              bloqueado.add(j)
              puntos += 38
            } else if (id === 'willowisp' && !y.tipos.includes('Fuego') && stat(y, 1) > stat(y, 3)) puntos += 42
            else if (id === 'thunderwave' && !y.tipos.some((t) => ['Tierra', 'Eléctrico'].includes(t)))
              puntos += 28
          }
          continue
        }
        d *= (varios ? 0.75 : 1) * (ayuda === i ? 1.5 : 1)
        if (vida[j] === 100 && (y.objeto === 'Banda Aguante' || y.habilidad === 'Robustez') && !m.golpes)
          d = Math.min(99, d)
        if (
          id === 'fakeout' &&
          !['Foco Interno', 'Polvo Escudo'].includes(y.habilidad) &&
          y.objeto !== 'Capa Furtiva'
        )
          bloqueado.add(j)
        const valor = Math.min(vida[j], d) + (d >= vida[j] ? 85 : 0)
        puntos += ((j < 2 ? -1 : 1) * valor * (m.precision || 100)) / 100
        vida[j] -= d
      }
    }
    return puntos
  }
  // Campeón contrasta las mejores réplicas ofensivas y penaliza la peor de ellas.
  const respuestas = experto
    ? planes(2)
        .map((p) => ({ p, v: evaluar(p) }))
        .sort((a, b) => a.v - b.v)
        .slice(0, 5)
        .map((x) => x.p)
    : [[]]
  const valor = (par) => {
    // Evitar regalar el turno con dos defensas simultáneas sin presión residual.
    const pasivo = par.every(a => !a || proteger.includes(a.id) || a.relevo || a.id === 'wideguard')
    const coste = pasivo && !enemigos.some(y => ['veneno','tóxico','quemadura'].includes(y.estado)) ? 95 : 0
    const resultados = respuestas.map((r) => evaluar([...par, ...r]))
    return (0.65 * suma(resultados)) / resultados.length + 0.35 * Math.min(...resultados) + 0.25 * evaluar(par) - coste
  }
  return ordenes(parejas.map((par) => ({ par, p: valor(par) })).sort((a, b) => b.p - a.p)[0].par)
}
