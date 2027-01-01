// Equipos que no hacen falta para abrir la página. Se piden después y se juntan con los de datos/, que mandan si coinciden.
// suckerpunch.json: ruta, jugador, evento, día, puesto, victorias, derrotas, empates y hoja. limitless.json: fichas.
// detalles.json: hoja publicada de equipos que en datos/ solo llevan los seis nombres. Lo usa también revisar.html.
const EquiposPartes=(()=>{
 const V='7',trae1=async n=>{const r=await fetch('equipos-partes/'+n+'.json?v='+V);if(!r.ok)throw Error(n+' '+r.status);return r.json()};
 async function trae(){
  const [listas,fichas,detalles]=await Promise.all(['suckerpunch','limitless','detalles'].map(trae1));
  return {listas,fichas,detalles}
 }
 const base={regulacion:'M-D',tipo:'meta',codigo:'',pais:'',estilos:[],frase:''};
 // Devuelve una lista nueva: primero lo diario, luego las fichas fijas, los de siempre y las listas de Suckerpunch
 function junta(equipos,{listas,fichas},marca){
  const i=Math.max(0,equipos.indexOf(marca)),ids=new Set(equipos.map(e=>e.id)),diarios=new Set(equipos.slice(0,i).map(e=>e.enlace)),enlaces=new Set(equipos.map(e=>e.enlace));
  const libre=vistos=>e=>!ids.has(e.id)&&!vistos.has(e.enlace)&&ids.add(e.id);
  const F=fichas.map(e=>({...base,nombre:'Equipo de '+e.autor,nombre_en:'Team by '+e.autor,...e})).filter(libre(diarios));
  const L=listas.map(([ruta,autor,evento,fecha,puesto,v,d,t,equipo])=>({...base,id:'vgc-'+ruta.replace('/','-'),nombre:'Equipo de '+autor,nombre_en:'Team by '+autor,autor,fecha,evento,puesto,origen:'torneo',
   fuente:'Suckerpunch · '+evento,enlace:'https://suckerpunch.gg/teams/list/'+ruta+'/',balance:[v+' victorias',d+' derrotas',t?t+' empates':''].filter(Boolean).join(' · '),equipo})).filter(libre(enlaces));
  // El dibujo Fantasía no cambia la especie competitiva. Conservar intacta la hoja original.
  return [...equipos.slice(0,i),...F,...equipos.slice(i),...L].map(e=>{
   if(!e.equipo?.includes('Vivillon-Fancy'))return e
   return {...e,equipo:e.equipo.replace(/^Vivillon-Fancy(?=\s+@|\s*$)/gm,'Vivillon')}
  })
 }
 return {trae,junta}
})();
