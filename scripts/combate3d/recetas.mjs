// Recetas de retinta.mjs. Coordenadas: las del modelo sin postura, de -1 a 1 (su lado mayor).
const luz = (c, t, base = 200) => { const l = Math.max(...c) / base; return t.map((x) => Math.min(255, x * l)) }, cerca = (x, y, z, L, r) => L.some((o) => Math.hypot(x - o[0], y - o[1], z - o[2]) < r)
const gota = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#d9355c"/><circle cx="${x}" cy="${y}" r="5.4" fill="#fff"/><circle cx="${x}" cy="${y}" r="2.6" fill="#d9355c"/>`
const rendija = (x, y) => `<rect width="100" height="100" fill="#f6c846"/><ellipse cx="${x}" cy="${y}" rx="8" ry="24" fill="#15110f"/>`
// Malamar: las manchas de luz de la barriga, por parejas.
const luces = [[36, 31, 9, 9], [38, 49, 7.5, 7], [42, 64, 5, 4.5]].map(([x, y, a, b]) => [x, 100 - x].map((c) => `<ellipse cx="${c}" cy="${y}" rx="${a}" ry="${b}" fill="#f4eba0"/><ellipse cx="${c}" cy="${y}" rx="${a * 0.68}" ry="${b * 0.72}" fill="#fffbe0"/>`).join('')).join('') + [1, -1].map((s) => `<path d="M${50 + 5 * s} 17 L${50 + 26 * s} 13 L${50 + 24 * s} 18 L${50 + 6 * s} 21 Z" fill="#f4eba0"/>`).join('')
const PARPADOS = new Set('x13,x14,x15,x16,x17,x18,x19,x20,x21,x22'.split(','))
// Curva por tramos: [sitio, grados] …
const tramos = (...P) => (s) => { let k = 0; while (k < P.length - 2 && s > P[k + 1][0]) k++; const [a, b] = [P[k], P[k + 1]], u = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))), w = u * u * (3 - 2 * u); return ((a[1] + (b[1] - a[1]) * w) * Math.PI) / 180 }
// Mezcla hacia el rosa de Mega-Gengar, sin perder las sombras de su textura.
const rosa = (c, k) => { const q = Math.min(1, Math.max(0, k)), l = 0.75 + Math.max(...c) / 420; return q ? [214, 40, 128].map((x, i) => Math.min(255, c[i] * (1 - q) + x * l * q)) : null }
export const RECETAS = {
  // Llevaban encima de la pupila una capa con el ojo cerrado.
  Slowbro: { quita: { 2: () => true, 3: () => true } },
  'Slowbro-Galar': { quita: { 7: () => true } },
  Archaludon: { quita: { 3: () => true } }, // unas esquirlas sueltas por el suelo
  // Un trozo de arroz se quedaba delante, sin tocar el resto.
  ...Object.fromEntries(['Tatsugiri', 'Tatsugiri-Droopy', 'Tatsugiri-Stretchy'].map((n) => [n, { arrima: [{ malla: 0, isla: (c) => c.mn[2] > 0.6 && c.mx[2] < 0.9, mueve: [0, 0.03, -0.3] }] }])),
  // Las manos, los pies y la cola acaban en rosa, como en su dibujo.
  'Gengar-Mega': { soloNormal: true, 2: (p) => rosa(p.c, (-0.3 - p.y) / 0.25), 3: (p) => (Math.abs(p.x) > 0.26 ? rosa(p.c, (Math.abs(p.x) - 0.5) / 0.4) : p.y < -0.3 || p.z < -0.25 ? rosa(p.c, Math.max((-0.36 - p.y) / 0.2, (-0.25 - p.z) / 0.35)) : null) },
  // El tórax colgaba del abdomen y se le veía suelto: va con la cabeza, pegado a la nuca.
  'Beedrill-Mega': { rigido: [[0, 'torso'], [4, 'm7'], [4, 'm8']].map(([malla, de]) => ({ malla, de, a: 'cabeza', si: () => true, mueve: [0, 0.06, 0.08] })) },
  Rotom: { quitaIsla: { 3: (c) => c.mn[2] < -0.5 }, centra: true }, // un rayo larguísimo le salía por detrás
  'Rotom-Frost': { quitaIsla: { 4: (c) => c.n < 250 } }, // el borde de las puertas le cruzaba la cara
  'Rotom-Heat': { quita: { 1: (x, y, z) => z > 0.08 } }, // el borde atravesaba la puerta del horno
  'Barbaracle-Mega': { arrima: [{ malla: 5, isla: (c) => c.mn[1] < -0.3 && c.mn[1] > -0.5, mueve: [0.1, 0.1, 0] }] }, // los dos brazos de abajo no llegaban al cuerpo
  Swampert: { soloNormal: true, 1: (p) => (p.h !== 'mandibula' && p.c[0] > 170 && p.c[0] - p.c[2] > 60 ? luz(p.c, [250, 158, 48], 240) : null), ...Object.fromEntries([2, 3].map((k) => [k, (p) => (p.c[0] > 180 && p.c[1] < 170 ? luz(p.c, [250, 158, 48], 240) : null)])) },
  'Indeedee-F': { 0: (p) => (Math.abs(p.x) > 0.29 && p.y > 0.4 && Math.max(...p.c) > 128 ? luz(p.c, [168, 160, 196], Math.max(Math.max(...p.c), 190)) : null) },
  // El puerro y el escudo se doblaban al inclinarse: van rígidos, con el cuerpo.
  'Sirfetch’d': { rigido: ['torso', 'cabeza'].map((de) => ({ malla: 0, de, a: 'pelvis', si: (x) => Math.abs(x) > 0.42 })) },
  Inteleon: { riza: [{ malla: 2, huesos: ['m1', 'm2', 'x18', 'x24', 'x37', 'x38', 'x39', 'x40'], de: [-0.13, -0.06, 0.5], hasta: [0.5, -0.62, -1], arriba: [0, 0, 1], angulo: tramos([0, -61], [0.35, -127], [0.62, -210], [0.82, -222], [1, -452]) }] },
  Cofagrigus: { ondula: [{ malla: 3, desde: 0.13, hasta: 0.74, alto: 0.05, vueltas: 1, reves: 0 }] },
  Pawmot: { rigido: [{ malla: 0, de: 'torso', a: 'cabeza', si: (x, y, z) => y > -0.03 && z > 0.22 }] },
  Ceruledge: { separa: [{ malla: 0, huesos: ['m1', 'x19', 'x20', 'x25'], color: [122, 160, 255] }] }, // el penacho venía en negro
  Tsareena: { gira: true }, Decidueye: { gira: true }, // su esqueleto venía en otro sitio
  // Venían con los párpados cerrados sobre los ojos.
  Swalot: { quita: { 0: (x, y, z) => cerca(x, y, z, [[0.334, 0.623, 0.55], [-0.204, 0.632, 0.597]], 0.042) } },
  Indeedee: { quita: { 0: (x, y, z, h) => PARPADOS.has(h) } },
  Toxicroak: { 1: (p) => (Math.min(...p.c) > 90 ? luz(p.c, [255, 205, 20], 255) : null) },
  'Charizard-Mega-X': { soloNormal: true, 2: (p) => (p.c[2] - p.c[0] > 12 && p.c[2] < 130 ? luz(p.c, [22, 112, 196], 92) : null) },
  Trevenant: { dibuja: { 4: gota(25, 30.5) + gota(75, 30.5) + gota(25, 80.5) } },
  Bastiodon: { separa: [{ malla: 2, todo: true, svg: rendija(42, 62) }, { malla: 3, todo: true, svg: rendija(58, 62) }] },
  'Squawkabilly-Yellow': { 0: (p) => (p.c[1] > p.c[0] - 4 && p.c[1] > p.c[2] + 25 ? luz(p.c, [240, 200, 60], 230) : null) },
  Basculegion: { 1: (p) => (p.c[0] > p.c[1] + 40 ? luz(p.c, [246, 30, 118], 255) : null), 2: (p) => (p.c[0] > p.c[1] + 60 && p.c[0] > 200 ? luz(p.c, [246, 30, 118], 250) : null), separa: [{ malla: 2, huesos: ['x6', 'x7', 'm6', 'm7', 'x9', 'x13', 'x1', 'm3'], color: [232, 238, 240] }] },
  'Dragalge-Mega': { separa: [6, 2].map((malla) => ({ malla, isla: (c) => c.mx[1] > 0.5 && c.mn[1] < 0.5 && c.mx[0] - c.mn[0] < 0.4, color: [138, 152, 92] })) },
  Malamar: { separa: [{ malla: 3, huesos: ['raiz', 'pelvis', 'torso', 'pecho', 'cola1'], svg: `<rect width="100" height="100" fill="#b9c6e6"/>` + luces }] },
}
export const RECETAS_3DS = {
  Blaziken: { soloNormal: true, 2: (p) => (['x2', 'x3', 'x7', 'x8', 'm3', 'm4', 'x1'].includes(p.h) && p.c[0] > 190 && p.c[1] > 160 ? luz(p.c, [250, 192, 52], 245) : null) },
}
