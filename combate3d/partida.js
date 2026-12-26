// Convierte una partida de «Tus partidas» en un guion para el visor 3D. Solo se descarga al pulsar «Ver en 3D».
// Sale de lo que leyó el lector: quién usó qué, a quién dio y cuánta vida quedó. Lo que no se leyó no se inventa: ese turno se ve sin esa jugada.
// p: registro con las correcciones ya aplicadas (docs/COACH.md). J: { P, D, tipo(t), mega(especie, objeto) }.
const CAMPO = { Sun: ['clima', 'sol', 'El sol pega fuerte.'], Rain: ['clima', 'lluvia', 'Empieza a llover.'], Sand: ['clima', 'arena', 'Se levanta una tormenta de arena.'], Snow: ['clima', 'nieve', 'Empieza a nevar.'], Grassy: ['terreno', 'hierba', 'El campo se cubre de hierba.'], Electric: ['terreno', 'eléctrico', 'Se electrifica el campo.'], Psychic: ['terreno', 'psíquico', 'El campo se vuelve muy raro.'], Misty: ['terreno', 'niebla', 'Una niebla cubre el campo.'] }
export function guion(p, { P, D, tipo, mega }) {
  const ln = (w) => (w > 9 ? 1 : 0), reg = (w) => (w > 9 ? p.riv[w - 10] : p.yo[w]), EQUIPO = {}, clave = (w, m) => (w > 9 ? 'r' + (w - 10) : 'y' + w) + (m ? 'm' : '')
  const ficha = (w, forma) => { const s = forma || reg(w)?.s, x = P[s]; if (!x) return null; const k = clave(w, !!forma); EQUIPO[k] ||= { nombre: x.e, id: s, tipos: x.t.map(tipo), ps: 100, pct: true }; return k }
  const nombre = (w) => { const r = P[reg(w)?.s]?.e || 'Pokémon'; return ln(w) ? r + ' rival' : r }
  const campo = [[null, null], [null, null]], vida = new Map(), hay = {}, megas = new Set(), pos = (w) => { const l = ln(w), k = campo[l].indexOf(w); return k < 0 ? null : (l ? 'r' : 'p') + k }
  const ps = (w) => vida.get(w) ?? 100, foto = (t) => p.tu.find((x) => x.t === t)
  const mete = (w, t) => {
    // Hueco libre o, si no hay, el sitio de quien ya no está en el turno siguiente.
    const l = ln(w), sig = foto(t + 1)?.a[l].map((i) => i + l * 10) || []
    let k = campo[l].findIndex((x) => x === null); if (k < 0) k = campo[l].findIndex((x) => !sig.includes(x)); if (k < 0) k = 0
    const sale = campo[l][k]; campo[l][k] = w; return [(l ? 'r' : 'p') + k, sale]
  }
  const quien = (w) => clave(w, megas.has(w)), pon = (w) => { ficha(w, megas.has(w) ? mega(reg(w).s, reg(w).i)?.n : null); return quien(w) }
  const TURNOS = [], usados = new Set(), ultimo = Math.max(1, ...p.ev.map((e) => e.t))
  // Salida
  const ini = foto(1)?.a.flatMap((l, n) => l.map((i) => i + n * 10)) || [], primeros = [...new Set([...ini, ...p.ev.filter((e) => e.q === 'e' && e.t <= 1).map((e) => e.w)])].filter((w) => reg(w)?.s)
  const salida = [], cuantos = [0, 0]
  for (const w of primeros.sort((a, b) => ln(b) - ln(a))) if (cuantos[ln(w)]++ < 2) { const [q] = mete(w, 0); salida.push({ k: 'entra', pos: q, mon: pon(w) }) }
  const SALEN = Object.fromEntries(salida.map((x) => [x.pos, x.mon])); if (!salida.length) return null
  TURNOS.push({ titulo: 'Salida', pasos: [...salida, { k: 'dice', t: 'Empieza la partida.' }] })
  for (let t = 1; t <= ultimo; t++) {
    const pasos = [], E = p.ev.filter((e) => e.t === t)
    for (const e of E) {
      const w = e.w, donde = w != null ? pos(w) : null
      if (e.q === 'e') {
        if (donde || !reg(w)?.s || (t === 1 && primeros.includes(w) && salida.some((x) => x.mon === clave(w)))) continue
        const [q, sale] = mete(w, t), mon = pon(w)
        pasos.push(sale !== null ? { k: 'cambia', pos: q, mon, t: `Se retira ${nombre(sale)}.`, luego: `Entra ${nombre(w)}.` } : { k: 'entra', pos: q, mon, t: `Entra ${nombre(w)}.` })
      } else if (e.q === 'm') {
        if (!donde) continue
        const m = D.moves[e.k], a = {}, falla = []
        for (const [x, , queda] of e.d || []) { const q = pos(x); if (q && q !== donde) { a[q] = Math.max(0, Math.min(100, Math.round(queda))); vida.set(x, a[q]) } }
        for (const x of [].concat(e.x || []).flat()) { const q = typeof x === 'number' ? pos(x) : null; if (q && !(q in a)) falla.push(q) }
        const que = m?.e || 'un movimiento que no se leyó'
        pasos.push({ k: 'usa', pos: donde, mov: que, id: e.k, tipo: m ? tipo(m.t) : 'Normal', contacto: m?.c === 'P', a, falla, t: `${nombre(w)} usa ${que}.`, luego: e.f ? 'Pero falla.' : e.c ? '¡Golpe crítico!' : '' })
      } else if (e.q === 'k') { if (donde) { vida.set(w, 0); campo[ln(w)][+donde[1]] = null; pasos.push({ k: 'cae', pos: donde, t: `${nombre(w)} se debilita.` }) } }
      else if (e.q === 'h') { if (donde && Number.isFinite(+e.a)) { const a = Math.max(0, Math.min(100, Math.round(e.a))); if (a === ps(w)) continue; const baja = a < ps(w); vida.set(w, a); pasos.push({ k: 'vida', pos: { [donde]: a }, herido: baja, t: `${nombre(w)} ${baja ? 'pierde' : 'recupera'} vida.` }) } }
      else if (e.q === 'g') { const f = donde && mega(reg(w).s, reg(w).i)?.n; if (f && !megas.has(w)) { megas.add(w); pasos.push({ k: 'mega', pos: donde, mon: pon(w), t: `¡${nombre(w)} megaevoluciona!` }) } }
      else if (e.q === 'c' && CAMPO[e.v]) { const [que, n, t] = CAMPO[e.v]; if (e.f ? hay[que] !== n : false) continue; hay[que] = e.f ? null : n; pasos.push({ k: 'campo', v: { [que]: hay[que] }, t: e.f ? (que === 'clima' ? 'El tiempo vuelve a la normalidad.' : 'El campo vuelve a la normalidad.') : t }) }
    }
    // Lo que no se vio en los sucesos pero sí en la foto del turno siguiente: la vida que tenía cada uno.
    const f = foto(t + 1), cura = {}
    if (f) for (const l of [0, 1]) for (const k of [0, 1]) { const w = campo[l][k]; if (w === null) continue; const v = f.ps[l]?.[w - l * 10]; if (Number.isFinite(v) && v > 0 && Math.abs(v - ps(w)) >= 2) { cura[(l ? 'r' : 'p') + k] = Math.round(v); vida.set(w, Math.round(v)) } }
    if (Object.keys(cura).length) pasos.push({ k: 'vida', pos: cura, t: 'La vida queda así al acabar el turno.' })
    if (pasos.length) TURNOS.push({ titulo: 'Turno ' + t, pasos })
    pasos.forEach((x) => usados.add(x.k))
  }
  TURNOS.at(-1).pasos.push({ k: 'dice', t: { G: '¡Ganaste la partida!', P: 'Perdiste la partida.', E: 'La partida acabó en empate.' }[p.res] || 'Fin de la partida.' })
  return usados.has('usa') ? { EQUIPO, SALEN, RESERVA: Object.keys(EQUIPO).filter((k) => !Object.values(SALEN).includes(k)), TURNOS, titulo: 'Tu partida en 3D', id: p.id } : null
}
// Deja el guion en esta pestaña y abre el visor.
export function abre(p, J) {
  const g = guion(p, J); if (!g) return false
  sessionStorage.setItem('ec-3d-partida', JSON.stringify(g)); location.href = new URL('./?partida=1', import.meta.url).href
  return true
}
