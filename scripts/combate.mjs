// Combate simulado, foto a foto, con los textos que escribe el juego. Lo usan todas las pruebas del panel
import {carga} from './carga.mjs';

export const ctx=carga(['combates/jugada.js','prediccion.js','panel.js','tablero.js','coach-modelo.js','storage-partidas.js','partidas.js','analisis.js']);
ctx.corre(`{const descodifica=h=>{const [n,...L]=h.slice(2).split('_');return {name:decodeURIComponent(n),mons:L.map(z=>{const [s,i,a,na,m,p]=z.split('~');return limpio({s:decodeURIComponent(s),i,a,n:na,m:m.split('-'),p:p?p.split('-').map(Number):null})})}};
 globalThis.hazPanel=(partida)=>panelAuto({V_:x=>x,root:{},D,P,S,IMG,M,esc:s=>String(s),nom,nomx,mov,golpe,elegido4,frecuentes4,aSet,limpio,completaSet,forma,stat,velo,imT:t=>'<i '+t+'>',elige(){},opMon(){},teams:[],codifica(){},descodifica,video:{partida}});
 globalThis.analiza=R=>analizaPartida(R,{D,P,golpe,velo,stat,forma,elegido4,nom,mov,obj,tipo:s=>P[s].t.map(t=>TY[t][0])});Object.assign(globalThis,{descodifica,tonoGolpe,Partidas});Partidas.inicia({D,P,limpio,ls:{g:(k,d)=>d,s(){},crudo:()=>null,pon(){},quita(){}}})}`);
export const EQ='e=Equipo%201_Farigiraf~sitrusberry~armortail~Calm~psychic-helpinghand-trickroom-protect~29-0-14-0-23-0_Camerupt~cameruptite~solidrock~Quiet~protect-ancientpower-earthpower-heatwave~30-0-11-25-0-0_Regieleki~choicespecs~transistor~Timid~electroweb-voltswitch-thunderbolt-electroball~0-12-0-32-0-22_Floette-Eternal~floettite~flowerveil~Modest~calmmind-protect-drainingkiss-dazzlinggleam~20-0-22-5-0-19_Incineroar~lifeorb~intimidate~Adamant~fakeout-flareblitz-throatchop-closecombat~32-32-2-0-0-0_Rillaboom~assaultvest~grassysurge~Adamant~fakeout-woodhammer-grassyglide-uturn~30-16-1-0-19-0';
// Un combate: yo y riv son [[nombre en la placa, % de vida, PS máximos]]. Cada mensaje es una foto; '' es una foto sin mensaje
export class Combate{
 constructor(yo,riv,eq=EQ){this.yo=yo;this.riv=riv;this.partida=null;this.ms=1.8e12;this.p=ctx.hazPanel(p=>this.partida=p);this.p.equipos(eq?[ctx.descodifica(eq)]:[])}
 get E(){return this.p.estado()}
 foto(t='',{menu=false,rotulo='',cartel,sustituto=false,lista}={}){
  const l=[],B=[[180,576],[1224,1620]],N=[[160,556],[1205,1603]],V=[this.yo,this.riv],pon=(t,x,y,w=200,h=30)=>l.push({t,x,y,w,h});
  V.forEach((L,n)=>L.forEach((m,k)=>{if(!m)return;pon(m[0],N[n][k],n?60:942);n?pon(Math.ceil(m[1])+' %',B[1][k]+110,130,60):pon(`${Math.round(m[1]/100*m[2])}/${m[2]}`,B[0][k]+80,1013,120)}));
  if(t)pon(t,305,800,700,44);if(menu){pon('Historial',140,395);pon('Info Pokémon',1710,385)}if(sustituto){pon('Info Pokémon',1235,1000);pon('Tiempo de turno: 45',1585,130)}if(lista){l.length=0;lista.forEach(([n,a,b],k)=>{pon(n,163,265+130*k);pon(a+'/'+b,194,306+130*k,120)});pon('Datos varios',860,135);if(sustituto)pon('Info Pokémon',1235,1000)}if(rotulo)[].concat(rotulo).forEach((t,k)=>pon(t,k?785:334,64,k?50:200));if(cartel){pon(cartel[0],cartel[2]?1600:120,400,160);pon('de '+cartel[1],cartel[2]?1600:120,445,160)}
  const g={getImageData(x,y,w,h){const d=new Uint8ClampedArray(w*h*4),pinta=(i,c)=>{d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255};
   for(const n of [0,1])for(const k of [0,1]){const m=V[n][k];if(!m)continue;if(w===1&&h===1&&x===(n?[1400,1795]:[350,746])[k]&&y===(n?90:972))pinta(0,n?[140,10,70]:[55,45,170]);if(w===225&&x===B[n][k]&&y===[1003,121][n])for(let i=0;i<225;i++)pinta(i,i<m[1]*2.25?[120,230,30]:[60,64,72])}
   return {data:d}}};
  this.p.cuadro({},g,l,this.ms+=this.paso||1000)}
 turno(...m){for(const x of m){if(Array.isArray(x)){x[0]();this.foto(x[1]||'');this.foto()}else this.foto(x)}this.foto();this.foto();this.menu()}
 menu(o){for(let k=0;k<3;k++)this.foto('',{menu:true,...o})}
}
// Pokémon y equipos sueltos para una prueba. «m» son los movimientos separados por guiones
export const set=(s,i='',a='',m='',n='Hardy',p=[0,0,0,0,0,0])=>ctx.limpio({s,i,a:a||ctx.P[s].a[0],n,m:m?m.split('-'):[],p});
export const equipo=l=>'e=Prueba_'+l.map(x=>[encodeURIComponent(x.s),x.i,x.a,x.n,x.m.filter(Boolean).join('-'),x.p.some(Boolean)?x.p.join('-'):'1-0-0-0-0-0'].join('~')).join('_');
