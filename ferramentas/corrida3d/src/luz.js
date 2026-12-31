/* Corrida 3D: a luz. Todos os materiais passam por aqui: sol com sombra em cascatas, céu
   fotografado como luz difusa (harmônicos) e como reflexo (cubo com mips), refletores à noite,
   névoa com a cor do horizonte, e a segunda saída com a velocidade de cada ponto da tela
   (para o antisserrilhado temporal e o borrão de movimento). */
import * as THREE from 'three';

/* o que tapa o céu: túneis e passagens cobertas. Um desenho visto de cima (vermelho: quanto do céu está tapado; verde: a
   altura do teto; azul: a luz das lâmpadas), feito em cenario/tuneis.js; sem nada coberto é um ponto só */
const semTeto = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); semTeto.needsUpdate = true;
export function cobrir(t, cx, y0, amp){ G.tCob.value = t || semTeto; if(t) G.uCob.value.set(cx[0], cx[1], 1 / (cx[2] - cx[0]), 1 / (cx[3] - cx[1])); else G.uCob.value.set(0, 0, 0, 0); G.uCobY.value.set(y0 || 0, amp || 1); }
export const G = {
  uSolDir: { value: new THREE.Vector3(.4, .7, .3).normalize() },
  uSolCor: { value: new THREE.Color(12, 11, 9.5) },
  uSH: { value: Array.from({ length: 9 }, () => new THREE.Vector3()) },
  uAmb: { value: null }, uAmbLod: { value: 7 },
  uCasM: { value: Array.from({ length: 4 }, () => new THREE.Matrix4()) },
  uCasE: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },
  uCasT: { value: null },
  uNevoa: { value: new THREE.Vector4(.00035, .012, 0, 1) },
  uNevoaSol: { value: new THREE.Color(.5, .45, .35) },
  uVP: { value: new THREE.Matrix4() }, uVPant: { value: new THREE.Matrix4() }, uPP: { value: new THREE.Matrix4() }, uPPant: { value: new THREE.Matrix4() },
  uCam: { value: new THREE.Vector3() },
  uQuadro: { value: 0 }, uTempo: { value: 0 },
  uMolhado: { value: 0 }, uChuva: { value: 0 }, uNoite: { value: 0 },
  uLamp: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) }, uLampN: { value: 0 }, uLampCor: { value: new THREE.Color(1, .96, .88) }, uTela: { value: 0 },
  uVento: { value: new THREE.Vector3(1, 0, .3) },
  tCob: { value: semTeto }, uCob: { value: new THREE.Vector4(0, 0, 0, 0) }, uCobY: { value: new THREE.Vector2(0, 1) }, uLuzT: { value: new THREE.Color(1.55, 1.42, 1.2) },
  /* uma fonte de luz enorme (a Esfera): centro, raio e cor */ uFonte: { value: new THREE.Vector4(0, 0, 0, 0) }, uFonteCor: { value: new THREE.Color(0, 0, 0) }
};
/* o movimento de cada peça entre dois quadros, já em relação à câmera e em precisão dupla: a quilômetros da
   origem do mapa, o número de 32 bits da placa treme meio ponto e borraria o volante e o painel */
export const DELTA0 = { value: new THREE.Matrix4() };
const MOVEIS = new Set();
export class Movel {
  constructor(){ this.a = new THREE.Matrix4(); this.b = new THREE.Matrix4(); this.novo = true; this.u = { value: new THREE.Matrix4() }; MOVEIS.add(this); }
  por(m){ this.a.copy(this.novo ? m : this.b); this.b.copy(m); this.novo = false; }
  fim(){ MOVEIS.delete(this); }
}
/* va: a vista do quadro anterior; m: a matriz da câmera agora */
export function movimentos(va, m){ DELTA0.value.multiplyMatrices(va, m); for(const q of MOVEIS) q.u.value.copy(q.b).invert().multiply(m).premultiply(q.a).premultiply(va); }

