// Pinta «Torneos jugados» (#jugados) y cada torneo (#torneo-<id>). Los datos salen de torneos-jugados/ y las cuentas, de jugados.js.
// La lista solo pide indice.json. El archivo de un torneo se pide al abrirlo.
const JugadosVista=(()=>{
 let K,indice=null,pidiendo=null;   // K: lo que presta app.js en cada llamada
 let ojo=null;   // avisa al llegar al final de la clasificación
 const DIR='torneos-jugados/',WEB='https://play.limitlesstcg.com/tournament/',DE=24,FILAS=50,torneos=new Map;
 const vale=id=>/^[\da-f]{24}$/.test(id||'');
 async function baja(url,extra){
  const r=await fetch(url,{signal:AbortSignal.timeout(20000),...extra});
  if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{falta:r.status===404});
  return r.json()
 }
 // El índice cambia cada día: se pregunta siempre si hay uno nuevo. Los torneos ya no cambian
 const traeIndice=()=>indice?Promise.resolve(indice):pidiendo??=baja(DIR+'indice.json',{cache:'no-cache'}).then(I=>{if(!Array.isArray(I?.torneos))throw Error('índice');return indice=I.torneos.filter(t=>vale(t?.id))}).finally(()=>{pidiendo=null});
 async function traeTorneo(id){
  if(!torneos.has(id)){const T=Jugados.abre(await baja(DIR+id+'.json'));if(torneos.size>=8)torneos.delete(torneos.keys().next().value);torneos.set(id,T)}
  return torneos.get(id)
 }
 // ---------- piezas ----------
 // Además de los emojis, fuera los adornos «˗ˋˏ ˎˊ˗»
 const limpia=n=>LoNuevo.nombre(n).replace(/[\u02b0-\u02ff\u0300-\u036f]+/g,' ').replace(/\s+/g,' ').replace(/^[^\p{L}\p{N}[(#$¡¿]+/u,'').trim()||n,nombre=n=>K.esc(limpia(n)),nt=(t,cl='')=>`<span data-nt${cl?` class="${cl}"`:''}>${t}</span>`;
 const reg=r=>r?`<span class="et rg1" data-nt>${K.esc(r)}</span>`:'<span class="et rg1 no1">Regulación sin confirmar</span>';
 const dia=(f,o)=>new Date(f).toLocaleDateString(K.loc(),o),corto=t=>t.replace('.','');
 const gente=n=>n===1?'1 jugador':`${n} jugadores`;
 let paises=null;
 const pais=c=>{if(!c)return '';paises=paises?.l===K.loc()?paises:{l:K.loc(),d:new Intl.DisplayNames([K.loc()],{type:'region'})};let n=c;try{n=paises.d.of(c)}catch{}
  return `<span class="ba1" data-nt role="img" aria-label="${K.esc(n)}" title="${K.esc(n)}">${String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)))}</span>`};
 // Lo publicado, pasado a lo que entiende la página. Lo que no conoce se enseña con su nombre original
 const cambia=m=>m.x??={s:K.busca(m.s),i:K.kde(K.D.items,m.i),a:K.kde(K.D.abil,m.a),n:Object.hasOwn(K.NT,m.n)?m.n:'',m:m.m.map(k=>K.kde(K.D.moves,k))};
 const especie=m=>cambia(m).s||m.s,nomM=m=>cambia(m).s?K.nomx(m.x):m.s,nomE=s=>K.P[s]?K.nom(s):s;
 const icono=(m,t)=>cambia(m).s?K.fx(m.x,t):`<span class="f1x" style="--s:${t}px" aria-hidden="true">?</span>`;
 const seis=(E,t=40)=>`<span class="se1" data-nt role="img" aria-label="${K.esc(E.map(nomM).join(', '))}">${E.map(m=>`<span title="${K.esc(nomM(m))}">${icono(m,t)}</span>`).join('')}</span>`;
 const balance=j=>`<span class="vde1" data-nt>${j.v}-${j.d}-${j.e}</span>`;
 const aviso=(t,p,b='')=>`<div class="box vacio" role="status"><h3>${t}</h3><p>${p}</p>${b}</div>`;
 const cargando=()=>'<div class="box vacio" role="status"><h3>Cargando…</h3></div>';
 const accesos=()=>{
  const lang=document.documentElement.lang;
  const titulo=({en:'Tournament notebook',fr:'Carnet de tournoi',it:'Quaderno del torneo',de:'Turniernotizen','pt-BR':'Caderno de torneio',ja:'大会ノート',ko:'대회 노트','zh-TW':'賽事筆記'})[lang]||'Cuaderno de torneo';
  return `<div class="row" data-nt><a class="bt go" style="min-height:44px;display:inline-flex;align-items:center;padding:8px 14px" href="cuaderno/?lang=${encodeURIComponent(lang)}">${titulo}</a><div class="row" data-historial></div></div>`
 };
 const cambio=en=>`<nav class="seg pj1" aria-label="Torneos"><button data-j1="ir:calendario" aria-pressed="${en===0}">Próximos</button><button data-j1="ir:jugados" aria-pressed="${en===1}">Torneos jugados</button></nav>${accesos()}`;
 // Escribir no cambia el campo de sitio: solo se vuelve a pintar lo de abajo
 const alEscribir=(i,fn)=>{let t;i.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{if(i.isConnected)fn(i.value)},180)}};
 const elige=(id,t,v,L)=>`<label>${t}<select id="${id}">${L.map(([a,b])=>`<option value="${a}"${String(v)===String(a)?' selected':''}>${b}</option>`).join('')}</select></label>`;

 // ---------- lista ----------
 const F=()=>K.U.jf??={q:'',reg:'',min:0,dias:0,ver:DE};
 function tarjeta(e){
  const E=e.q.map(s=>({s,i:'',a:'',n:'',m:[]}));
  return `<a class="box tj1" href="#torneo-${e.id}"><span class="fec9" data-nt><small>${corto(dia(e.f,{month:'short'}))}</small><b>${new Date(e.f).getDate()}</b></span>
  <span class="cu1"><b class="no2" data-nt>${nombre(e.n)}</b><span class="da1">${reg(e.r)}<span>${gente(e.j)}</span></span></span>
  <span class="ga1">${e.g?`<span class="gn1"><span>Ganó</span> <b data-nt data-campeon="${e.id}">${K.esc(e.g)}</b></span>`:''}${E.length?seis(E,38):'<small>Equipo no publicado</small>'}</span></a>`
 }
 function pintaLista(){
  const f=F(),L=Jugados.filtra(indice,f),z=K.$('#j1-l'),hay=f.q||f.reg||f.min||f.dias;
  z.innerHTML=`<div class="cuen9"><p role="status">${L.length===1?'<b>1 torneo</b>':`<b>${L.length} torneos</b>`}</p>${hay?'<button data-j1="limpia">Quitar filtros</button>':''}</div>
  ${L.length?`<div class="lis9">${L.slice(0,f.ver).map(tarjeta).join('')}</div>`:aviso('No hay torneos así','Prueba con otro nombre o quita algún filtro.')}
  ${L.length>f.ver?`<button class="mas" data-j1="mas">Ver más</button>`:''}`
 }
 function lista(c,k){
  K=k;ojo?.disconnect();const f=F();
  const regs=indice?[...new Set(indice.map(e=>e.r).filter(Boolean))].sort().reverse():[];
  c.innerHTML=`${cambio(1)}<div class="cab9"><h2 tabindex="-1">Torneos jugados</h2><p class="mut">Quién jugó, cómo quedó y con qué equipo. Toca un torneo para verlo entero.</p></div>${!indice?`<div id="j1-l">${cargando()}</div>`:`
  <div class="bus9"><input type="search" id="j1-q" value="${K.esc(f.q)}" placeholder="Busca un torneo" aria-label="Busca un torneo" autocomplete="off" maxlength="60"></div>
  <div class="fi1">${elige('j1-r','Regulación',f.reg,[['','Todas'],...regs.map(r=>[r,r]),...(indice.some(e=>!e.r)?[['?','Sin confirmar']]:[])])}${elige('j1-m','Tamaño',f.min,[[0,'Todos'],[32,'+32'],[64,'+64'],[128,'+128']])}${elige('j1-d','Fecha',f.dias,[[0,'Todas'],[7,'Últimos 7 días'],[30,'Últimos 30 días']])}</div>
  <div id="j1-l"></div><small>Solo torneos de Pokémon Champions en dobles con 16 jugadores o más, desde el ${K.V_(dia(indice.at(-1)?.f||Date.now(),{day:'numeric',month:'long',year:'numeric'}))}. <span>Fuente:</span> <a href="https://play.limitlesstcg.com/tournaments/completed?game=VGC" target="_blank" rel="noopener" data-nt>Limitless</a></small>`}`;
  c.onclick=ev=>{
   const b=ev.target.closest('[data-j1]');if(!b)return;const [q,v]=b.dataset.j1.split(':');
   if(q==='ir')K.ir(v);
   else if(q==='otra')lista(c,K);
   else if(q==='mas'){const n=f.ver;f.ver+=DE;pintaLista();K.$$('.tj1',c)[n]?.focus({preventScroll:true})}
   else if(q==='limpia'){K.U.jf=null;lista(c,K);K.$('#j1-q').focus({preventScroll:true})}
  };
  if(!indice)return void traeIndice().then(()=>{if(c.isConnected&&K.U.to==='jugados')lista(c,K)},()=>{const z=K.$('#j1-l',c);if(z?.isConnected)z.innerHTML=aviso('No se han podido cargar los torneos','Puede ser tu conexión. Prueba otra vez.','<button class="go" data-j1="otra">Reintentar</button>')});
  const pon=(k,v)=>{f[k]=v;f.ver=DE;pintaLista()};
  alEscribir(K.$('#j1-q'),v=>pon('q',v));
  K.$('#j1-r').onchange=e=>pon('reg',e.target.value);K.$('#j1-m').onchange=e=>pon('min',+e.target.value);K.$('#j1-d').onchange=e=>pon('dias',+e.target.value);
  pintaLista()
 }

 // ---------- un torneo ----------
 const estado=id=>K.U.tj?.id===id?K.U.tj:K.U.tj={id,q:'',top:0,mon:'',ver:FILAS,todos:0,ab:[]};
 // Para buscar por jugador o por Pokémon, en el idioma de la página y en inglés
 function busca(T){
  if(T.idi!==K.loc()){T.idi=K.loc();for(const j of T.jugadores)j.busca=Jugados.llano([j.nombre,j.usuario,...j.equipo.flatMap(m=>[m.s,nomM(m),nomE(especie(m))])].join(' '))}
 }
 function filas(T,S){
  busca(T);const w=Jugados.llano(S.q).split(/\s+/).filter(Boolean);
  return T.jugadores.filter(j=>(!S.top||j.puesto&&j.puesto<=S.top)&&(!S.mon||j.equipo.some(m=>especie(m)===S.mon))&&w.every(p=>j.busca.includes(p)))
 }
 function pokemon(m){
  const x=cambia(m),M=x.s?K.forma(x):null,dato=(t,v)=>`<div><dt>${t}</dt><dd${v?' data-nt':''}>${v||'No publicado'}</dd></div>`,e=K.esc;
  return `<article class="pk1"><div class="row">${icono(m,46)}<h4 data-nt>${e(nomM(m))}</h4>${M?`<span class="ti1">${M.t.map(K.tag).join('')}</span>`:''}</div>
  <dl>${dato('Objeto',m.i&&(x.i?K.imO(x.i)+e(K.obj(x.i)):e(m.i)))}${dato('Habilidad',m.a&&e(x.a?K.hab(x.a):m.a))}${dato('Naturaleza',m.n&&e(x.n?K.NT[x.n][0]:m.n))}</dl>
  ${m.m.length?`<ul data-nt>${m.m.map((k,i)=>{const y=x.m[i];return `<li${y?` style="--c:${K.TY[K.D.moves[y].t][1]}"`:''}>${e(y?K.mov(y):k)}</li>`}).join('')}</ul>`:'<small>Movimientos no publicados</small>'}</article>`
 }
 const detalle=j=>`<div class="eq1" id="j1-e${j.i}"><p class="mut">Puntos no publicados</p><div class="ac1"><button class="go" data-j1="copia:${j.i}">Copiar equipo</button><button data-j1="guarda:${j.i}">Guardar en mis equipos</button><button data-j1="dano:${j.i}" aria-expanded="false">Calcular daño</button></div><div class="cual1" hidden></div><div class="pks1">${j.equipo.map(pokemon).join('')}</div></div>`;
 function fila(j,S){
  const ab=S.ab.includes(j.i),hay=j.equipo.length>0;
  const cab=`<span class="pu1${j.puesto&&j.puesto<4?' p'+j.puesto:''}" data-nt>${j.puesto||'–'}</span><span class="ju1"><b data-nt data-perfil="${j.i}">${K.esc(j.nombre)}</b>${pais(j.pais)}${j.ronda?'<small class="ab1">Abandonó</small>':''}${j.puesto?'':'<small class="ab1">Sin puesto</small>'}</span>${balance(j)}${hay?seis(j.equipo):'<small class="sin1">Equipo no publicado</small>'}`;
  return `<li class="fi2" data-i="${j.i}">${hay?`<button class="fb1" data-j1="abre:${j.i}" aria-expanded="${ab}"${ab?` aria-controls="j1-e${j.i}"`:''}>${cab}</button>${ab?detalle(j):''}`:`<div class="fb1">${cab}</div>`}</li>`
 }
 function clasificacion(T,S,mas){
  const L=filas(T,S),z=K.$('#j1-c');ojo?.disconnect();
  if(mas){K.$('.cl1',z).insertAdjacentHTML('beforeend',L.slice(mas,S.ver).map(j=>fila(j,S)).join(''));K.$('#j1-mas',z)?.remove()}
  else z.innerHTML=`<div class="cuen9"><p role="status"><b>${gente(L.length)}</b></p>${S.q||S.top||S.mon?'<button data-j1="limpia">Quitar filtros</button>':''}</div>${L.length?`<ol class="cl1" role="list">${L.slice(0,S.ver).map(j=>fila(j,S)).join('')}</ol>`:aviso('No hay nadie así','Prueba con otro nombre o quita algún filtro.')}`;
  if(L.length<=S.ver)return;
  z.insertAdjacentHTML('beforeend','<button class="mas" id="j1-mas" data-j1="mas">Ver más</button>');
  // Al acercarse al final se añaden los siguientes. El botón sirve para el teclado
  ojo=new IntersectionObserver(E=>{if(E.some(e=>e.isIntersecting))sigue(T,S)},{rootMargin:'900px'});ojo.observe(K.$('#j1-mas'))
 }
 // Puede avisar cuando ya se ha salido del torneo
 const sigue=(T,S)=>{if(!K.$('#j1-mas'))return ojo?.disconnect();const n=S.ver;S.ver+=FILAS;clasificacion(T,S,n)};
 const usoH=(T,S)=>{const u=T.uso??=Jugados.usados(T.jugadores,especie),L=S.todos?u.lista:u.lista.slice(0,8);
  if(!u.total)return '';
  return `<section class="gr9 on" id="j1-u"><h3>Más usados del torneo</h3><small>${u.total===1?'Contado 1 equipo publicado.':`Contados ${u.total} equipos publicados.`} <span>Toca un Pokémon para ver quién lo lleva.</span></small><div class="us1">${L.map(({s,c,por})=>`<button data-j1="mon:${K.esc(s)}" aria-pressed="${S.mon===s}" style="--w:${por.toFixed(1)}%" title="${c}/${u.total}">${K.P[s]?K.ficha(K.P[s],38):''}<span data-nt>${K.esc(nomE(s))}</span><b data-nt>${por<1?por.toFixed(1):Math.round(por)}%</b></button>`).join('')}</div>${u.lista.length>8?`<button class="mas" data-j1="todos">${S.todos?'Ver menos':`Ver los ${u.lista.length} Pokémon`}</button>`:''}</section>`};
 const podio=T=>{const P=T.jugadores.filter(j=>j.puesto&&j.puesto<4);return P.length?`<section class="gr9 on"><h3>Podio</h3><div class="po1">${P.map(j=>`<button class="box pd1 p${j.puesto}" data-j1="va:${j.i}"><span class="pu1 p${j.puesto}" data-nt>${j.puesto}</span><span class="ju1"><b data-nt data-perfil="${j.i}">${K.esc(j.nombre)}</b>${pais(j.pais)}</span>${balance(j)}${j.equipo.length?seis(j.equipo,38):'<small class="sin1">Equipo no publicado</small>'}</button>`).join('')}</div></section>`:''};
 const filtros=S=>`<div class="fil9 fila9" role="group" aria-label="Filtros">${[[0,'Todos'],[8,'Top 8'],[16,'Top 16']].map(([n,t])=>`<button data-j1="top:${n}" aria-pressed="${S.top===n}">${t}</button>`).join('')}${S.mon?`<button data-j1="mon:${K.esc(S.mon)}" aria-pressed="true" class="fm1">${K.V_(K.esc(nomE(S.mon)))} ✕</button>`:''}</div>`;
 // El equipo como lo entiende el resto de la página. El mismo id que en Comunidad: así se sabe si ya está guardado
 const comoEquipo=(T,j)=>K.preparaEq({id:'lim-'+T.id+'-'+j.usuario,nombre:'Equipo de '+j.nombre,nombre_en:'Team by '+j.nombre,autor:j.nombre,evento:T.nombre,fecha:T.fecha.slice(0,10),puesto:j.puesto,regulacion:T.reg,origen:'torneo',fuente:'Limitless · '+T.nombre,enlace:WEB+T.id+'/standings',estilos:[],equipo:Jugados.texto(j.equipo)},0);
 function torneo(c,k){
  K=k;const id=K.U.tjId,S=estado(id),T=torneos.get(id),volver='<button class="lk vu1" data-j1="ir:jugados">‹ Todos los torneos jugados</button>';
  const click=ev=>{
   const b=ev.target.closest('[data-j1]');if(!b)return;const [q,...r]=b.dataset.j1.split(':'),v=r.join(':'),j=T?.jugadores[+v];
   if(q==='ir')return K.ir(v);
   if(q==='otra')return torneo(c,K);
   if(q==='comparte')return K.comparte(limpia(T.nombre),K.BASE+'#torneo-'+id);
   if(q==='mas'){const n=S.ver;sigue(T,S);return K.$$('.fb1',c)[n]?.focus({preventScroll:true})}
   if(q==='todos'){S.todos=+!S.todos;K.$('#j1-u').outerHTML=usoH(T,S);return K.$('[data-j1=todos]',c).focus({preventScroll:true})}
   if(q==='abre'){const li=b.closest('li'),ya=S.ab.includes(j.i);S.ab=ya?S.ab.filter(i=>i!==j.i):[...S.ab,j.i];li.outerHTML=fila(j,S);return K.$(`[data-j1="abre:${j.i}"]`,c).focus({preventScroll:true})}
   if(q==='va'){Object.assign(S,{q:'',top:0,mon:''});if(j.equipo.length&&!S.ab.includes(j.i))S.ab.push(j.i);repinta();const li=K.$(`.fi2[data-i="${j.i}"]`,c);li.scrollIntoView({block:'start'});return K.$('button',li)?.focus({preventScroll:true})}
   if(q==='copia')return K.alPorta(Jugados.texto(j.equipo),b,'Equipo copiado, sin puntos: no están publicados');
   if(q==='guarda'){const e=comoEquipo(T,j);return e.m.length?void K.guardaCo(e):K.toast('Este equipo no se puede guardar')}
   if(q==='dano'){const z=K.$('.cual1',b.closest('.eq1'));z.hidden=!z.hidden;b.setAttribute('aria-expanded',!z.hidden);z.innerHTML=z.hidden?'':`<p>¿Quién ataca?</p><div class="row">${j.equipo.map((m,i)=>cambia(m).s?`<button data-j1="ataca:${j.i}:${i}" data-nt>${icono(m,34)}${K.esc(nomM(m))}</button>`:'').join('')}</div><small>Los puntos no están publicados. En la calculadora verás un reparto de ejemplo.</small>`;return}
   if(q==='ataca'){const [i,n]=r.map(Number),J=T.jugadores[i],e=comoEquipo(T,{...J,equipo:[J.equipo[n]]});if(!e.m[0])return K.toast('Este Pokémon no está en la calculadora');return K.calcula(e.m[0])}
   if(q==='limpia')Object.assign(S,{q:'',top:0,mon:''});
   if(q==='top')S.top=+v;
   if(q==='mon'){const uso=b.closest('#j1-u');S.mon=S.mon===v?'':v;S.ver=FILAS;repinta();if(uso&&S.mon)K.$('#j1-z').scrollIntoView({block:'start'});return (K.$(`${uso?'#j1-u ':''}[data-j1="mon:${CSS.escape(v)}"]`,c)||K.$('#j1-q')).focus({preventScroll:true})}
   S.ver=FILAS;repinta();if(q==='top')K.$(`[data-j1="top:${v}"]`,c).focus({preventScroll:true})
  };
  // Cambia los filtros sin volver a pintar el podio ni la cabecera
  const repinta=()=>{K.$('#j1-q').value=S.q;K.$('#j1-f').innerHTML=filtros(S);const u=K.$('#j1-u');if(u)u.outerHTML=usoH(T,S);clasificacion(T,S)};
  c.onclick=click;
  if(!T){
   c.innerHTML=volver+cargando();
   const sigo=()=>c.isConnected&&K.U.to==='jugado'&&K.U.tjId===id;
   return void traeTorneo(id).then(()=>{if(sigo())torneo(c,K)},e=>{if(sigo())c.innerHTML=volver+(e.falta?aviso('Este torneo no está guardado','Puede que no haya terminado o que sea pequeño. Míralo en su web.',`<a class="bt" href="${WEB+id}/standings" target="_blank" rel="noopener">Ver en Limitless ↗</a>`):aviso('No se ha podido cargar el torneo','Puede ser tu conexión. Prueba otra vez.','<button class="go" data-j1="otra">Reintentar</button>'))})
  }
  const E=T.jugadores.filter(j=>j.equipo.length).length,n=T.jugadores.length;
  document.title=limpia(T.nombre)+' · Entrenador Champions';
  c.innerHTML=`${volver}<div class="box ca1"><h2 tabindex="-1" data-nt>${nombre(T.nombre)}</h2><p class="da1">${reg(T.reg)}${nt(K.esc(dia(T.fecha,{weekday:'long',day:'numeric',month:'long',year:'numeric'})))}<span>${gente(n)}</span><span>${E===n?'Todos los equipos publicados':`${E} equipos publicados`}</span></p>${T.sitio==='SIM'?'<span class="sim9">Se juega en un simulador</span>':''}${T.organiza?`<small><span>Organiza</span> ${nt(K.esc(T.organiza))}</small>`:''}
  <div class="row"><a class="bt" href="${WEB+T.id}/standings" target="_blank" rel="noopener">Ver en Limitless ↗</a><button data-j1="comparte">Compartir</button></div></div>
  ${podio(T)}${usoH(T,S)}
  <section class="gr9 on" id="j1-z"><h3>Clasificación completa</h3><small>Los tres números son victorias, derrotas y empates. Toca a un jugador para ver su equipo.</small><div class="bus9"><input type="search" id="j1-q" value="${K.esc(S.q)}" placeholder="Busca un jugador o un Pokémon" aria-label="Busca un jugador o un Pokémon" autocomplete="off" maxlength="60"></div><div id="j1-f">${filtros(S)}</div><div id="j1-c"></div></section>`;
  alEscribir(K.$('#j1-q'),v=>{S.q=v;S.ver=FILAS;clasificacion(T,S)});
  clasificacion(T,S)
 }
 // «Resultados recientes»: enseña el botón de los torneos que están guardados aquí
 function enlaza(c,k){
  K=k;const L=K.$$('[data-tj1]',c);if(!L.length)return;
  traeIndice().then(I=>{const hay=new Set(I.map(e=>e.id));for(const a of L)a.hidden=!hay.has(a.dataset.tj1)},()=>{})
 }
  import('./cuaderno/lectura.mjs').then(m=>m.observar()).catch(console.warn)
  import('./torneos-panel.mjs?v=2').then(({instalar})=>instalar({
  indice:traeIndice, datos:id=>baja(DIR+id+'.json'), web:WEB,
  actual:i=>torneos.get(K.U.tjId)?.jugadores[i],
  abrir:Jugados.abre,normal:Jugados.llano,esc:v=>K.esc(v),
  equipo:E=>seis(E,36), nombre:nomM
 }))
 return {lista,torneo,enlaza,cambio,vale}
})();
