// Prepara las animaciones de los movimientos: combates-movimientos.js e imágenes de combates-fx/.
// Salen del cliente oficial de Pokémon Showdown, solo de los archivos con licencia libre:
//   battle-animations.ts (MIT; la parte de efectos, CC0) y battle-animations-moves.ts (CC0). El resto del cliente es AGPL y no se usa.
// Uso: git clone --depth 1 https://github.com/smogon/pokemon-showdown-client RUTA && node scripts/animaciones.mjs RUTA
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const raiz = path.resolve(import.meta.dirname, '..'),
  cliente = path.resolve(process.argv[2] || '')
const src = path.join(cliente, 'play.pokemonshowdown.com/src')
if (!process.argv[2] || !existsSync(src)) throw Error('Indica la carpeta del repositorio pokemon-showdown-client')
const { transformSync } = createRequire(path.join(raiz, 'combates/node_modules/pokemon-showdown/package.json'))('esbuild')
const commit = execFileSync('git', ['-C', cliente, 'rev-parse', 'HEAD']).toString().trim()

const general = readFileSync(path.join(src, 'battle-animations.ts'), 'utf8')
const movs = readFileSync(path.join(src, 'battle-animations-moves.ts'), 'utf8')
if (!/@license MIT/.test(general) || !/@license CC0-1\.0/.test(movs)) throw Error('Ha cambiado la licencia de los archivos: revísala antes de seguir')

// Imágenes con otra licencia (GPL, CC-BY-SA o sacadas de otros sitios): se cambian por dibujos propios en SVG.
const PROPIAS = ['icicle', 'icicle-pink', 'lightning', 'rocks', 'rock1', 'rock2', 'bone', 'alpha', 'omega', 'z-symbol']
const efectos = general.slice(general.indexOf('const BattleEffects:'), general.indexOf('export const BattleOtherAnims'))
const tablas = general.slice(general.indexOf('export const BattleOtherAnims'))
const codigo = [efectos.replace(/\(\(\) => \{[\s\S]*$/, ''), tablas, movs.replace(/^import .*$/gm, '')].join('\n').replace(/^export /gm, '')
const { code } = transformSync(codigo + '\nreturn { BattleEffects, BattleOtherAnims, BattleStatusAnims, BattleMoveAnims }', {
  loader: 'ts', minify: true, target: 'es2020',
})
mkdirSync(path.join(raiz, 'combates-fx'), { recursive: true })
const usadas = new Set([...efectos.matchAll(/url: '([\w-]+)\.png'/g)].map((m) => m[1]))
for (const f of usadas) if (!PROPIAS.includes(f)) copyFileSync(path.join(cliente, 'play.pokemonshowdown.com/fx', f + '.png'), path.join(raiz, 'combates-fx', f + '.png'))
const faltan = PROPIAS.filter((f) => usadas.has(f) && !existsSync(path.join(raiz, 'combates-fx', f + '.svg')))
if (faltan.length) console.log('Dibujos propios que faltan:', faltan.join(', '))
const aviso = `/*
 * Animaciones de movimientos de Pokémon Showdown, adaptadas para Combates. Archivo generado con scripts/animaciones.mjs.
 * Origen: https://github.com/smogon/pokemon-showdown-client (commit ${commit})
 *
 * battle-animations.ts · Pokemon Showdown Battle Animations · @author Guangcong Luo <guangcongluo@gmail.com> · @license MIT
 *   La tabla de efectos y las imágenes de la carpeta fx/ son CC0 (dominio público), salvo icicle.png, lightning.png, bone.png
 *   y las rocas, que aquí se han cambiado por dibujos propios (combates-fx/*.svg).
 * battle-animations-moves.ts · Pokemon Showdown Move Animations · @author Guangcong Luo <guangcongluo@gmail.com> · @license CC0-1.0
 *
 * MIT License. Copyright (c) 2011-2026 Guangcong Luo and other contributors http://pokemonshowdown.com/
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files
 * (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge,
 * publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or
 * substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING
 * BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
 * ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
`
writeFileSync(path.join(raiz, 'combates-movimientos.js'), aviso + "window.AnimacionesPS=(()=>{const Config={routes:{client:'ps'}};" + code + '})()\n')
