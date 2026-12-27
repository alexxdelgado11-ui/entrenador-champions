// Aspecto del ordenador: piel con volumen, reflejo del suelo, resplandor y destellos. El móvil no descarga este archivo.
import { al } from './escena3d.js'

// ---- Piel: luz real, algo de grano y borde iluminado. Las texturas son planas, así que el relieve fino se calcula aquí ----
export function piel(T, m, rim) {
  const uRim = { value: new T.Color(rim) }
  // Dibujos con volumen (entrenadores y figuras): sin relieve fino, que los llena de grano, y con parte de su color propio para que la luz del estadio no los apague.
  const deDibujo = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize(vViewPosition),.55));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.34;') }
  const arregla = (s) => {
    s.uniforms.uRim = uRim
    s.vertexShader = 'varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;')
    s.fragmentShader = `varying vec3 vL;uniform vec3 uRim;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float r3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
` + s.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 gp=vL*vec3(150.,46.,150.);float cerca=clamp(1.2-length(fwidth(gp))*.7,0.,1.);
if(cerca>0.){float hh=(r3(gp)+.5*r3(gp*2.1))*.0006*cerca;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(d)*normal-g);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float bo=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.1);totalEmissiveRadiance+=uRim*bo*(.34+.84*clamp(normal.y+.4,0.,1.))*(diffuseColor.rgb*.75+.12);`)
  }
  return (v, dibujo) => { const n = new T.MeshStandardMaterial({ map: v.map, color: v.color, roughness: dibujo ? 0.95 : 0.71, metalness: 0, side: v.side, alphaTest: v.alphaTest, alphaToCoverage: v.alphaTest > 0 }); n.onBeforeCompile = dibujo ? deDibujo : arregla; n.customProgramCacheKey = () => (dibujo ? 'dibujo' : 'piel'); return n }
}

// ---- Reflejo: se dibuja la escena desde el otro lado del suelo y se mezcla con él ----
export function reflejo(T, m, suelo, { fuerza, base, oculta = [], res }) {
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }), cam = new T.PerspectiveCamera(), mira = new T.Vector3(), uR = { tRef: { value: rt.texture }, uM: { value: new T.Matrix4() }, uF: { value: fuerza }, uB: { value: base } }
  suelo.material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uR)
    s.vertexShader = 'uniform mat4 uM;varying vec4 vR;varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wp=modelMatrix*vec4(transformed,1.);vW=wp.xyz;vR=uM*wp;')
    s.fragmentShader = 'uniform sampler2D tRef;uniform float uF,uB;varying vec4 vR;varying vec3 vW;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
vec2 q=vR.xy/vR.w;vec3 re=vec3(0.);float dv=length(cameraPosition-vW),sp=.0035+.023/dv;for(int i=0;i<12;i++){float an=float(i)*2.4,ra=sqrt((float(i)+.5)/12.);re+=min(texture2D(tRef,q+vec2(cos(an),sin(an)*1.8)*ra*sp).rgb,vec3(4.));}re/=12.;
float co=clamp(normalize(cameraPosition-vW).y,0.,1.);outgoingLight+=re*(uB+uF*pow(1.-co,2.5));
#include <opaque_fragment>`)
  }
  return {
    lluvia(k) { uR.uB.value = base + k * 0.065; uR.uF.value = fuerza + k * 0.15 },
    mide: (w, h) => rt.setSize(Math.round(w * res), Math.round(h * res)),
    pinta() {
      const c = m.camara; cam.fov = c.fov; cam.aspect = c.aspect; cam.near = c.near; cam.far = c.far; cam.updateProjectionMatrix()
      cam.position.set(c.position.x, -c.position.y, c.position.z); mira.set(0, 0, -1).applyQuaternion(c.quaternion); mira.y *= -1; cam.up.set(0, -1, 0); cam.lookAt(mira.add(cam.position)); cam.updateMatrixWorld()
      uR.uM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse)
      const ve = [suelo, ...oculta].map((o) => [o, o.visible]); ve.forEach(([o]) => { o.visible = false })
      m.pinta.setRenderTarget(rt); m.pinta.clear(); m.pinta.render(m.escena, cam); m.pinta.setRenderTarget(null); ve.forEach(([o, v]) => { o.visible = v })
    },
    cierra: () => rt.dispose(),
  }
}