export const COMUM = /* glsl */`
uniform vec3 uSolDir, uSolCor, uSH[9], uCam, uNevoaSol, uLampCor, uVento;
uniform samplerCube uAmb; uniform float uAmbLod, uQuadro, uTempo, uMolhado, uChuva, uNoite, uTela;
uniform mat4 uCasM[4]; uniform vec4 uCasE[4]; uniform highp sampler2DShadow uCasT;
uniform vec4 uNevoa; uniform vec4 uLamp[10]; uniform int uLampN; uniform sampler2D tCob; uniform vec4 uCob; uniform vec2 uCobY; uniform vec3 uLuzT, uFonteCor; uniform vec4 uFonte;
/* x: quanto do céu está tapado neste ponto; y: a luz das lâmpadas do túnel */
vec2 cobre(vec3 p){ if(uCob.z <= 0.) return vec2(0.); vec2 u = (p.xz - uCob.xy) * uCob.zw; if(u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return vec2(0.); vec4 c = textureLod(tCob, u, 0.); return c.rb * (1. - smoothstep(-.3, 0., p.y - uCobY.x - c.g * uCobY.y)); }
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hash22(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, v = 0.; for(int i = 0; i < 4; i++){ v += a * ruido(p); p = p * 2.03 + 17.1; a *= .5; } return v; }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 irrSH(vec3 n){
  vec3 c = max(vec3(0.), uSH[0] + uSH[1] * n.y + uSH[2] * n.z + uSH[3] * n.x + uSH[4] * (n.x * n.y) + uSH[5] * (n.y * n.z) + uSH[6] * (3. * n.z * n.z - 1.) + uSH[7] * (n.x * n.z) + uSH[8] * (n.x * n.x - n.y * n.y));
  return mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, .55);
}
vec3 ambEsp(vec3 r, float rug){ return textureLod(uAmb, r, uAmbLod * clamp(rug * (1.9 - .9 * rug), 0., 1.)).rgb; }
/* sombra do sol: 4 cascatas num mapa só; 10 amostras giradas por ponto da tela */
float sombraSol(vec3 p, vec3 n, float largura){
  float ndl = clamp(dot(n, uSolDir), 0., 1.);
  for(int c = 0; c < 4; c++){
    vec4 e = uCasE[c];
    vec3 q = (uCasM[c] * vec4(p + n * e.x * (2.6 - 1.8 * ndl), 1.)).xyz;
    vec2 m = abs(q.xy - .5);
    if(max(m.x, m.y) < e.y && q.z < 1.){
      vec2 base = vec2(c == 1 || c == 3 ? .5 : 0., c >= 2 ? .5 : 0.);
      float g = ign(gl_FragCoord.xy + 5.588 * mod(uQuadro, 64.)) * 6.2831853, s = 0.;
      float r = max(e.z * 1.35, e.w * largura);
      for(int i = 0; i < 10; i++){
        float ri = sqrt((float(i) + .5) / 10.) * r, a = float(i) * 2.3999632 + g;
        s += texture(uCasT, vec3(base + (clamp(q.xy + vec2(cos(a), sin(a)) * ri, .002, .998)) * .5, q.z - .00004 * float(c)));
      }
      s /= 10.;
      if(c == 3) s = mix(s, 1., smoothstep(.40, .485, max(m.x, m.y)));
      return s;
    }
  }
  return 1.;
}
/* névoa: some com a altura; a cor vem do céu na direção olhada */
vec3 corNevoa(vec3 dir){
  vec3 c = textureLod(uAmb, normalize(vec3(dir.x, max(dir.y, .035), dir.z)), uAmbLod - 2.).rgb;
  float s = max(0., dot(dir, uSolDir)); return c + uNevoaSol * (pow(s, 6.) * .45 + pow(s, 42.) * .9);
}
float fatorNevoa(vec3 p){
  vec3 v = p - uCam; float d = length(v), y = v.y * uNevoa.y;
  float h = uNevoa.x * exp(-(uCam.y - uNevoa.z) * uNevoa.y) * d * (abs(y) < 1e-3 ? 1. : (1. - exp(-y)) / y);
  return (1. - exp(-h)) * uNevoa.w;
}
vec3 porNevoa(vec3 cor, vec3 p){ float f = fatorNevoa(p); if(f < .002) return cor; f *= 1. - .92 * cobre(p).x; return mix(cor, corNevoa(normalize(p - uCam)), f); }
`;

