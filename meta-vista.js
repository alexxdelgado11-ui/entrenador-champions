const MetaVista=(()=>{
 let base,R,nucleos,observador;
 const estado={busca:'',tipo:'',seleccion:'',limites:{}};
 function resumen({M,sinIdRepetido,mega}){
  if(base!==M.equipos){
   base=M.equipos;
   R=MetaDatos.resumen(MetaDatos.prepara(sinIdRepetido(base),mega));
   nucleos=null
  }
  return R
 }
 function grupos(){return nucleos??=MetaDatos.nucleos(R.filas)}
 function abrir(z,api){
  const {M,LG,P,NT,TY,KE,esc,nk,nom,mov,obj,hab,imO,ficha}=api;
  resumen(api);
  const t=MetaIdioma(LG),num=n=>n.toLocaleString(LG),total=n=>num(n)+' '+t.equipos;
  const formato=new Intl.NumberFormat(LG,{style:'percent',maximumFractionDigits:1});
  const pct=(n,d)=>n&&n/d<.0005?'&lt;'+formato.format(.001):formato.format(n/d);
  const fecha=new Intl.DateTimeFormat(LG,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const fechas=(a,b)=>fecha.formatRange(new Date(a),new Date(b));
  const rango=l=>l.length?fechas(l.at(-1).fecha,l[0].fecha):'';
  const foto=(s,n=44)=>ficha(P[s],n,!!P[s].of);
  const encabezado=(k,txt)=>`<div class="mt-heading"><h2>${t[k]}</h2>${txt?'<small>'+txt+'</small>':''}</div>`;
  const vacio='<p class="mut">'+t.vacio+'</p>';
  if(!R.filas.length){z.innerHTML='<h2>Meta</h2>'+vacio+'<a class="bt" href="#copiar">'+api.tr('Comunidad')+'</a>';return}
  const n=R.uso.total;
  const bloques=['uso',...(R.tendencia?['tendencias']:[]),'megas','nucleos','ganadores','objetos','ficha'];
  const opciones=Object.entries(TY).map(([v,[nombre]])=>`<option value="${v}">${esc(nombre)}</option>`).join('');
  z.innerHTML=`<div class="mt" data-nt>
   <div class="mt-head">
    <div><h2>Meta <span>${t.reg} ${esc(M.reg)}</span></h2>
    <p><b>${total(n)}</b> · ${rango(R.filas)}</p></div>
    <select aria-label="${t.bloques}" id="mt-jump"><option value="">${t.bloques}</option>${bloques.map(k=>'<option value="'+k+'">'+t[k]+'</option>').join('')}</select>
   </div>
   <div class="mt-grid" id="mt-uso">
    <div class="mt-rank">
     ${encabezado('uso',Orden.t('uso'))}
     <div class="mt-filter"><input type="search" id="mt-q" aria-label="${t.buscar}" placeholder="${t.buscar}" value="${esc(estado.busca)}">
     <select id="mt-type" aria-label="${t.tipos}"><option value="">${t.tipos}</option>${opciones}</select></div>
     <div id="mt-list"></div>
    </div>
    <aside id="mt-side"></aside>
   </div>
   ${bloques.slice(1).map(k=>'<div class="mt-block" id="mt-'+k+'"></div>').join('')}
   <dialog id="mt-detail" aria-label="${t.ficha}"></dialog>
   <dialog id="mt-teams" aria-label="${t.ver}"></dialog>
  </div>`;
  const q=s=>z.querySelector(s),detail=q('#mt-detail'),teams=q('#mt-teams');
  q('.mt-filter').append(q('#mt-jump'));
  const ancho=()=>getComputedStyle(q('#mt-side')).display!=='none';
  const abrirModal=(d,titulo,html)=>{
   d.innerHTML=`<div class="mt-modal"><div class="mt-hd"><h3>${esc(titulo)}</h3><button data-close>× ${t.cerrar}</button></div>${html}</div>`;
   if(!d.open)d.showModal();
   d.scrollTop=0
  };
  // Limitar el DOM también en núcleos con miles de combinaciones.
  function pagina(c,id,datos,render,paso=8){
   let hasta=Math.min(datos.length,estado.limites[id]||paso);
   const mas=document.createElement('button');
   mas.className='mt-more';
   const pinta=desde=>{
    mas.remove();
    c.insertAdjacentHTML('beforeend',datos.slice(desde,hasta).map((v,i)=>render(v,i+desde)).join(''));
    if(id==='uso')for(const b of c.querySelectorAll('button[data-key]'))b.setAttribute('aria-pressed',b.dataset.key===estado.seleccion);
    if(hasta<datos.length){mas.textContent=t.mas+' · '+num(hasta)+' / '+num(datos.length);c.append(mas)}
   };
   mas.onclick=()=>{
    const desde=hasta;
    hasta=Math.min(datos.length,hasta+paso);
    estado.limites[id]=hasta;
    pinta(desde)
   };
   c.innerHTML=datos.length?'':vacio;pinta(0)
  }
  const barra=(n,d)=>`<span class="mt-bar"><i style="width:${100*n/d}%"></i></span>`;
  const boton=(accion,v,clase,html)=>`<button class="${clase}" data-mt="${accion}" data-key="${esc(v)}">${html}</button>`;
  const fila=({k,n},d,titulo,icono='',accion='',pos='',extra='')=>{
   const suficiente=d>=MetaDatos.minimo;
   const body=`${pos?'<span class="mt-pos">'+pos+'</span>':''}${icono}<span class="mt-info"><span class="mt-dato"><strong>${titulo}</strong>
    <span>${suficiente?'<b>'+pct(n,d)+'</b>':'<small>'+num(n)+' / '+num(d)+'</small>'}</span></span>${suficiente?barra(n,d):''}${extra}</span>`;
   return accion?boton(accion,k,'mt-row',body):'<div class="mt-row">'+body+'</div>'
  };
  const serie=(clave,m,nombre,icono=()=>'',accion='')=>{
   if(!m.total)return '';
   return `<div class="mt-stat"><h4>${t[clave]}</h4><small>${t.dato} · ${num(m.total)}${m.total<MetaDatos.minimo?' · '+t.minimo:''}</small>${m.datos.slice(0,4).map(x=>fila(x,m.total,esc(nombre(x.k)),icono(x.k),accion)).join('')}</div>`
  };
  function perfil(s){
   const f=MetaDatos.ficha(R.filas,s);
   const puntos=k=>k.split('/').map((v,i)=>+v?KE[i]+' '+v:'').filter(Boolean).join(' · ');
   return `<div class="mt-profile"><div class="mt-id">${foto(s,62)}<div><small>${t.ficha}</small><h3>${esc(nom(s))}</h3>
    <small>${total(f.datos.length)} · ${rango(f.datos)}</small></div></div>
    <div class="mt-actions">${boton('ver',s,'go',t.ver)}${boton('dano',s,'',t.dano)}${boton('crear',s,'',t.crear)}${boton('dex',s,'','Pokédex')}</div>
    <small>${t.minimo}</small>
    ${serie('objetos',f.item,obj,imO,'item')}
    ${serie('habilidad',f.habilidad,hab)}
    ${serie('naturaleza',f.naturaleza,k=>NT[k][0])}
    ${serie('movimientos',f.movimientos,mov)}
    ${serie('puntos',f.puntos,puntos)}
    ${serie('socios',f.socios,nom,k=>foto(k,34),'perfil')}</div>`
  }
  function elige(s,mostrar=false){
   estado.seleccion=s;
   for(const b of z.querySelectorAll('#mt-list button[data-key]'))b.setAttribute('aria-pressed',b.dataset.key===s);
   const side=q('#mt-side'),html=perfil(s);
   side.innerHTML=html;side.scrollTop=0;
   q('#mt-ficha').innerHTML=boton('perfil',s,'mt-row',foto(s)+'<strong>'+t.ficha+' · '+esc(nom(s))+'</strong> ›');
   if(mostrar){
    if(!ancho()||detail.open)abrirModal(detail,nom(s),html);
    else if(side.getBoundingClientRect().bottom<140||side.getBoundingClientRect().top>innerHeight-100)q('#mt-uso').scrollIntoView()
   }
  }
  function ranking(){
   const texto=nk(estado.busca).trim();
   const datos=R.uso.datos.map((x,i)=>({...x,pos:i+1})).filter(({k})=>
    (!estado.tipo||P[k].t.includes(estado.tipo))&&nk(nom(k),k,P[k].es||'').includes(texto));
   pagina(q('#mt-list'),'uso',datos,x=>fila(x,n,esc(nom(x.k)),foto(x.k),'perfil',x.pos),12);
   q('#mt-side').hidden=!datos.length;
   if(datos.length)elige(datos.find(x=>x.k===estado.seleccion)?.k||datos[0].k)
  }
  q('#mt-type').value=estado.tipo;
  q('#mt-q').oninput=q('#mt-type').onchange=()=>{
   estado.busca=q('#mt-q').value;estado.tipo=q('#mt-type').value;delete estado.limites.uso;
   ranking();
   if(q('#mt-list').getBoundingClientRect().top<q('.mt-filter').getBoundingClientRect().bottom)q('#mt-uso').scrollIntoView()
  };
  ranking();
  q('#mt-jump').onchange=e=>{
   const id=e.target.value;e.target.value='';
   if(id==='ficha')elige(estado.seleccion,true);
   else if(id)q('#mt-'+id).scrollIntoView()
  };
  const periodo=c=>c?`<small class="mt-period">${t.cambio}${Math.min(c.anterior,c.actual)<100?' · '+Orden.t('muestra'):''}<br>${fechas(c.previo,c.hasta)} · ${total(c.anterior)}<br>${fechas(c.inicio,c.fin)} · ${total(c.actual)}</small>`:'';
  function cambio(c,k){
   const v=c?.cambios.get(k);
   if(!v?.delta)return '';
   const sube=v.delta>0,alto=Math.abs(v.delta)>=5;
   return `<span class="mt-delta ${sube?'up':'down'}"><b>${sube?'↑ '+(alto?t.mucho:t.sube):'↓ '+(alto?t.cae:t.baja)}</b>
    <span>${pct(v.antes,c.anterior)} → ${pct(v.hoy,c.actual)}</span></span>`
  }
  if(R.tendencia){
   const c=R.tendencia;
   q('#mt-tendencias').innerHTML=encabezado('tendencias')+periodo(c)+'<div class="mt-grid"><div id="mt-up"></div><div id="mt-down"></div></div>';
   for(const signo of [1,-1]){
    const datos=[...c.cambios.values()].filter(x=>signo*x.delta>0).sort((a,b)=>signo*(b.delta-a.delta));
    const id=signo===1?'up':'down';
    pagina(q('#mt-'+id),id,datos,({k})=>boton('tendencia',k,'mt-row',foto(k)+'<span class="mt-info"><strong>'+esc(nom(k))+'</strong>'+cambio(c,k)+'</span>'),4)
   }
  }
  q('#mt-megas').innerHTML=encabezado('megas',t.formas+' · '+num(R.solas.total))+
   `<div class="mt-grid"><div><h3>${t.sola}</h3><div id="mt-solas"></div></div><div><h3>${t.pareja}</h3><div id="mt-parejas"></div></div></div>`;
  const nombres=k=>k.split('|').map(nom).join(' + ');
  const fotos=(k,tam)=>'<span class="mt-six">'+k.split('|').map(s=>foto(s,tam)).join('')+'</span>';
  for(const id of ['solas','parejas']){
   pagina(q('#mt-'+id),id,R[id].datos,x=>fila(x,R[id].total,esc(nombres(x.k)),fotos(x.k,36),id),5)
  }
  const tamanos=[2,3,4,5,6];
  q('#mt-nucleos').innerHTML=encabezado('nucleos',total(n))+'<div class="mt-grid">'+tamanos.map(i=>
   '<div><h3>'+i+' Pokémon</h3><div id="mt-core'+i+'"></div></div>').join('')+'</div>';
  function pintaNucleos(){
   nucleos??=MetaDatos.nucleos(R.filas);
   const activos=tamanos.filter(i=>nucleos[i]?.length);
    if(!activos.length){zona.hidden=true;q('#mt-jump option[value=nucleos]')?.remove();return}
    for(const i of tamanos)q('#mt-core'+i).parentElement.hidden=!activos.includes(i);
    for(const i of activos)pagina(q('#mt-core'+i),'core'+i,nucleos[i],(x,j)=>
    boton('core',x.k,'mt-row mt-core',`<span class="mt-info"><span class="mt-dato">${fotos(x.k,38)}<span><b>${pct(x.n,n)}</b></span></span>
    ${barra(x.n,n)}<small>#${j+1} · ${esc(nombres(x.k))}</small></span>`),4)
  }
  const tarjeta=({e,miembros,fecha},ganador=false)=>{
   const linea=[e.evento||e.nombre,e.autor].filter(Boolean).map(esc);
   return boton('equipo',e.id,'mt-team',`<span class="mt-dato"><strong>${ganador?'🏆 #1 · ':''}${linea[0]}</strong><small>${fechas(fecha,fecha)}</small></span>
    <span class="mt-dato"><span>${linea[1]||''}</span><b>${e.codigo?'ID · ':''}${t.ver} ›</b></span>
    <span class="mt-roster">${miembros.map(m=>`<span>${foto(m.s,38)}<span>${esc(nom(m.s))}</span><small>${m.item?imO(m.item)+esc(obj(m.item)):t.pendiente}</small></span>`).join('')}</span>`)
  };
  q('#mt-ganadores').innerHTML=encabezado('ganadores',total(R.ganadores.length))+'<div id="mt-wins" class="mt-grid"></div>';
  pagina(q('#mt-wins'),'wins',R.ganadores,f=>tarjeta(f,true),4);
  q('#mt-objetos').innerHTML=encabezado('objetos',t.completas+' · '+num(R.objetos.total)+' · '+rango(R.items))+
   periodo(R.tendenciaObj)+'<div id="mt-items" class="mt-grid"></div>';
  pagina(q('#mt-items'),'items',R.objetos.datos,(x,i)=>fila(x,R.objetos.total,esc(obj(x.k)),imO(x.k),'item',i+1,cambio(R.tendenciaObj,x.k)),10);
  const prioridad=({e})=>2*!!e.codigo+Number(e.faltas.every(l=>!l.length));
  function verLista(accion,k){
   let datos,titulo=nombres(k),antes='';
   if(accion==='item'){
    titulo=obj(k);
    datos=R.items.filter(f=>f.miembros.some(m=>m.item===k));
    const llevan=MetaDatos.lista(datos,f=>f.miembros.filter(m=>m.item===k).map(m=>m.s));
    antes=serie('llevan',llevan,nom,s=>foto(s,36))
   }else{
    const claves=k.split('|');
    datos=R.filas.filter(f=>accion==='solas'?f.conMega&&f.megas.length===1&&f.megas[0]===k:
     accion==='parejas'?f.conMega&&claves.every(s=>f.megas.includes(s)):claves.every(s=>f.mons.includes(s)))
   }
   delete estado.limites.lista;
   abrirModal(teams,titulo,'<small>'+total(datos.length)+' · '+rango(datos)+'</small>'+antes+'<div id="mt-results"></div>');
   pagina(q('#mt-results'),'lista',datos.sort((a,b)=>prioridad(b)-prioridad(a)),f=>tarjeta(f),6)
  }
  z.onclick=e=>{
   const b=e.target.closest('button');
   if(b?.hasAttribute('data-close'))return b.closest('dialog').close();
   if(!b?.dataset.mt)return;
   const {mt,key}=b.dataset;
   if(mt==='perfil')return elige(key,true);
   if(mt==='tendencia')return abrirModal(detail,nom(key),perfil(key));
   if(mt==='equipo')return api.equipo(key);
   if(['dano','crear','dex'].includes(mt)){
    if(detail.open)detail.close();
    return api[mt](key)
   }
   verLista(mt,key)
  };
  // No retrasar el primer dibujo del ranking por las combinaciones.
  const zona=q('#mt-nucleos');
  observador?.disconnect();
  const observer=observador=new IntersectionObserver(entries=>{
   if(entries.some(x=>x.isIntersecting)){observer.disconnect();pintaNucleos()}
  },{rootMargin:'900px'});
  observer.observe(zona);
  for(const i of tamanos)q('#mt-core'+i).textContent=api.tr('Cargando…')
 }
 return {abrir,resumen,grupos}
})();
