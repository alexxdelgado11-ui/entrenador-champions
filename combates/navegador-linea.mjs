// Jugadores en línea en la página de verdad: ponerse, verse, retar, rechazar, aceptar y quedarse solo.
// node navegador-linea.mjs   (CHROMIUM=ruta para otro navegador, CAPTURAS=carpeta guarda las pantallas, IDIOMA=de)
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { entorno } from './entorno-prueba.mjs'

const origen = 'http://combates.prueba',
  supabase = 'https://demo.invalid',
  env = await entorno({ origen, supabase, publica: 'sb_publishable_demo' }),
  navegador = await chromium.launch({
    ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'msedge' }),
    args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'],
  }),
  errores = []
async function abrir(nombre, ancho, modo) {
  await env.cuenta(nombre)
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: ancho < 760 ? 844 : 900 }, isMobile: ancho < 760, hasTouch: ancho < 760, locale: 'es-ES' })
  await ctx.addInitScript(([modo, l]) => {
    localStorage.setItem('ec-modo', JSON.stringify(modo))
    if (l) localStorage.setItem('ec-lang', JSON.stringify(l))
  }, [modo, process.env.IDIOMA])
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url())
    if (u.origin === env.url) return r.continue()
    if (u.origin === supabase) return r.fulfill({ json: { access_token: nombre, refresh_token: 'x', expires_in: 3600 } })
    if (u.origin !== origen) return r.abort()
    if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.COMBATES_PUBLICO=true;window.SERVIDOR_COMBATES=' + JSON.stringify(env.url) })
    return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname === '/' ? '/index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
  })
  const p = await ctx.newPage()
  p.setDefaultTimeout(15000)
  p.on('pageerror', (e) => errores.push(nombre + ': ' + e.message))
  p.on('dialog', (d) => d.accept())
  await p.goto(origen + '/#combates')
  await p.locator('[name=email]').fill(nombre + '@example.invalid')
  await p.locator('[name=clave]').fill('SoloPrueba888')
  await p.locator('[data-accion=registro]').click()
  await p.locator('#arena [name=nombre]').fill(nombre)
  await p.locator('[data-accion=alta]').click()
  await p.locator('.ar-online').waitFor()
  p.ancho = ancho
  return p
}
async function foto(p, k) {
  const d = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
  assert(d[0] <= d[1] + 1, `${k} ${p.ancho} se sale: ${d}`)
  if (process.env.CAPTURAS) await p.screenshot({ path: `${process.env.CAPTURAS}/linea-${k}-${p.ancho}${process.env.IDIOMA || ''}.png` })
}
const A = (p, a) => p.locator(`#arena [data-accion=${a}]`),
  total = (p, n) => p.waitForFunction((n) => document.querySelector('.ar-online-n')?.textContent === n, String(n))
try {
  const a = await abrir('Luz', 390, 'light')
  await a.locator('.ar-online-0').waitFor()
  assert.equal(await a.locator('.ar-online-n').innerText(), '0')
  await foto(a, 'solo')
  const b = await abrir('Roca', 1366, 'dark')
  // Lo que se está escribiendo no se pierde cuando cambia la lista.
  await b.locator('[data-ar=modo][data-v=privado]').click()
  await b.locator('[name=codigo]').fill('ABC')
  await A(a, 'linea').click()
  await total(b, 1)
  assert.equal(await b.locator('[name=codigo]').inputValue(), 'ABC')
  assert.equal(await A(a, 'linea').getAttribute('aria-checked'), 'true')
  await A(b, 'linea').click()
  await total(a, 1)
  await foto(b, 'lista')
  await foto(a, 'lista')
  await A(b, 'retar').click()
  await b.locator('.ar-buscando').waitFor()
  await A(a, 'rechazar').waitFor()
  await foto(b, 'enviado')
  await foto(a, 'reto')
  await A(a, 'rechazar').click()
  await b.waitForFunction(() => /Luz/.test(document.querySelector('#ar-aviso')?.textContent || ''))
  await foto(b, 'rechazado')
  // Retos cruzados: «Aceptar» funciona con el propio enviado.
  await A(a, 'retar').click()
  await a.locator('.ar-buscando').waitFor()
  await b.locator('.ar-invita').waitFor()
  await A(b, 'retar').click()
  await b.locator('.ar-buscando').waitFor()
  await a.locator('.ar-invita').click()
  for (const p of [a, b]) await p.locator('[data-accion=elegir]').first().waitFor()
  await b.locator('.ar-b-menu').click()
  await b.locator('dialog[open] [data-accion=rendir]').click()
  for (const p of [a, b]) await p.locator('.ar-fin [data-accion=volver]').click()
  // El reto también avisa fuera de la portada.
  await A(a, 'social').first().click()
  await A(b, 'retar').click()
  await a.waitForFunction(() => /Roca/.test(document.querySelector('#ar-aviso')?.textContent || ''))
  await A(a, 'jugar').first().click()
  await a.locator('.ar-invita').click()
  for (const p of [a, b]) await p.locator('[data-accion=elegir]').first().waitFor()
  // Al recargar sigue en línea sin volver a pulsarlo.
  await a.reload()
  await a.locator('[data-accion=elegir]').first().waitFor()
  for (let k = 0; k < 4; k++) for (const p of [a, b]) await p.locator('[data-accion=elegir]').nth(k).click()
  for (const p of [a, b]) await p.locator('.ar-juego [data-accion=confirmar]').click()
  await b.locator('.ar-mov').first().waitFor()
  await b.locator('.ar-b-menu').click()
  await b.locator('dialog[open] [data-accion=rendir]').click()
  for (const p of [a, b]) await p.locator('.ar-fin [data-accion=volver]').click()
  await total(b, 1)
  assert.equal(await A(a, 'linea').getAttribute('aria-checked'), 'true')
  // Un reto de otro modo con el tuyo enviado: se cierra el tuyo, puedes elegir equipo y no parece un rechazo.
  await a.locator('[data-ar=liga][data-v=aleatorio]').click()
  await A(a, 'retar').click()
  await a.locator('.ar-buscando').waitFor()
  await A(b, 'equipos').first().click()
  await A(b, 'nuevo').click()
  await b.locator('.vueltaCombates [data-cb=guarda]').click()
  await b.locator('.ar-equipos .ar-seis').first().waitFor()
  await A(b, 'jugar').first().click()
  await b.locator('[data-ar=liga][data-v=personalizado]').click()
  await A(b, 'retar').click()
  await a.locator('.ar-invita').click()
  await a.locator('.ar-p-eq').waitFor()
  await a.waitForFunction(() => document.querySelector('#ar-aviso')?.textContent)
  if (!process.env.IDIOMA) assert.match(await a.locator('#ar-aviso').innerText(), /Elige tu equipo/)
  assert.equal(await a.locator('[data-ar=liga][aria-pressed=true]').getAttribute('data-v'), 'personalizado')
  await A(a, 'rechazar').click()
  await b.locator('.ar-portada').waitFor()
  await A(a, 'linea').click()
  await total(b, 0)
  await a.reload()
  await A(a, 'linea').waitFor()
  assert.equal(await A(a, 'linea').getAttribute('aria-checked'), 'false')
  assert.deepEqual(errores, [])
  console.log('En línea: todo bien')
} finally {
  await navegador.close()
  await env.cerrar()
}
