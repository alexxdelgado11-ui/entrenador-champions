// Barras de vida, textos y mandos. Es la misma para móvil y ordenador: cada vista la coloca con su propio CSS.
import { EQUIPO } from './turnos.js'
export const COLOR = { Normal: '#8f8a78', Fuego: '#d9480f', Agua: '#2468d8', Eléctrico: '#a87900', Planta: '#2f8536', Hielo: '#2a87a5', Lucha: '#b53a1f', Veneno: '#8a35b5', Tierra: '#94602b', Volador: '#5c7dc0', Psíquico: '#d0316f', Bicho: '#6b7f12', Roca: '#7a6a3f', Fantasma: '#5c4683', Dragón: '#5526d9', Siniestro: '#54433a', Acero: '#62728a', Hada: '#c9509a' }
const $ = (s, d = document) => d.querySelector(s)
const I = { pausa: '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>', sigue: '<path d="M7 4.500v15l12-7.500z"/>', salta: '<path d="M4 5v14l8-7zM12 5v14l8-7z"/>', repite: '<path d="M12 5a7 7 0 1 1-6.700 5H2.800L6.600 5l3.900 5H7.400A5 5 0 1 0 12 7z"/>', ajustes: '<path d="M4 7h9.200a3 3 0 0 0 5.600 0H20V5h-1.200a3 3 0 0 0-5.600 0H4zm0 12h1.200a3 3 0 0 0 5.600 0H20v-2h-9.200a3 3 0 0 0-5.600 0H4z"/>', sale: '<path d="M6.400 5 5 6.400 10.600 12 5 17.600 6.400 19l5.600-5.600 5.600 5.600 1.400-1.400-5.600-5.600L19 6.400 17.600 5 12 10.600z"/>' }
export const icono = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`

export class Hud {
  constructor(casa, reloj) {
    this.casa = casa; this.reloj = reloj
    casa.innerHTML = `<div class="turno" role="status"></div><div class="campo" hidden></div>
