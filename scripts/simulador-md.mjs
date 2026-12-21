// Prepara combates/showdown-md/: el simulador de Pokémon Showdown con la regulación M-D de Pokémon Champions.
// La versión publicada en npm (0.11.11, julio de 2026) termina en M-B. Aquí se compila la del repositorio oficial y se
// guarda solo lo que hace falta para combatir. Cuando npm publique una versión con M-D, bastará con usarla y borrar la carpeta.
// Uso: git clone --depth 1 https://github.com/smogon/pokemon-showdown RUTA && node scripts/simulador-md.mjs RUTA
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const origen = path.resolve(process.argv[2] || '')
const raiz = path.resolve(import.meta.dirname, '..')
const salida = path.join(raiz, 'combates/showdown-md')
if (!process.argv[2] || !existsSync(path.join(origen, 'sim/battle.ts'))) throw Error('Indica la carpeta del repositorio pokemon-showdown')
const requerir = createRequire(path.join(raiz, 'combates/node_modules/pokemon-showdown/package.json'))
const { transformSync } = requerir('esbuild')
const FORMATO = '[Gen 9 Champions] VGC 2026 Reg M-D'
const commit = execFileSync('git', ['-C', origen, 'rev-parse', 'HEAD']).toString().trim()

const DATOS = ['abilities', 'aliases', 'conditions', 'formats-data', 'items', 'learnsets', 'moves', 'natures', 'pokedex', 'pokemongo', 'rulesets', 'scripts', 'tags', 'typechart']
const LIB = ['index', 'utils', 'streams', 'fs', 'process-manager', 'repl', 'crashlogger', 'net', 'sql', 'dashycode', 'static-server', 'cache']
const lista = [
  ...readdirSync(path.join(origen, 'sim')).filter((f) => /\.ts$/.test(f) && !/\.d\.ts$|global-types/.test(f)).map((f) => 'sim/' + f),
  ...LIB.map((f) => 'lib/' + f + '.ts'),
  ...DATOS.map((f) => 'data/' + f + '.ts'),
  ...readdirSync(path.join(origen, 'data/mods/champions')).map((f) => 'data/mods/champions/' + f),
].filter((f) => existsSync(path.join(origen, f)))

rmSync(salida, { recursive: true, force: true })
for (const f of lista) {
  const { code } = transformSync(readFileSync(path.join(origen, f), 'utf8'), {
    // Sin renombrar: Showdown lee el texto de algunas funciones y los errores siguen siendo legibles.
    loader: 'ts', format: 'cjs', target: 'node22', minifyWhitespace: true, legalComments: 'none',
    tsconfigRaw: { compilerOptions: { useDefineForClassFields: true } },
  })
  const destino = path.join(salida, f.replace(/\.ts$/, '.js'))
  mkdirSync(path.dirname(destino), { recursive: true })
  writeFileSync(destino, code)
}
// Solo se registra el formato que se juega: los demás piden mods que aquí no están.
const m = { exports: {} }
new Function('module', 'exports', 'require', transformSync(readFileSync(path.join(origen, 'config/formats.ts'), 'utf8'), { loader: 'ts', format: 'cjs' }).code)(m, m.exports, () => ({}))
const formato = m.exports.Formats.find((f) => f.name === FORMATO)
if (!formato) throw Error('No está el formato ' + FORMATO)
mkdirSync(path.join(salida, 'config'), { recursive: true })
writeFileSync(path.join(salida, 'config/formats.js'), 'exports.Formats=' + JSON.stringify([{ section: 'Champions' }, formato], null, 1) + '\n')
cpSync(path.join(origen, 'LICENSE'), path.join(salida, 'LICENSE'))
// La carpeta es CommonJS aunque el servidor use módulos ES.
writeFileSync(path.join(salida, 'package.json'), JSON.stringify({ name: 'showdown-md', private: true, type: 'commonjs', main: 'sim/index.js', license: 'MIT', commit }, null, 2) + '\n')
writeFileSync(
  path.join(salida, 'LEEME.md'),
  `Simulador de Pokémon Showdown (licencia MIT, ver LICENSE), sin modificar: solo compilado y con los archivos que necesita Combates.\n\nOrigen: https://github.com/smogon/pokemon-showdown · commit ${commit}\n\nSe genera con \`scripts/simulador-md.mjs\`. No lo edites a mano.\n`,
)
const peso = (d) => readdirSync(d).reduce((t, f) => { const p = path.join(d, f), s = statSync(p); return t + (s.isDirectory() ? peso(p) : s.size) }, 0)
console.log(lista.length + ' archivos · ' + (peso(salida) / 1e6).toFixed(1) + ' MB · ' + commit)
