// Mide la vida de la escena sin depender de lo rápido que vaya la máquina: avanza el reloj a mano.
// Dice cada cuánto hace un gesto cada Pokémon, si repite, si coinciden dos, cuánto se parecen dos vueltas de su respiración, y si la pantalla gigante o el cuadro se quedan de un solo color.
// CHROMIUM=ruta GPU=1 node vida-3d.mjs movil|pc carpeta [alta|media|baja] [escenario] [segundos=45]
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
const [vista = 'pc', carpeta = '.', calidad = 'media', esc = 'neon', seg = '45'] = process.argv.slice(2), R = fileURLToPath(new URL('..', import.meta.url)), W = +process.env.ANCHO || (vista === 'pc' ? 640 : 300), H = +process.env.ALTO || (vista === 'pc' ? 360 : 640); mkdirSync(carpeta, { recursive: true })
const EQ = (process.env.MON || 'Garchomp,Sneasler,Snorlax,Pikachu').split(','), nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await nav.newPage({ viewport: { width: W, height: H } }); let fallos = 0
p.on('pageerror', (e) => { fallos++; console.log(e.stack) }); p.on('console', (m) => (m.type() === 'error' || /perdida/.test(m.text())) && !/ERR_/.test(m.text()) && (fallos++, console.log(m.text())))
await p.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<body style="margin:0"><canvas id=c style="width:100vw;height:100vh"></canvas>' }); const f = R + decodeURIComponent(u.pathname.slice(1)); return existsSync(f) ? r.fulfill({ path: f }) : r.abort() })
await p.goto('http://x.prueba/')
const sal = await p.evaluate(async ([pc, calidad, W, H, esc, EQ, seg, estados]) => {
  const [T, V, { Reloj }, fichas] = await Promise.all([import('/combate3d/motor/three.js'), import(pc ? '/combate3d/pc.js' : '/combate3d/movil.js'), import('/combate3d/reloj.js'), fetch('/combate3d/modelos/modelos.json').then((r) => r.json())])
  const glb = async (f) => { const l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); return l.parseAsync(await (await fetch(f)).arrayBuffer(), '') }, reloj = new Reloj(), c = document.querySelector('#c'), personas = await fetch('/combate3d/personas/personas.json').then((r) => r.json())
  const m = V.crear({ T, lienzo: c, reloj, calidad, fichas, modelo: (id) => glb('/combate3d/modelos/' + fichas[id].archivo), persona: async (a) => { const g = await glb(personas[a] ? `/combate3d/personas/${a}.glb` : `/combate3d/entrenadores/${a}.glb`); g.real = !!personas[a]; return g }, imagen: () => Promise.reject(), escenario: esc, quieto: false })
  m.sube = pc ? 0.1 : 0.075; m.paseo = true; m.mide(W, H); m.plano('general'); m.entrenadores.viste('p', 'red', 'Ana'); m.entrenadores.viste('r', 'cynthia', 'Cintia')
  const pausa = () => new Promise((ok) => setTimeout(ok, 0)), mini = document.createElement('canvas'); mini.width = 32; mini.height = 18; const g = mini.getContext('2d', { willReadFrequently: true })
  const color = () => { g.drawImage(c, 0, 0, 32, 18); const d = g.getImageData(0, 0, 32, 18).data, s = [0, 0, 0], s2 = [0, 0, 0], n = d.length / 4; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) { s[k] += d[i + k] / n; s2[k] += d[i + k] ** 2 / n } return { media: s.map(Math.round), varia: Math.round(s2.reduce((a, v, k) => a + Math.sqrt(Math.max(0, v - s[k] ** 2)), 0) / 3) } }
  const fotos = {}, planos = [], malos = []; m.cuadro(16); m.cuadro(16); fotos.vacio = c.toDataURL('image/jpeg', 0.85); const vacio = color()
  const P = ['p0', 'p1', 'r0', 'r1']; await Promise.all(P.map((q, i) => EQ[i] && m.coloca(q, EQ[i]).listo)); estados.forEach((e, i) => { const a = m.actores[P[i]]; if (!a) return; if (e === 'cansado') a.cansado = true; else if (e) a.sufre = e })
  const caps = Object.fromEntries(P.map((q) => [q, []])), antes = {}, pos = Object.fromEntries(P.map((q) => [q, []])), plano = m.plano; m.plano = (...x) => { planos.push([+(reloj.ahora / 1000).toFixed(1), x[0], x[1]?.mon || '']); return plano(...x) }
  const real = m.dibuja, t0 = performance.now(); let n = 0
  for (let t = 0; t < seg * 1000; t += 33) {
    const pinta = ++n % 15 === 0; if (real) m.dibuja = pinta ? real : () => {}; m.cuadro(33)
    for (const q of P) { const a = m.actores[q]; if (!a) continue; const k = a.cap?.que; if (k && !antes[q]) caps[q].push([+(t / 1000).toFixed(1), k]); antes[q] = k; if (n % 3 === 0) { const h = a.huesos.cabeza || a.huesos.torso, v = h?.quaternion; v && pos[q].push([v.x, v.y, v.z, v.w]) } }
    if (pinta) { const x = color(); if (x.varia < 9) malos.push([+(t / 1000).toFixed(1), x]); for (const s of [6, 11, 21, 31, 41]) if (!fotos['s' + s] && t > s * 1000) fotos['s' + s] = c.toDataURL('image/jpeg', 0.85) }
    if (n % 20 === 0) await pausa()
  }
  const filas = P.map((q) => { const l = caps[q], d = l.slice(1).map((x, i) => x[0] - l[i][0]); return { q, mon: EQ[P.indexOf(q)], gestos: l.length, min: d.length ? Math.min(...d).toFixed(1) : '-', max: d.length ? Math.max(...d).toFixed(1) : '-', repite: l.slice(1).filter((x, i) => x[1] === l[i][1]).length, lista: l.map((x) => x[1]).join(' ') } })
  const todos = P.flatMap((q) => caps[q].map((x) => x[0])).sort((a, b) => a - b), juntos = todos.slice(1).filter((x, i) => x - todos[i] < 1).length
  return { vacio, malos, filas, juntos, planos, fotos, ms: Math.round(performance.now() - t0) }
}, [vista === 'pc', calidad, W, H, esc, EQ, +seg, (process.env.ESTADOS || '').split(',')])
for (const [k, v] of Object.entries(sal.fotos)) writeFileSync(`${carpeta}/vida-${vista}-${calidad}-${esc}-${k}.jpg`, Buffer.from(v.split(',')[1], 'base64'))
console.log(`== ${vista} ${calidad} ${esc}: ${seg} s simulados en ${Math.round(sal.ms / 1000)} s`); console.log('sin nadie en el campo', JSON.stringify(sal.vacio)); console.log('cuadros de un solo color', sal.malos.length, JSON.stringify(sal.malos.slice(0, 3)))
for (const f of sal.filas) console.log(`${f.q} ${f.mon}: ${f.gestos} gestos, entre ${f.min} y ${f.max} s, repetidos ${f.repite} | ${f.lista}`); console.log('gestos a la vez', sal.juntos); console.log('planos', sal.planos.map((x) => x.join(' ')).join(' · ')); console.log('fallos', fallos); await nav.close(); if (fallos) process.exitCode = 1
