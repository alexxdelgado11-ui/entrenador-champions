import J from '../../jugados.js'
import {clave,limpia,exige,pais,dia} from './origenes.mjs'

const seis=e=>e.split(/\r?\n\s*\r?\n/).map(x=>x.split(/\r?\n/)[0].split(' @ ')[0].replace(/ \([MF]\)$/,'').replace(/^.*\(([^)]+)\)$/,'$1'))
const firma=l=>l.map(clave).sort().join('|')
export function duplicados(base){
 const codigos=new Set(),grupos=new Set(),autores=new Set()
 function marca(reg,autor,codigo,nombres){
  const k=reg+'|'+firma(nombres),a=clave(autor)+'|'+k,c=clave(codigo)
  const repetido=!!((c&&codigos.has(c))||grupos.has(k)||autores.has(a))
  if(c)codigos.add(c)
  grupos.add(k);autores.add(a)
  return repetido
 }
 for(const x of base)marca(x.regulacion,x.autor,x.codigo,seis(String(x.equipo||'').trim()))
 return marca
}
function uso(filas){
 const cont=new Map()
 let suma=0
 for(const {nombres,peso} of filas){
  suma+=peso
  for(const s of nombres){
   const c=cont.get(s)||[s,0,0]
   c[1]++;c[2]+=peso;cont.set(s,c)
  }
 }
 return [...cont.values()].map(([s,c,p])=>[s,+(100*c/filas.length).toFixed(2),+(100*p/suma).toFixed(2)]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
}
function fuentes(filas){
 const m=new Map()
 for(const {fuente,fecha} of filas){
  const x=m.get(fuente)||{fuente,n:0,desde:fecha,fecha}
  x.n++
  if(fecha<x.desde)x.desde=fecha
  if(fecha>x.fecha)x.fecha=fecha
  m.set(fuente,x)
 }
 return [...m.values()]
}
export function tendencia(filas){
 // La ventana termina en el último resultado, incluso en regulaciones archivadas.
 const fin=filas.reduce((f,x)=>x.fecha>f?x.fecha:f,'')
 const corte=n=>dia(Date.parse(fin)-n*864e5)
 const semana=n=>{
  const desde=corte(n+6),fecha=corte(n)
  const l=filas.filter(f=>f.fecha>=desde&&f.fecha<=fecha)
  if(l.length<30||new Set(l.map(f=>f.fecha)).size<2)return
  return {desde,fecha,n:l.length,fuentes:fuentes(l),lista:uso(l)}
 }
 const actual=semana(0)
 if(!actual)return
 const anterior=filas.some(f=>f.fecha<=corte(13))&&semana(7)
 if(anterior){
  const usoActual=new Map(actual.lista.map(([k,n])=>[k,n]))
  const usoPrevio=new Map(anterior.lista.map(([k,n])=>[k,n]))
  actual.cambios=[...new Set([...usoActual.keys(),...usoPrevio.keys()])].map(k=>{
   const a=usoPrevio.get(k)||0,b=usoActual.get(k)||0
   return [k,a,b,+(b-a).toFixed(2)]
  }).filter(x=>Math.abs(x[3])>=.1).sort((a,b)=>b[3]-a[3])
  delete anterior.lista
  actual.anterior=anterior
 }
 return actual
}
const pesoPuesto=p=>!p?1:p===1?4:p<=4?3:p<=8?2:1
// Los torneos con reglas propias siguen accesibles en Torneos jugados.
export const especial=nombre=>/monotype|monotipo|draft league|random battles|\bno\s+reg(?:ulation)?\s+M[- ]?[A-Z]\b|\brestricted list\b|\bban[ -]?list\b/i.test(nombre)

// Usar el mismo criterio en las dos muestras al proteger contra pérdidas de datos.
export function referencia(prev){
 if(!prev?.eventos?.some(e=>especial(e[3])))return prev
 const eventos=prev.eventos.filter(e=>!especial(e[3]))
 const suma=l=>l.reduce((n,e)=>n+e[2],0)
 const grupos=prev.fuentes.map(f=>{
  const l=eventos.filter(e=>(e[0].startsWith('https:')?'Victory Road':'Limitless')===f.fuente)
  return {...f,n:suma(l),fecha:l[0]?.[1]}
 }).filter(f=>f.n)
 return {n:suma(eventos),fecha:eventos[0]?.[1]||'',fuentes:grupos}
}
export function calcula(torneos,base,datos,ahora,victory=[]){
 const validos=new Set(datos.mons.map(x=>x.n)),repetido=duplicados(base),regs={}
 let descartados=0,sinReg=0,repetidos=0
 for(const T of torneos.sort((a,b)=>b.f.localeCompare(a.f))){
  if(especial(T.n))continue
  if(!T.r){sinReg++;continue}
  exige(/^M-[A-Z]$/.test(T.r)&&/^[a-f\d]{24}$/.test(T.id)&&Date.parse(T.f)<=ahora&&T.j.some(x=>x[0]===1),'Torneo sin cerrar o fecha incorrecta')
  const r=regs[T.r]??={eventos:[],equipos:[],filas:[]}
  const vistos=new Set(),antes=r.filas.length
  for(const p of J.abre(T).jugadores){
   const nombres=p.equipo.map(m=>m.s==='Floette'&&validos.has('Floette-Eternal')&&!validos.has('Floette')?'Floette-Eternal':m.s),id=clave(p.usuario||p.nombre)
   if(!id||(!p.puesto&&!(p.v+p.d+p.e>0))||vistos.has(id)||nombres.length!==6||new Set(nombres).size!==6||nombres.some(n=>!validos.has(n))){descartados++;continue}
   vistos.add(id)
   const grado=+p.equipo.every(m=>m.i&&m.a&&m.m.length===4&&m.m.every(Boolean))
   // Una participación por persona y torneo. La deduplicación del catálogo no altera la muestra.
   const peso=pesoPuesto(p.puesto)*(grado?1:.5)
   r.filas.push({nombres,peso,fecha:dia(T.f),fuente:'Limitless',autor:clave(p.nombre||p.usuario),puesto:p.puesto,evento:T.id,id:'lt-'+T.id+'-'+p.i,jugador:limpia(p.nombre||p.usuario),hoja:p.equipo})
   if(!p.puesto||p.puesto>8)continue
   if(repetido(T.r,p.nombre,'',nombres)){repetidos++;continue}
   r.equipos.push({id:'lt-'+T.id+'-'+p.i,autor:limpia(p.nombre||p.usuario),pais:pais(p.pais),
    fecha:dia(T.f),evento:limpia(T.n),puesto:p.puesto,regulacion:T.r,nombres,grado})
  }
  if(r.filas.length>antes)r.eventos.push([T.id,dia(T.f),r.filas.length-antes,limpia(T.n)])
 }
 // Una alineación repetida por dos jugadores distintos sí son dos participaciones.
 const vistosVR=new Set()
 for(const e of victory){
  exige(/^M-[A-Z]$/.test(e.reg)&&/^https:\/\/victoryroad\.pro\/20\d\d-[a-z\d-]+\/$/.test(e.enlace)&&dia(e.fecha)===e.fecha&&e.fecha<=dia(ahora),'Victory Road · torneo inválido')
  if(especial(e.nombre)||vistosVR.has(e.enlace))continue
  vistosVR.add(e.enlace)
  const r=regs[e.reg]??={eventos:[],equipos:[],filas:[]}
  const antes=r.filas.length,jugadores=new Set(),posiciones=new Set()
  const cercanos=r.eventos.filter(([id,d])=>!id.startsWith('https:')&&Math.abs(Date.parse(d)-Date.parse(e.fecha))<=2*864e5)
  const coincidencias=cercanos.filter(([id,,,nombre])=>{
   const filas=r.filas.filter(f=>f.evento===id&&f.puesto)
   return clave(nombre)===clave(e.nombre)||e.puestos.filter(p=>filas.some(f=>f.puesto===p.puesto&&firma(f.nombres)===firma(p.equipo))).length>=2
  })
  const mismos=r.filas.filter(f=>coincidencias.some(([id])=>f.evento===id))
  for(const p of e.puestos){
   const autor=clave(p.autor),nombres=p.equipo
   if(!autor||jugadores.has(autor)||posiciones.has(p.puesto)||!Number.isInteger(p.puesto)||p.puesto<1||nombres.length!==6||new Set(nombres).size!==6||nombres.some(n=>!validos.has(n))){descartados++;continue}
   jugadores.add(autor);posiciones.add(p.puesto)
   if(mismos.some(f=>f.autor===autor||f.puesto===p.puesto)){repetidos++;continue}
   r.filas.push({nombres,peso:pesoPuesto(p.puesto)*.5,fecha:e.fecha,fuente:'Victory Road',evento:e.enlace,id:'vr-'+e.enlace.split('/').at(-2)+'-'+p.puesto,jugador:limpia(p.autor),puesto:p.puesto,codigo:p.codigo||''})
  }
  if(r.filas.length>antes)r.eventos.push([e.enlace,e.fecha,r.filas.length-antes,e.nombre,e.consulta||''])
 }
 for(const [reg,r] of Object.entries(regs)){
  const n=r.filas.length
  if(n<30){delete regs[reg];continue}
  r.eventos.sort((a,b)=>b[1].localeCompare(a[1]))
  const origenes=fuentes(r.filas)
  r.meta={n,lista:uso(r.filas),fecha:r.eventos[0][1],desde:r.eventos.at(-1)[1],eventos:r.eventos,
   fuente:origenes.map(x=>x.fuente).join(' + '),fuentes:origenes,semana:tendencia(r.filas)}
  r.reciente=compacta(r.filas,r.meta,datos)
  delete r.filas;delete r.eventos
 }
 exige(Object.keys(regs).length,'No hay muestras fiables')
 return {regs,repetidos,descartados,sinReg}
}
// Dos semanas de participaciones verificadas para calcular todas las vistas
// con la misma base. La tabla de cadenas evita repetir los nombres y ataques.
function compacta(filas,meta,datos){
 const desde=dia(Date.parse(meta.fecha)-13*864e5)
 const tabla=new Map([['',0]]),eventos=new Map(meta.eventos.map(([id,,,nombre])=>[id,nombre]))
 const ref=s=>{if(!tabla.has(s))tabla.set(s,tabla.size);return tabla.get(s)}
 const campo=(dict,s)=>s&&Object.hasOwn(dict||{},clave(s))?ref(clave(s)):0
 const equipos=filas.filter(f=>f.fecha>=desde).map(f=>[
  f.id,ref(f.fecha),ref(eventos.get(f.evento)),f.jugador,f.puesto||0,f.codigo||'',
  f.nombres.map((s,i)=>{
   const m=f.hoja?.[i]
   return [ref(s),campo(datos.items,m?.i),campo(datos.abil,m?.a),ref(m?.n||''),...(m?.m||[]).map(x=>campo(datos.moves,x))]
  })
 ])
 return {fecha:meta.fecha,tabla:[...tabla.keys()],equipos}
}

export function ordena(equipos,fuentes){
 // Cada panel conserva su propio denominador. Para ordenar solo se comparan puestos relativos.
 const ranks=fuentes.filter(Boolean).map(f=>new Map(f.lista.map(([s],i)=>[clave(s),1/Math.sqrt(i+1)])))
 for(const e of equipos){
  const afinidad=ranks.length?ranks.reduce((a,m)=>a+e.nombres.reduce((s,n)=>s+(m.get(clave(n))||0),0),0)/(6*ranks.length):0
  e.valor=+(Date.parse(e.fecha)/864e5+4*afinidad+3/Math.sqrt(e.puesto)+2*e.grado).toFixed(4)
 }
 return equipos.sort((a,b)=>b.valor-a.valor||a.id.localeCompare(b.id))
}
export function paginas(l){
 const r=[]
 for(let i=0;i<l.length;){
  const p=l.slice(i,i+(i?256:36));r.push(p);i+=p.length
 }
 return r
}

// Se consulta solo al filtrar. Un bloque no necesita descargar sus 256 referencias
// para saber que no contiene al jugador, país, evento o especie que se busca.
export function buscador(bloques,claves){
 return Object.fromEntries(bloques.map((l,i)=>{
  const unicos=k=>[...new Set(l.map(x=>x[k]).filter(Boolean))]
  const fechas=unicos('fecha').sort()
  return [claves[i],{
   texto:[...unicos('autor'),...unicos('codigo'),...unicos('evento'),'Limitless','Victory Road'].join(' '),
   especies:[...new Set(l.flatMap(x=>x.nombres))],paises:unicos('pais'),codigos:unicos('codigo').length,
   desde:fechas[0],hasta:fechas.at(-1),primero:Math.min(...l.map(x=>x.puesto))
  }]
 }))
}
