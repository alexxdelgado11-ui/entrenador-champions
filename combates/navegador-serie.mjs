// Serie al mejor de 3 por puntos en la página: selector, un minuto sin rival, descanso, final, cada partida, ranking y perfil.
// CHROMIUM=ruta node navegador-serie.mjs   (CAPTURAS=carpeta guarda las pantallas; IMAGENES=1 usa las imágenes reales)
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { entorno } from './entorno-prueba.mjs'

const origen = 'http://combates.prueba',
  supabase = 'https://demo.invalid'
let salto = 0 // el reloj del servidor se adelanta para no esperar de verdad
const env = await entorno({ origen, supabase, publica: 'sb_publishable_demo' }, () => Date.now() + salto)
const navegador = await chromium.launch({
  ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'msedge' }),
  args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'],
})
const errores = []
const ALTO = { 320: 640, 390: 844, 1366: 768 }
async function abrir(nombre, ancho, { tema = 'dark', anim = 'no', hash = '#combates' } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: ALTO[ancho] }, isMobile: ancho < 760, hasTouch: ancho < 760, locale: 'es-ES' })
  await ctx.addInitScript(([tema, anim]) => {
    if (localStorage.getItem('ec-modo')) return // al recargar se conserva lo que la página recuerda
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
  const d = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, [...document.querySelectorAll('.ar-bo *, .ar-serie *, .ar-minuto *, .ar-ligas *, .ar-rk-filtros *, .ar-fin *')].filter((x) => x.offsetWidth && !x.closest('.ar-sr, .ar-cronica') && (x.getBoundingClientRect().right > innerWidth + 1 || x.getBoundingClientRect().left < -1)).map((x) => x.className || x.tagName)])
  assert(d[0] <= d[1] + 1 && !d[2].length, `${k} ${p.ancho} se sale: ${JSON.stringify(d)}`)
  if (process.env.CAPTURAS) {
    if (process.env.IMAGENES) await p.waitForTimeout(900)
    await p.screenshot({ path: `${process.env.CAPTURAS}/s${String(++n).padStart(2, '0')}-${k}-${p.ancho}-${p.tema}.png` })
  }
}
const pulsa = (p, q) => p.locator('#arena ' + q).first().click()
// Una partida o al mejor de 3 está plegado en Opciones.
const pulsaBo = async (p, n) => {
  await p.locator('.ar-pliegue', { has: p.locator('.ar-bo') }).evaluate((x) => (x.open = true))
  await pulsa(p, `[data-ar=bo][data-v="${n}"]`)
}
const enBase = async (sql) => (await env.db.query(sql)).rows
const texto = (p, q) => p.locator('#arena ' + q).first().innerText()
async function pasa(ms) {
  salto += ms
  await env.app.ejecutar('reloj')
}
// Los que no eligen siguen jugando solos: para acabar la partida, a «quien» se le gasta su tiempo propio.
const seco = async (quien) => {
  const { id, estado, a } = (await enBase("SELECT c.id,c.estado,u.nombre a FROM arena.combates c JOIN arena.usuarios u ON u.id=c.a WHERE cerrado IS NULL"))[0], g = JSON.parse(estado), l = a === quien ? 0 : 1
  if (g.fase !== 'turno') throw Error('No se está jugando: ' + g.fase)
  Object.assign(g, { tiempo: g.tiempo.map((n, i) => (i === l ? 1 : n)), limite: g.abre + 1 })
  await env.db.query('UPDATE arena.combates SET estado=$1 WHERE id=$2', [JSON.stringify(g), id])
  await pasa(Math.max(1, g.abre + 50 - Date.now() - salto))
}
const elige = async (p) => {
  await p.locator('[data-accion=elegir]').first().waitFor()
  for (const i of [0, 1, 2, 3]) await p.locator('#arena [data-accion=elegir]').nth(i).click()
  await pulsa(p, '.ar-vs-pie [data-accion=confirmar]')
  await p.locator('.ar-espera-rival').waitFor()
  assert.deepEqual(await p.locator('.ar-vs-propio .ar-vs-f[data-n]').evaluateAll((l) => l.map((y) => y.dataset.n)), ['1', '2', '3', '4'], 'al confirmar se sigue viendo a quién has elegido')
  await foto(p, 'espera')
}
try {
  const a = await abrir('Luz', 390),
    b = await abrir('Rio', 1366, { tema: 'light' }),
    c = await abrir('Sol', 320, { tema: 'light' })
  for (const p of [a, b, c]) await pulsa(p, '[data-ar=liga][data-v=aleatorio]')
  // El selector está en Opciones y vale para los cuatro «contra quién».
  for (const p of [a, b, c]) {
    await pulsaBo(p, 3)
    for (const m of ['ia', 'clasificatorio', 'amistoso', 'privado']) {
      await pulsa(p, `[data-ar=modo][data-v=${m}]`)
      assert.match(await texto(p, '.ar-resumen'), /Al mejor de 3/)
      assert.equal(await p.locator('[name=hoja]').isDisabled(), m === 'clasificatorio')
    }
    await pulsa(p, '[data-ar=modo][data-v=clasificatorio]')
    await p.locator('.ar-bo').first().scrollIntoViewIfNeeded()
    await foto(p, 'portada')
  }
  // Uno a BO3 y otro a BO1: no se cruzan. Al minuto salen las tres opciones.
  await pulsaBo(b, 1)
  await pulsa(a, '[data-accion=entrar]')
  await pulsa(b, '[data-accion=entrar]')
  for (const p of [a, b]) await p.locator('.ar-buscando').waitFor()
  assert.equal(await a.locator('.ar-minuto').isVisible(), false)
  await pasa(30000)
  for (const p of [a, b]) await p.evaluate(() => dispatchEvent(new Event('focus')))
  salto += 31000
  // La página ajusta su reloj con cada respuesta del servidor.
  await enBase('UPDATE arena.usuarios SET visto=' + (Date.now() + salto))
  await a.locator('.ar-minuto').waitFor({ timeout: 25000 })
  await foto(a, 'minuto')
  assert.equal((await enBase('SELECT * FROM arena.combates')).length, 0)
  await pulsa(a, '[data-accion=seguir]')
  await a.locator('.ar-minuto').waitFor({ state: 'hidden' })
  // Rio cambia su búsqueda a BO3 desde el aviso y aparece el rival.
  await b.locator('.ar-minuto').waitFor({ timeout: 25000 })
  await pulsa(b, '[data-accion=otroBo]')
  for (const p of [a, b]) await p.locator('[data-accion=elegir]').first().waitFor()
  const seis = (p) => p.locator('.ar-e4 b').allInnerTexts()
  const mios = await seis(a)
  // Partida 1: Rio no elige, se le ponen sus cuatro primeros y pierde al quedarse sin tiempo.
  await elige(a)
  await pasa(91000)
  await seco('Rio')
  for (const p of [a, b]) await p.locator('.ar-final-entre.ver, .ar-final-entre:not(.ar-tras)').waitFor()
  assert.match(await texto(a, '.ar-final'), /La has ganado tú[\s\S]*Vais 1 – 0/)
  assert.match(await texto(b, '.ar-final'), /La ha ganado Luz[\s\S]*Vais 0 – 1/)
  await a.locator('.ar-entre-t').waitFor()
  await foto(a, 'descanso')
  await foto(b, 'descanso')
  await pasa(10100)
  await a.locator('[data-accion=elegir]').first().waitFor()
  assert.deepEqual(await seis(a), mios)
  assert.equal(await texto(a, '.ar-score'), '1–0')
  await foto(a, 'eleccion2')
  // Partida 2: se juega de verdad un turno y la gana Rio al no contestar Luz.
  await b.locator('[data-accion=elegir]').first().waitFor()
  await elige(b)
  await a.locator('[data-accion=elegir]').first().waitFor()
  for (const i of [5, 4, 3, 2]) await a.locator('#arena [data-accion=elegir]').nth(i).click()
  await pulsa(a, '.ar-vs-pie [data-accion=confirmar]')
  await b.locator('.ar-mov').first().waitFor()
  while (await b.locator('.ar-mando[data-vista=atacar], .ar-mando[data-vista=objetivo]').count()) await pulsa(b, '.ar-mando :is(.ar-mov, .ar-obj):not([aria-disabled=true])')
  await pulsa(b, '.ar-mando [data-accion=confirmar]')
  await b.locator('.ar-en-espera').waitFor()
  await seco('Luz')
  await b.locator('.ar-final-entre').waitFor()
  assert.match(await texto(b, '.ar-final'), /Vais 1 – 1/)
  // Luz recarga en pleno descanso y vuelve a la serie.
  await a.reload()
  await a.locator('.ar-pantalla').waitFor()
  await pasa(10100)
  await elige(a)
  await pasa(91000)
  await seco('Rio')
  for (const p of [a, b]) await p.locator('.ar-fin .ar-elo.yo').waitFor()
  assert.match(await texto(a, '.ar-final'), /¡Victoria![\s\S]*2–1/)
  assert.match(await texto(a, '.ar-elo.yo'), /BO3[\s\S]*1000 → 1016/)
  assert.deepEqual(await a.locator('.ar-fin .ar-serie-p').evaluateAll((l) => l.map((x) => x.classList[1])), ['gana', 'pierde', 'gana'])
  await foto(a, 'final')
  await foto(b, 'final')
  // Cada partida se puede ver por separado.
  await a.locator('.ar-fin .ar-serie-p').nth(1).click()
  await a.locator('.ar-rep-m').waitFor()
  assert.match(await a.locator('.ar-cronica section:last-child h4').innerText(), /Partida 2 · Salida al campo/)
  assert.equal(await a.locator('[data-ar-turno] optgroup').count(), 3)
  await foto(a, 'partida2')
  await pulsa(a, '.ar-rep-m > [data-accion=volver]')
  // El ranking se abre en lo último jugado y solo ha cambiado el BO3 de ese modo.
  await pulsa(a, '[data-accion=clasificacion]')
  await a.locator('.ar-ranking').waitFor()
  assert.equal(await texto(a, '.ar-ranking .ar-bo [aria-pressed=true] b'), 'BO3')
  assert.equal(await a.locator('[name=liga]').inputValue(), 'aleatorio')
  await a.getByText(/Tu posición · 1 · 1016/).waitFor()
  await foto(a, 'ranking')
  await pulsa(a, '[data-accion=tablaBo][data-valor="1"]')
  await a.getByText('Aún no hay jugadores').waitFor()
  await a.locator('[name=liga]').selectOption('megas')
  await a.getByText('Aún no hay jugadores').waitFor()
  await foto(a, 'ranking-vacio')
  assert.deepEqual(await enBase('SELECT DISTINCT liga FROM arena.clasificaciones'), [{ liga: 'aleatorio_bo3' }])
  for (const p of [a, b]) {
    if (p === b) await pulsa(b, '.ar-fin [data-accion=volver]')
    await pulsa(p, '[data-accion=perfil]')
    await p.locator('.ar-liga-bo').first().waitFor()
    assert.equal(await p.locator('.ar-liga-bo').count(), 8)
    await foto(p, 'perfil')
  }
  assert.match(await texto(a, '.ar-partida'), /BO3 2–1/)
  assert.match(await texto(b, '.ar-partida'), /BO3 1–2/)
  // Una búsqueda nueva empieza su minuto de cero, aunque antes se pulsara «Seguir esperando».
  await pulsa(a, '[data-accion=jugar]')
  await pulsa(a, '[data-accion=entrar]')
  await a.locator('.ar-buscando').waitFor()
  await a.waitForTimeout(1200)
  assert.equal(await a.locator('.ar-minuto').isVisible(), false)
  // Si el servidor rechaza el cambio, se sigue en la cola de antes.
  await pulsa(a, '[data-accion=cancelarSala]')
  await env.db.query('DELETE FROM arena.versiones WHERE id=3')
  await pulsaBo(a, 1)
  await pulsa(a, '[data-accion=entrar]')
  await a.locator('.ar-buscando').waitFor()
  salto += 61000
  await enBase('UPDATE arena.usuarios SET visto=' + (Date.now() + salto))
  await a.locator('.ar-minuto').waitFor({ timeout: 25000 })
  await pulsa(a, '[data-accion=otroBo]')
  await a.getByText('se activa muy pronto').waitFor()
  assert.equal((await enBase('SELECT reglas FROM arena.salas'))[0].reglas.includes('"bo":1'), true)
  await a.locator('.ar-buscando').waitFor()
  await pulsa(a, '[data-accion=cancelarSala]')
  await env.db.query('INSERT INTO arena.versiones(id) VALUES(3)')
  // Sin rival: seguir contra la IA con la misma serie.
  await pulsa(c, '[data-accion=entrar]')
  await c.locator('.ar-buscando').waitFor()
  salto += 61000
  await enBase('UPDATE arena.usuarios SET visto=' + (Date.now() + salto))
  await c.locator('.ar-minuto').waitFor({ timeout: 25000 })
  await foto(c, 'minuto')
  await pulsa(c, '[data-accion=conIA]')
  await c.locator('[data-accion=elegir]').first().waitFor()
  assert.deepEqual((await enBase("SELECT modo,estado::jsonb->'reglas'->'bo' bo FROM arena.combates WHERE cerrado IS NULL")), [{ modo: 'ia', bo: 3 }])
  await foto(c, 'eleccion')
  assert.deepEqual(errores, [])
  console.log('Correcto: serie al mejor de 3, ranking aparte y salidas al minuto sin rival.')
} catch (e) {
  let k = 0
  for (const x of navegador.contexts()) for (const p of x.pages()) {
    if (process.env.CAPTURAS) await p.screenshot({ path: `${process.env.CAPTURAS}/fallo${++k}.png` }).catch(() => {})
    console.log(p.ancho, (await p.locator('#arena').innerText({ timeout: 500 }).catch(() => '')).slice(0, 300).replace(/\n/g, ' '))
  }
  console.error(errores)
  throw e
} finally {
  await navegador.close()
  await env.cerrar()
}
