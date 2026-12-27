// Repetición de un combate terminado, vista en 3D: reproducir, saltar de turno, cambiar de lado, velocidad y salir.
// CHROMIUM=ruta node navegador-3d-repeticion.mjs movil|pc   (CAPTURAS=carpeta guarda las pantallas)
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { entorno } from './entorno-prueba.mjs'
// VISTA=zafiro|revolution elige el juego; si no, el de cada aparato.
const VISTA = process.env.VISTA || (process.argv[2] === 'pc' ? 'revolution' : 'zafiro'), ve = async (p, v) => { await p.locator('.ar-b-3d[data-ar=vistas]').click(); await p.locator(`.ar-vistas [data-v='${v}']`).click() }
const vista = process.argv[2] || 'movil', pc = vista === 'pc'
const origen = 'http://combates.prueba', supabase = 'https://demo.invalid'
const env = await entorno({ origen, supabase, publica: 'sb_publishable_demo' })
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] })
const errores = []
const ctx = await nav.newContext({ viewport: pc ? { width: 1280, height: 720 } : { width: 390, height: 800 }, isMobile: !pc, hasTouch: !pc, locale: 'es-ES' })
await ctx.addInitScript(() => { localStorage.setItem('ec-instala', '"no"'); localStorage.setItem('ec-combates-ultimo', '{"guiado":true}'); if (!localStorage.getItem('ec-combates-ajustes')) localStorage.setItem('ec-combates-ajustes', '{"anim":"no"}'); window.PRUEBA3D = { fuerza: true, calidad: 'baja' } })
await ctx.route('**/*', async (r) => {
  const u = new URL(r.request().url())
  if (u.origin === env.url) return r.continue()
  if (u.origin === supabase) return r.fulfill({ json: { access_token: 'ana', refresh_token: 'x', expires_in: 3600 } })
  if (process.env.IMAGENES && r.request().resourceType() === 'image' && u.origin !== origen) return r.continue()
  if (u.origin !== origen) return r.abort()
  if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.COMBATES_PUBLICO=true;window.SERVIDOR_COMBATES=' + JSON.stringify(env.url) })
  return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname === '/' ? '/index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
})
const p = await ctx.newPage(); p.setDefaultTimeout(25000)
p.on('pageerror', (e) => errores.push((e.stack || e.message).slice(0, 600))); p.on('console', (m) => m.type() === 'error' && !/Failed to load|net::|ERR_/.test(m.text()) && errores.push(m.text().slice(0, 300))); p.on('dialog', (d) => d.accept())
let n = 0; const foto = async (k) => process.env.CAPTURAS && p.screenshot({ path: `${process.env.CAPTURAS}/rep-${vista}-${++n}-${k}.png` })
const mira = () => p.evaluate(() => { const v = PRUEBA3D.puente?.visto() || {}, o = {}; for (const f of ['p', 'r']) for (const k of [0, 1]) { const h = document.querySelectorAll(`.ar-huds-${f} .ar-hud`)[k]?.querySelector('.ar-placa'); o[f + k] = [v[f + k], h?.dataset.nombre || ''] } return o })
// En cada puesto, la escena y la barra tienen que hablar del mismo Pokémon.
const cuadra = async (k) => { let o; for (let i = 0; i < 16; i++) { o = await mira(); if (Object.values(o).every(([a, b]) => !!a === !!b && (!a || a.split(/[- ]/)[0] === b.split(/[- ]/)[0] || a.startsWith(b)))) return; await p.waitForTimeout(400) } assert.fail(k + ' no cuadra: ' + JSON.stringify(o)) }
try {
  await p.goto(origen + '/#combates'); await env.cuenta('ana')
  await p.locator('[name=email]').fill('ana@example.invalid'); await p.locator('[name=clave]').fill('SoloPrueba888'); await p.locator('[data-accion=registro]').click()
  await p.locator('#arena [name=nombre]').fill('Ana'); await p.locator('[data-accion=alta]').click(); await p.locator('[data-accion=entrar]').waitFor()
  await p.evaluate(() => { document.querySelector('[data-ar="liga"][data-v="aleatorio"]')?.click(); document.querySelector('[data-ar="modo"][data-v="ia"]')?.click() })
  await p.locator('[data-accion=entrar]').first().click(); await p.locator('[data-accion=elegir]').first().waitFor()
  for (const i of [0, 1, 2, 3]) await p.locator('[data-accion=elegir]').nth(i).click()
  await p.locator('[data-accion=confirmar]').click()
  // Se juega deprisa y sin animar hasta el final.
  for (let t = 0; t < 400; t++) {
    const q = await p.evaluate(() => { if (document.querySelector('.ar-fin')) return 'fin'; const q = (s) => [...document.querySelectorAll('#arena ' + s)].find((b) => b.offsetParent && b.getAttribute('aria-disabled') !== 'true' && !b.disabled); const b = q('[data-ar=saltar]') || q('.ar-mando [data-accion=confirmar]') || q('.ar-obj:not(.ar-obj-a)') || q('.ar-mega[aria-pressed=false]') || q('.ar-mov') || q('.ar-banco'); b?.click(); return '' })
    if (q === 'fin') break
    await p.waitForTimeout(110)
  }
  await p.locator('[data-accion=repeticion]').first().click(); await p.locator('.ar-rep-m').waitFor()
  await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('ec-combates-ajustes')); a.anim = 'normal'; localStorage.setItem('ec-combates-ajustes', JSON.stringify(a)) })
  await p.evaluate(() => document.querySelector('[data-ar="anim"][data-v="rapida"]')?.click())
  await ve(p, VISTA); await p.locator('.ar-3d canvas.c3').waitFor(); await cuadra('principio'); await p.waitForTimeout(1200); await foto('principio')
  await p.locator('[data-accion=paso][data-valor="1"]').click(); await p.waitForTimeout(2500); await foto('turno'); await cuadra('turno en marcha')
  await p.locator('[data-ar=lado]').click(); await p.waitForTimeout(1500); await cuadra('otro lado'); await foto('lado')
  await p.locator('[data-accion=irpaso][data-valor=fin]').click(); await p.waitForTimeout(1000); await cuadra('final'); await foto('final')
  await p.locator('[data-accion=irpaso][data-valor="0"]').click(); await p.waitForTimeout(800); await cuadra('vuelta al principio')
  await p.locator('[data-ar-vel]').selectOption('4'); await p.locator('[data-ar=auto]').click(); await p.waitForTimeout(9000); await foto('auto'); assert.equal(await p.locator('.ar-3d').count(), 1)
  const d = await p.evaluate(() => { const r = document.querySelector('.ar-rep-m').getBoundingClientRect(); return [r.left >= -1, r.right <= innerWidth + 1, r.bottom <= innerHeight + 1, document.querySelector('.ar-escena').clientHeight] }); console.log(vista, 'mandos dentro de la pantalla', d)
  assert(d[0] && d[1] && d[2], 'Los mandos se salen')
  await p.locator('[data-accion=volver]').first().click(); await p.waitForTimeout(600); assert(!(await p.evaluate(() => document.documentElement.classList.contains('ar-grande'))), 'La página se queda en pantalla grande al salir')
  console.log(vista, 'BIEN')
} catch (e) { await foto('fallo'); console.error(vista, e.message.slice(0, 700)); process.exitCode = 1 }
console.log(vista, 'errores', errores.length, [...new Set(errores)].slice(0, 4)); if (errores.length) process.exitCode = 1
await nav.close(); await env.cerrar()
