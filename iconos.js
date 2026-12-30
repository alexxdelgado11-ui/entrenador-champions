// Iconos animados: prepara los iconos SVG para que iconos.css pueda dibujarlos y moverlos.
// La barra también activa los gestos en móvil y adelanta la carga de las dos herramientas al entrar por enlace.
(()=>{
 const raiz=document.documentElement,nav=document.getElementById('nav');
 if(!nav)return;
 // Aprovechar la espera de los datos iniciales solo en enlaces directos.
 if(/^#(analisis|velocidades)$/.test(location.hash)){
  import('./equipo-meta.mjs?v=1').catch(e=>console.warn('equipo-meta',e));
 }
 if(raiz.matches('[data-movil],[data-horizontal]')||Math.min(screen.width,screen.height)<=600&&navigator.maxTouchPoints){
  import('./deslizar.mjs?v=1').catch(e=>console.warn('deslizar',e));
 }
 const prepara=()=>{
  nav.querySelectorAll('button').forEach((b,i)=>{
   b.style.setProperty('--i',i);
   const s=b.querySelector('svg');if(!s||s.dataset.ic)return;s.dataset.ic=1;
   // «Más» es un solo trazo con tres puntos: se separa en tres para que salten uno a uno.
   const p=s.querySelector('path');
   if(b.dataset.n==='mas'&&p&&s.children.length===1){
    const ns='http://www.w3.org/2000/svg';p.remove();
    [5,12,19].forEach(x=>{const d=document.createElementNS(ns,'path');d.setAttribute('d',`M${x} 12h.01`);s.append(d)});
   }
   s.querySelectorAll('path,circle,rect').forEach(e=>e.setAttribute('pathLength','1'));
  });
 };
 prepara();
 // La barra se vuelve a pintar al cambiar de idioma: se prepara de nuevo cada vez.
 new MutationObserver(prepara).observe(nav,{childList:true});
 // El dibujo de entrada solo se hace una vez, al abrir la página.
 // Se quita al acabar el último trazo (la página tarda en arrancar y un reloj fijo se lo saltaría).
 raiz.classList.add('ic-entra');
 // Se escucha en la barra entera porque puede volver a pintarse (idioma) mientras se dibuja.
 const fin=()=>raiz.classList.remove('ic-entra');
 nav.addEventListener('animationend',e=>{if(e.animationName==='ic-dibuja'&&e.target===[...nav.querySelectorAll('svg :is(path,circle,rect)')].pop())fin()});
 setTimeout(fin,5000);
 // Vuelve a hacer el gesto de un icono (al tocarlo, aunque ya sea la sección actual).
 const gesto=b=>{if(raiz.classList.contains('ic-entra'))return;const t=b?[...b.querySelectorAll('svg *')]:[];t.forEach(e=>e.style.setProperty('animation','none','important'));t[0]?.getBoundingClientRect();t.forEach(e=>e.style.removeProperty('animation'))};
 nav.addEventListener('click',e=>{const b=e.target.closest('button');setTimeout(()=>gesto(b),30)});
 // El icono de la sección actual repite su gesto cada 4 segundos, para que la barra tenga vida.
 setInterval(()=>{if(!document.hidden)gesto(nav.querySelector('button[aria-current]'))},4000);
})();
