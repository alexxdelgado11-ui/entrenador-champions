// Los dos entrenadores del combate. Los de personas.json son modelos 3D de sus juegos (scripts/combate3d/modelos.mjs --personas); el resto, el dibujo del perfil con volumen (scripts/combate3d/entrenadores.mjs). Entran, lanzan la Poké Ball, celebran y se vienen abajo con la misma física que los Pokémon.
// En Gran Coliseo están en su tarima. En Campo Libre (aRatos) esperan detrás de sus Pokémon, donde menos estorben, y solo hacen cuatro cosas: sacar, recoger, alegrarse y lamentarse. Se descargan aparte, cuando el campo ya se ve: no retrasan la apertura.
import { Ball } from './ball.js'
import { Pokemon, lim, suave } from './escena3d.js'

// Lo que hace un entrenador, por tramos: [hasta qué momento (ms), gesto, rapidez]. ball: mientras la lleva en la mano.
const ACTOS = {
  tira: { t: [[260, 'saca', 15], [640, 'lanza0', 12], [860, 'lanza1', 26], [1300, 'sigue', 11]], ball: [150, 700] },
  recoge: { t: [[280, 'saca', 15], [1750, 'apunta', 12], [2400, 'guarda', 9]], ball: [170, 2300] },
  ordena: { t: [[1150, 'ordena', 13]] }, sobresalta: { t: [[620, 'sobresalta', 15]] },
  // En Campo Libre: puño arriba y un bote si cae un rival; se encoge del golpe y baja la cabeza si cae uno suyo.
  alegra: { t: [[260, 'puno', 16], [1350, 'celebra', 13], [1900, 'puno', 11]], bota: [260, 1250] }, duele: { t: [[430, 'sobresalta', 16], [2300, 'lamenta', 6]] },
}
// A estos se les estiraba la ropa con los gestos enteros (medido con combates/mide-entrenadores.mjs): los hacen más cortos.
const AFLOJA = { birch: 0.5, tierno: 0.6, lysandre: 0.5, melony: 0.5, piers: 0.7, drasna: 0.75, scientist: 0.7 }
export const SUELTA = 680, APUNTA = 520 // cuándo sale la Ball de la mano y cuándo está el brazo estirado
export function entrenadores(m, { p, r, talla = 1.95, tarima, neon, aRatos, huecos }) {
  const { T, escena } = m, e = {}, sitio = { p, r }
  const suelta = (o) => o.traverse((x) => { x.geometry?.dispose(); if (x.material && x.material !== m.matBorde) { x.material.map?.dispose(); x.material.dispose() } })
  function base(lado, nombre) {
    const g = new T.Group(), color = lado === 'p' ? '#bdf04f' : '#ff5a7a'; g.position.set(sitio[lado][0], 0, sitio[lado][1]); g.rotation.y = lado === 'p' ? Math.PI : 0
    const pon = (geo, mat, y, z = 0) => { const o = new T.Mesh(geo, mat); o.position.set(0, y, z); g.add(o); return o }, S = (c, x) => new T.MeshStandardMaterial({ color: c, roughness: 0.42, metalness: 0.35, ...x })
    // Podio de ocho lados con dos escalones, el canto biselado y una luz tenue de su equipo solo en el frente: sin aros.
    const ocho = (r1, r2, h) => { const o = new T.CylinderGeometry(r1, r2, h, 8, 1); o.rotateY(Math.PI / 8); return o.toNonIndexed() }
    for (const [r1, r2, h, y, c] of [[1.3, 1.36, 0.17, 0.085, 0.72], [1.1, 1.16, 0.15, 0.245, 1], [1.02, 1.1, 0.02, 0.33, 1.25]]) { const q = ocho(r1, r2, h); q.computeVertexNormals(); const o = pon(q, S(new T.Color(tarima).multiplyScalar(c), { flatShading: true }), y); o.receiveShadow = true; o.castShadow = h > 0.1 }
    const luz = pon(new T.PlaneGeometry(0.92, 0.035), new T.MeshBasicMaterial({ color }), 0.035, 1.262); luz.material.color.multiplyScalar(neon ? 1.15 : 0.9)
    if (nombre) { const t = m.lienzo(512, 96, (q) => { q.font = '700 62px "Cabin Condensed",Lexend,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = 11; q.lineJoin = 'round'; q.strokeStyle = '#0b0620'; q.strokeText(nombre, 256, 50, 490); q.fillStyle = '#fff'; q.fillText(nombre, 256, 50, 490) }); pon(new T.PlaneGeometry(1.5, 0.28), new T.MeshBasicMaterial({ map: t, transparent: true }), 0.2, 1.3).rotation.x = -0.12 }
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
    m.persona?.(avatar).then((g) => { if (e[lado] !== x) return; a.real = !!g.real; if (a.real) a.f = m.fichas[clave] = { alto: 1.7, persona: true }; const alto = lim((g.scene.getObjectByName('ec_raiz')?.userData.alto || 62) / 62, 0.72, 1.18); a.talla = a.talla0 = talla * alto; a.viste(g); if (a.real) { a.modera = AFLOJA[avatar] ?? 1; if (avatar === 'valerie') x.reposo = 'reposo2' /* con los brazos bajos, las mangas le arrastraban más que los pies */ } x.brazos = brazos(a); x.listo = true }).catch(() => {}) // sin figura queda su tarima con el nombre
  }
  m.adornos.push((dt, t) => {
    for (const lado in e) {
      const x = e[lado], a = x.a; if (!x.listo) continue
      if (aRatos) { x.quiere = 1; if (!x.fijo && m.reposo && x.reposoDe !== m.reposo) { x.reposoDe = m.reposo; situa(lado, x); x.en = [...x.meta]; x.fijo = !!(m.actores[lado + '0']?.en3d && m.actores[lado + '1']?.en3d) } /* de pie en su sitio: se elige con los primeros en el campo y ya no se mueve de ahí */ }
      if (x.luego && !x.acto && !x.gana && t >= x.luego[1]) { x.acto = x.luego[0]; x.ta = 0; x.luego = null }
      const antes = x.k, corre = aRatos && a.real; x.k = lim(x.k + (x.quiere ? dt / (corre ? 620 : 420) : -dt / (corre ? 700 : 320)), 0, 1); a.grupo.visible = x.k > 0.01; if (!a.grupo.visible) continue
      if (antes < 1 && x.k === 1 && !corre) a.bota(1)
      // Entra de un salto. Al lanzar se echa atrás y suelta el cuerpo hacia delante. Si gana, bota; si pierde, agacha la cabeza.
      const s = suave(x.k), pose = {}; let y = a.piso + (x.quiere && !corre ? Math.sin(x.k * Math.PI) * 0.5 : 0), inclina = 0; a.cuerpo.scale.setScalar(Math.max(0.001, x.k < 1 && !corre ? s : 1))
      // En Campo Libre está plantado detrás de los suyos desde el principio.
      let paso = 0; if (corre) { const [px, pz] = x.meta || sitio[lado]; if (!x.en) x.en = [px, pz]; const dx = px - x.en[0], dz = pz - x.en[1], d = Math.hypot(dx, dz), anda = d > 0.02 && (x.llega || (!x.acto && !x.gana)); if (anda) { const q = m.quieto ? d : Math.min(d, ((x.llega ? 8 : 3.4) * Math.min(1, 0.25 + d) * dt) / 1000); x.en[0] += (dx / d) * q; x.en[1] += (dz / d) * q; x.rumbo = Math.atan2(dx, dz) } else x.llega = false; x.paso = (x.paso || 0) + ((anda && d > 0.12 ? 1 : 0) - (x.paso || 0)) * Math.min(1, dt / 110); paso = m.quieto ? 0 : x.paso; a.grupo.position.x = x.en[0]; a.grupo.position.z = x.en[1]; const mira = (lado === 'p' ? Math.PI : 0) + lim((lado === 'p' ? 1 : -1) * x.en[0] * 0.07, -0.5, 0.5); a.grupo.rotation.y = mira + Math.atan2(Math.sin((x.rumbo || mira) - mira), Math.cos((x.rumbo || mira) - mira)) * paso * 0.9; y += Math.abs(Math.sin(t * 15)) * 0.07 * paso }
      if (x.tira > 0 && !a.real) { x.tira = Math.max(0, x.tira - dt / 760); const k = 1 - x.tira; inclina = k < 0.42 ? -0.14 * suave(k / 0.42) : 0.18 * Math.sin(lim((k - 0.42) / 0.58, 0, 1) * Math.PI);
        // El brazo sube hacia atrás, cae rápido hacia delante, se pasa y vuelve a su sitio.
        const b = x.brazos[0]; if (b) { const carga = k < 0.4 ? suave(k / 0.4) : k < 0.56 ? 1 - suave((k - 0.4) / 0.16) * 1.35 : -0.35 * (1 - suave((k - 0.56) / 0.44)); pose[b.n] = [0, -b.lado * 0.5 * Math.max(0, -carga) * 2.4, b.lado * b.sube * (carga > 0 ? carga : carga * 0.9)]; pose.torso = [0, b.lado * 0.3 * carga, 0]; pose.cabeza = [0, -b.lado * 0.2 * carga, 0] }
        y += k > 0.36 && k < 0.7 ? 0.09 * Math.sin(((k - 0.36) / 0.34) * Math.PI) : 0; if (k > 0.7 && !x.boto) { x.boto = 1; a.bota(1.1) } }
      if (x.gana > 0) { x.alza = Math.min(1, (x.alza || 0) + dt / 380); for (const [i, q] of x.brazos.slice(0, 2).entries()) pose[q.n] = [0, 0, q.lado * suave(x.alza) * (q.sube * 0.85 + 0.16 * Math.sin(t * 9 + i * 1.3))]; const salta = !a.real || (x.tg || 0) % 3600 < 1500, b = salta ? (((a.real ? (x.tg || 0) % 3600 : t * 1000) / 750) % 1) : 0, bot = salta ? Math.sin(b * Math.PI) : 0; y += bot * 0.22; inclina = a.real ? 0 : 0.1 * Math.sin(t * 6); if (b < (x.b || 0)) { a.bota(a.real ? 0.45 : 0.9); if (a.pos !== x.nada) m.chispas.rocia('Luz', a.centro(0.9), { n: 7, fuerza: 1.4, tam: 0.22, ms: 800 }) } x.b = b } else if (x.gana < 0) { x.baja = Math.min(1, (x.baja || 0) + dt / 700); for (const q of x.brazos.slice(0, 2)) pose[q.n] = [0.12 * x.baja, 0, -q.lado * 0.45 * suave(x.baja) * (q.y > 0.55 ? 1 : 0.2)]; pose.torso = [-0.2 * x.baja, 0, 0]; pose.cabeza = [-0.22 * x.baja, 0, 0]; if (!a.real) { inclina = 0.07 * x.baja; a.cuerpo.scale.y *= 1 - 0.06 * x.baja } }
      // Modelo de verdad: carga el brazo atrás, lanza y vuelve; al acabar, brazos arriba o cabeza baja.
      if (a.real) { const fase = x.gana > 0 ? (x.tg = (x.tg || 0) + dt) % 3600 : (x.tg = 0) /* dos saltos con el brazo en alto y luego el puño apretado */; let g = x.gana > 0 ? (x.de.startsWith('valerie|') ? 'lanza1' /* con el brazo en alto, sus mangas le tapan la cara */ : fase < 1500 ? 'celebra' : 'puno') : x.gana < 0 ? 'lamenta' : x.reposo, r = x.gana ? 5 : 6; const A = ACTOS[x.acto]
        if (A) { x.ta += dt; const p = A.t.find((q) => x.ta < q[0]); if (p) [, g, r] = p; else x.acto = null; if (A.bota && x.ta > A.bota[0] && x.ta < A.bota[1] && !m.quieto) { const b = ((x.ta - A.bota[0]) / 500) % 1; y += 0.2 * Math.sin(b * Math.PI); if (b < (x.b2 || 0)) a.bota(0.4); x.b2 = b } }
        if (a.gesto !== g) a.haz(g, r)
        // Nunca del todo quieto: respira, cambia el peso y sigue el combate con la cabeza.
        const s = t + a.fase, l = Math.sin(s * 0.55), b = Math.sin(s * 1.9), libre = x.acto ? 0.3 : 1; pose.pecho = [0.025 * b, 0.05 * l * libre, 0.03 * l]; pose.cabeza = [0.03 * b, 0.22 * Math.sin(s * 0.37) * libre, 0.03 * l]; pose.brazoI = [0.035 * b, 0, 0.02 * b]; pose.brazoD = [0.035 * Math.sin(s * 1.9 + 0.6), 0, -0.02 * b]; pose.antebrazoI = [-0.05 * b, 0, 0]
        const calmo = !x.acto && !x.gana && paso < 0.02; x.quieto = calmo ? (x.quieto || 0) + dt : 0; if (!x.cae && x.quieto > 900 && !m.quieto) relaja(x); if (x.cae) { x.caeK = (x.caeK || 0) + ((calmo ? 1 : 0) - (x.caeK || 0)) * Math.min(1, dt / (calmo ? 380 : 120)); pose.brazoI[2] += x.cae[0] * x.caeK; pose.brazoD[2] += x.cae[1] * x.caeK; pose.antebrazoI[0] -= 0.12 * x.caeK; pose.antebrazoD = [-0.16 * x.caeK, 0, 0]; y += x.pisa }
        if (x.gana > 0) { if (fase < 1500) { pose.brazoD[0] += 0.22 * Math.sin(t * 9); pose.brazoD[2] += 0.1 * Math.sin(t * 9 + 1) } else { const z = Math.max(0, Math.sin((fase - 1500) / 1000 * 7.5)) * Math.max(0, 1 - (fase - 1500) / 1700); pose.antebrazoD = [-0.4 * z - 0.16 * (x.caeK || 0), 0, 0]; pose.brazoD[0] -= 0.3 * z; pose.torso = [0.07 * z, 0, 0]; pose.cabeza[0] += 0.08 * z } }
        // Al perder suspira y niega despacio con la cabeza.
        if (x.gana < 0) { pose.cabeza = [0.05 * Math.sin(s * 1.3), 0.2 * Math.sin(s * 1.6) * Math.max(0, Math.sin(s * 0.4)), 0]; pose.pecho = [0.05 * Math.sin(s * 1.3), 0, 0] }
        if (paso > 0.02) { const c = Math.sin(t * 15) * paso; pose.musloI = [0.75 * c, 0, 0]; pose.musloD = [-0.75 * c, 0, 0]; pose.brazoI = [-0.7 * c, 0, 0]; pose.antebrazoI = [-0.7 * paso, 0, 0]; pose.pecho[0] += 0.16 * paso; if (!x.acto) { pose.brazoD = [0.7 * c, 0, 0]; pose.antebrazoD = [-0.7 * paso, 0, 0] } }
        const tiene = A?.ball && x.ta > A.ball[0] && x.ta < A.ball[1]; if (tiene) { x.ball ||= new Ball(m, 0.07); x.ball.g.position.copy(enMano(lado)); x.ball.g.rotation.y = a.grupo.rotation.y } else if (x.ball) { x.ball.quita(); x.ball = null } }
      // En Campo Libre el tuyo está de espaldas: para alegrarse o lamentarse se gira hacia ti, y se le ve la cara.
      if (corre) { const v = x.acto === 'alegra' || x.acto === 'duele' || x.gana ? 1 : 0; x.vuelto = (x.vuelto || 0) + (v - (x.vuelto || 0)) * Math.min(1, dt / 190); if (lado === 'p') a.grupo.rotation.y += x.vuelto * (x.en[0] > 0.6 ? 2.35 : -2.35); if (x.acto === 'duele' || x.gana < 0) { const k = x.vuelto * Math.min(1, Math.max(0, (x.gana < 0 ? 900 : x.ta - 430) / 500)); pose.torso = [0.2 * k, 0, 0]; pose.pecho = [(pose.pecho?.[0] || 0) + 0.14 * k, 0, 0]; pose.cabeza = [(pose.cabeza?.[0] || 0) + 0.3 * k, 0.16 * Math.sin(t * 2.1) * k, 0]; y -= 0.05 * k } }
      else if (a.real && (x.acto === 'duele' || x.gana < 0)) { x.pena = Math.min(1, (x.pena || 0) + dt / 600); const k = suave(x.pena); pose.torso = [0.13 * k, 0, 0]; pose.cabeza = [(pose.cabeza?.[0] || 0) + 0.24 * k, 0.14 * Math.sin(t * 2.1) * k, 0] } else x.pena = 0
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
  // El mejor hueco detrás de los suyos: que se le vea, sin tapar a ningún Pokémon ni quedar bajo las placas.
  const cruza = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])), area = (c) => Math.max(1e-5, (c[2] - c[0]) * (c[3] - c[1]))
  function situa(lado, x) {
    if (!huecos) return
    const { ojo, blanco } = m.reposo, C = m.enPantalla(m.bultos().filter((b) => b.p[0] !== '@'), ojo, blanco, m.camara.fov), h = x.a.alto || 1.5, [X0, X1, Zs] = huecos[lado], tapan = m.zona?.tapan || []; let mejor = null
    for (let px = X0; px <= X1 + 0.01; px += 0.35) for (const pz of Zs) {
      const q = []; for (const i of [-0.36, 0.36]) for (const y of [0, h]) q.push([px + i, y, pz])
      const c = m.enPantalla([{ p: '', q, hay: true }], ojo, blanco, m.camara.fov)[0]; let v = 9 * (Math.max(0, 0.04 - c[0]) + Math.max(0, c[2] - 0.96)) + 0.05 * Math.hypot(px - sitio[lado][0], pz - sitio[lado][1])
      for (const o of C) { const k = cruza(c, o); if (k) v += o[4] < pz_(o, c) ? ((o.hay ? 1 : 0.35) * k) / area(c) : ((o.hay ? 5 : 1.5) * k) / area(o) }
      for (const z of tapan) v += (1.3 * cruza(c, z)) / area(c)
      if (x.meta && Math.hypot(px - x.meta[0], pz - x.meta[1]) < 0.2) v -= 0.12 // si no gana gran cosa, no se mueve
      if (!mejor || v < mejor.v) mejor = { v, en: [px, pz] }
    }
    x.meta = mejor.en; if (lado === 'p' && m.sitioEntrena) m.sitioEntrena = [...mejor.en, h]
  }
  // Los modelos vienen con los brazos abiertos, como un muñeco. Cuando ya está quieto se mide una vez cuánto le falta a cada brazo para caer junto a la cadera, sin meterse en la ropa, y si sus pies pisan de verdad.
  function relaja(x) {
    const a = x.a, H = a.huesos, v = new T.Vector3(), w = new T.Vector3(), inv = new T.Matrix4(); x.cae = [0, 0]; x.pisa = 0; a.grupo.updateMatrixWorld(true); inv.copy(a.grupo.matrixWorld).invert()
    const mallas = []; a.dibujo.traverse((o) => { if (o.isSkinnedMesh && o.material.side !== T.BackSide) mallas.push(o) }); let cadera = 0, bajo = 9; const P = (H.pelvis || a.cuerpo).getWorldPosition(new T.Vector3()).applyMatrix4(inv)
    for (const o of mallas) { const S = o.geometry.attributes.skinIndex, W = o.geometry.attributes.skinWeight, Q = o.geometry.attributes.position, B = o.skeleton.bones; for (let i = 0; i < Q.count; i += 2) { let h = 0, m = -1; for (let k = 0; k < 4; k++) if (W.getComponent(i, k) > m) { m = W.getComponent(i, k); h = S.getComponent(i, k) } o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.y < bajo) bajo = v.y; if (/pierna|pie|muslo|^ec_x/.test(B[h].name) && Math.abs(v.x - P.x) < a.alto * 0.16) a.piesBajos = Math.min(a.piesBajos ?? 9, v.y); if (/torso|pelvis|muslo|pecho/.test(B[h].name) && Math.abs(v.y - P.y) < a.alto * 0.13) cadera = Math.max(cadera, Math.abs(v.x - P.x)) } }
    x.pisa = lim(-(a.piesBajos ?? bajo), -0.3, 0.1)
    ;['I', 'D'].forEach((l, i) => { const b = H['brazo' + l], c = H['antebrazo' + l]; if (!b || !c) return; b.getWorldPosition(v).applyMatrix4(inv); c.getWorldPosition(w).applyMatrix4(inv); const largo = v.distanceTo(w), d = w.sub(v), lado = Math.sign(v.x - P.x) || 1, abre = Math.atan2(d.x * lado, -d.y), hombro = Math.abs(v.x - P.x), quiere = Math.asin(lim((cadera + a.alto * 0.035 - hombro) / Math.max(0.05, largo * 1.9), 0.1, 0.6)); x.cae[i] = lim(abre - quiere, 0, 0.75) * (l === 'I' ? -1 : 1) })
  }
  let toca = '', vez = 0
  const pz_ = (o, c) => c[4] * 2 // cada bulto suma la distancia de sus ocho esquinas; el entrenador solo tiene cuatro
  const actua = (lado, acto, seg) => { const x = e[lado]; if (!x) return 0; x.acto = acto; x.ta = 0; x.hasta = Math.max(x.hasta, m.tiempo.value + seg); return x.listo && x.a.real }
  return {
    viste,
    actor: (lado) => (e[lado]?.listo ? e[lado].a : null), nombre: (lado) => e[lado]?.de.split('|')[1],
    // Lanzar: devuelve cuánto falta para que la Ball salga de la mano (0 si no hay nadie que la lance).
    manda(lado) { const x = e[lado]; if (!x) return 0; const r = actua(lado, 'tira', 2.1); x.tira = 1; x.boto = 0; return r ? SUELTA : x.listo ? 300 : 0 },
    recoge(lado) { return actua(lado, 'recoge', 2.9) ? APUNTA : 0 },
    ordena(lado) { if (!aRatos) actua(lado, 'ordena', 1.2) },
    // Ha caído uno de ese lado: el suyo acusa el golpe, lo recoge y baja la cabeza; el otro lo celebra. En Gran Coliseo la cámara enseña a uno de los dos (reacciona).
    sobresalta(lado) {
      const t = m.tiempo.value, otro = e[lado === 'p' ? 'r' : 'p'], x = e[lado]
      if (x) { actua(lado, 'sobresalta', 1); x.luego = ['duele', t + 2.4] } if (otro) otro.luego = ['alegra', t + (aRatos ? 0.75 : 3)]
      if (!aRatos) toca = (vez++ % 2 ? lado : lado === 'p' ? 'r' : 'p')
    },
    // A quién enfoca la cámara al irse el que ha caído. Cada vez a uno. Empieza su gesto justo entonces.
    reacciona() { const l = toca, x = e[l]; toca = ''; if (!x?.listo || !x.a.real) return null; if (x.luego) x.luego[1] = m.tiempo.value; return x.a },
    // De dónde sale la Poké Ball.
    mano: (lado) => { const x = e[lado]; if (!x?.listo) return null; if (x.a.real && x.a.huesos.brazoD) return enMano(lado); const b = x.brazos[0]; if (b) return b.h.localToWorld(new T.Vector3(b.x - b.h.position.x, b.y - 0.52 - b.h.position.y, 0.05)); const c = x.a.centro(0.66); c.z += lado === 'p' ? -0.35 : 0.35; c.y += x.a.piso * 0; return c },
    fin(gana) { for (const l in e) { e[l].luego = null; e[l].gana = l === gana ? 1 : -1; e[l].baja = 0; e[l].alza = 0; if (!e[l].a.real) e[l].a.haz(l === gana ? 'alza' : 'caido', 4) } if (e[gana]?.listo) m.plano('gana', e[gana].a) },
    // Para repetir: todo como al principio.
    empieza() { for (const l in e) { e[l].luego = null; e[l].gana = 0; e[l].acto = null; e[l].a.haz(e[l].a.real ? e[l].reposo : 'quieto', 6) } },
  }
}
