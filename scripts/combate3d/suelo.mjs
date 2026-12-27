// CHROMIUM=ruta node suelo.mjs [vista=movil|ancho|pc] [nombres…]   Repasa a todos los Pokémon en el campo: quién atraviesa el suelo (en reposo y con los gestos), quién se queda en el aire sin que le toque flotar y si su tamaño respeta su altura oficial.
// Pasarlo al cambiar un modelo, una postura o los tamaños (talla en escena3d.js). TABLA=1 los saca todos.
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const R = fileURLToPath(new URL('../../', import.meta.url)), { chromium } = createRequire(R + 'combates/package.json')('playwright-core'), arg = process.argv.slice(2), vista = arg.find((x) => x.startsWith('vista='))?.slice(6) || 'movil', solo = arg.filter((x) => !x.includes('=')), S = vista === 'pc' ? ['modelos'] : ['modelos', 'modelos3ds']
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), cola = [], F = []; for (const s of S) for (const n of Object.keys(JSON.parse(readFileSync(`${R}combate3d/${s}/modelos.json`)))) if (!solo.length || solo.includes(n)) cola.push([s, n])
await Promise.all([1, 2, 3, 4].map(async () => {
  const p = await nav.newPage({ viewport: { width: 64, height: 64 } }); p.on('pageerror', (e) => console.log(e.message.slice(0, 200)))
  await p.route('**/*', (r) => { const u = decodeURIComponent(new URL(r.request().url()).pathname); if (u === '/') return r.fulfill({ contentType: 'text/html', body: '<canvas id=c></canvas>' }); const f = R + u.slice(1); return existsSync(f) ? r.fulfill({ path: f }) : r.abort() }); await p.goto('http://x.p/')
  await p.evaluate(async (vista) => {
    const [T, V, { Reloj }] = await Promise.all([import('/combate3d/motor/three.js'), import(vista === 'pc' ? '/combate3d/pc.js' : '/combate3d/movil.js'), import('/combate3d/reloj.js')]), I = {}; for (const s of ['modelos', 'modelos3ds']) I[s] = await fetch(`/combate3d/${s}/modelos.json`).then((r) => r.json())
    let sitio = 'modelos'; const fichas = {}, m = V.crear({ T, lienzo: c, reloj: new Reloj(), calidad: 'baja', fichas, ancho: vista !== 'movil', persona: () => Promise.reject(), imagen: () => Promise.reject(), escenario: vista === 'pc' ? 'neon' : 'bosque', modelo: async (id) => { const l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); return l.parseAsync(await (await fetch(`/combate3d/${sitio}/${I[sitio][id].archivo}`)).arrayBuffer(), '') } })
    window.mide = async (s, n) => {
      sitio = s; fichas[n] = { ...I[s][n], sitio: s + '/' }; m.vacia(); const a = m.coloca('p0', n); await a.listo; if (!a.en3d) return null; a.fase = 0; a.capricho = () => [0, 0, 0, 0, 0]; const v = new T.Vector3(), M = []; a.dibujo.traverse((o) => { if (o.isSkinnedMesh && o.material !== m.matBorde && !o.material.transparent) M.push(o) })
      const bajo = () => { let y = 9; for (const o of M) { const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i += 3) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); if (v.y < y) y = v.y } } return y }
      let t = 0; const anda = (ms) => { for (const f = t + ms; t < f; t += 40) { a.cuadro(40, t); a.grupo.updateMatrixWorld(true) } }; anda(700); let min = 9, max = -9; const D = (a.espera?.dura || 2.4) * 1000; for (let i = 0; i < 7; i++) { anda(D / 7); const y = bajo(); min = Math.min(min, y); max = Math.max(max, y) }
      let gesto = 9; const { GESTOS } = await import('/combate3d/ataques.js'); let peor = '', alza = 0, sube2 = ''; for (const g of Object.keys(GESTOS)) { if (/^(caido|vencido|reposo\d|saca|sigue|apunta|guarda|ordena|celebra|lamenta|sobresalta|lanza\d|senala)$/.test(g)) continue; // los últimos son de los entrenadores
        a.haz(g, 12); for (let i = 0; i < 3; i++) { anda(140); const y = bajo(); if (y < gesto) { gesto = y; peor = g } if (a.alza > alza) { alza = a.alza; sube2 = g } } }
      return { s, n, m: fichas[n].alto, largo: !!fichas[n].largo, alas: !!fichas[n].alas, sale: min / a.talla, sube: max / a.talla, flota: a.flota / a.talla, gesto: gesto / a.talla, peor, alza: alza / a.talla, sube2, alto: a.alto, ancho: a.ancho, fondo: a.fondo }
    }
  }, vista)
  while (cola.length) { const [s, n] = cola.shift(), r = await p.evaluate(([s, n]) => mide(s, n), [s, n]).catch((e) => (console.log(s, n, e.message.slice(0, 120)), null)); if (r) F.push(r) }
})); await nav.close()
const n2 = (x) => x.toFixed(2), hondo = F.filter((x) => x.sale < -0.035 || x.gesto < -0.06); console.log(vista, F.length, 'repasados. Atraviesan el suelo:', hondo.length, hondo.map((x) => `${x.n} ${n2(x.sale)}/${n2(x.gesto)} ${x.gesto < -0.06 ? x.peor : ''}`).join(', '))
const aire = F.filter((x) => x.sale - x.flota > 0.04); console.log('En el aire más de lo que toca:', aire.length, aire.sort((a, b) => b.sale - b.flota - a.sale + a.flota).map((x) => `${x.n}${x.s === 'modelos' ? '' : '*'} ${n2(x.sale)}${x.flota ? ' (flota ' + n2(x.flota) + ')' : ''}`).join(', '))
if (process.env.FLOTAN) console.log('Flotan:', F.filter((x) => x.flota && x.s === 'modelos').map((x) => x.n + ' ' + n2(x.sale)).join(', '))
const alzan = F.filter((x) => x.alza > 0.22).sort((a, b) => b.alza - a.alza); console.log('El suelo los levanta mucho con algún gesto:', alzan.length, alzan.map((x) => `${x.n}${x.s === 'modelos' ? '' : '*'} ${n2(x.alza)} ${x.sube2}`).join(', '))
// Tamaño: lo que mide de verdad en el campo (de pie, su alto; los alargados, su largo) contra su altura oficial.
for (const x of F) x.mide = Math.max(x.alto, 0.62 * x.fondo, 0.5 * x.ancho); F.sort((a, b) => a.m - b.m)
if (process.env.TABLA) for (const x of F) console.log([x.n, x.s === 'modelos' ? '' : '3ds', x.m + ' m', 'alto ' + n2(x.alto), 'ancho ' + n2(x.ancho), 'fondo ' + n2(x.fondo), x.largo ? 'largo' : '', x.alas ? 'alas' : ''].join(' '))
const mal = []; for (const a of F) for (const b of F) if (a.s === b.s && b.m >= a.m * 1.3 && a.mide > b.mide * 1.08) mal.push([a, b]); const q = {}; for (const [a, b] of mal) { q[a.n] = (q[a.n] || 0) + 1; q[b.n] = (q[b.n] || 0) + 1 }
console.log('parejas al revés (uno un 30 % más bajo que sale más grande):', mal.length, Object.entries(q).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([n, k]) => n + ' ' + k).join(', '))
