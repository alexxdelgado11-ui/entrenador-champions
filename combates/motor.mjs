import {
  azar,
  criaturas,
  movimientos,
  habilidades,
  objetos,
  exigir,
  estadisticas,
  eficacia,
} from './catalogo.mjs'

// Motor de dobles a nivel 50 con los datos reales de Pokémon Champions.
// Solo aplica los efectos que conoce; lo demás está marcado como pendiente en juego.json y no se puede elegir.
const vivos = (s) => s.elegidos.filter((i) => s.equipo[i].ps > 0)
const banco = (s) => vivos(s).filter((i) => !s.campo.includes(i))
const activos = (s) => s.campo.map((i) => s.equipo[i]).filter((x) => x?.ps)
const tiposDe = (x) => (x.transformado ? [x.forma] : x.tipos)
// Niveles de estadística: ×(2+n)/2. Precisión y evasión: ×(3+n)/3.
const factor = (n, base = 2) => (n < 0 ? base / (base - n) : (base + n) / base)
const NOMBRE = {
  1: 'Ataque',
  2: 'Defensa',
  3: 'Ataque Especial',
  4: 'Defensa Especial',
  5: 'Velocidad',
  puntería: 'Precisión',
  evasión: 'Evasión',
}
const hab = (x, id) => x.hab === id
const obj = (x, id) => x.obj === id
const TIPO_OBJ = {
  charcoal: 'Fuego',
  mysticwater: 'Agua',
  miracleseed: 'Planta',
  magnet: 'Eléctrico',
  nevermeltice: 'Hielo',
  blackbelt: 'Lucha',
  poisonbarb: 'Veneno',
  softsand: 'Tierra',
  sharpbeak: 'Volador',
  twistedspoon: 'Psíquico',
  silverpowder: 'Bicho',
  hardstone: 'Roca',
  spelltag: 'Fantasma',
  dragonfang: 'Dragón',
  blackglasses: 'Siniestro',
  metalcoat: 'Acero',
  silkscarf: 'Normal',
  fairyfeather: 'Hada',
}
const BAYA = {
  occaberry: 'Fuego',
  passhoberry: 'Agua',
  wacanberry: 'Eléctrico',
  rindoberry: 'Planta',
  yacheberry: 'Hielo',
  chopleberry: 'Lucha',
  kebiaberry: 'Veneno',
  shucaberry: 'Tierra',
  cobaberry: 'Volador',
  payapaberry: 'Psíquico',
  tangaberry: 'Bicho',
  chartiberry: 'Roca',
  kasibberry: 'Fantasma',
  habanberry: 'Dragón',
  colburberry: 'Siniestro',
  babiriberry: 'Acero',
  roseliberry: 'Hada',
}
const INMUNE = {
  levitate: 'Tierra',
  eartheater: 'Tierra',
  flashfire: 'Fuego',
  waterabsorb: 'Agua',
  stormdrain: 'Agua',
  voltabsorb: 'Eléctrico',
  motordrive: 'Eléctrico',
  sapsipper: 'Planta',
}
const IMPULSO = { blaze: 'Fuego', torrent: 'Agua', overgrow: 'Planta', swarm: 'Bicho' }
const ESCUDO_ESTADO = {
  quemadura: ['Fuego', 'waterveil'],
  parálisis: ['Eléctrico', 'limber'],
  veneno: ['Veneno', 'immunity'],
  tóxico: ['Veneno', 'immunity'],
}
const BAYA_ESTADO = { cheriberry: 'parálisis', rawstberry: 'quemadura', pechaberry: 'veneno' }

