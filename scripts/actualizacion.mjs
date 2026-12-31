import {execFileSync} from 'node:child_process'
import {runInNewContext} from 'node:vm'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:48*1024*1024})
const leer=(rev,f)=>git('show',rev+':'+f)
const reloj=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',dateStyle:'short',timeStyle:'short'})
const mapa=(lista,clave)=>new Map(lista.map(t=>[clave(t),t]).filter(([k])=>k))
const ruta=t=>t.enlace?.replace(/\/$/,'')
export const torneo=t=>t.enlace?.match(/\/tournament\/([a-f0-9]{24})/)?.[1]||[ruta(t),t.nombre,t.fecha,t.lugar].join('|')
const video=t=>t.enlace?.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/)([\w-]{11})/)?.[1]||ruta(t)

// El historial incluye una portada sin delimitadores. En esa revisión el bloque
// empieza en novedades y acaba antes de las imágenes del juego.
export function bloqueDatos(html){
 const marcado=html.match(/<!-- DATOS:[\s\S]*?<!-- FUNCIONES/)
 if(marcado)return marcado[0]
 const anterior=html.match(/<script src="datos\/novedades\.js[\s\S]*?(?=<script src="juego\/imagenes\.js)/)
 if(!anterior)throw Error('No se encuentra el bloque de datos en index.html')
 return anterior[0]
}

// Leer los mismos archivos y en el mismo orden que la web. El reloj se fija para
// que un plazo vencido entre dos lecturas no se cuente como un cambio editorial.
function top8(e){
  if(e.origen!=='torneo')return false;
  const n=Number(e.puesto);
  return n?Number.isInteger(n)&&n>0&&n<=8:/^Top [1-8]$/i.test(e.resultado||'')
 }
function catalogo(rev,ahora){
 const html=bloqueDatos(leer(rev,'index.html'))
 const ctx={Date:class extends Date{static now(){return ahora}}}
 ctx.window=ctx
 for(const [,f] of html.matchAll(/<script src="([\w./-]+\.js)(?:\?[^"]*)?"/g)){
  runInNewContext(leer(rev,f),ctx,{filename:f,timeout:10000})
 }
 const n=ctx.NOVEDADES
 const equipos=ctx.EQUIPOS.filter(e=>!e.archivado&&e.regulacion===n.regulacion)
 return {
  equipos:mapa(equipos,e=>e.id),ids:mapa(equipos,e=>e.codigo),
  videos:mapa(n.videos,video),canales:mapa(n.canales,t=>ruta(t)?.toLowerCase()),
  torneos:mapa(n.torneos,torneo),resultados:mapa(ctx.TORNEOS_PAIS.lista,torneo),
  noticias:mapa(n.noticias,t=>ruta(t)||t.titulo),
  uso:JSON.stringify(n.masUsados?.lista),sets:new Map(Object.entries(ctx.SETS))
 }
}

export function comparar(antes,despues){
 const cambios={}
 for(const [tipo,lista] of Object.entries(despues)){
  if(tipo==='uso'){
   if(antes.uso!==lista)cambios.uso=1
   continue
  }
  for(const [clave,valor] of lista){
   const previo=antes[tipo].get(clave)
   if(tipo==='equipos'&&top8(valor)&&(!previo||!top8(previo)))cambios.top8=(cambios.top8||0)+1
   let campo=tipo
   if(previo!==undefined){
    if(tipo==='equipos'&&previo.equipo!==valor.equipo)campo='hojas'
    else if(tipo==='torneos'&&['fecha','inscripcion','cierre'].some(k=>previo[k]!==valor[k]))campo='agenda'
    else if(tipo!=='sets'&&tipo!=='noticias')continue
    else if(JSON.stringify(previo)===JSON.stringify(valor))continue
    else if(tipo==='noticias')campo='ediciones'
   }
   cambios[campo]=(cambios[campo]||0)+1
  }
 }
 return cambios
}

export function origen(mensaje){
 if(/\bmuse\b/i.test(mensaje))return 'Muse'
 if(/\bdot\b/i.test(mensaje))return 'Dot'
 return ''
}

export function resumen(rev='HEAD'){
 const publicaciones=[]
 // Primer padre para no contar dos veces los commits que llegan por una PR.
 const log=git('log','--first-parent','-80','--format=%H%x09%ct%x09%an %s',rev,'--','datos','index.html','*.js','torneos-jugados/indice.json')
 let fecha
 for(const linea of log.trim().split('\n')){
  const [hash,segundos,mensaje]=linea.split('\t')
  const instante=Number(segundos)*1000
  const [dia,hora]=reloj.format(instante).split(' ')
  if(fecha&&fecha!==dia)break
  const archivos=git('diff','--name-only',hash+'^',hash).trim().split('\n')
  const cambios={}
  if(archivos.includes('torneos-jugados/indice.json')){
   const jugados=r=>mapa(JSON.parse(leer(r,'torneos-jugados/indice.json')).torneos,t=>t.id)
   Object.assign(cambios,comparar({jugados:jugados(hash+'^')},{jugados:jugados(hash)}))
  }
  const datos=bloqueDatos(leer(hash,'index.html'))
  if(archivos.some(f=>f==='index.html'||datos.includes('src="'+f+'"')||datos.includes('src="'+f+'?'))){
   Object.assign(cambios,comparar(catalogo(hash+'^',instante),catalogo(hash,instante)))
  }
  if(!Object.keys(cambios).length)continue
  fecha=dia
  publicaciones.push({hora,autor:origen(mensaje),cambios})
 }
 if(!fecha)throw Error('No se encontró una publicación reciente')
 return {fecha,publicaciones}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 writeFileSync('actualizacion.json',JSON.stringify(resumen(process.argv[2]),null,2)+'\n')
}
