// Los dos entrenadores, al fondo de su lado, con el aspecto del avatar de cada perfil. Son figuras propias: un cuerpo común con otra ropa, pelo y gorra.
// Los que no están en la lista salen como silueta con su nombre, sin inventarles un aspecto.
// Cada uno: piel, pelo, forma del pelo, ropa, detalles, pantalón y complementos (g gorra, s sombrero, b bata o capa, f falda, c cinta).
// Pelo: 0 corto, 1 largo, 2 coleta, 3 de punta, 4 moño, 5 rizado, 6 calvo.
const A = '#f0c8a4', B = '#d9a077', C = '#8a5a3a'
const ASPECTO = {
  red: [A, '#4a2c18', 0, '#c8332e', '#f4f1ea', '#34568f', 'g'], blue: [A, '#a8662c', 3, '#4a3a6a', '#f0d060', '#5a4a8a', ''], leaf: [A, '#7a4a28', 1, '#6ab8d8', '#f4f1ea', '#d8483a', 'gf'], yellow: [A, '#e8c04a', 2, '#e8a83a', '#6a4a2a', '#3a3a4a', 's'],
  ethan: [A, '#1f1a1c', 0, '#d8402e', '#f0c840', '#3a3a3a', 'g'], lyra: [A, '#6a3e22', 2, '#d8402e', '#f4f1ea', '#4a78c0', 's'], kris: [A, '#4a7ad0', 2, '#f0d050', '#e85a5a', '#f4f1ea', 'g'], silver: [A, '#a82f34', 1, '#3a3a5a', '#7a7a9a', '#4a4a6a', ''],
  brendan: [A, '#4a2c1c', 0, '#d8483a', '#f4f1ea', '#2f3440', 'g'], may: [A, '#7a4a26', 2, '#d8483a', '#3f8a5a', '#2f3a5a', 'c'], wally: [A, '#7ab86a', 0, '#f4f1ea', '#7ab86a', '#6a7a5a', ''],
  lucas: [A, '#2f3a5a', 0, '#3a62a8', '#c8332e', '#4a4a5a', 'g'], dawn: [A, '#2f3f78', 1, '#2f2f3a', '#e87aa0', '#e87aa0', 'sf'], barry: [A, '#e8b84a', 3, '#e88a3a', '#f4f1ea', '#5a5a4a', ''],
  hilbert: [A, '#5a3a22', 3, '#3f78b0', '#c8332e', '#4a4a4a', 'g'], hilda: [A, '#5a3a22', 2, '#2f2f34', '#e87aa0', '#7ab0d0', 'g'], n: [A, '#5aa86a', 1, '#f4f1ea', '#2f2f34', '#c0ae8a', 'g'], nate: [A, '#5a3a22', 3, '#3f78c0', '#c8332e', '#e8b84a', 'g'], rosa: [A, '#6a3e22', 4, '#3f98c8', '#f0d050', '#e85a7a', 'gf'],
  calem: [A, '#3a2a24', 0, '#3a5a9a', '#c8332e', '#2f2f3a', 'g'], serena: [A, '#d8a85a', 2, '#2f2f34', '#e85a6a', '#c8332e', 'sf'], elio: [B, '#1f1a1c', 0, '#4a88c8', '#f4f1ea', '#3f6a78', 'g'], selene: [B, '#2f2422', 0, '#f0d060', '#d8483a', '#4a8a5a', 's'], lillie: [A, '#f0dc90', 2, '#f8f4f0', '#8ac0e8', '#f8f4f0', 'f'], gladion: [A, '#f0dc90', 0, '#2f2f34', '#c8332e', '#3a3a40', ''],
  victor: [A, '#5a3a22', 0, '#6a7a8a', '#3f8a5a', '#3a4a6a', 's'], gloria: [A, '#6a3e22', 0, '#8a8a92', '#e85a8a', '#e85a8a', 'sf'], hop: [B, '#3a2f5a', 3, '#5a78b0', '#f4f1ea', '#3a3a5a', ''], marnie: [A, '#1f1a22', 2, '#2f2a34', '#e85aa0', '#e85aa0', 'f'], bede: [A, '#f0ead8', 5, '#c878b0', '#f4f1ea', '#8a5aa0', 'b'],
  florian: [A, '#6a3e22', 0, '#6a4aa0', '#e8a83a', '#4a4a4a', 'g'], juliana: [A, '#6a3e22', 2, '#6a4aa0', '#e8a83a', '#4a4a4a', 'g'], nemona: [B, '#2f4a3a', 2, '#f4f1ea', '#e87a3a', '#6a4aa0', 'c'], arven: [A, '#d8b070', 1, '#c89a5a', '#6a8a5a', '#4a5a6a', ''], penny: [A, '#c84a5a', 0, '#5a8ac8', '#e87aa0', '#3a3a4a', ''], kieran: [A, '#2f2a44', 0, '#4a5a9a', '#f0d060', '#3a3a5a', 'c'], carmine: [A, '#a82f3a', 1, '#4a5a9a', '#f0d060', '#2f2a34', 'c'], rei: [A, '#2f3a5a', 0, '#3a5a9a', '#c8332e', '#c0ae8a', 's'], akari: [A, '#2f3a5a', 2, '#3a5a9a', '#c8332e', '#c0ae8a', 'c'], liko: [A, '#2f3a6a', 2, '#6aa0d8', '#f0d060', '#4a4a7a', ''], ash: [A, '#1f1a1c', 3, '#3f78c0', '#c8332e', '#4a6a9a', 'g'],
  brock: [B, '#3a2a20', 3, '#e87a3a', '#4a7a4a', '#6a5a3a', ''], misty: [A, '#e87a3a', 2, '#f0d050', '#d8483a', '#5a9ad8', ''], ltsurge: [A, '#f0d050', 3, '#6a8a4a', '#3a3a2a', '#4a5a3a', ''], erika: [A, '#1f2a24', 1, '#e8b84a', '#c84a3a', '#c84a3a', 'cf'], sabrina: [A, '#2f3a34', 1, '#c84a6a', '#2f2f34', '#f4f1ea', ''], giovanni: [A, '#2f2422', 0, '#d8702e', '#2f2f34', '#c8602a', 'b'], falkner: [A, '#3a4a9a', 0, '#4a5ab0', '#8ac0e8', '#3a3a5a', ''], whitney: [A, '#e88aa0', 2, '#f4f1ea', '#e85a7a', '#5a78c0', ''], morty: [A, '#e8c85a', 0, '#4a3a6a', '#c84a4a', '#f4f1ea', 'c'], jasmine: [A, '#a8703a', 2, '#8ac0d8', '#e87a4a', '#8ac0d8', 'f'], clair: [A, '#4a9ac8', 2, '#3a6aa8', '#2f2f44', '#3a6aa8', 'b'],
  roxanne: [A, '#3a2a28', 2, '#5a5a74', '#c84a5a', '#e88aa0', 'f'], flannery: [A, '#d8402e', 2, '#2f2f34', '#e87a3a', '#5a6a8a', ''], winona: [A, '#b89ad8', 1, '#8ac0e8', '#f4f1ea', '#8ac0e8', 's'], juan: [A, '#4a3a4a', 1, '#6a4aa0', '#f4f1ea', '#4a6ab0', 'b'], wallace: [A, '#4ab8a8', 0, '#f4f1ea', '#6a4aa0', '#5a9ac0', 'sb'], steven: [A, '#b8d0e0', 3, '#2f2f3a', '#c8332e', '#2f2f3a', ''],
  roark: [A, '#a8343a', 0, '#8a8a90', '#c8332e', '#c0ae8a', 's'], gardenia: [A, '#e8a04a', 0, '#4a8a4a', '#2f2f34', '#c89a5a', ''], maylene: [A, '#e88aa8', 0, '#5a9ad8', '#f4f1ea', '#5a9ad8', 'c'], candice: [A, '#2f2a34', 2, '#f4f1ea', '#5a8ac8', '#a87a4a', 'f'], volkner: [A, '#f0d860', 3, '#3a5aa0', '#f0d050', '#2f2f3a', ''], cynthia: [A, '#f0dc88', 1, '#1f1c24', '#4a4460', '#1f1c24', 'b'], flint: [A, '#d8402e', 5, '#f0c840', '#c8332e', '#c8602a', ''], lucian: [A, '#7a5ab0', 1, '#8a3a4a', '#f4f1ea', '#8a3a4a', ''],
  cilan: [A, '#6ab85a', 0, '#2f3a34', '#f4f1ea', '#2f2f34', ''], lenora: [C, '#2f4a5a', 5, '#f4f1ea', '#4a8a8a', '#c86a4a', ''], elesa: [A, '#f0d860', 0, '#2f2f34', '#f0d050', '#2f2f34', 'b'], skyla: [A, '#c84a5a', 4, '#5aa0d8', '#f4f1ea', '#5aa0d8', ''], iris: [C, '#5a3a8a', 1, '#e8a8c0', '#f0d060', '#f4f1ea', 'f'], alder: [B, '#d86a3a', 3, '#e8d8b0', '#c8332e', '#e8d8b0', 'b'], grimsley: [A, '#2f3a5a', 0, '#2f2f34', '#f0d050', '#2f2f34', ''], caitlin: [A, '#f0d890', 1, '#f4e8f0', '#e87aa0', '#f4e8f0', 'f'], shauntal: [A, '#6a4a7a', 0, '#7a4a8a', '#f0a050', '#5a3a6a', 'f'], ghetsis: [A, '#a8c0a0', 1, '#5a4a7a', '#f0d060', '#5a4a7a', 'b'], colress: [A, '#f0dc88', 3, '#f4f1ea', '#5a9ad8', '#2f2f34', 'b'],
  korrina: [A, '#f0dc90', 2, '#f4f1ea', '#c8332e', '#2f3a4a', 's'], clemont: [A, '#f0d050', 0, '#4a88c8', '#f0d050', '#4a88c8', ''], valerie: [A, '#2f2a34', 1, '#e88ab8', '#f0d060', '#e88ab8', 'f'], diantha: [A, '#4a3a34', 4, '#f8f4f0', '#b0c8d8', '#f8f4f0', 'b'], lysandre: [A, '#d86a2a', 3, '#2f2f34', '#c8332e', '#2f2f34', 'b'], az: [A, '#d8d4c8', 1, '#6a5a4a', '#8a3a3a', '#5a4a3a', 'b'],
  kukui: [B, '#2f2a28', 4, '#f4f1ea', '#5a9ad8', '#6a8a9a', 'gb'], guzma: [A, '#f4f1ea', 5, '#2f2f34', '#f0d050', '#4a4a50', ''], lusamine: [A, '#f0dc90', 1, '#f8f4f0', '#f0d060', '#f8f4f0', 'f'], acerola: [B, '#7a5ab8', 0, '#5a4a7a', '#e8a84a', '#5a4a7a', 'f'], mallow: [B, '#4a9a5a', 2, '#e87aa0', '#f4f1ea', '#5a7ab0', 'c'], lana: [B, '#3a68b0', 0, '#f4f1ea', '#5aa0d8', '#3a5a9a', ''], kiawe: [C, '#2f2422', 3, C, '#d8402e', '#3a5a4a', ''], hau: [B, '#2f5a3a', 4, '#2f2f34', '#e8a03a', '#d8703a', ''], hala: [B, '#e8e4dc', 4, '#f0c840', '#3a5a9a', '#3a5a9a', 'b'],
  leon: [B, '#5a3a8a', 1, '#2f3440', '#c8332e', '#f4f1ea', 'gb'], raihan: [C, '#2f2a28', 4, '#e87a3a', '#3a5ab0', '#2f2f34', 'c'], nessa: [C, '#2f3a6a', 1, '#f4f1ea', '#5ac0d8', '#e87a4a', ''], milo: [B, '#e8a060', 0, '#6ab85a', '#f4f1ea', '#f4f1ea', 's'], bea: [B, '#b8b0a8', 0, '#2f2f34', '#e87a3a', '#f4f1ea', 'c'], piers: [A, '#2f2a34', 2, '#f4f1ea', '#e85aa0', '#2f2a34', 'b'], melony: [A, '#e8eef4', 1, '#f4f1ea', '#5a9ad8', '#c8d8e8', 'b'], rose: [B, '#3a2f2a', 0, '#5a5a62', '#c8332e', '#5a5a62', ''], oleana: [A, '#e8c87a', 1, '#c84a5a', '#f4f1ea', '#c84a5a', ''], sonia: [A, '#e88a4a', 2, '#e8dcc8', '#4a8a7a', '#4a8a7a', 'b'],
  iono: [A, '#8ad8e8', 1, '#f0d050', '#e87aa0', '#f0d050', 'b'], grusha: [A, '#8ac8e8', 1, '#d8ecf4', '#f0d050', '#5a8ac0', 'c'], larry: [A, '#3a3a40', 0, '#5a5a62', '#c8c4ba', '#4a4a52', ''], brassius: [A, '#5a8a4a', 3, '#3a3a34', '#7ab85a', '#5a4a3a', ''], tulip: [B, '#3a2f5a', 4, '#c85ab0', '#5ad0c0', '#3a3a5a', ''], geeta: [B, '#2f3a6a', 1, '#3a3a48', '#f0d050', '#2f2f3a', ''], rika: [B, '#3a6a4a', 2, '#f4f1ea', '#2f2f34', '#2f2f34', ''], poppy: [A, '#5a3a5a', 2, '#5a8ac0', '#f0a0c0', '#5a8ac0', 'f'], lacey: [A, '#f0a0c0', 2, '#f8e8f0', '#8ac0e8', '#f8e8f0', 'f'], drayton: [B, '#d8d0c0', 1, '#3a4a9a', '#f0d060', '#3a3a4a', ''], volo: [A, '#f0dc88', 1, '#5a88b8', '#f0d060', '#c0ae8a', 's'], giacomo: [B, '#2f2a34', 0, '#2f2f34', '#e85a4a', '#4a4a5a', 'g'],
  oak: [A, '#a89a8a', 0, '#f8f6f2', '#c8332e', '#c0ae8a', 'b'], elm: [A, '#7a5a3a', 0, '#f8f6f2', '#5a8a5a', '#8a7a5a', 'b'], birch: [A, '#6a4a2a', 5, '#f8f6f2', '#5a78a0', '#8a7a4a', 'b'], rowan: [A, '#e8e4dc', 0, '#5a4a3a', '#5a8ac0', '#4a3a34', 'b'], juniper: [A, '#b88a5a', 4, '#f8f6f2', '#6ab85a', '#4a6a4a', 'b'], sycamore: [A, '#2f2a34', 5, '#f8f6f2', '#5a5ac0', '#3a3a4a', 'b'], sada: [B, '#4a2f24', 1, '#f8f6f2', '#8a4a3a', '#6a4a34', 'b'], turo: [A, '#3a3a40', 0, '#f8f6f2', '#7a4ac0', '#3a3a5a', 'b'],
  scientist: [A, '#4a3a34', 0, '#f8f6f2', '#5a8ac0', '#4a4a5a', 'b'], scientistf: [A, '#4a3a34', 2, '#f8f6f2', '#e87aa0', '#4a4a5a', 'b'], youngster: [A, '#3a2a20', 0, '#f0c840', '#5a8ac0', '#5a78a0', 'g'], lass: [A, '#8a5a34', 2, '#f4f1ea', '#5a78c0', '#c84a5a', 'f'], acetrainer: [A, '#3a4a8a', 0, '#3a5aa0', '#f4f1ea', '#2f3a5a', ''], acetrainerf: [A, '#8a3a3a', 1, '#c84a5a', '#f4f1ea', '#3a3a4a', 'f'], blackbelt: [B, '#2f2422', 0, '#f4f1ea', '#2f2f34', '#f4f1ea', 'c'], teamrocket: [A, '#c84a8a', 1, '#f4f1ea', '#c8332e', '#f4f1ea', ''], rocketgrunt: [A, '#2f2422', 0, '#26242a', '#c8332e', '#26242a', 'g'], rocketgruntf: [A, '#d86a4a', 1, '#26242a', '#c8332e', '#26242a', 'gf'],
}
const SILUETA = ['#2a2440', '#1c1830', 0, '#2a2440', '#4a3f78', '#1c1830', '']
export const conocido = (a) => ASPECTO[String(a || '').replace(/-(gen\d.*|[a-z]|anime|kalos|pink)$/, '')]

