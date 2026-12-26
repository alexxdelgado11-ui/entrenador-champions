// node 2-siluetas.mjs conf.json   Forma 3D a partir de la silueta en cada ángulo.
import { TRAB } from './trabajo.mjs'
import { createRequire } from 'node:module'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
const sharp = createRequire(import.meta.url)('sharp'), c = JSON.parse(readFileSync(process.argv[2])), D = TRAB + c.dir + '/', M = TRAB + c.dir + '-m/'
const F = readdirSync(D).filter((f) => /jpg$/.test(f)), t0 = Date.now(), dice = (...x) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...x)
// 1. Pulso de la mano: cuánto se mueve cada fotograma, mirando iconos fijos de la pantalla.
const gris = async (f) => (await sharp(D + f).greyscale().raw().toBuffer({ resolveWithObject: true }))
const G = await Promise.all(F.map(gris)), W = G[0].info.width, R0 = c.ref ?? 0
const parche = (g, x, y, a, b) => { const o = []; for (let j = -b; j <= b; j += 2) for (let i = -a; i <= a; i += 2) { const X = x + i, Y = y + j; o.push(X < 0 || X >= W || Y < 0 ? 0 : g[Y * W + X]) } const m = o.reduce((s, v) => s + v, 0) / o.length; let n = 0; for (let i = 0; i < o.length; i++) { o[i] -= m; n += o[i] ** 2 } n = Math.sqrt(n) || 1; return o.map((v) => v / n) }
const refs = c.anclas.map(([x, y, a, b]) => parche(G[R0].data, x, y, a, b)), T = [], ult = c.anclas.map(() => [0, 0])
for (let k = 0; k < F.length; k++) {
  const P = []; for (const [i, [x, y, a, b]] of c.anclas.entries()) { let m = -2, q = [0, 0]; const busca = (cx, cy, r, s) => { for (let dy = cy - r; dy <= cy + r; dy += s) for (let dx = cx - r; dx <= cx + r; dx += s) { const p = parche(G[k].data, x + dx, y + dy, a, b); let v = 0; for (let j = 0; j < p.length; j++) v += p[j] * refs[i][j]; if (v > m) { m = v; q = [dx, dy] } } }; busca(...ult[i], k ? 12 : 4, 3); busca(...q, 2, 1); ult[i] = m > 0.6 ? q : ult[i]; if (m > 0.6) P.push([x, y, x + q[0], y + q[1], m]) }
  // Parecido: escala, giro y desplazamiento.
  const n = P.length; if (n < 2) { T.push(T.at(-1) || [1, 0, 0, 0]); continue } const mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n, nx = P.reduce((s, p) => s + p[2], 0) / n, ny = P.reduce((s, p) => s + p[3], 0) / n; let A = 0, B = 0, Q = 0; for (const p of P) { const a = p[0] - mx, b = p[1] - my, u = p[2] - nx, v = p[3] - ny; A += a * u + b * v; B += a * v - b * u; Q += a * a + b * b } const a = A / Q, b = B / Q; T.push([a, b, nx - a * mx + b * my, ny - b * mx - a * my])
}
dice('pulso', T.filter((_, i) => i % 30 === 0).map((t) => t.map((x) => +x.toFixed(2)).join('/')).join(' '))
// 2. Siluetas enderezadas, a un tercio.
const E = 3, [bx, by, bw, bh] = c.caja, w = Math.floor(bw / E), h = Math.floor(bh / E), incl = ((c.incl || 0) * Math.PI) / 180
const sil = await Promise.all(F.map(async (f, k) => {
  const { data: d, info } = await sharp(M + f.replace('.jpg', '.png')).raw().toBuffer({ resolveWithObject: true }), o = new Uint8Array(w * h), [a, b, tx, ty] = T[k], ci = Math.cos(incl), si = Math.sin(incl)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const px = (x + 0.5 - w / 2) * E, py = (y + 0.5 - h / 2) * E, X = bx + bw / 2 + px * ci - py * si, Y = by + bh / 2 + px * si + py * ci, u = Math.round(a * X - b * Y + tx), v = Math.round(b * X + a * Y + ty) - c.y0; if (u < 0 || v < 0 || u >= info.width || v >= info.height) continue; if (c.fuera?.some(([x0, y0, x1, y1]) => X > x0 && X < x1 && Y > y0 && Y < y1)) continue; const q = d[(v * info.width + u) * info.channels], arco = c.arco && X > c.arco[0] && Y > c.arco[1] && Math.abs(Math.hypot(X - c.arco[2], Y - c.arco[3]) - c.arco[4]) < c.arco[5]; o[y * w + x] = q > (arco ? c.umbral * 1.8 : c.umbral) ? 2 : q > c.umbral * 0.62 && !arco ? 1 : 0 }
  // Lo dudoso entra si toca lo seguro.
  { const q = []; for (let i = 0; i < w * h; i++) if (o[i] === 2) q.push(i); for (let i = 0; i < q.length; i++) for (const j of [q[i] - 1, q[i] + 1, q[i] - w, q[i] + w]) if (o[j] === 1) { o[j] = 2; q.push(j) } for (let i = 0; i < w * h; i++) o[i] = o[i] === 2 ? 1 : 0 }
  // Solo la pieza grande (y lo que la roce), con agujeros pequeños tapados.
  const id = new Int32Array(w * h), tam = [0]; for (let s = 0; s < w * h; s++) if (o[s] && !id[s]) { const n = tam.length, q = [s]; id[s] = n; for (let i = 0; i < q.length; i++) { const X = q[i] % w; for (const [j, ok] of [[q[i] - 1, X > 0], [q[i] + 1, X < w - 1], [q[i] - w, 1], [q[i] + w, 1], [q[i] - w - 1, X > 0], [q[i] + w + 1, X < w - 1]]) if (ok && o[j] && !id[j]) { id[j] = n; q.push(j) } } tam.push(q.length) } const g = tam.indexOf(Math.max(...tam)); for (let i = 0; i < w * h; i++) o[i] = id[i] && tam[id[i]] > tam[g] * 0.5 ? 1 : 0
  // Agujeros de dentro: solo se dejan los grandes (entre las patas).
  const vi = new Uint8Array(w * h); for (let s = 0; s < w * h; s++) if (!o[s] && !vi[s]) { const q = [s]; vi[s] = 1; let borde = false; for (let i = 0; i < q.length; i++) { const X = q[i] % w, Y = (q[i] / w) | 0; if (!X || !Y || X === w - 1 || Y === h - 1) borde = true; for (const [j, ok] of [[q[i] - 1, X > 0], [q[i] + 1, X < w - 1], [q[i] - w, Y > 0], [q[i] + w, Y < h - 1]]) if (ok && !o[j] && !vi[j]) { vi[j] = 1; q.push(j) } } if (!borde && q.length < tam[g] * (c.hueco || 0.012)) for (const i of q) o[i] = 1 }
  return o
}))
const area = sil.map((o) => o.reduce((s, x) => s + x, 0)); dice('áreas', area.filter((_, i) => i % 15 === 0).join(' '))
// 3. Dónde vuelve a verse igual que al principio: da la vuelta completa.
const igual = (a, b) => { let i = 0, u = 0; for (let k = 0; k < a.length; k++) { i += a[k] & b[k]; u += a[k] | b[k] } return i / u }
dice('parecido al ref', sil.map((o, k) => k + ':' + igual(o, sil[R0]).toFixed(2)).filter((_, i) => i % 3 === 0).join(' '))
await sharp({ create: { width: w * 10, height: h * 2, channels: 3, background: '#000' } }).composite(Array.from({ length: 20 }, (_, i) => ({ input: Buffer.from(sil[Math.floor((i * F.length) / 20)].map((x) => x * 255)), raw: { width: w, height: h, channels: 1 }, left: (i % 10) * w, top: ((i / 10) | 0) * h }))).png().toFile(TRAB + c.dir + '-s.png')
writeFileSync(TRAB + c.dir + '-sil.bin', Buffer.concat(sil.map((o) => Buffer.from(o)))); writeFileSync(TRAB + c.dir + '-sil.json', JSON.stringify({ w, h, n: F.length, T, F, E, caja: c.caja, incl: c.incl || 0 }))
