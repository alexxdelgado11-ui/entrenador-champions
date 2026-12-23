// Reglas de «Lo nuevo»: fechas y estados de los torneos, clases de noticias y temas de vídeos. No pinta nada: lo pinta app.js.
// Pruebas: node --test scripts/lo-nuevo.test.mjs
const LoNuevo=(()=>{
 const DIA=864e5,ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};
 // Los datos a veces traen «&amp;». Se devuelve texto plano: quien lo pinta lo pasa por esc(), así que nunca llega a ser HTML
 const texto=s=>typeof s==='string'?s.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|(amp|lt|gt|quot|apos|nbsp));/gi,(m,d,h,n)=>{if(n)return ENT[n.toLowerCase()];const c=d?+d:parseInt(h,16);return c>31&&c<=0x10ffff&&(c<0xd800||c>0xdfff)?String.fromCodePoint(c):m}):s;
 const llano=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 // ---------- torneos ----------
 const simulador=e=>/\(simulador\)/i.test(e.n);
 // Sin emojis ni letras de adorno, para que se lea de un vistazo
 const nombre=n=>{const t=String(n).normalize('NFKC').replace(/\(simulador\)/gi,' ').replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\ufe0f\u200d]/gu,' ').replace(/\s*\|[\s|]*/g,' | ').replace(/\s+/g,' ').replace(/^[\s|]+|[\s|]+$/g,'');return t||String(n)};
 // Los presenciales traen una hora de relleno: solo vale el día, que es el mismo en cualquier zona horaria
 const soloDia=e=>e.ti==='presencial';
 const medianoche=(f,mas=0)=>{const [y,m,d]=f.slice(0,10).split('-').map(Number);return new Date(y,m-1,d+mas).getTime()};
 const inicio=e=>soloDia(e)?medianoche(e.t):Date.parse(e.t);
 // null si no se sabe cuándo acaba
 const fin=e=>soloDia(e)?medianoche(e.fin||e.t,1):Number.isFinite(Date.parse(e.fin))?Date.parse(e.fin):null;
 const fase=(e,ahora=Date.now())=>{const f=fin(e);return ahora<inicio(e)?'antes':f===null?'empezado':ahora<f?'jugando':'acabado'};
 const vivo=(e,ahora)=>['antes','jugando'].includes(fase(e,ahora));
 // Días de calendario entre hoy y una fecha, con la hora del dispositivo
 const dias=(t,ahora=Date.now())=>{const a=new Date(ahora),b=new Date(t);return Math.round((new Date(b.getFullYear(),b.getMonth(),b.getDate())-new Date(a.getFullYear(),a.getMonth(),a.getDate()))/DIA)};
 // abierta, pronto, agotado, clasif, cerrada, empezado o '' si no consta
 function inscripcion(e,ahora=Date.now()){
  if(e.cierre&&Date.parse(e.cierre)<=ahora)return 'cerrada';
  const s=e.es==='pronto'&&e.ins&&Date.parse(e.ins)<=ahora?'abierta':e.es||'';
  if(fase(e,ahora)==='antes')return s;
  // Ya empezado: solo los del propio juego siguen dejando entrar
  return e.ti==='oficial'&&fase(e,ahora)==='jugando'||['agotado','clasif'].includes(s)?s:'empezado'
 }
 const admite=(e,ahora)=>['abierta','pronto',''].includes(inscripcion(e,ahora));
 // Lo que queda de semana, hasta el domingo
 const restoSemana=ahora=>(7-new Date(ahora).getDay())%7;
 function grupo(e,ahora=Date.now()){
  if(fase(e,ahora)==='jugando')return 'jugando';
  const d=dias(inicio(e),ahora);
  return d<=0?'hoy':d===1?'manana':d<=restoSemana(ahora)?'semana':'luego'
 }
 const falta=(t,ahora)=>{const s=Math.max(0,Math.ceil((t-ahora)/1000)),h=Math.floor(s/3600),m=Math.floor(s/60);return h>=1?`${h} h`:`${m} min ${s%60} s`};
 // «Faltan 24 días», «Empieza en 3 h» y, solo en la última hora, con segundos
 function cuenta(e,ahora=Date.now()){
  const f=fase(e,ahora),d=dias(inicio(e),ahora);
  if(f==='acabado')return 'Ya ha terminado';
  if(f==='empezado')return 'Ya ha empezado';
  if(f==='jugando'){const q=dias(fin(e)-1,ahora);return soloDia(e)?(q?`Se juega hasta dentro de ${q} ${q===1?'día':'días'}`:'Último día'):q>1?`Termina en ${q} días`:`Termina en ${falta(fin(e),ahora)}`}
  const c=Date.parse(e.cierre);if(c>ahora&&c<inicio(e)&&inscripcion(e,ahora)==='abierta'){const q=dias(c,ahora);return q>1?`La inscripción cierra en ${q} días`:`La inscripción cierra en ${falta(c,ahora)}`}
  if(soloDia(e)||d>1)return d===1?'Es mañana':`Faltan ${d} días`;
  return `Empieza en ${falta(inicio(e),ahora)}`
 }
 // Cambia cada segundo solo si entra en la última hora
 const urgente=(e,ahora=Date.now())=>[...(soloDia(e)?[]:[inicio(e),fin(e)]),Date.parse(e.cierre)].some(t=>t>ahora&&t-ahora<=36e5);
 // Cuándo avisar: al abrirse la inscripción, un día antes del límite o una hora antes. 0 si ya no tiene sentido
 function aviso(e,ahora=Date.now()){
  if(!['abierta','pronto'].includes(inscripcion(e,ahora))||fase(e,ahora)!=='antes')return 0;
  const abre=inscripcion(e,ahora)==='pronto'?Date.parse(e.ins)||0:0,limite=Date.parse(e.cierre)||inicio(e);
  return [abre,limite-DIA,limite-36e5].find(t=>t>ahora&&t>=abre&&t<limite)||0
 }
 const sitio=e=>{if(e.ti==='oficial')return 'juego';let h='';try{h=new URL(e.url).hostname}catch{}return /(^|\.)limitlesstcg\.com$/.test(h)?'limitless':/(^|\.)rk9\.gg$/.test(h)?'rk9':'otra'};
 const idTorneo=u=>String(u||'').match(/\/([\da-f]{24})(?:\/|$)/)?.[1]||'';
 const clave=e=>idTorneo(e.url)||e.url+'#'+e.n;
 // ---------- noticias ----------
 const GANA=/\b(gana|ganan|ganador\w*|se lleva|se impone|resultados)\b/;
 const CLASES=[['juego',/\b(version|parche|actualizacion|equilibrio|ajustes|mantenimiento|regulacion m-\w es|nueva regulacion|productor)\b/],['regalos',/\b(regal\w+|recoger|gratis|distribucion|colaboracion|desafio global|evento|serie de (retos|desafios))\b/],['torneos',/\b(torneo\w*|regional\w*|internacional|mundial|challenge|cup|copa|clasificatorio|inscripcion\w*)\b/]];
 // Por el título. Si no está claro, '' y solo sale en «Todo»
 const clase=n=>{const t=llano(n.titulo);return GANA.test(t)?'torneos':CLASES.find(([,r])=>r.test(t))?.[0]||(/^limitless$/i.test(n.fuente||'')?'torneos':'')};
 const esResultado=n=>GANA.test(llano(n.titulo));
 const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
 // Último día del que habla la noticia, si lo dice: «hoy», «último día» o «hasta el 28 de diciembre»
 function plazo(n){
  if(!/^\d{4}-\d\d-\d\d$/.test(n.fecha||''))return null;
  const t=llano(n.titulo),x=t+' . '+(esResultado(n)?'':llano(n.texto)),[y,m,d]=n.fecha.split('-').map(Number);
  const f=x.match(/\b(?:hasta el|terminan? el|acaban? el)(?: dia| lunes| martes| miercoles| jueves| viernes| sabado| domingo)* (\d{1,2})(?: de ([a-z]+))?/);
  if(f){let mes=f[2]&&MES.includes(f[2])?MES.indexOf(f[2]):m-1,a=y;if(!(f[2]&&MES.includes(f[2]))&&+f[1]<d)mes++;else if(mes<m-1)a++;return new Date(a,mes,+f[1]).getTime()}
  return /\b(hoy|ultimo dia|ultimas horas)\b/.test(t)?new Date(y,m-1,d).getTime():null
 }
 const terminada=(n,ahora=Date.now())=>{const p=plazo(n);return p!==null&&dias(p,ahora)<0};
 const VACIAS=new Set('para como sobre desde hasta donde cuando puedes puede este esta estos estas ganan gana torneo torneos lleva impone pokemon champions edicion jugadores combates combate diciembre enero febrero marzo resultados entre'.split(' '));
 const palabras=t=>new Set(llano(t).split(/[^\p{L}\p{N}_]+/u).filter(x=>x.length>3&&!VACIAS.has(x)));
 const numeros=t=>new Set([...String(t).matchAll(/\b(?=[IVX])(?:IX|IV|V?I{0,3}|X)\b|\d+(?:\.\d+)*/g)].map(m=>m[0]).filter(Boolean));
 const cruza=(a,b)=>[...a].filter(x=>b.has(x)).length;
 function parecidas(a,b){
  if(Math.abs(Date.parse(a.fecha)-Date.parse(b.fecha))>21*DIA)return false;
  if(a.enlace===b.enlace&&/\/.{12,}/.test(a.enlace.replace(/^https:\/\/[^/]+/,'')))return true;
  // «Resultados del 21: Ana y Leo ganan…» repite las noticias sueltas de Ana y de Leo
  for(const [r,s] of [[a,b],[b,a]])if(/^resultados\b/.test(llano(r.titulo))&&!/^resultados\b/.test(llano(s.titulo))&&esResultado(s)){const quien=llano(s.titulo).split(/ (?:gana|se lleva|se impone)\b/)[0];if(quien.length>4&&llano(r.titulo).includes(quien))return true}
  if(esResultado(a)||esResultado(b))return false;
  const na=numeros(a.titulo),nb=numeros(b.titulo);if(na.size&&nb.size&&!cruza(na,nb))return false;
  const pa=palabras(a.titulo),pb=palabras(b.titulo),n=cruza(pa,pb);
  return n>=3&&n/Math.min(pa.size,pb.size)>=.5
 }
 // [{n, mas:[…]}]: una por hecho, con las repetidas dentro. No se pierde ninguna. Manda la que no ha caducado, la más nueva y la que está traducida
 function agrupa(L,ahora=Date.now()){
  const G=[];
  for(const n of L){const S=G.filter(g=>g.some(x=>parecidas(x,n)));for(const g of S)G.splice(G.indexOf(g),1);G.push([...S.flat(),n])}
  const peso=n=>[terminada(n,ahora)?0:1,/^resultados\b/.test(llano(n.titulo))?1:0,n.fecha||'',n.titulo_en?1:0];
  const orden=(a,b)=>{const p=peso(a),q=peso(b);for(let i=0;i<p.length;i++)if(p[i]!==q[i])return p[i]<q[i]?1:-1;return 0};
  return G.map(g=>{const [n,...mas]=[...g].sort(orden);return {n,mas}}).sort((a,b)=>(b.n.fecha||'').localeCompare(a.n.fecha||''))
 }
 // Lo que conviene saber ya: regulación, parches, regalos e inscripciones. Nunca resultados ni cosas pasadas
 const importantes=(G,ahora=Date.now())=>G.filter(({n})=>!esResultado(n)&&!terminada(n,ahora)&&(clase(n)==='regalos'||/\b(version|parche|actualizacion|mantenimiento|regulacion|inscripcion\w*|plazas|apuntar\w*)\b/.test(llano(n.titulo)))&&dias(medianoche(n.fecha||'1970-01-01'),ahora)>=-21)
  .slice(0,3);
 function diaNoticia(f,ahora=Date.now()){const d=f?-dias(medianoche(f),ahora):99;return d<=0?'hoy':d===1?'ayer':d<=(new Date(ahora).getDay()+6)%7?'semana':'antes'}
 // Idioma de la página enlazada, solo si lo dicen los datos o su propia dirección (/es/, /en-us/)
 const NOM_IDI={es:'español',en:'inglés',ja:'japonés',fr:'francés',it:'italiano',de:'alemán',ko:'coreano',pt:'portugués'};
 const idiomaWeb=n=>{if(n.idioma)return n.idioma;let p='';try{p=new URL(n.enlace).pathname}catch{}return NOM_IDI[p.match(/^\/(es|en|ja|fr|it|de|ko|pt)(?:-[a-z]{2,3})?\//i)?.[1].toLowerCase()]||''};
 // ---------- vídeos ----------
 const TEMAS=[['equipos',/\bequipos?\b/],['torneos',/\b(torneos?|mundial|regional|copa|desafio de victory road|league challenge)\b/],['guias',/^como (?:jugar|usar|montar|construir|combinar|reforzar|aprovechar|llegar|salir)\b|\b(guia|explicad[oa]s?|primeros pasos|para empezar)\b/]];
 // Solo si el título encaja en un tema y nada más que en uno
 const tema=v=>{const t=llano(v.titulo),L=TEMAS.filter(([,r])=>r.test(t));return L.length===1?L[0][0]:''};
 const plataforma=u=>{let h='';try{h=new URL(u).hostname}catch{}return /(^|\.)(youtube\.com|youtu\.be)$/.test(h)?'YouTube':/(^|\.)twitch\.tv$/.test(h)?'Twitch':/(^|\.)kick\.com$/.test(h)?'Kick':''};
 // Primero los que publican en español y, dentro, los que más vídeos han sacado en los últimos siete días
 function ordenCanales(C,V,ahora=Date.now()){
  const o=new Map(C.map(c=>[c.nombre,{es:0,n:0}]));
  for(const v of V){const q=o.get(v.canal);if(!q)continue;if(v.idioma==='español')q.es=1;if(v.fecha&&dias(medianoche(v.fecha),ahora)>=-7)q.n++}
  return C.map((c,i)=>[c,o.get(c.nombre),i]).sort((a,b)=>!!b[0].enlace-!!a[0].enlace||(b[1].es&&b[1].n>0)-(a[1].es&&a[1].n>0)||b[1].n-a[1].n||a[2]-b[2]).map(x=>x[0])
 }
 return {texto,llano,simulador,nombre,soloDia,medianoche,inicio,fin,fase,vivo,dias,inscripcion,admite,grupo,cuenta,urgente,aviso,sitio,idTorneo,clave,clase,esResultado,plazo,terminada,agrupa,importantes,diaNoticia,idiomaWeb,tema,plataforma,ordenCanales}
})();
if(typeof module!=='undefined')module.exports=LoNuevo;
