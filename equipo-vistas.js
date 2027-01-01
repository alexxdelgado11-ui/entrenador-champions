// Las vistas de Mi equipo que no son la ficha: Análisis (qué falla) y Plan (cómo se juega), y la ventana que rellena lo que falta.
// Aquí no se calcula nada nuevo del juego: el daño es el de la calculadora, los tipos son los de cruces.js y la velocidad es la de siempre.
const EquipoVistas=(()=>{
 let K;   // lo que presta app.js en cada llamada
 const n_=x=>K.V_(K.esc(K.nomx(x))),tipo=y=>K.V_(K.TY[y][0]),lista=L=>K.V_(K.esc(K.LEN(L)));
 const usados=()=>K.M.uso.map(([n,u])=>{const p=K.P[n];return {p,u,y:K.deMon(p.of||p.n,p.st)}});

 // ---------- cara a cara ----------
 const memoria=new Map();
 const limpia=()=>{if(memoria.size>4000)memoria.clear()};
 // Probabilidad de tumbar de un golpe, con lo que salva al que recibe (Banda Aguante, Robustez…), igual que la calculadora
 const unGolpe=(a,d,k)=>{const A=K.lado(),B=K.lado();return K.golpesDuelo(K.ladoDuelo(a,A),K.ladoDuelo(d,B),k,{A,B},1)?.prob||0};
 // «frente»: le quita la mitad o más de la vida sin caer antes. «tumba»: el rival puede tumbarlo de un golpe
 function cara(x,y){
  const id=JSON.stringify([x.s,x.i,x.a,x.n,x.m,x.p,y.s,y.i,y.a,y.n,y.m,y.p]);
  if(memoria.has(id))return memoria.get(id);
  const a=K.mejorG(x,y),b=K.mejorG(y,x),pr=r=>r?K.D.moves[r.k].r||0:0,vx=K.velo(x,{},K.lado()),vy=K.velo(y,{},K.lado());
  const antes=pr(a)>pr(b)||pr(a)===pr(b)&&vx>vy,tumba=!!b&&b.hi>=100&&unGolpe(y,x,b.k)>0,r={a,b,antes,tumba,frente:!!a&&a.hi>=50&&(antes||!tumba)};
  memoria.set(id,r);return r
 }
 function amenazas(mons,lista=usados()){
  limpia();
  return lista.map(({p,u,y})=>{
   const L=mons.map(x=>({x,...cara(x,y)})),g=L.filter(o=>o.frente).sort((a,b)=>b.a.hi-a.a.hi),m=L.filter(o=>o.tumba);
   return {p,u,y,L,g,m,v:g.length-m.length*1.1}
  }).sort((a,b)=>a.v-b.v||b.u-a.u)
 }
 const filaAmenaza=(r,i)=>`<div class="amz"><div class="row">${K.ficha(r.p,40,!!r.p.of)}<b class="x" data-nt>${K.esc(r.p.e)}</b>${r.u==null?'':`<small>${Math.round(r.u)} % de los equipos</small>`}</div>
  ${r.g.length?`<p><span>Le haces frente con</span> <b data-nt>${r.g.slice(0,2).map(({x,a})=>`${K.esc(K.nomx(x))} (${K.esc(K.mov(a.k))} ${Math.floor(a.lo)}–${Math.floor(a.hi)} %)`).join(', ')}</b></p>`:'<p class="err">Nadie de tu equipo le hace frente.</p>'}
  ${r.m.length?`<p><span>Puede tumbar de un golpe a</span> <b data-nt>${K.esc(K.LEN(r.m.map(o=>K.nomx(o.x))))}</b></p>`:'<p>No tumba a nadie de un golpe.</p>'}
  <button data-cruce="${i}">Ver en la calculadora</button></div>`;
 // Abre en la calculadora el mismo cruce, sin clima ni cambios de antes
 function abreCruce(r){
  const o=r.g[0]||r.m[0]||r.L[0],mio=!!r.g[0]||!r.m[0],[a,d,g]=mio?[o.x,r.y,o.a]:[r.y,o.x,o.b];
  Object.assign(K.U,{a:K.limpio(a),d:K.limpio(d),f2:null,modoD:'uno',consulta:false,det:'',mv:g?a.m.indexOf(g.k):null});K.ir('dano')
 }
 const ataCruces=(z,R,antes)=>K.$$('[data-cruce]',z).forEach(b=>b.onclick=()=>{antes?.();abreCruce(R[b.dataset.cruce])});
 function todas(t,K_){
  K=K_;const d=K.$('#dlg'),{mons,sin}=completos(t),R=amenazas(mons);
  K.$('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Tu equipo contra los más usados</h3><button id="z-c">Cerrar</button></div></div><p class="mut">Primero, los que más problemas te dan.</p>${notaSets(sin)}<div class="listaAmz">${R.map(filaAmenaza).join('')}</div>`;
  K.$('#z-c').onclick=()=>d.close();ataCruces(K.$('#dl'),R,()=>d.close());if(!d.open)d.showModal();d.scrollTop=0
 }

 // ---------- velocidad ----------
 // Todos en orden de actuación. «sin» son los míos con datos supuestos
 function velocidades(mios,rivales,q,K_){
  if(K_)K=K_;
  const uno=(x,yo)=>({x,yo,v:K.velo(x,{},{...K.lado(),tw:yo?!!q.mio:!!q.rival})}),L=[...mios.map(x=>uno(x,true)),...rivales.map(x=>uno(x,false))].sort((a,b)=>(q.raro?a.v-b.v:b.v-a.v)||b.yo-a.yo);
  return L.map(o=>({...o,empate:L.some(z=>z!==o&&z.v===o.v&&z.yo!==o.yo)}))
 }

 // ---------- tipos ----------
 const defensa=mons=>Object.keys(K.TY).map(y=>({y,mal:mons.filter(x=>K.effx(y,x)>1),bien:mons.filter(x=>K.effx(y,x)<1)}));
 const ataque=mons=>Object.keys(K.TY).map(y=>({y,L:mons.map(x=>({x,e:Cruces.mejor(x,{t:[y]},K)})).filter(o=>o.e>=0)})).map(({y,L})=>({y,bien:L.filter(o=>o.e>=2).map(o=>o.x),mal:L.filter(o=>o.e<1).map(o=>o.x)}));

 // ---------- comparar dos grupos: qué se gana y qué se pierde ----------
 const APOYO=[['Sorpresa',x=>x.m.includes('fakeout')],['Intimidación',x=>x.a==='intimidate'||K.ha(x)==='intimidate'],['Señuelo',x=>x.m.some(k=>k==='followme'||k==='ragepowder')]];
 const VELOZ=[['Viento Afín',x=>x.m.includes('tailwind')],['Espacio Raro',x=>x.m.includes('trickroom')],['Algo que frena al rival',x=>x.m.some(k=>K.CTRL.frena.includes(k))]];
 function compara(A,B,rivales=true){
  const mejora=[],empeora=[],da=defensa(A),db=defensa(B),aa=ataque(A),ab=ataque(B);
  da.forEach((a,i)=>{
   const b=db[i],n=a.mal.length,m=b.mal.length,t=tipo(a.y);
   if(m<n&&n>1)mejora.push(`Débiles a ${t}: de ${n} a ${m}.`);else if(m>n&&m>1)empeora.push(`Débiles a ${t}: de ${n} a ${m}.`);
   else if(m>1&&!a.bien.length&&b.bien.length)mejora.push(`Ya hay quien aguante ${t}.`);else if(m>1&&a.bien.length&&!b.bien.length)empeora.push(`Nadie aguanta ${t}.`)
  });
  for(const [n,f] of [...VELOZ,...APOYO]){const a=A.some(f),b=B.some(f);if(!a&&b)mejora.push(`Ganas: ${K.V_(K.tr(n))}.`);if(a&&!b)empeora.push(`Pierdes: ${K.V_(K.tr(n))}.`)}
  const pega=(X,Y)=>X.filter((x,i)=>x.bien.length&&!Y[i].bien.length).map(x=>K.TY[x.y][0]),mas=pega(ab,aa),menos=pega(aa,ab);
  if(mas.length)mejora.push(`Ahora pegas fuerte a ${lista(mas)}.`);if(menos.length)empeora.push(`Ya no pegas fuerte a ${lista(menos)}.`);
  if(rivales){
   const R=usados().slice(0,12),sin=X=>R.filter(({y})=>!X.some(x=>cara(x,y).frente)).map(r=>r.p),a=sin(A),b=sin(B),g=a.filter(p=>!b.includes(p)),q=b.filter(p=>!a.includes(p));
   if(g.length)mejora.push(`Ahora haces frente a ${lista(g.map(p=>p.e))}.`);if(q.length)empeora.push(`Ya no haces frente a ${lista(q.map(p=>p.e))}.`)
  }
  return {mejora,empeora}
 }
 const cambiosH=({mejora,empeora})=>`<div class="dosCol"><div><h4>Mejora</h4>${mejora.length?`<ul class="avi">${mejora.map(x=>`<li class="b"><b aria-hidden="true">+</b><span>${x}</span></li>`).join('')}</ul>`:'<p>Nada importante.</p>'}</div><div><h4>Empeora</h4>${empeora.length?`<ul class="avi">${empeora.map(x=>`<li class="m"><b aria-hidden="true">−</b><span>${x}</span></li>`).join('')}</ul>`:'<p>Nada importante.</p>'}</div></div>`;

 // ---------- compañeros y cambios ----------
 const nota=mons=>{let v=0;for(const {mal,bien} of defensa(mons)){v-=Math.max(0,mal.length-bien.length)**2;if(mal.length>1&&!bien.length)v-=2}
  if(VELOZ.some(([,f])=>mons.some(f)))v+=6;v+=2*APOYO.filter(([,f])=>mons.some(f)).length;if(mons.some(x=>K.mega(x.s,x.i)))v+=3;return v};
 // Con quién de los que quedan va más veces en los equipos del catálogo
 function juntos(s,resto){const E=K.M.equipos.filter(e=>!e.repe&&e.m.some(x=>x.s===s));return resto.map(x=>({x,n:E.filter(e=>e.m.some(z=>z.s===x.s)).length})).sort((a,b)=>b.n-a.n)[0]||{n:0}}
 function motivo(x,resto){
  const flojo=defensa(resto).filter(v=>v.mal.length>1).sort((a,b)=>(b.mal.length-b.bien.length)-(a.mal.length-a.bien.length)).map(v=>v.y),L=[],R=flojo.filter(y=>K.effx(y,x)<1).slice(0,2);
  if(R.length)L.push(`Aguanta ${lista(R.map(y=>K.TY[y][0]))}`);
  const v=!VELOZ.some(([,f])=>resto.some(f))&&x.m.find(k=>Object.values(K.CTRL).flat().includes(k)),a=APOYO.find(([,f])=>f(x)&&!resto.some(f));
  if(v)L.push(`Pone ${K.V_(K.esc(K.mov(v)))}`);if(a)L.push(`Trae ${K.V_(K.tr(a[0]))}`);
  return L
 }
 function sugerencias(t,caja){
  const permitidos=caja?K.lista4('caja'):null,liga=K.U.vuelta?.liga,mons=t.mons,vale=(o,resto)=>K.cabeModo(liga,resto.map(x=>x.s),o.x.s);
  if(mons.length<6)return K.candidatos4(mons,permitidos).filter(o=>vale(o,mons)).slice(0,4).map(o=>({x:o.x,i:mons.length}));
  const base=nota(mons),L=mons.flatMap((_,i)=>{const resto=mons.filter((_,j)=>j!==i);
   return K.candidatos4(resto,permitidos).filter(o=>vale(o,resto)&&!mons.some(x=>x.s===o.x.s)).slice(0,14).map(o=>({x:o.x,i,d:nota([...resto,o.x])-base+Math.log2(1+juntos(o.x.s,resto).n)/2}))}).sort((a,b)=>b.d-a.d),r=[];
  for(const o of L)if(o.d>1&&r.length<8&&!r.some(q=>q.x.s===o.x.s)&&r.filter(q=>q.i===o.i).length<3)r.push(o);
  // De los que mejor pintan, solo quedan los que mejoran más de lo que empeoran
  const A=mons.map(K.completaSet);
  return r.map(o=>{const c=compara(A,A.map((x,j)=>j===o.i?K.completaSet(o.x):x));return {...o,s:c.mejora.length-c.empeora.length}}).filter(o=>o.s>0).sort((a,b)=>b.s-a.s||b.d-a.d).slice(0,4)
 }
 // Antes de tocar el equipo se enseña qué mejora y qué empeora
 function pruebaCambio(t,s,i){
  const d=K.$('#dlg'),nuevo=i>=t.mons.length;
  const pinta=()=>{
   const resto=t.mons.filter((_,j)=>j!==i),x=K.candidatos4(resto,K.U.anE.caja?K.lista4('caja').filter(z=>z===s):[s])[0]?.x;if(!x)return d.close();
   const B=nuevo?[...t.mons,x]:t.mons.map((z,j)=>j===i?x:z);
   K.$('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">${nuevo?`Añadir a ${n_(x)}`:`Poner a ${n_(x)}`}</h3><button id="z-c">Cerrar</button></div></div>
   ${nuevo?'':`<label>En lugar de<select id="ca-i">${t.mons.map((z,j)=>`<option value="${j}"${j===i?' selected':''} data-nt>${K.esc(K.nomx(z))}</option>`).join('')}</select></label>`}
   ${cambiosH(compara(completos({mons:t.mons}).mons,completos({mons:B}).mons))}${K.setL(x)}<button class="go" id="ca-g">${nuevo?'Añadir al equipo':'Hacer el cambio'}</button>`;
   K.$('#z-c').onclick=()=>d.close();if(!nuevo)K.$('#ca-i').onchange=e=>{i=+e.target.value;pinta();K.$('#ca-i').focus()};
   K.$('#ca-g').onclick=()=>{K.toma(t);t.mons=B;K.U.reciente4=x.s;K.elegida(t,i);K.guardaT(t);d.close();K.equipo();K.toast(nuevo?'Pokémon añadido':'Cambio hecho','Deshacer',()=>K.deshace(t))}
  };
  pinta();if(!d.open)d.showModal();d.scrollTop=0
 }

 // ---------- lo que hay que arreglar ----------
 // «g» es la gravedad. Desde 40 se enseña arriba; tres como mucho
 function arreglos(t,mons,R){
  const a=K.avisos(t),A=t.mons,L=[],ed=i=>['Ir a su ficha',()=>{if(i>=0)K.elegida(t,i);K.ir('equipo')}],comp=['Ver compañeros',()=>K.$('#an-comp').scrollIntoView({block:'start'})];
  a.mal.forEach((x,j)=>L.push([100-j,x,...ed(a.quien[j])]));
  const faltan=A.filter(x=>K.faltasDe(x).length);
  if(faltan.length)L.push([90,`Sin terminar: ${lista(faltan.map(K.nomx))}.`,'Rellenar lo que falta',()=>K.rellena(t)]);
  if(A.length<6)L.push([80,A.length===5?'Te falta un Pokémon para tener los seis.':`Te faltan ${6-A.length} Pokémon para tener los seis.`,...comp]);
  defensa(mons).map(v=>({...v,d:v.mal.length,r:v.bien.length})).filter(v=>v.d>=3&&v.r<=1||v.d===2&&!v.r&&A.length>3).sort((p,q)=>q.d-q.r-p.d+p.r).slice(0,2)
   .forEach(v=>L.push([50+6*(v.d-v.r),v.r?`${v.d} débiles a ${tipo(v.y)} y solo uno lo aguanta.`:`${v.d} débiles a ${tipo(v.y)} y nadie lo aguanta.`,...comp]));
  if(A.length>3&&!VELOZ.some(([,f])=>mons.some(f)))L.push([60,'No puedes controlar la velocidad. Busca Viento Afín, Espacio Raro o algo que frene al rival.',...comp]);
  const r=A.length>3&&R.filter(r=>!r.g.length&&r.m.length>1).sort((p,q)=>q.u*q.m.length-p.u*p.m.length)[0];
  if(r)L.push([48+2*r.m.length,`Nadie le hace frente a ${K.V_(K.esc(r.p.e))} y puede tumbar a ${r.m.length}.`,'Ver en la calculadora',()=>abreCruce(r)]);
  return {L:L.sort((p,q)=>q[0]-p[0]).slice(0,3),a}
 }

 const completos=t=>{const L=t.mons.map(K.completaSet);return {mons:L,sin:L.filter(x=>x.du)}};
 const notaSets=sin=>sin.length?`<p class="mut">${`≈ A ${lista(sin.map(K.nomx))} le faltan datos: se usa su set más visto.`}</p>`:'';
 const estado=t=>{const E=K.U.anE??={lee:'def',vel:{}};if(E.id!==t.id){E.id=t.id;E.ty=null;E.caja=!!t.soloCaja}return E};

 // ---------- vista Análisis ----------
 function analisis(z,t,K_){
  K=K_;const E=estado(t);
  if(!t.mons.length){z.innerHTML='<div class="box vacio"><p>Añade algún Pokémon para ver el análisis.</p></div>';return}
  const hueco=(id,h)=>`<div class="box" id="${id}"><h3>${h}</h3><p class="mut">Calculando…</p></div>`;
  const titulo=({es:'Foto del rival',en:'Opponent photo',fr:'Photo adverse',it:'Foto avversario',de:'Gegnerfoto',pt:'Foto do rival',ja:'相手の写真',ko:'상대 사진',zh:'對手照片'})[document.documentElement.lang.slice(0,2)]||'Foto del rival';
  z.innerHTML='<details class="box" id="an-foto"><summary data-nt style="cursor:pointer;padding:8px 0">'+titulo+'</summary><div id="an-selector"></div></details>'+hueco('an-arr','Lo que hay que arreglar')+hueco('an-amz','Amenazas')+hueco('an-vel','Quién va primero')+hueco('an-tip','Tipos')+hueco('an-comp',t.mons.length<6?'Compañeros':'Cambios');
  const $=s=>K.$(s,z),{mons,sin}=completos(t);let R,seleccion=[],iniciado=false;
  const panel=$('#an-foto');
  function comparaFoto(){
   if(!panel.isConnected)return;
   seleccion=panel.open?(K.U.rival?.riv||[]).map(({s})=>({p:K.P[s],y:K.deMon(s)})):[];
   if(R){pintaAmz();pintaVel()}
  }
  panel.ontoggle=()=>{
   if(panel.open&&!iniciado){iniciado=true;K.abreRival($('#an-selector'),t,comparaFoto)}
   else comparaFoto()
  };
  // Primero se ve la página y luego se calcula, por partes, para no dejarla parada
  const pasos=[
   ()=>{R=amenazas(mons);pintaArr();pintaAmz()},pintaVel,pintaTip,pintaComp];
  const sigue=()=>setTimeout(()=>{if(!z.isConnected||!$('#an-arr'))return;pasos.shift()();if(pasos.length)sigue()},0);
  requestAnimationFrame(sigue);

  function pintaArr(){
   const {L,a}=arreglos(t,mons,R),otros=[...a.falta.map(x=>['falta','·',x]),...a.bien.map(x=>['b','✓',x])];
   $('#an-arr').innerHTML=`<h3>Lo que hay que arreglar</h3>${L.length?`<ol class="arreglos">${L.map(([g,x,b],i)=>`<li class="${g>=70?'mal':'ojo'}"><span>${x}</span><button data-arr="${i}">${b}</button></li>`).join('')}</ol>`:'<p class="si">No hay nada grave que arreglar.</p>'}
   ${otros.length?`<details><summary>Más avisos</summary><ul class="avi">${otros.map(([c,s,x])=>`<li class="${c}"><b aria-hidden="true">${s}</b><span>${x}</span></li>`).join('')}</ul></details>`:''}`;
   K.$$('[data-arr]',z).forEach(b=>b.onclick=()=>L[b.dataset.arr][3]())
  }
  function pintaAmz(){
   const c=$('#an-amz');
   if(seleccion.length){
    const filas=amenazas(mons,seleccion);
    c.innerHTML=`<h3>Amenazas</h3><small data-nt>${titulo} · ${filas.length}/6</small>${notaSets(sin)}<div class="listaAmz">${filas.map(filaAmenaza).join('')}</div>`;
    ataCruces(c,filas);return
   }
   c.innerHTML=`<h3>Amenazas</h3><small>De los más usados, los cinco que peor le van a tu equipo. Hacer frente es quitarle la mitad de la vida o más sin caer antes.</small>${notaSets(sin)}<div class="listaAmz">${R.slice(0,5).map(filaAmenaza).join('')}</div><button id="an-todas">Ver todos</button>`;
   ataCruces(c,R);$('#an-todas').onclick=()=>todas(t,K)
  }
  function pintaVel(){
   const q=E.vel,rivales=(seleccion.length?seleccion:usados().slice(0,12)).map(r=>r.y),L=velocidades(mons,rivales,q),ctl=VELOZ.map(([n,f])=>[n,mons.filter(f)]).filter(c=>c[1].length);
   const pts=x=>[K.NT[x.n]?.[0],x.p[5]+' '+K.KE[5],x.i==='choicescarf'&&K.obj(x.i)].filter(Boolean).join(' · ');
   $('#an-vel').innerHTML=`<h3>Quién va primero</h3><div class="row">${[['mio','Viento Afín mío'],['rival','Viento Afín rival'],['raro','Espacio Raro']].map(([k,n])=>`<button class="tg" data-vel="${k}" aria-pressed="${!!q[k]}">${n}</button>`).join('')}</div>
   <ol class="velEq">${L.map(({x,yo,v,empate})=>`<li class="${yo?'yo':''}">${K.fx(x,32)}<span class="x"><b data-nt>${K.esc(K.nomx(x))}</b><small data-nt>${!yo||x.du?'≈ ':''}${K.esc(pts(x))}</small></span>${empate?'<em>Empate</em>':''}<strong data-nt>${v}</strong></li>`).join('')}</ol>
   <p>${ctl.length?ctl.map(([n,L])=>`<span>${K.V_(K.tr(n))}: ${lista(L.map(K.nomx))}.</span>`).join(' '):'No llevas nada para controlar la velocidad.'}</p>
   <small>Los tuyos salen resaltados. ≈ es un reparto supuesto: el set más visto de cada rival. No cuenta la prioridad de los ataques ni el clima.</small>`;
   K.$$('[data-vel]',z).forEach(b=>b.onclick=()=>{q[b.dataset.vel]=!q[b.dataset.vel];pintaVel();$(`[data-vel="${b.dataset.vel}"]`).focus({preventScroll:true})})
  }
  function pintaTip(){
   const def=E.lee==='def',T=def?defensa(mons):ataque(t.mons),v=T.find(v=>v.y===E.ty),nadie=t.mons.filter(x=>!x.m.some(k=>k&&K.D.moves[k].c!=='-')),
    cl=v=>def?v.mal.length>v.bien.length?v.mal.length>2||!v.bien.length&&v.mal.length>1?'mm':'m':v.bien.length>v.mal.length?'b':'':v.bien.length?v.bien.length>2?'b':'':'mm',quien=L=>L.length?lista(L.map(K.nomx)):K.V_(K.tr('Nadie'));
   $('#an-tip').innerHTML=`<h3>Tipos</h3><div class="seg" role="group" aria-label="Tipos">${[['def','Me pegan'],['ata','Pego yo']].map(([k,n])=>`<button data-lee="${k}" aria-pressed="${E.lee===k}">${n}</button>`).join('')}</div>
   <small>${def?'Rojo, cuántos son débiles. Verde, cuántos lo aguantan.':'Verde, cuántos le pegan ×2 o más con los ataques que llevas.'} <span>Toca un tipo para ver quiénes son.</span></small>
   <div class="tiposEq2">${T.map(v=>`<button data-tip="${v.y}" class="${cl(v)}" aria-pressed="${v.y===E.ty}">${K.imT(v.y)}<span>${K.TY[v.y][0]}</span><span class="nums" data-nt>${def?`<i class="r">${v.mal.length}</i>`:''}<i class="v">${v.bien.length}</i></span></button>`).join('')}</div>
   <div role="status">${v?`<p class="quienTip">${K.tag(v.y)} ${def?`<span>Débiles: ${quien(v.mal)}.</span> <span>Lo aguantan: ${quien(v.bien)}.</span>`:`<span>Le pegan fuerte: ${quien(v.bien)}.</span> <span>Le hacen poco: ${quien(v.mal)}.</span>`}</p>`:''}</div>
   ${!def&&nadie.length?`<p class="mut">Sin ataques todavía: ${lista(nadie.map(K.nomx))}.</p>`:''}<a class="bt" href="#cruces">Tabla de cruces</a>`;
   K.$$('[data-lee]',z).forEach(b=>b.onclick=()=>{E.lee=b.dataset.lee;pintaTip();$(`[data-lee="${E.lee}"]`).focus({preventScroll:true})});
   K.$$('[data-tip]',z).forEach(b=>b.onclick=()=>{E.ty=E.ty===b.dataset.tip?null:b.dataset.tip;pintaTip();$(`[data-tip="${b.dataset.tip}"]`).focus({preventScroll:true})})
  }
  function pintaComp(){
   const L=sugerencias(t,E.caja),seis=t.mons.length>5,rec=t.mons.some(x=>x.s===K.U.reciente4)&&K.U.reciente4;
   $('#an-comp').innerHTML=`<h3>${seis?'Cambios':'Compañeros'}</h3><button class="tg" id="an-caja" aria-pressed="${E.caja}">Solo de mi caja</button>
   ${L.length?`<div class="listaAmz">${L.map(({x,i},j)=>{const resto=t.mons.filter((_,k)=>k!==i),mo=motivo(x,resto),q=juntos(x.s,resto);return `<div class="amz"><div class="row">${K.fx(x,40)}<b class="x" data-nt>${K.esc(K.nomx(x))}</b>${seis?`<small>En lugar de ${n_(t.mons[i])}</small>`:''}</div><p>${mo.map(m=>`<span>${m}.</span>`).join(' ')||'<span>Encaja con los que ya llevas.</span>'} ${q.n?`<span>Va con ${n_(q.x)} en ${q.n} equipos del catálogo.</span>`:'<span>No va con ninguno de los tuyos en el catálogo.</span>'}</p><button data-comp="${j}">${seis?'Ver el cambio':'Ver si encaja'}</button></div>`}).join('')}</div>`:`<p>${E.caja?'Marca más Pokémon en Mi caja para ver alternativas.':'No veo un cambio claro que mejore el equipo.'}</p>`}
   ${rec?`<div class="resumen4">${K.explica4(rec)}${K.equiposTop4(rec)}</div>`:''}`;
   $('#an-caja').onclick=()=>{E.caja=!E.caja;pintaComp();$('#an-caja').focus({preventScroll:true})};
   K.$$('[data-comp]',z).forEach(b=>b.onclick=()=>{const o=L[b.dataset.comp];pruebaCambio(t,o.x.s,o.i)})
  }
 }

 // ---------- rellenar lo que falta: enseña qué va a poner antes de tocar nada ----------
 function propone(t,caja,K_){
  if(K_)K=K_;
  const antes=t.mons.map(K.limpio),faltas=t.mons.map(K.faltasDe),lleno=K.propuestaEquipo({m:antes,faltas});
  const pasos=antes.flatMap((x,i)=>{const y=lleno[i];return faltas[i].length&&JSON.stringify(x)!==JSON.stringify(y)?[{i,x,y,f:faltas[i]}]:[]});
  const liga=K.U.vuelta?.liga,todos=lleno.slice();
  while(todos.length<6){const o=K.candidatos4(todos,caja).find(o=>K.cabeModo(liga,todos.map(x=>x.s),o.x.s));if(!o)break;todos.push(o.x)}
  const F=todos.map((x,i)=>i<lleno.length?[]:K.faltasDe(x)),fin=K.propuestaEquipo({m:todos,faltas:F});
  for(let i=lleno.length;i<fin.length;i++)pasos.push({i,y:fin[i],nuevo:true});
  return pasos
 }
 function rellena(t,K_){
  K=K_;const d=K.$('#dlg'),L=propone(t,t.soloCaja?K.lista4('caja'):null);
  if(!L.length)return K.toast(t.soloCaja?'Marca más Pokémon distintos en Mi caja.':'No hay sugerencias para lo que falta.');
  const pts=x=>K.KE.map((k,j)=>x.p[j]?x.p[j]+' '+k:'').filter(Boolean).join(' · '),pone=({x,y,f})=>[f.includes('objeto')&&y.i&&K.obj(y.i),f.includes('habilidad')&&K.hab(y.a),f.includes('naturaleza')&&K.NT[y.n][0],f.includes('movimientos')&&y.m.filter(k=>k&&!x.m.includes(k)).map(K.mov).join(', '),f.includes('puntos')&&pts(y)].filter(Boolean).join(' · ');
  K.$('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Rellenar lo que falta</h3><button id="z-c">Cerrar</button></div></div><p>Esto es lo que voy a poner. Quita lo que no quieras.</p>
  <div class="rellena">${L.map((p,j)=>`<label><input type="checkbox" data-re="${j}" checked>${K.fx(p.y,40)}<span><b data-nt>${K.esc(K.nomx(p.y))}</b> ${p.nuevo?'<em>Nuevo</em>':''}<small data-nt>≈ ${K.esc(p.nuevo?[K.obj(p.y.i),...p.y.m.filter(Boolean).map(K.mov)].join(' · '):pone(p))}</small></span></label>`).join('')}</div>
  <small>Son sugerencias: lo más usado en los equipos publicados. Tus datos no cambian.</small><button class="go" id="re-g">Ponerlo en mi equipo</button><button id="re-c">Guardarlo en una copia</button>`;
  const boxes=K.$$('[data-re]',K.$('#dl')),pinta=()=>{const n=boxes.some(b=>b.checked);K.$('#re-g').disabled=K.$('#re-c').disabled=!n};boxes.forEach(b=>b.onchange=pinta);
  const hecho=()=>{const M=t.mons.slice();L.forEach((p,j)=>{if(boxes[j].checked)p.nuevo?M.push(p.y):M[p.i]=p.y});return M};
  K.$('#z-c').onclick=()=>d.close();
  K.$('#re-g').onclick=()=>{const M=hecho();K.toma(t);t.mons=M;K.guardaT(t);d.close();K.equipo();K.toast('Equipo rellenado','Deshacer',()=>K.deshace(t))};
  K.$('#re-c').onclick=()=>{const M=hecho();d.close();K.nuevoEq(K.nombreCopia(t.name),M);K.toast('Copia guardada')};
  if(!d.open)d.showModal();d.scrollTop=0
 }

 // ---------- vista Plan: salidas, notas y resultados. Se guarda en el equipo como «plan», que es opcional ----------
 // Las salidas apuntan al Pokémon y no a su sitio: así aguantan que se cambie el orden
 function plan(z,t,K_){
  K=K_;const {$$,esc}=K,$=s=>K.$(s,z),P_=()=>t.plan??={salidas:[],notas:''},S=t.plan?.salidas||[],guarda=()=>{if(t.plan&&!t.plan.salidas.length&&!t.plan.notas)delete t.plan;K.guardaT(t)};
  z.innerHTML=`<div class="box" id="pl-sal"><h3>Mis salidas</h3><small>Toca los cuatro que sacas: los dos primeros van delante y los otros dos, detrás.</small>
  ${S.map((s,i)=>`<div class="salida" data-sal="${i}"><div class="row"><input class="x" data-sn="${i}" maxlength="40" value="${esc(s.n)}" placeholder="Contra lluvia" aria-label="Nombre de la salida"><button data-sb="${i}">Borrar</button></div>
   <div class="canicasS">${t.mons.map(x=>{const j=s.x.indexOf(x.s);return `<button data-sx="${i}" data-s="${esc(x.s)}" aria-pressed="${j>=0}" class="${j<0?'':j<2?'del':'det'}" aria-label="${K.V_(esc(K.nomx(x)))}${j<0?'':j<2?': delante':': detrás'}">${K.fx(x,44)}${j<0?'':`<i data-nt>${j+1}</i>`}</button>`}).join('')}</div>
   <p>${[['Delante',s.x.slice(0,2)],['Detrás',s.x.slice(2)]].map(([n,L])=>`<span><b>${n}</b>: ${L.length?K.V_(esc(K.LEN(L.map(q=>{const x=t.mons.find(x=>x.s===q);return x?K.nomx(x):K.nom(q)})))):'—'}</span>`).join(' ')}</p>
   ${s.x.some(q=>!t.mons.some(x=>x.s===q))?`<p class="err">Ya no llevas a ${lista(s.x.filter(q=>!t.mons.some(x=>x.s===q)).map(K.nom))}. <button data-sq="${i}">Quitar</button></p>`:''}
   <input data-st="${i}" maxlength="200" value="${esc(s.nota)}" placeholder="Nota corta: qué haces el primer turno" aria-label="Nota de la salida"></div>`).join('')}
  <button class="go" id="pl-mas"${t.mons.length?'':' disabled'}>Añadir una salida</button></div>
  <div class="box"><h3>Notas del equipo</h3><textarea id="pl-not" maxlength="2000" aria-label="Notas del equipo" placeholder="Lo que quieras recordar de este equipo">${esc(t.plan?.notas||'')}</textarea></div>
  <div class="box" id="pl-res"><h3>Cómo me va</h3><p class="mut">Buscando tus partidas…</p></div><small>El plan se guarda con el equipo, en este navegador.</small>`;
  const re=()=>{const y=scrollY;plan(z,t,K);scrollTo(0,y)};
  $('#pl-mas').onclick=()=>{const p=P_();if(p.salidas.length>=12)return K.toast('Puedes guardar hasta 12 salidas.');p.salidas.push({n:'',x:[],nota:''});guarda();re();$(`[data-sn="${p.salidas.length-1}"]`).focus()};
  $$('[data-sn]',z).forEach(b=>b.oninput=()=>{S[b.dataset.sn].n=b.value;guarda()});
  $$('[data-st]',z).forEach(b=>b.oninput=()=>{S[b.dataset.st].nota=b.value;guarda()});
  $('#pl-not').oninput=e=>{P_().notas=e.target.value;guarda()};
  $$('[data-sb]',z).forEach(b=>b.onclick=()=>{const i=+b.dataset.sb,s=S[i];S.splice(i,1);guarda();re();K.toast('Salida borrada','Deshacer',()=>{P_().salidas.splice(i,0,s);guarda();if(z.isConnected)re()})});
  $$('[data-sq]',z).forEach(b=>b.onclick=()=>{const s=S[b.dataset.sq];s.x=s.x.filter(q=>t.mons.some(x=>x.s===q));guarda();re()});
  $$('[data-sx]',z).forEach(b=>b.onclick=()=>{const s=S[b.dataset.sx],q=b.dataset.s,j=s.x.indexOf(q);if(j>=0)s.x.splice(j,1);else if(s.x.length>3)return K.toast('Ya llevas cuatro. Toca uno para quitarlo.');else s.x.push(q);guarda();re();$(`[data-sx="${b.dataset.sx}"][data-s="${CSS.escape(q)}"]`).focus({preventScroll:true})});
  resultados($('#pl-res'),t)
 }
 // Las partidas de este equipo y con qué dos se empieza mejor
 function resumen(L){
  const g=L.filter(r=>r.res==='G').length,m=new Map;
  for(const r of L)if(r.le?.length===2){const k=r.le.join('|'),o=m.get(k)||{x:r.le,n:0,g:0};o.n++;if(r.res==='G')o.g++;m.set(k,o)}
  return {n:L.length,g,p:L.length?100*g/L.length:0,leads:[...m.values()].sort((a,b)=>b.g/b.n-a.g/a.n||b.n-a.n)}
 }
 async function resultados(c,t){
  let L;try{L=(await K.Almacen.resumenes({})).filter(r=>r.equipo===t.id&&/^[GPE]$/.test(r.res)).sort((a,b)=>b.ts-a.ts)}catch(e){console.error(e);if(c.isConnected)c.innerHTML='<h3>Cómo me va</h3><p>No se han podido leer tus partidas.</p>';return}
  if(!c.isConnected)return;
  const {n,g,p,leads}=resumen(L),nom=s=>K.nom(s),ver=L.slice(0,20);
  c.innerHTML=`<h3>Cómo me va</h3>${n?`<p class="cifrasE"><span><b data-nt>${n}</b> <span>${n===1?'combate':'combates'}</span></span> <span><b data-nt>${p.toLocaleString(K.loc(),{maximumFractionDigits:1})} %</b> <span>de victorias</span></span></p>${n<4?'<p>Aún hay pocos datos. Con cuatro combates o más te dirá algo.</p>':''}
  ${leads.length?`<h4>Mejores salidas</h4><ul class="leadsE">${leads.slice(0,3).map(o=>`<li>${o.x.filter(s=>K.P[s]).map(s=>K.ficha(K.P[s],34)).join('')}<span class="x" data-nt>${K.esc(o.x.map(nom).join(' + '))}</span><b>${o.g} de ${o.n}</b></li>`).join('')}</ul>`:''}
  <details><summary>Ver las partidas</summary><div class="partE">${ver.map(r=>`<button data-pa="${K.esc(r.id)}"><b class="res ${r.res}">${({G:'Ganada',P:'Perdida',E:'Empate'})[r.res]}</b> <span data-nt>${K.fecha(r.ts)}</span><span class="rivE">${(r.riv||[]).filter(s=>K.P[s]).slice(0,6).map(s=>K.ficha(K.P[s],28)).join('')}</span></button>`).join('')}</div></details><a class="bt" href="#partidas">Todas mis partidas</a>`:'<p>Todavía no hay combates guardados con este equipo.</p><a class="bt" href="#partidas">Guardar un combate</a>'}`;
  K.$$('[data-pa]',c).forEach(b=>b.onclick=()=>K.abre8(b.dataset.pa))
 }

 return {analisis,plan,resumen,todas,rellena,propone,velocidades,amenazas:(m,K_)=>{K=K_;return amenazas(m)},defensa:(m,K_)=>{K=K_;return defensa(m)},ataque:(m,K_)=>{K=K_;return ataque(m)},sugerencias:(t,c,K_)=>{K=K_;return sugerencias(t,c)},compara:(A,B,K_,r)=>{K=K_;return compara(A,B,r)},cambiosH}
})();
globalThis.EquipoVistas=EquipoVistas;
