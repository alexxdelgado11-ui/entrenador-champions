// Capa de datos del Coach: funciones de solo lectura que devuelven objetos serializables, sin tocar la pantalla.
// La usa la propia página y está pensada para enchufar más adelante un servidor MCP local (docs/COACH.md → MCP).
const CoachDatos=(()=>{
 const M=CoachModelo,S=CoachStats,X=CoachExport;let H;
 // h: {J, nom, mov, obj, hab, nat, est, golpe, velo, frecuentes4, aSet, elegido4, analiza}
 const inicia=h=>{H=h;S.minimos?.(Almacen.cal())};
 const sinId=l=>l.map(({ids,...x})=>x),plano=x=>JSON.parse(JSON.stringify(x));
 // f: los filtros de Almacen.pasa, más n (últimas n) y seguro (solo datos observados o confirmados)
 async function resumenes(f={}){const {n,seguro,...q}=f;let l=await Almacen.resumenes(q);if(seguro)l=S.seguro(l).filter(r=>Almacen.pasa(r,q));return +n>0?l.slice(0,+n):l}
 // Cuántas partidas deja fuera cada filtro, para poder decirlo
 async function excluidas(f={}){
  const {n,...q}=f,todas=await Almacen.resumenes({}),l=await resumenes(q),d=new Set(l.map(r=>r.id)),o={};
  for(const r of todas)if(!d.has(r.id)){const por=q.reg&&q.reg!=='*'&&r.reg!==(q.reg==='?'?'':q.reg)?r.reg?'De otra regulación':'Sin regulación conocida':q.modo&&q.modo!=='*'&&r.modo!==(q.modo==='?'?'':q.modo)?'De otra modalidad':+q.cal>0&&r.cal<+q.cal?r.cal<0?'Con calidad desconocida':'Con calidad baja':'Por el resto de filtros';o[por]=(o[por]||0)+1}
  if(+n>0&&l.length>n)o['Más antiguas que las elegidas']=l.length-n;return {total:todas.length,dentro:+n>0?Math.min(l.length,n):l.length,fuera:o}
 }
 // Análisis individual de cada partida. Se calcula una vez, por tandas cortas, y se guarda
 async function analisis(L,{max=200,avisa,parar}={}){
  const l=L.filter(r=>r.turnos).slice(0,max),m=await Almacen.analisis(l.map(r=>r.id)),falta=l.filter(r=>{const a=m.get(r.id);return !a||a.v!==CoachInsights.VA||a.idioma!==H.idioma?.()});
  for(let i=0;i<falta.length;i+=8){if(parar?.())break;const F=await Almacen.varias(falta.slice(i,i+8).map(r=>r.id)),n=[];
   for(const f of F){let x;try{const p=M.aplica(f,H.J);x=CoachInsights.deAnalisis(f.id,H.analiza(p),f.mod);const d=CoachDecisiones.decisiones(f,H);x.dec=d.l.slice(0,4).map(z=>X.frase(z,p,H))}catch(e){x={id:f.id,v:CoachInsights.VA,claves:[],cuatro:'',giro:[],dec:[],mal:1}}x.idioma=H.idioma?.();n.push(x);m.set(f.id,x)}
   await Almacen.ponAnalisis(n);avisa?.(Math.min(falta.length,i+8),falta.length);await new Promise(r=>setTimeout(r))}
  return m
 }
 const patrones=async(f,{conAnalisis=true,L,...o}={})=>{L??=await resumenes(f);return CoachInsights.detecta(L,{nom:H.nom,mov:H.mov,est:H.est,versiones:await Almacen.versiones(),analisis:conAnalisis?await analisis(L,o):null})};
 const ficha=async id=>{const f=await Almacen.una(id);if(!f)return null;return {f,r:M.resume(f,H.J,Almacen.cal())}};
 const todo={...X.porDefecto()};
 return {inicia,resumenes,excluidas,analisis,patrones,get h(){return H},
  async listBattles(f={},{page=0,pageSize=50}={}){const l=await resumenes(f);return {total:l.length,page,pageSize,battles:l.slice(page*pageSize,(page+1)*pageSize).map(r=>({id:r.id,date:new Date(r.ts).toISOString(),result:{G:'victory',P:'defeat',E:'draw'}[r.res]||null,regulation:r.reg||null,format:{D:'doubles',I:'singles'}[r.modo]||null,teamName:r.eqn||null,teamId:r.equipo||null,versionId:r.ver||null,quality:r.cal<0?null:r.cal,turns:r.tur||null,own:r.sy.map(H.nom),rival:r.riv.map(H.nom)}))}},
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
  async getTrainingReports(){return plano((await Almacen.lista('informes')).map(({texto,nota,...x})=>({...x,characters:texto.length})))},
  async getDataQuality(f){return X.estadisticas(await resumenes(f),H).dataQuality},
  async exportCoachData(f={},{nivel='equilibrado',opciones,L,...o}={}){L??=await resumenes(f);const op={...X.porDefecto(),...opciones};return X.prepara(L,{h:H,o:op,nivel,filtros:o.filtros||f,patrones:op.patrones?await patrones(f,{L,...o}):[],analisis:op.analisis||op.calculos?await analisis(L,o):null,...o})}};
 async function todoDe(id){const x=await ficha(id);return x&&plano(X.batalla(x.f,x.r,H,todo,'completo'))}
})();
