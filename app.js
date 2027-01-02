{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const K=['hp','atk','def','spa','spd','spe'],KE=['PS','Ataque','Defensa','At. Esp.','Def. Esp.','Velocidad'];
const TY={Normal:['Normal','#8a8a74'],Fire:['Fuego','#d9541e'],Water:['Agua','#3a6fd8'],Electric:['Eléctrico','#f5c518',1],Grass:['Planta','#3f8f2f'],Ice:['Hielo','#7fd3d6',1],Fighting:['Lucha','#b02a22'],Poison:['Veneno','#94369a'],Ground:['Tierra','#b08a35'],Flying:['Volador','#7d74d6'],Psychic:['Psíquico','#d93a70'],Bug:['Bicho','#7f8f14'],Rock:['Roca','#8f7c2c'],Ghost:['Fantasma','#5c4683'],Dragon:['Dragón','#5526d9'],Dark:['Siniestro','#54433a'],Steel:['Acero','#777793'],Fairy:['Hada','#e79ab0',1]};
const NT={Hardy:['Fuerte'],Adamant:['Firme',1,3],Modest:['Modesta',3,1],Jolly:['Alegre',5,3],Timid:['Miedosa',5,1],Careful:['Cauta',4,3],Calm:['Serena',4,1],Bold:['Osada',2,1],Impish:['Agitada',2,3],Brave:['Audaz',1,5],Quiet:['Mansa',3,5],Relaxed:['Plácida',2,5],Sassy:['Grosera',4,5],Lonely:['Huraña',1,2],Naughty:['Pícara',1,4],Mild:['Afable',3,2],Rash:['Alocada',3,4],Lax:['Floja',2,4],Gentle:['Amable',4,2],Hasty:['Activa',5,2],Naive:['Ingenua',5,4]};
function marcaNaturaleza(x,k){
 const valor=x.sc?.includes('n')?1:nat(x.n,k);
 if(valor===1)return '';
 const sube=valor>1,texto=tr(sube?'Su naturaleza la sube':'Su naturaleza la baja');
 return `<i class="marcaNat ${sube?'sube':'baja'}" role="img" aria-label="${esc(texto)}" title="${esc(texto)}">${sube?'▲':'▼'}</i>`;
}
// Naturalezas por orden alfabético del nombre que se ve, en el idioma elegido
const ntOrden=()=>Object.keys(NT).sort((a,b)=>NT[a][0].localeCompare(NT[b][0],loc()));
const ntx=n=>NT[n]?NT[n][0]+(NT[n][1]?` (+${KE[NT[n][1]]}, −${KE[NT[n][2]]})`:''):'';
let D,M,S={},PL=[],CAL={ev:[],fu:[]},NOT=[],web=false,P={},teams=[],db=null,uid=null,sample=null,imgs=false;
const ls={g(k,d){try{return JSON.parse(localStorage.getItem('ec-'+k))??d}catch{return d}},s(k,v){try{localStorage.setItem('ec-'+k,JSON.stringify(k==='teams'?[...v,...equiposAnteriores]:v));return true}catch{return false}},
 // Texto tal cual, para el almacén de partidas. «pon» sí avisa si no cabe
 crudo:k=>{try{return localStorage.getItem('ec-'+k)}catch{return null}},pon:(k,t)=>localStorage.setItem('ec-'+k,t),quita:k=>{try{localStorage.removeItem('ec-'+k)}catch{}}};
const U={tab:'inicio',modo:'partidas',team:ls.g('team',null),sel:[],riv:[],res:null,txt:ls.g('txt',''),pics:[],out:null,fil:'',all:0,def:[],sel2:0,spd:0,tr:0,
 a:null,d:null,f:{w:'',t:'',hh:0,sc:0,cr:0,fg:0,ba:0,bd:0}};
const uidn=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// ---------- modo claro y oscuro ----------
const colorGuardado=ls.g('acento','');
if(['azul','coral','menta','oro'].includes(colorGuardado))document.documentElement.dataset.acento=colorGuardado;
const RZ=document.documentElement,OSC=matchMedia('(prefers-color-scheme:dark)'),esOsc=()=>(RZ.dataset.modo||RZ.dataset.theme||(OSC.matches?'dark':'light'))==='dark';
const pintaModo=()=>{const o=esOsc();$('#modo').setAttribute('aria-label',o?'Modo claro':'Modo oscuro');$('#modo').innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${o?'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M5 19l1.400-1.400M17.600 6.400L19 5"/>':'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>'}</svg><span>${o?'Modo claro':'Modo oscuro'}</span>`};
$('#modo').onclick=()=>{RZ.dataset.modo=esOsc()?'light':'dark';ls.s('modo',RZ.dataset.modo);pintaModo()};OSC.addEventListener('change',pintaModo);new MutationObserver(pintaModo).observe(RZ,{attributes:true,attributeFilter:['data-theme']});pintaModo();
// ---------- idiomas ----------
const ajustesIdioma=document.createElement('link');
ajustesIdioma.rel='stylesheet';
ajustesIdioma.href='idiomas.css';
document.head.append(ajustesIdioma);
const IDI=[['es','Español'],['en','English'],['ja','日本語'],['pt-BR','Português (Brasil)'],['it','Italiano'],['fr','Français'],['de','Deutsch'],['ko','한국어'],['zh-TW','繁體中文（台灣）']];
let LG='es',DIC={},DICC={},ORI=null;const extraL={};
const V_=x=>'\u2063'+x+'\u2063';
const nombrePropio=t=>t.name==='Equipo automático'?tr(t.name):t.name;
const nomL=()=>IDI.find(i=>i[0]===LG)?.[1]||extraL[LG]?.n||'Español',loc=()=>LG==='es'||extraL[LG]?'es-ES':({en:'en-GB','pt-BR':'pt-BR'})[LG]||LG;
// Combates cerrado al público (combates-config.js): sin botones y, a quien llega con un enlace, «Próximamente».
const CERRADOS=window.COMBATES_CERRADOS===true;
const combatesCerrados=()=>{const c=document.getElementById('arena');c.innerHTML='<h2>Combates</h2><div class="box"><h3>Próximamente</h3><p>Estamos preparando los combates. Muy pronto podrás jugar aquí.</p><button class="go">Practicar contra la máquina</button></div>';c.querySelector('button').onclick=()=>ir('practica')};
const pon=(h,v)=>{let i=0;return h.replace(/\{(\d*)\}/g,(_,n)=>v[n===''?i++:+n]??'')};
// DICC es el diccionario propio de Combates (juego/combates-*.json): dentro de #arena manda sobre el general
function tr(s,c){if(LG==='es'||!s||!/\p{L}/u.test(s))return s;const t=s.trim();const a=s.slice(0,s.indexOf(t)),z=s.slice(s.indexOf(t)+t.length);const q=t=>c&&q1(t,DICC)||q1(t,DIC),q1=(t,DIC)=>{if(Object.hasOwn(DIC,t))return DIC[t];const v=[];const k=t.replace(/\u2063([^\u2063]*)\u2063|\d+(?:[.,]\d+)*/g,(m,b)=>{v.push(b??m);return '{}'});if(Object.hasOwn(DIC,k))return pon(DIC[k],v);return null};
 let r=q(t)??q(t.replace(/\s+/g,' '));if(r==null&&t.includes(' · ')){r=t.split(' · ').map(x=>q(x.trim())??x).join(' · ')}if(r==null){const m=t.match(/^([^:]{3,60}:)\s([\s\S]+)$/);if(m){const p=q(m[1]);if(p!=null)r=p+' '+(q(m[2])??m[2])}}
 if(r==null&&t.startsWith('Estado. '))r=(DIC['Estado']||'Estado')+'. '+t.slice(8);
 if(r==null){if(window.__falta&&!/^\W*$/.test(t))window.__falta.add(t.replace(/\u2063([^\u2063]*)\u2063|\d+(?:[.,]\d+)*/g,'{}'));return s.replace(/\u2063/g,'')}return (a+r+z).replace(/\u2063/g,'')}
const ATR=['placeholder','aria-label','title','alt'];
function trN(n){if(n.nodeType===3){if(n.nodeValue===n._t||n.parentElement?.closest('script,style,noscript,[data-nt],#idi'))return;const o=n.nodeValue,t=tr(o,n.parentElement?.closest('#arena'));if(t!==o){n._o=o;n._t=t;n.nodeValue=t}}else if(n.nodeType===1){if(n.matches('script,style,noscript,[data-nt]'))return;if(n.tagName!=='TEXTAREA')for(const c of [...n.childNodes])trN(c);for(const a of ATR){const v=n.getAttribute(a);if(v){const t=tr(v,n.closest('#arena'));if(t!==v){(n._oa??={})[a]??=v;n.setAttribute(a,t)}}}}}
function volver(n){if(n.nodeType===3){if(n._o!=null){if(n.nodeValue===n._t)n.nodeValue=n._o;n._o=null}}else if(n.nodeType===1){for(const a in n._oa||{})n.setAttribute(a,n._oa[a]);n._oa=null;n.childNodes.forEach(volver)}}
new MutationObserver(L=>{if(LG==='es')return;for(const m of L){if(m.type==='characterData'){if(m.target.nodeValue!==m.target._t)trN(m.target)}else m.addedNodes.forEach(n=>n.isConnected&&trN(n))}}).observe(document.body,{childList:true,subtree:true,characterData:true});
const rutaURL=()=>location.pathname+location.search;
let cambioIdioma=0, urlsIdioma;
async function idioma(l,ini){const turno=++cambioIdioma;const x=extraL[l];if(l!=='es'&&!x&&!IDI.some(i=>i[0]===l))l='es';
 ORI??={e:D.mons.map(m=>m.e),M:Object.fromEntries(Object.entries(D.moves).map(([k,v])=>[k,[v.e,v.d]])),I:Object.fromEntries(Object.entries(D.items).map(([k,v])=>[k,[v.e,v.d]])),A:Object.fromEntries(Object.entries(D.abil).map(([k,v])=>[k,[v.e,v.d]])),T:Object.fromEntries(Object.entries(TY).map(([k,v])=>[k,v[0]])),N:Object.fromEntries(Object.entries(NT).map(([k,v])=>[k,v[0]])),K:[...KE]};
 let d={},n=null,dc={},urls;if(l!=='es')try{const nf=x?'en':l;[dc,d,n,urls]=await Promise.all([x?{}:fetch('juego/combates-'+l+'.json?v=vivos1').then(r=>r.ok?r.json():{}).catch(()=>({})),x?x.d:fetch('juego/'+l+'.json?v=avisos3').then(r=>r.json()),fetch('juego/nombres-'+nf+'.json?v=formas30').then(r=>r.json()),import('./idioma-url.mjs?v=1')])}catch{if(turno!==cambioIdioma)return;if(!ini){pintaIdi();toast('No se ha podido cargar. Comprueba tu conexión.');return}document.getElementById('idioma-carga')?.classList.add('fallo');return}
 if(turno!==cambioIdioma)return;
 if(l!=='es')completarIdioma(l,d);
 if(l!=='es')d.Cookies??=({ja:'クッキー',ko:'쿠키','zh-TW':'Cookie'})[l]||'Cookies';
 D.mons.forEach((m,i)=>{m.e=n?.P[m.n]||ORI.e[i];m.es=ORI.e[i]});for(const [O,q] of [[D.moves,'M'],[D.items,'I'],[D.abil,'A']])for(const k in O){const v=n?.[q][k]||ORI[q][k];O[k].e=v[0];O[k].d=v[1]||(n?'':ORI[q][k][1]);O[k].es=ORI[q][k][0]}
 const ut=l==='pt-BR'||x;for(const k in TY)TY[k][0]=ut?d[ORI.T[k]]||n.T[k]||k:n?.T[k]||ORI.T[k];for(const k in NT)NT[k][0]=n?.N[k]||ORI.N[k];KE.forEach((_,i)=>KE[i]=ut?d[ORI.K[i]]||n.S[K[i]]||ORI.K[i]:n?.S[K[i]]||ORI.K[i]);
 volver(document.body);volver(document.documentElement);IXM.clear();IXP=null;LG=l;DIC=d;DICC=dc;document.documentElement.lang=l;ls.s('lang',l);
 urlsIdioma??=urls;if(urlsIdioma&&!x){WEB=urlsIdioma.actualizar(l,d);BASE=FUERA?location.origin+location.pathname:WEB}
 if(typeof VistaArena!=='undefined')VistaArena.idioma();trN(document.body);rotuloBusqueda();pintaIdi();cab();navega();pie();if(!ini&&!document.querySelector('dialog[open]'))ir(U.tab,1)}
const pintaIdi=()=>{const s=$('#idi');s.title=nomL();s.innerHTML=[...IDI,...Object.entries(extraL).map(([k,v])=>[k,v.n])].map(i=>`<option value="${esc(i[0])}"${i[0]===LG?' selected':''}>${esc(({'pt-BR':'PT-BR','zh-TW':'繁體中文'})[i[0]]||i[1])}</option>`).join('')};
// ---------- inicio ----------
const hoy=Math.floor(Date.now()/864e5),EJE=['Viento Afín, con algún Pokémon de tipo Veneno y dos mega evoluciones','Lluvia con Pelipper y algo que nadie se espere','Nieve y Velo Aurora, que aguante mucho','Quiero ganar con Dondozo y Tatsugiri','Arena con Tyranitar, agresivo y fácil','Un equipo contra Rillaboom y Sneasler','Sol con Mega Charizard Y y un plan B','Espacio Raro sin ninguna mega','Campo Psíquico con Armarouge','Algo fácil para mi primer torneo','Pantallas y un Pokémon que suba estadísticas','Canto Mortal con Mega Gengar'];
const CN=h=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255]},mez=(h,k)=>{const c=CN(h);return `rgb(${c.map(v=>Math.round(k>0?v+(255-v)*k:v*(1+k))).join(',')})`};
let AR=null;const PA={};
function arena(cv,L,abre){ // canicas con peso: se lanzan con el dedo
 const g=cv.getContext('2d'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,sg='a'+L.length;let W=0,H=0,una=false,B=AR?.sg===sg?AR.B:null,ag=null,raf=0,calma=0;   // «una»: en el móvil van las seis en una fila, sin el nombre, que no se leería
 const dibu=(m,r)=>{const k=Math.min(2.5,devicePixelRatio||1),c=document.createElement('canvas');c.width=c.height=Math.ceil(r*2*k);const x=c.getContext('2d');x.scale(k,k);x.translate(r,r);x.beginPath();x.arc(0,0,r,0,7);x.clip();const a=TY[m.t[0]][1],b=TY[m.t[1]||m.t[0]][1];x.fillStyle=mez(a,.08);x.fillRect(-r,-r,2*r,2*r);x.fillStyle=m.t[1]?b:mez(a,-.28);x.beginPath();x.moveTo(0,-r);x.bezierCurveTo(r*1.1,-r*.5,-r*1.1,r*.5,0,r);x.lineTo(r*1.2,r);x.lineTo(r*1.2,-r);x.fill();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=r*.09;x.beginPath();x.moveTo(0,-r);x.bezierCurveTo(r*1.1,-r*.5,-r*1.1,r*.5,0,r);x.stroke();return c};
 cv.parentElement.querySelector('.ar')?.remove();const capa=document.createElement('div');capa.className='ar';capa.setAttribute('aria-hidden','true');cv.after(capa);
 const pone=()=>B.forEach(b=>{if(!b.m){b.im?.remove();b.im=null;return}if(b.im?.parentElement!==capa||b.im.dataset.n!==b.m.n){b.im?.remove();b.im=document.createElement('span');b.im.dataset.n=b.m.n;b.im.innerHTML=imP(b.m,1);capa.append(b.im)}b.im.style.setProperty('--r',b.r+'px')});
 const mide=()=>{const q=cv.getBoundingClientRect(),k=Math.min(2.5,devicePixelRatio||1);if(!q.width)return;const pw=W;W=q.width;H=q.height;cv.width=W*k;cv.height=H*k;g.setTransform(k,0,0,k,0,0);una=H<W*.3;const r=una?Math.min(W/13.5,(H-12)/2.1):Math.min(74,W/8.2,(H-16)/4.56);
  if(B)B.forEach((b,i)=>{const n=L[i];if(n.m?.n!==b.m?.n){b.m=n.m;b.ms=n.ms;b.vy=-620;b.vx+=(i%2?-1:1)*90}});if(!B){B=L.map((o,i)=>({i,m:o.m,ms:o.ms,r:r*(o.ms?1.14:1),x:W*(.14+.145*i),y:-r*(1.2+(i*37%5)*.9),vx:(i%2?-1:1)*60,vy:0,an:i,va:0}))}else if(pw&&pw!==W)B.forEach(b=>b.x*=W/pw);B.forEach(b=>{b.r=r*(b.ms?1.14:1);b.img=b.m?dibu(b.m,b.r):null});pone();AR={sg,B}};
 const paso=dt=>{for(const b of B){if(b!==ag?.b){b.vy+=1500*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.996}b.an+=b.vx*dt/b.r;
   if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.6}if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)*.6}if(b.y>H-b.r){b.y=H-b.r;b.vy=Math.abs(b.vy)<60?0:-b.vy*.42;b.vx*=.97}}
  for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,s=a.r+b.r-d;if(s<=0)continue;const nx=dx/d,ny=dy/d,fa=a===ag?.b?0:b===ag?.b?1:.5;a.x-=nx*s*fa;a.y-=ny*s*fa;b.x+=nx*s*(1-fa);b.y+=ny*s*(1-fa);const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){const p=v*(v<-80?.78:.5);a.vx+=p*nx;a.vy+=p*ny;b.vx-=p*nx;b.vy-=p*ny}}};
 const pinta=()=>{g.clearRect(0,0,W,H);for(const b of B){g.fillStyle='rgba(16,4,48,.35)';g.beginPath();g.ellipse(b.x,Math.min(H-2,b.y+b.r*.98),b.r*.8,b.r*.1,0,0,7);g.fill()}
  for(const b of B){const r=b.r;g.save();g.translate(b.x,b.y);g.save();g.rotate(b.an);if(b.img)g.drawImage(b.img,-r,-r,2*r,2*r);else{g.fillStyle='rgba(205,185,255,.26)';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=r*.07;g.beginPath();g.arc(r*.1,0,r*.78,2.2,4.1);g.stroke()}g.restore();
   let q=g.createRadialGradient(-r*.3,-r*.4,r*.2,0,0,r);q.addColorStop(0,'rgba(255,255,255,.12)');q.addColorStop(.62,'rgba(20,0,60,0)');q.addColorStop(1,b.m?'rgba(16,2,50,.62)':'rgba(230,218,255,.5)');g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,7);g.fill();
   if(b.im)b.im.style.transform=`translate(${b.x}px,${b.y}px) translate(-50%,-50%)`;
   g.fillStyle='rgba(255,255,255,.82)';g.beginPath();g.ellipse(-r*.4,-r*.66,r*.3,r*.13,-.6,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=r*.05;g.beginPath();g.arc(0,0,r*.9,.5,1.5);g.stroke();
   if(!b.m){g.strokeStyle='#bdf04f';g.lineWidth=r*.15;g.lineCap='round';g.beginPath();g.moveTo(-r*.27,0);g.lineTo(r*.27,0);g.moveTo(0,-r*.27);g.lineTo(0,r*.27);g.stroke();g.restore();continue}if(una){g.restore();continue}const n=b.m.e.replace(/^Mega\s+/,'');let f=r*.27;const R=r*.765,ft=()=>g.font=`700 ${f}px Lexend,"Noto Sans JP","Noto Sans KR",sans-serif`,an=()=>[...n].map(c=>g.measureText(c).width+f*.045),su=w=>w.reduce((x,y)=>x+y,0);ft();let w=an(),t=su(w);if(t>R*2.1){f*=R*2.1/t;ft();w=an();t=su(w)}const h=t/R/2;
   g.lineCap='round';g.strokeStyle=b.ms?'#bdf04f':'rgba(20,6,52,.88)';g.lineWidth=r*.33;g.beginPath();g.arc(0,0,R,Math.PI/2-h,Math.PI/2+h);g.stroke();
   g.fillStyle=b.ms?'#1b0a3d':'#fff';g.textAlign='center';g.textBaseline='alphabetic';let q2=Math.PI/2+h;[...n].forEach((c,i)=>{const k=w[i]/R/2;q2-=k;g.save();g.rotate(q2-Math.PI/2);g.fillText(c,0,R+f*.35);g.restore();q2-=k});g.restore()}};
 let t0=0;const bucle=t=>{raf=0;if(!cv.isConnected)return;const dt=Math.min(.032,(t-t0)/1000||.016);t0=t;for(let i=0;i<4;i++)paso(dt/4);pinta();calma=!ag&&B.every(b=>Math.hypot(b.vx,b.vy)<14)?calma+1:0;if(calma<40)raf=requestAnimationFrame(bucle)},anda=()=>{calma=0;if(!raf){t0=performance.now();raf=requestAnimationFrame(bucle)}};
 const arranca=()=>{mide();if(!B)return;if(quieto||!L.some(o=>o.m)){
  const cols=una?6:3;
  const pasoX=Math.min(W/cols,(H-10)/Math.ceil(B.length/cols),2*Math.max(...B.map(b=>b.r))+10);
  B.forEach((b,i)=>{b.x=W/2+(i%cols-(cols-1)/2)*pasoX;b.y=H-8-pasoX*(Math.floor(i/cols)+.5);b.vx=b.vy=0});
  pinta()
 }else{pinta();anda()}};
 const en=e=>{const q=cv.getBoundingClientRect();return [e.clientX-q.left,e.clientY-q.top]},toca=(x,y)=>B?.find(b=>Math.hypot(b.x-x,b.y-y)<b.r);
 cv.addEventListener('touchstart',e=>{const q=cv.getBoundingClientRect(),t=e.touches[0];if(toca(t.clientX-q.left,t.clientY-q.top))e.preventDefault()},{passive:false});
 cv.onpointerdown=e=>{const [x,y]=en(e),b=toca(x,y);if(!b)return;try{cv.setPointerCapture(e.pointerId)}catch{}ag={b,x,y,dx:b.x-x,dy:b.y-y,t:e.timeStamp,lej:0};b.vx=b.vy=0;anda()};
 cv.onpointermove=e=>{const [x,y]=en(e);if(!ag){cv.style.cursor=toca(x,y)?'grab':'';return}const d=Math.max(8,e.timeStamp-ag.t)/1000,b=ag.b;ag.lej+=Math.hypot(x-ag.x,y-ag.y);b.vx=.6*b.vx+.4*(x-ag.x)/d;b.vy=.6*b.vy+.4*(y-ag.y)/d;b.x=Math.max(b.r,Math.min(W-b.r,x+ag.dx));b.y=Math.max(b.r,Math.min(H-b.r,y+ag.dy));ag.x=x;ag.y=y;ag.t=e.timeStamp};
 cv.onpointerup=cv.onpointercancel=e=>{if(!ag)return;const {b,lej,t}=ag;ag=null;if(e.timeStamp-t>90)b.vx=b.vy=0;b.vx=Math.max(-1600,Math.min(1600,b.vx));b.vy=Math.max(-1600,Math.min(1600,b.vy));if(lej<9&&e.type==='pointerup')abre(b.i);anda()};
 new ResizeObserver(()=>{if(cv.isConnected&&(Math.abs(cv.clientWidth-W)>1||Math.abs(cv.clientHeight-H)>1))arranca()}).observe(cv);document.fonts?.ready.then(()=>cv.isConnected&&B&&!raf&&pinta());arranca()}
const cuando=t=>{const d=Math.ceil((new Date(t)-Date.now())/864e5);return d<1?'Hoy':d<2?'Mañana':`En ${d} días`},dd=t=>{const d=new Date(t);return [d.getDate(),d.toLocaleDateString(loc(),{month:'short'}).replace('.',''),d.toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'})]};
// elige seis de una vez
const frecuentes4=s=>[...(S[s]?.s||[])].sort((a,b)=>(b.k||0)-(a.k||0));
const elegido4=s=>{const o=frecuentes4(s)[0];return o?aSet(s,o):limpio(deMon(s))};
const montaSets=L=>{const us=new Set();let mg=0;return L.map(s=>{const O=frecuentes4(s),o=O.find(o=>(!o.i||!us.has(o.i))&&!(mega(s,o.i)&&mg>1))||null,x=o?supuesto({s,i:o.i,a:o.a,n:o.n,m:o.m,p:o.p}):deMon(s);if(us.has(x.i))x.i='';if(x.i)us.add(x.i);if(mega(s,x.i))mg++;return x})};
const bas=n=>P[n]?.of||n;
function completa(bo,liga){const eq=[...M.equipos.map(e=>e.m),...PL.map(p=>p.m)].map(m=>m.map(x=>x.s));while(bo.some(x=>!x)){const ya=bo.filter(Boolean),v={},su=(k,n)=>{k=bas(k);if(P[k]&&!ya.includes(k)&&!ya.some(y=>y.split('-')[0]===k.split('-')[0])&&cabeModo(liga,ya,k))v[k]=(v[k]||0)+n};ya.forEach(y=>(S[y]?.u?.t||[]).forEach(([k,n])=>su(k,n)));eq.forEach(m=>{const c=ya.filter(y=>m.includes(y)).length;if(c)m.forEach(k=>su(k,c*c*22))});M.uso.forEach(u=>su(u[0],ya.length?u[1]*.35:u[1]*(.6+((hoy*7+u[0].length*13)%10)/10)));
  const tp=k=>P[k].t.filter(t=>ya.filter(y=>P[y].t.includes(t)).length>1).length;const b=Object.entries(v).map(([k,n])=>[k,n/(1+tp(k))]).sort((a,b)=>b[1]-a[1])[0]||opMon().filter(o=>!ya.some(y=>mismo(y,o.v))&&cabeModo(liga,ya,o.v)).map(o=>[o.v])[0];if(!b)break;bo[bo.findIndex(x=>!x)]=b[0]}}
// ---------- modos de Combates ----------
const fichaModo=s=>({nombre:P[s].e,tipos:P[s].t.map(t=>TY[t][0]),mega:D.mons.some(m=>m.of===s&&m.st)});
const cabeModo=(liga,otros,s)=>!liga||ModosArena.cabe(liga,otros.filter(o=>P[o]).map(fichaModo),fichaModo(s));
const pistaModo=(liga,otros)=>{const c=liga==='tipo'?ModosArena.comunes(otros.filter(o=>P[o]).map(fichaModo)):[];return liga==='megas'?'Solo Pokémon que pueden megaevolucionar.':liga==='tipo'?c.length?'Solo Pokémon de tipo '+c.join(' o ')+'.':'Los seis tienen que compartir un tipo.':''};
// ---------- datos ----------
let MEGAS=null;
// Se busca miles de veces al preparar los equipos: va por tabla
const mega=(s,i)=>{if(MEGAS?.de!==D.mons){const l=new Map;for(const m of D.mons)if(m.of&&m.st&&!l.has(m.of+'|'+m.st))l.set(m.of+'|'+m.st,m);MEGAS={de:D.mons,l}}return i?MEGAS.l.get(s+'|'+i):undefined};
const forma=(x,on=true)=>(on&&(x.formaPublicada?D.mons.find(a=>a.n===x.formaPublicada&&a.of===x.s):mega(x.s,x.i)))||P[x.s];
const nat=(n,k)=>{const z=NT[n];return z&&z[1]===k?1.1:z&&z[2]===k?.9:1};
const stat=(m,x,k)=>k===0?m.b[0]+(x.p?.[0]||0)+75:Math.floor((m.b[k]+(x.p?.[k]||0)+20)*Math.round(nat(x.n,k)*10)/10+1e-9);
const nom=s=>P[s]?.e||s,nomx=x=>forma(x).e,mov=k=>D.moves[k]?.e||k,obj=k=>D.items[k]?.e||'Sin objeto',hab=k=>D.abil[k]?.e||'';
const abr=n=>/^Regi/.test(n)?n[4].toUpperCase()+n.slice(5,7):/^Latia/.test(n)?'Las':/^Latio/.test(n)?'Los':n.slice(0,3);
const pleg=(id,t,h)=>`<details class="pg" data-pg="${id}"${U.pg?.[id]?' open':''}><summary>${t}</summary><div>${h}</div></details>`;document.addEventListener('toggle',e=>{const k=e.target.dataset?.pg;if(k&&e.target.isConnected)(U.pg??={})[k]=e.target.open},true);
// emblemas propios por tipo (24x24, relleno par-impar)
const EM={Normal:'M12 11c3.6 0 6.4 3 6.4 6 0 2.3-1.7 3.4-3.4 3-1-.2-2-.5-3-.5s-2 .3-3 .5c-1.700.4-3.400-.7-3.400-3 0-3 2.800-6 6.400-6zM5 8.200a2.100 2.700 0 1 0 .01 0zM19 8.200a2.100 2.700 0 1 0 .01 0zM9.300 3a2.100 2.900 0 1 0 .01 0zM14.700 3a2.100 2.900 0 1 0 .01 0z',
Fire:'M12.500 1.500c.8 4 5.900 6.200 5.900 12.200 0 4.800-3 8.300-6.600 8.300s-6.400-3-6.400-7.300c0-3 1.600-4.900 2.500-7 1 .8 1.600 1.900 1.800 3.100 2-2.400 3.100-5.500 2.800-9.300zM12 13.500c-1.600 1.500-2.400 2.800-2.400 4.300 0 1.400 1 2.400 2.300 2.400s2.500-1 2.500-2.500c0-1.600-1-2.700-2.400-4.200z',
Water:'M12 1.800c3.800 5 7 8.600 7 12.800a7 7 0 0 1-14 0c0-4.200 3.200-7.800 7-12.800zM8 14.500a4.200 4.200 0 0 0 4 4.600v-1.700a2.600 2.600 0 0 1-2.400-2.900z',
Electric:'M14.500 1.500 4.500 13.500h6L8.800 22.500 19.500 9.800h-6.300z',
Grass:'M20.500 3C11 3 4 6.500 4 13.500c0 1.600.5 3 1.300 4.200C8 13 11.500 10.200 16 8.500c-4 2.700-7 6-9 11.200l-.8 2.300 2 .4.800-2.600c1 .5 2.100.7 3.200.7C19 20.500 21 12.500 20.500 3z',
Ice:'M11 2h2v4l2.500-1.500 1 1.700L13 8.300v2l1.700-1 .1-4.100 2 .1-.1 2.900 3.400-2 1 1.700-3.400 2 2.500 1.500-1 1.700-3.600-2-1.600.9 1.600.9 3.600-2 1 1.700-2.500 1.500 3.400 2-1 1.700-3.400-2 .1 2.900-2 .1-.1-4.100-1.700-1v2l3.500 2.100-1 1.700L13 18v4h-2v-4l-2.500 1.500-1-1.700 3.500-2.100v-2l-1.700 1-.1 4.100-2-.1.100-2.900-3.400 2-1-1.700 3.400-2-2.500-1.500 1-1.700 3.600 2 1.600-.9-1.600-.9-3.600 2-1-1.700 2.500-1.500-3.400-2 1-1.700 3.400 2-.1-2.900 2-.1.100 4.100 1.700 1v-2L7.500 6.200l1-1.700L11 6z',
Fighting:'M6 9.500C6 5 8.700 2.500 12.800 2.500c4.200 0 6.700 2.700 6.700 6.500 0 3-1.100 5-2.500 6.500H8.200C7 14.800 6 13.500 6 12c-1.800 0-3-1-3-2.600S4.300 7 6 7.200zM8 17h9v4.500H8zM9.500 8.700v1.700h6.200V8.700z',
Poison:'M9 2h6v2h-1v5l5.300 9c1.100 2-.1 4-2.300 4H7c-2.200 0-3.400-2-2.300-4L10 9V4H9zM8.700 15h6.600l1.800 3.200c.4.700 0 1.500-.8 1.500H7.700c-.8 0-1.200-.8-.8-1.500zM17.500 4a1.600 1.600 0 1 0 .01 0z',
Ground:'M1.500 17 8 6l3.500 5.500L14.500 7l8 10zM2.500 19h19v2.200h-19zM8 9.700 5.800 13.400l2-.9 1.700 1.200z',
Flying:'M2 6c5 0 8 .3 11 1.500C16 8.700 18 6.500 22 4c0 8-3 14.500-10 16-.5-1.500-.2-2.700.5-3.700-2 1-4 .9-5.700.2.2-1.300 1-2.200 2-2.800-2 .3-3.800-.4-5-1.800.8-.8 1.800-1.200 2.800-1.300C4.500 10 2.800 8.500 2 6z',
Psychic:'M12 5c5 0 8.600 3.500 10.500 7-1.900 3.500-5.500 7-10.500 7S3.400 15.500 1.500 12C3.400 8.500 7 5 12 5zM12 7.500a4.500 4.500 0 1 0 .01 0zM12 9.800a2.200 2.200 0 1 1-.01 0z',
Bug:'M8.500 2 10.500 5h3L15.500 2l1.500 1-1.500 2.700C16.500 6.500 17 7.500 17 8.500H7c0-1 .5-2 1.500-2.800L7 3zM6.500 10h4.700v12C8.500 21.600 6 19 6 14.500zM17.500 10h-4.700v12c2.700-.4 5.200-3 5.200-7.500zM1.500 12h3v2h-3zM19.500 12h3v2h-3zM2.500 19.500l3-2 1 1.700-3 2zM21.500 19.500l-3-2-1 1.700 3 2z',
Rock:'M7 3h9l6 8-4 10H6L2 11zM8.300 5 5 10.500l5 1.200L14.500 5zM11 13l-1.800 6h7.300l2-5.500z',
Ghost:'M12 2c4.700 0 7.500 3.500 7.500 8v11.500l-2.500-2-2.500 2.500-2.500-2.500L9.500 22 7 19.500l-2.500 2V10C4.500 5.500 7.300 2 12 2zM9.200 8a1.600 2.200 0 1 0 .01 0zM14.800 8a1.600 2.200 0 1 0 .01 0z',
Dragon:'M6 2c2.500 5 2.500 11-1 18-2.500-6-2-12.500 1-18zM13 1.500c3 6 2.800 13.500-1 21-2.700-7-2.500-14.500 1-21zM19.500 3.500c2 5 1.700 10.500-1.500 16.500-2-5.500-1.600-11.500 1.500-16.500z',
Dark:'M14.500 2A10.200 10.200 0 1 0 21.800 15.500 8.600 8.600 0 0 1 14.500 2z',
Steel:'M7 3h10l5 9-5 9H7L2 12zM12 7.500a4.500 4.500 0 1 0 .01 0z',
Fairy:'M11 1.500c1 5.500 3 7.600 8.500 8.500-5.500 1-7.500 3-8.500 8.500C10 13 8 11 2.500 10 8 9.100 10 7 11 1.500zM19 14c.5 2.700 1.300 3.500 4 4-2.700.5-3.500 1.300-4 4-.5-2.700-1.300-3.500-4-4 2.700-.5 3.500-1.300 4-4z'};
// ---------- imágenes ----------
// Cada imagen lleva en data-f sus reservas, separadas por |. Si una falla, se prueba la siguiente; la última va escrita aquí y no puede fallar.
const IMG=window.IMG||{p:{},o:{}},SD='https://play.pokemonshowdown.com/sprites/',PA1='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/',PA2='https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/';
const svgU=x=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${x}</svg>`),letra=n=>svgU(`<text x="12" y="17" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="13" fill="#fff">${esc([...String(n||'?')].slice(0,2).join(''))}</text>`);
const imagen=(cl,[u,...f],x='')=>`<img class="${cl}" src="${esc(u)}" data-f="${esc(f.join('|'))}" alt="" draggable="false"${x}>`;
document.addEventListener('error',e=>{const i=e.target;if(i.classList?.contains("mini9")&&!i.dataset.f){i.hidden=true;return}if(i.tagName!=='IMG'||!i.dataset.f)return;const [u,...r]=i.dataset.f.split('|');i.dataset.f=r.join('|');if(i.classList.contains('pkimg'))i.classList.toggle('mv',i.classList.contains('mv')||!/\.gif$/.test(u));i.src=u},true);
const fotos=m=>{const [a,n,fija]=IMG.p[m.n]||[m.n.toLowerCase().replace(/[^a-z0-9-]/g,''),0],h=n?[PA1,PA2].map(b=>`${b}pokemon/other/home/${n}.png`):[];return [...(fija?[]:[SD+'ani/'+a+'.gif',...(n?[`${PA1}pokemon/other/showdown/${n}.gif`]:[])]),...h,...(fija?[SD+'ani/'+a+'.gif']:[]),SD+'gen5/'+a+'.png',letra(m.e)]};
const imP=(m,ya,shiny)=>{const f=fotos(m);if(shiny)f.unshift(...f.filter(u=>!u.startsWith('data:')).map(u=>u.replace('/ani/','/ani-shiny/').replace('/home/','/home/shiny/').replace('/showdown/','/showdown/shiny/').replace('/gen5/','/gen5-shiny/')));return imagen('pkimg'+(/\.gif$/.test(f[0])?'':' mv'),f,ya?'':' loading="lazy"')};
const TN={Normal:1,Fighting:2,Flying:3,Poison:4,Ground:5,Rock:6,Bug:7,Ghost:8,Steel:9,Fire:10,Water:11,Grass:12,Electric:13,Psychic:14,Ice:15,Dragon:16,Dark:17,Fairy:18};
const imT=t=>imagen('ti',[...[PA1,PA2].map(b=>`${b}types/generation-ix/champions/small/${TN[t]}.png`),SD+'typeicons/'+t+'.png',svgU(`<path fill="#fff" fill-rule="evenodd" d="${EM[t]}"/>`)]);
// Los iconos de objeto de Pokémon Champions. Si alguno falta, se usan los de siempre
const objCh=k=>{const n=k==='leek'?'leek':IMG.o[k];return n?['https://raw.githubusercontent.com/KevinToodlepoot/pokemon-champions-sprites/main/items/'+n+'.png','https://cdn.jsdelivr.net/gh/KevinToodlepoot/pokemon-champions-sprites@main/items/'+n+'.png',...[PA1,PA2].map(b=>`${b}items/${IMG.o[k]}.png`)]:[]};
const imO=k=>IMG.o[k]||D.items[k]?imagen('ob',[...(IMG.o[k]?[...objCh(k),SD+'itemicons/'+IMG.o[k]+'.png']:[]),svgU('<circle cx="12" cy="12" r="8" fill="#b9a7e6" stroke="#fff" stroke-width="2"/>')],' loading="lazy"'):'';
const ficha=(m,s=44,ms,inmediata=false,shiny=false)=>{const c=m.t.map(t=>TY[t][1]);return `<span class="f${ms?' m':''}${c[1]?' d':''}" style="--s:${s}px;--a:${c[0]};--b:${c[1]||mez(c[0],-.28)}" aria-hidden="true">${imP(m,inmediata,shiny)}</span>`};
const fx=(x,s)=>ficha(forma(x),s,!!mega(x.s,x.i),false,x.shiny);
const POT={counter:'Devuelve el daño',mirrorcoat:'Devuelve el daño',metalburst:'Devuelve el daño',comeuppance:'Devuelve el daño',nightshade:'Daño fijo',seismictoss:'Daño fijo',fissure:'KO directo',horndrill:'KO directo',sheercold:'KO directo',guillotine:'KO directo',superfang:'Quita la mitad de los PS',finalgambit:'Daño según los PS',endeavor:'Daño según los PS'};
const pot=k=>{const v=D.moves[k];return v.c==='-'?'Movimiento de estado':v.p?`Potencia ${v.p}${MULTI[k]?' por golpe':''}`:POT[k]||'Potencia variable'};
const tag=t=>`<span class="t${TY[t][2]?' k':''}" style="--c:${TY[t][1]}">${imT(t)}${TY[t][0]}</span>`;
const G=()=>smogon.gen,eff=(at,ts)=>ts.reduce((p,t)=>p*(G().types.get(at.toLowerCase()).effectiveness[t]??1),1);
const INM={levitate:'Ground',eartheater:'Ground',flashfire:'Fire',stormdrain:'Water',waterabsorb:'Water',dryskin:'Water',voltabsorb:'Electric',lightningrod:'Electric',motordrive:'Electric',sapsipper:'Grass'};
const ha=(x,on=true)=>{if(x.a==='noability')return x.a;const m=on&&mega(x.s,x.i);return m?m.a[0]:x.a||P[x.s].a[0]};
const effx=(at,x,on)=>INM[ha(x,on)]===at?0:eff(at,forma(x,on).t);
// «sc» apunta los datos que nadie ha dado (a habilidad, n naturaleza, i objeto). Se pone lo más usado para poder calcular, pero la marca no se pierde al guardar ni al mandar el equipo
const habUsada=s=>{const l=P[s].a;return frecuentes4(s).map(o=>o.a).find(a=>l.includes(a))||[...(S[s]?.u?.a||[])].sort((a,b)=>b[1]-a[1]).map(u=>u[0]).find(a=>l.includes(a))||l[0]};
const limpio=x=>{const l=P[x.s].a,i=x.i||x.formaPublicada&&D.mons.find(m=>m.n===x.formaPublicada)?.st||'',q=x.sc||'',sc=(l.length>1&&(!x.a||q.includes('a'))?'a':'')+(!NT[x.n]||q.includes('n')?'n':'')+(!i&&q.includes('i')?'i':'');return {...(x.shiny?{shiny:true}:{}),...(x.apodo?{apodo:apodoSeguro(x.apodo)}:{}),...(['M','F'].includes(x.sexo)?{sexo:x.sexo}:{}),s:x.s,i,a:x.a||habUsada(x.s),n:NT[x.n]?x.n:'Hardy',m:[...(x.m||[]),'','','',''].slice(0,4),p:(x.p||[0,0,0,0,0,0]).map(v=>Math.min(32,Math.max(0,+v||0))),...(sc?{sc}:{})}};
// Para calcular: respeta todo lo que trae el equipo y completa solo lo que falta, con el set usado que más se le parece. «du» dice qué es supuesto: a, n, i, p puntos, m movimientos
const completaSet=x=>{const y=limpio(x),q=y.sc||'',sp=!y.p.some(Boolean),sm=!y.m.some(Boolean),du=q+(sp?'p':'')+(sm?'m':'');delete y.sc;if(!du)return {...y,du};const va=o=>(y.i&&o.i===y.i?3:0)+(!q.includes('n')&&o.n===y.n?2:0)+(!q.includes('a')&&o.a===y.a?1:0)+y.m.filter(k=>k&&o.m?.includes(k)).length,o=frecuentes4(y.s).map(o=>[va(o),o]).sort((a,b)=>b[0]-a[0])[0]?.[1],u=o?aSet(y.s,o):elegido4(y.s);if(q.includes('a'))y.a=u.a;if(q.includes('n'))y.n=u.n;if(q.includes('i'))y.i=u.i;if(sp)y.p=u.p;if(sm)y.m=[...u.m];return {...y,du}};
const FALTA={a:'habilidad',n:'naturaleza',i:'objeto',p:'puntos',m:'movimientos'},queFalta=x=>[...completaSet(x).du].map(k=>FALTA[k]);
// Los equipos guardados o mandados antes de existir «sc»: sin naturaleza ni puntos y con la primera habilidad de la lista, esa habilidad no la puso nadie
const sinDato=x=>P[x.s].a.length>1&&x.a===P[x.s].a[0]&&x.n==='Hardy'&&!x.p?.some(Boolean)?{...x,a:'',n:''}:x;
const repara=t=>{if(t.rev)return t;const e=t.borrador&&EQ.find(e=>e.id===t.borrador);if(t.borrador&&!e&&!equiposListos)return t;return {...t,rev:1,mons:t.mons.map(x=>{const j=e?e.m.findIndex(z=>z.s===x.s):-1;if(j<0||x.sc)return sinDato(x);const f=e.faltas[j]||[],y={...x};if(f.includes('habilidad')&&x.a===P[x.s].a[0])y.a='';if(f.includes('naturaleza')&&x.n==='Hardy')y.n='';if(f.includes('objeto')&&!x.i){y.formaPublicada=e.m[j].formaPublicada;y.sc='i'}return y})}};
const tipico=(s,i)=>{const L=S[s]?.s||[],o=i?L.find(x=>x.i===i):L[0];if(o)return {s,i:o.i,a:o.a,n:o.n,m:o.m,p:o.p};for(const e of M.equipos)for(const x of e.m)if(x.s===s&&x.m?.some(Boolean)&&(!i||x.i===i))return x;return null};
const supuesto=x=>{const y=limpio(x);if(y.p.some(v=>v))return y;const f=y.m.filter(k=>D.moves[k]?.c==='P').length,e=y.m.filter(k=>D.moves[k]?.c==='S').length;y.p=[0,0,0,0,0,0];if(f>=e)y.p[1]=32;else y.p[3]=32;if(NT[y.n][1]===5||y.n==='Hardy'&&forma(y).b[5]>=90)y.p[5]=32;else y.p[0]=32;return y};
const deMon=(s,i)=>supuesto(tipico(s,i)||(i?{s,i,n:'Hardy',m:mejores(s)}:tipico(s))||{s,n:'Hardy',m:mejores(s)});
const mejores=s=>{const m=P[s];return (m.m||[]).map(i=>D.mk[i]).filter(k=>D.moves[k].c!=='-'&&D.moves[k].p>=60&&D.moves[k].p<=120&&(!D.moves[k].q||D.moves[k].q>=85)).map(k=>[k,D.moves[k].p*(m.t.includes(D.moves[k].t)?1.5:1)*(D.moves[k].c==='P'?m.b[1]:m.b[3])]).sort((a,b)=>b[1]-a[1]).filter((v,i,a)=>a.findIndex(w=>D.moves[w[0]].t===D.moves[v[0]].t)===i).slice(0,4).map(v=>v[0])};
// ---------- cálculo ----------
const ob=a=>Object.fromEntries(K.map((k,i)=>[k,a[i]]));
const MULTI={scaleshot:[2,3,4,5],bulletseed:[2,3,4,5],iciclespear:[2,3,4,5],rockblast:[2,3,4,5],pinmissile:[2,3,4,5],furyattack:[2,3,4,5],furyswipes:[2,3,4,5],tailslap:[2,3,4,5],watershuriken:[2,3,4,5],bonerush:[2,3,4,5],armthrust:[2,3,4,5],doubleslap:[2,3,4,5],cometpunch:[2,3,4,5],spikecannon:[2,3,4,5],barrage:[2,3,4,5],populationbomb:[1,2,3,4,5,6,7,8,9,10],tripleaxel:[1,2,3],triplekick:[1,2,3]};
// Formas que cambian en pleno combate. filo: Aegislash en Forma Filo. heroe: Palafin ya transformado. tipo: el que tiene ahora (Mutatipo, Líbero, Anegar)
const formaViva=(m,q)=>m.n==='Aegislash'&&q.filo?P['Aegislash-Blade']:m.n==='Palafin'&&q.heroe?{...m,b:[100,160,97,106,87,100]}:m;
// habya: la subida de Descarga o Special Order ya está contada en «bo», y el motor no debe sumarla otra vez. ult: 1 si actúa el último, 0 si no (Cálculo Final)
const spk=(x,q={})=>{const f0=formaViva(forma(x,q.mg!==0),q),m=q.tipo?{...f0,t:[q.tipo]}:f0,n=m.n==='Aegislash'?'Aegislash-Shield':m.n==='Morpeko'&&q.voraz?'Morpeko-Hangry':m.n;const b=ob(m.b),h0=ha(x,q.mg!==0),hk=q.habya&&['download','specialorder'].includes(h0)||q.tipo&&['protean','libero'].includes(h0)||q.ult===0&&h0==='analytic'?'noability':h0,h=hk==='noability'?'No Ability':D.abil[hk]?.n,bo=q.bo||[0,0,0,0,0,0];const mh=stat(m,x,0);return new smogon.Pokemon(G(),n,{level:50,gender:x.sexo||'N',item:D.items[x.i]?.n,ability:h,abilityOn:hk==='slowstart'?!q.ab:!!q.ab||!!q.ult&&hk==='analytic',nature:x.n||'Hardy',evs:ob(x.p),boosts:{atk:bo[1],def:bo[2],spa:bo[3],spd:bo[4],spe:bo[5]},status:q.st||'',...(q.actual?{curHP:q.actual}:q.hp&&q.hp<100?{curHP:Math.max(1,Math.floor(mh*q.hp/100))}:{}),...(q.ca?{alliesFainted:q.ca}:{}),overrides:{name:n,types:m.t,baseStats:b,weightkg:m.w,abilities:{0:h}}})};
const sid=q=>({isHelpingHand:!!q.hh,isReflect:!!q.rf,isLightScreen:!!q.lz,isAuroraVeil:!!q.av,isTailwind:!!q.tw,isFriendGuard:!!q.fg,isSteelySpirit:!!q.ss,isCharge:!!q.cg,isPowerTrick:!!q.pt,isSR:!!q.sr,isSeeded:!!q.se,isSaltCured:!!q.sc,isProtected:!!q.pr,spikes:q.pu||0});
const intim=(x,q)=>{const h=ha(x,q.mg!==0);if(['clearbody','whitesmoke','fullmetalbody','hypercutter','innerfocus','owntempo','oblivious','scrappy','mirrorarmor'].includes(h)||x.i==='clearamulet')return q;const b=[...(q.bo||[0,0,0,0,0,0])];b[1]=Math.max(-6,Math.min(6,b[1]+(['defiant','contrary','guarddog'].includes(h)?1:-1)));return {...q,bo:b}};
const opg=(f,dir)=>({w:f.w,t:f.t,sg:f.sg,gr:f.gr,fa:f.fa,mr:f.mr,wr:f.wr,A:dir?f.A:f.B,B:dir?f.B:f.A});
// Condiciones que el motor no puede deducir de la ficha y el campo.
const doblesPotencia={
 stompingtantrum:'Falló mi movimiento anterior',temperflare:'Falló mi movimiento anterior',
 avalanche:'El objetivo me hizo daño este turno',assurance:'El objetivo ya recibió daño este turno',
 lashout:'Me bajaron una estadística este turno',round:'Otro Pokémon ya usó Canon este turno',
 ficklebeam:'Se activa el doble de potencia (30 %)',payback:'El objetivo ya actuó este turno',
 earthquake:'El objetivo está usando Excavar',surf:'El objetivo está usando Buceo',whirlpool:'El objetivo está usando Buceo'
};
const contadoresPotencia={
 lastrespects:['ca','Compañeros debilitados',3,50,50],
 ragefist:['recibidos','Golpes recibidos',6,50,50],
 spitup:['reservas','Usos de Reserva',3,0,100]
};
function potenciaElegida(k,q){
 const contador=contadoresPotencia[k];
 if(contador){
  const [campo,,max,base,paso]=contador;
  return base+paso*Math.min(max,Math.max(0,q[campo]||0))
 }
 return D.moves[k].p*(doblesPotencia[k]&&q[k]?2:1)
}
function ajustePotencia(k,q){
 if(k==='beatup'){
  const mons=D.mons.filter(m=>!m.of&&!m.bo).sort((a,b)=>a.e.localeCompare(b.e));
  return '<div class="box"><b>Paliza · compañeros en condiciones de atacar</b><p>El usuario ya cuenta. Añade solo compañeros sin debilitar y sin problemas de estado.</p>'+
   [0,1,2].map(i=>`<label>Compañero ${i+1}<select data-paliza="${i}"><option value="">Ninguno</option>${mons.map(m=>`<option value="${esc(m.n)}"${q.paliza?.[i]===m.n?' selected':''}>${esc(m.e)}</option>`).join('')}</select></label>`).join('')+'</div>'
 }
 const contador=contadoresPotencia[k];
 if(!contador&&!doblesPotencia[k])return '';
 const [campo,titulo,max,base,paso]=contador||[k,doblesPotencia[k],1,D.moves[k].p,D.moves[k].p];
 const opciones=Array.from({length:max+1},(_,n)=>{
  const texto=contador?n:n?'Sí':'No',potencia=base+n*paso;
  return `<option value="${n}"${(q[campo]??0)===n?' selected':''}>${texto} · ${potencia?'Potencia '+potencia:'Falla'}</option>`
 });
 if(k==='payback')opciones.unshift('<option value="">Según velocidad</option>');
 return `<label class="row"><b>${titulo}</b><select data-potencia="${campo}">${opciones.join('')}</select></label>`
}
function potDano(k,r){
 if(k==='tripleaxel'&&r)return 'Potencia '+[20,40,60].slice(0,Duelo.tiradas(r.danio).length).join(' + ');
 if(k==='spitup'&&r?.bp===0)return 'Sin Reserva · falla';
 return r?.bp!=null&&!MULTI[k]&&!POT[k]?'Potencia '+r.bp:pot(k)
}
// No se puede saber con lo que hay: devuelven el golpe recibido o debilitan de una vez si aciertan. «na» lo dice, para no enseñar un 0 falso
const SIN_CUENTA=/^(counter|mirrorcoat|metalburst|comeuppance|fissure|horndrill|sheercold|guillotine)$/,textoNa=k=>/^(fissure|horndrill|sheercold|guillotine)$/.test(k)?'Debilita de un golpe si acierta.':/^(bounce|fly|flyingpress|highjumpkick|jumpkick)$/.test(k)?'No se puede usar con Gravedad.':'Depende del golpe que haya recibido. No se puede calcular antes.';
const golpe=(a,d,k,f={},simple=false)=>{const v=D.moves[k];if(!v||v.c==='-')return null;try{const qd=f.B||{},phys=v.c==='P',carga1=(k==='electroshot'||k==='meteorbeam')&&f.A?.cargado&&f.A.bo;
 // Aegislash siempre ataca en Forma Filo. Con la carga ya hecha, el motor vuelve a sumar su +1: se le quita antes
 const qa={...f.A,filo:1,...(carga1?{bo:carga1.map((x,i)=>i===3?x-1:x)}:{})};
 const A=spk(a,phys&&qd.it&&ha(d,qd.mg!==0)==='intimidate'?intim(a,qa):qa),B=spk(d,qd),bp=potenciaElegida(k,qa);
 if(SIN_CUENTA.test(k)||f.gr&&/^(bounce|fly|flyingpress|highjumpkick|jumpkick)$/.test(k)){const ps=B.maxHP();return simple?{l:0,h:0,ps}:{k,na:1,lo:0,hi:0,l:0,h:0,ps,danio:0,rolls:[],ko:'',rc:[0,0],cu:[0,0]}}
 if(k==='spitup'&&!bp){
  const ps=B.maxHP();
  return simple?{l:0,h:0,ps}:{k,lo:0,hi:0,l:0,h:0,ps,bp,danio:0,rolls:[]}
 }
 // En Paliza cada participante aporta su Ataque base, pero el usuario ejecuta todos los golpes.
 const paliza=k==='beatup'?[forma(a,qa.mg!==0),...(qa.paliza||[]).map(n=>P[n]).filter(Boolean)].map(m=>5+Math.floor(m.b[1]/10)):null;
 const ov=bp?{basePower:bp,type:v.t,category:phys?'Physical':'Special'}:{type:v.t,category:phys?'Physical':'Special'};if(f.uno)ov.target='normal';
 // Con orden manual no se debe aplicar además el modificador automático del motor.
 if(k==='lashout'||k==='payback'&&qa.payback!=null)ov.name=v.e;
 const mitad=k==='superfang',esfuerzo=k==='endeavor';if(mitad||esfuerzo)ov.basePower=1;
 const calcular=(pot,veces=qa.hi)=>smogon.calculate(G(),A,B,new smogon.Move(G(),v.n,{isCrit:!!qa.cr,ability:A.ability,item:A.item,...(MULTI[k]&&veces?{hits:Math.min(veces,MULTI[k].at(-1))}:{}),overrides:pot?{...ov,basePower:pot}:ov}),new smogon.Field({gameType:f.sg?'Singles':'Doubles',weather:f.w||undefined,terrain:f.t||undefined,isGravity:!!f.gr,isFairyAura:!!f.fa,isMagicRoom:!!f.mr,isWonderRoom:!!f.wr,attackerSide:{...sid(qa),isFireBoost:!!(qa.fuego||qa.ab&&ha(a,qa.mg!==0)==='flashfire')},defenderSide:sid(qd)}));
 // «rango»: de cuántos golpes a cuántos puede dar. Encadenado siempre da el máximo y Dado Trucado, de 4 en adelante
 const M_=f.rango&&!qa.hi&&MULTI[k],veces=M_&&(A.ability==='Skill Link'?[M_.at(-1)]:a.i==='loadeddice'?M_.filter(n=>n>3):M_),r=calcular(paliza?.[0],veces?.at(-1)||qa.hi);
 // El Disfraz de Mimikyu para el primer impacto: solo pierde 1/8
 const tapa=x=>{if(!qd.disfraz||A.ability==='Mold Breaker'||!x.range()[1])return x;const t=Math.floor(B.maxHP()/8),g=Duelo.tiradas(x.damage);x.damage=g.length>1?[Array(16).fill(t),...g.slice(1)]:t;return x};
 if((mitad||esfuerzo)&&r.range()[1])r.damage=mitad?Math.max(1,Math.floor(B.curHP()/2)):Math.max(0,B.curHP()-A.curHP());
 if(paliza?.length>1)r.damage=paliza.map((p,i)=>Duelo.tiradas((i?calcular(p):r).damage)[0]);
 // Amor Filial no repite los ataques de carga ni las explosiones. Con Humedad en el que recibe, nada explota
 if(A.ability==='Parental Bond'&&/^(solarbeam|solarblade|dig|dive|fly|bounce|phantomforce|skullbash|skyattack|meteorbeam|electroshot|explosion|selfdestruct|mistyexplosion|futuresight|rollout)$/.test(k)&&Array.isArray(r.damage?.[0]))r.damage=r.damage[0];
 if(B.ability==='Damp'&&A.ability!=='Mold Breaker'&&/^(explosion|selfdestruct|mistyexplosion)$/.test(k))r.damage=0;
 if(k==='dragondarts'&&f.dos&&Array.isArray(r.damage?.[0]))r.damage=r.damage[0];   // con dos rivales en pie, un impacto a cada uno
 tapa(r);const menos=veces?.length>1&&tapa(calcular(undefined,veces[0]));
 const [lo0,hi]=r.range(),lo=menos?menos.range()[0]:lo0,h=B.maxHP();if(simple)return {l:lo,h:hi,ps:h};let ko='',rc,cu;try{ko=hi?r.kochance():'';rc=r.recoil('%').recoil;cu=r.recovery().recovery}catch{}
 const dm=r.damage,ro=Array.isArray(dm)&&dm.length===16&&!Array.isArray(dm[0])?dm:[];
 return {k,...(veces?{golpes:[veces[0],veces.at(-1)],con:n=>{const x=n===veces.at(-1)?r:tapa(calcular(undefined,n)),[l,h]=x.range();return {l,h,danio:x.damage}}}:{}),bp:paliza?paliza.join(" + "):r.rawDesc.moveBP??(bp||undefined),lo:lo/h*100,hi:hi/h*100,l:lo,h:hi,ps:h,danio:dm,ko,rolls:ro,rc:[].concat(rc||0,0).slice(0,2).map(Number),cu:[].concat(cu||0,0).slice(0,2)}}catch(e){return null}};
const koTxt=r=>{if(!r||!r.hi)return 'No hace daño';const c=r.ko;if(!c||!c.n||c.n>1&&c.chance>0&&c.chance<.0005)return c?.n?`KO posible en ${c.n} golpes`:'Necesita muchos golpes';const g=c.n===1?'1 golpe':c.n+' golpes';return c.chance>=1?`KO seguro en ${g}`:c.chance?`${(c.chance*100).toFixed(c.chance<.1?1:0)}% de KO en ${g}`:`KO posible en ${g}`};
const mejorG=(a,d)=>a.m.map(k=>golpe(a,d,k)).filter(r=>r&&r.hi).sort((x,y)=>y.hi-x.hi)[0];
// ---------- guardado ----------
const col=n=>db.collection(n==='teams'?'data/users/'+uid:'data/users/'+uid+'/lists/combates');
let aviso='';
// Los combates van al almacén de partidas (storage-partidas.js); los equipos siguen en localStorage y se apunta cuándo cambiaron para guardar su versión
async function guarda(n,o){if(n==='teams'){const i=teams.findIndex(x=>x.id===o.id);i<0?teams.unshift(o):teams[i]=o;const okLocal=ls.s(n,teams),avisoLocal=$('#eq .estadoLocal');
 if(avisoLocal&&o.id===cur()?.id)avisoLocal.textContent=okLocal?Orden.t('guardado'):tr(NO_GUARDA);
 ls.s('ver-pend',{...ls.g('ver-pend',{}),[o.id]:Date.now()})}else try{const {ver,...f}=o;await Partidas.apunta(f,{equipos:teams,ver})}catch(e){aviso=Almacen.aviso||'No se ha podido guardar el combate.';pie();toast(aviso);return}const pe=ls.g('pend',[]).filter(x=>x!==o.id);ls.s('pend',[...pe,o.id]);if(db)try{await col(n).doc(o.id).set(JSON.parse(JSON.stringify(o)));ls.s('pend',ls.g('pend',[]).filter(x=>x!==o.id));aviso=''}catch(e){aviso='No se ha podido guardar en la nube. Sigue guardado en este dispositivo.'}pie()}
async function borra(n,id){if(n==='teams'){teams=teams.filter(x=>x.id!==id);ls.s(n,teams)}if(db)try{await col(n).doc(id).delete()}catch(e){aviso='No se ha podido borrar en la nube.';pie()}}
const tq={};const cur=()=>teams.find(t=>t.id===U.team)||teams[0];
const fecha=t=>new Date(t).toLocaleDateString(loc(),{day:'numeric',month:'short'});
const fd=s=>{const [y,m,d]=s.split('-');return new Date(+y,m-1,+d).toLocaleDateString(loc(),{day:'numeric',month:'short'})};
// ---------- ventanas ----------
$('#pc').onclick=()=>$('#pick').close();
const nk=(...a)=>a.join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const opMon=()=>{const u=M.uso.map(x=>{const m=P[x[0]];return m.of||m.n});const base=D.mons.filter(m=>!m.of&&!m.bo);return base.sort((a,b)=>{const i=u.indexOf(a.n),j=u.indexOf(b.n);return (i<0?99:i)-(j<0?99:j)||a.e.localeCompare(b.e)}).map(m=>({v:m.n,mon:m.n,k:nk(m.e,m.n,m.es||'',...m.t.map(t=>TY[t][0])),h:`${ficha(m,38)}<span>${esc(m.e)}<small class="tps">${m.t.map(t=>`<span>${imT(t)}${TY[t][0]}</span>`).join('')}</small></span>`}))};

// Colección local. Se filtra por la regulación activa cada vez que se muestra.
// ---------- buscar Pokémon por movimiento, habilidad o tipo ----------
// Una etiqueta es {c:'m' movimiento, 'a' habilidad o 't' tipo, v: clave, n: nombre}. Las megas cuentan con su Pokémon.
const familia=s=>[P[s],...D.mons.filter(m=>m.of===s)];
const lleva=(s,e)=>e.c==='m'?P[s].m.includes(D.mk.indexOf(e.v)):familia(s).some(m=>(e.c==='a'?m.a:m.t).includes(e.v));
const etiqueta=(c,v)=>({c,v,n:c==='t'?TY[v][0]:c==='a'?hab(v):mov(v)});
function etiquetas(z){
 z=nk(z).trim();if(z.length<3)return [];
 const de=(c,O)=>Object.keys(O).filter(v=>nk(c==='t'?TY[v][0]:O[v].e,O[v].n||'',O[v].es||'').includes(z)).map(v=>etiqueta(c,v));
 return [...de('t',TY),...de('a',D.abil),...de('m',D.moves)].map(e=>({...e,r:nk(e.n)===z?0:nk(e.n).startsWith(z)?1:2})).sort((a,b)=>a.r-b.r).filter(e=>D.mons.some(m=>!m.of&&!m.bo&&lleva(m.n,e))).slice(0,6)
}
const etiH=e=>(e.c==='t'?imT(e.v):e.c==='m'?cati(D.moves[e.v].c):'')+`<span data-nt>${esc(e.n)}</span>`;
const usoDe=s=>Math.max(0,...M.uso.filter(u=>bas(u[0])===s).map(u=>u[1])),suma=b=>b.reduce((x,y)=>x+y,0);
const ORDEN4=[['uso','Más usados'],['nombre','Nombre'],['total','Total de estadísticas'],['vel','Velocidad']];
// Se cuelga debajo de un cuadro de texto. «cambia» vuelve a pintar la lista y «filtra» se la da ya filtrada y en orden
function filtroMon(input,cambia,{orden=true}={}){
 const caja=document.createElement('div'),F=[];let por='uso',sug=[];caja.className='filtroMon';input.after(caja);
 const igual=e=>f=>f.c===e.c&&f.v===e.v,pinta=()=>{sug=etiquetas(input.value).filter(e=>!F.some(igual(e)));
  caja.innerHTML=(orden?`<select aria-label="Ordenar por">${ORDEN4.map(([k,n])=>`<option value="${k}"${k===por?' selected':''}>${n}</option>`).join('')}</select>`:'')+F.map((e,i)=>`<button type="button" class="eti4" data-quita="${i}" aria-label="${V_(esc(e.n))}: quitar filtro">${etiH(e)}<b aria-hidden="true">✕</b></button>`).join('')+sug.map((e,i)=>`<button type="button" class="sug4" data-pon="${i}" aria-label="Filtrar por ${V_(esc(e.n))}"><b aria-hidden="true">+</b>${etiH(e)}</button>`).join('');
  if(orden)$('select',caja).onchange=e=>{por=e.target.value;cambia()}};
 const alterna=e=>{const i=F.findIndex(igual(e));i<0?F.push(e):F.splice(i,1);pinta();cambia()};
 caja.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const e=b.dataset.pon?sug[b.dataset.pon]:F[b.dataset.quita];if(b.dataset.pon)input.value='';alterna(e);if(matchMedia('(pointer:fine)').matches)input.focus()};
 pinta();
 return {pinta,alterna,F,get por(){return por},
  dato:s=>{const m=P[s],u=usoDe(s);return por==='total'?suma(m.b):por==='vel'?m.b[5]:u?Math.round(u)+'%':''},
  // Si nada se llama como lo escrito pero sí es un movimiento o una habilidad, se enseñan los que lo tienen
  filtra(L,texto=o=>{const z=nk(input.value).trim();return !z||o.k.includes(z)}){
   const base=L.filter(o=>!o.mon||F.every(e=>lleva(o.mon,e))),r=base.filter(texto),l=!r.length&&sug.length?base.filter(o=>o.mon&&lleva(o.mon,sug[0])):r;
   return por==='uso'?l:[...l].sort((a,b)=>por==='nombre'?P[a.mon].e.localeCompare(P[b.mon].e,loc()):por==='total'?suma(P[b.mon].b)-suma(P[a.mon].b):P[b.mon].b[5]-P[a.mon].b[5])
  }}
}
const clave4=k=>'creador-'+M.reg+'-'+k;
function lista4(k){
 if(k==='caja')return Caja.especies();// la caja va aparte, sin depender de la regulación
 const l=ls.g(clave4(k),[]);
 return Array.isArray(l)?l.filter(x=>typeof x==='string'):[]
}
function alterna4(k,id){
 const l=new Set(lista4(k));
 if(l.has(id))l.delete(id);else l.add(id);
 ls.s(clave4(k),[...l]);return l.has(id)
}
function estrella4(k,id){
 const marcado=lista4(k).includes(id);
 return `<button type="button" class="estrella4" data-favorito="${k}" data-clave="${esc(id)}" aria-pressed="${marcado}">${marcado?'★ En favoritos':'☆ Guardar favorito'}</button>`
}
// Una sola búsqueda para la navegación, el catálogo y los equipos locales.
function rotuloBusqueda(){
 const i=IDI.findIndex(([l])=>l===LG);
 const texto=['Pokémon, equipo o sección','Pokémon, team or section','ポケモン・チーム・ページ','Pokémon, time ou seção','Pokémon, squadra o sezione','Pokémon, équipe ou rubrique','Pokémon, Team oder Bereich','포켓몬, 팀 또는 메뉴','寶可夢、隊伍或頁面'][i]||'Pokémon';
 $('#nombre4').placeholder=texto;
 for(const id of ['#nombre4','#m-lupa'])$(id).setAttribute('aria-label',tr('Buscar')+' · '+texto)
}
const claveBusqueda=s=>nk(s).normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'');
const indiceRapido=new WeakMap;
function destinos4(busqueda){
 const rutas={...TIT,partidas:'Analizar',inicio:'Inicio',copiar:'Comunidad',dano:'Daño',mios:VistaEC.t('mios'),caja:VistaEC.t('caja'),id:'Copiar por ID'};
 const acceso=(k,n)=>'<button data-atajo="'+k+'">'+esc(n)+'</button>';
 if(!busqueda){
  const atajos=['mios','copiar',CERRADOS?'practica':'combates','meta','dano'];
  return '<div class="destinos4" data-nt>'+atajos.filter(k=>k!==U.tab).map(k=>acceso(k,k==='meta'?'Meta':tr(rutas[k]))).join('')+'</div>'
 }
 const secciones=[];
 for(const [k,n] of Object.entries(rutas)){
  if(['combate','panel','tablas'].includes(k)||(CERRADOS?k==='combates':k==='practica'))continue;
  const nombre=k==='meta'?'Meta':tr(n);
  const claves=[nombre,k==='meta'?'Meta':tr(TIT[k]||''),k==='equipo'?tr('Equipo'):'',k==='copiar'?tr('Ver equipos'):'',k==='copiar'&&LG==='es'?'copiar':''].map(claveBusqueda);
  if(claves.some(x=>x.includes(busqueda)))secciones.push({k,nombre,orden:claves.includes(busqueda)?0:claves.some(x=>x.startsWith(busqueda))?1:2})
 }
 const seccion=secciones.sort((a,b)=>a.orden-b.orden).slice(0,5).map(({k,nombre})=>acceso(k,nombre));
 const propios=teams.filter(t=>claveBusqueda(nombrePropio(t)).includes(busqueda)||claveBusqueda(t.codigo||'')===busqueda);
 const resultado=propios.slice(0,4).map(t=>'<button data-propio="'+esc(t.id)+'">'+esc(nombrePropio(t))+'</button>');
 if(propios.length>4)resultado.push('<button data-atajo="lista">'+esc(tr('Ver todos'))+'</button>');
 const comunidad=[];
 if(busqueda.length>=2){
  for(const e of M.equipos){
   let clave=indiceRapido.get(e);
   if(!clave){
    clave=[e.codigo,e.autor,e.nombre,e.nombre_en].filter(Boolean).map(claveBusqueda).join('|');
    indiceRapido.set(e,clave)
   }
   if(!clave.includes(busqueda))continue;
   comunidad.push('<button data-copia4="'+esc(e.id)+'">'+esc(LG==='es'?txe(e,'nombre')||e.autor:e.autor||e.m.slice(0,3).map(nomx).join(' · '))+(e.codigo?' · '+esc(e.codigo):'')+'</button>');
   if(comunidad.length===4)break
  }
 }
 if(comunidad.length===4)comunidad[3]=acceso('catalogo',tr('Ver todos'));
 const grupo=(titulo,l)=>!l.length?'':'<div class="destinos4" data-nt><b>'+esc(titulo)+'</b>'+l.join('')+'</div>';
 return (seccion.length?'<div class="destinos4" data-nt>'+seccion.join('')+'</div>':'')+grupo(VistaEC.t('mios'),resultado)+grupo(tr('Comunidad'),comunidad)
}
function atajo4(k){
 const filtro=$('#nombre4').value;
 if(k==='catalogo'){U.pa='';U.fc={...filtrosVacios(),bus:filtro.trim()};return ir('copiar')}
 if(['mios','caja','id','lista'].includes(k)){
  buscaM();
  if(k==='caja')return miCaja4();
  if(k==='id')return copiaId();
  return selector5(false,k==='lista'?filtro:'')
 }
 ir(k)
}

function verMon4(s){
 const q=claveBusqueda($('#nombre4').value.trim());
 const formas=[P[s],...D.mons.filter(m=>m.of===s)];
 const i=formas.findIndex(m=>[m.n,m.e,m.es].some(n=>n&&claveBusqueda(n)===q));
 U.px=s;U.pq='';U.fx=i>0?[s,i]:null;ir('pokedex')
}
function panel4(modo){
 const z=$('#panel4'),q=nk($('#nombre4').value.trim()),fav=modo==='fav';
 z.hidden=!modo;$('#fav4').setAttribute('aria-expanded',fav);
 if(!modo)return;
 const mis=lista4('mon'),favs=new Set(lista4('equipo')),catalogo=new Set(lista4('catalogo'));
 const propios=fav?teams.filter(t=>favs.has(t.id)):[],copias=fav?M.equipos.filter(e=>catalogo.has(e.id)):[];
 const normal4=claveBusqueda;
 const busqueda=normal4(q);
 const nombres=new Map;
 for(const m of D.mons){
  const k=m.of||m.n;if(!nombres.has(k))nombres.set(k,[]);
  nombres.get(k).push(...[m.e,m.n,m.es].filter(Boolean).map(normal4))
 }
 const mon=!fav&&!busqueda?[]:opMon().filter(a=>fav?mis.includes(a.v):busqueda&&nombres.get(a.v)?.some(n=>n.includes(busqueda)));
 if(!fav){
  const rango=a=>nombres.get(a.v).includes(busqueda)?2:nombres.get(a.v).some(n=>n.startsWith(busqueda))?1:0;
  mon.sort((a,b)=>rango(b)-rango(a))
 }
 const por=!fav&&busqueda&&!mon.length&&etiquetas($('#nombre4').value)[0];if(por)mon.push(...opMon().filter(a=>lleva(a.v,por)));z.dataset.por=por?1:'';
 const extras=fav?'':destinos4(busqueda);
 const exacto=mon.length&&!por&&nombres.get(mon[0].v).includes(busqueda);
 z.innerHTML=`<div class="row"><b class="x">${extras?tr('Buscar'):fav?'Favoritos de este navegador':por?(por.c==='t'?'Son de tipo':por.c==='a'?'Tienen la habilidad':'Aprenden')+` <span data-nt>${esc(por.n)}</span> · ${mon.length}`:'Elige un Pokémon'}</b><button id="ocultar4">Cerrar</button></div>
 ${fav?`<h3>Equipos</h3>${propios.map(t=>`<button data-propio="${esc(t.id)}">${esc(nombrePropio(t))}</button>`).join('')}${copias.map(e=>`<button data-copia4="${esc(e.id)}">${esc(e.nombre)} · Catálogo</button>`).join('')}${!propios.length&&!copias.length?'<p>Pulsa ☆ en tu equipo o en una ficha de Comunidad.</p>':''}<h3>Pokémon</h3>`:''}
 ${exacto?'':extras}
 <div class="result4">${mon.slice(0,fav?mon.length:12).map(a=>`<button data-mon4="${esc(a.v)}">${a.h}</button>`).join('')||(extras?'':`<p>${fav?'Pulsa ☆ en la ficha de un Pokémon para guardarlo.':'No lo encuentro en esta regulación.'}</p>`)}</div>${exacto?extras:''}`;
 $('#ocultar4').onclick=()=>document.body.classList.contains('busca-on')?buscaM():panel4();
 $$('[data-atajo]',z).forEach(b=>b.onclick=()=>atajo4(b.dataset.atajo));
 $$('[data-mon4]',z).forEach(b=>b.onclick=()=>verMon4(b.dataset.mon4));
 $$('[data-propio]',z).forEach(b=>b.onclick=()=>{U.team=b.dataset.propio;ls.s('team',U.team);ir('equipo')});
 $$('[data-copia4]',z).forEach(b=>b.onclick=()=>{buscaM();verEq(b.dataset.copia4)})
}
function iniciar4(){
 const q=$('#nombre4');
 $('#barra4').hidden=false;rotuloBusqueda();
 $('#busca4').onsubmit=e=>{e.preventDefault();if(!q.value.trim()){q.focus();return}panel4('buscar');if(!$('#panel4').dataset.por){const b=$('#panel4 [data-atajo]');(b&&claveBusqueda(b.textContent)===claveBusqueda(q.value)?b:$('#panel4 [data-mon4]')||$('#panel4 .destinos4 button'))?.click()}};
 q.oninput=()=>panel4('buscar');
 q.onfocus=()=>{if(!q.value)panel4('buscar')};
 q.onkeydown=e=>{if(e.key==='Escape')panel4()};
 $('#fav4').onclick=()=>{q.value='';panel4($('#fav4').getAttribute('aria-expanded')==='true'?null:'fav')};
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-favorito]');
  if(b){
   const {favorito:k,clave:id}=b.dataset,ok=alterna4(k,id);
   b.setAttribute('aria-pressed',ok);b.textContent=ok?'★ En favoritos':'☆ Guardar favorito';
   if($('#fav4').getAttribute('aria-expanded')==='true')panel4('fav')
  }else if(!ev.target.closest('#barra4,#m-acc,dialog'))document.body.classList.contains('busca-on')?buscaM():panel4()
 })
}
const equipos4=s=>M.equipos.filter(e=>!e.repe&&e.m.some(x=>x.s===s)).sort((a,b)=>(a.puesto||999)-(b.puesto||999)||(b.fecha||'').localeCompare(a.fecha||''));
function resultados4(s){
 const eq=equipos4(s);
 const nombres=[P[s].e,P[s].n,P[s].es].filter(Boolean).map(n=>nk(n).replace(/[^a-z0-9]+/g,' ').trim()).filter(Boolean);
 const videos=VID.filter(v=>{
  const texto=' '+nk(v.titulo,v.titulo_en,...(Array.isArray(v.pokemon)?v.pokemon:[])).replace(/[^a-z0-9]+/g,' ')+' ';
  return nombres.some(n=>texto.includes(' '+n+' '))
 });
 return `<div class="row">${estrella4('mon',s)}<button id="cajaDex4" aria-pressed="${lista4('caja').includes(s)}">${lista4('caja').includes(s)?'✓ En mi caja':'Añadir a mi caja'}</button><button id="enfrentar5">Comparar</button><button class="go" id="x-d">Calcular su daño</button></div>
 <div class="resumen4">${explica4(s)}</div>
 <details class="box"><summary>Equipos con ${esc(nom(s))} · ${eq.length}</summary><div class="grid">${eq.slice(0,3).map(carta).join('')||'Equipos pendientes.'}</div>${eq.length>3?'<button id="todos4">Ver todos en Comunidad</button>':''}</details>
 <details class="box"><summary>Vídeos · ${videos.length}</summary><div class="grid">${videos.map(vidH).join('')||'Vídeos pendientes.'}</div></details>`
}
function explica4(s){
 const o=frecuentes4(s)[0];
 if(!o)return '<p>Set pendiente. Revisa los movimientos y los puntos antes de jugar.</p>';
 const x=aSet(s,o),p=o.p||[],fis=o.m.filter(k=>D.moves[k]?.c==='P').length,esp=o.m.filter(k=>D.moves[k]?.c==='S').length;
 const plan=o.m.includes('tailwind')?'Viento Afín ayuda a tu equipo a moverse antes.':o.m.includes('trickroom')?'Espacio Raro hace que los lentos actúen antes.':o.m.includes('fakeout')?'Sorpresa puede frenar a un rival en el primer turno de este Pokémon.':fis>esp?'Sus ataques son sobre todo físicos.':esp>fis?'Destaca por los ataques especiales.':'Combina movimientos de apoyo y combate.';
 const estimado=!o.pf||o.pf==='NCP'||!p.some(Boolean);
 return `<b>${o.k?'Set más visto · '+o.k+' '+(o.k===1?'equipo':'equipos'):'Set de referencia'}</b>
 <p>${esc(nomx(x))} · ${esc(obj(x.i))} · ${esc(hab(x.a))}</p><small>${o.m.filter(Boolean).map(k=>esc(mov(k))).join(' · ')}</small>
 <p>${plan}</p><small>${estimado?'Puntos estimados. Revísalos antes de entrenar.':'Puntos de '+V_(esc(FU(o.pf)))+'.'}</small>`
}
function equiposTop4(s){
 const eq=equipos4(s).slice(0,3);
 return `<details class="top4"><summary>Equipos destacados con ${V_(esc(nom(s)))}</summary>${eq.map(e=>`<div class="box"><b>${esc(e.nombre)}</b>${datos3(e)}${tarj(e.m,38)}${idB(e)}</div>`).join('')||'Equipos pendientes.'}</details>`
}
function botonesObjeto4(y){
 const piedras=D.mons.filter(m=>m.of===y.s&&m.st&&D.items[m.st]).map(m=>m.st);
 const lista=recoObj(y.s).filter(([k,v])=>!piedras.includes(k)&&(v||S[y.s]?.s.some(o=>o.i===k))).slice(0,4);
 const megas=piedras.length?`<div class="objetos4"><b>Megapiedras</b>${piedras.map(k=>`<button data-obj4="${esc(k)}" aria-pressed="${k===y.i}">${obI(k)}<small>${esc(mega(y.s,k).e)}</small></button>`).join('')}</div>`:'';
 return megas+(lista.length?`<div class="objetos4"><b>Objetos de sus sets</b>${lista.map(([k,v])=>`<button data-obj4="${esc(k)}" aria-pressed="${k===y.i}">${obI(k)}<small>${porque(y.s,k,v)}</small></button>`).join('')}</div>`:megas?'':'<small>Uso de objetos pendiente.</small>')
}

// Flecha de un extremo de la barra: un toque, un punto. El \uFE0E evita que el móvil la pinte como emoji
const flechaPt=(at,v,n,d)=>`<button type="button" class="flechaPt" ${at}="${v}" aria-label="${d<0?'Quitar punto de':'Sumar punto a'} ${V_(n)}"><span aria-hidden="true">${d<0?'◀':'▶'}\uFE0E</span></button>`;
function editor(x,done,quita,dan,enCaja,modo){const d=$('#dlg'),sabe=k=>{y.sc=(y.sc||'').replace(k,'')};let y=limpio(x),tab=dan?'stats':'objeto';const p=()=>{const m=forma(y),b=P[y.s],tot=y.p.reduce((a,c)=>a+c,0),mg=mega(y.s,y.i);
 const ob=`<div class="grid" style="grid-template-columns:1fr 1fr"><label>Pokémon<button id="e-s">${esc(b.e)}</button></label><label>Objeto<button id="e-i">${imO(y.i)}${esc(y.sc?.includes('i')?tr('Sin confirmar'):obj(y.i))}</button></label>
 <label>Habilidad<select id="e-a">${y.sc?.includes('a')?`<option value="" selected>≈ ${esc(hab(y.a))} · ${esc(tr('sin confirmar'))}</option>`:''}${b.a.map(a=>`<option value="${a}"${a===y.a&&!y.sc?.includes('a')?' selected':''}>${esc(hab(a))}</option>`).join('')}</select></label><label>Naturaleza<select id="e-n">${y.sc?.includes('n')?`<option value="" selected>${esc(tr('Sin confirmar'))}</option>`:''}${ntOrden().map(n=>`<option value="${n}"${n===y.n&&!y.sc?.includes('n')?' selected':''}>${ntx(n)}</option>`).join('')}</select></label></div>
 <small><span data-nt>${esc(D.abil[y.a]?.d||'')}</span>${mg?` <b>Al megaevolucionar, ${V_(esc(hab(mg.a[0])))}:</b> <span data-nt>${esc(D.abil[mg.a[0]]?.d||'')}</span>`:''}</small>`,mo=`<div class="grid" style="grid-template-columns:1fr 1fr;gap:8px">${y.m.map((k,i)=>`<button data-mv="${i}" style="line-height:1.25">${k?esc(mov(k))+'<br>'+tag(D.moves[k].t)+lin(k):'Elegir movimiento'}</button>`).join('')}</div>`,se=`${S[y.s]?.s.length?`<details ${y.m.some(Boolean)?'':'open'}><summary>Mejores sets de torneo</summary><div style="display:grid;gap:8px;padding-top:10px">${opSet(y.s,y.i)}</div></details>`:''}`,pu=`<div class="row"><h3 class="x">Estadísticas</h3><b id="total4" class="${tot>66?'err':''}">${tot} de 66</b></div><small>Repartes 66 puntos, 32 como máximo en cada estadística. El número grande es el valor final en combate.</small>
 <b style="font-size:14px;font-weight:600">Repartos rápidos</b><div class="row" style="margin-top:-6px">${[['Físico rápido',[2,32,0,0,0,32]],['Especial rápido',[2,0,0,32,0,32]],['Físico con PS',[32,32,2,0,0,0]],['Especial con PS',[32,0,2,32,0,0]]].map(r=>`<button data-rp="${r[1]}" style="font-size:14px">${r[0]}</button>`).join('')}</div>
 ${K.map((k,i)=>`<div class="pt"><span>${KE[i]}${marcaNaturaleza(y,i)}</span>${flechaPt('data-d',i+',-1',KE[i],-1)}<input type="range" id="e-p${i}" min="0" max="32" value="${y.p[i]}" aria-label="Puntos de ${V_(KE[i])}">${flechaPt('data-d',i+',1',KE[i],1)}<b>${stat(m,y,i)}<small style="display:block">${y.p[i]}</small></b></div>`).join('')}`,arr=d.open?d.scrollTop:0;
 $('#dl').innerHTML=`<div class="hd"><div class="row">${fx(y,48)}<div class="x">${dan?'<small>Editar estadísticas</small>':''}<h3>${esc(m.e)}</h3><div class="row" style="gap:4px">${m.t.map(tag).join('')}</div></div><button id="e-ok" style="background:var(--lima);color:#1d1530;font-weight:600">Listo</button></div></div>
 <div class="editor4">
 <div class="tabs4" role="group" aria-label="Editar Pokémon">${[['objeto','Objeto y habilidad'],['stats','Estadísticas'],['moves','Movimientos']].map(([k,n])=>`<button data-ed4="${k}" aria-pressed="${tab===k}">${n}</button>`).join('')}</div>
 <div data-panel4="objeto">${ob}${botonesObjeto4(y)}${estrella4('mon',y.s)}${equiposTop4(y.s)}</div>
 <div data-panel4="stats">${pu}<small id="limite4" role="status">${tot===66?'Has repartido los 66 puntos. Baja una barra para subir otra.':''}</small></div>
 <div data-panel4="moves">${mo}<p>Elige un movimiento para cambiarlo. Una prioridad mayor actúa antes.</p></div>
 <div class="resumen4">${explica4(y.s)}</div>${se}
 <div id="precio4">${precio3(y)}</div></div>
 <div class="row">${enCaja?'':'<button id="e-caja">Guardar en Mi caja</button>'}${quita?'<button class="lk" id="e-x">Quitar del equipo</button>':''}</div>`;d.scrollTop=arr;
 const cambia4=k=>{
  tab=k;$$('[data-panel4]',d).forEach(z=>z.hidden=z.dataset.panel4!==tab);
  $$('[data-ed4]',d).forEach(b=>b.setAttribute('aria-pressed',b.dataset.ed4===tab))
 };
 cambia4(tab);$$('[data-ed4]',d).forEach(b=>b.onclick=()=>{cambia4(b.dataset.ed4);d.scrollTop=0});
 $$('[data-obj4]',d).forEach(b=>b.onclick=()=>{y.i=b.dataset.obj4;sabe('i');p()});
 $('#e-ok').onclick=()=>{if(y.p.reduce((a,c)=>a+c,0)>66)return;d.close();done(y)};$('#e-s').onclick=()=>elige('Pokémon',modo?opMon().filter(o=>cabeModo(modo.liga,modo.otros,o.v)):opMon(),s=>{y=elegido4(s);p()});$('#e-i').onclick=()=>elige('Objeto',opObj(y.s),i=>{y.i=i;sabe('i');p()});
 $('#e-a').onchange=e=>{if(!e.target.value)return;y.a=e.target.value;sabe('a');p()};$('#e-n').onchange=e=>{if(!e.target.value)return;y.n=e.target.value;sabe('n');p()};$$('[data-mv]',d).forEach(b=>b.onclick=()=>elige('Movimiento',movimientosDisponibles(y),k=>{y.m[b.dataset.mv]=k;p()}));
 const pon=(i,v)=>{const r=66-y.p.reduce((a,c,j)=>a+(j===i?0:c),0);y.p[i]=Math.max(0,Math.min(32,r,v));const barra=$('#e-p'+i),valor=barra.parentElement.querySelector('b'),total=y.p.reduce((a,b)=>a+b,0);
 barra.value=y.p[i];valor.innerHTML=stat(forma(y),y,i)+'<small style="display:block">'+y.p[i]+'</small>';
 $('#total4').textContent=total+' de 66';$('#total4').classList.toggle('err',total>66);
 $('#limite4').textContent=total===66?'Has repartido los 66 puntos. Baja una barra para subir otra.':total===65?'1 punto libre.':(66-total)+' puntos libres.';
 const coste=$('#precio4'),campo=$('input',coste);
 const completo=campo.value===campo.max;
 campo.max=total;if(completo||+campo.value>total)campo.value=total;
 $('summary',coste).textContent='Entrenar a '+V_(nomx(y))+' · '+Catalogo.coste(total,y.m.filter(Boolean).length,0,0)+' PV en puntos y movimientos';
 campo.dispatchEvent(new Event('input',{bubbles:true}))
 };$$('[data-d]',d).forEach(b=>b.onclick=()=>{const [i,s]=b.dataset.d.split(',').map(Number);pon(i,y.p[i]+s)});K.forEach((k,i)=>$('#e-p'+i).oninput=e=>pon(i,+e.target.value));$$('[data-rp]',d).forEach(b=>b.onclick=()=>{y.p=b.dataset.rp.split(',').map(Number);const t=d.scrollTop;p();d.scrollTop=t});
 $$('[data-st]',d).forEach(b=>b.onclick=()=>{y={...aSet(y.s,S[y.s].s[b.dataset.st]),apodo:y.apodo,sexo:y.sexo,shiny:y.shiny};p();d.scrollTop=0});if(quita)$('#e-x').onclick=()=>{d.close();quita()};if($('#e-caja'))$('#e-caja').onclick=()=>guardaEnCaja(y)};p();if(!d.open)d.showModal();d.scrollTop=0}
function pregunta(t,si,cb){const d=$('#dlg');$('#dl').innerHTML=`<h3>${esc(t)}</h3><div class="row"><button class="x" id="dlg-n">Cancelar</button><button class="x" id="dlg-s" style="background:var(--mal);color:var(--bg)">${esc(si)}</button></div>`;$('#dlg-n').onclick=()=>d.close();$('#dlg-s').onclick=()=>{d.close();cb()};d.showModal()}
// ---------- piezas comunes ----------
const REPO='alexxdelgado11-ui/entrenador-champions';let WEB='https://entrenadorchampions.com/';
const FUERA=/^https?:$/.test(location.protocol)&&!/claude/i.test(location.hostname)&&!window.claude?.use;let BASE=FUERA?location.origin+location.pathname.replace(/index\.html$/,''):WEB;
const ciclo=temporada(window.NOVEDADES||{}),NV=ciclo.datos,PEND='pendiente';
// categorías: nombre y, de reserva, icono propio
const CAT={P:['Físico','#ff9a5c','<path d="M12 1.500l2.600 5.700 6-1.800-1.900 6 4.800 3.900-6 1.600.4 6.100L12 19.600 6.100 23l.4-6.100-6-1.600 4.800-3.900-1.900-6 6 1.800z"/>'],S:['Especial','#8fb4ff','<path fill-rule="evenodd" d="M12 1a11 11 0 1 0 .01 0zM12 3.600a8.400 8.400 0 1 1-.01 0zM12 6.200a5.800 5.800 0 1 0 .01 0zM12 8.800a3.200 3.200 0 1 1-.01 0z"/>'],'-':['Estado','#c9c3d6','<path d="M7 2l6 7H9.500v12h-5V9H1zM17 22l-6-7h3.500V3h5v12H23z"/>']};
const cati=c=>`<span class="cat" role="img" aria-label="${esc(tr(CAT[c][0]))}" title="${esc(tr(CAT[c][0]))}">${imagen('ca',[SD+'categories/'+({P:'Physical',S:'Special','-':'Status'})[c]+'.png',svgU(`<g fill="${CAT[c][1]}">${CAT[c][2]}</g>`)])}</span>`;
const catt=c=>`<span class="catt">${cati(c)}<span>${CAT[c][0]}</span></span>`;
const mvI=k=>D.moves[k]?`<span class="mvi">${cati(D.moves[k].c)}${esc(mov(k))}${prioridades(k)}</span>`:esc(k),obI=k=>k?`<span class="mvi">${imO(k)}${esc(obj(k))}</span>`:esc(tr('Sin objeto'));
const lin=k=>{const v=D.moves[k];return `<span class="lin">${prioridades(k)}${catt(v.c)}${v.c==='-'?'':`<span>${pot(k)}</span>`}<span>${v.q?`Precisión ${v.q}%`:'No falla'}</span></span>`};
const paisT=p=>`<span class="pa${p?'':' pe'}">${p?Catalogo.bandera(p)+esc(p):'País sin confirmar'}</span>`;
const PAISES=['Japón','Estados Unidos','Brasil','España','Italia','Francia','Alemania','Reino Unido','Corea del Sur','Taiwán','Latinoamérica'];
const LATAM=['México','Chile','Perú','Argentina','Colombia','Ecuador','Uruguay','Venezuela','Costa Rica','Guatemala','Panamá','Bolivia','Paraguay'];
const dePais=(p,f)=>!f||p===f||f==='Latinoamérica'&&LATAM.includes(p);
const selPais=(L,id='f-pa')=>`<label class="sp1">País<select id="${id}"><option value="">Todos los países</option>${[...new Set([...PAISES,...L.map(x=>x.pais).filter(Boolean).sort((a,b)=>a.localeCompare(b))])].map(p=>{const n=L.filter(x=>dePais(x.pais,p)).length;return `<option value="${esc(p)}"${U.pa===p?' selected':''}${n?'':' disabled'}>${esc(tr(p))}${n?` (${n})`:''}</option>`}).join('')}</select></label>`;

let toT=0;function toast(t,bt,fn){const z=$('#toast');z.innerHTML=`<span>${t}</span>${bt?`<button>${bt}</button>`:''}`;z.classList.add('on');clearTimeout(toT);toT=setTimeout(()=>z.classList.remove('on'),bt?9000:2600);if(bt)z.lastChild.onclick=()=>{z.classList.remove('on');fn()};const d=$('#dlg[open]')||$('dialog[open]');(d||document.body).append(z)}
async function alPorta(s,b,ok='Copiado'){try{await navigator.clipboard.writeText(s);if(b instanceof HTMLButtonElement){b.classList.add('copiado');setTimeout(()=>b.classList.remove('copiado'),1800)}toast(ok);return true}catch{const d=$('#dlg');$('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Cópialo a mano</h3><button id="z-c">Cerrar</button></div></div><p class="mut">Tu navegador no ha dejado copiarlo solo.</p><textarea id="z-t" readonly style="min-height:220px"></textarea>`;$('#z-t').value=s;$('#z-c').onclick=()=>d.close();if(!d.open)d.showModal();$('#z-t').select();return false}}
async function comparte(t,u,x){if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({title:t,text:x||t,url:u});return}catch(e){if(e.name==='AbortError')return false}alPorta(u,null,'Enlace copiado')}
// equipo metido en un enlace

// La versión privada se prepara antes de serializar o de dibujar.
function preparar5(t,oculto){
 return {name:t.name,sinPuntos:oculto,mons:t.mons.map(x=>({
  s:x.s,i:x.i,a:x.a,apodo:x.apodo,sexo:x.sexo,shiny:x.shiny,m:x.m.slice(),...(oculto?{}:{p:x.p.slice(),n:x.n})
 }))}
}
function compartir5(t){
 const d=$('#dlg'),z=$('#dl');
 z.innerHTML=`<div class="hd row"><h2 class="x">Compartir equipo</h2><button id="fin5">Cerrar</button></div>
 <div class="envio5"><h3>${esc(nombrePropio(t))}</h3>${tarj(t.mons,44)}
 <label><input id="privado5" type="checkbox" checked>Ocultar puntos y estadísticas</label>
 <small id="aviso5"></small>
 <button class="go" id="link5">Copiar enlace</button>
 <button id="crear5">Preparar imagen</button><div id="vista5" hidden></div>
 <p role="status" id="estado5"></p></div>`;
 const check=$('#privado5'),vista=$('#vista5'),estado=$('#estado5'),crear=$('#crear5');
 let version=0,url;
 function limpia(){
  version++;if(url)URL.revokeObjectURL(url);
  url=null;vista.hidden=true;vista.replaceChildren();crear.disabled=false;estado.textContent='';
  $('#aviso5',z).textContent=check.checked?'El enlace y la imagen omiten los puntos y la naturaleza. El nombre del equipo sigue visible.':'Se compartirán la naturaleza y el reparto de puntos de cada Pokémon.'
 }
 check.onchange=limpia;limpia();$('#fin5').onclick=()=>d.close();
 d.addEventListener('close',()=>{version++;if(url)URL.revokeObjectURL(url)},{once:true});
 $('#link5').onclick=async()=>{
  const copia=preparar5(t,check.checked),n=version;
  if(await alPorta(enlaceT(copia),null,'Enlace copiado')&&n===version)estado.textContent=copia.sinPuntos?'Enlace copiado sin puntos ni naturaleza.':'Enlace completo copiado.'
 };
 crear.onclick=async()=>{
  limpia();const n=version,oculto=check.checked,canvas=document.createElement('canvas');
  crear.disabled=true;estado.textContent='Preparando la imagen…';
  try{
   const miembros=preparar5(t,oculto).mons.map(x=>{
    const m=forma(x);
    return {nombre:m.e,tipos:m.t.map(k=>TY[k][0]).join(' · '),color:TY[m.t[0]][1],
     url:fotos(m).find(u=>u.includes('/other/home/'))||fotos(m)[0],objeto:x.i?obj(x.i):'Sin objeto',habilidad:hab(x.a),
     movimientos:x.m.map(k=>k?mov(k):'Pendiente'),
     ...(oculto?{}:{reparto:NT[x.n][0]+' · '+(x.p.some(Boolean)?x.p.map((p,i)=>p?p+' '+KE[i]:'').filter(Boolean).join(' · '):'Puntos pendientes')})}
   });
   const blob=await Navegar5.dibujar(canvas,{nombre:t.name,reg:M.reg,miembros,oculto});
   if(version!==n||!vista.isConnected)return;
   url=URL.createObjectURL(blob);
   const guardar=document.createElement('a');guardar.href=url;guardar.download='equipo-champions.png';guardar.className='bt v';guardar.textContent='Descargar imagen PNG';
   const img=new Image();img.src=url;img.alt='Vista previa de '+t.name;
   vista.append(img,guardar);
   const archivo=new File([blob],guardar.download,{type:'image/png'});
   if(navigator.share&&navigator.canShare?.({files:[archivo]})){
    const boton=document.createElement('button');boton.textContent='Compartir imagen';
    boton.onclick=async()=>{try{await navigator.share({files:[archivo]})}catch(e){if(e.name!=='AbortError')estado.textContent='Descarga la imagen para compartirla.'}};
    vista.append(boton)
   }
   estado.textContent=oculto?'Imagen sin puntos ni naturaleza.':'Imagen con el reparto de puntos.';
   vista.hidden=false;guardar.scrollIntoView({block:'nearest'})
  }catch{if(n===version)estado.textContent='No se pudo crear la imagen. Puedes compartir el enlace.'}
  finally{if(n===version)crear.disabled=false}
 };
 d.showModal();d.scrollTop=0
}

const codifica=t=>'e='+[encodeURIComponent(t.name).replace(/[~_]/g,'-'),...t.mons.map(x=>[encodeURIComponent(x.s),x.i||(x.sc?.includes('i')?'?':''),x.sc?.includes('a')?'':x.a,t.sinPuntos?'!':x.sc?.includes('n')?'':x.n,x.m.filter(Boolean).join('-'),!t.sinPuntos&&x.p.some(Boolean)?x.p.join('-'):'',...(x.apodo||x.sexo||x.shiny?[encodeURIComponent(x.apodo||'').replace(/_/g,'%5F').replace(/~/g,'%7E'),x.sexo||'',x.shiny?'1':'']:[])].join('~'))].join('_');
const descodifica=h=>{try{const [n,...L]=h.slice(2).split('_'),vis=new Set;const mons=L.slice(0,6).map(z=>{const [s,i,a,na,m,p,ap,sexo,br]=z.split('~'),q=decodeURIComponent(s);if(!P[q]||P[q].of||vis.has(q))return null;vis.add(q);return limpio({apodo:decodeURIComponent(ap||""),sexo,shiny:br==="1",...sinDato({s:q,a:P[q].a.includes(a)?a:'',n:na,p:p?[1]:null}),i:D.items[i]?i:'',...(i==='?'?{sc:'i'}:{}),m:(m||'').split('-').filter(k=>D.moves[k]&&P[q].m.includes(D.mk.indexOf(k))),p:p?p.split('-').slice(0,6).map(Number):null})}).filter(Boolean);return mons.length?{sinPuntos:L.some(z=>z.split('~')[3]==='!'),name:decodeURIComponent(n).slice(0,40)||'Equipo compartido',mons}:null}catch{return null}};
const enlaceT=t=>BASE+'#'+codifica(t);
function recibe(h){const t=descodifica(h),d=$('#dlg');try{history.replaceState(null,'',rutaURL()+'#equipo')}catch{}if(!t){toast('Ese enlace no trae ningún equipo.');return}$('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Te han pasado un equipo</h3><button id="z-c">Cerrar</button></div></div><h2 class="chi" data-nt>${esc(nombrePropio(t))}</h2>${tarj(t.mons,56)}<button class="go" id="z-g">Guardar en mis equipos</button><button id="z-t">Copiar en texto</button>${t.sinPuntos?'<p>El autor ocultó los puntos y la naturaleza. Al guardar, puedes elegir los tuyos.</p>':''}${t.mons.map(x=>setL(x,t.sinPuntos?['naturaleza']:[])).join('')}`;d.classList.add('an');$('#z-c').onclick=()=>d.close();$('#z-g').onclick=()=>{d.close();nuevoEq(t.name,t.mons)};$('#z-t').onclick=()=>alPorta(t.sinPuntos?sdTxt(t).replace(/^.* Nature\n/gm,''):sdTxt(t));d.showModal();d.scrollTop=0}
// ---------- leer equipos en texto ----------
const IXM=new Map,ixm=O=>{let m=IXM.get(O);if(!m){m=new Map;for(const k in O){const v=O[k];for(const n of [v.n,v.es,v.e,k])if(n){const z=nk(n).trim();m.has(z)||m.set(z,k);const y=z.replace(/[^a-z0-9]/g,'');m.has(y)||m.set(y,k)}}IXM.set(O,m)}return m};
const kde=(O,n)=>{const z=nk(n||'').trim(),m=ixm(O);return z&&(m.get(z)||m.get(z.replace(/[^a-z0-9]/g,'')))||''};
let IXP=null;const busca=n=>{if(!n)return null;if(!IXP){IXP=new Map;D.mons.forEach(m=>[m.n,m.es,m.e].forEach(x=>{if(x)for(const z of [nk(x).trim(),nk(x).replace(/[^a-z0-9]/g,'')])IXP.has(z)||IXP.set(z,m)}))}const z=nk(n).trim();let m=IXP.get(z)||IXP.get(z.replace(/[^a-z0-9]/g,''));if(!m){const q=z.replace(/^mega[ -]/,'').replace(/[ -](mega|gmax).*$/,'').split(' ')[0];m=IXP.get(q)||D.mons.find(m=>!m.of&&nk(m.e).split(' ')[0]===q)}return m?(m.of||m.n):null};
function leeSD(t){const L=[],fuera=[],raros=[];for(const b of t.replace(/\r/g,'').split(/\n\s*\n/)){const l=b.split('\n').map(x=>x.trim()).filter(Boolean);if(!l[0]||/^===/.test(l[0])&&l.length<2)continue;if(/^===/.test(l[0]))l.shift();const [h,i]=l[0].split(/\s+@\s+/);let n=h.replace(/\((M|F)\)\s*$/,'').trim();const p=n.match(/\(([^)]+)\)\s*$/);if(p&&busca(p[1]))n=p[1];const s=busca(n);if(!s){if(l.some(x=>/^(-|Ability|EVs)/.test(x)))fuera.push(n);continue}
  if(i&&!kde(D.items,i))raros.push(i.trim());const a=l.find(x=>/^(Ability|Habilidad):/i.test(x))?.split(':')[1].trim(),na=l.find(x=>/Nature$/i.test(x))?.split(' ')[0],ev=l.find(x=>/^EVs:/i.test(x)),p6=[0,0,0,0,0,0];if(ev)ev.slice(4).split('/').forEach(x=>{const [v,k]=x.trim().split(/\s+/),j=['hp','atk','def','spa','spd','spe'].indexOf((k||'').toLowerCase());if(j>=0)p6[j]=+v||0});const vj=p6.some(v=>v>32);
  const mv=l.filter(x=>x[0]==='-').map(x=>x.slice(1).trim().split(' / ')[0]);mv.forEach(x=>{const k=kde(D.moves,x);if(!k||!P[s].m.includes(D.mk.indexOf(k)))raros.push(`${nom(s)}: ${x}`)});const y=deIA({pokemon:P[s].n,objeto:i?.trim(),habilidad:a,naturaleza:na,movimientos:mv,puntos:vj?p6.map(v=>Math.min(32,Math.floor((v+4)/8))):p6});if(y&&!y.i){const g=D.mons.find(q=>q.of===s&&q.st&&q.n===n);if(g)y.formaPublicada=g.n}if(y){
 const sexo=h.match(/\(([MF])\)\s*$/)?.[1];
 if(sexo)y.sexo=sexo;
 if(p&&busca(p[1]))y.apodo=apodoSeguro(h.slice(0,p.index));
 if(l.some(q=>/^Shiny:\s*Yes$/i.test(q)))y.shiny=true;
 L.push(y)
}}return {L,fuera,raros}}
const showdown=t=>leeSD(t).L;
const avisaImp=r=>{const a=[];if(r.fuera.length)a.push(`No se pueden usar en la Regulación ${V_(M.reg)}: ${V_(esc(r.fuera.join(', ')))}.`);if(r.raros.length)a.push(`No existe o no lo puede llevar: ${V_(esc(r.raros.slice(0,6).join(', ')))}.`);return a.map(x=>`<p class="err">${x}</p>`).join('')};
// ---------- revisión del equipo en palabras normales ----------
const CTRL={viento:['tailwind'],raro:['trickroom'],frena:['icywind','electroweb','bulldoze','rocktomb','thunderwave','nuzzle','scaryface','cottonspore','stringshot']};
const LEN=a=>new Intl.ListFormat(loc()).format(a.map(String));
const proteccion=['protect','detect','kingsshield','spikyshield','banefulbunker','silktrap','burningbulwark'];
function avisos(t){const A=t.mons,n=L=>V_(esc(LEN(L.map(x=>typeof x==='string'?x:nomx(x))))),mal=[],falta=[],bien=[],tiene=k=>A.filter(x=>x.m.some(m=>k.includes(m))),quien=[],no=(t,x)=>{mal.push(t);quien.push(A.indexOf(x))};
 (t.fuera||[]).length&&no(`No se pueden usar en la Regulación ${V_(M.reg)}: ${n(t.fuera)}.`);const pro=A.filter(x=>(NV.prohibidos||[]).some(q=>busca(q)===x.s));if(pro.length)no(`No se pueden usar en la Regulación ${V_(M.reg)}: ${n(pro)}.`,pro[0]);
 const es=A.map(x=>x.s.split('-')[0]),rs=[...new Set(es.filter((x,i)=>es.indexOf(x)!==i))];if(rs.length)no(`Repites Pokémon: ${n(rs.map(s=>nom(A.find(x=>x.s.split('-')[0]===s).s)))}. Solo puede ir uno de cada.`,A.findLast(x=>x.s.split('-')[0]===rs[0]));
 const it=A.map(x=>x.i).filter(Boolean),ro=[...new Set(it.filter((x,i)=>it.indexOf(x)!==i))];if(ro.length)no(`Repites objeto: ${n(ro.map(obj))}. Cada Pokémon tiene que llevar uno distinto.`,A.findLast(x=>x.i===ro[0]));
 const pp=A.filter(x=>x.p.reduce((a,c)=>a+c,0)>66);if(pp.length)no(`Te has pasado de 66 puntos en: ${n(pp)}.`,pp[0]);const av=A.filter(x=>x.i==='assaultvest'&&x.m.some(k=>D.moves[k]?.c==='-'));if(av.length)no(`${n(av)} lleva Chaleco Asalto y no podrá usar sus movimientos de estado.`,av[0]);
 if(A.length<6)falta.push(A.length===5?'Te falta un Pokémon para tener los seis.':`Te faltan ${6-A.length} Pokémon para tener los seis.`);
 const so=A.filter(x=>!x.i);if(so.length)falta.push(`Sin objeto: ${n(so)}.`);const fm=A.filter(x=>x.m.filter(Boolean).length<4);if(fm.length)falta.push(`Les faltan movimientos: ${n(fm)}.`);const fp=A.filter(x=>x.p.reduce((a,c)=>a+c,0)<66);if(fp.length)falta.push(`Les quedan puntos por repartir: ${n(fp)}.`);
 const mg=A.filter(x=>mega(x.s,x.i));if(!mg.length&&A.length>4)falta.push('Nadie puede megaevolucionar. No es obligatorio, pero ayuda mucho.');if(mg.length>1)bien.push(`Llevas ${mg.length} megas. En cada combate solo puedes usar una.`);
 const pr=A.filter(x=>x.m.filter(Boolean).length===4&&!/^choice|assaultvest/.test(x.i)&&!x.m.some(k=>proteccion.includes(k)));if(pr.length>2)falta.push(`Varios sin Protección: ${n(pr)}. En dobles salva muchos turnos.`);
 const ap=[[tiene(['fakeout']),'Sorpresa'],[A.filter(x=>x.a==='intimidate'||ha(x)==='intimidate'),'Intimidación'],[tiene(['followme','ragepowder']),'alguien que se lleva los golpes']].filter(x=>x[0].length);if(ap.length)bien.push(`Tienes ayuda para tu equipo: ${n([...new Set(ap.flatMap(x=>x[0]))])}.`);else if(A.length>4)falta.push('Nadie ayuda a los demás. Busca Sorpresa, Intimidación o Señuelo.');
 const ar=A.filter(x=>x.m.some(k=>['earthquake','surf','discharge','explosion','sludgewave','magnitude','bulldoze','lavaplume','boomburst','petalblizzard'].includes(k)));if(ar.length)bien.push(`Cuidado: ${n(ar)} tiene un ataque que también golpea a tu compañero.`);
 const ty=Object.keys(TY).map(y=>({y,d:A.filter(x=>effx(y,x)>1),r:A.filter(x=>effx(y,x)<1)})),deb=ty.filter(v=>v.d.length>1&&v.d.length>v.r.length).sort((a,b)=>(b.d.length-b.r.length)-(a.d.length-a.r.length)).slice(0,4),cub=ty.filter(v=>v.r.length>2&&v.r.length>v.d.length).sort((a,b)=>b.r.length-a.r.length).slice(0,4);
 const ve=x=>stat(forma(x),x,5)*(x.i==='choicescarf'?1.5:1),rap=A.filter(x=>ve(x)>=140),len=A.filter(x=>ve(x)<=90),ctl=[[tiene(CTRL.viento),'tailwind','dobla la velocidad de tu equipo'],[tiene(CTRL.raro),'trickroom','hace que los lentos vayan primero'],[tiene(CTRL.frena),null,'baja la velocidad del rival']].filter(x=>x[0].length);
 return {mal,quien,falta,bien,ap,ty,deb,cub,rap,len,ctl,n}}
const revisa=t=>{const a=avisos(t),q=s=>s.replace(/\u2063/g,'');return [...a.mal.map(x=>[0,q(x)]),...a.falta.map(x=>[0,q(x)]),...a.deb.map(v=>[0,`${v.d.length} débiles a ${TY[v.y][0]} y ${v.r.length} que lo aguantan.`]),[a.ctl.length>0,a.ctl.length?'Tiene control de velocidad.':'No tiene control de velocidad.'],...a.bien.map(x=>[1,q(x)])]};
// ---------- deshacer ----------
const SN={},UN={};const toma=t=>{SN[t.id]??=JSON.stringify(t.mons)};
const guardaT=t=>{const j=JSON.stringify(t.mons);if(SN[t.id]&&SN[t.id]!==j){(UN[t.id]??=[]).push(SN[t.id]);if(UN[t.id].length>30)UN[t.id].shift()}SN[t.id]=j;clearTimeout(tq[t.id]);const bien=ls.s('teams',teams);tq[t.id]=setTimeout(()=>guarda('teams',t),700);return bien};
const deshace=t=>{const j=UN[t.id]?.pop();if(!j)return;t.mons=JSON.parse(j);SN[t.id]=j;ls.s('teams',teams);guarda('teams',t);toast('Cambio deshecho');if(U.tab==='equipo'||U.vuelta)equipo()};
// ---------- elegir en una lista ----------
function elige(t,ops,cb){const q=$('#pq');q.value='';$('#pt').textContent=t;$('#pick .filtroMon')?.remove();const pinta=()=>{const z=nk(q.value).trim(),vis=new Set;let g=null;const r=(fm?fm.filtra(ops):ops.filter(o=>!z||o.k.includes(z))).sort((a,b)=>z&&(!fm||fm.por==='uso')?(b.k.startsWith(z)-a.k.startsWith(z)):0).filter(o=>{if(!z||!o.g)return true;const c=JSON.stringify(o.v);return !vis.has(c)&&vis.add(c)});$('#pl').innerHTML=r.map(o=>{const s=!z&&o.g&&o.g!==g?`<h3 class="gr">${g=o.g}</h3>`:'',d=o.mon&&fm.dato(o.mon);return `${s}<button class="op" data-i="${ops.indexOf(o)}">${o.h}${d?`<b class="dato4" data-nt>${d}</b>`:''}</button>`}).join('')||'<p class="mut">No hay nada con ese nombre en Pokémon Champions.</p>'};const fm=ops[0]?.mon?filtroMon(q,()=>pinta()):null;q.placeholder=tr(fm?'Nombre, tipo, habilidad o movimiento':'Buscar');q.oninput=()=>{fm?.pinta();pinta()};pinta();q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#pl [data-i]')?.click()}};$('#pl').onclick=e=>{const b=e.target.closest('[data-i]');if(b){$('#pick').close();cb(ops[b.dataset.i].v)}};$('#pick').showModal();$('#pick').scrollTop=0}
const movimientosDisponibles=y=>opMov(y.s)
 .filter(o=>!y.m.includes(o.v))
 .map(o=>({...o,g:TY[D.moves[o.v].t][0]}))
 .sort((a,b)=>a.g.localeCompare(b.g,'es'));
const opMov=s=>P[s].m.map(i=>D.mk[i]).map(k=>[k,D.moves[k]]).sort((a,b)=>a[1].e.localeCompare(b[1].e)).map(([k,v])=>({v:k,k:nk(v.e,v.n,v.es||'',TY[v.t][0]),h:`<span><b>${esc(v.e)}</b> ${tag(v.t)}${lin(k)}<small>${v.r>0?'<span>Golpea antes.</span> ':''}<span data-nt>${esc(v.d)}</span></small></span>`}));
const RAZ={focussash:'Es fácil de tumbar: así aguanta seguro el primer golpe.',assaultvest:'Aguanta mucho mejor los ataques especiales y sigue pegando.',choicescarf:'Le da la velocidad que le falta para ir primero.',choiceband:'Pega muy fuerte con ataques físicos desde el primer turno.',choicespecs:'Pega muy fuerte con ataques especiales desde el primer turno.',lifeorb:'Pega más con todo y puede cambiar de ataque cuando quiera.',leftovers:'Se queda muchos turnos en el campo y va recuperando vida.',sitrusberry:'Recupera un buen trozo de vida justo cuando lo necesita.',lumberry:'Se quita de encima una parálisis, un sueño o una quemadura.',rockyhelmet:'Hace daño a quien lo golpea de cerca.',lightclay:'Sus pantallas duran tres turnos más.',mentalherb:'Evita que una Mofa le fastidie el plan.',whiteherb:'Le quita las bajadas de características, como la de Intimidación.',weaknesspolicy:'Si le dan con algo muy eficaz y lo aguanta, se vuelve peligrosísimo.',clearamulet:'Nadie le puede bajar las características.',safetygoggles:'No le afectan los polvos ni el clima.',covertcloak:'No sufre los efectos extra de los ataques.',ejectbutton:'Sale del campo al recibir un golpe y entra un compañero gratis.',toxicorb:'Se envenena a propósito para activar su habilidad.',flameorb:'Se quema a propósito para activar su habilidad.',damprock:'Su lluvia dura tres turnos más.',heatrock:'Su sol dura tres turnos más.',icyrock:'Su nieve dura tres turnos más.',smoothrock:'Su arena dura tres turnos más.',widelens:'Falla menos con sus ataques menos precisos.'};
function recoObj(s){const r={},m=P[s],u=S[s]?.u?.i||[];u.forEach(([k,v])=>{if(D.items[k]&&(!D.items[k].s||mega(s,k)))r[k]=v});(S[s]?.s||[]).forEach(o=>{if(D.items[o.i])r[o.i]??=o.pc||0});D.mons.filter(g=>g.of===s&&g.st).forEach(g=>r[g.st]??=0);
 if(Object.keys(r).length<3){const b=m.b,f=b[1]>=b[3],ag=b[0]+b[2]+b[4];(ag<230?['focussash',f?'choiceband':'choicespecs','lifeorb']:b[5]<70?['sitrusberry','leftovers','assaultvest']:['lifeorb','choicescarf','sitrusberry']).forEach(k=>D.items[k]&&(r[k]??=0))}
 return Object.entries(r).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>[k,v])}
const porque=(s,k,v)=>{const g=mega(s,k),i=D.items[k];let t=RAZ[k];if(g){const d=K.map((_,j)=>[j,g.b[j]-P[s].b[j]]).sort((a,b)=>b[1]-a[1])[0];t=`Le deja megaevolucionar y mejora sobre todo en ${V_(KE[d[0]])}.`}else if(/seed$/.test(k))t='Al gastarse con el campo activo, sube una defensa.'+((P[s].a.includes('unburden'))?' Y dobla su velocidad.':'');else if(/berry$/.test(k)&&!t)t=i.d;return `${v?`<span>Lo lleva el ${V_(v)}% en torneos.</span> `:''}<span>${t||esc(i.d)}</span>`};
const opObj=s=>{const R=recoObj(s),g1=`Recomendados para ${V_(esc(nom(s)))}`;return [...R.map(([k,v])=>({v:k,g:g1,k:nk(D.items[k].e,D.items[k].n,D.items[k].es||''),h:`<span class="reco"><b>${imO(k)}${esc(D.items[k].e)}</b><small>${porque(s,k,v)}</small></span>`})),{v:'',g:'Todos los objetos',k:'sin objeto',h:'<span>Sin objeto</span>'},...Object.entries(D.items).filter(([k,v])=>(!v.s||mega(s,k))&&!R.some(x=>x[0]===k)).sort((a,b)=>(b[1].s||0)-(a[1].s||0)||a[1].e.localeCompare(b[1].e)).map(([k,v])=>({v:k,g:'Todos los objetos',k:nk(v.e,v.n,v.es||''),h:`<span><b>${imO(k)}${esc(v.e)}</b><small data-nt>${esc(v.d)}</small></span>`}))]};
// ---------- elegir seis ----------
const mismo=(a,b)=>a&&b&&a.split('-')[0]===b.split('-')[0];

// Ayuda local basada en los equipos y los sets de esta regulación.
function candidatos4(mons,permitidos){
 const ya=mons.map(x=>x.s),cuenta=new Map(),uso=new Map(M.uso.map(([s,v])=>[bas(s),v]));
 for(const e of M.equipos){
  const n=e.m.filter(x=>ya.includes(x.s)).length;
  if(n)for(const x of e.m)cuenta.set(x.s,(cuenta.get(x.s)||0)+1)
 }
 const rapidos=Object.values(CTRL).flat(),control=mons.some(x=>x.m.some(k=>rapidos.includes(k)));
 const debiles=Object.keys(TY).filter(t=>mons.filter(x=>effx(t,x)>1).length>=2);
 const lista=permitidos||Object.keys(S),guardados=permitidos?setsCaja():[];
 return lista.filter(s=>P[s]&&!P[s].bo&&!P[s].of&&!ya.some(a=>mismo(a,s))&&!(NV.prohibidos||[]).some(n=>busca(n)===s)).map(s=>{
  const sets=frecuentes4(s),o=sets.find(x=>!x.i||!mons.some(y=>y.i===x.i))||sets[0];
  const set=guardados.find(x=>x.s===s);
  const x=set?limpio(set):o?aSet(s,o):limpio({s});
  if(mons.some(y=>y.i&&y.i===x.i))x.i='';
  const n=cuenta.get(s)||0,vel=!control&&x.m.some(k=>rapidos.includes(k)),resiste=debiles.filter(t=>effx(t,x)<1);
  const valor=(o?10:0)+Math.log2(1+n)*3+(uso.get(s)||0)/10+(vel?12:0)+resiste.length*8+(x.i?2:0);
  const motivo=vel?'Ayuda a controlar la velocidad':resiste.length?'Resiste '+TY[resiste[0]][0]:n?'Coincide en '+n+(n===1?' equipo':' equipos'):o?'Tiene un set de referencia':'Set pendiente';
  return {x,valor,motivo}
 }).sort((a,b)=>b.valor-a.valor)
}
function montar4(actual,caja){
 const mons=actual.slice();
 while(mons.length<6){
  const elegido=candidatos4(mons,caja)[0];
  if(!elegido)break;
  mons.push(elegido.x)
 }
 return mons
}
function ayuda4(mons,caja){
 const mensajes=[],a=avisos({mons});
 const pendientes=mons.filter(x=>!S[x.s]?.s.length&&!x.m.some(Boolean));
 if(pendientes.length)mensajes.push('Set pendiente de '+pendientes.map(nomx).join(', ')+'. Revisa su ficha antes de jugar.');
 if(!a.ctl.length)mensajes.push('Te falta control de velocidad. Prueba Viento Afín, Espacio Raro o un ataque que frene al rival.');
 const golpes=mons.flatMap(x=>x.m.filter(k=>k&&D.moves[k]?.c!=='-').map(k=>D.moves[k].t));
 const sin=Object.keys(TY).filter(t=>!golpes.some(k=>eff(k,[t])>1));
 if(sin.length)mensajes.push('Sin ataques supereficaces contra '+sin.slice(0,3).map(t=>TY[t][0]).join(', ')+(sin.length>3?' y '+(sin.length-3)+' tipos más':'')+'.');
 const rivales=M.uso.map(([s,u])=>({s,u,d:mons.filter(x=>P[s].t.some(t=>effx(t,x)>1))})).filter(r=>r.d.length).sort((a,b)=>b.u*b.d.length-a.u*a.d.length);
 const opciones=candidatos4(mons,caja).slice(0,3);
 return `<div class="ayuda4 box"><h3>Mientras montas tu equipo</h3>
 ${mensajes.map(v=>`<p>${esc(v)}</p>`).join('')||'<p>Tienes control de velocidad y ataques para todos los tipos.</p>'}
 ${rivales.length?`<b>Amenazas por tipo y uso</b><small>${rivales.slice(0,2).map(({s,d})=>`${esc(nom(s))} puede golpear fuerte a ${esc(d.map(nomx).join(', '))}.`).join(' ')}</small>`:''}
 ${caja?'<small>Solo sugerencias de tu caja.</small>':''}<b>${!opciones.length?'Marca más Pokémon en Mi caja para ver alternativas':mons.length===6?'Posibles cambios':'Compañeros sugeridos'}</b>
 <div class="opciones4">${opciones.map(({x,motivo})=>`<button data-aliado4="${esc(x.s)}">${fx(x,38)}<span>${esc(nomx(x))} <small>${esc(motivo)}</small></span></button>`).join('')}</div>
 ${!opciones.length?'':mons.length<6?'<button class="go" data-auto4>Completar equipo</button>':'<small>Elige una sugerencia y después a quién sustituir.</small>'}</div>`
}

// Edita un set con la misma ficha de Mi equipo, sin tocar ningún equipo hasta pulsar «Guardar».
function editaSetCaja(x,done,volver){
 const d=$('#dlg'),t={id:'__caja',name:'',mons:[limpio(x)]};
 const pinta=()=>{
  $('#dl').innerHTML=`<div id="editaCaja"><div class="row cabEdCaja"><h2 class="x">Editar set</h2><button id="cancelaEdCaja">Volver sin guardar</button><button class="go" id="listoEdCaja">Guardar y volver</button></div><div id="fichaEquipo" class="box"></div><div id="listaFicha"></div></div>`;
  const c=$('#editaCaja'),ctx={guardar:()=>{const l=$('#listaFicha',c),abierta=!!l.childElementCount;l.replaceChildren();fichaEquipo(t,c,ctx);if(abierta)$('#fichaEquipo',c).scrollIntoView({block:'nearest'})},reabrir:()=>{pinta();if(!d.open)d.showModal()}};
  $('#cancelaEdCaja').onclick=volver;$('#listoEdCaja').onclick=()=>done(t.mons[0]);
  fichaEquipo(t,c,ctx)
 };
 pinta();if(!d.open)d.showModal();d.scrollTop=0
}
// Guarda cualquier set en Mi caja, venga o no de los sets destacados.
const NO_GUARDA='No se ha guardado. El navegador está lleno o no deja guardar.';
function guardaEnCaja(x){
 Caja.mete(x);
 toast(Caja.falla()?NO_GUARDA:V_(esc(nomx(limpio(x))))+' guardado en Mi caja');
 return !Caja.falla()
}
// Desde un equipo de la comunidad, con acceso directo para verlo en la caja.
function mandaACaja(L){
 const antes=Caja.sets().length;L.forEach(x=>Caja.mete(x));const n=Caja.sets().length-antes,x=L.at(-1);
 if(Caja.falla())return toast(NO_GUARDA);
 toast(L.length>1?n?n===1?'1 Pokémon enviado a Mi caja':n+' Pokémon enviados a Mi caja':'Ya los tenías todos en Mi caja':n?V_(esc(nomx(limpio(x))))+' enviado a Mi caja':'Ya tenías este set en Mi caja','Ver Mi caja',()=>{const d=$('#dlg');if(d.open)cerradoLuego(d,()=>setTimeout(()=>miCaja4(x),60));else miCaja4(x)})
}
const setsCaja=()=>Caja.sets();
function usarCaja(x,volver){
 const t=cur(),d=$('#dlg');
 if(!t)return;
 const usar=i=>{
  const y=limpio(x),repetido=y.i&&t.mons.some((m,j)=>j!==i&&m.i===y.i);
  if(repetido)y.i='';
  toma(t);t.mons[i]=y;seleccionFicha={id:t.id,i};const bien=guardaT(t);d.close();
  aFicha();
  if(!bien)return toast(NO_GUARDA);
  if(repetido)toast('Objeto repetido. Elige otro para '+nomx(y))
 };
 const pos=t.mons.findIndex(m=>mismo(m.s,x.s));
 if(pos<0&&t.mons.length<6)return usar(t.mons.length);
 $('#dl').innerHTML=`<div class="hd"><h3>¿A quién sustituye ${esc(nomx(x))}?</h3><button id="volverCaja">Volver a Mi caja</button></div>
 <div class="rej">${t.mons.map((m,i)=>pos>=0&&pos!==i?'':`<button data-cambio="${i}">${fx(m,44)}<span>${esc(nomx(m))}</span></button>`).join('')}</div>`;
 $('#volverCaja').onclick=volver;
 $$('[data-cambio]',$('#dl')).forEach(b=>b.onclick=()=>usar(+b.dataset.cambio));
 d.scrollTop=0
}
const aFicha=()=>{if(U.tab==='equipo'&&(U.eq||'mios')==='mios')equipo();else ir('equipo')};
const prohibido=s=>(NV.prohibidos||[]).some(n=>busca(n)===s);
const kCaja=()=>({tr,loc,toast,mismo,creaEquipo:M_=>nuevoEq('Equipo de Mi caja',M_),U,D,P,TY,KE,NT,esc,V_,nk,fx,ficha,nom,nomx,forma,stat,marcaNaturaleza,imT,imO,obj,hab,mov,limpio,elegido4,permitido,opMon,cur,toma,guardaT,aFicha,selector5,usarCaja,editaSetCaja,teams:()=>teams,
 elige:(id,i)=>{seleccionFicha={id,i}},
 // El Pokémon que se estaba editando sigue siendo el mismo aunque cambie de puesto.
 reordena:(id,o)=>{if(seleccionFicha.id===id)seleccionFicha={id,i:Math.max(0,o.indexOf(seleccionFicha.i))}},
 usaEquipo:t=>{U.team=t.id;ls.s('team',U.team);U.sel=[];U.reciente4=null;if(U.tab==='equipo')equipo()},
 pintaEquipo:()=>{if(U.tab==='equipo')equipo()},alGuardar:()=>{if(U.tab==='inicio')tDest()}});
const miCaja4=inicial=>CajaVista.abre(kCaja(),inicial);

function simulaEquipo(fijos,cerrar,compartido){
 SimEquipo.abrir({fijos,cerrar,compartido,D,P,TY,LG,KE,INM,M,BASE,esc,opMon,nk,nom,nomx,mov,obj,fx,ficha,limpio,stat,forma,mega,eff,effx,sdTxt,codifica,descodifica,leeSD,mismo,permitido,prohibido,frecuentes4,deMon,supuesto,completaSet,
  rivales:()=>sinIdRepetido(M.equipos).filter(e=>nivelFicha(e)===2),
  esperar:async()=>{if(!equiposListos)await traeEquipos();while(trayendo&&!equiposListos)await new Promise(ok=>setTimeout(ok,50))},
  guardar:(mons,destino,atacante,defensor)=>{
   const actual=cur();
   const t=actual&&JSON.stringify(actual.mons)===JSON.stringify(mons)?actual:nuevoEq(nombreLibre(),mons);
   if(t===actual)ir('equipo');
   if(destino==='dano'){Object.assign(U,{a:limpio(atacante),mv:null,f2:null,consulta:false,modoD:'uno'});if(defensor)U.d=limpio(defensor);ir('dano')}
   if(destino==='combates')aCombates(t)
  }})
}
function seis(bo,fin,ini,liga){let aplicado=false;const d=$('#dlg'),favoritos5=lista4('mon'),O=opMon().sort((a,b)=>favoritos5.includes(b.v)-favoritos5.includes(a.v));let sel=Number.isInteger(ini)&&bo[ini]?ini:-1,cam=Number.isInteger(ini)&&!bo[ini]?ini:-1,ultimo=bo[sel];
 $('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Elige Pokémon <small id="cuenta6" aria-live="polite"></small></h3><button class="go" id="s-ok" style="width:auto;min-height:46px">Listo</button></div><div class="ban" id="s-b" role="group" aria-label="Tu equipo"></div><div id="s-p"></div><div id="s-a"></div>${pistaModo(liga,[])?'<p id="modo6" class="mut" role="status"></p>':''}<input id="s-q" type="search" placeholder="Nombre, tipo, habilidad o movimiento" aria-label="Buscar Pokémon" autocomplete="off" enterkeyhint="done"><details id="tipos6"><summary>Filtrar por tipo <span></span></summary><div class="ch" id="s-t">${Object.entries(TY).map(([k,v])=>`<button data-ty="${k}" aria-pressed="false" aria-label="${v[0]}" title="${v[0]}" style="--c:${v[1]}">${imT(k)}</button>`).join('')}</div></details></div><div id="vivo4"></div><div class="rej" id="s-r"></div>`;
 const otros6=()=>bo.filter((x,i)=>x&&i!==cam),todo=()=>{pb();liga?pr():mar()},mar=()=>$$('[data-v]',d).forEach(b=>b.setAttribute('aria-pressed',bo.includes(b.dataset.v)));
 const pb=()=>{if($('#modo6'))$('#modo6').textContent=pistaModo(liga,otros6());$('#cuenta6').textContent=bo.filter(Boolean).length+'/6';$('#s-b').innerHTML=bo.map((x,i)=>x?`<button data-q="${i}" class="hue${i===sel?' on':''}" aria-pressed="${i===sel}" aria-label="${esc(P[x].e)}: cambiar o quitar" data-nt>${ficha(P[x],40)}<span>${esc(P[x].e)}</span></button>`:`<button class="hue v${i===cam?' on':''}" data-va="${i}" aria-label="Hueco libre"><span class="vac">+</span><span>Libre</span></button>`).join('');
  $('#s-p').innerHTML=Ordenar.pista(bo.filter(Boolean).length);Ordenar.activar($('#s-b'),{celda:'button',libre:'[data-va]',huecos:true,nombre:(b,i)=>nom(bo[i]),mover:o=>{const l=Ordenar.aplicar(bo,o),mueve=i=>i<0?-1:o.indexOf(i);l.forEach((v,i)=>bo[i]=v);sel=mueve(sel);cam=mueve(cam);pb()}});
  $('#s-a').innerHTML=sel>=0&&bo[sel]?`<div class="row acc"><b class="x" data-nt>${esc(P[bo[sel]].e)}</b><button id="s-ca">Cambiar</button><button id="s-qu">Quitar</button></div>`:cam>=0?`<p class="mut">${bo[cam]?`Cambias a ${V_(esc(P[bo[cam]].e))}. Elige otro de la lista.`:'Elige un Pokémon de la lista.'}</p>`:bo.every(Boolean)?'<p class="si">Equipo completo. Toca uno de arriba para cambiarlo o pulsa Listo.</p>':'<button id="s-c">Complétalo por mí</button>';
  if(!liga){
   const b=document.createElement('button');b.id='s-sim';b.dataset.nt='';b.textContent=SimIdioma(LG).titulo;
   b.onclick=()=>simulaEquipo(bo.filter(Boolean).map(s=>({s})),()=>{aplicado=true;d.close()});
   $('#s-a').append(b)
  }
  const zona=$('#vivo4'),activos=bo.filter(Boolean),actual=bo[sel]||(activos.includes(ultimo)?ultimo:null);
  const abierto=zona.querySelector('details')?.open;
  zona.innerHTML=!pistaModo(liga,[])&&activos.length&&!$('#s-q').value.trim()?`<details class="guia6" ${abierto?'open':''}><summary>Consejos y compañeros sugeridos</summary>${actual?`<div class="resumen4">${explica4(actual)}${equiposTop4(actual)}${estrella4('mon',actual)}</div>`:''}${ayuda4(montaSets(activos))}</details>`:'';
  $$('[data-aliado4]',zona).forEach(b=>b.onclick=()=>{
   if(bo.every(Boolean)&&cam<0){
    const s=b.dataset.aliado4;elige('¿A quién sustituye '+nom(s)+'?',bo.map((v,i)=>({v:i,k:nk(nom(v)),h:ficha(P[v],36)+esc(nom(v))})),i=>{cam=i;pon(s)})
   }else pon(b.dataset.aliado4)
  });
  const completar=$('[data-auto4]',zona);if(completar)completar.onclick=()=>{completa(bo);cam=sel=-1;todo()};
  $$('[data-q]',d).forEach(b=>b.onclick=()=>{const i=+b.dataset.q;sel=sel===i?-1:i;cam=-1;pb();$(`[data-q="${i}"]`)?.focus()});$$('[data-va]',d).forEach(b=>b.onclick=()=>{cam=+b.dataset.va;sel=-1;pb();$('#s-q').focus()});
  if($('#s-c'))$('#s-c').onclick=()=>{completa(bo,liga);cam=sel=-1;todo();d.scrollTop=0};if($('#s-ca'))$('#s-ca').onclick=()=>{cam=sel;sel=-1;pb();if(liga)pr();$('#s-q').focus()};if($('#s-qu'))$('#s-qu').onclick=()=>{bo[sel]=null;sel=-1;todo()}};
 const pr=()=>{const z=nk($('#s-q').value).trim(),L=fm.filtra(O.filter(o=>!liga||bo.includes(o.v)||cabeModo(liga,otros6(),o.v)));if(z&&fm.por==='uso')L.sort((a,b)=>b.k.startsWith(z)-a.k.startsWith(z));$('#s-r').innerHTML=L.map(o=>`<button data-v="${esc(o.v)}" data-nt>${ficha(P[o.v],50)}<span>${esc(P[o.v].e)}</span><small class="tiposRej5">${favoritos5.includes(o.v)?'★ ':''}${P[o.v].t.map(t=>TY[t][0]).join(' · ')}</small>${fm.dato(o.v)?`<b class="dato4">${fm.dato(o.v)}</b>`:''}</button>`).join('')||'<p class="mut">Sin resultados. Revisa el nombre o los filtros.</p>';mar()};
 const pon=v=>{const i=bo.indexOf(v);if(i>=0&&cam<0){sel=i;pb();$('.hd',d).scrollIntoView({block:'nearest'});return}if(i>=0)return toast('Ese Pokémon ya está en tu equipo.');const h=cam>=0?cam:bo.findIndex(x=>!x);if(h<0){toast('Ya tienes seis. Toca arriba el que quieras cambiar.');return}if(bo.some((x,j)=>j!==h&&mismo(x,v))){toast('No puedes llevar dos veces el mismo Pokémon.');return}bo[h]=v;ultimo=v;cam=-1;sel=-1;d.scrollTop=0;const q=$('#s-q');if(q.value){q.value='';fm.pinta();pr();d.scrollTop=0}todo()};
 const tipos6=()=>{const l=fm.F.filter(e=>e.c==='t').map(e=>e.v);$('#tipos6 span').textContent=l.length?' · '+l.map(y=>TY[y][0]).join(' + '):'';$$('[data-ty]',d).forEach(x=>x.setAttribute('aria-pressed',l.includes(x.dataset.ty)))},fm=filtroMon($('#s-q'),()=>{tipos6();pr()});
 pb();pr();$('#s-q').oninput=()=>{fm.pinta();pr();pb();d.scrollTop=0};$('#s-q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(e.target.value)$('#s-r [data-v]')?.click()}};$('#s-r').onclick=e=>{const b=e.target.closest('[data-v]');if(b)pon(b.dataset.v)};
 $$('[data-ty]',d).forEach(b=>b.onclick=()=>{$('#tipos6').open=false;d.scrollTop=0;fm.alterna(etiqueta('t',b.dataset.ty))});$('#s-ok').onclick=()=>d.close();d.addEventListener('close',()=>{if(!aplicado)fin()},{once:true});d.showModal();d.scrollTop=0;if(matchMedia('(pointer:fine)').matches)$('#s-q').focus();else $('#s-ok').focus()}
// ---------- IA ----------
const CRIT=`Eres entrenador de Pokémon Champions, formato VGC dobles (se llevan 6, se eligen 4, 2 delante y 2 detrás, una sola megaevolución por combate, nivel 50, puntos de estadística: 66 en total y 32 como máximo en cada una, sin teracristalización). Hablas directo y fácil, con los nombres tal como te los doy.
Criterio de jugadores profesionales (Riopaser y PokeAlex):
- Lo primero es la condición de victoria: qué Pokémon propio gana ese combate y cuál es la del rival. Cambia durante el combate; si la pierdes, busca la siguiente.
- Para elegir cuatro es más fácil descartar los dos que no hacen nada contra ese rival.
- La condición de victoria no tiene por qué salir de inicio: si el rival la tumba en el turno 1, va detrás y entra con un cambio seguro. Necesita al lado algo que la cubra.
- Si el rival lleva dos megas, piensa cuál le conviene más contra ti y cuenta con esa.
- Son buenas las salidas mixtas, donde cada Pokémon presiona a una amenaza distinta.
- Mira siempre control de velocidad (Viento Afín, Espacio Raro, Viento Hielo, Electrotela), Sorpresa, Intimidación, redirección, Protección y prioridad. Vasta Guardia seguida de Protección tiene riesgo de fallar.
- Espacio Raro: cuidado con Mofa y con Cerca; un equipo mixto puede ganar con Espacio Raro y sin él. Los rápidos son daño al principio y los lentos rematan dentro.
- Mega Camerupt: núcleo Farigiraf + Rillaboom con Camerupt y Primarina detrás, o Dragapult + Sneasler delante con Farigiraf y Camerupt detrás. Refuerzo de Farigiraf multiplica a Dragapult con Gafas Elección y a Regieleki. Contra Charizard hace falta Camerupt o Sneasler. La lluvia es su peor cruce. Contra Dondozo ayuda Niebla de Primarina para quitarle las subidas.
- Las opciones con sinergia clara valen más que seis Pokémon buenos sueltos: di siempre qué le aporta cada uno al plan.
- Velo Aurora (Mega Froslass) y las pantallas (Grimmsnarl con Refleluz) convierten a Regice, Registeel o Mega Latias en condiciones de victoria.
- Campo Psíquico bloquea la prioridad rival y da alas a Vasta Fuerza; Campo de Hierba acelera a Sneasler con semilla y da prioridad a Fitoimpulso.
- Con Dracoenergía o Estallido manda la vida: hay que moverse primero y no recibir daño antes.
- Un compañero puede activar a otro: Terremoto sobre Armarouge con Seguro Debilidad, Paliza sobre Virizion o Terrakion con Justiciero.
- Dondozo y Tatsugiri ganan si el rival no tiene Niebla, Mofa ni Canto Mortal; Sinistcha los sostiene.
- Canto Mortal con Mega Gengar obliga a contar turnos: Protección, Sorpresa y Somnífero compran los tres que faltan.
- Antes de culpar a la suerte, busca la decisión que la hizo necesaria.
Reglas: usa solo los datos que te doy sobre movimientos, objetos, habilidades, velocidades y daños; son de Champions y mandan sobre lo que recuerdes de otros juegos. No propongas nada que no esté en las listas. Si te falta información, dilo en vez de inventar. Los sets del rival son los típicos de torneo, no seguros: trátalos como probables. Sé honesto: si jugó mal, díselo con respeto; si perdió jugando bien, también.`;
const CRITL=()=>CRIT+`\nEscribe todo el texto para el jugador en ${nomL()}.`;
const desc=(x,real)=>{const y=real?limpio(x):supuesto(x),m=forma(y);return `${m.e} [${m.t.map(t=>TY[t][0]).join('/')}] objeto ${obj(y.i)}, habilidad ${hab(y.a)}${mega(y.s,y.i)?' (mega: '+hab(ha(y))+')':''}, ${ntx(y.n)}, movs: ${y.m.filter(Boolean).map(mov).join(', ')||'sin indicar'}; velocidad ${stat(m,y,5)}${y.p.some(v=>v)&&real?', puntos PS/At/Def/AtE/DefE/Vel '+y.p.join('/'):''}`};
const rivales=l=>l.map(s=>{const t=tipico(s);return t?supuesto(t):deMon(s)});
const cruces=(A,B)=>{const l=[];for(const a of A)for(const b of B){const x=mejorG(supuesto(a),b),y=mejorG(b,supuesto(a));l.push(`${nomx(a)} → ${nomx(b)}: ${x?mov(x.k)+' '+Math.round(x.lo)+'-'+Math.round(x.hi)+'%':'nada'} | recibe ${y?mov(y.k)+' '+Math.round(y.lo)+'-'+Math.round(y.hi)+'%':'nada'}`)}return l.join('\n')};
const hechos=(t,riv)=>`MI EQUIPO «${t.name}»:\n${t.mons.map(x=>'- '+desc(x,1)).join('\n')}\n`+(riv.length?`\nEQUIPO RIVAL (set típico de torneo${'; el real puede variar'}):\n${rivales(riv).map(x=>'- '+desc(x)+(tipico(x.s)?'':' (set estimado)')).join('\n')}\n\nMEJOR GOLPE CALCULADO EN CADA CRUCE (% de PS, sin clima ni refuerzos):\n${cruces(t.mons,rivales(riv))}\n`:'')+`\nUSO EN TORNEOS ${M.reg}: ${M.uso.slice(0,20).map(u=>P[u[0]].e+' '+Math.round(u[1])+'%').join(', ')}`;
const lista=t=>'\nMOVIMIENTOS QUE PUEDE APRENDER CADA UNO:\n'+t.mons.map(x=>nom(x.s)+': '+P[x.s].m.map(i=>D.moves[D.mk[i]].e).join(', ')).join('\n')+'\nOBJETOS PERMITIDOS: '+Object.values(D.items).filter(i=>!i.s).map(i=>i.e).join(', ');
const reduce=f=>new Promise((ok,no)=>{const i=new Image,u=URL.createObjectURL(f);i.onload=()=>{const s=Math.min(1,1400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(Error('img')),'image/jpeg',.88);URL.revokeObjectURL(u)};i.onerror=()=>no(Error('img'));i.src=u});
async function ia(txt,pics){if(!sample)throw{code:'no'};const o={modelTier:'default',cache:false};if(pics?.length&&imgs)o.images=pics;return sample.json(txt+'\n\nResponde SOLO con el JSON pedido.',o)}
const deIA=r=>{const s=busca(r?.pokemon);if(!s)return null;const m=P[s];let i=kde(D.items,r.objeto);if(!i){const st=D.mons.find(q=>q.of===s&&nk(q.e)===nk(r.pokemon));if(st)i=st.st}if(D.items[i]?.s&&!mega(s,i))i='';const a=kde(D.abil,r.habilidad);return limpio({s,i,a:m.a.includes(a)?a:'',n:Object.hasOwn(NT,r.naturaleza)?r.naturaleza:Object.keys(NT).find(n=>nk(NT[n][0])===nk(r.naturaleza||'')),m:(r.movimientos||[]).map(x=>kde(D.moves,x)).filter(k=>m.m.includes(D.mk.indexOf(k))),p:Array.isArray(r.puntos)&&r.puntos.length===6&&r.puntos.reduce((a,c)=>a+ +c,0)<=66?r.puntos:undefined})};
const SETJ='{"pokemon":"","objeto":"","habilidad":"","naturaleza":"","movimientos":["","","",""],"puntos":[PS,Ataque,Defensa,At. Esp.,Def. Esp.,Velocidad]}';
// ---------- combate ----------
const selT=()=>teams.length<2?'<input type="hidden" id="c-t">':`<label>Equipo<select id="c-t">${teams.map(t=>`<option value="${t.id}"${t===cur()?' selected':''}>${esc(nombrePropio(t))}</option>`).join('')}</select></label>`;
const mini=s=>{const m=D.mons.find(x=>nk(x.e)===nk(s||'')||nk(x.es||'')===nk(s||''))||P[busca(s)];return m?`<div class="mini">${ficha(m,48,!!m.of)}${esc(m.e)}</div>`:`<div class="mini">${esc(s)}</div>`};
const li=a=>(Array.isArray(a)?a:[]).filter(Boolean).map(x=>`<li>${esc(typeof x==='string'?x:[x.que,x.por].filter(Boolean).join(': '))}</li>`).join('');
const salida=o=>`<div class="sal"><div><h3>Delante</h3><div class="row">${(o.salida||[]).slice(0,2).map(mini).join('')}</div></div><div><h3>Detrás</h3><div class="row">${(o.detras||[]).slice(0,2).map(mini).join('')}</div></div></div>`;
const bl=(t,a)=>li(a)?`<div><h3 style="margin-bottom:6px">${t}</h3><ul class="ul">${li(a)}</ul></div>`:'';
const vic=o=>o.victoria?`<p class="pt-vic"><b>Condición de victoria:</b> ${esc(o.victoria)}</p>`:'';
const informe=o=>o.tipo==='antes'?`<div class="box"><h3>Yo saldría así</h3>${salida(o)}<p>${esc(o.porque)}</p>${vic(o)}</div>${bl('Plan',o.plan)}${bl('Cuidado con',o.cuidado)}${(o.rival||[]).length?`<div class="box"><h3>Salida rival más probable</h3><div class="row">${o.rival.slice(0,2).map(mini).join('')}</div></div>`:''}`
 :`<div class="nota"><strong>${Number.isFinite(+o.nota)&&o.nota!==null?esc((+o.nota).toLocaleString('es-ES')):'–'}</strong><p>${esc(o.resumen)}</p></div>${vic(o)}${o.giro?`<p><b>Lo que decidió el combate:</b> ${esc(o.giro)}</p>`:''}<div style="display:grid;gap:8px">${(o.aspectos||[]).map(a=>`<div class="bar"><span>${esc(a.n)}</span><i style="--w:${a.v==null?0:Math.max(0,Math.min(100,+a.v*10||0))}%"></i><b>${a.v==null?'–':esc(a.v)}</b></div>`).join('')}</div>${bl('Muy bien',o.bien)}${bl('Mejora esto',o.mejora)}${bl('Cambia esto',o.cambia)}<div class="box"><h3>La próxima vez contra este equipo</h3>${salida(o)}<p>${esc(o.porque)}</p></div>${o.clave?`<p><b>La clave:</b> ${esc(o.clave)}</p>`:''}`;
const rivHtml=()=>`<div class="box"><h3>Equipo rival</h3><div class="chips">${U.riv.map((s,i)=>`<button data-rq="${i}" aria-label="Quitar ${esc(nom(s))}">${ficha(P[s],30)}${esc(nom(s))} ×</button>`).join('')}${U.riv.length<6?'<button id="r-mas" style="padding:4px 14px">+ Añadir</button>':''}</div></div>`;
const picHtml=t=>`<div class="box"><h3>${t}</h3>${U.pics.length?`<div class="img">${U.pics.map(p=>`<img src="${p.u}" alt="Captura subida">`).join('')}</div>`:''}<div class="row"><label class="x" style="color:var(--ink)"><input type="file" id="c-f" accept="image/*" multiple></label>${U.pics.length?'<button id="c-fx">Quitar</button>':''}</div></div>`;
function combate(){const c=$('#cb');const v=$('#cb-v');v.hidden=!!SEC8[U.modo]||U.modo==='almacen';v.onclick=()=>{U.modo='partidas';U.out=null;combate();scrollTo(0,0)};c.style.cssText='display:grid;gap:16px';
 if(U.modo==='historial')U.modo='partidas';if(U.modo==='obs')return panelOBS8(c);if(U.modo!=='partidas')apartaVivo8(1);if(U.modo==='partidas')return partidas8(c);if(SEC8[U.modo]||U.modo==='almacen')return coach8(c);const t=cur();
 if(!t||!t.mons.length){c.innerHTML='<h2>Primero, tu equipo</h2><p>Crea o importa tu equipo y vuelve aquí.</p><button class="go" id="c-e">Crear mi equipo</button>';$('#c-e').onclick=()=>ir('equipo');return}
 const an=U.modo==='antes';c.innerHTML=`<div><h2>${an?'¿Con quién salgo?':'¿Cómo ha ido?'}</h2><p class="mut">${an?'Pon el equipo rival o sube la captura de la vista previa.':'Toca los cuatro que sacaste, en orden, y cuéntame el combate.'}</p></div>${selT()}
 ${an?'':`<div class="six">${t.mons.map(x=>{const i=U.sel.indexOf(x.s);return `<button class="pk" data-s="${esc(x.s)}" aria-pressed="${i>=0}">${fx(x,50)}${esc(nomx(x))}<em>${i<0?'&nbsp;':i<2?'Delante':'Detrás'}</em></button>`}).join('')}</div>`}
 ${imgs?picHtml(an?'Captura del equipo rival':'Capturas (opcional)'):''}${rivHtml()}
 ${an?'':`<div class="seg" role="group" aria-label="Resultado"><button data-r="G" aria-pressed="${U.res==='G'}">Gané</button><button data-r="P" aria-pressed="${U.res==='P'}">Perdí</button></div><label>Cuéntame cómo fue<textarea id="c-x" placeholder="Ej.: salí con Pelipper y Archaludon, puse lluvia en el turno 1 y perdí a Basculegion por…">${esc(U.txt)}</textarea></label>`}
 <button class="go" id="c-go">${an?'Dime a quién saco':'Analizar combate'}</button>${an?'':'<button class="lk" id="c-sv">Guardar sin analizar</button>'}<p class="err" id="c-er" role="status"></p><div id="c-o" style="display:grid;gap:18px">${U.out?informe(U.out):''}</div>`;
 $('#c-t').onchange=e=>{U.team=e.target.value;ls.s('team',U.team);U.sel=[];combate()};$$('[data-s]',c).forEach(b=>b.onclick=()=>{const s=b.dataset.s,i=U.sel.indexOf(s);i>=0?U.sel.splice(i,1):U.sel.length<4&&U.sel.push(s);combate()});
 $$('[data-rq]',c).forEach(b=>b.onclick=()=>{U.riv.splice(b.dataset.rq,1);combate()});const rm=$('#r-mas');if(rm)rm.onclick=()=>elige('Pokémon rival',opMon().filter(o=>!U.riv.includes(o.v)),s=>{U.riv.push(s);combate()});
 $$('[data-r]',c).forEach(b=>b.onclick=()=>{U.res=b.dataset.r;combate()});if($('#c-x'))$('#c-x').oninput=e=>{U.txt=e.target.value;ls.s('txt',U.txt)};
 if($('#c-f'))$('#c-f').onchange=async e=>{try{for(const f of [...e.target.files].slice(0,4)){const b=await reduce(f);U.pics.push({b,u:URL.createObjectURL(b)})}combate()}catch(x){$('#c-er').textContent=fallo(x)}};if($('#c-fx'))$('#c-fx').onclick=()=>{U.pics=[];combate()};
 if($('#c-sv'))$('#c-sv').onclick=async()=>{if(!U.res){$('#c-er').textContent='Marca si ganaste o perdiste.';return}await apunta(null);U.modo='partidas';combate()};$('#c-go').onclick=an?antes:analiza}
// Partidas guardadas por el panel o leídas de una grabación
// T_`…` busca la frase entera en el idioma elegido, con {} en cada hueco. En español la deja igual
const T_=(s,...v)=>{const k=s.join('{}');if(LG!=='es'&&Object.hasOwn(DIC,k))return pon(DIC[k],v);if(LG!=='es')window.__falta?.add(k);return s.reduce((a,b,i)=>a+v[i-1]+b)};
Ordenar.T=T_;
// Igual que T_, pero mira antes el diccionario de Combates
const TC_=(s,...v)=>{const k=s.join('{}');return LG!=='es'&&Object.hasOwn(DICC,k)?pon(DICC[k],v):T_(s,...v)};
// Combates trabaja con los nombres en español. Aquí se pasan al idioma elegido, por clase: P Pokémon, M ataque, I objeto, A habilidad, T tipo y N naturaleza. Con d=1, la descripción; con d=2, nada si no está
let NC=null;
const nombreCombate=(k,t,d)=>{if(LG==='es'||!t||!ORI)return d===2?undefined:d?'':t;if(NC?.l!==LG){NC={l:LG,P:{},M:{},I:{},A:{},T:{},N:{}};D.mons.forEach((m,i)=>NC.P[ORI.e[i]]??=[m.e]);for(const [O,q] of [[D.moves,'M'],[D.items,'I'],[D.abil,'A']])for(const x in O){const v=[O[x].e,O[x].d];NC[q][ORI[q][x][0]]??=v;if(q==='I')NC.I[O[x].n]??=v}for(const x in TY)NC.T[ORI.T[x]]=[TY[x][0]];for(const x in NT)NC.N[ORI.N[x]]=[NT[x][0]]}const v=NC[k][t];return d===2?v?.[0]:d?v?.[1]||'':v?.[0]||t};
window.IdiomaCombates={T:TC_,nombrePropio,nombre:nombreCombate,pinta:trN};
const analiza8=p=>analizaPartida(p,{D,P,golpe,velo,stat,forma,elegido4,nom,mov,obj,tipo:s=>P[s].t.map(t=>TY[t][0]),T_,...(LG==='es'?{}:{une:l=>new Intl.ListFormat(loc(),{type:'conjunction'}).format(l),del:(m,q)=>T_`Movimiento de Pokémon: ${m} de ${q}`.replace(/^Movimiento de Pokémon: /,'')})});
function equipoPartida(p){
 const mons=p.yo.filter(Boolean),nombre=teams.filter(t=>t.name===p.eq);
 const coincide=t=>mons.length&&mons.length===t.mons.length&&mons.every(r=>t.mons.some(x=>x.s===r.s));
 const candidatos=(nombre.length?nombre:teams).filter(coincide);
 return candidatos.length===1?candidatos[0]:undefined
}
// Todas las partidas, del lector, de vídeo o a mano, salen de la misma lista y cada una cuenta una vez
function balanceEquipos(L){
 const registros=L.map(r=>({res:r.res,ts:r.ts,team:teams.some(t=>t.id===r.equipo)?r.equipo:'',nombre:r.eqn,mons:r.turnos||!r.equipo?r.yo:null,reg:r.reg}));
 const resultados=registros.filter(f=>f.res==='G'||f.res==='P'||f.res==='E').sort((a,b)=>b.ts-a.ts);
 const grupos=new Map();
 for(const f of resultados){
  const t=teams.find(t=>t.id===f.team),mons=f.mons||t?.mons.map(x=>x.s)||[];
  const clave=f.team||JSON.stringify([f.reg,f.nombre,[...mons].sort()]);
  if(!grupos.has(clave))grupos.set(clave,{id:f.team,nombre:t?.name||f.nombre||tr('Equipo sin nombre'),mons,n:0,g:0,e:0});
  const fila=grupos.get(clave);
  fila.n++;if(f.res==='G')fila.g++;if(f.res==='E')fila.e++
 }
 const filas=[...grupos.values()].sort((a,b)=>b.g/b.n-a.g/a.n||b.n-a.n);
 const html=filas.length?`<div class="pt-equipos"><h3>Victorias por equipo</h3>
 ${filas.map(({nombre,mons,n,g,e})=>{
  const porcentaje=100*g/n;
  return `<div class="pt-equipo"><div><b data-nt>${esc(nombre)}</b>
  <div class="pt-fila">${mons.filter(s=>P[s]).map(s=>ficha(P[s],30)).join('')}</div></div>
  <strong>${porcentaje.toLocaleString(loc(),{maximumFractionDigits:1})} %</strong>
  <small>${n} ${n===1?'partida':'partidas'} · ${g} ${g===1?'victoria':'victorias'} · ${n-g-e} ${n-g-e===1?'derrota':'derrotas'}${e?` · ${e} ${e===1?'empate':'empates'}`:''}</small>
  <div class="pt-progreso" aria-hidden="true"><i style="width:${porcentaje}%"></i></div></div>`
 }).join('')}</div>`:'';
 return {resultados,html,porEquipo:new Map(filas.filter(f=>f.id).map(f=>[f.id,f]))}
}
// Con cuenta en la nube, además se guarda allí una copia corta de cada partida
const apunta8=p=>{if(!db||!p?.res)return;const l=[...new Set([...p.tu.flatMap(x=>x.a[0]),...p.ev.filter(e=>e.w<10).map(e=>e.w)])].map(i=>p.yo[i]?.s).filter(Boolean).slice(0,4);col('fights').doc('p'+p.id).set({id:'p'+p.id,ts:p.ts,team:equipoPartida(p)?.id||'',tn:p.eq||'Partida guardada',mine:l,riv:p.riv.filter(Boolean).map(r=>r.s),res:p.res,txt:'',an:null,pa:p.id}).catch(()=>{})};
// Los combates con la forma corta de siempre: la usan la ayuda por IA y la nube
const combates8=async()=>(await Almacen.resumenes({})).map(r=>({id:r.turnos?'p'+r.id:r.id,ts:r.ts,team:r.equipo,tn:r.eqn,mine:[...r.le,...r.sy.filter(s=>!r.le.includes(s))].slice(0,4),riv:r.riv,res:r.res,txt:'',an:null,...(r.turnos?{pa:r.id}:{})}));
async function mete8(l,si=1){
 let r;try{await versiona8(1);r=await Partidas.mete(l,{equipos:teams,auto:si!==1})}catch(e){console.error(e);if(si)toast(Almacen.aviso||'No se han podido guardar las partidas. Prueba otra vez.');return {nuevas:[],unidas:[],mal:1}}
 r.nuevas.forEach(f=>apunta8(f.p));const n=r.nuevas.length,u=r.unidas.length;
 if(si)toast('<span>'+(n?n===1?'Partida guardada':`${n} partidas nuevas`:u?u===1?'Partida actualizada':`${u} partidas actualizadas`:si!==2||r.borradas?'No hay partidas nuevas':l.length?'Las partidas del lector ya están en «Mis partidas»':'El lector todavía no ha guardado ninguna partida')+(r.posibles?'.</span> <span>Revisa las posibles repetidas.':'')+'</span>');return r
}
// Guarda la versión de los equipos que han cambiado. Se llama al salir del editor, no en cada toque
async function versiona8(todos){const q=ls.g('ver-pend',{}),l=teams.filter(t=>todos||q[t.id]);if(!l.length)return;try{await Almacen.versiona(JSON.parse(JSON.stringify(l)),q);const z=ls.g('ver-pend',{});for(const k in q)if(z[k]===q[k])delete z[k];ls.s('ver-pend',z)}catch(e){console.error(e)}}
addEventListener('visibilitychange',()=>{if(document.hidden&&D)versiona8()});
// La vista en directo vive dentro de «Analizar combate». Al volver a pintar la lista se aparta y se vuelve a poner, para no cortar la conexión con el lector
const EN_LECTOR=location.hostname==='127.0.0.1',PAU=$('#panelauto');
const apartaVivo8=cierra=>{if(PAU.closest('#cb'))$('#s-panel').append(PAU);if(cierra&&salirDirecto){salirDirecto();salirDirecto=null}};
const vivo8=z=>{z.append(PAU);if(!salirDirecto&&U.tab==='combate')panel8()};
// Lo que se manda al lector y lo que hace falta para enseñarlo antes
function envioLector8(){
 const van=equiposLector(teams,M.reg);
 return {van,codigos:van.map(codifica),mancos:van.filter(t=>t.mons.some(x=>completaSet(x).du)).length,comparte:u=>comparte(tr('Mandar mis equipos al lector'),u),
  fichas:()=>{const {fichasDe}=fichasPanel({D,esc,nom,mov,forma,stat,completaSet});return van.map(t=>`<details><summary data-nt>${esc(nombrePropio(t))}</summary><div class="pa-fichas">${fichasDe(t)}</div></details>`).join('')}}
}
// «#panel?equipos=…» en 127.0.0.1: los equipos que llegan de la web o del móvil
async function llegan8(){
 let l=[];try{l=JSON.parse(new URLSearchParams(location.hash.split('?')[1]).get('equipos')).filter(x=>descodifica(x))}catch{}
 try{history.replaceState(history.state,'',rutaURL()+'#obs')}catch{}
 ponEnvio8(l.length?'va':'vacio');U.modo='obs';ir('combate',1);if(!l.length)return;
 ponEnvio8(await mandaLector(l)?'ok':'mal',l.length);if(U.tab==='combate'&&U.modo==='obs')combate()
}
// «#mandar-equipos» en la web: la abre el lector cuando en 127.0.0.1 no hay equipos. Los recoge y vuelve con ellos
function recoge8(){
 const l=enMovil8?[]:equiposLector(teams,M.reg).map(codifica);
 if(l.length&&!EN_LECTOR)return void location.replace(enlaceLector(l));
 try{history.replaceState(history.state,'',rutaURL()+'#obs')}catch{}
 if(!enMovil8&&!EN_LECTOR)ponEnvio8('vacio');U.modo='obs';ir('combate',1)
}
const abre8=id=>{const h=id?'#combate?p='+id:'#partidas';if(location.hash===h)return combate();try{history.replaceState({...history.state,ec5:{...history.state?.ec5,y:scrollY}},'')}catch{}location.hash=h};let visto8,turno8=0;
// Pestañas de «Analizar combate». Las tres últimas cargan sus archivos la primera vez que se abren
const SEC8={partidas:'Analizar partidas',obs:'Panel OBS',estadisticas:'Estadísticas',coach:'Coach IA',evolucion:'Evolución'};
const barra8=()=>`<div class="analizarMenu"><select aria-label="Apartados de Analizar" data-seccion8>${Object.entries(SEC8).map(([k,t])=>`<option value="${k}"${U.modo===k?' selected':''}>${t}</option>`).join('')}</select>${U.modo==='partidas'?'<small data-nt>'+Orden.t('analizar')+'</small>':''}</div>`,
 ataBarra8=c=>$$('[data-seccion8]',c).forEach(b=>b.onchange=()=>ir(b.value));
let carga8=null;
const cargaCoach=()=>carga8??=(async()=>{for(const a of ['coach-stats','coach-insights','coach-decisiones','coach-export','coach-datos','coach-prompts','coach-ui'])await new Promise((ok,mal)=>{const e=document.createElement('script');e.src=a+'.js?v='+ (a==='coach-ui'?'serie31':'6');e.onload=ok;e.onerror=()=>{e.remove();mal(new Error(a))};document.head.append(e)});
 CoachDatos.inicia({J:{D,P,limpio},nom,mov,obj:k=>D.items[k]?.e||'',hab,nat:ntx,est:x=>x,golpe,velo,frecuentes4,aSet,elegido4,analiza:analiza8,idioma:()=>LG,ranking:()=>fetch('https://raw.githubusercontent.com/alexxdelgado11-ui/entrenador-champions/estado-ranked/ranked.json',{signal:AbortSignal.timeout(6000)}).then(r=>r.ok?r:Promise.reject()).catch(()=>fetch('ranked.json')).then(r=>r.json())});
 CoachUI.inicia({D,P,U,ls,esc,nom,mov,obj:k=>D.items[k]?.e||'',hab,nat:ntx,ficha,toast,elige,opMon,nk,loc,tr,V_,TY,imT,copiar:alPorta,abre:abre8,ir,informe,equipos:()=>teams,reg:()=>M.reg,idioma:()=>nomL(),KE,mete:mete8,versiona:versiona8,
  // Una versión guardada vuelve a Mi equipo: sobre el mismo equipo o como uno aparte
  usa:async(v,aparte)=>{const t=teams.find(t=>t.id===v.equipo),mons=JSON.parse(JSON.stringify(v.mons));if(aparte||!t)return nuevoEq((t?.name||'Equipo').slice(0,30)+' v'+v.n,mons);await versiona8();const n=await Almacen.restauraVersion(v.id);t.mons=mons.map(limpio);await guarda('teams',t);U.team=t.id;ls.s('team',t.id);toast('Versión '+n.n+' creada');return n},
  suma:async l=>{let n=0;for(const t of l)if(!teams.some(x=>x.id===t.id)&&!equiposAnteriores.some(x=>x.id===t.id)){if((t.reg||'M-D')!==M.reg||!t.mons.every(permitido))equiposAnteriores.push(t);else teams.push(valida(t));n++}if(n)ls.s('teams',teams);
   const firma=t=>JSON.stringify([t.name,t.mons.map(limpio),t.plan||0]),dis=l.filter(t=>{const y=teams.find(x=>x.id===t.id);return y&&t.mons.every(permitido)&&firma(y)!==firma(t)});
   if(dis.length)setTimeout(()=>{if($('#dlg').open)return;pregunta(dis.length===1?`Ya tienes «${V_(dis[0].name)}», pero en la copia es distinto. ¿Guardar también el de la copia?`:`${dis.length} equipos de la copia ya existen aquí y son distintos. ¿Guardar también los de la copia?`,'Guardar los dos',()=>{dis.forEach(t=>teams.push(valida({...t,id:uidn(),name:nombreCopia(t.name)})));ls.s('teams',teams);toast('Hecho. Los tuyos no han cambiado.')})},50);
   return n},
  borraNube:id=>borra('fights','p'+id),apunta:apunta8})})().catch(e=>{carga8=null;throw e});
const cargando8=c=>{apartaVivo8();c.innerHTML=barra8()+'<div class="co-carga" role="status"><i></i>Cargando tus partidas…</div>';ataBarra8(c)},falla8=(c,e)=>{console.error(e);apartaVivo8(1);c.innerHTML=barra8()+`<div class="box vacio"><h2>No se han podido abrir tus partidas</h2><p>${esc(Almacen.aviso||'Comprueba tu conexión y prueba otra vez. No se ha borrado nada.')}</p><button class="go" id="z-r8">Reintentar</button></div>`;ataBarra8(c);$('#z-r8').onclick=()=>combate()};
async function coach8(c){const n=++turno8;if(U.modo!==c.dataset.m8)cargando8(c);try{await Promise.all([cargaCoach(),Almacen.abre()]);await versiona8(!(await Almacen.equipos()).length);if(n!==turno8)return;c.dataset.m8=U.modo;await CoachUI.monta(c,U.modo,{barra:barra8,ata:ataBarra8,vale:()=>n===turno8})}catch(e){if(n===turno8)falla8(c,e)}}
function panelOBS8(c){
 const n=++turno8;
 delete c.dataset.m8;
 apartaVivo8();
 verPanelOBS({z:c,barra:barra8,ata:ataBarra8,ls,esc,toast,LOCAL:EN_LECTOR,PC:'http://127.0.0.1:8771/',envio:envioLector8(),vivo:vivo8,
  trae:async()=>{try{
   const r=await fetch('/lector/partidas');
   if(!r.ok)throw Error();
   await mete8(await r.json(),2);
   if(n===turno8&&U.tab==='combate'&&U.modo==='obs')ir('partidas')
  }catch{toast('No encuentro el lector. Ábrelo en el ordenador de OBS.')}}
 });
 if(U.aVivo){U.aVivo=0;$('#pt-vivo').scrollIntoView({block:'start'})}
}
async function partidas8(c){const n=++turno8,ver=U.lista?'':/^#combate\?p=(\w+)$/.exec(location.hash)?.[1]||'',LOCAL=EN_LECTOR;delete c.dataset.m8;
 if(!c.querySelector('.pt-top,.pt-at'))cargando8(c);let una=null,L=[],dudas=[],pag=null;
 try{await Almacen.abre();if(ver)una=await Partidas.una(ver);else [L,dudas,pag]=[await Almacen.resumenes({}),await Almacen.dudas(),await Almacen.pagina({},{max:Math.max(10,U.ptN||0)})];if(pag)pag.van=n=>{U.ptN=n}}catch(e){if(n===turno8)falla8(c,e);return}
 if(n!==turno8)return;
 apartaVivo8(ver);verPartidas({j3:{P,D,tipo:t=>TY[t][0],mega},z:c,una,L,dudas,pag,barra:barra8,ata:ataBarra8,extras:async(z,f)=>{try{await cargaCoach();CoachUI.extras(z,f)}catch(e){console.error(e);z.innerHTML='<p class="err">No se ha podido cargar esta parte. Comprueba tu conexión.</p>'}},exporta:async ids=>{try{await cargaCoach();CoachUI.exporta({ids})}catch(e){console.error(e);toast('No se ha podido cargar. Comprueba tu conexión.')}},informe,balance:balanceEquipos(L),D,P,M,A:analiza8,T_,V_,esc,nom,mov,ficha,ls,loc,toast,pregunta,comparte,BASE:LOCAL?WEB:BASE,apunta:apunta8,quita:id=>borra('fights','p'+id),ver,abre:abre8,otra:otra8,ir,tr,copiar:alPorta,video:(f,z)=>leeGrabacion({f,z,D,P,S,IMG,M,esc,nom,nomx,mov,golpe,elegido4,frecuentes4,aSet,limpio,completaSet,forma,stat,velo,imT,elige,opMon,teams,codifica,descodifica,mete:mete8,abre:abre8})});
 if(visto8!==undefined&&visto8!==ver)scrollTo(0,0);visto8=ver;
 if(LOCAL&&!ver)fetch('/lector/partidas').then(r=>r.ok?r.json():[]).then(async l=>{const r=await mete8(l,0);if(r.nuevas.length+r.unidas.length&&U.tab==='combate'&&U.modo==='partidas')partidas8(c)}).catch(()=>{})}
// Otra pestaña ha guardado o borrado partidas: se repinta la lista si está a la vista y no se está haciendo nada en ella
let t8=0;Almacen.escucha((q,otra)=>{if(!otra||U.tab!=='combate'||U.modo!=='partidas'||/p=/.test(location.hash)||$('dialog[open]')||$('.pt-sel'))return;clearTimeout(t8);t8=setTimeout(()=>combate(),400)});
// Herramientas de antes y después del combate. Desde una partida guardada ya llevan sus Pokémon puestos
// Registro de la partida en texto, para que la IA analice con los turnos reales y no solo con lo que recuerde el jugador
const registro8=p=>{let a;try{a=analiza8(p)}catch{return ''}const n=a.n,pc=v=>Math.round(v)+' %';
 return 'REGISTRO DEL PANEL (turno a turno):\n'+a.paso.map(t=>(t.t?'T'+t.t:'Inicio')+': '+t.l.map(z=>z.nota?(z.w!=null?n(z.w)+' ':'')+z.nota:`${n(z.w)} usa ${z.txt}${z.crit?' (crítico)':''}${z.falla?' (falla)':''}${z.d.length?' → '+z.d.map(d=>`${n(d.w)} ${d.a===0?'debilitado':'−'+pc(d.de-d.a)+' (queda '+pc(d.a)+')'}`).join(', '):''}${z.x.length?' → '+z.x.map(x=>`${n(x.w)} ${({p:'se protege',e:'lo esquiva',n:'no le afecta'})[x.q]}`).join(', '):''}`).join('; ')).join('\n')+'\n\nMIS NOTAS: '};
const otra8=(m,p)=>{if(p){const t=teams.find(t=>t.name===p.eq)||teams.find(t=>p.yo.every(r=>r&&t.mons.some(x=>x.s===r.s)));if(t)U.team=t.id;
  U.riv=p.riv.filter(Boolean).map(r=>r.s);U.res=p.res||null;U.sel=[...new Set([...p.tu.flatMap(x=>x.a[0]),...p.ev.filter(e=>e.w<10).map(e=>e.w)])].map(i=>p.yo[i]?.s).filter(s=>cur()?.mons.some(x=>x.s===s)).slice(0,4);if(m==='despues'){U.txt=registro8(p);ls.s('txt',U.txt)}}
 U.pa=p&&m==='despues'?p.id:'';U.modo=m;U.out=null;combate();scrollTo(0,0)};
// «#traer» lo abre el lector en el ordenador del OBS: coge sus partidas y vuelve a la web publicada con ellas
async function traer8(t){const d=+new URLSearchParams(t.split('?')[1]).get('desde')||0;let l=null;try{const r=await fetch('/lector/partidas');if(r.ok)l=await r.json()}catch{}location.replace(WEB+'#'+(l?await Partidas.enlace(l.filter(p=>p.ts>d)):'partidas=viejo'))}
async function recibe8(t){U.modo='partidas';let l=null;try{if(t!=='partidas=viejo')l=await Partidas.abre(t)}catch{}try{history.replaceState(history.state,'',rutaURL()+'#partidas')}catch{}
 if(l){await mete8(l);const u=Math.max(+ls.g('partidas-pc',0)||0,...l.map(p=>+p.ts||0));if(t.startsWith('partidas='))ls.s('partidas-pc',u)}else toast(t==='partidas=viejo'?'Tu lector es antiguo. Descárgalo otra vez en «Cómo instalar el lector».':'Ese enlace no trae ninguna partida.');
 const una=l?.length===1&&await Partidas.una(l[0].id);U.tab==='combate'?una?abre8(una.id):combate():0}
// Si se cuenta desde una partida del lector (U.pa), se une a ella en vez de contar como otra
const apunta=async an=>{const t=cur();await versiona8(1);const ver=await Almacen.actual(t.id).catch(()=>'');await guarda('fights',{id:uidn(),ts:Date.now(),team:t.id,tn:t.name,mine:[...U.sel],eq:t.mons.map(x=>x.s),riv:[...U.riv],res:U.res,txt:U.txt,an,reg:M.reg,modo:'D',ver,...(U.pa?{pa:U.pa}:{})});U.pa='';U.sel=[];U.riv=[];U.res=null;U.txt='';ls.s('txt','');U.pics=[]};
const espera=(b,t)=>{b.disabled=true;b.textContent=t;$('#c-er').textContent=''};
async function leeRival(){if(!U.pics.length||U.riv.length)return;const r=await ia('En las capturas sale la vista previa o un momento de un combate de Pokémon Champions. Mi equipo es: '+cur().mons.map(nomx).join(', ')+'. Identifica los Pokémon del equipo RIVAL que se vean con claridad. Devuelve {"rival":["nombre en inglés o español"]}. No adivines los que no se vean.',U.pics.map(p=>p.b));for(const n of r?.rival||[]){const s=busca(n);if(s&&!U.riv.includes(s)&&U.riv.length<6)U.riv.push(s)}}
async function antes(){const b=$('#c-go');if(!U.riv.length&&!U.pics.length){$('#c-er').textContent='Añade al menos un Pokémon rival o sube una captura.';return}
 try{espera(b,'Mirando al rival…');await leeRival();if(!U.riv.length){combate();$('#c-er').textContent='No he reconocido a los rivales en la captura. Añádelos a mano.';return}b.textContent='Pensando la salida…';
 const r=await ia(`${CRITL()}\n\n${hechos(cur(),U.riv)}\n${await mis()}\nDime qué cuatro saco y el plan, como lo prepararía un jugador de VGC: condición de victoria, quién controla la velocidad, a quién amenazas en el turno 1 y qué hará el rival. JSON: {"salida":["",""],"detras":["",""],"porque":"máximo 2 frases","victoria":"tu condición de victoria y la del rival, en 1 frase","plan":["T1: jugada concreta de cada uno","T2: ...","Cierre: cómo ganas"],"cuidado":["máximo 3, concretos"],"rival":["",""]}. Los nombres de salida y detras, exactamente como en MI EQUIPO.`);U.out={...r,tipo:'antes'};combate();$('#c-o').scrollIntoView({block:'start'})}catch(e){combate();$('#c-er').textContent=fallo(e)}}
async function analiza(){const b=$('#c-go'),t=cur();if(!U.res){$('#c-er').textContent='Marca si ganaste o perdiste.';return}if(U.txt.trim().length<15&&!U.pics.length){$('#c-er').textContent='Cuéntame un poco el combate o sube una captura.';return}
 try{espera(b,'Analizando…');await leeRival();const r=await ia(`${CRITL()}\n\n${hechos(t,U.riv)}${lista(t)}\n\nSAQUÉ: ${U.sel.length?U.sel.map((s,i)=>nomx(t.mons.find(x=>x.s===s))+(i<2?' (delante)':' (detrás)')).join(', '):'no lo ha indicado; míralo en la captura o en el relato'}\nRESULTADO: ${U.res==='G'?'gané':'perdí'}\nRELATO: """${U.txt}"""\n${await mis()}\nAnaliza el combate como un entrenador de VGC que revisa la partida de su jugador. Mira, por este orden: condición de victoria de cada lado, salida y posicionamiento, control de velocidad (Viento Afín, Espacio Raro, prioridad, quién movía antes), uso de Protección y doble objetivo, Sorpresa e Intimidación, cambios y remates. Si hay REGISTRO DEL PANEL, apóyate en él y cita turnos (T3) y porcentajes reales; no inventes lo que no aparezca. Nada genérico: cada punto debe ser una jugada concreta de esta partida. JSON: {"nota":0-10,"resumen":"1 o 2 frases","victoria":"cuál era tu condición de victoria y cuál la del rival, en 1 frase","giro":"el turno y la jugada que decidieron el combate, en 1 frase","aspectos":[{"n":"Elección","v":0-10 o null},{"n":"Salida","v":0-10 o null},{"n":"Turnos","v":0-10 o null},{"n":"Cambios","v":0-10 o null}],"bien":["máximo 3"],"mejora":["máximo 3, jugadas concretas con su turno y qué había que hacer"],"cambia":[{"que":"cambio concreto en el equipo (movimiento, objeto, puntos o Pokémon)","por":"motivo"}],"salida":["",""],"detras":["",""],"porque":"por qué salir así","clave":"una frase"}. Usa null si el relato no da para valorar algo. "cambia" puede ir vacío: no toques el equipo si el fallo fue de jugada. Nombres exactamente como en MI EQUIPO.`,U.pics.map(p=>p.b));r.tipo='despues';await apunta(r);U.out=r;combate();$('#c-o').scrollIntoView({block:'start'})}catch(e){combate();$('#c-er').textContent=fallo(e)}}
const cuenta=l=>{const g=l.filter(f=>f.res==='G').length;return {n:l.length,g,p:l.length?Math.round(g/l.length*100):0}};
const grupos=(l,fn)=>{const o={};l.forEach(f=>fn(f).forEach(k=>(o[k]??=[]).push(f)));return Object.entries(o).map(([k,v])=>({k,...cuenta(v)}))};
const mis=async()=>{const l=(await combates8()).filter(f=>f.team===cur()?.id);if(l.length<4)return'';const s=grupos(l.filter(f=>f.mine.length>1),f=>[f.mine.slice(0,2).map(nom).sort().join(' + ')]).sort((a,b)=>b.n-a.n).slice(0,5);return `MIS DATOS REALES CON ESTE EQUIPO: ${l.length} combates, ${cuenta(l).p}% ganados. Salidas: ${s.map(x=>`${x.k} ${x.g}/${x.n}`).join('; ')}.`};
// ---------- inicio ----------
const ANUN=()=>NV.anuncios?'<aside class="anu" aria-label="Publicidad"><small>Publicidad</small></aside>':'';
const canalesVisibles=()=>(NV.canales||[]).filter(c=>!VistaEC.mencion(c.nombre));
const canalH=n=>{if(VistaEC.mencion(n))return esc(VistaEC.t('comunidad'));const c=(NV.canales||[]).find(x=>nk(x.nombre)===nk(n));return c?.enlace?`<a href="${esc(c.enlace)}" target="_blank" rel="noopener" data-nt>${esc(n)}</a>`:`<span data-nt>${esc(n)}</span>`};
const txe=(o,k)=>VistaEC.texto(LG==='es'?o[k]:o[k+'_en']||o[k]);
function miniatura9(v,grande){const id=idYT(v),L=['mqdefault','hqdefault'].map(k=>'https://i.ytimg.com/vi/'+id+'/'+k+'.jpg');return id?imagen('mini9',grande?L.reverse():L,' loading="lazy" referrerpolicy="no-referrer"'):''}
const enlacesVideo=v=>(v.equipos||[]).map(e=>`<a class="bt" href="#eq-${esc(e.id)}">Ver equipo · <span data-nt>${esc(e.codigo||e.autor)}</span></a>`).join('');
const vidH=v=>`<article class="box vi"><a class="vl" href="${esc(v.enlace)}" target="_blank" rel="noopener"><span class="foto9">${miniatura9(v)}<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38"/><path d="M32 24l26 16-26 16z"/></svg></span><b data-nt>${esc(txe(v,'titulo'))}</b></a><span class="row">${v.pais?paisT(v.pais):''}<small>${canalH(v.canal)} · ${v.fecha?`<span data-nt>${fd(v.fecha)}</span>`:'<span>Fecha pendiente</span>'}${v.idioma?` · <span>En ${esc(v.idioma)}</span>`:''}</small></span>${enlacesVideo(v)}</article>`;
const nomT=n=>VistaEC.texto(LG==='es'?n.split(' / ')[0]:n.split(' / ').pop());
let destacados7;
function seleccionInicio(){
 if(destacados7)return destacados7;
 // Cada forma conserva una ficha por combinación, aunque cambie el orden.
 const sets=new Map(),sinMovimientos=new Map(),conMovimientos=new Set();
 for(const e of M.equipos)for(const [i,x] of e.m.entries()){
  const nombre=forma(x).n,movs=x.m.filter(Boolean).sort();
  const lista=movs.length?sets:sinMovimientos;
  const clave=movs.length?nombre+'|'+movs.join('|'):nombre;
  if(movs.length)conMovimientos.add(nombre);
  const faltas=e.faltas[i];
  if(lista.get(clave)?.faltas.length<=faltas.length)continue;
  lista.set(clave,{x,faltas,o:{fecha:e.fecha,fuente:e.fuente||e.nombre,enlace:e.enlace}})
 }
 const ronda=[...sets.values()];
 for(const [nombre,v] of sinMovimientos)if(!conMovimientos.has(nombre))ronda.push(v);
 for(let i=ronda.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[ronda[i],ronda[j]]=[ronda[j],ronda[i]]
 }
 return destacados7=ronda
}
let relojInicio;
function rotaciones(){
 clearInterval(relojInicio);
 const comunidad=$('#i-comunidad'),conId=M.equipos.filter(e=>e.codigo);
 const vistos=new Set,lista=sinIdRepetido(conId.length?conId:M.equipos).filter(e=>{
  const clave=e.m.map(x=>forma(x).e).sort().join('|');
  if(vistos.has(clave))return false;
  vistos.add(clave);return true
 });
 function pasarEquipo(paso){
  if(!lista.length)return;
  U.indiceComunidad=((U.indiceComunidad??ls.g('vis',0))+paso+lista.length)%lista.length;
  $('#i-seis').innerHTML=tarj(lista[U.indiceComunidad].m,36);
  const e=lista[U.indiceComunidad];
  $('#autorInicio').textContent=[e.autor,e.codigo].filter(Boolean).join(' · ');
  const boton=$('#idInicio');
  boton.hidden=!e.codigo;
  $('[data-ir="copiar"]',comunidad).hidden=!!e.codigo;
  boton.onclick=()=>alPorta(e.codigo,boton,'ID copiado');
  $('#i-guarda').onclick=ev=>{
   ev.stopPropagation();
   const pendiente=e.faltas.some(f=>f.length);
   nuevoEq(txe(e,'nombre'),e.m,pendiente?e.id:null);
   toast(pendiente?'Borrador guardado en Mis equipos':'Guardado en Mis equipos','Ver mis equipos',()=>selector5())
  }
 }
 pasarEquipo(0);
 const torneo=$('#i-torneo'),TL=vivos();let iTor=Math.max(0,U.torIni||0);
 function pasarTorneo(paso){
  if(!torneo||!TL.length)return;
  iTor=(iTor+paso+TL.length)%TL.length;
  torneo.innerHTML=torT(TL[iTor]);
  $('[data-ir]',torneo).onclick=()=>ir('calendario');
  $$('[data-tor]',torneo).forEach(b=>{b.hidden=TL.length<2;b.onclick=()=>{pasarTorneo(+b.dataset.tor);$(`[data-tor="${b.dataset.tor}"]`,torneo)?.focus()}})
 }
 pasarTorneo(0);
 $$('[data-paso]',comunidad).forEach(b=>{
  b.hidden=lista.length<2;
  b.onclick=ev=>{ev.stopPropagation();pasarEquipo(+b.dataset.paso)}
 });
 const pausa=$('#i-pausa'),videos=$('#i-videos'),canales=$('#i-canales'),online=$('#i-online');
 let turno=ls.g('vis',0)*2,parado=ls.g('pausaInicio',true);
 function pintar(){
  pausa.textContent=parado?'Reanudar rotación':'Pausar rotación';
  const grupo=(l,n)=>Array.from({length:Math.min(n,l.length)},(_,i)=>l[(turno+i)%l.length]);
  videos.innerHTML=grupo(VID,2).map(vidH).join('')||'Vídeos pendientes.';
  canales.innerHTML=grupo(canalesVisibles(),4).map(c=>canalH(c.nombre)).join(' · ')
 }
 pausa.onclick=()=>{parado=!parado;ls.s('pausaInicio',parado);pintar()};
 $('#i-otros').onclick=()=>{turno+=2;pintar()};
 pintar();Emisiones.inicio(online,canalesVisibles());
 let vueltas=0;
 relojInicio=setInterval(()=>{
  if(!videos.isConnected||U.tab!=='inicio')return clearInterval(relojInicio);
  if(document.hidden){vueltas=9;return}
  if(++vueltas%10===0)Emisiones.inicio(online,canalesVisibles());
  if(parado)return;
  const leyendo=e=>e&&(e.matches(':focus-within')||matchMedia('(hover:hover)').matches&&e.matches(':hover'));
  if(lista.length>1&&!leyendo(comunidad)&&comunidad.getBoundingClientRect().bottom>0)pasarEquipo(1);
  if(torneo&&TL.length>1&&!leyendo(torneo)&&torneo.getBoundingClientRect().bottom>0)pasarTorneo(1);
  if(!leyendo($('#i-d'))&&$('#i-d')?.getBoundingClientRect().bottom>0){U.de++;tDest()}
  if(!leyendo(videos)&&!leyendo(canales)&&canales.getBoundingClientRect().bottom>0){turno+=2;pintar()}
 },30000)
}
function tDest(){const z=$('#i-d'),L=seleccionInicio();if(!z)return;if(!L.length){z.remove();return}U.de=((U.de??ls.g('vis',0))+L.length)%L.length;const {o,x,faltas}=L[U.de];
 z.innerHTML=`<span class="gra">${fx(x,104)}</span><div class="set"><small>Set destacado</small><strong data-nt>${esc(nomx(x))}</strong><p>${esc(faltas.includes('movimientos')?(x.m.some(Boolean)?'Movimientos publicados (lista parcial)':'Sin movimientos publicados'):'')}</p><span>${x.m.filter(Boolean).map(k=>`<em style="--c:${TY[D.moves[k].t][1]}">${cati(D.moves[k].c)}${imT(D.moves[k].t)}${esc(mov(k))}${prioridades(k)}</em>`).join('')}</span><small>${faltas.includes('objeto')?esc(tr('Objeto pendiente')):imO(x.i)+esc(obj(x.i))} · <span data-nt>${faltas.includes('naturaleza')?esc(tr('Naturaleza pendiente')):NT[x.n][0]}</span></small>${VistaEC.linea(o.fecha)}<span class="row"><button class="go" id="i-caja">Guardar en Mi caja</button><button id="i-ds">Ver sus sets</button><button class="fl" id="i-d1" aria-label="Set anterior">‹</button><button class="fl" id="i-d2" aria-label="Set siguiente">›</button></span></div>`;
 const boton=$('#i-caja'),set=limpio(x),sets=setsCaja();
 const existe=sets.some(y=>JSON.stringify(y)===JSON.stringify(set));
 const guardado=()=>{boton.classList.add('enCaja');boton.textContent='✓ Ver en Mi caja';boton.onclick=()=>miCaja4(set)};
 if(existe)guardado();
 else boton.onclick=()=>{
  if(guardaEnCaja(x))guardado()
 };
 $('#i-ds').onclick=()=>{U.px=x.s;U.pq='';ir('pokedex')};$('#i-d1').onclick=()=>{U.de--;tDest();$('#i-d1').focus()};$('#i-d2').onclick=()=>{U.de++;tDest();$('#i-d2').focus()}}
const seisOk=b=>Array.from({length:6},(_,i)=>{const x=Array.isArray(b)?b[i]:null;return typeof x==='string'&&P[x]?x:null});
const torT=e=>{const ya=LoNuevo.fase(e)==='jugando',p=!ya&&e.ins&&new Date(e.ins)>new Date(),[a,b,h]=dd(p?e.ins:e.t),s=estado(e);return `<div class="to2"><span class="fe1"><b data-nt>${a}</b><span data-nt>${b}</span></span><div><small>${ya?'Se está jugando':p?'Se abre la inscripción':'Próximo torneo'}</small><h3 data-nt>${esc(nomT(e.n))}</h3></div></div><p><b>${ya?LoNuevo.cuenta(e):cuando(p?e.ins:e.t)}</b>${ya||LoNuevo.soloDia(e)&&!p?'':` · <span data-nt>${h}</span>`}</p><span class="row">${paisT(e.pais)}<a class="bt v" href="${esc(e.url)}" target="_blank" rel="noopener">${s==='abierta'?'Apuntarme':'Ver torneo'}</a></span><span class="row"><button class="lk" data-ir="calendario">Ver todos los torneos</button><button class="fl" data-tor="-1" aria-label="Torneo anterior">‹</button><button class="fl" data-tor="1" aria-label="Torneo siguiente">›</button></span>`};
// Cálculo del día: el mismo para todos hasta medianoche UTC. Sale de los más usados y busca uno que esté en el aire.
let dia4;
function calculoDia(){
 if(dia4!==undefined&&dia4?.rev!==M.rev)dia4=undefined;
 if(dia4!==undefined)return dia4;
 let n=hoy*7919%2147483647||1,plan=null;const L=M.uso.slice(0,30).map(u=>P[u[0]]),azar=k=>(n=n*48271%2147483647)%k;
 for(let i=0;i<60&&L.length>1;i++){
  const p=L[azar(L.length)],q=L[azar(L.length)];if(bas(p.n)===bas(q.n))continue;
  const [a,d]=[p,q].map(m=>deMon(m.of||m.n,m.st)),r=a.m.filter(k=>!MULTI[k]&&!POT[k]).map(k=>golpe(a,d,k)).filter(r=>r?.hi).sort((x,y)=>y.hi-x.hi)[0];if(!r)continue;
  if(r.ko?.n===1&&r.ko.chance>.1&&r.ko.chance<.9){plan={a,d,r};break}
  if(r.hi>=50&&(!plan||Math.abs(r.hi-100)<Math.abs(plan.r.hi-100)))plan={a,d,r}
 }
 return dia4=plan&&{...plan,rev:M.rev}
}
const rangoTx=r=>[r.lo,r.hi].map(v=>v.toLocaleString(loc(),{minimumFractionDigits:1,maximumFractionDigits:1})).join('–')+' %';
const diaH=()=>{const q=calculoDia();if(!q)return '';const {a,d,r}=q,c=v=>Math.max(0,100-v).toFixed(1)+'%';
 return `<button class="dia4" id="i-dia"><small>Ver el cálculo</small><span class="duoDia">${fx(a,46)}<b data-nt>${esc(nomx(a))}</b><i aria-hidden="true">→</i>${fx(d,46)}<b data-nt>${esc(nomx(d))}</b></span><span class="movDia" data-nt>${cati(D.moves[r.k].c)}${imT(D.moves[r.k].t)}${esc(mov(r.k))}</span><strong data-nt>${rangoTx(r)}</strong><span class="vida2Barra" aria-hidden="true" style="--v2min:${c(r.hi)};--v2max:${c(r.lo)};--v2antes:100%"></span><span>${koTxt(r)}</span></button>`};
// Los países con algo que contar: su último torneo con ganador y equipo completo, y el siguiente si ya se conoce. Los más recientes primero
const paisesInicio=()=>PAISES.map(p=>{const L=tpDe(p),u=L.find(e=>tpHecho(e)&&e.ganador&&!e.parcial&&e.equipo?.length===6&&e.equipo.every(x=>P[busca(x)]));return u&&{p,u,n:L.length,sig:L.find(e=>!tpHecho(e))}}).filter(Boolean).sort((a,b)=>b.u.fecha.localeCompare(a.u.fecha)||b.n-a.n).slice(0,4);
const paisH=({p,u,n,sig})=>`<button class="pais8" data-pais="${esc(p)}"><span class="p8-t"><b><span data-nt>${Catalogo.bandera(p)}</span><span>${esc(p)}</span></b><small>${n===1?'1 torneo':`${n} torneos`}</small></span>
<span class="p8-u"><small><span>Último torneo</span> · <span data-nt>${tpFecha(u)}</span></small><span data-nt>${esc(u.nombre)}</span></span>
<span class="p8-g"><span>Ganador</span> <b data-nt>${esc(u.ganador)}</b></span>
<span class="p8-e" role="img" aria-label="${esc(u.equipo.map(x=>nom(busca(x))).join(', '))}">${u.equipo.map(x=>ficha(P[busca(x)],34)).join('')}</span>
${sig?`<span class="p8-s"><small>${tpYa(sig)?'Se está jugando':'Próximo torneo'}</small> <span data-nt>${tpFecha(sig)} · ${esc(sig.nombre)}</span></span>`:''}</button>`;
let relojCartas,observadorCarta;
function muestraInicio(){
 clearInterval(relojCartas);observadorCarta?.disconnect();
 const z=$('#ejemplo-carta'),b=$('#pausa-cartas'),lista=M.uso.slice(0,60).map(u=>u[0]).filter(s=>P[s]);
 // Con las animaciones del sistema apagadas empieza quieta. Quien pide moverlas aquí o en Cartas las ve moverse siempre
 const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let pausa=true,ocupado=false,fondo,ultimo,carta;
 const etiqueta=()=>b.textContent=!pausa?'Pausar':quieto?'Animar las cartas':'Reanudar',mueve=()=>carta&&CartasVivos.mueve(carta.c,pausa?null:carta.anima,24);
 etiqueta();b.onclick=()=>{pausa=!pausa;etiqueta();if(quieto){ls.s('cartas',{...ls.g('cartas',{}),mover:!pausa});if(carta)CartasVivos.pide(!pausa)}if(carta)mueve();else pinta()};
 async function pinta(){
  if(!z.isConnected){clearInterval(relojCartas);return}
  if(ocupado||document.hidden||!z.offsetWidth||!lista.length)return;
  const r=z.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  ocupado=true;
  try{
   await cargaCartas();
   const opciones=lista.filter(s=>s!==ultimo),s=opciones[Math.floor(Math.random()*opciones.length)]||lista[0],c=document.createElement('canvas');
   const o=await EquipoCartas.muestra(c,deMon(s),kCartas(),fondo);
   fondo=o.f;carta={c,anima:o.anima};ultimo=s;z.replaceChildren(c);mueve();z.title='Ver cartas · '+P[s].e
  }catch(err){console.warn('Vista previa de cartas',err)}finally{ocupado=false}
 }
 const iniciar=()=>{
  clearInterval(relojCartas);
  if(!z.firstChild)pinta();
  relojCartas=setInterval(()=>{if(!pausa||!z.firstChild)pinta()},6000)
 };
 if('IntersectionObserver' in window){
  observadorCarta=new IntersectionObserver(([e])=>{
   if(!z.isConnected)return;
   if(e.isIntersecting)iniciar();else clearInterval(relojCartas)
  });
  observadorCarta.observe(z)
 }else iniciar()
}
function inicio(){desmonta7();const c=$('#in'),bo=seisOk(U.bo??ls.g('borr',null)),hay=bo.filter(Boolean).length,six=bo.map(x=>{if(!x)return {m:null};const m=forma(deMon(x));return {m,ms:!!m.of}}),T=vivos(),ofi=T.find(e=>e.of&&e.ins&&new Date(e.ins)-Date.now()<4*864e5)||T.find(e=>e.of&&new Date(e.t)-Date.now()<8*864e5)||T.find(e=>estado(e)==='abierta')||T[0],n=NOT[0],id=resumenComunidad().codigos;
 c.innerHTML=`<div class="accesosInicio" data-nt><button id="misInicio" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="7" r="3.5"/><circle cx="17" cy="7" r="3.5"/><circle cx="7" cy="17" r="3.5"/><circle cx="17" cy="17" r="3.5"/></svg>${VistaEC.t("mios")}</button><button id="cajaInicio" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v10h16V10M2 4h20v6H2zM9 14h6"/></svg>${VistaEC.t("caja")}</button></div>
 <div class="hero" data-cantidad="${hay}"><div class="he"><h2>${hay===6?'Equipo completo':hay?`Van ${hay} de 6`:'Crea tu equipo'}</h2><p>Elige seis Pokémon o empieza con el ID de un equipo.</p><div class="row"><button class="go" id="i-a">${hay?'Seguir eligiendo':'Crear mi equipo'}</button><button class="gh" id="i-e">${hay?'Vaciar':'Copiar por ID'}</button></div></div><canvas id="i-c" aria-hidden="true"></canvas><div class="sr">${six.map((o,i)=>`<button data-mi="${i}">${o.m?esc(o.m.e):'Elegir Pokémon'}</button>`).join('')}</div></div>
 <div class="row pc7">${CERRADOS?'':'<a class="bt entra-live" href="#combates">Combates<small data-nt>'+Orden.t("jugar")+'</small></a>'}<a class="bt accesoMovil" href="#meta" data-nt>Meta</a><a class="bt accesoMovil" href="#copiar">Comunidad</a><a class="bt entra-live" href="#partidas">Analizar<small data-nt>${Orden.t("revisar")}</small></a><a class="bt rankedInicio" href="#ranked">Ranked</a><a class="bt" href="#pokedex">Pokédex</a></div>
 <div class="mos">
 <article class="po lim an" id="i-comunidad"><h3>Comunidad</h3><div id="fecha-inicio"></div><p>${id?`<b>${id}</b> <span>códigos para copiar.</span>`:'Elige el que te guste y empieza a jugar.'}</p>
 <div id="i-seis"></div><strong id="autorInicio" data-nt></strong>
 <div class="row"><button data-ir="copiar">Ver equipos</button><button id="idInicio" hidden>Copiar ID</button><button id="i-guarda">Guardar equipo</button><button class="fl" data-paso="-1" aria-label="Equipo anterior">‹</button><button class="fl" data-paso="1" aria-label="Equipo siguiente">›</button></div></article>
 <article class="po lil" id="i-cartas"><div><h3>Cartas</h3><p>Crea una carta o abre tu álbum.</p><button id="ver-cartas" class="pbt" data-ir="cartas">Ver cartas</button><button id="pausa-cartas">Pausar</button></div><label for="ver-cartas" id="ejemplo-carta" aria-hidden="true"></label></article>
 ${ofi&&(U.torIni=T.indexOf(ofi),1)?`<article class="po to1" id="i-torneo">${torT(ofi)}</article>`:`<article class="po to1"><h3>Torneos</h3><p>Ahora no hay torneos en la lista.</p></article>`}
 <article class="po cue"><h3>Daño del día</h3>${diaH()||'<p>Elige quién ataca, quién recibe y con qué. Te lo digo en una frase.</p>'}<button class="pbt" data-ir="dano">Calcular daño</button></article>
 ${n?`<button class="po not" id="notInicio"><span class="row">${paisT(n.pais)}<small data-nt>${n.fecha?fd(n.fecha):''}</small></span><h3 data-nt>${esc(txe(n,'titulo'))}</h3><p data-nt>${esc(txe(n,'texto'))}</p></button>`:''}
 <article class="po vio" id="i-meta" data-nt><h3>Meta</h3><button data-ir="meta">${MetaIdioma(LG).mas}</button></article>
 <div class="po pap an"><article id="i-d"></article><button id="i-pausa">Pausar rotación</button></div>
 <button class="po ayu" data-ir="chat"><h3>¿Dudas con tu equipo?</h3><p>Respuestas a lo que más se pregunta y ayuda con IA si conectas una.</p><span class="pbt">Pedir ayuda</span></button>
 </div>${ANUN()}
 <div class="rotar"><h3>Vídeos y canales VGC</h3><button id="i-otros">Otros vídeos</button><button data-ir="videos">Ver todos</button></div>
 <div id="i-videos" class="grid"></div><div id="i-canales"></div>
 <article class="box"><h3>Quién está en directo ahora</h3><div id="i-perfiles">${Emisiones.perfiles()}</div><div id="i-online" aria-live="polite"></div></article>`;
 $$('[data-ir]',c).forEach(b=>b.onclick=ev=>{if(!ev.target.closest('[data-favorito]'))ir(b.dataset.ir)});muestraInicio();const tarjeta=$('#i-meta');conEquipos(()=>{if(tarjeta.isConnected&&U.tab==='inicio')$('#fecha-inicio').innerHTML=VistaEC.linea(M.rev,resumenComunidad().equipos);if(tarjeta.isConnected&&U.tab==='inicio')MetaInicio.mostrar(tarjeta,{svg:NAV.find(x=>x[0]==='meta')[2],U,M,LG,P,esc,obj,nom,imO,ficha,mov,hab,NT,tr,ir,sinIdRepetido,mega})});if($('#i-dia'))$('#i-dia').onclick=()=>{const {a,d,r}=calculoDia();Object.assign(U,{a:limpio(a),d:limpio(d),mv:a.m.indexOf(r.k),f2:null,consulta:false,pregunta:'',det:'',modoD:'uno'});ir('dano')};tDest();rotaciones();
 const pon6=()=>{if(bo.every(Boolean)){const L=montaSets(bo);ls.s('borr',U.bo=Array(6).fill(null));nuevoEq(nombreLibre(),L);toast('Equipo listo y guardado en este navegador')}else{ls.s('borr',U.bo=bo);inicio()}},meter=i=>seis(bo,pon6,i);$$('[data-mi]',c).forEach(b=>b.onclick=()=>meter(+b.dataset.mi));
 if(n)$('#notInicio').onclick=()=>fichaNoticia(0);
 $('#misInicio').onclick=()=>selector5();$('#cajaInicio').onclick=()=>miCaja4();
 $('#i-a').onclick=()=>meter();$('#i-e').onclick=()=>{if(hay){if(confirm(Orden.t('vaciar'))){bo.fill(null);pon6()}}else copiaId()};arena($('#i-c'),six,meter);if(movil7())monta7()}
// ---------- mi equipo ----------
const pest=(k,L,q)=>`<div class="seg wr" role="group">${L.map(o=>`<button data-${k}="${o[0]}" aria-pressed="${q===o[0]}">${o[1]}</button>`).join('')}</div>`;
const tira=(t,at)=>`<div class="ban">${t.mons.map((x,i)=>`<button class="hue" ${at}="${i}" data-nt>${fx(x,40)}<span>${esc(nomx(x))}</span></button>`).join('')}${Array.from({length:6-t.mons.length},()=>'<span class="hue v"><span class="vac"></span><span>Libre</span></span>').join('')}</div>`;
const anade=(t,s)=>{if(t.mons.some(x=>mismo(x.s,s))){toast('No puedes llevar dos veces el mismo Pokémon.');return}const y=elegido4(s);if(t.mons.some(x=>x.i===y.i))y.i='';t.mons.push(y);guardaT(t);equipo()};
function nombreLibre(){
 const usados=new Set(teams.map(t=>t.name.trim().toLowerCase()));
 let i=1;while(usados.has('equipo '+i))i++;
 return 'Equipo '+i
}
// Lo que le falta a un set: también cuenta los movimientos a medias y el objeto sin poner
const faltasDe=x=>[...new Set([...[...(x.sc||'')].map(k=>FALTA[k]),...(x.i?[]:['objeto']),...(x.p.some(Boolean)?[]:['puntos']),...(x.m.filter(Boolean).length<Math.min(4,P[x.s].m.length)?['movimientos']:[])])];
const nombreCopia=n=>{const b=n.slice(0,30),u=new Set(teams.map(t=>t.name));let c=b+' (2)',i=2;while(u.has(c))c=b+' ('+ ++i+')';return c};
// Editor en línea de Mi equipo. El diálogo clásico sigue disponible para sets y repartos.
let seleccionFicha={};
const sexoFijo=s=>G().species.get(s.toLowerCase().replace(/[^a-z0-9]/g,''))?.gender;
const apodoSeguro=s=>String(s||'').toWellFormed().replace(/[()@|\[\]\r\n]/g,'').trim().slice(0,18).toWellFormed();
function fichaEquipo(t,c,ctx){
 const i=seleccionFicha.id===t.id?Math.min(seleccionFicha.i,t.mons.length-1):0;
 const x=t.mons[i],zona=$('#fichaEquipo',c),estrecho=()=>!ctx&&matchMedia('(max-width: 899px)').matches;
 const seleccionar=j=>{seleccionFicha={id:t.id,i:j}};
 const volver=()=>zona?.scrollIntoView({block:'nearest'});
 // ctx: la misma ficha usada fuera de Mi equipo (p. ej. para editar un set de Mi caja).
 const guardar=ctx?ctx.guardar:()=>{guardaT(t);equipo()},guardaSolo=ctx?()=>{}:()=>guardaT(t);
 $$('[data-e]',c).forEach(b=>{
  b.setAttribute('aria-pressed',String(+b.dataset.e===i));
  b.onclick=()=>{seleccionar(+b.dataset.e);equipo();$('#fichaEquipo').scrollIntoView({block:'start'})}
 });
 const agregar=$('#q-a',c);
 if(agregar)agregar.onclick=()=>buscar('nuevo',agregar);
 if(!x){zona.hidden=true;return}
 const m=forma(x),base=P[x.s],fijo=sexoFijo(x.s);
 const campo=(k,n,v)=>`<label>${n}<button data-campo="${k}">${v}</button></label>`;
 const total=()=>x.p.reduce((a,b)=>a+b,0);
 zona.innerHTML=`<div class="barraFicha">
 <label>Apodo<input id="apodoEq" maxlength="18" placeholder="${esc(m.e)}" value="${esc(x.apodo)}"></label>
 <div id="accionesFicha">${ctx?'':'<button id="copiarFicha">Copiar en texto</button>'}<button id="masMov" ${x.m.filter(Boolean).length>=4?"hidden":""}>Añadir movimiento</button>${ctx?'':'<button id="quitarFicha">Borrar Pokémon</button>'}</div></div>
 <div class="columnasFicha">
 <div class="identidadFicha"><div class="retratoFicha">${fx(x,100)}<strong>${esc(m.e)}</strong><div class="tiposEq">${m.t.map(tag).join(" ")}</div></div>
 <div class="camposFicha">${campo('s','Pokémon',esc(base.e))}${campo('i','Objeto',x.sc?.includes('i')?'Sin confirmar':imO(x.i)+esc(obj(x.i)))}${campo('a','Habilidad',x.sc?.includes('a')?'Sin confirmar':esc(hab(x.a)))}</div></div>
 <div class="datosFicha"><strong>Detalles</strong><div class="lineaFicha"><label>Nivel<b>50</b></label><label>Sexo${fijo?`<b>${({N:'—',M:'♂',F:'♀'})[fijo]}</b>`:`<select id="sexoEq"><option value="">—</option><option value="M">♂</option><option value="F">♀</option></select>`}</label>
 <label>Shiny<button id="brilloEq" aria-pressed="${!!x.shiny}">${x.shiny?'Sí':'No'}</button></label></div>
 <label>Naturaleza<select id="natEq">${x.sc?.includes('n')?'<option value="">Sin confirmar</option>':''}${ntOrden().map(n=>`<option value="${n}">${ntx(n)}</option>`).join('')}</select></label>
 <small class="natCompleta" data-nt>${esc(ntx(x.n))}</small>${m.of?`<small>Mega · ${esc(hab(m.a[0]))}</small>`:''}</div>
 <div class="ataquesFicha"><strong>Movimientos</strong>${x.m.map((k,j)=>`<button data-campo="${j}" aria-label="Movimiento ${j+1} · ${esc(mov(k))}">${k?imT(D.moves[k].t)+esc(mov(k)):'＋ Elegir movimiento'}</button>`).join('')}</div>
 <div class="puntosFicha"><div><strong>Estadísticas</strong><b id="sumaEq"></b></div><p class="explicaEq" data-nt>${Orden.t("puntos")}</p>
 ${KE.map((n,j)=>`<label for="ptEq${ctx?'C':''}${j}"><span>${n}${marcaNaturaleza(x,j)}</span>${flechaPt('data-pt',j+',-1',n,-1)}<input id="ptEq${ctx?'C':''}${j}" aria-label="Puntos de ${V_(n)}" type="range" min="0" max="32" value="${x.p[j]}">${flechaPt('data-pt',j+',1',n,1)}<b></b><input type="number" aria-label="Repartir en ${V_(n)}" min="0" max="32" value="${x.p[j]}"></label>`).join('')}</div></div>
 <div class="pieFicha"><button id="avanzadoEq">Sets, repartos y consejos</button>${ctx?'':'<button id="cajaFicha">Guardar en Mi caja</button><button id="compartirFicha">Compartir enlace</button>'}</div>`;
 zona.append($(".barraFicha",zona));
 const quitar=()=>{t.mons.splice(i,1);guardar();toast('Pokémon quitado','Deshacer',()=>deshace(t))};
 if(ctx)$('#avanzadoEq',zona).onclick=()=>editor(x,y=>{t.mons[i]=y;ctx.reabrir()},null,false,true);
 else{
 $('#quitarFicha',zona).onclick=()=>pregunta('¿Quitar a '+m.e+' del equipo?','Quitar',quitar);
 $('#avanzadoEq',zona).onclick=()=>editor(x,y=>{t.mons[i]=y;guardar()},quitar,0,0,U.vuelta&&{liga:U.vuelta.liga,otros:t.mons.filter((_,j)=>j!==i).map(r=>r.s)});
 $('#copiarFicha',zona).onclick=e=>alPorta(sdTxt(t),e.currentTarget,'Equipo copiado en texto');
 $('#compartirFicha',zona).onclick=()=>compartir5(t);$('#cajaFicha',zona).onclick=()=>guardaEnCaja(x);
 }
 $('#apodoEq',zona).oninput=e=>{x.apodo=apodoSeguro(e.target.value);guardaSolo()};
 if(!fijo){$('#sexoEq',zona).value=x.sexo||'';$('#sexoEq',zona).onchange=e=>{x.sexo=e.target.value;guardaSolo()}}
 $('#brilloEq',zona).onclick=()=>{x.shiny=!x.shiny;guardar()};
 $('#natEq',zona).value=x.sc?.includes('n')?'':x.n;
 $('#natEq',zona).onchange=e=>{if(e.target.value){x.n=e.target.value;confirmar('n');guardar()}};
 function confirmar(k){if(x.sc)x.sc=x.sc.replace(k,'')}
 // Al guardar se repinta la ficha: el foco vuelve al mismo control de la ficha nueva
 const enfoca=s=>$('#fichaEquipo '+s,ctx?c:document).focus({preventScroll:true});
 $$('.puntosFicha label',zona).forEach((fila,j)=>{
  const [barra,num]=$$('input',fila);
  function actualizar(v,cambio=true){
   if(cambio)x.p[j]=Math.max(0,Math.min(32,66-total()+x.p[j],Math.round(+v)||0));
   num.value=barra.value=x.p[j];
   $('b',fila).textContent=stat(m,x,j);
   $('#sumaEq',zona).textContent=total()+' / 66';
  }
  actualizar(x.p[j],false);
  barra.oninput=()=>actualizar(barra.value);
  barra.onchange=()=>{guardar();enfoca('#'+barra.id)};
  num.onchange=()=>{actualizar(num.value);guardar()};
  $$('[data-pt]',fila).forEach(b=>b.onclick=()=>{
   const antes=x.p[j];actualizar(antes+ +b.dataset.pt.split(',')[1]);
   if(x.p[j]!==antes){guardar();enfoca('[data-pt="'+b.dataset.pt+'"]')}
  })
 });
 $$('[data-campo]',zona).forEach(b=>b.onclick=()=>buscar(b.dataset.campo,b));
 $('#masMov',zona).onclick=()=>{
  const j=x.m.indexOf('');
  if(j<0){toast('Ya hay cuatro. Elige cuál quieres cambiar.');return $('.ataquesFicha',zona).scrollIntoView({block:'center'})}
  $('[data-campo="'+Math.max(0,j)+'"]',zona).click()
 };
 if(!ctx&&!estrecho())buscar('s',null);
 function buscar(k,boton){
  const nuevo=k==='nuevo',esMon=nuevo||k==='s',esMov=/^[0-3]$/.test(k);
  const movil=estrecho(),d=$('#dlg'),panel=movil?$('#dl'):$('#listaFicha',c);
  if(movil) d.addEventListener('close',()=>{if(!d.open&&$('.buscaFicha',panel))panel.replaceChildren();if(boton?.isConnected)boton.focus({preventScroll:true})},{once:true});
  if(!movil)$$('[data-campo]',zona).forEach(b=>b.classList.toggle('buscando',b.dataset.campo===k));
  function elegir(v){
   if(movil)d.close();
   if(nuevo){seleccionar(t.mons.length);U.reciente4=v;anade(t,v)}
   else{
    if(esMon){
     if(v===x.s)return;
     const y=elegido4(v);
     if(y.i&&t.mons.some(r=>r!==x&&r.i===y.i))y.i='';
     t.mons[i]=y
    }else if(esMov)x.m[+k]=v;
    else{x[k]=v;confirmar(k);if(k==='i')delete x.formaPublicada}
    guardar()
   }
   if(movil)volver()
  }
  const titulo=nuevo?'Añadir Pokémon':esMon?'Pokémon':esMov?'Movimiento '+(+k+1):k==='i'?'Objeto':'Habilidad';
  panel.innerHTML=`<div class="buscaFicha"><strong>${titulo}</strong><input type="search" placeholder="Buscar…" aria-label="Buscar ${titulo}">${movil?'<button>Cerrar</button>':''}</div>${esMon&&pistaModo(U.vuelta?.liga,[])?`<p class="pistaFicha" role="note">${pistaModo(U.vuelta.liga,t.mons.filter((r,j)=>nuevo||j!==i).map(r=>r.s))}</p>`:''}<div class="resultadosFicha"></div>`;
  const input=$('input',panel),lista=$('.resultadosFicha',panel);
  if(movil){$('.buscaFicha button',panel).onclick=()=>d.close();d.showModal();d.scrollTop=0}
  if(boton){input.focus({preventScroll:true});if(!movil)panel.scrollIntoView({block:'nearest'})}
  let opciones;
  if(esMon)opciones=opMon().filter(o=>!t.mons.some((r,j)=>(nuevo||j!==i)&&mismo(r.s,o.v))&&cabeModo(U.vuelta?.liga,t.mons.filter((r,j)=>nuevo||j!==i).map(r=>r.s),o.v)).map(o=>{
   const p=!nuevo&&o.v===x.s?m:P[o.v],habilidades=p.a.map(hab).join(', '),tipos=p.t.map(t=>TY[t][0]).join(' ');
   return {...o,p,k:nk(o.k,p.e,p.n,habilidades,tipos),val:[p.e,tipos,habilidades,...p.b,p.b.reduce((a,b)=>a+b,0)]}
  });
  else if(esMov)opciones=[{v:'',k:'quitar',h:'Quitar movimiento'},...movimientosDisponibles(x)];
  else if(k==='i')opciones=opObj(x.s);
  else opciones=base.a.map(v=>({v,k:nk(hab(v),D.abil[v]?.n),h:`<span><b>${esc(hab(v))}</b><small>${esc(D.abil[v]?.d)}</small></span>`}));
  let orden=-1,dir=1;
  function pintar(limite=30){
   const filtro=nk(input.value).trim().split(/\s+/),pasa=o=>filtro.every(f=>o.k.includes(f)),res=fm?fm.filtra(opciones,pasa):opciones.filter(pasa);
   if(orden<0&&input.value.trim())res.sort((a,b)=>Number(b.k.startsWith(filtro[0]))-Number(a.k.startsWith(filtro[0])));
   const cab=['Nombre','Tipos','Habilidades','PS','Atk','Def','AtE','DefE','Vel','Total'];
   lista.innerHTML=(esMon?`<div class="filaFicha cabFicha">${cab.map((n,j)=>`<button data-orden="${j}">${n}${orden===j?dir===1?' ↑':' ↓':''}</button>`).join('')}</div>`:'')+res.slice(0,limite).map((o,j)=>{
    const p=o.p;
    return `<button data-fila="${j}" class="${p?'filaFicha':'opcionFicha'}">${p?`<b>${ficha(p,32,!!p.of)}${esc(p.e)}</b><span>${p.t.map(tag).join(' ')}</span><span>${esc(o.val[2])}</span>${o.val.slice(3).map((v,l)=>`<span><small>${cab[l+3]} </small>${v}</span>`).join('')}`:o.h}</button>`
   }).join('')+(res.length>limite?'<button data-mas class="opcionFicha">Ver más resultados</button>':res.length?'':'<p>Sin resultados</p>');
   lista.scrollTop=0;
   lista.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-mas')){const y=lista.scrollTop;pintar(limite+40);lista.scrollTop=y;return}
    if(b.dataset.fila!==undefined)return elegir(res[+b.dataset.fila].v);
    const j=+b.dataset.orden;
    dir=orden===j?-dir:j<3?1:-1;orden=j;
    opciones.sort((a,b)=>dir*(j<3?a.val[j].localeCompare(b.val[j],LG):a.val[j]-b.val[j]));pintar()
   }
  }
  const fm=esMon?filtroMon(input,()=>pintar(),{orden:false}):null;if(fm)input.placeholder='Nombre, tipo, habilidad o movimiento';
  input.oninput=()=>{fm?.pinta();pintar()};
  input.onkeydown=e=>{if(e.key==='Enter')$('[data-fila]',lista)?.click()};pintar()
 }
}


function tablaCruces(z){Cruces.abre(z,{U,D,P,M,TY,POT,INM,ls,clave:clave4,cur,teams,comunidad:favCom5(),nomx,fx,esc,V_,imT,LEN,ha,forma,eff,effx,deMon,completaSet,queFalta,golpe,koTxt,mov,seis,ir,limpio,selT})}
const practica=()=>import('./practica.mjs?v=1');
function contextoPractica(){
 return {...kEquipo(),LG,ciclo,listoParaCopiar,creaEq,aCombates,conEquipos,
 muestra:()=>MetaVista.resumen({M,sinIdRepetido,mega}).filas}
}
const kEquipo=()=>({abreRival,$,$$,U,D,P,M,TY,KE,NT,CTRL,POT,INM,Almacen,ls,cur,lista4,teams:()=>teams,nomx,nom,fx,ficha,forma,mega,esc,V_,tr,LEN,loc,fecha,tag,imT,mov,obj,hab,eff,effx,ha,velo,lado,mejorG,ladoDuelo,golpesDuelo,limpio,completaSet,deMon,setL,avisos,candidatos4,cabeModo,propuestaEquipo,faltasDe,explica4,equiposTop4,toma,guardaT,deshace,toast,equipo,nuevoEq,nombreCopia,balanceEquipos,abre8,ir,elegida:(t,i)=>{seleccionFicha={id:t.id,i}},rellena:t=>EquipoVistas.rellena(t,kEquipo())});
const VISTAS=[['mios','equipo','Editar'],['analisis','analisis','Análisis'],['plan','plan','Plan'],['rival','rival','Rival'],['cartas','cartas','Cartas']];
// Equilibrio defensivo antes de megaevolucionar. No intenta predecir victorias.
function notaTipos(t,c){
 const A=t.mons;
 if(!A.length)return;
 const idiomasNota={
 es:'Equilibrio por tipos|Reciben más daño de|Nadie resiste|Todas las debilidades tienen quien las resista|Mejoras|Añadir|Copiar enlace|Vaciar equipo|¿Empezar de cero? El equipo actual seguirá en Mis equipos.|Equipo nuevo|No encontré un cambio que suba la nota.|La nota baja si faltan Pokémon, si varios sufren ante el mismo tipo o si nadie lo resiste. Antes de megaevolucionar.',
 en:'Type balance|Take extra damage from|No one resists|Every weakness has a teammate who resists it|Improvements|Add|Copy link|Clear team|Start over? Your current team will stay in My teams.|New team|No change found that raises the score.|Missing members, shared weaknesses and attacks no one resists lower the score. Before Mega Evolution.',
 ja:'タイプのバランス|大ダメージを受けるタイプ|半減も無効もできないタイプ|すべての弱点を仲間が補えます|改善案|追加|リンクをコピー|チームを空にする|最初から始めますか？ 今のチームはマイチームに残ります。|新しいチーム|点数が上がる変更は見つかりませんでした。|空き枠、弱点の重なり、誰も軽減できない攻撃で減点。メガシンカ前の評価です。',
 'pt-BR':'Equilíbrio de tipos|Sofrem mais dano de|Ninguém resiste a|Há quem resista a cada fraqueza|Melhorias|Adicionar|Copiar link|Esvaziar equipe|Recomeçar? A equipe atual ficará em Minhas equipes.|Nova equipe|Não encontrei uma troca que aumente a nota.|Vagas livres, fraquezas em comum e ataques que ninguém resiste reduzem a nota. Antes da Megaevolução.',
 it:'Equilibrio dei tipi|Subiscono più danni da|Nessuno resiste a|Ogni debolezza è coperta|Migliorie|Aggiungi|Copia link|Svuota squadra|Ricominciare? La squadra attuale resterà tra le tue squadre.|Nuova squadra|Nessun cambio trovato migliora il voto.|Posti vuoti, debolezze comuni e attacchi a cui nessuno resiste abbassano il voto. Prima della megaevoluzione.',
 fr:'Équilibre des types|Subissent plus de dégâts de type|Aucun ne résiste au type|Chaque faiblesse est couverte|Améliorations|Ajouter|Copier le lien|Vider l’équipe|Recommencer ? L’équipe actuelle restera dans Mes équipes.|Nouvelle équipe|Aucun changement trouvé ne relève la note.|Les places libres, les faiblesses communes et les attaques auxquelles personne ne résiste font baisser la note. Avant la Méga-Évolution.',
 de:'Typenbalance|Mehr Schaden durch|Niemand widersteht|Alle Schwächen sind abgedeckt|Verbesserungen|Hinzufügen|Link kopieren|Team leeren|Neu starten? Dein aktuelles Team bleibt unter Meine Teams gespeichert.|Neues Team|Kein Wechsel gefunden, der die Wertung erhöht.|Freie Plätze, gemeinsame Schwächen und Angriffe ohne Resistenz senken die Wertung. Vor der Mega-Entwicklung.',
 ko:'타입 균형|더 큰 피해를 받는 타입|아무도 피해를 줄일 수 없는 타입|모든 약점을 동료가 보완해요|개선 방법|추가|링크 복사|팀 비우기|다시 시작할까요? 현재 팀은 내 팀에 남습니다.|새 팀|점수를 높일 변경을 찾지 못했습니다.|빈자리, 겹치는 약점, 아무도 피해를 줄일 수 없는 공격은 점수를 낮춥니다. 메가진화 전 기준입니다.',
 'zh-TW':'屬性平衡|受到更多傷害的屬性|沒有成員能抵抗的屬性|所有弱點都有隊友能抵抗|改善建議|加入|複製連結|清空隊伍|要重新開始嗎？目前的隊伍會保留在我的隊伍中。|新隊伍|找不到能提高分數的更換方式。|空位、共同弱點和沒人能抵抗的攻擊都會扣分。以超級進化前為準。'
 };
 const [titulo,riesgo,hueco,nada,mejora,anade,copia,vacia,aviso,nombre,fin,explica]=(idiomasNota[LG]||idiomasNota.es).split('|');
 const tipos=Object.keys(TY),mapa=new Map();
 function perfil(x){
  if(!mapa.has(x))mapa.set(x,tipos.map(k=>effx(k,x,false)));
  return mapa.get(x)
 }
 function mide(L){
  const filas=tipos.map((k,i)=>{
   let debil=0,resiste=0;
   for(const x of L){const v=perfil(x)[i];if(v>1)debil++;if(v<1)resiste++}
   return {k,debil,resiste,coste:Math.max(0,debil-2)*6+(!resiste&&debil?2+debil*3:0)}
  }).sort((a,b)=>b.coste-a.coste||b.debil-a.debil);
  const coste=filas.reduce((s,f)=>s+f.coste,0);
  return {filas,nota:Math.round(100*L.length/6/(1+coste/65))}
 }
 const {filas,nota}=mide(A),lista=(F,n)=>F.map(f=>esc(TY[f.k][0])+(n?' ×'+f.debil:'')).join(' · ')||nada;
 const z=document.createElement('section');
 z.className='box';z.dataset.nt='';z.id='notaTipos';
 z.style.cssText='display:grid;gap:8px;min-width:0;overflow-wrap:anywhere';
 z.innerHTML=`<div class="row"><strong class="x">${titulo}</strong><b role="status" style="border-bottom:4px solid ${nota>=80?'#20b889':nota>=55?'#e7aa29':'#ef525a'}">${nota}/100</b></div>
 <div><b>${riesgo}</b> · ${lista(filas.filter(f=>f.debil).sort((a,b)=>b.debil-a.debil).slice(0,3),true)}</div>
 <div>${filas.some(f=>!f.resiste&&f.debil)?'<b>'+hueco+'</b> · '+lista(filas.filter(f=>!f.resiste&&f.debil)):nada}</div>
 <details><summary style="cursor:pointer;padding:9px 0"><b>${mejora}</b></summary><small>${explica}</small><div style="display:grid;gap:6px;margin-top:8px"></div></details>
 <div style="display:flex;flex-wrap:wrap;gap:6px"><button class="go" style="flex:auto;min-height:44px">${copia}</button><button style="flex:auto;min-height:44px">${vacia}</button></div>`;
 $('.vistasE',c).after(z);
 const [link,reset]=$$('button',z);
 link.onclick=()=>alPorta(enlaceT(t),link);
 reset.onclick=()=>{if(confirm(aviso))nuevoEq(nombre,[])};
 const panel=$('details',z),opciones=$('details div',z);
 panel.ontoggle=()=>{
  if(!panel.open||opciones.childNodes.length)return;
  const propuestas=[],especie=s=>s.split('-')[0];
  for(const [s] of M.uso.slice(0,120)){
   if(!P[s]||P[s].of||A.some(x=>especie(x.s)===especie(s)))continue;
   const y=deMon(s);
   if(!permitido(y)||y.m.filter(Boolean).length<4||y.p.reduce((a,b)=>a+b,0)>66||y.i==='assaultvest'&&y.m.some(k=>D.moves[k]?.c==='-'))continue;
   for(const i of A.length<6?[A.length]:A.keys()){
    if(y.i&&A.some((x,j)=>i!==j&&x.i===y.i))continue;
    const L=A.slice();L[i]=y;
    const siguiente=mide(L).nota;
    if(siguiente>nota)propuestas.push({i,y,siguiente})
   }
  }
  const vistos=new Set();
  for(const {i,y,siguiente} of propuestas.sort((a,b)=>b.siguiente-a.siguiente)){
   if(vistos.has(y.s))continue;
   vistos.add(y.s);
   const b=document.createElement('button');
   b.style.cssText='min-height:44px;white-space:normal';
   b.textContent=(A[i]?nomx(A[i])+' → ':anade+' ')+nomx(y)+' · '+siguiente+'/100';
   b.onclick=()=>{
    A[i]=limpio(y);guardaT(t);equipo();
    $('#notaTipos')?.scrollIntoView({block:'nearest'})
   };
   opciones.append(b);
   if(vistos.size===2)break
  }
  if(!vistos.size)opciones.textContent=fin
 }
}

function equipo(){const z=$('#eq');z.style.cssText='display:grid;gap:16px';const q=U.eq||'mios',vista=VISTAS.some(v=>v[0]===q);z.innerHTML=(vista?'':pest('eq',[['mios','Mi equipo'],['cruces','Cruces'],['chat','Ayuda'],['copia','Importar / exportar']],q))+'<div id="eq2"'+(vista?' class="vistaE"':'')+' style="display:grid;gap:16px"></div>';$$('[data-eq]',z).forEach(b=>b.onclick=()=>{ir(({mios:'equipo',cruces:'cruces',chat:'chat',copia:'copypaste'})[b.dataset.eq])});const c=$('#eq2');if(q==='cruces')return tablaCruces(c);if(q==='chat')return chat(c);if(q==='copia')return copypaste(c);

 const t=cur();
 if(q==='mios'&&t?.mons.length===6)practica().then(m=>c.isConnected&&m.recrear(c,t.mons,contextoPractica(),false));
 if(!t&&q==='cartas'){
  c.innerHTML='<div id="vistaE" class="zonaE"></div>';
  return abreCartas($('#vistaE'),{mons:[]})
 }
 if(!t)return sinEquipo(c);
 usaEq(t);toma(t);
 const inc=t.mons.some(x=>faltasDe(x).length),dud=t.mons.map(x=>{const f=queFalta(x);if(t.borrador&&!f.includes('movimientos')&&x.m.filter(Boolean).length<Math.min(4,P[x.s].m.length))f.push('movimientos');return [x,f]}).filter(d=>d[1].length),
  sug=t.mons.filter(x=>t.sug?.[x.s]?.length),listos=t.mons.filter(x=>!faltasDe(x).length).length,falla=q==='mios'&&t.mons.length?avisos(t).mal[0]:'';
 c.innerHTML=`<div class="cabE"><div class="nomE"><input id="q-nm" aria-label="Nombre del equipo" value="${esc(nombrePropio(t))}" maxlength="40" autocomplete="off"><span class="cuentaEq">${t.mons.length}/6</span><span class="estadoLocal" role="status" data-nt>${ls.g("teams",[]).some(e=>e.id===t.id&&JSON.stringify(e.mons)===JSON.stringify(t.mons))?Orden.t("guardado"):""}</span>${t.codigo?`<button id="copiaMiId" aria-label="Copiar ID ${V_(esc(t.codigo))}">ID <b data-nt>${esc(t.codigo)}</b></button>`:''}</div>
 <div class="accE"><button id="seleccion5">Mis equipos · ${teams.length+favCom5().length}</button><button class="go" id="q-n">Crear equipo</button><button id="cajaActual">Mi caja</button><button id="q-mas" aria-label="Más opciones" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.200"/><circle cx="12" cy="12" r="2.200"/><circle cx="19" cy="12" r="2.200"/></svg></button></div></div>
 ${!U.vuelta&&q==='mios'&&t.mons.length?'<div class="atajosEquipo"><button id="duplicaArriba">Duplicar</button>'+(CERRADOS?'':'<button id="combatirFicha">Buscar combate</button>')+'</div>':''}
 <div class="six">${t.mons.map((x,i)=>`<button class="pk" data-e="${i}" aria-label="${esc(nomx(x))}: ${esc(tr('editar'))}" data-nt>${fx(x,58)}<b>${esc(nomx(x))}</b><small>${imO(x.i)}${esc(x.i?obj(x.i):tr('Sin objeto'))}</small></button>`).join('')}${t.mons.length<6?'<button class="pk" id="q-a"><span class="vac g">+</span><b>Añadir</b></button>':''}</div>
 <div class="pistaE">${Ordenar.pista(t.mons.length)}${UN[t.id]?.length?'<button id="q-u">Deshacer</button>':''}</div>
 <div class="seg vistasE" role="group" aria-label="Vistas del equipo">${VISTAS.map(([k,,n])=>`<button data-vista="${k}" aria-pressed="${k===q}">${n}</button>`).join('')}</div>
 ${['plan','rival','cartas'].includes(q)?'':(sug.length?`<details class="box"><summary>Sugerencias sin confirmar · ${sug.length} de ${t.mons.length}</summary>${sug.map(x=>`<p><b data-nt>${esc(nomx(x))}</b> · ${t.sug[x.s].map(k=>`<span>${k}</span>`).join(', ')}</p>`).join('')}<small>Estos datos no salen de la ficha del equipo. Son lo más usado. Compruébalos en el juego.</small><p><button id="sugVistas">Ya los he comprobado</button></p></details>`:'')+
 (dud.length?`<details class="box"><summary>Datos sin confirmar · ${dud.length} de ${t.mons.length}</summary>${dud.map(([x,f])=>`<p><b data-nt>${esc(nomx(x))}</b> · ${f.map(k=>`<span>${k}</span>`).join(', ')}</p>`).join('')}<small>Para calcular, el panel de OBS pone lo más usado y lo marca con ≈. Toca cada Pokémon y pon los datos reales.</small></details>`:'')}
 ${q==='mios'?`${falla?`<p class="err fallaE">${falla}</p>`:''}<div id="fichaEquipo" class="box"></div><div id="listaFicha"></div>
 ${inc||t.mons.length<6?`<div class="faltaE"><span>${listos} de 6 terminados</span><button id="q-r">Rellenar lo que falta</button></div>`:''}<button id="q-sim" data-nt>${SimIdioma(LG).titulo}</button>`:'<div id="vistaE" class="zonaE"></div>'}`;
 $$('[data-vista]',c).forEach(b=>b.onclick=()=>{if(b.dataset.vista!==q){ir(VISTAS.find(v=>v[0]===b.dataset.vista)[1]);$(`[data-vista="${b.dataset.vista}"]`)?.focus({preventScroll:true})}});
 if(t.codigo)$('#copiaMiId').onclick=()=>alPorta(t.codigo,$('#copiaMiId'),'ID copiado');
 if(sug.length&&$('#sugVistas'))$('#sugVistas').onclick=()=>{delete t.sug;guardaT(t);equipo()};
 if(U.vuelta)barraCombates(t,c);
 $('#cajaActual').onclick=()=>miCaja4();$('#q-mas').onclick=()=>menuE(t);
 $('#q-n').onclick=nuevoD;$('#seleccion5').onclick=()=>selector5();$('#q-nm').onchange=e=>{t.name=e.target.value.trim()||'Equipo';ls.s('teams',teams);guarda('teams',t);e.target.value=nombrePropio(t)};$('#q-nm').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 if($('#q-u'))$('#q-u').onclick=()=>deshace(t);
 if(q==='mios')fichaEquipo(t,c);
 else{
  // Fuera de Editar, tocar un Pokémon abre su ficha
  $$('[data-e]',c).forEach(b=>{b.setAttribute('aria-pressed',String(seleccionFicha.id===t.id?+b.dataset.e===Math.min(seleccionFicha.i,t.mons.length-1):b.dataset.e==='0'));b.onclick=()=>{seleccionFicha={id:t.id,i:+b.dataset.e};ir('equipo')}});
  if($('#q-a'))$('#q-a').onclick=()=>{ir('equipo');$('#q-a').click()}
 }
 Ordenar.activar($('.six',c),{celda:'.pk',libre:'#q-a',busca:()=>$('#eq2 .six'),nombre:(b,i)=>nomx(t.mons[i]),mover:o=>{const i=seleccionFicha.id===t.id?Math.min(seleccionFicha.i,t.mons.length-1):0;t.mons=Ordenar.aplicar(t.mons,o).filter(Boolean);seleccionFicha={id:t.id,i:o.indexOf(i)};guardaT(t);equipo()}});
 if($('#q-r'))$('#q-r').onclick=()=>EquipoVistas.rellena(t,kEquipo());
 if($('#q-sim'))$('#q-sim').onclick=()=>simulaEquipo(t.mons);
 if($('#duplicaArriba',c))$('#duplicaArriba',c).onclick=()=>duplicaEq(t);
 if($('#combatirFicha',c))$('#combatirFicha',c).onclick=()=>aCombates(t);
 if(q==='cartas')abreCartas($('#vistaE'),t);else if(q==='rival')abreRival($('#vistaE'),t);else if(q!=='mios')EquipoVistas[q]($('#vistaE'),t,kEquipo())
 if(q==='mios'&&!U.vuelta)notaTipos(t,c);
 if(q==='analisis'&&t.mons.length)ampliaEquipo($('#vistaE'),'analisis',t)
}
// A quién sacar contra un rival (rival.js). También se descarga al abrirlo
const kRival=()=>({...kEquipo(),S,IMG,golpe,koTxt,busca,seis,opMon,mismo,alPorta,clave:clave4,base:BASE});
let rivalPedido=null;const cargaRival=()=>rivalPedido??=cargaArchivos(['rival.js','rival-captura.js','rival.css'],'?v=foto01').catch(e=>{rivalPedido=null;throw e});
async function abreRival(z,t,alCambiar){
 z.innerHTML='<p class="mut">Cargando…</p>';
 try{await cargaRival()}catch{if(z.isConnected){z.innerHTML='<p>Este apartado no se ha podido abrir. Revisa tu conexión.</p><button id="ri-re">Probar otra vez</button>';$('#ri-re').onclick=()=>abreRival(z,t,alCambiar)}return}
 if(!z.isConnected)return;
 if(U.rivalDe){const riv=Rival.deEnlace(U.rivalDe,P,D);U.rivalDe=null;if(riv.length)U.rival={riv,plan:'eq',ind:false,vel:{},sel:null,duda:[]}}
 Rival.abre(z,t,kRival(),alCambiar)
}
// Las cartas, el álbum y la imagen del equipo se descargan solo al abrirlos
const kCartas=()=>({...kEquipo(),elige,opMon,nk,EM,IMG,mez,fotos,letra,imagen,uidn,reg:M.reg,stat,
 fotosObj:objCh,fotosTipo:t=>[PA1,PA2].map(b=>`${b}types/generation-ix/champions/small/${TN[t]}.png`)});
let cartasPedidas=null;const cargaCartas=()=>cartasPedidas??=cargaArchivos(['cartas-efectos.js','cartas-vivos.js','cartas-mega.js','equipo-cartas.css'],'?v=14').then(()=>cargaArchivos(['cartas-fondos.js'],'?v=9')).then(()=>cargaArchivos(['equipo-cartas.js'],'?v=orden30')).catch(e=>{cartasPedidas=null;throw e});
async function abreCartas(z,t){
 z.classList.add('cartasV');
 if(typeof EquipoCartas==='undefined'){z.innerHTML='<p class="mut" role="status">Cargando…</p>';try{await cargaCartas()}catch{if(!z.isConnected)return;z.innerHTML='<div class="box vacio"><p>No se ha podido cargar. Revisa tu conexión.</p><button id="ca-re">Reintentar</button></div>';$('#ca-re').onclick=()=>abreCartas(z,t);return}}
 if(z.isConnected)EquipoCartas.abre(z,t,kCartas())
}
function sinEquipo(c){
 const muestra=M.equipos.find(e=>e.codigo&&e.m.length===6&&e.m.every(x=>x.i&&x.m.filter(Boolean).length===4&&x.p.some(Boolean))),otros=favCom5().length+equiposAnteriores.length;
 c.innerHTML=`<div class="box primerEquipo"><h2>Crea tu primer equipo</h2>
 <button class="go" id="q-n1">Crear equipo</button>
 <div class="grupoEquipo"><button id="idEq">Copiar por ID</button><button id="q-n3">Importar texto o enlace</button><button id="q-img">Importar desde una imagen</button><button id="caja4">Mi caja</button><button id="crearCarta">Cartas</button>${otros?`<button id="seleccion5">Mis equipos · ${otros}</button>`:''}</div>
 <details class="pasos6"><summary>Más formas</summary><div class="grupoEquipo"><button id="montar4">Crear con sugerencias</button><button id="azarEquipo" class="azar3">Equipo al azar</button><button id="ayudaNuevo">Ayuda</button></div>
 ${muestra?`<button id="ejemploEq"><small>Equipo de la comunidad · ${esc(M.reg)}</small><span class="seisEq">${muestra.m.map(x=>fx(x,60)).join('')}</span><b>Ver ${V_(esc(muestra.nombre))} →</b></button>`:''}</details></div>`;
 $('#crearCarta').onclick=()=>ir('cartas');
 if(muestra)$('#ejemploEq').onclick=()=>verEq(muestra.id);
 if($('#seleccion5'))$('#seleccion5').onclick=()=>selector5();conectaOpciones(c)
}
// Lo que no se usa a diario, en una sola lista
function menuE(t){
 const d=$('#dlg'),fav=lista4('equipo').includes(t.id),hay=t.mons.length,
  L=[['copypaste','Importar y exportar',()=>ir('copypaste')],hay&&['pdf','Hoja de torneo PDF',()=>hoja9(t.mons,t.reg,t.borrador)],hay&&['comparte','Compartir',()=>compartir5(t)],['fav',fav?'★ Quitar de favoritos':'☆ Guardar en favoritos',()=>{alterna4('equipo',t.id);toast(fav?'Quitado de favoritos':'Guardado en favoritos')}],!$('#duplicaArriba')&&['dup','Duplicar',()=>duplicaEq(t)],hay&&['coste','Coste de entrenamiento',()=>costeE(t)],hay&&['calc','Calcular su daño',()=>{U.a=supuesto(t.mons[0]);U.mv=null;ir('dano')}],['ia','Preparar pregunta para la IA',()=>ir('ia')],['ayuda','Ayuda',()=>ir('chat')],['borra','Borrar equipo',()=>borrarEquipo(t)]].filter(Boolean);
 $('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x" data-nt>${esc(nombrePropio(t))}</h3><button id="z-c">Cerrar</button></div></div><div class="menuE">${L.map(([k,n])=>`<button data-me="${k}"${k==='borra'?' class="borrarEq"':''}>${n}</button>`).join('')}</div><small>Se guarda solo en este navegador. Para no perderlo, haz una copia en Mis equipos.</small>`;
 $('#z-c').onclick=()=>d.close();$$('[data-me]',d).forEach(b=>b.onclick=()=>cerradoLuego(d,L.find(o=>o[0]===b.dataset.me)[2]));d.showModal();d.scrollTop=0
}
function costeE(t){
 const d=$('#dlg');$('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Coste de entrenamiento</h3><button id="z-c">Cerrar</button></div></div>${t.mons.map(precio3).join('')}`;
 $('#z-c').onclick=()=>d.close();d.showModal();d.scrollTop=0
}
const duplicaEq=t=>{const {id,reg,name,ts,rev,mons,codigo,soloCaja,borrador,...resto}=JSON.parse(JSON.stringify(t));nuevoEq(nombreCopia(name),mons,borrador,soloCaja,resto);toast('Copia guardada. El original no cambia.')};
// Cuándo se abrió cada equipo por última vez, para ordenarlos
const usaEq=t=>{if(U.usoEq===t.id)return;U.usoEq=t.id;ls.s('usoEq',{...ls.g('usoEq',{}),[t.id]:Date.now()})};
// Combates pesa y no lo usa todo el mundo: sus programas y su diseño se bajan la primera vez que se entra, no en el resto de la página.
// Si cambias uno de estos archivos, sube su número aquí y el de app.js en index.html.
const PARTES_CB=['combates.css?v=lanzamiento1','combates-mandos.css?v=9','combates-menu.css?v=7','combates-elige.css?v=5','combates-medidas.js?v=2','combates-campo.js?v=7','combates-anim.js?v=2','combates-efectos.js?v=2','combates-bola.js?v=1','combates-narra.js?v=5','combates-ui.js?v=serie32','combates.js?v=serie31'];
const hechasCb=new Set();let cargaCb=null;const hayCb=()=>typeof Combates!=='undefined';
const cargaCombates=()=>cargaCb||=Promise.all(PARTES_CB.filter(f=>!hechasCb.has(f)).map(f=>new Promise((ok,mal)=>{
 const css=/\.css\?/.test(f),x=document.createElement(css?'link':'script');
 if(css){x.rel='stylesheet';x.href=f}else{x.src=f;x.async=false}   // async=false: se bajan a la vez y se ejecutan en orden
 x.onload=()=>{hechasCb.add(f);ok()};x.onerror=()=>{x.remove();mal(new Error(f))};document.head.append(x)
}))).catch(e=>{cargaCb=null;throw e});
function abreCombates(){
 if(hayCb())return Combates.abrir(editorCombates);
 const z=$('#arena');z.innerHTML=`<div class="box vacio" role="status"><h2>Cargando…</h2></div>`;
 cargaCombates().then(()=>{if(U.tab==='combates'){z.replaceChildren();Combates.abrir(editorCombates)}},()=>{
  if(U.tab!=='combates')return;z.innerHTML='<div class="box vacio" role="alert"><h2>No se ha podido cargar Combates</h2><p>Revisa tu conexión y vuelve a probar.</p><button class="go">Reintentar</button></div>';$('button',z).onclick=abreCombates})
}
const preparaCombates=o=>cargaCombates().then(()=>{Combates.preparar(o);ir('combates')},()=>ir('combates'));
// «Buscar combate» va a nuestros Combates con este equipo ya puesto. Showdown sigue en Importar y exportar
function aCombates(t){
 ls.s('teams',teams);guarda('teams',t);preparaCombates({equipo:t.id,nombre:nombrePropio(t),liga:'personalizado'})
}
// ---------- el editor de Equipos, dentro de Combates ----------
// No hay una copia: es el mismo apartado (#eq), que se muda a la pestaña de Combates mientras se edita y vuelve a su sitio al acabar.
// Guarda sobre la marcha, como siempre. «Cancelar» deja el equipo como estaba al abrirlo. U.vuelta: {id, liga, nuevo, antes, fin, y, team}
function abreEd(t,{liga,nuevo,i=0,fin}={}){
 if(U.vuelta)cierraEd();
 U.vuelta={id:t.id,liga,nuevo:!!nuevo,antes:JSON.stringify(t),deshacer:UN[t.id]?.length||0,fin,y:scrollY,team:U.team};
 U.team=t.id;ls.s('team',t.id);U.eq='mios';seleccionFicha={id:t.id,i:Math.max(0,Math.min(i,t.mons.length-1))};
 $('#s-combates').append($('#eq'));$('#arena').hidden=true;
 // Con «atrás» se vuelve al menú de Combates, no a la pantalla de antes.
 try{history.pushState({...history.state,edcb:1},'')}catch{}
 equipo();scrollTo(0,0)
}
// como: «guarda», «cancela» o nada (se sale por otro camino: se queda lo que haya). atras: ya se ha ido hacia atrás en el historial.
function cierraEd(como,atras){
 const v=U.vuelta;if(!v)return;U.vuelta=null;
 let t=teams.find(x=>x.id===v.id);clearTimeout(tq[v.id]);
 if(como==='cancela'){
  if(v.nuevo||!t){
   borra('teams',v.id);const p=ls.g('ver-pend',{});delete p[v.id];ls.s('ver-pend',p);ls.s('pend',ls.g('pend',[]).filter(x=>x!==v.id));U.team=v.team;ls.s('team',v.team)
  }else if(JSON.stringify(t)!==v.antes){
   for(const k in t)delete t[k];Object.assign(t,JSON.parse(v.antes));SN[t.id]=JSON.stringify(t.mons);if(UN[t.id])UN[t.id].length=Math.min(UN[t.id].length,v.deshacer);ls.s('teams',teams);guarda('teams',t)
  }
  t=null
 }else if(t){ls.s('teams',teams);guarda('teams',t)}
 $$('dialog[open]').forEach(d=>d.close());
 $('#eq').replaceChildren();$('#s-equipo').append($('#eq'));$('#arena').hidden=false;
 if(U.tab==='combates')scrollTo(0,v.y);
 if(!atras&&history.state?.edcb)history.back();
 v.fin?.(t||null)
}
// Arriba del editor: para qué modo es, qué falta y los dos botones.
function barraCombates(t,c){
 const {liga,nuevo}=U.vuelta,mal=VistaArena.repasa(t,editorCombates,liga),b=document.createElement('div');
 b.className='vueltaCombates';
 b.innerHTML=`<div role="status"><b><span>${nuevo?'Equipo nuevo':'Editar equipo'}</span> · <span>${ModosArena.nombre(liga)}</span></b><small class="${mal.length?'err':'si'}">${mal.length?`<span data-nt>${esc(mal[0].t)}</span>${mal.length>1?` <span>y ${mal.length-1} más</span>`:''}`:'Listo para jugar'}</small></div><button data-cb="cancela">Cancelar</button><button class="go" data-cb="guarda">Guardar</button>`;
 c.prepend(b);$$('[data-cb]',b).forEach(x=>x.onclick=()=>cierraEd(x.dataset.cb));
 // Los que no valen para el modo, marcados.
 const no=new Map(ModosArena.fallos(liga,t.mons.map(x=>fichaModo(x.s))).map(f=>[f.i,f.t]));
 $$('.six [data-e]',c).forEach((x,i)=>{if(no.has(i)){x.classList.add('noVale');x.title=no.get(i)}})
}
const cero=()=>{const b=Array(6).fill(null);seis(b,()=>{if(b.some(Boolean))nuevoEq(nombreLibre(),montaSets(b.filter(Boolean)))})};
// Mismas opciones al empezar y al crear otro equipo.
const elegirEquipo='<button class="go" id="q-n1">Crear equipo</button>';
function opcionesEquipo(incluirElegir=true){
 return (incluirElegir?elegirEquipo:'')+
 '<button id="montar4">Crear con sugerencias</button>'+
 '<button id="caja4">Mi caja</button>'+
 '<button id="idEq">Copiar por ID</button>'+
 '<button id="q-n2">Comunidad</button>'+
 '<button id="q-n3">Importar texto o enlace</button>'+
 '<button id="q-img">Importar desde una imagen</button>'+
 '<button id="azarEquipo" class="azar3">Equipo al azar</button>'
}
function conectaOpciones(z){
 const acciones={'q-n1':cero,montar4:()=>nuevoEq('Equipo automático',montar4([])),caja4:miCaja4,idEq:()=>copiaId(),
  'q-n2':()=>ir('copiar'),'q-n3':importa,'q-img':()=>importaImagen(),azarEquipo:crearAzar,ayudaNuevo:()=>ir('chat')};
 for(const [id,accion] of Object.entries(acciones)){
  const b=z.querySelector('#'+id);if(!b)continue;
  b.onclick=()=>{
   const d=z.closest('dialog');
   if(!d?.open)return accion();
   // Esperar al cierre antes de abrir otro selector sobre el mismo diálogo.
   d.addEventListener('close',accion,{once:true});d.close()
  }
 }
}
function nuevoD(){
 const d=$('#dlg'),z=$('#dl');
 z.innerHTML='<div class="hd"><div class="row"><h3 class="x">Crear equipo</h3><button id="z-c">Cerrar</button></div></div><div class="inicioEquipo">'+opcionesEquipo()+'</div><button id="ayudaNuevo" class="lk">Pedir ayuda</button>';
 $('#z-c').onclick=()=>d.close();conectaOpciones(z);d.showModal();d.scrollTop=0
}
function importa(codigo){codigo=typeof codigo==='string'?codigo:'';const d=$('#dlg');$('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Pegar un equipo</h3><button id="i-c1">Cerrar</button></div></div>${codigo?`<p>Se guardará con el ID <b data-nt>${codigo}</b>.</p>`:''}<button id="i-img">Importar desde una imagen</button><label>${VistaEC.t('pegar')}<textarea id="i-t" spellcheck="false" placeholder="Garchomp @ Life Orb&#10;Ability: Rough Skin&#10;…"></textarea></label><button class="go" id="i-g">Importar</button><div id="i-r" role="status"></div>${codigo?'':ayudaSD()}`;if(!codigo)enlazaSD($('#dl'));
 const conImagen=f=>cerradoLuego(d,()=>importaImagen(codigo,f));$('#i-img').onclick=()=>conImagen();$('#i-t').onpaste=e=>{const f=[...e.clipboardData.files].filter(f=>f.type.startsWith('image/'));if(f.length){e.preventDefault();conImagen(f)}};
 $('#i-c1').onclick=()=>d.close();$('#i-g').onclick=async()=>{const b=$('#i-g'),tx=$('#i-t').value.trim();b.disabled=true;let titulo='';try{let r={L:[],fuera:[],raros:[]};if(/[#&?]e=/.test(tx)){const t=descodifica(tx.slice(tx.indexOf('e=')));r.L=t?.mons||[]}else if(Showdown.enlace(tx)){b.textContent='Leyendo…';$('#i-r').textContent=Showdown.enlace(tx).de==='showdown'?'La primera vez puede tardar un minuto.':'';const e=await bajaSD(tx);titulo=e.nombre;r=leeSD(e.texto)}else if(/^\s*(https?:\/\/)?(\w+\.)?(x|twitter)\.com\/\S+\s*$/i.test(tx)){$('#i-r').innerHTML='<p>X no deja que otras webs lean sus posts. Abre el post, guarda la imagen y súbela con el botón de arriba.</p>';return}else if(tx){const L=codigo?[]:Showdown.lee(tx,habSD);if(L.length>1){varios(L);return}if(L.length){titulo=L[0].nombre;r=leeSD(L[0].texto)}else r=leeSD(tx)}
  if(!r.L.length){$('#i-r').innerHTML=avisaImp(r)+'<p class="err">No he encontrado ningún Pokémon de Champions en ese texto. Tiene que ser como el ejemplo.</p>';return}const meter=()=>{d.close();const t=nuevoEq(codigo?'Equipo '+codigo:titulo||'Equipo importado',r.L.slice(0,6),null,false,codigo?{codigo}:{});if(r.fuera.length){t.fuera=r.fuera;equipo()}};if(r.fuera.length||r.raros.length){$('#i-r').innerHTML=avisaImp(r)+'<button class="go" id="i-s1">Guardar el resto</button>';$('#i-s1').onclick=meter}else meter()}catch(e){$('#i-r').innerHTML=`<p class="err">${fallo(e)}</p>`}finally{b.disabled=false;b.textContent='Importar'}};if(!d.open)d.showModal();d.scrollTop=0}
// Importar desde una captura. El lector y su pantalla se descargan solo al usarlos
const VER_IMAGEN='?v=foto01';let imagenPedida=null;
const cargaArchivos=(L,v)=>Promise.all(L.map(f=>new Promise((ok,mal)=>{const css=f.endsWith('css'),x=document.createElement(css?'link':'script');if(css){x.rel='stylesheet';x.href=f+v}else x.src=f+v;x.onload=()=>{hechasCb.add(f);ok()};x.onerror=()=>{x.remove();mal(Error('red'))};document.head.append(x)})));
const cargaImagen=()=>imagenPedida??=cargaArchivos(['equipo-imagen-datos.js','equipo-imagen-lector.js','equipo-imagen.js','equipo-imagen.css'],VER_IMAGEN).catch(e=>{imagenPedida=null;throw e});
async function importaImagen(codigo,archivos){try{await cargaImagen()}catch{toast('No se ha podido cargar el lector. Revisa tu conexión y prueba otra vez.');return}
 ImagenEquipo.abre({$,$$,D,P,NT,KE,TY,esc,V_,tr,fx,imO,imT,nk,nomx,obj,hab,mov,ntx,ntOrden,mega,stat,forma,limpio,completaSet,FALTA,elige,editor,opMon,opObj,opMov,limpiaId,nuevoEq,toast,lectorLetras,codigo:typeof codigo==='string'?codigo:'',archivos})}
// ---------- traer todos los equipos de Showdown a la vez ----------
const habSD=(s,k)=>{const l=P[busca(s)]?.a||[],a=k==='0'?l[0]:k==='1'?l[1]:l.at(-1);return D.abil[a]?.n||''};
async function bajaSD(t){try{return await Showdown.baja(Showdown.enlace(t),habSD)}catch(e){throw {code:e.message==='privado'?'privado':'enlace'}}}
const marcadorSD=()=>`javascript:(()=>{const t=localStorage.getItem('showdown_teams');if(!t)return alert(${JSON.stringify(VistaEC.t('sinCopia'))});location.href='${BASE}#showdown='+encodeURIComponent(t)})()`;
const ayudaSD=()=>pleg('sdt',VistaEC.t('traer'),`<div class="sdTodos"><h4>Con copia y pega</h4><ol class="ul"><li>${VistaEC.t('copia')}</li><li>Copia todo el texto y pégalo aquí. También vale el archivo.</li></ol><div class="row"><button data-sd="pega">Pegar todos los equipos</button><button data-sd="archivo">Elegir archivo</button><input type="file" accept=".txt,text/plain" hidden></div><h4>Con un toque, desde un marcador</h4><p>${VistaEC.t('marcador')}</p><div class="row"><a class="bt marcaSD" draggable="true">Mis equipos → Champions</a><button data-sd="marcador">Copiar marcador</button></div><small>Tus equipos pasan de una web a otra dentro de tu navegador. No se envían a ningún servidor.</small></div>`);
function enlazaSD(z){
 const caja=$('.sdTodos',z);if(!caja)return;const f=$('input',caja),lee=t=>{const L=Showdown.lee(t,habSD);L.length?varios(L):toast(VistaEC.t('sinCopia'))};
 const m=$('.marcaSD',caja);m.href=marcadorSD();m.onclick=e=>{e.preventDefault();toast('Arrástralo a la barra de favoritos')};
 f.onchange=async()=>{if(f.files[0])lee(await f.files[0].text())};
 caja.onclick=async e=>{const k=e.target.closest('[data-sd]')?.dataset.sd;
  if(k==='archivo')f.click();
  if(k==='marcador')alPorta(marcadorSD(),null,'Marcador copiado');
  if(k==='pega')try{lee(await navigator.clipboard.readText())}catch{const t=z.querySelector('textarea');toast('Pega el texto en el cuadro de arriba');t?.focus()}}
}
// Cada equipo leído, con lo que se puede guardar y lo que no. Solo se guarda lo que se marque
function varios(lista){
 const firma=L=>L.map(limpio).map(x=>[x.s,x.i,x.a,x.n,x.p.join(),x.m.filter(Boolean).sort().join()].join()).sort().join('|'),ya=new Set(teams.map(t=>firma(t.mons))),d=$('#dlg');
 const E=lista.map(e=>{const r=leeSD(e.texto),mons=r.L.filter((x,i)=>r.L.findIndex(y=>mismo(x.s,y.s))===i).slice(0,6),f=Showdown.formato(e.formato),total=r.L.length+r.fuera.length,guardado=mons.length>0&&ya.has(firma(mons));
  return {...e,nombre:e.nombre||'Equipo importado',mons,f,r,total,guardado,si:f.champions&&mons.length>0&&!guardado}}).filter(e=>e.total);
 const G=[...E.reduce((m,e)=>{const k=e.f.nombre||'Sin formato';return m.set(k,[...(m.get(k)||[]),e])},new Map)].sort((a,b)=>(b[1][0].f.reg===M.reg)-(a[1][0].f.reg===M.reg)||b[1][0].f.champions-a[1][0].f.champions),marcados=()=>E.filter(e=>e.si);
 const nota=e=>[e.guardado&&'Ya guardado',e.total>6&&`${e.mons.length} de ${e.total}`,e.r.fuera.length&&`Fuera de Champions: ${e.r.fuera.length}`].filter(Boolean).map(x=>`<span>${x}</span>`).join(' · ');
 const hueco=e=>Array.from({length:Math.max(0,Math.min(6,e.total)-e.mons.length)},()=>'<i class="noSD" aria-hidden="true">!</i>').join('')+Array.from({length:Math.max(0,6-Math.max(e.mons.length,Math.min(6,e.total)))},()=>'<i class="noSD" aria-hidden="true"></i>').join('');
 $('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">${VistaEC.t('traer')} <small>${E.length===1?'1 equipo':E.length+' equipos'}</small></h3><button id="z-c">Cerrar</button></div><input id="sd-q" type="search" placeholder="Equipo o Pokémon" aria-label="Filtrar equipos"></div><div id="sd-l">${G.map(([n,L],g)=>`<section class="grSD" data-g="${g}"><div class="row"><h4 class="x">${esc(n)} <small></small></h4><button class="lk" data-todos="${g}"></button></div>${L.map(e=>{const i=E.indexOf(e);return `<div class="filaSD" data-i="${i}"><label><input type="checkbox" data-e="${i}"${e.mons.length?'':' disabled'}><span><b data-nt>${esc(e.nombre)}</b><span class="monsSD">${e.mons.map(x=>fx(x,30)).join('')}${hueco(e)}</span><small>${nota(e)}</small></span></label>${e.mons.length?'<button class="verSD" aria-expanded="false" aria-label="Ver los sets"></button><div class="setsSD" hidden></div>':''}</div>`}).join('')}</section>`).join('')}</div><p class="mut" id="sd-n" hidden>No hay equipos con ese nombre.</p><div class="pieSD"><button class="go" id="sd-g"></button></div>`;
 const pinta=()=>{const n=marcados().length;$('#sd-g').textContent=n===1?'Importar 1 equipo':`Importar ${n} equipos`;$('#sd-g').disabled=!n;$$('[data-e]',d).forEach(b=>b.checked=E[b.dataset.e].si);G.forEach(([,L],g)=>{const s=$(`.grSD[data-g="${g}"]`,d),u=L.filter(e=>e.mons.length),k=u.filter(e=>e.si).length;$('h4 small',s).textContent=`${k}/${L.length}`;$('.lk',s).textContent=k&&k===u.length?'Quitar todos':'Marcar todos';$('.lk',s).hidden=!u.length})};
 $('#sd-l').onchange=e=>{if(e.target.dataset.e){E[e.target.dataset.e].si=e.target.checked;pinta()}};
 $('#sd-l').onclick=e=>{const v=e.target.closest('.verSD');if(v){const c=v.nextElementSibling,x=E[v.parentNode.dataset.i];c.hidden=!c.hidden;v.setAttribute('aria-expanded',!c.hidden);if(!c.childElementCount)c.innerHTML=avisaImp(x.r)+x.mons.map(m=>setL(m)).join('');return}const b=e.target.closest('[data-todos]');if(!b)return;const u=G[b.dataset.todos][1].filter(e=>e.mons.length),si=!u.every(e=>e.si);u.forEach(e=>e.si=si);pinta()};
 $('#sd-q').oninput=e=>{const z=nk(e.target.value).trim();$$('.filaSD',d).forEach(f=>{const e=E[f.dataset.i];f.hidden=!nk(e.nombre,...e.mons.map(nomx)).includes(z)});$$('.grSD',d).forEach(g=>g.hidden=![...g.querySelectorAll('.filaSD')].some(f=>!f.hidden));$('#sd-n').hidden=$$('.grSD',d).some(g=>!g.hidden)};
 $('#z-c').onclick=()=>d.close();
 $('#sd-g').onclick=()=>{
  const L=marcados().map(e=>{const n=creaEq(e.nombre,e.mons);if(e.r.fuera.length)n.fuera=e.r.fuera;return n}),antes=U.team;
  [...L].reverse().forEach(n=>guarda('teams',n));
  // ls.s calla si no cabe: se mira si de verdad ha quedado escrito
  if(!ls.g('teams',[]).some(t=>t.id===L[0].id)){teams=teams.filter(t=>!L.some(n=>n.id===t.id));ls.s('teams',teams);toast('No caben tantos equipos en este navegador. Marca menos.');return}
  U.team=L[0].id;ls.s('team',U.team);
  cerradoLuego(d,()=>{ir('equipo');selector5();toast(L.length===1?'1 equipo guardado':`${L.length} equipos guardados`,'Deshacer',()=>{L.forEach(n=>borra('teams',n.id));U.team=teams.some(t=>t.id===antes)?antes:teams[0]?.id||null;ls.s('team',U.team);if($('#dlg').open)$('#dlg').close();ir('equipo');toast('Importación deshecha')})})};
 pinta();if(!d.open)d.showModal();d.scrollTop=0
}
// ---------- copiar un equipo por su ID ----------
// El juego no ofrece ninguna forma pública de leer un ID desde fuera: solo valen los equipos con código del catálogo y los propios.
const limpiaId=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const cerradoLuego=(d,f)=>{d.addEventListener('close',f,{once:true});d.close()};
// Dos fichas del mismo ID son el mismo equipo si coinciden en todo lo que publican las dos.
function mismaFicha(a,b){
 return a.m.length===b.m.length&&a.m.every((x,i)=>{
  const j=b.m.findIndex(y=>y.s===x.s),y=b.m[j];if(!y)return false;
  const X=limpio(x),Y=limpio(y),sabe=k=>!a.faltas[i]?.includes(k)&&!b.faltas[j]?.includes(k),mx=X.m.filter(Boolean),my=Y.m.filter(Boolean);
  return (!X.i||!Y.i||X.i===Y.i)&&(!sabe('habilidad')||X.a===Y.a)&&(!sabe('naturaleza')||X.n===Y.n)&&
   (!sabe('puntos')||X.p.join()===Y.p.join())&&(mx.length<my.length?mx.every(k=>my.includes(k)):my.every(k=>mx.includes(k)))
 })
}
function fichasDeId(id){
 const huecos=e=>e.faltas.flat().length,L=[];
 for(const e of EQ.filter(e=>e.codigo&&limpiaId(e.codigo)===id).sort((a,b)=>a.arch-b.arch||huecos(a)-huecos(b)||(b.fecha||'').localeCompare(a.fecha||'')))if(!L.some(z=>mismaFicha(z,e)))L.push(e);
 return L
}
function copiaId(previo){
 const d=$('#dlg');
 $('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Copiar por ID</h3><button id="z-c">Cerrar</button></div></div>
 <form id="formId" class="bus3"><label>ID del equipo<input id="valorId" data-nt autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="ABCDE12345"></label><button class="go">Buscar</button></form>
 <div id="resId" role="status" style="display:grid;gap:10px"><small>Pega el ID de equipo que da Pokémon Champions: 10 letras y números.</small></div>`;
 const v=$('#valorId'),z=$('#resId');
 const guarda1=(e,sugerir)=>{
  const id=limpiaId(e.codigo),nombre=txe(e,'nombre'),extra={codigo:id};d.close();
  const falta=k=>(k.includes('habilidad')?'a':'')+(k.includes('naturaleza')?'n':'')+(k.includes('objeto')?'i':'');
  if(sugerir)extra.sug=Object.fromEntries(e.m.map((x,i)=>[x.s,e.faltas[i]]).filter(q=>q[1].length));
  const pendiente=!sugerir&&e.faltas.some(f=>f.length);
  const t=nuevoEq(nombre,sugerir?propuestaEquipo(e):e.m.map((x,i)=>({...x,sc:falta(e.faltas[i])})),pendiente?e.id:null,false,extra);
  if(e.arch){t.reg=e.regulacion||'';guarda('teams',t);equipo()}
  toast(pendiente?'Copiado. Arriba tienes lo que falta.':sugerir?'Copiado con sugerencias. Compruébalas.':'Equipo copiado en Mis equipos')
 };
 const buscar=()=>{
  const id=limpiaId(v.value);v.value=id;if(!id){z.innerHTML='<p>Escribe o pega un ID.</p>';return}
  const L=fichasDeId(id),mios=teams.filter(t=>t.codigo===id);
  const tengo=mios.length?`<div class="box"><h3>Ya lo tienes en Mis equipos</h3>${mios.map(t=>`<button data-mio="${esc(t.id)}"><b data-nt>${esc(nombrePropio(t))}</b>${tarj(t.mons,36)}</button>`).join('')}</div>`:'';
  if(!L.length){
   z.innerHTML=tengo||(id.length!==10?`<div class="box"><h3>Ese ID no parece correcto</h3><p>Un ID tiene 10 letras y números. Este tiene ${id.length}. Revísalo y vuelve a buscar.</p></div>`:
   `<div class="box"><h3>No tenemos ese ID</h3><p>No está entre los equipos con ID de la página, así que no sabemos qué Pokémon lleva. El juego no permite consultarlo desde fuera.</p><p>Si lo tienes delante, guárdalo tú con este ID:</p><button class="go" id="id-pega">Pegar un equipo en texto</button><button id="id-mano">Crearlo a mano</button></div>`)
  }else z.innerHTML=tengo+(L.length>1?`<p><b>Este ID aparece con ${L.length} equipos distintos.</b> <span>Elige el que ves en el juego.</span></p>`:'')+L.map((e,i)=>{
   const F=e.m.map((x,j)=>[x,e.faltas[j]]).filter(q=>q[1].length);
   return `<div class="box"><h3 data-nt>${esc(txe(e,'nombre'))}</h3>${tarj(e.m,44)}<small>${[e.autor&&V_(esc(e.autor)),e.fecha&&V_(fd(e.fecha)),e.arch?'Regulación '+V_(esc(e.regulacion)):''].filter(Boolean).join(' · ')}</small>
   ${e.arch?'<p>Es de otra regulación o tiene datos que ya no valen. Revísalo antes de usarlo.</p>':''}
   ${F.length?`<details><summary>Faltan datos en ${F.length} de ${e.m.length} Pokémon</summary>${F.map(([x,f])=>`<p><b data-nt>${esc(nomx(x))}</b> · ${f.map(k=>`<span>${k}</span>`).join(', ')}</p>`).join('')}</details><button class="go" data-copia="${i}">Copiar lo publicado</button><button data-sug="${i}">Copiar con sugerencias</button><small>Las sugerencias son lo más usado y quedan señaladas en el equipo.</small>`:`<p>Set completo publicado</p><button class="go" data-copia="${i}">Copiar equipo completo</button>`}
   <button class="lk" data-ver="${esc(e.id)}">Ver la ficha</button></div>`}).join('');
  $$('[data-copia]',z).forEach(b=>b.onclick=()=>guarda1(L[b.dataset.copia]));
  $$('[data-sug]',z).forEach(b=>b.onclick=()=>guarda1(L[b.dataset.sug],1));
  $$('[data-ver]',z).forEach(b=>b.onclick=()=>verEq(b.dataset.ver));
  $$('[data-mio]',z).forEach(b=>b.onclick=()=>{U.team=b.dataset.mio;ls.s('team',U.team);d.close();ir('equipo')});
  if($('#id-pega'))$('#id-pega').onclick=()=>cerradoLuego(d,()=>importa(id));
  if($('#id-mano'))$('#id-mano').onclick=()=>cerradoLuego(d,()=>{const b=Array(6).fill(null);seis(b,()=>{if(!b.some(Boolean))return;const m=montaSets(b.filter(Boolean));nuevoEq('Equipo '+id,m,null,false,{codigo:id,sug:Object.fromEntries(m.map(x=>[x.s,Object.values(FALTA)]))})})})
 };
 $('#formId').onsubmit=e=>{e.preventDefault();buscar()};$('#z-c').onclick=()=>d.close();
 if(!d.open)d.showModal();d.scrollTop=0;
 const id=limpiaId(previo);if(id.length===10){v.value=id;buscar()}else v.focus()
}
// ---------- equipos para copiar ----------
const EST_T={'viento afín':'Viento Afín','espacio raro':'Espacio Raro','sol':'Sol','lluvia':'Lluvia','nieve':'Nieve','arena':'Arena','campo psíquico':'Campo Psíquico','pantallas':'Pantallas','ataque total':'Ataque total','defensivo':'Defensivo','equilibrado':'Equilibrado','truco especial':'Truco especial'};
const EST_X={'viento afín':'Pon Viento Afín pronto: tu equipo va el doble de rápido durante unos turnos.','espacio raro':'Pon Espacio Raro: los más lentos pasan a ir primero.','sol':'Se apoya en el sol, que sube los ataques de fuego.','lluvia':'Se apoya en la lluvia, que sube los ataques de agua.','nieve':'Se apoya en la nieve para aguantar mejor y no fallar Ventisca.','arena':'Se apoya en la tormenta de arena.','campo psíquico':'Se apoya en el Campo Psíquico, que frena los ataques con prioridad.','pantallas':'Pone pantallas para que todo el equipo reciba menos daño.'};
const TIP_T={meta:'Del meta',raro:'Raro o divertido',facil:'Para empezar'},DIF=['Sin valorar','Fácil','Media','Difícil'],DIF_X=['','Para quien empieza.','Para quien ya sabe lo básico.','Para jugadores con experiencia.'];
const deduce=m=>{const k=m.flatMap(x=>x.m),a=m.flatMap(x=>[x.a,ha(x)]),o=[],h=(...q)=>q.some(x=>k.includes(x)||a.includes(x));h('tailwind')&&o.push('viento afín');h('trickroom')&&o.push('espacio raro');h('drought','sunnyday')&&o.push('sol');h('drizzle','raindance')&&o.push('lluvia');h('snowwarning','snowscape','chillyreception')&&o.push('nieve');h('sandstream','sandspit')&&o.push('arena');h('psychicsurge')&&o.push('campo psíquico');h('reflect','lightscreen','auroraveil')&&o.push('pantallas');return o};
const permitido=x=>Object.hasOwn(P,x.s)&&!(NV.prohibidos||[]).some(n=>busca(n)===x.s)&&(!x.i||Object.hasOwn(D.items,x.i))&&x.m.every(k=>!k||Object.hasOwn(D.moves,k)&&P[x.s].m.includes(D.mk.indexOf(k)));
// Solo enriquecer listas de especies que sigan coincidiendo con la fuente.
function conFichaPublicada(e){
 const ficha=window.FICHAS_PUBLICADAS?.[e.id];
 if(!Array.isArray(ficha)||e.regulacion!=='M-D')return e;
 const [autor,fecha,seis,url,record,equipo]=ficha;
 if(e.autor!==autor||e.fecha!==fecha||e.equipo.trim().split(/\n\s*\n/).join('|')!==seis)return e;
 const [v,d,t]=record.split('-').map(Number);
 const balance=record?[v+' victorias',d+' derrotas',t?t+' empates':''].filter(Boolean).join(' · '):'';
 return {...e,enlace:url||e.enlace,equipo:equipo||e.equipo,balance}
}
const nivelFicha=e=>e.nivel??=e.faltas.every(f=>!f.length)?2:e.faltas.every(f=>!f.includes('movimientos')&&!f.includes('objeto'))?1:0;
const calidadFicha=e=>['Datos parciales','Movimientos y objetos publicados','Set completo publicado'][nivelFicha(e)];
const preparaEq=(e,i)=>{
 const texto=EquiposPartes.texto?.(e.equipo)??String(e.equipo||''),{L:m,raros,fuera}=leeSD(texto),faltas=Catalogo.faltas(texto);
 // El nombre puede identificar la forma incluso si el autor no publica el objeto.
 texto.trim().split(/\r?\n\s*\r?\n/).forEach((b,j)=>{
  const x=m[j];if(x?.s==='Ditto'&&x.m.includes('transform'))faltas[j]=faltas[j].filter(k=>k!=='movimientos');if(!x||x.i)return;if(faltas[j]?.includes('objeto'))x.sc=(x.sc||'')+'i';
  const nombre=b.split(/\r?\n/)[0].trim();
  const g=D.mons.find(a=>a.of===x.s&&a.st&&a.n===nombre);
  if(g)x.formaPublicada=g.n
 });
 const est=e.estilos?.length?e.estilos:deduce(m.map((x,j)=>faltas[j]?.includes('habilidad')?{...x,a:'pendiente'}:x));const ficha=Catalogo.datos(e);return {...e,...ficha,nombre:VistaEC.texto(e.nombre),nombre_en:VistaEC.texto(e.nombre_en),evento:VistaEC.texto(ficha.evento||e.evento),faltas,orden:i,m,est,arch:!ciclo.actual(e)||e.regulacion!==M.reg||m.length!==6||!!raros.length||!!fuera.length||m.some(x=>!permitido(x)),es:e.nombre,en:e.nombre_en,pes:e.frase||'',tg:est,j:e.autor||PEND,r:''}};
const frasE=e=>txe(e,'frase')||'';const comoE=e=>{const f=frasE(e),x=LG==='es'||e.frase_en?f:f;return /^(Ganó|Won) /.test(x)||!x?[x,e.est.map(k=>EST_X[k]).find(Boolean)].filter(Boolean):[x]};
const idB=e=>e.codigo?`<span class="idb">ID <b data-nt>${esc(e.codigo)}</b></span>`:'<span class="pa pe">ID pendiente</span>';

function prioridades(k){
 const r=D.moves[k]?.r;
 if(!Number.isFinite(r))return '<small>Prioridad pendiente</small>';
 const etiqueta=tr('Prioridad')+' '+(r>0?'+':'')+r;
 return `<span class="prio3" title="${etiqueta}" aria-label="${etiqueta}">${r>0?'↑ +':r<0?'↓ ':'＝'}${r}</span>`
}
function precio3(x){
 const n=x.p.reduce((a,b)=>a+b,0),m=x.m.filter(Boolean).length;
 return `<details class="coste3"><summary>Entrenar a ${V_(esc(nomx(x)))} · ${Catalogo.coste(n,m,0,0)} PV en puntos y movimientos</summary>
 <p>Indica solo lo que te queda por cambiar en el juego. La estimación inicial cuenta todos los puntos y movimientos de este set.</p>
 <div class="bo"><label>Puntos que subes<input type="number" min="0" max="${n}" value="${n}"></label>
 <label>Movimientos nuevos<input type="number" min="0" max="${m}" value="${m}"></label></div>
 <label><input type="checkbox"> Cambiar naturaleza (+200 PV)</label><label><input type="checkbox"> Cambiar habilidad (+400 PV)</label>
 <output>${Catalogo.coste(n,m,0,0)} PV</output>
 <small>2 PV por punto y 100 por movimiento. Con ticket de entrenamiento, 0 PV. Confirma el total en el juego. <a target="_blank" rel="noopener" href="https://www.serebii.net/pokemonchampions/training.shtml">Tarifas de referencia</a></small></details>`
}
document.addEventListener('input',ev=>{
 const z=ev.target.closest('.coste3');if(!z)return;
 const [p,m,n,h]=$$('input',z);
 $('output',z).textContent=[p,m].every(i=>i.value&&i.validity.valid)?Catalogo.coste(+p.value,+m.value,n.checked,h.checked)+' PV':'Revisa las cantidades'
});
function crearAzar(){
 const opciones=M.equipos.filter(e=>e.faltas.length===6&&e.faltas.every(a=>!a.length)&&e.m.every(x=>x.p.reduce((a,b)=>a+b,0)<=66)&&e.id!==U.ultimoAzar);
 if(!opciones.length)return toast('No hay otro equipo completo disponible.');
 const raros=opciones.filter(e=>e.tipo==='raro'),bolsa=raros.length?raros:opciones;
 const e=bolsa[Math.floor(Math.random()*bolsa.length)];
 U.ultimoAzar=e.id;nuevoEq(e.nombre,e.m);toast(e.autor?'Nuevo equipo de '+e.autor:'Equipo copiado en Mis equipos')
}
const origen3=e=>`<span class="et">${Catalogo.origenes[e.origen]}</span>`;
const datos3=e=>`<small class="meta3">${esc([e.autor,e.evento,e.resultado,e.fecha].filter(Boolean).join(' · ')||'Autor y evento pendientes')}</small>`;
function cruces3(e){
 const rivales=M.uso.map(([s,uso])=>{
  const tipos=P[s].t;
  const debiles=e.m.filter(x=>tipos.some(t=>eff(t,forma(x).t)>1));
  return {s,uso,debiles,valor:uso*debiles.length}
 }).filter(r=>r.valor>0).sort((a,b)=>b.valor-a.valor).slice(0,3);
 return `<details class="box cruce3"><summary>Qué le duele</summary>
 <p>Ordenamos por uso del rival multiplicado por el número de compañeros débiles a sus tipos. Es una pista, no una probabilidad de perder. No cuenta habilidades, objetos ni movimientos de cobertura.</p>
 ${rivales.map(r=>`<div><b>${esc(nom(r.s))} · ${V_(r.uso.toLocaleString(loc()))} % de uso</b><p>Puede golpear fuerte a ${V_(esc(r.debiles.map(x=>nomx(x)).join(', ')))}.</p></div>`).join('')||'Uso pendiente.'}
 ${VistaEC.linea(M.fechaUso,M.muestra)}</details>`
}
function comparar3(e){
 const z=$('#prueba3'),t=cur();
 z.hidden=false;
 if(!t?.mons.length){
  z.innerHTML='<p>Necesitas un equipo para comparar.</p><button>Ir a Mi equipo</button>';
  $('button',z).onclick=()=>{$('#dlg').close();ir('equipo')};
 }else{
  const cruce=(a,b)=>a.map(x=>{
   const tipos=[...new Set(x.m.filter(k=>k&&D.moves[k].c!=='-').map(k=>D.moves[k].t))];
   const debiles=b.filter(y=>tipos.some(k=>eff(k,forma(y).t)>1));
   return `<li><b>${esc(nomx(x))}</b> → <span>${!tipos.length?'Sin ataques conocidos':debiles.length?V_(esc(debiles.map(y=>nomx(y)).join(', '))):'Sin ventaja conocida'}</span></li>`
  }).join('');
  z.innerHTML=`<h3>${V_(esc(nombrePropio(t)))} contra ${V_(esc(txe(e,'nombre')))}</h3><p>La flecha señala a quién puedes golpear con ventaja de tipo. Solo contamos ataques conocidos, sin habilidades ni efectos de campo.</p>
  <h4>A tu favor</h4><ul>${cruce(t.mons,e.m)}</ul><h4>En tu contra</h4><ul>${cruce(e.m,t.mons)}</ul>
  ${e.faltas.some(f=>f.length)?'<small>Faltan datos del rival. La comparación es parcial.</small>':''}`
 }
 z.scrollIntoView({block:'start'})
}
function ficha3(e){
 const enlace=(url,t)=>/^https:\/\/[^\s]+$/i.test(url||'')?`<a class="bt" href="${esc(url)}" target="_blank" rel="noopener">${t}</a>`:`<small>${t} pendiente</small>`;
 return `<div class="box ficha3"><div class="row">${origen3(e)}${paisT(e.pais)}</div>
 <b>${esc(e.autor||'Jugador pendiente')} · ${esc(e.resultado||'Resultado pendiente')}</b>
 ${e.evento?`<span data-nt>${esc(e.evento)}</span>`:'<span>Evento pendiente</span>'}${e.balance?`<small>${esc(e.balance)}</small>`:""}${VistaEC.linea(e.fecha)}
 ${e.automatica?enlaceAuto(e):''}${e.video?`<div class="row">${enlace(e.video,'Ver vídeo')}</div>`:''}
 ${e.faltas.some(f=>f.length)?`<details><summary>Datos pendientes de confirmar · ${e.faltas.filter(f=>f.length).length} de 6 Pokémon</summary>${e.faltas.map((f,i)=>f.length?`<p><b>${esc(nomx(e.m[i]))}</b> · ${f.map(k=>`<span>${k}</span>`).join(', ')}</p>`:'').join('')}<small>Las sugerencias son lo más usado y quedan señaladas en el equipo.</small></details>`:''}
 ${estrella4('catalogo',e.id)}<button id="probar3">Probar contra mi equipo</button><div id="prueba3" hidden></div></div>${cruces3(e)}`
}

function hoja9(mons,reg,borrador,faltas=[]){
 const vigente=()=>reg===M.reg&&ciclo.vigente&&Date.now()<ciclo.fin;
 const avisos=[],filas=[];
 if(!vigente())avisos.push('El equipo debe pertenecer a la regulación vigente.');
 if(mons.length<4||mons.length>6)avisos.push('Añade entre cuatro y seis Pokémon.');
 const pendiente=faltas.some(f=>f.some(k=>k!=='puntos'&&k!=='naturaleza'));
 if(pendiente)avisos.push('La ficha no incluye todos los datos. Guárdala como borrador y complétala en Mi equipo.');
 else mons.forEach((x,i)=>{
  const m=P[x.s],previos=mons.slice(0,i);
  if(!permitido(x)||!m.a.includes(x.a)||!NT[x.n]||!x.m.every(Boolean)||new Set(x.m).size!==4){
   avisos.push('Revisa la habilidad y los cuatro movimientos de '+nom(x.s)+'.');return
  }
  if(previos.some(y=>mismo(y.s,x.s)||x.i&&x.i===y.i))avisos.push('Hay un Pokémon u objeto repetido en '+m.e+'.');
  if(x.p.length!==6||x.p.some(p=>!Number.isInteger(p)||p<0||p>32)||x.p.reduce((a,b)=>a+b,0)>66)avisos.push('Revisa los puntos de '+m.e+'.');
  // La ficha se presenta con la forma y la habilidad anteriores a la megaevolución.
  const sexo=x.s==='Indeedee'?' macho':x.s==='Meowstic'?' (sexo: ________)':'';
  filas.push({nombre:m.e+sexo,objeto:obj(x.i),habilidad:hab(x.a),movimientos:x.m.map(mov),
   puntos:x.p,stats:KE.map((_,k)=>stat(m,x,k)),naturaleza:NT[x.n][0]})
 });
 panelHoja(M.reg,filas,avisos,borrador,vigente,faltas.some(f=>f.length))
}
const carta=e=>`<button class="box" data-pl="${esc(e.id)}"><span class="row">${e.codigo?idB(e):''}${e.origen!=='pendiente'?origen3(e):''}</span>${tarj(e.m)}<b data-nt>${esc(txe(e,'nombre'))}</b>${datos3(e)}${e.arch?"":`<small>${calidadFicha(e)}</small>`}<span class="row ets">${e.dificultad?`<span class="et">${DIF[e.dificultad]}</span>`:''}${e.est.slice(0,2).map(k=>`<span class="et">${EST_T[k]||esc(k)}</span>`).join('')}${e.pais?paisT(e.pais):''}</span></button>`;
// El mismo equipo, del mismo jugador y torneo, publicado por dos fuentes: se enseña una vez, con lo que sepan las dos.
// El otro no se borra: sus enlaces y favoritos siguen abriendo su ficha
function juntaRepetidos(L){
 const de=new Map,valor=e=>8*!!e.codigo+4*nivelFicha(e)+2*!!e.pes+!!e.pais;
 for(const e of L){
  if(e.arch||!e.autor||!e.evento)continue;
  const k=[junta(e.autor),junta(e.evento.replace(/\[[^\]]*\]/g,'')),...e.m.map(x=>x.s).sort()].join('|'),l=de.get(k)||[];
  // Hay torneos semanales con el mismo nombre: solo es el mismo si coinciden también el puesto y la fecha, con un día de margen por las zonas horarias
  const o=l.find(o=>(!e.puesto||!o.puesto||e.puesto===o.puesto)&&Math.abs(Date.parse(e.fecha)-Date.parse(o.fecha))<=864e5&&(!e.codigo||!o.codigo||e.codigo===o.codigo));
  if(!o){de.set(k,[...l,e]);continue}
  const [a,b]=valor(e)>valor(o)?[e,o]:[o,e];
  for(const c of ['codigo','puesto','resultado','pais','balance','paste','repeticion','video'])if(!a[c]&&b[c])a[c]=b[c];
  b.repe=a.id;de.set(k,l.map(x=>x===o?a:x))
 }
}
// Conservar la primera coincidencia por código después de buscar y filtrar.
function sinIdRepetido(lista){
 const vistos=new Set;
 return lista.filter(e=>{
  if(e.repe)return false;
  if(!e.codigo)return true;
  const id=e.codigo.trim().toUpperCase();
  if(vistos.has(id))return false;
  vistos.add(id);return true
 })
}
const filtrosVacios=()=>({es:'',ti:'',mg:'',df:'',fe:'',id:0,ar:0,n:12,pks:[],orden:''});
const FC=()=>U.fc??=filtrosVacios();
// Los filtros duran lo que dura la pestaña del navegador: el móvil la recarga al volver del juego
const GUARDA_CO='ec-comunidad';
function apuntaCo(){try{sessionStorage.setItem(GUARDA_CO,JSON.stringify({f:FC(),pa:U.pa||'',y:U.tab==='copiar'?Math.round(scrollY):0}))}catch{}}
function recuperaCo(){
 try{
  const q=JSON.parse(sessionStorage.getItem(GUARDA_CO));if(!q?.f)return 0;
  const f={...filtrosVacios(),...q.f};f.pks=(Array.isArray(f.pks)?f.pks:[]).filter(n=>P[n]);
  U.fc=f;U.pa=typeof q.pa==='string'?q.pa:'';return +q.y||0
 }catch{return 0}
}
// ---------- buscar ----------
const partes=t=>nk(t||'').split(/[\s,;+]+/).filter(Boolean),junta=t=>nk(t||'').replace(/[^\p{L}\p{N}\p{M}]/gu,'');
const tieneMon=n=>P[n].of?e=>e.m.some(x=>x.s===P[n].of&&forma(x).n===n):e=>e.m.some(x=>x.s===n);
// Texto de cada equipo, con los nombres en el idioma elegido, en español y en inglés. Se prepara una vez
let textosCo=new WeakMap,textosDe='';
function textoEq(e){
 if(textosDe!==LG){textosCo=new WeakMap;textosDe=LG}
 let t=textosCo.get(e);
 if(t===undefined)textosCo.set(e,t=nk(e.nombre,e.nombre_en||'',e.codigo||'',e.autor||'',e.evento||'',e.fuente||'',...e.m.flatMap(x=>[P[x.s],forma(x)]).flatMap(m=>[m.e,m.es||'',m.n])));
 return t
}
// Pokémon y megas que salen en algún equipo, con todos sus nombres
let nombresCo=null;
function monsCo(){
 if(nombresCo?.lg===LG&&nombresCo.eq===EQ)return nombresCo;
 const hay=new Set(EQ.flatMap(e=>e.m.flatMap(x=>[x.s,forma(x).n]))),L=[...hay].map(n=>P[n]).map(m=>({n:m.n,m,k:[...new Set([m.e,m.es,m.n].filter(Boolean))]})),de=new Map;
 const mete=(k,n)=>{k=junta(k);if(k&&!de.has(k))de.set(k,n)};
 for(const o of L)for(const k of o.k)mete(k,o.n);
 // «Charizard Y» también vale para su mega
 for(const o of L)if(o.m.of)for(const k of o.k)mete(k.replace(/mega/i,''),o.n);
 return nombresCo={lg:LG,eq:EQ,L,de}
}
// «charizard, incineroar» son dos Pokémon. Lo que no es un nombre completo se queda como texto
function entiendeCo(t){
 const w=(t||'').trim().split(/[\s,;+]+/).filter(Boolean),{de}=monsCo(),pks=[],resto=[];
 for(let i=0;i<w.length;){
  let j=Math.min(w.length,i+4),n;
  for(;j>i&&!(n=de.get(junta(w.slice(i,j).join(''))));j--);
  if(n){if(!pks.includes(n))pks.push(n);i=j}else resto.push(w[i++])
 }
 return {pks,resto:(pks.length?resto.filter(x=>!/^(y|e|con|and|with|&)$/i.test(x)):resto).join(' ')}
}
// ---------- filtrar y ordenar ----------
// «sin» quita un filtro: sirve para contar qué pasaría sin él
function filtra(sin){
 const f=FC(),L=[],si=(k,v,p)=>{if(v&&k!==sin)L.push(p)},arch=sin==='ar'?false:!!f.ar,hace=f.fe?Date.now()-f.fe*864e5:0,ev=nk(f.ev||''),w=partes(f.bus);
 si('id',f.id,e=>e.codigo);
 si('gana',f.gana,e=>e.origen==='torneo'&&e.puesto===1);
 si('or',f.or,e=>e.origen===f.or);
 si('pa',U.pa,e=>dePais(e.pais,U.pa));
 si('ti',f.ti,e=>e.tipo===f.ti);
 si('df',f.df,e=>e.dificultad===+f.df);
 si('es',f.es,e=>e.est.includes(f.es));
 si('desde',f.desde,e=>e.fecha&&e.fecha>=f.desde);
 si('hasta',f.hasta,e=>e.fecha&&e.fecha<=f.hasta);
 si('fe',f.fe,e=>e.fecha&&new Date(e.fecha)>=hace);
 si('ev',f.ev,e=>e.evento&&nk(e.evento)===ev);
 for(const n of f.pks||[])si('pk:'+n,P[n],P[n]&&tieneMon(n));
 si('mg',f.mg,f.mg==='0'?e=>!e.m.some(x=>forma(x).of):e=>e.m.some(x=>forma(x).n===f.mg));
 si('calidad',f.calidad,e=>nivelFicha(e)>=+f.calidad);
 si('bus',w.length,e=>{const t=textoEq(e);return w.every(p=>t.includes(p))});
 return EQ.concat(indiceCo).filter(e=>!e.repe&&(!f.regAuto||f.regAuto===e.regulacion)&&e.arch===arch&&L.every(p=>p(e)))
}
const puestoDe=e=>e.puesto||+(/^Top (\d+)$/.exec(e.resultado||'')?.[1]||0)||1e6;
const ORDEN_CO={
 '':['Meta',()=>0],
 completos:['',(a,b)=>nivelFicha(b)-nivelFicha(a)||Number(!!b.codigo)-Number(!!a.codigo)],
 fecha:['Más recientes',()=>0],
 puesto:['Mejor resultado',(a,b)=>puestoDe(a)-puestoDe(b)]
};
const valorCo=e=>e.valor??=((Date.parse(e.fecha)||0)/864e5+2*nivelFicha(e)+3/Math.sqrt(puestoDe(e))+Number(!!e.codigo));
const ordenaCo=L=>{const orden=FC().orden,c=(ORDEN_CO[orden]||ORDEN_CO[''])[1];return L.sort((a,b)=>(!orden?valorCo(b)-valorCo(a):0)||c(a,b)||(b.fecha||'').localeCompare(a.fecha||'')||a.orden-b.orden)};
const cuentaCo=L=>{let n=0;const v=new Set;for(const e of L)if(!e.codigo)n++;else v.add(e.codigo.trim().toUpperCase());return n+v.size};
// ---------- guardar sin salir de la lista ----------
const guardadoCo=e=>teams.some(t=>t.com===e.id||t.borrador===e.id);
const abreGuardado=t=>{$('#dlg').open&&$('#dlg').close();U.team=t.id;ls.s('team',t.id);U.eq='mios';ir('equipo')};
function guardaCo(e,propuesta){
 const borrador=!propuesta&&e.faltas.some(f=>f.length);
 const falta=k=>(k.includes('habilidad')?'a':'')+(k.includes('naturaleza')?'n':'')+(k.includes('objeto')?'i':'');
 const t=creaEq((propuesta?'Propuesta · ':'')+txe(e,'nombre'),propuesta||e.m.map((x,i)=>({...x,sc:falta(e.faltas[i])})),borrador?e.id:null,false,{com:e.id,...(e.codigo?{codigo:limpiaId(e.codigo)}:{})});
 // Si el que guardó ya lo ha cambiado, puede volver a guardar el original
 const datos=q=>JSON.stringify(q.mons.map(x=>[x.s,x.i,x.a,x.n,x.m,x.p])),ya=teams.find(q=>(q.com===e.id||q.borrador===e.id)&&datos(q)===datos(t));
 if(ya)return toast('Ya lo tienes en Mis equipos','Ver equipo',()=>abreGuardado(ya));
 guarda('teams',t);
 toast(borrador?'Guardado en Mis equipos con datos pendientes':'Guardado en Mis equipos','Ver equipo',()=>abreGuardado(t));
 return t
}
// ---------- tarjetas ----------
const ICO_CO={copia:'<path d="M8 8h12v13H8zM16 8V3H4v13h4"/>',guarda:'<path d="M12 5v14M5 12h14"/>',hecho:'<path d="m5 12 5 5 9-10"/>',ver:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.500"/>'};
const icoCo=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO_CO[k]}</svg>`;
const botonGuarda=e=>guardadoCo(e)?`<button data-guarda="${esc(e.id)}" class="hecho">${icoCo('hecho')}<span data-nt>${Orden.t("guardado")}</span></button>`:`<button data-guarda="${esc(e.id)}">${icoCo('guarda')}<span>Guardar</span></button>`;
const MOVS_CO=['Faltan movimientos','Con movimientos','Datos completos'];
const cartaCo=e=>{
 const n=nivelFicha(e),nombre=txe(e,'nombre'),autor=e.autor&&!nk(nombre).includes(nk(e.autor))?e.autor:'';
 return `<article class="tarCo box"><button class="verCo" data-pl="${esc(e.id)}"><span class="row">${e.resultado?`<span class="et resCo${e.puesto===1?' oro':''}" data-nt>${e.puesto===1?'🏆 ':''}${esc(e.resultado)}</span>`:e.origen!=='pendiente'?origen3(e):''}${e.fecha?`<small data-nt>${fd(e.fecha)}</small>`:''}</span>${tarj(e.m)}<b data-nt>${esc(nombre)}</b><small data-nt>${esc(e.regulacion||'')} ${e.automatica?esc(tr('Pendiente')):''}</small>${autor||e.evento?`<small class="meta3" data-nt>${esc([autor,e.evento].filter(Boolean).join(' · '))}</small>`:''}<span class="row ets">${idB(e)}${e.arch?'':`<span class="et${n?' siCo':' noCo'}">${MOVS_CO[n]}</span>`}${e.est.slice(0,2).map(k=>`<span class="et">${EST_T[k]||esc(k)}</span>`).join('')}${e.dificultad?`<span class="et">${DIF[e.dificultad]}</span>`:''}${e.pais?paisT(e.pais):''}</span></button>
 <div class="accCo">${e.codigo&&!e.arch?`<button class="cidCo" data-cid="${esc(e.codigo)}">${icoCo('copia')}<span>Copiar ID</span></button>`:`<button data-pl="${esc(e.id)}">${icoCo('ver')}<span>Ver</span></button>`}${e.arch||e.automatica?'':botonGuarda(e)}</div></article>`
};
// ---------- pestaña ----------
const opsCo=(L,v)=>L.map(o=>`<option value="${esc(o[0])}"${String(v||'')===String(o[0])?' selected':''}>${esc(o[1])}</option>`).join('');
const SEL_CO=['calidad','ti','mg','df','fe','or','ev','desde','hasta','top','es'];
let cuentasCo=null;
function resumenComunidad(){
 if(cuentasCo?.de===M.equipos)return cuentasCo;
 const L=sinIdRepetido(M.equipos);
 return cuentasCo={de:M.equipos,equipos:L.length,codigos:L.filter(e=>e.codigo).length}
}
// Los campos de «Más filtros» y la línea de arriba dependen de los equipos que hay: se rehacen cuando llegan todos
function opcionesCo(){
 const c=$('#co'),f=FC(),total=resumenComunidad();
 const mgs=monsCo().L.filter(o=>o.m.of).map(o=>[o.n,o.m.e]).sort((a,b)=>a[1].localeCompare(b[1]));
 const eventos=[...new Map(EQ.concat(indiceCo).filter(e=>e.arch===!!f.ar&&e.evento).map(e=>[nk(e.evento),e.evento])).values()].sort();
 const ea=Object.keys(EST_T).filter(k=>EQ.some(e=>e.est.includes(k)));
 $('#fecha-co',c).innerHTML=VistaEC.linea(M.rev,equiposListos?total.equipos:0);
 $('#sub-co',c).textContent=`Regulación ${V_(M.reg)} · ${total.codigos} con ID`;
 $('.bo',c).outerHTML=`<div class="bo"><label>Datos publicados<select id="k-calidad">${opsCo([['','Todos'],['1','Con movimientos y objetos'],['2','Con todos los datos']],f.calidad)}</select></label>
 <label>Origen<select id="k-or">${opsCo([['','Todos'],...Object.entries(Catalogo.origenes)],f.or)}</select></label>
 <label>Evento<select id="k-ev" data-nt>${opsCo([['',tr('Todos')],...eventos.map(n=>[n,n])],f.ev)}</select></label>
 <label>Clasificación<select id="k-top">${opsCo([['','Todos los equipos'],['evento','Top 3 por evento'],['regional','Top 3 por regional'],['estilo','Top 3 por estilo']],f.top)}</select></label>
 <label>Estilo de juego<select id="k-es">${opsCo([['','Todos'],...ea.map(k=>[k,EST_T[k]])],f.es)}</select></label>
 ${selPais(EQ,'k-pa')}<label>Tipo<select id="k-ti">${opsCo([['','Todos'],...Object.entries(TIP_T)],f.ti)}</select></label>
 <label>Mega<select id="k-mg" data-nt>${opsCo([['',tr('Todas')],['0',tr('Sin mega')],...mgs],f.mg)}</select></label>
 <label>Dificultad<select id="k-df">${opsCo([['','Todas'],[1,'Fácil'],[2,'Media'],[3,'Difícil']],f.df)}</select></label>
 <label>Fecha<select id="k-fe">${opsCo([['','Siempre'],[7,'Última semana'],[31,'Último mes'],[92,'Últimos 3 meses']],f.fe)}</select></label>
 <label>Desde<input type="date" id="k-desde" value="${esc(f.desde)}"></label><label>Hasta<input type="date" id="k-hasta" value="${esc(f.hasta)}"></label></div>`;
 $('.bo',c).onchange=e=>{
  const k=e.target.id.slice(2);
  if(k==='pa')U.pa=e.target.value;else{f[k]=e.target.value;if(k==='or'&&f.or&&f.or!=='torneo')f.gana=false}
  f.n=12;pintaCo()
 }
}
// Mientras llega el resto, lo dice donde se cuentan los equipos
function avanceCo(){
 const z=$('#avance-co');if(!z)return;
 z.hidden=equiposListos;if(equiposListos)return;
 const barra=$('progress',z);if(barra&&!falloEquipos){barra.value=.15+.85*hechosEquipos;return}
 z.innerHTML=falloEquipos?'<span>No se han podido cargar todos los equipos.</span> <button class="lk" data-reintenta>Reintentar</button>':`<span>Cargando el resto de equipos…</span><progress max="1" value="${.15+.85*hechosEquipos}"></progress>`
}
document.addEventListener('click',e=>{if(e.target.closest('[data-reintenta]')&&falloEquipos){traeEquipos();if(esperaEq())ir(U.tab,1)}});
// Las referencias de torneos son ligeras. Solo se abre la hoja elegida.
let indiceCo=[],observaCo,fuenteCo
const detalleCo=new Map()
function panelFuentes(z,meta){
 const div=document.createElement('div')
 z.prepend(div)
 const ver=s=>{if(P[s]){U.px=P[s].of||s;U.pq='';ir('pokedex')}}
 import('./fuentes-competitivas.mjs?v=usos03').then(m=>m.estadisticas(div,{M,nom,D,NT,ver,busca},meta)).catch(()=>div.remove())
}
const urlAuto=id=>'https://play.limitlesstcg.com/tournament/'+id.split('-')[1]+'/standings'
const referenciaAuto=id=>/^(?:lt-[a-f0-9]{24}|vr-20\d\d-[a-z0-9-]+)-\d+$/.test(id)
const enlaceAuto=e=>'<a data-nt href="'+esc(e.enlace)+'" target="_blank" rel="noopener">'+(e.id.startsWith('vr-')?'Victory Road':'Limitless')+' ↗</a>'+(/^https:\/\/(?:pokepast\.es|(?:www\.)?vrpastes\.com)\//.test(e.paste||'')?' <a data-nt href="'+esc(e.paste)+'" target="_blank" rel="noopener">Paste ↗</a>':'')
async function abreAuto(id,az){
 const [,tor,i]=id.split('-'),h=location.hash
 try{
  if(id.startsWith('vr-')){
   const api=await import('./fuentes-competitivas.mjs'),index=await api.datos(),vr=await api.datos(index.victory)
   const [,slug,n]=/^vr-(.+)-(\d+)$/.exec(id)
   const ev=vr.lista.find(t=>t.enlace==='https://victoryroad.pro/'+slug+'/'),p=ev.puestos.find(x=>x.puesto===+n)
   const e=preparaEq({id,nombre:p.autor,nombre_en:p.autor,autor:p.autor,fecha:ev.fecha,evento:ev.nombre,puesto:p.puesto,
    automatica:true,origen:'torneo',regulacion:ev.reg,tipo:'meta',codigo:p.codigo||'',paste:p.paste,fuente:'Victory Road',enlace:ev.enlace,equipo:p.equipo.join('\n\n')},0)
   detalleCo.set(id,e)
   if(location.hash===h)verEq(id,az)
   return
  }
  const res=await fetch('torneos-jugados/'+tor+'.json')
  if(!res.ok)throw Error()
  const t=await res.json(),j=Jugados.abre(t).jugadores[+i]
  if(t.id!==tor||!j?.puesto||j.equipo.length!==6||!/^M-[A-Z]$/.test(t.r))throw Error()
  const b=indiceCo.find(e=>e.id===id)
  const autor=j.nombre||j.usuario
  const e=preparaEq({...b,id,nombre:autor,nombre_en:autor,autor,fecha:t.f.slice(0,10),evento:t.n,puesto:j.puesto,
   automatica:true,origen:'torneo',regulacion:t.r,tipo:'meta',codigo:'',fuente:'Limitless',enlace:urlAuto(id),equipo:Jugados.texto(j.equipo)},0)
  delete e.nivel
  detalleCo.set(id,e)
  if(location.hash===h)verEq(id,az)
 }catch{toast('No se han podido cargar todos los equipos')}
}
async function cargaFuentesCo(c,f){
 const host=document.createElement('div')
 host.className='row';host.setAttribute('data-nt','')
 c.querySelector('#fecha-co').after(host)
 try{
  const m=await import('./fuentes-competitivas.mjs'),i=await m.datos()
  if(!host.isConnected||M.reg!==i.reg)return
  const regs=[...new Set([...m.regulaciones(i),...EQ.map(e=>e.regulacion).filter(r=>/^M-[A-Z]$/.test(r))])]
  if(f.regAuto&&!regs.includes(f.regAuto))f.regAuto=''
  const seleccion=f.regAuto||(f.ar?'':M.reg)
  if(f.ar)c.querySelector('#sub-co').textContent=seleccion||tr('Equipos archivados')
  for(const reg of regs){
   const b=document.createElement('button')
   b.textContent=reg;b.setAttribute('aria-pressed',String(seleccion===reg))
   b.onclick=()=>{f.regAuto=reg;f.ar=+(reg!==M.reg);f.ev='';f.top='';f.n=12;copiar()}
   host.append(b)
  }
  const claves=seleccion?(i.regs[seleccion]?.paginas||[]):regs.filter(r=>r!==M.reg).flatMap(r=>i.regs[r]?.paginas||[])
  if(fuenteCo?.firma!==claves.join()){
   const filtros=(seleccion?[seleccion]:regs.filter(r=>r!==M.reg)).map(r=>i.regs[r]?.busqueda).filter(Boolean)
   fuenteCo={firma:claves.join(),claves:[...claves],m,filtros}
   indiceCo=[];pintaCo()
  }
  if(!indiceCo.length)await paginaCo(fuenteCo,c)
 }catch{host.remove()}
}
function paginaUtilCo(src,f){
 const terminos=partes(f.bus)
 const candidato=k=>{
  const x=src.mapa?.[k]
  if(!x)return true
  if(f.id&&!x.codigos||f.gana&&x.primero!==1||f.desde&&f.desde>x.hasta||f.hasta&&f.hasta<x.desde)return false
  if(U.pa&&!x.paises.some(p=>dePais(p,U.pa)))return false
  if(!f.pks.every(n=>x.especies.includes(P[n]?.of||n)))return false
  if(!terminos.length&&!f.ev)return true
  if(x.lang!==LG){
   x.textoLocal=nk(x.texto,...x.especies.flatMap(n=>[n,P[n]?.e,P[n]?.es]))
   x.lang=LG
  }
  return (!f.ev||x.textoLocal.includes(nk(f.ev)))&&terminos.every(w=>x.textoLocal.includes(w))
 }
 return src.claves.find(candidato)
}
async function paginaCo(fuente,c,filtra=false){
 if(fuente.cargando||!fuente.claves.length||fuente!==fuenteCo)return
 fuente.cargando=true
 try{
  if(filtra&&!fuente.mapa&&fuente.filtros.length){
   fuente.mapa=Object.assign({},...await Promise.all(fuente.filtros.map(k=>fuente.m.datos(k))))
  }
  const clave=filtra?paginaUtilCo(fuente,FC()):fuente.claves[0]
  if(!clave)return
  const l=await fuente.m.datos(clave)
  if(fuente!==fuenteCo)return
  for(const x of l){
   if(!x.nombres.every(n=>P[n]))continue
   const m=x.nombres.map(s=>({s,i:'',m:[]})),vr=x.id.startsWith('vr-')
   indiceCo.push({...x,m,arch:x.regulacion!==M.reg,nombre:x.autor,nombre_en:x.autor,nivel:x.grado,est:[],automatica:true,codigo:x.codigo||'',
    tipo:'meta',origen:'torneo',resultado:'#'+x.puesto,enlace:vr?x.enlace:urlAuto(x.id),fuente:vr?'Victory Road':'Limitless'})
  }
  fuente.claves.splice(fuente.claves.indexOf(clave),1)
 }catch{fuente.error=true}
 finally{fuente.cargando=false}
 if(fuente===fuenteCo&&U.tab==='copiar'&&c.querySelector('#res-co')){opcionesCo();pintaCo()}
}
function siguienteCo(c,f,total){
 observaCo?.disconnect()
 const src=fuenteCo
 if(!src)return
 const busca=!!(f.id||f.bus||f.pks.length||f.gana||f.ev||f.desde||f.hasta||U.pa||f.orden||f.calidad||f.top||f.fe)
 if(!src.cargando&&!src.error&&src.claves.length&&(busca?total<=f.n+12:indiceCo.length<=f.n)&&f.calidad!=='2'&&(!src.mapa||!busca||paginaUtilCo(src,f))){
  setTimeout(()=>{if(U.tab==='copiar'&&f===FC())paginaCo(src,c,busca)},0)
 }
 const b=c.querySelector('[data-mas]')
 if(!b||f.n>=total)return
 observaCo=new IntersectionObserver(l=>{
  if(b.isConnected&&l.some(x=>x.isIntersecting)){f.n+=24;pintaCo()}
 },{rootMargin:'200px'})
 observaCo.observe(b)
}
function copiar(){
 const c=$('#co'),f=FC();
 c.innerHTML=`<div><h2>Comunidad</h2><p class="mut" id="sub-co"></p><div id="fecha-co"></div><small data-nt class="ayudaCo">${Orden.t("antes")}</small></div>
 <form id="bus3" class="bus3" role="search"><input type="search" aria-label="Buscar equipos" placeholder="Pokémon, jugador o ID" value="${esc(f.bus)}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="120" enterkeyhint="search"><button>Buscar equipos</button></form>
 <div id="sug-co"></div>
 <div class="chipsCo" role="group" aria-label="Filtros rápidos">${[['id','Con ID'],['gana','Ganadores'],['mov','Con movimientos'],['todo','Datos completos'],['reg',`Regulación ${V_(esc(M.reg))}`]].map(([k,t])=>`<button class="tg" data-chip="${k}"><span>${t}</span><b data-nt></b>${k==='reg'?'':'<i aria-hidden="true">✕</i>'}</button>`).join('')}</div>
 <div class="acciones-co">${pleg('kfi','Más filtros <span class="hay" hidden></span>',`
 <div class="bo"></div>
 <button id="k-pk">Elegir Pokémon de la lista</button>`)}
 <select id="k-orden" aria-label="Ordenar por">${opsCo(Object.entries(ORDEN_CO).map(([k,v])=>[k,k==='completos'?Orden.t('completos'):v[0]]),f.orden)}</select></div>
 <div class="row cabeCo"><p role="status" id="n-co"></p><button class="lk" id="k-az">Equipo al azar</button><button class="lk" id="k-cid">Copiar por ID</button></div>
 <div id="avance-co" role="status"></div>
 <div class="row activos-co"></div>
 <div id="res-co"></div>${ANUN()}
 <div class="box avs"><h3>Antes de copiar</h3><ul class="ul"><li>Usa el ID en el juego o copia el texto para importarlo.</li><li>Copiar un equipo con ID cuesta puntos dentro del juego. Míralo bien antes.</li><li>Los ID caducan: si uno no funciona, seguramente ya no vale.</li><li>Cuando cambia la regulación, los equipos viejos dejan de servir y los archivamos.</li></ul></div>`;
 opcionesCo();avanceCo();cargaFuentesCo(c,f);
 const q=$('#bus3 input'),cambia=()=>{f.n=12;pintaCo()};
 const pon=n=>{if(!f.pks.includes(n))f.pks.push(n);f.top=''};
 // Al elegir una sugerencia se cambia lo que se estaba escribiendo por ese Pokémon
 const elegida=n=>{
  const w=q.value.trim().split(/[\s,;+]+/),o=monsCo().L.find(o=>o.n===n),casa=t=>junta(t)&&o.k.some(k=>junta(k).includes(junta(t)));
  let i=0;while(i<w.length&&!casa(w.slice(i).join('')))i++;
  const antes=entiendeCo(w.slice(0,i).join(' '));antes.pks.forEach(pon);pon(n);
  q.value=f.bus=antes.resto;cambia();if(matchMedia('(pointer:fine)').matches)q.focus()
 };
 let espera=0;
 q.oninput=()=>{clearTimeout(espera);espera=setTimeout(()=>{if(!q.isConnected)return;f.bus=q.value.trim();cambia()},160)};
 $('#bus3').onsubmit=ev=>{
  ev.preventDefault();clearTimeout(espera);
  const texto=q.value.trim(),l=entiendeCo(texto);f.bus=texto;
  // Un jugador puede llamarse como un Pokémon: si por nombres no sale nada y por texto sí, se busca el texto
  if(l.pks.length){
   const porTexto=filtra().length,antes=[...f.pks];l.pks.forEach(pon);f.bus=l.resto;
   if(porTexto&&!filtra().length){f.pks=antes;f.bus=texto}
  }
  q.value=f.bus;q.blur();cambia();
  if(movil7()&&texto)$('.cabeCo',c).scrollIntoView({block:'start'})
 };
 $('#k-orden').onchange=e=>{f.orden=e.target.value;cambia()};
 $('#k-pk').onclick=()=>{const H=new Set(EQ.concat(indiceCo).flatMap(e=>e.m.map(x=>x.s)));elige('Elegir Pokémon',opMon().filter(o=>H.has(o.v)&&!f.pks.includes(o.v)),s=>{pon(s);cambia()})};
 $('#k-cid').onclick=()=>copiaId(q.value);
 $('#k-az').onclick=()=>{const L=filtra(),A=f.top?Catalogo.clasifica(L,f.top).flatMap(g=>g.lista):sinIdRepetido(L);if(A.length)verEq(A[Math.floor(Math.random()*A.length)].id,1);else toast('No hay equipos con esos filtros.')};
 c.onclick=ev=>{
  const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.pl)return verEq(d.pl);
  if(d.cid)return alPorta(d.cid,b,'ID copiado');
  if(d.guarda){
   const e=EQ.find(x=>x.id===d.guarda)||detalleCo.get(d.guarda);
    if(!e&&d.guarda.startsWith('lt-')){verEq(d.guarda);return}
   if(guardaCo(e)){b.outerHTML=botonGuarda(e);$(`[data-guarda="${CSS.escape(e.id)}"]`,c)?.focus({preventScroll:true})}
   return
  }
  if(d.sug)return elegida(d.sug);
  if(d.chip){
   if(d.chip==='id')f.id=f.id?0:1;
   if(d.chip==='gana'){f.gana=!f.gana;if(f.gana){f.or='';f.top=''}}
   if(d.chip==='mov')f.calidad=f.calidad==='1'?'':'1';
   if(d.chip==='todo')f.calidad=f.calidad==='2'?'':'2';
   if(d.chip==='reg'){f.regAuto='';f.ar=f.ar?0:1;f.ev='';f.top='';return copiar()}
   return cambia()
  }
  if(d.quita){
   quitaCo(d.quita);if(d.quita==='ar')return copiar();
   if(d.quita==='bus')q.value='';
   cambia();(($('.activos-co button',c))||q).focus({preventScroll:true});return
  }
  if(d.limpia!==undefined){U.fc={...filtrosVacios(),orden:f.orden};U.pa='';const y=scrollY;copiar();scrollTo(0,y);return}
  if(d.mas!==undefined){const y=scrollY,antes=$$('#res-co .verCo').length;f.n+=24;pintaCo();scrollTo(0,y);$$('#res-co .verCo')[antes]?.focus({preventScroll:true})}
 };
 pintaCo()
}
function quitaCo(k){
 const f=FC();
 if(k.startsWith('pk:'))f.pks=f.pks.filter(n=>n!==k.slice(3));
 else if(k==='pa')U.pa='';
 else if(k==='ar'){f.regAuto='';f.ar=0;f.ev=''}
 else f[k]=''
}
// Cada filtro puesto, con lo que se lee en su botón
function activosCo(){
 const f=FC(),L=[],c=$('#co');
 for(const n of f.pks)L.push(['pk:'+n,`${ficha(P[n],24,!!P[n].of)}<span data-nt>${esc(P[n].e)}</span>`,P[n].e]);
 const mas=(k,t)=>L.push([k,`<span data-nt>${esc(t)}</span>`,t]);
 if(f.bus)mas('bus','«'+f.bus+'»');
 if(f.id)mas('id',tr('Con ID'));
 if(f.gana)mas('gana',tr('Ganadores'));
 if(f.calidad)mas('calidad',tr(f.calidad==='2'?'Datos completos':'Con movimientos'));
 if(f.ar)mas('ar',tr('Equipos archivados'));
 for(const k of ['or','ev','top','es','pa','ti','mg','df','fe','desde','hasta'])if(k==='pa'?U.pa:f[k]){
  const s=$('#k-'+k,c),v=k==='pa'?U.pa:f[k];
  mas(k,tr(s.closest('label').firstChild._o||s.closest('label').firstChild.textContent)+': '+(k==='pa'?tr(v):s.selectedOptions?s.selectedOptions[0]?.textContent||v:fd(v)))
 }
 return L
}
function visiblesCo(){
 const f=FC(),L=ordenaCo(filtra()),l=(f.top?Catalogo.clasifica(L,f.top):sinIdRepetido(L)).slice(0,f.n);
 return f.top?l.flatMap(g=>g.lista):l
}
function pintaCo(){
 const c=$('#co'),f=FC();
 // Los mandos enseñan siempre lo que hay puesto
 for(const k of SEL_CO)$('#k-'+k,c).value=f[k]||'';
 $('#k-pa',c).value=U.pa||'';
 const L=ordenaCo(filtra()),vistas=f.top?Catalogo.clasifica(L,f.top):sinIdRepetido(L),A=activosCo();
 const nf=[U.pa,f.or,f.ev,f.top,f.es,f.ti,f.mg,f.df,f.fe,f.desde,f.hasta].filter(Boolean).length,hay=$('[data-pg=kfi] .hay',c);
 hay.hidden=!nf;hay.textContent=nf||'';
 // Los botones rápidos dicen cuántos equipos quedarían al pulsarlos
 const or=f.or;f.or='';const ganan=filtra('gana').filter(e=>e.origen==='torneo'&&e.puesto===1);f.or=or;   // «Ganadores» quita el origen elegido
 const todo=filtra('calidad'),cuentas={id:cuentaCo(filtra('id').filter(e=>e.codigo)),gana:cuentaCo(ganan),mov:cuentaCo(todo.filter(e=>nivelFicha(e)>=1)),todo:cuentaCo(todo.filter(e=>nivelFicha(e)===2))},puesto={id:!!f.id,gana:!!f.gana,mov:f.calidad==='1',todo:f.calidad==='2',reg:!f.ar};
 $$('[data-chip]',c).forEach(b=>{const k=b.dataset.chip;b.setAttribute('aria-pressed',puesto[k]);$('b',b).textContent=k==='reg'||!equiposListos?'':cuentas[k].toLocaleString(loc())});
 $('#n-co',c).textContent=f.top?vistas.length===1?'1 grupo':vistas.length+' grupos':vistas.length===1?'1 equipo':vistas.length+' equipos';
 $('.activos-co',c).innerHTML=A.length?A.filter(a=>!['bus','id','gana','calidad'].includes(a[0])).map(([k,h,t])=>`<button class="quitaCo" data-quita="${esc(k)}" aria-label="${esc(tr('Quitar'))}: ${esc(t)}">${h}<i aria-hidden="true">✕</i></button>`).join('')+'<button class="lk" data-limpia>Limpiar todo</button>':'';
 sugiereCo(L);
 const visibles=vistas.slice(0,f.n),control=vistas.length>f.n?'<button class="mas" data-mas>Ver más</button>':'';
 $('#res-co',c).innerHTML=(f.top&&vistas.length?'<p class="mut">Solo puestos 1 a 3 publicados. En empates se muestran los más recientes.</p>':'')+(visibles.length?`<div class="grid">${f.top?visibles.map(({grupo,lista})=>`<section class="podio3"><h3 data-nt>${esc(f.top==='estilo'?tr(EST_T[grupo]||grupo):lista[0].evento)}</h3><div class="grid">${lista.map(cartaCo).join('')}</div></section>`).join(''):visibles.map(cartaCo).join('')}</div>`:vacioCo(A))+control;
 apuntaCo();siguienteCo(c,f,vistas.length)
}
// Sin resultados: dice qué filtro quitar y cuántos equipos saldrían
function vacioCo(A){
 if(!equiposListos)return `<div class="box vacio"><h3>${falloEquipos?'No se han podido cargar todos los equipos':'Todavía no hay ninguno. Estamos cargando el resto…'}</h3></div>`;
 const f=FC(),cuenta=k=>{const L=filtra(k);return f.top&&k!=='top'?Catalogo.clasifica(L,f.top).length:cuentaCo(L)};
 const L=A.map(a=>[...a,cuenta(a[0])]).filter(a=>a[3]).sort((a,b)=>b[3]-a[3]).slice(0,4);
 return `<div class="box vacio"><h3>${f.top==='regional'?'Podios regionales pendientes':'Ningún equipo cumple todo a la vez'}</h3>${L.length?`<p>Quita uno de estos filtros:</p><div class="row quitar1">${L.map(([k,h,t,n])=>`<button class="quitaCo" data-quita="${esc(k)}" aria-label="${esc(tr('Quitar'))}: ${esc(t)}. ${esc(tr(n===1?'1 equipo':n+' equipos'))}">${h}<b data-nt>${n.toLocaleString(loc())}</b><i aria-hidden="true">✕</i></button>`).join('')}</div>`:'<p>Prueba a quitar algún filtro.</p>'}<button data-limpia>Limpiar todo</button></div>`
}
// Al escribir, Pokémon que coinciden. Sin escribir, los que más salen en los equipos que se ven
function sugiereCo(L){
 const z=$('#sug-co'),f=FC(),q=junta(f.bus),cuantos=new Map;
 for(const e of f.bus?filtra('bus'):L)for(const n of new Set(e.m.flatMap(x=>f.bus?[x.s,forma(x).n]:[x.s])))cuantos.set(n,(cuantos.get(n)||0)+1);
 let S=[];
 if(q){
  const libres=monsCo().L.filter(o=>!f.pks.includes(o.n)),w=f.bus.split(/[\s,;+]+/);
  // «charizard inci»: si todo junto no es un nombre, se mira lo último que se ha escrito
  for(let i=0;i<w.length&&!S.length;i++){const t=junta(w.slice(i).join(''));if(t.length<(i?2:1))continue;S=libres.map(o=>({n:o.n,r:Math.min(...o.k.map(k=>{const j=junta(k);return j===t?0:j.startsWith(t)?1:junta(k.replace(/^mega\s*/i,'')).startsWith(t)?2:t.length>2&&j.includes(t)?3:9}))})).filter(o=>o.r<9)}
  S=S.sort((a,b)=>a.r-b.r||(cuantos.get(b.n)||0)-(cuantos.get(a.n)||0)).slice(0,6).map(o=>o.n)
 }else if(!f.bus)S=[...cuantos].filter(([n])=>!f.pks.includes(n)&&!f.pks.some(p=>P[p].of===n)).sort((a,b)=>b[1]-a[1]).slice(0,10).map(o=>o[0]);
 z.className=q?'sugCo escribe':'sugCo';
 z.innerHTML=S.length&&L.length!==1||q&&S.length?`<small>${q?'Toca para añadirlo a la búsqueda':f.pks.length?'Suelen ir con':'Los más usados: toca uno o varios'}</small><div role="group" aria-label="${q?'Sugerencias':f.pks.length?'Suelen ir con':'Los más usados'}">${S.map(n=>`<button data-sug="${esc(n)}" aria-label="${esc(P[n].e)}${equiposListos?', '+esc(tr((cuantos.get(n)||0)===1?'1 equipo':(cuantos.get(n)||0)+' equipos')):''}" data-nt>${ficha(P[n],q?34:40,!!P[n].of)}<span>${esc(P[n].e)}</span><small>${equiposListos?(cuantos.get(n)||0).toLocaleString(loc()):''}</small></button>`).join('')}</div>`:''
}
// Las propuestas se calculan sobre copias sin alterar la ficha ni los borradores.
function propuestaEquipo(e){
 const base=e.m.map(limpio),usados=new Set(base.map(x=>x.i).filter(Boolean));
 return base.map((x,j)=>{
  const f=e.faltas[j];
  if(!f.length)return x;
  const opciones=frecuentes4(x.s);
  if(x.s==='Ditto'&&!opciones.length)opciones.push({i:'choicescarf',a:'imposter',n:'Relaxed',m:['transform'],p:[32,0,32,0,2,0]});
  const afinidad=o=>(x.i===o.i?10:0)+x.m.filter(k=>k&&o.m.includes(k)).length+(!f.includes('naturaleza')&&x.n===o.n?2:0);
  opciones.sort((a,b)=>afinidad(b)-afinidad(a));
  const compatible=a=>x.i||!usados.has(a.i)&&!(a.i==='assaultvest'&&x.m.some(k=>D.moves[k]?.c==='-'));
  const o=opciones.find(compatible)||opciones[0];
  if(!o)return x;
  if(f.includes('objeto')&&!x.i){
   x.i=[compatible(o)&&o.i,'sitrusberry','leftovers','lumberry','focussash','mentalherb','covertcloak','rockyhelmet'].find(i=>D.items[i]&&!usados.has(i))||'';
   usados.add(x.i)
  }
  if(f.includes('habilidad'))x.a=o.a;
  if(f.includes('naturaleza'))x.n=o.n;
  if(f.includes('movimientos')){
   const candidatos=[...o.m,...opciones.flatMap(a=>a.m),...mejores(x.s)].filter(k=>x.i!=='assaultvest'||D.moves[k]?.c!=='-');
   x.m=[...new Set([...x.m,...candidatos].filter(Boolean))].slice(0,4)
  }
  delete x.sc;
  if(f.includes('puntos')){
   x.p=o.p?.some(Boolean)?[...o.p]:supuesto(x).p;
   let resto=66-x.p.reduce((a,b)=>a+b,0);
   for(const k of [0,2,4,5,1,3]){
    if(resto<=0)break;
    const extra=Math.min(resto,32-x.p[k]);
    x.p[k]+=extra;resto-=extra
   }
  }
  return limpio(x)
 })
}
function listoParaCopiar(mons){
 return mons.length===6&&new Set(mons.map(x=>x.i)).size===6&&mons.every(x=>{
  const movs=x.m.filter(Boolean);
  return x.i&&!x.sc&&permitido(x)&&P[x.s].a.includes(x.a)&&NT[x.n]&&x.p.some(Boolean)&&
   x.p.reduce((a,b)=>a+b,0)<=66&&new Set(movs).size===Math.min(4,P[x.s].m.length)
 })
}
function prepararRanked(team){
 const piedras={'ライチュウナイトＹ':'Raichunite Y','ルカリオナイトＺ':'Lucarionite Z'}
 const m=team.mons.map((n,j)=>{
  const o=team.sets?.[j]||{}
  return deIA({pokemon:n==='Sinistcha-Masterpiece'?'Sinistcha':n,objeto:piedras[team.items?.[j]]||team.items?.[j]||o.item,habilidad:o.ability,naturaleza:o.nature,puntos:o.points,movimientos:o.moves})
 })
 if(m.some(x=>!x))return null
 const faltas=m.map(x=>{
  const f=queFalta(x)
  if(!x.i)f.push('objeto')
  if(x.m.filter(Boolean).length<Math.min(4,P[x.s].m.length)&&!f.includes('movimientos'))f.push('movimientos')
  return f
 })
 const propuesta=propuestaEquipo({m,faltas})
 return {m,faltas,propuesta,listo:listoParaCopiar(propuesta)}
}
function fichaRanked(team,z,jugador){
 const datos=prepararRanked(team)
 if(!datos){z.textContent='Falta una especie en el catálogo.';return}
 const {m,faltas,propuesta,listo}=datos
 const parcial=faltas.some(f=>f.length)
 z.innerHTML=`<div class="rk-actions"><button class="go">Añadir a mis equipos</button>
 <small>${parcial?'El equipo incluye sugerencias para los datos que faltan. Los movimientos confirmados se indican en cada ficha.':'Datos publicados por el jugador.'}</small></div>
 <div class="rk-sets">${propuesta.map((x,j)=>{
  const vistos=m[j].m.filter(Boolean).map(k=>mov(k))
  const nota=faltas[j].includes('movimientos')?`<small>Movimientos confirmados · ${esc(vistos.join(', ')||'Ninguno')}</small>`:''
  return setL(x,[],nota+cifrasEquipo(x),faltas[j])
 }).join('')}</div>`
 z.querySelector('button').onclick=()=>{
  nuevoEq((parcial?'Propuesta · ':'')+'Ranked · '+jugador,propuesta,listo?null:'ranked');
  toast('Añadido a Mis equipos')
 }
}
function cifrasEquipo(x,base=false){
 const m=forma(x);
 return `<div class="cifras-eq"><small>${base?'Estadísticas base':'Estadísticas al nivel 50'}</small>${KE.map((k,j)=>`<span><small>${k}</small><b>${base?m.b[j]:stat(m,x,j)}${base?'':marcaNaturaleza(x,j)}</b></span>`).join('')}</div>`
}
function verEq(id,az){if(referenciaAuto(id)&&!detalleCo.has(id)){abreAuto(id,az);return}const e=EQ.find(x=>x.id===id)||detalleCo.get(id),d=$('#dlg');if(!e&&!equiposListos&&!falloEquipos){const h=location.hash,tab=U.tab;toast('Cargando equipos…');conEquipos(()=>{if(location.hash===h&&U.tab===tab)verEq(id,az)});return}if(!e){toast(equiposListos?'Ese equipo ya no está en la lista.':'No se han podido cargar todos los equipos');if(/^#eq-/.test(location.hash))try{history.replaceState(null,'',rutaURL()+'#copiar')}catch{}return}const n=a=>(a||[]).map(s=>e.m.find(x=>x.s===busca(s))).filter(Boolean).map(x=>`<div class="mini" data-nt>${fx(x,46)}${esc(nomx(x))}</div>`).join(''),L=e.m;
 if(e.arch){
  $('#dl').innerHTML=`<button id="z-c">Cerrar</button><h2>Archivo · Equipo antiguo o sin verificar</h2><h3>${esc(e.nombre)}</h3><p>${esc(e.regulacion||PEND)} · ${esc(e.fecha||PEND)}</p>${e.automatica?enlaceAuto(e):''}<pre style="white-space:pre-wrap">${esc(e.equipo)}</pre>`;
  $('#z-c').onclick=()=>d.close();if(!d.open)d.showModal();entraFicha(id);return
 }
 const borrador=e.faltas.some(f=>f.length),propuesta=propuestaEquipo(e),listo=listoParaCopiar(propuesta);
 let sugerir=borrador;
 const usaPropuesta=(sugerir,i)=>{const y=propuesta[i];return sugerir&&e.faltas[i].length&&!y.sc&&y.m.some(Boolean)&&y.p.some(Boolean)&&y.i};
 // El set que se está viendo de cada uno: el publicado o el completado con sugerencias.
 const setVisto=i=>usaPropuesta(sugerir,i)?propuesta[i]:L[i];
 const aCaja=i=>`<button class="aCajaEq" data-acaja="${i}">Enviar a Mi caja</button>`;
 const fichas=sugerir=>L.map((x,i)=>{
  const f=e.faltas[i],y=propuesta[i];
  return `<div class="conCajaEq">${usaPropuesta(sugerir,i)?setL(y,[],cifrasEquipo(y),f):setL(x,f,cifrasEquipo(x,f.some(k=>k==='naturaleza'||k==='puntos')))}${aCaja(i)}</div>`
 }).join('');
 $('#dl').innerHTML=`<div class="hd"><div class="row"><h2 class="x chi" data-nt>${esc(txe(e,'nombre'))}</h2><button id="z-c">Cerrar</button></div></div>
 <button class="go" id="z-t">Copiar equipo completo</button>
 <small id="nota-copia"></small>
 <button id="ver-sets">Ver movimientos, objetos y estadísticas</button>
 <button id="z-g">Guardar en mis equipos</button>

 <div class="box idg">${e.codigo?`<small>ID del equipo</small><strong data-nt>${esc(e.codigo)}</strong><button class="go" id="z-i">Copiar ID</button><small>Copiarlo en el juego cuesta puntos, y los ID caducan.</small>`:'<small>ID del equipo</small><strong class="pen">Pendiente</strong><p class="mut">Este equipo aún no tiene ID. Puedes guardarlo aquí y montarlo a mano en el juego.</p>'}</div>
 <div class="tocaEq" role="group" aria-label="Pokémon del equipo">${L.map((x,i)=>`<button data-tocaeq="${i}" aria-pressed="false" data-nt>${fx(x,60)}<small>${esc(nomx(x).replace(/^Mega\s+/,''))}</small></button>`).join('')}</div>
 <div id="tocadoEq"><small>Toca un Pokémon para enviarlo a Mi caja.</small></div>${ficha3(e)}
 <div class="acc3"><button id="z-pdf">Hoja de torneo PDF</button><button id="z-s">Compartir</button>${az?'<button id="z-o">Otro al azar</button>':''}</div>
 <div class="box"><h3>Cómo se juega</h3>${comoE(e).map(x=>`<p data-nt>${esc(tr(x))}</p>`).join('')||'<p>Explicación pendiente.</p>'}${e.dificultad?`<p><b>${DIF_X[e.dificultad]}</b></p>`:''}<span class="row ets">${[...e.est.map(k=>EST_T[k]||esc(k)),TIP_T[e.tipo],...(e.dificultad?[`Dificultad: ${DIF[e.dificultad].toLowerCase()}`]:[])].filter(Boolean).map(x=>`<span class="et">${x}</span>`).join('')}</span></div>
 ${n(e.salida)?`<div class="sal"><div><h3>Delante</h3><div class="row">${n(e.salida)}</div></div><div><h3>Detrás</h3><div class="row">${n(e.detras)}</div></div></div>`:''}
 ${borrador?'<h3>Configuración de los Pokémon</h3><div class="seg"><button id="sug-si" aria-pressed="true">Con sugerencias</button><button id="sug-no" aria-pressed="false">Original</button></div><div class="acc3"><button id="sug-copia"></button><button id="sug-guarda"></button></div>':''}
 <div class="grid" id="sets-equipo">${fichas(true)}</div>
 <div class="dat"><span><small>Autor</small><b data-nt>${esc(e.autor||tr('Pendiente'))}</b></span><span><small>País</small>${paisT(e.pais)}</span><span><small>Publicado</small><b data-nt>${e.fecha?fd(e.fecha):esc(tr('Pendiente'))}</b></span><span><small>Regulación</small><b data-nt>${esc(e.regulacion||PEND)}</b></span></div>`;
 const inicio=$('#z-t');
 practica().then(m=>inicio.isConnected&&m.recrear(inicio,L,contextoPractica(),true,borrador));
 $$('[data-tocaeq]',d).forEach(b=>b.onclick=()=>{
  const i=+b.dataset.tocaeq;
  $$('[data-tocaeq]',d).forEach(x=>x.setAttribute('aria-pressed',x===b));
  $('#tocadoEq').innerHTML=`<b data-nt>${esc(nomx(L[i]))}</b><div class="row">${aCaja(i)}<button data-verset="${i}">Ver su set</button><button data-acaja="todos">Enviar los ${L.length} a Mi caja</button></div>`
 });
 $('#sets-equipo').onclick=$('#tocadoEq').onclick=ev=>{
  const b=ev.target.closest('[data-acaja],[data-verset]');if(!b)return;
  if(b.dataset.verset)return $('#sets-equipo').children[b.dataset.verset].scrollIntoView({block:'center'});
  mandaACaja(b.dataset.acaja==='todos'?L.map((_,i)=>setVisto(i)):[setVisto(+b.dataset.acaja)])
 };
 $('#ver-sets').onclick=()=>($('#sug-si')?.parentElement||$('#sets-equipo')).scrollIntoView({block:'start'});
 if(borrador){
  const cambiar=activo=>{
   sugerir=activo;
   $('#sug-si').setAttribute('aria-pressed',activo);
   $('#sug-no').setAttribute('aria-pressed',!activo);
   acciones();
   $('#sets-equipo').innerHTML=fichas(activo)
  };
  $('#sug-si').onclick=()=>cambiar(true);
  $('#sug-no').onclick=()=>cambiar(false);
  $('#sug-guarda').onclick=()=>$('#z-g').click();
  $('#sug-copia').onclick=()=>$('#z-t').click()
 }
 function acciones(){
  const original=borrador&&!sugerir;
  const copia=original?'Copiar original incompleto':listo?'Copiar equipo completo':'Copiar datos disponibles';
  const guardar=original?'Guardar original como borrador':sugerir?'Guardar con sugerencias':'Guardar en mis equipos';
  $('#nota-copia').textContent=original?'La ficha de origen tiene datos ausentes o incompatibles.':sugerir?calidadFicha(e)+' · '+'Faltan datos. Sugerencias de '+V_([...new Set(e.faltas.flat())].map(k=>tr(k)).join(', '))+'.':'Set completo publicado';
  for(const b of $$('#z-t,#sug-copia',d))b.textContent=copia;
  for(const b of $$('#z-g,#sug-guarda',d))b.textContent=guardar
 }
 acciones();
 $('#z-t').onclick=()=>alPorta(sugerir?sdTxt({mons:propuesta}):e.equipo.trim(),0,sugerir?'Equipo copiado con sugerencias':'Copiado');
 $('#z-g').onclick=()=>{
  if(guardaCo(e,sugerir?propuesta:null)&&U.tab==='copiar')for(const b of $$('#co [data-guarda]'))if(b.dataset.guarda===e.id)b.outerHTML=botonGuarda(e)
 };
 $('#z-pdf').onclick=()=>hoja9(sugerir?propuesta:L,e.regulacion,false,sugerir?[]:e.faltas);
 $('#probar3').onclick=()=>comparar3(e);d.classList.add('an');$('#z-c').onclick=()=>d.close();if($('#z-i'))$('#z-i').onclick=()=>alPorta(e.codigo,0,'ID copiado');$('#z-s').onclick=()=>comparte(txe(e,'nombre'),BASE+'#eq-'+e.id);if($('#z-o'))$('#z-o').onclick=()=>{const L=filtra(),top=FC().top,A=(top?Catalogo.clasifica(L,top).flatMap(g=>g.lista):sinIdRepetido(L)).filter(x=>x.id!==id);if(A.length)verEq(A[Math.floor(Math.random()*A.length)].id,1);else toast('No hay otro equipo con estos filtros.')};if(!d.open)d.showModal();d.scrollTop=0;if(e.automatica)$('#sug-no')?.click();entraFicha(id)}
// El botón «atrás» del móvil cierra la ficha y deja la lista como estaba. Un enlace directo #eq- ya tiene su propia entrada
function entraFicha(id){
 if(!FUERA||/^#eq-/.test(location.hash))return;
 const s={...history.state,ficha:id};
 try{if(history.state?.ficha)history.replaceState(s,'');else{history.replaceState({...history.state,ec5:{...history.state?.ec5,y:scrollY}},'');history.pushState(s,'')}}catch{}
}
addEventListener('popstate',e=>{
 if(!arrancada)return;
 const id=e.state?.ficha,d=$('#dlg');
 // En el editor de Combates, «atrás» cierra primero la ventana abierta y después el editor.
 if(U.vuelta&&!e.state?.edcb){const l=$$('dialog[open]');if(!l.length)return cierraEd('',1);l.forEach(x=>x.close());return void history.pushState({...e.state,edcb:1},'')}
 if(id){if(d.open)return;if(/^to:/.test(id)){if(U.tab==='torneos')fichaTorneo(id.slice(3));return}if(/^vi:/.test(id)){if(U.tab==='torneos')verVideo(id.slice(3));return}if(/^no:/.test(id)){if(U.tab==='torneos')fichaNoticia(+id.slice(3));return}buscaEquipo(id,()=>{if(history.state?.ficha===id&&!d.open)verEq(id)})}
 else if(d.open&&!/^#eq-/.test(location.hash))$$('dialog[open]').forEach(x=>x.close())   // también la hoja de torneo, si está encima
});
// ---------- novedades ----------
const kJug=()=>({$,$$,U,D,P,NT,TY,BASE,esc,V_,loc,nom,nomx,fx,ficha,forma,tag,obj,hab,mov,imO,busca,kde,ir,toast,alPorta,comparte,preparaEq,guardaCo,calcula:x=>{U.a=supuesto(x);U.mv=null;U.f2=null;U.consulta=false;ir('dano')}});
function torneos(){const z=$('#to'),to=U.to||'portada',q=/^jugado/.test(to)?'proximos':to;document.body.dataset.nov=q;z.innerHTML=`<select id="seccionTo" aria-label="Sección de novedades">${[['portada','Lo nuevo'],['proximos','Torneos'],['jugados','Torneos jugados'],['noticias','Noticias'],['videos','Vídeos'],['top','Más usados'],['paises','Por países']].map(o=>`<option value="${o[0]}"${(to==="jugado"?"jugados":to)===o[0]?" selected":""}>${o[1]}</option>`).join('')}</select><div id="to2"></div>`;$('#seccionTo').onchange=e=>{ir(({jugados:'jugados',portada:'torneos',top:'usados',paises:'paises',proximos:'calendario',noticias:'noticias',videos:'videos'})[e.target.value])};({portada:portada9,proximos:calendario,noticias,videos,paises,top:usados,jugados:c=>JugadosVista.lista(c,kJug()),jugado:c=>JugadosVista.torneo(c,kJug())})[to]($('#to2'))}
// «Todo»: lo que hace falta saber de cada apartado, con su color y el paso a verlo entero
function portada9(c){
 const T=vivos(),ab=T.filter(e=>estado(e)==='abierta'),sig=ab.find(e=>LoNuevo.fase(e)==='antes')||ab[0],ofi=ab.find(e=>e.ti==='oficial'&&e!==sig),torneo=[sig,ofi].filter(Boolean);
 const G=gruposN(),imp=LoNuevo.importantes(G),nov=[...imp,...G.filter(g=>!imp.includes(g)&&!LoNuevo.terminada(g.n))].slice(0,3);
 const bloque=(z,t,ir,html)=>`<section class="z9 on" data-zona="${z}"><div class="row"><h3 class="x">${t}</h3><button data-f9="ir:${ir}">${z==='noticias'?'Ver todas':'Ver todos'}</button></div>${html}</section>`;
 c.innerHTML=`<h2 tabindex="-1">Lo nuevo · ${M.reg}</h2><div class="portada9">
 ${bloque('proximos','Torneos','calendario',torneo.length?`<small>${T.length===1?'1 torneo':`${T.length} torneos`} · ${ab.length} con inscripción abierta</small><div class="lis9">${torneo.map(e=>tarjeta9(e)).join('')}</div>`:'<p>Ahora no hay torneos con la inscripción abierta.</p>')}
 ${bloque('noticias','Noticias','noticias',nov.length?`${imp.length?'<small>Lo importante</small>':''}<div class="imp9">${notG(nov[0])}${nov.length>1?`<ul class="nl9">${nov.slice(1).map(notC).join('')}</ul>`:''}</div>`:'<p>Sin novedades por ahora.</p>')}
 ${bloque('videos','Vídeos','videos',`<div class="tri9 fila9 fv8">${VID.slice(0,3).map(v=>vidN(v)).join('')}</div>`)}</div>`;
 c.onclick=ev=>{
  const b=ev.target.closest('[data-f9]');
  if(!b){const t=ev.target.closest('.tor9'),n=ev.target.closest('[data-n]');if(t&&!ev.target.closest('a,button'))fichaTorneo(t.dataset.k);else if(n)fichaNoticia(+n.dataset.n);return}
  const [f,...r]=b.dataset.f9.split(':'),v=r.join(':');
  if(f==='ir')ir(v);else if(f==='ficha')fichaTorneo(v);else if(f==='not')fichaNoticia(+v);else if(f==='ver')verVideo(v);
  else if(f==='mio'){interesa9(evDe(v));repinta9(portada9,c)}else if(f==='luego'){guardaV(vidDe(v));repinta9(portada9,c)}
 };
 tictac9()
}
const ponPais=(c,id,fn)=>{const s=$('#'+id);if(s)s.onchange=e=>{U.pa=e.target.value;fn(c)}};
function usados(c){const mx=M.uso[0]?.[1]||1;c.innerHTML=`<div><h2>Los más usados</h2><p class="mut">Los Pokémon que más te vas a encontrar. Toca uno para ver cómo se juega.</p></div>
 <div style="display:grid;gap:6px">${M.uso.slice(0,U.all?99:10).map(u=>{const m=P[u[0]];return `<button class="bar us" data-us="${esc(m.of||m.n)}">${ficha(m,38,!!m.of)}<span data-nt>${esc(m.e)}</span><i style="--w:${u[1]/mx*100}%"></i><b data-nt>${Math.round(u[1])}%</b></button>`}).join('')}${M.uso.length>10?`<button class="lk" id="t-a" style="justify-self:start">${U.all?'Ver menos':'Ver todos'}</button>`:''}</div>
 <small data-nt>${/^https:\/\//.test(M.fu2)?'<a target="_blank" rel="noopener" href="'+esc(M.fu2)+'">'+esc(M.fu1)+'</a> · Showdown':esc(M.fu1)}</small>${VistaEC.linea(M.fechaUso,M.muestra)}
 <div id="t-ten"></div>${pleg('tpa','Parejas que más se repiten',`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:8px">${parejas().map(([k,n])=>{const [a,b]=k.split('|').map(x=>P[x]);return `<div class="row box" style="display:flex;flex-wrap:nowrap;padding:8px 10px">${ficha(a,32,!!a.of)}${ficha(b,32,!!b.of)}<small class="x" data-nt>${esc(a.e)} + ${esc(b.e)}</small><b>${n}</b></div>`}).join('')}</div>`)}${pleg('tno','Novedades del juego',`<div class="box"><ul class="ul" data-nt>${(txe(NV,'juego')||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`)}<button id="t-eq">Ver equipos de la comunidad</button>`;
 $$('[data-us]',c).forEach(b=>b.onclick=()=>{U.px=b.dataset.us;U.pq='';ir('pokedex')});if($('#t-a'))$('#t-a').onclick=()=>{U.all=!U.all;usados(c)};$('#t-eq').onclick=()=>ir('copiar');const pon=()=>{const z=$('#t-ten',c);if(!z)return;const {suben,bajan,n,antes}=tendencias(M.equipos);if(!suben.length&&!bajan.length)return void(z.innerHTML='');
  const lista=(L,h)=>L.length?`<div><h4>${h}</h4>${L.map(o=>`<button class="bar us" data-us="${esc(o.s)}">${ficha(P[o.s],34)}<span data-nt>${esc(P[o.s].e)}</span><small data-nt>${Math.round(o.a)} → ${Math.round(o.b)} %</small><b class="${o.d>0?'si':'err'}" data-nt>${o.d>0?'+':'−'}${Math.abs(o.d).toLocaleString(loc(),{maximumFractionDigits:1})}</b></button>`).join('')}</div>`:'';
  z.innerHTML=`<div class="box"><h3>Suben y bajan</h3><div class="tend">${lista(suben,'Suben')}${lista(bajan,'Bajan')}</div><small>Últimos 7 días contra los 7 anteriores, en puntos de uso. Contados ${V_(n.toLocaleString(loc()))} y ${V_(antes.toLocaleString(loc()))} equipos publicados.</small></div>`;
  $$('[data-us]',z).forEach(b=>b.onclick=()=>{U.px=b.dataset.us;U.pq='';ir('pokedex')})};conEquipos(()=>{if(c.isConnected)pon()});panelFuentes(c,false)}
// Uso de cada especie en los equipos con fecha de los últimos 7 días contra los 7 de antes. Con pocos equipos no se dice nada
function tendencias(E,min=60){
 const L=E.filter(e=>!e.repe&&/^\d{4}-\d\d-\d\d$/.test(e.fecha||'')&&e.m?.length===6),dia=f=>Date.parse(f)/864e5,fin=Math.max(...L.map(e=>dia(e.fecha))),Q=[new Map,new Map],N=[0,0];
 for(const e of L){const k=Math.floor((fin-dia(e.fecha))/7);if(k>1)continue;N[k]++;for(const s of new Set(e.m.map(x=>x.s)))Q[k].set(s,(Q[k].get(s)||0)+1)}
 if(N[0]<min||N[1]<min)return {suben:[],bajan:[],n:N[0],antes:N[1]};
 const T=[...new Set([...Q[0].keys(),...Q[1].keys()])].map(s=>{const b=100*(Q[0].get(s)||0)/N[0],a=100*(Q[1].get(s)||0)/N[1];return {s,a,b,d:b-a}}).filter(o=>Math.abs(o.d)>=1).sort((x,y)=>y.d-x.d);
 return {suben:T.filter(o=>o.d>0).slice(0,5),bajan:T.filter(o=>o.d<0).reverse().slice(0,5),n:N[0],antes:N[1]}
}
// Torneos por país: datos/torneos-pais.js (solo regulación vigente, con fuente).
const TP=window.TORNEOS_PAIS||{},TPL=(Array.isArray(TP.lista)?TP.lista:[]).map(e=>e&&({...e,nombre:VistaEC.texto(LoNuevo.texto(e.nombre))})).filter(e=>e&&e.nombre&&/^\d{4}-\d\d-\d\d/.test(e.fecha||'')&&/^https:\/\//.test(e.enlace||''));
const TP_T={oficial:'Oficial',victoryroad:'Comunidad',comunidad:'Comunidad'};
const tpFecha=e=>{const a=fd(e.fecha.slice(0,10)),b=e.fin&&e.fin.slice(0,10)!==e.fecha.slice(0,10)?fd(e.fin.slice(0,10)):'';return b?`${a} – ${b}`:a};
const tpHoy=()=>new Date().toISOString().slice(0,10),tpHecho=e=>!!e.ganador||(e.fin||e.fecha).slice(0,10)<tpHoy(),tpYa=e=>!tpHecho(e)&&e.fecha.slice(0,10)<=tpHoy();
const tpEq=L=>(L||[]).length?`<span class="tp-eq" role="img" aria-label="${esc(L.join(', '))}">${L.map(x=>{const s=busca(x);return s&&P[s]?`<span title="${esc(x)}">${ficha(P[s],30)}</span>`:`<span class="et" data-nt>${esc(x)}</span>`}).join('')}</span>`:'';
const tpLi=e=>{const h=tpHecho(e);return `<li class="tp-i${e.tipo==='victoryroad'?' vr':''}"><span class="tp-f" data-nt>${tpFecha(e)}</span><div>${h?`<b data-nt>${esc(e.nombre)}</b>`:`<a href="${esc(e.enlace)}" target="_blank" rel="noopener" data-nt>${esc(e.nombre)}</a>`} <span class="et tp-${esc(TP_T[e.tipo]?e.tipo:'comunidad')}">${TP_T[e.tipo]||'Comunidad'}</span>${e.lugar?` <small data-nt>${tpOtro(e)?Catalogo.bandera(e.pais)+esc(e.pais)+' · ':''}${esc(e.lugar===e.pais?'':e.lugar)}</small>`:''}
<p class="tp-r">${h?(e.ganador?`<span>Ganó</span> <b data-nt>${esc(e.ganador)}</b>${e.jugadores?` <small data-nt>(${esc(e.jugadores)} jugadores)</small>`:''}${e.equipo?.length?(e.parcial?' <small>· Solo se conoce parte del equipo</small>':''):' <small>· Equipo pendiente</small>'}`:'<small>Ganador pendiente</small>'):`<small class="si">${tpYa(e)?'Se está jugando':'Próximo'}</small>${e.estado?` <small data-nt>· ${esc(e.estado)}</small>`:''}`}</p>${h?tpEq(e.equipo):''}</div></li>`};
const tpOtro=e=>e.pais!=='Online'&&!PAISES.some(p=>dePais(e.pais,p));
const tpDe=p=>TPL.filter(e=>p==='Online'?e.pais==='Online':p==='Otros'?tpOtro(e):dePais(e.pais,p)).sort((a,b)=>tpHecho(a)-tpHecho(b)||(tpHecho(a)?b.fecha.localeCompare(a.fecha):a.fecha.localeCompare(b.fecha)));
const tpId=p=>'tp-'+nk(p).replace(/[^a-z0-9]/g,'');
function paises(c){const A=[...(NV.paises||[])],cu=p=>[['equipos',EQ.filter(e=>!e.arch&&dePais(e.pais,p)).length],['torneos',vivos().filter(e=>dePais(e.pais,p)).length],['noticias',NOT.filter(e=>dePais(e.pais,p)).length],['vídeos',VID.filter(e=>dePais(e.pais,p)).length]].filter(x=>x[1]);
 const pie1=p=>{const L=cu(p);return L.length?`<span class="row ets">${L.map(([k,n])=>`<button data-pi="${esc(p)}|${k}">${n===1?`1 ${k.replace(/(e)?s$/,k==='noticias'?'':k==='torneos'||k==='equipos'||k==='vídeos'?'':'$1')}`:`${n} ${k}`}</button>`).join('')}</span>`:''};
 U.tpx=U.tpx||{};const zonas=[...(U.pa?[]:['Online']),...PAISES.filter(p=>!U.pa||p===U.pa||U.pa==='Latinoamérica'&&p==='Latinoamérica'),...(U.pa&&!PAISES.includes(U.pa)?[U.pa]:[]),...(!U.pa&&TPL.some(tpOtro)?['Otros']:[])];
 const caja=p=>{const L=tpDe(p),r=A.find(x=>x.pais===p&&x.resumen),ab=U.tpx[p],ver=ab?L:L.slice(0,5),on=p==='Online',ot=p==='Otros',j=L.filter(tpHecho).length;return `<article class="box tp${on?' tp-on':''}" id="${tpId(p)}"><div class="row tp-h"><h3>${on?'🌐 ':ot?'🗺️ ':Catalogo.bandera(p)}${esc(on?'Torneos online':ot?'Otros países':p)}</h3>${L.length?`<small>${j} ${j===1?'jugado':'jugados'} · ${L.length-j} ${L.length-j===1?'próximo':'próximos'}</small>`:''}</div>${on?'<p class="mut tp-n">Se juegan desde casa, desde cualquier país.</p>':''}
${L.length?`<ul class="tp-l">${ver.map(tpLi).join('')}</ul>${L.length>5?`<button class="lk tp-m" data-tpx="${esc(p)}">${ab?'Ver menos':`Ver los ${L.length} torneos`}</button>`:''}`:`<p class="tp-v"><span class="pa pe">Pendiente</span> <small>Aún no hay torneos comprobados de la regulación ${esc(TP.regulacion||'actual')}.</small></p>`}
${r?`<details class="tp-d"><summary>Qué se juega aquí</summary>${(r.pokemon||[]).length?`<span class="row">${r.pokemon.map(busca).filter(Boolean).map(s=>`<span class="mini" data-nt>${ficha(P[s],42)}${esc(nom(s))}</span>`).join('')}</span>`:''}<p data-nt>${esc(txe(r,'resumen'))}</p>${VistaEC.linea(r.fecha)}</details>`:''}${on||ot?'':pie1(p)}</article>`};
 c.innerHTML=`<div><h2>Lo que se juega en cada país</h2><p class="mut">Torneos de Pokémon Champions en dobles (VGC) de la regulación ${esc(TP.regulacion||NV.regulacion||'')}: cuándo, dónde, quién ganó y con qué equipo. Toca un país para ir directo.</p></div>
${U.pa?'':`<div class="tp-ix" role="navigation" aria-label="Ir a un país">${['Online',...PAISES,...(TPL.some(tpOtro)?['Otros']:[])].map(p=>{const n=tpDe(p).length;return `<button data-tpi="${tpId(p)}">${p==='Online'?'🌐 Online':p==='Otros'?'🗺️ Otros':Catalogo.bandera(p)+esc(p)}${n?` <small>${n}</small>`:''}</button>`}).join('')}</div>`}${selPais(A.map(p=>({pais:p.pais})),'p-pa')}
<div class="tp-g">${zonas.map(caja).join('')}</div>
${VistaEC.linea(TP.revisado,TPL.length,'torneos')}`;
 ponPais(c,'p-pa',paises);$$('[data-pi]',c).forEach(b=>b.onclick=()=>{const [p,k]=b.dataset.pi.split('|');U.pa=p;ir({equipos:'copiar',torneos:'calendario',noticias:'noticias','vídeos':'videos'}[k])});
 $$('[data-tpx]',c).forEach(b=>b.onclick=()=>{const p=b.dataset.tpx;U.tpx[p]=!U.tpx[p];paises(c);$('#'+tpId(p))?.scrollIntoView({block:'start'})});$$('[data-tpi]',c).forEach(b=>b.onclick=()=>$('#'+b.dataset.tpi)?.scrollIntoView({behavior:'smooth',block:'start'}))}
const hora=t=>new Date(t).toLocaleString(loc(),{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),dia=t=>new Date(t).toLocaleDateString(loc(),{day:'numeric',month:'short'});
const CA_T={oficial:'Oficial online',online:'Online',presencial:'Presencial'},EST_I={cerrada:'Inscripción cerrada',empezado:'Ya ha empezado',abierta:'Inscripción abierta',pronto:'Inscripción aún cerrada',agotado:'Agotado',clasif:'Solo clasificados'};
const vivos=()=>CAL.ev.filter(e=>LoNuevo.vivo(e)).sort((a,b)=>LoNuevo.inicio(a)-LoNuevo.inicio(b)),estado=e=>LoNuevo.inscripcion(e);
// ---------- piezas de «Lo nuevo» ----------
// Repinta un apartado sin que el teclado pierda el botón en el que estaba
function repinta9(fn,c){const a=document.activeElement,f=a?.id&&c.contains(a)?'#'+CSS.escape(a.id):a?.dataset?.f9?`[data-f9="${CSS.escape(a.dataset.f9)}"]`:'',y=scrollY;fn(c);if(f)($(f,c)||$('h2',c))?.focus({preventScroll:true});scrollTo({top:y,behavior:'instant'})}
// El país elegido vale para varios apartados. Analizar combate usa la misma casilla para otra cosa: solo cuenta si es un país de la lista
let paisesAgenda=[];
const pais9=L=>U.pa&&(PAISES.includes(U.pa)||(L===CAL.ev&&paisesAgenda.some(e=>e.pais===U.pa))||L.some(x=>x.pais===U.pa))?U.pa:'';
const chip9=(f,t,on,mas='')=>`<button data-f9="${esc(f)}" aria-pressed="${!!on}"${mas}>${t}</button>`;
const enlace9=(u,t,cl='')=>`<a class="bt ${cl}" href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="sal9" aria-hidden="true">↗</span><span class="sr9"> (se abre en otra web)</span></a>`;
// Una ventana con el color de su apartado. El botón «atrás» del móvil la cierra, como la ficha de un equipo
function abre9(zona,id,html,clic){
 const d=$('#dlg');$('#dl').innerHTML=`<div class="v9" id="v9">${html}</div>`;d.dataset.zona=zona;d.classList.add('an');
 $('#v9').onclick=e=>{const b=e.target.closest('[data-f9]');if(!b)return;if(b.dataset.f9==='cierra')d.close();else clic?.(b.dataset.f9,b)};
 if(!d.open)d.showModal();d.scrollTop=0;entraFicha(id)
}
const cabeza9=(t,nt=1)=>`<div class="hd"><div class="row"><h3 class="x"${nt?' data-nt':''}>${t}</h3><button data-f9="cierra">Cerrar</button></div></div>`;
// ---------- torneos ----------
const evDe=k=>CAL.ev.find(e=>LoNuevo.clave(e)===k)||mios9().find(e=>LoNuevo.clave(e)===k);
const nomE=e=>LoNuevo.nombre(nomT(e.n));
// Los guardados llevan una copia, que solo se usa si el torneo ya no está en la lista. Se ven hasta tres días después de acabar
const mios9=()=>[].concat(ls.g('torneosMios',[])).filter(e=>e?.n&&/^https:\/\//.test(e.url||'')&&!isNaN(Date.parse(e.t))).map(e=>CAL.ev.find(x=>LoNuevo.clave(x)===LoNuevo.clave(e))||e).filter(e=>(LoNuevo.fin(e)??LoNuevo.inicio(e))>Date.now()-3*864e5);
function interesa9(e){
 const k=LoNuevo.clave(e),L=mios9(),ya=L.some(x=>LoNuevo.clave(x)===k);
 ls.s('torneosMios',ya?L.filter(x=>LoNuevo.clave(x)!==k):[...L,e]);
 toast(ya?'Quitado de Mis torneos':'Guardado en Mis torneos. La inscripción se hace en la web del torneo.');return !ya
}
const donde9=e=>e.ti==='oficial'?'En el propio juego · desde cualquier país':e.ti==='online'?(e.pais&&e.pais!=='Internacional'?`Online · ${esc(tr(e.pais))}`:'Online · desde cualquier país'):`<span data-nt>${e.pais&&e.pais!=='Internacional'?Catalogo.bandera(e.pais):''}${esc(e.lu||tr(e.pais)||'')}</span>`;
const corta9=t=>new Date(t).toLocaleDateString(loc(),{day:'numeric',month:'short'});
const reloj9=t=>new Date(t).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'});
const cuando9=e=>{const a=LoNuevo.inicio(e),f=LoNuevo.fin(e),L={weekday:'long',day:'numeric',month:'long'},x=t=>new Date(t).toLocaleDateString(loc(),L);
 if(LoNuevo.soloDia(e))return x(a)+(f-a>90e6?' – '+x(f-1):'');
 const h=t=>new Date(t).toLocaleString(loc(),{...L,hour:'2-digit',minute:'2-digit'});return h(a)+(f?' – '+h(f):'')};
const pill9=e=>{const s=estado(e);return `<span class="est9" data-e="${s||'nada'}">${s==='pronto'&&e.ins?'Se abre pronto':EST_I[s]||'Consulta la inscripción'}</span>`};
// Un solo botón principal por tarjeta
const boton9=e=>{const s=estado(e);return s==='abierta'?enlace9(e.url,'Apuntarme','v'):s==='pronto'&&e.ins?`<button class="pr9" data-f9="ficha:${esc(LoNuevo.clave(e))}">Se abre el ${V_(corta9(e.ins))}</button>`:enlace9(e.url,'Ver torneo','pr9')};
const estrella9=e=>{const k=LoNuevo.clave(e),on=mios9().some(x=>LoNuevo.clave(x)===k);return `<button class="est8" data-f9="mio:${esc(k)}" aria-pressed="${on}" aria-label="Me interesa" title="Me interesa">${on?'★':'☆'}</button>`};
function cuota9(e){
 if(e.precio==null||e.precio==='')return '';
 const i=IDI.findIndex(a=>a[0]===LG),valor=String(e.precio)==='0'?['Gratis','Free','無料','Grátis','Gratis','Gratuit','Kostenlos','무료','免費'][i]:esc(e.precio);
 return '<span data-nt>'+(['Entrada','Entry','参加費','Inscrição','Iscrizione','Inscription','Startgeld','참가비','報名費'][i]||'🎟')+' · '+valor+'</span>'
}
function tarjeta9(e,top){
 const a=new Date(LoNuevo.inicio(e)),k=esc(LoNuevo.clave(e));
 return `<article class="box tor9" data-k="${k}"><div class="fec9" data-nt><small>${a.toLocaleDateString(loc(),{weekday:'short'}).replace('.','')}</small><b>${a.getDate()}</b><small>${a.toLocaleDateString(loc(),{month:'short'}).replace('.','')}</small>${LoNuevo.soloDia(e)?'':`<strong>${reloj9(a)}</strong>`}</div>
 <div class="cue9"><h4><button data-f9="ficha:${k}" data-nt>${esc(nomE(e))}</button></h4>${e.o&&!VistaEC.mencion(e.o)&&e.ti!=='oficial'?`<small class="org9" data-nt>${esc(e.o)}</small>`:''}
 <p class="dat9">${cuota9(e)}<span>${donde9(e)}</span>${LoNuevo.simulador(e)?'<span class="sim9">Se juega en un simulador</span>':''}${e.j?`<span>${e.j===1?'1 apuntado':`${e.j} apuntados`}</span>`:''}${e.p?`<span class="pre9">Premio: <b data-nt>${esc(e.p)}</b></span>`:''}${top?'<span class="top9">El que más apuntados tiene esta semana</span>':''}</p></div>
 ${estrella9(e)}<div class="pie9"><div>${pill9(e)}<small data-cuenta="${k}">${LoNuevo.cuenta(e)}</small></div>${boton9(e)}</div></article>`
}
// Pasos comprobados el 23 de diciembre de 2026 en docs.limitlesstcg.com, rk9.gg y pokemon.com. Si cambia uno, cámbialo aquí
const PASOS9={
 limitless:[VistaEC.t('entrar'),'Pulsa «Register now» y rellena lo que pida el organizador.','Si pide tu equipo, envíalo antes de empezar. Sin él, te quita del torneo al arrancar.','Si hay «check-in», confirma en la web que vas a jugar antes de que empiece.'],
 juego:['Abre Pokémon Champions y entra en Combates → Torneos en línea.','Elige este torneo y lee las reglas.','Elige tu equipo y confirma la inscripción.','Cuando empiece, vuelve al torneo para buscar combate.'],
 rk9:[VistaEC.t('entrar'),'Completa tu perfil. Te pide tu Player ID de Play! Pokémon.','Haz la inscripción del torneo cuando esté abierta.','Si pide tu equipo, envíalo antes de empezar. Sin él, te quita del torneo al arrancar.'],
 otra:['Abre la web del torneo y mira el horario, las plazas y los requisitos.','Sigue la inscripción que indique el organizador.','Comprueba allí cómo confirmar que vas a jugar.']};

function fichaTorneo(k){
 const e=evDe(k);if(!e)return;
 const s=estado(e),q=LoNuevo.sitio(e),av=LoNuevo.aviso(e),fila=(t,v)=>v?`<div><dt>${t}</dt><dd>${v}</dd></div>`:'',vivo=LoNuevo.vivo(e);
 abre9('proximos','to:'+k,`${cabeza9(esc(nomE(e)))}
 <div class="row">${pill9(e)}<small data-cuenta="${esc(k)}">${LoNuevo.cuenta(e)}</small></div>
 <div class="acc9">${s==='abierta'?enlace9(e.url,'Apuntarme','v'):enlace9(e.url,'Ver torneo','pr9')}${av?'<button data-f9="avisa">Avisarme</button>':''}<button data-f9="mio">${mios9().some(x=>LoNuevo.clave(x)===k)?'★ Quitar de Mis torneos':'☆ Me interesa'}</button><button data-f9="manda">Compartir</button><button data-f9="prepara">Preparar mi equipo</button></div>
 ${cuota9(e)}<dl class="dl9">${fila('Cuándo',`<span data-nt>${cuando9(e)}</span>`)}${LoNuevo.soloDia(e)?'':fila('Zona horaria',`<span data-nt>${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</span>`)}${fila('Dónde',donde9(e))}${LoNuevo.simulador(e)?fila('Se juega en','Un simulador, no en Pokémon Champions'):''}${fila('Organiza',e.o&&!VistaEC.mencion(e.o)&&e.ti!=='oficial'?`<span data-nt>${esc(e.o)}</span>`:'')}${fila('Premio',e.p?`<span data-nt>${esc(e.p)}</span>${/\bCP\b|Championship Points/.test(e.p)?'<small>Los CP son puntos que cuentan para clasificarse al Mundial.</small>':''}`:'')}${fila('Apuntados',e.j?`<span data-nt>${e.j}</span>`:'')}${fila('Idioma',e.idi==='es'?'Español':'')}${e.ins&&s==='pronto'?fila('Se abre la inscripción',`<span data-nt>${hora(e.ins)}</span>`):''}${e.cierre?fila('Fin de inscripción',`<span data-nt>${hora(e.cierre)}</span>`):vivo&&s==='abierta'?fila('Fin de inscripción','No lo sabemos. Míralo en la web del torneo.'):''}</dl>
 ${vivo&&LoNuevo.admite(e)?`<section class="box on pas9"><h3>Cómo apuntarte</h3><ol>${PASOS9[q].map(p=>`<li>${p}</li>`).join('')}</ol></section>`:''}
 ${av?`<small>El aviso es para el <span data-nt>${hora(av)}</span>. Se guarda en tu calendario.</small>`:''}<small>Los datos pueden cambiar. Manda lo que diga la web del torneo.</small>`,(f,b)=>{
  if(f==='avisa')guardarAviso3(e);
  else if(f==='mio'){b.textContent=interesa9(e)?'★ Quitar de Mis torneos':'☆ Me interesa';if(U.tab==='torneos')refresca9()}
  else if(f==='manda')comparte(nomE(e),e.url);
  else if(f==='prepara'){$('#dlg').close();ir('equipo')}
 });tictac9()
}
function guardarAviso3(e){
 const cita=LoNuevo.aviso(e);if(!cita)return toast('Revisa el plazo en la web del torneo.');
 const utc=t=>new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,'');
 const limpio=s=>s.replace(/[\r\n]/g,' ').replace(/[\\,;]/g,'\\$&'),que=limpio(tr('Revisar inscripción')+': '+nomE(e));
 const contenido=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Entrenador Champions//ES','BEGIN:VEVENT',
 'UID:'+encodeURIComponent(LoNuevo.clave(e)).slice(-60)+'@entrenador-champions','DTSTAMP:'+utc(Date.now()),'DTSTART:'+utc(cita),'DTEND:'+utc(cita+900000),
 'SUMMARY:'+que,'DESCRIPTION:'+limpio(cuando9(e))+'\\n'+limpio(e.url),'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:'+que,'END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([contenido],{type:'text/calendar;charset=utf-8'}));a.download='aviso-torneo.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 toast('Abre el archivo en tu calendario para activar el aviso.')
}
function ranking3(){
 const pais=U.paisRanking||'España';
 const opciones=[...new Set([...PAISES,...CAL.ev.flatMap(e=>Object.keys(e.nacional||{})),...M.equipos.map(e=>e.pais).filter(Boolean)])];
 const resultados=CAL.ev.filter(e=>e.nacional?.[pais]);
 const podios=M.equipos.filter(e=>e.pais===pais&&e.puesto&&e.evento).sort((a,b)=>a.puesto-b.puesto);
 return pleg('rank3','Participación y ranking nacional',`<div id="rank3">
 <label>Mi país<select id="nacion3">${opciones.map(n=>`<option value="${esc(n)}" ${n===pais?'selected':''}>${Catalogo.bandera(n)}${esc(tr(n))}</option>`).join('')}</select></label>
 ${resultados.map(e=>{const r=e.nacional[pais];return `<h3 data-nt>${esc(nomE(e))}</h3><p>Jugaron · ${esc(r.jugaron??'Pendiente')}</p>${r.ranking?.length?r.ranking.map(x=>`<p data-nt>${esc(x.puesto)}. ${esc(x.jugador)}</p>`).join(''):'Ranking pendiente'}${VistaEC.linea(e.t.slice(0,10),+r.jugaron,'jugadores')}`}).join('')||'<p>Participantes y ranking pendientes. Los inscritos totales no indican cuántos jugaron por país.</p>'}
 ${podios.length?'<h3>Resultados de equipos publicados</h3>'+podios.slice(0,5).map(e=>`<p data-nt>${esc(e.autor)} · ${e.puesto}.º · ${esc(e.evento)}</p>`).join(''):''}</div>`)
}
let reloj3;
// Pone al día las cuentas atrás de lo que se ve. Si un torneo empieza, acaba o se abre, vuelve a pintar la lista
function tictac9(){
 clearInterval(reloj3);
 const firma=()=>vivos().map(e=>LoNuevo.clave(e)+estado(e)+LoNuevo.grupo(e)).join(),antes=firma();
 let n=0;
 reloj3=setInterval(()=>{
  if(U.tab!=='torneos')return clearInterval(reloj3);
  if(document.hidden)return;
  const ahora=Date.now(),todo=++n%20===0;
  for(const z of $$('[data-cuenta]')){const e=evDe(z.dataset.cuenta);if(e&&(todo||LoNuevo.urgente(e,ahora))){const t=LoNuevo.cuenta(e,ahora);if(z._c!==t){z._c=t;z.textContent=t}}}
  if((todo||vivos().some(e=>LoNuevo.urgente(e,ahora)))&&firma()!==antes){clearInterval(reloj3);refresca9();tictac9()}
 },1000)
}
const refresca9=()=>{const c=$('#to2');if(!c||U.tab!=='torneos')return;if((U.to||'portada')==='portada')repinta9(portada9,c);else if(U.to==='proximos')$('#lista9')?repinta9(lista9,c):repinta9(calendario,c)};
const fechaLocal3=t=>{const d=new Date(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const TIPO9={casa:e=>e.ti!=='presencial',persona:e=>e.ti==='presencial',juego:e=>e.ti==='oficial'};
const RAP9={gratis:e=>e.ti!=='presencial'&&String(e.precio)==='0',pago:e=>e.ti!=='presencial'&&parseFloat(e.precio)>0,hoy:e=>LoNuevo.grupo(e)==='hoy'||LoNuevo.grupo(e)==='jugando',semana:e=>LoNuevo.grupo(e)!=='luego'&&(LoNuevo.fase(e)==='jugando'||LoNuevo.dias(LoNuevo.inicio(e))<=(7-new Date().getDay())%7),abierta:e=>estado(e)==='abierta',premio:e=>!!e.p};
const filtros9=()=>U.f9??={tipo:'',rapidos:[],eu:0,es:0,dia:'',mas:{}};
function filtraTor(T){const F=filtros9(),pa=pais9(CAL.ev);return T.filter(e=>(!F.tipo||TIPO9[F.tipo](e))&&F.rapidos.every(r=>RAP9[r](e))&&(!F.eu||e.eu)&&(!F.es||e.idi==='es')&&(!F.dia||fechaLocal3(LoNuevo.inicio(e))===F.dia)&&dePais(e.pais,pa))}
const GRUPOS9=[['hoy','Hoy'],['jugando','En juego'],['manana','Mañana'],['semana','Esta semana'],['luego','Más adelante']];
function ediciones9(lista,limite,grande){
 const grupos=new Map()
 for(const e of lista){
  const titulo=nomE(e).replace(/\s*#\s*\d+\s*$/u,'').trim()
  const clave=JSON.stringify([titulo,e.o,e.ti,e.pais,e.ciudad])
  if(!grupos.has(clave))grupos.set(clave,[])
  grupos.get(clave).push(e)
 }
 return [...grupos.values()].slice(0,limite).map(([e,...otras])=>tarjeta9(e,e===grande)+(otras.length?
  '<details class="otrasFechas"><summary data-nt>'+Orden.t('ediciones')+' (+'+otras.length+')</summary>'+otras.map(o=>tarjeta9(o,o===grande)).join('')+'</details>':'')).join('')
}
const torneosUnicos=L=>[...new Map(L.map(e=>[JSON.stringify([LoNuevo.clave(e),e.t]),e])).values()]
function lista9(){
 const z=$('#lista9'),F=filtros9(),T=vivos(),L=filtraTor(torneosUnicos(T)),pa=pais9(CAL.ev),mios=mios9(),hay=!!(F.tipo||F.rapidos.length||F.eu||F.es||F.dia||pa);
 const abiertas=L.filter(e=>LoNuevo.admite(e)||LoNuevo.fase(e)==='jugando'),resto=L.filter(e=>!abiertas.includes(e));
 const grande=T.filter(e=>e.j>9&&estado(e)==='abierta'&&RAP9.semana(e)).sort((a,b)=>b.j-a.j)[0];
 const grupo=(id,t,G,nota='')=>{if(!G.length)return '';const n=F.mas[id]?Infinity:6;return `<section class="gr9 on" aria-labelledby="g9-${id}"><h3 id="g9-${id}">${t} <small>${G.length}</small></h3>${nota}<div class="lis9">${ediciones9(G,n,grande)}</div>${G.length>n?`<button class="mas" data-f9="mas:${id}">Ver los ${G.length} torneos</button>`:''}</section>`};
 const conIdioma=T.filter(e=>e.idi).length;
 z.innerHTML=`<div class="cuen9"><p role="status">${L.length===1?'<b>1 torneo</b>':`<b>${L.length} torneos</b>`}</p>${hay?'<button data-f9="limpia">Quitar filtros</button>':''}</div>
 ${F.es?`<div class="box avi9"><p>${conIdioma===1?'Solo 1 torneo dice en qué idioma es.':`Solo ${conIdioma} torneos dicen en qué idioma son.`} De los demás falta ese dato, así que puede haber más en español.</p><button data-f9="es">Ver todos los torneos</button></div>`:''}
 ${mios.length&&!hay?grupo('mios','Mis torneos',mios.sort((a,b)=>LoNuevo.inicio(a)-LoNuevo.inicio(b)),'<small>Los has guardado en este dispositivo. No significa que estés apuntado.</small>'):''}
 ${GRUPOS9.map(([id,t])=>grupo(id,t,abiertas.filter(e=>LoNuevo.grupo(e)===id).sort((a,b)=>LoNuevo.admite(b)-LoNuevo.admite(a)))).join('')}
 ${resto.length?`<div class="res9">${pleg('cerr9',`Ya no admiten inscripción (${resto.length})`,`<div class="lis9">${ediciones9(resto,Infinity,grande)}</div>`)}</div>`:''}
 ${L.length?'':`<div class="box vacio"><h3>No hay torneos así ahora mismo</h3><p>Quita algún filtro para ver más.</p><button class="go" data-f9="limpia">Ver todos los torneos</button></div>`}`
 if(F.tipo!=='juego'){
  const nodo=document.createElement('div');z.prepend(nodo)
  import('./fuentes-competitivas.mjs?v=serie31').then(m=>m.agenda(nodo,CAL.ev,U.pa,F,dePais,tr,eventos=>{
   if(!nodo.isConnected)return
   paisesAgenda=eventos
   const sel=$('#t-pa')
   if(sel){
    const t=document.createElement('template')
    t.innerHTML=selPais([...T,...eventos],'t-pa')
    sel.replaceChildren(...t.content.querySelector('select').children)
   }
  })).catch(()=>{})
 }
}
// Quién ganó y con qué, con enlace a su equipo si está en Comunidad: mismo torneo y mismo jugador
const equipoDe9=(id,j)=>id&&EQ.find(e=>LoNuevo.idTorneo(e.enlace)===id&&nk(e.autor||'')===nk(j||''));
function resultados9(){
 const R=TPL.filter(e=>e.ganador&&LoNuevo.dias(LoNuevo.medianoche(e.fin||e.fecha))>=-30).sort((a,b)=>(b.fin||b.fecha).localeCompare(a.fin||a.fecha));if(!R.length)return '';
 const sem=R.filter(e=>LoNuevo.dias(LoNuevo.medianoche(e.fin||e.fecha))>=-7),g=[...sem].sort((a,b)=>(+b.jugadores||0)-(+a.jugadores||0))[0];
 const ver=(e,j)=>{const q=equipoDe9(LoNuevo.idTorneo(e.enlace),j);return q?`<a class="bt" href="#eq-${esc(q.id)}">Ver equipo</a>`:''};
 const jug=e=>{const id=LoNuevo.idTorneo(e.enlace);return JugadosVista.vale(id)?`<a class="bt" href="#torneo-${id}" data-tj1="${id}" hidden>Ver clasificación</a>`:''};
 const li=(e,x='')=>`<article class="box rs9${x?' gor9':''}">${x}<div><b data-nt>${esc(LoNuevo.nombre(e.nombre))}</b><small><span data-nt>${tpFecha(e)}</span>${e.jugadores?` · <span>${e.jugadores} jugadores</span>`:''}</small></div><p><span>Ganó</span> <b data-nt>${esc(e.ganador)}</b></p>${tpEq(e.equipo)}<span class="row">${ver(e,e.ganador)}${jug(e)}</span></article>`;
 // Segundo y tercero, si sus equipos están en Comunidad
 const id=g&&LoNuevo.idTorneo(g.enlace),pod=id?[2,3].map(p=>EQ.find(e=>LoNuevo.idTorneo(e.enlace)===id&&e.puesto===p)).filter(Boolean):[];
 return `<section class="gr9 on"><h3>Resultados recientes</h3><div class="res8">${g?li(g,'<span class="top9">El más grande de los últimos 7 días</span>'):''}${pod.map(q=>`<article class="box rs9"><small>${q.puesto===2?'Segundo puesto':'Tercer puesto'}</small><b data-nt>${esc(q.autor)}</b>${tarj(q.m,30)}<a class="bt" href="#eq-${esc(q.id)}">Ver equipo</a></article>`).join('')}${R.filter(e=>e!==g).slice(0,4).map(e=>li(e)).join('')}</div><button class="mas" data-j1="ir:jugados">Ver todos los torneos jugados</button><button class="mas" data-f9="paises">Ver resultados por países</button></section>`
}
const PRIMER9=[['Suizo','Juegas varias rondas aunque pierdas. En cada una te toca alguien con unos resultados parecidos a los tuyos.'],['Bo1 y Bo3','Bo1 es a una sola partida. Bo3 es al mejor de tres: gana quien se lleva dos.'],['Lista abierta','Antes de jugar, cada uno ve el equipo del rival: Pokémon, objetos, habilidades y movimientos.'],['Check-in','Es confirmar que estás y que vas a jugar, poco antes de empezar. No todos los torneos lo piden.'],['Si no te presentas',VistaEC.t('confirmar')]];
function calendario(c){
 const F=filtros9(),T=torneosUnicos(vivos()),n=k=>T.filter(TIPO9[k]).length,pa=pais9(CAL.ev),mas=+!!pa+!!F.dia+!!F.eu+!!F.es;
 c.innerHTML=`<div class="cab9"><h2 tabindex="-1">Torneos</h2>${VistaEC.linea(CAL.rev,T.length,'torneos')}<p class="mut">Horas de ${V_(esc(Intl.DateTimeFormat().resolvedOptions().timeZone))}. <button class="lk" data-f9="primer">¿Es tu primer torneo?</button></p></div>
 <div class="accionesT"><div>${chip9('rap:semana','Esta semana',F.rapidos.includes('semana'))}</div>
 <details data-pg="filtrosAgenda" ${U.pg?.filtrosAgenda?'open':''}><summary>Filtros</summary>
 <div class="tip9" role="group" aria-label="Tipo de torneo">${[['casa','Jugar desde casa','<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],['persona','Ir en persona','<path d="M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>'],['juego','Oficiales del juego','<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 14v4M8 20h8"/>']].map(([k,t,i])=>chip9('tipo:'+k,`<svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg><b>${t}</b><small>${n(k)===1?'1 torneo':`${n(k)} torneos`}</small>`,F.tipo===k)).join('')}</div>
 <div class="fil9 fila9" role="group" aria-label="Filtros">${[['hoy','Hoy'],['abierta','Inscripción abierta'],['premio','Con premio'],['gratis','🎟 · '+['Gratis','Free','無料','Grátis','Gratis','Gratuit','Kostenlos','무료','免費'][IDI.findIndex(a=>a[0]===LG)]],['pago','🎟 · '+['De pago','Paid','有料','Pago','A pagamento','Payant','Kostenpflichtig','유료','付費'][IDI.findIndex(a=>a[0]===LG)]]].map(([k,t])=>chip9('rap:'+k,t,F.rapidos.includes(k))).join('')}</div>
 ${pleg('mas9',`Más filtros${mas?` (${mas})`:''}`,`<div class="mas9"><label>Día del torneo<input type="date" id="dia3" value="${esc(F.dia)}"></label>${selPais([...T,...paisesAgenda],'t-pa')}<div class="row">${chip9('eu','En Europa',F.eu)}${chip9('es','En español',F.es)}</div></div>`)}
 </details><details class="extrasT" data-pg="extrasAgenda" ${U.pg?.extrasAgenda?'open':''}><summary>Más</summary>${JugadosVista.cambio(0)}</details></div>
 <div id="lista9"></div>
 <div id="primer9">${pleg('pri9','¿Es tu primer torneo?',`<dl class="pri9">${PRIMER9.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`)}</div>
 ${resultados9()}
 ${ranking3()}
 <small>Las plazas cambian: confírmalo en la página del torneo.</small>`;
 lista9();
 $('#nacion3').onchange=e=>{U.paisRanking=e.target.value;(U.pg??={}).rank3=true;repinta9(calendario,c)};
 $('#dia3').onchange=e=>{F.dia=e.target.value;repinta9(calendario,c)};
 $('#t-pa').onchange=e=>{U.pa=e.target.value;repinta9(calendario,c)};
 JugadosVista.enlaza(c,kJug());
 c.onclick=ev=>{
  const b=ev.target.closest('[data-f9]'),j=ev.target.closest('[data-j1]');if(j)return ir(j.dataset.j1.slice(3));
  if(!b){const t=ev.target.closest('.tor9');if(t&&!ev.target.closest('a,button'))fichaTorneo(t.dataset.k);return}
  const [f,...r]=b.dataset.f9.split(':'),v=r.join(':');
  if(f==='ficha')return fichaTorneo(v);
  if(f==='mio'){interesa9(evDe(v));return repinta9(lista9,c)}
  if(f==='mas'){F.mas[v]=1;return repinta9(lista9,c)}
  if(f==='paises')return ir('paises');
  if(f==='primer'){(U.pg??={}).pri9=true;const d=$('#primer9 details');d.open=true;$('#primer9').scrollIntoView({block:'start',behavior:'smooth'});return $('summary',d).focus({preventScroll:true})}
  if(f==='tipo')F.tipo=F.tipo===v?'':v;
  if(f==='rap'){const ya=F.rapidos.includes(v);F.rapidos=F.rapidos.filter(x=>x!==v&&!(['gratis','pago'].includes(v)&&['gratis','pago'].includes(x))&&!(['hoy','semana'].includes(v)&&['hoy','semana'].includes(x)));if(!ya)F.rapidos.push(v)}
  if(f==='eu')F.eu=+!F.eu;if(f==='es')F.es=+!F.es;
  if(f==='limpia'){U.f9=null;U.pa=''}
  F.mas={};repinta9(calendario,c)
 };
 tictac9()
}
// ---------- noticias ----------
const CLASE9={juego:'Del juego',regalos:'Regalos y eventos',torneos:'Torneos'};
let grupos9;const gruposN=()=>grupos9?.de===NOT&&grupos9.dia===fechaLocal3(Date.now())?grupos9.G:(grupos9={de:NOT,dia:fechaLocal3(Date.now()),G:LoNuevo.agrupa(NOT)}).G;
// «Nuevo» se decide al entrar y dura toda la visita. La primera vez no se marca nada
let vistas9;const nuevaN=n=>{if(!vistas9){const v=ls.g('noticiasVistas',null);vistas9=new Set(Array.isArray(v)?v:NOT.map(x=>x.titulo));ls.s('noticiasVistas',NOT.map(x=>x.titulo))}return !vistas9.has(n.titulo)};
const textoN=(n,k)=>txe(n,k)||'';
const etiqN=n=>`${LoNuevo.terminada(n)?'<span class="fin9">Terminado</span>':nuevaN(n)?'<span class="nue9">Nuevo</span>':''}`;
const pieN=n=>`<small>${n.fecha?`<span data-nt>${fd(n.fecha)}</span>`:''}${n.pais&&n.pais!=='Internacional'?` · <span data-nt>${Catalogo.bandera(n.pais)}${esc(tr(n.pais))}</span>`:''}</small>`;
const masN=m=>m.length?`<small class="rep8">${m.length===1?'Y 1 noticia más sobre esto':`Y ${m.length} noticias más sobre esto`}</small>`:'';
const notG=({n,mas})=>`<article class="box ng9${LoNuevo.terminada(n)?' ya9':''}" data-n="${NOT.indexOf(n)}"><span class="row">${etiqN(n)}${pieN(n)}</span><h3><button data-f9="not:${NOT.indexOf(n)}" data-nt>${esc(textoN(n,'titulo'))}</button></h3><p data-nt>${esc(textoN(n,'texto'))}</p>${masN(mas)}</article>`;
const notC=({n,mas})=>`<li class="nc9${LoNuevo.terminada(n)?' ya9':''}" data-n="${NOT.indexOf(n)}"><button data-f9="not:${NOT.indexOf(n)}" data-nt>${esc(textoN(n,'titulo'))}</button><span class="row">${etiqN(n)}${pieN(n)}${masN(mas)}</span></li>`;
// Pokémon con nombre propio en el texto, para enlazar a su ficha
let nombresP;
function pokemonDe(t){
 nombresP??=new Map(D.mons.filter(m=>!m.of).flatMap(m=>[[m.es||m.e,m.n],[m.n.replace(/-(?:Eternal|F|M)$/,''),m.n]]).sort((a,b)=>b[0].length-a[0].length));
 const s=new Set;for(const [,w] of String(t).matchAll(/(?<![\p{L}\p{N}])(\p{Lu}[\p{L}\p{N}’'.:-]*(?: \p{Lu}[\p{L}\p{N}-]*)?)/gu))for(const x of [w,w.split(' ')[0],w.split(' ')[1],w.replace(/^Mega-/,'')]){const k=x&&nombresP.get(x.replace(/[.:'’-]+$/,''));if(k){s.add(k);break}}
 return [...s]
}
// Un torneo de la lista: la misma página o su nombre entero en el texto
const torneosDe=n=>{const t=' '+LoNuevo.llano([n.titulo,n.texto].join(' ')).replace(/[^a-z0-9#]+/g,' ')+' ';return vivos().filter(e=>e.url===n.enlace||(x=>x.trim().length>9&&t.includes(x))(' '+LoNuevo.llano(LoNuevo.nombre(e.n.split(' / ')[0]).replace(/ de \d{4}$/,'')).replace(/[^a-z0-9#]+/g,' ').trim()+' ')).slice(0,3)};
function fichaNoticia(i){
 const n=NOT[i];if(!n)return;const g=gruposN().find(g=>g.n===n||g.mas.includes(n))||{n,mas:[]},otras=[g.n,...g.mas].filter(x=>x!==n),pk=pokemonDe(n.titulo+' . '+(n.texto||'')).slice(0,8),to=torneosDe(n),c=LoNuevo.clase(n);

 abre9('noticias','no:'+i,`${cabeza9(esc(textoN(n,'titulo')))}
 <div class="row">${etiqN(n)}${pieN(n)}${c?`<span class="et">${CLASE9[c]}</span>`:''}</div>
 <p class="txt9" data-nt>${esc(textoN(n,'texto'))}</p>${LG!=='es'&&!n.titulo_en?'<small>Esta noticia aún está solo en español.</small>':''}
 ${to.length?`<div class="row">${to.map(e=>`<button data-f9="tor:${esc(LoNuevo.clave(e))}">Ver torneo · ${V_(esc(nomE(e)))}</button>`).join('')}</div>`:''}
 ${pk.length?`<div class="pkN"><small>Pokémon de esta noticia</small><div class="row">${pk.map(k=>`<button data-f9="pk:${esc(k)}" data-nt>${ficha(P[k],30)} ${esc(nom(k))}</button>`).join('')}</div></div>`:''}

 ${otras.length?`<section class="gr9 on"><h3>Más sobre esto</h3><ul class="nl9">${otras.map(x=>notC({n:x,mas:[]})).join('')}</ul></section>`:''}`,f=>{
  const [k,...r]=f.split(':'),v=r.join(':');
  if(k==='not')fichaNoticia(+v);else if(k==='tor')fichaTorneo(v);else if(k==='pk'){U.px=v;U.pq='';$('#dlg').close();ir('pokedex')}
 })
}
const DIAS9=[['hoy','Hoy'],['ayer','Ayer'],['semana','Esta semana'],['antes','Antes']];
function noticias(c){
 const F=U.n9??={cl:'',mas:0},pa=pais9(NOT),hay=!!(F.cl||pa),G=gruposN().map(g=>pa||F.cl?{...g,mas:g.mas}:g).filter(g=>[g.n,...g.mas].some(n=>dePais(n.pais,pa))&&(!F.cl||LoNuevo.clase(g.n)===F.cl));
 const imp=hay?[]:LoNuevo.importantes(G),R=G.filter(g=>!imp.includes(g)),alta=hay||!imp.length?R.splice(R.findIndex(g=>!LoNuevo.terminada(g.n))<0?0:R.findIndex(g=>!LoNuevo.terminada(g.n)),1):[],ver=F.mas?999:12;let q=ver;
 c.innerHTML=`<div class="cab9"><h2 tabindex="-1">Noticias</h2><p class="mut">Toca una noticia para leer el resumen aquí.</p></div>
 <div class="fila9" role="group" aria-label="Tipo de noticia">${[['','Todo'],...Object.entries(CLASE9)].map(([k,t])=>chip9('cl:'+k,t,F.cl===k)).join('')}</div>
 ${imp.length?`<section class="gr9 on"><h3>Lo importante</h3><div class="imp9">${imp.map(notG).join('')}</div></section>`:alta.length?`<div class="imp9 una9">${alta.map(notG).join('')}</div>`:''}
 ${DIAS9.map(([id,t])=>{const A=R.filter(g=>LoNuevo.diaNoticia(g.n.fecha)===id).sort((a,b)=>LoNuevo.terminada(a.n)-LoNuevo.terminada(b.n)),B=A.slice(0,q);q=Math.max(0,q-B.length);return B.length?`<section class="gr9 on"><h3>${t}</h3><ul class="nl9">${B.map(notC).join('')}</ul></section>`:''}).join('')}
 ${R.length>ver?`<button class="mas" data-f9="mas">Ver las ${G.length} noticias</button>`:''}
 ${G.length?'':'<div class="box vacio"><h3>No hay noticias así por ahora</h3><p>Quita algún filtro para ver más.</p><button class="go" data-f9="limpia">Ver todas las noticias</button></div>'}
 ${pleg('nmas',pa?'Más filtros (1)':'Más filtros',`<div class="mas9">${selPais(NOT,'n-pa')}</div>`)}
 <small><span>Actualizado el</span> <span data-nt>${fd(M.rev)}</span>.</small>`;
 $('#n-pa').onchange=e=>{U.pa=e.target.value;F.mas=0;repinta9(noticias,c)};
 c.onclick=ev=>{
  const b=ev.target.closest('[data-f9]');if(!b){const t=ev.target.closest('[data-n]');if(t)fichaNoticia(+t.dataset.n);return}
  const [f,v]=b.dataset.f9.split(':');
  if(f==='not')return fichaNoticia(+v);
  if(f==='cl'){F.cl=v;F.mas=0}if(f==='mas')F.mas=1;if(f==='limpia'){U.n9=null;U.pa=''}repinta9(noticias,c)
 }
}
// ---------- vídeos ----------
const idYT=v=>{let u;try{u=new URL(v.enlace)}catch{return ''}const id=u.hostname==='youtu.be'?u.pathname.slice(1):/(^|\.)youtube\.com$/.test(u.hostname)?u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1]:'';return /^[\w-]{11}$/.test(id||'')?id:''};
// El idioma va aparte: sobra el «(en español)» del final
const titV=v=>txe(v,'titulo').replace(/ \((?:en|in) [\p{L} ]+\)$/iu,'');
const luego9=()=>[].concat(ls.g('videosLuego',[])).filter(v=>v?.titulo&&/^https:\/\//.test(v.enlace||''));
const vidDe=u=>VID.find(v=>v.enlace===u)||luego9().find(v=>v.enlace===u);
const guardaV=v=>{const L=luego9(),ya=L.some(x=>x.enlace===v.enlace),{titulo,titulo_en,canal,fecha,idioma,enlace}=v;ls.s('videosLuego',ya?L.filter(x=>x.enlace!==v.enlace):[{titulo,titulo_en,canal,fecha,idioma,enlace},...L]);toast(ya?'Quitado de tus vídeos guardados':'Guardado para luego en este dispositivo');return !ya};
const datosV=(v,enl)=>`<small>${v.pais?`<span data-nt title="${esc(tr(v.pais))}">${Catalogo.bandera(v.pais)}</span>`:''}${enl?canalH(v.canal):`<span data-nt>${esc(VistaEC.mencion(v.canal)?VistaEC.t("comunidad"):v.canal)}</span>`}${v.fecha?` · <span data-nt>${fd(v.fecha)}</span>`:''}${v.idioma?` · <span>${esc(v.idioma[0].toUpperCase()+v.idioma.slice(1))}</span>`:''}</small>`;
const TEMA9={equipos:'Equipos',torneos:'Torneos',guias:'Guías'};
const vidN=(v,cl='')=>{const u=esc(v.enlace),on=luego9().some(x=>x.enlace===v.enlace);return `<article class="box vn9 ${cl}"><button class="fv9" data-f9="ver:${u}"><span class="foto9">${miniatura9(v,cl)}<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38"/><path d="M32 24l26 16-26 16z"/></svg></span><b data-nt>${esc(titV(v))}</b></button><div class="dv9">${datosV(v)}<button class="est8" data-f9="luego:${u}" aria-pressed="${on}" aria-label="Guardar para luego" title="Guardar para luego">${on?'★':'☆'}</button></div></article>`};
// YouTube no se carga hasta que se toca el vídeo, y en su versión sin cookies de seguimiento. Al cerrar se quita y deja de sonar
function verVideo(u){
 const v=vidDe(u);if(!v)return;const id=idYT(v),on=luego9().some(x=>x.enlace===u);
 abre9('videos','vi:'+u,`${cabeza9(esc(titV(v)))}
 ${id?`<div class="rep9"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1" title="${esc(titV(v))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`:''}
 ${datosV(v,1)}<div class="row">${enlace9(v.enlace,id?'Abrir en YouTube':'Abrir el vídeo')}<button data-nt data-f9="enlace">${textoVideo()[5]}</button><button data-f9="luego">${on?'★ Quitar de guardados':'☆ Guardar para luego'}</button></div><div class="row">${enlacesVideo(v)}</div>`,(f,b)=>{if(f==='enlace')return alPorta(v.enlace,b);if(f==='luego'){b.textContent=guardaV(v)?'★ Quitar de guardados':'☆ Guardar para luego';if(U.tab==='torneos')repinta9(U.to==='videos'?videos:portada9,$('#to2'))}})
}
const textoVideo=()=>({
 es:['Solo guardados','Orden','Destacados','Más recientes','Más antiguos','Copiar enlace'],
 en:['Saved only','Sort by','Featured','Newest first','Oldest first','Copy link'],
 ja:['保存済みのみ','並び順','おすすめ','新しい順','古い順','リンクをコピー'],
 'pt-BR':['Só salvos','Ordem','Destaques','Mais recentes','Mais antigos','Copiar link'],
 it:['Solo salvati','Ordine','In evidenza','Più recenti','Meno recenti','Copia link'],
 fr:['Vidéos enregistrées','Trier par','Sélection','Plus récentes','Plus anciennes','Copier le lien'],
 de:['Nur gespeicherte','Sortierung','Empfohlen','Neueste zuerst','Älteste zuerst','Link kopieren'],
 ko:['저장한 동영상만','정렬','추천','최신순','오래된순','링크 복사'],
 'zh-TW':['僅顯示已儲存','排序','精選','最新優先','最舊優先','複製連結']
 }[LG]||['Solo guardados','Orden','Destacados','Más recientes','Más antiguos','Copiar enlace']);
 const filtV=()=>U.v9??={solo:false,orden:'',q:'',idi:'',canal:'',tema:'',mas:0};
function filtraV(){
 const F=filtV(),pa=pais9(VID),q=nk(F.q).trim().split(/\s+/).filter(Boolean),c=nk(F.canal).trim();
 const fuente=F.solo?luego9().map(v=>vidDe(v.enlace)):VID;
 const lista=fuente.filter(v=>dePais(v.pais,pa)&&(!F.idi||v.idioma===F.idi)&&(!c||nk(v.canal).includes(c))&&(!F.tema||LoNuevo.tema(v)===F.tema)&&(!q.length||(t=>q.every(x=>t.includes(x)))(nk(v.titulo,v.titulo_en||'',v.canal))))
 if(!F.orden)return lista;
 const signo=F.orden==='asc'?1:-1;
 return lista.sort((a,b)=>a.fecha&&b.fecha?signo*a.fecha.localeCompare(b.fecha):Number(!!b.fecha)-Number(!!a.fecha))
}
function listaV(){
 const z=$('#listaV'),F=filtV(),pa=pais9(VID),hay=!!(F.solo||F.orden||F.q.trim()||F.idi||F.canal.trim()||F.tema||pa),L=filtraV(),g=luego9(),r=VID.slice(1);
 const portada=$('#to2 .des9');if(portada)portada.hidden=hay;
 const fila=(t,A,f='')=>A.length?`<section class="gr9 on"><div class="row"><h3 class="x">${t}</h3>${f}</div><div class="fila9 fv8">${A.map(v=>vidN(v)).join('')}</div></section>`:'';
 z.innerHTML=hay?`<div class="cuen9"><p role="status">${L.length===1?'<b>1 vídeo</b>':`<b>${L.length} vídeos</b>`}</p><button data-f9="limpia">Quitar filtros</button></div>
 <div class="rej9">${L.slice(0,F.mas?999:12).map(v=>vidN(v)).join('')}</div>${L.length>12&&!F.mas?`<button class="mas" data-f9="mas">Ver los ${L.length} vídeos</button>`:''}
 ${L.length?'':'<div class="box vacio"><h3>No hay vídeos así todavía</h3><p>Prueba con otra palabra o quita algún filtro.</p><button class="go" data-f9="limpia">Ver todos los vídeos</button></div>'}`
 :`${fila('Guardados para luego',g)}${fila('Últimos',r.slice(0,10))}${fila('En español',r.filter(v=>v.idioma==='español').slice(0,10),'<button data-f9="idi:español">Ver todos</button>')}
 <section class="gr9 on"><h3>Todos los vídeos <small>${VID.length}</small></h3><div class="rej9">${r.slice(10,F.mas?999:22).map(v=>vidN(v)).join('')}</div>${F.mas?'':`<button class="mas" data-f9="mas">Ver más vídeos</button>`}</section>`
}
const canal9=c=>`<span class="et cn9">${canalH(c.nombre)}${c.pais?` <small>${Catalogo.bandera(c.pais)||esc(tr(c.pais))}</small>`:''}</span>`;
function canalesTodos(c){
 const q=nk($('#cn-q',c).value).trim(),L=LoNuevo.ordenCanales(canalesVisibles(),VID).filter(c=>!VistaEC.mencion(c.nombre)).filter(x=>nk(x.nombre).includes(q));
 $('#cn-l',c).innerHTML=['YouTube','Twitch','Kick',''].map(p=>{const A=L.filter(x=>LoNuevo.plataforma(x.enlace)===p);return A.length?`<h4>${p||'Sin enlace todavía'} <small>${A.length}</small></h4><div class="row">${A.map(canal9).join('')}</div>`:''}).join('')||'<p>No hay ningún canal con ese nombre.</p>'
}
function videos(c){
 const F=filtV(),n=x=>VID.filter(v=>v.idioma===x).length,idi=[...new Set(VID.map(v=>v.idioma).filter(Boolean))].sort((a,b)=>(b==='español')-(a==='español')||n(b)-n(a)),sin=VID.filter(v=>!v.idioma).length,pa=pais9(VID),C=LoNuevo.ordenCanales(canalesVisibles(),VID).filter(c=>!VistaEC.mencion(c.nombre)),d=VID[0];
 const [solo,orden,portada,nuevos,antiguos]=textoVideo();
 c.innerHTML=`<h2 tabindex="-1">Vídeos</h2>${d?vidN(d,'des9'):''}
 <div class="bus9"><label><span class="sr9">Buscar vídeos</span><input type="search" id="v-q" placeholder="Título, canal o Pokémon" value="${esc(F.q)}" maxlength="60" autocomplete="off"></label></div>
 <div class="ordenVideo" data-nt>
 <button data-f9="solo" aria-pressed="${F.solo}"><span aria-hidden="true">${F.solo?'★':'☆'}</span> ${solo} · ${luego9().length}</button>
 <select id="ordenVideo" aria-label="${orden}">${[['',portada],['desc',nuevos],['asc',antiguos]].map(([k,t])=>`<option value="${k}"${F.orden===k?' selected':''}>${t}</option>`).join('')}</select>
 </div>
 <div class="fila9" role="group" aria-label="Idioma del vídeo">${chip9('idi:','Todos',!F.idi)}${idi.map(x=>chip9('idi:'+x,esc(x[0].toUpperCase()+x.slice(1))+` <small data-nt>${n(x)}</small>`,F.idi===x)).join('')}</div>
 ${pleg('vmas',`Más filtros${[F.canal.trim(),F.tema,pa].filter(Boolean).length?` (${[F.canal.trim(),F.tema,pa].filter(Boolean).length})`:''}`,`<div class="mas9"><label>Canal<input type="search" id="v-ca" list="v-cl" placeholder="Escribe un canal" value="${esc(F.canal)}" autocomplete="off"><datalist id="v-cl">${[...new Set(VID.map(v=>v.canal).filter(n=>!VistaEC.mencion(n)))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist></label>${selPais(VID,'v-pa')}<div class="row" role="group" aria-label="Tema">${Object.entries(TEMA9).map(([k,t])=>chip9('tema:'+k,t,F.tema===k)).join('')}</div></div>${sin?`<small>${sin} vídeos no dicen su idioma. Están en «Todos».</small>`:''}`)}
 <div id="listaV"></div>
 <section class="gr9 on"><h3>Canales</h3><div class="row">${C.slice(0,8).map(canal9).join('')}</div>${pleg('canT',`Ver todos los canales (${C.length})`,'<label>Buscar un canal<input type="search" id="cn-q" autocomplete="off"></label><div id="cn-l"></div>')}</section>`;
 listaV();canalesTodos(c);$('#cn-q').oninput=()=>canalesTodos(c);
 $('#ordenVideo').onchange=e=>{F.orden=e.target.value;F.mas=0;listaV()};
 $('#v-q').oninput=e=>{F.q=e.target.value;F.mas=0;listaV()};$('#v-ca').oninput=e=>{F.canal=e.target.value;F.mas=0;listaV()};
 $('#v-pa').onchange=e=>{U.pa=e.target.value;repinta9(videos,c)};
 c.onclick=ev=>{
  const b=ev.target.closest('[data-f9]');if(!b)return;const [f,...r]=b.dataset.f9.split(':'),v=r.join(':');
  if(f==='ver')return verVideo(v);
  if(f==='luego'){guardaV(vidDe(v));return repinta9(videos,c)}
  if(f==='mas'){F.mas=1;return repinta9(listaV,c)}
  if(f==='solo')F.solo=!F.solo;
  if(f==='idi')F.idi=v;if(f==='tema')F.tema=F.tema===v?'':v;
  if(f==='limpia'){U.v9=null;U.pa=''}
  if(U.v9)U.v9.mas=0;repinta9(videos,c)
 }
}
const parejas=()=>{const o={};EQ.filter(e=>!e.arch).forEach(e=>{const n=e.m.map(x=>forma(x).n);n.forEach((a,i)=>n.slice(i+1).forEach(b=>{const k=[a,b].sort().join('|');o[k]=(o[k]||0)+1}))});return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,8)};
// ---------- más ----------
function archivoRegulacion(){
 const anteriores=EQ.filter(e=>e.arch);
 const registros=[
  ...equiposAnteriores.map(t=>({nombre:t.name,regulacion:t.reg,equipo:t.mons.map(x=>x.s).join(', ')})),
  ...anteriores,...ciclo.archivo
 ];
 const grupos=[[],[]];
 for(const o of registros){
  const fecha=new Date(o.fecha||''),valida=Number.isFinite(+fecha);
  const antiguo=o.regulacion&&o.regulacion!==M.reg||valida&&fecha<new Date(ciclo.reglas.desde);
  const datos=[o.titulo||o.nombre||o.pokemon||o.pais||'Dato',o.regulacion,valida?fecha.toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Sin fecha'].filter(Boolean).map(esc).join(' · ');
  grupos[antiguo?0:1].push(o.equipo?`<details><summary>${datos}</summary><pre style="white-space:pre-wrap">${esc(o.equipo)}</pre></details>`:'<p>'+datos+'</p>')
 }
 return '<div class="box"><h3>Archivo</h3><p>Estos datos quedan fuera de las recomendaciones.</p>'+grupos.map((g,j)=>`<details><summary>${j?'Por comprobar':'Temporadas anteriores'} (${g.length})</summary>${g.join('')||'Sin entradas'}</details>`).join('')+'</div>'
}
const alternaPantalla=b=>{const activo=document.documentElement.classList.toggle('presentacion');b.setAttribute('aria-pressed',String(activo));toast(activo?pantalla7.matches?'Pantalla para vídeo activada. Se quita en el menú.':'Pantalla para vídeo activada. Vuelve a Más para salir.':'Pantalla para vídeo desactivada')};
const botonPantalla=()=>`<button id="pantalla" class="pantallaV" aria-pressed="${document.documentElement.classList.contains('presentacion')}">Pantalla para vídeo</button>`;
const GUARDAR_APP='<details><summary>Instalar la web</summary><p>Guárdala en favoritos. En el móvil, abre el menú del navegador y elige «Añadir a pantalla de inicio». Se abre como una app.</p></details>';
function mas(){const c=$('#ma');
 c.onclick=e=>{if(e.target.id==='pantalla')alternaPantalla(e.target)};
 // Un nombre por sección (el mismo que su título). Lo que ya está en el menú, en la cabecera, en el pie o en las pestañas de Lo nuevo no se repite aquí.
 const grupos=[
 ['Entrenar',[['rival','A quién sacar'],...(CERRADOS?[]:[['combates','Combates']]),['ruta','Ruta a ranked'],['aprende','Aprende jugando']]],
 ['Consultas',[['comparar','Comparar Pokémon'],['cruces','Tabla de cruces']]],
 ['Directos',[['obs','Panel de combate OBS']],botonPantalla()],
 ['Ayuda',[['chat','Ayuda para tu equipo'],['ia','Pregunta a una IA'],['copypaste','Importar y exportar']],GUARDAR_APP]
 ];
 c.innerHTML=`<h2>Más herramientas</h2>
 <div class="temasMas">${grupos.map(([titulo,enlaces,extra=''])=>`<div><h3>${titulo}</h3>
 <div class="accionesMas">${enlaces.map(([id,n])=>`<button data-ir="${id}">${n}</button>`).join('')}${extra}</div></div>`).join('')}
 ${archivoRegulacion()}</div>`;$$('[data-ir]',c).forEach(b=>b.onclick=()=>ir(b.dataset.ir))}
// ---------- IA conectada por el visitante ----------
// La clave solo vive en esta pestaña (sessionStorage) y va directa a la empresa de la IA.
const IAS={gemini:{n:'Gemini (Google)',k:'https://aistudio.google.com/apikey',m:async k=>{const r=await pide('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',{headers:{'x-goog-api-key':k}});const v=r.models.filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace('models/','')),f=v.filter(x=>/^gemini-[\d.]+-flash$/.test(x)).sort((a,b)=>parseFloat(b.slice(7))-parseFloat(a.slice(7)));return f[0]||v.find(x=>/flash/.test(x))||v[0]},
  g:async(k,m,t,im)=>{const r=await pide(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{method:'POST',headers:{'x-goog-api-key':k,'content-type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts:[{text:t},...im.map(x=>({inlineData:{mimeType:'image/jpeg',data:x}}))]}]})});return (r.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('')}},
 openai:{n:'ChatGPT (OpenAI)',k:'https://platform.openai.com/api-keys',m:async k=>{const r=await pide('https://api.openai.com/v1/models',{headers:{authorization:'Bearer '+k}});const v=r.data.filter(m=>/^gpt-[\d.]+(-mini)?$/.test(m.id)).sort((a,b)=>b.created-a.created);return (v.find(m=>/mini/.test(m.id))||v[0]||r.data[0]).id},
  g:async(k,m,t,im)=>{const r=await pide('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{authorization:'Bearer '+k,'content-type':'application/json'},body:JSON.stringify({model:m,messages:[{role:'user',content:im.length?[{type:'text',text:t},...im.map(x=>({type:'image_url',image_url:{url:'data:image/jpeg;base64,'+x}}))]:t}]})});return r.choices?.[0]?.message?.content||''}},
 claude:{n:'Claude (Anthropic)',k:'https://console.anthropic.com/settings/keys',m:async k=>{const r=await pide('https://api.anthropic.com/v1/models?limit=100',{headers:cab3(k)});return (r.data.find(m=>/sonnet/.test(m.id))||r.data[0]).id},
  g:async(k,m,t,im)=>{const r=await pide('https://api.anthropic.com/v1/messages',{method:'POST',headers:{...cab3(k),'content-type':'application/json'},body:JSON.stringify({model:m,max_tokens:6000,messages:[{role:'user',content:[...im.map(x=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data:x}})),{type:'text',text:t}]}]})});return (r.content||[]).map(p=>p.text||'').join('')}}};
const cab3=k=>({'x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'});
async function pide(u,o){let r;try{r=await fetch(u,o)}catch{throw{code:'red'}}if(r.ok)return r.json();throw{code:r.status===429?'rate_limited':[400,401,403].includes(r.status)?'clave':'x'}}
const b64=b=>new Promise((ok,no)=>{const f=new FileReader;f.onload=()=>ok(f.result.split(',')[1]);f.onerror=no;f.readAsDataURL(b)});
let IAN='';function conectaIA(p,k,m){const s=async(x,o={})=>{const t=typeof x==='string'?x:x.map(y=>y.content).join('\n\n');return {text:await IAS[p].g(k,m,t,await Promise.all((o.images||[]).map(b64)))}};s.json=async(x,o)=>{const j=saca((await s(x,o)).text);if(!j)throw Error('x');return j};s.ext=1;sample=s;imgs=true;web=false;IAN=IAS[p].n}
const fallo=e=>({no:'Para esto hace falta conectar una IA. Hazlo en Mi equipo, en la pestaña Ayuda.',clave:'La IA no ha aceptado esa clave. Revísala o crea otra.',red:'No hay conexión con la IA. Revisa tu internet y prueba otra vez.',not_granted:'Has de permitir que la página use la IA.',rate_limited:'Has llegado al límite de uso de tu IA por ahora. Prueba más tarde.',privado:'Ese equipo no existe, es privado o tiene contraseña. Copia el enlace completo, con su clave.',enlace:'No se ha podido abrir ese enlace. Copia el texto del equipo y pégalo aquí.',img:'No se ha podido leer esa imagen. Prueba con otra captura.'})[e?.code||e?.message]||'No se ha podido completar. Vuelve a intentarlo.';
function ventIA(){const d=$('#dlg');let p='gemini';const pin=()=>{$('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Conectar una IA</h3><button id="z-c">Cerrar</button></div></div><p>Usa tu propia cuenta. Esta página no paga ni cobra nada por ello.</p>${pest('ia',Object.entries(IAS).map(([k,v])=>[k,v.n]),p)}<ol class="ul"><li><a href="${IAS[p].k}" target="_blank" rel="noopener">Crea una clave aquí</a> con tu cuenta.</li><li>Pégala abajo y pulsa Conectar.</li></ol>${p==='gemini'?'<small>Google suele dar un uso gratis limitado. Míralo en su página.</small>':'<small>Esta empresa suele cobrar por uso. Mira el precio en su página antes.</small>'}<label>Tu clave<input id="i-k" type="password" autocomplete="off" spellcheck="false"></label><button class="go" id="i-k1">Conectar</button><p class="err" id="i-ke" role="status"></p><small>La clave se queda en esta pestaña y se borra al cerrarla. Lo que preguntes va directo a esa empresa. No la pongas en un ordenador que no sea tuyo.</small>`;
  $('#z-c').onclick=()=>d.close();$$('[data-ia]',d).forEach(b=>b.onclick=()=>{p=b.dataset.ia;pin()});$('#i-k1').onclick=async()=>{const k=$('#i-k').value.trim(),b=$('#i-k1');if(!k)return;b.disabled=true;b.textContent='Comprobando…';try{const m=await IAS[p].m(k);conectaIA(p,k,m);try{sessionStorage.setItem('ec-ia',JSON.stringify([p,k,m]))}catch{}d.close();toast('IA conectada');ir(U.tab,1)}catch(e){$('#i-ke').textContent=fallo(e);b.disabled=false;b.textContent='Conectar'}}};pin();d.showModal()}
// ---------- ayuda y chat ----------
const FAQ=[['¿Por dónde empiezo?',['empez','empiezo','nuevo','principiante','primer'],'Copia un equipo marcado como fácil y juega unas cuantas partidas con él. Así aprendes qué hace cada uno antes de cambiar nada. En cada combate llevas seis, pero solo juegas con cuatro.','copiar','Ver equipos fáciles'],
 ['¿Qué necesita un buen equipo?',['necesita','buen equipo','falta','completar'],'Tres cosas: alguien que pegue fuerte, alguien que ayude (con Sorpresa, Intimidación o Señuelo) y una forma de controlar la velocidad (Viento Afín o Espacio Raro). En «Mi equipo» te aviso de lo que te falta.','equipo','Ver mi equipo'],
 ['¿Qué objeto le pongo?',['objeto','item'],'Toca un Pokémon de tu equipo y luego «Objeto». Arriba salen los recomendados para él y por qué le van bien. No puedes repetir el mismo objeto en dos Pokémon.','equipo','Ver mi equipo'],
 ['¿Cómo reparto los puntos?',['puntos','reparto','ev','estadistic'],'Son 66 puntos por Pokémon, con 32 como mucho en cada sitio. Lo más fácil: 32 en el ataque que usa y 32 en velocidad. Si es lento o aguanta mucho, cambia la velocidad por PS.','equipo','Ver mi equipo'],
 ['¿Qué es el control de velocidad?',['velocidad','viento afin','espacio raro','rapido','lento'],'Es decidir quién ataca primero. Viento Afín dobla la velocidad de tu equipo. Espacio Raro le da la vuelta: los lentos van primero. Con equipos rápidos, usa el primero; con lentos, el segundo.','velocidades','Ver quién va primero'],
 ['¿Cuántas megas puedo llevar?',['mega'],'Puedes llevar varias en el equipo, pero en cada combate solo megaevoluciona una. Lo normal es llevar una o dos y elegir según el rival.','copiar','Ver equipos'],
 ['¿Cómo copio un equipo con ID?',['id','codigo','copiar','alquiler'],'En «Comunidad», toca un equipo, pulsa «Copiar ID» y pégalo en la opción de equipos del juego. Recuerda que copiarlo cuesta puntos del juego y que los ID caducan.','copiar','Ir a Comunidad'],
 ['¿A quién saco primero?',['saco','salida','delante','lead'],'Fíjate en los seis del rival y quita de tu lista los dos que menos hacen contra ellos. Saca delante a uno que ayude y a uno que pegue, y guarda atrás al que mejor cierre el combate.','combate','Analizar combates'],
 ['¿Por qué pierdo tanto?',['pierdo','perder','perdido','gano'],'Suele ser por tres cosas: no usar Protección, atacar los dos al mismo rival cuando ya iba a caer, o no mirar quién va primero. Apunta tus combates y mira qué rivales se te repiten.','combate','Apuntar un combate']];
const CERT=q=>{const z=nk(q);return FAQ.map(f=>[f,f[1].filter(k=>new RegExp('(^|[^a-z])'+k).test(z)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])[0]?.[0]};
const promptIA=q=>{const t=cur(),z=nk(q),H=(U.chat||[]).slice(-8),us=new Set([...(t?.mons||[]).map(x=>x.s),...M.uso.slice(0,22).map(u=>P[u[0]].of||u[0])]);Object.keys(S).forEach(s=>{if(P[s]&&z.includes(nk(nom(s))))us.add(s)});const ts=Object.keys(TY).filter(k=>z.includes(nk(TY[k][0])));if(ts.length)Object.keys(S).filter(s=>P[s]&&ts.some(k=>P[s].t.includes(k))).slice(0,14).forEach(s=>us.add(s));
 return `${CRITL()}

TAREA: ayudas al jugador a crear su equipo en una página web. Lo que recomiendes se aplica con un botón, así que cada recomendación concreta tiene que ir en "acciones".
- Regulación ${M.reg}. Explícalo con palabras normales, para alguien que empieza. Máximo 5 frases.
- Nada de objetos repetidos ni Pokémon repetidos. Puntos: 66 como máximo por Pokémon y 32 por estadística, en orden PS, Ataque, Defensa, At. Esp., Def. Esp., Velocidad.
- Usa solo los sets de abajo o movimientos que sepas que ese Pokémon aprende en la lista.
- Si solo pregunta una duda, "acciones" va vacío.
${t?hechos(t,[]):'MI EQUIPO: todavía no tiene ninguno.'}

SETS CONOCIDOS:
${[...us].filter(s=>S[s]?.s.length).map(s=>JSON.stringify(setIA(s,S[s].s[0]))).join('\n')}

Responde SOLO con este JSON: {"mensaje":"","acciones":[
 {"tipo":"anadir","set":${SETJ}},
 {"tipo":"sustituir","quita":"Pokémon de mi equipo","set":${SETJ}},
 {"tipo":"cambiar","pokemon":"Pokémon de mi equipo","objeto":"","habilidad":"","naturaleza":"","movimientos":["","","",""],"puntos":[0,0,0,0,0,0]},
 {"tipo":"equipo","nombre":"","equipo":[los seis sets, solo si pide un equipo entero]}]}
En "cambiar" pon solo los campos que cambian. El mensaje, en ${nomL()}.

CONVERSACIÓN:
${H.map(m=>(m.r==='u'?'JUGADOR: ':'TÚ: ')+m.t).join('\n')}
JUGADOR: ${q}`};
const leeAcc=r=>(Array.isArray(r?.acciones)?r.acciones:[]).map(a=>{if(a.tipo==='equipo'){const L=(a.equipo||[]).map(deIA).filter(Boolean).filter((y,i,A)=>A.findIndex(z=>mismo(z.s,y.s))===i).slice(0,6);return L.length?{k:'equipo',n:String(a.nombre||'Equipo de la ayuda').slice(0,40),L}:null}if(a.tipo==='cambiar'){const s=busca(a.pokemon);if(!s)return null;const c={};if(a.objeto!=null&&a.objeto!==''){const i=kde(D.items,a.objeto);if(i&&(!D.items[i].s||mega(s,i)))c.i=i}const h=kde(D.abil,a.habilidad);if(P[s].a.includes(h))c.a=h;const n=Object.keys(NT).find(n=>a.naturaleza&&(nk(NT[n][0])===nk(a.naturaleza)||nk(n)===nk(a.naturaleza)));if(n)c.n=n;const m=(a.movimientos||[]).map(x=>kde(D.moves,x)).filter(k=>k&&P[s].m.includes(D.mk.indexOf(k)));if(m.length)c.m=m;const p=a.puntos;if(Array.isArray(p)&&p.length===6&&p.some(v=>+v)&&p.every(v=>+v>=0&&+v<=32)&&p.reduce((x,y)=>x+ +y,0)<=66)c.p=p.map(Number);return Object.keys(c).length?{k:'cambiar',s,c}:null}const y=deIA(a.set);return y?{k:a.tipo==='sustituir'?'sustituir':'anadir',y,q:busca(a.quita)}:null}).filter(Boolean).slice(0,6);
const cambio=(x,c)=>{const y={...x,...c};if(c.m)y.m=c.m.length>=4?c.m.slice(0,4):[...c.m,...x.m.filter(k=>k&&!c.m.includes(k))].slice(0,4);return limpio(y)};
const accH=(a,i,j)=>{const t=cur(),ya=a.ok?' disabled':'',w=a.ok?'Hecho':'';if(a.k==='equipo')return `<div class="box ac">${tarj(a.L,44)}<b data-nt>${esc(a.n)}</b><button class="go" data-ac="${i}|${j}"${ya}>${w||'Usar este equipo'}</button></div>`;
 if(a.k==='cambiar'){const c=a.c,L=[c.i&&obI(c.i),c.a&&esc(hab(c.a)),c.n&&esc(NT[c.n][0]),c.m&&c.m.map(mvI).join(' '),c.p&&esc(KE.map((k,q)=>c.p[q]?`${c.p[q]} ${k}`:'').filter(Boolean).join(', '))].filter(Boolean);return `<div class="box ac"><div class="row">${ficha(P[a.s],42)}<div class="x"><b data-nt>${esc(nom(a.s))}</b><small data-nt style="display:block">${L.join(' · ')}</small></div></div><button class="go" data-ac="${i}|${j}"${ya}>${w||'Aplicar cambio'}</button></div>`}
 const y=a.y,en=t?.mons.some(x=>x.s===y.s),q=a.k==='sustituir'&&t?.mons.find(x=>x.s===a.q);return `<div class="box ac"><div class="row">${fx(y,46)}<div class="x"><b data-nt>${esc(nomx(y))}</b><small data-nt style="display:block">${[obI(y.i),esc(hab(y.a)),esc(NT[y.n][0]),y.m.filter(Boolean).map(mvI).join(' ')].join(' · ')}</small></div></div><button class="go" data-ac="${i}|${j}"${ya}>${w||(en?'Aplicar cambio':q?`Cambiar por ${V_(esc(nomx(q)))}`:'Añadir a mi equipo')}</button></div>`};
function aplica(a,fin){let t=cur();if(a.k==='equipo'){const n={id:uidn(),name:a.n,ts:Date.now(),mons:a.L};U.team=n.id;ls.s('team',n.id);guarda('teams',n);toma(n);return fin('Equipo guardado')}
 if(!t){t={id:uidn(),name:'Mi equipo',ts:Date.now(),mons:[]};teams.unshift(t);U.team=t.id;ls.s('team',t.id);ls.s('teams',teams)}toma(t);const ok=m=>{guardaT(t);fin(m,()=>deshace(t))};
 if(a.k==='cambiar'){const i=t.mons.findIndex(x=>x.s===a.s);if(i<0){toast('Ese Pokémon ya no está en tu equipo.');return}t.mons[i]=cambio(t.mons[i],a.c);return ok('Cambio aplicado')}
 const y=a.y,i=t.mons.findIndex(x=>mismo(x.s,y.s));if(i>=0){t.mons[i]=y;return ok('Cambio aplicado')}const q=a.k==='sustituir'?t.mons.findIndex(x=>x.s===a.q):-1;if(q>=0){t.mons[q]=y;return ok('Cambio aplicado')}if(t.mons.length<6){t.mons.push(y);return ok('Añadido a tu equipo')}
 const d=$('#dlg');$('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Tu equipo ya tiene seis</h3><button id="z-c">Cerrar</button></div></div><p><span>¿A quién quitas para meter a</span> <b data-nt>${esc(nomx(y))}</b>?</p>${tira(t,'data-su')}`;$('#z-c').onclick=()=>d.close();$$('[data-su]',d).forEach(b=>b.onclick=()=>{d.close();t.mons[+b.dataset.su]=y;ok('Cambio aplicado')});d.showModal()}
function chat(c){U.chat??=ls.g('chat2',[]);const t=cur();if(t)toma(t);const fa=f=>`<details class="pg"><summary>${f[0]}</summary><div><p>${f[2]}</p><button data-ir="${f[3]}" style="justify-self:start">${f[4]}</button></div></details>`;
 c.innerHTML=`<div><h2>Ayuda para tu equipo</h2><p class="mut">Mira las dudas típicas o pregunta a una IA. Lo que te recomiende se añade con un botón.</p></div>
 <div class="box pegado"><div class="row"><h3 class="x" data-nt>${t?esc(nombrePropio(t)):esc(tr('Tu equipo'))}</h3>${t&&UN[t.id]?.length?'<button id="h-u">Deshacer</button>':''}</div>${tira(t||{mons:[]},'data-te')}${Ordenar.pista(t?.mons.length||0)}</div>
 ${U.chat.length?`<div class="msgs">${U.chat.map((m,i)=>`<div class="ms ${m.r}"><p data-nt>${esc(m.t)}</p>${m.f!=null&&FAQ[m.f]?`<button data-ir="${FAQ[m.f][3]}">${FAQ[m.f][4]}</button>`:''}${(m.ac||[]).map((a,j)=>accH(a,i,j)).join('')}</div>`).join('')}</div>`:''}
 <div class="box">${sample?`<small class="si">${IAN?`Conectado a ${V_(esc(IAN))}`:'IA conectada'}</small>`:'<h3>Para hablar con una IA tienes que conectarla</h3><p>Esta página no trae una IA gratis. Sin conectarla, te contesto con las respuestas preparadas.</p>'}<label>Tu pregunta<textarea id="h-t" style="min-height:74px" placeholder="Ej.: ¿qué le falta a mi equipo?"></textarea></label><button class="go" id="h-g">${U.pens?'Pensando…':'Preguntar'}</button><p class="err" id="h-e" role="status"></p><div class="row">${sample?.ext?'<button id="h-d">Desconectar la IA</button>':sample?'':'<button id="h-c">Conectar una IA</button>'}${sample?'':'<button id="h-p">Usar mi IA copiando y pegando</button>'}${U.chat.length?'<button class="lk" id="h-x">Borrar conversación</button>':''}</div></div>
 <h3>Dudas típicas</h3><div style="display:grid;gap:8px">${FAQ.map(fa).join('')}</div>`;
 const a=$('#h-t');a.value=ls.g('chatborr','')||'';a.oninput=()=>ls.s('chatborr',a.value);const vuelve=()=>{if(U.tab==='equipo'&&U.eq==='chat'){chat(c);const z=$('.msgs')?.lastElementChild;z?.scrollIntoView({block:'nearest'})}};$('#h-g').disabled=!!U.pens;
 $$('[data-ir]',c).forEach(b=>b.onclick=()=>{if(b.textContent==='Ver equipos fáciles'||b.dataset.ir==='copiar'&&/fácil|easy/i.test(b.textContent))FC().df='1';ir(b.dataset.ir)});if($('#h-u'))$('#h-u').onclick=()=>deshace(t);
 if(t)Ordenar.activar($('.pegado .ban',c),{celda:'.hue',libre:'.v',busca:()=>$('.pegado .ban',c),nombre:(b,i)=>nomx(t.mons[i]),mover:o=>{t.mons=Ordenar.aplicar(t.mons,o).filter(Boolean);guardaT(t);chat(c)}});
 $$('[data-te]',c).forEach(b=>b.onclick=()=>{const i=+b.dataset.te;editor(t.mons[i],y=>{t.mons[i]=y;guardaT(t);chat(c)},()=>{t.mons.splice(i,1);guardaT(t);chat(c)})});
 $$('[data-ac]',c).forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.ac.split('|').map(Number),x=U.chat[i].ac[j];aplica(x,(m,un)=>{x.ok=1;ls.s('chat2',U.chat.slice(-20));const y=scrollY;chat(c);if(innerWidth<760)$('.pegado').scrollIntoView({block:'start'});else scrollTo(0,y);toast(m,un?'Deshacer':'',()=>{x.ok=0;un();})})});
 $('#h-g').onclick=async()=>{const q=a.value.trim();if(!q||U.pens)return;U.chat.push({r:'u',t:q});ls.s('chatborr','');if(!sample){const f=CERT(q);U.chat.push(f?{r:'a',t:tr(f[2]),f:FAQ.indexOf(f)}:{r:'a',t:tr('No tengo una respuesta preparada para eso. Mira las dudas típicas de abajo o conecta una IA para preguntarle lo que quieras.')});ls.s('chat2',U.chat.slice(-20));return vuelve()}
  U.pens=1;vuelve();try{const o={modelTier:'default',cache:false};let r;const p=promptIA(q);if(sample.ext)r=await sample.json(p);else{const m=[{role:'user',content:p}];try{r=saca((await sample(m,{...o,tools:HER})).text)}catch(e){if(['not_granted','rate_limited'].includes(e?.code))throw e}r??=saca((await sample(m,o)).text)}if(!r)throw Error('x');U.chat.push({r:'a',t:String(r.mensaje||''),ac:leeAcc(r)});ls.s('chat2',U.chat.slice(-20));U.pens=0;vuelve()}catch(e){U.pens=0;U.chat.pop();ls.s('chatborr',q);vuelve();if($('#h-e'))$('#h-e').textContent=fallo(e)}};
 if($('#h-c'))$('#h-c').onclick=ventIA;if($('#h-d'))$('#h-d').onclick=()=>{sample=null;imgs=false;IAN='';try{sessionStorage.removeItem('ec-ia')}catch{}chat(c);toast('IA desconectada')};if($('#h-x'))$('#h-x').onclick=()=>{U.chat=[];ls.s('chat2',[]);chat(c)};if($('#h-p'))$('#h-p').onclick=()=>pegaIA(c)}
function pegaIA(c){const d=$('#dlg'),q0=ls.g('chatborr','')||'';$('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Con tu IA, sin claves</h3><button id="z-c">Cerrar</button></div></div><p>Sirve con cualquier chat de IA que ya uses, también los gratuitos.</p><label>1. Tu pregunta<textarea id="y-q" style="min-height:70px" placeholder="Ej.: ¿qué le falta a mi equipo?">${esc(q0)}</textarea></label><button class="go" id="y-c">2. Copiar para mi IA</button><label>3. Pega aquí lo que te conteste<textarea id="y-r" style="min-height:110px" spellcheck="false"></textarea></label><button class="go" id="y-g">4. Ver la respuesta</button><p class="err" id="y-e" role="status"></p>`;$('#z-c').onclick=()=>d.close();
 $('#y-c').onclick=async()=>{const q=$('#y-q').value.trim();if(!q){$('#y-e').textContent='Escribe primero tu pregunta.';return}$('#y-e').textContent='';try{await navigator.clipboard.writeText(promptIA(q));toast('Copiado. Pégalo en tu IA')}catch{$('#y-r').value=promptIA(q);$('#y-r').select();$('#y-e').textContent='Copia a mano el texto del recuadro y luego bórralo.'}};
 $('#y-g').onclick=()=>{const r=saca($('#y-r').value);if(!r||!r.mensaje&&!r.acciones){$('#y-e').textContent='Esa respuesta no tiene el formato que hace falta. Pega la respuesta entera, desde la primera llave hasta la última.';return}U.chat.push({r:'u',t:$('#y-q').value.trim()||'…'},{r:'a',t:String(r.mensaje||''),ac:leeAcc(r)});ls.s('chatborr','');ls.s('chat2',U.chat.slice(-20));d.close();chat(c);$('.msgs')?.lastElementChild.scrollIntoView({block:'nearest'})};d.showModal()}
// ---------- daño ----------
const frase=r=>{if(!r||!r.hi)return 'No le hace daño.';const c=r.ko||{};let n=c.n,p=c.chance;if(!n||!p||p<.0005){n=Math.ceil(100/r.hi);p=r.lo*n>=100?1:0}const g=n===1?'de 1 golpe':`de ${n} golpes`;if(n>8)return 'Apenas le hace daño.';return `Lo tumba ${g}${p>=1?' siempre':p>=.85?' casi siempre':p>=.6?' la mayoría de las veces':p>=.35?' la mitad de las veces':p>=.08?' algunas veces':p>0?' muy pocas veces':', con mucha suerte'}.`};
const VERE=r=>!r||!r.hi?'n':r.ko?.n===1?(r.ko.chance>=.85?'s':'m'):r.ko?.n===2?'m':'n';

const opCal=()=>[...(cur()?.mons||[]).map((x,i)=>({v:['t',i],mon:x.s,k:nk(nomx(x),'mio'),h:`${fx(x,38)}<span>${esc(nomx(x))}<small>De tu equipo</small></span>`})),...setsCaja().map((x,i)=>({v:['c',i],mon:x.s,k:nk(nomx(x),'mio caja'),h:`${fx(x,38)}<span>${esc(nomx(x))}<small>De Mi caja</small></span>`})),...opMon().map(o=>({...o,v:['p',o.v]}))];
const deCal=([k,s])=>k==='t'?supuesto(cur().mons[s]):k==='c'?supuesto(setsCaja()[s]):deMon(s);
// Los PS exactos de un lado: con menos del 100 %, los que de verdad enseñan ese porcentaje en el juego
const ajustaPS=(x,q)=>{const max=stat(forma(x,q.mg),x,0);return q.actual=Duelo.exactos(max,q.hp,q.actual)};
const lado=()=>({bo:[0,0,0,0,0,0],hp:100,st:'',mg:1});const HON=['flashfire','plus','minus','slowstart','stakeout','electromorphosis','supremeoverlord','analytic','windpower','cudchew'];
const CLIMA=[['','Ninguno'],['Sun','Sol'],['Rain','Lluvia'],['Sand','Arena'],['Snow','Nieve']],CAMPO=[['','Ninguno'],['Grassy','Hierba'],['Electric','Eléctrico'],['Psychic','Psíquico'],['Misty','Niebla']],EST=[['','Sano'],['brn','Quemado'],['par','Paralizado'],['psn','Envenenado'],['tox','Gravemente envenenado'],['slp','Dormido'],['frz','Congelado']];
const VEL={swiftswim:'Rain',chlorophyll:'Sun',sandrush:'Sand',slushrush:'Snow',surgesurfer:'Electric'};
const velo=(x,f,q)=>{const m=forma(x,q.mg),b=q.bo[5];let v=stat(m,x,5);v=Math.floor(b>=0?v*(2+b)/2:v*2/(2-b));const h=ha(x,q.mg);let z=1;if(VEL[h]&&(VEL[h]===f.w||VEL[h]===f.t)||h==='unburden'&&q.un)z*=2;if(h==='quickfeet'&&q.st)z*=1.5;if(x.i==='choicescarf')z*=1.5;if(x.i==='ironball')z/=2;if(h==='slowstart'&&!q.ab)z/=2;if(q.tw)z*=2;v=Math.ceil(v*z-.5);if(q.st==='par'&&h!=='quickfeet')v=Math.floor(v/2);return v};
const tj=(k,t,on,at='data-g')=>`<button class="tg" ${at}="${k}" aria-pressed="${!!on}">${t}</button>`;
// Tarjeta de cada Pokémon con sus seis estadísticas editables a la vista.
const SUBE=[6,5,4,3,2,1,0,-1,-2,-3,-4,-5,-6];const KC=['PS','Atq.','Def.','At.E.','Df.E.','Vel.'];
function filaStat(z,k,x,m,q,clave){
 const n=KE[k],v=x.p[k];
 return `<div class="st3${clave?' clave':''}">
 <label for="pt-${z}${k}"><span class="lg">${n}</span><span class="ct" aria-hidden="true">${LG==="es"?KC[k]:["HP","Atk","Def","SpA","SpD","Spe"][k]}</span><b id="stat-${z}${k}">${stat(m,x,k)}</b>${marcaNaturaleza(x,k)}</label>
 ${k?`<select data-bo="${z}${k}" aria-label="Subidas o bajadas de ${V_(n)}" class="${q.bo[k]>0?'mas':q.bo[k]<0?'menos':''}">${SUBE.map(s=>`<option value="${s}"${q.bo[k]===s?' selected':''}>${s>0?'+'+s:s===0?'±0':s}</option>`).join('')}</select>`:'<span class="sinSube"></span>'}
 ${flechaPt('data-paso',z+k+',-1',n,-1)}<input id="pt-${z}${k}" type="range" min="0" max="32" step="1" value="${v}" data-puntos="${z}${k}" style="--v:${v/32*100}%" aria-label="Puntos de ${V_(n)} de ${V_(esc(m.e))}">${flechaPt('data-paso',z+k+',1',n,1)}
 <output id="pts-${z}${k}" aria-hidden="true">${v}</output></div>`
}
// Al arrastrar tampoco se pasa de 66: la barra se para donde se acaban los puntos. Va antes que el aviso de cada modo
for(const t of ['input','change'])document.addEventListener(t,e=>{
 const b=e.target;if(!b.dataset?.puntos)return;
 const otras=$$('[data-puntos]',b.closest('.stats3')).reduce((a,x)=>a+(x===b?0:+x.value),0),tope=Math.max(0,66-otras);
 if(+b.value>tope)b.value=tope
},true);
// Las flechas mueven la barra y avisan igual que al arrastrarla: así sirven en todos los modos de la calculadora
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-paso]');if(!b)return;
 const [id,d]=b.dataset.paso.split(','),barra=$('#pt-'+id),n=+barra.value+ +d;
 const suma=$$('[data-puntos]',b.closest('.stats3')).reduce((a,x)=>a+ +x.value,0);
 if(n<0||n>32||d>0&&suma>=66)return;
 barra.value=n;barra.dispatchEvent(new Event('input'));barra.dispatchEvent(new Event('change'));
 $('[data-paso="'+b.dataset.paso+'"]')?.focus({preventScroll:true})
});
// Botón de la tarjeta: se enciende con un toque y se apaga con otro
const cx2=(id,t,on)=>`<button class="co2" data-cx="${id}" data-n="${esc(t)}" aria-pressed="${!!on}">${esc(t)}</button>`;
const PANT=[['rf','Reflejo'],['lz','Pantalla de Luz'],['av','Velo Aurora']];
// Botones de habilidad de un lado: las posibles, la mega y su efecto cuando hay que activarlo
function habilidades2(z,q){
 const x=U[z],mg=mega(x.s,x.i),h=ha(x,q.mg),L=mg&&q.mg?[mg.a[0]]:P[x.s].a;
 return L.map(a=>cx2(z+'a:'+a,hab(a),h===a)).join('')+(mg?cx2(z+'m:','Megaevolución',q.mg):'')+(h==='intimidate'?cx2(z+'q:it','Aplicar Intimidación al rival',q.it):HON.includes(h)?cx2(z+'q:ab',h==='slowstart'?'Inicio Lento terminado':'Habilidad activada',q.ab):'')
}
// Sets a un toque: los más usados de ese Pokémon y los que tengas en Mi caja
const listaRapida=s=>[...(S[s]?.s||[]).map(o=>({x:aSet(s,o),pc:o.pc})),...setsCaja().filter(x=>x.s===s).map(x=>({x:limpio(x),mio:1}))];
const firmaSet=x=>JSON.stringify([x.i,x.a,x.n,[...x.m].filter(Boolean).sort(),x.p]);
function setRapido(x,z){
 const L=listaRapida(x.s);if(!L.length)return '';
 const f=firmaSet(limpio(x)),on=L.findIndex(o=>firmaSet(o.x)===f);
 return `<label class="setRap"><span class="sr">Set</span><select data-setr="${z}" aria-label="Set de ${V_(esc(nomx(x)))}">${on<0?`<option value="" selected>${esc(tr('Set a tu gusto'))}</option>`:''}${L.map((o,i)=>`<option value="${i}"${i===on?' selected':''} data-nt>${esc((o.mio?tr('Mi caja')+' · ':'')+obj(o.x.i)+' · '+NT[o.x.n][0]+' · '+o.x.p.join('/')+(o.pc?' · '+o.pc+' %':''))}</option>`).join('')}</select></label>`
}
function cabeceraPS(z,q,rol){
 const x=U[z],m=forma(x,q.mg);
 return `<article class="ladoPS box" data-suelta="${z}"><small class="rol">${rol}</small>
 <div class="nombrePS">${ficha(m,48,!!m.of)}<div><h3 data-nt>${esc(m.e)}</h3><small>${imO(x.i)}${esc(obj(x.i)||'Sin objeto')}</small></div></div>${setRapido(x,z)}
 <div class="botPS"><button data-c="${z}">Cambiar</button><button data-ed="${z}">Editar set</button></div></article>`
}
function tarjetasPS(z,q,rol,clave=[]){
 const x=U[z],m=forma(x,q.mg),total=stat(m,x,0),ps=ajustaPS(x,q);
 return `<article class="ladoPS box" data-lado="${z}"><div class="cabPS"><b data-nt>${esc(m.e)}</b><small class="suma" id="suma-${z}"></small></div>
 <label class="natDuelo">Naturaleza<span class="valorNat"><span aria-hidden="true">${esc(NT[x.n]?.[0]||NT.Hardy[0])}</span><select data-nat-duelo="${z}" aria-label="${esc(T_`Naturaleza de ${m.e}`)} · ${esc(tr(rol))}">${ntOrden().map(n=>`<option value="${n}"${n===(x.n||'Hardy')?' selected':''}>${esc(ntx(n))}</option>`).join('')}</select></span></label>
 <div class="stats3" role="group" aria-label="Estadísticas de ${V_(esc(m.e))}"><div class="st3Cab" aria-hidden="true"><span>Estadística</span><span>Subidas</span><span>Puntos (0–32)</span></div>${KE.map((_,k)=>filaStat(z,k,x,m,q,clave.includes(k))).join('')}</div>
 <div class="vidaNum"><b id="vida-${z}">${ps}/${total} PS</b><label>Vida <input type="number" min="1" max="100" inputmode="numeric" data-por="${z}" value="${q.hp}" aria-label="Vida en porcentaje de ${V_(esc(m.e))}"> %</label></div><div class="psEx" id="exactos-${z}" role="group"></div>
 <input class="vidaBar" aria-describedby="queda-${z}" type="range" min="1" max="100" value="${q.hp}" data-vida="${z}" aria-label="Vida de ${V_(esc(m.e))}">
 <span id="queda-${z}" class="restante"></span></article>`
}
function optimiza(ataca,f,k,o){
 const x=ataca?U.a:U.d;
 if(!k||D.moves[k].c==='-'){o.textContent='Elige un ataque que haga daño.';return}
 const fisico=D.moves[k].c==='P',defensa=fisico||['psyshock','psystrike','secretsword'].includes(k)?2:4;
 const eje=ataca?(k==='bodypress'?2:fisico?1:3):defensa;
 const y={...x,p:[...x.p]},resto=y.p.reduce((s,n,i)=>s+(i===eje||!ataca&&!i?0:n),0);
 const g=golpesDuelo(ladoDuelo(U.a,f.A),ladoDuelo(U.d,f.B),k,opg(f,true),1),crudo=golpe(U.a,U.d,k,opg(f,true),true);
 if(g&&!g.prob&&crudo?.h>=f.B.actual){const n=V_(g.por);o.textContent=ataca?n+' impide tumbarlo de un golpe con toda la vida.':'Ya aguanta ese golpe por '+n+', sin cambiar puntos.';return}
 const max=ataca?32:64,B={...f.B};
 for(let coste=0;coste<=max;coste++)for(let h=ataca?0:Math.max(0,coste-32);h<=(ataca?0:Math.min(coste,32));h++){
  if(!ataca)y.p[0]=h;
  y.p[eje]=coste-h;
  const ps=ajustaPS(ataca?U.d:y,B),r=golpe(ataca?y:U.a,ataca?U.d:y,k,{...opg(f,true),B},true);
  if(!r)continue;
  if(ataca?r.l>=ps:r.h<ps){
   const mover=Math.max(0,resto+coste-66);
   o.textContent=(ataca?'Para tumbarlo siempre':'Para sobrevivir al peor golpe')+' con '+mov(k)+': '+(ataca?'':h+' en PS y ')+(coste-h)+' en '+KE[eje].replace(/\.$/,'')+'. '+(ataca&&g?.cinta?'La Cinta Aguante aún puede salvarlo 1 de cada 10 veces. ':'')+(mover?'Quita '+mover+(mover===1?' punto':' puntos')+' de otras estadísticas para no pasar de 66.':'Cabe en los 66 puntos.');
   return
  }
 }
 o.textContent='Con este movimiento y este campo no se puede asegurar solo cambiando '+(ataca?KE[eje]:'PS y '+KE[eje]).replace(/\.$/,'')+'.'
}
// Uno de los dos lados, listo para simular golpes
const ladoDuelo=(x,o)=>{const max=stat(forma(x,o.mg),x,0);return {x,o,max,ps:o.actual??Duelo.exactos(max,o.hp),habilidad:ha(x,o.mg)}};
// Lo que salva a un Pokémon: Banda Aguante, Robustez y las Bayas que curan. Si ya está en la mitad o menos, la Baya se la comió antes
function salvavidas({x,max,ps,habilidad:h},rival,mr){
 const i=mr||h==='klutz'?'':x.i,cura=rival.habilidad==='unnerve'||ps*2<=max?0:i==='sitrusberry'?Math.floor(max/4):i==='oranberry'?10:0;
 return {nombre:obj(x.i),banda:i==='focussash',cinta:i==='focusband',robusto:h==='sturdy',baya:cura&&cura*(h==='ripen'?2:1)+(h==='cheekpouch'?Math.floor(max/3):0)}
}
const FRENA=/^(occa|passho|wacan|rindo|yache|chople|kebia|shuca|coba|payapa|tanga|charti|kasib|haban|colbur|babiri|chilan|roseli)berry$/;
// Un ataque con todo lo que hace en cada impacto, para Duelo.simula
function ataqueDuelo(a,d,k,campo){
 const f=campo;
 const m=new smogon.Move(G(),D.moves[k].n,{ability:D.abil[a.habilidad]?.n,item:D.items[a.x.i]?.n});
 const datos=golpe(a.x,d.x,k,campo);
 if(!datos)return null;
 const grupos=Duelo.tiradas(datos.danio),libre=a.habilidad==='magicguard';
 const toca=m.flags?.contact&&!libre&&a.habilidad!=='longreach'&&(f.mr||a.x.i!=='protectivepads')&&!(m.flags.punch&&!f.mr&&a.x.i==='punchingglove');
 const casco=!f.mr&&d.x.i==='rockyhelmet',piel=['roughskin','ironbarbs'].includes(d.habilidad);
 const ataques=['eruption','waterspout','dragonenergy','flail','reversal'].includes(k);
 const defensas=['superfang','hardpress','crushgrip','endeavor'].includes(k);
 const umbral=['overgrow','swarm','blaze','torrent'].includes(a.habilidad);
 const entero=['multiscale','shadowshield'].includes(d.habilidad);
 const rompe=/^(moldbreaker|teravolt|turboblaze)$/.test(a.habilidad),cache=new Map();
 function recalcula(origen,destino,mio,suyo){
  const id=(ataques||k==='endeavor'?origen:Number(umbral&&origen*3<=a.max))+':'+(defensas?destino:Number(entero&&destino===d.max))+':'+(mio?1:0)+(suyo?1:0);
  if(!cache.has(id)){
   const r=golpe(mio?{...a.x,i:''}:a.x,suyo?{...d.x,i:''}:d.x,k,{...campo,A:{...a.o,actual:origen},B:{...d.o,actual:destino}});
   cache.set(id,r?Duelo.tiradas(r.danio):grupos)
  }
  return cache.get(id)
 }
 const fraccion=par=>par?par[0]/par[1]:0;
 const drena=fraccion(m.drain),lodo=d.habilidad==='liquidooze';
 return {etiqueta:mov(k),grupos,lodo:lodo&&drena>0&&!libre,seguido:['outrage','petaldance','thrash','ragingfury'].includes(k),
  coste:!f.mr&&a.x.i==='lifeorb'&&!libre&&!(a.habilidad==='sheerforce'&&m.secondaries)?Math.floor(a.max/10):0,recalcula,quita:!!d.x.i&&!mega(d.x.s,d.x.i)&&(d.habilidad!=='stickyhold'||rompe)&&(k==='knockoff'||!a.x.i&&/^(thief|covet)$/.test(k)||/^(bugbite|pluck)$/.test(k)&&/berry$/.test(d.x.i)),perfora:rompe||/^(sunsteelstrike|moongeistbeam|photongeyser)$/.test(k),
  gasta:!f.mr&&FRENA.test(d.x.i)&&datos.h>0&&golpe(a.x,{...d.x,i:'leftovers'},k,campo)?.h!==datos.h,   // con otro objeto, no sin él: Desarme y Poltergeist también miran si lleva algo
 
  atraviesa:m.flags?.sound||a.habilidad==='infiltrator',
  contacto:toca?(casco?Math.floor(a.max/6):0)+(piel?Math.floor(a.max/8):0):0,
  drena:lodo?0:drena,retro:libre?0:lodo&&drena?drena:a.habilidad==='rockhead'?0:m.recoil?.[0]===33?1/3:fraccion(m.recoil)}
}
// Lo que gana o pierde uno de los dos al acabar cada turno, con las mismas reglas que usa la calculadora
function finTurno({x,o,max,habilidad:h},l,f){
 const m=forma(x,o.mg),n=V_(esc(m.e)),L=[],libre=h==='magicguard',it=f.mr||h==='klutz'?'':x.i,suelo=f.gr||it==='ironball'||!m.t.includes('Flying')&&!['levitate','eelevate'].includes(h)&&it!=='airballoon';
 const pon=(parte,signo,causa,roba)=>{const v=signo*Math.floor(max/parte);if(v)L.push({lado:l,v:()=>v,roba,causa,txt:n+(v<0?' pierde ':' recupera ')+Math.abs(v)+' PS al final de cada turno. Motivo: '+V_(tr(causa))+'.'})};
 if(f.w==='Sand'&&!libre&&!m.t.some(t=>['Rock','Ground','Steel'].includes(t))&&!['overcoat','sandforce','sandrush','sandveil'].includes(h)&&it!=='safetygoggles')pon(16,-1,'Arena');
 if(f.w==='Sun'&&['dryskin','solarpower'].includes(h))pon(8,-1,'Sol');
 if(f.w==='Rain'&&['dryskin','raindish'].includes(h))pon(h==='dryskin'?8:16,1,'Lluvia');
 if(f.w==='Snow'&&h==='icebody')pon(16,1,'Nieve');
 if(f.t==='Grassy'&&suelo)pon(16,1,'Campo de Hierba');
 if(it==='leftovers')pon(16,1,obj('leftovers'));
 if(o.se&&!libre)pon(8,-1,'Drenadoras',true);
 if(['psn','tox'].includes(o.st)&&h==='poisonheal')pon(8,1,hab(h));
 else if(!libre&&o.st==='psn')pon(8,-1,'Envenenado');
 else if(!libre&&o.st==='tox')L.push({lado:l,v:t=>-Math.floor(max*t/16),causa:'Envenenado',txt:n+' pierde más vida cada turno por el veneno: '+Math.floor(max/16)+' PS el primero, '+Math.floor(max/8)+' el segundo.'});
 else if(!libre&&o.st==='brn')pon(h==='heatproof'?32:16,-1,'Quemado');
 if(o.sc&&!libre)pon(m.t.some(t=>['Water','Steel'].includes(t))?8:16,-1,'Salazón');
 return L
}
// Repite un ataque hasta «n» veces sin contar lo que le pasa a quien pega. El final del turno sí cuenta para quien recibe
function golpesDuelo(a,d,k,f,n=8){
 const at=k&&ataqueDuelo(a,d,k,f);if(!at)return null;
 const sv=salvavidas(d,a,f.mr),entero=d.ps===d.max,firme=sv.robusto&&!at.perfora,fin=finTurno(d,1,f);
 // «por»: qué lo deja en pie. «ayuda»: si algo de lo que lleva cambia la cuenta
 return {...Duelo.cuenta(Duelo.simula([a.max,d.max],[a.ps,d.ps],0,Array(n).fill([soloDano(at),null]),fin,[{},sv])),por:firme?hab('sturdy'):sv.nombre,cinta:sv.cinta,ayuda:!!(entero&&(sv.banda||firme)||sv.baya||sv.cinta||at.gasta||at.quita||fin.length)}
}
const soloDano=at=>({...at,contacto:0,coste:0,retro:0,drena:0});
// Al girar el móvil, el resultado fijo vuelve a su alto natural
addEventListener('resize',()=>{const e=$('#respuesta2');if(e&&+e.dataset.w!==innerWidth)e.style.minHeight=''});
// Números de la tarjeta de un lado: vida, puntos y estadísticas. «g» es el golpe que recibe
function pintaLado(z,q,g,cambia){
 const x=U[z],m=forma(x,q.mg),max=stat(m,x,0),p=q.hp,ps=ajustaPS(x,q),iz=Math.max(0,ps-(g?.h||0)),de=Math.max(0,ps-(g?.l||0));
 $('#vida-'+z).textContent=ps+'/'+max+' PS';
 const barra=$('[data-vida="'+z+'"]');
 barra.value=p;barra.setAttribute('aria-valuetext',p+' %, '+ps+' de '+max+' PS');barra.style.setProperty('--queda',100*iz/max+'%');barra.style.setProperty('--antes',100*ps/max+'%');
 $('#queda-'+z).textContent=g?'Tras el golpe: '+iz+(iz!==de?'–'+de:'')+' PS':'';
 const suma=x.p.reduce((a,b)=>a+b,0),s=$('#suma-'+z);s.textContent=suma+'/66 puntos'+(suma>66?' · sobran '+(suma-66):'');s.classList.toggle('err',suma>66);
 KE.forEach((_,i)=>{$('#stat-'+z+i).textContent=stat(m,x,i);$('#pts-'+z+i).textContent=x.p[i];const e=$('#pt-'+z+i);e.value=x.p[i];e.style.setProperty('--v',x.p[i]/32*100+'%')});
 // El juego solo enseña el porcentaje: aquí se elige cuál de los PS posibles es
 const L=Duelo.posibles(max,p),ex=$('#exactos-'+z);
 const firma=p<100&&L.length>1?p+':'+L:'';
 // Solo se rehace si cambia la lista: al salir de la casilla de vida se repinta todo y el toque no debe perderse
 if((ex.dataset.f||'')!==firma){ex.dataset.f=firma;ex.innerHTML=firma?`<small>${p} % en pantalla puede ser:</small>${L.map(n=>`<button data-ex="${n}">${n} PS</button>`).join('')}`:''}
 $$('[data-ex]',ex).forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.ex===ps);b.onclick=()=>{q.actual=+b.dataset.ex;cambia()}})
}
function enlazaDuelo(f,re){
 const c=$('#da'),q=z=>z==='a'?f.A:f.B;
 const formaNum=n=>n.toLocaleString(loc(),{minimumFractionDigits:1,maximumFractionDigits:1});
 for(const sel of $$('[data-nat-duelo]',c))sel.onchange=()=>{
  const z=sel.dataset.natDuelo;
  U[z]={...U[z],n:sel.value,sc:U[z].sc?.replace('n','')};U.consulta=false;
  re();$('[data-nat-duelo="'+z+'"]').focus({preventScroll:true})
 };
 const panel=$('#acumulado');
 const clave=JSON.stringify([U.a.s,U.d.s]);
 if(f.secuencia?.clave!==clave)f.secuencia={clave,plan:[['',''],['',''],['',''],['','']],sub:false,editar:false};
 function acumulado(){
  import('./turnos.js?v=5').then(({montar})=>{
   if(!panel.isConnected)return;
   const lados=['a','d'].map(z=>({...ladoDuelo(U[z],q(z)),hp:q(z).hp,movs:U[z].m.filter(k=>D.moves[k]&&D.moves[k].c!=='-')}));

   const fin=[0,1].flatMap(l=>finTurno(lados[l],l,f));
   const crear=(k,l)=>ataqueDuelo(lados[l],lados[1-l],k,opg(f,!l));
   montar(panel,{lados,objetos:[salvavidas(lados[0],lados[1],f.mr),salvavidas(lados[1],lados[0],f.mr)],seleccion:lados[0].movs.includes(U.a.m[U.mv])?U.a.m[U.mv]:null,config:f.secuencia,crear,nombre:mov,esc,fin,activas:c._activo||[],V:V_,
    nombres:lados.map(l=>forma(l.x,l.o.mg).e),ord:n=>V_(LG==='es'?['','primero','segundo','tercero','cuarto','quinto','sexto','séptimo','octavo'][n]:String(n)),
    alResumir:(t,igual,s)=>{if(aguanta&&t)$('#golpes2').innerHTML='<span'+(igual&&!s?' class="rep2"':'')+'>'+(igual?s?'Contando el Sustituto:':'Si repite el golpe:':'Con los golpes que has elegido:')+'</span> <span'+(t[0]==='\u2063'?'':' class="min2"')+'>'+t+'</span>';firme();quieto?.();quieto=null}})
  }).catch(()=>{panel.textContent='No se pudo calcular la secuencia. Vuelve a cargar la página.'})
 }
 let aguanta=false,cambio=f.cambio,quieto=f.quieto;f.cambio=f.quieto=null;
 // El resultado fijo puede crecer, pero no encoge mientras se edita: así nada salta bajo el dedo
 function firme(){const e=$('#respuesta2');if(!e)return;if(f.alto?.w!==innerWidth){f.alto={w:innerWidth,h:0};e.style.minHeight=''}e.dataset.w=innerWidth;f.alto.h=Math.max(f.alto.h,e.offsetHeight);e.style.minHeight=f.alto.h+'px'}
 const golpesTxt=n=>n===1?'1 golpe':n+' golpes';
 function actualiza(){
  ajustaPS(U.a,f.A);ajustaPS(U.d,f.B);acumulado();
  const R=U.a.m.map(k=>golpe(U.a,U.d,k,opg(f,true))),r=R[U.mv],k=U.a.m[U.mv],estado=!k||D.moves[k]?.c==='-';
  const ps=f.B.actual,real=r&&!estado&&!r.na?golpesDuelo(ladoDuelo(U.a,f.A),ladoDuelo(U.d,f.B),k,opg(f,true)):null;
  for(const z of ['a','d'])pintaLado(z,q(z),z==='d'&&real?{l:ps-real.de,h:ps-real.iz}:null,actualiza);
  $$('[data-mk]',c).forEach(b=>{const g=R[b.dataset.mk];b.querySelector('.potencia-mov').textContent=potDano(U.a.m[b.dataset.mk],g);b.querySelector('output').textContent=g?.na?'—':g?formaNum(g.lo)+'–'+formaNum(g.hi)+' %':D.moves[U.a.m[b.dataset.mk]].c==='-'?'Estado':'Pendiente'});
  // Veredicto: KO o aguanta, en cuántos golpes y barra de vida del que recibe.
  const mD=forma(U.d,f.B.mg),maxD=stat(mD,U.d,0),prob=real?real.prob:null;
  let t,sub='',cl='n';aguanta=!!real&&r.h>0&&!prob;
  if(estado){t='Movimiento de estado: no hace daño directo.'}
  else if(!r){t='No hay cálculo disponible para este ataque.'}
  else if(r.na){t=textoNa(k)}
  else if(!r.h){t='No le hace daño.'}
  else if(prob===100){t='KO de un golpe, seguro.';cl='s';if(r.l>ps&&!real.uso)sub='Le sobran al menos '+(r.l-ps)+' PS de daño.'}
  else if(prob){t='Puede tumbarlo de un golpe: '+Duelo.porcentaje(prob).replace(/ %/,'\u00a0%')+'.';cl='m';sub=real.seguro===1?'Si aguanta, cae al final del turno.':real.seguro<9?'Seguro en '+golpesTxt(real.seguro)+'.':''}
  else{const {iz,de,puede,seguro}=real;t=iz===1&&de===1&&r.h>=ps?'Aguanta con 1 PS por '+V_(real.por)+'.':'Aguanta el golpe. Le quedan '+iz+(iz!==de?'–'+de:'')+' PS.';sub=seguro===1?'Cae al final del turno.':puede===1?'Puede caer al final del turno.':puede>8?'Apenas le hace daño: necesita muchos golpes.':puede===seguro?'KO seguro en '+golpesTxt(puede)+'.':seguro>8?'KO en '+golpesTxt(puede)+' con buenas tiradas.':'KO en '+golpesTxt(puede)+' con buenas tiradas; seguro en '+seguro+'.'}
  // Qué ha cambiado con el último botón de la tarjeta
  const da=x=>V_(x.l===x.h?x.l+' PS':x.l+'–'+x.h+' PS'),ca=cambio&&r&&!estado?cambio:null;cambio=null;
  $('#cambio2').textContent=ca?ca.l===r.l&&ca.h===r.h?V_(tr(ca.t))+' no cambia el daño de este golpe.':(ca.on?'Con ':'Sin ')+V_(tr(ca.t))+': antes '+da(ca)+', ahora '+da(r)+'.':'';
  $('#frase2').textContent=t;$('#golpes2').textContent=sub;$('#respuesta2').className='box resu '+cl;
  const iz=real?real.iz:ps,de=real?real.de:ps,bar=$('#barra2');
  bar.style.setProperty('--v2min',100*iz/maxD+'%');bar.style.setProperty('--v2max',100*de/maxD+'%');bar.style.setProperty('--v2antes',100*ps/maxD+'%');
  $('#quedan2').textContent='Tras el golpe: '+(de===0?'0':iz+(iz!==de?'–'+de:''))+' / '+maxD+' PS';
  $('#koValor').textContent=prob===null?'':'KO de un golpe: '+Duelo.porcentaje(prob);
  $('#rango2').textContent=r&&!estado?r.l+'–'+r.h+' PS · '+formaNum(r.lo)+'–'+formaNum(r.hi)+' % de la vida total'+(real?.uso?' · Cuenta: '+V_(obj(U.d.i)):''):'';
  const grupos=Duelo.tiradas(r?.danio);
  $('#tiradas2').innerHTML=r?`<p><b>KO de un golpe: ${Duelo.porcentaje(prob)}</b> con ${ps} PS. Si acierta, sin contar daño posterior.</p>${grupos.map((g,i)=>`<p>${grupos.length>1?'Impacto '+(i+1)+' · ':''}${g.length===16?'16 tiradas':'Daño fijo'} en PS</p><div class="rolls">${g.map(v=>`<b class="${grupos.length===1&&prob&&v>=ps?'letal':''}">${v}</b>`).join('')}</div>`).join('')}`:'Elige un ataque que cause daño.';
  $('#d-o').textContent='';
  const a=velo(U.a,f,f.A),d=velo(U.d,f,f.B);
  $('#vel2').textContent=a===d?'Empate de velocidad: '+a:'Más rápido: '+forma(a>d?U.a:U.d,a>d?f.A.mg:f.B.mg).e+' · '+Math.max(a,d)+' frente a '+Math.min(a,d);
  firme()
 }
 actualiza();
 for(const b of $$('[data-vida],[data-por],[data-puntos]',c)){
  const z=b.dataset.vida||b.dataset.por||b.dataset.puntos[0];
  b.oninput=()=>{
   if(!b.value||!b.validity.valid)return;
   if(b.dataset.puntos)U[z].p[+b.dataset.puntos[1]]=+b.value;
   else {q(z).hp=+b.value;$('[data-por="'+z+'"]').value=b.value}
   actualiza()
  };
  b.onchange=()=>{if(b.value&&b.validity.valid)b.oninput();else b.value=b.dataset.puntos?U[z].p[+b.dataset.puntos[1]]:q(z).hp;
   if(U.pg?.dto)re()
  }
 }
 $('#d-ag').onclick=()=>optimiza(false,f,U.a.m[U.mv],$('#d-o'));
 $('#d-ko').onclick=()=>optimiza(true,f,U.a.m[U.mv],$('#d-o'));
 const form=$('#pregunta2'),entrada=$('#texto2'),aviso=$('#aviso2');
 form.onsubmit=e=>{
  e.preventDefault();const par=Duelo.pregunta(entrada.value,D.mons.filter(m=>!m.bo));
  if(!par?.every(Boolean)){aviso.textContent='No he reconocido los dos nombres. Prueba «Rillaboom tumba a Heatran».';return}
  [U.a,U.d]=par.map(m=>deMon(m.of||m.n,m.st));
  U.pregunta=entrada.value;U.det='';U.f2=null;U.mv=null;U.consulta=true;re()
 };
 const Voz=window.SpeechRecognition||window.webkitSpeechRecognition,micro=$('#voz2');
 micro.onclick=()=>{
  if(!Voz){aviso.textContent='Este navegador no tiene reconocimiento de voz. Usa el micrófono del teclado o escribe la pregunta.';return}
  const v=new Voz();v.lang=loc();micro.disabled=true;aviso.textContent='Te escucho…';
  v.onresult=e=>{if(form.isConnected){entrada.value=e.results[0][0].transcript;form.requestSubmit()}};
  v.onerror=()=>aviso.textContent='No pude escuchar la pregunta. Comprueba el permiso del micrófono o escríbela.';
  v.onend=()=>micro.disabled=false;
  try{v.start()}catch{micro.disabled=false;aviso.textContent='No se pudo iniciar el micrófono.'}
 }
}

// ---------- campo y ayudas, para cualquier forma de calcular ----------
// LD: los lados que se enseñan, [letra, su estado, su nombre]. La letra «r» son los rivales a la vez: no tienen habilidad propia que elegir
const LADO={a:'A',b:'A2',d:'B',r:'R'};
const AYU=[['hh','Refuerzo'],['tw','Viento Afín'],['fg','Compiescolta']],SX=[['un','Liviano activado'],['ss','Alma Acerada'],['cg','Carga'],['pt','Truco Fuerza'],['sr','Trampa Rocas'],['se','Drenadoras'],['sc','Salazón'],['pr','Protección'],['cr','Golpe crítico']];
const SG=[['sg','Individuales'],['gr','Gravedad'],['fa','Aura Feérica'],['mr','Zona Mágica'],['wr','Zona Extraña']];
function campoDano(f,LD){
 const lados=LD.map(l=>l[1]),con=LD.filter(l=>l[0]!=='r');
 const activo=[f.w&&CLIMA.find(o=>o[0]===f.w)?.[1],f.t&&'Campo '+CAMPO.find(o=>o[0]===f.t)?.[1],...lados.flatMap(q=>q.st?[EST.find(o=>o[0]===q.st)[1]]:[]),...[...PANT,...AYU,...SX].filter(o=>lados.some(q=>q[o[0]])).map(o=>o[1]),...SG.filter(o=>f[o[0]]).map(o=>o[1])].filter(Boolean);
 // Pestañitas: cada una enseña lo elegido sin abrirla y guarda sus botones en un panel propio
 const doble=(fn,L=LD)=>'<div class="pan2">'+L.map(([z,q,n])=>`<div class="co2g" role="group" aria-label="${n}"><b data-nt>${n}</b><div>${fn(z,q)}</div></div>`).join('')+'</div>';
 const uno=(g,L)=>`<div class="co2g campo3"><div>${L.slice(1).map(([k,x])=>cx2(g+':'+k,x,f[g]===k)).join('')}</div></div>`,tiene=L=>LD.flatMap(([,q,n])=>L.filter(o=>q[o[0]]).map(o=>[o[1],n])),nombra=(L,v)=>L.filter(o=>o[0]&&o[0]===v).map(o=>[o[1]]);
 const numero=(z,q,at,k,t)=>`<label>${t}<select id="d-${z}${k}" data-${at}="${z}">${[0,1,2,3].map(n=>`<option${(q[at]||0)===n?' selected':''}>${n}</option>`).join('')}</select></label>`;
 const OP=[
  ['es','Estado',LD.flatMap(([,q,n])=>nombra(EST,q.st).map(o=>[o[0],n])),doble((z,q)=>EST.slice(1).map(([k,t])=>cx2(z+'s:'+k,t,q.st===k)).join('')),'Ninguno'],
  ['pa','Pantallas',tiene(PANT),doble((z,q)=>PANT.map(([k,t])=>cx2(z+'q:'+k,t,q[k])).join('')),'Ninguna'],
  ['cl','Clima',nombra(CLIMA,f.w),uno('w',CLIMA),'Ninguno'],
  ['ca','Campo',nombra(CAMPO,f.t),uno('t',CAMPO),'Ninguno'],
  ['ha','Habilidades',con.map(([z,q,n])=>{const h=ha(U[z],q.mg);return [h==='noability'?'Ninguna':hab(h),n,h==='intimidate'&&q.it||HON.includes(h)&&q.ab]}),doble(habilidades2,con),'Ninguna'],
  ['ay','Viento Afín y Refuerzo',tiene(AYU),doble((z,q)=>AYU.map(([k,t])=>cx2(z+'q:'+k,t,q[k])).join('')),'Ninguno'],
  ['ma','Más opciones',[...SG.filter(o=>f[o[0]]).map(o=>[o[1]]),...tiene(SX),...LD.flatMap(([,q,n])=>[q.pu&&['Púas',n,0,q.pu],q.ca&&['Compañeros debilitados',n,0,q.ca]].filter(Boolean))],
   `<div class="co2g"><div>${SG.map(([k,t])=>cx2('g:'+k,t,f[k])).join('')}</div></div>`+doble((z,q)=>SX.map(([k,t])=>cx2(z+'q:'+k,t,q[k])).join('')+numero(z,q,'pu','p','Púas')+numero(z,q,'ca','k','Compañeros debilitados')),'Ninguna']];
 const elegido=(L,nada)=>L.length?L.map(([t,n,si,num])=>`<span class="eleg2"><span>${esc(t)}</span>${num?' '+num:''}${si?' ✓':''}${n?` <small data-nt>(${n})</small>`:''}</span>`).join(' · '):`<span class="eleg2"><span>${nada}</span></span>`;
 const opciones2=`<div class="ops2"><div class="pes2">${OP.map(([id,t,L,,nada])=>`<button class="op2${L.length&&id!=='ha'?' puesto':''}" data-op="${id}" aria-expanded="${U.op2===id}" aria-controls="op2-${id}"><b><span>${t}</span>:</b> <span>${elegido(L,nada)}</span></button>`).join('')}</div>${OP.map(([id,t,,h])=>`<div class="panel2" id="op2-${id}" role="group" aria-label="${t}"${U.op2===id?'':' hidden'}>${h}</div>`).join('')}</div>`;
 return {html:opciones2,activo}
}
// Botones y listas comunes a todas las formas de calcular
function enlazaCampo(c,f,re){
 const q=z=>f[LADO[z]],on=(s,fn)=>$$(`[data-${s}]`,c).forEach(b=>fn(b,b.dataset[s]));
 const olvida=z=>{if(z==='a'&&U.muchos)U.muchos.mv=-1};   // el ataque elegido era del Pokémon o del set de antes
 const cambiaMon=(z,x)=>{olvida(z);U.consulta=false;U[z]=x;U[z==='b'?'mb':'mv']=null;f[LADO[z]]=lado();re()};
 on('c',(b,v)=>b.onclick=()=>elige('Elige Pokémon',opCal(),o=>cambiaMon(v,deCal(o))));
 on('ed',(b,v)=>b.onclick=()=>editor(U[v].a==='noability'?{...U[v],a:q(v).a0||''}:U[v],y=>{U[v]=y;re()},0,1));
 on('setr',(b,v)=>b.onchange=()=>{const o=listaRapida(U[v].s)[b.value];if(!o)return;olvida(v);U.consulta=false;U[v]={...o.x};U[v==='b'?'mb':'mv']=null;re();$(`[data-setr="${v}"]`)?.focus({preventScroll:true})});
 on('bo',(b,v)=>b.onchange=()=>{q(v[0]).bo[+v[1]]=+b.value;re()});
 const suyo=b=>f[LADO[b.closest('[data-pote]')?.dataset.pote||'a']];
 on('potencia',(b,campo)=>b.onchange=()=>{const o=suyo(b);
  if(b.value==='')delete o[campo];else o[campo]=+b.value;
  re();$('[data-potencia]')?.focus({preventScroll:true})
 });
 on('paliza',(b,i)=>b.onchange=()=>{(suyo(b).paliza??=[])[i]=b.value;re()});
 on('hi',(b,v)=>b.onchange=()=>{q(v).hi=+b.value;re()});on('pu',(b,v)=>b.onchange=()=>{q(v).pu=+b.value;re()});on('ca',(b,v)=>b.onchange=()=>{q(v).ca=+b.value;re()});
 on('op',(b,v)=>b.onclick=()=>{U.op2=U.op2===v?'':v;$$('[data-op]',c).forEach(e=>{const si=e.dataset.op===U.op2;e.setAttribute('aria-expanded',si);$('#op2-'+e.dataset.op).hidden=!si})});
 on('cx',(b,v)=>b.onclick=()=>{
  const [w,k]=v.split(':'),o=q(w[0]),z=w[0],u=w[1],sitio=b.getBoundingClientRect().top;
  // El botón se queda bajo el dedo aunque el resultado cambie de alto
  const quieto=f.quieto=()=>{const n=$(`[data-cx="${v}"]`);if(n)scrollBy({top:n.getBoundingClientRect().top-sitio,behavior:'instant'})};
  const antes=modoDano()==='uno'&&golpe(U.a,U.d,U.a.m[U.mv],opg(f,true));f.cambio=antes&&{t:b.dataset.n,on:b.getAttribute('aria-pressed')!=='true',l:antes.l,h:antes.h};
  if(w==='w'||w==='t')f[w]=f[w]===k?'':k;
  else if(w==='g')f[k]=f[k]?0:1;
  else if(u==='s')o.st=o.st===k?'':k;
  else if(u==='q')o[k]=o[k]?0:1;
  else if(u==='m')o.mg=o.mg?0:1;
  else if(b.getAttribute('aria-pressed')!=='true')U[z]={...U[z],a:P[U[z].s].a.includes(k)?k:o.a0||''};
  else{o.a0=U[z].a;U[z]={...U[z],a:'noability'}}
  if(modoDano()!=='uno')f.quieto=null;
  re();$(`[data-cx="${v}"]`)?.focus({preventScroll:true});quieto()});
 DanoModos.mios.enlaza(c,kDano(),cambiaMon,re)
}
const kDano=()=>({$,$$,U,D,P,M,NT,KE,TY,LADO,ls,clave:clave4,cur,teams,favCom5,nomx,nom,fx,ficha,forma,esc,V_,tr,tag,mov,mvI,obj,obI,imO,stat,velo,golpe,opg,opCal,opMon,deCal,deMon,limpio,supuesto,completaSet,elegido4,elige,editor,lado,ajustaPS,ladoDuelo,ataqueDuelo,finTurno,soloDano,salvavidas,golpesDuelo,setsCaja,guardaEnCaja,miCaja4,sdTxt,leeSD,toast,copia,pleg,potDano,ajustePotencia,MULTI,campoDano,enlazaCampo,enlazaDuelo,cabeceraPS,tarjetasPS,pintaLado,dano,nk,alPorta});
// Cómo quieres calcular: se recuerda en este navegador
const modoDano=()=>U.modoD??=DanoModos.vale(ls.g('modoDano','uno'));
const cabDano=()=>`<div class="row cab2"><h2 class="x">Calculadora de daño</h2><button id="d-re">Reiniciar</button><button id="d-ia7">Preguntar a la IA</button></div>${DanoModos.selector(modoDano())}`;
const textosArchivo={
 "es": [
  "Guardar cálculo",
  "Nombre",
  "Guardar",
  "Abrir",
  "Borrar",
  "Solo en este navegador",
  "No se pudo completar la operación",
  "Catálogos y reglamentos",
  "Movimientos",
  "Habilidades",
  "Objetos",
  "Estados",
  "Temporadas",
  "Buscar",
  "Potencia",
  "Precisión",
  "Uso por Pokémon en torneos",
  "Sin datos",
  "Pokémon permitidos",
  "Ver más",
  "Físico",
  "Especial",
  "Estado",
  "Quemadura: pierde vida cada turno y suele hacer menos daño físico.",
  "Parálisis: reduce la velocidad a la mitad y a veces impide actuar.",
  "Sueño: impide usar la mayoría de los movimientos durante unos turnos.",
  "Congelación: no puede actuar hasta que se descongele.",
  "Envenenamiento: pierde vida cada turno y, si es grave, cada vez pierde más.",
  "Confusión: durante unos turnos puede golpearse en vez de atacar."
 ],
 "en": [
  "Save calculation",
  "Name",
  "Save",
  "Open",
  "Delete",
  "Only in this browser",
  "Could not complete the action",
  "Catalogues and rules",
  "Moves",
  "Abilities",
  "Items",
  "Conditions",
  "Seasons",
  "Search",
  "Power",
  "Accuracy",
  "Tournament usage by Pokémon",
  "No data",
  "Eligible Pokémon",
  "Show more",
  "Physical",
  "Special",
  "Status",
  "Burn: loses HP each turn and usually deals less physical damage.",
  "Paralysis: halves Speed and can prevent action.",
  "Sleep: blocks most moves for a few turns.",
  "Freeze: prevents action until the Pokémon thaws.",
  "Poison: loses HP each turn, with increasing damage if badly poisoned.",
  "Confusion: may hit itself instead of attacking for a few turns."
 ],
 "fr": [
  "Enregistrer le calcul",
  "Nom",
  "Enregistrer",
  "Ouvrir",
  "Supprimer",
  "Dans ce navigateur uniquement",
  "Échec de l’opération",
  "Catalogues et règles",
  "Capacités",
  "Talents",
  "Objets",
  "Altérations",
  "Saisons",
  "Rechercher",
  "Puissance",
  "Précision",
  "Utilisation par Pokémon en tournoi",
  "Aucune donnée",
  "Pokémon autorisés",
  "Voir plus",
  "Physique",
  "Spéciale",
  "Statut",
  "Brûlure : perd des PV chaque tour et inflige généralement moins de dégâts physiques.",
  "Paralysie : divise la Vitesse par deux et peut empêcher d’agir.",
  "Sommeil : bloque la plupart des capacités pendant quelques tours.",
  "Gel : empêche d’agir jusqu’au dégel.",
  "Poison : perd des PV chaque tour, de plus en plus en cas de poison grave.",
  "Confusion : risque de se frapper au lieu d’attaquer pendant quelques tours."
 ],
 "de": [
  "Berechnung speichern",
  "Name",
  "Speichern",
  "Öffnen",
  "Löschen",
  "Nur in diesem Browser",
  "Vorgang fehlgeschlagen",
  "Verzeichnisse und Regeln",
  "Attacken",
  "Fähigkeiten",
  "Items",
  "Statusprobleme",
  "Saisons",
  "Suchen",
  "Stärke",
  "Genauigkeit",
  "Turniereinsatz je Pokémon",
  "Keine Daten",
  "Zugelassene Pokémon",
  "Mehr anzeigen",
  "Physisch",
  "Speziell",
  "Status",
  "Verbrennung kostet jede Runde KP und schwächt meist physische Angriffe.",
  "Paralyse halbiert die Initiative und kann Aktionen verhindern.",
  "Schlaf blockiert die meisten Attacken für einige Runden.",
  "Vereisung verhindert Aktionen bis zum Auftauen.",
  "Vergiftung kostet jede Runde KP, bei schwerer Vergiftung immer mehr.",
  "Bei Verwirrung kann sich das Pokémon einige Runden lang selbst treffen."
 ],
 "it": [
  "Salva calcolo",
  "Nome",
  "Salva",
  "Apri",
  "Elimina",
  "Solo in questo browser",
  "Operazione non riuscita",
  "Cataloghi e regole",
  "Mosse",
  "Abilità",
  "Strumenti",
  "Stati",
  "Stagioni",
  "Cerca",
  "Potenza",
  "Precisione",
  "Uso per Pokémon nei tornei",
  "Nessun dato",
  "Pokémon ammessi",
  "Mostra altro",
  "Fisica",
  "Speciale",
  "Stato",
  "Scottatura: perde PS ogni turno e di solito infligge meno danni fisici.",
  "Paralisi: dimezza la Velocità e può impedire di agire.",
  "Sonno: blocca quasi tutte le mosse per qualche turno.",
  "Congelamento: impedisce di agire fino allo scongelamento.",
  "Avvelenamento: perde PS ogni turno, sempre di più se è grave.",
  "Confusione: per alcuni turni può colpirsi invece di attaccare."
 ],
 "pt-BR": [
  "Salvar cálculo",
  "Nome",
  "Salvar",
  "Abrir",
  "Excluir",
  "Só neste navegador",
  "Não foi possível concluir",
  "Catálogos e regras",
  "Movimentos",
  "Habilidades",
  "Itens",
  "Condições",
  "Temporadas",
  "Buscar",
  "Poder",
  "Precisão",
  "Uso por Pokémon em torneios",
  "Sem dados",
  "Pokémon permitidos",
  "Ver mais",
  "Físico",
  "Especial",
  "Status",
  "Queimadura: perde PS a cada turno e costuma causar menos dano físico.",
  "Paralisia: reduz a Velocidade pela metade e pode impedir a ação.",
  "Sono: bloqueia a maioria dos movimentos por alguns turnos.",
  "Congelamento: impede a ação até descongelar.",
  "Envenenamento: perde PS a cada turno e, se for grave, perde cada vez mais.",
  "Confusão: por alguns turnos pode atingir a si mesmo em vez de atacar."
 ],
 "ja": [
  "計算を保存",
  "名前",
  "保存",
  "開く",
  "削除",
  "このブラウザのみ",
  "操作に失敗しました",
  "図鑑とルール",
  "わざ",
  "特性",
  "持ち物",
  "状態異常",
  "シーズン",
  "検索",
  "威力",
  "命中率",
  "大会でのポケモン別採用率",
  "データなし",
  "参加できるポケモン",
  "もっと見る",
  "物理",
  "特殊",
  "変化",
  "やけど：毎ターンHPが減り、通常は物理攻撃のダメージも減る。",
  "まひ：素早さが半分になり、動けないことがある。",
  "ねむり：数ターンの間、ほとんどの技が使えない。",
  "こおり：氷がとけるまで動けない。",
  "どく：毎ターンHPが減り、もうどくならダメージが増えていく。",
  "こんらん：数ターンの間、自分を攻撃することがある。"
 ],
 "ko": [
  "계산 저장",
  "이름",
  "저장",
  "열기",
  "삭제",
  "이 브라우저에만 저장",
  "작업 실패",
  "목록과 규칙",
  "기술",
  "특성",
  "도구",
  "상태 이상",
  "시즌",
  "검색",
  "위력",
  "명중률",
  "대회 포켓몬별 채용률",
  "데이터 없음",
  "참가 가능한 포켓몬",
  "더 보기",
  "물리",
  "특수",
  "변화",
  "화상은 매 턴 HP를 줄이고 보통 물리 공격의 피해량을 낮춥니다.",
  "마비는 스피드를 절반으로 낮추고 가끔 행동을 막습니다.",
  "잠들면 몇 턴 동안 대부분의 기술을 쓸 수 없습니다.",
  "얼면 녹을 때까지 행동할 수 없습니다.",
  "독은 매 턴 HP를 줄이며 맹독은 피해가 점점 커집니다.",
  "혼란에 빠지면 몇 턴 동안 자신을 공격할 수 있습니다."
 ],
 "zh-TW": [
  "儲存計算",
  "名稱",
  "儲存",
  "開啟",
  "刪除",
  "僅限此瀏覽器",
  "操作失敗",
  "圖鑑與規則",
  "招式",
  "特性",
  "道具",
  "異常狀態",
  "賽季",
  "搜尋",
  "威力",
  "命中率",
  "各寶可夢的賽事採用率",
  "無資料",
  "可參賽的寶可夢",
  "顯示更多",
  "物理",
  "特殊",
  "變化",
  "灼傷會每回合減少HP，通常也會降低物理攻擊造成的傷害。",
  "麻痺會讓速度減半，有時無法行動。",
  "睡眠時有幾回合無法使用大部分招式。",
  "冰凍時無法行動，直到解凍。",
  "中毒會每回合減少HP，劇毒的傷害還會逐漸增加。",
  "混亂時有幾回合可能會攻擊自己。"
 ]
}
function bloqueArchivo(c,titulo){
 const z=document.createElement('details')
 z.className='box archivo01'
 z.dataset.nt=''
 z.style.cssText='min-width:0;max-width:100%;overflow-wrap:anywhere;grid-column:1/-1'
 z.innerHTML='<summary style="cursor:pointer;font-weight:700;padding:6px 0">'+titulo+'</summary>'
 c.prepend(z)
 return z
}
function guardaArchivo(c,vel,leerEquipo=cur){
 const t=textosArchivo[LG]||textosArchivo.en
 const campos=vel?'reg8 propios8 mod8 solo8 torneos8 tr edita8':'a b d f2 mv mb muchos modoD det avanzada'
 const key='ec.calculos.1.'+(vel?'vel':'dano')
 const z=bloqueArchivo(c,t[0]);if(vel&&leerEquipo!==cur)z.dataset.restored=""
 z.insertAdjacentHTML('beforeend',`<small>${t[5]}</small><form class="row"><input style="min-width:0;flex:1" maxlength="64" required aria-label="${t[1]}" placeholder="${t[1]}"><button type="submit">${t[2]}</button></form><div></div><small role="status"></small>`)
 const form=z.querySelector('form'),input=form.querySelector('input'),lista=form.nextSibling
 const leer=()=>JSON.parse(localStorage.getItem(key)||'[]')
 const error=()=>lista.nextSibling.textContent=t[6]
 const filtros=['busca8','rep8','ef8','min8','max8']
 function pinta(){
  try{
   const rows=leer()
   lista.innerHTML=rows.map(({nombre})=>`<div class="row" style="margin-top:8px"><strong style="flex:1;min-width:5em">${esc(nombre)}</strong><button>${t[3]}</button><button>${t[4]}</button></div>`).join('')
   Array.from(lista.children).forEach((row,i)=>{
    const {id,nombre,datos,valores,equipo,detalle,extras}=rows[i]
    row.lastChild.onclick=()=>{
     if(!confirm(t[4]+' · '+nombre+'?'))return
     try{localStorage.setItem(key,JSON.stringify(leer().filter(x=>x.id!==id)));pinta()}catch{error()}
    }
    row.children[1].onclick=()=>{
     const keys=campos.split(' '),antes=keys.map(k=>U[k])
     try{
      if(!vel&&(!P[datos.a?.s]||!P[datos.d?.s]))throw Error()
      keys.forEach(k=>U[k]=datos[k])
      if(!vel){dano();return}
      tablas(()=>equipo)
      filtros.forEach((k,j)=>document.getElementById(k).value=valores[j])
      $('#busca8').dispatchEvent(new Event('input'))
      $('#rep8').closest('details').open=extras
      if(detalle)[...document.querySelectorAll('[data-v8]')].find(b=>b.dataset.v8===detalle)?.click()
     }catch{keys.forEach((k,j)=>U[k]=antes[j]);error()}
    }
   })
  }catch{error()}
 }
 z.ontoggle=()=>{if(z.open)pinta()}
 form.onsubmit=e=>{
  e.preventDefault()
  const nombre=input.value.trim()
  if(!nombre)return input.focus()
  try{
   const datos=Object.fromEntries(campos.split(' ').map(k=>[k,U[k]]))
   const valores=vel?filtros.map(k=>document.getElementById(k).value):[]
   const team=vel&&leerEquipo()
   const equipo=team?{reg:team.reg,mons:team.mons}:null
   const detalle=vel&&c.querySelector('[data-v8][aria-expanded=true]')?.dataset.v8
   const extras=vel&&$('#rep8').closest('details').open
   localStorage.setItem(key,JSON.stringify([{id:crypto.randomUUID(),nombre,datos,valores,equipo,detalle,extras},...leer()]))
   input.value='';lista.nextSibling.textContent='';pinta()
  }catch{error()}
 }
}
const temporadas01=[["Venusaur","Charizard","Blastoise","Beedrill","Pidgeot","Arbok","Pikachu","Raichu","Raichu-Alola","Clefable","Ninetales","Ninetales-Alola","Arcanine","Arcanine-Hisui","Politoed","Alakazam","Machamp","Victreebel","Slowbro","Slowbro-Galar","Slowking","Slowking-Galar","Gengar","Steelix","Rhyperior","Kangaskhan","Starmie","Mr. Rime","Scizor","Kleavor","Pinsir","Tauros","Tauros-Paldea-Combat","Tauros-Paldea-Blaze","Tauros-Paldea-Aqua","Gyarados","Ditto","Vaporeon","Jolteon","Flareon","Espeon","Umbreon","Leafeon","Glaceon","Sylveon","Aerodactyl","Snorlax","Dragonite","Meganium","Typhlosion","Typhlosion-Hisui","Feraligatr","Ariados","Ampharos","Azumarill","Farigiraf","Forretress","Gliscor","Heracross","Weavile","Sneasler","Mamoswine","Skarmory","Houndoom","Wyrdeer","Tyranitar","Pelipper","Gardevoir","Gallade","Sableye","Aggron","Medicham","Manectric","Roserade","Sharpedo","Camerupt","Torkoal","Altaria","Milotic","Castform","Banette","Chimecho","Absol","Glalie","Froslass","Torterra","Infernape","Empoleon","Luxray","Rampardos","Bastiodon","Lopunny","Spiritomb","Garchomp","Lucario","Hippowdon","Toxicroak","Abomasnow","Rotom","Rotom-Heat","Rotom-Wash","Rotom-Frost","Rotom-Fan","Rotom-Mow","Serperior","Emboar","Samurott","Samurott-Hisui","Watchog","Liepard","Simisage","Simisear","Simipour","Excadrill","Audino","Conkeldurr","Whimsicott","Basculegion","Basculegion-F","Krookodile","Cofagrigus","Runerigus","Garbodor","Zoroark","Zoroark-Hisui","Reuniclus","Vanilluxe","Emolga","Chandelure","Beartic","Stunfisk","Stunfisk-Galar","Golurk","Hydreigon","Volcarona","Chesnaught","Delphox","Greninja","Diggersby","Talonflame","Vivillon","Floette-Eternal","Florges","Pangoro","Furfrou","Meowstic","Aegislash","Aromatisse","Slurpuff","Clawitzer","Heliolisk","Tyrantrum","Aurorus","Hawlucha","Dedenne","Goodra","Goodra-Hisui","Klefki","Trevenant","Gourgeist","Gourgeist-Small","Gourgeist-Large","Gourgeist-Super","Avalugg","Avalugg-Hisui","Noivern","Decidueye","Decidueye-Hisui","Incineroar","Primarina","Toucannon","Crabominable","Lycanroc","Lycanroc-Midnight","Lycanroc-Dusk","Toxapex","Mudsdale","Araquanid","Salazzle","Tsareena","Oranguru","Passimian","Mimikyu","Drampa","Kommo-o","Corviknight","Flapple","Appletun","Sandaconda","Polteageist","Hatterene","Alcremie","Morpeko","Dragapult","Meowscarada","Skeledirge","Quaquaval","Espathra","Palafin","Scovillain","Bellibolt","Orthworm","Maushold","Garganacl","Glimmora","Tinkaton","Armarouge","Ceruledge","Kingambit","Sinistcha","Archaludon","Hydrapple"],["Vileplume","Qwilfish","Overqwil","Sceptile","Blaziken","Swampert","Mawile","Metagross","Staraptor","Musharna","Scolipede","Scrafty","Eelektross","Pyroar","Malamar","Barbaracle","Dragalge","Grimmsnarl","Falinks","Houndstone","Gholdengo","Annihilape"],["Wigglytuff","Persian","Persian-Alola","Perrserker","Farfetch’d","Sirfetch’d","Mr. Mime","Swalot","Salamence","Gogoat","Golisopod","Rillaboom","Cinderace","Inteleon","Thievul","Toxtricity","Toxtricity-Low-Key","Grapploct","Pincurchin","Indeedee","Indeedee-F","Arboliva","Baxcalibur","Pawmot","Squawkabilly","Squawkabilly-Blue","Squawkabilly-Yellow","Squawkabilly-White","Mabosstiff"],["Porygon-Z","Grumpig","Flygon","Zangoose","Seviper","Kecleon","Regirock","Regice","Registeel","Latias","Latios","Heatran","Regigigas","Cryogonal","Cobalion","Terrakion","Virizion","Greninja-Bond","Regieleki","Regidrago","Dondozo","Tatsugiri","Tatsugiri-Droopy","Tatsugiri-Stretchy","Flamigo","Grafaiai"]]
let ppArchivo
function catalogos01(c){
 const t=textosArchivo[LG]||textosArchivo.en
 const z=bloqueArchivo(c,t[7])
 z.insertAdjacentHTML('beforeend',`<div class="row" style="margin:10px 0">${t.slice(8,13).map(x=>'<button>'+x+'</button>').join('')}</div><input type="search" style="width:100%;font-size:16px" placeholder="${t[13]}" aria-label="${t[13]}"><div></div>`)
 const input=z.querySelector('input'),out=input.nextSibling,buttons=[...z.querySelectorAll('button')]
 let tipo=0,limite=12,pp={},abierto=false
 function ver(){
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===tipo))
  input.hidden=tipo===3
  const q=nk(input.value.trim())
  if(tipo===3){out.innerHTML=t.slice(23).map(s=>'<p>'+s+'</p>').join('');return}
  if(tipo===4){
   const fechas=['2026-04-08','2026-05-13','2026-06-17','2026-07-08','2026-08-05','2026-09-09','2026-10-07','2026-11-04','2026-12-02','2027-01-06']
   const links=['177501629259kmzbny','178066986988lmoqpm','178713870219xeaaio','179440087330payxlf']
   out.innerHTML=links.map((id,j)=>{
    const l=temporadas01.slice(0,j+1).flat().filter(s=>nk(nom(s),s).includes(q)).map(nom).sort((a,b)=>a.localeCompare(b,LG))
    return `<section style="margin:14px 0"><h3>M-${'ABCD'[j]}</h3>${[...'AABBBCCCD'].map((r,i)=>r==='ABCD'[j]?`<div>M-${i+1} · ${fechas[i]} – ${fechas[i+1]}</div>`:'').join('')}<details ${q?'open':''}><summary style="cursor:pointer;padding:9px 0">${t[18]} (${l.length})</summary>${l.map(esc).join(' · ')}</details><a target="_blank" rel="noopener" href="https://web-view.app.pokemonchampions.jp/battle/pages/events/rs${id}/en/pokemon.html">Pokémon Champions ↗</a></section>`
   }).reverse().join('');return
  }
  const grupo=['m','a','i'][tipo],items=[D.moves,D.abil,D.items][tipo]
  const filas=Object.entries(items).filter(([k,v])=>nk(v.e,v.n,k).includes(q)).sort((a,b)=>a[1].e.localeCompare(b[1].e,LG))
  out.innerHTML=filas.slice(0,limite).map(([k,v])=>{
   const usos=Object.entries(S).flatMap(([s,set])=>(set.u?.[grupo]||[]).filter(([id])=>id===k).map(([,p])=>[s,p])).sort((a,b)=>b[1]-a[1])
   const uso=([s,p])=>`<button data-mon01="${esc(s)}">${esc(nom(s))} · ${p}%</button>`
   return `<article style="border-top:1px solid var(--line);margin-top:12px;padding-top:12px"><h3>${esc(v.e)}</h3>
   ${tipo?'':`<div class="row">${tag(v.t)} ${t[v.c==='P'?20:v.c==='S'?21:22]} · ${t[14]} ${v.p||'—'} · ${t[15]} ${v.q?v.q+'%':'—'} · PP ${pp[k]?.[0]??'—'}</div>`}
   <p>${esc(v.d||t[17])}</p><small>${t[16]} · ${esc(window.SETS_FECHA||'')}</small>
   <div class="row">${usos.slice(0,3).map(uso).join('')||t[17]}</div>${usos.length>3?`<details><summary style="padding:10px 0;cursor:pointer">${t[19]} (+${usos.length-3})</summary><div class="row">${usos.slice(3).map(uso).join('')}</div></details>`:''}</article>`
  }).join('')||t[17]
  if(filas.length>limite){
   const b=document.createElement('button');b.textContent=t[19];b.onclick=()=>{limite+=12;ver()};out.append(b)
  }
 }
 out.onclick=e=>{
  const s=e.target.dataset.mon01
  if(!s||!P[s])return
  U.px=P[s].of||s;U.fx=null;U.pq='';tablas()
 }
 input.oninput=()=>{limite=12;ver()}
 buttons.forEach((b,i)=>b.onclick=()=>{tipo=i;input.value='';input.oninput()})
 z.ontoggle=()=>{
  if(!z.open||abierto)return
  abierto=true;ver()
  ;(ppArchivo??=fetch('juego/pp.json').then(r=>r.json())).then(data=>{pp=data;if(z.isConnected&&tipo===0)ver()}).catch(()=>{ppArchivo=null})
 }
}

function enlazaCab(c){
 guardaArchivo(c,false);
 const espacio=document.createElement('div');
 c.querySelector('.modosD').after(espacio);
 if(modoDano()==='uno')practica().then(m=>espacio.isConnected&&m.sets(espacio,{...contextoPractica(),...kDano()}));
 import('./avanzada.mjs?v=1').then(({abrir})=>{
  if(espacio.isConnected)abrir(espacio,{...kEquipo(),...kDano(),LG,ciclo,conEquipos,
   limpiaId,fichasDeId,guardaCo,copiaId,
   muestra:()=>MetaVista.resumen({M,sinIdRepetido,mega}).filas})
 }).catch(e=>console.error('Calculadora',e));
 $$('[data-modod]',c).forEach(b=>b.onclick=()=>{if(U.avanzada)U.avanzada.tab='';U.modoD=b.dataset.modod;ls.s('modoDano',U.modoD);dano();$(`[data-modod="${U.modoD}"]`).focus({preventScroll:true})});
 $('#d-ia7').onclick=()=>{U.desdeDano7=true;ir('ia')};
 $('#d-re').onclick=()=>{if(!confirm(Orden.t('reiniciar')))return;delete U.avanzada;Object.assign(U,{a:null,b:null,d:null,mv:null,mb:null,f2:null,det:'',pregunta:'',consulta:false});if(U.muchos)Object.assign(U.muchos,{mv:-1,sel:null,bo:null,q:''});const y=scrollY;dano();scrollTo(0,y)}
}

// La calculadora recuerda los dos Pokémon con sus puntos. Si no se ha tocado nada, sigue saliendo la pareja del día
let danoVisto='',danoLeido=false;const parDano=()=>JSON.stringify([U.a,U.d]);
function recuperaDano(){
 // Solo al abrir la página. Si luego se quedan vacíos es por «Reiniciar», que también olvida lo guardado
 if(danoLeido)return ls.quita('danoPar');
 danoLeido=true;
 const L=ls.g('danoPar',null),vale=new Set(opMon().map(o=>o.v)),hay=(o,k)=>Object.hasOwn(o,k);
 const bien=x=>vale.has(x?.s)&&Array.isArray(x.m)&&Array.isArray(x.p)&&x.p.length===6&&x.p.every(n=>Number.isInteger(n)&&n>=0&&n<=32);
 if(!Array.isArray(L)||L.length!==2||!L.every(bien))return;
 // Los datos pueden haber cambiado desde entonces: lo que ya no exista se queda sin poner
 [U.a,U.d]=L.map(x=>limpio({...x,i:hay(D.items,x.i)?x.i:'',a:P[x.s].a.includes(x.a)?x.a:'',m:x.m.map(k=>hay(D.moves,k)?k:'')}));danoVisto=parDano()
}
for(const e of ['pagehide','visibilitychange'])addEventListener(e,()=>{if((e==='pagehide'||document.hidden)&&U.a&&U.d&&parDano()!==danoVisto){danoVisto=parDano();ls.s('danoPar',[U.a,U.d])}});
function dano(){const c=$('#da');if(!U.a&&!U.d)recuperaDano();danoLeido=true;const nueva=!U.a;if(!U.a){U.a=deMon(opMon()[hoy*3%20].v)}if(!U.d)U.d=deMon(opMon().map(o=>o.v).filter(v=>v!==U.a.s)[(hoy*5+2)%20]);if(nueva)danoVisto=parDano();const f=U.f2??={w:'',t:'',A:lado(),B:lado()};f.A2??=lado();f.R??=lado();
 if(modoDano()!=='uno')return DanoModos.abre(c,f,kDano(),cabDano(),enlazaCab);
 ajustaPS(U.a,f.A);ajustaPS(U.d,f.B);
 const res=(z,o)=>{const a=U[z],d=U[o];return a.m.map(k=>golpe(a,d,k,opg(f,z==='a')))},RA=res('a','d'),RD=res('d','a');
 const va=velo(U.a,f,f.A),vd=velo(U.d,f,f.B);
 // Si algo le salva del golpe, manda la cuenta golpe a golpe
 const koLado=(z,k,r)=>{const o=z==='a'?'d':'a',g=r?.h&&golpesDuelo(ladoDuelo(U[z],f[LADO[z]]),ladoDuelo(U[o],f[LADO[o]]),k,opg(f,z==='a'));return g?.ayuda?DanoModos.textoKO(g):koTxt(r)};
 const fila=(z,r,k,i)=>{const v=D.moves[k];if(!v)return'';if(v.c==='-')return `<div class="dm"><span class="row"><span>${cati(v.c)} ${esc(mov(k))}${prioridades(k)} ${tag(v.t)}</span></span><small>${pot(k)}</small></div>`;const hi=r?.hi||0,lo=r?.lo||0,on=U.det===z+i;return `<button class="dm" data-dt="${z}${i}" aria-expanded="${on}"><span class="row"><span>${cati(v.c)} ${esc(mov(k))}${prioridades(k)} ${tag(v.t)}</span><b>${lo.toFixed(1)}–${hi.toFixed(1)}%</b></span><span class="bb" style="--k:var(--${lo>=100?'ok':'pri'})"><i style="width:${Math.min(100,hi)}%;opacity:.45"></i><i style="width:${Math.min(100,lo)}%"></i></span><small>${potDano(k,r)} · ${koLado(z,k,r)}</small></button>${on&&r?detalle(r,k,z):''}`};
 const detalle=(r,k,z)=>{const q=z==='a'?f.A:f.B,mh=MULTI[k];return `<div class="box dt"><p><b>${r.l}–${r.h}</b> de ${r.ps} PS</p>${r.rolls.length?`<small>${r.rolls.join(', ')}</small>`:''}${r.rc&&r.rc[1]?`<p>Se hace daño a sí mismo: ${r.rc.map(n=>n.toFixed(1)).join('–')}%</p>`:''}${r.cu&&r.cu[1]?`<p>Recupera: ${r.cu.map(n=>Math.round(n)).join('–')} PS</p>`:''}<div class="row">${tj(z,'Golpe crítico',q.cr,'data-cr')}${mh?`<label style="grid-auto-flow:column;align-items:center">Golpes<select id="d-hits" data-hi="${z}">${mh.map(n=>`<option${(q.hi||mh[mh.length-1])===n?' selected':''}>${n}</option>`).join('')}</select></label>`:''}</div></div>`};
 const blo=(z,t,R)=>`<div style="display:grid;gap:10px;align-content:start"><h3>${t}</h3>${R.map((r,i)=>fila(z,r,U[z].m[i],i)).join('')||'<p>Este Pokémon no tiene ataques elegidos. Pulsa Editar estadísticas y añade alguno.</p>'}</div>`;
 if(!(Number.isInteger(U.mv)&&U.mv>=0&&RA[U.mv]!==undefined&&U.a.m[U.mv])){const b=RA.map((r,i)=>[r?.hi||0,i]).sort((x,y)=>y[0]-x[0])[0];U.mv=b?b[1]:0}const r0=RA[U.mv],k0=U.a.m[U.mv],na=V_(esc(forma(U.a,f.A.mg).e)),nd=V_(esc(forma(U.d,f.B.mg).e)),hayA=U.a.m.some(Boolean);
 const impactos=MULTI[k0]?(f.A.hi?Math.min(f.A.hi,MULTI[k0].at(-1)):Duelo.tiradas(r0?.danio).length):0;
 const vk=D.moves[k0],dana=vk&&vk.c!=='-',fis=vk?.c==='P',claveA=dana?[k0==='bodypress'?2:fis?1:3]:[],claveD=dana?[0,fis||['psyshock','psystrike','secretsword'].includes(k0)?2:4]:[];
 const {html:opciones2,activo}=campoDano(f,[['a',f.A,na],['d',f.B,nd]]);
 c._activo=activo;
 const mini=(x,q,n)=>{const m=forma(x,q.mg);return `<span class="m2">${ficha(m,38,!!m.of)}<b data-nt>${n}</b></span>`};
 c.innerHTML=`${cabDano()}
 <div id="respuesta2" class="box resu"><div class="duo2">${mini(U.a,f.A,na)}<span class="con2">${k0?mvI(k0):'Sin ataque'}<span aria-hidden="true"> →</span></span>${mini(U.d,f.B,nd)}</div>
 <div class="dice2" role="status" aria-live="polite"><strong id="frase2"></strong><p id="golpes2"></p><p id="cambio2"></p><p id="rango2"></p></div>
 <div id="barra2" class="vida2Barra" aria-hidden="true"><i></i></div></div>
 <div class="vida2"><div class="vida2Lin"><span id="quedan2"></span><b id="koValor"></b></div>
 <div class="leyendaVida"><span><i aria-label="Verde" role="img"></i>Vida que conserva</span><span><i aria-label="Naranja" role="img"></i>Daño extra posible</span><span><i aria-label="Rojo" role="img"></i>Daño seguro</span></div></div>
 <div class="arena2">${tarjetasPS('a',f.A,'1 · Ataca',claveA)}${tarjetasPS('d',f.B,'2 · Recibe',claveD)}</div>
 <form id="pregunta2"><input id="texto2" type="search" maxlength="96" aria-label="Pregunta de daño" placeholder="¿Rillaboom tumba a Heatran?" value="${esc(U.pregunta||'')}"><button id="voz2" type="button" aria-label="Dictar pregunta">Voz</button><button class="go">Calcular</button></form>
 <small id="aviso2" role="status">${U.consulta?'La pregunta parte de sets de referencia y el ataque de mayor daño. Puedes ajustar el combate.':''}</small>
 <div class="mvs" role="group" aria-label="Movimiento">${U.a.m.map((k,i)=>k?`<button${D.moves[k].c==='-'?' class="estado"':''} data-mk="${i}" aria-pressed="${i===U.mv}"><b data-nt>${mvI(k)}</b><output></output><small>${tag(D.moves[k].t)} <span class="potencia-mov">${potDano(k,RA[i])}</span></small></button>`:'').join('')||'<p>Pulsa Editar set para elegir ataques.</p>'}</div>
 ${ajustePotencia(k0,f.A)}
 ${MULTI[k0]?`<label class="row">Impactos por turno · ${esc(mov(k0))}<select data-hi="a">${MULTI[k0].map(n=>`<option ${n===impactos?'selected':''}>${n}</option>`).join('')}</select></label>`:''}
 ${DanoModos.mios.html(kDano(),[['a','Ataca'],['d','Recibe']])}
 <div class="tarjeta2"><div class="arena2 cabeza2">${cabeceraPS('a',f.A,'1 · Ataca')}<button id="d-sw" aria-label="Intercambiar los dos Pokémon" title="Intercambiar los dos Pokémon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h18l-5-5M21 16H3l5 5"/></svg></button>${cabeceraPS('d',f.B,'2 · Recibe')}</div>
 ${opciones2}
 </div>
 <div class="box" id="acumulado" role="region" aria-label="Daño acumulado"></div>
 <div class="justo2"><small id="vel2"></small><div class="row"><span>Puntos justos para</span><button id="d-ko">Tumbarlo</button><button id="d-ag">Aguantarlo</button></div><p id="d-o" role="status"></p></div>
 ${pleg('dmo','Tiradas y otras tablas',`
 ${pleg('roll2','Las 16 tiradas de daño',`<div id="tiradas2"></div>`)}
 ${pleg('dto','Todos los ataques, en los dos sentidos',`<div class="grid" style="gap:22px">${blo('a',`Ataques de ${na}`,RA)}${blo('d',`Ataques de ${nd}`,RD)}</div><small>Daño en dobles a nivel 50. Los ataques que dan a varios ya llevan la reducción. Toca un ataque para ver todos los valores.</small>`)}
 `)}`;
 $$('[data-mk]',c).forEach(b=>b.onclick=()=>{U.consulta=false;U.mv=+b.dataset.mk;const y=scrollY;dano();scrollTo(0,y);$(`[data-mk="${U.mv}"]`)?.focus({preventScroll:true})});
 const q=z=>z==='a'?f.A:f.B,on=(s,fn)=>$$(`[data-${s}]`,c).forEach(b=>fn(b,b.dataset[s]));const re=()=>{const y=scrollY;dano();scrollTo(0,y)};
 on('dt',(b,v)=>b.onclick=()=>{U.det=U.det===v?'':v;re()});on('cr',(b,v)=>b.onclick=()=>{q(v).cr=q(v).cr?0:1;re()});enlazaCab(c);
 if($('#d-sw'))$('#d-sw').onclick=()=>{U.consulta=false;U.mv=null;[U.a,U.d]=[U.d,U.a];delete f.secuencia;[f.A,f.B]=[f.B,f.A];U.det='';re();$('#d-sw').focus({preventScroll:true})};
 enlazaCampo(c,f,re);
 enlazaDuelo(f,re);
 if(pantalla7.matches)ordenaDanoM(c);
 ordenaCalculo(c)
}
// Mantener los controles y sus eventos al ordenar la edición del cálculo individual.
function ordenaCalculo(c){
 const cab=$('.cabeza2',c),movs=$('.mvs',c),ajustes=$('.arena2:not(.cabeza2)',c);
 if(!cab||!movs||!ajustes)return;
 $('.vida2',c).after(cab,ajustes);
 cab.classList.add('flujoDano');
 $('#d-sw',cab).after(movs);
 for(const lado of $$('[data-lado]',ajustes)){
  const stats=$('.stats3',lado),leyenda=document.createElement('small');
  leyenda.className='ayudaPuntos';leyenda.dataset.nt='';leyenda.textContent=Orden.t('total');
  stats.before(leyenda);
  const panel=document.createElement('details'),titulo=document.createElement('summary');
  panel.className='modStats';titulo.textContent=Orden.t('mods');titulo.dataset.nt='';panel.append(titulo);
  for(const s of $$('[data-bo]',stats)){
   const l=document.createElement('label');
   l.textContent=KE[+s.dataset.bo.slice(1)];
   const hueco=document.createElement('span');hueco.className='sinSube';s.before(hueco);
   l.append(s);panel.append(l);if(+s.value)panel.open=true
  }
  stats.after(panel)
 }
}
function ordenaDanoM(c){
 const q=s=>$(s,c),mete=(id,t,...e)=>{const z=document.createElement('div');z.innerHTML=pleg(id,t,'');const d=z.firstChild;d.lastChild.append(...e.filter(Boolean));return d},
  mvs=q('.mvs'),extra=[];
 for(let e=mvs.nextElementSibling;e&&e.dataset.pg!=='mios';e=e.nextElementSibling)extra.push(e);
 const mios=q('[data-pg=mios]'),dmo=q('[data-pg=dmo]'),t=q('.tarjeta2'),puesto=(c._activo||[]).map(x=>`<span>${esc(x)}</span>`).join(' · ');
 c.append(q('#respuesta2'),q('.vida2'),q('.arena2:not(.cabeza2)'),mvs,...extra,q('.cabeza2'),
  mete('m-cam','<span class="x">Clima, campo y estados'+(puesto?` <small>${puesto}</small>`:'')+'</span>',q('.ops2')),
  mios,mete('m-acu','Daño acumulado',q('#acumulado')),mete('m-jus','Puntos justos y velocidad',q('.justo2')),mete('m-pre','Escribir o dictar la pregunta',q('#pregunta2'),q('#aviso2')),dmo);
 t.remove()
}
// ---------- mejores sets ----------
const FU=f=>f==='NCP'?'la calculadora NCP':f;
const setDe=(s,i)=>{const L=S[s]?.s||[];return L.find(x=>x.i===i)||null};
const aSet=(s,o)=>limpio({s,i:o.i,a:o.a,n:o.n,m:o.m,p:o.p});
const opSet=(s,sel,a=0,z=99)=>(S[s]?.s||[]).map((o,i)=>`<button class="op" data-st="${i}" style="${sel===o.i?'border:2px solid var(--pri)':''}"><span><b>${imO(o.i)}${esc(obj(o.i))}</b>${o.pc?` <span class="pc">${o.pc}%</span>`:''}<small class="mvl">${o.m.map(mvI).join(' ')}</small><small>${esc(hab(o.a))} · ${NT[o.n][0]}${o.p?' · '+KE.map((k,j)=>o.p[j]?`${o.p[j]} ${k}`:'').filter(Boolean).join(', '):''}</small><small>${o.k?`Visto en ${o.k} equipos recopilados`:'Set de referencia, aún sin equipos recopilados'}${o.pf&&o.pf!=='NCP'?` · Puntos de ${V_(esc(FU(o.pf)))}`:' · Puntos estimados'}</small></span></button>`).slice(a,z).join('');
// Uso en torneos. Los que no lo traen en datos/sets.js salen de torneos-jugados/uso.json, contado en las hojas publicadas (scripts/uso.mjs). Se pide una vez, al abrir la primera ficha
let usoT=null;const pideUso=()=>usoT??=fetch('torneos-jugados/uso.json').then(r=>r.ok?r.json():Promise.reject()).catch(()=>{usoT=null;return null});
const usoH=s=>{if(S[s]?.u)return usoTabla(s,S[s].u);pideUso().then(d=>{const q=d?.p?.[s],h=q?usoTabla(s,q,d):!d&&S[s]?.v?usoTabla(s,S[s].v):`<p>${d?'Menos de 10 equipos publicados: todavía no hay un porcentaje fiable.':'No se ha podido cargar el uso. Comprueba tu conexión.'}</p>`;$$('[data-uso]').forEach(z=>{if(z.dataset.uso===s)z.innerHTML=h})});return `<div data-uso="${esc(s)}"><p>Cargando…</p></div>`};
const usoTabla=(s,u,d)=>{const r=S[s],b=(t,L,O)=>L?.length?`<div style="display:grid;gap:5px"><h3>${t}</h3>${L.map(([k,v])=>`<div class="bar" style="grid-template-columns:minmax(0,11em) 1fr 2.8em"><span data-nt>${O===D.moves?mvI(k):O===D.items&&O[k]?obI(k):O==='P'&&P[k]?ficha(P[k],30)+' '+esc(P[k].e):esc(O[k]?.e||k)}</span><i style="--w:${v}%"></i><b>${v}%</b></div>`).join('')}</div>`:'';return `<div class="grid">${b('Movimientos',u.m,D.moves)}<div style="display:grid;gap:14px;align-content:start">${b('Objetos',u.i,D.items)}${b('Habilidades',u.a,D.abil)}${b('Compañeros',u.t,'P')}</div></div><small>${d?`Contado en ${u.n} equipos de torneo publicados.`:r.u?'Porcentajes de los torneos de la regulación actual.':`Porcentajes de ${r.n} sets recopilados.`}</small>${VistaEC.linea(d?d.a:window.SETS_FECHA)}`};
function verSets(s,cb){const d=$('#dlg'),m=P[s];$('#dl').innerHTML=`<div class="hd"><div class="row">${ficha(m,46)}<h3 class="x">${esc(m.e)}</h3><button id="z-c">Cerrar</button></div></div>${S[s]?.s.length?`<h3>Mejores sets</h3><div style="display:grid;gap:8px">${opSet(s)}</div>`:'<p>Todavía no hay sets recopilados de este Pokémon.</p>'}${usoH(s)}`;$('#z-c').onclick=()=>d.close();$$('[data-st]',d).forEach(b=>b.onclick=()=>{const y=aSet(s,S[s].s[b.dataset.st]);if(cb){d.close();cb(y)}else editor(y,z=>{nuevoEq('Equipo con '+m.e,[z])})});if(!d.open)d.showModal();d.scrollTop=0}
// ---------- equipos: plantillas, chat y copypaste ----------
const creaEq=(name,mons,borrador,soloCaja=false,extra={})=>({soloCaja,...extra,...(borrador?{borrador}:{}),id:uidn(),reg:M.reg,name:name.slice(0,40),ts:Date.now(),rev:1,mons:mons.map(limpio)});
const nuevoEq=(...a)=>{const n=creaEq(...a);U.team=n.id;ls.s('team',n.id);guarda('teams',n);U.eq='mios';ir('equipo');return n};
const tarj=(L,s=42)=>`<span class="tj" data-nt>${L.map(x=>`<span>${fx(x,s)}${(n=>`<small style="--n:${Math.max(8.6,Math.min(11,90/n.length)).toFixed(1)}px">${esc(n)}</small>`)(forma(x).e.replace(/^Mega\s+/,''))}</span>`).join('')}</span>`;
const setL=(x,ausentes=[],detalle='',sugeridos=[])=>{const falta=k=>Array.isArray(ausentes)&&ausentes.includes(k)||!!x.sc&&[...x.sc].some(c=>FALTA[c]===k);return `<div class="box se">${sugeridos.length?`<small class="sugeridos"><b>Sugerencias</b> · ${esc(sugeridos.join(", "))}</small>`:""}<div class="row">${fx(x,46)}<div class="x"><h3 data-nt>${esc(nomx(x))}</h3><small data-nt>${falta('objeto')?'':imO(x.i)}${esc([falta('objeto')?tr('Objeto pendiente'):x.i?obj(x.i):tr('Sin objeto'),falta('habilidad')?tr('Habilidad pendiente'):hab(x.a),falta('naturaleza')?tr('Naturaleza pendiente'):NT[x.n]?.[0]].filter(Boolean).join(' · '))}</small></div></div><ul class="mv">${x.m.filter(Boolean).map(k=>`<li>${cati(D.moves[k].c)}<span data-nt>${esc(mov(k))}${prioridades(k)}</span>${tag(D.moves[k].t)}</li>`).join('')}</ul>${detalle}${x.p.some(v=>v)?`<small><span data-nt>${KE.map((k,j)=>x.p[j]?`${x.p[j]} ${k}`:'').filter(Boolean).join(' · ')}</span>${x.pe?' · <span>puntos estimados</span>':''}</small>`:'<small>Puntos pendientes</small>'}${falta('movimientos')?'<small>Movimientos pendientes</small>':''}${x.p.some(Boolean)&&!falta('movimientos')?precio3(x):''}</div>`};
const nombreSD=x=>{const n=P[x.s].n.replace(/’/g,"'");return (x.apodo?apodoSeguro(x.apodo)+" ("+n+")":n)+(x.sexo?" ("+x.sexo+")":"")};
const sdTxt=t=>t.mons.map(x=>`${nombreSD(x)}${x.i?' @ '+D.items[x.i].n:''}\nAbility: ${D.abil[x.a].n}\nLevel: 50\n${x.shiny?"Shiny: Yes\n":""}${x.p.some(v=>v)?`EVs: ${x.p.map((v,i)=>v?v+' '+['HP','Atk','Def','SpA','SpD','Spe'][i]:'').filter(Boolean).join(' / ')}\n`:''}${x.n} Nature\n${x.m.filter(Boolean).map(k=>'- '+D.moves[k].n).join('\n')}`).join('\n\n');
const copia=async(s,b)=>{const o=b.textContent;try{await navigator.clipboard.writeText(s);b.textContent='Copiado'}catch{const t=$('#p-t');if(t){t.focus();t.select()}b.textContent='Cópialo a mano'}setTimeout(()=>b.isConnected&&(b.textContent=o),1800)};
function copypaste(c){const t=cur();c.innerHTML=`<h2>Importar y exportar</h2>${t?selT():''}<label>Equipo en texto<textarea id="p-t" spellcheck="false" style="min-height:340px;font:14px/1.5 ui-monospace,monospace" placeholder="Garchomp @ Life Orb&#10;Ability: Rough Skin&#10;…"></textarea></label><div class="row"><button class="x" id="p-c" style="background:var(--lima);color:#1d1530;font-weight:600">Copiar</button><button class="x" id="p-g">Guardar como equipo nuevo</button></div><p class="err" id="p-e" role="status"></p>
 ${ayudaSD()}
 ${pleg('cps',VistaEC.t('llevar'),`<div class="box"><ol class="ul"><li>Copia el texto de arriba.</li><li>${VistaEC.t('formato')}</li><li>Pulsa Import, pega el texto y guarda.</li></ol><p><small>Formato</small><br><b data-nt>[Gen 9 Champions] VGC 2026 Reg ${esc(M.reg)}</b></p></div>`)}`;
 const a=$('#p-t');a.value=t?sdTxt(t):'';if(t)$('#c-t').onchange=e=>{U.team=e.target.value;ls.s('team',U.team);copypaste(c)};$('#p-c').onclick=e=>copia(a.value,e.target);enlazaSD(c);$('#p-g').onclick=()=>{if(Showdown.enlace(a.value)){const t=a.value;importa();$('#i-t').value=t;$('#i-g').click();return}const M_=Showdown.lee(a.value,habSD);if(M_.length>1)return varios(M_);const L=showdown(a.value);if(!L.length){$('#p-e').textContent='No he encontrado ningún Pokémon de Champions ahí.';return}const r=leeSD(a.value),t2=nuevoEq('Equipo importado',L.slice(0,6));if(r.fuera.length){t2.fuera=r.fuera;equipo()}}}
// chat
const fichaIA=m=>{const g=D.mons.filter(x=>x.of===m.n&&x.st);return {nombre:m.e,tipos:m.t.map(t=>TY[t][0]),stats:m.b.join('/'),habilidades:m.a.map(hab),...(g.length?{megas:g.map(x=>`${x.e} (${obj(x.st)}; ${x.t.map(t=>TY[t][0]).join('/')}; ${hab(x.a[0])}; ${x.b.join('/')})`)}:{}),uso:M.uso.find(u=>(P[u[0]].of||u[0])===m.n)?.[1]||'poco usado'}};
const setIA=(s,o)=>({pokemon:nom(s),objeto:obj(o.i),habilidad:hab(o.a),naturaleza:NT[o.n][0],movimientos:o.m.map(mov),puntos:o.p||null});
const HER=[{name:'buscar_pokemon',description:'Busca Pokémon disponibles en Pokémon Champions. Filtros opcionales y combinables. Devuelve como mucho 25, los menos usados primero si poco_usados es true.',inputSchema:{type:'object',properties:{tipo:{type:'string'},movimiento:{type:'string',description:'movimiento que debe aprender'},habilidad:{type:'string'},con_mega:{type:'boolean'},velocidad_min:{type:'number'},velocidad_max:{type:'number'},poco_usados:{type:'boolean'}}},execute:q=>{const ty=q.tipo&&Object.keys(TY).find(k=>nk(TY[k][0])===nk(q.tipo)||k.toLowerCase()===nk(q.tipo)),mv=q.movimiento&&kde(D.moves,q.movimiento),ab=q.habilidad&&kde(D.abil,q.habilidad);if(q.movimiento&&!mv)return 'Ese movimiento no está en Champions.';let L=D.mons.filter(m=>!m.of&&!m.bo&&(!ty||m.t.includes(ty)||D.mons.some(g=>g.of===m.n&&g.t.includes(ty)))&&(!mv||m.m.includes(D.mk.indexOf(mv)))&&(!ab||m.a.includes(ab)||D.mons.some(g=>g.of===m.n&&g.a.includes(ab)))&&(!q.con_mega||D.mons.some(g=>g.of===m.n&&g.st))&&(!q.velocidad_min||m.b[5]>=q.velocidad_min)&&(!q.velocidad_max||m.b[5]<=q.velocidad_max));const r=m=>(S[m.n]?.n||0)+(M.uso.some(u=>(P[u[0]].of||u[0])===m.n)?50:0);L.sort((a,b)=>q.poco_usados?r(a)-r(b)||b.b.reduce((x,y)=>x+y)-a.b.reduce((x,y)=>x+y):r(b)-r(a));return JSON.stringify(L.slice(0,25).map(fichaIA))}},
 {name:'ver_sets',description:'Da los mejores sets recopilados de torneos y creadores para hasta 8 Pokémon, y los movimientos que aprende cada uno. Úsalo siempre antes de proponer un set.',inputSchema:{type:'object',properties:{pokemon:{type:'array',items:{type:'string'}}},required:['pokemon']},execute:q=>JSON.stringify((q.pokemon||[]).slice(0,8).map(n=>{const s=busca(n);return s?{...fichaIA(P[s]),sets:(S[s]?.s||[]).map(o=>setIA(s,o)),compañeros:S[s]?.u?.t.map(x=>P[x[0]]?.e),aprende:P[s].m.map(i=>D.moves[D.mk[i]].e).join(', ')}:n+' no está en Champions'}))},
 {name:'equipos_reales',description:'Equipos de torneo y de creadores que llevan un Pokémon o un estilo (afin, raro, lluvia, sol, arena, nieve, psiquico, pantallas, veneno, antimeta).',inputSchema:{type:'object',properties:{pokemon:{type:'string'},estilo:{type:'string'}}},execute:q=>{const s=q.pokemon&&busca(q.pokemon);return JSON.stringify([...PL.filter(p=>(!s||p.m.some(x=>x.s===s))&&(!q.estilo||p.tg.includes(q.estilo))).map(p=>({equipo:p.es,plan:p.pes,sets:p.m.map(x=>setIA(x.s,x))})),...M.equipos.filter(e=>s&&!e.pes&&e.m.some(x=>x.s===s)).map(e=>({equipo:e.es,pokemon:e.m.map(nomx)}))].slice(0,5))}},
 {name:'revisar_equipo',description:'Comprueba si un equipo es legal y señala fallos. Llámala antes de dar la respuesta final.',inputSchema:{type:'object',properties:{equipo:{type:'array',items:{type:'object'}}},required:['equipo']},execute:q=>{const L=(q.equipo||[]).map(deIA),mal=(q.equipo||[]).flatMap((r,i)=>{const y=L[i];if(!y)return [(r?.pokemon||'?')+' no está en Champions'];return (r.movimientos||[]).filter(x=>!y.m.includes(kde(D.moves,x))).map(x=>`${nom(y.s)} no aprende ${x}`).concat(r.objeto&&obj(y.i)==='Sin objeto'?[`objeto no válido: ${r.objeto}`]:[])});const ok=L.filter(Boolean);return JSON.stringify({errores:mal,revision:revisa({mons:ok}).map(x=>(x[0]?'bien: ':'ojo: ')+x[1].replace(/\u2063/g,''))})}}];
const saca=t=>{const a=t.indexOf('{'),b=t.lastIndexOf('}');try{return JSON.parse(t.slice(a,b+1))}catch{return null}};
// ---------- pokédex ----------
function pokedex(x){const s=U.px||(U.px=opMon()[hoy*7%25].v),m0=P[s],F=[m0,...D.mons.filter(g=>g.of===s)],m=F[U.fx?.[0]===s?U.fx[1]:0]||m0,g={4:[],2:[],.5:[],.25:[],0:[]};Object.keys(TY).forEach(t=>g[eff(t,m.t)]?.push(t));const q=nk(U.pq||'');
 x.innerHTML=`<div class="row"><h2 class="x">Pokédex</h2><button id="x-e">Elegir Pokémon</button></div>${F.length>1?`<div class="seg wr" role="group">${F.map((f,i)=>`<button data-fx="${i}" aria-pressed="${f===m}">${esc(f.e)}</button>`).join('')}</div>`:''}${[m].map(f=>`<div class="box"><div class="row">${ficha(f,54,!!f.of)}<div class="x"><h3>${esc(f.e)}</h3><div class="row" style="gap:4px">${f.t.map(tag).join('')}</div></div></div>${K.map((k,i)=>`<div class="bar" style="grid-template-columns:7em 1fr 2.6em"><span>${KE[i]}</span><i style="--w:${Math.min(100,f.b[i]/1.8)}%"></i><b>${f.b[i]}</b></div>`).join('')}</div>`).join('')}
 ${resultados4(s)}${S[s]?.s.length?`<h3>Mejores sets</h3><div style="display:grid;gap:8px">${opSet(s,'',0,2)}</div>${S[s].s.length>2?pleg('xse','Más sets',`<div style="display:grid;gap:8px">${opSet(s,'',2,9)}</div>`):''}`:''}
 ${pleg('xde','Debilidades',`<div class="box">${[['Débil ×4',4],['Débil ×2',2],['Resiste ½',.5],['Resiste ¼',.25],['Inmune',0]].map(([n,k])=>g[k].length?`<div class="row"><b style="width:7em">${n}</b><span class="row x" style="gap:5px">${g[k].map(tag).join('')}</span></div>`:'').join('')}</div>`)}${pleg('xha','Habilidades',`<div class="box">${m.a.map(a=>`<p><b>${esc(hab(a))}.</b> <small data-nt>${esc(D.abil[a]?.d||'')}</small></p>`).join('')}</div>`)}${usoH(s)?pleg('xus','Uso en torneos',`<div class="box">${usoH(s)}</div>`):''}
 ${pleg('xmo','Movimientos que aprende',`<input id="x-q" type="search" placeholder="Buscar movimiento" value="${esc(U.pq||'')}" aria-label="Buscar movimiento"><div id="x-m" style="display:grid;gap:6px"></div>`)}`;$$('[data-fx]',x).forEach(b=>b.onclick=()=>{U.fx=[s,+b.dataset.fx];pokedex(x)});
 const principal=document.createElement('div'),consulta=document.createElement('div');
 principal.className='dexFicha';consulta.className='dexConsulta';
 const resto=[...x.children].slice(1);
 const extras=document.createElement('div');extras.className='dexExtra';
 const datos=document.createElement('div');datos.className='dexExtra';
 for(const nodo of resto){
  if(nodo.matches('details.box'))extras.append(nodo);
  else if(nodo.matches('details[data-pg]:not([data-pg=xse])'))datos.append(nodo);
  else if(nodo.matches('.box,.row,.resumen4,.seg'))principal.append(nodo);
  else consulta.append(nodo)
 }
 principal.append(extras);consulta.prepend(datos);x.append(principal,consulta);
 const debilidades=$('[data-pg=xde]',datos);
 if(debilidades&&innerWidth>=980&&U.pg?.xde===undefined)debilidades.open=true;
 const pm=()=>{const z=nk($('#x-q').value);$('#x-m').innerHTML=opMov(s).filter(o=>!z||o.k.includes(z)).map(o=>`<div class="op" style="padding:8px 12px;background:var(--soft);border-radius:12px">${o.h}</div>`).join('')};pm();$('#x-q').oninput=e=>{U.pq=e.target.value;pm()};
 $('#enfrentar5').onclick=()=>{
  const rival=M.uso.map(([k])=>bas(k)).find(k=>k!==s);
  U.duelo5=rival?[m.st?deMon(s,m.st):elegido4(s),elegido4(rival)]:null;ir('comparar')
 };
 $('#cajaDex4').onclick=()=>{
  if(lista4('caja').includes(s)){
   const quitados=Caja.sacaEspecie(s);
   toast(V_(esc(nom(s)))+' fuera de Mi caja','Deshacer',()=>{Caja.devuelve(quitados);if($('#cajaDex4'))pokedex(x)})
  }else Caja.meteEspecie(s);
  if(Caja.falla())toast(NO_GUARDA);
  pokedex(x)
 };
 $$('[data-pl]',x).forEach(b=>b.onclick=()=>verEq(b.dataset.pl));
 if($('#todos4'))$('#todos4').onclick=()=>{U.pa='';U.fc={...filtrosVacios(),pks:[s]};ir('copiar')};
 $('#x-e').onclick=()=>elige('Pokémon',opMon(),v=>{U.px=v;U.pq='';tablas()});$('#x-d').onclick=()=>{U.a=m.st?deMon(s,m.st):elegido4(s);U.mv=null;U.consulta=false;U.f2=null;ir('dano')};$$('[data-st]',x).forEach(b=>b.onclick=()=>{const y=aSet(s,S[s].s[b.dataset.st]),t=cur();editor(y,z=>{const i=t?t.mons.findIndex(q=>q.s===z.s):-1;if(t&&(i>=0||t.mons.length<6)){i>=0?t.mons[i]=z:t.mons.push(z);guardaT(t);U.eq='mios';ir('equipo')}else nuevoEq('Equipo con '+nom(s),[z])})})}
// ---------- tablas ----------
// Ampliación opcional. Si la descarga falla, las vistas originales siguen disponibles.
function ampliaEquipo(z,vista,t){
 const api={...kEquipo(),LG,opMon,elige,sinIdRepetido,ciclo,golpe,eficacia:Cruces.mejor,
  muestra:()=>MetaVista.resumen({M,sinIdRepetido,mega}).filas};
 import('./equipo-meta.mjs?v=1').then(mod=>{
  if(z.isConnected&&LG===api.LG)mod[vista](z,t,api,conEquipos)
 }).catch(e=>console.error('equipo-meta',e))
}
function tablas(equipoArchivo){const leerEquipo=typeof equipoArchivo==="function"?equipoArchivo:cur;const c=$('#ta');c.innerHTML=`<div class="seg" role="group" aria-label="Tabla" data-tabla="${U.sel2||0}"><button data-k="0" aria-pressed="${!U.sel2}">Tipos</button><button data-k="1" aria-pressed="${U.sel2===1}">Velocidades</button><button data-k="2" aria-pressed="${U.sel2===2}">Pokédex</button><button data-k="3" aria-pressed="${U.sel2===3}">Probabilidades</button></div><div id="tx" style="display:grid;gap:18px"></div>`;$$('[data-k]',c).forEach(b=>b.onclick=()=>{ir(['tipos','velocidades','pokedex','probabilidades'][+b.dataset.k])});const x=$('#tx'),T=Object.keys(TY);if(U.sel2===2){pokedex(x);catalogos01(x);return}if(U.sel2===3)return Azar.pinta(x,{U,D,cur,forma,ha,esc,mov,fx,nomx,ir});
 if(!U.sel2){const g={4:[],2:[],.5:[],.25:[],0:[]};if(U.def.length)T.forEach(t=>g[eff(t,U.def)]?.push(t));const at=U.def.length===1?{s:T.filter(t=>eff(U.def[0],[t])>1),n:T.filter(t=>eff(U.def[0],[t])<1)}:null;const fl=(n,a)=>a.length?`<div class="row"><b style="width:9.5em">${n}</b><span class="row x" style="gap:5px">${a.map(tag).join('')}</span></div>`:'';
 x.innerHTML=`<div><h2>Tabla de tipos</h2><p class="mut">Toca uno o dos tipos, o elige un Pokémon.</p></div><div class="ty">${T.map(t=>`<button data-y="${t}" class="${TY[t][2]?'k':''}" style="--c:${TY[t][1]}" aria-pressed="${U.def.includes(t)}">${imT(t)}${TY[t][0]}</button>`).join('')}</div><button id="y-p">Elegir Pokémon</button>
 ${U.def.length?`<div class="box"><h3>Si recibe ${V_(U.def.map(t=>TY[t][0]).join(' / '))}</h3>${fl('Débil ×4',g[4])}${fl('Débil ×2',g[2])}${fl('Resiste ½',g[.5])}${fl('Resiste ¼',g[.25])}${fl('Inmune',g[0])}</div>${at?`<div class="box"><h3>Si ataca con ${V_(TY[U.def[0]][0])}</h3>${fl('Muy eficaz',at.s)}${fl('Poco o nada',at.n)}</div>`:''}`:''}
 <h3>Tabla completa</h3><p class="mut">La fila ataca y la columna recibe.</p><div class="scroll" tabindex="0" role="region" aria-label="Tabla completa de tipos"><table class="tb"><tr><th></th>${T.map(t=>`<th><span class="t${TY[t][2]?' k':''}" style="--c:${TY[t][1]}" title="${TY[t][0]}">${imT(t)}${TY[t][0].slice(0,3)}</span></th>`).join('')}</tr>${T.map(a=>`<tr><th><span class="t${TY[a][2]?' k':''}" style="--c:${TY[a][1]}">${imT(a)}${TY[a][0]}</span></th>${T.map(d=>{const e=eff(a,[d]);return `<td class="${e===2?'x2':e===.5?'x5':e===0?'x0':''}">${e===2?'2':e===.5?'½':e===0?'0':''}</td>`}).join('')}</tr>`).join('')}</table></div>`;
 $$('[data-y]',x).forEach(b=>b.onclick=()=>{const t=b.dataset.y,i=U.def.indexOf(t);i>=0?U.def.splice(i,1):(U.def.length>1&&U.def.shift(),U.def.push(t));tablas()});$('#y-p').onclick=()=>elige('Pokémon',D.mons.filter(m=>!m.bo).sort((a,b)=>a.e.localeCompare(b.e)).map(m=>({v:m.n,k:nk(m.e),h:`${ficha(m,38,!!m.of)}<span>${esc(m.e)}</span>`})),s=>{U.def=[...P[s].t];tablas()});return}
 tablaRapida(x,{U,D,M,cur:leerEquipo,forma,stat,nk,esc,ficha});guardaArchivo(x,true,leerEquipo)
 ampliaEquipo(x,'velocidades',cur())
}
// ---------- arranque ----------
const NAV=[['inicio','Inicio','<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],['equipo','Equipo','<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><circle cx="8" cy="17" r="3"/><circle cx="16" cy="17" r="3"/>'],['copiar','Comunidad','<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"/>'],['dano','Calculadora de daño','<path d="M13 2 5 14h6l-1 8 9-13h-7z"/>'],CERRADOS?['practica','Practicar','<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M8 10.5v4M6 12.5h4M15.5 11.5h.01M18 13.5h.01"/>']:['combates','Combates','<circle cx="12" cy="12" r="9"/><path d="M3 12h6M15 12h6"/><circle cx="12" cy="12" r="3"/>'],['ranked','Ranked','<path d="M4 20v-8h5v8"/><path d="M9 20V4h6v16"/><path d="M15 20V9h5v11"/><path d="M2 20h20"/>'],['partidas','Analizar','<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9v6l5-3z"/>'],['meta','Meta','<path d="M3 19h18"/><path d="M5 15l5-6 4 3 6-8"/><path d="M15 4h5v5"/>'],['calendario','Torneos','<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 2 5 4 5M16 6h4c0 3-2 5-4 5M12 14v4M8 20h8"/>'],['pokedex','Pokédex y tablas','<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="10" cy="9" r="2.5"/><path d="M8 16h8"/><path d="M15 9h1"/>'],['mas','Más','<path d="M5 12h.01M12 12h.01M19 12h.01"/>']];

function comparar(){
 const z=$('#comparar5');
 if(!U.duelo5){
  const lista=[...(cur()?.mons||[]),...M.uso.map(([s])=>elegido4(bas(s)))];
  U.duelo5=[lista[0],lista.find(x=>x.s!==lista[0]?.s)].filter(Boolean).map(limpio)
 }
 const par=U.duelo5;
 if(par.length!==2){z.innerHTML='<p>Faltan dos Pokémon de la regulación actual.</p>';return}
 const campo={sg:1,A:lado(),B:lado()};
 const velocidades=par.map(x=>velo(x,campo,lado()));
 const golpes=par.map((x,i)=>{
  const rival=par[1-i];
  const opciones=x.m.map(k=>golpe(x,rival,k,campo)).filter(r=>r?.h>0);
  const r=opciones.sort((a,b)=>b.l-a.l||b.h-a.h)[0];
  if(!r)return null;
  return {...r,velocidad:velocidades[i],prioridad:D.moves[r.k].r||0,rapido:Math.ceil(r.ps/r.h),lento:r.l?Math.ceil(r.ps/r.l):Infinity}
 });
 const gana=Navegar5.ganador(...golpes),rapido=velocidades[0]===velocidades[1]?null:velocidades[0]>velocidades[1]?0:1;
 const frase=gana===null?'Faltan ataques con daño para decidir.':gana===-1?'Duelo abierto. Puede decidirlo la tirada o un empate de velocidad.':nomx(par[gana])+' parte con ventaja en el duelo.';
 const puntos=r=>r.toLocaleString(loc(),{maximumFractionDigits:1});
 z.innerHTML=`<div class="row"><h2 class="x">Comparar Pokémon</h2></div>
 <div class="pareja5">${par.map((x,i)=>{
  const m=forma(x),r=golpes[i],tipo=r?effx(D.moves[r.k].t,par[1-i]):0;
  return `<article class="box lado5 ${gana===i?'gana5':''}">
  <button data-elige5="${i}" aria-label="Elegir Pokémon ${i+1}">${fx(x,74)}<b>${esc(m.e)}</b><small>Cambiar ▾</small></button>
  <div class="tipos5">${m.t.map(tag).join('')}</div>
  <div class="vel5"><small>Velocidad</small><strong>${velocidades[i]}</strong></div>
  <div class="golpe5">${r?`<b>${esc(mov(r.k))}</b><strong>${puntos(r.lo)}–${puntos(r.hi)} %</strong><small>${tipo>1?'Supereficaz':tipo<1?'Poco eficaz':'Daño neutro'} · Prioridad ${r.prioridad>0?'+':''}${r.prioridad}</small>`:'Sin daño calculable'}</div>
  </article>`
 }).join('')}</div>
 <div class="veredicto5" role="status"><h3>${esc(frase)}</h3><p>${rapido===null?'Empatan en velocidad.':esc(nomx(par[rapido]))+' es más rápido.'} ${gana===0||gana===1?'Con '+esc(mov(golpes[gana].k))+' necesita '+(golpes[gana].lento===1?'un golpe.':'hasta '+golpes[gana].lento+' golpes.'):''}</p></div>
 <small>Estimación individual a nivel 50, con toda la vida y sin clima. Se repite el ataque de mayor daño mínimo si acierta. No simula cambios de estado, curación ni efectos de turnos posteriores.</small>
 <details class="box"><summary>Estadísticas y sets usados</summary><div class="pareja5">${par.map(x=>`<div><b>${esc(nomx(x))}</b>${KE.map((k,i)=>`<p>${k} · ${stat(forma(x),x,i)}${marcaNaturaleza(x,i)}</p>`).join('')}<small>${esc(obj(x.i))} · ${esc(hab(x.a))} · ${esc(NT[x.n][0])}</small></div>`).join('')}</div></details>
 <button class="go" id="calcular5">Ver en Daño</button>`;
 $$('[data-elige5]',z).forEach(b=>b.onclick=()=>{
  const i=+b.dataset.elige5;
  elige('Elige el Pokémon '+(i+1),opCal(),([origen,id])=>{
   par[i]=origen==='t'?limpio(cur().mons[id]):origen==='c'?limpio(setsCaja()[id]):elegido4(id);comparar()
  })
 });
 $('#calcular5').onclick=()=>{
  const i=gana===1?1:0;U.a=limpio(par[i]);U.d=limpio(par[1-i]);U.f2=campo;U.consulta=false;U.pregunta='';U.mv=golpes[i]?U.a.m.indexOf(golpes[i].k):null;U.modoD='uno';ir('dano')
 }
}
function borrarEquipo(t,volverLista){
 const activo=cur()===t;
 pregunta('¿Borrar «'+V_(t.name)+'»?','Borrar',()=>{
  borra('teams',t.id);
  if(lista4('equipo').includes(t.id))alterna4('equipo',t.id);
  if(activo){
   U.team=cur()?.id||null;ls.s('team',U.team);U.sel=[];U.reciente4=null
  }
  equipo();volverLista?.()
 });
 if(volverLista)$('#dlg-n').onclick=volverLista
}
const favCom5=()=>M.equipos.filter(e=>lista4('catalogo').includes(e.id));
// Por qué un equipo guardado no vale ahora. Vacío si vale
function porQueNo(t){
 const L=[],reg=t.reg||'M-D',n=x=>V_(esc(P[x.s]?nom(x.s):x.s));
 if(reg!==M.reg)L.push(`Es de la Regulación ${V_(esc(reg))} y ahora se juega la ${V_(esc(M.reg))}.`);
 for(const x of t.mons||[]){
  if(!P[x.s]||(NV.prohibidos||[]).some(q=>busca(q)===x.s)){L.push(`${n(x)} no se puede usar.`);continue}
  if(x.i&&!Object.hasOwn(D.items,x.i))L.push(`El objeto de ${n(x)} no está en el juego.`);
  const m=(x.m||[]).filter(k=>k&&!(Object.hasOwn(D.moves,k)&&P[x.s].m.includes(D.mk.indexOf(k))));
  if(m.length)L.push(`${n(x)} no puede llevar ${V_(esc(LEN(m.map(mov))))}.`)
 }
 return L
}
// Una copia que sí vale: quita solo lo que ya no se puede llevar. El original se queda como está
const alDia=t=>nuevoEq(nombreCopia(t.name),t.mons.filter(x=>P[x.s]&&!(NV.prohibidos||[]).some(q=>busca(q)===x.s)).map(x=>({...x,i:Object.hasOwn(D.items,x.i||'')?x.i:'',m:(x.m||[]).map(k=>Object.hasOwn(D.moves,k||'')&&P[x.s].m.includes(D.mk.indexOf(k))?k:'')})),null,false,t.plan?{plan:JSON.parse(JSON.stringify(t.plan))}:{});
// Un único catálogo para Inicio, Mis equipos y Meta.
function accesoComunidad(meta=false){
 const textos={
  es:['Equipos de la comunidad','Ver y copiar equipos','Estadísticas de uso de Pokémon'],
  en:['Community teams','Browse and copy teams','Pokémon usage stats'],
  ja:['コミュニティのチーム','チームを探してコピー','ポケモンの使用率'],
  'pt-BR':['Equipes da comunidade','Ver e copiar equipes','Estatísticas de uso de Pokémon'],
  it:['Squadre della community','Vedi e copia le squadre','Statistiche di utilizzo dei Pokémon'],
  fr:['Équipes de la communauté','Voir et copier des équipes','Statistiques d’utilisation des Pokémon'],
  de:['Community-Teams','Teams ansehen und kopieren','Einsatzhäufigkeit der Pokémon'],
  ko:['커뮤니티 팀','팀 찾아보기 및 복사','포켓몬 사용률'],
  'zh-TW':['社群隊伍','查看並複製隊伍','寶可夢使用率統計']
 };
 const [titulo,accion,datos]=textos[LG]||textos.en;
 return `<div data-nt style="margin:8px 0;min-width:0">
  ${meta?'<strong>'+datos+'</strong>':''}
  <button type="button" class="go" data-comunidad style="display:flex;width:100%;min-height:48px;height:auto;white-space:normal;justify-content:space-between;text-align:start;gap:8px;padding:9px 14px">
   <span><b>${titulo}</b><br><span style="font-size:.9em">${accion}</span></span><span aria-hidden="true">→</span>
  </button></div>`
}
function selector5(desdeCaja=false,filtro=''){
 const d=$('#dlg'),z=$('#dl'),favoritos=lista4('equipo'),regs=[...new Set([...teams,...equiposAnteriores].map(t=>t.reg||'M-D'))].sort();
 let orden=ls.g('ordenEq','uso'),reg='',bal=new Map;
 z.innerHTML=`<div class="hd"><div class="row"><h3 class="x">Mis equipos</h3><button id="cerrar5">Cerrar</button></div>${accesoComunidad()}<div class="gestionEq"><button class="go" id="nuevo5">Crear equipo</button><button id="id5">Copiar por ID</button>${desdeCaja?'<button id="volverCaja">Mi caja</button>':''}</div><input id="filtro5" type="search" aria-label="Filtrar mis equipos" placeholder="Equipo o Pokémon"><div class="ordenE"><label>Orden<select id="or5">${[['uso','Último usado'],['nombre','Nombre'],['victorias','Victorias']].map(([k,n])=>`<option value="${k}"${k===orden?' selected':''}>${n}</option>`).join('')}</select></label>${regs.length>1?`<label>Regulación<select id="reg5"><option value="">Todas</option>${regs.map(k=>`<option data-nt>${esc(k)}</option>`).join('')}</select></label>`:''}</div></div><div id="mis5"></div>
 <div class="pieE">${teams.length>1?'<button id="comp5">Comparar dos equipos</button>':''}<a class="bt" href="#almacen" id="copia5">Copia de mis equipos</a></div><small>La copia guarda tus equipos y tus partidas en un archivo. Desde ahí también se recupera.</small>`;
 $('[data-comunidad]',z).onclick=()=>cerradoLuego(d,()=>ir('copiar'));
 const q=$('#filtro5'),lista=$('#mis5');q.value=filtro;
 import('./envios.mjs?v=2').then(m=>m.montar(lista,{
  esc,reg:M.reg,teams,nombrePropio,
  exportar:t=>t.mons.length===6&&!avisos(t).mal.length&&t.mons.every(x=>x.m.some(Boolean))
   ?t.mons.map(x=>sdTxt({mons:[{...x,apodo:''}]})):null,
  inicio:()=>cerradoLuego(d,()=>ir('inicio'))
 })).catch(console.warn);
 if(!teams.length&&!equiposAnteriores.length&&!favCom5().length){
  const b=$('#nuevo5');b.textContent=VistaEC.t('primero');b.setAttribute('data-nt','');
  b.parentElement.insertAdjacentHTML('beforebegin',`<p data-nt>${VistaEC.t('vacio')}</p>`);
  q.hidden=true;$('.ordenE',z).hidden=true;lista.hidden=true
 }
 $('#nuevo5').onclick=nuevoD;$('#id5').onclick=()=>copiaId(q.value);$('#copia5').onclick=()=>d.close();
 if($('#comp5'))$('#comp5').onclick=()=>comparaEq(()=>selector5(desdeCaja,q.value));
 $('#or5').onchange=e=>{orden=e.target.value;ls.s('ordenEq',orden);pintar()};if($('#reg5'))$('#reg5').onchange=e=>{reg=e.target.value;pintar()};
 if(desdeCaja)$('#volverCaja').onclick=()=>miCaja4();
 function pintar(){
  const filtro=nk(q.value.trim()),uso=ls.g('usoEq',{}),va=t=>nk(t.name,...(t.mons||[]).map(x=>P[x.s]?nomx(x):x.s)).includes(filtro)&&(!reg||(t.reg||'M-D')===reg),pc=t=>{const b=bal.get(t.id);return b?b.g/b.n:-1};
  const cmp={uso:(a,b)=>(uso[b.id]||b.ts||0)-(uso[a.id]||a.ts||0),nombre:(a,b)=>a.name.localeCompare(b.name,loc()),victorias:(a,b)=>pc(b)-pc(a)||(bal.get(b.id)?.n||0)-(bal.get(a.id)?.n||0)}[orden]||(()=>0);
  lista.innerHTML=teams.map(t=>({t,f:favoritos.includes(t.id)})).filter(({t})=>va(t)).sort((a,b)=>b.f-a.f||cmp(a.t,b.t)).map(({t,f})=>{const b=bal.get(t.id),mal=t.mons.length?avisos(t).mal[0]:'';return `<div class="guardadoEq"><button data-equipo5="${esc(t.id)}" aria-pressed="${t===cur()}"><b>${f?'★ ':''}${esc(nombrePropio(t))}</b><small>${t.mons.length} de 6${t===cur()?' · En uso':''}</small>${b?`<small>${b.g} de ${b.n} ganadas</small>`:''}${tarj(t.mons,40)}${mal?`<small class="err">${mal}</small>`:''}</button><div class="accG"><button data-dup5="${esc(t.id)}" aria-label="Duplicar equipo ${V_(esc(nombrePropio(t)))}">Duplicar</button><button class="borrarEq" data-borrar5="${esc(t.id)}" aria-label="Borrar equipo ${V_(esc(nombrePropio(t)))}">Borrar equipo</button></div></div>`}).join('')||(teams.length?'<p>No hay equipos con ese nombre.</p>':'<p>Aquí se guardarán los equipos que crees.</p>');
  const viejos=equiposAnteriores.filter(va).sort(cmp);
  if(viejos.length)lista.innerHTML+=`<h4 class="favCom5">Ya no valen ahora · ${viejos.length}</h4>`+viejos.map(t=>{const L=porQueNo(t);return `<div class="guardadoEq viejoE"><div><b data-nt>${esc(nombrePropio(t))}</b>${tarj(t.mons.filter(x=>P[x.s]),40)}${L.slice(0,3).map(x=>`<small class="err">${x}</small>`).join('')}</div><div class="accG">${t.mons.some(x=>P[x.s])?`<button data-dia5="${esc(t.id)}">Hacer una copia que valga</button>`:''}<button class="borrarEq" data-viejo5="${esc(t.id)}">Borrar equipo</button></div></div>`}).join('');
  const fav=reg?[]:favCom5().filter(e=>nk(e.nombre,...e.m.map(nomx)).includes(filtro));
  if(fav.length)lista.innerHTML+=`<h4 class="favCom5">★ Favoritos de la comunidad · ${fav.length}</h4>`+fav.map(e=>`<div class="guardadoEq"><button data-com5="${esc(e.id)}"><b>★ ${esc(e.nombre)}</b><small>Comunidad${e.codigo?' · Con ID':''}</small>${tarj(e.m,40)}</button><button class="borrarEq" data-quita5="${esc(e.id)}" aria-label="Quitar ${esc(e.nombre)} de favoritos">Quitar de favoritos</button></div>`).join('')
 }
 lista.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.com5)return verEq(b.dataset.com5);
  if(b.dataset.quita5){alterna4('catalogo',b.dataset.quita5);pintar();if(U.tab==='equipo')equipo();return}
  const v=equiposAnteriores.find(t=>t.id===(b.dataset.dia5||b.dataset.viejo5));
  if(v&&b.dataset.dia5)return cerradoLuego(d,()=>{alDia(v);toast('Copia guardada. El original no cambia.')});
  if(v){const vuelve=()=>selector5(desdeCaja,q.value);pregunta('¿Borrar «'+V_(v.name)+'»?','Borrar',()=>{equiposAnteriores=equiposAnteriores.filter(t=>t!==v);ls.s('teams',teams);if(U.tab==='equipo')equipo();vuelve();toast('Equipo borrado','Deshacer',()=>{equiposAnteriores.push(v);ls.s('teams',teams);if($('#dlg').open)$('#dlg').close();vuelve()})});$('#dlg-n').onclick=vuelve;return}
  const t=teams.find(t=>t.id===(b.dataset.equipo5||b.dataset.borrar5||b.dataset.dup5));if(!t)return;
  if(b.dataset.dup5)return cerradoLuego(d,()=>duplicaEq(t));
  if(b.hasAttribute('data-borrar5'))return borrarEquipo(t,()=>selector5(desdeCaja,q.value));
  U.team=t.id;ls.s('team',U.team);U.sel=[];U.reciente4=null;abreGuardado(t)};
 q.oninput=pintar;$('#cerrar5').onclick=()=>d.close();pintar();if(!d.open)d.showModal();d.scrollTop=0;
 Almacen.resumenes({}).then(L=>{if(!lista.isConnected)return;bal=balanceEquipos(L).porEquipo;if(bal.size)pintar()}).catch(()=>{})
}
// Dos equipos míos, uno al lado del otro
function comparaEq(volver,a=cur()?.id,b){
 b??=teams.find(t=>t.id!==a)?.id;const d=$('#dlg'),A=teams.find(t=>t.id===a),B=teams.find(t=>t.id===b);
 const sel=(id,v)=>`<select id="${id}">${teams.map(t=>`<option value="${esc(t.id)}"${t.id===v?' selected':''} data-nt>${esc(nombrePropio(t))}</option>`).join('')}</select>`,solo=(X,Y)=>X.mons.filter(x=>!Y.mons.some(y=>y.s===x.s)),grupo=(n,L)=>`<div><h4>${n}</h4>${L.length?tarj(L,40):'<p>Ninguno</p>'}</div>`;
 const otros=A.mons.filter(x=>{const y=B.mons.find(y=>y.s===x.s);return y&&firmaSet(x)!==firmaSet(y)});
 $('#dl').innerHTML=`<div class="hd"><div class="row"><h3 class="x">Comparar dos equipos</h3><button id="z-c">Volver</button></div></div><div class="dosCol"><label>Primero${sel('co-a',a)}</label><label>Segundo${sel('co-b',b)}</label></div>
 ${a===b?'<p>Elige dos equipos distintos.</p>':`<div class="dosCol">${grupo('Solo en el primero',solo(A,B))}${grupo('Solo en el segundo',solo(B,A))}</div>${otros.length?`<p>Mismo Pokémon con otro set: ${V_(esc(LEN(otros.map(nomx))))}.</p>`:''}
 ${A.mons.length!==B.mons.length?'<p class="mut">Uno tiene menos Pokémon: es normal que sume menos debilidades.</p>':''}${A.mons.length&&B.mons.length?`<h3>Si pasas del primero al segundo</h3>${EquipoVistas.cambiosH(EquipoVistas.compara(A.mons.map(completaSet),B.mons.map(completaSet),kEquipo()))}`:''}`}`;
 $('#z-c').onclick=volver;$('#co-a').onchange=e=>comparaEq(volver,e.target.value,b);$('#co-b').onchange=e=>comparaEq(volver,a,e.target.value);if(!d.open)d.showModal();d.scrollTop=0
}

let salirDirecto;
function directos(){
 salirDirecto=panelDirecto({tr,root:$('#directos'),elegido4,completaSet,opMon,elige,nom,legal:(s,k)=>P[s]?.m.includes(D.mk.indexOf(k)),listaMov:Object.keys(D.moves),teams:[...teams.filter(t=>t.mons.length&&(t.reg||'M-D')===M.reg),...M.equipos.map(e=>({ejemplo:true,name:e.nombre,mons:e.m}))],cur:cur(),golpe,mov,nomx,fx,esc,reg:M.reg,descodifica,codifica,estado:k=>D.moves[k]?.c==='-',koTxt,imT,imO,obj,stat,forma,D})
}
function panel8(){salirDirecto=panelAuto({V_,root:$('#panelauto'),D,P,S,IMG,M,esc,nom,nomx,mov,golpe,elegido4,frecuentes4,aSet,limpio,completaSet,forma,stat,velo,imT,imO,NT,elige,opMon,teams,codifica,descodifica})}
function ia7(){consultaIA({z:$('#consulta7'),M,D,P,ha,TY,KE,U,teams,cur,esc,nomx,forma,stat,hab,obj,mov,golpe,opg,elige,opMon,elegido4,alPorta,WEB,ciclo})}
function aprende7(){practicaVGC({z:$('#aprende7'),M,D,TY,esc,nk,ls,eff,nomx,mov,forma,golpe,fx})}
// Lo que Combates usa de la página: los equipos, los rivales de la comunidad y el editor.
const monDe=(cat,x)=>{const s=cat.criaturas[x.nombre]?.id;return P[s]&&{s,n:Object.keys(NT).find(k=>NT[k][0]===x.naturaleza||ORI?.N[k]===x.naturaleza),i:cat.objetos[x.objeto]?.id||'',a:cat.habilidades[x.habilidad]?.id,p:[...x.puntos],m:x.movs.map(m=>cat.movimientos[m]?.id||''),...(x.brillo?{shiny:true}:{})}};
const editorCombates={
 vistaEquipo:()=>{const t=cur();return t?.mons.length?[nombrePropio(t),t.mons.map(x=>nomx(x)).join(' · ')]:null},
 comunidad:()=>sinIdRepetido(M.equipos),
 equipos:()=>teams,
 preparar:x=>P[x.s]?limpio(x):x,
 // Combates trabaja en español: con otro idioma puesto, NT ya está traducido y el servidor no la reconocería.
 naturaleza:n=>ORI?.N[n]||NT[n]?.[0],
 // «o»: {liga, i: Pokémon que se abre, fin(equipo o null si se cancela)}
 abrir:abreEd,
 crear(o){
  const bo=Array(6).fill(null);
  seis(bo,()=>{const l=bo.filter(Boolean);if(!l.length)return;const n=creaEq(nombreLibre(),montaSets(l));guarda('teams',n);abreEd(n,{...o,nuevo:true})},null,o.liga)
 },
 // Un equipo que solo estaba en el servidor de Combates pasa a ser uno más de Equipos.
 avisa:toast,
 adopta(cat,{nombre,datos},o){
  const mons=datos.map(x=>monDe(cat,x)).filter(Boolean);if(!mons.length)throw Error('Este equipo ya no está disponible.');
  const n=creaEq(nombre||nombreLibre(),mons);guarda('teams',n);abreEd(n,{...o,nuevo:true})
 },
 cierra:()=>cierraEd(),
 icono:imO,
 // Los sets de Mi caja y de Equipos, sin repetir, con los nombres ya en el idioma puesto. Lo que nadie eligió va vacío.
 sets(){
  const vistos=new Set,L=[];
  for(const [x,de] of [...Caja.sets().map(x=>[x,'']),...teams.flatMap(t=>(t.mons||[]).map(x=>[x,t.name]))]){
   if(!Caja.esSet(x)||!P[x.s])continue;
   const y=limpio(x),q=y.sc||'',k=Caja.firma(y),m=y.m.filter(v=>D.moves[v]);
   if(vistos.has(k)||!m.length)continue;vistos.add(k);
   L.push({s:y.s,e:nomx(y),t:ORI?.T[P[y.s].t[0]]||TY[P[y.s].t[0]][0],o:y.i?obj(y.i):'',a:q.includes('a')?'':hab(y.a),n:q.includes('n')?'':NT[y.n][0],p:y.p,m:m.map(v=>({n:mov(v),t:ORI?.T[D.moves[v].t]||TY[D.moves[v].t]?.[0]})),de})
  }
  return L
 },
 editando:()=>!!U.vuelta
};
function rankingOficial(tab){
 const z=$('#'+tab);
 import('./competicion.mjs?v=finales02').then(mod=>{
  if(U.tab!==tab)return;
  mod.montar(z,{LG,P,TY,nom,ficha,esc,conEquipos,
   puente:{
    equipo:id=>EQ.find(e=>e.id===id),
    guardar:async(row,reg)=>{
     const eq=row.team&&EQ.find(e=>e.id===row.team)
     if(eq&&reg===M.reg)return guardaCo(eq)
     const key='top-'+row.id
     if(teams.some(t=>t.com===key))return
     const t=creaEq(row.player,row.mons.map(s=>({s,sc:'ani'})),key,false,{com:key})
     t.reg=reg
     await guarda('teams',t)
    }
   },
   dex:s=>{U.px=s;U.pq='';U.fx=null;ir('pokedex')},
   comunidad:reg=>{
    if(reg===M.reg)return MetaVista.resumen({M,sinIdRepetido,mega}).uso;
    // En el archivo solo cuentan plantillas completas de esa regulación.
    const archivo=EQ.filter(e=>e.regulacion===reg&&e.m.length===6&&
     e.m.every(x=>P[x.s])&&new Set(e.m.map(x=>x.s)).size===6);
    return MetaDatos.lista(sinIdRepetido(archivo),e=>e.m.map(x=>x.s))
   }
  })
 }).catch(e=>console.warn(e))
}
function meta(){
 rankingOficial('meta');
 MetaVista.abrir($('#meta'),{tr,M,LG,P,NT,TY,KE,esc,nk,nom,mov,obj,hab,imO,ficha,mega,sinIdRepetido,
  equipo:id=>{verEq(id);$('#sug-no')?.click()},
  dex:s=>{U.px=s;U.pq='';ir('pokedex')},
  dano:s=>{Object.assign(U,{a:elegido4(s),mv:null,consulta:false,f2:null,pregunta:'',modoD:'uno'});ir('dano')},
  crear:s=>{
   const bo=seisOk([s]);
   seis(bo,()=>{const l=bo.filter(Boolean);if(l.length)nuevoEq(nombreLibre(),montaSets(l))})
  }});panelFuentes($('#meta'),true);
 const panel=$('#meta');
 panel.insertAdjacentHTML('afterbegin',accesoComunidad(true));
 $('[data-comunidad]',panel).onclick=()=>ir('copiar')
}
const V={meta,combates:()=>CERRADOS?combatesCerrados():abreCombates(),ranked:()=>{rankingOficial('ranked');return verRanked(document.getElementById('ranked'),esc,n=>{const m=P[busca(n==='Sinistcha-Masterpiece'?'Sinistcha':n)];return m?ficha(m,36,!!m.of):''},fichaRanked)},practica:()=>entrenar({M,D,esc,forma,ficha,stat,velo,lado,golpe,elegido4,mov,ha,nk,mejores}),ruta:()=>rutaVGC(M.reg,ls),ia:ia7,aprende:aprende7,comparar,directos,panel:panel8,inicio,combate,equipo,copiar,torneos,dano,tablas,mas},ZO={meta:'#meta',combates:'#arena',ranked:'#ranked',practica:'#practica',ruta:'#ruta',ia:'#consulta7',aprende:'#aprende7',comparar:'#comparar5',directos:'#directos',panel:'#panelauto',inicio:'#in',combate:'#cb',equipo:'#eq',copiar:'#co',torneos:'#to',dano:'#da',tablas:'#ta',mas:'#ma'};
const ALI={panel:['combate','modo','obs'],obs:['combate','modo','obs'],partidas:['combate','modo','partidas'],estadisticas:['combate','modo','estadisticas'],coach:['combate','modo','coach'],evolucion:['combate','modo','evolucion'],almacen:['combate','modo','almacen'],plantillas:['copiar'],cruces:['equipo','eq','cruces'],chat:['equipo','eq','chat'],ayuda:['equipo','eq','chat'],analisis:['equipo','eq','analisis'],plan:['equipo','eq','plan'],rival:['equipo','eq','rival'],cartas:['equipo','eq','cartas'],copypaste:['equipo','eq','copia'],calendario:['torneos','to','proximos'],jugados:['torneos','to','jugados'],noticias:['torneos','to','noticias'],videos:['torneos','to','videos'],paises:['torneos','to','paises'],usados:['torneos','to','top'],pokedex:['tablas','sel2',2],tipos:['tablas','sel2',0],velocidades:['tablas','sel2',1],probabilidades:['tablas','sel2',3]};
const TIT={meta:'Meta',combates:'Combates',ranked:'Ranked',practica:'Practicar contra la máquina',ruta:'Ruta a ranked',ia:'Pregunta a una IA',aprende:'Aprende jugando',comparar:'Comparar Pokémon',directos:'Panel manual',obs:'Panel de combate OBS',panel:'Ver daño en directo',inicio:'',equipo:'Mi equipo',copiar:'Comunidad',dano:'Calculadora de daño',torneos:'Lo nuevo',tablas:'Tablas',combate:'Analizar combate',mas:'Más',
 // Apartados dentro de otra sección: la pestaña del navegador dice el nombre del apartado.
 partidas:'Analizar partidas',estadisticas:'Estadísticas',coach:'Coach IA',evolucion:'Evolución',almacen:'Almacenamiento',cruces:'Tabla de cruces',chat:'Ayuda para tu equipo',analisis:'Análisis del equipo',plan:'Plan del equipo',rival:'A quién sacar',cartas:'Cartas del equipo',copypaste:'Importar y exportar',calendario:'Torneos',jugados:'Torneos jugados',noticias:'Noticias',videos:'Vídeos',paises:'Por países',usados:'Los más usados',pokedex:'Pokédex',tipos:'Tabla de tipos',velocidades:'Velocidades',probabilidades:'Probabilidades'};
const zona=()=>ZO[U.tab],vacia=()=>{const s=$('#s-'+U.tab),z=$(zona());return !s.classList.contains('on')||!z.childElementCount};
function pintaTab(){if(!M){$(zona()).innerHTML='<div class="box vacio" role="status" data-espera><h2>Cargando…</h2><p>Los datos tardan unos segundos la primera vez.</p></div>';return}if(!equiposListos&&esperaEq()){$(zona()).innerHTML=`<div class="box vacio" role="status" data-espera><h2>${falloEquipos?'No se han podido cargar todos los equipos':'Cargando equipos…'}</h2>${falloEquipos?'<button class="go" data-reintenta>Reintentar</button>':''}</div>`;return}$('[data-espera]',$(zona()))?.remove();try{V[U.tab]()}catch(e){console.error(e);['a','d','f2','bo','chat','res','det','fc'].forEach(k=>delete U[k]);U.f2=null;U.def=[];try{V[U.tab]()}catch(e2){console.error(e2);$(zona()).innerHTML=`<div class="box vacio"><h2>Este apartado no se ha podido abrir</h2><p>El resto de la página sigue funcionando.</p><button class="go" id="z-r">Reintentar</button><a class="bt" href="contacto.html">Avisar de este fallo</a><small data-nt>${esc(e2?.message||e2)}</small></div>`;$('#z-r').onclick=()=>ir(U.tab,1)}}}
let arrancada=false;const repasa=()=>{if(arrancada&&!document.hidden&&!$('dialog[open]')&&vacia())ir(U.tab,1)};
const pantalla7=matchMedia('(max-width:759px)');
const vertical7=matchMedia('(orientation:portrait)');
const movil7=()=>pantalla7.matches&&!['directos','panel'].includes(U.tab);
const orden7=['practica','ranked','equipo','dano','torneos','meta','copiar','comparar','tablas','combate','mas'];
function desmonta7(){
 const caja=$('#bloques7');if(!caja)return;
 for(const sec of [...caja.children])$('#cont').append(sec);
 caja.remove()
}
function monta7(){
 if($('#bloques7'))return;
 const caja=document.createElement('div');
 caja.id='bloques7';
 for(const id of orden7)caja.append($('#s-'+id));
 if(U.tab==='inicio')$('#in .hero').after(caja);
 else $('#s-inicio').after(caja);
 sincroniza7()
}
function sincroniza7(){
 // Al salir de Inicio, conserva la navegación móvil fuera de la portada oculta.
 if(U.tab!=='inicio'&&$('#s-inicio').contains($('#bloques7'))){
  $('#s-inicio').after($('#bloques7'))
 }
 for(const id of orden7)$('#s-'+id).classList.toggle('on',id===U.tab)
}
pantalla7.addEventListener('change',()=>{
 if(!arrancada||['directos','panel'].includes(U.tab))return;
 if(U.tab==='copiar')copiar();
 if(movil7()){
  monta7()
 }else{
  desmonta7();$('#s-inicio').classList.toggle('on',U.tab==='inicio');
  if(U.tab!=='inicio')scrollTo(0,0)
 }
});
// Combates solo acepta la web publicada: abierto desde el lector, se sigue allí con el mismo enlace. Con el servidor en este ordenador (pruebas) no hace falta
const fuera8=t=>EN_LECTOR&&/^combates\b/.test(t)&&!/^http:\/\/(127\.0\.0\.1|localhost)\b/.test(window.SERVIDOR_COMBATES||'');
// #torneo-<id de Limitless>
const torneoDe=t=>/^torneo-([\da-f]{24})$/.exec(t)?.[1]||'';
// Solo se recuerda el nombre de la sección. Nunca salas, equipos compartidos ni parámetros de OBS.
const seccionesGuardables=new Set('inicio equipo copiar meta dano combates ranked partidas torneos calendario jugados noticias videos paises usados pokedex tipos velocidades probabilidades comparar cruces chat analisis plan rival cartas copypaste estadisticas coach evolucion almacen ruta ia aprende mas'.split(' '));
function recuperarInicio(){
 if(!FUERA||EN_LECTOR||location.hash||location.search)return RZ.lang;
 const raiz=/^\/(?:index\.html)?$/.test(location.pathname);
 if(!raiz&&RZ.lang!==ls.g('lang',null))return RZ.lang;
 const l=ls.g('lang','es'),t=ls.g('seccion','inicio');
 if(seccionesGuardables.has(t)&&t!=='inicio'&&!(t==='combates'&&CERRADOS)){
  try{history.replaceState(history.state,'',rutaURL()+'#'+t)}catch{}
 }
 return raiz&&IDI.some(([k])=>k===l)?l:RZ.lang
}

function ir(t,h){
 if(t==='caja'||t==='mios'){
  ir('inicio',1)
  if(t==='caja')miCaja4();else selector5()
  return
 }
 if(/^sim=/.test(t)){const link=location.hash.slice(5);ir('equipo',1);return simulaEquipo([],null,link)}
 if(fuera8(t))return void location[h?'replace':'assign'](WEB+location.search+(location.hash.startsWith('#combates')?location.hash:'#combates'));
 if(/^combates[?&]/.test(t))t='combates';
 // Practicar solo queda para cuando Combates está cerrado: sus enlaces llevan a Combates
 if(t==='practica'&&!CERRADOS){t='combates';if(h)try{history.replaceState(history.state,'',rutaURL()+'#combates')}catch{}}
 if(U.vuelta&&!(h&&t==='combates'))cierraEd();
 if(U.tab==='combates'&&t!=='combates'){if(hayCb())Combates.cerrar();else $('#arena').replaceChildren()}
 if(U.tab==='equipo'&&t!=='equipo'&&Object.keys(ls.g('ver-pend',{})).length)versiona8();
 if(!$('#toast button'))$('#toast')?.classList.remove('on');
 const antes=history.state?.ec5;
 if(!h&&FUERA&&location.hash!=='#'+t){
  try{history.replaceState({...history.state,ec5:{...antes,y:scrollY}},'')}catch{}
 }
 buscaM();clearInterval(reloj3);clearInterval(relojInicio);if(salirDirecto){salirDirecto();salirDirecto=null}if(/^directos\?/.test(t))t='directos';const enObs=/^panel\b/.test(t)&&/^#panel\?.*\bobs\b/.test(location.hash);if(/^panel\?.*\bequipos=/.test(t)&&EN_LECTOR&&!enObs)return void llegan8();if(/^mandar-equipos\b/.test(t))return void recoge8();if(/^panel\b/.test(t)){t='panel';U.aVivo=enObs?0:1}if(/^rival\?con=/.test(t)){U.rivalDe=t.slice(10);t='rival'}if(/^combate\?/.test(t)){t='combate';U.modo='partidas'}if(/^traer\b/.test(t)&&location.hostname==='127.0.0.1')return void traer8(t);if(/^(p=\d|partidas=)/.test(t)){U.modo='partidas';ir('combate',1);return void recibe8(t)}if(/^showdown=/.test(t)){let q='';try{q=decodeURIComponent(location.hash.slice(10))}catch{}ir('copypaste',1);try{history.replaceState(null,'',rutaURL()+'#copypaste')}catch{}const L=Showdown.lee(q,habSD);return void(L.length?varios(L):toast(VistaEC.t('sinCopia')))}if(/^e=/.test(t)){U.eq='mios';ir('equipo',1);return recibe(t)}if(/^eq-/.test(t)){const i=t.slice(3);ir('copiar',1);return verEq(i)}// Al repintar (cambio de idioma, datos nuevos) se queda en el apartado que ya estaba abierto
 if(h&&t==='torneos'&&U.tab===t&&(ALI[location.hash.slice(1)]?.[0]===t||torneoDe(location.hash.slice(1))))t=location.hash.slice(1);const tj=torneoDe(t);let a=tj?'jugados':t;if(tj){t='torneos';U.tjId=tj}if(t==='torneos')U.to=tj?'jugado':'portada';if(ALI[t]&&!enObs){const q=ALI[t];if(q[1])U[q[1]]=q[2];t=q[0]}else if(t==='equipo'&&!h)U.eq='mios';U.tab=V[t]?t:'inicio';document.body.dataset.tab=U.tab;
 if(!movil7())desmonta7();
 else if(U.tab!=='inicio'){
  monta7();sincroniza7()
 }
 $('#rutas5').hidden=U.tab==='inicio';$('#duelo5').hidden=U.tab!=='equipo';pintaSub();
 $$('main>section').forEach(s=>s.classList.toggle('on',s.id==='s-'+U.tab));const nv=seccionActiva();$$('#nav button').forEach(b=>b.dataset.n===nv?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));const tt=TIT[a]||TIT[U.tab];document.title=tt?(U.tab==='meta'?tt:tr(tt))+' · Entrenador Champions':$('meta[property="og:title"]').content;U.lista=!h;pintaTab();if(U.vuelta)equipo();U.lista=0;
 try{
  const x='#'+(tj?'torneo-'+tj:ALI[a]||V[a]?a:'inicio'),cambia=!h&&location.hash!==x;
  const {ficha,...resto}=history.state||{},ec5={atras:cambia&&FUERA||!!antes?.atras,px:U.px,fx:U.fx,y:h?antes?.y||0:0};
  // Al salir desde una ficha se ocupa su sitio en el historial: atrás vuelve a la lista
  if(cambia&&FUERA&&!ficha)history.pushState({ec5},'',rutaURL()+x);
  else history.replaceState({...(h?history.state:resto),ec5},'',h?location.href:rutaURL()+x)
 }catch{}
 if(arrancada&&FUERA&&!EN_LECTOR){
  const ruta=location.hash.slice(1)||'inicio';
  if(seccionesGuardables.has(ruta))ls.s('seccion',ruta)
 }
 if(!h)scrollTo({top:0,behavior:'instant'})
}
$('#atras5').onclick=()=>{if(history.state?.ec5?.atras&&FUERA)history.back();else ir('inicio')};
$('#duelo5').onclick=()=>ir('comparar');
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"],a[data-ec-ruta]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;
 const destino=a.hash.slice(1);
 if(Object.hasOwn(V,destino)||Object.hasOwn(ALI,destino)||torneoDe(destino)){e.preventDefault();ir(destino)}
});
const pie=()=>{$('#pie').innerHTML=`${aviso?`<b>${aviso}</b> `:''}<span>Última actualización: ${V_(fd(M.rev))}.</span>`;$('#avd').hidden=!malD.length;$('#avd').textContent=malD.length?'Estamos actualizando los datos. Puede que falte algo durante unos minutos.':''};
// Las mismas rutas deciden qué pestaña resaltar al entrar, cambiar de idioma o girar el móvil.
const seccionActiva=()=>{
 if(pantalla7.matches)return vertical7.matches&&U.tab==='copiar'?'copiar':sitioM()[0];
 if(U.tab==='combate')return 'partidas';
 if(U.tab==='tablas')return 'pokedex';if(U.tab==='torneos')return 'calendario';
 if(U.tab==='equipo'&&['chat','copia','cruces'].includes(U.eq))return 'mas';
 if(U.tab==='comparar')return 'mas';
 return NAV.some(([k])=>k===U.tab)?U.tab:'mas'
};
const navega=()=>{
 const movil=pantalla7.matches,actual=seccionActiva(),nav=$('#nav');
 const grupos={inicio:'Principal',dano:'Entrenar',meta:'Consultas'};
 const botones=movil?(vertical7.matches?NAV_VERTICAL:NAVM):NAV;
 nav.innerHTML=botones.map(([k,n,svg])=>{
  const titulo=!movil&&grupos[k]?`<strong class="grupoNav">${grupos[k]}</strong>`:'';
  const corto={dano:'Daño',pokedex:'Pokédex'}[k];
  return `${titulo}<button data-n="${k}"${k==='meta'?' data-nt':''}${k===actual?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg><span>${n}</span>${corto?`<span class="corto">${corto}</span>`:''}</button>`
 }).join('');
 for(const b of $$('button',nav))b.onclick=()=>{
  const k=b.dataset.n;
  if(movil&&b.hasAttribute('aria-current')&&(!GRUPOS[k]||sitioM()[1]===GRUPOS[k][0][0]&&!(k==='explorar'&&U.to!=='proximos')))arribaM();
  else ir(movil&&GRUPOS[k]?.[0][0]||k)
 }
};
// ---------- móvil: cabecera de una fila, pestañas con sus apartados y menú ----------
// Todo esto solo se ve hasta 759 px (movil.css). En el ordenador siguen la cabecera y el menú de siempre
const GRUPOS={equipo:[['equipo','Mi equipo'],['copiar','Comunidad'],['caja','Mi caja']],
 jugar:[CERRADOS?['practica','Practicar']:['combates','Combates'],['ranked','Ranked'],['partidas','Analizar']],
 explorar:[['calendario','Torneos'],['meta','Meta'],['pokedex','Pokédex'],['tipos','Tablas'],['comparar','Comparar']]};
const NAVM=[...['inicio','equipo','dano'].map(k=>NAV.find(n=>n[0]===k)),['jugar','Combates','<rect x="2.500" y="7" width="19" height="11" rx="5.500"/><path d="M8 10.500v4M6 12.500h4M15.500 11.500h.01M18 13.500h.01"/>'],['explorar','Torneos','<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>']];
const NAV_VERTICAL=[...NAVM.slice(0,2),NAV.find(([k])=>k==='copiar'),...NAVM.slice(2)];
vertical7.addEventListener('change',()=>{if(pantalla7.matches)navega()});
// Pestaña y apartado en los que se está
function sitioM(){
 const t=U.tab;
 if(t==='tablas')return ['explorar',U.sel2===2?'pokedex':'tipos'];
 if(t==='torneos'||t==='comparar'||t==='meta')return ['explorar',t==='torneos'?'calendario':t];
 if(t==='copiar'||t==='equipo')return ['equipo',t];
 if(t==='combate')return ['jugar','partidas'];
 if(['combates','practica','ranked'].includes(t))return ['jugar',t];
 return [({ia:'equipo',ruta:'jugar',aprende:'jugar'})[t]||t,'']
}
const arribaM=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
function pintaSub(){
 const [g,a]=sitioM(),z=$('#sub'),L=GRUPOS[g];
 $('#m-atras').hidden=U.tab==='inicio';
 z.hidden=!L;z.inert=true;if(!L)return;
 if(z.dataset.g!==g){z.dataset.g=g;z.innerHTML=L.map(([k,n])=>`<button data-s="${k}"${k==='meta'?' data-nt':''}>${k==='meta'?MetaInicio.icono(NAV.find(x=>x[0]==='meta')[2]):''}${n}</button>`).join('')}
 for(const b of z.children){if(b.dataset.s!==a){b.removeAttribute('aria-current');continue}b.setAttribute('aria-current','page');z.scrollLeft=b.offsetLeft-(z.clientWidth-b.offsetWidth)/2}
}
$('#sub').onclick=e=>{
 const k=e.target.closest('button')?.dataset.s;if(!k)return;
 if(k==='caja')return miCaja4();
 if(location.hash==='#'+k)arribaM();else ir(k)
};
function buscaM(modo){
 const z=$('#m-acc');document.body.classList.toggle('busca-on',!!modo);
 $('#m-lupa').setAttribute('aria-expanded',modo==='buscar');$('#m-fav').setAttribute('aria-expanded',modo==='fav');
 $('#nombre4').value='';panel4(modo==='fav'?'fav':null);
 if(modo==='buscar'){$('#nombre4').focus({preventScroll:true});if($('#panel4').hidden)panel4('buscar')}
}
for(const [id,modo] of [['#m-lupa','buscar'],['#m-fav','fav']])$(id).onclick=e=>buscaM(e.currentTarget.getAttribute('aria-expanded')==='true'?null:modo);
$('#m-atras').onclick=()=>$('#atras5').click();
// Idioma, compartir y claro u oscuro son los mismos botones de la cabecera, cambiados de sitio
function cabeceraM(){
 const m=pantalla7.matches,h=$('header>div');
 if(m)$('#menuM-a').append($('#idi'),$('#cmp'),$('#modo'));
 else{h.append($('#idi'),$('#cmp'));h.before($('#modo'));$('#menuM').close();document.body.classList.remove('busca-on')}
}
const LINEAS_MENU=[['Torneos',[['calendario','Torneos'],['torneos','Lo nuevo'],['meta','Meta'],['pokedex','Pokédex'],['tipos','Tabla de tipos'],['velocidades','Velocidades'],['probabilidades','Probabilidades'],['comparar','Comparar Pokémon']]],['Combates',[['combates','Combates'],['ranked','Ranked'],['partidas','Analizar']]],['Equipo',[['equipo','Mi equipo'],['copiar','Comunidad'],['caja','Mi caja'],['cartas','Cartas'],['cruces','Tabla de cruces'],['copypaste','Importar y exportar'],['chat','Ayuda para tu equipo'],['ia','Pregunta a una IA']]],['Entrenar',[['rival','A quién sacar'],['ruta','Ruta a ranked'],['aprende','Aprende jugando']]],['Vídeos y directos',[['videos','Vídeos'],['obs','Panel de combate OBS']]]];
$('#m-menu').onclick=()=>{
 const z=$('#menuM-l'),d=$('#menuM');buscaM();
 z.innerHTML=LINEAS_MENU.map(([t,L],i)=>`<h4>${t}</h4><div class="lin9">${L.map(([k,n])=>`<button data-ir="${k}">${n}</button>`).join('')}${i===4?botonPantalla():''}</div>`).join('')+`<h4>Ayuda</h4><div class="lin9">${GUARDAR_APP}<a class="bt" href="contacto.html#fallos">Enviar un fallo o una idea</a></div>${archivoRegulacion()}`;
 $$('[data-ir]',z).forEach(b=>b.onclick=()=>{d.close();if(b.dataset.ir==='caja')return miCaja4();ir(b.dataset.ir)});
 $('.pantallaV',z).onclick=e=>alternaPantalla(e.currentTarget);
 d.showModal();d.scrollTop=0
};
$('#menuM-x').onclick=()=>$('#menuM').close();
// Con el menú abierto no se repinta la página: se cierra antes de cambiar de idioma
$('#idi').addEventListener('change',()=>$('#menuM').open&&$('#menuM').close(),true);
pantalla7.addEventListener('change',()=>{cabeceraM();navega();pintaSub()});cabeceraM();navega();

const cab=()=>{$('#reg').innerHTML=`<span>Regulación ${V_(esc(M.reg))}</span> · <span>datos del ${V_(fd(M.rev))}</span>`};
const valida=t=>{const r=repara({...t,mons:(t.mons||[]).filter(x=>P[x.s])});return {...r,mons:r.mons.map(limpio)}};let EQ=[],VID=[],malD=[],equiposAnteriores=[];
async function nube(){if(!window.claude?.use){try{const [p,k,m]=JSON.parse(sessionStorage.getItem('ec-ia'));if(IAS[p])conectaIA(p,k,m);if(U.tab==='equipo'&&U.eq==='chat')equipo()}catch{}return}claude.use('sample').then(async s=>{sample=s;if(s)try{const l=await s.limits();imgs=!!l.images}catch{}if(U.tab==='equipo'&&U.eq==='chat'&&!$('#h-t')?.value)equipo()}).catch(()=>{});
 try{const [d,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!d||!u)return;uid=await u.id();if(!uid)return;db=d;const [a,b]=await Promise.all([col('teams').get(),col('fights').get()]);const lee=s=>s.docs.map(x=>({...x.data(),id:x.id}));const A=lee(a).map(valida).filter(t=>t.name),B=lee(b).filter(f=>f.mine&&f.riv);
 const solo=(L,N)=>L.filter(x=>!N.some(y=>y.id===x.id));const ta=solo(teams,A),fa=solo(await combates8(),B);const pe=ls.g('pend',[]),pt=ta.filter(x=>pe.includes(x.id)),pf=fa.filter(x=>pe.includes(x.id));teams=a.metadata?.fromCache?[...ta,...A]:[...pt,...A];pt.forEach(x=>guarda('teams',x));pf.forEach(x=>guarda('fights',x));await Almacen.mete(B.filter(f=>f.ts).map(Almacen.deApunte),{auto:true,equipos:teams});teams.sort((x,y)=>(y.ts||0)-(x.ts||0));ls.s('teams',teams);if(!$('dialog[open]')&&!U.txt&&!U.sel.length&&!U.pens&&!document.activeElement?.matches('textarea,input'))ir(U.tab,1)}catch(e){db=null;aviso='Ahora mismo se guarda solo en este dispositivo.';pie()}}
// junta los archivos de la carpeta datos/ y aguanta si falta algo
function datosWeb(){destacados7=null;const N=NV,lis=x=>Array.isArray(x)?x:[];malD=[!window.NOVEDADES&&'novedades',!window.EQUIPOS&&'equipos',!window.SETS&&'sets'].filter(Boolean);S={};
 for(const [k,r] of Object.entries(window.SETS||{})){
  if(!P[k]||!Array.isArray(r?.s)){ciclo.archivo.push({titulo:r?.n||k,fecha:window.SETS_FECHA});continue}
  const lote={regulacion:window.SETS_REGULACION||'M-D',fecha:window.SETS_FECHA,...r};
  const sets=r.s.filter(o=>{
   if(ciclo.actual(lote)&&ciclo.actual({fecha:lote.fecha,...o})&&Array.isArray(o.m)&&permitido({...o,s:k}))return true;
   ciclo.archivo.push({titulo:P[k].e+' · '+(o.m||[]).map(m=>D.moves[m]?.e||m).join(', '),fecha:o.fecha||lote.fecha});return false
  });
  if(sets.length)S[k]={...r,s:sets}
 }
 const dia0=x=>/^\d{4}-\d\d-\d\d$/.test(x||'')?x:'',mu=N.masUsados||{};M={rev:dia0(N.actualizado)||dia0(window.SETS_FECHA)||new Date().toISOString().slice(0,10),reg:ciclo.reglas.id,fechaUso:dia0(mu.fecha),muestra:+mu.muestra||0,fu1:mu.fuente||'',fu2:/^https:/.test(mu.enlace||'')?mu.enlace:'',uso:lis(mu.lista).map(u=>[P[u[0]]?u[0]:busca(u[0]),+u[1]||0,u[2]]).filter(u=>P[u[0]]),novedades:lis(N.juego)};

 const vale=u=>/^https:\/\//.test(u||''),sinEnt=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,k==='enlace'?v:LoNuevo.texto(v)]));NOT=lis(N.noticias).filter(n=>n?.titulo&&vale(n.enlace)).map(sinEnt).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''));// País publicado por el canal (Social Blade, diciembre de 2026).
 const paisCanal={PokeAlex:'España',CybertronVGC:'Estados Unidos',WolfeyVGC:'Estados Unidos',THATSAplusONE:'Estados Unidos'};
 const destacadoId='n5QGnA8DH0I';
 const destacado={titulo:'EQUIPO creado RÁPIDO con ESTA APP 🔥 La app de equipos de mi hermano | Pokémon Champions VGC',titulo_en:"Building a Team Fast with My Brother’s App 🔥 | Pokémon Champions VGC",canal:'PokeFlacoVGC',enlace:'https://www.youtube.com/watch?v='+destacadoId,idioma:'español',fecha:'2026-12-19'};
 VID=lis(N.videos).filter(v=>v?.titulo&&vale(v.enlace)&&!v.enlace.includes(destacadoId)).map(sinEnt).map(v=>({...v,pais:v.pais||NV.canales?.find(x=>x.nombre===v.canal)?.pais||paisCanal[v.canal]||''})).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''));
 VID.unshift(destacado);
 CAL={rev:dia0(N.torneosRevisado),fu:lis(N.torneosFuentes).filter(f=>vale(f[1])),ev:lis(N.torneos).filter(e=>e?.nombre&&!isNaN(new Date(e.fecha))&&vale(e.enlace)).map(sinEnt).map(e=>({ti:CA_T[e.tipo]?e.tipo:'online',n:e.nombre,o:e.organiza,t:e.fecha,fin:Number.isFinite(Date.parse(e.fin))?e.fin:'',lu:e.lugar,pais:e.pais||'',es:e.inscripcion,ins:e.abre,cierre:Number.isFinite(Date.parse(e.cierre))?e.cierre:'',nacional:e.nacional,p:e.premio,precio:e.precio??e.cuota,j:e.apuntados,idi:e.idioma,eu:e.europa,of:e.oficial||e.tipo==='oficial',url:e.enlace}))};
 // Fichas comprobadas el 31-12-2026. Si la diaria ya las incluye, conserva sus datos.
 for(const e of CAL.ev){
  const cuota=/^Entrada\s+([0-9.,]+\s*(?:€|USD|EUR))$/i.exec(e.p||'');
  if(cuota){e.precio??=cuota[1];e.p=''}
 }
 const online=[
  {n:'VR January Challenge #1',t:'2027-01-02T14:00:00Z',precio:'11.50 USD',url:'https://battlefy.com/victoryroad/victory-road-january-challenge-1/6b324a6a2d6bd6001af4250e/info?infoTab=details'},
  {n:'RookideeVGC Qualifier',t:'2027-01-11T22:00:00Z',precio:0,p:'Blaziken ✨',url:'https://play.limitlesstcg.com/tournament/6ac16fd0245696afb3515917/details'}
 ];
 for(const x of online){
  const coinciden=CAL.ev.filter(e=>e.url===x.url||Date.parse(e.t)===Date.parse(x.t)&&e.n.startsWith(x.n));
  for(const previo of coinciden){previo.precio??=x.precio;previo.p||=x.p;if(previo.url==='https://circuit.victoryroad.pro/')previo.url=x.url}

 }
 // Para abrir basta con los equipos que se ven primero. El resto llega con traeEquipos()
 const pide=urgentes();ponEquipos(unicos(lis(window.EQUIPOS)).map((e,i)=>[e,i]).filter(([e])=>e.codigo||e.video||e.archivado||e.regulacion!==M.reg||pide.has(e.id)||String(e.equipo).split('EVs:').length>6).map(([e,i])=>preparaEq(conFichaPublicada(e),i)));
}
// ---------- equipos por partes ----------
// Abrir la página no espera a los miles de equipos: primero los que tienen ID, vídeo o todos los datos, y los que hagan falta por un enlace o por lo guardado
let equiposListos=false,falloEquipos=false,hechosEquipos=0,esperanEquipos=[];
const unicos=L=>{const vis=new Set;return L.filter(e=>e?.id&&!vis.has(e.id)&&vis.add(e.id))};
const urgentes=()=>new Set([...lista4('catalogo'),...ls.g('teams',[]).flatMap(t=>[t?.borrador,t?.com]),history.state?.ficha,/^#eq-/.test(location.hash)&&decodeURIComponent(location.hash.slice(4))].filter(Boolean));
function ponEquipos(L){
 EQ=L;M.equipos=EQ.filter(e=>!e.arch);destacados7=null;
 const conVideo=M.equipos.filter(e=>e.video);
 for(const v of VID)v.equipos=conVideo.filter(e=>e.video===v.enlace);
 PL=M.equipos.filter(e=>e.pes)
}
// Hace algo cuando estén todos. Si ya están, al momento
const conEquipos=fn=>{if(equiposListos)fn();else esperanEquipos.push(fn)};
const buscaEquipo=(id,fn)=>{if(referenciaAuto(id)||EQ.some(e=>e.id===id))fn();else conEquipos(()=>EQ.some(e=>e.id===id)&&fn())};
// Deja respirar a la página entre tanda y tanda. Con setTimeout, en segundo plano iría a una por segundo
const respiro=()=>new Promise(ok=>{const c=new MessageChannel;c.port1.onmessage=()=>{c.port1.close();ok()};c.port2.postMessage(0)});
let trayendo=false;
async function traeEquipos(){
 if(trayendo||equiposListos)return;
 trayendo=true;falloEquipos=false;avanceCo();
 try{
  let partes;
  try{partes=await EquiposPartes.trae()}catch{await new Promise(ok=>setTimeout(ok,3000));partes=await EquiposPartes.trae()}
  window.FICHAS_PUBLICADAS={...window.FICHAS_PUBLICADAS,...partes.detalles};
  const crudos=unicos(EquiposPartes.junta(window.EQUIPOS||[],partes,window.EQUIPOS_FIJOS)),L=[];
  await respiro();
  for(let i=0,t=performance.now(),dicho=t;i<crudos.length;i++){
   L.push(preparaEq(conFichaPublicada(crudos[i]),i));
   if(performance.now()-t>(document.hidden?100:24)){if(performance.now()-dicho>400){hechosEquipos=(i+1)/crudos.length;avanceCo();dicho=performance.now()}await respiro();t=performance.now()}
  }
  juntaRepetidos(L);ponEquipos(L);equiposListos=true
 }catch(e){console.error(e);falloEquipos=true;trayendo=false;avanceCo();if(esperaEq())ir(U.tab,1);return}
 trayendo=false;
 // Los guardados de antes que dependían de un equipo que aún no estaba
 if(teams.some(t=>!t.rev))alLibre(()=>{for(const t of teams)if(!t.rev){
  const v=valida(t);
  // Los mismos objetos de antes: puede haber un equipo abierto que los esté usando
  if(v.mons.length===t.mons.length){v.mons.forEach((x,i)=>{const o=t.mons[i];for(const k of Object.keys(o))delete o[k];Object.assign(o,x)});v.mons=t.mons}
  Object.assign(t,v)
 }});
 const L=esperanEquipos;esperanEquipos=[];
 if(document.activeElement===$('#nombre4')&&!$('#panel4').hidden&&$('#nombre4').value.trim())panel4('buscar');
 llegaronEquipos();
 for(const fn of L)try{fn()}catch(e){console.error(e)}
}
let tocada=false;for(const e of ['pointerdown','wheel','keydown','touchstart'])addEventListener(e,()=>{tocada=true},{passive:true,capture:true});
let yPendiente=0;
// Pone al día lo que se está viendo, sin mover la página a quien está leyendo
function llegaronEquipos(){
 if(!arrancada)return;
 if(U.tab==='copiar'){
  if(!$('#res-co'))return;
  const antes=$$('#res-co .verCo').map(b=>b.dataset.pl).join(),y=scrollY,leyendo=tocada&&$('.cabeCo').getBoundingClientRect().top<0;
  // Al leer la lista, la primera tarjeta se queda donde estaba aunque cambie lo de arriba
  const alto=()=>$('#res-co').firstElementChild?.getBoundingClientRect().top||0,a0=alto(),fija=()=>scrollBy({top:alto()-a0,behavior:'instant'});
  opcionesCo();avanceCo();
  if(leyendo&&visiblesCo().map(e=>e.id).join()!==antes){fija();toast('Ya están todos los equipos','Actualizar la lista',()=>{if($('#res-co')){pintaCo();$('.cabeCo').scrollIntoView({block:'start'})}});return}
  pintaCo();if(leyendo)fija();else scrollTo(0,!tocada&&yPendiente||y);return
 }
 // Donde solo había un aviso no hay nada que perder
 if(esperaEq())return void ir(U.tab,1);
 // Estas pestañas cuentan o enseñan equipos. Se vuelven a pintar con sus desplegables como estaban
 const tab=U.tab;
 if(['torneos','tablas','equipo'].includes(tab))alLibre(()=>{
  // Con algo escrito no se toca: se pondrá al día la próxima vez que se abra
  if(U.tab!==tab||$(zona()).querySelector('.archivo01[open],.archivo01[data-restored]')||$$('textarea,input',$(zona())).some(x=>x.value!==x.defaultValue))return;
  const z=zona(),abiertos=$$('details',$(z)).map(d=>d.open),y=scrollY;
  // Solo la zona: ir() llevaría al apartado principal
  clearInterval(reloj3);pintaTab();$$('details',$(z)).forEach((d,i)=>{if(abiertos[i])d.open=true});scrollTo(0,y)
 })
}
// Espera a que no haya una ventana abierta ni nadie escribiendo. El margen deja terminar la pulsación que ha soltado el campo
const libre=()=>!$('dialog[open]')&&!Ordenar.activo()&&!document.activeElement?.matches('textarea,input,select');
let paraLuego=[];
function alLibre(fn){if(libre())fn();else paraLuego.push(fn)}
const sueltaLuego=()=>setTimeout(()=>{if(!paraLuego.length||!libre())return;const L=paraLuego;paraLuego=[];for(const fn of L)fn()},400);
document.addEventListener('focusout',sueltaLuego);document.addEventListener('orden-fin',sueltaLuego);document.addEventListener('close',sueltaLuego,true);
// Trabajan con todo el catálogo desde que se abren
const ESPERA_EQ=new Set(['meta','directos','ia','practica']);
// En el directo de OBS no se enseña ningún aviso: los equipos vienen en el enlace
const esperaEq=()=>ESPERA_EQ.has(U.tab)&&!RZ.classList.contains('solo-obs');
function comprobarCiclo(){
 if(!ciclo.vigente||Date.now()>=ciclo.fin){
  document.documentElement.classList.remove('solo-obs','solo-mando','en-vivo');
  const area=document.createElement('main');
  area.innerHTML=`<h1>Regulación pendiente de verificar</h1><p>El catálogo ${esc(ciclo.reglas.id)} está archivado. No usamos sus movimientos ni sus sets para la nueva temporada.</p>
  ${archivoRegulacion()}<details class="box"><summary>Mis equipos anteriores</summary>${teams.map(t=>`<p>${esc(nombrePropio(t))} · ${esc(t.mons.map(x=>x.s).join(', '))}</p>`).join('')}</details><button class="go">Volver a comprobar</button>`;
  area.querySelector('button').onclick=()=>location.reload();document.body.replaceChildren(area);return false
 }
 return true
}
async function ini(prev){try{const r=await fetch('juego/datos.json',{cache:'no-cache'});if(!r.ok)throw 0;D=await r.json()}catch{document.body.dataset.tab='x';$('#s-inicio').classList.add('on');$('#in').innerHTML='<div class="box vacio"><h2>No se ha podido cargar la página</h2><p>Puede ser tu conexión. Prueba otra vez.</p><button class="go" id="z-r">Reintentar</button></div>';$('#z-r').onclick=()=>location.reload();return}
 Caja.inicia({ls,P,limpio,prohibido,reg:()=>M.reg});Object.values(D.items).forEach(i=>{if(i.s&&i.e===i.n)i.e=i.n==='Staraptite'?'Staraptorita':i.n.replace(/ite\b/,'ita')});D.mons.forEach(m=>P[m.n]=m);datosWeb();
 if(!window.claude?.use && !EN_LECTOR) {
   try {
     const {iniciar}=await import('./cuenta/inicio.mjs');
     // Convierte las cajas antiguas con el lector original antes de aislar la cuenta.
     const antigua=!ls.crudo('miCaja')&&Object.keys(localStorage).some(k=>/^ec-creador-.+-(caja|setsCaja)$/.test(k));
     if(antigua)Caja.datos();
     const conectada=await iniciar({
       ls, anteriores:()=>equiposAnteriores, prueba:false,
       proveedor:async()=>(await import('./cuenta/supabase.mjs')).acceso(),
       ocupado:()=>!arrancada||!!document.querySelector('dialog[open]')||
         document.activeElement?.matches('input,textarea,select,[contenteditable=true]')||!!U.pens,
       actualizar(){
         const todos=ls.g('teams',[]);
         equiposAnteriores=todos.filter(t=>(t.reg||'M-D')!==M.reg||!t.mons.every(x=>permitido(x)));
         teams=todos.filter(t=>!equiposAnteriores.includes(t)).map(valida);
         if(!teams.some(t=>t.id===U.team))U.team=teams[0]?.id||null;
         Object.assign(Caja.datos(),ls.g('miCaja',{v:1,reg:M.reg,h:[],c:{}}));
         if(U.tab==='equipo')equipo();
         if(U.tab==='copiar')ir('copiar',1);
       }
     })
     if(conectada){
       U.team=ls.g('team',null);
       if(antigua)Object.assign(Caja.datos(),ls.g('miCaja',{v:1,reg:M.reg,h:[],c:{}}));
     }
   }catch{aviso='La cuenta no está disponible. Se guarda solo en este dispositivo.'}
 }
 const guardados=ls.g('teams',[]);
 equiposAnteriores=guardados.filter(t=>(t.reg||'M-D')!==M.reg||!t.mons.every(x=>permitido(x)));
 teams=guardados.filter(t=>!equiposAnteriores.includes(t)).map(valida);Partidas.inicia({D,P,limpio,ls});ls.s('vis',(+ls.g('vis',0)||0)+1);
 if(!comprobarCiclo())return;
 iniciar4();
 const caduca=()=>{if(Date.now()>=ciclo.fin)location.reload();else setTimeout(caduca,Math.min(86400000,ciclo.fin-Date.now()+100))};
 caduca();addEventListener('pageshow',()=>{if(Date.now()>=ciclo.fin)location.reload()});
 if(prev?.U)Object.assign(U,prev.U);cab();pintaIdi();$('#idi').onchange=e=>idioma(e.target.value);const l0=recuperarInicio();if(l0!=='es'){await idioma(l0,1);if(LG!==l0&&RZ.lang!=='es')return;document.documentElement.removeAttribute('data-traduciendo');document.getElementById('idioma-carga')?.remove()}else ls.s('lang','es');const yCo=recuperaCo();pie();arrancada=true;ir(U.tab!=='inicio'?U.tab:decodeURI(location.hash.slice(1))||'inicio',1);if(U.tab==='copiar'){if(yCo&&!/^#eq-/.test(location.hash)){yPendiente=yCo;scrollTo(0,yCo)}const id=history.state?.ficha;if(id&&!$('dialog[open]'))buscaEquipo(id,()=>{if(history.state?.ficha===id&&!$('dialog[open]'))verEq(id)})}nube();
 // Primero se pinta la pantalla y luego se piden los demás equipos
 requestAnimationFrame(()=>setTimeout(traeEquipos));if(document.hidden)traeEquipos()}
for(const e of ['pagehide','visibilitychange'])addEventListener(e,()=>{if(arrancada&&(e==='pagehide'||document.hidden))apuntaCo()});
$('#cmp').onclick=()=>comparte('Entrenador Champions',BASE);$$('dialog').forEach(d=>{d.addEventListener('close',()=>{d.classList.remove('an');if(d.dataset.zona&&!(d.open&&$('#v9'))){d.removeAttribute('data-zona');if(!d.open)$('#v9')?.remove()}const z=$('#toast');if(d.contains(z))document.body.append(z);if(/^#eq-/.test(location.hash))try{history.replaceState(null,'',rutaURL()+'#copiar')}catch{}
 // Cerrada con el botón: se quita su entrada del historial, salvo que ya se haya ido a otro sitio
 if(d.id==='dlg')setTimeout(()=>{if(history.state?.ficha&&!d.open)history.back()})});d.addEventListener('click',e=>{if(e.target===d)d.close()})});
for(const t of [400,1500,4000,9000])setTimeout(repasa,t);for(const e of ['visibilitychange','pageshow','resize','focus'])addEventListener(e,()=>setTimeout(repasa,60));
const porHash=()=>{if(D&&arrancada){$$('dialog[open]').forEach(d=>d.close());const previo=history.state?.ec5;
 if(previo?.px&&P[previo.px]){U.px=previo.px;U.fx=previo.fx}
 if(location.hash==='#equipo')U.eq='mios';
 ir(decodeURI(location.hash.slice(1))||'inicio',1);
 if(previo||!movil7())vuelveA(previo?.y||0)}};addEventListener('hashchange',porHash);
// Hay pantallas que tardan en tener su alto (Ranked, partidas): en el móvil se insiste un momento hasta quedar donde estaba, salvo que se toque la página
let vuelta9=0;for(const e of ['touchstart','wheel','keydown'])addEventListener(e,()=>{vuelta9++},{passive:true,capture:true});
function vuelveA(y){
 const n=++vuelta9,fin=performance.now()+4000,h=location.hash;scrollTo({top:y,behavior:'instant'});
 if(!y||!pantalla7.matches)return;
 const paso=()=>{if(n!==vuelta9||location.hash!==h||performance.now()>fin)return;if(Math.abs(scrollY-y)>2)scrollTo({top:y,behavior:'instant'});setTimeout(paso,80)};setTimeout(paso,80)
}
window.claude?.hot?.snapshot(()=>({U:{...U,pics:[],pens:0}}));window.claude?.hot?.ready?claude.hot.ready(ini):ini(window.claude?.hot?.data);
}
