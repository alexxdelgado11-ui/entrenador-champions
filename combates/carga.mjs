// Cuánta gente aguanta el servidor. Levanta uno aparte con la CPU recortada, como la de Render, y mete parejas que juegan a la vez.
//   node carga.mjs cpu=0.06 parejas=25 segundos=40 cada=20     (Windows: recorta la CPU con un «job»; en otros sistemas va entera)
//     cpu       parte de UN núcleo de este PC que se le deja al servidor (0 = sin recortar)
//     parejas   combates a la vez · cada = segundos de media entre dos órdenes de una misma persona
//     golpe=100 además, ese número de personas crea sala en el mismo instante
//     ia=dificil  además, ese número de parejas=… juega contra la máquina en vez de entre ellos
import { spawn, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { cpus } from 'node:os'
import { fileURLToPath } from 'node:url'
import { WebSocket } from 'ws'

const yo = fileURLToPath(import.meta.url),
  ORIGEN = 'http://combates.prueba'
if (process.argv[2] === 'servidor') {
  const { abrir } = await import('./red.mjs')
  const { TOPES } = await import('./salas.mjs')
  TOPES.salas = 5000
  const app = await abrir({ transaccion: async () => {}, config: { origen: ORIGEN, supabase: 'https://demo.invalid', publica: 'x' } })
  app.http.listen(0, '127.0.0.1', () => process.send({ puerto: app.http.address().port }))
  process.on('message', () => process.send({ cpu: process.cpuUsage(), ram: process.memoryUsage().rss, m: process.memoryUsage(), salas: app.salas.resumen() }))
} else {
  const o = Object.fromEntries(process.argv.slice(2).map((x) => x.split('=')))
  const cpu = +(o.cpu ?? 0.06),
    parejas = +(o.parejas ?? 25),
    segundos = +(o.segundos ?? 40),
    cada = +(o.cada ?? 20)
  const t0 = performance.now()
  const hijo = spawn(process.execPath, [yo, 'servidor'], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] })
  const di = () => new Promise((ok) => (hijo.once('message', ok), hijo.send('?')))
  if (cpu && process.platform === 'win32') recorta(hijo.pid, cpu)
  const { puerto } = await new Promise((ok) => hijo.once('message', ok))
  const arranque = performance.now() - t0
  // Con la máquina ya parada un momento, como un servidor que lleva un rato encendido.
  await new Promise((ok) => setTimeout(ok, 1500))
  const tiempos = { orden: [], crear: [], entrar: [], turno: [] },
    fallos = {}
  async function persona(i) {
    const ws = new WebSocket(`ws://127.0.0.1:${puerto}/jugar`, { origin: ORIGEN, headers: { 'cf-connecting-ip': '10.0.' + (i >> 8) + '.' + (i & 255) } })
    const espera = new Map()
    let n = 0
    const p = { ws, e: null }
    ws.on('message', (r) => {
      const m = JSON.parse(r)
      if (m.datos === '=') m.datos = p.e
      if (m.evento) return void (p.e = m.datos)
      const q = espera.get(m.n)
      espera.delete(m.n)
      if (m.error) q?.no(Error(m.error))
      else (m.datos && 'combate' in m.datos && (p.e = m.datos), q?.ok(m.datos))
    })
    ws.on('error', () => (fallos.conexion = (fallos.conexion || 0) + 1))
    p.pide = (op, d = {}, k) => {
      const t = performance.now()
      return new Promise((ok, no) => {
        const id = setTimeout(() => (espera.delete(n), no(Error('más de 20 s'))), 20000)
        espera.set(++n, { ok: (r) => (clearTimeout(id), k && tiempos[k].push(performance.now() - t), ok(r)), no: (e) => (clearTimeout(id), no(e)) })
        ws.send(JSON.stringify({ n, op, d }))
      })
    }
    const t = performance.now()
    await new Promise((ok, no) => (ws.once('open', ok), ws.once('close', () => no(Error('cerrada')))))
    await p.pide('sesion', { invitado: randomBytes(20).toString('hex'), protocolo: 1, nombre: 'P' + i + 'xx', avatar: 'red' })
    tiempos.entrar.push(performance.now() - t)
    return p
  }
  const uno = (l) => l[Math.floor(Math.random() * l.length)]
  function orden(c) {
    const v = c.lados[c.yo]
    if (c.fase === 'seleccion') return [0, 1, 2, 3]
    const banco = [...v.banco],
      caidos = [...v.caidos]
    if (c.fase === 'relevo') return [0, 1].map((i) => (!v.faltan.includes(i) ? null : { cambio: v.reviven.includes(i) ? caidos.shift() : banco.shift() }))
    return v.campo.map((k) => (k === null || v.equipo[k].pasivo ? null : { mov: uno(v.equipo[k].movs.map((_, j) => j).filter((j) => !v.equipo[k].bloqueados.includes(j))) ?? 0, obj: uno([0, 1]) }))
  }
  const espera = (ms) => new Promise((ok) => setTimeout(ok, ms))
  const nota = (e) => (fallos[e.message] = (fallos[e.message] || 0) + 1)
  let sigue = true,
    ordenes = 0,
    acabados = 0
  // Juega como una persona: mira el turno, piensa un rato y manda la orden.
  async function juega(p, siguiente) {
    while (sigue) {
      await espera(cada * 1000 * (0.5 + Math.random()))
      const c = p.e?.combate
      if (!sigue || !c) continue
      if (c.fase === 'fin') {
        acabados++
        await siguiente().catch(nota)
        continue
      }
      if (c.confirmado) continue
      p.pide('listo', { id: c.id, version: c.version }).catch(() => {})
      ordenes++
      await p.pide('orden', { id: c.id, version: c.version, orden: orden(c) }, 'orden').catch(nota)
    }
  }
  const nueva = { modo: 'privado', liga: 'aleatorio', hoja: 'OTS', bo: 1 }
  const l = []
  for (let i = 0; i < parejas; i++) l.push(i)
  const gente = []
  // Entran repartidos en los primeros segundos.
  await Promise.all(l.map(async (i) => {
    await espera((i * 6000) / parejas)
    try {
      const a = await persona(2 * i)
      if (o.ia) {
        const otra = () => a.pide('entrar', { modo: 'ia', liga: 'aleatorio', dificultad: o.ia, hoja: 'OTS', bo: 1 })
        await otra()
        return gente.push([a, otra])
      }
      const b = await persona(2 * i + 1)
      const empieza = async () => {
        const { sala } = await a.pide('entrar', nueva, 'crear')
        await b.pide('entrar', { codigo: sala.codigo })
      }
      await empieza()
      let en = null
      const otra = () => (en ||= a.pide('revancha', { id: a.e.combate.id }).then(() => b.pide('revancha', { id: b.e.combate.id })).finally(() => (en = null)))
      gente.push([a, otra], [b, otra])
    } catch (e) {
      nota(e)
    }
  }))
  const bajado = () => gente.reduce((n, [p]) => n + p.ws._socket.bytesRead, 0)
  const pesaba = bajado()
  const antes = await di(),
    ini = performance.now()
  for (const [p, otra] of gente) juega(p, otra)
  let golpe = null
  if (o.golpe) {
    await espera(3000)
    const t = performance.now(),
      r = await Promise.all(Array.from({ length: +o.golpe }, async (_, i) => {
        try {
          const p = await persona(5000 + i)
          await p.pide('entrar', nueva)
          return performance.now() - t
        } catch (e) {
          nota(e)
        }
      }))
    golpe = r.filter(Boolean).sort((a, b) => a - b)
  }
  await espera(Math.max(0, segundos * 1000 - (performance.now() - ini)))
  const fin = await di(),
    peso = bajado() - pesaba
  sigue = false
  const seg = (performance.now() - ini) / 1000,
    gastado = (fin.cpu.user + fin.cpu.system - antes.cpu.user - antes.cpu.system) / 1e6
  const p = (l, q) => (l.length ? Math.round([...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * q))]) : '-')
  console.log(JSON.stringify({ cpu, parejas: parejas + (o.ia ? ' ia ' + o.ia : ''), arranque_s: +(arranque / 1000).toFixed(1), ordenes, por_s: +(ordenes / seg).toFixed(1), acabados, orden_ms: [p(tiempos.orden, 0.5), p(tiempos.orden, 0.95), p(tiempos.orden, 1)], crear_ms: [p(tiempos.crear, 0.5), p(tiempos.crear, 0.95)], uso_de_su_cpu: cpu ? Math.round((gastado / seg / cpu) * 100) + ' %' : null, cpu_ms_por_orden: +((gastado * 1000) / (ordenes || 1)).toFixed(2), KB_por_orden: +(peso / 1024 / (ordenes || 1)).toFixed(1), ram_MB: Math.round(fin.ram / 1048576), usa_MB: ['heapTotal', 'heapUsed', 'external', 'arrayBuffers'].map((k) => k + ' ' + Math.round(fin.m[k] / 1048576)).join(', '), ...(golpe ? { golpe: { personas: +o.golpe, dentro: golpe.length, mediana_s: +(p(golpe, 0.5) / 1000).toFixed(1), ultimo_s: +(p(golpe, 1) / 1000).toFixed(1) } } : {}), fallos }))
  hijo.kill()
  process.exit()
}
// Windows: mete el proceso en un «job» con tope duro de CPU.
function recorta(pid, parte) {
  const tasa = Math.max(1, Math.round((parte / cpus().length) * 10000))
  const r = spawnSync('powershell', ['-NoProfile', '-Command', `Add-Type @'
using System; using System.Runtime.InteropServices;
public static class J {
 [DllImport("kernel32.dll")] public static extern IntPtr CreateJobObject(IntPtr a, string n);
 [DllImport("kernel32.dll")] public static extern bool SetInformationJobObject(IntPtr j, int c, ref R i, int l);
 [DllImport("kernel32.dll")] public static extern bool AssignProcessToJobObject(IntPtr j, IntPtr p);
 [DllImport("kernel32.dll")] public static extern IntPtr OpenProcess(uint a, bool h, int p);
 [StructLayout(LayoutKind.Sequential)] public struct R { public uint f; public uint t; }
 public static string Va(int pid, uint t){ var j=CreateJobObject(IntPtr.Zero,null); var r=new R{f=5,t=t}; bool a=SetInformationJobObject(j,15,ref r,8); bool b=AssignProcessToJobObject(j,OpenProcess(0x1F0FFF,false,pid)); return a+" "+b; }
}
'@; [J]::Va(${pid}, ${tasa})`], { encoding: 'utf8' })
  if (!/True True/.test(r.stdout)) throw Error('No se pudo recortar la CPU: ' + r.stdout + r.stderr)
}
