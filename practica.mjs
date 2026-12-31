import {muestra} from './equipo-meta-calculos.mjs?v=3'
const idiomas=['es','en','ja','pt','it','fr','de','ko','zh']
export function texto(linea){
 const i=idiomas.indexOf(document.documentElement.lang.toLowerCase().split('-')[0])
 return linea.split('|')[Math.max(0,i)]
}
const etiquetas=()=>[
 'Recreado · Meta|Recreated · Meta|メタから再現|Recriado · Meta|Ricreato · Meta|Recréée · Méta|Nachgebaut · Meta|메타 재구성|環境重建',
 'Recrear los seis y probar|Rebuild all six and try|6匹を再現して対戦|Recriar os seis e testar|Ricrea i sei e prova|Recréer les six et tester|Sechs nachbauen und testen|6마리 재구성 후 대전|重建六隻並對戰',
 'Probar en Combates|Try in Battles|対戦で試す|Testar em Batalhas|Prova in Lotta|Tester en combat|Im Kampf testen|배틀에서 사용|在對戰中試用',
 'Faltan sets compatibles|Missing compatible sets|対応する型が不足|Faltam sets compatíveis|Set compatibili mancanti|Sets compatibles manquants|Passende Sets fehlen|호환 세트 부족|缺少相容配置',
 'Sets rápidos|Quick sets|クイックセット|Sets rápidos|Set rapidi|Sets rapides|Schnellsets|빠른 세트|快速配置',
 'Mi caja|My box|ボックス|Minha caixa|Il mio box|Ma boîte|Meine Box|내 박스|我的盒子',
 'Más usados|Most used|使用率上位|Mais usados|Più usati|Les plus utilisés|Am häufigsten|많이 사용|常用配置',
 'Guardar|Save|保存|Salvar|Salva|Enregistrer|Speichern|저장|儲存',
 'Ataca|Attacker|攻撃側|Atacante|Attaccante|Attaquant|Angreifer|공격|攻擊方',
 'Recibe|Defender|防御側|Defensor|Difensore|Défenseur|Verteidiger|방어|防守方',
 'Muestra|Sample|標本数|Amostra|Campione|Échantillon|Stichprobe|표본|樣本',
 'Se sustituyen los seis sets por los más usados. Se guarda una copia.|All six sets are replaced with popular sets in a new copy.|6匹を人気の型に替えて別に保存します。|Os seis sets mais usados ficam em uma cópia.|I sei set più usati vengono salvati in una copia.|Une copie remplace les six sets par les plus utilisés.|Eine Kopie ersetzt alle sechs Sets durch häufige Sets.|인기 세트로 6마리를 바꿔 복사본에 저장합니다.|以常用配置替換六隻並另存副本。'
].map(texto)
function el(tag,label,cls){
 const n=document.createElement(tag)
 if(label)n.textContent=label
 if(cls)n.className=cls
 n.dataset.nt=''
 return n
}
export function boton(label,fn){
 const b=el('button',label)
 b.type='button'
 b.onclick=fn
 return b
}
function datos(K){
 const d=muestra(K),fecha=d.filas.reduce((f,r)=>r.fecha>f?r.fecha:f,'')
 return {...d,nota:[fecha,etiquetas()[10]+' '+d.filas.length].filter(Boolean).join(' · ')}
}
// Conserva el set entero. Cada objeto ocupa una sola plaza por especie.
export function combinar(mons,filas,K){
 const listas=mons.map(x=>{
  const sets=new Map()
  for(const {e,miembros} of filas){
   const i=miembros.findIndex(m=>m.s===x.s&&(!x.formaPublicada||m.mega===x.formaPublicada))
   if(i<0)continue
   const m=miembros[i]
   if(!m.item||!m.habilidad||!m.naturaleza||!m.puntos||m.movimientos.length!==Math.min(4,K.P[x.s].m.length))continue
   const id=[m.item,m.habilidad,m.naturaleza,m.puntos,...[...m.movimientos].sort()].join('/')
   if(!sets.has(id))sets.set(id,{y:K.limpio(e.m[i]),n:0})
   sets.get(id).n++
  }
  const objetos=new Map()
  for(const o of sets.values())if((objetos.get(o.y.i)?.n||0)<o.n)objetos.set(o.y.i,o)
  return [...objetos.values()].sort((a,b)=>b.n-a.n).slice(0,6)
 })
 let mejor=0,elegidos=null
 function probar(i,peso,grupo){
  if(i===6){
   if(peso>mejor&&K.listoParaCopiar(grupo)){mejor=peso;elegidos=grupo}
   return
  }
  for(const {y,n} of listas[i])if(!grupo.some(z=>z.i===y.i))probar(i+1,peso*n,[...grupo,y])
 }
 if(mons.length===6&&new Set(mons.map(x=>x.s)).size===6)probar(0,1,[])
 return {elegidos,faltan:mons.filter((x,i)=>!listas[i].length)}
}
export function recrear(ancla,mons,K,ficha,incompleto=true){
 if(mons.length!==6)return
 const t=etiquetas(),box=el('div','','row')
 if(ficha)ancla.after(box)
 else ancla.before(box)
 const btn=boton(incompleto?t[1]:t[2],()=>{
  btn.disabled=true
  K.conEquipos(()=>{
   if(!box.isConnected)return
   const d=datos(K),{elegidos,faltan}=incompleto?combinar(mons,d.filas,K):{elegidos:mons.map(K.limpio),faltan:[]}
   btn.disabled=false
   if(!elegidos||!K.listoParaCopiar(elegidos)){
    nota.textContent=[t[3],faltan.map(x=>K.nom(x.s)).join(', '),d.nota].filter(Boolean).join(' · ')
    return
   }
   const name=(incompleto?t[0]:t[2])+' · '+K.nom(elegidos[0].s)
   const equipo=K.teams().find(e=>e.name===name.slice(0,40)&&e.reg===K.M.reg&&JSON.stringify(e.mons)===JSON.stringify(elegidos))||K.creaEq(name,elegidos,null,false,{recreado:incompleto})
   if(ficha)ancla.closest('dialog')?.close()
   K.U.team=equipo.id
   K.ls.s('team',equipo.id)
   K.aCombates(equipo)
  })
 })
 const nota=el('small',incompleto?t[11]:'')
 box.append(btn,nota)
}
export function sets(ancla,K){
 const t=etiquetas(),panel=el('details','','box'),body=el('div')
 panel.open=!!K.U.setsRapidos
 panel.append(el('summary',t[4]),body)
 ancla.after(panel)
 panel.ontoggle=()=>{
  if(!panel.isConnected)return
  K.U.setsRapidos=panel.open
  if(panel.open)pintar()
 }
 function pintar(){
  K.conEquipos(()=>{
   if(!panel.isConnected)return
   const d=datos(K),caja=K.setsCaja(),meta=d.rivales.slice().sort((a,b)=>b.n-a.n).map(o=>o.y)
   body.replaceChildren(el('small',d.nota))
   for(const [z,l,k] of [['a',8,'A'],['d',9,'B']]){
    const fila=el('div','','row'),sel=el('select'),x=K.U[z]
    sel.style.cssText='flex:1 1 155px;min-width:0;max-width:100%'
    sel.setAttribute('aria-label',t[l])
    sel.add(new Option(t[l]+' · '+K.nomx(x),''))
    const items=[]
    for(const [titulo,lista] of [[t[5],caja],[t[6],meta]]){
     const g=el('optgroup');g.label=titulo
     for(const y of lista)if(K.P[y.s])g.append(new Option(K.nomx(y)+' · '+K.obj(y.i)+' · '+y.p.join('/'),String(items.push(y)-1)))
     if(g.children.length)sel.append(g)
    }
    sel.onchange=()=>{
     if(!sel.value)return
     K.U[z]=K.limpio(items[+sel.value])
     K.U.f2[k]=K.lado()
     Object.assign(K.U,{mv:null,det:''})
     K.dano()
    }
    fila.append(sel,boton(t[7]+' · '+t[l],()=>{if(K.guardaEnCaja(K.limpio(x)))pintar()}))
    body.append(fila)
   }
  })
 }
 if(panel.open)pintar()
}
export function orientar(z,L,a,nom){
 const grupos=new Map()
 for(const r of L)if(['G','P'].includes(r.res)&&r.yo?.length===6){
  const key=[r.reg,r.modo,...[...r.yo].sort()].join('/')
  if(!grupos.has(key))grupos.set(key,[])
  grupos.get(key).push(r)
 }
 const g=[...grupos.values()][0]||[],p=g.filter(r=>r.res==='P')
 const dec=p.filter(r=>a?.get(r.id)?.dec?.some(x=>x.certainty==='holds_for_all_common_sets'))
 const rivales=[...new Set(p.flatMap(r=>r.sr||[]))].map(s=>{
  const l=g.filter(r=>r.sr?.includes(s)),n=l.filter(r=>r.res==='P').length
  return {s,n,total:l.length}
 }).filter(o=>o.total>=4&&o.n/o.total>=.75&&g.length-o.total>=4&&(p.length-o.n)/(g.length-o.total)<=.5).sort((a,b)=>b.n-a.n)[0]
 const b=el('section','','box')
 b.append(el('b',texto('¿Equipo o decisiones? · Último equipo|Team or decisions? · Latest team|直近のチーム・構築か判断か|Equipe ou decisões? · Última equipe|Squadra o scelte? · Ultima squadra|Équipe ou décisions ? · Dernière équipe|Team oder Entscheidungen? · Letztes Team|최근 팀 · 팀 구성 또는 판단|最近隊伍 · 組隊或決策')))
 if(rivales)b.append(el('p',texto('Revisa la cobertura contra|Check your answers to|対策を確認|Revise a cobertura contra|Controlla le risposte a|Vérifie tes réponses à|Prüfe deine Optionen gegen|상대 대책 확인|檢查應對方式')+' '+nom(rivales.s)+' · '+rivales.n+'/'+rivales.total+' ↓'))
 if(dec.length>=2)b.append(el('p',texto('Revisa los turnos clave. Había alternativas en estas derrotas|Check key turns. Losses with alternatives|別の手があった敗戦を確認|Revise os turnos. Derrotas com alternativas|Controlla i turni. Sconfitte con alternative|Revois les tours. Défaites avec alternatives|Prüfe die Züge. Niederlagen mit Alternativen|다른 선택이 있던 패배 확인|檢查有其他選擇的敗局')+' · '+dec.length+'/'+p.length))
 b.append(el('small',texto('Son pistas. No prueban la causa de la derrota.|Clues only. They do not prove why you lost.|敗因を断定できません。|São pistas, sem causa comprovada.|Sono indizi, non prove.|Ce sont des indices, sans certitude.|Nur Hinweise, keine sichere Ursache.|패배 원인을 확정할 수 없습니다.|僅供參考，無法確定敗因。')+' · '+etiquetas()[10]+' '+g.length))
 if(!rivales&&dec.length<2)b.prepend(el('p',texto('Sin patrón claro|No clear pattern|明確な傾向なし|Sem padrão claro|Nessuno schema chiaro|Pas de tendance nette|Kein klares Muster|뚜렷한 경향 없음|無明顯規律')))
 z.replaceChildren(b)
}
