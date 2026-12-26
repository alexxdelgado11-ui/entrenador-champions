// Los dos entrenadores, al fondo de su lado. Son figuras propias y sencillas, para dar escala: los de los perfiles llegan en el bloque 2.
export function entrenadores(T, m, neon) {
  const S = (c, r = 0.7) => new T.MeshStandardMaterial({ color: c, roughness: r }), V = (x, y) => new T.Vector2(x, y)
  const hace = (z, gira, c) => {
    const g = new T.Group(), pieza = (geo, mat, x, y, zz = 0, casa = g) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, zz); o.castShadow = true; casa.add(o); return o }
    const piel = S(c.piel, 0.6), ropa = S(c.ropa), oscuro = S(c.oscuro), pelo = S(c.pelo, 0.5), toque = S(c.toque)
    // Tarima
    const t = pieza(new T.CylinderGeometry(1.25, 1.4, 0.3, 40), S(neon ? '#241548' : '#8f6e56', 0.5), 0, 0.15); t.receiveShadow = true
    const aro = pieza(new T.TorusGeometry(1.27, 0.025, 6, 60), new T.MeshBasicMaterial({ color: c.aro }), 0, 0.3); aro.rotation.x = Math.PI / 2; aro.castShadow = false; aro.material.color.multiplyScalar(neon ? 2 : 1)
    const cu = new T.Group(); cu.position.y = 0.3; g.add(cu)
    for (const l of [-1, 1]) {
      const p = pieza(new T.CapsuleGeometry(0.09, 0.62, 6, 14), oscuro, l * 0.1, 0.45, 0, cu); p.rotation.z = l * 0.07; p.scale.z = 1.1
      const b = pieza(new T.SphereGeometry(0.1, 14, 10), toque, l * 0.15, 0.07, 0.05, cu); b.scale.set(0.95, 0.75, 1.7)
    }
    const to = new T.Group(); to.position.y = 0.78; cu.add(to)
    const torso = pieza(new T.LatheGeometry([V(0, -0.02), V(0.17, 0), V(0.185, 0.08), V(0.17, 0.2), V(0.19, 0.36), V(0.185, 0.44), V(0.15, 0.5), V(0.08, 0.55), V(0.06, 0.58)], 24), ropa, 0, 0, 0, to); torso.scale.z = 0.72
    pieza(new T.TorusGeometry(0.17, 0.028, 8, 24), toque, 0, 0.03, 0, to).rotation.x = Math.PI / 2
    const cap = pieza(new T.TorusGeometry(0.1, 0.055, 10, 20), ropa, 0, 0.53, -0.03, to); cap.rotation.x = 1.25; cap.scale.z = 1.3
    const cab = new T.Group(); cab.position.y = 0.6; to.add(cab)
    pieza(new T.CylinderGeometry(0.05, 0.055, 0.12, 12), piel, 0, 0, 0, cab)
    const ca = pieza(new T.SphereGeometry(0.145, 24, 18), piel, 0, 0.17, 0, cab); ca.scale.set(0.92, 1.08, 0.95)
    const pe = pieza(new T.SphereGeometry(0.16, 22, 16, 0, Math.PI * 2, 0, 1.75), pelo, 0, 0.19, -0.022, cab); pe.rotation.x = -0.38
    for (const l of [-1, 1]) { const o = pieza(new T.SphereGeometry(0.02, 10, 8), S('#1a1220', 0.2), l * 0.05, 0.17, 0.128, cab); o.scale.y = 1.7 }
    if (c.gorra) { const h = pieza(new T.SphereGeometry(0.168, 24, 12, 0, Math.PI * 2, 0, 1.4), toque, 0, 0.21, -0.005, cab); h.rotation.x = 0.05; const v = pieza(new T.CylinderGeometry(0.13, 0.13, 0.016, 24), toque, 0, 0.235, 0.12, cab); v.scale.z = 1.15 }
    else for (let i = 0; i < 3; i++) { const o = pieza(new T.SphereGeometry(0.085, 14, 10), pelo, 0, 0.1 - i * 0.13, -0.15 - i * 0.012, cab); o.scale.set(1 - i * 0.2, 1.5, 0.8) }
    const brazo = (l) => { const h = new T.Group(); h.position.set(l * 0.185, 0.43, 0); to.add(h); pieza(new T.SphereGeometry(0.068, 16, 12), ropa, 0, 0, 0, h); pieza(new T.CapsuleGeometry(0.062, 0.24, 6, 14), ropa, 0, -0.13, 0, h); const c2 = new T.Group(); c2.position.y = -0.25; h.add(c2); pieza(new T.CapsuleGeometry(0.052, 0.18, 4, 12), ropa, 0, -0.11, 0, c2); pieza(new T.CylinderGeometry(0.06, 0.056, 0.05, 14), toque, 0, -0.22, 0, c2); pieza(new T.SphereGeometry(0.058, 14, 10), piel, 0, -0.28, 0, c2); h.rotation.z = l * 0.14; return [h, c2] }
    const I = brazo(1), D = brazo(-1)
    g.position.z = z; g.rotation.y = gira; m.escena.add(g)
    return { to, cab, I, D, orden: 0 }
  }
  const e = {
    p: hace(8.9, Math.PI, { piel: '#e8b48c', ropa: neon ? '#4a3a8a' : '#e9e2d6', oscuro: neon ? '#2a2540' : '#2a2430', pelo: '#3a2418', toque: neon ? '#7d3be0' : '#b8322f', aro: '#bdf04f', gorra: true }),
    r: hace(-9.1, 0, { piel: '#f2cdb0', ropa: neon ? '#e6e2f0' : '#3d4a78', oscuro: '#1c1a26', pelo: '#1b1722', toque: neon ? '#e03a6a' : '#d8a03a', aro: '#ff5a7a' }),
  }
  m.adornos.push((dt, t) => { let i = 0; for (const k in e) { const x = e[k], s = t * 1.8 + i++ * 2; x.orden = Math.max(0, x.orden - dt / 1500); const o = Math.min(1, x.orden * 3) * Math.min(1, (1 - x.orden) * 9), f = m.emocion.value > 0.5 ? 1 : 0
    x.to.rotation.set(0.02 * Math.sin(s) + 0.1 * o, -0.22 * o, 0); x.cab.rotation.y = 0.1 * Math.sin(s * 0.4) + 0.2 * o; x.D[0].rotation.x = -0.12 - 1.5 * o + 0.03 * Math.sin(s); x.D[1].rotation.x = -0.35 * (1 - o); x.I[0].rotation.x = -0.12 - 0.25 * f; x.I[1].rotation.x = -0.35 - 0.9 * f } })
  return { manda: (lado) => { e[lado].orden = 1 } }
}
