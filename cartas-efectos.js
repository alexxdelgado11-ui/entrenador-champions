// Cómo entra una carta al abrirla. Cada efecto son los pasos de la carta en 3D; la luz de detrás, el destello y las chispas son comunes.
const CartasEfectos=(()=>{
 // x, y en % de la carta; rx, ry, rz en grados; s es el tamaño; o es la opacidad; en: la curva hasta el paso siguiente
 const T=({x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1})=>`translate3d(${x}%,${y}%,${z}px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
 const SAL='cubic-bezier(.16,.9,.3,1)',CAE='cubic-bezier(.5,0,.9,.5)',SUAVE='cubic-bezier(.45,0,.4,1)';
 // [nombre, milisegundos, pasos, momento del destello (0 a 1), chispas]
 const EFECTOS={
  giro:['Giro 3D',1700,[[0,{y:135,rx:-35,ry:-215,rz:48,s:1.1},SUAVE],[.3,{y:62,rx:-62,ry:-168,rz:34,s:1.05},'linear'],[.44,{y:20,rx:-76,ry:-60,rz:24},SAL],[.72,{y:-3,rx:8,ry:-20,rz:-9,s:1.03},SUAVE],[1,{}]],.7,0],
  caida:['Caída',1300,[[0,{y:-150,rx:50,rz:-16},CAE],[.42,{rx:-6,rz:2},SAL],[.6,{y:-13,rx:9,rz:-2},CAE],[.76,{rx:-3},SAL],[.87,{y:-4},CAE],[1,{}]],.45,14],
  moneda:['Moneda',1900,[[0,{y:120,ry:-1440,s:.7},'cubic-bezier(.12,.75,.25,1)'],[.8,{y:-3,ry:14,s:1.04},SUAVE],[1,{}]],.78,0],
  estallido:['Supernova',1250,[[0,{s:.02,rz:-190,o:0},SAL],[.12,{s:.2,rz:-130},SAL],[.55,{s:1.16,rz:7},SUAVE],[.78,{s:.97,rz:-2},SUAVE],[1,{}]],.3,34],
  naipe:['Naipe',1250,[[0,{x:-170,y:35,rz:-560,s:.8},'cubic-bezier(.1,.75,.25,1)'],[.75,{x:3,rz:5},SUAVE],[1,{}]],.72,0],
  voltereta:['Voltereta',1600,[[0,{y:135,rx:-700,s:.85},'cubic-bezier(.15,.7,.3,1)'],[.8,{y:-4,rx:14,s:1.03},SUAVE],[1,{}]],.78,0],
  sobre:['Sorpresa',2300,[[0,{y:125,ry:180},SAL],[.28,{ry:180},'linear'],[.34,{ry:180,rz:-5,x:-2},'linear'],[.4,{ry:180,rz:5,x:2},'linear'],[.46,{ry:180,rz:-6,x:-2,s:1.03},'linear'],[.52,{ry:180,rz:6,x:2,s:1.06},SUAVE],[.76,{ry:-14,s:1.1},SUAVE],[1,{}]],.66,30],
  portal:['Portal',1700,[[0,{s:.03,rz:900,ry:70,o:0},'cubic-bezier(.2,.6,.3,1)'],[.15,{s:.15,rz:640,ry:60},'cubic-bezier(.2,.6,.3,1)'],[.8,{s:1.05,rz:-5},SUAVE],[1,{}]],.7,16],
  golpe:['Golpe',1150,[[0,{s:3.2,rz:14,rx:25,o:0},CAE],[.4,{s:.95},'linear'],[.48,{x:-2.5,y:1.5,rz:-1.5},'linear'],[.56,{x:2.5,y:-1.5,rz:1.5},'linear'],[.64,{x:-1.5,y:1},'linear'],[.74,{x:1},'linear'],[1,{}]],.4,28],
  pendulo:['Péndulo',2000,[[0,{y:-140,rz:52},SAL],[.3,{y:-6,rz:-24},SUAVE],[.5,{y:-3,rz:15},SUAVE],[.68,{y:-1,rz:-8},SUAVE],[.84,{rz:3.5},SUAVE],[1,{}]],.72,0],
  fantasma:['Fantasma',1800,[[0,{y:24,ry:-55,s:.9,o:0},SUAVE],[.3,{y:9,ry:-30,s:.96,o:.55},SUAVE],[.42,{y:7,ry:-22,o:.2},SUAVE],[.62,{y:2,ry:-8,o:.85},SUAVE],[.7,{y:1,ry:-5,o:.5},SUAVE],[1,{}]],.75,10]
 };
 const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 // La opacidad aplana el 3D y no dejaría ver el dorso: solo la llevan los efectos que la usan
 const pasos=(P,k=1)=>{const o=P.some(p=>'o' in p[1]);return P.map(([t,p,e])=>({offset:t*k,transform:T(p),...(o?{opacity:p.o??1}:{}),...(e?{easing:e}:{})}))};
 const para=z=>z.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
 // z es .escenaG: dentro lleva .haloG, .vueloG (la carta, con dorso y canto), .brilloG y .chispasG. C son los colores de la carta
 function lanza(z,k,C){
  para(z);const q=s=>z.querySelector(s),v=q('.vueloG');v.style.opacity='';if(quieto()||!v.animate)return;
  if(k==='azar'){const L=Object.keys(EFECTOS);k=L[Math.floor(Math.random()*L.length)]}
  const [,ms,P,luz,n]=EFECTOS[k]||EFECTOS.giro,t=ms*luz;
  v.animate(pasos(P),{duration:ms,fill:'backwards'}).onfinish=()=>v.animate([{transform:T({})},{transform:T({ry:7,rx:-3})},{transform:T({ry:-7,rx:3})},{transform:T({})}],{duration:7000,iterations:Infinity,easing:'ease-in-out'});
  q('.haloG').style.background=`radial-gradient(circle at 25% 40%,${C[0]},transparent 55%),radial-gradient(circle at 78% 35%,${C[1]},transparent 55%),radial-gradient(circle at 50% 85%,${C[2]},transparent 55%)`;
  q('.haloG').animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1.12)',offset:.35},{opacity:.55,transform:'scale(1)'}],{duration:1500,delay:t,fill:'both',easing:'ease-out'});
  q('.brilloG').animate([{transform:'translate(70%,70%)',opacity:1},{transform:'translate(-70%,-70%)',opacity:1}],{duration:750,delay:t+120,fill:'backwards',easing:'ease-in-out'});
  const s=q('.chispasG');s.replaceChildren();
  for(let i=0;i<n;i++){const e=document.createElement('i'),a=i/n*2*Math.PI+Math.random()*.4,d=90+Math.random()*130,l=5+Math.random()*9;e.style.cssText=`width:${l}px;height:${l}px;background:${C[i%4]};border-radius:${i%3?'50%':'2px'}`;s.append(e);
   e.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d*1.35}px) rotate(${300*Math.random()}deg) scale(0)`,opacity:1}],{duration:700+Math.random()*600,delay:t,easing:SAL})}
 }
 // La muestra de cada efecto en la tira: una carta pequeña que lo repite
 const muestra=(e,k)=>{if(quieto()||!e.animate||!EFECTOS[k])return;const [,ms,P]=EFECTOS[k];e.animate([...pasos(P,.6),{offset:1,transform:T({})}],{duration:ms/.6,iterations:Infinity})};
 return {EFECTOS,lanza,muestra,quieto}
})();
