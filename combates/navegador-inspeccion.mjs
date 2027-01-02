// La ventana que sale al tocar un Pokémon en el campo y «Mis sets» en la pantalla de elegir, con un combate de verdad contra la máquina.
//   HOJA=CTS TURNOS=n FOTOS=carpeta node navegador-inspeccion.mjs vista tamaño [idioma]      vista: 2d | zafiro | revolution      tamaño: 390x844, 844x390, 1440x900…
// Comprueba: consultar un set sin perder lo elegido, tocar un Pokémon en el campo, ver el estado del campo, seguir jugando con la ventana abierta y que nada pare el turno.
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
import { abrir } from './red.mjs'

const [vista = '2d', tam = '390x844', idioma = 'es'] = process.argv.slice(2),
  [width, height] = tam.split('x').map(Number),
  movil = Math.min(width, height) < 600,
  origen = 'http://combates.prueba',
  FOTOS = process.env.FOTOS,
  nombre = `${vista}-${tam}${idioma === 'es' ? '' : '-' + idioma}`
if (FOTOS) mkdirSync(FOTOS, { recursive: true })
const app = await abrir({ transaccion: async () => {}, config: { origen, supabase: 'https://demo.invalid', publica: 'sb_publishable_demo' }, secreto: randomBytes(32) })
await new Promise((ok) => app.http.listen(0, '127.0.0.1', ok))
const servidor = 'http://127.0.0.1:' + app.http.address().port
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'msedge' }), args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] })
const errores = [],
  avisos = []
const ctx = await nav.newContext({ viewport: { width, height }, deviceScaleFactor: movil ? 3 : 1, isMobile: movil, hasTouch: movil, locale: 'es-ES', ...(process.env.QUIETO ? { reducedMotion: 'reduce' } : {}) })
await ctx.addInitScript(([vista, idioma, lento, sitio]) => {
  if (!location.protocol.startsWith('http')) return
  const set = (s, i, a, n, m, p) => ({ s, i, a, n, m, p })
  const caja = [set('Rillaboom', 'assaultvest', 'grassysurge', 'Adamant', ['fakeout', 'grassyglide', 'woodhammer', 'highhorsepower'], [32, 32, 0, 0, 2, 0]), set('Heatran', 'shucaberry', 'flashfire', 'Modest', ['heatwave', 'earthpower', 'flashcannon', 'protect'], [32, 0, 2, 32, 0, 0])]
  const eq = ['Charizard', 'Incineroar', 'Garchomp', 'Milotic', 'Sneasler', 'Basculegion'].map((s) => set(s, '', '', 'Jolly', ['protect', '', '', ''], [0, 0, 0, 0, 0, 0]))
  localStorage.setItem('ec-instala', '"no"')
  localStorage.setItem('ec-lang', JSON.stringify(idioma))
  localStorage.setItem('ec-miCaja', JSON.stringify({ v: 1, reg: 'M-D', h: caja.map((x, t) => ({ x, t })), c: {} }))
  localStorage.setItem('ec-teams', JSON.stringify([{ id: 'prueba1', name: 'Mi equipo de prueba', reg: 'M-D', mons: eq }]))
  localStorage.setItem('ec-combates-ajustes', JSON.stringify({ anim: 'rapida', animE: true, vista, musica: false, efectos: false, ...(sitio ? { sitios: { [vista]: sitio } } : {}) }))
  window.PRUEBA3D = { fuerza: true }
  // LENTO=1: un móvil que va fluido, pero no con más nitidez. Tiene que volver a la de siempre sin perder calidad.
  const raf = requestAnimationFrame.bind(window), pide = (window.__nitidez = [])
  window.requestAnimationFrame = (f) => raf((t) => { const c = document.querySelector('canvas.c3'), k = c && Math.round((c.width / c.clientWidth) * 100) / 100; if (k && pide.at(-1) !== k) pide.push(k); lento && k > 2.1 ? setTimeout(() => f(performance.now()), 14) : f(t) })
}, [vista, idioma, !!process.env.LENTO, process.env.SITIO /* SITIO=marea: en qué campo se juega */])
await ctx.route('**/*', async (r) => {
  const u = new URL(r.request().url())
  if (u.origin === servidor || /raw\.githubusercontent\.com|play\.pokemonshowdown\.com|cdn\.jsdelivr\.net/.test(u.host)) return r.continue()
  if (u.origin !== origen) return r.abort()
  if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.COMBATES_PUBLICO=false;window.COMBATES_CERRADOS=false;window.SERVIDOR_COMBATES=' + JSON.stringify(servidor) })
  return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
})
const p = await ctx.newPage()
p.setDefaultTimeout(30000)
p.on('pageerror', (e) => errores.push((e.stack || e.message).slice(0, 400)))
p.on('console', (m) => m.type() === 'error' && !/Failed to load|net::|ERR_|WebSocket/.test(m.text()) && errores.push(m.text().slice(0, 300)))
let n = 0
const foto = async (k) => FOTOS && (await p.screenshot({ path: `${FOTOS}/${nombre}-${++n}-${k}.png` }))
const ins = p.locator('.ar-ins')
// Toca donde se ve el Pokémon, como un dedo: por coordenadas, no por el elemento.
const donde = (pos) => p.evaluate((pos) => { const e = document.querySelector('.ar-escena'), r = e.getBoundingClientRect(), c = document.querySelector(`.ar-puesto[data-pos="${pos}"]`)?._caja, z = r.width / e.offsetWidth; if (!c) return
  // Una parte suya que se vea: las placas y la tira de iconos pueden taparle algo.
  for (const d of [0, -0.25, 0.25, -0.4]) for (const s of [0, -0.2, 0.2]) { const x = r.left + (c.cx + c.w * s) * z, y = r.top + (c.cy + c.h * d) * z, q = document.elementFromPoint(x, y); if (q?.closest('.ar-escena') && !q.closest('button')) return [x, y] } }, pos)
