// Partidas guardadas: las trae del panel de OBS, las pasa al móvil y enseña el análisis. Todo se queda en el navegador.
// ---------- Código QR (solo nivel L, modo byte y modo numérico), para no depender de ninguna web
function qrMatriz(partes){
 const EC=[0,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],NB=[0,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25];
 const libres=v=>{let r=(16*v+128)*v+64;if(v>1){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r};
 const bits=v=>{const b=[],pon=(x,n)=>{for(let i=n-1;i>=0;i--)b.push(x>>>i&1)};
  for(const p of partes)if(/^\d+$/.test(p)){pon(1,4);pon(p.length,v<10?10:v<27?12:14);for(let i=0;i<p.length;i+=3){const t=p.slice(i,i+3);pon(+t,t.length*3+1)}}
   else{const d=new TextEncoder().encode(p);pon(4,4);pon(d.length,v<10?8:16);d.forEach(x=>pon(x,8))}
  return b};
 let v=1,b,cap;for(;;v++){if(v>40)return null;cap=(libres(v)>>3)-EC[v]*NB[v];b=bits(v);if(b.length<=cap*8)break}
 for(let i=0;i<4&&b.length<cap*8;i++)b.push(0);while(b.length%8)b.push(0);
 const dat=[];for(let i=0;i<b.length;i+=8)dat.push(parseInt(b.slice(i,i+8).join(''),2));for(let x=236;dat.length<cap;x^=236^17)dat.push(x);
 // Corrección de errores (Reed-Solomon)
 const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>>7)*285;z^=(y>>>i&1)*x}return z},g=Array(EC[v]).fill(0);g[EC[v]-1]=1;for(let i=0,r=1;i<EC[v];i++,r=mul(r,2))for(let j=0;j<EC[v];j++){g[j]=mul(g[j],r);if(j+1<EC[v])g[j]^=g[j+1]}
 const total=libres(v)>>3,nb=NB[v],cortos=nb-total%nb,largo=Math.floor(total/nb)-EC[v],B=[];for(let i=0,k=0;i<nb;i++){const d=dat.slice(k,k+=largo+(i<cortos?0:1)),r=Array(EC[v]).fill(0);for(const x of d){const f=x^r.shift();r.push(0);g.forEach((c,j)=>r[j]^=mul(c,f))}B.push([d,r])}
 const cod=[];for(let i=0;i<=largo;i++)for(const [d] of B)if(i<d.length)cod.push(d[i]);for(let i=0;i<EC[v];i++)for(const [,r] of B)cod.push(r[i]);
 // Dibujo
 const n=v*4+17,M=[...Array(n)].map(()=>Array(n).fill(0)),F=[...Array(n)].map(()=>Array(n).fill(0)),s=(x,y,z)=>{if(x>=0&&y>=0&&x<n&&y<n){M[y][x]=z?1:0;F[y][x]=1}};
 for(let i=0;i<n;i++){s(6,i,i%2===0);s(i,6,i%2===0)}
 for(const [x,y] of [[3,3],[n-4,3],[3,n-4]])for(let a=-4;a<5;a++)for(let c=-4;c<5;c++){const d=Math.max(Math.abs(a),Math.abs(c));s(x+a,y+c,d!==2&&d!==4)}
 const al=[];if(v>1){const k=Math.floor(v/7)+2,paso=v===32?26:Math.ceil((v*4+4)/(k*2-2))*2;al.push(6);for(let p=n-7;al.length<k;p-=paso)al.splice(1,0,p)}
 al.forEach((y,i)=>al.forEach((x,j)=>{if(!i&&!j||!i&&j===al.length-1||i===al.length-1&&!j)return;for(let a=-2;a<3;a++)for(let c=-2;c<3;c++)s(x+a,y+c,Math.max(Math.abs(a),Math.abs(c))!==1)}));
 if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>>11)*7973;const z=v<<12|r;for(let i=0;i<18;i++){const c=z>>>i&1,a=n-11+i%3,o=Math.floor(i/3);s(a,o,c);s(o,a,c)}}
 const formato=m=>{const d=1<<3|m;let r=d;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*1335;const z=(d<<10|r)^21522,q=i=>z>>>i&1;for(let i=0;i<6;i++)s(8,i,q(i));s(8,7,q(6));s(8,8,q(7));s(7,8,q(8));for(let i=9;i<15;i++)s(14-i,8,q(i));for(let i=0;i<8;i++)s(n-1-i,8,q(i));for(let i=8;i<15;i++)s(8,n-15+i,q(i));s(8,n-8,1)};formato(0);
 for(let i=0,d=n-1;d>0;d-=2){if(d===6)d=5;for(let k=0;k<n;k++)for(let j=0;j<2;j++){const x=d-j,y=(d+1&2)===0?n-1-k:k;if(!F[y][x]&&i<cod.length*8){M[y][x]=cod[i>>3]>>>(7-(i&7))&1;i++}}}
 const MA=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2],masca=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&MA[m](x,y)===0)M[y][x]^=1};
 const pena=()=>{let p=0,osc=0;for(const f of [(i,j)=>M[i][j],(i,j)=>M[j][i]])for(let i=0;i<n;i++){let c=-1,l=0,t='';for(let j=0;j<n;j++){const z=f(i,j);t+=z;if(z===c){if(++l===5)p+=3;else if(l>5)p++}else{c=z;l=1}}for(const q of ['10111010000','00001011101'])for(let k=t.indexOf(q);k>=0;k=t.indexOf(q,k+1))p+=40}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){osc+=M[y][x];if(y&&x&&M[y][x]===M[y-1][x]&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x-1])p+=3}return p+Math.floor(Math.abs(osc*20-n*n*10)/(n*n))*10};
 let mejor=0,min=1/0;for(let m=0;m<8;m++){masca(m);formato(m);const p=pena();if(p<min){min=p;mejor=m}masca(m)}masca(mejor);formato(mejor);return M
}
const qrSvg=partes=>{const m=qrMatriz(partes);if(!m)return '';const n=m.length;let d='';m.forEach((f,y)=>{for(let x=0;x<n;x++)if(f[x]){let k=x;while(f[k+1])k++;d+=`M${x} ${y}h${k-x+1}v1h-${k-x+1}z`;x=k}});return `<svg viewBox="-4 -4 ${n+8} ${n+8}" role="img" aria-label="Código QR con la partida" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h${n+8}v${n+8}h-${n+8}z"/><path fill="#000" d="${d}"/></svg>`};

