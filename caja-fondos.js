// Fondos de Mi caja: colores, las fotos de Combates y fotos propias. Cada caja guarda el suyo:
//  {c:'rojo'} o {c:'#a1b2c3'}: un color · {i:'cintia'}: una foto de Combates · {p:'id', r, k}: una foto propia, con su proporción y su color
//  En las fotos: x, y (qué parte se ve, de 0 a 1) y z (cuánto se acerca). En todos: l (más clara u oscura, de -80 a 80).
// Las fotos propias se quedan en este navegador (IndexedDB) y no se envían a ningún sitio.
const CajaFondos=(()=>{
 const COLORES=[
  ['original','Original',''],
  ['noche','Noche','#1a1238'],['carbon','Carbón','#23252e'],['marino','Azul marino','#122a52'],['bosque','Bosque','#14402f'],['vino','Vino','#4d1230'],
  ['violeta','Violeta','#5b35d5'],['rojo','Rojo','#c22f3c'],['azul','Azul','#2f6fd6'],['verde','Verde','#3c9a55'],['rosa','Rosa','#f0a3c4'],['arena','Arena','#e8d3a2'],
  ['aurora','Aurora','linear-gradient(150deg,#1b1450,#5a2bc4 50%,#22a99a)'],['atardecer','Atardecer','linear-gradient(160deg,#ff9a5a,#e0457b 55%,#5b2a9d)'],['mar','Mar','linear-gradient(165deg,#7fdcf0,#2f7fd6 55%,#1b2f7a)'],
  ['lima','Lima','linear-gradient(150deg,#d8f56a,#58b947 60%,#1f7a55)'],['cielo','Cielo','linear-gradient(170deg,#dff1ff,#a9c8ff 60%,#c9b6ff)'],['galaxia','Galaxia','radial-gradient(circle at 25% 20%,#7a4dff66,transparent 45%),radial-gradient(circle at 80% 75%,#ff4da655,transparent 45%),#0d0826']
 ];
 const fotos=()=>VistaArena.PORTADA.map(([n,k,w,h,x,y])=>({n,k,r:w/h,x,y,mini:`combates-retratos/mini/${n}.webp`,src:`combates-retratos/${n}.webp`}));
 const deLista=n=>fotos().find(f=>f.n===n);
 const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),num=(v,d)=>Number.isFinite(v)?v:d;

 // ---------- Fotos propias ----------
 const mias=new Map(); // id → {id, g: grande, m: miniatura, r, k}
 let base=null;
 const bd=()=>base??=new Promise((ok,mal)=>{
  const q=indexedDB.open('ec-caja',1);
  q.onupgradeneeded=()=>q.result.createObjectStore('fotos',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=()=>mal(q.error);q.onblocked=()=>mal(new Error('ocupada'))
 }).catch(e=>{base=null;throw e});
 const pide=async(modo,f)=>{const d=await bd();return new Promise((ok,mal)=>{const t=d.transaction('fotos',modo),q=f(t.objectStore('fotos'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>mal(t.error||q.error)})};
 async function mia(id){if(!mias.has(id)){const f=await pide('readonly',s=>s.get(id));if(f)mias.set(id,f)}return mias.get(id)}
 async function todasMias(){try{for(const f of await pide('readonly',s=>s.getAll()))mias.set(f.id,f)}catch{}return [...mias.values()]}
 // Guarda la foto si aún no lo está. Devuelve si está a salvo.
 async function asegura(f){
  if(!f?.p)return true;
  const x=mias.get(f.p);if(!x)return true;if(!x.nueva)return true;
  try{const {nueva,...y}=x;await pide('readwrite',s=>s.put(y));delete x.nueva;return true}catch{return false}
 }
 async function quita(id){await pide('readwrite',s=>s.delete(id));mias.delete(id)}
 const lienzo=(im,lado)=>{const k=Math.min(1,lado/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);return c};
 // Reduce la foto antes de guardarla: como mucho 1400 px y unos 300 KB.
 async function reduce(archivo){
  const u=URL.createObjectURL(archivo);
  try{
   const im=new Image;im.src=u;await im.decode();
   let g='';for(const [lado,q] of [[1400,.82],[1200,.75],[1000,.7],[800,.6]]){g=lienzo(im,lado).toDataURL('image/jpeg',q);if(g.length<4e5)break}
   const c=lienzo(im,24),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=[0,0,0];let n=0;
   // El color de relleno sale de los bordes.
   for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(!x||!y||x===c.width-1||y===c.height-1){const i=(y*c.width+x)*4;s[0]+=d[i];s[1]+=d[i+1];s[2]+=d[i+2];n++}
   const f={id:'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),g,m:lienzo(im,220).toDataURL('image/jpeg',.7),r:im.naturalWidth/im.naturalHeight,k:'#'+s.map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join(''),nueva:true};
   mias.set(f.id,f);return f
  }finally{URL.revokeObjectURL(u)}
 }

 // ---------- Pintar un fondo ----------
 const esHex=c=>/^#[0-9a-f]{6}$/i.test(c||'');
 const color=f=>f?.i?deLista(f.i)?.k||'':f?.p?esHex(f.k)?f.k:'#3c2fb0':esHex(f?.c)?f.c:COLORES.find(c=>c[0]===f?.c)?.[2]||'';
 const hay=f=>!!color(f);
 // Pone el fondo en una capa. «mini» usa la miniatura. Si la foto no carga, se queda su color.
 function pon(capa,f,mini=false){
  const id=f?.i?'i'+f.i:f?.p?'p'+f.p:'';
  capa.style.background=color(f);
  const l=lim(num(f?.l,0),-80,80),velo=l<0?`rgb(12 6 40/${-l}%)`:l>0?`rgb(255 255 255/${l}%)`:'transparent';
  let v=capa.querySelector('i');if(!v){v=document.createElement('i');capa.append(v)}v.style.background=velo;
  if(capa._id!==id){
   capa._id=id;capa.querySelector('img')?.remove();
   if(id){
    const im=new Image;im.alt='';im.draggable=false;im.decoding='async';if(mini)im.loading='lazy';
    im.onload=()=>im.classList.add('lista');im.onerror=()=>im.remove();
    capa.prepend(im);
    if(f.i){const d=deLista(f.i);if(d)im.src=mini?d.mini:d.src;else im.remove()}
    else mia(f.p).then(x=>{if(x)im.src=mini?x.m:x.g;else im.remove()}).catch(()=>im.remove())
   }
  }
  const im=capa.querySelector('img');
  if(im){const d=f.i?deLista(f.i):f;for(const [k,v,a,b,o] of [['r',d.r,.05,20,1],['x',f.x??d.x,0,1,.5],['y',f.y??d.y,0,1,.5],['z',f.z,.4,4,1]])im.style.setProperty('--'+k,lim(num(v,o),a,b))}
 }
 return {COLORES,fotos,deLista,mia,todasMias,asegura,quita,reduce,color,hay,esHex,pon,lim}
})();
