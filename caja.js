// Mi caja: los Pokémon guardados en 34 cajas de 30 huecos. Aquí está lo que se guarda (Caja) y la ventana (CajaVista).
// Todo va en una sola clave, «ec-miCaja», que no lleva el nombre de la regulación: al cambiar de regulación la caja sigue entera.
// Un Pokémon que no está en los datos del momento se queda en su hueco como «no disponible». Nunca se borra solo.
const Caja=(()=>{
 const TAM=30,MIN=34,CLAVE='miCaja';
 let K=null,D=null,falla=false;
 const copia=x=>JSON.parse(JSON.stringify(x));
 // h: huecos en orden, null si está vacío. Cada uno es {x, t}: x es el set, o solo {s} si se guardó sin set; t es cuándo se guardó.
 // c: lo propio de cada caja, por su número: nombre (n) y fondo (f).
 const vacia=()=>({v:1,reg:K.reg(),h:[],c:{}});
 const esSet=x=>Array.isArray(x?.m)&&Array.isArray(x?.p);
 const vale=x=>!!x&&typeof x==='object'&&typeof x.s==='string'&&!!x.s;

 // ---------- De las claves antiguas (una por regulación) a la nueva ----------
 // Las antiguas no se tocan: siguen ahí por si hacen falta.
 function pasaAntigua(){
  const d=vacia(),R={};
  try{for(let i=0;i<localStorage.length;i++){const m=/^ec-creador-(.+)-(caja|setsCaja)$/.exec(localStorage.key(i));if(m){const l=K.ls.g('creador-'+m[1]+'-'+m[2],[]);if(Array.isArray(l)&&l.length)R[m[1]]=1}}}catch{}
  const reg=R[K.reg()]?K.reg():Object.keys(R).sort().pop();
  if(!reg)return d;
  const lee=k=>{const l=K.ls.g('creador-'+reg+'-'+k,[]);return Array.isArray(l)?l:[]};
  const sets=lee('setsCaja').filter(vale),especies=[...new Set(lee('caja').filter(s=>typeof s==='string'&&s))],P_=new Map();
  for(const s of especies)if(!sets.some(x=>x.s===s))P_.set(s,{x:{s},t:0});
  // También entran los sets cuya especie no estaba apuntada: son los que se perdían al cambiar de Pokémon.
  sets.forEach((x,i)=>{const k=JSON.stringify(x);if(!P_.has(k))P_.set(k,{x,t:sets.length-i})});
  lee('ordenCaja').forEach((k,i)=>{if(P_.has(k)){d.h[i]=P_.get(k);P_.delete(k)}});
  for(const h of P_.values())d.h[libre(d.h)]=h;
  d.h=Array.from(d.h,h=>h||null);
  return d
 }
 function carga(){
  if(D)return D;
  const t=K.ls.crudo(CLAVE);
  if(t!=null){
   try{const d=JSON.parse(t);if(Array.isArray(d?.h))D={...vacia(),...d,h:d.h.map(h=>vale(h?.x)?h:null),c:d.c&&typeof d.c==='object'?d.c:{}}}catch{}
   if(D)return D;
   // No se puede leer: se aparta entera antes de empezar otra.
   try{K.ls.pon(CLAVE+'-rota',t)}catch{}
  }
  D=pasaAntigua();
  if(D.h.some(Boolean))guarda();
  return D
 }
 // Devuelve si se ha guardado. Si no, los cambios siguen en esta pestaña y la ventana lo avisa.
 function guarda(){
  while(D.h.length&&!D.h.at(-1))D.h.pop();
  if(D.reg!==K.reg()){
   // Primera vez que se guarda con otra regulación: queda una copia de cómo estaba.
   const antes=K.ls.crudo(CLAVE);
   if(antes!=null)try{K.ls.pon(CLAVE+'-'+D.reg,antes)}catch{}
   D.reg=K.reg()
  }
  try{K.ls.pon(CLAVE,JSON.stringify(D));falla=false}catch{falla=true}
  return !falla
 }
 const libre=(h,i=0)=>{while(h[i])i++;return i};

 // ---------- Lo que usa el resto de la página ----------
 const hay=s=>Object.hasOwn(K.P,s)&&!K.P[s].of&&!K.P[s].bo&&!K.prohibido(s);
 const especies=()=>[...new Set(carga().h.filter(h=>h&&hay(h.x.s)).map(h=>h.x.s))];
 // Los últimos guardados, primero. Son copias: tocarlos fuera no cambia la caja.
 const sets=()=>carga().h.filter(h=>h&&esSet(h.x)&&hay(h.x.s)).sort((a,b)=>(b.t||0)-(a.t||0)).map(h=>copia(h.x));
 // Dos sets son el mismo si juegan igual: no cuentan el apodo, el color ni el orden de los movimientos.
 const firma=x=>JSON.stringify([x.s,x.i||'',x.a||'',x.n||'',[...(x.m||[])].filter(Boolean).sort(),x.p||[]]);
 // Mete un set y dice en qué hueco queda. Si estaba igual, no se repite. Si la especie estaba sin set, lo rellena en su sitio.
 function mete(x,desde=0){
  const h=carga().h,y=K.limpio(x),k=JSON.stringify(y);
  let i=h.findIndex(e=>e&&esSet(e.x)&&hay(e.x.s)&&JSON.stringify(K.limpio(e.x))===k);
  if(i>=0)return i;
  i=h.findIndex(e=>e&&e.x.s===y.s&&!esSet(e.x));
  if(i<0)i=libre(h,desde);
  while(h.length<i)h.push(null);
  h[i]={x:y,t:Date.now()};guarda();return i
 }
 // La especie sola, sin set.
 function meteEspecie(s,desde=0){
  const h=carga().h,i=libre(h,desde);
  while(h.length<i)h.push(null);
  h[i]={x:{s},t:Date.now()};guarda();return i
 }
 // Quita la especie y devuelve lo quitado, con su hueco, por si se deshace.
 function sacaEspecie(s){const h=carga().h,L=[];h.forEach((e,i)=>{if(e?.x.s===s){L.push([i,e]);h[i]=null}});guarda();return L}
 // Vuelve a ponerlo sin tocar lo demás: en su hueco o, si ya está ocupado, en el primero libre desde ahí.
 function devuelve(L){const h=carga().h;for(const [i,e] of L){const j=libre(h,i);while(h.length<j)h.push(null);h[j]=e}return guarda()}
 // Lo propio de una caja: {n: nombre, f: fondo}. Poner algo vacío lo quita.
 const caja=p=>carga().c[p]||{};
 function ponCaja(p,v){const c=carga().c,y={...c[p],...v};for(const k in y)if(!y[k])delete y[k];if(Object.keys(y).length)c[p]=y;else delete c[p]}
 // Para deshacer: la caja entera como estaba.
 const foto=()=>JSON.stringify(carga());
 const vuelve=f=>{D=JSON.parse(f);return guarda()};
 const total=()=>Math.max(MIN,Math.ceil(carga().h.length/TAM));
 // Otra pestaña ha cambiado la caja: se lee otra vez la próxima vez que haga falta.
 addEventListener('storage',e=>{if(e.key==='ec-'+CLAVE||e.key===null){D=null;api.alCambiar?.()}});
 const api={TAM,inicia:k=>{K=k},datos:carga,guarda,falla:()=>falla,esSet,hay,especies,sets,firma,mete,meteEspecie,sacaEspecie,devuelve,caja,ponCaja,foto,vuelve,libre,total,copia,alCambiar:null};
 return api
})();
