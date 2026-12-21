// Iconos animados: prepara los iconos SVG para que iconos.css pueda dibujarlos y moverlos.
// No cambia ningún icono: solo añade pathLength, el orden de cada botón y separa los tres puntos de «Más».
(()=>{
 const raiz=document.documentElement,nav=document.getElementById('nav');
 if(!nav)return;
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
 const fin=()=>raiz.classList.remove('ic-entra'),ultimo=[...nav.querySelectorAll('svg :is(path,circle,rect)')].pop();
 if(ultimo)ultimo.addEventListener('animationend',fin,{once:true});
 setTimeout(fin,5000);
})();