// ---- Acabado: resplandor de lo que brilla, contraste de cámara y esquinas oscuras ----
export function acabado(T, m, { brillo, exposicion, tinte }) {
  const HF = { type: T.HalfFloatType }, escena = new T.WebGLRenderTarget(4, 4, { ...HF, samples: m.calidad === 'alta' ? 4 : 2 }), lisa = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), B = [0, 1, 2, 3].map(() => [new T.WebGLRenderTarget(4, 4, HF), new T.WebGLRenderTarget(4, 4, HF)])
  const mat = (u, f) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}', fragmentShader: 'varying vec2 v;' + f })
  const corta = mat({ t: { value: null }, p: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2==0?-1.:1.,i<2?-1.:1.);c+=min(texture2D(t,v+o*p).rgb,vec3(6.));}c/=4.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.);}')
  const borra = mat({ t: { value: null }, p: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+p*1.385).rgb+texture2D(t,v-p*1.385).rgb)*.316;c+=(texture2D(t,v+p*3.231).rgb+texture2D(t,v-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}')
  const fin = mat({ t: { value: escena.texture }, b0: { value: B[0][0].texture }, b1: { value: B[1][0].texture }, b2: { value: B[2][0].texture }, b3: { value: B[3][0].texture }, k: { value: brillo }, e: { value: exposicion }, w: { value: new T.Color(tinte) }, f: { value: 0 } }, `uniform sampler2D t,b0,b1,b2,b3;uniform float k,e,f;uniform vec3 w;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(t,v).rgb;c+=k*(texture2D(b0,v).rgb*.5+texture2D(b1,v).rgb*.7+texture2D(b2,v).rgb*.9+texture2D(b3,v).rgb);c*=e*w*(1.+f);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.06),0.);c=aces(c);vec2 q=v-.5;c*=1.-dot(q,q)*.6;c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`)
  // Última pasada: alisa los bordes de sierra que deja el brillo (los escalones se notan ya con el color final).
  const alisa = mat({ t: { value: lisa.texture }, p: { value: new T.Vector2() } }, `uniform sampler2D t;uniform vec2 p;
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 M=texture2D(t,v).rgb;float m=L(M),a=L(texture2D(t,v+vec2(-1.,1.)*p).rgb),b=L(texture2D(t,v+vec2(1.,1.)*p).rgb),c=L(texture2D(t,v+vec2(-1.,-1.)*p).rgb),d=L(texture2D(t,v+vec2(1.,-1.)*p).rgb);
float mn=min(m,min(min(a,b),min(c,d))),mx=max(m,max(max(a,b),max(c,d)));if(mx-mn<max(.035,mx*.1)){gl_FragColor=vec4(M,1.);return;}
vec2 g=vec2(-((a+b)-(c+d)),((a+c)-(b+d)));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.0078)),-8.,8.)*p;
vec3 A=.5*(texture2D(t,v-g*.1667).rgb+texture2D(t,v+g*.1667).rgb),B=A*.5+.25*(texture2D(t,v-g*.5).rgb+texture2D(t,v+g*.5).rgb);float l=L(B);gl_FragColor=vec4(l<mn||l>mx?A:B,1.);}`)
  const hoja = new T.Mesh(new T.PlaneGeometry(1, 1), fin), casa = new T.Scene(), cam = new T.PerspectiveCamera(); hoja.frustumCulled = false; casa.add(hoja)
  const pasa = (material, rt) => { hoja.material = material; m.pinta.setRenderTarget(rt); m.pinta.render(casa, cam) }
  return {
    fin,
    mide(w, h) { const r = m.pinta.getPixelRatio(); w = Math.round(w * r); h = Math.round(h * r); escena.setSize(w, h); lisa.setSize(w, h); alisa.uniforms.p.value.set(1 / w, 1 / h); B.forEach((p, i) => p.forEach((x) => x.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))))) },
    pinta() {
      m.pinta.setRenderTarget(escena); m.pinta.clear(); m.pinta.render(m.escena, m.camara)
      let de = escena
      B.forEach(([a, b], i) => {
        const q = i ? borra : corta; q.uniforms.t.value = de.texture; q.uniforms.p.value.set(0.5 / de.width, i ? 0 : 0.5 / de.height); pasa(q, a)
        borra.uniforms.t.value = a.texture; borra.uniforms.p.value.set(1 / a.width, 0); pasa(borra, b)
        borra.uniforms.t.value = b.texture; borra.uniforms.p.value.set(0, 1 / a.height); pasa(borra, a); de = a
      })
      pasa(fin, lisa); pasa(alisa, null)
    },
    cierra() { escena.dispose(); lisa.dispose(); alisa.dispose(); B.flat().forEach((x) => x.dispose()); [corta, borra, fin].forEach((x) => x.dispose()) },
  }
}

