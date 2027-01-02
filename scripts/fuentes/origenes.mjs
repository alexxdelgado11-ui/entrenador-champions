import {AsyncLocalStorage} from 'node:async_hooks'
// Solo JSON públicos y el índice mensual de Smogon. No seguir redirecciones a terceros.
export function exige(ok,motivo){if(!ok)throw Error(motivo)}
export const dia=t=>new Date(t).toISOString().slice(0,10)
export const clave=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
export const limpia=s=>String(s??'').replace(/[\x00-\x1f<>]/g,' ').trim().slice(0,160)
// Limitar también la colección completa, aunque haya muchas páginas lentas.
const plazo=new AsyncLocalStorage()
export const conPlazo=(fn,ms=180000)=>plazo.run(AbortSignal.timeout(ms),fn)
export async function lee(url,json=true){
 const limite=plazo.getStore(),pagina=AbortSignal.timeout(url.startsWith('https://www.pokedata.ovh/')?45000:25000)
 limite?.throwIfAborted()
 const r=await fetch(url,{headers:{'user-agent':'EntrenadorChampions/1.0 (+https://entrenadorchampions.com/)'},signal:limite?AbortSignal.any([limite,pagina]):pagina,redirect:'error'})
 exige(r.ok,'HTTP '+r.status+' '+url)
 const s=await r.text()
 exige(s.length<24e6,'Tamaño inesperado')
 return json?JSON.parse(s):s
}
export async function conserva(nombre,previo,trabajo,avisos){
 try{
  const x=await trabajo()
  exige(x&&(!previo?.fecha||x.fecha>=previo.fecha),'La fecha ha retrocedido')
  return x
 }catch(e){
  const texto=nombre+' · '+limpia(e.message)+' · '+(previo?'se conserva la versión anterior':'sin publicar')
  avisos.push(texto)
  console.error('::warning::'+texto.replaceAll('%','%25'))
  return previo
 }
}
const pct=n=>typeof n==='number'&&n>=0&&n<=100
const par=(s,n)=>[limpia(s),Math.round(n*100)/100]
export async function clasificado(reg,ahora,pedir=lee){
 const base='https://raw.githubusercontent.com/Gheist23/pokemonbattledata/main/data/meta/'
 const index=await pedir(base+'index.json')
 const [fecha,season,date]=index.seasons.flatMap(t=>t.formats.includes('Doubles')?t.dates.map(d=>[d.split('_').reverse().join('-'),t.season,d]):[]).sort().at(-1)
 exige(/^M\d+$/.test(season)&&/^\d\d_\d\d_\d{4}$/.test(date)&&dia(fecha)===fecha&&fecha<=dia(ahora)&&fecha>=reg.desde.slice(0,10)&&fecha<reg.hasta.slice(0,10),'Fecha fuera de regulación')
 exige(ahora-Date.parse(fecha)<4*864e5,'Más de tres días sin captura')
 const url=base+season+'/'+date+'/Doubles.json',d=await pedir(url)
 exige(d.season===season&&d.format==='Doubles'&&d.date===date,'No corresponde al día o al formato')
 const filas=Object.entries(d.pokemon).sort((a,b)=>a[1].position-b[1].position)
 exige(filas.length>=100&&filas.length<2000&&filas.every(([s,x],i)=>s&&x.position===i+1),'Clasificación incompleta o repetida')
 function top(l,n){
  exige(Array.isArray(l)&&l.length&&l.every(a=>typeof a[0]==='string'&&a[0]&&pct(a[1])),'Distribución inválida')
  return l.slice(0,n).map(([s,p])=>par(s,p))
 }
 return {fecha,season,url,fuente:'Pokémon Champions Battle Data',enlace:'https://championsbattledata.com/',n:null,
  lista:filas.map(([s,x])=>[limpia(s),x.position,top(x.move,4),top(x.held_item,3),top(x.ability,2),top(x.stat_alignment,2)])}
}
export const niveles=[0,1500,1630,1760]
export async function indiceMensual(mes,reg,pedir=lee){
 const base='https://www.smogon.com/stats/'+mes+'/chaos/'
 const html=await pedir(base,false)
 exige(html.includes('.json')&&html.includes('gen9'),'Índice mensual desconocido')
 const formatos={}
 for(const [,nombre,r,bo,corte] of html.matchAll(/href="(gen9championsvgc\d{4}regm([a-z])(bo3)?)-(\d+)\.json"/gi)){
  if(reg!=='M-'+r.toUpperCase()||!niveles.includes(+corte))continue
  const clave=(bo?'Bo3':'Bo1')+'-'+corte
  exige(!formatos[clave]||formatos[clave]===nombre,'Formato mensual ambiguo')
  formatos[clave]=nombre
 }
 console.log(mes,reg,'formatos publicados',Object.keys(formatos))
 return formatos
}
export async function smogon(mes,reg,pedir=lee,formato='Bo1',corte=0,indice){
 const nombre=(indice||await indiceMensual(mes,reg,pedir))[formato+'-'+corte]
 if(!nombre)return null
 const url='https://www.smogon.com/stats/'+mes+'/chaos/'+nombre+'-'+corte+'.json',d=await pedir(url)
 const n=d.info?.['number of battles']
 exige(d.info?.metagame===nombre&&Number.isInteger(n)&&n>=100&&d.info.cutoff!=null&&Number(d.info.cutoff)===corte,'Formato, corte o muestra incorrectos')
 function top(obj,max,den){
  return Object.entries(obj).filter(([k,v])=>k&&v>0).sort((a,b)=>b[1]-a[1]).slice(0,max).map(([s,v])=>{
   exige(pct(100*v/den),'Frecuencias inválidas')
   return par(s,100*v/den)
  })
 }
 const lista=Object.entries(d.data).filter(([,x])=>x.usage>0).sort((a,b)=>b[1].usage-a[1].usage).map(([s,x])=>{
  exige(pct(x.usage*100),'Uso fuera de rango')
  // El filtro solo muestra uso. Las distribuciones de sets ponderadas tienen
  // otros denominadores y no deben recalcularse con el total de habilidades.
  if(corte>0)return par(s,x.usage*100)
  const den=Object.values(x.Abilities).reduce((a,b)=>a+b,0)
  exige(den>0,'Falta la muestra de habilidades')
  return [...par(s,x.usage*100),top(x.Moves,4,den),top(x.Items,3,den),top(x.Abilities,2,den)]
 })
 exige(lista.length>=30&&Math.abs(lista.reduce((a,x)=>a+x[1],0)-600)<30,'Uso incompleto')
 return {fecha:mes,n,lista,url,fuente:'Smogon · Showdown',formato,corte}
}

