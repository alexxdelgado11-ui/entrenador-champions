// Dos personas en la misma partida, las dos en 3D: una en móvil y otra en ordenador. Se corta internet y se recarga a mitad.
// Tras cada turno las dos pantallas deben enseñar los mismos Pokémon y la misma vida.   CHROMIUM=ruta node navegador-3d-online.mjs
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { entorno } from './entorno-prueba.mjs'
const origen = 'http://combates.prueba', supabase = 'https://demo.invalid', TURNOS = +process.env.TURNOS || 4
const env = await entorno({ origen, supabase, publica: 'sb_publishable_demo' })
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] })
const errores = []
async function abre(nombre, pc) {
  const ctx = await nav.newContext({ viewport: pc ? { width: 1000, height: 640 } : { width: 390, height: 760 }, isMobile: !pc, hasTouch: !pc, locale: 'es-ES' })
  await ctx.addInitScript(() => { localStorage.setItem('ec-instala', '"no"'); localStorage.setItem('ec-combates-ultimo', '{"guiado":true}'); localStorage.setItem('ec-combates-ajustes', '{"anim":"rapida","tres":true}'); window.PRUEBA3D = { fuerza: true, calidad: 'baja' } })
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url())
    if (u.origin === env.url) return r.continue()
    if (u.origin === supabase) return r.fulfill({ json: { access_token: nombre, refresh_token: 'x', expires_in: 3600 } })
    if (u.origin !== origen) return r.abort()
    if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.SERVIDOR_COMBATES=' + JSON.stringify(env.url) })
    return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname === '/' ? '/index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
  })
  const p = await ctx.newPage(); p.setDefaultTimeout(30000); p.quien = nombre
  p.on('pageerror', (e) => errores.push(nombre + ' ' + (e.stack || e.message).slice(0, 500))); p.on('console', (m) => m.type() === 'error' && !/Failed to load|net::|ERR_|WebSocket/.test(m.text()) && errores.push(nombre + ' ' + m.text().slice(0, 300)))
  await p.goto(origen + '/#combates'); await env.cuenta(nombre)
  await p.locator('[name=email]').fill(nombre + '@example.invalid'); await p.locator('[name=clave]').fill('SoloPrueba888'); await p.locator('[data-accion=registro]').click()
  await p.locator('#arena [name=nombre]').fill(nombre); await p.locator('[data-accion=alta]').click(); await p.locator('[data-accion=entrar]').waitFor()
  await p.evaluate(() => { document.querySelector('[data-ar="liga"][data-v="aleatorio"]')?.click(); document.querySelector('[data-ar="modo"][data-v="clasificatorio"]')?.click() })
  await p.locator('[data-accion=entrar]').first().click()
  return p
}
const toca = async (p) => { for (let k = 0; k < 9; k++) { const q = await p.evaluate(() => { const q = (s) => [...document.querySelectorAll('#arena ' + s)].find((b) => b.offsetParent && b.getAttribute('aria-disabled') !== 'true' && !b.disabled); const b = q('.ar-mando [data-accion=confirmar]') || q('.ar-obj:not(.ar-obj-a)') || q('.ar-mega[aria-pressed=false]') || q('.ar-mov') || q('.ar-banco'); if (!b) return ''; b.click(); return b.dataset.accion || b.dataset.ar }); if (!q) return; await p.waitForTimeout(80); if (q === 'confirmar') return } }
const espera = (p) => p.waitForFunction(() => (document.querySelector('.ar-fin') ? 'fin' : !document.querySelector('.ar-viendo') && document.querySelector('.ar-mando .ar-mov, .ar-mando .ar-banco, .ar-mando .ar-obj, .ar-en-espera') ? 'orden' : false), null, { timeout: 45000 }).then((h) => h.jsonValue())
const mira = (p) => p.evaluate(() => { const v = PRUEBA3D.puente?.visto() || {}, o = {}; for (const f of ['p', 'r']) for (const k of [0, 1]) { const s = document.querySelector(`.ar-huds-${f} .ar-hud:nth-of-type(${k + 2}) .ar-vida, .ar-huds-${f} .ar-hud`), h = document.querySelectorAll(`.ar-huds-${f} .ar-hud`)[k]?.querySelector('.ar-vida'); o[f + k] = [v[f + k], h ? +h.getAttribute('aria-valuenow') : 0] } return { o, tres: !!document.querySelector('.ar-3d') } })
try {
  const [a, b] = await Promise.all([abre('Movil', false), abre('Ordenador', true)])
  for (const p of [a, b]) { await p.locator('[data-accion=elegir]').first().waitFor(); for (const i of [0, 1, 2, 3]) await p.locator('[data-accion=elegir]').nth(i).click(); await p.locator('[data-accion=confirmar]').click() }
  for (let t = 1; t <= TURNOS; t++) {
    const f = await Promise.all([espera(a), espera(b)]); if (f.includes('fin')) { console.log('fin en', t); break }
    // Hasta 6 s para que las dos escenas se asienten; luego, tienen que decir lo mismo.
    let A, B, ok = false
    for (let i = 0; i < 12 && !ok; i++) { ;[A, B] = await Promise.all([mira(a), mira(b)]); ok = ['0', '1'].every((k) => JSON.stringify(A.o['p' + k]) === JSON.stringify(B.o['r' + k]) && JSON.stringify(A.o['r' + k]) === JSON.stringify(B.o['p' + k])); if (!ok) await a.waitForTimeout(500) }
    assert(ok, 'No ven lo mismo: ' + JSON.stringify([A, B])); assert(A.tres && B.tres, 'Alguno ha perdido el 3D')
    console.log('turno', t, JSON.stringify(A.o))
    await Promise.all([toca(a), toca(b)])
    if (t === 1) { await a.waitForTimeout(700); await a.context().setOffline(true); await a.waitForTimeout(4000); await a.context().setOffline(false); console.log('  internet cortado 4 s en el móvil, en plena animación') }
    if (t === 2) { await b.waitForTimeout(900); await b.reload(); console.log('  página recargada en el ordenador, en plena animación') }
  }
  console.log('BIEN')
} catch (e) { console.error(e.message.slice(0, 900)); process.exitCode = 1 }
console.log('errores', errores.length, [...new Set(errores)].slice(0, 5)); if (errores.length) process.exitCode = 1
await nav.close(); await env.cerrar()
