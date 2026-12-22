// Capa de datos del Coach: funciones de solo lectura que devuelven objetos serializables, sin tocar la pantalla.
// La usa la propia página y está pensada para enchufar más adelante un servidor MCP local (docs/COACH.md → MCP).
const CoachDatos=(()=>{
 const M=CoachModelo,S=CoachStats,X=CoachExport;let H;
 // h: {J, nom, mov, obj, hab, nat, est, golpe, velo, frecuentes4, aSet, elegido4, analiza}
 const inicia=h=>{H=h;TEMP=null;S.minimos?.(Almacen.cal())};
 const sinId=l=>l.map(({ids,...x})=>x),plano=x=>JSON.parse(JSON.stringify(x));
 // f: los filtros de Almacen.pasa, más n (últimas n) y seguro (solo datos observados o confirmados)
 // temp es la temporada. No está guardada en la partida si no la puso el jugador: se deduce por la fecha al leer
 let TEMP=null;const temporadas=async()=>TEMP??=await Almacen.ajuste('temporadas',[]),anota=async l=>{const t=await temporadas();for(const r of l)if(r.tempO!=='con'){const v=M.temporadaDe(r.ts,t);r.temp=v;r.tempO=v?'inf':'des'}return l};
 async function resumenes(f={}){const {n,seguro,temp,...q}=f;let l=await anota(await Almacen.resumenes(q));if(seguro)l=S.seguro(l).filter(r=>Almacen.pasa(r,q)).map(r=>r.tempO==='inf'?{...r,temp:'',tempO:'des'}:r);if(temp&&temp!=='*')l=l.filter(r=>r.temp===(temp==='?'?'':String(temp)));return +n>0?l.slice(0,+n):l}
 // Mira en la clasificación pública qué temporada está en marcha y alarga su tramo. No envía nada del jugador. Una vez cada 6 horas como mucho; devuelve si algo cambió
 async function miraTemporada(){
  if(!H.ranking)return false;const antes=await Almacen.ajuste('temporadas-ts',0);if(Date.now()-antes<216e5)return false;
  let d;try{d=await H.ranking()}catch{return false}const n=+d?.champions?.season,a=Date.parse(d?.champions?.updated),de=+d?.previous?.season===n-1?Date.parse(d.previous.updated):NaN;await Almacen.ponAjuste('temporadas-ts',Date.now());
  if(!(n>0&&n<100)||!(a>0))return false;const t=(await temporadas()).slice(),i=t.findIndex(x=>x.n===n),v=i<0?{n,de:de>0&&de<a?de:a,a}:{...t[i],de:de>0?Math.min(t[i].de,de):t[i].de,a:Math.max(t[i].a,a)};if(i>=0&&t[i].a===v.a&&t[i].de===v.de)return false;
  i<0?t.push(v):t[i]=v;TEMP=t.sort((x,y)=>x.n-y.n);await Almacen.ponAjuste('temporadas',TEMP);return true
 }
 // Cuántas partidas deja fuera cada filtro, para poder decirlo
 async function excluidas(f={}){
  const {n,...q}=f,todas=await anota(await Almacen.resumenes({})),l=await resumenes(q),d=new Set(l.map(r=>r.id)),o={};
  for(const r of todas)if(!d.has(r.id)){const por=q.reg&&q.reg!=='*'&&r.reg!==(q.reg==='?'?'':q.reg)?r.reg?'De otra regulación':'Sin regulación conocida':q.modo&&q.modo!=='*'&&r.modo!==(q.modo==='?'?'':q.modo)?'De otra modalidad':q.temp&&q.temp!=='*'&&r.temp!==(q.temp==='?'?'':String(q.temp))?r.temp?'De otra temporada':'Sin temporada conocida':+q.cal>0&&r.cal<+q.cal?r.cal<0?'Con calidad desconocida':'Con calidad baja':'Por el resto de filtros';o[por]=(o[por]||0)+1}
  if(+n>0&&l.length>n)o['Más antiguas que las elegidas']=l.length-n;return {total:todas.length,dentro:+n>0?Math.min(l.length,n):l.length,fuera:o}
 }
 // Análisis individual de cada partida. Se calcula una vez, por tandas cortas, y se guarda
 async function analisis(L,{max=200,avisa,parar}={}){
  const l=L.filter(r=>r.turnos).slice(0,max),m=await Almacen.analisis(l.map(r=>r.id)),falta=l.filter(r=>{const a=m.get(r.id);return !a||a.v!==CoachInsights.VA||a.idioma!==H.idioma?.()});
  // Cada análisis puede tardar décimas en un móvil: se suelta la pantalla cada 30 ms, no cada ocho partidas
  let u=performance.now();const respira=async()=>{if(performance.now()-u>30){await new Promise(r=>setTimeout(r));u=performance.now()}};
  for(let i=0;i<falta.length;i+=8){if(parar?.())break;const F=await Almacen.varias(falta.slice(i,i+8).map(r=>r.id)),n=[];
   for(const f of F){await respira();let x;try{const p=M.aplica(f,H.J);x=CoachInsights.deAnalisis(f.id,H.analiza(p),f.mod);await respira();const d=CoachDecisiones.decisiones(f,H);x.dec=d.l.slice(0,4).map(z=>X.frase(z,p,H))}catch(e){x={id:f.id,v:CoachInsights.VA,claves:[],cuatro:'',giro:[],dec:[],mal:1}}x.idioma=H.idioma?.();n.push(x);m.set(f.id,x)}
   await Almacen.ponAnalisis(n);avisa?.(Math.min(falta.length,i+8),falta.length);await respira()}
  return m
 }
 const patrones=async(f,{conAnalisis=true,L,...o}={})=>{L??=await resumenes(f);return CoachInsights.detecta(L,{nom:H.nom,mov:H.mov,est:H.est,versiones:await Almacen.versiones(),cfg:Almacen.cal().reglas,analisis:conAnalisis?await analisis(L,o):null})};
 const ficha=async id=>{const f=await Almacen.una(id);if(!f)return null;return {f,r:(await anota([M.resume(f,H.J,Almacen.cal())]))[0]}};
 const todo={...X.porDefecto()};
 return {inicia,temporadas,miraTemporada,anota,resumenes,excluidas,analisis,patrones,get h(){return H},
  async listBattles(f={},{page=0,pageSize=50}={}){const l=await resumenes(f);return {total:l.length,page,pageSize,battles:l.slice(page*pageSize,(page+1)*pageSize).map(r=>({id:r.id,date:new Date(r.ts).toISOString(),result:{G:'victory',P:'defeat',E:'draw'}[r.res]||null,regulation:r.reg||null,season:r.temp?'M-'+r.temp:null,format:{D:'doubles',I:'singles'}[r.modo]||null,teamName:r.eqn||null,teamId:r.equipo||null,versionId:r.ver||null,quality:r.cal<0?null:r.cal,turns:r.tur||null,own:r.sy.map(H.nom),rival:r.riv.map(H.nom)}))}},
  async getBattle(id){const x=await ficha(id);return x&&plano(X.batalla(x.f,x.r,H,todo,'completo'))},
  async getBattleSummary(id){const x=await ficha(id);return x&&plano(X.batalla(x.f,x.r,H,todo,'resumido'))},
  async getBattleEvents(id){const b=await todoDe(id);return b?b.turnLog||[]:null},
  async getBattleAnalysis(id){const x=await ficha(id);if(!x)return null;if(!x.f.p)return {id,available:false,reason:'Sin registro de turnos'};const p=M.aplica(x.f,H.J),a=H.analiza(p),d=CoachDecisiones.decisiones(x.f,H);return plano({id,available:true,summary:a.veredicto||a.resumen.join(' '),mainPoints:a.claves.map(c=>({title:c.titulo,text:c.txt})),turningTurns:a.claveT.map(t=>({turn:t.t,advantageChange:Math.round(t.dif*100)/100,events:t.hechos})),keyDecisions:d.l.map(z=>X.frase(z,p,H)),notEvaluated:d.sin})},
  async getTeam(id){const e=(await Almacen.equipos()).find(e=>e.id===id);return e?{id:e.id,name:e.nombre,currentVersionId:e.hist.at(-1)?.ver||null,history:e.hist.map(h=>({versionId:h.ver,since:new Date(h.ts).toISOString()}))}:null},
  async getTeamVersions(teamId){return plano((await Almacen.versiones(teamId)).map(v=>({id:v.id,number:v.n,date:new Date(v.ts).toISOString(),origin:v.ori,name:v.nombre||null,regulation:v.reg||null,pokemon:v.mons.map(x=>({pokemon:H.nom(x.s),speciesId:x.s,item:x.i?H.obj(x.i):null,ability:H.hab(x.a),nature:H.nat(x.n),moves:x.m.filter(Boolean).map(H.mov),statPoints:x.p}))})))},
  async compareTeamVersions(a,b,f={}){const [A,B]=await Promise.all([Almacen.version(a),Almacen.version(b)]);if(!A||!B)return null;const L=await resumenes(f),[x,y]=S.versiones(L,[A,B]);return plano({changes:M.diferencias(A.mons,B.mons),a:X.cifra(x),b:X.cifra(y),differencePoints:x.wr==null||y.wr==null?null:y.wr-x.wr})},
  async getGlobalStats(f){return X.estadisticas(await resumenes(f),H).globalStatistics},
  async getPokemonStats(f){return X.estadisticas(await resumenes(f),H).pokemonStatistics},
  async getLeadStats(f){return X.estadisticas(await resumenes(f),H).leadStatistics},
  async getMatchups(f){return X.estadisticas(await resumenes(f),H).matchups},
  async getDetectedPatterns(f,o){return plano(await patrones(f,o))},
  // Filtros: desde y hasta (fecha del informe), equipo, ver y reg
  async getTrainingReports(f={}){const v=x=>x!=null&&x!==''&&x!=='*';return plano((await Almacen.lista('informes')).filter(x=>!(v(f.desde)&&x.ts<f.desde||v(f.hasta)&&x.ts>f.hasta)&&['equipo','ver','reg'].every(k=>!v(f[k])||x[k]===(f[k]==='?'?'':f[k]))).map(({texto,nota,...x})=>({...x,characters:texto.length})))},
  async getDataQuality(f){return X.estadisticas(await resumenes(f),H).dataQuality},
  async exportCoachData(f={},{nivel='equilibrado',opciones,L,...o}={}){L??=await resumenes(f);const op={...X.porDefecto(),...opciones};return X.prepara(L,{tope:(op.analisis||op.calculos)&&nivel!=='resumido'&&L.filter(r=>r.turnos).length>200?200:0,h:H,o:op,nivel,filtros:o.filtros||f,patrones:op.patrones?await patrones(f,{L,...o}):[],analisis:op.analisis||op.calculos?await analisis(L,o):null,...o})}};
 async function todoDe(id){const x=await ficha(id);return x&&plano(X.batalla(x.f,x.r,H,todo,'completo'))}
})();
