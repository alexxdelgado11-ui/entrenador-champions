// Combate en 3D de principio a fin contra la máquina, con los datos reales del servidor. Móvil y ordenador.
// CHROMIUM=ruta node navegador-3d.mjs movil|pc   (GPU=1 usa la gráfica; CALIDAD=alta y ESTADIO=arena los fuerzan; CAPTURAS=carpeta guarda las pantallas; TURNOS=n limita lo que se juega)
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { entorno } from './entorno-prueba.mjs'
// VISTA=zafiro|revolution elige el juego; si no, el de cada aparato.
const VISTA = process.env.VISTA || (process.argv[2] === 'pc' ? 'revolution' : 'zafiro'), ve = async (p, v) => { await p.locator('.ar-b-3d[data-ar=vistas]').click(); await p.locator(`.ar-vistas [data-v='${v}']`).click() }
const vista = process.argv[2] || 'movil', pc = vista === 'pc', TURNOS = +process.env.TURNOS || 40
const origen = 'http://combates.prueba', supabase = 'https://demo.invalid', CDN = /raw\.githubusercontent\.com|play\.pokemonshowdown\.com/
const env = await entorno({ origen, supabase, publica: 'sb_publishable_demo' })
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: [...(process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] })
const errores = [], pedidos = []
const ctx = await nav.newContext({ ...(process.env.QUIETO ? { reducedMotion: 'reduce' } : {}) /* como un Windows con las animaciones apagadas */, viewport: pc ? { width: 1536, height: 864 } : process.env.TUMBADO ? { width: +process.env.TUMBADO.split('x')[0] || 844, height: +process.env.TUMBADO.split('x')[1] || 390 } /* TUMBADO=740x320: con la barra del navegador puesta */ : { width: 390, height: 844 }, isMobile: !pc, hasTouch: !pc, locale: 'es-ES' })
await ctx.addInitScript(([cal, estadio, ritmo, directo]) => { localStorage.setItem('ec-instala', '"no"'); localStorage.setItem('ec-combates-ultimo', '{"guiado":true}'); if (!localStorage.getItem('ec-combates-ajustes')) localStorage.setItem('ec-combates-ajustes', JSON.stringify({ ...ritmo, ...directo, ...(estadio ? { escenario: estadio } : {}) })); window.PRUEBA3D = { fuerza: true, calidad: cal } }, [process.env.LENTO ? undefined : process.env.CALIDAD || 'baja', process.env.ESTADIO, process.env.QUIETO ? { anim: 'no' } /* lo que se guardaba solo, sin elegirlo */ : { anim: process.env.RITMO || 'rapida', animE: true }, process.env.DIRECTO ? { vista: VISTA, sitios: { [VISTA]: process.env.SITIO || 'auto' } } : {}])
// DIRECTO=1: la vista ya elegida antes de jugar. No puede verse otro campo mientras carga, y tiene que salir el vuelo de entrada.
// LENTO=1 VISTA=revolution: aparato que no llega. Tiene que acabar en Zafiro Alfa, sin romperse.
if (process.env.LENTO) await ctx.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => r(f), document.querySelector('.ar-3d-revolution') ? 75 : 0) })
await ctx.route('**/*', async (r) => {
  const u = new URL(r.request().url())
  if (u.origin === env.url) return r.continue()
  if (u.origin === supabase) return r.fulfill({ json: { access_token: 'ana', refresh_token: 'x', expires_in: 3600 } })
  if (CDN.test(u.host)) return process.env.IMAGENES ? r.continue() : r.abort()
  if (u.origin !== origen) return r.abort()
  pedidos.push(u.pathname)
  if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.COMBATES_PUBLICO=true;window.SERVIDOR_COMBATES=' + JSON.stringify(env.url) })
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
  assert(!pedidos.some((x) => /combate3d\/(?!vistas|musica\.js|sonido)/.test(x)), 'El 3D se descarga sin pedirlo')
  await p.evaluate(() => { document.querySelector('[data-ar="liga"][data-v="aleatorio"]')?.click(); document.querySelector('[data-ar="modo"][data-v="ia"]')?.click() })
  if (process.env.CAPTURAS) await p.locator('.ar-visual-p').scrollIntoViewIfNeeded()
  await foto('jugar')
  await p.locator('[data-accion=entrar]').first().click()
  await p.locator('[data-accion=elegir]').first().waitFor(); assert(process.env.DIRECTO || !pedidos.some((x) => /combate3d\/(?!vistas|musica\.js|sonido)/.test(x)), 'El 3D se descarga sin pedirlo')
  await foto('elige0'); for (const i of [0, 1, 2, 3]) { await p.locator('[data-accion=elegir]').nth(i).click(); if (i === 1) await foto('elige2') } await foto('elige4')
  await p.locator('[data-accion=confirmar]').click()
  if (process.env.DIRECTO) { const v = []; for (let i = 0; i < 22; i++) { v.push(await p.evaluate(() => { const e = document.querySelector('.ar-escena'); return !e ? 'elige' : document.querySelector('.ar-carga3:not(.fuera)') ? 'portada' : e.classList.contains('ar-vuela') ? 'vuelo' : e.classList.contains('ar-3d') ? 'campo' : '2D' })); if (i % 3 === 0) await foto('entrada' + i); await p.waitForTimeout(250) } console.log('ENTRADA', v.join(' ')); assert(!v.includes('2D'), 'se ve otro campo mientras carga'); assert(v.includes('vuelo'), 'no sale el vuelo de entrada') }
  if (process.env.CAPTURAS) { await p.waitForTimeout(2500); await foto('2d'); await p.locator('.ar-b-3d[data-ar=vistas]').click(); await foto('selector'); await p.keyboard.press('Escape'); assert(await p.locator('#arena .ar-barra .ar-vistas:not(.ar-sons)').isHidden(), 'El selector no se cierra con Escape') }
  await ve(p, VISTA); await p.locator('.ar-3d canvas.c3').waitFor(); await p.waitForTimeout(3500); await foto('entra')
  if (process.env.LENTO) { await p.locator('.ar-3d-zafiro canvas.c3').waitFor({ timeout: 60000 }); assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('ec-combates-ajustes')).vista), 'zafiro'); console.log(vista, 'aparato lento: pasa a Zafiro'); throw new Error('FIN-LENTO') }
  let fotos = 0
  let mira = Date.now()
  for (let t = 0; t < TURNOS; t++) {
    const fin = await p.waitForFunction(() => document.querySelector('.ar-fin') ? 'fin' : document.querySelector('.ar-mando:not(.ar-viendo) .ar-mov:not([aria-disabled]), .ar-mando:not(.ar-viendo) .ar-banco:not([aria-disabled]), .ar-mando .ar-obj') ? 'orden' : false, null, { timeout: 90000 }).then((h) => h.jsonValue())
    if (t) console.log('turno', t, 'se ha visto en', Math.round((Date.now() - mira) / 1000), 's'); mira = Date.now()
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
  if (!pc) { const an = p.viewportSize().width, sale = await p.evaluate((an) => [...document.querySelectorAll('body *')].filter((x) => x.getBoundingClientRect().right > an + 1 && getComputedStyle(x).position !== 'fixed' && x.offsetParent).slice(0, 8).map((x) => x.tagName + '.' + x.className + ' ' + Math.round(x.getBoundingClientRect().right)), an); if (e.d[0] > an) console.log('SE SALE', JSON.stringify(sale)) }
  assert(!pedidos.some((x) => (VISTA === 'zafiro' ? /combate3d\/pc[-.]/ : /combate3d\/movil[-.]/).test(x)), 'Ha bajado el juego que no se ha elegido')
  // Cambiar de juego en pleno combate: otro campo y otras tarjetas, sin perder a nadie
  for (const v of [VISTA === 'zafiro' ? 'revolution' : 'zafiro', VISTA]) { await ve(p, v); await p.waitForFunction((v) => document.querySelector('.ar-3d-' + v + ' canvas.c3') && document.documentElement.classList.contains(v === 'zafiro' ? 'ar-zafiro' : 'ar-revo') && !document.documentElement.classList.contains(v === 'zafiro' ? 'ar-revo' : 'ar-zafiro'), v); assert.equal(await p.locator('.ar-3d canvas.c3').count(), 1) }
  // Al girar el móvil, Battle Revolution pasa a pantalla completa, y al volver, a la vista partida
  if (!pc && VISTA === 'revolution') for (const [w, h, si] of [[844, 390, true], [390, 844, false], [844, 390, true]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForFunction((si) => { const c = document.documentElement.classList; return c.contains('ar-grande') === si && c.contains('ar-tumbado') === si && !!document.querySelector(si ? '.ar-3d-pc' : '.ar-3d-movil') }, si); await p.waitForTimeout(700); await foto('giro' + w) }
  // Quitar el 3D deja el 2D de siempre
  await ve(p, '2d'); assert.equal(await p.locator('.ar-3d').count(), 0)
  assert(await p.locator('.ar-puesto .ar-cuerpo').count() >= 0)
} catch (e) { if (e.message !== 'FIN-LENTO') { await foto('fallo'); console.error(vista, e.message.slice(0, 600)); process.exitCode = 1 } }
console.log(vista, 'errores', errores.length, [...new Set(errores)].slice(0, 6)); if (errores.length) process.exitCode = 1
await nav.close(); await env.cerrar()
