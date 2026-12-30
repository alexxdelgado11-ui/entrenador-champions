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
export function calcula(torneos,base,datos,ahora){
 const validos=new Set(datos.mons.map(x=>x.n)),repetido=duplicados(base),regs={}
 let descartados=0,sinReg=0,repetidos=0
 for(const T of torneos.sort((a,b)=>b.f.localeCompare(a.f))){
  if(/monotype|monotipo|draft league|random battles/i.test(T.n))continue
  if(!T.r){sinReg++;continue}
  exige(/^M-[A-Z]$/.test(T.r)&&/^[a-f\d]{24}$/.test(T.id)&&Date.parse(T.f)<=ahora&&T.j.some(x=>x[0]===1),'Torneo sin cerrar o fecha incorrecta')
  const r=regs[T.r]??={eventos:[],equipos:[],filas:[]}
  const vistos=new Set(),antes=r.filas.length
  for(const p of J.abre(T).jugadores){
   const nombres=p.equipo.map(m=>m.s),id=clave(p.usuario||p.nombre)
   if(!id||!p.puesto||vistos.has(id)||nombres.length!==6||new Set(nombres).size!==6||nombres.some(n=>!validos.has(n))){descartados++;continue}
   vistos.add(id)
   const grado=+p.equipo.every(m=>m.i&&m.a&&m.m.length===4&&m.m.every(Boolean))
   // Una participación por persona y torneo. La deduplicación del catálogo no altera la muestra.
   const peso=(p.puesto===1?4:p.puesto<=4?3:p.puesto<=8?2:1)*(grado?1:.5)
   r.filas.push({nombres,peso})
   if(p.puesto>8)continue
   if(repetido(T.r,p.nombre,'',nombres)){repetidos++;continue}
   r.equipos.push({id:'lt-'+T.id+'-'+p.i,autor:limpia(p.nombre||p.usuario),pais:pais(p.pais),
    fecha:dia(T.f),evento:limpia(T.n),puesto:p.puesto,regulacion:T.r,nombres,grado})
  }
  if(r.filas.length>antes)r.eventos.push([T.id,dia(T.f),r.filas.length-antes])
 }
 for(const [reg,r] of Object.entries(regs)){
  const cont=new Map()
  let suma=0
  for(const {nombres,peso} of r.filas){
   suma+=peso
   for(const s of nombres){
    const c=cont.get(s)||[s,0,0]
    c[1]++;c[2]+=peso;cont.set(s,c)
   }
  }
  const n=r.filas.length
  if(n<30){delete regs[reg];continue}
  const lista=[...cont.values()].map(([s,c,p])=>[s,+(100*c/n).toFixed(2),+(100*p/suma).toFixed(2)]).sort((a,b)=>b[2]-a[2])
  r.meta={n,lista,fecha:r.eventos[0][1],desde:r.eventos.at(-1)[1],eventos:r.eventos,fuente:'Limitless'}
  delete r.filas;delete r.eventos
 }
 exige(Object.keys(regs).length,'No hay muestras fiables')
 return {regs,repetidos,descartados,sinReg}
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
