// Decide qué Pokémon, objeto, habilidad y movimientos son los de una captura del juego a partir de textos leídos con fallos.
// Aquí no hay pantalla ni imágenes: solo búsqueda por parecido, cálculo de puntos, unión de las dos pestañas y enlaces de X.
// Nunca inventa: lo que no se parece a nada queda vacío, y lo que se parece a dos cosas sale en «dudas».
const ImagenDatos=(()=>{
 const MIN=.5,SEGURO=.8,MARGEN=.12;
 // Descompone los acentos, las letras coreanas y las marcas japonesas: así una letra a medio leer cuenta como medio fallo.
 // En latín los acentos sobran; en japonés las marcas (゛゜) distinguen palabras y se quedan
 // Solo hay nombres en chino tradicional: el simplificado se compara pasando los dos a las mismas letras
 const TRAD='級噴龍龜針鳥羅樣貓頭風殼獸爾蔥鴨遊鋼寶牆鉗凱亞鬥戰種熾瀾鯉變陽葉邊鱷電瑪麗蠍魚萬豬魯詭雞鷗絲鯊駝斬飯納飄雲隱詛鈴護飛歐鷹倫長陸馬熱結轉藍劍夢蝕塵細雙鰻燈靈凍幾惡畢紅賀獅恆潔騎堅態烏賊鎧蝦傘顎鑰兒樹梟銃勝黃壞揮擲謎擬鱗轟剛閃鴉盜蘋豐顫蠑調師壺溫陣膽愛貝鐸紋聲歡揚豔鴕俠奧勢撥鸚纏鶴鹽塗標賽鍛蓮蒼將軍棄來鋁橋進氣擊莖緊綁帶鏡蠶櫻餘漿講圍稜濕脫鍵達鐵證東屬節跡霧祿點銳綢銀軟劇彎湯燭險廣識對彈間憶壓頂機關槍嬌捨衝撐瘋終極場幫線繽紛強覺輪話腳動煩惱雜還渦襲鋒煉獄噸過鎖棲開環導撲潑潛農濁錘蟲鳴連鑽網蠻幹團順鬧盤洩憤擔誘異計臉頰癢換願輔請預癒戲圓詐禍單術臨別禮掃乾礫錐滅滾釁體痺搖拋後虛張盡嵐煙擋懶語純濃騷無絕斷亂爛墜剋復門聖頤囂淨夥濤報夾裡淚顛輸閉縫詠歎號檔會裝飾籠華數禱醃繪隨綠發適應蹣壯嚇蛻靜製軀樸義腦儲複貪內遲鈍藥實親濾輕膚芻潤載療續牽負著陰運爭啟貫絆撿穫遠勁嚴迴畫沖監視龐飽餓滿',SIMP='级喷龙龟针鸟罗样猫头风壳兽尔葱鸭游钢宝墙钳凯亚斗战种炽澜鲤变阳叶边鳄电玛丽蝎鱼万猪鲁诡鸡鸥丝鲨驼斩饭纳飘云隐诅铃护飞欧鹰伦长陆马热结转蓝剑梦蚀尘细双鳗灯灵冻几恶毕红贺狮恒洁骑坚态乌贼铠虾伞腭钥儿树枭铳胜黄坏挥掷谜拟鳞轰刚闪鸦盗苹丰颤蝾调师壶温阵胆爱贝铎纹声欢扬艳鸵侠奥势拨鹦缠鹤盐涂标赛锻莲苍将军弃来铝桥进气击茎紧绑带镜蚕樱余浆讲围棱湿脱键达铁证东属节迹雾禄点锐绸银软剧弯汤烛险广识对弹间忆压顶机关枪娇舍冲撑疯终极场帮线缤纷强觉轮话脚动烦恼杂还涡袭锋炼狱吨过锁栖开环导扑泼潜农浊锤虫鸣连钻网蛮干团顺闹盘泄愤担诱异计脸颊痒换愿辅请预愈戏圆诈祸单术临别礼扫干砾锥灭滚衅体痹摇抛后虚张尽岚烟挡懒语纯浓骚无绝断乱烂坠克复门圣颐嚣净伙涛报夹里泪颠输闭缝咏叹号档会装饰笼华数祷腌绘随绿发适应蹒壮吓蜕静制躯朴义脑储复贪内迟钝药实亲滤轻肤刍润载疗续牵负着阴运争启贯绊捡获远劲严回画冲监视庞饱饿满',HAN=new Map([...TRAD].map((c,i)=>[c,[...SIMP][i]]));
 const norma=s=>String(s??'').normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u4e00-\u9fff]/g,c=>HAN.get(c)||c).replace(/ß/g,'ss').replace(/œ/g,'oe')
  .replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96))   // hiragana y katakana juntas: ヘ y へ se dibujan igual
  .replace(/[ァィゥェォッャュョヮ]/g,c=>String.fromCharCode(c.charCodeAt(0)+1))   // y las pequeñas como las grandes
  .replace(/(?<=[ァ-ヺ\u3099\u309a])[-—–一_~]/g,'ー').replace(/[^\p{L}\p{N}\u3099\u309a♀♂]/gu,'');
 function distancia(a,b){
  let f=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const g=[i];for(let j=1;j<=b.length;j++)g[j]=Math.min(f[j]+1,g[j-1]+1,f[j-1]+(a[i-1]!==b[j-1]));f=g}
  return f[b.length]
 }
 const parecido=(a,b)=>!a||!b?0:a===b?1:1-distancia(a,b)/Math.max(a.length,b.length);
 // El mismo dato leído varias veces va en líneas distintas: cuenta la que mejor encaja
 const lecturas=t=>[...new Set(String(t??'').split('\n').map(norma).filter(Boolean))];
 // El mejor de una lista de [id, nombre ya normalizado], con el segundo para saber si hay duda
 function busca(texto,lista){
  const m=new Map;
  for(const t of lecturas(texto))for(const [id,n] of lista){const p=parecido(t,n);if(p>(m.get(id)||0))m.set(id,p)}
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
    if(m.n.includes('-')&&/ /.test(n))s.add(n.split(' ').find(w=>!/^(alola|galar|hisui|paldea)/i.test(w))||n);for(const x of s)mons.push([m.n,norma(x)])}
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

  // Cuánto se parece lo leído a algo que exista en ese idioma, de 0 a 1
  function encaja(textos,l){const t=tabla(l),z=[...Object.entries(t.M),...Object.entries(t.A),...Object.entries(t.I)],v=textos.filter(x=>lecturas(x).some(y=>y.length>1));return v.length<4?0:v.reduce((a,x)=>a+busca(x,z).p,0)/v.length}

  // Una ficha de «Movimientos y más». Entre nombres parecidos o formas con el mismo nombre deciden la habilidad, la piedra y lo que puede aprender
  function ficha({nombre='',habilidad='',objeto='',movs=[],sexo='',tipos=[]},l,solo=null){
   const t=tabla(l),X=lecturas(nombre),pn={};
   for(const [id,n] of t.mons)pn[id]=Math.max(pn[id]||0,...X.map(x=>parecido(x,n)));
   const mv=[...movs,'','','',''].slice(0,4),mejor=Math.max(...Object.values(pn));
   // Con el nombre ilegible se busca entre todos, y solo vale quien tenga esa habilidad y casi todos esos movimientos
   // «solo» es el Pokémon que ha elegido la persona: entonces se interpreta el resto para él
   const aciegas=!solo&&mejor<MIN,C=Object.keys(pn).filter(s=>solo?s===solo:aciegas||pn[s]>=Math.max(MIN,mejor-.3)).map(s=>{
    const a=busca(habilidad,de(t.A,P[s].a)),i=busca(objeto,de(t.I,objetos(s))),m=mv.map(k=>busca(k,de(t.M,aprende(s))));
    return {s,a,i,m,pn:pn[s],bien:[a,...m].filter(r=>r.p>=SEGURO).length,v:pn[s]*4+a.p+i.p*.5+m.reduce((q,r)=>q+r.p,0)+tipos.filter(q=>P[s].t.includes(q)).length*.3+(sexo&&/-F$/.test(s)?sexo==='F'?.6:-.6:0)}}).sort((a,b)=>b.v-a.v);
   const c=aciegas&&!(C[0]?.bien>=4)?null:C[0],r={s:null,a:'',i:'',m:['','','',''],dudas:[],faltan:[],otros:{}};
   if(!c){r.faltan.push('s','a','i','m0','m1','m2','m3');return r}
   r.s=c.s;const empate=C.filter(o=>o!==c&&c.v-o.v<.25).map(o=>o.s);
   if(!solo&&(empate.length||aciegas||c.pn<SEGURO&&c.v<c.pn*4+4)){r.dudas.push('s');if(empate.length)r.otros.s=empate}
   const pon=(k,q,texto,mete)=>{
    // Ditto y algún otro no llegan a cuatro movimientos: sus huecos están vacíos de verdad
    if(k[0]==='m'&&k[1]>=P[c.s].m.length&&!lecturas(texto).length)return;
    if(!lecturas(texto).length||q.p<MIN){r.faltan.push(k);return}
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
  // barra es lo que mide la barrita naranja, a ojo: un «1» con la barra por la mitad es un «11» mal leído.
  // Prueba cada naturaleza y se queda con la que cuadra con más datos. Lo que no cuadra se marca y no se da por bueno
  function puntos(s,{final=[],puntos:leidos=[],barra=[],sube=null,baja=null}={}){
   const num=v=>Number.isInteger(v)?v:null,F=[0,1,2,3,4,5].map(k=>num(final[k])),L=[0,1,2,3,4,5].map(k=>{const v=num(leidos[k]);return v!==null&&v>=0&&v<=32&&!(Number.isFinite(barra[k])&&Math.abs(barra[k]-v)>5)?v:null});
   const vacio={p:null,n:null,dudas:[],cuadra:false};if(!F.some(v=>v!==null)&&!L.some(v=>v!==null))return vacio;
   const marca=sube!==null||baja!==null,cand=Object.keys(NT).filter(n=>NT[n][1]||n==='Hardy').map(n=>{
    let mal=0;const malos=[],op=[];
    for(let k=0;k<6;k++){const l=[];if(F[k]!==null)for(let p=0;p<=32;p++)if(valor(s,n,k,p)===F[k])l.push(p);
     if(L[k]!==null&&(F[k]===null||l.includes(L[k])))op.push([L[k]]);
     else if(L[k]!==null){op.push([L[k],...l]);mal++;malos.push(k)}
     else if(l.length)op.push(l);else{op.push([null]);mal++;malos.push(k)}}
    // La flecha de la naturaleza pesa como dos estadísticas. No verla (0) pesa poco: los números mandan
    if(sube!==null&&(NT[n][1]||0)!==sube)mal+=sube?2:.4;if(baja!==null&&(NT[n][2]||0)!==baja)mal+=baja?2:.4;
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
   if(iguales.length||c.mal>=1||!marca&&!F.some(v=>v!==null))dudas.push('n');
   // Un punto sin su valor final al lado solo es seguro si el total da los 66
   if(c.total!==66)for(let k=0;k<6;k++)if((F[k]===null||dudas.includes('n'))&&!dudas.includes('p'+k))dudas.push('p'+k);
   return {p:c.p,n:!marca&&!F.some(v=>v!==null)?null:c.n,dudas,cuadra:!dudas.length,total:c.total}
  }

  // Une las dos pestañas por el nombre del Pokémon. El sitio solo desempata o decide si no se lee el nombre
  function une(A,B,l){
   const t=tabla(l),libres=new Set(B.map((_,i)=>i)),R=A.map(a=>({...a,stats:null})),pares=[];
   A.forEach((a,i)=>{const ns=a.s?t.mons.filter(m=>m[0]===a.s).map(m=>m[1]):[];B.forEach((b,j)=>{const p=Math.max(0,...lecturas(b.nombre).flatMap(x=>ns.map(n=>parecido(x,n))));pares.push([p+(i===j?.01:0),i,j,p])})});
   for(const [,i,j,p] of pares.sort((x,y)=>y[0]-x[0]))if(p>=.6&&!R[i].stats&&libres.has(j)){R[i].stats=B[j];libres.delete(j)}
   // Un nombre ilegible en su mismo sitio vale, con duda. Uno que se lee y es de otro, no
   R.forEach((r,i)=>{if(!r.stats&&libres.has(i)&&busca(B[i].nombre,t.mons).p<.6){r.stats=B[i];r.dudas=[...r.dudas,'stats'];libres.delete(i)}});
   return {fichas:R,sobran:[...libres]}
  }
  return {idEquipo,encaja,idioma,ficha,repasa,puntos,une,valor,idiomas}
 }

 // x.com/usuario/status/123, twitter.com y las direcciones de móvil. Devuelve solo el número del post
 const enlaceX=t=>/^\s*(?:https?:\/\/)?(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com\/(?:\w{1,15}|i\/web)\/status(?:es)?\/(\d{5,20})(?:[/?#]\S*)?\s*$/i.exec(String(t??''))?.[1]||null;
 // El ID del equipo son 10 letras y números seguidos, con alguna cifra o todo en mayúsculas
 const idEquipo=t=>(String(t??'').normalize('NFKC').match(/(?<![A-Za-z0-9])[A-Z0-9]{10}(?![A-Za-z0-9])/g)||[]).find(x=>/\d/.test(x)&&/[A-Z]/.test(x))||null;
 return {crea,norma,parecido,busca,enlaceX,idEquipo}
})();
globalThis.ImagenDatos=ImagenDatos;
