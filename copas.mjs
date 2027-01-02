// Vista alternativa de la agenda. Los datos se leen sin alterar las convocatorias.
const textos={
 es:'Agenda|Torneos de la comunidad|Individual|Dobles|En línea|Presencial|Inscripción|Ver convocatoria|Inscripción cerrada|Ver más|No hay torneos de la comunidad previstos.|Hora por confirmar|Próximos|Resultados|Ficha|Organizador|Ver clasificación|Ganador|Aún no hay resultados publicados.|Ver torneo|Horario|Termina|No se han podido cargar los resultados.|Reintentar|Simulador|Plazas agotadas|Solo por clasificación|Formato por confirmar',
 en:'Calendar|Community tournaments|Singles|Doubles|Online|In person|Register|View event|Registration closed|Show more|No community tournaments scheduled.|Time to be confirmed|Upcoming|Results|Details|Organizer|View standings|Winner|No results published yet.|View tournament|Schedule|Ends|Could not load results.|Retry|Simulator|Sold out|Qualification required|Format to be confirmed',
 ja:'日程|コミュニティ大会|シングル|ダブル|オンライン|オフライン|参加登録|大会情報|受付終了|もっと見る|開催予定のコミュニティ大会はありません。|時間未定|開催予定|結果|詳細|主催者|順位表を見る|優勝|結果はまだ公開されていません。|大会を見る|開催日時|終了|結果を読み込めませんでした。|再試行|シミュレーター|満員|出場権が必要|形式未定',
 pt:'Agenda|Torneios da comunidade|Individual|Duplas|Online|Presencial|Inscrição|Ver evento|Inscrições encerradas|Ver mais|Nenhum torneio da comunidade previsto.|Horário a confirmar|Próximos|Resultados|Detalhes|Organizador|Ver classificação|Vencedor|Ainda não há resultados publicados.|Ver torneio|Horário|Término|Não foi possível carregar os resultados.|Tentar de novo|Simulador|Vagas esgotadas|Exige classificação|Formato a confirmar',
 it:'Calendario|Tornei della community|Singolo|Doppio|Online|In presenza|Iscriviti|Vedi evento|Iscrizioni chiuse|Mostra altri|Nessun torneo della community in programma.|Orario da confermare|In programma|Risultati|Dettagli|Organizzatore|Vedi classifica|Vincitore|Risultati non ancora pubblicati.|Vedi torneo|Orario|Fine|Impossibile caricare i risultati.|Riprova|Simulatore|Posti esauriti|Qualificazione richiesta|Formato da confermare',
 fr:'Calendrier|Tournois de la communauté|Solo|Duo|En ligne|Sur place|Inscription|Voir l’événement|Inscriptions closes|Voir plus|Aucun tournoi communautaire prévu.|Horaire à confirmer|À venir|Résultats|Détails|Organisateur|Voir le classement|Vainqueur|Aucun résultat publié pour le moment.|Voir le tournoi|Horaire|Fin|Impossible de charger les résultats.|Réessayer|Simulateur|Complet|Qualification requise|Format à confirmer',
 de:'Kalender|Community-Turniere|Einzel|Doppel|Online|Vor Ort|Anmelden|Zum Event|Anmeldung geschlossen|Mehr anzeigen|Keine Community-Turniere geplant.|Uhrzeit noch offen|Anstehend|Ergebnisse|Details|Veranstalter|Platzierungen|Sieger|Noch keine Ergebnisse veröffentlicht.|Zum Turnier|Zeitplan|Ende|Ergebnisse konnten nicht geladen werden.|Erneut versuchen|Simulator|Ausgebucht|Qualifikation erforderlich|Format noch offen',
 ko:'일정|커뮤니티 대회|싱글|더블|온라인|오프라인|참가 신청|대회 안내|접수 마감|더 보기|예정된 커뮤니티 대회가 없습니다.|시간 미정|예정|결과|상세 정보|주최자|순위 보기|우승자|아직 발표된 결과가 없습니다.|대회 보기|일정|종료|결과를 불러오지 못했습니다.|다시 시도|시뮬레이터|정원 마감|출전 자격 필요|형식 미정',
 zh:'行事曆|社群賽事|單打|雙打|線上|實體|報名|賽事資訊|報名截止|顯示更多|目前沒有預定的社群賽事。|時間待定|即將舉行|比賽結果|詳情|主辦單位|查看排名|冠軍|尚未公布結果。|查看賽事|比賽時間|結束|無法載入結果。|重試|模擬器|額滿|需具備參賽資格|賽制待定'
}
function url(s){
 try{const u=new URL(s);return u.protocol==='https:'?u.href:''}catch{return ''}
}
function comunidad(e){
 if(!e||e.oficial||e.tipo==='oficial'||!e.organiza||!e.nombre||!url(e.enlace)||!Number.isFinite(Date.parse(e.fecha)))return false
 if(e.comunidad||e.tipo==='comunidad')return true
 if(e.tipo==='online')return /^(play\.limitlesstcg\.com|battlefy\.com|circuit\.victoryroad\.pro)$/.test(new URL(e.enlace).hostname)
 // No mezclar Cups, clasificatorios ni regionales oficiales con las ligas locales.
 return e.tipo==='presencial'&&/torneo (especial|semanal)|liga pokémon vgc semanal/i.test(e.nombre)
}
function formato(e,t){
 const f=e.formato||''
 if(/individual|singles?|1v1/i.test(f+' '+e.nombre))return t[2]
 if(/dobles|doubles|vgc|2v2/i.test(f))return t[3]
 if(/dobles|doubles|vgc|2v2/i.test(f+' '+e.nombre)||/^M-[A-Z]$/.test(e.regulacion||f))return t[3]
 return t[27]
}
function normal(e){
 return {ti:e.tipo,n:e.nombre,t:e.fecha,fin:e.fin,es:e.inscripcion,cierre:e.cierre,ins:e.abre}
}
function agenda(){
 const unicos=new Map()
 for(const e of window.NOVEDADES?.torneos||[]){
  if(!comunidad(e))continue
  const clave=LoNuevo.idTorneo(e.enlace)&&new URL(e.enlace).hostname==='play.limitlesstcg.com'
   ?LoNuevo.idTorneo(e.enlace)
   :[LoNuevo.llano(e.nombre).trim(),LoNuevo.llano(e.organiza).trim(),Date.parse(e.fecha)].join('|')
  if(unicos.has(clave)&&new URL(e.enlace).pathname==='/')continue
  unicos.set(clave,e)
 }
 return [...unicos.values()].sort((a,b)=>Date.parse(a.fecha)-Date.parse(b.fecha))
}
let abierta=false, anteriores=false, limite=6
export function montar(c,k,indice){
 if(!c.isConnected||c.querySelector('.copas')||!c.querySelector('#lista9'))return
 if(!document.getElementById('estilo-copas')){
  const link=document.createElement('link')
  link.id='estilo-copas'
  link.rel='stylesheet'
  link.href=new URL('./copas.css?v=1',import.meta.url)
  document.head.append(link)
 }
 const lang=document.documentElement.lang, t=(textos[lang.split('-')[0]]||textos.es).split('|')
 const esc=k.esc, root=document.createElement('div')
 root.className='copas'
 root.setAttribute('data-nt','')
 root.innerHTML=`<div class="cp-nav"><button aria-pressed="true">${t[0]}</button><button aria-pressed="false">${t[1]}</button></div><section hidden aria-label="${t[1]}"></section>`
 c.querySelector('.cab9').after(root)
 const [general,com]=root.querySelectorAll('button'), panel=root.lastElementChild
 const hora=d=>d.toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit'})
 const externo=(u,label)=>`<a href="${esc(url(u))}" rel="noopener noreferrer" target="_blank">${esc(label)} ↗</a>`
 const fecha=(d,dia)=>esc(d.toLocaleDateString(lang,{dateStyle:'long'}))+' · '+(dia?t[11]:esc(d.toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',timeZoneName:'short'})))
 function tarjeta(e,resultados){
  const ev=normal(e), dia=LoNuevo.soloDia(ev), d=new Date(LoNuevo.inicio(ev))
  const estado=LoNuevo.inscripcion(ev), presencial=e.tipo==='presencial'
  const titulo=LoNuevo.nombre(e.nombre).replace(/^[\s\ufe0e˗ˋˏˎˊ]+/u,'').replace(/\s*\((?:monotipo|lista restringida)\)$/i,'').replace(/\((?:solo clasificados|por invitación)\)$/i,'('+t[26]+')')
  const mensaje={cerrada:t[8],agotado:t[25],clasif:t[26],empezado:t[8]}[estado]
  const id=new URL(e.enlace).hostname==='play.limitlesstcg.com'?LoNuevo.idTorneo(e.enlace):''
  const final=resultados?.get(id)
  const puesto=final?.g||e.ganador
  const enlace=final?'#torneo-'+id:url(e.resultados)
  const a=document.createElement('article')
  a.className='cp-card'
  a.innerHTML=`<div class="cp-head"><div class="cp-poster" aria-hidden="true"><svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h16v7a8 8 0 0 1-16 0zM8 7H3q0 8 6 8M24 7h5q0 8-6 8M16 19v8m-6 1h12"/><path d="m13 11 2 2 4-5"/></svg><strong>${d.getDate()}</strong>${esc(d.toLocaleDateString(lang,{month:'short'}))}</div>
  <div><small>${esc(e.organiza)}</small><h3>${esc(titulo)}</h3>
  <div class="cp-tags"><span>${formato(e,t)}</span><span>${t[presencial?5:4]}</span>${LoNuevo.simulador(ev)?'<span>'+t[24]+'</span>':''}${e.regulacion?'<span>'+esc(e.regulacion)+'</span>':''}</div></div></div>
  <div class="cp-when"><time>${esc(d.toLocaleDateString(lang,{weekday:'short',month:'short',day:'numeric'}))} · ${dia?t[11]:esc(hora(d))}</time>${presencial&&e.lugar?'<small>'+esc(e.lugar)+'</small>':''}</div>
  <div class="cp-foot"><button aria-expanded="false">${t[14]} ＋</button>
  ${resultados?(enlace?'<a href="'+esc(enlace)+'">'+t[16]+'</a>':externo(e.enlace,t[19])):externo(e.enlace,estado==='abierta'?t[6]:t[7])}</div>
  ${!resultados&&mensaje?'<small>'+mensaje+'</small>':''}
  <div class="cp-info" hidden>
   <div><small>${t[15]}</small>${externo(url(e.enlaceOrganizador)||e.enlace,e.organiza)}</div>
   <div><small>${t[20]}</small>${fecha(d,dia)}</div>
   ${e.fin&&Number.isFinite(Date.parse(e.fin))?'<div><small>'+t[21]+'</small>'+fecha(new Date(dia?LoNuevo.medianoche(e.fin):e.fin),dia)+'</div>':''}
   ${resultados?'<div><small>'+t[13]+'</small>'+(puesto?t[17]+' · <strong>'+esc(puesto)+'</strong>':enlace?'':t[18])+'</div>':''}
  </div>`
  const boton=a.querySelector('button'),info=a.querySelector('.cp-info')
  boton.onclick=()=>{
   info.hidden=!info.hidden
   boton.setAttribute('aria-expanded',String(!info.hidden))
   boton.textContent=t[14]+(info.hidden?' ＋':' −')
   if(!info.hidden)info.scrollIntoView({block:'nearest'})
  }
  return a
 }
 async function lista(){
  panel.innerHTML=`<div class="cp-vistas"><button aria-pressed="${!anteriores}">${t[12]}</button><button aria-pressed="${anteriores}">${t[13]}</button></div><div class="cp-grid"></div><button hidden></button>`
  const [proximos,pasados,mas]=panel.querySelectorAll('button')
  const grid=panel.querySelector('.cp-grid')
  proximos.onclick=()=>{anteriores=false;limite=6;lista()}
  pasados.onclick=()=>{anteriores=true;limite=6;lista()}
  const eventos=agenda().filter(e=>LoNuevo.vivo(normal(e))!==anteriores)
  let resultados
  if(anteriores){
   eventos.reverse()
   const oficiales=document.createElement('button')
   oficiales.onclick=async()=>{
    try{(await import('./competicion.mjs?v=finales02')).abrirFinales()}finally{k.ir('meta')}
   }
   oficiales.className='bt'
   oficiales.dataset.finales=''
   oficiales.textContent=({es:'Resultados de competiciones oficiales',en:'Official competition results',fr:'Résultats des compétitions officielles',de:'Offizielle Wettbewerbsergebnisse',it:'Risultati delle competizioni ufficiali',pt:'Resultados de competições oficiais',ja:'公式大会の結果',ko:'공식 대회 결과',zh:'官方賽事結果'}[lang.split('-')[0]]||t[13])+' ›'
   grid.before(oficiales)
   grid.setAttribute('role','status')
   grid.textContent='…'
   try{
    resultados=new Map((await indice()).map(e=>[e.id,e]))
   }catch{
    grid.textContent=t[22]
    mas.hidden=false
    mas.textContent=t[23]
    mas.onclick=lista
    return
   }
   if(!grid.isConnected)return
   grid.replaceChildren()
   // Solo se vincula una edición si coincide su identificador de Limitless.
   eventos.sort((a,b)=>Number(resultados.has(LoNuevo.idTorneo(b.enlace)))-Number(resultados.has(LoNuevo.idTorneo(a.enlace))))
  }
  if(!eventos.length)grid.textContent=t[anteriores?18:10]
  mas.textContent=t[9]
  let i=0
  function ampliar(){
   const lote=eventos.slice(i,i+(i?6:limite))
   grid.append(...lote.map(e=>tarjeta(e,resultados)))
   i+=lote.length
   limite=Math.max(6,i)
   mas.hidden=i>=eventos.length
  }
  mas.onclick=ampliar
  ampliar()
 }
 function mostrar(activa){
  abierta=activa
  c.classList.toggle('cp-abierto',activa)
  general.setAttribute('aria-pressed',String(!activa))
  com.setAttribute('aria-pressed',String(activa))
  panel.hidden=!activa
  if(activa)lista()
 }
 general.onclick=()=>mostrar(false)
 com.onclick=()=>mostrar(true)
 if(abierta)mostrar(true)
}
