// Campo «Campo Libre»: al aire libre y con cámara tranquila detrás de los tuyos, como en los juegos de 3DS. Vale para móvil y para ordenador. Aquí no hay nada del coliseo.
// Todo se pinta por código al abrir: no se descarga ninguna imagen. Cada sitio de LUGARES es la misma escena con otros colores, otro fondo y otra vegetación.
import { ambiente } from './ambiente.js'
import { CONTACTO } from './ataques.js'
import { entrenadores } from './entrenadores.js'
import { Mundo, al, lim } from './escena3d.js'
export const LUGARES = { playa: 'Costa de coral', cueva: 'Gruta de cristal', agua: 'Lago subterráneo', bosque: 'Claro del bosque', pradera: 'Pradera', canon: 'Cañón', otono: 'Bosque de otoño', nieve: 'Monte nevado', liga: 'Sala de la Liga' }

// Sitio de cada uno: en pantallas altas, de frente; en las anchas, en diagonal, los tuyos a la izquierda y los rivales a la derecha.
const ALTO = { puestos: { p0: [-1.42, 2.1, Math.PI - 0.2], p1: [1.42, 2.55, Math.PI + 0.18], r0: [-1.75, -4.3, 0.14], r1: [1.75, -4.95, -0.2] } /* cada rival asoma por el hueco entre los tuyos */, bases: [[0.05, 2.3, 3.25, 1.85], [0.5, -4.55, 3.95, 2.05]], entrena: { p: [0, 5.5], r: [0, -9.2], huecos: { p: [-0.7, 0.7, [5.2, 5.6]], r: [-1.4, 1.4, [-9, -9.4]] } } }
const ANCHO = { puestos: { p0: [-3.4, 1.7, Math.PI - 0.5], p1: [-1.05, 3, Math.PI - 0.42], r0: [1.1, -4.1, -0.38], r1: [4.2, -3.1, -0.5] } /* en diagonal y con aire: ninguno tapa al que tiene detrás */, bases: [[-2.45, 2.4, 3.55, 2.1], [2.65, -3.6, 3.75, 2.15]], entrena: { p: [-5, 4.6], r: [3.4, -8.2], huecos: { p: [-6.6, -3.6, [4.2, 4.8]], r: [1, 6.4, [-7.9, -8.6]] } } }

// hojas y tronco: de lo más oscuro a lo más claro. cielo: de arriba abajo. suelo: base, sombra, luz y brizna. aro: el de la hierba alta de las bases.
const VERDE = ['#093355', '#075450', '#05845d', '#36ac56', '#96da4d', '#daff81'], MADERA = ['#3b2416', '#5a3820', '#7c5230', '#a07646']
const GRUTA = {
  gruta: true, cielo: ['#03091e', '#0d1341', '#183a60', '#4389b2'], nubes: 0,
  niebla: '#4374a5', cae: ['mota', '#89faff', 42], sol: ['#dbfaff', 2.45], techo: ['#cadbff', '#667dfb', 1.65],
}
const SITIO = {
  agua: { ...GRUTA, agua: true, suelo: ['#0f74a2', '#0b3468', '#22b8ce', '#abffff'], techo: ['#b2edff', '#41abdd', 1.8] },
  cueva: { ...GRUTA, suelo: ['#515375', '#313453', '#686da0', '#889ccd'], base: ['#303253', '#666ca2', '#9cbae0'] },
  playa: { costa: true, cielo: ['#085bd1', '#189bfa', '#73dcff', '#fffad6'], nube: '#ffffff', nubes: 11,
    suelo: ['#eac182', '#ca9059', '#ffdf9a', '#fff1c9'], base: ['#b37849', '#f4c884', '#fff0b7'],
    niebla: '#89dfef', cae: ['mota', '#fffacd', 24], sol: ['#fff0cc', 2.65], techo: ['#caf1ff', '#ffbc87', 1.55] },
  bosque: { cielo: ['#0a49bd', '#1f7fe6', '#6cbcf7', '#d2f0ff'], nube: '#ffffff', nubes: 8, hojas: VERDE, suelo: ['#18a670', '#076a62', '#64cb67', '#a8eb79'], aro: ['#0b5a22', '#1c8a33', '#48c44a'], base: ['#3c8251', '#e4bf77', '#ffeba6'], niebla: '#9fdcb4', arboles: 26, arbustos: 26, flores: ['#ffffff', '#ffe04f', '#ff8fc0'], cae: ['hoja', '#8fe35a', 16], sol: ['#fff2d0', 2.9], techo: ['#d8f0ff', '#76adb7', 1.65] },
  pradera: { cielo: ['#0b55cf', '#2f93f0', '#86cdfb', '#e4f7ff'], nube: '#ffffff', nubes: 12, hojas: VERDE, suelo: ['#43c446', '#27a038', '#74e05a', '#a0f274'], aro: ['#0e6326', '#249a39', '#5ad352'], base: ['#1a8a35', '#4cd654', '#b2f878'], niebla: '#b9e8c8', arboles: 8, arbustos: 12, valla: true, colinas: true, flores: ['#ffffff', '#ffd83a', '#ff9ac6', '#b79aff'], cae: ['mota', '#fff6c0', 22], sol: ['#fff4d8', 3], techo: ['#dff3ff', '#7fcf60', 1.8] },
  canon: { cielo: ['#0f58cc', '#3a97ee', '#93d0f8', '#ffeccb'], nube: '#fffaf0', nubes: 7, hojas: ['#0f4d1c', '#1b6f29', '#2b9438', '#49b648', '#83d45c', '#bdec7c'], suelo: ['#d9924e', '#b8703a', '#efb673', '#f7cd93'], aro: ['#0e5a20', '#1f8c33', '#4fc34a'], base: ['#17803a', '#41c74c', '#a4ef6c'], niebla: '#eec393', arboles: 5, arbustos: 5, rocas: 14, roca: ['#6d3a20', '#93532d', '#bc7541', '#dc9a5c', '#f3c587'], cae: ['mota', '#ffdca0', 20], sol: ['#ffe9c4', 3], techo: ['#fff0dc', '#c98a52', 1.7] },
  otono: { cielo: ['#1a5fc4', '#4a9be6', '#9dd2f4', '#fff0cf'], nube: '#ffffff', nubes: 9, hojas: ['#5a2608', '#8c400c', '#bf6512', '#e08f1f', '#f5bb3c', '#ffe27a'], hojas2: ['#4a3a08', '#77600f', '#a58a1a', '#cbb02c', '#e8d350', '#fbf08c'], suelo: ['#d6c545', '#b09a30', '#ecdf68', '#fbf38e'], aro: ['#6d6512', '#a39a24', '#d8ce48'], base: ['#a08f22', '#e0d24c', '#fff79a'], niebla: '#ecdca0', arboles: 26, arbustos: 22, flores: ['#e8792a', '#c7461f', '#ffd24a'], cae: ['hoja', '#ee8a24', 30], sol: ['#ffe6b4', 2.9], techo: ['#fff2d8', '#b89a40', 1.7] },
  nieve: { cielo: ['#5e7fae', '#8fb2d6', '#c3dcee', '#f2f9ff'], nube: '#f4f9ff', nubes: 14, hojas: ['#0f3b36', '#1a544a', '#2a7060', '#4a937c', '#cfe6ee', '#ffffff'], suelo: ['#e9f3fb', '#c4d9ec', '#ffffff', '#ffffff'], hielo: true, niebla: '#dcebf6', arboles: 26, arbustos: 8, pinos: true, rocas: 5, roca: ['#4a5a70', '#66788f', '#8a9db2', '#c6d6e4', '#ffffff'], cae: ['copo', '#ffffff', 60], sol: ['#fff7ec', 2.2], techo: ['#e6f2ff', '#b8cce0', 1.6] },
  liga: { cielo: ['#07040f', '#120a26', '#241242', '#3a1f68'], nubes: 0, sala: true, suelo: ['#575270', '#403a5a', '#76708f', '#9a94b4'], niebla: '#1a0f33', arboles: 0, arbustos: 0, cae: ['mota', '#9fb8ff', 26], sol: ['#efe8ff', 2.5], techo: ['#c4b8ff', '#4a3a80', 1.35] },
}
const TAU = Math.PI * 2

