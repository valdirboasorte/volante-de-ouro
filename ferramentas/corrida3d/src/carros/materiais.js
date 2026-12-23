/* Corrida 3D: o material dos carros. Um só para o carro inteiro: cada peça traz o número do seu
   material e a paleta do carro diz cor, aspereza, metal e verniz; a lataria usa o mapa da pintura. */
import * as THREE from 'three';
import { material } from '../luz.js';
import { M } from './kit.js';
export const NP = 44;
/* [cor linear, aspereza, metal, verniz, luz própria] */
const P0 = {
  [M.PINT]: [.5, .5, .5, .42, 0, 1, 0], [M.CARB]: [.017, .017, .018, .46, 0, .16, 0], [M.PRETO]: [.018, .018, .019, .62, 0, 0, 0], [M.ALU]: [.62, .62, .63, .30, 1, 0, 0], [M.ACO]: [.26, .26, .27, .42, 1, 0, 0], [M.BORR]: [.022, .022, .023, .80, 0, 0, 0], [M.DISCO]: [.055, .054, .055, .52, .3, 0, 0], [M.ESP]: [.86, .88, .90, .03, 1, 0, 0],
  [M.LUZR]: [.32, .008, .006, .22, 0, .6, 0], [M.FAROL]: [.75, .78, .82, .10, .4, 1, 0], [M.CAP]: [.8, .8, .8, .30, 0, 1, 0], [M.VIS]: [.012, .014, .020, .05, .55, 1, 0], [M.MAC]: [.5, .5, .5, .92, 0, 0, 0], [M.LUVA]: [.03, .03, .032, .88, 0, 0, 0], [M.ESPUMA]: [.026, .026, .028, .94, 0, 0, 0], [M.CROMO]: [.78, .79, .80, .10, 1, 0, 0], [M.COURO]: [.11, .045, .020, .62, 0, .1, 0], [M.MADEIRA]: [.20, .085, .030, .36, 0, .7, 0],
  [M.TELA]: [.01, .01, .012, .2, 0, .5, 2], [M.RAD]: [.035, .036, .038, .55, .6, 0, 0], [M.ESCAPE]: [.34, .27, .20, .34, 1, 0, 0], [M.TCAM]: [.62, .44, .01, .40, 0, .6, 0], [M.VIDROE]: [.010, .012, .014, .04, .1, 1, 0], [M.ARO]: [.045, .045, .047, .34, .7, .4, 0], [M.ARO2]: [.030, .030, .032, .40, .3, .5, 0], [M.RAIO]: [.045, .045, .047, .34, .7, .4, 0], [M.BORRAO]: [.030, .030, .031, .50, .5, .2, 0], [M.LAT]: [.024, .024, .025, .72, 0, 0, 0], [M.BANDA]: [.026, .026, .027, .86, 0, 0, 0], [M.LED]: [.02, .02, .02, .3, 0, .3, 3], [M.CAP2]: [.1, .1, .1, .30, 0, 1, 0], [M.BRANCO]: [.72, .72, .70, .42, 0, .4, 0], [M.OURO]: [.72, .48, .12, .28, .8, .3, 0], [M.PELE]: [.45, .24, .15, .6, 0, 0, 0], [M.LUZB]: [.02, .10, .45, .28, 0, .7, 0], [M.GRELHA]: [.012, .012, .013, .7, .2, 0, 0], [M.LONA]: [.05, .05, .055, .95, 0, 0, 0], 40: [.42, .015, .012, .34, .2, .6, 0], [M.C1]: [.5, .5, .5, .40, 0, 1, 0], [M.C2]: [.5, .5, .5, .40, 0, 1, 0], [M.C3]: [.5, .5, .5, .40, 0, 1, 0]
};
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export function paleta(c = {}){
  const A = Array.from({ length: NP }, () => new THREE.Vector4(.03, .03, .03, .6)), B = Array.from({ length: NP }, () => new THREE.Vector4()); for(const k in P0){ const p = P0[k]; A[k].set(p[0], p[1], p[2], p[3]); B[k].set(p[4], p[5], p[6], 0); }
  const cor = (i, h, o = {}) => { if(!h) return; const l = lin(h), mx = Math.max(...l), mn = Math.min(...l), prata = o.metal !== false && mx > .16 && mx < .80 && (mx - mn) / mx < .16; A[i].set(l[0], l[1], l[2], o.rug != null ? o.rug : prata ? .30 : A[i].w); if(prata) B[i].x = .82; if(o.metal > 0) B[i].x = o.metal; if(o.coat != null) B[i].y = o.coat; };
  cor(M.C1, c.c1); cor(M.C2, c.c2 || c.c1); cor(M.C3, c.c3 || c.c2 || c.c1); cor(M.CAP, c.cap || '#e8e8e8', { metal: false }); cor(M.CAP2, c.cap2 || c.c2 || '#111', { metal: false }); cor(M.MAC, c.mac || c.c1, { metal: false, coat: 0, rug: .92 }); A[M.MAC].multiplyScalar(1); A[M.MAC].w = .92; if(c.aro){ cor(M.RAIO, c.aro, { metal: c.aroMetal != null ? c.aroMetal : .8, rug: .32 }); cor(M.ARO, c.aro, { metal: .8, rug: .30 }); } if(c.calota) cor(M.ARO2, c.calota, { metal: false, rug: .38 });
  if(c.luva) cor(M.LUVA, c.luva, { metal: false }); if(c.pinca) cor(40, c.pinca, { metal: false }); if(c.tcam) cor(M.TCAM, c.tcam, { metal: false }); if(c.acab){ B[M.PINT].x = c.acab.metal || 0; A[M.PINT].w = c.acab.rug != null ? c.acab.rug : .42; B[M.PINT].y = c.acab.coat != null ? c.acab.coat : 1; } return { A, B };
}
const V_PARS = `attribute float aM, aAO; uniform vec4 uPalA[${NP}], uPalB[${NP}]; uniform float uGiro; varying vec4 vPa, vPb; varying vec2 vUvC; varying float vAoC; flat varying int vId;`;
const V_NOR = `if(uGiro != 0. && int(aM + .5) != 40){ float gc = cos(uGiro), gs = sin(uGiro); objectNormal = vec3(objectNormal.x * gc - objectNormal.y * gs, objectNormal.x * gs + objectNormal.y * gc, objectNormal.z); }`;
const V_POS = `if(uGiro != 0. && int(aM + .5) != 40){ float gc = cos(uGiro), gs = sin(uGiro); transformed = vec3(transformed.x * gc - transformed.y * gs, transformed.x * gs + transformed.y * gc, transformed.z); }`;
const V_FIM = `vId = int(aM + .5); vPa = uPalA[vId]; vPb = uPalB[vId]; vUvC = uv; vAoC = vId == ${M.ESP} ? 1. : aAO;`;
const F_PARS = `varying vec4 vPa, vPb; varying vec2 vUvC; varying float vAoC; flat varying int vId; uniform sampler2D tPint, tLat, tTela; uniform float uBorra, uLuzTras, uFreio, uSuj, uRodaDentro, uSulco, uPneuLiso, uFlocos; uniform vec3 uLatCor; uniform vec4 uLed; float cCoat, cEmi; vec3 cEmiC;`;
const F_COR = `
{
  vec4 pa = vPa, pb = vPb; vec3 c = pa.rgb; float rg = pa.w, mt = pb.x; cCoat = pb.y; cEmi = 0.; cEmiC = vec3(0.); float dc = length(vMundo - uCam);
  if(vId == ${M.PINT}){ vec4 t = texture2D(tPint, vUvC); c = t.rgb; c.b *= mix(1., .42, smoothstep(.45, .85, (c.r - max(c.g, c.b)) / max(c.r, .001))); rg = mix(rg, .55, 1. - t.a); if(uFlocos > 0.){ float f = hash12(floor(vObj.xy * 900.) + floor(vObj.z * 900.)); c *= 1. + (f - .5) * .5 * uFlocos * (1. - smoothstep(2., 7., dc)); } }
  else if(vId == ${M.CARB}){ vec2 q = (abs(vNObj.y) > .6 ? vObj.xz : abs(vNObj.z) > .6 ? vObj.xy : vObj.zy) * 230.; vec2 i = floor(q); float tw = mod(i.x + i.y, 4.) < 2. ? 1. : 0.; float w = 1. - smoothstep(1.2, 4.5, dc); c *= mix(1., mix(.62, 1.55, tw), w); rg = mix(rg, mix(.54, .36, tw), w); }
  else if(vId == ${M.LAT}){ vec4 t = texture2D(tLat, vec2(vUvC.x * (vNObj.z > 0. ? -2. : 2.), 1. - vUvC.y)); float r = vUvC.y; c = pa.rgb * (.75 + .5 * hash12(floor(vec2(vUvC.x * 700., 0.)))); c = mix(c, t.rgb, t.a); rg = mix(.74, .5, t.a); float an = smoothstep(.02, .0, abs(fract(r * 9.) - .5) - .47) * .25; c *= 1. - an; }
  else if(vId == ${M.BANDA}){ float y = vUvC.y, a = vUvC.x; float n = ruido(vec2(a * 260., y * 90.)); c = pa.rgb * (.80 + .5 * n) * mix(1., 1.35, smoothstep(.36, .5, abs(y - .5))); if(uSulco > .5 && uPneuLiso > .5){ float g = 1.; for(int k = 0; k < 4; k++){ g = min(g, smoothstep(.016, .024, abs(y - (.2 + .2 * float(k))))); } c *= mix(.25, 1., g); } if(uPneuLiso < .5){ vec2 q = vec2(a * 46., (y - .5) * 5.); float z = abs(q.y); float b = smoothstep(.10, .16, abs(fract(q.x + z * .9) - .5)) * smoothstep(.06, .12, abs(z - .55)) * smoothstep(.05, .10, abs(z - 1.4)) * smoothstep(.06, .1, z); c *= mix(.22, 1.05, b); } }
  else if(vId == ${M.TELA}){ vec3 t = texture2D(tTela, vUvC).rgb; c = vec3(.01); cEmiC = t * 2.6; }
  else if(vId == ${M.LED}){ float k = floor((vObj.y > 0. ? 0. : 0.) + (.0675 + vObj.z) / .009); float on = step(k + .5, uLed.x * 15.); vec3 lc = k < 5. ? vec3(.05, 1., .1) : k < 10. ? vec3(1., .06, .03) : vec3(.12, .25, 1.); if(uLed.x > .97) on *= uLed.y; cEmiC = lc * on * 14.; c = vec3(.03); }
  else if(vId == ${M.LUZR}){ cEmiC = vec3(1., .03, .015) * uLuzTras * 22.; }
  else if(vId == ${M.GIRO}){ float z = abs(vObj.z); cEmiC = (z < .15 ? vec3(.10, 1., .14) * 7. : vec3(1., .36, .015) * 26. * (vObj.z > 0. ? uLed.w : 1. - uLed.w)) * uLuzTras; c = z < .15 ? vec3(.05, .3, .08) : vec3(.42, .20, .02); }
  else if(vId == ${M.FAROL}){ cEmiC = vec3(1., .97, .9) * uLed.z * 26.; }
  else if(vId == ${M.DISCO}){ cEmiC = vec3(1., .16, .02) * uFreio * uFreio * 7.; }
  else if(vId == ${M.RAD} || vId == ${M.GRELHA}){ vec2 q = vec2(vObj.z * -170., vObj.y * 170.); float g = step(.22, fract(q.x)) * step(.22, fract(q.y)); c *= mix(1.7, .25, g); }
  if(vId == ${M.RAIO} || vId == ${M.BORRAO}){ float d = ign(gl_FragCoord.xy + 3.1 * mod(uQuadro, 32.)); if(vId == ${M.RAIO} ? d < uBorra : d >= uBorra) discard; }
  /* sujeira: borracha e pó embaixo e atrás das rodas */
  float su = uSuj * smoothstep(.42, .04, vObj.y) * (.4 + .6 * ruido(vObj.xy * 7.)); if(vId < ${M.LAT}){ c = mix(c, vec3(.045, .040, .034), su * .5); rg = mix(rg, .8, su * .5); cCoat *= 1. - su * .6; }
  if(uMolhado > .02 && vId != ${M.VIS}){ rg *= mix(1., .55, uMolhado); c *= mix(1., .82, uMolhado * step(.5, rg)); }
  diffuseColor.rgb = c; cRugC = rg; cMetC = mt;
}`;
let conta = 0;
/* um material por carro (uniformes próprios), todos com o mesmo programa */
export function materialCarro(op){
  const pal = op.paleta || paleta({}), uni = { uPalA: { value: pal.A }, uPalB: { value: pal.B }, tPint: { value: op.pintura }, tLat: { value: op.lateral }, tTela: { value: op.tela || op.lateral }, uGiro: { value: 0 }, uBorra: { value: 0 }, uLuzTras: { value: 0 }, uFreio: { value: 0 }, uSuj: { value: .35 }, uRodaDentro: { value: 0 }, uSulco: { value: op.sulcos ? 1 : 0 }, uPneuLiso: { value: 1 }, uFlocos: { value: op.flocos || 0 }, uLatCor: { value: new THREE.Color(1, 1, 1) }, uLed: { value: new THREE.Vector4() }, uCubo: op.cubo, uCuboLod: op.cuboLod, uDelta: op.mov ? op.mov.u : { value: new THREE.Matrix4() } };
  const M3 = material({ color: 0xffffff, roughness: .5, metalness: 1, clearcoat: 1, clearcoatRoughness: .035 }, { fisico: true, chave: op.vivo ? 'carroV' : 'carro', def: Object.assign({ COM_OBJ: 1 }, op.vivo ? { CUBO_VIVO: 1 } : {}), uni,
    vPars: V_PARS, vNormal: V_NOR, vPos: V_POS, vFim: V_FIM, fPars: F_PARS + ' float cRugC, cMetC;', fCor: F_COR, fRug: 'roughnessFactor = cRugC;', fMetal: 'metalnessFactor = cMetC;', fMat: 'material.clearcoat = cCoat; material.clearcoatRoughness = max(.03, cRugC * .12); material.clearcoatF0 = vec3(.045);', ao: 'aoCarro()', fEmis: 'totalEmissiveRadiance += cEmiC;' });
  const antes = M3.onBeforeCompile; M3.onBeforeCompile = s => { antes(s); s.fragmentShader = s.fragmentShader.replace('vec3 refletido(', () => 'float aoCarro();\nvec3 refletido(').replace('void main() {', () => 'float aoCarro(){ return clamp(vAoC * 1.06, .02, 1.) * mix(1., smoothstep(-.1, .65, vMundo.y - uRodaDentro + 1.), step(.001, uRodaDentro)); }\nvoid main() {'); }; M3.u = uni; return M3;
}
/* vidro: reflete e escurece; por dentro continua transparente */
export function materialVidro(op){ const uni = { uCubo: op.cubo, uCuboLod: op.cuboLod, uTinta: { value: new THREE.Vector4(.02, .03, .035, op.alfa != null ? op.alfa : .25) } }; const m = material({ color: 0xffffff, roughness: .03, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide }, { chave: 'vidro' + (op.vivo ? 'V' : ''), def: op.vivo ? { CUBO_VIVO: 1 } : {}, uni, fPars: 'uniform vec4 uTinta;', fCor: 'diffuseColor = uTinta;', fFim: '{ float fr = .04 + .96 * pow(1. - abs(dot(normalize(vMundo - uCam), normalize(inverseTransformDirection(normal, viewMatrix)))), 5.); diffuseColor.a = clamp(uTinta.a + fr, 0., 1.); outgoingLight /= max(diffuseColor.a, .05); }' }); m.u = uni; return m; }
