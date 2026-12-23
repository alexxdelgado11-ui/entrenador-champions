// Tablas · Probabilidades: la precisión de tu equipo, cuentas con varias probabilidades y las reglas de azar de Champions.
// Los valores fijos son los del motor de Combates (reglas de Champions de Showdown): sueño, parálisis, congelación, confusión y críticos.
const Azar=(()=>{
 const CLIMA=[['','Sin clima'],['sol','Sol'],['lluvia','Lluvia'],['nieve','Nieve']];
 // Precisión real de un movimiento, de 0 a 1. null si no puede fallar. Los de un golpe no cambian con nada
 function precision(k,m,{habilidad='',objeto='',clima='',tipos=[]}={}){
  if(!m||!m.q||habilidad==='noguard')return null;
  if(/^(thunder|hurricane)$/.test(k)){if(clima==='lluvia')return null}
  if(k==='blizzard'&&clima==='nieve'||k==='toxic'&&tipos.includes('Poison'))return null;
  let q=/^(thunder|hurricane)$/.test(k)&&clima==='sol'?50:m.q;
  if(/^(fissure|horndrill|sheercold|guillotine)$/.test(k))return q/100;
  // El juego junta los aumentos en fracciones de 4096 y redondea así
  let f=4096;const por=n=>f=f*n+2048>>12;
  if(habilidad==='compoundeyes')por(5325);if(habilidad==='victorystar')por(4506);if(habilidad==='hustle'&&m.c==='P')por(3277);if(objeto==='widelens')por(4505);
  return Math.min(1,Math.trunc((q*f+2047)/4096)/100)
 }
 const todas=L=>L.reduce((a,p)=>a*p,1),alguna=L=>1-L.reduce((a,p)=>a*(1-p),1),repite=(p,n)=>Array(n).fill(p);
 const pct=p=>p>0&&p<.0005?'<0,1\u00a0%':(100*p).toLocaleString('es-ES',{maximumFractionDigits:1})+'\u00a0%';
 const tabla=(cab,filas)=>`<table class="tAz"><thead><tr>${cab.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${filas.map(f=>`<tr>${f.map((c,i)=>i?`<td data-nt>${typeof c==='number'?pct(c):c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
 const caja=(t,x,nota='')=>`<section class="box"><h3>${t}</h3>${x}${nota?`<small>${nota}</small>`:''}</section>`;
 const turno=n=>n===1?'1 turno':n+' turnos';

 function pinta(c,K){
  const {U,D,cur,forma,ha,esc,mov,fx,nomx}=K,E=U.azar??={clima:'',l:[90,85,'',''],modo:'todas'},eq=cur()?.mons||[];
  const filas=eq.flatMap(x=>x.m.filter(k=>k&&D.moves[k].q).map(k=>({x,k,p:precision(k,D.moves[k],{habilidad:ha(x),objeto:x.i,clima:E.clima,tipos:forma(x).t})}))),riesgo=filas.filter(f=>f.p!==null&&f.p<1).sort((a,b)=>a.p-b.p),media=filas.length?filas.reduce((a,f)=>a+(f.p??1),0)/filas.length:null;
  const crit=[1,2,3,4,5].map(n=>[turno(n),alguna(repite(1/24,n)),alguna(repite(1/24,n*2)),alguna(repite(1/24,n*4))]);
  c.innerHTML=`<div><h2>Probabilidades</h2><p>Cuánto depende tu equipo de la suerte y las reglas de azar de Champions.</p></div>
  <section class="box"><h3>La precisión de tu equipo</h3>${filas.length?`<p class="mediaAz"><b data-nt>${pct(media)}</b> <span>de acierto medio entre todos tus movimientos.</span></p>
  <label>Clima<select id="az-c">${CLIMA.map(([k,t])=>`<option value="${k}"${E.clima===k?' selected':''}>${t}</option>`).join('')}</select></label>
  ${riesgo.length?`<table class="tAz equipoAz"><thead><tr><th>Movimiento</th><th>Acierta</th><th>2 seguidos</th><th>Falla alguno de 3</th></tr></thead><tbody>${riesgo.map(({x,k,p})=>`<tr><th scope="row" data-nt><span class="monAz">${fx(x,30)}<span>${esc(mov(k))}<small>${esc(nomx(x))}</small></span></span></th><td data-nt>${pct(p)}</td><td data-nt>${pct(p*p)}</td><td data-nt>${pct(1-p**3)}</td></tr>`).join('')}</tbody></table>`:'<p>Ninguno de tus movimientos puede fallar.</p>'}
  <small>Cuenta la habilidad, la Lupa y el clima. No cuenta subidas de evasión.</small>`:'<p>Crea o elige un equipo para ver qué movimientos pueden fallar.</p><button id="az-e">Ir a mi equipo</button>'}</section>
  <section class="box"><h3>Junta varias probabilidades</h3><p>Por ejemplo: acertar dos ataques seguidos, o que falle al menos uno.</p>
  <div class="numsAz">${E.l.map((v,i)=>`<label>${i+1}<span><input type="number" min="0" max="100" step="any" inputmode="decimal" data-az="${i}" value="${v}" aria-label="Probabilidad ${i+1}"> %</span></label>`).join('')}</div>
  <div class="seg" role="group" aria-label="Qué quieres saber">${[['todas','Que pasen todas'],['alguna','Que pase al menos una']].map(([k,t])=>`<button data-azm="${k}" aria-pressed="${E.modo===k}">${t}</button>`).join('')}</div><p class="mediaAz" role="status"><b id="az-r" data-nt></b></p></section>
  <div class="gridAz">
  ${caja('Golpe crítico',tabla(['En','Un ataque por turno','Dos por turno','Los cuatro'],crit),'Un ataque normal tiene 1 entre 24. Los de crítico alto, 1 entre 8.')}
  ${caja('Protección seguida',tabla(['Seguidas','Esta sale','Salen todas'],[1,2,3,4].map(n=>[n,1/3**(n-1),todas(Array.from({length:n},(_,i)=>1/3**i))])),'También cuenta con Aguante, Vasta Guardia y parecidos.')}
  ${caja('Dormido',tabla(['','Sigue dormido','Se despierta'],[['Primer turno',1,0],['Segundo turno',2/3,1/3],['Tercer turno',0,1]]),'Se despierta y ataca en ese mismo turno.')}
  ${caja('Paralizado',tabla(['En','Pierde alguno','Ataca en todos'],[1,2,3,4].map(n=>[turno(n),alguna(repite(1/8,n)),(7/8)**n])),'Cada turno tiene 1 entre 8 de no moverse. Su velocidad baja a la mitad.')}
  ${caja('Congelado',tabla(['','Sigue congelado','Ya se ha librado'],[['Primer turno',.75,.25],['Segundo turno',.5625,.4375],['Tercer turno',0,1]]),'En el tercer turno se descongela seguro.')}
  ${caja('Confuso',tabla(['','Sigue confuso','Ya se ha librado'],[1,2,3,4,5].map(n=>[['Primer turno','Segundo turno','Tercer turno','Cuarto turno','Quinto turno'][n-1],1-(n-1)/4,(n-1)/4])),'Mientras dura, cada turno tiene un 33 % de golpearse.')}
  ${caja('De 2 a 5 golpes',tabla(['Golpes','Justo esos','Esos o más'],[[2,.35,1],[3,.35,.65],[4,.15,.3],[5,.15,.15]]),'Encadenado siempre da 5.')}
  </div>`;
  const cuenta=()=>{const L=E.l.filter(v=>v!==''&&Number.isFinite(+v)).map(v=>Math.max(0,Math.min(100,+v))/100);c.querySelector('#az-r').textContent=L.length?pct((E.modo==='todas'?todas:alguna)(L)):'—'};
  cuenta();
  for(const i of c.querySelectorAll('[data-az]'))i.oninput=()=>{E.l[i.dataset.az]=i.value;cuenta()};
  for(const b of c.querySelectorAll('[data-azm]'))b.onclick=()=>{E.modo=b.dataset.azm;for(const q of c.querySelectorAll('[data-azm]'))q.setAttribute('aria-pressed',q===b);cuenta()};
  const cl=c.querySelector('#az-c');if(cl)cl.onchange=()=>{E.clima=cl.value;pinta(c,K);c.querySelector('#az-c').focus({preventScroll:true})};
  const e=c.querySelector('#az-e');if(e)e.onclick=()=>K.ir('equipo')
 }
 // Puntos de velocidad que le faltan a uno tuyo para ir antes que «meta». stat(p) es su velocidad con p puntos. En Espacio Raro gana el más lento
 function puntosPara(stat,meta,raro=false){
  if(raro){for(let p=32;p>=0;p--)if(stat(p)<meta)return p;return null}
  for(let p=0;p<=32;p++)if(stat(p)>meta)return p;return null
 }
 return {pinta,precision,todas,alguna,pct,puntosPara}
})();
globalThis.Azar=Azar;
