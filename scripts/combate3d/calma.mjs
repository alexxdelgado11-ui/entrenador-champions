// Ajusta combate3d/calmas.js con lo medido: a quien da tirones se le baja la rapidez de su espera; a quien se mueve demasiado, la fuerza; a quien se estira con un gesto, el gesto. Se corre, se vuelve a medir y se repite (2 o 3 rondas).
// node scripts/combate3d/calma.mjs carpetaDeMedidas
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
const dir = process.argv[2], F = new URL('../../combate3d/calmas.js', import.meta.url), antes = existsSync(F) ? await import(F) : {}, lim = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (x) => Math.round(x * 100) / 100
const hace = (S, previo = {}) => {
  const T = { ...previo }; let n = 0
  for (const x of readdirSync(dir).filter((f) => new RegExp(`^${S}-\\d+\\.json$`).test(f)).flatMap((f) => JSON.parse(readFileSync(`${dir}/${f}`)))) {
    if (x.error) continue; let [f, v, g] = T[x.n] || [1, 1, 1]; const a = [f, v, g].join()
    if (x.tiron > 6.5 && /espera|vuelta/.test(x.tironEn)) v = Math.max(0.3, (v * 6) / x.tiron)
    if (x.vaiven > 42) f = Math.max(0.35, (f * 37) / x.vaiven)
    if (x.estiraReposo > 2) f = Math.max(0.35, f * 0.6)
    if (x.estiraGesto > 2.6) g = Math.max(0.15, g * lim(2.2 / x.estiraGesto, 0.5, 0.9))
    const b = [f, v, g].map(r2); if (b.join() !== a) { T[x.n] = b; n++ }
  }
  return [Object.fromEntries(Object.entries(T).sort(([a], [b]) => a.localeCompare(b))), n]
}
const [A, a] = hace('modelos', antes.CALMAS), [B, b] = hace('modelos3ds', antes.CALMAS_3DS), linea = (T) => '{\n' + Object.entries(T).map(([n, v]) => `  ${JSON.stringify(n)}: [${v}],`).join('\n') + '\n}'
writeFileSync(F, `// Hecho con scripts/combate3d/calma.mjs a partir de lo medido: no se edita a mano.\n// [cuánto se mueve en reposo, a qué rapidez, cuánto de cada gesto], de 0 a 1. Quien no está aquí va entero.\nexport const CALMAS = ${linea(A)}\nexport const CALMAS_3DS = ${linea(B)}\n`)
console.log('ajustados', a, 'y', b, 'de 3DS · en la lista', Object.keys(A).length, 'y', Object.keys(B).length)
