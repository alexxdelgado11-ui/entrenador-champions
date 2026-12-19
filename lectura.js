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
 const MODELO='gemini-2.5-flash';
 const normal=s=>' '+String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
 const indice=e=>e.map(([id,n])=>[id,normal(n)]).sort((a,b)=>b[1].length-a[1].length);
 const especies=indice(nombres),movimientos=indice(ataques);
 const buscar=(lista,texto)=>{const t=normal(texto);if(t.trim()==='')return;return lista.find(([,n])=>t===n)?.[0]||lista.find(([,n])=>t.includes(n))?.[0]};
 const guardado=()=>{try{return JSON.parse(localStorage.getItem('ec-ia'))||{}}catch{return {}}};
 const guardar=c=>{try{localStorage.setItem('ec-ia',JSON.stringify(c))}catch{}};
 const ini=guardado();campo.value=ini.clave||'';modelo.value=ini.modelo||MODELO;if(ini.cada)cada.value=ini.cada;
 const persistir=()=>guardar({clave:campo.value.trim(),modelo:modelo.value.trim()||MODELO,cada:cada.value});
 campo.onchange=modelo.onchange=cada.onchange=persistir;
 get('iaBorrar').onclick=()=>{campo.value='';try{localStorage.removeItem('ec-ia')}catch{};aviso.textContent='Clave borrada de este navegador.'};
 const texto={type:'STRING'},lista={type:'ARRAY',items:texto};
 const esquema={type:'OBJECT',properties:{
  fase:{type:'STRING',enum:['seleccion','combate','otro']},
  mio:lista,rival:lista,elegidos:lista,activos_mio:lista,activos_rival:lista,
  ps_mio:{type:'ARRAY',items:{type:'OBJECT',properties:{pokemon:texto,actual:{type:'INTEGER'},maximo:{type:'INTEGER'}},required:['pokemon','actual','maximo']}},
  ps_rival:{type:'ARRAY',items:{type:'OBJECT',properties:{pokemon:texto,porcentaje:{type:'NUMBER'}},required:['pokemon','porcentaje']}},
  usados:{type:'ARRAY',items:{type:'OBJECT',properties:{lado:{type:'STRING',enum:['mio','rival']},pokemon:texto,movimiento:texto},required:['lado','pokemon','movimiento']}}
 },required:['fase']};
 const instrucciones=()=>{const [a,b]=equipos(),dcha=get('iaInvertir').checked;return `Eres el lector de pantalla de un panel de directos de Pokémon Champions (combates VGC, normalmente dobles). Analiza la captura y responde solo con el JSON pedido.
- fase: "seleccion" si es la pantalla de elegir equipo (se ven los dos equipos de seis), "combate" si es un combate, "otro" en cualquier otro caso.
- Mi equipo sale a la ${dcha?'derecha':'izquierda'} en la selección y abajo en el combate. El rival, a la ${dcha?'izquierda':'derecha'} en la selección y arriba en el combate.
- Escribe los nombres de Pokémon y movimientos en inglés oficial (como Pokémon Showdown, p. ej. "Garchomp", "Rotom-Wash", "Moonblast"), aunque la pantalla esté en otro idioma. Las megaevoluciones, con el nombre base.
- mio y rival: los seis Pokémon de cada equipo en la selección, en orden de arriba abajo. Vacío si no se ven.
- elegidos: mis Pokémon ya elegidos en la selección, en el orden elegido.
- activos_mio y activos_rival: los Pokémon que están ahora en el campo durante el combate.
- ps_mio: mis PS visibles (actual y máximo). ps_rival: porcentaje de vida del rival (0-100).
- usados: movimientos anunciados en el texto del combate, del tipo "X usó Y".
- Si no estás seguro de algo, déjalo fuera. No inventes.
Pistas: mi equipo guardado es ${a.join(', ')||'desconocido'}; el rival podría ser ${b.join(', ')||'desconocido'}.`};
 let sesion;
 function parar(msg='Lectura con IA detenida.'){
  const s=sesion;sesion=null;
  s?.stream?.getTracks().forEach(t=>t.stop());clearTimeout(s?.timer);s?.control?.abort();
  video.srcObject=null;video.hidden=true;boton.textContent='Leer con IA';aviso.textContent=msg
 }
 async function preguntar(s,canvas){
  const datos=canvas.toDataURL('image/jpeg',.72).split(',')[1],m=(modelo.value.trim()||MODELO).replace(/[^a-z0-9.\-]/gi,'');
  s.control=new AbortController();
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',signal:s.control.signal,referrerPolicy:'no-referrer',
   headers:{'Content-Type':'application/json','x-goog-api-key':campo.value.trim()},
   body:JSON.stringify({contents:[{parts:[{text:instrucciones()},{inline_data:{mime_type:'image/jpeg',data:datos}}]}],
    generationConfig:{temperature:0,responseMimeType:'application/json',responseSchema:esquema,...(/2\.5-flash/.test(m)?{thinkingConfig:{thinkingBudget:0}}:{})}})});
  if(!r.ok){const e=new Error('http');e.estado=r.status;throw e}
  const j=await r.json(),t=j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('');
  return JSON.parse(t||'{}')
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
 async function iniciar(){
  if(sesion)return parar();
  if(!campo.value.trim()){aviso.textContent='Pega primero tu clave de Gemini.';campo.focus();return}
  persistir();
  const s=sesion={};boton.textContent='Detener lectura';
  try{
   const stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
   if(sesion!==s){stream.getTracks().forEach(t=>t.stop());return}
   s.stream=stream;stream.getVideoTracks()[0].onended=()=>{if(sesion===s)parar('Se dejó de compartir la ventana.')};
   video.hidden=false;video.srcObject=stream;await video.play();
  }catch{if(sesion===s)parar('No se pudo compartir la ventana. Usa un navegador de ordenador y permite compartir.');return}
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');let lecturas=0;
  aviso.textContent='Leyendo la primera captura…';
  async function ciclo(){
   if(sesion!==s)return;let espera=Number(cada.value)*1000;
   try{
    canvas.width=Math.min(1280,video.videoWidth||1280);canvas.height=Math.round((video.videoHeight||720)*canvas.width/(video.videoWidth||1280));
    ctx.drawImage(video,0,0,canvas.width,canvas.height);
    const res=await preguntar(s,canvas);if(sesion!==s)return;
    const t=traducir(res);aplicar(t);lecturas++;
    aviso.textContent=`IA activa · ${t.fase==='s'?'Selección':t.fase==='c'?'Combate':'Sin combate en pantalla'} · Lecturas: ${lecturas}`+(t.vistos.length?' · Rival usó '+t.vistos.length+' movimiento(s)':'')
   }catch(e){
    if(sesion!==s)return;
    if(e.estado===400||e.estado===401||e.estado===403)return parar('La clave no es válida o no tiene permiso. Revísala en Google AI Studio.');
    if(e.estado===404)return parar('Ese modelo no existe. Deja el modelo por defecto en Opciones avanzadas.');
    if(e.estado===429){espera=30000;aviso.textContent='Límite de la IA alcanzado. Espero 30 s y sigo. Sube el intervalo si se repite.'}
    else aviso.textContent='La IA no respondió bien. Lo intento otra vez…'
   }
   if(sesion===s)s.timer=setTimeout(ciclo,espera)
  }
  ciclo()
 }
 boton.onclick=iniciar;return ()=>{if(sesion)parar()}
}
