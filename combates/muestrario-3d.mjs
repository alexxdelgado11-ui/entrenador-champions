// Muestrario de ataques en 3D: pone a cuatro Pokémon, avanza el tiempo a mano y hace fotos en momentos fijos. No depende de lo rápido que vaya la máquina.
// ESCENARIO=neon|… elige estadio. OJO=x,y,z,x,y,z;… saca además vistas fijas del campo (dónde está la cámara y a dónde mira). GPU=1 usa la gráfica.
// CHROMIUM=ruta node muestrario-3d.mjs movil|pc carpeta [calidad=media] caso caso…   caso: p0,p1,r0,r1:quien>a:movimiento   y al final, si se quiere, :clima=lluvia+terreno=hierba+espacio   (ej. Garchomp,Sneasler,Snorlax,Pikachu:p0>r0:dragonclaw)
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const [vista, carpeta, ...resto] = process.argv.slice(2), calidad = resto[0]?.startsWith('calidad=') ? resto.shift().slice(8) : 'media', pc = vista === 'pc', R = fileURLToPath(new URL('..', import.meta.url)); mkdirSync(carpeta, { recursive: true })
const movs = Object.fromEntries(Object.entries(JSON.parse(readFileSync(R + 'combates/juego.json')).movimientos).map(([n, m]) => [m.id, { ...m, nombre: n }])), W = +process.env.ANCHO || (pc ? 640 : 300), H = Math.round(W * (pc ? 9 / 16 : 64 / 30))
const nav = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await nav.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +process.env.DPR || 1 }); let fallos = 0
p.on('pageerror', (e) => { fallos++; console.log(e.stack) }); p.on('console', (m) => m.type() === 'error' && !/ERR_/.test(m.text()) && (fallos++, console.log(m.text())))
await p.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<body style="margin:0"><canvas id=c style="width:100vw;height:100vh"></canvas>' }); const f = R + decodeURIComponent(u.pathname.slice(1)); return existsSync(f) ? r.fulfill({ path: f }) : r.abort() })
await p.goto('http://x.prueba/')
await p.evaluate(async ([pc, calidad, W, H, esc]) => {
  const [T, V, { Reloj }, fichas] = await Promise.all([import('/combate3d/motor/three.js'), import(pc ? '/combate3d/pc.js' : '/combate3d/movil.js'), import('/combate3d/reloj.js'), fetch('/combate3d/modelos/modelos.json').then((r) => r.json())])
  for (const k of Object.keys(fichas)) fichas[k + '*'] = fichas[k] /* «Garchomp*»: entra como variocolor, aunque aquí con su color normal */; const modelo = async (id) => { const b = await (await fetch('/combate3d/modelos/' + fichas[id].archivo)).arrayBuffer(), l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); return l.parseAsync(b, '') }, reloj = new Reloj(), c = document.querySelector('#c')
  const m = V.crear({ T, lienzo: c, reloj, calidad, fichas, modelo, persona: async (a) => { const l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); return l.parseAsync(await (await fetch('/combate3d/entrenadores/' + a + '.glb')).arrayBuffer(), '') }, imagen: () => Promise.reject(), escenario: esc, quieto: false }); m.sube = pc ? 0.1 : 0.075; m.mide(W, H); m.plano('general'); m.entrenadores.viste('p', 'red', 'Ana'); m.entrenadores.viste('r', 'cynthia', 'Cintia')
  const pinta = m.dibuja, nada = () => {}, espera = () => new Promise((ok) => setTimeout(ok, 0))
  window.L = {
    async pon(l, campo) { m.vacia(); m.clima(null); for (const x of campo.split('+')) { const [q, v] = x.split('='); if (q) m[q](v || true) } await Promise.all(['p0', 'p1', 'r0', 'r1'].map((q, i) => l[i] && m.coloca(q, l[i]).listo)); m.plano('general'); await this.anda(1500) },
    async anda(ms) { m.dibuja = nada; for (let t = 0; t < ms; t += 20) { m.cuadro(Math.min(20, ms - t)); await espera() } },
    fija(v) { const antes = m.mueveCamara; m.mueveCamara = () => { m.ojo.set(v[0], v[1], v[2]); m.blanco.set(v[3], v[4], v[5]) }; const f = m.camara.fov; if (pc) { m.camara.fov = 52; m.camara.updateProjectionMatrix() } const x = this.foto(); m.mueveCamara = antes; m.camara.fov = f; m.camara.updateProjectionMatrix(); return x },
    foto() { if (pinta) m.dibuja = pinta; else delete m.dibuja; m.cuadro(1); return c.toDataURL('image/jpeg', 0.85) },
    empieza(de, a, mv, l) { this.fin = false; const o = { tipo: mv.tipo, clase: mv.clase, id: mv.id }; if (pc && !['quieto', 'entra', 'fin'].includes(mv.id)) m.mirada(de); const va = async () => { await reloj.espera(pc ? 380 : 100); if (mv.id === 'entra') return m.entra(de, l[['p0', 'p1', 'r0', 'r1'].indexOf(de)]); if (mv.id === 'fin') return m.entrenadores.fin(de[0]); if (mv.id === 'cae') return m.cae(de); if (mv.id === 'quieto') return; return mv.clase === 'estado' ? m.apoyo(de, a, o) : m.ataca(de, a, o, () => {}) }; va().then(() => { this.fin = true }) },
  }
}, [pc, calidad, W, H, process.env.ESCENARIO || 'neon'])
for (const caso of resto) {
  const [equipo, quien, mov, campo = ''] = caso.split(':'), [de, a] = quien.split('>'), l = equipo.split(','), mv = movs[mov] || { id: mov, tipo: 'Normal', clase: 'físico' }, T = (process.env.T || (pc ? '300,650,900,1080,1200,1330,1600,2100' : '300,480,700,850,980,1100,1350,1900')).split(',').map(Number)
  await p.evaluate(([l, c]) => L.pon(l, c), [l, campo]); await p.evaluate(([d, a, m, l]) => L.empieza(d, a, m, l), [de, (a || '').split('+').filter(Boolean), mv, l]); const F = []; let t = 0
  for (const x of T) { F.push(await p.evaluate(async (d) => { await L.anda(d); return L.foto() }, x - t)); t = x }
  for (const [i, v] of (process.env.OJO || '').split(';').filter(Boolean).entries()) writeFileSync(`${carpeta}/ojo-${vista}-${i}.jpg`, Buffer.from((await p.evaluate((v) => L.fija(v), v.split(',').map(Number))).split(',')[1], 'base64'))
  const q = await nav.newPage({ viewport: { width: W * Math.min(pc ? 4 : 8, T.length) * (pc ? 1 : 0.6), height: 100 } }); await q.setContent(`<body style="margin:0;background:#111;color:#fff;font:14px sans-serif"><div>${caso}</div><div style="display:grid;grid-template-columns:repeat(${pc ? Math.min(4, T.length) : Math.min(8, T.length)},1fr);gap:2px">${F.map((x, i) => `<div style="position:relative"><img src="${x}" style="width:100%;display:block"><b style="position:absolute;left:4px;top:4px">${T[i]}</b></div>`).join('')}</div>`)
  if (process.env.UNA) writeFileSync(`${carpeta}/una-${vista}-${mov}.jpg`, Buffer.from(F.at(-1).split(',')[1], 'base64')); await q.screenshot({ path: `${carpeta}/${vista}-${campo.replace(/\W+/g, '') + mov}-${l[+de[1] + (de[0] === 'r' ? 2 : 0)].replace('*', '-brillante')}.jpg`, fullPage: true, type: 'jpeg', quality: 82 }); await q.close()
}
console.log(vista, resto.length, 'casos, fallos', fallos); await nav.close(); if (fallos) process.exitCode = 1
