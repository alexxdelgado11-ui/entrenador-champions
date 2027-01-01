// Preferencias por pantalla. Los datos y eventos permanecen en sus nodos originales.
const idiomas={
 es:'Personalizar|Terminar|Volver al orden de siempre|Ocultos|Ocultar|Mostrar|Mover|Subir|Bajar|Actualización diaria|Equipo|Accesos|Torneos|Noticias|Canales|Solo durante esta visita',
 en:'Customize|Done|Restore default order|Hidden|Hide|Show|Move|Move up|Move down|Daily update|Team|Shortcuts|Tournaments|News|Channels|Only for this visit',
 ja:'カスタマイズ|完了|元の順番に戻す|非表示の項目|隠す|表示|移動|上へ|下へ|毎日の更新|チーム|ショートカット|大会|ニュース|チャンネル|今回のみ有効',
 pt:'Personalizar|Concluir|Restaurar ordem padrão|Ocultos|Ocultar|Mostrar|Mover|Subir|Descer|Atualização diária|Time|Atalhos|Torneios|Notícias|Canais|Só nesta visita',
 it:'Personalizza|Fine|Ripristina ordine iniziale|Nascosti|Nascondi|Mostra|Sposta|Su|Giù|Aggiornamento quotidiano|Squadra|Scorciatoie|Tornei|Notizie|Canali|Solo per questa visita',
 fr:'Personnaliser|Terminer|Rétablir l’ordre initial|Masqués|Masquer|Afficher|Déplacer|Monter|Descendre|Mise à jour du jour|Équipe|Raccourcis|Tournois|Actualités|Chaînes|Pour cette visite uniquement',
 de:'Anpassen|Fertig|Standardreihenfolge wiederherstellen|Ausgeblendet|Ausblenden|Einblenden|Verschieben|Nach oben|Nach unten|Tagesupdate|Team|Schnellzugriff|Turniere|Neuigkeiten|Kanäle|Nur für diesen Besuch',
 ko:'맞춤 설정|완료|기본 순서로 복원|숨긴 항목|숨기기|표시|이동|위로|아래로|일일 업데이트|팀|바로가기|대회|뉴스|채널|이번 방문에만 적용',
 zh:'自訂|完成|恢復預設順序|已隱藏|隱藏|顯示|移動|上移|下移|每日更新|隊伍|捷徑|賽事|新聞|頻道|僅限本次瀏覽'
}
const textos=()=> (idiomas[document.documentElement.lang.split('-')[0]]||idiomas.es).split('|')
const gestos={
 es:'Mantén pulsado un bloque para moverlo o ver opciones.|Suelta para ver opciones o arrastra|Mover al principio|Mover al final|Mover a otra posición|Cancelar|Deshacer|Bloque movido|Bloque oculto|Arrastra los nombres o usa las flechas.|Antes de|Después de',
 en:'Hold a block to move it or see options.|Release for options or drag|Move to top|Move to bottom|Move to position|Cancel|Undo|Block moved|Block hidden|Drag names or use the arrows.|Before|After',
 ja:'ブロックを長押しして移動、またはメニューを表示。|指を離してメニューを開くか、ドラッグ|先頭へ|末尾へ|移動先を選択|キャンセル|元に戻す|ブロックを移動しました|ブロックを非表示にしました|名前をドラッグするか、矢印で移動します。|前に挿入|後に挿入',
 pt:'Pressione um bloco para mover ou ver opções.|Solte para ver opções ou arraste|Mover para o início|Mover para o fim|Escolher posição|Cancelar|Desfazer|Bloco movido|Bloco oculto|Arraste os nomes ou use as setas.|Antes de|Depois de',
 it:'Tieni premuto un blocco per spostarlo o vedere le opzioni.|Rilascia per le opzioni o trascina|Sposta in cima|Sposta in fondo|Scegli posizione|Annulla|Annulla modifica|Blocco spostato|Blocco nascosto|Trascina i nomi o usa le frecce.|Prima di|Dopo',
 fr:'Maintiens un bloc appuyé pour le déplacer ou voir les options.|Relâche pour les options ou fais glisser|Placer en haut|Placer en bas|Choisir la position|Annuler|Rétablir|Bloc déplacé|Bloc masqué|Fais glisser les noms ou utilise les flèches.|Avant|Après',
 de:'Block gedrückt halten, um ihn zu verschieben oder Optionen zu sehen.|Loslassen für Optionen oder ziehen|Ganz nach oben|Ganz nach unten|Position wählen|Abbrechen|Rückgängig|Block verschoben|Block ausgeblendet|Namen ziehen oder Pfeile verwenden.|Vor|Nach',
 ko:'블록을 길게 눌러 이동하거나 옵션을 확인하세요.|손을 떼서 옵션을 보거나 드래그하세요|맨 위로|맨 아래로|위치 선택|취소|실행 취소|블록 이동됨|블록 숨김|이름을 드래그하거나 화살표를 사용하세요.|앞에 삽입|뒤에 삽입',
 zh:'長按區塊以移動或查看選項。|放開查看選項或拖曳移動|移到最上方|移到最下方|選擇位置|取消|復原|已移動區塊|已隱藏區塊|拖曳名稱或使用箭頭。|插入前方|插入後方'
}
const etiquetas=()=> (gestos[document.documentElement.lang.split('-')[0]]||gestos.es).split('|')
const css=document.createElement('style')
css.textContent=`
#cont #in.ec-grid{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr))!important;gap:14px;align-items:start}
#cont #in.ec-grid>.mos{display:contents!important}
#cont #in.ec-grid>*:not(.mos),#cont #in.ec-grid>.mos>.po{grid-column:1/-1!important;grid-row:auto!important;min-width:0;max-width:100%;order:var(--ec-pos,-2)!important}
@media(min-width:980px){#cont #in.ec-grid>.mos>.po:not(.an){grid-column:auto!important}}
#cont #in.ec-grid>.mos>.po{display:flex!important;flex-direction:column}
#cont #in.ec-grid>#i-videos{display:grid!important}
#cont #in.ec-grid>.rotar{display:flex!important;flex-wrap:wrap}
#cont #in.ec-grid>#i-canales{display:block!important}
#cont #in.ec-grid>.mos>.po.ec-off,#cont #in.ec-grid>.ec-off,body .ec-off.ec-off.ec-off{display:none!important}
body button.ec-edit{display:flex;align-items:center;gap:6px;min-height:40px;width:fit-content;max-width:100%;margin:4px 0 8px auto;background:var(--btn,var(--soft));color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:7px 13px;font-size:14px}
body button.ec-edit:before{content:'⠿';font-size:19px}
body:has(dialog.ec-sort[open]){overflow:hidden}
body dialog.ec-sort[open]{box-sizing:border-box;position:fixed;inset:0;margin:auto;display:flex;flex-direction:column;width:min(460px,96vw);height:fit-content;max-height:88dvh;max-width:96vw;padding:10px;overflow:hidden;border:1px solid var(--line);border-radius:20px;background:var(--box,#201733);color:var(--ink);box-shadow:0 12px 50px #0005}
html:not([data-modo=dark]) body dialog.ec-sort{background:var(--box,#fff)}
.ec-sort::backdrop{background:#100823aa}
.ec-sort>div{overflow:auto;overscroll-behavior:contain;padding:2px;min-height:0}
.ec-sort .ec-top,.ec-sort .ec-row{position:static;display:flex;align-items:center;gap:3px;padding:4px 0;flex-wrap:nowrap}
.ec-sort .ec-row{border-bottom:1px solid var(--line);border-radius:8px}
.ec-sort strong,.ec-sort span{flex:1;min-width:0;overflow-wrap:anywhere;padding:0 4px;font-size:14px}
.ec-sort span{touch-action:none;cursor:grab;user-select:none;display:flex;align-items:center;min-height:44px}
.ec-sort span:before{content:'⠿';font-size:23px;margin-right:7px}
.ec-sort .ec-drag{background:#e53e5526;outline:2px solid #ec4258}
body dialog.ec-sort button{min-width:39px;min-height:42px;width:auto;padding:5px 8px;font-size:14px;white-space:normal;flex:none;max-width:100%;height:auto}
body dialog.ec-sort .ec-done{background:#be2341;color:white}
.ec-sort button:disabled{opacity:.35}
@media(max-height:480px){body dialog.ec-sort[open]{max-height:96dvh;padding:5px 10px}}
.ec-ayuda{font-size:13px;font-weight:450;line-height:1.35;color:var(--mut);overflow-wrap:anywhere}
body .ec-barra{display:flex;align-items:center;gap:12px;min-width:0;margin:3px 0 9px}
body .ec-barra .ec-edit{margin:0 0 0 auto;flex:none}
body .ec-sort .ec-ayuda{padding:3px 6px 9px}
body dialog.ec-quick[open]{width:min(380px,94vw);padding:14px;gap:8px}
.ec-quick .ec-top strong{font-size:17px}
.ec-quick .ec-opciones{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
body dialog.ec-quick .ec-opciones button{min-height:48px;display:flex;align-items:center;justify-content:center;gap:7px;line-height:1.2;overflow-wrap:anywhere}
.ec-quick .ec-opciones button.ec-wide{grid-column:1/-1}
.ec-quick .ec-opciones button.ec-posicion{justify-content:flex-start;text-align:start}
.ec-quick i{font-style:normal;font-weight:700;min-width:22px;font-size:17px}
.ec-quick button.ec-hide{background:#a523391c;color:var(--ink);border:1px solid #ed486577}
.ec-presa{outline:3px solid #f24762!important;outline-offset:-3px}
.ec-marca,.ec-flota,.ec-revertir{position:fixed;z-index:2147483645;pointer-events:none;box-sizing:border-box}
.ec-marca{height:5px;border-radius:20px;background:#ff3859;box-shadow:0 0 0 2px #fff,0 1px 9px #0007}
.ec-flota,.ec-revertir{padding:11px 15px;border-radius:15px;background:#20182e;color:#fff;box-shadow:0 5px 25px #0005;font-size:14px;font-weight:600;line-height:1.35;border:1px solid #ffffff47;max-width:min(90vw,340px)}
.ec-flota{z-index:2147483646;inset:0 auto auto 0;border-left:5px solid #ff4867;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body .ec-revertir{display:flex;align-items:center;gap:14px;pointer-events:auto;left:50%;transform:translateX(-50%);bottom:min(23vh,calc(85px + env(safe-area-inset-bottom)));width:max-content;padding:6px 7px 6px 15px}
body .ec-revertir button{min-height:40px;padding:6px 12px;color:#fff;background:#b42340;border:none;border-radius:10px;font-size:14px}
[data-ec-bloque] :is(h2,h3,h4,summary),[data-ec-bloque]:is(button),.ec-presa,.ec-presa *{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
@media(max-height:480px){body .ec-sort .ec-ayuda{display:none}body .ec-revertir{bottom:12px}}

`
document.head.append(css)
const memoria=new Map()
function cargar(key){
 if(memoria.has(key))return memoria.get(key)
 try{
  const v=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(v?.order)&&Array.isArray(v.hidden))return v
 }catch{}
 return {order:[],hidden:[]}
}
function nodo(tag,clase,label){
 const e=document.createElement(tag)
 e.className=clase
 if(label)e.textContent=label
 e.setAttribute('data-nt','')
 return e
}
function boton(label,fn,clase=''){
 const e=nodo('button',clase,label)
 e.type='button'
 e.onclick=fn
 return e
}
// Un toque normal sigue llegando a los controles. El arrastre se activa
// solo cuando se mantiene el dedo quieto y se cancela si empieza el scroll.
const enlaces=new WeakMap()
let cancelarGesto
function activar(e,item,lista,opciones,cambiar){
 enlaces.get(e)?.abort()
 const control=new AbortController()
 enlaces.set(e,control)
 const signal=control.signal
 function empezar(ev){
  const tactil=ev.type==='touchstart'
  if(tactil?ev.touches.length!==1:ev.pointerType==='touch'||!ev.isPrimary||ev.button!==0)return
  const controlInterno=ev.target.closest('button,a,input,textarea,select,canvas,video,iframe,[contenteditable],[role=button]')
  if(controlInterno&&controlInterno!==e)return
  cancelarGesto?.()
  const temp=new AbortController()
  const on=(obj,n,fn)=>obj.addEventListener(n,fn,{capture:true,passive:false,signal:temp.signal})
  const punto=tactil?ev.touches[0]:ev
  const x0=punto.clientX,y0=punto.clientY
  let x=x0,y=y0,activo=false,moviendo=false,frame,fin
  const g=etiquetas(),host=e.closest('dialog')||document.body
  const flotante=nodo('div','ec-flota',g[1]),marca=nodo('div','ec-marca')
  let scroll=e.parentElement
  while(scroll&&scroll!==document.body&&!(/auto|scroll/.test(getComputedStyle(scroll).overflowY)&&scroll.scrollHeight>scroll.clientHeight))scroll=scroll.parentElement
  if(!scroll||scroll===document.body)scroll=document.scrollingElement
  const pagina=scroll===document.scrollingElement
  function situar(){
   const w=flotante.offsetWidth,h=flotante.offsetHeight
   let top=y>h+44?y-h-32:y+26
   if(marca.isConnected){
    const linea=parseFloat(marca.style.top)
    if(linea>=top-8&&linea<=top+h+8)top=linea>h+16?linea-h-10:linea+12
   }
   flotante.style.transform='translate('+Math.max(6,Math.min(innerWidth-w-6,x-w/2))+'px,'+top+'px)'
  }
  const timer=setTimeout(()=>{
   if(!e.isConnected||!e.getClientRects().length)return cancelar()
   activo=true
   e.classList.add('ec-presa')
   host.append(flotante)
   situar()
  },430)
  function dibujar(){
   if(!e.isConnected||!e.getClientRects().length)return cancelar()
   const zona=pagina?{top:0,bottom:innerHeight}:scroll.getBoundingClientRect()
   const borde=Math.min(78,(zona.bottom-zona.top)*.2)
   const dy=y>zona.bottom-borde?y-zona.bottom+borde:y<zona.top+borde?y-zona.top-borde:0
   if(dy)scroll.scrollTop+=Math.max(-15,Math.min(15,dy*.28))
   // Mantener el DOM intacto hasta soltar conserva enlaces, formularios y carruseles.
   let mejor=Infinity
   fin=null
   for(const b of lista){
    for(const n of b.els){
     const r=n.getBoundingClientRect()
     if(!r.width||!r.height)continue
     const dist=Math.hypot(Math.max(0,r.left-x,x-r.right),Math.max(0,r.top-y,y-r.bottom))
     if(dist>=mejor)continue
     mejor=dist
     fin=b===item?null:{b,r}
    }
   }
   if(fin){
    const {b,r}=fin
    const a=e.getBoundingClientRect()
    const mismaFila=Math.abs(r.top-a.top)<8
    fin.despues=mismaFila?r.left>a.left:r.top>a.top
    const rects=b.els.map(n=>n.getBoundingClientRect()).filter(v=>v.height)
    const limite=fin.despues?rects.at(-1):rects[0]
    const linea=Math.max(4,Math.min(innerHeight-9,(fin.despues?limite.bottom:limite.top)-2))
    Object.assign(marca.style,{left:limite.left+'px',width:limite.width+'px',top:linea+'px'})
    if(!marca.isConnected)host.append(marca)
   }else marca.remove()
   const label=fin?item.nombre()+' → '+g[fin.despues?11:10]+' '+fin.b.nombre():item.nombre()
   if(flotante.textContent!==label)flotante.textContent=label
   situar()
   frame=requestAnimationFrame(dibujar)
  }
  function mover(evt){
   if(tactil&&evt.touches.length!==1)return cancelar()
   const p=tactil?evt.touches[0]:evt
   x=p.clientX;y=p.clientY
   const distancia=Math.hypot(x-x0,y-y0)
   if(!activo){if(distancia>9)cancelar();return}
   if(evt.cancelable)evt.preventDefault()
   if(!moviendo&&distancia>9){moviendo=true;dibujar()}
  }
  function cancelar(){
   clearTimeout(timer)
   cancelAnimationFrame(frame)
   temp.abort()
   cancelarGesto=null
   e.classList.remove('ec-presa')
   flotante.remove();marca.remove()
  }
  function soltar(evt){
   if(!activo){cancelar();return}
   if(evt.cancelable)evt.preventDefault()
   cancelar()
   if(!e.isConnected)return
   // El ratón aún puede generar un clic sobre la tarjeta al levantarlo.
   const evitar=click=>{
    if(click.detail&&e.contains(click.target)){click.preventDefault();click.stopImmediatePropagation()}
   }
   window.addEventListener('click',evitar,true)
   setTimeout(()=>window.removeEventListener('click',evitar,true),360)
   if(!moviendo)opciones(item.id)
   else if(fin)cambiar(item.id,fin.b.id,fin.despues)
  }
  cancelarGesto=cancelar
  on(window,tactil?'touchmove':'pointermove',mover)
  on(window,tactil?'touchend':'pointerup',soltar)
  on(window,tactil?'touchcancel':'pointercancel',cancelar)
  on(window,'blur',ev=>{if(ev.target===window)cancelar()})
  on(window,'keydown',k=>{if(k.key==='Escape')cancelar()})
  on(window,'pointerdown',cancelar)
  on(window,'scroll',()=>{if(!activo)cancelar()})
  on(e,'contextmenu',evt=>{if(tactil||activo)evt.preventDefault()})
  on(e,'dragstart',evt=>evt.preventDefault())
  on(e,'selectstart',evt=>evt.preventDefault())
 }
 e.addEventListener('pointerdown',empezar,{signal})
 e.addEventListener('touchstart',empezar,{signal,passive:false})
}
const instancias=new WeakMap()
function instalar(root,tipo,lista,ancla){
 if(!lista.length||instancias.get(root)?.isConnected)return
 const key='ec.bloques.1.'+tipo
 const inicio=tipo==='inicio'
 const ids=lista.map(x=>x.id)
 const porId=new Map(lista.map(x=>[x.id,x]))
 const edit=boton(textos()[0],abrir,'ec-edit')
 const barra=nodo('div','ec-barra')
 barra.append(nodo('small','ec-ayuda',etiquetas()[0]),edit)
 instancias.set(root,barra)
 ancla.before(barra)

 function aplicar(){
  const {order,hidden}=cargar(key)
  const orden=[...new Set([...order.filter(id=>porId.has(id)),...ids])]
  const activo=!!(order.length||hidden.length)
  if(inicio)root.classList.toggle('ec-grid',activo)
  let previo=barra
  orden.forEach((id,i)=>{
   for(const e of porId.get(id).els){
    e.classList.toggle('ec-off',hidden.includes(id))
    if(inicio){
     if(activo)e.style.setProperty('--ec-pos',i+1)
     else e.style.removeProperty('--ec-pos')
    }else{
     if(previo.nextElementSibling!==e)previo.after(e)
     previo=e
    }
   }
  })
  return orden
 }
 function persistir(v){
  memoria.set(key,v)
  try{
   if(v.order.length||v.hidden.length)localStorage.setItem(key,JSON.stringify(v))
   else localStorage.removeItem(key)
   return true
  }catch{return false}
 }
 function estado(orden,ocultos){
  return {order:[...orden,...cargar(key).order.filter(id=>!porId.has(id))],hidden:[...ocultos]}
 }
 function destino(id){
  const e=porId.get(id).els.find(n=>n.getClientRects().length)
  if(!e)return
  e.scrollIntoView({block:'nearest',behavior:'instant'})
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   e.animate([{outline:'3px solid #f24762',outlineOffset:'-3px'},{outline:'3px solid transparent',outlineOffset:'-3px'}],{duration:900})
 }
 function cambiar(id,otro,despues=false){
  const previo=cargar(key),orden=aplicar(),ocultos=new Set(previo.hidden)
  if(!otro)ocultos.add(id)
  else{
   if(id===otro||!orden.includes(otro))return
   orden.splice(orden.indexOf(id),1)
   orden.splice(orden.indexOf(otro)+Number(despues),0,id)
   if(orden.every((v,i)=>v===previo.order[i]))return
  }
  const v=estado(orden,ocultos),ok=persistir(v)
  aplicar()
  if(otro)destino(id)
  const g=etiquetas()
  const aviso=nodo('div','ec-revertir',ok?g[otro?7:8]:textos()[15])
  aviso.setAttribute('role','status')
  aviso.append(boton(g[6],()=>{
   aviso.remove()
   if(cargar(key)!==v||!barra.isConnected)return
   persistir(previo);aplicar();destino(id)
  }))
  const host=root.closest('dialog')||document.body
  host.querySelector(':scope>.ec-revertir')?.remove()
  host.append(aviso)
  setTimeout(()=>aviso.remove(),5500)
 }
 function opciones(id){
  const t=textos(),g=etiquetas(),bloque=porId.get(id)
  const visibles=aplicar().filter(k=>!cargar(key).hidden.includes(k))
  const i=visibles.indexOf(id),ultimo=visibles.length-1
  const d=nodo('dialog','ec-sort ec-quick'),top=nodo('section','ec-top'),panel=nodo('div','ec-opciones')
  const titulo=nodo('strong','',bloque.nombre())
  function cerrar(){d.close();d.remove()}
  function accion(icono,nombre,fn,clase='',disabled=false){
   const b=boton(nombre,fn===posiciones?fn:()=>{cerrar();fn()},clase)
   const ico=nodo('i','',icono)
   ico.setAttribute('aria-hidden','true')
   b.prepend(ico)
   b.disabled=disabled
   panel.append(b)
   return b
  }
  function mover(j){cambiar(id,visibles[j],j>i)}
  function posiciones(){
   titulo.textContent=g[4]
   panel.replaceChildren()
   visibles.forEach((k,j)=>accion(String(j+1),porId.get(k).nombre(),()=>mover(j),'ec-wide ec-posicion',j===i))
   panel.querySelector('button:not(:disabled)')?.focus()
  }
  top.append(titulo,boton(t[0],()=>{cerrar();abrir()}))
  accion('↑',t[7],()=>mover(i-1),'',!i)
  accion('↓',t[8],()=>mover(i+1),'',i===ultimo)
  accion('⤒',g[2],()=>mover(0),'',!i)
  accion('⤓',g[3],()=>mover(ultimo),'',i===ultimo)
  accion('⠿',g[4],posiciones,'ec-wide ec-done',!ultimo)
  accion('−',t[4],()=>cambiar(id),'ec-wide ec-hide')
  d.setAttribute('aria-label',bloque.nombre())
  d.append(top,panel,boton(g[5],cerrar))
  d.onclose=()=>d.remove()
  d.onclick=e=>{
   const r=d.getBoundingClientRect()
   if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))cerrar()
  }
  document.body.append(d)
  d.showModal()
 }
 for(const item of lista)for(const e of item.els){
  e.dataset.ecBloque=item.id
  activar(e,item,lista,opciones,cambiar)
 }
 aplicar()
 function abrir(){
  const t=textos(),d=nodo('dialog','ec-sort'),top=nodo('section','ec-top'),body=nodo('div',''),aviso=nodo('small','')
  let orden=aplicar(),ocultos=new Set(cargar(key).hidden)
  function guardar(reset=false){
   const v=reset?{order:[],hidden:[]}:estado(orden,ocultos)
   if(!persistir(v))aviso.textContent=t[15]
   orden=aplicar()
   if(reset)ocultos.clear()
  }
  top.append(nodo('strong','',t[0]),boton(t[1],()=>{d.close();d.remove()},'ec-done'))
  d.setAttribute('aria-label',t[0])
  d.append(top,nodo('small','ec-ayuda',etiquetas()[9]),body,aviso,boton(t[2],()=>{guardar(true);pintar();body.scrollTop=0}))
  d.onclose=()=>{d.remove();edit.focus({preventScroll:true})}
  document.body.append(d)
  function pintar(){
   body.replaceChildren()
   const visibles=orden.filter(id=>!ocultos.has(id))
   function fila(id,oculto){
    const row=nodo('div','ec-row'),nombre=porId.get(id).nombre()
    row.dataset.key=id
    const handle=nodo(oculto?'strong':'span','',nombre)
    row.append(handle)
    if(!oculto){
     handle.title=t[6]
     handle.onpointerdown=e=>arrastrar(e,row,body,()=>{
      orden=[...body.querySelectorAll('span')].map(h=>h.parentNode.dataset.key).concat(orden.filter(k=>ocultos.has(k)))
      guardar();pintar()
     },pintar)
     for(const delta of [-1,1]){
      const otro=visibles[visibles.indexOf(id)+delta]
      const b=boton(delta<0?'↑':'↓',()=>{
       const a=orden.indexOf(id),b=orden.indexOf(otro)
       ;[orden[a],orden[b]]=[otro,id]
       guardar();pintar()
       body.querySelector('[data-key="'+id+'"]').scrollIntoView({block:'nearest'})
      })
      b.disabled=!otro
      b.setAttribute('aria-label',t[delta<0?7:8]+' · '+nombre)
      row.append(b)
     }
    }
    const b=boton(t[oculto?5:4],()=>{
     oculto?ocultos.delete(id):ocultos.add(id)
     guardar();pintar()
    })
    b.setAttribute('aria-label',b.textContent+' · '+nombre)
    row.append(b);body.append(row)
   }
   visibles.forEach(id=>fila(id,false))
   const fuera=orden.filter(id=>ocultos.has(id))
   if(fuera.length)body.append(nodo('h4','',t[3]))
   fuera.forEach(id=>fila(id,true))
  }
  pintar();d.showModal()
 }
}
function arrastrar(ev,row,body,fin,pintarDeNuevo){
 if(!ev.isPrimary||ev.button!==0)return
 ev.preventDefault()
 const h=ev.currentTarget
 h.setPointerCapture(ev.pointerId)
 row.classList.add('ec-drag')
 let y=ev.clientY,frame
 h.onpointermove=e=>{y=e.clientY}
 function mover(){
  if(!body.isConnected||!h.hasPointerCapture(ev.pointerId))return
  const r=body.getBoundingClientRect()
  body.scrollTop+=y<r.top+28?-7:y>r.bottom-28?7:0
  const rows=[...body.querySelectorAll('span')].map(e=>e.parentNode)
  const pos=rows.map(e=>e.getBoundingClientRect().top)
  const i=rows.indexOf(row)
  const j=rows.findIndex((e,k)=>y<pos[k]+e.offsetHeight)
  const dest=j<0?rows.length-1:j
  if(dest!==i){
   const target=rows[dest]
   if(dest<i)target.before(row)
   else target.after(row)
   h.setPointerCapture(ev.pointerId)
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    rows.forEach((e,k)=>{
     if(e===row)return
     const dy=pos[k]-e.getBoundingClientRect().top
     if(dy)e.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:120})
    })
  }
  frame=requestAnimationFrame(mover)
 }
 h.onpointercancel=()=>{cancelAnimationFrame(frame);row.classList.remove('ec-drag');pintarDeNuevo()}
 h.onpointerup=()=>{cancelAnimationFrame(frame);fin()}
 frame=requestAnimationFrame(mover)
}
function inicio(root){
 const q=s=>root.querySelector(s),hero=q('.hero')
 if(!hero||!q('.mos')||!q('#diaria'))return
 const lista=[]
 function add(id,sel,label,extra){
  const e=q(sel)
  if(e)lista.push({id,els:[e,extra&&q(extra)].filter(Boolean),nombre:()=>label||e.querySelector('h3,h2')?.textContent.trim()||id})
 }
 const t=textos()
 add('diaria','#diaria',t[9])
 add('equipo','.hero',t[10])
 add('atajos','.pc7',t[11])
 add('comunidad','#i-comunidad')
 add('cartas','#i-cartas')
 add('torneo','.mos>.to1',t[12])
 add('dano','.mos>.cue')
 add('noticias','#notInicio',t[13])
 add('meta','#i-meta','Meta')
 add('set','.mos>.pap',({es:'Set destacado',en:'Featured set',it:'Set in evidenza',fr:'Set à la une',pt:'Set em destaque',ja:'注目の型',de:'Set im Fokus',ko:'추천 세트',zh:'精選配置'})[document.documentElement.lang.split('-')[0]])
 add('ayuda','.mos>.ayu')
 add('videos','.rotar',null,'#i-videos')
 add('canales','#i-canales',t[14])
 add('directos',':scope>.box:has(#i-perfiles)')
 instalar(root,'inicio',lista,q('.accesosInicio')||hero)
}
function revisar(){
 const root=document.getElementById('in')
 if(root&&!instancias.get(root)?.isConnected)inicio(root)
 const an=document.querySelector('#an-foto')
 const extra=an?.parentNode.querySelector(':scope>.em-analisis')
 if(extra&&!extra.dataset.ecListo){
  extra.dataset.ecListo='1'
  instancias.get(an.parentNode)?.remove()
 }
 if(an&&!instancias.get(an.parentNode)?.isConnected){
  const lista=['an-foto','an-arr','an-amz','an-vel','an-tip','an-comp'].map(id=>document.getElementById(id)).filter(Boolean).map(e=>({id:e.id,els:[e],nombre:()=>e.querySelector('h3,summary')?.textContent.trim()||e.id}))
  if(extra)lista.unshift({id:'cobertura',els:[extra],nombre:()=>extra.querySelector('h3,h2')?.textContent||'Meta'})
  instalar(an.parentNode,'analisis',lista,extra||an)
 }
 for(const p of document.querySelectorAll('.mt-profile')){
  if(instancias.has(p))continue
  const t=MetaIdioma(Intl.getCanonicalLocales(document.documentElement.lang)[0])
  const lista=[]
  for(const e of p.querySelectorAll(':scope>.mt-stat')){
   const nombre=()=>e.querySelector('h4').textContent
   const id=['objetos','habilidad','naturaleza','movimientos','puntos','socios'].find(k=>t[k]===nombre())
   if(id)lista.push({id,els:[e],nombre})
  }
  if(lista.length)instalar(p,'ficha',lista,lista[0].els[0])
 }
}
let pendiente=false
new MutationObserver(cambios=>{
 if(pendiente||!cambios.some(c=>[...c.addedNodes].some(n=>n.nodeType===1&&(n.matches('#diaria,.hero,.em-analisis,#an-foto,.mt-profile')||n.querySelector('#an-foto,.mt-profile,.accesosInicio')))))return
 pendiente=true
 queueMicrotask(()=>{pendiente=false;revisar()})
}).observe(document.body,{childList:true,subtree:true})
revisar()
