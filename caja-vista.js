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
 const nomCaja=p=>{const n=Caja.caja(p).n;return n?`<span data-nt>${K.esc(n)}</span>`:`Caja ${p+1}`};
 const nomVoz=p=>{const n=Caja.caja(p).n;return n?K.V_(K.esc(n)):`Caja ${p+1}`};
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
  E={pag:deja?.pag||0,act:-1,eq:-1,vista:'caja',panel:'',q:'',en:-1,mueve:null,aviso:null,sel:null,saca:-1,sacaEq:-1};
  if(i>=0){E.act=i;E.pag=pagDe(i);E.panel='ficha'}
  else if(!deja){const j=H().findIndex(Boolean);E.pag=j<0?0:pagDe(j)}
  pinta()
 }
 function pinta(){
  const d=$('#dlg'),z=$('#dl');
  z.innerHTML=`<div id="almacen">
   <div class="cabCaja"><h2 tabindex="-1" autofocus>Mi caja</h2><span class="cuentaCaja" id="cuentaCaja" data-nt></span><button id="soloCaja4"></button><button id="finCaja4" aria-label="Cerrar Mi caja">✕</button>
    <input id="filtroCaja4" type="search" placeholder="Nombre, tipo, objeto, movimiento…" aria-label="Buscar en Mi caja por nombre, apodo, tipo, objeto, movimiento o habilidad" autocomplete="off" enterkeyhint="search"></div>
   <div id="sinCaja" data-nt hidden><span>${VistaEC.t('sinCaja')}</span><button class="go">${VistaEC.t('anadir')}</button></div>
   <div id="fallaCaja" role="alert" hidden><span>No se ha guardado el último cambio. El navegador está lleno o no deja guardar. Si cierras la página, lo pierdes.</span><button>Reintentar</button></div>
   <div id="vistaCaja">
    <aside class="equipoCaja" aria-label="Equipo elegido">
     <div class="navCaja"><button aria-label="Equipo anterior" id="eqPrev">‹</button><button id="misEqCaja"><strong id="nombreEqCaja"></strong><small></small></button><button aria-label="Equipo siguiente" id="eqNext">›</button></div>
     <div id="slotsCaja"></div><div id="pistaCaja"></div>
    </aside>
    <div class="bandejaCaja">
     <div class="fondoCaja" aria-hidden="true"></div>
     <div class="navCaja"><button aria-label="Caja anterior" id="cajaPrev">‹</button><button id="numCaja" aria-haspopup="true"></button><button aria-label="Caja siguiente" id="cajaNext">›</button></div>
     <div class="barraCaja"><details><summary data-nt>${Orden.t("ajustes")}</summary><div><button data-barra="fondo">Fondo</button><button data-barra="nombre">Nombre</button></div></details><button data-barra="ordena">Ordenar</button><button data-barra="elige">Elegir Pokémon</button></div>
     <div id="casillasCaja" role="group" aria-label="Huecos de la caja"></div>
     <p id="leyendaCaja"></p>
    </div>
    <div class="veloCaja"></div>
    <section id="detalleCaja" tabindex="-1" aria-label="Ficha"></section>
   </div>
   <div id="listaCaja4" class="rej" hidden></div>
   <div id="todasCaja" hidden></div>
   <div id="elegidosCaja" role="group" aria-label="Pokémon elegidos" hidden></div>
   <div id="avisoCaja" role="status" hidden></div></div>`;
  enlaza();render();if(!d.open)d.showModal();d.scrollTop=0;
  if(MOVIL.matches&&E.panel)$('#detalleCaja').focus({preventScroll:true})
 }

 // ---------- Avisos ----------
 function avisa(t,deshacer,pag=-1){
  E.aviso={t,deshacer,pag,queda:deshacer&&Caja.foto()};clearTimeout(relojAviso);relojAviso=setTimeout(quitaAviso,8000);pintaAviso()
 }
 function quitaAviso(){
  clearTimeout(relojAviso);if(!E)return;
  const z=$('#avisoCaja');
  // Con el foco dentro, espera.
  if(z?.contains(document.activeElement)&&E.aviso&&!E.aviso.fuera){relojAviso=setTimeout(quitaAviso,3000);return}
  E.aviso=null;pintaAviso()
 }
 // Con un cruce entre caja y equipo, el equipo tampoco puede haber cambiado.
 const equipoDe=a=>K.teams().find(t=>t.id===a.eq.id),intacto=a=>Caja.foto()===a.queda&&(!a.eq||JSON.stringify(equipoDe(a)?.mons)===a.eq.queda);
 function pintaAviso(){
  // Deshacer devuelve la caja entera: en cuanto cambia otra cosa, se quita para no llevársela por delante.
  if(E?.aviso?.deshacer&&!intacto(E.aviso)){clearTimeout(relojAviso);E.aviso=null}
  const z=$('#avisoCaja'),a=E?.aviso;if(!z)return;
  z.hidden=!a;if(!a)return void(z.innerHTML='');
  z.innerHTML=`<span>${a.t}</span>${a.deshacer?'<button data-deshacer>Deshacer</button>':''}<button data-cierra aria-label="Cerrar el aviso">✕</button>`;
  z.onpointermove=()=>{clearTimeout(relojAviso);relojAviso=setTimeout(quitaAviso,4000)};
  z.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   a.fuera=true;if(b.matches('[data-deshacer]')&&intacto(a)){Caja.vuelve(a.deshacer);if(a.eq){const t=equipoDe(a);K.toma(t);t.mons=JSON.parse(a.eq.antes);E.eq=-1;guardaEq(t);K.pintaEquipo()}E.act=-1;if(!E.q.trim()&&a.pag>=0)E.pag=a.pag;if(E.sel)E.sel=new Set;guardado()}
   quitaAviso();render()
  }
 }
 // Tras cada cambio: enseña si no se ha podido guardar y pone al día lo que se ve detrás.
 function guardado(){pintaFalla();pintaAviso();K.alGuardar()}
 // El equipo se guarda aparte. Si no cabe, también se avisa.
 let fallaEq=false;
 function guardaEq(t){fallaEq=K.guardaT(t)===false;pintaFalla()}
 function pintaFalla(){const z=$('#fallaCaja');if(z)z.hidden=!Caja.falla()&&!fallaEq}
 // Hace un cambio que se puede deshacer.
 function cambia(t,f,pag=E.pag){const antes=Caja.foto();E.aviso=null;f();Caja.guarda();guardado();avisa(t,antes,pag)}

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
   z.innerHTML=E.sel?'<p class="nadaCaja">Toca los Pokémon que quieras elegir. Puedes cambiar de caja.</p>':H().some(Boolean)?'<p class="nadaCaja">Toca un Pokémon para ver su ficha, o un hueco vacío para añadir uno ahí.</p>':'';
   return
  }
  const donde=`<p class="dondeCaja"><span>${nomVoz(pagDe(E.act))}</span>${({este:' · <b>Este set está en tu equipo</b>',otro:' · <b>En tu equipo, con otro set</b>'})[Caja.hay(h.x.s)?enEquipo(h,t):'']||''}</p>`;
  if(!Caja.hay(h.x.s)){
   z.innerHTML=`<div class="cabFicha">${SIN}<div class="x"><h3 data-nt>${esc(h.x.apodo||h.x.s)}</h3></div><button data-cierra aria-label="Cerrar la ficha">✕</button></div>
    <div class="cuerpoFicha">${donde}<p class="avisoFicha">No disponible en esta regulación. Se queda guardado con su set, por si vuelve.</p></div>
    <div class="accionesCaja"><button data-hace="mueve">Mover</button><button class="peligro" data-hace="quita">Quitar</button></div>`;
   return
  }
  const x=setDe(h),sin=!Caja.esSet(h.x),mal=!sin&&!K.permitido(x);
  z.innerHTML=ficha(x,`${donde}${sin?'<p class="avisoFicha">Guardado sin set. Este es el recomendado.</p>':''}${mal?'<p class="avisoFicha">Lleva algo que no se puede usar en esta regulación. Revisa el set.</p>':''}`,
   `<button class="mas" data-hace="envia" ${t?'':'disabled'}>Enviar a mi equipo</button><button data-hace="edita">Editar set</button><button data-hace="mueve">Mover</button><button data-hace="duplica">Duplicar</button><button class="peligro" data-hace="quita">Quitar</button>${t?'':'<small>Necesitas un equipo activo para enviar Pokémon.</small>'}`)
 }
 // ---------- Panel: el fondo ----------
 // E.fondo es la prueba: se ve al momento y no se guarda hasta «Listo».
 const fondoDe=p=>E.fondo&&p===E.fondo.p?E.fondo.f:Caja.caja(p).f;
 function abreFondo(){
  const f=Caja.caja(E.pag).f;
  E.fondo={p:E.pag,f:f?Caja.copia(f):null,modo:f?.i||f?.p?'fotos':'colores',mias:[]};E.act=-1;E.eq=-1;E.panel='fondo';render();
  $('.bandejaCaja').scrollIntoView({block:'start'});$('#detalleCaja').focus({preventScroll:true});
  CajaFondos.todasMias().then(L=>{if(E?.fondo){E.fondo.mias=L;if(E.panel==='fondo'&&L.length)pintaFondoPanel($('#detalleCaja'))}})
 }
 const esFoto=f=>!!(f?.i||f?.p);
 function pintaFondoPanel(z){
  const {esc}=K,F=E.fondo,f=F.f,alto=$('.cuerpoFicha',z)?.scrollTop||0,C=CajaFondos;
  const muestra=(k,v,on,n,x)=>`<button data-pon="${k}" data-v="${esc(v)}" aria-pressed="${!!on}" ${n?`aria-label="${n}" title="${n}"`:''}>${x}</button>`;
  z.innerHTML=`<div class="cabFicha cabPanel"><div class="x"><h3>Fondo de la caja ${F.p+1}</h3></div><button data-cancela aria-label="Cancelar">✕</button></div>
  <div class="cuerpoFicha"><div class="pestCaja" role="group" aria-label="Tipo de fondo"><button data-modo="colores" aria-pressed="${F.modo==='colores'}">Colores</button><button data-modo="fotos" aria-pressed="${F.modo==='fotos'}">Fotos</button><button data-modo="ajustes" aria-pressed="${F.modo==='ajustes'}" ${f?'':'disabled'}>Ajustar</button></div>
  ${F.modo==='colores'?`<div class="rejFondos col">${C.COLORES.map(([id,n,css])=>muestra('c',id,id==='original'?!f:f?.c===id,n,`<i style="background:${css||'linear-gradient(160deg,#eceaff,#c9c4f6)'}"></i>`)).join('')}</div>
   <label class="libreCaja"><span>Otro color</span><input type="color" value="${C.esHex(f?.c)?f.c:'#7c4dff'}"></label>`
  :F.modo==='fotos'?`<div class="rejFondos fot">${C.fotos().map((d,i)=>muestra('i',d.n,f?.i===d.n,`Foto ${i+1}`,`<i style="background:${d.k}"><img src="${d.mini}" alt="" loading="lazy" decoding="async" draggable="false" onerror="this.remove()"></i>`)).join('')}${F.mias.map(d=>muestra('p',d.id,f?.p===d.id,'Foto mía',`<i style="background:${C.esHex(d.k)?d.k:''}"><img src="${esc(d.m)}" alt="" draggable="false"></i>`)).join('')}<label class="subeCaja"><b aria-hidden="true">＋</b><span>Subir foto</span><input type="file" accept="image/*"></label></div>
   ${F.error?`<p class="avisoFicha" role="alert">${F.error}</p>`:''}`:''}
  ${F.modo==='ajustes'&&esFoto(f)?`<div class="ajustesCaja">${[['z','Acercar',.5,3,.02,1],['x','Izquierda y derecha',0,1,.01],['y','Arriba y abajo',0,1,.01]].map(([k,n,a,b,s,o])=>`<label><span>${n}</span><input type="range" data-aj="${k}" min="${a}" max="${b}" step="${s}" value="${f[k]??o??C.deLista(f.i)?.[k]??.5}"></label>`).join('')}<small>También puedes arrastrar la foto en la caja y pellizcar para acercarla.</small></div>`:''}
  ${F.modo==='ajustes'&&f?`<div class="ajustesCaja"><label><span>Más oscura o más clara</span><input type="range" data-aj="l" min="-80" max="80" step="1" value="${f.l||0}"></label></div>`:''}
  <div class="accionesCaja"><button data-fondo="todas">Poner en todas las cajas</button><button data-fondo="original">Volver al original</button>${f?.p?`<button class="peligro" data-fondo="borra">${F.seguro?'¿Seguro? Borrar':'Borrar mi foto'}</button>`:''}</div></div>
  <div class="accionesCaja pieFondo"><button data-cancela>Cancelar</button><button class="mas" data-fondo="listo">Listo</button></div>`;
  $('.cuerpoFicha',z).scrollTop=alto
 }
 const pruebaFondo=()=>{const c=$('.bandejaCaja');c.classList.toggle('conFondo',CajaFondos.hay(E.fondo.f));CajaFondos.pon($('.fondoCaja'),E.fondo.f)};
 function eligeFondo(f){E.fondo.f=f;E.fondo.seguro=false;if(!f&&E.fondo.modo==='ajustes')E.fondo.modo='colores';pruebaFondo();const v=document.activeElement?.dataset?.v;pintaFondoPanel($('#detalleCaja'));if(v)$(`#detalleCaja [data-v="${v}"]`)?.focus({preventScroll:true})}
 function cierraFondo(){E.fondo=null;E.panel='';render();$('[data-barra=fondo]')?.focus({preventScroll:true})}
 async function toqueFondo(b){
  const F=E.fondo,f=F.f;
  if(b.matches('[data-cancela]'))return cierraFondo();
  if(b.dataset.modo){F.modo=b.dataset.modo;pintaFondoPanel($('#detalleCaja'));return void $(`#detalleCaja [data-modo="${F.modo}"]`).focus({preventScroll:true})}
  if(b.dataset.pon){
   const k=b.dataset.pon,v=b.dataset.v;
   if(f?.[k]===v)return;// tocar la que ya está no borra su encuadre
   if(k==='c')return eligeFondo(v==='original'?null:{c:v});
   if(k==='i')return eligeFondo({i:v});
   const d=F.mias.find(d=>d.id===v);return eligeFondo({p:v,r:d.r,k:d.k})
  }
  const que=b.dataset.fondo;
  if(que==='original')return eligeFondo(null);
  if(que==='borra'){
   if(!F.seguro){F.seguro=true;return pintaFondoPanel($('#detalleCaja'))}
   const id=f.p;try{if(!F.mias.find(d=>d.id===id)?.nueva)await CajaFondos.quita(id)}catch{F.error='No se ha podido borrar la foto.';return pintaFondoPanel($('#detalleCaja'))}
   if(!vivo()||E.fondo!==F)return;
   for(let p=0;p<Caja.total();p++)if(Caja.caja(p).f?.p===id)Caja.ponCaja(p,{f:null});
   Caja.guarda();guardado();F.mias=F.mias.filter(d=>d.id!==id);return eligeFondo(null)
  }
  if(que!=='listo'&&que!=='todas')return;
  if(!await CajaFondos.asegura(f)){if(E?.fondo===F){F.error='No se ha podido guardar tu foto. El navegador está lleno o no deja guardar.';F.modo='fotos';pintaFondoPanel($('#detalleCaja'))}return}
  if(!vivo()||E.fondo!==F)return;
  const pon=()=>{for(let p=0;p<Caja.total();p++)if(que==='todas'||p===F.p)Caja.ponCaja(p,{f:f?Caja.copia(f):null})};
  if(que==='todas')cambia('Fondo puesto en todas las cajas',pon);else{pon();Caja.guarda();guardado()}
  cierraFondo()
 }
 async function subeFoto(a){
  const F=E.fondo;F.error='';
  try{const d=await CajaFondos.reduce(a);if(E?.fondo!==F)return;F.mias.push(d);eligeFondo({p:d.id,r:d.r,k:d.k})}
  catch{if(E?.fondo===F){F.error='No se ha podido abrir esa imagen. Prueba con otra.';pintaFondoPanel($('#detalleCaja'))}}
 }
 function ajusta(k,v){
  const f=E.fondo.f;if(!f)return;f[k]=v;pruebaFondo();
  const i=$(`#detalleCaja [data-aj="${k}"]`);if(i&&+i.value!==v)i.value=v
 }
 // Arrastrar la foto en la caja, y pellizcar o usar la rueda para acercarla.
 function encuadre(zona){
  const D=new Map();let lejos=0;
  const puede=()=>E?.panel==='fondo'&&esFoto(E.fondo.f);
  zona.addEventListener('pointerdown',e=>{if(!puede())return;D.set(e.pointerId,[e.clientX,e.clientY]);lejos=0;zona.setPointerCapture(e.pointerId);zona.classList.add('encuadra')});
  zona.addEventListener('pointermove',e=>{
   const a=D.get(e.pointerId);if(!a||!puede())return;
   const im=$('.fondoCaja img'),f=E.fondo.f,d=CajaFondos.deLista(f.i)||{};if(!im)return;
   if(D.size===1){
    const c=$('.fondoCaja').getBoundingClientRect(),m=im.getBoundingClientRect();
    for(const [k,dx,s] of [['x',e.clientX-a[0],c.width-m.width],['y',e.clientY-a[1],c.height-m.height]])if(Math.abs(s)>4)ajusta(k,CajaFondos.lim((f[k]??d[k]??.5)+dx/s,0,1))
   }
   D.set(e.pointerId,[e.clientX,e.clientY]);
   if(D.size===2){const [p,q]=[...D.values()],l=Math.hypot(p[0]-q[0],p[1]-q[1]);if(lejos)ajusta('z',CajaFondos.lim((f.z||1)*l/lejos,.5,3));lejos=l}
  });
  const fin=e=>{D.delete(e.pointerId);lejos=0;if(!D.size)zona.classList.remove('encuadra')};
  zona.addEventListener('pointerup',fin);zona.addEventListener('pointercancel',fin);
  zona.addEventListener('wheel',e=>{if(!puede())return;e.preventDefault();ajusta('z',CajaFondos.lim((E.fondo.f.z||1)*(e.deltaY<0?1.06:1/1.06),.5,3))},{passive:false})
 }
 const hace={
  editaEq(){const t=K.cur(),i=E.eq;K.editaSetCaja(t.mons[i],y=>{K.toma(t);t.mons[i]=y;pinta();guardaEq(t);K.pintaEquipo()},pinta)},
  abreEq(){const t=K.cur();K.elige(t.id,E.eq);$('#dlg').close();K.aFicha()},
  copiaEq(){const m=K.cur().mons[E.eq];E.act=Caja.mete(m,pagCaja()*TAM);E.pag=pagDe(E.act);E.eq=-1;E.q=$('#filtroCaja4').value='';guardado();render();avisa(`${K.V_(K.esc(K.nomx(m)))} guardado en Mi caja`)},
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
  duplica(){const h=hueco(E.act),i=E.act;cambia(`${K.V_(K.esc(nombre(h)))} repetido en Mi caja`,()=>{const L=H(),j=Caja.libre(L,i+1);while(L.length<j)L.push(null);L[j]={x:Caja.copia(h.x),t:Date.now()};E.act=j});E.pag=pagDe(E.act);E.q=$('#filtroCaja4').value='';render()},
  mueve(){E.mueve=[E.act];E.vista='todas';E.panel='';render();$('#dlg').scrollTop=0},
  quita(){const h=hueco(E.act),i=E.act;E.panel='';E.act=-1;cambia(`${K.V_(K.esc(nombre(h)))} fuera de Mi caja`,()=>{H()[i]=null});render();enfoca(i)}
 };
 // Lleva los elegidos a la caja p, en los primeros huecos libres y en el mismo orden.
 function lleva(L,p){
  cambia(L.length===1?`${K.V_(K.esc(nombre(hueco(L[0]))))} está en la caja ${p+1}`:`${L.length} Pokémon movidos a la caja ${p+1}`,()=>{
   const h=H(),M=L.map(i=>h[i]);L.forEach(i=>h[i]=null);
   for(const m of M){const i=Caja.libre(h,p*TAM);while(h.length<i)h.push(null);h[i]=m;E.act=i}
  });
  E.pag=p;E.vista='caja';E.mueve=null;E.sel=null;E.q=$('#filtroCaja4').value='';render()
 }

 // ---------- Panel: el nombre y el orden de la caja ----------
 function abrePanel(q){E.act=-1;E.eq=-1;E.panel=q;render();const z=$('#detalleCaja');(MOVIL.matches&&q==='orden'?z:$('input,.cuerpoFicha button',z))?.focus({preventScroll:true})}
 const cabPanel=t=>`<div class="cabFicha cabPanel"><div class="x"><h3>${t}</h3></div><button data-cierra aria-label="Cerrar">✕</button></div>`;
 function pintaNombre(z){
  z.innerHTML=`${cabPanel(`Nombre de la caja ${E.pag+1}`)}<form class="cuerpoFicha nombreCaja"><input id="nomCaja" maxlength="24" autocomplete="off" enterkeyhint="done" aria-label="Nombre de la caja" placeholder="Caja ${E.pag+1}" value="${K.esc(Caja.caja(E.pag).n||'')}"><button class="mas">Guardar nombre</button><small>Déjalo vacío para volver a «Caja ${E.pag+1}».</small></form>`;
  $('form',z).onsubmit=e=>{e.preventDefault();Caja.ponCaja(E.pag,{n:$('#nomCaja').value.replace(/\s+/g,' ').trim()});Caja.guarda();guardado();cierraPanel()}
 }
 const ORDEN=[['nombre','Nombre'],['tipo','Tipo'],['vel','Velocidad, del más rápido al más lento'],['uso','Más usados primero'],['nuevo','Últimos guardados primero']];
 const pintaOrden=z=>{z.innerHTML=`${cabPanel(`Ordenar la caja ${E.pag+1}`)}<div class="cuerpoFicha listaOrden">${ORDEN.map(([k,t])=>`<button data-orden="${k}">${t}</button>`).join('')}<small>Junta los Pokémon al principio. Se puede deshacer.</small></div>`};
 function ordena(k){
  const h=H(),a=E.pag*TAM,L=h.slice(a,a+TAM).filter(Boolean);
  const {TY,P}=K,T=Object.keys(TY),U=new Map(K.opMon().map((o,i)=>[o.v,i])),loc=K.loc();
  const dato=new Map(L.map(e=>{const ok=Caja.hay(e.x.s),x=ok&&setDe(e);return [e,{ok,n:nombre(e),tipo:ok?K.forma(x).t.map(t=>T.indexOf(t)):[],vel:ok?K.stat(K.forma(x),x,5):0,uso:U.get(e.x.s)??999}]}));
  const nom=(a,b)=>a.n.localeCompare(b.n,loc),por={nombre:nom,tipo:(a,b)=>a.tipo[0]-b.tipo[0]||(a.tipo[1]??-1)-(b.tipo[1]??-1),vel:(a,b)=>b.vel-a.vel,uso:(a,b)=>a.uso-b.uso}[k];
  // Los no disponibles, al final.
  L.sort((x,y)=>{const a=dato.get(x),b=dato.get(y);return b.ok-a.ok||(por?por(a,b):(y.t||0)-(x.t||0))||nom(a,b)});
  cambia(`Caja ${E.pag+1} ordenada`,()=>{while(h.length<a+TAM)h.push(null);for(let i=0;i<TAM;i++)h[a+i]=L[i]||null});
  E.panel='';E.act=-1;render();$('[data-barra=ordena]').focus({preventScroll:true})
 }

 // ---------- Elegir varios ----------
 // Se apuntan los Pokémon, no los huecos: se puede cambiar de caja o buscar sin perder la selección.
 const elegidos=()=>H().map((h,i)=>h&&E.sel?.has(h)?i:-1).filter(i=>i>=0);
 function pintaElegidos(){
  const z=$('#elegidosCaja'),L=elegidos(),n=L.length;z.hidden=!E.sel||E.vista!=='caja';
  if(z.hidden)return void(z.innerHTML='');
  const I=visibles(),todos=I.length>0&&I.every(i=>E.sel.has(H()[i])),foco=document.activeElement?.dataset?.elegidos;
  z.innerHTML=`<div class="cabElegidos"><strong>${n===1?'1 elegido':`${n} elegidos`}</strong><button data-elegidos="todos" ${I.length?'':'disabled'}>${todos?'Quitar marcas':'Marcar todos'}</button><button data-elegidos="fin">Terminar</button></div>
   <div class="accionesCaja"><button data-elegidos="equipo" class="mas" ${n&&n<=6?'':'disabled'}>${n>6?'Crear equipo (máximo 6)':'Crear equipo'}</button><button data-elegidos="mueve" ${n?'':'disabled'}>Mover</button><button data-elegidos="quita" class="peligro" ${n?'':'disabled'}>Quitar</button></div>`;
  if(foco)$(`[data-elegidos="${foco}"]`,z)?.focus({preventScroll:true})
 }
 const visibles=()=>[...$('#casillasCaja').querySelectorAll('[data-pos]')].map(b=>+b.dataset.pos).filter(i=>hueco(i));
 const conElegidos={
  todos(){const I=visibles(),t=I.every(i=>E.sel.has(H()[i]));for(const i of I)t?E.sel.delete(H()[i]):E.sel.add(H()[i]);render()},
  fin(){E.sel=null;render();$('[data-barra=elige]')?.focus({preventScroll:true})},
  mueve(){E.mueve=elegidos();E.vista='todas';render();$('#dlg').scrollTop=0},
  quita(){const L=elegidos();cambia(L.length===1?`${K.V_(K.esc(nombre(hueco(L[0]))))} fuera de Mi caja`:`${L.length} Pokémon fuera de Mi caja`,()=>{const h=H();L.forEach(i=>h[i]=null)});E.sel=null;E.act=-1;render()},
  equipo(){
   const L=elegidos().map(hueco),M=L.filter(h=>Caja.hay(h.x.s)).map(setDe),{V_,esc,nomx}=K;
   if(M.length<L.length)return avisa('Quita de la selección los que no están disponibles en esta regulación.');
   const rep=M.find((x,i)=>M.slice(0,i).some(y=>K.mismo(y.s,x.s)));
   if(rep)return avisa(`Un equipo no puede llevar dos veces a ${V_(esc(nomx(rep)))}.`);
   // Dos no pueden llevar el mismo objeto: se queda el primero.
   const sin=[];M.forEach((x,i)=>{if(x.i&&M.slice(0,i).some(y=>y.i===x.i)){x.i='';sin.push(nomx(x))}});
   $('#dlg').close();K.creaEquipo(M);
   K.toast(sin.length?`Equipo creado. Objeto repetido: elige otro para ${V_(esc(sin.join(', ')))}`:'Equipo creado')
  }
 };

 // ---------- Arrastrar ----------
 function lugar(de,a){
  // Dos se cambian el sitio. Vale entre cajas.
  const h=H();while(h.length<=Math.max(de,a))h.push(null);[h[de],h[a]]=[h[a],h[de]]
 }
 // Entre la caja y el equipo: el del hueco «i» y el del puesto «j» se cambian el sitio. Si uno está vacío, el otro se muda.
 function cruza(i,j){
  const t=K.cur(),h=hueco(i),m=t?.mons[j]||null,{V_,esc,nomx}=K,no=x=>{render();avisa(x)};
  E.saca=E.sacaEq=-1;
  if(!h&&!m)return render();
  let y=null,sin=false;
  if(h){
   if(!t)return no('Necesitas un equipo activo para enviar Pokémon.');
   if(!Caja.hay(h.x.s))return no('Ese Pokémon no está disponible en esta regulación.');
   const otros=t.mons.filter(x=>x!==m);y=K.limpio(setDe(h));
   if(otros.some(x=>K.mismo(x.s,y.s)))return no(`Un equipo no puede llevar dos veces a ${V_(esc(nomx(y)))}.`);
   if(y.i&&otros.some(x=>x.i===y.i)){y.i='';sin=true}
  }
  const antes=JSON.stringify(t.mons),n=h&&V_(esc(nombre(h))),k=m&&V_(esc(nomx(m)));
  cambia(sin?`${n} está en tu equipo sin su objeto: otro ya lo lleva`:h&&m?`${n} y ${k} se han cambiado el sitio`:h?`${n} está en tu equipo`:`${k} está en la caja ${pagDe(i)+1}`,()=>{
   const L=H();while(L.length<=i)L.push(null);
   L[i]=m?{x:Caja.copia(K.limpio(m)),t:Date.now()}:null;
   K.toma(t);
   if(!h){const o=t.mons.map((_,q)=>q).filter(q=>q!==j);t.mons.splice(j,1);K.reordena(t.id,o)}
   else if(m)t.mons[j]=y;else j=t.mons.push(y)-1;
   guardaEq(t);K.pintaEquipo()
  });
  E.aviso.eq={id:t.id,antes,queda:JSON.stringify(t.mons)};
  E.act=MOVIL.matches||h?-1:i;E.eq=MOVIL.matches||!h?-1:j;render()
 }
 const dentro=(q,x,y,m=6)=>{const r=$(q).getBoundingClientRect();return x>=r.left-m&&x<=r.right+m&&y>=r.top-m&&y<=r.bottom+m};
 const flecha=(x,y)=>dentro('#cajaPrev',x,y)?-1:dentro('#cajaNext',x,y)?1:0;
 const arrastra={
  celda:'[data-mueve]',libre:'.huecoCaja',cambia:true,huecos:true,
  columnas:()=>getComputedStyle($('#casillasCaja')).gridTemplateColumns.split(' ').length,
  nombre:(b,j)=>nombre(hueco(E.pag*TAM+j)),
  mover:(o,de,a)=>{lugar(E.pag*TAM+de,E.pag*TAM+a);if(E.act===E.pag*TAM+de)E.act=E.pag*TAM+a;else if(E.act===E.pag*TAM+a)E.act=E.pag*TAM+de;Caja.guarda();guardado();render()},
  pasar:{
   zona(x,y){
    const f=flecha(x,y);if(f||dentro('.equipoCaja',x,y,0))return f;
    const b=$('.bandejaCaja').getBoundingClientRect(),c=$('#casillasCaja').getBoundingClientRect();
    if(y<c.top||y>c.bottom||x<b.left-60||x>b.right+60)return 0;
    return x<c.left+3?-1:x>c.right-3?1:0
   },
   ve(z,de){if(E.saca<0){E.saca=E.pag*TAM+de;E.vuelve=E.pag}E.pag+=z;render()},
   fin(a){
    const de=E.saca,p=E.pag;E.saca=-1;
    if(a<0){E.pag=E.vuelve;return render()}
    const i=p*TAM+a;if(i===de)return render();
    const n=K.V_(K.esc(nombre(hueco(de))));cambia(`${n} está en la caja ${p+1}`,()=>lugar(de,i),E.vuelve);E.act=MOVIL.matches?-1:i;render()
   },
   tecla:(z,de)=>saltaTecla(E.pag*TAM+de,z)
  },
  otra:{busca:()=>$('#slotsCaja'),celda:'button,.vacioCaja',soltar:(de,a)=>{let i=E.pag*TAM+de;if(E.saca>=0){i=E.saca;E.pag=E.vuelve}cruza(i,a)}}
 };
 // Con el teclado pasa a la caja de al lado, al mismo hueco o al primero libre.
 function saltaTecla(de,z){
  const n=Caja.total(),p=(E.pag+z+n)%n,h=H();let a=p*TAM+de%TAM;
  if(h[a]){a=-1;for(let i=p*TAM;i<p*TAM+TAM;i++)if(!h[i]){a=i;break}}
  if(a<0)return Ordenar.decir($('#casillasCaja'),K.tr(`La caja ${p+1} está llena`));
  const t=`${K.V_(nombre(h[de]))} está en la caja ${p+1}`;
  cambia(K.esc(t),()=>lugar(de,a));E.pag=p;E.act=MOVIL.matches?-1:a;render();enfoca(a);Ordenar.decir($('#casillasCaja'),K.tr(t))
 }

 // ---------- Pintar ----------
 const enfoca=i=>$(`#casillasCaja [data-pos="${i}"]`)?.focus({preventScroll:true});
 function pintaEquipo(t){
  const {esc,nomx}=K,slots=$('#slotsCaja'),n=K.teams().length;
  $('#nombreEqCaja').textContent=t?t.name:'Sin equipo';
  $('#nombreEqCaja').toggleAttribute('data-nt',!!t);
  $('#misEqCaja small').textContent='Mis equipos · '+n;
  $('#eqPrev').disabled=$('#eqNext').disabled=n<2;
  slots.classList.toggle('sinEquipo',!t);
  slots.innerHTML=Array.from({length:6},(_,i)=>{
   const m=i===E.sacaEq?null:t?.mons[i];
   if(!m)return '<span class="vacioCaja" aria-hidden="true"></span>';
   const n=esc(nomx(m));
   return `<button data-eqc="${i}" aria-pressed="${E.eq===i}" aria-label="${n}" data-nt><span class="nomSlot">${n}</span>${K.fx(m,56)}<i>${m.i?K.imO(m.i):''}</i></button>`
  }).join('');
  $('#pistaCaja').innerHTML=Ordenar.pista(t?.mons.length||0);
  Ordenar.activar(slots,{celda:'button,.vacioCaja',libre:'.vacioCaja',nombre:(b,i)=>nomx(K.cur().mons[i]),mover:o=>{
   const t=K.cur();K.toma(t);t.mons=Ordenar.aplicar(t.mons,o).filter(Boolean);
   if(E.eq>=0)E.eq=o.indexOf(E.eq);
   K.reordena(t.id,o);guardaEq(t);K.pintaEquipo();render()
  },
  // Al buscar o elegir varios, la caja no admite que se suelte nada.
  otra:{busca:()=>E.q.trim()||E.sel?null:$('#casillasCaja'),celda:'[data-mueve]',soltar:(de,a)=>cruza(E.pag*TAM+a,E.sacaEq>=0?E.sacaEq:de)},
  pasar:{zona:(x,y)=>E.q.trim()||E.sel?0:flecha(x,y),ve(z,de){if(E.sacaEq<0){E.sacaEq=de;E.vuelve=E.pag}E.pag+=z;render()},fin(){E.sacaEq=-1;E.pag=E.vuelve;render()}}})
 }
 function pintaCaja(t){
  const {esc,V_}=K,R=E.q.trim()?busca(E.q):null,n=R?Math.max(1,Math.ceil(R.length/TAM)):Caja.total();
  E.pag=(E.pag+n)%n;E.paginas=n;
  const I=Array.from({length:TAM},(_,j)=>R?R[E.pag*TAM+j]:E.pag*TAM+j);
  // En ordenador la ficha se ve siempre: si no hay ninguno elegido, el primero.
  if(!MOVIL.matches&&E.eq<0&&(!I.includes(E.act)||!hueco(E.act)))E.act=I.find(i=>hueco(i))??-1;
  if(E.sel)E.act=-1;
  const mueve=R||E.sel?'':' data-mueve';
  $('#numCaja').innerHTML=R?`<strong>${R.length===1?'1 resultado':`${R.length} resultados`}</strong><small>Quitar la búsqueda</small>`
   :`<strong>${nomCaja(E.pag)}</strong><small>${Caja.caja(E.pag).n?`Caja ${E.pag+1} · `:''}${ocupados(E.pag)}/30 · Ver todas</small>`;
  $('#cajaPrev').disabled=$('#cajaNext').disabled=n<2;
  $('#cajaPrev').setAttribute('aria-label',R?'Resultados anteriores':'Caja anterior');$('#cajaNext').setAttribute('aria-label',R?'Más resultados':'Caja siguiente');
  // En los resultados hay Pokémon de varias cajas: ahí no hay fondo.
  const f=R?null:fondoDe(E.pag);$('.bandejaCaja').classList.toggle('conFondo',CajaFondos.hay(f));CajaFondos.pon($('.fondoCaja'),f);
  $('.barraCaja').hidden=!!R;
  let marcas=0;
  $('#casillasCaja').innerHTML=I.map((i,j)=>{
   const h=i===undefined||i===E.saca?null:hueco(i);
   if(!h)return R?'<span class="huecoCaja" aria-hidden="true"></span>':`<button class="huecoCaja" data-pos="${i}"${mueve} tabindex="-1" aria-label="Hueco ${j+1} vacío. Añadir aquí"></button>`;
   const n=V_(esc(h.x.apodo||nombre(h))),e=Caja.hay(h.x.s)?enEquipo(h,t):'no';if(e==='este'||e==='otro')marcas++;
   const texto=n+({este:'. Este set está en tu equipo',otro:'. En tu equipo, con otro set',no:'. No disponible en esta regulación'}[e]||''),sel=E.sel?.has(h);
   return `<button data-pos="${i}"${mueve} class="${e==='no'?'fueraCaja':''}" aria-pressed="${E.sel?sel:E.eq<0&&E.act===i}" title="${texto}" aria-label="${texto}">${cara(h,64)}${e==='este'?'<i class="enEqCaja">✓</i>':e==='otro'?'<i class="enEqCaja otro"></i>':''}${E.sel?`<i class="marcaSel">${sel?'✓':''}</i>`:''}</button>`
  }).join('')||'';
  Ordenar.activar($('#casillasCaja'),arrastra);
  $('#leyendaCaja').innerHTML=R&&!R.length?'<span>Sin coincidencias.</span>':marcas?'<span><i class="enEqCaja">✓</i><span>Este set, en tu equipo</span></span><span><i class="enEqCaja otro"></i><span>Con otro set</span></span>':R||E.sel||ocupados(E.pag)<1?'':'<span class="ord-dedo">Mantén pulsado un Pokémon para moverlo o llevarlo a tu equipo</span><span class="ord-raton">Arrastra un Pokémon para moverlo o llevarlo a tu equipo</span>'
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
    return `<button data-caja="${p}" ${no?'disabled':''} aria-current="${p===E.pag}"><span class="miniCaja" aria-hidden="true"><span class="fondoCaja" data-p="${p}"></span>${Array.from({length:TAM},(_,j)=>{const h=hueco(p*TAM+j);return `<i>${h?cara(h,20):''}</i>`}).join('')}</span><b>${nomCaja(p)}</b><small>${Caja.caja(p).n?`Caja ${p+1} · `:''}${o}/30</small></button>`
   }).join('')}</div>`;
  for(const c of $('#todasCaja').querySelectorAll('.fondoCaja')){const f=Caja.caja(+c.dataset.p).f;if(CajaFondos.hay(f))CajaFondos.pon(c,f,true);else c.remove()}
 }
 function render(){
  if(!vivo())return;
  const a=$('#almacen'),t=K.cur(),z=$('#detalleCaja');
  if(E.eq>=0&&!t?.mons[E.eq])E.eq=-1;
  if(E.panel==='ficha'&&E.eq<0&&!hueco(E.act))E.panel='';
  a.dataset.vista=E.vista;a.dataset.panel=E.panel;
  $('#vistaCaja').hidden=E.vista!=='caja';$('#listaCaja4').hidden=E.vista!=='catalogo';$('#todasCaja').hidden=E.vista!=='todas';
  $('#soloCaja4').textContent=E.vista==='catalogo'?'Volver':'Añadir';
  const cantidad=H().filter(Boolean).length;
  $('#sinCaja').hidden=!!cantidad||E.vista!=='caja'||!!E.q;
  $('#cuentaCaja').textContent=cantidad+' Pokémon';
  $('#filtroCaja4').hidden=E.vista==='todas';
  pintaFalla();pintaAviso();
  if(E.vista!=='caja')pintaElegidos();
  if(E.vista==='catalogo')return pintaCatalogo();
  if(E.vista==='todas')return pintaTodas();
  a.classList.toggle('eligiendo',!!E.sel);$('[data-barra=elige]').setAttribute('aria-pressed',!!E.sel);
  pintaEquipo(t);pintaCaja(t);({fondo:pintaFondoPanel,nombre:pintaNombre,orden:pintaOrden}[E.panel]||pintaFicha)(z);pintaElegidos();
  // Con el panel abierto en móvil, lo de detrás no se puede tocar.
  const fondo=E.panel==='fondo',tapa=fondo||MOVIL.matches&&!!E.panel;
  for(const q of ['.cabCaja','.equipoCaja','.bandejaCaja'])$(q,a).inert=tapa&&!(fondo&&q==='.bandejaCaja');
  for(const q of ['.navCaja','.barraCaja','#casillasCaja'])$('.bandejaCaja>'+q).inert=fondo
 }
 function cierraPanel(){
  if(E.panel==='fondo'){cierraFondo();return true}
  if(E.panel==='nombre'||E.panel==='orden'){const b=E.panel==='orden'?'ordena':'nombre';E.panel='';render();$(`[data-barra=${b}]`).focus({preventScroll:true});return true}
  if(!MOVIL.matches||!E.panel)return false;
  const i=E.act,q=E.eq;E.panel='';E.act=-1;E.eq=-1;render();
  if(q>=0)$(`[data-eqc="${q}"]`)?.focus({preventScroll:true});else enfoca(i);
  return true
 }
 // Atrás o Escape: primero cierra lo que esté encima.
 function atras(){
  if(!vivo())return false;
  if(cierraPanel())return true;
  if(E.vista==='caja'){if(!E.sel)return false;conElegidos.fin();return true}
  E.vista='caja';E.mueve=null;E.en=-1;E.q=$('#filtroCaja4').value='';render();return true
 }

 // ---------- Toques y teclas ----------
 function abreFicha(i,eq=-1){
  E.act=i;E.eq=eq;E.panel='ficha';render();
  if(MOVIL.matches){$('#detalleCaja').scrollTop=0;$('#detalleCaja').focus({preventScroll:true})}
  else (eq>=0?$(`[data-eqc="${eq}"]`):$(`[data-pos="${i}"]`))?.focus({preventScroll:true})
 }
 // Con una búsqueda abierta, E.pag es la página de resultados: la caja es la de antes de buscar.
 const pagCaja=()=>E.q.trim()&&E.vista==='caja'?E.antes||0:E.pag;
 function catalogo(en=-1){E.pag=pagCaja();E.vista='catalogo';E.en=en;E.panel='';E.q=$('#filtroCaja4').value='';render();$('#dlg').scrollTop=0}
 function anade(s){
  // Se puede repetir: cada uno va a su hueco y puede llevar su propio set.
  E.act=Caja.meteEspecie(s,E.en>=0?E.en:E.pag*TAM);guardado();
  E.pag=pagDe(E.act);E.eq=-1;E.vista='caja';E.en=-1;E.q=$('#filtroCaja4').value='';E.panel='ficha';render();$('#dlg').scrollTop=0
 }
 function cambiaEq(paso){
  const T=K.teams();if(T.length<2)return;
  K.usaEquipo(T[(Math.max(0,T.indexOf(K.cur()))+paso+T.length)%T.length]);E.eq=-1;render()
 }
 function enlaza(){
  const a=$('#almacen'),q=$('#filtroCaja4');q.value=E.q;
  $('#sinCaja button').onclick=()=>$('#soloCaja4').click();
  $('#fallaCaja button').onclick=()=>{Caja.guarda();if(K.cur())guardaEq(K.cur());guardado();if(!Caja.falla()&&!fallaEq)avisa('Guardado')};
  $('#eqPrev').onclick=()=>cambiaEq(-1);$('#eqNext').onclick=()=>cambiaEq(1);
  $('#misEqCaja').onclick=()=>{E.sigue={pag:E.pag};K.selector5(true)};
  $('#slotsCaja').onclick=e=>{const b=e.target.closest('[data-eqc]');if(b)abreFicha(-1,+b.dataset.eqc)};
  $('#listaCaja4').onclick=e=>{const b=e.target.closest('[data-en4]');if(b)anade(b.dataset.en4)};
  $('#casillasCaja').onclick=e=>{const b=e.target.closest('[data-pos]');if(!b)return;const i=+b.dataset.pos;if(E.sel){const h=hueco(i);if(h){E.sel.has(h)?E.sel.delete(h):E.sel.add(h);render();enfoca(i)}return}if(hueco(i))abreFicha(i);else catalogo(i)};
  $('#casillasCaja').onkeydown=teclas;
  $('#cajaPrev').onclick=()=>{E.pag--;render()};$('#cajaNext').onclick=()=>{E.pag++;render()};
  $('#numCaja').onclick=()=>{if(E.q.trim()){E.q=q.value='';E.pag=E.act>=0?pagDe(E.act):0;render();return}E.vista='todas';E.panel='';render();$('#dlg').scrollTop=0;$(`[data-caja="${E.pag}"]`)?.focus()};
  $('#todasCaja').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.matches('[data-volver]'))return void atras();
   const p=+b.dataset.caja;if(E.mueve)return lleva(E.mueve.filter(i=>pagDe(i)!==p),p);
   E.pag=p;E.act=-1;E.eq=-1;E.vista='caja';render();$('#dlg').scrollTop=0;$('#numCaja').focus({preventScroll:true})
  };
  $('#detalleCaja').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(E.panel==='fondo')toqueFondo(b);else if(b.matches('[data-cierra]'))cierraPanel();else if(b.dataset.orden)ordena(b.dataset.orden);else if(b.dataset.hace)hace[b.dataset.hace]()};
  $('#detalleCaja').oninput=e=>{const i=e.target;if(E.panel!=='fondo')return;if(i.dataset.aj)ajusta(i.dataset.aj,+i.value);else if(i.type==='color'){E.fondo.f={...(E.fondo.f?.l?{l:E.fondo.f.l}:{}),c:i.value};pruebaFondo()}};
  $('#detalleCaja').onchange=e=>{const i=e.target;if(i.type==='file'&&i.files[0])subeFoto(i.files[0]);else if(i.type==='color')pintaFondoPanel($('#detalleCaja'))};
  $('.barraCaja').onclick=e=>{const b=e.target.closest('[data-barra]');if(b){const d=b.closest('details');if(d)d.open=false;barra[b.dataset.barra]()}};
  $('#elegidosCaja').onclick=e=>{const b=e.target.closest('[data-elegidos]');if(b)conElegidos[b.dataset.elegidos]()};
  encuadre($('.bandejaCaja'));
  $('.veloCaja').onclick=cierraPanel;
  q.oninput=()=>{const antes=E.q.trim();E.q=q.value;if(E.vista==='caja'){if(!antes)E.antes=E.pag;E.pag=E.q.trim()?0:E.antes||0}render()};
  $('#soloCaja4').onclick=()=>E.vista==='catalogo'?atras():catalogo();
  $('#finCaja4').onclick=()=>$('#dlg').close();
  a.onkeydown=e=>{if(e.key==='Escape'&&!e.defaultPrevented&&atras()){e.preventDefault();e.stopPropagation()}}
 }
 const barra={fondo:()=>{E.sel=null;abreFondo()},nombre:()=>abrePanel('nombre'),ordena:()=>abrePanel('orden'),elige:()=>{if(E.sel)return conElegidos.fin();E.sel=new Set;E.act=E.eq=-1;E.panel='';render();enfoca(visibles()[0])}};
 // Las flechas pasan de un hueco a otro.
 function teclas(e){
  if(e.shiftKey&&/^Page(Up|Down)$/.test(e.key)&&e.target.closest('[data-mueve]:not(.huecoCaja)')){e.preventDefault();return saltaTecla(+e.target.dataset.pos,e.key==='PageUp'?-1:1)}
  const c=arrastra.columnas(),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-c,ArrowDown:c}[e.key];
  if(!d||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return;
  const L=[...$('#casillasCaja').children],x=L[L.indexOf(e.target.closest('[data-pos]'))+d];
  e.preventDefault();if(x?.matches('button'))x.focus()
 }
 // El botón Atrás de Android llega como «cancel».
 $('#dlg').addEventListener('cancel',e=>{if(vivo()&&atras())e.preventDefault()});
 MOVIL.addEventListener('change',()=>render());
 Caja.alCambiar=()=>{if(vivo()&&!Ordenar.activo()){E.act=E.eq=-1;E.panel='';E.mueve=null;E.fondo=null;E.sel=null;E.saca=E.sacaEq=-1;if(E.vista==='todas')E.vista='caja';render()}};
 return {abre}
})();
