// Importar un equipo desde una captura: elegir la imagen, leerla y revisar lo leído antes de guardar. La imagen no sale del navegador.
const ImagenEquipo=(()=>{
 const IDIOMAS=[['','Automático'],['es','Español'],['en','English'],['pt-BR','Português (Brasil)'],['fr','Français'],['de','Deutsch'],['it','Italiano'],['ja','日本語'],['ko','한국어'],['zh-TW','中文']];
 const FALLO={imagen:['No se puede abrir esa imagen','Prueba con una captura en PNG o JPG.'],sinequipo:['No veo un equipo en esa imagen','Tiene que verse la pantalla con las seis fichas moradas. Si está muy recortada, prueba con la captura entera.'],solostats:['Falta la pestaña de movimientos','Esa captura es la de estadísticas. Añade también la de «Movimientos y más».'],sinstats:['Esa no es la pestaña de estadísticas','Elige la captura donde se ven los puntos de cada Pokémon.'],otro:['Esa captura es de otro equipo','Sus Pokémon no son los de la captura de movimientos.'],pequena:['La imagen es demasiado pequeña','No se distinguen las letras. Usa la captura original, sin reducirla.'],borrosa:['La imagen se ve borrosa','No se distinguen las letras. Usa la captura original o elige el idioma a mano.'],red:['No se ha podido cargar el lector','Hace falta internet la primera vez. Prueba otra vez.']};
 // Un dibujo de cada pestaña, para saber cuál es cuál
 const ejemplo=st=>`<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" rx="6" fill="#fbe9c6"/><rect x="50" y="8" width="60" height="7" rx="3.500" fill="#98a0dc"/><rect x="${st?80:50}" y="8" width="30" height="7" rx="3.500" fill="#a5db1d"/>${[0,1,2,3,4,5].map(n=>{const x=16+n%2*66,y=21+(n>>1)*22;return `<g transform="translate(${x} ${y})"><rect width="62" height="19" rx="2.500" fill="#7d69be"/><rect width="36" height="5.500" rx="2" fill="#5b49a8"/><circle cx="4" cy="3" r="2.500" fill="#f5b04a"/><rect x="9" y="2" width="15" height="1.800" fill="#fff"/>${st?[0,1,2].map(k=>`<g fill="#fff"><rect x="4" y="${7.5+k*3.6}" width="10" height="1.500"/><rect x="33" y="${7.5+k*3.6}" width="10" height="1.500"/></g><rect x="19" y="${7.5+k*3.6}" width="9" height="1.500" fill="#f09020"/><rect x="48" y="${7.5+k*3.6}" width="9" height="1.500" fill="#f09020"/>`).join(''):`<g fill="#fff"><rect x="9" y="8" width="13" height="1.600"/><rect x="9" y="12.500" width="16" height="1.600"/>${[0,1,2,3].map(k=>`<rect x="43" y="${2.4+k*4.1}" width="14" height="1.600"/>`).join('')}</g>${[0,1,2,3].map(k=>`<rect x="38.500" y="${1.9+k*4.1}" width="2.600" height="2.600" rx=".6" fill="${['#e62829','#3fa129','#2980ef','#ff8000'][k]}"/>`).join('')}`}</g>`}).join('')}</svg>`;

 function abre(K){
  const {$,$$,D,P,KE,NT,esc,V_,tr,fx,imO,nk,nomx,obj,hab,mov,ntx,ntOrden,limpio,elige,opMon,opObj,opMov}=K,d=$('#dlg'),z=$('#dl');
  let E=null,idioma='',imagenes=[],control=null,letras={},I=null,vivo=true,enEditor=false,alto=0;
  // Al cerrar se para la lectura y se suelta la memoria del lector. El editor de puntos usa el mismo cuadro: ese cierre no cuenta
  const cierra=()=>{if(enEditor){enEditor=false;pinta();d.scrollTop=alto;return}vivo=false;control?.abort();sueltaLetras();d.removeEventListener('close',cierra);document.removeEventListener('paste',pega);imagenes=[];E=null};
  const sueltaLetras=()=>{for(const w of Object.values(letras))w.then(w=>w.terminate()).catch(()=>{});letras={}};
  const pega=e=>{if(!d.open||!vivo||control||enEditor)return;const f=[...e.clipboardData?.files||[]].filter(f=>f.type.startsWith('image/'));if(f.length){e.preventDefault();recibe(f)}};
  d.addEventListener('close',cierra);document.addEventListener('paste',pega);
  const muestra=html=>{z.innerHTML=html;if(!d.open)d.showModal()};
  const cab=(t,extra='')=>`<div class="hd"><div class="row"><h3 class="x">${t}</h3>${extra}<button id="im-c">Cerrar</button></div></div>`;

  async function texto(c,l,suelta){
   const w=await(letras[l]??=(async()=>{const w=await K.lectorLetras(l==='num'||l==='id'?'eng':l);await w.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:l==='num'?'0123456789':''});return w})().catch(e=>{delete letras[l];throw e?.name==='AbortError'?e:Error('red')}));
   control?.signal.throwIfAborted();if(!suelta)return (await w.recognize(c)).data.text;
   await w.setParameters({tessedit_pageseg_mode:'13'});try{return (await w.recognize(c)).data.text}finally{await w.setParameters({tessedit_pageseg_mode:'7'})}
  }
  // Los nombres en todos los idiomas del juego. El español sale de los datos originales, porque la página cambia los suyos al idioma elegido
  async function nombres(){
   if(I)return I;const j=u=>fetch(u).then(r=>{if(!r.ok)throw Error('red');return r.json()},()=>{throw Error('red')}),L=['pt-BR','en','fr','de','it','ja','ko','zh-TW'];
   const [datos,...t]=await Promise.all([j('juego/datos.json'),...L.map(l=>j('juego/nombres-'+l+'.json'))]);
   return I=ImagenDatos.crea({D:datos,T:Object.fromEntries(L.map((l,i)=>[l,t[i]])),NT})
  }

  // ---------- 1. Elegir la imagen ----------
  function inicio(error){
   const guia=({
    es:'De frente, cerca y sin reflejos. Encuadra las seis fichas. Haz una foto de movimientos y otra de estadísticas.',
    en:'Get close, straight on, without glare. Frame all six cards. Take one photo of moves and one of stats.',
    fr:'De près, de face et sans reflets, cadre les six fiches. Prends une photo des capacités et une des stats.',
    it:'Da vicino, di fronte e senza riflessi, inquadra tutte e sei le schede. Fotografa prima le mosse e poi le statistiche.',
    de:'Von vorn, nah und ohne Spiegelungen. Alle sechs Karten ins Bild nehmen. Fotografiere Attacken und Statuswerte getrennt.',
    pt:'De perto, de frente e sem reflexos, enquadre as seis fichas. Tire uma foto dos golpes e outra dos atributos.',
    ja:'反射を避け、正面から近づいて6匹分を枠に入れます。技と能力の画面を1枚ずつ撮ってください。',
    ko:'빛 반사를 피해 정면에서 가까이 6마리를 모두 담으세요. 기술과 능력치 화면을 한 장씩 찍으세요.',
    zh:'靠近螢幕正面，避開反光，將六隻都放進框內。招式和能力值畫面各拍一張。'
   })[document.documentElement.lang.slice(0,2)];
   muestra(`${cab('Importar desde una imagen')}<div class="impIm">
   ${error?`<div class="box avisoIm" role="alert"><b>${error[0]}</b><p>${error[1]}</p></div>`:''}
   <div class="sueltaIm" id="im-s"><div data-nt class="row"><svg aria-hidden="true" width="72" height="48" viewBox="0 0 72 48" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 14V2H16M56 2H70V14M70 34V46H56M16 46H2V34"/>${Array.from({length:6},(_,i)=>'<rect x="'+(8+i%2*29)+'" y="'+(7+12*(i>>1))+'" width="26" height="9" rx="2" fill="#8972cc" stroke="none"/>').join('')}</svg><span class="x">${guia||'De frente, cerca y sin reflejos.'}</span></div>
   <p>Sube la captura de la pantalla de replicar equipo, en cualquier idioma del juego. Puedes elegir una o dos.</p><label class="bt go">Elegir imagen<input type="file" id="im-f" accept="image/*" multiple></label><small class="soloRaton">También puedes arrastrarla aquí o pegarla con Ctrl+V.</small></div>
   <div class="ejIm"><figure>${ejemplo(0)}<figcaption><b>Movimientos y más</b><small>Obligatoria</small></figcaption></figure><figure>${ejemplo(1)}<figcaption><b>Estadísticas</b><small>Opcional: puntos y naturaleza</small></figcaption></figure></div>
   <label>Idioma de la captura<select id="im-l">${opciones()}</select></label>
   <details class="box"><summary>¿Está en un post de X?</summary><p>X no deja que otras webs lean sus posts. Abre el post, guarda la imagen y súbela aquí.</p><label>Enlace del post<input id="im-x" inputmode="url" autocomplete="off" placeholder="https://x.com/…/status/…"></label><div id="im-xr" role="status"></div></details>
   <small class="privIm">La imagen se lee en tu dispositivo. No se envía ni se guarda en ningún sitio.</small></div>`);
   $('#im-c').onclick=()=>d.close();$('#im-f').onchange=e=>{const f=[...e.target.files];if(f.length)recibe(f)};$('#im-l').onchange=e=>idioma=e.target.value;
   const s=$('#im-s');s.ondragover=e=>{e.preventDefault();s.classList.add('encima')};s.ondragleave=e=>{if(!s.contains(e.relatedTarget))s.classList.remove('encima')};
   s.ondrop=e=>{e.preventDefault();s.classList.remove('encima');const f=[...e.dataTransfer.files].filter(f=>f.type.startsWith('image/'));if(f.length)recibe(f)};
   $('#im-x').oninput=e=>{const v=e.target.value.trim(),n=ImagenDatos.enlaceX(v);$('#im-xr').innerHTML=n?`<a class="bt" href="https://x.com/i/status/${n}" target="_blank" rel="noopener noreferrer">Abrir el post</a>`:v?'<p class="err">Ese enlace no es de un post de X.</p>':''};
   d.scrollTop=0
  }
  const opciones=()=>IDIOMAS.map(([k,n])=>`<option value="${k}"${k===idioma?' selected':''}${k?' data-nt':''}>${n}</option>`).join('');
  // Con la captura de movimientos ya leída, la que se añade solo puede ser la otra pestaña
  async function recibe(f){
   const nuevas=[];try{for(const x of f.slice(0,2))nuevas.push(await ImagenLector.abre(x))}catch{return E?(K.toast(FALLO.imagen[0]),pinta()):inicio(FALLO.imagen)}
   if(!vivo)return;E?lee(nuevas,E):lee([...imagenes,...nuevas].slice(-2))
  }

  // ---------- 2. Leer ----------
  // Si se cancela o falla con un equipo ya en revisión, se vuelve a él tal como estaba
  async function lee(im,previo=null){
   const guardada=E;if(!previo)E=null;
   const c=control=new AbortController,m=document.createElement('canvas'),q=Math.min(1,560/im[0].width);m.width=im[0].width*q;m.height=im[0].height*q;m.getContext('2d').drawImage(im[0],0,0,m.width,m.height);
   muestra(`${cab('Leyendo el equipo')}<div class="impIm leeIm"><p id="im-t" role="status">Preparando el lector…</p><progress id="im-p" max="100" value="3"></progress><small>La primera vez se descarga el lector y tarda un poco más.</small><button id="im-n">Cancelar</button></div>`);
   m.setAttribute('aria-hidden','true');$('.leeIm',z).prepend(m);$('#im-c').onclick=()=>d.close();$('#im-n').onclick=()=>c.abort();
   const paso=({paso,n,total})=>{const t=$('#im-t');if(!t)return;t.textContent=paso==='idioma'?'Buscando el idioma…':paso==='repaso'?'Repasando lo que no se ve claro…':paso==='movs'?`Leyendo ficha ${n} de 6`:`Leyendo estadísticas ${n} de 6`;$('#im-p').value=paso==='idioma'?12:paso==='repaso'?92:20+70*((total>6&&paso==='stats'?6:0)+n-1)/total};
   let error=null;
   try{
    const datos=await nombres();c.signal.throwIfAborted();
    const r=await ImagenLector.equipo({imagenes:im,I:datos,texto,idioma:previo?previo.idioma:idioma||null,avisa:paso,señal:c.signal,previas:previo?.fichas});
    if(!vivo)return;
    if(previo){if(!r.fichas.some(f=>f.stats))throw Error('otro');r.fichas.forEach((f,i)=>{if(f.stats)ponPuntos(previo.fichas[i],f)});previo.stats=r.stats;previo.hayStats=true;previo.id||=r.id}
    else{if(r.hayStats&&!r.fichas.some(f=>f.stats)){r.hayStats=false;r.stats=null;K.toast(FALLO.otro[0])}E={...r,id:K.limpiaId(K.codigo)||r.id,idLeido:!K.codigo&&!!r.id};E.fichas.forEach(f=>{f.ok={};if(f.stats)ponPuntos(f,f)})}
    if(!E.fichas.some(f=>f.s)){E=null;error=FALLO.borrosa}
    else imagenes=[...new Set([E.movs.c,E.stats?.c])].filter(Boolean)
   }catch(e){if(!vivo)return;if(!c.signal.aborted){if(!FALLO[e?.message])console.error(e);error=FALLO[e?.message]||['No se ha podido leer la imagen','Prueba otra vez o usa otra captura.']}}
   finally{if(control===c)control=null}
   if(!vivo)return;if(!E&&guardada){E=guardada;idioma=E.idioma}
   if(E){if(error)K.toast(error[0]);pinta()}else{imagenes=error===FALLO.solostats?im:[];inicio(error)}
  }
  // p y n quedan en la ficha; las dudas de los puntos se juntan en una sola
  function ponPuntos(f,r){const q=r.puntos;f.stats=r.stats;f.sug=f.sug?.filter(k=>k!=='p'&&k!=='n');f.p=q?.p?q.p.map(v=>v??0):null;f.n=q?.n||'';f.dudas=f.dudas.filter(k=>k!=='p'&&k!=='n');if(q?.dudas.some(k=>k[0]==='p')||r.dudas.includes('stats'))f.dudas.push('p');if(q?.n&&q.dudas.includes('n'))f.dudas.push('n');f.dudas=f.dudas.filter(k=>k!=='stats')}

  // ---------- 3. Revisar ----------
  const CLAVES=['s','i','a','n','m0','m1','m2','m3','p'],valor=(f,k)=>k[0]==='m'?f.m[k[1]]:f[k];
  const noTiene=(f,k)=>k[0]==='m'&&!f.m[k[1]]&&!!f.s&&f.m.filter(Boolean).length>=P[f.s].m.length;
  const estado=(f,k)=>f.sug?.includes(k)?'sug':k==='i'&&f.sinObjeto||noTiene(f,k)?'':!valor(f,k)?'falta':f.dudas.includes(k)?'duda':'';
  const texto1=(f,k)=>{const v=valor(f,k);if(k==='i'&&f.sinObjeto)return tr('Sin objeto');if(!v)return tr({s:'Elegir Pokémon',i:'Falta el objeto',a:'Falta la habilidad',n:'Falta la naturaleza',p:'Faltan los puntos'}[k]||'Falta el movimiento');
   return k==='s'?nomx({s:v,i:f.i}):k==='i'?obj(v):k==='a'?hab(v):k==='n'?ntx(v):k==='p'?v.map((n,i)=>n?n+' '+KE[i]:'').filter(Boolean).join(' · ')||'0':mov(v)};
  const NOMBRE={s:'Pokémon',i:'Objeto',a:'Habilidad',n:'Naturaleza',p:'Puntos'};
  function pinta(){
   if(!E||!vivo)return;const t=d.open?d.scrollTop:0,hay=E.fichas.filter(f=>f.s).length,cuenta=q=>E.fichas.reduce((a,f)=>a+CLAVES.filter(k=>(k!=='n'&&k!=='p'||E.hayStats)&&(f.s||k==='s')&&estado(f,k)===q).length,0),du=cuenta('duda'),fa=cuenta('falta');
   const pocos=E.fichas.some(f=>f.s&&!f.p||f.s&&!f.n);
   muestra(`${cab('Revisa el equipo')}<div class="impIm"><p role="status" class="resIm">${du||fa?[du&&`<span class="duda">${du===1?'1 dato dudoso':du+' datos dudosos'}</span>`,fa&&`<span class="falta">${fa===1?'1 dato sin leer':fa+' datos sin leer'}</span>`].filter(Boolean).join(' ')+' <span>Toca cualquier dato para cambiarlo.</span>':`<span class="bien">${E.hayStats?'Todo leído':'Movimientos leídos'}</span> <span>Compáralo con la imagen y guarda.</span>`}</p>
   ${!E.hayStats?`<div class="box statsIm"><b>Falta la pestaña de estadísticas</b><p>Sin ella no se saben los puntos ni la naturaleza.</p><div class="row"><label class="bt">Añadir esa captura<input type="file" id="im-f2" accept="image/*"></label>${pocos?'<button id="im-sug">Usar sugerencias</button>':''}</div></div>`:pocos?'<div class="box statsIm"><p>Hay puntos o naturalezas sin leer.</p><button id="im-sug">Usar sugerencias</button></div>':''}
   <div class="fichasIm">${E.fichas.map((f,n)=>`<article class="fichaIm" data-n="${n}">
    <div class="fotoIm"></div>
    <div class="cabIm">${dato(f,'s',f.s?fx({s:f.s,i:f.i},40):'')}${f.s&&CLAVES.some(k=>estado(f,k)==='duda')?'<button class="lk" data-bien>Está bien</button>':''}</div>
    ${f.s?`<div class="datosIm">${dato(f,'i',f.i?imO(f.i):'')}${dato(f,'a')}${dato(f,'n')}</div><div class="datosIm dosIm">${[0,1,2,3].filter(i=>!noTiene(f,'m'+i)).map(i=>dato(f,'m'+i)).join('')}</div>${dato(f,'p')}`:''}</article>`).join('')}</div>
   <div class="grid"><label>ID del equipo<input id="im-id" data-nt autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14" value="${esc(E.id||'')}" placeholder="ABCDE12345"${E.idLeido?' class="duda"':''}><small>${E.idLeido?'Compáralo con la imagen: es fácil confundir letras y números.':'Opcional: 10 letras y números.'}</small></label>
   <label>Idioma de la captura<select id="im-l">${IDIOMAS.slice(1).map(([k,n])=>`<option value="${k}" data-nt${k===E.idioma?' selected':''}>${n}</option>`).join('')}</select><small>Si los nombres no cuadran, elige otro y se lee de nuevo.</small></label></div>
   <div class="pieIm"><button id="im-o">Otra imagen</button><button class="go" id="im-g"${hay?'':' disabled'}>${hay===6?'Guardar equipo':`Guardar equipo con ${hay} Pokémon`}</button></div></div>`);
   $('#im-c').onclick=()=>d.close();
   $$('.fotoIm',z).forEach((c,n)=>{const f=E.fichas[n],pon=(P,m)=>{const x=P.fotos?.[m]||((P.fotos??={})[m]=ImagenLector.recorte(P,m));x.setAttribute('role','img');x.setAttribute('aria-label',tr('Lo que se ve en la imagen'));c.append(x)};pon(E.movs,f.leido.n);if(E.stats&&f.stats)pon(E.stats,f.stats.n)});
   $$('[data-k]',z).forEach(b=>b.onclick=()=>cambia(+b.closest('[data-n]').dataset.n,b.dataset.k));
   $$('[data-bien]',z).forEach(b=>b.onclick=()=>{E.fichas[b.closest('[data-n]').dataset.n].dudas=[];pinta()});
   if($('#im-f2'))$('#im-f2').onchange=e=>{if(e.target.files[0])recibe([e.target.files[0]])};
   if($('#im-sug'))$('#im-sug').onclick=sugiere;
   $('#im-id').oninput=e=>{E.id=e.target.value;E.idLeido=false;e.target.classList.remove('duda')};
   $('#im-l').onchange=e=>{idioma=e.target.value;lee(imagenes)};
   $('#im-o').onclick=()=>{E=null;imagenes=[];idioma='';inicio()};$('#im-g').onclick=guarda;d.scrollTop=t
  }
  const dato=(f,k,icono='')=>{const e=estado(f,k),n=NOMBRE[k]||'Movimiento';return `<button class="datoIm ${e}" data-k="${k}" aria-label="${esc(tr(n)+': '+texto1(f,k)+(e==='duda'?', '+tr('dudoso'):e==='sug'?', '+tr('sugerencia'):''))}">${icono}<span data-nt>${e==='sug'?'≈ ':''}${esc(texto1(f,k))}</span></button>`};
  const visto=(f,k)=>{f.dudas=f.dudas.filter(x=>x!==k);if(f.sug)f.sug=f.sug.filter(x=>x!==k)};
  function cambia(n,k){
   const f=E.fichas[n],otros=(f.otros?.[k]||[]),vale=v=>{if(k[0]==='m')f.m[k[1]]=v;else f[k]=v;visto(f,k);pinta()};
   // Lo que más se parece a lo leído va primero
   const antes=(ops,v)=>{const l=[v,...otros].filter((x,i,a)=>x&&a.indexOf(x)===i).map(x=>ops.find(o=>o.v===x)).filter(Boolean);return l.length?[...l.map(o=>({...o,g:'Lo más parecido'})),...ops.map(o=>({...o,g:o.g||'Todos'}))]:ops};
   // Con otro Pokémon, lo leído se vuelve a interpretar para él
   if(k==='s')return elige('Pokémon',antes(opMon(),f.s),s=>{
    if(s!==f.s){const r=I.ficha(f.leido,E.idioma,s);Object.assign(f,{s,a:r.a,i:r.i,m:r.m,sinObjeto:false,sug:null,dudas:r.dudas,otros:r.otros});if(f.stats)ponPuntos(f,{puntos:I.puntos(s,f.stats),stats:f.stats});else{f.p=null;f.n=''}}
    visto(f,'s');pinta()});
   if(k==='i')return elige('Objeto',antes(opObj(f.s),f.i),i=>{f.sinObjeto=!i;vale(i)});
   if(k==='a')return elige('Habilidad',antes(P[f.s].a.map(a=>({v:a,k:nk(hab(a),D.abil[a].n),h:`<span><b data-nt>${esc(hab(a))}</b><small data-nt>${esc(D.abil[a].d||'')}</small></span>`})),f.a),vale);
   if(k==='n')return elige('Naturaleza',ntOrden().map(x=>({v:x,k:nk(ntx(x),x),h:`<span data-nt>${esc(ntx(x))}</span>`})),vale);
   if(k[0]==='m')return elige('Movimiento',antes(opMov(f.s).filter(o=>o.v===f.m[k[1]]||!f.m.includes(o.v)),f.m[k[1]]),vale);
   // Los puntos se cambian con el editor de siempre. Al volver, sigue la revisión
   const base=aSet(f);enEditor=true;alto=d.scrollTop;
   K.editor(base,y=>{
    const b=limpio(base),pon=(c,v)=>{f[c]=v;visto(f,c)};
    if(y.s!==f.s){Object.assign(f,{s:y.s,dudas:[],sug:null,otros:{},sinObjeto:!y.i,m:[...y.m],i:y.i,a:y.a,n:y.n,p:y.p});return}
    for(const c of ['i','a','n'])if(!y.sc?.includes(c)&&(y[c]!==b[c]||b.sc?.includes(c)))pon(c,y[c]);
    if(f.i)f.sinObjeto=false;y.m.forEach((m,j)=>{if(m!==f.m[j]){f.m[j]=m;visto(f,'m'+j)}});if(y.p.some(Boolean))pon('p',y.p)
   },null,1,1)
  }
  const aSet=f=>({s:f.s,i:f.i||'',a:f.a||'',n:f.n||'',m:[...f.m],p:f.p||[0,0,0,0,0,0],...(!f.i&&!f.sinObjeto?{sc:'i'}:{})});
  // Lo más usado, solo en puntos y naturaleza, y siempre señalado
  function sugiere(){for(const f of E.fichas){if(!f.s||f.p&&f.n)continue;const y=K.completaSet({...aSet(f),sc:'',a:f.a||P[f.s].a[0]});f.sug??=[];if(!f.n){f.n=y.n;f.sug.push('n')}if(!f.p){f.p=y.p;f.sug.push('p')}}pinta()}
  function guarda(){
   const L=E.fichas.filter(f=>f.s),id=K.limpiaId(E.id),rep=L.find((f,i)=>L.some((g,j)=>j<i&&g.s===f.s));
   if(rep)return K.toast('Hay un Pokémon repetido. Cámbialo antes de guardar.');
   if(id&&id.length!==10){$('#im-id').focus();return K.toast('El ID tiene 10 letras y números. Corrígelo o déjalo vacío.')}
   if(L.some(f=>f.p&&f.p.reduce((a,b)=>a+b,0)>66))return K.toast('Hay un Pokémon con más de 66 puntos. Corrígelo antes de guardar.');
   const sug=Object.fromEntries(L.filter(f=>f.sug?.length).map(f=>[f.s,f.sug.map(k=>K.FALTA[k])])),extra={...(id?{codigo:id}:{}),...(Object.keys(sug).length?{sug}:{})};
   d.close();K.nuevoEq(id?'Equipo '+id:'Equipo importado',L.map(aSet),null,false,extra);K.toast('Equipo guardado')
  }
  K.archivos?.length?recibe([...K.archivos]):inicio()
 }
 return {abre}
})();
globalThis.ImagenEquipo=ImagenEquipo;
