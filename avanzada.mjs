import {muestra} from './equipo-meta-calculos.mjs?v=3'
import {textos} from './av-textos.mjs'
const css=document.createElement('link')
css.rel='stylesheet'
css.href=new URL('./avanzada.css?v=1',import.meta.url)
document.head.append(css)
const vistas={puntos,matriz,azar,tipos,velocidad,replica,pdf,tema}
const campo=K=>({A:K.lado(),B:K.lado(),w:'',t:''})
const ataques=(x,K)=>x.m.filter(k=>K.D.moves[k]&&K.D.moves[k].c!=='-')
function impacto(a,d,k,K){
 const f=campo(K)
 return K.golpesDuelo(K.ladoDuelo(a,f.A),K.ladoDuelo(d,f.B),k,f,1)
}
export function minimo(x,y,k,meta,K){
 const aguanta=meta===0,rapido=meta===2
 const def=K.D.moves[k]?.c==='P'||['psyshock','psystrike','secretsword'].includes(k)?2:4
 const of=k==='bodypress'?2:K.D.moves[k]?.c==='P'?1:3
 const f=campo(K),vel=K.velo(y,f,f.B)
 // Se prueban las sumas por orden. En defensa se recorren todos los repartos PS/Def.
 for(let total=0;total<=(aguanta?64:32);total++){
  for(let hp=aguanta?Math.max(0,total-32):0;hp<=(aguanta?Math.min(32,total):0);hp++){
   const p=[hp,0,0,0,0,0]
   p[rapido?5:aguanta?def:of]=total-hp
   const z={...x,p}
   if(rapido){
    const v=K.velo(z,f,f.A)
    if(v>vel)return {p,total,info:v+' > '+vel}
    continue
   }
   const [a,d]=aguanta?[y,z]:[z,y]
   const r=K.golpe(a,d,k,f,true)
   if(!r||(!aguanta&&r.l<r.ps))continue
   if(aguanta&&r.h>=r.ps||!aguanta){
    const g=impacto(a,d,k,K)
    if(!g||g.prob!==(aguanta?0:100))continue
   }
   return {p,total,info:r.l+'–'+r.h+' / '+r.ps+' · KO '+(aguanta?0:100)+'%'}
  }
 }
}
function puntos({K,T,S,X,Y,sel,nom,btn,meta,fmt}){
 const opciones=[T.aguanta,T.ko,T.gana]
 const i=+S.goal||0
 const lista=[...X,...Y.slice(0,10)]
 const x=lista[S.x]||lista[0],y=Y[S.y]||Y[0]
 if(!x||!y)return T.sin
 const moves=ataques(i===0?y:x,K),k=moves.includes(S.move)?S.move:moves[0]
 const r=(i===2||k)&&minimo(x,y,k,i,K)
 const names=K.KE
 S.copy=r&&K.sdTxt({mons:[{...x,p:r.p}]})
 const out=r?`<b class="av-ok">${T.puntos} · ${r.total}</b><div class="av-points">${r.p.map((p,j)=>'<span>'+K.esc(names[j])+'<strong>'+p+'</strong></span>').join('')}</div>
 <div>${r.info} · ${T.libre} ${66-r.total}</div>${btn('copy',T.copia)}`:'<b>'+(i!==2&&!k?T.ninguno:T.imposible)+'</b>'
 return `<div class="av-out" role="status">${out}<small>${T.base}</small></div>
 <div class="av-grid">${sel('goal',T.objetivo,opciones)}
 ${sel('x',T.mio,lista.map((m,j)=>(j<X.length?'':T.ejemplo+' · ')+nom(m)))}
 ${sel('y',T.rival,Y.map(nom))}
 ${i===2?'':sel('move',T.ataque,moves.map(K.mov),moves,k)}</div>
 <small>${meta}</small>`
}
export function abrir(z,K){
 const {esc,nomx,U}=K,T=textos(K.LG)
 const S=U.avanzada??={tab:''}
 const nom=x=>nomx(x)
 const sel=(id,label,items,keys=items.map((_,i)=>i),val=S[id]??keys[0])=>
  `<label>${label}<select data-av="${id}">${items.map((t,i)=>`<option value="${esc(String(keys[i]))}"${String(val)===String(keys[i])?' selected':''}>${esc(String(t))}</option>`).join('')}</select></label>`
 const btn=(id,t)=>`<button type="button" data-avb="${id}">${t}</button>`
 const fmt=v=>v.toLocaleString(K.loc(),{maximumFractionDigits:2})
 z.className='avc'
 z.dataset.nt=''
 const tabs=Object.keys(vistas)
 function pinta(){
  const tab=S.tab
  z.innerHTML=`<div class="av-tools"><select data-av="tab" aria-label="${T.inicio}"><option value="">${T.inicio}</option>${tabs.map(k=>'<option value="'+k+'"'+(tab===k?' selected':'')+'>'+T[k]+'</option>').join('')}</select>${tab?'<button type="button" data-avb="close" aria-label="'+esc(K.tr('Cerrar'))+'">×</button>':''}</div><section></section>`
  if(!tab)return
  const zona=z.querySelector('section')
  zona.textContent='…'
  const depende=!['tema','pdf','azar'].includes(tab)
  const listo=depende?K.conEquipos:fn=>fn()
  listo(()=>{
   if(!zona.isConnected)return
   const d=depende?muestra(K):{rivales:[],filas:[],total:0},Y=d.rivales.slice().sort((a,b)=>b.n-a.n).slice(0,30).map(o=>o.y)
   const X=K.cur()?.mons||[]
   const fecha=d.filas.reduce((a,{e})=>e.fecha>a?e.fecha:a,'')
   const meta=esc([K.M.reg,fecha,T.muestra+' '+fmt(d.filas.length),T.sets+' '+fmt(d.total)].join(' · '))
   const ctx={K,T,S,X,Y,sel,nom,btn,meta,fmt,zona,pinta}
   zona.innerHTML=vistas[tab](ctx)
   ctx.enlaza?.()
  })
 }
 z.onchange=e=>{
  const id=e.target.dataset.av
  if(!id)return
  S[id]=e.target.value
  pinta()
  z.querySelector('[data-av="'+id+'"]')?.focus({preventScroll:true})
 }
 z.onclick=e=>{
  const toggle=e.target.closest('[data-toggle]')?.dataset.toggle
  if(toggle){S[toggle]=!S[toggle];pinta();return}
  const b=e.target.closest('[data-avb]')
  if(!b)return
  const id=b.dataset.avb
  if(id==='copy')return K.alPorta(S.copy,b)
  if(id==='close'){S.tab='';pinta()}
 }
 pinta()
}

