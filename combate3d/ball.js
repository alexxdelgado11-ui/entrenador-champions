// La Poké Ball: se abre en dos mitades, sale de la mano, vuela, suelta al Pokémon y lo recoge con su rayo rojo.
const TAU = 6.283
export class Ball {
  constructor(m, r = 0.1) {
    const { T } = m; this.m = m; this.g = new T.Group(); this.r = r
    const mat = (c, x) => new T.MeshStandardMaterial({ color: c, roughness: 0.28, metalness: 0.1, side: T.DoubleSide, ...x })
    this.arriba = new T.Group(); this.abajo = new T.Group()
    const media = (color, y0, padre) => { const o = new T.Mesh(new T.SphereGeometry(r, 22, 10, 0, TAU, y0, 1.45), mat(color, { emissive: color, emissiveIntensity: 0.16 })); o.castShadow = true; padre.add(o); const b = new T.Mesh(new T.CylinderGeometry(r * 1.02, r * 1.02, r * 0.12, 22, 1, true), mat('#17141f')); b.position.y = (y0 ? -1 : 1) * r * 0.06; padre.add(b) }
    media('#e8222e', 0, this.arriba); media('#f7f7f7', 1.69, this.abajo)
    this.luz = new T.Mesh(new T.SphereGeometry(r * 0.8, 14, 10), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); this.g.add(this.luz)
    for (const [k, c, z] of [[0.36, '#17141f', 0.96], [0.24, '#ffffff', 1.04]]) { const b = new T.Mesh(new T.CylinderGeometry(r * k, r * k, r * 0.2, 16), mat(c)); b.rotation.x = Math.PI / 2; b.position.z = r * z; this.abajo.add(b) }
    // La bisagra está detrás: la tapa gira sobre ella.
    this.tapa = new T.Group(); this.tapa.position.z = -r; this.arriba.position.z = r; this.tapa.add(this.arriba); this.g.add(this.tapa, this.abajo); this.g.scale.setScalar(m.bolaTam || 1); m.escena.add(this.g)
  }
  abre(k) { this.tapa.rotation.x = -1.75 * k; this.luz.material.opacity = k }
  quita() { this.m.escena.remove(this.g); this.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }) }
}
// Rayo de recogida (rojo) o de salida (blanco): un núcleo claro y un halo, de la Ball al Pokémon. pon(k) = lo que se ha extendido.
export function rayo(m, color) {
  const { T } = m, fino = m.oscuro ? 1 : 0.6, g = new T.Group(), capas = [[0.035, '#ffffff', 0.95], [0.1, color, 0.55], [0.22, color, 0.2]].map(([r, c, a]) => { const geo = new T.CylinderGeometry(r * 2.4, r, 1, 12, 1, true); geo.translate(0, 0.5, 0); geo.rotateX(Math.PI / 2); const o = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, blending: m.oscuro ? T.AdditiveBlending : 1 /* de día, sumar luz lo dejaría blanco */, side: T.DoubleSide, fog: false })); o.userData.a = a; g.add(o); return o })
  g.renderOrder = 4; m.escena.add(g)
  return {
    pon(de, a, k, alfa = 1) { g.position.copy(de); g.lookAt(a); const l = de.distanceTo(a) * Math.max(0.001, k), t = m.tiempo.value; for (const [i, o] of capas.entries()) { const w = 1 + 0.18 * Math.sin(t * 38 + i * 2); o.scale.set(w * fino, w * fino, l); o.material.opacity = o.userData.a * alfa } },
    quita() { m.escena.remove(g); capas.forEach((o) => (o.geometry.dispose(), o.material.dispose())) },
  }
}
