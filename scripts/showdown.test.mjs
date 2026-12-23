// Lectura de los equipos de Showdown. node --test scripts/showdown.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../showdown.js';
const {lee,formato,enlace}=globalThis.Showdown,hab=(s,k)=>s+k;

test('separa la copia de todos los equipos por su cabecera',()=>{
 const l=lee('=== [gen9championsvgc2026regmd] Liga/Semana 5 ===\r\n\r\nGarchomp @ Life Orb  \r\nAbility: Rough Skin\r\n- Protect\r\n\r\n=== Sin formato ===\r\n\r\nPikachu\r\n- Fake Out\r\n');
 assert.deepEqual(l.map(x=>[x.formato,x.nombre]),[['gen9championsvgc2026regmd','Semana 5'],['','Sin formato']]);
 assert.match(l[0].texto,/^Garchomp @ Life Orb/);assert(!l[0].texto.includes('Pikachu'))
});
test('abre los equipos comprimidos, con id de cuenta, carpeta, caja, mote y hueco de habilidad',()=>{
 const l=lee('77[gen9championsvgc2026regmd-box]Liga/A|Chomp|garchomp|lifeorb|H|earthquake,protect|Jolly|2,32,,,,32|M||S|50|]incineroar||sitrusberry|intimidate|fakeout|Careful|252,,4,,252,|||||\ngen9vgc2026regf]B [x]|pikachu|||static|fakeout||||||',hab);
 assert.deepEqual(l.map(x=>[x.formato,x.nombre]),[['gen9championsvgc2026regmd','A'],["gen9vgc2026regf","B [x]"]]);
 assert.equal(l[0].texto,'Chomp (garchomp) (M) @ lifeorb\nAbility: garchompH\nShiny: Yes\nEVs: 2 HP / 32 Atk / 32 Spe\nJolly Nature\n- earthquake\n- protect\n\nincineroar @ sitrusberry\nAbility: intimidate\nEVs: 252 HP / 4 Def / 252 SpD\nCareful Nature\n- fakeout');
});
test('un texto normal no se confunde con una copia',()=>{assert.deepEqual(lee('Garchomp @ Life Orb\nAbility: Rough Skin\n- Protect'),[]);assert.deepEqual(lee(''),[])});
test('nombres de formato',()=>{assert.deepEqual(['gen9championsvgc2026regmd','gen9championsvgc2026regmabo3','gen9vgc2026regf','gen9ou',''].map(f=>formato(f).nombre),['Champions · Reg M-D','Champions · Reg M-A','VGC 2026 · Reg F','gen9ou',''])});
test('enlaces de un equipo',()=>{
 assert.match(enlace('https://psim.us/t/123-ab9').url,/\/equipo-showdown\?id=123&clave=ab9$/);assert.match(enlace('teams.pokemonshowdown.com/view/45').url,/\?id=45$/);
 assert.equal(enlace('https://pokepast.es/df3bb3227f21bc1d').url,'https://pokepast.es/df3bb3227f21bc1d/json');assert.equal(enlace('Garchomp @ Life Orb'),null);assert.equal(enlace('https://malo.es/psim.us/t/1'),null)
});
test('VR Pastes: solo el código del enlace, y el equipo pasa al texto de siempre',()=>{
 assert.equal(enlace('https://www.vrpastes.com/H0NBcV0M').url,'https://vrpaste-backend.vercel.app/api/paste/H0NBcV0M?lang=english');assert.equal(enlace('vrpastes.com/H0NBcV0M?x=1').de,'vrpastes');
 for(const t of ['https://vrpastes.com/','https://malo.es/vrpastes.com/H0NBcV0M','https://vrpastes.com.malo.es/H0NBcV0M','https://vrpastes.com/a/../b','https://vrpastes.com/H0NBcV0M/verify'])assert.equal(enlace(t),null,t);
 assert.equal(Showdown.deVR({teams:[{name:'Sinon',species:'Raichu',item:'Raichunite Y',ability:'Lightning Rod',moves:['Zap Cannon','Protect'],nature:'Timid',evs:{hp:2,spa:32,spe:32}},{name:'Ditto',species:'Ditto',item:null,ability:'Imposter',moves:['Transform'],nature:null,evs:null}]}),
  'Sinon (Raichu) @ Raichunite Y\nAbility: Lightning Rod\nEVs: 2 HP / 32 SpA / 32 Spe\nTimid Nature\n- Zap Cannon\n- Protect\n\nDitto\nAbility: Imposter\n- Transform');assert.equal(Showdown.deVR({}),'')
});
