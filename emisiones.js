// Solo los enlaces del directorio pueden aparecer en Inicio.
const Emisiones=(()=>{
 const destacados=['aleexxdm','pokeflacovgc'];
 const canales=[
  ...destacados.map(id=>[id,id,id]),
  ['Riopaser','Riopaser','riopaser'],
  ['PokeAlex','pokealexvgc','pokealexvgc'],
  ['LenVGC','lenvgc'],
  ['CybertronVGC','cybertronvgc'],
  ['James Baek','jameswbaekpkmn']
 ];
 const estado='https://raw.githubusercontent.com/alexxdelgado11-ui/entrenador-champions/estado-directos/actual.json';
 async function leer(url){
  const r=await fetch(url,{signal:AbortSignal.timeout(8500),referrerPolicy:'no-referrer',cache:'no-store'});
  if(!r.ok)throw Error('Sin respuesta');
  return r.text()
 }
 function recientes(datos,ahora){
  const edad=ahora-datos.fecha;
  return edad>=0&&edad<20*60000&&Array.isArray(datos.youtube)?datos.youtube:[]
 }
 function perfiles(){
  return destacados.map(id=>{
   const redes=[['Twitch','https://www.twitch.tv/'],['Kick','https://kick.com/'],['YouTube','https://www.youtube.com/@']];
   return `<div><strong>${id}</strong>${redes.map(([red,base])=>`<a href="${base}${id}" target="_blank" rel="noopener" aria-label="${red} de \u2063${id}\u2063">${red}</a>`).join('')}</div>`
  }).join('')
 }
 async function inicio(z,lista){
  const activos=canales.filter(([nombre])=>destacados.includes(nombre)||lista.some(c=>c.nombre===nombre));
  const twitch=activos.filter(c=>c[2]);
  z.textContent='Comprobando directos…';
  const enlaces=[];
  let respuestas=0;
  await Promise.allSettled([
   ...twitch.map(async([nombre,,id])=>{
    const respuesta=(await leer('https://decapi.me/twitch/uptime/'+id)).trim();
    if(/^\d+ (?:day|hour|minute|second)s?\b/i.test(respuesta)){
     enlaces.push([nombre+' · Twitch','https://www.twitch.tv/'+id]);respuestas++
    }else if(/ is offline\.?$/i.test(respuesta))respuestas++
   }),
   (async()=>{
    const datos=JSON.parse(await leer(estado));
    for(const id of recientes(datos,Date.now())){
     const canal=activos.find(c=>c[1]===id);
     if(canal)enlaces.push([canal[0]+' · YouTube','https://www.youtube.com/@'+id+'/live'])
    }
    if(recientes(datos,Date.now())===datos.youtube&&datos.consultados===canales.length)respuestas++
   })()
  ]);
  if(!z.isConnected)return;
  z.replaceChildren();
  if(!enlaces.length)z.textContent=respuestas?'Sin directos confirmados.':'No se han podido comprobar los directos.';
  for(const [nombre,url] of enlaces){
   const a=document.createElement('a');a.textContent='● Ver a \u2063'+nombre+'\u2063';a.href=url;a.target='_blank';a.rel='noopener';z.append(a)
  }
  const nota=document.createElement('small');
  nota.textContent='Twitch y YouTube · '+(respuestas<twitch.length+1?'Comprobación parcial. ':'')+'Sin comprobación automática en Kick ni TikTok.';
  z.append(nota)
 }
 return {canales,perfiles,inicio,recientes}
})();
if(typeof module!=='undefined')module.exports=Emisiones;
