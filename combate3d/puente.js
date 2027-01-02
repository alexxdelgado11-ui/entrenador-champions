// Une la pantalla de Combates (combates-ui.js) con la escena 3D. Solo se descarga cuando alguien pide el 3D.
// La pantalla sigue mandando: barras, textos, tiempos, crónica y resultado son los de siempre. Aquí solo se sustituye el dibujo del campo.
// Si algo falla o el aparato no puede, se quita el 3D y debajo está la versión 2D de siempre, con el combate en el mismo punto.
import { pide, recorta } from './guardado.js'
import { Reloj } from './reloj.js'
import { brilla, lim } from './escena3d.js'
import { CONTACTO, estilo as gestoDe } from './ataques.js'
import { calienta, templa } from './calor.js'

const BASE = new URL('.', import.meta.url).href, PUESTOS = ['p0', 'p1', 'r0', 'r1'], CLAVE = 'ec-3d-calidad-'
const PC = !matchMedia('(max-width:759px),(pointer:coarse) and (hover:none) and (max-height:560px)').matches, LIMITE = (PC ? 80 : 40) * 1048576
// Con el móvil en horizontal, los dos juegos van a pantalla completa como en ordenador, con los mandos mínimos de tumbado.css. Cambia solo al girarlo.
const TUMBADO = matchMedia('(orientation:landscape) and (max-height:560px)')
// Los dos juegos que se pueden elegir. Cada uno trae su campo, su cámara y sus tarjetas, y vale igual en móvil y en ordenador. Solo se descarga el elegido.
// sitios: qué lugar toca con cada estadio de la pantalla de Combates. suple: con cuál se queda mientras la vista no tenga ese decorado (LUGARES).
const ESTILOS = {
  zafiro: { js: './movil.js', css: PC ? [] : ['tumbado.css?v=campo30'], sitios: { arena: 'pradera', final: 'liga', carmesi: 'canon', atardecer: 'otono', pradera: 'bosque', glaciar: 'nieve', playa: 'playa', cueva: 'cueva', agua: 'agua' }, suple: { playa: 'pradera', cueva: 'canon', agua: 'pradera' }, otro: 'bosque' },
  revolution: { js: './pc.js', css: PC ? [] : ['tumbado.css?v=campo30'], sitios: { glaciar: 'planeta', carmesi: 'fragua', atardecer: 'piedra', pradera: 'piedra', playa: 'marea', agua: 'marea', cueva: 'fragua' }, otro: 'neon' },
}
const lugar = (E, campo, estadio) => { const l = E.sitios[estadio] || E.otro; return campo.LUGARES && !campo.LUGARES[l] ? E.suple?.[l] || E.otro : l }
const CHISPA = { quemadura: 'Humo', veneno: 'Toxina', tóxico: 'Toxina', parálisis: 'Eléctrico', congelación: 'Hielo', sueño: 'Sueno' }, MAREA = { confuso: 'Mareo', enamorado: 'Amor', drenadoras: 'Planta' }
const guarda = { leer: (e) => { try { return localStorage.getItem(CLAVE + e) } catch {} }, poner: (e, v) => { try { localStorage.setItem(CLAVE + e, v) } catch {} } }