function mejor(a,d,K){
 const f=campo(K)
 const r=ataques(a,K).map(k=>K.golpe(a,d,k,f)).filter(r=>r&&!r.na).sort((a,b)=>b.h-a.h||b.l-a.l)[0]
 if(!r)return null
 const g=r.h?impacto(a,d,r.k,K):null
 return {...r,prob:g?.prob??0}
}
// Mismo orden y recálculo del segundo impacto que en «2 contra 1».
function pareja(a,b,d,r,s,K){
 const f=campo(K),A=K.ladoDuelo(a,f.A),B=K.ladoDuelo(b,K.lado()),D=K.ladoDuelo(d,f.B)
 const uno=K.soloDano(K.ataqueDuelo(A,D,r.k,f))
 const dos=K.soloDano(K.ataqueDuelo(B,D,s.k,{...f,A:B.o}))
 const primero=K.salvavidas(D,A),segundo=K.salvavidas(D,B)
 const sv={...primero,baya:Math.min(primero.baya,segundo.baya)}
 const siguiente={...dos,recalcula:(_,p,m,s)=>dos.recalcula(B.ps,p,false,s)}
 const fin=K.finTurno(D,1,f).map(e=>({...e,v:t=>t===2?e.v(1):0}))
 return Duelo.cuenta(Duelo.simula([A.max,D.max],[A.ps,D.ps],0,[[uno,null],[siguiente,null]],fin,[{},sv]),1)
}
function matriz({K,T,S,X,Y,sel,nom,fmt,meta}){
 if(!X.length)return T.mio+' · '+T.ninguno
 const mode=+S.dir||0,pair=mode===2,a=X[S.first??0],b=X[S.second??1]
 const controls='<div class="av-grid">'+sel('dir',T.matriz,[T.haces,T.recibes,T.combo])+(pair?sel('first','1',X.map(nom))+sel('second','2',X.map(nom),undefined,S.second??1):'')+'</div>'
 if(pair&&(!a||!b||a===b))return controls+T.dos
 const ficha=(x,r)=>`<div><b>${K.esc(nom(x))}</b>${r?`<small>${K.esc(K.mov(r.k))}</small><span>${fmt(r.lo)}–${fmt(r.hi)}%</span><strong class="${r.prob===100?mode===1?'av-bad':'av-ok':''}">KO ${Duelo.porcentaje(r.prob)}</strong>`:'—'}</div>`
 const filas=Y.map(y=>{
  let datos
  if(pair){
   const r=mejor(a,y,K),s=mejor(b,y,K),g=r&&s&&pareja(a,b,y,r,s,K)
   datos=ficha(a,r)+ficha(b,s)+(g?`<div><b>${T.combo}</b><span>${r.ps-g.de}–${r.ps-g.iz} / ${r.ps} ${K.KE[0]}</span><strong>KO ${Duelo.porcentaje(g.prob)}</strong></div>`:'')
  }else datos=X.map(x=>ficha(x,mode?mejor(y,x,K):mejor(x,y,K))).join('')
  return `<article><h3>${K.fx(y,32)}${K.esc(nom(y))}</h3><div class="av-matrix">${datos}</div></article>`
 })
 return controls+'<small>'+T.mejor+' · '+meta+'</small>'+(filas.join('')||T.sin)
}

