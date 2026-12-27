import pg from 'pg'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { abrir } from './red.mjs'
import { ajustaTopes } from './salas.mjs'

const {
  DATABASE_URL,
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  FRONTEND_ORIGIN,
  PORT = 10000,
  PG_CA,
} = process.env
if (!DATABASE_URL || !SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !FRONTEND_ORIGIN)
  throw Error('Falta configuración. Consulta docs/COMBAT_DESPLIEGUE.md')
if (!SUPABASE_PUBLISHABLE_KEY.startsWith('sb_publishable_') || !SUPABASE_URL.startsWith('https://'))
  throw Error('Usa la clave publicable y la URL HTTPS de Supabase')
if (new URL(DATABASE_URL).search) throw Error('Usa la conexión sin parámetros al final de la URL')
// Cuánta CPU y memoria tiene este servidor de verdad: los topes de salas salen de ahí. Al cambiar de plan en Render se ajustan solos.
try {
  const lee = (f) => readFileSync('/sys/fs/cgroup/' + f, 'utf8').trim().split(' '),
    [cuota, periodo] = lee('cpu.max'),
    [ram] = lee('memory.max')
  ajustaTopes(cuota === 'max' ? 1 : cuota / periodo, ram === 'max' ? 2048 : ram / 1048576)
} catch {}
const pool = new pg.Pool({
  connectionString: DATABASE_URL,
  max: 4,
  connectionTimeoutMillis: 10000,
  ssl: { rejectUnauthorized: true, ...(PG_CA ? { ca: PG_CA.replaceAll('\\n', '\n') } : {}) },
})
pool.on('error', (e) => console.error('Conexión a PostgreSQL', e.code))
async function transaccion(fn) {
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    const r = await fn(db)
    await db.query('COMMIT')
    return r
  } catch (e) {
    await db.query('ROLLBACK')
    throw e
  } finally {
    db.release()
  }
}
const config = {
  // Se pueden poner varias direcciones separadas por comas: si la página cambia de dominio, la vieja y la nueva valen a la vez.
  origen: FRONTEND_ORIGIN.split(',').map((x) => new URL(x.trim()).origin),
  supabase: new URL(SUPABASE_URL).origin,
  publica: SUPABASE_PUBLISHABLE_KEY,
}
// La copia cifrada de cada sala tiene que poder leerse tras un reinicio: la llave sale de un dato privado que ya tiene el servidor.
const secreto = createHash('sha256').update('salas:' + DATABASE_URL).digest()
const servidor = await abrir({ transaccion, config, secreto })
servidor.http.listen(Number(PORT), '0.0.0.0')
process.once('SIGTERM', async () => {
  await servidor.cerrar()
  await pool.end()
})
