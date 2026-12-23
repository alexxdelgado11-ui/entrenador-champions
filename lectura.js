// El lector de letras (Tesseract) se descarga la primera vez que hace falta, y es el mismo para OBS, las grabaciones y las capturas de equipos.
const TESSERACT='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/';let tesseractPedido=null;
function cargaTesseract(){
 return tesseractPedido??=new Promise((ok,mal)=>{
  if(window.Tesseract)return ok();
  const s=document.createElement('script');s.src=TESSERACT+'tesseract.min.js';s.onload=ok;s.onerror=()=>{s.remove();mal(Error('red'))};document.head.append(s)
 }).then(()=>{window.Tesseract??=window.exports?.Tesseract},e=>{tesseractPedido=null;throw e})   // la calculadora deja un «exports» en la página y la librería se guarda ahí
}
const lectorLetras=async l=>{await cargaTesseract();return Tesseract.createWorker(l,1,{workerPath:TESSERACT+'worker.min.js'})};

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
   await cargaTesseract();
   if(sesion!==turno)return;
   const worker=await lectorLetras('spa');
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

// Retira la configuración antigua de Directos. El chat usa sessionStorage.
try{localStorage.removeItem('ec-ia')}catch{}
