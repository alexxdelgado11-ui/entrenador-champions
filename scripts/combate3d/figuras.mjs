// Pokémon sin modelo 3D en ninguna fuente abierta: figura con volumen hecha con su dibujo oficial de frente (Pokémon HOME, PokeAPI) y su vista de espaldas (Showdown).
// No inventa su aspecto: solo le da grosor, luz y tres huesos para respirar y moverse. Uso: node figuras.mjs [--salida=carpeta] [nombres…]. Sin nombres, todos los que no están en modelos.json.
import { doble, monta, pieza } from './volumen.mjs'
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
const DESTINO = (process.argv.find((x) => x.startsWith('--salida='))?.slice(9) || new URL('../../combate3d/modelos', import.meta.url).pathname).replace(/\/?$/, '/')
const P = JSON.parse(readFileSync(new URL('../../juego/imagenes.js', import.meta.url), 'utf8').match(/window\.IMG=(\{.*\})/s)[1]).p, indice = JSON.parse(readFileSync(DESTINO + 'modelos.json'))
const FLOTAN = new Set([...readFileSync(new URL('../../combates-campo.js', import.meta.url), 'utf8').match(/FLOTAN = new Set\(([\s\S]*?)\.split/)[1].matchAll(/'([^']*)'/g)].flatMap((m) => m[1].trim().split(' ')))
const pedidos = process.argv.slice(2).filter((x) => !x.startsWith('--')), LISTA = pedidos.length ? pedidos : Object.keys(P).filter((n) => !indice[n] || indice[n].figura)
// Nombres de Showdown: minúsculas, sin símbolos y la forma en una sola pieza.
const sd = (n) => { const [b, ...r] = n.toLowerCase().replace(/[.’']/g, '').replace(/^mr /, 'mr').split('-'); return b.replace(/ /g, '') + (r.length ? '-' + r.join('') : '') }
const baja = async (u) => { const r = await fetch(u).catch(() => null); return r?.ok ? Buffer.from(await r.arrayBuffer()) : null }
const { default: showdown } = await import('../../combates/node_modules/pokemon-showdown/dist/sim/index.js'), altura = (n) => showdown.Dex.species.get(n).heightm
// La espalda sale de un gif pequeño, con puntos de colores y borde sucio: se quita el punteado, se amplía con bordes lisos y se iguala su claridad a la del dibujo de frente.
async function limpia(gif, frente) {
  const { data: d, info: { width: w, height: h } } = await sharp(gif, { page: 0 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), E = 4, K = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]
  // Se come el borde de un píxel y rellena el color hacia fuera para que al ampliar no entre negro.
  const dentro = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 127, vec = (x, y) => K.filter(([a, b]) => dentro(x + a, y + b)).length, hueco = new Uint8Array(w * h), rgb = Buffer.alloc(w * h * 3), alfa = Buffer.alloc(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (dentro(x, y)) alfa[i] = 255; if (vec(x, y) === 5) { hueco[i] = 1; d.copy(rgb, i * 3, i * 4, i * 4 + 3) } }
  for (let v = 0; v < 8; v++) { const ya = Uint8Array.from(hueco); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (ya[i]) continue; let n = 0, s = [0, 0, 0]; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const j = (y + b) * w + x + a; if (x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && ya[j]) { n++; for (let c = 0; c < 3; c++) s[c] += rgb[j * 3 + c] } } if (n) { hueco[i] = 1; for (let c = 0; c < 3; c++) rgb[i * 3 + c] = s[c] / n } } }
  // Punteado: cada píxel toma la media de los vecinos de color parecido; las líneas de verdad se quedan.
  let liso = rgb; for (let v = 0; v < 2; v++) { const de = Buffer.from(liso), a = Buffer.alloc(de.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 3; let p = 0, s = [0, 0, 0]; for (let q = -2; q < 3; q++) for (let r = -2; r < 3; r++) { const X = x + q, Y = y + r; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = (Y * w + X) * 3, dif = Math.abs(de[i] - de[j]) + Math.abs(de[i + 1] - de[j + 1]) + Math.abs(de[i + 2] - de[j + 2]), k = Math.exp(-(q * q + r * r) / 4 - (dif * dif) / 9000); p += k; for (let c = 0; c < 3; c++) s[c] += de[j + c] * k } for (let c = 0; c < 3; c++) a[i + c] = s[c] / p } liso = a }
  const claro = async (b) => { const o = await sharp(b).ensureAlpha().raw().toBuffer(), l = []; for (let i = 0; i < o.length; i += 4) if (o[i + 3] > 200) l.push(o[i] * 0.3 + o[i + 1] * 0.59 + o[i + 2] * 0.11); l.sort((x, y) => x - y); return [l[(l.length * 0.12) | 0], l[(l.length * 0.88) | 0]] }
  const [a0, a1] = await claro(gif), [b0, b1] = await claro(frente), g = Math.min(1.5, Math.max(0.8, 1 + 0.75 * ((b1 - b0) / Math.max(20, a1 - a0) - 1))), suma = (a0 + 0.75 * (b0 - a0)) - a0 * g
  const rgba = Buffer.alloc(w * h * 4); for (let i = 0; i < w * h; i++) { liso.copy(rgba, i * 4, i * 3, i * 3 + 3); rgba[i * 4 + 3] = 255 }
  const m = doble(doble({ d: rgba, w, h })), color = await sharp(m.d, { raw: { width: w * E, height: h * E, channels: 4 } }).removeAlpha().blur(1.5).linear(g, suma).sharpen({ sigma: 1.2 }).raw().toBuffer(), borde = await sharp(alfa, { raw: { width: w, height: h, channels: 1 } }).resize(w * E, h * E, { kernel: 'cubic' }).blur(3.2).linear(5, -430).toColourspace('b-w').raw().toBuffer()
  return sharp(color, { raw: { width: w * E, height: h * E, channels: 3 } }).joinChannel(borde, { raw: { width: w * E, height: h * E, channels: 1 } }).png().toBuffer()
}
async function uno(n) {
  const frente = await baja(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${P[n][1]}.png`); if (!frente) return console.log(n, 'sin dibujo de frente')
  const espalda = await baja(`https://play.pokemonshowdown.com/sprites/ani-back/${sd(n)}.gif`) || await baja(`https://play.pokemonshowdown.com/sprites/ani-back/${sd(n).split('-')[0]}.gif`)
  const caras = [['cuerpo', await pieza(frente, 384, 56)], ...(espalda ? [['espalda', await pieza(await limpia(espalda, frente), 256, 40, true)]] : [])], ind = caras.flatMap((c) => c[1].ind)
  const sale = await monta(caras), archivo = n.toLowerCase().replace(/ /g, '-') + '.glb'; writeFileSync(DESTINO + archivo, sale)
  indice[n] = { archivo, v: createHash('sha1').update(sale).digest('hex').slice(0, 8), peso: sale.length, num: P[n][1], alto: altura(n), figura: true, ...(FLOTAN.has(n) ? { flota: 0.35 } : {}), fuente: 'dibujo oficial' }
  console.log(n.padEnd(24), (sale.length / 1024).toFixed(0), 'KB', ind.length / 3, espalda ? '' : 'SIN ESPALDA')
}
const cola = [...LISTA]; await Promise.all([1, 2, 3, 4].map(async () => { while (cola.length) { const n = cola.shift(); try { await uno(n) } catch (x) { console.log(n, 'FALLO', x.message.slice(0, 120)) } } }))
writeFileSync(DESTINO + 'modelos.json', '{\n' + Object.keys(indice).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(indice[k])).join(',\n') + '\n}\n'); console.log(Object.keys(indice).length, 'en el índice')
