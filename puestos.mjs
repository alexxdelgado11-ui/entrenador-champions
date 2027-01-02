import {labels} from './puestos-i18n.mjs'
const languages=['es','en','pt-br','fr','it','de','ja','ko','zh-tw']
const enabled=true
const session=()=>JSON.parse(localStorage.getItem('ec-sesion-editor')||'null')
async function rpc(accion,clave=null,datos=null){
 const key='sb_publishable_PcLDOZoHf40piFpRFZ6rpg_APqmDTdY'
 const token=session()?.access_token
 const fn=accion==='submit'&&datos?.resultado?'ec_resultado':'ec_aportar'
 const r=await fetch('https://rffkbjbnfpkteacbilpo.supabase.co/rest/v1/rpc/'+fn,{
  method:'POST',headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
  body:JSON.stringify({accion,clave,datos}),signal:AbortSignal.timeout(10000)})
 if(!r.ok)throw Error(r.status)
 return r.json()
}
export async function montar(root,e,{LG,P,TY,nom,ficha,esc,dex,puente,finales}){
 const t=(labels[LG.split('-')[0]]||labels.en).split('|')
 if(!document.getElementById('estilo200')){
  const link=document.createElement('link')
  link.id='estilo200';link.rel='stylesheet';link.href=new URL('puestos.css',import.meta.url)
  document.head.append(link)
 }
 const html=(tag,markup='',cls='')=>{
  const n=document.createElement(tag);n.className=cls;n.innerHTML=markup;return n
 }
 const wrap=html('details'),head=html('summary',esc(finales||t[0])),status=html('div','','status')
 status.setAttribute('role','status')
 wrap.append(head,status);root.append(wrap)
 const btn=(name,fn,cls='')=>{
  const b=html('button',name,cls);b.type='button'
  b.onclick=async()=>{b.disabled=true;try{await fn(b)}catch{status.textContent=t[24];b.textContent=t[24]}finally{b.disabled=false}}
  return b
 }
 const event=e.nombre,reg=e.reg
 const [reportar,revision]=({
  es:'Enviar mi resultado|Tu apodo, puesto y equipo se publicarán tras la revisión.',
  en:'Submit my result|Your nickname, rank and team will be published after review.',
  fr:'Envoyer mon résultat|Ton pseudo, ton classement et ton équipe seront publiés après vérification.',
  it:'Invia il mio risultato|Nome di gioco, posizione e squadra saranno pubblicati dopo la verifica.',
  pt:'Enviar meu resultado|Seu apelido, posição e equipe serão publicados após a revisão.',
  de:'Ergebnis einreichen|Spielername, Platz und Team werden nach Prüfung veröffentlicht.',
  ja:'結果を送信|確認後にプレイヤー名、順位、チームを公開します。',
  ko:'결과 제출|검토 후 닉네임, 순위, 팀이 공개됩니다.',
  zh:'提交我的成績|審核後會公布暱稱、排名與隊伍。'
 }[LG.split('-')[0]]||'Submit my result|Subject to review').split('|')
 const maximo=Number(e.jugadores)||9999999
 let a
 try{
  a=(await (await fetch(new URL('puestos.json',import.meta.url),{cache:'no-cache'})).json()).find(x=>x.event===event&&x.reg===reg)
 }catch{status.textContent=t[24];return}
 if(!root.isConnected)return
 a??={rows:[],format:e.formato||'VGC',date:e.fecha}
 const format=a.format
 const valid=m=>Array.isArray(m)&&m.length===6&&new Set(m).size===6&&m.every(k=>Object.hasOwn(P,k))
 const rows=a.rows.filter(r=>Number.isInteger(r.rank)&&r.rank>0&&r.rank<=200).map(r=>{
  const eq=r.team&&puente?.equipo(r.team)
  return {...r,mons:eq?eq.m.map(x=>x.s):r.mons}
 }).sort((x,y)=>Number(valid(y.mons))-Number(valid(x.mons))||x.rank-y.rank)
 const total=rows.filter(r=>valid(r.mons)).length
 head.textContent+=' · '+total+' / '+rows.length
 const fuentes=html('div','','bar')
 for(const [titulo,url] of [['Victory Road',a.source],['GameWith',a.teamsSource]]){
  if(!url)continue
  try{
   const u=new URL(url)
   if(u.protocol!=='https:')continue
   const link=html('a',esc(u.hostname.includes('gamewith.jp')||u.hostname.includes('victoryroad.pro')?titulo:u.hostname)+' ↗','bt')
   link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';fuentes.append(link)
  }catch{}
 }
 const meta=html('small',esc(new Date(a.date).toLocaleDateString(LG,{timeZone:'UTC'}))+' · '+t[32]+' '+total+' / '+rows.length)
 const options=values=>values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('')
 const langOptions=languages.map(v=>'<option value="'+v+'">'+esc(new Intl.DisplayNames([LG],{type:'language'}).of(v))+'</option>').join('')
 const filters=html('div','<input type="search" aria-label="'+t[5]+'" placeholder="'+t[5]+'"><div class="bar">'+[format,reg,0].map((x,i)=>'<label>'+t[[27,28,6][i]]+'<select><option value="">'+t[7]+'</option>'+(x?options([x]):langOptions)+'</select></label>').join('')+'</div><label><span><input style="width:auto;min-height:auto" type="checkbox"> '+t[32]+'</span></label>','filters')
 const [f,g,l]=filters.querySelectorAll('select'),[q,full]=filters.querySelectorAll('input')
 const results=html('div','','results'),formBox=html('div'),mine=html('div'),actions=html('div','','bar')
 let community=[],limit=8
 const muted=new Set(JSON.parse(localStorage.getItem('ec200-muted')||'[]'))
 const remember=()=>localStorage.setItem('ec200-muted',JSON.stringify([...muted]))
 const six=(mons,action)=>{
  const strip=html('div','','six')
  mons.forEach((s,i)=>{
   const b=btn(ficha(P[s],32,false),()=>action(s,i))
   b.title=nom(s);b.setAttribute('aria-label',nom(s));strip.append(b)
  })
  return strip
 }
 function notes(r){
  const n=html('div','','notes')
  const targets=r.mons.map(s=>btn(esc(nom(s)),()=>dex(s)))
  n.append(six(r.mons,(_,i)=>targets[i].scrollIntoView({block:'nearest'})))
  const text=value=>{
   const p=html('p')
   const names=r.mons.flatMap(s=>[nom(s),P[s].n,s].filter(Boolean).map(name=>[name,s])).sort((a,b)=>b[0].length-a[0].length)
   let rest=value||''
   while(rest){
    const lower=rest.toLowerCase()
    const hit=names.map(([name,s])=>[lower.indexOf(name.toLowerCase()),name,s]).filter(v=>v[0]>=0).sort((a,b)=>a[0]-b[0])[0]
    if(!hit){p.append(rest);break}
    const [i,name,s]=hit
    const hint=html('small',esc(nom(s)+' · '+P[s].t.map(k=>TY[k][0]).join(' / ')));hint.hidden=true
    p.append(rest.slice(0,i),btn(esc(nom(s)),()=>hint.hidden=!hint.hidden),hint)
    rest=rest.slice(i+name.length)
   }
   return p
  }
  n.append(text(r.body))
  targets.forEach((b,i)=>n.append(b,text(r.notes[i]||t[1])))
  return n
 }
 function card(r){
  const article=html('article','<strong>#'+r.rank+' · '+esc(r.player||t[1])+'</strong><small>'+t[36]+' '+(r.score==null?t[1]:r.score.toLocaleString(LG,{minimumFractionDigits:1}))+' · '+esc(reg)+' · '+esc(format)+'</small>')
  const bar=html('div','','bar')
  const copy=value=>btn(t[2],async b=>{await navigator.clipboard.writeText(value);b.textContent=t[37]})
  if(valid(r.mons)){
   article.append(six(r.mons,dex))
   bar.append(copy(r.mons.map(s=>P[s].n).join('\n\n')),btn(t[3],async b=>{await puente.guardar(r,reg);b.textContent=t[22]},'primary'))
  }else {if(r.mons?.length>0&&r.mons.every(s=>Object.hasOwn(P,s)))article.append(six(r.mons,dex));article.append(html('small','Pokémon · '+t[1]))}
  if(r.code)article.append(html('div','ID · '+esc(r.code)+' ','bar')),article.lastChild.append(copy(r.code))
  else article.append(html('small','ID · '+t[1]))
  if(valid(r.mons))article.append(html("small",({es:'Objetos, movimientos y reparto',fr:'Objets, capacités et répartition',de:'Items, Attacken und Verteilung',it:'Strumenti, mosse e distribuzione',pt:'Itens, golpes e distribuição',zh:'道具、招式與配點',ko:'도구, 기술 및 분배',ja:'持ち物・技・配分'}[LG.split('-')[0]]||'Items, moves and spreads')+' · '+t[1]))
  if(r.autor){
   if(r.resultado)article.append(html('small',t[29]))
   else {
   const info=html('details','<summary>'+t[29]+' · '+esc(r.lang)+'</summary>')
   info.append(notes(r));article.append(info)
   }
   bar.append(btn(t[16],async b=>{
    if(!session())return b.textContent=t[19]
    if(confirm(t[16]+'?')){await rpc('report',r.id);b.textContent='✓'}
   }),btn(t[17],()=>{muted.add(r.autor);remember();render()}))
  }else bar.append(btn(t[4],()=>editor(r)))
  article.append(bar)
  return article
 }
 function render(){
  const needle=q.value.trim().toLowerCase()
  const confirmados=new Set(community.filter(x=>x.resultado).map(x=>x.rank+'|'+x.player.trim().toLowerCase()))
  const list=[...community,...rows.filter(x=>!confirmados.has(x.rank+'|'+String(x.player).trim().toLowerCase())||valid(x.mons))].sort((a,b)=>a.rank-b.rank).filter(r=>!muted.has(r.autor)&&(!l.value||l.value===r.lang)&&(!f.value||f.value===(r.format||format))&&(!g.value||g.value===reg)&&(!full.checked||valid(r.mons))&&[r.player,r.code,r.rank,...(valid(r.mons)?r.mons.flatMap(s=>[s,nom(s),P[s].n]):[])].join(' ').toLowerCase().includes(needle))
  results.replaceChildren(...list.slice(0,limit).map(card))
  if(!list.length)results.textContent=t[33]
  if(list.length>limit)results.append(btn(t[23],()=>{limit+=12;render()}))
  unmute.hidden=!muted.size
 }
 filters.oninput=()=>{limit=8;render()}
 const draftPrefix='ec200-draft:'
 for(const k of Object.keys(localStorage).filter(k=>k.startsWith(draftPrefix))){
  try{if(!(JSON.parse(localStorage[k]).until>Date.now()))localStorage.removeItem(k)}catch{localStorage.removeItem(k)}
 }
 function editor(seed={},id=null,rapido=!!seed.resultado){
  const key=draftPrefix+(rapido?'resultado:':'')+JSON.stringify([session()?.user?.id||'guest',event,reg,id||seed.id||seed.rank||0])
  const saved=JSON.parse(localStorage.getItem(key)||'null')
  const data=saved?.until>Date.now()?saved.value:seed
  const form=html('form','<strong>'+esc(rapido?reportar:t[4])+' · '+esc(event)+'</strong><small>'+t[21]+' · '+t[34]+'</small>')
  const field=(title,type,value,max)=>{
   const label=html('label',title)
   const el=html(type==='textarea'?'textarea':type==='select'?'select':'input')
   if(type==='select')el.innerHTML=langOptions
   else if(type!=='textarea')el.type=type
   if(max)el.maxLength=max
   el.value=value??'';label.append(el);form.append(label);return el
  }
  const rank=field(t[26],'number',data.rank),player=field(t[25],'text',data.player,50)
  rank.min=1;rank.max=rapido?maximo:200
  if(rapido)form.append(html('small',esc(revision)))
  const lang=field(t[6],'select',data.lang||LG.toLowerCase()),code=field('ID','text',data.code,10)
  const body=field(t[8],'textarea',data.body,1800)
  const dict=new Map()
  for(const s of Object.keys(P))for(const name of [P[s].n,nom(s),s].filter(Boolean))dict.set(name.toLowerCase(),s)
  const choices=html('datalist',options([...new Set(Object.keys(P).map(nom))]))
  choices.id='ec200-'+crypto.randomUUID();form.append(choices)
  const fields=Array.from({length:6},(_,i)=>{
   const s=data.mons?.[i]
   const x=field('Pokémon '+(i+1),'text',P[s]?nom(s):s,60)
   x.setAttribute('list',choices.id)
   return [x,field(t[9]+' '+(i+1),'textarea',data.notes?.[i],600)]
  })
  if(rapido)for(const x of [lang,code,body,...fields.map(pair=>pair[1])])x.parentElement.hidden=true
  const read=()=>({...(rapido?{resultado:true}:{}),event,format,reg,rank:+rank.value,player:player.value.trim(),lang:lang.value,code:code.value.trim().toUpperCase(),body:body.value.trim(),mons:fields.map(([x])=>dict.get(x.value.trim().toLowerCase())||x.value),notes:fields.map(([,x])=>x.value.trim())})
  const preview=html('div'),msg=html('small')
  form.oninput=()=>{
   preview.replaceChildren()
   try{localStorage.setItem(key,JSON.stringify({until:Date.now()+2592000000,value:read()}))}catch{msg.textContent=t[24]}
  }
  const check=()=>{
   const r=read()
   if(!valid(r.mons)||(!rapido&&!r.body)||!r.player||!r.lang||!Number.isInteger(r.rank)||r.rank<1||r.rank>Number(rank.max)||r.code&&!/^[A-Z0-9]{10}$/.test(r.code)||/https?:|www\./i.test(JSON.stringify(r))){
    msg.textContent=t[24];return
   }
   msg.textContent=''
   return r
  }
  const submit=btn(t[11],async()=>{
   const value=check()
   if(!value)return
   await rpc('submit',id,value)
   localStorage.removeItem(key);formBox.replaceChildren();status.textContent=t[12];await personal()
  },'primary')
  submit.disabled=!enabled||!session()
  form.onsubmit=ev=>ev.preventDefault()
  form.append(msg,btn(t[10],()=>{
   const r=check()
   if(r)preview.replaceChildren(html('b','#'+r.rank+' · '+esc(r.player)),rapido?six(r.mons,dex):notes(r))
  }),preview,submit,html('small',!enabled?t[20]:!session()?t[19]:''),
  btn(t[15],()=>{if(confirm(t[35]+'?')){localStorage.removeItem(key);formBox.replaceChildren()}}),
  btn('×',()=>formBox.replaceChildren()))
  formBox.replaceChildren(form);form.scrollIntoView({block:'start'})
 }
 async function personal(){
  mine.replaceChildren()
  if(!enabled||!session())return
  for(const item of await rpc('mine')){
   const r=item.ficha
   if(r.event!==event||r.reg!==reg)continue
   const line=html('div',esc(r.player)+' · '+t[{review:12,withdrawn:30,rejected:31}[item.estado]],'bar')
   line.append(btn(t[13],()=>editor(r,item.id)))
   for(const action of item.estado==='review'?['withdraw','delete']:['delete']){
    line.append(btn(t[action==='delete'?15:14],async()=>{
     if(confirm(t[35]+'?')){await rpc(action,item.id);formBox.replaceChildren();await personal()}
    }))
   }
   mine.append(line)
  }
 }
 const unmute=btn(t[18],()=>{muted.clear();remember();render()})
 actions.append(btn(reportar,()=>editor({},null,true),'primary'),btn(t[4],()=>editor()),unmute)
 wrap.append(meta,fuentes,filters,actions,formBox,mine,results)
 render()
 if(enabled)wrap.ontoggle=async()=>{
  if(!wrap.open)return
  try{
   const next=[]
   for(let offset=0;offset<=10000;offset+=40){
    const page=await rpc('list',null,{event,reg,offset})
    if(!wrap.open||!root.isConnected)return
    for(const {autor,id,ficha:r} of page)if(valid(r.mons)&&r.event===event&&r.reg===reg&&Number.isInteger(r.rank)&&r.rank>=1&&r.rank<=(r.resultado?maximo:200)&&typeof r.player==='string')
     next.push({...r,id,autor,team:null,score:rows.find(x=>x.rank===r.rank)?.score})
    if(page.length<40)break
   }
   community=next;render();if(session())await personal()
  }catch{status.textContent=t[20]}
 }
}