<div class="fila rival"><div class="ficha" data-p="r0" hidden></div><div class="ficha" data-p="r1" hidden></div></div>
<div class="fila mia"><div class="ficha" data-p="p0" hidden></div><div class="ficha" data-p="p1" hidden></div></div>
<div class="titular" aria-hidden="true"><span></span><b></b></div><div class="caja"><p class="texto" aria-live="polite"></p><ol class="cronica" aria-label="Lo que ha pasado"></ol>
<div class="mandos"><button data-m="pausa" aria-label="Pausa">${icono('pausa')}<span>Pausa</span></button><button data-m="vel" aria-label="Velocidad">1×<span>Velocidad</span></button><button data-m="salta" aria-label="Saltar turno">${icono('salta')}<span>Saltar turno</span></button><button data-m="ajustes" aria-label="Ajustes">${icono('ajustes')}<span>Ajustes</span></button></div></div>
<button class="salir" data-m="sale" aria-label="Salir del combate">${icono('sale')}</button>`
    this.vaciar()
  }
  vaciar() { this.hay = {}; this.casa.querySelectorAll('.ficha').forEach((f) => { f.hidden = true }); $('.cronica', this.casa).innerHTML = ''; $('.campo', this.casa).hidden = true; $('.texto', this.casa).textContent = ''; this.casa.classList.remove('acabado', 'cine', 'pega') }
  ficha(p) { return $(`[data-p="${p}"]`, this.casa) }
  turno(t) { $('.turno', this.casa).textContent = t; const l = document.createElement('li'); l.className = 'sep'; l.textContent = t; $('.cronica', this.casa).append(l) }
  texto(t, tipo) {
    if (!t) return
    const p = $('.texto', this.casa); p.textContent = t; p.style.setProperty('--tipo', tipo ? COLOR[tipo] : 'transparent')
    const c = $('.cronica', this.casa), l = document.createElement('li'); l.textContent = t; c.append(l); c.scrollTop = c.scrollHeight
  }
  entra(pos, mon, v) {
    const m = EQUIPO[mon], f = this.ficha(pos)
    f.innerHTML = `<div class="nom"><b>${m.nombre}</b>${m.signo ? `<i class="signo">${m.signo}</i>` : ''}<small>Nv. 50</small></div><div class="barra" role="img"><i class="cola"></i><i class="vida"></i></div><div class="pie"><span class="tipos">${m.tipos.map((t) => `<em style="--c:${COLOR[t]}">${t}</em>`).join('')}</span><span class="ps"></span></div><span class="marca" hidden></span>`
    f.dataset.max = m.ps; f.dataset.mon = mon; f.hidden = false; f.classList.remove('fuera'); this.vida(pos, v)
  }
  sale(pos) { this.ficha(pos).classList.add('fuera') }
  vida(pos, v) {
    const f = this.ficha(pos), max = +f.dataset.max, k = v / max, pct = v ? Math.max(1, Math.round(k * 100)) : 0
    f.style.setProperty('--v', k); f.style.setProperty('--ms', (this.reloj.salta ? 0 : 600 / this.reloj.vel) + 'ms')
    f.dataset.nivel = k > 0.5 ? 'bien' : k > 0.2 ? 'regular' : 'mal'
    // Como en el juego: de los tuyos sabes los PS exactos (la barra lo dice en su etiqueta); del rival, el tanto por ciento.
    $('.ps', f).textContent = pos[0] === 'p' && !EQUIPO[f.dataset.mon].pct ? `${v}/${max}` : `${pct} %`
    $('.barra', f).setAttribute('aria-label', `Vida: ${pct} %`)
  }
  marca(pos, m, baja) { const x = $('.marca', this.ficha(pos)); x.textContent = m; x.hidden = !m; x.classList.toggle('baja', !!baja) }
  campo(v) { Object.assign(this.hay ||= {}, typeof v === 'string' ? { terreno: v } : v); const N = { sol: 'Sol', lluvia: 'Lluvia', arena: 'Tormenta de arena', nieve: 'Nieve', hierba: 'Campo de Hierba', eléctrico: 'Campo Eléctrico', psíquico: 'Campo Psíquico', niebla: 'Campo de Niebla' }, c = $('.campo', this.casa), t = [this.hay.clima, this.hay.terreno].filter(Boolean); c.hidden = !t.length; c.textContent = t.map((x) => N[x]).join(' · ') }
  activo(pos) { this.casa.querySelectorAll('.ficha').forEach((f) => f.classList.toggle('activa', f.dataset.p === pos)) }
  // Anuncio del ataque. En PC se quitan las barras mientras tanto y al pegar vuelven solo las de quien recibe.
  anuncia(quien, mov, tipo) { const t = $('.titular', this.casa); t.firstChild.textContent = quien + ' usa'; t.lastChild.textContent = `¡${mov}!`; t.style.setProperty('--tipo', COLOR[tipo]); this.casa.classList.add('cine'); this.casa.querySelectorAll('.ficha').forEach((f) => f.classList.remove('ver')) }
  pega(puestos) { puestos.forEach((p) => this.ficha(p).classList.add('ver')); this.casa.classList.add('pega') }
  sinAnuncio() { this.casa.classList.remove('cine', 'pega') }
  final() { this.casa.classList.add('acabado'); const b = $('[data-m=pausa]', this.casa); b.innerHTML = icono('repite') + '<span>Repetir</span>'; b.dataset.m = 'repite'; b.setAttribute('aria-label', 'Repetir') }
  pausado(si) { const b = $('[data-m=pausa]', this.casa); if (!b) return; b.innerHTML = icono(si ? 'sigue' : 'pausa') + `<span>${si ? 'Seguir' : 'Pausa'}</span>`; b.setAttribute('aria-label', si ? 'Seguir' : 'Pausa') }
  empieza() { const b = $('[data-m=repite]', this.casa); if (b) b.dataset.m = 'pausa'; this.vaciar(); this.pausado(false) }
}
