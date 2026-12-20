// Se agrupan las tiradas que dejan los mismos PS en ambos lados y en el muñeco.
export function simula(max,inicio,escudo,plan){
 let casos=new Map(),filas=[];
 function suma(m,a,d,s,p){
  const id=(a*(max[1]+1)+d)*(escudo+1)+s;
  const previo=m.get(id);
  if(previo)previo.p+=p;
  else m.set(id,{a,d,s,p})
 }
 suma(casos,...inicio,escudo,1);
 for(const turno of plan){
  for(const [lado,ataque] of turno.entries()){
   if(!ataque)continue;
   const {grupos,drena,retro,atraviesa,contacto=0}=ataque;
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
      const coste=parte(retro)+(dano&&!protege?contacto:0);
      const vida=Math.max(0,Math.min(max[lado],origen+cura)-coste);
      const queda=protege?destino:destino-dano;
      suma(nuevos,lado?queda:vida,lado?vida:queda,protege?s-dano:s,p/tiradas.length)
     }
    }
    casos=nuevos
   }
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

export function montar(c,{lados,seleccion,config,crear,nombre,esc}){
 const {vida,porcentaje}=Duelo;
 const max=lados.map(x=>x.max),inicio=lados.map(x=>vida(x.max,x.hp));
 const limite=Math.floor(max[1]/4);
 const rango=([a,b])=>a===b?a:a+'–'+b;
 const opciones=(lado,i)=>{
  const lista=lados[lado].movs;
  const k=config.plan[i][lado];
  return `<label><span>${lado?'Responde':'Atacas'}</span><select aria-label="${lado?'Respuesta':'Ataque'} del turno ${i+1}" data-turno="${i}" data-lado="${lado}">
  <option value="">${lado?'Sin respuesta':'Repetir'}</option>
  ${lista.map(m=>`<option value="${esc(m)}" ${m===k?'selected':''}>${esc(nombre(m))}</option>`).join('')}</select></label>`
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
  const plan=config.plan.map(([a,d])=>[ataque(a||seleccion,0),ataque(d,1)]);
  const filas=simula(max,inicio,s,plan);
  const efectos=[...cache.values()].filter(Boolean).map(x=>[x.etiqueta,x.grupos.length>1?x.grupos.length+' impactos':'',x.drena?'drenaje':'',x.retro?'retroceso':'',x.contacto?'daño por contacto':'',s&&x.atraviesa?'ignora Sustituto':''].filter(Boolean)).filter(x=>x.length>1);
  c.innerHTML=`<div class="row"><h3 class="x">Daño acumulado</h3><label>Turnos<select id="nTurnos">${Array.from({length:8},(_,i)=>`<option ${i+1===plan.length?'selected':''}>${i+1}</option>`).join('')}</select></label></div>
  <div class="row"><button id="sustituto" aria-pressed="${config.sub}">Sustituto rival${s?' ✓':''}</button>
  ${s?`<label>PS del sustituto<input id="psSub" type="number" min="1" max="${limite}" value="${s}"></label>`:''}
  <button id="editarPlan" aria-expanded="${config.editar}">${config.editar?'Cerrar secuencia':'Elegir ataques'}</button></div>
  ${s?'<small>El resumen superior es sin Sustituto. En la secuencia ya está creado. Ajusta la vida del rival al valor actual.</small>':''}
  ${config.editar?`<small>«Repetir» usa el movimiento elegido arriba en cada turno.</small><div class="secuencia"><b>T.</b><b>Atacas</b><b>Responde</b>${plan.map((_,i)=>`<b class="numT">${i+1}</b>${opciones(0,i)}${opciones(1,i)}`).join('')}</div>`:''}
  <div aria-live="polite">${filas.map(({rangos:[a,d,m],ko},i)=>{
   const [x,y]=plan[i];
   return `<div class="pasoPS"><div class="row"><b class="x">${i+1} · ${esc(x?.etiqueta||'Sin ataque')}${y?' → '+esc(y.etiqueta):''}</b><strong>KO ${porcentaje(ko)}</strong></div>
   <div class="pistaPS"><i style="width:${100*d[1]/max[1]}%"></i><b style="width:${100*d[0]/max[1]}%"></b></div>
   <small>${inicio[1]<d[1]?'Cambio rival '+rango([d[0]-inicio[1],d[1]-inicio[1]]):'Daño neto '+rango([inicio[1]-d[1],inicio[1]-d[0]])} · Rival ${rango(d)}&nbsp;PS · Tú ${rango(a)}&nbsp;PS${s?' · Sustituto '+(m[1]?rango(m)+' PS':'roto'):''}</small></div>`
  }).join('')}</div>
  ${efectos.length?`<small>${efectos.map(x=>esc(x.join(' · '))).join('<br>')}</small>`:''}
  <small>KO del rival hasta cada turno si todo acierta. Atacas primero. Al caer uno, se detiene el combate. Campo y estadísticas fijos, sin efectos de fin de turno.</small>`;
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
