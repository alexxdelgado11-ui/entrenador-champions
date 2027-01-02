// Junta lo de mide-modelos.mjs y dice quién falla y en qué. node resume-modelos.mjs carpeta [modelos|modelos3ds] [lista=regla]
import { readdirSync, readFileSync } from 'node:fs'
const [dir, S = 'modelos', lista] = process.argv.slice(2), F = readdirSync(dir).filter((f) => new RegExp(`^${S}-\\d+\\.json$`).test(f)).flatMap((f) => JSON.parse(readFileSync(`${dir}/${f}`)))
export const REGLAS = {
  error: ['no carga', (x) => x.error, () => 0],
  parecido: ['silueta lejos del dibujo (menos de 45)', (x) => x.parecido < 45, (x) => x.parecido],
  estiraR: ['se estira en reposo (más de 2 veces)', (x) => x.estiraReposo > 2, (x) => -x.estiraReposo],
  estiraG: ['se estira con un gesto (más de 3 veces)', (x) => x.estiraGesto > 3, (x) => -x.estiraGesto],
  tiron: ['da tirones en reposo (más del 8 %)', (x) => x.tiron > 8, (x) => -x.tiron],
  quieto: ['estatua (gira menos de 5 grados)', (x) => x.mueve < 5, (x) => x.mueve],
  quietas: ['un tercio o más de sus partes sueltas, quietas', (x) => x.sueltas > 2 && x.nQuietas / x.sueltas > 0.33, (x) => -x.nQuietas / x.sueltas],
  vaiven: ['se mueve demasiado (más del 45 %)', (x) => x.vaiven > 45, (x) => -x.vaiven],
  repite: ['dos vueltas casi calcadas (más de 85)', (x) => x.repite > 85, (x) => -x.repite],
  seguidos: ['repite el mismo gesto seguido', (x) => x.seguidos, () => 0],
  sombra: ['sin sombra', (x) => x.sombra === false, () => 0],
}
const mal = new Map(); console.log(`== ${S}: ${F.length} medidos`)
for (const [k, [t, f, o]] of Object.entries(REGLAS)) { const l = F.filter(f).sort((a, b) => o(a) - o(b)); l.forEach((x) => mal.set(x.n, [...(mal.get(x.n) || []), k])); const campo = { estiraR: 'estiraReposo', estiraG: 'estiraGesto', quieto: 'mueve', quietas: 'nQuietas' }[k] || k; if (!lista || lista === k) console.log(`- ${t}: ${l.length}${l.length ? ' → ' + l.slice(0, lista ? 999 : 30).map((x) => `${x.n} ${x[campo]}${k === 'estiraG' ? ' ' + x.peor : k === 'tiron' ? ' ' + x.tironEn : ''}`).join(', ') : ''}`) }
const med = (k) => { const l = F.map((x) => x[k]).filter((x) => x != null).sort((a, b) => a - b); return l[l.length >> 1] }
console.log(`bien en todo: ${F.length - mal.size} (${Math.round((1 - mal.size / F.length) * 100)} %) · medianas: parecido ${med('parecido')}, simetría ${med('simetria')}, tirón ${med('tiron')}, vaivén ${med('vaiven')}, repite ${med('repite')} · sin dibujo de referencia: ${F.filter((x) => x.parecido == null && !x.error).length}`)
