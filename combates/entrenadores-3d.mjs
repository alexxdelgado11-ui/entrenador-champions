// Galería para revisar los entrenadores en su tarima: en espera, en varios momentos del lanzamiento, al ganar y al perder.
// CHROMIUM=ruta node entrenadores-3d.mjs movil|pc salida.jpg [carpeta=entrenadores] [t=espera,300,480,700] [c=220] nombre nombre…   (t: espera, gana, pierde o milésimas desde que lanza)
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
const [vista, sal, ...op] = process.argv.slice(2), val = (k, d) => op.find((x) => x.startsWith(k + '='))?.slice(k.length + 1) || d, pc = vista === 'pc', R = fileURLToPath(new URL('..', import.meta.url)), M = val('carpeta', R + 'combate3d/entrenadores').replace(/[\\/]?$/, '/'), L = op.filter((x) => !/^(carpeta|t|c|col)=/.test(x)), TT = val('t', 'espera,300,480,700,gana').split(','), C = +val('c', 220), H = Math.round(C * 1.25), W = C * TT.length, COL = +val('col', Math.max(1, Math.floor(1900 / W)))
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await nav.newPage({ viewport: { width: C, height: H } }), fotos = []; let fallos = 0
p.on('pageerror', (e) => { fallos++; console.log(e.stack) })
await p.route('**/*', (r) => { const u = decodeURIComponent(new URL(r.request().url()).pathname); if (u === '/') return r.fulfill({ contentType: 'text/html', body: `<body style="margin:0"><canvas id=c style="width:${C}px;height:${H}px"></canvas>` }); const f = u.startsWith('/E/') ? M + u.slice(3) : R + u.slice(1); return existsSync(f) ? r.fulfill({ path: f }) : r.abort() })
await p.goto('http://x.prueba/')
await p.evaluate(async ([pc, W, H]) => {
  const [T, V, { Reloj }] = await Promise.all([import('/combate3d/motor/three.js'), import(pc ? '/combate3d/pc.js' : '/combate3d/movil.js'), import('/combate3d/reloj.js')]), c = document.querySelector('#c')
  const persona = async (a) => { const l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); return l.parseAsync(await (await fetch('/E/' + a + '.glb')).arrayBuffer(), '') }
  const m = V.crear({ T, lienzo: c, reloj: new Reloj(), calidad: 'media', fichas: {}, modelo: () => Promise.reject(), persona, imagen: () => Promise.reject(), escenario: 'neon', quieto: false }); m.mide(W, H); m.plano('general')
  const cam = new T.PerspectiveCamera(30, W / H, 0.05, 90), nada = () => {}, dib = () => {}, turno = () => new Promise((ok) => setTimeout(ok, 0)); m.dibuja = nada
  const anda = async (ms) => { for (let t = 0; t < ms; t += 20) m.cuadro(20); await turno() }
  window.G = async (n, tt) => {
    const E = m.entrenadores, F = []; E.empieza(); E.viste('r', n, n); await new Promise((ok) => setTimeout(ok, window.antes ? 150 : 2500)); window.antes = 1; await new Promise((ok) => setTimeout(ok, 0)); await anda(pc ? 1200 : 100)
    const z = m.puestos['@r'][1], x = m.puestos['@r'][0], y = pc ? 1.42 : 0.85, d = pc ? 5.2 : 3.9
    const foto = () => { cam.position.set(x + 0.5, y + 0.25, z + d); cam.lookAt(x, y, z); m.pinta.setRenderTarget(null); m.pinta.render(m.escena, cam); F.push(c.toDataURL('image/jpeg', 0.92)) }
    let va = null
    for (const t of tt) {
      if (t === 'gana' || t === 'pierde') { E.fin(t === 'gana' ? 'r' : 'p'); await anda(1500); foto(); E.empieza(); await anda(600); va = null }
      else if (t === 'espera') { if (!pc) { E.manda('r'); await anda(1150) } foto() }
      else { if (va === null) { E.manda('r'); va = 0 } await anda(+t - va); va = +t; foto() }
    }
    return F
  }
}, [pc, C, H])
for (const n of L) fotos.push([n, await p.evaluate(([n, t]) => G(n, t), [n, TT]).catch((e) => (fallos++, console.log(n, e.message.slice(0, 200)), []))])
const q = await nav.newPage({ viewport: { width: W * COL, height: 100 } }); await q.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${COL},${W}px)">` + fotos.map(([n, F]) => `<div style="position:relative;height:${H}px">${F.map((x) => `<img src="${x}" style="float:left">`).join('')}<b style="position:absolute;left:4px;top:2px;font:14px sans-serif;color:#fff;text-shadow:0 0 3px #000">${n}</b></div>`).join('')); await q.screenshot({ path: sal, fullPage: true, type: 'jpeg', quality: 90 })
console.log(vista, fotos.length, 'entrenadores, fallos', fallos); await nav.close(); if (fallos) process.exitCode = 1
