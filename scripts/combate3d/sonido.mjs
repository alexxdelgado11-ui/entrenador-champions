// FF=ruta-de-ffmpeg node sonido.mjs carpeta [musica|efectos]   Prepara la música y junta todos los sonidos en un solo archivo (combate3d/sonido). Todo es CC0: ver combate3d/sonido/LICENCIAS.md.
// carpeta: para la música, los .ogg sueltos; para los efectos, zip/ y cada paquete de OpenGameArt abierto en su carpeta. Sin decir cuál, hace las dos cosas.
import { spawnSync } from 'node:child_process'
import { mkdirSync, statSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const D = process.argv[2].replace(/[\\/]?$/, '/'), QUE = process.argv[3], FF = process.env.FF || 'ffmpeg', S = fileURLToPath(new URL('../../combate3d/sonido/', import.meta.url)), HZ = 32000; mkdirSync(S, { recursive: true })
const ff = (a, o = {}) => { const r = spawnSync(FF, ['-v', 'error', '-y', ...a], { maxBuffer: 1e9, ...o }); if (r.status) throw new Error(String(r.stderr)); return r.stdout }
// Música, toda al mismo volumen (con una ganancia fija: así el final y el principio suenan igual). [sale, entra, pulsos por minuto, compases que se usan]
// Al final se añade el principio del tema (COLA, la misma de musica.js): al dar la vuelta se funden dos trozos iguales y no se nota.
const COLA = 0.35, HZM = 44100
const guarda = (sale, x, I, kb, filtros = '') => { const e = ['-f', 'f32le', '-ar', HZM, '-ac', 2, '-i', '-'].map(String), v = spawnSync(FF, ['-hide_banner', ...e, '-filter_complex', 'ebur128', '-f', 'null', '-'], { input: x, maxBuffer: 1e9 }).stderr.toString().split('Summary').at(-1), db = I - +/I:\s+(-?[\d.]+) LUFS/.exec(v)[1]; ff([...e, '-af', `volume=${db.toFixed(2)}dB,alimiter=limit=0.89:level=false${filtros}`, '-map_metadata', '-1', '-c:a', 'aac', '-b:a', kb + 'k', '-movflags', '+faststart', S + sale + '.m4a'], { input: x }); console.log(sale, (x.length / 8 / HZM).toFixed(2) + ' s', db.toFixed(1) + ' dB', (statSync(S + sale + '.m4a').size / 1024).toFixed(0), 'KB') }
const lee = (f) => ff(['-i', D + f, '-ar', String(HZM), '-ac', '2', '-f', 'f32le', '-']), corta = (b, s) => b.subarray(0, Math.round(s * HZM) * 8)
if (QUE !== 'efectos') {
  for (const [sale, entra, bpm, compases] of [['elige', 'trance_battle_bpm140_0.ogg', 140, 48], ['zafiro', 'heat_battle_bpm180_0.ogg', 180, 68], ['revolution', 'fever_stadium_bpm165_0.ogg', 165, 59], ['clasico', 'hard_battle_2_bpm140_0.ogg', 140, 52], ['final', 'hard_boss_battle_1_bpm200_0.ogg', 200, 66.75]]) { const b = lee(entra); guarda(sale, Buffer.concat([corta(b, (compases * 240) / bpm), corta(b, COLA)]), -16, 112) }
  // Ganar y perder: el toque corto, 8 compases de lo que sigue y se apaga.
  const J = 'jingles/ogg_Sci-fi Puzzle Jingle & Result/Sci-fi Puzzle '
  for (const [sale, n, bpm, I, apaga] of [['victoria', 'Clear', 122, -16, 5], ['derrota', 'Failure', 95, -18, 7]]) { const x = Buffer.concat([lee(J + n + ` (Jingle).ogg`), corta(lee(J + n + ` (Loop)_BPM${bpm}.ogg`), 1920 / bpm)]); guarda(sale, x, I, 112, `,afade=t=out:st=${(x.length / 8 / HZM - apaga).toFixed(2)}:d=${apaga}`) }
}
if (QUE !== 'musica') {
// Sonidos: nombre → archivo, y si hace falta [desde, cuánto] y si va al revés.
const g = (n) => 'rotos/bfh1_' + n + '.ogg', r = (n) => 'rpg80/' + n + '.ogg', c = (n) => 'cc100/' + n + '.ogg', a = (n) => 'agua/' + n + '.ogg', z = (n) => 'zip/' + n
const L = {
  golpe1: [g('hit_07')], golpe2: [g('hit_06')], golpe3: [c('slam_03')], golpe4: [g('hit_02')], grave: [c('slam_02')], estalla: [c('explosion')], corta: [r('blade_02')], corta2: [r('blade_03')], fuego1: [r('spell_fire_06')], fuego2: [r('spell_fire_03')], agua1: [a('splash_04')], agua2: [a('splash_07')],
  rayo1: [z('electricspell.ogg'), 11.45, 1.1], rayo2: [z('electricspell.ogg'), 5, 1], hielo1: ['hielo/ice.wav'], hielo2: ['hielo/coldsnap.wav', 0, 1.4], cristal: [g('glass_breaking_02')], cristal2: [g('glass_breaking_06')], cristal3: [g('glass_breaking_04')], hoja: [g('wood_breaking_03')], roca1: [g('rock_breaking_01')], roca2: [g('rock_falling_01')], metal1: [g('metal_hit_02')], metal2: [g('metal_hit_04')],
  veneno1: [a('slime_04')], veneno2: [a('slime_02')], espectro: [c('weird_04')], oscuro: [z('magia1.ogg')], mente: [z('magia4.ogg'), 0, 1.7], rugido: [r('creature_roar_03')], campana: [c('bell_03'), 0.2, 1.5], brillo: [z('magia5.ogg')], magia: [z('magia3.ogg')], magia2: [z('magia2.ogg')], bicho: [c('weird_01')],
  cierre: [r('lock_02')], cierre2: [r('lock_03')], vuelve: [z('magia1.ogg'), 0, 1.3, true], gong: [c('gong_01')], gong2: [c('gong_02')], cura: [z('healing.ogg'), 11.6, 1.7], cae: [c('slam_07')], gema: [r('item_gem_04')], monedas: [r('item_coins_04'), 0, 1], burbuja: [a('bubble_02')],
}
const T = [], donde = {}; let t = Math.round(0.2 * HZ); T.push(new Float32Array(t))
for (const [n, [f, de = 0, dura, reves]] of Object.entries(L)) {
  const b = ff(['-ss', String(de), ...(dura ? ['-t', String(dura)] : []), '-i', D + f, '-ac', '1', '-ar', String(HZ), '-f', 'f32le', '-']), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); if (reves) x.reverse()
  let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); let i0 = 0, i1 = x.length - 1; while (i0 < i1 && Math.abs(x[i0]) < p * 0.03) i0++; while (i1 > i0 && Math.abs(x[i1]) < p * 0.008) i1--; const y = x.slice(i0, i1 + 1)
  // Mismo nivel para todos: por energía de lo más fuerte, sin pasarse de pico.
  let e = 0; const m = Math.min(y.length, HZ * 0.35); let mejor = 0; for (let i = 0; i < y.length; i++) { e += y[i] ** 2 - (i >= m ? y[i - m | 0] ** 2 : 0); mejor = Math.max(mejor, e / m) } const k = Math.min(0.9 / p, 0.2 / Math.sqrt(mejor)), fin = Math.min(y.length, HZ * 0.05 | 0); for (let i = 0; i < y.length; i++) y[i] *= k * Math.min(1, (y.length - i) / fin)
  donde[n] = [+(t / HZ).toFixed(3), +(y.length / HZ).toFixed(3)]; const hueco = new Float32Array(Math.round(0.18 * HZ)); T.push(y, hueco); t += y.length + hueco.length
}
const todo = new Float32Array(t); let q = 0; for (const x of T) { todo.set(x, q); q += x.length } ff(['-f', 'f32le', '-ar', String(HZ), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '88k', '-movflags', '+faststart', S + 'efectos.m4a'], { input: Buffer.from(todo.buffer) }); writeFileSync(S + 'efectos.json', JSON.stringify(donde)); console.log('efectos', Object.keys(donde).length, (t / HZ).toFixed(1) + ' s', (statSync(S + 'efectos.m4a').size / 1024).toFixed(0), 'KB')
}
writeFileSync(S + 'LICENCIAS.md', `# Música y sonidos de los combates

Todo es CC0 (dominio público), de OpenGameArt. No hace falta citar, pero gracias a sus autores:

La música es de MintoDog:

- elige (la pantalla de elegir): «Trance Battle» — https://opengameart.org/content/trance-battle
- zafiro (Campo Libre): «Heat Battle» — https://opengameart.org/content/heat-battle
- revolution (Gran Coliseo): «Fever Stadium» — https://opengameart.org/content/fever-stadium
- clasico (2D): «Hard Battle 2» — https://opengameart.org/content/hard-battle-2
- final (a alguien le queda un solo Pokémon): «Hard Boss Battle 1» — https://opengameart.org/content/hard-boss-battle-1
- victoria y derrota: «Sci-fi Puzzle Jingle & Result» — https://opengameart.org/content/sci-fi-puzzle-jingle-result

Los efectos, de varios autores:

- efectos: https://opengameart.org/content/80-cc0-rpg-sfx · https://opengameart.org/content/100-cc0-sfx · https://opengameart.org/content/40-cc0-water-splash-slime-sfx · https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx · https://opengameart.org/content/ice-spells · https://opengameart.org/content/magic-spell-sfx · https://opengameart.org/content/spell-sounds

Los gritos de los Pokémon no están aquí: los sirve Pokémon Showdown. Se prepara con scripts/combate3d/sonido.mjs.
`)
