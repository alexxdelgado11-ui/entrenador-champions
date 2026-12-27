// La carta o la imagen del equipo con sus fondos en movimiento: un GIF, que se mueve solo al abrirlo, o un vídeo. Se descarga solo al pedirlo.
// Todo se hace en el aparato, sin subir nada. El final se funde con el principio para que no se note el salto.
const CartasVideo=(()=>{
 const espera=ms=>new Promise(ok=>setTimeout(ok,ms)),lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 // o: {w, h, dibuja(g, w, h, t)}. Un fotograma del bucle: «p» de 0 a 1 y «D» los segundos que dura
 function cuadro(g,w,h,o,p,D,aux){
  o.dibuja(g,w,h,2+p*D);const k=(p*D-(D-.7))/.7;
  if(k>0){o.dibuja(aux.getContext('2d'),w,h,2+p*D-D);g.globalAlpha=Math.min(1,k);g.drawImage(aux,0,0);g.globalAlpha=1}
 }

 // ---------- GIF ----------
 // 255 colores elegidos de varios fotogramas: se parte en dos el grupo que más varía
 function paleta(M){
  const N=new Map;for(const d of M)for(let i=0;i<d.length;i+=28){const k=(d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3;N.set(k,(N.get(k)||0)+1)}
  const mide=L=>{let e=0,r=0;for(let c=0;c<3;c++){let a=31,b=0;for(const [v] of L){const x=v>>(10-c*5)&31;if(x<a)a=x;if(x>b)b=x}if(b-a>r){r=b-a;e=c}}let n=0;for(const x of L)n+=x[1];return {L,e,r,n}};
  const G=[mide([...N])];
  while(G.length<255){let j=-1,m=0;G.forEach((g,i)=>{const v=g.L.length>1?g.r*Math.sqrt(g.n):0;if(v>m){m=v;j=i}});if(j<0)break;
   const {L,e,n}=G[j],s=10-e*5;L.sort((a,b)=>(a[0]>>s&31)-(b[0]>>s&31));let q=0,i=0;while(i<L.length-1&&(q+=L[i][1])<n/2)i++;i=Math.max(1,Math.min(L.length-1,i));G.splice(j,1,mide(L.slice(0,i)),mide(L.slice(i)))}
  return G.map(({L,n})=>[10,5,0].map(s=>{let t=0;for(const [v,c] of L)t+=(v>>s&31)*c;return Math.round(t/n*255/31)}))
 }
 function lzw(P,sale){
  let ancho=9,sig=258,buf=0,nb=0,B=[];const T=new Int32Array(1<<20).fill(-1),usados=[];
  const pon=c=>{buf|=c<<nb;nb+=ancho;while(nb>=8){B.push(buf&255);buf>>>=8;nb-=8;if(B.length===255){sale(255);sale(B);B=[]}}};
  pon(256);let a=P[0];
  for(let i=1;i<P.length;i++){const k=a<<8|P[i];if(T[k]>=0){a=T[k];continue}pon(a);if(sig<4096){T[k]=sig;usados.push(k);if(sig===1<<ancho)ancho++;sig++}else{pon(256);for(const u of usados)T[u]=-1;usados.length=0;ancho=9;sig=258}a=P[i]}
  pon(a);pon(257);if(nb>0)B.push(buf&255);if(B.length){sale(B.length);sale(B)}sale(0)
 }
 async function gif(o,avance,para){
  const k=o.w>1200?.72:.74,w=Math.round(o.w*k),h=Math.round(o.h*k),D=3.6,n=45,c=lienzo(w,h),aux=lienzo(w,h),g=c.getContext('2d',{willReadFrequently:true}),lee=i=>{cuadro(g,w,h,o,i/n,D,aux);return g.getImageData(0,0,w,h).data};
  const M=[];for(let i=0;i<6;i++){M.push(lee(i*7.5));await espera(0)}
  const C=paleta(M),cerca=new Int16Array(32768).fill(-1),S=[];let trozo=new Uint8Array(1<<20),z=0;
  const sale=v=>{const L=typeof v==='number'?[v]:v;if(z+L.length>trozo.length){S.push(trozo.slice(0,z));z=0}trozo.set(L,z);z+=L.length},d16=v=>[v&255,v>>8];
  sale([...'GIF89a'].map(x=>x.charCodeAt(0)));sale([...d16(w),...d16(h),0xF7,0,0]);for(let i=0;i<256;i++)sale(C[i]||[0,0,0]);
  sale([0x21,0xFF,11,...[...'NETSCAPE2.0'].map(x=>x.charCodeAt(0)),3,1,0,0,0]);
  const busca=k=>{const r=(k>>10)*8.226,v=(k>>5&31)*8.226,b=(k&31)*8.226;let m=1e9,j=0;for(let i=0;i<C.length;i++){const q=C[i],e=(q[0]-r)**2*.6+(q[1]-v)**2+(q[2]-b)**2*.5;if(e<m){m=e;j=i}}return cerca[k]=j},P=new Uint8Array(w*h),V=new Uint8Array(w*h);
  for(let i=0;i<n;i++){
   if(para())return null;const d=lee(i);for(let q=0,j=0;j<P.length;q+=4,j++){const k=(d[q]>>3)<<10|(d[q+1]>>3)<<5|d[q+2]>>3;const x=cerca[k]<0?busca(k):cerca[k];P[j]=i&&V[j]===x?255:x;V[j]=x}
   // Lo que no cambia va transparente (255): pesa mucho menos
   sale([0x21,0xF9,4,i?5:4,8,0,255,0,0x2C,0,0,0,0,...d16(w),...d16(h),0,8]);lzw(P,sale);avance((i+1)/n);await espera(0)
  }
  sale(0x3B);S.push(trozo.slice(0,z));return new Blob(S,{type:'image/gif'})
 }

 // ---------- vídeo ----------
 const TIPOS=['video/mp4;codecs=avc1.640028','video/mp4;codecs=avc1.42E01F','video/mp4','video/webm;codecs=vp9','video/webm'];
 const tipo=()=>typeof MediaRecorder!=='undefined'&&HTMLCanvasElement.prototype.captureStream?TIPOS.find(t=>MediaRecorder.isTypeSupported(t)):null;
 async function video(o,avance,para){
  const par=x=>Math.round(x/2)*2,med=k=>[par(o.w*k),par(o.h*k)];let [w,h]=med(1080/o.w);const D=6,mt=tipo();
  // Si este aparato no llega, sale a 720 para que vaya fluido
  {const c=lienzo(w,h),a=lienzo(w,h),g=c.getContext('2d');cuadro(g,w,h,o,.1,D,a);g.getImageData(0,0,1,1);const t=performance.now();for(let i=0;i<4;i++)cuadro(g,w,h,o,.2+i*.05,D,a);g.getImageData(0,0,1,1);if((performance.now()-t)/4>24)[w,h]=med(720/o.w)}
  const c=lienzo(w,h),aux=lienzo(w,h),g=c.getContext('2d'),B=[];cuadro(g,w,h,o,0,D,aux);
  const s=c.captureStream(30),r=new MediaRecorder(s,{mimeType:mt,videoBitsPerSecond:w>800?12e6:7e6}),fin=new Promise((ok,mal)=>{r.onstop=ok;r.onerror=e=>mal(e.error||Error('vídeo'))});
  r.ondataavailable=e=>e.data.size&&B.push(e.data);r.start(500);const t0=performance.now();let salio=false;
  await new Promise(ok=>{const paso=()=>{const t=(performance.now()-t0)/1000;if(para()){salio=true;return ok()}if(t>=D)return ok();const ya=performance.now();cuadro(g,w,h,o,t/D,D,aux);avance(t/D);setTimeout(paso,Math.max(0,33-(performance.now()-ya)))};paso()});
  r.stop();await fin;s.getTracks().forEach(t=>t.stop());return salio?null:new Blob(B,{type:mt.split(';')[0]})
 }
 return {gif,video,tipo}
})();
