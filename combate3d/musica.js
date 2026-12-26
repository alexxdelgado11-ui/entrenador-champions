// Música y sonidos de los combates, en 2D y en 3D. Los archivos están en sonido/ (CC0, ver LICENCIAS.md) y solo se descargan con un combate en pantalla y el sonido encendido.
// Cada efecto mezcla varias capas (golpe + tipo + sala) con un tono algo distinto cada vez, para que no suene siempre igual. Los gritos salen de Pokémon Showdown; si no llegan, no pasa nada.
// Los navegadores no dejan sonar nada hasta el primer toque: despierta() se llama en cada uno.
const BASE = new URL('./sonido/', import.meta.url).href, V = '?v=1', al = (a, b) => a + Math.random() * (b - a), uno = (...L) => L[Math.floor(Math.random() * L.length)]
export function crear(op) {
  let c = null, sale, mus, fx, eco, tono, piezas = null, sitios = null, pidiendo = null, tema = null, deseo = null, bajito = null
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
  function volumen() { if (!c) return; const v = on(); mus.gain.setTargetAtTime(v.musica ? 0.42 : 0, c.currentTime, 0.12); fx.gain.setTargetAtTime(v.efectos ? 0.7 : 0, c.currentTime, 0.05) }

  // ---- Música: dos reproductores que se turnan, con un fundido corto al dar la vuelta ----
  const FUNDE = 0.35
  function pista(cual, volar = true) {
    const a = new Audio(BASE + cual + '.m4a' + V); a.crossOrigin = 'anonymous'; a.preload = 'auto'; const g = c.createGain(); g.gain.value = 0; c.createMediaElementSource(a).connect(g).connect(mus)
    const t = { a, g, cual, muerta: false }; const entra = (s) => { g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + s) }
    a.play().then(() => entra(volar ? 0.9 : FUNDE)).catch(() => {}); a.addEventListener('timeupdate', () => { if (!t.muerta && !t.otra && a.duration && a.duration - a.currentTime < FUNDE + 0.3 && cual !== 'victoria') { t.otra = true; const s = Math.max(0, a.duration - a.currentTime - FUNDE); setTimeout(() => { if (t.muerta) return; tema = pista(cual, false); g.gain.setTargetAtTime(0, c.currentTime, FUNDE / 3); setTimeout(() => para(t, 0), 900) }, s * 1000) } }); return t
  }
  function para(t, s = 0.7) { if (!t || t.muerta) return; t.muerta = true; t.g.gain.cancelScheduledValues(c.currentTime); t.g.gain.setTargetAtTime(0, c.currentTime, Math.max(0.01, s / 3)); setTimeout(() => { t.a.pause(); t.a.src = '' ; t.g.disconnect() }, s * 1000 + 200) }
  const suena = (cual) => { if (tema?.cual === cual) return; para(tema); tema = pista(cual) }
  const calla = (s) => { para(tema, s); tema = null }
  // En los momentos grandes la música se aparta para que se oiga lo que pasa.
  function aparta(s, cuanto = 0.45) { if (!on().musica) return; const t = c.currentTime, v = 0.42; mus.gain.cancelScheduledValues(t); mus.gain.setTargetAtTime(v * cuanto, t, 0.05); mus.gain.setTargetAtTime(v, t + s, 0.35); tono.frequency.cancelScheduledValues(t); tono.frequency.setTargetAtTime(2200, t, 0.08); tono.frequency.setTargetAtTime(20000, t + s, 0.5); clearTimeout(bajito); bajito = setTimeout(volumen, s * 1000 + 1500) }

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
  const S = {
    clic: () => p('cierre2', { vol: 0.25, sala: 0 }),
    lanza: () => p('corta', { vol: 0.35, tono: 0.55 }), abre: () => (p('cierre', { vol: 0.6 }), p('magia2', { t: 0.05, vol: 0.55, tono: 1.2, sala: 0.4 })), sale: () => p('magia', { vol: 0.5, tono: 1.25, sala: 0.35, dura: 1.1 }), recoge: () => (p('cierre2', { vol: 0.5 }), p('vuelve', { vol: 0.75, sala: 0.35 }), sube(180, 520, 1, 0.03)), cierra: () => (p('cierre', { vol: 0.7, tono: 0.9 }), p('gema', { t: 0.12, vol: 0.2 })),
    carga: (t) => { if (t === 'Fuego') p('fuego2', { vol: 0.3, tono: 0.8 }); else if (t === 'Agua') p('burbuja', { vol: 0.35, tono: 0.8 }); else if (t === 'Eléctrico') p('rayo2', { vol: 0.35, tono: 1.2, dura: 0.5 }); else if (t === 'Roca' || t === 'Tierra') p('roca2', { vol: 0.35, tono: 0.7 }); else p('corta', { vol: 0.22, tono: 0.5 }) },
    golpe: ({ tipo, fuerza = 0.5, crit } = {}) => { const f = 0.6 + 0.5 * fuerza; p(uno('golpe1', 'golpe2', 'golpe4'), { vol: 0.75 * f, tono: 1.05 - 0.2 * fuerza }); if (fuerza > 0.45) p('golpe3', { vol: 0.55 * f, tono: 0.85 }); TIPO[tipo]?.(f); if (crit) { aparta(0.5, 0.3); p('estalla', { vol: 0.95, sala: 0.4 }); p('grave', { t: 0.03, vol: 0.8, tono: 0.7 }); p('cristal', { t: 0.02, vol: 0.4 }) } },
    escudo: () => (p('magia2', { vol: 0.6, tono: 0.9, sala: 0.45 }), p('gema', { vol: 0.35, tono: 0.7 })), escudoGolpe: () => (p('metal2', { vol: 0.55, tono: 1.3, sala: 0.5 }), p('magia2', { t: 0.03, vol: 0.5, tono: 1.3, sala: 0.4 })),
    cura: () => (p('cura', { vol: 0.7, sala: 0.4 }), p('brillo', { t: 0.15, vol: 0.45, tono: 1.3 })), sube: () => p('brillo', { vol: 0.6, tono: 1.25, sala: 0.35 }), baja: () => p('brillo', { vol: 0.55, tono: 0.6, sala: 0.35 }), forma: () => p('magia', { vol: 0.55, sala: 0.4 }),
    cae: () => { aparta(1.1, 0.5); p('oscuro', { vol: 0.4, tono: 0.6, sala: 0.4 }); p('cae', { t: 0.55, vol: 0.85, tono: 0.8 }); p('grave', { t: 0.57, vol: 0.7, tono: 0.7 }) },
    megaCarga: () => { aparta(3.2, 0.3); sube(65, 260, 2.1, 0.09); p('mente', { vol: 0.6, tono: 0.8, sala: 0.5 }); p('magia', { t: 0.9, vol: 0.5, tono: 0.85, sala: 0.5 }) },
    mega: () => { p('estalla', { vol: 1, tono: 0.8, sala: 0.5 }); p('gong', { vol: 0.75, tono: 0.7, sala: 0.5 }); p('grave', { t: 0.04, vol: 0.9, tono: 0.6 }); p('cristal2', { t: 0.02, vol: 0.4, sala: 0.4 }); p('campana', { t: 0.3, vol: 0.4, sala: 0.5 }) },
    ilusionCarga: () => { aparta(2.8, 0.3); sube(420, 60, 1.9, 0.07, [1, 1.19, 1.41]); p('espectro', { vol: 0.6, tono: 0.55, sala: 0.6 }) }, ilusion: () => { p('cristal2', { vol: 0.95, sala: 0.4 }); p('cristal3', { t: 0.09, vol: 0.7, tono: 0.85, sala: 0.4 }); p('cristal', { t: 0.2, vol: 0.5, lado: 0.5 }); p('grave', { vol: 0.7, tono: 0.6 }) },
    copiaCarga: () => { aparta(2, 0.45); for (let i = 0; i < 7; i++) p(uno('veneno1', 'veneno2', 'burbuja'), { t: i * 0.19, vol: 0.45, tono: 0.7 + i * 0.12, sala: 0.3 }) }, copia: () => (p('magia', { vol: 0.65, tono: 1.1, sala: 0.45 }), p('burbuja', { vol: 0.5 })),
  }
  const ultimos = new Map()
  const id = (n) => { const x = n.replace('*', ''), sin = (y) => y.toLowerCase().replace(/[^a-z0-9]/g, ''); if (/^(Kommo-o|Porygon-Z|Ho-Oh|Hakamo-o|Jangmo-o)$/.test(x)) return [sin(x)]; const i = x.indexOf('-'); return i < 0 ? [sin(x)] : [sin(x.slice(0, i)) + '-' + sin(x.slice(i + 1)), sin(x.slice(0, i))] }
  function grito(n, { grave = 1, vol = 0.32 } = {}) {
    if (!n || !on().efectos || typeof Audio === 'undefined') return
    const L = id(n), prueba = () => { const x = L.shift(); if (!x) return; const a = new Audio('https://play.pokemonshowdown.com/audio/cries/' + x + '.mp3'); a.volume = vol; a.preservesPitch = false; a.playbackRate = grave; a.onerror = prueba; a.play().catch(() => {}) }; prueba()
  }
  document.addEventListener('visibilitychange', () => { if (!c) return; if (document.hidden) { tema?.a.pause(); c.suspend() } else c.resume().then(() => tema?.a.play().catch(() => {})) })
  return {
    despierta() { if (!on().musica && !on().efectos) return; if (!abre()) return; trae(); if (c.state === 'suspended' && !document.hidden) c.resume(); if (deseo && on().musica && (!tema || tema.a.paused)) { if (tema) tema.a.play().then(() => tema.g.gain.setTargetAtTime(1, c.currentTime, 0.3)).catch(() => {}); else suena(deseo) } },
    ajusta() { if (c) volumen(); if (!on().musica) c && calla(0.3); else if (deseo && c) suena(deseo); if (c) trae() },
    // Qué tema toca (zafiro, revolution o clasico). null lo para.
    pon(cual) { deseo = cual; if (!cual) return c && calla(); if (c && on().musica) suena(cual) },
    tension() {},
    fx(cual, x, cada = 45) { if (!c || c.state !== 'running' || !on().efectos || !S[cual]) return; const t = c.currentTime; if (t - (ultimos.get(cual) ?? -9) < cada / 1000) return; ultimos.set(cual, t); try { S[cual](x) } catch {} },
    grito,
    fin(gana) { deseo = null; if (!c) return; calla(0.5); if (!on().musica) return; if (gana) tema = pista('victoria', false); else { p('gong2', { t: 0.2, vol: 0.6, tono: 0.7, sala: 0.6 }); p('oscuro', { t: 0.5, vol: 0.5, tono: 0.55, sala: 0.6 }) } },
  }
}
