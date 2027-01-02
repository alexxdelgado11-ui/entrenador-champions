import {online,victory} from './agenda.mjs'
import fs from 'node:fs'
import {runInNewContext} from 'node:vm'
import {createHash} from 'node:crypto'
import {claveEvento,exclusivas} from '../../eventos-fuentes.mjs'
import {bloqueDatos} from '../actualizacion.mjs'
import {clasificado,smogon,indiceMensual,niveles,locales,conPlazo,conserva,exige,dia,lee} from './origenes.mjs'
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
const salida=structuredClone(antes)
const ctx={};ctx.window=ctx
for(const [,f] of bloqueDatos(texto('index.html')).matchAll(/<script src="([\w./-]+\.js)(?:\?[^"]*)?"/g))runInNewContext(texto(f),ctx,{filename:f,timeout:10000})
const ciclo=runInNewContext(texto('regulacion.js')+'\ntemporada(NOVEDADES)',ctx)
const reg=ciclo.reglas.id
exige(ciclo.vigente&&/^M-[A-Z]$/.test(reg),'Revisar la vigencia de la regulación antes de publicar')
salida.reg=reg
const base=runInNewContext(texto('equipos-partes.js')+'\nEquiposPartes.junta(EQUIPOS,partes,window.EQUIPOS_FIJOS)',{...ctx,partes:{fichas:json('equipos-partes/limitless.json'),listas:json('equipos-partes/suckerpunch.json')}})
const actual=salida.regs[reg]??={}
// No contar como consulta correcta una caché, ni la lectura de un índice antiguo.
let correctas=0
const incidencias=[]
function aviso(fuente,fecha,motivo){
 const estado=motivo.match(/HTTP \d{3}/)?.[0]||''
 incidencias.push({fuente,fecha:fecha||null,estado})
 console.error('::warning::'+fuente+' · '+(fecha?'último dato válido '+fecha:'sin muestra previa')+' · '+estado)
}
const carga=async(dest,k,nombre,fn)=>{
 const fallos=[]
 const viejo=obtiene(dest[k])
 const r=await conserva(nombre,viejo,()=>conPlazo(()=>fn(viejo,fallos),k==='agenda'?300000:undefined),fallos)
 if(r&&r!==viejo){
  dest[k]=guarda(r)
  correctas++
 }
 if(fallos.length){
  const fecha=k==='victory'?r?.lista[0]?.fecha:r?.fecha
  aviso(nombre,fecha,fallos[0])
 }
 console.log(nombre,r?.fecha||'—',r?.lista?.length||0,dest[k],r===viejo?'conservado':'validado')
}
const pedir=process.argv.includes('--captura')?async url=>url.endsWith('index.json')?json('../indice.json'):json('../cbd.json'):lee
const tareas=[carga(actual,'juego','Pokémon Champions Battle Data',()=>clasificado(ciclo.reglas,ahora,pedir))]
const mes=dia(Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth(),0)).slice(0,7)
if(!process.argv.includes('--captura')){
 tareas.push(carga(salida,'online','Limitless Online',()=>online(ahora)))
 tareas.push(carga(salida,'victory','Victory Road',(v,fallos)=>victory(ahora,json('juego/datos.json').mons,v,fallos)))
 const destino=mes<ciclo.reglas.desde.slice(0,7)?Object.keys(antes.regs).filter(r=>r<reg).sort().at(-1)||'M-C':reg
 const panel=salida.regs[destino]??={}
 tareas.push(conPlazo(async()=>{
  const nombre='Smogon '+destino+' · '+mes
  const cortes=panel.cortes??={}
  if(panel.smogon)cortes['Bo1-0']=panel.smogon
  const claves=['Bo1','Bo3'].flatMap(f=>niveles.map(n=>f+'-'+n))
  const pendientes=claves.filter(k=>obtiene(cortes[k])?.fecha!==mes)
  if(!pendientes.length)return
  let indice
  try{
   indice=await indiceMensual(mes,destino)
   exige(Object.keys(indice).length,'Mes sin datos de la regulación')
  }catch(e){
   aviso(nombre,obtiene(panel.smogon)?.fecha,e.message)
   return
  }
  for(const k of pendientes){
   const [formato,corte]=k.split('-')
   if(!indice[k]){
    if(cortes[k]||k==='Bo1-0')aviso(nombre+' '+k,obtiene(cortes[k])?.fecha,'')
    continue
   }
   const errores=[]
   const previo=obtiene(cortes[k])
   const dato=await conserva(nombre+' '+k,previo,()=>smogon(mes,destino,lee,formato,+corte,indice),errores)
   if(errores.length){
    aviso(nombre+' '+k,previo?.fecha,errores[0])
    if(/HTTP (401|403|429)\b/.test(errores[0]))break
   }else{
    cortes[k]=guarda(dato)
    if(k==='Bo1-0')panel.smogon=cortes[k]
    correctas++
    console.log(nombre,k,dato.n,'combates del formato',dato.lista.length,'especies',cortes[k])
   }
  }
 }))
 if(obtiene(salida.agenda)?.fecha!==dia(ahora))tareas.push(carga(salida,'agenda','Pokedata VG',async viejo=>{
  const a=await locales(ahora)
  const porVenir=viejo?.lista.filter(t=>t.fecha.slice(0,10)>=hoy)||[]
  exige(a.lista.length>=porVenir.length*.6,'Caída anómala de eventos')
  const pasados=viejo?.lista.filter(t=>t.fecha.slice(0,10)<hoy)||[]
  if(pasados.length){
   salida.historial??=[]
   salida.historial.push(guarda(pasados))
  }
  return a
 }))
}
await Promise.all(tareas)
const resumen=antes.fecha===hoy?{...antes.cambios}:{}
const nuevos=new Set(antes.fecha===hoy?obtiene(antes.altas)||[]:[])
// Validar el conjunto antes de sustituir ningún bloque de la muestra.
function leeTorneos(){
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
 return regs
}
const regs=await conserva('Limitless',null,leeTorneos,[])||{}
if(!regs[reg])aviso('Limitless',obtiene(actual.meta)?.fecha,'')
for(const [r,{meta,equipos,reciente}] of Object.entries(regs)){
 const panel=salida.regs[r]??={},prev=referencia(obtiene(panel.meta))
 const retroceso=prev?.fuentes?.find(x=>{
  const f=meta.fuentes.find(y=>y.fuente===x.fuente)
  return !f||f.n<x.n*.95||f.fecha<x.fecha
 })
 if(retroceso||prev&&(meta.n<prev.n*.95||meta.fecha<prev.fecha)){
  aviso((retroceso?.fuente||'Meta')+' '+r,retroceso?.fecha||prev.fecha,'')
  continue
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
  const ids=new Set(equipos.map(e=>e.id))
  for(const id of nuevos)if(!ids.has(id))nuevos.delete(id)
  for(const e of equipos)if(!antiguos.has(e.id))nuevos.add(e.id)
 }
 console.log(r,meta.desde,meta.fecha,meta.eventos.length,'torneos',meta.n,'participaciones',equipos.length,'fichas',meta.lista.slice(0,3))
}
const fin=obtiene(actual.meta)?.fecha
if(actual.meta&&actual.meta!==antes.regs[reg]?.meta)correctas++
if(actual.meta!==antes.regs[reg]?.meta||actual.juego!==antes.regs[reg]?.juego||actual.smogon!==antes.regs[reg]?.smogon||
 Object.keys(actual.cortes||{}).some(k=>actual.cortes[k]!==antes.regs[reg]?.cortes?.[k]))resumen.uso=1
if(fin&&Date.parse(hoy)-Date.parse(fin)>864e5){
 aviso('Meta',fin,'')
 console.warn('::warning::Meta lleva más de un día sin muestra nueva. Último torneo '+fin)
}
const codigos=new Set((actual.paginas||[]).flatMap(obtiene).filter(e=>nuevos.has(e.id)&&e.codigo).map(e=>e.codigo))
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
// Si todo falla, publicar solo el aviso. No cambiar fechas, altas ni muestras.
const publicar=correctas?salida:structuredClone(antes)
if(correctas){publicar.fecha=hoy;publicar.cambios=resumen}
incidencias.sort((a,b)=>a.fuente.localeCompare(b.fuente))
publicar.incidencias=incidencias
publicar.alertas=incidencias.map(x=>[x.fuente,x.estado,x.fecha].filter(Boolean).join(' · '))
console.log('Agenda',agenda.length,'· cambios',publicar.cambios,'· avisos',publicar.alertas)
fs.writeFileSync(indice,JSON.stringify(publicar))
// El flujo publica los avisos antes de señalar una caída completa (código 2).
if(!correctas){
 console.error('::error::Ninguna fuente respondió con datos válidos. Se mantienen todas las muestras.')
 process.exitCode=2
}
