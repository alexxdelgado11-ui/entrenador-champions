// Un vídeo girando a un Pokémon → modelo 3D en combate3d/modelos.
// node todo.mjs nombre.json   (FFMPEG=ruta si no está en el PATH; DESDE=4 repite solo a partir de ese paso). Ver LEEME.md.
import { spawnSync } from 'node:child_process'
import { TRAB } from './trabajo.mjs'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, copyFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const aqui = (x) => fileURLToPath(new URL(x, import.meta.url)), conf = process.argv[2], c = JSON.parse(readFileSync(conf)), desde = +process.env.DESDE || 0, d = TRAB + c.dir, lam = d + '-lamina.png', nom = c.nombre.toLowerCase().replace(/ /g, '-'), fuente = aqui('fuentes/' + nom + '.glb'), M = aqui('../../../combate3d/modelos/')
const corre = (p, ...a) => { const r = spawnSync(p, a, { stdio: 'inherit' }); if (r.status) { console.error('Falló', a[0]); process.exit(1) } }, paso = (n, f) => { if (n >= desde) { console.log('—', n); f() } }, nodo = (x, ...a) => corre(process.execPath, aqui(x), ...a)
paso(0, () => { for (const [car, an] of [['', 720], ['-g', 1440]]) { mkdirSync(d + car, { recursive: true }); corre(process.env.FFMPEG || 'ffmpeg', '-y', '-v', 'error', '-i', c.video, '-vf', `fps=12,scale=${an}:-2`, '-q:v', '2', d + car + '/%04d.jpg') } })
paso(1, () => nodo('1-fondo.mjs', c.dir, String(c.y0), String(c.y1))); paso(2, () => nodo('2-siluetas.mjs', conf)); paso(3, () => nodo('3-angulos.mjs', conf)); paso(4, () => nodo('4-lamina.mjs', conf, lam)); paso(5, () => nodo('5-forma.mjs', conf, lam))
paso(6, () => { nodo('6-modelo.mjs', conf, lam, c.nombre, fuente); const s = mkdtempSync(TRAB + 'sale-'); nodo('../modelos.mjs', '--salida=' + s, c.nombre); nodo('6-modelo.mjs', conf, lam, c.nombre, fuente, '--une=' + s); const n = JSON.parse(readFileSync(s + '/modelos.json'))[c.nombre], J = JSON.parse(readFileSync(M + 'modelos.json')); J[c.nombre] = n; copyFileSync(s + '/' + n.archivo, M + n.archivo); writeFileSync(M + 'modelos.json', '{\n' + Object.keys(J).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(J[k])).join(',\n') + '\n}\n'); rmSync(s, { recursive: true }) })
