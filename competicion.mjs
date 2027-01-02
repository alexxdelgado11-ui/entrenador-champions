const textos={
 es:['Competición oficial','Archivo de competiciones','Regulación','jugadores máster','Datos','Comunidad','equipos','Las flechas indican cuántos puestos sube ↑ o baja ↓ cada Pokémon en el torneo.','Sin equipos de esta regulación para comparar.','Puesto','Sin datos','Reintentar'],
 en:['Official competition','Competition archive','Regulation','Masters players','Data','Community','teams','Compared with community teams, ↑ ranks higher in the event and ↓ ranks lower.','No teams available for this regulation.','Rank','No data','Retry'],
 pt:['Competição oficial','Arquivo de competições','Regulamento','jogadores da categoria Master','Dados','Comunidade','equipes','Em relação à comunidade, ↑ sobe posições no torneio e ↓ desce.','Não há equipes deste regulamento para comparar.','Posição','Sem dados','Tentar de novo'],
 it:['Competizione ufficiale','Archivio competizioni','Regolamento','giocatori Master','Dati','Community','squadre','Rispetto alla community, ↑ sale in classifica nel torneo e ↓ scende.','Nessuna squadra di questo regolamento da confrontare.','Posizione','Nessun dato','Riprova'],
 fr:['Compétition officielle','Archives des compétitions','Règlement','joueurs Masters','Données','Communauté','équipes','Par rapport à la communauté, ↑ gagne des places en tournoi et ↓ en perd.','Aucune équipe à comparer pour ce règlement.','Rang','Aucune donnée','Réessayer'],
 de:['Offizieller Wettbewerb','Wettbewerbsarchiv','Regelsatz','Spieler der Meisterklasse','Stand','Community','Teams','Im Turnier bedeutet ↑ einen höheren und ↓ einen niedrigeren Rang als in der Community.','Für diesen Regelsatz gibt es keine Vergleichsteams.','Rang','Keine Daten','Erneut versuchen'],
 ja:['公式大会','過去の大会','レギュレーション','人（マスター）','集計日','コミュニティ','チーム','コミュニティと比べて、大会での順位が高い場合は↑、低い場合は↓です。','このルールで比較できるチームはありません。','順位','データなし','再試行'],
 ko:['공식 대회','대회 기록','레귤레이션','명 (마스터)','집계일','커뮤니티','팀','커뮤니티보다 대회 순위가 높으면 ↑, 낮으면 ↓로 표시합니다.','이 규칙으로 비교할 팀이 없습니다.','순위','데이터 없음','다시 시도'],
 zh:['官方大賽','歷屆大賽','規則','人（大師組）','資料日期','社群','支隊伍','與社群相比，大賽排名較高用 ↑ 表示，較低用 ↓ 表示。','此規則沒有可比較的隊伍。','排名','無資料','重試']
}

let consulta,ultima=0,desdeInicio=false
const dia=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
export function ordenar(datos){
 return datos.filter(e=>e&&typeof e.nombre==='string'&&e.nombre.trim()&&/^M-[A-Z]$/.test(e.reg)&&
  dia(e.inicio)&&dia(e.fin)&&dia(e.fecha)&&e.inicio<=e.fin&&e.fin<=e.fecha&&
  (e.jugadores==null||Number.isSafeInteger(e.jugadores)&&e.jugadores>0)&&
  Array.isArray(e.top)&&e.top.length===40&&new Set(e.top).size===40&&e.top.every(k=>typeof k==='string'&&k.trim()))
  .sort((a,b)=>b.fin.localeCompare(a.fin))
}
function leer(){
 if(!consulta||Date.now()-ultima>60000){
  ultima=Date.now()
  consulta=fetch(new URL('competiciones.json',import.meta.url),{cache:'no-cache',signal:AbortSignal.timeout(8000)})
   .then(r=>{if(!r.ok)throw Error(r.status);return r.json()})
   .then(ordenar).catch(err=>{consulta=null;throw err})
 }
 return consulta
}
export async function novedad(hoy){
 const eventos=await leer()
 const cambios={oficial:Number(eventos.some(e=>e.alta===hoy))}
 try{
  const altas=await (await fetch(new URL('puestos.json',import.meta.url),{cache:'no-cache',signal:AbortSignal.timeout(6000)})).json()
  cambios.puestos=Number(altas.some(a=>a.alta===hoy&&a.rows.some(r=>r.mons?.length===6)&&eventos.some(e=>e.nombre===a.event&&e.reg===a.reg)))
 }catch{}
 return {fecha:hoy,cambios}
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 if(e.target.closest('#diaria [data-competicion]'))desdeInicio=true
},true)

export function abrirFinales(){desdeInicio=true}

export function comparar(evento,uso){
 const puestos=new Map(uso.datos.map(({k},i)=>[k,i+1]))
 return evento.top.map((k,i)=>{
  const meta=puestos.get(k)
  return {k,puesto:i+1,meta,diferencia:meta?meta-i-1:null}
 })
}

