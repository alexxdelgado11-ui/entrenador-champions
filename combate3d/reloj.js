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
