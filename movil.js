// Analiza una grabación de pantalla (móvil, Switch u OBS) sin enviarla a ningún sitio: coge una foto por segundo,
// lee los textos con Tesseract en el propio navegador y se los da al mismo panel que usa OBS, que es quien entiende la partida.
// Las medidas son de la pantalla de la Switch a 1920 × 1080. El móvil es más ancho: lo de la izquierda se mide desde la izquierda y lo de la derecha, desde la derecha.
// Los iPhone graban en HEVC y hay navegadores (Edge sin su extensión, Firefox…) que no lo abren o lo abren sin imagen.
// Entonces lo abre ffmpeg dentro de la página, en varios procesos a la vez: cada uno saca una foto por segundo de un trozo. El vídeo tampoco sale de aquí
async function fotosDeVideo(f){
 const CH=6,N=Math.max(1,Math.min(4,Math.floor((navigator.hardwareConcurrency||2)/2))),codigo=`let c,log=[];onmessage=async({data:d})=>{try{
  if(d.f){const b='https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core';importScripts(b+'.js');c=await createFFmpegCore({mainScriptUrlOrBlob:b+'.js#'+btoa(JSON.stringify({wasmURL:b+'.wasm',workerURL:''}))});c.setLogger(x=>log.push(x.message));c.FS.mkdir('/v');c.FS.mount(c.FS.filesystems.WORKERFS,{files:[new File([d.f],'v.mp4')]},'/v');c.exec('-i','/v/v.mp4');c.reset();const m=/Duration: (\\d+):(\\d+):([\\d.]+)/.exec(log.join(' '));return postMessage({dur:m?m[1]*3600+m[2]*60+ +m[3]:0})}
  log=[];c.setTimeout(-1);c.exec('-ss',String(d.s),'-t',String(d.n),'-i','/v/v.mp4','-an','-sn','-dn','-vf','fps=1','-f','image2','-c:v','rawvideo','-pix_fmt','rgba','/f%d.raw');c.reset();
  const m=/Video: rawvideo.*?, (\\d+)x(\\d+)/.exec(log.join(' ')),l=[];for(let k=1;m&&k<=d.n+1;k++){const p='/f'+k+'.raw';let q;try{q=c.FS.readFile(p)}catch{break}c.FS.unlink(p);const o=new OffscreenCanvas(+m[1],+m[2]);o.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(q.buffer,q.byteOffset,q.length),+m[1],+m[2]),0,0);l.push(await o.convertToBlob({type:'image/jpeg',quality:.95}))}postMessage({l})
 }catch(e){postMessage({error:String(e)})}}`,url=URL.createObjectURL(new Blob([codigo],{type:'text/javascript'})),ws=[],libres=[],cola=[],trozos=new Map();let dur=0,ultima=null;
 const pide=(w,x)=>new Promise((ok,mal)=>{w.onerror=()=>mal(Error('red'));w.onmessage=({data:d})=>d.error?mal(Error('video')):ok(d);w.postMessage(x)});
 const abre=async()=>{const w=new Worker(url);ws.push(w);const d=await pide(w,{f});dur||=d.dur;libres.push(w);tira()};
 const tira=()=>{while(libres.length&&cola.length){const w=libres.pop(),t=cola.shift();pide(w,{s:t.i*CH,n:CH}).then(d=>{libres.push(w);t.ok(d.l);tira()},t.mal)}};
 const trozo=i=>{if(!trozos.has(i)){const p=new Promise((ok,mal)=>cola.push({i,ok,mal}));p.catch(()=>{});trozos.set(i,p);tira()}return trozos.get(i)};
 const cierra=()=>{ws.forEach(w=>w.terminate());ultima?.close();URL.revokeObjectURL(url)};
 try{await abre();if(!dur)throw Error('video')}catch(e){cierra();throw e}
 for(let k=1;k<N;k++)abre().catch(()=>{});   // si alguno no arranca, siguen los demás
 return {dur,cierra,en:async t=>{const i=Math.floor(t/CH),l=await trozo(i);for(let k=1;k<=N&&(i+k)*CH<dur;k++)trozo(i+k);const b=l[Math.min(l.length-1,Math.floor(t-i*CH))];if(b){const n=await createImageBitmap(b);ultima?.close();ultima=n}if(!ultima)throw Error('video');return ultima}}
}
async function leeGrabacion({f,z,mete,abre,esc,teams,M,...o}){
 const ALTO=1080,ESC=1.4,MIN=300,fin=(h,p)=>{z.innerHTML=`<div class="box pt-lee"><h3>${h}</h3><p>${p}</p><button class="go" id="lg-v" style="width:auto;justify-self:start;padding-inline:22px">Volver</button></div>`;z.querySelector('#lg-v').onclick=()=>abre('')};
 z.innerHTML=`<div class="box pt-lee" role="status"><h3>Leyendo tu grabación</h3><p id="lg-t">Preparando el lector…</p><progress id="lg-p" max="100" value="0"></progress><canvas id="lg-c" width="560" height="258"></canvas><small>No cierres esta pantalla ni apagues el móvil. El vídeo no sale de aquí.</small><button id="lg-x" style="justify-self:start">Parar</button></div>`;
 const $=s=>z.querySelector(s),di=t=>{const e=$('#lg-t');if(e)e.textContent=t};let para=false;$('#lg-x').onclick=()=>{para=true;di('Parando…')};
 const v=document.createElement('video'),url=URL.createObjectURL(f);Object.assign(v,{muted:true,playsInline:true,preload:'auto',src:url});v.setAttribute('playsinline','');let lee=null,candado=null,panel=null,F=null,img=v;const partidas=[];
 const suelta=()=>{lee?.terminate();F?.cierra();candado?.release?.().catch(()=>{});v.removeAttribute('src');v.load();URL.revokeObjectURL(url)};
 try{
  await new Promise(ok=>{v.onloadeddata=ok;v.onerror=ok;setTimeout(ok,30000);v.load();v.play().then(()=>v.pause()).catch(()=>{})});
  if(!v.videoWidth||v.error){di('Preparando el vídeo del iPhone. Tarda un poco más…');F=await fotosDeVideo(f);img=await F.en(.5)}
  const VW=F?img.width:v.videoWidth,VH=F?img.height:v.videoHeight;
  try{candado=await navigator.wakeLock?.request('screen')}catch{}
  const dur=F?F.dur:v.duration,C=document.createElement('canvas'),G=C.getContext('2d',{willReadFrequently:true});const S=document.createElement('canvas'),T=S.getContext('2d',{willReadFrequently:true});S.width=1920;S.height=ALTO;
  const pon=async t=>{if(F)img=await F.en(t);else if(Math.abs(v.currentTime-t)>.01)await new Promise((ok,mal)=>{const r=setTimeout(()=>mal(Error('video')),20000);v.onseeked=()=>{clearTimeout(r);ok()};v.currentTime=t});dibuja()};
  // ---------- Dónde está el juego dentro del vídeo: g son los grados que hay que girarlo para verlo derecho; x, y, w y h, el trozo que ocupa.
  // Un móvil que empieza a grabar de pie deja el vídeo en vertical, con el juego tumbado o encogido entre dos franjas
  let R,ancho;const coloca=r=>{R=r;const [a,b]=r.g%180?[r.h,r.w]:[r.w,r.h];ancho=Math.round(a/b*ALTO);if(C.width!==ancho||C.height!==ALTO){C.width=ancho;C.height=ALTO}};
  const dibuja=()=>{const [a,b]=R.g%180?[ALTO,ancho]:[ancho,ALTO];G.save();G.imageSmoothingQuality='high';G.translate(ancho/2,ALTO/2);G.rotate(R.g*Math.PI/180);G.drawImage(img,R.x,R.y,R.w,R.h,-a/2,-b/2,a,b);G.restore()};
  const U=document.createElement('canvas'),UG=U.getContext('2d',{willReadFrequently:true});
  // El tramo seguido más largo que no es negro: deja fuera las franjas y también la hora o la batería si salen sueltas
  const tramo=(a,b)=>{U.width=a;U.height=b;UG.drawImage(img,0,0,a,b);const d=UG.getImageData(0,0,a,b).data,n=Math.max(a,b),l=new Uint8Array(n);for(let p=0;p<a*b;p++){const k=a<b?Math.floor(p/a):p%a;l[k]=Math.max(l[k],d[p*4],d[p*4+1],d[p*4+2])}
   let m=[0,-1],ini=-1,u=-1;for(let i=0;i<n;i++)if(l[i]>20){if(ini<0||i-u>n*.01)ini=i;u=i;if(u-ini>m[1]-m[0])m=[ini,u]}return [m[0],m[1]-m[0]+1]};
  const franja=q=>VW/VH>q?{x:(VW-VH*q)/2,y:0,w:VH*q,h:VH}:{x:0,y:(VH-VW/q)/2,w:VW,h:VW/q},cabe=r=>{const q=r.g%180?r.h/r.w:r.w/r.h;return q>1.75&&q<2.5};
  const sitios=()=>{const [y,h]=tramo(48,VH),[x,w]=tramo(VW,48),todo={x:0,y:0,w:VW,h:VH},l=[todo,franja(Math.max(VW/VH,VH/VW)),franja(16/9),...(w>0&&h>0&&(w<VW-2||h<VH-2)?[{x,y,w,h}]:[])];return l.flatMap(r=>(r.w<r.h?[90,270]:[0,180]).map(g=>({...r,g}))).filter((r,i,a)=>cabe(r)&&a.findIndex(o=>o.g===r.g&&['x','y','w','h'].every(k=>Math.abs(o[k]-r[k])<1))===i)};
  coloca({g:0,x:0,y:0,w:VW,h:VH});
  if(!window.Tesseract)await new Promise((ok,mal)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=ok;s.onerror=()=>mal(Error('red'));document.head.append(s)});
  window.Tesseract??=window.exports?.Tesseract;   // la calculadora deja un «exports» en la página y la librería se guarda ahí
  panel=panelAuto({...o,esc,teams,M,root:z,video:{partida:p=>partidas.push(p)}});panel.equipos(teams.filter(t=>t.mons.length&&(t.reg||'M-D')===M.reg));
  const [w,listo]=await Promise.all([Tesseract.createWorker('spa',1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js'}).catch(()=>{throw Error('red')}),panel.listo()]);lee=w;await lee.setParameters({tessedit_pageseg_mode:'6'});if(!listo)throw Error('red');

  // ---------- Márgenes: en el móvil el juego se aparta de los bordes. Se busca dónde caen las placas de vida, y eso dice también qué sitio es el bueno
  // Según el iPhone, las de arriba y las de abajo están además más altas que en la Switch: alto es lo que hay que moverse
  let izq=0,der=0,altoA=0,altoB=0,A=null,B=null;
  const busca=lado=>{
   const largo=ancho>1960,tope=largo?Math.min(320,ancho-1500):0,y0=lado?0:920,al=lado?150:160,d=G.getImageData(0,y0,ancho,al).data,J=[[],[]];
   for(let dy=largo?-45:0;dy<=(largo?15:0);dy++)for(let q=0;q<=tope;q++){
    const x0=lado?ancho-q-1920:q,g={getImageData:(x,y,a)=>{const i=((y+dy-y0)*ancho+x+x0)*4;return {data:d.subarray(i,i+a*4)}}};
    for(const k of [0,1]){
     // La barra empieza en verde, naranja o rojo: el azul de la pista se parece al de la placa
     if(largo){const [r,v,a]=g.getImageData([[186,582],[1230,1626]][lado][k],lado?121:1003,1).data;if(a>=110||Math.max(r,v)<=170||Math.max(r,v)-a<=90)continue}
     if(panel.barra(g,lado,k)!==null)J[k].push([q,dy])}}
   const b=new Set(J[1].map(String)),dos=J[0].filter(p=>b.has(String(p))),l=dos.length?dos:[...J[0],...J[1]];if(!l.length)return null;
   const ex=i=>{const z=l.map(p=>p[i]);return [Math.min(...z),Math.max(...z)]},[a,z]=ex(0),[u,w]=ex(1);if(z-a>=60||w-u>=25)return null;
   return {q:largo?Math.max(0,Math.round((a+z)/2)+(lado?6:-8)):0,dy:largo?Math.round((u+w)/2)+1:0,dos:dos.length>0}};
  // Las dos placas de un lado a la vez no engañan; una suelta, a veces. Se da por bueno cuando los dos lados concuerdan. Si no llega a pasar, vale lo más repetido
  const votos=new Map(),cerca=(l,o)=>l.filter(z=>Math.abs(z.q-o.q)<=12&&Math.abs(z.dy-o.dy)<=6),media=(l,k)=>Math.round(l.reduce((a,b)=>a+b[k],0)/l.length),peso=l=>l.reduce((a,o)=>a+(o.dos?3:1),0),gana=l=>l.map(q=>cerca(l,q)).sort((a,b)=>peso(b)-peso(a))[0]||[];let sitio=null;
  for(let t=Math.min(2,dur/2),quedan=1/0;t<dur&&!sitio&&quedan-->0&&!para;t+=4){
   if(!F)di('Buscando el combate en el vídeo…');await pon(t);
   for(const r of sitios()){coloca(r);dibuja();const a=busca(0),b=busca(1);if(!a&&!b)continue;
    if(a?.dos||b?.dos||ancho<=1960)quedan=Math.min(quedan,40);const k=[r.g,...['x','y','w','h'].map(k=>Math.round(r[k]/8))].join(),o=votos.get(k)||{r,l:[[],[]]};votos.set(k,o);if(a)o.l[0].push(a);if(b)o.l[1].push(b);
    const par=o.l[0].flatMap(a=>o.l[1].filter(b=>Math.abs(a.q-b.q)<=25&&(ancho<=1960||a.dos&&b.dos)).map(b=>[cerca(o.l[0],a),cerca(o.l[1],b)])).sort((a,b)=>peso(b[0])+peso(b[1])-peso(a[0])-peso(a[1]))[0];
    if(par){sitio={r:o.r,l:par};break}}}
  if(!sitio&&votos.size)sitio=[...votos.values()].map(o=>({r:o.r,l:o.l.map(gana)})).sort((a,b)=>peso(b.l[0])+peso(b.l[1])-peso(a.l[0])-peso(a.l[1]))[0];
  if(sitio){coloca(sitio.r);[A,B]=sitio.l.map(l=>l.length?{q:media(l,'q'),dy:media(l,'dy')}:null)}
  if(para){panel.fin();suelta();if(z.isConnected)abre('');return}
  if(!sitio)throw Error(VW>VH&&VW/VH<1.7?'forma':Math.min(VW,VH)<MIN?'pequeno':'combate');
  if((R.g%180?R.w:R.h)<MIN)throw Error('pequeno');
  const CL=(R.g%180?R.w:R.h)<700?25:0;   // encogido, las letras finas pierden blanco: se pide menos
  const MOVIL=ancho>1960;const firme=n=>Math.abs(n)<5?0:n;if(MOVIL){izq=(A||B).q;der=(B||A).q;altoA=firme(B?.dy??0);altoB=firme(A?.dy??0)}o.espia?.('margen',izq+','+altoB,der+','+altoA,R);
  const X=(x,lado)=>lado==='d'?ancho-der-1920+x:x+izq;
  // La selección no sigue esos márgenes: en unos móviles va centrada y más alta. Se busca por las seis tarjetas granates del rival
  let sel=null;const tarjetas=()=>{
   const bx=1620,an=ancho-bx,d=G.getImageData(bx,0,an,ALTO).data,gr=(x,y)=>{if(x>=ancho)return false;const i=(y*an+x-bx)*4,r=d[i],g=d[i+1],b=d[i+2];return r>60&&g<60&&b<120&&r>g*2&&r>b};let top=44,l=[];
   for(const c of new Set([Math.round((ancho-1920)/2),ancho-1920-der]))for(let D=Math.max(0,c-14);D<=Math.min(ancho-1920,c+14);D++)for(let dy=-45;dy<=15;dy++){
    let s=48;for(let k=0;k<6&&s>=top;k++){const y=212+126*k+dy,x=1640+D;s-=!gr(1849+D,y-48)+!gr(1849+D,y+48)+gr(1860+D,y-48)+gr(1860+D,y+48)+!gr(x,y-52)+!gr(x,y+52)+gr(x,y-62)+gr(x,y+62)}
    if(s>top){top=s;l=[]}if(s===top)l.push([D,dy])}
   if(!l.length)return null;const y=l.map(p=>p[1]);return {m:ancho-1920-Math.max(...l.map(p=>p[0])),dy:firme(Math.round((Math.min(...y)+Math.max(...y)+1)/2))}};
  // Cuánto sube cada zona. Los botones y los movimientos también van más altos en esos móviles
  const K=Math.max(0,Math.min(1.2,altoB/-30)),sube=id=>/^([so]\d|listo)$/.test(id)?sel?.dy||0:/^[np]0|boton/.test(id)?altoB:/^[np]1|rot/.test(id)?altoA:id==='msg'?0:-Math.round(K*(/^car/.test(id)?20:id==='info'?47:38));

  // ---------- Zonas con texto: [lado, x, y, ancho, alto, x e y que espera el panel (sin ellas, las de verdad)]
  const Z={listo:['i',290,920,300,56,361,935],boton:['d',1500,998,260,50,1588,1017],seguir:['d',1240,940,480,56,1400,960],
   msg:['m',250,742,1170,166],rot:['i',290,44,620,54,324,68],carI:['i',100,385,330,105],carD:['d',1400,380,500,110],n00:['i',150,934,250,46,160,942],n01:['i',546,934,250,46,556,942],n10:['d',1195,50,220,46,1205,60],n11:['d',1593,50,220,46,1603,60],
   p00:['i',225,1002,185,46,260,1013],p01:['i',622,1002,185,46,656,1013],p10:['d',1300,120,150,46,1337,130],p11:['d',1700,120,150,46,1733,130],...(MOVIL?{info:['d',1540,330,340,50,1605,383]}:{})};
  (MOVIL?[510,640,770,901]:[572,708,837,966]).forEach((y,k)=>Z['m'+k]=['d',1400,y-10,390,52,1450,[572,708,837,966][k]]);
  for(let k=0;k<6;k++){const y=212+126*k;Z['s'+k]=['i',125,y-50,255,42,146,y-38];Z['o'+k]=['i',180,y+2,230,40,191,y+12]}
  const SEL=Object.keys(Z).filter(k=>/^[so]\d$/.test(k)),FUERA=['listo','boton','seguir'],LUCHA=Object.keys(Z).filter(k=>!SEL.includes(k));
  // Estos rótulos dicen cuándo empieza la selección y cada turno: valen aunque se lean con alguna letra mal
  const CLAVE={listo:'¡Todo listo!',carI:'Historial',carD:'Info Pokémon',info:'Info Pokémon'},aclara=(id,t)=>{const c=CLAVE[id];if(!c)return t;const b=panel.norma(c),p=t.split(' ');for(let i=0;i<p.length;i++)for(let j=i+1;j<=Math.min(p.length,i+3);j++){const a=panel.norma(p.slice(i,j).join(''));if(a.length>5&&panel.parecido(a,b)>=.65)return c}return t};
  const memo={},tmp=document.createElement('canvas'),H=tmp.getContext('2d'),hoja=document.createElement('canvas'),J=hoja.getContext('2d');
  // Deja solo las letras blancas, en negro sobre blanco. Si la zona no ha cambiado desde la última vez, vale lo ya leído
  async function textos(ids){
   const nuevas=[];for(const id of ids){const [l,x,yz,a,b]=Z[id],y=yz+sube(id),x0=Math.max(0,l==='m'?x+izq-(MOVIL?100:0):sel&&/^([so]\d|listo)$/.test(id)?x+sel.m:X(x,l)),an=Math.min(ancho-x0,l==='m'&&MOVIL?ancho-2*izq-260:a),d=G.getImageData(x0,y,an,b),p=d.data,cw=Math.ceil(an/12),fi=new Uint16Array(cw*Math.ceil(b/12));let n=0;
    for(let i=0,q=0;i<p.length;i+=4,q++){const m=Math.min(p[i],p[i+1],p[i+2]);if(m>185-CL){n++;fi[Math.floor(q%an/12)+cw*Math.floor(Math.floor(q/an)/12)]++}const g=255-Math.max(0,Math.min(255,(m-165+CL)*3.4));p[i]=p[i+1]=p[i+2]=g;p[i+3]=255}
    const c=memo[id];if(n<45||n>an*b*.45){memo[id]={n:0,fi,l:[]};continue}
    if(c?.n){let dif=0;for(let i=0;i<fi.length;i++)dif+=Math.abs(fi[i]-c.fi[i]);if(dif<Math.max(c.n,n)*.14)continue}
    nuevas.push({id,d,n,fi,x0,y,an,b})}
   if(nuevas.length){
    hoja.width=Math.ceil(Math.max(...nuevas.map(q=>q.an))*ESC)+40;hoja.height=nuevas.reduce((a,q)=>a+Math.ceil(q.b*ESC)+18,18);J.fillStyle='#fff';J.fillRect(0,0,hoja.width,hoja.height);let y=18;
    for(const q of nuevas){tmp.width=q.an;tmp.height=q.b;H.putImageData(q.d,0,0);J.drawImage(tmp,20,y,q.an*ESC,q.b*ESC);q.hy=y;y+=Math.ceil(q.b*ESC)+18;memo[q.id]={n:q.n,fi:q.fi,l:[]}}
    const {data}=await lee.recognize(hoja);
    for(const r of data.lines){const c=(r.bbox.y0+r.bbox.y1)/2,q=nuevas.find(q=>c>=q.hy-9&&c<q.hy+q.b*ESC+9),t=r.text.replace(/\s+/g,' ').trim();if(!q||r.confidence<25||t.length<2)continue;memo[q.id].l.push({t,x:Math.round(q.x0+(r.bbox.x0-20)/ESC),y:Math.round(q.y+(r.bbox.y0-q.hy)/ESC),w:Math.round((r.bbox.x1-r.bbox.x0)/ESC),h:Math.round((r.bbox.y1-r.bbox.y0)/ESC)})}
    for(const q of nuevas){const m=memo[q.id],[l,,,,,cx,cy]=Z[q.id];if(cx&&m.l.length)m.l=[{...m.l[0],t:aclara(q.id,m.l.map(x=>x.t).join(' ')),x:cx,y:cy}];else if(l==='m'){
     // Solo frases: fuera los brillos del fondo que parecen letras, lo de antes del «¡» y lo de después del punto final
     m.l=m.l.map(x=>({...x,t:x.t.replace(/^.*(?=¡)/,'').replace(/([!.])[^!.]*$/,'$1')})).filter(x=>/\p{L}{4}/u.test(x.t)&&(x.t.match(/[\p{L}\d ]/gu)||[]).length>x.t.length*.75);if(!m.l.length)continue;const d=305-Math.min(...m.l.map(x=>x.x));m.l=m.l.map(x=>({...x,x:x.x+d,y:Math.max(745,x.y)}))}else if(!cx)m.l=m.l.map(x=>({...x,t:aclara(q.id,x.t),x:x.x-(l==='d'?ancho-der-1920:izq),y:x.y-sube(q.id)}))}
   }
   return ids.flatMap(id=>memo[id].l)
  }

  // ---------- Dos fotos por segundo mientras pasan cosas, para no perder mensajes cortos. En los menús y fuera del combate, una
  const base=(f.lastModified||Date.now())-dur*1000,cv=$('#lg-c'),cx=cv.getContext('2d'),t0=performance.now();cv.height=Math.round(560*ALTO/ancho);let visto=-99,paso=1;
  for(let t=Math.min(.5,dur/2),n=0;t<dur&&!para;t+=paso,n++){
   await pon(t);T.drawImage(C,izq,0,960,ALTO,0,0,960,ALTO);T.drawImage(C,ancho-der-960,0,960,ALTO,960,0,960,ALTO);
   if(altoB)T.drawImage(C,izq,880+altoB,960,200,0,880,960,200);if(altoA)T.drawImage(C,ancho-der-960,0,960,200+altoA,960,-altoA,960,200+altoA);
   if([0,1].some(n=>[0,1].some(k=>panel.barra(T,n,k)!==null)))visto=t;
   sel=MOVIL&&visto!==t?tarjetas():null;if(sel){T.drawImage(C,sel.m,0,960,ALTO,0,-sel.dy,960,ALTO);T.drawImage(C,ancho-sel.m-960,0,960,ALTO,960,-sel.dy,960,ALTO)}
   const lucha=t-visto<150;let L=await textos(sel?['seguir']:lucha?LUCHA:FUERA);if(sel)L.push({t:'¡Todo listo!',x:361,y:935,w:120,h:30});if(L.some(l=>/todo listo/i.test(l.t)))L=L.concat(await textos(SEL));
   paso=lucha&&!sel&&!L.some(l=>/historial|info pok/i.test(l.t))?.5:1;const ya=partidas.length;panel.cuadro(S,T,L,Math.round(base+t*1000));if(partidas.length>ya)visto=-999;   // ha acabado: hasta el próximo combate no hace falta leer tanto
   o.espia?.(t,L,panel.estado());
   if(n%3===0&&z.isConnected){const q=t/dur,s=(performance.now()-t0)/1000/q*(1-q);cx.drawImage(C,0,0,cv.width,cv.height);$('#lg-p').value=q*100;if(n>8)di(`${Math.round(q*100)} % · ${s>90?`quedan unos ${Math.round(s/60)} minutos`:`quedan unos ${Math.max(5,Math.round(s/5)*5)} segundos`}${partidas.length?` · ${partidas.length===1?'1 partida encontrada':`${partidas.length} partidas encontradas`}`:''}`)}
   if(!z.isConnected||!$('#lg-p'))para=true
  }
  panel.fin();suelta();if(!$('#lg-p'))return;
  // El mismo vídeo da siempre el mismo nombre: subirlo dos veces no duplica la partida
  partidas.forEach((p,i)=>{p.vi=1;p.id='v'+(f.size%2176782336).toString(36).padStart(6,'0')+Math.round(dur*10).toString(36)+i});const r=await mete(partidas);if(r.mal){fin('No se ha podido guardar','Haz sitio en Almacenamiento, dentro de Partidas, y vuelve a leer el vídeo.');return}
  if(partidas.length===1)abre(partidas[0].id);else if(partidas.length)abre('');else fin('No he encontrado ninguna partida','Comprueba que en el vídeo se ve el combate entero y que el juego está en español.')
 }catch(e){console.error(e);panel?.fin();suelta();const q={video:['No puedo abrir ese vídeo','Prueba a grabarlo otra vez con la grabadora del propio móvil.'],forma:['Esa pantalla todavía no se puede leer','Funciona con las grabaciones de un móvil o de la Switch. Las de tablet, todavía no.'],pequeno:['El vídeo se ve demasiado pequeño','No se pueden leer los textos. Sube el vídeo original, sin pasarlo por WhatsApp ni recortarlo.'],combate:['No encuentro el combate en el vídeo','Tienen que verse las barras de vida de los dos equipos. Comprueba que es la grabación del combate y que no está recortada.'],red:['No se ha podido cargar el lector','Hace falta internet la primera vez. Prueba otra vez.']}[e.message]||['Algo ha fallado al leer el vídeo','Prueba otra vez. Si vuelve a pasar, avísame desde «Enviar un fallo».'];if(z.isConnected)fin(...q)}
}
