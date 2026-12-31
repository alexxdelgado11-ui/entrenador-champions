import {online,victory} from './agenda.mjs'
import fs from 'node:fs'
import {runInNewContext} from 'node:vm'
import {createHash} from 'node:crypto'
import {claveEvento,exclusivas} from '../../eventos-fuentes.mjs'
import {bloqueDatos} from '../actualizacion.mjs'
import {clasificado,smogon,locales,conserva,exige,dia,lee} from './origenes.mjs'
import {calcula,referencia,ordena,paginas,duplicados,buscador} from './torneos.mjs'

const ahora=Date.now(),hoy=new Date(ahora).toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})
const carpeta=(process.env.EC_SALIDA||'estado-fuentes')+'/',texto=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(texto(f))
fs.mkdirSync(carpeta,{recursive:true})
const obtiene=k=>k?json(carpeta+k+'.json'):undefined
function guarda(d){
 const s=JSON.stringify(d),k=createHash('sha256').update(s).digest('hex').slice(0,20)
 fs.writeFileSync(carpeta+k+'.json',s)
 return k
}
const indice=carpeta+'indice.json',antes=fs.existsSync(indice)?json(indice):{regs:{}}
const salida=structuredClone(antes),avisos=[]
const ctx={};ctx.window=ctx
for(const [,f] of bloqueDatos(texto('index.html')).matchAll(/<script src="([\w./-]+\.js)(?:\?[^"]*)?"/g))runInNewContext(texto(f),ctx,{filename:f,timeout:10000})
const ciclo=runInNewContext(texto('regulacion.js')+'\ntemporada(NOVEDADES)',ctx)
const reg=ciclo.reglas.id
exige(ciclo.vigente&&/^M-[A-Z]$/.test(reg),'Revisar la vigencia de la regulación antes de publicar')
salida.reg=reg
const base=runInNewContext(texto('equipos-partes.js')+'\nEquiposPartes.junta(EQUIPOS,partes,window.EQUIPOS_FIJOS)',{...ctx,partes:{fichas:json('equipos-partes/limitless.json'),listas:json('equipos-partes/suckerpunch.json')}})
const actual=salida.regs[reg]??={}
const carga=async(dest,k,nombre,fn)=>{
 const viejo=obtiene(dest[k])
 const r=await conserva(nombre,viejo,()=>fn(viejo),avisos)
 if(r)dest[k]=guarda(r)
}
const pedir=process.argv.includes('--captura')?async url=>url.endsWith('index.json')?json('../indice.json'):json('../cbd.json'):lee
await carga(actual,'juego','Clasificado de dobles',()=>clasificado(ciclo.reglas,ahora,pedir))
const mes=dia(Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth(),0)).slice(0,7)
if(!process.argv.includes('--captura')){
 await carga(salida,'online','Limitless · próximos',()=>online(ahora))
 await carga(salida,'victory','Victory Road',v=>victory(ahora,json('juego/datos.json').mons,v,avisos))
 const destino=mes<ciclo.reglas.desde.slice(0,7)?Object.keys(antes.regs).filter(r=>r<reg).sort().at(-1)||'M-C':reg
 const panel=salida.regs[destino]??={}
 if(obtiene(panel.smogon)?.fecha!==mes)await carga(panel,'smogon','Smogon '+mes,async()=>{
  const d=await smogon(mes,destino)
  exige(d,'Mes aún sin datos para '+destino)
  return d
 })
 await carga(salida,'agenda','Pokedata VG',async viejo=>{
  if(viejo?.fecha===dia(ahora))return viejo
  const a=await locales(ahora)
  const porVenir=viejo?.lista.filter(t=>t.fecha.slice(0,10)>=hoy)||[]
  exige(a.lista.length>=porVenir.length*.6,'Caída anómala de eventos')
  const pasados=viejo?.lista.filter(t=>t.fecha.slice(0,10)<hoy)||[]
  if(pasados.length){
   salida.historial??=[]
   salida.historial.push(guarda(pasados))
  }
  return a
 })
}
const indiceT=json('torneos-jugados/indice.json')
exige(indiceT.torneos.length&&new Set(indiceT.torneos.map(t=>t.id)).size===indiceT.torneos.length,'Limitless · índice duplicado o vacío')
const torneos=indiceT.torneos.map(t=>{
 exige(/^[\da-f]{24}$/.test(t.id),'ID incorrecto')
 const T=json('torneos-jugados/'+t.id+'.json')
 exige(T.id===t.id&&T.j.length===t.j&&T.f===t.f&&T.r===t.r,'Limitless · fichero incoherente '+t.id)
 return T
})
const {regs,repetidos,descartados,sinReg}=calcula(torneos,base,json('juego/datos.json'),ahora,obtiene(salida.victory)?.lista)
console.log({catalogo:base.length,repetidos,descartados,sinReg})
// Las hojas de Limitless tienen prioridad sobre una lista de seis sin movimientos.
const ya=duplicados(base.concat(Object.values(regs).flatMap(r=>r.equipos.map(e=>({...e,equipo:e.nombres.join('\n\n')})))))
let vrNuevos=0
for(const ev of obtiene(salida.victory)?.lista||[]){
 const r=regs[ev.reg]
 if(!r)continue
 for(const p of ev.puestos){
  if(p.puesto>8||ya(ev.reg,p.autor,p.codigo,p.equipo))continue
  const slug=ev.enlace.split('/').at(-2)
  r.equipos.push({id:'vr-'+slug+'-'+p.puesto,autor:p.autor,pais:'',fecha:ev.fecha,evento:ev.nombre,puesto:p.puesto,
   regulacion:ev.reg,nombres:p.equipo,grado:0,enlace:ev.enlace,paste:p.paste,codigo:p.codigo||''})
  vrNuevos++
 }
}
console.log('Victory Road · fichas distintas',vrNuevos)
const resumen=antes.fecha===hoy?antes.cambios:{}
const nuevos=new Set(antes.fecha===hoy?obtiene(antes.altas)||[]:[])
for(const [r,{meta,equipos,reciente}] of Object.entries(regs)){
 const panel=salida.regs[r]??={},prev=referencia(obtiene(panel.meta))
 exige(!prev||meta.n>=prev.n*.95&&meta.fecha>=prev.fecha,'Torneos · muestra en retroceso '+r)
 for(const x of prev?.fuentes||[]){
  const actual=meta.fuentes.find(f=>f.fuente===x.fuente)
  exige(actual?.n>=x.n*.95&&actual.fecha>=x.fecha,x.fuente+' · muestra en retroceso '+r)
 }
 const antiguos=new Set((panel.paginas||[]).flatMap(k=>obtiene(k).map(e=>e.id)))
 ordena(equipos,[meta.semana||meta,obtiene(panel.smogon),obtiene(panel.juego)])
 const bloques=paginas(equipos)
 if(r===reg){
  panel.reciente=guarda(reciente)
  console.log('Meta · últimas dos semanas',reciente.fecha,reciente.equipos.length,'· semana',meta.semana?.n,meta.semana?.fuentes)
 }
 panel.meta=guarda(meta);panel.paginas=bloques.map(guarda);panel.total=equipos.length
 if(bloques.length>2)panel.busqueda=guarda(buscador(bloques,panel.paginas))
 else delete panel.busqueda
 if(r===reg){
  if(panel.meta!==antes.regs[r]?.meta||panel.juego!==antes.regs[r]?.juego||panel.smogon!==antes.regs[r]?.smogon)resumen.uso=1
  const ids=new Set(equipos.map(e=>e.id))
  for(const id of nuevos)if(!ids.has(id))nuevos.delete(id)
  for(const e of equipos)if(!antiguos.has(e.id))nuevos.add(e.id)
 }
 console.log(r,meta.desde,meta.fecha,meta.eventos.length,'torneos',meta.n,'participaciones',equipos.length,'fichas',meta.lista.slice(0,3))
}
const fin=regs[reg]?.meta.fecha
if(fin&&Date.parse(hoy)-Date.parse(fin)>864e5){
 avisos.push('Meta · última muestra '+fin)
 console.warn('::warning::Meta lleva más de un día sin muestra nueva. Último torneo '+fin)
}
if(!regs[reg])avisos.push('Limitless · sin muestra suficiente para '+reg)
const codigos=new Set(regs[reg]?.equipos.filter(e=>nuevos.has(e.id)&&e.codigo).map(e=>e.codigo))
if(codigos.size)resumen.ids=codigos.size
else delete resumen.ids
if(nuevos.size)resumen.equipos=nuevos.size
else delete resumen.equipos
salida.altas=guarda([...nuevos])
const agenda=[...(obtiene(salida.agenda)?.lista||[]),...(obtiene(salida.online)?.lista||[])]
const candidatas=exclusivas(agenda,ctx.NOVEDADES.torneos)
const conocidas=new Set([...(obtiene(antes.agenda)?.lista||[]),...(obtiene(antes.online)?.lista||[])].map(claveEvento))
const publicadasHoy=new Set(antes.fecha===hoy?(obtiene(antes.eventosDia)||[...conocidas]):[])
const ids=candidatas.map(claveEvento).filter(k=>!conocidas.has(k)||publicadasHoy.has(k))
salida.eventosDia=guarda(ids)
if(ids.length)resumen.torneos=ids.length
else delete resumen.torneos
console.log('Agenda · excluidas por coincidencia',agenda.length-candidatas.length)
salida.alertas=[...new Set(avisos.map(x=>x.split(' · ')[0]))]
salida.fecha=hoy;salida.cambios=resumen
console.log('Agenda',agenda.length,'· cambios',resumen,'· avisos',avisos.length)
fs.writeFileSync(indice,JSON.stringify(salida))
if(avisos.length)process.exitCode=2
