// Lee los seis del rival en una captura de la pantalla donde se eligen los Pokémon. Compara cada dibujo con los iconos del propio juego.
// La imagen no sale del navegador. Las medidas son las mismas que usa el panel de OBS (panel.js), a 1920 × 1080.
const RivalCaptura=(()=>{
 const N=32,CDN=['https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/','https://raw.githubusercontent.com/PokeAPI/sprites/master/'].map(u=>u+'sprites/pokemon/versions/generation-ix/champions/icons/');
 const OTROS={666:'archipelago continental elegant fancy garden high-plains icy-snow jungle marine modern monsoon ocean poke-ball polar river sandstorm savanna sun tundra',668:'female',671:'blue orange white yellow',676:'dandy debutante diamond heart kabuki la-reine matron pharaoh star',855:'antique',1013:'masterpiece'};
 const fila=k=>212+126*k,X=1672,LADO=108;
 const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const lz=lienzo(N,N).getContext('2d',{willReadFrequently:true});lz.imageSmoothingQuality='high';
 const trozo=(im,x,y,w,h)=>{lz.clearRect(0,0,N,N);lz.drawImage(im,x,y,w,h,0,0,N,N);return lz.getImageData(0,0,N,N).data.slice()};
 const refs=new Map();let pide=null;
 async function dibujo(a){
  // La misma caché que el panel de OBS: lo que ya bajó uno le vale al otro
  const k=await caches.open('panel-dibujos-1').catch(()=>null);
  for(const c of CDN)try{const u=c+a+'.png';let r=await k?.match(u);if(!r){r=await fetch(u,{signal:AbortSignal.timeout(8000)});if(r.status===404)return null;if(!r.ok)continue;await k?.put(u,r.clone()).catch(()=>{})}
   const i=await createImageBitmap(await r.blob()),d=trozo(i,0,0,i.width,i.height);i.close();return d}catch{}
 }
 async function trae({D,IMG},avisa){
  const L=D.mons.filter(m=>!m.of&&!m.bo&&IMG.p[m.n]).map(m=>m.n),faltan=L.filter(n=>!refs.has(n));let hechos=L.length-faltan.length;
  const cola=faltan.slice(),uno=async()=>{for(let n;n=cola.shift();){const d=IMG.p[n][1],q=await Promise.all([d,...(OTROS[d]?.split(' ')||[]).map(x=>d+'-'+x)].flatMap(x=>[x,'shiny/'+x]).map(dibujo)),v=q.filter(Boolean);if(v.length&&q[0])refs.set(n,v);avisa(Math.round(++hechos/L.length*100))}};
  await Promise.all(Array.from({length:12},uno));
  if(refs.size<L.length*.9)throw Error('red')
 }
 function error(p,r,f){let e=0;for(let k=0;k<p.length;k+=4){const a=r[k+3]/255;for(let c=0;c<3;c++){const d=p[k+c]-(r[k+c]*a+f[c]*(1-a));e+=d*d}}return Math.sqrt(e/(p.length/4*3))}
 const rojo=([a,b,c])=>a>55&&b<60&&c<120&&a>c;
 // Dónde está la pantalla del juego dentro de la imagen: entera, con bandas o con el juego pegado a un lado. Vale donde salen las tarjetas rojas
 function sitio(c){
  const W=c.width,H=c.height,g=c.getContext('2d',{willReadFrequently:true}),f=Math.min(W/1920,H/1080),sx=W-1920*f,sy=H-1080*f;let mejor=null;
  for(const x0 of [sx/2,0,sx])for(const y0 of [sy/2,0,sy]){
   const color=(x,y)=>[...g.getImageData(Math.max(0,Math.min(W-1,Math.round(x0+x*f))),Math.max(0,Math.min(H-1,Math.round(y0+y*f))),1,1).data].slice(0,3);
   const n=[0,1,2,3,4,5].filter(k=>rojo(color(1600,fila(k)+38))&&rojo(color(1840,fila(k)+38))).length;if(!mejor||n>mejor.n)mejor={n,f,x0,y0,color}}
  return mejor.n>=4?mejor:null
 }
 function reconoce(c,S,k){
  const fondo=S.color(1600,fila(k)+38),v=new Map(),t=LADO*S.f;
  for(const dx of [-3,0,3])for(const dy of [-3,0,3]){const p=trozo(c,S.x0+(X+dx)*S.f-t/2,S.y0+(fila(k)+dy)*S.f-t/2,t,t);for(const [s,L] of refs)for(const r of L){const e=error(p,r,fondo);if(e<(v.get(s)??999))v.set(s,e)}}
  const [a,b]=[...v].sort((x,y)=>x[1]-y[1]);return a&&a[1]<62?{s:a[0],duda:a[1]>45||b[1]-a[1]<2}:{s:null}
 }
 async function lee(f,datos,avisa=()=>{}){
  let b;try{b=await createImageBitmap(f,{imageOrientation:'from-image'})}catch{throw Error('imagen')}
  const e=Math.min(1,2560/Math.max(b.width,b.height)),c=lienzo(Math.round(b.width*e),Math.round(b.height*e)),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(b,0,0,c.width,c.height);b.close();
  const S=sitio(c);if(!S)throw Error('nada');
  await(pide??=trae(datos,avisa).finally(()=>{pide=null}));
  const L=[];for(let k=0;k<6;k++){L.push(reconoce(c,S,k));await new Promise(r=>setTimeout(r))}
  return L
 }
 return {lee}
})();
globalThis.RivalCaptura=RivalCaptura;
