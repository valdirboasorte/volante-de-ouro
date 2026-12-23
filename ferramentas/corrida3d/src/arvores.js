/* Corrida 3D: árvores. Cada uma é um cartão que mostra o quadro certo (8 lados x 3 alturas) de um
   modelo escaneado, com normal própria para o sol e a sombra desenharem o volume. */
import * as THREE from 'three';
import { G, COMUM, DELTA0 } from './luz.js';
import { textura } from './texturas.js';
import { rnd, hashTxt } from './terreno.js';

export const ESPECIES = {
  folha:     [{ t: 'copa', h: [11, 17], p: 3 }, { t: 'jovem', h: [6, 10], p: 2 }, { t: 'oliveira', h: [6, 9], p: 1 }],
  pinheiro:  [{ t: 'abeto', h: [15, 24], p: 4 }, { t: 'abeto2', h: [12, 18], p: 3 }, { t: 'abeto3', h: [6, 11], p: 2 }],
  palmeira:  [{ t: 'coqueiro', h: [9, 14], p: 3 }, { t: 'leque', h: [11, 16], p: 2 }, { t: 'tamareira', h: [7, 10], p: 2 }],
  cipreste:  [{ t: 'cipreste', h: [9, 15], p: 1 }],
  eucalipto: [{ t: 'copa', h: [15, 24], p: 3, tom: [.95, 1.02, 1.18], mag: .72 }, { t: 'jovem', h: [9, 14], p: 1, tom: [.95, 1.02, 1.2] }],
  arbusto:   [{ t: 'arbusto', h: [1, 2.1], p: 2 }, { t: 'arbusto2', h: [1.2, 2.4], p: 2 }]
};
const VS = (sombra) => /* glsl */`
precision highp float; precision highp int; in vec3 position; in vec4 iPos; in vec4 iTom; uniform mat4 viewMatrix, projectionMatrix, uVP, uVPant; uniform vec3 uCam, uSolDir, uVento; uniform float uTempo; uniform vec4 uQ; uniform vec3 uEl; uniform vec2 uGiro;
out vec2 vUv; out vec4 vB; out vec3 vMundo, vTom, vDir, vUp, vRt, vC; out vec4 vCA, vCB; out float vF, vR;
void main(){
  float h = iPos.w, mag = iTom.w, giro = fract(iPos.x * .137 + iPos.z * .211) * 6.2831853; vec3 c = iPos.xyz + vec3(0., h * .5, 0.);
  vec3 v = ${sombra ? 'uSolDir' : 'normalize(uCam - c)'}; float el = degrees(asin(clamp(v.y, -1., 1.))), az = atan(v.z, v.x) + giro;
  float fl = el < uEl.y ? clamp((el - uEl.x) / (uEl.y - uEl.x), 0., 1.) : 1. + clamp((el - uEl.y) / (uEl.z - uEl.y), 0., 1.); float l0 = min(floor(fl + .5), 2.);
  /* o cartão fica de frente para a altura do quadro escolhido */
  float eq = radians(l0 < .5 ? uEl.x : l0 < 1.5 ? uEl.y : uEl.z); vec2 hz = normalize(v.xz + 1e-5); vec3 fr = normalize(vec3(hz.x * cos(eq), sin(eq), hz.y * cos(eq))), rt = normalize(vec3(-hz.y, 0., hz.x)); rt = -rt; vec3 up = normalize(cross(fr, rt)); if(up.y < 0.) up = -up; rt = normalize(cross(up, fr));
  float a = fract(-(az - 1.5707963) / 6.2831853) * uQ.x + 100. * uQ.x; float k0 = floor(a), f = a - k0; vF = f; vec2 q = position.xy; /* -0,5..0,5 */
  float larg = h * uQ.w * mag; vec3 p = c + rt * q.x * larg + up * q.y * h * uQ.z; float topo = clamp(q.y + .5, 0., 1.); p += uVento * (sin(uTempo * 1.3 + iPos.x * .3 + iPos.z * .2) * .5 + sin(uTempo * 3.1 + iPos.x) * .2) * topo * topo * h * .012;
  vec2 b = vec2(q.x + .5, .5 - q.y); vB = vec4((mod(k0, uQ.x) + b.x) / uQ.x, (l0 + b.y) / 3., (mod(k0 + 1., uQ.x) + b.x) / uQ.x, (l0 + b.y) / 3.); vUv = b; vMundo = p; vTom = iTom.rgb; vDir = fr; vUp = up; vRt = rt; vC = c; vR = h * .3 * mag;
  vCA = uVP * vec4(p, 1.); vCB = uVPant * vec4(p, 1.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
const FS = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DShadow; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
in vec2 vUv; in vec4 vB; in vec3 vMundo, vTom, vDir, vUp, vRt, vC; in vec4 vCA, vCB; in float vF, vR; uniform sampler2D tC, tN;
${COMUM}
void main(){
  bool b = ign(gl_FragCoord.xy + 5.588 * mod(uQuadro, 64.)) < smoothstep(.3, .7, vF); vec2 gx = dFdx(vB.xy), gy = dFdy(vB.xy), u = b ? vB.zw : vB.xy; vec3 n = textureGrad(tN, u, gx, gy).rgb; float m = max(fwidth(n.z), .0001);
  float al = (n.z * 1.12 - .42) / max(m, .06) + .5; if(al < .5) discard;
  vec3 c = pow(textureGrad(tC, u, gx, gy).rgb, vec3(2.2)) * vTom; { float y = dot(c, vec3(.3, .6, .1)), am = smoothstep(.0, .5, (min(c.r, c.g) - c.b) / max(c.g, .001)) * smoothstep(-.2, .1, (c.g - c.r) / max(c.g, .001) + .1); c = mix(c, vec3(y * .74, y * 1.06, y * .52), am * .42); } vec2 nx = n.xy * 2. - 1.; vec3 nl = vec3(nx, sqrt(max(0., 1. - dot(nx, nx)))); vec3 nd = normalize(vRt * nl.x + vUp * nl.y + vDir * nl.z);
  /* normal do volume da copa misturada à das folhas */
  vec3 nv = normalize((vMundo - vC) + vDir * vR * .8 + vec3(0., vR * .25, 0.)); vec3 N = normalize(nd * .55 + nv * .75); float dist = length(vMundo - uCam); vec3 V = (uCam - vMundo) / dist;
  float so = sombraSol(vMundo + nv * vR * .85 + uSolDir * vR * .4, nv, 5.); float nl_ = dot(N, uSolDir), dif = clamp(nl_ * .72 + .28, 0., 1.); dif *= dif * .35 + .65; float tr = pow(max(0., dot(-V, uSolDir)), 3.) * .9 + max(0., -nl_) * .22; float alt = clamp((vMundo.y - vC.y) / (vR * 3.) + .6, .35, 1.);
  vec3 E = irrSH(N) * (.62 + .38 * alt); vec3 cor = c / 3.14159 * (E + uSolCor * so * dif) + pow(c, vec3(.92)) * vec3(.90, 1.06, .52) / 3.14159 * uSolCor * so * tr * .42;
  for(int i = 0; i < uLampN; i++){ vec3 l = uLamp[i].xyz - vMundo; float d2 = dot(l, l), q = d2 / (uLamp[i].w * uLamp[i].w); if(q < 1.) cor += c / 3.14159 * uLampCor * (1. - q) * (1. - q) * 190. / (d2 + 30.) * clamp(dot(N, normalize(l)) * .6 + .4, 0., 1.); }
  cor = porNevoa(cor, vMundo); o0 = vec4(cor, .75); o1 = vec4((vCA.xy / vCA.w - vCB.xy / vCB.w) * .5, 0., 1.);
}`;
const FSS = `precision highp float; in vec4 vB; in float vF; uniform sampler2D tN; void main(){ if(texture(tN, vF > .5 ? vB.zw : vB.xy, -1.).b < .38) discard; }`;