export function entrenadores(T, m, neon) {
  const V = (x, y) => new T.Vector2(x, y), e = {}
  function hace(lado, avatar, nombre) {
    const viejo = e[lado]; if (viejo) { m.escena.remove(viejo.g); viejo.g.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose() } }) }
    const c = conocido(avatar), [piel0, pelo0, forma, ropa0, toque0, pant0, extra] = c || SILUETA, z = lado === 'p' ? 8.9 : -9.1, color = lado === 'p' ? '#bdf04f' : '#ff5a7a'
    const S = (k, r = 0.72) => new T.MeshStandardMaterial({ color: k, roughness: r, ...(c ? {} : { emissive: '#2a1f55', emissiveIntensity: 0.5 }) }), tiene = (x) => extra.includes(x)
    const g = new T.Group(), pieza = (geo, mat, x = 0, y = 0, zz = 0, casa = g) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, zz); o.castShadow = true; casa.add(o); return o }
    const piel = S(piel0, 0.6), ropa = S(ropa0), pant = S(pant0), pelo = S(pelo0, 0.5), toque = S(toque0), negro = S('#1a1220', 0.3)
    // Tarima con su nombre
    pieza(new T.CylinderGeometry(1.25, 1.4, 0.3, 40), S(neon ? '#241548' : '#8f6e56', 0.5), 0, 0.15).receiveShadow = true
    const aro = pieza(new T.TorusGeometry(1.27, 0.025, 6, 60), new T.MeshBasicMaterial({ color }), 0, 0.3); aro.rotation.x = Math.PI / 2; aro.castShadow = false; aro.material.color.multiplyScalar(neon ? 1.8 : 1)
    if (nombre) { const t = m.lienzo(512, 96, (q) => { q.font = '700 58px Lexend,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = 10; q.strokeStyle = '#0b0620'; q.strokeText(nombre, 256, 50, 490); q.fillStyle = '#fff'; q.fillText(nombre, 256, 50, 490) }), r = pieza(new T.PlaneGeometry(1.5, 0.28), new T.MeshBasicMaterial({ map: t, transparent: true }), 0, 0.15, 1.42); r.castShadow = false }
    const cu = new T.Group(); cu.position.y = 0.3; g.add(cu)
    for (const l of [-1, 1]) {
      const falda = tiene('f'), p = pieza(new T.CapsuleGeometry(falda ? 0.066 : 0.088, 0.6, 6, 16), falda ? piel : pant, l * 0.095, 0.44, 0, cu); p.rotation.z = l * 0.055
      const b = pieza(new T.SphereGeometry(0.1, 16, 12), toque, l * 0.125, 0.07, 0.04, cu); b.scale.set(0.9, 0.75, 1.6)
      if (falda) pieza(new T.CylinderGeometry(0.075, 0.08, 0.3, 14), S('#f4f1ea'), l * 0.12, 0.22, 0, cu)
    }
    const to = new T.Group(); to.position.y = 0.78; cu.add(to)
    if (tiene('f')) pieza(new T.LatheGeometry([V(0.16, 0.06), V(0.3, -0.27), V(0.285, -0.28), V(0.14, 0.05)], 28), pant, 0, 0, 0, to)
    const torso = pieza(new T.LatheGeometry([V(0, -0.05), V(0.155, -0.04), V(0.17, 0.05), V(0.158, 0.18), V(0.178, 0.34), V(0.172, 0.43), V(0.135, 0.5), V(0.07, 0.55), V(0.055, 0.58)], 28), ropa, 0, 0, 0, to); torso.scale.z = 0.74
    const cinto = pieza(new T.TorusGeometry(0.158, 0.02, 8, 28), negro, 0, 0.0, 0, to); cinto.rotation.x = Math.PI / 2; cinto.scale.y = 0.76
    const cuello = pieza(new T.TorusGeometry(0.075, 0.03, 10, 22), toque, 0, 0.54, 0, to); cuello.rotation.x = Math.PI / 2
    if (tiene('b')) { const capa = pieza(new T.LatheGeometry([V(0.17, 0.5), V(0.215, 0.3), V(0.205, 0.05), V(0.27, -0.42)], 28, 0.65, Math.PI * 2 - 1.3), S(ropa0), 0, 0, 0, to); capa.scale.z = 0.85; capa.material.side = T.DoubleSide; torso.material = toque }
    const cab = new T.Group(); cab.position.y = 0.6; to.add(cab)
    pieza(new T.CylinderGeometry(0.048, 0.052, 0.12, 14), piel, 0, 0, 0, cab)
    pieza(new T.SphereGeometry(0.145, 28, 20), piel, 0, 0.17, 0, cab).scale.set(0.92, 1.08, 0.95)
    if (c) for (const l of [-1, 1]) { const o = pieza(new T.SphereGeometry(0.02, 10, 8), negro, l * 0.05, 0.17, 0.128, cab); o.scale.y = 1.7; const ce = pieza(new T.BoxGeometry(0.045, 0.01, 0.01), pelo, l * 0.05, 0.225, 0.134, cab); ce.rotation.z = l * -0.12 }
    // Pelo
    const bola = (r, x, y, zz, sx = 1, sy = 1, sz = 1) => { const o = pieza(new T.SphereGeometry(r, 18, 14), pelo, x, y, zz, cab); o.scale.set(sx, sy, sz); return o }
    if (forma !== 6) {
      const pe = pieza(new T.SphereGeometry(0.162, 26, 18, 0, Math.PI * 2, 0, 1.75), pelo, 0, 0.19, -0.02, cab); pe.rotation.x = -0.38
      for (let i = -2; i < 3; i++) { const f = bola(0.045, i * 0.05, 0.285 - Math.abs(i) * 0.012, 0.115 - Math.abs(i) * 0.02, 0.85, 1.1, 0.6); f.rotation.z = -i * 0.25 } // flequillo
      if (forma === 1) { bola(0.15, 0, 0.04, -0.085, 1, 1.75, 0.6); bola(0.13, 0, -0.17, -0.1, 0.95, 1.5, 0.5) }
      if (forma === 2) { bola(0.055, 0, 0.27, -0.17); bola(0.075, 0, 0.13, -0.22, 0.9, 1.9, 0.8) }
      if (forma === 3) for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, o = pieza(new T.ConeGeometry(0.052, 0.15, 7), pelo, Math.sin(a) * 0.1, 0.31 + (i % 2) * 0.02, Math.cos(a) * 0.09 - 0.03, cab); o.rotation.set(Math.cos(a) * 0.8 - 0.25, 0, -Math.sin(a) * 0.8) }
      if (forma === 4) { bola(0.075, 0, 0.35, -0.07); if (!tiene('g')) bola(0.05, 0.13, 0.28, -0.05), bola(0.05, -0.13, 0.28, -0.05) }
      if (forma === 5) for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 0.19 + (i / 14) * 0.17; bola(0.068, Math.sin(a) * 0.13 * (1.15 - i / 22), y, Math.cos(a) * 0.12 * (1.15 - i / 22) - 0.035) }
    }
    if (tiene('g')) { const h = pieza(new T.SphereGeometry(0.17, 28, 14, 0, Math.PI * 2, 0, 1.38), ropa0 === toque0 ? toque : ropa, 0, 0.215, -0.006, cab); h.rotation.x = 0.06; const f = pieza(new T.SphereGeometry(0.1, 16, 10), toque, 0, 0.27, 0.085, cab); f.scale.set(1.05, 0.75, 0.75); const v = pieza(new T.CylinderGeometry(0.125, 0.13, 0.016, 26), toque, 0, 0.238, 0.13, cab); v.scale.z = 1.1 }
    if (tiene('s')) { const h = pieza(new T.SphereGeometry(0.175, 28, 14, 0, Math.PI * 2, 0, 1.5), toque, 0, 0.225, -0.01, cab); h.scale.y = 1.05; const v = pieza(new T.TorusGeometry(0.172, 0.022, 8, 30), ropa, 0, 0.235, -0.01, cab); v.rotation.x = Math.PI / 2 }
    if (tiene('c')) { const v = pieza(new T.TorusGeometry(0.156, 0.02, 8, 30), toque, 0, 0.245, -0.015, cab); v.rotation.x = Math.PI / 2 - 0.2 }
    const brazo = (l) => {
      const h = new T.Group(); h.position.set(l * 0.178, 0.42, 0); to.add(h)
      pieza(new T.SphereGeometry(0.066, 16, 12), ropa, 0, 0, 0, h); pieza(new T.CapsuleGeometry(0.058, 0.23, 6, 16), ropa, 0, -0.13, 0, h)
      const k = new T.Group(); k.position.y = -0.25; h.add(k)
      pieza(new T.CapsuleGeometry(0.05, 0.19, 6, 16), tiene('b') || l * (forma + 1) % 2 ? ropa : piel, 0, -0.1, 0, k); pieza(new T.CylinderGeometry(0.056, 0.054, 0.045, 16), toque, 0, -0.2, 0, k); pieza(new T.SphereGeometry(0.054, 16, 12), piel, 0, -0.265, 0, k)
      h.rotation.z = l * 0.16; return [h, k]
    }
    const I = brazo(1), D = brazo(-1)
    g.position.z = z; g.rotation.y = lado === 'p' ? Math.PI : 0; m.escena.add(g)
    e[lado] = { g, to, cab, I, D, orden: 0, gana: 0, de: avatar + '|' + nombre }
  }
  hace('p', 'red', ''); hace('r', 'blue', '')
  m.adornos.push((dt, t) => { let i = 0; for (const k in e) { const x = e[k], s = t * 1.8 + i++ * 2; x.orden = Math.max(0, x.orden - dt / 1500); const o = Math.min(1, x.orden * 3) * Math.min(1, (1 - x.orden) * 9), f = x.gana === 1 ? 1 : 0, p = x.gana === -1 ? 1 : 0
    x.to.rotation.set(0.02 * Math.sin(s) + 0.1 * o + 0.22 * p, -0.22 * o, 0); x.cab.rotation.set(0.45 * p, 0.1 * Math.sin(s * 0.4) + 0.2 * o, 0)
    x.D[0].rotation.x = -0.12 - 1.5 * o + 0.03 * Math.sin(s) - f * (2.6 + 0.15 * Math.sin(t * 9)); x.D[1].rotation.x = -0.35 * (1 - o); x.I[0].rotation.x = -0.12 - f * (2.6 + 0.15 * Math.cos(t * 9)); x.I[1].rotation.x = -0.35 } })
  return {
    manda: (lado) => { e[lado].orden = 1 },
    // Pone el avatar de cada perfil. Solo se rehace si cambia.
    viste(lado, avatar, nombre) { if (e[lado].de !== avatar + '|' + nombre) hace(lado, avatar, nombre) },
    fin(gana) { for (const k in e) e[k].gana = k === gana ? 1 : -1 },
  }
}
