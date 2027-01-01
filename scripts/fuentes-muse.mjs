// Informe para revisar antes de publicar. No modifica la web ni los archivos de Muse.
const raizMeta='https://raw.githubusercontent.com/alexxdelgado11-ui/entrenador-champions/estado-fuentes/'
const fuentes={
 meta:raizMeta+'indice.json?minuto='+Math.floor(Date.now()/60000),
 ranked:'https://raw.githubusercontent.com/alexxdelgado11-ui/entrenador-champions/estado-ranked/ranked.json',
 convocatorias:'https://play.limitlesstcg.com/tournaments/upcoming?game=VGC&type=all',
 enCurso:'https://play.limitlesstcg.com/tournaments/ongoing?game=VGC',
 resultados:'https://play.limitlesstcg.com/tournaments/completed?game=VGC&show=100',
 circuito:'https://circuit.victoryroad.pro/',
 oficial:'https://championships.pokemon.com/en-us/events?pillar=vg',
 locales:'https://events.pokemon.com/',
 noticias:'https://champions.pokemon.com/es-es/news/',
 actualidad:'https://www.serebii.net/index2.shtml',
 directos:'https://www.twitch.tv/directory/category/pokemon-champions',
 twitch:'https://twitchtracker.com/games/1931693784'
}
const errores=[],canales=new Map(),videos=new Map(),noticias=[],torneos=[]
async function consultar(url,extraer){
 try{
  const r=await fetch(url,{signal:AbortSignal.timeout(20000)})
  if(!r.ok)throw Error('HTTP '+r.status)
  const html=await r.text()
  if(extraer(html)===false)throw Error('Sin coincidencias, revisar la página')
 }catch(e){errores.push({url,error:e.message})}
}
const limpiar=s=>s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"').trim()
function canal(id,fuente){
 if(/^[a-z0-9_]{2,25}$/i.test(id))canales.set(id.toLowerCase(),{enlace:'https://www.twitch.tv/'+id.toLowerCase(),fuente})
}
for(const estado of ['convocatorias','enCurso','resultados']){
 await consultar(fuentes[estado],html=>{
  const antes=torneos.length
  for(const [fila] of html.matchAll(/<tr data-[\s\S]*?<\/tr>/g)){
   const id=fila.match(/href="\/tournament\/([\w-]+)\//)?.[1]
   if(!id)continue
   const d=Object.fromEntries([...fila.matchAll(/data-(\w+)="([^"]*)"/g)].map(([,k,v])=>[k,limpiar(v)]))
   const enlace='https://play.limitlesstcg.com/tournament/'+id+'/'
   torneos.push({estado,nombre:d.name,fecha:d.date,organiza:d.organizer,plataforma:d.platform,
    jugadores:d.players,ganador:d.winner,enlace:enlace+(estado==='resultados'?'standings':'details')})
  }
  return torneos.length>antes||estado==='enCurso'||/no tournaments/i.test(html)
 })
}
const pendientes=torneos.filter(t=>t.estado!=='resultados')
async function fichas(){
 while(pendientes.length){
  const t=pendientes.shift()
  await consultar(t.enlace,h=>{
   for(const [,id] of h.matchAll(/twitch\.tv\/([\w_]+)/gi))canal(id,t.enlace)
   t.revisar=limpiar(h).split('Organized by ')[1]?.slice(0,450)
   return !!t.revisar
  })
 }
}
await Promise.all([fichas(),fichas(),fichas()])
await consultar(fuentes.twitch,h=>{
 const lista=[...h.matchAll(/href="\/([\w_]+)">[^<]+<\/a>\s*<\/td>\s*<td><span class="to-number">/g)]
 for(const [,id] of lista)canal(id,fuentes.twitch)
 return lista.length>0
})
for(const q of ['pokemon champions dobles','pokemon champions vgc','pokemon champions competitivo','pokemon champions duplas','ポケモンチャンピオンズ ダブル']){
 const url='https://www.youtube.com/results?search_query='+encodeURIComponent(q)+'&sp=EgIIAg%253D%253D'
 fuentes[q]=url
 await consultar(url,h=>{
  let encontrados=0
  JSON.parse(h.split('var ytInitialData = ')[1].split(';</script>')[0],(k,v)=>{
   if(k==='videoRenderer'&&v.videoId){
    const c=v.ownerText?.runs?.[0],ruta=c?.navigationEndpoint?.browseEndpoint?.canonicalBaseUrl
    videos.set(v.videoId,{titulo:v.title?.runs?.[0]?.text,canal:c?.text,perfil:ruta&&'https://www.youtube.com'+ruta,
     antiguedad:v.publishedTimeText?.simpleText,enlace:'https://www.youtube.com/watch?v='+v.videoId})
    encontrados++
   }
   return v
  })
  return encontrados>0
 })
}
await consultar(fuentes.noticias,h=>{
 JSON.parse(h.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)[1],(k,v)=>{
  if(v?.id?.startsWith?.('article-')&&v.link)noticias.push({fecha:v.date,titulo:limpiar(v.description),enlace:new URL(v.link,fuentes.noticias).href})
  return v
 })
 return noticias.length>0
})
noticias.reverse()
await consultar(fuentes.actualidad,h=>{
 const dias=h.split('<h2><a href="/news/').slice(1)
 for(const dia of dias)if(/Pok.mon Champions\b/i.test(limpiar(dia)))noticias.push({enlace:'https://www.serebii.net/news/'+dia.split('"')[0]})
 return dias.length>0
})
const circuito=[]
await consultar(fuentes.circuito,h=>{
 for(const [,ruta] of h.matchAll(/href="(\/tournament\/[\w-]+)"/g))circuito.push(new URL(ruta,fuentes.circuito).href)
 return circuito.length>0
})
const meta={}
await consultar(fuentes.meta,h=>{
 const i=JSON.parse(h),p=i.regs[i.reg]
 Object.assign(meta,{reg:i.reg,consulta:i.fecha,avisos:i.alertas||[],incidencias:i.incidencias||[],archivo:p.meta,reciente:p.reciente})
 if(!/^[a-f0-9]{20}$/.test(p.meta)||!p.reciente)throw Error('Meta sin muestra semanal verificada')
})
if(meta.archivo&&/^[a-f0-9]{20}$/.test(meta.archivo)){
 await consultar(raizMeta+meta.archivo+'.json',h=>{
  const d=JSON.parse(h)
  Object.assign(meta,{fecha:d.fecha,fuentes:d.fuentes,semana:d.semana?.n})
  const hoy=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})
  if(!d.fecha||Date.parse(hoy)-Date.parse(d.fecha)>864e5)throw Error('Meta sin muestra nueva. Último torneo '+d.fecha)
 })
}
if(meta.reciente&&/^[a-f0-9]{20}$/.test(meta.reciente))await consultar(raizMeta+meta.reciente+'.json',h=>{
 const d=JSON.parse(h)
 const desde=Date.parse(d.fecha)-6*864e5
 const n=d.equipos.filter(e=>Date.parse(d.tabla[e[1]])>=desde).length
 if(d.fecha!==meta.fecha||!n||meta.semana&&meta.semana!==n)throw Error('Meta · fechas de fichas y lista distintas')
})
// La salida normal se redirige al artefacto. Los avisos deben verse en Actions.
for(const e of errores.filter(e=>e.url.startsWith(raizMeta)))console.error('::warning::'+e.error)
for(const fuente of meta.avisos||[])console.error('::warning::Meta · '+fuente)
const ranked={}
await consultar(fuentes.ranked,html=>{
 const data=JSON.parse(html)
 for(const key of ['showdown','champions','previous']){
  const board=data[key]
  if(!board)continue
  const {updated,season,url,rows}=board
  ranked[key]={updated,season,url,puestos:rows.length,equipos:rows.filter(r=>r.team).length,
   top:rows.map(({rank,name,team})=>({rank,name,pokemon:team?.mons,fuente:team?.url}))}
 }
 if(!['showdown','champions'].every(k=>ranked[k]?.puestos===100))throw Error('Top 100 incompleto')
 if(!(Date.parse(ranked.showdown.updated)>Date.now()-3*3600000))throw Error('Showdown sin actualizar en las últimas 3 horas')
})
console.log(JSON.stringify({consulta:new Date(),fuentes,errores,meta,ranked,torneos,circuito:[...new Set(circuito)],videos:[...videos.values()],twitch:[...canales.values()],noticias},null,2))
if(!torneos.length||!videos.size||!canales.size||!noticias.length)process.exitCode=1
