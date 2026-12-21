import pg from 'pg'
import { abrir } from './red.mjs'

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
  origen: new URL(FRONTEND_ORIGIN).origin,
  supabase: new URL(SUPABASE_URL).origin,
  publica: SUPABASE_PUBLISHABLE_KEY,
}
const servidor = await abrir({ transaccion, config })
servidor.http.listen(Number(PORT), '0.0.0.0')
process.once('SIGTERM', async () => {
  await servidor.cerrar()
  await pool.end()
})
