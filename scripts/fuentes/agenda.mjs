import {lee,limpia,exige,clave,dia} from './origenes.mjs'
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
  const d=plano(c[0]).match(/^(\d{1,2})(?:\s*[–—-]\s*(\d{1,2}))?\s+([A-Z][a-z]{2})\s+(\d{4})/)
  const enlace=c[1].match(/href=["'](https:\/\/victoryroad\.pro\/20\d\d-[a-z\d-]+\/)["']/)?.[1]
  const reg=plano(c.at(-1)).match(/\bM-[A-Z]\b/)?.[0]
  if(!d||!enlace||!reg||!mes.includes(d[3]))continue
  const fecha=d[4]+'-'+String(mes.indexOf(d[3])+1).padStart(2,'0')+'-'+(d[2]||d[1]).padStart(2,'0')
  if(dia(fecha)===fecha)eventos.set(enlace,{enlace,fecha,reg,nombre:plano(c[1])})
 }
 return [...eventos.values()]
}
export function puestos(html,mons){
 const nombres=new Map(mons.map(m=>[clave(m.n),m.n])),l=[]
 for(const c of filas(html)){
  if(c.length<6)continue
  const puesto=Number(plano(c[0]).replace(/\.$/,''))
  if(puesto===1&&l.length)break
  if(!Number.isInteger(puesto)||puesto<1||puesto>8||l.some(x=>x.puesto===puesto))continue
  if(nombres.has('floetteeternal'))nombres.set('floette','Floette-Eternal')
  const equipo=[...c[5].matchAll(/\balt=["']([^"']+)["']/gi)].map(m=>nombres.get(clave(m[1].replace(/ Mega(?: [XYZ])?$/i,''))))
  const autor=plano(c[3].split(/<br/i)[0]).replace(/\s*\($/,'').trim()
  if(!autor||equipo.length!==6||!equipo.every(Boolean)||new Set(equipo).size!==6)continue
  const paste=c.slice(6).join(' ').match(/href=["'](https:\/\/(?:pokepast\.es|(?:www\.)?vrpastes\.com)\/[\w/-]+)["']/)?.[1]||''
  const codigo=plano(c.at(-1)).replace(/\s/g,'')
  l.push({autor,puesto,equipo,paste,codigo:/^(?=.*\d)[A-Z0-9]{10}$/.test(codigo)?codigo:''})
  if(l.length===8)break
 }
 return l
}
export async function victory(ahora,mons,anterior){
 await permitido('victoryroad.pro')
 const temporada=new Date(ahora).getUTCFullYear()+Number(new Date(ahora).getUTCMonth()>=8)
 const url='https://victoryroad.pro/'+temporada+'-season-calendar/'
 const eventos=calendario(await lee(url,false))
 exige(eventos.length>0,'Calendario sin regulación o fecha verificable')
 const mapa=new Map((anterior?.lista||[]).map(t=>[t.enlace,t]))
 for(const e of eventos.filter(e=>e.fecha<dia(ahora)&&e.fecha>=dia(ahora-60*864e5)).sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,5)){
  if(mapa.get(e.enlace)?.puestos.length===8&&e.fecha<dia(ahora-14*864e5))continue
  await new Promise(ok=>setTimeout(ok,1500))
  const html=await lee(e.enlace,false)
  const tabla=html.split(/(?:Junior|Senior) Top|Seniors (?:&|and)/i)[0]
  const lista=puestos(tabla,mons)
  console.log('Victory Road',e.enlace,e.reg,e.fecha,lista.length,'puestos')
  if(lista.length){
   const puestosAnteriores=mapa.get(e.enlace)?.puestos||[]
   if(puestosAnteriores.every(x=>lista.some(y=>x.puesto===y.puesto&&(!x.paste||y.paste)&&(!x.codigo||y.codigo))))mapa.set(e.enlace,{...e,puestos:lista})
  }
 }
 exige(mapa.size||!eventos.some(e=>e.fecha<dia(ahora)&&e.fecha>=dia(ahora-60*864e5)),'No hay hojas reconocibles en las clasificaciones recientes')
 return {fecha:dia(ahora),url,lista:[...mapa.values()]}
}