// ---- Partículas sin contorno, con luz propia ----
export function particula(T, m) {
  return (tipo, [a, b, forma], FORMAS) => m.lienzo(128, 128, (g) => {
    const bola = (paradas, e = 1) => { g.save(); g.translate(64, 64); g.scale(e, 1); const r = g.createRadialGradient(0, 0, 0, 0, 0, 62); paradas.forEach(([k, c]) => r.addColorStop(k, c)); g.fillStyle = r; g.fillRect(-90, -64, 180, 128); g.restore() }
    if (forma === 'llama') return bola([[0, b], [0.18, b + 'dd'], [0.42, a + '99'], [1, a + '00']], 0.75)
    if (forma === 'gota') { bola([[0, '#fff'], [0.16, b], [0.4, a + '77'], [1, a + '00']], 0.7); return }
    if (forma === 'mota' || forma === 'burbuja') return bola([[0, '#fff'], [0.18, b], [0.45, a + '66'], [1, a + '00']])
    if (forma === 'humo') return bola([[0, b + '99'], [0.5, a + '55'], [1, a + '00']])
    const p = new Path2D(FORMAS[forma]); bola([[0, a + '55'], [1, a + '00']])
    g.translate(22, 22); g.scale(3.5, 3.5); const r = g.createLinearGradient(3, 1, 20, 23); r.addColorStop(0, b); r.addColorStop(0.55, a); r.addColorStop(1, forma === 'roca' ? '#3f3524' : a); g.fillStyle = r; g.fill(p)
    if (forma === 'roca') { g.fillStyle = '#fff3'; g.fill(new Path2D('M6.500 6.500 13 3.800l5.400 4-4 4.700-6 .500z')) }
  })
}

// ---- Golpe: destello con luz, tajos y trozos de suelo que saltan ----
export function golpes(T, m, colorSuelo) {
  const N = 48, trozos = new T.InstancedMesh(new T.IcosahedronGeometry(0.1, 0), new T.MeshStandardMaterial({ color: colorSuelo, roughness: 0.85, flatShading: true }), N), o = new T.Object3D(), vivos = []; let turno = 0
  trozos.frustumCulled = false; trozos.castShadow = true; o.scale.setScalar(0); o.updateMatrix(); for (let i = 0; i < N; i++) trozos.setMatrixAt(i, o.matrix); m.escena.add(trozos)
  const suave = m.lienzo(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(0.2, '#ffffffb0'); r.addColorStop(0.5, '#ffffff30'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) })
  const luces = [], pon = (map, p, col, e, ms, giro = 0, x = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map, blending: T.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, rotation: giro })); s.material.color.set(col).multiplyScalar(x); s.position.copy(p); m.escena.add(s); luces.push({ s, e, ms, t: 0, c: s.material.color.clone() }) }
  m.impacto = (p, col, x, contacto) => {
    const n = m.camara.position.clone().sub(p).normalize().multiplyScalar(0.5), c = p.clone().add(n)
    pon(suave, c, col, 3.1, 360, 0, 0.42); pon(suave, c, '#ffffff', 0.8, 120, 0, 0.8) // un destello corto: el golpe y los dos cuerpos se tienen que ver
    for (let i = 0; i < 16; i++) vivos.push({ i: turno++ % N, p: new T.Vector3(x.grupo.position.x + al(-0.4, 0.4), 0.1, x.grupo.position.z + al(-0.4, 0.4)), v: new T.Vector3(al(-2.6, 2.6), al(2, 5.5), al(-2.6, 2.6)), g: al(0, 6), e: al(0.3, 0.95), t: 0 })
    m.chispas.rocia('Polvo', x.grupo.position.clone(), { n: 4, tam: 0.6 })
  }
  m.adornos.push((dt) => {
    const d = dt / 1000
    for (let i = luces.length - 1; i >= 0; i--) { const l = luces[i]; l.t += dt; const k = l.t / l.ms; if (k >= 1) { m.escena.remove(l.s); l.s.material.dispose(); luces.splice(i, 1); continue } l.s.scale.setScalar(l.e * (0.35 + 0.65 * (1 - (1 - k) ** 3))); l.s.material.color.copy(l.c).multiplyScalar((1 - k) ** 1.6) }
    for (let i = vivos.length - 1; i >= 0; i--) { const q = vivos[i]; q.t += dt; q.v.y -= 11 * d; q.p.addScaledVector(q.v, d); if (q.p.y < 0.05) { q.p.y = 0.05; q.v.set(q.v.x * 0.5, -q.v.y * 0.35, q.v.z * 0.5) } o.position.copy(q.p); o.rotation.set(q.g + q.t * 0.008, q.g, 0); o.scale.setScalar(q.t > 1300 ? 0 : q.e * Math.min(1, (1300 - q.t) / 300)); o.updateMatrix(); trozos.setMatrixAt(q.i, o.matrix); if (q.t > 1300) vivos.splice(i, 1) }
    trozos.instanceMatrix.needsUpdate = true
  })
}

