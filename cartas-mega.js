// El movimiento de las cartas: cómo se inclinan al tocarlas y la megaevolución. Todo es código propio.
// La luz de la megaevolución se dibuja en un lienzo que desaparece al terminar: la carta queda limpia.
const CartasMega=(()=>{
 // Estrella de cuatro puntas, como un reflejo
 function destello(g,x,y,r,o,c){g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const t=o+i*Math.PI/4,d=i%2?r*.16:r;g.lineTo(x+Math.cos(t)*d,y+Math.sin(t)*d)}g.closePath();g.fill()}
 // ---------- inclinarse con un muelle ----------
 // «z» recibe el dedo o el ratón y «e» es lo que gira. Las medidas se apuntan en «pon». Con «solo», se balancea despacio mientras nadie lo toca
 function inclina(z,e,{giro=20,solo=false,pon=e}={}){
  // Cada valor: posición, velocidad y destino
  const V={rx:[0,0,0],ry:[0,0,0]};
  let raf=0,antes=0,encima=false,reloj=0;
  const quieto=()=>CartasVivos.quieto();
  function paso(ms){
   raf=0;if(!e.isConnected)return;
   let dt=Math.min(.05,(ms-(antes||ms-16))/1000);antes=ms;reloj+=dt;
   const suelto=solo&&!encima;
   if(suelto){const a=reloj*.85;V.ry[2]=Math.sin(a)*13;V.rx[2]=Math.cos(a)*6}
   // Rápido con el dedo encima; al soltar vuelve despacio y se pasa un poquito
   const k=encima?210:suelto?26:62,c=encima?25:suelto?9:9.5;let vivo=suelto;
   for(let n=Math.ceil(dt/.008),h=dt/n;n--;)for(const q in V){const v=V[q];v[1]+=((v[2]-v[0])*k-v[1]*c)*h;v[0]+=v[1]*h}
   for(const q in V){const v=V[q];if(Math.abs(v[2]-v[0])>.02||Math.abs(v[1])>.05)vivo=true;pon.style.setProperty('--'+q,v[0].toFixed(2)+'deg')}
   if(vivo)raf=requestAnimationFrame(paso);
   else if(encima)antes=0;
   else{antes=0;e.classList.remove('viva');for(const q in V)pon.style.removeProperty('--'+q)}
  }
  const anda=()=>{e.classList.add('viva');raf||=requestAnimationFrame(paso)};
  const sigue=v=>{
   if(quieto())return;
   const r=z.getBoundingClientRect(),x=Math.min(1,Math.max(0,(v.clientX-r.left)/r.width)),y=Math.min(1,Math.max(0,(v.clientY-r.top)/r.height));
   encima=true;V.ry[2]=(x-.5)*2*giro;V.rx[2]=(.5-y)*1.5*giro;anda()
  };
  const suelta=()=>{if(!encima)return;encima=false;V.rx[2]=V.ry[2]=0;anda()};
  z.addEventListener('pointerdown',sigue);z.addEventListener('pointermove',v=>{if(v.pointerType==='mouse'||v.buttons)sigue(v)});
  for(const q of ['pointerleave','pointercancel'])z.addEventListener(q,suelta);
  z.addEventListener('pointerup',v=>{if(v.pointerType!=='mouse')suelta()});
  if(solo&&!quieto())anda()
 }

 // ---------- luz: un lienzo por encima de la carta que solo existe mientras dura ----------
 const ARCO=['#ff5fa8','#ffc24d','#fff48a','#6dffb0','#5fd6ff','#b58bff'],TAU=Math.PI*2;
 const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),suave=v=>(v=lim(v),v*v*(3-2*v)),sale=v=>1-(1-lim(v))**3,entra=v=>lim(v)**3;
 // Se dibuja en unidades de carta: ancho 1, alto 1,4
 function tapiz(z){
  const c=document.createElement('canvas'),w=z.clientWidth,e=Math.min(2,(devicePixelRatio||1)*(visualViewport?.scale||1))*w;
  c.className='luzCarta';c.setAttribute('aria-hidden','true');c.width=Math.round(1.8*e);c.height=Math.round(2.2*e);z.append(c);
  const g=c.getContext('2d');
  return {c,g,limpia(){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);g.setTransform(e,0,0,e,.4*e,.4*e);g.globalCompositeOperation='lighter'}}
 }
 const halo=(g,x,y,r,c,a)=>{if(r<=0||a<=0)return;const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c+'ff');l.addColorStop(.35,c+'8c');l.addColorStop(1,c+'00');g.globalAlpha=lim(a);g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2)};
 const aro=(g,x,y,r,w,c,a)=>{if(r<=0||a<=0||w<=0)return;g.globalAlpha=lim(a);g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
 function rayos(g,x,y,r,n,o,C,a){for(let i=0;i<n;i++){const t=o+i*TAU/n+Math.sin(i*7.3)*.2,w=.035+.05*Math.abs(Math.sin(i*3.1)),R=r*(.7+.3*Math.abs(Math.sin(i*5.7))),l=g.createLinearGradient(x,y,x+Math.cos(t)*R,y+Math.sin(t)*R);l.addColorStop(0,C[i%C.length]+'cc');l.addColorStop(1,C[i%C.length]+'00');g.globalAlpha=lim(a);g.fillStyle=l;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(t-w)*R,y+Math.sin(t-w)*R);g.lineTo(x+Math.cos(t+w)*R,y+Math.sin(t+w)*R);g.fill()}}
 // La esfera de energía: núcleo blanco, piel de colores que gira y borde fino
 function esfera(g,x,y,r,t,C,a){
  if(r<=.004)return;
  halo(g,x,y,r*1.7,C[0],a*.55);halo(g,x,y,r*1.25,'#ffffff',a*.8);
  g.save();g.globalCompositeOperation='source-over';
  const l=g.createRadialGradient(x-r*.25,y-r*.3,r*.05,x,y,r);l.addColorStop(0,'#ffffff');l.addColorStop(.5,'#fff2fb');l.addColorStop(.8,C[1]);l.addColorStop(1,C[0]);g.globalAlpha=lim(a);g.fillStyle=l;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore();
  g.save();g.globalCompositeOperation='source-over';g.lineCap='round';
  for(let i=0;i<6;i++){const o=t*(1.6+i*.35)*(i%2?-1:1)+i*1.9,q=.35+.6*Math.abs(Math.sin(t*.9+i));g.globalAlpha=lim(a*.6);g.strokeStyle=ARCO[i];g.lineWidth=r*(.022+.012*(i%3));g.beginPath();g.ellipse(x,y,r*.94,r*.94*q,o,i,i+1.7);g.stroke()}
  g.restore();aro(g,x,y,r,r*.03,'#ffffff',a)
 }
 // Lo que sale despedido: estrellas, puntos y esquirlas
 const chispas=(n,C)=>Array.from({length:n},(_,i)=>({a:Math.random()*TAU,v:.45+Math.random()*.95,r:.008+Math.random()*.02,c:i%4===0?'#ffffff':C[i%C.length],k:i%3,g:Math.random()*4-2,d:Math.random()*.12,f:.75+Math.random()*.5}));
 function lluvia(g,L,x,y,t,fuerza=1){for(const p of L){const q=(t-p.d)/p.f;if(q<=0||q>=1)continue;const d=sale(q)*p.v*fuerza,X=x+Math.cos(p.a)*d,Y=y+Math.sin(p.a)*d+q*q*.12,r=p.r*(1-q*.5);g.globalAlpha=1-q*q;
  if(p.k===0)destello(g,X,Y,r*2.6,p.g*q,p.c);else if(p.k===1){g.fillStyle=p.c;g.beginPath();g.arc(X,Y,r*.6,0,TAU);g.fill()}else{g.fillStyle=p.c;g.save();g.translate(X,Y);g.rotate(p.a+p.g*q*3);g.beginPath();g.moveTo(r*1.7,0);g.lineTo(-r*.8,r*.6);g.lineTo(-r*.5,-r*.7);g.fill();g.restore()}}}
 // Un reloj de fotogramas que acaba solo, también si la carta deja de estar en la página
 const corre=(z,fn)=>new Promise(ok=>{let ini=0;const f=ms=>{ini||=ms;if(!z.isConnected||fn((ms-ini)/1000)===false)return ok();requestAnimationFrame(f)};requestAnimationFrame(f)});

 // ---------- la megaevolución ----------
 // alta: de la forma normal a la mega. «cambia» dibuja la otra forma y puede tardar: la esfera aguanta hasta que esté.
 async function mega(z,{alta,gira,cambia,C}){
  if(CartasVivos.quieto()||!z.animate)return void await cambia();
  const P=[.9,.075],O=[.6,.3],[x,y]=O,K=[C[0],C[1]],T=tapiz(z),L=chispas(alta?58:22,[...C.slice(0,3),...ARCO]),PER='perspective(1100px) ';
  // Energía que llega de fuera en espiral (o vuelve a la piedra)
  const E=Array.from({length:alta?54:26},(_,i)=>({a:Math.random()*TAU,r:.7+Math.random()*.6,d:Math.random()*.5,s:.006+Math.random()*.012,c:i%3?ARCO[i%6]:'#ffffff',g:1.4+Math.random()*1.6}));
  const pasos=(K,o)=>gira.animate(K,{fill:'forwards',...o});let carta=null,medio=null,abre;const listo=new Promise(ok=>abre=ok);
  const CARGA=alta?.95:.42;
  let hecho=false,fin=0,ahora=0;
  carta=pasos(alta?[{transform:PER+'scale(1)'},{transform:PER+'scale(.96) rotateZ(-.7deg)',offset:.35},{transform:PER+'scale(.955) rotateZ(.8deg)',offset:.5},{transform:PER+'scale(.95) rotateZ(-1deg)',offset:.63},{transform:PER+'scale(.945) rotateZ(1.1deg)',offset:.76},{transform:PER+'scale(.94) rotateZ(0) rotateY(0)',offset:.84,easing:'ease-in'},{transform:PER+'scale(1.02) rotateY(90deg)'}]
   :[{transform:PER+'rotateY(0)',easing:'ease-in'},{transform:PER+'scale(.97) rotateY(-90deg)'}],{duration:CARGA*1000});
  const dibujo=corre(T.c,t=>{
   ahora=t;T.limpia();const g=T.g,c=lim(t/CARGA);
   if(!hecho&&t>=CARGA)abre();
   if(!hecho){
    if(alta){
     // La piedra se enciende, tres hilos de luz van hasta el Pokémon y la esfera crece
     halo(g,P[0],P[1],.2*suave(t/.25),C[0],1);halo(g,P[0],P[1],.11,'#ffffff',suave(t/.2));
     rayos(g,P[0],P[1],.34*suave(t/.3),9,t*2.2,ARCO,.75*(1-c*.6));
     const u=suave(t/.38);for(let i=0;i<3;i++){g.globalAlpha=.85*(1-entra(c));g.strokeStyle=[ARCO[0],ARCO[4],ARCO[2]][i];g.lineWidth=.011+.005*Math.sin(t*20+i);g.beginPath();for(let n=0;n<=22;n++){const q=n/22*u,w=Math.sin(q*9+t*15+i*2.1)*.045*Math.sin(q*Math.PI);g.lineTo(P[0]+(x-P[0])*q+w,P[1]+(y-P[1])*q+w*.8)}g.stroke()}
     for(const p of E){const q=(t-p.d*.75)/.52;if(q<=0||q>=1)continue;const d=p.r*(1-entra(q)*.99)*(1-q*.25),a=p.a+q*p.g,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d,X2=x+Math.cos(a-.16)*d*1.12,Y2=y+Math.sin(a-.16)*d*1.12;g.globalAlpha=Math.sin(q*Math.PI);g.strokeStyle=p.c;g.lineWidth=p.s;g.lineCap='round';g.beginPath();g.moveTo(X2,Y2);g.lineTo(X,Y);g.stroke()}
     // Primero late y al final se come la carta entera
     const r=.27*sale((t-.18)/.5)*(1+.05*Math.sin(t*26))+.6*entra((t-.62)/(CARGA-.62));
     esfera(g,x,y+(.7-y)*entra((t-.62)/.33),Math.max(0,r),t,K,suave((t-.18)/.2))
    }else{
     halo(g,.5,.7,1.15,C[0],.75*suave(c));halo(g,.5,.7,.8,'#ffffff',.9*suave(c));aro(g,.5,.7,1.1-.75*suave(c),.022,'#ffffff',.8*c)
    }
    if(t>=CARGA&&alta)esfera(g,.5,.7,.86+.015*Math.sin(t*18),t,K,1);
    return true
   }
   const s=t-fin;
   if(alta){
    // La esfera revienta: fogonazo, ondas, rayos y esquirlas
    esfera(g,.5,.7,.86+s*.5,t,K,1-s/.26);halo(g,.5,.7,1.08,'#ffffff',1-s/.5);
    rayos(g,x,y+.08,1.15*sale(s/.4),18,s*.5,ARCO,.6*(1-s/1.1));
    for(let i=0;i<3;i++)aro(g,.5,.62,sale((s-i*.11)/.85)*1.05,.04*(1-(s-i*.11)/.85),i===1?C[0]:i?ARCO[4]:'#ffffff',s>i*.11?.95*(1-(s-i*.11)/.85):0);
    // Dos hebras de luz que suben girando por delante del Pokémon
    const h=lim(s/.95);if(h<1)for(let i=0;i<2;i++){g.lineWidth=.02;g.lineCap='round';for(let n=0;n<26;n++){const q=n/26,Y=y+.36-q*.72*sale(s/.45),w=t=>Math.sin(t*8.5+s*7+i*Math.PI)*.12;g.globalAlpha=lim(Math.sin(q*Math.PI)*(1-h)*1.3);g.strokeStyle=ARCO[(n>>2)%6];g.beginPath();g.moveTo(x+w(q),Y);g.lineTo(x+w(q+1/26),Y-.72/26);g.stroke()}}
    lluvia(g,L,.5,.65,s,1);return s<1.45
   }
   halo(g,.5,.7,1.15,C[0],.75*(1-s/.4));halo(g,.5,.7,.8,'#ffffff',.9*(1-s/.35));
   // La energía se recoge en la piedra
   for(const p of E){const q=(s-p.d*.5)/.55;if(q<=0||q>=1)continue;const u=suave(q),X=.5+Math.cos(p.a)*p.r*.5*(1-u)+(P[0]-.5)*u,Y=.6+Math.sin(p.a)*p.r*.6*(1-u)+(P[1]-.6)*u;g.globalAlpha=Math.sin(q*Math.PI);destello(g,X,Y,p.s*2.2,p.a+q*3,p.c)}
   halo(g,P[0],P[1],.17,C[0],suave(s/.4)*(1-(s-.4)/.6));return s<1
  });
  try{
   await Promise.race([listo,dibujo]);if(!z.isConnected)return;
   await cambia();if(!z.isConnected)return;
   carta.cancel();
   medio=pasos(alta?[{transform:PER+'scale(1.1) rotateY(-90deg)',easing:'cubic-bezier(.15,.8,.3,1)'},{transform:PER+'scale(1.09) rotateY(16deg)',offset:.45,easing:'ease-in-out'},{transform:PER+'scale(1.03) rotateY(-7deg)',offset:.74,easing:'ease-in-out'},{transform:PER+'scale(1) rotateY(0)'}]
    :[{transform:PER+'scale(.97) rotateY(90deg)',easing:'cubic-bezier(.2,.8,.3,1)'},{transform:PER+'rotateY(0)'}],{duration:alta?1150:620});
   fin=ahora;hecho=true;
   await dibujo;await medio.finished.catch(()=>{})
  }finally{hecho=true;carta?.cancel();medio?.cancel();T.c.remove()}
 }
 return {inclina,mega}
})();
