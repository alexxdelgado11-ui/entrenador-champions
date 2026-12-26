// Ataques con los objetos de los propios juegos (efectos3d.glb: espadas, meteoros, rocas, púas, troncos, conchas, engranajes…). Se descargan aparte, cuando el campo ya se ve.
// Si no han llegado o fallan, cada ataque usa el efecto dibujado de firmas.js y ataques.js: aquí nunca se rompe nada.
const al = (a, b) => a + Math.random() * (b - a), TAU = 6.283
const entra = (k) => k * k, sale = (k) => 1 - (1 - k) * (1 - k)
// A distancia: [objeto, cuántos, tamaño, vueltas por segundo, separación (ms), altura del arco, tinte]
const TIROS = {
  rockblast: ['piedra', 5, 0.62, 1.6, 95, 0.7], rockthrow: ['piedra', 1, 0.9, 1.4, 0, 1], smackdown: ['piedra', 1, 0.95, 2, 0, 0.4], ancientpower: ['piedra', 6, 0.55, 1.2, 60, 0.9, '#c8a8ff'], rockwrecker: ['piedra', 1, 1.9, 1, 0, 0.5], meteorbeam: null,
  pinmissile: ['aguja', 9, 0.6, 0, 60, 0.9, '#d8f08a'], iciclespear: ['aguja', 8, 0.72, 0, 65, 0.2, '#a8ecff'], iceshard: ['aguja', 5, 0.55, 0, 45, 0.1, '#c8f6ff'], spikecannon: ['aguja', 8, 0.6, 0, 60, 0.4], barbbarrage: ['aguja', 9, 0.55, 0, 45, 0.6, '#c06af0'],
  powergem: ['cristal', 7, 0.5, 1.5, 55, 0.7], bonerush: ['hueso', 3, 1.05, 3, 110, 0.6], bonemerang: ['hueso', 2, 1.1, 3, 180, 0.9], makeitrain: ['moneda', 16, 0.42, 3, 28, 1.9], payday: ['moneda', 8, 0.42, 3, 45, 1.5], shellsidearm: ['navaja', 4, 0.5, 3, 70, 0.5, '#e8a0ff'],
  saltcure: ['cristal', 6, 0.4, 2, 50, 1.2, '#ffffff'], scaleshot: ['aguja', 9, 0.5, 0, 50, 0.4, '#a088ff'], seedbomb: ['brote', 4, 0.6, 2, 80, 1.3], geargrind: ['engranaje', 2, 1.05, 2.4, 140, 0.2, '#c8d6e4'],
}
// Al golpear de cerca: [objeto, cómo cae, tamaño, tinte]
const GOLPES = {
  leafblade: ['filo', 'tajo', 1.7], solarblade: ['filo', 'tajo', 2.4, '#ffe88a'], sacredsword: ['espada', 'tajo', 2, '#ffe9a8'], secretsword: ['espada', 'tajo', 2], bitterblade: ['espada', 'tajo', 2.1, '#ff7a4a'], kowtowcleave: ['espada', 'tajo', 2, '#8a6ab0'], behemothblade: ['espada', 'tajo', 2.6, '#a8c8ff'], psyblade: ['espada', 'tajo', 2, '#ff9ae0'], tachyoncutter: ['espada', 'tajo', 2, '#c8e0ff'],
  woodhammer: ['tronco', 'maza', 1.9], hornleech: ['cuerno', 'clava', 1.4], megahorn: ['cuerno', 'clava', 1.8, '#c8e060'], drillrun: ['taladro', 'gira', 1.3], drillpeck: ['taladro', 'gira', 1.1, '#cfe0ff'], hyperdrill: ['taladro', 'gira', 1.5], razorshell: ['navaja', 'tajo', 1.2, '#8ad4ff'],
  steelroller: ['rodillo', 'rueda', 1.7, '#b8c8d8'], steamroller: ['rodillo', 'rueda', 1.7], icehammer: ['placa', 'maza', 1.3, '#b8f0ff'], crabhammer: ['navaja', 'maza', 1.7, '#ff8a5a'], gigatonhammer: ['placa', 'maza', 2, '#ff9ac8'], stoneaxe: ['piedra', 'maza', 1.3], ceaselessedge: ['concha', 'tajo', 1.4, '#7a8aa8'],
}
export class Objetos {
  constructor(m) { this.m = m; this.piezas = null }
  llena(gltf) { this.piezas = {}; gltf.scene.children.forEach((o) => { let r = o; o.traverse((x) => { if (x.isMesh) r = x }); r.geometry.computeBoundingSphere(); this.piezas[o.name] = r }) }
  hay(n) { return !!this.piezas?.[n] }
  // Copia ligera: comparte la forma y la textura; el material es suyo para poder desvanecerlo.
  una(n, tinte) {
    const { T, oscuro } = this.m, p = this.piezas[n], b = p.material, mt = new T.MeshLambertMaterial({ map: b.map, color: tinte || b.color, side: T.DoubleSide, transparent: true, alphaTest: b.alphaTest || 0, fog: false }); if (b.map) { mt.emissive.set(tinte || '#ffffff'); mt.emissiveMap = b.map; mt.emissiveIntensity = oscuro ? 0.35 : 0.22 }
    const o = new T.Mesh(p.geometry, mt); o.castShadow = true; o.renderOrder = 2; return o
  }
  pon(o, ms, fn) { return this.m.efectos.pon(o, ms, fn, true) }
  v(x, y, z) { return new this.m.T.Vector3(x, y, z) }

