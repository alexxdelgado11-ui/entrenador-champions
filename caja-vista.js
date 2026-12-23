// La ventana de Mi caja. En ordenador, tres columnas: equipo, caja y ficha. En móvil, equipo arriba, caja a todo el ancho
// y la ficha en un panel que sube desde abajo. Lo que se guarda está en caja.js.
const CajaVista=(()=>{
 const TAM=Caja.TAM,MOVIL=matchMedia('(max-width:899px)');
 let K=null,E=null,relojAviso=0; // E: lo que se está viendo
 const $=(s,r=document)=>r.querySelector(s),vivo=()=>!!E&&!!$('#almacen');
 const H=()=>Caja.datos().h,pagDe=i=>Math.floor(i/TAM);
 const hueco=i=>H()[i]||null;
 // Sin set se enseña uno recomendado. Un Pokémon que no está en los datos no tiene ficha.
 const setDe=h=>Caja.esSet(h.x)?K.limpio(h.x):K.elegido4(h.x.s);
 const nombre=h=>Caja.hay(h.x.s)?K.nomx(setDe(h)):h.x.s;
 const ocupados=p=>H().slice(p*TAM,p*TAM+TAM).filter(Boolean).length;
 const nomCaja=p=>`Caja ${p+1}`;
 const SIN='<span class="sinDatos" aria-hidden="true">?</span>';
 const cara=(h,s)=>Caja.hay(h.x.s)?K.fx(setDe(h),s):SIN;
 // Todo lo que se puede buscar de un Pokémon: nombre, tipo, apodo, objeto, movimientos y habilidad, en español y en el idioma elegido.
 function texto(h){
  const s=h.x.s,{D,P,TY}=K;
  if(!Caja.hay(s))return K.nk(s,h.x.apodo||'',h.x.s.replace(/-/g,' '));
  const x=setDe(h),m=K.forma(x),da=(T,k)=>T[k]?[T[k].e,T[k].es||'',T[k].n||'']:[];
  return K.nk(P[s].e,P[s].es||'',s,m.e,x.apodo||'',...m.t.map(t=>TY[t][0]),...da(D.items,x.i),...da(D.abil,x.a),...x.m.flatMap(k=>da(D.moves,k)))
 }
 const busca=q=>{const P_=K.nk(q.trim()).split(/\s+/).filter(Boolean);return H().map((h,i)=>{if(!h)return -1;const t=texto(h);return P_.every(p=>t.includes(p))?i:-1}).filter(i=>i>=0)};
 // «este»: el mismo set está en el equipo. «otro»: está la especie con otro set.
 function enEquipo(h,t){
  const L=t?.mons.filter(m=>m.s===h.x.s)||[];
  if(!L.length)return '';
  const f=Caja.firma(setDe(h));
  return L.some(m=>Caja.firma(K.limpio(m))===f)?'este':'otro'
 }

 // ---------- Abrir ----------
 function abre(K_,inicial){
  K=K_;
  let i=-1;
  if(inicial?.s){const f=Caja.firma(K.limpio(inicial));i=H().findIndex(h=>h&&Caja.esSet(h.x)&&Caja.hay(h.x.s)&&Caja.firma(K.limpio(h.x))===f)}
  const deja=E?.sigue;
  E={pag:deja?.pag||0,act:-1,eq:-1,vista:'caja',panel:'',q:'',en:-1,mueve:null,aviso:null};
  if(i>=0){E.act=i;E.pag=pagDe(i);E.panel='ficha'}
  else if(!deja){const j=H().findIndex(Boolean);E.pag=j<0?0:pagDe(j)}
  pinta()
 }
 function pinta(){
  const d=$('#dlg'),z=$('#dl');
  z.innerHTML=`<div id="almacen">
   <div class="cabCaja"><h2 tabindex="-1" autofocus>Mi caja</h2><span class="cuentaCaja" id="cuentaCaja" data-nt></span><button id="soloCaja4"></button><button id="finCaja4" aria-label="Cerrar Mi caja">✕</button>
    <input id="filtroCaja4" type="search" placeholder="Nombre, tipo, objeto, movimiento…" aria-label="Buscar en Mi caja por nombre, apodo, tipo, objeto, movimiento o habilidad" autocomplete="off" enterkeyhint="search"></div>
   <div id="fallaCaja" role="alert" hidden><span>No se ha guardado el último cambio. El navegador está lleno o no deja guardar. Si cierras la página, lo pierdes.</span><button>Reintentar</button></div>
   <div id="vistaCaja">
    <aside class="equipoCaja" aria-label="Equipo elegido">
     <div class="navCaja"><button aria-label="Equipo anterior" id="eqPrev">‹</button><button id="misEqCaja"><strong id="nombreEqCaja"></strong><small></small></button><button aria-label="Equipo siguiente" id="eqNext">›</button></div>
     <div id="slotsCaja"></div><div id="pistaCaja"></div>
    </aside>
    <div class="bandejaCaja">
     <div class="navCaja"><button aria-label="Caja anterior" id="cajaPrev">‹</button><button id="numCaja" aria-haspopup="true"></button><button aria-label="Caja siguiente" id="cajaNext">›</button></div>
     <div id="casillasCaja" role="group" aria-label="Huecos de la caja"></div>
     <p id="leyendaCaja"></p>
    </div>
    <div class="veloCaja"></div>
    <section id="detalleCaja" tabindex="-1" aria-label="Ficha"></section>
   </div>
   <div id="listaCaja4" class="rej" hidden></div>
   <div id="todasCaja" hidden></div>
   <div id="avisoCaja" role="status" hidden></div></div>`;
  enlaza();render();if(!d.open)d.showModal();d.scrollTop=0;
  if(MOVIL.matches&&E.panel)$('#detalleCaja').focus({preventScroll:true})
 }

 // ---------- Avisos ----------
 function avisa(t,deshacer){
  E.aviso={t,deshacer};clearTimeout(relojAviso);relojAviso=setTimeout(quitaAviso,8000);pintaAviso()
 }
 function quitaAviso(){
  clearTimeout(relojAviso);if(!E)return;
  const z=$('#avisoCaja');
  // Con el foco dentro, espera.
  if(z?.contains(document.activeElement)&&E.aviso&&!E.aviso.fuera){relojAviso=setTimeout(quitaAviso,3000);return}
  E.aviso=null;pintaAviso()
 }
 function pintaAviso(){
  const z=$('#avisoCaja'),a=E?.aviso;if(!z)return;
  z.hidden=!a;if(!a)return void(z.innerHTML='');
  z.innerHTML=`<span>${a.t}</span>${a.deshacer?'<button data-deshacer>Deshacer</button>':''}<button data-cierra aria-label="Cerrar el aviso">✕</button>`;
  z.onpointermove=()=>{clearTimeout(relojAviso);relojAviso=setTimeout(quitaAviso,4000)};
  z.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   a.fuera=true;if(b.matches('[data-deshacer]')){Caja.vuelve(a.deshacer);guardado()}
   quitaAviso();render()
  }
 }
 // Tras cada cambio: enseña si no se ha podido guardar y pone al día lo que se ve detrás.
 function guardado(){pintaFalla();K.alGuardar()}
 // El equipo se guarda aparte. Si no cabe, también se avisa.
 let fallaEq=false;
 function guardaEq(t){fallaEq=K.guardaT(t)===false;pintaFalla()}
 function pintaFalla(){const z=$('#fallaCaja');if(z)z.hidden=!Caja.falla()&&!fallaEq}
 // Hace un cambio que se puede deshacer.
 function cambia(t,f){const antes=Caja.foto();f();Caja.guarda();guardado();avisa(t,antes)}

 // ---------- Panel: la ficha ----------
 const ficha=(x,extra,pie)=>{
  const m=K.forma(x),{TY,KE,NT,D,esc}=K;
  return `<div class="cabFicha">${K.fx(x,52)}<div class="x"><h3 data-nt>${esc(x.apodo||K.nomx(x))}</h3><small>${x.apodo?`<span data-nt>${esc(K.nomx(x))}</span> · `:''}${x.i?K.imO(x.i):''}${esc(K.obj(x.i))} · ${esc(NT[x.n]?.[0]||'')}</small></div><button data-cierra aria-label="Cerrar la ficha">✕</button></div>
  <div class="cuerpoFicha">${extra}
  <div class="tiposCaja">${m.t.map(t=>`<span style="--c:${TY[t][1]}">${K.imT(t)}${esc(TY[t][0])}</span>`).join('')}</div>
  <div class="statsCaja">${KE.map((k,j)=>{const pt=x.p?.[j]||0;return `<div><span>${k}</span><b>${K.marcaNaturaleza(x,j)}${K.stat(m,x,j)}</b><i style="--v:${Math.min(100,pt/32*100)}%"></i><em>${pt}</em></div>`}).join('')}</div>
  <div class="movsCaja">${x.m.filter(Boolean).map(k=>{const v=D.moves[k];return `<div style="--c:${TY[v?.t]?.[1]||'#777'}">${v?K.imT(v.t):''}<span>${esc(K.mov(k))}</span><em>${v?.p||'—'}</em></div>`}).join('')||'<p>Sin movimientos.</p>'}</div>
  <div class="habCaja"><span>Habilidad</span><b>${esc(K.hab(x.a)||'—')}</b></div></div>
  <div class="accionesCaja">${pie}</div>`
 };
 function pintaFicha(z){
  const t=K.cur(),{esc,V_}=K;
  if(E.eq>=0){
   const m=t.mons[E.eq],f=Caja.firma(K.limpio(m)),ya=H().some(h=>h&&Caja.esSet(h.x)&&Caja.hay(h.x.s)&&Caja.firma(K.limpio(h.x))===f);
   z.innerHTML=ficha(m,`<p class="dondeCaja">En tu equipo · ${V_(esc(t.name))}</p>`,`<button class="mas" data-hace="editaEq">Editar set</button><button data-hace="abreEq">Abrir en Mi equipo</button>${ya?'':'<button data-hace="copiaEq">Guardar en Mi caja</button>'}`);
   return
  }
  const h=hueco(E.act);
  if(!h){
   z.innerHTML=H().some(Boolean)?'<p class="nadaCaja">Toca un Pokémon para ver su ficha, o un hueco vacío para añadir uno ahí.</p>':'<div class="nadaCaja"><h3>Caja vacía</h3><p>Guarda sets destacados de Inicio o pulsa «Añadir».</p></div>';
   return
  }
  const donde=`<p class="dondeCaja">Caja ${pagDe(E.act)+1}${({este:' · <b>Este set está en tu equipo</b>',otro:' · <b>En tu equipo, con otro set</b>'})[Caja.hay(h.x.s)?enEquipo(h,t):'']||''}</p>`;
  if(!Caja.hay(h.x.s)){
   z.innerHTML=`<div class="cabFicha">${SIN}<div class="x"><h3 data-nt>${esc(h.x.apodo||h.x.s)}</h3></div><button data-cierra aria-label="Cerrar la ficha">✕</button></div>
    <div class="cuerpoFicha">${donde}<p class="avisoFicha">No disponible en esta regulación. Se queda guardado con su set, por si vuelve.</p></div>
    <div class="accionesCaja"><button data-hace="mueve">Mover</button><button class="peligro" data-hace="quita">Quitar</button></div>`;
   return
  }
  const x=setDe(h),sin=!Caja.esSet(h.x),mal=!sin&&!K.permitido(x);
  z.innerHTML=ficha(x,`${donde}${sin?'<p class="avisoFicha">Guardado sin set. Este es el recomendado.</p>':''}${mal?'<p class="avisoFicha">Lleva algo que no se puede usar en esta regulación. Revisa el set.</p>':''}`,
   `<button class="mas" data-hace="envia" ${t?'':'disabled'}>Enviar a mi equipo</button><button data-hace="edita">Editar set</button><button data-hace="mueve">Mover</button><button class="peligro" data-hace="quita">Quitar</button>${t?'':'<small>Necesitas un equipo activo para enviar Pokémon.</small>'}`)
 }
 const hace={
  editaEq(){const t=K.cur(),i=E.eq;K.editaSetCaja(t.mons[i],y=>{K.toma(t);t.mons[i]=y;pinta();guardaEq(t);K.pintaEquipo()},pinta)},
  abreEq(){const t=K.cur();K.elige(t.id,E.eq);$('#dlg').close();K.aFicha()},
  copiaEq(){const m=K.cur().mons[E.eq];E.act=Caja.mete(m,E.pag*TAM);E.pag=pagDe(E.act);E.eq=-1;E.q=$('#filtroCaja4').value='';guardado();render();avisa(`${K.V_(K.esc(K.nomx(m)))} guardado en Mi caja`)},
  envia(){K.usarCaja(setDe(hueco(E.act)),pinta)},
  edita(){
   const h=hueco(E.act),i=E.act;
   K.editaSetCaja(setDe(h),y=>{
    // Por si otra pestaña ha cambiado la caja mientras se editaba.
    const j=H().indexOf(h);
    if(j>=0||Caja.firma(H()[i]?.x||{})===Caja.firma(h.x)){const k=j>=0?j:i;H()[k]={...H()[k],x:y};E.act=k;Caja.guarda()}
    else E.act=Caja.mete(y,E.pag*TAM);
    pinta();guardado()
   },pinta)
  },
  mueve(){E.mueve=[E.act];E.vista='todas';E.panel='';render();$('#dlg').scrollTop=0},
  quita(){const h=hueco(E.act),i=E.act;E.panel='';E.act=-1;cambia(`${K.V_(K.esc(nombre(h)))} fuera de Mi caja`,()=>{H()[i]=null});render();enfoca(i)}
 };
 // Lleva los elegidos a la caja p, en los primeros huecos libres y en el mismo orden.
 function lleva(L,p){
  cambia(L.length===1?`${K.V_(K.esc(nombre(hueco(L[0]))))} está en la caja ${p+1}`:`${L.length} Pokémon movidos a la caja ${p+1}`,()=>{
   const h=H(),M=L.map(i=>h[i]);L.forEach(i=>h[i]=null);
   for(const m of M){const i=Caja.libre(h,p*TAM);while(h.length<i)h.push(null);h[i]=m;E.act=i}
  });
  E.pag=p;E.vista='caja';E.mueve=null;E.q=$('#filtroCaja4').value='';render()
 }

 // ---------- Pintar ----------
 const enfoca=i=>$(`#casillasCaja [data-pos="${i}"]`)?.focus({preventScroll:true});
 function pintaEquipo(t){
  const {esc,nomx}=K,slots=$('#slotsCaja'),n=K.teams().length;
  $('#nombreEqCaja').textContent=t?t.name:'Sin equipo';
  $('#nombreEqCaja').toggleAttribute('data-nt',!!t);
  $('#misEqCaja small').textContent='Mis equipos · '+n;
  $('#eqPrev').disabled=$('#eqNext').disabled=n<2;
  slots.innerHTML=Array.from({length:6},(_,i)=>{
   const m=t?.mons[i];
   if(!m)return '<span class="vacioCaja" aria-hidden="true"></span>';
   const n=esc(nomx(m));
   return `<button data-eqc="${i}" aria-pressed="${E.eq===i}" aria-label="${n}" data-nt><span class="nomSlot">${n}</span>${K.fx(m,56)}<i>${m.i?K.imO(m.i):''}</i></button>`
  }).join('');
  $('#pistaCaja').innerHTML=Ordenar.pista(t?.mons.length||0);
  Ordenar.activar(slots,{celda:'button,.vacioCaja',libre:'.vacioCaja',nombre:(b,i)=>nomx(K.cur().mons[i]),mover:o=>{
   const t=K.cur();K.toma(t);t.mons=Ordenar.aplicar(t.mons,o).filter(Boolean);
   if(E.eq>=0)E.eq=o.indexOf(E.eq);
   K.reordena(t.id,o);guardaEq(t);K.pintaEquipo();render()
  }})
 }
 function pintaCaja(t){
  const {esc,V_}=K,R=E.q.trim()?busca(E.q):null,n=R?Math.max(1,Math.ceil(R.length/TAM)):Caja.total();
  E.pag=(E.pag+n)%n;E.paginas=n;
  const I=Array.from({length:TAM},(_,j)=>R?R[E.pag*TAM+j]:E.pag*TAM+j);
  // En ordenador la ficha se ve siempre: si no hay ninguno elegido, el primero.
  if(!MOVIL.matches&&E.eq<0&&(!I.includes(E.act)||!hueco(E.act)))E.act=I.find(i=>hueco(i))??-1;
  $('#numCaja').innerHTML=R?`<strong>${R.length===1?'1 resultado':`${R.length} resultados`}</strong><small>Quitar la búsqueda</small>`
   :`<strong>${nomCaja(E.pag)}</strong><small>${ocupados(E.pag)}/30 · Ver todas</small>`;
  $('#cajaPrev').disabled=$('#cajaNext').disabled=n<2;
  $('#cajaPrev').setAttribute('aria-label',R?'Resultados anteriores':'Caja anterior');$('#cajaNext').setAttribute('aria-label',R?'Más resultados':'Caja siguiente');
  let marcas=0;
  $('#casillasCaja').innerHTML=I.map((i,j)=>{
   const h=i===undefined?null:hueco(i);
   if(!h)return R?'<span class="huecoCaja" aria-hidden="true"></span>':`<button class="huecoCaja" data-pos="${i}" tabindex="-1" aria-label="Hueco ${j+1} vacío. Añadir aquí"></button>`;
   const n=V_(esc(h.x.apodo||nombre(h))),e=Caja.hay(h.x.s)?enEquipo(h,t):'no';if(e==='este'||e==='otro')marcas++;
   const texto=n+({este:'. Este set está en tu equipo',otro:'. En tu equipo, con otro set',no:'. No disponible en esta regulación'}[e]||'');
   return `<button data-pos="${i}" class="${e==='no'?'fueraCaja':''}" aria-pressed="${E.eq<0&&E.act===i}" title="${texto}" aria-label="${texto}">${cara(h,64)}${e==='este'?'<i class="enEqCaja">✓</i>':e==='otro'?'<i class="enEqCaja otro"></i>':''}</button>`
  }).join('')||'';
  $('#leyendaCaja').innerHTML=R&&!R.length?'<span>Sin coincidencias.</span>':marcas?'<span><i class="enEqCaja">✓</i><span>Este set, en tu equipo</span></span><span><i class="enEqCaja otro"></i><span>Con otro set</span></span>':''
 }
 function pintaCatalogo(){
  const {esc,nom,P}=K,f=K.nk(E.q.trim()),tiene=new Set(Caja.especies());
  $('#listaCaja4').innerHTML=K.opMon().filter(o=>o.k.includes(f)).map(o=>`<button data-en4="${esc(o.v)}" aria-pressed="${tiene.has(o.v)}">${K.ficha(P[o.v],44)}<span data-nt>${esc(nom(o.v))}</span></button>`).join('')||'<p>Sin coincidencias.</p>'
 }
 function pintaTodas(){
  const n=E.mueve?.length||0;
  $('#todasCaja').innerHTML=`<div class="cabTodas"><h3>${n?'¿A qué caja va?':'Todas las cajas'}</h3><button data-volver>${n?'Cancelar':'Volver'}</button></div>
   <div class="rejTodas">${Array.from({length:Caja.total()},(_,p)=>{
    const o=ocupados(p),fuera=n?E.mueve.filter(i=>pagDe(i)!==p).length:0,no=n&&(!fuera||o+fuera>TAM);
    return `<button data-caja="${p}" ${no?'disabled':''} aria-current="${p===E.pag}"><span class="miniCaja" aria-hidden="true">${Array.from({length:TAM},(_,j)=>{const h=hueco(p*TAM+j);return `<i>${h?cara(h,20):''}</i>`}).join('')}</span><b>${nomCaja(p)}</b><small>${o}/30</small></button>`
   }).join('')}</div>`
 }
 function render(){
  if(!vivo())return;
  const a=$('#almacen'),t=K.cur(),z=$('#detalleCaja');
  if(E.eq>=0&&!t?.mons[E.eq])E.eq=-1;
  if(E.panel==='ficha'&&E.eq<0&&!hueco(E.act))E.panel='';
  a.dataset.vista=E.vista;a.dataset.panel=E.panel;
  $('#vistaCaja').hidden=E.vista!=='caja';$('#listaCaja4').hidden=E.vista!=='catalogo';$('#todasCaja').hidden=E.vista!=='todas';
  $('#soloCaja4').textContent=E.vista==='catalogo'?'Volver':'Añadir';
  $('#cuentaCaja').textContent=H().filter(Boolean).length+'/'+Caja.total()*TAM;
  $('#filtroCaja4').hidden=E.vista==='todas';
  pintaFalla();pintaAviso();
  if(E.vista==='catalogo')return pintaCatalogo();
  if(E.vista==='todas')return pintaTodas();
  pintaEquipo(t);pintaCaja(t);pintaFicha(z);
  // Con el panel abierto en móvil, lo de detrás no se puede tocar.
  const tapa=MOVIL.matches&&!!E.panel;
  for(const q of ['.cabCaja','.equipoCaja','.bandejaCaja'])$(q,a).inert=tapa
 }
 function cierraPanel(){
  if(!MOVIL.matches||!E.panel)return false;
  const i=E.act,q=E.eq;E.panel='';E.act=-1;E.eq=-1;render();
  if(q>=0)$(`[data-eqc="${q}"]`)?.focus({preventScroll:true});else enfoca(i);
  return true
 }
 // Atrás o Escape: primero cierra lo que esté encima.
 function atras(){
  if(!vivo())return false;
  if(cierraPanel())return true;
  if(E.vista==='caja')return false;
  E.vista='caja';E.mueve=null;E.en=-1;E.q=$('#filtroCaja4').value='';render();return true
 }

 // ---------- Toques y teclas ----------
 function abreFicha(i,eq=-1){
  E.act=i;E.eq=eq;E.panel='ficha';render();
  if(MOVIL.matches){$('#detalleCaja').scrollTop=0;$('#detalleCaja').focus({preventScroll:true})}
  else (eq>=0?$(`[data-eqc="${eq}"]`):$(`[data-pos="${i}"]`))?.focus({preventScroll:true})
 }
 function catalogo(en=-1){E.vista='catalogo';E.en=en;E.panel='';E.q=$('#filtroCaja4').value='';render();$('#dlg').scrollTop=0}
 function anade(s){
  const j=H().findIndex(h=>h?.x.s===s);
  if(j>=0&&E.en<0)E.act=j;
  else{E.act=Caja.meteEspecie(s,E.en>=0?E.en:E.pag*TAM);guardado()}
  E.pag=pagDe(E.act);E.eq=-1;E.vista='caja';E.en=-1;E.q=$('#filtroCaja4').value='';E.panel='ficha';render();$('#dlg').scrollTop=0
 }
 function cambiaEq(paso){
  const T=K.teams();if(T.length<2)return;
  K.usaEquipo(T[(Math.max(0,T.indexOf(K.cur()))+paso+T.length)%T.length]);E.eq=-1;render()
 }
 function enlaza(){
  const a=$('#almacen'),q=$('#filtroCaja4');q.value=E.q;
  $('#fallaCaja button').onclick=()=>{Caja.guarda();if(K.cur())guardaEq(K.cur());guardado();if(!Caja.falla()&&!fallaEq)avisa('Guardado')};
  $('#eqPrev').onclick=()=>cambiaEq(-1);$('#eqNext').onclick=()=>cambiaEq(1);
  $('#misEqCaja').onclick=()=>{E.sigue={pag:E.pag};K.selector5(true)};
  $('#slotsCaja').onclick=e=>{const b=e.target.closest('[data-eqc]');if(b)abreFicha(-1,+b.dataset.eqc)};
  $('#listaCaja4').onclick=e=>{const b=e.target.closest('[data-en4]');if(b)anade(b.dataset.en4)};
  $('#casillasCaja').onclick=e=>{const b=e.target.closest('[data-pos]');if(!b)return;const i=+b.dataset.pos;if(hueco(i))abreFicha(i);else catalogo(i)};
  $('#casillasCaja').onkeydown=teclas;
  $('#cajaPrev').onclick=()=>{E.pag--;render()};$('#cajaNext').onclick=()=>{E.pag++;render()};
  $('#numCaja').onclick=()=>{if(E.q.trim()){E.q=q.value='';E.pag=E.act>=0?pagDe(E.act):0;render();return}E.vista='todas';E.panel='';render();$('#dlg').scrollTop=0;$(`[data-caja="${E.pag}"]`)?.focus()};
  $('#todasCaja').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.matches('[data-volver]'))return void atras();
   const p=+b.dataset.caja;if(E.mueve)return lleva(E.mueve.filter(i=>pagDe(i)!==p),p);
   E.pag=p;E.act=-1;E.eq=-1;E.vista='caja';render();$('#dlg').scrollTop=0;$('#numCaja').focus({preventScroll:true})
  };
  $('#detalleCaja').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.matches('[data-cierra]'))cierraPanel();else if(b.dataset.hace)hace[b.dataset.hace]()};
  $('.veloCaja').onclick=cierraPanel;
  q.oninput=()=>{const antes=E.q.trim();E.q=q.value;if(E.vista==='caja'){if(!antes)E.antes=E.pag;E.pag=E.q.trim()?0:E.antes||0}render()};
  $('#soloCaja4').onclick=()=>E.vista==='catalogo'?atras():catalogo();
  $('#finCaja4').onclick=()=>$('#dlg').close();
  a.onkeydown=e=>{if(e.key==='Escape'&&!e.defaultPrevented&&atras()){e.preventDefault();e.stopPropagation()}}
 }
 // Las flechas pasan de un hueco a otro.
 function teclas(e){
  const c=getComputedStyle($('#casillasCaja')).gridTemplateColumns.split(' ').length,d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-c,ArrowDown:c}[e.key];
  if(!d||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return;
  const L=[...$('#casillasCaja').children],x=L[L.indexOf(e.target.closest('[data-pos]'))+d];
  e.preventDefault();if(x?.matches('button'))x.focus()
 }
 // El botón Atrás de Android llega como «cancel».
 $('#dlg').addEventListener('cancel',e=>{if(vivo()&&atras())e.preventDefault()});
 MOVIL.addEventListener('change',()=>render());
 Caja.alCambiar=()=>{if(vivo()&&!Ordenar.activo()){E.act=E.eq=-1;E.panel='';E.mueve=null;if(E.vista==='todas')E.vista='caja';render()}};
 return {abre}
})();
