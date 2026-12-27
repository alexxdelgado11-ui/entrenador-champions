// Final con Elo, repetición con todos sus mandos, enlace sin cuenta, crónica y números, a tres anchos.
// CHROMIUM=ruta node navegador-repeticion.mjs   (CAPTURAS=carpeta guarda las pantallas; IMAGENES=1 usa las imágenes reales)
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { entorno } from './entorno-prueba.mjs'

const origen = 'http://combates.prueba',
  supabase = 'https://demo.invalid'
const env = await entorno({ origen, supabase, publica: 'sb_publishable_demo' })
const navegador = await chromium.launch({
  ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'msedge' }),
  args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'],
})
const errores = []
const ALTO = { 320: 640, 390: 844, 1366: 768 }
async function abrir(nombre, ancho, { tema = 'dark', anim = 'no', hash = '#combates' } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: ALTO[ancho] }, isMobile: ancho < 760, hasTouch: ancho < 760, locale: 'es-ES' })
  await ctx.addInitScript(([tema, anim]) => {
    localStorage.setItem('ec-modo', JSON.stringify(tema))
    localStorage.setItem('ec-instala', '"no"')
    localStorage.setItem('ec-combates-ultimo', '{"guiado":true}')
    localStorage.setItem('ec-combates-ajustes', JSON.stringify({ anim }))
  }, [tema, anim])
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url())
    if (u.origin === env.url) return r.continue()
    if (u.origin === supabase) return r.fulfill({ json: { access_token: nombre, refresh_token: 'x', expires_in: 3600 } })
    if (process.env.IMAGENES && r.request().resourceType() === 'image' && u.origin !== origen) return r.continue()
    if (u.origin !== origen) return r.abort()
    if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.COMBATES_PUBLICO=true;window.SERVIDOR_COMBATES=' + JSON.stringify(env.url) })
    return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname === '/' ? '/index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
  })
  const p = await ctx.newPage()
  p.setDefaultTimeout(20000)
  p.on('pageerror', (e) => errores.push(nombre + ': ' + e.message))
  p.on('dialog', (d) => d.accept())
  await p.goto(origen + '/' + hash)
  p.ancho = ancho
  p.tema = tema
  if (!nombre) return p
  await env.cuenta(nombre)
  await p.locator('[name=email]').fill(nombre + '@example.invalid')
  await p.locator('[name=clave]').fill('SoloPrueba888')
  await p.locator('[data-accion=registro]').click()
  await p.locator('#arena [name=nombre]').fill(nombre)
  await p.locator('[data-accion=alta]').click()
  await p.locator('[data-accion=entrar]').waitFor()
  return p
}
let n = 0
async function foto(p, k) {
  const d = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, [...document.querySelectorAll('.ar-rep-m *, .ar-fin *, .ar-fuerzas, .ar-b-log')].filter((x) => x.offsetWidth && !x.closest('.ar-sr, .ar-cronica') && (x.getBoundingClientRect().right > innerWidth + 1 || x.getBoundingClientRect().left < -1)).map((x) => x.className || x.tagName)])
  assert(d[0] <= d[1] + 1 && !d[2].length, `${k} ${p.ancho} se sale: ${JSON.stringify(d)}`)
  if (process.env.CAPTURAS) {
    if (process.env.IMAGENES) await p.waitForTimeout(900)
    await p.screenshot({ path: `${process.env.CAPTURAS}/r${String(++n).padStart(2, '0')}-${k}-${p.ancho}-${p.tema}.png` })
  }
}
const pulsa = (p, q) => p.locator('#arena ' + q).first().click()
async function decide(p) {
  await p.locator('.ar-mov, .ar-banco, .ar-fin, .ar-en-espera').first().waitFor()
  while (await p.locator('.ar-mando[data-vista=atacar], .ar-mando[data-vista=cambiar], .ar-mando[data-vista=objetivo]').count()) await pulsa(p, '.ar-mando :is(.ar-mov, .ar-banco, .ar-obj):not([aria-disabled=true])')
  if (await p.locator('.ar-mando[data-vista=resumen]').count()) await pulsa(p, '.ar-mando [data-accion=confirmar]')
}
try {
  const a = await abrir('Luz', 390),
    b = await abrir('Rio', 1366, { tema: 'light' })
  for (const p of [a, b]) {
    await pulsa(p, '[data-ar=liga][data-v=aleatorio]')
    await pulsa(p, '[data-ar=modo][data-v=clasificatorio]')
    await pulsa(p, '[data-accion=entrar]')
  }
  for (const p of [a, b]) {
    for (const i of [0, 1, 2, 3]) await p.locator('#arena [data-accion=elegir]').nth(i).click()
    await pulsa(p, '.ar-vs-pie [data-accion=confirmar]')
  }
  const enBase = async (sql) => (await env.db.query(sql)).rows
  const version = async () => JSON.parse((await enBase('SELECT estado FROM arena.combates'))[0].estado).version
  for (let t = 0; t < 4; t++) {
    const v = await version()
    for (const p of [a, b]) await decide(p)
    for (let k = 0; k < 40 && (await version()) === v; k++) await a.waitForTimeout(100)
    // También mientras se ve el turno: de seis solo juegan cuatro, así que siempre quedan dos sin ver.
    await a.waitForTimeout(250)
    assert((await a.locator('.ar-huds-r .ar-seis-b.no').count()) >= 2, 'el rival enseña quién espera detrás')
  }
  // Al dar órdenes: el historial se abre con un toque y los seis abren su ficha.
  await a.locator('.ar-mov, .ar-banco, .ar-en-espera').first().waitFor()
  await foto(a, 'orden')
  await pulsa(a, '.ar-b-log')
  assert(await a.locator('#ar-cajon-log[open] section').count() >= 2)
  await foto(a, 'historial')
  await pulsa(a, '#ar-cajon-log .ar-cerrar')
  assert.equal(await a.locator('.ar-seis-b').count(), 12)
  assert((await a.locator('.ar-huds-r .ar-seis-b.no').count()) >= 2, 'del rival hay al menos dos sin ver')
  await a.locator('.ar-huds-r .ar-seis-b').nth(5).click()
  await a.locator('#ar-que[open] .ar-hoja-f').waitFor()
  await foto(a, 'ficha')
  await pulsa(a, '#ar-que .ar-cerrar')
  // Al recargar, la crónica de la partida sigue ahí.
  const antes = await a.locator('#ar-cajon-log section').count()
  await a.reload()
  await a.locator('.ar-escena').waitFor()
  assert.equal(await a.locator('#ar-cajon-log section').count(), antes)
  // Final por puntos: el Elo de antes y de después.
  await pulsa(b, '.ar-b-menu')
  await pulsa(b, 'dialog[open] [data-accion=rendir]')
  for (const p of [a, b]) {
    await p.locator('.ar-fin .ar-elo.yo').waitFor()
    await p.locator('.ar-final').waitFor()
  }
  assert.match(await a.locator('.ar-elo.yo').innerText(), /1000 → 1016\s*\+16/)
  assert.match(await b.locator('.ar-elo.yo').innerText(), /1000 → 984\s*−16/)
  await foto(a, 'final')
  await foto(b, 'final')
  // Compartir copia un enlace que se abre sin cuenta.
  await b.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {})
  const id = (await enBase('SELECT id FROM arena.combates'))[0].id
  await b.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => (window.__copia = t) } }))
  await pulsa(b, '.ar-fin [data-accion=compartir]')
  await b.getByText('Enlace copiado').waitFor()
  assert.equal(await b.evaluate(() => window.__copia), origen + '/#combates?rep=' + id)
  await pulsa(b, '.ar-fin [data-accion=repeticion]')
  await b.locator('.ar-rep-m').waitFor()
  // Quien jugó en el segundo lado se ve abajo; el botón le da la vuelta.
  const abajo = (p) => p.locator('.ar-barra .ar-mj-a b').innerText()
  assert.equal(await abajo(b), 'Rio')
  const casos = [[320, 'light', 'no'], [390, 'dark', 'normal'], [390, 'light', 'rapida'], [1366, 'dark', 'normal']]
  await Promise.all(casos.map(async ([ancho, tema, anim]) => {
    const p = await abrir('', ancho, { tema, anim, hash: '#combates?rep=' + id })
    await p.locator('.ar-rep-m').waitFor()
    assert.equal(await p.locator('[name=email]').count(), 0)
    await foto(p, 'enlace')
    const nPaso = async () => +(await p.locator('.ar-rep-n b').innerText()).split('/')[0]
    const total = +(await p.locator('.ar-rep-n b').innerText()).split('/')[1]
    const quieto = () => p.waitForFunction(() => !document.querySelector('.ar-capa-fx > *, .ar-actua'), null, { timeout: 30000 })
    const primero = await nPaso()
    assert(await p.locator('[data-valor="0"][data-accion=irpaso]').isDisabled())
    await pulsa(p, '[data-accion=irpaso][data-valor=fin]')
    assert.equal(await nPaso(), total)
    await p.locator('.ar-final').waitFor()
    // La crónica baja sola; si se sube a leer, no se mueve.
    const pie = () => p.locator('.ar-cronica').evaluate((l) => [l.scrollTop, l.scrollHeight - l.clientHeight])
    let [y, max] = await pie()
    assert(max - y < 3, 'la crónica no ha bajado')
    await pulsa(p, '[data-accion=irpaso][data-valor="0"]')
    assert.equal(await nPaso(), primero)
    assert.equal(await p.locator('.ar-cronica section').count(), 1)
    // Elegir turno, velocidad y cambiar de lado.
    await p.locator('[data-ar-vel]').selectOption('4')
    const opciones = await p.locator('[data-ar-turno] option').evaluateAll((l) => l.map((o) => [o.value, o.textContent]))
    const [v3] = opciones.find(([, t]) => t === 'Turno 2') || opciones[2]
    await p.locator('[data-ar-turno]').selectOption(v3)
    assert.equal(await nPaso(), +v3 + 1)
    await p.locator('.ar-vida-anda').first().waitFor({ timeout: 15000 }).catch(() => {})
    await quieto()
    await foto(p, 'turno')
    const quien = await abajo(p)
    await pulsa(p, '[data-ar=lado]')
    assert.notEqual(await abajo(p), quien)
    assert.equal(await nPaso(), +v3 + 1)
    const l = await p.locator('.ar-puesto[data-pos^=p]').evaluateAll((x) => x.map((y) => y.dataset.lado))
    assert(l.every((z) => z === '1'))
    await foto(p, 'girado')
    // Reproducir llega hasta el final sin tocar nada.
    await pulsa(p, '[data-ar=auto]')
    await p.waitForFunction((t) => document.querySelector('.ar-rep-n b').textContent.startsWith(t + ' '), String(total), { timeout: 60000 })
    // Salir lleva a la entrada de siempre.
    await quieto()
    await pulsa(p, '.ar-rep-m > [data-accion=volver]')
    await p.locator('[name=email]').waitFor()
    assert.equal(await p.evaluate(() => location.hash), '#combates')
    await p.context().close()
  }))
  const mal = await abrir('', 390, { hash: '#combates?rep=00000000-0000-4000-8000-000000000000' })
  await mal.getByText('No se encuentra esa repetición').waitFor()
  assert.deepEqual(errores, [])
  console.log('Correcto: final con Elo, enlace sin cuenta y mandos de la repetición.')
} catch (e) {
  let k = 0
  for (const c of navegador.contexts()) for (const p of c.pages()) {
    if (process.env.CAPTURAS) await p.screenshot({ path: `${process.env.CAPTURAS}/fallo${++k}.png` }).catch(() => {})
    console.log(p.ancho, (await p.locator('#arena').innerText({ timeout: 500 }).catch(() => '')).slice(0, 200).replace(/\n/g, ' '))
  }
  console.error(errores)
  throw e
} finally {
  await navegador.close()
  await env.cerrar()
}
