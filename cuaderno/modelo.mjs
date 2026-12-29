import {fecha,leer} from './base.mjs'
export const clave=s=>String(s??'').normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]/gu,'')
export const equipo=t=>t.mons.map(x=>x.s).filter(Boolean)
export const unicos=a=>[...new Set(a.filter(Boolean))]
export const elegidos=m=>unicos([...m.lead,...m.back,...(m.mega!=='-'?[m.mega]:[])])
export function urlReplay(text){
 const m=text.trim().match(/^(?:https?:\/\/)?(?:replay\.pokemonshowdown\.com|psim\.us\/r)\/([a-z0-9][a-z0-9-]*-\d+(?:-[a-z0-9]+)?)(?:\.json|\.log|\/)?(?:[?#].*)?$/i)
 if(!m)throw Error('url')
 return 'https://replay.pokemonshowdown.com/'+m[1]
}
// Solo clasificar cuando una jugada o habilidad rival revela el plan.
function estrategia(events){
 const moves=new Set(events.map(clave))
 const types=[['tr','trickroom'],['wind','tailwind'],['rain','raindance','drizzle'],['sun','sunnyday','drought']]
 const known=types.filter(([, ...keys])=>keys.some(k=>moves.has(k)))
 return known.length===1?known[0][0]:''
}
export function showdown(data,url,alias,mine){
 if(typeof data?.log!=='string')throw Error('invalid')
 const rows=data.log.split(/\r?\n/).map(x=>x.split('|'))
 const find=k=>rows.find(r=>r[1]===k)
 const names=['p1','p2'].map(id=>rows.find(r=>r[1]==='player'&&r[2]===id&&r[3])?.[3])
 if(!names.every(Boolean))throw Error('invalid')
 const mon=x=>x?.split(',')[0].trim().replace(/-Mega(?:-[XY])?$/,'')
 const rosters=['p1','p2'].map(id=>unicos(rows.filter(r=>r[1]==='poke'&&r[2]===id).map(r=>mon(r[3]))))
 const scores=rosters.map(list=>list.filter(s=>mine.some(x=>clave(x)===clave(s))).length)
 let i=alias.trim()?names.findIndex(n=>clave(n)===clave(alias)):scores.findIndex((v,j)=>v>=2&&v>scores[1-j])
 if(i<0)throw Error('alias')
 const side='p'+(i+1),slots=new Map(),seen=[],lead=[],rivals=rosters[1-i]
 let mega='',started=false
 for(const [,k,id,d] of rows){
  if(k==='turn')started=true
  if(k==='-mega'&&id.startsWith(side))mega=mon(d)||slots.get(id.slice(0,3))
  if(!['switch','drag','replace'].includes(k)||!d)continue
  const s=mon(d),slot=id.slice(0,3)
  if(!id.startsWith(side)){if(!rivals.includes(s)&&rivals.length<6)rivals.push(s);continue}
  if(k==='replace'){
   for(const a of [lead,seen]){const n=a.indexOf(slots.get(slot));if(n>=0)a[n]=s}
  }
  slots.set(slot,s)
  if(!started&&k==='switch'&&lead.length<2)lead.push(s)
  seen.push(s)
 }
 if(!lead.length&&!find('start'))throw Error('invalid')
 const winner=find('win')?.[2]
 const their='p'+(2-i)
 const type=estrategia(rows.filter(r=>r[2]?.startsWith(their)&&['move','-ability'].includes(r[1])).map(r=>r[3])
  .concat(rows.filter(r=>r[1]==='-weather'&&r[4]?.includes(their)).map(r=>r[2])))
 return {source:'sd',type,id:url,video:url,opponent:names[1-i],roster:rosters[i],rivals,
  date:fecha(Number(find('t:')?.[2]||data.uploadtime)*1000),lead:unicos(lead),
  back:unicos(seen).filter(x=>!lead.includes(x)),mega:mega||(winner||find('tie')?'-':''),
  result:find('tie')?'E':winner?clave(winner)===clave(names[i])?'G':'P':''}
}

// Solo lectura del historial de Partidas. Mantiene sus correcciones y el daño observado.
export function ficha(f,s,modelo,P){
 const p=modelo.aplica(f,{P}),a=f.ap
 const lead=p?modelo.salida(p,0).map(i=>p.yo[i].s):s?.le||a?.mine?.slice(0,2)||[]
 const seen=p?modelo.salen(p,0).map(i=>p.yo[i].s):a?.mine||s?.sy||[]
 const type=estrategia((p?.ev||[]).filter(e=>e.w>=10&&!e.f).map(e=>e.q==='m'?e.k:e.q==='a'?e.a:''))
 const mega=p?.ev.find(e=>e.q==='g'&&e.w<6)
 const damage=p?.ev.filter(e=>e.q==='m'&&e.d?.length).flatMap(e=>e.d.map(([w,x,y,d])=>
  [e.t,modelo.reg(p,e.w)?.s||'?',modelo.reg(p,w)?.s||'?',x,y,!!d,e.k]))||[]
 return {type,id:'hist:'+f.id,source:f.ori==='lector'?'obs':f.ori==='video'?'video':'history',
  date:fecha(f.ts),team:f.equipo,opponent:'',roster:p?p.yo.map(x=>x?.s).filter(Boolean):a?.eq||[],
  rivals:p?p.riv.map(x=>x?.s).filter(Boolean):a?.riv||[],lead,back:seen.filter(x=>!lead.includes(x)),
  mega:mega?p.yo[mega.w]?.s||'':'',result:modelo.resultado(f,p).v,damage,
  notes:unicos([f.nota,a?.txt]).join('\n')}
}
export async function historial(uid){
 const suffix=uid?'-'+uid:'',name='entrenador-champions'+suffix
 const fallback=JSON.parse(localStorage.getItem('ec-almacen'+suffix)||'{}')
 const records=new Map(Object.values(fallback.partidas||{}).map(f=>[f.id,[f,fallback.resumenes?.[f.id]]]))
 const r=indexedDB.open(name)
 let missing=false
 r.onupgradeneeded=()=>{missing=true;r.transaction.abort()}
 let db
 try{db=await leer(r)}catch(e){if(!missing)throw e}
 if(db)try{
  const tx=db.transaction(['partidas','resumenes'],'readonly')
  const [list,sums]=await Promise.all(['partidas','resumenes'].map(k=>leer(tx.objectStore(k).getAll())))
  list.forEach((f,i)=>records.set(f.id,[f,sums[i]?.id===f.id?sums[i]:undefined]))
 }finally{db.close()}
 return [...records.values()]
}
export function balance(games){
 const n=games.filter(g=>g.result).length,w=games.filter(g=>g.result==='G').length
 return {uses:games.length,n,w,loss:games.filter(g=>g.result==='P').length,p:n?w/n:null}
}
function agrupar(games,key){
 const groups=new Map()
 for(const g of games){
  const k=key(g)
  if(!k)continue
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(g)
 }
 return [...groups].map(([key,list])=>({key,list,...balance(list)}))
}
export function parejas(games){
 return agrupar(games,g=>g.lead.length===2?JSON.stringify([...g.lead].sort()):'')
 .sort((a,b)=>(b.p??-1)-(a.p??-1)||b.n-a.n)
}
export function cruces(games){
 return agrupar(games,g=>clave(g.type)).map(g=>({...g,label:g.list[0].type,best:parejas(g.list).find(x=>x.n)}))
}
export function validar(x){
 const texto=s=>typeof s==='string',lista=a=>Array.isArray(a)&&a.every(texto)
 const fila=g=>g&&texto(g.id)&&g.id&&lista(g.lead)&&['type','notes','turn','watch','opponent','mega','date','video','mode'].every(k=>g[k]==null||texto(g[k]))
 const juego=g=>fila(g)&&texto(g.date)&&lista(g.back)&&lista(g.rivals)&&['sd','ec','obs','video','manual','history'].includes(g.source)&&['','G','P','E'].includes(g.result)&&(!g.damage||Array.isArray(g.damage)&&g.damage.every(Array.isArray))
 const tabla=(a,test)=>Array.isArray(a)&&a.every(test)&&new Set(a.map(e=>e.id)).size===a.length
 if(x?.format!=='ec-book-1'||!texto(x.team?.name)||!texto(x.team.id)||!Array.isArray(x.team.mons)||x.team.mons.length>6||
 !x.team.mons.every(m=>texto(m?.s)&&(!m.m||lista(m.m))&&(!m.p||Array.isArray(m.p)&&m.p.every(Number.isFinite)))||
 !tabla(x.games,juego)||!tabla(x.plans,g=>fila(g)&&texto(g.type)))throw Error('invalid')
 return x
}
