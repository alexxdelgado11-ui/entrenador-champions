// «Lo nuevo»: fechas y estados de los torneos, noticias repetidas o pasadas y temas de vídeos. node --test scripts/lo-nuevo.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.TZ='Europe/Madrid';
const m={exports:{}};new Function('module',fs.readFileSync(new URL('../lo-nuevo.js',import.meta.url),'utf8'))(m);
const L=m.exports,en=s=>Date.parse(s),zona=(z,fn)=>{process.env.TZ=z;try{fn()}finally{process.env.TZ='Europe/Madrid'}};
const desafio={ti:'oficial',n:'Desafío Global III de 2027',t:'2026-12-25T02:00:00Z',fin:'2026-12-28T01:59:00Z',es:'abierta',ins:'2026-12-18T02:00:00Z',url:'https://champions-news.pokemon-home.com/es/page/887.html'};
const online={ti:'online',n:'Copa',t:'2026-12-23T18:00:00.000Z',es:'abierta',url:'https://play.limitlesstcg.com/tournament/6b23a724d3a8bbad6366bbdc/details'};
const sidney={ti:'presencial',n:'Regional de Sídney',t:'2027-01-16T08:00:00Z',fin:'2027-01-17T20:00:00Z',es:'agotado',url:'https://www.rk9.gg/tournament/SY002'};

