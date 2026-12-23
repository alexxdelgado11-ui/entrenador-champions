// Decide qué Pokémon, objeto, habilidad y movimientos son los de una captura del juego a partir de textos leídos con fallos.
// Aquí no hay pantalla ni imágenes: solo búsqueda por parecido, cálculo de puntos, unión de las dos pestañas y enlaces de X.
// Nunca inventa: lo que no se parece a nada queda vacío, y lo que se parece a dos cosas sale en «dudas».
const ImagenDatos=(()=>{
 const MIN=.5,SEGURO=.8,MARGEN=.12;
 // Descompone los acentos, las letras coreanas y las marcas japonesas: así una letra a medio leer cuenta como medio fallo.
 // En latín los acentos sobran; en japonés las marcas (゛゜) distinguen palabras y se quedan
 const norma=s=>String(s??'').normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/œ/g,'oe')
  .replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96))   // hiragana y katakana juntas: ヘ y へ se dibujan igual
  .replace(/[ァィゥェォッャュョヮ]/g,c=>String.fromCharCode(c.charCodeAt(0)+1))   // y las pequeñas como las grandes
  .replace(/(?<=[ァ-ヺ\u3099\u309a])[-—–一_~]/g,'ー').replace(/[^\p{L}\p{N}\u3099\u309a♀♂]/gu,'');
 function distancia(a,b){
  let f=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const g=[i];for(let j=1;j<=b.length;j++)g[j]=Math.min(f[j]+1,g[j-1]+1,f[j-1]+(a[i-1]!==b[j-1]));f=g}
  return f[b.length]
 }
 const parecido=(a,b)=>!a||!b?0:a===b?1:1-distancia(a,b)/Math.max(a.length,b.length);
 // El mejor de una lista de [id, nombre ya normalizado], con el segundo para saber si hay duda
 function busca(texto,lista){
  const t=norma(texto),m=new Map;
  if(t)for(const [id,n] of lista){const p=parecido(t,n);if(p>(m.get(id)||0))m.set(id,p)}
  const o=[...m].sort((a,b)=>b[1]-a[1]);
  return {id:o[0]?.[0]??null,p:o[0]?.[1]||0,otros:o.slice(1,4).filter(x=>x[1]>=MIN&&o[0][1]-x[1]<MARGEN).map(x=>x[0])}
 }
 const seguro=r=>r.p===1||r.p>=SEGURO&&!r.otros.length;

 // D son los datos en español (juego/datos.json) y T los nombres de cada idioma: {en: juego/nombres-en.json, …}
 function crea({D,T={},NT}){
  const P=Object.fromEntries(D.mons.map(m=>[m.n,m])),base=D.mons.filter(m=>!m.of&&!m.bo),idiomas=['es',...Object.keys(T)];
  const uno=x=>Array.isArray(x)?x[0]:x,memo={};
  // «Rotom-Wash» sale en el juego como «Rotom»: cada forma vale también con el nombre de su especie
  const especie=n=>{let k=n;while(k.includes('-')){k=k.slice(0,k.lastIndexOf('-'));if(P[k])return k}return n};
  function tabla(l){
   if(memo[l])return memo[l];
   const J=T[l],nom=(z,k,o)=>J?uno(J[z]?.[k])||o.n:o.e,mons=[];
   for(const m of base){const n=nom('P',m.n,m),s=new Set([n,n.replace(/\s*[(（].*$/,''),nom('P',especie(m.n),P[especie(m.n)])]);
    if(l==='es')s.add(n.replace(/ de (Alola|Galar|Hisui|Paldea)$| (hembra|macho)$/,''));for(const x of s)mons.push([m.n,norma(x)])}
   const pasa=(z,O)=>Object.fromEntries(Object.entries(O).map(([k,o])=>[k,norma(nom(z,k,o))]));
   return memo[l]={mons,I:pasa('I',D.items),M:pasa('M',D.moves),A:pasa('A',D.abil),N:Object.fromEntries(Object.keys(NT).map(k=>[k,norma(J?uno(J.N?.[k])||k:NT[k][0])]))}
  }
  const de=(t,ids)=>ids.map(id=>[id,t[id]]);
  const piedra=(s,i)=>D.mons.some(m=>m.of===s&&m.st===i);
  const objetos=s=>Object.keys(D.items).filter(i=>!D.items[i].s||piedra(s,i));
  const aprende=s=>P[s].m.map(i=>D.mk[i]);

  // El idioma se sabe por las letras; entre los que usan las nuestras, por cuál encaja mejor con habilidades, objetos y movimientos
  // El juego no está en portugués: sus nombres serían los ingleses y siempre habría empate
  function idioma(textos){
   const j=textos.join(' '),n=r=>(j.match(r)||[]).length,kana=n(/[\u3040-\u30ff]/g),han=n(/[\u4e00-\u9fff]/g),ko=n(/[\uac00-\ud7af]/g),lat=n(/[A-Za-z]/g);
   const mejor=Math.max(kana+han,ko,lat);if(!mejor)return {l:null,p:0,duda:true};
   if(ko===mejor)return {l:'ko',p:1,duda:false};
   if(kana+han===mejor)return kana>han*.15?{l:'ja',p:1,duda:false}:{l:'zh-TW',p:1,duda:false};
   const v=textos.filter(t=>norma(t).length>3),L=idiomas.filter(l=>!/^(ja|ko|zh|pt)/.test(l)).map(l=>{
    const t=tabla(l),z=[...Object.entries(t.M),...Object.entries(t.A),...Object.entries(t.I)];
    return {l,p:v.reduce((a,x)=>a+busca(x,z).p,0)/(v.length||1)}}).sort((a,b)=>b.p-a.p);
   return {...L[0],duda:!v.length||L[0].p<.6||L[0].p-(L[1]?.p||0)<.04}
  }

  // Una ficha de «Movimientos y más». Entre nombres parecidos o formas con el mismo nombre deciden la habilidad, la piedra y lo que puede aprender
  function ficha({nombre='',habilidad='',objeto='',movs=[]},l){
   const t=tabla(l),x=norma(nombre),pn={};
   for(const [id,n] of t.mons)pn[id]=Math.max(pn[id]||0,parecido(x,n));
   const mv=[...movs,'','','',''].slice(0,4),mejor=Math.max(...Object.values(pn));
   const C=Object.keys(pn).filter(s=>pn[s]>=Math.max(MIN,mejor-.3)).map(s=>{
    const a=busca(habilidad,de(t.A,P[s].a)),i=busca(objeto,de(t.I,objetos(s))),m=mv.map(k=>busca(k,de(t.M,aprende(s))));
    return {s,a,i,m,pn:pn[s],v:pn[s]*4+a.p+i.p*.5+m.reduce((q,r)=>q+r.p,0)}}).sort((a,b)=>b.v-a.v);
   const c=C[0],r={s:null,a:'',i:'',m:['','','',''],dudas:[],faltan:[],otros:{}};
   if(!c){r.faltan.push('s','a','i','m0','m1','m2','m3');return r}
   r.s=c.s;const empate=C.filter(o=>o!==c&&c.v-o.v<.25).map(o=>o.s);
   if(empate.length||c.pn<SEGURO&&c.v<c.pn*4+4){r.dudas.push('s');if(empate.length)r.otros.s=empate}
   const pon=(k,q,texto,mete)=>{
    if(!norma(texto)||q.p<MIN){r.faltan.push(k);return}
    mete(q.id);if(!seguro(q)){r.dudas.push(k);if(q.otros.length)r.otros[k]=q.otros}};
   pon('a',c.a,habilidad,v=>r.a=v);
   // Una habilidad que no es de ese Pokémon no se cambia por la suya en silencio
   pon('i',c.i,objeto,v=>r.i=v);
   c.m.forEach((q,k)=>pon('m'+k,q,mv[k],v=>{r.m[k]=v}));
   r.m.forEach((k,i)=>{if(k&&r.m.indexOf(k)<i&&!r.dudas.includes('m'+i))r.dudas.push('m'+i)});
   return r
  }
  // El objeto que no puede llevar nadie dos veces, y los Pokémon repetidos, son señal de una lectura mala
  function repasa(L){
   for(const k of ['s','i'])L.forEach((x,i)=>{if(x[k]&&L.some((y,j)=>j!==i&&y[k]===x[k])&&!x.dudas.includes(k))x.dudas.push(k)});
   return L
  }

  // ---------- Puntos ----------
  const nat=(n,k)=>NT[n][1]===k?11:NT[n][2]===k?9:10;
  const valor=(s,n,k,p)=>k?Math.floor((P[s].b[k]+p+20)*nat(n,k)/10):P[s].b[0]+p+75;
  // final y puntos son listas de seis números (o null si no se han leído); sube y baja, la estadística marcada (1 a 5; 0 = ninguna; null = no se sabe).
  // Prueba cada naturaleza y se queda con la que cuadra con más datos. Lo que no cuadra se marca y no se da por bueno
  function puntos(s,{final=[],puntos:leidos=[],sube=null,baja=null}={}){
   const num=v=>Number.isInteger(v)?v:null,F=[0,1,2,3,4,5].map(k=>num(final[k])),L=[0,1,2,3,4,5].map(k=>{const v=num(leidos[k]);return v!==null&&v>=0&&v<=32?v:null});
   const vacio={p:null,n:null,dudas:[],cuadra:false};if(!F.some(v=>v!==null)&&!L.some(v=>v!==null))return vacio;
   const marca=sube!==null||baja!==null,cand=Object.keys(NT).filter(n=>NT[n][1]||n==='Hardy').map(n=>{
    let mal=0;const malos=[],op=[];
    for(let k=0;k<6;k++){const l=[];if(F[k]!==null)for(let p=0;p<=32;p++)if(valor(s,n,k,p)===F[k])l.push(p);
     if(L[k]!==null&&(F[k]===null||l.includes(L[k])))op.push([L[k]]);
     else if(L[k]!==null){op.push([L[k],...l]);mal++;malos.push(k)}
     else if(l.length)op.push(l);else{op.push([null]);mal++;malos.push(k)}}
    // La marca de la naturaleza pesa como dos estadísticas
    if(sube!==null&&(NT[n][1]||0)!==sube)mal+=2;if(baja!==null&&(NT[n][2]||0)!==baja)mal+=2;
    // Si una estadística admite dos valores, vale la combinación que suma 66; si no, la primera
    let combos=[[]];for(const l of op)combos=combos.flatMap(c=>l.map(p=>[...c,p]));
    const suma=c=>c.reduce((a,b)=>a+(b||0),0),cabe=combos.filter(c=>suma(c)<=66),justo=cabe.filter(c=>suma(c)===66);
    const elegido=(justo.length?justo:cabe)[0]||null;if(!elegido)mal+=3;
    return {n,mal,malos,p:elegido||combos[0],total:suma(elegido||combos[0]),varios:justo.length>1||!justo.length&&cabe.length>1,cabe:!!elegido}
   }).sort((a,b)=>a.mal-b.mal||(b.total===66)-(a.total===66)||b.total-a.total);
   const c=cand[0],iguales=cand.filter(o=>o!==c&&o.mal===c.mal&&(o.total===66)===(c.total===66)),dudas=c.malos.map(k=>'p'+k);
   if(c.varios)c.p.forEach((_,k)=>{if(L[k]===null&&!dudas.includes('p'+k)&&nat(c.n,k)===9)dudas.push('p'+k)});
   if(!c.cabe)for(let k=0;k<6;k++)if(!dudas.includes('p'+k))dudas.push('p'+k);
   // Dos naturalezas que explican lo mismo: no se elige una como segura
   if(iguales.length||!marca&&!F.some(v=>v!==null))dudas.push('n');
   return {p:c.p,n:!marca&&!F.some(v=>v!==null)?null:c.n,dudas,cuadra:!dudas.length&&c.mal===0,total:c.total}
  }

  // Une las dos pestañas por el nombre del Pokémon. El sitio solo desempata o decide si no se lee el nombre
  function une(A,B,l){
   const t=tabla(l),libres=new Set(B.map((_,i)=>i)),R=A.map(a=>({...a,stats:null})),pares=[];
   A.forEach((a,i)=>{const ns=a.s?t.mons.filter(m=>m[0]===a.s).map(m=>m[1]):[];B.forEach((b,j)=>{const x=norma(b.nombre),p=Math.max(0,...ns.map(n=>parecido(x,n)));pares.push([p+(i===j?.01:0),i,j,p])})});
   for(const [,i,j,p] of pares.sort((x,y)=>y[0]-x[0]))if(p>=.6&&!R[i].stats&&libres.has(j)){R[i].stats=B[j];libres.delete(j)}
   // Un nombre ilegible en su mismo sitio vale, con duda. Uno que se lee y es de otro, no
   R.forEach((r,i)=>{if(!r.stats&&libres.has(i)&&busca(B[i].nombre,t.mons).p<.6){r.stats=B[i];r.dudas=[...r.dudas,'stats'];libres.delete(i)}});
   return {fichas:R,sobran:[...libres]}
  }
  return {idioma,ficha,repasa,puntos,une,valor,idiomas}
 }

 // x.com/usuario/status/123, twitter.com y las direcciones de móvil. Devuelve solo el número del post
 const enlaceX=t=>/^\s*(?:https?:\/\/)?(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com\/(?:\w{1,15}|i\/web)\/status(?:es)?\/(\d{5,20})(?:[/?#]\S*)?\s*$/i.exec(String(t??''))?.[1]||null;
 // El ID del equipo son 10 letras y números seguidos, con alguna cifra o todo en mayúsculas
 const idEquipo=t=>(String(t??'').normalize('NFKC').match(/(?<![A-Za-z0-9])[A-Z0-9]{10}(?![A-Za-z0-9])/g)||[]).find(x=>/\d/.test(x)&&/[A-Z]/.test(x))||null;
 return {crea,norma,parecido,busca,enlaceX,idEquipo}
})();
globalThis.ImagenDatos=ImagenDatos;
