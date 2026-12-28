// Salas por código con dos navegadores de verdad: uno en móvil y otro en ordenador, cada uno con su manera de ver el combate.
// Simula los fallos de la vida real y comprueba que las dos pantallas acaban enseñando lo mismo.
//   CHROMIUM=ruta node navegador-salas.mjs caso [caso…]      (sin casos, todos seguidos)
//   VISTA=zafiro,revolution   qué vista usa cada uno (2d de serie)      FOTOS=carpeta   guarda capturas
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { mkdirSync, readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
import { abrir } from './red.mjs'
import { TIEMPOS } from './salas.mjs'

const origen = 'http://combates.prueba',
  secreto = randomBytes(32),
  VISTA = (process.env.VISTA || '2d,2d').split(','),
  FOTOS = process.env.FOTOS
if (FOTOS) mkdirSync(FOTOS, { recursive: true })
const cfg = { origen, supabase: 'https://demo.invalid', publica: 'sb_publishable_demo' }
let app, puerto
const arranca = async () => {
  app = await abrir({ transaccion: async () => {}, config: cfg, secreto })
  await new Promise((ok) => app.http.listen(puerto || 0, '127.0.0.1', ok))
  puerto = app.http.address().port
  app.corta = (nombre) => app.conexiones().forEach((w) => w.invitado?.nombre === nombre && w.terminate())
}
await arranca()
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: [...(process.env.GPU || VISTA.every((v) => v === '2d') ? [] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] })
const TOPE = +process.env.TOPE || 80 // segundos por caso; en 3D un combate entero necesita más
const errores = []
let nFoto = 0
// combates-config.js de verdad (cerrado al público) con una clave conocida y el servidor de la prueba.
const CLAVE = 'clave-de-prueba'
const cerrada = () => {
  const s = readFileSync(new URL('../combates-config.js', import.meta.url), 'utf8').replaceAll('\r', ''),
    huella = Function('return ' + /const huella = (\(t\) => \{[\s\S]*?\n  \})/.exec(s)[1])()
  assert(/COMBATES_CERRADOS = (true|false)/.test(s))
  return s.replace(/COMBATES_CERRADOS = \w+/, 'COMBATES_CERRADOS = true').replace(/HUELLA_PRUEBA = '\w*'/, "HUELLA_PRUEBA = '" + huella(CLAVE) + "'").replace(/SERVIDOR_COMBATES = '[^']*'/, "SERVIDOR_COMBATES = 'http://127.0.0.1:" + puerto + "'")
}
async function aparato(nombre, { pc = false, vista = '2d', viejo = false, cierre = false, ancho } = {}) {
  const ctx = await nav.newContext({ viewport: ancho || (pc ? { width: 1200, height: 760 } : { width: 390, height: 760 }), isMobile: !pc, hasTouch: !pc, locale: 'es-ES' })
  await ctx.addInitScript((v) => {
    if (!location.protocol.startsWith('http')) return
    localStorage.setItem('ec-instala', '"no"')
    if (!localStorage.getItem('ec-combates-ajustes')) localStorage.setItem('ec-combates-ajustes', JSON.stringify({ anim: 'rapida', vista: v, musica: false, efectos: false }))
    window.PRUEBA3D = { fuerza: true, calidad: 'baja' }
  }, vista)
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url())
    if (u.origin === 'http://127.0.0.1:' + puerto) return r.continue()
    if (u.origin !== origen) return r.abort()
    if (cierre && u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: cerrada() })
    if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.COMBATES_PUBLICO=false;window.COMBATES_CERRADOS=false;window.SERVIDOR_COMBATES=' + JSON.stringify('http://127.0.0.1:' + puerto) })
    if (viejo && u.pathname === '/combates.js') {
      const f = await (await import('node:fs/promises')).readFile(new URL('../combates.js', import.meta.url), 'utf8')
      return r.fulfill({ contentType: 'text/javascript', body: f.replace('PROTOCOLO = 1', 'PROTOCOLO = 0') })
    }
    return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname === '/' ? '/index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
  })
  const x = { nombre, ctx }
  x.pagina = async (hash = '#combates') => {
    const p = await ctx.newPage()
    p.setDefaultTimeout(20000)
    p.on('pageerror', (e) => errores.push(nombre + ' ' + (e.stack || e.message).slice(0, 400)))
    p.on('console', (m) => m.type() === 'error' && !/Failed to load|net::|ERR_|WebSocket/.test(m.text()) && errores.push(nombre + ' ' + m.text().slice(0, 300)))
    await p.goto(origen + '/' + hash)
    return p
  }
  return x
}
const foto = async (p, n) => FOTOS && (await p.screenshot({ path: `${FOTOS}/${String(++nFoto).padStart(2, '0')}-${n}.png` }))
const nombra = async (p, n) => {
  await p.locator('#arena [name=nombre]').fill(n)
  await p.locator('[data-accion=alta]').click()
}
const crea = async (p, op = '') => {
  await p.locator('[data-ar="modo"][data-v="privado"]').click()
  await p.locator('[data-ar="liga"][data-v="aleatorio"]').click()
  if (op === 'bo3') await p.evaluate(() => { document.querySelector('.ar-pliegue:last-of-type').open = true; document.querySelector('[data-ar="bo"][data-v="3"]').click() })
  await p.locator('[data-accion=entrar]').first().click()
  await p.locator('.ar-codigo').waitFor()
  return (await p.locator('.ar-codigo').innerText()).trim()
}
const elige = async (p) => {
  await p.locator('[data-accion=elegir]').first().waitFor()
  for (const i of [0, 1, 2, 3]) await p.locator('[data-accion=elegir]').nth(i).click()
  await p.locator('[data-accion=confirmar]').click()
}
// Da órdenes con los botones hasta confirmar el turno.
const toca = async (p, { sinConfirmar } = {}) => {
  for (let k = 0; k < 12; k++) {
    const q = await p.evaluate((no) => {
      const q = (s) => [...document.querySelectorAll('#arena ' + s)].find((b) => b.offsetParent && b.getAttribute('aria-disabled') !== 'true' && !b.disabled)
      const c = q('.ar-mando [data-accion=confirmar]')
      if (c && no) return 'listo'
      const b = c || q('.ar-obj:not(.ar-obj-a)') || q('.ar-mega[aria-pressed=false]') || q('.ar-mov') || q('.ar-banco')
      if (!b) return ''
      b.click()
      return b.dataset.accion || b.dataset.ar
    }, sinConfirmar)
    if (!q) return false
    await p.waitForTimeout(60)
    if (q === 'confirmar' || q === 'listo') return true
  }
}
const quieto = (p) => p.waitForFunction(() => (document.querySelector('.ar-fin') ? 'fin' : !document.querySelector('.ar-viendo') && document.querySelector('.ar-mando .ar-mov, .ar-mando .ar-banco, .ar-mando .ar-obj, .ar-en-espera') ? 'orden' : false), null, { timeout: 60000 }).then((h) => h.jsonValue())
const sala = () => [...app.salas.salas.values()].find((s) => s.g)
// Lo que se lee en pantalla: nombre y vida de cada placa, y el turno.
const lee = (p) => p.evaluate(() => {
  const o = {}
  for (const f of ['p', 'r']) o[f] = [...document.querySelectorAll(`.ar-huds-${f} .ar-hud`)].map((h) => (h.querySelector('.ar-vida') ? [h.querySelector('.ar-placa-cab b')?.textContent, +h.querySelector('.ar-vida').getAttribute('aria-valuenow')] : null)).filter(Boolean)
  o.turno = document.querySelector('.ar-fase-v')?.textContent
  return o
})
const orden = (l) => JSON.stringify([...l].sort())
async function iguales(a, b) {
  let A, B
  for (let i = 0; i < 20; i++) {
    ;[A, B] = await Promise.all([lee(a), lee(b)])
    // Con Ilusión cada uno lee un nombre distinto: entonces basta con la vida.
    const z = sala()?.g.lados.some((l) => Object.keys(l.disfraz || {}).length) ? (l) => l.map((x) => x[1]) : (l) => l
    if (A.turno === B.turno && orden(z(A.p)) === orden(z(B.r)) && orden(z(A.r)) === orden(z(B.p))) return A
    await a.waitForTimeout(300)
  }
  assert.fail('No ven lo mismo: ' + JSON.stringify([A, B]))
}
// Lo que se lee coincide con lo que dice el servidor.
async function comoElServidor(p, l) {
  const g = sala().g
  if (g.fase !== 'turno') return
  await quieto(p)
  const v = await lee(p),
    vidas = (k) => g.lados[k].campo.filter((n) => n !== null).map((n) => g.lados[k].equipo[n].vida)
  assert.deepEqual([v.p.map((x) => x[1]).sort(), v.r.map((x) => x[1]).sort()], [vidas(l).sort(), vidas(1 - l).sort()])
}
async function pareja({ vistas = VISTA, op } = {}) {
  const A = await aparato('Movil', { vista: vistas[0] }),
    B = await aparato('Ordenador', { pc: true, vista: vistas[1] })
  const a = await A.pagina()
  await nombra(a, 'Movil')
  const codigo = await crea(a, op)
  const b = await B.pagina('#combates?sala=' + codigo)
  await nombra(b, 'Ordenador')
  await b.locator('.ar-inv').waitFor()
  await foto(a, 'sala-movil')
  await foto(b, 'invitacion-pc')
  await b.locator('[data-accion=entrar]').click()
  await a.locator('.ar-vs').waitFor()
  await b.locator('.ar-vs').waitFor()
  return { A, B, a, b, codigo }
}
async function enTurno(d) {
  const x = await pareja(d)
  await Promise.all([elige(x.a), elige(x.b)])
  await Promise.all([quieto(x.a), quieto(x.b)])
  return x
}
const turno = async (a, b) => {
  await Promise.all([toca(a), toca(b)])
  return (await Promise.all([quieto(a), quieto(b)])).includes('fin')
}

