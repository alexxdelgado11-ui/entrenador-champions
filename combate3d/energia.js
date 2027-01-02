// La energía de los efectos: materia que corre y se deshace, esferas con remolinos, estallidos y tajos. Se calcula en la gráfica, sin descargar imágenes.
// Todo es propio: ruido y luz. De día tiene cuerpo (se ve sobre un fondo claro) y en el coliseo es luz que se suma.
import { TIPOS } from './efectos.js'
const OSCUROS = new Set(['Fantasma', 'Siniestro'])
const NUCLEO = { Fuego: '#fff3c4', Eléctrico: '#fffff2', Planta: '#f7ffd9', Veneno: '#fbe6ff', Tierra: '#fff0d0', Roca: '#fff4dc', Dragón: '#eef0ff', Hada: '#ffffff', Psíquico: '#fff0f8' }
// Donde el color claro del tipo es casi blanco, la materia lleva uno con más tono.
const TONO = { Agua: ['#1f78f0', '#74ccff'], Hielo: ['#38b4f5', '#a8efff'], Dragón: ['#4a3cf0', '#a79bff'], Volador: ['#7fa8ff', '#d4e4ff'], Acero: ['#6f8fae', '#d0e0ee'], Luz: ['#5aa8ff', '#c4e6ff'], Lucha: ['#ff5226', '#ffb878'], Hada: ['#ff5fb0', '#ffb8e0'], Psíquico: ['#ee3f92', '#ff9ccb'], Normal: ['#e6c98a', '#fff3d2'], Rojo: ['#ff2338', '#ff8a8a'] }
const RUIDO = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return rn(p)*.56+rn(p*2.1+7.)*.29+rn(p*4.3+3.)*.15;}`
// uA: opacidad; uX: cuánto brilla; uS: cuánto tapa (1, materia; 0, solo luz).
const SALE = `
uniform vec3 uC1,uC2,uN;uniform float uT,uA,uX,uS,uK,uE,uV,uQ;varying vec2 vU;
void sale(vec3 c,float a){a=clamp(a,0.,1.)*uA;gl_FragColor=vec4(c*uX,1.);
#include <colorspace_fragment>
gl_FragColor=vec4(gl_FragColor.rgb*a,a*uS);}`
const VERTICE = 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const FORMAS = {
  // Chorro o rayo: a lo largo corre la materia (uV) y los bordes se deshacen (uK).
  corre: `void main(){float d=abs(vU.y-.5)*2.,b=1.-d;vec2 p=vec2(vU.x*uE-uT*uV,vU.y*1.7+uQ);float n=fb(p),m=fb(vec2(p.x*1.9+n*1.3,vU.y*3.6+uQ-uT*.35));
float f=b*1.3+((n-.5)*1.15+(m-.5)*.7)*uK,a=smoothstep(.2,.52,f)*smoothstep(0.,.16,b),k=smoothstep(.92,1.42,f+b*.22);
vec3 c=mix(uC1,uC2,smoothstep(.36,.9,f));c=mix(c,uN,k);sale(c*(1.+.5*k),a);}`,
  // Esfera de energía: remolinos por dentro, filamentos y un halo que se apaga.
  esfera: `void main(){vec2 p=(vU-.5)*2.;float r=length(p),g=uT*1.7+r*2.2;vec2 w=mat2(cos(g),-sin(g),sin(g),cos(g))*p;float n=fb(w*2.3+vec2(uT*.9,uQ)),m=fb(w*4.6-vec2(uQ,uT*1.3)+n*2.4);
float R=.58+.1*(n-.5),b=1.-smoothstep(R-.1,R,r),h=pow(max(0.,1.-r),2.2)*.75,l=smoothstep(.09,0.,abs(m-.5)),k=smoothstep(.5,.02,r);
vec3 c=mix(uC1,uC2,smoothstep(.34,.66,m));c=mix(c,uN,clamp(k*.85+l*.5*b,0.,1.));c=mix(c,uC2,smoothstep(R-.2,R-.02,r)*b*.8);sale(c*(1.+.6*k*b),max(b*.96,h));}`,
  // Estallido: puntas desiguales que salen disparadas y se deshacen. uK va de 0 a 1.
  estalla: `void main(){vec2 p=(vU-.5)*2.;float r=length(p)+1e-4;vec2 q=p/r;float s=rn(q*3.1+uQ)*.55+rn(q*8.3+uQ*1.7)*.45,R=(.2+.8*s*s*1.5)*(.42+.58*(1.-pow(1.-uK,3.))),f=1.-r/max(R,.02),x=fb(p*3.4+uQ),e=f-uK*uK*1.05+(x-.5)*.75*uK;
float a=smoothstep(0.,.3,e),k=smoothstep(.42,.8,f-uK*.95);vec3 c=mix(uC1,uC2,smoothstep(.12,.55,e));c=mix(c,uN,k);sale(c*(1.+.7*k),a*(1.-uK*uK*uK));}`,
  // Tajo: una media luna que barre de lado a lado y deja un rastro que se rompe.
  tajo: `void main(){vec2 p=(vU-.5)*2.;float q=1.-p.x*p.x,d=(.42-.62*p.x*p.x)-p.y,g=max(.001,.3*q*(.45+.55*vU.x)),n=fb(vec2(p.x*3.2-uT*2.,d*9.+uQ)),v=smoothstep(0.,.16,(-1.05+uK*4.6)-p.x)*smoothstep(-.1,.5,p.x-(-1.3+max(0.,uK-.38)*3.9));
float a=smoothstep(0.,.02,d)*(1.-smoothstep(g*(.35+.9*n),g*(.75+.9*n),d))*v*smoothstep(0.,.12,q),k=1.-smoothstep(0.,g*.42,d);vec3 c=mix(mix(uC1,uC2,.35+.5*n),uN,k);sale(c*(1.+.6*k),a);}`,
  // Cúpula: brilla en el borde y deja ver a quien está dentro. uK: cuánto se ha levantado; uE: cuánto se ha deshecho; uV: cuánto hace del golpe (-1, ninguno); uD: por dónde ha dado.
  cupula: `uniform vec3 uD;varying vec3 vN,vP,vO;float hx(vec2 p,out vec2 id){vec2 s=vec2(1.,1.732),a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;id=p-g;g=abs(g);return .5-max(dot(g,s*.5),g.x);}
