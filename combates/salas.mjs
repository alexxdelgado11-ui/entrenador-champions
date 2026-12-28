// Salas por código, sin cuentas: jugar con un amigo o contra la máquina.
// Todo vive en la memoria del servidor: no depende de la base de datos y cada orden cuesta un par de milisegundos.
// El servidor manda la verdad (turnos, vida, estados y relojes); las páginas solo la enseñan.
// Si el servidor se reinicia, cada jugador trae una copia cifrada de su sala («sello») y el combate sigue por donde iba.
import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes, randomInt, randomUUID } from 'node:crypto'
import { gunzipSync, gzipSync } from 'node:zlib'
import { GUIADO, MODOS, avatarDe, avatarValido, exigir, fallosModo, generar, validar } from './catalogo.mjs'
import { abandonar, batalla, crear, decidir, encadenar, ia, moverInicio, reloj, rendir, vista } from './motor.mjs'
import { opciones } from './servicio.mjs'

// Sube cuando una página vieja y el servidor nuevo ya no se entienden: a esa página se le pide recargar.
export const PROTOCOLO = 1
const MIN = 60000
export const TIEMPOS = {
  sala: 30 * MIN, // cuánto espera una sala a que entre el amigo
  ausente: 2 * MIN, // cuánto se espera a quien se desconecta en pleno combate
  ausencias: 5 * MIN, // y cuánto en total, sumando todas las veces
  nadie: 10 * MIN, // combate sin nadie conectado
  maquina: 30 * MIN, // lo mismo contra la máquina
  sello: 30 * MIN, // cuánto vale la copia de un combate: más tarde, lo normal es que ya nadie se acuerde de él
  hueco: 15000, // cuánto se guarda el sitio a quien entró en una sala y se fue antes de empezar
  acabado: 15 * MIN, // cuánto se guarda un combate terminado (resumen, repetición y revancha)
  carga: 15000, // margen de más para quien tarda en ver el turno o en cargar el campo
}
// Medido con carga.mjs: en el plan gratis de Render (0,1 de CPU) 50 combates van bien y 100 ya van lentos. Con un solo nivel (el intermedio), un turno contra la máquina cuesta como dos órdenes de una persona: 400 a la vez contestan en 14 ms. Lo que manda es la memoria: 400 con amigo llegan a 480 MB, y Render da 512.
// Más vale decir «vuelve en un rato» a uno que ir a tirones para todos.
export function ajustaTopes(nucleos, ramMB) {
  TOPES.salas = Math.max(80, Math.min(2000, Math.round(Math.min(nucleos * 800, (ramMB - 200) / 0.92))))
}
export const TOPES = { salas: 80, creadas: 8, creadasRed: 200 /* muchos móviles salen a internet con la misma dirección */, fallos: 12, fallosRed: 60 }
// Todas las salas salen del mismo hueco y se reparten solas. Los amigos pueden llenarlo entero; la máquina, todo menos lo que se deja libre para ellos:
// una décima parte si casi nadie juega con amigos y hasta tres décimas si son muchos.
export const reserva = (amigos) => Math.round(Math.min(TOPES.salas * 0.3, Math.max(TOPES.salas * 0.1, amigos * 0.35)))
// Sin 0, O, 1, I ni L: se dicta por teléfono sin líos.
const LETRAS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const MAQUINA = { nombre: 'Máquina', avatar: 'scientist' }
// Letras de cualquier idioma, números, espacios, _ y -. Fuera emojis, signos y letras invisibles. Nadie puede llamarse como la máquina.
const nombreDe = (t) => {
  if (typeof t !== 'string' || t.length > 80) return null
  const n = t.normalize('NFKC').replace(/\s+/g, ' ').trim()
  if (!/^[\p{L}\p{N} _-]{2,20}$/u.test(n) || !/[\p{L}\p{N}]/u.test(n) || /[\u115f\u1160]/.test(n)) return null
  return n.toLowerCase() === MAQUINA.nombre.toLowerCase() ? 'Maquina' : n
}
const resumen = (t) => createHash('sha256').update(t).digest('hex').slice(0, 32)

