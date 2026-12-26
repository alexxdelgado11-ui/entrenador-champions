// Reloj del combate y lectura de los turnos. La vista (3D o 2D) solo enseña; la vida que se ve sale siempre de turnos.js.
import { EQUIPO, TURNOS } from './turnos.js'

// Un solo reloj para todo: pausar, acelerar y saltar afectan igual a la escena, a los textos y a la vida.
export class Reloj {
  constructor() { this.vel = 1; this.pausa = false; this.salta = false; this.roto = false; this.vivas = new Set(); this.ahora = 0 }
  // Llama a fn(0..1) durante ms. Al saltar, termina de golpe con fn(1).
  anima(ms, fn = () => {}) {
    if (this.roto) return new Promise(() => {}) // al salir o repetir, el guion viejo se queda parado para siempre
    if (this.salta) { fn(1); return Promise.resolve() }
    return new Promise((ok) => this.vivas.add({ t: 0, ms, fn, ok }))
  }
  espera(ms) { return this.anima(ms) }
  // dt real en ms → dt del combate.
  avanza(dt) {
    if (this.pausa) return 0
    dt = Math.min(dt, 100) * this.vel; this.ahora += dt
    for (const a of [...this.vivas]) {
      a.t += dt
      const k = this.salta ? 1 : Math.min(1, a.t / a.ms)
      try { a.fn(k) } catch (e) { console.error(e) }
      if (k >= 1) { this.vivas.delete(a); a.ok() }
    }
    return dt
  }
  rompe() { this.roto = true; this.vivas.clear() }
}

export class Combate {
  constructor({ reloj, hud, vista }) {
    Object.assign(this, { reloj, hud, vista, vida: {}, quien: {}, resto: {}, n: 0, fin: false })
  }
  // Un fallo del dibujo nunca para el combate.
  async ve(que, ...x) { try { await this.vista()[que]?.(...x) } catch (e) { console.error(e) } }
  async juega() {
    for (this.n = 0; this.n < TURNOS.length; this.n++) {
      const t = TURNOS[this.n]
      this.hud.turno(t.titulo)
      for (const p of t.pasos) await this.paso(p)
      if (this.reloj.salta) { this.reloj.salta = false; await this.ve('asienta'); await this.reloj.espera(350) }
    }
    this.fin = true; this.hud.final()
  }
  async texto(t, ms) { if (!t) return; this.hud.texto(t); await this.reloj.espera(ms ?? 500 + t.length * 17) }
  pon(pos, v) { this.vida[pos] = v; this.resto[this.quien[pos]] = v; this.hud.vida(pos, v) }
  async entra(pos, mon) {
    this.quien[pos] = mon; this.vida[pos] = this.resto[mon] ?? EQUIPO[mon].ps
    this.hud.entra(pos, mon, this.vida[pos])
    await this.ve('entra', pos, mon)
  }
  async paso(p) {
    const r = this.reloj
    switch (p.k) {
      case 'dice': return this.texto(p.t)
      case 'entra': if (p.t) this.hud.texto(p.t); await this.entra(p.pos, p.mon); return p.t ? r.espera(500) : undefined
      case 'campo': this.hud.campo(p.v); await Promise.all([this.texto(p.t), this.ve('campo', p.v)]); return
      case 'marca': p.pos.forEach((x) => this.hud.marca(x, p.m, p.baja)); await Promise.all([this.texto(p.t), ...p.pos.map((x) => this.ve('chispa', x, p.baja ? 'baja' : 'cura'))]); return
      case 'vida': Object.entries(p.pos).forEach(([x, v]) => this.pon(x, v)); await Promise.all([this.texto(p.t), ...Object.keys(p.pos).map((x) => this.ve('chispa', x, p.herido ? 'herido' : 'cura'))]); return
      case 'susto': await Promise.all([this.texto(p.t), this.ve('chispa', p.pos, 'susto')]); return
      case 'cae': this.hud.texto(p.t); await this.ve('cae', p.pos); this.hud.sale(p.pos); return r.espera(450)
      case 'cambia': this.hud.texto(p.t); await this.ve('retira', p.pos); this.hud.sale(p.pos); this.hud.texto(p.luego); await this.entra(p.pos, p.mon); return r.espera(450)
      case 'usa': {
        this.hud.texto(p.t, p.tipo); this.hud.activo(p.pos); this.hud.anuncia(EQUIPO[this.quien[p.pos]].nombre, p.mov, p.tipo)
        let dado = false
        const golpe = () => { if (dado) return; dado = true; this.hud.pega([...Object.keys(p.a), ...(p.falla || [])]); Object.entries(p.a).forEach(([x, v]) => this.pon(x, v)) }
        await this.ve('mirada', p.pos); await r.espera(380)
        await this.ve('ataca', p.pos, Object.keys(p.a), { tipo: p.tipo, contacto: p.contacto, falla: p.falla || [] }, golpe)
        golpe() // aunque el dibujo falle, la vida baja
        this.hud.activo(null); this.hud.sinAnuncio()
        return p.luego ? this.texto(p.luego, 1000) : r.espera(320)
      }
    }
  }
}
