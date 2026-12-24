// La vista Cartas de Mi equipo: una carta por Pokémon, el álbum y la imagen del equipo entero.
// Se carga solo al abrirla. Las cartas se dibujan una sola vez: lo que se ve es lo que se descarga.
const EquipoCartas=(()=>{
 let K;   // lo que presta app.js en cada llamada
 const ESTILOS=[['tipo','Color'],['brillo','Brillante'],['noche','Noche']];
 const CORTO=['PS','Atq','Def','AtE','DefE','Vel'],W=750,H=1050,HUECOS=9;
 const ajustes=()=>{const a=K.ls.g('cartas',{})||{};return {estilo:ESTILOS.some(e=>e[0]===a.estilo)?a.estilo:'tipo',oculto:!!a.oculto}};
 const ajusta=o=>K.ls.s('cartas',{...ajustes(),...o});

 // ---------- dibujo ----------
 const fotos=new Map,trazos={},logos={};
 // Los logos de tipo del juego. Si no cargan, icono() usa el dibujo propio de la página
 const tipos=(m,L)=>Promise.all([...new Set([...m.t,...L.map(k=>K.D.moves[k].t)])].map(async t=>{logos[t]??=await foto(K.fotosTipo(t))}));
 // La primera que cargue. Una que falla no se recuerda, por si vuelve la conexión
 function foto(urls){
  const k=urls.join();if(fotos.has(k))return fotos.get(k);
  const una=u=>new Promise(ok=>{const i=new Image(),t=setTimeout(()=>ok(null),6000);i.crossOrigin='anonymous';i.onload=()=>{clearTimeout(t);ok(i)};i.onerror=()=>{clearTimeout(t);ok(null)};i.src=u});
  const p=(async()=>{for(const u of urls){const i=await una(u);if(i)return i}fotos.delete(k);return null})();fotos.set(k,p);return p
 }
 const casa=(m,sh)=>K.fotos(m).filter(u=>u.includes('/other/home/')).map(u=>sh?u.replace('/home/','/home/shiny/'):u);
 const letras=()=>Promise.all(['800 40px Unbounded','400 30px Lexend','700 30px Lexend'].map(f=>document.fonts.load(f).catch(()=>{})));
 const TIT='Unbounded,Lexend,"Hiragino Sans","Noto Sans CJK JP","Noto Sans KR",sans-serif',TXT='Lexend,"Hiragino Sans","Noto Sans CJK JP","Noto Sans KR",sans-serif';
 const color=t=>K.TY[t][1];
 // Texto que baja de tamaño hasta caber. Devuelve el tamaño usado
 function pon(g,s,x,y,tam,ancho,{c='#fff',peso=700,f=TXT,al='left',min=.55}={}){
  let n=tam;g.textAlign=al;g.fillStyle=c;do g.font=`${peso} ${n}px ${f}`;while(g.measureText(s).width>ancho&&(n-=1)>tam*min);
  g.fillText(s,x,y,ancho);return n
 }
 const caja=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
 function icono(g,t,x,y,l){
  if(logos[t]){g.save();caja(g,x,y,l,l,l*.2);g.clip();g.imageSmoothingQuality='high';g.drawImage(logos[t],x,y,l,l);g.restore();return}
  g.save();g.fillStyle=color(t);caja(g,x,y,l,l,l*.26);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=l*.04;g.stroke();
  g.translate(x+l*.17,y+l*.17);g.scale(l*.66/24,l*.66/24);g.fillStyle='#fff';g.fill(trazos[t]??=new Path2D(K.EM[t]),'evenodd');g.restore()
 }
 // Fondo con los colores de sus tipos: rayos, facetas de brillo o noche
 function fondo(g,m,est,x,y,w,h){
  const a=color(m.t[0]),b=m.t[1]?color(m.t[1]):K.mez(a,-.35),cx=x+w*.52,cy=y+h*.55,R=Math.hypot(w,h);
  const l=g.createLinearGradient(x,y,x+w,y+h);
  if(est==='noche'){l.addColorStop(0,'#2a1658');l.addColorStop(1,'#0e0720')}else{l.addColorStop(0,K.mez(a,.28));l.addColorStop(.5,a);l.addColorStop(1,b)}
  g.fillStyle=l;g.fillRect(x,y,w,h);
  if(est==='brillo'){
   const C=['#ff9ad5','#ffe08a','#a6ffcb','#8ad7ff','#c9a3ff','#ffffff'],n=5,p=w/n,f=Math.ceil(h/p);g.globalCompositeOperation='overlay';
   for(let i=0;i<n;i++)for(let j=0;j<f;j++)for(const z of [0,1]){
    const q=(i*7+j*13+z*5)%C.length,X=x+i*p,Y=y+j*p;g.globalAlpha=.3+((i*5+j*3+z*7)%6)*.12;g.fillStyle=C[q];g.beginPath();
    if((i+j)%2){g.moveTo(X,Y);g.lineTo(X+p,Y+(z?p:0));g.lineTo(z?X:X+p,Y+p)}else{g.moveTo(X+p,Y);g.lineTo(X,Y+(z?p:0));g.lineTo(z?X+p:X,Y+p)}g.closePath();g.fill()
   }
   g.globalCompositeOperation='source-over';
  }else{
   g.fillStyle=est==='noche'?a:'#fff';g.globalAlpha=est==='noche'?.34:.13;
   for(let i=0;i<18;i++){const t=i*Math.PI/9+.08,d=i%2?.055:.09;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(t-d)*R,cy+Math.sin(t-d)*R);g.lineTo(cx+Math.cos(t+d)*R,cy+Math.sin(t+d)*R);g.fill()}
  }
  g.globalAlpha=1;const c=g.createRadialGradient(cx,cy,0,cx,cy,w*.55);c.addColorStop(0,est==='noche'?a+'99':'rgba(255,255,255,.42)');c.addColorStop(1,est==='noche'?a+'00':'rgba(255,255,255,0)');g.fillStyle=c;g.fillRect(x,y,w,h)
 }
 function mono(g,im,m,x,y,l){
  if(im){g.save();g.imageSmoothingQuality='high';g.shadowColor='rgba(12,4,34,.55)';g.shadowBlur=l*.05;g.shadowOffsetY=l*.03;g.drawImage(im,x,y,l,l);g.restore()}
  else pon(g,[...m.e][0],x+l/2,y+l*.68,l*.5,l,{al:'center',f:TIT,peso:800,c:'rgba(255,255,255,.75)'})
 }
 function objeto(g,im,x,y,l){if(im){g.save();g.imageSmoothingEnabled=false;g.drawImage(im,x,y,l,l);g.restore()}}
 // Lo que no está confirmado en el set se dice, no se inventa
 const datos=(x,oculto)=>{const m=K.forma(x),sc=x.sc||'',mg=K.mega(x.s,x.i),nat=!oculto&&!sc.includes('n')?K.NT[x.n]:null;
  return {m,mg,nombre:K.nomx(x),objeto:sc.includes('i')?K.tr('Objeto pendiente'):x.i?K.obj(x.i):K.tr('Sin objeto'),habilidad:mg?K.hab(mg.a[0]):sc.includes('a')?K.tr('Habilidad pendiente'):K.hab(x.a),
   nat,naturaleza:oculto?'':nat?nat[0]:K.tr('Naturaleza pendiente'),puntos:!oculto&&x.p.some(Boolean),st:x.p.map((_,k)=>K.stat(m,x,k)),movs:x.m.filter(k=>K.D.moves[k])}};
 function numeros(g,x,d,X,Y,w,t){
  const p=w/6;for(let k=0;k<6;k++){
   const cx=X+p*(k+.5),c=d.nat?.[1]===k?'#c1fa58':d.nat?.[2]===k&&d.nat[1]?'#ff9db4':'#fff';
   pon(g,K.tr(CORTO[k]),cx,Y,t*.58,p-4,{al:'center',c:'#b9a7e6',peso:600});pon(g,String(d.st[k]),cx,Y+t*1.05,t,p-4,{al:'center',peso:800,c});
   caja(g,X+p*k+5,Y+t*1.3,p-10,t*.24,t*.12);g.fillStyle='rgba(255,255,255,.14)';g.fill();
   if(x.p[k]){caja(g,X+p*k+5,Y+t*1.3,Math.max(t*.24,(p-10)*x.p[k]/32),t*.24,t*.12);g.fillStyle='#c1fa58';g.fill();pon(g,'+'+x.p[k],cx,Y+t*2.1,t*.56,p-4,{al:'center',c:'#c1fa58'})}
  }
 }
 function movimientos(g,L,X,Y,w,alto,t){
  L.forEach((k,i)=>{const v=K.D.moves[k],y=Y+i*alto;caja(g,X,y,w,alto-t*.28,t*.35);g.fillStyle='rgba(255,255,255,.075)';g.fill();
   const l=alto*.62,o=(alto-t*.28-l)/2,b=y+(alto-t*.28)/2+t*.36;icono(g,v.t,X+o,y+o,l);pon(g,K.mov(k),X+l+o*2+4,b,t,w-l-o*3-t*2.4,{peso:600});pon(g,v.c==='-'||!(v.p>1)?'—':String(v.p),X+w-t*.5,b,t,t*2,{al:'right',c:'#cdbdf2'})})
 }
 const lienzo=(c,w,h,e)=>{c.width=Math.round(w*e);c.height=Math.round(h*e);const g=c.getContext('2d');g.scale(e,e);return g};
 // Una carta, 750 × 1050. «e» la reduce para las miniaturas
 async function carta(c,x,est,oculto,e=1){
  const d=datos(x,oculto),{m}=d,a=color(m.t[0]),[im,ob]=await Promise.all([foto(casa(m,x.shiny)),x.i&&!(x.sc||'').includes('i')?foto(K.fotosObj(x.i)):null,tipos(m,d.movs),letras()]);
  const g=lienzo(c,W,H,e);caja(g,0,0,W,H,46);g.fillStyle=est==='noche'?'#c1fa58':'#f4eeff';g.fill();g.save();caja(g,11,11,W-22,H-22,37);g.clip();
  g.fillStyle='#140b2b';g.fillRect(0,0,W,H);
  // Dibujo, cortado en diagonal
  g.save();g.beginPath();g.moveTo(150,0);g.lineTo(W,0);g.lineTo(W,500);g.lineTo(150,590);g.fill();g.clip();fondo(g,m,est,150,0,W-150,590);g.restore();
  g.strokeStyle='#c1fa58';g.lineWidth=5;g.beginPath();g.moveTo(150,592);g.lineTo(W,502);g.stroke();
  const s=g.createLinearGradient(0,0,0,150);s.addColorStop(0,'rgba(16,6,40,.62)');s.addColorStop(1,'rgba(16,6,40,0)');g.fillStyle=s;g.fillRect(150,0,W-150,150);
  mono(g,im,m,208,92,484);
  pon(g,d.objeto,180,66,33,ob?430:530,{peso:800});pon(g,d.habilidad,180,106,27,ob?430:530,{peso:600,c:'#efe6ff'});
  if(ob){g.fillStyle='rgba(20,11,43,.6)';g.beginPath();g.arc(676,78,46,0,7);g.fill();objeto(g,ob,639,41,74)}
  // Banda con el nombre en vertical
  const v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,'#1f1146');v.addColorStop(1,'#0c0619');g.fillStyle=v;g.fillRect(0,0,150,H);g.fillStyle=a;g.fillRect(146,0,5,H);
  m.t.forEach((t,i)=>icono(g,t,44,40+i*78,66));
  g.save();g.translate(104,H-42);g.rotate(-Math.PI/2);const n=g.createLinearGradient(0,0,760,0);n.addColorStop(0,'#c1fa58');n.addColorStop(1,K.mez(m.t[1]?color(m.t[1]):a,.5));
  pon(g,d.nombre.toLocaleUpperCase(K.loc()),0,0,82,H-90-m.t.length*80,{f:TIT,peso:800,c:n,min:.3});g.restore();
  // Datos
  if(oculto)movimientos(g,d.movs,176,650,W-212,78,33);
  else{
   if(d.naturaleza)pon(g,d.naturaleza,W-36,582,28,330,{al:'right',c:'#e4d9ff'});
   if(d.puntos)numeros(g,x,d,172,634,W-206,33);else pon(g,K.tr('Puntos pendientes'),W-36,650,28,500,{al:'right',c:'#b9a7e6',peso:600});
   movimientos(g,d.movs,176,732,W-212,62,29)
  }
  pon(g,'ENTRENADOR CHAMPIONS',178,1014,20,400,{f:TIT,peso:800,c:'#b9a7e6'});caja(g,W-122,988,86,36,18);g.fillStyle='#c1fa58';g.fill();pon(g,K.reg,W-79,1014,22,70,{al:'center',peso:800,c:'#1b0a3d'});
  g.restore()
 }
 // El equipo entero en una sola imagen, dos por fila
 async function poster(c,t,est,oculto){
  const F=Math.ceil(t.mons.length/2),AT=oculto?372:480,CW=1500,CH=212+F*(AT+26)+66,L=await Promise.all([letras(),...t.mons.map(async x=>({x,d:datos(x,oculto),ti:await tipos(K.forma(x),x.m.filter(k=>K.D.moves[k])),im:await foto(casa(K.forma(x),x.shiny)),ob:x.i&&!(x.sc||'').includes('i')?await foto(K.fotosObj(x.i)):null}))]);L.shift();
  const g=lienzo(c,CW,CH,1),l=g.createLinearGradient(0,0,CW,CH);l.addColorStop(0,'#6133de');l.addColorStop(.4,'#2c1466');l.addColorStop(1,'#100a23');g.fillStyle=l;g.fillRect(0,0,CW,CH);
  g.fillStyle='rgba(255,255,255,.045)';for(let i=0;i<16;i++){const q=i*Math.PI/8;g.beginPath();g.moveTo(1180,90);g.lineTo(1180+Math.cos(q-.08)*2400,90+Math.sin(q-.08)*2400);g.lineTo(1180+Math.cos(q+.08)*2400,90+Math.sin(q+.08)*2400);g.fill()}
  pon(g,'ENTRENADOR CHAMPIONS',40,66,26,800,{f:TIT,peso:800,c:'#c1fa58'});pon(g,t.name,40,148,68,oculto||!t.codigo?1230:980,{f:TIT,peso:800,min:.4});
  caja(g,CW-172,34,132,50,25);g.fillStyle='#c1fa58';g.fill();pon(g,K.reg,CW-106,70,30,110,{al:'center',peso:800,c:'#1b0a3d'});
  // El ID enseña los puntos dentro del juego: si se ocultan, tampoco sale
  if(t.codigo&&!oculto)pon(g,'ID '+t.codigo,CW-40,146,38,400,{al:'right',peso:800});
  L.forEach(({x,d,im,ob},i)=>{
   const X=40+i%2*723,Y=190+(i>>1)*(AT+26),w=697,A=oculto?AT:352,m=d.m;g.save();caja(g,X,Y,w,AT,30);g.fillStyle='#150c2e';g.fill();g.clip();
   g.save();g.beginPath();g.moveTo(X,Y);g.lineTo(X+322,Y);g.lineTo(X+266,Y+A);g.lineTo(X,Y+A);g.clip();fondo(g,m,est,X,Y,322,A);
   const s=g.createLinearGradient(0,Y+A-130,0,Y+A);s.addColorStop(0,'rgba(16,6,40,0)');s.addColorStop(1,'rgba(16,6,40,.85)');mono(g,im,m,X+16,Y+22,262);g.fillStyle=s;g.fillRect(X,Y+A-130,322,130);g.restore();
   m.t.forEach((t,j)=>icono(g,t,X+16+j*50,Y+16,42));pon(g,d.nombre,X+18,Y+A-20,32,238,{f:TIT,peso:800,min:.45});
   if(ob)objeto(g,ob,X+334,Y+14,48);pon(g,d.objeto,X+(ob?390:338),Y+48,27,w-(ob?406:354),{peso:700,c:'#c1fa58'});
   pon(g,[d.habilidad,d.naturaleza].filter(Boolean).join(' · '),X+334,Y+88,23,w-352,{peso:600,c:'#d9ccf7'});movimientos(g,d.movs,X+330,Y+108,w-348,oculto?62:59,25);
   if(!oculto){if(d.puntos)numeros(g,x,d,X+14,Y+386,w-28,30);else pon(g,K.tr('Puntos pendientes'),X+w/2,Y+425,26,w-40,{al:'center',c:'#b9a7e6',peso:600})}
   g.restore();caja(g,X,Y,w,AT,30);g.strokeStyle='rgba(244,238,255,.85)';g.lineWidth=5;g.stroke()
  });
  pon(g,'alexxdelgado11-ui.github.io/entrenador-champions',CW/2,CH-28,24,1200,{al:'center',c:'#cdbdf2',peso:600})
 }
 const blob=c=>new Promise((ok,mal)=>c.toBlob(b=>b?ok(b):mal(Error('PNG')),'image/png'));
 const archivo=async(c,n)=>new File([await blob(c)],n,{type:'image/png'});
 const puedeCompartir=()=>{try{return !!navigator.canShare?.({files:[new File([''],'a.png',{type:'image/png'})]})}catch{return false}};
 const limpiaN=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'champions';
 const botones=()=>`${puedeCompartir()?'<button data-saca="comparte">Compartir</button>':''}<button data-saca="baja" class="v">Descargar</button>`;
 function enlazaSaca(z,c,nombre){
  const baja=f=>{const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
  K.$$('[data-saca]',z).forEach(b=>b.onclick=async()=>{try{const f=await archivo(c(),limpiaN(nombre())+'.png');if(b.dataset.saca==='baja')return baja(f);
   try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')baja(f)}}catch{K.toast('No se ha podido crear la imagen.')}})
 }

 // ---------- álbum: una lista de {id, x: set, e: estilo, o: puntos ocultos, r: regulación, t: cuándo} ----------
 const album=()=>{const l=K.ls.g('album',[]);return Array.isArray(l)?l.filter(c=>c?.x&&typeof c.x.s==='string'):[]};
 const pinta=c=>K.P[c.x.s]&&Array.isArray(c.x.m)&&Array.isArray(c.x.p);
 const igual=c=>JSON.stringify([K.limpio(c.x),c.e,!!c.o]);
 function mete(L){
  const a=album(),ya=new Set(a.filter(pinta).map(igual)),n=L.map(x=>({id:K.uidn(),x:K.limpio(x),e:ajustes().estilo,o:ajustes().oculto,r:K.reg,t:Date.now()})).filter(c=>!ya.has(igual(c)));
  if(!n.length)return K.toast(L.length>1?'Ya tienes estas cartas en el álbum.':'Ya tienes esta carta en el álbum.');
  K.toast(!K.ls.s('album',[...a,...n])?'No se ha podido guardar.':n.length===1?'Carta guardada en el álbum':n.length+' cartas guardadas en el álbum')
 }
 const orden=()=>K.D.mons.filter(m=>!m.bo&&K.P[m.of||m.n]).map((m,i)=>({m,i})).sort((a,b)=>base(a.m)-base(b.m)||a.i-b.i).map(o=>o.m);
 // Las formas regionales van detrás de su Pokémon, como las megas
 const base=m=>{const q=K.IMG.p[m.of||m.n]?.[1]||9e5;if(q<1e4)return q;const r=K.IMG.p[(m.of||m.n).split('-')[0]]?.[1];return (r<1e4?r:q)+.5};

 // ---------- la carta en grande ----------
 // grupo: cartas del álbum del mismo Pokémon. Sin grupo es una del equipo
 function grande(x,grupo,alCambiar){
  const d=K.$('#dlg'),z=K.$('#dl');let i=0,vez=0;
  const re=()=>{
   const c=grupo?.[i],y=c?c.x:x,est=c?c.e:ajustes().estilo,oc=c?!!c.o:ajustes().oculto,n=K.nomx(y);
   z.innerHTML=`<div class="hd"><div class="row"><h3 class="x" data-nt>${K.esc(n)}</h3><button id="z-c">Cerrar</button></div></div>
   <div class="cartaG"><div class="giraG"><canvas role="img" aria-label="${K.esc(descr(y))}" data-nt></canvas></div></div>
   ${grupo?.length>1?`<div class="row pasaG"><button data-pasa="-1">Anterior</button><b class="x" data-nt>${i+1} / ${grupo.length}</b><button data-pasa="1">Siguiente</button></div>`:''}
   <div class="seg" role="group" aria-label="Estilo de la carta">${ESTILOS.map(([k,t])=>`<button data-est="${k}" aria-pressed="${k===est}">${t}</button>`).join('')}</div>
   <button class="tg" data-oc aria-pressed="${oc}">Ocultar puntos y naturaleza</button>
   <div class="accG">${c?'<button data-quita>Quitar del álbum</button>':'<button data-guarda>Guardar en el álbum</button>'}${botones()}</div>`;
   const cv=K.$('canvas',z),mia=++vez,accs=K.$$('[data-saca]',z);cv.width=W;cv.height=H;accs.forEach(b=>b.disabled=true);
   carta(cv,y,est,oc).then(()=>{if(mia===vez)accs.forEach(b=>b.disabled=false)}).catch(e=>console.error(e));gira(K.$('.giraG',z));enlazaSaca(z,()=>cv,()=>n);
   const cambia=(o,f)=>{if(c){Object.assign(c,o);const a=album(),q=a.find(q=>q.id===c.id);if(q){Object.assign(q,o);K.ls.s('album',a)}}else ajusta('e' in o?{estilo:o.e}:{oculto:o.o});re();K.$(f,z)?.focus({preventScroll:true});alCambiar?.()};
   K.$('#z-c').onclick=()=>d.close();
   K.$$('[data-est]',z).forEach(b=>b.onclick=()=>cambia({e:b.dataset.est},`[data-est="${b.dataset.est}"]`));K.$('[data-oc]',z).onclick=()=>cambia({o:!oc},'[data-oc]');
   K.$$('[data-pasa]',z).forEach(b=>b.onclick=()=>{i=(i+ +b.dataset.pasa+grupo.length)%grupo.length;re();K.$(`[data-pasa="${b.dataset.pasa}"]`,z).focus({preventScroll:true})});
   if(K.$('[data-guarda]',z))K.$('[data-guarda]',z).onclick=()=>mete([y]);
   if(K.$('[data-quita]',z))K.$('[data-quita]',z).onclick=()=>{K.ls.s('album',album().filter(q=>q.id!==c.id));d.close();alCambiar?.();K.toast('Carta quitada del álbum','Deshacer',()=>{K.ls.s('album',[...album(),c]);alCambiar?.()})}
  };
  re();if(!d.open)d.showModal();d.scrollTop=0
 }
 const descr=x=>[K.nomx(x),x.i&&K.obj(x.i),...x.m.filter(Boolean).map(K.mov)].filter(Boolean).join(', ');
 // Se inclina siguiendo el ratón o el dedo, con un reflejo encima
 function gira(e){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  e.onpointermove=v=>{const r=e.parentElement.getBoundingClientRect(),x=(v.clientX-r.left)/r.width,y=(v.clientY-r.top)/r.height;e.style.setProperty('--ry',(x-.5)*22+'deg');e.style.setProperty('--rx',(.5-y)*16+'deg');e.style.setProperty('--lx',x*100+'%');e.style.setProperty('--ly',y*100+'%');e.classList.add('viva')};
  e.onpointerleave=e.onpointercancel=()=>{e.classList.remove('viva');e.style.removeProperty('--rx');e.style.removeProperty('--ry')}
 }

 // ---------- la vista ----------
 const min=()=>Math.min(1,.5*Math.max(1,devicePixelRatio||1));
 function cartas(z,t){
  if(!t.mons.length){z.innerHTML='<div class="box vacio"><p>Añade algún Pokémon para crear sus cartas.</p></div>';return}
  const a=ajustes();z.innerHTML=`<div class="cartasS">${t.mons.map((x,i)=>`<button class="cartaS" data-ca="${i}" aria-label="Ver la carta de ${K.V_(K.esc(K.nomx(x)))}"><canvas width="${W}" height="${H}"></canvas></button>`).join('')}</div>
  <div class="dosS"><button id="ca-img">Imagen del equipo</button><button id="ca-alb">Mi álbum</button></div>`;
  const re=()=>{if(z.isConnected)cartas(z,t)};K.$('#ca-img').onclick=()=>imagen(t,re);K.$('#ca-alb').onclick=()=>{pag=null;binder(z,t)};
  K.$$('[data-ca]',z).forEach(b=>{const x=t.mons[b.dataset.ca];carta(K.$('canvas',b),x,a.estilo,a.oculto,min()).catch(e=>console.error(e));b.onclick=()=>grande(x,null,re)})
 }
 let pag=null,solo=true;
 function binder(z,t){
  const A=album().filter(pinta).sort((a,b)=>b.t-a.t),de=new Map;for(const c of A){const n=K.forma(c.x).n;de.has(n)?de.get(n).push(c):de.set(n,[c])}
  const todos=orden(),L=solo?todos.filter(m=>de.has(m.n)):todos,N=Math.max(1,Math.ceil(L.length/HUECOS)),ult=A[0]&&todos.findIndex(m=>m.n===K.forma(A[0].x).n);
  if(pag==null)pag=ult>0?Math.floor(ult/HUECOS):0;pag=Math.max(0,Math.min(N-1,pag));
  const V=L.slice(pag*HUECOS,(pag+1)*HUECOS);
  z.innerHTML=`<div class="cabA"><button id="al-v">‹ Volver</button><button id="al-mas"${t.mons.length?'':' disabled'}>Añadir este equipo</button></div>
  <div class="binder"><div class="cabB"><h3>Mi álbum</h3><span class="cuentaB">${todos.filter(m=>de.has(m.n)).length} de ${todos.length}</span><button class="tg" id="al-solo" aria-pressed="${solo}">Solo las mías</button></div>
  ${V.length?`<div class="hojaB">${V.map(m=>{const G=de.get(m.n);return G?`<button class="cartaS" data-al="${K.esc(m.n)}" aria-label="Ver la carta de ${K.V_(K.esc(m.e))}"><canvas width="${W}" height="${H}"></canvas>${G.length>1?`<b class="masB" data-nt>×${G.length}</b>`:''}</button>`:`<div class="huecoB">${K.imagen('silB',[...casa(m),K.letra(m.e)],' loading="lazy"')}<small data-nt>${K.esc(m.e)}</small></div>`}).join('')}</div>`:'<p class="nadaB">Todavía no tienes cartas. Pulsa «Añadir este equipo».</p>'}
  <div class="pieB"><button data-pg7="-1"${pag?'':' disabled'}>Anterior</button><b data-nt>${pag+1} / ${N}</b><button data-pg7="1"${pag<N-1?'':' disabled'}>Siguiente</button></div></div>
  <small>El álbum se guarda solo en este navegador.</small>`;
  const re=()=>{if(z.isConnected)binder(z,t)};
  K.$('#al-v').onclick=()=>cartas(z,t);K.$('#al-mas').onclick=()=>{mete(t.mons);pag=null;re();K.$('#al-mas').focus({preventScroll:true})};
  K.$('#al-solo').onclick=()=>{solo=!solo;pag=solo?0:null;re();K.$('#al-solo').focus({preventScroll:true})};
  K.$$('[data-pg7]',z).forEach(b=>b.onclick=()=>{pag+=+b.dataset.pg7;re();const q=K.$(`[data-pg7="${b.dataset.pg7}"]`,z);(q.disabled?K.$('[data-pg7]:not(:disabled)',z):q)?.focus({preventScroll:true})});
  K.$$('[data-al]',z).forEach(b=>{const G=de.get(b.dataset.al);carta(K.$('canvas',b),G[0].x,G[0].e,G[0].o,min()).catch(e=>console.error(e));b.onclick=()=>grande(null,G,re)})
 }
 // La imagen del equipo, en su ventana
 function imagen(t,alCambiar){
  const d=K.$('#dlg'),z=K.$('#dl'),a=ajustes();
  z.innerHTML=`<div class="hd"><div class="row"><h3 class="x">Imagen del equipo</h3><button id="z-c">Cerrar</button></div></div><canvas class="posterS" role="img" aria-label="Imagen del equipo"></canvas>
  <button class="tg" data-oc aria-pressed="${a.oculto}">Ocultar puntos y naturaleza</button><div class="accG">${botones()}</div>`;
  const c=K.$('canvas',z),B=K.$$('[data-saca]',z);B.forEach(b=>b.disabled=true);K.$('#z-c').onclick=()=>d.close();enlazaSaca(z,()=>c,()=>t.name);
  K.$('[data-oc]',z).onclick=()=>{ajusta({oculto:!a.oculto});imagen(t,alCambiar);K.$('[data-oc]',z).focus({preventScroll:true});alCambiar()};
  poster(c,t,a.estilo,a.oculto).then(()=>B.forEach(b=>b.disabled=false)).catch(e=>console.error(e));if(!d.open)d.showModal()
 }

 return {abre:(z,t,K_)=>{K=K_;pag=null;z.classList.add('cartasV');cartas(z,t)}}
})();
