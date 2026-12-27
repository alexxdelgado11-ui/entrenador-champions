// Cómo entra una carta al abrirla. Cada efecto son los pasos de la carta en 3D; la luz de detrás, el destello y las chispas son comunes.
const CartasEfectos=(()=>{
 // x, y en % de la carta; rx, ry, rz en grados; s es el tamaño; o es la opacidad; en: la curva hasta el paso siguiente
 const T=({x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1})=>`translate3d(${x}%,${y}%,${z}px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
 const SAL='cubic-bezier(.16,.9,.3,1)',CAE='cubic-bezier(.5,0,.9,.5)',SUAVE='cubic-bezier(.45,0,.4,1)';
 // [nombre, milisegundos, pasos, momento del destello (0 a 1), chispas]
 const EFECTOS={
  giro:['Giro 3D',1700,[[0,{y:135,rx:-35,ry:-215,rz:48,s:1.1},SUAVE],[.3,{y:62,rx:-62,ry:-168,rz:34,s:1.05},'linear'],[.44,{y:20,rx:-76,ry:-60,rz:24},SAL],[.72,{y:-3,rx:8,ry:-14,rz:-5,s:1.03},SUAVE],[1,{}]],.7,0],
  caida:['Caída',1300,[[0,{y:-150,rx:50,rz:-16},CAE],[.42,{rx:-6,rz:2},SAL],[.6,{y:-10,rx:7,rz:-2},CAE],[.76,{rx:-3},SAL],[.87,{y:-4},CAE],[1,{}]],.45,14],
  moneda:['Moneda',1900,[[0,{y:120,ry:-1080,rx:14,s:.72},'cubic-bezier(.12,.75,.25,1)'],[.8,{y:-3,ry:14,s:1.04},SUAVE],[1,{}]],.78,0],
  estallido:['Supernova',1250,[[0,{s:.02,rz:-190,o:0},SAL],[.12,{s:.2,rz:-130},SAL],[.55,{s:1.09,rz:7},SUAVE],[.78,{s:.97,rz:-2},SUAVE],[1,{}]],.3,34],
  naipe:['Naipe',1250,[[0,{x:-170,y:35,rz:-390,ry:-22,s:.8},'cubic-bezier(.1,.75,.25,1)'],[.75,{x:3,rz:5},SUAVE],[1,{}]],.72,0],
  voltereta:['Voltereta',1600,[[0,{y:135,rx:-535,rz:-8,s:.85},'cubic-bezier(.15,.7,.3,1)'],[.8,{y:-4,rx:14,s:1.03},SUAVE],[1,{}]],.78,0],
  sobre:['Sorpresa',2300,[[0,{y:125,ry:180},SAL],[.28,{ry:180},'linear'],[.34,{ry:180,rz:-5,x:-2},'linear'],[.4,{ry:180,rz:5,x:2},'linear'],[.46,{ry:180,rz:-6,x:-2,s:1.03},'linear'],[.52,{ry:180,rz:6,x:2,s:1.06},SUAVE],[.76,{ry:-14,s:1.05},SUAVE],[1,{}]],.66,30],
  portal:['Portal',1700,[[0,{s:.03,rz:720,ry:70,o:0},'cubic-bezier(.2,.6,.3,1)'],[.15,{s:.15,rz:420,ry:60},'cubic-bezier(.2,.6,.3,1)'],[.8,{s:1.05,rz:-5},SUAVE],[1,{}]],.7,16],
  golpe:['Golpe',1150,[[0,{s:2.35,rz:14,rx:25,o:0},CAE],[.4,{s:.95},'linear'],[.48,{x:-2.5,y:1.5,rz:-1.5},'linear'],[.56,{x:2.5,y:-1.5,rz:1.5},'linear'],[.64,{x:-1.5,y:1},'linear'],[.74,{x:1},'linear'],[1,{}]],.4,28],
  pendulo:['Péndulo',2000,[[0,{y:-140,rz:52},SAL],[.3,{y:-6,rz:-20},SUAVE],[.5,{y:-3,rz:15},SUAVE],[.68,{y:-1,rz:-8},SUAVE],[.84,{rz:3.5},SUAVE],[1,{}]],.72,0],
  fantasma:['Fantasma',1800,[[0,{y:24,ry:-55,s:.9,o:0},SUAVE],[.3,{y:9,ry:-30,s:.96,o:.55},SUAVE],[.42,{y:7,ry:-22,o:.34},SUAVE],[.62,{y:2,ry:-8,o:.85},SUAVE],[.7,{y:1,ry:-5,o:.68},SUAVE],[1,{}]],.75,10],
  holo:['Holo',1650,[[0,{ry:-64,rx:9,y:8,s:.83},SAL],[.47,{ry:19,rx:-6,s:1.02},SUAVE],[.78,{ry:-7,rx:3},SUAVE],[1,{}]],.34,6],
  inversa:['Holo inverso',1700,[[0,{ry:72,rz:10,s:.82},SAL],[.42,{ry:-22,rz:-3},SUAVE],[.78,{ry:8,rz:1},SUAVE],[1,{}]],.36,8],
  prisma:['Arcoíris',2000,[[0,{ry:180,rx:-14,s:.76},SUAVE],[.24,{ry:166,s:.9},SAL],[.62,{ry:-22,rx:8,s:1.04},SUAVE],[.84,{ry:9,rx:-3},SUAVE],[1,{}]],.43,18],
  oro:['Dorada',1850,[[0,{y:28,ry:-155,rz:-9,s:.65},SUAVE],[.29,{y:8,ry:-145,s:.85},SAL],[.65,{y:-3,ry:14,rz:3,s:1.04},SUAVE],[1,{}]],.48,22],
  estrellas:['Estelar',1920,[[0,{s:.68,rz:16,rx:38,o:0},SAL],[.4,{s:1.03,rz:-4,ry:12},SUAVE],[.72,{ry:-9,rx:-4},SUAVE],[1,{}]],.32,26],
  eclipse:['Eclipse',2150,[[0,{ry:180,s:.78},SUAVE],[.37,{ry:180,s:.91},SUAVE],[.55,{ry:92,s:.96},SAL],[.78,{ry:-9,s:1.04},SUAVE],[1,{}]],.58,20],
  flota:['Flotante',3300,[[0,{y:6,ry:-12,s:.94},SUAVE],[.32,{y:-2,ry:10,rx:5},SUAVE],[.7,{y:1,ry:-9,rx:-4},SUAVE],[1,{}]],.26,0],
  revelado:['Revelado',2900,[[0,{y:125,ry:180,s:.9},SAL],[.2,{ry:180},SUAVE],[.34,{ry:180,s:1.035},SUAVE],[.44,{ry:180,s:1},SUAVE],[.54,{ry:180,s:1.06},'linear'],[.575,{ry:180,rz:-2.5,s:1.06},'linear'],[.61,{ry:180,rz:3,s:1.07},'linear'],[.645,{ry:180,rz:-3.5,s:1.08},'linear'],[.68,{ry:180,s:1.09},'cubic-bezier(.3,0,.2,1)'],[.84,{ry:-16,s:1.09},SUAVE],[.93,{ry:6,s:1.02},SUAVE],[1,{}]],.72,18],
  nada:['Sin entrada',0,[[0,{}],[1,{}]],0,0]
 };
 const quieto=()=>CartasVivos.quieto();
 // La opacidad aplana el 3D y no dejaría ver el dorso: solo la llevan los efectos que la usan
 const pasos=(P,k=1)=>{const o=P.some(p=>'o' in p[1]);return P.map(([t,p,e])=>({offset:t*k,transform:T(p),...(o?{opacity:p.o??1}:{}),...(e?{easing:e}:{})}))};
 const para=z=>z.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
 // Una sola lámina sobre el lienzo. Los porcentajes siguen la diagonal del retrato.
 const espectro='#904dff,#28cdff,#67ffb1,#fff698,#ff8098,#904dff';
 const tonos={oro:'#8c4705,#ffc745,#fffbd4,#efac20,#8c4705',estrellas:'#7335bf,#5adfff,#fff,#e787ff,#7335bf',eclipse:'#261a60,#816bff,#fff,#61ffff,#261a60'};
 function reflejo(z,k,ms,t){
  const cara=z.querySelector('.caraG'),capa=document.createElement('i');
  const colores=tonos[k]||espectro,inverso=k==='inversa',fuerte=!!tonos[k]||k==='prisma';
  const recorte=k==='holo'?'polygon(20% 0,100% 0,100% 48%,20% 56%)':inverso?'polygon(0 0,20% 0,20% 56%,100% 48%,100% 100%,0 100%)':'none';
  capa.className='reflejoG';
  capa.style.cssText=`position:absolute;inset:0;pointer-events:none;clip-path:${recorte};mix-blend-mode:screen;
   background:repeating-linear-gradient(115deg,#fff3 0 1px,transparent 1px 5px),linear-gradient(115deg,transparent 22%,${colores},transparent 78%);
   background-size:100% 100%,350% 190%;background-position:center,var(--lx,50%) var(--ly,50%);`;
  cara.append(capa);
  const a='center,0% 50%',b='center,100% 50%';
  capa.animate([{backgroundPosition:inverso?b:a,opacity:0},{opacity:fuerte?.58:k==='flota'?.16:.34,offset:.46},{backgroundPosition:inverso?a:b,opacity:0}],
   {delay:Math.max(0,t-260),duration:Math.max(820,ms-t+350),easing:'ease-in-out'});
  if(k==='revelado'){
   // El dorso late cada vez más fuerte antes de girarse
   const s=q=>({boxShadow:`0 0 ${q}px ${q/4}px #c1fa58`});
   z.querySelector('.dorsoG').animate([s(0),{...s(26),offset:.34},{...s(6),offset:.5},{...s(44),offset:.72},s(0)],{duration:t})
  }else if(k==='eclipse'||k==='sobre'||k==='prisma'||k==='oro'){
   z.querySelector('.dorsoG').animate([{boxShadow:'0 0 0 transparent'},{boxShadow:'0 0 36px 7px '+(k==='oro'?'#ffcd68':'#bcadff')},{boxShadow:'0 0 0 transparent'}],{duration:t});
  }
 }
 function destellos(z,k,C,n,t){
  const s=z.querySelector('.chispasG'),ancho=z.clientWidth;
  const suave=['fantasma','estrellas','oro','pendulo'].includes(k);
  for(let i=0;i<n;i++){
   const e=document.createElement('i'),a=(i+Math.random()*.6)/n*2*Math.PI;
   const d=ancho*(.36+Math.random()*.27),l=ancho*(.015+Math.random()*.035);
   const x=Math.cos(a)*d,y=Math.sin(a)*d*1.35;
   const estrella=i%3===0||k==='estrellas',color=k==='oro'?'#ffe495':i%3?C[i%4]:'#fff';
   e.style.cssText=`width:${l}px;height:${l}px;background:${color};border-radius:50%`;
   if(estrella)e.style.clipPath='polygon(50% 0,60% 39%,100% 50%,60% 61%,50% 100%,40% 61%,0 50%,40% 39%)';
   s.append(e);
   const punto=(x,y,r,s)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
   e.animate([{transform:punto(suave?x:x*.48,suave?y:y*.48,0,0),opacity:0},
    {transform:punto(suave?x:x*.9,suave?y-10:y*.9,45,estrella?1.5:1),opacity:1,offset:.33},
    {transform:punto(suave?x:x*1.28,suave?y-38:y*1.28,105,0),opacity:0}],
    {duration:640+Math.random()*490,delay:t+Math.random()*(suave?560:130),easing:'ease-out'}).onfinish=()=>e.remove()
  }
 }
 // z es .escenaG: dentro lleva .haloG, .vueloG (la carta, con dorso y canto), .brilloG y .chispasG. C son los colores de la carta
 function lanza(z,k,C){
  para(z);z.querySelector('.reflejoG')?.remove();z.querySelector('.chispasG').replaceChildren();const q=s=>z.querySelector(s),v=q('.vueloG');v.style.opacity='';if(quieto()||!v.animate)return z.classList.add('quietaG');z.classList.remove('quietaG');
  if(k==='nada')return z.classList.add('quietaG');if(k==='azar'){const L=Object.keys(EFECTOS).filter(k=>k!=='nada');k=L[Math.floor(Math.random()*L.length)]}
  const [,ms,P,luz,n]=EFECTOS[k]||EFECTOS.giro,t=ms*luz;
  reflejo(z,k,ms,t);destellos(z,k,C,n,t);
  v.animate(pasos(P),{duration:ms,fill:'backwards'}).onfinish=()=>z.classList.add('quietaG');   // ya no se ve el dorso: recta y sin 3D anidado, las letras salen lisas
  q('.haloG').style.background=`radial-gradient(circle at 25% 40%,${C[0]},transparent 55%),radial-gradient(circle at 78% 35%,${C[1]},transparent 55%),radial-gradient(circle at 50% 85%,${C[2]},transparent 55%)`;
  q('.haloG').animate([{opacity:0,transform:'scale(.6)'},{opacity:k==='flota'?.52:1,transform:'scale(1.12)',offset:.35},{opacity:.55,transform:'scale(1)'}],{duration:1500,delay:t,fill:'both',easing:'ease-out'});
  q('.brilloG').animate([{transform:'translate(70%,70%)',opacity:0},{opacity:k==='flota'?.25:.78},{transform:'translate(-70%,-70%)',opacity:0}],{duration:750,delay:t+120,fill:'backwards',easing:'ease-in-out'});
 }
 // Tocar la carta mientras entra: se salta hasta el final
 const entrando=z=>!!z.querySelector('.vueloG')?.getAnimations?.().some(a=>a.playState==='running');
 const salta=z=>{z.getAnimations({subtree:true}).forEach(a=>{try{a.finish()}catch{}})};
 // La muestra de cada efecto en la tira: una carta pequeña que lo repite
 const muestra=(e,k)=>{if(quieto()||!e.animate||!EFECTOS[k]?.[1])return;const [,ms,P]=EFECTOS[k];e.animate([...pasos(P,.6),{offset:1,transform:T({})}],{duration:ms/.6,iterations:Infinity})};
 return {EFECTOS,lanza,entrando,salta,muestra,quieto}
})();
