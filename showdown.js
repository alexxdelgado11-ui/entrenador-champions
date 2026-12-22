// Lee la copia de todos los equipos de Pokémon Showdown y los enlaces de un equipo suelto. Todo se queda en el navegador.
// Vale el texto de «Backup/Restore» y también lo que Showdown guarda por dentro (localStorage «showdown_teams»), que es lo que trae el marcador.
const Showdown=(()=>{
 const EV=['HP','Atk','Def','SpA','SpD','Spe'];
 // Un Pokémon comprimido: mote|especie|objeto|habilidad|movimientos|naturaleza|puntos|sexo|ivs|shiny|nivel|…
 // «habilidad» recibe la especie y el hueco (0, 1, H) cuando Showdown no guarda el nombre.
 function abre(texto,habilidad){
  return texto.split(']').filter(x=>x.includes('|')).map(z=>{
   const [mote,especie,objeto,hab='',movs='',naturaleza,puntos='',sexo,,shiny]=z.split('|');
   const s=especie||mote,a=/^([01HS]?)$/.test(hab)?habilidad(s,hab||'0'):hab,ev=puntos.split(',').map((v,i)=>+v?`${+v} ${EV[i]}`:'').filter(Boolean);
   return [(especie?`${mote} (${especie})`:mote)+(/^[MF]$/.test(sexo)?` (${sexo})`:'')+(objeto?' @ '+objeto:''),a&&'Ability: '+a,shiny&&'Shiny: Yes',ev.length&&'EVs: '+ev.join(' / '),naturaleza&&naturaleza+' Nature',...movs.split(',').filter(Boolean).map(m=>'- '+m)].filter(Boolean).join('\n')
  }).join('\n\n')
 }
 const ficha=(formato,ruta,texto)=>({formato:formato.replace(/-box$/,''),nombre:ruta.slice(ruta.lastIndexOf('/')+1).trim(),texto});
 function lee(t,habilidad=()=>''){
  t=String(t||'').replace(/\r/g,'');
  const cab=[...t.matchAll(/^===\s*(?:\[([^\]]*)\])?\s*(.*?)\s*===\s*$/gm)];
  if(cab.length)return cab.map((m,i)=>ficha(m[1]||'',m[2],t.slice(m.index+m[0].length,cab[i+1]?.index).trim()));
  // «id[formato]carpeta/nombre|equipo»: el id solo está en los equipos subidos a su cuenta
  return t.split('\n').map(l=>/^(?:\d+\[)?(?:([a-z0-9-]*)\])?([^|]*)\|(.*\|.*\|.*\|.*)$/.exec(l.trim())).filter(Boolean).map(m=>ficha(m[1]||'',m[2],abre(m[3],habilidad)))
 }
 // gen9championsvgc2026regmd → Champions · Reg M-D
 function formato(f){
  const champions=/champions/.test(f),r=/reg(m?)([a-z])(?:bo3)?$/.exec(f),anio=/vgc(\d{4})/.exec(f);
  return {champions,reg:r?(r[1]?'M-':'')+r[2].toUpperCase():'',nombre:champions||anio?[champions?'Champions':'VGC '+anio[1],r&&'Reg '+(r[1]?'M-':'')+r[2].toUpperCase()].filter(Boolean).join(' · '):f}
 }
 // Pokepaste se lee directo. Los de Showdown pasan por el servidor de Combates, que puede tardar un minuto en despertar.
 // psim.us/t/123, teams.pokemonshowdown.com/view/123-clave y pokepast.es/abc
 function enlace(t){
  let m=/^\s*(?:https?:\/\/)?(?:psim\.us\/t|teams\.pokemonshowdown\.com\/view)\/(\d+)(?:-(\w+))?\/?\s*$/i.exec(t);
  if(m)return {de:'showdown',url:(globalThis.SERVIDOR_COMBATES||'')+'/equipo-showdown?id='+m[1]+(m[2]?'&clave='+m[2]:'')};
  m=/^\s*(?:https?:\/\/)?pokepast\.es\/([0-9a-f]+)(?:\/\w*)?\/?\s*$/i.exec(t);
  return m?{de:'pokepaste',url:`https://pokepast.es/${m[1]}/json`}:null
 }
 async function baja({de,url},habilidad){
  const r=await fetch(url,{signal:AbortSignal.timeout(de==='showdown'?90000:12000)});if(!r.ok)throw Error('red');
  const d=await r.json()
  if(de==='pokepaste')return {nombre:d.title||'',texto:d.paste||''};
  if(!d.team)throw Error('privado');
  return {nombre:d.title||'',texto:abre(d.team,habilidad)}
 }
 return {lee,abre,formato,enlace,baja}
})();
globalThis.Showdown=Showdown;
