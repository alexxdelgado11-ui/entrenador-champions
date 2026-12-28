// VGC TPCi. Índice de cada columna: top 1, 2, 4, 8, 16...
const grandes=[0,4,8,17,33,65,129,257,513,1025,2049]
export const temporada={
 año:2027, revision:'2026-12-28', inicio:'2026-09-01',
 fuentes:[
 ['League','https://www.pokemon.com/uk/play-pokemon/pokemon-events/pokemon-tournaments/pokemon-go-cup'],
 ['Regional','https://championships.pokemon.com/en-gb/about/pokemon-regional-and-special-championships'],
 ['International','https://championships.pokemon.com/en-us/about/international-championships/'],
 ['VGC','https://victoryroad.pro/2027-season-structure/']],
 limites:{challenge:4,cup:4,online:4,major:5},
 tipos:{
 challenge:['League Challenge','challenge',[0,4,8,14,25,48],[15,12,10,8,6,4]],
 cup:['League Cup','cup',[0,4,8,17,48,80,128],[50,40,32,25,20,16,13]],
 online:['Grand Challenge · TPCi','online',[0,8,17,33,48,65,128,257,513,1025,2049],[75,65,54,52,25,13,11,7,5,4,3]],
 regional:['Regional / Special','major',grandes,[350,325,300,280,200,160,120,80,60,45,22]],
 internacional:['International','major',grandes,[500,480,420,380,300,240,180,140,100,85,42]]
 }}
export function calcular(filas,hoy){
 const {tipos,limites,inicio}=temporada
 const resultados=filas.map(f=>{
  const [,grupo,min,cp]=Object.hasOwn(tipos,f.tipo)?tipos[f.tipo]:[]
  const i=Math.ceil(Math.log2(f.puesto))
  const valido=grupo&&f.fecha>=inicio&&f.fecha<=hoy&&Number.isSafeInteger(f.puesto)&&f.puesto>0&&Number.isSafeInteger(f.n)&&f.n>=f.puesto&&f.n>=min[i]
  return {...f,grupo,cp:valido?cp[i]:0,suma:0}
 })
 const grupos={}
 for(const [g,max] of Object.entries(limites)){
  const top=resultados.filter(f=>f.grupo===g&&f.cp).sort((a,b)=>b.cp-a.cp).slice(0,max)
  for(const f of top)f.suma=f.cp
  grupos[g]={n:top.length,max,total:top.reduce((s,f)=>s+f.suma,0)}
 }
 return {resultados,grupos,total:resultados.reduce((s,f)=>s+f.suma,0)}
}
export function rivales(partidas,id){
 const tabla=new Map()
 for(const {a,b,ganador,empate} of partidas){
  if(!a||!b||a===b||![a,b].includes(id)||(!empate&&![a,b].includes(ganador)))continue
  const rival=a===id?b:a
  const r=tabla.get(rival)||{rival,n:0,v:0,d:0,e:0}
  r.n++
  r[empate?'e':ganador===id?'v':'d']++
  tabla.set(rival,r)
 }
 return [...tabla.values()].filter(r=>r.n>1).sort((a,b)=>b.n-a.n)
}
