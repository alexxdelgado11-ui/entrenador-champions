// node 3-angulos.mjs conf.json   Ángulo de cada fotograma y cámara, buscando que la forma tallada explique todas las siluetas.
import { TRAB } from './trabajo.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
const S = TRAB, c = JSON.parse(readFileSync(process.argv[2])), J = JSON.parse(readFileSync(S + c.dir + '-sil.json')), B = readFileSync(S + c.dir + '-sil.bin'), { w, h } = J, t0 = Date.now(), dice = (...x) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...x)
const [a0, a1] = c.vuelta, paso = c.paso || 2, I = []; for (let k = a0; k < a1; k += paso) if (!(c.salta && k > c.salta[0] && k < c.salta[1])) I.push(k)
const sil = I.map((k) => B.subarray(k * w * h, (k + 1) * w * h)), n = I.length
let cx = 0; { const m = sil.map((o) => { let s = 0, t = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (o[y * w + x]) { s += x; t++ } return s / t }); cx = m.reduce((a, b) => a + b, 0) / n }
let bajo = 0, arriba = h; for (const o of sil) for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) s += o[y * w + x]; if (s > 2) { bajo = Math.max(bajo, y); arriba = Math.min(arriba, y) } }
let R = 0; for (const o of sil) for (let x = 0; x < w; x++) { let s = 0; for (let y = 0; y < h; y++) s += o[y * w + x]; if (s > 3) R = Math.max(R, Math.abs(x - cx)) } R = Math.min(R * 1.05, 130)
dice('eje', cx.toFixed(1), 'alto', arriba, bajo, 'radio', R.toFixed(1), 'fotogramas', n)
const signo = c.signo || 1, th = I.map((_, i) => (signo * i * 2 * Math.PI) / n), dx = I.map(() => 0), dy = I.map(() => 0), cam = { p: ((c.pitch ?? 8) * Math.PI) / 180, d: c.lejos || 900 }
const V = c.voxel || 3, nx = Math.ceil((2 * R) / V), ny = Math.ceil((bajo - arriba + 20) / V), Y0 = bajo + 10 // Y hacia arriba desde el suelo
const W = Math.ceil(w / V), Hh = Math.ceil(h / V), G = sil.map((o) => { const g = new Uint8Array(W * Hh); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { let s = 0, t = 0; for (let b = 0; b < V; b++) for (let a = 0; a < V; a++) { const X = x * V + a, Y = y * V + b; if (X < w && Y < h) { t++; s += o[Y * w + X] } } g[y * W + x] = s * 2 > t ? 1 : 0 } return g })
const area = G.map((g) => g.reduce((a, b) => a + b, 0)), miss = new Uint8Array(nx * ny * nx), fuera = G.map(() => new Uint8Array(nx * ny * nx))
const ejes = (i, t = th[i], cm = cam) => { const s = Math.sin(t), q = Math.cos(t), sp = Math.sin(cm.p), cp = Math.cos(cm.p); return (X, Y, Z) => { const x = X * q + Z * s, z = -X * s + Z * q, y = Y * cp - z * sp, f = cm.d / (cm.d - (z * cp + Y * sp)); return [cx + x * f, Y0 - y * f] } }
function talla(tol) {
  miss.fill(0); for (let i = 0; i < n; i++) { const P = ejes(i), g = G[i], o = fuera[i]; let k = 0; for (let b = 0; b < ny; b++) for (let c2 = 0; c2 < nx; c2++) for (let a = 0; a < nx; a++, k++) { const [u, v] = P(-R + (a + 0.5) * V, (b + 0.5) * V, -R + (c2 + 0.5) * V), x = Math.floor((u + dx[i]) / V), y = Math.floor((v + dy[i]) / V), m = x < 0 || y < 0 || x >= W || y >= Hh ? 1 : 1 - g[y * W + x]; o[k] = m; miss[k] += m } }
}
const im = new Uint8Array(W * Hh)
function encaja(i, L, t, ex, ey, cm = cam) { const P = ejes(i, t, cm), g = G[i]; im.fill(0); let den = 0, tot = 0; for (let k = 0; k < L.length; k += 3) { const [u, v] = P(L[k], L[k + 1], L[k + 2]), x = Math.floor((u + ex) / V), y = Math.floor((v + ey) / V); if (x < 0 || y < 0 || x >= W - 1 || y >= Hh - 1) continue; const q = y * W + x; if (!im[q]) { im[q] = 1; tot++; den += g[q] } } return den / (tot + area[i] - den) }
const lista = (i, tol) => { const L = []; let k = 0; for (let b = 0; b < ny; b++) for (let c2 = 0; c2 < nx; c2++) for (let a = 0; a < nx; a++, k++) if (miss[k] - (i < 0 ? 0 : fuera[i][k]) <= tol) L.push(-R + (a + 0.5) * V, (b + 0.5) * V, -R + (c2 + 0.5) * V); return L }
let nota = 0
for (let v = 0; v < (c.vueltas || 14); v++) {
  const tol = Math.max(1, Math.round(n * (v < 5 ? 0.12 : v < 9 ? 0.07 : 0.04))); talla(); nota = 0
  if (v % 3 === 2) { const L = lista(-1, tol); let mej = [-1]; for (const p of [-3, -1.5, 0, 1.5, 3]) for (const d of [0.75, 1, 1.33]) { const cm = { p: cam.p + (p * Math.PI) / 180, d: cam.d * d }; let s = 0; for (let i = 0; i < n; i += 2) s += encaja(i, L, th[i], dx[i], dy[i], cm); if (s > mej[0]) mej = [s, cm] } Object.assign(cam, mej[1]); talla() }
  for (let i = 0; i < n; i++) { const L = lista(i, tol); let m = encaja(i, L, th[i], dx[i], dy[i]); const r = v < 4 ? 0.12 : v < 8 ? 0.05 : 0.025; for (const f of [1, 0.4]) { let mt = th[i]; for (const e of [-3, -2, -1, 1, 2, 3]) { const t = th[i] + e * r * f, q = encaja(i, L, t, dx[i], dy[i]); if (q > m) { m = q; mt = t } } th[i] = mt; let md = [dx[i], dy[i]]; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const q = encaja(i, L, th[i], dx[i] + a * 3 * f, dy[i] + b * 3 * f); if (q > m) { m = q; md = [dx[i] + a * 3 * f, dy[i] + b * 3 * f] } } ;[dx[i], dy[i]] = md } nota += m }
  // El giro avanza siempre y sin saltos; el eje no se escapa.
  const s = th.slice(); for (let i = 1; i < n - 1; i++) th[i] = v < 9 ? s[i] * 0.6 + (s[i - 1] + s[i + 1]) * 0.2 : s[i] * 0.85 + (s[i - 1] + s[i + 1]) * 0.075; const m0 = dx.reduce((a, b) => a + b, 0) / n; for (let i = 0; i < n; i++) dx[i] -= m0 * 0; dice('pasada', v, 'encaje', (nota / n).toFixed(3), 'cámara', ((cam.p * 180) / Math.PI).toFixed(1) + '°', cam.d.toFixed(0), 'vuelta', (((th[n - 1] - th[0]) * 180) / Math.PI).toFixed(0) + '°')
}
writeFileSync(S + c.dir + '-giro.json', JSON.stringify({ I, th, dx, dy, cam, cx, Y0, R, alto: bajo - arriba + 20, w, h })); dice('ángulos', th.map((t) => ((t * 180) / Math.PI).toFixed(0)).join(' '))
