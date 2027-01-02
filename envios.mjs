const idiomas={
 es:'Enviar a un torneo|Entra en tu cuenta desde Inicio para enviar o recibir equipos.|Inicio|Ahora ningún organizador acepta equipos aquí. Consulta la inscripción de cada torneo.|Torneo|Cierre|Equipo|Apodo de jugador|El organizador recibirá tu apodo y esta copia del equipo. Inscríbete también en su página.|Enviar equipo|Sustituir envío|Retirar envío|Enviado|Plazo cerrado|Revisa los seis Pokémon y la regulación del equipo.|No se pudo confirmar. Actualiza antes de reintentar.|Actualizar|Equipos recibidos|Ver mi envío|Envío retirado|¿Retirar este envío?|Revisar equipo',
 en:'Submit to a tournament|Sign in from Home to send or receive teams.|Home|No organizers are accepting teams here now. Check each event’s registration page.|Tournament|Deadline|Team|Player nickname|The organizer will get your nickname and this team copy. Register on their site too.|Submit team|Replace submission|Withdraw submission|Submitted|Deadline passed|Check all six Pokémon and the team ruleset.|Could not confirm. Refresh before retrying.|Refresh|Received teams|View submission|Submission withdrawn|Withdraw this submission?|Review team',
 ja:'大会に提出|ホームからログインしてチームを送受信できます。|ホーム|現在ここで受付中の大会はありません。各大会の登録ページをご確認ください。|大会|締切|チーム|プレイヤー名|主催者に名前とチームのコピーを送信します。大会サイトでの登録も必要です。|提出する|再提出|提出を取り消す|提出済み|受付終了|6匹とレギュレーションを確認してください。|確認できませんでした。更新してから再試行してください。|更新|受信チーム|提出内容|取り消しました|提出を取り消しますか？|チームを確認',
 pt:'Enviar para um torneio|Entre pela página inicial para enviar ou receber equipes.|Início|Nenhum organizador recebe equipes aqui agora. Confira a inscrição de cada torneio.|Torneio|Prazo|Equipe|Apelido|O organizador receberá seu apelido e esta cópia da equipe. Inscreva-se também no site dele.|Enviar equipe|Substituir envio|Retirar envio|Enviado|Prazo encerrado|Confira os seis Pokémon e o regulamento.|Não foi possível confirmar. Atualize antes de tentar novamente.|Atualizar|Equipes recebidas|Ver envio|Envio retirado|Retirar este envio?|Revisar equipe',
 it:'Invia a un torneo|Accedi dalla home per inviare o ricevere squadre.|Home|Nessun organizzatore accetta squadre qui al momento. Controlla le iscrizioni dei tornei.|Torneo|Scadenza|Squadra|Nome di gioco|L’organizzatore riceverà il nome e una copia della squadra. Iscriviti anche sul suo sito.|Invia squadra|Sostituisci invio|Ritira invio|Inviato|Termine scaduto|Controlla i sei Pokémon e il regolamento.|Conferma non riuscita. Aggiorna prima di riprovare.|Aggiorna|Squadre ricevute|Vedi invio|Invio ritirato|Ritirare l’invio?|Rivedi squadra',
 fr:'Envoyer à un tournoi|Connecte-toi depuis l’accueil pour envoyer ou recevoir des équipes.|Accueil|Aucun organisateur ne reçoit d’équipes ici actuellement. Consulte les inscriptions de chaque tournoi.|Tournoi|Date limite|Équipe|Pseudo|L’organisateur recevra ton pseudo et cette copie de l’équipe. Inscris-toi aussi sur son site.|Envoyer|Remplacer l’envoi|Retirer l’envoi|Envoyé|Délai dépassé|Vérifie les six Pokémon et le règlement.|Confirmation impossible. Actualise avant de réessayer.|Actualiser|Équipes reçues|Voir mon envoi|Envoi retiré|Retirer cet envoi ?|Vérifier l’équipe',
 de:'Für ein Turnier einreichen|Melde dich auf der Startseite an, um Teams zu senden oder zu empfangen.|Start|Hier nimmt gerade niemand Teams an. Prüfe die Anmeldung beim jeweiligen Turnier.|Turnier|Frist|Team|Spielername|Der Veranstalter erhält deinen Namen und diese Teamkopie. Melde dich auch auf seiner Website an.|Team senden|Einreichung ersetzen|Zurückziehen|Gesendet|Frist abgelaufen|Prüfe alle sechs Pokémon und das Regelwerk.|Bestätigung fehlgeschlagen. Aktualisiere vor dem nächsten Versuch.|Aktualisieren|Erhaltene Teams|Meine Einreichung|Zurückgezogen|Einreichung zurückziehen?|Team prüfen',
 ko:'대회에 제출|홈에서 로그인한 후 팀을 주고받을 수 있어요.|홈|현재 여기서 팀을 받는 대회가 없어요. 각 대회 등록 페이지를 확인하세요.|대회|마감|팀|닉네임|주최자에게 닉네임과 팀 사본이 전송됩니다. 대회 사이트에도 등록하세요.|팀 제출|다시 제출|제출 취소|제출 완료|마감됨|포켓몬 여섯 마리와 규칙을 확인하세요.|확인할 수 없어요. 새로고침 후 다시 시도하세요.|새로고침|받은 팀|제출 내역|취소 완료|제출을 취소할까요?|팀 확인',
 zh:'提交隊伍參賽|請先從首頁登入以收發隊伍。|首頁|目前這裡沒有開放提交的賽事。請查看各賽事的報名頁面。|賽事|截止時間|隊伍|玩家暱稱|主辦單位會收到你的暱稱與隊伍副本。請另至主辦網站報名。|提交隊伍|更新提交|撤回|已提交|已截止|請確認六隻寶可夢和規則。|無法確認，請重新整理後再試。|重新整理|收到的隊伍|我的提交|已撤回|確定撤回？|檢查隊伍'
}
async function rpc(accion,evento_id=null,datos=null){
 const token=JSON.parse(localStorage.getItem('ec-sesion-editor')||'null')?.access_token
 if(!token)throw Error('login')
 const res=await fetch('https://rffkbjbnfpkteacbilpo.supabase.co/rest/v1/rpc/ec_torneo',{
  method:'POST',headers:{apikey:'sb_publishable_PcLDOZoHf40piFpRFZ6rpg_APqmDTdY',Authorization:'Bearer '+token,'Content-Type':'application/json'},
  body:JSON.stringify({accion,evento_id,datos}),signal:AbortSignal.timeout(12000)
 })
 const respuesta=await res.json()
 if(!res.ok)throw Error(res.status===401?'login':respuesta.message)
 return respuesta
}
export function montar(lista,{esc,teams,nombrePropio,exportar,reg,inicio}){
 if(!lista.isConnected)return
 const lang=document.documentElement.lang,t=(idiomas[lang.split('-')[0]]||idiomas.en).split('|')
 const root=document.createElement('details')
 root.dataset.nt=''
 root.className='box ec-envio'
 root.innerHTML=`<summary style="cursor:pointer;padding:10px 0;font-weight:700">${t[0]}</summary><div style="display:grid;gap:10px;overflow-wrap:anywhere"></div>`
 lista.before(root)
 const z=root.lastElementChild
 const fecha=x=>new Date(x).toLocaleString(lang,{dateStyle:'medium',timeStyle:'short'})+' · '+Intl.DateTimeFormat().resolvedOptions().timeZone
 const poner=(tag,txt,parent=z)=>{const a=document.createElement(tag);a.textContent=txt;parent.append(a);return a}
 const boton=(txt,fn,parent=z)=>{
  const a=poner('button',txt,parent)
  a.type='button'
  a.onclick=async()=>{a.disabled=true;try{await fn()}catch(err){if(a.isConnected)fallo(err)}finally{a.disabled=false}}
  return a
 }
 const campo=(tag,label,parent=z)=>{
  const a=poner(tag,'',poner('label',label,parent))
  a.style.cssText='display:block;width:100%;margin-top:4px;max-width:100%'
  return a
 }
 function fallo(err){
  z.replaceChildren()
  if(err.message==='login'){poner('p',t[1]);boton(t[2],inicio);return}
  poner('p',t[err.message==='closed'?13:15])
  boton(t[16],()=>cargar())
 }
 function ver(caja,envio){
  const d=poner('details','',caja)
  poner('summary',envio.jugador+' · '+fecha(envio.fecha),d)
  poner('pre',envio.equipo.join('\n\n'),d).style.whiteSpace='pre-wrap'
 }
 let turno=0
 async function cargar(preferido='',mensaje=''){
  const paso=++turno
  z.replaceChildren()
  const estado=poner('div',mensaje||'…')
  estado.setAttribute('role','status')
  try{
   const eventos=await rpc('agenda')
   if(paso!==turno||!root.open)return
   estado.textContent=mensaje
   if(!eventos.length){poner('p',t[3]);return}
   const sel=campo('select',t[4])
   for(const e of eventos)sel.add(new Option(e.nombre,e.id))
   if(eventos.some(e=>e.id===preferido))sel.value=preferido
   const info=poner('div','')
   info.style.cssText='display:grid;gap:10px'
   sel.onchange=()=>{
    estado.textContent=mensaje;mensaje=''
    info.replaceChildren()
    const e=eventos[sel.selectedIndex],version=e.enviado
    const cerrado=()=>e.cerrado||Date.now()>=Date.parse(e.cierre)
    poner('strong',e.organiza+' · '+e.reg,info)
    poner('p',t[5]+' · '+fecha(e.cierre),info)
    if(cerrado())poner('b',t[13],info)
    if(e.organizador){
     const recibidos=poner('div','',info)
     boton(t[17],async()=>{const filas=await rpc('recibir',e.id);recibidos.replaceChildren();poner('b',t[17]+' · '+filas.length,recibidos);for(const fila of filas)ver(recibidos,fila)},recibidos)
    }
    const actualizar=async(accion,datos)=>{
     if(cerrado())throw Error('closed')
     sel.disabled=true
     for(const elem of info.querySelectorAll('button,select,input'))elem.disabled=true
     await rpc(accion,e.id,{...datos,version})
     await cargar(e.id,t[accion==='enviar'?12:19])
    }
    if(version){
     poner('strong',t[12]+' · '+fecha(version),info)
     const mio=poner('div','',info)
     const detalle=poner('div','',info)
     boton(t[18],async()=>{const v=await rpc('mi_envio',e.id);detalle.replaceChildren();if(v)ver(detalle,v)},mio)
     if(!cerrado())boton(t[11],async()=>{if(confirm(t[20]))await actualizar('retirar',{})},info)
    }
    if(cerrado())return
    const validos=teams.filter(x=>{try{return (x.reg||reg)===e.reg&&exportar(x)}catch{return false}})
    if(!validos.length){poner('p',t[14],info);return}
    const equipo=campo('select',t[6],info)
    for(const x of validos)equipo.add(new Option(nombrePropio(x)))
    const jugador=campo('input',t[7],info)
    jugador.maxLength=40;jugador.required=true;jugador.autocomplete='off'
    const vista=poner('details','',info)
    poner('summary',t[21],vista)
    const pre=poner('pre','',vista)
    pre.style.whiteSpace='pre-wrap'
    let copia
    equipo.onchange=()=>{copia=exportar(validos[equipo.selectedIndex]);pre.textContent=copia.join('\n\n')}
    equipo.onchange()
    poner('p',t[8],info)
    boton(t[version?10:9],async()=>{
     const nombre=jugador.value.trim()
     if(!nombre){jugador.value='';jugador.reportValidity();return}
     if(confirm([t[version?10:9],e.nombre,e.organiza,nombre,equipo.selectedOptions[0].text].join('\n')))await actualizar('enviar',{jugador:nombre,equipo:copia,reg:e.reg})
    },info).className='go'
   }
   sel.onchange()
  }catch(err){if(paso===turno)fallo(err)}
 }
 if(!document.getElementById('estilo-envio')){
  const style=document.createElement('style');style.id='estilo-envio'
  style.textContent='@media(max-width:950px),(max-height:550px){#dl:has(.ec-envio)>.hd{position:static!important}} #dl:has(.ec-envio[open])>.hd{position:static!important} .ec-envio button,.ec-envio summary{min-height:44px;white-space:normal} .ec-envio pre{font:13px/1.5 monospace;padding:10px;background:var(--soft);border-radius:8px} .ec-envio summary{cursor:pointer}'
  document.head.append(style)
 }
 root.ontoggle=()=>{if(root.open){cargar();root.scrollIntoView({block:'start'})}else{turno++;z.replaceChildren()}}
}
