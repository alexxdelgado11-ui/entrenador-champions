// Panel de directos con dos escenas: selección de equipo y combate.
// El enlace de OBS lleva una copia inicial para que la escena también funcione sin conexión al mando.
function panelDirecto({root,elegido4,opMon,elige,nom,legal,listaMov,teams,cur,golpe,mov,nomx,fx,esc,reg,descodifica,codifica,estado,koTxt,imT,imO,obj,stat,forma,D}){
 const get=id=>root.querySelector('#'+id);
 const params=new URLSearchParams(location.hash.split('?')[1]);
 const obs=params.has('obs'),mando=params.has('mando'),host=!obs&&!mando;
 const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 const sala=host?key():params.get('sala'),clave=host?key():params.get('mando');
 const valido=x=>/^[a-f0-9]{32}$/.test(x||'');
 const nuevaPartida=()=>({ranked:false,a:0,b:0,i:0,j:0,i2:1,j2:1,ms:0,inicio:0,fase:'s',dob:1,el:[[],[]],ps:[[100,100,100,100,100,100],[100,100,100,100,100,100]],t0:0,dur:90,op:35});
 let base=Math.max(0,teams.indexOf(cur)),partida=nuevaPartida();
 let lado=[teams[base],teams[base===0?1:0]||teams[0]],vertical=params.has('vertical');
 const paquete=()=>({...partida,e:lado.map(t=>codifica({name:'',mons:t.mons})),reg});
 const entero=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
 // Los enlaces antiguos no traen fase, PS ni elegidos: se completan con valores por defecto.
 function completar(p){
  const d=nuevaPartida();
  for(const k of ['i2','j2','t0'])if(!entero(p[k],-1,Number.MAX_SAFE_INTEGER))p[k]=d[k];
  if(!['s','c'].includes(p.fase))p.fase=d.fase;
  if(p.dob!==0&&p.dob!==1)p.dob=d.dob;
  if(!entero(p.dur,10,300))p.dur=d.dur;
  if(!entero(p.op,0,100))p.op=d.op;
  if(!Array.isArray(p.el)||p.el.length!==2||!p.el.every(l=>Array.isArray(l)&&l.length<=4&&l.every(v=>entero(v,0,5))&&new Set(l).size===l.length))p.el=d.el;
  if(!Array.isArray(p.ps)||p.ps.length!==2||!p.ps.every(l=>Array.isArray(l)&&l.length===6&&l.every(v=>typeof v==='number'&&v>=0&&v<=100)))p.ps=d.ps;
  return p
 }
 function leer(p){
  if(p?.reg!==reg||p.e?.length!==2||!['a','b','i','j','ms','inicio'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=0)||p.a>2||p.b>2||p.a+p.b>3)return false;
  const par=p.e.map(descodifica);
  if(!par[0]?.mons[p.i]||!par[1]?.mons[p.j])return false;
  completar(p);
  if(!par[0].mons[p.i2])p.i2=-1;if(!par[1].mons[p.j2])p.j2=-1;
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
 const botonera=`<div class="dir-fase seg" role="group" aria-label="Escena"><button id="faseS" data-k="faseS">Selección</button><button id="faseC" data-k="faseC">Combate</button></div>
 <div class="dir-acciones"><button id="cuenta">Iniciar selección</button><button id="sumaA">+1 Mi equipo</button><button id="sumaB">+1 Rival</button><button id="deshacer">Deshacer punto</button><button id="reloj" class="go">Iniciar reloj</button><button id="cero">Reiniciar reloj</button><button id="serie">Nueva serie</button><button id="formato">Dobles</button></div>`;
 root.innerHTML=`${host?'<div class="row"><a class="bt" href="#inicio">Inicio</a><h2 class="x">Para directos</h2><button id="amplia">Modo directo</button></div><p class="box"><b>Nuevo: panel automático.</b> Reconoce solo los Pokémon, la vida y los movimientos. <a class="bt go" href="#panel">Abrir panel automático</a></p><p>Primero <a href="#equipo">crea tu equipo con tus movimientos reales</a>. Elígelo abajo antes de activar OBS. Sin equipo guardado verás un ejemplo. En la selección, toca tus Pokémon para elegirlos en orden. En el combate, toca un Pokémon para sacarlo al campo.</p>':''}
 <div id="escena"><div id="duelo"></div></div>
 ${obs?'':`<div id="mesa" class="box">${host?`<div class="grid"><label>Mi equipo<select id="equipoA">${opciones(0)}</select></label><label>Rival<select id="equipoB">${opciones(1)}</select></label></div>`:''}
 ${botonera}
 <div id="correcciones" class="corregir"></div>
 <div id="vida" class="dir-vida"></div>
 ${host?'<div class="grid"><label>Partida<select id="modoSerie"><option>Bo3 · Al mejor de tres</option><option>Ranked · Sin marcador</option></select></label><label>Tiempo de selección<select id="duracion"><option value="60">60 s</option><option value="90" selected>90 s</option><option value="120">120 s</option></select></label><label>Fondo de los paneles<select id="opacidad"><option value="15">Casi invisible</option><option value="35" selected>Sutil</option><option value="60">Medio</option><option value="85">Opaco</option></select></label></div>':''}
 <p id="reglas"></p>
 <small>Daño estimado con los sets disponibles, sin clima ni ayudas. «Estado» no quita PS directamente.</small>
 <p id="conexion" role="status"></p></div>`}
 ${host?`<details class="box" id="cajaIA" open><summary>Leer la partida con IA (Gemini) · Recomendado</summary>
 <div class="lector">
 <p>La IA mira la ventana del juego cada pocos segundos y rellena sola el panel: tu equipo y el del rival en la selección, tus elegidos, quién está en el campo, los PS y los movimientos que usa el rival. Lo que corrijas a mano siempre manda. Es gratis con una cuenta de Google.</p>
 <details open><summary>Paso 1 · Consigue tu clave gratis (2 minutos, solo la primera vez)</summary><ol class="ul">
  <li>Entra en <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio → API keys</a> con tu cuenta de Google y acepta las condiciones si te las pide.</li>
  <li>Pulsa <b>«Create API key»</b> (Crear clave de API). Si te pide un proyecto, elige el que te ofrece o crea uno nuevo.</li>
  <li>Copia la clave (empieza por <b>AIza…</b>) y pégala abajo. Pulsa <b>«Probar clave»</b>: debe salir «Clave correcta».</li>
  <li>La clave se guarda <b>solo en este navegador</b>. No va en los enlaces de OBS ni del móvil. No la enseñes en directo.</li></ol></details>
 <div class="grid"><label>Clave de Gemini<input id="iaClave" type="password" autocomplete="off" spellcheck="false" placeholder="AIza…"></label><label>Leer cada<select id="iaCada"><option value="5">5 s · más rápido</option><option value="8" selected>8 s · recomendado</option><option value="12">12 s</option><option value="20">20 s · gasta menos</option></select></label></div>
 <div class="row"><button id="iaProbar">Probar clave</button><button id="iaBorrar">Borrar clave</button></div>
 <details open><summary>Paso 2 · Prepara la ventana del juego en OBS</summary><ol class="ul">
  <li>Necesitas ver el juego en el ordenador: consola → capturadora → OBS, como siempre en tus directos.</li>
  <li>En OBS, clic derecho sobre la fuente de la capturadora → <b>«Proyector en ventana (fuente)»</b>. Se abre una ventana solo con el juego, sin tus capas.</li>
  <li>Hazla grande (mínimo 1280 de ancho) y <b>no la minimices</b>: si está minimizada, el navegador recibe la imagen en negro. Puedes dejarla detrás de otras ventanas.</li></ol></details>
 <details open><summary>Paso 3 · Empieza a leer</summary><ol class="ul">
  <li>Usa Chrome o Edge en el ordenador y deja esta pestaña abierta durante el directo.</li>
  <li>Pulsa <b>«Leer con IA»</b>. En la ventana que sale, abre la pestaña <b>«Ventana»</b>, elige la del proyector de OBS y pulsa <b>«Compartir»</b>.</li>
  <li>Abajo verás la última imagen que ha leído y lo que ha entendido. En la selección rellena los dos equipos y tus elegidos. En el combate cambia los Pokémon del campo, los PS y los movimientos del rival (✓).</li>
  <li>Para parar, pulsa <b>«Detener lectura»</b> o «Dejar de compartir» en el navegador.</li></ol></details>
 <label><input id="iaInvertir" type="checkbox"> Mi equipo sale a la derecha en la selección</label>
 <button id="iaLeer" class="go">Leer con IA</button><p role="status" id="iaAviso"></p>
 <div id="iaVista" hidden><p><b>Última lectura</b></p><canvas id="iaMini" width="320" height="180" style="width:100%;max-width:360px;border-radius:12px;background:#0b0620"></canvas><ul class="ul" id="iaResumen"></ul></div>
 <video muted playsinline hidden id="iaVideo"></video>
 <details><summary>Opciones avanzadas</summary>
  <label>Modelo de Gemini<input id="iaModelo" list="iaModelos" autocomplete="off" spellcheck="false"></label><datalist id="iaModelos"></datalist>
  <small>«Probar clave» rellena esta lista con los modelos de tu cuenta y elige uno «flash» si el actual no existe. Los «flash-lite» son más rápidos y aguantan más lecturas por minuto; los «flash» aciertan más.</small></details>
 <details><summary>Si algo falla</summary><ul class="ul">
  <li><b>«La clave no es válida»</b>: cópiala otra vez entera desde AI Studio, sin espacios.</li>
  <li><b>«Límite de la IA alcanzado»</b>: el plan gratis permite pocas lecturas por minuto. Sube «Leer cada» a 12 o 20 s, o elige un modelo «flash-lite».</li>
  <li><b>La imagen sale negra</b>: el proyector de OBS está minimizado, o el navegador necesita permiso para grabar la pantalla (en Mac: Ajustes del Sistema → Privacidad → Grabación de pantalla).</li>
  <li><b>Confunde mi equipo con el del rival</b>: marca o desmarca «Mi equipo sale a la derecha».</li>
  <li><b>Pone un Pokémon mal</b>: tócalo en el panel y corrígelo. Esa casilla ya no la cambia la IA.</li>
  <li><b>Va lento con la pestaña en segundo plano</b>: es normal que tarde algo más; no cierres la pestaña ni la ventana del navegador.</li></ul></details>
 <small>Se envía a Google una captura reducida de la ventana compartida, solo mientras lees. Revisa los <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener">términos de la API de Gemini</a>.</small>
 </div></details>
 <details class="box"><summary>Leer sin IA · Lector de texto en pruebas</summary>
 <div class="lector"><p>Si no tienes clave, este lector busca nombres escritos en la ventana compartida. Falla más con apodos y dibujos, y no lee los PS.</p>
 <label><input id="invertir" type="checkbox"> Mi equipo sale a la derecha</label>
 <button id="capturar">Leer ventana de OBS</button><video muted playsinline hidden id="lectura"></video><p role="status" id="avisoLectura"></p></div></details>
 <div class="box" id="config">
 <h3>Usarlo en OBS</h3>
 <label>Formato<select id="forma"><option>Horizontal · 16:9</option><option>Vertical · 9:16</option></select></label>
 <ol class="ul"><li>Deja esta pestaña abierta en el ordenador. Pulsa «Conectar OBS y móvil» para actualizar en vivo y copia el enlace de OBS.</li><li>En OBS, ve a Fuentes → + → Navegador. Ponle un nombre y pulsa Aceptar.</li><li>Pega el enlace en URL. En ancho y alto escribe <b id="medidas"></b>. Pulsa Aceptar y coloca la fuente encima del juego.</li></ol>
 <p>En el combate, el centro es transparente para que se vea el juego. El enlace incluye los sets de ambos equipos. Úsalo solo en tu OBS.</p>
 <div class="row"><button id="copiarObs" class="go">Copiar enlace de OBS</button><a id="verObs" target="_blank" rel="noopener" class="bt">Ver panel</a></div>
 <h3>Control desde el móvil</h3><p>Activa la conexión, copia el enlace privado y ábrelo en tu móvil. Podrás cambiar de escena, puntos, reloj, PS y Pokémon. No enseñes el enlace en directo.</p>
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
 <p>Nuestro panel hace lo mismo desde el navegador: escena de selección, escena de combate y lectura con IA.</p></details>
 <button id="salirGrande">Salir del modo directo</button>`:''}`;
 const duelo=get('duelo'),escena=get('escena');
 document.documentElement.classList.toggle('solo-obs',obs);
 if(mando)document.documentElement.classList.add('solo-mando');
 const elapsed=()=>partida.ms+(partida.inicio?Math.max(0,Date.now()-partida.inicio):0);
 const reloj=ms=>{const s=Math.floor(ms/1000);return [Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')};
 const restante=()=>partida.t0?Math.max(0,partida.dur*1000-(Date.now()-partida.t0)):partida.dur*1000;
 function tick(){
  duelo.querySelectorAll('.tiempo').forEach(t=>t.textContent=reloj(elapsed()));
  const c=duelo.querySelector('.cuenta');
  if(c){const r=restante(),t=Math.ceil(r/1000);c.querySelector('b').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');c.style.setProperty('--w',(r/(partida.dur*1000)*100).toFixed(1)+'%');c.classList.toggle('poco',r<=15000)}
 }
 const cupo=()=>partida.dob?4:3;
 // Los equipos de ejemplo pueden venir sin movimientos: se completan con el set más usado.
 const cache=new WeakMap(),completo=x=>{if(!x||x.m?.some(Boolean))return x;if(!cache.has(x))cache.set(x,{...x,m:elegido4(x.s).m});return cache.get(x)};
 const tipos=x=>`<span class="tipos">${forma(x).t.map(imT).join('')}</span>`;
 const psMax=x=>stat(forma(x),x,0);
 const vidaTxt=(n,k)=>{const x=lado[n].mons[k],v=partida.ps[n][k];return n?`${Math.round(v)} %`:`${Math.round(psMax(x)*v/100)}/${psMax(x)}`};
 const barra=v=>`<i class="ps${v<=20?' rojo':v<=50?' ambar':''}" style="--v:${v}%"></i>`;
 const activos=n=>{const a=n?[partida.j,partida.j2]:[partida.i,partida.i2];return (partida.dob?a:a.slice(0,1)).filter(k=>k>=0&&lado[n].mons[k])};
 const marca=()=>{const {a,b,ranked}=partida;return ranked?'<span class="marca"><small>Ranked</small></span>':`<span class="marca"><small>${a===2?'Gana mi equipo':b===2?'Gana el rival':'BO3 · '+esc(reg)}</small><b>${a} – ${b}</b></span>`};
 // Escena de selección: las dos plantillas enfrentadas y la cuenta atrás en el centro.
 function seleccion(){
  const carta=(n,x,k)=>{const o=partida.el[n].indexOf(k);return `<button class="carta${o>=0?' elegida':''}" data-lado="${n}" data-indice="${k}" aria-pressed="${o>=0}" aria-label="${esc(nomx(x))}">
   ${o>=0?`<span class="orden">${o+1}º</span>`:''}${tipos(x)}<span class="dib">${fx(x,96)}</span>
   <span class="pie"><b>${esc(nomx(x))}</b>${n?'':`<small>${x.i?imO(x.i)+esc(obj(x.i)):'Sin objeto'}</small>`}</span></button>`};
  const plantilla=n=>`<section class="sel-lado ${n?'rival':'yo'}"><div class="cinta"><b>${n?'Rival':'Mi equipo'}</b>${n?'':marca()}</div><div class="cartas">${lado[n].mons.map((x,k)=>carta(n,x,k)).join('')}</div></section>`;
  const elegidos=partida.el[0];
  return `<div class="esc-sel">${plantilla(0)}
  <div class="sel-centro"><div class="cuenta"><small>Tiempo de selección</small><b></b><i></i></div>
  <div class="orden-lista">${Array.from({length:cupo()},(_,o)=>{const k=elegidos[o],x=lado[0].mons[k];return `<span class="hueco${x?' lleno':''}">${x?fx(x,60):''}<small>${o<(partida.dob?2:1)?'Sale':o+1+'º'}</small></span>`}).join('')}</div>
  <p class="aviso-sel">${elegidos.length<cupo()?`Elige ${cupo()} · ${partida.dob?'Dobles':'Individual'}`:'Equipo listo'}</p></div>
  ${plantilla(1)}</div>`
 }
 // Escena de combate: el centro queda libre para el juego.
 function combate(){
  const mios=activos(0),suyos=activos(1),def=lado[0].mons[partida.i];
  // Tiras mínimas: dibujo y barra de vida, sin caja. El rival enseña sus seis hasta conocer sus elegidos.
  const tira=n=>{const lista=partida.el[n].length&&(!n||partida.el[n].length===cupo())?partida.el[n]:lado[n].mons.map((_,k)=>k);
   return `<div class="tira ${n?'rival':'yo'}">${lista.map(k=>{const x=lado[n].mons[k],v=partida.ps[n][k];
    return `<button data-lado="${n}" data-indice="${k}" aria-pressed="${activos(n).includes(k)}" aria-label="${esc(nomx(x))}" class="${v<=0?'ko':''}${n&&partida.el[1].includes(k)?' visto':''}">${fx(x,40)}${barra(v)}</button>`}).join('')}</div>`};
  const ficha=(n,k)=>{const x=lado[n].mons[k],v=partida.ps[n][k];
   return `<div class="cab"><span class="dib">${fx(x,56)}</span><b>${esc(nomx(x))}</b>${tipos(x)}<strong>${vidaTxt(n,k)}</strong>${barra(v)}</div>`};
  const tarjetaRival=k=>{const x=completo(lado[1].mons[k]),vistos=Array.isArray(partida.vistos?.[k])?partida.vistos[k]:[];
   const golpes=x.m.filter(m=>m&&!estado(m)).map(m=>[m,golpe(x,def,m)]).filter(([,g])=>g&&g.hi).sort((p,q)=>q[1].hi-p[1].hi);
   const peligro=golpes[0];
   return `<div class="activo rival">${ficha(1,k)}
   ${vistos.length?`<div class="vistos">${vistos.map(m=>`<span>✓ ${esc(mov(m))}</span>`).join('')}</div>`:''}
   ${peligro&&def?`<small class="peligro">Te puede hacer ${Math.floor(peligro[1].lo)}–${Math.ceil(peligro[1].hi)} % con ${esc(mov(peligro[0]))}</small>`:''}</div>`};
  const atacante=completo(def);
  const movs=atacante?atacante.m.filter(Boolean).map(m=>{const t=D.moves[m]?.t||'Normal';
   const cifras=estado(m)?'<span class="dano est">Estado</span>':suyos.map(k=>{const g=golpe(atacante,lado[1].mons[k],m);
    if(!g||!g.hi)return '<span class="dano cero">0 %</span>';
    const ko=g.ko?.n===1&&g.ko.chance>0;
    return `<span class="dano${ko?' ko':''}" title="${esc(koTxt(g))}"><span>${Math.floor(g.lo)}–${Math.ceil(g.hi)}<i>%</i></span>${ko?`<em>KO${g.ko.chance<1?' '+Math.round(g.ko.chance*100)+'%':''}</em>`:''}</span>`}).join('');
   return `<div class="mov">${imT(t)}<b>${esc(mov(m))}</b>${cifras}</div>`}).join(''):'';
  return `<div class="esc-com">
  <div class="c-eq">${tira(0)}</div>
  <div class="c-riv">${suyos.map(tarjetaRival).join('')}${tira(1)}</div>
  <div class="c-act"><div class="barra-info">${marca()}<time class="tiempo"></time></div>${mios.map(k=>`<div class="activo yo">${ficha(0,k)}</div>`).join('')}</div>
  <div class="c-mov">${suyos.length>1?`<div class="cab-mov"><span></span>${suyos.map(k=>`<small>${esc(nomx(lado[1].mons[k]))}</small>`).join('')}</div>`:''}${movs||'<p>Movimientos pendientes</p>'}</div>
  </div>`
 }
 const koCorto=g=>koTxt(g).replace('Necesita muchos golpes','Muchos golpes').replace('KO posible en','KO en').replace(/ golpes?$/,'').replace('KO seguro en 1','KO seguro');
 function pintar(){
  const {a,b,ranked}=partida;
  duelo.className=partida.fase==='c'?'fase-c':'fase-s';duelo.style.setProperty('--op',partida.op/100);
  duelo.innerHTML=partida.fase==='c'?combate():seleccion();
  tick();if(obs)return;
  get('reglas').textContent=(partida.fase==='c'?'Combate · Toca un Pokémon de las tiras para sacarlo al campo.':'Selección · Toca tus Pokémon en orden. '+(partida.dob?'Los dos primeros salen':'El primero sale')+' al campo.')+(ranked?' Ranked, sin marcador.':' Bo3, gana quien llega a dos.')+(partida.estimado?' Rival: ≈ estimado, ✓ visto en pantalla.':'');
  for(const id of ['sumaA','sumaB','deshacer'])get(id).hidden=!!ranked;
  get('faseS').setAttribute('aria-pressed',partida.fase==='s');get('faseC').setAttribute('aria-pressed',partida.fase==='c');
  get('cuenta').hidden=partida.fase!=='s';get('cuenta').textContent=partida.t0?'Reiniciar cuenta atrás':'Iniciar selección';
  get('formato').textContent=partida.dob?'Pasar a individual':'Pasar a dobles';
  get('serie').textContent=ranked?'Nueva partida':'Nueva serie';
  get('correcciones').innerHTML=host?activos(0).map(k=>`<button data-cambio="0${k}">Cambiar ${esc(nomx(lado[0].mons[k]))} · Yo</button>`).join('')+activos(1).map(k=>`<button data-cambio="1${k}">Cambiar ${esc(nomx(lado[1].mons[k]))} · Rival</button>`).join(''):'';
  get('correcciones').querySelectorAll('button').forEach(b=>b.onclick=()=>corregir(+b.dataset.cambio[0],+b.dataset.cambio[1]));
  get('vida').innerHTML=partida.fase==='c'?[0,1].flatMap(n=>activos(n).map(k=>`<div><span>${esc(nomx(lado[n].mons[k]))} · ${n?'Rival':'Yo'} <b>${vidaTxt(n,k)}</b></span><div class="row"><button data-k="v${n}${k}-25">−25 %</button><button data-k="v${n}${k}-10">−10 %</button><button data-k="v${n}${k}+10">+10 %</button><button data-k="v${n}${k}x">KO</button><button data-k="v${n}${k}r">100 %</button></div></div>`)).join(''):'';
  get('vida').querySelectorAll('button').forEach(b=>b.onclick=()=>accion(b.dataset.k));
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
 // Sacar un Pokémon al campo: en dobles sustituye al otro activo si ya hay dos.
 function sacar(n,k){
  const p=partida,[uno,dos]=n?['j','j2']:['i','i2'];
  if(n&&!p.el[1].includes(k)&&p.el[1].length<cupo())p.el[1].push(k);
  if(p[uno]===k)return;
  if(p.dob&&p[dos]===k){[p[uno],p[dos]]=[p[dos],p[uno]];return}
  if(p.dob)p[dos]=p[uno];
  p[uno]=k
 }
 function elegir(n,k){
  const l=partida.el[n],o=l.indexOf(k);
  if(o>=0)l.splice(o,1);else if(l.length<cupo())l.push(k);else return;
  if(l.length){partida[n?'j':'i']=l[0];partida[n?'j2':'i2']=l[1]??-1}
 }
 function accion(k){
  if(mando){if(conexion?.open)conexion.send({clave,k});else status('Esperando conexión con el ordenador…');return}
  if(!host||typeof k!=='string')return;
  const p=partida;let m;
  if(k==='sumaA'||k==='sumaB'){
   if(p.ranked||p.a>=2||p.b>=2)return;
   historial.push([p.a,p.b]);p[k==='sumaA'?'a':'b']++
  }else if(k==='deshacer'&&historial.length)[p.a,p.b]=historial.pop();
  else if(k==='serie'){Object.assign(p,{a:0,b:0,ms:0,inicio:0,fase:'s',t0:0,el:[[],[]],ps:nuevaPartida().ps});historial=[]}
  else if(k==='cero')p.ms=p.inicio=0;
  else if(k==='reloj'){p.ms=elapsed();p.inicio=p.inicio?0:Date.now()}
  else if(k==='faseS')p.fase='s';
  else if(k==='faseC'){p.fase='c';p.t0=0;if(!p.inicio){p.inicio=Date.now()}}
  else if(k==='cuenta'){p.t0=Date.now();p.fase='s'}
  else if(k==='formato'){p.dob=p.dob?0:1;p.el=p.el.map(l=>l.slice(0,cupo()))}
  else if((m=/^v([01])([0-5])([+-]\d+|x|r)$/.exec(k))&&lado[m[1]].mons[m[2]]){
   const v=p.ps[m[1]];v[m[2]]=m[3]==='x'?0:m[3]==='r'?100:Math.min(100,Math.max(0,v[m[2]]+Number(m[3])))
  }
  else if(/^[01][0-5]$/.test(k)&&lado[k[0]].mons[k[1]]){if(p.fase==='s'&&k[0]==='0')elegir(0,+k[1]);else sacar(+k[0],+k[1])}
  else return;
  pintar();emitir()
 }
 if(!obs){
  duelo.onclick=e=>{const b=e.target.closest('[data-lado]');if(b)accion(b.dataset.lado+b.dataset.indice)};
  root.querySelectorAll('.dir-acciones button,.dir-fase button').forEach(b=>b.onclick=()=>accion(b.dataset.k||b.id))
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
 function corregir(n,idx){
  elige('Corregir Pokémon',opMon().filter(o=>!lado[n].mons.some((x,k)=>k!==idx&&x.s===o.v)),s=>{
   if(fin)return;
   const mons=lado[n].mons.slice();
   mons[idx]=(!n&&propio.mons.find(x=>x.s===s))||elegido4(s);
   bloqueos[n].add(idx);cambiar(n,mons);
   if(n&&partida.vistos)delete partida.vistos[idx];
   pintar();emitir()
  })
 }
 // Aplica lo que leen la IA o el lector de texto. Lo corregido a mano (bloqueos) no se pisa.
 function aplicar({lados=[[],[]],vistos=[],fase,elegidos,activos:act,ps}){
  let cambio=false;
  lados.forEach((ids,n)=>{
   const anterior=lado[n].mons,clave=n?'j':'i';
   if(ids.length===1&&!act){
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
  if((fase==='s'||fase==='c')&&fase!==partida.fase){partida.fase=fase;if(fase==='c'){partida.t0=0;if(!partida.inicio)partida.inicio=Date.now()}else if(!partida.t0)partida.t0=Date.now();cambio=true}
  const indice=(n,s)=>lado[n].mons.findIndex(x=>x.s===s);
  if(Array.isArray(elegidos)){
   const l=[...new Set(elegidos.map(s=>indice(0,s)).filter(k=>k>=0))].slice(0,cupo());
   if(l.length>=partida.el[0].length&&l.join()!==partida.el[0].join()){partida.el[0]=l;cambio=true}
  }
  act?.forEach((ids,n)=>{
   const l=ids.map(s=>indice(n,s)).filter(k=>k>=0).slice(0,partida.dob?2:1);
   const [u,d]=n?['j','j2']:['i','i2'];
   if(l[0]!==undefined&&l[0]!==partida[u]&&l[0]!==partida[d]){sacar(n,l[0]);cambio=true}
   if(l[1]!==undefined&&l[1]!==partida[u]&&l[1]!==partida[d]){partida[d]=l[1];cambio=true}
   if(n)for(const k of l)if(!partida.el[1].includes(k)&&partida.el[1].length<cupo()){partida.el[1].push(k);cambio=true}
  });
  ps?.forEach((lista,n)=>lista.forEach(([s,v])=>{const k=indice(n,s);if(k>=0&&Math.abs(partida.ps[n][k]-v)>=1){partida.ps[n][k]=v;cambio=true}}));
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
 }
 let detener=[];
 if(host){
  const especies=opMon().flatMap(o=>[[o.v,nom(o.v)],[o.v,o.v]]);
  const ataques=listaMov.flatMap(k=>[[k,mov(k)],[k,D.moves[k]?.n||k]]);
  detener.push(lectorOBS({get,nombres:especies,ataques,aplicar}));
  detener.push(lectorIA({get,nombres:especies,ataques,aplicar,equipos:()=>lado.map(t=>t.mons.map(x=>x.s))}));
  get('modoSerie').onchange=e=>{partida.ranked=!!e.target.selectedIndex;accion('serie')};
  get('duracion').onchange=e=>{partida.dur=+e.target.value;pintar();emitir()};
  get('opacidad').onchange=e=>{partida.op=+e.target.value;pintar();emitir()};
  ['equipoA','equipoB'].forEach((id,n)=>get(id).onchange=e=>{
   bloqueos[n].clear();if(n){partida.estimado=false;partida.vistos={}}lado[n]=teams[Number(e.target.value)];if(!n)propio=lado[0];
   partida[n?'j':'i']=0;partida[n?'j2':'i2']=1;partida.el[n]=[];partida.ps[n]=[100,100,100,100,100,100];pintar();emitir()
  });
  get('forma').onchange=e=>{vertical=!!e.target.selectedIndex;escena.classList.toggle('vertical',vertical);pintar();get('mensaje').textContent='Copia de nuevo el enlace al cambiar de formato.'};
  get('activar').onclick=activar;
  get('copiarObs').onclick=()=>copiar(false);get('copiarMando').onclick=()=>copiar(true);
  get('amplia').onclick=get('salirGrande').onclick=()=>{document.documentElement.classList.toggle('en-vivo');window.scrollTo(0,0)}
 }else activar();
 escena.classList.toggle('vertical',vertical);pintar();
 const timer=setInterval(tick,500);
 return ()=>{fin=true;detener.forEach(f=>f?.());clearTimeout(retry);clearInterval(timer);peer?.destroy();canal?.close();document.documentElement.classList.remove('solo-obs','solo-mando','en-vivo');root.innerHTML=''}
}
