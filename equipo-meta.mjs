import {idioma} from './equipo-meta-idiomas.mjs?v=1'
import {muestra,defensa,cobertura,amenazasPorLotes,panel,orden,alternarPanuelos} from './equipo-meta-calculos.mjs?v=3'

const estilo=new URL('./equipo-meta.css?v=3',import.meta.url).href
if(!document.querySelector('link[href="'+estilo+'"]')){
 const css=document.createElement('link')
 css.rel='stylesheet'
 css.href=estilo
 document.head.append(css)
}
const mult=v=>v<0?'—':({.25:'¼',.5:'½',.125:'⅛'})[v]||'×'+v
const tono=v=>v===0?'inmune':v>1?'mal':v<1?'bien':''
const caja=(z,clase)=>{
 const seccion=document.createElement('section')
 seccion.className='em box '+clase
 seccion.setAttribute('data-nt','')
 z.prepend(seccion)
 return seccion
}
function analisis(z,t,K,conEquipos){
 const {tr,esc,nomx,fx,TY,ir,U}=K,T=idioma(K.LG)
 const raiz=caja(z,'em-analisis')
 const mons=t.mons.map(K.completaSet),tipos=Object.keys(TY)
 const nombre=x=>esc(nomx(x))+(x.du?' ~':'')
 const sencillos=cobertura(t.mons,tipos.map(t=>[t]),K)
 let dobles=[],datos,rivales,indice=0,filtro=false
 const porcentaje=new Intl.NumberFormat(K.loc(),{style:'percent',maximumFractionDigits:2})
 const pct=n=>porcentaje.format(n/datos.filas.length)
 const muestraTexto=()=>{
  if(!datos)return tr('Calculando…')
  const f=datos.filas
  if(!f.length)return T.sin
  return `Meta · ${esc(K.M.reg)} · ${f.length.toLocaleString(K.loc())} ${tr('Equipos de la comunidad')} · ${f.at(-1).fecha} – ${f[0].fecha}`
 }
 function ataque(){
  const fila=({t,v,n})=>`<div class="em-tipo ${v>1?'bien':v<1?'mal':''}"><span>${t.map(y=>esc(TY[y][0])).join(' / ')}${n?` <small>${pct(n)}</small>`:''}</span><b>${mult(v)}</b></div>`
  const grupo=(titulo,L)=>{
   return `<h4>${titulo} · <span data-total>${L.length}</span></h4><div class="em-tipos">${L.map(fila).join('')}</div>`
  }
  return `<button class="em-filtro" aria-pressed="${filtro}">${T.filtro} · ${[...sencillos,...dobles].filter(x=>x.v<=1).length}</button>
   <small>${T.leyenda}</small>
   ${sencillos.every(x=>x.v===-1)?`<strong>${T.ninguno}</strong>`:`<div class="em-clave"><span class="bien">${T.bien} ×2 / ×4</span><span>${T.neutro} ×1</span><span class="mal">${T.mal} ≤ ½</span></div>`}
   ${grupo(tr('Tipos'),sencillos)}${grupo(T.dobles,dobles)}<small>${muestraTexto()}</small>`
 }
 function matriz(){
  const cab=mons.map((x,i)=>`<span role="columnheader" aria-label="${nombre(x)}">${fx(x,30)}<b>${i+1}</b></span>`).join('')
  const fila=t=>`<div role="row"><span role="rowheader">${esc(TY[t][0])}</span>${mons.map(x=>{
   const v=defensa(t,x,K)
   return `<span role="cell" class="${tono(v)}" data-tipo="${t}">${mult(v)}</span>`
  }).join('')}</div>`
  return `<small>${T.defensa}</small><div class="em-grid" role="table" style="--num:${mons.length}"><div role="row"><span role="columnheader">${tr('Tipos')}</span>${cab}</div>${tipos.map(fila).join('')}</div>
  <div class="em-nombres">${mons.map((x,i)=>`<small><b>${i+1} · ${nombre(x)}</b> ${esc(K.hab(K.ha(x)))}${x.i?' · '+esc(K.obj(x.i)):''}</small>`).join('')}</div>`
 }
 const decimal=new Intl.NumberFormat(K.loc(),{minimumFractionDigits:1,maximumFractionDigits:1})
 const golpe=(g,lado,i,j)=>`<button data-golpe="${i},${j},${lado}" title="${tr('Ver en la calculadora')}"><small>${lado?T.recibes:T.haces}</small><b>${g&&!g.na?decimal.format(g.lo)+'–'+decimal.format(g.hi)+' %':'—'}</b><span>${g?esc(K.mov(g.k)):tr('Daño')} ↗</span></button>`
 const par=({x,a,b},i,j)=>`<div class="em-par"><span>${fx(x,26)} ${nombre(x)}</span>${golpe(b,1,i,j)}${golpe(a,0,i,j)}</div>`
 function amenazasHTML(){
  if(!rivales?.length)return `<small>${datos&&!datos.rivales.length?T.sin:tr('Calculando…')}</small>`
  return `<small>${muestraTexto()} · ${T.sets} ${datos.total} · ${datos.rivales.length} Pokémon</small><small>${T.criterios}</small>
  ${rivales.map(({y,n,cruces},i)=>`<article class="em-rival"><h4>${i+1} ${fx(y,36)} ${esc(nomx(y))} <small>${pct(n)}</small></h4>
    ${par(cruces[0],i,0)}
    ${cruces.length>1?`<details><summary>${T.detalle} (${cruces.length-1})</summary>${cruces.slice(1).map((c,j)=>par(c,i,j+1)).join('')}</details>`:''}</article>`).join('')}`
 }
 const vistas=new Map()
 let calculando=false
 function filtra(){
  const vista=vistas.get(0)
  vista.boton.setAttribute('aria-pressed',String(filtro))
  for(const {grupo,total,filas,ciegos} of vista.grupos){
   grupo.replaceChildren(...(filtro?ciegos:filas))
   total.textContent=filtro?ciegos.length+'/'+filas.length:filas.length
  }
 }
 function pinta(){
  // Al cambiar de pestaña se conservan los cruces abiertos y el filtro.
  if(!vistas.has(indice)){
   const plantilla=document.createElement('template')
   plantilla.innerHTML=(indice&&mons.some(x=>x.du)?`<small>${T.aproximado}</small>`:'')+
    (indice===0?ataque():indice===1?matriz():amenazasHTML())
   const contenido=plantilla.content
   const vista={nodos:[...contenido.children]}
   vistas.set(indice,vista)
   if(indice===0){
    vista.boton=contenido.querySelector('.em-filtro')
    vista.grupos=[...contenido.querySelectorAll('.em-tipos')].map(grupo=>{
     const filas=[...grupo.children],total=grupo.previousElementSibling.querySelector('[data-total]')
     return {grupo,total,filas,ciegos:filas.filter(f=>!f.classList.contains('bien'))}
    })
    if(filtro)filtra()
   }
  }
  for(const b of tabs.children)b.setAttribute('aria-pressed',String(+b.dataset.bloque===indice))
  raiz.replaceChildren(tabs,enlace,...vistas.get(indice).nodos)
 }
 function cambia(){
  pinta()
  if(indice!==2||!datos||rivales||calculando)return
  calculando=true
  const activa=()=>raiz.isConnected&&indice===2
  requestAnimationFrame(async()=>{
   try{
    if(!activa())return
    rivales=await amenazasPorLotes(mons,datos,K,activa)
    if(rivales&&activa()){vistas.delete(2);pinta()}
   }finally{calculando=false}
  })
 }
 raiz.innerHTML=`<div class="em-tabs">${[T.cobertura,tr('Defensa'),tr('Amenazas')].map((n,i)=>`<button data-bloque="${i}">${n}</button>`).join('')}</div>
  <button class="em-vel">${T.orden} · ${tr('Velocidades')} →</button>`
 const [tabs,enlace]=raiz.children
 raiz.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.matches('.em-vel'))return ir('velocidades')
  if(b.dataset.golpe){
   const [i,j,lado]=b.dataset.golpe.split(',').map(Number),{y,cruces}=rivales[i],{x,a,b:g}=cruces[j]
   const [at,de,m]=lado?[y,x,g]:[x,y,a]
   Object.assign(U,{a:K.limpio(at),d:K.limpio(de),modoD:'uno',f2:null,consulta:false,pregunta:'',det:'',mv:m?at.m.indexOf(m.k):null})
   return ir('dano')
  }
  if(b.matches('.em-filtro')){filtro=!filtro;return filtra()}
  if(!b.hasAttribute('data-bloque')||indice===+b.dataset.bloque)return
  indice=+b.dataset.bloque
  cambia()
 }
 // Si la lista ya está cargada, solo hay que pintar una vez.
 conEquipos(()=>{
  if(!raiz.isConnected)return
  datos=muestra(K)
  tabs.lastElementChild.textContent=tr('Amenazas')+' · '+Math.min(30,datos.rivales.length)
  vistas.delete(0)
  vistas.delete(2)
  dobles=cobertura(t.mons,datos.dobles,K)
  cambia()
 })
 if(!datos)pinta()
}