void main(){vec3 n=normalize(vN);float fr=pow(1.-abs(dot(normalize(vP),n)),1.7);vec2 id;float e=hx(vec2(vU.x*22.,vU.y*11.),id),bo=smoothstep(.075,.0,e),ce=h1(id),su=smoothstep(uK*1.35-.32,uK*1.35-.02,vU.y),fi=(1.-su)*smoothstep(.0,.18,1.-uE*1.5+ce*.5),fr2=smoothstep(.14,.0,abs(vU.y-uK*1.35+.16))*step(uK,.985);
float on=uV<0.?0.:exp(-pow(abs(acos(clamp(dot(uD,vO),-1.,1.))-uV*3.4)*3.2,2.))*(1.-uV);float a=(fr*.95+bo*(.34+.5*fr)+.07+fr2*.8+on*.9+step(.86,ce)*.12*(.5+.5*sin(uT*5.+ce*40.)))*fi;
vec3 c=mix(uC1,uC2,clamp(fr+bo*.5,0.,1.));c=mix(c,uN,clamp(fr2+on*.8+bo*fr*.7,0.,1.));sale(c*(1.+.4*on),a);}`,
  // Ola: agua que corre por dentro, vetas de luz y espuma que hierve en la cresta. Deja ver un poco lo que hay detrás.
  ola: `void main(){float s=sin(vU.x*1.5708),e=min(1.,s*2.4)*smoothstep(0.,.16,vU.y);vec2 p=vec2(vU.x*5.,vU.y*4.5-uT*1.9);float n=fb(p+uQ),m=fb(p*2.2+n*2.1),cr=smoothstep(.17,.02,abs(vU.y-.47)+(n-.5)*.3),ve=smoothstep(.07,0.,abs(m-.5));
vec3 c=mix(uC1*.42,uC1,smoothstep(0.,.5,vU.y));c=mix(c,uC2,clamp(smoothstep(.5,.78,n)*.45+ve*.5,0.,1.));c=mix(c,uN,clamp(cr+ve*cr,0.,1.));sale(c,e*mix(.66+.2*ve,1.,cr));}`,
  // Luz suave, para acompañar.
  halo: `void main(){float r=length((vU-.5)*2.);sale(mix(uC1,uC2,smoothstep(.7,0.,r)),pow(max(0.,1.-r),2.4));}`,
}
export class Energia {
  constructor(m) {
    this.m = m; const { T } = m; this.plano = new T.PlaneGeometry(1, 1)
    // Uno de cada, diminuto y siempre puesto: la gráfica los prepara al cargar y el primer ataque no da un tirón.
    this.caldera = new T.Group(); for (const f in FORMAS) { const o = new T.Mesh(this.plano, this.mat(f, 'Normal')); o.frustumCulled = false; o.scale.setScalar(0.0001); o.position.y = -3; this.caldera.add(o) } m.escena.add(this.caldera)
  }
  mat(forma, tipo, { alfa = 1, rompe = 1, largo = 1, corre = 0, color, cuerpo, brillo = 1 } = {}) {
    const { T } = this.m, [a, b] = TONO[tipo] || TIPOS[tipo] || TIPOS.Normal, osc = OSCUROS.has(tipo), noche = !!this.m.particula, C = (c) => ({ value: new T.Color(c) })
    const u = { uT: this.m.tiempo, uA: { value: alfa }, uX: { value: (noche && !osc ? 0.82 : 1) * brillo }, uS: { value: cuerpo ?? (noche ? (osc ? 0.92 : 0.5) : 0.88) }, uK: { value: rompe }, uE: { value: largo }, uV: { value: corre }, uQ: { value: Math.random() * 40 }, uD: { value: new T.Vector3(0, 0, 1) }, uC1: C(color || a), uC2: color ? { value: new T.Color(color).lerp(new T.Color('#ffffff'), 0.4) } : C(b), uN: C(osc ? '#1a0a2e' : NUCLEO[tipo] || '#ffffff') }
    const mat = new T.ShaderMaterial({ uniforms: u, transparent: true, premultipliedAlpha: true, depthWrite: false, side: T.DoubleSide, vertexShader: forma === 'cupula' ? 'varying vec2 vU;varying vec3 vN,vP,vO;void main(){vU=uv;vO=position;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vP=p.xyz;gl_Position=projectionMatrix*p;}' : VERTICE, fragmentShader: SALE + RUIDO + FORMAS[forma] })
    // Así lo apagan igual que a cualquier otro material.
    Object.defineProperty(mat, 'opacity', { get: () => u.uA.value, set: (x) => { u.uA.value = x } })
    return mat
  }
  // Lámina siempre de cara a la cámara. sitio(k, t, o) la coloca: devuelve [dónde, tamaño, giro].
  lamina(forma, tipo, ms, sitio, { encima = false, orden = 4, ...op } = {}) {
    const { camara, efectos: E } = this.m, mat = this.mat(forma, tipo, op), o = new this.m.T.Mesh(this.plano, mat); mat.depthTest = !encima; o.renderOrder = orden; o.frustumCulled = false
    return E.pon(o, ms, (k, t = 0) => { const [p, e, g = 0, a] = sitio(k, t, mat.uniforms); o.position.copy(p); o.scale.setScalar(Math.max(0.0001, e)); o.quaternion.copy(camara.quaternion); if (g) o.rotateZ(g); if (a !== undefined) mat.opacity = a }, true)
  }
  // El golpe: estallido, un velo de luz y chispas que salen disparadas.
  golpe(p, tipo, tam = 1, { ms = 430, color, chispas = 9 } = {}) {
    const { m } = this, { T } = m, c = p.clone().add(m.camara.position.clone().sub(p).normalize().multiplyScalar(0.55)), g = Math.random() * 6.3
    this.lamina('halo', tipo, 260, (k) => [c, tam * (2.4 + 1.4 * k), 0, (m.particula ? 0.26 : 0.42) * (1 - k) ** 1.6], { encima: true, orden: 5, color, cuerpo: m.particula ? 0 : 0.35 })
    this.lamina('estalla', tipo, ms, (k, t, u) => { u.uK.value = k; return [c, tam * 2.5, g] }, { encima: true, orden: 6, color })
    for (let i = 0, n = Math.max(3, chispas * m.q.partes); i < n; i++) { const a = Math.random() * 6.283, h = Math.random() * 1.7 - 0.6, v = new T.Vector3(Math.cos(a), h, Math.sin(a)).multiplyScalar((3.2 + 3.6 * Math.random()) * Math.sqrt(tam)); m.chispas.una(tipo, c, v, { ms: 260 + 260 * Math.random(), tam: 0.13 * tam, peso: 7, veta: 5 }) }
  }
  // El choque de un cuerpo contra otro: trazos que salen disparados hacia donde empuja el golpe y polvo que se abre a ras de suelo.
  choque(p, pie, tipo, dir, f = 1) {
    const { m } = this, { T } = m, q = m.q.partes, lado = new T.Vector3(dir.z, 0, -dir.x)
    for (let i = 0, n = Math.max(4, 13 * q * f); i < n; i++) { const a = Math.random() * 6.283, r = 0.5 + Math.random(), v = dir.clone().multiplyScalar(3 + 4.5 * Math.random()).addScaledVector(lado, Math.cos(a) * 3.2 * r); v.y += Math.sin(a) * 3.2 * r + 0.8; m.chispas.una(tipo === 'Normal' ? 'Luz' : tipo, p, v.multiplyScalar(0.75 + 0.35 * f), { ms: 220 + 240 * Math.random(), tam: 0.1 + 0.08 * f, peso: 5, veta: 6 }) }
    for (let i = 0, n = Math.max(3, 9 * q * f); i < n; i++) { const a = (i / n) * 6.283 + Math.random() * 0.5; m.chispas.una(m.polvo, new T.Vector3(pie.x + Math.cos(a) * 0.35, 0.14, pie.z + Math.sin(a) * 0.35), new T.Vector3(Math.cos(a) * 2.5 * f, 0.35, Math.sin(a) * 2.5 * f), { ms: 520, tam: 0.42, crece: 1.5, alfa: 0.5 }) }
  }
  // Estela que sigue a algo que se mueve: recuerda por dónde ha pasado y se afina hacia atrás. donde() da su sitio; null, ya no está.
  sigue(donde, tipo, ms, { ancho = 0.12, cola = 16, alfa = 0.95, color } = {}) {
    const { m } = this, pasos = [], fin = new m.T.Vector3()
    m.firmas.tira(this.mat('corre', tipo, { rompe: 0.75, largo: 2.4, corre: 1.6, color }), { N: cola, ms, alfa, apaga: 0.8 }, (k, t, x, p) => {
      if (x === 0) { const q = donde(); if (q) { fin.copy(q); pasos.unshift(q.clone()) } else if (pasos.length) pasos.unshift(fin.clone()); if (pasos.length > cola) pasos.length = cola }
      const i = (1 - x) * (pasos.length - 1), a = pasos[Math.floor(i)] || fin, b = pasos[Math.ceil(i)] || a; p.copy(a).lerp(b, i % 1); return [ancho * x * (0.75 + 0.25 * Math.min(1, (1 - x) * 8)), 1 - x]
    })
  }
  // Cinta de energía con los dos extremos a mano, para lo que dura lo que haga falta (el rayo de la Ball).
  haz(tipo, { ancho = 0.12, color, alfa = 1 } = {}) {
    const { m } = this, { T } = m, N = 14, de = new T.Vector3(), a = new T.Vector3(), capas = [[1, 1, 1.35], [2.5, 0.42, 0.7]].map(([w, al, rompe]) => { const mat = this.mat('corre', tipo, { rompe, largo: 2.2, corre: 3.2, color }); mat.opacity = 0; return { w, al, mat, o: m.firmas.malla(mat, N) } }), tan = new T.Vector3(), p = new T.Vector3(), s = new T.Vector3()
    capas.forEach((c) => m.escena.add(c.o))
    return {
      pon(d, f, k, x = 1) {
        const t = m.tiempo.value; de.copy(d); a.copy(d).lerp(f, Math.max(0.001, k)); tan.subVectors(a, de)
        for (const c of capas) { const P = c.o.geometry.attributes.position; for (let i = 0; i < N; i++) { const u = i / (N - 1), q = Math.sin(u * Math.PI); p.copy(de).lerp(a, u); p.y += Math.sin(u * 7 - t * 11) * 0.035 * q; s.crossVectors(tan, m.camara.position.clone().sub(p)); const l = s.length(); s.multiplyScalar(l ? (ancho * c.w * (0.55 + 0.6 * u)) / l : 0); P.setXYZ(i * 2, p.x + s.x, p.y + s.y, p.z + s.z); P.setXYZ(i * 2 + 1, p.x - s.x, p.y - s.y, p.z - s.z) } P.needsUpdate = true; c.mat.opacity = c.al * alfa * x }
      },
      quita() { for (const c of capas) { m.escena.remove(c.o); c.o.geometry.dispose(); c.mat.dispose() } },
    }
  }
}

// ---- Granos: el dibujo de cada partícula, sin contornos. Luz, humo y materia; hojas, plumas y rocas con su volumen ----
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = (p, q, k) => p + (q - p) * k; return m(m(hash(i, j), hash(i + 1, j), a), m(hash(i, j + 1), hash(i + 1, j + 1), a), b) }
const nube = (x, y) => ruido(x, y) * 0.58 + ruido(x * 2.1 + 7, y * 2.1) * 0.28 + ruido(x * 4.4, y * 4.4 + 3) * 0.14
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), paso = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
export const VETAS = new Set(['gota', 'rayo', 'esquirla', 'estrella'])
export function grano(m, tipo, [a, b, forma], DIBUJOS) {
  const noche = !!m.particula, N = 96, A = rgb(a), B = rgb(b)
  return m.lienzo(N, N, (g) => {
    const pinta = (fn) => { const im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x + 0.5) / N * 2 - 1, Y = (y + 0.5) / N * 2 - 1, [f, al0] = fn(X, Y), al = al0 * (1 - paso(0.62, 0.98, Math.hypot(X, Y))) /* nunca llega al borde: no se corta en cuadrado */, i = (y * N + x) * 4, k = Math.max(0, Math.min(1, f)), w = Math.max(0, Math.min(1, (f - 1) * 1.6)); for (let c = 0; c < 3; c++) { const v = A[c] + (B[c] - A[c]) * k; im.data[i + c] = v + (255 - v) * w } im.data[i + 3] = 255 * Math.max(0, Math.min(1, al)) } g.putImageData(im, 0, 0) }
    // Lengua de fuego o de sombra: ancha abajo, rota por arriba.
    if (forma === 'llama' || forma === 'garra') return pinta((x, y) => { const n = nube(x * 2.2 + 5, y * 2.2 + 9), w = 0.62 * (1 - paso(-0.1, 1.05, -y * 0.9 + 0.1)) + 0.12, q = 1 - Math.hypot(x / (w + 0.16 + (n - 0.5) * 0.35), Math.max(0, y - 0.15) * 1.25), e = q + (n - 0.5) * 0.9 - paso(0.1, 1, -y) * 0.35; return [0.05 + e * 1.25, paso(0.02, 0.42, e)] })
    if (forma === 'humo') return pinta((x, y) => { const n = nube(x * 2.4 + 3, y * 2.4 + 1), r = Math.hypot(x, y), e = 1 - r + (n - 0.5) * 0.85; return [0.1 + n * 0.9 - y * 0.25, paso(0.08, 1, e) * (1 - paso(0.1, 0.72, y)) * (noche ? 0.2 : 0.62)] }) // por abajo se apaga antes de tocar el suelo
    if (forma === 'burbuja' || forma === 'pompa') return pinta((x, y) => { const r = Math.hypot(x, y), al = (1 - paso(0.72, 0.8, r)) * (0.2 + 0.75 * paso(0.35, 0.78, r)), l = 1 - paso(0.02, 0.26, Math.hypot(x + 0.3, y + 0.34)); return [0.2 + 1.6 * l + paso(0.6, 0.78, r) * 0.5, Math.max(al, l)] })
    // Chispas: un núcleo vivo y luz que cae deprisa. Al moverse se estiran (Chispas.cuadro).
    if (['mota', 'gota', 'rayo', 'esquirla', 'estrella'].includes(forma)) {
      const punta = forma === 'estrella' && !['Normal', 'Lucha'].includes(tipo)
      return pinta((x, y) => { const r = Math.hypot(x, y), nu = Math.exp(-r * r * (noche ? 16 : 9)), ha = Math.pow(Math.max(0, 1 - r), noche ? 2.6 : 1.7), c = punta ? Math.exp(-Math.abs(x * y) * 90) * Math.pow(Math.max(0, 1 - r), 1.3) : 0; return [0.1 + ha * 0.8 + nu * 1.5 + c * 0.9, Math.max(nu * 1.2, ha * (noche ? 0.6 : 0.85), c)] })
    }
    // Hojas, plumas, rocas, cristales y señales: su silueta, con volumen y sin borde.
    const p = new Path2D(DIBUJOS[forma]), e = N / 30; g.scale(e, e); g.translate(3, 3); if (noche) { g.shadowColor = a; g.shadowBlur = 9 } const l = g.createLinearGradient(3, 1, 20, 23); l.addColorStop(0, b); l.addColorStop(0.5, a); l.addColorStop(1, forma === 'roca' ? '#4a3d28' : a); g.fillStyle = l; g.fill(p); g.shadowBlur = 0
    g.save(); g.clip(p); if (forma === 'roca') { g.fillStyle = b + '99'; g.fill(new Path2D('M6 6 13 2.500l6.500 4.500-4.500 5-7 .5z')); g.fillStyle = '#0003'; g.fill(new Path2D('M9 21 15 12l8 1v11H9z')) } else { const q = g.createRadialGradient(8, 6, 0, 8, 6, 13); q.addColorStop(0, '#ffffffb0'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 24, 24); if (forma === 'hoja' || forma === 'pluma') { g.strokeStyle = b + 'cc'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(3, 21); g.quadraticCurveTo(10, 11, 21, 3); g.stroke() } } g.restore()
  })
}
