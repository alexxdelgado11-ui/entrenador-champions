// Campos opcionales del catálogo. Nunca sustituir la ficha publicada por un set habitual.
const Catalogo = (() => {
 const codigos={'España':'ES','Japón':'JP','Estados Unidos':'US','Reino Unido':'GB','Italia':'IT','Francia':'FR','Alemania':'DE','Brasil':'BR','México':'MX','Filipinas':'PH','India':'IN','Serbia':'RS','Malasia':'MY','Singapur':'SG','Taiwán':'TW','Corea del Sur':'KR','Australia':'AU','Canadá':'CA','Argentina':'AR','Chile':'CL','Colombia':'CO','Perú':'PE','Portugal':'PT','Países Bajos':'NL','China':'CN','Suiza':'CH','Austria':'AT','Tailandia':'TH','Indonesia':'ID','Bélgica':'BE','Polonia':'PL','Nueva Zelanda':'NZ','Hong Kong':'HK','República Dominicana':'DO','Costa Rica':'CR','Ecuador':'EC','Uruguay':'UY','Venezuela':'VE'};
 function bandera(p){
  const c=codigos[p];
  return typeof c==='string'?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)))+' ':''
 }
 const origenes={torneo:'Torneo',ladder:'Clasificatorios (ladder)',comunidad:'Comunidad',creador:'Creador',pendiente:'Origen pendiente'};
 function datos(e){
  const fuente=e.fuente||'',frase=e.frase||'';
  const gana=/^Ganó /i.test(frase)||/^Ganó /i.test(fuente)||/^Equipo ganador de /i.test(e.nombre);
  const posicion=fuente.match(/^(\d+)\.?º en /);
  const puesto=Number(e.puesto)||(gana?1:posicion?+posicion[1]:0);
  let evento=e.evento||e.regional||'';
  if(!evento&&(/^Ganó /.test(frase)||posicion||/^Ganó /.test(fuente)))evento=fuente.replace(/^(Ganó |\d+\.?º en )/,'').replace(/, \d+-\d+$| \(\d+ jugadores\)$/,'');
  if(!evento&&/ \(Suckerpunch eventos\)$/.test(fuente)&&!/^Torneo VGC|^Liga VGC/.test(fuente))evento=fuente.split(' (')[0];
  const origen=Object.hasOwn(origenes,e.origen)?e.origen:
   evento||puesto||/Suckerpunch eventos|Limitless|PBL 2027/.test(fuente)?'torneo':
   /ladder|clasificatorios/i.test(fuente)?'ladder':
   /Vídeo de|Captura de/.test(fuente)?'creador':
   /^(ChampTeams|PokeFeed|Publicado en GuildMeta)/.test(fuente)?'comunidad':'pendiente';
  return {evento,puesto,origen,resultado:e.resultado||(puesto?puesto+'.º':/top 8/i.test(fuente)?'Top 8':'')}
 }
 function faltas(texto){
  return texto.trim().split(/\r?\n\s*\r?\n/).map(b=>[
   !/ @ /.test(b)&&'objeto',!/^\s*(Ability|Habilidad):\s*\S/im.test(b)&&'habilidad',
   !/ Nature\s*$/im.test(b)&&'naturaleza',(b.match(/^\s*-\s*\S/gm)||[]).length<4&&'movimientos',
   !/^\s*EVs:\s*\d/im.test(b)&&'puntos'
  ].filter(Boolean))
 }
 function clasifica(lista,modo){
  if(!modo)return lista;
  const grupos=new Map;
  for(const e of lista){
   if(e.origen!=='torneo'||!e.puesto||e.puesto>3)continue;
   const claves=modo==='estilo'?e.est:[e.evento].filter(Boolean);
   for(const k of claves){
    if(modo==='regional'&&!e.regional&&!/regional/i.test(k))continue;
    const id=k.toLowerCase();
    if(!grupos.has(id))grupos.set(id,[]);
    grupos.get(id).push(e)
   }
  }
  return [...grupos].map(([grupo,l])=>({grupo,lista:l.sort((a,b)=>a.puesto-b.puesto||(b.fecha||'').localeCompare(a.fecha||'')).slice(0,3)}))
 }
 const coste=(puntos,movimientos,naturaleza,habilidad)=>2*puntos+100*movimientos+200*Number(naturaleza)+400*Number(habilidad);
 function reloj(fecha,ahora){
  const segundos=Math.max(0,Math.ceil((Date.parse(fecha)-ahora)/1000));
  return [Math.floor(segundos/86400)+' d',Math.floor(segundos/3600)%24+' h',Math.floor(segundos/60)%60+' min',segundos%60+' s'].join(' ')
 }
 return {bandera,origenes,datos,faltas,clasifica,coste,reloj}
})();
