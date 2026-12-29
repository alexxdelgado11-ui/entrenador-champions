import {abrir,guardar,fecha,leer,usuario} from './base.mjs'
import {clave,equipo,unicos,elegidos,urlReplay,showdown,historial,ficha,parejas,cruces,balance,validar} from './modelo.mjs'
import {idiomas,textos} from './idiomas.mjs'
import {hoja} from './hoja.mjs'

const $=s=>document.querySelector(s), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const option=(value,label,current)=>`<option value="${esc(value)}" ${value===current?'selected':''}>${esc(label)}</option>`
const requested=new URLSearchParams(location.search).get('lang')||JSON.parse(localStorage.getItem('ec-lang')||'null')
const lang=idiomas.includes(requested)?requested:'es',t=textos(lang)
const view=$('#view'),dialog=$('dialog'),form=$('form'),status=$('#status')
const tabs=['games','plans','stats','sheet']
const themes=['rain','sun','tr','wind'],typeName=k=>themes.includes(k)?t[k]:k||''
const typeKey=x=>themes.find(k=>clave(t[k])===clave(x))||x
const source=g=>g.source==='sd'?'Showdown':t[g.source]+(g.mode==='ia'?' · CPU':'')
const link=s=>/^https?:\/\/[^\s]+$/i.test(s||'')?`<a href="${esc(s)}" target="_blank" rel="noopener noreferrer">${t.video} ↗</a>`:''
const id=()=>crypto.randomUUID()
const button=(k,label=t[k],cls='')=>`<button type="button" class="${cls}" data-action="${k}">${label}</button>`
document.documentElement.lang=lang
document.documentElement.dataset.mode=JSON.parse(localStorage.getItem('ec-modo')||'null')||'dark'
document.title=$('#title').textContent=t.title
$('#home').href=(lang==='es'?'../':'../'+lang.toLowerCase()+'/')+'#calendario'
$('#lang').innerHTML=idiomas.map(l=>option(l,l.toUpperCase(),lang)).join('')
$('#lang').onchange=e=>location.search='?lang='+e.target.value
let lastCounts
let uid,db,D,N,P={},book,books=[],teams=[],tab='games',report='',busy=false
const name=s=>N?.P?.[s]||P[s]?.e||s
const names=a=>a.map(name).join(' + ')||'—'
const all=key=>leer(db.transaction(key).objectStore(key).getAll())
function aviso(msg){status.textContent=msg}
async function run(fn){
 if(busy)return
 busy=true
 try{
  if(usuario()!==uid){location.reload();return}
  await fn()
 }catch(e){console.warn(e);(dialog.open?$('#error'):status).textContent=t[e.message]||t.storage}
 finally{busy=false}
}
async function save(next){
 if(usuario()!==uid)throw Error('storage')
 await guardar(db,'libros',next)
 book={...next,rev:(next.rev||0)+1}
 books=books.filter(b=>b.id!==book.id).concat(book)
 localStorage.setItem('ec-libro:'+uid,book.id)
}
function select(key){
 const team=teams.find(a=>a.id===key)
 const saved=books.find(b=>b.id===key)
 book=team?{games:[],plans:[],...saved,id:key,team}:saved
 if(book)localStorage.setItem('ec-libro:'+uid,book.id)
 report=''
 paint()
}
function paint(){
 const choices=[...teams.map(a=>[a.id,a.name]),...books.filter(b=>!teams.some(a=>a.id===b.id)).map(b=>[b.id,b.team.name+' · '+t.copy])]
 $('#book').innerHTML=book?`<label>${t.team}<select id="team">${choices.map(([v,l])=>option(v,l,book.id)).join('')}</select></label>
 <div class="roster">${equipo(book.team).map(s=>'<span>'+esc(name(s))+'</span>').join('')}</div>`:''
 if(book)$('#team').onchange=e=>select(e.target.value)
 $('nav').innerHTML=book?tabs.map(k=>`<button data-action="${k}" aria-pressed="${tab===k}">${t[k]}</button>`).join(''):''
 $('footer').innerHTML=`<div class="row">${book?button('backup'):''}<button data-action="restore">${t.restore}</button>
 <input id="file" type="file" accept=".json,application/json" hidden></div><p>${t.saved}</p>`
 $('#file').onchange=e=>run(async()=>{
  const file=e.target.files[0]
  if(!file)return
  let data
  try{data=validar(JSON.parse(await file.text()))}catch{throw Error('invalid')}
  await save({id:id(),team:data.team,games:data.games,plans:data.plans})
  tab='games';report='';paint()
 })
 aviso('')
 if(!book){view.innerHTML=`<p>${t.addteam}</p><a href="${$('#home').href.split('#')[0]}#equipo">${t.team} ↗</a>`;return}
 if(tab==='sheet'){
  view.innerHTML=hoja(book.team,{P,D,N,t,esc,name})
  $('#print').onclick=()=>window.print()
 }else if(tab==='stats')statistics()
 else if(tab==='import')imports()
 else{
  const games=tab==='games'
  view.innerHTML=`<div class="row">${button(games?'new':'plan','＋ '+(games?t.new:t.plan),'go')}${games?button('import'):''}
   <input type="search" aria-label="${t.filter}" placeholder="${t.filter}" id="filter"></div>
   ${games?report:''}<div id="list"></div>`
  $('#filter').oninput=list
  list()
 }
}
function list(){
 const q=clave($('#filter').value),plan=tab==='plans'
 const rows=book[tab].map((g,i)=>({g,i})).filter(({g})=>clave([g.opponent,g.notes,g.date,typeName(g.type),names(g.lead),names(g.rivals||[]),g.turn,g.watch,plan?'':source(g)].join(' ')).includes(q))
 if(!plan)rows.sort((a,b)=>b.g.date.localeCompare(a.g.date))
 $('#list').innerHTML=rows.map(({g,i})=>{
  const pending=!plan&&(!g.date||!g.rivals.length||!g.result||!g.mega||g.lead.length<2||elegidos(g).length<4||!g.type)
  return `<article class="card" data-index="${i}"><div class="row">
   <h3>${esc(plan?typeName(g.type):g.opponent||names(g.rivals.slice(0,2)))}</h3>
   ${plan?'':`<b class="badge ${g.result}">${t[g.result]||t.pending}</b>`}</div>
   ${plan?'':`<small>${esc(g.date)} · ${source(g)} · ${esc(typeName(g.type))} ${pending?' · '+t.pending:''}</small>
   <p>${esc(g.rivals.map(name).join(' · '))}</p>`}
   <div class="highlight"><b>${t.lead}</b>　${esc(names(g.lead))}</div>
   ${plan?`<b>${t.turn}</b><p>${esc(g.turn)}</p><b>${t.watch}</b><p>${esc(g.watch)}</p>`:
    `<p>${g.unplaced?t.chosen:t.back} · ${esc(names(g.back))}</p><p>${t.mega} · ${esc(g.mega==='-'?t.none:name(g.mega)||t.pending)}</p>
    <p>${esc(g.notes)}</p>${link(g.video)}
    ${g.damage?.length?`<details><summary>${t.damage} (${g.damage.length})</summary>${g.damage.map(([n,x,y,a,b,d,k])=>'<p>'+esc('#'+n+' '+name(x)+' → '+name(y)+' · '+(N?.M?.[k]?.[0]||D.moves[k]?.e||k||'')+' '+a+' → '+b+'%'+(d?' ?':''))+'</p>').join('')}</details>`:''}`}
   <div class="row">${button('edit')}${button('remove',t.remove,'danger')}</div></article>`
 }).join('')||'<p class="empty">'+t.empty+'</p>'
}
function edit(index){
 const plan=tab==='plans',g=book[tab][index]||{id:id(),lead:[],back:[],date:fecha(Date.now()),source:'manual',rivals:[]}
 const members=unicos([...equipo(book.team),...g.lead,...(g.back||[]),g.mega==='-'?'':g.mega])
 const input=(key,value=g[key],extra='')=>`<label>${t[key]}<input name="${key}" value="${esc(value)}" ${extra}></label>`
 const area=k=>`<label>${t[k]}<textarea name="${k}" rows="3">${esc(g[k])}</textarea></label>`
 const pick=(key,values,val)=>`<select name="${key}" aria-label="${t[key]}">${option('',t.pending,val)}${values.map(v=>option(v,key==='result'?t[v]:v==='-'?t.none:name(v),val)).join('')}</select>`
 const pair=k=>`<fieldset><legend>${k==='back'&&g.unplaced?t.chosen:t[k]}</legend><div class="split">${Array.from({length:Math.max(2,g[k].length)},(_,i)=>pick(k,members,g[k][i])).join('')}</div></fieldset>`
 const types=unicos([...themes,...book.games.map(a=>a.type),...book.plans.map(a=>a.type)])
 form.innerHTML=`<h2>${index>=0?t.edit:plan?t.plan:t.new}</h2>
  ${plan?'':`<div class="split">${input('date',g.date,'type="date"')}${input('opponent')}</div>
  ${input('rivals',g.rivals.map(name).join(', '))}`}
  ${input('type',typeName(g.type),'list="types" '+(plan?'required':''))}<datalist id="types">${types.map(x=>option(typeName(x),typeName(x))).join('')}</datalist>
  ${pair('lead')}${plan?area('turn')+area('watch'):pair('back')+`
  <div class="split"><label>${t.mega}${pick('mega',['-',...members],g.mega)}</label>
  <label>${t.result}${pick('result',['G','P','E'],g.result)}</label></div>${area('notes')}${input('video',g.video,'type="url" placeholder="https://"')}`}
  <p role="alert" id="error"></p><div class="row actions"><button class="go">${t.save}</button>${button('cancel')}</div>`
 form.onsubmit=e=>{
  e.preventDefault()
  run(async()=>{
   const data=new FormData(form),v=k=>data.get(k)?.trim()||'',pair=k=>data.getAll(k).filter(Boolean)
   const lead=pair('lead'),back=pair('back'),selected=[...lead,...back]
   if(unicos(selected).length!==selected.length||plan&&!v('type')||v('video')&&!link(v('video'))||
     v('mega')&&v('mega')!=='-'&&selected.length>=4&&!selected.includes(v('mega')))throw Error('invalid')
   const row={...g,lead,type:typeKey(v('type')),unplaced:g.unplaced&&!lead.length}
   if(plan)Object.assign(row,{turn:v('turn'),watch:v('watch')})
   else Object.assign(row,{date:v('date'),opponent:v('opponent'),rivals:unicos(v('rivals').split(/[,，、]/).map(s=>canonical(s.trim()))),back,mega:v('mega'),result:v('result'),video:v('video'),notes:v('notes')})
   const list=book[tab].filter(x=>x.id!==row.id)
   await save({...book,[tab]:[row,...list]})
   report='';dialog.close();paint()
  })
 }
 dialog.showModal();dialog.scrollTop=0
}
const species=new Map()
const canonical=s=>species.get(clave(s))||s
function normalize(g){
 for(const k of ['lead','back','roster','rivals'])g[k]=unicos(g[k].map(canonical))
 if(g.mega)g.mega=canonical(g.mega)
 if(!g.lead.length&&g.back.length)g.unplaced=true
 return g
}
function imports(){
 lastCounts=null
 view.innerHTML=`<article class="card"><h2>${t.import}</h2><p>${t.info}</p>
 <div class="row">${button('own',t.own,'go')}${button('obs')}</div><details><summary>${t.reader}</summary><p>${t.readerHint}</p>
 <a href="http://127.0.0.1:8771/#traer?desde=${Number(JSON.parse(localStorage.getItem('ec-partidas-pc')||'0'))||0}" target="_blank" rel="noopener noreferrer">${t.reader} ↗</a></details>
 <div id="confirm"></div></article>
 <article class="card"><h2>Showdown</h2><label>${t.links}<textarea rows="4" id="links" placeholder="https://replay.pokemonshowdown.com/…" spellcheck="false"></textarea></label>
 <label>${t.alias}<input id="alias" autocomplete="off"></label>${button('sd',t.import,'go')}</article>
 <div class="row">${button('games','‹ '+t.games)}</div>`
}
async function ingest(mode,extra=[]){
 const mine=equipo(book.team),known=new Set(book.games.map(g=>g.id)),added=[],errors=[],other=[]
 let repeat=0,previous=0
 if(mode==='confirm'&&lastCounts){previous=lastCounts.added;repeat=lastCounts.repeat;errors.push(...lastCounts.errors)}
 const accept=g=>{
  if(known.has(g.id)){repeat++;return}
  known.add(g.id);added.push(g)
 }
 const fail=(label,e)=>errors.push(label+' · '+(t[e.message]||t.invalid))
 aviso(t.wait)
 if(mode==='sd'){
  const alias=$('#alias').value
  const queue=$('#links').value.split(/[\s,;]+/).filter(Boolean)
  if(!queue.length)throw Error('url')
  async function next(){
   while(queue.length){
    const text=queue.shift()
    try{
     const url=urlReplay(text)
     if(known.has(url)){repeat++;continue}
     const r=await fetch(url+'.json',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(14000)}).catch(()=>{throw Error('network')})
     if(!r.ok){errors.push(text+' · '+t.network+' ('+r.status+')');continue}
     const game=normalize(showdown(await r.json(),url,alias,mine))
     if(game.roster.length>=4&&mine.length>=4&&game.roster.some(s=>!mine.includes(s)))throw Error('mismatch')
     accept(game)
    }catch(e){fail(text,e)}
   }
  }
  await Promise.all([next(),next(),next()])
 }else if(mode==='confirm'){
  for(const g of extra)accept(g)
 }else{
  const candidates=mode==='own'?await all('finales'):[]
  try{
   for(const [f,s] of await historial(uid)){
    if(mode==='obs'&&f.ori!=='lector')continue
    try{candidates.push(ficha(f,s,CoachModelo,P))}catch(e){fail(f.id,e)}
   }
  }catch(e){fail(t.history,e)}
  for(const row of candidates){
   try{
    const g=normalize(row),names=g.roster.length?g.roster:elegidos(g)
    if(known.has(g.id)){repeat++;continue}
    if(g.team?g.team===book.team.id:names.length>=4&&names.every(s=>mine.includes(s)))accept(g)
    else other.push(g)
   }catch(e){fail(row.id,e)}
  }
 }
 if(added.length)await save({...book,games:[...added,...book.games]})
 lastCounts={added:added.length,repeat,errors}
 report=`<div class="report" role="status">${t.added} · ${previous+added.length}　${t.repeat} · ${repeat}　${t.failed} · ${errors.length}${errors.map(e=>'<p>'+esc(e)+'</p>').join('')}</div>`
 aviso('')
 if(other.length||mode==='sd'&&errors.length){
  $('#confirm').innerHTML=report+(other.length?`<h3>${t.other}</h3>
   ${other.map((g,i)=>`<label class="check"><input type="checkbox" value="${i}"><span>${source(g)} · ${esc(g.date)} · ${esc(g.opponent)}<br>${esc(names(g.roster.length?g.roster:elegidos(g)))}</span></label>`).join('')}
   <button id="include">${t.import} → ${esc(book.team.name)}</button>`:'')+button('games',t.games)
  if(other.length)$('#include').onclick=()=>run(()=>ingest('confirm',[...document.querySelectorAll('#confirm :checked')].map(e=>other[e.value])))
  $('#confirm').scrollIntoView({block:'center'})
 }else{tab='games';paint()}
}
function statistics(){
 const games=book.games,all=balance(games),pairs=parejas(games),ranked=pairs.filter(p=>p.n)
 const percent=b=>b.n?Math.round(b.p*100)+'%':'—'
 const score=b=>`<span class="score">${percent(b)} <small>${b.w}/${b.n}${b.n&&b.n<5?' *':''}</small></span>`
 const line=(label,b)=>`<div class="metric"><span>${label} · ${b.uses}</span>${score(b)}</div>`
 const duo=g=>esc(names(JSON.parse(g.key)))
 const title=(p,i)=>!p.n?'':!i?t.best:ranked.length>1&&i===ranked.length-1&&p.p<ranked[0].p?t.worst:''
 view.innerHTML=`<div class="report"><h2>${t.wins} · ${score(all)}</h2>
 <p>${t.games} · ${all.uses}　${t.P} · ${all.loss}　${t.E} · ${all.n-all.w-all.loss}</p>
 <p>* ${t.sample}</p><small>${t.missing}</small></div>
 <h2>${t.pairs}</h2><div class="grid">${pairs.map((p,i)=>`<article class="card"><small>${title(p,i)}</small><h3>${duo(p)}</h3>${line(t.uses,p)}</article>`).join('')||t.empty}</div>
 <h2>${t.matchups}</h2><div class="grid">${cruces(games).map(g=>`<article class="card"><h3>${esc(typeName(g.label))}</h3>
 ${line(t.games,g)}<p>${t.G} · ${g.w}　${t.P} · ${g.loss}　${t.E} · ${g.n-g.w-g.loss}</p>
 ${g.best?line(t.best+' · '+duo(g.best),g.best):''}</article>`).join('')||t.empty}</div>
 <p>${t.type} · ${t.pending} · ${games.filter(g=>!g.type).length}</p>
 <h2>${t.team}</h2><div class="grid">${equipo(book.team).map(s=>`<article class="card">
 <h3>${esc(name(s))}</h3>${line(t.chosen,balance(games.filter(g=>elegidos(g).includes(s))))}
 ${line(t.first,balance(games.filter(g=>g.lead.includes(s))))}${line(t.mega,balance(games.filter(g=>g.mega===s)))}</article>`).join('')}</div>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]')
 if(!b)return
 const k=b.dataset.action,i=Number(b.closest('[data-index]')?.dataset.index)
 run(async()=>{
  if(tabs.includes(k)||k==='import'){tab=k;paint()}
  if(k==='new'||k==='plan'||k==='edit')edit(i)
  if(k==='cancel')dialog.close()
  if(k==='remove'&&confirm(t.confirm)){
   await save({...book,[tab]:book[tab].filter((_,j)=>j!==i)})
   report='';paint()
  }
  if(['sd','obs','own'].includes(k))await ingest(k)
  if(k==='restore')$('#file').click()
  if(k==='backup'){
   const {team,games,plans}=book
   const blob=new Blob([JSON.stringify({format:'ec-book-1',team,games,plans})],{type:'application/json'})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob);a.download='Champions-'+team.name+'.json';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }
 })
})
async function start(){
 uid=usuario()
 const saved=uid?JSON.parse(localStorage.getItem('ec-cuenta-v1-'+uid)||'{}').datos?.teams:JSON.parse(localStorage.getItem('ec-teams')||'[]')
 teams=(saved||[]).filter(team=>team.mons?.some(m=>m.s))
 db=await abrir(uid)
 books=await all('libros')
 const url='../juego/nombres-'+lang+'.json'
 const [data,translated]=await Promise.all([fetch('../juego/datos.json').then(r=>r.json()).catch(()=>({mons:[],items:{},moves:{},abil:{}})),
  lang==='es'?null:fetch(url).then(r=>r.json()).catch(()=>null)])
 D=data;N=translated;P=Object.fromEntries(D.mons.map(x=>[x.n,x]))
 for(const m of D.mons){
  for(const n of [m.n,m.e,N?.P?.[m.n]])if(n)species.set(clave(n),m.n)
 }
 const keys=[...teams,...books].map(e=>e.id)
 select([localStorage.getItem('ec-libro:'+uid),JSON.parse(localStorage.getItem(uid?'ec-editor-'+uid+'-team':'ec-team')||'null')].find(k=>keys.includes(k))||keys[0])
 if('serviceWorker' in navigator)try{
  await navigator.serviceWorker.register('./sw.js')
  await navigator.serviceWorker.ready
  if(N)await (await caches.open('ec-cuaderno-v1')).put(url,Response.json(N))
  $('#offline').textContent='✓ '+t.offline
 }catch{}
}
addEventListener('storage',e=>{if(e.key==='ec-sesion-editor'&&usuario()!==uid)location.reload()})
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
start().catch(e=>{console.warn(e);aviso(t.storage)})
