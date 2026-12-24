// Pone al día la página cuando hay una versión nueva. El navegador puede guardar la anterior unos minutos, y como app en el móvil no hay botón de recargar.
// Al abrir, o al volver a la página, pide index.html sin caché y compara los archivos con versión (?v=). No toca nada de lo guardado.
(()=>{
 const VER=/(?:src|href)="([^"]+\?v=[^"]+)"/g;
 let ultima=0,tocada=false;
 for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{tocada=true},{passive:true,capture:true});
 const quieta=/\bobs\b|solo-|en-vivo|presentacion|en-clave/;
 async function mira(){
  if(document.hidden||!navigator.onLine||Date.now()-ultima<60000||quieta.test(document.documentElement.className+location.hash))return;
  ultima=Date.now();
  try{
   // «reload» también renueva la copia guardada: al recargar ya sale la nueva.
   const r=await fetch('./',{cache:'reload'});if(!r.ok)return;
   const nuevos=[...(await r.text()).matchAll(VER)].map(m=>m[1]),hay=new Set([...document.querySelectorAll('script[src],link[href]')].map(x=>x.getAttribute('src')||x.getAttribute('href')));
   const faltan=nuevos.filter(u=>!hay.has(u));if(!nuevos.length||!faltan.length)return;
   // Una sola recarga por versión: si algo falla, no se queda dando vueltas.
   const marca=faltan.join();let ya='';try{ya=sessionStorage.getItem('ec-version');sessionStorage.setItem('ec-version',marca)}catch{return}
   if(ya===marca)return;
   if(!tocada&&!document.querySelector('dialog[open]'))return location.reload();
   aviso()
  }catch{}
 }
 // Si ya la estás usando, no se recarga sola: se ofrece.
 function aviso(){
  const z=document.createElement('div');z.className='nuevaVersion';z.setAttribute('role','status');
  z.innerHTML='<span>Hay una versión nueva de la página.</span><button>Actualizar</button><button aria-label="Cerrar">✕</button>';
  const [si,no]=z.querySelectorAll('button');si.onclick=()=>location.reload();no.onclick=()=>z.remove();
  document.body.append(z)
 }
 addEventListener('load',()=>setTimeout(mira,300));
 addEventListener('pageshow',e=>{if(e.persisted){tocada=false;mira()}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)mira()});
})();