const casos = {
  async entero() {
    const { a, b } = await enTurno()
    for (let t = 0; t < 40; t++) {
      const v = await iguales(a, b)
      if (t === 0) await foto(a, 'turno-movil'), await foto(b, 'turno-pc')
      if (await turno(a, b)) break
      if (t < 3) console.log('   ', JSON.stringify(v))
    }
    await foto(a, 'final-movil')
    await foto(b, 'final-pc')
    assert.equal(sala().g.fase, 'fin')
    // Revancha: la pide uno, la acepta el otro.
    await a.locator('[data-accion=revancha]').click()
    await b.getByText('Movil quiere la revancha').waitFor()
    await foto(b, 'revancha-pc')
    await b.locator('[data-accion=revancha]').click()
    await Promise.all([a.locator('.ar-e4').first().waitFor(), b.locator('.ar-e4').first().waitFor()])
  },
  async codigos() {
    const A = await aparato('Movil'),
      a = await A.pagina('#combates?sala=ZZZZZZ')
    await nombra(a, 'Movil')
    await a.getByText('No hay ninguna sala con ese código').waitFor()
    await foto(a, 'codigo-erroneo')
    assert.equal(app.salas.salas.size, 0)
    // Escrito a mano, mal y luego bien.
    const B = await aparato('Ordenador', { pc: true }),
      b = await B.pagina()
    await nombra(b, 'Ordenador')
    const codigo = await crea(b)
    await foto(b, 'sala-pc')
    await a.locator('[data-ar="modo"][data-v="privado"]').click()
    await a.locator('[name=codigo]').fill('nada')
    await a.locator('[data-accion=unirse]').click()
    await a.getByText('No hay ninguna sala con ese código').waitFor()
    await a.locator('[data-ar="modo"][data-v="privado"]').click()
    await a.locator('[name=codigo]').fill(codigo.toLowerCase())
    await a.locator('[data-accion=unirse]').click()
    await a.locator('.ar-inv').waitFor()
    await foto(a, 'invitacion-movil')
    await a.locator('[data-accion=entrar]').click()
    await a.locator('.ar-vs').waitFor()
    // Un tercero: sala llena.
    const C = await aparato('Tercero'),
      c = await C.pagina('#combates?sala=' + codigo)
    await nombra(c, 'Tercero')
    await c.getByText('Esa sala está llena').waitFor()
    await foto(c, 'sala-llena')
    assert.equal(app.salas.salas.size, 1)
  },
  async corte() {
    const { A, a, b } = await enTurno()
    // Se corta en plena animación, y también justo al confirmar.
    await Promise.all([toca(a), toca(b)])
    await a.waitForTimeout(700)
    await A.ctx.setOffline(true)
    await a.locator('.ar-corte').waitFor()
    await foto(a, 'sin-internet-movil')
    await b.locator('.ar-ido').waitFor()
    await foto(b, 'rival-sin-internet-pc')
    await a.waitForTimeout(3000)
    await A.ctx.setOffline(false)
    if ((await Promise.all([quieto(a), quieto(b)])).includes('fin')) return
    await a.locator('.ar-corte').waitFor({ state: 'detached' })
    await b.locator('.ar-ido').waitFor({ state: 'detached' })
    await iguales(a, b)
    await comoElServidor(a, 0)
    // Confirmar sin conexión: la orden llega sola al volver y cuenta una vez.
    const v = sala().g.version
    if (process.env.TRAZA) a.on('console', (m) => /TRAZA/.test(m.text()) && console.log(m.text())), await a.evaluate(() => { const W = WebSocket.prototype.send; WebSocket.prototype.send = function (x) { console.log('TRAZA envia', performance.now() | 0, this.readyState, x.slice(0, 90)); return W.call(this, x) }; for (const k of ['online', 'offline']) addEventListener(k, () => console.log('TRAZA', k, performance.now() | 0)) })
    if (await toca(a, { sinConfirmar: true })) {
      await A.ctx.setOffline(true)
      await a.locator('.ar-mando [data-accion=confirmar]').click()
      await a.waitForTimeout(1500)
      assert.equal(sala().g.pendientes[0], null)
      await A.ctx.setOffline(false)
      for (let i = 0; i < 60 && !sala().g.pendientes[0]; i++) await a.waitForTimeout(100)
      assert(sala().g.pendientes[0], 'la orden no ha llegado')
      assert.equal(sala().g.version, v)
    }
  },
  // Mientras uno está sin red, el turno se resuelve: al volver ve cómo ha quedado, sin repetir el ataque.
  async puesta() {
    const { A, a, b } = await enTurno()
    await toca(a)
    await A.ctx.setOffline(true)
    await a.locator('.ar-corte').waitFor()
    await toca(b)
    await b.waitForTimeout(7000)
    await a.evaluate(() => { window.animado = 0; new MutationObserver(() => document.querySelector('.ar-viendo') && window.animado++).observe(document.querySelector('#arena'), { childList: true, subtree: true }) })
    await A.ctx.setOffline(false)
    await a.locator('.ar-corte').waitFor({ state: 'detached' })
    await quieto(a)
    assert.equal(await a.evaluate(() => window.animado), 0, 'ha vuelto a animar un turno viejo')
    await comoElServidor(a, 0)
    await quieto(b)
    await iguales(a, b)
  },
  async recarga() {
    const { A, a, b } = await enTurno()
    await Promise.all([toca(a), toca(b)])
    await a.waitForTimeout(500)
    await a.reload()
    await quieto(a)
    await comoElServidor(a, 0)
    // Atrás y otra vez adelante.
    await a.goto('about:blank')
    await a.waitForTimeout(1500)
    await a.goBack()
    await quieto(a)
    await quieto(b)
    await iguales(a, b)
    // Dos pestañas: el mismo jugador, el mismo combate.
    const a2 = await A.pagina()
    await quieto(a2)
    assert.equal(app.salas.jugadores.size, 2)
    await iguales(a2, b)
    if (sala().g.fase === 'turno') {
      await toca(a)
      await a2.locator('.ar-en-espera').waitFor()
      await a2.close()
      await b.waitForTimeout(3500)
      assert.equal(await b.locator('.ar-ido').count(), 0, 'cerrar una de dos pestañas no es irse')
    }
  },
  async doble() {
    const { a, b } = await enTurno()
    const v = sala().g.version
    await toca(a, { sinConfirmar: true })
    await a.evaluate(() => { const c = document.querySelector('.ar-mando [data-accion=confirmar]'); c.click(); c.click(); c.click() })
    await a.locator('.ar-en-espera').waitFor()
    assert.equal(sala().g.version, v)
    await toca(b)
    await quieto(a)
    await quieto(b)
    assert.equal(sala().g.sd.entradas.length % 2 === 0 || sala().g.fase === 'relevo', true)
    await iguales(a, b)
  },
  async seva() {
    TIEMPOS.ausente = 9000
    const { A, b } = await enTurno()
    await A.ctx.close()
    await b.locator('.ar-ido').waitFor()
    await b.locator('.ar-fin').waitFor({ timeout: 30000 })
    await foto(b, 'rival-se-fue-pc')
    assert.deepEqual([sala().g.motivo, sala().g.ganador], ['Abandono', 1])
    await b.getByText('ya se ha ido').waitFor()
    assert.equal(await b.locator('[data-accion=revancha]').count(), 0)
    await b.locator('.ar-fin [data-accion=volver]').click()
    await b.locator('[data-accion=entrar]').waitFor()
  },
  async reinicio() {
    const { a, b } = await enTurno()
    if (await turno(a, b)) return
    const { version, turno: n } = sala().g,
      vidas = JSON.stringify(sala().g.lados.map((l) => l.equipo.map((x) => x.vida)))
    await app.cerrar()
    await a.locator('.ar-corte').waitFor()
    await a.waitForTimeout(3000)
    await arranca()
    await a.locator('.ar-corte').waitFor({ state: 'detached' })
    await b.locator('.ar-corte').waitFor({ state: 'detached' })
    assert.deepEqual([sala().g.version, sala().g.turno, JSON.stringify(sala().g.lados.map((l) => l.equipo.map((x) => x.vida)))], [version, n, vidas])
    await iguales(a, b)
    await turno(a, b)
    await iguales(a, b)
    // Reinicio con otra llave: no se puede recuperar y se dice claro.
    const llave = Buffer.from(secreto)
    await app.cerrar()
    randomBytes(32).copy(secreto)
    await arranca()
    await a.getByText('Tu combate se ha cortado').waitFor()
    await b.getByText('Tu combate se ha cortado').waitFor()
    await foto(a, 'combate-cortado-movil')
    llave.copy(secreto)
  },
  async vieja() {
    const A = await aparato('Movil', { viejo: true }),
      a = await A.pagina()
    await a.getByText('Hay una versión nueva de la página').waitFor()
    await foto(a, 'version-nueva')
  },
  // Mientras esté cerrado al público: sin la clave, «Próximamente»; con el enlace de prueba se abre, y el enlace de la sala ya la lleva.
  async prueba() {
    const N = await aparato('Nadie', { cierre: true }),
      n = await N.pagina('#combates?sala=ABCDEF')
    await n.getByText('Próximamente').waitFor()
    const M = await aparato('Mala', { cierre: true }),
      m = await M.pagina('?prueba=otra#combates')
    await m.getByText('Próximamente').waitFor()
    const A = await aparato('Movil', { cierre: true }),
      a = await A.pagina('?prueba=' + CLAVE + '#combates')
    await nombra(a, 'Movil')
    assert(!a.url().includes('prueba='))
    const codigo = await crea(a),
      enlace = decodeURIComponent(await a.locator('.ar-wa').getAttribute('href')).match(/http:\S+/)[0]
    assert.equal(enlace, origen + '/?prueba=' + CLAVE + '#combates?sala=' + codigo)
    const B = await aparato('Ordenador', { pc: true, cierre: true }),
      b = await B.pagina(enlace.slice(origen.length + 1))
    await nombra(b, 'Ordenador')
    await b.locator('.ar-inv').waitFor()
    await b.locator('[data-accion=entrar]').click()
    await a.locator('.ar-vs').waitFor()
  },
  async estado() {
    await pareja()
    const C = await aparato('Movil'),
      p = await C.pagina('estado-combates.html')
    await p.getByText('Todo va bien').waitFor()
    await foto(p, 'estado-movil')
    assert.equal(await p.locator('.cifras b').first().innerText(), '1')
  },
  async tapa() {
    const { B, a } = await enTurno()
    await B.ctx.setOffline(true)
    await a.locator('.ar-ido').waitFor()
    await a.waitForTimeout(700)
    await foto(a, 'rival-ido-movil')
    const malos = await a.evaluate(() => {
      const z = document.querySelector('.ar-ido').getBoundingClientRect()
      return [...document.querySelectorAll('.ar-barra button, .ar-huds-r .ar-hud')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && r.left < z.right && r.right > z.left && r.top < z.bottom && r.bottom > z.top }).map((x) => x.className)
    })
    assert.deepEqual(malos, [])
  },
  async tumbado() {
    const A = await aparato('Movil', { ancho: { width: 844, height: 390 }, vista: VISTA[0] }),
      a = await A.pagina()
    await nombra(a, 'Movil')
    const codigo = await crea(a)
    await foto(a, 'sala-tumbado')
    assert(await a.locator('.ar-codigo').evaluate((x) => { const r = x.closest('.ar-buscando').getBoundingClientRect(); return r.top > -20 && r.top < innerHeight }), 'la sala empieza por arriba')
    const B = await aparato('Otro', { vista: VISTA[1] }),
      b = await B.pagina('#combates?sala=' + codigo)
    await nombra(b, 'Otro')
    await b.locator('[data-accion=entrar]').click()
    await Promise.all([elige(a), elige(b)])
    await Promise.all([quieto(a), quieto(b)])
    await iguales(a, b)
    await B.ctx.setOffline(true)
    await a.locator('.ar-ido').waitFor()
    await a.waitForTimeout(700)
    await foto(a, 'rival-ido-tumbado')
    await B.ctx.setOffline(false)
    await a.locator('.ar-ido').waitFor({ state: 'detached' })
  },
  // Bloquear el móvil: la página se congela unos segundos y luego vuelve.
  async bloqueo() {
    const { a, b } = await enTurno()
    await a.evaluate(() => void setTimeout(() => { const t = Date.now(); while (Date.now() - t < 12000); }, 50))
    await b.waitForTimeout(300)
    // El sistema del móvil corta la conexión con la página ya parada: ella no se entera hasta que despierta.
    app.corta('Movil')
    await b.locator('.ar-ido').waitFor()
    await b.waitForTimeout(6000)
    await b.locator('.ar-ido').waitFor({ state: 'detached' })
    await quieto(a)
    await quieto(b)
    await iguales(a, b)
    assert.equal(await turno(a, b) || true, true)
    await iguales(a, b)
  },
  // El servidor se reinicia mientras se mira el resultado: la pantalla se queda y «Volver al menú» funciona.
  async resultado() {
    const { A, a, b } = await enTurno()
    await b.evaluate(() => { window.confirm = () => true })
    await b.locator('.ar-b-menu').click()
    await b.locator('[data-accion=rendir]').click()
    await Promise.all([a.locator('.ar-fin').waitFor(), b.locator('.ar-fin').waitFor()])
    await app.cerrar()
    await a.locator('.ar-corte').waitFor()
    await arranca()
    await a.locator('.ar-corte').waitFor({ state: 'detached' })
    await a.waitForTimeout(500)
    await a.locator('.ar-fin [data-accion=volver]').click()
    await a.locator('.ar-portada').waitFor({ timeout: 4000 })
    // Y si se sale desde otra pestaña, igual.
    void A
    await b.locator('.ar-corte').waitFor({ state: 'detached' })
    await b.locator('.ar-fin [data-accion=volver]').click()
    await b.locator('.ar-portada').waitFor({ timeout: 4000 })
  },
  // El amigo entra justo mientras el anfitrión recarga con la conexión lenta.
  async justo() {
    const A = await aparato('Movil'),
      a = await A.pagina()
    await nombra(a, 'Movil')
    const codigo = await crea(a)
    await A.ctx.route('**/combates/juego.json*', async (r) => (await new Promise((ok) => setTimeout(ok, 6000)), r.fallback()))
    await a.reload()
    for (let i = 0; i < 50 && ![...app.salas.jugadores.values()].some((j) => j.nombre === 'Movil' && j.abiertas); i++) await a.waitForTimeout(100)
    const B = await aparato('Ordenador', { pc: true }),
      b = await B.pagina('#combates?sala=' + codigo)
    await nombra(b, 'Ordenador')
    await b.locator('.ar-inv').waitFor()
    await b.locator('[data-accion=entrar]').click()
    await b.locator('.ar-vs').waitFor()
    await a.locator('.ar-vs').waitFor({ timeout: 9000 })
  },
  // Los dos crean sala: con el enlace del otro se avisa, y al cerrar la propia se pasa a la suya.
  async cruzadas() {
    const A = await aparato('Movil'),
      B = await aparato('Ordenador', { pc: true }),
      a = await A.pagina(),
      b = await B.pagina()
    await nombra(a, 'Movil')
    await nombra(b, 'Ordenador')
    await crea(a)
    const suya = await crea(b)
    await a.evaluate((c) => (location.hash = '#combates?sala=' + c), suya)
    await a.getByText('Tienes el código de otra sala').waitFor()
    await foto(a, 'dos-salas')
    await a.locator('[data-accion=cancelarSala]').click()
    await a.locator('.ar-inv').waitFor()
    await a.locator('[data-accion=entrar]').click()
    await a.locator('.ar-vs').waitFor()
  },
  // Un intento de conexión se queda colgado justo antes de volver internet: no se espera a que caduque.
  async colgada() {
    const { a, b } = await enTurno()
    await a.evaluate(() => {
      window.Buena = WebSocket
      window.WebSocket = class { constructor() { this.readyState = 0 } close() {} }
    })
    app.corta('Movil')
    await a.locator('.ar-corte').waitFor()
    await a.waitForTimeout(1500)
    await a.evaluate(() => { window.WebSocket = window.Buena; dispatchEvent(new Event('online')) })
    await a.locator('.ar-corte').waitFor({ state: 'detached', timeout: 2500 })
    await turno(a, b)
    await iguales(a, b)
  },
  async lenta() {
    const { A, a, b } = await enTurno()
    const cdp = await A.ctx.newCDPSession(a)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 900, downloadThroughput: 20000, uploadThroughput: 10000 })
    const v = sala().g.version
    await Promise.all([toca(a), toca(b)])
    await Promise.all([quieto(a), quieto(b)])
    assert(sala().g.version >= v + 1 && sala().g.version <= v + 2)
    if (sala().g.fase !== 'fin') await iguales(a, b)
  },
  // Sale a mandar el enlace por WhatsApp: el amigo entra mientras tanto y el combate empieza al volver.
  async whatsapp() {
    const A = await aparato('Movil'),
      a = await A.pagina()
    await nombra(a, 'Movil')
    const codigo = await crea(a),
      href = await a.locator('.ar-wa').getAttribute('href')
    assert(decodeURIComponent(href).includes(origen + '/#combates?sala=' + codigo))
    await a.goto('about:blank')
    const B = await aparato('Ordenador', { pc: true }),
      b = await B.pagina('#combates?sala=' + codigo)
    await nombra(b, 'Ordenador')
    await b.locator('.ar-inv').waitFor()
    await b.locator('[data-accion=entrar]').click()
    await b.getByText('ha salido un momento').waitFor()
    await foto(b, 'espera-al-anfitrion')
    await a.goBack()
    await a.locator('.ar-vs').waitFor()
    await b.locator('.ar-vs').waitFor()
  },
  async parejas() {
    const l = []
    for (let i = 0; i < 3; i++) l.push(await pareja())
    assert.equal(app.salas.salas.size, 3)
    await Promise.all(l.map(async ({ a, b }) => (await Promise.all([elige(a), elige(b)]), await Promise.all([quieto(a), quieto(b)]))))
    await Promise.all(l.map(({ a, b }) => turno(a, b)))
    for (const { a, b } of l) await iguales(a, b)
  },
  async maquina() {
    const B = await aparato('Ordenador', { pc: true }),
      b = await B.pagina()
    await nombra(b, 'Ordenador')
    await foto(b, 'menu-pc')
    await b.locator('[data-ar="liga"][data-v="aleatorio"]').click()
    await b.locator('[data-accion=entrar]').first().click()
    await elige(b)
    for (let t = 0; t < 40; t++) {
      if ((await quieto(b)) === 'fin') break
      await toca(b)
      await b.waitForTimeout(100)
    }
    await b.locator('[data-accion=repeticion]').click()
    await b.locator('.ar-rep-m').waitFor()
    await b.locator('.ar-rep-m [data-accion=volver]').click()
    await b.locator('[data-accion=entrar]').waitFor()
    // Cambiar de nombre sin perder nada.
    await b.locator('.ar-menu [data-accion=perfil]').click()
    await foto(b, 'entrenador-pc')
    await nombra(b, 'Otro_nombre')
    await b.locator('[data-accion=entrar]').waitFor()
    await b.reload()
    await b.locator('[data-accion=entrar]').waitFor()
    assert.equal([...app.salas.jugadores.values()][0].nombre, 'Otro_nombre')
  },
}
const pide = process.argv.slice(2),
  ausente = TIEMPOS.ausente