export class Arvores {
  constructor(r, pasta, cena, cenaS, dados){ this.r = r; this.pasta = pasta; this.cena = cena; this.cenaS = cenaS; this.dados = dados; this.mats = {}; this.malhas = []; this.quad = new THREE.PlaneGeometry(1, 1); }
  async tipo(t, q){
    if(this.mats[t]) return this.mats[t]; const D = this.dados[t], base = this.pasta + 'arvores/' + t; const al = Math.round(1536 * q / 24) * 24, im = { larg: q < 1 ? Math.round(D.az * al / 3 * D.lw / D.lh / 8) * 8 : undefined, alto: al, repete: false, aniso: 4 }, an = Math.min(768, Math.round(al * .7 / 24) * 24);
    const [c, n] = await Promise.all([textura(this.r, base + '_c.webp', im), textura(this.r, base + '_n.avif', Object.assign({}, im, { larg: Math.round(D.az * an / 3 * D.lw / D.lh / 8) * 8, alto: an }))]); const u = Object.assign({}, G, { tC: { value: c }, tN: { value: n }, uQ: { value: new THREE.Vector4(D.az, D.el.length, D.lh / D.alt, D.lw / D.alt) }, uEl: { value: new THREE.Vector3(...D.el) }, uGiro: { value: new THREE.Vector2() } });
    return this.mats[t] = { D, m: new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: VS(false), fragmentShader: FS, side: THREE.DoubleSide }), s: new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: VS(true), fragmentShader: FSS, side: THREE.DoubleSide, colorWrite: false }) };
  }
  /* lista: [{ x, y(alt), z, h, t, tom, mag }] */
  async plantar(lista, q = 1){
    const grupos = {}, CEL = 420; for(const a of lista){ const k = a.t + ':' + Math.floor(a.x / CEL) + ':' + Math.floor(a.z / CEL); (grupos[k] = grupos[k] || []).push(a); } const ts = [...new Set(lista.map(a => a.t))]; await Promise.all(ts.map(t => this.tipo(t, q)));
    for(const k in grupos){
      const l = grupos[k], T = this.mats[l[0].t], g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', this.quad.attributes.position); g.setIndex(this.quad.index); const p = new Float32Array(l.length * 4), c = new Float32Array(l.length * 4); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
      l.forEach((a, i) => { p.set([a.x, a.y, a.z, a.h], i * 4); c.set([...(a.tom || [1, 1, 1]), a.mag || 1], i * 4); x0 = Math.min(x0, a.x - a.h); x1 = Math.max(x1, a.x + a.h); y0 = Math.min(y0, a.y); y1 = Math.max(y1, a.y + a.h); z0 = Math.min(z0, a.z - a.h); z1 = Math.max(z1, a.z + a.h); });
      g.setAttribute('iPos', new THREE.InstancedBufferAttribute(p, 4)); g.setAttribute('iTom', new THREE.InstancedBufferAttribute(c, 4)); g.instanceCount = l.length; g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2);
      const M = new THREE.Mesh(g, T.m); M.renderOrder = 30; M.matrixAutoUpdate = false; this.cena.add(M); const S = new THREE.Mesh(g, T.s); S.matrixAutoUpdate = false; this.cenaS.add(S); this.malhas.push(M, S);
    }
  }
  fim(){ this.malhas.forEach(m => { m.removeFromParent(); m.geometry.dispose(); }); this.malhas = []; for(const k in this.mats){ const m = this.mats[k]; m.m.uniforms.tC.value.dispose(); m.m.uniforms.tN.value.dispose(); m.m.dispose(); m.s.dispose(); } this.mats = {}; }
}
