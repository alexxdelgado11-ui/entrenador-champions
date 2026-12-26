// Los dos entrenadores del combate: el mismo dibujo del perfil, con volumen (scripts/combate3d/entrenadores.mjs). Entran, lanzan la Poké Ball, celebran y se vienen abajo con la misma física que los Pokémon.
// En el ordenador están siempre en su tarima. En el móvil (aRatos) solo salen al lanzar y al terminar. Se descargan aparte, cuando el campo ya se ve: no retrasan la apertura.
import { Pokemon, lim, suave } from './escena3d.js'

export function entrenadores(m, { p, r, talla = 1.95, tarima, neon, aRatos }) {
  const { T, escena } = m, e = {}, sitio = { p, r }
  const suelta = (o) => o.traverse((x) => { x.geometry?.dispose(); if (x.material && x.material !== m.matBorde) { x.material.map?.dispose(); x.material.dispose() } })
  function base(lado, nombre) {
    const g = new T.Group(), color = lado === 'p' ? '#bdf04f' : '#ff5a7a'; g.position.set(sitio[lado][0], 0, sitio[lado][1]); g.rotation.y = lado === 'p' ? Math.PI : 0
    const pon = (geo, mat, y, z = 0) => { const o = new T.Mesh(geo, mat); o.position.set(0, y, z); g.add(o); return o }, S = (c, x) => new T.MeshStandardMaterial({ color: c, roughness: 0.42, metalness: 0.35, ...x })
    pon(new T.LatheGeometry([[0, 0.34], [1.12, 0.34], [1.18, 0.3], [1.2, 0.2], [1.32, 0.16], [1.42, 0.04], [1.42, 0]].map((q) => new T.Vector2(...q)), 56), S(tarima, { emissive: color, emissiveIntensity: neon ? 0.12 : 0.03 })).receiveShadow = true
    for (const [rad, y, x] of [[1.12, 0.345, 1.9], [1.35, 0.1, 1.1]]) { const a = pon(new T.TorusGeometry(rad, 0.022, 6, 64), new T.MeshBasicMaterial({ color }), y); a.rotation.x = Math.PI / 2; a.material.color.multiplyScalar(neon ? x : 0.9) }
    if (nombre) { const t = m.lienzo(512, 96, (q) => { q.font = '800 56px Lexend,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = 11; q.lineJoin = 'round'; q.strokeStyle = '#0b0620'; q.strokeText(nombre, 256, 50, 490); q.fillStyle = '#fff'; q.fillText(nombre, 256, 50, 490) }); pon(new T.PlaneGeometry(1.5, 0.28), new T.MeshBasicMaterial({ map: t, transparent: true }), 0.2, 1.44).rotation.x = -0.12 }
    escena.add(g); return g
  }
  function viste(lado, avatar, nombre) {
    const de = avatar + '|' + nombre, v = e[lado]; if (v?.de === de) return
    if (v) { escena.remove(v.g, v.a.grupo); if (v.g) suelta(v.g); suelta(v.a.grupo) }
    const clave = '@' + lado; m.puestos[clave] = [...sitio[lado], lado === 'p' ? Math.PI : 0]; m.fichas[clave] = { alto: 1.7, figura: true, persona: true }
    const a = new Pokemon(m, clave, clave), x = (e[lado] = { de, g: tarima ? base(lado, nombre) : null, a, k: 0, quiere: aRatos ? 0 : 1, hasta: 0, tira: 0, gana: 0, listo: false }); a.piso = tarima ? 0.34 : 0; a.grupo.visible = false; escena.add(a.grupo)
    m.persona?.(avatar).then((g) => { if (e[lado] !== x) return; const alto = lim((g.scene.getObjectByName('ec_raiz')?.userData.alto || 62) / 62, 0.72, 1.18); a.talla = a.talla0 = talla * alto; a.viste(g); x.listo = true }).catch(() => {}) // sin figura queda su tarima con el nombre
  }
  m.adornos.push((dt, t) => {
    for (const lado in e) {
      const x = e[lado], a = x.a; if (!x.listo) continue
      if (aRatos) x.quiere = x.gana || t < x.hasta ? 1 : 0
      const antes = x.k; x.k = lim(x.k + (x.quiere ? dt / 420 : -dt / 320), 0, 1); a.grupo.visible = x.k > 0.01; if (!a.grupo.visible) continue
      if (antes < 1 && x.k === 1) a.bota(1)
      // Entra de un salto. Al lanzar se echa atrás y suelta el cuerpo hacia delante. Si gana, bota; si pierde, agacha la cabeza.
      const s = suave(x.k); let y = a.piso + (x.quiere ? Math.sin(x.k * Math.PI) * 0.5 : 0), inclina = 0; a.cuerpo.scale.setScalar(Math.max(0.001, x.k < 1 ? s : 1))
      if (x.tira > 0) { x.tira = Math.max(0, x.tira - dt / 760); const k = 1 - x.tira; inclina = k < 0.42 ? -0.24 * suave(k / 0.42) : 0.3 * Math.sin(lim((k - 0.42) / 0.58, 0, 1) * Math.PI); y += k > 0.36 && k < 0.7 ? 0.2 * Math.sin(((k - 0.36) / 0.34) * Math.PI) : 0; if (k > 0.7 && !x.boto) { x.boto = 1; a.bota(1.1) } }
      if (x.gana > 0) { const b = (t * 1.9) % 1, bot = Math.abs(Math.sin(b * Math.PI)); y += bot * 0.24; inclina = 0.1 * Math.sin(t * 6); if (b < (x.b || 0)) { a.bota(0.9); if (a.pos !== x.nada) m.chispas.rocia('Luz', a.centro(0.9), { n: 7, fuerza: 1.4, tam: 0.22, ms: 800 }) } x.b = b } else if (x.gana < 0) { x.baja = Math.min(1, (x.baja || 0) + dt / 700); inclina = 0.07 * x.baja; a.cuerpo.scale.y *= 1 - 0.06 * x.baja }
      const dcha = a.dcha ? -1 : 1; a.tumba = inclina * dcha; a.grupo.position.y = y; a.cuadro(dt, m.reloj.ahora)
    }
  })
  return {
    viste,
    manda(lado) { const x = e[lado]; if (!x) return; x.tira = 1; x.boto = 0; x.hasta = m.tiempo.value + 1.7 },
    // De dónde sale la Poké Ball.
    mano: (lado) => { const x = e[lado]; if (!x?.listo) return null; const c = x.a.centro(0.66); c.z += lado === 'p' ? -0.35 : 0.35; c.y += x.a.piso * 0; return c },
    fin(gana) { for (const l in e) { e[l].gana = l === gana ? 1 : -1; e[l].baja = 0; e[l].a.haz(l === gana ? 'alza' : 'caido', 4) } if (e[gana]?.listo) m.plano('gana', e[gana].a) },
    // Para repetir: todo como al principio.
    empieza() { for (const l in e) { e[l].gana = 0; e[l].a.haz('quieto', 6) } },
  }
}
