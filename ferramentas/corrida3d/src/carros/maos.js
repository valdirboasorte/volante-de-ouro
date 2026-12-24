/* Corrida 3D: as mãos do piloto. A luva e a manga são modelos esculpidos (ver midia/mao/luva.py), guardados em
   assets/corrida3d/mao e baixados só quando um carro mostra as mãos. Uma luva por jeito de pegar:
   'f1' (volante estreito de hoje), 'aro' (volante redondo) e 'couro' (até os anos 60, sem punho longo). */
import * as THREE from 'three';
import { material } from '../luz.js';
import { textura } from '../texturas.js';

/* medidas da luva esquerda no volante (m): x para a frente, y para fora, z para cima */
export const LUVAS = {
  f1:    { pulso: [-.0720, .0408, -.0257], dir: [-.924, .149, -.352] },
  aro:   { pulso: [-.0720, .0384, -.0260], dir: [-.915, .119, -.385] },
  couro: { pulso: [-.0720, .0384, -.0260], dir: [-.915, .119, -.385] }
};
export const tipoLuva = (V, era) => /^(f1|f1b|gtm|f1d)$/.test(V.tipo) ? 'f1' : V.tipo === 'madeira' || era <= 2 ? 'couro' : 'aro';

function malha(buf, dx = 0){
  const h = new Uint16Array(buf, 0, 2), nv = h[0], nt = h[1], p = new Int16Array(buf, 4, nv * 3), u = new Uint16Array(buf.slice(4 + nv * 6, 4 + nv * 10)), ix = new Uint16Array(buf.slice(4 + nv * 10, 4 + nv * 10 + nt * 6)), P = new Float32Array(nv * 3);
  for(let i = 0; i < nv; i++){ P[i * 3] = p[i * 3] / 2e5 + dx; P[i * 3 + 1] = p[i * 3 + 2] / 2e5; P[i * 3 + 2] = -p[i * 3 + 1] / 2e5; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
/* guarda o que já veio: cada arquivo é baixado uma vez por corrida */
export class Maos {
  constructor(r, pasta){ this.r = r; this.pasta = pasta + 'mao/'; this.m = new Map(); this.fila = []; }
  de(tipo){
    if(this.m.has(tipo)) return this.m.get(tipo); const u = this.pasta + tipo, o = { tipo, ok: false }; this.m.set(tipo, o);
    const T = (s, op) => textura(this.r, u + s + '.avif', op), g = async () => { const q = await fetch(u + '.bin'); if(!q.ok) throw new Error('não veio ' + u); return malha(await q.arrayBuffer(), tipo === 'manga' ? .125 : 0); };
    o.p = Promise.all([g(), T('_n', { aniso: 8 }), T('_a', { aniso: 4 }), tipo === 'manga' ? null : T('_m', { aniso: 8 })]).then(([geo, n, a, m]) => { if(this.morto){ [geo, n, a, m].forEach(x => x && x.dispose()); return; } Object.assign(o, { geo, n, a, m, ok: true }); }, e => console.warn('corrida3d: mãos', e.message)); this.fila.push(o.p); return o;
  }
  async prontas(){ while(this.fila.length) await Promise.all(this.fila.splice(0)); }
  fim(){ this.morto = true; for(const o of this.m.values()) if(o.ok){ o.geo.dispose(); o.n.dispose(); o.a.dispose(); o.m && o.m.dispose(); } this.m.clear(); }
}

const V_PARS = `uniform vec4 uDobra; uniform vec3 uPulso, uPara; varying vec2 vUvM; varying float vDob; vec3 girar(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }`;
/* o punho da luva acompanha o antebraço: gira em volta do pulso, dobrando aos poucos */
const V_POS = `vUvM = vec2(uv.x, 1. - uv.y); vDob = smoothstep(-.016, .020, dot(position - uPulso, uPara)); if(uDobra.w < .99999){ vec4 qd = normalize(mix(vec4(0., 0., 0., 1.), uDobra, vDob)); transformed = uPulso + girar(qd, transformed - uPulso); }`;
const F_PARS = `varying vec2 vUvM; varying float vDob; uniform vec4 uDobra; uniform sampler2D tNor, tMas, tOcl; uniform vec3 uLuva, uPalma, uCorL, uLinha, uTira; uniform float uRugL, uManga; uniform mat3 normalMatrix; vec3 girar(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); } float cOcl;`;
const F_COR = `{ vec2 o = texture2D(tOcl, vUvM).rg; cOcl = o.r; vec3 c; if(uManga > .5){ float u = fract(vUvM.y + .02), fx = smoothstep(.004, .0, abs(u - uPalma.x) - uPalma.y); c = mix(uLuva, uCorL, fx); c *= .94 + .12 * ruido(vUvM * vec2(420., 520.)); }
  else { vec4 m = texture2D(tMas, vUvM); c = mix(uLuva, uPalma, m.r); c = mix(c, uCorL, m.g); c = mix(c, uTira, o.g); c = mix(c, uLinha, m.b); c *= .92 + .16 * ruido(vUvM * 700.); } diffuseColor.rgb = c * (1. - .12 * uMolhado); }`;
const F_NOR = `{ vec3 nO = texture2D(tNor, vUvM).xyz * 2. - 1.; nO = vec3(nO.x, nO.z, -nO.y); if(uDobra.w < .99999) nO = girar(normalize(mix(vec4(0., 0., 0., 1.), uDobra, vDob)), nO); normal = normalize(normalMatrix * nO); }`;
/* pano: a penugem clareia de raspão */
const F_MAT = `{ float ra = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); material.diffuseColor *= 1. + ra * ra * ra * .9 * uRugL; }`;
export function materialMao(o, op){
  const c = h => new THREE.Color(h), uni = { tNor: { value: o.n }, tMas: { value: o.m || o.n }, tOcl: { value: o.a }, uDobra: { value: new THREE.Vector4(0, 0, 0, 1) }, uPulso: { value: new THREE.Vector3() }, uPara: { value: new THREE.Vector3(1, 0, 0) }, uLuva: { value: c(op.luva) }, uPalma: { value: op.faixa ? new THREE.Vector3(...op.faixa) : c(op.palma || op.luva) }, uCorL: { value: c(op.cor) }, uLinha: { value: c(op.linha || '#cfcfca') }, uTira: { value: c(op.tira || op.luva) }, uRugL: { value: op.couro ? 0 : 1 }, uManga: { value: op.manga ? 1 : 0 }, uDelta: op.mov ? op.mov.u : { value: new THREE.Matrix4() } };
  const m = material({ color: 0xffffff, roughness: op.couro ? .58 : .93, metalness: 0 }, { chave: 'mao', uni, vPars: V_PARS, vPos: V_POS, fPars: F_PARS, fCor: F_COR, fNormal: F_NOR, fMat: F_MAT, ao: 'clamp(cOcl * 1.05, .03, 1.)' }); m.u = uni; return m;
}
