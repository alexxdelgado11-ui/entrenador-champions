// Dos hojas A4 con el orden del equipo. No se piden datos personales al navegador.
const natures={Hardy:['Fuerte'],Adamant:['Firme',1,3],Modest:['Modesta',3,1],Jolly:['Alegre',5,3],Timid:['Miedosa',5,1],Careful:['Cauta',4,3],Calm:['Serena',4,1],Bold:['Osada',2,1],Impish:['Agitada',2,3],Brave:['Audaz',1,5],Quiet:['Mansa',3,5],Relaxed:['Plácida',2,5],Sassy:['Grosera',4,5],Lonely:['Huraña',1,2],Naughty:['Pícara',1,4],Mild:['Afable',3,2],Rash:['Alocada',3,4],Lax:['Floja',2,4],Gentle:['Amable',4,2],Hasty:['Activa',5,2],Naive:['Ingenua',5,4]}
export function hoja(team,{P,D,N,t,esc,name}){
 const stats=['hp','atk','def','spa','spd','spe']
 const ficha=(m,i,closed)=>{
  if(!m?.s)return '<article class="mon">'+(i+1)+' · —</article>'
  const nature=natures[m.n],base=P[m.s]?.b
  const lines=stats.map((s,k)=>{
   const p=m.p?.[k],v=base&&Number.isInteger(p)&&nature?(k?Math.floor((base[k]+p+20)*(nature[1]===k?11:nature[2]===k?9:10)/10):base[0]+p+75):'—'
   return '<tr><td>'+(N?.S?.[s]||['PS','Ataque','Defensa','At. Esp.','Def. Esp.','Velocidad'][k])+'</td><td>'+esc(p??'—')+'</td><td>'+v+'</td></tr>'
  }).join('')
  const label=(k,id,dict)=>esc(N?.[k]?.[id]?.[0]||dict[id]?.e||id||'—')
  return `<article class="mon"><h3>${i+1} · ${esc(name(m.s))}</h3>
  <div class="columns"><div><div>${t.ability} · <b>${label('A',m.a,D.abil)}</b></div>
  <div>${t.item} · <b>${label('I',m.i,D.items)}</b></div>
  <b>${t.moves}</b>${Array.from({length:4},(_,j)=>'<div>'+(j+1)+'. '+label('M',m.m?.[j],D.moves)+'</div>').join('')}</div>
  ${closed?`<div>${t.nature} · <b>${esc(N?.N?.[m.n]||nature?.[0]||m.n||'—')}</b>
  <table><thead><tr><th></th><th>${t.points}</th><th>${t.stats}</th></tr></thead><tbody>${lines}</tbody></table></div>`:''}</div></article>`
 }
 const complete=team.mons.length>=4&&!team.borrador&&team.mons.every((m,i,all)=>P[m.s]?.a.includes(m.a)&&natures[m.n]&&
  m.m?.length===4&&m.m.every(k=>D.moves[k])&&new Set(m.m).size===4&&m.p?.length===6&&m.p.every(p=>Number.isInteger(p)&&p>=0&&p<=32)&&m.p.reduce((a,b)=>a+b,0)<=66&&
  !all.slice(0,i).some(x=>x.s===m.s||x.i&&x.i===m.i))
 return `<div class="tools"><p>${complete?'':t.pending+' · '}${t.review}</p>
 <div class="row"><button id="print" class="go">${t.print}</button><a target="_blank" rel="noopener" href="https://www.pokemon.com/static-assets/content-assets/cms2/pdf/play-pokemon/rules/play-pokemon-vg-team-list.pdf">${t.official} ↗</a></div></div>`+
 [true,false].map(closed=>`<section class="page"><h2>${t.sheet} · ${closed?t.staff:t.opponent} ${closed?'1':'2'}/2</h2>
 ${complete?'':'<strong>'+t.pending+'</strong>'}
 <div class="personal"><span>${t.player}</span><span>${t.trainer}</span><span>${t.team} · ${esc(team.name)}</span><span>Switch</span>
 ${closed?'<span>Player ID</span><span>'+t.birth+'</span><span>Support ID</span>':''}<span>□ Junior　□ Senior　□ Master</span></div>
 <div class="six">${Array.from({length:6},(_,i)=>ficha(team.mons[i],i,closed)).join('')}</div></section>`).join('')
}