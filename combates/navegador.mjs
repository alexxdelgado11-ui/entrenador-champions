import { chromium } from 'playwright-core'
import { entorno } from './entorno-prueba.mjs'
import { fileURLToPath } from 'node:url'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'

const config = {
  origen: 'http://127.0.0.1:8080',
  supabase: 'https://demo.invalid',
  publica: 'sb_publishable_demo',
}
const html = await readFile(new URL('../index.html', import.meta.url))
const web = createServer((req, res) => {
  res.setHeader('content-type', 'text/html')
  res.end(html)
})
await new Promise((ok) => web.listen(0, '127.0.0.1', ok))
config.origen = 'http://127.0.0.1:' + web.address().port
const env = await entorno(config)
let navegador
const errores = []
const accion = (p, a) => p.locator('#arena [data-accion="' + a + '"]').first()
const campo = (p, k) => p.locator('#arena [name="' + k + '"]')
async function foto(p, k) {
  const ancho = p.viewportSize().width
  const d = await p
    .locator('#arena')
    .evaluate((el) => ({ ancho: el.clientWidth, contenido: el.scrollWidth }))
  if (d.contenido > d.ancho + 2)
    console.log(
      await p
        .locator('#arena')
        .evaluate((el) =>
          [...el.querySelectorAll('*')]
            .filter((x) => x.getBoundingClientRect().right > el.getBoundingClientRect().right + 2)
            .map((x) => [x.tagName, x.className, x.offsetWidth]),
        ),
    )
  assert(d.ancho > 0 && d.contenido <= d.ancho + 2, JSON.stringify(d))
  if (process.env.CAPTURAS) await p.screenshot({ path: process.env.CAPTURAS + '/' + k + ancho + '.png' })
  console.log(k, ancho, d)
}
// Da una orden a cada Pokémon con los botones: el ataque pedido (o el primero que se pueda) y, si pregunta, el objetivo pedido.
async function ordenar(p, movs = [0, 0], objetivo = 'first') {
  for (const j of movs) {
    const m = p.locator('#arena .ar-mov').nth(j)
    await ((await m.getAttribute('aria-disabled')) ? p.locator('#arena .ar-mov:not([aria-disabled])').first() : m).click()
    if ((await p.locator('.ar-mando').getAttribute('data-vista')) === 'objetivo') await p.locator('#arena .ar-obj:not(.ar-obj-a)')[objetivo]().click()
    if ((await p.locator('.ar-mando').getAttribute('data-vista')) === 'resumen') return
  }
}
const confirmar = (p) => p.locator('#arena .ar-juego [data-accion=confirmar]').click()
async function abrir(ancho, nombre) {
  await env.cuenta(nombre)
  const p = await navegador.newPage({
    viewport: { width: ancho, height: 850 },
    locale: 'es-ES',
    isMobile: ancho < 760,
    hasTouch: ancho < 760,
  })
  p.setDefaultTimeout(25000) // el turno se ve entero antes de devolver los botones
  p.on('requestfailed', (r) => {
    if (r.url().includes('salud')) console.log(r.failure())
  })
  p.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) console.log(m.text().slice(0, 200))
  })
  p.on('pageerror', (err) => errores.push(err.message))
  p.on('dialog', (d) => d.accept())
  let llamadas = 0
  await p.route('**/*', async (r) => {
    const u = new URL(r.request().url())
    if (u.origin === env.url) {
      console.log('salud', r.request().headers().origin)
      if (++llamadas === 1 && ancho === 320)
        return r.fulfill({
          status: 503,
          headers: { 'Access-Control-Allow-Origin': config.origen },
          body: 'Arrancando',
        })
      return r.continue()
    }
    if (u.origin === config.supabase) {
      if (u.pathname.endsWith('/logout')) return r.fulfill({ json: {} })
      assert.equal(r.request().postDataJSON().email, nombre + '@example.invalid')
      return r.fulfill({ json: { access_token: nombre, refresh_token: 'solo-pruebas', expires_in: 3600 } })
    }
    if (process.env.IMAGENES && r.request().resourceType() === 'image' &&
        ['play.pokemonshowdown.com', 'raw.githubusercontent.com', 'cdn.jsdelivr.net'].includes(u.hostname)) return r.continue()
    if (u.origin !== config.origen) return r.abort()
    if (u.pathname === '/') return r.continue()
    const ruta = u.pathname.slice(1) || 'index.html'
    if (ruta === 'combates-config.js')
      return r.fulfill({
        contentType: 'text/javascript',
        body: 'window.SERVIDOR_COMBATES=' + JSON.stringify(env.url),
      })
    if (
      !/^(?:(?:datos|fuentes|juego|combates-fondos|combates-retratos|combates-fx)\/)?[\w.-]+\.(?:html|css|js|json|woff2|webmanifest|svg|png|webp)$/.test(ruta)
    )
      return r.abort()
    try {
      return await r.fulfill({ path: fileURLToPath(new URL('../' + ruta, import.meta.url)) })
    } catch {
      return r.abort()
    }
  })
  if (ancho === 390) {
    const mons = ['Charizard', 'Venusaur', 'Blastoise', 'Garchomp', 'Scizor', 'Raichu'].map((s, i) => ({
      s, i: i ? '' : 'charizarditey', a: ['blaze','overgrow','torrent','roughskin','technician','static'][i],
      n: 'Timid', p: [2,0,0,32,0,32], m: ['protect','','',''],
    }))
    await p.addInitScript(mons => localStorage.setItem('ec-teams', JSON.stringify([
      {id:'prueba', rev:1, reg:'M-D', name:'Sol', mons}
    ])), mons)
  }
  if (ancho !== 390) {
    const mons = [
      ['Farigiraf', 'sitrusberry', 'armortail', 'Calm', 'psychic helpinghand trickroom protect'],
      ['Camerupt', '', 'solidrock', 'Quiet', 'protect ancientpower earthpower heatwave'],
      ['Regieleki', 'choicespecs', 'transistor', 'Timid', 'explosion electroweb voltswitch thunderbolt'],
      ['Floette-Eternal', '', 'flowerveil', 'Timid', 'protect psychic'],
      ['Incineroar', '', 'intimidate', 'Adamant', 'protect fakeout'],
      ['Rillaboom', '', 'overgrow', 'Impish', 'knockoff protect'],
    ].map(([s,i,a,n,m]) => ({s,i,a,n,m:m.split(' '),p:[32,0,32,0,2,0]}))
    await p.addInitScript(mons => localStorage.setItem('ec-teams', JSON.stringify([
      {id:'equipo1', rev:1, reg:'M-D', name:'Equipo 1', mons},
      {id:'equipo2', rev:1, reg:'M-D', name:'Equipo 2', mons:[...mons].reverse()},
    ])), mons)
  }
  await p.goto(config.origen + '/#mas')
  await p.locator('#ma [data-ir=combates]').waitFor()
  assert.equal(llamadas, 0)
  await p.goto(config.origen + '/#inicio')
  const entrada = p.locator('#in .pc7 a[href="#combates"]')
  await entrada.waitFor()
  assert(await entrada.evaluate(el => {
    const obs = el.nextElementSibling
    if (obs.hash !== '#partidas' || obs.nextElementSibling.hash !== '#ranked' ||
        obs.getBoundingClientRect().right > visualViewport.width + 1 ||
        Math.abs(obs.getBoundingClientRect().top - el.getBoundingClientRect().top) > 2) return false
    const rect = el.getBoundingClientRect()
    return getComputedStyle(el).backgroundColor === 'rgb(255, 152, 107)' &&
      rect.left >= 0 && rect.right <= visualViewport.width + 1 && el.scrollWidth <= el.clientWidth + 1
  }))
  await entrada.click()
  await p.locator('#s-combates.on').waitFor()

  if (ancho === 320) {
    await p.getByText('Despertando el servidor…').waitFor()
    await foto(p, 'cargando')
  }
  await campo(p, 'email').fill(nombre + '@example.invalid')
  if (ancho === 320) assert.equal(llamadas, 2)
  await campo(p, 'clave').fill('SoloPrueba888')
  await accion(p, 'registro').click()
  await campo(p, 'nombre').fill(nombre)
  await accion(p, 'alta').click()
  await accion(p, 'entrar').waitFor()
  if (ancho === 390) {
    await accion(p, 'salir').click()
    await campo(p, 'email').fill(nombre + '@example.invalid')
    await campo(p, 'clave').fill('SoloPrueba888')
    await p.getByRole('button', { name: 'Iniciar sesión' }).click()
    await accion(p, 'entrar').waitFor()
    // En el móvil el botón del tema no está a la vista dentro de Combates.
    await p.locator('#modo').evaluate((b) => b.click())
  }
  await foto(p, 'inicio')
  return p
}
try {
  navegador = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'msedge', headless: true })
  const a = await abrir(320, 'Luz'),
    b = await abrir(1366, 'Roca')
  await accion(a, 'equipos').click()
  await accion(a, 'nuevo').click()
  await accion(a, 'validar').click()
  await a.getByText('Equipo válido.').waitFor()
  await accion(a, 'exportar').click()
  assert.equal(JSON.parse(await campo(a, 'texto').inputValue()).length, 6)
  await accion(a, 'importar').click()
  await a.locator('#arena [name=nombre][value=Importado]').waitFor()
  await foto(a, 'editor')
  await accion(a, 'guardar').click()
  await a.getByText('Importado', { exact: true }).click()
  await accion(a, 'editar').waitFor()
  await accion(a, 'jugar').click()
  for (const p of [a, b]) {
    await accion(p, 'equipos').click()
    await foto(p, 'equipos')
    await p.locator('#arena .ar-equipo', { hasText: 'Equipo 1' }).locator('[data-accion=usar]').click()
    // Lo primero de la portada son los equipos propios, con el elegido ya marcado y «aleatorio» al final.
    assert.equal(await p.locator('.ar-eq-b[aria-pressed=true] b').innerText(), 'Equipo 1')
    assert.match(await p.locator('.ar-p3 .ar-eq').last().innerText(), /aleatorio/i)
    assert.equal(await p.locator('.ar-avanzadas').getAttribute('open'), null)
    await p.locator('[data-ar=modo][data-v=clasificatorio]').click()
    assert(await campo(p, 'turno').isDisabled())
    await accion(p, 'entrar').click()
  }
  for (const p of [a, b]) {
    await accion(p, 'elegir').waitFor()
    await foto(p, 'seleccion')
    // Sin red, cada imagen prueba sus copias y acaba en un marcador: se espera a que termine antes de comparar.
    await p.waitForTimeout(1500)
    // Elegir, quitar, reordenar, deshacer o vaciar no mueve la página ni vuelve a crear las imágenes.
    await p.evaluate(() => {
      window.__img = [...document.querySelectorAll('.ar-e4 img')]
      window.__y = []
      addEventListener('scroll', () => window.__y.push(scrollY))
    })
    const tarjeta = (i) => p.locator('#arena [data-accion=elegir]').nth(i)
    for (const i of [0, 1, 2, 3]) await tarjeta(i).click()
    await p.locator('[data-ar=hueco]').nth(0).click()
    await p.locator('[data-ar=hueco]').nth(3).click()
    assert.deepEqual(await p.locator('.ar-hueco').evaluateAll((l) => l.map((x) => x.dataset.i)), ['3', '1', '2', '0'])
    await tarjeta(3).click()
    await p.locator('[data-ar=deshacer]').click()
    assert.equal(await p.locator('.ar-contador').innerText(), '2/4')
    await p.locator('[data-ar=vaciar]').click()
    for (const i of p === a ? [2, 0, 1, 4] : [5, 3, 1, 4]) await tarjeta(i).click()
    const { iguales, movida, dentro } = await p.evaluate(() => ({
      iguales: [...document.querySelectorAll('.ar-e4 img')].every((x, i) => x === window.__img[i]),
      movida: window.__y.length,
      dentro: [...document.querySelectorAll('.ar-e4,.ar-hueco,.ar-vs-pie .go')].every((x) => {
        const r = x.getBoundingClientRect()
        return r.top >= 0 && r.bottom <= innerHeight + 1
      }),
    }))
    assert(iguales && !movida && dentro, JSON.stringify({ iguales, movida, dentro }))
    await confirmar(p)
  }
  for (const p of [a, b]) {
    await p.locator('#arena .ar-mov').first().waitFor()
    await foto(p, 'turno')
    const n = await p.locator('.ar-mov').evaluateAll((l) => l.map((x) => x.offsetHeight))
    assert(n.every((h) => h >= 44), 'botones ' + n)
    if (p === a) {
      await ordenar(p, [0, 3])
      await confirmar(p)
      await accion(p, 'anular').click()
      // Al anular se vuelve al resumen con las dos órdenes: se puede corregir solo una.
      await p.locator('.ar-rev').waitFor()
      await p.locator('[data-ar=editar-orden]').last().click()
      await p.locator('#arena .ar-mov').nth(3).click()
    } else {
      // Desarme pregunta: también se puede tocar al rival en el campo.
      await p.locator('#arena .ar-mov').nth(0).click()
      assert.equal(await p.locator('.ar-diana').count(), 2)
      await p.locator('.ar-diana').last().click()
      await p.locator('#arena .ar-mov').nth(0).click()
    }
    assert.equal(await p.locator('.ar-rev-f').count(), 2)
    await confirmar(p)
  }
  const reservas = a.locator('.ar-mando[data-vista=cambiar] .ar-banco')
  await reservas.first().waitFor()
  await foto(a, 'relevo')
  assert.equal(await reservas.count(), 2)
  await reservas.last().click()
  await confirmar(a)
  for (const p of [a, b]) {
    await p.locator('.ar-puesto[data-nombre="Incineroar"] .ar-cuerpo').waitFor()
    await p.locator('.ar-mov').first().waitFor()
    assert.equal(await p.locator('.ar-puesto').count(), 4)
    assert.equal(await p.locator('.ar-placa').count(), 4)
    const barra = p.locator('.ar-placa[data-nombre="Rillaboom"] .ar-vida')
    const vida = Number(await barra.getAttribute('aria-valuenow'))
    assert(vida > 0 && vida < 100)
    assert.equal(await barra.evaluate((el) => el.firstElementChild.style.transform), 'scaleX(' + vida / 100 + ')')
    // Los pies de cada uno tocan el suelo y ninguno queda tapado por su barra de vida.
    const pies = await p.locator('.ar-puesto').evaluateAll((l) => l.map((x) => [x._caja.y, x.closest('.ar-escena').clientHeight]))
    assert(pies.every(([y, h]) => y > h * 0.45 && y < h))
    await foto(p, 'relevado')
  }
  // Cambio voluntario en el segundo puesto. La reserva queda bloqueada para el primero hasta que se libera.
  await a.locator('.ar-ord').nth(1).click()
  await a.locator('[data-ar=vista][data-v=cambiar]').click()
  await a.locator('.ar-banco').first().click()
  await a.locator('[data-ar=vista][data-v=cambiar]').click()
  assert.equal(await a.locator('.ar-banco').first().getAttribute('aria-disabled'), 'true')
  await a.locator('[data-ar=vista][data-v=atacar]').click()
  await a.locator('.ar-mov').first().click()
  if (await a.locator('.ar-objs').count()) await a.locator('.ar-obj').first().click()
  await confirmar(a)
  await ordenar(b, [1, 0])
  await confirmar(b)
  for (const p of [a, b]) {
    await p.locator('.ar-puesto[data-nombre="Camerupt"] .ar-cuerpo').waitFor()
    assert.equal(await p.locator('.ar-placa[data-nombre="Farigiraf"]').count(), 0)
  }
  await b.reload()
  await b.locator('.ar-b-menu').click()
  await b.locator('dialog[open] [data-accion=rendir]').click()
  await a.locator('.ar-fin').waitFor()
  await a.locator('.ar-fin [data-accion=volver]').click()
  await accion(a, 'clasificacion').click()
  await accion(a, 'tabla').waitFor()
  await campo(a, 'liga').selectOption('personalizado')
  await accion(a, 'tabla').click()
  await a.getByText(/Tu posición · 1 · 1016/).waitFor()
  await foto(a, 'ranking')
  await accion(a, 'perfil').click()
  await accion(a, 'repeticion').click()
  await a.locator('#arena [data-accion=paso]').last().click()
  await foto(a, 'repeticion')
  const c = await abrir(390, 'Cielo')
  await accion(c, 'equipos').click()
  await accion(c, 'usar').click()
  assert.equal(await c.locator('.ar-eq-b[aria-pressed=true] b').innerText(), 'Sol')
  await accion(c, 'equipos').click()
  await c.locator('.ar-equipo', { hasText: 'Sol' }).first().waitFor()
  const megas = []
  c.on('request', (req) => {
    if (req.url().includes('charizard-megay')) megas.push(req.url())
  })
  await accion(c, 'jugar').click()
  await c.locator('[data-ar=modo][data-v=ia]').click()
  await accion(c, 'entrar').click()
  await accion(c, 'elegir').waitFor()
  for (let i = 0; i < 4; i++) await c.locator('#arena [data-accion=elegir]').nth(i).click()
  await confirmar(c)
  await c.locator('[data-ar=mega]').click()
  assert.equal(await c.locator('[data-ar=mega]').getAttribute('aria-pressed'), 'true')
  await ordenar(c)
  assert.match(await c.locator('.ar-rev').innerText(), /Mega \+ /)
  await confirmar(c)
  await c.locator('.ar-puesto.ar-transformado[data-nombre="Charizard"] .ar-cuerpo').first().waitFor()
  assert(megas.some((u) => u.includes('back/charizard-megay')))
  await c.locator('.ar-mov,.ar-banco').first().waitFor()
  // El equipo usado queda recordado y ya está copiado en Combates, sin salir dos veces.
  await c.locator('.ar-b-menu').click()
  await c.locator('dialog[open] a[href="#mas"]').click()
  await c.locator('#s-mas.on').waitFor()
  assert.equal(await c.evaluate(() => document.documentElement.classList.contains('ar-inmersivo')), false)
  await c.locator('#nav [data-n=equipo]').click()
  await c.locator('#s-equipo.on').waitFor()
  assert.deepEqual(errores, [])
  console.log('Correcto. Auth sustituido por fixture, PostgreSQL en memoria y WebSocket real.')
} catch (error) {
  let n = 0
  for (const ctx of navegador?.contexts() || [])
    for (const p of ctx.pages()) {
      if (process.env.CAPTURAS) await p.screenshot({ path: process.env.CAPTURAS + '/fallo' + ++n + '.png' }).catch(() => {})
      console.log(
        p.url(),
        (
          await p
            .locator('#arena')
            .innerText({ timeout: 500 })
            .catch(() => '')
        ).slice(0, 350),
      )
    }
  console.error(errores)
  throw error
} finally {
  web.close()
  await navegador?.close()
  await env.cerrar()
}