export async function montar(z,{LG,P,TY,nom,ficha,esc,dex,comunidad,conEquipos,puente}){
 if(!document.getElementById('co-estilo')){
  const link=document.createElement('link')
  link.id='co-estilo'
  link.rel='stylesheet'
  link.href=new URL('competicion.css?v=2',import.meta.url)
  document.head.append(link)
 }
 const [titulo,archivo,reg,personas,datos,grupo,equipos,leyenda,vacio,puesto,sin,reintentar]=textos[LG.split('-')[0]]||textos.en
 const num=n=>n.toLocaleString(LG)
 const fecha=new Intl.DateTimeFormat(LG,{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
 const previo=z.parentNode.querySelector(':scope > .co-oficial')
 const abrir=desdeInicio&&z.id==='meta'
 if(abrir)desdeInicio=false
 const panel=document.createElement('details')
 panel.className='co-oficial'
 panel.dataset.nt=''
 panel.open=abrir||!!previo?.open
 const elegido=abrir?'':previo?.dataset.evento
 previo?.remove()
 z.before(panel)
 panel.innerHTML=`<summary><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h12v5c0 10-12 10-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 16v5m-5 0h10"/></svg><span><b>${titulo}</b><small></small></span><strong>Top 40</strong></summary><div class="co-cuerpo"></div>`
 const zona=panel.lastElementChild
 async function cargar(){
  zona.textContent='…'
  try{
   const lista=(await leer()).filter(e=>e.top.every(k=>Object.hasOwn(P,k)))
   if(!panel.isConnected)return
   if(!lista.length)throw Error('Top 40')
   zona.innerHTML=`<label>${archivo}<select></select></label><div aria-live="polite"></div><div class="co-lista"></div>`
   const select=zona.querySelector('select')
   const [temporada,finales]=({
    es:'Temporada|Resultados finales',en:'Season|Final standings',pt:'Temporada|Resultados finais',it:'Stagione|Risultati finali',fr:'Saison|Résultats finaux',de:'Saison|Endergebnisse',ja:'シーズン|最終順位',ko:'시즌|최종 순위',zh:'賽季|最終排名'
   }[LG.split('-')[0]]||'Season|Final standings').split('|')
   const season=e=>String(e.temporada||e.nombre.match(/\b20\d\d\b/)?.[0]||e.fin.slice(0,4))
   const filtro=document.createElement('label'), anio=document.createElement('select')
   filtro.append(temporada,anio)
   select.parentNode.before(filtro)
   for(const year of new Set(lista.map(season)))anio.add(new Option(year,year))
   anio.value=season(lista.find(e=>e.nombre===elegido)||lista[0])
   function convocatorias(seleccion){
    select.replaceChildren()
    for(const [i,e] of lista.entries())if(season(e)===anio.value)select.add(new Option(e.reg+' · '+e.nombre,i,false,e.nombre===seleccion))
   }
   convocatorias(elegido)
   anio.onchange=()=>{convocatorias();pintar()}
   panel.querySelector('summary b').textContent=titulo+' · '+finales
   function pintar(){
    const evento=lista[Number(select.value)]
    panel.dataset.evento=evento.nombre
    panel.querySelector('summary small').textContent=evento.nombre+' · '+evento.reg.replace('-','‑')
    const periodo=fecha.formatRange(new Date(evento.inicio),new Date(evento.fin))
    const muestra=evento.jugadores?' · '+num(evento.jugadores)+' '+personas:''
    const info=zona.querySelector('[aria-live]')
    info.innerHTML=`<b>${reg} ${evento.reg}</b> · ${periodo}<br><small>${datos} · ${fecha.format(new Date(evento.fecha))}${muestra}</small>`
    if(!panel.open)return
    let espacio=zona.querySelector('.ec200')
    const clave=evento.reg+evento.nombre
    if(comunidadLista&&(!espacio||espacio.dataset.key!==clave)){
     espacio?.remove()
     espacio=document.createElement('div')
     espacio.className='ec200'
     espacio.dataset.key=clave
     info.before(espacio)
     import('./puestos.mjs?v=finales02').then(async m=>{
      await m.montar(espacio,evento,{LG,P,TY,nom,ficha,esc,dex,puente,finales})
      if(abrir&&espacio.isConnected){
       espacio.querySelector('details').open=true
       espacio.scrollIntoView({block:'start'})
      }
     }).catch(e=>console.warn(e))
    }
    const uso=comunidadLista?comunidad(evento.reg):{total:0,datos:[]}
    info.insertAdjacentHTML('beforeend',`<p>${!comunidadLista?'…':uso.total?grupo+' · '+num(uso.total)+' '+equipos+'. '+leyenda:vacio}</p>`)
    const filas=comparar(evento,uso).map(({k,puesto,meta,diferencia:d})=>{
     const tipos=P[k].t.map(t=>`<span style="--tipo:${TY[t][1]}">${esc(TY[t][0])}</span>`).join('')
     const cambio=d===null?'':d===0?'=':(d>0?'↑ ':'↓ ')+num(Math.abs(d))
     return `<button type="button" data-ficha="${esc(k)}"><b>${puesto}</b>${ficha(P[k],36,false)}
      <span class="co-especie">${esc(nom(k))}<small>${tipos}</small></span>
      <span class="co-meta">${meta?'#'+meta:'<span aria-label="'+sin+'">—</span>'}</span>
      <strong class="${d>0?'co-sube':d<0?'co-baja':''}">${cambio}</strong></button>`
    }).join('')
    const cabecera=`<span>${puesto} · Pokémon</span><span>${grupo}</span>`
    zona.lastElementChild.innerHTML=`<div class="co-cab">${cabecera}</div><div class="co-cab" aria-hidden="true">${cabecera}</div>`+filas
   }
   let comunidadLista=false
   select.onchange=pintar
   panel.ontoggle=()=>{if(panel.open)pintar()}
   zona.lastElementChild.onclick=e=>{
    const b=e.target.closest('[data-ficha]')
    if(b)dex(b.dataset.ficha)
   }
   conEquipos(()=>{comunidadLista=true;if(panel.isConnected&&panel.open)pintar()})
   if(!comunidadLista||!panel.open)pintar()
  }catch(err){
   zona.innerHTML=`<button type="button">${reintentar}</button>`
   zona.firstChild.onclick=cargar
   console.warn(err)
  }
 }
 await cargar()
}
