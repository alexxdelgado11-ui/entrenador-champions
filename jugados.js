// «Torneos jugados»: cómo se guarda, se lee y se cuenta cada torneo. No pinta nada: lo pinta jugados-vista.js.
// Lo usan la página y scripts/torneos-jugados.mjs. Pruebas: node --test scripts/torneos-jugados.test.mjs
const Jugados=(()=>{
 const llano=s=>String(s??'').normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const clave=s=>llano(s).replace(/[^\p{L}\p{N}]/gu,'');
 // ---------- regulación ----------
 // «M-D», «Reg MD», «M/D» y «𝗠-𝐃». Sin guion ni «Reg» delante solo vale MD: otras dos letras juntas pueden ser cualquier cosa
 function regDe(t){
  const s=String(t??'').normalize('NFKC'),L=new Set;
  for(const m of s.matchAll(/(?<![\p{L}\p{N}])M\s?[-–/]\s?([A-H])(?![\p{L}\p{N}])/gu))L.add('M-'+m[1]);
  for(const m of s.matchAll(/(?<![\p{L}\p{N}])reg(?:ulation|ulaci[oó]n|ulación)?[\s.:_-]*M[\s/_-]*([A-H])(?![\p{L}\p{N}])/giu))L.add('M-'+m[1].toUpperCase());
  if(/(?<![\p{L}\p{N}])MD(?![\p{L}\p{N}])/u.test(s))L.add('M-D');
  return [...L]
 }
 // Cuándo empezó cada regulación (UTC). Al salir una nueva, añádela aquí: mira «Cuando cambie la regulación» en ACTUALIZAR.md
 const EMPIEZA={'M-D':'2026-12-02T02:00Z'};
 // Manda el nombre: tras salir M-D, muchos torneos llamados «Reg M-D» seguían con el formato M-C de la plantilla.
 // Por eso un formato que ya había caducado ese día no basta. '' si no está clara
 function regulacion(formato,nombre,fecha){
  const n=regDe(nombre),f=regDe(formato);
  if(n.length)return n.length===1?n[0]:'';
  if(f.length!==1)return '';
  return Object.entries(EMPIEZA).some(([r,d])=>r>f[0]&&Date.parse(fecha)>=Date.parse(d))?'':f[0]
 }
 // Otros juegos de Pokémon con formato propio en Limitless (Escarlata y Púrpura, Espada y Escudo…)
 const otroJuego=f=>/^(SV|VGC\d|\d\dS\d|SWSH|SS|BDSP|USUM|SM|ORAS|XY)/i.test(f||'');
 const individual=n=>/\b(singles?|1\s?v\s?1|6\s?v\s?6|3\s?v\s?3|bss|individual(es)?)\b/i.test(String(n).normalize('NFKC'));
 // Champions no tiene teracristalización y su catálogo es cerrado. hay(id): si ese Pokémon está en el juego
 function esChampions({formato,nombre},clasificacion,hay){
  if(otroJuego(formato)||individual(nombre))return false;
  const dice=!!regDe(formato).length||!!regDe(nombre).length||/champions/i.test(String(nombre).normalize('NFKC')),M=clasificacion.flatMap(p=>p.decklist||[]);
  if(M.length){
   if(M.filter(m=>m.tera&&m.tera!=='null').length>M.length*.2)return false;
   if(M.filter(m=>hay(m.id)||hay(m.name)).length<M.length*.9)return false;
   return dice||M.some(m=>/ite(\s[XYZ])?$/.test(m.item||'')&&!/^(Eviolite)$/.test(m.item))
  }
  return dice
 }
 // ---------- guardar ----------
 // Los textos van una sola vez, en t. Cada Pokémon es [nombre, objeto, habilidad, naturaleza, ...movimientos] con sus números; 0 es «no publicado»
 function compacta(lista,detalles,S,nombreDe=m=>m.name){
  const t=[''],N=new Map([['',0]]),n=s=>{s=String(s??'').trim();if(!N.has(s)){N.set(s,t.length);t.push(s)}return N.get(s)};
  const orden=p=>Number.isInteger(p.placing)&&p.placing>0?p.placing:1e9,num=v=>Number.isFinite(+v)?+v:0;
  const j=[...S].sort((a,b)=>orden(a)-orden(b)||num(b.record?.wins)-num(a.record?.wins)||num(a.record?.losses)-num(b.record?.losses)||String(a.player).localeCompare(String(b.player))).map(p=>[
   orden(p)<1e9?p.placing:0,String(p.name||p.player||'').trim(),String(p.player||''),/^[A-Z]{2}$/.test(p.country||'')?p.country:'',
   num(p.record?.wins),num(p.record?.losses),num(p.record?.ties),p.drop==null?0:Math.max(1,num(p.drop)),
   (Array.isArray(p.decklist)?p.decklist:[]).map(m=>[n(nombreDe(m)),n(m.item),n(m.ability),n(m.nature),...(m.attacks||[]).slice(0,4).map(n)])]);
  return {v:1,id:lista.id,n:String(lista.name||detalles?.name||''),f:lista.date,r:regulacion(lista.format||detalles?.format,lista.name||detalles?.name,lista.date),fo:String(lista.format||''),
   o:String(detalles?.organizer?.name||''),p:String(detalles?.platform||''),t,j}
 }
 // Lo que lleva el índice de cada torneo: lo justo para pintar su tarjeta
 function resumen(T){
  const g=T.j.find(x=>x[0]===1);
  return {id:T.id,n:T.n,f:T.f,r:T.r,j:T.j.length,e:T.j.filter(x=>x[8].length).length,g:g?g[1]:'',q:g?g[8].map(m=>T.t[m[0]]):[]}
 }
 // ---------- leer ----------
 function abre(T){
  if(!T||!Array.isArray(T.t)||!Array.isArray(T.j))throw Error('torneo');
  const x=i=>{const s=String(T.t[i]??'');return /^(x+|\?+|-+|redacted)$/i.test(s)?'':s};   // quien no quiere enseñar un dato escribe «x»
  return {id:T.id,nombre:T.n,fecha:T.f,reg:T.r,organiza:T.o,sitio:T.p,jugadores:T.j.map(([puesto,nombre,usuario,pais,v,d,e,ronda,m],i)=>({i,puesto,nombre,usuario,pais,v,d,e,ronda,
   equipo:(m||[]).map(([s,o,a,n,...mv])=>({s:x(s),i:x(o),a:x(a),n:x(n),m:mv.map(x).filter(Boolean)}))}))}
 }
 // De cada 100 equipos publicados, cuántos llevan cada Pokémon. especie(m) junta las formas que la página trata como una
 function usados(J,especie=m=>m.s){
  const E=J.filter(j=>j.equipo.length),n=new Map;
  for(const j of E)for(const s of new Set(j.equipo.map(especie).filter(Boolean)))n.set(s,(n.get(s)||0)+1);
  return {total:E.length,lista:[...n].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([s,c])=>({s,c,por:c/E.length*100}))}
 }
 // Lista de torneos con sus filtros. dias: 7 o 30 últimos días
 function filtra(L,{q='',reg='',min=0,dias=0}={},ahora=Date.now()){
  const w=llano(q).split(/\s+/).filter(Boolean);
  return L.filter(e=>(!reg||(reg==='?'?!e.r:e.r===reg))&&e.j>=min&&(!dias||ahora-Date.parse(e.f)<=dias*864e5)&&(!w.length||(t=>w.every(p=>t.includes(p)))(llano(e.n))))
 }
 // El mismo texto que copia la página: formato de Showdown, sin puntos porque no se publican
 const texto=E=>E.map(m=>[m.s+(m.i?' @ '+m.i:''),m.a&&'Ability: '+m.a,'Level: 50',m.n&&m.n+' Nature',...m.m.map(k=>'- '+k)].filter(Boolean).join('\n')).join('\n\n');
 return {EMPIEZA,llano,clave,regulacion,otroJuego,individual,esChampions,compacta,resumen,abre,usados,filtra,texto}
})();
if(typeof module!=='undefined')module.exports=Jugados;