function log(g, t) {
  g.log.push(t)
}
function revelar(g, x, k) {
  if (!x.visto[k]) log(g, x.nombre + ' activa ' + x[k])
  x.visto[k] = true
}
function gastar(g, x) {
  revelar(g, x, 'objeto')
  x.objUsado = true
  x.obj = null
}
const enSuelo = (x) => !tiposDe(x).includes('Volador') && !hab(x, 'levitate') && !obj(x, 'airballoon')
function curar(g, x, p, fijo = 0) {
  if (!x.ps || x.ps >= x.stats[0]) return
  x.ps = Math.min(x.stats[0], x.ps + (fijo || Math.max(1, Math.floor(x.stats[0] * p))))
  log(g, x.nombre + ' recupera PS')
}
function herir(g, x, cantidad, motivo) {
  if (!x.ps || hab(x, 'magicguard')) return
  x.ps = Math.max(0, x.ps - Math.max(1, Math.floor(cantidad)))
  log(g, x.nombre + ' pierde PS por ' + motivo)
  if (!x.ps) caer(g, x)
}
function caer(g, x) {
  if (x.caido) return
  x.caido = true
  log(g, x.nombre + ' cae')
}
function bayas(g, x) {
  if (!x.ps) return
  if (obj(x, 'sitrusberry') && x.ps * 2 <= x.stats[0]) gastar(g, x), curar(g, x, 0.25)
  else if (obj(x, 'oranberry') && x.ps * 2 <= x.stats[0]) gastar(g, x), curar(g, x, 0, 10)
}
// Sube o baja niveles. «origen» es quien lo provoca: si es un rival, cuentan Cuerpo Puro, Competitivo y similares.
function cambiar(g, y, mods, origen) {
  const rival = origen && origen.lado !== y.lado
  let bajado = false
  for (const [k, d] of Object.entries(mods)) {
    if (!d) continue
    if (d < 0 && rival && (hab(y, 'clearbody') || hab(y, 'whitesmoke'))) {
      revelar(g, y, 'habilidad')
      continue
    }
    const antes = y.mod[k] || 0,
      ahora = Math.max(-6, Math.min(6, antes + d))
    if (ahora === antes) {
      log(g, y.nombre + ' no puede ' + (d > 0 ? 'subir' : 'bajar') + ' más su ' + NOMBRE[k])
      continue
    }
    y.mod[k] = ahora
    log(g, y.nombre + (d > 0 ? ' sube ' : ' baja ') + NOMBRE[k] + (Math.abs(d) > 1 ? ' mucho' : ''))
    if (d < 0) bajado = true
  }
  if (bajado && rival && (hab(y, 'defiant') || hab(y, 'competitive'))) {
    revelar(g, y, 'habilidad')
    cambiar(g, y, { [hab(y, 'defiant') ? 1 : 3]: 2 })
  }
  if (bajado && obj(y, 'whiteherb')) {
    gastar(g, y)
    for (const k of Object.keys(y.mod)) if (y.mod[k] < 0) y.mod[k] = 0
  }
}
function estadoA(g, y, estado) {
  const [inmuneTipo, inmuneHab] = ESCUDO_ESTADO[estado]
  const tipos = tiposDe(y)
  if (
    y.estado ||
    tipos.includes(inmuneTipo) ||
    (['veneno', 'tóxico'].includes(estado) && tipos.includes('Acero')) ||
    hab(y, inmuneHab)
  )
    return false
  y.estado = estado
  y.toxico = 0
  log(g, y.nombre + ' sufre ' + estado)
  if (obj(y, 'lumberry') || (BAYA_ESTADO[y.obj] && BAYA_ESTADO[y.obj] === estado.replace('tóxico', 'veneno'))) {
    gastar(g, y)
    y.estado = ''
    log(g, y.nombre + ' se cura del estado')
  }
  return true
}
function climaNuevo(g, x, nombre) {
  if (g.clima?.nombre === nombre) return
  g.clima = { nombre, restan: obj(x, nombre === 'sol' ? 'heatrock' : 'damprock') ? 8 : 5 }
  log(g, nombre === 'sol' ? 'El sol pega fuerte' : 'Empieza a llover')
}
function terrenoNuevo(g, x, nombre) {
  if (g.terreno?.nombre === nombre) return
  g.terreno = { nombre, restan: obj(x, 'terrainextender') ? 8 : 5 }
  log(g, nombre === 'hierba' ? 'El campo se cubre de hierba' : 'Se electrifica el campo')
  for (const s of g.lados)
    for (const y of activos(s))
      if (obj(y, nombre === 'hierba' ? 'grassyseed' : 'electricseed')) gastar(g, y), cambiar(g, y, { 2: 1 })
}

