async function verRanked(root,esc,icon,details){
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
 let data,key='showdown',reverse=true,only=false
 try{data=await load(remote).catch(()=>load('ranked.json'))}
 catch{
  root.innerHTML='<div class="box">No se pudo cargar el ranking. <button>Reintentar</button></div>'
  root.querySelector('button').onclick=()=>verRanked(root,esc,icon,details)
  return
 }
 const seasons=['champions','previous'].filter(k=>data[k]?.rows.some(r=>r.team))
 const q=s=>root.querySelector(s)
 function render(){
  const board=data[key],sd=key==='showdown',count=board.rows.filter(r=>r.team).length
  const tab=(k,title)=>`<button data-board="${k}" aria-pressed="${key===k}">${title}</button>`
  root.innerHTML=`<div class="box rk-top">
   <h2>Ranked · Top 100</h2>
   ${seasons.length?`<div class="rk-tabs">${tab('showdown','Showdown')}${tab(sd?seasons[0]:key,'Champions')}</div>`:'<strong>Showdown</strong>'}
   <strong>Dobles · ${sd?'VGC M-D · BO1':'Temporada M-'+board.season+(key==='previous'?' · Final':'')}</strong>
   <small>Actualizado el ${date(board.updated)} · Revisión diaria</small>
   <div>${sd?'Equipos vistos en la última repetición pública clasificatoria disponible. Pueden haber cambiado.':count+' equipos verificados del Top 100. Solo se muestran los puestos con equipo publicado.'}</div>
   ${!sd&&seasons.length>1?`<div class="rk-tabs">${tab('champions','Actual · M-'+data.champions.season)}${tab('previous','Final M-'+data.previous.season+' · '+data.previous.rows.filter(r=>r.team).length+' equipos')}</div>`:''}
   <small>${link(board.url,sd?'Pokémon Showdown':'バトルデータベース チャンピオンズ')}${!sd&&count?' · '+link('https://poch.ms/en/leaderboard','poch.ms'):''}</small>
   <input type="search" aria-label="Buscar en el ranking" placeholder="${count?'Jugador, puesto o Pokémon':'Jugador o puesto'}">
   <div class="row"><button id="rk-order" aria-label="Invertir orden"></button>${sd&&count?`<button id="rk-only">Con equipo (${count})</button>`:''}</div>
  </div><div class="rk-list"></div>`
  root.querySelectorAll('[data-board]').forEach(b=>b.onclick=()=>{key=b.dataset.board;only=false;render()})
  q('input').oninput=list
  q('#rk-order').onclick=()=>{reverse=!reverse;list()}
  if(sd&&count)q('#rk-only').onclick=()=>{only=!only;list()}
  list()
 }
 function list(){
  q('#rk-order').textContent=reverse?'100 → 1':'1 → 100'
  q('#rk-only')?.setAttribute('aria-pressed',String(only))
  const term=q('input').value.trim().toLowerCase()
  const rows=data[key].rows.filter(r=>((key==='showdown'&&!only)||r.team)&&(/^#?\d+$/.test(term)?r.rank===Number(term.replace('#','')):[r.name,...(r.team?.mons||[])].some(n=>n.toLowerCase().includes(term))))
  if(reverse)rows.reverse()
  q('.rk-list').innerHTML=rows.map(({rank,name,score,team})=>{
   const player=`<div class="rk-player"><b>#${rank}</b><strong data-nt>${esc(name)}</strong><span>${score.toLocaleString('es-ES',{minimumFractionDigits:key==='showdown'?0:3})} ${key==='showdown'?'Elo':'pts'}</span></div>`
   if(!team)return `<div class="rk-line">${player}${key==='showdown'?'<small>Sin equipo público</small>':''}</div>`
   return `<details class="rk-line" data-rank="${rank}"><summary>${player}<span class="rk-six">${team.mons.map(n=>`<span title="${esc(n)}">${icon(n)||'?'}</span>`).join('')}</span><span class="rk-open">Equipo</span></summary>
    ${link(team.url,team.date?'Ver partida · '+date(team.date):'Informe del equipo')}
    <div class="rk-info"></div></details>`
  }).join('')||'<p class="box">No hay coincidencias con estos filtros.</p>'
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
 render()
}