  // Proyectiles. Devuelve cuándo llega el primero (ms) o 0 si no hay objeto para ese ataque.
  lanza(id, tipo, a, todos, punto, grande) {
    const { firmas: F, chispas: C, efectos: E, q } = this.m
    if (id === 'dracometeor' && this.hay('meteoro')) {
      for (const x of todos) for (let i = 0; i < 5; i++) F.luego(1 + i * 150, () => { const pie = x.grupo.position, fin = i ? this.v(pie.x + al(-1.3, 1.3), 0.3, pie.z + al(-1, 1)) : punto(x), de = fin.clone().add(this.v(al(-3.5, 3.5), 7.5, al(-2.5, 0.5))), o = this.una('piedra', '#ffb070'), g = i ? al(0.6, 0.95) : 1.5 * grande; F.cometa(tipo, de, fin, 520, i ? 1.2 : 1.9); this.pon(o, 540, (k) => { o.position.copy(de).lerp(fin, entra(Math.min(1, k * 1.04))); o.scale.setScalar(g); o.rotation.set(k * 9, k * 5, 0) }) })
      return 560
    }
    const d = TIROS[id]; if (!d || !this.hay(d[0])) return 0
    const [n, cuantos, tam, vueltas, cada, arco, tinte] = d, N = Math.max(1, Math.round(cuantos * (cuantos > 4 ? 0.4 + 0.6 * q.partes : 1))), ms = cuantos === 1 ? 460 : 380, punta = n === 'aguja'
    for (const x of todos) for (let i = 0; i < N; i++) F.luego(1 + (i * cada * cuantos) / N, () => {
      const de = a.manos().add(this.v(al(-0.45, 0.45), al(-0.2, 0.7), al(-0.2, 0.2))), fin = punto(x).add(N > 1 ? this.v(al(-0.45, 0.45), al(-0.45, 0.45), al(-0.2, 0.2)) : this.v(0, 0, 0)), o = this.una(n, tinte), g = tam * grande * (N > 3 ? al(0.75, 1.15) : 1), r = al(0, TAU), sitio = (k, p) => { p.copy(de).lerp(fin, k); p.y += Math.sin(k * Math.PI) * arco; return p }, ant = this.v(0, 0, 0); let toco = false, u = 0
      this.pon(o, ms + 220, (k, t = 0) => {
        const v = t / ms; if (v < 1) { sitio(v, o.position); o.scale.setScalar(g * Math.min(1, v * 6 + 0.2)); if (punta) { o.lookAt(sitio(Math.min(1.05, v + 0.04), ant)) } else o.rotation.set(r + (t / 1000) * vueltas * TAU, r * 2 + (t / 1000) * vueltas * 3, r); if (v - u > 0.2) { u = v; C.una(tipo, o.position, this.v(0, 0, 0), { ms: 320, tam: 0.24 * grande, crece: -0.5 }) } return }
        if (!toco) { toco = true; C.rocia(tipo, fin, { n: 5, tam: 0.24, ms: 420 }); if (n === 'piedra') this.m.temblor = Math.max(this.m.temblor, 0.05 + tam * 0.06) }
        const s = (t - ms) / 220; o.position.y = fin.y + 0.5 * Math.sin(s * 2.4) - s * 0.5; o.rotation.x += 0.2; o.scale.setScalar(g * (1 - s)); o.material.opacity = 1 - s
      })
    })
    if (id === 'powergem') E.orbe(tipo, 420, 1.1 * grande, () => [a.manos(), 1])
    return ms
  }