const toca = async (pos) => { const q = await donde(pos); assert(q, 'sin sitio para ' + pos); await (movil ? p.touchscreen.tap(...q) : p.mouse.click(...q)) }
const libre = () => p.waitForFunction(() => document.querySelector('.ar-fin') ? 'fin' : document.querySelector('.ar-mando:not(.ar-viendo) .ar-mov, .ar-mando:not(.ar-viendo) .ar-banco') ? 'orden' : false, null, { timeout: 90000 }).then((h) => h.jsonValue())
const ordena = async () => {
  for (let k = 0; k < 10; k++) {
    const q = await p.evaluate(() => { const q = (s) => [...document.querySelectorAll('#arena ' + s)].find((b) => b.offsetParent && b.getAttribute('aria-disabled') !== 'true' && !b.disabled), b = q('.ar-mando [data-accion=confirmar]') || q('.ar-obj:not(.ar-obj-a)') || q('.ar-mov') || q('.ar-banco'); b?.click(); return b?.dataset.accion || b?.dataset.ar })
    if (!q || q === 'confirmar') return
    await p.waitForTimeout(60)
  }
}
try {
  await p.goto(origen + (idioma === 'es' ? '/' : '/' + idioma.toLowerCase() + '/') + '#combates') // el idioma va en la dirección
  await p.locator('#arena [name=nombre]').fill('Ana')
  await p.locator('[data-accion=alta]').click()
  await p.locator('[data-ar="liga"][data-v="aleatorio"]').click()
  await p.locator('[data-ar="modo"][data-v="ia"]').click()
  // El menú vuelve siempre a Gran Coliseo: la vista se elige aquí.
  await p.evaluate((v) => document.querySelector(`[data-ar="juego3"][data-v="${v}"]`).click(), vista)
  if (process.env.HOJA) await p.locator(`[data-ar="hoja"][data-v="${process.env.HOJA}"]`).click()
  if (process.env.CLARO) await p.emulateMedia({ colorScheme: 'light' }), await p.evaluate(() => document.querySelector('#modo')?.click())
  await foto('menu-arriba')
  await p.locator('.ar-hojas').scrollIntoViewIfNeeded()
  await foto('menu')
  await p.locator('[data-accion=entrar]').first().click()
  // Con la lista abierta se ve lo del rival desde el principio; con la cerrada, nada.
  await p.locator('.ar-vs-rival .ar-vs-f').first().click()
  await p.locator('#ar-que[open] .ar-hoja-f').waitFor()
  await p.waitForTimeout(400)
  await foto('ficha-rival')
  const rival = await p.evaluate(() => ({ ocultos: document.querySelectorAll('#ar-que .ar-hoja-movs em').length, movs: document.querySelectorAll('#ar-que .ar-hoja-movs b').length }))
  assert(process.env.HOJA === 'CTS' ? rival.ocultos === 4 && !rival.movs : rival.movs > 0 && !rival.ocultos, 'lista del rival: ' + JSON.stringify(rival))
  await p.locator('#ar-que .ar-cerrar').click()
  await p.locator('[data-accion=elegir]').first().waitFor()
  // ---- Mis sets ----
  for (const i of [0, 1]) await p.locator('[data-accion=elegir]').nth(i).click()
  await p.waitForTimeout(1800)
  await foto('elige')
  await p.locator('.ar-b-sets').click()
  await p.locator('#ar-cajon-sets[open] .ar-set').first().waitFor()
  assert.equal(await p.locator('.ar-set').count(), 8, 'los de la caja y los del equipo')
  await p.waitForTimeout(700)
  await foto('sets')
  assert(/\d:\d\d/.test(await p.locator('#ar-cajon-sets .ar-tiempo').textContent()), 'el reloj se sigue viendo')
  await p.locator('.ar-set-q').fill(await p.locator('.ar-set b').first().innerText()) // por su nombre, en el idioma que toque
  assert.equal(await p.locator('.ar-set:visible').count(), 1)
  await p.locator('.ar-set-q').fill('')
  await p.locator('#ar-cajon-sets .ar-cerrar').click()
  assert.equal(await p.locator('.ar-e4-b[aria-pressed=true]').count(), 2, 'lo elegido sigue elegido')
  const corta = await p.evaluate(() => [...document.querySelectorAll('.ar-vs-pie button')].filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.innerText))
  if (corta.length) avisos.push('se corta: ' + corta)
  for (const i of [2, 3]) await p.locator('[data-accion=elegir]').nth(i).click()
  await p.locator('[data-accion=confirmar]').click()
  // ---- Inspección ----
  await libre()
  if (vista !== '2d') await p.locator('canvas.c3-ya').waitFor()
  await p.waitForTimeout(3500)
  assert.equal(await p.locator('canvas.c3:not(.c3-antes)').count(), vista === '2d' ? 0 : 1, 'se juega en la vista pedida')
  await foto('campo')
  for (const pos of ['r0', 'r1', 'p0', 'p1']) {
    const quien = await p.evaluate((pos) => document.querySelector(`.ar-puesto[data-pos="${pos}"]`)?.dataset, pos)
    if (!quien) continue
    await toca(pos)
    await ins.waitFor()
    const l = await p.evaluate(() => document.querySelector('.ar-ins').dataset.lado)
    assert.equal(l, pos[0], 'se abre el del lado tocado ' + pos)
    await p.waitForTimeout(900)
    await foto('mira-' + pos)
    const t = await p.evaluate(() => { const z = document.querySelector('.ar-ins'), r = z.getBoundingClientRect(), c = document.querySelector('.ar-escena').getBoundingClientRect(); return { txt: z.innerText.replace(/\s+/g, ' '), sale: r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1, tapa: Math.round((Math.max(0, Math.min(r.right, c.right) - Math.max(r.left, c.left)) * Math.max(0, Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top))) / (c.width * c.height) * 100), queda: z.querySelector('.ar-ins-z').scrollHeight - z.querySelector('.ar-ins-z').clientHeight, ancho: z.querySelector('.ar-ins-z').scrollWidth - z.querySelector('.ar-ins-z').clientWidth } })
    // Qué Pokémon quedan debajo de la ventana
    const bajo = await p.evaluate(() => { const r = document.querySelector('.ar-ins').getBoundingClientRect(), e = document.querySelector('.ar-escena').getBoundingClientRect(); return [...document.querySelectorAll('.ar-puesto')].filter((x) => x._caja && x._caja.cx + e.left > r.left && x._caja.cx + e.left < r.right && x._caja.cy + e.top > r.top && x._caja.cy + e.top < r.bottom).map((x) => x.dataset.pos) })
    console.log(nombre, pos, await ins.getAttribute('data-sitio'), 'tapa', t.tapa + '% del campo', 'debajo', bajo.join() || 'nadie', 'desliza', t.queda, '·', t.txt)
    assert(!t.txt.includes('≈'), 'no se dan pistas')
    assert(!t.sale, 'se sale de la pantalla')
    assert(t.ancho <= 1, 'se corta de ancho')
    // Otra vez el mismo: se cierra
    await p.locator('.ar-ins [data-ar=mira-no]').click()
    assert.equal(await ins.count(), 0, 'se cierra con la X')
  }
  // Placa, ficha completa y Escape
  await p.locator('.ar-huds-r .ar-placa').first().click()
  await ins.waitFor()
  await p.locator('.ar-ins [data-ar=ficha]').click()
  await p.locator('#ar-que[open] .ar-hoja-f').waitFor()
  await p.locator('#ar-que .ar-cerrar').click()
  await p.keyboard.press('Escape')
  assert.equal(await ins.count(), 0, 'se cierra con Escape')
  // Con diez segundos o menos y órdenes por dar, se quita sola
  await p.locator('.ar-huds-r .ar-placa').first().click()
  await ins.waitFor()
  await p.evaluate(() => { for (const z of document.querySelectorAll('.ar-tiempo')) (z._fin = z.dataset.fin), (z.dataset.fin = Date.now() + 9000) })
  await ins.waitFor({ state: 'detached', timeout: 5000 })
  await p.evaluate(() => { for (const z of document.querySelectorAll('.ar-tiempo')) if (z._fin) z.dataset.fin = z._fin })
  await p.waitForTimeout(1300)
  // AJUSTES=1: los ajustes del combate se tocan, se guardan y hacen algo.
  if (process.env.AJUSTES) {
    await p.locator('.ar-b-menu').first().click()
    await p.locator('#ar-menu-c[open] .ar-ajustes').waitFor()
    for (const [k, v] of [['letras', 'si'], ['volumen', '0.45'], ...(vista === 'revolution' ? [['zoom', 'no'], ['camara', 'no']] : [])]) await p.locator(`#ar-menu-c [data-ar="${k}"][data-v="${v}"]`).click()
    await p.waitForTimeout(400)
    await foto('ajustes')
    const a = await p.evaluate(() => ({ ...JSON.parse(localStorage.getItem('ec-combates-ajustes')), clase: document.documentElement.classList.contains('ar-letras'), corta: [...document.querySelectorAll('#ar-menu-c button')].filter((b) => b.scrollWidth > b.clientWidth + 2).map((b) => b.innerText) }))
    console.log(nombre, 'ajustes', JSON.stringify({ zoom: a.zoom, letras: a.letras, vol: a.vol, camara: a.camara, clase: a.clase, corta: a.corta }))
    assert(a.letras && a.clase && a.vol === 0.45 && (vista !== 'revolution' || (!a.zoom && !a.camara)), 'los ajustes no se guardan')
    await p.keyboard.press('Escape')
    await p.waitForTimeout(500)
    await foto('letras-grandes')
  }
  // ---- El turno sigue con la ventana abierta y ella se pone al día ----
  let pasa = false, vistos = 0, conCampo = 0, cambios = 0
  for (let t = 0; t < (+process.env.TURNOS || 3); t++) {
    if ((await libre()) === 'fin') break
    await p.waitForTimeout(150)
    const placa = p.locator('.ar-huds-r .ar-placa').first()
    if (await placa.count()) { if (!(await ins.count())) await placa.click(); vistos++ }
    const antes = await ins.innerText().catch(() => ''), estaba = await placa.innerText().catch(() => '')
    const reloj = () => p.evaluate(() => document.querySelector('.ar-huds .ar-tiempo')?.textContent)
    const r0 = await reloj(); if (r0) await p.waitForFunction((r0) => document.querySelector('.ar-huds .ar-tiempo')?.textContent !== r0, r0, { timeout: 12000 }).catch(() => assert.fail('el reloj no sigue')) // tras cada turno espera unos segundos a propósito
    await ordena()
    await p.locator('.ar-viendo').waitFor({ timeout: 15000 }).catch(() => {})
    for (let k = 0; k < 40 && (await p.locator('.ar-viendo').count()); k++) {
      await p.waitForTimeout(300)
      if ((await placa.innerText({ timeout: 300 }).catch(() => estaba)) !== estaba) pasa = true
      const h = await p.evaluate(() => { const z = document.querySelector('.ar-ins'); return z && { t: z.innerText, li: z.querySelectorAll('.ar-ins-c li').length } })
      if (h && h.t !== antes) cambios++
      if (h?.li) { if (!conCampo++) { await foto('con-campo'); console.log(nombre, 'campo:', h.t.replace(/\s+/g, ' ')) } }
    }
    if (t === 0) await foto('tras-turno')
    // Al tocar decidir, los mandos están a la vista
    await p.waitForTimeout(300)
    if (await p.locator('.ar-mando:not(.ar-viendo) .ar-mov, .ar-mando:not(.ar-viendo) .ar-banco').count()) assert(await p.evaluate(() => { const b = document.querySelector('.ar-mando .ar-mov, .ar-mando .ar-banco').getBoundingClientRect(); return !document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.closest('.ar-ins') }), 'la ventana tapa los mandos al tocar decidir')
  }
  // FINAL=1: salta los turnos hasta acabar y mira la pantalla de victoria o derrota.
  if (process.env.FINAL) {
    for (let t = 0; t < 60; t++) {
      if (await p.locator('.ar-fin .ar-fin-acc').count()) break
      await p.evaluate(() => { document.querySelector('.ar-ins [data-ar=mira-no]')?.click(); document.querySelector('#arena [data-ar=saltar]')?.click() })
      if (await p.locator('.ar-mando:not(.ar-viendo) .ar-mov, .ar-mando:not(.ar-viendo) .ar-banco').count()) await ordena()
      await p.waitForTimeout(700)
    }
    await p.locator('.ar-fin .ar-fin-acc').waitFor({ timeout: 20000 })
    await p.waitForTimeout(2600)
    await foto('final')
    const f = await p.evaluate(() => { const m = document.querySelector('.ar-fin-mvp'), r = m?.getBoundingClientRect(); return { mvp: m?.innerText.replace(/\s+/g, ' '), ancho: r && Math.round(r.width), sale: document.documentElement.scrollWidth > innerWidth + 1, botones: [...document.querySelectorAll('.ar-fin-acc button')].map((b) => b.innerText.trim()) } })
    console.log(nombre, 'final', JSON.stringify(f))
    assert(f.mvp, 'sin MVP')
    assert(!f.sale, 'el final se sale de ancho')
  }
  console.log(nombre, 'turnos con la ventana', vistos, '· se puso al día', cambios, 'veces · con efectos en el campo', conCampo)
  if (pasa) assert(cambios > 0, 'la ventana no cambia durante el turno')
  if (vista !== '2d') {
    const d = await p.evaluate(async () => { const c = document.querySelector('canvas.c3'), L = []; let a = performance.now(); await new Promise((ok) => { const f = (t) => { L.push(t - a); a = t; L.length < 180 ? requestAnimationFrame(f) : ok() }; requestAnimationFrame(f) }); L.sort((x, y) => x - y); return { lienzo: c && [c.width, c.height, +(c.width / c.clientWidth).toFixed(2)], ms: Math.round(L[90] * 10) / 10, peor: Math.round(L[171]), nitidez: window.__nitidez, calidad: Object.entries(localStorage).filter(([k]) => /3d-calidad/.test(k)) } })
    console.log(nombre, 'dibujo', JSON.stringify(d))
  }
} catch (e) {
  await foto('fallo')
  console.error(nombre, 'FALLO', e.message.slice(0, 500))
  process.exitCode = 1
}
console.log(nombre, 'errores', errores.length, [...new Set(errores)].slice(0, 4), avisos.join(' | '))
if (errores.length) process.exitCode = 1
await nav.close()
await app.cerrar()
process.exit()
