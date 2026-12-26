// Versión 2D: las mismas órdenes que la escena 3D, con imágenes y animaciones del navegador. Para móviles que no pueden con el 3D.
import { COLOR } from './hud.js'
import { EQUIPO } from './turnos.js'
const SD = 'https://play.pokemonshowdown.com/sprites/', HOME = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/'
export class Plano {
  constructor({ casa, reloj, fichas, pc }) {
    Object.assign(this, { casa, reloj, fichas }); this.en = {}
    casa.innerHTML = `<div class="plano" style="background-image:url(../combates-fondos/${pc ? 'arena' : 'pradera-m'}.webp)"></div>`; this.base = casa.firstChild
  }
  cuadro(dt) { this.reloj.avanza(dt) }
  mide() {}
  coloca(pos, mon) {
    this.quita(pos)
    const d = document.createElement('div'), im = new Image(), m = EQUIPO[mon], f = m.gif || (m.id || mon).toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^([^-]+-)(.*)$/, (_, a, b) => a + b.replace(/-/g, '')), mio = pos[0] === 'p'
    d.className = 'p2 ' + pos; im.alt = m.nombre
    // Si falla la imagen animada, la fija; si también falla, su nombre. Nunca un hueco.
    im.onerror = () => { if (!im.dataset.f) { im.dataset.f = 1; im.src = HOME + this.fichas[mon].num + '.png'; im.classList.add('fija'); if (mio) im.style.transform = 'scaleX(-1)' } else { const b = document.createElement('b'); b.textContent = m.nombre; im.replaceWith(b) } }
    im.src = SD + (mio ? 'ani-back/' : 'ani/') + f + '.gif'; d.append(im); this.base.append(d); this.en[pos] = d
    return d
  }
  quita(pos) { this.en[pos]?.remove(); this.en[pos] = null }
  pon(d, x, y, e = 1, br = 1, a = 1) { if (d) { d.style.transform = `translate(${x}px,${y}px) scale(${e})`; d.style.filter = br === 1 ? '' : `brightness(${br})`; d.style.opacity = a } }
  async entra(pos, mon) { const d = this.coloca(pos, mon); await this.reloj.anima(480, (k) => this.pon(d, 0, (1 - k) * 14, 0.2 + 0.8 * k, 1 + 2 * (1 - k), k)); await this.reloj.espera(160) }
  async retira(pos) { const d = this.en[pos]; await this.reloj.anima(420, (k) => this.pon(d, 0, 0, 1 - k, 1 + 2 * k, 1 - k)); this.quita(pos) }
  async cae(pos) { const d = this.en[pos]; await this.reloj.anima(650, (k) => this.pon(d, 0, 60 * k * k, 1, 1 - 0.3 * k, 1 - k)); this.quita(pos) }
  chasquido(d, tipo) { if (!d || this.reloj.salta) return; const f = document.createElement('i'); f.className = 'fx2'; f.style.setProperty('--c', COLOR[tipo] || '#fff'); d.append(f); this.reloj.anima(420, (k) => { f.style.transform = `scale(${0.3 + 1.3 * k})`; f.style.opacity = 1 - k }).then(() => f.remove()); setTimeout(() => f.remove(), 4000) }
  async ataca(pos, obj, { tipo, falla = [] }, golpe) {
    const a = this.en[pos], o = this.en[obj[0]]; if (!a || !o) return golpe()
    const A = a.getBoundingClientRect(), O = o.getBoundingClientRect(), dx = (O.left + O.width / 2 - A.left - A.width / 2) * 0.55, dy = (O.top - A.top) * 0.55
    await this.reloj.anima(260, (k) => this.pon(a, -dx * 0.08 * k, -dy * 0.08 * k)); await this.reloj.anima(210, (k) => this.pon(a, dx * k * k, dy * k * k))
    golpe(); obj.forEach((p) => this.chasquido(this.en[p], tipo))
    await Promise.all([this.reloj.anima(360, (k) => obj.forEach((p) => this.pon(this.en[p], Math.sin(k * 36) * 7 * (1 - k), 0, 1, 1 + 1.4 * (1 - k)))), this.reloj.anima(360, (k) => falla.forEach((p) => this.pon(this.en[p], Math.sin(k * Math.PI) * 34, 0))), this.reloj.anima(360, (k) => this.pon(a, dx * (1 - k), dy * (1 - k)))])
    this.asienta()
  }
  async chispa(pos, que) { this.chasquido(this.en[pos], que === 'cura' ? 'Planta' : que === 'baja' ? 'Agua' : 'Fuego') }
  async aura(pos, tipo) { this.chasquido(this.en[pos], tipo); await this.reloj.espera(500) }
  async carga(pos) { await this.reloj.anima(600, (k) => this.pon(this.en[pos], 0, 0, 1 + 0.08 * k, 1 + 2 * k)) }
  async transforma(pos, mon) { const d = this.coloca(pos, mon); await this.reloj.anima(500, (k) => this.pon(d, 0, 0, 1.08 - 0.08 * k, 3 - 2 * k)) }
  async muestra(tipo) { await this.ataca('p0', [this.en.r1 ? 'r1' : 'r0'], { tipo }, () => {}) }
  asienta() { Object.values(this.en).forEach((d) => this.pon(d, 0, 0)) }
  vacia() { Object.keys(this.en).forEach((p) => this.quita(p)) }
  cierra() { this.casa.innerHTML = '' }
}
