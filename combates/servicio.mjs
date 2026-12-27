import { randomBytes, randomUUID } from 'node:crypto'
import { GUIADO, MODOS, avatarDe, avatarValido, catalogo, fallosModo, generar, validar, exigir } from './catalogo.mjs'
import { crear, decidir, reloj, rendir, vista, ia, encadenar } from './motor.mjs'

const json = JSON.stringify,
  leer = JSON.parse
// Cada modo de combate es una liga: su cola, su Elo y su Top 100 van aparte.
const ligas = Object.keys(MODOS)
const temporada = (t) => new Date(t).toISOString().slice(0, 7)
// En la tabla de clasificaciones, el BO3 de cada modo va aparte (ver 003.sql).
const tabla = (liga, bo) => (bo === 3 ? liga + '_bo3' : liga)
// Tiempos de torneo: 90 s para elegir equipo, 45 s por turno, 30 minutos de partida y 10 minutos propios para pensar. Con los seis, 15 propios.
const normal = { seleccion: 90, turno: 45, duracion: 1800, propio: 600 }
export function opciones(d, competitivo) {
  const { bo } = d
  // Por puntos al mejor de 3 la hoja es siempre abierta: una sola cola por modo.
  const hoja = competitivo && bo === 3 ? 'OTS' : d.hoja
  exigir(['OTS', 'CTS'].includes(hoja) && [1, 3].includes(bo), 'Formato no válido')
  const seis = d.seis === true
  // Por puntos se saca siempre a cuatro, como en los torneos.
  exigir(!(seis && competitivo), 'Por puntos se juega con cuatro Pokémon')
  const reglas = { hoja, bo, ...normal, ...(seis ? { seis, propio: 900 } : {}) }
  if (!competitivo) {
    for (const [k, min, max] of [
      ['seleccion', 10, 300],
      ['turno', 10, 300],
      ['duracion', 60, 3600],
      ['propio', 60, 3600],
    ]) {
      const n = d[k] ?? reglas[k]
      exigir(Number.isInteger(n) && n >= min && n <= max, 'Tiempo no válido · ' + k)
      reglas[k] = n
    }
  }
  return reglas
}

