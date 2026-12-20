// Analiza una grabación de pantalla (móvil, Switch u OBS) sin enviarla a ningún sitio: coge una foto por segundo,
// lee los textos con Tesseract en el propio navegador y se los da al mismo panel que usa OBS, que es quien entiende la partida.
// Las medidas son de la pantalla de la Switch a 1920 × 1080. El móvil es más ancho: lo de la izquierda se mide desde la izquierda y lo de la derecha, desde la derecha.
async function leeGrabacion({f,z,mete,abre,esc,teams,M,...o}){
 const ALTO=1080,ESC=1.4,MIN=300,fin=(h,p)=>{z.innerHTML=`<div class="box pt-lee"><h3>${h}</h3><p>${p}</p><button class="go" id="lg-v" style="width:auto;justify-self:start;padding-inline:22px">Volver</button></div>`;z.querySelector('#lg-v').onclick=()=>abre('')};
 z.innerHTML=`<div class="box pt-lee" role="status"><h3>Leyendo tu grabación</h3><p id="lg-t">Preparando el lector…</p><progress id="lg-p" max="100" value="0"></progress><canvas id="lg-c" width="560" height="258"></canvas><small>No cierres esta pantalla ni apagues el móvil. El vídeo no sale de aquí.</small><button id="lg-x" style="justify-self:start">Parar</button></div>`;
 const $=s=>z.querySelector(s),di=t=>{const e=$('#lg-t');if(e)e.textContent=t};let para=false;$('#lg-x').onclick=()=>{para=true;di('Parando…')};
 const v=document.createElement('video'),url=URL.createObjectURL(f);Object.assign(v,{muted:true,playsInline:true,preload:'auto',src:url});v.setAttribute('playsinline','');let lee=null,candado=null,panel=null;const partidas=[];
 const suelta=()=>{lee?.terminate();candado?.release?.().catch(()=>{});v.removeAttribute('src');v.load();URL.revokeObjectURL(url)};
 try{
  await new Promise((ok,mal)=>{v.onloadeddata=ok;v.onerror=()=>mal(Error('video'));setTimeout(()=>mal(Error('video')),30000);v.load();v.play().then(()=>v.pause()).catch(()=>{})});
  const VW=v.videoWidth,VH=v.videoHeight;
  try{candado=await navigator.wakeLock?.request('screen')}catch{}
  const dur=v.duration,C=document.createElement('canvas'),G=C.getContext('2d',{willReadFrequently:true});const S=document.createElement('canvas'),T=S.getContext('2d',{willReadFrequently:true});S.width=1920;S.height=ALTO;
  const pon=async t=>{if(Math.abs(v.currentTime-t)>.01)await new Promise((ok,mal)=>{const r=setTimeout(()=>mal(Error('video')),20000);v.onseeked=()=>{clearTimeout(r);ok()};v.currentTime=t});dibuja()};
  // ---------- Dónde está el juego dentro del vídeo: g son los grados que hay que girarlo para verlo derecho; x, y, w y h, el trozo que ocupa.
  // Un móvil que empieza a grabar de pie deja el vídeo en vertical, con el juego tumbado o encogido entre dos franjas
  let R,ancho;const coloca=r=>{R=r;const [a,b]=r.g%180?[r.h,r.w]:[r.w,r.h];ancho=Math.round(a/b*ALTO);if(C.width!==ancho||C.height!==ALTO){C.width=ancho;C.height=ALTO}};
  const dibuja=()=>{const [a,b]=R.g%180?[ALTO,ancho]:[ancho,ALTO];G.save();G.imageSmoothingQuality='high';G.translate(ancho/2,ALTO/2);G.rotate(R.g*Math.PI/180);G.drawImage(v,R.x,R.y,R.w,R.h,-a/2,-b/2,a,b);G.restore()};
  const U=document.createElement('canvas'),UG=U.getContext('2d',{willReadFrequently:true});
  // El tramo seguido más largo que no es negro: deja fuera las franjas y también la hora o la batería si salen sueltas
  const tramo=(a,b)=>{U.width=a;U.height=b;UG.drawImage(v,0,0,a,b);const d=UG.getImageData(0,0,a,b).data,n=Math.max(a,b),l=new Uint8Array(n);for(let p=0;p<a*b;p++){const k=a<b?Math.floor(p/a):p%a;l[k]=Math.max(l[k],d[p*4],d[p*4+1],d[p*4+2])}
   let m=[0,-1],ini=-1,u=-1;for(let i=0;i<n;i++)if(l[i]>20){if(ini<0||i-u>n*.01)ini=i;u=i;if(u-ini>m[1]-m[0])m=[ini,u]}return [m[0],m[1]-m[0]+1]};
  const franja=q=>VW/VH>q?{x:(VW-VH*q)/2,y:0,w:VH*q,h:VH}:{x:0,y:(VH-VW/q)/2,w:VW,h:VW/q},cabe=r=>{const q=r.g%180?r.h/r.w:r.w/r.h;return q>1.75&&q<2.5};
  const sitios=()=>{const [y,h]=tramo(48,VH),[x,w]=tramo(VW,48),todo={x:0,y:0,w:VW,h:VH},l=[todo,franja(Math.max(VW/VH,VH/VW)),franja(16/9),...(w>0&&h>0&&(w<VW-2||h<VH-2)?[{x,y,w,h}]:[])];return l.flatMap(r=>(r.w<r.h?[90,270]:[0,180]).map(g=>({...r,g}))).filter((r,i,a)=>cabe(r)&&a.findIndex(o=>o.g===r.g&&['x','y','w','h'].every(k=>Math.abs(o[k]-r[k])<1))===i)};
  coloca({g:0,x:0,y:0,w:VW,h:VH});
  if(!window.Tesseract)await new Promise((ok,mal)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=ok;s.onerror=()=>mal(Error('red'));document.head.append(s)});
  window.Tesseract??=window.exports?.Tesseract;   // la calculadora deja un «exports» en la página y la librería se guarda ahí
  panel=panelAuto({...o,esc,teams,M,root:z,video:{partida:p=>partidas.push(p)}});panel.equipos(teams.filter(t=>t.mons.length&&(t.reg||'M-D')===M.reg));
  const [w,listo]=await Promise.all([Tesseract.createWorker('spa',1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js'}).catch(()=>{throw Error('red')}),panel.listo()]);lee=w;await lee.setParameters({tessedit_pageseg_mode:'6'});if(!listo)throw Error('red');

  // ---------- Márgenes: en el móvil el juego se aparta de los bordes. Se busca dónde caen las placas de vida, y eso dice también qué sitio es el bueno
  let izq=0,der=0,A=null,B=null;const corre=n=>({getImageData:(x,y,a,b)=>G.getImageData(x+n,y,a,b)});
  const busca=lado=>{const l=[],tope=ancho>1960?Math.min(320,ancho-1500):0;for(let q=0;q<=tope;q++){const d=lado?ancho-q-1920:q;if([0,1].some(k=>panel.barra(corre(d),lado,k)!==null))l.push(q)}return l.length&&l.at(-1)-l[0]<50?Math.round((l[0]+l.at(-1))/2):null};
  // Una sola foto puede engañar: se da por bueno cuando el margen de un lado y el del otro concuerdan. Si no llega a pasar, vale lo más repetido
  const votos=new Map(),cerca=(l,q)=>l.filter(z=>Math.abs(z-q)<=12),media=l=>Math.round(l.reduce((a,b)=>a+b,0)/l.length),gana=l=>l.map(q=>cerca(l,q)).sort((a,b)=>b.length-a.length)[0]||[];let sitio=null;
  for(let t=Math.min(2,dur/2),quedan=1/0;t<dur&&!sitio&&quedan-->0&&!para;t+=4){
   await pon(t);di('Buscando el combate en el vídeo…');
   for(const r of sitios()){coloca(r);dibuja();const a=busca(0),b=busca(1);if(a===null&&b===null)continue;
    quedan=Math.min(quedan,40);const k=[r.g,...['x','y','w','h'].map(k=>Math.round(r[k]/8))].join(),o=votos.get(k)||{r,l:[[],[]]};votos.set(k,o);if(a!==null)o.l[0].push(a);if(b!==null)o.l[1].push(b);
    const par=o.l[0].flatMap(a=>o.l[1].filter(b=>Math.abs(a-b)<=25).map(b=>[cerca(o.l[0],a),cerca(o.l[1],b)])).sort((a,b)=>b[0].length+b[1].length-a[0].length-a[1].length)[0];
    if(par){sitio={r:o.r,l:par};break}}}
  if(!sitio&&votos.size)sitio=[...votos.values()].map(o=>({r:o.r,l:o.l.map(gana)})).sort((a,b)=>b.l[0].length+b.l[1].length-a.l[0].length-a.l[1].length)[0];
  if(sitio){coloca(sitio.r);[A,B]=sitio.l.map(l=>l.length?media(l):null)}
  if(para){panel.fin();suelta();if(z.isConnected)abre('');return}
  if(!sitio)throw Error(VW>VH&&VW/VH<1.7?'forma':Math.min(VW,VH)<MIN?'pequeno':'combate');
  if((R.g%180?R.w:R.h)<MIN)throw Error('pequeno');
  const CL=(R.g%180?R.w:R.h)<700?25:0;   // encogido, las letras finas pierden blanco: se pide menos
  const MOVIL=ancho>1960;if(MOVIL){izq=A??B;der=B??A}o.espia?.('margen',izq,der,R);
  const X=(x,lado)=>lado==='d'?ancho-der-1920+x:x+izq;

  // ---------- Zonas con texto: [lado, x, y, ancho, alto, x e y que espera el panel (sin ellas, las de verdad)]
  const Z={listo:['i',290,920,300,56,361,935],boton:['d',1500,998,260,50,1588,1017],seguir:['d',1240,940,480,56,1400,960],
   msg:['m',250,742,1170,166],rot:['i',290,44,620,54,324,68],carI:['i',100,385,330,105],carD:['d',1400,380,500,110],n00:['i',150,934,250,46,160,942],n01:['i',546,934,250,46,556,942],n10:['d',1195,50,220,46,1205,60],n11:['d',1593,50,220,46,1603,60],
   p00:['i',225,1002,185,46,260,1013],p01:['i',622,1002,185,46,656,1013],p10:['d',1300,120,150,46,1337,130],p11:['d',1700,120,150,46,1733,130],...(MOVIL?{info:['d',1540,330,340,50,1605,383]}:{})};
  (MOVIL?[510,640,770,901]:[572,708,837,966]).forEach((y,k)=>Z['m'+k]=['d',1400,y-10,390,52,1450,[572,708,837,966][k]]);
  for(let k=0;k<6;k++){const y=212+126*k;Z['s'+k]=['i',125,y-50,255,42,146,y-38];Z['o'+k]=['i',180,y+2,230,40,191,y+12]}
  const SEL=Object.keys(Z).filter(k=>/^[so]\d$/.test(k)),FUERA=['listo','boton','seguir'],LUCHA=Object.keys(Z).filter(k=>!SEL.includes(k));
  // Estos rótulos dicen cuándo empieza la selección y cada turno: valen aunque se lean con alguna letra mal
  const CLAVE={listo:'¡Todo listo!',carI:'Historial',carD:'Info Pokémon'},aclara=(id,t)=>{const c=CLAVE[id];if(!c)return t;const b=panel.norma(c),p=t.split(' ');for(let i=0;i<p.length;i++)for(let j=i+1;j<=Math.min(p.length,i+3);j++){const a=panel.norma(p.slice(i,j).join(''));if(a.length>5&&panel.parecido(a,b)>=.65)return c}return t};
  const memo={},tmp=document.createElement('canvas'),H=tmp.getContext('2d'),hoja=document.createElement('canvas'),J=hoja.getContext('2d');
  // Deja solo las letras blancas, en negro sobre blanco. Si la zona no ha cambiado desde la última vez, vale lo ya leído
  async function textos(ids){
   const nuevas=[];for(const id of ids){const [l,x,y,a,b]=Z[id],x0=Math.max(0,l==='m'?x+izq-(MOVIL?100:0):X(x,l)),an=Math.min(ancho-x0,l==='m'&&MOVIL?ancho-2*izq-260:a),d=G.getImageData(x0,y,an,b),p=d.data,cw=Math.ceil(an/12),fi=new Uint16Array(cw*Math.ceil(b/12));let n=0;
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
     m.l=m.l.map(x=>({...x,t:x.t.replace(/^.*(?=¡)/,'').replace(/([!.])[^!.]*$/,'$1')})).filter(x=>/\p{L}{4}/u.test(x.t)&&(x.t.match(/[\p{L}\d ]/gu)||[]).length>x.t.length*.75);if(!m.l.length)continue;const d=305-Math.min(...m.l.map(x=>x.x));m.l=m.l.map(x=>({...x,x:x.x+d,y:Math.max(745,x.y)}))}else if(!cx)m.l=m.l.map(x=>({...x,t:aclara(q.id,x.t),x:x.x-(l==='d'?ancho-der-1920:izq)}))}
   }
   return ids.flatMap(id=>memo[id].l)
  }

  // ---------- Una foto por segundo
  const base=(f.lastModified||Date.now())-dur*1000,cv=$('#lg-c'),cx=cv.getContext('2d'),t0=performance.now();cv.height=Math.round(560*ALTO/ancho);let visto=-99;
  for(let t=Math.min(.5,dur/2),n=0;t<dur&&!para;t+=1,n++){
   await pon(t);T.drawImage(C,izq,0,960,ALTO,0,0,960,ALTO);T.drawImage(C,ancho-der-960,0,960,ALTO,960,0,960,ALTO);
   if([0,1].some(n=>[0,1].some(k=>panel.barra(T,n,k)!==null)))visto=t;
   const lucha=t-visto<150;let L=await textos(lucha?LUCHA:FUERA);if(L.some(l=>/todo listo/i.test(l.t)))L=L.concat(await textos(SEL));
   const ya=partidas.length;panel.cuadro(S,T,L,Math.round(base+t*1000));if(partidas.length>ya)visto=-999;   // ha acabado: hasta el próximo combate no hace falta leer tanto
   o.espia?.(t,L,panel.estado());
   if(n%3===0&&z.isConnected){const q=t/dur,s=(performance.now()-t0)/1000/q*(1-q);cx.drawImage(C,0,0,cv.width,cv.height);$('#lg-p').value=q*100;if(n>8)di(`${Math.round(q*100)} % · ${s>90?`quedan unos ${Math.round(s/60)} minutos`:`quedan unos ${Math.max(5,Math.round(s/5)*5)} segundos`}${partidas.length?` · ${partidas.length===1?'1 partida encontrada':`${partidas.length} partidas encontradas`}`:''}`)}
   if(!z.isConnected||!$('#lg-p'))para=true
  }
  panel.fin();suelta();if(!$('#lg-p'))return;
  // El mismo vídeo da siempre el mismo nombre: subirlo dos veces no duplica la partida
  partidas.forEach((p,i)=>{p.vi=1;p.id='v'+(f.size%2176782336).toString(36).padStart(6,'0')+Math.round(dur*10).toString(36)+i});const l=mete(partidas);
  if(partidas.length===1)abre(partidas[0].id);else if(partidas.length)abre('');else fin('No he encontrado ninguna partida','Comprueba que en el vídeo se ve el combate entero y que el juego está en español.')
 }catch(e){console.error(e);panel?.fin();suelta();const q={video:['No puedo abrir ese vídeo','Prueba a grabarlo otra vez con la grabadora del propio móvil.'],forma:['Esa pantalla todavía no se puede leer','Funciona con las grabaciones de un móvil o de la Switch. Las de tablet, todavía no.'],pequeno:['El vídeo se ve demasiado pequeño','No se pueden leer los textos. Sube el vídeo original, sin pasarlo por WhatsApp ni recortarlo.'],combate:['No encuentro el combate en el vídeo','Tienen que verse las barras de vida de los dos equipos. Comprueba que es la grabación del combate y que no está recortada.'],red:['No se ha podido cargar el lector','Hace falta internet la primera vez. Prueba otra vez.']}[e.message]||['Algo ha fallado al leer el vídeo','Prueba otra vez. Si vuelve a pasar, avísame desde «Enviar un fallo».'];if(z.isConnected)fin(...q)}
}
