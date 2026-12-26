// Redibuja un dibujo de píxeles con trazos curvos y limpios: cada zona de color se agranda por separado y sus bordes se alisan. Mismos colores y mismas formas, sin escalones ni borrones.
import { doble } from './volumen.mjs'
const lejos = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])
// Las tramas de ajedrez (sombras hechas a puntos) pasan a ser su color medio: ampliadas serían manchas.
function sinTramas({ d, w, h }) {
  const o = Buffer.from(d), P = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : d.subarray((y * w + x) * 4, (y * w + x) * 4 + 4)), son = (l, c) => l.filter((q) => q && q[3] > 128 && lejos(q, c) < 12).length
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = P(x, y); if (a[3] < 128) continue; const cruz = [P(x, y - 1), P(x + 1, y), P(x, y + 1), P(x - 1, y)], esq = [P(x - 1, y - 1), P(x + 1, y - 1), P(x - 1, y + 1), P(x + 1, y + 1)], b = cruz.find((q) => q && q[3] > 128 && lejos(q, a) > 12 && son(cruz, q) >= 3)
    if (b && lejos(a, b) < 170 && son(esq, a) >= 3) for (let k = 0; k < 3; k++) o[(y * w + x) * 4 + k] = (a[k] + b[k]) >> 1
  }
  return { d: o, w, h }
}
// Difumina una capa con radio «s» (en casillas de la propia capa).
function difumina(m, w, h, s) {
  const r = Math.ceil(s * 2.6), n = Array.from({ length: r + 1 }, (_, i) => Math.exp((-i * i) / (2 * s * s))), t = n[0] + 2 * n.slice(1).reduce((a, b) => a + b, 0), a = new Float32Array(w * h), o = new Float32Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = m[y * w + x]; if (v) for (let k = -r; k <= r; k++) { const X = x + k; if (X >= 0 && X < w) a[y * w + X] += (v * n[Math.abs(k)]) / t } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = a[y * w + x]; if (v) for (let k = -r; k <= r; k++) { const Y = y + k; if (Y >= 0 && Y < h) o[Y * w + x] += (v * n[Math.abs(k)]) / t } }
  return o
}
// Las líneas de un píxel de grueso: cada píxel se une a sus vecinos del mismo color y el camino se suaviza. Devuelve tramos [x1, y1, x2, y2, píxel 1, píxel 2].
function lineas(vale, w, h, todas) {
  const es = (x, y) => x >= 0 && y >= 0 && x < w && y < h && vale(y * w + x), bloque = (x, y) => es(x, y) && es(x + 1, y) && es(x, y + 1) && es(x + 1, y + 1), fina = (x, y) => es(x, y) && (todas || (!bloque(x, y) && !bloque(x - 1, y) && !bloque(x, y - 1) && !bloque(x - 1, y - 1)))
  const P = new Map(), V = new Map(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (es(x, y)) P.set(y * w + x, [x + 0.5, y + 0.5])
  for (const k of P.keys()) { const x = k % w, y = (k / w) | 0, l = []; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (es(x + a, y + b)) l.push(k + a + b * w); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if (es(x + a, y + b) && !es(x + a, y) && !es(x, y + b)) l.push(k + a + b * w); V.set(k, l) }
  for (let v = 0; v < 2; v++) { const o = new Map(P); for (const [k, p] of o) { const l = V.get(k); if (l.length === 2 && fina(k % w, (k / w) | 0)) { const [a, b] = l.map((q) => o.get(q)); P.set(k, [p[0] * 0.5 + (a[0] + b[0]) * 0.25, p[1] * 0.5 + (a[1] + b[1]) * 0.25]) } } }
  const s = []; for (const [k, p] of P) { const x = k % w, y = (k / w) | 0; if (!fina(x, y)) continue; for (const q of V.get(k)) if (q > k || !fina(q % w, (q / w) | 0)) s.push([...p, ...P.get(q), k, q]) } return s
}
// g: { d, w, h } en RGBA. Devuelve el dibujo a «por» veces su tamaño.
export function redibuja(g, por = 8, suave = 0.5) {
  g = sinTramas(g); const M = 2, e0 = { d: Buffer.alloc((g.w + 2 * M) * (g.h + 2 * M) * 4), w: g.w + 2 * M, h: g.h + 2 * M }; for (let y = 0; y < g.h; y++) g.d.copy(e0.d, ((y + M) * e0.w + M) * 4, y * g.w * 4, (y + 1) * g.w * 4)
  // Paleta: colores casi iguales cuentan como uno.
  const pal = [], cuenta = new Map(); for (let i = 0; i < e0.w * e0.h; i++) if (e0.d[i * 4 + 3] > 128) { const k = e0.d.readUIntBE(i * 4, 3); cuenta.set(k, (cuenta.get(k) || 0) + 1) }
  for (const [k] of [...cuenta].sort((a, b) => b[1] - a[1])) { const c = [k >> 16, (k >> 8) & 255, k & 255]; if (!pal.some((p) => lejos(p, c) < 14)) pal.push(c) }
  const NADA = pal.length, cual = (d, i) => { if (d[i + 3] < 128) return NADA; let m = 0, v = 1e9; pal.forEach((p, n) => { const l = Math.abs(p[0] - d[i]) + Math.abs(p[1] - d[i + 1]) + Math.abs(p[2] - d[i + 2]); if (l < v) { v = l; m = n } }); return m }
  const et0 = new Uint8Array(e0.w * e0.h).map((_, i) => cual(e0.d, i * 4)); et0.forEach((n, i) => { const p = pal[n]; if (p) { e0.d[i * 4] = p[0]; e0.d[i * 4 + 1] = p[1]; e0.d[i * 4 + 2] = p[2]; e0.d[i * 4 + 3] = 255 } else e0.d.fill(0, i * 4, i * 4 + 4) })
  const x4 = doble(doble(e0)), W = x4.w, H = x4.h, et = new Uint8Array(W * H).map((_, i) => cual(x4.d, i * 4)), usa = [...new Set(et)], capa = (s) => usa.map((n) => difumina(et.map((x) => (x === n ? 1 : 0)), W, H, s * 4)), capas = capa(suave), anchas = capa(0.85)
  // Qué zona manda en cada punto, con más detalle del que se guarda: así los bordes salen lisos.
  const F = 3, w = g.w * por, h = g.h * por, wF = w * F, hF = h * F, paso = 4 / (por * F), quien = new Uint8Array(wF * hF), S = new Float32Array(4), pon = (x, y) => { const X = M * 4 + (x + 0.5) * paso - 0.5, Y = M * 4 + (y + 0.5) * paso - 0.5, x0 = X | 0, y0 = Y | 0, a = X - x0, b = Y - y0; S[0] = (1 - a) * (1 - b); S[1] = a * (1 - b); S[2] = (1 - a) * b; S[3] = a * b; return y0 * W + x0 }, lee = (c, q) => c[q] * S[0] + c[q + 1] * S[1] + c[q + W] * S[2] + c[q + W + 1] * S[3]
  for (let y = 0; y < hF; y++) for (let x = 0; x < wF; x++) { const q = pon(x, y); let m = -1, k = 0; for (let n = 0; n < capas.length; n++) { const z = lee(capas[n], q); if (z > m) { m = z; k = n } } quien[y * wF + x] = k }
  // Encima, un trazo seguido por toda la silueta y luego las líneas finas: primero las claras y al final las oscuras.
  const E = por * F, G = 0.46, luz = (p) => p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11
  const num = (n) => usa.indexOf(n), traza = (s, r, de) => { const [x1, y1, x2, y2] = s.slice(0, 4).map((v) => (v - M) * E), dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1; for (let y = Math.max(0, Math.floor(Math.min(y1, y2) - r)); y <= Math.min(hF - 1, Math.max(y1, y2) + r); y++) for (let x = Math.max(0, Math.floor(Math.min(x1, x2) - r)); x <= Math.min(wF - 1, Math.max(x1, x2) + r); x++) { const v = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)); if ((x - x1 - v * dx) ** 2 + (y - y1 - v * dy) ** 2 < r * r) quien[y * wF + x] = de(v) } }
  const orilla = (i) => et0[i] !== NADA && [1, -1, e0.w, -e0.w].some((d) => et0[i + d] === NADA); for (const s of lineas(orilla, e0.w, e0.h, true)) { const a = num(et0[s[4]]), b = num(et0[s[5]]); traza(s, G * E, (v) => (v < 0.5 ? a : b)) }
  for (const k of usa.map((_, k) => k).filter((k) => usa[k] !== NADA).sort((a, b) => luz(pal[usa[b]]) - luz(pal[usa[a]]))) {
    const oscura = luz(pal[usa[k]]) < 90, r = (oscura ? G : 0.36) * E
    for (const s of lineas((i) => et0[i] === usa[k], e0.w, e0.h)) traza(s, r, () => k)
  }
  // Los tonos de un mismo color (luz y sombra de la piel o de la tela) se funden; entre colores distintos el corte sigue limpio.
  const funde = usa.map((a) => usa.map((b) => (a === NADA || b === NADA ? 0 : a === b ? 1 : Math.max(0, 1 - lejos(pal[a], pal[b]) / 150) * (luz(pal[a]) < 40 || luz(pal[b]) < 40 ? 0 : 1))))
  const o = Buffer.alloc(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = new Map(); for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const k = quien[(y * F + j) * wF + x * F + i]; if (usa[k] !== NADA) n.set(k, (n.get(k) || 0) + 1) }
    if (!n.size) continue; const q = pon(x * F + 1, y * F + 1), v = anchas.map((c) => lee(c, q)); let r = 0, g2 = 0, b = 0, a = 0
    for (const [k, c] of n) { let s = 0, R = 0, V = 0, B = 0; v.forEach((z, m) => { const f = z * funde[k][m] + (m === k ? 0.12 : 0); if (f) { const p = pal[usa[m]]; s += f; R += p[0] * f; V += p[1] * f; B += p[2] * f } }); r += (R / s) * c; g2 += (V / s) * c; b += (B / s) * c; a += c }
    const i = (y * w + x) * 4; o[i] = r / a; o[i + 1] = g2 / a; o[i + 2] = b / a; o[i + 3] = (a * 255) / (F * F)
  }
  return { d: o, w, h }
}
