import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { randomBytes, randomUUID } from 'node:crypto'
import { abrir } from './red.mjs'

export async function entorno(config, tiempo) {
  const db = new PGlite()
  await db.exec(
    'CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth; CREATE TABLE auth.users(id UUID PRIMARY KEY);',
  )
  for (const n of ['001', '002', '003']) {
    const sql = await readFile(new URL('./' + n + '.sql', import.meta.url), 'utf8')
    await db.exec(sql)
    await db.exec(sql)
  }
  const cuentas = new Map(),
    secreto = randomBytes(32) // el mismo en cada arranque, como en Render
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
  const env = {
    db,
    cuenta,
    async arrancar() {
      env.app = await abrir({ transaccion: (fn) => db.transaction(fn), config, tiempo, identificar, secreto })
      await env.app.base
      await new Promise((resolve) => env.app.http.listen(0, '127.0.0.1', resolve))
      env.url = 'http://127.0.0.1:' + env.app.http.address().port
    },
    // Como cuando Render se duerme y despierta: otro proceso con la misma base.
    async reiniciar() {
      await env.app.cerrar()
      await env.arrancar()
    },
    cerrar: async () => {
      await env.app.cerrar()
      await db.close()
    },
  }
  await env.arrancar()
  return env
}
