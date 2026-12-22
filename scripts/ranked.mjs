import fs from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'

const file='ranked.json'
const old=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{}
const format='gen9championsvgc2026regmd'
const replay='https://replay.pokemonshowdown.com/'
const id=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const now=new Date().toISOString()
async function read(url,json=true){
 const r=await fetch(url,{signal:AbortSignal.timeout(15000)})
 if(!r.ok)throw Error(r.status+' '+url)
 return json?r.json():r.text()
}
function check(rows){
 if(rows.length!==100||rows.some((r,i)=>r.rank!==i+1||!r.name||!(r.score>0)||i&&r.score>rows[i-1].score))throw Error('Top 100 incompleto o desordenado')
 return rows
}
// Solo hechos de esta partida. Los datos no revelados se completan en la interfaz.
function revealed(lines,side,mons){
 const sets=mons.map(()=>({moves:[]}))
 const find=name=>sets[mons.findIndex(n=>id(n)===id(name))]
 const sheet=lines.find(l=>l.startsWith('|showteam|'+side+'|'))
 if(sheet){
  for(const entry of sheet.slice(13).split(']')){
   const [name,species,item,ability,moves,nature,evs]=entry.split('|')
   const set=find(species||name)
   if(!set||!moves)continue
   const points=evs?.split(',').map(Number)
   if(points?.length===6&&points.every(v=>Number.isInteger(v)&&v>=0&&v<=32)&&points.reduce((a,b)=>a+b,0)<=66)set.points=points
   Object.assign(set,{item,ability,nature,moves:moves.split(',')})
  }
 }
 const field=new Map(),changed=new Set()
 for(const line of lines){
  const [,event,actor='',value='',extra='',...tags]=line.split('|')
  if(event==='-fieldstart'&&value.startsWith('[from] ability: ')){
   const source=field.get(extra.replace('[of] ',''))
   if(source)source.ability||=value.slice(16)
  }
  if(!actor.startsWith(side))continue
  if(event==='switch'||event==='drag'){
   const set=find(value.split(',')[0])
   field.set(actor,set)
   continue
  }
  const set=field.get(actor)
  if(!set)continue
  if(event==='replace'){field.delete(actor);continue}
  if(event==='-transform'){field.delete(actor);continue}
  if(event==='move'&&!tags.some(t=>t.startsWith('[from]'))&&value!=='Struggle'&&set.moves.length<4&&!set.moves.some(m=>id(m)===id(value)))set.moves.push(value)
  if(event==='-mega')set.item||=extra
  if(event==='-ability'&&!line.includes('[from]'))set.ability||=value
  if(event==='-item')changed.add(set)
  if(changed.has(set))continue
  if(event==='-enditem')set.item||=value
  if(['-damage','-heal'].includes(event)&&extra.startsWith('[from] item: ')&&!tags.some(t=>t.startsWith('[of]')))set.item||=extra.slice(13)
 }
 return sets
}
async function showdown(){
 const url='https://pokemonshowdown.com/ladder/'+format
 const data=await read(url+'.json')
 if(data.formatid!==format)throw Error('Formato inesperado')
 const rows=check(data.toplist.slice(0,100).map((r,i)=>({name:r.username,rank:i+1,score:Math.round(r.elo)})))
 if(new Set(rows.map(r=>id(r.name))).size!==100)throw Error('Usuarios duplicados')
 const cache=new Map()
 let errors=0
 for(const row of rows){
  const user=id(row.name)
  const previous=old.showdown?.url===url&&old.showdown.rows.find(r=>id(r.name)===user)?.team
  try{
   if(errors>=6)throw Error('Servicio de repeticiones interrumpido')
   await wait(550)
   const results=await read(replay+'search.json?user='+user+'&format='+format)
   for(const game of results.filter(g=>g.private===0&&!g.password&&g.id.startsWith(format+'-')&&/^[a-z0-9-]+$/.test(g.id)).slice(0,4)){
    const link=replay+game.id
    if(previous?.sets&&previous.url===link){row.team=previous;break}
    if(!cache.has(link)){
     await wait(350)
     const {log}=await read(link+'.json')
     cache.set(link,log.split('\n'))
    }
    const lines=cache.get(link)
    if(!lines.includes('|rated|'))continue
    const side=lines.find(l=>l.startsWith('|player|')&&id(l.split('|')[3])===user)?.split('|')[2]
    if(!side)continue
    const mons=lines.filter(l=>l.startsWith('|poke|'+side+'|')).map(l=>l.split('|')[3].split(',')[0])
    if(mons.length===6){row.team={mons,sets:revealed(lines,side,mons),url:link,date:new Date(game.uploadtime*1000).toISOString()};break}
   }
   errors=0
  }catch(e){
   if(errors++<6)console.warn(user,e.message)
   if(previous)row.team=previous
  }
  if(row.rank%20===0)console.log(row.rank,rows.filter(r=>r.team).length)
 }
 return {url,updated:now,rows}
}
const source='https://champs.pokedb.tokyo/trainer/list'
async function champions(season){
 const md=await read(source+'.md?'+(season?'season='+season+'&':'')+'rule=1',false)
 const number=Number(md.match(/シーズンM-(\d+)（ダブルバトル）/)?.[1])
 if(!number||season&&season!==number)throw Error('Temporada incorrecta')
 const updated=new Date(md.match(/更新日時: ([\d-]+ [\d:]+)/)[1].replace(' ','T')+':00+09:00').toISOString()
 const url=source+'?season='+number+'&rule=1'
 const rows=md.split('\n').filter(l=>/^\| \d+ \|/.test(l)).map(l=>{
  const [rank,name,score,team,article]=l.slice(2).split(' | ').map(x=>x.trim())
  return {rank:+rank,name,score:+score,team,article}
 })
 return {url,season:number,updated,rows:check(rows)}
}
async function translations(){
 const html=await read('https://poch.ms/en/leaderboard',false)
 const payload=[...html.matchAll(/self.__next_f.push\((\[1,.*?\])\)<\/script>/gs)].map(m=>JSON.parse(m[1])[1]).join('')
 const start=payload.indexOf('"ladderSeasons":[')
 if(start<0)throw Error('Sin traducciones')
 const list=payload.slice(start+16)
 // El listado de temporadas está incrustado como una matriz JSON.
 let depth=0,quoted=false
 for(let i=0;i<list.length;i++){
  if(quoted&&list[i]==='\\'){i++;continue}
  if(list[i]==='"')quoted=!quoted
  if(quoted)continue
  if(list[i]==='[')depth++
  if(list[i]===']'&&!--depth)return JSON.parse(list.slice(0,i+1))
 }
 throw Error('Lista incompleta')
}
function teams(board,dict){
 const entries=dict.find(d=>d.season==='M-'+board.season)?.double||[]
 for(const row of board.rows){
  const parts=row.team.split('、')
  const url=row.article.match(/\((https:\/\/[^)\s]+)\)/)?.[1]||board.url
  delete row.article
  delete row.team
  if(parts.length!==6)continue
  const en=entries.find(e=>e.rank===row.rank&&e.rating===Math.round(row.score)&&e.mons.length===6)
  const prev=[old.champions,old.previous].find(b=>b?.season===board.season)?.rows.find(r=>r.name===row.name&&r.score===row.score)
  if(!en&&prev?.team?.translated&&prev.team.raw===parts.join('、')){row.team={...prev.team,url};continue}
  row.team={mons:parts.map((p,i)=>en?.mons[i].name||p.split('@')[0]),items:parts.map((p,i)=>en?.mons[i].item||p.split('@')[1]||''),url,raw:parts.join('、'),translated:!!en}
 }
 return board
}
async function update(){
 const result={...old}
 try{
  const current=await champions()
  const dict=await translations().catch(e=>{console.warn(e.message);return []})
  if(old.champions && (current.season<old.champions.season || current.season===old.champions.season && current.updated<old.champions.updated))throw Error('Clasificación antigua')
  result.champions=teams(current,dict)
  if(old.champions?.season===current.season-1)result.previous=old.champions
  result.previous=teams(await champions(current.season-1),dict)
 }catch(e){console.error(e.message);process.exitCode=1}
 try{result.showdown=await showdown()}catch(e){console.error(e.message);process.exitCode=1}
 if(!result.champions||!result.showdown)throw Error('Falta una clasificación')
 for(const [key,b] of Object.entries(result))console.log(key,b.updated,b.rows.filter(r=>r.team).length)
 fs.writeFileSync(file,JSON.stringify(result)+'\n')
 if(process.exitCode&&process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,'parcial=true\n')
}
await update()
