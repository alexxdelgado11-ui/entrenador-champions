// Las otras formas de calcular el daño: dos contra uno, tu Pokémon contra muchos y muchos contra el tuyo. El «1 contra 1» sigue en app.js.
// Aquí solo hay pantalla: el daño lo da siempre la calculadora de siempre (golpe) y la cuenta de varios golpes, Duelo.simula.
const DanoModos=(()=>{
 const MODOS=[['uno','1 contra 1','Un ataque, al detalle'],['dos','2 contra 1','Los dos pegan al mismo'],['ataco','Ataco a muchos','Uno tuyo contra una lista'],['recibo','Me atacan muchos','Lo que aguanta uno tuyo']];
 const vale=m=>MODOS.some(o=>o[0]===m)?m:'uno';
 const selector=m=>`<div class="modosD" role="group" aria-label="Cómo quieres calcular">${MODOS.map(([k,t,d])=>`<button data-modod="${k}" aria-pressed="${k===m}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>`;
 const num=n=>n.toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1});
 const rango=(a,b)=>num(a)+'–'+num(b)+' %';
 // «k» es lo que devuelve golpesDuelo: ya cuenta lo que salva a un Pokémon y el final del turno
 const textoKO=k=>!k?'No hace daño':k.prob===100?'KO seguro':k.seguro===1?'Cae al final del turno':k.prob?Duelo.porcentaje(k.prob)+' de KO':k.puede===1?'Puede caer al final del turno':k.puede>8?'Más de 8 golpes':k.puede===k.seguro?k.seguro+' golpes':k.seguro>8?k.puede+' golpes o más':k.puede+'–'+k.seguro+' golpes';
 // Nombre del ataque sin adornos; la prioridad solo si la tiene
 const nomM=(K,k)=>{const n=K.D.moves[k].r||0;return K.esc(K.mov(k))+(n?` <i class="priD">${n>0?'+':'−'}${Math.abs(n)}</i>`:'')};
 const claseKO=k=>!k?'':k.seguro===1?'s':k.puede===1?'m':'';
 const barra=(ps,max,k)=>{const a=k?k.iz:ps,b=k?k.de:ps;return `--v2min:${100*a/max}%;--v2max:${100*b/max}%;--v2antes:${100*ps/max}%`};

 // ---------- Mis Pokémon: los del equipo y los de Mi caja, para tocarlos o arrastrarlos ----------
 let destinos=[];
 const mios={
  lista:K=>[...(K.cur()?.mons||[]).map((x,i)=>({x,v:['t',i]})),...K.setsCaja().map((x,i)=>({x,v:['c',i]}))],
  html(K,D_){
   destinos=D_;const {esc,fx,nomx,obj,NT,stat,forma,mov,V_}=K,L=mios.lista(K);
   return K.pleg('mios','Mis Pokémon',`<div class="miosD">${L.map(({x,v},i)=>`<article class="mioD" draggable="true" data-mio="${i}"><div class="row">${fx(x,38)}<div class="x"><b data-nt>${esc(nomx(x))}</b><small data-nt>${esc([obj(x.i),NT[x.n]?.[0]].filter(Boolean).join(' · '))}</small></div></div>
   <span class="numsD" data-nt>${K.KE.map((_,k)=>`<i>${stat(forma(x),x,k)}</i>`).join('')}</span><small class="movsD" data-nt>${x.m.filter(Boolean).map(k=>esc(mov(k))).join(' · ')}</small><small class="deD">${v[0]==='t'?'De tu equipo':'De Mi caja'}</small>
   <div class="row">${D_.map(([z,t])=>`<button data-pon="${i},${z}" aria-label="${V_(esc(nomx(x)))}: ${K.tr(t)}">${t}</button>`).join('')}</div></article>`).join('')||'<p>Todavía no tienes Pokémon guardados.</p>'}</div>
   <div class="row accMios"><button data-mios="nuevo">Nuevo Pokémon</button><button data-mios="caja">Mi caja</button><button data-mios="pasar">Pasar a otro dispositivo</button></div><small>Toca dónde va cada uno. En ordenador también puedes arrastrarlo.</small>`)
  },
  enlaza(c,K,cambiaMon,re){
   const {$$,limpio,supuesto,elige,editor,opMon,elegido4,guardaEnCaja}=K,L=mios.lista(K),pon=(i,z)=>{const x=supuesto(L[i].x);if(z==='lista')return ponRival(K,x,re);cambiaMon(z,x)};
   $$('[data-pon]',c).forEach(b=>b.onclick=()=>{const [i,z]=b.dataset.pon.split(',');pon(+i,z)});
   $$('[data-mio]',c).forEach(a=>{a.ondragstart=e=>{e.dataTransfer.setData('text/plain','mio:'+a.dataset.mio);e.dataTransfer.effectAllowed='copy';c.classList.add('soltando')};a.ondragend=()=>c.classList.remove('soltando')});
   $$('[data-suelta]',c).forEach(a=>{
    a.ondragover=e=>{if(!c.classList.contains('soltando'))return;e.preventDefault();a.classList.add('encima')};
    a.ondragleave=e=>{if(!a.contains(e.relatedTarget))a.classList.remove('encima')};
    a.ondrop=e=>{const m=/^mio:(\d+)$/.exec(e.dataTransfer.getData('text/plain'));c.classList.remove('soltando');a.classList.remove('encima');if(!m||!L[m[1]])return;e.preventDefault();pon(+m[1],a.dataset.suelta)}
   });
   const hace={
    nuevo:()=>elige('Elige Pokémon',opMon(),s=>editor(elegido4(s),y=>{guardaEnCaja(y);re()},0,0,1)),
    caja:()=>K.miCaja4(),
    pasar:()=>pasar(K,re)
   };
   $$('[data-mios]',c).forEach(b=>b.onclick=hace[b.dataset.mios])
  }
 };
 function pasar(K,re){
  const {$,sdTxt,leeSD,setsCaja,limpio,guardaEnCaja,toast,copia,V_}=K,d=$('#dlg'),L=setsCaja().map(limpio);
  $('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Pasar a otro dispositivo</h3><button id="z-c">Cerrar</button></div></div>
  <ol class="ul"><li>Aquí, pulsa «Copiar los míos» y mándate el texto.</li><li>En el otro dispositivo, abre esta misma ventana, pega el texto y pulsa «Añadir».</li></ol>
  <button id="pa-c"${L.length?'':' disabled'}>Copiar los míos</button>${L.length?'':'<small>Mi caja no tiene sets guardados todavía.</small>'}
  <label>Texto de tus Pokémon<textarea id="p-t" rows="8" spellcheck="false"></textarea></label><button class="go" id="pa-g">Añadir</button><p class="err" id="pa-e" role="status"></p>`;
  $('#z-c').onclick=()=>d.close();
  $('#pa-c').onclick=e=>{$('#p-t').value=sdTxt({mons:L});copia($('#p-t').value,e.target)};
  $('#pa-g').onclick=()=>{
   const antes=setsCaja().length,M_=leeSD($('#p-t').value).L;
   if(!M_.length){$('#pa-e').textContent='No he encontrado ningún Pokémon en ese texto.';return}
   [...M_].reverse().forEach(guardaEnCaja);const n=setsCaja().length-antes;d.close();re();
   toast(n===1?'1 Pokémon añadido a Mi caja':n?n+' Pokémon añadidos a Mi caja':'Ya los tenías todos en Mi caja')
  };
  d.showModal()
 }

 // ---------- piezas comunes ----------
 const mejorDe=(L)=>L.filter(r=>r?.h).sort((x,y)=>y.hi-x.hi||y.lo-x.lo)[0];
 const nomL=(K,x,q)=>K.V_(K.esc(K.forma(x,q.mg).e));
 const mini=(K,x,q)=>{const m=K.forma(x,q.mg);return `<span class="m2">${K.ficha(m,38,!!m.of)}<b data-nt>${K.esc(m.e)}</b></span>`};
 // Barras y casillas de la tarjeta. «pinta» rehace solo las cifras, para no soltar la barra mientras se arrastra
 function enlazaLados(c,K,f,letras,pinta,re){
  const {$,$$,U,LADO}=K,q=z=>f[LADO[z]];
  $$('[data-nat-duelo]',c).forEach(s=>s.onchange=()=>{const z=s.dataset.natDuelo;U[z]={...U[z],n:s.value,sc:U[z].sc?.replace('n','')};re();$(`[data-nat-duelo="${z}"]`).focus({preventScroll:true})});
  for(const b of $$('[data-vida],[data-por],[data-puntos]',c)){
   const z=b.dataset.vida||b.dataset.por||b.dataset.puntos[0];if(!letras.includes(z))continue;
   b.oninput=()=>{if(!b.value||!b.validity.valid)return;if(b.dataset.puntos)U[z].p[+b.dataset.puntos[1]]=+b.value;else{q(z).hp=+b.value;$(`[data-por="${z}"]`).value=b.value}pinta()};
   b.onchange=()=>{if(b.value&&b.validity.valid)b.oninput();else b.value=b.dataset.puntos?U[z].p[+b.dataset.puntos[1]]:q(z).hp}
  }
 }
 const campoPleg=(K,campo)=>K.pleg('campoD','Clima, campo y ayudas',campo.html).replace('</summary>',campo.activo.length?` <small class="actD">${campo.activo.map(t=>`<span>${t}</span>`).join(' · ')}</small></summary>`:'</summary>');

 // ---------- dos contra uno ----------
 function dos(c,f,K,cab,enlazaCab){
  const {$,$$,U,D,P,M,V_,esc,tag,mov,mvI,golpe,stat,forma,velo,deMon,cur,supuesto,ajustaPS,ladoDuelo,ataqueDuelo,finTurno,soloDano,salvavidas,LADO,potDano,ajustePotencia,MULTI,campoDano,enlazaCampo,cabeceraPS,tarjetasPS,pintaLado,dano}=K;
  if(!U.b){const e=(cur()?.mons||[]).find(x=>x.s!==U.a.s&&x.s!==U.d.s);U.b=e?supuesto(e):deMon(M.uso.map(u=>P[u[0]]).map(m=>m.of||m.n).find(s=>s!==U.a.s&&s!==U.d.s))}
  const na=nomL(K,U.a,f.A),nb=nomL(K,U.b,f.A2),nd=nomL(K,U.d,f.B),re=()=>{const y=scrollY;dano();scrollTo(0,y)};
  const lados=[['a',f.A,na,'mv'],['b',f.A2,nb,'mb']],tira=(z,q,k,B=f.B,d=U.d)=>golpe(U[z],d,k,{...f,A:q,B});
  for(const l of [f.A,f.A2,f.B])ajustaPS(U[l===f.A?'a':l===f.A2?'b':'d'],l);
  for(const [z,q,,m] of lados)if(!U[z].m[U[m]]||!Number.isInteger(U[m])){const L=U[z].m.map((k,i)=>[tira(z,q,k)?.hi||0,i]).sort((x,y)=>y[0]-x[0]);U[m]=L[0][1]}
  const kA=U.a.m[U.mv],kB=U.b.m[U.mb],campo=campoDano(f,[['a',f.A,na],['b',f.A2,nb],['d',f.B,nd]]);
  const movs=([z,q,n,m])=>{const k=U[z].m[U[m]],r=k&&tira(z,q,k),L=MULTI[k];return `<div class="grupoD" data-pote="${z}"><h3><span data-nt>${n}</span></h3><div class="mvs" role="group" aria-label="${n}">${U[z].m.map((k,i)=>k?`<button${D.moves[k].c==='-'?' class="estado"':''} data-m2="${z}${i}" aria-pressed="${i===U[m]}"><b data-nt>${mvI(k)}</b><output></output><small>${tag(D.moves[k].t)} <span class="potencia-mov">${potDano(k,tira(z,q,k))}</span></small></button>`:'').join('')||'<p>Pulsa Editar set para elegir ataques.</p>'}</div>${k?ajustePotencia(k,q):''}${L?`<label class="row">Impactos por turno · ${esc(mov(k))}<select data-hi="${z}">${L.map(n=>`<option${n===(q.hi?Math.min(q.hi,L.at(-1)):Duelo.tiradas(r?.danio).length)?' selected':''}>${n}</option>`).join('')}</select></label>`:''}</div>`};
  c.innerHTML=`${cab}
  <div id="respuesta2" class="box resu"><div class="duo2 trio2">${mini(K,U.a,f.A)}<span class="con2" aria-hidden="true">+</span>${mini(K,U.b,f.A2)}<span class="con2" aria-hidden="true">→</span>${mini(K,U.d,f.B)}</div>
  <div class="dice2" role="status" aria-live="polite"><strong id="frase2"></strong><p id="golpes2"></p><p id="rango2"></p></div><div id="barra2" class="vida2Barra" aria-hidden="true"><i></i></div></div>
  <div class="dosMov">${lados.map(movs).join('')}</div>
  ${mios.html(K,[['a','Ataca 1'],['b','Ataca 2'],['d','Recibe']])}
  <div class="tarjeta2"><div class="arena2 cabeza2 tres">${cabeceraPS('a',f.A,'1 · Ataca')}${cabeceraPS('b',f.A2,'2 · Ataca')}${cabeceraPS('d',f.B,'Recibe los dos')}</div>
  ${campo.html}
  <div class="arena2 tres">${tarjetasPS('a',f.A,'1 · Ataca')}${tarjetasPS('b',f.A2,'2 · Ataca')}${tarjetasPS('d',f.B,'Recibe los dos')}</div></div>
  <small>Primero pega el 1 y después el 2. Cuenta lo que salva o cura a quien recibe y el final del turno, como los Restos o el veneno.</small>`;
  function pinta(){
   ajustaPS(U.d,f.B);const ps=f.B.actual,max=stat(forma(U.d,f.B.mg),U.d,0);
   for(const [z,q] of lados)$$(`[data-m2^="${z}"]`,c).forEach(b=>{const k=U[z].m[b.dataset.m2[1]],r=tira(z,q,k);b.querySelector('output').textContent=D.moves[k].c==='-'?'Estado':r?.na?'—':r?rango(r.lo,r.hi):'Pendiente'});
   const r1=kA&&tira('a',f.A,kA),r2=kB&&tira('b',f.A2,kB),L=['a','b','d'].map(z=>ladoDuelo(U[z],f[LADO[z]])),[lA,lB,lD]=L;let j=null,t,sub=[],cl='n',total='';
   if(r1&&r2&&!r1.na&&!r2.na){
    const cA={...f,A:f.A,B:f.B},cB={...f,A:f.A2,B:f.B},a1=soloDano(ataqueDuelo(lA,lD,kA,cA)),a2=soloDano(ataqueDuelo(lB,lD,kB,cB)),sv=[salvavidas(lD,lA,f.mr),salvavidas(lD,lB,f.mr)],sD={...sv[0],baya:Math.min(sv[0].baya,sv[1].baya)};
    // El segundo golpe depende de su propia vida, no de la del primero
    const seg={...a2,recalcula:(_,p,m,s)=>a2.recalcula(lB.ps,p,false,s)},fin=finTurno(lD,1,f),va=(plan,o)=>Duelo.simula([lA.max,lD.max],[lA.ps,ps],0,plan,fin.map(e=>({...e,v:t=>t===plan.length?e.v(1):0})),[{},o]);
    j=Duelo.cuenta(va([[a1,null],[seg,null]],sD),1);
    const solo=[va([[a1,null]],sD),va([[seg,null]],sD)].findIndex(x=>x[0].tras.ko===100);
    if(j.prob===100&&solo>=0)sub=[(solo?nb:na)+' ya lo tumba sin ayuda.'];
    if(fin.length&&j.prob<100){const q=j.fin;sub=q.prob===100?['Cae al final del turno.']:[(j.prob?'Si aguanta, al final del turno le quedan ':'Al final del turno le quedan ')+(q.iz||1)+(q.de!==(q.iz||1)?'–'+q.de:'')+' PS.',q.prob>j.prob?'También puede caer al final del turno.':''].filter(Boolean)}
    total=rango(r1.lo,r1.hi)+' + '+rango(r2.lo,r2.hi)+(j.uso?' · Cuenta: '+V_(K.obj(U.d.i)):'')
   }
   if(!j)t='Elige un ataque que haga daño para cada uno.';
   else if(!r1.h&&!r2.h)t='No le hacen daño.';
   else if(j.prob===100){t='KO entre los dos, seguro.';cl='s'}
   else if(j.prob){t='Entre los dos pueden tumbarlo: '+Duelo.porcentaje(j.prob).replace(/ %/,'\u00a0%')+'.';cl='m'}
   else t='Aguanta los dos golpes. Le quedan '+j.iz+(j.de!==j.iz?'–'+j.de:'')+' PS.';
   $('#frase2').textContent=t;$('#golpes2').innerHTML=sub.map(t=>`<span>${t}</span>`).join(' ');$('#respuesta2').className='box resu '+cl;
   $('#rango2').textContent=total;
   $('#barra2').style.cssText=barra(ps,max,j);
   pintaLado('a',f.A,null,pinta);pintaLado('b',f.A2,null,pinta);pintaLado('d',f.B,j&&{l:ps-j.de,h:ps-j.iz},pinta)
  }
  pinta();enlazaCab(c);enlazaCampo(c,f,re);enlazaLados(c,K,f,['a','b','d'],pinta,re);
  $$('[data-m2]',c).forEach(b=>b.onclick=()=>{const v=b.dataset.m2;U[v[0]==='a'?'mv':'mb']=+v[1];re();$(`[data-m2="${v}"]`).focus({preventScroll:true})})
 }

 // ---------- contra muchos ----------
 const guardados=K=>{const L=K.ls.g(K.clave('listaDano'),[]);return Array.isArray(L)?L.filter(x=>x&&K.P[x.s]&&Array.isArray(x.m)&&Array.isArray(x.p)):[]};
 const estado=K=>K.U.muchos??={con:K.ls.g('danoCon','uso'),orden:K.ls.g('danoOrden','uso'),mv:-1,sel:null,n:12};
 function ponRival(K,x,re){
  const L=guardados(K);if(L.length>=60)return K.toast('Tu lista ya tiene 60 rivales.');
  K.ls.s(K.clave('listaDano'),[...L,K.limpio(x)]);const C=estado(K);C.con='lista';C.sel=null;K.ls.s('danoCon','lista');re();K.toast(K.V_(K.esc(K.nomx(x)))+' añadido a tu lista')
 }
 function muchos(c,f,K,cab,enlazaCab,ataco){
  const {$,$$,U,D,P,M,ls,clave,teams,favCom5,V_,esc,fx,nomx,tag,mvI,mov,golpe,stat,forma,velo,deMon,deCal,opCal,limpio,completaSet,elige,editor,lado,ajustaPS,ladoDuelo,golpesDuelo,imO,obj,potDano,ajustePotencia,MULTI,campoDano,enlazaCampo,cabeceraPS,tarjetasPS,pintaLado,dano,pleg}=K;
  const C=estado(K),re=()=>{const y=scrollY;dano();scrollTo(0,y)},com=favCom5(),na=nomL(K,U.a,f.A);
  if(!['uso','lista'].includes(C.con)&&!teams.some(t=>t.id===C.con)&&!com.some(e=>e.id===C.con))C.con='uso';
  if(C.mv>=0&&(!U.a.m[C.mv]||D.moves[U.a.m[C.mv]].c==='-'))C.mv=-1;
  const rivales=C.con==='uso'?M.uso.map(u=>{const p=P[u[0]];return deMon(p.of||p.n,p.st)}):C.con==='lista'?guardados(K):(teams.find(t=>t.id===C.con)?.mons||com.find(e=>e.id===C.con).m).map(completaSet);
  const quien=ataco?f.A:f.R,crit=!!quien.cr,kSel=ataco&&C.mv>=0?U.a.m[C.mv]:null;
  const campo=campoDano(f,[['a',f.A,na],['r',f.R,K.tr('Rivales')]]);
  // Cada rival entra con toda la vida y con las subidas que se pongan para todos; lo demás del lado contrario vale para todos
  const SUBE=ataco?[2,4]:[1,3],boR=()=>[0,1,2,3,4,5].map(k=>SUBE.includes(k)?C.bo?.[k]||0:0),dR=()=>({...f.R,hp:100,actual:undefined,bo:boR(),mg:1});
  const pega=(y,k)=>ataco?golpe(U.a,y,k,{...f,A:f.A,B:dR()}):golpe(y,U.a,k,{...f,A:dR(),B:f.A});
  const cae=(y,k,n)=>{const q=dR(),yo=ladoDuelo(U.a,f.A),el=ladoDuelo(y,q);return ataco?golpesDuelo(yo,el,k,{...f,A:f.A,B:q},n):golpesDuelo(el,yo,k,{...f,A:q,B:f.A},n)};
  const op=(k,n)=>`<option value="${esc(k)}"${C.con===k?' selected':''} data-nt>${esc(n)}</option>`,eq=teams.filter(t=>t.mons.length);
  c.innerHTML=`${cab}
  <div class="muchosD${ataco?'':' recibeD'}"><div class="mioCol"><div class="arena2 cabeza2 una">${cabeceraPS('a',f.A,ataco?'Tu Pokémon ataca':'Tu Pokémon recibe')}</div>
  ${ataco?`<div class="mvs movD" role="group" aria-label="Movimiento"><button class="mejorD" data-mm="-1" aria-pressed="${C.mv<0}"><b>★ Mejor ataque</b><small>El que más daño hace a cada rival</small></button>${U.a.m.map((k,i)=>k&&D.moves[k].c!=='-'?`<button data-mm="${i}" aria-pressed="${C.mv===i}"><b data-nt>${mvI(k)}</b><output></output><small>${tag(D.moves[k].t)}</small></button>`:'').join('')}</div>${kSel?ajustePotencia(kSel,f.A):''}`:''}
  ${pleg('ladoD',ataco?'Sus puntos, naturaleza y vida':'Sus puntos, naturaleza y vida actual',`<div class="arena2 una">${tarjetasPS('a',f.A,'Tu Pokémon')}</div>`)}
  ${campoPleg(K,campo)}
  ${mios.html(K,[['a','Tu Pokémon'],['lista','A rivales']])}</div>
  <div class="listaCol"><div class="barraD"><label>Contra<select id="mu-con"><option value="uso"${C.con==='uso'?' selected':''}>Los más usados</option><option value="lista"${C.con==='lista'?' selected':''}>Mi lista de rivales</option>${eq.length?`<optgroup label="Mis equipos">${eq.map(t=>op(t.id,t.name)).join('')}</optgroup>`:''}${com.length?`<optgroup label="Favoritos de la comunidad">${com.map(e=>op(e.id,e.nombre)).join('')}</optgroup>`:''}</select></label>
  <label>Orden<select id="mu-or">${[['uso','Como en la lista'],['dano',ataco?'Más daño primero':'Más peligrosos primero'],['vel','Más rápidos primero']].map(([k,t])=>`<option value="${k}"${C.orden===k?' selected':''}>${t}</option>`).join('')}</select></label>
  <button id="mu-cr" aria-pressed="${crit}">Golpe crítico</button><button id="mu-mas">+ Añadir rival</button>
  <label>Buscar rival<input type="search" id="mu-q" autocomplete="off" value="${esc(C.q||'')}" placeholder="Nombre"></label>
  ${SUBE.map(k=>`<label><span><span data-nt>${K.KE[k]}</span> <span>de los rivales</span></span><select data-bor="${k}">${[2,1,0,-1,-2].map(n=>`<option value="${n}"${(C.bo?.[k]||0)===n?' selected':''}>${n>0?'+':n<0?'−':''}${Math.abs(n)}</option>`).join('')}</select></label>`).join('')}
  <button id="mu-co">Copiar cálculos</button></div>
  <div class="cuentaD" id="mu-cu" role="status"></div><div class="filasD" id="mu-li"></div>
  <small>${C.con==='uso'?'Los rivales llevan su set más visto. ':''}<span>Toca un rival para ver todos los ataques. Los golpes cuentan lo que salva o cura a quien recibe y el final del turno, como los Restos o el veneno.</span></small></div></div>`;
  let lista=[];
  function pinta(){
   ajustaPS(U.a,f.A);const maxA=stat(forma(U.a,f.A.mg),U.a,0),psA=f.A.actual,vA=velo(U.a,f,f.A);
   const L=rivales.map((y,i)=>{
    const ks=(ataco?U.a.m:y.m).filter(k=>k&&D.moves[k].c!=='-'),R=ks.map(k=>pega(y,k)),r=kSel?R[ks.indexOf(kSel)]:mejorDe(R),max=stat(forma(y),y,0),ps=ataco?max:psA;
    return {y,i,R,r,ps,max:ataco?max:maxA,k:r?.h?cae(y,r.k):null,v:velo(y,f,dR())}
   });
   $$('[data-mm]',c).forEach(b=>{const k=U.a.m[b.dataset.mm];if(!k)return;const ks=U.a.m.filter(k=>k&&D.moves[k].c!=='-'),n=L.filter(o=>o.R[ks.indexOf(k)]?.l>=o.ps&&cae(o.y,k,1)?.prob===100).length;b.querySelector('output').textContent='KO seguro: '+n});
   const cu=[0,0,0,0];for(const {k} of L)cu[!k?3:k.seguro===1?0:k.seguro===2?1:2]++;
   $('#mu-cu').innerHTML=L.length?[['1 golpe',cu[0],'s'],['2 golpes',cu[1],'m'],['3 o más',cu[2],''],['Sin daño',cu[3],'']].map(([t,n,cl])=>`<span class="${cl}"><b data-nt>${n}</b><small>${t}</small></span>`).join(''):'';
   if(C.orden==='dano')L.sort((a,b)=>(b.r?.hi||0)-(a.r?.hi||0));if(C.orden==='vel')L.sort((a,b)=>b.v-a.v);
   const z=K.nk(C.q||'').trim(),H=z?L.filter(o=>K.nk(nomx(o.y),P[o.y.s].n).includes(z)):L,ver=C.con==='uso'&&!z?L.slice(0,C.n):H;lista=H;
   $('#mu-li').innerHTML=ver.map(({y,i,R,r,ps,max,k,v})=>{
    const on=C.sel===i,qda=[k?k.iz:ps,k?k.de:ps].map(n=>100*n/max),salva=k?.uso?imO((ataco?y:U.a).i):'',vel=vA===v?['=','Misma velocidad']:vA>v?['▲','Vas antes']:['▼','Va antes'];
    return `<div class="filaD ${claseKO(k)}"><button data-mu="${i}" aria-expanded="${on}">${fx(y,42)}<span class="quienD"><b data-nt>${esc(nomx(y))}</b><small data-nt>${r?nomM(K,r.k):'—'}</small></span>
    <span class="cifraD"><b data-nt>${!r?'—':r.na?'?':ataco?rango(r.lo,r.hi):qda[1]?rango(...qda):'0 %'}</b><small>${ataco?'de su vida':'te queda'}</small></span><span class="chipD">${salva}${r?.na?'Depende del golpe':textoKO(k)}</span>
    <span class="velD ${vA>v?'b':vA<v?'m':''}"><i aria-hidden="true">${vel[0]}</i><span>${vel[1]}</span> <small data-nt>${vA}/${v}</small></span><span class="vida2Barra" style="${barra(ps,max,k)}" aria-hidden="true"></span></button>
    ${on?`<div class="detD">${R.length?R.map(q=>q?`<p><span data-nt>${nomM(K,q.k)}</span><b data-nt>${q.na?'—':rango(q.lo,q.hi)}</b><small>${q.na?'Depende del golpe':textoKO(q.h?cae(y,q.k):null)}</small></p>`:'').join(''):'<p>No lleva ataques.</p>'}<div class="row"><button class="go" data-abre="${i}">Abrir en 1 contra 1</button>${C.con==='lista'?`<button data-edl="${i}">Editar set</button><button data-qul="${i}">Quitar</button>`:''}</div></div>`:''}</div>`
   }).join('')+(ver.length<H.length?`<button class="mas" id="mu-ver">Ver los ${L.length}</button>`:'')||(z?'<p>Ningún rival de la lista se llama así.</p>':'')||'<div class="box vacio"><p>Tu lista está vacía. Añade los rivales que más te encuentras.</p></div>';
   pintaLado('a',f.A,null,pinta);
   $$('[data-mu]',c).forEach(b=>b.onclick=()=>{const i=+b.dataset.mu;C.sel=C.sel===i?null:i;pinta();$(`[data-mu="${i}"]`).focus({preventScroll:true})});
   if($('#mu-ver'))$('#mu-ver').onclick=()=>{C.n=999;pinta()};
   $$('[data-abre]',c).forEach(b=>b.onclick=()=>{
    const y=limpio(rivales[b.dataset.abre]),yo=U.a,r=L.find(o=>o.i===+b.dataset.abre).r,{A,R:Rv}=f,riv={...Rv,hp:100,actual:undefined,bo:boR(),mg:1};
    if(ataco){U.d=y;f.B=riv;U.mv=r?yo.m.indexOf(r.k):null}else{U.a=y;U.d=yo;f.A=riv;f.B=A;U.mv=r?y.m.indexOf(r.k):null}
    f.R=lado();U.modoD='uno';U.consulta=false;U.det='';dano();scrollTo(0,0)
   });
   const cambia=fn=>{const Z=guardados(K);fn(Z);ls.s(clave('listaDano'),Z);re()};
   $$('[data-qul]',c).forEach(b=>b.onclick=()=>{C.sel=null;cambia(Z=>Z.splice(+b.dataset.qul,1))});
   $$('[data-edl]',c).forEach(b=>b.onclick=()=>editor(rivales[b.dataset.edl],y=>cambia(Z=>{Z[+b.dataset.edl]=limpio(y)}),0,1))
  }
  pinta();enlazaCab(c);enlazaCampo(c,f,re);enlazaLados(c,K,f,['a'],pinta,re);
  $$('[data-mm]',c).forEach(b=>b.onclick=()=>{C.mv=+b.dataset.mm;re();$(`[data-mm="${C.mv}"]`).focus({preventScroll:true})});
  $('#mu-con').onchange=e=>{C.con=e.target.value;C.sel=null;C.n=12;ls.s('danoCon',C.con);re();$('#mu-con').focus({preventScroll:true})};
  $('#mu-or').onchange=e=>{C.orden=e.target.value;ls.s('danoOrden',C.orden);pinta()};
  $('#mu-cr').onclick=()=>{quien.cr=quien.cr?0:1;re();$('#mu-cr').focus({preventScroll:true})};
  $('#mu-q').oninput=e=>{C.q=e.target.value;C.sel=null;pinta()};
  $$('[data-bor]',c).forEach(s=>s.onchange=()=>{(C.bo??=[0,0,0,0,0,0])[s.dataset.bor]=+s.value;pinta()});
  $('#mu-co').onclick=e=>K.alPorta(lista.filter(o=>o.r).map(({y,r,k})=>{const yo=nomx(U.a),el=nomx(y);return `${ataco?yo:el} · ${mov(r.k)} → ${ataco?el:yo}: ${r.na?K.tr('Depende del golpe'):rango(r.lo,r.hi)+' · '+K.tr(textoKO(k))}`}).join('\n'),e.currentTarget,'Cálculos copiados');
  $('#mu-mas').onclick=()=>elige('Elige Pokémon',opCal(),o=>ponRival(K,deCal(o),re))
 }
 const abre=(c,f,K,cab,enlazaCab)=>{const m=vale(K.U.modoD);return m==='dos'?dos(c,f,K,cab,enlazaCab):muchos(c,f,K,cab,enlazaCab,m==='ataco')};
 return {vale,selector,mios,textoKO,abre}
})();
globalThis.DanoModos=DanoModos;
