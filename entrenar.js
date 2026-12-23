function rutaVGC(reg,ls){
 const etapas=[
  ['Primeros combates',[
   ['alquiler','Copia un equipo de seis que te guste','copiar','Comunidad'],
   ['primer','Elige dos para empezar y dos de reserva. Juega tu primer combate','practica','Practicar'],
   ['repite','Repite el combate cambiando la pareja inicial','practica','Probar otra salida']]],
  ['Entender el turno',[
   ['tipos','Busca una debilidad de tu Pokémon favorito','tipos','Tipos'],
   ['orden','Comprueba quién se mueve antes con Espacio Raro','velocidades','Velocidades'],
   ['vida','Mira si aguantas un ataque con toda la vida','dano','Calculadora'],
   ['viento','Prueba Viento Afín para adelantar al rival','practica','Practicar']]],
  ['Tu equipo',[
   ['base','Elige tus dos Pokémon principales','pokedex','Pokédex'],
   ['seis','Completa tu equipo con seis y revisa sus objetos','equipo','Crear equipo'],
   ['cruce','Busca quién puede ganar a tu rival más difícil','comparar','Comparar']]],
  ['Ranked · combates clasificatorios',[
   ['ensayo','Gana una práctica en nivel normal','practica','Entrenar'],
   ['ranked','Juega una partida clasificatoria en el juego y apunta el resultado','combate','Analizar'],
   ['ajuste','Revisa tres partidas y decide qué cambiar','combate','Mis combates']]],
  ['Torneos',[
   ['fecha','Encuentra un torneo y comprueba la hora y las reglas','calendario','Calendario'],
   ['inscripcion','Revisa la inscripción en la web del torneo','calendario','Ver torneos'],
   ['torneo','Juega tu primer torneo y repasa una partida','combate','Analizar']]]
 ];
 const c=document.querySelector('#ruta'),key='ruta-'+reg,hechos=new Set(ls.g(key,[]));
 c.innerHTML=`<div><h2>De tu primer combate a ranked</h2><p>${reg} · Marca lo que ya has hecho. Se guarda en este navegador sin cuenta.</p></div>
 <div class="box"><b role="status"></b><progress aria-label="Pasos completados" max="${etapas.flatMap(e=>e[1]).length}"></progress></div>
 ${etapas.map(([titulo,pasos],i)=>`<article class="box"><h3>${i+1}. ${titulo}</h3>${pasos.map(([id,texto,tab,n])=>`<div class="paso8"><label><input type="checkbox" value="${id}" ${hechos.has(id)?'checked':''}>${texto}</label><a href="#${tab}">${n} ↗</a></div>`).join('')}</article>`).join('')}`;
 const progreso=c.querySelector('progress');
 function cuenta(){
  progreso.value=c.querySelectorAll(':checked').length;
  c.querySelector('b').textContent=progreso.value+' de '+progreso.max+' pasos'+(progreso.value===progreso.max?' · ¡Ruta completada!':'')
 }
 c.onchange=({target:t})=>{
  t.checked?hechos.add(t.value):hechos.delete(t.value);
  ls.s(key,[...hechos]);cuenta();
  if(JSON.stringify(ls.g(key,null))!==JSON.stringify([...hechos]))c.querySelector('b').textContent+=' · El navegador no ha guardado el cambio.'
 };
 cuenta()
}

