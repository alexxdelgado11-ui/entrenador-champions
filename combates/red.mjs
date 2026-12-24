import { createServer } from 'node:http'
import { gzipSync } from 'node:zlib'
import { WebSocketServer } from 'ws'
import { servicio } from './servicio.mjs'
import { exigir } from './catalogo.mjs'
import { REGULACION } from './motor.mjs'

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
export async function abrir({ transaccion, config, identificar = verificar, tiempo = Date.now }) {
  const http = createServer((req, res) => {
    const permitida = req.headers.origin === config.origen
    if (permitida) res.setHeader('Access-Control-Allow-Origin', config.origen)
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
          if (!e.muchas) console.error('Repetición', e.code || e.name)
          res.writeHead(e.muchas ? 429 : 500)
          res.end('{}')
        })
      return
    }
    if (req.url !== '/salud' || req.method !== 'GET') {
      res.writeHead(404)
      res.end('{}')
      return
    }
    res.end(JSON.stringify({ listo: true, version: process.env.RENDER_GIT_COMMIT?.slice(0, 7), regulacion: REGULACION, supabase: config.supabase, publica: config.publica }))
  })
  const wss = new WebSocketServer({
    server: http,
    path: '/jugar',
    maxPayload: 32768,
    // El catálogo de Pokémon reales pesa unos 260 KB: se comprime al enviarlo.
    perMessageDeflate: { threshold: 4096 },
    verifyClient: ({ origin }) => origin === config.origen,
  })
  const enviar = (w, d) => {
    if (w.readyState === 1) w.send(JSON.stringify({ ...d, ahora: tiempo() }))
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
  await ejecutar('inicializar')
  await ejecutar('reloj')
  let ocupado = false
  const tick = setInterval(async () => {
    if (ocupado) return
    ocupado = true
    try {
      await ejecutar('reloj')
    } catch (e) {
      console.error('Fallo del reloj', e.code)
    } finally {
      ocupado = false
    }
  }, 2000)
  const ping = setInterval(() => {
    for (const w of wss.clients) {
      if (!w.vivo || w.vence < Date.now()) w.terminate()
      else {
        w.vivo = false
        w.ping()
      }
    }
  }, 20000)
  wss.on('connection', (w) => {
    w.vivo = true
    w.vence = Date.now() + 20000
    w.on('pong', () => (w.vivo = true))
    w.on('error', () => w.terminate())
    w.on('close', () => w.linea && cambiaLinea())
    let cola = Promise.resolve(),
      inicio = Date.now(),
      cantidad = 0
    w.on('message', (raw) => {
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
          if (!e.publico) console.error('Error de operación', e.code || e.name)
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
    cerrar: async () => {
      clearInterval(tick)
      clearInterval(ping)
      clearTimeout(avisoLinea)
      for (const w of wss.clients) w.terminate()
      wss.close()
      await new Promise((resolve) => http.close(resolve))
    },
  }
}
