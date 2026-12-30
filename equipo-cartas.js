// La vista Cartas de Mi equipo: una carta por Pokémon, el álbum y la imagen del equipo entero.
// Se carga solo al abrirla. Las cartas se dibujan una sola vez: lo que se ve es lo que se descarga.
const EquipoCartas=(()=>{
 let K;   // lo que presta app.js en cada llamada
 const F=CartasFondos,FX=CartasEfectos,MG=CartasMega;
 const CORTO=['PS','Atq','Def','AtE','DefE','Vel'],W=750,H=1050,HUECOS=9;
 const ajustes=()=>{const a=K.ls.g('cartas',{})||{};return {estilo:a.estilo,oculto:!!a.oculto,mover:!!a.mover}};
 const ajusta=o=>K.ls.s('cartas',{...ajustes(),...o});

 // El estilo de cada carta del equipo: {id del equipo: {Pokémon: estilo}}
 const estilos=()=>{const e=K.ls.g('cartasEst',{});return e&&typeof e==='object'&&!Array.isArray(e)?e:{}};
 const estilo=(t,x)=>F.sana(estilos()[t.id]?.[x.s]||ajustes().estilo);
 function ponEstilo(t,L,e){const a=estilos();a[t.id]={...a[t.id]};for(const x of L)a[t.id][x.s]=e;if(!K.ls.s('cartasEst',a))K.toast('No se ha podido guardar.')}

 // Solo la piedra del set actual. El cambio es una vista temporal de esta carta.
 const equipada=x=>!(x.sc||'').includes('i')&&K.mega(x.s,x.i);
 // Sin la piedra puesta nunca sale la mega, tampoco si el set venía publicado así
 const visible=(x,activa)=>{const e=equipada(x),f=K.forma(x);return e&&!activa||!e&&f.st?K.P[x.s]:f};
 // Las megas puestas se recuerdan aparte: la página se repinta a menudo y no deben volver solas a su forma normal
 const megas=new Set,deMega=(t,x)=>t.id+'|'+x.s+'|'+x.i,sigueMega=(t,x)=>!!equipada(x)&&megas.has(deMega(t,x)),apuntaMega=(t,x,on)=>megas[on?'add':'delete'](deMega(t,x));
 // «gira» es la parte de la carta que da la vuelta
 function enlazaMega(z,x,activa,gira,cambia){
  const mega=equipada(x);
  if(!mega)return;
  const b=document.createElement('button'),nombre=K.obj(x.i);
  b.className='piedraG';b.type='button';(z.querySelector('.giraG')||z).append(b);
  const marca=()=>{
   b.setAttribute('aria-pressed',String(activa));
   b.title=nombre+' · '+(activa?'Volver a '+K.P[x.s].e:mega.e);
   b.setAttribute('aria-label',b.title)
  };
  marca();
  b.onclick=async v=>{
   v.stopPropagation();
   b.disabled=true;
   try{
    const m=visible(x,!activa);
    await foto(casa(m,x.shiny));
    if(!z.isConnected)return;
    const alta=!activa,C=mega.t.map(color);z.classList.add('megaEnMarcha');
    await MG.mega(z,{alta,gira,C:[C[0],C[1]||F.claro(C[0],.35),F.claro(C[0],.6)],cambia:()=>{activa=alta;marca();return cambia(activa,m)}})
   }finally{z.classList.remove('megaEnMarcha');b.disabled=false}
  }
 }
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
 const suyos=(m,e)=>F.colores(e.p,color(m.t[0]),m.t[1]?color(m.t[1]):F.claro(color(m.t[0]),.18));
 const fondo=(g,m,e,im,x,y,w,h,t=0)=>F.retrato(g,e,suyos(m,e),x,y,w,h,im?recorta(im).luz:.5,t);
 // Las imágenes traen márgenes distintos: se busca dónde está el Pokémon, y lo claro que es
 const recortes=new WeakMap;
 function recorta(im){
  if(recortes.has(im))return recortes.get(im);
  const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,n,n);const d=g.getImageData(0,0,n,n).data;let a=n,b=n,p=-1,q=-1,s=0,t=0,u=0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=d[(y*n+x)*4+3];if(v<40)continue;a=Math.min(a,x);p=Math.max(p,x);b=Math.min(b,y);q=Math.max(q,y);s+=v;t+=v*x;const i=(y*n+x)*4;u+=v*(.3*d[i]+.59*d[i+1]+.11*d[i+2])/255}
  if(p<0){a=b=0;p=q=n-1;s=1;t=n/2;u=.5}
  const k=im.naturalWidth/n,o={x:a*k,y:b*k,w:(p-a+1)*k,h:(q-b+1)*k,luz:u/s,peso:s>1?(t/s-a+.5)/(p-a+1):.5};
  recortes.set(im,o);return o
 }
 // Centrado en el hueco (x, y, w, h), apoyado abajo y con sombra
 function mono(g,im,m,x,y,w,h){
  if(!im)return pon(g,[...m.e][0],x+w/2,y+h*.72,h*.6,w,{al:'center',f:TIT,peso:800,c:'rgba(255,255,255,.85)'});
  const o=recorta(im),k=Math.min(w/o.w,h/o.h),a=o.w*k,b=o.h*k;
  // El centro es una mezcla del dibujo y de su peso: una cola larga no lo echa a un lado
  const X=Math.max(x,Math.min(x+w-a,x+w/2-a*(.5+o.peso)/2)),Y=y+(h-b)*.6;
  g.save();g.imageSmoothingQuality='high';g.shadowColor='rgba(12,4,34,.5)';const q=g.getTransform().a;g.shadowBlur=w*.008*q;g.shadowOffsetX=w*.008*q;g.shadowOffsetY=w*.014*q;g.drawImage(im,o.x,o.y,o.w,o.h,X,Y,a,b);g.restore()
 }
 function objeto(g,im,x,y,l){if(im){const k=l/Math.max(im.naturalWidth,im.naturalHeight),a=im.naturalWidth*k,b=im.naturalHeight*k;g.save();g.imageSmoothingQuality='high';g.drawImage(im,x+(l-a)/2,y+(l-b)/2,a,b);g.restore()}}
 // Lo que no está confirmado en el set se dice, no se inventa
 const datos=(x,oculto,activa=true)=>{const m=visible(x,activa),sc=x.sc||'',mg=activa&&K.mega(x.s,x.i),nat=!oculto&&!sc.includes('n')?K.NT[x.n]:null;
  return {m,mg,nombre:m.e,objeto:sc.includes('i')?K.tr('Objeto pendiente'):x.i?K.obj(x.i):K.tr('Sin objeto'),habilidad:mg?K.hab(mg.a[0]):sc.includes('a')?K.tr('Habilidad pendiente'):K.hab(x.a),
   nat,naturaleza:oculto?'':nat?nat[0]:K.tr('Naturaleza pendiente'),puntos:!oculto&&x.p.some(Boolean),st:x.p.map((_,k)=>K.stat(m,x,k)),movs:x.m.filter(k=>K.D.moves[k])}};
 function numeros(g,x,d,X,Y,w,t){
  const p=w/6;for(let k=0;k<6;k++){
   const cx=X+p*(k+.5),c=d.nat?.[1]===k?'#ff6464':d.nat?.[2]===k&&d.nat[1]?'#66b3ff':'#fff';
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
 async function carta(c,x,est,oculto,e=1,activa=true){
  const enPantalla=c.isConnected,vez=c.vez=(c.vez||0)+1,d=datos(x,oculto,activa),{m}=d,C=suyos(m,est),nn=est.n||['#c1fa58',F.claro(m.t[1]?color(m.t[1]):color(m.t[0]),.5)],[im,ob]=await Promise.all([foto(casa(m,x.shiny)),x.i&&!(x.sc||'').includes('i')?foto(K.fotosObj(x.i)):null,tipos(m,d.movs),letras()]);
  if(c.vez!==vez||enPantalla&&!c.isConnected)return false;   // ya se ha pedido otra encima
  const hueco=g=>{g.beginPath();g.moveTo(150,0);g.lineTo(W,0);g.lineTo(W,500);g.lineTo(150,590);g.closePath()},dentro=g=>{caja(g,11,11,W-22,H-22,37);g.clip()};
  // «capa»: la carta sin el fondo, con el hueco transparente. Encima de un fondo que se mueve
  const dibuja=(c,capa)=>{
  const g=lienzo(c,W,H,e);caja(g,0,0,W,H,46);g.fillStyle=F.marco(g,est.m,C,0,0,W,H);g.fill();g.save();caja(g,11,11,W-22,H-22,37);g.clip();
  g.fillStyle='#140b2b';g.fillRect(0,0,W,H);
  // Dibujo, cortado en diagonal
  g.save();hueco(g);g.clip();if(capa){g.globalCompositeOperation='destination-out';g.fillRect(150,0,W-150,590)}else fondo(g,m,est,im,150,0,W-150,590);g.restore();
  g.strokeStyle=nn[0];g.lineWidth=5;g.beginPath();g.moveTo(150,592);g.lineTo(W,502);g.stroke();
  const s=g.createLinearGradient(0,0,0,190);s.addColorStop(0,'rgba(16,6,40,.88)');s.addColorStop(.55,'rgba(16,6,40,.62)');s.addColorStop(1,'rgba(16,6,40,0)');g.fillStyle=s;g.fillRect(150,0,W-150,190);
  mono(g,im,m,190,128,510,400);
  pon(g,d.objeto,180,66,33,ob?430:530,{peso:800});pon(g,d.habilidad,180,106,27,ob?430:530,{peso:600,c:'#efe6ff'});
  if(ob){g.fillStyle='rgba(20,11,43,.6)';g.beginPath();g.arc(676,78,46,0,7);g.fill();objeto(g,ob,644,46,64)}
  // Banda con el nombre en vertical
  const v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,'#1f1146');v.addColorStop(1,'#0c0619');g.fillStyle=v;g.fillRect(0,0,150,H);g.fillStyle=est.p==='tipo'||est.p==='noche'?color(m.t[0]):C[1];g.fillRect(146,0,5,H);
  m.t.forEach((t,i)=>icono(g,t,44,40+i*78,66));
  g.save();g.translate(101,H-54);g.rotate(-Math.PI/2);const N=d.nombre.toLocaleUpperCase(K.loc()),ancho=H-127-m.t.length*80;pon(g,N,0,-9999,82,ancho,{f:TIT,peso:800,min:.3});
  // El degradado ocupa justo lo que mide el nombre
  const n=g.createLinearGradient(0,0,Math.min(ancho,g.measureText(N).width),0);n.addColorStop(.08,nn[0]);n.addColorStop(.92,nn[1]);pon(g,N,0,0,82,ancho,{f:TIT,peso:800,c:n,min:.3});g.restore();
  // Datos
  if(oculto)movimientos(g,d.movs,176,650,W-212,78,37);
  else{
   if(d.naturaleza)pon(g,d.naturaleza,W-36,582,33,330,{al:'right',c:'#e4d9ff'});
   if(d.puntos)numeros(g,x,d,172,634,W-206,33);else pon(g,K.tr('Puntos pendientes'),W-36,650,28,500,{al:'right',c:'#b9a7e6',peso:600});
   movimientos(g,d.movs,176,732,W-212,62,34)
  }
  pon(g,'ENTRENADOR CHAMPIONS',178,1014,20,400,{f:TIT,peso:800,c:'#b9a7e6'});caja(g,W-122,988,86,36,18);g.fillStyle='#c1fa58';g.fill();pon(g,K.reg,W-79,1014,22,70,{al:'center',peso:800,c:'#1b0a3d'});
  g.restore()
  };
  dibuja(c);if(!F.seMueve(est.f))return {};
  const capa=document.createElement('canvas');dibuja(capa,true);const g=c.getContext('2d');
  return {anima:t=>{g.save();dentro(g);g.save();hueco(g);g.clip();fondo(g,m,est,im,150,0,W-150,590,t);g.restore();g.drawImage(capa,150*e,0,(W-150)*e,600*e,150,0,W-150,600);g.restore()}}
 }
 // El equipo entero en una sola imagen, dos por fila
 async function poster(c,t,oculto){
  const FI=Math.ceil(t.mons.length/2),AT=oculto?372:480,CW=1500,CH=212+FI*(AT+26)+66;
  const [,L]=await Promise.all([letras(),Promise.all(t.mons.map(async x=>{
   const d=datos(x,oculto,sigueMega(t,x));
   const [im,ob]=await Promise.all([foto(casa(d.m,x.shiny)),x.i&&!(x.sc||'').includes('i')?foto(K.fotosObj(x.i)):null,tipos(d.m,d.movs)]);
   return {x,d,im,ob}
  }))]);
  // «capa»: todo menos los fondos que se mueven, que quedan transparentes
  const sitio=i=>[40+i%2*723,190+(i>>1)*(AT+26)],A=oculto?AT:352,marcoF=(g,X,Y)=>{caja(g,X,Y,697,AT,30);g.clip();g.beginPath();g.moveTo(X,Y);g.lineTo(X+322,Y);g.lineTo(X+266,Y+A);g.lineTo(X,Y+A);g.clip()};
  const dibuja=(c,capa)=>{
  const g=lienzo(c,CW,CH,1),l=g.createLinearGradient(0,0,CW,CH);l.addColorStop(0,'#6133de');l.addColorStop(.4,'#2c1466');l.addColorStop(1,'#100a23');g.fillStyle=l;g.fillRect(0,0,CW,CH);
  g.fillStyle='rgba(255,255,255,.045)';for(let i=0;i<16;i++){const q=i*Math.PI/8;g.beginPath();g.moveTo(1180,90);g.lineTo(1180+Math.cos(q-.08)*2400,90+Math.sin(q-.08)*2400);g.lineTo(1180+Math.cos(q+.08)*2400,90+Math.sin(q+.08)*2400);g.fill()}
  pon(g,'ENTRENADOR CHAMPIONS',40,66,26,800,{f:TIT,peso:800,c:'#c1fa58'});pon(g,t.name,40,148,68,oculto||!t.codigo?1230:980,{f:TIT,peso:800,min:.4});
  caja(g,CW-172,34,132,50,25);g.fillStyle='#c1fa58';g.fill();pon(g,K.reg,CW-106,70,30,110,{al:'center',peso:800,c:'#1b0a3d'});
  // El ID enseña los puntos dentro del juego: si se ocultan, tampoco sale
  if(t.codigo&&!oculto)pon(g,'ID '+t.codigo,CW-40,146,38,400,{al:'right',peso:800});
  L.forEach(({x,d,im,ob},i)=>{
   const est=estilo(t,x),[X,Y]=sitio(i),w=697,m=d.m;g.save();caja(g,X,Y,w,AT,30);g.fillStyle='#150c2e';g.fill();g.clip();
   g.save();g.beginPath();g.moveTo(X,Y);g.lineTo(X+322,Y);g.lineTo(X+266,Y+A);g.lineTo(X,Y+A);g.clip();if(capa&&F.seMueve(est.f)){g.globalCompositeOperation='destination-out';g.fillRect(X,Y,322,A);g.globalCompositeOperation='source-over'}else fondo(g,m,est,im,X,Y,322,A);
   const s=g.createLinearGradient(0,Y+A-130,0,Y+A);s.addColorStop(0,'rgba(16,6,40,0)');s.addColorStop(1,'rgba(16,6,40,.85)');mono(g,im,m,X+22,Y+66,238,A-134);g.fillStyle=s;g.fillRect(X,Y+A-130,322,130);g.restore();
   m.t.forEach((t,j)=>icono(g,t,X+16+j*50,Y+16,42));pon(g,d.nombre,X+18,Y+A-20,32,238,{f:TIT,peso:800,min:.45});
   if(ob)objeto(g,ob,X+336,Y+16,42);pon(g,d.objeto,X+(ob?390:338),Y+48,27,w-(ob?406:354),{peso:700,c:'#c1fa58'});
   pon(g,[d.habilidad,d.naturaleza].filter(Boolean).join(' · '),X+334,Y+88,23,w-352,{peso:600,c:'#d9ccf7'});movimientos(g,d.movs,X+330,Y+108,w-348,oculto?62:59,25);
   if(!oculto){if(d.puntos)numeros(g,x,d,X+14,Y+386,w-28,30);else pon(g,K.tr('Puntos pendientes'),X+w/2,Y+425,26,w-40,{al:'center',c:'#b9a7e6',peso:600})}
   g.restore();caja(g,X,Y,w,AT,30);g.strokeStyle=F.marco(g,est.m,suyos(m,est),X,Y,w,AT);g.lineWidth=6;g.stroke()
  });
  pon(g,'entrenadorchampions.com',CW/2,CH-28,24,1200,{al:'center',c:'#cdbdf2',peso:600})
  };
  dibuja(c);const vivas=L.map((o,i)=>({...o,i,est:estilo(t,o.x)})).filter(o=>F.seMueve(o.est.f));if(!vivas.length)return null;
  const capa=document.createElement('canvas');dibuja(capa,true);const g=c.getContext('2d');
  return T=>{for(const {d,im,i,est} of vivas){const [X,Y]=sitio(i);g.save();marcoF(g,X,Y);fondo(g,d.m,est,im,X,Y,322,A,T);g.restore()}g.drawImage(capa,0,0)}
 }
 const blob=c=>new Promise((ok,mal)=>c.toBlob(b=>b?ok(b):mal(Error('PNG')),'image/png'));
 const archivo=async(c,n)=>new File([await blob(c)],n,{type:'image/png'});
 const puedeCompartir=()=>{try{return !!navigator.canShare?.({files:[new File([''],'a.png',{type:'image/png'})]})}catch{return false}};
 const limpiaN=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'champions';
 const botones=()=>`${puedeCompartir()?'<button data-saca="comparte">Compartir</button>':''}<button data-saca="baja" class="v">Descargar</button>`;
 const baja=f=>{const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
 let videoPedido=null;const cargaVideo=()=>videoPedido??=new Promise((ok,mal)=>{const s=document.createElement('script');s.src='cartas-video.js?v=1';s.onload=ok;s.onerror=()=>{s.remove();videoPedido=null;mal(Error('red'))};document.head.append(s)});
 // Guardar o compartir una carta o la imagen del equipo, con los fondos en movimiento o quieta. Se ve antes de guardarla
 // «quieta» da el lienzo de la imagen y «viva», otro con la función que mueve sus fondos
 function guarda(nombre,quieta,viva){
  const d=document.createElement('dialog'),q=s=>d.querySelector(s);let fuera=false,url='';
  d.className='sacaG';d.setAttribute('aria-labelledby','saca-t');document.body.append(d);
  const abre=h=>{d.innerHTML='<div class="row"><h3 class="x" id="saca-t">Descargar</h3><button data-fin>Cerrar</button></div>'+h;q('[data-fin]').onclick=()=>d.close()};
  d.addEventListener('close',()=>{fuera=true;if(url)URL.revokeObjectURL(url);d.remove()},{once:true});
  const elige=(aviso='')=>{
   abre(`${aviso?`<p role="alert">${aviso}</p>`:''}<div class="opS"><button data-tipo="gif" class="v"><b>GIF</b><small>Se mueve solo al abrirlo</small></button><button data-tipo="video"><b>Vídeo</b><small>Para TikTok, Reels y X</small></button><button data-tipo="png"><b>Imagen</b><small>Quieta</small></button></div>`);
   K.$$('[data-tipo]',d).forEach(b=>b.onclick=()=>hace(b.dataset.tipo))
  };
  async function hace(k){
   abre('<p role="status">Preparando…</p><progress max="1" value="0"></progress>');
   try{
    let f;const n=limpiaN(nombre);
    if(k==='png')f=await archivo(await quieta(),n+'.png');
    else{
     await cargaVideo();if(k==='video'&&!CartasVideo.tipo())return elige('Este navegador no puede crear vídeos. Prueba con el GIF.');
     const {c,anima}=await viva();if(!anima)return elige('Estos fondos no se mueven. Elige uno con ▶ en «Fondo».');
     const b=await CartasVideo[k]({w:c.width,h:c.height,dibuja:(g,w,h,t)=>{anima(t);g.imageSmoothingQuality='high';g.drawImage(c,0,0,w,h)}},v=>{const p=q('progress');if(p)p.value=v},()=>fuera);
     if(!b)return;f=new File([b],n+(k==='gif'?'.gif':b.type.includes('mp4')?'.mp4':'.webm'),{type:b.type})
    }
    if(fuera)return;url=URL.createObjectURL(f);let puede=false;try{puede=!!navigator.canShare?.({files:[f]})}catch{}
    abre(`<div class="verS">${k==='video'?`<video src="${url}" autoplay loop muted playsinline></video>`:`<img src="${url}" alt="${K.esc(nombre)}">`}</div><div class="accG"><button data-baja class="v">Descargar</button>${puede?'<button data-comparte>Compartir</button>':''}</div>`);
    q('[data-baja]').onclick=()=>baja(f);if(puede)q('[data-comparte]').onclick=()=>navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')baja(f)})
   }catch(e){console.error(e);if(!fuera)elige('No se ha podido crear. Prueba otra vez.')}
  }
  elige();d.showModal()
 }
 // ---------- álbum: una lista de {id, x: set, e: estilo, o: puntos ocultos, r: regulación, t: cuándo} ----------
 const album=()=>{const l=K.ls.g('album',[]);return Array.isArray(l)?l.filter(c=>c?.x&&typeof c.x.s==='string'):[]};
 const pinta=c=>K.P[c.x.s]&&Array.isArray(c.x.m)&&Array.isArray(c.x.p);
 const formaAlbum=c=>visible(c.x,c.mega!==false);
 const igual=c=>JSON.stringify([K.limpio(c.x),F.sana(c.e),!!c.o,formaAlbum(c).n]);
 function mete(L,de,activa){
  const a=album(),ya=new Set(a.filter(pinta).map(igual)),n=L.map(x=>({id:K.uidn(),x:K.limpio(x),mega:!!activa(x),e:de(x),o:ajustes().oculto,r:K.reg,t:Date.now()})).filter(c=>!ya.has(igual(c)));
  if(!n.length){K.toast(L.length>1?'Ya tienes estas cartas en el álbum.':'Ya tienes esta carta en el álbum.');return false}
  if(!K.ls.s('album',[...a,...n])){K.toast('No se ha podido guardar.');return false}
  K.toast(n.length===1?'Carta guardada en el álbum':n.length+' cartas guardadas en el álbum');return true
 }
 const orden=()=>K.D.mons.filter(m=>!m.bo&&K.P[m.of||m.n]).map((m,i)=>({m,i})).sort((a,b)=>base(a.m)-base(b.m)||a.i-b.i).map(o=>o.m);
 // Las formas regionales van detrás de su Pokémon, como las megas
 const base=m=>{const q=K.IMG.p[m.of||m.n]?.[1]||9e5;if(q<1e4)return q;const r=K.IMG.p[(m.of||m.n).split('-')[0]]?.[1];return (r<1e4?r:q)+.5};

 // ---------- la carta en grande, con su taller ----------
 const NIT=1.5;   // la descargada, a 1125 × 1575
 // La de pantalla, a los puntos justos de esa pantalla: ni borrosa ni dentada al encogerla
 const nitida=z=>Math.max(.5,Math.min(2,z.clientWidth*(devicePixelRatio||1)*(visualViewport?.scale||1)/W));
 const TALLER=[['f','Fondo'],['p','Colores'],['n','Nombre'],['m','Marco'],['a','Efecto']];
 // grupo: cartas del álbum del mismo Pokémon. Sin grupo es una del equipo «t»
 function grande(x,t,grupo,alCambiar,activa=false){
  if(grupo)activa=grupo[0].mega!==false;const d=K.$('#dlg'),z=K.$('#dl'),q=(s)=>K.$(s,z);let i=0,parte='f',vez=0,tocada=false,e;
  const cual=()=>grupo?.[i],set=()=>cual()?.x||x,forma=()=>visible(set(),activa),oc=()=>cual()?!!cual().o:ajustes().oculto;
  d.classList.add('cartaD');d.addEventListener('close',()=>{d.classList.remove('cartaD');if(tocada)alCambiar?.()},{once:true});
  const enAlbum=o=>{const c=cual();Object.assign(c,o);const a=album(),k=a.find(k=>k.id===c.id);if(k){Object.assign(k,o);if(!K.ls.s('album',a))K.toast('No se ha podido guardar.')}};
  const vuela=()=>FX.lanza(q('.escenaG'),e.a,C()),dibuja=ini=>{const mia=++vez,B=K.$$('[data-saca]',z);B.forEach(b=>b.disabled=true);return carta(q('.giraG canvas'),set(),e,oc(),nitida(q('.escenaG')),activa).then(ok=>{if(!ok||mia!==vez)return;B.forEach(b=>b.disabled=false);CartasVivos.mueve(q('.giraG canvas'),ok.anima)}).catch(e=>console.error(e)).finally(()=>{if(ini&&d.open&&q('.vueloG'))vuela()})};
  const pon=o=>{if(q('[data-guarda]'))q('[data-guarda]').textContent=K.tr('Guardar en álbum');e={...e,...o};tocada=true;cual()?enAlbum({e}):ponEstilo(t,[x],e);marca();if('a' in o&&!('f' in o))vuela();else dibuja('a' in o)};
  const C=()=>suyos(forma(),e),igualN=(a,b)=>(a||[]).join().toLowerCase()===(b||[]).join().toLowerCase();
  const marca=()=>K.$$('[data-op]',z).forEach(b=>{const v=JSON.parse(b.dataset.op);b.setAttribute('aria-pressed',String(parte==='n'?igualN(v,e.n):v===e[parte]))});
  const op=(v,n,dentro)=>`<button class="opT" data-op="${K.esc(JSON.stringify(v))}">${dentro}<small>${n}</small></button>`,mues=c=>`<i style="background:${c}"></i>`,rueda=(v,k,n)=>`<input type="color" data-propio="${k}" value="${v}" aria-label="${n}">`;
  function tira(){
   const T=q('.tiraT'),L=C(),m=forma();
   T.innerHTML=parte==='f'?Object.entries(F.FONDOS)
     .filter(([k])=>!CartasVivos.esVivo(k)||k===e.f||CartasVivos.hay()).sort((a,b)=>F.seMueve(b[0])-F.seMueve(a[0])).map(([k,[n]])=>op(k,n,`<canvas width="180" height="180" data-f="${k}"></canvas>${F.seMueve(k)&&!CartasVivos.quieto()?'<i class="vivoT" aria-hidden="true">▶</i>':''}`)).join('')
    :parte==='p'?`<div class="propioT"><span>${(Array.isArray(e.p)?e.p:L.slice(0,3)).map((c,j)=>rueda(c,j,'Color '+(j+1))).join('')}</span><small>Los tuyos</small></div>`+Object.entries(F.PALETAS).map(([k,[n]])=>{const c=suyos(m,{p:k});return op(k,n,mues(`linear-gradient(90deg,${c.map((h,j)=>`${h} ${j*20}% ${j*20+20}%`).join()})`))}).join('')
    :parte==='n'?`<div class="propioT"><span>${(e.n||F.NOMBRES[0]).map((c,j)=>rueda(c,j,'Color '+(j+1))).join('')}</span><small>Los tuyos</small></div>`+op(null,'Automático','<i class="letraT">Aa</i>')+F.NOMBRES.map(c=>`<button class="opT" data-op="${K.esc(JSON.stringify(c))}" aria-label="Degradado ${K.V_(c.join(' '))}"><i class="letraT" data-nt style="--g:linear-gradient(90deg,${c.join()})">Aa</i></button>`).join('')
    :parte==='a'?Object.entries(FX.EFECTOS).map(([k,[n]])=>op(k,n,`<i class="cajaT"><i data-fx="${k}"></i></i>`)).join('')+op('azar','Cada vez uno','<i class="cajaT"><b data-nt>?</b></i>')
    :`<div class="propioT"><span>${rueda(/^#/.test(e.m)?e.m:'#ff5ea8',0,'Color del marco')}</span><small>El tuyo</small></div>`+Object.entries(F.MARCOS).map(([k,[n,...c]])=>op(k,n,mues(F.css(k==='paleta'?[L[0],L[3],L[1],L[2]]:c)))).join('');
   T.classList.toggle('dosT',parte!=='m');
   const ee=e,pendientes=new Set(K.$$('[data-f]',T));
   const previas=()=>{
    if(!T.isConnected||!d.open||!pendientes.size)return;
    const r=T.getBoundingClientRect(),inicio=performance.now();
    for(const c of pendientes){
     if(!c.isConnected)return;
     const b=c.getBoundingClientRect();
     if(b.bottom<r.top-90||b.top>r.bottom+90)continue;
     pendientes.delete(c);F.pinta(c.getContext('2d'),{...ee,f:c.dataset.f},L,0,0,180,180);
     if(performance.now()-inicio>5){turno=requestAnimationFrame(previas);return}
    }
   };
   let turno;
   T.onscroll=()=>{cancelAnimationFrame(turno);turno=requestAnimationFrame(previas)};
   turno=requestAnimationFrame(previas);
   K.$$('[data-fx]',T).forEach(b=>FX.muestra(b,b.dataset.fx));
   K.$$('[data-op]',T).forEach(b=>b.onclick=()=>pon({[parte]:JSON.parse(b.dataset.op),...(parte==='f'&&b.getAttribute('aria-pressed')==='true'?{v:e.v+1}:{})}));
   let reloj;K.$$('[data-propio]',T).forEach(b=>b.oninput=()=>{clearTimeout(reloj);reloj=setTimeout(()=>{if(!b.isConnected)return;const v=K.$$('[data-propio]',T).map(b=>b.value);pon({[parte]:parte==='m'?v[0]:v})},60)});
   marca();T.scrollLeft=T.scrollTop=0;const s=K.$('[aria-pressed=true]',T);
   if(s&&parte==='f'){
    const y=s.getBoundingClientRect().top-T.getBoundingClientRect().top;
    if(y+s.offsetHeight>T.clientHeight)T.scrollTop=y-(T.clientHeight-s.offsetHeight)/2
   }else if(s)T.scrollLeft=Math.max(0,s.offsetLeft-T.offsetLeft-T.clientWidth/2+40)
  }
  const re=()=>{
   const y=set(),n=forma().e;e=cual()?F.sana(cual().e):estilo(t,x);
   z.innerHTML=`<div class="hd"><div class="row"><h3 class="x" data-nt>${K.esc(n)}</h3><button id="z-c">Cerrar</button></div></div><div class="tallerG">
   <div class="cartaG"><div class="escenaG"><div class="haloG"></div><div class="giraG" title="Repetir el efecto"><div class="vueloG" style="opacity:0"><i class="dorsoG"></i><i class="cantoG"></i><i class="cantoG c2"></i><div class="caraG"><canvas width="${W}" height="${H}" role="img" aria-label="${K.esc(descr(y,n))}" data-nt></canvas><i class="brilloG"></i></div></div></div><div class="chispasG" aria-hidden="true"></div></div>
   ${grupo?.length>1?`<div class="row pasaG"><button data-pasa="-1">Anterior</button><b class="x" data-nt>${i+1} / ${grupo.length}</b><button data-pasa="1">Siguiente</button></div>`:''}</div>
   <div class="ladoG"><div class="seg" role="group" aria-label="Personalizar la carta">${TALLER.map(([k,t])=>`<button data-ta="${k}" aria-pressed="${k===parte}">${t}</button>`).join('')}</div><div class="tiraT"></div>
   <div class="extraG"><button data-foco>Pantalla completa</button><button data-azar>Al azar</button>${grupo||t.libre?'':'<button data-todas>Usar en todo el equipo</button>'}<button data-oc aria-pressed="${oc()}">Ocultar puntos</button></div>
   <div class="accG">${cual()?'<button data-quita>Quitar del álbum</button>':'<button data-guarda>Guardar en álbum</button>'}${botones()}</div></div></div>`;
   if(!d.open)d.showModal();dibuja(true);tira();MG.inclina(q('.escenaG'),q('.giraG'));q('.giraG').onclick=()=>FX.entrando(q('.escenaG'))?FX.salta(q('.escenaG')):vuela();
   q('[data-foco]').onclick=()=>foco(set(),e,oc(),activa,on=>{if(on===activa||!d.open)return;activa=on;if(!grupo){apuntaMega(t,x,on);tocada=true}re()});
   enlazaMega(q('.escenaG'),y,activa,q('.vueloG'),(on,m)=>{
    activa=on;if(!grupo){apuntaMega(t,x,on);tocada=true}q('h3').textContent=m.e;q('.giraG canvas').setAttribute('aria-label',descr(y,m.e));
    return dibuja()
   });
   const quieta=async()=>{const c=document.createElement('canvas'),t=CartasVivos.instante(q('.giraG canvas')),o=await carta(c,set(),e,oc(),NIT,activa);o.anima?.(t);return c};
   K.$$('[data-saca]',z).forEach(b=>b.onclick=()=>guarda(forma().e,quieta,async()=>{const c=document.createElement('canvas'),o=await carta(c,set(),e,oc(),1.44,activa);return {c,anima:o.anima}}));q('#z-c').onclick=()=>d.close();
   K.$$('[data-ta]',z).forEach(b=>b.onclick=()=>{parte=b.dataset.ta;K.$$('[data-ta]',z).forEach(q=>q.setAttribute('aria-pressed',String(q===b)));tira()});
   q('[data-azar]').onclick=()=>{const L=Object.keys(FX.EFECTOS).filter(k=>k!=='nada');pon({...F.sorpresa(),a:L[Math.floor(Math.random()*L.length)]});tira()};
   q('[data-oc]').onclick=()=>{if(q('[data-guarda]'))q('[data-guarda]').textContent=K.tr('Guardar en álbum');tocada=true;const v=!oc();cual()?enAlbum({o:v}):ajusta({oculto:v});q('[data-oc]').setAttribute('aria-pressed',String(v));dibuja()};
   if(q('[data-todas]'))q('[data-todas]').onclick=()=>{ponEstilo(t,t.mons,e);tocada=true;K.toast('Estilo puesto en todo el equipo')};
   K.$$('[data-pasa]',z).forEach(b=>b.onclick=()=>{i=(i+ +b.dataset.pasa+grupo.length)%grupo.length;activa=cual().mega!==false;re();q(`[data-pasa="${b.dataset.pasa}"]`).focus({preventScroll:true})});
   if(q('[data-guarda]'))q('[data-guarda]').onclick=()=>{if(mete([y],()=>e,()=>activa)){tocada=true;q('[data-guarda]').textContent=K.tr('Guardada ✓')}};
   if(q('[data-quita]'))q('[data-quita]').onclick=()=>{const c=cual();K.ls.s('album',album().filter(k=>k.id!==c.id));tocada=true;d.close();K.toast('Carta quitada del álbum','Deshacer',()=>{K.ls.s('album',[...album(),c]);alCambiar?.()})}
  };
  re();d.scrollTop=0
 }
 const descr=(x,n)=>[n||K.nomx(x),x.i&&K.obj(x.i),...x.m.filter(Boolean).map(K.mov)].filter(Boolean).join(', ');
 // ---------- a pantalla completa: la carta sola, con su fondo detrás, para grabarla o hacer una captura ----------
 async function foco(x,e,oc,activa,alCerrar){
  const d=document.createElement('dialog'),q=s=>d.querySelector(s),nombre=()=>visible(x,activa).e,C=()=>suyos(visible(x,activa),e);
  d.className='focoG';d.setAttribute('aria-label',K.tr('Pantalla completa'));
  d.innerHTML=`<canvas class="fondoFG" aria-hidden="true"></canvas><div class="centroFG"><div class="escenaG"><div class="haloG"></div><div class="giraG"><div class="vueloG"><i class="dorsoG"></i><i class="cantoG"></i><i class="cantoG c2"></i><div class="caraG"><canvas width="${W}" height="${H}" role="img" data-nt></canvas><i class="brilloG"></i></div></div></div><div class="chispasG" aria-hidden="true"></div></div>
   <p class="pieFG" data-nt><b></b><span>entrenadorchampions.com</span></p></div><div class="mandosFG"><button data-otra>Repetir</button><button data-fuera aria-label="Salir de pantalla completa">✕</button></div>`;
  document.body.append(d);
  // Primero la pantalla y luego la ventana: así queda por encima. En iPhone no existe y basta con la ventana
  const raiz=document.documentElement;let puesta=false;
  if(!document.fullscreenElement&&raiz.requestFullscreen)puesta=await Promise.race([raiz.requestFullscreen({navigationUI:'hide'}).then(()=>true,()=>false),new Promise(ok=>setTimeout(()=>ok(false),700))]);
  d.showModal();
  const cierra=()=>d.open&&d.close(),alSalir=()=>{if(puesta&&!document.fullscreenElement)cierra()},medida=()=>{clearTimeout(rm);rm=setTimeout(()=>{if(d.open){pintaFondo();dibuja()}},160)};let rm=0,rc=0;
  document.addEventListener('fullscreenchange',alSalir);addEventListener('resize',medida);
  d.addEventListener('close',()=>{document.removeEventListener('fullscreenchange',alSalir);removeEventListener('resize',medida);clearTimeout(rc);if(puesta&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});d.remove();alCerrar(activa)},{once:true});
  const z=q('.escenaG'),c=q('.caraG canvas'),f=q('.fondoFG');
  function pintaFondo(){
   const a=f.clientWidth,b=f.clientHeight,k=Math.min(1,1500/Math.max(a,b)*1)*Math.min(1.5,devicePixelRatio||1);f.width=Math.round(a*k);f.height=Math.round(b*k);const g=f.getContext('2d');
   const pinta=t=>F.pinta(g,e,C(),0,0,f.width,f.height,t);pinta(0);
   f.classList.toggle('pasea',!F.seMueve(e.f)&&!FX.quieto());CartasVivos.mueve(f,F.seMueve(e.f)?pinta:null,30)
  }
  const dibuja=async()=>{
   const ok=await carta(c,x,e,oc,nitida(z),activa);if(!ok)return;const m=visible(x,activa);
   CartasVivos.mueve(c,ok.anima,30);c.setAttribute('aria-label',descr(x,m.e));
   const L=e.n||['#c1fa58',F.claro(m.t[1]?color(m.t[1]):color(m.t[0]),.5)],n=q('.pieFG b');n.textContent=m.e;n.style.backgroundImage=`linear-gradient(90deg,${L.join()})`
  };
  // Los botones se esconden solos para que no salgan en la grabación. Un toque los devuelve
  const mandos=()=>{d.classList.remove('limpia');clearTimeout(rc);rc=setTimeout(()=>d.classList.add('limpia'),2600)};
  const vuela=()=>FX.lanza(z,e.a,C());
  d.addEventListener('pointermove',mandos);d.addEventListener('pointerdown',mandos);d.addEventListener('focusin',mandos);
  q('[data-fuera]').onclick=cierra;q('[data-otra]').onclick=vuela;
  d.onclick=v=>{if(!v.target.closest('.escenaG,.mandosFG'))cierra();else if(v.target.closest('.giraG')&&FX.entrando(z))FX.salta(z)};
  mandos();pintaFondo();z.style.visibility='hidden';await dibuja();if(!d.open)return;z.style.visibility='';
  MG.inclina(z,q('.giraG'),{solo:true,giro:24});
  enlazaMega(z,x,activa,q('.vueloG'),(on)=>{activa=on;pintaFondo();return dibuja()});vuela()
 }

 // ---------- la vista ----------
 const min=c=>Math.max(.4,Math.min(1,c.clientWidth*(devicePixelRatio||1)*1.25/W));
 // Por qué están quietas y cómo moverlas
 const avisoMov=()=>!CartasVivos.hay()?'<p class="movS" role="status">Este navegador no puede mover los fondos. Activa la aceleración por hardware en sus ajustes y reinícialo.</p>'
  :!CartasVivos.sistemaQuieto()?'':`<div class="movS">${ajustes().mover?'':'<span>Tu dispositivo tiene las animaciones desactivadas, por eso las cartas están quietas.</span>'}<button id="ca-mov"${ajustes().mover?'':' class="go"'}>${ajustes().mover?'Parar las animaciones':'Animar las cartas'}</button></div>`;
 const enlazaMov=re=>{const b=K.$('#ca-mov');if(b)b.onclick=()=>{const v=!ajustes().mover;ajusta({mover:v});CartasVivos.pide(v);re();K.$('#ca-mov')?.focus({preventScroll:true})}};
 const iconos={
  crea:'M12 5v14M5 12h14',
  album:'M5 4h13a1 1 0 0 1 1 1v15H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 17h16M8 4v13m4-8h3',
  foto:'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM3 17l5-5 4 4 3-3 6 5M16 9a1 1 0 1 0-2 0 1 1 0 1 0 2 0'
 };
 const iconoS=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconos[k]}"/></svg>`;
 function elegir(re,nombre){
  const abre=s=>{
   // La carta libre tiene su propio estilo y no ocupa una plaza en el equipo.
   const x=K.deMon(s),libre={id:'carta-libre',mons:[x],libre:true};
   grande(x,libre,null,re,sigueMega(libre,x))
  };
  if(nombre)abre(nombre);else K.elige('Elegir Pokémon',K.opMon(),abre)
 }
 function cartas(z,t){
  abierto=false;
  const a=ajustes(),hay=t.mons.length>0;
  const sugeridos=hay?[]:K.M.uso.map(([s])=>K.P[s]).filter(m=>m&&!m.of&&!m.bo).slice(0,3);
  z.innerHTML=`<div class="accionesS" data-completo="${t.mons.length===6}">
   <button id="ca-elegir" aria-haspopup="dialog">${iconoS('crea')}<span>Elegir Pokémon</span></button>
   <button id="ca-alb">${iconoS('album')}<span data-nt>${Orden.t("album")}</span></button>
   ${hay?`<button id="ca-img" aria-haspopup="dialog">${iconoS('foto')}<span data-nt>${t.mons.length===6?Orden.t("foto"):K.tr("Foto de equipo")}</span></button>`:''}
  </div>
  ${hay?`<small class="pistaCartas" data-nt>${Orden.t("zoom")}</small><div class="cartasS">${t.mons.map((x,i)=>`<button class="cartaS" data-ca="${i}" aria-label="Ver la carta de ${K.V_(K.esc(visible(x,sigueMega(t,x)).e))}"><span class="giraS"><canvas width="${W}" height="${H}"></canvas></span></button>`).join('')}</div>`:
   `<div class="box vacio vacioS"><h3>Cartas</h3><p>Elige un Pokémon para personalizar su carta y guardarla en tu álbum.</p><div class="rapidasS">${sugeridos.map(m=>`<button data-libre="${K.esc(m.n)}">${K.ficha(m,58)}${K.esc(m.e)}</button>`).join('')}</div><button id="ca-equipo">${t.id?'Añadir al equipo':'Crear equipo'}</button></div>`}
  ${hay?avisoMov():''}`;
  const re=()=>{if(z.isConnected)cartas(z,t)};enlazaMov(re);
  K.$('#ca-elegir',z).onclick=()=>elegir(()=>{if(a.oculto!==ajustes().oculto)re()});
  for(const b of z.querySelectorAll('[data-libre]'))b.onclick=()=>elegir(null,b.dataset.libre);
  if(hay)K.$('#ca-img',z).onclick=()=>imagen(t,re);
  else K.$('#ca-equipo',z).onclick=()=>{K.ir('equipo');if(t.id)K.$('#q-a')?.click()};
  K.$('#ca-alb',z).onclick=()=>{pag=null;busqueda='';binder(z,t);K.$('#al-v',z)?.focus({preventScroll:true})};
  K.$$('[data-ca]',z).forEach(b=>{
   const x=t.mons[b.dataset.ca],c=K.$('canvas',b);let activa=sigueMega(t,x);
   const pinta=()=>carta(c,x,estilo(t,x),a.oculto,min(c),activa).then(o=>{if(!o)return;CartasVivos.mueve(c,o.anima,24)}).catch(e=>console.error(e));
   pinta();b.onclick=()=>grande(x,t,null,re,activa);
   if(equipada(x)){
    const marco=document.createElement('div');marco.className='soporteMegaG';b.replaceWith(marco);marco.append(b);
    MG.inclina(marco,c.parentElement,{giro:14,pon:marco});enlazaMega(marco,x,activa,c.parentElement,(on,m)=>{activa=on;b.setAttribute('aria-label','Ver la carta de '+m.e);return pinta()});
    K.$('.piedraG',marco).addEventListener('click',()=>apuntaMega(t,x,!activa))
   }else MG.inclina(b,c.parentElement,{giro:14})
  })
 }
 let pag=null,solo=true,abierto=false,busqueda='';
 function binder(z,t){
  abierto=true;
  const A=album().filter(pinta).sort((a,b)=>b.t-a.t),de=new Map;
  for(const c of A){const n=formaAlbum(c).n;de.has(n)?de.get(n).push(c):de.set(n,[c])}
  const todos=orden(),mias=todos.filter(m=>de.has(m.n));
  z.innerHTML=`<div class="cabA"><button id="al-v">‹ Cartas</button><button id="al-crea">Elegir Pokémon</button>${t.mons.length?'<button id="al-mas">Añadir este equipo</button>':''}</div>
  <div class="binder"><div class="cabB"><h3 data-nt>${Orden.t("album")}</h3><span class="cuentaB">${mias.length} de ${todos.length}</span><button class="tg" id="al-solo" aria-pressed="${solo}">Solo las mías</button></div>
  <input id="al-busca" type="search" autocomplete="off" placeholder="Buscar Pokémon" aria-label="Buscar Pokémon en el álbum">
  <div class="pagB"></div></div>
  <small>El álbum se guarda en este navegador. <a href="#almacen">Copia de seguridad</a></small>${avisoMov()}`;
  const re=()=>{if(z.isConnected)binder(z,t)},q=s=>K.$(s,z),campo=q('#al-busca'),p=q('.pagB');
  enlazaMov(re);
  q('#al-v').onclick=()=>{cartas(z,t);q('#ca-alb').focus({preventScroll:true})};
  const ultimas=()=>{solo=true;busqueda='';pag=null;re()};
  q('#al-crea').onclick=()=>elegir(ultimas);
  if(q('#al-mas'))q('#al-mas').onclick=()=>{mete(t.mons,x=>estilo(t,x),x=>sigueMega(t,x));ultimas();q('#al-mas').focus({preventScroll:true})};
  q('#al-solo').onclick=()=>{solo=!solo;pag=0;re();q('#al-solo').focus({preventScroll:true})};
  campo.value=busqueda;
  campo.oninput=()=>{busqueda=campo.value;pag=0;lista()};
  function lista(){
   const filtro=K.nk(busqueda).trim(),L=(solo?mias:todos).filter(m=>!filtro||K.nk(m.e,m.n,m.es||'').includes(filtro)),N=Math.max(1,Math.ceil(L.length/HUECOS));
   if(pag==null)pag=A.length?Math.floor(L.findIndex(m=>m.n===formaAlbum(A[0]).n)/HUECOS):0;
   pag=Math.max(0,Math.min(N-1,pag));
   const V=L.slice(pag*HUECOS,(pag+1)*HUECOS);
   p.innerHTML=`
  ${V.length?`<div class="hojaB">${V.map(m=>{const G=de.get(m.n);return G?`<button class="cartaS" data-al="${K.esc(m.n)}" aria-label="Ver la carta de ${K.V_(K.esc(m.e))}"><span class="giraS"><canvas width="${W}" height="${H}"></canvas></span>${G.length>1?`<b class="masB" data-nt>×${G.length}</b>`:''}</button>`:`<div class="huecoB">${K.imagen('silB',[...casa(m),K.letra(m.e)],' loading="lazy"')}<small data-nt>${K.esc(m.e)}</small></div>`}).join('')}</div>`:`<p class="nadaB">${busqueda?'No hay coincidencias.':'Guarda tu primera carta para verla aquí.'}</p>`}
  <div class="pieB"${N===1?' hidden':''}><button data-pg7="-1"${pag?'':' disabled'}>Anterior</button><b data-nt>${pag+1} / ${N}</b><button data-pg7="1"${pag<N-1?'':' disabled'}>Siguiente</button></div>`;
   K.$$('[data-pg7]',p).forEach(b=>b.onclick=()=>{
    pag+=+b.dataset.pg7;lista();
    const btn=q(`[data-pg7="${b.dataset.pg7}"]`);
    (btn.disabled?q('[data-pg7]:not(:disabled)'):btn)?.focus({preventScroll:true});
    p.scrollIntoView({block:'start'})
   });
  K.$$('[data-al]',z).forEach(b=>{const G=de.get(b.dataset.al),c=K.$('canvas',b),e=F.sana(G[0].e);MG.inclina(b,c.parentElement,{giro:14});carta(c,G[0].x,e,G[0].o,min(c),G[0].mega!==false).then(o=>{if(!o)return;CartasVivos.mueve(c,o.anima,24)}).catch(e=>console.error(e));b.onclick=()=>grande(null,t,G,re)})
  }
  lista()
 }
 // La imagen del equipo, en su ventana
 function imagen(t,alCambiar){
  const d=K.$('#dlg'),z=K.$('#dl'),a=ajustes();
  z.innerHTML=`<div class="hd"><div class="row"><h3 class="x">Foto de equipo</h3><button id="z-c">Cerrar</button></div></div><canvas class="posterS" role="img" aria-label="Foto de equipo"></canvas>
  <button class="tg" data-oc aria-pressed="${a.oculto}">Ocultar puntos y naturaleza</button><div class="accG">${botones()}</div>`;
  const c=K.$('canvas',z),B=K.$$('[data-saca]',z);B.forEach(b=>b.disabled=true);K.$('#z-c').onclick=()=>d.close();K.$$('[data-saca]',z).forEach(b=>b.onclick=()=>guarda(t.name,async()=>c,async()=>{const c=document.createElement('canvas');return {c,anima:await poster(c,t,a.oculto)}}));
  K.$('[data-oc]',z).onclick=()=>{ajusta({oculto:!a.oculto});imagen(t,alCambiar);K.$('[data-oc]',z).focus({preventScroll:true});alCambiar()};
  poster(c,t,a.oculto).then(f=>{B.forEach(b=>b.disabled=false);CartasVivos.mueve(c,f,24)}).catch(e=>console.error(e));if(!d.open)d.showModal()
 }

 return {muestra:async(c,x,k,anterior)=>{
  K=k;CartasVivos.pide(ajustes().mover);
  // Una sí y una no lleva un fondo de los que fluyen; las demás, uno de los dibujados
  const vivo=CartasVivos.hay()&&!CartasVivos.esVivo(anterior),fondos=Object.keys(F.FONDOS).filter(f=>f!==anterior&&CartasVivos.esVivo(f)===vivo);
  const f=fondos[Math.floor(Math.random()*fondos.length)],o=await carta(c,x,F.sana({f,v:1+Math.floor(Math.random()*9999)}),false,.6);
  return {f,anima:o.anima}
 },abre:(z,t,K_)=>{K=K_;CartasVivos.pide(ajustes().mover);pag=null;z.classList.add('cartasV');abierto?binder(z,t):cartas(z,t)}}
})();
