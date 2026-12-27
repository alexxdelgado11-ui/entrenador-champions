// Dos personas en la misma partida, las dos en 3D: una en móvil y otra en ordenador. Se corta internet y se recarga a mitad.
// Tras cada turno las dos pantallas deben enseñar los mismos Pokémon y la misma vida.   CHROMIUM=ruta node navegador-3d-online.mjs
// Con Ilusión, el dueño ve a su Zoroark y el rival tiene que ver el disfraz: se compara con lo guardado en el servidor. ILUSION=1 pone un Zoroark de titular para probarlo siempre.
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { entorno } from './entorno-prueba.mjs'
import { generar } from './catalogo.mjs'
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
    if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.COMBATES_PUBLICO=true;window.SERVIDOR_COMBATES=' + JSON.stringify(env.url) })
    return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname === '/' ? '/index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
  })
  const p = await ctx.newPage(); p.setDefaultTimeout(30000); p.quien = nombre
  p.on('pageerror', (e) => errores.push(nombre + ' ' + (e.stack || e.message).slice(0, 500))); p.on('console', (m) => m.type() === 'error' && !/Failed to load|net::|ERR_|WebSocket/.test(m.text()) && errores.push(nombre + ' ' + m.text().slice(0, 300)))
  await p.goto(origen + '/#combates'); await env.cuenta(nombre)
  await p.locator('[name=email]').fill(nombre + '@example.invalid'); await p.locator('[name=clave]').fill('SoloPrueba888'); await p.locator('[data-accion=registro]').click()
  await p.locator('#arena [name=nombre]').fill(nombre); await p.locator('[data-accion=alta]').click(); await p.locator('[data-accion=entrar]').waitFor()
  await p.evaluate((seis) => { document.querySelector('[data-ar="liga"][data-v="aleatorio"]')?.click(); document.querySelector(`[data-ar="modo"][data-v="${seis ? 'amistoso' : 'clasificatorio'}"]`)?.click(); if (seis) document.querySelector('[data-ar="seis"][data-v="1"]').click() }, !!process.env.SEIS) // SEIS=1: con los seis Pokémon, sin puntos
  await p.locator('[data-accion=entrar]').first().click()
  return p
}
const toca = async (p) => { for (let k = 0; k < 9; k++) { const q = await p.evaluate(() => { const q = (s) => [...document.querySelectorAll('#arena ' + s)].find((b) => b.offsetParent && b.getAttribute('aria-disabled') !== 'true' && !b.disabled); const b = q('.ar-mando [data-accion=confirmar]') || q('.ar-obj:not(.ar-obj-a)') || q('.ar-mega[aria-pressed=false]') || q('.ar-mov') || q('.ar-banco'); if (!b) return ''; b.click(); return b.dataset.accion || b.dataset.ar }); if (!q) return; await p.waitForTimeout(80); if (q === 'confirmar') return } }
const espera = (p) => p.waitForFunction(() => (document.querySelector('.ar-fin') ? 'fin' : !document.querySelector('.ar-viendo') && document.querySelector('.ar-mando .ar-mov, .ar-mando .ar-banco, .ar-mando .ar-obj, .ar-en-espera') ? 'orden' : false), null, { timeout: 45000 }).then((h) => h.jsonValue())
const mira = (p) => p.evaluate(() => { const v = PRUEBA3D.puente?.visto() || {}, o = {}; for (const f of ['p', 'r']) for (const k of [0, 1]) { const s = document.querySelector(`.ar-huds-${f} .ar-hud:nth-of-type(${k + 2}) .ar-vida, .ar-huds-${f} .ar-hud`), h = document.querySelectorAll(`.ar-huds-${f} .ar-hud`)[k]?.querySelector('.ar-vida'); o[f + k] = [v[f + k], h ? +h.getAttribute('aria-valuenow') : 0, document.querySelectorAll(`.ar-huds-${f} .ar-hud`)[k]?.querySelector('.ar-placa-cab b')?.textContent] } return { o, tres: !!document.querySelector('.ar-3d') } })
// Con un disfraz, las dos pantallas dibujan al imitado y la vida es la misma. Quién es de verdad solo lo dice la placa de su dueño.
const iguales = (suyo, ajeno, disfraz) => suyo[0] === ajeno[0] && suyo[1] === ajeno[1] && (disfraz ? ajeno[0] === disfraz.especieId && /Zoroark/.test(suyo[2]) && !/Zoroark/.test(ajeno[2]) : suyo[2] === ajeno[2])
const disfraces = async () => { const { rows: [c] } = await env.db.query("SELECT estado,(SELECT nombre FROM arena.usuarios WHERE id=a) a FROM arena.combates ORDER BY creado DESC LIMIT 1"), g = JSON.parse(c.estado), de = (l) => g.lados[l].campo.map((n) => (n === null ? null : g.lados[l].disfraz?.[n])); return c.a === 'Movil' ? [de(0), de(1)] : [de(1), de(0)] }
let disfrazados = 0, descubiertos = 0
try {
  let a, b
  if (process.env.ILUSION) {
    const otros = generar().filter((x) => !/^Zoroark/.test(x.nombre)).slice(0, 5), z = { nombre: 'Zoroark', objeto: '', habilidad: 'Ilusión', naturaleza: 'Modesta', puntos: [32, 0, 0, 0, 0, 0], movs: ['Pulso Umbrío', 'Protección'] }
    a = await abre('Movil', false); await a.locator('[data-accion=cancelarSala]').first().waitFor(); await env.db.query('UPDATE arena.salas SET equipo=$1', [JSON.stringify([z, ...otros])]); b = await abre('Ordenador', true)
  } else [a, b] = await Promise.all([abre('Movil', false), abre('Ordenador', true)])
  for (const p of [a, b]) { await p.locator('[data-accion=elegir]').first().waitFor(); for (const i of [0, 1, 2, 3]) await p.locator('[data-accion=elegir]').nth(i).click(); await p.locator('[data-accion=confirmar]').click() }
  for (let t = 1; t <= TURNOS; t++) {
    const f = await Promise.all([espera(a), espera(b)]); if (f.includes('fin')) { console.log('fin en', t); break }
    // Hasta 6 s para que las dos escenas se asienten; luego, tienen que decir lo mismo.
    let A, B, ok = false, dA, dB
    for (let i = 0; i < 12 && !ok; i++) { ;[A, B, [dA, dB]] = await Promise.all([mira(a), mira(b), disfraces()]); ok = [0, 1].every((k) => iguales(A.o['p' + k], B.o['r' + k], dA[k]) && iguales(B.o['p' + k], A.o['r' + k], dB[k])); if (!ok) await a.waitForTimeout(500) }
    assert(ok, 'No ven lo mismo: ' + JSON.stringify([A, B, dA, dB])); assert(A.tres && B.tres, 'Alguno ha perdido el 3D')
    const hay = [...dA, ...dB].filter(Boolean).length; if (disfrazados && !hay) descubiertos++; disfrazados += hay; console.log('turno', t, JSON.stringify(A.o), hay ? 'con Ilusión: ' + JSON.stringify([...dA, ...dB].filter(Boolean).map((x) => x.especie)) : '')
    await Promise.all([toca(a), toca(b)])
    if (t === 1) { await a.waitForTimeout(700); await a.context().setOffline(true); await a.waitForTimeout(4000); await a.context().setOffline(false); console.log('  internet cortado 4 s en el móvil, en plena animación') }
    if (t === 2) { await b.waitForTimeout(900); await b.reload(); console.log('  página recargada en el ordenador, en plena animación') }
  }
  if (process.env.ILUSION) assert(disfrazados, 'No ha salido ningún disfraz')
  console.log('BIEN · turnos con disfraz', disfrazados, '· sin él después', descubiertos)
} catch (e) { console.error(e.message.slice(0, 900)); process.exitCode = 1 }
console.log('errores', errores.length, [...new Set(errores)].slice(0, 5)); if (errores.length) process.exitCode = 1
await nav.close(); await env.cerrar()