function velocidades(z,t,K,conEquipos){
 const {U,tr,esc,nomx,fx,elige,forma}=K,T=idioma(K.LG)
 const raiz=caja(z,'em-velocidades')
 const firma=JSON.stringify([t?.id,t?.mons])
 if(U.panelesMeta?.firma!==firma){
  U.panelesMeta={firma,raro:false,editado:false,lados:[panel((t?.mons||[]).map(K.completaSet)),panel([])]}
 }
 const E=U.panelesMeta,L=E.lados,nombres=[tr('Tu equipo'),tr('Equipo rival')]
 const nombre=x=>esc(nomx(x))+(x.du?' ~':'')
 const scarf=esc(K.obj('choicescarf')),factor='×'+(1.5).toLocaleString(K.loc())
 const permite=x=>!forma(x).of
 const original=()=>raiz.nextElementSibling
 const irTabla=()=>original()?.scrollIntoView({block:'start'})
 const boton=(k,n,v)=>`<button data-accion="${k}"${v===undefined?'':` aria-pressed="${v}"`}>${n}</button>`
 const opciones=(pares,sel)=>pares.map(([v,n])=>`<option value="${v}"${v===sel?' selected':''}>${n}</option>`).join('')
 function controles(p,l,filas){
  const resultado=i=>{
   const {puesto,v,empate}=filas.find(o=>o.lado===l&&o.i===i)
   return `<span class="em-valor"><b>${v}</b><small>#${puesto}${empate?' · '+T.empate:''}</small></span>`
  }
  const grados=Array.from({length:13},(_,i)=>[i-6,(i>6?'+':'')+(i-6)])
  const climas=[['',tr('Sin clima')],['Rain',tr('Lluvia')],['Sun',tr('Sol')],['Sand',T.clima],['Snow',tr('Nieve')]]
  const tiene=k=>p.mons.some(x=>K.ha(x)===k)
  const todos=!!p.panAntes
  return `<section data-lado="${l}" class="em-panel">
   <h4>${nombres[l]} ${boton('equipo',tr('Cambiar'))}</h4>
   <div class="em-dos">
    <label>${T.niveles}<select data-mod="grado">${opciones(grados,p.grado)}</select></label>
    <label>${tr('Clima')}<select data-mod="clima">${opciones(climas,p.clima)}</select></label>
    ${boton('tw',esc(K.mov('tailwind'))+' ×2',p.tw)}
    ${boton('par',tr('Parálisis')+' ½',p.par)}
    ${tiene('surgesurfer')?boton('elec',esc(K.mov('electricterrain')),p.elec):''}
    ${tiene('unburden')?boton('un',esc(K.hab('unburden'))+' ×2',p.un):''}
    ${tiene('slowstart')?boton('ab',esc(K.hab('slowstart'))+' ✓',p.ab):''}
   </div>
   ${p.mons.some(permite)?boton('pan',scarf+' '+factor+' · '+T.todos,todos):''}
   ${p.pan.filter(Boolean).length>1?`<strong role="alert">${T.aviso}</strong>`:''}
   ${p.mons.map((x,i)=>`<div class="em-mon">
    <button data-accion="cambiar" data-i="${i}">${fx(x,30)}<span>${nombre(x)}<small>${esc(K.hab(K.ha(x)))}</small></span></button>
    ${resultado(i)}
    ${permite(x)?`<button data-accion="uno" data-i="${i}" aria-label="${scarf} · ${nombre(x)}" title="${scarf}" aria-pressed="${p.pan[i]}">${factor}</button>`:''}
    <button data-accion="quitar" data-i="${i}" aria-label="${tr('Quitar')} ${nombre(x)}">−</button>
   </div>`).join('')}
   <div class="em-dos">${p.mons.length<6?boton('add','+ '+tr('Añadir')):''}${boton('reset',T.reinicia)}</div>
  </section>`
 }
 function pinta(){
  const filas=orden(L,E.raro,K)
  raiz.innerHTML=`<h3>${T.orden} ${boton('tabla',T.tabla+' ↓')}</h3>
   ${boton('raro',esc(K.mov('trickroom')),E.raro)}<small>${T.global}</small>
   <div class="em-orden" aria-live="polite">${filas.map(({x,lado,puesto,v,empate})=>`<div class="em-puesto lado${lado}"><b>${puesto}</b>${fx(x,30)}<span>${nombre(x)}<small>${nombres[lado]}${empate?' · '+T.empate:''}</small></span><strong>${v}</strong></div>`).join('')}</div>
   ${filas.some(o=>o.x.du)?`<small>${T.aproximado}</small>`:''}
   <div class="em-paneles">${L.map((p,l)=>controles(p,l,filas)).join('')}</div>`
 }
 const cambia=(l,p)=>{L[l]=p;if(l===1)E.editado=true;pinta()}
 function equipo(l){
  const ops=K.teams().filter(t=>t.mons.length&&(!t.reg||t.reg===K.M.reg)).map(t=>({nombre:t.name,mons:t.mons}))
  const comunidad=K.sinIdRepetido(K.M.equipos).filter(e=>e.regulacion===K.M.reg&&K.ciclo.actual(e)&&!e.arch)
  // El selector recibe la lista corta de equipos recientes y todos los guardados.
  for(const e of comunidad.slice(0,40))ops.push({nombre:e.nombre,mons:e.m})
  const opciones=ops.map(({nombre:n,mons},i)=>({v:i,k:K.nk(n,...mons.map(nomx)),h:`<span data-nt>${esc(n)}<small>${mons.map(x=>esc(nomx(x))).join(' · ')}</small></span>`}))
  elige(nombres[l],opciones,i=>cambia(l,panel(ops[i].mons.map(K.completaSet))))
 }
 raiz.onchange=e=>{
  const k=e.target.dataset.mod
  if(!k)return
  const l=+e.target.closest('[data-lado]').dataset.lado
  L[l][k]=k==='grado'?+e.target.value:e.target.value
  pinta()
  raiz.querySelector(`[data-lado="${l}"] [data-mod="${k}"]`).focus({preventScroll:true})
 }
 raiz.onclick=e=>{
  const b=e.target.closest('button[data-accion]')
  if(!b)return
  const k=b.dataset.accion,i=Number(b.dataset.i),l=Number(b.closest('[data-lado]')?.dataset.lado),p=L[l]
  if(k==='tabla')return irTabla()
  if(k==='equipo')return equipo(l)
  if(k==='cambiar'||k==='add')return elige('Pokémon',K.opMon(),s=>{
   const j=k==='add'?p.mons.length:i
   p.mons[j]={...K.deMon(s),du:'~'}
   p.pan[j]=p.mons[j].i==='choicescarf'
   if(p.panAntes){p.panAntes[j]=p.pan[j];p.pan[j]=permite(p.mons[j])}
   cambia(l,p)
  })
  if(k==='quitar'){p.mons.splice(i,1);p.pan.splice(i,1);p.panAntes?.splice(i,1);return cambia(l,p)}
  if(k==='reset')return cambia(l,panel(p.mons))
  if(k==='uno'){delete p.panAntes;p.pan[i]=!p.pan[i]}
  else if(k==='pan')alternarPanuelos(p,permite)
  else if(k==='raro')E.raro=!E.raro
  else p[k]=!p[k]
  pinta()
  const sel=(p?`[data-lado="${l}"] `:'')+`[data-accion="${k}"]`+(Number.isInteger(i)?`[data-i="${i}"]`:'')
  raiz.querySelector(sel)?.focus({preventScroll:true})
 }
 pinta()
 conEquipos(()=>{
  if(!raiz.isConnected||E.editado||L[1].mons.length)return
  const f=K.muestra().find(({e})=>e.regulacion===K.M.reg&&K.ciclo.actual(e)&&!e.arch&&e.faltas.every(a=>!a.length)&&e.m.some(x=>!L[0].mons.some(y=>y.s===x.s)))
  if(f){
   const rival=panel(f.e.m.map(K.limpio))
   Object.assign(L[1],{mons:rival.mons,pan:rival.pan})
   pinta()
  }
 })
}
export {analisis,velocidades}
