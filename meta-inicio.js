// Una sola tarjeta, con la misma muestra y los mismos denominadores que Meta.
const MetaInicio=(()=>{
 let reloj,ultimo,pares
 const icono=svg=>'<svg class="mi-icono" viewBox="0 0 24 24" aria-hidden="true">'+svg.replaceAll('<path ','<path pathLength="1" ')+'</svg>'
 async function mostrar(z,api){
  if(!z.childElementCount)z.textContent=api.tr('Cargando…');
  const datos=await MetaVista.muestras(api);
  if(!z.isConnected||api.U.tab!=='inicio')return;
  clearInterval(reloj)
  const {LG,P,esc,obj,nom,imO,ficha,mov,hab,NT,tr,ir,svg}=api
  const t=MetaIdioma(LG),r=datos.principal
  let nucleos,proxima=Date.now()+60000
  if(!r.filas.length){z.textContent=t.vacio;return}
  const foto=k=>ficha(P[k],34,!!P[k].of)
  const n=v=>v.toLocaleString(LG,{maximumFractionDigits:1})
  const porcentaje=(a,b)=>b<MetaDatos.minimo?n(a)+' / '+n(b):a&&a/b<.0005?'<'+n(.1)+'%':(a/b).toLocaleString(LG,{style:'percent',maximumFractionDigits:1})
  const paginas=[],perfiles=new Map()
  let vuelta=0
  const bloque=l=>l.slice(3*(vuelta%Math.ceil(l.length/3)),3*(vuelta%Math.ceil(l.length/3))+3)
  const fila=(img,texto,dato)=>'<div class="mi-fila"><span>'+img+'</span><span>'+esc(texto)+'</span><b>'+esc(dato)+'</b></div>'
  const grupo=(k,dato)=>{const a=k.split('|');return fila(a.map(foto).join(''),a.length>2?'':a.map(nom).join(' + '),dato)}
  const lista=(titulo,l,pinta=grupo)=>{if(l.datos.length)paginas.push([titulo,()=>bloque(l.datos).map(({k,n})=>pinta(k,porcentaje(n,l.total))).join(''),l.total])}
  const objeto=(k,d)=>fila(imO(k),obj(k),d)
  const cambios=(titulo,c,pinta=grupo)=>{
   if(!c)return
   for(const signo of [1,-1]){
    const datos=[...c.cambios.values()].filter(x=>signo*x.delta>0).sort((a,b)=>signo*(b.delta-a.delta))
    if(datos.length)paginas.push([(signo>0?'↑ '+t.sube:'↓ '+t.baja)+' · '+titulo,
     ()=>bloque(datos).map(x=>pinta(x.k,porcentaje(x.antes,c.anterior)+' → '+porcentaje(x.hoy,c.actual))).join(''),0,n(c.anterior)+' → '+n(c.actual)+' '+t.equipos])
   }
  }
  lista(t.uso,r.uso)
  lista(t.objetos,r.objetos,objeto)
  const especies=r.uso.datos.map(d=>d.k)
  function perfil(k,nombre,offset=0){
   paginas.push(()=>{
    const s=especies[(vuelta*3+offset)%especies.length]
    if(!perfiles.has(s))perfiles.set(s,MetaDatos.ficha(r.filas,s))
    const l=perfiles.get(s)[k],titulo=nom(s)+' · '+(k==='item'?t.objetos:t[k])
    return [titulo,()=>l.datos.slice(0,3).map(({k:v,n})=>fila(k==='item'?imO(v):foto(k==='socios'?v:s),nombre(v),porcentaje(n,l.total))).join(''),l.total]
   })
  }
  if(ultimo!==r){ultimo=r;pares=r.pares?.()}
  cambios(SimIdioma(LG).parejas,pares)
  perfil('item',obj)
  cambios(t.objetos,r.tendenciaObj,objeto)
  cambios('Pokémon',r.tendencia)
  perfil('item',obj,1)
  lista(t.pareja,r.parejas)
  lista(t.sola,r.solas)
  if(r.ganadores.length)paginas.push([t.ganadores,()=>bloque(r.ganadores).map(f=>fila(f.mons.map(foto).join(''),f.e.autor,'')).join(''),r.ganadores.length])
  perfil('item',obj,2)
  for(let i=2;i<=6;i++)paginas.push([t.nucleos+' · '+i,()=>bloque((nucleos??=MetaDatos.nucleos(r.filas))[i]).map(x=>grupo(x.k,porcentaje(x.n,r.uso.total))).join(''),r.uso.total])
  for(const [k,nombre] of [['socios',nom],['habilidad',hab],['movimientos',mov],['naturaleza',x=>NT[x]?.[0]||x],['puntos',x=>x]])perfil(k,nombre,vuelta%3)
  let i=0,pausa=true
  z.innerHTML='<div class="mi-cab"><h3>Meta</h3><button data-abrir>'+t.actual+'</button></div><div class="mi-cuerpo"></div><div class="mi-pie"><button data-paso-mi="-1">‹</button><button data-pausa></button><button data-paso-mi="1">›</button><small></small></div>'
  const etiqueta=document.createElement('small')
  etiqueta.className='mi-muestra'
  etiqueta.textContent=MetaVista.rotulo(r,LG)
  if(datos.antigua){etiqueta.classList.add('mt-warning');etiqueta.textContent+=' · '+t.vieja+' '+r.filas[0].fecha}
  z.querySelector('.mi-cab').after(etiqueta)
  if(datos.desconexion){
   const aviso=document.createElement('small')
   aviso.className='mt-warning'
   aviso.textContent=t.sinConexion
   etiqueta.after(aviso)
  }
  const cuerpo=z.querySelector('.mi-cuerpo'),boton=z.querySelector('[data-pausa]')
  z.querySelector('h3').insertAdjacentHTML('afterbegin',icono(svg))
  const pinta=paso=>{
   if(i+paso===paginas.length)vuelta++
   if(i+paso<0)vuelta=Math.max(0,vuelta-1)
   i=(i+paso+paginas.length)%paginas.length
   const pagina=j=>typeof paginas[j]==='function'?paginas[j]():paginas[j]
   const [titulo,contenido,total,comparacion]=pagina(i)
   if(paso)for(const path of z.querySelectorAll('.mi-icono path'))for(const a of path.getAnimations()){a.cancel();a.play()}
   cuerpo.innerHTML='<strong>'+esc(titulo)+'</strong>'+(contenido()||t.vacio)+'<small>'+(total===r.uso.total?'':total?t.dato+' · '+n(total):total===0&&typeof paginas[i]!=='function'?t.cambio+' · '+comparacion:'')+'</small>'
   z.querySelector('.mi-pie small').textContent=(i+1)+' / '+paginas.length
   boton.textContent=pausa?'▶':'Ⅱ'
   boton.setAttribute('aria-label',tr(pausa?'Reanudar':'Pausar'))
   for(const b of z.querySelectorAll('[data-paso-mi]'))b.setAttribute('aria-label',pagina((i+Number(b.dataset.pasoMi)+paginas.length)%paginas.length)[0])
  }
  z.querySelector('[data-abrir]').onclick=()=>ir('meta')
  boton.onclick=()=>{pausa=!pausa;pinta(0)}
  for(const b of z.querySelectorAll('[data-paso-mi]'))b.onclick=()=>{pausa=true;pinta(Number(b.dataset.pasoMi))}
  pinta(0)
  reloj=setInterval(()=>{
   if(!z.isConnected||api.U.tab!=='inicio'){clearInterval(reloj);return}
   if(!document.hidden&&Date.now()>=proxima){
    proxima=Date.now()+60000
    MetaVista.muestras(api).then(d=>{
     if(d!==datos&&z.isConnected&&api.U.tab==='inicio'&&(d.clave!==datos.clave||d.antigua!==datos.antigua||d.comunidad!==datos.comunidad))mostrar(z,api)
    })
   }
   if(!pausa&&!document.hidden&&!document.querySelector('dialog[open]'))pinta(1)
  },6000)
 }
 return {mostrar,icono}
})()
