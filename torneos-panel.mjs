import {idioma} from './torneos-idiomas.mjs'
import {rivales} from './torneos-2027.mjs'
import {puntos} from './torneos-puntos.mjs'

let carga
async function archivo(api){
 const eventos=await api.indice(), perfiles=new Map(), campeones=[], partidas=[]
 let i=0, errores=0
 async function leer(){
  while(i<eventos.length){
   const e=eventos[i++]
   try{
    const raw=await api.datos(e.id)
    if(raw.id!==e.id)throw Error()
    const t=api.abrir(raw)
    for(const j of t.jugadores){
     const id=j.usuario||e.id+'-'+j.i
     const perfil=perfiles.get(id)||{id,nombres:new Set(),filas:[]}
     perfil.nombres.add(j.nombre)
     const fila={id,j,n:t.nombre,f:t.fecha.slice(0,10),url:api.web+e.id+'/standings',evento:e.id,video:raw.videos?.[id]}
     perfil.filas.push(fila)
     perfiles.set(id,perfil)
     if(j.puesto===1)campeones.push(fila)
    }
    // Solo cruces publicados, nunca el balance global del jugador.
    for(const p of raw.partidas||[])partidas.push({...p,url:api.web+e.id+'/pairings',f:t.fecha.slice(0,10)})
   }catch{errores++}
  }
 }
 await Promise.all(Array.from({length:6},leer))
 const recientes=(a,b)=>b.f.localeCompare(a.f)||a.id.localeCompare(b.id)
 for(const t of window.TORNEOS_PAIS?.lista||[]){
  if(!t.ganador||!t.fecha||!t.enlace||!t.fuente?.includes('Victory Road')||campeones.some(c=>c.f===t.fecha&&c.n===t.nombre))continue
  const id=t.enlace+'#'+t.fecha
  const j={nombre:t.ganador,puesto:1,equipo:(t.equipo||[]).map(s=>({s,m:[]}))}
  const fila={id,j,n:t.nombre,f:t.fecha,url:t.fuenteEnlace||t.enlace,fuente:t.fuente,video:t.video}
  perfiles.set(id,{id,nombres:new Set([t.ganador]),filas:[fila]})
  campeones.push(fila)
 }
 for(const x of window.EQUIPOS||[]){
  if(!x.autor||!x.puesto||!x.evento||!x.fecha||!/^https:\/\/(?:[\w-]+\.)*(?:victoryroad\.pro|vrpastes\.com)\//i.test(x.enlace))continue
  const evento=window.TORNEOS_PAIS?.lista?.find(e=>e.nombre===x.evento)
  if(campeones.some(c=>c.n===x.evento&&c.j.nombre===x.autor&&x.puesto===1))continue
  // La fecha de publicación de un paste puede ser posterior a la del torneo.
  if(!evento&&!x.enlace.includes('victoryroad.pro/torneo/'))continue
  const id='vr:'+new URL(evento?.enlace||x.enlace).hostname+':'+x.autor
  const perfil=perfiles.get(id)||{id,nombres:new Set([x.autor]),filas:[]}
  if(perfil.filas.some(f=>f.n===x.evento))continue
  const equipo=String(x.equipo||'').trim().split(/\r?\n\s*\r?\n/).filter(Boolean).map(set=>{
   const nombre=set.split(/[\r\n@]/)[0].trim().replace(/ \([MF]\)$/,'')
   return {s:nombre.match(/\(([^)]+)\)$/)?.[1]||nombre,m:[]}
  })
  const j={nombre:x.autor,puesto:x.puesto,equipo}
  const fila={id,j,n:x.evento,f:evento?.fecha||x.fecha,url:x.enlace,fuente:'Victory Road',video:x.video}
  perfil.filas.push(fila)
  perfiles.set(id,perfil)
  if(x.puesto===1)campeones.push(fila)
 }
 for(const p of perfiles.values()){
  p.filas.sort(recientes)
  p.nombre=p.filas[0].j.nombre
  p.busca=api.normal([...p.nombres,p.filas[0].j.usuario].join(' '))
 }
 return {perfiles,campeones:campeones.sort(recientes),partidas,errores}
}

