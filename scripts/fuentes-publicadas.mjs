// Verificación de solo lectura sobre Pages. Usa el Chrome instalado en el runner.
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base='https://entrenadorchampions.com/'
const espera=n=>new Promise(r=>setTimeout(r,n))
// Las pruebas no deben empezar sobre un despliegue anterior todavía en caché.
const archivos=['equipos-partes.js','meta-vista.js','meta-datos.js','meta-idiomas.js','meta.css','fuentes-competitivas.mjs','app.js']
const local=new Map(archivos.map(p=>[p,readFileSync(new URL('../'+p,import.meta.url),'utf8')]))
let servido=false
for(let n=0;n<18;n++){
 const coincide=await Promise.all(archivos.map(async p=>{
  const r=await fetch(base+p+'?revision='+process.env.GITHUB_SHA+'&intento='+n,{signal:AbortSignal.timeout(20000)})
  return r.ok&&(await r.text())===local.get(p)
 }))
 if(coincide.every(Boolean)){servido=true;break}
 await espera(15000)
}
assert.ok(servido,'Pages todavía no sirve la versión nueva')
const raiz='https://raw.githubusercontent.com/alexxdelgado11-ui/entrenador-champions/estado-fuentes/'
let indice
for(let n=0;n<18;n++){
 indice=await (await fetch(raiz+'indice.json?ver='+Date.now())).json()
 if(indice.regs[indice.reg]?.reciente)break
 await espera(15000)
}
assert.ok(indice.regs[indice.reg]?.reciente,'No se publicó la muestra de Meta')
const metaActual=await (await fetch(raiz+indice.regs[indice.reg].meta+'.json')).json()
const cortes=indice.regs[indice.reg].cortes||{}
const meses=new Map()
async function pruebaNiveles(p,width){
 const panel=p.locator('#mt-mes')
 await panel.locator('summary').click()
 for(const formato of ['Bo1','Bo3']){
  await panel.locator('[data-formato="'+formato+'"]').click()
  for(const n of [0,1500,1630,1760]){
   await panel.locator('[data-nivel="'+n+'"]').click()
   const k=cortes[formato+'-'+n]
   if(!k){
    if(Object.keys(cortes).length)assert.match(await panel.innerText(),/Sin muestra disponible/)
    continue
   }
   if(!meses.has(k))meses.set(k,await (await fetch(raiz+k+'.json')).json())
   const d=meses.get(k)
   const filas=panel.locator('.mt-mes-lista > :is(button[data-mes],div)')
   await filas.first().waitFor()
   const rotulo=await panel.locator('[aria-live]').innerText()
   assert.ok(rotulo.includes(d.n.toLocaleString('es'))&&rotulo.includes(formato)&&rotulo.includes(n?n+'+':'Todos'))
   assert.ok(rotulo.includes(new Date(d.fecha+'-01').toLocaleDateString('es',{month:'long',year:'numeric',timeZone:'UTC'})))
   assert.doesNotMatch(await panel.innerText(),/Smogon|Showdown|StatCrusher|Pikalytics/i)
   assert.equal(await filas.first().getAttribute('data-mes'),d.lista[0][0])
   assert.equal(await filas.first().locator('b').innerText(),d.lista[0][1].toLocaleString('es')+'%')
   assert.ok(d.lista.every((x,j)=>!j||x[1]<=d.lista[j-1][1]))
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))
   console.log(width,formato,n,d.fecha,d.n,await filas.first().innerText())
  }
 }
 await panel.locator('summary').click()
}
const nav=await chromium.launch({channel:'chrome'})
// Una sesión nueva por tamaño. El guardado queda solo en este navegador temporal.
async function pruebaComunidad(width,height){
 const p=await nav.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000})
 try{
  await p.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:base})
  const inicio=base+'?revision='+process.env.GITHUB_SHA+'#inicio'
  await p.goto(inicio,{waitUntil:'domcontentloaded'})
  await p.locator('#misInicio').click()
  const enlace=p.locator('#dlg [data-comunidad]')
  await enlace.click({trial:true})
  assert.ok(await enlace.evaluate(b=>{
   const r=b.getBoundingClientRect()
   return r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
  }))
  await enlace.click()
  await p.locator('[data-chip=id]').click()
  const tarjeta=p.locator('.tarCo:has([data-cid]):has([data-guarda])').first()
  const id=await tarjeta.locator('[data-cid]').getAttribute('data-cid')
  const busca=p.locator('#bus3 input')
  await busca.fill(id)
  await busca.press('Enter')
  const copia=p.locator('.tarCo [data-cid="'+id+'"]').first()
  await copia.click()
  await p.waitForFunction(async v=>(await navigator.clipboard.readText())===v,id)
  await tarjeta.locator('.verCo').click()
  await p.locator('#z-c').click()
  await tarjeta.locator('[data-guarda]').click()
  await tarjeta.locator('.hecho').waitFor()
  await p.goto(inicio,{waitUntil:'domcontentloaded'})
  await p.locator('#misInicio').click()
  await p.locator('#mis5 .guardadoEq').first().waitFor()
  await p.locator('#cerrar5').click()
  await p.locator('#i-meta [data-abrir]').click()
  await p.locator('#mt-list').waitFor()
  await p.locator('#meta [data-comunidad]').click()
  await busca.waitFor()
  console.log(width,height,'Comunidad, búsqueda, copia, ficha, guardado y Meta OK')
 }finally{await p.close()}
}
try{
 if(process.env.GITHUB_EVENT_NAME==='push')for(const [w,h] of [[390,844],[844,390],[1366,800]])await pruebaComunidad(w,h)
 for(const [width,height] of [[390,844],[844,390],[1366,800]]){
  const p=await nav.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000})
  p.setDefaultTimeout(45000)
  const errores=[]
  p.on('pageerror',e=>errores.push(e.message))
  const entrada=p.waitForResponse(r=>r.url().startsWith(raiz+'indice.json')&&r.ok())
  await p.goto(base+'?revision='+process.env.GITHUB_SHA+'#inicio',{waitUntil:'domcontentloaded'})
  const card=p.locator('#i-meta .mi-muestra')
  await card.waitFor()
  const recibido=await (await entrada).json()
  const clave=indice.regs[indice.reg].reciente
  assert.equal(recibido.regs[indice.reg].reciente,clave,'La web conserva una muestra anterior')
  console.log(width,'Versión recibida',clave)
  const muestra=await card.innerText()
  const top=await p.locator('#i-meta .mi-fila').allTextContents()
  console.log(width,'Inicio',muestra,top)
  for(const [tab,selector] of [['inicio','#diaria summary'],['usados','#to2 > div:first-child > section.box'],['meta','#meta > div > section.box'],['copiar','#co #fecha-co + div button'],['calendario','#lista9 section.box a'],['revisar','#r h2']]){
   if(tab==='revisar')await p.goto(base+'revisar.html',{waitUntil:'domcontentloaded'})
   else if(tab!=='inicio')await p.evaluate(k=>{location.hash=k},tab)
   const z=p.locator(selector).first()
   if(tab==='inicio'){
    // Un día sin altas no se muestra tarjeta.
    await p.waitForSelector('#misInicio')
    await p.waitForTimeout(3000)
    if(!await z.isVisible()){console.log(width,tab,'sin tarjeta');continue}
   }
   await z.waitFor({state:'visible'})
   const texto=await z.innerText()
   console.log(width,tab,texto.replaceAll('\n',' ').slice(0,240))
   if(tab==='revisar')assert.equal(texto,'Todo bien',(await p.locator('#r .box').first().innerText()).slice(0,600))
   if(tab==='copiar'){
    await p.locator('#co #fecha-co + div button').first().waitFor()
    console.log(width,'regulaciones',await p.locator('#co #fecha-co + div button').allTextContents())
   }
   if(tab==='meta'||tab==='usados')assert.match(texto,/20\d\d-\d\d/)
   if(tab==='meta'&&metaActual.semana?.cambios?.length){
    const t=p.locator('[data-tendencias]').first()
    await t.waitFor()
    const detalle=await t.innerText()
    assert.ok(detalle.includes(metaActual.semana.fecha)&&detalle.includes(metaActual.semana.anterior.fecha))
    assert.match(detalle,/→/)
    console.log(width,'Tendencias verificadas',detalle.replaceAll('\n',' ').slice(0,350))
   }
   if(tab==='meta'){
    const head=p.locator('#meta .mt-head')
    await head.waitFor()
    console.log(width,'Meta', (await head.innerText()).replaceAll('\n',' ').slice(0,440))
    assert.ok((await head.innerText()).includes(muestra.split(' · Sin datos nuevos')[0]))
    for(const a of recibido.incidencias||[]){
     const texto=await head.innerText()
     assert.ok(texto.includes('Fuente sin actualizar')&&texto.includes(a.fecha||'Sin muestra disponible')&&texto.includes(a.estado))
     assert.doesNotMatch(texto,/Pokedata|Smogon|Limitless|Victory Road|Battle Data/i)
     console.log(width,'Aviso visible',a)
    }
    await pruebaNiveles(p,width)
    const diario=head.locator('details:has([data-diario])')
    if(await diario.count()){
     await diario.locator('summary').click()
     const top=await diario.locator('button').allTextContents()
     const datos=top.map(s=>Number(s.split(' · ').at(-1).replace('%','').replace(',','.')))
     assert.ok(datos.length&&datos.every((x,j)=>x>=0&&x<=100&&(!j||x<=datos[j-1])))
     console.log(width,'Diaria',await diario.locator('summary').innerText(),top[0],top.at(-1))
     await diario.locator('summary').click()
    }
    const lista=p.locator('#mt-list [data-mt=perfil]')
    const primeras=await lista.evaluateAll(l=>l.map(x=>x.dataset.key))
    if(muestra.startsWith('Torneos')&&metaActual.semana){
     assert.ok(muestra.includes(metaActual.semana.n.toLocaleString('es')+' equipos'),'Tamaño de muestra inesperado')
     const esperado=[...metaActual.semana.lista].sort((a,b)=>b[1]-a[1])
     assert.deepEqual(primeras.slice(0,3),esperado.slice(0,3).map(x=>x[0]))
     console.log(width,'Heatran',esperado.findIndex(x=>x[0]==='Heatran')+1,esperado.find(x=>x[0]==='Heatran'))
    }
    assert.ok(top.length)
    await lista.first().click()
    const perfil=p.locator('.mt-profile:visible').first()
    await perfil.waitFor()
    for(const s of [perfil,p.locator('#mt-megas'),p.locator('#mt-nucleos'),p.locator('#mt-tendencias')]){
     assert.ok((await s.innerText()).includes(muestra.split(' · Sin datos nuevos')[0]))
    }
    if(await p.locator('#mt-detail').isVisible())await p.locator('#mt-detail [data-close]').click()
    await p.locator('[data-periodo]').last().click()
    const archivo=await head.locator('p').innerText()
    assert.match(archivo,/Histórico/)
    console.log(width,archivo)
    await p.locator('[data-periodo="0"]').click()
    console.log(width,'Ficha, tendencias, megas, núcleos e histórico verificados')
    const otra=Object.keys(indice.regs).find(r=>r!==indice.reg&&indice.regs[r].meta)
    if(otra){
     const comunidad=p.locator('#meta > .mt-main')
     await comunidad.waitFor({state:'visible'})
     await z.getByRole('button',{name:otra,exact:true}).click()
     await z.getByRole('heading',{name:'Otras fuentes · '+otra,exact:true}).waitFor()
     assert.equal(await comunidad.isVisible(),false)
     await z.getByRole('button',{name:indice.reg,exact:true}).click()
     await z.getByRole('heading',{name:'Otras fuentes · '+indice.reg,exact:true}).waitFor()
     assert.ok(await comunidad.isVisible())
     console.log(width,'Archivo aislado',otra,'y vuelta a',indice.reg)
    }
   }
   if(tab==='inicio')assert.doesNotMatch(texto,/\b(Muse|Dot|Limitless|Smogon|Rotom)\b/i)
   if(tab==='calendario'){
    assert.ok(await z.evaluate(a=>a.getBoundingClientRect().right<=innerWidth+2))
    const paises=await p.locator('#t-pa option:enabled').count()
    console.log(width,'opciones activas',paises)
    assert.ok(paises>3)
    const pais=await p.locator('#t-pa option:enabled').nth(1).getAttribute('value')
    await p.locator('#t-pa').selectOption(pais,{force:true})
    await p.waitForTimeout(500)
    console.log(width,'selección',pais,await p.locator('#lista9 section.box h3').allTextContents())
   }
   else if(tab!=='revisar')assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Desbordamiento en '+tab)
  }
  assert.deepEqual(errores,[])
  await p.close()
 }
 // Comprobar que los ocho accesos traducidos cargan el mismo ranking.
 for(const idioma of ['en','ja','pt-br','it','fr','de','ko','zh-tw']){
  const p=await nav.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  await p.goto(base+idioma+'/?revision='+process.env.GITHUB_SHA+'#inicio',{waitUntil:'domcontentloaded'})
  const muestra=await p.locator('#i-meta .mi-muestra').innerText()
  await p.locator('#i-meta [data-abrir]').click()
  const cab=p.locator('#meta .mt-head')
  const mes=p.locator('#mt-mes')
  await mes.locator('summary').click()
  if(cortes['Bo3-1760']){
   await mes.locator('[data-formato=Bo3]').click()
   await mes.locator('[data-nivel="1760"]').click()
   await mes.locator('[data-mes]').first().waitFor()
   assert.match(await mes.locator('[aria-live]').innerText(),/Bo3 · 1760\+/)
   assert.doesNotMatch(await mes.innerText(),/Uso mensual|combates del formato|El nivel da/)
  }
  assert.ok((await cab.innerText()).includes(muestra.split(' · ').slice(0,3).join(' · ')))
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))
  console.log(idioma,muestra,await p.locator('#mt-list [data-mt=perfil]').first().innerText())
  await p.close()
 }
}finally{await nav.close()}
