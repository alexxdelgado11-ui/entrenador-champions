// Verificación de solo lectura sobre Pages. Usa el Chrome instalado en el runner.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base='https://entrenadorchampions.com/'
const espera=n=>new Promise(r=>setTimeout(r,n))
let servido=false
for(let n=0;n<18;n++){
 const r=await fetch(base+'fuentes-competitivas.mjs?revision='+process.env.GITHUB_SHA,{signal:AbortSignal.timeout(20000)})
 if(r.ok&&(await r.text()).includes('archivo=r!==i.reg')){servido=true;break}
 await espera(15000)
}
assert.ok(servido,'Pages todavía no sirve la versión nueva')
const raiz='https://raw.githubusercontent.com/alexxdelgado11-ui/entrenador-champions/estado-fuentes/'
const indice=await (await fetch(raiz+'indice.json')).json()
const metaActual=await (await fetch(raiz+indice.regs[indice.reg].meta+'.json')).json()
const nav=await chromium.launch({channel:'chrome'})
try{
 for(const [width,height] of [[390,844],[844,390],[1366,800]]){
  const p=await nav.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000})
  p.setDefaultTimeout(45000)
  const errores=[]
  p.on('pageerror',e=>errores.push(e.message))
  await p.goto(base+'?revision='+process.env.GITHUB_SHA+'#inicio',{waitUntil:'domcontentloaded'})
  for(const [tab,selector] of [['inicio','#diaria summary'],['usados','#to2 > div:first-child > section.box'],['meta','#meta > div:first-child > section.box'],['copiar','#co #fecha-co + div button'],['calendario','#lista9 section.box a'],['revisar','#r h2']]){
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
   if(tab==='revisar')assert.equal(texto,'Todo bien')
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
    const otra=Object.keys(indice.regs).find(r=>r!==indice.reg&&indice.regs[r].meta)
    if(otra){
     const comunidad=p.locator('#meta > .mt')
     await comunidad.waitFor({state:'visible'})
     await z.getByRole('button',{name:otra,exact:true}).click()
     await z.getByRole('heading',{name:'Meta · '+otra,exact:true}).waitFor()
     assert.equal(await comunidad.isVisible(),false)
     await z.getByRole('button',{name:indice.reg,exact:true}).click()
     await z.getByRole('heading',{name:'Meta · '+indice.reg,exact:true}).waitFor()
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
}finally{await nav.close()}
