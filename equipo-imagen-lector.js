// Lee la pantalla de replicar equipo de Pokémon Champions dentro del navegador: busca las seis fichas, recorta cada dato y lo pasa a texto.
// La imagen no sale de aquí. Lo que significan los textos lo decide equipo-imagen-datos.js.
const ImagenLector=(()=>{
 // Medidas de la pantalla a 1440 × 810, desde la esquina de cada ficha: 562 × 143, y la siguiente está 601 a la derecha y 163 más abajo
 const AN=562,AL=143,DX=601,DY=163,X0=139,Y0=205;
 const CAMPO={nombre:[56,2,176,38],habilidad:[62,40,262,31],objeto:[62,75,262,31],m0:[370,10,180,28],m1:[370,41,180,30],m2:[370,75,180,30],m3:[370,108,180,30]};
 const NUM=[0,1,2,3,4,5].map(k=>{const y=40+33.7*(k%3),d=k>2?263:0;return {final:[148+d,y,53,27],puntos:[238+d,y,33,27],barra:[205+d,y+13.500],nombre:[64+d,y,86,27]}});
 // Colores de los iconos de tipo del juego
 const TIPO={Normal:0x9FA19F,Fire:0xE62829,Water:0x2980EF,Electric:0xFAC000,Grass:0x3FA129,Ice:0x3DCEF3,Fighting:0xFF8000,Poison:0x9141CB,Ground:0x915121,Flying:0x81B9EF,Psychic:0xEF4179,Bug:0x91A119,Rock:0xAFA981,Ghost:0x704170,Dragon:0x5060E1,Dark:0x624D4E,Steel:0x60A1B8,Fairy:0xEF70EF};
 const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
 const ctx=c=>c.getContext('2d',{willReadFrequently:true});

 async function abre(f){
  let b;try{b=await createImageBitmap(f,{imageOrientation:'from-image'})}catch{throw Error('imagen')}
  const e=Math.min(1,3200/Math.max(b.width,b.height)),c=lienzo(b.width*e,b.height*e),g=ctx(c);g.imageSmoothingQuality='high';g.drawImage(b,0,0,c.width,c.height);b.close();return c
 }
 // El morado de las fichas, aunque la foto esté oscura o amarillenta
 const morado=(r,g,b,tenue)=>{const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;if(M!==b||M<(tenue?30:55)||d<(tenue?Math.max(14,M*.13):M*.2))return false;const h=240+60*(r-g)/d;return h>228&&h<285};
 // Manchas moradas con forma de ficha
 function manchas(c,W,tenue=false){
  const w=Math.min(W,c.width),h=Math.round(c.height*w/c.width),t=lienzo(w,h),g=ctx(t);g.imageSmoothingQuality='high';g.drawImage(c,0,0,w,h);
  const d=g.getImageData(0,0,w,h).data,q=new Uint8Array(w*h),L=[],pila=[];
  for(let i=0;i<w*h;i++)q[i]=morado(d[i*4],d[i*4+1],d[i*4+2],tenue);
  for(let i=0;i<w*h;i++){if(q[i]!==1)continue;let x0=w,x1=0,y0=h,y1=0,n=0;const X=new Uint16Array(w),Y=new Uint16Array(h);pila.push(i);q[i]=2;
   while(pila.length){const p=pila.pop(),x=p%w,y=(p-x)/w;n++;X[x]++;Y[y]++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
    if(x&&q[p-1]===1){q[p-1]=2;pila.push(p-1)}if(x<w-1&&q[p+1]===1){q[p+1]=2;pila.push(p+1)}if(y&&q[p-w]===1){q[p-w]=2;pila.push(p-w)}if(y<h-1&&q[p+w]===1){q[p+w]=2;pila.push(p+w)}}
   // El borde es donde el morado ocupa más de la mitad: los dibujos de los Pokémon asoman por fuera y no cuentan
   while(x0<x1&&X[x0]*2<y1-y0)x0++;while(x1>x0&&X[x1]*2<y1-y0)x1--;while(y0<y1&&Y[y0]*2<x1-x0)y0++;while(y1>y0&&Y[y1]*2<x1-x0)y1--;
   const a=x1-x0+1,b=y1-y0+1;if(a>w*.06&&a/b>2.6&&a/b<5.4&&n>a*b*.5)L.push({x:(x0+x1+1)/2/w*c.width,y:(y0+y1+1)/2/w*c.width,a:a/w*c.width,b:b/w*c.width})}
  return L
 }
 // Seis fichas en dos columnas y tres filas. Con cuatro o cinco a la vista se deduce el resto. Puede haber dos pantallas en la misma imagen
 function pantallas(c){
  const normal=buscaFichas(c);
  if(normal.length>1||normal[0]?.puesto.length===6)return normal;
  let mejor=normal;
  // Busca la cuadrícula en miniaturas giradas. Solo se transforma la posición
  // de las fichas: las letras se leen del original, sin volver a comprimirlo.
  const e=Math.min(1,900/Math.max(c.width,c.height)),w=c.width*e,h=c.height*e;
  for(const grados of [0,10,-10,20,-20]){
   const a=grados*Math.PI/180,u=Math.cos(a),v=Math.sin(a);
   const mini=lienzo(Math.abs(w*u)+Math.abs(h*v),Math.abs(h*u)+Math.abs(w*v)),g=ctx(mini);
   g.translate(mini.width/2,mini.height/2);g.rotate(a);
   g.drawImage(c,-w/2,-h/2,w,h);
   const lista=buscaFichas(mini,true);
   if((lista[0]?.puesto.length||0)<=(mejor[0]?.puesto.length||0))continue;
   mejor=lista.map(p=>{
    const T=(x,y)=>{
     const [i,j]=p.T(x,y),dx=i-mini.width/2,dy=j-mini.height/2;
     return [c.width/2+(dx*u+dy*v)/e,c.height/2+(dy*u-dx*v)/e]
    };
    T.escala=p.T.escala/e;return {...p,T}
   });
   if(mejor[0].puesto.length===6)break
  }
  return mejor
 }
 function buscaFichas(c,tenue=false){
  let mejor=[];
  for(const W of tenue?[900]:[900,1500,600]){const L=manchas(c,W,tenue),R=[];
   for(const o of L)for(let f=0;f<3;f++)for(let k=0;k<2;k++){
    const puesto=[];let error=0;
    for(let j=0;j<3;j++)for(let i=0;i<2;i++){const x=o.x+(i-k)*o.a*DX/AN,y=o.y+(j-f)*o.a*DY/AN;let z=null,m=o.a*.13;
     for(const p of L){const e=Math.hypot(p.x-x,p.y-y);if(e<m&&Math.abs(p.a/o.a-1)<.15&&Math.abs(p.b/o.b-1)<.3){m=e;z=p}}if(z){puesto.push({i,j,p:z});error+=m}}
    if(puesto.length>=4&&new Set(puesto.map(p=>p.i)).size>1&&new Set(puesto.map(p=>p.j)).size>1)R.push({puesto,error})}
   R.sort((a,b)=>b.puesto.length-a.puesto.length||a.error-b.error);
   const usadas=new Set,S=[];for(const r of R){if(r.puesto.some(p=>usadas.has(p.p)))continue;r.puesto.forEach(p=>usadas.add(p.p));S.push(r)}
   if(S.reduce((a,r)=>a+r.puesto.length,0)>mejor.reduce((a,r)=>a+r.puesto.length,0))mejor=S;
   if(mejor.length&&mejor.every(r=>r.puesto.length===6))break}
  return mejor.map(r=>({puesto:r.puesto,T:ajusta(r.puesto)})).filter(r=>r.T).sort((a,b)=>a.T(0,0)[1]-b.T(0,0)[1]||a.T(0,0)[0]-b.T(0,0)[0])
 }
 function resuelve(A,B){const n=B.length;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;if(Math.abs(A[p][i])<1e-9)return null;[A[i],A[p]]=[A[p],A[i]];[B[i],B[p]]=[B[p],B[i]];for(let j=0;j<n;j++){if(j===i)continue;const f=A[j][i]/A[i][i];for(let k=i;k<n;k++)A[j][k]-=f*A[i][k];B[j]-=f*B[i]}}return B.map((b,i)=>b/A[i][i])}
 // De las medidas de la pantalla original a la imagen: gira, inclina y, en las fotos hechas de lado, corrige la perspectiva
 function ajusta(L){
  const N=L.map(({i,j,p})=>[i*DX+AN/2,j*DY+AL/2,p.x,p.y]),U=600;
  const minimos=(F,Y)=>{const n=F[0].length,A=Array.from({length:n},()=>Array(n).fill(0)),B=Array(n).fill(0);F.forEach((f,q)=>{for(let a=0;a<n;a++){B[a]+=f[a]*Y[q];for(let b=0;b<n;b++)A[a][b]+=f[a]*f[b]}});return resuelve(A,B)};
  const F=N.map(([x,y])=>[x/U,y/U,1]),a=minimos(F,N.map(n=>n[2])),b=minimos(F,N.map(n=>n[3]));if(!a||!b)return null;
  const T=(x,y)=>[(a[0]*x+a[1]*y)/U+a[2],(b[0]*x+b[1]*y)/U+b[2]];T.escala=Math.hypot(a[0],b[0])/U;
  const falla=T=>Math.max(...N.map(([x,y,u,v])=>{const [p,q]=T(x,y);return Math.hypot(p-u,q-v)}))/T.escala;
  if(falla(T)<4||N.length<6)return T;
  const G=[],Y=[];for(const [x0,y0,u,v] of N){const x=x0/U,y=y0/U;G.push([x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]);Y.push(u,v)}
  const h=minimos(G,Y);if(!h)return T;const H=(x0,y0)=>{const x=x0/U,y=y0/U,z=h[6]*x+h[7]*y+1;return [(h[0]*x+h[1]*y+h[2])/z,(h[3]*x+h[4]*y+h[5])/z]};H.escala=T.escala;return falla(H)<falla(T)?H:T
 }
 // Un trozo de la pantalla original, sacado de la imagen con la transformación puesta. «e» son los puntos por cada uno de los originales
 function trozo(I,T,[x,y,w,h],e){
  const W=Math.round(w*e),H=Math.round(h*e),o=new Uint8ClampedArray(W*H*4),{data:d,width:A,height:B}=I;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const [u,v]=T(x+(i+.5)/e,y+(j+.5)/e),a=Math.max(0,Math.min(A-1.001,u-.5)),b=Math.max(0,Math.min(B-1.001,v-.5)),p=a|0,q=b|0,s=a-p,t=b-q,k=(q*A+p)*4,z=(j*W+i)*4;
   for(let c=0;c<3;c++)o[z+c]=(d[k+c]*(1-s)+d[k+4+c]*s)*(1-t)+(d[k+A*4+c]*(1-s)+d[k+A*4+4+c]*s)*t;o[z+3]=255}
  return new ImageData(o,W,H)
 }
 // Las letras son blancas y el fondo, morado: en el verde es donde más se separan. Salen en negro sobre blanco, con el contraste de cada recorte
 // «fino» adelgaza los trazos: el chino tiene letras tan apretadas que con todo el contraste se vuelven una mancha
 function limpia(I,fino=false){
  const {data:d,width:w,height:h}=I,g=new Uint8Array(w*h),H=new Uint32Array(256);for(let i=0;i<g.length;i++){g[i]=d[i*4+1];H[g[i]]++}
  const corte=p=>{let n=0;for(let v=0;v<256;v++){n+=H[v];if(n>=g.length*p)return v}return 255},fondo=corte(.45),luz=corte(.985),r=luz-fondo;
  const c=lienzo(w+24,h+24),x=ctx(c);x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);if(r<(luz<110?18:28))return {c,vacio:true,contraste:r};
  for(let i=0;i<g.length;i++){const q=(g[i]-fondo)/r,v=255-Math.max(0,Math.min(255,(fino?Math.max(0,(q-.3)/.7)**1.5:(q-.22)*1.55)*255));d[i*4]=d[i*4+1]=d[i*4+2]=v}
  x.putImageData(I,12,12);return {c,vacio:false,contraste:r}
 }
 // La pestaña se conoce por las doce barritas que hay entre el valor y los puntos
 function esStats(I,T){let si=0;for(let n=0;n<6;n++){const [a,b]=[n%2*DX,(n>>1)*DY];for(const {barra:[x,y]} of NUM){const z=trozo(I,T,[a+x+3,b+y-9,30,20],1).data,f=[];for(let j=0;j<20;j++){let s=0;for(let i=0;i<30;i++)s+=z[(j*30+i)*4+2];f.push(s/30)}
   const centro=Math.min(...f.slice(6,14)),lado=(f[1]+f[2]+f[17]+f[18])/4;if(lado-centro>lado*.18)si++}}return si>=24}
 const media=I=>{const s=[0,0,0],n=I.data.length/4;for(let i=0;i<n;i++)for(let c=0;c<3;c++)s[c]+=I.data[i*4+c]/n;return s};
 // Flecha roja: sube. Flecha azul: baja
 function flechas(I,T,a,b){
  const v=NUM.map(({nombre:[x,y,w,h]})=>{const z=trozo(I,T,[a+x,b+y,w,h],1).data;let r=0,c=0;for(let i=0;i<z.length;i+=4){const [R,G,B]=[z[i],z[i+1],z[i+2]];if(R>B+25&&R>G+45)r++;if(G>R+45&&B>R+45)c++}return [r,c]});
  const m=k=>{const o=v.map((q,i)=>[q[k],i]).slice(1).sort((x,y)=>y[0]-x[0]);return o[0][0]>=8&&o[0][0]>o[1][0]*2?o[0][1]:o[0][0]<4?0:null};
  return {sube:m(0),baja:m(1)}
 }
 function iconos(I,T,a,b){
  const lee=x=>{const z=trozo(I,T,[a+x-9,b+9.5,18,18],1).data,L=[];for(let i=0;i<z.length;i+=4)if(Math.min(z[i],z[i+1],z[i+2])<200)L.push([z[i],z[i+1],z[i+2]]);if(L.length<60)return null;return [0,1,2].map(c=>L.map(p=>p[c]).sort((p,q)=>p-q)[L.length>>1])};
  const s=lee(248),tipos=[276,307].map(x=>{const c=lee(x);if(!c)return null;const o=Object.entries(TIPO).map(([k,v])=>[k,Math.hypot((v>>16)-c[0],(v>>8&255)-c[1],(v&255)-c[2])]).sort((p,q)=>p[1]-q[1]);return o[0][1]<60?o[0][0]:null}).filter(Boolean);
  return {sexo:!s?'':s[2]>s[0]+80?'M':s[0]>s[2]+50?'F':'',tipos}
 }

 // Lo llena que está cada barrita, de 0 a 32. Es naranja, o amarilla en algunos Pokémon; la parte vacía es azul
 function barras(I,T,a,b){return NUM.map(({barra:[x,y]})=>{const z=trozo(I,T,[a+x-2,b+y-2,40,4],1).data;let n=0;for(let i=0;i<40;i++){let s=0;for(let j=0;j<4;j++){const k=(j*40+i)*4;if(z[k]>z[k+2]+40)s++}if(s>1)n++}return Math.min(32,n/36*32)})}
 const cifra=t=>/^\d{1,3}$/.test(t)?+t:null;

 // ---------- La lectura entera ----------
 // lee(lienzo, idioma) devuelve el texto. avisa(paso, total) va contando fichas. señal es un AbortSignal
 async function extrae(c,P,{lee,avisa=()=>{},idioma,solo=null,señal}){
  const I=P.I??=ctx(c).getImageData(0,0,c.width,c.height),T=P.T,e=Math.max(2.2,Math.min(4,T.escala*2)),fichas=[];P.stats??=esStats(I,T);
  for(let n=0;n<6;n++){
   if(solo&&!solo.includes(n))continue;
   señal?.throwIfAborted();avisa(n+1);const a=n%2*DX,b=(n>>1)*DY,saca=async([x,y,w,h],num)=>{const z=limpia(trozo(I,T,[a+x,b+y,w,h],num?Math.max(3,e):e),!num&&idioma==='zh-TW');return z.vacio?'':(await lee(z.c,num?'num':idioma)).trim()};
   const f={n,nombre:await saca(CAMPO.nombre),...iconos(I,T,a,b)};
   if(P.stats){f.final=[];f.puntos=[];for(const k of NUM){señal?.throwIfAborted();f.final.push(cifra(await saca(k.final,1)));f.puntos.push(cifra(await saca(k.puntos,1)))}f.barra=barras(I,T,a,b);Object.assign(f,flechas(I,T,a,b))}
   else{f.habilidad=await saca(CAMPO.habilidad);f.objeto=await saca(CAMPO.objeto);f.movs=[];for(let k=0;k<4;k++){señal?.throwIfAborted();f.movs.push(await saca(CAMPO['m'+k]))}}
   fichas.push(f)}
  return {stats:P.stats,fichas}
 }
 // La ficha tal como sale en la imagen, para enseñarla al lado de lo leído
 function recorte(P,n,e=1.5){const z=trozo(P.I,P.T,[n%2*DX-6,(n>>1)*DY-14,AN+12,AL+22],Math.max(1,Math.min(2,P.T.escala*e))),c=lienzo(z.width,z.height);ctx(c).putImageData(z,0,0);return c}
 // La banda de arriba, donde sale el ID
 async function cabecera(c,P,lee,k=2.6){const I=P.I??=ctx(c).getImageData(0,0,c.width,c.height),z=limpia(trozo(I,P.T,[190,-126,380,38],k));return z.vacio?'':(await lee(z.c,'id')).trim()}
 // Lee una o dos imágenes y devuelve las fichas decididas. «texto(lienzo, idioma)» es el lector de letras e «I», ImagenDatos.crea(...)
 const LEE={es:'spa',en:'spa',fr:'spa',de:'spa',it:'spa','pt-BR':'spa',ja:'jpn',ko:'kor','zh-TW':'chi_tra chi_sim'};
 async function equipo({imagenes,I,texto,idioma=null,avisa=()=>{},señal,previas=null}){
  const todas=[];for(const c of imagenes){const L=pantallas(c);await new Promise(r=>setTimeout(r));señal?.throwIfAborted();for(const P of L){P.I=ctx(c).getImageData(0,0,c.width,c.height);P.c=c;P.stats=esStats(P.I,P.T);todas.push(P)}}
  if(!todas.length)throw Error('sinequipo');
  const movs=previas?null:todas.find(P=>!P.stats),stats=todas.find(P=>P.stats);if(previas&&!stats)throw Error('sinstats');if(!previas&&!movs)throw Error('solostats');
  if((movs||stats).T.escala<.3)throw Error('pequena');
  // El chino puede ser tradicional o simplificado: se lee con los dos y luego cuenta lo que mejor encaje
  // Con palabras de dos letras el lector a veces no ve ninguna línea y sale vacío: entonces se le pide que lea sin buscarla
  const una=async(z,m)=>(await texto(z,m)).trim()||(await texto(z,m,true)).trim();
  const op=l=>({lee:async(z,q)=>{if(q==='num'||q==='id')return una(z,q);const o=[];for(const m of LEE[l].split(' '))o.push(await una(z,m));return o.join('\n')},idioma:l,señal});
  // El idioma: primero el lector de letras latinas; si no sale nada que exista, los demás de uno en uno
  let l=idioma,duda=false;
  if(!l){let mejor={p:0};avisa({paso:'idioma'});
   for(const q of ['es','ja','ko','zh-TW']){const e=await extrae(movs.c,movs,{...op(q),solo:[0,3]}),t=e.fichas.flatMap(f=>[f.habilidad,f.objeto,...f.movs]).filter(Boolean),r=q==='es'?I.idioma(t):{l:q,p:I.encaja(t,q)};
    if(q==='es'&&!/^(es|en|fr|de|it)$/.test(r.l||''))continue;if(r.p>mejor.p)mejor=r;if(r.p>.72)break}
   if(mejor.p<.35)throw Error('borrosa');l=mejor.l;duda=!!mejor.duda||mejor.p<.6}
  const total=stats&&movs?12:6,m=movs&&await extrae(movs.c,movs,{...op(l),avisa:n=>avisa({paso:'movs',n,total})}),s=stats&&await extrae(stats.c,stats,{...op(l),avisa:n=>avisa({paso:'stats',n,total})});
  // Lo que no ha quedado claro se lee otra vez a otro tamaño. Las dos lecturas cuentan
  const otra=async(P,n,campo,e,q)=>{señal?.throwIfAborted();const [x,y,w,h]=campo,z=limpia(trozo(P.I,P.T,[n%2*DX+x,(n>>1)*DY+y,w,h],e),!q&&l==='zh-TW');return z.vacio?'':(await op(l).lee(z.c,q||l)).trim()},TAM=[P=>Math.max(3.2,P.T.escala*2.8),P=>Math.max(1.7,Math.min(2.6,P.T.escala*1.5))];
  const DE={s:'nombre',a:'habilidad',i:'objeto'};avisa({paso:'repaso'});
  let fichas=previas||[];if(m)for(const f of m.fichas){let r=I.ficha(f,l);
   for(const t of TAM){const mal=[...r.faltan,...r.dudas];if(!mal.length)break;
    for(const k of mal){const v=await otra(movs,f.n,CAMPO[DE[k]||k],t(movs));if(DE[k])f[DE[k]]+='\n'+v;else f.movs[k[1]]+='\n'+v}r=I.ficha(f,l)}
   fichas.push({...r,leido:f})}
  const u=I.une(previas||I.repasa(fichas),s?.fichas||[],l);fichas=[];
  for(const f of u.fichas){let q=null;if(f.stats&&f.s){q=I.puntos(f.s,f.stats);
    for(const t of TAM){if(!q.dudas.length)break;const o={...f.stats,final:[...f.stats.final],puntos:[...f.stats.puntos]},k6=[0,1,2,3,4,5].filter(k=>q.dudas.includes('p'+k)||o.final[k]===null||o.puntos[k]===null||q.dudas.includes('n'));
     for(const k of k6)for(const c of ['final','puntos']){const v=cifra(await otra(stats,f.stats.n,NUM[k][c],t(stats)*1.15,'num'));if(v!==null)o[c][k]=v}
     const r=I.puntos(f.s,o);if(r.dudas.length<q.dudas.length){q=r;f.stats=o}}}
   fichas.push({...f,puntos:q})}
  // El ID se lee dos veces a distinto tamaño y en cada pestaña: vale el que más se repite
  const ids={};for(const P of [movs,stats])if(P)for(const e of [2.6,3.4]){const v=I.idEquipo(await cabecera(P.c,P,op(l).lee,e));if(v)ids[v]=(ids[v]||0)+1}
  const id=Object.entries(ids).sort((a,b)=>b[1]-a[1])[0]?.[0]||null;
  return {idioma:l,duda,fichas,id,hayStats:!!stats,movs,stats}
 }
 return {equipo,LEE,abre,pantallas,extrae,recorte,cabecera,manchas,trozo,limpia,lienzo,CAMPO,NUM,DX,DY}
})();
globalThis.ImagenLector=ImagenLector;
