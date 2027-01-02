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
void main(){vec3 c=texture2D(t,v).rgb;c+=k*(texture2D(b0,v).rgb*.5+texture2D(b1,v).rgb*.7+texture2D(b2,v).rgb*.9+texture2D(b3,v).rgb);c*=e*w*(1.+f);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.2),0.);c=aces(c);vec2 q=v-.5;c*=1.-dot(q,q)*.4;c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`)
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
    fin, escena,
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
    if (forma === 'pompa') { bola([[0, a + '26'], [0.55, a + '3a'], [0.82, b + 'b0'], [0.93, a + '90'], [1, a + '00']]); g.translate(-16, -18); return bola([[0, '#ffffffee'], [0.16, '#ffffff88'], [0.3, '#ffffff00']]) } // burbuja con su brillo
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
    pon(suave, c, col, 3.1, 360, 0, 0.32) // un destello corto: el golpe y los dos cuerpos se tienen que ver
    for (let i = 0; i < (contacto ? 9 : 5); i++) vivos.push({ i: turno++ % N, p: new T.Vector3(x.grupo.position.x + al(-0.4, 0.4), 0.1, x.grupo.position.z + al(-0.4, 0.4)), v: new T.Vector3(al(-2.6, 2.6), al(2, 5.5), al(-2.6, 2.6)), g: al(0, 6), e: al(0.25, 0.7), t: 0 })
  }
  m.adornos.push((dt) => {
    const d = dt / 1000
    for (let i = luces.length - 1; i >= 0; i--) { const l = luces[i]; l.t += dt; const k = l.t / l.ms; if (k >= 1) { m.escena.remove(l.s); l.s.material.dispose(); luces.splice(i, 1); continue } l.s.scale.setScalar(l.e * (0.35 + 0.65 * (1 - (1 - k) ** 3))); l.s.material.color.copy(l.c).multiplyScalar((1 - k) ** 1.6) }
    for (let i = vivos.length - 1; i >= 0; i--) { const q = vivos[i]; q.t += dt; q.v.y -= 11 * d; q.p.addScaledVector(q.v, d); if (q.p.y < 0.05) { q.p.y = 0.05; q.v.set(q.v.x * 0.5, -q.v.y * 0.35, q.v.z * 0.5) } o.position.copy(q.p); o.rotation.set(q.g + q.t * 0.008, q.g, 0); o.scale.setScalar(q.t > 1300 ? 0 : q.e * Math.min(1, (1300 - q.t) / 300)); o.updateMatrix(); trozos.setMatrixAt(q.i, o.matrix); if (q.t > 1300) vivos.splice(i, 1) }
    trozos.instanceMatrix.needsUpdate = true
  })
}

// ---- Público: gente dibujada por código (cara, peinado, ropa y gesto distintos), en penumbra y con el borde iluminado. Dos triángulos cada una: cabe una grada llena ----
// COL personas por fila del dibujo; arriba, sentadas y atentas; abajo, animando. Cada una es la misma en las dos filas.
export function gente(G, { ropa, borde, noche }) {
  const COL = 16, piel = ['#f0c3a0', '#d9a57e', '#b67f58', '#8a5a3c', '#5f3c28', '#e8b490'], pelo = ['#1b1412', '#33211a', '#5a3a24', '#a87a3e', '#7a2f22', '#454355', '#d8c08a', '#2a2f4a'], hoja = document.createElement('canvas'), tmp = document.createElement('canvas'); hoja.width = tmp.width = 128; hoja.height = tmp.height = 256
  const mezcla = (h, k, a = '#000000') => { const n = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), [p, q] = [n(h), n(a)]; return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('') }
  for (let i = 0; i < COL; i++) for (let j = 0; j < 2; j++) {
    const g = hoja.getContext('2d'), k = tmp.getContext('2d'), p = piel[(i * 5 + 1) % 6], c = pelo[(i * 3) % 8], r = ropa[i % ropa.length], r2 = ropa[(i * 3 + 2) % ropa.length], corte = i % 8, an = [27, 24, 29, 25, 23, 28][i % 6], lado = i % 2 ? 1 : -1, cx = 64 + lado * (j ? 2 : 1), cy = j ? 82 : 88, P2 = (d) => new Path2D(d), osc = mezcla(r, 0.42), cl = mezcla(r, 0.24, '#ffffff')
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 128, 256); g.lineCap = g.lineJoin = 'round'
    const trazo = (col, w, ...q) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...q[0]); for (const a of q.slice(1)) a.length > 2 ? g.quadraticCurveTo(...a) : g.lineTo(...a); g.stroke() }, bola = (x, y, a, b, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill() }
    // Piernas y asiento, casi a oscuras: lo que se ve es de cintura para arriba.
    g.fillStyle = '#0d0a18'; g.beginPath(); g.roundRect(64 - an - 3, 196, an * 2 + 6, 64, 10); g.fill()
    // Melena por detrás
    if (corte === 1 || corte === 5) { g.fillStyle = mezcla(c, 0.25); g.beginPath(); g.moveTo(cx - 16, cy - 8); g.quadraticCurveTo(cx - 24, cy + 26, cx - 19, cy + 44); g.lineTo(cx + 19, cy + 44); g.quadraticCurveTo(cx + 24, cy + 26, cx + 16, cy - 8); g.fill() }
    // Tronco: hombros caídos, cintura y pliegues
    const T = cy + 27, torso = P2(`M${64 - 8} ${T - 2}Q${64 - an + 4} ${T + 1} ${64 - an} ${T + 14}L${64 - an + 5} ${T + 58}Q${64 - an + 3} ${T + 92} ${64 - an + 2} 204L${64 + an - 2} 204Q${64 + an - 3} ${T + 92} ${64 + an - 5} ${T + 58}L${64 + an} ${T + 14}Q${64 + an - 4} ${T + 1} ${64 + 8} ${T - 2}Z`)
    const tela = g.createLinearGradient(64 - an, 0, 64 + an, 0); tela.addColorStop(0, lado > 0 ? cl : osc); tela.addColorStop(0.45, r); tela.addColorStop(1, lado > 0 ? osc : cl); g.fillStyle = tela; g.fill(torso); g.save(); g.clip(torso)
    const moda = (i * 7) % 6
    if (moda === 1) { g.fillStyle = r2; for (let y = T + 12; y < 210; y += 17) g.fillRect(0, y, 128, 7) } else if (moda === 2) { g.fillStyle = mezcla(r2, 0.1, '#ffffff'); g.beginPath(); g.moveTo(64 - 9, T - 4); g.lineTo(64 + 9, T - 4); g.lineTo(64 + 6, 210); g.lineTo(64 - 6, 210); g.fill() } // chaqueta abierta
    else if (moda === 3) { bola(64, T + 32, 11, 11, '#f6f3ee'); g.fillStyle = '#d8344a'; g.beginPath(); g.arc(64, T + 32, 11, Math.PI, 0); g.fill(); g.fillStyle = '#17131f'; g.fillRect(53, T + 30.5, 22, 3); bola(64, T + 32, 3.4, 3.4, '#fff') } else if (moda === 4) { g.fillStyle = osc; g.fillRect(0, T + 44, 128, 90) } else if (moda === 5) { g.strokeStyle = cl; g.lineWidth = 2.5; g.beginPath(); g.moveTo(64, T); g.lineTo(64, 210); g.stroke() }
    g.strokeStyle = '#0000002e'; g.lineWidth = 3; for (const [a, b] of [[-14, 50], [12, 62], [-6, 78]]) { g.beginPath(); g.moveTo(64 + a, T + b); g.quadraticCurveTo(64 + a + 7, T + b + 8, 64 + a + 3, T + b + 20); g.stroke() } g.restore()
    // Brazos: hombro, codo y mano. Manga corta o larga.
    const larga = i % 3 !== 0, brazo = (d, codo, mano, cosa) => { const h = [64 + d * (an - 4), T + 13], a = [64 + d * codo[0], T + codo[1]], m = [64 + d * mano[0], T + mano[1]]; trazo(osc, 15, h, a); trazo(larga ? osc : p, larga ? 12.5 : 9.5, a, m); trazo(r, 11, h, a); if (larga) trazo(r, 9, a, [a[0] + (m[0] - a[0]) * 0.8, a[1] + (m[1] - a[1]) * 0.8]); cosa?.(m); bola(m[0], m[1], 6, 6.6, p) }
    const varita = (col) => ([x, y]) => { g.save(); g.shadowColor = col; g.shadowBlur = 12; trazo(col, 5, [x, y], [x + lado * 5, y - 32]); g.restore(); trazo('#ffffff', 2, [x, y - 3], [x + lado * 5, y - 31]) }, movil = ([x, y]) => { g.fillStyle = '#10131f'; g.beginPath(); g.roundRect(x - 6, y - 17, 12, 20, 3); g.fill(); g.fillStyle = '#bfe4ff'; g.fillRect(x - 4, y - 15, 8, 15) }, bandera = ([x, y]) => { trazo('#cfc6b4', 2.5, [x, y + 3], [x, y - 40]); g.fillStyle = r2; g.beginPath(); g.moveTo(x, y - 40); g.quadraticCurveTo(x + 12, y - 46, x + 25, y - 37); g.lineTo(x + 25, y - 20); g.quadraticCurveTo(x + 12, y - 28, x, y - 21); g.fill() }
    if (!j) { const q = i % 4; if (q === 0) { brazo(-1, [an + 5, 42], [8, 62]); brazo(1, [an + 5, 42], [6, 58]) } else if (q === 1) { brazo(-1, [an + 3, 46], [an - 4, 76]); brazo(1, [an + 4, 40], [10, 22], movil) } else if (q === 2) { brazo(-1, [an + 6, 40], [3, 46]); brazo(1, [an + 6, 40], [3, 42]) } else { brazo(-1, [an + 3, 46], [an - 4, 78]); brazo(1, [an + 3, 46], [an - 5, 76]) } }
    else { const q = i % 5, alto = [an + 9, -14], pu = [an + 4, -48]; if (q === 0) { brazo(-1, alto, pu); brazo(1, alto, [an + 7, -44]) } else if (q === 1) { brazo(-1, [an + 5, 42], [10, 60]); brazo(1, alto, pu, noche ? varita(['#7ad8ff', '#ff8ae0', '#d8ff7a'][i % 3]) : bandera) } else if (q === 2) { brazo(-1, [an + 7, 28], [5, 4]); brazo(1, [an + 7, 28], [4, 1]) } else if (q === 3) { brazo(-1, alto, [an + 2, -46], noche ? varita(['#ffd86a', '#8affc8'][i % 2]) : null); brazo(1, [an + 8, 20], [an + 14, -10]) } else { brazo(-1, alto, [an - 6, -52], bandera); brazo(1, [an + 5, 40], [an - 2, 70]) } }
    // Cuello, cabeza y cara
    g.fillStyle = mezcla(p, 0.28); g.beginPath(); g.roundRect(64 - 6.5, cy + 12, 13, 20, 5); g.fill(); if (i % 5 === 3) { g.strokeStyle = r2; g.lineWidth = 9; g.beginPath(); g.moveTo(51, T + 1); g.quadraticCurveTo(64, T + 10, 77, T + 1); g.stroke(); trazo(r2, 8, [72, T + 5], [74, T + 34]) }
    for (const d of [-1, 1]) bola(cx + d * 14.5, cy + 2, 3, 4.5, mezcla(p, 0.16)); const cara = g.createLinearGradient(cx - 15, cy - 10, cx + 15, cy + 16); cara.addColorStop(0, lado > 0 ? mezcla(p, 0.14, '#ffffff') : p); cara.addColorStop(1, mezcla(p, 0.26)); g.fillStyle = cara; g.fill(P2(`M${cx - 14.5} ${cy - 5}Q${cx - 14} ${cy + 13} ${cx - 5} ${cy + 18}Q${cx} ${cy + 20} ${cx + 5} ${cy + 18}Q${cx + 14} ${cy + 13} ${cx + 14.5} ${cy - 5}Q${cx + 13} ${cy - 20} ${cx} ${cy - 20}Q${cx - 13} ${cy - 20} ${cx - 14.5} ${cy - 5}Z`))
    for (const d of [-1, 1]) { bola(cx + d * 5.8 + lado, cy + 1, 1.9, j ? 1.5 : 2.4, '#1a1218'); trazo(mezcla(c, 0.2), 1.8, [cx + d * 3.5 + lado, cy - 4.2 - j], [cx + d * 8.5 + lado, cy - 4.8 - j]) } if (j) { g.fillStyle = '#5a1f28'; g.beginPath(); g.ellipse(cx + lado, cy + 10, 4.6, 4.2, 0, 0, Math.PI); g.fill() } else trazo('#7a3a34', 1.7, [cx - 3.5 + lado, cy + 10], [cx + lado, cy + 12, cx + 3.5 + lado, cy + 10])
    // Peinado, gorra o capucha
    g.fillStyle = c; const casco = `M${cx - 16} ${cy - 1}Q${cx - 18} ${cy - 23} ${cx} ${cy - 24}Q${cx + 18} ${cy - 23} ${cx + 16} ${cy - 1}`
    if (corte === 0) g.fill(P2(casco + `Q${cx + 13} ${cy - 11} ${cx + 4} ${cy - 11}Q${cx - 8} ${cy - 9} ${cx - 16} ${cy - 1}Z`)); else if (corte === 1 || corte === 5) { g.fill(P2(casco + `Q${cx + 12} ${cy - 12} ${cx} ${cy - 14}Q${cx - 12} ${cy - 12} ${cx - 16} ${cy - 1}Z`)); trazo(c, 7, [cx - 16, cy - 4], [cx - 18, cy + 20]); trazo(c, 7, [cx + 16, cy - 4], [cx + 18, cy + 20]) } else if (corte === 2 || corte === 6) { const v = corte === 2 ? r2 : r; g.fill(P2(`M${cx - 15.5} ${cy}L${cx - 16} ${cy - 8}L${cx + 16} ${cy - 8}L${cx + 15.5} ${cy}Z`)); g.fillStyle = v; g.fill(P2(`M${cx - 17} ${cy - 7}Q${cx - 17} ${cy - 25} ${cx} ${cy - 25}Q${cx + 17} ${cy - 25} ${cx + 17} ${cy - 7}Z`)); g.fillStyle = mezcla(v, 0.35); g.beginPath(); g.ellipse(cx + lado * 10, cy - 7, 17, 4.2, lado * 0.1, 0, 7); g.fill() } else if (corte === 3) { g.fill(P2(casco + `Q${cx + 11} ${cy - 13} ${cx} ${cy - 12}Q${cx - 11} ${cy - 13} ${cx - 16} ${cy - 1}Z`)); bola(cx, cy - 27, 8, 7.5, c) } else if (corte === 4) { for (const [x, y, q] of [[-14, -8, 8], [-9, -18, 9], [1, -22, 10], [11, -17, 9], [15, -7, 8]]) bola(cx + x, cy + y, q, q, c) } else { g.beginPath(); g.moveTo(cx - 17, cy - 1); for (const [x, y] of [[-20, -14], [-12, -15], [-12, -27], [-3, -20], [4, -30], [8, -20], [18, -24], [15, -12], [19, -8], [16, 0]]) g.lineTo(cx + x, cy + y); g.quadraticCurveTo(cx + 9, cy - 12, cx, cy - 11); g.quadraticCurveTo(cx - 10, cy - 11, cx - 17, cy - 1); g.fill() }
    if (i % 6 === 4) { g.strokeStyle = '#1a1620'; g.lineWidth = 1.6; for (const d of [-1, 1]) { g.beginPath(); g.arc(cx + d * 5.8 + lado, cy + 1, 4.4, 0, 7); g.stroke() } }
    // Penumbra: la luz viene del campo y se pierde hacia abajo.
    g.globalCompositeOperation = 'source-atop'; const s = g.createLinearGradient(0, 40, 0, 215); s.addColorStop(0, noche ? '#120a2a10' : '#2a140a08'); s.addColorStop(0.5, noche ? '#120a2a30' : '#2a140a24'); s.addColorStop(1, noche ? '#0a0618f0' : '#1c0e08e0'); g.fillStyle = s; g.fillRect(0, 0, 128, 256); g.globalCompositeOperation = 'source-over'
    // Borde de luz: la silueta menos ella misma, corrida.
    k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, 128, 256); k.drawImage(hoja, 0, 0); k.globalCompositeOperation = 'destination-out'; k.drawImage(hoja, -lado * 2, 2.6); k.globalCompositeOperation = 'source-in'; k.fillStyle = borde; k.fillRect(0, 0, 128, 256)
    G.drawImage(hoja, i * 128, j * 256); G.globalAlpha = 0.6; G.drawImage(tmp, i * 128, j * 256); G.globalAlpha = 1
  }
}
export function publico(T, m, sitios, { ropa, luz, borde }) {
  const COL = 16, noche = m.oscuro, atlas = m.lienzo(2048, 512, (G) => gente(G, { ropa, borde, noche })); atlas.anisotropy = 4; atlas.generateMipmaps = true
  const geo = new T.PlaneGeometry(0.62, 1.24); geo.translate(0, 0.62, 0); geo.setAttribute('aC', new T.InstancedBufferAttribute(new Float32Array(sitios.length).map(() => (Math.random() * COL) | 0), 1))
  const mat = new T.MeshBasicMaterial({ map: atlas, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide }), uE = m.emocion, uT = m.tiempo
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uT, uE }); s.vertexShader = 'attribute float aC;uniform float uT,uE;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
float fa=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*43758.5);float al=step(.72-.65*min(uE,1.),fract(fa*7.+uT*(.12+.1*fa)));float ola=smoothstep(.86,1.,cos(atan(instanceMatrix[3].x,instanceMatrix[3].z)-uT*.8))*smoothstep(-.1,.3,sin(uT*.16+.6));al=max(al,step(.3,ola));vMapUv=vec2((uv.x+aC)/${COL}.,(uv.y+1.-al)/2.);`).replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.x+=.048*sin(1.7*uT+fa*28.)*uv.y;transformed.y+=(.02+.16*uE)*abs(sin(uT*(2.5+4.*uE)+fa*20.))+.2*ola;') }
  const x = new T.InstancedMesh(geo, mat, sitios.length), o = new T.Object3D(), c = new T.Color()
  sitios.forEach(([a, r, y, e], i) => { o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.y = a + Math.PI; o.scale.set(Math.random() < 0.5 ? -e : e, e, e); o.updateMatrix(); x.setMatrixAt(i, o.matrix); x.setColorAt(i, c.set(Array.isArray(luz) ? luz[(((a / 6.2832) * luz.length) | 0) % luz.length] : luz).multiplyScalar(al(1, 1.4) * (1.1 - (y / 9) * 0.35))) })
  x.frustumCulled = false; m.escena.add(x)
  return x
}
// Banderas grandes que ondean entre la gente: una sola malla para todas.
export function banderas(T, m, sitios, n, colores, emblema /* dibujo propio (256×160) en vez del de siempre */) {
  const tela = emblema ? m.lienzo(256, 160, (g) => { const r = g.createLinearGradient(0, 0, 256, 0); for (const [k, c] of [[0, '#d4d4d4'], [0.3, '#ffffff'], [0.6, '#dcdcdc'], [1, '#f6f6f6']]) r.addColorStop(k, c); g.fillStyle = r; g.fillRect(0, 0, 256, 160); emblema(g) }) : m.lienzo(256, 160, (g) => { g.fillStyle = '#c9c9c9'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(96, 80); g.lineTo(0, 160); g.fill(); g.fillStyle = '#4a4a4a'; g.beginPath(); g.arc(168, 80, 54, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(168, 80, 46, 0, 7); g.fill(); g.fillStyle = '#9c9c9c'; g.beginPath(); g.arc(168, 80, 46, Math.PI, 0); g.fill(); g.fillStyle = '#4a4a4a'; g.fillRect(120, 75, 96, 10); g.beginPath(); g.arc(168, 80, 18, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(168, 80, 10, 0, 7); g.fill() })
  const geo = new T.PlaneGeometry(1.5, 0.94, 8, 1); geo.translate(0.75, 0, 0); const mat = new T.MeshBasicMaterial({ map: tela, side: T.DoubleSide }), palo = new T.InstancedMesh(new T.CylinderGeometry(0.022, 0.03, 2.3, 5), new T.MeshBasicMaterial({ color: '#8d8399' }), n)
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uT: m.tiempo, uE: m.emocion }); s.vertexShader = 'uniform float uT,uE;varying float vS;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;float fb=instanceMatrix[3].x*3.1+instanceMatrix[3].z,ph=uv.x*5.2-uT*(4.+2.*min(uE,1.))+fb;transformed.z+=.17*uv.x*sin(ph);transformed.y+=.09*uv.x*cos(ph*.8);vS=.86+.2*cos(ph);'); s.fragmentShader = 'varying float vS;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=vS;') }
  const x = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(), c = new T.Color(), altos = sitios.filter((s) => s[2] > 1.7)
  for (let i = 0; i < n; i++) { const [a, r, y] = altos[Math.floor(((i + Math.random() * 0.7) / n) * altos.length)]; for (const [malla, alto, dx] of [[x, 2.15, 0], [palo, 1.65, 0]]) { o.position.set(Math.sin(a) * (r - 0.25), y + alto, Math.cos(a) * (r - 0.25)); o.rotation.set(0, a + Math.PI + 0.35 * Math.sin(i * 2.4), 0); o.updateMatrix(); malla.setMatrixAt(i, o.matrix) } x.setColorAt(i, c.set(colores[i % colores.length])) }
  x.frustumCulled = palo.frustumCulled = false; m.escena.add(x, palo); return [x, palo]
}
// Cinta de luces que corre alrededor del campo y late cuando pasa algo.
export function cinta(T, m, r, y, h, [a, b]) {
  const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 120, 1, true), new T.ShaderMaterial({ side: T.BackSide, uniforms: { uT: m.tiempo, uE: m.emocion, a: { value: new T.Color(a) }, b: { value: new T.Color(b) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT,uE;uniform vec3 a,b;varying vec2 v;void main(){float p=v.x*150.,f=.5+.5*sin(v.x*62.83-uT*1.6),q=pow(.5+.5*sin(v.x*37.7+uT*2.4),6.);vec3 c=mix(a,b,f)*(.75+1.5*q+.8*min(uE,1.));c*=smoothstep(.5,.36,abs(fract(p)-.5));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); o.position.y = y; m.escena.add(o); return o
}
// Focos de color que se pasean por el suelo. Solo tocan el suelo: a los Pokémon no los tiñen.
export function charcos(T, m, lista, mueve) {
  const luz = m.lienzo(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#ffffffb0'); r.addColorStop(0.8, '#ffffff38'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) })
  const geo = new T.PlaneGeometry(2, 2); geo.rotateX(-Math.PI / 2); const x = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ map: luz, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), lista.length), o = new T.Object3D(), c = new T.Color()
  lista.forEach((l, i) => x.setColorAt(i, c.set(l.c).multiplyScalar(l.k))); x.frustumCulled = false; x.renderOrder = 1; m.escena.add(x)
  m.adornos.push((dt, t) => { lista.forEach((l, i) => { mueve(o, l, t, i); o.position.y = 0.018 + i * 0.0015; o.updateMatrix(); x.setMatrixAt(i, o.matrix) }); x.instanceMatrix.needsUpdate = true }); return x
}
// Flashes de cámara y luces de móvil entre el público.
export function flashes(T, m, sitios, n, color) {
  const g = new T.BufferGeometry(), v = []; for (let i = 0; i < n; i++) { const [a, r, y] = sitios[(Math.random() * sitios.length) | 0]; v.push(Math.sin(a) * (r - 0.3), y + 0.95, Math.cos(a) * (r - 0.3)) }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3))
  const mt = new T.PointsMaterial({ color, size: 0.34, transparent: true, depthWrite: false, blending: T.AdditiveBlending, map: m.lienzo(32, 32, (c) => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(1, '#fff0'); c.fillStyle = r; c.fillRect(0, 0, 32, 32) }) }); mt.color.multiplyScalar(2.4)
  mt.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uT: m.tiempo, uE: m.emocion }); s.vertexShader = 'uniform float uT,uE;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nfloat fz=fract(position.x*3.7+position.z*1.9);gl_PointSize*=.35+1.6*step(.93-.12*uE,fract(fz+uT*(.6+fz)));') }
  const p = new T.Points(g, mt); p.frustumCulled = false; m.escena.add(p); return p
}
