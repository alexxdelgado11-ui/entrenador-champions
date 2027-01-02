const SimEquipo=(()=>{
 const motor='sim-motor.mjs?v=40'
 function preferencias(){
  return {estilo:'',cantidad:3,combates:0,contra:'',mezcla:0,variedad:1,perfil:'',poco:false,tipos:false}
 }
 function filtraRivales(lista,filtro){
  if(!filtro)return lista
  return lista.filter(e=>filtro==='torneo'?e.origen==='torneo':e.m.some(x=>filtro==='climas'?
   ['drizzle','drought','sandstream','snowwarning'].includes(x.a)||x.m.some(m=>['raindance','sunnyday','sandstorm','snowscape'].includes(m)):x.m.includes(filtro)))
 }
 function experimental(x,api){
  const {D,P}=api
  const ataques=x.m.filter(k=>D.moves[k]?.p)
  if(ataques.length<2)return
  const sale=ataques.at(-1),tipos=ataques.map(k=>D.moves[k].t)
  const nuevo=P[x.s].m.map(i=>D.mk[i]).filter(k=>{
   const m=D.moves[k]
   return m?.p>=70&&m.c===D.moves[sale].c&&!tipos.includes(m.t)&&!['selfdestruct','explosion','focuspunch','dreameater','belch','lastresort','gigaimpact','hyperbeam','fling','synchronoise'].includes(k)
  }).sort((a,b)=>(D.moves[b].q||100)-(D.moves[a].q||100))[0]
  if(nuevo)return {...x,m:x.m.map(k=>k===sale?nuevo:k)}
 }
 function prepara(api,fijos,excluir,megas,modo,rivales,semilla,ligera,comparar,anteriores,prefs){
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
   return {x,s,i,a,m,fisico:m.some(k=>movs[k].c==='P'),especial:m.some(k=>movs[k].c==='S'),...stats(P[s]),mega:g&&{...stats(g),a:g.a[0]}}
  }
  const opciones=[],vistos=new Set(),orden=[...new Set([...M.uso.map(([s])=>P[s]?.of||s),...fijos.map(x=>x.s),...Object.keys(P)])]
  const usos=new Map(M.uso.map(([s,u])=>[P[s]?.of||s,+u||0])),cuenta=new Map()
  const agrega=(x,extra=false)=>{
   if(prefs&&(!x.i||x.sc||!P[x.s]?.a.includes(x.a)||new Set(x.m.filter(Boolean)).size!==4||D.items[x.i]?.s&&!mega(x.s,x.i)))return
   if(comparar&&(!P[x.s]||P[x.s].of||P[x.s].bo||!x.i||x.sc||!D.abil[x.a]||
    !P[x.s].a.includes(x.a)||new Set(x.m.filter(Boolean)).size!==4||
    x.p.length!==6||D.items[x.i]?.s&&!mega(x.s,x.i)))return
   if(!x.m.some(Boolean)||!permitido(x)||x.p.reduce((a,b)=>a+b,0)>66)return
   const key=JSON.stringify(x)
   if(vistos.has(key))return
   vistos.add(key)
   const forma=x.s+'|'+(mega(x.s,x.i)?x.i:''),orden=cuenta.get(forma)||0
   opciones.push({...set(x),uso:usos.get(x.s)||0,orden,extra})
   if(!extra){
    cuenta.set(forma,orden+1)
    if(prefs?.mezcla&&!orden&&!fijos.some(f=>f.s===x.s)){
     const variante=experimental(x,api)
     if(variante)agrega(variante,true)
    }
   }
  }
  for(const s of orden){
   if(!P[s]||P[s].of||P[s].bo||api.prohibido(s))continue
   const base=frecuentes4(s)
   for(const o of base.slice(0,comparar?base.length:5)){
    const x={s,i:o.i,a:o.a,n:o.n,m:o.m,p:o.p}
    if(!comparar)agrega(supuesto(x))
    else if(o.a&&o.n)agrega(limpio(x))
   }
   if(fijos.some(x=>x.s===s&&(comparar||!x.m))){
    if(!comparar&&!base.length)agrega(deMon(s))
    for(const e of rivales){
     const x=e.m.find(x=>x.s===s)
     if(x&&(!comparar||x.a&&x.n))agrega(limpio(x))
    }
   }
  }
  const muestra=rivales.map(e=>({id:e.id,m:e.m.map(x=>set(limpio(x)))})).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  return {prefs,comparar,anteriores,tabla,movs,inmunes:api.INM,rivales:muestra,opciones,excluir,modo,megas,semilla,ligera,
   fijos:fijos.map(x=>comparar?{s:x.s}:x.m?set(limpio(api.completaSet(x))):x)}
 }
 async function nombresNaturaleza(lg){
  if(lg==='es')return {Hardy:'Fuerte',Adamant:'Firme',Modest:'Modesta',Jolly:'Alegre',Timid:'Miedosa',Careful:'Cauta',Calm:'Serena',Bold:'Osada',Impish:'Agitada',Brave:'Audaz',Quiet:'Mansa',Relaxed:'Plácida',Sassy:'Grosera',Lonely:'Huraña',Naughty:'Pícara',Mild:'Afable',Rash:'Alocada',Lax:'Floja',Gentle:'Amable',Hasty:'Activa',Naive:'Ingenua'}
  return fetch('juego/nombres-'+lg+'.json').then(r=>r.json()).then(d=>d.N).catch(()=>({}))
 }
 function abrir(api){
  const {D,P,LG,KE,esc,nk,nom,nomx,mov,obj,fx,ficha,mismo,limpio,stat,forma,effx}=api
  const t=SimIdioma(LG),dlg=document.createElement('dialog')
  dlg.id='sim';dlg.dataset.nt='';dlg.setAttribute('aria-label',t.titulo)
  document.body.append(dlg)
  const q=s=>dlg.querySelector(s)
  let fijos=api.fijos.map(x=>x.m?.some(Boolean)?limpio(x):{s:x.s}),excluir=[],modo='',megas=-1,trabajo,turno=0
  const historial=new Set(),pref=preferencias(),inicial=JSON.stringify(fijos)
  let guia=!!api.guia,ajustando=false,ultimo='',actual,regreso
  const estilos=['','cycle','direct','build','stall','balance','duo']
  const opcion=(id,titulo,valores,valor)=>`<label>${esc(titulo)}<select id="sim-${id}">${valores.map(([v,k])=>`<option value="${v}" ${String(valor)===String(v)?'selected':''}>${esc(k)}</option>`).join('')}</select></label>`
  const nombres=lista=>lista.map(k=>[k,k?t[k]:t.auto])
  const resumen=()=>[t[actual?.estilo||pref.estilo]||t.auto,planes.find(x=>x[0]===modo)?.[1]].filter(Boolean).join(' · ')
  const planes=[['',t.auto],['balance',t.balance],['trickroom',mov('trickroom')],['tailwind',mov('tailwind')],['rain',t.lluvia],['sun',t.sol],['snow',t.nieve],['sand',t.arena],['screens',t.screens],['setup',t.build]]
  const sugerido=()=>modo==='setup'||modo==='screens'?'build':modo==='tailwind'?'direct':modo==='trickroom'?'duo':'balance'
  function formulario(){
   const estilo=pref.estilo||(guia?sugerido():'')
   return `<button id="sim-ruta" aria-pressed="${guia}">${guia?'✓ ':''}${t.ruta} · M-D</button>
    ${guia?`<small>${t.rutaInfo}</small>`:''}
    <div class="sim-grid">${opcion('estilo',t.tipo,nombres(estilos),pref.estilo)}${opcion('plan',t.modo,planes,modo)}</div>
    <small id="sim-frase">${estilo?t[estilo]+' · '+t['h'+estilo]:t.paso}</small>
    <details id="sim-ajustes" ${ajustando?'open':''}><summary>${t.ajustes}</summary>
     <div class="sim-grid">
     ${opcion('cantidad',t.cantidad,[1,2,3,4,5].map(n=>[n,n]),pref.cantidad)}
     ${opcion('combates',t.combatesN,[[0,t.auto],[48,48],[192,192],[768,768],[1536,1536]],pref.combates)}
     ${opcion('contra',t.contra,[...nombres(['','torneo','climas']),['tailwind',mov('tailwind')],['trickroom',mov('trickroom')]],pref.contra)}
     ${opcion('megas',t.megas,(guia?[2]:[-1,0,1,2]).map(n=>[n,n<0?t.auto:n]),guia?2:megas)}
     ${opcion('perfil',t.perfil,nombres(['','attack','defense']),pref.perfil)}
     ${opcion('variedad',t.variedad,[[0,'−'],[1,t.auto],[2,'+']],pref.variedad)}
     ${opcion('mezcla',t.mezcla,[[0,'0'],[1,t.hasta+' 1'],[2,t.hasta+' 3']],pref.mezcla)}
     ${['poco','tipos'].map(k=>`<label class="sim-check"><input type="checkbox" id="sim-${k}" ${pref[k]?'checked':''}>${t[k]}</label>`).join('')}
     </div></details>`
  }
  const opciones=api.opMon().filter(o=>!api.prohibido(o.v))
  const parar=()=>{turno++;trabajo?.terminate();trabajo=null}
  dlg.onclose=()=>{parar();dlg.remove()}
  const boton=(id,txt,clase='')=>`<button id="sim-${id}" class="${clase}">${esc(txt)}</button>`
  function pinta(h){
   dlg.classList.remove('sim-amplio')
   dlg.innerHTML=`<div class="sim-cab"><h2>${t.titulo}</h2><button aria-label="${t.cerrar}" id="sim-x">×</button></div><div class="sim-body">${h}</div>`
   q('#sim-x').onclick=()=>dlg.close()
   dlg.scrollTop=0
  }
  const aviso=`<small>${t.aviso}</small>`
  const chip=(s,i,grupo)=>`<button data-${grupo}="${i}">${ficha(P[s],31)}${esc(nom(s))} ×</button>`
  function opcionesSim(error=''){
   parar()
   pinta(`<b>${t.fijos} · ${fijos.length}/6</b>
    <div class="sim-fila">${fijos.map((x,i)=>chip(x.s,i,'fijo')).join('')}</div>
    <input id="sim-busca" type="search" autocomplete="off" placeholder="${t.buscar}" aria-label="${t.buscar}">
    <div id="sim-lista"></div>
    <div class="sim-fila">${t.excluir} · ${excluir.length} ${excluir.map((s,i)=>chip(s,i,'veto')).join('')}</div>
    ${formulario()}
    <details><summary>${t.importar}</summary><textarea rows="5" id="sim-txt" aria-label="${t.importar}" placeholder="Pelipper @ Focus Sash&#10;Ability: Drizzle&#10;- Tailwind"></textarea>${boton('usar',t.usar)}</details>
    <p role="alert" class="err">${esc(error)}</p><small>${guia?'':t.guia}</small>
    ${boton('comparar',t.compararN+' · '+pref.cantidad,'go')}${guia?'':boton('inicio',t.simular)}${api.rapido?boton('rapido',t.rapido):''}${aviso}`)
   q('#sim-ruta').onclick=()=>{guia=!guia;opcionesSim()}
   if(api.rapido)q('#sim-rapido').onclick=()=>{dlg.close();api.rapido()}
   q('#sim-ajustes').ontoggle=e=>{if(e.target.isConnected)ajustando=e.target.open}
   const etiqueta=()=>{
    const k=pref.estilo||(guia?sugerido():'')
    q('#sim-frase').textContent=k?t[k]+' · '+t['h'+k]:t.paso
    q('#sim-comparar').textContent=t.compararN+' · '+pref.cantidad
    if(api.rapido)q('#sim-rapido').hidden=!!(guia||excluir.length||modo||megas!==-1||inicial!==JSON.stringify(fijos)||JSON.stringify(pref)!==JSON.stringify(preferencias()))
   }
   for(const k of Object.keys(pref)){
    const el=q('#sim-'+k)
    if(el)el.onchange=()=>{pref[k]=el.type==='checkbox'?el.checked:typeof pref[k]==='number'?+el.value:el.value;etiqueta()}
   }
   etiqueta()
   q('#sim-megas').onchange=e=>{if(!guia)megas=+e.target.value;etiqueta()}
   q('#sim-plan').onchange=e=>{modo=e.target.value;etiqueta()}
   for(const b of dlg.querySelectorAll('[data-fijo],[data-veto]'))b.onclick=()=>{
    if(b.dataset.fijo!=null)fijos.splice(+b.dataset.fijo,1)
    else excluir.splice(+b.dataset.veto,1)
    opcionesSim()
   }
   if(error)q('[role=alert]').scrollIntoView({block:'center'})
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
    if(L.some(x=>excluir.some(s=>mismo(s,x.s)))){q('[role=alert]').textContent=t.imposible;return}
    fijos=L.map(x=>x.m.some(Boolean)||x.i?limpio(x):{s:x.s})
    opcionesSim()
   }
   q('#sim-comparar').disabled=fijos.length>5
   q('#sim-comparar').onclick=()=>ejecutar(undefined,undefined,true)
   if(!guia)q('#sim-inicio').onclick=()=>ejecutar()
  }
  async function ejecutar(semilla=Date.now()>>>0,ligera=navigator.hardwareConcurrency<=2||navigator.deviceMemory<=2,comparar=false,ajuste=null){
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
    const todos=api.rivales(),rivales=filtraRivales(todos,pref.contra)
    actual={...pref,guia,estilo:pref.estilo||(guia?sugerido():'')}
    const clave=JSON.stringify([actual,modo,megas,fijos,excluir])
    if(clave!==ultimo){historial.clear();ultimo=clave}
    if(!rivales.length)return opcionesSim(t.sinDatos)
    if(comparar&&!temporada(window.NOVEDADES||{}).vigente)return opcionesSim(t.sinDatos)
    if(!comparar&&fijos.some(x=>api.prohibido(x.s)||x.m&&(!api.permitido(x)||x.p.length!==6||x.p.reduce((a,b)=>a+b,0)>66)))return opcionesSim(t.error)
    const datos=prepara(api,ajuste||fijos,excluir,guia?2:megas,modo,rivales,semilla,ligera,comparar,[...historial],actual)
    if(ajuste)datos.anteriores=[]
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
     const {simular}=await import('./sim-motor.mjs?v=40')
     resultado=await simular({...datos,ligera:true},progreso,async()=>{if(!vigente())throw Error('cancel');await ceder()})
    }
    if(!vigente())return
    trabajo?.terminate();trabajo=null
    if(typeof resultado==='string')return opcionesSim(resultado==='faltan'?t.menos:t[resultado]||t.error)
    if(comparar){
     const naturalezas=await nombresNaturaleza(LG)
     if(!vigente())return
     resultado.forEach(r=>historial.add(r.clave))
     if(guia){
      const {alternativas}=await import('./sim-motor.mjs?v=40')
      if(vigente())pasos(resultado,rivales,naturalezas,todos,datos,alternativas)
     }
     else compara(resultado,rivales,naturalezas)
    }else informe(resultado,rivales,ajuste?regreso:opcionesSim)
   }catch(e){if(vigente()){console.error(e);opcionesSim(t[e.message]||t.error)}}
  }
  async function copia(valor,z=q('[role=status]')){
   try{await navigator.clipboard.writeText(valor);z.textContent=t.copiado}
   catch{z.innerHTML='<textarea readonly></textarea>';const a=z.firstChild;a.value=valor;a.select()}
  }
  const preparacion=['swordsdance','dragondance','nastyplot','quiverdance','calmmind','bulkup','irondefense','shellsmash','bellydrum','curse','coil','workup','agility']
  function pasos(resultados,rivales,naturalezas,todos,datos,alternativas){
   const torneo=todos.filter(e=>e.origen==='torneo'&&e.regulacion==='M-D'&&!e.m.some(x=>excluir.some(s=>mismo(s,x.s))))
   const ids=x=>x.s+'|'+x.i
   const pasos=['Mega A','Mega B',t.escudo,t.vel,t.hueco,t.hueco]
   const tipos=Object.keys(api.TY)
   function paso(camino,base=resultados[0].equipo){
    const i=camino.length
    const quedan=resultados.filter(r=>camino.every((x,j)=>ids(x)===ids(r.equipo[j])))
    if(i===6){
     const atras=()=>paso(camino.slice(0,-1),base)
     if(quedan.length)return compara(quedan,rivales,naturalezas,atras)
     regreso=atras
     return ejecutar(resultados[0].semilla,resultados[0].ligera,false,camino)
    }
    const opciones=[...new Map(quedan.map(r=>[ids(r.equipo[i]),r.equipo[i]])).values()]
    if(!opciones.length)opciones.push(base[i])
    for(const x of alternativas(datos,base,i)){
     if(opciones.length>=pref.cantidad)break
     if(!opciones.some(y=>ids(x)===ids(y)))opciones.push(x)
    }
    const razon=x=>{
     if(i===3)return mov(x.m.find(k=>['tailwind','trickroom','icywind','electroweb','thunderwave','scaryface','nuzzle','bulldoze'].includes(k)))
     const cubre=tipos.filter(k=>effx(k,x)<1&&camino.some(y=>effx(k,y)>1))
     return cubre.length?t.resiste+' · '+cubre.map(k=>api.TY[k][0]).join(' / '):x.m.map(mov).join(' · ')
    }
    const muestra=torneo.map(e=>({e,n:[...camino,opciones[0]].filter(x=>e.m.some(y=>x.s===y.s)).length})).filter(o=>o.n).sort((a,b)=>b.n-a.n).slice(0,2)
    pinta(`<div class="sim-tasa"><b>M-D · ${esc(resumen())}</b><h3>${i+1}/6 · ${pasos[i]}</h3><progress max="6" value="${i+1}"></progress></div>
     <div class="sim-fila">${camino.map(x=>`<span>${fx(x,34)}${esc(nomx(x))}</span>`).join('')}</div>
     ${opciones.map((x,j)=>`<button class="sim-paso" data-simslot="${j}">${fx(x,48)}<span><b>${esc(nomx(x))} · ${esc(obj(x.i))}</b><small>${esc(razon(x))}</small></span>›</button>`).join('')}
     <div class="sim-grid">${boton('anterior',t.volver)}${boton('todas',t.compararN+' · '+resultados.length)}</div>
     ${muestra.length?'<b>'+t.torneo+'</b>':''}
     ${muestra.map(({e})=>`<details><summary>${esc(e.autor||e.nombre)} · ${esc(e.evento||e.fuente||'M-D')}</summary>
      <div class="sim-seis">${e.m.map(y=>fx(y,35)).join('')}</div>${esc(e.m.map(nomx).join(' · '))}
      ${/^https:\/\//.test(e.enlace)?`<a href="${esc(e.enlace)}" target="_blank" rel="noopener noreferrer"> ↗ ${t.torneo}</a>`:''}</details>`).join('')}`)
    for(const b of dlg.querySelectorAll('[data-simslot]'))b.onclick=()=>{
     const x=opciones[b.dataset.simslot],sig=base.slice();sig[i]=x
     paso([...camino,x],quedan.find(r=>ids(r.equipo[i])===ids(x))?.equipo||sig)
    }
    q('#sim-anterior').onclick=()=>i?paso(camino.slice(0,-1),base):opcionesSim()
    q('#sim-todas').onclick=()=>compara(resultados,rivales,naturalezas,()=>paso(camino,base))
   }
   paso([])
  }
  function imagenEquipo(mons){
   const c=document.createElement('canvas'),ctx=c.getContext('2d')
   c.width=1200;c.height=1200
   const grad=ctx.createLinearGradient(0,0,1200,1200)
   grad.addColorStop(0,'#492391');grad.addColorStop(1,'#130d2d')
   ctx.fillStyle=grad;ctx.fillRect(0,0,1200,1200)
   function texto(s,x,y,tam,color='#fff',max=490){
    ctx.font='bold '+tam+'px system-ui, sans-serif';ctx.fillStyle=color;ctx.fillText(s,x,y,max)
   }
   texto('ENTRENADOR CHAMPIONS',55,78,42,'#d4ff58',1030)
   texto('M-D   /   '+resumen(),55,133,33,'#fff',1080)
   mons.forEach((x,j)=>{
    const a=46+562*(j%2),b=174+318*Math.floor(j/2)
    const bloque=(x,y,w,h,r,color)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill()}
    bloque(a,b,546,298,26,'#fffcff')
    const ts=forma(x).t
    ts.forEach((k,i)=>bloque(a+24+i*66,b+20,60,10,5,api.TY[k][1]))
    texto('0'+(j+1),a+465,b+54,29,'#77649b')
    texto(nomx(x),a+24,b+81,37,'#271647',483)
    texto(obj(x.i)+' · '+api.hab(x.a),a+24,b+121,25,'#613aa0')
    x.m.forEach((k,i)=>texto(mov(k),a+24+i%2*250,b+173+Math.floor(i/2)*40,24,'#2c2146',234))
    texto(x.p.map((p,i)=>KE[i]+' '+p).join('   '),a+24,b+269,21,'#53416e')
   })
   texto('entrenadorchampions.com',48,1166,25,'#d4ff58')
   c.toBlob(b=>{if(b)descarga(b,'png')})
  }
  function descarga(blob,ext){
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Champions.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  function ajustes(r,rivales,volver){
   const z=q('#sim-cambios')
   if(!z||!r.duros.length)return
   const turnoLocal=turno
   import('./sim-motor.mjs?v=40').then(({valida})=>{
    if(turno!==turnoLocal||!z.isConnected)return
    const datos=prepara(api,r.equipo,excluir,guia?2:megas,modo,[],0,true,false,[],actual)
    const lista=[],usados=new Set(),vetados=s=>[...excluir,...r.equipo.map(x=>x.s)].some(k=>mismo(s,k))
    const pool=datos.opciones.filter(x=>!vetados(x.s)&&!x.extra&&(!guia||!x.orden))
    for(const d of r.duros){
     const [a,b,k]=d.ko,x=rivales.find(e=>e.id===d.id).m[a],tipo=D.moves[k].t
     let n=0
     for(const j of [...new Set([+b,0,1,2,3,4,5])]){
      const y=r.equipo[j]
      if(fijos.some(f=>mismo(f.s,y.s)))continue
      for(const candidato of pool){
       const w=candidato.x
       if(usados.has(w.s)||r.equipo.some((v,i)=>i!==j&&v.i===w.i)||!!candidato.mega!==!!datos.fijos[j].mega)continue
       const m=w.m.find(m=>D.moves[m].p&&effx(D.moves[m].t,x)>1)
       const resiste=effx(tipo,w)<1&&effx(tipo,w)<effx(tipo,y)
       if(!m&&!resiste)continue
       const equipo=datos.fijos.slice();equipo[j]=candidato
       if(!valida(equipo,datos))continue
       usados.add(w.s)
       const razon=resiste?t.resiste+' '+mov(k):mov(m)+' '+t.golpe+' '+nomx(x)
       lista.push({equipo:equipo.map(v=>v.x),titulo:nomx(y)+' → '+nomx(w),motivo:nomx(x)+' · '+razon})
       if(++n===2)break
      }
      if(n===2)break
     }
    }
    if(!lista.length)return
    z.innerHTML='<h3>'+t.consejo+'</h3>'+lista.map((o,i)=>`<button data-cambio40="${i}"><b>${esc(o.titulo)}</b><small>${esc(o.motivo)}</small>${t.probar}</button>`).join('')
    for(const el of z.querySelectorAll('button'))el.onclick=()=>{
     regreso=()=>informe(r,rivales,volver)
     ejecutar(r.semilla,r.ligera,false,lista[el.dataset.cambio40].equipo)
    }
   }).catch(()=>{})
  }
  function compara(resultados,rivales,naturalezas,atras=opcionesSim){
   const rivalesPorId=new Map(rivales.map(e=>[e.id,e]))
   const climas={drizzle:'rain',drought:'sun',snowwarning:'snow',sandstream:'sand',raindance:'rain',sunnyday:'sun',snowscape:'snow',sandstorm:'sand'}
   const habilidad=x=>api.mega(x.s,x.i)?.a[0]||x.a
   const hab=api.hab||((a)=>D.abil[a].e)
   const activa=(x,k)=>k==='setup'?x.m.find(m=>preparacion.includes(m)):k==='screens'?x.m.find(m=>['lightscreen','reflect','auroraveil'].includes(m)):k&&k!=='balance'&&(x.m.find(m=>m===k||climas[m]===k)||climas[habilidad(x)]===k)
   const golpe=x=>x.m.filter(k=>D.moves[k].p&&!['fakeout','firstimpression','suckerpunch','explosion','selfdestruct','earthquake','surf','discharge','boomburst','lavaplume','bulldoze'].includes(k))
    .sort((a,b)=>fuerza(x,b)-fuerza(x,a))[0]
   const fuerza=(x,k)=>{
    const m=D.moves[k]
    return m.p*(m.q||100)*(forma(x).t.includes(m.t)?1.5:1)
   }
   function rol(x){
    const clima=climas[habilidad(x)]?hab(habilidad(x)):mov(x.m.find(k=>climas[k])||'')
    const m=golpe(x)
    if(x.m.includes('tailwind')&&(modo!=='trickroom'||!x.m.includes('trickroom')))return t.viento
    if(x.m.includes('trickroom'))return t.sala
    if(clima)return t.clima.replace('{m}',clima)
    if(x.m.some(k=>['followme','ragepowder'].includes(k)))return t.cubre
    if(x.m.includes('fakeout'))return t.frena
    if(m)return t[D.moves[m].c==='P'?'fisico':'especial'].replace('{m}',mov(m))
    return t.apoyo.replace('{m}',mov(x.m[0]))
   }
   function apertura(r){
    const equipo=r.equipo,orden=[...new Set([...r.seleccion].map(Number).concat([0,1,2,3,4,5]))]
    const plan=modo||['tailwind','trickroom'].find(k=>equipo.some(x=>activa(x,k)))
    const desgaste=x=>x.m.find(m=>['toxic','leechseed','willowisp','yawn','snarl','saltcure'].includes(m))
    const stall=actual?.estilo==='stall'&&!modo
    const i=equipo.findIndex(x=>stall?desgaste(x):activa(x,plan)),a=equipo[i<0?orden[0]:i]
    const apoyo=x=>['fakeout','followme','ragepowder'].find(k=>x.m.includes(k))
    const otros=orden.map(j=>equipo[j]).filter(x=>x!==a&&!(api.mega(a.s,a.i)&&api.mega(x.s,x.i)))
    const climaRapido={rain:'swiftswim',sun:'chlorophyll',snow:'slushrush',sand:'sandrush'}
    const b=(climaRapido[plan]&&otros.find(x=>habilidad(x)===climaRapido[plan]||plan==='rain'&&x.m.includes('electroshot')))||
     (['trickroom','setup'].includes(plan)&&otros.find(apoyo))||otros.find(golpe)||otros[0]
    const accion=(x,k)=>typeof k==='string'?k:apoyo(x)||golpe(x)||x.m.find(m=>m!=='trickroom'&&m!=='tailwind')||x.m[0]
    const primero=accion(a,stall?desgaste(a):activa(a,plan))
    const segundo=plan==='rain'&&b.m.includes('electroshot')?'electroshot':primero==='fakeout'?golpe(b)||accion(b):accion(b)
    return [[a,primero],[b,segundo]]
   }
   function tarjeta(r,i){
    const mons=r.equipo,pares=apertura(r)
    const cruces=r.cruces.slice().sort((a,b)=>b.gana-a.gana||b.tablas-a.tablas)
    const fila=d=>{
     const e=rivalesPorId.get(d.id)
     return `<details><summary>${esc(e.m.slice(0,2).map(nomx).join(' + '))} · ${d.gana}/${r.rondas}</summary>
      <b>${esc(e.autor||e.nombre)}</b><div>${esc(e.m.map(nomx).join(' · '))}</div></details>`
    }
    const tasa=(r.victorias/r.partidas).toLocaleString(LG,{style:'percent',maximumFractionDigits:1})
    return `<article class="sim-opcion">
     <header><h3>${'ABCDE'[i]} · ${esc(pares.map(([x])=>nomx(x)).join(' + '))}</h3>
      <span>${t.ganadas} · <b>${tasa}</b> (${r.victorias}/${r.partidas})</span></header>
     <div class="sim-plantilla">${mons.map(x=>`<div>${fx(x,38)}<span>${esc(nomx(x))}</span></div>`).join('')}</div>
     ${r.pruebas?.length?'<small>'+t.mezcla+' · '+esc(r.pruebas.map(nom).join(' · '))+'</small>':''}
     <section class="sim-jugada"><b>${t.inicio}</b>${pares.map(([x,k])=>`<div>${esc(nomx(x))} → <strong>${esc(mov(k))}</strong></div>`).join('')}</section>
     <div class="sim-grid"><button class="go" data-guardar>${guia?t.abrir:t.guardar}</button><button data-copiar>${t.copiar}</button></div>
     <button data-png>${t.imagen} · PNG</button><div role="status"></div>
     <details class="sim-sets"><summary>${t.ver}</summary>${mons.map(x=>`<section>
      <b>${esc(nomx(x))}</b> · ${esc(obj(x.i))}
      <div>${esc(hab(x.a))}${x.a!==habilidad(x)?' → '+esc(hab(habilidad(x))):''} · ${esc(naturalezas[x.n]||x.n)}</div>
      <p>${esc(rol(x))}</p><div>${esc(x.m.map(mov).join(' · '))}</div></section>`).join('')}</details>
     <section><b>${t.mejor}</b>${cruces.slice(0,2).map(fila).join('')}</section>
     <section><b>${t.peor}</b>${cruces.slice(2).reverse().slice(0,2).map(fila).join('')}</section>
     <button data-informe>${t.detalle}</button>
    </article>`
   }
   pinta(`<b>${esc(resumen())}</b><div class="sim-grid">${boton('otras',t.otra,'go')}${boton('volver',t.volver)}</div>
    ${resultados[0].ligera?'<b>'+t.ligera+'</b>':''}<div class="sim-trio">${resultados.map(tarjeta).join('')}</div>${aviso}`)
   dlg.classList.add('sim-amplio')
   q('#sim-otras').onclick=()=>ejecutar(undefined,undefined,true)
   q('#sim-volver').onclick=()=>atras()
   dlg.querySelectorAll('.sim-opcion').forEach((el,i)=>{
    const r=resultados[i]
    el.querySelector('[data-guardar]').onclick=()=>{
     dlg.close();api.cerrar?.();api.guardar(r.equipo,'guardar')
    }
    el.querySelector('[data-png]').onclick=()=>imagenEquipo(r.equipo)
    el.querySelector('[data-copiar]').onclick=()=>copia(api.sdTxt({name:t.titulo,mons:r.equipo}),el.querySelector('[role=status]'))
    el.querySelector('[data-informe]').onclick=()=>{
     const salida=apertura(r).map(([x])=>r.equipo.indexOf(x))
     const seleccion=[...new Set([...salida,...[...r.seleccion].map(Number)])].slice(0,4)
     const scroll=dlg.scrollTop
     informe({...r,seleccion},rivales,()=>{compara(resultados,rivales,naturalezas,atras);dlg.scrollTop=scroll})
    }
   })
  }
  function informe(r,rivales,volver=opcionesSim){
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
    ${r.pruebas?.length?'<small>'+t.mezcla+' · '+esc(r.pruebas.map(nom).join(' · '))+'</small>':''}
    ${seleccion(r.seleccion)}
    <div class="sim-grid">${acciones.map(k=>boton(k,k==='guardar'&&guia?t.abrir:t[k],k==='guardar'?'go':'')).join('')}${boton('pdfimg',t.detalle+' · PNG')}</div>
    <div role="status"></div>
    <div id="sim-cambios"></div>
    ${duros.length?'<h3>'+t.rivales+'</h3>'+duros.join(''):''}
    ${consejos.size?'<h3>'+t.consejo+'</h3>'+[...consejos].map(c=>'<div>'+esc(c)+'</div>').join(''):''}
    <details><summary>${t.texto}</summary><pre>${esc(texto)}</pre></details>`)
   ajustes(r,rivales,volver)
   const informeTexto=[q('.sim-tasa').innerText,q('.sim-mons').innerText,q('.sim-par').innerText,...Array.from(dlg.querySelectorAll('article'),a=>a.innerText),...consejos].join('\n')
   for(const destino of ['guardar','dano','combates'])q('#sim-'+destino).onclick=()=>{
    dlg.close();api.cerrar?.()
    const d=r.duros[0],rival=d&&rivales.find(e=>e.id===d.id).m[d.ko[0]]
    api.guardar(mons,destino,mons[r.seleccion[0]],rival)
   }
   q('#sim-copiar').onclick=()=>copia(texto)
   q('#sim-enlace').onclick=()=>{
    const perfil=pref.combates||pref.contra?pref.combates+'-'+(pref.contra||'all')+'-':''
    copia(api.BASE+'#sim='+r.semilla+'-'+Number(r.ligera)+'-'+perfil+api.codifica(team))
   }
   q('#sim-texto').onclick=()=>descarga(new Blob([texto+'\n\n'+informeTexto],{type:'text/plain;charset=utf-8'}),'txt')
   q('#sim-imagen').onclick=()=>imagenEquipo(mons)
   q('#sim-pdfimg').onclick=()=>{
    const c=document.createElement('canvas'),ctx=c.getContext('2d'),lineas=[]
    c.width=1080;ctx.font='30px sans-serif'
    for(const l of informeTexto.split('\n')){
     let s=''
     for(const a of l){if(ctx.measureText(s+a).width>966){lineas.push(s);s=''}s+=a}
     if(s.trim())lineas.push(s)
    }
    c.height=194+lineas.length*44;ctx.fillStyle='#21153e';ctx.fillRect(0,0,c.width,c.height)
    ctx.fillStyle='#d3ff61';ctx.font='bold 44px sans-serif';ctx.fillText('Entrenador Champions',52,80)
    lineas.forEach((s,i)=>{ctx.fillStyle=i?'white':'#d3ff61';ctx.font=i?'30px sans-serif':'bold 42px sans-serif';ctx.fillText(s,52,155+44*i)})
    c.toBlob(b=>descarga(b,'png'))
   }
   q('#sim-volver').onclick=()=>volver()
  }
  opcionesSim();dlg.showModal()
  if(api.compartido){
   const m=api.compartido.match(/^(\d{1,10})-([01])-(?:(0|48|192|768|1536)-(all|torneo|climas|tailwind|trickroom)-)?(e=.{1,4096})$/),team=m&&api.descodifica(m[5])
   if(team?.mons.length!==6)return opcionesSim(t.error)
   pref.combates=Number(m[3]||0);pref.contra=m[4]==='all'?'':m[4]||''
   fijos=team.mons;ejecutar(+m[1],!!+m[2])
  }
 }
 return {abrir}
})()
