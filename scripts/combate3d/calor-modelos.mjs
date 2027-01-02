// Hoja para mirar: dibujo oficial, modelo en combate y mapa de calor (rojo, sobra; azul, falta; gris, coincide).
// OFICIAL=carpeta node calor-modelos.mjs carpetaDeMedidas modelos salida.jpg maximo [nombres…]   (sin nombres, los de parecido menor que «maximo»)
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
const [dir, S, sal, max = '45', ...solo] = process.argv.slice(2), R = fileURLToPath(new URL('../../', import.meta.url)), P = JSON.parse(readFileSync(R + 'juego/imagenes.js', 'utf8').match(/window\.IMG=(\{.*\})/s)[1]).p, N = 150
const F = readdirSync(dir).filter((f) => new RegExp(`^${S}-\\d+\\.json$`).test(f)).flatMap((f) => JSON.parse(readFileSync(`${dir}/${f}`))).filter((x) => (solo.length ? solo.includes(x.n) : x.parecido < +max)).sort((a, b) => (process.env.PAGINA ? a.n.localeCompare(b.n) : (a.parecido ?? 0) - (b.parecido ?? 0))).filter((_, i, l) => { const [k, n] = (process.env.PAGINA || '1/1').split('/').map(Number), c = Math.ceil(l.length / n); return i >= (k - 1) * c && i < k * c }) // PAGINA=2/5: por orden de nombre y sin mapa de calor
const cuadra = (f) => sharp(f).ensureAlpha().trim({ threshold: 8 }).resize(N, N, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).raw().toBuffer(), piezas = [], MAPA = !process.env.PAGINA, COL = MAPA ? 6 : 8, W = N * (MAPA ? 3 : 2) + 8, H = N + 20
for (const [i, x] of F.entries()) {
  const X = (i % COL) * W, Y = Math.floor(i / COL) * H, of = `${process.env.OFICIAL}/${P[x.n]?.[1]}.png`, B = await cuadra(`${dir}/f-${S}/${x.n}.png`), A = existsSync(of) ? await cuadra(of) : Buffer.alloc(N * N * 4), C = Buffer.alloc(N * N * 4)
  for (let k = 0; k < N * N; k++) { const a = A[k * 4 + 3] > 110, b = B[k * 4 + 3] > 110; C.set(a && b ? [120, 130, 140, 255] : b ? [235, 60, 50, 255] : a ? [50, 110, 240, 255] : [0, 0, 0, 0], k * 4) }
  for (const [j, b] of (MAPA ? [A, B, C] : [A, B]).entries()) piezas.push({ input: b, raw: { width: N, height: N, channels: 4 }, left: X + j * N, top: Y + 18 })
  piezas.push({ input: Buffer.from(`<svg width="${W}" height="18"><text x="3" y="13" font-family="Arial" font-size="12" font-weight="700" fill="#102">${x.n.replace(/&/g, '&amp;')} · ${x.parecido ?? 'sin dibujo'}</text></svg>`), left: X, top: Y })
}
await sharp({ create: { width: W * COL, height: H * Math.ceil(F.length / COL), channels: 4, background: '#dfe6ee' } }).composite(piezas).jpeg({ quality: 84 }).toFile(sal); console.log(F.length, 'en la hoja')