function azar(ctx){
 const {T,K,S,sel,fmt,btn,zona}=ctx
 const e=S.az??={hit:95,crit:24,extra:100,flinch:20}
 const n=+S.turns||3
 function resultado(){
  const p=Azar.todas([e.hit/100,1/e.crit,e.extra/100,e.flinch/100])
  const pct=v=>(v>0&&v<.0001?'<0.01':fmt(v*100))+'%'
  const rows=[[T.todo,p],[T.veces+' · '+n,Azar.alguna(Array(n).fill(p))],[T.faltas,Azar.alguna(Array(n).fill(1/8))],[T.hielo,n>=3?0:.75**n]]
  return rows.map(([l,v])=>'<div class="av-row"><span>'+l+'</span><b>'+pct(v)+'</b></div>').join('')
 }
 const num=(id,label)=>`<label>${label} %<input type="number" inputmode="decimal" min="0" max="100" step="any" value="${e[id]}" data-pct="${id}"></label>`
 ctx.enlaza=()=>{
  const out=zona.querySelector('.av-out')
  zona.oninput=ev=>{
   const el=ev.target,id=el.dataset.pct
   if(!id)return
   if(el.value!==''&&el.validity.valid)e[id]=el.valueAsNumber
   out.innerHTML=[...zona.querySelectorAll('input')].every(x=>x.value!==''&&x.validity.valid)?resultado():'0 – 100 %'
  }
  zona.querySelector('[data-crit]').onchange=ev=>{e.crit=+ev.target.value;out.innerHTML=resultado()}
  zona.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{
   const k=b.dataset.example
   S.az={hit:100*(Azar.precision(k,K.D.moves[k])??1),crit:24,extra:k==='thunderbolt'?10:100,flinch:k==='rockslide'?20:100}
   ctx.pinta()
  })
 }
 return `<div class="av-out" role="status">${resultado()}</div><div class="av-grid">
 ${sel('turns',T.turno,[1,2,3,4,5,6,7,8,9,10],[1,2,3,4,5,6,7,8,9,10],n)}
 ${num('hit',T.acierto)}
 <label>${T.critico}<select data-crit>${[24,8,2,1].map(q=>'<option value="'+q+'"'+(q===e.crit?' selected':'')+'>'+(q===1?'100%':'1 / '+q)+'</option>').join('')}</select></label>
 ${num('extra',T.efecto)}${num('flinch',T.retro)}</div>
 <small>${T.regla}</small><div class="av-grid">${['rockslide','thunderbolt'].map(k=>'<button data-example="'+k+'">'+T.ejemploAz+' · '+K.esc(K.mov(k))+'</button>').join('')}</div>`
}

