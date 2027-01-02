// Mide los efectos de los ataques con números, avanzando el reloj a mano. Pinta cada momento dos veces, con efectos y sin ellos, y compara.
// Por movimiento: sale (ms hasta que se ve algo), golpe (ms del golpe), origen (¿nace junto a quien ataca?), llega (% del rival que cubre el efecto al dar), tapa (% máximo de la pantalla), rival (% máximo del rival tapado), salto (mayor tirón de una imagen a otra).
// CHROMIUM=ruta GPU=1 node mide-efectos.mjs pc|movil salida.json parte/total [id,id…]
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { estilo } from '../combate3d/ataques.js'
const [vista = 'pc', salida, parte = '1/1', solo] = process.argv.slice(2), R = fileURLToPath(new URL('..', import.meta.url)), [k, n] = parte.split('/').map(Number), W = vista === 'pc' ? 320 : 180, H = vista === 'pc' ? 180 : 320
const movs = Object.entries(JSON.parse(readFileSync(R + 'combates/juego.json')).movimientos).map(([nombre, m]) => ({ id: m.id, nombre, tipo: m.tipo, clase: m.clase })).filter((m) => (m.clase === 'estado') === !!process.env.APOYO /* APOYO=1: los de estado */ && (!solo || solo.split(',').includes(m.id))).filter((_, i) => i % n === k - 1)
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await nav.newPage({ viewport: { width: W, height: H } }), errores = []
p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/ERR_/.test(m.text()) && errores.push(m.text().slice(0, 200)))
await p.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<body style="margin:0"><canvas id=c style="width:100vw;height:100vh"></canvas>' }); const f = R + decodeURIComponent(u.pathname.slice(1)); return existsSync(f) ? r.fulfill({ path: f }) : r.abort() })
await p.goto('http://x.prueba/')
await p.evaluate(async ([pc, W, H]) => {
  const [T, V, { Reloj }, fichas] = await Promise.all([import('/combate3d/motor/three.js'), import(pc ? '/combate3d/pc.js' : '/combate3d/movil.js'), import('/combate3d/reloj.js'), fetch('/combate3d/modelos/modelos.json').then((r) => r.json())])
  const glb = async (f) => { const l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); return l.parseAsync(await (await fetch(f)).arrayBuffer(), '') }, reloj = new Reloj(), c = document.querySelector('#c')
  const m = V.crear({ T, lienzo: c, reloj, calidad: 'media', fichas, modelo: (id) => glb('/combate3d/modelos/' + fichas[id].archivo), persona: () => Promise.reject(), imagen: () => Promise.reject(), escenario: pc ? 'neon' : 'bosque', quieto: false }); m.sube = pc ? 0.1 : 0.075; m.calma = true; m.mide(W, H); m.objetos.llena(await glb('/combate3d/efectos3d.glb')); await Promise.all([['p0', 'Garchomp'], ['p1', 'Sneasler'], ['r0', 'Snorlax'], ['r1', 'Pikachu']].map(([q, x]) => m.coloca(q, x).listo))
  const mini = document.createElement('canvas'); mini.width = W >> 1; mini.height = H >> 1; const g = mini.getContext('2d', { willReadFrequently: true }), w = mini.width, h = mini.height, real = m.dibuja || (() => m.pinta.render(m.escena, m.camara)), nada = () => {}, respira = () => new Promise((ok) => setTimeout(ok, 0))
  const lee = () => { real(); g.drawImage(c, 0, 0, w, h); return g.getImageData(0, 0, w, h).data }, v = new T.Vector3()
  const caja = (a) => { let x0 = 9, y0 = 9, x1 = -9, y1 = -9; for (const i of [-0.5, 0.5]) for (const j of [0.05, 1]) for (const z of [-0.4, 0.4]) { v.set(a.grupo.position.x + i * (a.ancho || a.talla), a.grupo.position.y + a.flota + j * a.alto, a.grupo.position.z + z * (a.fondo || 1)).project(m.camara); x0 = Math.min(x0, (v.x + 1) / 2); x1 = Math.max(x1, (v.x + 1) / 2); y0 = Math.min(y0, (1 - v.y) / 2); y1 = Math.max(y1, (1 - v.y) / 2) } return [x0 * w, y0 * h, x1 * w, y1 * h].map((q, i) => Math.max(0, Math.min(i % 2 ? h : w, Math.round(q)))) }
  window.mide = async (mv) => {
    m.dibuja = nada; for (let t = 0; t < 900; t += 33) m.cuadro(33); m.plano('general'); const fijos = new Set(m.escena.children), a = m.actores.p0, o = m.actores.r0, r = { id: mv.id, sale: null, golpe: null, origen: null, llega: 0, tapa: 0, rival: 0, atacante: 0, salto: 0, fin: null }; let acaba = false, antes = null
    Promise.resolve(mv.clase === 'estado' ? m.apoyo('p0', mv.otro ? ['r0'] : [], { tipo: mv.tipo, id: mv.id }) : m.ataca('p0', ['r0'], { tipo: mv.tipo, clase: mv.clase, id: mv.id }, () => { r.golpe ??= r.t })).then(() => { acaba = true }, (e) => { acaba = true; r.error = String(e) })
    for (r.t = 0; r.t < 5200; r.t += 33) {
      m.dibuja = nada; m.cuadro(33); await respira(); if (acaba && r.t > 300) break; if ((r.t / 33) % 2) continue
      const nuevos = m.escena.children.filter((x) => !fijos.has(x) && x.visible); if (!nuevos.length) { antes = null; continue }
      const con = lee().slice(); nuevos.forEach((x) => { x.visible = false }); const sin = lee(); nuevos.forEach((x) => { x.visible = true })
      const A = caja(a), O = caja(o); let n = 0, sx = 0, sy = 0, na = 0, no = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (Math.abs(con[i] - sin[i]) + Math.abs(con[i + 1] - sin[i + 1]) + Math.abs(con[i + 2] - sin[i + 2]) < 60) continue; n++; sx += x; sy += y; if (x >= A[0] && x < A[2] && y >= A[1] && y < A[3]) na++; if (x >= O[0] && x < O[2] && y >= O[1] && y < O[3]) no++ }
      const area = (q) => Math.max(1, (q[2] - q[0]) * (q[3] - q[1])), pt = n / (w * h), po = no / area(O), pa = na / area(A); if (pt > 0.0015) { if (r.sale === null) { r.sale = r.t; const X = sx / n, Y = sy / n, d = (q) => Math.hypot(Math.max(q[0] - X, 0, X - q[2]), Math.max(q[1] - Y, 0, Y - q[3])) / w; r.origen = d(A) < 0.06 ? 'atacante' : d(O) < 0.06 ? 'rival' : 'aire' } }
      r.tapa = Math.max(r.tapa, pt); r.rival = Math.max(r.rival, po); r.atacante = Math.max(r.atacante, pa); if (r.golpe !== null && r.t - r.golpe < 340) r.llega = Math.max(r.llega, po); const cam = m.camara.position.toArray().join(); if (antes && antes.cam === cam) r.salto = Math.max(r.salto, Math.abs(pt - antes.pt)); antes = { pt, cam }
    }
    r.fin = r.t; delete r.t; for (const q of ['llega', 'tapa', 'rival', 'atacante', 'salto']) r[q] = Math.round(r[q] * 100); m.dibuja = nada; for (let t = 0; t < 1400; t += 50) { m.cuadro(50); await respira() } return r
  }
}, [vista === 'pc', W, H])
const filas = []; for (const mv of movs) { mv.otro = ['polvo', 'mira'].includes(estilo(mv.id, mv.tipo, mv.clase)); const r = await p.evaluate((x) => window.mide(x), mv).catch((e) => ({ id: mv.id, error: e.message.slice(0, 200) })); filas.push({ ...mv, estilo: estilo(mv.id, mv.tipo, mv.clase), ...r }) }
writeFileSync(salida, JSON.stringify(filas)); console.log(vista, parte, filas.length, 'movimientos, errores', errores.length, [...new Set(errores)].slice(0, 3).join(' | ')); await nav.close()
