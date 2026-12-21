// Da?o del panel: cada prueba es un fallo que hubo de verdad. node --test scripts/dano.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {carga} from './carga.mjs';
import {Combate,ctx,set,equipo} from './combate.mjs';

const {golpe}=ctx,f=(o={})=>({w:o.w,t:o.t,gr:o.gr,fa:o.fa,sg:o.sg,A:{hp:100,mg:0,...o.A},B:{hp:100,mg:0,...o.B}});
const ps=(a,d,k,o)=>{const g=golpe(set(...[].concat(a)),set(...[].concat(d)),k,f(o));return [g.l,g.h]},media=(...x)=>{const [a,b]=ps(...x);return (a+b)/2};
const razon=(a,b,x,t)=>assert(Math.abs(a/b-x)<.035*x,`${t}: esperado ×${x}, sale ×${(a/b).toFixed(2)}`);
// Un combate con mi equipo y el rival dados; devuelve el daño que enseña el panel
const juega=(yo,riv)=>{const c=new Combate(yo.map(x=>[x.s,100,ctx.stat(ctx.P[x.s],x,0)]),riv.map(s=>[s,100]),equipo(yo));c.menu();c.i=(n,s)=>(n?c.E.riv:c.E.yo).findIndex(r=>r?.s===s);
 c.dano=(n,a,d,k)=>c.p.dano(n,c.i(n,a),c.i(1-n,d),k);c.m=(n,a,d,k)=>{const g=c.dano(n,a,d,k);return (g.l+g.h)/2};return c};
const X=(s,i='',a='',m='protect',n='Hardy',p)=>set(s,i,a,m,n,p),INC=X('Incineroar','','intimidate','protect'),bo=(c,n,s)=>[...((n?c.E.riv:c.E.yo).find(r=>r?.s===s)?.bo||[0,0,0,0,0,0])];