function tipos({K,T,X,Y,meta,sel,S}){
 const row=(o,name)=>{
  const best=X.flatMap(x=>ataques(x,K).map(k=>({x,k,v:Cruces.multiplica(x,o,k,K)}))).sort((a,b)=>b.v-a.v)[0]
  return {name,best}
 }
 const rivales=Y.map(y=>row({t:K.forma(y).t,h:K.ha(y),i:y.i},K.nomx(y)))
 const tipos=Object.keys(K.TY).map(t=>row({t:[t]},K.TY[t][0]))
 const total=L=>L.filter(r=>r.best?.v>1).length+' / '+L.length
 const lista=L=>L.filter(r=>!+S.blind||!(r.best?.v>1)).map(({name,best:b})=>
  `<div><b>${K.esc(name)}</b>${b?`<strong class="${b.v>1?'av-ok':b.v===1?'':'av-bad'}">×${b.v}</strong><small>${K.esc(K.nomx(b.x))} · ${K.esc(K.mov(b.k))}</small>`:'—'}</div>`).join('')
 return `<div class="av-out"><b>${T.bien} · ${total(rivales)}</b><small>${meta}</small></div>
 ${sel('blind',T.cobertura,[T.tipos,T.leyenda])}
 <div class="av-matrix">${Y.length?lista(rivales):T.sin}</div>
 <h3>${T.cobertura} · ${total(tipos)}</h3><div class="av-matrix">${lista(tipos)}</div>`
}

function velocidad({K,T,X,Y,sel,nom,meta,S}){
 const x=X[S.speed]||X[0]||K.U.a
 const raro=!!S.room
 const check=(id,t)=>`<button data-toggle="${id}" aria-pressed="${!!S[id]}">${t}</button>`
 const calcula=(m,l)=>{
  const q=K.lado()
  q.bo[5]=+S['stage'+l]||0
  q.st=S['para'+l]?'par':''
  q.tw=!!S['tw'+l]
  const i=S['item'+l]||'original'
  const z=i==='original'?m:{...m,i:i==='none'?'':i}
  return {m,z,v:K.velo(z,{w:S.weather||''},q)}
 }
 const v=calcula(x,0).v
 const lista=Y.map(y=>calcula(y,1)).sort((a,b)=>raro?a.v-b.v:b.v-a.v)
 const grupos=[[],[],[]]
 for(const r of lista)grupos[r.v===v?1:(raro?r.v<v:r.v>v)?0:2].push(r)
 const opciones=l=>`<div><b>${l?T.rival:T.mio}</b>${sel('stage'+l,T.niveles,grados,grados,S['stage'+l]??0)}
 ${sel('item'+l,T.normal,[T.normal,K.obj('choicescarf'),K.obj('ironball'),T.sinObj],['original','choicescarf','ironball','none'])}
 <div class="av-grid">${check('tw'+l,K.mov('tailwind'))}${check('para'+l,T.paralisis)}</div></div>`
 const grados=Array.from({length:13},(_,i)=>i-6)
 return `<div class="av-out" role="status"><b>${K.esc(nom(x))} · ${v}</b>
 <span>${T.despues} ${grupos[2].length} · ${T.empate} ${grupos[1].length} · ${T.antes} ${grupos[0].length}</span>
 <small>${T.global} · ${meta}</small></div>
 <div class="av-grid">${sel('speed',T.mio,(X.length?X:[x]).map(nom))}
 ${sel('weather',K.tr('Clima'),[K.tr('Sin clima'),K.mov('raindance'),K.mov('sunnyday'),K.mov('sandstorm'),K.mov('snowscape')],['','Rain','Sun','Sand','Snow'])}
 ${check('room',K.mov('trickroom'))}</div>
 <div class="av-grid av-sides">${opciones(0)}${opciones(1)}</div>
 ${grupos.map((g,i)=>!g.length?'':'<h3>'+[T.antes,T.empate,T.despues][i]+'</h3><div class="av-matrix">'+g.map(({m,z,v})=>'<div><b>'+K.esc(nom(m))+' · '+v+'</b><small>'+K.esc(z.i?K.obj(z.i):T.sinObj)+'</small></div>').join('')+'</div>').join('')}`
}

