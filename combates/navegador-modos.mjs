// Recorrido real de los modos en la página: crear equipo desde Combates, volver, avisos, cuatro partidas y cuatro Top 100.
// CHROMIUM=ruta node navegador-modos.mjs   (CAPTURAS=carpeta guarda las pantallas)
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
const MEZCLA = ['Charizard', 'Venusaur', 'Blastoise', 'Garchomp', 'Scizor', 'Raichu'].map((s, i) => ({
  s, i: i ? '' : 'charizarditey', a: ['blaze', 'overgrow', 'torrent', 'roughskin', 'technician', 'static'][i], n: 'Timid', p: [2, 0, 0, 32, 0, 32], m: ['protect', '', '', ''],
}))
async function abrir(nombre, ancho, modo) {
  await env.cuenta(nombre)
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: ancho < 760 ? 844 : 768 }, screen: { width: ancho, height: 844 }, isMobile: ancho < 760, hasTouch: ancho < 760, locale: 'es-ES' })
  await ctx.addInitScript(([mons, modo]) => {
    if (localStorage.getItem('ec-teams')) return
    localStorage.setItem('ec-modo', JSON.stringify(modo))
    localStorage.setItem('ec-combates-ultimo', '{"guiado":true}')
    localStorage.setItem('ec-teams', JSON.stringify([{ id: 'mezcla', rev: 1, reg: 'M-D', name: 'Mezcla', mons }]))
  }, [MEZCLA, modo])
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
  await p.locator('[data-accion=entrar]').waitFor()
  p.nombre = nombre
  p.ancho = ancho
  return p
}
let n = 0
async function foto(p, k) {
  const d = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
  assert(d[0] <= d[1] + 1, `${k} ${p.ancho} se sale: ${d}`)
  if (process.env.CAPTURAS) await p.screenshot({ path: `${process.env.CAPTURAS}/m${String(++n).padStart(2, '0')}-${k}-${p.ancho}.png`, fullPage: k !== 'buscador' })
}
const liga = (p, v) => p.locator(`[data-ar=liga][data-v=${v}]`).click()
const entrar = (p) => p.locator('[data-accion=entrar]').click()
const marcado = (p) => p.locator('.ar-eq-b[data-ar=equipo][aria-pressed=true] b')
const enBase = async (sql) => (await env.db.query(sql)).rows

