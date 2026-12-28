import {cuentaActiva} from './cuenta/almacen.mjs'
import {temporada as s,calcular} from './torneos-2027.mjs'

const clave='puntosVGC'+s.año
const dia=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(d)
const espana=()=>window.NOVEDADES.torneos.filter(x=>x.tipo==='presencial'&&x.pais==='España')
const tipo=n=>/challenge|desafío de liga/i.test(n)?'challenge':/\bcup\b/i.test(n)?'cup':/regional de/i.test(n)?'regional':'otro'

export function puntos(z,t,esc){
 const eventos=espana(),hoy=dia(new Date())
 const leer=()=>cuentaActiva?cuentaActiva.g(clave,[]):JSON.parse(localStorage.getItem('ec-'+clave)||'[]')
 function guardar(datos){
  try{
   if(cuentaActiva){if(!cuentaActiva.s(clave,datos))throw Error()}
   else localStorage.setItem('ec-'+clave,JSON.stringify(datos))
   pintar()
  }catch{alert(t[30])}
 }
 const nombre=k=>s.tipos[k]?.[0]||t[37]
 z.innerHTML=`<small>VGC · TPCi · ${t[28]} ${s.año}</small>
 <section aria-live="polite"></section>
 <details><summary>＋ ${t[18]}</summary>
 <form>
 <label>${t[26]}<select name="esp"><option value="">${t[27]}</option>${eventos.map((x,i)=>`<option value="${i}">${x.fecha.slice(0,10)} · ${esc(x.lugar)} · ${esc(x.nombre)}</option>`).join('')}</select></label>
 <label>${t[13]} · ${t[33]}<select name="tipo">${['otro',...Object.keys(s.tipos)].map(k=>`<option value="${k}">${nombre(k)}</option>`).join('')}</select></label>
 <label>${t[14]}<input name="nombre" maxlength="120"></label>
 <label>${t[15]}<input type="date" name="fecha" required min="${s.inicio}" max="${hoy}" value="${hoy}"></label>
 <label>${t[16]}<input type="number" inputmode="numeric" name="puesto" min="1" required></label>
 <label>${t[17]}<span hidden> · ${t[36]}</span><input type="number" inputmode="numeric" name="n" min="1" required></label>
 <button class="go">${t[18]}</button></form></details>
 <div class="resultados"></div>
 <small>${t[29]} · ${s.revision}<br>${s.fuentes.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n} ↗</a>`).join(' · ')}</small>`
 const form=z.querySelector('form'), f=form.elements
 f.esp.onchange=()=>{
  const x=eventos[f.esp.value]
  f.nombre.value=x?.nombre||''
  f.fecha.value=x?dia(new Date(x.fecha)):hoy
  f.tipo.value=tipo(f.nombre.value)
  f.tipo.onchange()
 }
 f.tipo.onchange=()=>form.querySelector('span').hidden=f.tipo.value!=='online'
 f.n.oninput=()=>f.puesto.max=f.n.value
 form.onsubmit=e=>{
  e.preventDefault()
  const fila={tipo:f.tipo.value,nombre:f.nombre.value.trim(),fecha:f.fecha.value,puesto:+f.puesto.value,n:+f.n.value}
  const datos=leer(), dato=JSON.stringify(fila)
  if(datos.includes(dato))return
  guardar([...datos,dato])
  form.reset();f.puesto.removeAttribute('max');f.tipo.onchange();form.parentElement.open=false
 }
 function pintar(){
  const datos=leer().map(v=>JSON.parse(v))
  const meta=datos.findLast(x=>x.meta)?.meta||0
  const {resultados,grupos,total}=calcular(datos.filter(x=>x.tipo),hoy)
  const lineas=Object.entries(grupos).map(([k,g])=>`${k==='major'?'Regional / Special / IC':nombre(k)} · ${g.n}/${g.max} · ${g.total} CP`)
  const cab=z.querySelector('section')
  cab.innerHTML=`<h2>${total} CP</h2>${meta?`<progress max="${meta}" value="${Math.min(total,meta)}"></progress> ${t[23]} · ${Math.max(0,meta-total)} CP`:''}
  <details><summary>${t[22]}</summary><form><input type="number" min="0" max="99999" aria-label="${t[22]}" value="${meta}"><button>${t[38]}</button></form></details>
  <h4>${t[35]}</h4>${lineas.map(l=>'<small>'+l+'</small>').join('')}
  <div class="row"><button>${t[24]}</button><button>${t[25]}</button></div>`
  cab.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   guardar([...leer().filter(v=>!('meta' in JSON.parse(v))),JSON.stringify({meta:+cab.querySelector('input').value})])
  }
  cab.querySelectorAll('.row button').forEach((b,i)=>b.onclick=()=>imagen(total,meta,lineas,t,i))
  const lista=z.querySelector('.resultados')
  lista.innerHTML=resultados.map((x,i)=>`<article><strong>${esc(x.nombre||nombre(x.tipo))} · ${x.suma} CP</strong>
  <small>${x.fecha} · ${nombre(x.tipo)} · #${x.puesto}/${x.n}</small>
  ${x.suma?'':x.cp?t[20]+' ('+x.cp+' CP)':t[19]}
  <button data-quitar="${i}">${t[21]}</button></article>`).join('')
  lista.onclick=e=>{
   const i=e.target.dataset.quitar
   if(i!=null&&confirm(t[21]+'?'))guardar(leer().filter(v=>v!==JSON.stringify(datos.filter(x=>x.tipo)[i])))
  }
 }
 pintar()
}

function imagen(total,meta,lineas,t,compartir){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=1080;c.height=960
 g.fillStyle='#102039';g.fillRect(0,0,1080,960)
 function texto(str,y,size,color='#fff'){
  g.font='bold '+size+'px system-ui';g.fillStyle=color;g.fillText(str,70,y,940)
 }
 texto(t[1]+' · VGC '+s.año,110,52)
 texto(total+' CP',285,130,'#6bf2ce')
 if(meta)texto(t[22]+' · '+meta+' CP',365,38)
 lineas.forEach((l,i)=>texto(l,475+i*82,39))
 texto('entrenadorchampions.com',885,49,'#6bf2ce')
 c.toBlob(async blob=>{
  const file=new File([blob],'VGC-'+s.año+'.png',{type:'image/png'})
  if(compartir&&navigator.canShare?.({files:[file]})){
   try{return await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return}
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=file.name;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 })
}