// ---------- Guardar, comprobar y mover las partidas
const Partidas=(()=>{
 let D,P,limpio;const MAX=500,EV={m:['k','d','x','c','f'],k:['p'],h:['de','a'],b:['s','x'],s:['st'],o:['i','f'],a:['a'],c:['v','f']};
 const num=(x,a,b,d=0)=>Number.isFinite(+x)&&x!==null&&x!==''?Math.max(a,Math.min(b,Math.round(+x))):d,es=w=>Number.isInteger(w)&&(w>=0&&w<6||w>9&&w<16),lista=(x,n)=>Array.isArray(x)?x.slice(0,n):[];
 // Todo lo que llega de fuera se comprueba: solo pasan datos que existen en el juego
 function sana(p){
  try{
   if(p?.v!==1||!/^[a-z0-9]{6,20}$/i.test(p.id)||!(p.ts>1.6e12&&p.ts<4e12))return null;const mv=l=>lista(l,12).filter(k=>Object.hasOwn(D.moves,k)),it=i=>Object.hasOwn(D.items,i)?i:'';
   const mon=(r,k)=>{if(!r||!Object.hasOwn(P,r.s)||P[r.s].of)return null;if(!r.m)return k?{s:r.s,v:[]}:null;const x=limpio({s:r.s,i:it(r.i),a:P[r.s].a.includes(r.a)||Object.hasOwn(D.abil,r.a)?r.a:'',n:r.n,m:mv(r.m).slice(0,4),p:lista(r.p,6).length===6?r.p:null});x.m=x.m.filter(Boolean);return {...x,v:mv(r.v),...(k?{ic:r.ic?1:0,ob:num(r.ob,0,99),...(r.ac?{ac:1}:{})}:{pt:r.pt?1:0,rl:r.rl?1:0,...(typeof r.du==='string'?{du:r.du.replace(/[^anpim]/g,'').slice(0,5)}:{}),...(lista(r.dp,2).length===2?{dp:r.dp.slice(0,2).map(v=>num(v,1,999))}:{})})}};
   const yo=[0,1,2,3,4,5].map(i=>mon(p.yo[i],0)),riv=[0,1,2,3,4,5].map(i=>mon(p.riv[i],1)),hay=w=>es(w)&&(w>9?riv[w-10]:yo[w]),W=['Sun','Rain','Sand','Snow','Grassy','Electric','Psychic','Misty'],ST=['par','brn','psn','tox','slp','frz'];
   const ev=lista(p.ev,600).map(e=>{const t=num(e.t,0,99),w=hay(e.w)?e.w:null,b={t,q:e.q};if(e.q==='c')return W.includes(e.v)?{...b,v:e.v,...(e.f?{f:1}:{})}:null;if(w===null)return null;b.w=w;
    if(e.q==='m'){const d=lista(e.d,6).filter(d=>hay(d?.[0])).map(d=>[d[0],num(d[1],0,100),num(d[2],0,100),...(d[3]?[1]:[])]),x=lista(e.x,6).filter(x=>hay(x?.[0])&&/^[pen]$/.test(x[1])).map(x=>[x[0],x[1]]),c=lista(e.c,4).filter(z=>z===-1||hay(z));return {...b,k:Object.hasOwn(D.moves,e.k)?e.k:'',...(d.length?{d}:{}),...(x.length?{x}:{}),...(c.length?{c}:{}),...(e.f?{f:1}:{})}}
    if(e.q==='k')return {...b,...(hay(e.p)?{p:e.p}:{})};if(e.q==='h')return {...b,de:num(e.de,0,100),a:num(e.a,0,100)};if(e.q==='b')return {...b,s:num(e.s,1,5),x:num(e.x,-6,6)};if(e.q==='s')return {...b,st:ST.includes(e.st)?e.st:''};
    if(e.q==='o')return Object.hasOwn(D.items,e.i)?{...b,i:e.i,...(e.f?{f:1}:{})}:null;if(e.q==='a')return Object.hasOwn(D.abil,e.a)?{...b,a:e.a}:null;return /^[egr]$/.test(e.q)?b:null}).filter(Boolean);
   const tu=lista(p.tu,60).map(x=>{const por=(o,f)=>Object.fromEntries(Object.entries(o||{}).filter(([w])=>hay(+w)).map(([w,v])=>[+w,f(v)]));return {t:num(x.t,0,99),a:[0,1].map(n=>lista(x.a?.[n],2).filter(i=>i>=0&&i<6&&(n?riv:yo)[i])),ps:[0,1].map(n=>[0,1,2,3,4,5].map(i=>num(x.ps?.[n]?.[i],0,100,100))),bo:por(x.bo,v=>[0,1,2,3,4,5].map(i=>num(v?.[i],-6,6))),st:por(x.st,v=>ST.includes(v)?v:''),mg:lista(x.mg,4).filter(hay),w:W.includes(x.w)?x.w:'',c:W.includes(x.c)?x.c:'',v:[0,1].map(n=>x.v?.[n]?1:0),r:x.r?1:0,p:[0,1].map(n=>String(x.p?.[n]||'').replace(/[^rlv]/g,'').slice(0,3))}});
   if(yo.filter(Boolean).length<1||!riv.some(r=>r?.m)||!ev.some(e=>e.q==='m'))return null;
   return {v:1,id:p.id,ts:p.ts,dur:num(p.dur,0,9999),res:/^[GPE]$/.test(p.res)?p.res:'',...(p.ret?{ret:1}:{}),...(p.cg?{cg:num(p.cg,1,99,1)}:{}),...(p.vi?{vi:1}:{}),reg:String(p.reg||'').replace(/[^\w-]/g,'').slice(0,8),eq:String(p.eq||'').slice(0,40),yo,riv,ev,tu}
  }catch{return null}
 }
 // Forma corta para el enlace y el QR
 const corta=p=>{let t=-1;const ev=[];for(const e of p.ev){if(e.t!==t)ev.push(t=e.t);const v=(EV[e.q]||[]).map(k=>e[k]??0);while(v.length&&v.at(-1)===0)v.pop();ev.push([e.q,e.w??-1,...v])}
  return [1,p.id,p.ts,p.dur,p.res,p.ret||0,p.reg,p.eq,p.yo.map(r=>r?[r.s,r.i,r.a,r.n,r.m,r.p,r.v.map(k=>r.m.indexOf(k)),r.pt,r.rl,...(r.dp||r.du!=null?[r.dp||0]:[]),...(r.du!=null?[r.du]:[])]:0),p.riv.map(r=>r?r.m?[r.s,r.i,r.a,r.n,r.m,r.p,r.v.map(k=>r.m.indexOf(k)),r.ic,r.ob,...(r.ac?[1]:[])]:r.s:0),ev,p.tu.map(x=>[x.t,x.a,x.ps,Object.entries(x.bo).map(([w,b])=>[+w,...b.slice(1)]),Object.entries(x.st),x.mg,x.w,x.c,x.v[0]+2*x.v[1]+4*x.r,x.p]),p.vi||0,...(p.cg?[p.cg]:[])]};
 const larga=a=>{let t=0;const ev=[];for(const e of a[10]){if(typeof e==='number'){t=e;continue}const o={t,q:e[0]};if(e[1]>=0)o.w=e[1];(EV[e[0]]||[]).forEach((k,i)=>{const v=e[i+2];if(v!==undefined&&(v!==0||['de','a','x','s','p'].includes(k)&&!Array.isArray(v)&&e[0]!=='m'))o[k]=v});if(e[0]==='h'){o.de??=0;o.a??=0}ev.push(o)}
  return {v:1,id:a[1],ts:a[2],dur:a[3],res:a[4],ret:a[5],reg:a[6],eq:a[7],yo:a[8].map(r=>r?{s:r[0],i:r[1],a:r[2],n:r[3],m:r[4],p:r[5],v:r[6].map(i=>r[4][i]),pt:r[7],rl:r[8],...(r[9]?{dp:r[9]}:{}),...(r[10]!=null?{du:r[10]}:{})}:null),riv:a[9].map(r=>!r?null:typeof r==='string'?{s:r,v:[]}:{s:r[0],i:r[1],a:r[2],n:r[3],m:r[4],p:r[5],v:r[6].map(i=>r[4][i]),ic:r[7],ob:r[8],...(r[9]?{ac:1}:{})}),ev,tu:a[11].map(x=>({t:x[0],a:x[1],ps:x[2],bo:Object.fromEntries(x[3].map(([w,...b])=>[w,[0,...b]])),st:Object.fromEntries(x[4]),mg:x[5],w:x[6],c:x[7],v:[x[8]&1,x[8]>>1&1],r:x[8]>>2&1,p:x[9]})),vi:a[12],...(a[13]?{cg:a[13]}:{})}};
 const pasa=async(d,C)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new C('deflate-raw'))).arrayBuffer());
 const bytes=l=>pasa(new TextEncoder().encode(JSON.stringify(l.map(corta))),CompressionStream),abre=async b=>JSON.parse(new TextDecoder().decode(await pasa(b,DecompressionStream))).slice(0,MAX).map(larga);
 const b64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},de64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 // En el QR van solo cifras: ocupan menos que las letras. 7 bytes son 17 cifras y delante va cuántos bytes hay
 const cifras=b=>{let s=String(b.length).padStart(5,'0');for(let i=0;i<b.length;i+=7){let x=0n;for(let j=0;j<7;j++)x=x<<8n|BigInt(b[i+j]||0);s+=String(x).padStart(17,'0')}return s},deCifras=s=>{const n=+s.slice(0,5),b=new Uint8Array(n+7);for(let i=0,k=5;i<n;i+=7,k+=17){let x=BigInt(s.slice(k,k+17));for(let j=6;j>=0;j--){b[i+j]=Number(x&255n);x>>=8n}}return b.slice(0,n)};
 // Guardar, buscar y juntar repetidas lo hace el almacén (storage-partidas.js). Aquí solo se comprueba y se pasa a forma corta
 const crudos=l=>lista(l,5000).map(p=>Almacen.deRegistro(p)).filter(Boolean);
 return {
  inicia(d){({D,P,limpio}=d);Almacen.inicia({J:{D,P,limpio},ls:d.ls,sana})},sana,
  // Devuelve qué pasó con cada una: nuevas, unidas a otra que ya estaba, repetidas y posibles repetidas
  mete:(l,o)=>Almacen.mete(crudos(l),o),
  // Combate apuntado a mano. Con «pa» se une a la partida del lector que se estaba mirando, en vez de contar dos veces
  apunta:(a,o)=>Almacen.mete([{...Almacen.deApunte(a),id:a.id,ori:'manual',...(o?.ver?{equipo:a.team,ver:o.ver,verO:'man'}:{equipo:a.team||''})}],o),
  una:id=>Almacen.una(id),borra:id=>Almacen.borra(id),
  enlace:async l=>'partidas='+b64(await bytes(l)),qr:async p=>['p=',cifras(await bytes([p]))],abre:async h=>abre(h.startsWith('p=')?deCifras(h.slice(2).replace(/\D/g,'')):de64(h.slice(9)))
 }
})();

