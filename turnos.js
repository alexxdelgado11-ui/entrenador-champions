// Se agrupan las tiradas que dejan los mismos PS en ambos lados y en el muñeco.
// «fin» es lo que pasa al acabar cada turno: {lado,v:turno=>PS que gana o pierde,roba:si el otro se cura con ello}.
export function simula(max,inicio,escudo,plan,fin=[]){
 let casos=new Map(),filas=[];
 function suma(m,a,d,s,p){
  const id=(a*(max[1]+1)+d)*(escudo+1)+s;
  const previo=m.get(id);
  if(previo)previo.p+=p;
  else m.set(id,{a,d,s,p})
 }
 suma(casos,...inicio,escudo,1);
 for(const [n,turno] of plan.entries()){
  for(const [lado,ataque] of turno.entries()){
   if(!ataque)continue;
   const {grupos,drena,retro,atraviesa,contacto=0,coste:vidasfera=0}=ataque;
   for(let i=0;i<grupos.length;i++){
    const nuevos=new Map();
    for(const {a,d,s,p} of casos.values()){
     if(!a||!d){suma(nuevos,a,d,s,p);continue}
     const origen=lado?d:a,destino=lado?a:d,protege=!lado&&s&&!atraviesa;
     const tiradas=ataque.recalcula?.(origen,destino)?.[i]||grupos[i];
     for(const valor of tiradas){
      const dano=Math.min(valor,protege?s:destino);
      const parte=f=>f&&dano?Math.max(1,Math.round(dano*f)):0;
      const cura=parte(drena);
      const ultimo=i===grupos.length-1||!protege&&dano===destino;
      const coste=parte(retro)+(dano&&!protege?contacto:0)+(dano&&ultimo?vidasfera:0);
      const vida=Math.max(0,Math.min(max[lado],origen+cura)-coste);
      const queda=protege?destino:destino-dano;
      suma(nuevos,lado?queda:vida,lado?vida:queda,protege?s-dano:s,p/tiradas.length)
     }
    }
    casos=nuevos
   }
  }
  for(const {lado,v,roba} of fin){
   const nuevos=new Map(),cambio=v(n+1);
   for(const {a,d,s,p} of casos.values()){
    const ps=[a,d];
    if(a&&d){
     ps[lado]=Math.max(0,Math.min(max[lado],ps[lado]+cambio));
     if(roba)ps[1-lado]=Math.min(max[1-lado],ps[1-lado]-cambio)
    }
    suma(nuevos,...ps,s,p)
   }
   casos=nuevos
  }
  let ko=0,vivos=0,sigue=false;
  const rangos=[[Infinity,0],[Infinity,0],[Infinity,0]];
  for(const {a,d,s,p} of casos.values()){
   if(!d)ko+=p;else vivos+=p;
   if(a&&d)sigue=true;
   [a,d,s].forEach((v,i)=>{const r=rangos[i];r[0]=Math.min(v,r[0]);r[1]=Math.max(v,r[1])})
  }
  filas.push({rangos,ko:vivos?Math.min(99.999999999,ko*100):100});
  if(!sigue)break
 }
 return filas
}

// En cuántos golpes cae, dicho en una frase
export function titular(filas,turnos,{ord=String,quien=''}={}){
 const puede=filas.findIndex(f=>f.ko>0)+1,seguro=filas.findIndex(f=>f.ko===100)+1,ultima=filas.at(-1);
 if(seguro===1)return 'Cae al primer golpe.';
 if(!seguro&&!ultima.rangos[0][1])return quien+' cae antes, en el turno '+filas.length+'.';
 if(puede&&puede===seguro)return 'Aguanta '+(seguro-1)+(seguro===2?' golpe':' golpes')+' y cae al '+ord(seguro)+'.';
 if(seguro)return 'Puede caer al '+ord(puede)+' y seguro que cae al '+ord(seguro)+'.';
 if(puede)return 'Puede caer al '+ord(puede)+', pero no es seguro en '+turnos+(turnos===1?' golpe.':' golpes.');
 return turnos===1?'No cae en 1 golpe.':'No cae ni en '+turnos+' golpes.'
}