// ---- Público: siluetas a contraluz, sin cara, con ropa apagada y el borde iluminado. Dos triángulos cada una: cabe una grada llena ----
export function publico(T, m, sitios, { ropa, luz, borde }) {
  const COL = 16, W = 2048, H = 512, piel = ['#c99b7c', '#b07f60', '#7f543a', '#553726', '#d8ae90'], pelo = ['#17110f', '#2b1c14', '#4c3322', '#8d6c3c', '#5c2a20', '#3a3a46']
  const hoja = document.createElement('canvas'), tmp = document.createElement('canvas'); hoja.width = tmp.width = 128; hoja.height = tmp.height = 256
  const atlas = m.lienzo(W, H, (G) => {
    for (let i = 0; i < COL; i++) for (let j = 0; j < 2; j++) {
      const g = hoja.getContext('2d'), k = tmp.getContext('2d'), p = piel[(i * 3) % 5], c = pelo[(i * 5) % 6], r = ropa[i % ropa.length], tipo = i % 5, an = [0, 3, -4, 5, -2][(i * 2) % 5], lado = i % 2 ? 1 : -1, gx = 64 + lado * 2.5
      g.clearRect(0, 0, 128, 256); g.lineCap = g.lineJoin = 'round'
      if (tipo === 1) { g.fillStyle = c; g.beginPath(); g.moveTo(gx - 21, 78); g.quadraticCurveTo(gx - 28, 118, gx - 24, 146); g.lineTo(gx + 24, 146); g.quadraticCurveTo(gx + 28, 118, gx + 21, 78); g.fill() } // melena
      // Tronco con hombros caídos; abajo se pierde detrás del asiento de delante
      const h = 31 + an; g.fillStyle = r; g.beginPath(); g.moveTo(64 - h + 3, 256); g.bezierCurveTo(64 - h - 2, 200, 64 - h - 3, 160, 64 - h + 4, 144); g.quadraticCurveTo(64 - h + 12, 129, 64 - 9, 122); g.lineTo(64 + 9, 122); g.quadraticCurveTo(64 + h - 12, 129, 64 + h - 4, 144); g.bezierCurveTo(64 + h + 3, 160, 64 + h + 2, 200, 64 + h - 3, 256); g.fill()
      // Brazos: apoyados, aplaudiendo, uno arriba o los dos
      const brazo = (d, P) => { g.strokeStyle = r; g.lineWidth = 15; g.beginPath(); g.moveTo(64 + d * (h - 7), 146); g.quadraticCurveTo(64 + d * P[0], P[1], 64 + d * P[2], P[3]); g.stroke(); g.strokeStyle = p; g.lineWidth = 9; g.beginPath(); g.moveTo(64 + d * P[2], P[3]); g.lineTo(64 + d * P[4], P[5]); g.stroke(); g.fillStyle = p; g.beginPath(); g.ellipse(64 + d * P[4], P[5], 6, 7.5, 0, 0, 7); g.fill() }
      const baja = [h + 7, 188, h - 6, 212, 12, 218], palmas = [h + 12, 180, h - 4, 172, 6, 150], arriba = [h + 15, 122, h + 9, 82, h + 5, 48], medio = [h + 18, 142, h + 13, 108, h + 3, 78]
      brazo(-1, j ? (i % 4 === 2 ? palmas : i % 4 === 3 ? baja : arriba) : baja); brazo(1, j ? (i % 4 === 2 ? palmas : i % 3 ? arriba : medio) : i % 6 === 4 ? palmas : baja)
      // Cabeza un poco vuelta hacia el campo: cuello, cara en sombra y pelo, gorra o capucha
      g.fillStyle = p; g.fillRect(57, 106, 14, 20); g.beginPath(); g.ellipse(gx, 90, 17.5, 22, 0, 0, 7); g.fill()
      g.fillStyle = tipo === 2 || tipo === 4 ? r : c; g.beginPath(); g.ellipse(gx - lado * 1.5, 82, tipo === 4 ? 24 : 20.5, tipo === 4 ? 26 : 20, 0, Math.PI * 0.94, Math.PI * 2.06); g.quadraticCurveTo(gx + lado * 6, 80, gx - 19, 86); g.fill()
      if (tipo === 2) { g.beginPath(); g.ellipse(gx + lado * 11, 81, 17, 4.5, lado * 0.12, 0, 7); g.fill() } // visera
      if (tipo === 3) { g.fillStyle = c; g.beginPath(); g.arc(gx - lado * 13, 60, 10, 0, 7); g.fill() } // moño
      if (i % 7 === 5) { g.strokeStyle = borde; g.lineWidth = 9; g.beginPath(); g.moveTo(50, 126); g.quadraticCurveTo(64, 138, 78, 126); g.stroke() } // bufanda
      // Sombras: la cara y el cuerpo se apagan hacia abajo
      g.globalCompositeOperation = 'source-atop'; let s = g.createLinearGradient(0, 40, 0, 250); s.addColorStop(0, '#0000'); s.addColorStop(0.4, '#0a061418'); s.addColorStop(1, '#0a061488'); g.fillStyle = s; g.fillRect(0, 0, 128, 256)
      s = g.createRadialGradient(gx, 98, 2, gx, 96, 19); s.addColorStop(0, '#0a061430'); s.addColorStop(1, '#0a061400'); g.fillStyle = s; g.fillRect(gx - 20, 76, 40, 40); g.globalCompositeOperation = 'source-over'
      // Borde de luz: la silueta menos ella misma corrida hacia abajo
      k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, 128, 256); k.drawImage(hoja, 0, 0); k.globalCompositeOperation = 'destination-out'; k.drawImage(hoja, -lado * 2.5, 4); k.globalCompositeOperation = 'source-in'; k.fillStyle = borde; k.fillRect(0, 0, 128, 256)
      G.drawImage(hoja, i * 128, j * 256); G.globalAlpha = 0.75; G.drawImage(tmp, i * 128, j * 256); G.globalAlpha = 1
    }
  }); atlas.anisotropy = 4; atlas.generateMipmaps = true
  const geo = new T.PlaneGeometry(0.62, 1.24); geo.translate(0, 0.62, 0); geo.setAttribute('aC', new T.InstancedBufferAttribute(new Float32Array(sitios.length).map(() => (Math.random() * COL) | 0), 1))
  const mat = new T.MeshBasicMaterial({ map: atlas, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide }), uE = m.emocion, uT = m.tiempo
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uT, uE }); s.vertexShader = 'attribute float aC;uniform float uT,uE;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
float fa=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*43758.5);float al=step(.72-.65*min(uE,1.),fract(fa*7.+uT*(.12+.1*fa)));vMapUv=vec2((uv.x+aC)/${COL}.,(uv.y+1.-al)/2.);`).replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.x+=.048*sin(1.7*uT+fa*28.)*uv.y;transformed.y+=(.02+.16*uE)*abs(sin(uT*(2.5+4.*uE)+fa*20.));') }
  const x = new T.InstancedMesh(geo, mat, sitios.length), o = new T.Object3D(), c = new T.Color()
  sitios.forEach(([a, r, y, e], i) => { o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.y = a + Math.PI; o.scale.set(Math.random() < 0.5 ? -e : e, e, e); o.updateMatrix(); x.setMatrixAt(i, o.matrix); x.setColorAt(i, c.set(Array.isArray(luz) ? luz[(((a / 6.2832) * luz.length) | 0) % luz.length] : luz).multiplyScalar(al(0.55, 0.98) * (1.08 - (y / 9) * 0.45))) })
  x.frustumCulled = false; m.escena.add(x)
  return x
}
// Flashes de cámara y luces de móvil entre el público.
export function flashes(T, m, sitios, n, color) {
  const g = new T.BufferGeometry(), v = []; for (let i = 0; i < n; i++) { const [a, r, y] = sitios[(Math.random() * sitios.length) | 0]; v.push(Math.sin(a) * (r - 0.3), y + 0.95, Math.cos(a) * (r - 0.3)) }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3))
  const mt = new T.PointsMaterial({ color, size: 0.34, transparent: true, depthWrite: false, blending: T.AdditiveBlending, map: m.lienzo(32, 32, (c) => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(1, '#fff0'); c.fillStyle = r; c.fillRect(0, 0, 32, 32) }) }); mt.color.multiplyScalar(2.4)
  mt.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uT: m.tiempo, uE: m.emocion }); s.vertexShader = 'uniform float uT,uE;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nfloat fz=fract(position.x*3.7+position.z*1.9);gl_PointSize*=.35+1.6*step(.93-.12*uE,fract(fz+uT*(.6+fz)));') }
  const p = new T.Points(g, mt); p.frustumCulled = false; m.escena.add(p); return p
}