// Un caso puede llevar cuántas veces se repite: corte*3
for (const k of (pide.length ? pide : Object.keys(casos)).flatMap((x) => Array(+x.split('*')[1] || 1).fill(x.split('*')[0]))) {
  const t = Date.now()
  try {
    await Promise.race([casos[k](), new Promise((_, no) => setTimeout(() => no(Error('más de ' + TOPE + ' s')), TOPE * 1000))])
    console.log('BIEN ', k, ((Date.now() - t) / 1000).toFixed(1) + ' s')
  } catch (e) {
    process.exitCode = 1
    console.log('FALLA', k, (e.stack || e.message).slice(0, 700))
    if (FOTOS) for (const c of nav.contexts()) for (const p of c.pages()) await p.screenshot({ path: `${FOTOS}/FALLA-${k}-${++nFoto}.png` }).catch(() => {})
  }
  TIEMPOS.ausente = ausente
  for (const c of nav.contexts()) await c.close().catch(() => {})
  for (const s of [...app.salas.salas.keys()]) app.salas.salas.delete(s)
  app.salas.jugadores.clear()
}
if (errores.length) (process.exitCode = 1), console.log('ERRORES EN LA PÁGINA', [...new Set(errores)].slice(0, 6))
await nav.close()
await app.cerrar()
process.exit()
