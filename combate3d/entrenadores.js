// Los dos entrenadores del combate. Los de personas.json son modelos 3D de sus juegos (scripts/combate3d/modelos.mjs --personas); el resto, el dibujo del perfil con volumen (scripts/combate3d/entrenadores.mjs). Entran, lanzan la Poké Ball, celebran y se vienen abajo con la misma física que los Pokémon.
// En el ordenador están siempre en su tarima. En el móvil (aRatos) solo salen al lanzar y al terminar. Se descargan aparte, cuando el campo ya se ve: no retrasan la apertura.
import { Ball } from './ball.js'
import { Pokemon, lim, suave } from './escena3d.js'

// Lo que hace un entrenador, por tramos: [hasta qué momento (ms), gesto, rapidez]. ball: mientras la lleva en la mano.
const ACTOS = {
  tira: { t: [[260, 'saca', 15], [640, 'lanza0', 12], [860, 'lanza1', 26], [1300, 'sigue', 11]], ball: [150, 700] },
  recoge: { t: [[280, 'saca', 15], [1750, 'apunta', 12], [2400, 'guarda', 9]], ball: [170, 2300] },
  ordena: { t: [[1150, 'ordena', 13]] }, sobresalta: { t: [[620, 'sobresalta', 15]] },
}
export const SUELTA = 680, APUNTA = 520 // cuándo sale la Ball de la mano y cuándo está el brazo estirado
export function entrenadores(m, { p, r, talla = 1.95, tarima, neon, aRatos }) {
  const { T, escena } = m, e = {}, sitio = { p, r }
  const suelta = (o) => o.traverse((x) => { x.geometry?.dispose(); if (x.material && x.material !== m.matBorde) { x.material.map?.dispose(); x.material.dispose() } })
  function base(lado, nombre) {
    const g = new T.Group(), color = lado === 'p' ? '#bdf04f' : '#ff5a7a'; g.position.set(sitio[lado][0], 0, sitio[lado][1]); g.rotation.y = lado === 'p' ? Math.PI : 0
    const pon = (geo, mat, y, z = 0) => { const o = new T.Mesh(geo, mat); o.position.set(0, y, z); g.add(o); return o }, S = (c, x) => new T.MeshStandardMaterial({ color: c, roughness: 0.42, metalness: 0.35, ...x })
    // Podio de ocho lados con dos escalones, el canto biselado y una luz tenue de su equipo solo en el frente: sin aros.
    const ocho = (r1, r2, h) => { const o = new T.CylinderGeometry(r1, r2, h, 8, 1); o.rotateY(Math.PI / 8); return o.toNonIndexed() }
    for (const [r1, r2, h, y, c] of [[1.3, 1.36, 0.17, 0.085, 0.72], [1.1, 1.16, 0.15, 0.245, 1], [1.02, 1.1, 0.02, 0.33, 1.25]]) { const q = ocho(r1, r2, h); q.computeVertexNormals(); const o = pon(q, S(new T.Color(tarima).multiplyScalar(c), { flatShading: true }), y); o.receiveShadow = true; o.castShadow = h > 0.1 }
    const luz = pon(new T.PlaneGeometry(0.92, 0.035), new T.MeshBasicMaterial({ color }), 0.035, 1.262); luz.material.color.multiplyScalar(neon ? 1.15 : 0.9)
    if (nombre) { const t = m.lienzo(512, 96, (q) => { q.font = '800 56px Lexend,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = 11; q.lineJoin = 'round'; q.strokeStyle = '#0b0620'; q.strokeText(nombre, 256, 50, 490); q.fillStyle = '#fff'; q.fillText(nombre, 256, 50, 490) }); pon(new T.PlaneGeometry(1.5, 0.28), new T.MeshBasicMaterial({ map: t, transparent: true }), 0.2, 1.3).rotation.x = -0.12 }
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
    if (v) { v.ball?.quita(); escena.remove(v.g, v.a.grupo); if (v.g) suelta(v.g); suelta(v.a.grupo) }
    const clave = '@' + lado; m.puestos[clave] = [...sitio[lado], lado === 'p' ? Math.PI : 0]; m.fichas[clave] = { alto: 1.7, figura: true, persona: true }
    const a = new Pokemon(m, clave, clave), x = (e[lado] = { de, g: tarima ? base(lado, nombre) : null, a, k: 0, quiere: aRatos ? 0 : 1, hasta: 0, acto: null, ta: 0, reposo: 'reposo' + ([...String(avatar)].reduce((s, c) => s + c.charCodeAt(0), 0) % 3), tira: 0, gana: 0, listo: false }); a.piso = tarima ? 0.34 : 0; a.grupo.visible = false; escena.add(a.grupo)
    m.persona?.(avatar).then((g) => { if (e[lado] !== x) return; a.real = !!g.real; if (a.real) a.f = m.fichas[clave] = { alto: 1.7, persona: true }; const alto = lim((g.scene.getObjectByName('ec_raiz')?.userData.alto || 62) / 62, 0.72, 1.18); a.talla = a.talla0 = talla * alto; a.viste(g); x.brazos = brazos(a); x.listo = true }).catch(() => {}) // sin figura queda su tarima con el nombre
  }
  m.adornos.push((dt, t) => {
    for (const lado in e) {
      const x = e[lado], a = x.a; if (!x.listo) continue
      if (aRatos) x.quiere = x.gana || t < x.hasta ? 1 : 0
      const antes = x.k, corre = aRatos && a.real; x.k = lim(x.k + (x.quiere ? dt / (corre ? 620 : 420) : -dt / (corre ? 700 : 320)), 0, 1); a.grupo.visible = x.k > 0.01; if (!a.grupo.visible) continue
      if (antes < 1 && x.k === 1 && !corre) a.bota(1)
      // Entra de un salto. Al lanzar se echa atrás y suelta el cuerpo hacia delante. Si gana, bota; si pierde, agacha la cabeza.
      const s = suave(x.k), pose = {}; let y = a.piso + (x.quiere && !corre ? Math.sin(x.k * Math.PI) * 0.5 : 0), inclina = 0; a.cuerpo.scale.setScalar(Math.max(0.001, x.k < 1 && !corre ? s : 1))
      // En Campo Libre llega corriendo desde fuera del plano, frena y se planta; al acabar se marcha igual.
      let paso = 0; if (corre) { const f = x.quiere ? 1 - (1 - x.k) ** 2 : suave(x.k), [px, pz] = sitio[lado], de = px < 0 || (px < 1 && lado === 'p') ? -1 : 1; paso = x.k < 1 && !m.quieto ? Math.min(1, (1 - f) * 3) : 0; a.grupo.position.x = px + (m.quieto ? 0 : de * (1 - f) * 5.2); a.grupo.position.z = pz; const mira = lado === 'p' ? Math.PI : 0, rumbo = (x.quiere ? -de : de) * Math.PI / 2; a.grupo.rotation.y = mira + Math.atan2(Math.sin(rumbo - mira), Math.cos(rumbo - mira)) * paso * 0.9; y += Math.abs(Math.sin(t * 15)) * 0.07 * paso }
      if (x.tira > 0 && !a.real) { x.tira = Math.max(0, x.tira - dt / 760); const k = 1 - x.tira; inclina = k < 0.42 ? -0.14 * suave(k / 0.42) : 0.18 * Math.sin(lim((k - 0.42) / 0.58, 0, 1) * Math.PI);
        // El brazo sube hacia atrás, cae rápido hacia delante, se pasa y vuelve a su sitio.
        const b = x.brazos[0]; if (b) { const carga = k < 0.4 ? suave(k / 0.4) : k < 0.56 ? 1 - suave((k - 0.4) / 0.16) * 1.35 : -0.35 * (1 - suave((k - 0.56) / 0.44)); pose[b.n] = [0, -b.lado * 0.5 * Math.max(0, -carga) * 2.4, b.lado * b.sube * (carga > 0 ? carga : carga * 0.9)]; pose.torso = [0, b.lado * 0.3 * carga, 0]; pose.cabeza = [0, -b.lado * 0.2 * carga, 0] }
        y += k > 0.36 && k < 0.7 ? 0.09 * Math.sin(((k - 0.36) / 0.34) * Math.PI) : 0; if (k > 0.7 && !x.boto) { x.boto = 1; a.bota(1.1) } }
      if (x.gana > 0) { x.alza = Math.min(1, (x.alza || 0) + dt / 380); for (const [i, q] of x.brazos.slice(0, 2).entries()) pose[q.n] = [0, 0, q.lado * suave(x.alza) * (q.sube * 0.85 + 0.16 * Math.sin(t * 9 + i * 1.3))]; const salta = !a.real || (x.tg || 0) % 3600 < 1500, b = salta ? (((a.real ? (x.tg || 0) % 3600 : t * 1000) / 750) % 1) : 0, bot = salta ? Math.sin(b * Math.PI) : 0; y += bot * 0.22; inclina = a.real ? 0 : 0.1 * Math.sin(t * 6); if (b < (x.b || 0)) { a.bota(a.real ? 0.45 : 0.9); if (a.pos !== x.nada) m.chispas.rocia('Luz', a.centro(0.9), { n: 7, fuerza: 1.4, tam: 0.22, ms: 800 }) } x.b = b } else if (x.gana < 0) { x.baja = Math.min(1, (x.baja || 0) + dt / 700); for (const q of x.brazos.slice(0, 2)) pose[q.n] = [0.12 * x.baja, 0, -q.lado * 0.45 * suave(x.baja) * (q.y > 0.55 ? 1 : 0.2)]; pose.torso = [-0.2 * x.baja, 0, 0]; pose.cabeza = [-0.22 * x.baja, 0, 0]; if (!a.real) { inclina = 0.07 * x.baja; a.cuerpo.scale.y *= 1 - 0.06 * x.baja } }
      // Modelo de verdad: carga el brazo atrás, lanza y vuelve; al acabar, brazos arriba o cabeza baja.
      if (a.real) { const fase = x.gana > 0 ? (x.tg = (x.tg || 0) + dt) % 3600 : (x.tg = 0) /* dos saltos con el brazo en alto y luego el puño apretado */; let g = x.gana > 0 ? (x.de.startsWith('valerie|') ? 'lanza1' /* con el brazo en alto, sus mangas le tapan la cara */ : fase < 1500 ? 'celebra' : 'puno') : x.gana < 0 ? 'lamenta' : x.reposo, r = x.gana ? 5 : 6; const A = ACTOS[x.acto]
        if (A) { x.ta += dt; const p = A.t.find((q) => x.ta < q[0]); if (p) [, g, r] = p; else x.acto = null }
        if (a.gesto !== g) a.haz(g, r)
        // Nunca del todo quieto: respira, cambia el peso y sigue el combate con la cabeza.
        const s = t + a.fase, l = Math.sin(s * 0.55), b = Math.sin(s * 1.9), libre = x.acto ? 0.3 : 1; pose.pecho = [0.025 * b, 0.05 * l * libre, 0.03 * l]; pose.cabeza = [0.03 * b, 0.22 * Math.sin(s * 0.37) * libre, 0.03 * l]; pose.brazoI = [0.035 * b, 0, 0.02 * b]; pose.brazoD = [0.035 * Math.sin(s * 1.9 + 0.6), 0, -0.02 * b]; pose.antebrazoI = [-0.05 * b, 0, 0]
        if (x.gana > 0) { if (fase < 1500) { pose.brazoD[0] += 0.22 * Math.sin(t * 9); pose.brazoD[2] += 0.1 * Math.sin(t * 9 + 1) } else { const z = Math.max(0, Math.sin((fase - 1500) / 1000 * 7.5)) * Math.max(0, 1 - (fase - 1500) / 1700); pose.antebrazoD = [-0.4 * z, 0, 0]; pose.brazoD[0] -= 0.3 * z; pose.torso = [0.07 * z, 0, 0]; pose.cabeza[0] += 0.08 * z } }
        // Al perder suspira y niega despacio con la cabeza.
        if (x.gana < 0) { pose.cabeza = [0.05 * Math.sin(s * 1.3), 0.2 * Math.sin(s * 1.6) * Math.max(0, Math.sin(s * 0.4)), 0]; pose.pecho = [0.05 * Math.sin(s * 1.3), 0, 0] }
        if (paso > 0.02) { const c = Math.sin(t * 15) * paso; pose.musloI = [0.75 * c, 0, 0]; pose.musloD = [-0.75 * c, 0, 0]; pose.brazoI = [-0.7 * c, 0, 0]; pose.antebrazoI = [-0.7 * paso, 0, 0]; pose.pecho[0] += 0.16 * paso; if (!x.acto) { pose.brazoD = [0.7 * c, 0, 0]; pose.antebrazoD = [-0.7 * paso, 0, 0] } }
        const tiene = A?.ball && x.ta > A.ball[0] && x.ta < A.ball[1]; if (tiene) { x.ball ||= new Ball(m, 0.07); x.ball.g.position.copy(enMano(lado)); x.ball.g.rotation.y = a.grupo.rotation.y } else if (x.ball) { x.ball.quita(); x.ball = null } }
      const dcha = a.dcha ? -1 : 1; a.extra = pose; a.tumba = inclina * dcha; a.grupo.position.y = y; a.cuadro(dt, m.reloj.ahora)
    }
  })
  const punta = new T.Vector3()
  function enMano(lado) { const x = e[lado], h = x.a.huesos, c = h.antebrazoD || h.brazoD; if (!c) return x.a.centro(0.6); c.updateWorldMatrix(true, false); const v = c.getWorldPosition(new T.Vector3()), q = (h.brazoD || c).getWorldPosition(punta); return h.antebrazoD ? v.addScaledVector(manoDe(x, c), 1) : v.lerp(q, -0.6) }
  // Del codo a la mano: se mide una vez en el modelo, con los vértices que mueve el antebrazo.
  function manoDe(x, hueso) {
    if (!x.mano) {
      const v = new T.Vector3(), lejos = new T.Vector3(); let d = 0
      x.a.dibujo.traverse((o) => { if (!o.isSkinnedMesh) return; const i = o.skeleton.bones.indexOf(hueso), S = o.geometry.attributes.skinIndex, P = o.geometry.attributes.skinWeight, Q = o.geometry.attributes.position; if (i < 0 || !S) return; for (let n = 0; n < Q.count; n += 2) for (let k = 0; k < 4; k++) if (S.getComponent(n, k) === i && P.getComponent(n, k) > 0.7) { v.fromBufferAttribute(Q, n).applyMatrix4(o.skeleton.boneInverses[i]); const l = v.length(); if (l > d) { d = l; lejos.copy(v) } } })
      x.mano = lejos.multiplyScalar(0.86)
    }
    const o = hueso.getWorldPosition(new T.Vector3()); return hueso.localToWorld(x.mano.clone()).sub(o)
  }
  const actua = (lado, acto, seg) => { const x = e[lado]; if (!x) return 0; x.acto = acto; x.ta = 0; x.hasta = Math.max(x.hasta, m.tiempo.value + seg); return x.listo && x.a.real }
  return {
    viste,
    actor: (lado) => (e[lado]?.listo ? e[lado].a : null),
    // Lanzar: devuelve cuánto falta para que la Ball salga de la mano (0 si no hay nadie que la lance).
    manda(lado) { const x = e[lado]; if (!x) return 0; const r = actua(lado, 'tira', 2.1); x.tira = 1; x.boto = 0; return r ? SUELTA : x.listo ? 300 : 0 },
    recoge(lado) { return actua(lado, 'recoge', 2.9) ? APUNTA : 0 },
    ordena(lado) { if (!aRatos) actua(lado, 'ordena', 1.2) },
    sobresalta(lado) { if (!aRatos && !e[lado]?.acto) actua(lado, 'sobresalta', 0.7) },
    // De dónde sale la Poké Ball.
    mano: (lado) => { const x = e[lado]; if (!x?.listo) return null; if (x.a.real && x.a.huesos.brazoD) return enMano(lado); const b = x.brazos[0]; if (b) return b.h.localToWorld(new T.Vector3(b.x - b.h.position.x, b.y - 0.52 - b.h.position.y, 0.05)); const c = x.a.centro(0.66); c.z += lado === 'p' ? -0.35 : 0.35; c.y += x.a.piso * 0; return c },
    fin(gana) { for (const l in e) { e[l].gana = l === gana ? 1 : -1; e[l].baja = 0; e[l].alza = 0; if (!e[l].a.real) e[l].a.haz(l === gana ? 'alza' : 'caido', 4) } if (e[gana]?.listo) m.plano('gana', e[gana].a) },
    // Para repetir: todo como al principio.
    empieza() { for (const l in e) { e[l].gana = 0; e[l].acto = null; e[l].a.haz(e[l].a.real ? e[l].reposo : 'quieto', 6) } },
  }
}