const V_PARS = `
uniform mat4 uPP, uPPant, uDelta;
varying vec3 vMundo; varying vec4 vCA, vCB;
#ifdef COM_OBJ
varying vec3 vObj, vNObj;
#endif
`;
const V_FIM = `
vec4 pMundo = vec4(transformed, 1.);
#ifdef USE_INSTANCING
pMundo = instanceMatrix * pMundo;
#endif
pMundo = modelMatrix * pMundo;
vMundo = pMundo.xyz; vCA = uPP * mvPosition; vCB = uPPant * (uDelta * mvPosition);
#ifdef COM_OBJ
vObj = position; vNObj = normal;
#endif
`;
const F_PARS = `
layout(location = 1) out highp vec4 pc_vel;
varying vec3 vMundo; varying vec4 vCA, vCB;
#ifdef COM_OBJ
varying vec3 vObj, vNObj;
#endif
#ifdef CUBO_VIVO
uniform samplerCube uCubo; uniform float uCuboLod;
#endif
uniform float uAoCarro;
/* a face do triângulo na tela; de quina a conta dá zero, e dividir por zero deixava um ponto inválido que manchava de preto o reflexo de todos os carros */
vec3 planoTela(vec3 p){ vec3 q = cross(dFdx(p), dFdy(p)); float l = dot(q, q); return l > 1e-24 ? q * inversesqrt(l) : vec3(0., 1., 0.); }
vec2 velocidade(){ return (vCA.xy / vCA.w - vCB.xy / vCB.w) * .5; }
` + COMUM + `
float satRefl = 1.; /* peças pretas refletem o céu e a grama quase sem cor, como nas fotos; as pintadas, com a cor inteira */
vec3 semCor(vec3 c, float s){ return mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, s); }
vec3 refletido(vec3 r, float rug){
#ifdef CUBO_VIVO
  return semCor(textureLod(uCubo, r, uCuboLod * clamp(rug * (1.9 - .9 * rug), 0., 1.)).rgb, satRefl);
#else
  vec2 cb = cobre(vMundo); return semCor(cb.x > 0. ? ambEsp(r, rug) * (1. - cb.x) + uLuzT * (cb.y * (.10 + .16 * max(0., r.y))) : ambEsp(r, rug), satRefl);
#endif
}
`;
const F_LUZ = `
{
  vec3 nM = inverseTransformDirection(geometryNormal, viewMatrix), nG = inverseTransformDirection(nonPerturbedNormal, viewMatrix);
  vec2 cb = cobre(vMundo + nG * .12); float so = cb.x > .97 ? 0. : sombraSol(vMundo, nG, 1.) * SOMBRA_EXTRA; if(cb.x < .5) so += (1. - so) * uNoite * .45; /* à noite são muitos refletores: a sombra não fica preta */
  IncidentLight sol; sol.direction = normalize((viewMatrix * vec4(uSolDir, 0.)).xyz); sol.color = uSolCor * so; sol.visible = true;
  RE_Direct(sol, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
  for(int i = 0; i < uLampN; i++){
    vec3 l = uLamp[i].xyz - vMundo; float d2 = dot(l, l), q = d2 / (uLamp[i].w * uLamp[i].w); if(q > 1.) continue;
    IncidentLight la; la.direction = normalize((viewMatrix * vec4(l, 0.)).xyz); float jan = (1. - q) * (1. - q);
    la.color = uLampCor * (jan * 190. / (d2 + 30.)); la.visible = true;
    RE_Direct(la, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
  }
  float oc = AO_EXTRA;
  irradiance += semCor(irrSH(nM), .45 + .55 * satRefl) * oc * (1. - cb.x) + uLuzT * (cb.y * oc * (.66 + .34 * nM.y));
  vec3 rr = inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix);
  float oe = clamp(oc * oc + oc * .35, 0., 1.);
  radiance += refletido(rr, material.roughness) * oe;
  if(uFonte.w > 0.){ vec3 fl = uFonte.xyz - vMundo; float fd = length(fl), fs = min(.98, uFonte.w * uFonte.w / (fd * fd)), fc = sqrt(1. - fs); fl /= fd; irradiance += uFonteCor * (3.14159 * fs * clamp(dot(nM, fl) * .7 + .3, 0., 1.) * oc * (1. - cb.x)); float ru = .03 + material.roughness * .7; radiance += uFonteCor * (smoothstep(fc - ru, min(1., fc + ru), dot(rr, fl)) * (1. - .75 * material.roughness) * oe);
  #ifdef USE_CLEARCOAT
  vec3 rf = inverseTransformDirection(reflect(-geometryViewDir, geometryClearcoatNormal), viewMatrix); clearcoatRadiance += uFonteCor * (smoothstep(fc - .04, min(1., fc + .02), dot(rf, fl)) * oe);
  #endif
  }
  #ifdef USE_CLEARCOAT
  vec3 rc = inverseTransformDirection(reflect(-geometryViewDir, geometryClearcoatNormal), viewMatrix);
  float raso = 1. - clamp(dot(geometryClearcoatNormal, geometryViewDir), 0., 1.);
  clearcoatRadiance += refletido(rc, material.clearcoatRoughness) * oe * mix(.95, .42, smoothstep(.45, .98, raso)); /* de raspão o verniz não lava a cor do carro */
  #endif
}
`;
const F_FIM = `
{
  vec3 ind = reflectedLight.indirectDiffuse + reflectedLight.indirectSpecular * .5;
  float fi = clamp(dot(ind, vec3(.3, .6, .1)) / max(1e-4, dot(outgoingLight, vec3(.3, .6, .1))), 0., 1.);
  FIM_EXTRA
  outgoingLight = porNevoa(outgoingLight, vMundo);
  if(any(isnan(outgoingLight)) || any(isinf(outgoingLight))) outgoingLight = vec3(0.);
  #ifdef TRANSPARENTE
  gl_FragColor = vec4(outgoingLight * PREMULT, diffuseColor.a); pc_vel = vec4(0.);
  #else
  gl_FragColor = vec4(outgoingLight, fi); pc_vel = vec4(velocidade(), REFLETE, 1.);
  #endif
}
`;