test('Desafío Global III: se ve antes y durante, y se va al acabar',()=>{
 const f=t=>[L.fase(desafio,en(t)),L.vivo(desafio,en(t)),L.grupo(desafio,en(t))];
 assert.deepEqual(f('2026-12-23T10:00Z'),['antes',true,'semana']);assert.deepEqual(f('2026-12-24T10:00Z'),['antes',true,'manana']);
 assert.deepEqual(f('2026-12-25T02:00Z'),['jugando',true,'jugando']);assert.deepEqual(f('2026-12-27T20:00Z').slice(0,2),['jugando',true]);
 assert.deepEqual(f('2026-12-28T01:59Z').slice(0,2),['acabado',false]);
 assert.equal(L.inscripcion(desafio,en('2026-12-26T10:00Z')),'abierta','en el propio juego se puede entrar mientras dura');
 assert.equal(L.cuenta(desafio,en('2026-12-26T01:00Z')),'Termina en 2 días');assert.equal(L.cuenta(desafio,en('2026-12-27T22:59Z')),'Termina en 3 h');
 assert.equal(L.cuenta(desafio,en('2026-12-28T02:00Z')),'Ya ha terminado')
});
test('sin hora de fin no se inventa: al empezar deja de salir como próximo',()=>{
 assert.equal(L.fin(online),null);assert.equal(L.fase(online,en('2026-12-23T18:00Z')),'empezado');assert.equal(L.vivo(online,en('2026-12-23T19:00Z')),false);
 assert.equal(L.inscripcion(online,en('2026-12-23T19:00Z')),'empezado');assert.equal(L.cuenta(online,en('2026-12-23T19:00Z')),'Ya ha empezado')
});
test('cuenta atrás: horas, y segundos solo en la última',()=>{
 assert.equal(L.cuenta(online,en('2026-12-23T14:10Z')),'Empieza en 3 h');assert.equal(L.cuenta(online,en('2026-12-23T17:20:30Z')),'Empieza en 39 min 30 s');
 assert.equal(L.urgente(online,en('2026-12-23T14:10Z')),false);assert.equal(L.urgente(online,en('2026-12-23T17:20Z')),true);
 assert.equal(L.cuenta(online,en('2026-12-20T12:00Z')),'Faltan 3 días');
 const c={...online,cierre:'2026-12-23T15:00:00Z'};assert.equal(L.cuenta(c,en('2026-12-23T12:00Z')),'La inscripción cierra en 3 h');assert.equal(L.cuenta(c,en('2026-12-23T15:10Z')),'Empieza en 2 h')
});
test('presenciales: solo días, y el mismo día en cualquier zona horaria',()=>{
 for(const z of ['Europe/Madrid','America/Los_Angeles','Pacific/Auckland','Pacific/Honolulu'])zona(z,()=>{
  const n=new Date(2026,11,23,9).getTime();assert.equal(L.cuenta(sidney,n),'Faltan 24 días',z);
  assert.equal(new Date(L.inicio(sidney)).getDate(),16,z);assert.equal(L.cuenta(sidney,new Date(2027,0,15,23).getTime()),'Es mañana',z);
  assert.equal(L.fase(sidney,new Date(2027,0,16,0,1).getTime()),'jugando',z);assert.equal(L.cuenta(sidney,new Date(2027,0,17,23).getTime()),'Último día',z);
  assert.equal(L.fase(sidney,new Date(2027,0,18,0,1).getTime()),'acabado',z)
 });
 assert.equal(L.urgente(sidney,en('2027-01-15T23:30Z')),false)
});
test('el día de un torneo online depende de la zona de quien mira',()=>{
 const e={...online,t:'2026-12-24T00:30:00Z'},n=en('2026-12-23T12:00Z');
 assert.equal(L.grupo(e,n),'manana');zona('America/New_York',()=>assert.equal(L.grupo(e,n),'hoy'));zona('Asia/Tokyo',()=>assert.equal(L.grupo(e,n),'manana'))
});
test('estados de la inscripción',()=>{
 const n=en('2026-12-23T10:00Z'),i=x=>L.inscripcion({...online,...x},n);
 assert.equal(i({}),'abierta');assert.equal(i({es:'agotado'}),'agotado');assert.equal(L.admite(sidney,n),false);
 assert.equal(i({es:'pronto',ins:'2026-12-23T12:00Z'}),'pronto');assert.equal(i({es:'pronto',ins:'2026-12-23T09:00Z'}),'abierta');
 assert.equal(i({cierre:'2026-12-23T09:00Z'}),'cerrada');assert.equal(i({es:undefined}),'');assert.equal(L.admite({...online,es:undefined},n),true)
});
test('el domingo, lo del lunes es «mañana» y lo del martes ya no es «esta semana»',()=>{
 const n=en('2026-12-27T10:00Z');assert.equal(L.grupo({...online,t:'2026-12-28T18:00Z'},n),'manana');assert.equal(L.grupo({...online,t:'2026-12-29T18:00Z'},n),'luego')
});
test('aviso: al abrirse, un día antes o una hora antes, y nunca en el pasado',()=>{
 const n=en('2026-12-23T10:00Z');
 assert.equal(L.aviso({...online,t:'2026-12-26T18:00Z'},n),en('2026-12-25T18:00Z'));assert.equal(L.aviso(online,n),en('2026-12-23T17:00Z'));
 assert.equal(L.aviso({...online,t:'2026-12-30T18:00Z',es:'pronto',ins:'2026-12-28T18:00Z'},n),en('2026-12-28T18:00Z'));
 assert.equal(L.aviso(online,en('2026-12-23T17:30Z')),0);assert.equal(L.aviso(sidney,n),0)
});
test('los textos se decodifican una vez y no se tocan los que no son entidades',()=>{
 assert.equal(L.texto('HM4coach &amp; The Boys'),'HM4coach & The Boys');assert.equal(L.texto('&amp;lt;b&amp;gt;'),'&lt;b&gt;');assert.equal(L.texto('A & B &copia; &#39;x&#x27;'),"A & B &copia; 'x'");assert.equal(L.texto('&#0;'),'&#0;');assert.equal(L.texto(undefined),undefined)
});
test('nombre limpio y simulador',()=>{
 assert.equal(L.nombre('𝗡𝗲𝗺𝗲 𝗪𝗲𝗲𝗸𝗹𝘆 🏆 #𝟕𝟵'),'Neme Weekly #79');assert.equal(L.nombre('REG. M-D |👑CROWN FIGHT Bo3 TOUR #96👑'),'REG. M-D | CROWN FIGHT Bo3 TOUR #96');
 assert.equal(L.nombre('Alpensee Tour #89 (simulador)'),'Alpensee Tour #89');assert.equal(L.simulador({n:'Alpensee Tour #89 (simulador)'}),true);assert.equal(L.nombre('🏆'),'🏆')
});
test('de qué web es cada torneo',()=>{
 const s=(url,ti='online')=>L.sitio({url,ti});assert.equal(s(online.url),'limitless');assert.equal(s(sidney.url),'rk9');assert.equal(L.sitio(desafio),'juego');assert.equal(s('https://playlatam.net/x'),'otra');assert.equal(s('https://limitlesstcg.com.otra.net/x'),'otra')
});
const N=(fecha,titulo,mas={})=>({fecha,titulo,fuente:'',texto:'',enlace:'https://x.es/'+encodeURIComponent(titulo),...mas}),HOY=en('2026-12-23T10:00Z');
test('noticias: lo de «hoy», «último día» o «hasta el…» caduca',()=>{
 const t=(f,x,texto='')=>L.terminada(N(f,x,{texto}),HOY);
 assert.equal(t('2026-12-20','Último día: Greninja con Fuerte Afecto'),true);assert.equal(t('2026-12-23','Hoy empieza el torneo'),false);assert.equal(t('2026-12-22','Hoy empieza el torneo'),true);
 assert.equal(t('2026-12-18','Selección especial en el rancho hasta el 28: fichaje gratis'),false);assert.equal(t('2026-12-08','Colaboración con Pokémon GO hasta el 18 de diciembre'),true);
 assert.equal(t('2026-12-20','Regalo hasta el 5'),false,'el 5 ya es de enero');assert.equal(t('2026-12-20','Regalo hasta el 5 de enero'),false);assert.equal(t('2026-12-18','Parche nuevo'),false)
});
test('noticias: las repetidas se agrupan sin perder ninguna y las distintas no se juntan',()=>{
 const l=[N('2026-12-21','Kaique Amorim gana el clasificatorio de RookideeVGC'),N('2026-12-21','BlankoLOGEL gana la edición 22 de Champions Collective'),N('2026-12-21','Redsilver se impone en la edición 24 de Amyverse'),
  N('2026-12-21','Resultados del 21: Kaique Amorim y BlankoLOGEL ganan sus torneos'),N('2026-12-21','Ya puedes recoger tu Greninja con Fuerte Afecto'),N('2026-12-20','Último día: Greninja con Fuerte Afecto si juegas 3 combates'),
  N('2026-12-18','Ya puedes apuntarte al Desafío Global III: dobles y Sneasler de regalo'),N('2026-12-17','Ya puedes apuntarte al Desafío Global IV: dobles y Sneasler de regalo')];
 const g=L.agrupa(l,HOY);assert.equal(g.flatMap(x=>[x.n,...x.mas]).length,l.length);assert.deepEqual(g.map(x=>x.mas.length).sort(),[0,0,0,1,2]);
 assert.equal(g.find(x=>x.mas.length===2).n.titulo.slice(0,10),'Resultados');assert.match(g.find(x=>x.mas.length===1).n.titulo,/recoger/);
 const i=L.importantes(g,HOY).map(x=>x.n.titulo);assert.equal(i.length,3);assert.ok(!i.some(t=>/gana|impone/.test(t)))
});
test('noticias: clase por el título y día',()=>{
 const c=t=>L.clase(N('2026-12-21',t));assert.equal(c('Parker gana el Pokepal Smackdown'),'torneos');assert.equal(c('Parche de equilibrio: Avalancha acierta más'),'juego');assert.equal(c('Regalan un Greninja'),'regalos');assert.equal(c('Una charla con Ana'),'');
 assert.deepEqual(['2026-12-23','2026-12-22','2026-12-21','2026-12-20'].map(f=>L.diaNoticia(f,HOY)),['hoy','ayer','semana','antes']);
 assert.equal(L.idiomaWeb({enlace:'https://a.com/en/news/1'}),'inglés');assert.equal(L.idiomaWeb({enlace:'https://a.com/envios/1'}),'')
});
test('vídeos: tema solo si está claro',()=>{
 const t=x=>L.tema({titulo:x});assert.equal(t('Guía de Regidrago'),'guias');assert.equal(t('Un equipo de lluvia'),'equipos');assert.equal(t('Un torneo completo de M-D'),'torneos');assert.equal(t('El equipo que ganó un torneo'),'');assert.equal(t('Pinsir en combates'),'')
});