export function montar(c,{lados,seleccion,config,crear,nombre,esc,nombres,fin,activas,ord,V,alResumir}){
 const {vida,porcentaje}=Duelo;
 const max=lados.map(x=>x.max),inicio=lados.map(x=>x.ps??vida(x.max,x.hp));
 const limite=Math.floor(max[1]/4),N=nombres.map(n=>V(esc(n)));
 const opciones=(lado,i)=>{
  const k=config.plan[i][lado];
  return `<label><span>${lado?'Le responde con':'Pega con'}</span><select aria-label="${lado?'Respuesta':'Ataque'} del turno ${i+1}" data-turno="${i}" data-lado="${lado}">
  <option value="">${lado?'No responde':'El mismo golpe'}</option>
  ${lados[lado].movs.map(m=>`<option value="${esc(m)}" ${m===k?'selected':''}>${esc(nombre(m))}</option>`).join('')}</select></label>`
 };
 const paso=({rangos:[a,d,m],ko},i,x,y,s)=>{
  const queda=ko===100?'cae':ko>0?'puede caer ('+porcentaje(ko)+'). Si aguanta, le quedan como mucho '+d[1]+' PS.':d[0]===d[1]?'le quedan '+d[0]+' PS.':'le quedan entre '+d[0]+' y '+d[1]+' PS.';
  const yo=a[0]===inicio[0]&&a[1]===inicio[0]?'':!a[1]?N[0]+' cae.':a[0]===a[1]?N[0]+' se queda con '+a[0]+' PS.':N[0]+' se queda con entre '+a[0]+' y '+a[1]+' PS.';
  return `<li class="pasoPS${ko===100?' cae':''}"><p><b>Turno ${i+1}:</b> <span>${ko===100?'cae.':queda}</span></p>
  <div class="pistaPS" aria-hidden="true"><i style="width:${100*d[1]/max[1]}%"></i><b style="width:${100*d[0]/max[1]}%"></b></div>
  ${config.plan[i].some(Boolean)?`<small data-nt>${esc(x?.etiqueta||'–')}${y?' → '+esc(y.etiqueta):''}</small>`:''}
  ${yo?`<small>${yo}</small>`:''}${s?`<small>${m[1]?'Al muñeco le quedan hasta '+m[1]+' PS.':'El muñeco ya está roto.'}</small>`:''}</li>`
 };
 const explica=(x,l,s)=>{
  const yo=N[l],otro=N[1-l],mv=V(esc(x.etiqueta)),pc=f=>Math.round(f*100);
  return [x.grupos.length>1?mv+' pega '+x.grupos.length+' veces en cada turno. Aquí se suman todas.':'',
   x.seguido?mv+' se repite solo 2 o 3 turnos: no se puede elegir otro ataque.':'',
   x.drena?'Drenaje (el que pega se cura): '+yo+' recupera el '+pc(x.drena)+' % de la vida que quita.':'',
   x.lodo?'Al intentar curarse con '+mv+', '+yo+' pierde vida en vez de ganarla.':x.retro?'Retroceso (el que pega se hace daño): '+yo+' pierde el '+pc(x.retro)+' % del daño que hace.':'',
   x.coste?'Vidasfera: '+yo+' pierde '+x.coste+' PS cada turno que pega.':'',
   x.contacto?'Al tocar a '+otro+', '+yo+' pierde '+x.contacto+' PS en cada golpe.':'',
   s&&!l&&x.atraviesa?mv+' atraviesa el Sustituto y le da de lleno.':'']
 };
 function dibuja(){
  const s=config.sub?Math.min(limite,config.ps??limite):0;
  const cache=new Map();
  function ataque(k,l){
   if(!k)return null;
   const id=l+k;
   if(!cache.has(id))cache.set(id,crear(k,l));
   return cache.get(id)
  }
  config.plan.forEach(par=>par.forEach((k,l)=>{if(!lados[l].movs.includes(k))par[l]=''}));
  const plan=config.plan.map(([a,d])=>[ataque(a||seleccion,0),ataque(d,1)]),propio=config.plan.some(p=>p.some(Boolean));
  const hay=plan.some(p=>p[0]),filas=hay?simula(max,inicio,s,plan,fin):[];
  const frase=hay?titular(filas,plan.length,{ord,quien:N[0]}):'Elige un ataque que haga daño.';
  const notas=[s?'Sustituto: un muñeco que recibe los golpes en su lugar hasta que se rompe. El daño normal de arriba no lo cuenta.':'',
   ...[...cache].filter(([,x])=>x).flatMap(([id,x])=>explica(x,+id[0],s)),...fin.map(e=>e.txt)].filter(Boolean);
  alResumir?.(hay?frase:'',!propio,s);
  c.innerHTML=`<h3>Daño acumulado</h3>
  <p class="quees"><span>No es el daño de un solo golpe. Es lo que pasa si ${N[1]} recibe el mismo golpe varios turnos seguidos.</span> <span>También cuenta lo que se cura y lo que pierde por el camino. PS son los puntos de vida.</span></p>
  <div aria-live="polite"><p class="titular2">${frase}</p>
  ${hay?`<p class="empieza2"><span>Empieza con ${inicio[1]} PS.</span>${activas.length?` <span>Cuenta con:</span> ${activas.map(t=>`<span class="et">${esc(t)}</span>`).join(' ')}`:''}</p><ol class="pasos2">${filas.map((f,i)=>paso(f,i,...plan[i],s)).join('')}</ol>`:''}</div>
  ${notas.length?`<ul class="notas2">${[...new Set(notas)].map(t=>`<li>${t}</li>`).join('')}</ul>`:''}
  <div class="ajusta2"><label>Turnos<select id="nTurnos">${Array.from({length:8},(_,i)=>`<option ${i+1===plan.length?'selected':''}>${i+1}</option>`).join('')}</select></label>
  <button class="co2" id="sustituto" aria-pressed="${config.sub}">Sustituto rival</button>
  <button id="editarPlan" aria-expanded="${config.editar}">${config.editar?'Cerrar los golpes':'Cambiar los golpes'}</button>
  ${s?`<label>Vida del muñeco<input id="psSub" type="number" min="1" max="${limite}" value="${s}"></label>`:''}</div>
  ${config.editar?`<div class="secuencia"><b>T.</b><b>Pega con</b><b>Le responde con</b>${plan.map((_,i)=>`<b class="numT">${i+1}</b>${opciones(0,i)}${opciones(1,i)}`).join('')}</div>`:''}
  <small>Se supone que todo acierta y que ${N[0]} pega primero. El clima, el campo y las pantallas no se acaban. No cuenta las bayas.</small>`;
 }
 c.onclick=e=>{
  if(e.target.id==='sustituto')config.sub=!config.sub;
  else if(e.target.id==='editarPlan')config.editar=!config.editar;
  else return;
  dibuja();c.querySelector('#'+e.target.id).focus({preventScroll:true})
 };
 c.onchange=({target:t})=>{
  if(t.id==='nTurnos'){
   while(config.plan.length<+t.value)config.plan.push(['','']);
   config.plan.length=+t.value
  }else if(t.id==='psSub')config.ps=t.value&&t.validity.valid?+t.value:limite;
  else if(t.dataset.turno!==undefined)config.plan[t.dataset.turno][t.dataset.lado]=t.value;
  else return;
  const selector=t.id?'#'+t.id:`[data-turno="${t.dataset.turno}"][data-lado="${t.dataset.lado}"]`;
  dibuja();c.querySelector(selector)?.focus({preventScroll:true})
 };
 dibuja()
}
