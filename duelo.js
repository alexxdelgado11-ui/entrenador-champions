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
 // Se agrupan las tiradas que dejan los mismos PS en ambos lados y en el muñeco.
 // «fin» es lo que pasa al acabar cada turno: {lado,v:turno=>PS que gana o pierde,roba:si el otro se cura con ello}.
 // «objetos» es lo que salva a cada lado: {banda,cinta:1 de cada 10 golpes mortales,robusto,baya:PS que cura al quedarse en la mitad o menos}. «g» recuerda quién ya no tiene objeto (1 y 2) y a quién le ha servido (4 y 8).
 function simula(max,inicio,escudo,plan,fin=[],objetos=[{},{}]){
  let casos=new Map(),filas=[];
  function suma(m,a,d,s,p,g){
   const id=((a*(max[1]+1)+d)*(escudo+1)+s)*16+g;
   const previo=m.get(id);
   if(previo)previo.p+=p;
   else m.set(id,{a,d,s,p,g})
  }
  // Guarda el caso después de que cada uno se coma su Baya, si le toca
  function come(m,a,d,s,p,g){
   const ps=[a,d];
   objetos.forEach((o,l)=>{if(o.baya&&!(g&1<<l)&&ps[l]>0&&ps[l]*2<=max[l]){ps[l]=Math.min(max[l],ps[l]+o.baya);g|=5<<l}});
   suma(m,...ps,s,p,g)
  }
  suma(casos,...inicio,escudo,1,0);
  for(const [n,turno] of plan.entries()){
   for(const [lado,ataque] of turno.entries()){
    if(!ataque)continue;
    const {grupos,drena,retro,atraviesa,contacto=0,coste:vidasfera=0}=ataque;
    for(let i=0;i<grupos.length;i++){
     const nuevos=new Map();
     for(const {a,d,s,p,g} of casos.values()){
      if(!a||!d){suma(nuevos,a,d,s,p,g);continue}
      const origen=lado?d:a,destino=lado?a:d,protege=!lado&&s&&!atraviesa;
      const tiradas=ataque.recalcula?.(origen,destino,!!(g&1<<lado),!!(g&2>>lado))?.[i]||grupos[i],suyo=objetos[1-lado],bit=2>>lado;
      for(const valor of tiradas){
       // La Cinta Aguante parte el caso en dos: el que salva (1 de cada 10) y el que no
       const mortal=Math.min(valor,protege?s:destino),salva=!protege&&suyo.cinta&&!(g&bit)&&valor>=destino&&!(suyo.robusto&&!ataque.perfora&&destino===max[1-lado]);
       for(const [golpe,parteP,usa] of salva?[[mortal,.9,0],[destino-1,.1,bit*4]]:[[mortal,1,0]]){
       let dano=golpe,q=g|usa;
       if(!protege&&destino===max[1-lado]&&valor>=destino){
        if(suyo.robusto&&!ataque.perfora)dano=destino-1;
        else if(suyo.banda&&!(q&bit)){dano=destino-1;q|=bit*5}
       }
       // Desarme y compañía quitan el objeto antes de que la Baya haga efecto; la que frena el daño se gasta al recibirlo
       if(!protege&&dano){if(ataque.gasta&&!(q&bit))q|=bit*5;if(ataque.quita)q|=bit}
       const parte=f=>f&&dano?Math.max(1,Math.round(dano*f)):0;
       const cura=parte(drena);
       const ultimo=i===grupos.length-1||!protege&&dano===destino;
       const coste=parte(retro)+(dano&&!protege?contacto:0)+(dano&&ultimo?vidasfera:0);
       const vida=Math.max(0,Math.min(max[lado],origen+cura)-coste);
       const queda=protege?destino:destino-dano;
       come(nuevos,lado?queda:vida,lado?vida:queda,protege?s-dano:s,p*parteP/tiradas.length,q)
       }
      }
     }
     casos=nuevos
    }
   }
   // Cómo queda justo tras los golpes, antes del final del turno
   const tras=fin.length?mide(casos):null;
   for(const {lado,v,roba} of fin){
    const nuevos=new Map(),cambio=v(n+1);
    for(const {a,d,s,p,g} of casos.values()){
     const ps=[a,d];
     if(a&&d){
      ps[lado]=Math.max(0,Math.min(max[lado],ps[lado]+cambio));
      if(roba)ps[1-lado]=Math.min(max[1-lado],ps[1-lado]-cambio)
     }
     come(nuevos,...ps,s,p,g)
    }
    casos=nuevos
   }
   const {sigue,...fila}=mide(casos);
   filas.push({...fila,tras:tras||fila});
   if(!sigue)break
  }
  return filas
 }
 function mide(casos){
  let ko=0,vivos=0,sigue=false;const uso=[0,0];
  const rangos=[[Infinity,0],[Infinity,0],[Infinity,0]];
  for(const {a,d,s,p,g} of casos.values()){
   if(g&4)uso[0]+=p;if(g&8)uso[1]+=p;
   if(!d)ko+=p;else vivos+=p;
   if(a&&d)sigue=true;
   [a,d,s].forEach((v,i)=>{const r=rangos[i];r[0]=Math.min(v,r[0]);r[1]=Math.max(v,r[1])})
  }
  return {rangos,uso,sigue,ko:vivos?Math.min(99.999999999,ko*100):100}
 }
 // Resumen de repetir unos golpes: en cuántos puede caer, en cuántos cae seguro y cómo queda tras el primero (o tras los dos, en «2 contra 1»).
 // «prob», «iz» y «de» son justo tras el golpe; «puede» y «seguro» y los de «fin» cuentan también el final del turno
 function cuenta(filas,fila=0){
  const u=filas[Math.min(fila,filas.length-1)],f=u.tras,n=x=>filas.findIndex(x)+1||99;
  return {prob:f.ko,iz:f.rangos[1][0],de:f.rangos[1][1],uso:f.uso[1],fin:{prob:u.ko,iz:u.rangos[1][0],de:u.rangos[1][1]},puede:n(x=>x.ko>0),seguro:n(x=>x.ko===100)}
 }
 const porcentaje=n=>{
  if(n===null)return 'Pendiente'
  const lang=typeof document==='undefined'?'es-ES':document.documentElement.lang
  const fmt=x=>x.toLocaleString(lang,{maximumFractionDigits:2})
  return (n>0&&n<0.01?'<'+fmt(0.01):n<100&&n>99.99?'>'+fmt(99.99):fmt(n))+(['ja','en','ko','zh-TW'].includes(lang)?'%':' %')
 } 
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
 return {vida,posibles,exactos,simula,cuenta,tiradas,probabilidad,porcentaje,resumen,pregunta}
})();
globalThis.Duelo=Duelo;
