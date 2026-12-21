import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { abrir } from './red.mjs'

export async function entorno(config, tiempo) {
  const db = new PGlite()
  await db.exec(
    'CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth; CREATE TABLE auth.users(id UUID PRIMARY KEY);',
  )
  const sql = await readFile(new URL('./001.sql', import.meta.url), 'utf8')
  await db.exec(sql)
  await db.exec(sql)
  const cuentas = new Map()
  async function cuenta(token) {
    const id = randomUUID()
    await db.query('INSERT INTO auth.users VALUES($1)', [id])
    cuentas.set(token, id)
    return id
  }
  const identificar = async (token) => {
    if (!cuentas.has(token)) throw Object.assign(Error('Acceso denegado'), { publico: true, codigo: 401 })
    return { cuenta: cuentas.get(token), vence: Date.now() + 3600000 }
  }
  const app = await abrir({ transaccion: (fn) => db.transaction(fn), config, tiempo, identificar })
  await new Promise((resolve) => app.http.listen(0, '127.0.0.1', resolve))
  return {
    db,
    app,
    cuenta,
    url: 'http://127.0.0.1:' + app.http.address().port,
    cerrar: async () => {
      await app.cerrar()
      await db.close()
    },
  }
}
