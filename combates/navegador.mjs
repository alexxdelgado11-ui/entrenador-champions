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
// Da una orden a cada Pokémon con los botones: primer movimiento disponible y, si pide objetivo, el primero.
async function ordenar(p) {
  for (const pestaña of await p.locator('#arena .ar-paso-t').all()) {
    await pestaña.click()
    await p.locator('#arena .ar-paso-p:not([hidden]) .ar-mov:not([disabled])').first().click()
    const obj = p.locator('#arena .ar-paso-p .ar-objetivos:not([hidden]) .ar-obj').first()
    if (await obj.isVisible().catch(() => false)) await obj.click()
  }
}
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
      !/^(?:(?:datos|fuentes|juego)\/)?[\w.-]+\.(?:html|css|js|json|woff2|webmanifest|svg|png)$/.test(ruta)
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
    if (obs.hash !== '#panel' || obs.nextElementSibling.hash !== '#ranked' ||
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
    await p.locator('#modo').click()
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
    await accion(p, 'deApp').click()
    await campo(p, 'liga').waitFor()
    assert.equal(await campo(p, 'liga').inputValue(), 'personalizado')
    assert.equal(await campo(p, 'equipo').locator('option:checked').innerText(), 'Equipo 1')
    await campo(p, 'modo').selectOption('clasificatorio')
    await accion(p, 'entrar').click()
  }
  for (const p of [a, b]) {
    await accion(p, 'elegir').waitFor()
    await foto(p, 'seleccion')
    for (const i of (p === a ? [2,0,1,4] : [5,3,1,4])) await p.locator('#arena [data-accion=elegir]').nth(i).click()
    await accion(p, 'confirmar').click()
  }
  async function turno(p) {
    const mov = (i,j) => p.locator('.ar-mov[data-i="' + i + '"][data-j="' + j + '"]')
    await mov(0,0).click()
    if (p === b) {
      const diana = p.locator('.ar-diana').first()
      assert.equal(await diana.evaluate(el => getComputedStyle(el).opacity), '0')
      await p.locator('.ar-obj').last().click()
    }
    await mov(1,p === a ? 3 : 0).click()
  }
  for (const p of [a, b]) {
    await p.locator('#arena .ar-paso-t').first().waitFor()
    await foto(p, 'turno')
    await turno(p)
    await accion(p, 'confirmar').click()
    if (p === a) {
      await accion(p, 'anular').click()
      await turno(p)
      await accion(p, 'confirmar').click()
    }
  }
  await a
    .getByText('Turno 2', { exact: true })
    .or(a.getByText('Relevos', { exact: true }))
    .first()
    .waitFor()
  const opciones = a.locator('.ar-relevos .ar-banco')
  await opciones.first().waitFor()
  await foto(a, 'relevo')
  assert.equal(await opciones.count(), 2)
  assert(await accion(a, 'confirmar').isDisabled())
  await opciones.last().click()
  assert(await accion(a, 'confirmar').isEnabled())
  await accion(a, 'confirmar').click()
  for (const p of [a, b]) {
    await p.locator('.ar-puesto[data-nombre="Incineroar"]').waitFor()
    await p.locator('.ar-paso-t').first().waitFor()
    assert.equal(await p.locator('.ar-puesto').count(), 4)
    assert.equal(await p.locator('.ar-placa').count(), 4)
    const barra = p.locator('.ar-placa[data-nombre="Rillaboom"] .ar-vida')
    const vida = Number(await barra.getAttribute('aria-valuenow'))
    assert(vida > 0 && vida < 100)
    assert.equal(await barra.evaluate(el => el.firstElementChild.style.width), vida + '%')
    assert.equal(await p.locator('.ar-puesto[data-nombre="Floette Eterna"],.ar-puesto[data-nombre="Floette Eternal"]').first().getAttribute('data-tam'), 'pequeno')
    await foto(p,'relevado')
  }
  // Cambio voluntario en el segundo puesto. La reserva se libera al desmarcarla.
  const segundo = a.locator('.ar-paso-t').nth(1)
  await segundo.click()
  const reserva = a.locator('.ar-paso-p[data-i="1"] .ar-banco').first()
  await reserva.click()
  assert(await a.locator('.ar-paso-p[data-i="0"] .ar-banco').first().isDisabled())
  await segundo.click()
  await reserva.click()
  assert(await a.locator('.ar-paso-p[data-i="0"] .ar-banco').first().isEnabled())
  await reserva.click()
  await a.locator('.ar-mov[data-i="0"][data-j="0"]').click()
  await accion(a, 'confirmar').click()
  await b.locator('.ar-mov[data-i="0"][data-j="1"]').click()
  await b.locator('.ar-mov[data-i="1"][data-j="0"]').click()
  await accion(b, 'confirmar').click()
  for (const p of [a,b]) {
    await p.locator('.ar-puesto[data-nombre="Camerupt"]').waitFor()
    assert.equal(await p.locator('.ar-puesto').count(), 4)
    assert.equal(await p.locator('.ar-placa[data-nombre="Farigiraf"]').count(), 0)
  }
  await b.reload()
  await b.getByText('Compartir y rendición').click()
  await accion(b, 'rendir').click()
  await accion(a, 'volver').click()
  await accion(a, 'clasificacion').click()
  await accion(a, 'tabla').waitFor() // la sala también tiene un selector de liga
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
  await accion(c, 'deApp').click()
  assert.equal(await campo(c, 'liga').inputValue(), 'personalizado')
  assert.equal(await campo(c, 'equipo').locator('option:checked').innerText(), 'Sol')
  await accion(c, 'equipos').click()
  await accion(c, 'editar').click()
  await accion(c, 'editarPokemon').click()
  await c.locator('#dl .editor4').waitFor()
  assert.equal(await c.locator('#dl [data-obj4="charizarditey"]').count(), 1)
  await c.locator('#dl [data-obj4="charizarditex"]').click()
  await c.locator('#e-ok').click()
  await accion(c, 'exportar').click()
  const fijo = JSON.parse(await campo(c, 'texto').inputValue())[0]
  assert.equal(fijo.naturaleza,'Miedosa')
  assert.equal(fijo.objeto,'Charizardite X')
  await accion(c, 'guardar').click()
  await accion(c, 'usar').click()
  await accion(c, 'entrar').click()
  await accion(c, 'elegir').waitFor()
  const megas = []
  c.on('request', req => {
    if (req.url().includes('charizard-megax')) megas.push(req.url())
  })
  for (let i = 0; i < 4; i++) await c.locator('#arena [data-accion=elegir]').nth(i).click()
  await accion(c, 'confirmar').click()
  await campo(c, 'mega0').check()
  await ordenar(c)
  await accion(c, 'confirmar').click()
  await c.locator('.ar-placa .ar-forma-chip').first().waitFor()
  await c.locator('.ar-puesto.ar-transformado[data-nombre="Charizard"]').first().waitFor()
  assert(megas.some(u => u.includes('back/charizard-megax')))
  await c.locator('#nav [data-n=equipo]').click()
  await c.locator('#s-equipo.on').waitFor()
  assert.deepEqual(errores, [])
  console.log('Correcto. Auth sustituido por fixture, PostgreSQL en memoria y WebSocket real.')
} catch (error) {
  for (const ctx of navegador?.contexts() || [])
    for (const p of ctx.pages())
      console.log(
        p.url(),
        (
          await p
            .locator('#arena')
            .innerText({ timeout: 500 })
            .catch(() => '')
        ).slice(0, 350),
      )
  console.error(errores)
  throw error
} finally {
  web.close()
  await navegador?.close()
  await env.cerrar()
}