// ---------- ¿Está encendido el lector en este ordenador? Solo se mira si contesta: no se lee nada de él
let lector8='';
// Qué pasó con el último envío de equipos: se enseña aunque la lista se vuelva a pintar. va · ok · mal · vacio · abierto · copiado
let envio8=null;const ponEnvio8=(e,n=0)=>{envio8={e,n,ts:Date.now()}};
const enMovil8=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
async function buscaLector(PC,LOCAL,pulsa){
 if(LOCAL)return fetch('/lector/partidas').then(r=>r.ok?'si':'no',()=>'no');
 if(enMovil8)return 'no';
 // Chrome pide permiso para hablar con programas del propio ordenador: no se lo pedimos a nadie hasta que pulse
 let permiso='';for(const name of ['loopback-network','local-network-access'])try{permiso=(await navigator.permissions.query({name})).state;break}catch{}
 if(permiso==='prompt'&&!pulsa)return 'duda';
 try{await fetch(PC+'lector/hola',{mode:'no-cors',cache:'no-store',signal:AbortSignal.timeout(pulsa?30000:3000)});return 'si'}catch{return permiso==='denied'?'veto':'no'}
}

// ---------- Pantalla
// El lector solo se comprueba al abrir Panel OBS. La fuente #panel?obs sigue siendo independiente.
function verPanelOBS({z,barra,ata,ls,esc,toast,LOCAL,PC,envio,vivo,trae}){
  const $=s=>z.querySelector(s);
  const href=`${PC}#traer?desde=${ls.g('partidas-pc',0)}`,TX={si:'Lector conectado',no:'Lector no encontrado',veto:'Lector no encontrado',duda:'Comprobar el lector','':'Buscando el lector…'};
  // El lector vive en el ordenador de OBS: desde un móvil no se puede llegar a él. Ahí no se busca y los equipos se pasan con un enlace
  const mov8=enMovil8&&!LOCAL,{van,mancos,fichas}=envio,nv=van.length;
  // El botón principal cambia según dónde se abre la página: móvil, 127.0.0.1 (con equipos o sin ellos) o la web en el ordenador
  const botonEnvio=mov8?nv?'<button class="go" id="pt-mandar">Compartir mis equipos con el lector</button>':'':LOCAL?'<button class="go" id="pt-mandar">Mandar mis equipos al lector</button>':nv?`<a class="bt go" id="pt-mandar" href="${esc(enlaceLector(envio.codigos))}" target="_blank" rel="noopener">Mandar mis equipos al lector</a>`:'';
  const textoEnvio=nv?`<p class="an-n">${nv===1?'Se manda 1 equipo de este navegador.':`Se mandan ${nv} equipos de este navegador.`}</p><p>${mov8?'El lector está en el ordenador de OBS. Comparte este enlace y ábrelo en ese ordenador.':'Hazlo en el ordenador de OBS. Vuelve a enviar los equipos solo si los cambias.'}</p>${LOCAL?`<p><a href="${WEB_LECTOR}#mandar-equipos">Recoger los equipos de la web publicada</a></p>`:''}`
   :LOCAL?'<p class="an-n">Tus equipos están guardados en la web publicada.</p><p>Al pulsar, los recoge allí y vuelve aquí con ellos.</p>':'<p class="an-n">Todavía no tienes equipos de la regulación actual en este navegador.</p><a class="bt go" href="#equipo">Crear mi equipo</a>';
  const EST={ok:n=>[n===1?'Equipos enviados. El lector ha recibido 1.':`Equipos enviados. El lector ha recibido ${n}.`,'ok'],va:()=>['Enviando los equipos al lector…',''],mal:()=>['El lector no ha contestado y no se ha enviado nada. Ábrelo en este ordenador y pulsa otra vez. Si sigue igual, abre INSTALAR de nuevo.','mal'],vacio:()=>['No hay equipos que mandar. Crea uno y vuelve a pulsar.','mal'],abierto:()=>['Se ha abierto el lector en otra pestaña. Allí pondrá «Equipos enviados». Si esa pestaña no carga, abre el lector en este ordenador y pulsa otra vez.',''],copiado:()=>['Enlace listo. Ábrelo en el ordenador de OBS con el lector encendido: allí pondrá «Equipos enviados».','']};
  z.innerHTML=`${barra()}<div class="pt-top"><h2>Panel de combate OBS</h2>${mov8?'':'<button class="pt-est" id="pt-est" aria-live="polite"></button>'}</div>
  <div class="box an-envio" id="an-envio">${botonEnvio}<div>${textoEnvio}</div><div class="an-res" id="pt-env" role="status"></div>
  ${nv?`${mancos?`<p class="an-aviso"><b>${mancos===1?'Un equipo tiene datos sin confirmar.':`${mancos} equipos tienen datos sin confirmar.`}</b> <span>El autor no los publicó. El panel pondrá lo más usado y lo marcará con ≈. Complétalos en</span> <a href="#equipo">Mi equipo</a> <span>antes de mandarlos.</span></p>`:''}<details class="an-previo"><summary>Comprobar los datos que se mandan</summary>${fichas()}</details>`:''}</div>
  <div class="pt-ayuda"><details id="pt-ay"><summary>Cómo instalar el lector</summary><p>Se instala una vez en el ordenador de OBS y guarda cada partida al acabar.</p>${LOCAL||mov8?'':`<p><a href="${href}">Abrir el lector de todas formas</a></p>`}${guiaLector()}</details></div>
  ${mov8?'':`<div class="pt-traer uno"><a class="bt" id="pt-pc" href="${href}"><b>Traer las partidas del panel</b><small>Se guardan en Analizar partidas</small></a></div>`}
  <section class="an-vivo" id="pt-vivo"><h3>Ver daño en directo</h3>${LOCAL?'<div id="pt-panel"></div>':mov8?'<p>Se ve en el ordenador de OBS, con el lector encendido.</p>':`<p>OBS lo enseña solo en cada combate. Para ver la foto, corregir un Pokémon y repasar los datos de los tuyos, abre la vista del lector en este ordenador.</p><p><a class="bt" href="${PC}#panel" target="_blank" rel="noopener">Abrir la vista en directo</a></p>`}<a class="bt" href="#directos?manual=1">Usar el panel manual</a></section>`;
  ata(z);
  const est=$('#pt-est'),pon=e=>{lector8=e;if(!est)return;est.dataset.e=e;est.textContent=TX[e]},mira=async pulsa=>{if(pulsa)pon('');const e=await buscaLector(PC,LOCAL,pulsa);pon(e);return e};
  if(est){pon(lector8);mira();est.onclick=()=>mira(1)}
  // Abre el tutorial y lo pone a la vista
  const guia=()=>{const d=$('#pt-ay');if(!d)return;d.open=true;d.scrollIntoView({block:'start',behavior:'smooth'})};
  const cuenta=(e,n)=>{if(e)ponEnvio8(e,n);const c=$('#pt-env');if(!c)return;const x=envio8&&Date.now()-envio8.ts<3e5&&EST[envio8.e]?.(envio8.n);c.dataset.e=x?.[1]||'';c.innerHTML=x?`<p>${x[0]}</p>${envio8.e==='mal'&&!LOCAL&&nv?`<a href="${esc(enlaceLector(envio.codigos))}" target="_blank" rel="noopener">Abrir el lector de todas formas</a>`:''}`:''};
  cuenta();
  const bm=$('#pt-mandar');if(bm)bm.onclick=async e=>{
   if(mov8){if(await envio.comparte(enlaceLector(envio.codigos))!==false)cuenta('copiado');return}
   if(LOCAL){if(!nv)return void(location.href=WEB_LECTOR+'#mandar-equipos');bm.disabled=true;const ok=await mandaLector(envio.codigos);bm.disabled=false;cuenta(ok?'ok':'mal',nv);return void mira()}
   // En la web se abre el lector en otra pestaña. Si ya se sabe que está apagado, se vuelve a mirar antes de abrir una pestaña que no va a cargar
   if(lector8!=='no')return cuenta('abierto');
   e.preventDefault();if(await mira(1)==='si'){if(!window.open(bm.href,'_blank'))return void(location.href=bm.href);return cuenta('abierto')}
   cuenta('mal')};
  if($('#pt-pc'))$('#pt-pc').onclick=async e=>{
   if(LOCAL){e.preventDefault();return trae()}
   if(est&&lector8!=='no')return;
   e.preventDefault();if(await mira(1)==='si'){location.href=href;return}
   toast('No encuentro el lector. Ábrelo en el ordenador de OBS.');guia()};
  if(LOCAL)vivo($('#pt-panel'));
}

