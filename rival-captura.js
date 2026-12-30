// Fotos de selección y de las placas de combate. Solo se comparan los iconos visibles.
// La imagen no sale del navegador. Las medidas son las mismas que usa el panel de OBS (panel.js), a 1920 × 1080.
const RivalCaptura=(()=>{
 const N=32,CDN=['https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/','https://raw.githubusercontent.com/PokeAPI/sprites/master/'].map(u=>u+'sprites/pokemon/versions/generation-ix/champions/icons/');
 const OTROS={666:'archipelago continental elegant fancy garden high-plains icy-snow jungle marine modern monsoon ocean poke-ball polar river sandstorm savanna sun tundra',668:'female',671:'blue orange white yellow',676:'dandy debutante diamond heart kabuki la-reine matron pharaoh star',855:'antique',1013:'masterpiece'};
 const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const lz=lienzo(N,N).getContext('2d',{willReadFrequently:true});lz.imageSmoothingQuality='high';
 const trozo=(im,x,y,w,h)=>{lz.clearRect(0,0,N,N);lz.drawImage(im,x,y,w,h,0,0,N,N);return lz.getImageData(0,0,N,N).data.slice()};
 const refs=new Map();let pide=null;
 async function dibujo(a){
  // La misma caché que el panel de OBS: lo que ya bajó uno le vale al otro
  const k=await globalThis.caches?.open('panel-dibujos-1').catch(()=>null);
  for(const c of CDN)try{const u=c+a+'.png';let r=await k?.match(u);if(!r){r=await fetch(u,{signal:AbortSignal.timeout(8000)});if(r.status===404)return null;if(!r.ok)continue;await k?.put(u,r.clone()).catch(()=>{})}
   const i=await createImageBitmap(await r.blob()),d=trozo(i,0,0,i.width,i.height);i.close();return d}catch{}
 }
 async function trae({D,IMG},avisa){
  const L=D.mons.filter(m=>!m.of&&!m.bo&&IMG.p[m.n]).map(m=>m.n),faltan=L.filter(n=>!refs.has(n));let hechos=L.length-faltan.length;
  const cola=faltan.slice(),uno=async()=>{for(let n;n=cola.shift();){const d=IMG.p[n][1],q=await Promise.all([d,...(OTROS[d]?.split(' ')||[]).map(x=>d+'-'+x)].flatMap(x=>[x,'shiny/'+x]).map(dibujo)),v=q.filter(Boolean);if(v.length&&q[0])refs.set(n,v);avisa(Math.round(++hechos/L.length*100))}};
  await Promise.all(Array.from({length:12},uno));
  if(refs.size<L.length*.9)throw Error('red')
 }
 // Busca las tarjetas por contraste de color y ajusta un rectángulo orientado
 // a cada una. La escala y la inclinación pueden variar por la perspectiva.
 function tarjetas(c,propio){
  const paso=Math.max(1,Math.ceil(Math.max(c.width,c.height)/1440)),w=Math.floor(c.width/paso),h=Math.floor(c.height/paso);
  const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const mask=new Uint8Array(w*h),cola=new Int32Array(w*h),lista=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=4*paso*(y*c.width+x),a=d[k],b=d[k+1],r=d[k+2];
   mask[y*w+x]=propio?r-Math.max(a,b)>Math.max(20,r*.24)&&b<a+36:a-b>Math.max(20,a*.19)&&a-r>Math.max(10,a*.085)&&r>b-12;
  }
  function pon(i){if(mask[i]){mask[i]=0;cola[n++]=i}}
  let n;
  for(let i=0;i<mask.length;i++)if(mask[i]){
   n=0;pon(i);
   for(let j=0;j<n;j++){
    const p=cola[j];if(p%w)pon(p-1);if(p%w<w-1)pon(p+1);pon(p-w);pon(p+w)
   }
   if(n<180||n>w*h*.43)continue;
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
   if(n/area>.32&&H>=15&&W/H>1.45&&W/H<7.5)lista.push(mejor)
  }
  // Prioridad a las filas alineadas de tamaño parecido.
  lista.sort((a,b)=>b.W*b.H-a.W*a.H);
  lista.length=Math.min(lista.length,60);
  for(const a of lista)a.grupo=lista.filter(b=>Math.abs(a.ang-b.ang)<.16&&Math.abs(b.H/a.H-1)<.32&&Math.abs((b.x-a.x)*Math.cos(a.ang)+(b.y-a.y)*Math.sin(a.ang))<a.H).length;
  return lista.sort((a,b)=>b.grupo-a.grupo||b.W*b.H-a.W*a.H).slice(0,10)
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
  for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2)if(x<4||x>=28||y<4||y>=28)
   for(let i=0;i<3;i++)f[i].push(d[(y*N+x)*4+i]);
  return f.map(a=>a.sort((x,y)=>x-y)[a.length>>1])
 }
 function reconoce(c,a,modelos){
  const ancho=Math.ceil(108*a.W/a.H),b=lienzo(ancho+108,154),g=b.getContext('2d',{willReadFrequently:true});
  g.translate(b.width/2,77);g.scale(108/a.H,108/a.H);g.rotate(-a.ang);g.drawImage(c,-a.x,-a.y);
  const candidatos=[],vistos=new Map();
  function prueba(x,y,t){
   const d=trozo(b,x-t/2,y-t/2,t,t),f=fondo(d),p=vector(d,f,4);
   if(!p)return;
   let mejor=.48;
   for(const m of modelos)mejor=Math.max(mejor,similitud(p,m.z));
   if(mejor>.48)candidatos.push({x,y,t,mejor})
  }
  // Barrido horizontal para tolerar recortes, distintos anchos de tarjeta y placas.
  if(a.W===a.H)prueba(b.width/2,77,108);
  for(let x=84;x<=b.width-80;x+=8)for(const t of [90,100,108,118])prueba(x,77,t);
  if(!candidatos.some(q=>q.mejor>.78)){
   for(let x=80;x<=b.width-76;x+=8)for(const y of [69,85])for(const t of [92,108,124])prueba(x,y,t)
  }
  const top=candidatos.sort((a,b)=>b.mejor-a.mejor).slice(0,5);
  for(const {x,y,t} of top)for(const dx of [-4,0,4])for(const dy of [-4,0,4]){
   const d=trozo(b,x+dx-t/2,y+dy-t/2,t,t),f=fondo(d),p=vector(d,f,4);
   if(!p)continue;
   const cerca=[];
   for(const m of modelos){
    const s=similitud(p,m.z);
    if(s>.45&&(cerca.length<12||s>cerca[11].s)){
     cerca.push({m,s});cerca.sort((a,b)=>b.s-a.s);if(cerca.length>12)cerca.pop()
    }
   }
   const v=vector(d,f,2);
   for(const {m} of cerca){
    const s=similitud(v,m.fino);
    if(s>(vistos.get(m.nombre)||0))vistos.set(m.nombre,s)
   }
  }
  const [[s,max=0]=[],[,seg=0]=[]]=[...vistos].sort((a,b)=>b[1]-a[1]);
  return max>.78&&max-seg>.045?{s,max,a}:null
 }
 async function lee(file,datos,avisa=()=>{}){
  let b;try{b=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{throw Error('imagen')}
  const e=Math.min(1,2560/Math.max(b.width,b.height)),c=lienzo(Math.round(b.width*e),Math.round(b.height*e)),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(b,0,0,c.width,c.height);b.close();
  const propio=!!datos.propio,zonas=tarjetas(c,propio);
  const f=Math.min(c.width/1920,c.height/1080),x0=(c.width-1920*f)/2,y0=(c.height-1080*f)/2;
  // Conserva la lectura directa de capturas nativas, incluso si se unen las tarjetas.
  function fija(x,y,t){
   const X=x0+x*f,Y=y0+y*f;
   if(zonas.some(a=>Math.abs(a.x-X)<a.W/2&&Math.abs(a.y-Y)<a.H*.55))return;
   const [r,v,b]=g.getImageData(X+t*.58*f,Y+30*f,1,1).data;
   if(propio?b>Math.max(v,r)+25:r>Math.max(v,b)+22)zonas.push({x:X,y:Y,W:t*f,H:t*f,ang:0})
  }
  for(let i=0;i<6;i++)fija(propio?550:1672,212+i*126,108);
  for(let i=0;i<2;i++)fija((propio?102:1146)+398*i,propio?984:98,104);
  if(!zonas.length)throw Error('nada');
  await(pide??=trae(datos,avisa).finally(()=>{pide=null}));
  const modelos=[],color=propio?[55,48,165]:[145,10,66];
  for(const [nombre,variantes] of refs)for(const r of variantes)modelos.push({nombre,fino:vector(r,color,2,true),z:vector(r,color,4,true)});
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