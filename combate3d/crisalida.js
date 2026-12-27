// Lo que envuelve a un Pokémon al cambiar de forma: una esfera de energía para la megaevolución (sin cristales: lo pidió Alex), vidrio oscuro para la ilusión de Zoroark y gelatina lila para Ditto.
// Se calcula en la gráfica, sin imágenes. Por dentro no se ve: aunque se abra cerca de la cámara, no blanquea la pantalla.
const TONOS = {
  mega: { c: ['#ff7ac8', '#6fc8ff', '#ffd76a'], fondo: '#fff3d6', grieta: '#ffffff', caras: 0, goma: 0.35, rizo: 0.5, energia: 1 },
  ilusion: { c: ['#7a1236', '#3a1064', '#c21f45'], fondo: '#0d0416', grieta: '#ff5a78', caras: 1, goma: 0, rizo: 0.2 },
  copia: { c: ['#c994ff', '#ffb0e4', '#a88bff'], fondo: '#8a5fd0', grieta: '#fff0ff', caras: 0, goma: 1, rizo: 0.6 },
}
export function crisalida(m, modo) {
  const { T } = m, D = TONOS[modo], u = { uT: m.tiempo, uK: { value: 0 }, uG: { value: 0 }, uA: { value: 0 }, uF: { value: D.caras }, uW: { value: 0 }, uR: { value: D.rizo }, uE: { value: D.energia || 0 }, uC1: { value: new T.Color(D.c[0]) }, uC2: { value: new T.Color(D.c[1]) }, uC3: { value: new T.Color(D.c[2]) }, uB: { value: new T.Color(D.fondo) }, uL: { value: new T.Color(D.grieta) } }
  const mat = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: `uniform float uT,uW;attribute vec3 aB,aE;varying vec3 vP,vV,vN,vB,vE;
void main(){vec3 p=position;p*=1.+uW*(sin(p.y*5.+uT*7.)*.5+sin(p.x*4.-uT*5.)*.5);vP=position;vB=aB;vE=aE;vec4 mv=modelViewMatrix*vec4(p,1.);vV=mv.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*mv;}`, fragmentShader: `uniform float uT,uK,uG,uA,uF,uR,uE;uniform vec3 uC1,uC2,uC3,uB,uL;varying vec3 vP,vV,vN,vB,vE;
void main(){vec3 plana=normalize(cross(dFdx(vV),dFdy(vV))),n=normalize(mix(normalize(vN),plana,uF)),e=normalize(-vV);float c=abs(dot(n,e)),f=pow(1.-c,1.7);
float s=.5+.5*sin(n.x*3.1+n.y*2.3+vP.y*2.4*uR+uT*1.6),z=.5+.5*sin(n.y*3.7-n.x*1.9+uT*1.1+2.);vec3 col=mix(mix(uC1,uC2,s),uC3,z*z*.75);
float luz=max(0.,dot(n,normalize(vec3(-.35,.75,.55)))),brillo=pow(max(0.,dot(reflect(-e,n),normalize(vec3(-.35,.75,.55)))),22.);
col=mix(uB,col,.35+.45*luz+.4*f)+brillo*.55;
vec3 rota=step(1.-uG*.62,vE)*uF,raya=(1.-smoothstep(.02,.07,vB))+(1.-smoothstep(.0,.3,vB))*.3;float g=max(max(rota.x*raya.x,rota.y*raya.y),rota.z*raya.z);col=mix(col,uL,min(1.,g));
if(uE>.5){vec3 q=normalize(vP);float an=atan(q.z,q.x),t=sin(an*3.+q.y*7.-uT*6.)+.6*sin(an*5.-q.y*11.-uT*9.)+.4*sin(q.y*17.-uT*13.+an*2.),h=smoothstep(.35,1.5,t);
vec3 luzE=mix(mix(uC1,uC2,s),uC3,z*z);col=mix(mix(luzE,uB,.2+.35*uK),uL,clamp(h*.85+uG*.45,0.,1.));col=mix(col,luzE*1.05,pow(1.-c,2.)*.75);
gl_FragColor=vec4(col,uA*clamp(.22+.5*h+.5*f+uK*.55+uG,0.,1.));
#include <colorspace_fragment>
return;}
gl_FragColor=vec4(col,uA*clamp(mix(.38+.62*f,.96,uK)+g*.5+brillo*.4,0.,1.));
#include <colorspace_fragment>
}` })
  // Se agrieta por las aristas: cada una tiene su número y se va abriendo cuando le toca, igual en las dos caras que une.
  const geo = D.caras ? new T.IcosahedronGeometry(1, 2) : new T.SphereGeometry(1, 40, 28), P = geo.attributes.position, B = new Float32Array(P.count * 3), E = new Float32Array(P.count * 3)
  if (D.caras) for (let i = 0; i < P.count; i += 3) for (let j = 0; j < 3; j++) { const p = i + ((j + 1) % 3), q = i + ((j + 2) % 3), n = Math.sin(Math.round((P.getX(p) + P.getX(q)) * 90) * 1.7 + Math.round((P.getY(p) + P.getY(q)) * 90) * 3.1 + Math.round((P.getZ(p) + P.getZ(q)) * 90) * 5.3) * 4375.5; B[(i + j) * 3 + j] = 1; for (let k = 0; k < 3; k++) E[(i + k) * 3 + j] = n - Math.floor(n) }
  geo.setAttribute('aB', new T.BufferAttribute(B, 3)); geo.setAttribute('aE', new T.BufferAttribute(E, 3)); const o = new T.Mesh(geo, mat); o.renderOrder = 3; o.scale.setScalar(0.001)
  return Object.assign(o, { pon: (alfa, lleno, grieta, goma = 0) => { u.uA.value = alfa; u.uK.value = lleno; u.uG.value = grieta; u.uW.value = goma * D.goma }, quita: () => { o.removeFromParent(); o.geometry.dispose(); mat.dispose() } })
}
