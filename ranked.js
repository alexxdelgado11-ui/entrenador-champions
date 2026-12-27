async function verRanked(root,esc,icon,details){
 clearTimeout(root.rankedTimer)
 const session=root.rankedSession=Symbol()
 const remote='https://raw.githubusercontent.com/alexxdelgado11-ui/entrenador-champions/estado-ranked/ranked.json'
 const date=value=>new Date(value).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})
 const link=(url,label)=>/^https:\/\//.test(url)?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`:''
 const load=async url=>{
  const r=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(6000)})
  if(!r.ok)throw Error()
  const data=await r.json()
  if(data.showdown?.rows.length!==100)throw Error()
  return data
 }
 root.innerHTML='<div class="box" role="status">Cargando el Top 100…</div>'
 let data,key='showdown',reverse=false,only=false,backup=false
 try{data=await load(remote).catch(()=>{backup=true;return load('ranked.json')})}
 catch{
  if(session!==root.rankedSession)return
  root.innerHTML='<div class="box">No se pudo cargar el ranking. <button>Reintentar</button></div>'
  root.querySelector('button').onclick=()=>verRanked(root,esc,icon,details)
  return
 }
 if(session!==root.rankedSession)return
 const available=()=>['champions','previous'].filter(k=>data[k]?.rows.length)
 let seasons=available()
 async function refresh(){
  if(session!==root.rankedSession||!root.closest('.on'))return
  const busy=()=>document.hidden||q('details[open]')||q('input:focus')
  try{
   if(busy())return
   const next=await load(remote)
   if(session!==root.rankedSession||!next[key]?.rows.length||busy())return
   if(!backup && next.showdown.updated<data.showdown.updated)return
   if(!backup && JSON.stringify(next)===JSON.stringify(data)){
    q('[data-status]').textContent='Revisión cada hora'
    return
   }
   const term=q('input').value
   data=next
   backup=false
   seasons=available()
   if(!data[key].rows.some(r=>r.team))only=false
   render(term)
  }catch{
   if(session===root.rankedSession)q('[data-status]').textContent='Sin conexión · Últimos datos disponibles'
  }finally{
   if(session===root.rankedSession)root.rankedTimer=setTimeout(refresh,300000)
  }
 }
 const q=s=>root.querySelector(s)
 // En el móvil se ven primero los mejores y se recuerda por dónde se iba al volver atrás
 const corto=matchMedia('(max-width:759px)').matches,va=root.rankedVa??={ver:15,term:''}
 if(corto&&va.key&&data[va.key]?.rows.length)({key,reverse,only}=va)
 function render(term=''){
  const board=data[key],sd=key==='showdown',count=board.rows.filter(r=>r.team).length
  const usage=new Map()
  for(const {team} of board.rows){
   for(const mon of new Set(team?.mons))usage.set(mon,(usage.get(mon)||0)+1)
  }
  const top=[...usage].sort((a,b)=>b[1]-a[1]).slice(0,5)
  const tab=(k,title)=>`<button data-board="${k}" aria-pressed="${key===k}">${title}</button>`
  root.innerHTML=`<div class="box rk-top">
   <h2>Ranked · Top 100</h2>
   ${seasons.length?`<div class="rk-tabs">${tab('showdown','Showdown')}${tab(sd?seasons[0]:key,'Champions')}</div>`:'<strong>Showdown</strong>'}
   <strong>Dobles · ${sd?'VGC M-D · BO1':'Temporada M-'+board.season+(key==='previous'?' · Final':'')}</strong>
   <small>Actualizado el ${date(board.updated)} · <span data-status>${backup?'Copia de respaldo':'Revisión cada hora'}</span></small>
   <div>${sd?'Equipos vistos en la última repetición pública clasificatoria disponible. Pueden haber cambiado.':count?count+' equipos públicos del Top 100.':'Aún no hay equipos públicos en este Top 100.'}${key==='previous'&&seasons[0]==='champions'&&!data.champions.rows.some(r=>r.team)?' <span>La temporada actual todavía no tiene equipos públicos.</span>':''}</div>
   ${!sd&&seasons.length>1?`<div class="rk-tabs">${tab('champions','Actual · M-'+data.champions.season)}${tab('previous','Final M-'+data.previous.season+' · '+data.previous.rows.filter(r=>r.team).length+' equipos')}</div>`:''}
   <small>${link(board.url,sd?'Pokémon Showdown':'バトルデータベース チャンピオンズ')}${!count?' · '+link('https://poch.ms/en/leaderboard','poch.ms'):''}</small>
   ${count?`<small>Más usados en los ${count} equipos públicos</small>
   <div class="row">${top.map(([mon,total])=>`<button data-mon="${esc(mon)}" aria-pressed="false">${esc(mon)} · ${total}</button>`).join('')}</div>`:''}
   <input type="search" aria-label="Buscar en el ranking" placeholder="${count?'Jugador, puesto o Pokémon':'Jugador o puesto'}">
   <div class="row"><button id="rk-order" aria-label="Invertir orden"></button>${count?`<button id="rk-only">Con equipo (${count})</button>`:''}</div>
  </div><div class="rk-list"></div>`
  root.querySelectorAll('[data-board]').forEach(b=>b.onclick=()=>{const abre=key==='showdown';key=b.dataset.board;only=abre&&key==='previous';render()})
  q('input').value=term
  q('input').oninput=list
  root.querySelectorAll('[data-mon]').forEach(b=>b.onclick=()=>{
   q('input').value=b.getAttribute('aria-pressed')==='true'?'':b.dataset.mon
   list()
  })
  q('#rk-order').onclick=()=>{reverse=!reverse;list()}
  if(count)q('#rk-only').onclick=()=>{only=!only;list()}
  list()
 }
 function list(){
  q('#rk-order').textContent=reverse?'100 → 1':'1 → 100'
  q('#rk-only')?.setAttribute('aria-pressed',String(only))
  const term=q('input').value.trim().toLowerCase()
  Object.assign(va,{key,reverse,only,term:q('input').value})
  const selected=[...root.querySelectorAll('[data-mon]')].find(b=>b.dataset.mon.toLowerCase()===term)
  root.querySelectorAll('[data-mon]').forEach(b=>b.setAttribute('aria-pressed',String(b===selected)))
  const todas=data[key].rows.filter(r=>(!only||r.team)&&(selected?r.team?.mons.includes(selected.dataset.mon):/^#?\d+$/.test(term)?r.rank===Number(term.replace('#','')):[r.name,...(r.team?.mons||[])].some(n=>n.toLowerCase().includes(term))))
  if(reverse)todas.reverse()
  const rows=corto?todas.slice(0,va.ver):todas
  q('.rk-list').innerHTML=rows.map(({rank,name,score,team})=>{
   const player=`<div class="rk-player"><b>#${rank}</b><strong data-nt>${esc(name)}</strong><span>${score.toLocaleString('es-ES',{minimumFractionDigits:key==='showdown'?0:3})} ${key==='showdown'?'Elo':'pts'}</span></div>`
   if(!team)return `<div class="rk-line">${player}<small>Sin equipo público</small></div>`
   return `<details class="rk-line" data-rank="${rank}"><summary>${player}<span class="rk-six">${team.mons.map(n=>`<span title="${esc(n)}">${icon(n)||'?'}</span>`).join('')}</span><span class="rk-open">Equipo</span></summary>
    ${link(team.url,team.date?'Ver partida · '+date(team.date):'Informe del equipo')}
    <div class="rk-info"></div></details>`
  }).join('')+(rows.length<todas.length?'<button class="mas" data-mas>Ver más</button>':'')||'<p class="box">No hay coincidencias con estos filtros.</p>'
  const mas=q('[data-mas]');if(mas)mas.onclick=()=>{va.ver+=25;list()}
  root.querySelectorAll('details[data-rank]').forEach(el=>{
   el.ontoggle=()=>{
    const z=el.querySelector('.rk-info')
    if(el.open&&!z.hasChildNodes()){
     const fila=rows.find(r=>r.rank===Number(el.dataset.rank))
     details(fila.team,z,fila.name)
    }
   }
  })
 }
 render(corto?va.term:'')
 root.rankedTimer=setTimeout(refresh,300000)
}
