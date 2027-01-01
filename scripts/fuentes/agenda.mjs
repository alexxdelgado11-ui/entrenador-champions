import {conserva,lee,limpia,exige,clave,dia} from './origenes.mjs'
import J from '../../jugados.js'
const plano=s=>limpia(s.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/&#(?:8211|8212);/g,'–').replace(/&#(?:039|8217);/g,"'").replace(/\s+/g,' '))
const filas=h=>[...h.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(m=>[...m[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(c=>c[1]))
async function permitido(host){
 const r=await fetch('https://'+host+'/robots.txt',{redirect:'error',signal:AbortSignal.timeout(10000)})
 if(r.status===404)return
 exige(r.ok,'No se pueden verificar las directivas de '+host)
 const s=await r.text()
 exige(/user-agent:/i.test(s)&&!s.split(/\r?\n/).some(l=>/^disallow:\s*\S/i.test(l)&&!/^disallow:\s*\/(?:wp-admin\/|\*?blackhole|\?blackhole)\s*$/i.test(l)),'Revisar directivas de '+host)
}
export async function online(ahora){
 await permitido('play.limitlesstcg.com')
 const url='https://play.limitlesstcg.com/tournaments/upcoming?game=VGC&type=online&show=100',todos=new Map()
 for(let p=1;p<=10;p++){
  const h=await lee(url+'&page='+p,false)
  const l=[...h.matchAll(/<tr data-[\s\S]*?<\/tr>/gi)]
  exige(l.length||p>1||/no tournaments/i.test(h),'No se reconoce la agenda pública')
  for(const [fila] of l){
   const id=fila.match(/href="\/tournament\/([a-f0-9]{24})\//)?.[1]
   if(!id)continue
   const d=Object.fromEntries([...fila.matchAll(/data-(\w+)="([^"]*)"/g)].map(([,k,v])=>[k,plano(v)]))
   const t=Date.parse(d.date)
   exige(d.name&&Number.isFinite(t),'Nombre o fecha ausente en Limitless')
   if(t<=ahora||J.individual(d.name)||J.otroJuego(d.format)||!/(?:champions|\bM[- ]?[A-Z]\b|reg(?:ulation)?\s*M[- ]?[A-Z]\b)/i.test(d.name+' '+d.format))continue
   todos.set(id,{nombre:d.name,fecha:new Date(t).toISOString(),formato:J.regulacion(d.format,d.name,d.date)||'VGC',enlace:'https://play.limitlesstcg.com/tournament/'+id+'/details'})
  }
  if(l.length<100)break
 }
 exige(todos.size,'Sin convocatorias de dobles reconocibles')
 return {fecha:dia(ahora),lista:[...todos.values()].sort((a,b)=>a.fecha.localeCompare(b.fecha)),url}
}
const mes='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export function calendario(html){
 const eventos=new Map()
 for(const c of filas(html)){
  if(c.length<4)continue
  const d=plano(c[0]).match(/^(\d{1,2})(?:(?:\s+[A-Z][a-z]{2})?\s*[–—-]\s*(\d{1,2}))?\s+([A-Z][a-z]{2})\s+(\d{4})/)
  const enlace=c[1].match(/href=["'](https:\/\/victoryroad\.pro\/20\d\d-[a-z\d-]+\/)["']/)?.[1]
  const reg=plano(c.at(-1)).match(/\bM-[A-Z]\b/)?.[0]
  if(!d||!enlace||!reg||!mes.includes(d[3]))continue
  const fecha=d[4]+'-'+String(mes.indexOf(d[3])+1).padStart(2,'0')+'-'+(d[2]||d[1]).padStart(2,'0')
  if(!Number.isFinite(Date.parse(fecha))||dia(fecha)!==fecha)continue
  const refs=new Set([...c.join(' ').matchAll(/href=["'](https:\/\/(?:www\.)?rk9\.gg\/(?:event|tournament)\/[a-zA-Z0-9_-]+)\/?["']/gi)].map(m=>m[1]))
  const e={enlace,fecha,reg,nombre:plano(c[1])}
  if(refs.size===1)e.consulta=[...refs][0]
  eventos.set(enlace,e)
 }
 return [...eventos.values()]
}
export function puestos(html,mons){
 const nombres=new Map(mons.map(m=>[clave(m.n),m.n])),l=[],indices=new Set()
 for(const c of filas(html)){
  if(c.length<6)continue
  const puesto=Number(plano(c[0]).replace(/\.$/,''))
  if(puesto===1&&l.length)break
  if(!Number.isInteger(puesto)||puesto<1||puesto>4096||indices.has(puesto))continue
  if(nombres.has('floetteeternal'))nombres.set('floette','Floette-Eternal')
  const equipo=[...c[5].matchAll(/\balt=["']([^"']+)["']/gi)].map(m=>nombres.get(clave(m[1].replace(/ Mega(?: [XYZ])?$/i,''))))
  const autor=plano(c[3].split(/<br/i)[0]).replace(/\s*\($/,'').trim()
  if(!autor||equipo.length!==6||!equipo.every(Boolean)||new Set(equipo).size!==6)continue
  const paste=c.slice(6).join(' ').match(/href=["'](https:\/\/(?:pokepast\.es|(?:www\.)?vrpastes\.com)\/[\w/-]+)["']/)?.[1]||''
  const codigo=plano(c.at(-1)).replace(/\s/g,'')
  indices.add(puesto)
  l.push({autor,puesto,equipo,paste,codigo:/^(?=.*\d)[A-Z0-9]{10}$/.test(codigo)?codigo:''})

 }
 return l
}

// Enlaces de consulta comprobados para esta temporada. Nunca se solicitan a RK9.
const archivos=new Map([
 ['las-vegas','2026-12-06'],['stuttgart','2026-11-29'],['laic','2026-11-22'],
 ['gdansk','2026-11-01'],['puebla','2026-10-25'],['nice','2026-10-18'],
 ['louisville','2026-10-11'],['recife','2026-10-04'],['frankfurt','2026-09-27'],
 ['brisbane','2026-09-27'],['baltimore','2026-09-20']
].map(([s,d])=>['https://victoryroad.pro/2027-'+s+'/|'+d,'https://www.rk9.gg/event/pokemon-'+s+'-2027']))

const principal=e=>/\b(?:Regional|International|Special Championships?|SC)\b/i.test(e.nombre)
export async function recogeCalendario(eventos,ahora,mons,anterior,pedir,avisos){
 const mapa=new Map((anterior?.lista||[]).map(t=>[t.enlace,{...t}]))
 const consultas={...anterior?.consultas},revisiones={...anterior?.revisiones}
 const hoy=dia(ahora)
 // Guardar el enlace publicado durante las inscripciones, aunque después se retire.
 for(const e of eventos){
  const k=e.enlace+'|'+e.fecha
  if(e.consulta)consultas[k]=e.consulta
  const url=archivos.get(k)||consultas[k]
  if(/^https:\/\/(?:www\.)?rk9\.gg\/(?:event|tournament)\/[\w-]+$/.test(url||''))e.consulta=url
  else delete e.consulta
 }
 const listos=eventos.filter(e=>e.fecha<hoy&&(principal(e)||e.fecha>=dia(ahora-60*864e5)))
 listos.sort((a,b)=>(revisiones[a.enlace]||'').localeCompare(revisiones[b.enlace]||'')||b.fecha.localeCompare(a.fecha))
 let leidos=0,bloqueado=false
 for(const e of listos){
  const previo=mapa.get(e.enlace)
  if(previo?.fecha===e.fecha&&previo.reg===e.reg&&e.consulta)previo.consulta=e.consulta
  if(previo?.revisado&&previo.puestos.length>=8&&e.fecha<dia(ahora-14*864e5)&&previo.reg===e.reg&&previo.fecha===e.fecha)continue
  // No repetir consultas en el mismo día tras los cambios de Muse.
  if(revisiones[e.enlace]===hoy)continue
  if(bloqueado||leidos>=16)continue
  if(!principal(e)&&e.fecha<dia(ahora-14*864e5)&&!previo&&revisiones[e.enlace]&&revisiones[e.enlace]>dia(ahora-7*864e5))continue
  leidos++
  const item=await conserva('Victory Road · '+e.enlace,previo,async()=>{
   exige(/^https:\/\/victoryroad\.pro\/20\d\d-[a-z\d-]+\/$/.test(e.enlace),'Dominio de resultados inesperado')
   exige(!previo||previo.reg===e.reg&&previo.fecha===e.fecha,'Cambio de fecha o regulación')
   let html
   try{html=await pedir(e.enlace)}
   catch(error){
    if(/HTTP (401|403|429)\b/.test(error.message))bloqueado=true
    throw error
   }
   const tabla=html.split(/(?:Junior|Senior) Top|Seniors (?:&|and)|<h[2-5]\b[^>]*>\s*(?:<[^>]+>\s*)*(?:Junior|Senior)s?\b/i)[0]
   const lista=puestos(tabla,mons)
   console.log('Victory Road',e.enlace,e.reg,e.fecha,lista.length,'puestos')
   if(!lista.length&&!previo&&!principal(e))return {pendiente:true}
   exige(lista.some(p=>p.puesto===1)&&new Set(lista.map(p=>clave(p.autor))).size===lista.length,'Clasificación ausente o incoherente')
   exige((previo?.puestos||[]).every(x=>lista.some(y=>x.puesto===y.puesto&&clave(x.autor)===clave(y.autor)&&
    (!x.paste||y.paste)&&(!x.codigo||x.codigo===y.codigo))),'Pérdida o cambio de puestos, hojas o códigos')
   return {...e,puestos:lista,revisado:hoy}
  },avisos)
  // Un error transitorio debe poder reintentarse en la siguiente ejecución.
  if(item&&item!==previo)revisiones[e.enlace]=hoy
  if(item&&!item.pendiente)mapa.set(e.enlace,item)
 }
 return {lista:[...mapa.values()].sort((a,b)=>b.fecha.localeCompare(a.fecha)),consultas,revisiones}
}
export async function victory(ahora,mons,anterior,avisos=[]){
 await permitido('victoryroad.pro')
 const temporada=new Date(ahora).getUTCFullYear()+Number(new Date(ahora).getUTCMonth()>=8)
 const url='https://victoryroad.pro/'+temporada+'-season-calendar/'
 const eventos=calendario(await lee(url,false))
 exige(eventos.some(principal),'Calendario sin torneos principales reconocibles')
 const r=await recogeCalendario(eventos,ahora,mons,anterior,async enlace=>{
  await new Promise(ok=>setTimeout(ok,1500))
  return lee(enlace,false)
 },avisos)
 exige(r.lista.length||!eventos.some(e=>principal(e)&&e.fecha<dia(ahora)),'Sin resultados válidos')
 return {fecha:dia(ahora),url,...r}
}
