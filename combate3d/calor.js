// Deja listos en la gráfica los efectos antes de que hagan falta. Si no, cada uno se prepara en mitad del ataque y da un tirón (hasta medio segundo en un móvil).
// 1. La escena se prepara sin parar la página y no se pinta hasta que está (templa). 2. Durante la entrada se preparan, de pocos en pocos, los materiales de ataques, Ball, mega y Pokémon que aún no han salido.
// 3. Lo preparado no se tira al acabar cada efecto (guarda): three.js lo borra cuando nadie lo usa y volvía a hacerlo en el siguiente ataque.
import { Ball } from './ball.js'
import { crisalida } from './crisalida.js'

const TOPE = 2500 // si la gráfica tarda más, se sigue como siempre
const compila = (m, que) => {
  const antes = m.pinta.getRenderTarget(); m.pinta.setRenderTarget(m.destino?.() || null) // el color de salida depende de dónde se pinta
  try { return m.pinta.compileAsync(que, m.camara, m.escena) } finally { m.pinta.setRenderTarget(antes) }
}
const espera = (p) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise((ok) => setTimeout(ok, TOPE))])

export const templa = (m) => espera(compila(m, m.escena))

// Los programas de la gráfica se quedan mientras dure el campo. Son unas decenas y se comparten.
export function guarda(m) { const P = m.pinta.info.programs; if (P && P.length !== m.guardados) { for (const p of P) if (!p.fijo) { p.fijo = true; p.usedTimes++ } m.guardados = P.length } }
export function suelta(m) { for (const p of [...(m.pinta.info.programs || [])]) if (p.fijo) p.destroy() }

export async function calienta(m, sigue) {
  const { T } = m, map = m.tex.sombra, g3 = m.geo.plano, L = [], hueso = new T.Bone(), tela = new T.SkinnedMesh(g3.clone(), m.matBorde), n = g3.attributes.position.count
  tela.geometry.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(n * 4), 4)); tela.geometry.setAttribute('skinWeight', new T.BufferAttribute(new Float32Array(n * 4).fill(0.25), 4))
  const esqueleto = [], malla = (mat, geo = g3) => L.push(new T.Mesh(geo, mat)), plano = (o, geo) => malla(new T.MeshBasicMaterial({ transparent: true, depthWrite: false, ...o }), geo), cuerpo = (mat) => { const o = new T.SkinnedMesh(tela.geometry, mat); o.bind(new T.Skeleton([hueso])); esqueleto.push(o.skeleton); L.push(o) }
  const bola = new Ball(m); m.escena.remove(bola.g); L.push(bola.g) // la Ball es lo primero que sale
  // Pokémon: los mismos materiales que pone viste() en escena3d.js
  for (const side of [T.DoubleSide, 0]) for (const alphaTest of [0, 0.5]) { const v = { map, color: new T.Color('#fff'), side, alphaTest }; cuerpo(m.piel ? m.piel(v, false) : new T.MeshToonMaterial({ map, gradientMap: m.tex.tonos, side, alphaTest, alphaToCoverage: alphaTest > 0 })) }
  if (m.q.borde && !m.piel) for (const alphaTest of [0, 0.5]) cuerpo(m.linea({ map, color: new T.Color('#fff'), alphaTest }))
  // Ataques, golpes y señales
  for (const fog of [false, true]) L.push(new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, fog })))
  plano({ map, side: T.DoubleSide, fog: false, forceSinglePass: true }); plano({ map }); plano({ side: T.DoubleSide, fog: false })
  malla(new T.MeshLambertMaterial({ flatShading: true })); malla(new T.MeshLambertMaterial({ flatShading: true, transparent: true })); malla(new T.MeshLambertMaterial({ map }))
  malla(new T.MeshLambertMaterial({ map, emissiveMap: map, emissive: '#fff', side: T.DoubleSide, transparent: true, fog: false }))
  const c = crisalida(m, 'mega'); L.push(c); cuerpo(m.matFuego()); cuerpo(new T.MeshLambertMaterial({ map, transparent: true, depthWrite: false }))
  const ola = g3.clone(); ola.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 4).fill(1), 4)); malla(new T.MeshBasicMaterial({ map, transparent: true, vertexColors: true, side: T.DoubleSide, fog: false }), ola)
  const hechos = []
  for (const o of L) { if (!sigue()) break; hechos.push(espera(compila(m, o))); guarda(m); await new Promise((ok) => setTimeout(ok, 50)) }
  await Promise.all(hechos); if (sigue()) guarda(m)
  for (const o of L) o.traverse((x) => { if (x.material && x.material !== m.matBorde) x.material.dispose(); if (x.geometry && x.geometry !== g3) x.geometry.dispose() }); esqueleto.forEach((s) => s.dispose())
}
