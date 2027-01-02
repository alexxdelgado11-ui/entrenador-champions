const MetaVista=(()=>{
 let base,R,nucleos,observador;
 const estado={busca:'',tipo:'',seleccion:'',limites:{}};
 function resumen({M,sinIdRepetido,mega}){
  if(base!==M.equipos){
   base=M.equipos;
   R=MetaDatos.resumen(MetaDatos.prepara(sinIdRepetido(base),mega));
   nucleos=null
  }
  return R
 }
 function grupos(){return nucleos??=MetaDatos.nucleos(R.filas)}
 let ultima;
 async function muestras(api){
  const comunidad=resumen(api);
  const {M,P,NT,mega}=api;
  const {hoy,reciente,antigua}=MetaDatos;
  if(ultima?.base===M.equipos&&ultima.dia===hoy()&&ultima.fin>Date.now())return ultima.promesa;
  const previo=ultima;
  const registro=ultima={base:M.equipos,dia:hoy(),fin:Date.now()+60000};
  return registro.promesa=(async()=>{
   const c=reciente(comunidad.filas);
   c.fuente='comunidad';
   let torneo,alertas=[],incidencias,desconexion=false,cortes={};
   try{
    const {datos}=await import('./fuentes-competitivas.mjs');
    const i=await datos(),p=i.regs[M.reg];
    alertas=i.alertas||[];
    incidencias=i.incidencias;
    if(i.reg!==M.reg||!p?.reciente)throw Error('Meta');
    cortes=p.cortes|| (p.smogon?{'Bo1-0':p.smogon}:{});
    registro.clave=[p.reciente,p.meta,JSON.stringify(cortes),...(i.alertas||[])].join('|');
    if(previo?.base===registro.base&&previo.dia===registro.dia&&previo.clave===registro.clave)return previo.promesa;
    const [json,meta]=await Promise.all([datos(p.reciente),datos(p.meta)]);
    const filas=MetaDatos.abre(json,M.reg,P,NT,mega);
    torneo=reciente(filas);
    if(!torneo.filas.length||meta.fecha!==json.fecha||meta.semana&&meta.semana.n!==torneo.uso.total)throw Error('Meta');
    torneo.fuente='tor';
   }catch{
    registro.clave=null;
    desconexion=true;
    // Un corte de red no debe reemplazar la semana ya verificada por una más antigua.
    if(previo?.base===registro.base){
     const anterior=await previo.promesa;
     torneo=anterior.torneo;
     if(!Object.keys(cortes).length)cortes=anterior.cortes
    }
    registro.fin=Date.now()+60000
   }
   const fecha=r=>r?.filas[0]?.fecha||'';
   const principal=torneo&&fecha(torneo)>=fecha(c)?torneo:c;
   const opciones=[principal,...[torneo,c].filter(r=>r!==principal&&r?.filas.length)];
   return {principal,opciones,comunidad,torneo,cortes,alertas,incidencias,desconexion,antigua:antigua(fecha(principal)),clave:registro.clave??'offline'}
  })()
 }
 function rotulo(r,LG){
  const t=MetaIdioma(LG),f=r.filas;
  if(!f.length)return t.vacio;
  const formato=new Intl.DateTimeFormat(LG,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const rango=formato.formatRange(new Date(f.at(-1).fecha),new Date(f[0].fecha));
  return t[r.fuente||'comunidad']+' · '+rango+' · '+f.length.toLocaleString(LG)+' '+t.equipos
 }
 function abrir(contenedor,api){
  const z=document.createElement('div');
  z.className='mt-main';
  z.textContent=api.tr('Cargando…');
  contenedor.replaceChildren(z);
  let anterior;
  async function carga(){
   const datos=await muestras(api);
   if(!z.isConnected||anterior===datos||anterior?.clave===datos.clave&&anterior.comunidad===datos.comunidad&&anterior.antigua===datos.antigua)return;
   if(anterior&&(z.querySelector('dialog[open]')||z.querySelector('input:focus,select:focus')))return;
   anterior=datos;
   pinta(z,api,datos,datos.principal)
  }
  carga();
  const reloj=setInterval(()=>{
   if(!z.isConnected)return clearInterval(reloj);
   if(!document.hidden&&z.getClientRects().length)carga()
  },60000)
 }
 function avisoFuente(x,t){
  const nombre=({'Pokedata VG':t.presencial,'Limitless Online':t.online,'Victory Road':t.resultados,
   'Pokémon Champions Battle Data':t.juego,Limitless:t.tor})[x.fuente]||
   (x.fuente.startsWith('Smogon ')?t.niveles+' '+x.fuente.slice(7):t.uso);
  return [nombre,x.estado,x.fecha?t.conservado+' '+x.fecha:t.sinMuestra].filter(Boolean).join(' · ')
 }
 function mensual(panel,api,t,cortes){
  const {esc,LG,nom,P}=api;
  const grupo=(k,opciones)=>'<div role="group" aria-label="'+t[k]+'">'+opciones.map((v,i)=>
   '<button data-'+k+'="'+v+'" aria-pressed="'+(i===0)+'">'+(v===0?t.sinCorte:typeof v==='number'?v+'+':v)+'</button>').join('')+'</div>';
  panel.innerHTML='<summary>'+t.niveles+' · Bo1 / Bo3</summary><div class="mt-cortes">'+
   grupo('formato',['Bo1','Bo3'])+grupo('nivel',[0,1500,1630,1760])+
   '<div aria-live="polite"></div><input type="search" aria-label="'+t.buscar+'" placeholder="'+t.buscar+'"><div class="mt-mes-lista"></div></div>';
  const q=s=>panel.querySelector(s),info=q('[aria-live]'),busca=q('input'),lista=q('.mt-mes-lista');
  let turno=0;
  async function carga(){
   const id=++turno,modo=q('[data-formato][aria-pressed=true]').dataset.formato,nivel=+q('[data-nivel][aria-pressed=true]').dataset.nivel;
   const k=cortes[modo+'-'+nivel];
   lista.replaceChildren();busca.hidden=true;busca.oninput=null;
   info.textContent=k?api.tr('Cargando…'):t.sinMuestra;
   if(!k)return;
   try{
    const {datos}=await import('./fuentes-competitivas.mjs');
    const d=await datos(k);
    if(id!==turno||!panel.isConnected)return;
    if((d.formato??'Bo1')!==modo||(d.corte??0)!==nivel||!d.n||!d.lista.length)throw Error('Meta');
    const mes=new Intl.DateTimeFormat(LG,{year:'numeric',month:'long',timeZone:'UTC'}).format(new Date(d.fecha+'-01'));
    const fecha=new Date(MetaDatos.hoy());
    fecha.setUTCDate(0);
    const aviso=d.fecha<fecha.toISOString().slice(0,7)?'<strong class="mt-warning">'+t.conservado+' · </strong>':'';
    info.innerHTML=aviso+'<b>'+mes+' · '+modo+' · '+(nivel?nivel+'+':t.sinCorte)+'</b><br>'+d.n.toLocaleString(LG)+' '+t.combates+
     '<small>'+t.baseUso+(nivel?'. '+t.ponderado:'')+'</small>';
    let limite=10;
    const filas=d.lista.map(([s,v],j)=>({s,v,pos:j+1,nombre:nom(s)}));
    function pintaLista(){
     const texto=api.nk(busca.value).trim();
     const visibles=filas.filter(f=>!texto||api.nk(f.nombre,f.s).includes(texto));
     lista.innerHTML=visibles.slice(0,limite).map(({s,v,pos,nombre})=>{
      const dato=v?v.toLocaleString(LG,{maximumFractionDigits:2})+'%':'&lt;'+(.01).toLocaleString(LG)+'%';
      const fila='<span>#'+pos+' · '+esc(nombre)+'</span><b>'+dato+'</b>';
      return P[s]?'<button data-mes="'+esc(s)+'">'+fila+'</button>':'<div>'+fila+'</div>'
     }).join('')||t.vacio;
     if(visibles.length>limite)lista.insertAdjacentHTML('beforeend','<button data-mas-mes>'+t.mas+'</button>')
    }
    busca.hidden=false;
    busca.oninput=()=>{limite=10;pintaLista()};
    lista.onclick=e=>{
     const b=e.target.closest('button');
     if(b?.dataset.mes)api.dex(b.dataset.mes);
     if(b?.hasAttribute('data-mas-mes')){limite+=20;pintaLista()}
    };
    pintaLista()
   }catch{
    if(id!==turno)return;
    info.innerHTML=t.sinConexion+' <button>'+t.reintentar+'</button>';
    info.querySelector('button').onclick=carga
   }
  }
  for(const b of panel.querySelectorAll('[role=group] button'))b.onclick=()=>{
   for(const v of b.parentNode.children)v.setAttribute('aria-pressed',String(v===b));
   carga()
  };
  panel.ontoggle=()=>{if(panel.open)carga()}
 }
 function pinta(z,api,datos,R){
  const {M,LG,P,NT,TY,KE,esc,nk,nom,mov,obj,hab,imO,ficha}=api;
  let nucleos;
  const t=MetaIdioma(LG),num=n=>n.toLocaleString(LG),total=n=>num(n)+' '+t.equipos;
  const formato=new Intl.NumberFormat(LG,{style:'percent',maximumFractionDigits:1});
  const pct=(n,d)=>n&&n/d<.0005?'&lt;'+formato.format(.001):formato.format(n/d);
  const fecha=new Intl.DateTimeFormat(LG,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const fechas=(a,b)=>[a,b].every(d=>Number.isFinite(Date.parse(d)))?fecha.formatRange(new Date(a),new Date(b)):t.pendiente;
  const rango=l=>l.length?fechas(l.at(-1).fecha,l[0].fecha):'';
  const foto=(s,n=44)=>ficha(P[s],n,!!P[s].of);
  const encabezado=(k,txt)=>`<div class="mt-heading"><h2>${t[k]}</h2>${txt?'<small>'+txt+'</small>':''}</div>`;
  const vacio='<p class="mut">'+t.vacio+'</p>';
  if(!R.filas.length){z.innerHTML='<h2>Meta</h2>'+vacio+'<a class="bt" href="#copiar">'+api.tr('Comunidad')+'</a>';return}
  const n=R.uso.total,etiqueta=rotulo(R,LG),archivo=R===datos.comunidad;
  const aviso=MetaDatos.antigua(R.filas[0].fecha)&&!archivo?'<strong class="mt-warning">'+t.vieja+' · '+R.filas[0].fecha+'</strong>':'';
  const avisos=(datos.incidencias?.map(x=>avisoFuente(x,t))||datos.alertas)
   .map(a=>t.fallo+' · '+a);
  if(datos.desconexion)avisos.unshift(t.sinConexion);
  const fuentes=[...datos.opciones,datos.comunidad].filter(r=>r.filas.length);
  const otras=fuentes.map((r,j)=>r===R?'':'<button data-periodo="'+j+'">'+(r===datos.comunidad?t.historico:t.semana)+' · '+rotulo(r,LG)+'</button>').join('');
  const diario=M.muestra>0&&M.fechaUso&&M.fechaUso<=MetaDatos.hoy()&&M.uso.length&&!/pikalytics|rk9/i.test(M.fu1+' '+M.fu2)&&
   M.uso.every(([,v])=>Number.isFinite(v)&&v>=0&&v<=100)?
   '<details><summary>'+t.diario+' · '+M.fechaUso+' · '+t.muestra+' '+num(M.muestra)+'</summary>'+
    (MetaDatos.antigua(M.fechaUso)?'<strong class="mt-warning">'+t.vieja+' · '+M.fechaUso+'</strong>':'')+
    [...M.uso].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v],j)=>'<button data-diario="'+esc(k)+'">'+(j+1)+' · '+esc(nom(k))+' · '+num(v)+'%</button>').join('')+'</details>':'';
  const bloques=['uso',...(!archivo?['tendencias']:[]),'megas','nucleos','ganadores','objetos','ficha'];
  const opciones=Object.entries(TY).map(([v,[nombre]])=>`<option value="${v}">${esc(nombre)}</option>`).join('');
  z.innerHTML=`<div class="mt" data-nt>
   <div class="mt-head">
    <div><h2>Meta <span>${t.reg} ${esc(M.reg)}</span></h2>
    <p><b>${archivo?t.historico:t.semana}</b> · ${etiqueta}</p>
    ${aviso}${avisos.map(a=>'<small class="mt-warning">'+esc(a)+'</small>').join('')}</div>
    <div class="mt-options">${diario}<details id="mt-mes"></details>${otras}</div>
    <select aria-label="${t.bloques}" id="mt-jump"><option value="">${t.bloques}</option>${bloques.map(k=>'<option value="'+k+'">'+t[k]+'</option>').join('')}</select>
   </div>
   <div class="mt-grid" id="mt-uso">
    <div class="mt-rank">
     ${encabezado('uso',t.baseUso)}
     <div class="mt-filter"><input type="search" id="mt-q" aria-label="${t.buscar}" placeholder="${t.buscar}" value="${esc(estado.busca)}">
     <select id="mt-type" aria-label="${t.tipos}"><option value="">${t.tipos}</option>${opciones}</select></div>
     <div id="mt-list"></div>
    </div>
    <aside id="mt-side"></aside>
   </div>
   ${bloques.slice(1).map(k=>'<div class="mt-block" id="mt-'+k+'"></div>').join('')}
   <dialog id="mt-detail" aria-label="${t.ficha}"></dialog>
   <dialog id="mt-teams" aria-label="${t.ver}"></dialog>
  </div>`;
  const q=s=>z.querySelector(s),detail=q('#mt-detail'),teams=q('#mt-teams');
  mensual(q('#mt-mes'),api,t,datos.cortes);
  for(const b of z.querySelectorAll('[data-periodo]'))b.onclick=()=>{
   estado.limites={};estado.busca=estado.tipo=estado.seleccion='';
   pinta(z,api,datos,fuentes[+b.dataset.periodo]);
   z.scrollIntoView()
  };
  for(const b of z.querySelectorAll('[data-diario]'))b.onclick=()=>api.dex(b.dataset.diario);
  q('.mt-filter').append(q('#mt-jump'));
  const ancho=()=>getComputedStyle(q('#mt-side')).display!=='none';
  const abrirModal=(d,titulo,html)=>{
   d.innerHTML=`<div class="mt-modal"><div class="mt-hd"><h3>${esc(titulo)}</h3><button data-close>× ${t.cerrar}</button></div>${html}</div>`;
   if(!d.open)d.showModal();
   d.scrollTop=0
  };
  // Limitar el DOM también en núcleos con miles de combinaciones.
  function pagina(c,id,datos,render,paso=8){
   let hasta=Math.min(datos.length,estado.limites[id]||paso);
   const mas=document.createElement('button');
   mas.className='mt-more';
   const pinta=desde=>{
    mas.remove();
    c.insertAdjacentHTML('beforeend',datos.slice(desde,hasta).map((v,i)=>render(v,i+desde)).join(''));
    if(id==='uso')for(const b of c.querySelectorAll('button[data-key]'))b.setAttribute('aria-pressed',b.dataset.key===estado.seleccion);
    if(hasta<datos.length){mas.textContent=t.mas+' · '+num(hasta)+' / '+num(datos.length);c.append(mas)}
   };
   mas.onclick=()=>{
    const desde=hasta;
    hasta=Math.min(datos.length,hasta+paso);
    estado.limites[id]=hasta;
    pinta(desde)
   };
   c.innerHTML=datos.length?'':vacio;pinta(0)
  }
  const barra=(n,d)=>`<span class="mt-bar"><i style="width:${100*n/d}%"></i></span>`;
  const boton=(accion,v,clase,html)=>`<button class="${clase}" data-mt="${accion}" data-key="${esc(v)}">${html}</button>`;
  const fila=({k,n},d,titulo,icono='',accion='',pos='',extra='')=>{
   const suficiente=d>=MetaDatos.minimo;
   const body=`${pos?'<span class="mt-pos">'+pos+'</span>':''}${icono}<span class="mt-info"><span class="mt-dato"><strong>${titulo}</strong>
    <span>${suficiente?'<b>'+pct(n,d)+'</b>':'<small>'+num(n)+' / '+num(d)+'</small>'}</span></span>${suficiente?barra(n,d):''}${extra}</span>`;
   return accion?boton(accion,k,'mt-row',body):'<div class="mt-row">'+body+'</div>'
  };
  const serie=(clave,m,nombre,icono=()=>'',accion='')=>{
   if(!m.total)return '';
   return `<div class="mt-stat"><h4>${t[clave]}</h4><small>${t.dato} · ${num(m.total)}${m.total<MetaDatos.minimo?' · '+t.minimo:''}</small>${m.datos.slice(0,4).map(x=>fila(x,m.total,esc(nombre(x.k)),icono(x.k),accion)).join('')}</div>`
  };
  const textosExito={
  "es": "Equipos con éxito|Más recientes|Mejor puesto|Compañero|Todos|Copiar equipo|Fecha de publicación|Puesto|Regulación|Solo ganadores|Cualquier fecha|Últimos 7 días|Últimos 30 días",
  "en": "Successful teams|Newest first|Best finish|Teammate|All|Copy team|Publication date|Place|Regulation|Winners only|Any date|Last 7 days|Last 30 days",
  "ja": "上位入賞チーム|新着順|順位順|仲間|すべて|チームをコピー|公開日|順位|レギュレーション|優勝のみ|全期間|過去7日間|過去30日間",
  "pt": "Equipes de destaque|Mais recentes|Melhor colocação|Parceiro|Todos|Copiar equipe|Data de publicação|Posição|Regulamento|Só campeões|Qualquer data|Últimos 7 dias|Últimos 30 dias",
  "it": "Squadre di successo|Più recenti|Miglior piazzamento|Compagno|Tutti|Copia squadra|Data di pubblicazione|Posizione|Regolamento|Solo vincitori|Tutte le date|Ultimi 7 giorni|Ultimi 30 giorni",
  "fr": "Équipes performantes|Plus récentes|Meilleur classement|Partenaire|Tous|Copier l’équipe|Date de publication|Place|Règlement|Vainqueurs uniquement|Toutes les dates|7 derniers jours|30 derniers jours",
  "de": "Erfolgreiche Teams|Neueste zuerst|Beste Platzierung|Teammitglied|Alle|Team kopieren|Veröffentlicht am|Platz|Regelwerk|Nur Sieger|Alle Daten|Letzte 7 Tage|Letzte 30 Tage",
  "ko": "상위 입상 팀|최신순|순위순|팀원|전체|팀 복사|게시일|순위|레귤레이션|우승 팀만|전체 기간|최근 7일|최근 30일",
  "zh": "優勝隊伍|最新發布|最佳名次|隊友|全部|複製隊伍|發布日期|名次|規則|僅限冠軍|所有日期|最近7天|最近30天"
};
  const [exito,recientes,mejor,socio,todos,copia,publicado,puesto,reg,oro,cualquiera,semana,mes]=(textosExito[LG.split('-')[0]]||textosExito.en).split('|');
  function top8(e){
  if(e.origen!=='torneo')return false;
  const n=Number(e.puesto);
  return n?Number.isInteger(n)&&n>0&&n<=8:/^Top [1-8]$/i.test(e.resultado||'')
 }
  const [unEquipo,fechaEvento]=({
   es:['1 equipo','Fecha del torneo'],en:['1 team','Tournament date'],ja:['1チーム','大会日'],
   pt:['1 equipe','Data do torneio'],it:['1 squadra','Data del torneo'],fr:['1 équipe','Date du tournoi'],
   de:['1 Team','Turnierdatum'],ko:['1팀','대회 날짜'],zh:['1 支隊伍','賽事日期']
  })[LG.split('-')[0]]||['1 team','Tournament date'];
  function exitos(s){
   const filas=datos.comunidad.filas.filter(f=>f.mons.length===6&&f.mons.includes(s)&&top8(f.e));
   if(!filas.length)return abrirModal(teams,nom(s)+' · Top 8',vacio);
   const socios=[...new Set(filas.flatMap(f=>f.mons))].filter(k=>k!==s).sort((a,b)=>nom(a).localeCompare(nom(b),LG));
   const selector=(id,label,opciones)=>`<select id="mt-${id}" aria-label="${label}" style="width:100%;min-width:0;min-height:44px">${opciones.map(([v,n])=>`<option value="${esc(String(v))}">${esc(n)}</option>`).join('')}</select>`;
   abrirModal(teams,nom(s)+' · Top 8',`<div data-nt style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:6px">
    ${selector('order',recientes+' / '+mejor,[[0,recientes],[1,mejor]])}
    ${selector('period',publicado,[[0,cualquiera],[7,semana],[30,mes]])}
    ${selector('place',puesto,[[8,'Top 8'],[4,'Top 4'],[1,oro]])}
    ${selector('partner',socio,[['',socio+' · '+todos],...socios.map(k=>[k,nom(k)])])}
    </div><small role="status" id="mt-count"></small><div data-nt id="mt-results"></div>`);
   const rank=f=>+f.e.puesto||Number(f.e.resultado.split(' ')[1]);
   const nueva=(a,b)=>b.fecha.localeCompare(a.fecha);
   const mejorPrimero=(a,b)=>rank(a)-rank(b)||Number(!a.e.puesto)-Number(!b.e.puesto)||nueva(a,b);
   const resultado=({e,fecha:dia,miembros})=>{
    const evento=(e.evento||'').replace(/https?:\/\/\S+/gi,'').trim().replace(/ \(\d+ jugadores, [^)]+\)$/,'');
    const torneo=e.fechaEvento||e.fechaTorneo;
    const lugar=+e.puesto?'#'+e.puesto:e.resultado+' · '+puesto+' '+t.pendiente;
    return boton('equipo',e.id,'mt-team',`<span class="mt-dato"><strong>${esc(evento||t.pendiente)}</strong><b>${esc(lugar)}</b></span>
     <small>${fechaEvento} · ${fechas(torneo,torneo)} · ${reg} ${esc(e.regulacion||t.pendiente)}</small>
     <small>${publicado} · ${fechas(dia,dia)}</small>
     <span class="mt-roster">${miembros.map(m=>`<span style="min-width:0;overflow-wrap:anywhere">${foto(m.s,38)}<span>${esc(nom(m.s))}</span></span>`).join('')}</span>
     <b>${copia} ›</b>`)
   };
   function actualizar(){
    const dias=+q('#mt-period').value,limite=+q('#mt-place').value,otro=q('#mt-partner').value;
    const hoy=Date.parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'}));
    const lista=filas.filter(f=>rank(f)<=limite&&(!otro||f.mons.includes(otro))&&
     (!dias||Date.parse(f.fecha)>hoy-dias*86400000&&Date.parse(f.fecha)<=hoy));
    lista.sort(+q('#mt-order').value?mejorPrimero:nueva);
    q('#mt-count').textContent=lista.length===1?unEquipo:total(lista.length);
    const panel=q('#mt-results');
    panel.innerHTML=lista.length?'':vacio;
    delete estado.limites.exito;
    pagina(panel,'exito',lista,resultado,6)
   }
   for(const select of teams.querySelectorAll('select'))select.onchange=actualizar;
   actualizar()
  }
  function perfil(s){
   const f=MetaDatos.ficha(R.filas,s);
   const puntos=k=>k.split('/').map((v,i)=>+v?KE[i]+' '+v:'').filter(Boolean).join(' · ');
   return `<div class="mt-profile"><div class="mt-id">${foto(s,62)}<div><small>${t.ficha}</small><h3>${esc(nom(s))}</h3>
    <small>${etiqueta}<br>${num(f.datos.length)} / ${num(n)} · ${n>=MetaDatos.minimo?pct(f.datos.length,n):t.minimo}</small></div></div>
    <div class="mt-actions">${boton('exito',s,'go',exito+' · Top 8')}${boton('ver',s,'',t.ver)}${boton('dano',s,'',t.dano)}${boton('crear',s,'',t.crear)}${boton('dex',s,'','Pokédex')}</div>
    <small>${t.minimo}</small>
    ${serie('objetos',f.item,obj,imO,'item')}
    ${serie('habilidad',f.habilidad,hab)}
    ${serie('naturaleza',f.naturaleza,k=>NT[k][0])}
    ${serie('movimientos',f.movimientos,mov)}
    ${serie('puntos',f.puntos,puntos)}
    ${serie('socios',f.socios,nom,k=>foto(k,34),'perfil')}</div>`
  }
  function elige(s,mostrar=false){
   estado.seleccion=s;
   for(const b of z.querySelectorAll('#mt-list button[data-key]'))b.setAttribute('aria-pressed',b.dataset.key===s);
   const side=q('#mt-side'),html=perfil(s);
   side.innerHTML=html;side.scrollTop=0;
   q('#mt-ficha').innerHTML=boton('perfil',s,'mt-row',foto(s)+'<strong>'+t.ficha+' · '+esc(nom(s))+'</strong> ›');
   if(mostrar){
    if(!ancho()||detail.open)abrirModal(detail,nom(s),html);
    else if(side.getBoundingClientRect().bottom<140||side.getBoundingClientRect().top>innerHeight-100)q('#mt-uso').scrollIntoView()
   }
  }
  function ranking(){
   const texto=nk(estado.busca).trim();
   const datos=R.uso.datos.map((x,i)=>({...x,pos:i+1})).filter(({k})=>
    (!estado.tipo||P[k].t.includes(estado.tipo))&&nk(nom(k),k,P[k].es||'').includes(texto));
   pagina(q('#mt-list'),'uso',datos,x=>fila(x,n,esc(nom(x.k)),foto(x.k),'perfil',x.pos),12);
   q('#mt-side').hidden=!datos.length;
   if(datos.length)elige(datos.find(x=>x.k===estado.seleccion)?.k||datos[0].k)
  }
  q('#mt-type').value=estado.tipo;
  q('#mt-q').oninput=q('#mt-type').onchange=()=>{
   estado.busca=q('#mt-q').value;estado.tipo=q('#mt-type').value;delete estado.limites.uso;
   ranking();
   if(q('#mt-list').getBoundingClientRect().top<q('.mt-filter').getBoundingClientRect().bottom)q('#mt-uso').scrollIntoView()
  };
  ranking();
  q('#mt-jump').onchange=e=>{
   const id=e.target.value;e.target.value='';
   if(id==='ficha')elige(estado.seleccion,true);
   else if(id)q('#mt-'+id).scrollIntoView()
  };
  const periodo=c=>c?`<small class="mt-period">${t.cambio}${Math.min(c.anterior,c.actual)<100?' · '+Orden.t('muestra'):''}<br>${fechas(c.previo,c.hasta)} · ${total(c.anterior)}<br>${fechas(c.inicio,c.fin)} · ${total(c.actual)}</small>`:'';
  function cambio(c,k){
   const v=c?.cambios.get(k);
   if(!v?.delta)return '';
   const sube=v.delta>0,alto=Math.abs(v.delta)>=5;
   return `<span class="mt-delta ${sube?'up':'down'}"><b>${sube?'↑ '+(alto?t.mucho:t.sube):'↓ '+(alto?t.cae:t.baja)}</b>
    <span>${pct(v.antes,c.anterior)} → ${pct(v.hoy,c.actual)}</span></span>`
  }
  if(!archivo&&!R.tendencia)q('#mt-tendencias').innerHTML=encabezado('tendencias',etiqueta)+'<small>'+t.sinComparar+'</small>';
  if(!archivo&&R.tendencia){
   const c=R.tendencia;
   q('#mt-tendencias').innerHTML=encabezado('tendencias',etiqueta)+periodo(c)+'<div class="mt-grid"><div id="mt-up"></div><div id="mt-down"></div></div>';
   for(const signo of [1,-1]){
    const datos=[...c.cambios.values()].filter(x=>signo*x.delta>0).sort((a,b)=>signo*(b.delta-a.delta));
    const id=signo===1?'up':'down';
    pagina(q('#mt-'+id),id,datos,({k})=>boton('tendencia',k,'mt-row',foto(k)+'<span class="mt-info"><strong>'+esc(nom(k))+'</strong>'+cambio(c,k)+'</span>'),4)
   }
  }
  q('#mt-megas').innerHTML=encabezado('megas',etiqueta+'<br>'+t.formas+' · '+num(R.solas.total))+
   `<div class="mt-grid"><div><h3>${t.sola}</h3><div id="mt-solas"></div></div><div><h3>${t.pareja}</h3><div id="mt-parejas"></div></div></div>`;
  const nombres=k=>k.split('|').map(nom).join(' + ');
  const fotos=(k,tam)=>'<span class="mt-six">'+k.split('|').map(s=>foto(s,tam)).join('')+'</span>';
  for(const id of ['solas','parejas']){
   pagina(q('#mt-'+id),id,R[id].datos,x=>fila(x,R[id].total,esc(nombres(x.k)),fotos(x.k,36),id),5)
  }
  const tamanos=[2,3,4,5,6];
  q('#mt-nucleos').innerHTML=encabezado('nucleos',etiqueta)+'<div class="mt-grid">'+tamanos.map(i=>
   '<div><h3>'+i+' Pokémon</h3><div id="mt-core'+i+'"></div></div>').join('')+'</div>';
  function pintaNucleos(){
   nucleos??=MetaDatos.nucleos(R.filas);
   const activos=tamanos.filter(i=>nucleos[i]?.length);
    if(!activos.length){zona.hidden=true;q('#mt-jump option[value=nucleos]')?.remove();return}
    for(const i of tamanos)q('#mt-core'+i).parentElement.hidden=!activos.includes(i);
    for(const i of activos)pagina(q('#mt-core'+i),'core'+i,nucleos[i],(x,j)=>
    boton('core',x.k,'mt-row mt-core',`<span class="mt-info"><span class="mt-dato">${fotos(x.k,38)}<span><b>${n>=MetaDatos.minimo?pct(x.n,n):num(x.n)+' / '+num(n)}</b></span></span>
    ${barra(x.n,n)}<small>#${j+1} · ${esc(nombres(x.k))}</small></span>`),4)
  }
  const tarjeta=({e,miembros,fecha},ganador=false)=>{
   const linea=[e.evento||e.nombre,e.autor].filter(Boolean).map(esc);
   return boton('equipo',e.id,'mt-team',`<span class="mt-dato"><strong>${ganador?'🏆 #1 · ':''}${linea[0]}</strong><small>${fechas(fecha,fecha)}</small></span>
    <span class="mt-dato"><span>${linea[1]||''}</span><b>${e.codigo?'ID · ':''}${t.ver} ›</b></span>
    <span class="mt-roster">${miembros.map(m=>`<span>${foto(m.s,38)}<span>${esc(nom(m.s))}</span><small>${m.item?imO(m.item)+esc(obj(m.item)):t.pendiente}</small></span>`).join('')}</span>`)
  };
  q('#mt-ganadores').innerHTML=encabezado('ganadores',etiqueta+' · '+num(R.ganadores.length))+'<div id="mt-wins" class="mt-grid"></div>';
  pagina(q('#mt-wins'),'wins',R.ganadores,f=>tarjeta(f,true),4);
  q('#mt-objetos').innerHTML=encabezado('objetos',etiqueta+'<br>'+t.completas+' · '+num(R.objetos.total))+
   (archivo?'':periodo(R.tendenciaObj))+'<div id="mt-items" class="mt-grid"></div>';
  pagina(q('#mt-items'),'items',R.objetos.datos,(x,i)=>fila(x,R.objetos.total,esc(obj(x.k)),imO(x.k),'item',i+1,archivo?'':cambio(R.tendenciaObj,x.k)),10);
  const prioridad=({e})=>2*!!e.codigo+Number(e.faltas.every(l=>!l.length));
  function verLista(accion,k){
   let datos,titulo=nombres(k),antes='';
   if(accion==='item'){
    titulo=obj(k);
    datos=R.items.filter(f=>f.miembros.some(m=>m.item===k));
    const llevan=MetaDatos.lista(datos,f=>f.miembros.filter(m=>m.item===k).map(m=>m.s));
    antes=serie('llevan',llevan,nom,s=>foto(s,36))
   }else{
    const claves=k.split('|');
    datos=R.filas.filter(f=>accion==='solas'?f.conMega&&f.megas.length===1&&f.megas[0]===k:
     accion==='parejas'?f.conMega&&claves.every(s=>f.megas.includes(s)):claves.every(s=>f.mons.includes(s)))
   }
   delete estado.limites.lista;
   abrirModal(teams,titulo,'<small>'+total(datos.length)+' · '+rango(datos)+'</small>'+antes+'<div id="mt-results"></div>');
   pagina(q('#mt-results'),'lista',datos.sort((a,b)=>prioridad(b)-prioridad(a)),f=>tarjeta(f),6)
  }
  z.onclick=e=>{
   const b=e.target.closest('button');
   if(b?.hasAttribute('data-close'))return b.closest('dialog').close();
   if(!b?.dataset.mt)return;
   const {mt,key}=b.dataset;
   if(mt==='perfil')return elige(key,true);
   if(mt==='tendencia')return abrirModal(detail,nom(key),perfil(key));
   if(mt==='exito')return exitos(key);
   if(mt==='equipo')return api.equipo(key);
   if(['dano','crear','dex'].includes(mt)){
    if(detail.open)detail.close();
    return api[mt](key)
   }
   verLista(mt,key)
  };
  // No retrasar el primer dibujo del ranking por las combinaciones.
  const zona=q('#mt-nucleos');
  observador?.disconnect();
  const observer=observador=new IntersectionObserver(entries=>{
   if(entries.some(x=>x.isIntersecting)){observer.disconnect();pintaNucleos()}
  },{rootMargin:'900px'});
  observer.observe(zona);
  for(const i of tamanos)q('#mt-core'+i).textContent=api.tr('Cargando…')
 }
 return {abrir,resumen,grupos,muestras,rotulo}
})();
