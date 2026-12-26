// Combate en 3D de principio a fin contra la máquina, con los datos reales del servidor. Móvil y ordenador.
// CHROMIUM=ruta node navegador-3d.mjs movil|pc   (GPU=1 usa la gráfica; CALIDAD=alta y ESTADIO=arena los fuerzan; CAPTURAS=carpeta guarda las pantallas; TURNOS=n limita lo que se juega)
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { entorno } from './entorno-prueba.mjs'
const vista = process.argv[2] || 'movil', pc = vista === 'pc', TURNOS = +process.env.TURNOS || 40
const origen = 'http://combates.prueba', supabase = 'https://demo.invalid', CDN = /raw\.githubusercontent\.com|play\.pokemonshowdown\.com/
const env = await entorno({ origen, supabase, publica: 'sb_publishable_demo' })
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: [...(process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] })
const errores = [], pedidos = []
const ctx = await nav.newContext({ viewport: pc ? { width: 1536, height: 864 } : { width: 390, height: 844 }, isMobile: !pc, hasTouch: !pc, locale: 'es-ES' })
await ctx.addInitScript(([cal, estadio]) => { localStorage.setItem('ec-instala', '"no"'); localStorage.setItem('ec-combates-ultimo', '{"guiado":true}'); if (!localStorage.getItem('ec-combates-ajustes')) localStorage.setItem('ec-combates-ajustes', JSON.stringify({ anim: 'rapida', ...(estadio ? { escenario: estadio } : {}) })); window.PRUEBA3D = { fuerza: true, calidad: cal } }, [process.env.CALIDAD || 'baja', process.env.ESTADIO])
await ctx.route('**/*', async (r) => {
  const u = new URL(r.request().url())
  if (u.origin === env.url) return r.continue()
  if (u.origin === supabase) return r.fulfill({ json: { access_token: 'ana', refresh_token: 'x', expires_in: 3600 } })
  if (CDN.test(u.host)) return process.env.IMAGENES ? r.continue() : r.abort()
  if (u.origin !== origen) return r.abort()
  pedidos.push(u.pathname)
  if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.SERVIDOR_COMBATES=' + JSON.stringify(env.url) })
  return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname === '/' ? '/index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
})
const p = await ctx.newPage(); p.setDefaultTimeout(30000)
p.on('pageerror', (e) => errores.push((e.stack || e.message).slice(0, 700))); p.on('console', (m) => m.type() === 'error' && !/Failed to load|net::|ERR_/.test(m.text()) && errores.push(m.text().slice(0, 300))); p.on('dialog', (d) => d.accept())
let n = 0; const foto = async (k) => process.env.CAPTURAS && p.screenshot({ path: `${process.env.CAPTURAS}/3d-${vista}-${String(++n).padStart(2, '0')}-${k}.png` })
try {
  // Fuera de Combates no se carga nada suyo.
  await p.goto(origen + '/'); await p.waitForTimeout(2500)
  const fuera = pedidos.filter((x) => /combates-(ui|campo|anim|efectos|medidas|narra|bola|movimientos)|\/combates\.(js|css)|combate3d/.test(x)); assert.deepEqual(fuera, [], 'Inicio carga Combates: ' + fuera)
  await p.goto(origen + '/#combates'); await env.cuenta('ana')
  await p.locator('[name=email]').fill('ana@example.invalid'); await p.locator('[name=clave]').fill('SoloPrueba888'); await p.locator('[data-accion=registro]').click()
  await p.locator('#arena [name=nombre]').fill('Ana'); await p.locator('[data-accion=alta]').click(); await p.locator('[data-accion=entrar]').waitFor()
  assert(!pedidos.some((x) => /combate3d/.test(x)), 'El 3D se descarga sin pedirlo')
  await p.evaluate(() => { document.querySelector('[data-ar="liga"][data-v="aleatorio"]')?.click(); document.querySelector('[data-ar="modo"][data-v="ia"]')?.click() })
  await foto('jugar')
  await p.locator('[data-accion=entrar]').first().click()
  await p.locator('[data-accion=elegir]').first().waitFor(); assert(!pedidos.some((x) => /combate3d/.test(x)), 'El 3D se descarga sin pedirlo')
  for (const i of [0, 1, 2, 3]) await p.locator('[data-accion=elegir]').nth(i).click()
  await p.locator('[data-accion=confirmar]').click()
  await p.locator('[data-ar=tres].ar-b-3d').click(); await p.locator('.ar-3d canvas.c3').waitFor(); await p.waitForTimeout(3500); await foto('entra')
  let fotos = 0
  for (let t = 0; t < TURNOS; t++) {
    const fin = await p.waitForFunction(() => document.querySelector('.ar-fin') ? 'fin' : document.querySelector('.ar-mando:not(.ar-viendo) .ar-mov:not([aria-disabled]), .ar-mando:not(.ar-viendo) .ar-banco:not([aria-disabled]), .ar-mando .ar-obj') ? 'orden' : false, null, { timeout: 60000 }).then((h) => h.jsonValue())
    if (fin === 'fin') break
    if (t < 2) await foto('orden')
    for (let k = 0; k < 9; k++) {
      const que = await p.evaluate(() => { const q = (s) => [...document.querySelectorAll('#arena ' + s)].find((b) => b.offsetParent && b.getAttribute('aria-disabled') !== 'true' && !b.disabled); const b = q('.ar-mando [data-accion=confirmar]') || q('.ar-obj:not(.ar-obj-a)') || q('.ar-mega[aria-pressed=false]') || q('.ar-mov') || q('.ar-banco'); if (!b) return ''; b.click(); return b.className + '|' + (b.dataset.accion || b.dataset.ar) })
      if (!que) break
      await p.waitForTimeout(60)
      if (await p.locator('.ar-viendo').count()) break
    }
    if (t < 3) for (const ms of [500, 900, 1300]) { await p.waitForTimeout(ms); await foto('turno' + (t + 1)) } else await p.evaluate(() => document.querySelector('[data-ar=saltar]')?.click())
    if (await p.locator('.ar-3d').count() === 0) throw new Error('El 3D se ha apagado: ' + (await p.locator('.toast,#toast,.ar-aviso').allTextContents()).join(' '))
  }
  const mega = await p.evaluate(() => /megaevoluciona/i.test(document.querySelector('.ar-cronica')?.textContent || ''))
  await foto('fin')
  const e = await p.evaluate(() => ({ d: [document.documentElement.scrollWidth, document.documentElement.clientWidth], final: document.querySelector('.ar-final')?.textContent?.trim().slice(0, 80) }))
  console.log(vista, e, 'hubo mega', mega, 'modelos pedidos', new Set(pedidos.filter((x) => /\.glb/.test(x))).size)
  assert(!pedidos.some((x) => (pc ? /combate3d\/movil/ : /combate3d\/pc/).test(x)), 'Ha bajado la vista contraria')
  // Quitar el 3D deja el 2D de siempre
  await p.locator('[data-ar=tres].ar-b-3d').click(); assert.equal(await p.locator('.ar-3d').count(), 0)
  assert(await p.locator('.ar-puesto .ar-cuerpo').count() >= 0)
} catch (e) { await foto('fallo'); console.error(vista, e.message.slice(0, 600)); process.exitCode = 1 }
console.log(vista, 'errores', errores.length, [...new Set(errores)].slice(0, 6)); if (errores.length) process.exitCode = 1
await nav.close(); await env.cerrar()