export function instalar(api){
 const css=document.createElement('link')
 css.rel='stylesheet'
 css.href='torneos-panel.css'
 document.head.append(css)
 const insertar=()=>{
  const t=idioma()
  for(const z of document.querySelectorAll('[data-historial]:empty')){
   z.innerHTML=[0,2,1].map(i=>`<button data-historial="${i}">${t[i]}</button>`).join('')
  }
  for(const b of document.querySelectorAll('.fi2 .ju1 [data-perfil]:not([tabindex])')){
   if(!b.closest('button')){b.tabIndex=0;b.setAttribute('role','button')}
  }
 }
 new MutationObserver(insertar).observe(document.querySelector('#to'),{childList:true,subtree:true})
 insertar()
 const {esc}=api
 let pila=[]
 function atras(){
  const actual=pila.pop()
  actual?.close()
  actual?.remove()
  if(!pila.length)document.documentElement.classList.remove('en-historial')
 }
 addEventListener('popstate',e=>{
  if(pila.length){e.stopImmediatePropagation();atras()}
 },true)
 function ventana(titulo){
  const t=idioma(), d=document.createElement('dialog')
  d.className='historial-vgc box'
  d.dataset.nt=''
  d.setAttribute('aria-label',titulo)
  d.innerHTML=`<header><h2>${esc(titulo)}</h2><button>${pila.length?t[9]:t[10]}</button></header><div class="contenido-vgc">…</div>`
  document.body.append(d)
  const volver=()=>history.back()
  d.querySelector('button').onclick=volver
  d.oncancel=e=>{e.preventDefault();volver()}
  pila.push(d)
  history.pushState({...history.state,vgc:pila.length},'')
  document.documentElement.classList.add('en-historial')
  d.showModal()
  return d.lastElementChild
 }
 const enlace=(url,label)=>/^https:\/\//.test(url)?`<a target="_blank" rel="noopener" href="${esc(url)}">${esc(label)} ↗</a>`:''
 function tarjeta(f,t){
  const E=f.j.equipo
  return `<article><small>${esc(f.f)} · ${enlace(f.url,f.fuente||'Limitless')}</small>
   <strong>${f.j.puesto?'#'+f.j.puesto+' · ':''}${esc(f.n)}</strong>
   ${E.length?api.equipo(E)+'<small>'+E.map(m=>esc(api.nombre(m))).join(' · ')+'</small>':''}
   ${enlace(f.video,t[31])}</article>`
 }
 function ficha(z,p,a,t){
  const rs=rivales(a.partidas,p.id)
  z.innerHTML=`<h3>${esc(p.nombre)} ${p.filas[0].j.usuario?' · @'+esc(p.id):''}</h3>
   <h4>${t[4]}</h4>${rs.length?rs.map(r=>`<details><summary>${esc(r.rival)} · ${r.n} · ${Math.round(100*r.v/r.n)}%</summary>
   ${t[6]} ${r.v} · ${t[7]} ${r.d} · ${t[8]} ${r.e}
   ${a.partidas.filter(m=>[m.a,m.b].includes(p.id)&&[m.a,m.b].includes(r.rival)).map(m=>enlace(m.url,m.f)).join(' ')}</details>`).join(''):'<small>'+t[5]+'</small>'}
   <h4>${t[34]} · ${p.filas.length}</h4>${p.filas.map(f=>tarjeta(f,t)).join('')}`
 }
 async function mostrar(i,id,evento){
  const t=idioma(), z=ventana(t[i])
  if(i===1)return puntos(z,t,esc)
  try{
   const a=await(carga??=archivo(api))
   if(!z.isConnected)return
   if(evento)id=a.campeones.find(f=>f.evento===evento)?.id
   if(id||evento){
    if(a.perfiles.has(id))ficha(z,a.perfiles.get(id),a,t)
    else z.textContent=t[12]
   }else{
    const lista=i===2?a.campeones:[...a.perfiles.values()].sort((a,b)=>b.filas.length-a.filas.length||a.nombre.localeCompare(b.nombre))
    z.innerHTML=(i===0?`<input type="search" aria-label="${t[3]}" placeholder="${t[3]}">`:'')+'<div></div><button>'+t[11]+'</button>'
    const input=z.querySelector('input'), resultados=z.querySelector('div'), mas=z.lastElementChild
    let limite=20
    function pintar(){
     const q=api.normal(input?.value).trim()
     const filas=q?lista.filter(p=>p.busca.includes(q)):lista
     resultados.innerHTML=filas.slice(0,limite).map((p,k)=>`<button class="persona" data-k="${k}">${esc(p.j?.nombre||p.nombre)} <small>${i===2?'🏆':p.filas.length}</small></button>${i===2?tarjeta(p,t):''}`).join('')||t[12]
     resultados.onclick=e=>{
      const b=e.target.closest('[data-k]')
      if(b)mostrar(34,filas[b.dataset.k].id)
     }
     mas.hidden=limite>=filas.length
    }
    if(input){input.oninput=()=>{limite=20;pintar()};input.focus()}
    mas.onclick=()=>{limite+=20;pintar()}
    pintar()
   }
   if(a.errores){carga=null;z.insertAdjacentHTML('afterbegin','<p>'+t[32]+' · '+a.errores+'</p>')}
  }catch(e){carga=null;z.textContent=t[32];console.error(e)}
 }
 document.addEventListener('keydown',e=>{
  if(e.target.matches('[data-perfil][tabindex]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-historial],[data-perfil],[data-campeon]')
  if(!b)return
  e.preventDefault();e.stopPropagation()
  if(b.hasAttribute('data-historial'))return mostrar(+b.dataset.historial)
  const j=api.actual(+b.dataset.perfil)
  mostrar(34,j?.usuario,b.dataset.campeon)
 },true)
}