// Lo que cambia la velocidad de todos los demás. Una mega no puede llevar pañuelo
const MODV8=[['','Su velocidad normal'],['hielo','−1 (Viento Hielo)'],['par','Parálisis'],['pan','Pañuelo Elección'],['mas1','+1'],['mas2','+2']];
const modV8=(v,k,mega)=>Math.floor(k==='hielo'?v*2/3:k==='par'?v/2:k==='pan'&&!mega?v*1.5:k==='mas1'?v*1.5:k==='mas2'?v*2:v);
function tablaRapida(c,{U,D,M,cur,forma,stat,nk,esc,ficha}){
 const usados=new Set([...M.uso.map(u=>u[0]),...M.equipos.flatMap(e=>e.m.map(formaEquipo))]);
 function formaEquipo(x){return forma(x).n}
 const todos=D.mons.filter(m=>!m.bo);
 c.innerHTML=`<div><h2>¿Quién va primero?</h2><p>Compara cada Pokémon al máximo y sin puntos con naturaleza neutra. Viento Afín duplica la velocidad. Los empates comparten puesto.</p></div>
 <label>Buscar Pokémon<input type="search" id="busca8" placeholder="Ej. Garchomp" autocomplete="off"></label>
 <div class="row"><button id="filtro8">Solo los de torneos y equipos</button><button id="raro8">Espacio Raro</button><label class="modV8">Los demás van con<select id="mod8">${MODV8.map(([k,t])=>`<option value="${k}"${(U.mod8||'')===k?' selected':''}>${t}</option>`).join('')}</select></label></div><small>Toca un Pokémon para ver cuántos puntos de velocidad necesitan los tuyos para ir antes.</small>
 <small role="status"></small><table id="vel8" aria-label="Puestos por velocidad"><thead><tr><th>Puesto</th><th>Pokémon</th><th>Vel.</th><th>Viento<br>Afín</th></tr></thead><tbody></tbody></table><button class="mas" hidden>Ver más</button>`;
 const mas=c.querySelector('.mas');mas.onclick=()=>{U.vel8+=60;pinta()};
 const busca=c.querySelector('input'),filtro=c.querySelector('#filtro8'),raro=c.querySelector('#raro8');
 filtro.hidden=todos.every(m=>usados.has(m.n));
 function pinta(){
  const q=nk(busca.value.trim()),solo=U.solo8&&!q&&!filtro.hidden;
  filtro.disabled=!!q;filtro.setAttribute('aria-pressed',String(!!solo));raro.setAttribute('aria-pressed',String(!!U.tr));
  const filas=todos.filter(m=>!solo||usados.has(m.n)).flatMap(m=>[
   {m,v:modV8(Math.floor((m.b[5]+52)*11/10),U.mod8,m.of),txt:'Al máximo'},{m,v:modV8(m.b[5]+20,U.mod8,m.of),txt:'Sin puntos'}]);
  for(const x of cur()?.mons||[]){
   const m=forma(x);filas.push({m,v:stat(m,x,5),txt:x.i==='choicescarf'?'Tuyo sin pañuelo':'Tuyo',yo:true})
  }
  filas.sort((a,b)=>U.tr?a.v-b.v:b.v-a.v);
  // En el móvil salen por tandas: enteras son 49 pantallas
  const tope=q||!matchMedia('(max-width:759px)').matches?Infinity:U.vel8??=40;
  // Los tuyos frente a la fila tocada: los puntos que ya llevan y los que harían falta
  const detalle=(m,v)=>{const L=cur()?.mons||[];return `<tr class="det8"><td colspan="4">${L.length?L.map(x=>{const f=forma(x),pan=x.i==='choicescarf'?1.5:1,vel=p=>Math.floor(stat(f,{...x,p:x.p.map((n,k)=>k===5?p:n)},5)*pan),yo=vel(x.p[5]),n=Azar.puntosPara(vel,v,U.tr);
    return `<p>${ficha(f,28,!!f.of)}<b data-nt>${esc(f.e)}</b> <span data-nt>${yo}</span> ${(U.tr?yo<v:yo>v)?'<span class="si">Ya va antes</span>':n===null?'<span>No llega ni con todo</span>':U.tr?`<span>Bájale la velocidad a ${n} puntos</span>`:`<span>Necesita ${n} puntos</span>`}</p>`}).join(''):'<p>Crea un equipo para comparar los tuyos.</p>'}</td></tr>`};
  let puesto=0,total=0;
  c.querySelector('tbody').innerHTML=filas.map(({m,v,txt,yo},i)=>{
   if(!i||v!==filas[i-1].v)puesto=i+1;
   if(!nk(m.e,m.n).includes(q))return '';
   if(++total>tope)return '';
   return `<tr class="${yo?'mio8':''}"><td>${puesto}</td><th scope="row">${ficha(m,32,!!m.of)}<button class="lk" data-v8="${m.n}|${txt}" aria-expanded="${U.det8===m.n+'|'+txt}"><span data-nt>${esc(m.e)}</span></button><small>${txt}</small></th><td>${v}</td><td>${2*v}</td></tr>${U.det8===m.n+'|'+txt?detalle(m,v):''}`
  }).join('');
  mas.hidden=total<=tope;
  c.querySelector('[role=status]').textContent=(total?total+' de '+filas.length+' filas':'Sin resultados. Prueba otro nombre.')+' · '+(solo?'Torneos y equipos':'Todos')+' · '+(U.tr?'Lentos primero':'Rápidos primero')
 }
 c.querySelector('#mod8').onchange=e=>{U.mod8=e.target.value;pinta()};
 c.querySelector('tbody').onclick=e=>{const b=e.target.closest('[data-v8]');if(!b)return;const k=b.dataset.v8;U.det8=U.det8===k?null:k;pinta();[...c.querySelectorAll('[data-v8]')].find(x=>x.dataset.v8===k)?.focus({preventScroll:true})};
 busca.oninput=pinta;filtro.onclick=()=>{U.solo8=!U.solo8;pinta()};raro.onclick=()=>{U.tr=!U.tr;pinta()};pinta()
}

