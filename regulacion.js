// El catálogo y la calculadora se verifican juntos. Fechas UTC, fin exclusivo.
// https://champions-news.pokemon-home.com/en/page/878.html
function temporada(n, ahora=Date.now()){
 const reglas={id:'M-D',desde:'2026-12-02T02:00Z',hasta:'2027-03-03T02:00Z'};
 const inicio=Date.parse(reglas.desde),fin=Date.parse(reglas.hasta);
 const vigente=n.regulacion===reglas.id && ahora>=inicio && ahora<fin;
 const fecha=f=>/^\d{4}-\d{2}-\d{2}/.test(f||'') && f.slice(0,10)>=reglas.desde.slice(0,10) && f.slice(0,10)<=new Date(ahora).toISOString().slice(0,10);
 const actual=x=>vigente && x && !x.archivado && (!x.regulacion||x.regulacion===reglas.id) && fecha(x.fecha);
 const archivo=[];
 function filtra(lista){
  return (lista||[]).filter(x=>{if(actual(x))return true;archivo.push(x);return false});
 }
 const datos={...n,masUsados:actual(n.masUsados)?n.masUsados:{},destacados:filtra(n.destacados),paises:filtra(n.paises),videos:filtra(n.videos),noticias:filtra(n.noticias)};
 if(n.masUsados&&!actual(n.masUsados))archivo.push({...n.masUsados,titulo:'Uso en torneos'});
 datos.torneos=(n.torneos||[]).filter(e=>{
  if(vigente && (!e.regulacion||e.regulacion===reglas.id) && Date.parse(e.fecha)>=inicio && Date.parse(e.fecha)<fin)return true;
  archivo.push(e);return false
 });
 return {datos,actual,archivo,reglas,vigente,fin};
}