test('Aegislash ataca con Forma Filo y recibe con la forma que tenga',()=>{
 razon(media('Aegislash','Garchomp','shadowball'),media('Aegislash-Blade','Garchomp','shadowball'),1,'ataca con Filo');
 const e=media('Garchomp','Aegislash','earthquake');razon(media('Garchomp','Aegislash','earthquake',{B:{filo:1}}),e,160/70,'en Filo recibe m?s');
 const c=juega([X('Garchomp','','','earthquake'),INC],['Aegislash','Latias']),a=c.m(0,'Garchomp','Aegislash','earthquake');
 c.turno('¡El Aegislash rival ha usado Bola Sombra!','');assert(c.m(0,'Garchomp','Aegislash','earthquake')>a*1.8,'tras atacar queda en Filo');
 c.turno('¡El Aegislash rival ha usado Escudo Real!','');razon(c.m(0,'Garchomp','Aegislash','earthquake'),a,1,'Escudo Real lo devuelve a Escudo')
});
test('Superdiente quita la mitad de la vida actual y no afecta a los Fantasma',()=>{
 const v=golpe(set('Incineroar'),set('Garchomp'),'superfang',f()).ps;assert.deepEqual(ps('Incineroar','Garchomp','superfang'),[Math.floor(v/2),Math.floor(v/2)]);
 const m=Math.floor(Math.floor(v*.5)/2);assert.deepEqual(ps('Incineroar','Garchomp','superfang',{B:{hp:50}}),[m,m]);assert.deepEqual(ps('Incineroar','Gengar','superfang'),[0,0])
});
test('los demás ataques de daño fijo: Esfuerzo, Sacrificio, Tinieblas; y los que no se pueden saber salen como desconocidos',()=>{
 const g=golpe(set('Incineroar'),set('Garchomp'),'superfang',f()),yo=golpe(set('Garchomp'),set('Incineroar'),'superfang',f()).ps;
 assert.deepEqual(ps('Incineroar','Garchomp','endeavor',{A:{hp:50}}),[g.ps-Math.floor(yo/2),g.ps-Math.floor(yo/2)]);assert.deepEqual(ps('Incineroar','Garchomp','nightshade'),[50,50]);assert.deepEqual(ps('Garchomp','Incineroar','finalgambit'),[g.ps,g.ps]);
 for(const k of ['counter','mirrorcoat','metalburst','comeuppance','fissure','sheercold'])assert.equal(golpe(set('Garchomp'),set('Incineroar'),k,f()).na,1,k)
});
test('Descarga cuenta una sola vez, se lea o no el mensaje',()=>{
 for(const lee of [0,1]){
  const c=new Combate([['Porygon-Z',100,160],['Farigiraf',100,195]],[['Incineroar',100],['Skarmory',100]],equipo([X('Porygon-Z','','download','triattack'),X('Farigiraf','','','protect')]));
  c.foto();if(lee)c.foto('¡El Ataque Especial de Porygon-Z ha aumentado!');c.menu();
  const g=c.p.dano(0,0,0,'triattack'),x=golpe(set('Porygon-Z','','noability','triattack'),c.p.set(1,0),'triattack',f({A:{bo:[0,0,0,1,0,0]}}));assert.deepEqual([g.l,g.h],[x.l,x.h],lee?'leído':'sin leer')}
});
test('Special Order cuenta una sola vez al megaevolucionar',()=>{
 const c=juega([X('Tatsugiri','tatsugirinite','stormdrain','dracometeor'),INC],['Garchomp','Latias']);
 c.foto('¡Tatsugiri ha megaevolucionado en Mega-Tatsugiri!');c.foto('¡Tatsugiri ha evolucionado a Mega-Tatsugiri!');c.foto('¡El Ataque Especial de Tatsugiri ha aumentado!');c.foto('');c.menu();
 assert.equal(bo(c,0,'Tatsugiri')[3],1);const g=c.dano(0,'Tatsugiri','Garchomp','dracometeor'),b=golpe({...set('Tatsugiri','tatsugirinite'),a:'stormdrain'},c.p.set(1,c.i(1,'Garchomp')),'dracometeor',f({A:{mg:1,habya:1,bo:[0,0,0,1,0,0]}}));assert.equal(g.h,b.h)
});
test('Electrorrayo: la carga suma una vez, y en los usos siguientes se acumula',()=>{
 const c=juega([X('Archaludon','','stamina','electroshot'),INC],['Garchomp','Milotic']),z=x=>golpe(set('Archaludon','','stamina'),c.p.set(1,c.i(1,'Milotic')),'dragonpulse',f({A:{bo:[0,0,0,x,0,0]}})).h,m=()=>c.dano(0,'Archaludon','Milotic','electroshot').h;
 const uno=m();c.turno('¡Archaludon ha usado Electrorrayo!','¡Archaludon ha absorbido electricidad!','¡El Ataque Especial de Archaludon ha aumentado!','');
 assert.equal(bo(c,0,'Archaludon')[3],1);assert.equal(m(),uno,'cargado: ya está sumado');
 c.turno('¡Archaludon ha usado Electrorrayo!',[()=>c.riv=[['Garchomp',100],['Milotic',40]]],'');assert.equal(bo(c,0,'Archaludon')[3],1,'al soltarlo no sube otra vez');
 assert(m()>uno*1.2,'el siguiente uso se acumula');assert(z(1)>z(0))
});
test('Absorbe Fuego: x1,5 al fuego cuando se activa, se conserva con la Mega y se va al salir',()=>{
 razon(media(['Heatran','','flashfire'],'Garchomp','heatwave',{A:{ab:1}}),media(['Heatran','','flashfire'],'Garchomp','heatwave'),1.5,'calculadora');
 razon(media(['Heatran','','flashfire'],'Garchomp','earthpower',{A:{ab:1}}),media(['Heatran','','flashfire'],'Garchomp','earthpower'),1,'solo el fuego');
 const c=juega([X('Garchomp'),INC],['Heatran','Latias']),m=()=>c.m(1,'Heatran','Garchomp','heatwave'),a=m();
 c.turno('¡Incineroar ha usado Envite Ígneo!',[()=>c.foto('',{cartel:['Absorbe Fuego','Heatran',1]})],'');razon(m(),a,1.5,'activado');
 c.foto('¡El Heatran rival ha evolucionado a Mega-Heatran!');c.menu();assert(c.E.riv[c.i(1,'Heatran')].fx.fuego,'sigue tras la Mega');
 c.riv=[['Garchomp',100],['Latias',100]];c.foto();c.menu();c.riv=[['Heatran',100],['Latias',100]];c.foto();c.menu();assert(!c.E.riv[c.i(1,'Heatran')].fx?.fuego,'al salir se pierde')
});
test('Inicio Lento: baja Ataque, no At. Esp., y termina a los 5 turnos',()=>{
 const r=(k,ab)=>media(['Regigigas','','slowstart'],'Milotic',k,{A:{ab}});razon(r('bodyslam',1),r('bodyslam',0),2,'físico');razon(r('thunderbolt',1),r('thunderbolt',0),1,'especial');
 const c=juega([X('Garchomp'),INC],['Regigigas','Latias']),a=c.m(1,'Regigigas','Garchomp','bodyslam');for(let k=0;k<4;k++)c.turno('¡Garchomp ha usado Protección!','');
 razon(c.m(1,'Regigigas','Garchomp','bodyslam'),a,1,'turno 5');c.turno('¡Garchomp ha usado Protección!','');razon(c.m(1,'Regigigas','Garchomp','bodyslam'),a,2,'turno 6')
});
test('Fiebre Dorada baja 2 el At. Esp. y Rueda Aural sube 1 la Velocidad aunque no se lea el mensaje',()=>{
 for(const [s,k,m,q,x] of [['Gholdengo','makeitrain','Fiebre Dorada',3,-2],['Morpeko','aurawheel','Rueda Aural',5,1]]){const c=juega([X('Garchomp'),INC],[s,'Latias']);c.turno('¡El '+s+' rival ha usado '+m+'!',[()=>c.yo=[['Garchomp',60,183],c.yo[1]]],'');assert.equal(bo(c,1,s)[q],x,m)}
});
test('Mutatipo solo cambia una vez por entrada, y el tipo nuevo cuenta también al recibir',()=>{
 const c=juega([X('Garchomp','','','earthquake'),X('Raichu','','','thunderbolt')],['Meowscarada','Latias']);c.E.riv[c.i(1,'Meowscarada')].a='protean';const d=k=>c.m(1,'Meowscarada','Garchomp',k),pl=c.m(0,'Raichu','Meowscarada','thunderbolt'),u=d('uturn'),fl=d('flowertrick');
 c.turno('¡El Meowscarada rival ha usado Truco Floral!','');razon(d('uturn'),u,1/1.5,'ya no es de su tipo');razon(d('flowertrick'),fl,1,'planta sigue');
 c.turno('¡El Meowscarada rival ha usado Ida y Vuelta!','');razon(d('uturn'),u,1/1.5,'solo cambia una vez');
 const g=c.m(0,'Garchomp','Meowscarada','dragonclaw');assert(g>0);razon(c.m(0,'Raichu','Meowscarada','thunderbolt'),pl,1,'planta resiste eléctrico igual')
});
// ---------- Datos del combate
test('Aura Feérica de cualquier Pokémon del campo',()=>{
 const c=juega([X('Sylveon','','pixilate','moonblast'),X('Floette-Eternal','floettite','flowerveil','protect')],['Garchomp','Latias']),a=c.m(0,'Sylveon','Garchomp','moonblast');
 c.foto('¡Floette ha evolucionado a Mega-Floette!');c.menu();razon(c.m(0,'Sylveon','Garchomp','moonblast'),a,1.33,'aliada')
});
test('Compiescolta del compañero',()=>{const c=juega([X('Garchomp','','','rockslide'),INC],['Latias','Maushold']),x=()=>c.m(0,'Garchomp','Latias','dragonclaw');c.E.riv[c.i(1,'Maushold')].a='friendguard';const a=x();c.riv=[['Latias',100],null];c.turno('¡El Maushold rival se ha debilitado!','');razon(a,x(),.75,'con Maushold')});
test('Homenaje Póstumo y General Supremo cuentan los compañeros caídos',()=>{
 const c=juega([X('Garchomp'),INC],['Basculegion','Latias']);const a=c.m(1,'Basculegion','Garchomp','lastrespects');
 c.riv=[['Basculegion',100],['Latias',0]];c.foto('¡El Latias rival se ha debilitado!');c.riv=[['Basculegion',100],['Kingambit',100]];c.foto();c.E.riv[c.i(1,'Kingambit')].a='supremeoverlord';c.menu();razon(c.m(1,'Basculegion','Garchomp','lastrespects'),a,2,'un caído');
 const g=c.m(1,'Kingambit','Garchomp','kowtowcleave'),x=golpe({...c.p.set(1,c.i(1,'Kingambit')),a:'supremeoverlord'},c.p.set(0,c.i(0,'Garchomp')),'kowtowcleave',f());razon(g,(x.l+x.h)/2,1.1,'General Supremo')
});
test('Puño Furia suma los golpes recibidos y se reinicia al salir',()=>{
 const c=juega([X('Garchomp','','','dragonclaw'),INC],['Annihilape','Latias']),m=()=>c.m(1,'Annihilape','Garchomp','ragefist'),a=m();let v=100;
 for(let k=0;k<3;k++){v-=20;c.turno('¡Garchomp ha usado Garra Dragón!',[()=>c.riv=[['Annihilape',v],['Latias',100]]],'')}const r=c.E.riv[c.i(1,'Annihilape')];assert.equal(r.fx.golpes,3);r.obs=[];razon(m(),a,4,'3 golpes');
 c.riv=[['Milotic',100],['Latias',100]];c.foto();c.menu();c.riv=[['Annihilape',v],['Latias',100]];c.foto();c.menu();razon(m(),a,1,'al volver')
});
test('Gravedad: la tierra da a los que vuelan, y dura 5 turnos',()=>{
 const c=juega([X('Garchomp','','','earthquake'),INC],['Corviknight','Latias']),m=()=>c.dano(0,'Garchomp','Corviknight','earthquake').h;assert.equal(m(),0);
 c.turno('¡El Latias rival ha usado Gravedad!','');assert(m()>0);for(let k=0;k<3;k++)c.turno('¡Garchomp ha usado Protección!','');assert(m()>0,'turno 5');c.turno('¡Garchomp ha usado Protección!','');assert.equal(m(),0,'se acaba')
});
test('Carga dobla el siguiente ataque eléctrico y solo ese',()=>{
 const c=juega([X('Garchomp'),X('Incineroar')],['Raichu','Latias']),m=k=>c.m(1,'Raichu','Incineroar',k),a=m('thunderbolt'),b=m('dazzlinggleam');c.turno('¡El Raichu rival ha usado Carga!','');razon(m('thunderbolt'),a,2,'cargado');razon(m('dazzlinggleam'),b,1,'otro tipo');
 c.turno('¡El Raichu rival ha usado Rayo!','');razon(m('thunderbolt'),a,1,'gastado')
});
test('Alma Acerada, Más y Menos del compañero',()=>{
 let c=juega([X('Metagross','','','ironhead'),X('Perrserker','','steelyspirit')],['Garchomp','Latias']),con=c.m(0,'Metagross','Garchomp','ironhead');c.yo=[c.yo[0],null];c.turno('¡Perrserker se ha debilitado!','');razon(con,c.m(0,'Metagross','Garchomp','ironhead'),1.5,'Alma Acerada');
 c=juega([X('Ampharos','','plus','thunderbolt'),X('Manectric','','minus')],['Incineroar','Latias']);con=c.m(0,'Ampharos','Incineroar','thunderbolt');c.yo=[c.yo[0],null];c.turno('¡Manectric se ha debilitado!','');razon(con,c.m(0,'Ampharos','Incineroar','thunderbolt'),1.5,'Más con Menos')
});
test('Vendetta y Cálculo Final dependen de quién va antes; si no es seguro, se marca',()=>{
 const p=[0,0,0,0,0,32],c=juega([X('Garchomp','','','payback','Hardy',p),INC],['Snorlax','Torkoal']);let g=c.dano(0,'Garchomp','Snorlax','payback');assert(!g.duda);const a=g.h;
 c.turno('¡El Torkoal rival ha usado Espacio Raro!','');g=c.dano(0,'Garchomp','Snorlax','payback');razon(g.h,a,2,'en Espacio Raro va después');
 const d=juega([X('Garchomp','','','payback'),INC],['Garchomp','Latias']);assert.equal(d.dano(0,'Garchomp','Garchomp','payback').duda,1)
});
test('los ataques de 2 a 5 golpes enseñan el rango entero; con Encadenado, 5',()=>{
 const c=juega([X('Garchomp','','roughskin','scaleshot'),X('Toucannon','','skilllink','bulletseed')],['Latias','Milotic']),g=c.dano(0,'Garchomp','Latias','scaleshot'),v=h=>golpe(c.p.set(0,0),c.p.set(1,c.i(1,'Latias')),'scaleshot',f({A:{hi:h}}));
 assert.equal(g.l,v(2).l);assert.equal(g.h,v(5).h);assert.deepEqual([...g.golpes],[2,5]);assert.deepEqual([...c.dano(0,'Toucannon','Milotic','bulletseed').golpes],[5,5])
});
test('lo del combate se borra al empezar otra partida',()=>{
 const c=juega([X('Garchomp'),INC],['Raichu','Latias']);c.turno('¡El Latias rival ha usado Gravedad!','','¡El Raichu rival ha usado Carga!','');c.foto('¡Has ganado!');c.menu();assert(c.E.grav==null);assert(!c.E.riv.some(r=>r?.fx?.carga))
});
test('un golpe que no se puede calcular sale como «—», nunca como 0',()=>{
 const c=juega([X('Garchomp','','','counter-earthquake'),INC],['Corviknight','Latias']),h=c.p.escena();assert(/>—</.test(h));assert(/>0</.test(h),'Terremoto a un volador sí es 0')
});