export function crearSalas({ tiempo = Date.now, avisar = () => {}, anotar = () => {}, secreto = randomBytes(32) } = {}) {
  const jugadores = new Map(), // id → quién es y cuántas pestañas tiene abiertas
    salas = new Map(), // código (o id propio, contra la máquina) → sala
    enSala = new Map(), // id del jugador → su sala
    pasadas = new Map(), // códigos y combates que ya no existen → por qué
    ritmo = new Map() // contador de intentos por persona y por conexión
  const cuenta = { creadas: 0, empezados: 0, terminados: 0, abandonos: 0, cortados: 0, recuperados: 0, pico: 0 }

  // ---------- Copia cifrada ----------
  const llave = Buffer.from(hkdfSync('sha256', secreto, 'entrenador-champions', 'sello de sala', 32))
  function sellar(s) {
    const { codigo, clave, modo, liga, reglas, creada, id, g, total } = s
    const lados = s.lados.map((x) => x && { id: x.id, nombre: x.nombre, avatar: x.avatar, ...(g ? {} : { equipo: x.equipo }) })
    // Lo que solo sirve para animar el último turno no va: así pesa la mitad.
    s.copia = JSON.stringify({ hora: tiempo(), codigo, clave, modo, liga, reglas, creada, id, g: g && { ...g, pasos: [], log: [], antes: null }, total, lados })
    const iv = randomBytes(12),
      c = createCipheriv('aes-256-gcm', llave, iv)
    s.sello = Buffer.concat([iv, c.update(gzipSync(s.copia, { level: 1 })), c.final(), c.getAuthTag()]).toString('base64')
  }
  function abrirSello(texto) {
    try {
      const b = Buffer.from(texto, 'base64'),
        d = createDecipheriv('aes-256-gcm', llave, b.subarray(0, 12))
      d.setAuthTag(b.subarray(-16))
      return JSON.parse(gunzipSync(Buffer.concat([d.update(b.subarray(12, -16)), d.final()]), { maxOutputLength: 4e6 }))
    } catch {
      return null
    }
  }
  // Devuelve true si la sala vuelve a estar en pie.
  function recuperar(j, texto) {
    if (typeof texto !== 'string' || texto.length > 200000) return false
    const x = abrirSello(texto)
    if (!x || !x.lados.some((l) => l?.id === j.id) || pasadas.has(x.clave) || (x.id && pasadas.has(x.id))) return false
    const t = tiempo(),
      hay = salas.get(x.clave)
    // La misma sala ya ha vuelto con la copia del otro: vale la que vaya más adelantada.
    if (hay && !(hay.recuperada && hay.id === x.id && x.g && x.g.version > hay.g.version)) return false
    if (x.g ? t > x.hora + TIEMPOS.sello : t > x.creada + TIEMPOS.sala) return false
    if (!hay && x.lados.some((l) => l?.id && enSala.has(l.id))) return false
    if (x.g)
      try {
        // Rehacer el combate tiene que dar lo mismo que se guardó. Si el motor ha cambiado, mejor cortarlo que inventarse un resultado.
        const b = batalla(x.g)
        if (b.ended || b.turn !== x.g.turno) return false
        vista(x.g, 0)
      } catch {
        return false
      }
    const s = { ...nueva(x), id: x.id, g: x.g, total: x.total, recuperada: true, espera: !!x.g }
    s.lados = x.lados.map((l, i) => l && { ...l, equipo: l.equipo || x.g.equipos[i] })
    if (s.g) moverInicio(s.g, t)
    poner(s)
    sellar(s)
    if (!hay) cuenta.recuperados++
    return true
  }

  // ---------- Piezas ----------
  const nueva = ({ clave, codigo, modo, liga, reglas, creada, lados }) => ({ clave, codigo, modo, liga, reglas, creada, lados, id: null, g: null, vistas: [], cerrado: 0, fuera: [0, 0], total: [0, 0], listo: [0, 0], nadie: 0, quienes: '', revancha: [false, false], fallos: 0 })
  function poner(s) {
    salas.set(s.clave, s)
    for (const l of s.lados) if (l?.id) enSala.set(l.id, s)
    cuenta.pico = Math.max(cuenta.pico, salas.size)
  }
  function quitar(s, motivo) {
    salas.delete(s.clave)
    // A quien seguía dentro se le dice por qué ya no hay sala.
    for (const l of s.lados)
      if (l?.id && enSala.get(l.id) === s) {
        enSala.delete(l.id)
        const j = jugadores.get(l.id)
        if (j) j.cierre = motivo
      }
    for (const k of [s.clave, s.id]) if (k) pasadas.set(k, motivo)
    while (pasadas.size > 2000) pasadas.delete(pasadas.keys().next().value)
    avisar(s.lados.filter((l) => l?.id).map((l) => l.id))
  }
  const conectado = (l) => !!l && (!l.id || jugadores.get(l.id)?.abiertas > 0)
  const personas = (s) => [0, 1].filter((l) => s.lados[l]?.id)
  const avisa = (s) => avisar(personas(s).map((l) => s.lados[l].id))
  const enJuego = (s) => !!s?.g && s.g.fase !== 'fin'
  // Salas que se pueden quitar si hace falta sitio: combates acabados que ya nadie mira (o de hace rato) y los de la máquina que alguien dejó a medias.
  const sobra = (s) => {
    const t = tiempo(),
      nadie = !personas(s).some((l) => conectado(s.lados[l]))
    if (s.g?.fase === 'fin') return nadie || t > s.cerrado + 3 * MIN
    return s.modo === 'ia' && enJuego(s) && nadie && s.nadie > 3 * MIN
  }
  function hazSitio() {
    if (salas.size < TOPES.salas) return
    const s = [...salas.values()].filter(sobra).sort((a, b) => (a.cerrado || Infinity) - (b.cerrado || Infinity))[0]
    if (!s) return
    if (s.g.fase === 'fin') return quitar(s, 'terminado')
    // El de la máquina no se pierde: quien lo dejó lleva su copia y, al volver, sigue por donde iba.
    salas.delete(s.clave)
    for (const l of s.lados) if (l?.id && enSala.get(l.id) === s) enSala.delete(l.id)
  }
  // Cuántas veces en los últimos «ms»: para que nadie cree salas sin parar ni pruebe códigos al azar.
  function frena(clave, max, ms, mensaje) {
    const t = tiempo(),
      l = (ritmo.get(clave) || []).filter((x) => t - x < ms)
    exigir(l.length < max, mensaje)
    l.push(t)
    ritmo.set(clave, l)
  }
  const falla = (j, mensaje) => {
    for (const [k, n] of [['f' + j.id, TOPES.fallos], ['fr' + j.red, TOPES.fallosRed]]) frena(k, n, MIN, 'Demasiados códigos equivocados. Espera un minuto y vuelve a probar.')
    exigir(false, mensaje)
  }

  // ---------- Combate ----------
  function empezar(s) {
    const t = tiempo()
    if (s.id) pasadas.set(s.id, 'terminado')
    Object.assign(s, { id: randomUUID(), empezado: t, cerrado: 0, fuera: [0, 0], total: [0, 0], nadie: 0, revancha: [false, false], vistas: [], fallos: 0, recuperada: false, espera: false })
    for (const l of s.lados) l.ido = false
    s.g = crear(s.lados.map((l) => l.equipo), s.reglas, t)
    cuenta.empezados++
    tras(s, 0)
  }
  // Después de cada cambio: juega la máquina si le toca, se guarda lo que se vio y se avisa a los dos.
  function tras(s, antes) {
    const { g } = s,
      t = tiempo()
    while (!s.lados[1].id && ['seleccion', 'turno', 'relevo'].includes(g.fase) && !g.pendientes[1]) {
      const { log, pasos, antes: foto, version } = g
      decidir(g, 1, version, ia(g, 1), t)
      if (g.version === version) break
      if (g.log !== log) encadenar(g, { log, pasos, antes: foto })
    }
    if (g.version !== antes) {
      s.fallos = 0
      s.vistas.push(new Uint8Array(gzipSync(JSON.stringify(vista(g)), { level: 1 }))) // copiado a su medida: gzipSync deja reservados 16 KB por turno
      s.listo = [0, 0]
      // El tiempo de decidir no empieza hasta que los dos han visto el turno, con un tope para no esperar siempre a nadie.
      if (['turno', 'relevo'].includes(g.fase)) moverInicio(g, g.abre + TIEMPOS.carga)
      if (g.fase === 'fin') {
        s.cerrado = t
        s.sello = s.copia = null
        cuenta.terminados++
        if (g.motivo === 'Abandono') cuenta.abandonos++
      } else sellar(s)
    }
    avisa(s)
  }
  // Un fallo del motor en una sala no tira el servidor ni las demás: se vuelve al principio del turno. Si se repite, se corta y se dice.
  function conCuidado(s, hacer) {
    try {
      return hacer()
    } catch (e) {
      if (e.publico) throw e
      anotar('combate', e)
      const g = s.copia && JSON.parse(s.copia).g
      if (++s.fallos < 3 && g) {
        s.g = g
        moverInicio(s.g, tiempo())
        avisa(s)
        exigir(false, 'Ha fallado algo al jugar ese turno. No se ha perdido nada: elige otra vez.')
      }
      cuenta.cortados++
      quitar(s, 'cortado')
      exigir(false, 'El combate se ha cortado por un fallo del servidor. No cuenta para nadie.')
    }
  }
  const congelar = (s, ms) => moverInicio(s.g, s.g.abre + ms)

  let ultimo = tiempo()
  function tic() {
    const t = tiempo(),
      dt = Math.max(0, t - ultimo)
    ultimo = t
    for (const s of [...salas.values()])
      try {
        vigila(s, t, dt)
      } catch (e) {
        if (!e.publico) anotar('combate', e)
      }
    for (const [id, j] of jugadores) if (!j.abiertas && !enSala.has(id) && t - j.visto > 10 * MIN) jugadores.delete(id)
    for (const [k, l] of ritmo) if (t - l.at(-1) > 10 * MIN) ritmo.delete(k)
  }
  function vigila(s, t, dt) {
    const { g } = s,
      esta = s.lados.map(conectado),
      gente = personas(s),
      quienes = esta.join()
    if (!g) {
      if (t > s.creada + TIEMPOS.sala) return quitar(s, 'caducada')
      if (s.lados[1] && esta.every(Boolean)) return conCuidado(s, () => empezar(s))
      if (s.quienes !== quienes) (s.quienes = quienes), avisa(s)
      return
    }
    if (g.fase === 'fin') {
      if (t > s.cerrado + TIEMPOS.acabado) return quitar(s, 'terminado')
      if (s.quienes !== quienes) (s.quienes = quienes), avisa(s)
      return
    }
    // Nadie delante: el combate se queda parado hasta que vuelva alguien.
    if (!gente.some((l) => esta[l])) {
      s.nadie += dt
      congelar(s, dt)
      s.quienes = quienes
      if (s.nadie > (gente.length > 1 ? TIEMPOS.nadie : TIEMPOS.maquina)) quitar(s, 'cortado'), cuenta.cortados++
      return
    }
    s.nadie = 0
    let parado = false
    for (const l of gente) {
      if (esta[l]) {
        s.fuera[l] = 0
        continue
      }
      s.fuera[l] += dt
      s.total[l] += dt
      if (s.fuera[l] >= TIEMPOS.ausente || s.total[l] >= TIEMPOS.ausencias)
        return conCuidado(s, () => {
          const antes = g.version
          abandonar(g, l, t)
          tras(s, antes)
        })
      if (s.espera || !g.pendientes[l]) parado = true
    }
    // Un corte de un par de segundos (recargar, cambiar de red) no se anuncia al rival.
    if (s.quienes !== quienes && gente.every((l) => esta[l] || s.fuera[l] > 2500)) (s.quienes = quienes), avisa(s)
    if (parado) return congelar(s, dt)
    s.espera = false
    if (t >= g.limite)
      conCuidado(s, () => {
        const antes = g.version
        if (reloj(g, t)) tras(s, antes)
      })
  }

  // ---------- Lo que ve cada uno ----------
  function presentar(s, l) {
    const { g } = s,
      gente = personas(s),
      t = tiempo(),
      otro = 1 - l,
      fuera = enJuego(s) && gente.includes(otro) && !conectado(s.lados[otro]) && s.fuera[otro] > 2500
    const v = vista(g, l)
    // Con el reloj parado no se enseña ninguno.
    if (fuera && (s.espera || !g.pendientes[otro])) v.limite = null
    return {
      id: s.id,
      jugadores: s.lados.map((x) => ({ nombre: x.nombre, avatar: x.avatar, conectado: conectado(x) })),
      modo: s.modo,
      liga: s.liga,
      ...v,
      red: {
        sello: s.sello,
        // Hasta cuándo se espera al rival que se ha ido.
        ...(fuera ? { vuelve: t + Math.min(TIEMPOS.ausente - s.fuera[otro], TIEMPOS.ausencias - s.total[otro]) } : {}),
        ...(g.fase === 'fin' && s.modo === 'privado' ? { revancha: [s.revancha[l], s.revancha[otro]], solo: s.lados[otro].ido || !conectado(s.lados[otro]) } : {}),
      },
    }
  }
  const publico = (j) => (j.nombre ? { nombre: j.nombre, avatar: j.avatar, conectado: true } : null)
  function estado(j) {
    const s = enSala.get(j.id),
      l = s ? s.lados.findIndex((x) => x?.id === j.id) : -1,
      otro = s && !s.g && s.lados[1 - l]
    return {
      yo: publico(j),
      invitaciones: [],
      solicitudes: 0,
      ...(!s && j.cierre ? { cierre: j.cierre } : {}),
      combate: s?.g ? presentar(s, l) : null,
      sala:
        s && !s.g
          ? {
              codigo: s.codigo,
              modo: s.modo,
              liga: s.liga,
              reglas: s.reglas,
              caduca: s.creada + TIEMPOS.sala,
              mia: l === 0,
              amigo: otro ? { nombre: otro.nombre, avatar: otro.avatar, conectado: conectado(otro) } : null,
              red: { sello: s.sello },
            }
          : null,
    }
  }

  // ---------- Entrar ----------
  function alinear(liga, datos) {
    if (liga === 'aleatorio') return generar()
    exigir(Array.isArray(datos), 'Elige un equipo que valga para ' + MODOS[liga])
    const eq = validar(datos),
      mal = fallosModo(liga, eq)
    exigir(!mal.length, 'Este equipo no vale para ' + MODOS[liga] + ' · ' + mal.join(' · '))
    return eq
  }
  const limpia = (c) => {
    exigir(typeof c === 'string' && c.length < 40, 'Escribe el código de la sala.')
    return c.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
  }
  function buscar(j, codigo) {
    const c = limpia(codigo),
      s = salas.get(c)
    if (s?.codigo) {
      exigir(s.g?.fase !== 'fin', 'Esa sala ya se ha cerrado. Pide a tu amigo que cree otra.')
      exigir(s.lados[0].id !== j.id, 'Es tu propia sala. Pásale el código a tu amigo.')
      if (s.lados[1]?.id === j.id) return s
      exigir(!s.g && (!s.lados[1] || seFue(s.lados[1])), 'Esa sala está llena: ya hay dos personas dentro.')
      return s
    }
    const paso = pasadas.get(c)
    falla(j, paso === 'caducada' ? 'Esa sala ha caducado. Pide a tu amigo que cree otra.' : paso ? 'Esa sala ya se ha cerrado. Pide a tu amigo que cree otra.' : 'No hay ninguna sala con ese código. Revísalo o pide otro a tu amigo.')
  }
  // Entró, se marchó antes de empezar y no ha vuelto: su sitio queda libre para otro.
  const seFue = (l) => !conectado(l) && tiempo() - (jugadores.get(l.id)?.visto || 0) > TIEMPOS.hueco
  // Suelta la sala anterior si se puede: la que esperaba se cierra y la terminada se deja.
  function libera(j) {
    const s = enSala.get(j.id)
    if (!s) return
    exigir(!enJuego(s), 'Ya estás en un combate. Termínalo o ríndete antes de empezar otro.')
    if (!s.g && s.lados[0].id !== j.id) {
      s.lados[1] = null
      enSala.delete(j.id)
      sellar(s)
      return avisa(s)
    }
    if (!s.g) return quitar(s, 'cerrada')
    const l = s.lados.findIndex((x) => x.id === j.id)
    s.lados[l].ido = true
    enSala.delete(j.id)
    if (personas(s).every((k) => s.lados[k].ido)) quitar(s, 'terminado')
    else avisa(s)
  }
  const ficha = (j, equipo) => ({ id: j.id, nombre: j.nombre, avatar: j.avatar, equipo })
  function entrar(j, d) {
    j.cierre = null
    if (d.codigo !== undefined) {
      const s = buscar(j, d.codigo)
      if (s.lados[1]?.id === j.id) return // la misma petición repetida por un corte
      const equipo = alinear(s.liga, d.equipo)
      libera(j)
      const yo = ficha(j, equipo)
      // Dos con el mismo nombre no se distinguirían en las frases del combate.
      if (yo.nombre.toLowerCase() === s.lados[0].nombre.toLowerCase()) yo.nombre = [...yo.nombre].slice(0, 18).join('') + '_2'
      if (s.lados[1]) enSala.delete(s.lados[1].id)
      s.lados[1] = yo
      enSala.set(j.id, s)
      if (conectado(s.lados[0])) return conCuidado(s, () => empezar(s))
      // Quien la creó está fuera (compartiendo el enlace, casi siempre): empieza en cuanto vuelva.
      sellar(s)
      return avisa(s)
    }
    const { modo, liga = 'aleatorio' } = d
    exigir(['privado', 'ia'].includes(modo) && Object.hasOwn(MODOS, liga), 'Ese modo todavía no está abierto.')
    const previa = enSala.get(j.id)
    // Dos toques seguidos, o dos pestañas: sigue valiendo la sala que ya hay.
    if (previa && !previa.g && previa.modo === 'privado' && modo === 'privado' && previa.lados[0].id === j.id) return
    // Contra la máquina, la misma petición repetida por un corte: el combate ya ha empezado y es ese.
    if (modo === 'ia' && enJuego(previa) && previa.modo === 'ia' && tiempo() - previa.empezado < 45000) return
    const guiado = modo === 'ia' && d.guiado === true
    const reglas = guiado ? { hoja: 'OTS', bo: 1, seleccion: 300, turno: 300, duracion: 3600, propio: 3600, libre: true, guiado: true } : opciones(d, false)
    let rival = null
    if (modo === 'ia' && !guiado) {
      // Un solo nivel, el intermedio: Difícil cuesta mucho más servidor. Quien tenga la página de antes y pida otro, juega con este.
      reglas.dificultad = 'medio'
      reglas.libre = true
      if (d.comunidad) {
        rival = validar(d.comunidad)
        exigir(!fallosModo(liga, rival).length, 'Rival incompatible con el modo')
        reglas.comunidad = true
      }
    }
    // Revancha contra la máquina con equipo al azar: se repite el que se acaba de usar.
    const repite = modo === 'ia' && liga === 'aleatorio' && previa?.id && previa.id === d.revancha && previa.lados[0].equipo
    const equipo = guiado ? GUIADO[0] : repite || alinear(liga, d.equipo)
    exigir(!enJuego(previa), 'Ya estás en un combate. Termínalo o ríndete antes de empezar otro.')
    const vivas = [...salas.values()].filter((s) => s !== previa && !sobra(s)),
      libres = TOPES.salas - vivas.length
    if (libres <= 0) {
      anotar('lleno')
      exigir(false, 'Ahora mismo hay muchísima gente jugando. Prueba otra vez en unos minutos.')
    }
    if (modo === 'ia') exigir(libres > reserva(vivas.filter((s) => s.modo === 'privado').length), 'Ahora mismo hay muchísima gente jugando contra la máquina. Prueba otra vez en unos minutos.')
    const muchas = 'Has creado muchas salas seguidas. Espera unos minutos.'
    frena('s' + j.id, modo === 'ia' ? 20 : TOPES.creadas, 10 * MIN, muchas)
    frena('sr' + j.red, TOPES.creadasRed, 10 * MIN, muchas)
    libera(j)
    hazSitio()
    let codigo = null
    if (modo === 'privado')
      do codigo = Array.from({ length: 6 }, () => LETRAS[randomInt(LETRAS.length)]).join('')
      while (salas.has(codigo) || pasadas.has(codigo))
    const s = nueva({ clave: codigo || randomUUID(), codigo, modo, liga, reglas, creada: tiempo(), lados: [ficha(j, equipo), null] })
    if (modo === 'ia') s.lados[1] = { ...MAQUINA, equipo: guiado ? GUIADO[1] : rival || generar(liga) }
    poner(s)
    cuenta.creadas++
    if (modo === 'ia') conCuidado(s, () => empezar(s))
    else sellar(s)
  }

  // ---------- Órdenes de la página ----------
  // Lo que llega se comprueba siempre: la página no manda ni vida ni daño, solo qué se quiere hacer, y el motor rechaza lo imposible.
  function ejecutar(op, j, d = {}) {
    exigir(d && typeof d === 'object' && !Array.isArray(d))
    j.visto = tiempo()
    if (op === 'alta') {
      const nombre = nombreDe(d.nombre)
      exigir(nombre, 'Usa de 2 a 20 letras, números o espacios')
      exigir(avatarValido(d.avatar), 'Elige un avatar')
      Object.assign(j, { nombre, avatar: avatarDe(d.avatar) })
      return estado(j)
    }
    if (op === 'generar') return generar()
    if (op === 'sala') {
      const s = buscar(j, d.codigo)
      return { codigo: s.codigo, nombre: s.lados[0].nombre, avatar: s.lados[0].avatar, conectado: conectado(s.lados[0]), liga: s.liga, reglas: s.reglas }
    }
    if (op === 'estado') return estado(j)
    exigir(j.nombre, 'Elige tu nombre primero')
    const s = enSala.get(j.id),
      l = s?.g ? s.lados.findIndex((x) => x?.id === j.id) : -1,
      { g } = s || {}
    switch (op) {
      case 'entrar':
        entrar(j, d)
        break
      case 'cancelarSala':
        if (s && !s.g) libera(j)
        break
      case 'dejar':
        if (s && !enJuego(s)) libera(j)
        break
      case 'orden': {
        exigir(g && d.id === s.id, 'Ese combate ya no está en marcha.')
        // Una orden repetida por un corte (o el mismo botón tocado dos veces) no cuenta dos veces: se contesta cómo va el combate.
        if (d.version !== g.version || g.fase === 'fin' || (d.orden !== null && g.pendientes[l]) || (d.orden === null && !g.pendientes[l])) break
        const malas = 'o' + j.id,
          recientes = (ritmo.get(malas) || []).filter((x) => tiempo() - x < 10000)
        exigir(recientes.length < 10, 'Demasiados intentos seguidos. Espera unos segundos.')
        conCuidado(s, () => {
          const t = tiempo(),
            antes = g.version
          // Quien contesta antes de que acabe la espera ya lo ha visto.
          if (t < g.abre) s.listo[l] = g.version
          if (!reloj(g, t))
            try {
              decidir(g, l, d.version, d.orden, t)
            } catch (e) {
              ritmo.set(malas, [...recientes, t])
              throw e
            }
          if (g.version !== antes) tras(s, antes)
          // El rival no se entera de que ya has decidido: solo se avisa a tus otras pestañas.
          else avisar([j.id])
        })
        break
      }
      case 'listo':
        if (g && d.id === s.id && d.version === g.version && s.listo[l] !== g.version) {
          s.listo[l] = g.version
          if (tiempo() < g.abre && !s.espera && personas(s).every((k) => s.listo[k] === g.version)) {
            moverInicio(g, tiempo())
            avisa(s)
          }
        }
        return null
      case 'rendir':
        exigir(enJuego(s) && d.id === s.id, 'Ese combate ya no está en marcha.')
        conCuidado(s, () => {
          const antes = g.version
          rendir(g, l, tiempo())
          tras(s, antes)
        })
        break
      case 'revancha':
        exigir(g?.fase === 'fin' && d.id === s.id && s.modo === 'privado', 'Ese combate ya no está en marcha.')
        exigir(!s.lados[1 - l].ido && conectado(s.lados[1 - l]), 'Tu rival ya se ha ido. Crea otra sala y pásale el enlace.')
        s.revancha[l] = true
        if (s.revancha.every(Boolean)) {
          if (s.liga === 'aleatorio') for (const x of s.lados) x.equipo = generar()
          conCuidado(s, () => empezar(s))
        } else avisa(s)
        break
      case 'repeticion':
        exigir(g?.fase === 'fin' && d.id === s.id, 'Esa repetición ya no está guardada.')
        return { jugadores: s.lados.map(({ nombre, avatar }) => ({ nombre, avatar })), pasos: s.vistas.map((x) => JSON.parse(gunzipSync(x))) }
      default:
        exigir(false, 'Todavía no está abierto.')
    }
    return estado(j)
  }

  // Alguien abre la página. La clave la inventa su navegador y no sale de aquí: con ella vuelve a su sala al recargar.
  function sesion(d, red = '') {
    exigir(typeof d?.invitado === 'string' && /^[\w-]{20,80}$/.test(d.invitado), 'No se pudo entrar. Recarga la página.')
    if (d.protocolo !== PROTOCOLO)
      throw Object.assign(Error(d.protocolo > PROTOCOLO ? 'El servidor se está actualizando. Prueba otra vez en un minuto.' : 'Hay una versión nueva de la página. Recárgala para jugar.'), { publico: true, codigo: d.protocolo > PROTOCOLO ? 503 : 426 })
    const id = resumen(d.invitado),
      j = jugadores.get(id) || { id, abiertas: 0, visto: 0 }
    j.red = red
    j.visto = tiempo()
    const nombre = nombreDe(d.nombre)
    if (nombre && avatarValido(d.avatar)) Object.assign(j, { nombre, avatar: avatarDe(d.avatar) })
    jugadores.set(id, j)
    const vuelve = d.sello ? recuperar(j, d.sello) : false
    const s = enSala.get(id)
    // El nombre que se ve en el combate es el que tenía al entrar.
    return { j, corte: !!d.sello && !s && !vuelve }
  }
  return {
    jugadores,
    salas,
    cuenta,
    sesion,
    ejecutar,
    estado,
    tic,
    // Se llama por cada pestaña que se abre o se cierra.
    entra(j) {
      j.abiertas++
      j.visto = tiempo()
      const s = enSala.get(j.id)
      if (s) vigila(s, tiempo(), 0)
    },
    sale(j) {
      j.abiertas = Math.max(0, j.abiertas - 1)
      j.visto = tiempo()
    },
    resumen() {
      const l = [...salas.values()]
      return {
        esperando: l.filter((s) => !s.g).length,
        conAmigo: l.filter((s) => enJuego(s) && s.modo === 'privado').length,
        maquina: l.filter((s) => enJuego(s) && s.modo === 'ia').length,
        conectados: [...jugadores.values()].filter((j) => j.abiertas).length,
        tope: TOPES.salas,
        ...cuenta,
      }
    },
  }
}
