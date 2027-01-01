// Vista «Rival» de Mi equipo: con los seis del rival dice a quién sacar, quién va delante, a quién temer y quién actúa antes.
// El daño y la velocidad son los de la calculadora. Los rivales llevan su set más visto: es una ayuda, no una certeza.
const Rival=(()=>{
 let K;
 const sesiones=new WeakMap();
 const textos={
 es:['De frente, cerca y sin reflejos. Encuadra los iconos visibles.','Foto del rival','Foto de mi equipo','Reconocidos','Faltan','Toca + para completar.','Crear equipo con sets sugeridos','Usar esta lista en lugar de la anterior','No se pudo abrir la foto. Prueba con JPG o PNG.','No se pudieron cargar los iconos. Revisa la conexión.','Leyendo la foto…','No distingo los iconos. Acércate y prueba otra vez.',"Marcar la columna","Toca el centro del primer Pokémon de los seis.","Ahora toca el centro del sexto Pokémon."],
 en:['Get close, face the screen and avoid glare. Frame the visible icons.','Opponent photo','My team photo','Recognized','Missing','Tap + to fill in.','Create team with suggested sets','Replace previous list','Cannot open photo. Try JPG or PNG.','Cannot load icons. Check your connection.','Reading photo…','Icons unclear. Move closer and try again.',"Mark the column","Tap the center of the first of six Pokémon.","Now tap the center of the sixth Pokémon."],
 fr:['Cadre les icônes de près, bien en face et sans reflets.','Photo adverse','Photo de mon équipe','Reconnus','Manquants','Touche + pour compléter.','Créer avec les sets proposés','Remplacer la liste précédente','Photo illisible. Essaie JPG ou PNG.','Icônes indisponibles. Vérifie ta connexion.','Lecture en cours…','Icônes floues. Rapproche-toi et réessaie.',"Repérer la colonne","Touche le centre du premier des six Pokémon.","Touche le centre du sixième Pokémon."],
 it:['Inquadra le icone da vicino, di fronte e senza riflessi.','Foto avversario','Foto della mia squadra','Riconosciuti','Mancanti','Tocca + per completare.','Crea squadra con set suggeriti','Sostituisci elenco precedente','Foto illeggibile. Prova JPG o PNG.','Icone non disponibili. Verifica la connessione.','Lettura foto…','Icone poco chiare. Avvicinati e riprova.',"Segna la colonna","Tocca il centro del primo dei sei Pokémon.","Ora tocca il centro del sesto Pokémon."],
 de:['Fotografiere die Symbole frontal aus der Nähe und ohne Spiegelungen.','Gegnerfoto','Mein Teamfoto','Erkannt','Fehlend','Zum Ergänzen + antippen.','Team mit vorgeschlagenen Sets erstellen','Bisherige Liste ersetzen','Foto nicht lesbar. Versuche JPG oder PNG.','Symbole fehlen. Prüfe die Verbindung.','Foto wird gelesen…','Symbole unklar. Geh näher heran und versuche es erneut.',"Spalte markieren","Tippe auf die Mitte des ersten der sechs Pokémon.","Tippe jetzt auf die Mitte des sechsten Pokémon."],
 pt:['Enquadre os ícones de perto, de frente e sem reflexos.','Foto do rival','Foto do meu time','Reconhecidos','Faltam','Toque em + para completar.','Criar time com sets sugeridos','Substituir lista anterior','Não foi possível abrir a foto. Use JPG ou PNG.','Erro ao carregar ícones. Confira a conexão.','Lendo foto…','Ícones pouco claros. Aproxime-se e tente de novo.',"Marcar coluna","Toque no centro do primeiro dos seis Pokémon.","Agora toque no centro do sexto Pokémon."],
 ja:['反射を避け、正面から近づいてアイコンを枠に入れてください。','相手の写真','自分のチームの写真','認識済み','残り','＋で追加できます。','おすすめの構成でチームを作成','前のリストを置き換える','写真を開けません。JPGかPNGをお試しください。','アイコンを読み込めません。接続を確認してください。','写真を解析中…','アイコンが不鮮明です。近づいて再試行してください。',"列を指定","6匹のうち1匹目の中央をタップしてください。","次に6匹目の中央をタップしてください。"],
 ko:['빛 반사를 피해 정면에서 가까이 아이콘을 담아 주세요.','상대 사진','내 팀 사진','인식됨','남은 수','+를 눌러 추가하세요.','추천 세트로 팀 만들기','이전 목록 바꾸기','사진을 열 수 없습니다. JPG 또는 PNG를 사용하세요.','아이콘을 불러올 수 없습니다. 연결을 확인하세요.','사진 읽는 중…','아이콘이 흐립니다. 가까이서 다시 찍어 주세요.',"열 지정","여섯 마리 중 첫 번째 포켓몬의 중앙을 누르세요.","여섯 번째 포켓몬의 중앙을 누르세요."],
 zh:['請靠近螢幕正面，避開反光，將圖示放入框內。','對手照片','我的隊伍照片','已辨識','尚缺','點選 + 補齊。','使用建議配置建立隊伍','取代先前的清單','無法開啟照片，請試用 JPG 或 PNG。','無法載入圖示，請檢查網路。','正在讀取照片…','圖示不清楚，請靠近再試。',"標記整列","請點選六隻中第一隻寶可夢的中心。","現在請點選第六隻寶可夢的中心。"]
 };

 const PLANES={eq:'Equilibrado',se:'Seguro',ag:'Agresivo'},QUE={eq:'Que cada rival tenga respuesta.',se:'Que nadie del rival se quede sin respuesta y que los tuyos aguanten.',ag:'Pegar antes y tumbar rápido.'};
 const VER=[[1.25,'Muy bien','bb'],[.35,'Bien','b'],[-.35,'Igualado',''],[-1.25,'Mal','m'],[-9,'Muy mal','mm']],veredicto=v=>VER.find(o=>v>=o[0]||o[0]===-.35&&v>-.35);
 // Lo que no se puede contar como ataque de todos los turnos
 const PUNTUAL=/^(fakeout|firstimpression|explosion|selfdestruct|mistyexplosion|focuspunch|lastresort|dreameater|finalgambit|memento)$/;
 // Ataques que también dan al compañero
 const TODOS=/^(earthquake|surf|discharge|sludgewave|lavaplume|bulldoze|petalblizzard|paraboliccharge|boomburst|explosion|selfdestruct|mistyexplosion|brutalswing|sparklingaria|synchronoise|mindblown|searingshot)$/;
 const memo=new Map(),clave=x=>[x.s,x.i,x.a,x.n,x.m,x.p].join('~');
 const golpes=(a,d,sg)=>{const L=a.m.map(k=>k&&K.golpe(a,d,k,{sg})).filter(r=>r&&r.hi),b=L.filter(r=>!PUNTUAL.test(r.k));return (b.length?b:L).sort((x,y)=>y.lo+y.hi-x.lo-x.hi)};
 // Golpes que hacen falta de media. Banda Aguante, Robustez y compañía cuentan en el primero
 function veces(a,d,r,sg){
  if(!r)return 6;
  if(r.hi>=100){const A=K.lado(),B=K.lado(),p=K.golpesDuelo(K.ladoDuelo(a,A),K.ladoDuelo(d,B),r.k,{A,B,sg},1)?.prob||0;return p>=50?1:2}
  return Math.min(6,Math.max(2,Math.ceil(200/(r.lo+r.hi))))
 }
 const RAPIDO=[0,1,.85,.6,.35,.2,0];
 // De -2 a 2: quién gana si se pegan los dos hasta el final, con cuánta vida queda y cuánto tarda
 function valora(da,recibe,orden){
  const gana=(n,m,antes)=>{const t=antes?n-1:n;return t<m?(.5+1.5*(1-t/m))*RAPIDO[n]:null},uno=antes=>da>5&&recibe>5?0:gana(da,recibe,antes)??-(gana(recibe,da,!antes)??0);
  return orden?uno(orden>0):(uno(true)+uno(false))/2
 }
 function cruce(x,y,sg){
  const id=clave(x)+'|'+clave(y)+'|'+sg;if(memo.has(id))return memo.get(id);
  const a=golpes(x,y,sg)[0]||null,b=golpes(y,x,sg)[0]||null,pr=r=>r?K.D.moves[r.k].r||0:0,vx=K.velo(x,{},K.lado()),vy=K.velo(y,{},K.lado());
  const orden=Math.sign(pr(a)-pr(b))||Math.sign(vx-vy),da=veces(x,y,a,sg),recibe=veces(y,x,b,sg),r={a,b,vx,vy,prioridad:pr(a)!==pr(b),orden,da,recibe,v:valora(da,recibe,orden)};
  if(memo.size>3000)memo.clear();memo.set(id,r);return r
 }
 const tabla=(A,B,sg)=>A.map(x=>B.map(y=>cruce(x,y,sg)));
 const esMega=x=>!!K.mega(x.s,x.i),lleva=(x,...m)=>m.some(k=>x.m.includes(k));
 // Lo que un Pokémon aporta sin pegar. «giros»: cruces en los que los tuyos pasan a actuar antes
 function apoyos(x,X,quienes){
  const L=[],giros=f=>quienes.reduce((n,i)=>n+X[i].filter(c=>!c.prioridad&&c.orden<=0&&f(c)).length,0),T=K.V_;
  if(lleva(x,'tailwind')){const n=giros(c=>c.vx*2>c.vy);if(n)L.push([Math.min(1.2,n*.1),`${T(K.esc(K.mov('tailwind')))}: en ${n} cruces pasas a ir antes.`])}
  if(lleva(x,'trickroom')){const n=giros(c=>c.vx<c.vy);if(n)L.push([Math.min(1.2,n*.1),`${T(K.esc(K.mov('trickroom')))}: en ${n} cruces pasas a ir antes.`])}
  if(lleva(x,'fakeout'))L.push([.6,`${T(K.esc(K.mov('fakeout')))} frena a un rival en el primer turno.`]);
  if(x.a==='intimidate'||K.ha(x)==='intimidate')L.push([.5,`${T(K.esc(K.hab('intimidate')))} baja el Ataque de los rivales.`]);
  const d=x.m.find(k=>/^(followme|ragepowder)$/.test(k));if(d)L.push([.5,`${T(K.esc(K.mov(d)))} protege al compañero.`]);
  const p=x.m.find(k=>/^(auroraveil|reflect|lightscreen)$/.test(k));if(p)L.push([.4,`${T(K.esc(K.mov(p)))} reduce el daño que recibes.`]);
  return L
 }
 const combina=(L,n)=>n?L.flatMap((x,i)=>combina(L.slice(i+1),n-1).map(r=>[x,...r])):[[]];
 // Daño que se lleva el compañero con el ataque que más usaría el otro
 function fuego(A,i,j,X){
  const n={};for(const c of X[i])if(c.a&&TODOS.test(c.a.k))n[c.a.k]=(n[c.a.k]||0)+1;
  const [k,u]=Object.entries(n).sort((a,b)=>b[1]-a[1])[0]||[];if(!k)return null;
  const r=K.golpe(A[i],A[j],k,{});return r&&r.hi>=10?{i,j,k,u,pc:(r.lo+r.hi)/2}:null
 }
 // Qué va a sacar él (prediccion.js): el mismo cruce visto desde su lado, lo que llevan en torneos y a quién sacaron los rivales en mis partidas
 let USO=null,HIST=[],pedido=null;
 const carga=()=>pedido??=Promise.all([fetch('torneos-jugados/uso.json').then(r=>r.ok?r.json():null).catch(()=>null),K.Almacen?.resumenes?.({}).catch(()=>[])??[]]).then(([u,L])=>{USO=u;HIST=(L||[]).filter(r=>r.riv?.length>3).map(r=>({id:r.id,ts:r.ts,res:r.res||'',eq:r.equipo||'',seis:r.riv,vino:r.sr||[],sets:[]}))});
 function predice(X,B,individual){
  if(typeof Prediccion==='undefined'||B.length!==6)return null;const s=B.map(y=>y.s),u=j=>USO?.p?.[s[j]];
  return Prediccion.cuales(B.map((_,j)=>X.map(l=>-.6*l[j].v)),s,{piedra:B.map(y=>!!K.mega(y.s,y.i)),piden:Prediccion.parejas(s,j=>u(j)?.a?.filter(a=>a[1]>=30).map(a=>a[0])||[B[j].a],j=>B[j].m),T:individual?{}:Prediccion.tasas(HIST),k:individual?3:4,previas:individual?[]:Prediccion.antes(HIST,s).filter(p=>p.igual===6&&p.vino.length>2).slice(0,3).map(p=>p.vino)})
 }
 // pesos: probabilidad de que saque a cada uno. Los que casi nunca vienen cuentan menos
 function elige(A,B,{plan='eq',individual=false,pesos=null}={}){
  const W=pesos||B.map(()=>1),sW=W.reduce((a,b)=>a+b,0),X=tabla(A,B,individual),n=Math.min(individual?3:4,A.length),del=Math.min(individual?1:2,n),todos=A.map((_,i)=>i),AP=A.map(x=>apoyos(x,X,todos));
  const media=L=>L.reduce((a,b)=>a+b,0)/(L.length||1);
  // Lo que vale un grupo contra los rivales: la mejor respuesta a cada uno y, menos, la segunda
  const grupo=g=>{let v=0,peor=9;for(let j=0;j<B.length;j++){const o=g.map(i=>X[i][j].v).sort((a,b)=>b-a);v+=W[j]*(o[0]+.35*(o[1]??o[0]));peor=Math.min(peor,o[0])}
   v/=sW;v+=.25*media(g.flatMap(i=>X[i].map(c=>c.v)));
   if(plan==='se')v+=.6*peor+.5*media(g.flatMap(i=>X[i].map(c=>Math.min(5,c.recibe)/5)));
   if(plan==='ag')v+=.7*media(g.flatMap(i=>X[i].map(c=>(c.orden>0?.5:0)+(c.da===1?1:c.da===2?.4:0))));
   return v};
  const extra=g=>(individual?.12:.3)*g.reduce((s,i)=>s+AP[i].reduce((a,o)=>a+o[0],0),0);
  let mejor=null;
  for(const g of combina(todos,n)){const v=grupo(g)+extra(g)-2*Math.max(0,g.filter(i=>esMega(A[i])).length-1);if(!mejor||v>mejor.v+1e-9)mejor={v,g}}
  let salen=null;
  for(const d of combina(mejor.g,del)){
   const f=d.length>1?[fuego(A,d[0],d[1],X),fuego(A,d[1],d[0],X)].filter(Boolean):[],v=grupo(d)+2*extra(d)-f.reduce((a,o)=>a+Math.min(.8,o.pc/100),0);
   if(!salen||v>salen.v+1e-9)salen={v,d,f}}
  const orden=[...salen.d,...mejor.g.filter(i=>!salen.d.includes(i))],megaDentro=orden.some(i=>esMega(A[i]));
  const fuera=todos.filter(i=>!orden.includes(i)).map(i=>{const mal=B.map((_,j)=>j).filter(j=>X[i][j].v<=-.35);return {i,por:esMega(A[i])&&megaDentro?'mega':mal.length*2>B.length?'pierde':'cubierto',mal}});
  const duros=B.map((_,j)=>{const i=orden.slice().sort((a,b)=>X[b][j].v-X[a][j].v)[0];return {j,i,v:X[i][j].v}}).sort((a,b)=>a.v-b.v);
  return {X,orden,del,fuera,duros,fuego:salen.f,apoyos:orden.map(i=>apoyos(A[i],X,orden))}
 }

 // ---------- lista de rivales: nombres sueltos, pegados o de un enlace ----------
 function lee(texto){const si=[],no=[];for(const q of String(texto).split(/[,;\n\/]+/).map(x=>x.replace(/@.*$/,'').replace(/\(.*?\)/g,'').trim()).filter(Boolean)){const s=K.busca(q);s?si.push(s):no.push(q.slice(0,30))}return {si,no}}
 const enlace=riv=>riv.map(r=>r.i?r.s+'~'+r.i:r.s).map(encodeURIComponent).join(',');
 const deEnlace=(t,P,D)=>{const vis=new Set;return String(t).split(',').map(x=>{try{return decodeURIComponent(x)}catch{return ''}}).map(x=>{const [s,i]=x.split('~');return Object.hasOwn(P,s)&&!P[s].of?{s,...(i&&Object.hasOwn(D.items,i)?{i}:{})}:null}).filter(r=>r&&!vis.has(r.s)&&vis.add(r.s)).slice(0,6)};

 // ---------- pantalla ----------
 function abre(z,t,K_,alCambiar){
  K=K_;const {U,esc,V_,fx,nomx,LEN,$$,toast}=K,$=s=>K.$(s,z),key=K.clave('rival');
  const E=U.rival??=(()=>{const g=K.ls.g(key,null)||{};return {riv:(Array.isArray(g.riv)?g.riv:[]).filter(r=>r&&Object.hasOwn(K.P,r.s)).slice(0,6),plan:PLANES[g.plan]?g.plan:'eq',ind:!!g.ind,vel:{},sel:null,duda:[]}})();
  // Al cambiar algo, el enlace con el que se entró deja de valer: si no, al recargar volverían los de antes
  const guarda=()=>{if(/^#rival\?/.test(location.hash))history.replaceState(history.state,'',location.pathname+location.search+'#rival');K.ls.s(key,{riv:E.riv,plan:E.plan,ind:E.ind})},lista=L=>V_(esc(LEN(L)));
  if(!t.mons.length){z.innerHTML='<div class="box vacio"><p>Añade algún Pokémon para saber a quién sacar.</p></div>';return}
  z.innerHTML='<div class="box" id="ri-riv"></div><div id="ri-res" class="zonaE"></div>';
  // En Análisis se reutiliza el selector y la vista de destino calcula los cruces.
  const actualiza=()=>alCambiar?alCambiar(E.riv.map(r=>r.s)):calcula();
  const re=()=>{E.sel=null;guarda();pintaRiv();actualiza()};
  const mete=L=>{let n=0,lleno=0;for(const s of L){if(E.riv.some(r=>K.mismo(r.s,s)))continue;if(E.riv.length>5){lleno++;continue}E.riv.push({s});n++}return {n,lleno}};

  // El navegador puede reconstruir esta vista al volver de la cámara.
  // El archivo queda solo en memoria y nunca se serializa con el equipo.
  if(!sesiones.has(E))sesiones.set(E,{});
  const sesion=sesiones.get(E);
  sesion.actualiza=()=>{if(z.isConnected)re();else guarda()};
  function pintaRiv(){
   const T=textos[document.documentElement.lang.slice(0,2)]||textos.es;
   const usados=K.M.uso.map(u=>K.P[u[0]].of||u[0]).filter((s,i,L)=>L.indexOf(s)===i&&!E.riv.some(r=>K.mismo(r.s,s))).slice(0,8),lleno=E.riv.length>5;
   $('#ri-riv').innerHTML=`<div class="row"><h3 class="x">El equipo rival</h3><span class="cuentaEq">${E.riv.length}/6</span></div>
   <div class="riHuecos">${Array.from({length:6},(_,i)=>{const r=E.riv[i];return r?`<button data-ri="${i}" class="${E.duda.includes(r.s)?'duda':''}" aria-label="${V_(esc(K.nom(r.s)))}: cambiar o quitar">${K.ficha(K.P[r.s],50)}<span data-nt>${esc(K.nom(r.s))}</span></button>`:`<button data-ri="${i}" class="libre" aria-label="Elegir rival ${i+1}"><span class="vac">+</span></button>`}).join('')}</div>
   ${E.duda.some(s=>E.riv.some(r=>r.s===s))?'<p class="mut">Los del borde a rayas no se ven claros en la captura. Tócalos si no son esos.</p>':''}
   ${lleno?'':`<form id="ri-f"><input id="ri-q" type="search" list="ri-l" placeholder="Escribe un nombre o pega la lista" aria-label="Añadir rivales" autocomplete="off" enterkeyhint="done"><button>Añadir</button></form><datalist id="ri-l">${K.opMon().map(o=>`<option value="${esc(K.P[o.v].e)}">`).join('')}</datalist>
   <div class="riUsados" role="group" aria-label="Los más usados">${usados.map(s=>`<button data-ru="${esc(s)}" aria-label="Añadir a ${V_(esc(K.nom(s)))}" title="${esc(K.nom(s))}">${K.ficha(K.P[s],36)}</button>`).join('')}</div>`}
   <div class="row mut" data-nt><svg aria-hidden="true" width="54" height="38" viewBox="0 0 54 38" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="50" height="32" rx="5"/><path stroke="#92bbff" d="M9 10h10M9 16h10M9 22h10M9 28h10"/><path stroke="#ff8995" d="M35 10h10M35 16h10M35 22h10M35 28h10"/><rect x="30" y="6" width="19" height="25" rx="3" stroke-dasharray="4 2" stroke="#ff8995"/></svg><span class="x">${T[0]}</span></div>
   <div class="row"><button data-nt id="ri-cap">${T[1]}</button><button data-nt id="ri-mia">${T[2]}</button><input type="file" id="ri-foto" accept="image/*" hidden>${E.riv.length?'<button id="ri-en">Copiar enlace</button><button id="ri-no">Vaciar</button>':''}</div><p id="ri-av" class="mut" role="status"></p><div id="ri-revision" data-nt></div>`;
   $$('[data-ri]',z).forEach(b=>b.onclick=()=>{const bo=Array.from({length:6},(_,i)=>E.riv[i]?.s||null);K.seis(bo,()=>{E.riv=bo.filter(Boolean).map(s=>E.riv.find(r=>r.s===s)||{s});E.duda=[];re()},Math.min(+b.dataset.ri,E.riv.length))});
   $$('[data-ru]',z).forEach(b=>b.onclick=()=>{mete([b.dataset.ru]);re()});
   const av=x=>{$('#ri-av').innerHTML=x};
   if($('#ri-f'))$('#ri-f').onsubmit=e=>{e.preventDefault();const q=lee($('#ri-q').value),r=mete(q.si);if(!q.si.length&&!q.no.length)return;re();
    av([q.no.length?`No encuentro: ${lista(q.no)}.`:'',r.lleno?'Ya hay seis rivales.':'',q.si.length&&!r.n&&!r.lleno?'Ya estaba en la lista.':''].filter(Boolean).map(x=>`<span>${x}</span>`).join(' '));$('#ri-q')?.focus({preventScroll:true})};
   if(!lleno)$('#ri-q').onpaste=e=>{const x=e.clipboardData?.getData('text')||'';if(/[\n,;]/.test(x)){e.preventDefault();$('#ri-q').value=x.replace(/\n/g,', ');$('#ri-f').requestSubmit()}};
   if($('#ri-no'))$('#ri-no').onclick=()=>{const antes=E.riv;E.foto=null;sesion.ultima=null;E.riv=[];E.duda=[];re();toast('Rivales quitados','Deshacer',()=>{E.riv=antes;if(z.isConnected)re();else guarda()})};
   if($('#ri-en'))$('#ri-en').onclick=()=>K.alPorta(K.base+'#rival?con='+enlace(E.riv),$('#ri-en'),'Enlace copiado');
   const foto=$('#ri-foto'),aviso=$('#ri-av');
   function resultado(){
    const r=E.foto;if(!r)return;
    const L=r.propio?r.lista:E.riv.map(o=>o.s);
    const nueva=r.ok.some(s=>!L.some(x=>K.mismo(x,s)));
    const faltan=6-(nueva?r.ok:L).length;
    aviso.dataset.nt='';
    aviso.textContent=[T[r.propio?2:1],r.error,T[3]+' '+r.ok.length+'/6',r.ok.map(s=>K.nom(s)).join(', '),T[4]+' '+faltan,faltan&&!nueva?T[5]:''].filter(Boolean).join(' · ');
    const panel=$('#ri-revision');
    panel.innerHTML='';
    if(r.propio)panel.innerHTML='<div class="riHuecos">'+Array.from({length:6},(_,i)=>'<button data-propio="'+i+'">'+(L[i]?K.ficha(K.P[L[i]],42)+'<span>'+esc(K.nom(L[i]))+'</span>':'+')+'</button>').join('')+'</div>';
    function accion(txt,fn){
     const b=document.createElement('button');b.textContent=txt;b.onclick=fn;panel.append(b)
    }
    if(sesion.ultima&&sesion.ultima.mia===r.propio)accion(T[12],ajustar);
    function elegir(i){
     const dlg=document.createElement('dialog');
     dlg.dataset.nt='';dlg.setAttribute('aria-label','Pokémon');
     dlg.style.cssText='width:min(94vw,480px);max-width:94vw;max-height:80dvh;overflow:auto';
     dlg.innerHTML='<div class="row"><input type="search" placeholder="Pokémon" style="min-width:0;width:70%"><button>×</button></div><div class="row"></div>';
     document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.querySelector('button').onclick=()=>dlg.close();
     const q=dlg.querySelector('input'),lista=dlg.lastElementChild;
     const opciones=K.opMon().filter(o=>!L.some(s=>K.mismo(s,o.v)));
     q.oninput=()=>{
      lista.replaceChildren();
      for(const {v} of opciones){
       if(!(K.nom(v)+' '+v).toLowerCase().includes(q.value.toLowerCase().trim()))continue;
       const b=document.createElement('button');b.textContent=K.nom(v);
       b.onclick=()=>{dlg.close();if(r.propio)r.lista.splice(i,1,v);else mete([v]);re()};lista.append(b)
      }
     };
     q.oninput();dlg.showModal()
    }
    if(r.propio){
     $$('[data-propio]',panel).forEach(b=>b.onclick=()=>elegir(+b.dataset.propio));
     accion('× '+T[2],()=>{E.miosFoto=[];E.foto=null;re()});
     if(L.length)accion(T[6],()=>{E.foto=null;E.miosFoto=[];K.nuevoEq(T[2],L.map(s=>K.deMon(s)))})
    }else{
     $$('[data-ri].libre',z).forEach(b=>b.onclick=()=>elegir(L.length));
     if(r.ok.some(s=>!L.some(x=>K.mismo(x,s))))accion(T[7],()=>{E.riv=[];mete(r.ok);E.duda=[];re()})
    }
   }
   resultado();
   if(E.lee){aviso.textContent=T[10];$('#ri-cap').disabled=$('#ri-mia').disabled=true}
   function ajustar(){
    const {f,mia}=sesion.ultima,dlg=document.createElement('dialog');
    dlg.dataset.nt='';
    dlg.style.cssText='max-width:96vw;width:820px;max-height:96dvh;padding:10px;overflow:auto';
    dlg.innerHTML='<div class="row"><strong class="x" role="status"></strong><button>×</button></div><div style="position:relative;width:fit-content;margin:auto"><img style="display:block;max-width:100%;max-height:62dvh;cursor:crosshair;touch-action:manipulation" draggable="false"></div>';
    const img=dlg.querySelector('img'),url=URL.createObjectURL(f),puntos=[];
    const ayuda=dlg.querySelector('strong');
    ayuda.textContent=T[13];img.alt=T[12];img.src=url;
    dlg.querySelector('button').onclick=()=>dlg.close();
    dlg.onclose=()=>{URL.revokeObjectURL(url);dlg.remove()};
    img.onclick=e=>{
     const box=img.getBoundingClientRect();
     const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
     if(!puntos.length){
      puntos.push({x,y});ayuda.textContent=T[14];
      const marca=document.createElement('span');
      marca.style.cssText='pointer-events:none;position:absolute;width:18px;height:18px;border:3px solid #bcff37;box-shadow:0 0 0 2px #19142c;border-radius:50%;transform:translate(-50%,-50%);left:'+x*100+'%;top:'+y*100+'%';
      img.parentElement.append(marca);return
     }
     if(y<=puntos[0].y)return;
     puntos.push({x,y});dlg.close();procesa(f,mia,puntos)
    };
    document.body.append(dlg);dlg.showModal()
   }
   let propio=false;
   $('#ri-cap').onclick=()=>{propio=false;foto.click()};
   $('#ri-mia').onclick=()=>{propio=true;foto.click()};
   foto.onchange=async()=>{
    const f=foto.files[0];if(!f||E.lee)return;
    foto.value='';procesa(f,propio)
   };
   async function procesa(f,mia,puntos){
    if(E.lee)return;
    E.lee=1;
    $('#ri-cap').disabled=$('#ri-mia').disabled=true;
    aviso.dataset.nt='';aviso.textContent=T[10];
    let ok=[],error='';
    try{
     const L=await RivalCaptura.lee(f,{D:K.D,IMG:K.IMG,propio:mia,puntos},p=>aviso.textContent=T[10]+' '+p+'%');
     ok=L.map(o=>o.s).filter(s=>s&&K.P[s]);
     if(!ok.length)error=T[11]
    }catch(e){error=T[e.message==='imagen'?8:e.message==='red'?9:11]}
    finally{E.lee=0}
    if(U.rival!==E)return;
    sesion.ultima=error===T[8]||error===T[9]?null:{f,mia};
    const lista=mia?(E.miosFoto??=[]):[];
    if(mia){for(const s of ok)if(lista.length<6&&!lista.some(x=>K.mismo(x,s)))lista.push(s)}
    else if(!E.riv.length||ok.some(s=>E.riv.some(x=>K.mismo(x.s,s))))mete(ok);
    else if(puntos&&E.riv.length+ok.length<=6)mete(ok);
    E.foto={propio:mia,lista,ok,error};sesion.actualiza()
   }
  }

  let turno=0;
  function calcula(){
   const c=$('#ri-res'),yo=++turno;
   if(!E.riv.length){c.innerHTML='<div class="box vacio"><p>Pon a los Pokémon del rival y te digo a quién sacar, quién va delante y con quién tener cuidado.</p></div>';return}
   if(!c.firstChild||c.querySelector('.vacio'))c.innerHTML='<div class="box"><p class="mut">Calculando…</p></div>';
   setTimeout(async()=>{await carga();if(yo===turno&&z.isConnected)pinta(c)},20)
  }
  function pinta(c){
   const A=t.mons.map(K.completaSet),B=E.riv.map(r=>K.deMon(r.s,r.i)),pr=predice(tabla(A,B,E.ind),B,E.ind),R=elige(A,B,{plan:E.plan,individual:E.ind,pesos:pr?.cada}),{X,orden,del}=R,n=x=>V_(esc(nomx(x))),sup=A.filter(x=>x.du);
   const carta=(i,p)=>{const q=[0,0,0],bien=[],mal=[];X[i].forEach((k,j)=>{const w=k.v>=.35?0:k.v>-.35?1:2;q[w]++;(w?w>1?mal:[]:bien).push([k.v,B[j]])});
    const L=(o,s)=>lista(o.sort((a,b)=>s*(b[0]-a[0])).slice(0,3).map(q=>nomx(q[1])));
    return `<div class="riCarta ${p<del?'del':''}"><div class="row">${fx(A[i],52)}<div class="x"><b data-nt>${esc(nomx(A[i]))}</b><small>${p<del?'Delante':'Detrás'}</small></div><span class="riCuenta" aria-label="${q[0]} bien, ${q[1]} igualados y ${q[2]} mal"><i class="b">${q[0]}</i><i>${q[1]}</i><i class="m">${q[2]}</i></span></div>
    ${bien.length?`<p>Le va bien contra ${L(bien,1)}.</p>`:''}${mal.length?`<p class="ojo">Cuidado con ${L(mal,-1)}.</p>`:''}${R.apoyos[p].map(o=>`<p>${o[1]}</p>`).join('')}</div>`};
   const duros=R.duros.filter(o=>o.v<.35).slice(0,3),avisos=[...duros.map(o=>[o.v<=-.35?'mal':'ojo',`${n(B[o.j])} es de los más difíciles. Tu mejor respuesta es ${n(A[o.i])}.`]),...R.fuego.map(f=>['ojo',`${V_(esc(K.mov(f.k)))} de ${n(A[f.i])} también da a ${n(A[f.j])}: un ${Math.round(f.pc)} % de su vida.`])];
   if(!duros.length)avisos.unshift(['si','Tienes respuesta para todos los rivales.']);
   const POR={mega:()=>'Ya sacas otra mega y solo una puede megaevolucionar.',pierde:o=>`Le va mal contra ${lista(o.mal.sort((a,b)=>X[o.i][a].v-X[o.i][b].v).slice(0,3).map(j=>nomx(B[j])))}.`,cubierto:()=>'Los que sacas ya cubren a los mismos rivales.'};
   const num=r=>r?Math.round((r.lo+r.hi)/2):0;
   const yaVi=typeof Prediccion==='undefined'?[]:Prediccion.antes(HIST,B.map(y=>y.s)).slice(0,3),dia=ts=>new Date(ts).toLocaleDateString(K.loc?.()||'es',{day:'numeric',month:'short'}),nPart=HIST.filter(p=>p.vino.length>2).length;
   const previsto=!pr?'':`<div class="box"><h3>Qué puede sacar él</h3><div class="riPrev">${pr.combos.slice(0,3).map((o,k)=>`<p class="${k?'':'mas'}"><span>${o.l.map(j=>fx(B[j],38)).join('')}</span><b data-nt>${Math.round(o.p*100)} %</b></p>`).join('')}</div>
    <h4>Uno por uno</h4><div class="riCada">${B.map((y,j)=>[pr.cada[j],y]).sort((a,b)=>b[0]-a[0]).map(([p,y])=>`<span>${fx(y,30)}<b data-nt>${Math.round(p*100)} %</b></span>`).join('')}</div>
    <small>Es una estimación, no un dato seguro. Los torneos publican los seis del equipo, no a quién se saca.</small><small>${USO?`<span>Sets:</span> <span data-nt>${dia(USO.de)} – ${dia(USO.a)}</span>. `:''}<span>Tus partidas con el rival leído:</span> <span data-nt>${nPart}</span></small></div>`;
   const visto=!yaVi.length?'':`<div class="box riYa"><h3>${yaVi[0].igual===6?'Ya jugaste contra este equipo':'Ya jugaste contra uno casi igual'}</h3>${yaVi.map(p=>`<p><b data-nt>${dia(p.ts)}</b><i class="${p.res==='G'?'g':p.res==='P'?'p':''}">${p.res==='G'?'Victoria':p.res==='P'?'Derrota':'Sin resultado'}</i><span>${p.vino.filter(s=>K.P[s]).map(s=>K.ficha(K.P[s],34)).join('')||'No se vio a quién sacó'}</span>${p.igual===6?'':'<small>casi igual</small>'}</p>`).join('')}</div>`;
   c.innerHTML=visto+previsto+`<div class="box"><h3>A quién sacar</h3><div class="riOp"><div class="seg" role="group" aria-label="Formato">${[[0,'Dobles'],[1,'Individual']].map(([k,q])=>`<button data-rf="${k}" aria-pressed="${E.ind===!!k}">${q}</button>`).join('')}</div>
    <div class="seg" role="group" aria-label="Plan">${Object.entries(PLANES).map(([k,q])=>`<button data-rp="${k}" aria-pressed="${E.plan===k}">${q}</button>`).join('')}</div></div><small>${QUE[E.plan]}</small>
    <div class="riCartas">${orden.map(carta).join('')}</div>
    <div class="avisosCru">${avisos.map(([k,x])=>`<p class="${k}"><i aria-hidden="true">${k==='si'?'✓':'!'}</i><span>${x}</span></p>`).join('')}</div>
    ${R.fuera.length?`<h4>Mejor no sacar</h4><div class="riFuera">${R.fuera.map(o=>`<p>${fx(A[o.i],32)}<span><b data-nt>${esc(nomx(A[o.i]))}</b> <span>${POR[o.por](o)}</span></span></p>`).join('')}</div>`:''}
    <button class="go" id="ri-g">Guardar en mi Plan</button></div>
   <div class="box"><h3>Cruce a cruce</h3><small>Arriba, el % de vida que quitas. Abajo, el que te quitan. La flecha marca que actúas antes. Toca uno para ver los ataques.</small>
    <table class="cruces riTabla"><thead><tr><th><span class="sr">Los tuyos</span></th>${B.map(y=>`<th scope="col" title="${esc(nomx(y))}" data-nt><span class="sr">${esc(nomx(y))}</span>${fx(y,30)}</th>`).join('')}</tr></thead><tbody>
    ${[...orden,...R.fuera.map(o=>o.i)].map((i,p)=>`<tr class="${p<orden.length?'':'no'}"><th scope="row" title="${esc(nomx(A[i]))}" data-nt><span class="sr">${esc(nomx(A[i]))}</span>${fx(A[i],30)}</th>${X[i].map((k,j)=>{const w=veredicto(k.v);return `<td class="par"><button class="${w[2]}" data-rc="${i},${j}" aria-pressed="false" aria-label="${n(A[i])} contra ${n(B[j])}: ${V_(K.tr(w[1]))}"><b data-nt>${num(k.a)}${k.orden>0?'<i aria-hidden="true">▲</i>':''}</b><span data-nt>${num(k.b)}</span></button></td>`}).join('')}</tr>`).join('')}</tbody></table>
    <div class="riLey">${VER.map(o=>`<span><i class="${o[2]}"></i>${o[1]}</span>`).join('')}</div><div id="ri-det" role="status"></div></div>
   <div class="box" id="ri-vel"></div>
   <small>Los rivales llevan su set más visto. Los cruces son uno contra uno, con la vida entera y sin clima ni apoyos.</small>${sup.length?`<small>${`≈ A ${lista(sup.map(nomx))} le faltan datos: se usa su set más visto.`}</small>`:''}`;
   $$('[data-rf]',c).forEach(b=>b.onclick=()=>{E.ind=b.dataset.rf==='1';guarda();pinta(c);$(`[data-rf="${b.dataset.rf}"]`).focus({preventScroll:true})});
   $$('[data-rp]',c).forEach(b=>b.onclick=()=>{E.plan=b.dataset.rp;guarda();pinta(c);$(`[data-rp="${E.plan}"]`).focus({preventScroll:true})});
   $('#ri-g').onclick=()=>{const p=t.plan||{salidas:[],notas:''};if(p.salidas.length>=12)return toast('Puedes guardar hasta 12 salidas.');t.plan=p;const s={n:B.slice(0,3).map(nomx).join(', ').slice(0,40),x:orden.map(i=>A[i].s),nota:''};p.salidas.push(s);K.guardaT(t);toast('Guardado en tu Plan','Ver el Plan',()=>K.ir('plan'))};
   const detalle=()=>{
    const d=$('#ri-det');$$('[data-rc]',c).forEach(b=>b.setAttribute('aria-pressed',b.dataset.rc===E.sel));if(!E.sel){d.innerHTML='';return}
    const [i,j]=E.sel.split(',').map(Number),x=A[i],y=B[j],k=X[i]?.[j];if(!k){E.sel=null;d.innerHTML='';return}
    const linea=(a,b,r)=>`<p>${fx(a,34)}<span><b data-nt>${esc(nomx(a))}</b> ${r?`<span data-nt>${esc(K.mov(r.k))}</span><small><span data-nt>${Math.floor(r.lo)}–${Math.ceil(r.hi)}% · </span><span>${K.koTxt(r)}</span></small>`:'<small>No le hace daño.</small>'}</span></p>`;
    const its=[...new Set((K.S[y.s]?.s||[]).map(o=>o.i))].filter(Boolean),pts=y.p.map((v,q)=>v?v+' '+K.KE[q]:'').filter(Boolean).join(' · ');
    d.innerHTML=`<div class="detCru riDet">${linea(x,y,k.a)}${linea(y,x,k.b)}</div><p>${k.orden?`${k.orden>0?`Actúa antes ${n(x)}`:`Actúa antes ${n(y)}`}${k.prioridad?' por prioridad.':'.'}`:'Empatan en velocidad.'} <span>Velocidad ${V_(k.vx)} contra ${V_(k.vy)}.</span></p>
    <div class="riSet"><b>Set supuesto del rival</b>${its.length>1?`<label>Objeto<select id="ri-i" data-nt>${its.map(o=>`<option value="${esc(o)}"${o===y.i?' selected':''}>${esc(K.obj(o))}</option>`).join('')}</select></label>`:''}<small data-nt>${esc([K.obj(y.i),K.hab(y.a),K.NT[y.n]?.[0],pts].filter(Boolean).join(' · '))}</small><small data-nt>${esc(y.m.filter(Boolean).map(K.mov).join(' · '))}</small></div><button id="ri-ca">Ver en la calculadora</button>`;
    if($('#ri-i'))$('#ri-i').onchange=e=>{E.riv[j]={s:y.s,i:e.target.value};guarda();pinta(c);$('#ri-i')?.focus({preventScroll:true})};
    $('#ri-ca').onclick=()=>{Object.assign(U,{a:K.limpio(x),d:K.limpio(y),f2:null,modoD:'uno',consulta:false,det:'',mv:k.a?x.m.indexOf(k.a.k):null});K.ir('dano')}
   };
   $$('[data-rc]',c).forEach(b=>b.onclick=()=>{E.sel=E.sel===b.dataset.rc?null:b.dataset.rc;detalle();if(E.sel)$('#ri-det').scrollIntoView({block:'nearest'})});detalle();
   const pintaVel=()=>{const q=E.vel;$('#ri-vel').innerHTML=`<h3>Quién va primero</h3><div class="row">${[['mio','Viento Afín mío'],['rival','Viento Afín rival'],['raro','Espacio Raro']].map(([k,o])=>`<button class="tg" data-rv="${k}" aria-pressed="${!!q[k]}">${o}</button>`).join('')}</div>
    <ol class="velEq">${EquipoVistas.velocidades(A,B,q,K).map(({x,yo,v,empate})=>`<li class="${yo?'yo':''}">${fx(x,32)}<span class="x"><b data-nt>${esc(nomx(x))}</b></span>${empate?'<em>Empate</em>':''}<strong data-nt>${v}</strong></li>`).join('')}</ol>`;
    $$('[data-rv]',z).forEach(b=>b.onclick=()=>{q[b.dataset.rv]=!q[b.dataset.rv];pintaVel();$(`[data-rv="${b.dataset.rv}"]`).focus({preventScroll:true})})};
   pintaVel()
  }
  pintaRiv();actualiza()
 }
 return {abre,predice:(A,B,ind,K_,h)=>{K=K_;if(h)HIST=h;return predice(tabla(A,B,ind),B,ind)},elige:(A,B,o,K_)=>{K=K_;return elige(A,B,o)},cruce:(x,y,sg,K_)=>{K=K_;return cruce(x,y,sg)},valora,lee:(t,K_)=>{K=K_;return lee(t)},enlace,deEnlace}
})();
globalThis.Rival=Rival;