const paises=new Intl.DisplayNames('es',{type:'region'})
export const pais=s=>/^[A-Z]{2}$/.test(s)?paises.of(s):''
export function presencial(e){
 const url=new URL(e.pokemon_url)
 exige(url.protocol==='https:'&&/^(?:events\.|www\.)?pokemon\.com$/.test(url.hostname)&&url.pathname.length>5,'Enlace oficial desconocido')
 const hora=String(e.when).replace(' ','T')
 exige(/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(hora)&&Number.isFinite(Date.parse(hora))&&dia(hora.slice(0,10))===hora.slice(0,10),'Fecha inválida')
 const codigo=String(e.country_code||e.country||'').toUpperCase()
 exige(e.name&&e.city&&pais(codigo)&&!/tcg|pok.mon go/i.test(e.type||''),'Sede o formato incorrectos')
 // Se conserva la hora de la sede, sin reinterpretarla como hora de Madrid.
 return {nombre:limpia(e.name),ciudad:limpia(e.city),pais:pais(codigo),fecha:hora,formato:limpia(e.type||'VGC'),precio:limpia(e.cost||e.Admission_Masters||e.Admission||''),enlace:url.href}
}
export async function locales(ahora,pedir=lee){
 const inicio=dia(ahora),fin=dia(ahora+60*864e5)
 const base='https://www.pokedata.ovh/events/apiv2/_vg/cups/challenges/_start/'+inicio+'/_end/'+fin
 const eventos=new Map()
 for(let p=1;p<=80;p++){
  const url=base+(p>1?'/_page/'+p:'')
  let texto
  for(let intento=0;intento<2;intento++){
   try{
    texto=await pedir(url,false)
    if(!intento&&!/[\[{]/.test(texto)&&!/<html/i.test(texto))throw Error('Respuesta vacía')
    break
   }catch(e){
    if(intento||!(/HTTP 5\d\d|fetch failed|Respuesta vacía/.test(e.message)||e.name==='TimeoutError'))throw e
    await new Promise(ok=>setTimeout(ok,2500))
   }
  }
  // Algunos servidores anteponen avisos PHP. Solo aceptar un documento JSON íntegro.
  const cuerpo=texto.replace(/^(?:\s*<br\s*\/?>\s*<b>(?:Warning|Deprecated|Notice)<\/b>[^\n]*\n)+/i,'').trim()
  if(!/^[\[{]/.test(cuerpo))throw Error('Pág. '+p+' · sin JSON, '+texto.length+' bytes · '+(texto.match(/<b>(\w+)<\/b>/)?.[1]||'formato desconocido'))
  const r=JSON.parse(cuerpo)
  const l=Array.isArray(r)?r:r.events??r.data??r.results
  exige(Array.isArray(l),'Respuesta de agenda desconocida')
  if(!l.length)break
  const antes=eventos.size
  for(const x of l){
   if(/cancel|annul|deleted|completed/i.test(x.Status||x.status||''))continue
   const t=presencial(x)
   exige(t.fecha.slice(0,10)>=inicio&&t.fecha.slice(0,10)<=fin,'Fecha fuera de consulta')
   eventos.set(t.enlace,t)
  }
  exige(antes<eventos.size,'Paginación repetida')
  if(p>=Number(r.metadata?.total_pages??r.pages??r.total_pages??r.pagination?.total_pages)||r.next===null||r.next_page===null)break
  exige(p<80,'Demasiadas páginas')
  await new Promise(ok=>setTimeout(ok,1100))
 }
 exige(eventos.size>0,'Agenda vacía')
 return {fecha:inicio,lista:[...eventos.values()].sort((a,b)=>a.fecha.localeCompare(b.fecha)),url:base}
}