async function crear(p, modo, primero) {
  await liga(p, modo)
  assert.equal(await p.locator('.ar-eq-no').count(), 1)
  // El equipo mezclado se puede tocar, pero no entra en la cola y dice qué Pokémon falla.
  await p.locator('.ar-eq-no .ar-eq-b').click()
  await p.locator('.ar-nomodo').waitFor()
  assert.match(await p.locator('.ar-nomodo').innerText(), modo === 'tipo' ? /no es de tipo/ : /no puede megaevolucionar/)
  await p.locator('[data-ar=modo][data-v=clasificatorio]').click()
  await entrar(p)
  await p.waitForTimeout(300)
  assert.equal((await enBase('SELECT * FROM arena.salas')).length, 0)
  await foto(p, 'no-vale-' + modo)
  await p.locator('[data-accion=crearApp]').first().click()
  await p.locator('#s-q').fill(primero)
  await p.locator('#s-r [data-v]').first().click()
  // Con uno elegido, el buscador ya solo enseña los que valen.
  const tipos = await p.locator('#s-r [data-v]').evaluateAll((l) => l.map((x) => x.textContent))
  if (modo === 'tipo') assert(tipos.length > 10 && tipos.every((t) => /Fuego/.test(t)), JSON.stringify(tipos))
  assert(!tipos.some((t) => /Rillaboom/.test(t)))
  await foto(p, 'buscador')
  await p.locator('#s-c').click()
  assert.equal(await p.locator('#cuenta6').innerText(), '6/6')
  await p.locator('#s-ok').click()
  await p.locator('.vueltaCombates').waitFor()
  assert.match(await p.locator('.vueltaCombates').innerText(), /Listo para jugar/)
  await foto(p, 'equipo-' + modo)
  const nombre = (modo === 'tipo' ? 'Fuego de ' : 'Megas de ') + p.nombre
  await p.locator('#q-nm').fill(nombre)
  assert.equal(await p.evaluate(() => document.body.dataset.tab), 'combates', 'el editor se abre sin salir de Combates')
  await p.locator('.vueltaCombates [data-cb=guarda]').click()
  await p.locator('[data-accion=entrar]').waitFor()
  assert.equal(await p.locator('[data-ar=liga][aria-pressed=true]').getAttribute('data-v'), modo, 'vuelve al mismo modo')
  assert.equal(await p.locator('[name=modo]').inputValue(), 'clasificatorio')
  assert.equal(await marcado(p).innerText(), nombre, 'queda elegido')
  await foto(p, 'portada-' + modo)
}
try {
  const [a, b] = await Promise.all([abrir('Luz', 390, 'light'), abrir('Roca', 1366, 'dark')])
  // Con equipos propios se empieza en Normal.
  assert.equal(await a.locator('[data-ar=liga][aria-pressed=true]').getAttribute('data-v'), 'personalizado')
  await a.locator('[data-accion=clasificacion]').click()
  await a.getByText('Aún no hay jugadores').waitFor()
  await foto(a, 'top-vacio')
  await a.locator('[data-accion=jugar]').click()
  for (const p of [a, b]) {
    await crear(p, 'tipo', 'Arcanine')
    await crear(p, 'megas', 'Charizard').catch((e) => { throw Error(p.nombre + ' ' + e.message) })
  }
  // El equipo creado sigue en la pestaña Equipo después de recargar.
  await a.goto(origen + '/#equipo')
  await a.reload()
  await a.locator('#seleccion5').click()
  for (const t of ['Fuego de Luz', 'Megas de Luz']) await a.locator('#mis5 b', { hasText: t }).waitFor()
  await a.goto(origen + '/#combates')
  await a.reload()
  await a.locator('[data-accion=entrar]').waitFor()
  const LIGAS = ['personalizado', 'aleatorio', 'tipo', 'megas']
  for (const [i, l] of LIGAS.entries()) {
    for (const p of [a, b]) {
      await liga(p, l)
      await p.locator('[data-ar=modo][data-v=clasificatorio]').click()
      if (p === a) await foto(p, 'antes-' + l)
      await entrar(p)
      if (p === a) await p.locator('.ar-buscando').waitFor()
    }
    for (const p of [a, b]) {
      await p.locator('[data-accion=elegir]').first().waitFor()
      for (let k = 0; k < 4; k++) await p.locator('[data-accion=elegir]').nth(k).click()
      await p.locator('.ar-juego [data-accion=confirmar]').click()
    }
    await b.locator('.ar-mov').first().waitFor({ timeout: 45000 })
    await b.locator('.ar-b-menu').click()
    await b.locator('dialog[open] [data-accion=rendir]').click()
    for (const p of [a, b]) await p.locator('.ar-fin [data-accion=volver]').click()
    const filas = await enBase("SELECT liga,elo,victorias v FROM arena.clasificaciones JOIN arena.usuarios u ON u.id=usuario WHERE nombre='Luz'")
    assert.equal(filas.length, i + 1)
    assert(filas.every((f) => f.elo === 1016 && f.v === 1))
  }
  await a.locator('[data-accion=clasificacion]').click()
  for (const l of LIGAS) {
    await a.locator('[name=liga]').selectOption(l)
    await a.waitForFunction((l) => document.querySelector('[name=liga]')?.value === l && /1016 Elo/.test(document.querySelector('.ar-tu-puesto')?.innerText), l)
  }
  assert.deepEqual(await a.locator('[name=liga] option').allInnerTexts(), ['Normal', 'Aleatorio', 'Un solo tipo', 'Solo Megas'])
  assert.equal(await a.locator('.ar-ranking .ar-bo [aria-pressed=true] b').innerText(), 'BO1')
  await foto(a, 'top')
  // Editar en la página un equipo ya usado no crea otra copia en el servidor.
  const cuantos = () => enBase("SELECT count(*)::int n FROM arena.equipos e JOIN arena.usuarios u ON u.id=e.usuario WHERE u.nombre='Luz'")
  const [{ n: copias }] = await cuantos()
  await a.locator('[data-accion=jugar]').click()
  await a.locator('[data-accion=equipos]').first().click()
  await a.locator('.ar-equipo', { hasText: 'Megas de Luz' }).locator('[data-accion=editarEquipo]').click()
  await a.locator('#q-nm').fill('Megas nuevas')
  await a.locator('.vueltaCombates [data-cb=guarda]').click()
  await a.locator('.ar-equipo', { hasText: 'Megas nuevas' }).locator('[data-accion=usar]').click()
  await a.locator('[data-ar=modo][data-v=ia]').click()
  assert.equal(await a.locator('.ar-niveles button').count(), 4)
  await a.locator('.ar-niveles [data-v=campeon]').click()
  assert.equal(await marcado(a).innerText(), 'Megas nuevas')
  await entrar(a)
  await a.locator('[data-accion=elegir]').first().waitFor()
  assert.equal((await cuantos())[0].n, copias)
  await a.locator('.ar-b-menu').click()
  await a.locator('dialog[open] [data-accion=rendir]').click()
  await a.locator('.ar-fin [data-accion=volver]').click()
  await a.locator('[data-accion=equipos]').first().click()
  await a.locator('.ar-equipo').nth(2).waitFor()
  assert.equal(await a.locator('.ar-equipo').count(), 3)
  await foto(a, 'equipos')
  const c = await abrir('Pez', 320, 'dark')
  await foto(c, 'portada')
  await liga(c, 'aleatorio')
  await foto(c, 'portada-aleatorio')
  await liga(c, 'megas')
  await foto(c, 'portada-megas')
  assert.deepEqual(errores, [])
  console.log('Correcto. Cuatro modos, cuatro Top 100.')
} catch (e) {
  for (const [i, x] of navegador.contexts().entries()) for (const p of x.pages()) {
    if (process.env.CAPTURAS) await p.screenshot({ path: `${process.env.CAPTURAS}/fallo-m${i}.png` }).catch(() => {})
    console.log(p.url(), (await p.locator('main section.on').innerText({ timeout: 500 }).catch(() => '')).slice(0, 300))
  }
  console.error(errores)
  throw e
} finally {
  await navegador.close()
  await env.cerrar()
}
