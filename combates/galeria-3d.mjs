// Galería para revisar los modelos: cuerpo entero (en varios momentos de su espera) y cara de cada Pokémon.
// CHROMIUM=ruta node galeria-3d.mjs salida.jpg [modelos=carpeta] [uv] [t=300,900] nombre nombre…   («uv» pinta los ojos con una cuadrícula; «oficial» pone delante su dibujo oficial para comparar; @archivo.txt lee los nombres, uno por línea; «Charizard*» es su variocolor)
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { existsSync, readFileSync } from 'node:fs'
const op = process.argv.slice(3), sal = process.argv[2], val = (k, d) => op.find((x) => x.startsWith(k + '='))?.slice(k.length + 1) || d, R = fileURLToPath(new URL('..', import.meta.url)), M = val('modelos', R + 'combate3d/modelos').replace(/\/?$/, '/'), L = op.filter((x) => !/^(modelos|t|col|c|lejos|giro|giro0)=|^uv$|^oficial$/.test(x)).flatMap((x) => (x[0] === '@' ? readFileSync(x.slice(1), 'utf8').split(/\r?\n/).map((y) => y.trim()).filter(Boolean) : x)), OF = op.includes('oficial') ? JSON.parse(readFileSync(R + 'juego/imagenes.js', 'utf8').match(/window\.IMG=(\{.*\})/s)[1]).p : null, TT = val('t', '300,1100').split(',').map(Number), COL = +val('col', 8), C = +val('c', 118)
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), W = C * (TT.length + 1), p = await nav.newPage({ viewport: { width: W, height: C } }), fotos = []
p.on('pageerror', (e) => console.log(e.stack))
await p.route('**/*', (r) => { const u = decodeURIComponent(new URL(r.request().url()).pathname); if (u === '/') return r.fulfill({ contentType: 'text/html', body: `<body style="margin:0"><canvas id=c style="width:${W}px;height:${C}px"></canvas>` }); const f = u.startsWith('/M/') ? M + u.slice(3) : R + u.slice(1); return existsSync(f) ? r.fulfill({ path: f }) : r.abort() })
await p.goto('http://x.prueba/')
await p.evaluate(async ([W, C, lejos, giro, giro0]) => {
  const [T, V, { Reloj }, fichas] = await Promise.all([import('/combate3d/motor/three.js'), import('/combate3d/movil.js'), import('/combate3d/reloj.js'), fetch('/M/modelos.json').then((r) => r.json())])
  const { brilla } = await import('/combate3d/escena3d.js'), trae = async (f) => (await fetch('/M/' + f)).arrayBuffer()
  for (const n in fichas) if (fichas[n].raro) fichas[n + '*'] = fichas[n] // con * detrás, el variocolor
  const modelo = async (id) => { const l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); const g = await l.parseAsync(await trae(fichas[id].archivo), ''); if (id.endsWith('*')) await brilla(g, fichas[id].raro, await trae(fichas[id].raro.archivo)); return g }
  const m = V.crear({ T, lienzo: document.querySelector('#c'), reloj: new Reloj(), calidad: 'media', fichas, modelo, persona: () => Promise.reject(), imagen: () => Promise.reject(), escenario: 'neon', quieto: false }); m.mide(W, C)
  const E = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.05, 60); E.background = new T.Color('#9fb7c9'); const h = new T.HemisphereLight('#fff', '#a9b48c', 2.1), d = new T.DirectionalLight('#fff', 2.2); d.position.set(2, 4, 5); E.add(h, d)
  const LEJOS = 1.12 * lejos, GIRO = giro, GIRO0 = giro0
  window.G = async (n, tt, uv) => {
    m.vacia(); if (window.antes) E.remove(window.antes); if (!fichas[n]) return null; const a = m.coloca('r0', n); await a.listo; if (!a.dibujo) return null; window.antes = a.grupo; E.add(a.grupo); a.grupo.position.set(0, 0, 0); a.grupo.rotation.y = 0.5; a.fase = 0; m.pinta.setScissorTest(true); m.pinta.shadowMap.enabled = false
    if (uv) a.dibujo.traverse((o) => { if (o.isMesh && /ojo/.test(o.material.name)) o.material.map = uv })
    let t = 0; const R = Math.max(a.alto, a.ancho * 0.95, a.fondo * 0.8) * LEJOS, Y = a.alto * 0.5 + a.flota, anda = (x) => { for (; t < x; t += 20) a.cuadro(20, t) }
    const pon = (k, dist, y, z) => { cam.position.set(0, y + dist * 0.09, z + dist); cam.lookAt(0, y, z); m.pinta.setViewport(k * C, 0, C, C); m.pinta.setScissor(k * C, 0, C, C); m.pinta.render(E, cam) }
    tt.forEach((x, k) => { anda(x); a.grupo.rotation.y = k ? GIRO : GIRO0; a.grupo.updateMatrixWorld(true); pon(k, R / 0.46, Y, 0) })
    a.grupo.rotation.y = 0.35; a.grupo.updateMatrixWorld(true); const c = new T.Vector3(); let cara = null; a.dibujo.traverse((o) => { if (o.isMesh && o.material && /ojo/.test(o.name + (o.userData.ojo || ''))) cara = o }); (a.huesos.cabeza || a.cuerpo).getWorldPosition(c); if (!a.huesos.cabeza) c.y += a.alto * 0.7
    cam.position.set(0, 0, 0); { const y = c.y + a.alto * 0.03; cam.position.set(c.x, y, c.z + a.alto * 1.15); cam.lookAt(c.x, y, c.z); const k = tt.length; m.pinta.setViewport(k * C, 0, C, C); m.pinta.setScissor(k * C, 0, C, C); m.pinta.render(E, cam) }
    return [document.querySelector('#c').toDataURL('image/jpeg', 0.9), fichas[n].peso >> 10, [a.talla, a.alto, a.ancho, a.fondo].map((x) => +x.toFixed(2)), !!a.espera]
  }
}, [W, C, +val('lejos', 1), +val('giro', -0.7), +val('giro0', 0.5)])
for (const n of L) { fotos.push([n, await p.evaluate(([n, t]) => G(n, t), [n, TT]).catch((e) => (console.log(n, e.message.slice(0, 200)), null))]); if (process.env.VER) console.log(n, fotos.at(-1)[1]?.slice(1)) }
const A = OF ? C : 0, q = await nav.newPage({ viewport: { width: (W + A) * COL, height: 100 } }); await q.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${COL},${W + A}px)">` + fotos.map(([n, f]) => `<div style="position:relative;height:${C}px;outline:1px solid #000">${OF ? `<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${n.endsWith('*') ? 'shiny/' : ''}${OF[n.replace('*', '')]?.[1]}.png" style="float:left;width:${C}px;height:${C}px;background:#fff">` : ''}${f ? `<img src="${f[0]}" style="float:left">` : ''}<b style="position:absolute;left:2px;top:0;font:11px sans-serif;color:${f?.[3] ? '#013' : '#c00'}">${n}</b></div>`).join(''), { waitUntil: 'networkidle' }); await q.screenshot({ path: sal, fullPage: true, type: 'jpeg', quality: 88 }); await nav.close()