  // Lo que se ve en el golpe de cerca. Ya está el atacante delante: el objeto acompaña su gesto.
  golpea(id, tipo, a, o) {
    const d = GOLPES[id]; if (!d || !this.hay(d[0])) return
    const { T, efectos: E, chispas: C } = this.m, [n, como, tam, tinte] = d, x = this.una(n, tinte), g = tam * Math.max(0.75, Math.min(1.35, o.talla / 2)), c = o.centro(0.5), ej = o.grupo.position.clone().sub(a.grupo.position).setY(0).normalize(), der = this.v(-ej.z, 0, ej.x), G = new T.Group(); G.add(x); G.rotation.y = Math.atan2(ej.x, ej.z)
    if (como === 'tajo') { x.rotation.set(n === 'filo' ? 0 : 0, 0, 0); if (n === 'espada') { x.rotation.set(Math.PI / 2, 0, Math.PI / 2); x.position.z = g * 0.5 } else x.position.z = g * 0.5; x.scale.setScalar(g); const piv = new T.Group(); piv.add(G.children[0]); G.add(piv); G.position.copy(c).addScaledVector(ej, -g * 0.62).add(this.v(0, 0.35, 0)); if (n === 'filo') x.rotation.set(0, -Math.PI / 2, Math.PI / 2); this.pon(G, 560, (k) => { const s = sale(Math.min(1, Math.max(0, k - 0.12) * 1.7)); piv.rotation.set(-1.45 + 2.05 * s, 0.55 - 1.1 * s, 0); x.material.opacity = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1 }); E.filo(tipo, c.clone().addScaledVector(der, 0.8).add(this.v(0, 0.9, 0)), c.clone().addScaledVector(der, -0.8).add(this.v(0, -0.6, 0)), 260) }
    else if (como === 'maza') { x.scale.setScalar(g); this.pon(G, 620, (k) => { const s = Math.min(1, k / 0.3), y = o.alto + o.flota + g * 0.45; G.position.set(c.x, k < 0.3 ? y + 2.2 * (1 - entra(s)) : y - 0.25 * Math.sin(Math.min(1, (k - 0.3) * 4) * Math.PI), c.z).addScaledVector(ej, -0.15); x.rotation.set((1 - s) * -0.9, 0, 0); x.material.opacity = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1 }); this.m.temblor = Math.max(this.m.temblor, 0.2); this.m.firmas.grieta(o.grupo.position, { r: 1.8 }) }
    else if (como === 'gira') { x.scale.setScalar(g); this.pon(G, 560, (k, t = 0) => { G.position.copy(c).addScaledVector(ej, -g * 0.55 * (1 - 0.6 * Math.min(1, k * 2))); x.rotation.set(0, 0, t * 0.035); x.material.opacity = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1; if (Math.random() < 0.5) C.una(tipo, G.position.clone().addScaledVector(ej, g * 0.3), this.v(al(-2.5, 2.5), al(0, 2.5), al(-1, 1)), { ms: 340, tam: 0.22, peso: 5 }) }) }
    else if (como === 'rueda') { x.scale.setScalar(g); this.pon(G, 760, (k, t = 0) => { G.position.copy(c).addScaledVector(ej, -1.6 + 3.4 * k).setY(g * 0.36 + 0.3 * Math.sin(Math.min(1, k * 1.6) * Math.PI)); x.rotation.set(t * 0.014, 0, 0); x.material.opacity = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1 }); this.m.temblor = Math.max(this.m.temblor, 0.14) }
    else { x.scale.setScalar(g); this.pon(G, 480, (k) => { G.position.copy(c).addScaledVector(ej, -g * (0.8 - 0.55 * sale(Math.min(1, k * 2.4)))); x.rotation.set(0.5, 0, 0); x.material.opacity = k > 0.65 ? 1 - (k - 0.65) / 0.35 : 1 }) }
  }

