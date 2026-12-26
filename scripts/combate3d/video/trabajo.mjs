// Carpeta de trabajo de los vídeos: fotogramas, siluetas y láminas. No va al repositorio. TRABAJO=carpeta la cambia.
import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
export const TRAB = (process.env.TRABAJO || tmpdir() + '/pokemon-video').replaceAll('\\', '/').replace(/\/?$/, '/'); mkdirSync(TRAB, { recursive: true })
