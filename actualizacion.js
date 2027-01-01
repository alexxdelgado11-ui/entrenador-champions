;(()=>{
 const inicio=document.getElementById('in')
 const tarjeta=document.createElement('section')
 tarjeta.id='diaria'
 tarjeta.setAttribute('data-nt','')
 const temas={"equipos":"copiar","ids":"copiar","hojas":"copiar","videos":"videos","canales":"videos","torneos":"calendario","agenda":"calendario","resultados":"paises","jugados":"jugados","noticias":"noticias","ediciones":"noticias","sets":"pokedex","uso":"usados","oficial":"meta","puestos":"meta","top8":"meta"}
 const textos={
  es:["Actualización diaria","Hora de Madrid","equipo/equipos","ID nuevo/ID nuevos","ficha actualizada/fichas actualizadas","vídeo/vídeos","canal/canales","torneo/torneos","cambio de agenda/cambios de agenda","resultado/resultados","torneo jugado/torneos jugados","noticia/noticias","noticia actualizada/noticias actualizadas","set actualizado/sets actualizados","Uso de Pokémon actualizado"],
  en:["Daily update","Madrid time","team/teams","new ID/new IDs","updated team sheet/updated team sheets","video/videos","channel/channels","tournament/tournaments","schedule change/schedule changes","result/results","completed tournament/completed tournaments","news item/news items","updated news item/updated news items","updated set/updated sets","Pokémon usage updated"],
  ja:["毎日の更新","マドリード時間","{n}チーム","新規ID {n}件","更新済みチームシート {n}件","動画 {n}本","チャンネル {n}件","大会 {n}件","日程変更 {n}件","大会結果 {n}件","終了した大会 {n}件","ニュース {n}件","更新済みニュース {n}件","更新済みセット {n}件","ポケモンの使用率を更新"],
  fr:["Mise à jour du jour","Heure de Madrid","équipe/équipes","nouvel ID/nouveaux ID","fiche mise à jour/fiches mises à jour","vidéo/vidéos","chaîne/chaînes","tournoi/tournois","changement de calendrier/changements de calendrier","résultat/résultats","tournoi terminé/tournois terminés","actualité/actualités","actualité mise à jour/actualités mises à jour","set mis à jour/sets mis à jour","Utilisation des Pokémon mise à jour"],
  de:["Tägliches Update","Madrider Zeit","Team/Teams","neue ID/neue IDs","aktualisierte Teamliste/aktualisierte Teamlisten","Video/Videos","Kanal/Kanäle","Turnier/Turniere","Terminänderung/Terminänderungen","Ergebnis/Ergebnisse","abgeschlossenes Turnier/abgeschlossene Turniere","Meldung/Meldungen","aktualisierte Meldung/aktualisierte Meldungen","aktualisiertes Set/aktualisierte Sets","Pokémon-Nutzung aktualisiert"],
  it:["Aggiornamento del giorno","Ora di Madrid","squadra/squadre","nuovo ID/nuovi ID","scheda aggiornata/schede aggiornate","video","canale/canali","torneo/tornei","modifica al calendario/modifiche al calendario","risultato/risultati","torneo concluso/tornei conclusi","notizia/notizie","notizia aggiornata/notizie aggiornate","set aggiornato/set aggiornati","Utilizzo dei Pokémon aggiornato"],
  pt:["Atualização diária","Horário de Madri","equipe/equipes","novo ID/novos IDs","ficha atualizada/fichas atualizadas","vídeo/vídeos","canal/canais","torneio/torneios","mudança de agenda/mudanças de agenda","resultado/resultados","torneio concluído/torneios concluídos","notícia/notícias","notícia atualizada/notícias atualizadas","set atualizado/sets atualizados","Uso de Pokémon atualizado"],
  ko:["오늘의 업데이트","마드리드 시간","팀 {n}개","새 ID {n}개","팀 시트 업데이트 {n}개","동영상 {n}개","채널 {n}개","대회 {n}개","일정 변경 {n}건","대회 결과 {n}건","종료된 대회 {n}개","뉴스 {n}건","뉴스 업데이트 {n}건","세트 업데이트 {n}개","포켓몬 사용률 업데이트"],
  zh:["每日更新","馬德里時間","{n} 支隊伍","{n} 個新 ID","{n} 份更新隊伍表","{n} 部影片","{n} 個頻道","{n} 場賽事","{n} 個賽程變更","{n} 個賽事結果","{n} 場已結束賽事","{n} 則消息","{n} 則更新消息","{n} 個更新配置","寶可夢使用率已更新"]
 }
 const claves=Object.keys(temas)
 const locale=()=>document.documentElement.lang||'es'
 const idioma=()=>locale().split('-')[0]
 const oficial={es:'Nuevo ranking de competición oficial',en:'New official competition rankings',ja:'公式大会の使用率ランキングを追加',pt:'Novo ranking de competição oficial',it:'Nuova classifica della competizione ufficiale',fr:'Nouveau classement de compétition officielle',de:'Neue Rangliste zum offiziellen Turnier',ko:'공식 대회 사용 순위 추가',zh:'新增官方大賽使用排名'}
 const top8={
  "es": "Nuevos equipos en el Top 8",
  "en": "New Top 8 teams",
  "ja": "トップ8の新着チーム",
  "pt": "Novas equipes no Top 8",
  "it": "Nuove squadre nella Top 8",
  "fr": "Nouvelles équipes du Top 8",
  "de": "Neue Teams in den Top 8",
  "ko": "새로운 상위 8팀",
  "zh": "新增前八名隊伍"
}
 const etiqueta=(t,k,n)=>{if(k==='top8')return (top8[idioma()]||top8.en)+' · '+n;
  if(k==='puestos')return ({es:'Nuevos equipos de los primeros puestos',en:'New top-ranked teams',fr:'Nouvelles équipes de tête',de:'Neue Spitzenteams',ja:'上位チームを追加',ko:'상위 팀 추가',zh:'新增高排名隊伍',pt:'Novas equipes no topo',it:'Nuove squadre ai primi posti'})[idioma()]||'New top-ranked teams'
  if(k==='oficial')return oficial[idioma()]||oficial.en;
  const [uno,varios=uno]=t[claves.indexOf(k)+2].split('/');const x=n===1?uno:varios;return k==='uso'?x:x.includes('{n}')?x.replace('{n}',n):n+' '+x}
 const poner=()=>{
  const accesos=inicio.querySelector(':scope > .accesosInicio')
  if(!accesos)return
  tarjeta.hidden=!tarjeta.childElementCount
  if(accesos.nextElementSibling!==tarjeta)accesos.after(tarjeta)
 }
 // Inicio se vuelve a crear al cambiar de pestaña.
 new MutationObserver(poner).observe(inicio,{childList:true})
 poner()
 function nodo(tipo,texto){
  const n=document.createElement(tipo)
  n.setAttribute('data-nt','')
  n.textContent=texto
  return n
 }
 let version='',fechaVisible='',ultimos=null
 function mostrar(datos){
  if(!datos?.publicaciones?.length||!/^\d{4}-\d\d-\d\d$/.test(datos.fecha))return
  const l=idioma(), t=textos[l]||textos.es
  const clave=locale()+JSON.stringify(datos)
  if(clave===version||datos.fecha<fechaVisible)return
  const fecha=new Date(datos.fecha+'T12:00Z')
  const cab=document.createElement('summary')
  cab.setAttribute('data-nt','')
  tarjeta.setAttribute('aria-label',t[0])
  const marca=nodo('time',fecha.toLocaleDateString(locale(),{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}))
  marca.dateTime=datos.fecha
  cab.append(nodo('h3',t[0]),marca)
  const filas=[];let listaResumen=''
  for(const {hora,autor,resumen,resumen_i18n,cambios={}} of datos.publicaciones){
   const fila=document.createElement('div')
   fila.setAttribute('data-nt','')
   const momento=nodo('strong',hora||'')
   momento.title=t[1]
   fila.append(momento)
   const texto=Object.entries(cambios).filter(([k,n])=>Object.hasOwn(temas,k)&&n>0).map(([k,n])=>etiqueta(t,k,n)).join(' · ')
   if(texto)listaResumen=texto
   for(const [k,total] of Object.entries(cambios)){
    if(!Object.hasOwn(temas,k)||!(total>0))continue
    const a=nodo('a',etiqueta(t,k,total))
    a.href='#'+temas[k]
    if(k==='oficial'||k==='puestos')a.dataset.competicion=''
    fila.append(a)
   }
   if(fila.childElementCount>1)filas.push(fila)
  }
  if(!filas.length)return
  const detalle=document.createElement('details')
  detalle.open=tarjeta.querySelector('details')?.open??false
  const p=nodo('p',listaResumen)
  cab.append(nodo('span','⌄'))
  cab.lastChild.setAttribute('aria-hidden','true')
  if(p)cab.append(p.cloneNode(true))
  detalle.append(cab,...filas)
  tarjeta.replaceChildren(detalle)
  ultimos=datos
  version=clave
  fechaVisible=datos.fecha
  poner()
 }
 new MutationObserver(()=>{if(ultimos)mostrar(ultimos)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 const remoto='https://raw.githubusercontent.com/alexxdelgado11-ui/entrenador-champions/estado-diario/actualizacion.json'
 async function leer(url){
  const r=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(7000)})
  if(!r.ok)throw Error(r.status)
  return r.json()
 }
 let ultima=0
 async function revisar(){
  if(document.hidden||Date.now()-ultima<60000)return
  ultima=Date.now()
  const hoy=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})
  if(fechaVisible&&fechaVisible!==hoy){tarjeta.replaceChildren();fechaVisible=version='';ultimos=null;poner()}
  const fuentes=import('./fuentes-competitivas.mjs').then(m=>m.datos())
  const suma=d=>{
   const r={},vistas=new Set()
   if(d?.fecha===hoy)for(const p of d.publicaciones||[]){
    const id=JSON.stringify([p.hora,p.cambios])
    if(vistas.has(id))continue
    vistas.add(id)
    for(const [k,n] of Object.entries(p.cambios||{}))if(Object.hasOwn(temas,k)&&Number.isSafeInteger(n)&&n>0)r[k]=(r[k]||0)+n
   }
   return r
  }
  const competicion=import('./competicion.mjs?v=puestos1').then(m=>m.novedad(hoy))
  const totales=[{},{},{},{}]
  function pinta(){
   const cambios={}
   for(const k of claves){
    // El historial y el parte editorial describen las mismas altas. El catálogo
    // automático ya excluye las publicadas por los editores.
    const n=Math.max(totales[0][k]||0,totales[1][k]||0)+(totales[2][k]||0)+(totales[3][k]||0)
    if(n)cambios[k]=k==='uso'?1:n
   }
   if(Object.keys(cambios).length)mostrar({fecha:hoy,publicaciones:[{cambios}]})
  }
  await Promise.allSettled([leer('datos/actualizacion.json'),leer(remoto),fuentes,competicion].map(async(p,i)=>{
   const d=await p
   totales[i]=i>=2?(d.fecha===hoy?d.cambios||{}:{}):suma(d)
   pinta()
  }))
 }
 revisar()
 document.addEventListener('visibilitychange',revisar)
 setInterval(revisar,300000)
})()
