// «He olvidado mi contraseña» en la página de verdad: pedir el enlace, volver con él, poner otra y entrar.
// node navegador-clave.mjs   (CHROMIUM=ruta para otro navegador, CAPTURAS=carpeta guarda las pantallas, IDIOMA=de)
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { entorno } from './entorno-prueba.mjs'

const origen = 'http://combates.prueba',
  supabase = 'https://demo.invalid',
  env = await entorno({ origen, supabase, publica: 'sb_publishable_demo' }),
  navegador = await chromium.launch({
    ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'msedge' }),
    args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'],
  }),
  errores = []
const correo = 'luz@example.invalid'
// Un token con la forma de los de Supabase: solo importa el correo del centro.
const token = 'x.' + Buffer.from(JSON.stringify({ email: correo })).toString('base64url') + '.x'
async function recorre(ancho, modo) {
  const nombre = ancho < 760 ? 'Luz' : 'Roca'
  await env.cuenta(token)
  const pedidas = []
  let responde
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: ancho < 760 ? 844 : 900 }, isMobile: ancho < 760, hasTouch: ancho < 760, locale: 'es-ES' })
  await ctx.addInitScript(([modo, l]) => {
    localStorage.setItem('ec-modo', JSON.stringify(modo))
    if (l) localStorage.setItem('ec-lang', JSON.stringify(l))
  }, [modo, process.env.IDIOMA])
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url())
    if (u.origin === env.url) return r.continue()
    if (u.origin === supabase) {
      pedidas.push({ ruta: u.pathname + u.search, metodo: r.request().method(), cuerpo: r.request().postDataJSON(), llave: r.request().headers().authorization })
      return r.fulfill(responde)
    }
    if (u.origin !== origen) return r.abort()
    if (u.pathname === '/combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.COMBATES_PUBLICO=true;window.SERVIDOR_COMBATES=' + JSON.stringify(env.url) })
    return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname === '/' ? '/index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
  })
  const p = await ctx.newPage()
  p.setDefaultTimeout(15000)
  p.on('pageerror', (e) => errores.push(nombre + ': ' + e.message))
  const A = (a) => p.locator(`#arena [data-accion=${a}]`),
    pagina = (x) => p.locator(`.ar-app[data-pagina=${x}]`).waitFor(),
    enviar = () => p.locator('#ar-acceso [type=submit]').click()
  const foto = async (k) => {
    const d = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    assert(d[0] <= d[1] + 1, `${k} ${ancho} se sale: ${d}`)
    if (process.env.CAPTURAS) await p.screenshot({ path: `${process.env.CAPTURAS}/clave-${k}-${ancho}${process.env.IDIOMA || ''}.png` })
  }
  // Pedir el enlace: lleva el correo ya escrito y dice adónde volver.
  await p.goto(origen + '/#combates')
  await p.locator('[name=email]').fill(correo)
  await foto('acceso')
  await A('olvido').click()
  await pagina('olvido')
  assert.equal(await p.locator('[name=email]').inputValue(), correo)
  await foto('olvido')
  responde = { status: 500, json: {} }
  await enviar()
  await p.waitForFunction(() => document.querySelector('#ar-aviso').textContent)
  assert.equal(await p.locator('#ar-acceso').count(), 1)
  responde = { json: {} }
  await enviar()
  await p.getByText(correo).waitFor()
  await foto('enviado')
  assert.deepEqual(pedidas.at(-1).cuerpo, { email: correo })
  assert.equal(pedidas.at(-1).ruta, '/auth/v1/recover?redirect_to=' + encodeURIComponent(origen + '/?confirmado=1'))
  await A('volverAcceso').click()
  await pagina('acceso')
  // Un enlace gastado no deja a nadie atascado: se puede pedir otro.
  await p.goto(origen + '/privacidad.html')
  await p.goto(origen + '/?confirmado=1#error=access_denied&error_code=otp_expired')
  await pagina('olvido')
  assert.equal(p.url(), origen + '/#combates')
  // El enlace bueno: el token no se queda en la dirección y se ve de qué cuenta es.
  const vuelve = async () => {
    await p.goto(origen + '/privacidad.html')
    await p.goto(origen + `/?confirmado=1#access_token=${token}&expires_in=3600&refresh_token=r&type=recovery`)
    await pagina('claveNueva')
  }
  await vuelve()
  assert.equal(p.url(), origen + '/#combates')
  assert.equal(await p.locator('[name=cuenta]').inputValue(), correo)
  await foto('nueva')
  // Una versión nueva de la página no puede recargarla ahora: se perdería el enlace.
  assert(await p.evaluate(() => document.documentElement.classList.contains('en-clave')))
  const antes = pedidas.length
  await p.locator('[name=clave]').fill('corta')
  await enviar()
  assert.equal(pedidas.length, antes)
  responde = { status: 422, json: { error_code: 'weak_password' } }
  await p.locator('[name=clave]').fill('NuevaPrueba888')
  await enviar()
  await p.waitForFunction(() => document.querySelector('#ar-aviso').textContent)
  await pagina('claveNueva')
  responde = { status: 403, json: { error_code: 'session_not_found' } }
  await enviar()
  await pagina('olvido')
  await vuelve()
  // Repetir la contraseña que ya se tenía también deja entrar.
  responde = ancho < 760 ? { json: {} } : { status: 422, json: { error_code: 'same_password' } }
  await p.locator('[name=clave]').fill('NuevaPrueba888')
  await enviar()
  await A('alta').waitFor()
  const x = pedidas.at(-1)
  assert.deepEqual([x.metodo, x.ruta, x.cuerpo, x.llave], ['PUT', '/auth/v1/user', { password: 'NuevaPrueba888' }, 'Bearer ' + token])
  await ctx.close()
}
try {
  await recorre(390, 'dark')
  await recorre(1366, 'light')
  assert.deepEqual(errores, [])
  console.log('Recuperar la contraseña: correcto')
} finally {
  await navegador.close()
  await env.cerrar()
}