function verPartidas({j3,z,una:fi,L,dudas,pag,barra,ata,extras,exporta,informe,ir,balance,D,P,M,A,T_,V_,esc,nom,mov,tipo,ficha,ls,loc,toast,pregunta,comparte,BASE,apunta,quita,ver,abre,video,otra,tr,copiar}){
 const ve=f=>{const p=CoachModelo.aplica(f,{D,P});return {...p,res:CoachModelo.resultado(f,p).v}};
 const $=s=>z.querySelector(s),pt=v=>Math.round(v),dia=t=>new Date(t).toLocaleDateString(loc(),{day:'numeric',month:'short'})+', '+new Date(t).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'});
 const ic=(s,c='',t=34)=>`<span class="pt-ic ${c}" title="${esc(nom(s))}">${ficha(P[s],t)}</span>`,SAL={G:'Victoria',P:'Derrota',E:'Empate','':'Sin resultado'};
 if(!fi)return portada();
 const una=fi.p?ve(fi):null;return una?detalle(una):apuntada(fi);

 function portada(){
  const T=Tablero,SES=T.sesiones(L),DE=new Map,M8=CoachModelo,elegidas=new Set;for(const s of SES)s.l.forEach((r,i)=>DE.set(r.id,[s,i+1]));
  const hora=t=>new Date(t).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'}),fecha=t=>new Date(t).toLocaleDateString(loc(),{weekday:'short',day:'numeric',month:'short'}),signo=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
  const DS=L.filter(T.destacada).sort((a,b)=>b.ts-a.ts);
  let sel=false,l=pag.l,sigue=pag.sigue,des=false,nDes=10;
  // Arriba del todo: la última sesión, el balance y tres cifras. Solo con partidas que tengan resultado
  const panel=()=>{const c=balance.resultados;if(!c.length)return '';const g=c.filter(p=>p.res==='G').length,s=SES.find(s=>s.g+s.p+s.e),B=T.balance(L),v=B.at(-1).v;let r=0;for(const p of c){if(p.res!==c[0].res)break;r++}
   return `<div class="tb-panel"><div class="tb-hero"><small><span>Última sesión</span> · <span data-nt>${esc(fecha(s.ini))}</span></small><p class="tb-gp2"><b>${s.g}</b> <span>${s.g===1?'ganada':'ganadas'}</span> <b class="p">${s.p}</b> <span>${s.p===1?'perdida':'perdidas'}</span>${s.e?` <b class="e">${s.e}</b> <span>${s.e===1?'empate':'empates'}</span>`:''}</p><div class="tb-marcas" aria-hidden="true">${s.l.slice(-24).map(p=>`<i class="${p.res}"></i>`).join('')}</div></div>
   <div class="tb-hero ba"><small>Balance</small><p class="tb-gp2"><b class="${v<0?'p':''}" data-nt>${signo(v)}</b> <span>victorias menos derrotas</span></p>${T.chispa(B.slice(-40))}</div>
   <div class="tb-cifras"><div><span>Victorias</span><b data-nt>${Math.round(g/c.length*100)} %</b></div><div><span>Racha</span><b data-nt>${r}</b><small class="${c[0].res}">${c[0].res==='G'?r===1?'ganada':'ganadas':c[0].res==='P'?r===1?'perdida':'perdidas':r===1?'empate':'empates'}</small></div><button id="pt-ds" aria-pressed="false"${DS.length?'':' disabled'}><span>Destacadas</span><b data-nt>${DS.length}</b><small aria-hidden="true">★</small></button></div></div>`};
  const cal=r=>{const n=M8.nivelCal(r.cal);return n?`<span class="co-cal ${n}" title="Calidad del registro">${r.cal}</span>`:''};
  const fila=r=>T.fila(r,{ic:(s,c)=>ic(s,c,32),esc,cuando:hora(r.ts),num:DE.get(r.id)?.[1],cal:cal(r),extra:sel?` aria-pressed="${elegidas.has(r.id)}"`:'',antes:sel?`<span class="co-tic" aria-hidden="true">${elegidas.has(r.id)?'✓':''}</span>`:''});
  // Cada sesión lleva su cabecera con el día, las horas y cómo fue
  const cabS=s=>{const n=s.l.length,d=s.l.some(T.destacada);return `<div class="tb-ses"><b data-nt>${esc(fecha(s.ini))}</b>${n>1?`<span data-nt>${esc(hora(s.ini))}–${esc(hora(s.fin))}</span><span title="${s.e?'ganadas, perdidas y empates':'ganadas y perdidas'}"><b data-nt>${s.g} – ${s.p}${s.e?' – '+s.e:''}</b></span>`:''}${d&&!sel?`<button class="lk" data-cl="${s.ini}">Copiar para clips</button>`:''}</div>`};
  const filas=l=>{let s=null;return l.map(r=>{const q=DE.get(r.id)?.[0],h=q&&q!==s?cabS(q):'';s=q;return h+fila(r)}).join('')};
  // Texto con las partidas destacadas de una sesión, para mandárselo a quien corta los vídeos
  const clips=s=>[`${tr('Partidas destacadas')} · ${dia(s.ini)}`,...s.l.map((r,i)=>[r,i+1]).filter(([r])=>T.destacada(r)).map(([r,i])=>{const x=T.interes(r);return `${T_`Partida ${i}`} · ${hora(r.ts)} · ${tr(T.RES[r.res])} · ${'★'.repeat(x.n)}${x.por.length?' · '+x.por.map(tr).join(', '):''}`})].join('\n');
  z.innerHTML=`${barra()}<div class="pt-top"><h2>Mis partidas</h2></div>
  <div class="pt-traer"><button id="pt-vb"><b>Subir una grabación</b><small>Vídeo de la partida</small></button><button data-ot="despues"><b>Apuntar un combate</b><small>Sin vídeo</small></button><input type="file" id="pt-v" accept="video/*" hidden></div>
  <div class="pt-ayuda"><details><summary>Cómo grabar la pantalla</summary><ol class="ul"><li><b>iPhone:</b> abre el Centro de control, toca el botón de grabar y entra al juego. Al acabar, toca la marca roja de arriba y «Detener».</li><li><b>Android:</b> baja los ajustes rápidos, toca «Grabar pantalla» y entra al juego. Al acabar, para la grabación desde el aviso.</li><li>Graba tal como juegas, también con el móvil en vertical. No hace falta girar ni recortar el vídeo.</li><li>El juego, en español. Empieza a grabar antes de elegir tus cuatro.</li></ol><p>El vídeo se lee en tu dispositivo y no se envía a ningún sitio.</p></details></div>
  ${panel()}
  ${L.length?`<div class="pt-copia"><button id="pt-copia" class="bt">Guardar copia de mis partidas</button><small id="pt-ultima" role="status">${esc(ultimaCopia())}</small></div>`:""}
  ${Almacen.aviso?`<p class="co-aviso" role="status">${esc(Almacen.aviso)}</p>`:''}${dudas.length?`<div class="box co-dudas"><h3>${dudas.length===1?'1 posible partida repetida':`${dudas.length} posibles partidas repetidas`}</h3><p>Se parecen mucho, pero no es seguro. Hasta que decidas, cuentan las dos.</p>${dudas.slice(0,5).map(d=>`<div class="co-duda">${[d.A,d.B].map(r=>`<div><span class="res ${r.res}">${r.res||'?'}</span><span>${esc(dia(r.ts))}<small>${r.turnos?r.ori==='video'?'Leída de un vídeo':'Leída por el lector':'Apuntada a mano'}</small><span class="pt-fila">${(r.turnos?r.sr:r.riv).slice(0,6).map(s=>ic(s,'',26)).join('')}</span></span></div>`).join('')}<div class="row"><button data-du="1" data-id="${esc(d.id)}">Es la misma: unir</button><button data-du="" data-id="${esc(d.id)}">Son distintas</button></div></div>`).join('')}</div>`:''}
  ${L.length?`<div class="tb-tit"><h3 id="pt-ti"></h3><button class="lk" id="pt-se">Seleccionar</button></div><div class="co-acc" id="pt-ac" hidden></div><div class="tb-lista" id="pt-li"></div><button class="mas" id="pt-mas" hidden>Ver más</button>${balance.html}`
  :'<div class="box pt-vacia"><h3>Todavía no hay partidas</h3><p>Sube una grabación o apunta el resultado a mano. Aquí verás tu historial y el análisis de cada partida.</p></div>'}
  <div class="pt-otras"><h3>Más herramientas</h3><div class="row"><button data-ot="antes">Elegir mis cuatro</button><a class="bt" href="#almacen" title="Recuperar una copia">Copias y almacenamiento</a></div></div>`;
  function ultimaCopia(){
   const t=ls.g('ultima-copia',0);
   return t?T_`Última copia: ${new Date(t).toLocaleDateString(loc())}`:tr('Todavía no has hecho ninguna copia')
  }
  const copia=$('#pt-copia'),ultima=$('#pt-ultima');
  if(copia)copia.onclick=async()=>{
   copia.disabled=true;
   // La persistencia es opcional y no debe retrasar ni impedir la descarga.
   try{navigator.storage?.persist?.().catch(()=>{})}catch{}
   try{
    const {blob}=await Almacen.copia(),a=document.createElement('a'),url=URL.createObjectURL(blob);
    a.href=url;a.download=`entrenador-champions-copia-${new Date().toISOString().slice(0,10)}.json`;
    document.body.append(a);
    try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
    ls.s('ultima-copia',Date.now());ultima.textContent=ultimaCopia();toast('Copia creada')
   }catch(x){console.error(x);toast('No se ha podido crear la copia')}
   finally{copia.disabled=false}
  };
  ata(z);z.querySelectorAll('[data-ot]').forEach(b=>b.onclick=()=>otra(b.dataset.ot));
  z.querySelectorAll('[data-du]').forEach(b=>b.onclick=async()=>{b.disabled=true;await Almacen.resuelve(b.dataset.id,!!b.dataset.du);toast(b.dataset.du?'Partidas unidas':'Anotado: son distintas');abre('')});
  const li=$('#pt-li');if(li){
   const ac=$('#pt-ac'),mas=$('#pt-mas'),lista=()=>des?DS.slice(0,nDes):l,pinta=()=>{$('#pt-ti').textContent=des?DS.length===1?'1 partida destacada':`${DS.length} partidas destacadas`:L.length===1?'1 partida guardada':`${L.length} partidas guardadas`;li.classList.toggle('pt-sel',sel);li.innerHTML=filas(lista());li.querySelectorAll('[data-cl]').forEach(b=>b.onclick=()=>copiar(clips(SES.find(s=>s.ini===+b.dataset.cl)),b));li.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const id=b.dataset.p;if(!sel)return abre(id);elegidas.has(id)?elegidas.delete(id):elegidas.add(id);b.setAttribute('aria-pressed',elegidas.has(id));b.querySelector('.co-tic').textContent=elegidas.has(id)?'✓':'';acc()});mas.hidden=des?DS.length<=nDes:!sigue;acc()};
   const acc=()=>{ac.hidden=!sel;$('#pt-se').textContent=sel?'Terminar':'Seleccionar';const n=elegidas.size;ac.innerHTML=`<span role="status">${n===1?'1 elegida':`${n} elegidas`}</span><button id="ac-t">Marcar las que se ven</button><button id="ac-e"${n?'':' disabled'}>Analizar con IA</button><button id="ac-b"${n?'':' disabled'}>Borrar</button>`;
    $('#ac-t').onclick=()=>{lista().forEach(r=>elegidas.add(r.id));pinta()};$('#ac-e').onclick=()=>exporta([...elegidas]);$('#ac-b').onclick=()=>pregunta(n===1?'¿Borrar 1 partida?':`¿Borrar ${n} partidas?`,'Borrar',async()=>{await Partidas.borra([...elegidas]);for(const id of elegidas)quita(id);toast('Partidas borradas');abre('')})};
   $('#pt-se').onclick=()=>{sel=!sel;if(!sel)elegidas.clear();pinta()};mas.onclick=async()=>{if(des){nDes+=20;return pinta()}mas.disabled=true;const r=await Almacen.pagina({},{max:20,sigue});l=[...l,...r.l];sigue=r.sigue;pag.van?.(l.length);mas.disabled=false;pinta()};const ds=$('#pt-ds');if(ds)ds.onclick=()=>{des=!des;ds.setAttribute('aria-pressed',des);pinta();$('.tb-tit').scrollIntoView({block:'nearest',behavior:'smooth'})};pinta()}
  $('#pt-vb').onclick=()=>$('#pt-v').click();$('#pt-v').onchange=e=>{const f=e.target.files[0];if(f)video(f,z)}
 }
 // Combate apuntado a mano: no hay turnos, así que se enseña lo que se escribió
 function apuntada(f){const a=f.ap;
  z.innerHTML=`<button class="lk pt-at" id="pt-at">‹ Todas las partidas</button><div class="pt-cab ${a.res||'N'}"><small data-nt>${esc(dia(f.ts))}${a.tn?' · '+esc(a.tn):''}</small><h2>${SAL[CoachModelo.resultado(f,null).v]}</h2><p>${f.ori==='lector'?'De esta partida del lector solo queda el resumen: el registro de turnos se perdió con el límite anterior de 80.':'Combate apuntado a mano, sin registro de turnos.'}</p></div>
  <div class="pt-dos2"><div class="box"><h3>Lo que sacaste</h3><div class="pt-fila">${a.mine.map(s=>ic(s)).join('')||'<span class="mut">Sin apuntar</span>'}</div></div><div class="box"><h3>Equipo rival</h3><div class="pt-fila">${a.riv.map(s=>ic(s)).join('')||'<span class="mut">Sin apuntar</span>'}</div></div></div>
  ${a.txt?`<div class="box"><h3>Tus notas</h3><p class="co-txt" data-nt>${esc(a.txt)}</p></div>`:''}${a.an?informe(a.an):''}<div id="pt-ex"></div><div class="pt-acc"><button class="lk" id="pt-b">Borrar este combate</button></div>`;extras($('#pt-ex'),f);pie(f)}

 function detalle(p){
  let a;try{a=A(p)}catch(e){console.error(e)}
  const at='<button class="lk pt-at" id="pt-at">‹ Todas las partidas</button>';
  if(!a){z.innerHTML=at+'<div class="box"><h3>Esta partida no se ha podido analizar</h3><p>El registro está incompleto. Puedes corregirla o borrarla.</p></div><div id="pt-ex"></div><button class="lk" id="pt-b">Borrar esta partida</button>';extras($('#pt-ex'),fi);pie(p);return}
  const n=a.n,S=w=>(w>9?p.riv[w-10]:p.yo[w]).s,cae=w=>p.ev.some(e=>e.q==='k'&&e.w===w),q=(w,t=44,v=0)=>ic(S(w),(w>9?'ri':'yo')+(!v&&cae(w)?' ko':''),t);
  const gente=(l,t,v)=>`<div class="pt-gente"><small>${t}</small><div>${l.map(w=>`<figure>${q(w,44,v)}<figcaption data-nt>${esc(n(w))}</figcaption></figure>`).join('')||'<span class="mut">No llegó a salir</span>'}</div></div>`;
  const frases=(l,c)=>`<ul class="pt-fr ${c}">${l.map(f=>`<li>${f.t?`<b>T${f.t}</b>`:'<b>·</b>'}<span>${esc(punto(f.hecho||f.txt))}${f.alt?`<em>${esc(f.alt)}</em>`:''}</span></li>`).join('')}</ul>`,punto=t=>t[0].toUpperCase()+t.slice(1)+(/[.。]$/.test(t)?'':'.');
  // Una fila por Pokémon: cifras arriba y, debajo, qué usó
  const veces=(v,u,m)=>v?v===1?u(v):m(v):'',tabla=(l,t)=>{const max=Math.max(1,...l.map(x=>x.pega));return `<div class="box"><h3>${t}</h3><table class="pt-tb"><thead><tr><th scope="col">Pokémon</th><th scope="col">Hizo</th><th scope="col">Recibió</th><th scope="col">KO</th><th scope="col"><abbr title="Turnos en el campo">Turnos</abbr></th></tr></thead>${l.map(x=>`<tbody><tr><th scope="row">${q(x.w,32)}<span data-nt>${esc(n(x.w))}</span></th><td><b>${pt(x.pega)} %</b></td><td>${pt(x.recibe)} %</td><td>${x.ko.length}</td><td>${x.campo}</td></tr><tr class="pt-sub"><td colspan="5"><i style="--w:${Math.round(x.pega/max*100)}%"></i><span data-nt>${esc([x.mo.map(m=>mov(m.k)+(m.n>1?' ×'+m.n:'')).join(', ')||T_`Ninguna acción leída`,veces(x.fallos,v=>T_`${v} fallo`,v=>T_`${v} fallos`),veces(x.parados,v=>T_`${v} ataque bloqueado`,v=>T_`${v} ataques bloqueados`),veces(x.entra,v=>T_`${v} entrada por cambio`,v=>T_`${v} entradas por cambio`),x.cae?T_`debilitado en T${x.cae}`:''].filter(Boolean).join(' · '))}</span></td></tr></tbody>`).join('')}</table></div>`};
  const maxT=Math.max(1,...a.porTurno.flatMap(x=>[x.hace,x.recibe])),pro=a.protes,para=pro.filter(x=>x.q==='para').length,T=a.total;
  const kpi=[['KO hechos y sufridos',`${T.ko} – ${T.caen}`],...(a.inicia.de?[['Ganaste la velocidad',`${a.inicia.si} de ${a.inicia.de}`]]:[]),...(pro.length?[['Protecciones útiles',`${para} de ${pro.length}`]]:[])];
  // Lo que ya sale en las claves o en los turnos decisivos no se repite en la lista de jugadas
  const visto=new Set([...a.claves.map(c=>c.txt),...a.claveT.map(x=>x.alt).filter(Boolean)].filter(Boolean)),repe=f=>visto.has(f.txt)||visto.has(f.alt)||[...visto].some(v=>v.includes(f.hecho));
  const jugadas=[...a.mal.filter(f=>!repe(f)).map(f=>({...f,c:'m'})),...a.bien.map(f=>({...f,c:'b'})),...a.suerte.map(s=>({t:s.t,pre:s.mia?'A favor:':'En contra:',txt:s.txt,c:'s'}))];
  // Ritmo: una columna por turno, arriba lo que quitaste y abajo lo que perdiste
  const PT=new Map(a.porTurno.map(x=>[x.t,x])),VAN=new Map(a.paso.map(x=>[x.t,x.van])),ritmo=Array.from({length:a.ult},(_,i)=>i+1).map(t=>{const x=PT.get(t),k=a.kos.filter(e=>e.t===t),v=VAN.get(t),e=v==null?'':v>.4?'va':v<-.4?'mal':'ig';
   return `<button class="pt-c ${e}${x?'':' sd'}" data-tn="${t}" title="${x?`Turno ${t}: ${pt(x.hace)} % quitado, ${pt(x.recibe)} % recibido`:`Turno ${t}: sin datos`}"><span class="up"><i style="--h:${x?Math.round(x.hace/maxT*100):0}%"></i></span><b>${t}</b><span class="dn"><i style="--h:${x?Math.round(x.recibe/maxT*100):0}%"></i></span><em>${k.map(e=>`<s class="${e.w>9?'b':'m'}"></s>`).join('')}</em></button>`}).join('');
  const pill=(t,c,w,v)=>`<span class="pt-pill ${c}"><small>${t}</small>${w!=null?q(w,26,1):''}<b data-nt>${w!=null?esc(n(w))+' · ':''}${v}</b></span>`;
  const estado=v=>v>.4?['va','por delante']:v<-.4?['mal','por detrás']:['ig','igualada'];
  const lin=x=>{if(x.nota)return `<li class="pt-no${x.sl?' pt-sl':''}">${x.w!=null?q(x.w,24,1):''}<span>${x.w!=null?`<b data-nt>${esc(n(x.w))}</b> `:''}<span data-nt>${esc(x.nota)}</span></span></li>`;
   const d=x.d.map(d=>`<span class="pt-d${d.a===0?' k':''}"><span data-nt>${esc(n(d.w))}</span> <b>${d.a===0?'debilitado':'−'+pt(d.de-d.a)+' %'}</b>${d.a===0?'':` <i>queda ${pt(d.a)} %</i>`}</span>`),y=x.x.map(e=>`<span class="pt-d n"><span data-nt>${esc(n(e.w))}</span> <b>${({p:'lo bloquea con su protección',e:'lo esquiva',n:'no le afecta'})[e.q]}</b></span>`);
   return `<li>${q(x.w,30,1)}<span><span data-nt><b>${esc(n(x.w))}</b> · ${esc(x.txt)}</span>${x.ok?' <em class="pt-ok" title="Movimiento confirmado">✓</em>':''}${x.ded?' <em class="pt-ded">deducido</em>':''}${x.crit?' <em class="pt-ded">crítico</em>':''}${x.falla?' <em class="pt-ded">usado, pero falló</em>':''}<span class="pt-ds">${d.join('')}${y.join('')}</span></span></li>`};
  z.innerHTML=`${at}
  <div class="pt-cab ${p.res||'N'}"><small><span data-nt>${esc(dia(p.ts))}</span>${p.reg?` · <span>Regulación ${V_(esc(p.reg))}</span>`:''}${p.eq?` · <span data-nt>${esc(p.eq)}</span>`:''}</small><h2>${SAL[p.res]}${p.ret?' por retirada':''}</h2><p data-nt>${esc(a.veredicto||a.resumen.join(' '))}</p>
  <div class="pt-pills">${pill('Turnos','',null,a.ult)}${pill('En pie','',null,`${a.quedan} – ${a.quedanR}`)}${a.mvp?pill('Tu MVP','b',a.mvp.w,`${pt(a.mvp.pega)} %${a.mvp.ko.length?` · ${a.mvp.ko.length} KO`:''}`):''}${a.amenaza?pill('Su amenaza','m',a.amenaza.w,`${pt(a.amenaza.pega)} %${a.amenaza.ko.length?` · ${a.amenaza.ko.length} KO`:''}`):''}</div></div>
  ${p.res||CoachModelo.resultado(fi,p).v?'':`<div class="box"><h3>¿Cómo acabó?</h3><p>No se llegó a leer el final.</p><div class="seg" role="group" aria-label="Resultado"><button data-rs="G">Gané</button><button data-rs="P">Perdí</button></div></div>`}
  <div class="seg pt-vis" role="group" aria-label="Antes y después"><button data-vi="antes"><b>Antes</b><small>A quién sacar</small></button><button data-vi="despues"><b>Después</b><small>Qué pasó</small></button></div>
  <div class="pt-vista" data-v="antes">
  <div class="pt-dos2"><div class="box"><h3>Lo que sacaste</h3>${gente(a.yo0,'De salida')}${gente(a.dorso,'Desde el banquillo')}</div><div class="box"><h3>Lo que sacó el rival</h3>${gente(a.riv0,'De salida')}${gente(a.suyos.filter(w=>!a.riv0.includes(w)),'Desde el banquillo')}</div></div>
  ${a.cuatro?`<div class="box"><h3>Elección de los cuatro</h3><p><b class="pt-nota ${a.cuatro.nota}">${{bien:'Buena elección',regular:'Mejorable',mal:'Había un grupo claramente mejor'}[a.cuatro.nota]}</b></p>${a.cuatro.vistos<4?`<p class="mut">Solo ${a.cuatro.vistos===1?'salió 1':'salieron '+a.cuatro.vistos} de tus cuatro; el resto se estima.</p>`:''}<ul class="ul" data-nt>${a.cuatro.razon.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>`:''}
  ${a.plan?`<div class="box pt-plan"><h3>La próxima vez contra este equipo</h3><div class="pt-sal">${gente(a.plan.delante,a.plan.igual?'Repite la salida':'De salida',1)}${gente(a.plan.detras,'Detrás',1)}</div><ul class="ul" data-nt>${a.plan.pasos.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>${a.cambios.length?`<h4>Qué cambiar en tu equipo</h4><ul class="ul" data-nt>${a.cambios.map(c=>`<li>${esc(c.txt)}</li>`).join('')}</ul>`:''}</div>`:`<div class="box"><h3>La próxima vez contra este equipo</h3><p>No se leyó tu equipo completo y falta información para recomendar cuatro. Empieza a grabar antes de elegir a tus Pokémon.</p></div>`}
  <button class="pt-mas8" data-ot="antes">Elegir mis cuatro contra este equipo</button></div>
  <div class="pt-vista" data-v="despues">
  <div class="box pt-marca"><div class="pt-tira-l"><span><small>Daño hecho</small><b>${pt(T.hace)} %</b></span><span><small>Daño recibido</small><b>${pt(T.recibe)} %</b></span></div>
  <div class="pt-tira" aria-hidden="true"><i class="b" style="flex:${Math.max(1,pt(T.hace))}"></i><i class="m" style="flex:${Math.max(1,pt(T.recibe))}"></i></div>
  <dl class="pt-kpi">${kpi.map(([t,v])=>`<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
  ${a.claves.length?`<div class="pt-claves"><h3>Lo que más te ayudará</h3><ol>${a.claves.map(c=>`<li class="${c.tag==='ok'?'ok':''}"><div><b>${esc(c.titulo)}</b><span data-nt>${esc(c.txt)}</span></div></li>`).join('')}</ol></div>`:''}
  <div class="box pt-ritmo"><div class="pt-th"><h3>Ritmo del combate</h3><span class="pt-ley"><span><i class="b"></i>Quitaste</span><span><i class="m"></i>Recibiste</span></span></div><div class="pt-cols">${ritmo}</div><small class="mut">Toca un turno para ver qué pasó.</small></div>
  ${a.claveT.length?`<div><h3>Turnos decisivos</h3><div class="pt-dec">${a.claveT.map(x=>`<div class="${x.dif>0?'b':'m'}"><div class="pt-th"><b>Turno ${x.t}</b><span class="${x.dif>0?'va':'mal'}">${x.dif>0?'ganas ventaja':'pierdes ventaja'}</span></div><ul data-nt>${x.hechos.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>${x.alt&&!a.claves.some(c=>c.txt.includes(x.alt))?`<p><b>Mejor opción:</b> <span data-nt>${esc(x.alt)}</span></p>`:''}
   ${x.op.length?`<details><summary>Opciones de ese turno</summary><div class="pt-op">${x.op.map(o=>`<div><span>${q(o.a,26,1)}<span data-nt>${esc(n(o.a))} →</span> ${q(o.r,26,1)}<span data-nt>${esc(n(o.r))}</span> <i>${pt(o.ps)} % de vida</i></span>${o.b?`<b data-nt class="${o.b.g.lo>=o.ps?'k':''}">${esc(a.mv(o.a,o.b.k))} ${Math.floor(o.b.g.lo)}–${Math.ceil(o.b.g.hi)} %</b>`:'<b>Ningún ataque le afecta</b>'}<small>${o.d?`<span>Su respuesta:</span> <span data-nt>${esc(mov(o.d.k))} ${Math.floor(o.d.g.lo)}–${Math.ceil(o.d.g.hi)} %</span>`:''}</small></div>`).join('')}</div></details>`:''}</div>`).join('')}</div></div>`:''}
  ${jugadas.length?`<div class="pt-jug"><h3>Otras jugadas</h3><div class="pt-ley"><span><i class="m"></i>Mejorable</span><span><i class="b"></i>Acertada</span><span><i class="s"></i>Azar</span></div><ul class="pt-fr">${jugadas.map(f=>`<li class="${f.c}"><b data-nt>${f.t?'T'+f.t:'·'}</b><span>${f.pre?`<span>${f.pre}</span> `:''}<span data-nt>${esc(punto(f.hecho||f.txt))}</span>${f.alt?`<em data-nt>${esc(f.alt)}</em>`:''}</span></li>`).join('')}</ul></div>`:''}
  <details class="pt-tt"><summary><h3>Cifras por Pokémon</h3></summary><div class="pt-dos2">${tabla(a.cifras.yo,'Tu equipo')}${tabla(a.cifras.riv,'Equipo rival')}</div></details>
  <button class="lk" id="pt-3d">Ver esta partida en 3D</button>
  <details class="pt-tt" id="pt-tt"><summary><h3>Turno a turno</h3></summary><div class="pt-turnos">${a.paso.map(t=>{const e=t.t?estado(t.van):null;return `<div class="pt-t" data-t="${t.t}"><div class="pt-th"><b>${t.t?'Turno '+t.t:'Al empezar'}</b>${e?`<span class="${e[0]}">${e[1]}</span>`:''}</div><ul>${t.l.map(lin).join('')}</ul></div>`}).join('')}</div></details>
  <button class="pt-mas8" data-ot="despues">Contar el combate a la IA</button></div>
  <div id="pt-ex"></div>
  <p class="mut pt-fia"><span data-nt>${a.fiable.map(esc).join(' · ')}</span>${p.vi?' · <span>leída de una grabación</span>':''}<span data-nt>. </span><span>Los porcentajes son de la vida total.</span></p>
  <div class="pt-acc"><button class="go" id="pt-m">Pasar esta partida a otro dispositivo</button><button class="lk" id="pt-b">Borrar esta partida</button></div><div id="pt-qr"></div>`;extras($('#pt-ex'),fi);
  const vista=v=>{z.querySelectorAll('[data-vi]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vi===v));z.querySelectorAll('.pt-vista').forEach(d=>d.hidden=d.dataset.v!==v)};vista('despues');
  z.querySelectorAll('[data-vi]').forEach(b=>b.onclick=()=>vista(b.dataset.vi));
  z.querySelectorAll('[data-tn]').forEach(b=>b.onclick=()=>{const d=$('#pt-tt'),t=$(`.pt-t[data-t="${b.dataset.tn}"]`);d.open=true;if(!t)return toast('De ese turno no se leyó ninguna acción');z.querySelectorAll('.pt-t.ve').forEach(x=>x.classList.remove('ve'));t.classList.add('ve');t.scrollIntoView({block:'center',behavior:'smooth'})});z.querySelectorAll('[data-ot]').forEach(b=>b.onclick=()=>otra(b.dataset.ot,p));
  z.querySelectorAll('[data-rs]').forEach(b=>b.onclick=async()=>{fi=await Almacen.cambia(fi.id,f=>{f.corr=[...(f.corr||[]),{c:'res',ts:Date.now(),v:b.dataset.rs,de:p.res}]});const q=ve(fi);apunta(q);detalle(q);scrollTo(0,0)});
  $('#pt-m').onclick=async()=>{const c=$('#pt-qr');try{const u=BASE+'#'+await Partidas.enlace([p]),svg=qrSvg([BASE+'#',...await Partidas.qr(p)]);c.innerHTML=`<div class="box pt-caja" role="group" aria-label="Análisis de mi partida"><div class="pt-cod">${svg}</div><div><h3>Ábrela en el móvil</h3><p>Apunta al código con la cámara del móvil y toca el enlace. El análisis se guarda en el navegador que se abra.</p><button id="pt-l">Enviar el enlace</button></div></div>`;$('#pt-l').onclick=()=>comparte($('.pt-caja').getAttribute('aria-label'),u);c.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){console.error(e);c.innerHTML='<p class="err">Este navegador no puede crear el código. Actualízalo y prueba otra vez.</p>'}};
  $('#pt-3d').onclick=e=>{const b=e.currentTarget;b.disabled=true;import('./combate3d/partida.js').then(m=>{if(!m.abre(p,j3))toast('De esta partida no se leyó ningún ataque')},()=>toast('No se ha podido abrir. Revisa tu conexión.')).finally(()=>b.disabled=false)};
  pie(p)
 }
 function pie(p){$('#pt-at').onclick=()=>abre('');$('#pt-b').onclick=()=>pregunta('¿Borrar esta partida?','Borrar',async()=>{await Partidas.borra(p.id);quita(p.id);abre('')})}
}
