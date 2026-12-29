const SimEquipo=(()=>{
 const motor='sim-motor.mjs?v=1'
 function prepara(api,fijos,excluir,megas,modo,rivales,semilla,ligera){
  const {P,D,M,TY,stat,mega,eff,limpio,frecuentes4,permitido,supuesto,deMon}=api
  const tipos=Object.keys(TY)
  const tabla=Object.fromEntries(tipos.map(t=>[t,Object.fromEntries(tipos.map(y=>[y,eff(t,[y])]))]))
  const movs={}
  function set(x){
   const {s,i,a}=x,m=x.m.filter(Boolean),g=mega(s,i)
   for(const k of m){
    const {p,q,t,c,r,g}=D.moves[k]
    movs[k]={p,q,t,c,r,g}
   }
   const stats=p=>({t:p.t,v:p.b.map((_,j)=>stat(p,x,j))})
   return {x,s,i,a,m,...stats(P[s]),mega:g&&{...stats(g),a:g.a[0]}}
  }
  const opciones=[],vistos=new Set(),orden=[...new Set([...M.uso.map(([s])=>P[s]?.of||s),...fijos.map(x=>x.s),...Object.keys(P)])]
  const agrega=x=>{
   if(!x.m.some(Boolean)||!permitido(x)||x.p.reduce((a,b)=>a+b,0)>66)return
   const key=JSON.stringify(x)
   if(!vistos.has(key)){vistos.add(key);opciones.push(set(x))}
  }
  for(const s of orden){
   if(!P[s]||P[s].of||P[s].bo||api.prohibido(s))continue
   const base=frecuentes4(s)
   for(const o of base.slice(0,5))agrega(supuesto({s,i:o.i,a:o.a,n:o.n,m:o.m,p:o.p}))
   if(fijos.some(x=>x.s===s&&!x.m)){
    if(!base.length)agrega(deMon(s))
    for(const e of rivales){
     const x=e.m.find(x=>x.s===s)
     if(x)agrega(limpio(x))
    }
   }
  }
  const muestra=rivales.map(e=>({id:e.id,m:e.m.map(x=>set(limpio(x)))})).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  return {tabla,movs,inmunes:api.INM,rivales:muestra,opciones,excluir,modo,megas,semilla,ligera,
   fijos:fijos.map(x=>x.m?set(limpio(api.completaSet(x))):x)}
 }
 function abrir(api){
  const {D,P,LG,KE,esc,nk,nom,nomx,mov,obj,fx,ficha,mismo,limpio,stat,forma,effx}=api
  const t=SimIdioma(LG),dlg=document.createElement('dialog')
  dlg.id='sim';dlg.dataset.nt='';dlg.setAttribute('aria-label',t.titulo)
  document.body.append(dlg)
  const q=s=>dlg.querySelector(s)
  let fijos=api.fijos.map(x=>x.m?.some(Boolean)?limpio(x):{s:x.s}),excluir=[],modo='',megas=-1,trabajo,turno=0
  const opciones=api.opMon().filter(o=>!api.prohibido(o.v))
  const parar=()=>{turno++;trabajo?.terminate();trabajo=null}
  dlg.onclose=()=>{parar();dlg.remove()}
  const boton=(id,txt,clase='')=>`<button id="sim-${id}" class="${clase}">${esc(txt)}</button>`
  function pinta(h){
   dlg.innerHTML=`<div class="sim-cab"><h2>${t.titulo}</h2><button aria-label="${t.cerrar}" id="sim-x">×</button></div><div class="sim-body">${h}</div>`
   q('#sim-x').onclick=()=>dlg.close()
   dlg.scrollTop=0
  }
  const aviso=`<small>${t.aviso}</small>`
  const chip=(s,i,grupo)=>`<button data-${grupo}="${i}">${ficha(P[s],31)}${esc(nom(s))} ×</button>`
  function opcionesSim(error=''){
   parar()
   const planes=[['',t.auto],['trickroom',mov('trickroom')],['tailwind',mov('tailwind')],['rain',t.lluvia],['sun',t.sol],['snow',t.nieve],['sand',t.arena]]
   pinta(`<b>${t.fijos} · ${fijos.length}/6</b>
    <div class="sim-fila">${fijos.map((x,i)=>chip(x.s,i,'fijo')).join('')}</div>
    <input id="sim-busca" type="search" autocomplete="off" placeholder="${t.buscar}" aria-label="${t.buscar}">
    <div id="sim-lista"></div>
    <div class="sim-fila">${t.excluir} · ${excluir.length} ${excluir.map((s,i)=>chip(s,i,'veto')).join('')}</div>
    <div class="sim-grid">
    <label>${t.megas}<select id="sim-megas">${[-1,0,1,2].map(n=>`<option value="${n}">${n<0?t.auto:n}</option>`).join('')}</select></label>
    <label>${t.modo}<select id="sim-plan">${planes.map(([v,k])=>`<option value="${v}">${esc(k)}</option>`).join('')}</select></label></div>
    <details><summary>${t.importar}</summary><textarea rows="5" id="sim-txt" aria-label="${t.importar}" placeholder="Pelipper @ Focus Sash&#10;Ability: Drizzle&#10;- Tailwind"></textarea>${boton('usar',t.usar)}</details>
    <p role="alert" class="err">${esc(error)}</p>${boton('inicio',t.simular,'go')}${aviso}`)
   const select=q('#sim-megas'),plan=q('#sim-plan')
   select.value=megas;plan.value=modo
   select.onchange=()=>megas=+select.value;plan.onchange=()=>modo=plan.value
   for(const b of dlg.querySelectorAll('[data-fijo],[data-veto]'))b.onclick=()=>{
    if(b.dataset.fijo!=null)fijos.splice(+b.dataset.fijo,1)
    else excluir.splice(+b.dataset.veto,1)
    opcionesSim()
   }
   const input=q('#sim-busca'),lista=q('#sim-lista')
   input.oninput=()=>{
    const v=nk(input.value.trim())
    const l=opciones.filter(o=>o.k.includes(v)&&!fijos.some(x=>mismo(x.s,o.v))&&!excluir.some(s=>mismo(s,o.v))).slice(0,6)
    lista.innerHTML=v?l.map(({v:s},i)=>`<div>${ficha(P[s],31)}<b>${esc(nom(s))}</b>${fijos.length<6?`<button data-add="${i}" aria-label="${t.anadir} · ${esc(nom(s))}">＋</button>`:''}<button data-no="${i}">${t.excluir}</button></div>`).join('')||t.vacio:''
    lista.onclick=e=>{
     const b=e.target.closest('button');if(!b)return
     if(b.dataset.add!=null)fijos.push({s:l[b.dataset.add].v})
     else excluir.push(l[b.dataset.no].v)
     opcionesSim()
    }
   }
   q('#sim-usar').onclick=()=>{
    const texto=q('#sim-txt').value.trim(),{L,raros,fuera}=api.leeSD(texto)
    if(!L.length||L.length>6||raros.length||fuera.length||L.length!==texto.split(/\r?\n\s*\r?\n/).length||L.some((x,i)=>!api.permitido(x)||L.slice(0,i).some(y=>mismo(x.s,y.s)))){
     q('[role=alert]').textContent=t.error;return
    }
    fijos=L.map(x=>x.m.some(Boolean)||x.i?limpio(x):{s:x.s})
    opcionesSim()
   }
   q('#sim-inicio').onclick=()=>ejecutar()
  }
  async function ejecutar(semilla=Date.now()>>>0,ligera=navigator.hardwareConcurrency<=2||navigator.deviceMemory<=2){
   parar()
   const turnoActual=turno,vigente=()=>turno===turnoActual&&dlg.open
   pinta(`<b role="status">${t.simular}</b><progress max="100" value="0" aria-label="${t.simular}"></progress><span id="sim-avance">0 %</span><small id="sim-light"></small>${boton('cancelar',t.cancelar)}${aviso}`)
   q('#sim-cancelar').onclick=()=>opcionesSim()
   const progreso=(n,l)=>{if(vigente()){q('progress').value=n;q('#sim-avance').textContent=n+' %';q('#sim-light').textContent=l?t.ligera:''}}
   progreso(0,ligera)
   const ceder=()=>new Promise(ok=>setTimeout(ok,0))
   try{
    await ceder();await api.esperar()
    if(!vigente())return
    const rivales=api.rivales()
    if(!rivales.length)return opcionesSim(t.sinDatos)
    if(fijos.some(x=>api.prohibido(x.s)||x.m&&(!api.permitido(x)||x.p.length!==6||x.p.reduce((a,b)=>a+b,0)>66)))return opcionesSim(t.error)
    const datos=prepara(api,fijos,excluir,megas,modo,rivales,semilla,ligera)
    let resultado
    try{
     resultado=await new Promise((ok,fallo)=>{
      trabajo=new Worker(motor,{type:'module'})
      trabajo.onerror=fallo
      trabajo.onmessage=({data})=>{
       if(data.error)ok(data.error)
       else if(data.resultado)ok(data.resultado)
       else progreso(data.avance,data.ligera)
      }
      trabajo.postMessage(datos)
     })
    }catch{
     if(!vigente())return
     progreso(0,true)
     const {simular}=await import('./sim-motor.mjs?v=1')
     resultado=await simular({...datos,ligera:true},progreso,async()=>{if(!vigente())throw Error('cancel');await ceder()})
    }
    if(!vigente())return
    parar()
    if(typeof resultado==='string')return opcionesSim(t[resultado]||t.error)
    informe(resultado,rivales)
   }catch(e){if(vigente()){console.error(e);opcionesSim(t[e.message]||t.error)}}
  }
  function informe(r,rivales){
   const mons=r.equipo,team={name:t.titulo,mons},texto=api.sdTxt(team)
   const tasa=(r.victorias/r.partidas).toLocaleString(LG,{style:'percent',maximumFractionDigits:1})
   const nombres=ids=>[...ids].map(i=>nomx(mons[i])).join(' + ')
   const seleccion=ids=>`<div class="sim-par"><b>${t.salida}</b> ${esc(nombres(ids.slice(0,2)))}<br><b>${t.atras}</b> ${esc(nombres(ids.slice(2)))}</div>`
   const consejos=new Set(),duros=r.duros.map(d=>{
    const e=rivales.find(e=>e.id===d.id),[i,j,k]=d.ko,x=e.m[i],y=mons[j]
    const mult=effx(D.moves[k].t,y),impacto=mult>1?t.ventaja:mult===1?t.normal:t.aguanta
    const hay=mon=>mon.m.some(m=>D.moves[m]?.p&&effx(D.moves[m].t,x)>1)
    if(!mons.some(hay)){
     const posible=mons.flatMap(mon=>P[mon.s].m.map(a=>[mon,D.mk[a]])).filter(([mon,m])=>D.moves[m].p>=65&&effx(D.moves[m].t,x)>1&&!mon.m.includes(m))
     if(posible.length){const [mon,m]=posible[0];consejos.add(nomx(mon)+' · '+mov(m)+' '+t.golpe+' '+nomx(x))}
    }
    const vel=z=>stat(forma(z),z,5),meta=vel(x)+1
    if(vel(y)<meta&&meta-vel(y)<=6&&!y.m.includes('trickroom')&&x.i!=='choicescarf'&&y.i!=='choicescarf'&&!D.moves[k].r){
     for(let v=y.p[5]+1;v<=32;v++){
      if(stat(forma(y),{...y,p:[...y.p.slice(0,5),v]},5)<meta)continue
      const resta=Math.max(0,y.p.reduce((a,b)=>a+b,0)+v-y.p[5]-66),j=y.p.findIndex((a,i)=>i!==5&&a>=resta)
      if(j>=0)consejos.add(nomx(y)+' · '+KE[5]+' +'+(v-y.p[5])+(resta?' / '+KE[j]+' −'+resta:'')+' '+t.superar+' '+nomx(x))
      break
     }
    }
    return `<article><b>${esc(e.autor||e.nombre)} · ${d.gana}/${r.rondas}</b>
     <div class="sim-seis">${e.m.map(a=>fx(a,36)).join('')}</div>
     <small>${esc(e.m.map(nomx).join(' · '))}</small>
     <p>${esc(nomx(x))} ${t.ko} ${esc(nomx(y))} · ${esc(mov(k))}<br>${impacto} ×${mult}</p>${seleccion(d.cuatro)}</article>`
   })
   const acciones=['guardar','copiar','combates','dano','enlace','imagen','texto','volver']
   pinta(`<section class="sim-tasa"><strong>${tasa}</strong><b>${t.ganadas} · ${r.victorias}/${r.partidas}</b>
    <span>${t.empates} · ${r.empates} · ${t.total} · ${r.total}</span>${r.ligera?'<b>'+t.ligera+'</b>':''}${aviso}</section>
    <div class="sim-mons">${mons.map(x=>`<div>${fx(x,44)}<span><b>${esc(nomx(x))}</b><small>${esc(obj(x.i))}</small></span></div>`).join('')}</div>
    ${seleccion(r.seleccion)}
    <div class="sim-grid">${acciones.map(k=>boton(k,t[k],k==='guardar'?'go':'')).join('')}</div>
    <div role="status"></div>
    ${duros.length?'<h3>'+t.rivales+'</h3>'+duros.join(''):''}
    ${consejos.size?'<h3>'+t.consejo+'</h3>'+[...consejos].map(c=>'<div>'+esc(c)+'</div>').join(''):''}
    <details><summary>Showdown</summary><pre>${esc(texto)}</pre></details>`)
   const informe=[q('.sim-tasa').innerText,q('.sim-mons').innerText,q('.sim-par').innerText,...Array.from(dlg.querySelectorAll('article'),a=>a.innerText),...consejos].join('\n')
   const copia=async valor=>{
    const z=q('[role=status]')
    try{await navigator.clipboard.writeText(valor);z.textContent=t.copiado}
    catch{z.innerHTML='<textarea readonly></textarea>';const a=z.firstChild;a.value=valor;a.select()}
   }
   for(const destino of ['guardar','dano','combates'])q('#sim-'+destino).onclick=()=>{
    dlg.close();api.cerrar?.()
    const d=r.duros[0],rival=d&&rivales.find(e=>e.id===d.id).m[d.ko[0]]
    api.guardar(mons,destino,mons[r.seleccion[0]],rival)
   }
   q('#sim-copiar').onclick=()=>copia(texto)
   q('#sim-enlace').onclick=()=>copia(api.BASE+'#sim='+r.semilla+'-'+Number(r.ligera)+'-'+api.codifica(team))
   const descarga=(blob,ext)=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Champions.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   }
   q('#sim-texto').onclick=()=>descarga(new Blob([texto+'\n\n'+informe],{type:'text/plain;charset=utf-8'}),'txt')
   q('#sim-imagen').onclick=()=>{
    const c=document.createElement('canvas'),ctx=c.getContext('2d'),lineas=[]
    c.width=1080;ctx.font='30px sans-serif'
    for(const l of informe.split('\n')){
     let s=''
     for(const a of l){if(ctx.measureText(s+a).width>966){lineas.push(s);s=''}s+=a}
     if(s.trim())lineas.push(s)
    }
    c.height=194+lineas.length*44;ctx.fillStyle='#21153e';ctx.fillRect(0,0,c.width,c.height)
    ctx.fillStyle='#d3ff61';ctx.font='bold 44px sans-serif';ctx.fillText('Entrenador Champions',52,80)
    lineas.forEach((s,i)=>{ctx.fillStyle=i?'white':'#d3ff61';ctx.font=i?'30px sans-serif':'bold 42px sans-serif';ctx.fillText(s,52,155+44*i)})
    c.toBlob(b=>descarga(b,'png'))
   }
   q('#sim-volver').onclick=()=>opcionesSim()
  }
  opcionesSim();dlg.showModal()
  if(api.compartido){
   const m=api.compartido.match(/^(\d{1,10})-([01])-(e=.{1,4096})$/),team=m&&api.descodifica(m[3])
   if(team?.mons.length!==6)return opcionesSim(t.error)
   fijos=team.mons;ejecutar(+m[1],!!+m[2])
  }
 }
 return {abrir}
})()