const conta = { n: 0 };
/* p: parâmetros do material do three; o: os pedaços próprios deste material */
export function material(p, o = {}){
  const M = new (o.fisico ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)(p);
  const def = o.def || {};
  for(const k in def) M.defines[k] = def[k];
  const troca = (s, a, b) => { if(s.indexOf(a) < 0) throw new Error('corrida3d: não achei ' + a); return s.replace(a, () => b); };
  M.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, { uDelta: DELTA0, uAoCarro: { value: 1 } }, M.uni || {}, o.uni || {});
    let v = s.vertexShader, f = s.fragmentShader;
    v = troca(v, '#include <common>', '#include <common>\n' + V_PARS + (o.vPars || ''));
    if(o.vInicio) v = troca(v, '#include <uv_vertex>', o.vInicio + '\n#include <uv_vertex>');
    if(o.vNormal) v = troca(v, '#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.vNormal);
    if(o.vPos) v = troca(v, '#include <begin_vertex>', '#include <begin_vertex>\n' + o.vPos);
    v = troca(v, '#include <fog_vertex>', '#include <fog_vertex>\n' + V_FIM + (o.vFim || ''));
    f = troca(f, '#include <common>', '#include <common>\n#define FIM_EXTRA ' + (o.fFim || '').replace(/\n/g, ' ') + '\n');
    f = troca(f, '#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + F_PARS + (o.fPars || ''));
    if(o.fCor) f = troca(f, '#include <map_fragment>', o.fCor);
    if(o.fRug) f = troca(f, '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + o.fRug);
    if(o.fMetal) f = troca(f, '#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + o.fMetal);
    if(o.fMat) f = troca(f, '#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + o.fMat);
    if(o.fNormal) f = troca(f, '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.fNormal);
    if(o.fEmis) f = troca(f, '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.fEmis);
    f = troca(f, '#include <lights_fragment_maps>', F_LUZ.replace('SOMBRA_EXTRA', o.sombra || '1.').replace('AO_EXTRA', o.ao || '1.'));
    const i = f.indexOf('#include <opaque_fragment>'), j = f.lastIndexOf('}');
    f = f.slice(0, i) + F_FIM.replace('PREMULT', o.premult || 'diffuseColor.a').replace('REFLETE', o.reflete || '0.') + f.slice(j);
    if(M.transparent) f = '#define TRANSPARENTE\n' + f;
    s.vertexShader = v; s.fragmentShader = f;
  };
  const chave = (o.chave || 'm' + (++conta.n)) + '|' + JSON.stringify(def) + (M.transparent ? 't' : '');
  M.customProgramCacheKey = () => chave;
  return M;
}

/* harmônicos da luz difusa a partir de uma função cor(direção) */
export function harmonicos(cor, alvo){
  const N = 24, c = Array.from({ length: 9 }, () => [0, 0, 0]), A = [Math.PI, 2 * Math.PI / 3, Math.PI / 4], o = [0, 0, 0];
  let peso = 0;
  for(let i = 0; i < N; i++) for(let j = 0; j < N * 2; j++){
    const z = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - z * z), a = (j + .5) / (N * 2) * 2 * Math.PI, d = [r * Math.cos(a), z, r * Math.sin(a)]; cor(d, o); peso++;
    const b = [.282095, .488603 * d[1], .488603 * d[2], .488603 * d[0], 1.092548 * d[0] * d[1], 1.092548 * d[1] * d[2], .315392 * (3 * d[2] * d[2] - 1), 1.092548 * d[0] * d[2], .546274 * (d[0] * d[0] - d[1] * d[1])];
    for(let k = 0; k < 9; k++) for(let q = 0; q < 3; q++) c[k][q] += o[q] * b[k];
  }
  const K = [.282095, .488603, .488603, .488603, 1.092548, 1.092548, .315392, 1.092548, .546274];
  for(let k = 0; k < 9; k++){ const f = 4 * Math.PI / peso * (k === 0 ? A[0] : k < 4 ? A[1] : A[2]) * K[k]; alvo[k].set(c[k][0] * f, c[k][1] * f, c[k][2] * f); }
}