  // Movimientos de estado. Devuelve true si ya lo ha dibujado.
  apoyo(id, tipo, a, otros = []) {
    if (!this.piezas) return false
    const { T, chispas: C, firmas: F, efectos: E } = this.m, pie = a.grupo.position, g = new T.Group(), r = Math.max(0.95, a.talla * 0.62)
    if (id === 'swordsdance') {
      for (let i = 0; i < 6; i++) g.add(this.una('espada')); this.pon(g, 1500, (k, t = 0) => g.children.forEach((o, i) => { const an = (i / 6) * TAU + t * 0.0055, R = r * (k > 0.78 ? 1 - (k - 0.78) * 3.4 : 1), h = a.talla * 0.62; o.position.set(pie.x + Math.cos(an) * R, pie.y + a.talla * (0.35 + 0.3 * Math.min(1, k * 2)) + 0.08 * Math.sin(t * 0.01 + i), pie.z + Math.sin(an) * R); o.rotation.set(0, -an + Math.PI / 2, 0); o.scale.setScalar(h * Math.min(1, k * 6)); o.material.opacity = Math.min(1, (1 - k) * 6) }))
      F.luego(1180, () => { this.m.onda(a.centro(0.6), '#cfe4ff', 2, 420); C.rocia('Acero', a.centro(0.7), { n: 14, fuerza: 1.4, tam: 0.3 }) }); return true
    }
    if (id === 'shellsmash') {
      const c = [this.una('concha'), this.una('concha')]; g.add(...c); const e = Math.max(a.alto, a.ancho || 1) * 1.25
      this.pon(g, 760, (k) => { const s = Math.min(1, k * 2.2); c.forEach((o, i) => { const l = i ? 1 : -1; o.scale.setScalar(e); o.rotation.y = i ? Math.PI : 0; o.position.copy(a.centro(0.5)); o.position.x += l * (1.7 * (1 - sale(s)) + e * 0.2) * (i ? -1 : 1) * -1; o.material.opacity = k > 0.92 ? 0 : 0.92 }) })
      F.luego(700, () => { this.m.temblor = Math.max(this.m.temblor, 0.16); C.rocia('Normal', a.centro(0.5), { n: 14, fuerza: 1.6, tam: 0.34 }); this.m.esquirlas?.(a.centro(0.5), e * 0.5, ['#c8a8f0', '#6a5a90', '#f0e0ff']) }); return true
    }
    if (['irondefense', 'acidarmor', 'cosmicpower', 'cottonguard'].includes(id)) { const o = this.una('placa', { cottonguard: '#fff4f8', acidarmor: '#d8a0ff', cosmicpower: '#ffd0f0' }[id]); g.add(o); const e = Math.max(a.alto, a.ancho || 1) * 1.3; this.pon(g, 1000, (k) => { o.position.copy(a.centro(0.5)); o.scale.setScalar(e * (1.5 - 0.5 * sale(Math.min(1, k * 2.5)))); o.rotation.y = k * 1.4; o.material.opacity = 0.72 * Math.min(1, k * 5) * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1) }); F.luego(420, () => { this.m.onda(a.centro(0.5), '#ffffff', 1.8, 360); C.rocia('Acero', a.centro(0.6), { n: 10, tam: 0.28 }) }); return true }
    if (id === 'leechseed' && otros.length) { for (const x of otros) for (let i = 0; i < 4; i++) { const de = a.manos(), an = (i / 4) * TAU + 0.5, f = x.grupo.position.clone().add(this.v(Math.cos(an) * 0.65, 0, Math.sin(an) * 0.45)), o = this.una('brote'); F.luego(1 + i * 70, () => this.pon(o, 1500, (k, t = 0) => { const v = Math.min(1, t / 420); if (v < 1) { o.position.copy(de).lerp(f, v); o.position.y += Math.sin(v * Math.PI) * 1.4; o.scale.setScalar(0.22); o.rotation.x = t * 0.02 } else { const s = Math.min(1, (t - 420) / 380); const h = 0.75 * sale(s); o.rotation.set(0, an, 0.1 * Math.sin(t * 0.01)); o.scale.set(h, h, h); o.position.copy(f); o.position.y = h * 0.5; o.material.opacity = k > 0.85 ? (1 - k) / 0.15 : 1; if (Math.random() < 0.06) C.una('Planta', x.centro(0.4), this.v(0, 1, 0), { ms: 500, tam: 0.24 }) } })) } return true }
    const TRAMPA = { stealthrock: ['piedra', 0.5], spikes: ['pua', 0.3], toxicspikes: ['puaToxica', 0.3] }[id]
    if (TRAMPA) { const l = a.pos[0] === 'p' ? 'r' : 'p', P = [this.m.puestos[l + '0'], this.m.puestos[l + '1']], cx = (P[0][0] + P[1][0]) / 2, cz = (P[0][1] + P[1][1]) / 2, de = a.manos(); for (let i = 0; i < 9; i++) { const o = this.una(TRAMPA[0], id === 'spikes' ? '#b8c0cc' : undefined), an = (i / 9) * TAU, f = this.v(cx + Math.cos(an) * 2.6, 0.2, cz + Math.sin(an) * 1.1); F.luego(1 + i * 45, () => this.pon(o, 900, (k, t = 0) => { const v = Math.min(1, t / 560); o.position.copy(de).lerp(f, v); o.position.y += Math.sin(v * Math.PI) * 2; o.scale.setScalar(TRAMPA[1] * (1 + 0.3 * (i % 3))); o.rotation.set(v * 9 + i, i, v * 6); o.material.opacity = k > 0.8 ? (1 - k) / 0.2 : 1 })) } return true }
    return false
  }
}
