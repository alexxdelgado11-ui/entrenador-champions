// Fotos de un coliseo para el selector y para la pantalla de elegir, con el campo vacío: vistas/revolution-X.webp y vistas/elige-revolution-X.webp, del mismo tamaño que las que ya hay.
// CHROMIUM=ruta node scripts/combate3d/fotos-coliseo.mjs marea fragua
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
const R = fileURLToPath(new URL('../../', import.meta.url)), { chromium } = createRequire(R + 'combates/package.json')('playwright-core'), V = R + 'combate3d/vistas/', W = 1600, H = 900
const mini = await sharp(V + 'revolution-neon.webp').metadata(), elige = await sharp(V + 'elige-revolution-neon.webp').metadata(); console.log('tamaños', mini.width, mini.height, '·', elige.width, elige.height)
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] })
for (const s of process.argv.slice(2)) {
  const p = await nav.newPage({ viewport: { width: W, height: H } })
  await p.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<body style="margin:0"><canvas id=c style="width:100vw;height:100vh"></canvas>' }); const f = R + decodeURIComponent(u.pathname.slice(1)); return existsSync(f) ? r.fulfill({ path: f }) : r.abort() }); await p.goto('http://x.prueba/')
  const fotos = await p.evaluate(async ([W, H, s]) => {
    const [T, P, { Reloj }] = await Promise.all([import('/combate3d/motor/three.js'), import('/combate3d/pc.js'), import('/combate3d/reloj.js')]), c = document.querySelector('#c'), m = P.crear({ T, lienzo: c, reloj: new Reloj(), calidad: 'alta', fichas: {}, modelo: () => Promise.reject(), persona: () => Promise.reject(), imagen: () => Promise.reject(), escenario: s, quieto: false, ancho: true }); m.mide(W, H); m.plano('general')
    const de = (o, b, f) => { m.mueveCamara = () => { m.ojo.set(...o); m.blanco.set(...b); m.camara.fov = f; m.camara.updateProjectionMatrix() }; for (let i = 0; i < 24; i++) m.cuadro(60); return c.toDataURL('image/png') }
    return [de([2.5, 6.2, 13.2], [-1.5, 5.2, -14], 54), de([0, 3.6, 13], [0, 3.1, -10], 50)]
  }, [W, H, s])
  for (const [i, [n, q]] of [[`revolution-${s}`, mini], [`elige-revolution-${s}`, elige]].entries()) { const x = await sharp(Buffer.from(fotos[i].split(',')[1], 'base64')).resize(q.width, q.height, { fit: 'cover' }).webp({ quality: i ? 52 : 74, effort: 6 }).toFile(V + n + '.webp'); console.log(n, x.size, 'bytes') }
  await p.close()
}
await nav.close()