// op: { imagenes: IMG.p, avisa(texto), alApagar() }
export async function crear(op) {
  const c0 = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !op.fuerza })
  if (!c0) throw new Error('Sin WebGL'); c0.getExtension('WEBGL_lose_context')?.loseContext()
  const hoja = (f) => document.querySelector(`link[data-c3="${f}"]`) || new Promise((ok) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + f; l.dataset.c3 = f; l.onload = l.onerror = ok; document.head.append(l) })
  const campos = {}, prepara = async (e) => { const x = ESTILOS[e]; if (!campos[e]) campos[e] = (await Promise.all([import(x.js), hoja('puente.css'), ...x.css.map(hoja)]))[0] }
  const [T, tresDS, personas, modelos] = await Promise.all([import('./motor/three.js'), fetch(BASE + 'modelos3ds/modelos.json', { cache: 'no-cache' }).then((r) => r.json()).catch(() => ({})), fetch(BASE + 'personas/personas.json', { cache: 'no-cache' }).then((r) => r.json()).catch(() => ({})), fetch(BASE + 'modelos/modelos.json', { cache: 'no-cache' }).then((r) => r.json())])
  // En Campo Libre, quien tiene modelo de 3DS sale con él; los demás, y todos en Gran Coliseo, con el de siempre.
  const suyo = (id) => (estilo === 'zafiro' && tresDS[id] ? { ...tresDS[id], sitio: 'modelos3ds/' } : modelos[id] && { ...modelos[id], sitio: 'modelos/' }), crudos = new Map(), fichas = {}, ruta = (id) => { const x = suyo(id); return `${BASE}${x.sitio}${x.archivo}?v=${x.v}` }
  // Cada modelo se pide una vez. Si falla la red, se puede volver a pedir.
  const bytes = (id) => { if (!modelos[id]) return Promise.reject(new Error('Sin modelo: ' + id)); const k = ruta(id); if (!crudos.has(k)) crudos.set(k, pide(k).catch((e) => { crudos.delete(k); throw e })); return crudos.get(k) }
  const modelo = async (id) => { const n = id.replace('*', ''), x = suyo(n), b = await bytes(n), l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); const g = await l.parseAsync(b.slice(0), ''); if (n !== id) await brilla(g, x.raro, await pide(`${BASE}${x.sitio}${x.raro.archivo}?v=${x.raro.v}`)).catch((e) => console.warn('Sin variocolor', n, e)); return g }
  const persona = async (a) => { if (!/^[a-z0-9-]+$/.test(a || '')) throw 0; const l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); const v = personas[a], g = await l.parseAsync((await pide(v ? `${BASE}personas/${a}.glb?v=${v}` : `${BASE}entrenadores/${a}.glb?v=2`)).slice(0), ''); g.real = !!v; return g }
  const imagen = (id) => new Promise((ok, mal) => { const brillo = id.endsWith('*'); id = id.replace('*', ''); const n = op.imagenes[id]?.[1] || op.imagenes[id?.split('-')[0]]?.[1]; if (!n) return mal(); const l = new T.TextureLoader(); l.setCrossOrigin('anonymous'); l.load(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${brillo ? 'shiny/' : ''}${n}.png`, (t) => { t.colorSpace = T.SRGBColorSpace; ok(t) }, undefined, mal) })

  let m = null, esc = null, lienzo = null, reloj = null, estilo = 'zafiro', calidad, claves = {}, pend = new Set(), vel = () => 1, bucle = 0, medidas = [], calma = 30, ultimo = null, cine = null
  const actor = (el) => m?.actores[el?.dataset?.pos], quieto = op.quieto || (() => false), enCalma = op.calma || (() => false)
  // La cámara viva solo pasea si nadie toca nada: al tocar, o con la ventana de datos abierta, vuelve al combate.
  let toque = 0; for (const x of ['pointerdown', 'pointermove', 'keydown']) addEventListener(x, () => { toque = performance.now() }, { passive: true, capture: true })
  const sigue = (p) => { p = Promise.resolve(p).catch((e) => console.error('3D', e)); pend.add(p); p.finally(() => pend.delete(p)); return p }

  // clave: qué combate es. La primera vez que se abre cada uno, la cámara entra volando.
  const volados = new Set()
  const retrato = () => { try { const c = document.createElement('canvas'); c.width = lienzo.width; c.height = lienzo.height; c.getContext('2d').drawImage(lienzo, 0, 0); c.className = 'c3 c3-ya c3-antes'; c.setAttribute('aria-hidden', 'true'); return c } catch {} }
  function monta(e, cual = estilo, clave, foto) {
    desmonta(); if (cual !== estilo) fino = null; estilo = cual; calidad = op.calidad || guarda.leer(estilo) || (PC ? 'alta' : 'media'); esc = e; reloj = new Reloj()
    lienzo = document.createElement('canvas'); lienzo.className = 'c3'; lienzo.setAttribute('aria-hidden', 'true'); e.querySelector('.ar-estadio').after(lienzo); if (foto) lienzo.after(foto)
    const E = ESTILOS[estilo]; m = campos[estilo].crear({ T, lienzo, reloj, calidad, fichas, modelo, persona, imagen, escenario: op.sitio?.(estilo) || e.dataset.sitio3 || lugar(E, campos[estilo], e.dataset.escenario), quieto: quieto(), ancho: comoPC() }); anchoDe = comoPC(); const plano = m.plano; m.plano = (q, ...x) => (op.zoom?.() === false && !['general', 'paseo', 'grada', 'gana', 'area'].includes(q) ? plano('general') : plano(q, ...x)) /* sin zoom: la cámara se queda en el plano general */; m.calma = enCalma(); m.suena = op.suena; m.sube = hueco(); m.zona = zona() // las barras de vida tapan la parte de abajo
    lienzo.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); if (ev.target === lienzo) apaga('El 3D se ha parado: sigues en 2D.') })
    cine = document.createElement('div'); cine.className = 'c3-titular'; cine.setAttribute('aria-hidden', 'true'); cine.dataset.nt = ''; cine.innerHTML = '<span></span><b></b>'; e.append(cine)
    e.classList.add('ar-3d', comoPC() ? 'ar-3d-pc' : 'ar-3d-movil', 'ar-3d-' + estilo); claves = {}; medidas = []; calma = 30; m.plano('general')
    const entra = clave && !volados.has(clave) && !quieto() && !op.sinVuelo; if (clave) volados.add(clave); let listos = 0 // el campo aparece cuando ya se ha pintado unas veces: antes, la gráfica aún está preparándolo
    const yo = ++bucle, campo = m; let antes = performance.now(), n = 0, frio = true; templa(m).then(() => { frio = false }) // no se pinta hasta que la gráfica lo tiene preparado: así no se para la página
    const paso = (t) => {
      if (yo !== bucle) return
      requestAnimationFrame(paso)
      const dt = Math.max(0, t - antes); antes = t
      grande(esc.isConnected && !!esc.closest('.ar-juego'))
      if (estilo === 'zafiro' && anchoDe !== comoPC()) { const e = esc, u = ultimo; monta(e, estilo, undefined, retrato()); if (u) estado(e, u[0], u[1], u[2], false, u[3]); return } // al girar, su campo tiene otra colocación
      if (document.hidden || !esc.isConnected) return
      const w = esc.clientWidth, h = esc.clientHeight; if (!w || !h || frio) return
      if (w !== m.w || h !== m.h) m.mide(w, h)
      reloj.vel = vel(); m.quieto = quieto(); m.calma = enCalma(); m.paseo = (!op.paseo || op.paseo()) && t - toque > 10000 && !esc.closest('.ar-tablero')?.querySelector('.ar-ins')
      try { m.cuadro(dt); if (++n % 3 === 0) { PUESTOS.forEach((p) => coloca(sitio(p))); huecos() } } catch (err) { console.error(err); return apaga('El 3D ha fallado: sigues en 2D.') }
      if (listos >= 0 && (++listos > 40 || (listos > 4 && dt < 90))) { listos = -1; lienzo.classList.add('c3-ya'); if (foto) { foto.classList.remove('c3-ya'); setTimeout(() => foto.remove(), 500) } if (entra) vuela(); op.alListo?.(esc); calienta(campo, () => m === campo).catch((e) => console.warn('calor', e)) }
      vigila(dt)
    }
    requestAnimationFrame(paso)
    const este = m; objetos().then((g) => { if (m === este) m.objetos.llena(g) }).catch(() => {}) // sin ellos, los ataques usan los efectos dibujados
  }
  let traidos = null
  const objetos = () => (traidos ||= pide(BASE + 'efectos3d.glb?v=1').then((b) => new T.GLTFLoader().parseAsync(b.slice(0), '')).catch((e) => { traidos = null; throw e }))
  // Rótulo del coliseo mientras dura el vuelo. Un toque o el primer ataque lo cortan.
  function vuela() {
    const e = esc, r = document.createElement('div'); r.className = 'c3-vuelo'; r.setAttribute('aria-hidden', 'true')
    const corta = () => m?.aterriza(), n = m.vuela(() => { r.remove(); e.classList.remove('ar-vuela'); e.removeEventListener('pointerdown', corta) })
    if (n) { for (const [k, t] of [['b', n], ['span', 'Combate doble']]) { const x = document.createElement(k); x.textContent = t; r.append(x) } e.append(r) } e.classList.add('ar-vuela') // el combate espera a que acabe (lista3 en combates-ui.js)
    e.addEventListener('pointerdown', corta)
  }
  // En el ordenador el combate ocupa toda la ventana mientras se ve en 3D. La otra clase pone las tarjetas y los ataques del juego elegido.
  const comoPC = () => PC || TUMBADO.matches, hueco = () => (PC ? (estilo === 'zafiro' ? 0.17 : 0.1) : TUMBADO.matches ? (estilo === 'zafiro' ? 0.06 : 0.045) : 0.075); let anchoDe = PC
  // Por dónde pueden moverse los Pokémon sin quedar bajo las placas de vida, los botones o el texto del turno (fracción del campo).
  const ZONAS = { pie: { zona: [0.02, 0.13, 0.98, 0.865], tapan: [[0, 0, 1, 0.115], [0.3, 0.115, 1, 0.18], [0, 0.865, 1, 1]] }, tumbado: { zona: [0.03, 0.12, 0.97, 0.85], tapan: [[0, 0, 0.23, 0.35], [0.77, 0, 1, 0.35], [0, 0.85, 1, 1]] }, pc: { zona: [0.03, 0.1, 0.97, 0.8], tapan: [[0, 0, 0.27, 0.3], [0.73, 0, 1, 0.3], [0.06, 0.78, 0.94, 1]] } }
  const zona = () => ZONAS[PC ? 'pc' : TUMBADO.matches ? 'tumbado' : 'pie']
  const grande = (si) => { const c = document.documentElement.classList, g = comoPC(); c.toggle('ar-grande', si && g); c.toggle('ar-tumbado', si && g && !PC); if (si && m && esc.classList.contains('ar-3d-pc') !== g) { esc.classList.toggle('ar-3d-pc', g); esc.classList.toggle('ar-3d-movil', !g); m.sube = hueco(); m.zona = zona(); m.w = 0 /* se vuelve a medir */ } c.toggle('ar-zafiro', si && estilo === 'zafiro'); c.toggle('ar-revo', si && estilo === 'revolution') }
  function desmonta() { esc?.querySelectorAll('.c3-antes').forEach((x) => x.remove()); m?.aterriza(); grande(false); bucle++; reloj?.rompe(); if (m) try { m.cierra() } catch {} m = null; lienzo?.remove(); cine?.remove(); esc?.classList.remove('ar-3d', 'ar-3d-pc', 'ar-3d-movil', 'ar-3d-zafiro', 'ar-3d-revolution', 'ar-cine', 'ar-pega'); esc = null; pend.clear() }
  function apaga(texto) { const e = esc; desmonta(); if (texto) op.avisa(texto); op.alApagar(e) }
  // Si no llega a unos 35 fotogramas por segundo baja un escalón; si ni en baja llega a 16, vuelve al 2D.
  function vigila(dt) {
    if (calma-- > 0 || dt > 1000 || op.calidad) return
    medidas.push(dt); if (medidas.length < 45) return
    const x = medidas.sort((a, b) => a - b)[22]; medidas = []
    if (!PC && afina(x)) return
    if (calidad === 'baja' ? x > 62 : x > 27) {
      if (calidad === 'baja' && estilo === 'revolution' && op.aligera) return op.aligera() // no puede con el estadio: se pasa al campo, que pide mucho menos
      if (calidad === 'baja') return apaga('Tu aparato va justo con el 3D: sigues en 2D.')
      calidad = calidad === 'alta' ? 'media' : 'baja'; guarda.poner(estilo, calidad); const e = esc, u = ultimo; monta(e, estilo, undefined, retrato()); if (u) estado(e, u[0], u[1], u[2], false, u[3])
    }
  }

  // Más nitidez en el móvil que puede: con el combate fluido se prueba a dibujar con medio punto más de detalle. Si va peor, se quita y no se vuelve a probar con ese campo.
  // fino: null sin probar · { antes: ms de antes, malas } mientras está puesto · false descartado.
  let fino = null
  const detalle = (v) => { m.extra = v; m.w = 0 /* se vuelve a medir */; medidas = []; calma = 20 }
  function afina(x) {
    if (fino === false) return false
    if (!fino) { if (x > 20 || (devicePixelRatio || 1) <= m.q.px) return false; fino = { antes: x }; detalle(0.5); return true }
    if (!m.extra) { detalle(0.5); return true } // campo recién montado (al girar): se le vuelve a poner
    if (x <= Math.max(20, fino.antes * 1.12)) return false
    fino = false; detalle(0); return true
  }

  const sitio = (p) => esc?.querySelector(`.ar-puesto[data-pos="${p}"]`)
  // Lleva a la página dónde cae cada Pokémon en la pantalla: así los números, los avisos y los botones de objetivo salen encima de él.
  const pr = new T.Vector3()
  function coloca(el) {
    const a = actor(el); if (!a) return
    const y = a.alto, P = (h) => { pr.set(a.grupo.position.x, a.grupo.position.y + h, a.grupo.position.z).project(m.camara); return [((pr.x + 1) / 2) * m.w, ((1 - pr.y) / 2) * m.h, pr.z < 1] }
    const [x, y0, delante] = P(0), [, y1] = P(y + a.flota); if (!delante) return
    const h = lim(Math.abs(y0 - y1), 24, m.h * 1.2), w = h * (a.f.largo ? 1.3 : 0.8)
    el._caja = { w, h, flota: 0, x, y: y0, cx: x, cy: y0 - h / 2 }
    const l = Math.round(x) + 'px', t = Math.round(y0) + 'px', al = Math.round((h * 1.12 + 6) / 4) * 4 + 'px', s = el.style // solo si de verdad se ha movido: cada cambio obliga a recolocar la página
    if (s.left !== l) s.left = l; if (s.top !== t) s.top = t; if (s.getPropertyValue('--alto') !== al) s.setProperty('--alto', al)
  }

  const poca = (x) => x.vida > 0 && x.vida <= 25 // con un cuarto de la vida o menos se le nota cansado
  // Al pedir relevo, el hueco que se va a llenar se marca en su sitio del suelo, no donde caería en 2D.
  function huecos() {
    for (const el of esc.querySelectorAll('.ar-vacio-p')) {
      const q = m.puestos[el.dataset.pos]; if (!q) continue
      const P = (dx) => { pr.set(1, 0, 0).applyQuaternion(m.camara.quaternion).multiplyScalar(dx); pr.x += q[0]; pr.y = 0; pr.z += q[1]; pr.project(m.camara); return [((pr.x + 1) / 2) * m.w, ((1 - pr.y) / 2) * m.h, pr.z < 1] }, [x, y, ve] = P(0), w = Math.abs(P(0.75)[0] - x) * 2, h = w * lim((m.ojo.y / Math.max(1, Math.hypot(m.ojo.x - q[0], m.ojo.y, m.ojo.z - q[1]))), 0.12, 0.9)
      Object.assign(el.style, { left: Math.round(x - w / 2) + 'px', top: Math.round(y - h / 2) + 'px', width: Math.round(w) + 'px', height: Math.round(h) + 'px', visibility: ve ? '' : 'hidden' })
    }
  }
  // Pone la escena como dice la página. Con «vivo», quien entra o cambia de forma lo hace con su animación.
  function estado(e, S, c, lista, vivo, quien) {
    if (!m || e !== esc) return
    if (vivo) m.aterriza()
    quien ||= ultimo?.[3]; ultimo = [S, c, lista, quien]
    for (const f in quien) { m.lado(f, S.lados[quien[f].l].cond || {}); m.entrenadores?.viste(f, quien[f].avatar, quien[f].nombre) }
    for (const [pos, x] of lista) {
      const base = x && (modelos[x.especieId] || op.imagenes[x.especieId] ? x.especieId : modelos[x.nombre] || op.imagenes[x.nombre] ? x.nombre : x.especieId), id = x?.brillo && suyo(base)?.raro ? base + '*' : base, k = x ? id + '|' + x.i : ''
      if (x) fichas[id] = { ...suyo(base), alto: x.altura || 1.5 }
      if ((claves[pos] || '') !== k) {
        const mismo = x && claves[pos]?.endsWith('|' + x.i); claves[pos] = k
        if (!x) m.quita(pos)
        else if (!vivo) m.coloca(pos, id)
        else { const como = modos[pos]; delete modos[pos]; sigue(mismo || como ? m.transforma(pos, id) : m.entra(pos, id)) }
      }
      const a = m.actores[pos]; if (!a) continue
      const vol = x.vol || []
      a.oculto = vol.includes('oculto') || vol.includes('comandando'); a.grupo.visible = !a.oculto; a.sufre = CHISPA[x.estado]; a.cansado = poca(x); a.marea = MAREA[vol.find((v) => MAREA[v])]; muneco(a, vol.includes('sustituto'))
    }
    m.terreno(S.terreno?.nombre); m.clima(S.clima?.nombre); m.espacio(!!S.espacio)
    PUESTOS.forEach((p) => coloca(sitio(p)))
  }
  // Sustituto: un muñeco verde ocupa su sitio.
  function muneco(a, si) {
    if (!!a.doble === si) return
    if (!si) { a.grupo.remove(a.doble); a.doble = null; a.cuerpo.visible = true; return }
    if (m.objetos.hay('muneco')) { const o = m.objetos.una('muneco'), g = new T.Group(); o.scale.setScalar(1.5); o.position.y = 0.72; o.rotation.set(-0.75, 0, 0); g.add(o); a.doble = g; a.grupo.add(g); a.cuerpo.visible = false; return }
    const g = new T.Group(), mt = new T.MeshLambertMaterial({ color: '#6fc27c' }), pon = (r, x, y, z, sx = 1, sy = 1) => { const o = new T.Mesh(new T.SphereGeometry(r, 18, 12), mt); o.position.set(x, y, z); o.scale.set(sx, sy, 1); o.castShadow = true; g.add(o) }
    pon(0.42, 0, 0.42, 0, 1, 1); pon(0.4, 0, 0.98, 0, 1.1, 0.95); pon(0.13, 0.28, 1.36, 0, 1, 1.7); pon(0.13, -0.28, 1.36, 0, 1, 1.7); pon(0.14, 0.36, 0.5, 0.18); pon(0.14, -0.36, 0.5, 0.18)
    a.doble = g; a.grupo.add(g); a.cuerpo.visible = false
  }

  // El mismo juego de efectos que EfectosArena, pero en la escena. Lo que no hace falta en 3D se queda en nada.
  const nada = () => {}
  const modos = {} // quién está rompiendo su ilusión o transformándose: el cambio de Pokémon que llega después no es una entrada
  let vuelta = Promise.resolve() // el que ataca puede estar volviendo a su sitio cuando empieza el siguiente
  const X = {
    prepara: nada, acompana: nada, estela: nada, chorro: nada, rafaga: nada, parar: nada, pausa: nada, camara: nada, onda: nada, luz: nada, rocia: nada, polvo: nada, entra: nada, eleva: nada, megaAparece: nada,
    // Anuncio del ataque: en Gran Coliseo, la cámara lo enseña de frente y las barras se apartan.
    anuncia(el, quien, mov, tipo, color) { const a = actor(el); if (!a) return; m.aterriza(); if (estilo === 'revolution') { m.mirada?.(el.dataset.pos); cine.children[0].textContent = quien; cine.children[1].textContent = mov; cine.style.setProperty('--tipo', color); esc.classList.remove('ar-pega'); esc.classList.add('ar-cine') } },
    golpe(el, { tipo, quita = 20, crit }) { const a = actor(el), f = lim(quita / 60 + (crit ? 0.35 : 0), 0.15, 1); pega(); if (a) sigue(m.recibe(a, tipo, X.contacto, 0.5 + 0.7 * f, !!crit)); return f },
    esquiva(el) { const a = actor(el); pega(); if (a) sigue(m.esquiva(a)) },
    inmune(el) { const a = actor(el); pega(); if (a) m.onda(a.centro(), '#c8c8e8', 2, 420) },
    sale(el) { if (actor(el)) sigue(m.retira(el.dataset.pos)).then(() => { claves[el.dataset.pos] = '' }) },
    cae(el) { if (actor(el)) sigue(m.cae(el.dataset.pos)) },
    megaCarga(el, tipo, ms) { if (actor(el)) sigue(m.carga(el.dataset.pos, ms)) },
    escudo(el, golpe) { const a = actor(el); if (!a) return; pega(); m.efectos.escudo(a, '', golpe ? 1150 : 1350, !!golpe); if (golpe) { a.haz('cruza', 16); sigue(reloj.espera(700).then(() => a.gesto === 'cruza' && a.haz('quieto', 7))) } },
    // Señales de estado, estadísticas y curas: siempre dentro de la escena.
    senal(el, que, color, v) { const a = actor(el); if (a) sigue(m.senal(a, que, color, v)) },
    cambia(el, modo, ms) { if (actor(el)) { modos[el.dataset.pos] = modo; sigue(m.carga(el.dataset.pos, ms, modo)) } },
    hecho: () => Promise.all([...pend]),
  }
  const pega = () => esc?.classList.contains('ar-cine') && esc.classList.add('ar-pega')
  const sinCine = () => esc?.classList.remove('ar-cine', 'ar-pega')

  return {
    cajas: () => m && Object.fromEntries(m.enPantalla(m.bultos().filter((b) => b.hay), m.ojo, m.blanco, m.camara.fov).map((c) => [c.p, [...c]])), // para las pruebas
    camara: () => m && { ojo: m.ojo, blanco: m.blanco, abre: m.camara.fov }, // para las pruebas
    PC, modelos, prepara,
    // Con qué juego se está viendo y cuáles están ya descargados.
    estilo: () => estilo, lista: (e) => !!campos[e],
    viva: (e) => !!m && e === esc,
    // A quién se puede apuntar: se encienden suavemente ellos mismos. Sin nadie, se apagan todos.
    senala(l = []) { for (const p of PUESTOS) if (m?.actores[p]) m.actores[p].luce = l.includes(p) },
    monta, estado, apaga, coloca,
    // Quién se ve de verdad en cada puesto: lo usan las pruebas para comparar las dos pantallas.
    visto: () => Object.fromEntries(PUESTOS.map((p) => [p, m?.actores[p]?.mon || ''])),
    efectos(v) { vel = v; return X },
    sinCine,
    // Del atacante a sus objetivos. Se cumple en el momento del golpe y devuelve lo que falta de animación (ms).
    async ataca(el, destinos, { tipo, clase, id }, corto) {
      const a = actor(el); if (!a) return 0
      await vuelta
      const obj = destinos.map((d) => d.dataset.pos).filter((p) => m?.actores[p]); X.contacto = m && CONTACTO.has(gestoDe(id, tipo, clase))
      if (!m) return 0
      if (clase === 'estado' || !obj.length) { await m.apoyo(el.dataset.pos, obj, { tipo, id }); return 0 }
      if (corto) { m.golpeado = { marca: X.contacto ? 'puno' : '', t: reloj.ahora }; a.haz('garra1', 28); await reloj.espera(170); a.haz('quieto', 9); return 0 }
      return new Promise((ok) => { vuelta = sigue(m.ataca(el.dataset.pos, obj, { tipo, clase, id, seco: true }, () => ok(620))).then(() => ok(0)) })
    },
    // Saltar el turno: todo termina de golpe y cada uno en su sitio.
    salta() { if (reloj) reloj.salta = true },
    asienta() { if (!m) return; sinCine(); const r = reloj; r.salta = true; vuelta = Promise.resolve(); const luego = () => { if (r === reloj && m) { r.salta = false; m.lento = 1; m.asienta() } }; setTimeout(() => Promise.race([Promise.all([...pend]), new Promise((ok) => setTimeout(ok, 450))]).then(luego), 60) },
    fin(gana) { if (m) { m.emocion.value = 3; m.entrenadores?.fin(gana); for (const p of PUESTOS) if (m.actores[p]) m.actores[p].haz(p[0] === gana ? 'alza' : 'caido', 4) } },
    // Descarga en segundo plano: primero los del campo, luego el resto de los doce. Nunca bloquea nada.
    async precarga(campo, resto, cual) {
      if (!m && ESTILOS[cual]) estilo = cual // aún no se ha abierto: se bajan los del juego elegido
      const l = [...new Set([...campo, ...resto])].filter((id) => modelos[id] && !crudos.has(ruta(id)))
      for (let i = 0; i < l.length; i += 3) await Promise.allSettled(l.slice(i, i + 3).map(bytes))
      const quedan = new Set(campo.filter((id) => modelos[id]).map(ruta)); if (crudos.size > 40) for (const k of [...crudos.keys()].slice(0, crudos.size - 24)) if (!quedan.has(k)) crudos.delete(k)
      recorta(LIMITE, [...crudos.keys()]).catch(() => {})
    },
  }
}
