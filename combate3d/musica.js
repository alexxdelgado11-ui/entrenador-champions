// Música y sonidos de los combates. Todo se genera aquí con notas: son temas propios, no descargan nada y no usan música de los juegos.
// Los gritos de los Pokémon salen de Pokémon Showdown, de donde ya vienen sus imágenes; si no llegan, no pasa nada.
// Los navegadores no dejan sonar nada hasta el primer toque: despierta() se llama en cada uno.
const F = (n) => 440 * 2 ** ((n - 69) / 12)
// Melodías: [nota MIDI (0 = silencio), duración en semicorcheas]
const TEMAS = {
  // Al aire libre: galope vivo, trompetas y arpegio.
  zafiro: {
    ritmo: 164, onda: 'square', brillo: 2600, bajo: 'triangle', gol: 0,
    acordes: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64], [53, 57, 60], [55, 59, 62], [57, 61, 64], [62, 65, 69], [60, 64, 67], [58, 62, 65], [57, 61, 64], [62, 65, 69], [60, 64, 67], [53, 57, 60], [52, 56, 59]],
    voz: [[69, 3], [72, 3], [76, 4], [74, 2], [72, 2], [71, 2], [72, 6], [69, 2], [65, 4], [69, 4], [71, 3], [74, 3], [79, 4], [77, 2], [76, 2], [74, 2], [76, 10], [0, 2], [71, 2], [72, 2], [76, 3], [81, 3], [79, 4], [76, 2], [74, 2], [72, 2], [77, 6], [76, 2], [72, 4], [74, 4], [74, 3], [79, 3], [83, 4], [81, 2], [79, 2], [78, 2], [81, 12], [0, 4],
      [74, 6], [77, 2], [81, 4], [77, 4], [79, 6], [76, 2], [72, 4], [76, 4], [77, 6], [74, 2], [70, 4], [74, 4], [73, 4], [76, 4], [81, 8], [86, 6], [84, 2], [81, 4], [77, 4], [84, 6], [83, 2], [79, 4], [76, 4], [77, 4], [81, 4], [84, 4], [86, 4], [83, 8], [80, 4], [76, 4]],
    bombo: 'x.....x.x...x...', caja: '....x.......x..x', plato: 'x.x.x.x.x.x.x.x.',
  },
  // Gran estadio: electrónica con bombo a negras y sintetizador ancho.
  revolution: {
    ritmo: 138, onda: 'sawtooth', brillo: 3200, bajo: 'sawtooth', gol: 1,
    acordes: [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 60], [50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [45, 52, 57, 61], [55, 58, 62, 67], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [55, 58, 62, 67], [50, 57, 62, 65], [52, 55, 58, 61], [45, 52, 57, 61]],
    voz: [[74, 2], [0, 1], [74, 1], [77, 2], [74, 2], [81, 4], [79, 2], [77, 2], [74, 6], [72, 2], [70, 4], [74, 4], [72, 2], [0, 1], [72, 1], [76, 2], [72, 2], [79, 4], [77, 2], [76, 2], [72, 4], [69, 4], [72, 4], [76, 4], [74, 2], [0, 1], [74, 1], [77, 2], [81, 2], [86, 4], [84, 2], [81, 2], [82, 6], [81, 2], [77, 4], [74, 4], [77, 3], [81, 3], [84, 2], [81, 4], [77, 4], [76, 6], [73, 2], [76, 4], [81, 4],
      [79, 6], [82, 2], [86, 8], [81, 6], [77, 2], [74, 8], [77, 6], [74, 2], [70, 4], [77, 4], [76, 6], [72, 2], [67, 8], [82, 6], [79, 2], [86, 4], [82, 4], [81, 4], [86, 4], [89, 8], [88, 4], [85, 4], [82, 4], [79, 4], [81, 12], [0, 4]],
    bombo: 'x...x...x...x...', caja: '....x.......x...', plato: '..x...x...x...x.',
  },
}
export function crear(op) {
  let c = null, sale, mus, fx, eco, tema = null, reloj = 0, paso = 0, cuando = 0, tenso = 0, linea = [], deseo = null, ruido = null
  const on = () => op()
  function abre() {
    if (c) return true
    try {
      c = new AudioContext(); sale = c.createDynamicsCompressor(); sale.threshold.value = -16; sale.ratio.value = 5; sale.connect(c.destination)
      mus = c.createGain(); fx = c.createGain(); mus.connect(sale); fx.connect(sale); eco = c.createConvolver(); const n = c.sampleRate * 1.3, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3 } eco.buffer = b; const g = c.createGain(); g.gain.value = 0.22; eco.connect(g).connect(sale)
      ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      volumen(); return true
    } catch { c = null; return false }
  }
  function volumen() { if (!c) return; const v = on(); mus.gain.setTargetAtTime(v.musica ? 0.3 : 0, c.currentTime, 0.08); fx.gain.setTargetAtTime(v.efectos ? 0.6 : 0, c.currentTime, 0.05) }
  // Una nota. fin: a qué frecuencia resbala; corta: filtro.
  function nota(f, t, dur, { onda = 'square', vol = 0.1, fin, corta, al = fx, ata = 0.006, reposo = 0.4, conEco, desafina = 0 } = {}) {
    const o = c.createOscillator(), g = c.createGain(); o.type = onda; o.frequency.setValueAtTime(f, t); if (fin) o.frequency.exponentialRampToValueAtTime(Math.max(20, fin), t + dur); o.detune.value = desafina
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + ata); g.gain.setTargetAtTime(vol * reposo, t + ata, dur * 0.3); g.gain.setTargetAtTime(0.0001, t + dur * 0.85, 0.03); let s = o; if (corta) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corta; s.connect(q); s = q } s.connect(g); g.connect(al); if (conEco) g.connect(eco); o.start(t); o.stop(t + dur + 0.2)
  }
  function soplo(t, dur, { vol = 0.2, tipo = 'highpass', de = 6000, a = de, al = fx, q = 0.8, sube = 0.002, conEco } = {}) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, a), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + sube); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(al); if (conEco) g.connect(eco); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05) }

  // ---- La música, semicorchea a semicorchea ----
  function toca(p, t, d) {
    const T = tema, comp = Math.floor(p / 16) % T.acordes.length, s = p % 16, A = T.acordes[comp], entra = p >= 32 /* dos compases de entrada, sin melodía */, B = comp >= 8
    if (T.bombo[s] === 'x') nota(150, t, 0.16, { onda: 'sine', vol: 0.62, fin: 42, al: mus, reposo: 0.15 })
    if (T.caja[s] === 'x') { soplo(t, 0.15, { vol: 0.26, tipo: 'bandpass', de: 1900, al: mus, conEco: true }); nota(210, t, 0.08, { onda: 'triangle', vol: 0.2, fin: 120, al: mus }) }
    if (T.plato[s] === 'x') soplo(t, s % 4 === 2 && T.gol ? 0.12 : 0.045, { vol: 0.09, de: 8000, al: mus })
    if (comp % 8 === 0 && s === 0 && entra) soplo(t, 1.3, { vol: 0.15, de: 5000, al: mus, conEco: true })
    if (comp % 8 === 7 && s >= 8 && s % 2 === 0) nota(260 - s * 9, t, 0.1, { onda: 'sine', vol: 0.4, fin: 70, al: mus })
    const raiz = A[0] - (A[0] > 55 ? 24 : 12)
    if (T.gol ? s % 4 !== 0 && s % 2 === 0 : s % 2 === 0) nota(F(raiz + (s % 8 === 6 ? 12 : 0)), t, d * 1.7, { onda: T.bajo, vol: T.gol ? 0.17 : 0.3, corta: 520 + 300 * tenso, al: mus })
    nota(F(A[(p * (B ? 3 : 1)) % A.length] + 12 * (1 + (s % 8 > 3 ? 1 : 0))), t, d * 0.8, { onda: 'square', vol: 0.028, corta: 2400, al: mus, conEco: true })
    if (T.gol && (s === 0 || s === 6 || s === 12)) for (const n of A) for (const x of [-7, 7]) nota(F(n + 12), t, d * 2.6, { onda: 'sawtooth', vol: 0.024, corta: 1500 + 900 * tenso, al: mus, conEco: true, desafina: x })
    if (!T.gol && s % 8 === 0) for (const n of A) nota(F(n), t, d * 7, { onda: 'triangle', vol: 0.045, al: mus, ata: 0.03 })
    const L = entra && linea[(p - 32) % linea.length]; if (L) for (const x of [-5, 6]) nota(F(L[0]), t, d * L[1] * 0.92, { onda: T.onda, vol: T.onda === 'square' ? 0.055 : 0.06, corta: T.brillo, al: mus, conEco: true, desafina: x, ata: 0.012, reposo: 0.65 })
    if (L && tenso) nota(F(L[0] + 12), t, d * L[1] * 0.8, { onda: 'square', vol: 0.02, al: mus, conEco: true })
  }
  function bucle() { if (!tema || !c || c.state !== 'running') return; const d = 60 / tema.ritmo / 4; if (cuando < c.currentTime) cuando = c.currentTime + 0.06; while (cuando < c.currentTime + 0.22) { toca(paso++, cuando, d); cuando += d } }
  const suena = (T) => { if (tema === T) return; tema = T; paso = 0; cuando = 0; linea = []; let k = 0; for (const [n, l] of T.voz) { if (n) linea[k] = [n, l]; k += l } linea.length = T.acordes.length * 16; clearInterval(reloj); reloj = setInterval(bucle, 60) }
  const calla = () => { tema = null; clearInterval(reloj); reloj = 0; tenso = 0 }

  // ---- Efectos ----
  const TIMBRE = { Fuego: ['lowpass', 900, 300, 0.42], Agua: ['bandpass', 500, 1500, 0.4], Eléctrico: ['highpass', 3000, 7000, 0.26], Hielo: ['highpass', 5000, 9000, 0.3], Planta: ['bandpass', 2600, 900, 0.28], Roca: ['lowpass', 420, 120, 0.42], Tierra: ['lowpass', 300, 90, 0.5], Volador: ['bandpass', 900, 2600, 0.4], Acero: ['bandpass', 3600, 2400, 0.26], Veneno: ['bandpass', 380, 800, 0.35], Fantasma: ['bandpass', 700, 260, 0.5], Siniestro: ['lowpass', 700, 180, 0.42], Dragón: ['bandpass', 420, 1300, 0.45], Psíquico: ['bandpass', 1200, 2800, 0.4], Hada: ['highpass', 4200, 8000, 0.34], Bicho: ['bandpass', 3000, 1500, 0.28] }
  const arp = (L, t, paso, o) => L.forEach((n, i) => nota(F(n), t + i * paso, o?.dur || 0.18, { onda: 'triangle', vol: 0.12, conEco: true, ...o }))
  const S = {
    clic: (t) => nota(880, t, 0.05, { vol: 0.05 }),
    lanza: (t) => soplo(t, 0.42, { vol: 0.2, tipo: 'bandpass', de: 500, a: 2400, sube: 0.1 }),
    abre: (t) => { nota(1200, t, 0.08, { onda: 'square', vol: 0.09, fin: 2000 }); soplo(t + 0.04, 0.35, { vol: 0.16, de: 3500, a: 9000, conEco: true }) },
    sale: (t) => arp([72, 79, 84, 91], t, 0.05, { vol: 0.08, dur: 0.22 }),
    recoge: (t) => { nota(300, t, 0.95, { onda: 'sawtooth', vol: 0.09, fin: 1300, corta: 2600, conEco: true }); nota(305, t, 0.95, { onda: 'square', vol: 0.04, fin: 1320, conEco: true }) },
    cierra: (t) => { nota(620, t, 0.05, { vol: 0.14, fin: 300 }); nota(1500, t + 0.09, 0.09, { onda: 'sine', vol: 0.12, conEco: true }) },
    carga: (t, tipo) => { const [f, a, b] = TIMBRE[tipo] || ['bandpass', 600, 1400]; soplo(t, 0.5, { vol: 0.13, tipo: f, de: a * 0.6, a: b, sube: 0.3 }) },
    golpe: (t, { tipo, fuerza = 0.5, crit } = {}) => { nota(170, t, 0.2, { onda: 'sine', vol: 0.45 + 0.3 * fuerza, fin: 45 }); soplo(t, 0.14 + 0.12 * fuerza, { vol: 0.32, tipo: 'lowpass', de: 3200, a: 300 }); const x = TIMBRE[tipo]; if (x) soplo(t + 0.02, x[3], { vol: 0.24, tipo: x[0], de: x[1], a: x[2], conEco: true }); if (tipo === 'Acero') nota(1900, t, 0.35, { onda: 'triangle', vol: 0.12, conEco: true }); if (tipo === 'Eléctrico') nota(90, t, 0.26, { onda: 'sawtooth', vol: 0.16, fin: 700 }); if (crit) { nota(1400, t, 0.3, { onda: 'square', vol: 0.09, fin: 300, conEco: true }); nota(80, t + 0.06, 0.4, { onda: 'sine', vol: 0.6, fin: 30 }) } },
    escudo: (t) => arp([76, 83], t, 0.05, { onda: 'sine', dur: 0.5 }), cura: (t) => arp([72, 76, 79, 84, 88], t, 0.07, { onda: 'sine', dur: 0.3 }), sube: (t) => arp([67, 71, 74, 79], t, 0.06, {}), baja: (t) => arp([74, 71, 67, 62], t, 0.07, {}),
    forma: (t) => arp([67, 72, 76, 79], t, 0.07, { onda: 'sine' }), cae: (t) => { nota(520, t, 0.75, { onda: 'triangle', vol: 0.18, fin: 70, conEco: true }); nota(70, t + 0.62, 0.35, { onda: 'sine', vol: 0.5, fin: 32 }) },
    megaCarga: (t) => { nota(70, t, 2, { onda: 'sawtooth', vol: 0.16, fin: 560, corta: 1600, conEco: true, ata: 0.4, reposo: 1 }); nota(71, t, 2, { onda: 'sawtooth', vol: 0.14, fin: 566, corta: 1600, ata: 0.4, reposo: 1 }); for (let i = 0; i < 14; i++) nota(F(60 + i * 2), t + 0.25 + i * 0.12, 0.14, { onda: 'triangle', vol: 0.05 + i * 0.004, conEco: true }) },
    mega: (t) => { nota(110, t, 0.7, { onda: 'sine', vol: 0.8, fin: 28 }); soplo(t, 1.3, { vol: 0.35, tipo: 'lowpass', de: 7000, a: 200, conEco: true }); for (const [i, L] of [[64, 68, 71, 76], [69, 73, 76, 81], [71, 76, 80, 83]].entries()) for (const n of L) nota(F(n), t + 0.12 + i * 0.2, i === 2 ? 0.95 : 0.18, { onda: 'sawtooth', vol: 0.055, corta: 3400, conEco: true }) },
    ilusionCarga: (t) => { nota(420, t, 1.7, { onda: 'sawtooth', vol: 0.09, fin: 60, corta: 1400, conEco: true, reposo: 1 }); nota(446, t, 1.7, { onda: 'square', vol: 0.05, fin: 64, conEco: true, reposo: 1 }) },
    ilusion: (t) => { soplo(t, 0.7, { vol: 0.4, de: 4200, a: 9000, conEco: true }); for (let i = 0; i < 16; i++) nota(1400 + Math.random() * 3600, t + Math.random() * 0.4, 0.12, { onda: 'triangle', vol: 0.05, conEco: true }); nota(120, t, 0.5, { onda: 'sine', vol: 0.6, fin: 35 }) },
    copiaCarga: (t) => { for (let i = 0; i < 12; i++) nota(240 + 130 * Math.sin(i * 1.3) + i * 28, t + i * 0.11, 0.12, { onda: 'sine', vol: 0.14, fin: 420 + i * 40, conEco: true }) }, copia: (t) => arp([69, 76, 81, 88], t, 0.05, { onda: 'sine', dur: 0.4 }),
  }
  const ultimos = new Map()
  const id = (n) => { const x = n.replace('*', ''), sin = (y) => y.toLowerCase().replace(/[^a-z0-9]/g, ''); if (/^(Kommo-o|Porygon-Z|Ho-Oh|Hakamo-o|Jangmo-o)$/.test(x)) return [sin(x)]; const i = x.indexOf('-'); return i < 0 ? [sin(x)] : [sin(x.slice(0, i)) + '-' + sin(x.slice(i + 1)), sin(x.slice(0, i))] }
  function grito(n, { grave = 1, vol = 0.32 } = {}) {
    if (!n || !on().efectos || typeof Audio === 'undefined') return
    const L = id(n), prueba = () => { const x = L.shift(); if (!x) return; const a = new Audio('https://play.pokemonshowdown.com/audio/cries/' + x + '.mp3'); a.volume = vol; a.preservesPitch = false; a.playbackRate = grave; a.onerror = prueba; a.play().catch(() => {}) }; prueba()
  }
  document.addEventListener('visibilitychange', () => { if (c) document.hidden ? c.suspend() : c.resume() })
  return {
    despierta() { if (!on().musica && !on().efectos) return; if (abre() && c.state === 'suspended' && !document.hidden) c.resume(); if (deseo && !tema && on().musica) suena(TEMAS[deseo]) },
    ajusta() { if (c) volumen(); if (!on().musica) calla(); else if (deseo && c) suena(TEMAS[deseo]) },
    // Qué tema toca. null lo para.
    pon(cual) { deseo = cual; if (!cual) return calla(); if (c && on().musica) suena(TEMAS[cual]) },
    tension(v) { tenso = v ? 1 : 0 },
    fx(cual, x, cada = 45) { if (!c || c.state !== 'running' || !on().efectos || !S[cual]) return; const t = c.currentTime; if (t - (ultimos.get(cual) ?? -9) < cada / 1000) return; ultimos.set(cual, t); try { S[cual](t + 0.005, x) } catch {} },
    grito,
    fin(gana) { deseo = null; calla(); if (!c || !on().musica) return; const t = c.currentTime + 0.1; const L = gana ? [[72, 2], [72, 1], [72, 1], [76, 2], [74, 2], [76, 2], [79, 6], [77, 2], [81, 2], [84, 8]] : [[69, 4], [67, 4], [65, 4], [64, 8], [62, 4], [57, 10]]; let k = 0; for (const [n, l] of L) { const u = t + k * 0.105, d = l * 0.105; for (const [x, v] of [[0, 0.1], [gana ? 4 : 3, 0.06], [-12, 0.08]]) nota(F(n + x), u, d * 0.95, { onda: gana ? 'square' : 'triangle', vol: v, corta: 3000, al: mus, conEco: true }); if (gana) nota(130, u, 0.12, { onda: 'sine', vol: 0.4, fin: 50, al: mus }); k += l } },
  }
}
