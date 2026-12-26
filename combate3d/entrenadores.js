// Los dos entrenadores del combate. Los de personas.json son modelos 3D de sus juegos (scripts/combate3d/modelos.mjs --personas); el resto, el dibujo del perfil con volumen (scripts/combate3d/entrenadores.mjs). Entran, lanzan la Poké Ball, celebran y se vienen abajo con la misma física que los Pokémon.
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
  // Brazos de la figura: puntas con una mano, o muy abiertas a la altura del pecho si lleva guantes. «tira» es el que lanza.
  function brazos(a) {
    if (a.real) return [] // con esqueleto de persona se mueven por gestos
    const l = Object.entries(a.huesos).filter(([n, h]) => /^m\d/.test(n) && h.userData.punta).map(([n, h]) => { const [x, y] = h.userData.punta, mano = h.userData.mano; return { n, h, x, y, lado: Math.sign(x - h.position.x) || 1, vale: (mano > 0.15 ? mano : 0) + (y > 0.5 && y < 0.88 && Math.abs(x) > 0.3 ? 0.25 : 0) } }).filter((b) => b.vale > 0)
    for (const b of l) { const y = b.y - 0.52 - b.h.position.y, x = Math.abs(b.x - b.h.position.x); b.sube = lim(1.05 - Math.atan2(y, x), 0.3, 1.1) } // cuánto falta para tenerlo en alto, al lado de la cabeza y sin tapar la cara
    a.brazos = l.map((b) => b.n); return l.sort((p, q) => q.vale + Math.abs(q.x) - p.vale - Math.abs(p.x))
  }
  function viste(lado, avatar, nombre) {
    const de = avatar + '|' + nombre, v = e[lado]; if (v?.de === de) return
    if (v) { escena.remove(v.g, v.a.grupo); if (v.g) suelta(v.g); suelta(v.a.grupo) }
    const clave = '@' + lado; m.puestos[clave] = [...sitio[lado], lado === 'p' ? Math.PI : 0]; m.fichas[clave] = { alto: 1.7, figura: true, persona: true }
    const a = new Pokemon(m, clave, clave), x = (e[lado] = { de, g: tarima ? base(lado, nombre) : null, a, k: 0, quiere: aRatos ? 0 : 1, hasta: 0, tira: 0, gana: 0, listo: false }); a.piso = tarima ? 0.34 : 0; a.grupo.visible = false; escena.add(a.grupo)
    m.persona?.(avatar).then((g) => { if (e[lado] !== x) return; a.real = !!g.real; if (a.real) a.f = m.fichas[clave] = { alto: 1.7, persona: true }; const alto = lim((g.scene.getObjectByName('ec_raiz')?.userData.alto || 62) / 62, 0.72, 1.18); a.talla = a.talla0 = talla * alto; a.viste(g); x.brazos = brazos(a); x.listo = true }).catch(() => {}) // sin figura queda su tarima con el nombre
  }
  m.adornos.push((dt, t) => {
    for (const lado in e) {
      const x = e[lado], a = x.a; if (!x.listo) continue
      if (aRatos) x.quiere = x.gana || t < x.hasta ? 1 : 0
      const antes = x.k; x.k = lim(x.k + (x.quiere ? dt / 420 : -dt / 320), 0, 1); a.grupo.visible = x.k > 0.01; if (!a.grupo.visible) continue
      if (antes < 1 && x.k === 1) a.bota(1)
      // Entra de un salto. Al lanzar se echa atrás y suelta el cuerpo hacia delante. Si gana, bota; si pierde, agacha la cabeza.
      const s = suave(x.k), pose = {}; let y = a.piso + (x.quiere ? Math.sin(x.k * Math.PI) * 0.5 : 0), inclina = 0; a.cuerpo.scale.setScalar(Math.max(0.001, x.k < 1 ? s : 1))
      if (x.tira > 0) { x.tira = Math.max(0, x.tira - dt / 760); const k = 1 - x.tira; inclina = k < 0.42 ? -0.14 * suave(k / 0.42) : 0.18 * Math.sin(lim((k - 0.42) / 0.58, 0, 1) * Math.PI);
        // El brazo sube hacia atrás, cae rápido hacia delante, se pasa y vuelve a su sitio.
        const b = x.brazos[0]; if (b) { const carga = k < 0.4 ? suave(k / 0.4) : k < 0.56 ? 1 - suave((k - 0.4) / 0.16) * 1.35 : -0.35 * (1 - suave((k - 0.56) / 0.44)); pose[b.n] = [0, -b.lado * 0.5 * Math.max(0, -carga) * 2.4, b.lado * b.sube * (carga > 0 ? carga : carga * 0.9)]; pose.torso = [0, b.lado * 0.3 * carga, 0]; pose.cabeza = [0, -b.lado * 0.2 * carga, 0] }
        y += k > 0.36 && k < 0.7 ? 0.09 * Math.sin(((k - 0.36) / 0.34) * Math.PI) : 0; if (k > 0.7 && !x.boto) { x.boto = 1; a.bota(1.1) } }
      if (x.gana > 0) { x.alza = Math.min(1, (x.alza || 0) + dt / 380); for (const [i, q] of x.brazos.slice(0, 2).entries()) pose[q.n] = [0, 0, q.lado * suave(x.alza) * (q.sube * 0.85 + 0.16 * Math.sin(t * 9 + i * 1.3))]; const b = (t * 1.9) % 1, bot = Math.abs(Math.sin(b * Math.PI)); y += bot * 0.24; inclina = 0.1 * Math.sin(t * 6); if (b < (x.b || 0)) { a.bota(0.9); if (a.pos !== x.nada) m.chispas.rocia('Luz', a.centro(0.9), { n: 7, fuerza: 1.4, tam: 0.22, ms: 800 }) } x.b = b } else if (x.gana < 0) { x.baja = Math.min(1, (x.baja || 0) + dt / 700); for (const q of x.brazos.slice(0, 2)) pose[q.n] = [0.12 * x.baja, 0, -q.lado * 0.45 * suave(x.baja) * (q.y > 0.55 ? 1 : 0.2)]; pose.torso = [-0.2 * x.baja, 0, 0]; pose.cabeza = [-0.22 * x.baja, 0, 0]; inclina = 0.07 * x.baja; a.cuerpo.scale.y *= 1 - 0.06 * x.baja }
      // Modelo de verdad: carga el brazo atrás, lanza y vuelve; al acabar, brazos arriba o cabeza baja.
      if (a.real) { const g = x.gana > 0 ? 'alza' : x.gana < 0 ? 'caido' : x.tira > 0.6 ? 'lanza0' : x.tira > 0.12 ? 'lanza1' : 'quieto'; if (a.gesto !== g) a.haz(g, g === 'lanza1' ? 20 : g === 'lanza0' ? 12 : 6) }
      const dcha = a.dcha ? -1 : 1; a.extra = pose; a.tumba = inclina * dcha; a.grupo.position.y = y; a.cuadro(dt, m.reloj.ahora)
    }
  })
  return {
    viste,
    manda(lado) { const x = e[lado]; if (!x) return; x.tira = 1; x.boto = 0; x.hasta = m.tiempo.value + 1.7 },
    // De dónde sale la Poké Ball.
    mano: (lado) => { const x = e[lado]; if (!x?.listo) return null; if (x.a.real) { const h = x.a.huesos.antebrazoD || x.a.huesos.brazoD; if (h) { const v = h.getWorldPosition(new T.Vector3()); v.y += 0.12; v.z += lado === 'p' ? -0.3 : 0.3; return v } } const b = x.brazos[0]; if (b) return b.h.localToWorld(new T.Vector3(b.x - b.h.position.x, b.y - 0.52 - b.h.position.y, 0.05)); const c = x.a.centro(0.66); c.z += lado === 'p' ? -0.35 : 0.35; c.y += x.a.piso * 0; return c },
    fin(gana) { for (const l in e) { e[l].gana = l === gana ? 1 : -1; e[l].baja = 0; e[l].alza = 0; e[l].a.haz(l === gana ? 'alza' : 'caido', 4) } if (e[gana]?.listo) m.plano('gana', e[gana].a) },
    // Para repetir: todo como al principio.
    empieza() { for (const l in e) { e[l].gana = 0; e[l].a.haz('quieto', 6) } },
  }
}
