function practicaVGC({z,M,D,TY,esc,nk,ls,eff,nomx,mov,forma,golpe,fx}){
 const glosario={
 'VGC':'Formato competitivo oficial. En dobles eliges cuatro Pokémon de tu equipo de seis y empiezas con dos.',
 'Lead · pareja inicial':'Los dos Pokémon que sacas al empezar el combate.',
 'Back · reserva':'Los dos Pokémon que guardas para entrar después.',
 'Control de velocidad':'Cambiar el orden de ataque a tu favor, por ejemplo con Viento Afín.',
 'Viento Afín':'Duplica la velocidad de tu lado durante cuatro turnos.',
 'Espacio Raro':'Durante cinco turnos, los más lentos actúan antes dentro de la misma prioridad.',
 'Prioridad':'Un movimiento con prioridad más alta se ejecuta antes aunque su usuario sea más lento.',
 'Campo o terreno':'Efecto sobre el suelo que puede cambiar el daño o proteger a los Pokémon que lo pisan.',
 'Clima':'Sol, lluvia, arena o nieve. Puede cambiar el daño o activar habilidades.',
 'STAB':'Daño extra al usar un ataque del mismo tipo que quien lo lanza.',
 'KO':'Un Pokémon se queda sin puntos de salud y ya no puede combatir.',
 'OHKO':'Dejar al rival sin vida de un solo golpe.',
 '2HKO':'Necesitas dos golpes para debilitar al rival.',
 'Tirada de daño':'Uno de los resultados posibles de un ataque. El daño puede variar aunque repitas el movimiento.',
 'PS o HP':'Puntos de salud. La vida que le queda a tu Pokémon.',
 'EVs o puntos':'Reparto de entrenamiento que mejora estadísticas. El juego y los simuladores pueden usar escalas distintas.',
 'Set':'Combinación de movimientos, objeto, habilidad, naturaleza y puntos.',
 'Naturaleza':'Puede subir una estadística y bajar otra. Algunas no cambian ninguna.',
 'Cobertura':'Llevar ataques de varios tipos para poder golpear con ventaja a más rivales.',
 'Inmunidad':'Cuando un ataque no afecta al objetivo.',
 'Redirección':'Obligar a que ciertos ataques vayan hacia un Pokémon para proteger al compañero.',
 'Doble objetivo':'Atacar al mismo rival con tus dos Pokémon en un turno.',
 'Ataque en área':'Movimiento que puede golpear a varios objetivos a la vez.',
 'Speed tie · empate':'Si dos Pokémon empatan en velocidad y prioridad, el orden puede decidirse al azar.',
 'Bo3':'Serie al mejor de tres. Gana quien se lleva dos partidas.',
 'Ladder o ranked':'Partidas clasificatorias en las que subes o bajas de posición.',
 'Regulación':'Normas que indican qué Pokémon puedes usar durante un periodo.',
 'Meta':'Los equipos y estrategias habituales en la competición.',
 'Flinch · retroceso':'El Pokémon pierde su acción si todavía no se había movido ese turno.',
 'Pivotar':'Cambiar de Pokémon para conseguir una posición mejor.',
 'Buff y debuff':'Aumentar o reducir una estadística durante el combate.'
 };
 const modos=['Tipos','Velocidad','Habilidades','Daño','Objetos','Movimientos'];
 const clave='practica-'+M.reg,puntos=ls.g(clave,{racha:0,aciertos:0,total:0});
 const lista=D.mons.filter(m=>!m.of&&!m.bo&&m.m.length);
 const sets=M.equipos.flatMap(e=>e.m.filter((x,i)=>e.faltas[i]?.length===0&&x.m.some(Boolean)));
 const azar=a=>a[Math.floor(Math.random()*a.length)];
 function mezcla(a){
  const copia=[...a];
  for(let i=copia.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copia[i],copia[j]]=[copia[j],copia[i]]}
  return copia
 }
 function pregunta(modo){
  const m=azar(lista),n=azar(lista);
  if(modo===0){
   const t=azar(Object.keys(TY)),r=eff(t,m.t);
   const nombre=v=>v===0?'Inmune':v>1?'Supereficaz':v<1?'Poco eficaz':'Daño normal';
   return [`¿Cómo afecta un ataque de ${TY[t][0]} a ${m.e} solo por tipos?`,nombre(r),['Inmune','Supereficaz','Poco eficaz','Daño normal'],`${m.e} es ${m.t.map(t=>TY[t][0]).join(' y ')}. Multiplicador ×${r}.`]
  }
  if(modo===1){
   if(m.b[5]===n.b[5]||m.e===n.e)return;
   return ['¿Quién se mueve antes con la misma prioridad, sin puntos, naturaleza neutra y sin otros efectos?',m.b[5]>n.b[5]?m.e:n.e,[m.e,n.e],`Velocidad base de ${m.e} · ${m.b[5]}. De ${n.e} · ${n.b[5]}.`]
  }
  if(modo===2||modo===4){
   const a=modo===2?D.abil:D.items;
   const keys=modo===2?m.a:sets.map(x=>x.i);
   const k=azar(keys),v=a[k];if(!v?.d)return;
   const resto=mezcla([...new Set((modo===2?lista.flatMap(x=>x.a):keys).map(i=>a[i]?.d).filter(d=>d&&d!==v.d))]).slice(0,2);
   return [`¿Qué hace ${v.e}?`,v.d,[v.d,...resto],`${v.e} · ${v.d}`]
  }
  if(modo===3){
   if(!sets.length)return;
   const x=azar(sets),y=azar(sets),k=azar(x.m),g=golpe(x,y,k);
   if(!g||!Number.isFinite(g.hi)||x.s===y.s)return;
   const r=g.hi<50?'Menos del 50 %':g.hi<100?'Del 50 % a menos del 100 %':'100 % o más';
   const info=u=>`${nomx(u)} · ${D.items[u.i]?.e||'Sin objeto'} · ${D.abil[forma(u).of?forma(u).a[0]:u.a]?.e||''} · ${u.n} · ${u.p.join('/')}`;
   return [`¿Qué daño máximo hace ${nomx(x)} con ${mov(k)} a ${nomx(y)} en dobles?`,r,['Menos del 50 %','Del 50 % a menos del 100 %','100 % o más'],`${g.l}–${g.h} de ${g.ps} PS (${g.lo.toFixed(1)}–${g.hi.toFixed(1)} %).`,`${fx(x,54)} ${fx(y,54)}<small>Sin clima ni ayudas. Puntos en orden PS, Ataque, Defensa, At. Esp., Def. Esp. y Velocidad.</small><small>${esc(info(x))}</small><small>${esc(info(y))}</small>`]
  }
  const k=azar(m.m),otros=mezcla(lista.flatMap(x=>x.m.slice(0,2)).filter(i=>!m.m.includes(i)));
  const ok=mov(D.mk[k]),op=[...new Set(otros.map(i=>mov(D.mk[i])))].filter(v=>v!==ok).slice(0,2);
  if(!op.length)return;
  return [`¿Qué movimiento puede aprender ${m.e}?`,ok,[ok,...op],`${m.e} puede aprender ${ok} en ${M.reg}.`]
 }
 z.innerHTML=`<div class="intro7"><h2>Aprende jugando</h2><p>Regulación ${esc(M.reg)} · Tu progreso se guarda en este navegador.</p></div>
 <div class="grid7"><div class="box pasos7"><div class="row"><label class="x">Practica<select id="modo7">${modos.map(m=>`<option>${m}</option>`).join('')}</select></label><b id="puntos7"></b></div><div id="test7"></div></div>
 <div class="box pasos7"><h3>Diccionario VGC</h3><label>Busca una palabra<input type="search" id="termino7" placeholder="Lead, campo, clima…"></label><dl id="def7"></dl></div></div>`;
 const get=id=>z.querySelector('#'+id+'7');
 const marca=()=>get('puntos').textContent=`Racha ${puntos.racha} · ${puntos.aciertos}/${puntos.total} aciertos`;
 let anterior='';
 function ronda(){
  const c=get('test'),modo=get('modo').selectedIndex;
  let p;
  for(let i=0;i<30;i++){p=pregunta(modo);if(p&&p[0]+p[1]+p[2]!==anterior)break}
  if(!p){c.textContent='Pendiente de datos para este modo.';return}
  anterior=p[0]+p[1]+p[2];
  const [titulo,ok,opciones,explica,detalle='']=p,orden=mezcla(opciones);
  c.innerHTML=`<h3>${esc(titulo)}</h3>${detalle}<div class="respuestas7">${orden.map(o=>`<button>${esc(o)}</button>`).join('')}</div><p role="status"></p><button class="go" hidden>Siguiente pregunta</button>`;
  const botones=c.querySelectorAll('.respuestas7 button'),sig=c.querySelector('.go');
  botones.forEach((b,i)=>b.onclick=()=>{
   if(b.disabled)return;
   const acierto=orden[i]===ok;
   puntos.total++;puntos.racha=acierto?puntos.racha+1:0;if(acierto)puntos.aciertos++;
   ls.s(clave,puntos);marca();
   botones.forEach((v,j)=>{v.disabled=true;if(orden[j]===ok)v.classList.add('correcta7')});
   c.querySelector('p').textContent=(acierto?'¡Acierto! ':'Respuesta correcta · '+ok+'. ')+explica;
   sig.hidden=false;sig.onclick=ronda
  })
 }
 function filtra(){
  const q=nk(get('termino').value).trim();
  get('def').innerHTML=Object.entries(glosario).filter(([a,b])=>nk(a,b).includes(q)).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')||'<dd>Sin coincidencias. Prueba otra palabra.</dd>'
 }
 get('termino').oninput=filtra;get('modo').onchange=ronda;marca();ronda();filtra()
}
