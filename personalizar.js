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
const instancias=new WeakMap()
function instalar(root,tipo,lista,ancla){
 if(!lista.length||instancias.get(root)?.isConnected)return
 const key='ec.bloques.1.'+tipo
 const inicio=tipo==='inicio'
 const ids=lista.map(x=>x.id)
 const porId=new Map(lista.map(x=>[x.id,x]))
 const edit=boton(textos()[0],abrir,'ec-edit')
 instancias.set(root,edit)
 ancla.before(edit)
 function aplicar(){
  const {order,hidden}=cargar(key)
  const orden=[...new Set([...order.filter(id=>porId.has(id)),...ids])]
  const activo=!!(order.length||hidden.length)
  if(inicio)root.classList.toggle('ec-grid',activo)
  let previo=edit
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
 aplicar()
 function abrir(){
  const t=textos(),d=nodo('dialog','ec-sort'),top=nodo('section','ec-top'),body=nodo('div',''),aviso=nodo('small','')
  let orden=aplicar(),ocultos=new Set(cargar(key).hidden)
  function guardar(reset=false){
   const v=reset?{order:[],hidden:[]}:{order:[...orden,...cargar(key).order.filter(id=>!porId.has(id))],hidden:[...ocultos]}
   memoria.set(key,v)
   try{reset?localStorage.removeItem(key):localStorage.setItem(key,JSON.stringify(v))}catch{aviso.textContent=t[15]}
   orden=aplicar()
   if(reset)ocultos.clear()
  }
  top.append(nodo('strong','',t[0]),boton(t[1],()=>{d.close();d.remove()},'ec-done'))
  d.setAttribute('aria-label',t[0])
  d.append(top,body,aviso,boton(t[2],()=>{guardar(true);pintar();body.scrollTop=0}))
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
     })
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
function arrastrar(ev,row,body,fin){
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
 h.onpointercancel=h.onpointerup=()=>{cancelAnimationFrame(frame);fin()}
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