// Una transacción por comando. Los avisos salen únicamente tras el COMMIT.
export function servicio(transaccion, avisar = () => {}, tiempo = Date.now, presentes = () => ({ todos: new Set(), linea: new Set() })) {
  async function ejecutar(op, cuenta, d = {}) {
    const cambios = new Set()
    const salida = await transaccion(async (db) => {
      const q = async (sql, ...args) => (await db.query(sql, args)).rows
      const uno = async (...args) => (await q(...args))[0]
      await q('SET LOCAL search_path = arena, pg_catalog')
      // Una sola instancia de juego. Serializa escrituras también durante despliegues solapados.
      if (
        ![
          'ranking',
          'perfil',
          'observar',
          'equipos',
          'directos',
          'amigos',
          'repeticion',
          'publica',
          'estado',
          'linea',
        ].includes(op)
      )
        await q('SELECT pg_advisory_xact_lock(621021)')
      const t = tiempo(),
        mes = temporada(t)
      const publicar = (u) => ({
        nombre: u.nombre,
        avatar: avatarDe(u.avatar),
        conectado: t - Number(u.visto) < 40000,
      })
      const maquina = { nombre: 'Máquina', avatar: 'scientist', conectado: true }
      async function jugadores(c) {
        const us = await q('SELECT * FROM usuarios WHERE id IN ($1,$2)', c.a, c.b)
        return [c.a, c.b].map((n) => (n ? publicar(us.find((u) => u.id === n)) : maquina))
      }
      async function buscar(n) {
        exigir(typeof n === 'string')
        const u = await uno('SELECT * FROM usuarios WHERE lower(nombre)=lower($1)', n.trim())
        exigir(u, 'No se encontró ese jugador')
        return u
      }
      async function ranking(id, liga, periodo = mes, bo = 1) {
        exigir([1, 3].includes(bo) && ligas.includes(liga) && typeof periodo === 'string' && /^\d{4}-\d{2}$/.test(periodo))
        const filas = await q(
          `WITH puestos AS (
          SELECT row_number() OVER(ORDER BY elo DESC,victorias DESC,usuario)::int puesto,*
          FROM clasificaciones WHERE liga=$1 AND temporada=$2)
          SELECT p.*,u.nombre,u.avatar,u.visto FROM puestos p JOIN usuarios u ON p.usuario=u.id
          WHERE puesto<=100 OR usuario=$3 ORDER BY puesto`,
          tabla(liga, bo),
          periodo,
          id,
        )
        const puestos = filas.map((f) => {
          const { puesto, elo, victorias, derrotas, empates, racha } = f
          return {
            ...publicar(f),
            puesto,
            elo,
            victorias,
            derrotas,
            empates,
            racha,
            porcentaje: Math.round((100 * victorias) / (victorias + derrotas + empates)),
            insignia: puesto <= 3 ? ['🥇', '🥈', '🥉'][puesto - 1] : puesto <= 100 ? '🏅' : '',
          }
        })
        return {
          liga,
          bo,
          mes: periodo,
          top: puestos.slice(0, 100),
          yo: puestos[filas.findIndex((f) => f.usuario === id)] ?? {
            elo: 1000,
            puesto: null,
            victorias: 0,
            derrotas: 0,
            empates: 0,
            racha: 0,
            porcentaje: 0,
            insignia: '',
          },
          temporadas: [
            ...new Set([mes, ...(await q('SELECT id FROM temporadas ORDER BY id DESC')).map((x) => x.id)]),
          ],
        }
      }
      async function puntuar(c, g) {
        // Una serie cuenta una sola vez y solo en la tabla de su modo y su formato.
        const ids = [c.a, c.b],
          liga = tabla(c.liga, g.reglas.bo)
        const datos = await q(
          'SELECT usuario,elo FROM clasificaciones WHERE temporada=$1 AND liga=$2 AND usuario IN ($3,$4)',
          c.temporada,
          liga,
          ...ids,
        )
        const puntos = ids.map((id) => datos.find((x) => x.usuario === id)?.elo ?? 1000)
        const delta = Math.round(
          32 *
            ((g.ganador === null ? 0.5 : g.ganador === 0 ? 1 : 0) -
              1 / (1 + 10 ** ((puntos[1] - puntos[0]) / 400))),
        )
        for (const [i, id] of ids.entries()) {
          const gana = +(g.ganador === i),
            pierde = +(g.ganador === 1 - i)
          await q(
            `INSERT INTO clasificaciones AS p(temporada,liga,usuario,elo,victorias,derrotas,empates,racha) VALUES($1,$2,$3,1000+$4,$5,$6,$7,$5)
            ON CONFLICT(temporada,liga,usuario) DO UPDATE SET elo=p.elo+$4,victorias=p.victorias+$5,
            derrotas=p.derrotas+$6,empates=p.empates+$7,racha=(p.racha+1)*$5`,
            c.temporada,
            liga,
            id,
            i ? -delta : delta,
            gana,
            pierde,
            +(!gana && !pierde),
          )
        }
        return { antes: puntos, cambio: [delta, -delta] }
      }
      async function persistir(c, g, anterior) {
        // Puede encadenar varios relevos (p. ej. ida y vuelta y una baja por trampas).
        while (!c.b && ['seleccion', 'turno', 'relevo'].includes(g.fase) && !g.pendientes[1]) {
          const { log, pasos, antes } = g
          const version = g.version
          decidir(g, 1, version, ia(g, 1), t)
          if (g.version === version) break
          if (g.log !== log) encadenar(g, { log, pasos, antes })
        }
        const fin = g.fase === 'fin'
        // Lo que ha cambiado el Elo se guarda con la partida para enseñarlo al terminar.
        if (fin && c.modo === 'clasificatorio') g.elo = await puntuar(c, g)
        c.estado = json(g)
        const actualizado = await uno(
          'UPDATE combates SET estado=$1,cerrado=$2,ganador=$3 WHERE id=$4 AND cerrado IS NULL RETURNING id',
          c.estado,
          fin ? t : null,
          fin ? ([c.a, c.b][g.ganador] ?? null) : null,
          c.id,
        )
        exigir(actualizado, 'La serie ya terminó')
        if (g.version === anterior) return
        await q(
          'INSERT INTO turnos VALUES($1,$2,$3,$4,$5,$6)',
          c.id,
          g.version,
          g.partida,
          g.turno,
          g.fase,
          t,
        )
        await q('INSERT INTO repeticiones VALUES($1,$2,$3)', c.id, g.version, json(vista(g)))
        if (fin) await q('DELETE FROM activos WHERE combate=$1', c.id)
        cambios.add(c.a)
        if (c.b) cambios.add(c.b)
        cambios.add(c.id)
      }
      async function iniciar(s, r, maq = generar) {
        const c = {
          id: randomUUID(),
          a: s.usuario,
          b: r?.usuario ?? null,
          temporada: mes,
          modo: s.modo,
          liga: s.liga,
        }
        const g = crear([leer(s.equipo), r ? leer(r.equipo) : maq(s.liga)], leer(s.reglas), t)
        await q('INSERT INTO temporadas VALUES($1,$2) ON CONFLICT DO NOTHING', mes, t)
        await q(
          'INSERT INTO combates(id,a,b,modo,liga,temporada,creado,estado) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',
          c.id,
          c.a,
          c.b,
          c.modo,
          c.liga,
          mes,
          t,
          json(g),
        )
        await q('DELETE FROM salas WHERE usuario IN ($1,$2)', c.a, c.b)
        for (const u of [c.a, c.b].filter(Boolean)) await q('INSERT INTO activos VALUES($1,$2)', u, c.id)
        await persistir(c, g)
        return c.id
      }
      // Quién no está: ni tiene la página conectada ni ha dado señales en 40 segundos. Contra la máquina no se mira.
      async function ausentes(c) {
        if (!c.b) return [false, false]
        const { todos, desde = 0 } = presentes()
        // Recién arrancado el servidor nadie ha podido volver a conectarse: no se cuenta como abandono.
        if (t - desde < 60000) return [false, false]
        const us = await q('SELECT id,visto FROM usuarios WHERE id IN ($1,$2)', c.a, c.b)
        return [c.a, c.b].map((n) => !todos.has(n) && t - Number(us.find((u) => u.id === n).visto) > 40000)
      }
      async function emparejar(s) {
        const r = await uno(
          `SELECT s.* FROM salas s JOIN usuarios u ON u.id=s.usuario
          WHERE s.usuario<>$1 AND s.modo=$2 AND s.liga=$3 AND s.reglas=$4 AND u.visto>$5 AND s.creada>$6
          AND abs(s.elo-$7)<=100+50*(($8::bigint-least(s.creada,$9::bigint))/15000)
          ORDER BY abs(s.elo-$7),s.creada LIMIT 1`,
          s.usuario,
          s.modo,
          s.liga,
          s.reglas,
          t - 40000,
          t - 600000,
          s.elo,
          t,
          s.creada,
        )
        if (r) return iniciar(r, s)
      }
      if (op === 'inicializar') {
        for (const tabla of ['criaturas', 'objetos', 'movimientos', 'habilidades'])
          await q(
            'INSERT INTO ' +
              tabla +
              ' SELECT key,value::text FROM jsonb_each($1::jsonb) ON CONFLICT(nombre) DO UPDATE SET datos=excluded.datos',
            json(catalogo[tabla]),
          )
        return
      }
      if (op === 'reloj') {
        for (const s of await q(
          'DELETE FROM salas WHERE creada<=$1 OR (codigo IS NULL AND usuario IN (SELECT id FROM usuarios WHERE visto<=$2)) RETURNING *',
          t - 600000,
          t - 40000,
        )) {
          cambios.add(s.usuario)
          if (s.invitado) cambios.add(s.invitado)
        }
        for (const s of await q('SELECT * FROM salas WHERE codigo IS NULL ORDER BY creada')) {
          if (!cambios.has(s.usuario)) await emparejar(s)
        }
        for (const c of await q(
          "SELECT * FROM combates WHERE cerrado IS NULL AND (estado::jsonb->>'limite')::bigint<=$1",
          t,
        )) {
          const g = leer(c.estado),
            antes = g.version
          if (reloj(g, t, await ausentes(c))) await persistir(c, g, antes)
        }
        return
      }
      // Repetición de un enlace compartido: sin cuenta y solo con lo que vio quien miraba. Una serie en juego no se enseña.
      const vistas = async (c) => (await q('SELECT vista FROM repeticiones WHERE combate=$1 ORDER BY version', c.id)).map((x) => leer(x.vista))
      if (op === 'publica') {
        const c = await uno('SELECT * FROM combates WHERE id=$1 AND cerrado IS NOT NULL', d.id)
        if (!c) return null
        return { liga: c.liga, modo: c.modo, jugadores: (await jugadores(c)).map(({ nombre, avatar }) => ({ nombre, avatar })), pasos: await vistas(c) }
      }
      exigir(typeof cuenta === 'string' && d && typeof d === 'object' && !Array.isArray(d))
      if (op === 'alta') {
        exigir(
          typeof d.nombre === 'string' && /^[a-zA-Z0-9_]{3,20}$/.test(d.nombre),
          'Usa de 3 a 20 letras sin tildes, números o guion bajo',
        )
        exigir(avatarValido(d.avatar), 'Elige un avatar')
        exigir(
          await uno(
            'INSERT INTO usuarios(cuenta,nombre,avatar,visto) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id',
            cuenta,
            d.nombre,
            avatarDe(d.avatar),
            t,
          ),
          'Nombre en uso o perfil ya creado',
        )
      }
      const yo = await uno('SELECT * FROM usuarios WHERE cuenta=$1', cuenta)
      if (op === 'sesion' || op === 'alta')
        return { id: yo?.id, yo: yo ? publicar({ ...yo, visto: t }) : null, catalogo }
      exigir(yo, 'Crea tu perfil primero')
      const id = yo.id
      if (t - Number(yo.visto) > 10000) await q('UPDATE usuarios SET visto=$1 WHERE id=$2', t, id)
      const lista = async () =>
        (await q('SELECT id,nombre,datos FROM equipos WHERE usuario=$1 ORDER BY id DESC', id)).map((e) => ({
          ...e,
          datos: leer(e.datos),
        }))
      async function equipo(n) {
        exigir(Number.isSafeInteger(n), 'Elige un equipo guardado')
        const e = await uno('SELECT * FROM equipos WHERE usuario=$1 AND id=$2', id, n)
        exigir(e, 'Equipo no encontrado')
        return e
      }
      async function guardar({ nombre, datos, id: n }) {
        datos = validar(datos)
        exigir(
          typeof nombre === 'string' && nombre.trim() && nombre.length <= 40,
          'Escribe un nombre de hasta 40 caracteres',
        )
        if (n != null) {
          await equipo(n)
          await q('UPDATE equipos SET nombre=$1,datos=$2 WHERE id=$3', nombre.trim(), json(datos), n)
          await q('DELETE FROM miembros WHERE equipo=$1', n)
        } else {
          exigir(
            (await uno('SELECT count(*) n FROM equipos WHERE usuario=$1', id)).n < 100,
            'Máximo de 100 equipos',
          )
          n = (
            await uno(
              'INSERT INTO equipos(usuario,nombre,datos) VALUES($1,$2,$3) RETURNING id',
              id,
              nombre.trim(),
              json(datos),
            )
          ).id
        }
        await q(
          `INSERT INTO miembros SELECT $1,i-1,x->>'nombre',NULLIF(x->>'objeto',''),x->>'habilidad'
          FROM jsonb_array_elements($2::jsonb) WITH ORDINALITY AS e(x,i)`,
          n,
          json(datos),
        )
        await q(
          `INSERT INTO tecnicas SELECT $1,i-1,jsonb_array_elements_text(x->'movs')
          FROM jsonb_array_elements($2::jsonb) WITH ORDINALITY AS e(x,i)`,
          n,
          json(datos),
        )
        return { id: n, equipos: await lista() }
      }
      const actual = () =>
        uno('SELECT c.* FROM combates c JOIN activos x ON x.combate=c.id WHERE x.usuario=$1', id)
      const sala = () => uno('SELECT * FROM salas WHERE usuario=$1', id)
      async function presentar(c, espectador = false) {
        const g = leer(c.estado)
        return {
          id: c.id,
          jugadores: await jugadores(c),
          modo: c.modo,
          liga: c.liga,
          ...(g.elo ? { elo: g.elo } : {}),
          ...vista(g, espectador ? -1 : [c.a, c.b].indexOf(id)),
        }
      }
      async function estado(anterior) {
        const s = await sala()
        let c = await actual()
        if (!c && typeof anterior === 'string')
          c = await uno('SELECT * FROM combates WHERE id=$1 AND (a=$2 OR b=$2)', anterior, id)
        const invitaciones = await q(
          'SELECT nombre AS de,codigo,liga,reglas FROM salas JOIN usuarios ON usuario=id WHERE invitado=$1',
          id,
        )
        // Los demás que se han puesto en línea, con lo que hacen ahora. De quien no se ha puesto solo se cuenta que está.
        const { todos, linea } = presentes()
        const gente = await q(
          `SELECT u.nombre,u.avatar,s.liga,CASE WHEN a.usuario IS NOT NULL THEN 'jugando'
          WHEN s.usuario IS NOT NULL AND s.codigo IS NULL THEN 'buscando' ELSE 'libre' END estado
          FROM usuarios u LEFT JOIN activos a ON a.usuario=u.id LEFT JOIN salas s ON s.usuario=u.id
          WHERE u.id=ANY($1::int[]) AND u.id<>$2 ORDER BY a.usuario IS NOT NULL,lower(u.nombre)`,
          [...linea],
          id,
        )
        return {
          yo: publicar({ ...yo, visto: t }),
          linea: {
            yo: linea.has(id),
            total: gente.length,
            jugadores: gente
              .slice(0, 50)
              .map((u) => ({ nombre: u.nombre, avatar: avatarDe(u.avatar), estado: u.estado, liga: u.estado === 'buscando' ? u.liga : null })),
            ocultos: [...todos].filter((n) => n !== id && !linea.has(n)).length,
          },
          combate: c ? await presentar(c) : null,
          sala: s
            ? {
                codigo: s.codigo,
                invitado: s.invitado ? (await uno('SELECT nombre FROM usuarios WHERE id=$1', s.invitado)).nombre : null,
                modo: s.modo,
                liga: s.liga,
                reglas: leer(s.reglas),
                caduca: Number(s.creada) + 600000,
              }
            : null,
          invitaciones: invitaciones.map((x) => ({ ...x, reglas: leer(x.reglas) })),
          solicitudes: (
            await uno('SELECT count(*)::int n FROM amistades WHERE destino=$1 AND aceptada=0', id)
          ).n,
        }
      }
      async function entrar() {
        // Con una sala propia abierta se puede aceptar otra: al empezar, la propia se cierra.
        const propia = await sala()
        exigir(!(await actual()) && (!propia || d.codigo !== undefined), 'Ya estás en una sala o combate')
        // El equipo se comprueba siempre aquí, aunque la página ya lo haya hecho.
        const alinear = async (liga) => {
          if (liga === 'aleatorio') return json(generar())
          exigir(Number.isSafeInteger(d.equipo), 'Elige un equipo guardado que valga para ' + MODOS[liga])
          const datos = validar(leer((await equipo(d.equipo)).datos))
          const mal = fallosModo(liga, datos)
          exigir(!mal.length, 'Este equipo no vale para ' + MODOS[liga] + ' · ' + mal.join(' · '))
          return json(datos)
        }
        if (d.codigo !== undefined) {
          exigir(typeof d.codigo === 'string')
          const s = await uno('SELECT * FROM salas WHERE codigo=$1', d.codigo.trim().toUpperCase())
          exigir(
            s && (!s.invitado || s.invitado === id) && s.usuario !== id && Number(s.creada) > t - 600000,
            'Código no disponible',
          )
          if (propia?.invitado) cambios.add(propia.invitado)
          return iniciar(s, { usuario: id, equipo: await alinear(s.liga) })
        }
        const { modo, liga = d.guiado ? 'aleatorio' : undefined } = d
        exigir(['clasificatorio', 'amistoso', 'privado', 'ia'].includes(modo) && ligas.includes(liga))
        const ia = modo === 'ia'
        // Combate guiado: equipos fijos, sin prisa y con las explicaciones en pantalla.
        if (ia && d.guiado === true)
          return iniciar(
            { usuario: id, equipo: json(GUIADO[0]), modo, liga: 'aleatorio', reglas: json({ hoja: 'OTS', bo: 1, seleccion: 300, turno: 300, duracion: 3600, propio: 3600, libre: true, guiado: true }) },
            null,
            () => GUIADO[1],
          )
        const config = opciones(d, modo === 'clasificatorio')
        // Hasta que la base tiene la migración 003 no hay dónde apuntar el BO3: mejor no empezar que no poder cerrar la serie.
        if (modo === 'clasificatorio' && config.bo === 3)
          exigir(await uno('SELECT 1 FROM versiones WHERE id=3'), 'El BO3 por puntos se activa muy pronto. Mientras, juega a una partida o sin puntos')
        let comunidad
        if (ia) {
          config.dificultad = d.dificultad ?? 'medio'
          config.libre = true // la máquina no tiene prisa: sin límite por turno
          exigir(['facil','medio','dificil','campeon'].includes(config.dificultad), 'Dificultad desconocida')
          if (d.comunidad) {
            comunidad = validar(d.comunidad)
            exigir(!fallosModo(liga, comunidad).length, 'Rival incompatible con el modo')
            config.comunidad = true
          }
        }
        const reglas = json(config)
        // Revancha contra la IA con un equipo aleatorio: se repite el mismo que se acaba de usar.
        const previo = ia && liga === 'aleatorio' && typeof d.revancha === 'string' &&
          (await uno('SELECT * FROM combates WHERE id=$1 AND a=$2 AND cerrado IS NOT NULL', d.revancha, id))
        const eq = previo ? json(leer(previo.estado).equipos[0]) : await alinear(liga)
        if (ia) return iniciar({ usuario: id, equipo: eq, modo, liga, reglas }, null, () => comunidad || generar(liga))
        const elo =
          (
            await uno(
              'SELECT elo FROM clasificaciones WHERE usuario=$1 AND liga=$2 AND temporada=$3',
              id,
              tabla(liga, config.bo),
              mes,
            )
          )?.elo ?? 1000
        const codigo = modo === 'privado' ? randomBytes(6).toString('hex').toUpperCase() : null
        const invitado = codigo && d.invitado ? (await buscar(d.invitado)).id : null
        if (invitado) {
          // A un amigo se le invita siempre. A los demás, solo si se han puesto en línea y no están jugando.
          const libre =
            invitado !== id &&
            presentes().linea.has(invitado) &&
            !(await uno('SELECT 1 FROM activos WHERE usuario=$1', invitado))
          exigir(
            libre || await uno(
              'SELECT 1 FROM amistades WHERE aceptada=1 AND ((origen=$1 AND destino=$2) OR (destino=$1 AND origen=$2))',
              id,
              invitado,
            ),
            'Solo puedes retar a tus amigos o a quien esté en línea y libre',
          )
          cambios.add(invitado)
        }
        const s = await uno(
          'INSERT INTO salas VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',
          id,
          codigo,
          invitado,
          modo,
          liga,
          reglas,
          eq,
          elo,
          t,
        )
        if (!codigo) await emparejar(s)
      }
      switch (op) {
        case 'avatar':
          exigir(avatarValido(d.avatar), 'Elige un avatar')
          await q('UPDATE usuarios SET avatar=$1 WHERE id=$2', avatarDe(d.avatar), id)
          return publicar({ ...yo, avatar: d.avatar, visto: t })
        case 'perfil': {
          const u = d.nombre ? await buscar(d.nombre) : yo
          const historial = await q(
            `SELECT c.id,c.a,c.b,c.ganador,c.modo,c.liga,c.cerrado,c.estado::jsonb->>'ganador' lado,
            (c.estado::jsonb->'reglas'->>'bo')::int bo,c.estado::jsonb->'marcador' marcador,r.nombre rival,
            count(*) OVER()::int total,count(*) FILTER(WHERE ganador=$1) OVER()::int victorias,
            count(*) FILTER(WHERE c.estado::jsonb->>'ganador' IS NULL) OVER()::int empates
            FROM combates c LEFT JOIN usuarios r ON r.id=CASE WHEN c.a=$1 THEN c.b ELSE c.a END
            WHERE (a=$1 OR b=$1) AND cerrado IS NOT NULL ORDER BY cerrado DESC LIMIT 50`,
            u.id,
          )
          const { total = 0, victorias = 0, empates = 0 } = historial[0] || {}
          const balances = [],
            balances3 = []
          for (const liga of ligas) {
            balances.push({ liga, bo: 1, ...(await ranking(u.id, liga)).yo })
            balances3.push({ liga, bo: 3, ...(await ranking(u.id, liga, mes, 3)).yo })
          }
          return {
            ...publicar(u),
            victorias,
            derrotas: total - victorias - empates,
            empates,
            porcentaje: Math.round((100 * victorias) / (total || 1)),
            ligas: balances,
            ligas3: balances3,
            historial: historial.map((c) => ({
              id: id === u.id || c.modo === 'clasificatorio' ? c.id : undefined,
              rival: c.rival ?? maquina.nombre,
              resultado: c.ganador === u.id ? 'Victoria' : c.lado === null ? 'Empate' : 'Derrota',
              modo: c.modo,
              liga: c.liga,
              bo: c.bo,
              marcador: c.a === u.id ? c.marcador : [...c.marcador].reverse(),
              fecha: Number(c.cerrado),
            })),
          }
        }
        case 'ranking':
          return ranking(id, d.liga, d.mes, d.bo)
        case 'amistad':
        case 'amigos': {
          if (op === 'amistad') {
            const otro = (await buscar(d.nombre)).id
            exigir(otro !== id, 'Elige otro usuario')
            if (d.quitar === true)
              await q(
                'DELETE FROM amistades WHERE (origen=$1 AND destino=$2) OR (origen=$2 AND destino=$1)',
                id,
                otro,
              )
            else if (
              !(await uno(
                'UPDATE amistades SET aceptada=1 WHERE origen=$1 AND destino=$2 RETURNING origen',
                otro,
                id,
              ))
            )
              await q(
                'INSERT INTO amistades(origen,destino) VALUES($1,$2) ON CONFLICT DO NOTHING',
                id,
                otro,
              )
            cambios.add(otro)
          }
          return (
            await q(
              `SELECT u.*,a.origen,a.aceptada FROM amistades a JOIN usuarios u
            ON u.id=CASE WHEN origen=$1 THEN destino ELSE origen END WHERE origen=$1 OR destino=$1`,
              id,
            )
          ).map((f) => ({
            ...publicar(f),
            estado: f.aceptada ? 'amigos' : f.origen === id ? 'enviada' : 'recibida',
          }))
        }
        case 'equipos':
          return lista()
        case 'generar':
          return generar()
        case 'validar':
          return validar(d.datos)
        case 'guardar':
          return guardar(d)
        case 'duplicar': {
          const e = await equipo(d.id)
          return guardar({ nombre: ('Copia de ' + e.nombre).slice(0, 40), datos: leer(e.datos) })
        }
        case 'eliminar':
          await equipo(d.id)
          await q('DELETE FROM equipos WHERE id=$1 AND usuario=$2', d.id, id)
          return lista()
        case 'linea':
          return estado()
        case 'rechazar': {
          exigir(typeof d.codigo === 'string')
          const s = await uno('DELETE FROM salas WHERE codigo=$1 AND invitado=$2 RETURNING usuario', d.codigo, id)
          if (s) cambios.add(s.usuario)
          return estado()
        }
        case 'estado':
          return estado(d.anterior)
        case 'entrar':
          await entrar()
          return estado()
        case 'cancelarSala': {
          const s = await uno('DELETE FROM salas WHERE usuario=$1 RETURNING invitado', id)
          if (s?.invitado) cambios.add(s.invitado)
          return estado()
        }
        case 'orden':
        case 'rendir': {
          const c = await actual()
          exigir(c && d.id === c.id, 'No hay un combate activo con ese código')
          const g = leer(c.estado),
            antes = g.version,
            lado = c.a === id ? 0 : 1
          if (!reloj(g, t, await ausentes(c))) {
            if (op === 'rendir') rendir(g, lado, t)
            else decidir(g, lado, d.version, d.orden, t)
          }
          await persistir(c, g, antes)
          return estado(c.id)
        }
        case 'directos':
          return await q(`SELECT c.id,c.liga,u.nombre a,v.nombre b FROM combates c
          JOIN usuarios u ON u.id=c.a JOIN usuarios v ON v.id=c.b
          WHERE cerrado IS NULL AND modo IN ('amistoso','clasificatorio') LIMIT 100`)
        case 'observar':
        case 'repeticion': {
          exigir(typeof d.id === 'string')
          const c = await uno('SELECT * FROM combates WHERE id=$1', d.id)
          exigir(c, 'Combate no encontrado')
          if (op === 'observar') return presentar(c, true)
          exigir(c.cerrado !== null, 'La serie sigue en juego')
          return {
            jugadores: await jugadores(c),
            pasos: await vistas(c),
          }
        }
        default:
          exigir(false, 'Operación desconocida')
      }
    })
    if (cambios.size) avisar(cambios)
    return salida
  }
  return ejecutar
}
