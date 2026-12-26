// Arranque del combate 3D. Nada de lo pesado se descarga hasta pulsar «Ver combate 3D».
// Para probar: ?vista=movil|pc · ?calidad=alta|media|baja|2d · ?escenario=neon|piedra · ?limite=MB · ?auto=1 (empieza solo) · ?prueba=1 (deja el combate a mano de las pruebas)
const Q = new URLSearchParams(location.search), $ = (s, d = document) => d.querySelector(s)
const g = { leer(k, d) { try { return localStorage.getItem('ec-3d-' + k) ?? d } catch { return d } }, poner(k, v) { try { localStorage.setItem('ec-3d-' + k, v) } catch {} } }
// Móvil: pantalla estrecha, o táctil sin ratón y baja (un móvil tumbado).
const VISTA = Q.get('vista') || (matchMedia('(max-width:759px),(pointer:coarse) and (hover:none) and (max-height:560px)').matches ? 'movil' : 'pc'), PC = VISTA === 'pc'
document.documentElement.dataset.vista = VISTA
let elegida = Q.get('calidad') || g.leer('calidad', 'auto'), escenario = Q.get('escenario') || g.leer('escenario', 'neon'), juego = null, abriendo = false
const LIMITE = (+Q.get('limite') || (PC ? 80 : 40)) * 1048576
// Una partida de «Tus partidas»: la deja partida.js en esta pestaña.
let PARTIDA = null; if (Q.has('partida')) try { PARTIDA = JSON.parse(sessionStorage.getItem('ec-3d-partida')) } catch {}
if (PARTIDA) { $('h1').textContent = PARTIDA.titulo; $('.et').textContent = 'Tus partidas'; $('#que').textContent = 'Se ve lo que leyó el lector: ataques, vida, cambios y debilitados. Lo que no se leyó no aparece.'; const v = $('.vuelve'); v.textContent = '‹ Volver a la partida'; v.href = '../#combate?p=' + PARTIDA.id }
const mb = (b) => (b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB')

if (PC) {
  $('#escenarios').hidden = false
  document.querySelectorAll('[data-esc]').forEach((b) => { const pinta = () => document.querySelectorAll('[data-esc]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.esc === escenario)); b.onclick = () => { escenario = b.dataset.esc; g.poner('escenario', escenario); pinta() }; pinta() })
}
const css = (h) => new Promise((ok) => { if ($(`link[href="${h}"]`)) return ok(); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; l.onload = l.onerror = ok; document.head.append(l) })
const hayWebgl = (serio) => { try { const c = document.createElement('canvas'), x = c.getContext('webgl2', { failIfMajorPerformanceCaveat: serio }); x?.getExtension('WEBGL_lose_context')?.loseContext(); return !!x } catch { return false } }

$('#ver').onclick = () => abre()
if (Q.has('auto')) abre()

async function abre() {
  if (abriendo) return; abriendo = true
  const t0 = performance.now(), boton = $('#ver'), barra = $('#avance'), nota = $('#nota'); boton.disabled = true; barra.hidden = false; nota.textContent = 'Abriendo…'
  let j
  try {
    const [guardado, { Reloj, Combate }, { Hud, COLOR }, turnos, fichas] = await Promise.all([import('./guardado.js'), import('./director.js'), import('./hud.js'), import('./turnos.js'), fetch('modelos/modelos.json', { cache: 'no-cache' }).then((r) => r.json()), css('combate.css'), css(PC ? 'pc.css' : 'movil.css')])
    if (PARTIDA) turnos.usa(PARTIDA)
    for (const n in turnos.EQUIPO) { const x = turnos.EQUIPO[n]; fichas[n] = { ...fichas[x.id || n], alto: x.alto || fichas[x.id || n]?.alto || 1.6 } }
    j = juego = { Reloj, Combate, guardado, fichas, turnos, COLOR, reloj: new Reloj(), t0, crudos: {} }
    let modo = elegida === '2d' ? '2d' : elegida === 'auto' ? g.leer('auto', PC ? 'alta' : 'media') : elegida
    if (modo !== '2d' && !hayWebgl(elegida === 'auto')) { modo = '2d'; j.aviso = 'Este aparato no puede con el 3D: lo ves en 2D.' }

    // Bytes de un modelo: del navegador si ya se guardó; si no, de la red. Cada uno se pide una sola vez.
    const ruta = (n) => `modelos/${fichas[n].archivo}?v=${fichas[n].v}`
    const salen = Object.values(turnos.SALEN), total = salen.reduce((s, n) => s + (fichas[n]?.peso || 0), 1); let van = 0
    j.bytes = (n, avance) => (j.crudos[n] ||= fichas[n]?.archivo ? guardado.pide(ruta(n), avance).catch((e) => { delete j.crudos[n]; throw e }) : Promise.reject(new Error('Sin modelo: ' + n)))
    if (modo !== '2d') {
      const pasa = (b) => { van += b; barra.style.setProperty('--k', Math.min(1, van / total)); nota.textContent = `Descargando los Pokémon: ${mb(van)} de ${mb(total)}` }
      const plan = $('#enplano'); plan.hidden = false
      const cansado = new Promise((ok) => { plan.onclick = () => ok('2d') })
      const motor = Promise.all([import('./motor/three.js'), import(PC ? './pc.js' : './movil.js'), ...salen.map((n) => j.bytes(n, pasa).catch(() => {}))]).then(([T, V]) => { j.T = T; j.V = V; return modo }).catch((e) => { console.error(e); j.aviso = 'No se pudo cargar el 3D: lo ves en 2D.'; return '2d' })
      modo = await Promise.race([motor, cansado]); plan.hidden = true
    }
    // Pantalla de combate
    document.body.classList.add('jugando')
    const casa = $('#juego'); casa.hidden = false; casa.innerHTML = '<div class="escena"></div><div class="hud"></div>'
    j.casa = $('.escena', casa); j.hud = new Hud($('.hud', casa), j.reloj)
    j.modelo = async (n) => { const b = await j.bytes(n), l = new j.T.GLTFLoader(); l.setMeshoptDecoder(j.T.MeshoptDecoder); return l.parseAsync(b.slice(0), '') }
    j.persona = async (a) => { const l = new j.T.GLTFLoader(); l.setMeshoptDecoder(j.T.MeshoptDecoder); return l.parseAsync((await guardado.pide(`entrenadores/${a}.glb?v=1`)).slice(0), '') }
    j.imagen = (n) => new Promise((ok, mal) => { const l = new j.T.TextureLoader(); l.setCrossOrigin('anonymous'); l.load(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${fichas[n]?.num}.png`, (t) => { t.colorSpace = j.T.SRGBColorSpace; ok(t) }, 0, mal) })
    await monta(modo)
    mandos(); bucle()
    empieza()
    j.abrio = Math.round(performance.now() - t0)
    if (j.aviso) avisa(j.aviso)
    if (Q.has('prueba')) globalThis.combate3d = j
    // La reserva llega mientras se ve el primer turno. Luego se hace sitio si se pasó el límite.
    if (j.modo !== '2d') Promise.all(turnos.RESERVA.map((n) => j.bytes(n).catch(() => {}))).then(() => guardado.recorta(LIMITE, Object.keys(j.crudos).filter((n) => fichas[n]?.archivo).map(ruta)))
  } catch (e) {
    console.error(e); cierra(); nota.textContent = 'No se pudo abrir el combate. Revisa tu conexión y vuelve a probar.'
  } finally { abriendo = false; boton.disabled = false; barra.hidden = true; $('#enplano').hidden = true }
}

// Monta (o cambia en marcha) la escena: 2D, o 3D con una calidad. Los Pokémon que ya estaban siguen en su sitio.
async function monta(modo) {
  const j = juego, estaban = j.combate ? { ...j.combate.quien } : {}, viejo = j.vista
  const vivos = Object.keys(estaban).filter((p) => !j.hud.ficha(p).hidden && !j.hud.ficha(p).classList.contains('fuera'))
  viejo?.cierra(); j.casa.innerHTML = ''
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches
  if (modo !== '2d') try {
    if (!j.T) [j.T, j.V] = await Promise.all([import('./motor/three.js'), import(PC ? './pc.js' : './movil.js')])
    const c = document.createElement('canvas'); c.setAttribute('aria-label', 'Combate en 3D'); c.setAttribute('role', 'img'); j.casa.append(c)
    j.vista = j.V.crear({ T: j.T, lienzo: c, reloj: j.reloj, calidad: modo, fichas: j.fichas, modelo: j.modelo, persona: j.persona, imagen: j.imagen, escenario, quieto })
    const [yo, el] = PARTIDA?.entrenadores || ['red', 'blue']; j.vista.entrenadores?.viste('p', yo, ''); j.vista.entrenadores?.viste('r', el, '')
    c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (juego === j && j.vista?.pinta?.domElement === c) { avisa('El 3D se ha parado: sigues en 2D.'); monta('2d') } })
  } catch (e) { console.error(e); modo = '2d'; j.casa.innerHTML = ''; avisa('No se pudo abrir el 3D: lo ves en 2D.') }
  if (modo === '2d') { const { Plano } = await import('./plano.js'); j.vista = new Plano({ casa: j.casa, reloj: j.reloj, fichas: j.fichas, pc: PC }) }
  j.modo = modo; j.medidas = []; j.calma = 25
  mide(); for (const p of vivos) j.vista.coloca(p, estaban[p]); j.vista.plano?.('general')
}
function mide() { const j = juego; if (j?.vista) j.vista.mide(j.casa.clientWidth, j.casa.clientHeight) }
addEventListener('resize', mide)

function bucle() {
  const j = juego; let antes = performance.now()
  const paso = (t) => {
    if (juego !== j) return
    requestAnimationFrame(paso)
    const dt = t - antes; antes = t
    if (document.hidden) return
    try { j.vista.cuadro(dt) } catch (e) { if (j.modo !== '2d') { console.error(e); avisa('El 3D ha fallado: sigues en 2D.'); monta('2d') } }
    vigila(dt)
  }
  requestAnimationFrame(paso)
}
// Calidad automática: si van pocos fotogramas baja un escalón; si ni en baja llega, pasa a 2D.
function vigila(dt) {
  const j = juego; if (j.calma-- > 0 || dt > 1000) return
  j.medidas.push(dt); if (j.medidas.length < 45) return
  const m = j.medidas.sort((a, b) => a - b)[22]; j.fps = Math.round(1000 / m); j.medidas = []
  if (elegida !== 'auto' || j.modo === '2d') return
  const baja = j.modo === 'baja' ? (m > 62 ? '2d' : null) : m > 27 ? (j.modo === 'alta' ? 'media' : 'baja') : null
  if (baja) { g.poner('auto', baja === '2d' ? 'baja' : baja); avisa(baja === '2d' ? 'Tu aparato va justo con el 3D: sigues en 2D.' : 'Calidad bajada para que vaya fluido.'); monta(baja) }
}

function empieza() {
  const j = juego; j.combate?.reloj.rompe()
  const r = new j.Reloj(); r.vel = j.reloj?.vel || 1; j.reloj = r; j.hud.reloj = r; j.vista.reloj = r
  j.vista.vacia(); j.hud.empieza()
  j.combate = new j.Combate({ reloj: r, hud: j.hud, vista: () => j.vista }); j.combate.juega()
}
function cierra() { const j = juego; if (j) { j.reloj.rompe(); j.vista?.cierra() } juego = null; $('#juego').hidden = true; $('#juego').innerHTML = ''; document.body.classList.remove('jugando'); $('#nota').textContent = '' }
let reloj2; function avisa(t) { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(reloj2); reloj2 = setTimeout(() => { a.hidden = true }, 3800) }

function mandos() {
  const j = juego
  $('.hud').onclick = (e) => {
    const b = e.target.closest('[data-m]'); if (!b) return
    const r = j.reloj
    if (b.dataset.m === 'pausa') { r.pausa = !r.pausa; j.hud.pausado(r.pausa) }
    if (b.dataset.m === 'vel') { r.vel = r.vel === 1 ? 2 : r.vel === 2 ? 0.5 : 1; b.firstChild.data = (r.vel === 0.5 ? '½' : r.vel) + '×' }
    if (b.dataset.m === 'salta' && !j.combate.fin) { r.pausa = false; j.hud.pausado(false); r.salta = true }
    if (b.dataset.m === 'repite') empieza()
    if (b.dataset.m === 'ajustes') ajustes()
    if (b.dataset.m === 'sale') cierra()
  }
}
function ajustes() {
  const j = juego, d = $('#ajustes'), r = j.reloj, estaba = r.pausa; r.pausa = true
  const op = (n, v, t, si) => `<button data-${n}="${v}" aria-pressed="${si}">${t}</button>`
  const pinta = () => {
    d.innerHTML = `<div class="cab"><h2>Ajustes</h2><button data-x>Cerrar</button></div>
<h3>Calidad</h3><div class="ops">${[['auto', 'Automática'], ['alta', 'Alta'], ['media', 'Media'], ['baja', 'Baja'], ['2d', '2D']].map(([v, t]) => op('cal', v, t, elegida === v)).join('')}</div>
${PC && j.modo !== '2d' ? `<h3>Escenario</h3><div class="ops">${Object.entries(j.V.ESCENARIOS).map(([v, t]) => op('es', v, t, escenario === v)).join('')}</div>` : ''}
<h3>Probar efectos por tipo</h3><div class="ops tipos">${Object.entries(j.COLOR).map(([t, c]) => `<button data-tipo="${t}" style="--c:${c}">${t}</button>`).join('')}</div>
<h3>Datos de esta prueba</h3><dl><dt>Tardó en abrir</dt><dd>${(j.abrio / 1000).toFixed(1).replace('.', ',')} s</dd><dt>Modelos descargados ahora</dt><dd>${mb(j.guardado.cuenta.red)}</dd><dt>Modelos que ya estaban guardados</dt><dd>${j.guardado.cuenta.guardados}</dd><dt>Guardado en el navegador</dt><dd>${mb(j.guardado.ocupado())} de ${mb(LIMITE)}</dd><dt>Se ve en</dt><dd>${j.modo === '2d' ? '2D' : '3D, calidad ' + j.modo}</dd><dt>Fotogramas por segundo</dt><dd>${j.fps || 'midiendo'}</dd></dl>
<button data-borra>Borrar los modelos guardados</button>`
  }
  pinta(); d.showModal()
  d.onclick = async (e) => {
    const b = e.target.closest('button')
    if (e.target === d || b?.dataset.x !== undefined) return d.close()
    if (!b) return
    if (b.dataset.cal) { elegida = b.dataset.cal; g.poner('calidad', elegida); await monta(elegida === 'auto' ? g.leer('auto', PC ? 'alta' : 'media') : elegida); pinta() }
    if (b.dataset.es) { escenario = b.dataset.es; g.poner('escenario', escenario); await monta(j.modo); pinta() }
    if (b.dataset.tipo) { d.close(); if (!j.vista.actores && !j.vista.en) return; muestra(b.dataset.tipo) }
    if (b.dataset.borra !== undefined) { await j.guardado.borra(); b.textContent = 'Borrados'; b.disabled = true }
  }
  d.onclose = () => { if (juego === j) { r.pausa = estaba } }
}
// El efecto de un tipo se enseña con otro reloj mientras el combate espera en pausa.
async function muestra(tipo) {
  const j = juego, r = j.reloj, p = new j.Reloj(); j.vista.asienta?.(); j.vista.reloj = p
  try { await j.vista.muestra(tipo) } finally { if (juego === j) j.vista.reloj = r }
}