function entrenar({M,D,esc,forma,ficha,stat,velo,lado,golpe,elegido4,mov,ha,nk,mejores}){
 const c=document.querySelector('#practica');
 if(c.childElementCount)return;
 const equipos=M.equipos.slice().sort((a,b)=>Number(a.faltas.some(f=>f.length))-Number(b.faltas.some(f=>f.length)));
 if(!equipos.length){c.textContent='Todavía no hay equipos verificados para esta regulación.';return}
 const nombres=e=>e.m.map(x=>forma(x).e).join(', ');
 const indice=equipos.map(e=>nk(e.nombre,e.codigo,nombres(e)));
 const distinto=equipos.findIndex(e=>e.m.filter(x=>equipos[0].m.some(y=>y.s===x.s)).length<4);
 const seleccion=[0,distinto<0?Math.min(1,equipos.length-1):distinto],niveles=['Fácil','Normal','Difícil'];
 let nivel=1,elegidos=[],bandos,viento,raro,turno,cronica,claves;
 const titulo=`<div class="intro8"><small>1 de 2 · ${M.reg} · 4 contra 4</small><h2>Elige los equipos</h2><p>Puedes usar estos dos o cambiarlos.</p></div>`;
 const boton=(id,t)=>`<button id="${id}" class="go">${t}</button>`;
 const ver=(x,t=36)=>ficha(x.mundo||forma(x),t,!!(x.mundo||forma(x)).of,true)+esc((x.mundo||forma(x)).e);
 function vista(html){
  c.innerHTML=html;
  c.scrollIntoView({block:'start'})
 }
 function inicio(){
  elegidos=[];
  vista(`${titulo}<div class="par8">${['Tu equipo','Equipo rival'].map((n,i)=>`<article class="box">
  <div class="cab8"><h3>${n}</h3><button class="buscar8" aria-expanded="false">Cambiar</button></div><input hidden type="search" aria-label="Buscar en ${n}" placeholder="Nombre, Pokémon o ID" autocomplete="off" enterkeyhint="search"><div class="lista8" hidden></div>
  <p class="nom8" data-nt></p><div class="plantilla8"></div><small></small></article>`).join('')}</div>
  <div class="pasos8"><label>Nivel <select id="nivel8">${niveles.map((n,j)=>`<option value="${j}" ${nivel===j?'selected':''}>${n}</option>`).join('')}</select></label>${boton('elige8','Elegir mis 4 Pokémon →')}</div>
  <details><summary>Cómo se juega</summary><p>Dos Pokémon salen juntos. Pulsa Cambiar para elegir una reserva en vez de atacar. Los cambios se hacen antes de los ataques. Si uno cae y hay dos reservas, eliges el relevo. Los ataques siempre aciertan y hacen daño medio. Los ataques de grupo solo alcanzan a los rivales. Se incluyen Protección, Sorpresa, Viento Afín y Espacio Raro. Se omiten otros efectos secundarios, cambios de clima y movimientos de apoyo. A los 30 turnos gana quien conserve más Pokémon.</p></details>`);
  const seguir=c.querySelector('#elige8');
  c.querySelectorAll('article').forEach((a,i)=>{
   const lista=a.querySelector('.lista8'),input=a.querySelector('input'),buscar=a.querySelector('.buscar8'),nombre=a.querySelector('.nom8'),seis=a.querySelector('.plantilla8');
   let tope=12,espera=0;
   function muestra(){
    const e=equipos[seleccion[i]];
    nombre.textContent=e.nombre;
    seis.innerHTML=e.m.map(x=>`<span>${ver(x,36)}</span>`).join('');
    a.querySelector('small').textContent=e.faltas.some(f=>f.length)?'Faltan datos. Usaremos valores aproximados.':'';
   }
   // Solo se dibujan los que se ven: hay miles de equipos
   function filtra(){
    const w=input.value.trim().split(/[\s,;+]+/).map(t=>nk(t)).filter(Boolean),L=[];
    let hay=false;
    for(let j=0;j<equipos.length;j++)if(w.every(t=>indice[j].includes(t))){if(L.length===tope){hay=true;break}L.push(j)}
    lista.innerHTML=L.map(j=>{const e=equipos[j];return `<button class="op8" data-j="${j}" aria-pressed="${j===seleccion[i]}"><b data-nt>${esc(e.nombre)}</b><span class="seis8">${e.m.map(x=>ficha(forma(x),32,!!forma(x).of)).join('')}</span>${e.codigo||e.evento?`<small data-nt>${esc([e.codigo&&'ID '+e.codigo,e.evento].filter(Boolean).join(' · '))}</small>`:''}</button>`}).join('')+(hay?'<button data-mas>Ver más</button>':L.length?'':'<p>Sin resultados</p>')
   }
   function abre(si){
    input.hidden=lista.hidden=!si;nombre.hidden=seis.hidden=si;
    buscar.setAttribute('aria-expanded',String(si));buscar.textContent=si?'Cerrar':'Cambiar';
    if(si){input.value='';tope=12;filtra();lista.scrollTop=0;if(matchMedia('(pointer:fine)').matches)input.focus()}
   }
   buscar.onclick=()=>abre(input.hidden);
   input.oninput=()=>{clearTimeout(espera);espera=setTimeout(()=>{tope=12;filtra();lista.scrollTop=0},120)};
   lista.onclick=ev=>{
    const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.j===undefined){const n=tope,y=lista.scrollTop;tope+=24;filtra();lista.scrollTop=y;lista.children[n]?.focus({preventScroll:true});return}
    seleccion[i]=+b.dataset.j;muestra();abre(false);buscar.focus({preventScroll:true})
   };
   muestra()
  });
  seguir.onclick=()=>{nivel=+c.querySelector('#nivel8').value;elige();c.scrollIntoView()}
 }
 function elige(){
  const [yo,rival]=seleccion.map(j=>equipos[j]),fichas=preparar(yo,0);
  const n=elegidos.length;
  c.innerHTML=`<div class="intro8" aria-live="polite"><small>2 de 2 · ${niveles[nivel]}</small><h2>Elige tus Pokémon · ${n}/4</h2>
  <p>${['Elige quién sale primero.','Elige a su compañero de salida.','Elige tu primera reserva.','Elige tu última reserva.','¡Todo listo! Los dos primeros salen juntos.'][n]} ${n?'Toca de nuevo para quitar.':''}</p></div>
  <div class="par8 fichas8">${fichas.map((x,j)=>{const pos=elegidos.indexOf(j)+1;return `<button data-pick="${j}" aria-pressed="${!!pos}" ${!pos&&n===4?'disabled':''}><strong>${ver(x,42)}</strong><b>${pos?(pos<3?'Salida '+pos:'Reserva '+(pos-2)):'+ Elegir'}</b><small>${esc(opcionesPrevias(x).map(mov).join(' · '))}</small></button>`}).join('')}</div>
  <div class="pasos8"><button id="volver8">Cambiar equipos</button>${boton('jugar8',n===4?'Empezar combate':'Falta'+(n===3?'':'n')+' '+(4-n)+' por elegir')}</div>
  <div class="box"><b>Equipo rival</b><div class="plantilla8">${rival.m.map(x=>`<span>${ver(x,36)}</span>`).join('')}</div></div>`;
  c.querySelectorAll('[data-pick]').forEach((b,j)=>b.onclick=()=>{elegidos=elegidos.includes(j)?elegidos.filter(k=>k!==j):[...elegidos,j];elige();c.querySelectorAll('[data-pick]')[j].focus({preventScroll:true})});
  c.querySelector('#volver8').onclick=inicio;
  const b=c.querySelector('#jugar8');b.disabled=elegidos.length!==4;b.onclick=empezar
 }
 const defensa=['protect','detect','spikyshield','kingsshield','banefulbunker','silktrap','burningbulwark'];
 const ataque=k=>D.moves[k]&&D.moves[k].c!=='-';
 const opcionesPrevias=x=>x.m.filter(k=>ataque(k)||defensa.includes(k)||k==='tailwind'||k==='trickroom');
 function preparar(e,i){
  return e.m.map((base,j)=>{
   const x={...base,i:base.i},f=e.faltas[j]||[],set=elegido4(x.s);
   for(const [dato,k] of [['objeto','i'],['habilidad','a'],['naturaleza','n'],['puntos','p']])if(f.includes(dato)&&set[k])x[k]=set[k];
   x.m=[...new Set([...x.m,...set.m,...mejores(x.s)].filter(Boolean))].slice(0,4);
   if(!x.m.some(k=>ataque(k)&&k!=='fakeout'))x.m[Math.min(x.m.length,3)]=mejores(x.s)[0]||'struggle';
   x.bando=i;x.mundo=forma(x);x.max=x.ps=stat(x.mundo,x,0);x.nuevo=true;x.cache=new Map;
   return x
  })
 }
 const vivos=i=>bandos[i].filter(x=>x.ps>0),activos=i=>vivos(i).slice(0,2);
 const velocidad=x=>velo(x,{},lado())*(viento[x.bando]?2:1);
 const antes=(a,b,tr=raro)=>tr?velocidad(b)-velocidad(a):velocidad(a)-velocidad(b);
 function danio(x,y,k){
  if(!x.cache.has(y))x.cache.set(y,{});
  const memoria=x.cache.get(y);
  if(memoria[k]===undefined){
   const r=golpe(x,y,k,{},true);
   memoria[k]=r?Math.round((r.l+r.h)/2):0
  }
  return memoria[k]
 }
 const impacto=(x,y)=>Math.min(1.2,Math.max(0,...x.m.filter(ataque).map(k=>danio(x,y,k)))/y.max);
 // Puntuar parejas por cobertura, supervivencia y ventaja de velocidad sobre los seis.
 function ventaja(p,otros,k){
  const inv=k==='trickroom'?!raro:raro;
  return p.reduce((s,x)=>s+otros.reduce((t,y)=>{
   const dif=velocidad(x)*(k==='tailwind'&&!viento[x.bando]?2:1)-velocidad(y);
   return t+Math.sign(inv?-dif:dif)
  },0),0)/otros.length
 }
 function maquina(lista,otros){
  const valor=p=>otros.reduce((s,y)=>s+Math.max(...p.map(x=>impacto(x,y)))-.5*Math.min(...p.map(x=>impacto(y,x))),0);
  let mejor=-Infinity,pareja;
  for(const [j,x] of lista.entries())for(const y of lista.slice(j+1)){
   const par=[x,y],opciones=['',...par.flatMap(z=>z.m.filter(k=>['tailwind','trickroom'].includes(k)))];
   const puntos=valor(par)+.45*Math.max(...opciones.map(k=>ventaja(par,otros,k)))+(nivel===0?Math.random():0);
   if(puntos>mejor){mejor=puntos;pareja=par}
  }
  while(pareja.length<4){
   const puntos=x=>valor([...pareja,x])+valor([x])*.35;
   pareja.push(lista.filter(x=>!pareja.includes(x)).sort((a,b)=>puntos(b)-puntos(a))[0])
  }
  return pareja
 }
 function empezar(){
  viento=[0,0];raro=0;turno=1;cronica=[];claves=[];
  const [yo,rival]=seleccion.map((j,i)=>preparar(equipos[j],i));
  bandos=[elegidos.map(j=>yo[j]),maquina(rival,yo)];
  for(const lado of bandos){
   let mega=false;
   for(const x of lado)if(x.mundo.of){
    if(mega){x.i='';delete x.formaPublicada;x.mundo=forma(x)}
    mega=true
   }
   lado.forEach(x=>x.cache.clear())
  }
  tablero()
 }


 function opciones(x){
  const rivales=activos(1-x.bando);
  const lista=x.m.flatMap(k=>{
   if(defensa.includes(k))return x.protegido?[]:[{x,k}];
   if(k==='tailwind'||k==='trickroom')return [{x,k}];
   if(!ataque(k)||k==='fakeout'&&!x.nuevo)return [];
   return D.moves[k].g?[{x,k,grupo:rivales}]:rivales.map(y=>({x,k,y}))
  });
  return lista.length?lista:rivales.map(y=>({x,k:'struggle',y}))
 }
 function decide(){
  const p=activos(1),otros=activos(0),plan=[],previsto=new Map;
  for(const x of p){
   const lista=opciones(x);
   function puntua({k,y,grupo}){
    if(nivel===0)return Math.random();
    if(defensa.includes(k))return nivel===2&&p.length>1&&x.ps<x.max*.35&&otros.some(a=>antes(a,x)>0&&impacto(a,x)*x.max>=x.ps)?.85:0;
    if(!ataque(k)){
     if(plan.some(a=>!ataque(a.k))||k==='tailwind'&&viento[1])return -1;
     return (ventaja(p,otros,k)-ventaja(p,otros))*.72
    }
    return (grupo||[y]).reduce((s,z)=>{
     const ps=z.ps-(previsto.get(z)||0),d=danio(x,z,k);
     if(ps<=0||!d)return s;
     return s+Math.min(d,ps)/z.max+(d>=ps?.7:0)+(nivel===2?.35*impacto(z,x)+(k==='fakeout'?1:0):0)
    },0)
   }
   const a=lista.map(o=>({...o,score:puntua(o)})).sort((a,b)=>b.score-a.score)[0];
   plan.push(a);
   if(nivel===2&&ataque(a.k))for(const y of a.grupo||[a.y])previsto.set(y,(previsto.get(y)||0)+danio(x,y,a.k))
  }
  return plan
 }
 const nombre=x=>(x.bando?'Rival · ':'Tú · ')+x.mundo.e;
 function aplicarCambios(cambios,log){
  for(const [sale,entra] of cambios){
   const lado=bandos[0],a=lado.indexOf(sale),b=lado.indexOf(entra);
   lado[a]=entra;lado[b]=sale;
   sale.protegido=false;entra.nuevo=true;
   log.push(nombre(sale)+' vuelve a la reserva. Entra '+entra.mundo.e+'.')
  }
 }
 function jugar(acciones){
  // La máquina elige antes del cambio. El ataque rival sigue dirigido a esa posición.
  const rivales=decide(),log=[],bloqueados=new Set,escudos=new Set;
  const cambios=new Map(acciones.filter(a=>a.entra).map(a=>[a.x,a.entra]));
  if(new Set(cambios.values()).size!==cambios.size)return;
  aplicarCambios(cambios,log);
  const presentes=[...activos(0),...activos(1)];
  for(const a of rivales){
   if(a.y)a.y=cambios.get(a.y)||a.y;
   if(a.grupo)a.grupo=a.grupo.map(y=>cambios.get(y)||y)
  }
  const cola=[...acciones.filter(a=>!a.entra),...rivales];
  for(const a of cola){
   a.prioridad=(D.moves[a.k]?.r||0)+Number(ha(a.x)==='prankster'&&!ataque(a.k));
   a.suerte=Math.random();a.x.protegido=false
  }
  // Volver a ordenar tras cada acción para aplicar Viento Afín en el mismo turno.
  while(cola.length){
   cola.sort((a,b)=>b.prioridad-a.prioridad||antes(b.x,a.x)||a.suerte-b.suerte);
   const {x,k,y,grupo}=cola.shift();
   if(!x.ps||bloqueados.has(x))continue;
   const frase=nombre(x)+' usa '+mov(k);
   if(defensa.includes(k)){escudos.add(x);x.protegido=true;log.push(frase);continue}
   if(k==='tailwind'||k==='trickroom'){
    if(k==='tailwind')viento[x.bando]=4;
    else raro=raro?0:5;
    const efecto=frase+'. '+(k==='tailwind'?'Su lado duplica la velocidad.':raro?'Ahora van primero los lentos.':'Vuelve el orden normal.');
    log.push(efecto);claves.push(efecto);continue
   }
   const destinos=grupo||[y.ps?y:presentes.find(z=>z.bando!==x.bando&&z.ps)];
   for(const z of destinos){
    if(!z?.ps)continue;
    if(escudos.has(z)){log.push(frase+'. '+z.mundo.e+' se protege.');continue}
    const d=Math.min(z.ps,danio(x,z,k));z.ps-=d;
    if(d&&k==='fakeout')bloqueados.add(z);
    const linea=frase+' contra '+z.mundo.e+' · '+d+' PS'+(!z.ps?' y lo debilita.':d&&k==='fakeout'?'. Pierde su acción.':'');
    log.push(linea);if(!z.ps)claves.push(linea)
   }
  }
  presentes.forEach(x=>x.nuevo=false);
  viento=viento.map(v=>Math.max(0,v-1));raro=Math.max(0,raro-1);
  cronica.unshift({turno,log});turno++;
  relevo(presentes,log)
 }
 function relevo(presentes,log){
  const bajas=presentes.filter(x=>!x.bando&&!x.ps);
  const reservas=vivos(0).filter(x=>!presentes.includes(x));
  if(bajas.length===1&&reservas.length===2&&vivos(1).length&&turno<=30){
   vista(`<div class="intro8"><h3>Elige el relevo</h3><p>${esc(bajas[0].mundo.e)} se ha debilitado. El relevo entra sin gastar una acción.</p></div>
   <small>Rivales en el campo · ${activos(1).map(x=>esc(x.mundo.e)).join(', ')}</small>
   <div class="par8 relevos8">${reservas.map((x,j)=>`<button data-relevo="${j}"><strong>${ver(x,42)}</strong>${vida(x)}</button>`).join('')}</div>${historia()}`);
   c.querySelectorAll('[data-relevo]').forEach((b,j)=>b.onclick=()=>{
    const entra=reservas[j];
    bandos[0]=[...presentes.filter(x=>!x.bando).map(x=>x.ps?x:entra),reservas[1-j],bajas[0]];
    log.push(nombre(entra)+' entra al campo.');tablero()
   });
   return
  }
  tablero()
 }
 function vida(x){
  const pct=Math.max(1,Math.floor(100*x.ps/x.max));
  return `<span class="vida8" data-estado="${pct<=20?'baja':pct<=50?'media':'alta'}">
   <span class="datosVida8"><b>${pct}%</b><span>${x.ps} / ${x.max} PS</span></span>
   <span class="pista8"><progress aria-label="Vida de ${esc(x.mundo.e)}" max="${x.max}" value="${x.ps}"></progress></span>
  </span>`
 }
 function mando(x,menu,reservas){
  const opciones=menu.map(({k,y,grupo},n)=>`<option value="${n}">${esc(mov(k))}${y?' → '+esc(y.mundo.e):grupo?' → Rivales':''}</option>`).join('');
  return `<label class="accion8"><select aria-label="Acción de ${esc(x.mundo.e)}">${opciones}</select><span aria-hidden="true"></span></label>
   ${reservas.length?`<span class="entra8" role="status"></span>
   <button data-cambiar aria-expanded="false" aria-label="Cambiar a ${esc(x.mundo.e)}">Cambiar</button>
   <div class="cambios8" hidden>${reservas.map((r,j)=>`<button data-reserva="${j}">${ver(r,28)}<small>${r.ps}/${r.max} PS</small></button>`).join('')}</div>`:''}`
 }
 function campo(i,menus,reservas){
  const banco=vivos(i).slice(2);
  return `<div class="campo8"><div class="cab8"><b>${i?'Rival':'Tu equipo'}</b><small>${viento[i]?'Viento Afín ×2 ('+viento[i]+') · ':''}${vivos(i).length} en pie</small></div>
  <div class="par8">${activos(i).map((x,j)=>`<article class="box combatiente8"><strong>${ver(x,48)}</strong>
   ${vida(x)}<small>Velocidad · ${velocidad(x)}</small>
   ${i?'':mando(x,menus[j],reservas)}</article>`).join('')}</div>
  <small class="reservas8">Reserva · ${banco.map(x=>`<span>${ver(x,24)}</span>`).join('')||'Ninguna'}</small></div>`
 }

 const historia=()=>cronica.map(({turno,log},i)=>`<details class="box" ${i?'':'open'}><summary>Qué pasó en el turno ${turno}</summary>${log.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`).join('');
 function tablero(){
  const a=vivos(0).length,b=vivos(1).length;
  if(!a||!b||turno>30){
   const bajas=claves.filter(t=>t.endsWith('debilita.')),control=claves.find(t=>!bajas.includes(t));
   vista(`<article class="box"><h2>${a===b?'Empate':a>b?'¡Has ganado!':'Ha ganado la máquina'}</h2>
   <p>${niveles[nivel]} · ${turno-1} turnos · En pie quedan ${a} de los tuyos y ${b} del rival.</p>
   <p>${esc(control||'Nadie usó Viento Afín ni Espacio Raro.')}</p>
   ${bajas.length?`<p>Primera baja · ${esc(bajas[0])}</p>`:''}
   ${bajas.length>1?`<p>Última baja · ${esc(bajas.at(-1))}</p>`:''}
   <p>${a>b?'Prueba otra pareja de salida y compara cuántos Pokémon conservas.':'Revisa el primer turno. Prueba a proteger al más vulnerable o a cambiar quién sale primero.'}</p></article>
   <div class="row">${boton('otra8','Repetir combate')}<button id="cambio8">Elegir otros 4</button><button id="fin8">Cambiar equipos</button><a href="#ruta">Mi ruta</a></div>${historia()}`);
   c.querySelector('#otra8').onclick=empezar;c.querySelector('#fin8').onclick=inicio;c.querySelector('#cambio8').onclick=()=>{elegidos=[];elige();c.scrollIntoView()};return
  }
  const menus=activos(0).map(opciones),reservas=vivos(0).slice(2);
  vista(`<div class="cab8"><h3>Turno ${turno} · ${niveles[nivel]}</h3><button id="salir8">Salir</button></div>
  <small>${raro?'Espacio Raro · '+raro+' turnos, lentos primero':'A igual prioridad, va primero el más rápido.'}</small>
  ${campo(1,menus,reservas)}${campo(0,menus,reservas)}
  ${boton('turno8','Jugar turno '+turno+' →')}${historia()}`);
  conectarTurno(menus,reservas)
 }
 function conectarTurno(menus,reservas){
  const controles=[...c.querySelectorAll('.accion8 select')],cambios=new Map;
  function actualiza(){
   controles.forEach((s,i)=>{
    const card=s.closest('article'),entra=cambios.get(i),boton=card.querySelector('[data-cambiar]');
    if(!boton)return;
    s.parentElement.hidden=!!entra;
    const lista=card.querySelector('.cambios8');
    boton.textContent=entra?'Cancelar':lista.hidden?'Cambiar':'Cerrar';
    boton.setAttribute('aria-expanded',String(!lista.hidden));
    boton.setAttribute('aria-label',boton.textContent+' · '+activos(0)[i].mundo.e);
    card.querySelector('.entra8').textContent=entra?'Entra '+entra.mundo.e:'';
    card.querySelectorAll('[data-reserva]').forEach((b,j)=>b.disabled=cambios.get(1-i)===reservas[j])
   })
  }
  controles.forEach((s,i)=>{
   s.onchange=()=>s.nextElementSibling.textContent=s.selectedOptions[0].text;s.onchange();
   const card=s.closest('article'),boton=card.querySelector('[data-cambiar]'),lista=card.querySelector('.cambios8');
   if(!boton)return;
   boton.onclick=()=>{
    if(cambios.delete(i)){actualiza();return}
    lista.hidden=!lista.hidden;
    actualiza()
   };
   card.querySelectorAll('[data-reserva]').forEach((b,j)=>b.onclick=()=>{
    cambios.set(i,reservas[j]);lista.hidden=true;actualiza()
   })
  });
  c.querySelector('#turno8').onclick=()=>{
   const titulares=activos(0);
   jugar(controles.map((s,i)=>cambios.has(i)?{x:titulares[i],entra:cambios.get(i)}:menus[i][s.value]))
  };
  c.querySelector('#salir8').onclick=()=>{if(confirm('¿Dejar este combate y elegir equipos de nuevo?'))inicio()}
 }
 inicio()
}
