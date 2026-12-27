// Combates en los ocho idiomas: pasa por todas las pantallas, juega un turno contra la IA y empieza el combate guiado. Busca textos en español, cortes y desbordes.
//   CAPTURAS=carpeta node navegador-idiomas.mjs [en ja …] [390x844 1440x900 …]
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { entorno } from './entorno-prueba.mjs'

// Con WEB=https://… los archivos salen de la página publicada; el servidor de combates sigue siendo el de prueba.
const web = process.env.WEB && new URL(process.env.WEB),
  origen = web ? web.origin : 'http://combates.prueba',
  ruta = web ? web.pathname : '/',
  supabase = 'https://demo.invalid',
  carpeta = process.env.CAPTURAS || '',
  args = process.argv.slice(2),
  idiomas = args.filter((x) => !/^\d/.test(x)),
  medidas = args.filter((x) => /^\d/.test(x))
if (!idiomas.length) idiomas.push('en', 'fr', 'de', 'it', 'pt-BR', 'ja', 'ko', 'zh-TW')
if (!medidas.length) medidas.push('390x844')
const lee = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'))
const juego = lee('./juego.json')
const env = await entorno({ origen, supabase, publica: 'sb_publishable_demo' })
const navegador = await chromium.launch({
  ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'msedge' }),
  args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'],
})
const errores = new Set()
async function recorrido(l, medida) {
  const [ancho, alto] = medida.split('x').map(Number),
    nombre = 'Z' + l.slice(0, 2) + ancho,
    movil = Math.min(ancho, alto) < 600,
    dic = lee(`../juego/combates-${l}.json`),
    n = lee(`../juego/nombres-${l}.json`)
  const buenas = new Set([...Object.values(dic), ...Object.values(n.P), ...Object.values(n.T), ...Object.values(n.N), ...['M', 'I', 'A'].flatMap((k) => Object.values(n[k]).flat())])
  // Español: las claves del diccionario y los nombres que en ese idioma se escriben de otra manera.
  const malas = [...new Set([...Object.keys(dic), ...juego.tipos, ...Object.keys(juego.movimientos), ...Object.keys(juego.habilidades), ...Object.keys(juego.objetos), ...Object.keys(juego.criaturas), ...['movimientos', 'objetos', 'habilidades'].flatMap((k) => Object.values(juego[k]).map((v) => v.desc))])].filter((t) => !buenas.has(t) && !t.includes('{}'))
  await env.cuenta(nombre)
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, isMobile: movil, hasTouch: movil, locale: 'es-ES' })
  await ctx.addInitScript((l) => {
    localStorage.setItem('ec-modo', '"dark"')
    localStorage.setItem('ec-lang', JSON.stringify(l))
  }, l)
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url())
    if (u.origin === env.url || /play\.pokemonshowdown\.com|raw\.githubusercontent\.com|fonts\./.test(u.hostname)) return r.continue()
    if (u.origin === supabase) return r.fulfill({ json: { access_token: nombre, refresh_token: 'x', expires_in: 3600 } })
    if (u.origin !== origen) return r.abort()
    if (u.pathname === ruta + 'combates-config.js') return r.fulfill({ contentType: 'text/javascript', body: 'window.COMBATES_PUBLICO=true;window.SERVIDOR_COMBATES=' + JSON.stringify(env.url) })
    if (web) return r.continue()
    return r.fulfill({ path: fileURLToPath(new URL('..' + (u.pathname === '/' ? '/index.html' : u.pathname), import.meta.url)) }).catch(() => r.abort())
  })
  const p = await ctx.newPage()
  p.setDefaultTimeout(20000)
  p.on('pageerror', (e) => errores.add(`${l} ${medida}: ${e.message}`))
  const mira = async (k) => {
    await p.waitForTimeout(450)
    // La hoja entra deslizándose: se mide cuando ya está quieta.
    await p.waitForFunction(() => { const d = document.querySelector('#arena dialog[open]'); return !d || d.getAnimations().every((a) => a.playState !== 'running') })
    const mal = await p.evaluate(
      ([malas, vistas, parecidos]) => {
        const M = new Set(malas),
          out = []
        const raiz = document.querySelector('#arena'),
          w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT)
        const dice = (t, de) => {
          for (const x of [t.trim(), ...t.split(' · ').map((x) => x.trim())]) if (M.has(x)) out.push(de + '«' + x + '»')
          if (t.includes('\u2063')) out.push('marca «' + t + '»')
          if ((parecidos ? /[¿¡]|\b(los|las|equipo)\b/i : /[¿¡]|\b(los|las|equipo|combate|movimiento)\b/i).test(t) && !vistas.includes(t.trim())) out.push(de + 'parece español «' + t.trim().slice(0, 60) + '»')
        }
        // Lo que ya se pinta traducido lleva data-nt: ahí se buscan frases de la narración y del combate guiado en español.
        for (const p of raiz.querySelectorAll('.ar-log :is(p,h4), .ar-previo :is(p,h4), .ar-narra p, .ar-texto, .ar-tutor p')) if (M.has(p.textContent) || (parecidos ? /Sale[n]? al campo |recibe un golpe|Máquina|Rendición|Elige cuatro|Da una orden/ : /( usa |Sale[n]? al campo|recibe un golpe|Máquina|Rendición|tu equipo|el rival\)|se debilita|Elige cuatro|Da una orden)/).test(p.textContent)) out.push('narración «' + p.textContent.slice(0, 70) + '»')
        while (w.nextNode()) if (!w.currentNode.parentElement.closest('[data-nt],script,style')) dice(w.currentNode.nodeValue, '')
        for (const el of raiz.querySelectorAll('[aria-label],[title],[placeholder]')) if (!el.closest('[data-nt]')) for (const a of ['aria-label', 'title', 'placeholder']) if (el.hasAttribute(a)) dice(el.getAttribute(a), a + ' ')
        // Texto que no cabe en su botón o se sale de la pantalla
        for (const b of raiz.querySelectorAll('button, .ar-mov-e, .ar-mov-d, .ar-ef, .ar-vs h3, .ar-fase-v')) {
          const r = b.getBoundingClientRect()
          if (!r.width || b.closest('dialog:not([open])') || getComputedStyle(b).visibility === 'hidden' || b.closest('.ar-placa, .ar-avatares, .ar-sitios-l, .ar-diana')) continue
          // La imagen de una portada crece un poco al elegirla y se recorta: no es texto que no quepa.
          if (b.matches('.ar-port') ? [...b.querySelectorAll('b, small')].some((x) => x.scrollWidth > x.clientWidth + 2) : b.scrollWidth > b.clientWidth + 2 && getComputedStyle(b).display !== 'inline') out.push('no cabe «' + b.innerText.replace(/\s+/g, ' ').slice(0, 60) + '» ' + b.className + ' ' + b.scrollWidth + '>' + b.clientWidth)
          if (r.right > innerWidth + 1) out.push('se sale «' + b.innerText.slice(0, 40) + '»')
        }
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) out.push('la página se desborda')
        return [...new Set(out)]
      },
      [malas, Object.values(dic), ['it', 'pt-BR'].includes(l)], // comparten palabras con el español
    )
    for (const x of mal) errores.add(`${l} ${medida} ${k}: ${x}`)
    if (carpeta) await p.screenshot({ path: `${carpeta}/${l}-${medida}-${k}.png` })
  }
  const cambia = (l) => p.locator('#idi').evaluate((el, l) => { el.value = l; el.dispatchEvent(new Event('change', { bubbles: true })) }, l)
  await p.goto(origen + ruta + '#combates')
  await p.locator('[name=email]').waitFor()
  await mira('1acceso')
  await p.locator('[name=email]').fill(nombre + '@example.invalid')
  await p.locator('[name=clave]').fill('SoloPrueba888')
  await p.locator('[data-accion=registro]').click()
  await p.locator('#arena [name=nombre]').fill(nombre)
  await mira('2alta')
  await p.locator('[data-accion=alta]').click()
  await p.locator('[data-ar=liga][data-v=tipo]').click()
  await mira('3portada-tipo')
  for (const x of ['equipos', 'social', 'clasificacion', 'perfil', 'ver']) {
    await p.locator(`.ar-menu [data-accion=${x}]`).click()
    await p.locator(`.ar-app[data-pagina=${x}]`).waitFor()
    await mira('P' + x)
    if (x !== 'equipos') continue
    await p.locator('[data-accion=nuevo]').click()
    await p.locator('.vueltaCombates').waitFor()
    await p.locator('.vueltaCombates [data-cb=guarda]').click()
    await p.locator('.ar-app[data-pagina=equipos]').waitFor()
    await mira('Pequipos2')
  }
  await p.locator('.ar-menu [data-accion=jugar]').click()
  await p.locator('.ar-portada').waitFor()
  await p.locator('[data-ar=liga][data-v=aleatorio]').click()
  await p.locator('[data-ar=modo][data-v=privado]').click()
  for (const x of await p.locator('.ar-pliegue > summary').all()) await x.click()
  await mira('4portada')
  await p.locator('[data-ar=modo][data-v=ia]').click()
  await p.locator('[data-accion=entrar]').click()
  await p.locator('[data-accion=elegir]').first().waitFor()
  await mira('5seleccion')
  for (const k of [0, 1, 2, 3]) await p.locator('[data-accion=elegir]').nth(k).click()
  await mira('6seleccion4')
  await p.locator('.ar-juego [data-accion=confirmar]').click()
  await p.locator('.ar-mando:not(.ar-viendo) .ar-mov').first().waitFor({ timeout: 60000 })
  await p.waitForTimeout(800)
  await mira('7atacar')
  // Qué ataques salen es cosa del azar: aquí se prueban todas las parejas de etiquetas y la línea de datos más larga.
  const justo = await p.evaluate((d) => {
    const out = [],
      zona = document.querySelector('#arena .ar-mov-e'),
      dato = document.querySelector('#arena .ar-mov-d'),
      l = ['Superficaz', 'Muy eficaz', 'Normal', 'Poco eficaz', 'No le afecta'].map((k) => d[k])
    const mide = (el, h, que) => {
      const antes = el.innerHTML
      el.innerHTML = h
      if ([el, ...el.children].some((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline')) out.push('no cabe la pareja más larga: ' + que)
      el.innerHTML = antes
    }
    l.forEach((a, i) => l.slice(i + 1).forEach((b) => mide(zona, [a, b].map((x) => `<span class="ar-ef"><span class="ar-mini"></span>${x}</span>`).join(''), a + ' + ' + b)))
    for (const k of ['Físico', 'Especial']) mide(dato, `<img class="ar-clase">${d[k]} <b>120</b><i>${d['PP {}/{}'].replace('{}', 12).replace('{}', 12)}</i>`, d[k])
    return out
  }, dic)
  for (const x of justo) errores.add(`${l} ${medida}: ${x}`)
  // La barra de vida se reutiliza al cambiar de idioma: su etiqueta también tiene que cambiar.
  await cambia(l === 'en' ? 'de' : 'en')
  const etiqueta = (re) => p.waitForFunction((re) => new RegExp(re).test(document.querySelector('.ar-vida')?.getAttribute('aria-label')), re, { timeout: 8000 }).catch(() => errores.add(`${l} ${medida}: la barra de vida no cambia de idioma`))
  await etiqueta(l === 'en' ? '^KP von [^\\u2063]+$' : '^[^\\u2063]+’s HP$')
  await cambia(l)
  await etiqueta('^' + dic['PS de {}'].replace('{}', '[^\\u2063]+') + '$')
  await p.locator('.ar-placa').first().click()
  await mira('8ficha')
  await p.keyboard.press('Escape')
  await p.locator('[data-ar=cajon][data-v=ar-menu-c]').click()
  await mira('9menu')
  await p.locator('#ar-menu-c [data-v=ar-cajon-log]').click()
  await mira('9registro')
  await p.keyboard.press('Escape')
  await p.locator('[data-ar=vista][data-v=cambiar]').click()
  await mira('Acambiar')
  await p.locator('[data-ar=vista][data-v=atacar]').click()
  let visto = false
  for (let q = 0; q < 6 && !(await p.locator('.ar-mando [data-accion=confirmar]').count()); q++) {
    if (await p.locator('.ar-objs').count()) {
      if (!visto) await mira('Bobjetivo')
      visto = true
      await p.locator('.ar-objs .ar-obj').first().click()
    } else await p.locator('.ar-mov:not([aria-disabled=true])').first().click()
    await p.waitForTimeout(120)
  }
  await mira('Cresumen')
  p.once('dialog', (d) => {
    if (malas.includes(d.message())) errores.add(`${l}: diálogo «${d.message()}»`)
    d.accept()
  })
  await p.locator('[data-ar=cajon][data-v=ar-menu-c]').click()
  await p.locator('[data-accion=rendir]').click()
  await p.locator('.ar-fin').waitFor({ timeout: 30000 })
  await mira('Dfin')
  await p.locator('[data-ar=cajon][data-v=ar-menu-c]').click()
  await p.locator('#ar-menu-c [data-v=ar-cajon-log]').click()
  await mira('Dregistro')
  await p.keyboard.press('Escape')
  await p.locator('#ar-cajon-log[open]').waitFor({ state: 'detached' })
  await p.waitForTimeout(300)
  // Cambiar de idioma con el combate abierto: vuelve al español sin restos y otra vez al idioma.
  if (medida === medidas[0]) {
    await cambia('es')
    await p.waitForTimeout(900)
    const es = await p.locator('.ar-fin').innerText()
    if (!es.includes('Volver al menú')) errores.add(`${l}: al volver al español queda «${es.slice(0, 80)}»`)
    await cambia(l)
    await mira('Evuelta')
  }
  await p.locator('.ar-fin [data-accion=repeticion]').click()
  await p.locator('.ar-rep-m').waitFor()
  await mira('Drepeticion')
  while (await p.locator('.ar-rep-m [data-accion=paso][data-valor="1"]:not([disabled])').count()) {
    await p.locator('.ar-rep-m [data-accion=paso][data-valor="1"]').click()
    await p.waitForTimeout(250)
  }
  await mira('Drepeticion-fin')
  await p.locator('.ar-rep-m [data-accion=volver]').click()
  await p.locator('[data-accion=guiado]').first().click()
  await p.locator('.ar-tutor').waitFor()
  await mira('Gseleccion')
  for (const k of [0, 1, 2, 3]) await p.locator('[data-accion=elegir]').nth(k).click()
  await p.locator('.ar-juego [data-accion=confirmar]').click()
  await p.locator('.ar-mando:not(.ar-viendo) .ar-mov').first().waitFor({ timeout: 60000 })
  await mira('Gturno')
  for (let q = 0; q < 6 && !(await p.locator('.ar-mando [data-accion=confirmar]').count()); q++) {
    if (await p.locator('.ar-objs').count()) await p.locator('.ar-objs .ar-obj').first().click()
    else await p.locator('.ar-mov:not([aria-disabled=true])').first().click()
    await p.waitForTimeout(120)
  }
  await p.locator('.ar-mando [data-accion=confirmar]').click()
  await p.waitForFunction(() => document.querySelectorAll('.ar-viendo .ar-cronica section:last-child p').length > 1)
  await mira('Hnarracion')
  await ctx.close()
}
try {
  const cola = idiomas.flatMap((l) => medidas.map((m) => [l, m]))
  await Promise.all(Array.from({ length: 4 }, async () => { while (cola.length) { const x = cola.shift(); await recorrido(...x).catch((e) => errores.add(x.join(' ') + ': ' + e.message.split('\n')[0])) } }))
  console.log(errores.size ? 'Fallos:\n' + [...errores].join('\n') : `Correcto: ${idiomas.join(', ')} en ${medidas.join(', ')}`)
  process.exitCode = errores.size ? 1 : 0
} finally {
  await navegador.close()
  await env.cerrar()
}
