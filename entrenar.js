function rutaVGC(reg,ls){
 const etapas=[
  ['Primeros combates',[
   ['alquiler','Copia un equipo de seis que te guste','copiar','Comunidad'],
   ['primer','Elige dos para empezar y dos de reserva. Juega tu primer combate','combates','Combates'],
   ['repite','Repite el combate cambiando la pareja inicial','combates','Probar otra salida']]],
  ['Entender el turno',[
   ['tipos','Busca una debilidad de tu Pokémon favorito','tipos','Tipos'],
   ['orden','Comprueba quién se mueve antes con Espacio Raro','velocidades','Velocidades'],
   ['vida','Mira si aguantas un ataque con toda la vida','dano','Calculadora'],
   ['viento','Prueba Viento Afín para adelantar al rival','combates','Combates']]],
  ['Tu equipo',[
   ['base','Elige tus dos Pokémon principales','pokedex','Pokédex'],
   ['seis','Completa tu equipo con seis y revisa sus objetos','equipo','Crear equipo'],
   ['cruce','Busca quién puede ganar a tu rival más difícil','comparar','Comparar']]],
  ['Ranked · combates clasificatorios',[
   ['ensayo','Gana un combate contra la máquina','combates','Combates'],
   ['ranked','Juega una partida clasificatoria en el juego y apunta el resultado','combate','Analizar'],
   ['ajuste','Revisa tres partidas y decide qué cambiar','combate','Mis combates']]],
  ['Torneos',[
   ['fecha','Encuentra un torneo y comprueba la hora y las reglas','calendario','Calendario'],
   ['inscripcion','Revisa la inscripción en la web del torneo','calendario','Ver torneos'],
   ['torneo','Juega tu primer torneo y repasa una partida','combate','Analizar']]]
 ];
 const c=document.querySelector('#ruta'),key='ruta-'+reg,hechos=new Set(ls.g(key,[]));
 c.innerHTML=`<div><h2>De tu primer combate a ranked</h2><p>${reg} · Marca lo que ya has hecho. Se guarda en este navegador sin cuenta.</p></div>
 <div class="box"><b role="status"></b><progress aria-label="Pasos completados" max="${etapas.flatMap(e=>e[1]).length}"></progress></div>
 ${etapas.map(([titulo,pasos],i)=>`<article class="box"><h3>${i+1}. ${titulo}</h3>${pasos.map(([id,texto,tab,n])=>`<div class="paso8"><label><input type="checkbox" value="${id}" ${hechos.has(id)?'checked':''}>${texto}</label><a href="#${tab}">${n} ↗</a></div>`).join('')}</article>`).join('')}`;
 const progreso=c.querySelector('progress');
 function cuenta(){
  progreso.value=c.querySelectorAll(':checked').length;
  c.querySelector('b').textContent=progreso.value+' de '+progreso.max+' pasos'+(progreso.value===progreso.max?' · ¡Ruta completada!':'')
 }
 c.onchange=({target:t})=>{
  t.checked?hechos.add(t.value):hechos.delete(t.value);
  ls.s(key,[...hechos]);cuenta();
  if(JSON.stringify(ls.g(key,null))!==JSON.stringify([...hechos]))c.querySelector('b').textContent+=' · El navegador no ha guardado el cambio.'
 };
 cuenta()
}

