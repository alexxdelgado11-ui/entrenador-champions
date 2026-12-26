// La espalda de una figura sale de un gif pequeño: desteñido, punteado y con un reborde blanco y negro. Aquí se limpia y se le devuelve el color del dibujo de frente del mismo Pokémon. La forma no se toca.
import { doble } from './volumen.mjs'
import sharp from 'sharp'
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => Math.max(0, Math.min(255, 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)))
// OKLab: las distancias se parecen a lo que ve el ojo.
const aLab = (r, g, b) => { r = lin(r); g = lin(g); b = lin(b); const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s] }
const aRgb = ([L, a, b]) => { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3; return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)] }
const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2, crudo = async (b) => { const { data: d, info: { width: w, height: h } } = await sharp(b, { page: 0 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { d, w, h } }
const corte = (l, q) => l[Math.min(l.length - 1, (l.length * q) | 0)], orden = (l) => l.sort((x, y) => x - y)
// Colores principales de un dibujo. Empieza por los más distintos entre sí, sin azar: siempre sale lo mismo.
function paleta(P, k) {
  const media = [0, 1, 2].map((c) => P.reduce((s, p) => s + p[c], 0) / P.length); let C = [P.reduce((m, p) => (d2(p, media) < d2(m, media) ? p : m))]
  while (C.length < k) { let mejor = null, lejos = -1; for (const p of P) { const x = Math.min(...C.map((c) => d2(p, c))); if (x > lejos) { lejos = x; mejor = p } } if (lejos < 0.0016) break; C.push(mejor) }
  for (let v = 0; v < 12; v++) { const s = C.map(() => [0, 0, 0, 0]); for (const p of P) { let j = 0; for (let i = 1; i < C.length; i++) if (d2(p, C[i]) < d2(p, C[j])) j = i; for (let c = 0; c < 3; c++) s[j][c] += p[c]; s[j][3]++ } C = s.map((x, i) => (x[3] ? [x[0] / x[3], x[1] / x[3], x[2] / x[3]] : C[i])); if (v === 11) return C.filter((_, i) => s[i][3] > P.length * 0.008) }
}
export async function limpia(gif, frente) {
  const { d, w, h } = await crudo(gif), E = 4, N = w * h, dentro = new Uint8Array(N), lejos = new Uint8Array(N), en = (x, y) => x >= 0 && y >= 0 && x < w && y < h, V8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
  for (let i = 0; i < N; i++) dentro[i] = d[i * 4 + 3] > 127 ? 1 : 0
  // Distancia al borde, hasta 4 píxeles.
  for (let v = 1; v < 5; v++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (dentro[i] && lejos[i] === v - 1 && V8.slice(0, 4).every(([a, b]) => en(x + a, y + b) && dentro[i + a + b * w] && lejos[i + a + b * w] >= v - 1)) lejos[i] = v }
  let C = Array.from({ length: N }, (_, i) => (dentro[i] ? aLab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) : null))
  // Reborde: el píxel de fuera se tira; los dos siguientes, solo si son mucho más claros u oscuros que lo que tienen dentro.
  const O = C.slice(); for (let i = 0; i < N; i++) { if (!dentro[i]) continue; if (!lejos[i]) { C[i] = null; continue } if (lejos[i] > 2) continue; const x = i % w, y = (i / w) | 0; let s = [0, 0, 0], n = 0; for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) { const j = i + a + b * w; if (en(x + a, y + b) && dentro[j] && lejos[j] > lejos[i] && lejos[j] > 1) { n++; for (let c = 0; c < 3; c++) s[c] += O[j][c] } } if (n > 3 && Math.abs(s[0] / n - O[i][0]) > 0.13) C[i] = null }
  // El color de dentro se extiende hacia fuera; lo muy fino, que no tiene dentro, conserva el suyo.
  const llena = () => { for (let v = 0; v < 9; v++) { const A = C.slice(); let falta = 0; for (let i = 0; i < N; i++) { if (A[i]) continue; const x = i % w, y = (i / w) | 0, s = [0, 0, 0]; let n = 0; for (const [a, b] of V8) { const p = en(x + a, y + b) && A[i + a + b * w]; if (p) { n++; for (let c = 0; c < 3; c++) s[c] += p[c] } } if (n) C[i] = s.map((q) => q / n); else falta++ } if (!falta) break } }
  llena(); for (let i = 0; i < N; i++) if (!C[i]) C[i] = O[i] || [0.5, 0, 0]
  // Rayas de un píxel y punteado: mediana de los vecinos y luego media de los parecidos.
  // En los dibujos grandes los detalles (plumas, pliegues) ya son de un píxel: solo se quitan los brillos sueltos.
  const fino = Math.max(w, h) > 125
  { const A = C.slice(); for (let i = 0; i < N; i++) { if (!dentro[i]) continue; const x = i % w, y = (i / w) | 0, l = [A[i]]; for (const [a, b] of V8) if (en(x + a, y + b) && dentro[i + a + b * w]) l.push(A[i + a + b * w]); let m = l[0], t = Infinity; for (const p of l) { const s = l.reduce((q, r) => q + Math.sqrt(d2(p, r)), 0); if (s < t) { t = s; m = p } } if (!fino || A[i][0] > m[0] + 0.05) C[i] = m } }
  for (let v = 0; v < (fino ? 1 : 2); v++) { const A = C.slice(); for (let i = 0; i < N; i++) { const x = i % w, y = (i / w) | 0, s = [0, 0, 0]; let p = 0; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) { if (!en(x + a, y + b)) continue; const q = A[i + a + b * w], k = Math.exp(-(a * a + b * b) / 4 - d2(q, A[i]) / (fino ? 0.003 : 0.006)); p += k; for (let c = 0; c < 3; c++) s[c] += q[c] * k } C[i] = s.map((q) => q / p) } }
  // Color: primero la misma luz y viveza que el frente; después, cada zona se acerca al color del frente que más se le parece.
  const f = await crudo(await sharp(frente).trim({ threshold: 8 }).resize(160, 160, { fit: 'inside' }).toBuffer()), Fr = []; for (let i = 0; i < f.w * f.h; i++) if (f.d[i * 4 + 3] > 220) Fr.push(aLab(f.d[i * 4], f.d[i * 4 + 1], f.d[i * 4 + 2]))
  const mio = C.filter((_, i) => dentro[i]), QS = [0.04, 0.2, 0.4, 0.6, 0.8, 0.96], La = orden(mio.map((p) => p[0])), Lb = orden(Fr.map((p) => p[0])), de = QS.map((q) => corte(La, q)), a = QS.map((q) => corte(Lb, q)), vivo = (l) => corte(orden(l.map((p) => Math.hypot(p[1], p[2]))), 0.85), cr = Math.max(1, Math.min(2.6, vivo(Fr) / Math.max(0.012, vivo(mio))))
  const luz = (L) => { let i = 0; while (i < 4 && L > de[i + 1]) i++; const t = Math.max(-0.6, Math.min(1.6, (L - de[i]) / Math.max(0.02, de[i + 1] - de[i]))); return L + Math.min((a[i] + (a[i + 1] - a[i]) * t - L) * 0.7, 0.3 * Math.max(0, Math.min(1, (L - 0.3) / 0.4))) } // lo negro sigue negro
  const sube = (p) => [luz(p[0]), p[1] * cr, p[2] * cr], Pf = paleta(Fr, 10), Pm = paleta(mio.map(sube), 10)
  const va = Pm.map((p) => { let m = Pf[0], t = Infinity; for (const q of Pf) { const x = (p[0] - q[0]) ** 2 * 0.55 + (p[1] - q[1]) ** 2 * 2.2 + (p[2] - q[2]) ** 2 * 2.2; if (x < t) { t = x; m = q } } const k = 0.85 * Math.exp(-t / 0.05); return p.map((x, c) => (m[c] - x) * k) })
  const rgba = Buffer.alloc(N * 4); C.forEach((p, i) => { const q = sube(p), s = [0, 0, 0]; let t = 0; Pm.forEach((c, j) => { const k = Math.exp(-d2(q, c) / 0.004) + 1e-9; t += k; for (let e = 0; e < 3; e++) s[e] += va[j][e] * k }); const o = aRgb(q.map((x, e) => x + s[e] / t)); for (let e = 0; e < 3; e++) rgba[i * 4 + e] = o[e]; rgba[i * 4 + 3] = 255 })
  const m = doble(doble({ d: rgba, w, h })), color = await sharp(m.d, { raw: { width: w * E, height: h * E, channels: 4 } }).removeAlpha().blur(fino ? 1.3 : 2).sharpen({ sigma: 1.4 }).raw().toBuffer()
  const borde = await sharp(Buffer.from(dentro.map((x) => x * 255)), { raw: { width: w, height: h, channels: 1 } }).resize(w * E, h * E, { kernel: 'cubic' }).blur(3.2).linear(5, -430).toColourspace('b-w').raw().toBuffer()
  return sharp(color, { raw: { width: w * E, height: h * E, channels: 3 } }).joinChannel(borde, { raw: { width: w * E, height: h * E, channels: 1 } }).png().toBuffer()
}
