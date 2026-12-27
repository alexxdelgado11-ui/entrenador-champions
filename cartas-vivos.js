// Los fondos que se mueven: degradados que fluyen, lisos o hechos de píxeles, puntos y triángulos. Los dibuja la tarjeta gráfica (WebGL 2), siempre nítidos.
// Sin WebGL 2, pinta() devuelve false y quien llama pone un fondo quieto.
const CartasVivos=(()=>{
 const MODOS={seda:['Seda',0],gelatina:['Gelatina',1],tinta:['Tinta',2],lampara:['Lámpara de lava',3],pixelvivo:['Píxeles vivos',4],grano:['Grano',5],puntosvivos:['Puntos vivos',6],teselas:['Teselas',7],polvo:['Polvo de estrellas',8],corriente:['Corriente pixelada',9],nubesvivas:['Nubes digitales',10],semitono:['Trama de puntos',11],serpentina:['Serpentina',12],bloques:['Bloques',13],tejido:['Tejido',14]};
 const VERT='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
 // P: píxeles por unidad. K: los cinco colores. S: variación. T: segundos. M: modo
 const FRAG=`#version 300 es
precision highp float;uniform vec3 K[5];uniform float P,S,T,Y;uniform int M;out vec4 o;
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float campo(vec2 p){float t=T*.16;vec2 q=vec2(n(p*1.3+S+t),n(p*1.3-S+vec2(65.2,41.3)-t));float v=n(p*1.1+q*2.1+S+vec2(t*.7,-t*.5))*.68+n(p*2.3+q*2.6+S*1.7-t)*.32;return smoothstep(.2,.8,v);}
vec3 rampa(float v){v=clamp(v,0.,1.)*4.;vec3 c=mix(K[4],K[0],smoothstep(0.,1.,v));c=mix(c,K[2],smoothstep(1.,2.,v));c=mix(c,K[1],smoothstep(2.,3.,v));return mix(c,K[3],smoothstep(3.,4.,v));}
vec3 corte(float v){int i=int(clamp(v,0.,.999)*5.);return i==0?K[4]:i==1?K[0]:i==2?K[2]:i==3?K[1]:K[3];}
// Ocho tonos, de claro a oscuro, con un salto en el centro
vec3 tono(float v){int i=int(clamp(v,0.,.999)*8.);return i==0?K[3]:i==1?mix(K[3],K[2],.45):i==2?K[2]:i==3?K[0]:i==4?mix(K[1],K[3],.35):i==5?K[1]:i==6?mix(K[1],K[4],.55):K[4];}
vec3 cielo(float v){vec3 c=mix(mix(K[4],K[0],.45),K[0],smoothstep(.1,.42,v));c=mix(c,mix(K[0],K[3],.62),smoothstep(.42,.68,v));return mix(c,mix(K[3],vec3(1.),.55),smoothstep(.68,.95,v));}
void main(){vec2 p=gl_FragCoord.xy/P;vec3 c;
if(M==0){float v=campo(p*.8);c=rampa(v)*(1.+.12*(campo(p*.8+.05)-v)*8.);}
else if(M==1){float e=.012,v=campo(p),x=campo(p+vec2(e,0.))-v,y=campo(p+vec2(0.,e))-v;vec3 N=normalize(vec3(-x/e*.5,-y/e*.5,1.));float l=dot(N,normalize(vec3(-.4,.7,.7)));c=rampa(v)*(.72+.4*l);c+=pow(max(0.,dot(N,normalize(vec3(-.3,.55,.9)))),46.)*.6;}
else if(M==2){vec2 q=vec2(campo(p),campo(p+3.7));float v=campo(p*.9+q*.75);c=rampa(v);c=mix(c,K[4],smoothstep(.03,0.,abs(v-.5))*.35);}
else if(M==3){float s=0.;for(int i=0;i<9;i++){float f=float(i)+S;vec2 b=vec2(.15+1.7*h(vec2(f,3.))+.22*sin(T*.35+f*2.),Y*.5+(Y*.56)*sin(T*(.16+.12*h(vec2(f,9.)))+f*2.4));float r=.17+.19*h(vec2(f,5.));s+=r*r/(dot(p-b,p-b)+.004);}
 float w=fwidth(s)*.8+.0001;c=K[4];c=mix(c,K[0],smoothstep(.75-w,.75+w,s));c=mix(c,K[2],smoothstep(1.15-w,1.15+w,s));c=mix(c,K[1],smoothstep(1.75-w,1.75+w,s));c=mix(c,K[3],smoothstep(2.9-w,2.9+w,s));}
else if(M==4){float k=.074;vec2 i=floor(p/k),f=fract(p/k);c=corte(campo((i+.5)*k)+(h(i+S)-.5)*.2);float b=max(max(step(f.x,.05),step(f.y,.05)),0.);c*=1.-.13*b;c+=.05*step(.93,f.y);}
else if(M==5){float k=.02;vec2 i=floor(p/k),q=(i+.5)*k;float d=1.15-q.y/Y*1.35+(campo(vec2(q.x*1.2,T*.12))-.5)*1.1+(campo(q)-.5)*.35,z=h(i+S);c=d>z?(d>z+.62?K[0]:d>z+.3?mix(K[0],K[1],.4):K[1]):K[3];}
else if(M==6){float k=.052;vec2 i=floor(p/k),f=(fract(p/k)-.5);float v=campo((i+.5)*k),r=.12+.42*abs(v-.45)*1.7,w=1.2/(k*P);vec3 b=mix(K[3],K[4],smoothstep(.35,.62,v));c=mix(b,v>.45?K[1]:K[0],smoothstep(r+w,r-w,length(f)));}
else if(M==7){float k=.105;vec2 i=floor(p/k),f=fract(p/k);float z=h(i+S);if(z<.5)f.x=1.-f.x;float w=1./(k*P),d=f.x-f.y,v=campo((i+.5)*k);vec3 a=corte(v+(h(i+S+7.)-.5)*.34),b=corte(v+(h(i+S+19.)-.5)*.5);c=mix(a,b,smoothstep(-w,w,d));}
else if(M==9){float k=.05;vec2 i=floor(p/k),f=fract(p/k),q=(i+.5)*k;float t=T*.5,v=q.x*.43+.05+.12*sin(q.y*2.3+t+S)+.07*sin(q.y*4.7-t*.8+q.x*1.7)+.3*(campo(q*.55)-.5)+.09*sin(t*.55)+(h(i+S)-.5)*.022;c=tono(v);
 c*=1.-.1*max(step(f.x,.06),step(f.y,.06));float z=h(i+S+31.);if(v>.6&&z>.9)c=mix(c,K[3],(.3+.3*sin(T*2.+z*90.))*step(length(f-.5),.17));}
else if(M==10){float k=.058;vec2 i=floor(p/k),q=(i+.5)*k,d=vec2(T*.13,T*.045);float v=n(q*1.5+S-d)*.55+n(q*3.1-S-d*1.7+vec2(0.,T*.07))*.3+n(q*6.3+S*2.-d*2.6)*.15;v=smoothstep(.2,.8,v)+(h(i+S)-.5)*.07;c=cielo(v);
 float m=k/4.;vec2 f=fract(p/m)-.5;float w=1.1/(m*P),r=.2+.24*clamp(v,0.,1.);c=mix(c,cielo(v+.17),smoothstep(r+w,r-w,length(f)));}
else if(M==11){float k=.062;vec2 i=floor(p/k),f=fract(p/k)-.5,q=(i+.5)*k;float v=clamp(campo(q*.8)*1.1+.16*sin(q.x*1.6+T*.4)-.08,0.,1.),r=.1+.44*smoothstep(0.,.62,v),w=1.2/(k*P);vec3 d=v<.32?mix(K[1],K[0],.45):v<.52?K[0]:v<.72?mix(K[0],K[4],.4):K[4];c=mix(mix(K[1],K[3],.25),d,smoothstep(r+w,r-w,length(f)));}
else if(M==12){float k=.115;vec2 i=floor(p/k),f=fract(p/k);if(h(i+S)<.5)f.x=1.-f.x;float v=campo(p*.75),d=min(abs(length(f)-.5),abs(length(f-1.)-.5)),r=.05+.36*v*v,w=1.2/(k*P);c=mix(mix(K[3],K[2],.12+.5*v),mix(K[0],K[4],smoothstep(.35,.85,v)),smoothstep(r+w,r-w,d));}
else if(M==13){float k=.5,v=0.;vec2 i,q;for(int j=0;j<4;j++){i=floor(p/k);q=(i+.5)*k;v=campo(q*.9);if(j==3||h(i+float(j)*13.+S)>.32+.5*abs(v-.5))break;k*=.5;}vec2 f=fract(p/k);float w=1.6/(k*P);c=mix(corte(v*1.02),K[3],.1*h(i+S+3.));c*=1.-.16*max(step(f.x,w),step(f.y,w));}
else if(M==14){float a=.036,l=.105,j=floor(p.y/a);float x=p.x/l+mod(j,2.)*.5+(h(vec2(j,S))-.5)*.3,i=floor(x);vec2 f=vec2(fract(x),fract(p.y/a)),q=vec2((i+.5)*l,(j+.5)*a);float v=clamp(campo(q*.85)+(h(vec2(i,j)+S)-.5)*.16,0.,1.),m=.02+.5*smoothstep(.12,.72,v),w=1.2/(l*P);vec3 d=v<.45?mix(K[2],K[0],v*2.2):mix(K[0],K[4],(v-.45)*1.7);c=mix(K[3],d,smoothstep(m+w,m-w,abs(f.x-.5))*step(.16,f.y));}
else{float k=.0165;vec2 i=floor(p/k),q=(i+.5)*k;float v=pow(campo(q),1.6)*1.15,z=h(i+S);c=v>z?(v>z+.5?mix(K[1],K[3],.45):v>z+.22?K[1]:K[2]):mix(K[4]*.55,K[4],v);}
o=vec4(c,1.);}`;
 let G=null,roto=false,fallos=0,otra=0;
 function monta(){
  if(G&&!G.g.isContextLost())return G;if(roto||performance.now()<otra)return null;
  const c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g){roto=++fallos>4;otra=performance.now()+3000;return null}   // puede ser un corte pasajero: se prueba más tarde
  const s=(t,x)=>{const h=g.createShader(t);g.shaderSource(h,x);g.compileShader(h);return h},p=g.createProgram();g.attachShader(p,s(g.VERTEX_SHADER,VERT));g.attachShader(p,s(g.FRAGMENT_SHADER,FRAG));g.linkProgram(p);
  if(!g.getProgramParameter(p,g.LINK_STATUS)){if(!g.isContextLost()){roto=true;console.error(g.getProgramInfoLog(p),g.getShaderInfoLog(g.getAttachedShaders(p)[1]))}return null}
  g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  return G={c,g,u:Object.fromEntries(['K','P','S','T','Y','M'].map(k=>[k,g.getUniformLocation(p,k)]))}
 }
 // Un fotograma en «g», de 600 de ancho y «H» de alto. «e» son los puntos reales por unidad
 function pinta(g,k,C,H,e,semilla,t){
  const q=monta();if(!q)return false;const w=Math.max(2,Math.round(600*e)),h=Math.max(2,Math.round(H*e));if(q.c.width!==w||q.c.height!==h){q.c.width=w;q.c.height=h}
  const l=q.g;l.viewport(0,0,w,h);l.uniform3fv(q.u.K,C.slice(0,5).flatMap(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255)));l.uniform1f(q.u.P,300*e);l.uniform1f(q.u.S,semilla);l.uniform1f(q.u.T,t);l.uniform1f(q.u.Y,H/300);l.uniform1i(q.u.M,MODOS[k][1]);l.drawArrays(l.TRIANGLES,0,3);
  if(l.isContextLost())return false;g.drawImage(q.c,0,0,600,H);return true
 }

 // ---------- el movimiento: un solo reloj para todas las cartas que haya a la vista ----------
 const L=new Map;let raf=0,mirada=null;
 // En la cuadrícula solo se mueve una carta: la que se toca o, si no, la más cercana al centro de la pantalla
 const mira=c=>{mirada=c};
 // Con las animaciones del sistema desactivadas todo se queda quieto, salvo que se pida moverlo desde las cartas
 let pedido=false;const sistemaQuieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,quieto=()=>!pedido&&sistemaQuieto();
 function vuelta(ms){
  raf=0;let visto=false,uno=null,cerca=1e9;const abiertas=document.querySelectorAll('dialog[open]'),encima=abiertas[abiertas.length-1],vistas=[];
  for(const [c,o] of L){
   if(!c.isConnected){L.delete(c);continue}
   // Debajo de una ventana, fuera de la pantalla o en otra pestaña no se gasta
   if(document.hidden||encima&&!encima.contains(c))continue;const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||!r.width)continue;visto=true;vistas.push([c,o]);
   if(o.uno){const d=c===mirada?-1:Math.hypot((r.left+r.right)/2-innerWidth/2,(r.top+r.bottom)/2-innerHeight/2);if(d<cerca){cerca=d;uno=c}}
  }
  for(const [c,o] of vistas){
   if(o.uno&&c!==uno||ms-o.antes<o.cada)continue;
   // El tiempo de cada una solo corre mientras se mueve: al volver a ella sigue donde estaba
   o.t+=Math.min(.1,(ms-o.antes)/1000);o.antes=ms;const ya=performance.now();try{o.fn(o.t)}catch(e){console.error(e);L.delete(c)}
   // Si dibujar cuesta en este aparato, se dibuja menos a menudo: nunca más de un tercio del tiempo
   o.coste=o.coste*.8+(performance.now()-ya)*.2;o.cada=Math.min(160,Math.max(o.base,o.coste*3))
  }
  if(!L.size)return;
  // Si no se ve ninguna, se mira de vez en cuando en lugar de 60 veces por segundo
  if(visto)raf=requestAnimationFrame(vuelta);else{raf=-1;setTimeout(()=>{raf=requestAnimationFrame(vuelta)},400)}
 }
 function mueve(c,fn,fps=30,uno=false){if(!fn||quieto()){L.delete(c);return}L.set(c,{fn,uno,t:L.get(c)?.t||0,cada:1000/fps-4,base:1000/fps-4,coste:0,antes:performance.now()});raf||=requestAnimationFrame(vuelta)}
 return {MODOS,pinta,mueve,mira,quieto,sistemaQuieto,pide:v=>{pedido=!!v},instante:c=>L.get(c)?.t||0,hay:()=>!!monta(),esVivo:f=>Object.hasOwn(MODOS,f)}
})();