// Lo que cambia la velocidad de todos los demás. Una mega no puede llevar pañuelo
const modV8=(v,k,mega)=>Math.floor(k==='hielo'?v*2/3:k==='par'?v/2:k==='pan'&&!mega?v*1.5:k==='mas1'?v*1.5:k==='mas2'||k==='tw'?v*2:v);
// Incorporaciones por reglamento. Las formas regionales y las megas Z tienen ID propio.
// https://www.pokemon-zone.com/champions/regulations/m-b/ (también m-c y m-d)
function desde8(id){
 const base=id.replace(/-Mega$/,'')
 if(/^(Grumpig|Flygon|Zangoose|Seviper|Kecleon|Regirock|Regice|Registeel|Latias|Latios|Porygon-Z|Heatran|Regigigas|Cryogonal|Cobalion|Terrakion|Virizion|Greninja-Bond|Regieleki|Regidrago|Grafaiai|Flamigo|Dondozo|Tatsugiri.*)$/.test(base))return 'M-D'
 if(/^(Wigglytuff|Persian(-Alola)?|Farfetch’d|Mr\. Mime|Swalot|Absol-Mega-Z|Garchomp-Mega-Z|Lucario-Mega-Z|Salamence|Gogoat|Golisopod|Rillaboom|Cinderace|Inteleon|Thievul|Toxtricity(-Low-Key)?|Grapploct|Perrserker|Sirfetch’d|Pincurchin|Indeedee(-F)?|Pawmot|Arboliva|Squawkabilly.*|Mabosstiff|Baxcalibur)$/.test(base))return 'M-C'
 if(/^(Raichu-Mega-[XY]|Vileplume|Qwilfish|Sceptile|Blaziken|Swampert|Mawile|Metagross|Staraptor|Musharna|Scolipede|Scrafty|Eelektross|Pyroar|Malamar|Barbaracle|Dragalge|Grimmsnarl|Falinks|Overqwil|Houndstone|Annihilape|Gholdengo)$/.test(base))return 'M-B'
 return 'M-A'
}
function tablaRapida(c,{U,D,M,cur,forma,stat,nk,esc,ficha}){
 const archivo={
  'M-A':['2026-naic','NAIC · 2026-06-14','Aerodactyl-Mega Basculegion Ceruledge Charizard-Mega-Y Farigiraf Floette-Mega Froslass-Mega Garchomp Hydreigon Incineroar Kingambit Lycanroc-Dusk Mamoswine Milotic Scovillain-Mega Sinistcha Sneasler Sylveon Toxapex Venusaur Whimsicott'],
  'M-B':['2026-worlds','Worlds · 2026-08-30','Aerodactyl-Mega Basculegion Charizard-Mega-Y Dragonite-Mega Farigiraf Floette-Mega Froslass-Mega Garchomp Incineroar Kingambit Lycanroc-Dusk Scovillain-Mega Sneasler Sylveon Toxapex Venusaur Whimsicott'],
  'M-C':['2027-las-vegas','Las Vegas · 2026-12-06','Archaludon Armarouge Basculegion Charizard-Mega-Y Delphox-Mega Dragapult Dragonite Farigiraf Floette-Mega Froslass-Mega Garchomp Garchomp-Mega-Z Gengar-Mega Grimmsnarl Incineroar Indeedee-F Kingambit Milotic Pelipper Raichu-Mega-Y Rillaboom Salamence-Mega Sinistcha Sneasler Swampert-Mega Sylveon Torkoal Venusaur Volcarona']
 }
 const idiomas={
 es:'Regulación|Actual|Solo meta|equipos|Velocidad final|Reparto|Modificador|Todos|Tu reparto|Limpiar|Puntos|Naturaleza|Añadir|Base|Niveles|Tu equipo|Filtros|Ver anteriores|Muestra|Sin modificador|Viento Hielo|Parálisis|Pañuelo Elección|Viento Afín|Velocidad|Sin resultados|Buscar Pokémon|Espacio Raro|Ver más|Rivales|Comparar con mi equipo',
 en:'Regulation|Current|Meta only|teams|Final Speed|Spread|Modifier|All|Your spread|Clear|Points|Nature|Add|Base|Tiers|Your team|Filters|Show previous|Sample|Unmodified|Icy Wind|Paralysis|Choice Scarf|Tailwind|Speed|No results|Search Pokémon|Trick Room|Show more|Opponents|Compare with my team',
 fr:'Règlement|Actuel|Méta uniquement|équipes|Vitesse finale|Répartition|Modificateur|Tous|Ta répartition|Effacer|Points|Nature|Ajouter|Base|Paliers|Ton équipe|Filtres|Voir avant|Échantillon|Sans effet|Vent Glace|Paralysie|Mouchoir Choix|Vent Arrière|Vitesse|Aucun résultat|Chercher un Pokémon|Distorsion|Voir plus|Adversaires|Comparer à mon équipe',
 de:'Regelwerk|Aktuell|Nur Meta|Teams|Endinitiative|Verteilung|Effekt|Alle|Deine Verteilung|Leeren|Punkte|Wesen|Hinzufügen|Basis|Stufen|Dein Team|Filter|Vorherige anzeigen|Stichprobe|Ohne Effekt|Eissturm|Paralyse|Wahlschal|Rückenwind|Initiative|Keine Treffer|Pokémon suchen|Bizarroraum|Mehr anzeigen|Gegner|Mit meinem Team vergleichen',
 it:'Regolamento|Attuale|Solo meta|squadre|Velocità finale|Distribuzione|Modificatore|Tutti|La tua distribuzione|Cancella|Punti|Natura|Aggiungi|Base|Livelli|La tua squadra|Filtri|Vedi precedenti|Campione|Nessun effetto|Ventogelato|Paralisi|Stolascelta|Ventoincoda|Velocità|Nessun risultato|Cerca Pokémon|Distortozona|Mostra altro|Avversari|Confronta con la mia squadra',
 pt:'Regulamento|Atual|Só meta|equipes|Velocidade final|Distribuição|Modificador|Todos|Sua distribuição|Limpar|Pontos|Natureza|Adicionar|Base|Níveis|Sua equipe|Filtros|Ver anteriores|Amostra|Sem efeito|Vento Gelado|Paralisia|Lenço Escolha|Vento de Cauda|Velocidade|Sem resultados|Buscar Pokémon|Sala de Truques|Ver mais|Adversários|Comparar com minha equipe',
 ja:'レギュレーション|現在|環境のみ|チーム|最終素早さ|配分|補正|すべて|自分の配分|クリア|ポイント|性格|追加|種族値|段階|自分のチーム|絞り込み|前を表示|サンプル|補正なし|こごえるかぜ|まひ|こだわりスカーフ|おいかぜ|素早さ|該当なし|ポケモン検索|トリックルーム|もっと見る|相手|自分のチームと比較',
 ko:'레귤레이션|현재|메타만|팀|최종 스피드|분배|보정|전체|내 분배|초기화|포인트|성격|추가|종족값|단계|내 팀|필터|이전 보기|표본|보정 없음|얼다바람|마비|구애스카프|순풍|스피드|결과 없음|포켓몬 검색|트릭룸|더 보기|상대|내 팀과 비교',
 zh:'規則|目前|僅主流|隊伍|最終速度|分配|修正|全部|我的分配|清除|點數|性格|新增|種族值|級別|我的隊伍|篩選|顯示前項|樣本|無修正|冰凍之風|麻痺|講究圍巾|順風|速度|沒有結果|搜尋寶可夢|戲法空間|顯示更多|對手|與我的隊伍比較'
 }
 const T=(idiomas[document.documentElement.lang.slice(0,2)]||idiomas.es).split('|')
 const mods=[['',T[19]],['hielo','−1 · '+T[20]],['par',T[21]],['pan',T[22]],['mas1','+1'],['mas2','+2'],['tw',T[23]]]
 const opciones=a=>a.map(([v,t])=>`<option value="${esc(String(v))}">${esc(t)}</option>`).join('')
 const cualquiera=['*',T[7]]
 const actual=M.reg
 const todos=D.mons.filter(m=>!m.bo).sort((a,b)=>a.e.localeCompare(b.e))
 const porId=new Map(todos.map(m=>[m.n,m]))
 const propios=U.propios8??={}
 const $=s=>c.querySelector(s)
 c.innerHTML=`<div><h2>¿Quién va primero?</h2><small>Toca un Pokémon para ver cuántos puntos de velocidad necesitan los tuyos para ir antes.</small></div>
 <style>
 #tx:has(#vel8){grid-template-columns:minmax(0,1fr);min-width:0}
 #tx:has(#vel8)>*{min-width:0}
 #controles8,#controles8 form,#controles8 .grid8{display:grid;gap:10px;min-width:0}
 #controles8 .grid8{grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));align-items:end}
 #controles8 .grid8:first-child{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 #controles8 .grid8:first-child label{grid-column:1/-1}
 #controles8 :is(label,input,select,button){min-width:0;width:100%;overflow-wrap:anywhere}
 #controles8 :is(input,select,button,summary){min-height:44px}
 #controles8 summary{cursor:pointer;padding:10px 0;font-weight:700}
 #controles8 button[aria-pressed=true]{background:var(--pri);color:white}
 #vel8 .nivel8{width:24%;vertical-align:top;text-align:center;overflow-wrap:anywhere}
 #vel8 .nivel8 strong{display:block;font-size:1.3em;color:var(--pri)}
 #vel8 .linea8{padding:7px;overflow-wrap:anywhere;display:flow-root}
 #vel8 .linea8+.linea8{border-top:1px solid var(--line)}
 #vel8 .linea8 button{white-space:normal;text-align:left;overflow-wrap:anywhere;max-width:100%;min-height:36px}
 #vel8 .linea8.mio8{background:var(--soft);border-radius:8px}
 #vel8 .det8{clear:both;font-weight:400}
 </style>
 <div id="controles8" data-nt>
 <div class="grid8"><label>${T[0]}<select id="reg8">${opciones(['M-D','M-C','M-B','M-A'].map(k=>[k,k+(k===actual?' · '+T[1]:'')]))}</select></label>
 <button id="filtro8">${T[2]}</button><button id="raro8">${T[27]}</button></div>
 <small id="muestra8"></small>
 <div class="grid8"><label>${T[26]}<input type="search" id="busca8" placeholder="Garchomp" autocomplete="off"></label>
 <label>${T[29]} · ${T[6]}<select id="mod8">${opciones(mods)}</select></label></div>
 <details><summary>${T[16]}</summary><button type="button" id="torneos8"></button><div class="grid8">
 <label>${T[4]} ≥<input type="number" min="0" id="min8" inputmode="numeric"></label>
 <label>${T[4]} ≤<input type="number" min="0" id="max8" inputmode="numeric"></label>
 <label>${T[5]}<select id="rep8">${opciones([cualquiera,['max','32 · ↑'],['cero','0 · ='],['manual',T[8]],['equipo',T[15]]])}</select></label>
 <label>${T[6]}<select id="ef8">${opciones([cualquiera,...mods])}</select></label></div></details>
 <details id="manual8"><summary>${T[8]}</summary>
 <form><label>Pokémon<select id="mon8" required></select></label>
 <div class="grid8"><label>${T[10]} (0–32)<input id="p8" type="number" min="0" max="32" required inputmode="numeric" value="32"></label>
 <label>${T[11]}<select id="nat8">${opciones([['Hardy','= ×1'],['Jolly','↑ ×1.1'],['Brave','↓ ×0.9']])}</select></label>
 <label>${T[6]}<select id="propMod8">${opciones(mods)}</select></label>
 <button type="submit">${T[12]}</button></div></form></details>
 <div class="grid8"><small role="status"></small><button id="limpia8">${T[9]}</button></div></div>
 <button id="prev8" hidden data-nt>${T[17]}</button>
 <table id="vel8" aria-label="${T[14]}"><thead data-nt><tr><th class="nivel8">${T[4]}</th><th>Pokémon · ${T[13]} · ${T[5]} · ${T[6]}</th></tr></thead><tbody></tbody></table>
 <button class="mas" hidden data-nt>${T[28]}</button>`
 const reg=$('#reg8'),busca=$('#busca8'),filtro=$('#filtro8'),raro=$('#raro8'),mod=$('#mod8'),mon=$('#mon8'),ef=$('#ef8'),rep=$('#rep8'),min=$('#min8'),max=$('#max8'),pm=$('#propMod8')
 const torneos=$('#torneos8')
 torneos.textContent=({es:'Solo los de torneos y equipos',en:'Tournaments and teams only',fr:'Tournois et équipes uniquement',it:'Solo tornei e squadre',pt:'Só torneios e equipes',de:'Nur Turniere und Teams',ja:'大会とチームのみ',ko:'대회 및 팀만',zh:'僅限比賽與隊伍'})[document.documentElement.lang.slice(0,2)]||T[2]
 const mas=$('.mas'),prev=$('#prev8'),manual=$('#manual8')
 mod.value=U.mod8||''
 reg.value=U.reg8||actual
 let lista,meta,inicio,fin,abierto
 function prepara(){
  const r=U.reg8=reg.value,h=archivo[r]
  torneos.hidden=r!==actual
  if(torneos.hidden)U.torneos8=false
  lista=todos.filter(m=>desde8(m.n)<=r)
  meta=new Set(h?h[2].split(' '):r===actual?M.uso.map(u=>u[0]):[])
  const muestra=h?`<a href="https://victoryroad.pro/${h[0]}/" target="_blank" rel="noopener">${h[1]}</a> · Top 8 (8 ${T[3]})`:`${esc(M.fu1)} · ${esc(M.fechaUso)} · ${M.muestra.toLocaleString(document.documentElement.lang)} ${T[3]}`
  $('#muestra8').innerHTML=T[18]+' · '+muestra+' · '+meta.size+' Pokémon'
  mon.replaceChildren()
  if(manual.open)carga()
  pinta()
 }
 function valida(){
  const mega=porId.get(mon.value)?.of
  pm.querySelector('[value=pan]').disabled=!!mega
  if(mega&&pm.value==='pan')pm.value=''
 }
 function carga(){
  if(!mon.length)mon.innerHTML=opciones(lista.map(m=>[m.n,m.e]))
  valida()
 }
 manual.ontoggle=()=>{if(manual.open)carga();else if(manual.isConnected)delete U.edita8}
 $('#controles8 form').oninput=()=>{U.edita8=[mon.value,$('#p8').value,$('#nat8').value,pm.value]}
 mon.onchange=valida
 const equipo=()=>{const t=cur();return (t?.reg||actual)===reg.value?t?.mons||[]:[]}
 const detalle=v=>{const L=equipo();return `<div class="det8">${L.length?L.map(x=>{const f=forma(x),pan=x.i==='choicescarf'?1.5:1,vel=p=>Math.floor(stat(f,{...x,p:x.p.map((n,k)=>k===5?p:n)},5)*pan),yo=vel(x.p[5]),n=Azar.puntosPara(vel,v,U.tr);
    return `<p>${ficha(f,28,!!f.of)}<b data-nt>${esc(f.e)}</b> <span data-nt>${yo}</span> ${(U.tr?yo<v:yo>v)?'<span>Ya va antes</span>':n===null?'<span>No llega ni con todo</span>':U.tr?`<span>Bájale la velocidad a ${n} puntos</span>`:`<span>Necesita ${n} puntos</span>`}</p>`}).join(''):'<p>Crea un equipo para comparar los tuyos.</p>'}</div>`}
 function pinta(modo,objetivo){
  const q=nk(busca.value.trim()),grupos=new Map()
  filtro.setAttribute('aria-pressed',!!U.solo8)
  torneos.setAttribute('aria-pressed',!!U.torneos8)
  const usados=U.torneos8?new Set([...meta,...M.equipos.filter(e=>e.regulacion===reg.value).flatMap(e=>e.m.map(x=>forma(x).n))]):null
  raro.setAttribute('aria-pressed',!!U.tr)
  const agrega=(m,p,n,k,tipo,id)=>{
   if(!m||desde8(m.n)>reg.value)return
   if(m.of&&k==='pan')k=''
   const v=modV8(stat(m,{n,p:[0,0,0,0,0,p]},5),k,m.of)
   if(!grupos.has(v))grupos.set(v,[])
   grupos.get(v).push({m,p,n,k,tipo,id})
  }
  for(const m of lista){
   if((U.solo8&&!meta.has(m.n))||(usados&&!usados.has(m.n)))continue
   const k=mod.value
   agrega(m,32,'Jolly',k,'max',m.n+'|max')
   agrega(m,0,'Hardy',k,'cero',m.n+'|0')
  }
  equipo().forEach((x,i)=>agrega(forma(x),x.p[5],x.n,x.i==='choicescarf'?'pan':'','equipo','e'+i))
  for(const x of propios[reg.value]||[])agrega(porId.get(x.s),x.p,x.n,x.k,'manual',x.id)
  let puesto=1
  const niveles=[]
  for(const v of [...grupos.keys()].sort((a,b)=>U.tr?a-b:b-a)){
   const g=grupos.get(v)
   const filas=g.filter(({m,k,tipo})=>nk(m.e,m.n,m.es||'').includes(q)&&(rep.value==='*'||rep.value===tipo)&&(ef.value==='*'||ef.value===k))
   if(filas.length&&v>=+min.value&&(!max.value||v<=+max.value))niveles.push({v,puesto,filas})
   puesto+=g.length
  }
  if(modo==='mas')fin+=20
  else if(modo==='prev')inicio=Math.max(0,inicio-20)
  else if(modo!=='detalle'){
   inicio=objetivo?Math.max(0,niveles.findIndex(g=>g.filas.some(x=>x.id===objetivo))-2):0
   fin=inicio+20
   abierto=null
  }
  prev.hidden=!inicio
  mas.hidden=fin>=niveles.length
  $('[role=status]').textContent=niveles.length?T[14]+' · '+(inicio+1)+'–'+Math.min(fin,niveles.length)+' / '+niveles.length:T[25]
  const linea=({m,p,n,k,tipo,id},v)=>{
   const yo=tipo==='manual'||tipo==='equipo'
   const signo=['Jolly','Timid','Hasty','Naive'].includes(n)?'↑':['Brave','Quiet','Relaxed','Sassy'].includes(n)?'↓':'='
   const prefijo=tipo==='manual'?T[8]:tipo==='equipo'?T[15]:''
   return `<div class="linea8 ${yo?'mio8':''}">${ficha(m,32,!!m.of)}<button class="lk" data-v8="${esc(id)}" aria-expanded="${abierto===id}" title="${T[30]}"><span data-nt>${esc(m.e)}</span></button>
    <small data-nt>${prefijo?'<b>'+prefijo+'</b> · ':''}${T[13]} ${m.b[5]} · ${p} ${signo} · ${mods.find(a=>a[0]===k)[1]}</small>${abierto===id?detalle(v):''}</div>`
  }
  $('tbody').innerHTML=niveles.slice(inicio,fin).map(({v,puesto,filas})=>`<tr><th class="nivel8" scope="row" data-nt><strong>${v}</strong><small>#${puesto}</small><small title="${T[23]}">${T[23]}<br>${filas.every(x=>x.k==='tw')?'✓':2*v}</small></th><td>${filas.map(x=>linea(x,v)).join('')}</td></tr>`).join('')
  if(objetivo)[...c.querySelectorAll('[data-v8]')].find(b=>b.dataset.v8===objetivo)?.scrollIntoView({block:'center'})
 }
 function limpiaFiltros(){
  busca.value=min.value=max.value=''
  rep.value=ef.value='*'
 }
 $('#controles8 form').onsubmit=e=>{
  e.preventDefault()
  const x={s:mon.value,p:+$('#p8').value,n:$('#nat8').value,k:pm.value}
  x.id=Object.values(x).join('|')
  const a=propios[reg.value]??=[]
  if(!a.some(y=>y.id===x.id))a.unshift(x)
  delete U.edita8
  manual.open=false
  limpiaFiltros()
  pinta('',x.id)
 }
 $('#limpia8').onclick=()=>{
  delete U.edita8
  delete propios[reg.value]
  U.tr=U.solo8=U.torneos8=false
  mod.value=U.mod8=''
  limpiaFiltros()
  $('#controles8 form').reset()
  valida()
  pinta()
 }
 reg.onchange=()=>{delete U.edita8;limpiaFiltros();prepara()}
 mod.onchange=()=>{U.mod8=mod.value;ef.value='*';pinta()}
 torneos.onclick=()=>{U.solo8=false;U.torneos8=!U.torneos8;pinta()}
 filtro.onclick=()=>{U.torneos8=false;U.solo8=!U.solo8;pinta()}
 raro.onclick=()=>{U.tr=!U.tr;pinta()}
 ef.oninput=()=>{if(ef.value!=='*')mod.value=U.mod8=ef.value;pinta()}
 for(const e of [busca,min,max,rep])e.oninput=()=>pinta()
 mas.onclick=()=>pinta('mas')
 prev.onclick=()=>pinta('prev')
 $('tbody').onclick=e=>{
  const b=e.target.closest('[data-v8]')
  if(!b)return
  const k=b.dataset.v8
  abierto=abierto===k?null:k
  pinta('detalle')
  ;[...c.querySelectorAll('[data-v8]')].find(x=>x.dataset.v8===k)?.focus({preventScroll:true})
 }
 prepara()
 if(U.edita8){
  manual.open=true
  carga()
  ;[mon.value,$('#p8').value,$('#nat8').value,pm.value]=U.edita8
  valida()
 }
}

