// Tabla de cruces: tu equipo contra los tipos o contra un grupo de rivales, con el mejor ataque de cada uno en los dos sentidos.
// Aquí solo se cuenta la eficacia de los tipos (×4, ×2, ½…). El daño exacto sale al tocar un cruce y lo da la calculadora de siempre.
const Cruces=(()=>{
 const PIEL={aerilate:'Flying',pixilate:'Fairy',refrigerate:'Ice',galvanize:'Electric',dragonize:'Dragon'},CLIMA={drought:'Fire',drizzle:'Water',sandstream:'Rock',snowwarning:'Ice'};
 // Con qué tipo sale de verdad un ataque, según la habilidad de quien lo usa
 const tipo=(k,v,h)=>k==='weatherball'?CLIMA[h]||v.t:h==='liquidvoice'&&/^(hypervoice|uproar|round|snarl|echoedvoice|boomburst|bugbuzz|overdrive|disarmingvoice|alluringvoice)$/.test(k)?'Water':v.t==='Normal'&&PIEL[h]||v.t;
 // Cuánto multiplica el ataque «k» de «a» contra un blanco {t: tipos, h: habilidad, i: objeto}. Los de daño fijo no pasan de ×1
 function multiplica(a,o,k,{D,POT,INM,ha,eff}){
  const v=D.moves[k];if(!v||v.c==='-')return null;
  const h=ha(a),t=tipo(k,v,h),T=/^(scrappy|mindseye)$/.test(h)&&/^(Normal|Fighting)$/.test(t)?o.t.filter(x=>x!=='Ghost'):o.t;
  if(INM[o.h]===t&&!/^(moldbreaker|teravolt|turboblaze)$/.test(h)||t==='Ground'&&o.i==='airballoon')return 0;
  const e=eff(t,T)*(k==='freezedry'&&T.includes('Water')?4:1)*(k==='flyingpress'?eff('Flying',T):1);
  return POT[k]?Math.min(1,e):e
 }
 const blanco=(d,K)=>({t:K.forma(d).t,h:K.ha(d),i:d.i});
 const mejor=(a,o,K)=>Math.max(-1,...a.m.map(k=>multiplica(a,o,k,K)??-1));   // -1: no tiene ataques
 const TXT={4:'4',2:'2',1:'',.5:'½',.25:'¼',0:'0'},pone=e=>TXT[e]??(e<0?'–':String(e));
 // «bien» es el sentido que te conviene: pegar fuerte o recibir poco
 const color=(e,ataco)=>e<0||e===1?'':(e>1)===ataco?e>=4||e===0?'bb':'b':e>=4?'mm':'m';

 const ICO={ataco:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.600 5.700L20.300 4 17.700 9.600 23 12l-5.300 2.400 2.600 5.600-5.700-2.700L12 23l-2.600-5.700L3.700 20l2.600-5.600L1 12l5.300-2.400L3.700 4l5.700 2.700z"/></svg>',recibo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8.500 3v7c0 5-3.500 8.500-8.500 10.500C7 20.500 3.500 17 3.500 12V5z"/></svg>'};

 function abre(z,K){
  const {U,D,P,M,TY,ls,clave,cur,teams,comunidad,nomx,fx,esc,V_,tag,imT,LEN,effx,deMon,completaSet,queFalta,golpe,koTxt,mov,seis,ir,limpio,selT}=K,$=s=>z.querySelector(s),re=()=>abre(z,K);
  const t=cur();
  if(!t?.mons.length){z.innerHTML='<div class="box vacio"><h2>Tabla de cruces</h2><p>Primero necesitas un equipo con algún Pokémon.</p><button class="go" id="cr-0">Crear equipo</button></div>';$('#cr-0').onclick=()=>ir('equipo');return}
  const C=U.cru??={v:ls.g('cruces','rivales'),n:6,sel:null},mios=t.mons.map(completaSet),dud=t.mons.filter(x=>queFalta(x).includes('movimientos'));
  if(!teams.some(x=>x.id===C.con)&&!comunidad.some(e=>e.id===C.con)&&C.con!=='elegidos')C.con='uso';
  const propios=()=>ls.g(clave('rivales'),[]).filter(s=>P[s]);
  const rivales=()=>C.con==='uso'?M.uso.slice(0,12).map(u=>{const p=P[u[0]];return deMon(p.of||p.n,p.st)}):C.con==='elegidos'?propios().map(s=>deMon(s)):(teams.find(x=>x.id===C.con)?.mons||comunidad.find(e=>e.id===C.con).m).map(completaSet);
  const v=C.v,T=Object.keys(TY),lista=L=>V_(esc(LEN(L))),filas=[],avisos=[];let R=[],pie='',cab='';
  const cabMon=(x,n)=>`<th scope="col"${n>1?` colspan="${n}"`:''} title="${esc(nomx(x))}" data-nt><span class="sr">${esc(nomx(x))}</span>${fx(x,30)}</th>`,cel=(e,ataco,x='')=>`<td class="${color(e,ataco)}"${x}>${pone(e)}</td>`,tot=(n,c)=>`<td class="tot ${c}">${n}</td>`;
  const cabTipo=y=>`<th scope="row"><span class="cruT" style="--c:${TY[y][1]}" title="${TY[y][0]}">${imT(y)}<span>${TY[y][0]}</span></span></th>`;
  if(v==='rivales'){
   R=rivales();const X=R.map(r=>mios.map(x=>[mejor(x,blanco(r,K),K),mejor(r,blanco(x,K),K)]));
   cab=`<tr><th class="cruE"><span title="Pegas tú">${ICO.ataco}</span><span title="Te pega">${ICO.recibo}</span></th>${mios.map(x=>cabMon(x,2)).join('')}<th scope="col" title="Cuántos de los tuyos le pegan ×2 o más">×2</th></tr>`;
   R.forEach((r,j)=>{const n=X[j].filter(c=>c[0]>=2).length;filas.push(`<tr${j>=C.n?' hidden':''}><th scope="row" title="${esc(nomx(r))}" data-nt><span class="sr">${esc(nomx(r))}</span>${fx(r,30)}</th>${X[j].map(([a,d],i)=>`<td colspan="2" class="par"><button data-cr="${i},${j}" aria-pressed="${C.sel===i+','+j}" aria-label="${esc(nomx(mios[i]))} · ${esc(nomx(r))}: ×${pone(a)||1} / ×${pone(d)||1}" data-nt><span class="${color(a,true)}">${pone(a)}</span><span class="${color(d,false)}">${pone(d)}</span></button></td>`).join('')}${tot(n,n?n>2?'b':'':'mm')}</tr>`)});
   if(R.length>C.n)filas.push(`<tr class="cruMas"><td colspan="${mios.length*2+2}"><button id="cr-mas">Ver ${R.length-C.n} más</button></td></tr>`);
   pie=`<tr><th scope="row">×2</th>${mios.map((x,i)=>{const a=X.filter(f=>f[i][0]>=2).length,d=X.filter(f=>f[i][1]>=2).length;return tot(a,a?'b':'m')+tot(d,d*2>=R.length?'mm':d?'m':'b')}).join('')}<td class="tot"></td></tr>`;
   const nada=R.filter((r,j)=>!X[j].some(c=>c[0]>=2)),duros=R.map((r,j)=>[r,X[j].filter(c=>c[1]>=2).length]).filter(o=>o[1]>=Math.max(2,mios.length/2)).sort((a,b)=>b[1]-a[1]).slice(0,3);
   if(nada.length)avisos.push(['mal',`Nadie de tu equipo pega supereficaz a ${lista(nada.map(nomx))}.`]);
   for(const [r,n] of duros)avisos.push(['ojo',`${V_(esc(nomx(r)))} pega supereficaz a ${n} de los tuyos.`]);
   if(R.length&&!avisos.length)avisos.push(['si','Tienes respuesta para todos y ninguno te hace daño a medio equipo.'])
  }else{
   const def=v==='defensa',X=T.map(y=>mios.map(x=>def?effx(y,x):mejor(x,{t:[y]},K)));
   cab=`<tr><th class="cruE">${def?ICO.recibo:ICO.ataco}</th>${mios.map(x=>cabMon(x,1)).join('')}<th scope="col" title="${def?'Cuántos son débiles':'Cuántos le pegan ×2 o más'}">×2</th>${def?'<th scope="col" title="Cuántos lo aguantan">½</th>':''}</tr>`;
   T.forEach((y,j)=>{const n=X[j].filter(e=>e>=2).length,r=X[j].filter(e=>e>=0&&e<1).length;filas.push(`<tr>${cabTipo(y)}${X[j].map(e=>cel(e,!def)).join('')}${def?tot(n,n>2&&n>r?'mm':n?'m':'b')+tot(r,r?'b':''):tot(n,n?n>2?'b':'':'mm')}</tr>`)});
   if(def){const p=T.map((y,j)=>[y,X[j].filter(e=>e>=2).length,X[j].filter(e=>e<1).length]).filter(o=>o[1]>1);const solos=p.filter(o=>!o[2]);
    for(const [y,n] of solos)avisos.push(['mal',`${V_(TY[y][0])}: ${n} débiles y nadie lo aguanta.`]);
    for(const [y,n,r] of p.filter(o=>o[2]&&o[1]>2&&o[1]>o[2]).slice(0,3))avisos.push(['ojo',`${V_(TY[y][0])}: ${n} débiles y ${r} que lo aguantan.`]);
    if(!avisos.length)avisos.push(['si','Ningún tipo le hace daño a medio equipo.'])
   }else{const nada=T.filter((y,j)=>!X[j].some(e=>e>=2));avisos.push(nada.length?['mal',`Nadie de tu equipo pega supereficaz a ${lista(nada.map(y=>TY[y][0]))}.`]:['si','Pegas supereficaz a todos los tipos.'])}
  }
  const op=(k,n)=>`<option value="${esc(k)}"${C.con===k?' selected':''} data-nt>${esc(n)}</option>`,otros=teams.filter(x=>x!==t&&x.mons.length);
  const TI={defensa:'Cuánto le hace cada tipo a cada uno.',ataque:'El mejor ataque de cada uno contra cada tipo.',rivales:'El mejor ataque de cada pareja, en los dos sentidos.'};
  z.innerHTML=`<div class="cabCru"><div><h2>Tabla de cruces</h2><p class="mut">${TI[v]}</p></div>${selT()}</div>
  <div class="seg" role="group" aria-label="Tabla">${[['defensa','Defensa'],['ataque','Ataque'],['rivales','Rivales']].map(([k,n])=>`<button data-cv="${k}" aria-pressed="${v===k}">${n}</button>`).join('')}</div>
  ${v==='rivales'?`<div class="conCru"><label>Contra<select id="cr-con"><option value="uso"${C.con==='uso'?' selected':''}>Los más usados</option><option value="elegidos"${C.con==='elegidos'?' selected':''}>Los rivales que yo elija</option>${otros.length?`<optgroup label="Mis equipos">${otros.map(x=>op(x.id,x.name)).join('')}</optgroup>`:''}${comunidad.length?`<optgroup label="Favoritos de la comunidad">${comunidad.map(e=>op(e.id,e.nombre)).join('')}</optgroup>`:''}</select></label>${C.con==='elegidos'?'<button id="cr-el">Elegir rivales</button>':''}</div>`:''}
  ${v==='rivales'&&!R.length?'<div class="box vacio"><p>Elige hasta seis rivales para ver cómo le va a tu equipo.</p></div>':`<table class="cruces ${v}"><thead>${cab}</thead><tbody>${filas.join('')}</tbody>${pie?`<tfoot>${pie}</tfoot>`:''}</table>`}
  <div id="cr-det" role="status"></div>
  <div class="avisosCru">${avisos.map(([c,x])=>`<p class="${c}"><i aria-hidden="true">${c==='si'?'✓':'!'}</i><span>${x}</span></p>`).join('')}</div>
  <small>${v==='rivales'?(C.con==='uso'||C.con==='elegidos'?'Los rivales llevan su set más visto. ':'')+'Toca un cruce para ver los ataques y el daño.':'Cuenta las formas mega y las habilidades que dan inmunidad.'}</small>
  ${dud.length&&v!=='defensa'?`<small>Sin movimientos en tu equipo, se usa su set más visto: ${lista(dud.map(nomx))}.</small>`:''}`;
  z.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>{C.v=b.dataset.cv;C.sel=null;ls.s('cruces',C.v);re();$(`[data-cv="${C.v}"]`).focus({preventScroll:true})});
  const st=z.querySelector('select#c-t');if(st)st.onchange=()=>{U.team=st.value;ls.s('team',U.team);C.sel=null;re()};
  const elegir=()=>{const bo=Array.from({length:6},(_,i)=>propios()[i]||null);seis(bo,()=>{ls.s(clave('rivales'),bo.filter(Boolean));C.sel=null;re()})};
  if($('#cr-con'))$('#cr-con').onchange=e=>{C.con=e.target.value;C.sel=null;C.n=6;re();if(C.con==='elegidos'&&!propios().length)elegir()};
  if($('#cr-el'))$('#cr-el').onclick=elegir;
  if($('#cr-mas'))$('#cr-mas').onclick=()=>{C.n=99;re()};
  // El detalle sí usa la calculadora: de los ataques con más eficacia, el que más daño hace
  const linea=(a,d)=>{const L=a.m.map(k=>({k,e:multiplica(a,blanco(d,K),k,K),r:golpe(a,d,k)})).filter(o=>o.e!=null).sort((x,y)=>y.e-x.e||(y.r?.hi||0)-(x.r?.hi||0)),o=L[0];
   return `<p>${fx(a,34)}<span><b data-nt>${esc(nomx(a))}</b> ${o?`<span data-nt>${esc(mov(o.k))} · ×${pone(o.e)||1}</span><small><span data-nt>${o.r?`${Math.floor(o.r.lo)}–${Math.ceil(o.r.hi)}% · `:''}</span><span>${koTxt(o.r)}</span></small>`:'<small>No lleva ataques.</small>'}</span></p>`};
  const detalle=()=>{const d=$('#cr-det');if(!C.sel){d.innerHTML='';return}const [i,j]=C.sel.split(',').map(Number),a=mios[i],b=R[j];if(!a||!b)return;
   d.innerHTML=`<div class="box detCru">${linea(a,b)}${linea(b,a)}<button id="cr-du">Comparar los dos</button></div>`;$('#cr-du').onclick=()=>{U.duelo5=[limpio(a),limpio(b)];ir('comparar')}};
  z.querySelectorAll('[data-cr]').forEach(b=>b.onclick=()=>{C.sel=C.sel===b.dataset.cr?null:b.dataset.cr;z.querySelectorAll('[data-cr]').forEach(q=>q.setAttribute('aria-pressed',q.dataset.cr===C.sel));detalle();$('#cr-det').scrollIntoView({block:'nearest'})});
  if(v==='rivales')detalle()
 }
 return {abre,multiplica,mejor}
})();
globalThis.Cruces=Cruces;
