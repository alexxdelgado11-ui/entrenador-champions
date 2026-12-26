// Pokémon sin modelo 3D en ninguna fuente abierta: figura con volumen hecha con su dibujo oficial de frente (Pokémon HOME, PokeAPI).
// De espaldas no hay dibujo de calidad: los que posan de lado o en tres cuartos usan el mismo, girado hacia el rival, y a los que miran de frente se les quita la cara (CARAS).
// Uso: node figuras.mjs [--salida=carpeta] [nombres…]. Sin nombres, todos los que no están en modelos.json.
import { monta, pieza } from './volumen.mjs'
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
const DESTINO = (process.argv.find((x) => x.startsWith('--salida='))?.slice(9) || fileURLToPath(new URL('../../combate3d/modelos', import.meta.url))).replace(/[\\/]?$/, '/'), CACHE = process.argv.find((x) => x.startsWith('--cache='))?.slice(8)
const P = JSON.parse(readFileSync(new URL('../../juego/imagenes.js', import.meta.url), 'utf8').match(/window\.IMG=(\{.*\})/s)[1]).p, indice = JSON.parse(readFileSync(DESTINO + 'modelos.json'))
const FLOTAN = new Set([...readFileSync(new URL('../../combates-campo.js', import.meta.url), 'utf8').match(/FLOTAN = new Set\(([\s\S]*?)\.split/)[1].matchAll(/'([^']*)'/g)].flatMap((m) => m[1].trim().split(' ')))
const pedidos = process.argv.slice(2).filter((x) => !x.startsWith('--')), LISTA = pedidos.length ? pedidos : Object.keys(P).filter((n) => !indice[n] || indice[n].figura)
const { default: showdown } = await import('../../combates/node_modules/pokemon-showdown/dist/sim/index.js'), altura = (n) => showdown.Dex.species.get(n).heightm
// Qué se borra para verlos por detrás: óvalos [x, y, ancho, alto, color] en décimas del dibujo. Sin color, se rellena con lo que tiene alrededor.
const CARAS = {
  'Barbaracle-Mega': [[5, 1.95, 0.45, 0.32], [5, 2.6, 0.5, 0.35]], 'Castform-Rainy': [[5, 5.3, 1.75, 1.5]], 'Castform-Snowy': [[5.1, 4.9, 1.85, 1.6]], 'Castform-Sunny': [[5.1, 5.25, 1.98, 1.95, '#f9a53c']],
  'Chimecho-Mega': [[4.95, 4.85, 0.62, 0.28]], 'Clefable-Mega': [[4.5, 4.82, 0.66, 0.5]], 'Crabominable-Mega': [[4.4, 4.85, 0.95, 0.78, '#eeeef4']], 'Emboar-Mega': [[4.68, 4.22, 0.52, 0.42, '#2c2b30']],
  'Falinks-Mega': [[5.02, 6.5, 1, 0.75, '#f3cc12'], [5.1, 8.28, 0.55, 0.45, '#f3cc12'], [3.95, 9.05, 0.45, 0.4, '#f3cc12'], [5.62, 9.12, 0.45, 0.42, '#f3cc12']], 'Floette-Eternal': [[4.95, 5.62, 1, 0.66, '#f4f3f6']],
  'Golisopod-Mega': [[4.72, 4.95, 0.22, 0.2], [5.3, 4.95, 0.25, 0.2]], 'Meowstic-F-Mega': [[5.55, 3.2, 0.4, 0.16], [6.42, 3.05, 0.32, 0.2]], 'Meowstic-M-Mega': [[5.55, 3.2, 0.4, 0.16], [6.42, 3.05, 0.32, 0.2]],
  'Mr. Rime': [[4.85, 3.65, 1.32, 1.1, '#4a4066'], [4.1, 6.15, 1.68, 0.95, '#4a4066'], [4.1, 6.9, 1.4, 0.42, '#4a4066']], Perrserker: [[6.05, 3.3, 0.75, 0.46, '#343f3d'], [7.6, 3.4, 0.62, 0.46, '#343f3d'], [6.7, 4.9, 1.5, 1.08, '#ececea']],
  'Rotom-Wash': [[3.85, 5.6, 0.42, 0.45, '#f4853a'], [5.15, 5.4, 0.42, 0.42, '#f4853a'], [4.6, 5.95, 0.45, 0.25, '#f4853a'], [4.75, 7.25, 1.18, 1.18, '#f4853a']], Sinistcha: [[3.05, 4.2, 0.72, 0.66]],
  'Stunfisk-Galar': [[3.3, 7.95, 0.48, 0.32], [5.3, 8.2, 0.48, 0.34], [4.15, 8.05, 0.42, 0.42]], 'Victreebel-Mega': [[5.15, 4.5, 0.42, 0.16]],
}
async function sinCara(frente, ovalos) {
  const { data: d, info: { width: w, height: h } } = await sharp(frente).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), N = w * h, gris = { raw: { width: w, height: h, channels: 1 } }, uno = w / 10, C = new Float32Array(N * 3), hecho = new Uint8Array(N), tapa = Buffer.alloc(N)
  const borra = (sigma, m, v) => { const r = Math.ceil(sigma * 2.4), G = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-(((i - r) / sigma) ** 2) / 2)), a = new Float32Array(N), o = new Float32Array(N); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let k = Math.max(-r, -x); k <= Math.min(r, w - 1 - x); k++) s += m[y * w + x + k] * v(y * w + x + k) * G[k + r]; a[y * w + x] = s } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let k = Math.max(-r, -y); k <= Math.min(r, h - 1 - y); k++) s += a[(y + k) * w + x] * G[k + r]; o[y * w + x] = s } return o }
  for (const [cx, cy, a, b, color] of ovalos) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (((x / uno - cx) / a) ** 2 + ((y / uno - cy) / b) ** 2 > 1) continue; tapa[i] = 255; if (color) { hecho[i] = 1; for (let e = 0; e < 3; e++) C[i * 3 + e] = parseInt(color.slice(1 + e * 2, 3 + e * 2), 16) } }
  const sabe = Float32Array.from({ length: N }, (_, i) => (!tapa[i] && d[i * 4 + 3] > 200 ? 1 : 0))
  for (const s of [5, 12, 28, 60]) { if (!tapa.some((v, i) => v && !hecho[i])) break; const p = borra(s, sabe, () => 1), c = [0, 1, 2].map((e) => borra(s, sabe, (i) => d[i * 4 + e])); for (let i = 0; i < N; i++) if (tapa[i] && !hecho[i] && p[i] > s * s * 0.5) { hecho[i] = 1; for (let e = 0; e < 3; e++) C[i * 3 + e] = c[e][i] / p[i] } }
  const suave = await sharp(tapa, gris).blur(2.2).toColourspace('b-w').raw().toBuffer(), nuevo = await sharp(Buffer.from(Uint8Array.from({ length: N * 3 }, (_, i) => (hecho[(i / 3) | 0] ? C[i] : d[((i / 3) | 0) * 4 + (i % 3)]))), { raw: { width: w, height: h, channels: 3 } }).blur(5).raw().toBuffer()
  for (let i = 0; i < N; i++) { const k = suave[i] / 255; if (k) for (let e = 0; e < 3; e++) d[i * 4 + e] = d[i * 4 + e] * (1 - k) + nuevo[i * 3 + e] * k }
  return sharp(d, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer()
}
async function uno(n) {
  const c = CACHE && CACHE + '/' + P[n][1] + '.png', r = c && existsSync(c) ? null : await fetch(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${P[n][1]}.png`).catch(() => null), frente = c && existsSync(c) ? readFileSync(c) : r?.ok ? Buffer.from(await r.arrayBuffer()) : null; if (!frente) return console.log(n, 'sin dibujo de frente')
  const haz = (b) => pieza(b, 448, 56, false, 0.17, 5), caras = [['cuerpo', await haz(frente)], ...(CARAS[n] ? [['espalda', await haz(await sinCara(frente, CARAS[n]))]] : [])]
  const sale = await monta(caras), archivo = n.toLowerCase().replace(/ /g, '-') + '.glb'; writeFileSync(DESTINO + archivo, sale)
  indice[n] = { archivo, v: createHash('sha1').update(sale).digest('hex').slice(0, 8), peso: sale.length, num: P[n][1], alto: altura(n), figura: true, ...(FLOTAN.has(n) ? { flota: 0.35 } : {}), fuente: 'dibujo oficial' }
  console.log(n.padEnd(24), (sale.length / 1024).toFixed(0), 'KB', caras.length > 1 ? 'con espalda' : '')
}
const cola = [...LISTA]; await Promise.all([1, 2, 3, 4].map(async () => { while (cola.length) { const n = cola.shift(); try { await uno(n) } catch (x) { console.log(n, 'FALLO', x.stack.slice(0, 300)) } } }))
writeFileSync(DESTINO + 'modelos.json', '{\n' + Object.keys(indice).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(indice[k])).join(',\n') + '\n}\n'); console.log(Object.keys(indice).length, 'en el índice')