function entrenar({M,D,esc,forma,ficha,stat,velo,lado,golpe,elegido4,mov,ha,nk,mejores}){
 const c=document.querySelector('#practica');
 if(c.childElementCount)return;
 const equipos=M.equipos.slice().sort((a,b)=>Number(a.faltas.some(f=>f.length))-Number(b.faltas.some(f=>f.length)));
 if(!equipos.length){c.textContent='Todavía no hay equipos verificados para esta regulación.';return}
 const nombres=e=>e.m.map(x=>forma(x).e).join(', ');
 const indice=equipos.map(e=>nk(e.nombre,e.codigo,nombres(e)));
 const distinto=equipos.findIndex(e=>e.m.filter(x=>equipos[0].m.some(y=>y.s===x.s)).length<4);
 const seleccion=[0,distinto<0?Math.min(1,equipos.length-1):distinto],niveles=['Fácil','Normal','Difícil'];
 let nivel=1,elegidos=[],bandos,viento,raro,turno,cronica,claves;
 const titulo=`<div class="intro8"><small>1 de 2 · ${M.reg} · 4 contra 4</small><h2>Elige los equipos</h2><p>Puedes usar estos dos o cambiarlos.</p></div>`;
 const boton=(id,t)=>`<button id="${id}" class="go">${t}</button>`;
 const ver=(x,t=36)=>ficha(x.mundo||forma(x),t,!!(x.mundo||forma(x)).of,true)+esc((x.mundo||forma(x)).e);
 function vista(html){
  c.innerHTML=html;
  c.scrollIntoView({block:'start'})
 }
 function inicio(){
  elegidos=[];
  vista(`${titulo}<div class="par8">${['Tu equipo','Equipo rival'].map((n,i)=>`<article class="box">
  <div class="cab8"><h3>${n}</h3><button class="buscar8" aria-expanded="false">Cambiar</button></div><input hidden type="search" aria-label="Buscar en ${n}" placeholder="Nombre, Pokémon o ID" autocomplete="off" enterkeyhint="search"><div class="lista8" hidden></div>
  <p class="nom8" data-nt></p><div class="plantilla8"></div><small></small></article>`).join('')}</div>
  <div class="pasos8"><label>Nivel <select id="nivel8">${niveles.map((n,j)=>`<option value="${j}" ${nivel===j?'selected':''}>${n}</option>`).join('')}</select></label>${boton('elige8','Elegir mis 4 Pokémon →')}</div>
  <details><summary>Cómo se juega</summary><p>Dos Pokémon salen juntos. Pulsa Cambiar para elegir una reserva en vez de atacar. Los cambios se hacen antes de los ataques. Si uno cae y hay dos reservas, eliges el relevo. Los ataques siempre aciertan y hacen daño medio. Los ataques de grupo solo alcanzan a los rivales. Se incluyen Protección, Sorpresa, Viento Afín y Espacio Raro. Se omiten otros efectos secundarios, cambios de clima y movimientos de apoyo. A los 30 turnos gana quien conserve más Pokémon.</p></details>`);
  const seguir=c.querySelector('#elige8');
  c.querySelectorAll('article').forEach((a,i)=>{
   const lista=a.querySelector('.lista8'),input=a.querySelector('input'),buscar=a.querySelector('.buscar8'),nombre=a.querySelector('.nom8'),seis=a.querySelector('.plantilla8');
   let tope=12,espera=0;
   function muestra(){
    const e=equipos[seleccion[i]];
    nombre.textContent=e.nombre;
    seis.innerHTML=e.m.map(x=>`<span>${ver(x,36)}</span>`).join('');
    a.querySelector('small').textContent=e.faltas.some(f=>f.length)?'Faltan datos. Usaremos valores aproximados.':'';
   }
   // Solo se dibujan los que se ven: hay miles de equipos
   function filtra(){
    const w=input.value.trim().split(/[\s,;+]+/).map(t=>nk(t)).filter(Boolean),L=[];
    let hay=false;
    for(let j=0;j<equipos.length;j++)if(w.every(t=>indice[j].includes(t))){if(L.length===tope){hay=true;break}L.push(j)}
    lista.innerHTML=L.map(j=>{const e=equipos[j];return `<button class="op8" data-j="${j}" aria-pressed="${j===seleccion[i]}"><b data-nt>${esc(e.nombre)}</b><span class="seis8">${e.m.map(x=>ficha(forma(x),32,!!forma(x).of)).join('')}</span>${e.codigo||e.evento?`<small data-nt>${esc([e.codigo&&'ID '+e.codigo,e.evento].filter(Boolean).join(' · '))}</small>`:''}</button>`}).join('')+(hay?'<button data-mas>Ver más</button>':L.length?'':'<p>Sin resultados</p>')
   }
   function abre(si){
    input.hidden=lista.hidden=!si;nombre.hidden=seis.hidden=si;
    buscar.setAttribute('aria-expanded',String(si));buscar.textContent=si?'Cerrar':'Cambiar';
    if(si){input.value='';tope=12;filtra();lista.scrollTop=0;if(matchMedia('(pointer:fine)').matches)input.focus()}
   }
   buscar.onclick=()=>abre(input.hidden);
   input.oninput=()=>{clearTimeout(espera);espera=setTimeout(()=>{tope=12;filtra();lista.scrollTop=0},120)};
   lista.onclick=ev=>{
    const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.j===undefined){const n=tope,y=lista.scrollTop;tope+=24;filtra();lista.scrollTop=y;lista.children[n]?.focus({preventScroll:true});return}
    seleccion[i]=+b.dataset.j;muestra();abre(false);buscar.focus({preventScroll:true})
   };
   muestra()
  });
  seguir.onclick=()=>{nivel=+c.querySelector('#nivel8').value;elige();c.scrollIntoView()}
 }
 function elige(){
  const [yo,rival]=seleccion.map(j=>equipos[j]),fichas=preparar(yo,0);
  const n=elegidos.length;
  c.innerHTML=`<div class="intro8" aria-live="polite"><small>2 de 2 · ${niveles[nivel]}</small><h2>Elige tus Pokémon · ${n}/4</h2>
  <p>${['Elige quién sale primero.','Elige a su compañero de salida.','Elige tu primera reserva.','Elige tu última reserva.','¡Todo listo! Los dos primeros salen juntos.'][n]} ${n?'Toca de nuevo para quitar.':''}</p></div>
  <div class="par8 fichas8">${fichas.map((x,j)=>{const pos=elegidos.indexOf(j)+1;return `<button data-pick="${j}" aria-pressed="${!!pos}" ${!pos&&n===4?'disabled':''}><strong>${ver(x,42)}</strong><b>${pos?(pos<3?'Salida '+pos:'Reserva '+(pos-2)):'+ Elegir'}</b><small>${esc(opcionesPrevias(x).map(mov).join(' · '))}</small></button>`}).join('')}</div>
  <div class="pasos8"><button id="volver8">Cambiar equipos</button>${boton('jugar8',n===4?'Empezar combate':'Falta'+(n===3?'':'n')+' '+(4-n)+' por elegir')}</div>
  <div class="box"><b>Equipo rival</b><div class="plantilla8">${rival.m.map(x=>`<span>${ver(x,36)}</span>`).join('')}</div></div>`;
  c.querySelectorAll('[data-pick]').forEach((b,j)=>b.onclick=()=>{elegidos=elegidos.includes(j)?elegidos.filter(k=>k!==j):[...elegidos,j];elige();c.querySelectorAll('[data-pick]')[j].focus({preventScroll:true})});
  c.querySelector('#volver8').onclick=inicio;
  const b=c.querySelector('#jugar8');b.disabled=elegidos.length!==4;b.onclick=empezar
 }
 const defensa=['protect','detect','spikyshield','kingsshield','banefulbunker','silktrap','burningbulwark'];
 const ataque=k=>D.moves[k]&&D.moves[k].c!=='-';
 const opcionesPrevias=x=>x.m.filter(k=>ataque(k)||defensa.includes(k)||k==='tailwind'||k==='trickroom');
 function preparar(e,i){
  return e.m.map((base,j)=>{
   const x={...base,i:base.i},f=e.faltas[j]||[],set=elegido4(x.s);
   for(const [dato,k] of [['objeto','i'],['habilidad','a'],['naturaleza','n'],['puntos','p']])if(f.includes(dato)&&set[k])x[k]=set[k];
   x.m=[...new Set([...x.m,...set.m,...mejores(x.s)].filter(Boolean))].slice(0,4);
   if(!x.m.some(k=>ataque(k)&&k!=='fakeout'))x.m[Math.min(x.m.length,3)]=mejores(x.s)[0]||'struggle';
   x.bando=i;x.mundo=forma(x);x.max=x.ps=stat(x.mundo,x,0);x.nuevo=true;x.cache=new Map;
   return x
  })
 }
 const vivos=i=>bandos[i].filter(x=>x.ps>0),activos=i=>vivos(i).slice(0,2);
 const velocidad=x=>velo(x,{},lado())*(viento[x.bando]?2:1);
 const antes=(a,b,tr=raro)=>tr?velocidad(b)-velocidad(a):velocidad(a)-velocidad(b);
 function danio(x,y,k){
  if(!x.cache.has(y))x.cache.set(y,{});
  const memoria=x.cache.get(y);
  if(memoria[k]===undefined){
   const r=golpe(x,y,k,{},true);
   memoria[k]=r?Math.round((r.l+r.h)/2):0
  }
  return memoria[k]
 }
 const impacto=(x,y)=>Math.min(1.2,Math.max(0,...x.m.filter(ataque).map(k=>danio(x,y,k)))/y.max);
 // Puntuar parejas por cobertura, supervivencia y ventaja de velocidad sobre los seis.
 function ventaja(p,otros,k){
  const inv=k==='trickroom'?!raro:raro;
  return p.reduce((s,x)=>s+otros.reduce((t,y)=>{
   const dif=velocidad(x)*(k==='tailwind'&&!viento[x.bando]?2:1)-velocidad(y);
   return t+Math.sign(inv?-dif:dif)
  },0),0)/otros.length
 }
 function maquina(lista,otros){
  const valor=p=>otros.reduce((s,y)=>s+Math.max(...p.map(x=>impacto(x,y)))-.5*Math.min(...p.map(x=>impacto(y,x))),0);
  let mejor=-Infinity,pareja;
  for(const [j,x] of lista.entries())for(const y of lista.slice(j+1)){
   const par=[x,y],opciones=['',...par.flatMap(z=>z.m.filter(k=>['tailwind','trickroom'].includes(k)))];
   const puntos=valor(par)+.45*Math.max(...opciones.map(k=>ventaja(par,otros,k)))+(nivel===0?Math.random():0);
   if(puntos>mejor){mejor=puntos;pareja=par}
  }
  while(pareja.length<4){
   const puntos=x=>valor([...pareja,x])+valor([x])*.35;
   pareja.push(lista.filter(x=>!pareja.includes(x)).sort((a,b)=>puntos(b)-puntos(a))[0])
  }
  return pareja
 }
 function empezar(){
  viento=[0,0];raro=0;turno=1;cronica=[];claves=[];
  const [yo,rival]=seleccion.map((j,i)=>preparar(equipos[j],i));
  bandos=[elegidos.map(j=>yo[j]),maquina(rival,yo)];
  for(const lado of bandos){
   let mega=false;
   for(const x of lado)if(x.mundo.of){
    if(mega){x.i='';delete x.formaPublicada;x.mundo=forma(x)}
    mega=true
   }
   lado.forEach(x=>x.cache.clear())
  }
  tablero()
 }


 function opciones(x){
  const rivales=activos(1-x.bando);
  const lista=x.m.flatMap(k=>{
   if(defensa.includes(k))return x.protegido?[]:[{x,k}];
   if(k==='tailwind'||k==='trickroom')return [{x,k}];
   if(!ataque(k)||k==='fakeout'&&!x.nuevo)return [];
   return D.moves[k].g?[{x,k,grupo:rivales}]:rivales.map(y=>({x,k,y}))
  });
  return lista.length?lista:rivales.map(y=>({x,k:'struggle',y}))
 }
 function decide(){
  const p=activos(1),otros=activos(0),plan=[],previsto=new Map;
  for(const x of p){
   const lista=opciones(x);
   function puntua({k,y,grupo}){
    if(nivel===0)return Math.random();
    if(defensa.includes(k))return nivel===2&&p.length>1&&x.ps<x.max*.35&&otros.some(a=>antes(a,x)>0&&impacto(a,x)*x.max>=x.ps)?.85:0;
    if(!ataque(k)){
     if(plan.some(a=>!ataque(a.k))||k==='tailwind'&&viento[1])return -1;
     return (ventaja(p,otros,k)-ventaja(p,otros))*.72
    }
    return (grupo||[y]).reduce((s,z)=>{
     const ps=z.ps-(previsto.get(z)||0),d=danio(x,z,k);
     if(ps<=0||!d)return s;
     return s+Math.min(d,ps)/z.max+(d>=ps?.7:0)+(nivel===2?.35*impacto(z,x)+(k==='fakeout'?1:0):0)
    },0)
   }
   const a=lista.map(o=>({...o,score:puntua(o)})).sort((a,b)=>b.score-a.score)[0];
   plan.push(a);
   if(nivel===2&&ataque(a.k))for(const y of a.grupo||[a.y])previsto.set(y,(previsto.get(y)||0)+danio(x,y,a.k))
  }
  return plan
 }
 const nombre=x=>(x.bando?'Rival · ':'Tú · ')+x.mundo.e;
 function aplicarCambios(cambios,log){
  for(const [sale,entra] of cambios){
   const lado=bandos[0],a=lado.indexOf(sale),b=lado.indexOf(entra);
   lado[a]=entra;lado[b]=sale;
   sale.protegido=false;entra.nuevo=true;
   log.push(nombre(sale)+' vuelve a la reserva. Entra '+entra.mundo.e+'.')
  }
 }
 function jugar(acciones){
  // La máquina elige antes del cambio. El ataque rival sigue dirigido a esa posición.
  const rivales=decide(),log=[],bloqueados=new Set,escudos=new Set;
  const cambios=new Map(acciones.filter(a=>a.entra).map(a=>[a.x,a.entra]));
  if(new Set(cambios.values()).size!==cambios.size)return;
  aplicarCambios(cambios,log);
  const presentes=[...activos(0),...activos(1)];
  for(const a of rivales){
   if(a.y)a.y=cambios.get(a.y)||a.y;
   if(a.grupo)a.grupo=a.grupo.map(y=>cambios.get(y)||y)
  }
  const cola=[...acciones.filter(a=>!a.entra),...rivales];
  for(const a of cola){
   a.prioridad=(D.moves[a.k]?.r||0)+Number(ha(a.x)==='prankster'&&!ataque(a.k));
   a.suerte=Math.random();a.x.protegido=false
  }
  // Volver a ordenar tras cada acción para aplicar Viento Afín en el mismo turno.
  while(cola.length){
   cola.sort((a,b)=>b.prioridad-a.prioridad||antes(b.x,a.x)||a.suerte-b.suerte);
   const {x,k,y,grupo}=cola.shift();
   if(!x.ps||bloqueados.has(x))continue;
   const frase=nombre(x)+' usa '+mov(k);
   if(defensa.includes(k)){escudos.add(x);x.protegido=true;log.push(frase);continue}
   if(k==='tailwind'||k==='trickroom'){
    if(k==='tailwind')viento[x.bando]=4;
    else raro=raro?0:5;
    const efecto=frase+'. '+(k==='tailwind'?'Su lado duplica la velocidad.':raro?'Ahora van primero los lentos.':'Vuelve el orden normal.');
    log.push(efecto);claves.push(efecto);continue
   }
   const destinos=grupo||[y.ps?y:presentes.find(z=>z.bando!==x.bando&&z.ps)];
   for(const z of destinos){
    if(!z?.ps)continue;
    if(escudos.has(z)){log.push(frase+'. '+z.mundo.e+' se protege.');continue}
    const d=Math.min(z.ps,danio(x,z,k));z.ps-=d;
    if(d&&k==='fakeout')bloqueados.add(z);
    const linea=frase+' contra '+z.mundo.e+' · '+d+' PS'+(!z.ps?' y lo debilita.':d&&k==='fakeout'?'. Pierde su acción.':'');
    log.push(linea);if(!z.ps)claves.push(linea)
   }
  }
  presentes.forEach(x=>x.nuevo=false);
  viento=viento.map(v=>Math.max(0,v-1));raro=Math.max(0,raro-1);
  cronica.unshift({turno,log});turno++;
  relevo(presentes,log)
 }
 function relevo(presentes,log){
  const bajas=presentes.filter(x=>!x.bando&&!x.ps);
  const reservas=vivos(0).filter(x=>!presentes.includes(x));
  if(bajas.length===1&&reservas.length===2&&vivos(1).length&&turno<=30){
   vista(`<div class="intro8"><h3>Elige el relevo</h3><p>${esc(bajas[0].mundo.e)} se ha debilitado. El relevo entra sin gastar una acción.</p></div>
   <small>Rivales en el campo · ${activos(1).map(x=>esc(x.mundo.e)).join(', ')}</small>
   <div class="par8 relevos8">${reservas.map((x,j)=>`<button data-relevo="${j}"><strong>${ver(x,42)}</strong>${vida(x)}</button>`).join('')}</div>${historia()}`);
   c.querySelectorAll('[data-relevo]').forEach((b,j)=>b.onclick=()=>{
    const entra=reservas[j];
    bandos[0]=[...presentes.filter(x=>!x.bando).map(x=>x.ps?x:entra),reservas[1-j],bajas[0]];
    log.push(nombre(entra)+' entra al campo.');tablero()
   });
   return
  }
  tablero()
 }
 function vida(x){
  const pct=Math.max(1,Math.floor(100*x.ps/x.max));
  return `<span class="vida8" data-estado="${pct<=20?'baja':pct<=50?'media':'alta'}">
   <span class="datosVida8"><b>${pct}%</b><span>${x.ps} / ${x.max} PS</span></span>
   <span class="pista8"><progress aria-label="Vida de ${esc(x.mundo.e)}" max="${x.max}" value="${x.ps}"></progress></span>
  </span>`
 }
 function mando(x,menu,reservas){
  const opciones=menu.map(({k,y,grupo},n)=>`<option value="${n}">${esc(mov(k))}${y?' → '+esc(y.mundo.e):grupo?' → Rivales':''}</option>`).join('');
  return `<label class="accion8"><select aria-label="Acción de ${esc(x.mundo.e)}">${opciones}</select><span aria-hidden="true"></span></label>
   ${reservas.length?`<span class="entra8" role="status"></span>
   <button data-cambiar aria-expanded="false" aria-label="Cambiar a ${esc(x.mundo.e)}">Cambiar</button>
   <div class="cambios8" hidden>${reservas.map((r,j)=>`<button data-reserva="${j}">${ver(r,28)}<small>${r.ps}/${r.max} PS</small></button>`).join('')}</div>`:''}`
 }
 function campo(i,menus,reservas){
  const banco=vivos(i).slice(2);
  return `<div class="campo8"><div class="cab8"><b>${i?'Rival':'Tu equipo'}</b><small>${viento[i]?'Viento Afín ×2 ('+viento[i]+') · ':''}${vivos(i).length} en pie</small></div>
  <div class="par8">${activos(i).map((x,j)=>`<article class="box combatiente8"><strong>${ver(x,48)}</strong>
   ${vida(x)}<small>Velocidad · ${velocidad(x)}</small>
   ${i?'':mando(x,menus[j],reservas)}</article>`).join('')}</div>
  <small class="reservas8">Reserva · ${banco.map(x=>`<span>${ver(x,24)}</span>`).join('')||'Ninguna'}</small></div>`
 }

 const historia=()=>cronica.map(({turno,log},i)=>`<details class="box" ${i?'':'open'}><summary>Qué pasó en el turno ${turno}</summary>${log.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`).join('');
 function tablero(){
  const a=vivos(0).length,b=vivos(1).length;
  if(!a||!b||turno>30){
   const bajas=claves.filter(t=>t.endsWith('debilita.')),control=claves.find(t=>!bajas.includes(t));
   vista(`<article class="box"><h2>${a===b?'Empate':a>b?'¡Has ganado!':'Ha ganado la máquina'}</h2>
   <p>${niveles[nivel]} · ${turno-1} turnos · En pie quedan ${a} de los tuyos y ${b} del rival.</p>
   <p>${esc(control||'Nadie usó Viento Afín ni Espacio Raro.')}</p>
   ${bajas.length?`<p>Primera baja · ${esc(bajas[0])}</p>`:''}
   ${bajas.length>1?`<p>Última baja · ${esc(bajas.at(-1))}</p>`:''}
   <p>${a>b?'Prueba otra pareja de salida y compara cuántos Pokémon conservas.':'Revisa el primer turno. Prueba a proteger al más vulnerable o a cambiar quién sale primero.'}</p></article>
   <div class="row">${boton('otra8','Repetir combate')}<button id="cambio8">Elegir otros 4</button><button id="fin8">Cambiar equipos</button><a href="#ruta">Mi ruta</a></div>${historia()}`);
   c.querySelector('#otra8').onclick=empezar;c.querySelector('#fin8').onclick=inicio;c.querySelector('#cambio8').onclick=()=>{elegidos=[];elige();c.scrollIntoView()};return
  }
  const menus=activos(0).map(opciones),reservas=vivos(0).slice(2);
  vista(`<div class="cab8"><h3>Turno ${turno} · ${niveles[nivel]}</h3><button id="salir8">Salir</button></div>
  <small>${raro?'Espacio Raro · '+raro+' turnos, lentos primero':'A igual prioridad, va primero el más rápido.'}</small>
  ${campo(1,menus,reservas)}${campo(0,menus,reservas)}
  ${boton('turno8','Jugar turno '+turno+' →')}${historia()}`);
  conectarTurno(menus,reservas)
 }
 function conectarTurno(menus,reservas){
  const controles=[...c.querySelectorAll('.accion8 select')],cambios=new Map;
  function actualiza(){
   controles.forEach((s,i)=>{
    const card=s.closest('article'),entra=cambios.get(i),boton=card.querySelector('[data-cambiar]');
    if(!boton)return;
    s.parentElement.hidden=!!entra;
    const lista=card.querySelector('.cambios8');
    boton.textContent=entra?'Cancelar':lista.hidden?'Cambiar':'Cerrar';
    boton.setAttribute('aria-expanded',String(!lista.hidden));
    boton.setAttribute('aria-label',boton.textContent+' · '+activos(0)[i].mundo.e);
    card.querySelector('.entra8').textContent=entra?'Entra '+entra.mundo.e:'';
    card.querySelectorAll('[data-reserva]').forEach((b,j)=>b.disabled=cambios.get(1-i)===reservas[j])
   })
  }
  controles.forEach((s,i)=>{
   s.onchange=()=>s.nextElementSibling.textContent=s.selectedOptions[0].text;s.onchange();
   const card=s.closest('article'),boton=card.querySelector('[data-cambiar]'),lista=card.querySelector('.cambios8');
   if(!boton)return;
   boton.onclick=()=>{
    if(cambios.delete(i)){actualiza();return}
    lista.hidden=!lista.hidden;
    actualiza()
   };
   card.querySelectorAll('[data-reserva]').forEach((b,j)=>b.onclick=()=>{
    cambios.set(i,reservas[j]);lista.hidden=true;actualiza()
   })
  });
  c.querySelector('#turno8').onclick=()=>{
   const titulares=activos(0);
   jugar(controles.map((s,i)=>cambios.has(i)?{x:titulares[i],entra:cambios.get(i)}:menus[i][s.value]))
  };
  c.querySelector('#salir8').onclick=()=>{if(confirm('¿Dejar este combate y elegir equipos de nuevo?'))inicio()}
 }
 inicio()
}
