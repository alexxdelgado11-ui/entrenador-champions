// El enlace de OBS lleva una copia inicial para que la escena también funcione sin conexión al mando.
function panelDirecto({root,elegido4,opMon,elige,nom,legal,listaMov,teams,cur,golpe,mov,nomx,fx,esc,reg,descodifica,codifica,estado}){
 const get=id=>root.querySelector('#'+id);
 const params=new URLSearchParams(location.hash.split('?')[1]);
 const obs=params.has('obs'),mando=params.has('mando'),host=!obs&&!mando;
 const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 const sala=host?key():params.get('sala'),clave=host?key():params.get('mando');
 const valido=x=>/^[a-f0-9]{32}$/.test(x||'');
 let base=Math.max(0,teams.indexOf(cur)),partida={ranked:false,a:0,b:0,i:0,j:0,ms:0,inicio:0};
 let lado=[teams[base],teams[base===0?1:0]||teams[0]],vertical=params.has('vertical');
 const paquete=()=>({...partida,e:lado.map(t=>codifica({name:'',mons:t.mons})),reg});
 function leer(p){
  if(p?.reg!==reg||p.e?.length!==2||!['a','b','i','j','ms','inicio'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=0)||p.a>2||p.b>2||p.a+p.b>3)return false;
  const par=p.e.map(descodifica);
  if(!par[0]?.mons[p.i]||!par[1]?.mons[p.j])return false;
  lado=par;partida=p;return true
 }
 if(host?!lado[0]:!valido(sala)||!leerSeguro()){
  root.innerHTML='<p>Faltan equipos de esta regulación. Vuelve a Para directos y genera un enlace nuevo.</p><a href="#inicio">Inicio</a>';return
 }
 function leerSeguro(){try{return leer(JSON.parse(params.get('p')))}catch{return false}}
 const opciones=idx=>[false,true].map(ejemplo=>{
  const items=teams.map((t,i)=>!!t.ejemplo===ejemplo?`<option value="${i}" ${t===lado[idx]?'selected':''}>${esc(t.name)}</option>`:'').join('');
  return items?`<optgroup label="${ejemplo?'Ejemplos del catálogo':'Mis equipos guardados'}">${items}</optgroup>`:''
 }).join('');
 const botonera=`<div class="dir-acciones"><button id="sumaA">+1 Mi equipo</button><button id="sumaB">+1 Rival</button><button id="deshacer">Deshacer punto</button><button id="reloj" class="go">Iniciar reloj</button><button id="cero">Reiniciar reloj</button><button id="serie">Nueva serie</button></div>`;
 root.innerHTML=`${host?'<div class="row"><a class="bt" href="#inicio">Inicio</a><h2 class="x">Para directos</h2><button id="amplia">Modo directo</button></div><p>Primero <a href="#equipo">crea tu equipo con tus movimientos reales</a>. Elígelo abajo antes de activar OBS. Sin equipo guardado verás un ejemplo. Toca una canica para ver el daño o corregirla.</p>':''}
 <div id="escena"><div id="duelo"></div></div>
 ${obs?'':`<div id="mesa" class="box">${host?`<div class="grid"><label>Mi equipo<select id="equipoA">${opciones(0)}</select></label><label>Rival<select id="equipoB">${opciones(1)}</select></label></div>`:''}
 <div id="correcciones" class="corregir"></div>
 ${host?'<label>Partida<select id="modoSerie"><option>Bo3 · Al mejor de tres</option><option>Ranked · Sin marcador</option></select></label>':''}
 <p id="reglas"></p>${botonera}
 <small>Daño estimado con los sets disponibles, sin clima ni ayudas. «Estado» no quita PS directamente.</small>
 <p id="conexion" role="status"></p></div>`}
 ${host?`<details class="box"><summary>Leer la partida desde OBS · En pruebas</summary>
 <div class="lector"><p>Abre en OBS el proyector de la fuente del juego. Comparte solo esa ventana, sin el panel. El lector descarga el motor de texto y analiza la imagen en tu navegador, sin audio.</p>
 <p>En la selección, muestra los seis nombres por lado. Si solo hay dibujos o apodos, elige el equipo a mano. Los movimientos del rival se estiman hasta leer un mensaje como «Pikachu usó…».</p>
 <label><input id="invertir" type="checkbox"> Mi equipo sale a la derecha</label>
 <button id="capturar">Leer ventana de OBS</button><video muted playsinline hidden id="lectura"></video><p role="status" id="avisoLectura"></p></div></details>
 <div class="box" id="config">
 <h3>Usarlo en OBS</h3>
 <label>Formato<select id="forma"><option>Horizontal · 16:9</option><option>Vertical · 9:16</option></select></label>
 <ol class="ul"><li>Deja esta pestaña abierta en el ordenador. Pulsa «Conectar OBS y móvil» para actualizar en vivo y copia el enlace de OBS.</li><li>En OBS, ve a Fuentes → + → Navegador. Ponle un nombre y pulsa Aceptar.</li><li>Pega el enlace en URL. En ancho y alto escribe <b id="medidas"></b>. Pulsa Aceptar y coloca la fuente encima del juego.</li></ol>
 <p>El centro es transparente para que se vea el juego. El enlace incluye los sets de ambos equipos. Úsalo solo en tu OBS.</p>
 <div class="row"><button id="copiarObs" class="go">Copiar enlace de OBS</button><a id="verObs" target="_blank" rel="noopener" class="bt">Ver panel</a></div>
 <h3>Control desde el móvil</h3><p>Activa la conexión, copia el enlace privado y ábrelo en tu móvil. Podrás cambiar puntos, reloj y Pokémon. No enseñes el enlace en directo.</p>
 <button id="activar">Conectar OBS y móvil</button><div class="row" id="movil" hidden><button id="copiarMando">Copiar enlace del mando</button><a class="bt" id="probarMando" target="_blank" rel="noopener">Probar mando</a></div>
 <small>Usamos PeerJS para conectar dispositivos. Si la red lo impide, usa Modo directo en el ordenador. Al recargar el controlador, renueva los enlaces.</small>
 <p id="mensaje" role="status"></p><input id="manual" readonly hidden aria-label="Enlace para copiar">
 </div>
 <details class="box"><summary>¿Qué es el BattlePanel japonés?</summary>
 <p>BattlePanel de AcceleraTor lee la captura del juego en OBS para mostrar un combate individual, registrar jugadas y estimar daños. Necesitas un ordenador y una capturadora.</p>
 <ol class="ul"><li>Conecta la consola a la capturadora y añádela en OBS como dispositivo de captura de vídeo.</li><li>Abre la <a href="https://pokevision.pages.dev/accelerator" target="_blank" rel="noopener">web original de AcceleraTor</a>. Descarga la versión para tu ordenador y sigue la guía de instalación de tu sistema.</li><li>En OBS abre el engranaje de Cámara virtual. Elige «Fuente», selecciona la capturadora y pulsa «Iniciar cámara virtual». En BattlePanel selecciona esa cámara.</li>
 <li>En 構築 (Equipos), pulsa 構築を追加 (Añadir). Arrastra dos capturas de tu equipo, una de habilidades y otra de estadísticas. Revisa las casillas naranjas y pulsa 保存 (Guardar).</li>
 <li>En el apartado OBS de BattlePanel, pulsa コピー (Copiar). En OBS Studio añade una fuente Navegador de 1920 × 1080 y pega la URL. Ponla encima del juego.</li>
 <li>En BattlePanel pulsa 開始 (Iniciar) y comprueba la vista previa. <a href="https://pokevision.pages.dev/accelerator/guide" target="_blank" rel="noopener">Ver la guía del autor con imágenes</a>.</li></ol>
 <p>Nuestro panel permite elegir equipos y leer nombres visibles en una ventana compartida.</p></details>
 <button id="salirGrande">Salir del modo directo</button>`:''}`;
 const duelo=get('duelo'),escena=get('escena');
 document.documentElement.classList.toggle('solo-obs',obs);
 if(mando)document.documentElement.classList.add('solo-mando');
 const elapsed=()=>partida.ms+(partida.inicio?Math.max(0,Date.now()-partida.inicio):0);
 function tick(){
  const s=Math.floor(elapsed()/1000);
  get('tiempo').textContent=[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
 }
 function pintar(){
  const {a,b,i,j,ranked}=partida;
  const ficha=(t,n,idx,def)=>`<div class="bando"><strong>${n?'Rival':'Mi equipo'}</strong>
  <div class="plantel">${t.mons.map((x,k)=>`<button data-lado="${n}" data-indice="${k}" aria-label="${esc(nomx(x))}" aria-pressed="${idx===k}">${fx(x,60)}</button>`).join('')}</div>
  <b>${esc(nomx(t.mons[idx]))}</b>
  ${t.mons[idx].m.filter(Boolean).map(k=>{
   const g=golpe(t.mons[idx],def,k);
   return `<div class="golpe"><span>${n&&partida.estimado?(Array.isArray(partida.vistos?.[idx])&&partida.vistos[idx].includes(k)?'✓ ':'≈ '):''}${esc(mov(k))}</span><b>${estado(k)?'Estado':g?Math.floor(g.lo)+'–'+Math.ceil(g.hi)+' %':'Pendiente'}</b></div>`
  }).join('')||'Movimientos pendientes'}</div>`;
  duelo.innerHTML=ficha(lado[0],0,i,lado[1].mons[j])+`<div class="marcador">${ranked?'<small>Ranked</small>':`<small>${a===2?'Gana mi equipo':b===2?'Gana el rival':'BO3 · '+esc(reg)}</small><b>${a} – ${b}</b>`}<time id="tiempo"></time></div>`+ficha(lado[1],1,j,lado[0].mons[i]);
  tick();if(obs)return;
  get('reglas').textContent=(ranked?'Ranked · Sin marcador.':'Bo3 · Gana quien llega a dos victorias.')+(partida.estimado?' Rival · ≈ estimado, ✓ leído en pantalla.':'');
  for(const id of ['sumaA','sumaB','deshacer'])get(id).hidden=!!ranked;
  get('serie').textContent=ranked?'Nueva partida':'Nueva serie';
  if(host){
   get('correcciones').innerHTML=lado.map((t,n)=>`<button data-cambio="${n}">Cambiar ${esc(nomx(t.mons[n?j:i]))} · ${n?'Rival':'Yo'}</button>`).join('');
   get('correcciones').querySelectorAll('button').forEach(b=>b.onclick=()=>corregir(+b.dataset.cambio))
  }
  get('reloj').textContent=partida.inicio?'Pausar reloj':'Iniciar reloj';
  get('sumaA').disabled=get('sumaB').disabled=a===2||b===2;
  get('deshacer').disabled=!a&&!b;
  if(host){get('medidas').textContent=vertical?'1080 × 1920':'1920 × 1080';get('verObs').href=url(false);if(!get('movil').hidden)get('probarMando').href=url(true)}
 }
 function url(control){
  const q=new URLSearchParams({sala,p:JSON.stringify(paquete())});
  if(vertical)q.set('vertical','1');q.set(control?'mando':'obs',control?clave:'1');
  return location.href.split('#')[0]+'#directos?'+q
 }
 let historial=[],peer,conexion,fin=false,retry,canal;
 const clientes=new Set();
 const status=msg=>{if(!fin&&!obs)get('conexion').textContent=msg};
 function emitir(){
  const p=paquete();canal?.postMessage({p});
  for(const c of clientes)if(c.open)c.send({p})
 }
 function accion(k){
  if(mando){if(conexion?.open)conexion.send({clave,k});else status('Esperando conexión con el ordenador…');return}
  if(!host||typeof k!=='string')return;
  const p=partida;
  if(k==='sumaA'||k==='sumaB'){
   if(p.ranked||p.a>=2||p.b>=2)return;
   historial.push([p.a,p.b]);p[k==='sumaA'?'a':'b']++
  }else if(k==='deshacer'&&historial.length)[p.a,p.b]=historial.pop();
  else if(k==='serie'){p.a=p.b=p.ms=p.inicio=0;historial=[]}
  else if(k==='cero')p.ms=p.inicio=0;
  else if(k==='reloj'){p.ms=elapsed();p.inicio=p.inicio?0:Date.now()}
  else if(/^[01][0-5]$/.test(k)&&lado[k[0]].mons[k[1]])p[k[0]==='0'?'i':'j']=+k[1];
  else return;
  pintar();emitir()
 }
 if(!obs){
  duelo.onclick=e=>{const b=e.target.closest('[data-lado]');if(!b)return;const n=+b.dataset.lado;if(host&&b.getAttribute('aria-pressed')==='true')corregir(n);else accion(b.dataset.lado+b.dataset.indice)};
  root.querySelectorAll('.dir-acciones button').forEach(b=>b.onclick=()=>accion(b.id))
 }

 function recibir(m){if(m?.p&&leer(m.p)){pintar();status('Mando conectado')}}
 if('BroadcastChannel' in window&&!mando){
  canal=new BroadcastChannel('obs-'+sala);
  canal.onmessage=e=>{if(host&&e.data?.solicitar)emitir();else if(obs)recibir(e.data)};
  if(obs)canal.postMessage({solicitar:true})
 }
 function enlazar(){
  if(fin)return;
  status('Conectando…');
  peer=new Peer(host?'ec-'+sala:undefined);
  peer.on('error',()=>{if(fin)return;status('No se pudo conectar. Comprueba la red y vuelve a intentarlo.');if(host){get('activar').disabled=false;get('activar').textContent='Reintentar conexión'}else reintentar()});
  peer.on('disconnected',()=>{if(!fin&&!peer.destroyed&&peer.disconnected)peer.reconnect()});
  peer.on('open',()=>{
   if(host){
    get('activar').textContent='Conexión activa';get('movil').hidden=false;get('probarMando').href=url(true);
    status('Conexión lista. Abre ahora los enlaces de OBS y del móvil.');
    return
   }
   conexion=peer.connect('ec-'+sala,{reliable:true,serialization:'json'});
   conexion.on('data',recibir);conexion.on('close',reintentar)
  });
  if(host)peer.on('connection',c=>{
   c.on('open',()=>{clientes.add(c);emitir();status('Dispositivos conectados: '+clientes.size)});
   c.on('data',m=>{if(m?.clave===clave)accion(m.k)});
   c.on('close',()=>{clientes.delete(c);status('Dispositivos conectados: '+clientes.size)})
  })
 }
 function reintentar(){
  if(fin||retry)return;
  status('Sin conexión. Volviendo a conectar…');
  retry=setTimeout(()=>{peer?.destroy();retry=null;enlazar()},6500)
 }
 function activar(){
  if(host){get('activar').disabled=true;get('activar').textContent='Conectando…'}
  if(window.Peer){peer?.destroy();enlazar();return}
  const script=document.createElement('script');
  script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
  script.crossOrigin='anonymous';
  script.integrity='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu';
  script.onload=enlazar;
  script.onerror=()=>{if(fin)return;status('No se pudo cargar la conexión. Revisa tu red.');if(host)get('activar').disabled=false};
  document.head.append(script)
 }
 async function copiar(control){
  const texto=url(control),campo=get('manual');
  campo.hidden=true;
  try{await navigator.clipboard.writeText(texto);get('mensaje').textContent=control?'Enlace privado copiado':'Enlace de OBS copiado'}
  catch{campo.hidden=false;campo.value=texto;campo.select();get('mensaje').textContent='Selecciona el enlace y pulsa Copiar.'}
 }
 const bloqueos=[new Set(),new Set()];
 let propio=lado[0];
 function cambiar(n,mons){
  lado[n]={name:'En directo',mons};const sel=get(n?'equipoB':'equipoA');
  if(!sel.querySelector('option[value="manual"]'))sel.add(new Option('Ajustado en directo','manual'));
  const opt=sel.options[sel.options.length-1];opt.disabled=true;opt.selected=true;
  if(n){partida.estimado=true}
 }
 function corregir(n){
  const idx=partida[n?'j':'i'];
  elige('Corregir Pokémon',opMon().filter(o=>!lado[n].mons.some((x,k)=>k!==idx&&x.s===o.v)),s=>{
   if(fin)return;
   const mons=lado[n].mons.slice();
   mons[idx]=(!n&&propio.mons.find(x=>x.s===s))||elegido4(s);
   bloqueos[n].add(idx);cambiar(n,mons);
   if(n&&partida.vistos)delete partida.vistos[idx];
   pintar();emitir()
  })
 }
 let detener;
 if(host){
  const especies=opMon().map(o=>[o.v,nom(o.v)]);
  detener=lectorOBS({get,nombres:especies,ataques:listaMov.map(k=>[k,mov(k)]),aplicar(lados,vistos){
   let cambio=false;
   lados.forEach((ids,n)=>{
    const anterior=lado[n].mons,clave=n?'j':'i';
    if(ids.length===1){
     const idx=anterior.findIndex(x=>x.s===ids[0]);
     if(idx>=0&&idx!==partida[clave]){partida[clave]=idx;cambio=true}
    }
    if(ids.length!==6)return;
    if(n&&partida.estimado&&anterior.length===6&&ids.every(s=>anterior.some(x=>x.s===s)))return;
    const mons=ids.map((s,i)=>bloqueos[n].has(i)?anterior[i]:(!n&&propio.mons.find(x=>x.s===s))||anterior.find(x=>x.s===s)||elegido4(s));
    if(new Set(mons.map(x=>x.s)).size!==6||mons.every((x,i)=>x===anterior[i])&&(!n||partida.estimado))return;
    if(n){partida.vistos={};mons.forEach((x,i)=>{if(!bloqueos[n].has(i))mons[i]=elegido4(x.s)})}
    cambiar(n,mons);cambio=true
   });
   for(const [s,k] of vistos){
    const idx=lado[1].mons.findIndex(x=>x.s===s);
    if(idx<0||!legal(s,k)||lado[0].mons.some(x=>x.s===s))continue;
    partida.vistos??={};const usados=partida.vistos[idx]??=[];
    if(usados.includes(k)||usados.length>=4)continue;
    usados.push(k);const mons=lado[1].mons.slice();
    mons[idx]={...mons[idx],m:[...usados,...mons[idx].m.filter(v=>v&&!usados.includes(v))].slice(0,4)};
    cambiar(1,mons);cambio=true
   }
   if(cambio){pintar();emitir()}
  }});
  get('modoSerie').onchange=e=>{partida.ranked=!!e.target.selectedIndex;accion('serie')};
  ['equipoA','equipoB'].forEach((id,n)=>get(id).onchange=e=>{
   bloqueos[n].clear();if(n){partida.estimado=false;partida.vistos={}}lado[n]=teams[Number(e.target.value)];if(!n)propio=lado[0];partida[n?'j':'i']=0;pintar();emitir()
  });
  get('forma').onchange=e=>{vertical=!!e.target.selectedIndex;escena.classList.toggle('vertical',vertical);pintar();get('mensaje').textContent='Copia de nuevo el enlace al cambiar de formato.'};
  get('activar').onclick=activar;
  get('copiarObs').onclick=()=>copiar(false);get('copiarMando').onclick=()=>copiar(true);
  get('amplia').onclick=get('salirGrande').onclick=()=>{document.documentElement.classList.toggle('en-vivo');window.scrollTo(0,0)}
 }else activar();
 escena.classList.toggle('vertical',vertical);pintar();
 const timer=setInterval(tick,500);
 return ()=>{fin=true;detener?.();clearTimeout(retry);clearInterval(timer);peer?.destroy();canal?.close();document.documentElement.classList.remove('solo-obs','solo-mando','en-vivo');root.innerHTML=''}
}
