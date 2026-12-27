// Fotos de la pantalla de combate contra la IA para revisar la interfaz: selección, órdenes, objetivo, cambios y resumen.
//   CAPTURAS=carpeta node capturas.mjs [390x844 1366x768 …]
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { entorno } from './entorno-prueba.mjs'

const origen = 'http://combates.prueba',
  supabase = 'https://demo.invalid',
  carpeta = process.env.CAPTURAS || '.',
  medidas = process.argv.length > 2 ? process.argv.slice(2) : ['390x844', '1366x768', '844x390'],
  permitidas = /play\.pokemonshowdown\.com|raw\.githubusercontent\.com|fonts\./
const env = await entorno({ origen, supabase, publica: 'sb_publishable_demo' })
const navegador = await chromium.launch({
  ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'msedge' }),
  args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'],
})
const errores = []
async function recorrido(medida) {
  const [ancho, alto] = medida.split('x').map(Number),
    nombre = 'P' + medida.replace('x', '_'),
    movil = Math.min(ancho, alto) < 600
  await env.cuenta(nombre)
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, isMobile: movil, hasTouch: movil, locale: 'es-ES' })
  await ctx.addInitScript(() => {
    localStorage.setItem('ec-modo', '"dark"')
    localStorage.setItem('ec-combates-ultimo', '{"guiado":true}')
  })
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url())
    if (u.origin === env.url || permitidas.test(u.hostname)) return r.continue()
    if (u.origin === supabase) return r.fulfill({ json: { access_token: nombre, refresh_token: 'x', expires_in: 3600 } })
    if (u.origin !== origen) return r.abort()
    if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.COMBATES_PUBLICO=true;window.SERVIDOR_COMBATES=' + JSON.stringify(env.url) })
    return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname === '/' ? '/index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
  })
  const p = await ctx.newPage()
  p.setDefaultTimeout(15000)
  p.on('pageerror', (e) => errores.push(medida + ': ' + e.message))
  let n = 0
  const foto = async (k) => {
    await p.waitForTimeout(500)
    const [a, b] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    if (a > b + 1) errores.push(`${medida} ${k} se sale: ${a} > ${b}`)
    await p.screenshot({ path: `${carpeta}/${medida}-${++n}-${k}.png` })
  }
  await p.goto(origen + '/#combates')
  await p.locator('[name=email]').fill(nombre + '@example.invalid')
  await p.locator('[name=clave]').fill('SoloPrueba888')
  await p.locator('[data-accion=registro]').click()
  await p.locator('#arena [name=nombre]').fill(nombre)
  await p.locator('[data-accion=alta]').click()
  await p.locator('[data-ar=liga][data-v=aleatorio]').click()
  await p.locator('[data-ar=modo][data-v=ia]').click()
  await p.locator('.ar-niveles [data-v=campeon]').click()
  await foto('portada')
  await p.locator('[data-accion=entrar]').click()
  await p.locator('[data-accion=elegir]').first().waitFor()
  await foto('seleccion')
  const baja = await p.locator('.ar-e4').evaluateAll((l) => Math.min(...l.map((x) => x.offsetHeight)))
  if (baja < 60) errores.push(`${medida}: las tarjetas para elegir miden solo ${baja} px de alto`)
  for (const k of [0, 1, 2, 3]) await p.locator('[data-accion=elegir]').nth(k).click()
  await p.locator('.ar-juego [data-accion=confirmar]').click()
  for (let turno = 1; turno <= 3; turno++) {
    const listo = p.locator('.ar-mando:not(.ar-viendo) .ar-mov, .ar-mando:not(.ar-viendo) .ar-banco, .ar-fin')
    await listo.first().waitFor({ timeout: 60000 })
    if (await p.locator('.ar-fin').count()) break
    await p.waitForTimeout(1200)
    if (await p.locator('.ar-mov').count()) await foto('turno' + turno)
    if (turno === 1 && (await p.locator('[data-ar=vista][data-v=cambiar]').count())) {
      await p.locator('[data-ar=vista][data-v=cambiar]').click()
      await foto('cambiar')
      await p.locator('[data-ar=vista][data-v=atacar]').click()
    }
    let visto = turno > 1
    for (let q = 0; q < 6 && !(await p.locator('.ar-mando [data-accion=confirmar]').count()); q++) {
      if (await p.locator('.ar-objs').count()) {
        if (!visto) await foto('objetivo')
        visto = true
        await p.locator('.ar-objs .ar-obj').first().click()
      } else if (await p.locator('.ar-mov').count()) await p.locator('.ar-mov:not([aria-disabled=true])').first().click()
      else if (await p.locator('.ar-banco').count()) await p.locator('.ar-banco:not([aria-disabled=true])').first().click()
      await p.waitForTimeout(150)
    }
    if (turno === 1) await foto('resumen')
    await p.locator('.ar-mando [data-accion=confirmar]').click()
    if (turno === 1) {
      await p.waitForTimeout(2500)
      await foto('animacion')
    }
  }
  await ctx.close()
}
try {
  await Promise.all(medidas.map(recorrido))
  console.log(errores.length ? 'Fallos:\n' + errores.join('\n') : 'Correcto. Fotos en ' + carpeta)
  process.exitCode = errores.length ? 1 : 0
} finally {
  await navegador.close()
  await env.cerrar()
}
