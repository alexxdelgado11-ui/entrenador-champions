// Panel automático de combate para OBS.
// El lector del ordenador (127.0.0.1) manda cada segundo los textos de la pantalla y la foto del juego. Aquí se entiende qué pasa y se calcula el daño.
// Las medidas son de la pantalla del juego a 1920 × 1080.
// Color de un golpe. Es la misma regla para tus ataques y para los del rival: «ko» debilita con cualquier tirada, «casi» depende de la tirada y sin nada no llega.
// Lo único que cambia es el color de «ko», en panel.css: verde si debilitas tú, rojo si te debilitan. «aguanta»: 1 si seguro que se queda con 1 PS (Banda Aguante o Robustez), 2 si es probable
const tonoGolpe=(g,ps,aguanta=0)=>!g?.hi?'cero':g.hi<ps?'':aguanta===1?'banda':g.lo>=ps&&!aguanta?'ko':'casi';
// Otros nombres con los que puede salir un Pokémon o una forma. Para añadir uno: 'Nombre interno de juego/datos.json':['Otro nombre']. Las tildes, las mayúsculas y los guiones dan igual.
// El nombre en español, el inglés, el nombre sin la forma («Rotom») y los de sus Megas («Mega-Floette») ya valen solos
const ALIAS_PANEL={'Floette-Eternal':['Floette Eterna','Floette Flor Eterna'],'Raichu-Alola':['Raichu forma Alola'],'Basculegion-F':['Basculegion femenino'],'Indeedee-F':['Indeedee femenino'],'Rotom-Heat':['Rotom Calor'],'Rotom-Wash':['Rotom Lavado'],'Rotom-Frost':['Rotom Frío'],'Rotom-Fan':['Rotom Ventilador'],'Rotom-Mow':['Rotom Corte'],'Lycanroc-Midnight':['Lycanroc Nocturno'],'Lycanroc-Dusk':['Lycanroc Crepuscular'],'Toxtricity-Low-Key':['Toxtricity Grave'],'Greninja-Bond':['Greninja Ash']};
// ---------- Lo que comparten «Analizar combate» y el panel
// El lector sirve la página en PC_LECTOR y no sirve archivos .zip: el tutorial y los equipos guardados están en la web publicada
const PC_LECTOR='http://127.0.0.1:8771/',WEB_LECTOR='https://entrenadorchampions.com/';
// Los equipos que se mandan: de la regulación actual, con algún Pokémon y 40 como mucho, que son los que guarda el lector
const equiposLector=(teams,reg)=>teams.filter(t=>t.mons.length&&(t.reg||'M-D')===reg).slice(0,40);
const enlaceLector=l=>PC_LECTOR+'#panel?equipos='+encodeURIComponent(JSON.stringify(l));
// Solo funciona desde 127.0.0.1. Devuelve true cuando el lector contesta que los ha guardado
const mandaLector=l=>fetch('/lector/equipos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(l),signal:AbortSignal.timeout(8000)}).then(r=>r.ok,()=>false);
// Los datos de un equipo, uno por uno, para comprobar que son los del juego. Lo supuesto lleva ≈
function fichasPanel({D,esc,nom,mov,forma,stat,completaSet}){
 const naturaleza=n=>{const m=k=>Math.sign(stat({b:[0,90,90,90,90,90]},{n},k)-110),u=[1,2,3,4,5].find(k=>m(k)>0),d=[1,2,3,4,5].find(k=>m(k)<0),C=['PS','Ataque','Defensa','At. Esp.','Def. Esp.','Velocidad'];return u?'<strong class="natMas">+<span>'+C[u]+'</span></strong> <strong class="natMenos">−<span>'+C[d]+'</span></strong>':'Neutra'};
 const fichaDatos=x=>{const q=c=>x.du.includes(c)?'<i title="Sin confirmar">≈ </i>':'',e=x.du.includes('n')||x.du.includes('p')?'<i title="Sin confirmar">≈</i>':'',m=forma(x,!!x.mg);return `<div class="box pa-dato" data-s="${esc(x.s)}"><h4>${esc(nom(x.s))}</h4><p>${q('a')}<b>${esc(D.abil[x.a]?.e||'')}</b> · ${q('i')}<span>${esc(D.items[x.i]?.e||'Sin objeto')}</span></p><p>${q('m')}${x.m.filter(Boolean).map(k=>esc(mov(k))).join(' · ')}</p><p>${q('n')}${naturaleza(x.n)}</p><dl>${['PS','Atq','Def','At. E','Def. E','Vel'].map((c,k)=>`<div><dt>${c}</dt><dd>${e}${stat(m,x,k)}</dd></div>`).join('')}</dl>${x.difPS?`<p class="pa-dif">El juego marca ${x.difPS[0]} PS y tu equipo guardado, ${x.difPS[1]}. Corrige sus puntos en Mi equipo.</p>`:''}${x.difM?.length?`<p class="pa-dif">En el juego lleva <span>${x.difM.map(k=>esc(mov(k))).join(', ')}</span> y en tu equipo guardado, no.</p>`:''}</div>`};
 const fichasDe=t=>t.mons.map(x=>fichaDatos(completaSet(x))).join('');
 return {fichaDatos,fichasDe}
}
// Lo que se puede mostrar u ocultar: [clave en la URL, nombre, si sale de entrada, si cabe en el vertical]. «jugada» ya existía y vale igual: &jugada=0
const BLOQUES_PANEL=[['ley','Colores',1,1],['banca','Reserva del rival',1,1],['seis','Los seis del rival',1,0],['riv','Daño que te hacen',1,1],['yo','Daño que haces',1,1],['golpes','En cuántos golpes cae',1,1],['mega','Daño con la Mega',1,1],['refuerzo','Refuerzo',1,1],['estados','Estados y subidas',1,1],['orden','Mueve antes, clima y pantallas',1,1],['prob','Probabilidad de mover antes',1,1],
 ['jugada','Mejor jugada, Peligro y a quién sacar',1,1],['porque','Por qué, riesgo, cambio y segunda opción',1,0],['deduce','Set del rival deducido por los golpes',1,0],['prevista','Qué va a sacar el rival y si ya jugaste contra él',1,1],['sel','Equipo rival en la selección',1,1],['reservas','Mis reservas',1,0],['resumen','Turno anterior',1,0],['uso','Qué más puede llevar el rival',0,0],['pp','PP que le quedan al rival',0,0],['marcador','Marcador de la sesión',0,0]];
// La URL de OBS solo lleva lo que cambia respecto a lo normal: sin tocar nada es la de siempre
const urlPanel=(o={},vertical=false)=>PC_LECTOR+'#panel?obs=1'+(vertical?'&vertical=1':'')+BLOQUES_PANEL.filter(([k,,d,v])=>(!vertical||v)&&o[k]!=null&&!!o[k]!==!!d).map(([k])=>`&${k}=${o[k]?1:0}`).join('');
// Marcador: la última sesión, con la misma idea que el análisis (menos de 3 horas entre partidas). Sin resultado no cuentan. «tope»: el lector guarda 60 y la sesión puede ser más larga
function sesionPanel(L,ahora){
 const s=Tablero.sesiones(L.filter(p=>Number.isFinite(p?.ts)))[0];if(!s||ahora-s.fin>=Tablero.SALTO)return null;
 const l=s.l.filter(p=>p.res==='G'||p.res==='P'),u=l.at(-1)?.res;if(!l.length)return null;
 let n=0;while(n<l.length&&l.at(-1-n).res===u)n++;return {g:s.g,p:s.p,racha:n,gana:u==='G',fin:s.fin,tope:s.l.length>=60}
}
// El tutorial de instalación. Es la única copia: «Analizar combate» lo enseña en la web, en el móvil y en 127.0.0.1
const guiaLector=()=>`<div class="pa-guia">
  <p><b>En pruebas</b> · Solo se ha probado en un ordenador.</p>
  <p>OBS ve el juego. El lector lee la imagen en tu ordenador. El panel muestra los Pokémon, la vida y el daño. Gratis, sin IA y sin claves.</p>
  <details><summary>Qué necesitas</summary>
  <p>Windows 10 u 11 con el español instalado, OBS y el juego en español. La Switch ya debe verse en OBS a través de una capturadora.</p></details>
  <details open><summary>Cómo instalarlo</summary>
  <a class="bt pa-accion" href="${WEB_LECTOR}descargas/lector-panel.zip" download>Descargar el lector para Windows</a>
  <small>ZIP · 14 kB · Si ya lo tenías, descárgalo y abre INSTALAR otra vez: ahora se reinicia solo si se queda parado</small>
  <p>Si tienes poca experiencia con la informática, puedes pedirle a tu asistente de IA que te ayude a instalar el lector y a configurar el panel en OBS.</p>
  <ol>
  <li>Descarga el ZIP en el ordenador de OBS. Haz clic derecho y elige «Extraer todo».</li>
  <li>Enciende la Switch y abre OBS en la escena donde juegas.</li>
  <li>En OBS, ve a Herramientas → Ajustes del servidor WebSocket. Marca «Habilitar servidor WebSocket». Deja activada la autenticación y pulsa Aceptar. No compartas esa contraseña.</li>
  <li>Abre <b>INSTALAR</b> en la carpeta extraída. Si Windows no reconoce el archivo, elige «Más información» → «Ejecutar de todas formas» solo si lo has descargado de esta web.</li>
  <li>Si te pide Node.js, instálalo desde <a href="https://nodejs.org/" target="_blank" rel="noopener">nodejs.org</a> y vuelve a abrir INSTALAR.</li>
  <li>Si pregunta cuál es la Switch o la escena, escribe el número y pulsa Intro.</li>
  <li>Crea tu equipo con los movimientos y puntos del juego. Pulsa «Mandar mis equipos al lector», arriba en esta página.</li>
  </ol></details>
  <details><summary>Cada vez que juegues</summary><p>Enciende la Switch, abre OBS en tu escena y juega. El panel aparece en la selección y en combate. Se oculta en los menús.</p></details>
  <details><summary>Cómo leer el panel</summary><ul>
  <li><b>Arriba, borde rosa</b> · Daño que te hace el rival.</li><li><b>Abajo, borde morado</b> · Daño que haces tú.</li>
  <li>Cada columna es el Pokémon que recibe el golpe. El daño es el % de su vida total.</li>
  <li><b>Verde</b> · Lo debilitas seguro.</li><li><b>Rojo</b> · Te debilita seguro.</li><li><b>Naranja</b> · Puede debilitar. El número pequeño es la probabilidad.</li><li><b>Filo blanco</b> · Su ataque que más quita.</li><li><b>Mejor jugada</b> · Lo que mejor sale este turno para tus dos Pokémon. Prueba tus ataques, protecciones, cambios y movimientos de estado contra lo que el rival suele hacer. «Clara» gana con diferencia; con «Ajustada» hay otra casi igual de buena. Es una ayuda, no una garantía: el rival puede hacer otra cosa.</li><li><b>Por qué, Riesgo, Cambio y Plan B</b> · La razón de esa jugada, lo que puede salir mal, si conviene cambiar y otra opción. Solo se ve mientras eliges.</li><li><b>Competitivo, Tenacidad…</b> · Si al bajarle algo a un Pokémon en realidad sube, sale un aviso y el daño ya usa el nivel bueno.</li><li><b>Ese Pokémon es Zoroark</b> · El rival llevaba uno con Ilusión y se ha descubierto. Desde ese momento, todo se calcula con el de verdad. Con <b>Sospecha</b>, todavía no es seguro.</li><li><b>Probable</b> · Naturaleza, objeto y puntos del rival que mejor explican los golpes, con su probabilidad.</li><li><b>Puede sacar</b> · En la selección, las selecciones más probables del rival. Es una estimación con los cruces y con lo que han sacado tus rivales. Si ya jugaste contra ese equipo, lo dice.</li><li><b>Peligro</b> · Los ataques del rival que te pueden debilitar este turno.</li><li><b>Número y barra junto a cada dibujo</b> · La vida que le queda.</li><li><b>≈ junto al dibujo del rival</b> · Sus puntos y su objeto son estimados. Se quita cuando el panel ya ha medido dos golpes.</li><li><b>—</b> · No se puede calcular antes de que pase.</li><li><b>Iconos amarillos</b> · Lo que cambia su daño ahora: Absorbe Fuego, Carga, tipo nuevo, golpes recibidos, compañeros caídos…</li>
  <li><b>1 PS</b> · Aguanta ese golpe con Banda Aguante o Robustez.</li><li><b>≈</b> · Dato estimado. En tus Pokémon solo sale si a tu equipo le falta algo, y dice qué es.</li><li><b>Se protegió: 33 %</b> · Probabilidad de que le salga otra protección seguida.</li><li><b>✓ Movimiento rival en blanco</b> · Confirmado: ya lo ha usado.</li><li><b>Movimiento rival en gris</b> · Solo es del set recomendado.</li>
  <li><b>Quemado, Paralizado, Envenenado…</b> · Problema de estado de ese Pokémon. El daño y la velocidad ya lo cuentan, también con Agallas o Ímpetu Tóxico.</li><li><b>▲ rojo o ▼ azul</b> · Subidas y bajadas de cada Pokémon. El daño ya las cuenta. También cuando Tatsugiri se mete en la boca de Dondozo.</li><li><b>Reflejo, P. de Luz, Velo Aurora</b> · Ese lado tiene la pantalla puesta. El daño que recibe ya sale rebajado. El número son los turnos que quedan; con <b>+</b>, pueden ser más.</li><li><b>✓ o ≈ en el objeto y la habilidad del rival</b> · Con ✓ ya se ha visto en este combate. Con ≈ es lo que suele llevar.</li><li><b>Arriba, los seis del rival</b> · Con borde, en el campo. Con su vida, en la reserva, con los tipos de los ataques que ha enseñado y su objeto si se ha visto. Apagado, sin salir. «No han venido»: ya has visto a los cuatro que trae.</li>
  <li><b>en 2, en 3</b> · Cae seguro con ese número de golpes iguales. Con <b>?</b>, solo si salen tiradas altas. No cuenta curaciones ni el daño del clima.</li><li><b>Mega</b> · El daño si megaevoluciona este turno. Solo sale si cambia el resultado o cambia 10 puntos o más. Con <b>≈</b>, su piedra no se ha visto.</li><li><b>Abajo, tus reservas</b> · Los que tienes detrás, con su vida, su estado y su objeto, tachado si ya lo ha gastado. Se ve al elegir el turno.</li><li><b>Turno anterior</b> · Quién usó qué y la vida de antes y de después. Se quita mientras se juega el turno.</li>
  <li><b>Quedan 2 PP</b> · A ese movimiento del rival le quedan pocos usos. Con <b>≈</b>, puede haberse escapado alguno.</li><li><b>Movimientos y objetos con %</b> · Lo que más se usa en torneos y ese rival aún no ha enseñado. Solo sale si hay 10 equipos o más.</li><li><b>Sesión</b> · Tus victorias y derrotas de hoy: partidas con menos de 3 horas entre una y otra. Las partidas sin resultado no cuentan.</li><li><b>Refuerzo</b> · Su compañero tiene Refuerzo. A la izquierda, el daño normal; debajo de «Refuerzo», el daño si lo usa en ese turno. Con <b>≈</b>, todavía no se sabe seguro que lo tenga.</li><li><b>Mueve antes</b> · El orden de todos los que están en el campo, con Viento Afín, Espacio Raro y las subidas y bajadas de velocidad. Con Espacio Raro pone <b>Lentos primero</b>. Debajo salen los turnos que quedan. No cuenta la prioridad de los movimientos. Si una Mega cambia el orden, sale debajo.</li><li><b>64 % entre dos dibujos</b> · Probabilidad de que el de la izquierda mueva antes, porque los puntos del rival no se ven. Con › es seguro. Cuando los dos atacan en un turno, el panel aprende quién corre más.</li><li><b>Sol, Lluvia, Campo de Hierba…</b> · El clima y el campo que hay ahora y los turnos que les quedan. Con <b>+</b>, pueden ser más, porque hay objetos que los alargan a 8. Con <b>≈</b>, los turnos son aproximados.</li><li><b>▲ rojo o ▼ azul en un daño</b> · El clima o el campo está subiendo o bajando ese golpe. El porcentaje ya lo cuenta, en tus ataques y en los del rival.</li></ul>
  <p>Al empezar, los puntos y el objeto del rival se estiman con el set más usado. Con cada golpe, el panel los corrige solo.</p>
  <p>Para un directo vertical, añade en OBS otra fuente Navegador de 1080 × 480 con la URL <b>${PC_LECTOR}#panel?obs=1&amp;vertical=1</b>.</p>
  <p>Para elegir qué se ve, abre <a href="${PC_LECTOR}#panel" target="_blank" rel="noopener">${PC_LECTOR}#panel</a> en el ordenador de OBS, marca las casillas y copia la URL.</p></details>
  <details><summary>El análisis de tus partidas</summary><p>El mismo lector guarda el registro al acabar cada partida. Pulsa arriba «Traer las partidas del panel». Desde ahí puedes pasarlas al móvil con un código QR.</p></details>
  <details><summary>Si algo falla</summary><p>Revisa el servidor WebSocket y comprueba que «Panel de combate» esté visible en OBS. Si has movido el juego, abre INSTALAR otra vez.</p>
  <p>Si el panel desaparece a mitad de combate, el lector se ha cerrado. Ábrelo otra vez y el panel vuelve con lo que ya sabía.</p>
  <p>Para corregir un Pokémon, abre <a href="${PC_LECTOR}#panel" target="_blank" rel="noopener">${PC_LECTOR}#panel</a> y tócalo.</p></details>
  <details><summary>Cómo quitarlo</summary><p>Abre QUITAR y borra la fuente «Panel de combate» de OBS.</p></details></div>`;
function panelAuto({V_=x=>x,root,D,P,S,IMG,M,esc,nom,nomx,mov,golpe,elegido4,frecuentes4,aSet,limpio,completaSet,forma,stat,velo,imT,imO=()=>'',NT={},elige,opMon,teams,codifica,descodifica,video}){
 const params=new URLSearchParams(location.hash.split('?')[1]),obs=params.has('obs'),vertical=params.has('vertical');
 const LOCAL=location.hostname==='127.0.0.1',soloMarca=obs&&params.get('solo')==='marcador';
 // Qué bloques se ven. En OBS manda la URL; en #panel, las casillas, que se recuerdan en este navegador
 let elegidos={};if(!obs&&!video)try{elegidos=JSON.parse(localStorage.getItem('panel-ver'))||{}}catch{}
 const ver=k=>{const [,,d,v]=BLOQUES_PANEL.find(b=>b[0]===k);if(vertical&&!v)return false;const q=elegidos[k]??params.get(k);return q==null?!!d:q!==false&&q!==0&&q!=='0'};

 const {fichaDatos,fichasDe}=fichasPanel({D,esc,nom,mov,forma,stat,completaSet});

 // En la web publicada no hay lector que escuchar: el panel solo funciona servido desde 127.0.0.1
 if(!LOCAL&&!video){root.innerHTML='';return ()=>{}}

 let fin=false,cuadro=0,reloj=null;const ahora=()=>reloj??Date.now();   // en una grabación, la hora es la del vídeo
 // ---------- Comparar textos leídos con los nombres del juego
 // El lector de Windows escribe a veces «/» o «|» donde hay una l: «Mudsda/e», «Ri//aboom»
 const norma=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/(?<=[a-z])[\/\\|]+(?=[a-z])|^[\/\\|](?=[a-z])/g,x=>'l'.repeat(x.length)).replace(/[^a-z0-9]/g,'');
 function parecido(a,b){
  if(!a||!b)return 0;if(a===b)return 1;if(Math.abs(a.length-b.length)>Math.max(a.length,b.length)/2)return 0;
  let f=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const g=[i];for(let j=1;j<=b.length;j++)g[j]=Math.min(f[j]+1,g[j-1]+1,f[j-1]+(a[i-1]!==b[j-1]));f=g}
  return 1-f[b.length]/Math.max(a.length,b.length)
 }
 // Si dos Pokémon distintos se parecen igual a lo leído, no se elige ninguno
 const unico=(txt,ops,min)=>{const t=norma(txt);let m=null,v=min,otro=false;for(const [id,...ns] of ops){const p=Math.max(...ns.map(n=>parecido(t,n)));if(p<min)continue;if(p>v||m===null){v=p;m=id;otro=false}else if(p===v&&id!==m)otro=true}return otro?null:m};
 const mejor=(txt,ops,min)=>{const t=norma(txt);let m=null,v=min;for(const [id,...ns] of ops)for(const n of ns){const p=parecido(t,n);if(p>v||p===v&&!m){v=p;m=id}}return m};
 // El juego escribe el nombre sin la forma: «Raichu» también es el de Alola y «Rotom», cualquiera de los suyos
 const base=s=>{const e=P[s].e,p=s.split('-')[0];return s.includes('-')&&e.startsWith(p+' ')?p:e};
 const bases=D.mons.filter(m=>!m.of&&!m.bo),memoN=new Map();
 // Todos los nombres que valen para un Pokémon. Es el único sitio donde se emparejan: placas, mensajes, cambios y selección
 const nombres=s=>{if(!memoN.has(s))memoN.set(s,[...new Set([P[s].e,base(s),s,...(ALIAS_PANEL[s]||[]),...D.mons.filter(m=>m.of===s&&m.st).flatMap(m=>[m.e,m.n])].map(norma))].filter(Boolean));return memoN.get(s)};
 const ESP=bases.map(m=>[m.n,...nombres(m.n)]);
 // Qué Pokémon puede ser un nombre leído: los que tienen menos letras distintas. Cuantas más letras tiene, más fallos se perdonan; en los cortos, uno solo.
 // Si salen varios (Latias y Latios con una letra borrada), decide el dibujo
 const distintas=(a,b)=>Math.round((1-parecido(a,b))*Math.max(a.length,b.length)),memoC=new Map();
 function posibles(t){
  if(memoC.has(t))return memoC.get(t);const V=[t,t.replace(/0/g,'o').replace(/1/g,'l').replace(/5/g,'s').replace(/8/g,'b')];V.push(V[1].replace(/rn/g,'m'));let err=99,ids=[];   // lo que el lector confunde: 0 y o, rn y m…
  for(const [id,...ns] of ESP)for(const n of ns){
   if(Math.abs(n.length-t.length)>2)continue;const L=Math.min(n.length,t.length),e=Math.min(...V.map((v,k)=>k&&v===t?99:distintas(v,n)+(k?.1:0)));if(e>(L<4?0:L<10?1.1:2.1))continue;
   if(e<err){err=e;ids=[id]}else if(e===err&&!ids.includes(id))ids.push(id)}
  const z={err,ids};z.bases=new Set(z.ids.map(base)).size;if(memoC.size>300)memoC.clear();memoC.set(t,z);return z
 }
 const OBJ=Object.entries(D.items).map(([k,i])=>[k,norma(i.e),norma(i.n)]),HAB=Object.entries(D.abil).map(([k,a])=>[k,norma(a.e),norma(a.n)]);
 const sabe=(s,k)=>P[s].m.includes(D.mk.indexOf(k));
 const movsDe=s=>P[s].m.map(i=>D.mk[i]).map(k=>[k,norma(D.moves[k].e),norma(D.moves[k].n)]);
 const TODOS=Object.entries(D.moves).map(([k,v])=>[k,norma(v.e),norma(v.n)]);

 // ---------- Reconocer dibujos: se comparan con los iconos del propio juego
 const N=32,CDN=['https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/','https://raw.githubusercontent.com/PokeAPI/sprites/master/'].map(u=>u+'sprites/pokemon/versions/generation-ix/champions/icons/');
 const icono=n=>CDN[0]+(IMG.p[n]?.[1]||0)+'.png';
 const lienzo=new OffscreenCanvas(N,N),lz=lienzo.getContext('2d',{willReadFrequently:true});lz.imageSmoothingQuality='high';
 const trozo=(im,x,y,w,h)=>{lz.clearRect(0,0,N,N);lz.drawImage(im,x,y,w,h,0,0,N,N);return lz.getImageData(0,0,N,N).data.slice()};
 // De cada Pokémon se guardan sus dibujos: normal, shiny y los de otros colores o hembra. Todos cuentan como el mismo
 const OTROS={666:'archipelago continental elegant fancy garden high-plains icy-snow jungle marine modern monsoon ocean poke-ball polar river sandstorm savanna sun tundra',668:'female',671:'blue orange white yellow',676:'dandy debutante diamond heart kabuki la-reine matron pharaoh star',855:'antique',1013:'masterpiece'};
 const refs=new Map(),TODAS=bases.map(m=>m.n).filter(n=>IMG.p[n]);let completos=false;   // hasta tener todos los dibujos no se adivina entre todos
 // Los dibujos se guardan en el PC (caché del navegador de OBS). Cada descarga tiene 6 s; si una fuente falla, se prueba la otra, y lo que falte se vuelve a pedir cada poco
 let caja;const abreCaja=()=>caja??=Promise.resolve().then(()=>caches.open('panel-dibujos-1')).catch(()=>null);
 async function dibujo(a){
  const k=await abreCaja();
  for(const c of CDN)try{
   const u=c+a+'.png';let r=await k?.match(u);
   if(!r){r=await fetch(u,{signal:AbortSignal.timeout(6000)});if(r.status===404)return null;if(!r.ok)continue;await k?.put(u,r.clone()).catch(()=>{})}
   const i=await createImageBitmap(await r.blob()),d=trozo(i,0,0,i.width,i.height);i.close();return d
  }catch{}
 }
 async function ref(n){
  if(!IMG.p[n])return;const d=IMG.p[n][1],v=[d,...(OTROS[d]?.split(' ')||[]).map(x=>d+'-'+x)],y=refs.get(n);if(y&&!y.falta)return;
  const l=await Promise.all(v.flatMap(x=>[x,'shiny/'+x]).map(dibujo));if(!l[0])return;
  const z=l.filter(Boolean);z.falta=l.some(x=>x===undefined);refs.set(n,z)
 }
 (async()=>{for(let v=0;!fin;v++){
  const faltan=TODAS.filter(n=>!refs.has(n)||refs.get(n).falta);if(!faltan.length)break;
  for(let k=0;k<faltan.length&&!fin;k+=16)await Promise.all(faltan.slice(k,k+16).map(n=>ref(n).catch(()=>{})));
  completos=refs.size>TODAS.length*.98;if(TODAS.every(n=>refs.has(n)&&!refs.get(n).falta))break;await new Promise(r=>setTimeout(r,Math.min(60000,3000*2**v)))
 }})();
 // Con fondo (tarjeta lisa) cuenta toda la imagen; sin fondo, solo la parte pintada del dibujo
 function error(p,r,f){
  let e=0,s=0;
  for(let k=0;k<p.length;k+=4){const a=r[k+3]/255;if(!f&&a<.5)continue;s+=3;for(let c=0;c<3;c++){const d=p[k+c]-(f?r[k+c]*a+f[c]*(1-a):r[k+c]);e+=d*d}}
  return s?Math.sqrt(e/s):999
 }
 function reconoce(foto,cx,cy,t,fondo,lista,max,margen){
  const v=[];
  for(const dx of [-3,0,3])for(const dy of [-3,0,3]){const p=trozo(foto,cx-t/2+dx,cy-t/2+dy,t,t);for(const s of lista)for(const r of refs.get(s)||[])v.push([error(p,r,fondo),s])}
  v.sort((a,b)=>a[0]-b[0]);const u=v[0],d=v.find(x=>x[1]!==u?.[1]);
  return u&&u[0]<max&&(!d||d[0]-u[0]>margen)?u[1]:null
 }

 // ---------- Estado del combate
 const vacio=()=>({fase:'n',visto:0,yo:[],riv:[],act:[[],[]],campo:{},viento:[null,null],raro:null,grav:null,turno:0,pan:[{},{}]});
 let E=vacio(),equipos=[],aviso='Conectando con el lector…',ultima=null,es;
 const nuevo=(s,x)=>({s,ps:100,vistos:[],...x});
 // Cada combate empieza limpio: tampoco queda nada a medias del anterior (un Refuerzo, un golpe sin medir o un cambio sin leer)
 function empieza(x){E={...vacio(),...x};memo={};espera=ayuda=ultimo=parcial=evM=ultEv=ultPone=veta=ultR=null;deja=[null,null];aplicado.clear();dichos.clear();anterior=''}
 // Set del rival: el más usado que encaje con lo que ya ha enseñado y, en cuanto hay golpes, el que los explica
 const puntua=r=>{const no=noLleva(r);return frecuentes4(r.s).map(o=>[r.vistos.filter(k=>o.m?.includes(k)).length*2+(r.i&&o.i===r.i?3:0)+(r.a&&o.a===r.a?1:0)-(no(o.i)?9:0),o]).sort((a,b)=>b[0]-a[0])};
 // Lo que ya no puede llevar: lo que se ha descartado, lo que lleva un compañero (no se repiten), un objeto Elegido si ha usado dos movimientos sin salir y el Chaleco Asalto si ha usado uno de estado
 const noLleva=r=>{
  const j=E.riv.indexOf(r),usos=j<0?[]:(E.reg?.ev||[]).filter(e=>e.q==='m'&&e.w===10+j&&e.t>=(r.fx?.desde??1)&&r.vistos.includes(e.k)),atado=!!r.fx&&new Set(usos.map(e=>e.k)).size>1,estado=r.vistos.some(k=>D.moves[k]?.c==='-');
  return i=>!!i&&(r.sin?.includes(i)||E.riv.some(z=>z&&z!==r&&z.i===i)||estado&&i==='assaultvest'||atado&&/^choice/.test(i))
 };
 // La habilidad que llevan casi todos en los torneos manda sobre la del set guardado: en algunos sets viene puesta la primera de la lista
 const habDe=(s,a)=>{const u=USO?.p?.[s]?.a?.[0];return u?.[1]>=70&&P[s].a.includes(u[0])?u[0]:a};
 // De un Pokémon sin sets publicados: lo que más lleva en los torneos
 const deUso=s=>{const u=USO?.p?.[s],x=elegido4(s);return u?{...x,i:u.i[0]?.[0]||x.i,a:P[s].a.includes(u.a?.[0]?.[0])?u.a[0][0]:x.a,m:u.m.slice(0,4).map(k=>k[0])}:x};
 function setRival(r){
  const o=puntua(r)[0]?.[1];let x=limpio(o?aSet(r.s,o):deUso(r.s));
  // Si ya se jugó contra este equipo, lo que enseñó entonces manda sobre lo más usado
  const v=E.riv.length>4&&HIST.length?deAntes(r.s):null;if(v&&r.vistos.every(k=>v.v.includes(k)||v.v.length<4)){x.m=[...new Set([...v.v,...x.m.filter(Boolean)])].slice(0,4);if(v.i!==undefined&&D.items[v.i])x.i=v.i;if(v.a)x.a=v.a}
  if(r.obs?.length){
   const k=JSON.stringify([r.s,r.vistos,r.i,r.a,r.mega,r.obs.map(o=>o.id),equipos.length,r.sin,E.riv.map(z=>z&&z!==r&&z.i||0)]);
   if(r.ajk!==k){r.ajk=k;r.prob=null;r.aj=ajusta(r)}
   if(r.aj)x=limpio({s:r.s,...r.aj})
  }
  if(noLleva(r)(x.i))x.i=(USO?.p?.[r.s]?.i||[]).map(u=>u[0]).find(i=>!noLleva(r)(i)&&!D.mons.some(m=>m.st===i))||'';if(r.i!==undefined)x.i=r.i;if(r.gasta)x.i='';if(r.a)x.a=r.a;else x.a=habDe(r.s,x.a);
  x.m=[...r.vistos,...x.m.filter(k=>k&&!r.vistos.includes(k))].slice(0,4);return x
 }
 // Busca, entre los sets usados y sus cambios de objeto, naturaleza y puntos, el que mejor explica el daño visto.
 // Alejarse de lo habitual cuesta: con un golpe cambia poco y con varios se acerca al set de verdad
 const NATS='Hardy Adamant Modest Jolly Timid Bold Calm Impish Careful Brave Quiet Relaxed Sassy Lonely Naughty Mild Rash Lax Gentle Hasty Naive'.split(' ');
 const memoS=new Map(),signo=(n,k)=>{const c=n+k;if(!memoS.has(c))memoS.set(c,Math.sign(stat({b:[0,90,90,90,90,90]},{n},k)-110));return memoS.get(c)},PASOS=[...Array(17)].map((_,i)=>i*2);
 const contra=k=>D.moves[k].c==='P'||/^(psyshock|psystrike|secretsword)$/.test(k)?2:4,ataca=k=>k==='bodypress'?2:D.moves[k].c==='P'?1:3;
 // Lo ya calculado de cada golpe se guarda entre fotos: al medir otro, solo se calcula el nuevo
 const memoA=new WeakMap();
 function ajusta(r){
  const S0=puntua(r),s=r.s,mia=new Map(),memo=memoA.get(r)||new Map(),piedra=r.mega&&D.mons.find(m=>m.of===s&&m.st&&m.st===r.i)?.st;
  const uso=S[s]?.u?.i||S[s]?.v?.i||[],top=S0[0]?.[0]||0,km=Math.max(0,...S0.map(([,o])=>o.k||0));
  const sets=(S0.length?S0.map(([p,o])=>[(top-p)*1.2+Math.log((km+1)/((o.k||0)+1))*.6,aSet(s,o)]):[[0,elegido4(s)]]);
  const obs=r.obs.map(o=>{const q=E.yo[o.o];if(q?.s!==o.s)return null;if(!mia.has(o.o))mia.set(o.o,setMio(q));const y=mia.get(o.o);return {...o,y,fi:o.id+JSON.stringify([y.i,y.a,y.n,y.p,y.pv,y.puntos,y.difPS])+(o.A?.cr||'')}}).filter(Boolean);
  if(!obs.length)return null;if(memo.size>60000)memo.clear();memoA.set(r,memo);
  // Tiradas de un golpe con un set rival dado, en PS
  const tiradas=(o,x)=>{const z=o.it===undefined?x:{...x,i:o.it},f={w:o.w,t:o.t,gr:o.gr,fa:o.fa,sg:o.sg,A:o.A,B:o.B},g=o.q?golpe(o.y,z,o.k,f):golpe(z,o.y,o.k,f);return g&&g.rolls.length?{r:g.rolls,ps:g.ps}:null};
  // Lo mal que cuadra: 0 es perfecto. Con «m» solo se sabe que quitó eso o más
  const falla=(o,t,ps)=>{if(!t)return 0;const g=(t.f??=new Map()).get(ps);if(g!==undefined)return g;const e=o.e*(o.y.puntos&&!o.y.difPS?1:2.5);let v=0;for(const a of t.r){const p=a/ps*100;v+=o.m?(p>o.d-e?1:0):Math.exp(-.5*((p-o.d)/e)**2)}const z=-Math.log(v/t.r.length+.001);t.f.set(ps,z);return z};
  const caro=(p,q)=>Math.abs(p-q)/32*1.6,con=(x,k,v)=>{const p=[0,0,0,0,0,0];p[k]=v;return {...x,p}};
  const deAta={1:[],2:[],3:[]},deDef={2:[],4:[]};for(const o of obs)(o.q?deDef[contra(o.k)]:deAta[ataca(o.k)]).push(o);
  const una=(o,x,k,v)=>{const c=o.fi+'|'+x.i+'|'+x.a+'|'+signo(x.n,k)+k+'|'+v;if(!memo.has(c))memo.set(c,tiradas(o,con(x,k,v)));return memo.get(c)};
  const M0=P[s],mejorSet={c:1e9},no=noLleva(r),todos=new Map;   // todos: el coste más bajo de cada pareja de objeto y naturaleza, para decir con qué probabilidad
  for(const [c0,o] of sets){
   const objs=piedra||r.i!==undefined?[[r.i,0]]:[[o.i,0],...['lifeorb','choicespecs','choiceband','assaultvest','leftovers',...uso.map(u=>u[0])].filter((i,j,l)=>i!==o.i&&l.indexOf(i)===j&&D.items[i]&&!no(i)&&!D.mons.some(m=>m.st===i)).map(i=>[i,1.2+Math.min(2.5,-Math.log((uso.find(u=>u[0]===i)?.[1]||5)/100)*.7)])];
   for(const [i,ci] of objs)for(const n of [o.n,...NATS.filter(n=>n!==o.n)]){
    const x={...o,i,n,a:r.a||o.a};let c=c0+ci+(n===o.n?0:1.2);if(c>=mejorSet.c+2)continue;const p=[...o.p],toca=new Set;
    for(const k of [1,3])if(deAta[k].length){let m=1e9;for(const v of [o.p[k],...PASOS]){const z=caro(v,o.p[k])+deAta[k].reduce((a,q)=>a+falla(q,una(q,x,k,v),q.y.pv),0);if(z<m){m=z;p[k]=v}}c+=m;toca.add(k)}
    if(deDef[2].length||deDef[4].length||deAta[2].length){let m=1e9;const mejorDe=(k,ps)=>{let b=[1e9,0];if(!deDef[k].length&&!(k===2&&deAta[2].length))return [0,o.p[k]];
      for(const v of [o.p[k],...PASOS]){let z=caro(v,o.p[k]);for(const q of deDef[k])z+=falla(q,una(q,x,k,v),ps);if(k===2)for(const q of deAta[2])z+=falla(q,una(q,x,2,v),q.y.pv);if(z<b[0])b=[z,v]}return b};
     for(const h of [o.p[0],...PASOS]){const ps=M0.b[0]+h+75,[a,va]=mejorDe(2,ps),[b,vb]=mejorDe(4,ps),z=caro(h,o.p[0])+a+b;if(z<m){m=z;p[0]=h;p[2]=va;p[4]=vb}}
     c+=m;toca.add(0);if(deDef[2].length||deAta[2].length)toca.add(2);if(deDef[4].length)toca.add(4)}
    // Solo hay 66 puntos: si sobran, se quitan de lo que todavía no se ha medido
    let sobra=p.reduce((a,b)=>a+b,0)-66;for(const k of [5,4,2,3,1,0])if(sobra>0&&!toca.has(k)){const q=Math.min(sobra,p[k]);p[k]-=q;sobra-=q}
    c+=Math.max(0,sobra)*.15;{const q=i+'|'+n,v=todos.get(q);if(!v||c<v.c)todos.set(q,{c,i,n,p,toca:[...toca]})}
    if(c<mejorSet.c)Object.assign(mejorSet,{c,x:{i,a:x.a,n,p,m:o.m}})
   }
  }
  r.prob=reparteProb([...todos.values()]);return mejorSet.x||null
 }
 // Con qué probabilidad lleva cada objeto y cada naturaleza, y cuántos puntos en lo que se ha podido medir. Cuanto peor explica los golpes, menos pesa
 function reparteProb(L){
  if(!L.length)return null;const m=Math.min(...L.map(x=>x.c)),W=L.map(x=>Math.exp(m-x.c)),T=W.reduce((a,b)=>a+b,0),suma=f=>{const o={};L.forEach((x,k)=>{const q=f(x);o[q]=(o[q]||0)+W[k]/T});return Object.entries(o).sort((a,b)=>b[1]-a[1])},pt={};
  for(const k of new Set(L.flatMap(x=>x.toca))){const l=L.map((x,q)=>[x.p[k],W[q]/T]).sort((a,b)=>a[0]-b[0]);let s=0;const en=v=>{s=0;return l.find(z=>(s+=z[1])>=v)[0]};pt[k]=[en(.15),en(.85)]}
  return {i:suma(x=>x.i),n:suma(x=>x.n),vel:[1,0,-1].map(v=>L.reduce((s,x,k)=>s+(signo(x.n,5)===v?W[k]/T:0),0)),p:pt}
 }
 // Mi Pokémon: el del equipo guardado que más se parezca al que sale en pantalla; si no hay, el set más usado
 function miEquipo(){
  const l=E.yo.filter(r=>r?.s);let top=null,v=0;
  // Con dos equipos parecidos manda lo que se va viendo: objetos, movimientos del menú, habilidad y PS. Si siguen iguales, el que tenga más datos confirmados
  for(const t of equipos){let p=0;for(const x of t.mons){const r=l.find(r=>r.s===x.s);if(!r)continue;p+=1+(r.i!==undefined&&r.i===x.i?.1:0)+(r.m&&r.m.every(k=>x.m.includes(k))?.1:0)+(r.a&&r.a===x.a&&!x.sc?.includes('a')?.05:0)+(r.max&&x.p.some(Boolean)&&r.max===stat(P[x.s],x,0)?.1:0)+(x.sc?0:.001)+(x.p.some(Boolean)?.001:0)}if(p>v){v=p;top=t}}
  // Si no sale ni la mitad de los míos, no es el equipo con el que se está jugando: sirve de orientación, pero nada es seguro.
  // Leer mal uno o dos en la selección no quita la confianza en los demás
  return top&&{...top,otro:l.filter(r=>top.mons.some(x=>x.s===r.s)).length*2<l.length}
 }
 function setMio(r){
  // Del equipo se usa todo tal cual. Solo se completa lo que no trae, y «du» dice qué es supuesto (a habilidad, n naturaleza, p puntos, i objeto, m movimientos)
  const t=miEquipo(),g=t?.mons.find(x=>x.s===r.s),x=completaSet(g||elegido4(r.s)),x0={du:x.du};let du=g&&!t.otro?x.du:P[r.s].a.length>1?'anpim':'npim';const visto=k=>{du=du.replace(k,'')};
  if(r.i!==undefined){x.i=r.i;visto('i')}if(r.a){x.a=r.a;visto('a')}if(r.m)visto('m');
  if(r.m)x.m=[...r.m,'','','',''].slice(0,4);else if(!g||x.du.includes('m'))x.m=[...r.vistos,...x.m.filter(k=>k&&!r.vistos.includes(k))].slice(0,4);
  if(r.gasta)x.i='';
  // Los PS máximos del juego dicen cuántos puntos lleva en PS de verdad: mandan sobre el equipo guardado. No es un dato sin confirmar, es el equipo el que está sin actualizar (difPS y difM lo avisan en #panel)
  const F=forma(x,!!r.mega),p0=r.max-75-F.b[0],antes=stat(F,x,0);
  if(r.maxv>2&&p0>=0&&p0<=32&&r.max!==antes){x.p=[p0,...x.p.slice(1)];if(g&&!t.otro&&!du.includes('p'))x.difPS=[r.max,antes]}
  if(g&&!t.otro&&r.m&&!x0.du.includes('m'))x.difM=r.m.filter(k=>!g.m.includes(k));
  x.ajeno=!g||t.otro;x.du=du;x.real=!du.includes('m');x.puntos=!/[np]/.test(du);x.pv=r.max||stat(forma(x,!!r.mega),x,0);return x
 }

 // ---------- Entender cada foto
 const fila=k=>212+126*k,PL=[[{x:102,y:984,b:180,n:160},{x:498,y:982,b:576,n:556}],[{x:1146,y:98,b:1224,n:1205},{x:1544,y:100,b:1620,n:1603}]],YB=[1003,121],YN=[942,60];
 const vale=(l,x0,x1,y0,y1)=>l.x>=x0&&l.x<=x1&&l.y>=y0&&l.y<=y1;
 // La barra de vida es color vivo + gris; si hay otra cosa, la placa no está en su sitio y no se lee
 function barra(g,n,k){
  // Color fijo de la placa: granate la del rival, azul la mía
  const [pr,pv,pa]=g.getImageData(n?[1400,1795][k]:[350,746][k],n?90:972,1,1).data;
  if(n?!(pr>110&&pr<180&&pv<30&&pa>40&&pa<90):!(pr>35&&pr<75&&pv>25&&pv<70&&pa>140&&pa<200))return null;
  const d=g.getImageData(PL[n][k].b,YB[n],225,1).data;let color=0,gris=0;   // la barra entera mide 225
  for(let i=0;i<d.length;i+=4){const [r,v,a]=[d[i],d[i+1],d[i+2]];if(Math.max(r,v,a)-Math.min(r,v,a)>90)color++;else if(Math.abs(r-60)<16&&Math.abs(v-64)<16&&Math.abs(a-72)<20)gris++}
  return color+gris<=208?null:gris<3?100:color?Math.max(1,(color-1.7)/2.25):0
 }
 let vueltas=0;
 function seleccion(foto,g,L){
  if(E.fase!=='s'){acabaReg('');empieza({fase:'s',ini:true})}
  E.visto=ahora();vueltas++;
  // Dobles o individual: lo dice arriba la pantalla, y cuántos se eligen
  if(L.some(l=>/combate\s+individual|selecciona\s+3\s/i.test(l.t)))E.ind=1;else if(L.some(l=>/combate\s+doble|selecciona\s+4\s/i.test(l.t)))E.ind=0;
  for(let k=0;k<6;k++){
   const y=fila(k),punto=(x,y)=>[...g.getImageData(x,y,1,1).data].slice(0,3);
   const r=E.riv[k]??=nuevo('');
   const [a,b,c]=punto(1840,y+38);
   // Ya reconocido: basta con ver que sigue siendo el mismo. Si cambia, es que hay un rival nuevo
   if(r.votos>=3&&vueltas%6===k)r.votos=2;
   if(refs.size>40&&!r.fijo&&(r.votos||0)<3&&a>55&&b<60&&c<120&&a>c){
    const s=reconoce(foto,1672,y,108,punto(1600,y+38),TODAS,completos?62:40,-1);   // -1: si dos formas comparten dibujo (Greninja), vale la primera
    if(s&&s===r.s)r.votos=Math.min(completos?9:2,(r.votos||0)+1);else if(s)E.riv[k]={...nuevo(s),votos:1}
   }
   const m=E.yo[k]??=nuevo('');
   const mote=L.find(l=>vale(l,130,175,y-48,y-22)),ob=L.find(l=>vale(l,130,260,y,y+28));
   if(mote)m.mote=norma(mote.t);
   if(ob){const i=mejor(ob.t.replace(/^(\S{1,2} )+/,''),OBJ,.75);if(i)m.i=i}
   // Si lleva megapiedra, solo puede ser el suyo. Si no, gana el más repetido
   const piedra=m.i&&D.mons.find(x=>x.st===m.i)?.of;
   if(piedra&&!m.fijo)m.s=piedra;
   else if(!m.fijo&&(m.votos||0)<12){
    const z=m.mote&&posibles(m.mote),cand=z?.ids.length?z.ids.filter(x=>IMG.p[x]||z.ids.length===1):TODAS;
    const s=cand.length===1?cand[0]:reconoce(foto,550,y,108,punto(488,y-6),cand,75,-1);
    if(s){m.c??={};m.c[s]=(m.c[s]||0)+1;m.votos=(m.votos||0)+1;m.s=Object.entries(m.c).sort((a,b)=>b[1]-a[1])[0][0]}
   }
  }
 }
 const formas=s=>TODAS.filter(x=>base(x)===base(s));
 // Qué Pokémon es el de una placa: por el mote o el nombre y, si no, por el dibujo
 // Une lo que se lee (nombre o mote), el dibujo de la placa y el equipo que ya se conoce. Un Pokémon ya visto no se cambia por una sola lectura dudosa
 function quien(n,k,foto,L){const i=quien1(n,k,foto,L);return n&&E.ilu&&i===E.ilu.i&&E.act[1][k]===E.ilu.z?E.ilu.z:i}
 function quien1(n,k,foto,L){
  const lista=n?E.riv:E.yo,ya=lista.map((r,i)=>[r,i]).filter(([r])=>r?.s),q=PL[n][k];
  const l=L.find(l=>vale(l,q.n-8,q.n+60,YN[n]-6,YN[n]+8)),t=l&&norma(l.t),z=t?posibles(t):{ids:[],err:99};
  const firme=r=>r.fijo||r.campo||r.votos>2||r.vistos?.length,dos=e=>{const d=(E.dud??={})[n+'.'+k];if(d?.e===e&&cuadro-d.c<8)return true;E.dud[n+'.'+k]={e,c:cuadro};return false};
  if(t){
   const ops=ya.flatMap(([r,i])=>[r.mote&&[i,r.mote],[i,...nombres(r.s)]].filter(Boolean)),i=unico(t,ops,.6);
   if(i!==null){
    const r=lista[i],suyo=Math.min(...ops.filter(([j])=>j===i).flatMap(([,...ns])=>ns).map(x=>distintas(t,x)));
    // Se lee mejor otro que no está en la lista: en la selección se confundió
    const otro=z.ids.length&&z.bases===1&&z.err<suyo&&!z.ids.includes(r.s)&&!r.fijo;if(!otro)return i;
    // Con una sola letra de diferencia (Latias y Latios) es el mismo mal leído. Con más, o si aquel ya está en el otro hueco, es otro Pokémon
    if(suyo<2&&E.act[n][1-k]!==i){if(firme(r)&&!(z.err<1&&dos(z.ids[0])))return i;lista[i]=nuevo(z.ids.length>1&&reconoce(foto,q.x,q.y,104,null,z.ids,999,-1)||z.ids[0]);return i}}
  }
  // Nombre escrito de otro Pokémon: manda sobre el dibujo. Si puede ser de varios, el que más se parezca al dibujo
  let e=z.ids.length===1?z.ids[0]:z.ids.length?reconoce(foto,q.x,q.y,104,null,z.ids,999,z.bases>1?3:-1)||(z.bases>1?null:z.ids[0]):null;
  const s=ya.length&&reconoce(foto,q.x,q.y,104,null,ya.map(([r])=>r.s),70,4);
  if(s){const i=lista.findIndex(r=>r?.s===s);if(e&&!lista[i].fijo&&!lista[i].campo&&(!firme(lista[i])||z.err<1||dos(e))){lista[i]=nuevo(e);return i}if(!e||lista[i].fijo||firme(lista[i])){if(t&&t.length>2&&!z.ids.length)lista[i].mote=t;return i}}
  // El panel se abrió a mitad de combate, o en la selección se leyó mal: vale el nombre escrito
  e||=completos&&reconoce(foto,q.x,q.y,104,null,TODAS,48,12);
  if(!e)return -1;
  if(lista.length<6){lista.push(nuevo(e));return lista.length-1}
  let i=lista.findIndex(r=>!r?.s);if(i<0)i=lista.findIndex((r,j)=>!r.fijo&&!r.campo&&!E.act[n].includes(j));
  if(i>=0)lista[i]=nuevo(e);return i
 }
 // ---------- Registro de la partida. Cada Pokémon es 0-5 (míos) o 10-15 (rival). Sucesos: m movimiento, k debilitado, e entra, g mega, h vida sin golpe,
 // b subida o bajada, s estado, o objeto, a habilidad, c clima o campo, r retrocede. «tu» guarda cómo estaba todo al empezar cada turno
 const WQ=(n,i)=>n*10+i;let evM=null,ultEv=null,ultPone=null;   // ultEv: el último movimiento apuntado. ultPone: la pantalla que acaba de poner
 function log(q,x){
  if(E.hecho)return null;E.reg??={id:Math.round(ahora()).toString(36)+Math.floor(Math.random()*1296).toString(36),ts:Math.round(ahora()),ev:[],tu:[]};
  const e={t:E.turno||0,q,...x};if(E.reg.ev.length<600)E.reg.ev.push(e);return e
 }
 const GOLPES={dualwingbeat:2,doublehit:2,doublekick:2,doubleironbash:2,twinbeam:2,tachyoncutter:2,geargrind:2,surgingstrikes:3};
 const evDe=id=>E.reg?.ev.findLast(e=>e.id===id);
 function anota(n,j,de0,a,tras){
  if(de0-a<1)return;const l=(tras||[]).map(x=>evDe(x.id)).filter(Boolean),e=l.at(-1),d=[WQ(n,j),Math.round(de0),Math.round(a)];
  const y=de(n)[j];if(tras?.length&&y.s){const f=fx(y),k=tras.at(-1).k,v=GOLPES[k]||1;f.golpes=(f.golpes||0)+v;if(!GOLPES[k]&&VARIOS.test(k))f.golpesD=1;y.roto=1}
  if(e?.k==='throatchop'&&a>0&&habilidad(n,j)[0]!=='shielddust')(fx(y).veto??={}).sonido={s:l.length>1?.5:1,h:(e.t||1)+1};
  if(!e)return void log('h',{w:d[0],de:d[1],a:d[2]});if(l.length>1)d.push(1);(e.d??=[]).push(d)   // un 1 al final: no se sabe seguro de cuál de los golpes fue
 }
 const noDa=(i,v)=>{const e=ultEv,w=e&&WQ(e.w>9?0:1,i);if(e&&!e.x?.some(z=>z[0]===w))(e.x??=[]).push([w,v])};
 const megaYa=(r,n)=>{if(!r.mega){noComanda(n,de(n).indexOf(r));r.mega=true;if(habilidad(n,de(n).indexOf(r))[0]==='specialorder')fx(r).hb=1;log('g',{w:WQ(n,de(n).indexOf(r))})}};
 function fotoTurno(){
  if(E.hecho||!E.reg&&!E.turno)return;if(!E.reg){log('i',{});E.reg.ev=[]}
  const l=[0,1].map(n=>de(n)),bo={},st={},mg=[];l.forEach((x,n)=>x.forEach((r,i)=>{if(!r?.s)return;if(r.bo?.some(Boolean))bo[WQ(n,i)]=[...r.bo];if(r.st)st[WQ(n,i)]=r.st;if(r.mega)mg.push(WQ(n,i))}));
  E.reg.tu.push({t:E.turno||0,a:E.act.map((x,n)=>x.filter(i=>i!=null&&de(n)[i]?.ps>0)),ps:l.map(x=>x.map(r=>r?.s?Math.round(r.ps):0)),bo,st,mg,w:E.campo.w?.v||'',c:E.campo.t?.v||'',v:[0,1].map(n=>E.viento?.[n]!=null?1:0),r:E.raro!=null?1:0,p:[0,1].map(n=>Object.keys(E.pan?.[n]||{}).join(''))})
 }
 function acabaReg(res){
  const R=E.reg;if(!R||E.hecho)return;if(!R.ev.some(e=>e.q==='m')){E.reg=null;return}
  cierra();[0,1].forEach(n=>de(n).forEach((r,i)=>{if(r?.s&&r.campo&&r.ps<=0&&!r.ko){r.ko=true;log('k',{w:WQ(n,i)})}}));fotoTurno();
  const k=[0,1].map(n=>de(n).filter(r=>r?.ko).length);res||=k[1]>3&&k[0]<4?'G':k[0]>3&&k[1]<4?'P':'';
  const set=(r,x,o)=>({s:r.s,i:r.i||x.i,a:x.a,n:x.n,m:x.m.filter(Boolean),p:x.p,v:[...r.vistos],...o});
  const p={v:1,id:R.id,ts:R.ts,dur:Math.round((ahora()-R.ts)/1000),res,...(R.ret?{ret:1}:{}),...(R.cg?{cg:R.cg}:{}),reg:M.reg,eq:miEquipo()?.name||'',
   yo:E.yo.map(r=>{if(!r?.s)return null;const x=setMio({...r,gasta:false});return set(r,x,{pt:x.puntos?1:0,rl:x.real?1:0,du:x.du,...(x.difPS?{dp:x.difPS}:{})})}),
   riv:E.riv.map(r=>{if(!r?.s)return null;if(!r.campo)return {s:r.s,v:[]};const x=setRival({...r,gasta:false});return set(r,x,{ic:r.i!==undefined?1:0,ob:r.obs?.length||0,...(r.a?{ac:1}:{})})}),
   ev:R.ev.map(({id,...e})=>e),tu:R.tu};
  E.hecho=ahora();E.reg=null;entrega(p)
 }
 async function entrega(p){
  if(video)return video.partida(p);partidaHecha(p);
  for(let k=0;k<5;k++){try{const r=await fetch('/lector/partida',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)});E.guardada=r.ok?1:2;pideMarca();return}catch{await new Promise(r=>setTimeout(r,2000))}}
  E.guardada=3   // el lector no contesta: que se vea, para no dar la partida por guardada
 }
 // ---------- Lo que lleva encima un Pokémon mientras está en el campo (se borra al salir):
 // desde: turno en que entró. fuego: Absorbe Fuego activado. carga: el siguiente eléctrico, doble. cargado: Electrorrayo o Rayo Meteórico a medias. tipo: el que tiene ahora
 // golpes: los que ha recibido (Puño Furia). caidos: compañeros debilitados al entrar (General Supremo). filo: Aegislash. reservas: usos de Reserva. hb: su subida al entrar, 1 pendiente y 2 contada
 const fx=r=>r.fx??={};
 const habilidad=(n,i)=>{const r=de(n)[i],x=suSet(n,i),g=r.mega&&D.mons.find(m=>m.of===r.s&&m.st&&m.st===(r.i||x.i));return g?[g.a[0],1]:[x.a,(n?r.a||P[r.s].a.length===1:!x.du.includes('a')||r.a)?1:0]};
 const caidos=n=>de(n).filter(r=>r?.s&&(r.ko||r.campo&&r.ps<=0)).length,SUBE_AL_ENTRAR=['download','specialorder'];
 function estrena(){
  for(const n of [0,1])for(const i of vivos(n)){const r=de(n)[i],f=fx(r);if(f.desde!=null)continue;f.desde=E.turno?E.turno+(r.nuevo?.endsWith('.'+E.turno)?1:0):1;f.caidos=caidos(n);if(!f.hb&&SUBE_AL_ENTRAR.includes(habilidad(n,i)[0]))f.hb=1}
 }
 // Descarga y Special Order: si no se leyó su mensaje, se suman aquí, una sola vez. Al motor se le dice que ya están contadas
 function subeAlEntrar(){
  for(const n of [0,1])for(const i of vivos(n)){const r=de(n)[i];if(r.fx?.hb!==1||r.en<2&&!r.mega)continue;const [h,si]=habilidad(n,i);if(!si||!SUBE_AL_ENTRAR.includes(h))continue;
   let q=3;if(h==='download'){let d=0,e=0;for(const j of vivos(1-n)){const y=suSet(1-n,j),o=de(1-n)[j],m=forma(y,!!o.mega),v=(k)=>{const b=o.bo?.[k]||0,s=stat(m,y,k);return Math.floor(b<0?s*2/(2-b):s*(2+b)/2)};d+=v(2);e+=v(4)}q=d&&d>=e?3:1}
   r.fx.hb=2;sube(n,i,q,1)}
 }
 // ---------- Movimientos que no se pueden usar: Mofa, Otra Vez, Anulación, Tormento, Golpe Mordaza y Sellar. Van en fx porque se quitan al salir del campo.
 // h: último turno en que cuenta. s: 1 si es seguro a quién le ha dado; menos, si pudo ser su compañero
 const VETO={taunt:['mofa',3],encore:['otra',3],disable:['anula',4],torment:['tormento',99]},SONIDO=new Set('roar round snore bugbuzz screech uproar snarl alluringvoice psychicnoise hypervoice sing howl perishsong partingshot metalsound eeriespell boomburst healbell nobleroar sparklingaria clangingscales clangoroussoul overdrive torchsong'.split(' '));
 const ultUso=(n,i)=>{const d=de(n)[i]?.fx?.desde??1;return E.reg?.ev.findLast(e=>e.q==='m'&&e.w===WQ(n,i)&&e.t>=d)};
 // Cuánto de seguro es que ahora no pueda usar ese movimiento: 0 puede, 1 no puede
 function vetado(n,i,k){
  const r=de(n)[i],v=r?.fx?.veto||{},t=E.turno||1,m=D.moves[k],vale=q=>q&&q.h>=t?q.s:0;if(!m)return 0;
  return Math.max(m.c==='-'?vale(v.mofa):0,v.otra&&k!==v.otra.k?vale(v.otra):0,v.anula?.k===k?vale(v.anula):0,SONIDO.has(k)?vale(v.sonido):0,v.tormento&&ultUso(n,i)?.k===k?vale(v.tormento):0,
   vivos(1-n).some(j=>{const q=de(1-n)[j];return q.fx?.sella&&(n?setMio(q).m:q.vistos).includes(k)})?1:0)
 }
 const ponVeto=(n,i,mov,s)=>{
  const [c,d]=VETO[mov],f=fx(de(n)[i]),k=c==='otra'||c==='anula'?ultUso(n,i)?.k:undefined;if((c==='otra'||c==='anula')&&!k)return;
  if(f.veto?.[c]?.s===1&&f.veto[c].h>=(E.turno||1))return;   // ya la tenía: no empieza otra vez
  // Si ya se había movido en este turno, este no le cuenta
  (f.veto??={})[c]={s,k,h:(E.turno||1)+d-1+(E.hizo?.includes(WQ(n,i))?1:0)}
 };
 const quitaVeto=(n,i,c)=>{const v=de(n)[i]?.fx?.veto;if(v)delete v[c]};
 let veta=null;   // el último Mofa y parecidos: a quién se le ha puesto, por si luego se lee que ha fallado o a quién iba
 function lanzaVeto(n,i,k){
  veta=null;if(!VETO[k])return;const c=VETO[k][0],m=1-n,bromista=habilidad(n,i)[0]==='prankster',velo=vivos(m).some(j=>habilidad(m,j)[0]==='aromaveil');
  const l=vivos(m).filter(j=>{const r=de(m)[j],[h]=habilidad(m,j);return !(velo||h==='goodasgold'||h==='magicbounce'||h==='oblivious'&&c==='mofa'||bromista&&P[r.s].t.includes('Dark')||r.pro===(E.turno||0)||(c==='otra'||c==='anula')&&!ultUso(m,j))});
  // Sin leer el nombre: lo normal es usar Mofa contra el que lleva movimientos de estado
  const con=c==='mofa'?l.filter(j=>suSet(m,j).m.some(q=>D.moves[q]?.c==='-')):l,q=con.length?con:l;
  veta={n:m,c,k,t:E.turno||0,js:q.filter(j=>!(de(m)[j].fx?.veto?.[c]?.s===1&&de(m)[j].fx.veto[c].h>=(E.turno||1)))};for(const j of veta.js)ponVeto(m,j,k,1/q.length)
 }
 const deshaceVeto=()=>{if(veta?.t===(E.turno||0))for(const j of veta.js)quitaVeto(veta.n,j,veta.c);veta=null};
 // Quién sale en una frase cualquiera, solo entre los que están en el campo
 const nombrado=(t,n)=>{const z=norma(t),l=[0,1].flatMap(m=>vivos(m).filter(i=>[...nombres(de(m)[i].s),de(m)[i].mote,...(m&&E.ilu?.z===i?nombres(E.riv[E.ilu.i].s):[])].some(x=>x?.length>2&&z.includes(x))).map(i=>[m,i])),q=l.filter(([m])=>m===n);return q.length===1?q[0]:l.length===1?l[0]:null};
 const DICE_VETO=[['taunt',/\bmofa|provoca/i],['encore',/\botra\s+vez\b/i],['disable',/\banula(?:d|ci)/i],['torment',/\btormento\b/i]];
 function mensajeVeto(t,n){
  // «Farigiraf no puede usar Refuerzo por la mofa»: queda confirmado, y ese turno ya lo ha gastado
  let m=/^(.*?)\s+no\s+(?:puede|ha\s+podido)\s+(?:usar|utilizar|emplear|realizar)\s+(.+)$/i.exec(t);
  if(m){const i=buscaEn(n,lim(m[1]));if(i===null)return true;
   // El motivo va detrás del movimiento: «no puede usar Mofa» no es estar bajo Mofa. Sin motivo solo se deduce Mofa si nada más lo explica (Cola Armadura y parecidas paran la prioridad)
   const [mv,...por]=m[2].split(/\s+(?=(?:debido|por|tras|a\s+causa|mientras|porque|ya\s+que)\b)/i),k=mejor(mv,movsDe(de(n)[i].s),.72),frena=vivos(1-n).some(j=>[...(de(1-n)[j].a?[de(1-n)[j].a]:P[de(1-n)[j].s].a),habilidad(1-n,j)[0]].some(a=>/^(armortail|queenlymajesty|dazzling)$/.test(a))),lanzada=E.reg?.ev.some(e=>e.q==='m'&&e.k==='taunt'&&e.w>9!==!!n&&(E.turno||0)-e.t<4);
   const q=DICE_VETO.find(([,r])=>r.test(por.join(' ')))?.[0]||(!por.length&&lanzada&&!frena&&k&&D.moves[k].c==='-'&&!vetado(n,i,k)?'taunt':'');
   if(k&&n)aprende(de(n)[i],k);if(q){if(q==='disable'&&k)(fx(de(n)[i]).veto??={}).anula={s:1,k,h:Math.max(E.turno||1,de(n)[i].fx.veto?.anula?.h||0)};else confirmaVeto(n,i,q)}
   if(!E.hizo?.includes(WQ(n,i)))(E.hizo??=[]).push(WQ(n,i));E.movido=true;return true}
  const q=DICE_VETO.find(([,r])=>r.test(t))?.[0];if(!q||/caracter/i.test(t))return false;const z=nombrado(t,n);if(!z)return false;
  if(/\bpasad|termin|acab|desaparec|\bya\s+(?:no|puede)|\blibr|recuper|dejado\s+de/i.test(t))quitaVeto(...z,VETO[q][0]);else confirmaVeto(...z,q);return true
 }
 // El mensaje dice a quién: se le quita al compañero, si se le había puesto por si acaso
 function confirmaVeto(n,i,k){
  const c=VETO[k][0],v=de(n)[i].fx?.veto?.[c];if(veta?.c===c&&veta.n===n)for(const j of veta.js)if(j!==i)quitaVeto(n,j,c);
  if(v)v.s=1;else ponVeto(n,i,k,1)
 }
 const lentoFin=r=>(E.turno||1)-(r.fx?.desde??1)>=5;
 const ladoDe=(n,i)=>{const r=de(n)[i],f=r.fx||{};return {hp:r.ps,mg:r.mega?1:0,bo:r.bo&&[...r.bo],st:r.st,habya:1,filo:f.filo,heroe:r.s==='Palafin'&&r.salio?1:0,tipo:f.tipo,fuego:f.fuego,cargado:f.cargado,cg:f.carga,recibidos:f.golpes||0,reservas:f.reservas||0,tw:E.viento?.[n]!=null}};
 const DEPENDE=/^(avalanche|assurance|stompingtantrum|temperflare|lashout|round|ficklebeam|beatup|fling)$/;
 // Todo lo que cambia un golpe, junto: lo usan las tarjetas, la medición y los avisos. duda: 1 si algo de lo que decide el daño no es seguro
 function contexto(n,i,j,k,hh){
  const r=de(n)[i],q=de(1-n)[j],x=suSet(n,i),y=suSet(1-n,j),A=ladoDe(n,i),B=ladoDe(1-n,j),pan=E.pan?.[1-n]||{},[h]=habilidad(n,i),[hd]=habilidad(1-n,j);let duda=0;
  const ca=vivos(n).find(z=>z!==i),cd=vivos(1-n).find(z=>z!==j),antes=(m,o)=>antesQue(velocidad(r,x,n),velocidad(de(m)[o],suSet(m,o),m));
  if(hh)A.hh=1;Object.assign(B,{rf:pan.r?1:0,lz:pan.l?1:0,av:pan.v?1:0});
  if(ca!=null){const [a]=habilidad(n,ca);if(a==='steelyspirit')A.ss=1;if((a==='plus'||a==='minus')&&(h==='plus'||h==='minus'))A.ab=1}
  if(h==='slowstart'&&lentoFin(r))A.ab=1;
  if(cd!=null&&h!=='moldbreaker'){const [a,si]=habilidad(1-n,cd);if(a==='friendguard'){B.fg=1;if(!si)duda=1}}
  if(k==='lastrespects')A.ca=caidos(n);else if(h==='supremeoverlord')A.ca=r.fx?.caidos||0;
  if(k==='ragefist'&&r.fx?.golpesD)duda=1;
  if(k==='payback'){const v=antes(1-n,j);A.payback=v.v<0?1:0;if(!v.seguro||!v.v)duda=1}
  if(h==='analytic'){const v=[0,1].flatMap(m=>vivos(m).filter(o=>m!==n||o!==i).map(o=>antes(m,o)));A.ult=v.every(z=>z.v<0)?1:0;if(v.some(z=>!z.seguro||!z.v))duda=1}
  if((k==='electroball'||k==='gyroball')&&(velocidad(r,x,n).l.length>1||velocidad(q,y,1-n).l.length>1)||DEPENDE.test(k))duda=1;
  if(h==='rivalry'||k==='doubleshock'&&h==='ironfist')duda=1;   // no se sabe el sexo: se calcula sin su efecto
  if(k==='beatup')A.paliza=de(n).filter((z,o)=>o!==i&&z?.s&&z.campo&&z.ps>0&&!z.st).slice(0,3).map(z=>z.s);
  if(r.s==='Morpeko'&&(E.turno||1)-(r.fx?.desde??1)&1)A.voraz=1;
  if(q.s==='Mimikyu'&&hd==='disguise'&&!q.roto)B.disfraz=1;
  const fa=[0,1].some(m=>vivos(m).some(o=>habilidad(m,o)[0]==='fairyaura'));
  return {x,y,duda,f:{w:clima(),t:E.campo.t?.v,gr:E.grav!=null,fa,sg:solo(n,k),A,B}}
 }
 // Las pruebas y las tarjetas piden aquí el daño: n ataca (0 yo, 1 rival), i y j son el que ataca y el que recibe
 function dano(n,i,j,k,hh,sin){
  const {x,y,duda,f}=contexto(n,i,j,k,hh),{sg,...F}=f,dos=vivos(1-n).length>1,pan=f.B.rf||f.B.lz||f.B.av;
  const g=golpe(x,y,k,{...F,rango:1,dos,[pan?'uno':'sg']:sg,...(sin?{w:undefined,t:undefined,gr:false,fa:false}:{})});if(g)g.duda=duda;return g
 }
 // Probabilidad de debilitar, contando cuántos golpes puede dar (2 y 3: 35 %; 4 y 5: 15 %)
 function probKo(g,q){
  const ps=Math.max(1,Math.floor(g.ps*q.ps/100+1e-6)),G=g.golpes;if(!G||G[0]===G[1])return Duelo.probabilidad({danio:g.danio,l:g.l,h:g.h},ps);
  const w=G[0]===2&&G[1]===5?{2:.35,3:.35,4:.15,5:.15}:G[0]===4?{4:.5,5:.5}:null;if(!w)return null;
  let s=0;for(const n in w)s+=w[n]*Duelo.probabilidad(g.con(+n),ps);return s
 }
 // ---------- Medir los golpes: cada bajada de vida se apunta al ataque que la ha hecho. Si hay dudas, no se apunta
 const de=n=>n?E.riv:E.yo,vivos=n=>E.act[n].filter(i=>i!=null&&de(n)[i]?.ps>0);
 const GASTA=/berry$|focussash|weaknesspolicy|herb$|normalgem|airballoon/,ENTORNO=/^(earthquake|surf|discharge|lavaplume|explosion|selfdestruct|bulldoze|boomburst|sludgewave|petalblizzard|brutalswing|paraboliccharge|sparklingaria|mistyexplosion|corrosivegas|teeterdance)$/;
 // Su daño depende de cosas que no se ven en pantalla: no sirven para medir
 const VARIA=/^(electroball|gyroball|lastrespects|ragefist|payback|avalanche|revenge|assurance|stompingtantrum|temperflare|retaliate|fishiousrend|boltbeak|futuresight|doomdesire|fling|beatup|counter|mirrorcoat|metalburst|comeuppance|foulplay|superfang|naturesmadness|ruination|finalgambit|seismictoss|nightshade|endeavor|trumpcard|pursuit|echoedvoice|round|grasspledge|firepledge|waterpledge|furycutter|rollout|iceball)$/;
 // Vasta Fuerza da a los dos rivales mientras hay Campo Psíquico
 const amplio=(k,t=E.campo.t?.v)=>!!D.moves[k]?.g||k==='expandingforce'&&t==='Psychic';
 const solo=(n,k)=>amplio(k)&&vivos(1-n).length===1&&!(ENTORNO.test(k)&&vivos(n).length>1);
 const ROMPE=/^(brickbreak|psychicfangs|ragingbull)$/;let golpes=0,ultimo=null,ayuda=null;
 const olvida=r=>{r.ult=r.ps;r.base=null;r.prev=null;r.tras=[];r.cand=null};
 const sinGolpe=(r,id)=>{if(r.tras)r.tras=r.tras.filter(a=>a.id!==id);if(r.cand)r.cand.tras=r.cand.tras.filter(a=>a.id!==id)};
 function ataque(n,i,k){
  const r=de(n)[i],mv=D.moves[k];if(k==='helpinghand'){ayuda={n,i};return}if(mv.c==='-'){ultimo=null;return}
  if(r.fx?.suelta===0){ultimo=null;return}   // solo está cargando: todavía no golpea
  const id=++golpes+'.'+Date.now()%1e6,pan=E.pan?.[1-n]||{},js=vivos(1-n);ultimo={id,n,i,k,js};
  for(const j of js){const d=de(1-n)[j],riv=n?r:d,z=contexto(n,i,j,k,ayuda?.n===n&&ayuda.i!==i);if(evM)evM.id=id;
   (d.tras??=[]).push({id,n,i,k,no:VARIA.test(k)||VARIOS.test(k)||!!z.duda||!!z.f.B.disfraz||!!(pan.v||(mv.c==='P'?pan.r:pan.l)),w:z.f.w,t:z.f.t,gr:z.f.gr,fa:z.f.fa,sg:z.f.sg,it:riv.gasta?'':undefined,A:z.f.A,B:z.f.B});
   if(d.tras.length>4)d.tras.shift();if(d.cand)d.cand.viejo=true}
  if(ayuda?.n===n&&ayuda.i!==i)ayuda=null;
  // Si al atacar se quita o se cura vida él solo, hay que volver a medir desde dónde parte
  const x=n?setRival(r):setMio(r),g=js.length&&golpe(x,n?setMio(de(0)[js[0]]):setRival(de(1)[js[0]]),k);
  if(x.i==='lifeorb'||g&&(g.rc.some(v=>v)||r.ps<99.5&&g.cu.some(v=>v)))olvida(r)
 }
 function apunta(nd,j,a,d,firme){
  if(!amplio(a.k,a.t))vivos(nd).forEach(o=>{if(o!==j)sinGolpe(de(nd)[o],a.id)});
  if(a.no||d<1)return;const yo=nd?a.i:j,riv=E.riv[nd?j:a.i],mio=E.yo[yo];if(!riv?.s||!mio?.s)return;
  const {id,k,w,t,gr,fa,sg,it,A,B}=a;(riv.obs??=[]).push({id,q:nd,k,o:yo,s:mio.s,d:Math.round(d*10)/10,e:nd||!mio.max?.9:.5,m:firme?0:1,w,t,gr,fa,sg,it,A,B});
  if(riv.obs.length>8)riv.obs.shift()
 }
 function asienta(nd,j,firme){
  const r=de(nd)[j],c=r.cand,d=r.base-c.ps;anota(nd,j,r.base,c.ps,c.tras);r.cand=null;r.base=c.ps;r.dado=evento;r.tras=r.tras.filter(a=>!c.tras.some(b=>b.id===a.id));if(c.tras.length===1&&d>=1)alGolpe(nd,j,c.tras[0],c.ps+d,c.ps);
  if(c.tras.some(a=>ROMPE.test(a.k))&&E.pan?.[nd]){E.pan[nd]={};if(espera?.rompe)espera=null}   // Demolición: las pantallas caen en cuanto baja la vida
  if(c.tras.length===1&&!delata(nd,j,c.tras[0],d)){apunta(nd,j,c.tras[0],d,firme);if(firme)pistaDano(nd,j,c.tras[0],d,c.ps)}
 }
 const desgaste=r=>E.campo.w?.v==='Sand'||E.campo.t?.v==='Grassy'||/brn|psn|tox/.test(r.st||'')||/leftovers|blacksludge/.test(r.i||'');
 // Cada vida leída. «menu»: se está eligiendo ataque, así que ya no se mueve ninguna barra
 function vida(n,j,menu){
  const r=de(n)[j],ps=r.ps;r.tras??=[];
  if(r.base==null){if(menu||r.prev!=null&&Math.abs(r.prev-ps)<1.5){if(r.ult-ps>2&&r.tras.length)anota(n,j,r.ult,ps,[...r.tras,r.tras.at(-1)]);r.ult=null;r.base=ps;r.tras=[];r.cand=null}r.prev=ps;return}
  if(Math.abs(r.base-ps)<1.5){r.cand=null;if(menu)r.tras=[];return}
  if(ps>r.base){if(ps-r.base>3)log('h',{w:WQ(n,j),de:Math.round(r.base),a:Math.round(ps)});r.base=ps;r.tras=[];r.cand=null;return}
  if(r.cand){
   if(Math.abs(r.cand.ps-ps)<1.5){r.cand.ps=ps;if(!menu&&ahora()-r.cand.ms<850)return;return asienta(n,j,true)}   // leyendo más seguido, dos fotos iguales no bastan: la barra aún puede estar bajando
   if(r.cand.viejo){asienta(n,j,false);return vida(n,j,menu)}
  }
  if(menu&&desgaste(r)){if(r.cand)asienta(n,j,false);else anota(n,j,r.base,ps,r.tras);olvida(r);r.base=ps;return}
  r.cand={ps,ms:ahora(),tras:[...r.tras]};if(menu)asienta(n,j,true)
 }
 // Mientras Zoroark sigue disfrazado, el juego lo llama con el nombre del otro
 const disfrazado=()=>E.ilu&&E.act[1].includes(E.ilu.z)&&!E.act[1].includes(E.ilu.i);
 const buscaEn=(n,txt)=>{
  const lista=n?E.riv:E.yo,ops=lista.flatMap((r,i)=>r?.s?[[n&&i===E.ilu?.i&&disfrazado()?E.ilu.z:i,...nombres(r.s),...(r.mote?[r.mote]:[])]]:[]);
  return unico(txt,ops.filter(([i])=>E.act[n].includes(i)),.5)??unico(txt,ops,.6)
 };
 // El lector parte a veces una frase en trozos: se juntan por renglones y de izquierda a derecha. El reloj no es parte de la frase
 function frase(L){
  const R=[];for(const l of L.filter(l=>vale(l,200,1400,l.h>70?620:740,900)&&l.h<170&&!/^\W*(\w\W+)?\d{1,2}\W\d\d\W*$/.test(l.t)).sort((a,b)=>a.y+a.h/2-b.y-b.h/2)){const c=l.y+l.h/2,r=R.at(-1);if(r&&Math.abs(r.c-c)<24)r.l.push(l);else R.push({c,l:[l]})}
  return R.map(r=>r.l.sort((a,b)=>a.x-b.x)).filter(l=>vale(l[0],230,700,0,1080)).flat().map(l=>l.t).join(' ').trim()
 }
 let anterior='',parcial=null,vistoEn=0;const dichos=new Map();
 // El mismo mensaje sale en varias fotos seguidas: cuenta una vez
 const repe=c=>{const si=cuadro-(dichos.get(c)??-9)<4;dichos.set(c,cuadro);return si};
 // Protegerse dos turnos seguidos sale 1 de cada 3 veces, y a la tercera, 1 de cada 9
 const PRO=/^(protect|detect|spikyshield|kingsshield|banefulbunker|silktrap|burningbulwark|obstruct|endure)$/,LLAMA=/^(copycat|metronome|sleeptalk|mefirst|assist|naturepower)$/;
 const protege=(r,k)=>{if(PRO.test(k)){const t=E.turno||0;if(r.pro!==t){r.proN=r.pro===t-1?(r.proN||1)+1:1;r.pro=t}}};
 const aprende=(r,k)=>{if(!r.vistos.includes(k)&&r.vistos.length<4)r.vistos.push(k)};
 // Los ataques de dos turnos (Golpe Fantasma) y los que se repiten solos (Enfado) solo gastan un PP al empezar, aunque el juego los vuelva a nombrar.
 // Si el turno anterior falló o se lo pararon, o Enfado va por el tercero, no se sabe si ha vuelto a empezar: ppD
 const DOS_T=/^(solarbeam|solarblade|fly|dig|dive|bounce|phantomforce|shadowforce|skyattack|skullbash|razorwind|geomancy|freezeshock|iceburn)$/,REPITE={outrage:3,petaldance:3,thrash:3,ragingfury:3,uproar:3,rollout:5,iceball:5};
 function sigueSolo(i,k){
  const r=de(1)[i],f=fx(r),t=E.turno||0,a=f.sigue,max=DOS_T.test(k)?/^solar/.test(k)&&clima()==='Sun'?1:2:REPITE[k]||1;
  if(a?.k===k&&a.t===t-1&&a.n<a.max){
   f.sigue={...a,t,n:a.n+1};const e=E.reg?.ev.findLast(e=>e.q==='m'&&e.w===WQ(1,i)&&e.k===k&&e.t===t-1);if(e?.f||e?.x||REPITE[k]===3&&k!=='uproar'&&a.n>1)r.ppD=1;return true}
  f.sigue=max>1?{k,t,n:1,max}:null;return false
 }
 // PP gastados por el rival. Presión gasta uno más si el movimiento va contra quien la tiene. ppD: puede faltar algún uso por contar
 let PPS=null;
 function gastaPP(n,i,k){
  if(!n)return;const r=de(1)[i],ya=k+'.'+(E.turno||0);if(r.ppT===ya)return;r.ppT=ya;   // el mismo uso, leído por «se está protegiendo» y por «ha usado»
  if(sigueSolo(i,k))return;const t=PPS?.[k]?.[1]??(D.moves[k].c==='-'?0:amplio(k)?2:1),l=vivos(0),p=l.filter(j=>habilidad(0,j)[0]==='pressure').length;
  let v=1;if(t===2||k==='expandingforce'&&amplio(k))v+=p;else if(t===1&&p){if(p===l.length)v++;else r.ppD=1}
  (r.pp??={})[k]=(r.pp[k]||0)+v
 }
 // Al empezar otro turno: si uno que seguía en pie no consta que hiciera nada ni por qué, pudo gastar un PP sin que se leyera
 function dudaPP(){
  const t=(E.turno||0)-1;if(t<1)return;if(E.ciego)return void E.riv.forEach(r=>{if(r?.campo)r.ppD=1});
  for(const i of E.alto?.[1]||[]){const r=E.riv[i],w=WQ(1,i);if(!r?.s||r.ko||r.ps<=0||!E.act[1].includes(i)||E.hizo?.includes(w)||/slp|frz|par/.test(r.st||'')||r.s.startsWith('Tatsugiri')||E.reg?.ev.some(e=>e.t===t&&e.w===w&&/[re]/.test(e.q)))continue;r.ppD=1}
 }
 function usa(n,i,k){
  if(repe([n,i,k].join()))return;let r=de(n)[i],w=WQ(n,i);const llamado=E.llama?.w===w&&E.llama.t===(E.turno||0);
  if(n&&!llamado&&k!=='struggle'&&!sabe(r.s,k)){const z=pistaAtaque(i,k);if(z!==null){i=z;r=E.riv[z];w=WQ(1,z);repe([1,z,k].join())}}   // el que sale de Copión o Sonámbulo no es uno de los suyos
  if(!llamado)aprende(r,k);
  // Usa algo que se daba por prohibido: no lo estaba
  if(!llamado&&r.fx?.veto&&vetado(n,i,k)){const v=r.fx.veto;if(D.moves[k].c==='-')delete v.mofa;if(v.otra&&v.otra.k!==k)delete v.otra;if(v.anula?.k===k)delete v.anula;if(SONIDO.has(k))delete v.sonido;delete v.tormento}
  noComanda(n,i);cierra();evento++;E.movido=true;(E.hizo??=[]).push(w);if(!llamado){aprendeVel(n,i,k);protege(r,k)}E.llama=LLAMA.test(k)?{w,t:E.turno||0}:null;
  ultEv=evM=log('m',{w,k});cuUso=cuadro;ultPone=null;if(!llamado&&r.fx?.cargado!==k)gastaPP(n,i,k);
  const f=fx(r),mv=D.moves[k],dos=k==='electroshot'||k==='meteorbeam',suelta=dos&&f.cargado===k,ya=dos&&!suelta&&(k!=='electroshot'||clima()!=='Rain'),h=habilidad(n,i)[0];
  if(!sabe(r.s,k)&&!llamado&&!r.fijo&&(r.raros=(r.raros||0)+1)>1)r.votos=0;
  // Mutatipo y Líbero: el primer movimiento de cada salida le cambia el tipo, antes de atacar
  if((h==='protean'||h==='libero')&&!f.tipo&&k!=='struggle')f.tipo=tipoMov(k);
  f.suelta=ya?0:1;prepara(n,i,k,suelta);ataque(n,i,k);evM=null;
  lanzaVeto(n,i,k);if(k==='imprison')f.sella=1;
  if(dos)f.cargado=ya?k:null;if(k==='charge')f.carga=1;else if(mv.c!=='-'&&mv.t==='Electric')f.carga=0;
  if(r.s==='Aegislash'){if(mv.c!=='-')f.filo=1;else if(k==='kingsshield')f.filo=0}
  if(k==='healbell')de(n).forEach((z,j)=>z?.st&&ponSt(n,j,''));
  if(k==='stockpile')f.reservas=Math.min(3,(f.reservas||0)+1);else if(k==='spitup'||k==='swallow')f.reservas=0
 }
 const tipoMov=k=>k==='weatherball'?({Sun:'Fire',Rain:'Water',Sand:'Rock',Snow:'Ice'})[clima()]||'Normal':k==='terrainpulse'?({Grassy:'Grass',Electric:'Electric',Psychic:'Psychic',Misty:'Fairy'})[E.campo.t?.v]||'Normal':D.moves[k].t;
 let sets=null;const suSet=(n,i)=>{const w=WQ(n,i),v=sets?.get(w);if(v)return v;let x;try{x=n?setRival(de(1)[i]):setMio(de(0)[i])}catch(e){console.error(e);x={...elegido4(de(n)[i].s),du:'anpim'}}sets?.set(w,x);return x},yaUso=(w,f)=>E.reg?.ev.some(e=>e.q==='m'&&e.t===(E.turno||0)&&e.w===w&&f(e.k));
 // Se ve el efecto (sopla el viento, sale la pantalla…) pero se escapó el mensaje de quién lo usó: se apunta si solo pudo ser uno de los que no han hecho nada en el turno
 function deduce(k,ns){
  if(!E.turno||E.reg?.ev.some(e=>e.q==='m'&&e.t===E.turno&&e.k===k&&ns.includes(e.w>9?1:0)))return;
  const l=ns.flatMap(n=>vivos(n).filter(i=>!E.hizo?.includes(WQ(n,i))).map(i=>[n,i])),c=l.filter(([n,i])=>suSet(n,i).m.includes(k)),d=c.length?c:l.filter(([n,i])=>n&&sabe(de(1)[i].s,k));
  if(d.length===1)usa(...d[0],k)
 }
 // «Se está protegiendo» o «se ha protegido»: usó su movimiento de protección aunque no se llegara a leer. Va delante del ataque que ha parado
 function seProtege(n,i,tras){
  noComanda(n,i);const r=de(n)[i],w=WQ(n,i);if(yaUso(w,k=>PRO.test(k)||k==='wideguard'||k==='quickguard'))return;
  const l=movsDe(r.s).map(([k])=>k).filter(k=>PRO.test(k)&&k!=='endure'),s=r.vistos.find(k=>l.includes(k))||suSet(n,i).m.find(k=>l.includes(k))||(l.length===1?l[0]:''),k=s||(l.includes('protect')?'protect':l[0]);if(!k)return;
  if(s)aprende(r,s);protege(r,k);gastaPP(n,i,k);(E.hizo??=[]).push(w);E.movido=true;const e=log('m',{w,k});if(!e)return;
  if(tras&&ultEv){const v=E.reg.ev;v.pop();const p=v.lastIndexOf(ultEv);v.splice(p<0?v.length:p,0,e)}else ultEv=e
 }
 // «¡Pero ha fallado!»: cuenta como usado, pero no pone nada
 function falla1(){
  if(!ultEv||ultEv.t!==(E.turno||0))return;ultEv.f=1;espera=null;if(VETO[ultEv.k])deshaceVeto();if(ultEv.k==='imprison'){const r=de(ultEv.w>9?1:0)[ultEv.w%10];if(r?.fx)r.fx.sella=0}if(ultPone){delete E.pan[ultPone[0]][ultPone[1]];ultPone=null}
  const r=de(ultEv.w>9?1:0)[ultEv.w%10];if(PRO.test(ultEv.k)&&r)r.pro=null
 }
 // Se fue el mensaje sin llegar a leerlo entero: vale si lo leído solo puede ser un movimiento suyo
 function completa({n,i,txt}){
  const r=de(n)[i],t=norma(txt);if(!r?.s||t.length<3)return;
  let c=movsDe(r.s).filter(([,e])=>e.length>=t.length&&parecido(e.slice(0,t.length),t)>=.8).map(([k])=>k);
  if(c.length>1){const x=(n?setRival(r):setMio(r)).m;c=c.filter(k=>x.includes(k))}
  if(c.length===1)usa(n,i,c[0])
 }
 // ---------- Subidas y bajadas de estadísticas: [–, Ataque, Defensa, At. Esp., Def. Esp., Velocidad]
 // Un movimiento nuevo separa dos mensajes iguales. Sin él, el mismo mensaje en varias fotos cuenta una vez
 // cuUso: la foto en que se leyó el último movimiento
 let evento=0,cuadroBo=-9,espera=null,cuUso=-9;const aplicado=new Map();
 // ---------- Habilidades que responden solas. ALZA: si un rival le baja algo, sube 2 niveles esa característica (Competitivo, el Ataque; Tenacidad, el At. Esp.).
 // SALTA: lo que cambia cuando se activa, [característica, niveles]. Su mensaje se escapa a veces y el panel se quedaba con lo contrario de lo que pasa en el juego:
 // se apunta como pendiente, se tacha lo que se lea y, al llegar el siguiente movimiento o el menú, se suma lo que falte
 const ALZA={defiant:1,competitive:3},SALTA={justified:[[1,1]],rattled:[[5,1]],stamina:[[2,1]],weakarmor:[[2,-1],[5,2]],watercompaction:[[2,2]],thermalexchange:[[1,1]],angerpoint:[[1,12]],berserk:[[3,1]],moxie:[[1,1]],sapsipper:[[1,1]],lightningrod:[[3,1]],stormdrain:[[3,1]],motordrive:[[5,1]],speedboost:[[5,1]],steadfast:[[5,1]],guarddog:[[1,1]],eelevate:0};
 // Impulso Anguila sube la mejor característica
 const salta=(n,i,h)=>{if(h!=='eelevate')return SALTA[h];const x=suSet(n,i),f=forma(x,!!de(n)[i].mega);return [[[1,2,3,4,5].sort((a,b)=>stat(f,x,b)-stat(f,x,a))[0],1]]};
 // Seguro, o casi: 8 de cada 10 llevan esa habilidad
 const casiSegura=(n,i)=>{const [h,si]=habilidad(n,i);const s=de(n)[i].s;return si||Math.max(...[S[s]?.u?.a,USO?.p?.[s]?.a].map(l=>l?.find(a=>a[0]===h)?.[1]||0))>=80?h:''};
 function responde(n,i,h,l,si,por){
  if(!l)return;const R=E.resp??=[];let y=R.find(r=>r.n===n&&r.i===i&&r.h===h);
  if(!y){y={n,i,h,l:l.map(z=>[...z]),si:!!si,por:[],leidos:[],van:0};R.push(y);for(const [q,x] of y.l){const a=aplicado.get([n,i,q,Math.sign(x)].join());if(a?.evento===evento&&!a.por&&cuadro-a.cuadro<9)tacha(y,q,Math.sign(x),a.x)}}
  if(si)y.si=true;if(por!=null&&!y.por.includes(por)){y.por.push(por);if(ALZA[h])y.l[0][1]=2*y.por.length}   // dos bajadas de una vez suben dos veces
 }
 // van: los niveles que ya se han sumado con mensajes. Con dos bajadas seguidas el juego repite la misma frase y la segunda se toma por la misma: lo que falte hasta el total se suma al cerrar
 function tacha(y,q,v,x=0){const k=q*v;y.van+=x;if(!y.leidos.includes(k))y.leidos.push(k);if(ALZA[y.h]&&!y.dicho){y.dicho=1;avisa({k:'alza',n:y.n,i:y.i,h:y.h,q,si:1})}}
 function cierraResp(){
  const R=E.resp;E.resp=null;for(const y of R||[]){const r=de(y.n)[y.i];if(!r||!(r.ps>0)||!E.act[y.n].includes(y.i))continue;
   if(ALZA[y.h]&&y.van&&y.van<y.l[0][1])sube(y.n,y.i,y.l[0][0],y.l[0][1]-y.van,'s');
   for(const [q,x] of y.l)if(!y.leidos.includes(q*Math.sign(x))){sube(y.n,y.i,q,x,y.h==='gooey'?'r':'s');if(ALZA[y.h]&&!y.dicho){y.dicho=1;avisa({k:'alza',n:y.n,i:y.i,h:y.h,q,si:y.si})}}}
 }
 // ¿Se lo ha bajado él mismo, con su propio movimiento? Entonces Competitivo no salta
 const propia=(n,i,q)=>espera?.n===n&&espera.i===i&&espera.v?.[q]<0||ultEv?.w===WQ(n,i)&&ultEv.t===(E.turno||0)&&((SUYO[ultEv.k]||TRAS[ultEv.k])?.[q-1]||0)<0;
 // Una bajada que no se ha leído pero ha tenido que pasar. de1: quién la causa, por si se la devuelve Coraza Reflejo
 function bajale(n,j,q,x,de1){
  const [h]=habilidad(n,j);if(h==='contrary')return void sube(n,j,q,x,'s');if(h==='mirrorarmor'){if(de1&&de(de1[0])[de1[1]]?.ps>0)sube(de1[0],de1[1],q,-x,'r');return}
  sube(n,j,q,-x,'r')
 }
 // Lo que le hace Intimidación a cada uno. Lo usan los cálculos de «y si megaevoluciona» y «y si entra este»
 const porInti=(n,j)=>{const [h]=habilidad(n,j);if(suSet(n,j).i==='clearamulet'||FIRMES.includes(h)&&h!=='contrary')return [];if(h==='guarddog'||h==='contrary'||h==='defiant')return [[1,1]];if(h==='competitive')return [[1,-1],[3,2]];if(h==='rattled')return [[1,-1],[5,1]];return VALIENTES.includes(h)?[]:[[1,-1]]};
 const conInti=(b,l)=>{const z=[...(b||[0,0,0,0,0,0])];for(const [q,x] of l)z[q]=Math.max(-6,Math.min(6,z[q]+x));return z};
 // Al recibir un golpe: Firmeza, Justiciero, Armadura Frágil… Solo si se sabe, o casi, qué habilidad lleva
 const contacto=k=>{try{return !!smogon.gen.moves.get(k)?.flags?.contact}catch{return false}};
 function alGolpe(nd,j,a,antes,ahora){
  const r=de(nd)[j];if(!(ahora>0)||!r?.s)return;const h=casiSegura(nd,j),t=tipoMov(a.k);
  if(h==='stamina'||h==='justified'&&t==='Dark'||h==='rattled'&&/^(Dark|Ghost|Bug)$/.test(t)||h==='weakarmor'&&D.moves[a.k].c==='P'||h==='watercompaction'&&t==='Water'||h==='thermalexchange'&&t==='Fire'||h==='angerpoint'&&a.A?.cr||h==='berserk'&&antes>50&&ahora<=50)responde(nd,j,h,salta(nd,j,h),0);
  if(h==='gooey'&&contacto(a.k)&&de(a.n)[a.i]?.ps>0)responde(a.n,a.i,'gooey',[[5,-1]],0)
 }
 // ---------- Avisos cortos: lo que acaba de pasar y cambia las cuentas. Duran hasta que se vuelve a elegir
 function avisa(a){const L=E.avis??=[],i=L.findIndex(b=>b.k===a.k&&b.n===a.n&&b.i===a.i);if(i>=0)L.splice(i,1);L.push({t:E.turno||0,...a});if(L.length>4)L.shift()}
 // por: «r», se lo baja un rival; «p», él mismo; «s», una respuesta automática. Sin nada, es un mensaje del juego
 // ---------- Ilusión. Un rival con esta habilidad sale disfrazado del último de su equipo. Si algo no cuadra con el que parece y sí con él, es él:
 // con una pista segura (un ataque que el otro no puede tener, un tipo que le afecta al revés, el disfraz roto) se le trata como quien es; con una dudosa, solo se avisa.
 // antes: cómo estaba cada rival al salir, para devolvérselo al de verdad. E.ilu: {z, i}, quién es y a quién se parece mientras sigue disfrazado
 const ILUSOS=D.mons.filter(m=>!m.of&&!m.bo&&m.a.includes('illusion')).map(m=>m.n),COPIA_R=['ps','vistos','i','a','st','obs','pp','ppD','gasta','campo','vel','sin','ko','salio','raros','luz'];
 const fotoR=r=>({...JSON.parse(JSON.stringify(Object.fromEntries(COPIA_R.map(k=>[k,r[k]])))),ev:E.reg?.ev.length||0,tu:E.reg?.tu.length||0,turno:E.turno||0});
 const iluso=()=>{const l=E.riv.map((r,i)=>i).filter(i=>ILUSOS.includes(E.riv[i]?.s));return l.length===1?l[0]:null};
 // Quién puede estar detrás de ese rival. Nadie, si ya se le ha visto en el campo, si ha caído, si han salido otros cuatro o si ha hecho algo que él no puede hacer
 function trasDe(i){
  const z=iluso(),r=E.riv[i],q=E.riv[z];if(z===null||z===i||!r?.s||r.s==='Ditto'||r.mega||q.ko||q.campo&&!(q.ps>0)||E.act[1].includes(z))return null;
  if(!q.campo&&E.riv.filter(x=>x?.s&&x.campo).length>3)return null;const ya=r.antes?.vistos||[];return r.vistos.every(k=>ya.includes(k)||sabe(q.s,k))?z:null
 }
 // Lo que dice el panel. seg: seguro. Si el motivo es el mismo, no se repite
 function sospecha1(i,por,id){
  const r=E.riv[i],z=trasDe(i);if(z===null)return false;const L=r.sos??=[];if(!L.some(x=>x.id===id))L.push({id,por});
  if(L.length>1){descubre(i,z,por);return true}avisa({k:'ilu',n:1,i,z,por,si:0});return false
 }
 // Desde que salió, todo lo que ha hecho y recibido es de Zoroark. Se le pasa a él, el otro vuelve a como estaba y el registro de la partida queda bien
 function descubre(i,z,por){
  const R=E.riv,x=R[i],y=R[z],a=x.antes||fotoR(nuevo(x.s,{campo:false})),k=E.act[1].indexOf(i),W=WQ(1,i),V=WQ(1,z),cam=w=>w===W?V:w,mas=(l,p)=>(l||[]).filter(o=>!(p||[]).some(q=>JSON.stringify(q)===JSON.stringify(o)));
  const pp={...y.pp};for(const m in x.pp||{}){const v=x.pp[m]-(a.pp?.[m]||0);if(v>0)pp[m]=(pp[m]||0)+v}
  const Z={...x,s:y.s,mote:undefined,votos:9,fijo:y.fijo,vistos:[...new Set([...y.vistos,...x.vistos.filter(m=>!a.vistos.includes(m))])].slice(0,4),a:'illusion',i:x.i!==a.i?x.i:y.i,gasta:x.gasta&&!a.gasta||y.gasta,obs:[...(y.obs||[]),...mas(x.obs,a.obs)].slice(-8),vel:[...(y.vel||[]),...mas(x.vel,a.vel)].slice(-8),
   sin:y.sin,pp,mega:false,campo:true,ajk:undefined,aj:undefined,sos:null,antes:{...fotoR(y),ev:a.ev,tu:a.tu}};
  const {ev,tu,turno,...antes}=a;R[z]=Z;R[i]={s:x.s,mote:x.mote,votos:x.votos,fijo:x.fijo,traido:1,...antes,vistos:[...a.vistos],bo:null,fx:null,en:0,base:null,tras:[],cand:null,ajk:undefined};
  for(const l of [E.act[1],E.alto?.[1],E.prev?.act[1]])if(l)l.forEach((v,q)=>{if(v===i)l[q]=z});
  if(E.hizo)E.hizo=E.hizo.map(cam);if(E.prev?.hizo)E.prev.hizo=E.prev.hizo.map(cam);if(E.llama)E.llama.w=cam(E.llama.w);if(E.ord)E.ord.no=1;
  if(ultimo?.n===1&&ultimo.i===i)ultimo.i=z;else if(ultimo?.n===0)ultimo.js=ultimo.js.map(j=>j===i?z:j);
  if(espera?.n===1&&espera.i===i){espera.i=z;espera.s=y.s}else if(espera?.n===0)espera.js?.forEach(j=>{if(j[0]===i)j[0]=z});
  for(const r of E.yo)for(const t of [...(r?.tras||[]),...(r?.cand?.tras||[])])if(t.n===1&&t.i===i)t.i=z;for(const r of E.resp||[])if(r.n===1&&r.i===i)r.i=z;
  for(const q of [...(E.pan||[]).flatMap(p=>Object.values(p)),...Object.values(E.campo)])if(q?.n===1&&q.i===i&&q.t>=turno){q.i=z;q.s=y.s}
  for(const [c,v] of [...aplicado])if(c.startsWith('1,'+i+','))aplicado.set(c.replace('1,'+i+',','1,'+z+','),v);
  for(const e of E.reg?.ev.slice(ev)||[]){if(e.w!=null)e.w=cam(e.w);if(e.p!=null)e.p=cam(e.p);for(const l of [e.d,e.x])if(Array.isArray(l))l.forEach(d=>{d[0]=cam(d[0])});if(Array.isArray(e.c))e.c=e.c.map(cam)}
  for(const t of E.reg?.tu.slice(tu)||[]){t.a[1]=t.a[1].map(v=>v===i?z:v);t.ps[1][z]=t.ps[1][i];t.ps[1][i]=Math.round(a.ps);for(const o of [t.bo,t.st])if(o&&W in o){o[V]=o[W];delete o[W]}}
  if(k>=0)E.ilu={z,i};log('a',{w:V,a:'illusion'});E.avis=(E.avis||[]).filter(v=>v.k!=='ilu');avisa({k:'ilu',n:1,i,z,por,si:1});memo={};ultJ=ultR=null
 }
 // Un ataque que ese Pokémon no puede aprender. Si en su equipo no hay ninguno con Ilusión, o es una mala lectura o falta por ver a alguien del equipo
 function pistaAtaque(i,k){
  const r=E.riv[i],z=trasDe(i);if(r.s==='Ditto'||habilidad(1,i)[0]==='dancer')return null;if(z!==null&&sabe(E.riv[z].s,k)){descubre(i,z,{q:'mov',m:k});return z}
  if(z===null&&iluso()===null&&E.riv.filter(x=>x?.s).length<6&&ILUSOS.some(s=>sabe(s,k)))avisa({k:'ilu',n:1,i,z:null,por:{q:'mov',m:k},si:0});return null
 }
 // Lo que dice el juego del golpe: «supereficaz», «no es muy eficaz» o «no le afecta». Se compara con los tipos del que parece y con los de Zoroark
 const efi=(t,s)=>{const f=smogon.gen.types.get(t.toLowerCase())?.effectiveness;return P[s].t.reduce((a,q)=>a*(f?.[q]??1),1)};
 function pistaTipo(i,k,dice){
  const r=E.riv[i],z=trasDe(i),m=D.moves[k],u=ultEv&&ultEv.w<10?ultEv.w:null;if(z===null||!m||r.fx?.tipo||u===null||E.grav!=null||/^(freezedry|flyingpress|thousandarrows|struggle|terablast)$/.test(k))return;
  const q=E.riv[z],[ha]=habilidad(0,u),por={q:'tipo',m:k,dice};
  // Si se escapó lo que hizo mi otro Pokémon, el mensaje puede ser de ese ataque y no de este: es posible si aún no consta que se moviera y lleva uno que lo explica
  const seria=e=>dice==='nada'?e===0:dice==='super'?e>1:e<1&&e>0,dudoso=E.ciego||cuadro-cuUso>1&&vivos(0).some(o=>o!==u&&!E.hizo?.includes(o)&&suSet(0,o).m.some(x=>x&&D.moves[x]?.c!=='-'&&seria(efi(tipoMov(x),r.s)))),di=()=>dudoso?sospecha1(i,por,'t'+k):descubre(i,z,por);
  if(m.c==='-'){
   // Bromista no afecta a los Siniestros. Pero puede que a ese tampoco le entrara por su tipo o por su habilidad
   if(dice!=='nada'||ha!=='prankster'||P[r.s].t.includes('Dark')||!P[q.s].t.includes('Dark'))return;const T=P[r.s].t,no=k==='willowisp'?['Fire']:k==='thunderwave'?['Ground','Electric']:/^(stunspore|glare|nuzzle)$/.test(k)?['Electric']:/^(toxic|poisonpowder|poisongas|toxicthread)$/.test(k)?['Steel','Poison']:[];
   if(/^(spore|sleeppowder|stunspore|poisonpowder|cottonspore|leechseed|ragepowder)$/.test(k))no.push('Grass');if(T.some(t=>no.includes(t)))return;
   if(P[r.s].a.some(h=>/^(goodasgold|purifyingsalt|limber|immunity|insomnia|vitalspirit|sweetveil|waterveil|waterbubble|thermalexchange|comatose|oblivious|owntempo|overcoat|magicbounce|aromaveil|soundproof|leafguard|flowerveil)$/.test(h)))sospecha1(i,por,'t'+k);else di();return}
  if(/^(scrappy|mindseye|pixilate|aerilate|refrigerate|galvanize|dragonize|normalize|liquidvoice|protean|libero)$/.test(ha))return;
  const t=tipoMov(k),a=efi(t,r.s),b=efi(t,q.s),va=e=>dice==='nada'?e===0:dice==='super'?e>1:e<1&&e>0;
  // Que no le afecte también puede ser por una habilidad suya (Levitación, Absorbe Agua…) o por el Globo Helio
  const PARA={levitate:'Ground',eartheater:'Ground',flashfire:'Fire',stormdrain:'Water',waterabsorb:'Water',dryskin:'Water',voltabsorb:'Electric',lightningrod:'Electric',motordrive:'Electric',sapsipper:'Grass'};
  if(va(a)||!va(b))return;if(dice==='nada'&&(P[r.s].a.some(h=>PARA[h]===t||h==='soundproof'&&SONIDO.has(k)||h==='bulletproof')||t==='Ground'&&suSet(1,i).i==='airballoon'))return void sospecha1(i,por,'t'+k);
  di()
 }
 // El daño: entre qué dos cifras puede quedar ese golpe con cualquier reparto de puntos, naturaleza, habilidad y objeto. Si se sale y a Zoroark le cuadra, es una pista; con dos golpes distintos, es seguro
 function margen(s,o,y){
  const q=o.q,e=q?contra(o.k):ataca(o.k),alta={1:'Adamant',2:'Bold',3:'Modest',4:'Calm'}[e],baja={1:'Modest',2:'Lonely',3:'Adamant',4:'Naive'}[e],f={w:o.w,t:o.t,gr:o.gr,fa:o.fa,sg:o.sg,A:o.A,B:o.B};let lo=1e9,hi=0;
  for(const a of P[s].a)for(const [n,v,is] of [[alta,32,q?['assaultvest','']:['choiceband','choicespecs','lifeorb']],[baja,0,['']]])for(const i of is){const p=[q?v:0,0,0,0,0,0];p[e]=v;const x=limpio({s,i,a,n,m:[],p}),g=q?golpe(y,x,o.k,f):golpe(x,y,o.k,f);if(!g||g.na)return null;lo=Math.min(lo,g.lo);hi=Math.max(hi,g.hi)}
  if(q&&(efi(tipoMov(o.k),s)>1||tipoMov(o.k)==='Normal'))lo/=2;return [lo*.88-1.5,hi*1.12+1.5]   // una baya puede partirlo por la mitad
 }
 // Si no se sabe qué lleva el mío, la cuenta no prueba nada. queda: con 1 PS (Banda Aguante) el golpe quitaba más de lo que se ve
 function pistaDano(nd,j,a,d,queda){
  const i=nd?j:a.i,z=trasDe(i);if(z===null||a.no||d<4)return;const y=suSet(0,nd?a.i:j),o={...a,q:nd};if(/[anpi]/.test(y.du||''))return;let A,B;try{A=margen(E.riv[i].s,o,y);B=margen(E.riv[z].s,o,y)}catch(e){console.error(e);return}
  if(!A||!B||d>=A[0]&&d<=A[1]||d<B[0]&&queda>1.5||d>B[1]||d<A[0]&&queda<=1.5)return;const por={q:'dano',m:a.k,d:Math.round(d)};if(nd&&A[1]<=2)return void descubre(i,z,por);sospecha1(i,por,'d'+a.id)
 }
 // Cae uno disfrazado y después vuelve a salir el de verdad: el que cayó era Zoroark
 function resucita(i,ps){
  const r=E.riv[i],z=iluso(),q=E.riv[z];if(E.riv.some(x=>x?.vistos?.includes('revivalblessing')))return;   // Plegaria Vital: ha vuelto de verdad
  if(!r.ko||!(ps>0)||z===null||z===i||q.ko||q.campo&&!(q.ps>0)||!r.previo||E.act[1].includes(z))return;
  r.antes=r.previo;descubre(i,z,{q:'cae'});Object.assign(E.riv[z],{ps:0,ko:true,en:0});E.ilu=null
 }
 function sube(n,i,q,x,por){
  const r=de(n)[i],v=Math.sign(x),c=[n,i,q,v].join(),a=aplicado.get(c),igual=!por&&a&&a.evento===evento&&cuadro-a.cuadro<4,ya=igual?a.x:0,d=Math.max(0,Math.abs(x)-ya);
  if(v>0&&r.cmd===1){const t=tatsu(n);if(t)t.a='commander';return}   // son los mensajes de Comandar, que ya está sumado: queda confirmado
  if(v>0&&r.fx?.hb===1&&(q===3||q===1))r.fx.hb=2;
  if(v>0)(r.pre??={})[q]=1;aplicado.set(c,{evento,cuadro,x:ya+d,por});if(!d)return;   // «ha aumentado» y, en la foto siguiente, «ha aumentado mucho»: solo se suma lo que falta
  r.bo??=[0,0,0,0,0,0];r.bo[q]=Math.max(-6,Math.min(6,r.bo[q]+v*d));log('b',{w:WQ(n,i),s:q,x:v*d});
  if(!por){
   const y=E.resp?.find(y=>y.n===n&&y.i===i&&y.l.some(([z,w])=>z===q&&Math.sign(w)===v)&&(ALZA[y.h]||!y.leidos.includes(q*v)));if(y){if(ALZA[y.h]&&n)r.a??=y.h;tacha(y,q,v,d)}
   // «Ha aumentado mucho» justo después de bajarle algo: aunque no se viera el cartel, eso es Competitivo o Tenacidad
   else if(v>0&&Math.abs(x)===2&&r.baj===evento){const h=P[r.s].a.find(h=>ALZA[h]===q);if(h){if(n)r.a??=h;avisa({k:'alza',n,i,h,q,si:1})}}
  }
  if(v<0&&(por==='r'||!por&&!propia(n,i,q))){r.baj=evento;const [h,si]=habilidad(n,i);if(ALZA[h])responde(n,i,h,[[ALZA[h],2]],si,q)}
 }
 // Comandar: Tatsugiri se mete en la boca de Dondozo y le sube 2 niveles todo, una vez por salida. No hace falta leer los cinco mensajes: basta con verlos juntos.
 // cmd: 1 mientras pueden llegar sus mensajes, 2 después. pre: lo que ya se había leído antes de verlos juntos
 const tatsu=n=>de(n)[vivos(n).find(i=>de(n)[i].s.startsWith('Tatsugiri'))];
 // Dentro de la boca no puede atacar, cambiarse ni hacer la Mega. Si hace algo de eso con Dondozo en pie, no se lo ha tragado: lleva Colector y se quita el +2
 function noComanda(n,i){
  const t=de(n)[i],k=vivos(n).find(k=>de(n)[k].s==='Dondozo'),r=de(n)[k];if(!t?.s.startsWith('Tatsugiri')||!r?.cmd||!r.cq)return;
  t.a='stormdrain';const ev=E.reg?.ev||[];
  for(const q of r.cq){if(r.bo)r.bo[q]-=2;const e=ev.findLastIndex(e=>e.q==='b'&&e.w===WQ(n,k)&&e.s===q&&e.x===2);if(e>=0)ev.splice(e,1)}
  if(r.obs)r.obs=r.obs.slice(0,r.co);r.cmd=0;r.cq=null   // los golpes medidos con el +2 tampoco valen
 }
 function comanda(menu){
  for(const n of [0,1]){
   const l=vivos(n),i=l.find(i=>de(n)[i].s==='Dondozo'),j=l.find(i=>de(n)[i].s.startsWith('Tatsugiri'));if(i==null||j==null)continue;
   const r=de(n)[i],t=de(n)[j];if(!r.cmd&&!t.mega&&Object.keys(r.pre||{}).length>1)t.a='commander';if(r.cmd||t.mega||!menu&&!(r.en>1&&t.en>1)||suSet(n,j).a!=='commander')continue;
   r.co=r.obs?.length||0;r.cq=[1,2,3,4,5].filter(q=>!r.pre?.[q]);for(const q of r.cq)sube(n,i,q,2);r.cmd=1
  }
 }
 // Intimidación: si al llegar el siguiente movimiento o el menú no se ha leído a quién le bajó el Ataque, se aplica a los que no pueden evitarlo
 const VALIENTES=['innerfocus','owntempo','oblivious','scrappy','guarddog','hypercutter'];
 function intimida(n,sep){
  // Lo leído en esta misma foto es de esta. Se mira antes de cerrar la anterior, que apunta las suyas ahora
  const bl=vivos(1-n).filter(j=>aplicado.get([1-n,j,1,-1].join())?.cuadro===cuadro);cierraInti();cierraResp();if(sep)evento++;   // lo deducido de la anterior se apunta antes de separar

  E.inti={n,bl,js:E.turno?vivos(1-n):null}
 }
 function cierraInti(){
  const e=E.inti;E.inti=null;if(!e)return;const m=1-e.n;
  for(const j of vivos(m)){const r=de(m)[j];if(e.js&&!e.js.includes(j)||e.bl.includes(j))continue;
   const x=suSet(m,j),as=r.mega?D.mons.filter(g=>g.of===r.s&&g.st&&g.st===(r.i||x.i)).flatMap(g=>g.a):r.a||!m&&!x.du.includes('a')?[r.a||x.a]:P[r.s].a;
   const h=casiSegura(m,j),y=vivos(e.n).find(k=>habilidad(e.n,k)[0]==='intimidate');
   if(h==='contrary'||h==='mirrorarmor'){bajale(m,j,1,1,y!=null?[e.n,y]:null);continue}if(h==='guarddog'){responde(m,j,h,SALTA[h],0);continue}if(h==='rattled')responde(m,j,h,SALTA[h],0);
   if(as.some(a=>FIRMES.includes(a)||VALIENTES.includes(a))||x.i==='clearamulet'||r.s.startsWith('Tatsugiri')&&vivos(m).some(i=>de(m)[i].cmd))continue;
   sube(m,j,1,-1,'r')}
 }
 // Lo que cambia siempre quien usa el movimiento, por si el mensaje no se llega a leer.
 // SUYO: movimientos de estado. TRAS: solo si el golpe acierta
 const SUYO={swordsdance:[2],nastyplot:[0,0,2],calmmind:[0,0,1,1],bulkup:[1,1],dragondance:[1,0,0,0,1],quiverdance:[0,0,1,1,1],shellsmash:[2,-1,2,-1,2],shiftgear:[1,0,0,0,2],coil:[1,1],cosmicpower:[0,1,0,1],cottonguard:[0,3],irondefense:[0,2],acidarmor:[0,2],shelter:[0,2],amnesia:[0,0,0,2],agility:[0,0,0,0,2],rockpolish:[0,0,0,0,2],tidyup:[1,0,0,0,1],howl:[1],growth:[1,0,1],curse:[1,1,0,0,-1],charge:[0,0,0,1],electroshot:[0,0,1],meteorbeam:[0,0,1]},
  TRAS={closecombat:[0,-1,0,-1],headlongrush:[0,-1,0,-1],armorcannon:[0,-1,0,-1],superpower:[-1,-1],dracometeor:[0,0,-2],overheat:[0,0,-2],leafstorm:[0,0,-2],makeitrain:[0,0,-2],aurawheel:[0,0,0,0,1],hammerarm:[0,0,0,0,-1],icehammer:[0,0,0,0,-1],clangingscales:[0,-1],scaleshot:[0,-1,0,0,1],flamecharge:[0,0,0,0,1],trailblaze:[0,0,0,0,1],aquastep:[0,0,0,0,1],rapidspin:[0,0,0,0,1],torchsong:[0,0,1],psyshieldbash:[0,1],noretreat:[1,1,1,1,1],clangoroussoul:[1,1,1,1,1],stockpile:[0,1,0,1]};
 // Pantallas de cada lado: t es el turno en que se ponen; n, i y s, quién la puso. Duran 5 turnos, u 8 con Refleluz (d=8: se sabe que dura 8)
 // BAJA: lo que le baja siempre al que recibe el golpe, [característica, niveles]
 const BAJA=Object.fromEntries([[5,1,'icywind electroweb rocktomb bulldoze lowsweep mudshot glaciate drumbeating pounce'],[3,1,'snarl strugglebug spiritbreak mysticalfire skittersmack'],[1,1,'breakingswipe lunge tropkick chillingwater bittermalice'],[2,1,'firelash gravapple'],[4,1,'appleacid'],[4,2,'acidspray luminacrash']].flatMap(([q,x,l])=>l.split(' ').map(k=>[k,[q,x]]))),FIRMES=['clearbody','whitesmoke','mirrorarmor','contrary','shielddust'];
 const PANT={reflect:['r','Reflejo',/reflejo/i,'Reflejo',' tuyo'],lightscreen:['l','P. de Luz',/pantalla/i,'P. de Luz',' tuya'],auroraveil:['v','Velo Aurora',/aurora/i,'Velo Aurora',' tuyo']};
 const pone=(n,c,i,t=E.turno||0)=>{const p=(E.pan??=[{},{}])[n];if(!p[c]){p[c]={t,n,i:i??null,s:i!=null?de(n)[i].s:''};ultPone=[n,c]}};
 const claveP=c=>Object.keys(PANT).find(k=>PANT[k][0]===c);
 // Hay una pantalla puesta y no se leyó quién la puso: tiene que ser alguien que estaba en el campo, que pueda llevarla y, si se sabe, que no hizo otra cosa en ese turno
 function dondePan(c){
  const k=claveP(c),q=E.prev||{act:E.act,hizo:[]},l=[0,1].flatMap(n=>(q.act[n]||[]).filter(i=>i!=null&&de(n)[i]?.s&&(n?sabe(de(1)[i].s,k):setMio(de(0)[i]).m.includes(k))).map(i=>[n,i]));
  const libres=l.filter(([n,i])=>!q.hizo.includes(WQ(n,i))),a=libres.length?libres:l,b=a.filter(([n,i])=>suSet(n,i).m.includes(k)),z=b.length?b:a;
  return z.length===1?z[0]:z.length&&z.every(x=>x[0]===z[0][0])?[z[0][0],null]:null
 }
 function recupera(c,n,i,t){
  pone(n,c,i,t);ultPone=null;const q=E.pan[n][c],u=E.reg?.tu.at(-1);q.tarde=1;if(u?.t===E.turno&&!u.p[n].includes(c))u.p[n]+=c;
  if(i!=null&&E.reg&&!E.reg.ev.some(e=>e.q==='m'&&e.w===WQ(n,i)&&e.k===claveP(c)&&e.t===t)){aprende(de(n)[i],claveP(c));E.reg.ev.push({t,q:'m',w:WQ(n,i),k:claveP(c)})}
 }
 // El rótulo de arriba a la izquierda también enseña las pantallas. Si el mensaje de «ha usado Reflejo» se escapó, aquí se recupera antes de elegir ataque
 function vePantallas(L){
  const t=L.filter(l=>vale(l,290,900,45,95)).map(l=>l.t).join(' '),c=cualPantalla(t);if(!c||E.movido||!E.turno)return;
  const p=E.pan??=[{},{}];if(p.some(x=>x[c]))return;
  const f=E.fueP?.[c];if(f){p[f.n][c]=f;delete E.fueP[c];if(luz(f)!==1){if(luz(f)===0)f.t=E.turno-4;delete f.d;tieneLuz(f)}return}
  const v=(E.veP??={})[c]=(E.veP[c]||0)+1;if(v<2&&!PANT[claveP(c)][2].test(t))return;
  const q=dondePan(c);if(q)recupera(c,q[0],q[1],Math.max(1,E.turno-1))
 }
 // Sin mensaje y sin rótulo queda el daño: si alguien que suele llevar Reflejo no hizo nada visible y el golpe siguiente quita un tercio menos, es que está puesto
 function sospecha(){
  const q=E.prev;E.sosp??=[{},{}];if(!q)return;
  for(const n of [0,1])for(const i of q.act[n]||[]){if(i==null||!de(n)[i]?.s||q.hizo.includes(WQ(n,i)))continue;for(const k in PANT){const c=PANT[k][0];if(!E.pan[n][c]&&suSet(n,i).m.includes(k))E.sosp[n][c]={t:E.turno-1,i}}}
  for(const n of [0,1])for(const c in E.sosp[n])if(E.turno-E.sosp[n][c].t>=5)delete E.sosp[n][c]
 }
 function delata(nd,j,a,d){
  const m=D.moves[a.k],c=m.c==='P'?'r':'l',P8=E.pan?.[nd]||{},z=E.sosp?.[nd]?.[c];if(!z||P8[c]||P8.v||a.no||!(de(nd)[j].ps>0))return false;
  const x=suSet(a.n,a.i),y=suSet(nd,j),f=q=>golpe(x,y,a.k,{w:a.w,t:a.t,gr:a.gr,fa:a.fa,uno:a.sg,A:a.A,B:{...a.B,...q}}),s=f({}),k=f(c==='r'?{rf:1}:{lz:1});
  if(!s?.hi||!k?.hi||!(d<s.lo*.88&&d>=k.lo*.85&&d<=k.hi*1.15))return false;delete E.sosp[nd][c];recupera(c,nd,z.i,z.t);return true
 }
 const pasados=q=>(E.turno||0)-q.t,quienPuso=q=>{const r=q.i!=null?de(q.n)[q.i]:null;return r?.s&&r.s===q.s?r:null};
 // ¿Lleva Refleluz quien la puso? 1 sí, 0 no, null todavía no se sabe. Solo puede llevarla uno por equipo
 function luz(q){
  const r=quienPuso(q),o=q.o||'lightclay';if(q.d===5)return 0;if(q.d===8||r?.i===o)return 1;if(!r)return null;
  if(r.i!==undefined||r.gasta||r.mega||r.sin?.includes(o))return 0;
  const g=!q.n&&miEquipo()?.mons.find(x=>x.s===r.s);if(g&&!g.sc?.includes('i')&&!miEquipo().otro)return g.i===o?1:0;
  return de(q.n).some(z=>z&&z!==r&&z.i===o)?0:null
 }
 function tieneLuz(q){q.d=8;const r=quienPuso(q);if(r&&r.i===undefined){q.ded=1;r.i=r.luz=q.o||'lightclay'}}
 // El juego dice que se ha acabado. A los 5 turnos, quien la puso no lleva Refleluz
 function acaba(n,c){
  const q=E.pan[n][c];delete E.pan[n][c];if(!q||espera?.rompe||pasados(q)<4||pasados(q)>5)return;
  sinObjeto(q)
 }
 function sinObjeto(q){const r=quienPuso(q);if(r&&q.ded){delete r.i;r.luz=''}if(r&&r.i===undefined)(r.sin??=[]).push(q.o||'lightclay')}
 // ---------- Clima (w) y campo (t). Como las pantallas: t es el turno en que empiezan; n, i y s, quién los pone; o, el objeto que los alarga de 5 a 8 turnos.
 // x=1: el turno es aproximado. x=2: no se sabe, porque el panel se abrió a mitad del combate. El rótulo del juego lo corrige
 const PONE={Sun:['w','heatrock','drought sunnyday'],Rain:['w','damprock','drizzle raindance'],Sand:['w','smoothrock','sandstream sandspit sandstorm'],Snow:['w','icyrock','snowwarning snowscape chillyreception'],
  Grassy:['t','terrainextender','grassysurge seedsower grassyterrain'],Electric:['t','terrainextender','electricsurge electricterrain'],Psychic:['t','terrainextender','psychicsurge psychicterrain'],Misty:['t','terrainextender','mistysurge mistyterrain']};
 const quePone=k=>Object.keys(PONE).find(v=>PONE[v][2].split(' ').includes(k));
 const puede=(r,v)=>[P[r.s],...D.mons.filter(m=>m.of===r.s&&m.st)].some(m=>m.a.some(a=>quePone(a)===v));
 // Con Aclimatación delante, el clima sigue ahí pero no hace nada
 const nublado=()=>[0,1].some(n=>vivos(n).some(i=>{const r=de(n)[i];return !r.mega&&P[r.s].a.includes('cloudnine')&&(r.a||(n?setRival(r):setMio(r)).a)==='cloudnine'}));
 const clima=()=>E.campo.w&&!nublado()?E.campo.w.v:undefined;
 function ponCampo(v,n,i){
  const [c,o]=PONE[v],q=E.campo[c];
  if(i==null){const l=[0,1].flatMap(n=>de(n).flatMap((r,i)=>r?.s&&r.ps>0&&puede(r,v)?[[n,i]]:[]));if(l.length===1)[n,i]=l[0]}
  const r=i!=null?de(n)[i]:null;
  // Quien sale al empezar, o en el hueco de uno debilitado, lo pone con el turno ya contado: le quedan los 5 enteros
  const entra=!E.turno||!!r&&(r.nuevo===evento+'.'+E.turno||!E.act[n].includes(i)&&E.act[n].some(j=>j==null||!(de(n)[j]?.ps>0)));
  if(q?.v===v&&!(entra&&E.turno&&!q.x&&pasados(q)===4&&luz(q)!==1)){
   if(q.i==null&&r){Object.assign(q,{n,i,s:r.s});if(q.x===1&&q.t===(E.turno||0)){q.t+=entra?1:0;q.x=0}}return}
  E.campo[c]={v,o,n:r?n:null,i:r?i:null,s:r?r.s:'',t:(E.turno||0)+(entra?1:0),x:r||entra?0:1};log('c',{v});if(E.fue)delete E.fue[c]
 }
 function quitaCampo(v){const c=PONE[v][0],q=E.campo[c];if(q?.v!==v)return;delete E.campo[c];log('c',{v,f:1});if(!q.x&&!espera?.quita&&(pasados(q)===4||pasados(q)===5))sinObjeto(q)}
 // Cada turno: al llegar a 5 (u 8) se quita. Si el rótulo del juego lo sigue enseñando, veCampo lo devuelve
 function gastaCampo(){
  E.fue={};
  for(const c of ['w','t']){const q=E.campo[c];if(!q||q.x===2)continue;const v=pasados(q),l=luz(q);if(v<5||v<8&&l===1)continue;
   if(v<8&&l===null&&!q.x&&!E.rot){const r=quienPuso(q);if(r&&(q.n?setRival(r):setMio(r)).i===q.o){q.d=8;continue}}
   delete E.campo[c];E.fue[c]=q}
 }
 // El rótulo de arriba a la izquierda: lo que enseña está activo seguro
 const ROT=[[/ps[ií]q/i,'Psychic'],[/hierba/i,'Grassy'],[/el[eé]ctr/i,'Electric'],[/niebla/i,'Misty'],[/^\W*(?:sol|so|ol|s0l)\b/i,'Sun'],[/lluvia/i,'Rain'],[/arena/i,'Sand'],[/niev|nevad/i,'Snow']];
 const deRotulo=t=>ROT.filter(([r])=>r.test(t)).map(([,v])=>v);
 function veCampo(L){
  const t=L.filter(l=>vale(l,290,700,45,95)).map(l=>l.t).join(' '),vs=deRotulo(t);if(vs.length||/viento|raro/i.test(t))E.rot=true;
  for(const v of vs){
   const [c,o]=PONE[v],q=E.campo[c],f=E.fue?.[c];if(q?.v===v){q.no=0;continue}
   if(f?.v===v){E.campo[c]=f;f.no=0;delete E.fue[c];if(!f.x&&luz(f)===null)tieneLuz(f);else{f.x=1;f.t=E.turno-(luz(f)===1?7:4)}continue}
   const a=[0,1].flatMap(n=>vivos(n).filter(i=>puede(de(n)[i],v)).map(i=>[n,i])),[n,i]=a.length===1?a[0]:[null,null];   // no se leyó quién: vale si solo uno de los que están puede
   E.campo[c]={v,o,n,i,s:i!=null?de(n)[i].s:'',t:E.turno-(E.turno>1&&!E.movido?1:0),x:E.ini||E.turno>1?1:2}
  }
  // Los rótulos se van turnando: si lleva muchas fotos del menú sin salir, ya no está
  for(const c of ['w','t']){const q=E.campo[c];if(q&&!vs.includes(q.v)&&(q.no=(q.no||0)+1)>=20&&E.rot)delete E.campo[c]}
 }
 const FIN=[[/\bsol\b.*(?:brillar|siempre|normal|desapar|dejado)/i,'Sun'],[/dejado\s+de\s+llover|lluvia.*(?:cesado|amain|termin)/i,'Rain'],[/arena.*(?:amain|cesado|termin|desapar)/i,'Sand'],[/dejado\s+de\s+nevar|niev\S*.*(?:cesado|amain|desapar)/i,'Snow'],[/hierba.*desapar/i,'Grassy'],[/el[eé]ctric.*desapar/i,'Electric'],[/niebla.*(?:disip|desapar)/i,'Misty'],[/desapar.*extra|extra.*desapar|terreno.*normalidad/i,'Psychic']];
 const DICE=[[/cubierto\s+de\s+hierba/i,'Grassy'],[/vuelto\s+muy\s+extra/i,'Psychic'],[/formado\s.*el[eé]ctric/i,'Electric'],[/niebla\s.*(?:envuelto|cubierto|cubre)|(?:envuelto|cubierto)\s.*niebla/i,'Misty'],[/sol\s+pega/i,'Sun'],[/empezado\s+a\s+llover/i,'Rain'],[/desatado\s+una\s+tormenta/i,'Sand'],[/empezado\s+a\s+nevar/i,'Snow']];
 function tiempo(t){
  const f=FIN.find(([r])=>r.test(t));if(f){quitaCampo(f[1]);return true}
  const d=DICE.find(([r])=>r.test(t));if(d)ponCampo(d[1]);return !!d
 }
 // Cada turno: si ha pasado de 5 sin que el juego diga que se acaba, quien la puso lleva Refleluz
 function gastaPantallas(){
  E.fueP={};E.veP={};
  for(const p of E.pan??=[{},{}])for(const c in p){const q=p[c],v=pasados(q);if(v<5)continue;if(v>=8){delete p[c];continue}
   const l=luz(q);if(l===1)continue;if(l===0||q.tarde){delete p[c];E.fueP[c]=q;continue}   // si el rótulo la sigue enseñando, vePantallas la devuelve
   // Si en ese turno se perdieron fotos, el aviso pudo pasar sin verse: solo sigue si es lo normal en ese Pokémon
   if(!E.ciego)tieneLuz(q);else{const r=quienPuso(q);if(r&&(q.n?setRival(r):setMio(r)).i==='lightclay')q.d=8;else delete p[c]}}
 }
 // Arriba a la izquierda el juego va diciendo los efectos del campo y, en «Info Pokémon», sus turnos: «Sol 4/5». Con «/8» lleva Refleluz seguro
 function rotulo(L){
  const z=L.filter(l=>vale(l,280,900,45,95)),m=/(?:^|\s)([1-8Il|])\s*[\/\\|Il1]\s*([458S])(?=[\s.,]|$)/.exec(z.map(l=>l.t).join(' '));if(!m||E.movido)return;   // el lector confunde «1/5» con «l/5» o «115»
  const t=z.map(l=>l.t).join(' '),[q,de8]=[+m[1]||1,+m[2]||5];if(q<1||q>de8)return;const ini=(E.turno||0)-(de8-q);
  const [cv]=deRotulo(t);
  if(cv){const p=E.campo[PONE[cv][0]];if(p?.v!==cv||de8===4)return;
   if(de8===5){p.t=ini;p.x=0;p.d=5}else if((p.ocho=(p.ocho||0)+1)>1){p.t=ini;p.x=0;if(luz(p)!==1){delete p.d;tieneLuz(p)}}return}   // el 5 y el 8 se confunden: el 8 se lee dos veces
  if(/viento/i.test(t)){const v=[0,1].filter(n=>E.viento?.[n]!=null);if(de8===4&&v.length===1)E.viento[v[0]]=ini;return}
  if(/espacio\s*raro/i.test(t)){if(de8===5)E.raro=ini;return}
  if(/gravedad/i.test(t)){if(de8===5)E.grav=ini;return}
  const c=cualPantalla(t),v=c?[0,1].filter(n=>E.pan?.[n]?.[c]):[];if(v.length!==1)return;const p=E.pan[v[0]][c];
  if(de8===8){p.t=ini;if(luz(p)!==1)tieneLuz(p)}else if(de8===5&&luz(p)!==1)p.t=ini
 }
 const TIPOS=Object.entries({Normal:'normal',Fire:'fuego',Water:'agua',Electric:'electrico',Grass:'planta',Ice:'hielo',Fighting:'lucha',Poison:'veneno',Ground:'tierra',Flying:'volador',Psychic:'psiquico',Bug:'bicho',Rock:'roca',Ghost:'fantasma',Dragon:'dragon',Dark:'siniestro',Steel:'acero',Fairy:'hada'});
 const cualPantalla=t=>Object.values(PANT).find(([,,re])=>re.test(t))?.[0]||(w=>w.some(p=>parecido(p,'reflejo')>=.7)?'r':w.some(p=>parecido(p,'pantalla')>=.75)?'l':w.some(p=>parecido(p,'aurora')>=.8)?'v':null)(t.split(/\s+/).map(norma));
 function pantallas(t,n){
  let fin=/\bdej|desapar|disip|desvan|termin|agota|acaba|\bya no\b/i.test(t);const sube=/aument|proteg|refuerz|refor|resist|reduc/i.test(t);
  const c=cualPantalla(t);if(!c)return false;const p=E.pan??=[{},{}];
  if(/\brot[oa]s?\b|destru|añicos/i.test(t)&&ultEv){p[ultEv.w>9?0:1]={};return true}   // una pantalla rota por un ataque
  const con=[0,1].filter(m=>p[m][c]).sort((a,b)=>pasados(p[b][c])-pasados(p[a][c]));
  if(!fin&&!sube){if(!con.length||pasados(p[con[0]][c])<4)return false;fin=true}   // otra frase que la nombra justo cuando toca acabarse
  const lado=n?1:/\btus?\b|\bnuestr/i.test(t)?0:fin?con.length===1||con.length&&pasados(p[con[0]][c])!==pasados(p[con[1]][c])?con[0]:null:ultEv?.k===claveP(c)?ultEv.w>9?1:0:null;if(lado===null)return true;
  if(fin)acaba(lado,c);else{const k=claveP(c);deduce(k,[lado]);const s=E.act[lado].filter(i=>i!=null&&de(lado)[i]?.s&&sabe(de(lado)[i].s,k));pone(lado,c,s.length===1?s[0]:null)}return true
 }
 function prepara(n,i,k,suelta){
  E.pan??=[{},{}];
  if(PANT[k]&&(k!=='auroraveil'||!E.campo.w||E.campo.w.v==='Snow'))pone(n,PANT[k][0],i);   // Velo Aurora falla con otro clima; si no se leyó la nieve, manda el mensaje del juego
  const cv=quePone(k);if(cv)ponCampo(cv,n,i);
  if(k==='defog'){E.pan[1-n]={};delete E.campo.t}
  if(k==='courtchange'){E.pan.reverse();E.viento?.reverse()}
  const r=de(n)[i],t=suelta?null:SUYO[k]||TRAS[k];r.relevo=k==='batonpass';
  if(k==='haze')[0,1].forEach(m=>de(m).forEach(q=>{if(q)q.bo=null}));
  if(k==='tailwind')(E.viento??=[null,null])[n]??=E.turno||0;
  if(k==='gravity')E.grav??=E.turno||0;
  if(k==='trickroom')E.raro=E.raro==null?E.turno||0:null;
  // Demolición y parecidos rompen las pantallas solo si llegan a dar
  if(ROMPE.test(k)){espera={n,i,s:r.s,v:[],leidos:[],rompe:true,js:vivos(1-n).map(j=>[j,de(1-n)[j].ps])};return}
  // Pirueta Helada y Allanador Férreo quitan el campo si llegan a dar
  if(/^(icespinner|steelroller)$/.test(k)&&E.campo.t){espera={n,i,s:r.s,v:[],leidos:[],quita:E.campo.t,js:vivos(1-n).map(j=>[j,de(1-n)[j].ps])};return}
  if(BAJA[k]){espera={n,i,s:r.s,v:[],leidos:[],baja:BAJA[k],bl:[],js:vivos(1-n).map(j=>[j,de(1-n)[j].ps])};return}
  if(!t||k==='curse'&&P[r.s].t.includes('Ghost'))return;
  const x=k==='growth'&&clima()==='Sun'?2:1;
  espera={n,i,s:r.s,v:[0,...t.map(v=>v*x)],leidos:[],signo:0,seguro:!!SUYO[k],js:vivos(1-n).map(j=>[j,de(1-n)[j].ps])}
 }
 // Al llegar el siguiente movimiento o el menú: lo que no se ha leído y ha tenido que pasar, se aplica
 function cierra(){cierra1();cierraResp()}
 function cierra1(){
  cierraInti();subeAlEntrar();for(const r of [...E.yo,...E.riv])if(r){delete r.pre;if(r.cmd)r.cmd=2}
  const e=espera;espera=null;if(!e)return;if(e.rompe){if(e.js.some(([j,ps])=>de(1-e.n)[j]?.ps<ps-1))E.pan[1-e.n]={};return}
  if(e.baja){for(const [j,ps] of e.js){const d=de(1-e.n)[j];if(d?.ps>0&&d.ps<ps-1&&!e.bl.includes(j)&&E.act[1-e.n].includes(j)&&/^(contrary|mirrorarmor)$/.test(casiSegura(1-e.n,j))){bajale(1-e.n,j,...e.baja,[e.n,e.i]);continue}if(d?.ps>0&&d.ps<ps-1&&!e.bl.includes(j)&&E.act[1-e.n].includes(j)&&!(d.a?[d.a]:P[d.s].a).some(a=>FIRMES.includes(a)||e.baja[0]===1&&a==='hypercutter'||e.baja[0]===2&&a==='bigpecks')&&!(suSet(1-e.n,j).i==='clearamulet'))sube(1-e.n,j,e.baja[0],-e.baja[1],'r')}return}
  if(e.quita){if(E.campo.t===e.quita&&e.js.some(([j,ps])=>de(1-e.n)[j]?.ps<ps-1))delete E.campo.t;return}
  const r=de(e.n)[e.i];if(r?.s!==e.s||!(r.ps>0)||!E.act[e.n].includes(e.i))return;
  if(!e.leidos.length&&!e.seguro&&!e.js.some(([j,ps])=>de(1-e.n)[j]?.ps<ps-1))return;
  const g=e.signo||((e.n?setRival(r):setMio(r)).a==='contrary'?-1:1);e.v.forEach((x,q)=>{if(x&&!e.leidos.includes(q))sube(e.n,e.i,q,x*g,'p')})
 }
 // «El Ataque del Garchomp y el Sylveon rivales ha disminuido». Se compara con las frases posibles, porque el lector se come letras
 const VERBOS=[['disminuido',-1],['bajado',-1],['aumentado',1],['subido',1]].flatMap(([t,v])=>[[t,v],[t+'mucho',v*2],[t+'muchisimo',v*3]]);
 const NOMBRES=[['ataque',1],['defensa',2],['velocidad',5]];
 function cuales(txt){
  const o=[];for(const p of txt.split(/\s+/).map(norma)){if(!p)continue;if(parecido(p,'especial')>=.6&&o.length){const u=o.length-1;if(o[u]===1||o[u]===2)o[u]+=2;continue}
   const e=NOMBRES.find(([w])=>Math.max(parecido(p,w),parecido(p.slice(-w.length),w))>=.7);if(e)o.push(e[1])}
  return o
 }
 function cambio(t,n){
  const m=/^(.{4,80}?)\s+de([l1i]?)\s+(.+)$/i.exec(t),qs=m?cuales(m[1]):[];if(!qs.length)return false;
  if(m[2])n=1;   // el juego escribe «del Charizard» para el rival y «de Scrafty» para los míos: vale aunque «rival» salga torcido
  const w=m[3].split(/\s+/);let top=null,sim=.6,tope=/\bpuede\b/i.test(m[3]);
  for(let j=1;j<w.length;j++){const c=norma(w.slice(j).join(''));for(const [re,no] of [[/^/,0],[/^ha/,0],[/^han/,0],[/^h/,0],[/^noh?a?n?/,1]])if(re.test(c)){const z=c.replace(re,'');for(const [f,x] of VERBOS){const p=parecido(z,f);if(p>sim){sim=p;top={j,x,no}}}}}
  if(tope)top={j:Math.max(1,w.findIndex(p=>/^(ya|no)$/i.test(p))),x:0,no:1};
  if(!top)return true;cuadroBo=cuadro;
  for(const z of w.slice(0,top.j).join(' ').replace(/\briv\S*/ig,'').split(/\s*\by\s+(?:[ei][l1i]\s+|la\s+)?/i)){
   if(!z.trim())continue;let l=n,i=buscaEn(n,z);if(i===null&&!n&&(i=buscaEn(1,z))!==null)l=1;if(i===null)continue;
   for(const q of qs){let x=top.no?0:top.x;const e=espera?.n===l&&espera.i===i&&espera.v[q]?espera:null;
    if(e){if(!e.leidos.includes(q))e.leidos.push(q);if(x){e.signo=Math.sign(x*e.v[q]);x=e.v[q]*e.signo}}
    if(q===espera?.baja?.[0]&&l===1-espera.n)espera.bl.push(i);
    if(q===1&&E.inti&&l===1-E.inti.n&&x<=0)E.inti.bl.push(i);
    if(x)sube(l,i,q,x)}
  }
  return true
 }
 // Cambios que se borran, se invierten o llegan al máximo
 function borrones(t,n){
  if(/maximi[sz]ad/i.test(t)){const i=buscaEn(n,t.replace(/\s+ha\s.*$/i,'').replace(/^\W*i?(?:El|La)\s+/,'').replace(/\briv\S*/ig,''));if(i!==null){sube(n,i,1,12);pierde(de(n)[i],n,i)}return true}
  if(!/caracter/i.test(t)||!/elimin|anula|normal|desapare|invert/i.test(t))return false;
  const q=/caracter\S*\s+del?\s+(.+)$/i.exec(t),i=q?buscaEn(n,q[1].replace(/\briv\S*/ig,'').replace(/\W+$/,'')):null,inv=/invert/i.test(t);
  if(inv&&repe('inv'+n+i))return true;
  for(const r of i!==null?[de(n)[i]]:q&&!/\btodos\b/i.test(t)?[]:[...E.yo,...E.riv])if(r?.bo)r.bo=inv?r.bo.map(v=>-v||0):null;
  return true
 }
 // Viento Afín dura 4 turnos y Espacio Raro 5, contando el turno en que se usan
 function entorno(t,n){
  E.viento??=[null,null];
  if(/viento/i.test(t)&&/sopla/i.test(t)){if(/dejado/i.test(t))E.viento[n]=null;else{deduce('tailwind',[n]);E.viento[n]??=E.turno||0}return true}
  if(/\bgravedad\b/i.test(t)){if(/normal|disip|desapar|termin/i.test(t))E.grav=null;else{if(E.grav==null)deduce('gravity',[0,1]);E.grav??=E.turno||0}return true}
  if(/dimensi/i.test(t)){if(/normal|restaur/i.test(t))E.raro=null;else{if(E.raro==null)deduce('trickroom',[0,1]);E.raro??=E.turno||0}return true}
  return false
 }
 // El menú del turno lleva «Historial» e «Info Pokémon» a media altura. Al elegir sustituto, «Info Pokémon» sale arriba o abajo del todo, y ese turno aún no ha acabado
 const menuDe=L=>L.some(l=>l.y>300&&l.y<600&&/historial|info pok/i.test(l.t));
 function nuevoTurno(L){
  let nuevoT=false;cierra();E.turno??=0;E.viento??=[null,null];if((E.movido||!E.turno)&&menuDe(L)){E.turno++;E.movido=false;nuevoT=true;dudaPP();E.prev=E.turno>1?{act:E.alto||E.act,hizo:E.hizo||[]}:null;E.hizo=[];gastaPantallas();sospecha();gastaCampo();E.ciego=false}
  if(!E.movido)E.alto=E.act.map(a=>[...a]);   // quién estaba al elegir: los únicos que pueden atacar en el turno
  for(const c in E.campo)E.campo[c].t=Math.min(E.campo[c].t,E.turno);
  E.viento=E.viento.map(v=>v!=null&&E.turno-v>=4?null:v);if(E.raro!=null&&E.turno-E.raro>=5){E.raro=null;E.fueRaro=E.turno}if(E.grav!=null&&E.turno-E.grav>=5)E.grav=null;
  if(E.raro==null&&L.some(l=>vale(l,290,700,45,95)&&/espacio\s*raro/i.test(l.t)))E.raro=E.fueRaro===E.turno?E.turno-4:E.turno-(E.turno>1&&!E.movido?1:0);   // si se acaba de dar por terminado, es el de antes en su último turno; si no, se puso en el turno anterior
  veCampo(L);if(nuevoT)fotoTurno();vePantallas(L);rotulo(L)
 }
 function sale(n,i,j){const r=de(n)[i];if(!r)return;if(n){if(E.ilu?.z===i)E.ilu=null;r.previo=r.antes;r.antes=null;r.sos=null}if(r.st&&r.ps>0&&habilidad(n,i)[0]==='naturalcure')ponSt(n,i,'');if(r.relevo&&j!=null&&de(n)[j])de(n)[j].bo=r.bo;r.relevo=false;r.bo=null;r.fx=null;r.salio=1;r.cmd=0;r.cq=null;delete r.pre;r.pro=null;olvida(r);r.base=r.ps;r.en=0}
 let deja=[null,null];
 function cambioDe(t){
  let m;const limpia=s=>s.replace(/\s+del\s+comb.*$/i,'').replace(/\W+$/,'').replace(/^\W+/,'');
  if((m=/\bretira\s+a\s+(.+)$/i.exec(t))){const i=buscaEn(1,limpia(m[1])),k=E.act[1].indexOf(i);if(i!==null&&k>=0){noComanda(1,i);deja[1]=k}return true}
  if((m=/^\W*(.+?)\W+ven\s+aqu/i.exec(t))){const i=buscaEn(0,limpia(m[1])),k=E.act[0].indexOf(i);if(i!==null&&k>=0){noComanda(0,i);deja[0]=k}return true}
  const riv=/\bsa[ck]?[aoàvc]+\W?\s*a\s+(.+)$/i.exec(t),mio=/ade[l1I]\S{2,4}t\S{0,2}\W+(.+)$/i.exec(t);m=riv||mio;if(!m)return false;const n=riv?1:0;
  for(const z of limpia(m[1]).split(/\s+y\s+/i)){
   const ops=de(n).flatMap((r,i)=>r?.s&&!E.act[n].includes(i)&&r.ps>0?[[i,...nombres(r.s),...(r.mote?[r.mote]:[])]]:[]),i=mejor(z,ops,.6);if(i===null)continue;
   let k=deja[n];const antes=k!=null?E.act[n][k]:null;if(k==null){k=[0,1].find(k=>E.act[n][k]==null||!(de(n)[E.act[n][k]]?.ps>0));if(k==null)continue}
   deja[n]=null;if(antes!=null)sale(n,antes,i);const r=de(n)[i];if(n&&!r.antes){r.antes=fotoR(r);r.porver=1}E.act[n][k]=i;r.campo=true;if(r.base==null&&E.ini)r.base=r.ps;
   if(antes==null)r.nuevo=evento+'.'+E.turno;if(!(r.en>1)){r.en=2;log('e',{w:WQ(n,i)})}
  }
  return true
 }
 // ---------- Problemas de estado. Cambian el daño (quemadura, Agallas, Ímpetu Tóxico, Fachada, Infortunio…) y la velocidad (parálisis, Pies Rápidos)
 const ST_TXT=[['tox',/grave\S*\s+envenen|envenen\S+\s+(?:de\s+)?grave|intoxicad/i],['psn',/envenenad/i],['brn',/quemad[oa]/i],['par',/par.li[sz]/i],['slp',/\bdormid[oa]|\bduerme/i],['frz',/congelad[oa]/i]];
 const NO_ST=/\b(?:par.lisis|quemaduras?|(?:grave\s+)?envenenamiento|veneno|sue.o|congelaci.n)\s+(?:del?|a|al)\s+/i;
 // «Está envenenado» no quita lo de «gravemente», que se dijo antes
 const ponSt=(n,i,s)=>{const r=de(n)[i];if(!r||s==='psn'&&r.st==='tox')return;if((r.st||'')!==s)log('s',{w:WQ(n,i),st:s});r.st=s};
 const CURA_BAYA={lumberry:/./,cheriberry:/par/,rawstberry:/brn/,pechaberry:/psn|tox/,chestoberry:/slp/,aspearberry:/frz/};
 function estado(t,n){
  if(/confus|enamora|atra[ií]d/i.test(t))return false;let m,i;
  // Lo que quita vida al acabar el turno: recuerda el estado si se escapó el primer mensaje
  if((m=/\b(quemadura|veneno|envenenamiento)\S*\s+(?:le\s+)?(?:ha\s+)?(?:rest|quit|hac|hech|da.|her)\S*\s+.*?\b(?:al?|de)\s+(.+?)\W*$/i.exec(t))||(m=/^(.*?)\s+(?:se\s+resiente|sufre|est.\s+sufriendo)\s.*?(quemadura|veneno|envenenamiento)/i.exec(t))&&(m=[,m[2],m[1]])){
   i=buscaEn(n,lim(m[2]));if(i!==null){ponSt(n,i,/quem/i.test(m[1])?'brn':'psn');pierde(de(n)[i],n,i)}return i!==null}
  if((m=/^(.*?)\s+(?:ya\s+no\s+(?:est|sufre)|(?:se\s+)?ha\s+(?:curad|recuperado\s+del?\s+(?:la\s+)?(?:par|quem|enven|sue|cong)|despertad|descongelad|dejado\s+de\s+estar)|se\s+(?:despiert|descongel))/i.exec(t))){
   const z=m[1].split(NO_ST);i=buscaEn(n,lim(z.at(-1)));if(i!==null)ponSt(n,i,'');return true}
  if((m=/^(.*?)\s+((?:se\s+ha|ha\s+(?:sido|quedado|ca.do)|queda|est.|sigue|sufre|se\s+duerme|cae)(?=\W).*)$/i.exec(t))&&!/\bno$/i.test(m[1])){
   const s=ST_TXT.find(([,q])=>q.test(m[2]))?.[0];if(!s)return false;i=buscaEn(n,lim(m[1]));if(i!==null)ponSt(n,i,s);return true}
  return false
 }
 const lim=s=>s.replace(/^\W*(?:[Ii¡l'"]*E[lI1]|[Ii¡]*La)\s+/,'').replace(/\W*\bri[vy]?\S*(\s+\S{1,2})?\s*$|\W*[rg]ival\S*\s*$/i,'');
 function mensaje(L){
  const t=frase(L);if(!t)return false;
  const entero=/[!.]\W*$/.test(t)||t===anterior;anterior=t;
  // Cómo ha acabado
  if(/finalizado\s+por\s+una\s+retirada/i.test(t)){if(E.reg)E.reg.ret=1;return true}
  if(/has\s+(?:derrotad|ganad|vencid)/i.test(t)){acabaReg('G');return true}
  if(/has\s+perdid/i.test(t)){acabaReg('P');return true}
  // El juego escribe «El Charizard rival» y, para los míos, solo «Scrafty»: el artículo delante del nombre también dice que es del rival, aunque «rival» salga torcido
  const art=/^\W{0,3}[iIl¡!'"]{0,2}E[lI1]\s+(?!(?:ataque|defensa|velocidad|viento|sol|terreno|lado|combate|entrenador|equipo|objeto|campo|efecto)\b)(.+?)\s*(?:\b[hn]a\s|\bse\s|\best.\s|\bus.d)/i.exec(t);
  let n=/\br[ií\\]+\S?[vy]?al\b|[rg]ival|\briv/i.test(t)||art&&!E.yo.some(r=>r?.mote&&r.mote.startsWith('el'+norma(art[1]).slice(0,4)))&&buscaEn(1,art[1])!==null?1:0;const rival=n===1;
  let m;
  if((m=/^(.*?)\s+(?:[hn]a\s+)?us.{1,2}d?o\s.*resistir/i.exec(t))){const i=buscaEn(n,lim(m[1]));if(i!==null)resiste(n,i);return true}
  if((m=/^(.*?)\s+(?:ha\s+)?us.{1,2}d?o\s*(\S.*?)\W*$/i.exec(t))){
   let i=buscaEn(n,lim(m[1])),s;
   // El mensaje dice el nombre: si en la selección se leyó mal el Pokémon, aquí se ve
   if(i===null&&!n&&(i=buscaEn(1,lim(m[1])))!==null)n=1;
   const ops=de(n),suyos=i!==null?movsDe(ops[i].s):TODOS;let k=mejor(m[2],suyos,i!==null?.72:.8);
   if(i!==null&&!k)k=mejor(m[2],TODOS,.88);
   // Con un Zoroark en su equipo, un ataque que se lee clavado manda sobre otro que solo se parece y que ese Pokémon sí tiene
   if(n&&i!==null&&k){const z=trasDe(i),q=z!==null&&mejor(m[2],TODOS,.94);if(q&&q!==k&&!sabe(ops[i].s,q)&&sabe(E.riv[z].s,q)&&parecido(norma(m[2]),norma(D.moves[k].e))<.94)k=q}
   if(i===null&&k){const c=E.act[n].filter(j=>ops[j]?.s&&sabe(ops[j].s,k));if(c.length===1)i=c[0]}
   s=norma(m[2]);const exacto=k&&[norma(D.moves[k].e),norma(D.moves[k].n)].includes(s)&&!suyos.some(([q,e])=>q!==k&&e.startsWith(s));
   if(entero||exacto){parcial=null;if(i!==null&&k)usa(n,i,k)}else if(i!==null)parcial={n,i,txt:m[2]};
   return true
  }
  if(/\bha\s+fallado\b/i.test(t)){falla1();return true}
  if((m=/^(.*?)\s*se\s+est.\s+proteg/i.exec(t))){const i=buscaEn(n,lim(m[1]));if(i!==null)seProtege(n,i);return true}
  // Letras torcidas por la animación: solo vale si un único Pokémon del campo puede usar algo tan parecido
  if(!/\bno\s+(?:puede|ha\s+podido)\b/i.test(t)&&(m=/u\W?[s5$]\W?[aàáâä@]\W?d\S?\W*(\S.+)$/i.exec(t))){
   const c=[0,1].flatMap(n=>vivos(n).flatMap(i=>{const k=mejor(m[1],movsDe(de(n)[i].s),.75);return k?[[n,i,k]]:[]}));if(c.length===1)usa(...c[0]);return true}
  if(mensajeVeto(t,n))return true;   // después de «ha usado Mofa», también con letras torcidas
  if((m=/\bfuego\s+del?\s+(.+?)\s+(?:ha|se|es)\b.*(?:aument|subi|poten|refor|intens)/i.exec(t))){const i=buscaEn(n,lim(m[1]));if(i!==null)fx(de(n)[i]).fuego=1;return true}
  if((m=/^(.*?)\s+(?:ha|es|se)\s.*\btipo\s+([a-záéíóúñ]+)/i.exec(t))&&/cambi|pasad|convert|transform|ahora/i.test(t)){const i=buscaEn(n,lim(m[1])),q=mejor(m[2],TIPOS,.7);if(i!==null&&q)fx(de(n)[i]).tipo=q;return true}
  if(ultimo&&(m=/golpe\w*\D{0,12}(\d{1,2})\s*vec|(\d{1,2})\s+(?:golpes|veces)|golpes\W+(\d{1,2})/i.exec(t))){const v=+(m[1]||m[2]||m[3]);if(v>1&&v<11&&VARIOS.test(ultimo.k)&&!repe('v'+ultimo.id))for(const j of ultimo.js){const r=de(1-ultimo.n)[j];if(r?.fx){r.fx.golpes=(r.fx.golpes||0)+v-1;r.fx.golpesD=0}}return true}
  if(cambioDe(t)){E.movido=true;return true}
  if(tiempo(t)||pantallas(t,n)||cambio(t,n)||borrones(t,n)||entorno(t,n))return true;
  if(/golpe\s+cr[ií]tico/i.test(t)&&ultimo){
   const q=/contra\s+(.+)$/i.exec(t),i=q?buscaEn(1-ultimo.n,lim(q[1].replace(/\W+$/,''))):null;
   for(const j of ultimo.js)if(i===null||i===j)for(const a of [...(de(1-ultimo.n)[j].tras||[]),...(de(1-ultimo.n)[j].cand?.tras||[])])if(a.id===ultimo.id)a.A={...a.A,cr:1};
   const e=evDe(ultimo.id),w=i===null?-1:WQ(1-ultimo.n,i);if(e&&!e.c?.includes(w))(e.c??=[]).push(w);
   return true}
  // A quién le ha dado y a quién no
  if(ultimo&&(m=/(?:e(?:s|fi)\S*)?ca[zs]\S*\s*contra\s+(.+)$/i.exec(t))){const i=buscaEn(1-ultimo.n,lim(m[1].replace(/\W+$/,'')));const ef=/s.per/i.test(t)?'super':/\bno\s+es\b|\bpoco\b/i.test(t)?'poco':'';if(i!==null&&!amplio(ultimo.k))ultimo.js.forEach(j=>{if(j!==i)sinGolpe(de(1-ultimo.n)[j],ultimo.id)});if(i!==null&&ultimo.n===0&&ef)pistaTipo(i,ultimo.k,ef);return true}
  if(ultEv&&ultEv.t===(E.turno||0)&&(m=/^(.*?)\s+(?:ha\s+evitado|se\s+ha\s+proteg)/i.exec(t)||/af.cta\s+al?\s+(.+)$/i.exec(t))){const nd=ultEv.w>9?0:1,i=buscaEn(nd,lim(m[1].replace(/\W+$/,'')));if(i!==null){if(VETO[ultEv.k])deshaceVeto();if(/proteg/i.test(t))seProtege(nd,i,1);if(ultimo)(amplio(ultimo.k)?[i]:[0,1,2,3,4,5]).forEach(j=>de(1-ultimo.n)[j]&&sinGolpe(de(1-ultimo.n)[j],ultimo.id));noDa(i,/af.cta/i.test(t)?'n':/proteg/i.test(t)?'p':'e');if(nd&&/af.cta/i.test(t))pistaTipo(i,ultEv.k,'nada')}return true}
  // El disfraz se rompe con un golpe: si solo le pueden haber dado a uno, es ese
  if(/ilusi[oó]n/i.test(t)){if(!E.ilu){const c=vivos(1).filter(i=>trasDe(i)!==null),d=ultimo?.n===0?c.filter(i=>ultimo.js.includes(i)&&(E.riv[i].cand||E.riv[i].dado===evento)):[],l=c.length>1?d:c;if(l.length===1)descubre(l[0],trasDe(l[0]),{q:'rota'})}return true}
  if(estado(t,n))return true;
  // Vida que se va o vuelve sin golpe: se empieza a medir de nuevo
  if((m=/^(.*?)\s+(?:ha\s+perdido\s+un|ha\s+recuperado|tambi.n\s+se\s+ha\s+hecho|se\s+resiente|est.\s+sufriendo)/i.exec(t))){const i=buscaEn(n,lim(m[1]));if(i!==null)pierde(de(n)[i],n,i);return true}
  if((m=/^(.*?)\s+(?:se\s+ha\s+amedrent|ha\s+retroced|retroced)/i.exec(t))){const i=buscaEn(n,lim(m[1]));if(i!==null&&!repe('r'+n+i)){log('r',{w:WQ(n,i)});if(casiSegura(n,i)==='steadfast')responde(n,i,'steadfast',SALTA.steadfast,0)}return true}
  if((m=/tirado\s+al\s+suelo\s+(?:el|la|los|las)\s+(.+?)\s+del?\s+(.+)$/i.exec(t))){const z=m[2].replace(/\W+$/,''),q=lim(z)||z;let i=buscaEn(n,q);if(i===null&&!n&&(i=buscaEn(1,q))!==null)n=1;const o=mejor(m[1],OBJ,.75);if(i!==null&&o){if(!repe('t'+n+i+o))log('o',{w:WQ(n,i),i:o,f:1});de(n)[i].i=o;de(n)[i].gasta=true}return true}
  if((m=/^(.*?)\s+se\s+ha\s+deb/i.exec(t))){
   const i=buscaEn(n,lim(m[1]));if(i!==null){const r=de(n)[i],c=r.cand?.viejo?null:r.tras;if(r.ps>0||r.base!=null){if(r.base>1){if(c?.length===1)apunta(n,i,c[0],r.base,false);anota(n,i,r.base,0,r.cand?.viejo?[]:c)}else if(r.ps>1&&ultimo?.n===1-n&&ultimo.js.includes(i))anota(n,i,r.ps,0,[ultimo]);olvida(r)}r.ps=0;if(!r.ko){r.ko=true;log('k',{w:WQ(n,i),...(ultimo?.n===1-n&&ultimo.js.includes(i)?{p:WQ(ultimo.n,ultimo.i)}:{})});
    if(ultimo?.n===1-n&&ultimo.js.includes(i)&&de(ultimo.n)[ultimo.i]?.ps>0){const h=casiSegura(ultimo.n,ultimo.i);if(h==='moxie'||h==='eelevate')responde(ultimo.n,ultimo.i,h,salta(ultimo.n,ultimo.i,h),0)}}}return true}
  // Solo es Mega desde que el juego lo anuncia; antes se calcula con la forma normal
  if((m=/^(.*?)\s+ha\s+evolucionado\s+a\s+Me.a\S*(.*)$/i.exec(t))){
   const i=buscaEn(n,lim(m[1]));if(i!==null){const r=(n?E.riv:E.yo)[i],g=D.mons.filter(x=>x.of===r.s&&x.st),c=g.length>1?g.find(x=>(/([xyz])$/.exec(x.n.slice(-2).replace('-','').toLowerCase())?.[1]||'')===(/[\s-]([XYZ])\W*$/i.exec(t)?.[1].toLowerCase()||'')):g[0];if(c&&!g.some(x=>x.st===r.i))r.i=c.st;megaYa(r,n)}return true}
  if((m=/^\W*(?:\S*La\s+)?(.+?)\s+del?\s+(.+?)\s+reacciona/i.exec(t))){
   const i=buscaEn(n,lim(m[2]));if(i!==null){const r=(n?E.riv:E.yo)[i],s=r.s,o=mejor(m[1],OBJ.filter(([k])=>D.mons.some(x=>x.of===s&&x.st===k)),.5);if(o){r.i=o;megaYa(r,n)}}return true}
  if(/ade[l1I]\S{2,3}te/i.test(t))E.movido=true;
  return rival||/adelante|usado/i.test(t)
 }
 // Pierde o gana vida por su cuenta. Si el golpe anterior ya se veía, se guarda como mínimo
 function pierde(r,n,i){if(r.cand)asienta(n,i,false);olvida(r)}
 // Aguanta con 1 PS: ese golpe le ha quitado todo lo demás, aunque no se llegue a ver la barra
 function resiste(n,i){
  const r=de(n)[i];if(!r||r.cand||!(r.base>10)||!r.tras?.length)return;const t=r.tras,b=r.base;
  anota(n,i,b,1,t);if(t.length===1)apunta(n,i,t[0],b-1,false);r.ps=1;olvida(r)
 }
 // Cartel lateral de objeto o habilidad: «Baya Zidra / de Farigiraf». A la derecha, el rival
 function cartel(L){
  const z=L.filter(l=>l.y>385&&l.y<500&&(l.x>1400||l.x<420)).sort((a,b)=>a.y-b.y);
  for(const a of z){const b=z.find(b=>b!==a&&b.y>a.y&&b.y-a.y<60&&Math.abs(b.x-a.x)<120&&/^de /i.test(b.t));if(!b)continue;
   const n=a.x>1400?1:0,i=buscaEn(n,b.t.slice(3));if(i===null)continue;const r=(n?E.riv:E.yo)[i],o=mejor(a.t,OBJ,.8),h=mejor(a.t,HAB.filter(([k])=>P[r.s].a.includes(k)),.8);
   if(o&&n)r.i=o;else if(h)r.a=h;
   const c=a.t+b.t;if(repe('k'+norma(c)))continue;if(o)log('o',{w:WQ(n,i),i:o});else if(h)log('a',{w:WQ(n,i),a:h});
   const hc=mejor(a.t,HAB.filter(([k])=>quePone(k)),.75);if(hc&&puede(r,quePone(hc)))ponCampo(quePone(hc),n,i);   // también la de su Mega
   const sep=h==='intimidate'&&(E.inti||cuadro-cuadroBo>1);   // dos Intimidaciones seguidas dan el mismo mensaje
   if(h==='flashfire')fx(r).fuego=1;
   if(h==='electromorphosis')fx(r).carga=1;
   if(SUBE_AL_ENTRAR.includes(h)&&fx(r).hb!==2)r.fx.hb=1;
   if(h==='stormdrain')noComanda(n,i);
   if(h==='intimidate')intimida(n,sep);
   if(ALZA[h])responde(n,i,h,[[ALZA[h],2]],1);else if(h in SALTA)responde(n,i,h,salta(n,i,h),1);
   if(h==='screencleaner')E.pan=[{},{}];
   if(o==='whiteherb'){if(r.bo)r.bo=r.bo.map(v=>Math.max(0,v));if(espera?.n===n&&espera.i===i)espera=null}
   if(o==='focussash')resiste(n,i);
   if(o==='mentalherb'&&r.fx)delete r.fx.veto;
   if(o==='leppaberry')for(const k in r.pp||{})if(PPS?.[k]&&r.pp[k]>=PPS[k][0])r.pp[k]-=10;
   if(CURA_BAYA[o]?.test(r.st||''))ponSt(n,i,'');
   if(o==='toxicorb'||o==='flameorb')ponSt(n,i,o==='toxicorb'?'tox':'brn');
   if(h==='shedskin'||h==='hydration')ponSt(n,i,'');
   if(o&&GASTA.test(o))r.gasta=true;
   if(o&&!/^(occa|passho|wacan|rindo|yache|chople|kebia|shuca|coba|payapa|tanga|charti|kasib|haban|colbur|babiri|chilan|roseli)berry$/.test(o)&&o!=='rockyhelmet')pierde(r,n,i);
   if((o==='rockyhelmet'||h==='roughskin'||h==='ironbarbs')&&ultimo?.n===1-n)pierde(de(1-n)[ultimo.i],1-n,ultimo.i)}
 }
 // La placa enseña el dibujo de la Mega: sirve si no se llegó a leer el mensaje
 function esMega(r,n,k,foto){
  if(r.mega)return;const g=D.mons.filter(m=>m.of===r.s&&m.st&&(n||!r.i||r.i===m.st));if(!g.length)return;
  if(g.some(m=>!refs.has(m.n))){g.forEach(m=>ref(m.n));return}
  const s=reconoce(foto,PL[n][k].x,PL[n][k].y,104,null,[r.s,...g.map(m=>m.n)],60,6),m=g.find(m=>m.n===s);r.ve=m?(r.ve||0)+1:0;
  if(m&&r.ve>1){r.i=m.st;megaYa(r,n)}
 }
 function combate(foto,g,L){
  const p=parcial,menuT=L.some(l=>/historial|info pok/i.test(l.t));if((E.hecho||E.fuera)&&menuT)empieza();   // otro combate sin pasar por la selección
  let hay=mensaje(L);if(p&&parcial===p){parcial=null;completa(p)}cartel(L);
  if(menuT)ayuda=null;
  [0,1].forEach(n=>{
   const numDe=k=>{const q=PL[n][k];return L.find(l=>n?vale(l,q.b+70,q.b+150,122,140)&&/^\d{1,3}\s*%$/.test(l.t):vale(l,q.b+50,q.b+160,1005,1022)&&/\d+\s*\/\s*\d+/.test(l.t))};
   const escrito=k=>!!numDe(k)||L.some(l=>vale(l,PL[n][k].n-8,PL[n][k].n+60,YN[n]-6,YN[n]+8));
   const v=[0,1].map(k=>{const p=barra(g,n,k);return p===0&&!escrito(k)?null:p});if(v.every(x=>x===null))return;
   hay=true;const act=[null,null];
   v.forEach((ps,k)=>{if(ps===null)return;const i=quien(n,k,foto,L);if(i<0||act.includes(i))return;
    if(n){
     resucita(i,ps);const p=E.act[1][k],x=E.riv[p];
     // Donde estaba otro, ahora sale Zoroark sin que se haya leído ningún cambio y con la vida que llevaba el otro: se le ha caído el disfraz
     if(p!=null&&p!==i&&E.ilu?.z!==i&&deja[1]!==k&&x.antes&&trasDe(p)===i&&(ps<x.ps-1||x.tras?.length&&ps<=x.ps+2)&&!(E.riv[i].campo&&Math.abs(ps-E.riv[i].ps)<2&&Math.abs(ps-x.ps)>2))descubre(p,i,{q:'rota'});
     const q=E.riv[i];if(!E.act[1].includes(i)&&!q.antes||q.porver){q.porver=0;if(!q.antes){q.antes=fotoR(q);q.sos=null}
      // Sale con la vida que tenía Zoroark al irse, no con la suya
      const z=trasDe(i),v=numDe(k),y=v?+v.t.match(/\d+/)[0]:ps;if(z!==null&&q.campo&&E.riv[z].campo&&!P[q.s].a.includes('regenerator')&&Math.abs(y-q.ps)>5&&Math.abs(y-E.riv[z].ps)<=2)q.vuelve=1}
    }
    const r=(n?E.riv:E.yo)[i];if(!r.campo&&E.ini&&r.base==null)r.base=100;r.campo=true;
    const num=numDe(k);
    if(num){const [a,b]=num.t.match(/\d+/g).map(Number),p=n?a:a/b*100;if(Math.abs(p-ps)<(n?3:12)){if(!n){ps=p;r.maxv=r.max===b?(r.maxv||0)+1:0;r.max=b}else if(a===100)ps=100;else if(!ps)ps=a}}   // con un 1 % la barra casi no se ve: vale el número
    r.ps=ps;act[k]=i;esMega(r,n,k,foto)});
   // El juego esconde placas en las animaciones: el que no se ve sigue ahí, salvo que se haya debilitado
   const lista=n?E.riv:E.yo;
   const antes=E.act[n];
   E.act[n]=act.map((i,k)=>{if(i!==null)return i;const p=E.act[n][k]??null;return p!==null&&!act.includes(p)&&lista[p]?.ps>0?p:null});
   act.forEach((i,k)=>{if(i!==null&&!antes.includes(i)&&antes[k]==null)lista[i].nuevo=evento+'.'+E.turno});   // entra en un hueco
   // El que sale del campo pierde sus cambios de ataque y defensa
   antes.forEach((i,k)=>{if(i!=null&&!E.act[n].includes(i)&&lista[i])sale(n,i,E.act[n][k])});
   if(n)for(const i of vivos(1))if(E.riv[i].vuelve){E.riv[i].vuelve=0;const z=trasDe(i);if(z!==null)descubre(i,z,{q:'vida'})}
   // Entra en el registro cuando se le ve en dos fotos, para que una lectura suelta mala no cuente
   lista.forEach((r,i)=>{if(!r?.s)return;if(!E.act[n].includes(i))r.en=0;else if(act.includes(i)&&(r.en=(r.en||0)+1)===2)log('e',{w:WQ(n,i)})});
   act.forEach(i=>{if(i!==null)vida(n,i,menuT)})
  });
  if(menuDe(L))E.lista=null;else if(E.turno&&leeLista(L))hay=true;   // eligiendo sustituto no hay placas ni mensajes, pero el combate sigue
  estrena();comanda(menuT);if(menuT)nuevoTurno(L);
  if(!hay)return;
  E.fase='c';E.visto=ahora();
  // Menú de ataques: los cuatro movimientos del Pokémon que está eligiendo
  const menu=[572,708,837,966].map(y=>L.find(l=>l.x>1400&&l.x<1560&&Math.abs(l.y-y)<14)).map(l=>l&&mejor(l.t.replace(/^\W*(\S )?/,''),TODOS,.78));
  if(menu.every(Boolean)&&new Set(menu).size===4){
   const c=E.act[0].filter(i=>i!==null&&menu.every(k=>sabe(E.yo[i].s,k)));
   const lima=k=>{const d=g.getImageData([60,456][k],1034,60,12).data;let s=0;for(let i=0;i<d.length;i+=4)if(d[i+1]>220&&d[i+2]<100&&d[i]>110)s++;return s};
   const i=c.length>1?E.act[0][lima(1)>lima(0)?1:0]:c[0];if(i!=null&&E.yo[i])E.yo[i].m=menu
  }
 }
 // Una foto tiene 4 s para llegar. Si llega tarde, ya no se usa
 let serie=0,viejo=false;
 async function foto(m){
  const s=++serie,b=await (async()=>createImageBitmap(await (await fetch('/lector/foto?'+m.n,{signal:AbortSignal.timeout(4000)})).blob()))();
  if(s!==serie||fin){b.close();return}
  const c=new OffscreenCanvas(1920,1080),g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(b,0,0,1920,1080);b.close();mira(c,g,m.l);ultima=c
 }
 function mira(c,g,L){
  cuadro++;if(E.fase==='c'&&vistoEn&&ahora()-vistoEn>6000)E.ciego=true;vistoEn=ahora();
  if(L.some(l=>/todo listo/i.test(l.t)&&vale(l,300,500,915,965)))seleccion(c,g,L);
  // Fuera del combate: la pregunta de seguir, o el botón «Menú» de abajo a la derecha
  else if(L.some(l=>/seguir combat|dejar de combat|buscando contr/i.test(l.t))||L.some(l=>/\bmen[uú]/i.test(l.t)&&vale(l,1480,1720,985,1045))){acabaReg('');E.fase='n';E.fuera=true}
  else combate(c,g,L);
  if(E.fase!=='n'&&ahora()-E.visto>25000)E.fase='n'
 }

 // ---------- Dibujar
 const ic=(s,cl='')=>`<img class="pa-ic ${cl}" src="${esc(icono(s))}" alt="">`;
 const color=v=>v<=20?'rojo':v<=50?'ambar':'';
 const SIGLAS=['','Atq','Def','At. E','Def. E','Vel'];
 // Turnos que quedan. «3+»: al menos tres, porque todavía no se sabe si lleva Refleluz
 const quedan=q=>{const l=luz(q);return Math.max(1,(l===1?8:5)-pasados(q))+(l===null?'+':'')};
 // Lo que cambia el daño de ese Pokémon, con el icono de su tipo cuando lo tiene
 function marcas(r,n){
  const f=r.fx||{},i=de(n).indexOf(r),x=suSet(n,i),[h]=habilidad(n,i),co=vivos(n).find(z=>z!==i),l=[],pon=(t,s,ico='')=>l.push(`<span class="pa-fx">${ico?imT(ico):''}${s}</span>`);
  if(n&&E.ilu?.z===i&&disfrazado())pon('i','Parece '+esc(nom(E.riv[E.ilu.i].s)),'Dark');
  if(f.fuego)pon('f','×1,5','Fire');if(f.carga)pon('c','×2','Electric');if(f.cargado)pon('k','Cargado',D.moves[f.cargado].t);if(f.tipo)pon('t','Ahora',f.tipo);
  if(h==='slowstart'&&!lentoFin(r))pon('l','Inicio Lento '+(5-(E.turno||1)+(f.desde??1)));if(r.s==='Aegislash')pon('a',f.filo?'Forma Filo':'Forma Escudo');if(r.s==='Mimikyu'&&!r.roto)pon('d','Disfraz','Ghost');
  if(x.m.includes('ragefist')&&f.golpes)pon('g',(f.golpesD?'≈ ':'')+f.golpes+(f.golpes>1?' golpes':' golpe'),'Ghost');
  const ca=x.m.includes('lastrespects')?caidos(n):h==='supremeoverlord'?f.caidos:0;if(ca)pon('o',ca+(ca>1?' caídos':' caído'),x.m.includes('lastrespects')?'Ghost':'Dark');
  for(const [c,q] of Object.entries(f.veto||{})){const v=q.h-(E.turno||1)+1;if(v<1)continue;pon('v',`${q.s<1?'≈ ':''}<span>${esc(c==='sonido'?'Sin sonido':D.moves[Object.keys(VETO).find(k=>VETO[k][0]===c)].e)}</span>${q.k?` <span>${esc(mov(q.k))}</span>`:''}${v<9?` <span>${v} ${v>1?'turnos':'turno'}</span>`:''}`,c==='mofa'||c==='tormento'||c==='sonido'?'Dark':'Normal')}
  if(co!=null&&habilidad(n,co)[0]==='friendguard')pon('p',(habilidad(n,co)[1]?'':'≈ ')+'Compiescolta');
  return l
 }
 // El estado y lo que cambia: con Agallas sube el Ataque y con Ímpetu Tóxico se dobla el daño físico (en Champions es ×2, no ×1,5). «≈» si la habilidad del rival no se ha visto
 const NOM_ST={brn:'Quemado',par:'Paralizado',psn:'Envenenado',tox:'Muy envenenado',slp:'Dormido',frz:'Congelado'};
 function marcaSt(r,n){
  if(!NOM_ST[r.st])return [];const [h,si]=habilidad(n,de(n).indexOf(r)),v=r.st==='psn'||r.st==='tox',e=[];
  if(h==='guts')e.push('Atq ×1,5');else if(h==='toxicboost'&&v)e.push('Físico ×2');else if(r.st==='brn')e.push('Físico ×½');
  if(h==='quickfeet')e.push('Vel ×1,5');else if(r.st==='par')e.push('Vel ×½');
  if(h==='marvelscale')e.push('Def ×1,5');
  return [`<span class="pa-st pa-st-${r.st}">${NOM_ST[r.st]}${e.length?` <small>${!si&&['guts','toxicboost','quickfeet','marvelscale'].includes(h)?'≈ ':''}${e.join(' · ')}</small>`:''}</span>`]
 }
 const niveles=(r,n,mas=[])=>{const q=marcas(r,n);const pro=r.pro!=null&&r.pro===(E.turno||0)-(E.movido?0:1);const l=[...marcaSt(r,n),...(r.bo||[]).map((v,k)=>v?`<span class="${v>0?'pa-sube':'pa-baja'}">${v>0?'▲':'▼'} <span>${SIGLAS[k]}</span> ${v>0?'+':'−'}${Math.abs(v)}</span>`:''),...q,...(pro?[`<span class="pa-pro">Se protegió: ${Math.round(100/3**(r.proN||1))} %</span>`]:[])].filter(Boolean);
  // Como mucho dos columnas, para no tapar el juego
  const base=!ver('estados')?[]:l.length>8?[...l.slice(0,7),`<span>+${l.length-7}</span>`]:l,todo=[...base,...mas.slice(0,8-base.length)];
  return todo.length?`<div class="pa-bo">${todo.join('')}</div>`:''};
 // Banda Aguante y Robustez: con la vida llena, un solo golpe no lo debilita. 1 si se sabe seguro que la lleva, 2 si es lo que suele llevar
 const VARIOS=/^(surgingstrikes|tripleaxel|triplekick|dualwingbeat|doublehit|doublekick|dragondarts|doubleironbash|twinbeam|tachyoncutter|populationbomb|bulletseed|iciclespear|rockblast|pinmissile|scaleshot|watershuriken|bonerush|tailslap|armthrust|furyswipes|furyattack)$/;
 function aguanta(q,z,x,m){
  if(q.ps<99.5||VARIOS.test(m))return 0;const mio=z.du!==undefined,g=q.mega&&D.mons.find(a=>a.of===q.s&&a.st&&a.st===(q.i||z.i)),h=g?g.a[0]:z.a;
  if(h==='sturdy'&&x.a!=='moldbreaker')return g||(mio?!z.du.includes('a'):q.a==='sturdy'||P[q.s].a.length===1)?1:2;
  return z.i==='focussash'&&!q.gasta?(mio?!z.du.includes('i'):q.i==='focussash')?1:2:0
 }
 // Quién es más rápido, con subidas, objeto, habilidad, clima, parálisis y Viento Afín. Los puntos del rival no se ven:
 // solo es seguro si gana también contra su velocidad máxima o pierde también contra la mínima
 // Los puntos del rival no se ven. En vez de apostar por un solo set, se miran todos los que suele llevar, cada uno con su peso,
 // y se descartan los que no cuadran con el orden en que ya se ha movido en este combate
 const CORRE=['swiftswim','chlorophyll','sandrush','slushrush','surgesurfer','unburden','quickfeet'],memoV=new Map();
 function velocidad(r,x,n,mg=r.mega){
  const f={w:clima(),t:E.campo.t?.v},l={bo:r.bo||[0,0,0,0,0,0],mg:mg?1:0,st:r.st,un:r.gasta,ab:lentoFin(r),tw:E.viento?.[n]!=null};if(x.puntos){const v=velo(x,f,l);return {v,l:[[v,1]]}}
  const c=JSON.stringify([r.s,x.i,x.a,r.i,r.a,r.gasta,r.mega,r.vistos,r.vel,r.sin,f,l,r.obs?.length&&r.prob?[r.prob.vel.map(v=>Math.round(v*20)),r.prob.i[0]]:0]);if(memoV.has(c))return memoV.get(c);
  const sab=r.i!==undefined,de0=o=>sab?r.i:r.mega?x.i:r.sin?.includes(o)?'':o||'',C=[];let T=0;
  for(const o of frecuentes4(r.s)){if(!o.p)continue;const w=((o.pc||0)+(o.k||0)*3+1)*(sab&&o.i!==r.i||r.mega&&o.i!==x.i?.25:1)*.4**r.vistos.filter(k=>!o.m?.includes(k)).length;T+=w;C.push([w,o.n,o.p[5],de0(o.i)])}
  // Reparto raro: poco peso, pero sin él nada sería imposible de verdad
  const R=(T||1)*(T?.12:1),uso=S[r.s]?.u?.i||[],pa=!sab&&!r.mega&&!r.sin?.includes('choicescarf')?Math.min(.5,(uso.find(u=>u[0]==='choicescarf')?.[1]||0)/100):0;
  for(const [na,q,p0,p32] of [['Jolly',.4,.05,.7],['Hardy',.45,.45,.3],['Brave',.15,.9,.02]])for(let p=0;p<=32;p++)for(const [i,z] of [[de0(x.i==='choicescarf'?'':x.i),1-pa],['choicescarf',pa]])if(z)C.push([R*q*z*(p===0?p0:p===32?p32:(1-p0-p32)/31),na,p,i]);
  // Lo que dicen los golpes también cuenta aquí: si pega como Firme, no es Alegre; y si lleva Vidasfera, no lleva el Pañuelo
  if(r.obs?.length&&r.prob){const V=r.prob.vel,m=Math.max(...V),ob=r.prob.i[0];for(const z of C){z[0]*=.12+.88*V[1-signo(z[1],5)]/m;if(!sab&&z[3]==='choicescarf'&&ob[0]!=='choicescarf')z[0]*=1-.8*ob[1]}}
  const H=r.a||r.mega||!P[r.s].a.some(a=>CORRE.includes(a))?[[r.a||x.a,1]]:P[r.s].a.map(a=>[a,(S[r.s]?.u?.a?.find(u=>u[0]===a)?.[1]||(a===x.a?50:3))/100]);
  const v1=([,na,p,i],a,f,l,g)=>velo({...x,a,n:na,i:g?'':i,p:[...x.p.slice(0,5),p]},f,l);let l1=[];
  for(let k=0,V=r.vel||[];k<=V.length&&!l1.length;k++)for(const z of C)for(const [a,h] of H)if(V.slice(k).every(q=>{const y=v1(z,a,q.f,q.l,q.g);return q.m>0?y>=q.y:y<=q.y}))l1.push([v1(z,a,f,l,r.gasta),z[0]*h]);
  const t=l1.reduce((a,b)=>a+b[1],0),m=new Map;for(const [v,w] of l1)m.set(v,(m.get(v)||0)+w/t);
  l1=[...m].sort((a,b)=>a[0]-b[0]);let s=0;const z={v:l1.find(([,w])=>(s+=w)>=.5)?.[0]??l1.at(-1)[0],l:l1};if(memoV.size>400)memoV.clear();memoV.set(c,z);return z
 }
 // v: 1 si «a» va antes, -1 si va después, 0 si van iguales. «duda»: con lo que se sabe no está claro
 function antesQue(a,b){
  let p=0;for(const [x,w] of a.l)for(const [y,z] of b.l)p+=x>y?w*z:x===y?w*z/2:0;if(E.raro!=null)p=1-p;
  const fijo=a.l.length<2&&b.l.length<2,seguro=fijo||p>.9999||p<.0001;return {p,v:fijo&&a.v===b.v?0:p>=.5?1:-1,seguro,duda:!seguro&&p>.35&&p<.65}
 }
 // Dos movimientos con la misma prioridad en el mismo turno enseñan quién corre más: eso ya no es una estimación
 function prioridad(r,x,n,k){
  const v=D.moves[k],mg=r.mega&&D.mons.find(m=>m.of===r.s&&m.st===(r.i||x.i)),as=mg?[mg.a[0]]:r.a||!n&&!x.du.includes('a')?[r.a||x.a]:P[r.s].a;
  if(as.some(a=>a==='quickdraw'||a==='stall')||r.i==='quickclaw'||x.puntos&&x.i==='quickclaw')return null;
  const da=as.filter(a=>a==='prankster'&&v.c==='-'||a==='galewings'&&v.t==='Flying'&&r.ps>99.5);if(da.length)return as.length>1?null:v.r+1;
  return v.r+(k==='grassyglide'&&E.campo.t?.v==='Grassy'&&!P[r.s].t.includes('Flying')?1:0)
 }
 function aprendeVel(n,i,k){
  const r=de(n)[i],x=n?setRival(r):setMio(r),p=prioridad(r,x,n,k),w=WQ(n,i);
  if(E.ord?.t!==E.turno||E.ord.l.some(a=>a.w===w))E.ord={t:E.turno,l:[]};const O=E.ord;if(E.ciego||/^(afteryou|quash|instruct|encore|mefirst)$/.test(k))O.no=1;
  if(!O.no&&p!==null)for(const a of O.l){
   if(a.p!==p||!a.f[w]||!a.f[a.w])continue;const de1=w=>de(w>9?1:0)[w%10];if(de1(w)?.s!==a.f[w].s||de1(a.w)?.s!==a.f[a.w].s)continue;
   // «a» se ha movido antes: es más rápido o igual. Con Espacio Raro, más lento. Si mi velocidad no se sabe seguro, se usa su margen
   const [ra,le]=a.raro?[w,a.w]:[a.w,w],pon=(w,m,y)=>{const r=de1(w),z=a.f[w];(r.vel??=[]).push({m,y,f:z.f,l:z.l,g:z.g});if(r.vel.length>8)r.vel.shift()};
   pon(ra,1,a.f[le].y[0]);pon(le,-1,a.f[ra].y[1])}
  const f={},margen=l=>{let s=0;const a=l.find(([,w])=>(s+=w)>=.05)[0];s=0;return [a,[...l].reverse().find(([,w])=>(s+=w)>=.05)[0]]};
  for(const m of [0,1])for(const j of vivos(m)){const z=de(m)[j];f[WQ(m,j)]={s:z.s,y:margen(velocidad(z,m?setRival(z):setMio(z),m).l),f:{w:clima(),t:E.campo.t?.v},l:{bo:[...(z.bo||[0,0,0,0,0,0])],mg:z.mega?1:0,st:z.st,un:z.gasta,ab:lentoFin(z),tw:E.viento?.[m]!=null},g:z.gasta?1:0}}
  O.l.push({w,p,raro:E.raro!=null?1:0,f})
 }
 // Los que están en el campo, del que mueve antes al que mueve después, y debajo los turnos que quedan de clima, campo, Espacio Raro y Viento Afín
 const NOMC={Sun:'Sol',Rain:'Lluvia',Sand:'Tormenta de Arena',Snow:'Nieve',Grassy:'Campo de Hierba',Electric:'Campo Eléctrico',Psychic:'Campo Psíquico',Misty:'Campo de Niebla'};
 // La Mega cambia la velocidad en el mismo turno en que evoluciona: se avisa solo si eso cambia quién va antes
 function conMega(l){
  return l.flatMap(a=>{const g=!a.r.mega&&!a.r.gasta&&!de(a.n).some(z=>z?.mega)&&D.mons.find(m=>m.of===a.r.s&&m.st&&m.st===a.x.i);if(!g)return [];
   const z=velocidad(a.r,a.x,a.n,true),v=l.filter(b=>b.n!==a.n).map(b=>[b,antesQue(a,b),antesQue(z,b)]).filter(([,c,d])=>c.v!==d.v&&!d.duda);
   return v.map(([b,,d])=>`<span class="${a.n?'el':'tu'}">${a.r.i===undefined&&a.n?'≈ ':''}<span>${esc(g.e)}</span> <span>${d.v>0?'antes que':'después que'}</span> <span>${esc(nom(b.r.s))}</span></span>`)})
 }
 function efectos(mas0=[]){
  const tur=(q,mas='')=>q+mas+(q===1&&!mas?' turno':' turnos'),falta=(t,d)=>Math.min(d,Math.max(1,d-((E.turno||0)-t))),ef=[],v=[0,1].filter(n=>E.viento?.[n]!=null);
  for(const c of ['w','t']){const q=E.campo[c];if(!q)continue;const l=luz(q);
   ef.push(`<span class="${q.v}">${NOMC[q.v]}${c==='w'&&nublado()?' · sin efecto':q.x===2?'':' · '+(q.x?'≈ ':'')+tur(falta(q.t,l===1?8:5),l===null?'+':'')}</span>`)}
  if(E.grav!=null)ef.push(`<span class="raro">Gravedad · ${tur(falta(E.grav,5))}</span>`);
  if([0,1].some(n=>vivos(n).some(i=>habilidad(n,i)[0]==='fairyaura')))ef.push(`<span class="Misty">${imT('Fairy')}Aura Feérica ×1,33</span>`);
  if(E.raro!=null)ef.push(`<span class="raro">Espacio Raro · ${tur(falta(E.raro,5))}</span>`);
  if(v.length===2)ef.push(`<span class="tu"><span>Viento Afín</span> · <span>tú ${falta(E.viento[0],4)}</span> · <span class="el">rival ${falta(E.viento[1],4)}</span></span>`);
  else if(v.length)ef.push(`<span class="${v[0]?'el':'tu'}">Viento Afín ${v[0]?'rival':'tuyo'} · ${tur(falta(E.viento[v[0]],4))}</span>`);
  for(const n of [0,1])for(const [c,,,m,y] of Object.values(PANT))if(E.pan?.[n]?.[c]!=null)ef.push(`<span class="${n?'el':'tu'}"><span>${m+(n?' rival':y)}</span> ${quedan(E.pan[n][c])}</span>`);
  ef.push(...mas0);if(E.hecho&&E.guardada)ef.push(E.guardada===1?'<span class="tu">✓ Partida guardada</span>':`<span class="el">${E.guardada===3?'No se ha podido guardar la partida':'Actualiza el lector para guardar las partidas'}</span>`);
  return ef.length?`<p>${ef.join('')}</p>`:''
 }
 function orden(yo,Y,riv,X){
  const l=[...yo.map((r,k)=>({r,n:0,x:Y[k],...velocidad(r,Y[k],0)})),...riv.map((r,k)=>({r,n:1,x:X[k],...velocidad(r,X[k],1)}))].sort((a,b)=>(b.v-a.v)*(E.raro!=null?-1:1));
  const raro=E.raro!=null;
  // Lo que no se sabe de los míos: se calcula con lo más usado, pero que no parezca seguro
  const FALTA={a:'falta su habilidad',n:'falta su naturaleza',p:'faltan sus puntos',i:'falta su objeto'},faltan=yo.map((r,k)=>[r,[...Y[k].du].filter(c=>c!=='m'),Y[k].ajeno]).filter(f=>f[1].length),ajeno=faltan.find(f=>f[2]),t=ajeno&&miEquipo();
  // «≈» dice que el dato no está en el equipo mandado al panel, y cuál es. Con el equipo completo no sale nunca
  const dud=!faltan.length?[]:[`<span class="pa-du">≈ <span>${ajeno?!equipos.length?'Equipo no enviado al panel':!t||t.otro?'No reconozco tu equipo':'<span data-nt>'+esc(nom(ajeno[0].s))+'</span>: no está en tu equipo enviado':faltan.length>1?'A los dos les faltan datos':'<span data-nt>'+esc(nom(faltan[0][0].s))+'</span>: '+(faltan[0][1].length>1?'faltan datos':FALTA[faltan[0][1][0]])}</span></span>`];
  return `<section class="pa-orden${raro?' raro':''}">${l.length<2?'':`<div><b>${raro?'Lentos primero':'Mueve antes'}</b>${l.map((a,k)=>{const c=k&&antesQue(l[k-1],a);return `${k?!c.seguro&&ver('prob')?`<i class="pa-pc">${Math.max(1,Math.min(99,Math.round(c.p*100)))}%</i>`:`<i>${c.v?c.seguro?'›':c.duda?'?':'≈':'='}</i>`:''}<span class="${a.n?'el':'tu'}">${ic(a.r.s)}<small>${a.n?'Rival':'Tú'}</small></span>`}).join('')}</div>`}${efectos([...conMega(l),...dud])}</section>`
 }
 // Los avisos, en el hueco entre las tarjetas del rival y las mías: qué acaba de cambiar y por qué lo sabe
 const PORQUE_ILU={mov:p=>`Ha usado <span>${esc(mov(p.m))}</span> y no puede tenerlo`,tipo:p=>`<span>${esc(mov(p.m))}</span> ${p.dice==='super'?'era supereficaz':p.dice==='poco'?'no era muy eficaz':'no le ha afectado'}`,dano:p=>`El daño de <span>${esc(mov(p.m))}</span> no cuadra (${p.d} %)`,rota:()=>'Se le ha caído el disfraz',vida:()=>'Ha salido con la vida de Zoroark',cae:()=>'El que cayó era él, no el de verdad'};
 function avisos(){
  const t=E.turno||0,l=(E.avis||[]).filter(a=>a.k==='ilu'?a.si?E.ilu?.z===a.z||t-a.t<2:vivos(1).includes(a.i)&&(a.z===null||trasDe(a.i)!==null):de(a.n)[a.i]?.ps>0&&E.act[a.n].includes(a.i)&&(t===a.t||t-a.t===1&&!E.movido)).sort((a,b)=>(b.k==='ilu')-(a.k==='ilu')||b.t-a.t).slice(0,2);
  if(!l.length)return '';const N=s=>`<span data-nt>${esc(nom(s))}</span>`;
  return `<section class="pa-avisos">${l.map(a=>{const r=de(a.n)[a.i];
   if(a.k==='ilu')return a.si?`<p class="ilu">${ic(E.riv[a.z].s)}<span><b>Ese ${N(r.s)} es ${N(E.riv[a.z].s)}</b><small>${PORQUE_ILU[a.por.q](a.por)}</small></span></p>`:`<p class="ilu duda">${ic(a.z===null?ILUSOS[0]:E.riv[a.z].s)}<span><b>Sospecha: ${N(r.s)} puede ser ${N(a.z===null?ILUSOS[0]:E.riv[a.z].s)}</b><small>${PORQUE_ILU[a.por.q](a.por)}</small></span></p>`;
   const v=r.bo?.[a.q]||0;return `<p class="${a.n?'el':'tu'}">${ic(r.s)}<span><b>${a.si?'':'≈ '}<span>${esc(D.abil[a.h].e)}</span>: ${a.q===1?'Ataque':'At. Esp.'} +2</b><small>${N(r.s)} no baja, sube. Ahora está en ${v>0?'+':v<0?'−':''}${Math.abs(v)}</small></span></p>`}).join('')}</section>`
 }
 // Los nombres largos encogen lo justo para no cortarse. an: píxeles que hay para el nombre
 const cabe=(s,an,max)=>{const w=s.length*.56;return w*max>an?` style="font-size:${Math.max(11,Math.floor(an/w*2)/2)}px"`:''};
 // Objeto y habilidad del rival: ✓ si ya se han visto, ≈ si es lo que suele llevar
 function lleva(r,x,i){
  const [h,si]=habilidad(1,i),ob=r.gasta?'Sin objeto':D.items[r.i!==undefined?r.i:x.i]?.e||'Sin objeto',vi=r.i!==undefined||r.gasta;
  return `<p class="pa-lleva"><span class="${vi?'si':''}">${vi?'✓':'≈'} <span>${esc(ob)}</span></span><span class="${si?'si':''}">${si?'✓':'≈'} <span>${esc(D.abil[h]?.e||'')}</span></span></p>`
 }
 // En cuántos golpes cae, con la vida de ahora y las tiradas de la calculadora: n es el menor número que puede bastar y s, si basta siempre.
 // Cuenta lo que cambia tras el primer golpe: bajadas propias (Lluevehojas), Defensas que bajan, bayas que se gastan, Compensación y Disfraz. No cuenta curaciones, clima ni otros ataques
 const UNA_VEZ=/^(fakeout|firstimpression|explosion|selfdestruct|mistyexplosion|finalgambit|superfang|naturesmadness|ruination|endeavor|hardpress|crushgrip|wringout|fling|spitup|burnup|doubleshock|counter|mirrorcoat|metalburst|comeuppance|belch)$/;
 function cuantos(n,i,j,m,g){
  const q=de(1-n)[j],ps=Math.max(1,Math.floor(g.ps*q.ps/100+1e-6));if(!g.h||UNA_VEZ.test(m)||g.h*8<ps)return null;
  const z=contexto(n,i,j,m),phys=D.moves[m].c==='P',ia=ataca(m),id=contra(m),cv=h=>h==='contrary'?-1:1,[ha]=habilidad(n,i),[hd]=habilidad(1-n,j);
  const sa=((TRAS[m]||(/^(electroshot|meteorbeam)$/.test(m)?SUYO[m]:[]))[ia-1]||0)*cv(ha),ba=BAJA[m],sd=ba?.[0]===id&&!(FIRMES.includes(hd)&&hd!=='contrary')&&z.y.i!=='clearamulet'?-ba[1]*cv(hd):0;
  const baya=/^(occa|passho|wacan|rindo|yache|chople|kebia|shuca|coba|payapa|tanga|charti|kasib|haban|colbur|babiri|chilan|roseli)berry$/.test(z.y.i),lleno=q.ps>99.5&&/^(multiscale|shadowshield)$/.test(hd),
   // Desarme pierde el ×1,5 en cuanto le quita el objeto. Firmeza, Armadura Frágil e Hidrorrefuerzo le cambian la Defensa con cada golpe
   quita=m==='knockoff'&&!!z.y.i&&hd!=='stickyhold'&&!D.mons.some(x=>x.st===z.y.i),sg_=id!==2?0:hd==='stamina'?1:hd==='weakarmor'&&phys?-1:hd==='watercompaction'&&tipoMov(m)==='Water'?2:0,otro=sa||sd||sg_||baya||quita||lleno||z.f.B.disfraz;
  const paso=(l,k,v)=>{const b=[...(l||[0,0,0,0,0,0])];b[k]=Math.max(-6,Math.min(6,b[k]+v));return b};let lo=g.l,hi=g.h;
  for(let v=2;v<4;v++){
   let a=g;if(otro){const {sg,...F}=z.f,B=F.B;a=golpe(z.x,baya||quita?{...z.y,i:''}:z.y,m,{...F,rango:1,dos:vivos(1-n).length>1,[B.rf||B.lz||B.av?'uno':'sg']:sg,A:sa?{...F.A,bo:paso(F.A.bo,ia,sa*(v-1))}:F.A,B:{...B,...(sd||sg_?{bo:paso(B.bo,id,(sd+sg_)*(v-1))}:{}),...(lleno?{hp:50}:{}),disfraz:0}});if(!a)return null}
   lo+=a.l;hi+=a.h;if(hi>=ps)return {n:v,s:lo>=ps&&!(sg_&&g.golpes)}}
  return null
 }
 // Lo que solo cambia con la situación se calcula una vez y se guarda, para no repetirlo en cada foto
 let memo={};const una=(k,c,f)=>{if(memo[k]?.c!==c)memo[k]={c,v:f()};return memo[k].v};let firma='';
 const aparteL=f=>{const v=aparte(f);return Array.isArray(v)?v:[]};
 // Antes de megaevolucionar: el daño con la Mega, solo si cambia el resultado o 10 puntos o más. Cuenta el clima que pone y su Intimidación
 function conSuMega(n,i,f){
  const r=de(n)[i],C=E.campo;
  return conMegas([r],()=>{const [h]=habilidad(n,i),v=quePone(h),tocados=[];
   try{if(v)E.campo={...C,[PONE[v][0]]:{v,o:PONE[v][1],n,i,s:r.s,t:E.turno||0,x:0}};
    if(h==='intimidate')for(const j of vivos(1-n)){const z=de(1-n)[j],l=porInti(1-n,j);if(!l.length)continue;tocados.push([z,z.bo]);z.bo=conInti(z.bo,l)}
    return f()}finally{E.campo=C;for(const [z,b] of tocados)z.bo=b}})
 }
 function megas(){
  const o={},cand=[0,1].flatMap(n=>de(n).some(r=>r?.mega)?[]:vivos(n).filter(i=>megable(de(n)[i],suSet(n,i))).map(i=>[n,i]));
  const golpes_=(n,i)=>vivos(1-n).flatMap(j=>suSet(n,i).m.filter(m=>m&&D.moves[m]?.c!=='-'&&vetado(n,i,m)<1).map(m=>{const g=dano(n,i,j,m),q=de(1-n)[j];return g&&!g.na?{m,j,lo:g.lo,hi:g.hi,to:tonoGolpe(g,q.ps,aguanta(q,suSet(1-n,j),suSet(n,i),m))}:null}).filter(Boolean));
  const L=[0,1].flatMap(n=>vivos(n).map(i=>[n,i])),antes=new Map(L.map(([n,i])=>[WQ(n,i),golpes_(n,i)]));
  for(const [cn,ci] of cand)conSuMega(cn,ci,()=>{for(const [n,i] of L)for(const b of golpes_(n,i)){
   const a=antes.get(WQ(n,i)).find(a=>a.m===b.m&&a.j===b.j);if(!a)continue;const suya=n===cn&&i===ci;if(!suya&&!(n!==cn&&b.j===ci)&&!(cn!==n&&(b.lo!==a.lo||b.hi!==a.hi)))continue;
   const d=Math.max(Math.abs(b.lo-a.lo),Math.abs(b.hi-a.hi)),res=a.to!==b.to;if(res||d>=10)(o[WQ(n,i)]??=[]).push({...b,quien:WQ(cn,ci),suya,res,d,est:cn&&de(1)[ci].i===undefined})}});
  for(const k in o)o[k].sort((x,y)=>y.res-x.res||y.d-x.d);return o
 }
 function chipsMega(n,i){
  if(!ver('mega')||E.movido)return [];
  return (una('mega',firma,megas)[WQ(n,i)]||[]).slice(0,vertical?1:2).map(x=>{const q=de(1-n)[x.j],c=de(x.quien>9?1:0)[x.quien%10],lo=Math.floor(x.lo),al=Math.ceil(x.hi);
   return `<span class="pa-mg">${x.est?'≈ ':''}<i>Mega</i>${x.suya?'':ic(c.s)}${imT(D.moves[x.m].t)}<span class="x">${esc(mov(x.m))}</span>${!x.suya&&c===q?'':'<b>→</b>'+ic(q.s)}<em class="${n?'mal ':''}${x.to}">${lo===al?lo:lo+'–'+al}%</em></span>`})
 }
 // PP del rival: solo avisa con 2 o menos. ≈ si pudo escaparse algún uso
 function chipsPP(r,n){
  if(!n||!PPS||!ver('pp'))return [];const du=r.ppD||!E.ini;
  return r.vistos.filter(k=>PPS[k]).map(k=>[k,Math.max(0,PPS[k][0]-(r.pp?.[k]||0))]).filter(([,v])=>v<3).map(([k,v])=>`<span class="pa-pp">${du?'≈ ':''}<span class="x">${esc(mov(k))}</span> <span>${v?'Quedan '+v+' PP':'Sin PP'}</span></span>`)
 }
 // Lo más usado que aún no ha enseñado, contado en equipos de torneo publicados (torneos-jugados/uso.json). Lo que ya no puede ser, fuera
 let USO=null;
 function chipsUso(r,n){
  const u=n&&ver('uso')&&USO?.p?.[r.s];if(!u)return [];
  const usos=(E.reg?.ev||[]).filter(e=>e.q==='m'&&e.w===WQ(1,E.riv.indexOf(r))&&e.t>=(r.fx?.desde??1)&&r.vistos.includes(e.k)),fuera=i=>r.sin?.includes(i)||E.riv.some(z=>z&&z!==r&&z.i===i)||i==='assaultvest'&&r.vistos.some(k=>D.moves[k].c==='-')||/^choice/.test(i)&&new Set(usos.map(e=>e.k)).size>1;
  const ms=r.vistos.length>3?[]:u.m.filter(([k,v])=>v>4&&!r.vistos.includes(k)).slice(0,4),is=r.i!==undefined||r.gasta?[]:u.i.filter(([k,v])=>v>4&&!fuera(k)).slice(0,2);
  return [...ms.map(([k,v])=>`<span class="pa-us">${imT(D.moves[k].t)}<span class="x">${esc(mov(k))}</span> <b>${v} %</b></span>`),...is.map(([k,v])=>`<span class="pa-us">${imO(k)}<span class="x">${esc(D.items[k].e)}</span> <b>${v} %</b></span>`)]
 }
 // El set que se deduce de los golpes, con su probabilidad. Nunca se da por seguro
 const NOMP=['PS','Atq','Def','At. E','Def. E','Vel'],natura=n=>{const u=[1,2,3,4,5].find(k=>signo(n,k)>0),d=[1,2,3,4,5].find(k=>signo(n,k)<0);return NT[n]?.[0]||(u?'+'+NOMP[u]+' −'+NOMP[d]:'Neutra')};
 function chipsSet(r,n){
  if(!n||!ver('deduce')||!r.obs?.length||!r.prob)return [];const {n:N,i:I,p:Q}=r.prob,l=[],pc=v=>Math.min(95,Math.round(v*100)),piedra=D.mons.some(m=>m.st===I[0][0]);
  // Medido con sets inventados (scripts/deduce-mide.mjs), con la naturaleza se pasa un poco de confiado: se le quita un 12 %
  if(N[0][1]>=.4)l.push(`<span data-nt>${esc(natura(N[0][0]))}</span> <b>${pc(N[0][1]*.88)} %</b>`);if(r.i===undefined&&!r.gasta&&!piedra&&I[0][0]&&I[0][1]>=.45)l.push(`${imO(I[0][0])}<span data-nt class="x">${esc(D.items[I[0][0]]?.e||'')}</span> <b>${pc(I[0][1])} %</b>`);
  const p=Object.entries(Q).filter(([,[a,b]])=>b-a<13).map(([k,[a,b]])=>`${NOMP[k]} ${a===b?a:a+'–'+b}`).slice(0,3);if(l.length&&p.length)l.push(`<span data-nt>${p.join(' · ')}</span>`);
  return l.length?[`<span class="pa-us pa-ded">≈ <i>Probable</i> ${l.slice(0,2).join(' ')}</span>`,...(l[2]?[`<span class="pa-us pa-ded">≈ ${l[2]}</span>`]:[])]:[]
 }
 const objeto=(i,gas)=>i&&D.items[i]?`<span class="pa-ob${gas?' gas':''}" title="${esc(D.items[i].e)}">${imO(i)}</span>`:'';
 // Los seis del rival durante todo el combate: en el campo, en la reserva con su vida, KO y sin salir. Con cuatro vistos, los otros dos no han venido
 function seis(){
  const l=E.riv.filter(r=>r?.s);if(!l.length)return '';const dentro=vivos(1).map(i=>E.riv[i]),vino=r=>r.campo||r.traido,cuatro=l.filter(vino).length>3,quedan=Math.max(0,4-caidos(1)),no=cuatro?l.filter(r=>!vino(r)):[];
  const uno=r=>{const tipos=()=>`<span>${r.vistos.map(k=>imT(D.moves[k].t)).join('')}</span>`;
   return r.ko||r.campo&&r.ps<=0?`<div class="ko">${ic(r.s)}<b>KO</b></div>`:dentro.includes(r)?`<div class="den">${ic(r.s)}</div>`:r.campo?`<div>${ic(r.s)}<b class="${color(r.ps)}">${Math.max(1,Math.round(r.ps))} %</b>${tipos()}${objeto(r.i,r.gasta)}</div>`:`<div class="sin">${ic(r.s)}</div>`};
  return `<section class="pa-banca pa-seis"><div class="n"><b>${quedan===1?'Queda':'Quedan'} ${quedan}/4</b></div>${l.filter(r=>!no.includes(r)).map(uno).join('')}${no.length?`<div class="no">${no.map(r=>ic(r.s)).join('')}<small>No ${no.length>1?'han':'ha'} venido</small></div>`:''}</section>`
 }
 // Los míos de detrás. Solo los que se sabe que he traído: por la lista de cambio o porque ya han salido
 function misReservas(){
  if(E.movido)return '';const {l,seguro}=reservas(),v=(seguro?l:l.filter(i=>E.yo[i].campo||E.yo[i].traido)).slice(0,2);if(!v.length)return '';
  return `<section class="pa-mias">${v.map(i=>{const r=E.yo[i],x=setMio({...r,gasta:false}),du=r.i===undefined&&x.du.includes('i'),o=D.items[x.i]?.e;
   return `<div>${ic(r.s)}<b class="${color(r.ps)}">${r.campo&&x.a==='regenerator'&&r.ps<100?'≈ ':''}${Math.max(1,Math.round(r.ps))} %</b>${NOM_ST[r.st]?`<span class="pa-st-${r.st}">${NOM_ST[r.st]}</span>`:''}${o?`<span class="pa-oj${r.gasta?' gas':''}">${imO(x.i)}${du?'≈ ':''}<span>${esc(o)}</span></span>`:''}</div>`}).join('')}</section>`
 }
 // Turno anterior, con lo que ya guarda el registro. Lo más importante primero: KO, Megas, golpes grandes, cambios y lo demás
 function resumen(){
  const t=(E.turno||0)-1;if(E.movido||t<1||!E.reg)return '';const ev=E.reg.ev.filter(e=>e.t===t),L=[],ko=new Set(ev.filter(e=>e.q==='k').map(e=>e.w)),puesto=new Set();
  const di=w=>ic(de(w>9?1:0)[w%10]?.s||''),lado=w=>w>9?'el':'tu',hay=w=>!!de(w>9?1:0)[w%10]?.s;
  // El golpe que lo debilitó es el último que le quitó vida
  const mata=new Map();for(const e of ev)for(const d of e.d||[])if(ko.has(d[0])&&d[2]<=0)mata.set(d[0],e);
  for(const e of ev){
   if(!hay(e.w))continue;
   if(e.q==='m'){
    const ds=(e.d||[]).filter(d=>hay(d[0])),kos=ds.filter(d=>mata.get(d[0])===e);kos.forEach(d=>puesto.add(d[0]));const pro=(e.x||[]).filter(x=>hay(x[0])&&!ds.some(d=>d[0]===x[0]));
    L.push([kos.length?100+kos.length:ds.length?20+Math.max(...ds.map(d=>d[1]-d[2])) / 2:e.f?12:10,`<p class="${lado(e.w)}">${di(e.w)}${imT(D.moves[e.k].t)}<span class="x">${esc(mov(e.k))}</span>${ds.length||pro.length?'<i>→</i>':''}${ds.map(d=>`${di(d[0])}<b>${d[3]?'≈ ':''}${d[1]} → ${mata.get(d[0])===e?'KO':d[2]+' %'}</b>`).join('')}${pro.map(x=>`${di(x[0])}<small>${x[1]==='p'?'Se protege':x[1]==='n'?'No le afecta':'Lo evita'}</small>`).join('')}${e.f?'<small>Falla</small>':''}</p>`])}
   else if(e.q==='g')L.push([90,`<p class="${lado(e.w)}">${di(e.w)}<u>Mega</u></p>`]);
   else if(e.q==='e'){const a=E.reg.tu.find(z=>z.t===t)?.a?.[e.w>9?1:0]||[],n=e.w>9?1:0,s=a.filter(i=>!E.act[n].includes(i)),sale=s.length===1&&!ko.has(WQ(n,s[0]))&&s[0]!==e.w%10?s[0]:null;if(a.includes(e.w%10))continue;
    L.push([19,`<p class="${lado(e.w)}">${sale!=null?di(WQ(n,sale))+'<i>→</i>'+di(e.w):di(e.w)}<small>${sale!=null?'Cambio':'Entra'}</small></p>`])}
   else if(e.q==='h')L.push([Math.min(9,Math.abs(e.de-e.a)/10),`<p class="${lado(e.w)}">${di(e.w)}<b>${e.de} → ${e.a} %</b></p>`])}
  for(const w of ko)if(!puesto.has(w)&&hay(w))L.push([100,`<p class="${lado(w)}">${di(w)}<b>KO</b></p>`]);
  if(!L.length)return '';L.sort((a,b)=>b[0]-a[0]);
  return `<section class="pa-res"><h4>Turno ${t}</h4>${L.slice(0,ver('marcador')&&marca?4:5).map(l=>l[1]).join('')}</section>`
 }
 // Marcador de la sesión: se pide al lector al abrir y al acabar cada partida
 let marca=null;
 const pideMarca=()=>!LOCAL||video?null:fetch('/lector/partidas',{signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():null).then(l=>{if(!fin&&Array.isArray(l)){if(!soloMarca)guardaHist(l);marca=sesionPanel(l,Date.now());pinta()}}).catch(()=>{});
 function marcador(){
  const m=marca;if(!m||!soloMarca&&!ver('marcador')||ahora()-m.fin>=Tablero.SALTO)return '';
  return `<section class="pa-marc"><span>${m.tope?'Últimas 60':'Sesión'}</span><b class="g">${m.g} V</b><b class="p">${m.p} D</b><b>${Math.round(m.g/(m.g+m.p)*100)} %</b><span>${m.racha} ${m.gana?m.racha>1?'victorias seguidas':'victoria seguida':m.racha>1?'derrotas seguidas':'derrota seguida'}</span></section>`
 }
 // Los del rival que ya han salido y no están en el campo: vida y tipos de lo que han enseñado
 function banca(){
  const l=E.riv.filter((r,i)=>r?.s&&r.campo&&!vivos(1).includes(i)).slice(0,3);if(!l.length)return '';
  return `<section class="pa-banca">${l.map(r=>r.ps>0?`<div>${ic(r.s)}<b class="${color(r.ps)}">${Math.round(r.ps)} %</b><span>${r.vistos.map(k=>imT(D.moves[k].t)).join('')}</span></div>`:`<div class="ko">${ic(r.s)}<b>KO</b></div>`).join('')}</section>`
 }
 // El porqué en palabras normales, lo que se espera de él, qué puede salir mal, si conviene cambiar y otra opción. Una frase corta por línea
 function porque(j){
  if(!ver('porque')||j.pasada)return '';const q=w=>de(w>9?1:0)[w%10],N=w=>`<b data-nt>${esc(nom(q(w).s))}</b>`,Mv=k=>`<span data-nt>${esc(mov(k))}</span>`,P_=v=>Math.max(1,Math.min(99,Math.round(v*100))),pel=a=>j.peligro.find(p=>p.a===a),ko=t=>j.ko.find(x=>x.t===t)?.p||0;
  const antes=(a,t)=>{const v=D.moves[a.k];if(v.r>0)return true;const x=q(a.u),y=q(t);return antesQue(velocidad(x,suSet(0,a.u),0),velocidad(y,suSet(1,t-10),1)).p>.8},otro=a=>j.j.find(b=>b.u!==a.u),L=[];
  for(const a of j.j){
   const p=pel(a.u),o=otro(a);
   if(a.q==='a'){const t=a.ts.slice().sort((x,y)=>ko(y)-ko(x))[0];
    if(t!=null&&ko(t)>=.55&&!(o?.q==='a'&&o.ts.includes(t)&&j.j.indexOf(o)>j.j.indexOf(a)))L.push([90+ko(t)*9,`${N(a.u)} debilita a ${N(t)}${antes(a,t)?' antes de que se mueva':''}`]);
    else if(a.k==='fakeout')L.push([60,`${Mv(a.k)} frena a ${N(t)}${o?.q==='a'?` y ${N(o.u)} pega tranquilo`:''}`]);else if(t!=null){const g=dano(0,a.u,t-10,a.k);if(g?.hi)L.push([20+g.lo/5,`${N(a.u)} deja a ${N(t)} con un ${Math.max(1,Math.round(q(t).ps-(g.lo+g.hi)/2))} %`])}}
   else if(a.q==='c')L.push([p?95:70,p?`Salvas a ${N(a.u)}: ${N(p.r)} lo debilitaba con ${Mv(p.k)}`:habilidad(0,a.r)[0]==='intimidate'?`${N(a.r)} entra y les baja el Ataque`:`${N(a.r)} aguanta mejor lo que viene`]);
   else if(a.q==='p')L.push([p?92:40,p?`${N(p.r)} debilitaba a ${N(a.u)} con ${Mv(p.k)}: así no`:`${N(a.u)} aguanta el turno${o?.q==='a'?` mientras ${N(o.u)} pega`:''}`]);
   else if(a.k==='helpinghand'&&o)L.push([45,`Con ${Mv(a.k)}, ${N(o.u)} pega un 50 % más`]);else if(a.k==='tailwind')L.push([75,'Desde el turno que viene vais antes vosotros']);else if(a.k==='trickroom')L.push([75,E.raro!=null?'Quitas Espacio Raro, que le conviene a él':'Vuestros lentos pasan a mover primero'])
   else if(a.k==='followme'||a.k==='ragepowder')L.push([70,`${N(a.u)} se lleva los golpes que iban a ${o?N(o.u):'su compañero'}`]);else if(a.q==='e'&&a.ts?.length)L.push([50,`${Mv(a.k)} estropea a ${N(a.ts[0])}`]);else if(a.q==='e')L.push([35,`${Mv(a.k)} prepara el siguiente turno`])}
  L.sort((a,b)=>b[0]-a[0]);const por=L[0]?.[1],hace=x=>x.q==='c'?`cambia a ${N(x.r)}`:x.q==='p'?'se protege':x.q==='n'?'no hace nada':`usa ${Mv(x.k)}`;
  const e=j.espera?.slice().sort((a,b)=>b.p-a.p)[0],R=j.riesgo,peor=R?.r.slice().sort((x,y)=>(y.q==='a'&&R.cae.some(c=>y.ts?.includes(c)))-(x.q==='a'&&R.cae.some(c=>x.ts?.includes(c)))||(x.q==='a')-(y.q==='a'))[0],C=j.cambio,li=(c,t,x)=>`<p class="${c}"><b>${t}</b><span>${x}</span></p>`;
  // Como mucho cuatro líneas: el porqué, lo que puede salir mal (o, si no hay riesgo, lo que se espera de él), si conviene cambiar y otro plan. Que el consejo de no cambiar no choque con el plan B
  const B=j.segunda,cambiaB=B?.j.some(a=>a.q==='c'),enPeligro=j.peligro.some(p=>p.n>.3)&&!cambiaB,mini=l=>l.map(a=>`<i>${ic(q(a.u).s)}${a.q==='c'?'<b>→</b>'+ic(q(a.r).s):a.q==='n'?'':`${imT(D.moves[a.k].t)}<span data-nt>${esc(mov(a.k))}</span>${a.ts?.length===1?ic(q(a.ts[0]).s):''}`}</i>`).join('');
  return `<div class="pa-porque">${por?li('','Por qué',por):''}${!(R&&peor)&&e&&e.p>=.3?li('','Espera',`${N(e.u)} ${hace(e)} <em>${P_(e.p)} %</em>`):''}${R&&peor?li('ojo','Riesgo',`Si ${N(peor.u)} ${hace(peor)}${R.cae.length?`, pierdes a ${N(R.cae[0])}`:', pierdes ventaja'}`):''}${
   C?C.si?C.dif>=.1?li('','Cambio',`Sí, a ${N(C.r)}: quedarte es peor`):'':C.dif<.1&&!cambiaB?li('','Cambio',`También vale meter a ${N(C.r)} por ${N(C.u)}`):enPeligro?li('','Cambio',`No cambies: a ${N(C.r)} le iría peor`):'':''}${B?li('','Plan B',mini(B.j)+(B.segura?' <small>más seguro</small>':'')):''}</div>`
 }
 // La mejor jugada, con lo que se espera de ella, y de dónde viene el peligro
 function consejo(){
  const j=jugada();if(!j)return '';const quien=w=>de(w>9?1:0)[w%10],P_=v=>Math.min(99,Math.round(v*100)),ko=t=>j.ko.find(x=>x.t===t)?.p||0,salva=a=>j.peligro.some(p=>p.a===a);
  const efecto=(a,i)=>{
   if(a.q==='c')return '<em>Cambio</em>';if(a.q==='p')return `<em>${salva(a.u)?'Evita el KO':'Aguanta el turno'}</em>`;
   // Si los dos van al mismo, el KO es de los dos: sale en el segundo
   if(a.q==='a'){const t=a.ts.filter(t=>!j.j.some((b,k)=>k>i&&b.q==='a'&&b.ts.includes(t))),p=Math.max(0,...t.map(ko));return p>=.25?`<em class="${p>=.8?'ko':'casi'}">KO ${P_(p)} %</em>`:''}
   return {helpinghand:'<em>+50 %</em>',tailwind:'<em>Moveréis antes</em>',trickroom:'<em>Cambia el orden</em>',followme:'<em>Atrae los golpes</em>',ragepowder:'<em>Atrae los golpes</em>'}[a.k]||''};
  const fila=(a,i)=>{const r=quien(a.u),v=D.moves[a.k];return `<div>${ic(r.s)}${j.mega===a.u&&a.q!=='c'?'<i>Mega</i>':''}${a.q==='c'?`<b>→</b>${ic(quien(a.r).s)}<b class="x"${cabe(nom(quien(a.r).s),150,20)}>${esc(nom(quien(a.r).s))}</b>`:a.q==='n'?'<b class="x">—</b>':`${imT(v.t)}<b class="x"${cabe(mov(a.k),vertical?150:(a.ts?.length>1?128:158)-(j.mega===a.u?36:0),20)}>${esc(mov(a.k))}</b>${a.ts?.length?'<b>→</b>'+a.ts.map(t=>ic(quien(t).s)).join(''):''}`}${efecto(a,i)}</div>`};
  const pel=j.peligro.sort((a,b)=>b.n-a.n).slice(0,2).map(p=>`<span>${ic(quien(p.r).s)}<span${cabe(mov(p.k),110,15)}>${esc(mov(p.k))}</span> → ${ic(quien(p.a).s)}<b>KO ${P_(p.pk)} %</b></span>`).join('');
  return `<section class="pa-jug${j.pasada?' pasada':''}"><h4><span>Mejor jugada</span><small class="${j.margen>=.12?'si':''}">${j.margen>=.12?'Clara':'Ajustada'}</small></h4><div class="pa-filas">${j.j.map(fila).join('')}</div>${pel?`<p><b>Peligro</b>${pel}</p>`:''}${aparte(()=>porque(j))}</section>`
 }
 const conPiedra=x=>!!x.i&&D.mons.some(m=>m.of===x.s&&m.st&&m.st===x.i);
 // Un cruce sin nada más en el campo: lo que quito (da), lo que me quitan (re) y las dos velocidades. mx, my: con su Mega. Cuenta el clima o el campo que pone cada uno al salir
 function duelo(x,mx,y,my){
  const fx_=forma(x,!!mx),fy=forma(y,!!my),pone=(z,f,m)=>quePone(m?f.a[0]:z.a),f={};for(const v of [pone(y,fy,my),pone(x,fx_,mx)])if(v)f[PONE[v][0]]=v;
  const L=m=>({bo:[0,0,0,0,0,0],mg:m?1:0}),mejorDe=(a,b,ma,mb)=>Math.max(0,...a.m.filter(k=>k&&D.moves[k].c!=='-'&&k!=='fakeout').map(k=>{const g=golpe(a,b,k,{...f,A:{mg:ma?1:0},B:{mg:mb?1:0},rango:1,dos:1});return g&&!g.na?(g.lo+g.hi)/2*(D.moves[k].q||100)/100:0}));
  return {da:mejorDe(x,y,mx,my),re:mejorDe(y,x,my,mx),a:velo(x,f,L(mx)),b:velo(y,f,L(my))}
 }
 const notaDuelo=(d,antes)=>Math.min(1.1,d.da/100)-Math.min(1.1,d.re/100)+(antes?.15:-.15)*(d.da>45||d.re>45?1:.4);
 // Selección: qué cuatro sacar contra esos seis. Solo cuando se sabe quiénes son los dos equipos
 let ultP=null,HIST=[],TASAS={};
 // Lo que saben mis partidas: a quién sacan los rivales y si ya me he cruzado con este equipo
 const ponHist=l=>{HIST=l;TASAS=typeof Prediccion==='undefined'?{}:Prediccion.tasas(l);ultP=null};
 // El lector guarda 60 partidas. Aquí se queda un resumen de las últimas 400, en este navegador, para que la predicción siga aprendiendo
 const HL='panel-historial';
 function guardaHist(l){if(typeof Prediccion==='undefined')return;let v=[];try{v=JSON.parse(localStorage.getItem(HL))||[]}catch{}const h=Prediccion.junta(v,Prediccion.deRegistro(l));try{localStorage.setItem(HL,JSON.stringify(h))}catch{}ponHist(h)}
 // Si ya jugué contra este equipo o contra uno con cinco de los seis: a quién sacó, cómo quedó y qué llevaba
 function yaVisto(){
  if(!ver('prevista')||typeof Prediccion==='undefined')return '';const seis_=E.riv.filter(r=>r?.s).map(r=>r.s),L=Prediccion.antes(HIST,seis_);if(!L.length)return '';
  const u=L[0],g=L.filter(p=>p.res==='G').length,d=L.filter(p=>p.res==='P').length,f=new Date(u.ts).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
  return `<aside class="pa-hist"><b>${u.igual===6?'Ya jugaste contra este equipo':'Ya jugaste contra uno casi igual'}</b><span>${g} V · ${d} D</span><span><i>El ${esc(f)} ${u.res==='G'?'ganaste':u.res==='P'?'perdiste':'jugasteis'}. Sacó</i>${u.vino.map(s=>ic(s,'mini')).join('')}</span></aside>`
 }
 // Lo que ya se le vio a ese mismo Pokémon la otra vez: solo cuenta mientras este no enseñe otra cosa
 const deAntes=s=>{if(typeof Prediccion==='undefined')return null;for(const p of Prediccion.antes(HIST,E.riv.filter(r=>r?.s).map(r=>r.s))){const x=p.sets.find(x=>x.s===s);if(x&&(x.v.length>1||x.i))return x}return null};
 function previa(){
  const yo=E.yo.filter(r=>r?.s),riv=E.riv.filter(r=>r?.s),c=JSON.stringify([yo.map(r=>[r.s,r.i]),riv.map(r=>r.s),equipos.length,HIST.length,!!USO,!!E.ind]);if(ultP?.c===c)return ultP.v;let v=null;
  if(typeof Jugada!=='undefined'&&ver('jugada')&&yo.length>3&&riv.length){
   const X=yo.map(setMio),Y=riv.map(setRival),px=X.map(conPiedra),py=Y.map(conPiedra),n=yo.length;
   // Cada cruce, con mi forma normal y con mi Mega. Del rival cuenta la Mega, porque cualquiera de los que llevan piedra puede ser la suya
   const C=X.map((x,i)=>Y.map((y,j)=>duelo(x,0,y,py[j]))),G=X.map((x,i)=>px[i]?Y.map((y,j)=>duelo(x,1,y,py[j])):null);
   const modo=(rapido,x)=>({V:C.map(l=>l.map(d=>notaDuelo(d,rapido(d)))),Vm:G.map(l=>l&&l.map(d=>notaDuelo(d,rapido(d)))),...x}),lleva=k=>X.map(x=>x.m.includes(k));
   const AY={fakeout:.05,tailwind:.07,trickroom:.05,followme:.05,ragepowder:.05,helpinghand:.02,spore:.06,willowisp:.02,snarl:.02,icywind:.03,electroweb:.03},ap=X.map(x=>x.m.reduce((s,k)=>s+(AY[k]||0),0)+(x.a==='intimidate'?.05:0));
   // Qué cuatro va a sacar él: el mismo cruce, visto desde su lado. Los que casi nunca salen pesan menos en mi elección
   const lleva1=(y,j)=>USO?.p?.[y.s]?.a?.filter(a=>a[1]>=30).map(a=>a[0])||[y.a],G0=(i,j)=>G[i]&&Y.length?Math.max(notaDuelo(C[i][j],C[i][j].a>C[i][j].b),notaDuelo(G[i][j],G[i][j].a>G[i][j].b)):notaDuelo(C[i][j],C[i][j].a>C[i][j].b);
   const pred0=typeof Prediccion==='undefined'||riv.length!==6?null:{V:Y.map((y,j)=>X.map((x,i)=>-G0(i,j))),especies:riv.map(r=>r.s),piedra:py,piden:Prediccion.parejas(riv.map(r=>r.s),j=>lleva1(Y[j]),j=>Y[j].m)};
   const pred=pred0&&Prediccion.cuales(pred0.V,pred0.especies,{...pred0,T:E.ind?{}:TASAS,k:E.ind?3:4,previas:E.ind?[]:Prediccion.antes(HIST,riv.map(r=>r.s)).filter(p=>p.igual===6&&p.vino.length>2).slice(0,3).map(p=>p.vino)});
   // Ponerlo cuesta un turno: solo gana si de verdad cambia quién va antes
   const viejo=()=>Jugada.cuatro(C.map((_,i)=>C[i].map(d=>notaDuelo(d,d.a>d.b))),ap,{piedra:px,modos:[modo(d=>d.a>d.b),modo(d=>d.a*2>d.b,{con:lleva('tailwind'),bono:-.08,plan:'tailwind'}),modo(d=>d.a<d.b,{con:lleva('trickroom'),bono:-.1,plan:'trickroom'})]});
   const nd=l=>l.map(d=>notaDuelo(d,d.a>d.b)),pega=l=>l.map(d=>Math.min(1.1,d.da/100)),prio=k=>k&&D.moves[k]?.c!=='-'&&D.moves[k]?.r>0&&k!=='fakeout'&&k!=='firstimpression';
   const M_={N:C.map(nd),Nm:G.map(l=>l&&nd(l)),F:C.map(pega),Fm:G.map(l=>l&&pega(l)),piedra:px,prio:X.map(x=>x.m.some(prio)?1:0),inti:X.map(x=>x.a==='intimidate'?1:0),raro:lleva('trickroom')},op={combos:pred?.combos.slice(0,10),...(E.ind?{k:3,del:1}:{})};
   const e=typeof Prediccion!=='undefined'&&Prediccion.PESO.elige===0?viejo():Jugada.elige(M_,op);
   // El plan: Viento Afín o Espacio Raro, si uno de los cuatro lo lleva y con él los cuatro mejoran de verdad
   if(e&&!e.plan&&!E.ind){const l=[...e.salen,...e.detras],med=f=>l.reduce((s,i)=>s+(i===e.mega&&G[i]||C[i]).reduce((z,d)=>z+notaDuelo(d,f(d)),0),0)/l.length/Y.length,b=med(d=>d.a>d.b),t=[['tailwind',med(d=>d.a*2>d.b)],['trickroom',med(d=>d.a<d.b)]].filter(([k,v])=>v>b+.08&&l.some(i=>lleva(k)[i])).sort((x,y)=>y[1]-x[1])[0];
    if(t){const q=Jugada.elige(M_,{...op,delante:l.filter(i=>lleva(t[0])[i])});if(q&&[...q.salen,...q.detras].sort().join()===[...l].sort().join()){e.plan=t[0];e.salen=q.salen;e.detras=q.detras}}}
   if(e){const D_=(i,j)=>i===e.mega?G[i][j]:C[i][j];
    v={pred0,pred,crudo:{C,G,px,py,ap}};
    v={...v,e:{salen:e.salen.map(i=>yo[i].s),detras:e.detras.map(i=>yo[i].s),mega:e.mega==null?'':yo[e.mega].s,plan:e.plan},n,
     riv:riv.map((r,j)=>({s:r.s,ko:X.filter((_,i)=>(G[i]||C[i])[j].re>=90).length,va:X.filter((_,i)=>(G[i]||C[i])[j].a<=(G[i]||C[i])[j].b).length,con:yo[e.V.map(([i,f])=>[f[j],i]).sort((a,b)=>b[0]-a[0])[0][1]].s}))}}}
  ultP={c,v};return v
 }
 // Las selecciones más probables del rival. Es una estimación: arriba lo dice
 function prevista(p){
  const q=p?.pred;if(!q||!ver('prevista'))return '';const s=E.riv.filter(r=>r?.s).map(r=>r.s),z=s.find(x=>ILUSOS.includes(x));
  return `<aside class="pa-prev"><b>Puede sacar</b>${q.combos.slice(0,3).map(c=>`<span>${c.l.map(j=>ic(s[j],'mini')).join('')}<em>${Math.round(c.p*100)} %</em></span>`).join('')}</aside>${z?`<aside class="pa-hist ilu"><b>Lleva a <span data-nt>${esc(nom(z))}</span></b><span>Puede salir disfrazado. Te aviso si se descubre</span></aside>`:''}`
 }
 // Una tarjeta por Pokémon: sus movimientos y el daño a cada contrario. En las del rival, los que ya ha enseñado van con ✓.
 // Si su compañero tiene Refuerzo, al lado sale el mismo daño reforzado; el normal se queda, porque puede no usarlo
 function tarjeta(n,i){
  const r=de(n)[i],x=suSet(n,i),usados=n?r.vistos:null,js=vivos(1-n),otros=js.map(j=>de(1-n)[j]),Z=js.map(j=>suSet(1-n,j)),ci=vivos(n).find(z=>z!==i),cp=ci!=null?{r:de(n)[ci],x:suSet(n,ci)}:null;
  const ms=x.m.filter(Boolean),seguro=usados?ms.every(m=>usados.includes(m)):x.real;
  const G=new Map(),pide=(m,k,hh)=>{const c=m+k+(hh||'');if(!G.has(c)){let g=null;try{g=dano(n,i,js[k],m,hh)}catch(e){console.error(e)}G.set(c,g)}return G.get(c)};
  const top=js.map((_,k)=>{let v=0,b='';for(const m of ms){const g=D.moves[m]?.c==='-'||vetado(n,i,m)===1?null:pide(m,k);if(g&&(g.lo+g.hi)/2>v){v=(g.lo+g.hi)/2;b=m}}return b});
  const celda=(m,q,k,hh)=>{
   if(D.moves[m]?.c==='-')return '<em class="est">·</em>';const g=pide(m,k,hh);if(!g||g.na)return `<em class="est" title="No se puede calcular">${/^(fissure|horndrill|sheercold|guillotine)$/.test(m)?'KO?':'—'}</em>`;
   const hi=g.hi,ap=g.duda?'≈':'';if(!hi)return `<em class="cero">${ap}0</em>`;
   const F=E.campo.w||E.campo.t||E.grav!=null,z=F?dano(n,i,js[k],m,hh,1):null,va=!z?'':hi>z.hi*1.02?' pa-mas':hi<z.hi*.98?' pa-menos':'';   // lo que cambia el clima o el campo
   const ag=aguanta(q,Z[k],x,m),to=tonoGolpe(g,q.ps,ag),p=to==='casi'&&!ag&&!hh?probKo(g,q):null,cae=to||hh||!ver('golpes')?null:cuantos(n,i,js[k],m,g),u=cae?`<u class="pa-g${cae.s?'':' q'}">en ${cae.n}${cae.s?'':'?'}</u>`:to==='banda'?'<u>1 PS</u>':p?`<u>${p<1?'<1%':p>99?'99+':Math.round(p)+'%'}</u>`:'';
   const lo=Math.floor(g.lo),al=Math.ceil(g.hi);
   return `<em class="${to}${cae?'con-g':''}${va}${!hh&&top[k]===m?' pa-top':''}${al>99?' pa-ancho':''}">${ap}${lo===al?lo:lo+'–'+al}%${u}</em>`};
  const con=ver('refuerzo')&&cp?.x.m.includes('helpinghand')&&vetado(n,ci,'helpinghand')<1?ms.filter(m=>D.moves[m]?.c!=='-').map(m=>`<div>${otros.map((q,k)=>celda(m,q,k,1)).join('')}</div>`).join(''):'',ref=con.includes('%');
  const cierto=ref&&(usados?cp.r.vistos.includes('helpinghand'):cp.x.real),an=vertical?ref?90:160:n?176:152,n0=r.mega?nomx(x):nom(r.s),nm=r.mega&&n0.length>16?'Mega '+nom(r.s).split(' ')[0]:n0;
  // Los que no hacen daño van juntos en una línea: no tienen números que enseñar. Refuerzo sí, porque dice cuánto suma
  const pega=ms.filter(m=>D.moves[m]?.c!=='-'),quietos=ms.filter(m=>D.moves[m]?.c==='-'),ok=m=>usados?.includes(m),no=m=>vetado(n,i,m)===1,cl=m=>(ok(m)?' usado':usados?' supuesto':'')+(no(m)?' vetado':''),suma=m=>m==='helpinghand'&&!no(m)&&cp&&otros.length?` <small>+50 %</small>${ic(cp.r.s)}`:'';
  return `<div class="${n?'pa-r':'pa-m'}${ref?' con-ref':''}"><div class="pa-cab">${ic(r.s)}<b${cabe(nm+(seguro?'':' ≈'),vertical?ref?84:150:n?152:138,21)}>${esc(nm)}${seguro?'':' <i title="Movimientos estimados">≈</i>'}</b>${otros.map(q=>`<span class="pa-quien">${ic(q.s,'mini')}${n||q.obs?.length>1?'':'<i title="Su set es estimado">≈</i>'}<small class="${color(q.ps)}">${Math.max(1,Math.round(q.ps))}</small><u class="${color(q.ps)}"><s style="width:${Math.max(3,Math.min(100,Math.round(q.ps)))}%"></s></u></span>`).join('')}</div>${n?lleva(r,x,i):''}${pega.map(m=>{const s=(ok(m)?'✓ ':'')+mov(m);
   return `<div class="pa-mov${cl(m)}">${imT(D.moves[m]?.t||'Normal')}<span${cabe(s,an,20)}>${esc(s)}</span>${otros.map((q,k)=>celda(m,q,k)).join('')}</div>`}).join('')}${quietos.length?`<div class="pa-qui">${quietos.map(m=>`<span class="${cl(m).trim()}">${imT(D.moves[m].t)}<span>${ok(m)?'✓ ':''}${esc(mov(m))}</span>${suma(m)}</span>`).join('')}</div>`:''}${ref?`<div class="pa-ref"><b>${ic(cp.r.s)}${cierto?'':'≈ '}Refuerzo</b>${con}</div>`:''}${niveles(r,n,[...aparteL(()=>chipsPP(r,n)),...aparteL(()=>chipsSet(r,n)),...aparteL(()=>chipsMega(n,i)),...aparteL(()=>chipsUso(r,n))])}</div>`
 }
 // ---------- La mejor jugada del turno. Aquí se reúne lo que sabe el panel; quien decide es jugada.js
 // Todo lo que puede cambiar la respuesta. Si no cambia nada, no se vuelve a calcular
 const sitio=()=>JSON.stringify([E.act,E.turno,E.campo,E.raro,E.grav!=null,E.viento?.map(v=>v!=null),E.pan?.map(p=>Object.keys(p)),...[0,1].map(n=>de(n).map(r=>r?.s?[r.s,Math.round(r.ps),r.bo,r.st,r.i,r.a,r.gasta,r.mega,r.m,r.vistos,r.sin,r.vel?.length,r.obs?.length,r.pro,r.proN,r.fx?.desde,r.fx?.cargado,r.fx?.veto,r.fx?.sella,r.campo,r.traido,r.cmd]:0)),equipos.length]);
 // Hace como que ese Pokémon ya ha megaevolucionado, calcula y lo deja como estaba
 function conMegas(l,f){const v=l.map(r=>[r,r.mega,r.ajk,r.aj]),s=sets;for(const r of l)r.mega=true;sets=new Map();try{return f()}finally{for(const [r,m,k,a] of v){r.mega=m;r.ajk=k;r.aj=a}sets=s}}
 const megable=(r,x)=>!r.mega&&!r.gasta&&D.mons.some(m=>m.of===r.s&&m.st&&m.st===x.i);
 function mira1(previa,mg){
  const t=E.turno||1,dentro=[0,1].map(n=>vivos(n).filter(i=>!(de(n)[i].s.startsWith('Tatsugiri')&&vivos(n).some(k=>de(n)[k].s==='Dondozo'&&de(n)[k].cmd))));if(!dentro[0].length||!dentro[1].length)return null;
  const vistos=E.yo.map((r,i)=>i).filter(i=>E.yo[i]?.s&&(E.yo[i].campo||E.yo[i].traido)),res=vistos.filter(i=>!E.act[0].includes(i)&&E.yo[i].ps>0),resR=E.riv.map((r,i)=>i).filter(i=>E.riv[i]?.s&&(E.riv[i].campo||E.riv[i].traido)&&E.riv[i].ps>0&&!E.riv[i].ko&&!E.act[1].includes(i)),u={},de1=w=>de(w>9?1:0)[w%10],num=w=>w%10,lado=w=>w>9?1:0;
  const mete=(n,i,fuera)=>{
   const r=de(n)[i],x=suSet(n,i),f=forma(x,!!r.mega),[h]=habilidad(n,i),w=WQ(n,i),tipos=r.fx?.tipo?[r.fx.tipo]:f.t,desde=r.fx?.desde??t,uso=E.reg?.ev.findLast(e=>e.q==='m'&&e.w===w&&e.t>=desde),visto=k=>!n||r.vistos.includes(k);
   const fis=x.m.filter(k=>k&&D.moves[k].c!=='-').reduce((s,k)=>s+(D.moves[k].c==='P'?1:-1),0);
   u[w]={id:w,n,ps:Math.max(1,r.ps),st:r.st||'',tipos,h,i:x.i,suelo:!tipos.includes('Flying')&&h!=='levitate'&&x.i!=='airballoon'||E.grav!=null,fis:fis?fis>0:f.b[1]>=f.b[3],bo:r.bo,cargado:r.fx?.cargado,ult:!fuera&&uso?.t===t-1?uso.k:'',
    // El turno de después de Hiperrayo y parecidos no puede hacer nada
     movs:!fuera&&uso?.t===t-1&&/^(hyperbeam|gigaimpact|blastburn|frenzyplant|hydrocannon|rockwrecker|roaroftime|eternabeam|meteorassault|prismaticlaser)$/.test(uso.k)?[]:x.m.filter(Boolean).map(k=>({k,p:visto(k)?1:.7,s:fuera?1:1-vetado(n,i,k)})).filter(m=>m.s>0),nuevo:!fuera&&!uso&&desde>=t,pro:r.pro===t-1?r.proN||1:0,fijo:!fuera&&r.fx?.cargado&&x.m.includes(r.fx.cargado)?r.fx.cargado:!fuera&&/^choice/.test(x.i)&&uso&&x.m.includes(uso.k)?uso.k:!fuera&&r.fx?.veto?.otra?.s===1&&r.fx.veto.otra.h>=t?r.fx.veto.otra.k:'',
    atrapado:vivos(1-n).some(j=>{const [a]=habilidad(1-n,j);return !tipos.includes('Ghost')&&(a==='shadowtag'||a==='arenatrap'&&!tipos.includes('Flying')&&h!=='levitate'||a==='magnetpull'&&tipos.includes('Steel'))})}};
  for(const n of [0,1])for(const i of dentro[n])mete(n,i);for(const i of res)mete(0,i,1);for(const i of resR)mete(1,i,1);
  const G=new Map(),tiradas=(g)=>{const r=g.rolls?.length?g.rolls.map(v=>v/g.ps*100):Array.from({length:16},(_,k)=>g.lo+(g.hi-g.lo)*k/15);return r.sort((a,b)=>a-b)};
  const golpe1=(a,b,k,hh)=>{
   const n=lado(a),i=num(a),m=lado(b),j=num(b);let g;try{if(n!==m)g=dano(n,i,j,k,hh);else if(habilidad(m,j)[0]!=='telepathy')g=golpe(suSet(n,i),suSet(m,j),k,{w:clima(),t:E.campo.t?.v,gr:E.grav!=null,A:ladoDe(n,i),B:ladoDe(m,j),rango:1,dos:1})}catch(e){console.error(e)}
   if(!g||g.na||!g.hi)return null;const x=u[a],mio=stat(forma(suSet(n,i),!!de1(a).mega),suSet(n,i),0),media=l=>(Number(l?.[0]||0)+Number(l?.[1]||0))/2;
   return {r:tiradas(g),ps:g.ps,ag:n!==m?aguanta(de1(b),suSet(m,j),suSet(n,i),k):0,rc:media(g.rc)*(x.h==='rockhead'||x.h==='magicguard'?0:1),cu:media(g.cu)/mio*100,fijo:x.i==='lifeorb'&&x.h!=='magicguard'&&x.h!=='sheerforce'?10:0}};
  // Quién va antes, con y sin Viento Afín de cada lado
  const V=new Map(),vel=(w,tw)=>{const c=w+'|'+tw;if(!V.has(c)){const n=lado(w),v=E.viento;E.viento=[null,null];E.viento[n]=tw?t:null;try{V.set(c,velocidad(de1(w),suSet(n,num(w)),n).l)}finally{E.viento=v}}return V.get(c)},A=new Map();
  const antes=(a,b,t0,t1)=>{const c=a+'|'+b+'|'+(t0?1:0)+(t1?1:0);let p=A.get(c);if(p===undefined){p=0;for(const [x,w] of vel(a,lado(a)?t1:t0))for(const [y,z] of vel(b,lado(b)?t1:t0))p+=x>y?w*z:x===y?w*z/2:0;if(E.raro!=null)p=1-p;A.set(c,p)}return p};
  const C={M:D.moves,lados:dentro.map((l,n)=>l.map(i=>WQ(n,i))),reserva:res.map(i=>WQ(0,i)),reservaR:resR.map(i=>WQ(1,i)),quedan:[0,1].map(n=>4-caidos(n)),u,golpe:golpe1,antes,campo:{w:clima(),t:E.campo.t?.v},raro:E.raro!=null,queda:E.raro!=null?Math.max(0,Math.min(4,4-(t-E.raro))):0,viento:[0,1].map(n=>E.viento?.[n]!=null),pan:[0,1].map(n=>E.pan?.[n]||{}),amplio};
  const j=Jugada.mejor(C,previa);if(j)j.mega=mg??null;return j
 }
 function piensa(antes){
  let j=null;
  // Lo normal es que el rival megaevolucione en cuanto pueda. La mía se prueba con y sin ella
  const riv=de(1).some(r=>r?.mega)?[]:vivos(1).map(i=>de(1)[i]).filter(r=>megable(r,setRival(r))).slice(0,1),mias=de(0).some(r=>r?.mega)?[]:vivos(0).filter(i=>megable(de(0)[i],setMio(de(0)[i])));
  for(const i of [null,...mias]){const o=conMegas([...riv,...(i==null?[]:[de(0)[i]])],()=>mira1(antes&&antes.mega===i?antes.clave:'',i));if(o&&o.j.some(a=>a.u===i&&a.q==='c'))continue;if(o&&(!j||o.v+(antes?.mega===i?.04:0)>j.v+(i!=null&&j.mega==null?-.05:0)))j=o}
  return j
 }
 let ultJ=null;
 function jugada(){
  if(typeof Jugada==='undefined'||E.fase!=='c'||!ver('jugada'))return null;
  if(E.movido)return ultJ?.j&&ultJ.t===E.turno&&ultJ.id===E.act.join('|')?{...ultJ.j,pasada:1}:null;   // el turno ya se está jugando
  const c=sitio();if(ultJ?.c===c)return ultJ.j;const antes=ultJ?.t===E.turno&&ultJ.id===E.act.join('|')?ultJ.j:null;let j=null;
  j=piensa(antes);
  ultJ={c,t:E.turno,id:E.act.join('|'),j};return j
 }
 // ---------- A quién sacar: cuando cae uno de los míos, cuando vuelve con Ida y Vuelta o Voltiocambio, o al abrir la lista para cambiar
 const VUELVE=/^(uturn|voltswitch|flipturn|partingshot|teleport|chillyreception|shedtail|batonpass)$/;
 const enLista=()=>E.lista!=null&&cuadro-E.lista<3;   // si falla la lectura de una foto, la lista no parpadea
 // La lista de mis Pokémon: nombre y «109/205» debajo, en la columna de la izquierda. Solo salen los cuatro que me he traído
 function leeLista(L){
  const v=[];
  for(const l of L){if(!vale(l,40,640,230,985))continue;const m=/(\d{1,3})\s*[\/\\|]\s*(\d{2,3})\b/.exec(l.t);if(!m||+m[1]>+m[2]||+m[2]<60)continue;
   const t=L.filter(z=>z!==l&&vale(z,40,480,l.y-85,l.y-12)&&/[a-z]{2}/i.test(z.t)).sort((a,b)=>b.y-a.y),ops=E.yo.flatMap((r,i)=>r?.s?[[i,...nombres(r.s),...(r.mote?[r.mote]:[])]]:[]);
   let i=null;for(const z of t)if((i=unico(z.t,ops,.6))!==null)break;
   if(i===null){const c=E.yo.flatMap((r,i)=>r?.s&&(r.max||setMio(r).pv)===+m[2]?[i]:[]);if(c.length===1)i=c[0]}
   // El panel se abrió a mitad de combate: se busca en el equipo mandado, por el nombre o por sus PS
   if(i===null&&E.yo.length<6){const q=miEquipo(),o=q&&!q.otro?q.mons.filter(x=>!E.yo.some(r=>r?.s===x.s)):[];let s=null;for(const z of t)if((s=unico(z.t,o.map(x=>[x.s,...nombres(x.s)]),.6)))break;if(!s){const c=o.filter(x=>stat(P[x.s],x,0)===+m[2]);if(c.length===1)s=c[0].s}if(s)i=E.yo.push(nuevo(s))-1}
   v.push([i,+m[1],+m[2]])}
  if(v.length<2)return false;E.lista=cuadro;
  for(const [i,a,b] of v)if(i!==null&&v.filter(z=>z[0]===i).length===1){const r=E.yo[i];r.traido=1;r.max=b;if(!E.act[0].includes(i)){r.ps=a/b*100;olvida(r);r.base=r.ps}}
  return true
 }
 // Los que pueden entrar. «seguro»: se sabe que son los que me he traído, por la lista o porque ya han salido los cuatro
 function reservas(){
  const si=E.yo.map((r,i)=>i).filter(i=>E.yo[i]?.s),t=si.filter(i=>E.yo[i].traido),c=si.filter(i=>E.yo[i].campo),mios=t.length>1?[...new Set([...t,...c])]:c.length>3?c:si;
  return {l:mios.filter(i=>E.yo[i].ps>0&&!E.act[0].includes(i)),seguro:mios!==si||si.length<5}
 }
 // Qué huecos hay que llenar. q: k ha caído uno, v vuelve con su ataque, c cambio normal
 function huecos(){
  if(E.fase!=='c'||!E.turno)return null;const abierta=enLista(),caen=[0,1].filter(k=>{const i=E.act[0][k];return i==null||!(E.yo[i]?.ps>0)});
  if(caen.length&&caidos(0)&&(E.movido||abierta))return {q:'k',ks:caen};if(!abierta)return null;
  const u=E.reg?.ev.findLast(e=>e.q==='m');   // del registro, que sigue ahí si el panel se recarga
  if(E.movido&&u?.t===E.turno&&!u.f&&u.w<10&&VUELVE.test(u.k)){const k=E.act[0].indexOf(u.w);if(k>=0)return {q:'v',ks:[k]}}
  return {q:'c',ks:[]}
 }
 // Hace como que ya han entrado y es el turno siguiente, calcula y lo deja todo como estaba
 function conEntrada(pares,q,f){
  const A={...E},s=sets,cambia=pares.map(([,i])=>i),yo=E.yo,riv=E.riv,mueve=E.movido;
  try{
   sets=new Map();E.yo=yo.map((r,i)=>cambia.includes(i)?{...r,campo:true,bo:null,fx:{},pro:null,cmd:0}:r);E.riv=riv.map(r=>r&&{...r});E.act=A.act.map((l,n)=>l.map(i=>i!=null&&(n?riv:yo)[i]?.s?i:null));E.campo={...A.campo};E.viento=[...A.viento||[null,null]];
   for(const [k,i] of pares)E.act[0][k]=i;
   // Vuelve a mitad de turno: los rivales que aún no se han movido le pueden pegar al entrar
   if(q==='v')for(const [,i] of pares)for(const j of vivos(1))if(!A.hizo?.includes(WQ(1,j))){const m=Math.max(0,...suSet(1,j).m.map(k=>{const g=D.moves[k]?.c!=='-'&&k&&dano(1,j,i,k);return g&&!g.na?(g.lo+g.hi)/2:0}));E.yo[i].ps=Math.max(1,E.yo[i].ps-m/2)}
   if(mueve){
    E.turno++;E.movido=false;if(E.raro!=null&&E.turno-E.raro>=5)E.raro=null;if(E.grav!=null&&E.turno-E.grav>=5)E.grav=null;E.viento=E.viento.map(v=>v!=null&&E.turno-v>=4?null:v);
    E.pan=(A.pan||[{},{}]).map(p=>Object.fromEntries(Object.entries(p).filter(([,q])=>pasados(q)<(luz(q)===1?8:5))));for(const c in E.campo){const q=E.campo[c];if(q&&q.x!==2&&pasados(q)>=(luz(q)===1?8:5))delete E.campo[c]}}
   for(const [,i] of pares){
    const r=E.yo[i],a=suSet(0,i).a,v=quePone(a);r.fx={desde:E.turno};if(v&&E.campo[PONE[v][0]]?.v!==v)E.campo[PONE[v][0]]={v,o:PONE[v][1],n:0,i,s:r.s,t:E.turno,x:0};
    if(a==='intimidate')for(const j of vivos(1)){const l=porInti(1,j),z=E.riv[j];if(l.length)z.bo=conInti(z.bo,l)}}
   sets=new Map();return f()
  }finally{sets=s;Object.assign(E,A);for(const k in E)if(!(k in A))delete E[k]}
 }
 // Lo que se enseña del que entra: su mejor golpe, el peor que puede recibir y a cuántos adelanta
 function motivo(i){
  const golpes_=(n,a,b)=>suSet(n,a).m.filter(k=>k&&D.moves[k]?.c!=='-'&&vetado(n,a,k)<1).map(k=>{const g=dano(n,a,b,k);return g&&!g.na&&g.hi?{k,lo:g.lo,hi:g.hi,m:(g.lo+g.hi)/2*(D.moves[k].q||100)/100,a,b}:null}).filter(Boolean),top=(l,ps)=>l.sort((x,y)=>Math.min(1.2,y.m/ps(y))-Math.min(1.2,x.m/ps(x))||y.m-x.m)[0]||null,R=vivos(1),r=E.yo[i];
  return {da:top(R.flatMap(j=>golpes_(0,i,j)),x=>E.riv[x.b].ps),re:top(R.flatMap(j=>golpes_(1,j,i)),()=>r.ps),va:R.filter(j=>antesQue(velocidad(r,suSet(0,i),0),velocidad(E.riv[j],suSet(1,j),1)).v>0).length,de:R.length,ps:r.ps}
 }
 let ultR=null;
 function relevo(){
  if(typeof Jugada==='undefined'||!ver('jugada'))return null;const h=huecos();if(!h)return null;const {l,seguro}=reservas();if(!l.length)return null;
  const c=sitio()+JSON.stringify([h,l,E.movido,E.hizo]);if(ultR?.c===c)return ultR.v;let v=null;
  // Lo bien que le va a cada uno contra los rivales que siguen en pie: los del campo cuentan más que los que aún no han salido
  const cruce=i=>{
   const x=suSet(0,i),r=E.yo[i],mg=r.mega||conPiedra(x)&&!E.yo.some(r=>r?.mega),R=E.riv.map((r,j)=>[r,vivos(1).includes(j)?3:1]).filter(([r])=>r?.s&&!r.ko&&!(r.campo&&r.ps<=0));let s=0,t=0;
   for(const [q,w] of R){const y=setRival(q),d=duelo(x,mg,y,!!q.mega||conPiedra(y)&&!E.riv.some(z=>z?.mega));s+=w*notaDuelo({...d,da:d.da*100/Math.max(1,q.ps),re:d.re*100/Math.max(1,r.ps)},E.raro!=null?d.a<d.b:d.a>d.b);t+=w}
   return t?s/t:0
  };
  const nota=pares=>conEntrada(pares,h.q,()=>{const j=vivos(1).length?piensa(null):null;return {v:(j?.v||0)+pares.reduce((s,[,i])=>s+cruce(i),0),m:pares.map(([,i])=>motivo(i))}});
  let ops=[];
  if(h.q==='c'&&!E.movido)ops=(jugada()?.cambios||[]).filter(o=>l.includes(o.r)).map(o=>{const k=E.act[0].indexOf(o.u);return {v:o.v,is:[o.r],por:o.u,m:conEntrada([[k,o.r]],'c',()=>[motivo(o.r)])}});
  if(!ops.length){
   const ks=h.ks.length?h.ks:[0,1].filter(k=>E.act[0][k]!=null),dos=h.q==='k'&&ks.length>1&&l.length>1;
   const P_=dos?l.flatMap((a,x)=>l.slice(x+1).map(b=>[[ks[0],a],[ks[1],b]])):l.flatMap(i=>(h.q==='k'?ks.slice(0,1):ks).map(k=>[[k,i]]));
   for(const p of P_){const z=nota(p),o={v:z.v,is:p.map(([,i])=>i),m:z.m,...(h.q==='c'?{por:E.act[0][p[0][0]]}:{})},y=ops.find(q=>q.is.join()===o.is.join());if(!y)ops.push(o);else if(o.v>y.v)Object.assign(y,o)}
   ops.sort((a,b)=>b.v-a.v)}
  if(ops.length)v={q:h.q,ops,seguro,margen:ops[1]?ops[0].v-ops[1].v:1};ultR={c,v};return v
 }
 function dibujaRelevo(){
  const v=relevo();if(!v)return '';const o=v.ops[0],rg=g=>`${Math.floor(g.lo)}–${Math.ceil(g.hi)}%`,tono=(g,ps)=>g.lo>=ps?'ko':g.hi>=ps?'casi':'';
  const fila=(i,m)=>`<div class="pa-ent">${ic(E.yo[i].s,'gran')}<div><b class="x"${cabe(nom(E.yo[i].s),250,28)}>${esc(nom(E.yo[i].s))}</b><small class="${color(E.yo[i].ps)}">${Math.round(E.yo[i].ps)} %</small></div>`+
   (m.da?`<p><i>Su golpe</i>${imT(D.moves[m.da.k].t)}<span${cabe(mov(m.da.k),190,19)}>${esc(mov(m.da.k))}</span><b>→</b>${ic(E.riv[m.da.b].s)}<em class="${tono(m.da,E.riv[m.da.b].ps)}">${rg(m.da)}</em></p>`:'')+
   (m.re?`<p><i>Le quitan</i>${imT(D.moves[m.re.k].t)}<span${cabe(mov(m.re.k),190,19)}>${esc(mov(m.re.k))}</span><b>←</b>${ic(E.riv[m.re.a].s)}<em class="mal ${tono(m.re,m.ps)}">${rg(m.re)}</em></p>`:'')+
   (m.de?`<p><i>Velocidad</i><span>Va antes que ${m.va} de ${m.de}</span></p>`:'')+'</div>';
  const otras=v.ops.slice(1,4);
  return `<section class="pa-rel"><h4><span>${v.q==='c'?'Si cambias, saca a':o.is.length>1?'Saca a estos dos':'Saca a'}</span>${v.ops.length>1?`<small class="${v.margen>=.12?'si':''}">${v.margen>=.12?'Clara':'Ajustada'}</small>`:''}${v.q==='c'&&o.por!=null?`<span class="por"><i>en lugar de</i>${ic(E.yo[o.por].s)}</span>`:''}</h4>${o.is.map((i,k)=>fila(i,o.m[k])).join('')}${otras.length?`<footer><i>Después</i>${otras.map(z=>`<span>${z.is.map(i=>ic(E.yo[i].s)).join('')}</span>`).join('<b>›</b>')}</footer>`:''}${v.seguro?'':'<footer><i>Solo si lo has traído a este combate</i></footer>'}</section>`
 }
 // Si una tarjeta falla, las demás siguen
 const aparte=f=>{try{return f()}catch(e){console.error(e);return ''}};
 function escena(){
  if(soloMarca)return aparte(marcador);if(viejo)return aparte(marcador);
  if(E.fase==='s'&&E.riv.some(r=>r?.s)){
   if(!ver('sel'))return '';
   const p=aparte(previa)||null;
   const mini=l=>l.map(s=>`<span class="pa-uno">${ic(s)}${s===p.e.mega?'<u>Mega</u>':''}</span>`).join('');
   return `<section class="pa-sel"><h4>Equipo rival</h4><div>${E.riv.filter(r=>r?.s).map(r=>{const d=p?.riv.find(z=>z.s===r.s);return `<span>${ic(r.s)}<small${cabe(nom(r.s),106,17)}>${esc(nom(r.s))}</small>${d?`<em class="${d.ko>2?'mal':d.ko?'casi':''}">KO a ${d.ko}</em><em>Adelanta a ${d.va}</em><span class="pa-con"><i>Usa</i>${ic(d.con,'mini')}</span>`:''}</span>`}).join('')}</div>${aparte(yaVisto)}${aparte(()=>prevista(p))}${p?.e?`<p><b>Saca</b><span><i>Delante</i>${mini(p.e.salen)}</span><span><i>Detrás</i>${mini(p.e.detras)}</span>${p.e.plan?`<span class="pa-plan"><i>Plan</i><b>${esc(mov(p.e.plan))}</b></span>`:''}</p>`:''}</section>`}
  const a=[0,1].map(n=>vivos(n).filter(i=>de(n)[i].s));if(E.fase!=='c')return aparte(marcador);
  sets=new Map();
  try{
   // Con la lista abierta, las tarjetas la taparían: solo sale a quién sacar
   const rel=aparte(dibujaRelevo);if(enLista()||!a[0].length&&!a[1].length)return rel;
   const [yo,riv]=a.map((l,n)=>l.map(i=>de(n)[i])),o=aparte(()=>orden(yo,a[0].map(i=>suSet(0,i)),riv,a[1].map(i=>suSet(1,i))));
   const c=rel?'':aparte(consejo);firma=aparte(()=>sitio()+JSON.stringify([0,1].map(n=>vivos(n).map(i=>[de(n)[i].fx,de(n)[i].roto,de(n)[i].max]))))||'c'+cuadro;
   return `${ver('ley')?'<p class="pa-ley"><span class="ko">Debilitas seguro</span><span class="mal">Te debilita</span><span class="casi">Puede</span><span>≈ Estimado</span></p>':''}${ver('seis')?aparte(seis):ver('banca')?aparte(banca):''}${ver('riv')?`<section class="pa-riv">${a[1].map(i=>aparte(()=>tarjeta(1,i))).join('')}</section>`:''}
   ${aparte(avisos)}<section class="pa-yo">${ver('yo')?a[0].map(i=>aparte(()=>tarjeta(0,i))).join(''):''}${vertical?'':(ver('orden')?o:'')+c}</section>${vertical?c+(ver('orden')?o:''):''}${ver('reservas')?aparte(misReservas):''}${rel||(ver('resumen')?aparte(resumen):'')+aparte(marcador)}`
  }finally{sets=null}
 }
 // Cambia solo lo que es distinto: los dibujos no se vuelven a cargar (no parpadean) y el número que cambia se resalta un momento
 function iguala(a,b){
  for(const {name,value} of [...b.attributes])if(a.getAttribute(name)!==value)a.setAttribute(name,value);for(const {name} of [...a.attributes])if(!b.hasAttribute(name))a.removeAttribute(name);
  const x=[...a.childNodes],y=[...b.childNodes];
  y.forEach((n,k)=>{const v=x[k];if(!v)a.append(n);else if(v.nodeType!==n.nodeType||v.nodeName!==n.nodeName)v.replaceWith(n);else if(n.nodeType===3){if(v.data!==n.data){v.data=n.data;if(a.nodeName==='EM')resalta(a)}}else iguala(v,n)});
  x.slice(y.length).forEach(n=>n.remove())
 }
 const resalta=e=>e.animate?.([{opacity:.25},{opacity:1}],{duration:260,easing:'ease-out'});
 // En #panel, sin combate, la vista previa enseña uno de ejemplo para ver qué cambia cada casilla. No toca lo que sabe el panel
 function ejemplo(){
  const y=(s,ps,x)=>({s,ps,vistos:[],campo:true,...x}),antes=[E,equipos,ultJ,ultR,ultP,memo,marca,sets];
  try{
   E={...vacio(),fase:'c',ini:true,turno:3,movido:false,act:[[0,1],[0,1]],hizo:[],
    yo:[y('Farigiraf',100),y('Incineroar',43),y('Rillaboom',72,{i:'assaultvest'}),y('Charizard',100,{i:'charizarditey',traido:1}),y('Garchomp',100,{campo:false}),y('Primarina',100,{campo:false})],
    riv:[y('Salamence',88,{vistos:['hypervoice','protect'],pp:{protect:7}}),y('Kingambit',61,{vistos:['suckerpunch'],i:'blackglasses'}),y('Sneasler',0,{ko:true,vistos:['closecombat','fakeout']}),y('Rillaboom',35,{vistos:['fakeout','grassyglide'],i:'miracleseed'}),y('Heatran',100,{campo:false}),y('Farigiraf',100,{campo:false})],
    reg:{id:'x',ts:0,tu:[{t:2,a:[[0,1],[2,1]]}],ev:[{t:2,q:'m',w:1,k:'flareblitz',d:[[12,64,0]]},{t:2,q:'k',w:12,p:1},{t:2,q:'m',w:11,k:'suckerpunch',d:[[1,88,43]]},{t:2,q:'m',w:0,k:'psychic',d:[[11,100,61]]},{t:2,q:'e',w:10}]}};
   equipos=[];ultJ=ultR=ultP=null;memo={};marca??={g:7,p:3,racha:2,gana:true,fin:Date.now()};return escena()
  }finally{[E,equipos,ultJ,ultR,ultP,memo,marca,sets]=antes}
 }
 let verEj={};const previaEj=()=>{const c=JSON.stringify([elegidos,!!PPS,!!USO,marca]);if(verEj.c!==c)verEj={c,v:ejemplo()};return verEj.v};
 function pinta(){
  const el=root.querySelector('#pa');if(!el)return;const muestra=!obs&&!video&&E.fase==='n',h=aparte(muestra?previaEj:escena);if(!obs)root.querySelector('#pa-ej')?.toggleAttribute('hidden',!muestra);
  if(el.dataset.h!==h){const t=document.createElement('div');t.innerHTML=h;for(const {name,value} of [...el.attributes])t.setAttribute(name,value);t.dataset.h=h;iguala(el,t)}
  if(!obs){aparte(mesa);aparte(datos)}
 }
 // En combate, los míos tal como los calcula el panel; si no, los equipos que se han mandado
 function datos(){
  const z=root.querySelector('#pa-datos');if(!z)return;const l=E.yo.filter(r=>r?.s),t=l.length&&miEquipo();
  const h=l.length?(t&&!t.otro?`<h4>${esc(t.name)}</h4>`:'<p>No reconozco este equipo entre los que has mandado: los datos son supuestos.</p>')+`<div class="pa-fichas">${l.map(r=>fichaDatos({...setMio({...r,gasta:false}),mg:r.mega})).join('')}</div>`:equipos.map((t,k)=>`<details${k?'':' open'}><summary>${esc(t.name)}</summary><div class="pa-fichas">${fichasDe(t)}</div></details>`).join('')||'<p>Aún no has mandado ningún equipo.</p>';
  if(z.dataset.h!==h){z.dataset.h=h;z.innerHTML=h}
 }
 function mesa(){
  const z=root.querySelector('#pa-mesa'),c=root.querySelector('#pa-foto');
  if(ultima)c.getContext('2d').drawImage(ultima,0,0,c.width,c.height);
  root.querySelector('#pa-aviso').textContent=aviso||({n:'Leyendo. Esperando un combate.',s:'Leyendo la selección de equipos.',c:'Leyendo el combate.'})[E.fase];
  const h=[0,1].map(n=>`<div><h3>${n?'Rival':'Yo'}</h3><div class="pa-lista">${(n?E.riv:E.yo).map((r,k)=>r?.s?`<button data-n="${n}" data-k="${k}">${ic(r.s)}<span>${esc(nom(r.s))}</span>${n&&r.obs?.length?`<small title="Golpes usados para ajustar su set">✓ ${r.obs.length}</small>`:''}<small class="${color(r.ps)}">${Math.round(r.ps)} %</small></button>`:'').join('')||'<p>Todavía nada.</p>'}</div></div>`).join('');
  if(z.dataset.h!==h){z.dataset.h=h;z.innerHTML=h;z.querySelectorAll('button').forEach(b=>b.onclick=()=>elige('¿Qué Pokémon es?',opMon(),s=>post('corregir',{n:+b.dataset.n,k:+b.dataset.k,s})))}
 }
 const post=(r,m)=>fetch('/lector/'+r,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)}).catch(()=>{});
 function corrige({n,k,s}){const l=n?E.riv:E.yo,r=l[k];if(!P[s]||!r)return;l[k]=nuevo(s,{ps:r.ps,mote:r.mote,campo:r.campo,st:r.st,fijo:true,ppD:1})}
 const partidaHecha=p=>{if(!video&&!soloMarca)guardaHist([p])};
 const abreEquipos=l=>{equipos=(l||[]).map(descodifica).filter(Boolean);const z=root.querySelector('#pa-eq');if(z&&!obs)datos();if(z)z.textContent=equipos.length?`Equipos guardados para el panel: ${V_(equipos.map(t=>t.name).join(', '))}.`:'Aún no has mandado tus equipos. Mientras tanto, tus movimientos se leen del menú de ataques del juego.'};

 // ---------- Arranque
 if(video)return {listo:async()=>{for(let k=0,n=0;k<300&&!completos&&!fin;k++){if(refs.size>n){n=refs.size;k=0}await new Promise(r=>setTimeout(r,100))}return completos},equipos:l=>{equipos=l},cuadro:(c,g,L,ms)=>{reloj=ms;mira(c,g,L)},barra,norma,parecido,estado:()=>E,dano,escena,jugada,previa,relevo,ver:(k,v)=>{elegidos[k]=v},datos:x=>{if('hist' in x)ponHist(x.hist);if('pp' in x)PPS=x.pp;if('uso' in x)USO=x.uso;if('marca' in x)marca=x.marca},cuantos:(...a)=>{sets??=new Map();return cuantos(...a)},ejemplo,pon:x=>{E={...vacio(),...x};ultJ=null;memo={}},posibles,recuerda,set:suSet,dibujos:{refs,reconoce,TODAS},fin:()=>{acabaReg('');fin=true}};
 root.innerHTML=obs?`<div id="pa" class="${soloMarca?'solo-marca':vertical?'vertical':''}"></div>`:`<p id="pa-aviso" role="status"></p><p id="pa-eq"></p>
 <div class="pa-vista"><canvas id="pa-foto" width="960" height="540"></canvas><div id="pa"></div></div><p id="pa-ej" hidden>Combate de ejemplo. Con un combate de verdad, aquí sale el tuyo.</p>
 <div id="pa-elige"></div>
 <p>¿Ha leído mal un Pokémon? Tócalo y elige el correcto. Cambia al momento en OBS.</p><div id="pa-mesa"></div><h4>Tus Pokémon, con los datos que usa el panel</h4><p>Lo que lleva <b>≈</b> no viene en tu equipo: es lo más usado. Complétalo en la web, en Mi equipo, y vuelve a mandarlo.</p><div id="pa-datos"></div>`;
 // Los datos de cada bloque se piden solo si está encendido, y una vez. Lo que se usa en torneos hace falta siempre: habilidades, objetos y sets que faltan
 const pedido={},trae1=(k,f,pon,siempre)=>{if(!siempre&&!ver(k)||pedido[k])return;pedido[k]=1;fetch(f).then(r=>r.ok?r.json():Promise.reject(new Error(f+' '+r.status))).then(d=>{if(!fin){pon(d);pinta()}}).catch(e=>{console.error(e);setTimeout(()=>{pedido[k]=0;if(!fin)traeDatos()},60000)})};
 const traeDatos=()=>{if(soloMarca)return;trae1('pp','juego/pp.json',d=>{PPS=d});trae1('uso','torneos-jugados/uso.json',d=>{USO=d;ultP=null},1)};
 // Las casillas: cada cambio se ve en la vista previa y en las URL
 function casillas(){
  const z=root.querySelector('#pa-elige');if(!z)return;
  z.innerHTML=`<h4>Elige qué se ve en OBS</h4><div class="pa-cas">${BLOQUES_PANEL.map(([k,n])=>`<label><input type="checkbox" data-b="${k}"${ver(k)?' checked':''}><span>${n}</span></label>`).join('')}</div>
  ${[['Panel','n',''],['Panel vertical (1080 × 480)','v','Caben menos bloques: ahí no salen los seis del rival, mis reservas, el turno anterior, el marcador, los PP ni lo que puede llevar.'],['Solo el marcador','m','Añádelo en OBS como otra fuente Navegador de 460 × 40.']].map(([t,k,d])=>`<div class="pa-url"><b>${t}</b>${d?`<small>${d}</small>`:''}<div class="row"><input readonly data-u="${k}" aria-label="${t}" data-nt><button data-c="${k}">Copiar la URL</button></div></div>`).join('')}
  <p>En OBS, abre las propiedades de la fuente «Panel de combate» y pega la URL. Si no cambias nada, la de siempre sigue valiendo.</p>`;
  const url={n:()=>urlPanel(elegidos),v:()=>urlPanel(elegidos,true),m:()=>PC_LECTOR+'#panel?obs=1&solo=marcador'},escribe=()=>z.querySelectorAll('[data-u]').forEach(i=>{i.value=url[i.dataset.u]()});escribe();
  z.querySelectorAll('[data-b]').forEach(c=>c.onchange=()=>{elegidos[c.dataset.b]=c.checked?1:0;try{localStorage.setItem('panel-ver',JSON.stringify(elegidos))}catch{}escribe();traeDatos();if(c.dataset.b==='marcador')pideMarca();pinta()});
  z.querySelectorAll('[data-c]').forEach(b=>b.onclick=async()=>{const i=z.querySelector(`[data-u="${b.dataset.c}"]`);try{await navigator.clipboard.writeText(i.value)}catch{i.select();document.execCommand('copy')}b.textContent='Copiada';setTimeout(()=>{b.textContent='Copiar la URL'},1500)})
 }
 // Solo el marcador: no lee fotos ni se conecta al lector; pregunta por las partidas cada medio minuto
 if(soloMarca){pideMarca();const t=setInterval(pideMarca,30000);return ()=>{fin=true;clearInterval(t);root.innerHTML=''}}
 if(!obs)casillas();traeDatos();pideMarca();
 let ocupado=false,espera1=null,ultHecha=Date.now(),ultAviso=Date.now(),intentos=0,vuelve=0;const CALLA='El lector no manda imágenes. Comprueba que sigue abierto.';
 // Una foto cada vez. Si llega otra mientras tanto, se guarda solo la más nueva. Pase lo que pase, «ocupado» se suelta
 async function procesa(m){
  espera1=m;if(ocupado)return;ocupado=true;
  try{while(espera1&&!fin){
   const x=espera1;espera1=null;let t;
   try{await Promise.race([foto(x),new Promise((_,mal)=>{t=setTimeout(()=>{serie++;mal(new Error('la foto no llega'))},4500)})]);ultHecha=Date.now();viejo=false;if(aviso===CALLA)aviso='';if(obs)post('estado',E)}
   catch(e){console.error(e)}finally{clearTimeout(t)}
   if(!fin)pinta()
  }}finally{ocupado=false}
 }
 // Si pasan 20 s sin una foto leída (el lector se ha cerrado, está colgado o las fotos no llegan), el panel se oculta en vez de enseñar datos viejos.
 // En cuanto se lee otra, sale con lo que ya sabía. Lo que no se vio cuenta como turno a ciegas
 const vigila=setInterval(()=>{
  if(fin)return;const a=Date.now();if((!es||es.readyState===2||a-ultAviso>45000)&&!vuelve)otraVez();
  if(a-ultHecha<20000||viejo)return;viejo=true;E.ciego=true;if(E.reg)E.reg.cg=(E.reg.cg||0)+1;aviso=CALLA;pinta()},5000);
 // La conexión se vuelve a crear con esperas crecientes: 1, 2, 4… hasta 30 s
 function otraVez(){es?.close();vuelve=setTimeout(()=>{vuelve=0;if(!fin)conecta()},Math.min(30000,1000*2**intentos++))}
 function recuerda(q){
  // La memoria del lector solo vale si es más nueva que lo que ya sabe este panel. No se enseña hasta leer una foto de ahora
  if(!q||Date.now()-q.visto>=600000||E.visto>=q.visto)return;
  if(q.fase==='c'&&Date.now()-q.visto>6000)q.ciego=true;for(const p of q.pan||[])for(const c in p)if(typeof p[c]==='number')p[c]={t:p[c]-5,n:0,i:null,s:''};for(const z of Object.values(q.campo||{}))if(z.t==null)Object.assign(z,{t:q.turno||0,x:2,i:null});
  delete q.dud;delete q.lista;for(const r of [...q.yo||[],...q.riv||[]])if(r)r.cand=null;E={...vacio(),...q};viejo=true
 }
 function conecta(){
  ultAviso=Date.now();es=new EventSource('/lector/eventos');
  es.onerror=()=>{aviso='Sin conexión con el lector. Vuelvo a intentarlo…';if(es.readyState===2&&!vuelve)otraVez();if(!obs)aparte(mesa)};
  es.onmessage=e=>{
   ultAviso=Date.now();intentos=0;let m;try{m=JSON.parse(e.data)}catch{return}
   try{
    if(m.t==='hola'){aviso=m.aviso;abreEquipos(m.equipos);recuerda(m.memoria)}
    else if(m.t==='equipos')abreEquipos(m.equipos);
    else if(m.t==='aviso')aviso=m.texto;
    else if(m.t==='corregir')corrige(m);
    else if(m.t==='foto')return void procesa(m)
   }catch(x){console.error(x)}
   if(!fin)pinta()
  }
 }
 conecta();if(!obs)pinta();
 return ()=>{fin=true;clearInterval(vigila);clearTimeout(vuelve);es?.close();root.innerHTML=''}
}
