// Cuenta las visitas con GoatCounter, sin cookies. Panel: https://entrenadorchampions.goatcounter.com
// Solo manda el nombre del apartado. Nunca la dirección entera: los enlaces compartidos llevan equipos y partidas dentro.
(()=>{
 const WEB='alexxdelgado11-ui.github.io',CUENTA='https://entrenadorchampions.goatcounter.com/count';
 // Fuera quedan el lector, las pruebas en local y las capas de OBS
 if(location.hostname!==WEB||/\bobs\b/.test(location.hash))return;
 const pagina=/(404|contacto|quien-soy|privacidad|revisar)/.exec(document.currentScript.dataset.pagina||'')?.[1];
 let ultimo='';
 function cuenta(){
  const p=pagina||document.body.dataset.tab||'inicio';
  if(p===ultimo||!window.goatcounter?.count)return;
  ultimo=p;window.goatcounter.count({path:'/'+p,title:p})
 }
 window.goatcounter={no_onload:true};
 const s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.dataset.goatcounter=CUENTA;
 s.onload=()=>{cuenta();if(!pagina)new MutationObserver(cuenta).observe(document.body,{attributes:true,attributeFilter:['data-tab']})};
 document.head.append(s)
})();