export function crear(op) {
  const nombre = SITIO[op.escenario] ? op.escenario : 'bosque', D = SITIO[nombre], sala = !!D.sala, P = op.ancho ? ANCHO : ALTO
  const m = new Mundo({ ...op, puestos: P.puestos, oscuro: sala || D.gruta }), { T, escena, q } = m, fino = m.calidad !== 'baja', L = (c, o) => new T.MeshLambertMaterial({ color: c, ...o })
  if (D.agua) m.polvo = 'Agua'
  const nuevo = D.gruta || D.costa
  m.topePx = op.ancho ? 3e6 : 1.5e6
  m.topeAncho = op.ancho ? 3.6 : 3; m.crece = op.ancho ? 1.28 : 1.08 /* en vertical, uno largo delante taparía al rival de su columna */; m.topeCerca = op.ancho ? 3.2 : 2.4; m.alzaCara = op.ancho ? 0.12 : 0.24 /* la cámara está alta: los rivales levantan la cara hacia ella */ // en vertical, uno con las alas abiertas se saldría de la pantalla
  m.pinta.setClearColor(D.cielo[3]); escena.fog = new T.Fog(D.niebla, sala ? 18 : 12, sala ? 70 : 56)
  m.sol.color.set(D.sol[0]); m.sol.intensity = D.sol[1]; m.sol.position.set(-6, 11, 5); m.cielo.color.set(D.techo[0]); m.cielo.groundColor.set(D.techo[1]); m.cielo.intensity = D.techo[2]
  if (sala || D.gruta) { const l = new T.DirectionalLight(D.gruta ? '#54dfff' : '#8a6bff', 1.1); l.position.set(7, 4, -8); escena.add(l) }
  // En vertical el campo es pequeño: se dibuja a más resolución que en grande por el mismo coste.
  if (!fino && op.ancho) m.q = { ...q, px: 1 } // en grande y en baja, sin pasarse
  const fijo = (sem) => () => ((sem = (sem * 16807) % 2147483647) - 1) / 2147483646, az = fijo(77 + nombre.length * 131), en = (a, b) => a + az() * (b - a), de = (l) => l[Math.floor(az() * l.length) % l.length] // el paisaje es siempre el mismo

  // ---- Pinceles ----
  const papel = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
  const mancha = (g, x, y, r, c, a = 'ff') => { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, c + a); d.addColorStop(1, c + '00'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2) }
  // Una mata de hojas: ramilletes de lo oscuro a lo claro, con la luz arriba a la izquierda. «claro» sube o baja toda la mata.
  function fronda(g, cx, cy, rx, ry, pal, n, hoja, claro = 0) {
    g.fillStyle = pal[0]; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; g.beginPath(); g.arc(cx + Math.cos(a) * rx * 0.8, cy + Math.sin(a) * ry * 0.8, hoja * en(1.1, 1.8), 0, 7); g.fill() } g.beginPath(); g.ellipse(cx, cy, rx * 0.86, ry * 0.86, 0, 0, 7); g.fill()
    const l = [...Array(n)].map(() => { const a = en(0, TAU), r = Math.sqrt(az()), x = Math.cos(a) * r, y = Math.sin(a) * r; return [x, y, -x * 0.42 - y * 0.82 + claro + en(-0.24, 0.24)] }).sort((a, b) => a[2] - b[2])
    for (const [x, y, luz] of l) {
      const k = Math.max(0, Math.min(pal.length - 1, Math.round((luz * 0.5 + 0.42) * (pal.length - 1)))), X = cx + x * rx, Y = cy + y * ry
      for (const [c, dx, dy] of [[pal[Math.max(0, k - 1)], 1.5, hoja * 0.42], [pal[k], 0, 0]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 4; i++) { const b = -2.5 + i * 0.66 + x * 0.5, px = X + dx + Math.cos(b) * hoja * 0.66, py = Y + dy + Math.sin(b) * hoja * 0.5, h2 = hoja * (0.62 - 0.08 * (i % 2)); g.moveTo(px + h2, py); g.arc(px, py, h2, 0, 7) } g.fill() }
    }
  }
  const sombraDe = (g, x, y, rx, ry, c) => { g.save(); g.globalCompositeOperation = 'source-atop'; g.translate(x, y); g.scale(rx, ry); mancha(g, 0, 0, 1, c, '9a'); g.restore() }
  function tronco(g, x, y0, y1, w, ramas) {
    const f = g.createLinearGradient(x - w, 0, x + w, 0); f.addColorStop(0, MADERA[3]); f.addColorStop(0.35, MADERA[2]); f.addColorStop(1, MADERA[0]); g.fillStyle = f; g.beginPath(); g.moveTo(x - w * 1.75, y0); g.quadraticCurveTo(x - w * 0.7, y0 - w * 0.8, x - w * 0.55, y1); g.lineTo(x + w * 0.5, y1); g.quadraticCurveTo(x + w * 0.75, y0 - w * 0.8, x + w * 1.8, y0); g.lineTo(x + w * 0.5, y0 - w * 0.22); g.lineTo(x, y0 + 2); g.lineTo(x - w * 0.6, y0 - w * 0.2); g.fill()
    g.strokeStyle = MADERA[1]; g.lineCap = 'round'; for (const [dx, dy] of ramas) { g.lineWidth = w * 0.5; g.beginPath(); g.moveTo(x, y1 + w * 1.6); g.quadraticCurveTo(x + dx * 0.4, y1 + w * 0.6, x + dx, y1 + dy); g.stroke() }
    g.strokeStyle = MADERA[0] + 'aa'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { const X = x + en(-0.4, 0.45) * w, Y = en(y1, y0 - w); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + en(-3, 3), Y + en(14, 34)); g.stroke() }
  }
  function arbol(g, pal, forma) {
    tronco(g, 256, 506, 330, 27, [[-74, -30], [80, -36], [8, -60]])
    const B = [[[-104, 262, 88, 66, -0.42], [104, 256, 90, 68, -0.42], [0, 292, 96, 50, -0.55], [-64, 186, 104, 82, -0.08], [82, 176, 102, 84, -0.12], [-132, 226, 66, 50, -0.12], [140, 220, 66, 50, -0.2], [4, 232, 104, 60, -0.1], [2, 112, 116, 84, 0.24]], [[-92, 286, 84, 56, -0.45], [96, 280, 84, 58, -0.45], [0, 236, 128, 84, -0.18], [-76, 190, 84, 70, 0], [84, 182, 84, 72, -0.06], [0, 140, 104, 78, 0.12], [4, 74, 72, 54, 0.3]], [[-120, 270, 80, 54, -0.4], [118, 262, 86, 58, -0.42], [6, 284, 110, 52, -0.5], [-90, 206, 98, 70, -0.05], [92, 200, 100, 72, -0.12], [-4, 164, 122, 80, 0.14]]][forma]
    for (const [x, y, rx, ry, c] of B) { sombraDe(g, 256 + x + 8, y + ry * 0.62, rx * 1.02, ry * 0.7, pal[0]); fronda(g, 256 + x, y, rx, ry, pal, Math.round(rx * ry * (fino ? 0.021 : 0.013)), 11.5, c) }
  }
  // Pino de pisos con la nieve encima de cada rama
  function pino(g, pal, ancho) {
    g.fillStyle = MADERA[0]; g.fillRect(244, 430, 24, 78)
    for (let i = 0; i < 6; i++) { const y = 452 - i * 68, w = ancho * (1 - i * 0.145), al2 = 118, n = Math.round(w / 15), pinta = (c, dy, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(256, y - al2 + dy); for (let j = 0; j <= n; j++) { const x = 256 + w * k * (1 - (2 * j) / n), f = 1 - Math.abs(x - 256) / w; g.lineTo(x, y + dy - 16 + (j % 2 ? -20 : 12) - (1 - f) * -14) } g.fill() }; pinta(pal[0], 8, 1); pinta(pal[1], 0, 0.98); pinta(pal[2], -10, 0.8); g.save(); g.beginPath(); g.rect(0, 0, 268, 512); g.clip(); pinta(pal[3], -22, 0.62); g.restore()
      for (const [c, dy] of [[pal[4], 3], [pal[5], -3]]) { g.fillStyle = c; g.beginPath(); g.moveTo(256, y - al2 - 5 + dy); for (let j = 0; j <= 8; j++) { const x = 256 + w * 0.74 * (1 - j / 4); g.lineTo(x, y - 40 + dy + (j % 2 ? -26 : -2) + Math.abs(j - 4) * 7) } g.closePath(); g.fill() } }
  }
  function roca(g, x, y, w, h, pal, vetas = 5) {
    const N = 9, borde = [...Array(N + 1)].map((_, i) => { const k = i / N; return [x - w / 2 + k * w, y - h * (Math.min(1, 0.35 + 2.6 * Math.min(k, 1 - k)) * en(0.82, 1.04))] }); g.save(); g.beginPath(); g.moveTo(x - w * 0.56, y); borde.forEach((p) => g.lineTo(...p)); g.lineTo(x + w * 0.56, y); g.closePath(); g.fillStyle = pal[2]; g.fill(); g.clip()
    // Cada cara baja torcida y se parte en dos: arriba le da la luz y abajo queda en sombra.
    const medio = borde.map(([X, Y]) => [X + en(-0.05, 0.05) * w, y - (y - Y) * en(0.34, 0.66)]), pie = borde.map(([X]) => [X + en(-0.07, 0.07) * w, y + 4])
    for (let i = 0; i < N; i++) { const luz = lim(3.4 - (i / N) * 3.2 + en(-0.9, 0.9), 0, 4), cara = (l, k) => { g.fillStyle = pal[Math.round(lim(k, 0, 4))]; g.beginPath(); l.forEach((p, n) => (n ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = 1.5; g.stroke() }; cara([borde[i], borde[i + 1], medio[i + 1], medio[i]], luz); cara([medio[i], medio[i + 1], pie[i + 1], pie[i]], luz - 1); if (i % 2) cara([medio[i], [(borde[i][0] + borde[i + 1][0]) / 2, (borde[i][1] + medio[i][1]) / 2], medio[i + 1]], luz - 0.6) }
    for (let i = 0; i < vetas * 3; i++) { const X = x + en(-0.5, 0.5) * w, Y = y - en(0.08, 0.86) * h, l = en(0.06, 0.2) * w; g.strokeStyle = pal[i % 3 ? 0 : 4] + (i % 3 ? '70' : '88'); g.lineWidth = Math.max(1.5, h * 0.007); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + l * 0.5, Y + en(-0.012, 0.02) * h); g.lineTo(X + l, Y + en(-0.01, 0.03) * h); g.stroke() }
    g.globalAlpha = 0.85; g.strokeStyle = pal[4]; g.lineWidth = Math.max(3, h * 0.045); g.lineJoin = 'round'; g.beginPath(); borde.slice(0, 7).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); g.restore()
    const s = g.createLinearGradient(0, y - h * 0.3, 0, y); g.save(); g.globalCompositeOperation = 'source-atop'; s.addColorStop(0, pal[0] + '00'); s.addColorStop(1, pal[0] + '88'); g.fillStyle = s; g.fillRect(x - w * 0.6, y - h * 0.3, w * 1.2, h * 0.3); g.restore()
  }

  // Lámina con cuatro árboles arriba y, abajo, dos arbustos, una roca y una mata con flores. De ella salen también los del fondo.
  const [lamina, gl] = nuevo || sala ? [] : papel(2048, 1024), casilla = (i, f) => { gl.save(); gl.translate((i % 4) * 512, i > 3 ? 512 : 0); gl.beginPath(); gl.rect(2, 2, 508, 508); gl.clip(); f(gl); gl.restore() }
  if (!sala && !nuevo) {
    for (let i = 0; i < 4; i++) casilla(i, (g) => (D.pinos && i < 3 ? pino(g, D.hojas, [150, 172, 132][i]) : arbol(g, i % 2 && D.hojas2 ? D.hojas2 : D.hojas, i % 3)))
    const mata = (g, x, y, e, col) => { for (let i = 0; i < 26; i++) { const k = (i / 25 - 0.5) * 2, h = en(150, 250) * e * (1 - Math.abs(k) * 0.42), w = 15 * e; g.fillStyle = col[i % 3]; g.beginPath(); g.moveTo(x + k * 92 * e - w, y); g.quadraticCurveTo(x + k * 118 * e - w * 0.3, y - h * 0.6, x + k * 170 * e, y - h); g.quadraticCurveTo(x + k * 122 * e + w * 0.7, y - h * 0.5, x + k * 92 * e + w, y); g.fill() } }
    for (const i of [4, 5]) casilla(i, (g) => { const pal = D.hojas2 && i === 5 ? D.hojas2 : D.hojas; for (const [x, y, rx, ry, c] of [[120, 420, 104, 78, -0.3], [392, 424, 104, 76, -0.34], [256, 396, 150, 104, -0.1], [180, 350, 100, 72, 0.12], [330, 342, 96, 70, 0.04]]) { sombraDe(g, x, y + ry * 0.6, rx, ry * 0.7, pal[0]); fronda(g, x, y, rx, ry, pal, Math.round(rx * ry * 0.016), 14, c) } })
    casilla(6, (g) => roca(g, 256, 506, 440, 380, D.roca || ['#4c4a44', '#6b675d', '#8f8a7c', '#b5ae9d', '#ddd6c2']))
    casilla(7, (g) => { mata(g, 256, 508, 1, D.aro || ['#9fc0da', '#c6dcec', '#eef7ff']); (D.flores || []).forEach((c, k) => { for (let i = 0; i < 2; i++) { const x = 150 + ((k * 2 + i) * 211) % 230, y = 230 + ((k * 3 + i * 5) * 47) % 130; g.fillStyle = c; for (let j = 0; j < 5; j++) { const a = (j / 5) * TAU; g.beginPath(); g.arc(x + Math.cos(a) * 17, y + Math.sin(a) * 15, 14, 0, 7); g.fill() } g.fillStyle = '#ffb820'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill() } }) })
  }
  const estampa = (g, i, x, y, e, tinte, a) => { const w = 512 * e; if (!tinte) return g.drawImage(lamina, (i % 4) * 512, i > 3 ? 512 : 0, 512, 512, x - w / 2, y - w, w, w); const [c, k] = (estampa.t ||= papel(512, 512)); k.globalCompositeOperation = 'copy'; k.globalAlpha = 1; k.drawImage(lamina, (i % 4) * 512, i > 3 ? 512 : 0, 512, 512, 0, 0, 512, 512); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = a; k.fillStyle = tinte; k.fillRect(0, 0, 512, 512); g.drawImage(c, x - w / 2, y - w, w, w) }

  // ---- Cielo ----
  const banda = m.lienzo(2048, 768, (g, w, h) => {
    const r = g.createLinearGradient(0, h * 0.18, 0, h * 0.78); D.cielo.forEach((c, i) => r.addColorStop([0, 0.42, 0.78, 1][i], c)); g.fillStyle = r; g.fillRect(0, 0, w, h); if (sala || D.gruta) return
    // Velos altos en diagonal y, más abajo, cúmulos con la panza azulada
    const vuelta = (x, r2, f) => { for (const X of [x, x < r2 ? x + w : x > w - r2 ? x - w : null]) if (X !== null) f(X) }
    for (let i = 0; i < D.nubes * 5; i++) { const x = en(0, w), y = en(h * 0.2, h * 0.58), l = en(90, 260); vuelta(x, 280, (X) => { g.save(); g.translate(X, y); g.rotate(-0.16); g.scale(l, en(5, 15)); mancha(g, 0, 0, 1, D.nube, '4a'); g.restore() }) }
    for (let i = 0; i < D.nubes; i++) { const x = ((i + en(0.2, 0.8)) / D.nubes) * w, y = en(h * 0.4, h * 0.7), e = en(0.5, 1.05) * (1.5 - y / h), B = [...Array(26)].map(() => { const k = en(-1, 1); return [k * 130 * e, -Math.pow(1 - k * k, 0.7) * en(0, 62) * e, en(20, 44) * e] }); for (const [c, dy, a] of [['#8fb8e0', 13, '70'], [D.nube, 0, 'c8'], [D.nube, -7, 'e8']]) for (const [dx, y2, r2] of B) vuelta(x + dx, 200, (X) => mancha(g, X, y + y2 * (dy < 0 ? 1.12 : 1) + dy * e, r2 * (dy < 0 ? 0.72 : 1), c, a)) }
    // Lejanía: dos o tres lomas azuladas por la distancia
    const loma = (y0, a, c1, c2, f) => { const l = g.createLinearGradient(0, y0 - a, 0, y0 + 90); l.addColorStop(0, c1); l.addColorStop(1, c2); g.fillStyle = l; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) { const t = (x / w) * TAU; g.lineTo(x, y0 - a * (0.5 + 0.3 * Math.sin(t * f + f) + 0.2 * Math.sin(t * (f * 2 + 1) + 2))) } g.lineTo(w, h); g.fill() }
    if (D.costa) return
    const lejos = { canon: ['#c79a86', '#e6bd96', '#d89a68', '#eebb84'], nieve: ['#a9c2da', '#dfeaf4', '#c2d5e6', '#f1f7fc'], otono: ['#9fae9a', '#d3cf9a', '#c2a84e', '#dfd070'] }[nombre] || ['#6fb0c8', '#a5dcc4', '#5dbb74', '#8fdc84']; loma(h * 0.755, 40, lejos[0], lejos[1], 3); loma(h * 0.78, 26, lejos[2], lejos[3], 5)
  })
  banda.wrapS = T.RepeatWrapping; banda.repeat.x = 2
  const cielo = new T.Mesh(new T.CylinderGeometry(82, 82, 62, 48, 1, true), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, map: banda })); cielo.position.y = 21; escena.add(cielo); m.fondo = cielo.material

  // ---- Telón: lo que cierra el campo por detrás. Un cuarto de vuelta pintado con detalle y repetido cuatro veces ----
  const S0v = D.suelo[0], CLARO = op.ancho ? 0.42 : 0.5, TW = fino ? 2048 : 1024, telon = m.lienzo(TW, TW / 2, (g) => {
    g.scale(TW / 2048, TW / 2048); const W = 2048, H = 1024, da = (x, e, f) => { f(x); if (x < e) f(x + W); if (x > W - e) f(x - W) }
    if (D.gruta) {
      // Paredes en dos planos. El resplandor sale de la base de las columnas.
      const pal = ['#090f2c', '#161943', '#1f325b', '#334979', '#5678a2']
      for (let i = 0; i < 18; i++) {
        const x = (i + 0.5) * W / 18, h = en(370, 1020)
        da(x, 210, X => roca(g, X, H, 325, h, pal, 2))
      }
      if (D.agua) {
        for (const x of [540, 1170, 1840]) {
          g.fillStyle = '#45bfff55'; g.fillRect(x, 0, 126, 959)
          for (let i = 0; i < 32; i++) {
            g.fillStyle = i % 3 ? '#9dffff42' : '#f1ffff70'
            const y = en(0, 770); g.fillRect(x + en(0, 122), y, en(1, 7), 970 - y)
          }
          mancha(g, x + 65, 939, 149, '#baffff')
        }
      }
      for (const x of (D.agua ? [272, 1410] : [295, 1010, 1640])) {
        const y = 948, talla = en(0.54, 1.22)
        mancha(g, x, y, 275, '#008bff', 'a0')
        for (let i = -3; i <= 3; i++) {
          const X = x + i * 36, h = en(56, 230) * talla, d = i * en(8, 25)
          for (const k of [-1, 1]) {
            const veta = g.createLinearGradient(0, y - h, 0, y)
            veta.addColorStop(0, k < 0 ? '#66daff' : '#e5ffff')
            veta.addColorStop(0.32, k < 0 ? '#3d92dd' : '#71e9fa')
            veta.addColorStop(1, '#332975')
            g.fillStyle = veta
            g.beginPath(); g.moveTo(X, y); g.lineTo(X + 20 * k, y)
            g.lineTo(X + d + 15 * k, y - h + 30); g.lineTo(X + d, y - h); g.fill()
          }
        }
      }
      for (let i = 0; i < 20; i++) {
        const x = (i + 0.5) * W / 20
        da(x, 120, X => roca(g, X, H, 178, en(60, 136), pal, 1))
      }
      const luz = g.createLinearGradient(0, 750, 0, H)
      luz.addColorStop(0, '#219bff00'); luz.addColorStop(0.73, D.agua ? '#83ffffde' : '#64bbff90'); luz.addColorStop(1, S0v)
      g.fillStyle = luz; g.fillRect(0, 750, W, H - 750)
    } else if (D.costa) {
      // Perfil de islas, espuma y dos palmeras que dejan libre el centro.
      for (const x of [340, 1240, 1750]) {
        roca(g, x, 856, 440, en(75, 156), ['#226284', '#208e87', '#37ac82', '#79c681', '#a7dd88'], 1)
      }
      const mar = g.createLinearGradient(0, 840, 0, H)
      mar.addColorStop(0, '#007bbf'); mar.addColorStop(0.6, '#18ced8'); mar.addColorStop(0.83, '#bbffed'); mar.addColorStop(1, S0v)
      g.fillStyle = mar; g.fillRect(0, 840, W, H - 840)
      for (let i = 0; i < 400; i++) { g.fillStyle = '#ffffff88'; g.fillRect(en(0, W), en(840, 985), en(4, 56), en(1, 4)) }
      for (const x of (op.ancho ? [440, 1500] : [695, 1390])) {
        g.save(); g.translate(x, 997); g.scale(x < 900 ? 1 : -0.82, op.ancho ? 0.79 : 1)
        g.strokeStyle = '#85513d'; g.lineWidth = 28; g.beginPath(); g.moveTo(-92, 0); g.quadraticCurveTo(-84, -210, 0, -315); g.stroke()
        g.translate(0, -315)
        for (let i = 0; i < 11; i++) {
          g.save(); g.rotate(i * 2.4 + en(-0.15, 0.15)); g.scale(en(0.65, 1.14), 1)
          const hoja = g.createLinearGradient(0, -60, 0, 20)
          hoja.addColorStop(0, VERDE[4]); hoja.addColorStop(0.45, VERDE[2 + i % 2]); hoja.addColorStop(1, VERDE[1]); g.fillStyle = hoja
          g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(100, -130, 205, 18)
          g.quadraticCurveTo(95, -50, 0, 0); g.fill()
          g.lineWidth = 2; g.strokeStyle = '#d2ff88aa'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(98, -90, 197, 9); g.stroke()
          g.restore()
        }
        g.restore()
      }
    } else if (sala) {
      // Muro de sillares morados, pilares y vidrieras azules que dan luz
      const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#0b0618'); f.addColorStop(0.55, '#1d1036'); f.addColorStop(1, '#33205c'); g.fillStyle = f; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 46) for (let x = -60; x < W; x += 128) { g.fillStyle = de(['#ffffff08', '#00000022', '#8a6bff0c']); g.fillRect(x + ((y / 46) % 2) * 64 + 2, y + 2, 124, 42) }
      for (let i = 0; i < 4; i++) { const x = i * 512 + 256; for (const dx of [-118, 0, 118]) { g.save(); g.translate(x + dx, 420); g.shadowColor = '#4a7bff'; g.shadowBlur = 30; g.fillStyle = '#16245e'; g.beginPath(); g.moveTo(-46, 200); g.lineTo(-46, -90); g.arc(0, -90, 46, Math.PI, 0); g.lineTo(46, 200); g.fill(); g.shadowBlur = 0; g.clip(); for (let y = -140; y < 200; y += 48) for (let k = -1; k < 1; k++) { g.fillStyle = de(['#3f7bff', '#5fb4ff', '#8a5bff', '#2f55d8', '#a9dcff']); g.beginPath(); g.moveTo(k * 46 + 23, y + 2); g.lineTo(k * 46 + 43, y + 24); g.lineTo(k * 46 + 23, y + 46); g.lineTo(k * 46 + 3, y + 24); g.fill() } g.strokeStyle = '#0c0a24'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -140); g.lineTo(0, 200); g.stroke(); g.restore() }
        const p = g.createLinearGradient(i * 512 - 44, 0, i * 512 + 44, 0); p.addColorStop(0, '#7a62b8'); p.addColorStop(0.35, '#4a3580'); p.addColorStop(1, '#170d30'); for (const X of i ? [i * 512] : [0, W]) { g.fillStyle = p; g.save(); if (X === W) g.translate(W, 0); g.fillRect(X === W ? -44 : X - 44, 90, 88, H); g.fillRect(X === W ? -60 : X - 60, 90, 120, 34); g.fillRect(X === W ? -62 : X - 62, 800, 124, 60); g.restore() } }
      g.fillStyle = '#b48bff'; g.shadowColor = '#a05bff'; g.shadowBlur = 24; g.fillRect(0, 716, W, 9); g.fillStyle = '#6fb4ff'; g.shadowColor = '#4a9bff'; g.fillRect(0, 238, W, 6); g.shadowBlur = 0
      const n = g.createLinearGradient(0, 730, 0, H); n.addColorStop(0, '#2a1a4e'); n.addColorStop(1, '#120a26'); g.fillStyle = n; g.fillRect(0, 730, W, H)
    } else if (D.colinas) {
      const prado = (y0, a, c1, c2, k) => { const f = g.createLinearGradient(0, y0 - a, 0, H); f.addColorStop(0, c1); f.addColorStop(1, c2); g.fillStyle = f; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) { const t = (x / W) * TAU; g.lineTo(x, y0 - a * (0.5 + 0.35 * Math.sin(t * k + k * 2) + 0.15 * Math.sin(t * (k + 3)))) } g.lineTo(W, H); g.fill() }
      prado(905, 62, '#8fdc94', '#62ca66', 2); for (let i = 0; i < 17; i++) { const x = en(0, W), e = en(0.07, 0.12); da(x, 60, (X) => estampa(g, i % 4, X, 905 - 26 * az(), e, '#9fdcd0', 0.36)) }
      prado(940, 44, '#6cd266', '#4cbf50', 3); for (const x of [420, 452, 1500, 1532, 1566]) { const y = 948; g.fillStyle = '#176c38'; g.beginPath(); g.ellipse(x, y - 42, 11, 48, 0, 0, 7); g.fill(); g.fillStyle = '#37a050'; g.beginPath(); g.ellipse(x - 3, y - 48, 5.5, 38, 0, 0, 7); g.fill() }
      for (let i = 0; i < 11; i++) { const x = ((i + en(0.1, 0.9)) / 11) * W, y = en(938, 956), e = en(0.13, 0.26); da(x, 140, (X) => estampa(g, i % 3 ? i % 4 : 4, X, y, e, '#7fd0b0', 0.16)) }
      prado(975, 22, '#54cb54', S0v, 1)
    } else if (D.rocas && nombre === 'canon') {
      const claras = ['#a9705a', '#c48a6c', '#dba682', '#eec29c', '#ffe0ba']; for (let i = 0; i < 7; i++) { const x = ((i + 0.5) / 7) * W + en(-60, 60), w = en(300, 460), h = en(230, 400); da(x, 320, (X) => { const s = az; roca(g, X, 960, w, h, claras, 6) }) }
      for (let i = 0; i < 8; i++) { const x = ((i + 0.2) / 8) * W + en(-70, 70), w = en(240, 400), h = en(110, 250); da(x, 300, (X) => roca(g, X, 985, w, h, D.roca, 5)) } for (let i = 0; i < 7; i++) { const x = en(0, W), e = en(0.13, 0.26); da(x, 120, (X) => estampa(g, i % 2 ? 3 : 4, X, 975, e)) }
      g.fillStyle = D.suelo[1]; g.fillRect(0, 962, W, 80)
    } else {
      // Tres filas de árboles: la de atrás, más clara y azulada; la de delante, con toda su fuerza
      const aire = { nieve: '#c4d8ea', otono: '#e8cf8a' }[nombre] || '#5fb8a0', oscuro = { nieve: '#4a6a78', otono: '#6a4210' }[nombre] || '#0d4a24'
      const claro = (x) => 1 - 0.5 * Math.pow(0.5 + 0.5 * Math.cos(((x - CLARO * W) / W) * TAU), 2.2) // hacia ahí los árboles son más bajos
      for (const [n, y, a, b, t, k] of [[22, 925, 0.5, 0.64, aire, 0.42], [19, 962, 0.54, 0.74, aire, 0.12]]) for (let i = 0; i < n; i++) { const x = ((i + en(0.1, 0.9)) / n) * W, e = en(a, b) * claro(x), f = Math.floor(az() * (D.pinos ? 3 : 4)); da(x, 300, (X) => estampa(g, f, X, y + en(-6, 6), e, t, k)) }
      const s = g.createLinearGradient(0, 800, 0, H); s.addColorStop(0, oscuro + '00'); s.addColorStop(0.7, oscuro + 'd8'); s.addColorStop(1, oscuro); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = s; g.fillRect(0, 800, W, H); g.restore(); g.fillStyle = oscuro; g.fillRect(0, 930, W, H)
      for (let i = 0; i < 25; i++) { const x = ((i + en(0.2, 0.8)) / 25) * W, e = en(0.24, 0.4); da(x, 180, (X) => estampa(g, D.pinos && i % 3 ? i % 3 : 4 + (i % 2), X, 1004, e)) }
    }
  }); telon.wrapS = T.RepeatWrapping; telon.repeat.x = 4; telon.anisotropy = 4
  const RT = sala ? 23 : D.colinas ? 42 : 31, AT = (RT * TAU) / 8, fondo2 = new T.Mesh(new T.CylinderGeometry(RT, RT, AT, 64, 1, true, Math.PI * 0.75), new T.MeshBasicMaterial({ side: T.BackSide, map: telon, transparent: !sala, alphaTest: sala ? 0 : 0.35, fog: false })); fondo2.position.y = AT / 2 - (sala ? 3.6 : AT * 0.035); fondo2.material.color = cielo.material.color /* el clima tiñe los dos a la vez */; escena.add(fondo2)

  // ---- Suelo ----
  const [S0, S1, S2, S3] = D.suelo, pinta4 = (x, y, r, f) => { for (const X of [0, x < r ? 1024 : x > 1024 - r ? -1024 : null]) for (const Y of [0, y < r ? 1024 : y > 1024 - r ? -1024 : null]) if (X !== null && Y !== null) f(x + X, y + Y) }
  const cesped = m.lienzo(1024, 1024, (g) => {
    g.fillStyle = S0; g.fillRect(0, 0, 1024, 1024)
    if (sala) { for (let y = 0; y < 1024; y += 128) for (let x = 0; x < 1024; x += 256) { const X = x + ((y / 128) % 2) * 128; for (const X2 of [X, X - 1024]) { g.fillStyle = de(D.suelo); g.fillRect(X2 + 3, y + 3, 250, 122); g.fillStyle = '#ffffff12'; g.fillRect(X2 + 3, y + 3, 250, 5); g.fillStyle = '#0000001f'; g.fillRect(X2 + 3, y + 118, 250, 7) } } for (let i = 0; i < 120; i++) pinta4(en(0, 1024), en(0, 1024), 60, (x, y) => mancha(g, x, y, 60, '#1a1030', '20')); return }
    for (let i = 0; i < 120; i++) { const r = en(50, 150), c = i % 2 ? S1 : S2; pinta4(en(0, 1024), en(0, 1024), r, (x, y) => mancha(g, x, y, r, c, '4c')) }
    if (D.agua) {
      // Red de reflejos ondulantes, sin otra pasada de render.
      for (let i = 0; i < 480; i++) {
        const a = en(14, 76), b = en(5, 28)
        pinta4(en(0, 1024), en(0, 1024), 90, (x, y) => {
          g.strokeStyle = i % 4 ? '#82ffff52' : '#caffffad'; g.lineWidth = i % 4 ? 3 : 6
          g.beginPath(); g.ellipse(x, y, a, b, 0, 0.15, 2.9); g.stroke()
        })
      }
      return
    }
    if (nuevo || nombre === 'canon' || D.hielo) { // tierra seca o nieve pisada: piedrecitas, ondas y brillos
      for (let i = 0; i < 520; i++) { const a = en(2, 9), c = de(D.suelo.slice(1)); pinta4(en(0, 1024), en(0, 1024), 12, (x, y) => { g.fillStyle = S1 + '99'; g.beginPath(); g.ellipse(x + 1, y + 2, a, a * 0.55, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, a * 0.55, 0, 0, 7); g.fill() }) }
      for (let i = 0; i < 46; i++) { const l = en(60, 190); pinta4(en(0, 1024), en(0, 1024), 200, (x, y) => { g.strokeStyle = i % 2 ? S1 + '66' : S2 + '88'; g.lineWidth = en(3, 8); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - l / 2, y); g.quadraticCurveTo(x, y + en(-22, 22), x + l / 2, y); g.stroke() }) }
      return
    }
    // Briznas cortas de poco contraste y, sueltas, unas matitas claras
    g.lineCap = 'round'; for (let i = 0; i < 3400; i++) { const l = en(7, 17), d = en(-5, 5), c = [S1 + '8c', S2 + '8c', S1 + '66', S3 + '66'][i & 3], w = en(1.6, 3.2); pinta4(en(0, 1024), en(0, 1024), 20, (x, y) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * 0.3, y - l * 0.6, x + d, y - l); g.stroke() }) }
    for (let i = 0; i < 46; i++) { const e = en(0.8, 1.5); pinta4(en(0, 1024), en(0, 1024), 34, (x, y) => { for (const [c, dy] of [[S1, 2], [S3, 0]]) { g.fillStyle = c; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 5 * e - 3 * e, y + dy); g.lineTo(x + k * 8.5 * e, y + dy - (22 - Math.abs(k) * 4) * e); g.lineTo(x + k * 5 * e + 3 * e, y + dy); g.fill() } } }) }
  }, 17); cesped.anisotropy = 8
  const suelo = new T.Mesh(new T.CircleGeometry(80, 48), L('#fff', { map: cesped })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo)
  // Brillo rasante del cielo en el agua y en los claros tras la lluvia.
  const humedad = { value: 0 }
  m.moja = k => { humedad.value = k }
  if (fino) {
    suelo.material.onBeforeCompile = s => {
      s.uniforms.humedad = humedad
      s.fragmentShader = 'uniform float humedad;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
float rasante = 1. - abs(dot(normal,normalize(vViewPosition)));
float charco = smoothstep(.16,.53,diffuseColor.g);
outgoingLight += vec3(.32,.68,1.) * (humedad*.28 + ${D.agua ? '.21' : '.035'}) * rasante*rasante*charco;
#include <opaque_fragment>`)
    }
  }
  if (D.agua && !m.quieto) m.adornos.push((dt, t) => cesped.offset.set(t * 0.014, Math.sin(t * 0.7) * 0.014))
  // Sombras de nube que cruzan el campo despacio: rompen la repetición y le dan vida.
  if (!sala && !D.gruta) { const nubes = m.lienzo(256, 256, (g) => { for (let i = 0; i < 26; i++) { const x = en(0, 256), y = en(0, 256), r = en(26, 62); for (const X of [x, x - 256, x + 256]) for (const Y of [y, y - 256, y + 256]) mancha(g, X, Y, r, i % 3 ? S1 : S3, i % 3 ? '52' : '48') } }); nubes.wrapS = nubes.wrapT = T.RepeatWrapping; nubes.repeat.set(3, 3); const o = new T.Mesh(new T.PlaneGeometry(90, 90), L('#fff', { map: nubes, transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(0, 0.006, -10); o.receiveShadow = true; escena.add(o); m.adornos.push((dt, t) => nubes.offset.set(t * 0.006, t * 0.003)) }

  // Luz filtrada entre las copas. Una sola lámina detrás de los dos equipos.
  if (fino && (nombre === 'bosque' || nombre === 'otono')) {
    const map = m.lienzo(512, 256, g => {
      g.transform(1, 0, -0.52, 1, 133, 0)
      for (const x of [4, 38, 163, 183, 368, 434]) {
        const r = g.createLinearGradient(x, 0, x + 42, 0)
        r.addColorStop(0, '#fff70000'); r.addColorStop(0.4, '#fff4af52'); r.addColorStop(1, '#fffcb800')
        g.fillStyle = r; g.fillRect(x, 0, 42, 256)
      }
      g.globalCompositeOperation = 'destination-in'
      const d = g.createLinearGradient(0, 0, 0, 256)
      d.addColorStop(0, '#fff0'); d.addColorStop(0.48, '#ffff'); d.addColorStop(1, '#fff0')
      g.fillStyle = d; g.fillRect(0, 0, 512, 256)
    })
    const haces = new T.Mesh(m.geo.plano, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))
    haces.scale.set(29, 11, 1); haces.position.set(0, 4, -7); escena.add(haces)
    m.adornos.push(() => { haces.material.opacity = 0.47 * (1 - humedad.value) })
  }

  // ---- Las dos bases ----
  const base = m.lienzo(1024, 1024, (g) => {
    const c = 512, borde = (r, t, n = 110) => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, k = r + (i % n ? en(-t, t) : 0); g.lineTo(c + Math.cos(a) * k, c + Math.sin(a) * k) } g.closePath() }
    if (sala) { // plataforma de piedra con un disco azul encendido
      const aro = (r, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke() }; g.fillStyle = '#2b2348'; g.beginPath(); g.arc(c, c, 506, 0, 7); g.fill(); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; g.fillStyle = i % 2 ? '#8a84a8' : '#77709a'; g.beginPath(); g.arc(c, c, 494, a + 0.012, a + TAU / 20 - 0.012); g.arc(c, c, 396, a + TAU / 20 - 0.014, a + 0.014, true); g.fill() }
      const d = g.createRadialGradient(c, c, 20, c, c, 384); d.addColorStop(0, '#5a7dff'); d.addColorStop(0.6, '#2f3fae'); d.addColorStop(1, '#1b1f66'); g.fillStyle = d; g.beginPath(); g.arc(c, c, 384, 0, 7); g.fill(); aro(384, '#141a52', 9); g.globalAlpha = 0.3; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, q = i % 2 ? 210 : 330, w = 0.13; g.fillStyle = i % 2 ? '#8fb0ff' : '#5f7dff'; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a - w) * q * 0.45, c + Math.sin(a - w) * q * 0.45); g.lineTo(c + Math.cos(a) * q, c + Math.sin(a) * q); g.lineTo(c + Math.cos(a + w) * q * 0.45, c + Math.sin(a + w) * q * 0.45); g.fill() } g.globalAlpha = 1; return } // rosa de los vientos tallada, sin aros de luz
    if (nuevo) {
      const col = D.agua ? ['#67d5ff22', '#4cc8ff55', '#85ffff66'] : D.base
      const d = g.createRadialGradient(c, c, 30, c, c, 490)
      d.addColorStop(0, col[2]); d.addColorStop(0.87, col[1]); d.addColorStop(1, col[0])
      g.fillStyle = d; borde(485, 5); g.fill()
      // Trazos sueltos (ondas en el agua, vetas en la piedra) en vez de un aro entero.
      g.strokeStyle = D.gruta ? '#a7ffff' : '#fff3bb'; g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const a = en(0, TAU), r = 484 * Math.sqrt(en(0.12, 0.98)); g.globalAlpha = en(0.1, 0.34); g.lineWidth = en(2, 5); g.beginPath(); g.arc(c, c, r, a, a + en(0.05, 0.22)); g.stroke() } g.globalAlpha = 1
      return
    }
    if (D.hielo) { // hielo pulido con el borde de nieve
      g.fillStyle = '#ffffffcc'; borde(500, 9); g.fill(); g.fillStyle = '#b9cdf0'; borde(462, 5); g.fill(); const d = g.createRadialGradient(c - 90, c - 120, 30, c, c, 440); d.addColorStop(0, '#ffffff'); d.addColorStop(0.5, '#e2ecfb'); d.addColorStop(1, '#c3d5f2'); g.fillStyle = d; borde(436, 4); g.fill(); g.strokeStyle = '#ffffffcc'; for (let i = 0; i < 22; i++) { const a = en(0, TAU), r = en(40, 380); g.lineWidth = en(3, 9); g.beginPath(); g.arc(c, c, r, a, a + en(0.2, 0.7)); g.stroke() } g.strokeStyle = '#9fb6e2aa'; g.lineWidth = 7; g.beginPath(); g.arc(c, c, 452, 0, 7); g.stroke(); return }
    const [b0, b1, b2] = D.base; g.fillStyle = D.aro[0] + '55'; borde(508, 4); g.fill(); g.fillStyle = b0; borde(478, 16); g.fill(); const d = g.createRadialGradient(c, c + 40, 30, c, c, 440); d.addColorStop(0, b2); d.addColorStop(0.42, b1); d.addColorStop(1, b0); g.fillStyle = d; borde(446, 14); g.fill(); g.lineCap = 'round'
    for (let i = 0; i < (nombre === 'bosque' ? 350 : 1700); i++) { const a = en(0, TAU), r = 450 * Math.sqrt(az()), x = c + Math.cos(a) * r, y = c + Math.sin(a) * r, l = en(16, 38), k = r / 450; g.strokeStyle = [nombre === 'bosque' ? b2 : D.aro[1], b1, k < 0.6 ? b2 : b1, nombre === 'bosque' ? b1 : D.aro[2]][i & 3] + (k < 0.7 ? '58' : '9c'); g.lineWidth = en(2, 4.5); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + en(-3, 3), y - l * 0.6, x + en(-9, 9), y - l); g.stroke() }
  }); base.anisotropy = 8
  for (const [x, z, rx, rz] of P.bases) { const o = new T.Mesh(sala ? new T.CircleGeometry(0.5, 64) : m.geo.plano, L('#fff', { map: base, transparent: !sala, depthWrite: sala, ...(sala ? { emissive: '#5a78ff', emissiveIntensity: 0.22, emissiveMap: base } : {}) })); o.rotation.x = -Math.PI / 2; o.position.set(x, sala ? 0.03 : 0.012, z); o.scale.set(rx * 2, rz * 2, 1); o.receiveShadow = true; escena.add(o) }

  // Muchas copias de una pieza en una sola orden de dibujo
  const copias = (geo, mat, n, pon, sombra) => { const x = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { o.rotation.set(0, 0, 0); o.scale.setScalar(1); const tono = pon(o, i); o.updateMatrix(); x.setMatrixAt(i, o.matrix); x.setColorAt(i, c.set(tono || '#fff')) } x.frustumCulled = false; x.castShadow = !!sombra; escena.add(x); return x }
  const sopla = (fuerza, por) => (s) => { s.uniforms.uT = m.tiempo; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;transformed.x+=sin(uT*${por}+instanceMatrix[3].x*1.7+instanceMatrix[3].z)*${fuerza}*position.y;`) }
  // Hierba alta: cada mata son siete hojas curvas, oscuras abajo y claras en la punta. Cerca, llena el borde de las bases; lejos, salpica el campo.
  if (D.aro) {
    const v = [], col = [], N = 7; for (let i = 0; i < N; i++) { const k = i / (N - 1) - 0.5, x = k * 0.34, w = 0.034, h = 0.3 - Math.abs(k) * 0.14 + (i % 2) * 0.05, dx = k * 0.34, z = (i % 2) * 0.05; const A = [x - w, 0, z], B = [x + w, 0, z], C = [x + dx * 0.45 - w * 0.8, h * 0.6, z], E = [x + dx * 0.45 + w * 0.8, h * 0.6, z], F = [x + dx, h, z]; for (const [p, t] of [[A, 0], [B, 0], [E, 0.6], [A, 0], [E, 0.6], [C, 0.6], [C, 0.6], [E, 0.6], [F, 1]]) { v.push(...p); const s = 0.42 + 0.58 * t; col.push(s, s, s) } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); geo.setAttribute('color', new T.BufferAttribute(new Float32Array(col), 3)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(v.length).map((_, i) => +(i % 3 === 1)), 3))
    const mat = L('#fff', { side: T.DoubleSide, vertexColors: true }); mat.onBeforeCompile = sopla('.3', '2.1'); const NA = fino ? 165 : 92, libre = Math.round((nombre === 'canon' ? 90 : 520) * q.adorno)
    copias(geo, mat, NA * 2 + libre, (o, i) => {
      if (i < NA * 2) { const [x, z, rx, rz] = P.bases[i % 2], a = ((i >> 1) / NA) * TAU + al(-0.02, 0.02), k = al(0.88, 1.01), cerca = Math.sin(a) > 0; o.position.set(x + Math.cos(a) * rx * k, 0, z + Math.sin(a) * rz * k); o.rotation.y = al(-0.5, 0.5); o.scale.set(al(1.1, 1.6), al(0.75, 1.15) * (cerca ? 0.62 : 0.9), 1); return [D.aro[1], D.aro[2], D.aro[1], D.base[1]][(i >> 1) & 3] }
      let x, z, dentro; do { x = al(-13, 13); z = al(-15, 5.5); dentro = P.bases.some(([a, b, rx, rz]) => ((x - a) / rx) ** 2 + ((z - b) / rz) ** 2 < 1.15) } while (dentro)
      o.position.set(x, 0, z); o.rotation.y = al(-0.8, 0.8); o.scale.set(al(0.7, 1.2), al(0.4, 0.9), 1); return nombre === 'canon' ? D.aro[i % 3] : [S2, D.aro[2], S3][i % 3]
    })
  }
  // Árboles, arbustos, rocas y flores: láminas pintadas que miran al frente y reciben la luz desde arriba, con su sombra en el suelo.
  if (!sala && !nuevo) {
    const L2 = [], hueco = (x, z, r) => Math.abs(x) < r && z > -13, mapa = new T.CanvasTexture(lamina); mapa.colorSpace = T.SRGBColorSpace; mapa.anisotropy = 4
    const pon = (n, casillas, e0, e1, z0, z1, x0, x1, pie = 0.02) => { for (let i = 0; i < n; i++) { const l = i % 2 ? 1 : -1, x = l * en(x0, x1); L2.push([de(casillas), x, en(z0, z1), en(e0, e1) * (e0 > 4 && x > 0 ? 0.74 : 1), pie]) } }
    pon(D.arboles, D.pinos ? [0, 1, 2, 0, 1, 3] : [0, 1, 2, 3], 4.6, 6.6, -22, -12, op.ancho ? 6.5 : 5, 20); if (nombre !== 'pradera') pon(Math.round(D.arboles * 0.25), D.pinos ? [0, 1, 2] : [0, 1, 2, 3], 5.6, 7.6, -11, -5, 9, 13.5)
    pon(D.arbustos, [4, 5], 1.6, 2.7, -12.5, -9.5, 1.5, 13, 0.1); if (D.rocas) pon(D.rocas, [6], 1, 3.4, -14, -6, 4.6, 13, 0.04); if (D.flores) pon(Math.round(46 * q.adorno), [7], 0.42, 0.7, -11, 3, 4, 10, 0.02)
    L2.sort((a, b) => a[2] - b[2]); const geo = new T.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3)); const uv = new Float32Array(L2.length * 2); L2.forEach(([c], i) => { uv[i * 2] = (c % 4) / 4; uv[i * 2 + 1] = c > 3 ? 0 : 0.5 }); geo.setAttribute('aU', new T.InstancedBufferAttribute(uv, 2))
    const mat = L('#fff', { map: mapa, side: T.DoubleSide, alphaTest: 0.45, alphaToCoverage: true }), viento = sopla('.012', '1.3'); mat.onBeforeCompile = (s) => { viento(s); s.vertexShader = 'attribute vec2 aU;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=uv*vec2(.25,.5)+aU;') }
    copias(geo, mat, L2.length, (o, i) => { const [c, x, z, e, pie] = L2[i]; o.position.set(x, -e * pie, z); o.rotation.y = -x * 0.012; o.scale.set(e * (i % 3 ? 1 : -1), e, 1); return c > 5 ? '#fff' : ['#ffffff', '#eef6e6', '#e2eedc'][i % 3] })
    const som = m.lienzo(64, 64, (g) => mancha(g, 32, 32, 32, { canon: '#5a2c12', nieve: '#5a7aa0', otono: '#5c4c08' }[nombre] || '#083c18', 'd0')), oscuros = L2.filter((x) => x[0] !== 7); copias(m.geo.plano, new T.MeshBasicMaterial({ map: som, transparent: true, depthWrite: false, opacity: 0.55 }), oscuros.length, (o, i) => { const [c, x, z, e] = oscuros[i]; o.position.set(x + e * 0.1, 0.02, z + 0.1); o.rotation.x = -Math.PI / 2; o.scale.set(e * (c < 4 ? 0.74 : 0.95), e * (c < 4 ? 0.3 : 0.34), 1) })
  }
  if (D.valla) { const madera = L('#fff'), X = (i) => -15.4 + i * 1.4, Z = (x) => -9.4 - 0.012 * x * x; copias(new T.BoxGeometry(0.17, 1.15, 0.17), madera, 23, (o, i) => { o.position.set(X(i), 0.55, Z(X(i))); return i % 2 ? '#f3e2bd' : '#e6d1a6' }, true); copias(new T.BoxGeometry(1.5, 0.13, 0.08), madera, 44, (o, i) => { const k = i >> 1, a = X(k), b = X(k + 1); o.position.set((a + b) / 2, i % 2 ? 0.44 : 0.83, (Z(a) + Z(b)) / 2 + 0.09); o.rotation.y = -Math.atan2(Z(b) - Z(a), b - a); return i % 2 ? '#dcc497' : '#efdcb4' }, true) }

  // Lo que flota en el aire: hojas, copos o motas de luz. Lo mueve la tarjeta gráfica en una sola orden.
  { const [forma, color, cuantos] = D.cae, n = Math.round(cuantos * Math.max(0.5, q.adorno)), g = new T.PlaneGeometry(1, 1), p = new Float32Array(n * 4).map(() => Math.random()); g.setAttribute('aP', new T.InstancedBufferAttribute(p, 4))
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: m.tiempo, uC: { value: new T.Color(color) } }, vertexShader: `attribute vec4 aP;uniform float uT;varying vec2 v;varying float vl;
void main(){v=uv;vec3 B=vec3(18.,6.5,16.),V=vec3(${forma === 'mota' ? '.12,.1,.05' : forma === 'copo' ? '-.35,-.75,.1' : '-.8,-.5,.25'});vec3 c=mod(aP.xyz*B+V*uT*(.6+.8*aP.w),B)-vec3(9.,0.,11.);c.x+=sin(uT*(.7+aP.w)+aP.w*30.)*.5;float a=uT*(1.+aP.w*1.6)+aP.w*20.;vec2 q=position.xy*${forma === 'hoja' ? '.17' : forma === 'copo' ? '.075' : '.09'}*(.7+.6*aP.x);${forma === 'hoja' ? 'q.x*=.35+.65*abs(cos(a));q=mat2(cos(a*.5),sin(a*.5),-sin(a*.5),cos(a*.5))*q;' : ''}vl=${forma === 'mota' ? '.5+.5*sin(a*1.3)' : '1.'};vec4 mv=modelViewMatrix*vec4(c,1.);mv.xy+=q;gl_Position=projectionMatrix*mv;}`, fragmentShader: `uniform vec3 uC;varying vec2 v;varying float vl;void main(){vec2 p=v-.5;float a=${forma === 'hoja' ? 'smoothstep(.5,.44,length(vec2(p.x*1.9*(1.+p.y*.7),p.y)))' : forma === 'copo' ? 'smoothstep(.5,.2,length(p))*.9' : 'pow(max(0.,1.-length(p)*2.),1.6)'};gl_FragColor=vec4(uC*(1.${forma === 'hoja' ? '-.25*step(0.,p.x)' : ''}),a*vl);
#include <colorspace_fragment>
}` }), o = new T.InstancedMesh(g, mat, n), id = new T.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, id); o.frustumCulled = false; o.renderOrder = 2; escena.add(o) }

  if (!sala && !D.gruta) m.adornos.push((dt, t) => { banda.offset.x = t * 0.0004 })
  m.radioSuelo = 18; m.sitioSol = [-7, 13, -40]; m.brumaMin = [13, 46]; if (!sala) m.radioFondo = RT - 0.6; ambiente(m)

  // Los entrenadores están siempre, detrás de sus Pokémon y sin tapar a nadie: el sitio exacto lo busca situa() según quién haya en el campo.
  m.aRatos = true; m.entrenadores = entrenadores(m, { ...P.entrena, talla: op.ancho ? 1.42 : 1.28, aRatos: true }); m.sitioEntrena = [...P.entrena.p, op.ancho ? 1.42 : 1.28]

  // ---- Cámara: casi fija. Acompaña un poco al que actúa, se acerca al golpe y vuelve. Nunca gira ni corta ----
  const casa = new T.Vector3(), mira = new T.Vector3(), ojo = new T.Vector3(), blanco = new T.Vector3(); let foco = null, cerca = 0, hacia = 0, rap = 4, desde = 0, dura = 9, lado = 0 /* se aparta hacia fuera para que quien lanza no tape lo que lanza */
  m.encuadra = (w, h) => { const r = w / h, alto = lim((1.05 - r) / 0.5, 0, 1); if (op.ancho) { const e = lim((1.78 - r) / 0.8, 0, 1); m.camara.fov = 36 + 10 * e; casa.set(0.3, 2.35, 10.95 + 0.8 * e); mira.set(0.25, 1.5, -1.4); if (r > 1.95) { casa.set(0.35, 2.25, 9.5); mira.set(0.3, 1.32, -1.4) } /* móvil tumbado: sobra ancho, así que más cerca */ } else { m.camara.fov = 40 + 8 * alto; casa.set(0.1, 2.7 + 0.5 * alto, 8.6 + 1.7 * alto); mira.set(0, 1.42, -1.4); if (r > 1.3) { casa.set(0.6, 2.7, 7.8); m.camara.fov = 36 } } }
  // Menos perspectiva: desde más lejos y con el plano más cerrado, los rivales se ven casi tan grandes como los tuyos.
  { const e = m.encuadra, L = op.ancho ? 0.76 : 0.8; m.encuadra = (w, h) => { e(w, h); const f = m.camara.fov, g = f * L, k = Math.tan((f * Math.PI) / 360) / Math.tan((g * Math.PI) / 360); m.camara.fov = g; casa.sub(mira).multiplyScalar(k * 0.94).add(mira) } }
  // [cuánto se acerca, cuánto mira hacia él, rapidez, cuánto dura]
  const PLANOS = { entra: [0.09, 0.21, 4, 0.85], gana: [0.1, 0.3, 3, 2], area: [-0.06, 0, 4, 1], critico: [0.22, 0.4, 10, 0.34], prepara: [0.04, 0.12, 3.5, 9], viaje: [0.05, 0.14, 4, 9], lanza: [0.04, 0.12, 4, 9], impacto: [0.24, 0.4, 9, 0.5], cae: [0.13, 0.26, 3.5, 1.4], mega: [0.24, 0.42, 4, 9], apoyo: [0.07, 0.16, 4, 0.8], retira: [0.05, 0.12, 4, 9] }, F = op.ancho ? 1.5 : 1
  m.flanco = 0.72; m.bolaTam = 0.82
  let destino = null
  m.plano = (que, a, o, e, critico) => {
    const area = (que === 'prepara' || que === 'lanza') && ['suelo', 'estallido'].includes(e)
    destino = !area && que === 'lanza' ? o : null
    if (area) que = 'area'
    const p = PLANOS[critico ? 'critico' : que]
    if (!p || !a) { foco = null; rap = 3; lado = 0; return }
    if (que === 'prepara' || que === 'lanza') lado = a.pos[0] === 'p' && e && !CONTACTO.has(e) ? (a.pos === 'p0' ? -1 : 1) : 0
    else if (que !== 'impacto') lado = 0
    foco = a; [cerca, hacia, rap, dura] = p
    cerca *= F
    if (a.pos[0] === 'p') cerca *= 0.6
    desde = m.tiempo.value
  }
  let primero = true, vuelo = null
  // Entrada: la cámara baja del cielo al campo.
  m.vuela = (fin) => { vuelo = { t: m.tiempo.value, fin }; return '' }
  m.aterriza = () => { const f = vuelo?.fin; vuelo = null; f?.() }
  // La cámara de reposo se ajusta sola a quien haya en el campo: enteros, centrados y sin taparse.
  let sello = '', reposo = null
  const G = op.ancho ? [0, -0.07, 0.07, -0.14, 0.14, 0.2] : [0, -0.06, 0.06, 0.12, -0.12], A = op.ancho ? [0, -0.9, 0.9, 1.8] : [0, 0.9, 1.9, 2.9]
  m.mueveCamara = (dt, t) => {
    const ya = m.sello(); if (ya !== sello || !reposo) { sello = ya; reposo = m.reposo = m.encuadre(casa, mira, m.camara.fov, { giros: G, alzas: A, lejos: [op.ancho ? 0.82 : 0.96, 1.42], ...m.zona }) }
    ojo.copy(reposo.ojo); blanco.copy(reposo.blanco)
    if (vuelo && m.quieto) m.aterriza()
    if (vuelo) { const k = Math.max(0, Math.min(1, (t - vuelo.t) / 2.6)), s = 1 - (1 - k) ** 3; ojo.x += 3.4 * (1 - s); ojo.y += 1.6 * (1 - s); blanco.y += 5.2 * (1 - s); blanco.x -= 2.5 * (1 - s); m.ojo.copy(ojo); m.blanco.copy(blanco); primero = false; if (k === 1) m.aterriza(); return }
    if (!m.quieto) { ojo.x += Math.sin(t * 0.25) * (op.ancho ? 0.28 : 0.14); ojo.y += Math.sin(t * 0.17) * 0.06; if (lado) { ojo.x += lado * (op.ancho ? 1.6 : 2.6); ojo.y += op.ancho ? 0.4 : 0.9 } if (foco && t - desde < dura) { const c = foco.centro(0.5); if (destino) c.lerp(destino.centro(0.5), lim((t - desde) * 2.3, 0, 1)); if (cerca < 0) { ojo.z -= cerca * 9; ojo.y -= cerca * 5 } else { blanco.lerp(c, hacia); ojo.lerp(c, cerca); if (op.ancho && foco.pos[0] === 'r') { ojo.x += cerca * 3.4; ojo.y += cerca * 2.6 } /* rodea a los tuyos: ninguno se cruza por delante */ } } else if (foco) rap = 3.2 }
    if (!m.quieto && !foco) { ojo.y += m.vistaCampo * 0.55; ojo.z += m.vistaCampo * 0.4 }
    if (primero || m.quieto) { m.corta(ojo, blanco); primero = false }
    m.lleva(dt, ojo, blanco, rap)
  }
  return m
}
