// Música y sonidos de los combates, en 2D y en 3D. Los archivos están en sonido/ (CC0, ver LICENCIAS.md) y solo se descargan con un combate en pantalla y el sonido encendido.
// Cada efecto mezcla varias capas (golpe + tipo + sala) con un tono algo distinto cada vez, para que no suene siempre igual. Los gritos salen de Pokémon Showdown; si no llegan, no pasa nada.
// Los navegadores no dejan sonar nada hasta el primer toque: despierta() se llama en cada uno.
const BASE = new URL('./sonido/', import.meta.url).href, V = '?v=2', al = (a, b) => a + Math.random() * (b - a), uno = (...L) => L[Math.floor(Math.random() * L.length)]
export function crear(op) {
  let c = null, sale, mus, fx, eco, tono, piezas = null, sitios = null, pidiendo = null, tema = null, deseo = null, bajito = null
  const vivas = new Set(), voces = new Set() // todo lo que está sonando: las pistas (también las que se están yendo) y los gritos
  const on = () => op()
  function abre() {
    if (c) return true
    try {
      c = new AudioContext(); sale = c.createDynamicsCompressor(); sale.threshold.value = -14; sale.ratio.value = 4; sale.attack.value = 0.004; sale.connect(c.destination); mus = c.createGain(); fx = c.createGain(); tono = c.createBiquadFilter(); tono.type = 'lowpass'; tono.frequency.value = 20000; mus.connect(tono).connect(sale); fx.connect(sale)
      eco = c.createConvolver(); const n = c.sampleRate * 1.6 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let s = 0; for (let i = 0; i < n; i++) { s += ((Math.random() * 2 - 1) - s) * (0.75 - 0.55 * (i / n)); d[i] = s * (1 - i / n) ** 3.2 } } eco.buffer = b; const g = c.createGain(); g.gain.value = 0.5; eco.connect(g).connect(sale)
      volumen(); trae(); return true
    } catch { c = null; return false }
  }
  const trae = () => on().efectos && (pidiendo ||= Promise.all([fetch(BASE + 'efectos.m4a' + V).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)), fetch(BASE + 'efectos.json' + V).then((r) => r.json())]).then(([b, j]) => {
    // Al comprimir, el principio se mueve unas milésimas: se busca dónde empieza de verdad cada sonido.
    const d = b.getChannelData(0), hz = b.sampleRate; sitios = {}; for (const [n, [t, l]] of Object.entries(j)) { let i = Math.max(0, ((t - 0.06) * hz) | 0); const f = ((t + 0.09) * hz) | 0; while (i < f && Math.abs(d[i]) < 0.012) i++; sitios[n] = [Math.max(0, i / hz - 0.002), l + 0.02] } piezas = b
  }).catch(() => { pidiendo = null }))
  function volumen() { if (!c || mudo) return; const v = on(); mus.gain.setTargetAtTime(v.musica ? 0.42 * (v.vol ?? 1) : 0, c.currentTime, 0.12); fx.gain.setTargetAtTime(v.efectos ? 0.7 * (v.vol ?? 1) : 0, c.currentTime, 0.05) }

  // ---- Música: dos reproductores que se turnan, con un fundido corto al dar la vuelta ----
  // Cada archivo acaba con COLA segundos de su propio principio (sonido.mjs): la vuelta cruza dos trozos iguales, y solo cuando el nuevo ya suena.
  const COLA = 0.35, FUNDE = 0.12, TURNO = 0.2, UNA_VEZ = new Set(['victoria', 'derrota'])
  // El iPhone solo deja sonar un reproductor que se haya puesto en marcha con un toque, y el final del combate o la vuelta de un tema llegan solos.
  // Por eso son siempre los mismos cuatro: prepara() los estrena, en silencio, en cuanto se toca la pantalla.
  const cajas = [], CALLADO = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA'
  const otraCaja = () => { const a = new Audio(); a.preload = 'auto'; const k = { a, n: c.createMediaElementSource(a), libre: true, lista: false }; cajas.push(k); return k }
  function prepara() { while (cajas.length < 4) otraCaja(); for (const k of cajas) if (k.libre && !k.lista) { k.a.src = CALLADO; k.a.play().then(() => { k.lista = true }).catch(() => {}) } }
  const suelta = (t) => { t.a.ontimeupdate = null; t.a.pause(); t.a.removeAttribute('src'); t.a.load(); t.k.n.disconnect(); t.g.disconnect(); t.k.libre = true }
  function pista(cual, volar = true, yaSuena) {
    const k = cajas.find((x) => x.libre && x.lista) || cajas.find((x) => x.libre) || otraCaja(), a = k.a; k.libre = false; a.src = BASE + cual + '.m4a' + V; const g = c.createGain(); g.gain.value = 0; k.n.connect(g).connect(mus)
    const t = { a, g, k, cual, muerta: false }; vivas.add(t); const entra = (s) => { if (t.muerta) return; const y = c.currentTime + (volar ? TURNO : 0); g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.setValueAtTime(0.0001, y); g.gain.linearRampToValueAtTime(1, y + s) }
    t.arranca = () => a.play().then(() => { if (!t.muerta) k.lista = true, entra(volar ? 0.9 : FUNDE), yaSuena?.() }).catch(() => {}); t.arranca(); a.ontimeupdate = () => { if (!t.muerta && !t.otra && a.duration && a.duration - a.currentTime < COLA + 0.3 && !UNA_VEZ.has(cual)) { t.otra = true; const s = Math.max(0, a.duration - a.currentTime - COLA); setTimeout(() => { if (t.muerta) return; tema = pista(cual, false, () => { if (t.muerta) return; g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(1, c.currentTime); g.gain.linearRampToValueAtTime(0, c.currentTime + FUNDE) }); setTimeout(() => para(t, 0), 900) }, s * 1000) } }; return t
  }
  function para(t, s = 0.7) { if (!t || t.muerta) return; t.muerta = true; t.g.gain.cancelScheduledValues(c.currentTime); t.g.gain.setTargetAtTime(0, c.currentTime, Math.max(0.01, s / 3)); setTimeout(() => { if (vivas.delete(t)) suelta(t) }, s * 1000 + 200) }
  // Nunca suenan dos a la vez: la de antes se calla del todo antes de que entre la nueva (TURNO).
  const suena = (cual) => { if (tema?.cual === cual) return; for (const t of vivas) para(t, TURNO); tema = pista(cual) }
  const calla = (s) => { for (const t of vivas) para(t, s); tema = null }
  // Se sale del combate: silencio ya, sin fundido. También los sonidos a medias y los gritos.
  function corta() {
    deseo = null
    for (const a of voces) a.pause(); voces.clear(); if (!c) return
    clearTimeout(bajito); const x = c.currentTime; mus.gain.cancelScheduledValues(x); mus.gain.setValueAtTime(0, x); fx.gain.cancelScheduledValues(x); fx.gain.setValueAtTime(0, x)
    for (const t of vivas) { t.muerta = true; suelta(t) } vivas.clear(); tema = null; mudo = true
  }
  let mudo = false
  const vuelve = () => { if (mudo) mudo = false, tono.frequency.cancelScheduledValues(c.currentTime), tono.frequency.setValueAtTime(20000, c.currentTime), volumen() }
  // En los momentos grandes la música se aparta para que se oiga lo que pasa.
  function aparta(s, cuanto = 0.45) { if (!on().musica) return; const t = c.currentTime, v = 0.42 * (on().vol ?? 1); mus.gain.cancelScheduledValues(t); mus.gain.setTargetAtTime(v * cuanto, t, 0.05); mus.gain.setTargetAtTime(v, t + s, 0.35); tono.frequency.cancelScheduledValues(t); tono.frequency.setTargetAtTime(2200, t, 0.08); tono.frequency.setTargetAtTime(20000, t + s, 0.5); clearTimeout(bajito); bajito = setTimeout(volumen, s * 1000 + 1500) }

  // ---- Efectos ----
  function p(n, { t = 0, vol = 0.7, tono: r = 1, varia = 0.05, sala = 0.15, corta, dura, lado = 0 } = {}) {
    if (!piezas || !sitios[n]) return; const s = c.createBufferSource(), g = c.createGain(), en = c.currentTime + t, k = r * al(1 - varia, 1 + varia), [de, largo] = sitios[n], l = Math.min(dura || 9, largo); s.buffer = piezas; s.playbackRate.value = k; g.gain.setValueAtTime(vol, en); if (dura && dura < largo) g.gain.setTargetAtTime(0, en + (l * 0.7) / k, 0.06); let x = s; if (corta) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = corta; x.connect(f); x = f } if (lado && c.createStereoPanner) { const q = c.createStereoPanner(); q.pan.value = lado; x.connect(q); x = q } x.connect(g); g.connect(fx); if (sala) { const e = c.createGain(); e.gain.value = sala; g.connect(e); e.connect(eco) } s.start(en, de, l)
  }
  // Colchón que sube (o baja) mientras se carga algo: varias voces desafinadas y filtradas, no un pitido.
  function sube(de, a, s, vol = 0.07, notas = [1, 1.5, 2]) { const t = c.currentTime, f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.Q.value = 3; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(a > de ? 4200 : 260, t + s); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + s * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + s + 0.12); for (const n of notas) for (const d of [-9, 8]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.detune.value = d; o.frequency.setValueAtTime(de * n, t); o.frequency.exponentialRampToValueAtTime(a * n, t + s); o.connect(f); o.start(t); o.stop(t + s + 0.2) } f.connect(g); g.connect(fx); g.connect(eco) }
  const TIPO = {
    Fuego: (f) => (p('fuego1', { vol: 0.8 * f }), p('fuego2', { t: 0.05, vol: 0.55 * f, tono: 0.9 })), Agua: (f) => (p(uno('agua1', 'agua2'), { vol: 0.8 * f }), p('burbuja', { t: 0.1, vol: 0.4 })), Eléctrico: (f) => (p(uno('rayo1', 'rayo2'), { vol: 0.95 * f }), p('cristal', { vol: 0.18, tono: 1.6 })), Hielo: (f) => (p('hielo1', { vol: 0.8 * f }), p('cristal3', { t: 0.06, vol: 0.4 })),
    Planta: (f) => (p('corta', { vol: 0.6 * f, tono: 0.85 }), p('hoja', { t: 0.04, vol: 0.5 })), Roca: (f) => (p('roca1', { vol: 0.95 * f }), p('roca2', { t: 0.12, vol: 0.6 })), Tierra: (f) => (p('grave', { vol: 0.8 * f, tono: 0.75, sala: 0.3 }), p('roca2', { t: 0.08, vol: 0.7, tono: 0.8 })), Acero: (f) => p(uno('metal1', 'metal2'), { vol: 0.8 * f, sala: 0.35 }),
    Lucha: (f) => p('golpe1', { t: 0.05, vol: 0.7 * f, tono: 0.85 }), Volador: (f) => (p('corta2', { vol: 0.55 * f, tono: 0.7 }), p('corta', { t: 0.07, vol: 0.4, tono: 0.6 })), Veneno: (f) => (p('veneno1', { vol: 0.8 * f }), p('veneno2', { t: 0.13, vol: 0.6 })), Fantasma: (f) => p('espectro', { vol: 0.6 * f, tono: 0.75, sala: 0.5 }), Siniestro: (f) => (p('oscuro', { vol: 0.7 * f, tono: 0.8, sala: 0.4 }), p('corta2', { vol: 0.4, tono: 0.8 })),
    Psíquico: (f) => p('mente', { vol: 0.75 * f, tono: 1.1, sala: 0.45 }), Dragón: (f) => (p('rugido', { vol: 0.45 * f, tono: 0.8, sala: 0.35 }), p('estalla', { t: 0.05, vol: 0.6 })), Hada: (f) => (p('brillo', { vol: 0.8 * f, sala: 0.5 }), p('gema', { t: 0.08, vol: 0.4 })), Bicho: (f) => (p('bicho', { vol: 0.6 * f, tono: 1.2 }), p('hoja', { vol: 0.35, tono: 1.4 })),
  }
  // El color de una consola portátil: onda de pulso (como los juegos clásicos), con deslizamiento, vibrato y ecos, y ruido «a escalones».
  const ondas = {}
  const pulso = (d) => (ondas[d] ||= (() => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) re[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * d); return c.createPeriodicWave(re, im) })())
  function bip(f0, f1, dur, { t = 0, vol = 0.1, d = 0.25, vib = 0, sala = 0.12, ata = 0.003, sigue = 0.55, recta = false } = {}) {
    const o = c.createOscillator(), g = c.createGain(), en = c.currentTime + t; o.setPeriodicWave(pulso(d)); o.frequency.setValueAtTime(f0, en); if (f1 !== f0) (recta ? o.frequency.linearRampToValueAtTime(f1, en + dur) : o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), en + dur))
    if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = vib; lg.gain.value = f0 * 0.035; l.connect(lg).connect(o.frequency); l.start(en); l.stop(en + dur + 0.05) }
    g.gain.setValueAtTime(0.0001, en); g.gain.linearRampToValueAtTime(vol, en + ata); g.gain.linearRampToValueAtTime(vol * sigue, en + dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, en + dur); const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = 7000; o.connect(q).connect(g); g.connect(fx); if (sala) { const e = c.createGain(); e.gain.value = sala; g.connect(e); e.connect(eco) } o.start(en); o.stop(en + dur + 0.03)
  }
  const nt = (n) => 440 * 2 ** ((n - 69) / 12), notas = (L, paso, o = {}) => L.forEach((n, k) => n && bip(nt(n), nt(n), o.dur || paso * 1.6, { ...o, t: (o.t || 0) + k * paso }))
  let granos = null
  // de → a: lo fino que es el grano del ruido. Bajando suena a golpe; subiendo, a soplido.
  function siseo(de, a, dur, { t = 0, vol = 0.2, sala = 0.1, golpes = 1 } = {}) {
    granos ||= (() => { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), x = b.getChannelData(0); let r = 0x7fff, v = 0; for (let k = 0; k < x.length; k++) { if (k % 4 === 0) { const bit = (r ^ (r >> 1)) & 1; r = (r >> 1) | (bit << 14); v = r & 1 ? 1 : -1 } x[k] = v } return b })()
    const s = c.createBufferSource(), g = c.createGain(), en = c.currentTime + t; s.buffer = granos; s.loop = true; s.playbackRate.setValueAtTime(de, en); s.playbackRate.exponentialRampToValueAtTime(a, en + dur); g.gain.setValueAtTime(0.0001, en); for (let k = 0; k < golpes; k++) { const x = en + (k * dur) / golpes; g.gain.linearRampToValueAtTime(vol * (1 - 0.35 * (k / golpes)), x + 0.004); g.gain.exponentialRampToValueAtTime(vol * 0.06, x + dur / golpes) } g.gain.linearRampToValueAtTime(0.0001, en + dur + 0.02); const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = 5200; s.connect(q).connect(g); g.connect(fx); if (sala) { const e = c.createGain(); e.gain.value = sala; g.connect(e); e.connect(eco) } s.start(en); s.stop(en + dur + 0.05)
  }
  const S = {
    clic: () => bip(1050, 1050, 0.045, { vol: 0.07, d: 0.5, sala: 0 }), elige: () => (bip(880, 880, 0.05, { vol: 0.08, d: 0.5, sala: 0 }), bip(1320, 1320, 0.09, { t: 0.05, vol: 0.08, d: 0.5, sala: 0.05 })), atras: () => (bip(880, 880, 0.045, { vol: 0.06, d: 0.5, sala: 0 }), bip(590, 590, 0.07, { t: 0.045, vol: 0.06, d: 0.5, sala: 0 })), nop: () => (bip(165, 165, 0.09, { vol: 0.1, d: 0.5, sala: 0 }), bip(165, 165, 0.12, { t: 0.11, vol: 0.1, d: 0.5, sala: 0 })),
    alarma: () => { for (let k = 0; k < 4; k++) { bip(1480, 1480, 0.1, { t: k * 0.34, vol: 0.055, d: 0.5, sala: 0.04 }); bip(1170, 1170, 0.1, { t: k * 0.34 + 0.12, vol: 0.055, d: 0.5, sala: 0.04 }) } },
    // La Ball: sube y baja por el aire, «clac», y sale con su chorro de estrellas.
    lanza: () => { bip(420, 1500, 0.24, { vol: 0.07, d: 0.125 }); bip(1500, 560, 0.34, { t: 0.24, vol: 0.06, d: 0.125 }); p('corta', { vol: 0.2, tono: 0.55 }) },
    abre: () => { p('cierre', { vol: 0.45, tono: 1.15 }); siseo(1.6, 0.35, 0.16, { vol: 0.16 }); notas([79, 84, 88, 91, 96, 100], 0.034, { t: 0.05, vol: 0.055, d: 0.25, sala: 0.3 }) }, sale: () => { siseo(0.25, 1.9, 0.34, { vol: 0.09, sala: 0.25 }); bip(300, 1250, 0.32, { vol: 0.05, d: 0.125, vib: 22, sala: 0.3 }); p('magia', { vol: 0.25, tono: 1.3, dura: 0.8 }) },
    recoge: () => { bip(1900, 240, 0.85, { vol: 0.07, d: 0.125, vib: 28, sala: 0.3 }); bip(950, 120, 0.85, { vol: 0.045, d: 0.25, vib: 28 }); siseo(1.8, 0.3, 0.8, { vol: 0.06, golpes: 6 }) }, cierra: () => { p('cierre', { vol: 0.5, tono: 1.05 }); bip(1760, 1760, 0.05, { t: 0.02, vol: 0.06, d: 0.5 }); bip(2350, 2350, 0.12, { t: 0.08, vol: 0.05, d: 0.5, sala: 0.25 }) },
    carga: (t) => { if (t === 'Fuego') { siseo(0.3, 1.1, 0.4, { vol: 0.09, golpes: 4 }); p('fuego2', { vol: 0.2, tono: 0.8 }) } else if (t === 'Agua') { for (let k = 0; k < 4; k++) bip(300 + k * 90, 700 + k * 120, 0.08, { t: k * 0.09, vol: 0.05, d: 0.5 }) } else if (t === 'Eléctrico') { for (let k = 0; k < 6; k++) bip(al(900, 2400), al(200, 600), 0.05, { t: k * 0.06, vol: 0.05, d: 0.125 }) } else if (t === 'Roca' || t === 'Tierra') siseo(0.12, 0.05, 0.4, { vol: 0.14, golpes: 3 }); else { bip(260, 780, 0.36, { vol: 0.045, d: 0.25, vib: 14, sala: 0.25 }) } },
    // El golpe dice cómo ha ido: seco si es normal, doble y brillante si es muy eficaz, apagado si es poco eficaz.
    golpe: ({ tipo, fuerza = 0.5, crit, ef } = {}) => {
      const f = 0.6 + 0.5 * fuerza; TIPO[tipo]?.(f * 0.62)
      if (ef === 'muy eficaz') { siseo(1.5, 0.22, 0.13, { vol: 0.34 * f }); siseo(1.9, 0.12, 0.36, { t: 0.1, vol: 0.42 * f, sala: 0.2 }); bip(880, 90, 0.3, { t: 0.1, vol: 0.15, d: 0.5 }); p('golpe3', { t: 0.09, vol: 0.55 * f, tono: 0.85 }) } else if (ef) { siseo(0.3, 0.07, 0.16, { vol: 0.24 * f }); bip(190, 70, 0.14, { vol: 0.12, d: 0.5 }); p('golpe4', { vol: 0.35 * f, tono: 0.75 }) } else { siseo(0.95, 0.13, 0.22, { vol: 0.34 * f, sala: 0.12 }); bip(420, 80, 0.16, { vol: 0.13, d: 0.5 }); p(uno('golpe1', 'golpe2'), { vol: 0.42 * f }) }
      if (crit) { aparta(0.5, 0.3); bip(2600, 1300, 0.09, { vol: 0.09, d: 0.25 }); siseo(2.2, 0.1, 0.55, { t: 0.05, vol: 0.4, sala: 0.35 }); p('estalla', { t: 0.04, vol: 0.7, sala: 0.35 }); p('grave', { t: 0.05, vol: 0.6, tono: 0.7 }) }
    },
    escudo: () => { bip(520, 1560, 0.22, { vol: 0.07, d: 0.25, sala: 0.3 }); bip(1560, 1560, 0.4, { t: 0.2, vol: 0.05, d: 0.25, vib: 16, sala: 0.4 }); p('magia2', { vol: 0.3, sala: 0.4 }) }, escudoGolpe: () => { bip(1800, 1200, 0.07, { vol: 0.1, d: 0.5 }); bip(1500, 1500, 0.3, { t: 0.05, vol: 0.055, d: 0.25, vib: 20, sala: 0.4 }); p('metal2', { vol: 0.4, tono: 1.35, sala: 0.35 }) },
    cura: () => (notas([72, 76, 79, 84, 79, 84, 88, 91], 0.075, { vol: 0.06, d: 0.25, sala: 0.35 }), notas([84, 88, 91, 96, 91, 96, 100, 103], 0.075, { t: 0.037, vol: 0.022, d: 0.125, sala: 0.35 })),
    // Subir y bajar características: tres oleadas, como siempre.
    sube: () => { for (let k = 0; k < 3; k++) bip(330 + 90 * k, 1050 + 280 * k, 0.17, { t: k * 0.15, vol: 0.075, d: 0.25, sala: 0.2 }) }, baja: () => { for (let k = 0; k < 3; k++) bip(1050 - 200 * k, 300 - 60 * k, 0.17, { t: k * 0.15, vol: 0.075, d: 0.25, sala: 0.2 }) }, forma: () => (notas([67, 72, 76, 79, 84], 0.06, { vol: 0.06, d: 0.25, sala: 0.35 }), p('magia', { vol: 0.35, sala: 0.35 })),
    // Se debilita: el grito (lo pone la escena), la caída de tono y el golpe contra el suelo.
    cae: () => { aparta(3, 0.45); bip(880, 70, 0.95, { t: 0.45, vol: 0.085, d: 0.25, vib: 9, sala: 0.35 }); siseo(0.9, 0.06, 0.9, { t: 0.5, vol: 0.07, sala: 0.2 }) }, caeSuelo: () => { siseo(0.35, 0.05, 0.3, { vol: 0.34, sala: 0.25 }); bip(130, 42, 0.22, { vol: 0.2, d: 0.5 }); p('cae', { vol: 0.6, tono: 0.8 }); p('grave', { vol: 0.5, tono: 0.7 }) },
    megaCarga: () => { aparta(3.2, 0.3); sube(65, 260, 2.1, 0.08); for (let k = 0; k < 20; k++) bip(nt(55 + k * 1.7), nt(57 + k * 1.7), 0.09, { t: 0.15 + k * 0.095 - k * k * 0.0009, vol: 0.022 + k * 0.0018, d: 0.25, sala: 0.35 }); p('mente', { vol: 0.4, tono: 0.8, sala: 0.5 }) },
    mega: () => { p('estalla', { vol: 0.9, tono: 0.8, sala: 0.5 }); p('gong', { vol: 0.5, tono: 0.7, sala: 0.5 }); p('grave', { t: 0.04, vol: 0.8, tono: 0.6 }); siseo(2.4, 0.08, 0.9, { vol: 0.3, sala: 0.35 }); for (const [k, L] of [[64, 71, 76], [68, 76, 80], [71, 80, 83], [76, 83, 88]].entries()) for (const n of L) bip(nt(n), nt(n), k === 3 ? 0.75 : 0.11, { t: 0.22 + k * 0.115, vol: 0.04, d: 0.25, vib: k === 3 ? 7 : 0, sala: 0.35 }) },
    ilusionCarga: () => { aparta(2.8, 0.3); sube(420, 60, 1.9, 0.06, [1, 1.19, 1.41]); for (let k = 0; k < 14; k++) bip(al(300, 900), al(120, 300), 0.12, { t: k * 0.12, vol: 0.035, d: 0.125, vib: 30, sala: 0.5 }) }, ilusion: () => { p('cristal2', { vol: 0.85, sala: 0.4 }); p('cristal3', { t: 0.09, vol: 0.6, tono: 0.85, sala: 0.4 }); for (let k = 0; k < 9; k++) bip(al(1400, 3400), al(900, 2000), 0.07, { t: k * 0.045, vol: 0.05, d: 0.125, sala: 0.35 }); siseo(1.4, 0.07, 0.6, { vol: 0.26 }) },
    copiaCarga: () => { aparta(2, 0.45); for (let k = 0; k < 9; k++) bip(180 + k * 45, 420 + k * 70, 0.13, { t: k * 0.13, vol: 0.06, d: 0.5, vib: 18, sala: 0.25 }) }, copia: () => (notas([72, 79, 84, 91], 0.055, { vol: 0.065, d: 0.25, sala: 0.35 }), p('burbuja', { vol: 0.4 })),
  }
  const ultimos = new Map()
  const id = (n) => { const x = n.replace('*', ''), sin = (y) => y.toLowerCase().replace(/[^a-z0-9]/g, ''); if (/^(Kommo-o|Porygon-Z|Ho-Oh|Hakamo-o|Jangmo-o)$/.test(x)) return [sin(x)]; const i = x.indexOf('-'); return i < 0 ? [sin(x)] : [sin(x.slice(0, i)) + '-' + sin(x.slice(i + 1)), sin(x.slice(0, i))] }
  function grito(n, { grave = 1, vol = 0.32 } = {}) {
    if (!n || mudo || !on().efectos || typeof Audio === 'undefined') return
    const L = id(n), prueba = () => { const x = L.shift(); if (!x) return; const a = new Audio('https://play.pokemonshowdown.com/audio/cries/' + x + '.mp3'); a.volume = Math.min(1, vol * (on().vol ?? 1)); a.preservesPitch = false; a.playbackRate = grave; a.onerror = () => { voces.delete(a); prueba() }; a.onended = () => voces.delete(a); voces.add(a); a.play().catch(() => {}) }; prueba()
  }
  document.addEventListener('visibilitychange', () => { if (!c) return; if (document.hidden) { tema?.a.pause(); c.suspend() } else c.resume().then(() => tema && !tema.a.ended && tema.a.play().catch(() => {})) })
  return {
    despierta() { if (!on().musica && !on().efectos) return; if (!abre()) return; trae(); prepara(); if (c.state === 'suspended' && !document.hidden) c.resume(); if (deseo && on().musica && (!tema || tema.a.paused)) { if (tema) tema.arranca(); else suena(deseo) } else if (on().musica && tema && !tema.muerta && tema.a.paused && !tema.a.ended) tema.arranca() },
    ajusta() { if (!on().efectos) { for (const a of voces) a.pause(); voces.clear() } if (c) volumen(); if (!on().musica) c && calla(0.3); else if (deseo && c) suena(deseo); if (c) trae() },
    // Qué tema toca: elige (la selección), zafiro, revolution, clasico o final (a alguien le queda uno). null lo para.
    pon(cual) { if (!cual) return corta(); deseo = cual; if (c) vuelve(); if (c && on().musica) suena(cual) },
    corta,
    fx(cual, x, cada = 45) { if (!c || mudo || c.state !== 'running' || !on().efectos || !S[cual]) return; const t = c.currentTime; if (t - (ultimos.get(cual) ?? -9) < cada / 1000) return; ultimos.set(cual, t); try { S[cual](x) } catch {} },
    grito,
    fin(gana) { deseo = null; if (!c) return; vuelve(); calla(TURNO); if (!on().musica) return; tema = pista(gana ? 'victoria' : 'derrota') },
    // Para las pruebas: qué se oye ahora mismo.
    suenan: () => [...vivas].filter((t) => !t.a.paused).map((t) => [t.cual, +t.g.gain.value.toFixed(2), t.muerta]),
  }
}
