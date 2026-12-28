import { createServer } from 'node:http'
import { gzipSync } from 'node:zlib'
import { WebSocketServer } from 'ws'
import { servicio } from './servicio.mjs'
import { avatares, exigir } from './catalogo.mjs'
import { REGULACION } from './motor.mjs'
import { PROTOCOLO, crearSalas } from './salas.mjs'
import { monitorEventLoopDelay } from 'node:perf_hooks'

const operaciones = new Set(
  'alta avatar perfil ranking amigos amistad equipos generar validar guardar duplicar eliminar estado entrar cancelarSala orden rendir directos observar repeticion linea rechazar'.split(
    ' ',
  ),
)
export async function verificar(token, config) {
  exigir(typeof token === 'string' && token.length < 12000, 'Sesión incorrecta')
  const r = await fetch(config.supabase + '/auth/v1/user', {
    headers: { apikey: config.publica, Authorization: 'Bearer ' + token },
    signal: AbortSignal.timeout(12000),
  })
  if (!r.ok) throw Object.assign(Error('Vuelve a iniciar sesión'), { publico: true, codigo: 401 })
  const u = await r.json()
  exigir(u.id && u.email_confirmed_at && !u.is_anonymous, 'Confirma el correo para continuar')
  const { exp } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'))
  exigir(exp * 1000 > Date.now(), 'Sesión caducada')
  return { cuenta: u.id, vence: exp * 1000 }
}
// Showdown no deja que otra web lea sus equipos compartidos: el servidor los pide y los devuelve sin guardarlos.
// La dirección es fija y solo entran el número y la clave del enlace.
const ENLACE = /^\/equipo-showdown\?id=(\d{1,12})(?:&clave=(\w{1,40}))?$/
export async function equipoShowdown(url, pedir = fetch) {
  const [, id, clave = ''] = ENLACE.exec(url)
  const r = await pedir(
    `https://teams.pokemonshowdown.com/api/getteam?full=1&teamid=${id}&password=${clave}`,
    { signal: AbortSignal.timeout(10000) },
  )
  const texto = await r.text()
  if (!r.ok || texto.length > 60000) throw Error('Respuesta de Showdown no válida')
  const { team, title } = JSON.parse(texto.replace(/^\]/, ''))
  return { team: team ? String(team) : null, title: String(title || '').slice(0, 100) }
}
// Repetición compartida con un enlace. Solo entra el identificador; el resto de la dirección no vale.
const REPETICION = /^\/repeticion\?id=([\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})$/
// Los fallos, contados para quien no programa. Se ven en /estado (estado-combates.html).
const FALLOS = {
  base: 'No se pudo hablar con la base de datos de las cuentas. Las salas con código siguen funcionando.',
  cuentas: 'Falló una petición de alguien con cuenta.',
  reloj: 'Falló el reloj de los combates con cuenta. Se vuelve a intentar solo.',
  repeticion: 'No se pudo abrir una repetición compartida.',
  combate: 'Falló un turno de un combate con código. Se volvió al principio de ese turno.',
  sala: 'Falló una petición de una sala con código.',
  lleno: 'Se llegó al máximo de salas a la vez y alguien no pudo crear la suya.',
  conexiones: 'Se llegó al máximo de personas conectadas y alguien no pudo entrar.',
}
const MAX_CONEXIONES = 1500
export async function abrir({ transaccion, config, identificar = verificar, tiempo = Date.now, secreto }) {
  const encendido = tiempo(),
    origenes = [].concat(config.origen)
  let ultimoFallo = null,
    fallos = 0
  function anotar(clave, e) {
    fallos++
    ultimoFallo = { texto: FALLOS[clave] || FALLOS.sala, cuando: tiempo(), clave }
    // El detalle técnico va solo al registro de Render, nunca a la página de estado.
    console.error(FALLOS[clave] || clave, e?.code || e?.stack || '')
  }
  const retraso = monitorEventLoopDelay({ resolution: 20 })
  retraso.enable()
  const http = createServer((req, res) => {
    const permitida = origenes.includes(req.headers.origin)
    if (permitida) res.setHeader('Access-Control-Allow-Origin', req.headers.origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Type', 'application/json')
    if (permitida && req.method === 'GET' && ENLACE.test(req.url)) {
      equipoShowdown(req.url)
        .then((e) => res.end(JSON.stringify(e)))
        .catch(() => {
          res.writeHead(502)
          res.end('{}')
        })
      return
    }
    const rep = permitida && req.method === 'GET' && REPETICION.exec(req.url)?.[1]
    if (rep) {
      publica(rep)
        .then((b) => {
          if (b === null) res.writeHead(404)
          else if (/\bgzip\b/.test(req.headers['accept-encoding'] || '')) res.setHeader('Content-Encoding', 'gzip')
          res.end(b === null ? '{}' : /\bgzip\b/.test(req.headers['accept-encoding'] || '') ? b.gzip : b.texto)
        })
        .catch((e) => {
          if (!e.muchas) anotar('repeticion', e)
          res.writeHead(e.muchas ? 429 : 500)
          res.end('{}')
        })
      return
    }
    // Cómo va todo, sin nombres ni códigos de nadie.
    if (req.url === '/estado' && req.method === 'GET') {
      const lento = Math.round(retraso.percentile(99) / 1e6)
      retraso.reset()
      return res.end(JSON.stringify({ ahora: tiempo(), encendido, version: process.env.RENDER_GIT_COMMIT?.slice(0, 7), salas: salas.resumen(), cuentas: baseLista, memoria: Math.round(process.memoryUsage().rss / 1048576), lento, fallos, ultimoFallo }))
    }
    if (req.url !== '/salud' || req.method !== 'GET') {
      res.writeHead(404)
      res.end('{}')
      return
    }
    res.end(JSON.stringify({ listo: true, protocolo: PROTOCOLO, cuentas: baseLista, version: process.env.RENDER_GIT_COMMIT?.slice(0, 7), regulacion: REGULACION, supabase: config.supabase, publica: config.publica }))
  })
  const wss = new WebSocketServer({
    server: http,
    path: '/jugar',
    maxPayload: 32768,
    // El catálogo de Pokémon reales pesa unos 260 KB: se comprime al enviarlo.
    perMessageDeflate: { threshold: 4096, serverMaxWindowBits: 13, zlibDeflateOptions: { memLevel: 6 } }, // con lo de serie, cada conexión se quedaba con 256 KB; así, con 64
    verifyClient: ({ origin }) => origenes.includes(origin),
  })
  const enviar = (w, d) => {
    if (w.readyState === 1) w.send(JSON.stringify({ ...d, ahora: tiempo() }))
  }
  // Render cobra (o corta) por lo que sale del servidor: a cada conexión no se le repite ni la copia cifrada ni un estado que ya tiene.
  function aligera(w, datos) {
    if (!datos || !('combate' in datos)) return datos
    const red = (datos.combate || datos.sala)?.red
    if (red?.sello) {
      if (red.sello === w.sello) red.sello = '='
      else w.sello = red.sello
    }
    const igual = JSON.stringify(datos)
    if (igual === w.estado) return '='
    // Lo que recuerda va siempre sin la copia, para que el siguiente se compare bien.
    w.estado = red?.sello ? JSON.stringify(datos, (k, v) => (k === 'sello' && v ? '=' : v)) : igual
    return datos
  }
  // Quién tiene Combates abierto y quién se ha puesto en línea. Vive en memoria: hay una sola instancia y al reconectar se vuelve a decir.
  const desde = tiempo()
  const presentes = () => {
    const todos = new Set(),
      linea = new Set()
    for (const w of wss.clients)
      if (w.usuario && w.readyState === 1) {
        todos.add(w.usuario)
        if (w.linea) linea.add(w.usuario)
      }
    return { todos, linea, desde }
  }
  // Varios cambios seguidos dan un solo aviso.
  let avisoLinea
  const cambiaLinea = () => {
    avisoLinea ??= setTimeout(() => {
      avisoLinea = null
      for (const w of wss.clients) if (w.usuario) enviar(w, { evento: 'actualizar' })
    }, 1000)
  }
  const ejecutar = servicio(
    transaccion,
    (cambios) => {
      for (const w of wss.clients)
        if (w.usuario && (cambios.has(w.usuario) || cambios.has(w.observado)))
          enviar(w, { evento: 'actualizar' })
    },
    tiempo,
    presentes,
  )
  // Las últimas repeticiones pedidas se guardan en memoria: un enlace que se comparte mucho no vuelve a la base cada vez.
  const guardadas = new Map()
  let ventana = 0,
    pedidas = 0
  async function publica(id) {
    if (guardadas.has(id)) return guardadas.get(id)
    if (tiempo() - ventana > 10000) (ventana = tiempo()), (pedidas = 0)
    if (++pedidas > 40) throw Object.assign(Error('Demasiadas'), { muchas: true })
    const r = await ejecutar('publica', null, { id })
    if (!r) return null
    const texto = JSON.stringify(r),
      b = { texto, gzip: gzipSync(texto) }
    guardadas.set(id, b)
    if (guardadas.size > 20) guardadas.delete(guardadas.keys().next().value)
    return b
  }
  // Salas por código: a cada uno se le manda su versión del combate en todas las pestañas que tenga abiertas.
  const pestanas = new Map() // id del jugador → sus conexiones
  const salas = crearSalas({
    tiempo,
    anotar,
    secreto,
    avisar(ids) {
      for (const id of ids) {
        const l = pestanas.get(id)
        if (!l?.size) continue
        for (const w of l) {
          const datos = aligera(w, salas.estado(salas.jugadores.get(id)))
          if (datos !== '=') enviar(w, { evento: 'estado', datos })
        }
      }
    },
  })
  const ticSalas = setInterval(() => salas.tic(), 1000)
  // La base de datos solo hace falta para las cuentas. Si tarda o falla, el servidor abre igual y lo sigue intentando.
  let baseLista = false,
    cerrado = false,
    reintento
  const base = (async () => {
    while (!cerrado)
      try {
        await ejecutar('inicializar')
        await ejecutar('reloj')
        baseLista = true
        return
      } catch (e) {
        anotar('base', e)
        await new Promise((ok) => (reintento = setTimeout(ok, 20000)))
      }
  })()
  const conBase = () =>
    baseLista ||
    Promise.race([base, new Promise((_, no) => setTimeout(() => no(Object.assign(Error('Las cuentas no están disponibles ahora mismo. Prueba en unos minutos.'), { publico: true })), 12000).unref())])
  let ocupado = false
  const tick = setInterval(async () => {
    // Sin nadie con cuenta conectado no hay nada que mover: lo pendiente se pone al día en cuanto entra alguien.
    if (ocupado || !baseLista || ![...wss.clients].some((w) => w.cuenta)) return
    ocupado = true
    try {
      await ejecutar('reloj')
    } catch (e) {
      anotar('reloj', e)
    } finally {
      ocupado = false
    }
  }, 2000)
  // Tres avisos sin respuesta (unos 15 s) y se da por ido.
  const ping = setInterval(() => {
    for (const w of wss.clients) {
      if (++w.callado > 3 || w.vence < Date.now()) w.terminate()
      else w.ping()
    }
  }, 5000)
  wss.on('connection', (w, req) => {
    // Render va detrás de Cloudflare, que dice aquí desde dónde se conecta cada uno.
    w.red = String(req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress || '').trim().slice(0, 60)
    w.callado = 0
    w.vence = Date.now() + 20000
    w.on('pong', () => (w.callado = 0))
    w.on('error', () => w.terminate())
    if (wss.clients.size > MAX_CONEXIONES) {
      anotar('conexiones')
      return w.close(1013, 'Lleno')
    }
    w.on('close', () => {
      if (w.linea) cambiaLinea()
      if (!w.invitado) return
      const l = pestanas.get(w.invitado.id)
      l?.delete(w)
      if (!l?.size) pestanas.delete(w.invitado.id)
      salas.sale(w.invitado)
    })
    let cola = Promise.resolve(),
      inicio = Date.now(),
      cantidad = 0
    w.on('message', (raw) => {
      w.callado = 0
      if (Date.now() - inicio > 10000) {
        inicio = Date.now()
        cantidad = 0
      }
      if (++cantidad > 100) {
        w.close(1008, 'Demasiadas peticiones')
        return
      }
      cola = cola.then(async () => {
        if (w.readyState !== 1) return
        let n
        try {
          const msg = JSON.parse(raw.toString())
          n = msg.n
          exigir(Number.isSafeInteger(n))
          const { op, d } = msg
          if (op === 'pulso') return enviar(w, { n, datos: null })
          if (op === 'sesion' && d?.invitado !== undefined) {
            exigir(!w.cuenta && !w.invitado, 'Sesión ya abierta')
            const { j, corte } = salas.sesion(d, w.red)
            w.invitado = j
            w.vence = Infinity
            if (!pestanas.has(j.id)) pestanas.set(j.id, new Set())
            pestanas.get(j.id).add(w)
            salas.entra(j)
            w.estado = null // la primera respuesta va siempre entera
            const datos = aligera(w, salas.estado(j))
            return enviar(w, { n, datos: { ...datos, corte, avatares } })
          }
          if (w.invitado) return enviar(w, { n, datos: aligera(w, salas.ejecutar(op, w.invitado, d)) })
          await conBase()
          if (op === 'sesion') {
            const { cuenta, vence } = await identificar(d?.token, config)
            exigir(!w.cuenta || w.cuenta === cuenta)
            Object.assign(w, { cuenta, vence })
          } else exigir(operaciones.has(op) && w.cuenta && Date.now() < w.vence, 'Operación no disponible')
          if (op === 'linea') {
            exigir(w.usuario && typeof d?.activo === 'boolean')
            // Vale para todas las pestañas y aparatos de esa persona.
            if (presentes().linea.has(w.usuario) !== d.activo) cambiaLinea()
            for (const x of wss.clients) if (x.usuario === w.usuario) x.linea = d.activo
          }
          const datos = await ejecutar(op, w.cuenta, d)
          if (op === 'sesion' || op === 'alta') {
            w.usuario = datos.id
            w.linea = presentes().linea.has(datos.id)
            delete datos.id
          }
          if (op === 'observar') w.observado = datos.id
          enviar(w, { n, datos })
        } catch (e) {
          if (!e.publico) anotar(w.invitado ? 'sala' : 'cuentas', e)
          enviar(w, {
            n,
            error: e.publico ? e.message : 'No se pudo completar la operación',
            codigo: e.codigo,
          })
        }
      })
    })
  })
  return {
    http,
    ejecutar,
    conexiones: () => [...wss.clients], // solo para las pruebas
    salas,
    base,
    cerrar: async () => {
      cerrado = true
      retraso.disable()
      clearTimeout(reintento)
      clearInterval(ticSalas)
      clearInterval(tick)
      clearInterval(ping)
      clearTimeout(avisoLinea)
      for (const w of wss.clients) w.terminate()
      wss.close()
      await new Promise((resolve) => http.close(resolve))
    },
  }
}