function replica(ctx){
 const {K,T,S,sel,zona}=ctx
 ctx.enlaza=()=>{
  const input=zona.querySelector('input'),status=zona.querySelector('output')
  const abrir=()=>{
   const id=K.limpiaId(input.value)
   if(!/^[A-Z0-9]{10}$/.test(id)){status.textContent=T.idHint;return}
   const fichas=K.fichasDeId(id)
   const guardados=K.teams.filter(t=>t.codigo&&K.limpiaId(t.codigo)===id)
   if(!fichas.length&&!guardados.length){status.textContent=T.noid;return}
   const e=fichas[0]
   if(fichas.length>1||e?.arch||e?.faltas.some(f=>f.length)||!e&&guardados.length>1){
    status.textContent=T.revisar
    return K.copiaId(id)
   }
   const t=e?K.guardaCo(e)||guardados.find(t=>t.com===e.id&&K.sdTxt(t)===K.sdTxt({mons:e.m.map(K.limpio)})):guardados[0]
   if(!t?.mons.length||t.borrador){status.textContent=T.revisar;return}
   K.U.team=t.id
   K.ls.s('team',t.id)
   Object.assign(K.U,{a:K.limpio(t.mons[0]),b:t.mons[1]?K.limpio(t.mons[1]):null,mv:0,mb:0,f2:null})
   K.U.avanzada={tab:S.target==='equipo'||S.target==='analisis'?'':'matriz'}
   K.ir(S.target||'dano')
  }
  input.oninput=()=>{
   status.textContent=''
   if(/^[a-z0-9\s-]+$/i.test(input.value)&&K.limpiaId(input.value).length===10)abrir()
  }
  zona.querySelector('form').onsubmit=e=>{e.preventDefault();abrir()}
 }
 return `<form class="av-grid">${sel('target',T.destino,[T.matriz,T.analisis,T.creador],['dano','analisis','equipo'])}
 <label>ID<input name="replica" autocomplete="off" spellcheck="false" autocapitalize="characters" maxlength="40" placeholder="ABCDE12345"></label>
 <button type="submit">${T.replica}</button></form>
 <small>${T.idHint}</small><output role="status"></output>`
}

function pdf(ctx){
 const {K,T,X,zona}=ctx
 ctx.enlaza=async()=>{
  const {textos}=await import('./cuaderno/idiomas.mjs')
  const {formulario}=await import('./av-pdf.mjs')
  if(zona.isConnected)formulario(zona,K,T,textos(K.LG),X)
 }
 return '…'
}

function tema(ctx){
 const {T,K,zona}=ctx
 const root=document.documentElement
 const modo=()=>root.dataset.modo||root.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
 const colores=['original','azul','coral','menta','oro']
 const opciones=(tipo,lista)=>lista.map(([k,label])=>`<button data-${tipo}="${k}">${tipo==='accent'?'<i data-acento="'+k+'"></i>':''}${label}</button>`).join('')
 const marca=()=>{
  zona.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',modo()===b.dataset.themeChoice))
  zona.querySelectorAll('[data-accent]').forEach(b=>b.setAttribute('aria-pressed',(root.dataset.acento||'original')===b.dataset.accent))
 }
 ctx.enlaza=()=>{
  marca()
  zona.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.themeChoice&&b.dataset.themeChoice!==modo())document.getElementById('modo').click()
   if(b.dataset.accent){
    const value=b.dataset.accent==='original'?'':b.dataset.accent
    root.dataset.acento=value
    K.ls.s('acento',value)
   }
   marca()
  }
 }
 return '<div class="av-grid">'+opciones('theme-choice',[['light',T.claro],['dark',T.oscuro]])+'</div><div class="av-grid">'+opciones('accent',colores.map(k=>[k,T[k]]))+'</div>'
}
