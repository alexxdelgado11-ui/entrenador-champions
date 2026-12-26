// Pokémon sin modelo 3D en ninguna fuente abierta: figura con volumen hecha con su dibujo oficial de frente (Pokémon HOME, PokeAPI) y su vista de espaldas (Showdown).
// No inventa su aspecto: solo le da grosor, luz y tres huesos para respirar y moverse. Uso: node figuras.mjs [--salida=carpeta] [nombres…]. Sin nombres, todos los que no están en modelos.json.
import sharp from 'sharp'
import { monta, pieza } from './volumen.mjs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
const DESTINO = (process.argv.find((x) => x.startsWith('--salida='))?.slice(9) || fileURLToPath(new URL('../../combate3d/modelos', import.meta.url))).replace(/\/?$/, '/')
const P = JSON.parse(readFileSync(new URL('../../juego/imagenes.js', import.meta.url), 'utf8').match(/window\.IMG=(\{.*\})/s)[1]).p, indice = JSON.parse(readFileSync(DESTINO + 'modelos.json'))
const FLOTAN = new Set([...readFileSync(new URL('../../combates-campo.js', import.meta.url), 'utf8').match(/FLOTAN = new Set\(([\s\S]*?)\.split/)[1].matchAll(/'([^']*)'/g)].flatMap((m) => m[1].trim().split(' ')))
const pedidos = process.argv.slice(2).filter((x) => !x.startsWith('--')), LISTA = pedidos.length ? pedidos : Object.keys(P).filter((n) => !indice[n] || indice[n].figura)
// Nombres de Showdown: minúsculas, sin símbolos y la forma en una sola pieza.
const sd = (n) => { const [b, ...r] = n.toLowerCase().replace(/[.’']/g, '').replace(/^mr /, 'mr').split('-'); return b.replace(/ /g, '') + (r.length ? '-' + r.join('') : '') }
const baja = async (u) => { const r = await fetch(u).catch(() => null); return r?.ok ? Buffer.from(await r.arrayBuffer()) : null }
const { default: showdown } = await import('../../combates/node_modules/pokemon-showdown/dist/sim/index.js'), altura = (n) => showdown.Dex.species.get(n).heightm
// La espalda va tal cual su dibujo original: mismos colores, contorno y píxeles. Solo se agranda, sin emborronar.
const grande = async (gif) => { const s = sharp(gif, { page: 0 }), { width, pageHeight, height } = await s.metadata(); return s.resize(width * 5, (pageHeight || height) * 5, { kernel: 'nearest' }).png().toBuffer() }
async function uno(n) {
  const frente = await baja(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${P[n][1]}.png`); if (!frente) return console.log(n, 'sin dibujo de frente')
  // Los tres peces se ven de lado: por detrás son lo mismo del revés, y su dibujo de espaldas está mal.
  const espalda = /^Tatsugiri-.*Mega$/.test(n) ? null : await baja(`https://play.pokemonshowdown.com/sprites/ani-back/${sd(n)}.gif`) || await baja(`https://play.pokemonshowdown.com/sprites/ani-back/${sd(n).split('-')[0]}.gif`)
  const caras = [['cuerpo', await pieza(frente, 384, 56, false, 0.17, 5)], ...(espalda ? [['espalda', await pieza(await grande(espalda), 448, 44, false, 0.17, 5)]] : [])], ind = caras.flatMap((c) => c[1].ind)
  // El mismo cuerpo por delante y por detrás: el dibujo de espaldas se ajusta para que ocupe lo que el de frente, que es el que mide la altura de la Pokédex.
  if (espalda) { const b = caras[1][1], k = Math.max(0.7, Math.min(1.4, Math.sqrt(caras[0][1].area / b.area))); b.pos = b.pos.map((x) => x * k); for (const s of b.sueltos) s.sitio = s.sitio.map((x) => x * k) }
  const sale = await monta(caras), archivo = n.toLowerCase().replace(/ /g, '-') + '.glb'; writeFileSync(DESTINO + archivo, sale)
  indice[n] = { archivo, v: createHash('sha1').update(sale).digest('hex').slice(0, 8), peso: sale.length, num: P[n][1], alto: altura(n), figura: true, ...(FLOTAN.has(n) ? { flota: 0.35 } : {}), fuente: 'dibujo oficial' }
  console.log(n.padEnd(24), (sale.length / 1024).toFixed(0), 'KB', ind.length / 3, espalda ? '' : 'SIN ESPALDA')
}
const cola = [...LISTA]; await Promise.all([1, 2, 3, 4].map(async () => { while (cola.length) { const n = cola.shift(); try { await uno(n) } catch (x) { console.log(n, 'FALLO', x.message.slice(0, 120)) } } }))
writeFileSync(DESTINO + 'modelos.json', '{\n' + Object.keys(indice).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(indice[k])).join(',\n') + '\n}\n'); console.log(Object.keys(indice).length, 'en el índice')
