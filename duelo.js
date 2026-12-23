// Daño en PS. Cada impacto de un movimiento múltiple tiene su propia tirada.
const Duelo=(()=>{
 const vida=(max,p)=>Math.max(1,Math.floor(max*p/100));
 function tiradas(d){
  if(typeof d==='number')return [[d]];
  if(!Array.isArray(d)||!d.length)return [];
  if(Array.isArray(d[0]))return d;
  return d.length===16?[d]:d.map(n=>[n])
 }
 function probabilidad(r,ps){
  if(!r)return null;
  if(r.h<ps)return 0;
  if(r.l>=ps)return 100;
  const grupos=tiradas(r.danio);
  if(!grupos.length)return null;
  let casos=new Map([[0,1]]);
  for(const grupo of grupos){
   const suma=new Map();
   for(const [d,n] of casos)for(const v of grupo){
    const k=Math.min(ps,d+v);
    suma.set(k,(suma.get(k)||0)+n/grupo.length)
   }
   casos=suma
  }
  return (casos.get(ps)||0)*100
 }
 // Los PS que el juego enseña con ese porcentaje: redondea hacia abajo y nunca pone 0 a uno que sigue en pie
 const posibles=(max,p)=>{
  if(p>=100)return [max];
  const L=[];for(let n=1;n<max;n++)if(Math.max(1,Math.floor(100*n/max))===p)L.push(n);
  return L.length?L:[vida(max,p)]
 };
 // El elegido si sigue siendo posible. Si no, el más alto: así no promete un KO que puede fallar
 const exactos=(max,p,elegido)=>{const L=posibles(max,p);return L.includes(elegido)?elegido:L.at(-1)};
 // Dos golpes seguidos. «segundo(ps)» da el segundo cuando al que recibe le quedan esos PS
 function dos(uno,segundo,ps){
  if(!uno)return null;
  let casos=new Map([[0,1]]);
  for(const g of tiradas(uno.danio)){const suma=new Map();for(const [d,n] of casos)for(const v of g)suma.set(d+v,(suma.get(d+v)||0)+n/g.length);casos=suma}
  let l=Infinity,h=0,ko=0;
  for(const [d,n] of casos){
   const queda=ps-d,r=segundo(Math.max(1,queda));if(!r)return null;
   l=Math.min(l,d+r.l);h=Math.max(h,d+r.h);ko+=n*(queda<=0?100:probabilidad(r,queda))
  }
  return {l,h,prob:l>=ps?100:h<ps?0:ko}
 }
 const porcentaje=n=>n===null?'Pendiente':(n>0&&n<0.01?'<0,01':n<100&&n>99.99?'>99,99':n.toLocaleString('es-ES',{maximumFractionDigits:2}))+' %';
 function resumen(r,hp,estado){
  if(estado)return 'Es un movimiento de estado. No causa daño directo.';
  if(!r)return 'No hay cálculo disponible para este ataque.';
  const ps=vida(r.ps,hp),p=probabilidad(r,ps);
  if(!r.h)return 'No le hace daño.';
  if(r.l>=ps)return 'Lo tumba de un golpe seguro.';
  if(r.h<ps)return 'Aguanta el golpe. Le quedan al menos '+(ps-r.h)+' PS.';
  return 'Puede tumbarlo de un golpe'+(p===null?'.':' ('+porcentaje(p)+').')
 }
 const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
 function distancia(a,b){
  const d=Array.from({length:a.length+1},(_,i)=>[i]);
  for(let j=0;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
   d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+Number(a[i-1]!==b[j-1]));
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)
  }
  return d[a.length][b.length]
 }
 function identificar(texto,lista){
  const s=normal(texto);if(!s||s.length>36)return null;
  let mejor=s.length>=8?2:s.length>=4?1:0,elegido=null;
  for(const m of lista)for(const nombre of [m.n,m.e,m.es].filter(x=>typeof x==='string')){
   const t=normal(nombre);if(!t||Math.abs(t.length-s.length)>mejor)continue;
   if(s===t)return m;
   const n=distancia(s,t);
   if(n<mejor){mejor=n;elegido=m}
   else if(n===mejor&&elegido!==m){if(elegido===null)elegido=m;else elegido=false}
  }
  return elegido||null
 }
 function pregunta(texto,lista){
  const partes=texto.toLowerCase().replace(/[¿?¡!,.:]/g,' ').trim().replace(/^puede\s+/,'').split(/\s+(?:(?:puede\s+)?(?:tumbar?|mata(?:r)?|vence(?:r)?|derrota(?:r)?|debilita(?:r)?|tira(?:r)?|hace ko|gana)(?:\s+de un golpe)?(?:\s+a)?|vs|contra)\s+/);
  if(partes.length!==2)return null;
  return partes.map(p=>identificar(p.replace(/\s+de un golpe$/,'').trim(),lista))
 }
 return {vida,posibles,exactos,dos,tiradas,probabilidad,porcentaje,resumen,pregunta}
})();
