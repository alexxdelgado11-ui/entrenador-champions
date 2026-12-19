// Los fotogramas se procesan en el navegador. Solo se comparten los cambios del panel.
function lectorOBS({get,nombres,ataques,aplicar}){
 const video=get('lectura'),mensaje=get('avisoLectura'),boton=get('capturar');
 const normal=s=>' '+s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
 const indice=entradas=>entradas.map(([id,n])=>[id,normal(n)]).sort((a,b)=>b[1].length-a[1].length);
 const especies=indice(nombres),movimientos=indice(ataques);
 const encontrar=(lista,linea)=>lista.find(([,nombre])=>linea.includes(nombre))?.[0];
 let sesion;
 function parar(){
  const actual=sesion;sesion=null;
  actual?.stream?.getTracks().forEach(t=>t.stop());actual?.worker?.terminate();
  clearTimeout(actual?.timer);video.srcObject=null;video.hidden=true;
  boton.textContent='Leer ventana de OBS';mensaje.textContent='Lectura detenida.'
 }
 async function iniciar(){
  if(sesion)return parar();
  const turno=sesion={};
  boton.textContent='Detener lectura';
  try{
   const stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
   if(sesion!==turno){stream.getTracks().forEach(t=>t.stop());return}
   turno.stream=stream;stream.getVideoTracks()[0].onended=()=>{if(sesion===turno)parar()};
   video.hidden=false;video.srcObject=stream;await video.play();
   mensaje.textContent='Preparando el lector de texto…';
   if(!window.Tesseract)await new Promise((ok,fallo)=>{
    const script=document.createElement('script');
    script.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
    script.onload=ok;script.onerror=fallo;document.head.append(script)
   });
   if(sesion!==turno)return;
   const worker=await Tesseract.createWorker('spa',1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js'});
   if(sesion!==turno){worker.terminate();return}
   turno.worker=worker;await worker.setParameters({tessedit_pageseg_mode:'11'});
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
   async function leer(){
    if(sesion!==turno)return;
    try{
     canvas.width=Math.min(1920,video.videoWidth);canvas.height=Math.round(video.videoHeight*canvas.width/video.videoWidth);
     ctx.drawImage(video,0,0,canvas.width,canvas.height);
     const {data}=await worker.recognize(canvas);
     if(sesion!==turno)return;
     const lados=[[],[]],vistos=[];
     for(const l of data.lines){
      if(l.confidence<55)continue;
      const texto=normal(l.text),s=encontrar(especies,texto),k=encontrar(movimientos,texto);
      if(s&&k&&/ (uso|ha usado|used) /.test(texto)){vistos.push([s,k]);continue}
      if(!s||k)continue;
      const lado=Number(l.bbox.x0+l.bbox.x1>canvas.width)^Number(get('invertir').checked);
      if(!lados[lado].includes(s))lados[lado].push(s)
     }
     aplicar({lados,vistos});
     mensaje.textContent='Nombres visibles · Tú '+lados[0].length+' · Rival '+lados[1].length+'. Revisa las canicas.'
     turno.timer=setTimeout(leer,2200)
    }catch{if(sesion===turno){parar();mensaje.textContent='Se perdió la lectura. Vuelve a elegir la ventana o corrige a mano.'}}
   }
   leer()
  }catch{if(sesion===turno){parar();mensaje.textContent='No se pudo iniciar. Usa un navegador de ordenador, permite compartir la ventana o elige las canicas a mano.'}}
 }
 boton.onclick=iniciar;return parar
}

// Lectura con IA (Gemini con visión). La clave se guarda solo en este navegador (localStorage «ec-ia»).
// Cada pocos segundos se envía una captura reducida de la ventana compartida y la IA devuelve JSON.
function lectorIA({get,nombres,ataques,aplicar,equipos}){
 const video=get('iaVideo'),aviso=get('iaAviso'),boton=get('iaLeer'),campo=get('iaClave'),modelo=get('iaModelo'),cada=get('iaCada');
 const mini=get('iaMini'),resumen=get('iaResumen'),vista=get('iaVista');
 const API='https://generativelanguage.googleapis.com/v1beta/',MODELO='gemini-2.5-flash';
 const normal=s=>' '+String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
 const indice=e=>e.map(([id,n])=>[id,normal(n)]).sort((a,b)=>b[1].length-a[1].length);
 const especies=indice(nombres),movimientos=indice(ataques),nombre=new Map(nombres.map(([id,n])=>[id,n]).reverse());
 const buscar=(lista,texto)=>{const t=normal(String(texto||'').replace(/^mega\s+/i,''));if(!t.trim())return;return lista.find(([,n])=>t===n)?.[0]||lista.find(([,n])=>t.includes(n))?.[0]};
 const guardado=()=>{try{return JSON.parse(localStorage.getItem('ec-ia'))||{}}catch{return {}}};
 const ini=guardado();campo.value=ini.clave||'';modelo.value=ini.modelo||MODELO;if(ini.cada&&[...cada.options].some(o=>o.value===ini.cada))cada.value=ini.cada;
 const clave=()=>campo.value.trim().replace(/\s+/g,'');
 const persistir=()=>{try{localStorage.setItem('ec-ia',JSON.stringify({clave:clave(),modelo:modelo.value.trim()||MODELO,cada:cada.value}))}catch{}};
 campo.onchange=modelo.onchange=cada.onchange=persistir;
 get('iaBorrar').onclick=()=>{campo.value='';try{localStorage.removeItem('ec-ia')}catch{};aviso.textContent='Clave borrada de este navegador.'};
 const peticion=(ruta,op={})=>fetch(API+ruta,{...op,referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json','x-goog-api-key':clave()}});
 async function error(r){let m='';try{m=(await r.json()).error?.message||''}catch{}const e=new Error(m);e.estado=r.status;e.clave=/api key|api_key|permission|unauthenticated/i.test(m)||r.status===401||r.status===403;return e}
 // Lista los modelos de la cuenta y, si el elegido no existe, escoge el «flash» más nuevo.
 async function modelos(){
  const r=await peticion('models?pageSize=200');if(!r.ok)throw await error(r);
  const lista=((await r.json()).models||[]).filter(m=>m.supportedGenerationMethods?.includes('generateContent')&&/gemini/.test(m.name)&&!/tts|image|embed|live|audio/.test(m.name)).map(m=>m.name.replace('models/',''));
  get('iaModelos').innerHTML=lista.map(n=>`<option value="${n}"></option>`).join('');
  const actual=modelo.value.trim()||MODELO;
  if(lista.length&&!lista.includes(actual)){
   const flash=lista.filter(n=>/flash/.test(n)&&!/lite|preview|exp|thinking/.test(n)).sort((a,b)=>b.localeCompare(a,undefined,{numeric:true}))[0]||lista.find(n=>/flash/.test(n))||lista[0];
   modelo.value=flash;persistir()
  }
  return lista
 }
 get('iaProbar').onclick=async()=>{
  if(!clave()){aviso.textContent='Pega primero tu clave de Gemini.';campo.focus();return}
  aviso.textContent='Comprobando la clave…';
  try{const l=await modelos();persistir();aviso.textContent=`Clave correcta · Modelo: ${modelo.value}${l.length?' · '+l.length+' modelos disponibles':''}`}
  catch(e){aviso.textContent=e.clave||e.estado===400?'La clave no es válida. Cópiala otra vez entera desde Google AI Studio.':'No se pudo comprobar ahora. Revisa tu conexión e inténtalo de nuevo.'}
 };
 const texto={type:'STRING'},lista={type:'ARRAY',items:texto};
 const esquema={type:'OBJECT',properties:{
  fase:{type:'STRING',enum:['seleccion','combate','otro']},
  mio:lista,rival:lista,elegidos:lista,activos_mio:lista,activos_rival:lista,
  ps_mio:{type:'ARRAY',items:{type:'OBJECT',properties:{pokemon:texto,actual:{type:'INTEGER'},maximo:{type:'INTEGER'}},required:['pokemon','actual','maximo']}},
  ps_rival:{type:'ARRAY',items:{type:'OBJECT',properties:{pokemon:texto,porcentaje:{type:'NUMBER'}},required:['pokemon','porcentaje']}},
  usados:{type:'ARRAY',items:{type:'OBJECT',properties:{lado:{type:'STRING',enum:['mio','rival']},pokemon:texto,movimiento:texto},required:['lado','pokemon','movimiento']}}
 },required:['fase']};
 const instrucciones=()=>{const [a,b]=equipos(),dcha=get('iaInvertir').checked;return `Eres el lector de pantalla de un panel para directos de Pokémon Champions (combates VGC, casi siempre dobles). Mira la captura y responde solo con el JSON pedido.

Cómo reconocer cada pantalla:
- "seleccion": vista previa de equipos antes del combate. Se ven dos columnas de seis Pokémon (mi equipo a la ${dcha?'derecha':'izquierda'}, el rival a la ${dcha?'izquierda':'derecha'}), normalmente con un contador de tiempo. Los míos elegidos llevan número de orden o marca.
- "combate": escenario 3D con los Pokémon en el campo. Mis Pokémon están abajo con su barra y PS en números (p. ej. 151/151). Los del rival están arriba con su barra en porcentaje. Abajo a la derecha puede salir mi menú de movimientos y en el centro mensajes de texto.
- "otro": menús, cargas, resultados, cambios de turno sin información o cualquier otra cosa.

Qué devolver:
- Nombres de Pokémon y movimientos SIEMPRE en inglés oficial, como Pokémon Showdown ("Garchomp", "Rotom-Wash", "Ninetales-Alola", "Moonblast"), aunque la pantalla esté en español, japonés u otro idioma. Si tiene apodo, identifica la especie por el dibujo. Megaevoluciones con el nombre base.
- mio y rival (solo en selección): los seis de cada equipo, de arriba abajo. Vacío si no se ven bien los seis.
- elegidos (solo en selección): mis Pokémon ya elegidos, en orden.
- activos_mio y activos_rival (solo en combate): los que están ahora en el campo (uno o dos por lado).
- ps_mio: mis PS visibles (actual y máximo). ps_rival: vida del rival en porcentaje 0-100 según el número o la barra.
- usados: movimientos anunciados en el texto ("¡X usó Y!", "X used Y!", "XのY!"); lado "rival" si el Pokémon es del rival.
- Si no estás seguro de algo, déjalo fuera. Nunca inventes.

Pistas para acertar los nombres: mi equipo guardado es ${a.join(', ')||'desconocido'}; el rival podría ser ${b.join(', ')||'desconocido'}.`};
 // Temporizador en un worker: las pestañas en segundo plano frenan setTimeout, los workers mucho menos.
 const reloj=(()=>{try{const u=URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(0),e.data)'],{type:'text/javascript'}));const w=new Worker(u);URL.revokeObjectURL(u);let f;w.onmessage=()=>f?.();return {esperar:(ms,fn)=>{f=fn;w.postMessage(ms)},parar:()=>{f=null},fin:()=>w.terminate()}}catch{let t;return {esperar:(ms,fn)=>{t=setTimeout(fn,ms)},parar:()=>clearTimeout(t),fin:()=>clearTimeout(t)}}})();
 let sesion;
 function parar(msg='Lectura con IA detenida.'){
  const s=sesion;sesion=null;reloj.parar();
  s?.stream?.getTracks().forEach(t=>t.stop());s?.control?.abort();
  video.srcObject=null;boton.textContent='Leer con IA';aviso.textContent=msg
 }
 async function fotograma(s,canvas,ctx){
  let fuente=video,w=video.videoWidth,h=video.videoHeight;
  if(s.captura){try{const bm=await s.captura.grabFrame();fuente=bm;w=bm.width;h=bm.height}catch{}}
  if(!w||!h)throw Object.assign(new Error('sin imagen'),{negro:true});
  canvas.width=Math.min(1280,w);canvas.height=Math.round(h*canvas.width/w);
  ctx.drawImage(fuente,0,0,canvas.width,canvas.height);fuente.close?.();
  const px=ctx.getImageData(0,0,canvas.width,canvas.height).data;let suma=0;
  for(let i=0;i<px.length;i+=4*97)suma+=px[i]+px[i+1]+px[i+2];
  if(suma/(px.length/(4*97))<6)throw Object.assign(new Error('negro'),{negro:true});
  mini.getContext('2d').drawImage(canvas,0,0,mini.width,mini.height);vista.hidden=false
 }
 async function preguntar(s,canvas){
  const datos=canvas.toDataURL('image/jpeg',.75).split(',')[1],m=(modelo.value.trim()||MODELO).replace(/[^a-z0-9.\-]/gi,'');
  s.control=new AbortController();const corte=setTimeout(()=>s.control.abort(),25000);
  try{
   const r=await peticion(`models/${m}:generateContent`,{method:'POST',signal:s.control.signal,
    body:JSON.stringify({contents:[{parts:[{text:instrucciones()},{inline_data:{mime_type:'image/jpeg',data:datos}}]}],
     generationConfig:{temperature:0,responseMimeType:'application/json',responseSchema:esquema,...(/2\.5-flash/.test(m)?{thinkingConfig:{thinkingBudget:0}}:{})}})});
   if(!r.ok)throw await error(r);
   const j=await r.json(),t=j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('');
   return JSON.parse(t||'{}')
  }finally{clearTimeout(corte)}
 }
 function traducir(res){
  const sp=l=>(Array.isArray(l)?l:[]).map(n=>buscar(especies,n)).filter(Boolean);
  const unicos=l=>[...new Set(l)];
  const fase=res.fase==='seleccion'?'s':res.fase==='combate'?'c':undefined;
  const mio=unicos(sp(res.mio)),rival=unicos(sp(res.rival));
  const ps=[(res.ps_mio||[]).map(x=>[buscar(especies,x.pokemon),x.maximo>0?Math.min(100,Math.max(0,x.actual/x.maximo*100)):NaN]),
   (res.ps_rival||[]).map(x=>[buscar(especies,x.pokemon),Math.min(100,Math.max(0,+x.porcentaje))])].map(l=>l.filter(([s,v])=>s&&Number.isFinite(v)));
  const vistos=(res.usados||[]).filter(u=>u.lado==='rival').map(u=>[buscar(especies,u.pokemon),buscar(movimientos,u.movimiento)]).filter(([s,k])=>s&&k);
  return {fase,lados:[mio.length===6?mio:[],rival.length===6?rival:[]],elegidos:fase==='s'?sp(res.elegidos):undefined,
   activos:fase==='c'?[unicos(sp(res.activos_mio)),unicos(sp(res.activos_rival))]:undefined,ps:fase==='c'?ps:undefined,vistos}
 }
 const igual=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const ver=l=>l.map(s=>nombre.get(s)||s).join(', ');
 function mostrar(t){
  const li=[];
  li.push('Pantalla: '+(t.fase==='s'?'selección de equipo':t.fase==='c'?'combate':'sin combate (no cambia nada)'));
  if(t.lados[0].length)li.push('Mi equipo: '+ver(t.lados[0]));
  if(t.lados[1].length)li.push('Rival: '+ver(t.lados[1]));
  if(t.elegidos?.length)li.push('Mis elegidos: '+ver(t.elegidos));
  if(t.activos){if(t.activos[0].length)li.push('En el campo (yo): '+ver(t.activos[0]));if(t.activos[1].length)li.push('En el campo (rival): '+ver(t.activos[1]))}
  if(t.ps)t.ps.forEach((l,n)=>l.forEach(([s,v])=>li.push(`PS ${n?'rival':'míos'} · ${nombre.get(s)||s}: ${Math.round(v)} %`)));
  if(t.vistos.length)li.push('El rival usó: '+t.vistos.map(([s,k])=>`${nombre.get(s)||s} → ${ataques.find(a=>a[0]===k)?.[1]||k}`).join(' · '));
  if(t.pendiente)li.push('Equipo nuevo detectado: se aplica si la siguiente lectura coincide.');
  resumen.innerHTML=li.map(x=>'<li>'+x.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))+'</li>').join('')
 }
 async function iniciar(){
  if(sesion)return parar();
  if(!clave()){aviso.textContent='Pega primero tu clave de Gemini (paso 1).';campo.focus();return}
  persistir();
  const s=sesion={};boton.textContent='Detener lectura';
  try{
   const stream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:5},audio:false});
   if(sesion!==s){stream.getTracks().forEach(t=>t.stop());return}
   s.stream=stream;const pista=stream.getVideoTracks()[0];pista.onended=()=>{if(sesion===s)parar('Se dejó de compartir la ventana.')};
   if('ImageCapture' in window)s.captura=new ImageCapture(pista);
   video.srcObject=stream;await video.play().catch(()=>{});
  }catch{if(sesion===s)parar('No se pudo compartir la ventana. Usa Chrome o Edge en el ordenador y permite compartir.');return}
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
  let lecturas=0,previo=[[],[]],seguidos=0,reintento=false;
  aviso.textContent='Leyendo la primera imagen…';
  async function ciclo(){
   if(sesion!==s)return;let espera=Number(cada.value)*1000;
   try{
    await fotograma(s,canvas,ctx);
    const res=await preguntar(s,canvas);if(sesion!==s)return;
    const t=traducir(res);
    // Un equipo completo solo cambia si dos lecturas seguidas coinciden: evita saltos por un fallo puntual.
    t.lados=t.lados.map((l,n)=>{if(!l.length)return l;const ok=igual(l,previo[n]);previo[n]=l;if(!ok)t.pendiente=true;return ok?l:[]});
    aplicar(t);mostrar(t);lecturas++;seguidos=0;reintento=false;
    aviso.textContent=`IA activa · ${t.fase==='s'?'Selección':t.fase==='c'?'Combate':'Esperando combate'} · ${lecturas} lectura${lecturas>1?'s':''} · Siguiente en ${cada.value} s`
   }catch(e){
    if(sesion!==s)return;seguidos++;
    if(e.negro)aviso.textContent='La imagen llega en negro. No minimices el proyector de OBS y comprueba el permiso de grabar pantalla.';
    else if(e.clave)return parar('La clave no es válida o no tiene permiso. Vuelve al paso 1 y pulsa «Probar clave».');
    else if(e.estado===404&&!reintento){reintento=true;try{await modelos();aviso.textContent='Ese modelo no existe. Pruebo con '+modelo.value+'…';espera=1000}catch{return parar('Ese modelo no existe. Pulsa «Probar clave» para elegir otro.')}}
    else if(e.estado===404)return parar('No encuentro un modelo válido. Pulsa «Probar clave» y elige uno en Opciones avanzadas.');
    else if(e.estado===429){espera=Math.max(30000,espera*2);aviso.textContent=`Límite de lecturas del plan gratis. Espero ${espera/1000} s y sigo. Sube «Leer cada» o usa un modelo flash-lite.`}
    else if(e.estado===400)aviso.textContent='Gemini no aceptó la petición: '+(e.message||'revisa el modelo en Opciones avanzadas')+'.';
    else aviso.textContent='La IA no respondió a tiempo. Lo intento otra vez…';
    if(seguidos>=8)return parar('Demasiados fallos seguidos. Revisa la clave, la conexión y la ventana compartida, y vuelve a empezar.')
   }
   if(sesion===s)reloj.esperar(espera,ciclo)
  }
  ciclo()
 }
 boton.onclick=iniciar;return ()=>{if(sesion)parar();reloj.fin()}
}
