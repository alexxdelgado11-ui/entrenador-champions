// Fotos de selección y de las placas de combate. Solo se comparan los iconos visibles.
// La imagen no sale del navegador. Las medidas son las mismas que usa el panel de OBS (panel.js), a 1920 × 1080.
const RivalCaptura=(()=>{
 const N=16,CDN=['https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/','https://raw.githubusercontent.com/PokeAPI/sprites/master/'].map(u=>u+'sprites/pokemon/versions/generation-ix/champions/icons/');
 const OTROS={666:'archipelago continental elegant fancy garden high-plains icy-snow jungle marine modern monsoon ocean poke-ball polar river sandstorm savanna sun tundra',668:'female',671:'blue orange white yellow',676:'dandy debutante diamond heart kabuki la-reine matron pharaoh star',855:'antique',1013:'masterpiece'};
 const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const lz=lienzo(N,N).getContext('2d',{willReadFrequently:true});lz.imageSmoothingQuality='high';
 const trozo=(im,x,y,w,h)=>{lz.clearRect(0,0,N,N);lz.drawImage(im,x,y,w,h,0,0,N,N);return lz.getImageData(0,0,N,N).data.slice()};
 const refs=new Map();
 // Descriptores de color y cobertura por celda, cuantizados a 4 bits.
 // Una sola petición local para el catálogo. Conservamos el lector anterior
 // para especies nuevas o si el fichero no está disponible.
 const patronesURL=new URL('rival-patrones.json?v=2',document.currentScript?.src||document.baseURI);
 function decodifica(b){
  const s=atob(b),d=new Uint8ClampedArray(N*N*4);
  let k=0;
  for(let i=0;i<s.length;i+=3){
   k+=4*s.charCodeAt(i);
   for(let j=1;j<=2;j++){
    const v=s.charCodeAt(i+j);d[k++]=17*(v>>4);d[k++]=17*(v&15)
   }
  }
  return d
 }
 let pide=null;
 async function dibujo(a){
  // La misma caché que el panel de OBS: lo que ya bajó uno le vale al otro
  const k=await globalThis.caches?.open('panel-dibujos-1').catch(()=>null);
  for(const c of CDN)try{const u=c+a+'.png';let r=await k?.match(u);if(!r){r=await fetch(u,{signal:AbortSignal.timeout(8000)});if(r.status===404)return null;if(!r.ok)continue;await k?.put(u,r.clone()).catch(()=>{})}
   const i=await createImageBitmap(await r.blob()),d=trozo(i,0,0,i.width,i.height);i.close();return d}catch{}
 }
 async function trae({D,IMG},avisa){
  const vistos=new Set(),L=D.mons.filter(m=>!m.of&&!m.bo&&IMG.p[m.n]).map(m=>m.n).filter(n=>{
   const id=IMG.p[n][1];if(vistos.has(id))return false;vistos.add(id);return true
  });
  if(!refs.size)try{
   const r=await fetch(patronesURL,{signal:AbortSignal.timeout(6000)});
   if(r.ok){
    const data=await r.json();
    for(const n of L){const v=data[IMG.p[n][1]];if(v?.length)refs.set(n,v.map(decodifica))}
    avisa(Math.round(100*refs.size/L.length))
   }
  }catch{}
  const faltan=L.filter(n=>!refs.has(n));let hechos=L.length-faltan.length;
  const cola=faltan.slice(),uno=async()=>{for(let n;n=cola.shift();){const d=IMG.p[n][1],q=await Promise.all([d,...(OTROS[d]?.split(' ')||[]).map(x=>d+'-'+x)].flatMap(x=>[x,'shiny/'+x]).map(dibujo)),v=q.filter(Boolean);if(v.length&&q[0])refs.set(n,v);avisa(Math.round(++hechos/L.length*100))}};
  await Promise.all(Array.from({length:12},uno));
  if(refs.size<L.length*.9)throw Error('red')
 }
 // Busca las tarjetas por contraste de color y ajusta un rectángulo orientado
 // a cada una. La escala y la inclinación pueden variar por la perspectiva.
 function tarjetas(c,propio,d,estricta=false){
  const paso=Math.max(1,Math.ceil(Math.max(c.width,c.height)/1440)),w=Math.floor(c.width/paso),h=Math.floor(c.height/paso);
  const mask=new Uint8Array(w*h),cola=new Int32Array(w*h),lista=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=4*paso*(y*c.width+x),a=d[k],b=d[k+1],r=d[k+2];
   mask[y*w+x]=estricta==='ps'?b>135&&b-r>65&&a-r>12:estricta?(propio?(r-Math.max(a,b)>45||Math.min(a,b)-r>80&&b>135):a-b>63&&a-r>39&&r>b+22):propio?r-Math.max(a,b)>Math.max(20,r*.24)&&b<a+36:a-b>Math.max(20,a*.19)&&a-r>Math.max(10,a*.085)&&r>b-12;
  }
  function pon(i){if(mask[i]){mask[i]=0;cola[n++]=i}}
  let n;
  for(let i=0;i<mask.length;i++)if(mask[i]){
   n=0;pon(i);
   for(let j=0;j<n;j++){
    const p=cola[j];if(p%w)pon(p-1);if(p%w<w-1)pon(p+1);pon(p-w);pon(p+w)
   }
   if(n<(estricta==='ps'?36:180)||n>w*h*.43)continue;
   // Los extremos del contorno bastan para buscar el ángulo de menor área.
   const borde=[],salto=Math.max(1,Math.floor(n/1800));
   for(let j=0;j<n;j++){const p=cola[j];
    if(j%salto===0)borde.push(p%w,Math.floor(p/w))}
   let mejor;
   for(let deg=-30;deg<=30;deg++){
    const ang=deg*Math.PI/180,u=Math.cos(ang),v=Math.sin(ang);
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(let j=0;j<borde.length;j+=2){
     const x=borde[j],y=borde[j+1],a=x*u+y*v,q=y*u-x*v;
     l=Math.min(l,a);r=Math.max(r,a);t=Math.min(t,q);b=Math.max(b,q)
    }
    const area=(r-l+1)*(b-t+1);
    if(!mejor||area<mejor.area)mejor={area,ang,x:((l+r)*u-(t+b)*v)*paso/2,y:((l+r)*v+(t+b)*u)*paso/2,W:(r-l+1)*paso,H:(b-t+1)*paso}
   }
   const {area,W,H}=mejor;
   if(n/area>.32&&H>=(estricta==='ps'?5:15)&&W/H>1.45&&W/H<9.5)lista.push(mejor)
  }
  // Prioridad a las filas alineadas de tamaño parecido.
  lista.sort((a,b)=>b.W*b.H-a.W*a.H);
  lista.length=Math.min(lista.length,60);
  for(const a of lista)a.grupo=lista.filter(b=>Math.abs(a.ang-b.ang)<.16&&Math.abs(b.H/a.H-1)<.32&&Math.abs((b.x-a.x)*Math.cos(a.ang)+(b.y-a.y)*Math.sin(a.ang))<a.H).length;
  return lista.sort((a,b)=>b.grupo-a.grupo||b.W*b.H-a.W*a.H).slice(0,24)
 }
 // Una fila puede unirse al estadio o desaparecer bajo un reflejo. Ajustamos
 // las seis a la vez con sus márgenes y separadores, sin exigir seis cajas.
 function columna(c,propio,d,zonas){
  const w=c.width,h=c.height;
  const mapa=new Float32Array(w*h);
  for(let i=0;i<mapa.length;i++){
   const r=d[4*i],g=d[4*i+1],b=d[4*i+2];
   const fuerza=propio?Math.max(b-Math.max(r,g),Math.min(r,g)-b):Math.min(r-g,(r-b)*1.6,(b-g)*2.5);
   mapa[i]=Math.min(1,Math.max(0,(fuerza-8)/55))
  }
  function puntua({x,y,t,a,ancho}){
   const u=t*Math.cos(a),v=t*Math.sin(a),l=ancho/2;
   let suma=0;
   for(let j=0;j<6;j++){
    const X=x-v*j,Y=y+u*j;
    function p(dx,dy){
     const i=Math.round(X+u*dx-v*dy),k=Math.round(Y+v*dx+u*dy);
     return i<0||i>=w||k<0||k>=h?0:mapa[k*w+i]
    }
    for(const z of [-1,1]){
     for(const q of [-.27,.04,.28])suma+=p(z*(l-.13),q)-.67*p(z*(l+.1),q);
     for(const q of [-.82,-.48,-.1,.38,.77])suma+=p(q*l,z*.36)-.68*p(q*l,z*.5)
    }
   }
   return suma
  }
  const opciones=[];
  function prueba(q){
   if(q.t<14||q.t>h/3||q.y>h*.55||q.y< -q.t*1.6)return;
   q.s=puntua(q);opciones.push(q)
  }
  for(const z of zonas){
   const ratio=z.W/z.H;
   if(ratio<1.92||ratio>7.5)continue;
   const ancho=propio&&ratio>3.7&&ratio<5.7?4.12:2.37;
   const titulo=ratio>5.7;
   const t=z.W/(titulo?2.64:ancho);
   for(const a of [z.ang,0])for(const k of titulo?[-.74]:[0,1,2,3,4,5])
    prueba({x:z.x+Math.sin(a)*k*t,y:z.y-Math.cos(a)*k*t,t,a,ancho})
  }
  // Segunda pasada para capturas completas sin filas separables.
  const f=Math.min(w/1920,h/1080);
  for(const x of propio?[345,444]:[1705,1475])prueba({x:w/2+(x-960)*f,y:h/2-328*f,t:f*126,a:0,ancho:x===345?4.12:2.37});
  let mejor;
  for(let q of opciones.sort((a,b)=>b.s-a.s).slice(0,10)){
   for(const paso of [.065,.035,.018,.009]){
    for(const key of ['a','x','t','y','a','t']){
     const base=q;
     for(const signo of [-1,1]){
      const r={...base};r[key]+=signo*paso*(key==='a' ? .32 : key==='t' ? base.t*.35 : base.t);
      r.s=puntua(r);if(r.s>q.s)q=r
     }
    }
   }
   if(!mejor||q.s>mejor.s)mejor=q
  }
  if(!mejor||mejor.s<28)return [];
  const {x,y,t,a,ancho}=mejor;
  // La cabecera azul tiene la misma anchura en ambos formatos.
  // Mira a ambos lados para distinguir la lista con objetos de la compacta.
  let extendida=0;
  if(propio&&ancho<3)for(let i=0;i<6;i++)for(const lado of [-1.6,1.52]){
   const X=Math.round(x+t*(lado*Math.cos(a)-i*Math.sin(a)));
   const Y=Math.round(y+t*(lado*Math.sin(a)+i*Math.cos(a)));
   if(X>=0&&X<w&&Y>=0&&Y<h)extendida+=mapa[Y*w+X]
  }
  const grande=ancho>3||extendida>5,dx=grande?1.60:-.265;
  return Array.from({length:6},(_,i)=>({
   x:x+t*(dx*Math.cos(a)-i*Math.sin(a)),y:y+t*(dx*Math.sin(a)+i*Math.cos(a)),
   H:t*108/126,W:t*108/126,ang:a,fila:i,grande
  }))
 }
 // En combate el tamaño y la dirección de las barras de PS sirven de escala.
 function placas(c,propio,d){
  const w=c.width,h=c.height;
  const f=Math.min(w/1920,h/1080);
  let mejor=null;
  function par(x,y,t,a){
   const u=t*Math.cos(a),v=t*Math.sin(a);
   let puntos=0;
   const zonas=[];
   for(let j=0;j<2;j++){
    const X=x+3.82*j*u,Y=y+3.82*j*v;
    zonas.push({x:X,y:Y,ang:a,W:t,H:t,placa:true,fila:j});
    for(const dy of [-.62,-.39,-.27,-.13,.22])for(let i=0;i<11;i++){
     const dx=.86+i*.19,px=Math.round(X+u*dx-v*dy),py=Math.round(Y+v*dx+u*dy);
     if(px<0||px>=w||py<0||py>=h)continue;
     const k=4*(px+w*py),r=d[k],g=d[k+1],b=d[k+2];
     if(dy>0){if(g-b>55&&g>105||Math.abs(r-g)<20&&Math.abs(g-b)<20&&g>40&&g<100)puntos++}
     else if(propio?b>r+42&&b>g+42:r>b+40&&r>g+60)puntos+=dy<-.5?-1:1
    }
   }
   if(!mejor||puntos>mejor.puntos)mejor={puntos,zonas}
  }
  par(w/2+((propio?102:1146)-960)*f,h/2+((propio?984:98)-540)*f,104*f,0);
  if(mejor.puntos<48)for(const z of tarjetas(c,propio,d,'ps')){
   for(const div of [3.15,3.4,3.65,3.9,4.05,4.2]){
    const t=z.H*div;if(t<15||t>h*.25)continue;
    for(const a of [z.ang,z.ang-.04,z.ang+.04])for(let j=0;j<2;j++){
     const dx=z.W/2+t*(.74+j*3.82),dy=t*.22;
     par(z.x-dx*Math.cos(a)+dy*Math.sin(a),z.y-dx*Math.sin(a)-dy*Math.cos(a),t,a)
    }
   }
  }
  return mejor.puntos>=45?mejor.zonas:[]
 }
 function marcadas(c,puntos){
  const [p,q]=puntos,x=p.x*c.width,y=p.y*c.height;
  const dx=(q.x*c.width-x)/5,dy=(q.y*c.height-y)/5,t=Math.hypot(dx,dy)*108/126;
  if(t<12||dy<Math.abs(dx))throw Error('nada');
  return Array.from({length:6},(_,i)=>({x:x+i*dx,y:y+i*dy,ang:Math.atan2(-dx,dy),H:t,W:t,fila:i}))
 }
 // En las filas ya elegidas y las placas de combate el fondo atraviesa
 // el icono. Comparamos el interior opaco, sin el marco ni los números.
 function interior(r){
  const lista=[];
  for(let k=0;k<r.length;k+=4)if(r[k+3]>185)lista.push(k);
  return lista
 }
 function calidad(d,m,paso,limite){
  const {pix,r}=m,n=pix.length;
  if(n<8)return 0;
  let error=0;
  for(let j=0;j<n;j+=paso){
   const k=pix[j],x=d[k]-r[k],y=d[k+1]-r[k+1],z=d[k+2]-r[k+2];
   error+=Math.min(52000,x*x+y*y+z*z);
   if(error>limite)return 0
  }
  return 1-Math.sqrt(error/(3*Math.ceil(n/paso)))/240
 }
 function opacos(b,a,modelos){
  const mejores=[],vistos=new Map();
  function prueba(x,y,t,fino){
   const d=trozo(b,x-t/2,y-t/2,t,t);
   let mejor=0;
   for(const m of modelos){
    const paso=fino?1:3;
    const s=calidad(d,m,paso,Math.ceil(m.pix.length/paso)*12500);
    if(fino&&s>(vistos.get(m.nombre)||0))vistos.set(m.nombre,s);
    if(s>mejor)mejor=s
   }
   if(!fino&&mejor>.72)mejores.push({x,y,t,mejor})
  }
  for(const x of (a.placa?[78,84,90,96,102,108,114,120,126,132,138,144]:[90,96,102,108,114,120,126,132]))for(const y of (a.placa?[65,71,77,83,89]:[71,77,83]) )for(const t of [100,108,116])prueba(x,y,t,false);
  for(const {x,y,t} of mejores.sort((a,b)=>b.mejor-a.mejor).slice(0,4))
   for(const dx of [-3,0,3])for(const dy of [-3,0,3])prueba(x+dx,y+dy,t,true);
  const [[s,max=0]=[],[,seg=0]=[]]=[...vistos].sort((a,b)=>b[1]-a[1]);
  return max>.835&&max-seg>.038?{s,max,a}:null
 }
 // Correlación de los colores respecto al fondo local. Normalizar la energía
 // evita que la exposición o un reflejo uniforme decidan la especie.
 function vector(d,f,salto,ref){
  const z=new Float32Array(3*(N/salto)**2);let energia=0,j=0;
  for(let y=salto>>1;y<N;y+=salto)for(let x=salto>>1;x<N;x+=salto){
   const k=4*(y*N+x),a=ref?d[k+3]/255:1;
   for(let i=0;i<3;i++){const t=(d[k+i]-f[i])*a;z[j++]=t;energia+=t*t}
  }
  if(energia<z.length*100)return null;
  const norma=1/Math.sqrt(energia);for(let i=0;i<j;i++)z[i]*=norma;
  return z
 }
 function similitud(a,b){
  if(!a||!b)return 0;
  let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s
 }
 function fondo(d){
  const f=[[],[],[]];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(x<2||x>=14||y<2||y>=14)
   for(let i=0;i<3;i++)f[i].push(d[(y*N+x)*4+i]);
  return f.map(a=>a.sort((x,y)=>x-y)[a.length>>1])
 }
 function reconoce(c,a,bancos){
  const ancho=Math.ceil(108*a.W/a.H),b=lienzo(ancho+108,154),g=b.getContext('2d',{willReadFrequently:true});
  g.translate(b.width/2,77);g.scale(108/a.H,108/a.H);g.rotate(-a.ang);g.drawImage(c,-a.x,-a.y);
  const candidatos=[],vistos=new Map(),interiores=new Map();
  const base=fondo(trozo(b,b.width/2-54,23,108,108));
  const modelos=bancos(base,a);
  if(a.grande||a.placa){
   const r=opacos(b,a,modelos);
   if(r||a.placa||base[1]<=base[2])return r
  }
  // Los bordes blancos de una selección o de la barra de PS no son parte del icono.
  function muestra(x,y,t){
   const d=trozo(b,x-t/2,y-t/2,t,t);
   if(a.grande){
    for(let i=0;i<256;i++){
     const k=4*i,w=Math.min(1,Math.max(0,(8-Math.hypot((i%16)-7.5,(i>>4)-7.5))/2));
     for(let j=0;j<3;j++)d[k+j]=base[j]+w*(d[k+j]-base[j])
    }
   }
   return d
  }
  function prueba(x,y,t){
   const d=muestra(x,y,t),f=fondo(d),p=vector(d,f,2);
   if(!p)return;
   let mejor=.48;
   for(const m of modelos)mejor=Math.max(mejor,similitud(p,m.z));
   if(mejor>.48)candidatos.push({x,y,t,mejor})
  }
  // Barrido horizontal para tolerar recortes, distintos anchos de tarjeta y placas.
  if(a.fila!=null){
   for(const x of [98,103,108,113,118])for(const y of [71,77,83])for(const t of [100,108,116])prueba(x,y,t)
  }else{
  for(let x=84;x<=b.width-80;x+=8)for(const t of [90,100,108,118])prueba(x,77,t);
  if(!candidatos.some(q=>q.mejor>.78)){
   for(let x=80;x<=b.width-76;x+=8)for(const y of [69,85])for(const t of [92,108,124])prueba(x,y,t)
  }
  }
  const top=candidatos.sort((a,b)=>b.mejor-a.mejor).slice(0,5);
  for(const {x,y,t} of top)for(const dx of [-3,0,3])for(const dy of [-3,0,3]){
   const d=muestra(x+dx,y+dy,t),f=fondo(d),p=vector(d,f,2);
   if(!p)continue;
   const cerca=[];
   for(const m of modelos){
    const s=similitud(p,m.z);
    if(s>.45&&(cerca.length<12||s>cerca[11].s)){
     cerca.push({m,s});cerca.sort((a,b)=>b.s-a.s);if(cerca.length>12)cerca.pop()
    }
   }
   const v=vector(d,f,1);
   for(const {m} of cerca){
    const s=similitud(v,m.fino);
    if(s>(vistos.get(m.nombre)||0)){
     vistos.set(m.nombre,s);
     interiores.set(m.nombre,calidad(d,m,1,Infinity))
    }
   }
  }
  const orden=[...vistos].sort((a,b)=>b[1]-a[1]);
  const [[s,max=0]=[],[,seg=0]=[]]=orden;
  // Dos formas de la misma especie pueden tener la misma silueta.
  // Exige que el color interior confirme la primera y que ninguna
  // especie distinta compita con ella. Conserva el filtro habitual en el resto.
  if(a.fila!=null&&max>.85&&max-seg<=.045){
   const color=interiores.get(s);
   if(color>.78&&orden.slice(1).every(([n,v])=>max-v>.045||
      n.split('-')[0]===s.split('-')[0]&&color-interiores.get(n)>.025))return {s,max,a}
  }
  return max>(a.grande ? .81 : .78)&&max-seg>.045?{s,max,a}:null
 }
 async function lee(file,datos,avisa=()=>{}){
  let b;try{b=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{throw Error('imagen')}
  const e=Math.min(1,2560/Math.max(b.width,b.height)),c=lienzo(Math.round(b.width*e),Math.round(b.height*e)),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(b,0,0,c.width,c.height);b.close();
  const d=datos.puntos?null:g.getImageData(0,0,c.width,c.height).data;
  const propio=!!datos.propio,cajas=datos.puntos?[]:tarjetas(c,propio,d);
  const filas=datos.puntos?marcadas(c,datos.puntos):columna(c,propio,d,[...cajas,...tarjetas(c,propio,d,true)]);
  // Para otros formatos, conserva el barrido libre de cada tarjeta.
  const distintas=cajas.filter(z=>z.grupo>=3&&z.W/z.H>(propio?5:3.18)&&z.W/z.H<(propio?5.8:4.15));
  const zonas=!datos.puntos&&distintas.length>=4?distintas:filas.length?filas:placas(c,propio,d);
  const f=Math.min(c.width/1920,c.height/1080),x0=(c.width-1920*f)/2,y0=(c.height-1080*f)/2;
  // Conserva la lectura directa de capturas nativas, incluso si se unen las tarjetas.
  function fija(x,y,t){
   const X=x0+x*f,Y=y0+y*f;
   if(zonas.some(a=>Math.abs(a.x-X)<a.W/2&&Math.abs(a.y-Y)<a.H*.55))return;
   const [r,v,b]=g.getImageData(X+t*.58*f,Y+30*f,1,1).data;
   if(propio?b>Math.max(v,r)+25:r>Math.max(v,b)+22)zonas.push({x:X,y:Y,W:t*f,H:t*f,ang:0})
  }
  if(!zonas.length){
   zonas.push(...cajas.slice(0,8));
   for(let i=0;i<6;i++)fija(propio?550:1672,212+i*126,108)
  }
  if(!zonas.length)throw Error('nada');
  await(pide??=trae(datos,avisa).finally(()=>{pide=null}));
  const bancos=new Map();
  function modelos(f,a){
   const clave=a.placa?(propio?'placaAzul':'placaRoja'):propio?(f[1]>f[2]?'lima':'azul'):'rojo';
   if(!bancos.has(clave)){
    const color=a.placa?(propio?[133,131,238]:[206,54,102]):clave==='lima'?[199,239,24]:propio?[85,70,185]:[145,10,66],lista=[];
    for(const [nombre,variantes] of refs)for(const r of variantes)lista.push({nombre,r,pix:interior(r),fino:vector(r,color,1,true),z:vector(r,color,2,true)});
    bancos.set(clave,lista)
   }
   return bancos.get(clave)
  }
  const leidos=[];
  for(const a of zonas){
   const r=reconoce(c,a,modelos);if(r)leidos.push(r);
   await new Promise(resolve=>setTimeout(resolve))
  }
  const unicos=[];
  for(const r of leidos.sort((a,b)=>b.max-a.max))if(!unicos.some(o=>o.s===r.s||Math.hypot(o.a.x-r.a.x,o.a.y-r.a.y)<r.a.H*.65))unicos.push(r);
  return unicos.slice(0,6).sort((a,b)=>Math.abs(a.a.y-b.a.y)<a.a.H*.6?a.a.x-b.a.x:a.a.y-b.a.y).map(({s})=>({s}))
 }
 return {lee}
})();
globalThis.RivalCaptura=RivalCaptura;