function unidad(x, lado) {
  const stats = estadisticas(x)
  const c = criaturas[x.nombre]
  return {
    ...x,
    lado,
    tipos: c.tipos,
    stats,
    ps: stats[0],
    mod: {},
    estado: '',
    visto: { movs: [] },
    racha: 0,
    hab: habilidades[x.habilidad]?.pendiente ? null : habilidades[x.habilidad]?.id,
    obj: objetos[x.objeto]?.id,
  }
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
  g.lados = g.equipos.map((eq, l) => ({
    equipo: eq.map((x) => unidad(x, l)),
    campo: [null, null],
    elegidos: [],
    usada: false,
    cond: {},
  }))
  g.clima = g.terreno = g.espacio = null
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
// Efectos al entrar en el campo, por orden de velocidad.
function entradas(g, lista) {
  for (const [lado, x] of lista) log(g, 'Entra ' + x.nombre + ' · lado ' + (lado + 1))
  lista.sort((a, b) => b[1].stats[5] - a[1].stats[5])
  for (const [lado, x] of lista) {
    if (!x.ps) continue
    if (hab(x, 'intimidate')) {
      revelar(g, x, 'habilidad')
      for (const rival of activos(g.lados[1 - lado])) {
        if (['innerfocus', 'owntempo', 'oblivious', 'scrappy'].includes(rival.hab)) {
          revelar(g, rival, 'habilidad')
          continue
        }
        cambiar(g, rival, { 1: -1 }, x)
      }
    }
    if (hab(x, 'drought')) revelar(g, x, 'habilidad'), climaNuevo(g, x, 'sol')
    if (hab(x, 'drizzle')) revelar(g, x, 'habilidad'), climaNuevo(g, x, 'lluvia')
    if (hab(x, 'grassysurge')) revelar(g, x, 'habilidad'), terrenoNuevo(g, x, 'hierba')
    if (hab(x, 'electricsurge')) revelar(g, x, 'habilidad'), terrenoNuevo(g, x, 'eléctrico')
    const semilla = { hierba: 'grassyseed', eléctrico: 'electricseed' }[g.terreno?.nombre]
    if (semilla && obj(x, semilla)) gastar(g, x), cambiar(g, x, { 2: 1 })
  }
}
function colocar(g, lado, puesto, indice, lista) {
  const s = g.lados[lado],
    previo = s.equipo[s.campo[puesto]]
  if (previo) {
    previo.mod = {}
    previo.racha = 0
    previo.elegido = null
    previo.mofa = 0
    previo.flashfire = false
    if (previo.estado === 'tóxico') previo.toxico = 0
    if (previo.ps && hab(previo, 'regenerator')) {
      revelar(g, previo, 'habilidad')
      curar(g, previo, 1 / 3)
    }
  }
  s.campo[puesto] = indice
  const x = s.equipo[indice]
  x.visto.campo = true
  x.enCampo = 0
  lista.push([lado, x])
}

// Comprueba si el movimiento j de x se puede usar ahora (Elección, Chaleco Asalto, Mofa y Sorpresa).
function usable(x, j) {
  const m = movimientos[x.movs[j]]
  if ((x.obj || '').startsWith('choice') && x.elegido != null && x.elegido !== j) return 'Elección: debe repetir el mismo movimiento'
  if (m.clase === 'estado' && obj(x, 'assaultvest')) return 'Con Chaleco Asalto no puede usar movimientos de estado'
  if (m.clase === 'estado' && x.mofa) return 'Por la Mofa no puede usar movimientos de estado'
  return ''
}
export function validarOrden(g, lado, orden) {
  const s = g.lados[lado]
  if (g.fase === 'seleccion') {
    exigir(
      Array.isArray(orden) &&
        orden.length === 4 &&
        new Set(orden).size === 4 &&
        orden.every((i) => Number.isInteger(i) && i >= 0 && i < 6),
      'Elige cuatro Pokémon distintos',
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
    const motivo = usable(x, a.mov)
    exigir(!motivo, motivo)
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
      exigir(
        [0, 1].includes(a.obj) && destino.campo[a.obj] !== null && (m.objetivo === 'rival' || a.obj !== i),
        'Objetivo no disponible',
      )
    }
    return { mov: a.mov, obj: objetivo ? a.obj : null, forma: !!a.forma }
  })
}
function velocidad(g, x) {
  let v = x.stats[5] * factor(x.mod[5] || 0)
  if (x.estado === 'parálisis' && !hab(x, 'quickfeet')) v *= 0.5
  if (hab(x, 'quickfeet') && x.estado) v *= 1.5
  if (obj(x, 'choicescarf')) v *= 1.5
  if (g.lados[x.lado].cond.viento) v *= 2
  if ((hab(x, 'chlorophyll') && g.clima?.nombre === 'sol') || (hab(x, 'swiftswim') && g.clima?.nombre === 'lluvia')) v *= 2
  return v
}
function prioridad(x, m) {
  let p = m.prioridad
  if (hab(x, 'prankster') && m.clase === 'estado') p++
  if (hab(x, 'galewings') && m.tipo === 'Volador' && x.ps === x.stats[0]) p++
  return p
}
function tipoAtaque(x, m) {
  if (m.tipo === 'Normal' && hab(x, 'pixilate')) return ['Hada', 1.2]
  if (m.tipo === 'Normal' && hab(x, 'refrigerate')) return ['Hielo', 1.2]
  return [m.tipo, 1]
}
// Devuelve el multiplicador de tipo, o 0 si el objetivo es inmune (por tipo, habilidad u objeto).
function inmunidad(x, y, m, tipo) {
  let ef = eficacia(tipo, tiposDe(y))
  if (!ef && hab(x, 'scrappy') && ['Normal', 'Lucha'].includes(tipo)) ef = eficacia(tipo, tiposDe(y).filter((t) => t !== 'Fantasma'))
  if (m.liofiliza && tiposDe(y).includes('Agua')) ef *= 4
  if (INMUNE[y.hab] === tipo) return { ef: 0, hab: true }
  if (tipo === 'Tierra' && obj(y, 'airballoon')) return { ef: 0 }
  if ((m.bullet && hab(y, 'bulletproof')) || (m.sound && hab(y, 'soundproof'))) return { ef: 0, hab: true }
  return { ef }
}
function absorber(g, y) {
  revelar(g, y, 'habilidad')
  if (['waterabsorb', 'voltabsorb', 'eartheater'].includes(y.hab)) curar(g, y, 0.25)
  else if (y.hab === 'flashfire') y.flashfire = true
  else if (y.hab === 'stormdrain') cambiar(g, y, { 3: 1 })
  else if (y.hab === 'motordrive') cambiar(g, y, { 5: 1 })
  else if (y.hab === 'sapsipper') cambiar(g, y, { 1: 1 })
}
function acierta(g, x, y, m, rng) {
  if (!m.precision || hab(x, 'noguard') || hab(y, 'noguard')) return true
  const ignora = hab(y, 'unaware')
  let p = (m.precision / 100) * factor(ignora ? 0 : x.mod.puntería || 0, 3)
  p /= factor(hab(x, 'unaware') ? 0 : y.mod.evasión || 0, 3)
  if (hab(x, 'compoundeyes')) p *= 1.3
  if (hab(x, 'hustle') && m.clase === 'físico') p *= 0.8
  if (obj(x, 'widelens')) p *= 1.1
  if (obj(y, 'brightpowder')) p *= 0.9
  return rng() < p
}
// Un golpe de x a y. Devuelve el daño causado.
function golpe(g, x, y, m, ctx, rng) {
  const fis = m.clase === 'físico',
    k = fis ? 1 : 3
  const [tipo, extraTipo] = tipoAtaque(x, m)
  const ef = ctx.ef
  const sinCrit = hab(y, 'battlearmor') || hab(y, 'shellarmor')
  const crit = !sinCrit && rng() < (obj(x, 'scopelens') ? 1 / 8 : 1 / 24)
  const ma = hab(y, 'unaware') ? 0 : x.mod[k] || 0,
    md = hab(x, 'unaware') ? 0 : y.mod[k + 1] || 0
  let atk = x.stats[k] * factor(crit && ma < 0 ? 0 : ma),
    def = y.stats[k + 1] * factor(crit && md > 0 ? 0 : md)
  if (fis && (hab(x, 'hugepower') || hab(x, 'purepower'))) atk *= 2
  if (fis && hab(x, 'hustle')) atk *= 1.5
  if (fis && hab(x, 'guts') && x.estado) atk *= 1.5
  if (!fis && hab(x, 'solarpower') && g.clima?.nombre === 'sol') atk *= 1.5
  if (obj(x, fis ? 'choiceband' : 'choicespecs')) atk *= 1.5
  if (obj(x, 'lightball') && x.nombre === 'Pikachu') atk *= 2
  if (x.flashfire && tipo === 'Fuego') atk *= 1.5
  if (IMPULSO[x.hab] === tipo && x.ps * 3 <= x.stats[0]) atk *= 1.5
  if (hab(y, 'thickfat') && ['Fuego', 'Hielo'].includes(tipo)) atk *= 0.5
  if (!fis && obj(y, 'assaultvest')) def *= 1.5
  if (fis && hab(y, 'marvelscale') && y.estado) def *= 1.5
  if (fis && hab(y, 'furcoat')) def *= 2
  let potencia = m.potencia
  if (hab(x, 'technician') && potencia <= 60) potencia *= 1.5
  let mult = 1
  const pot = (cond, v) => {
    if (cond) mult *= v
  }
  pot(hab(x, 'sheerforce') && m.secundario, 1.3)
  pot(hab(x, 'ironfist') && m.punch, 1.2)
  pot(hab(x, 'toughclaws') && m.contact, 1.3)
  pot(hab(x, 'strongjaw') && m.bite, 1.5)
  pot(hab(x, 'megalauncher') && m.pulse, 1.5)
  pot(hab(x, 'sharpness') && m.slicing, 1.5)
  pot(hab(x, 'reckless') && m.autodaño, 1.2)
  pot(hab(x, 'punkrock') && m.sound, 1.3)
  pot(hab(x, 'transistor') && tipo === 'Eléctrico', 1.3)
  pot(hab(x, 'dragonsmaw') && tipo === 'Dragón', 1.5)
  pot(hab(x, 'waterbubble') && tipo === 'Agua', 2)
  pot(TIPO_OBJ[x.obj] === tipo, 1.2)
  pot(obj(x, fis ? 'muscleband' : 'wiseglasses'), 1.1)
  pot(extraTipo > 1, extraTipo)
  if (obj(x, 'normalgem') && tipo === 'Normal') gastar(g, x), (mult *= 1.3)
  pot(ctx.refuerzo, 1.5)
  pot(g.terreno?.nombre === 'hierba' && tipo === 'Planta' && enSuelo(x), 1.3)
  pot(g.terreno?.nombre === 'eléctrico' && tipo === 'Eléctrico' && enSuelo(x), 1.3)
  pot(g.terreno?.nombre === 'hierba' && ['earthquake', 'bulldoze'].includes(m.id) && enSuelo(y), 0.5)
  let daño = Math.floor(Math.floor((22 * potencia * mult * atk) / def) / 50) + 2
  let f = ctx.varios ? 0.75 : 1
  if (g.clima && ['Agua', 'Fuego'].includes(tipo)) f *= (g.clima.nombre === 'sol') === (tipo === 'Fuego') ? 1.5 : 0.5
  if (crit) f *= hab(x, 'sniper') ? 2.25 : 1.5
  f *= 0.85 + 0.15 * rng()
  const propios = tiposDe(x)
  if (x.transformado && x.forma === tipo) f *= hab(x, 'adaptability') ? 2.25 : 1.8
  else if (propios.includes(tipo) || (x.transformado && x.tipos.includes(tipo))) f *= hab(x, 'adaptability') ? 2 : 1.5
  f *= ef
  if (fis && x.estado === 'quemadura' && !hab(x, 'guts')) f *= 0.5
  const pantalla = g.lados[y.lado].cond[fis ? 'reflejo' : 'pantalla']
  if (pantalla && !crit) f *= 2732 / 4096
  if (y.ps === y.stats[0] && hab(y, 'multiscale')) f *= 0.5
  if (ef > 1 && (hab(y, 'filter') || hab(y, 'solidrock'))) f *= 0.75
  if (hab(y, 'fluffy')) f *= (m.contact ? 0.5 : 1) * (tipo === 'Fuego' ? 2 : 1)
  if (hab(y, 'punkrock') && m.sound) f *= 0.5
  if (hab(y, 'waterbubble') && tipo === 'Fuego') f *= 0.5
  if (ef > 1 && obj(x, 'expertbelt')) f *= 1.2
  if (obj(x, 'lifeorb')) f *= 1.3
  if ((ef > 1 && BAYA[y.obj] === tipo) || (obj(y, 'chilanberry') && tipo === 'Normal')) {
    gastar(g, y)
    f *= 0.5
  }
  daño = Math.max(1, Math.floor(daño * f))
  const lleno = y.ps === y.stats[0]
  if (daño >= y.ps && lleno && (hab(y, 'sturdy') || obj(y, 'focussash'))) {
    if (hab(y, 'sturdy')) revelar(g, y, 'habilidad')
    else gastar(g, y)
    daño = y.ps - 1
  }
  daño = Math.min(daño, y.ps)
  y.ps -= daño
  log(
    g,
    y.nombre + ' recibe daño' + (crit ? ' crítico' : '') + (ef > 1 ? ' muy eficaz' : ef < 1 ? ' poco eficaz' : ''),
  )
  if (obj(y, 'airballoon')) gastar(g, y)
  return daño
}
// Lo que pasa después de que un ataque toque al objetivo.
function trasGolpe(g, x, y, m, daño, tipo, ef, rng) {
  if (!y.ps) {
    caer(g, y)
    if (hab(x, 'moxie') && x.ps) revelar(g, x, 'habilidad'), cambiar(g, x, { 1: 1 })
  } else {
    if (ef > 1 && obj(y, 'weaknesspolicy')) gastar(g, y), cambiar(g, y, { 1: 2, 3: 2 })
    if (hab(y, 'stamina')) revelar(g, y, 'habilidad'), cambiar(g, y, { 2: 1 })
    if (hab(y, 'justified') && tipo === 'Siniestro') revelar(g, y, 'habilidad'), cambiar(g, y, { 1: 1 })
    bayas(g, y)
  }
  if (m.contact && x.ps) {
    if (obj(y, 'rockyhelmet')) revelar(g, y, 'objeto'), herir(g, x, x.stats[0] / 6, 'Casco Dentado')
    if (hab(y, 'roughskin')) revelar(g, y, 'habilidad'), herir(g, x, x.stats[0] / 8, 'Piel Tosca')
    const toca = { static: 'parálisis', flamebody: 'quemadura', poisonpoint: 'veneno' }[y.hab]
    if (toca && x.ps && rng() < 0.3) {
      revelar(g, y, 'habilidad')
      estadoA(g, x, toca)
    }
  }
}
function atacar(g, x, lado, a, m, ctx, rng) {
  const rival = g.lados[1 - lado],
    propio = g.lados[lado]
  let objetivos
  if (m.objetivo === 'ambos') objetivos = activos(rival)
  else if (m.objetivo === 'todos') objetivos = [...activos(rival), ...activos(propio).filter((y) => y !== x)]
  else {
    // Señuelo y Polvo Ira atraen los ataques a un solo objetivo.
    const centro = rival.cond.centro
    let y = centro != null && rival.equipo[rival.campo[centro]]?.ps ? rival.equipo[rival.campo[centro]] : null
    if (y && rival.cond.centroPolvo && tiposDe(x).includes('Planta')) y = null
    if (!y) y = rival.equipo[rival.campo[a.obj]]
    if (!y?.ps) y = activos(rival)[0]
    objetivos = y ? [y] : []
  }
  if (!objetivos.length) {
    log(g, 'No hay objetivo')
    return
  }
  if (m.primer && x.enCampo > 0) {
    log(g, m.id === 'fakeout' ? 'Sorpresa falla: solo funciona al salir' : 'Falla: solo funciona al salir')
    return
  }
  const varios = objetivos.length > 1
  const [tipo] = tipoAtaque(x, m)
  let total = 0
  for (const y of objetivos) {
    if (!y.ps) continue
    const cond = g.lados[y.lado].cond
    if (y.bloqueo || (varios && cond.vasta) || (cond.anticipo && ctx.prioridad > 0 && y.lado !== lado)) {
      log(g, y.nombre + ' se protege')
      continue
    }
    if (ctx.prioridad > 0 && y.lado !== lado && activos(g.lados[y.lado]).some((z) => ['queenlymajesty', 'armortail'].includes(z.hab))) {
      log(g, y.nombre + ' es inmune')
      continue
    }
    const { ef, hab: porHab } = inmunidad(x, y, m, tipo)
    if (!ef) {
      if (porHab) absorber(g, y)
      log(g, y.nombre + ' es inmune')
      continue
    }
    if (!acierta(g, x, y, m, rng)) {
      log(g, 'Fallo frente a ' + y.nombre)
      continue
    }
    let golpes = 1
    if (m.golpes) {
      const [a1, b1] = m.golpes.length > 1 ? m.golpes : [m.golpes[0], m.golpes[0]]
      if (a1 === b1) golpes = a1
      else if (hab(x, 'skilllink')) golpes = b1
      else {
        const r = rng()
        golpes = r < 0.35 ? 2 : r < 0.7 ? 3 : r < 0.85 ? 4 : 5
      }
    }
    let hechos = 0,
      daño = 0
    for (; hechos < golpes && y.ps && x.ps; hechos++) daño += golpe(g, x, y, m, { ef, varios, refuerzo: ctx.refuerzo }, rng)
    if (golpes > 1) log(g, 'Golpea ' + hechos + ' veces')
    total += daño
    if (m.amedrenta && y.ps && !y.actuado && !hab(y, 'innerfocus')) y.amedrentado = true
    trasGolpe(g, x, y, m, daño, tipo, ef, rng)
  }
  if (!total) return
  if (m.drenaje && x.ps) curar(g, x, 0, Math.max(1, Math.floor(total * m.drenaje * (obj(x, 'bigroot') ? 1.3 : 1))))
  if (obj(x, 'shellbell') && x.ps) curar(g, x, 0, Math.max(1, Math.floor(total / 8)))
  if (m.autodaño && x.ps && !hab(x, 'rockhead')) herir(g, x, total * m.autodaño, 'el retroceso')
  if (m.propios && x.ps) cambiar(g, x, m.propios)
  if (obj(x, 'lifeorb') && x.ps && !(hab(x, 'sheerforce') && m.secundario)) herir(g, x, x.stats[0] / 10, 'Vidasfera')
}
function apoyo(g, x, lado, a, m, rng) {
  const propio = g.lados[lado],
    rival = g.lados[1 - lado]
  const aliado = propio.equipo[propio.campo[1 - propio.campo.indexOf(propio.equipo.indexOf(x))]]
  if (m.efecto === 'bloqueo') {
    x.bloqueo = rng() < 1 / 3 ** x.racha++
    if (!x.bloqueo) log(g, 'La protección falla')
    return
  }
  if (m.efecto === 'vasta' || m.efecto === 'anticipo') {
    const ok = rng() < 1 / 3 ** x.racha++
    if (ok) propio.cond[m.efecto] = 1
    log(g, ok ? (m.efecto === 'vasta' ? 'Vasta Guardia protege a su equipo' : 'Anticipo protege a su equipo') : 'La protección falla')
    return
  }
  if (m.clima) return climaNuevo(g, x, m.clima)
  if (m.terreno) return terrenoNuevo(g, x, m.terreno)
  const contra = (y) => {
    // Los movimientos de estado de Bromista no afectan a los Pokémon de tipo Siniestro rivales.
    if (hab(x, 'prankster') && tiposDe(y).includes('Siniestro')) return log(g, y.nombre + ' es inmune'), false
    if (y.bloqueo) return log(g, y.nombre + ' se protege'), false
    if (hab(y, 'goodasgold')) return revelar(g, y, 'habilidad'), log(g, y.nombre + ' es inmune'), false
    if (m.polvo && tiposDe(y).includes('Planta')) return log(g, y.nombre + ' es inmune'), false
    if (m.id === 'thunderwave' && tiposDe(y).includes('Tierra')) return log(g, y.nombre + ' es inmune'), false
    if (!acierta(g, x, y, m, rng)) return log(g, 'Fallo frente a ' + y.nombre), false
    return true
  }
  const objetivoRival = () => {
    let y = rival.equipo[rival.campo[a.obj]]
    const centro = rival.cond.centro
    if (centro != null && rival.equipo[rival.campo[centro]]?.ps) y = rival.equipo[rival.campo[centro]]
    return y?.ps ? y : activos(rival)[0]
  }
  if (m.estado) {
    const y = objetivoRival()
    if (y && contra(y) && !estadoA(g, y, m.estado)) log(g, 'No afecta a ' + y.nombre)
    return
  }
  if (m.mods) {
    const extra = m.solDoble && g.clima?.nombre === 'sol' ? 2 : 1
    const mods = Object.fromEntries(Object.entries(m.mods).map(([k, v]) => [k, v * extra]))
    if (m.objetivo === 'propio') cambiar(g, x, mods)
    else if (m.objetivo === 'aliados') [x, aliado].filter((y) => y?.ps).forEach((y) => cambiar(g, y, mods))
    else if (m.objetivo === 'ambos') activos(rival).filter(contra).forEach((y) => cambiar(g, y, mods, x))
    else {
      const y = objetivoRival()
      if (y && contra(y)) cambiar(g, y, mods, x)
    }
    return
  }
  if (m.cura) {
    const p = m.cura === 'clima' ? (g.clima?.nombre === 'sol' ? 2 / 3 : g.clima ? 1 / 4 : 1 / 2) : m.cura
    if (m.objetivo === 'aliado') {
      const y = propio.equipo[propio.campo[a.obj]]
      if (y?.ps) curar(g, y, p)
    } else if (m.objetivo === 'aliados') [x, aliado].filter((y) => y?.ps).forEach((y) => curar(g, y, p))
    else if (x.ps >= x.stats[0]) log(g, x.nombre + ' ya tiene todos los PS')
    else curar(g, x, p)
    return
  }
  switch (m.efecto) {
    case 'tambor':
      if (x.ps * 2 <= x.stats[0] || (x.mod[1] || 0) >= 6) return log(g, 'Tambor falla')
      herir(g, x, x.stats[0] / 2, 'Tambor')
      x.mod[1] = 6
      log(g, x.nombre + ' sube Ataque al máximo')
      return
    case 'alma':
      if (x.ps * 3 <= x.stats[0]) return log(g, 'Estruendo Escamas falla')
      herir(g, x, x.stats[0] / 3, 'Estruendo Escamas')
      cambiar(g, x, { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 })
      return
    case 'refuerzo': {
      const y = propio.equipo[propio.campo[a.obj]]
      if (!y?.ps || y === x || y.actuado) return log(g, 'Refuerzo falla')
      y.refuerzo = true
      log(g, x.nombre + ' ayuda a ' + y.nombre)
      return
    }
    case 'viento':
      if (propio.cond.viento) return log(g, 'Viento Afín ya sopla')
      propio.cond.viento = 4
      log(g, 'Viento Afín sopla en el lado ' + (lado + 1))
      return
    case 'reflejo':
    case 'pantalla':
      if (propio.cond[m.efecto]) return log(g, 'Ya está puesta')
      propio.cond[m.efecto] = obj(x, 'lightclay') ? 8 : 5
      log(g, (m.efecto === 'reflejo' ? 'Reflejo' : 'Pantalla de Luz') + ' protege al lado ' + (lado + 1))
      return
    case 'espacio':
      g.espacio = g.espacio ? null : { restan: 5 }
      log(g, g.espacio ? 'Se crea un Espacio Raro: los más lentos van primero' : 'El Espacio Raro desaparece')
      return
    case 'niebla':
      for (const s of g.lados) for (const y of activos(s)) y.mod = {}
      log(g, 'Se anulan todos los cambios de estadísticas')
      return
    case 'centro':
      propio.cond.centro = propio.campo.indexOf(propio.equipo.indexOf(x))
      propio.cond.centroPolvo = !!m.polvo
      log(g, x.nombre + ' atrae la atención')
      return
    case 'mofa': {
      const y = objetivoRival()
      if (!y || !contra(y)) return
      if (hab(y, 'oblivious')) return revelar(g, y, 'habilidad')
      y.mofa = 3
      log(g, y.nombre + ' cae en la Mofa')
      return
    }
  }
}
function actuar(g, ac, rng) {
  const { x, lado, a, m } = ac
  if (!x.ps) return
  x.actuado = true
  if (x.amedrentado) {
    log(g, x.nombre + ' retrocede')
    return
  }
  if (x.estado === 'parálisis' && rng() < 0.25) {
    log(g, x.nombre + ' no puede actuar')
    x.racha = 0
    return
  }
  const nombre = x.movs[a.mov]
  if (m.clase === 'estado' && x.mofa) {
    log(g, x.nombre + ' no puede usar ' + nombre + ' por la Mofa')
    return
  }
  if (!x.visto.movs.includes(nombre)) x.visto.movs.push(nombre)
  if ((x.obj || '').startsWith('choice')) x.elegido = a.mov
  log(g, x.nombre + ' usa ' + nombre)
  if (!['bloqueo', 'vasta', 'anticipo'].includes(m.efecto)) x.racha = 0
  if (m.clase === 'estado') apoyo(g, x, lado, a, m, rng)
  else atacar(g, x, lado, a, m, { prioridad: ac.prio, refuerzo: x.refuerzo }, rng)
}
function finalTurno(g) {
  for (const s of g.lados)
    for (const x of activos(s)) {
      if (g.clima?.nombre === 'lluvia' && hab(x, 'raindish')) revelar(g, x, 'habilidad'), curar(g, x, 1 / 16)
      if (g.clima?.nombre === 'sol' && hab(x, 'solarpower')) herir(g, x, x.stats[0] / 8, 'Poder Solar')
      if (g.terreno?.nombre === 'hierba' && enSuelo(x)) curar(g, x, 1 / 16)
      if (x.ps && obj(x, 'leftovers') && x.ps < x.stats[0]) revelar(g, x, 'objeto'), curar(g, x, 1 / 16)
      if (x.ps && ['veneno', 'tóxico'].includes(x.estado) && hab(x, 'poisonheal')) {
        revelar(g, x, 'habilidad')
        curar(g, x, 1 / 8)
      } else if (x.ps && x.estado === 'veneno') herir(g, x, x.stats[0] / 8, 'el veneno')
      else if (x.ps && x.estado === 'tóxico') herir(g, x, (x.stats[0] * Math.min(15, ++x.toxico)) / 16, 'el veneno')
      else if (x.ps && x.estado === 'quemadura') herir(g, x, x.stats[0] / 16, 'la quemadura')
      if (x.ps && hab(x, 'speedboost') && x.enCampo > 0) revelar(g, x, 'habilidad'), cambiar(g, x, { 5: 1 })
      if (x.ps && obj(x, 'flameorb')) estadoA(g, x, 'quemadura')
      if (x.ps && obj(x, 'toxicorb')) estadoA(g, x, 'tóxico')
      if (x.mofa) x.mofa--
    }
  for (const k of ['clima', 'terreno', 'espacio'])
    if (g[k] && !--g[k].restan) {
      log(g, { clima: g.clima?.nombre === 'sol' ? 'El sol se va' : 'Deja de llover', terreno: 'El campo vuelve a la normalidad', espacio: 'El Espacio Raro desaparece' }[k])
      g[k] = null
    }
  for (const [l, s] of g.lados.entries()) {
    for (const k of ['viento', 'reflejo', 'pantalla'])
      if (s.cond[k] && !--s.cond[k])
        log(g, { viento: 'Amaina el Viento Afín', reflejo: 'Se acaba el Reflejo', pantalla: 'Se acaba la Pantalla de Luz' }[k] + ' del lado ' + (l + 1))
    for (const k of ['centro', 'centroPolvo', 'vasta', 'anticipo']) delete s.cond[k]
    s.campo.forEach((n, i) => {
      if (n === null) return
      const x = s.equipo[n]
      x.bloqueo = x.amedrentado = x.refuerzo = x.actuado = false
      x.enCampo = (x.enCampo || 0) + 1
      if (!x.ps) {
        caer(g, x)
        s.campo[i] = null
      }
    })
  }
}
function resolver(g, rng) {
  const acciones = [],
    lista = []
  log(g, 'Turno ' + g.turno)
  g.pendientes.forEach((orden, lado) =>
    orden.forEach((a, i) => {
      if (!a) return
      if (a.cambio !== undefined) return colocar(g, lado, i, a.cambio, lista)
      const s = g.lados[lado],
        x = s.equipo[s.campo[i]]
      if (a.forma) {
        x.transformado = s.usada = true
        log(g, x.nombre + ' adopta ' + x.forma)
      }
      const m = movimientos[x.movs[a.mov]]
      acciones.push({ x, lado, a, m, prio: prioridad(x, m) })
    }),
  )
  entradas(g, lista)
  for (const ac of acciones) {
    ac.vel = velocidad(g, ac.x) * (g.espacio ? -1 : 1)
    ac.sorteo = rng()
  }
  acciones.sort((a, b) => b.prio - a.prio || b.vel - a.vel || a.sorteo - b.sorteo)
  acciones.forEach((ac) => actuar(g, ac, rng))
  finalTurno(g)
}
function resultado(g, ganador, motivo, ahora, definitivo = false) {
  if (ganador !== null) g.marcador[ganador]++
  log(g, motivo + ' · ' + (ganador === null ? 'Empate' : 'Gana el lado ' + (ganador + 1)))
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

// IA sencilla: el ataque que más daño hace contando tipos, más Protección o apoyo de vez en cuando.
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
      if (usable(x, mov)) return
      const m = movimientos[nombre]
      if (m.primer && x.enCampo) return
      if (m.clase === 'estado') {
        let p = 0
        if (m.efecto === 'bloqueo') p = x.racha ? 0 : 35 + (x.ps * 2 < x.stats[0] ? 30 : 0)
        else if (m.clima && g.clima?.nombre !== m.clima) p = g.turno === 1 ? 120 : 50
        else if (m.terreno && g.terreno?.nombre !== m.terreno) p = g.turno === 1 ? 120 : 50
        else if (m.efecto === 'viento' && !s.cond.viento) p = g.turno <= 2 ? 130 : 60
        else if (m.efecto === 'espacio' && !g.espacio) p = 90
        else if (m.mods && m.objetivo === 'propio' && !Object.keys(m.mods).some((k) => (x.mod[k] || 0) > 0)) p = 55
        else if (m.cura && x.ps * 2 < x.stats[0]) p = 100
        else if (m.estado) p = 45
        else if (m.efecto === 'centro' || m.efecto === 'refuerzo' || m.efecto === 'reflejo' || m.efecto === 'pantalla') p = 40
        if (p) {
          const obj = m.objetivo === 'aliado' ? s.campo.findIndex((k, j) => j !== i && k !== null) : r.campo.findIndex((k) => k !== null)
          candidatos.push({ mov, obj: Math.max(0, obj), p: p * (0.8 + azar() * 0.4) })
        }
        return
      }
      r.campo.forEach((k, obj) => {
        if (k === null) return
        const y = r.equipo[k]
        const p =
          m.potencia *
          (m.golpes ? 3 : 1) *
          eficacia(m.tipo, tiposDe(y)) *
          (tiposDe(x).includes(m.tipo) ? 1.5 : 1) *
          (x.stats[m.clase === 'físico' ? 1 : 3] / 100) *
          (m.objetivo === 'ambos' && activos(r).length === 2 ? 1.5 : m.objetivo === 'todos' ? 1.1 : 1)
        candidatos.push({ mov, obj, p: p * (0.9 + azar() * 0.2) })
      })
    })
    if (!candidatos.length) candidatos.push({ mov: x.movs.findIndex((_, j) => !usable(x, j)), obj: r.campo.findIndex((k) => k !== null), p: 1 })
    const { mov, obj } = candidatos.sort((a, b) => b.p - a.p)[0]
    return {
      mov: Math.max(0, mov),
      obj: Math.max(0, obj),
      forma: g.reglas.transformacion && !s.usada && i === (s.campo[1] === null ? 0 : 1),
    }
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
    espacio,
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
    espacio,
    log,
    ganador,
    motivo,
    fin,
    yo,
    confirmado: yo >= 0 && !!g.pendientes[yo],
    lados: g.lados.map((s, l) => {
      const propio = yo === l
      const cond = Object.fromEntries(['viento', 'reflejo', 'pantalla'].filter((k) => s.cond?.[k]).map((k) => [k, s.cond[k]]))
      return {
        campo: s.campo,
        usada: s.usada,
        cond,
        ...(propio ? { elegidos: s.elegidos, banco: banco(s), faltan: faltan(s) } : {}),
        equipo: s.equipo.map((x) => {
          const ots = propio || reglas.hoja === 'OTS',
            v = x.visto
          const ficha = { nombre: x.nombre, tipos: tiposDe(x) }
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
            Object.assign(ficha, {
              stats: x.stats,
              ps: x.ps,
              naturaleza: x.naturaleza,
              puntos: x.puntos,
              objUsado: !!x.objUsado,
              bloqueados: [0, 1, 2, 3].filter((j) => usable(x, j)),
            })
          return ficha
        }),
      }
    }),
  }
}
