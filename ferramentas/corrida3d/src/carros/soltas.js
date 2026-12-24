/* Corrida 3D: a peça que a batida arrancou. Ela é cortada da própria malha do carro, com a pintura dele, sai do
   lugar onde estava, gira no ar e assenta no chão pelo lado mais chato. A posição e a velocidade são da simulação
   (dano2d.js); aqui ficam a forma, o giro e o que aparece no carro que ficou sem ela. */
import * as THREE from 'three';
import { material, Movel } from '../luz.js';
import { matSombra } from '../sombra.js';
import { assarAO } from './ao.js';
import { miolo } from './miolo.js';
import { VOA, SOME, CAPO, ASAD, bitsDe } from './soltas-bits.js';
export { bitsDe };
/* que pedaço do miolo desenhar: a antepara (sem o bico), o motor (sem a tampa ou uma lateral) ou tudo */
const FRENTE = SOME.bico & ~ASAD, MEIO = SOME.carenagem | SOME.latE | SOME.latD;
export function trecho(g, b){ if(g.corte < 0) return [0, Infinity]; const f = b & FRENTE, m = b & MEIO; return f && m ? [0, Infinity] : f ? [0, g.corte] : m ? [g.corte, Infinity] : [0, 0]; }

const SEM = 'if(uSem != 0 && (uSem >> int(aParte + .5) & 1) == 1) transformed = vec3(0., -50., 0.);';
/* a sombra de um carro a que falta alguma coisa */
export function sombraSem(u){
  const m = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uSem = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aParte; uniform int uSem;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SEM); }; m.customProgramCacheKey = () => 'sombraSem'; return m;
}
/* a carroceria por dentro: a mesma malha vista pelo avesso, escura */
export function avesso(u, mov){ return material({ color: 0x0b0b0c, roughness: .82, metalness: 0, side: THREE.BackSide }, { chave: 'avesso', uni: { uSem: u, uDelta: mov.u }, vPars: 'attribute float aParte; uniform int uSem;', vPos: SEM, ao: '.42' }); }

/* a malha de uma peça, tirada do corpo: { geo, c: centro, h: meias medidas, fino: eixo mais chato } */
export function pedaco(m, bits){
  const G = m.pedacos || (m.pedacos = {}); if(G[bits] !== undefined) return G[bits]; const g = m.corpo, ix = g.index.array, pt = g.attributes.aParte.array, onde = new Int32Array(pt.length).fill(-1), v = [], I = [];
  for(let i = 0; i < ix.length; i += 3) if(bits >> pt[ix[i]] & 1) for(let k = 0; k < 3; k++){ const a = ix[i + k]; if(onde[a] < 0){ onde[a] = v.length; v.push(a); } I.push(onde[a]); }
  if(I.length < 24) return G[bits] = null; const o = new THREE.BufferGeometry(); for(const n in g.attributes){ const A = g.attributes[n], t = A.itemSize, d = new A.array.constructor(v.length * t); for(let i = 0; i < v.length; i++) for(let k = 0; k < t; k++) d[i * t + k] = A.array[v[i] * t + k]; o.setAttribute(n, new THREE.BufferAttribute(d, t, A.normalized)); }
  o.attributes.aParte.array.fill(0); o.setIndex(new THREE.BufferAttribute(v.length > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); o.computeBoundingSphere(); o.computeBoundingBox(); const c = new THREE.Vector3(), h = new THREE.Vector3(); o.boundingBox.getCenter(c); o.boundingBox.getSize(h).multiplyScalar(.5); return G[bits] = { geo: o, c, h, fino: h.x < h.y && h.x < h.z ? 0 : h.y <= h.z ? 1 : 2 };
}
/* o miolo do modelo, montado uma vez só (o mesmo para todos os níveis); geo: a função que faz a malha (carro.js) */
export function mioloDe(of, est, geo){
  const m = of.modelo(est, 1); if(m.miolo !== undefined) return m.miolo; const O = miolo(m.info, .6); if(!O || !O.m.length) return m.miolo = null; const g = geo(O.fecha(), m.escala); g.corte = O.corte != null ? O.corte * 3 : -1; of.contas.push(assarAO(of.r, g, { dirs: 24, tam: 256 })); return m.miolo = g;
}

const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), R = new THREE.Matrix4(), T = new THREE.Matrix4(), EY = new THREE.Vector3(0, 1, 0), UM = new THREE.Vector3(1, 1, 1);
const EIXO = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
/* uma peça solta no mundo. k: o Carro de onde saiu; p: o destroço da simulação */
export class Solta {
  constructor(cena, cenaS, k, p){
    const m = k.of.modelo(k.d.est, 1), roda = p.tipo === 'roda'; this.p = p; this.roda = roda; this.mov = new Movel(); this.q = new THREE.Quaternion(); this.m = new THREE.Matrix4(); this.t = 0;
    let c0, geo; if(roda){ const f = p.parte[0] === 'F' ? 1 : 0, s = p.parte[1] === 'E' ? 1 : -1, w = m.rodas.find(w => !!w.f === !!f && (!w.so || w.so === s)); if(!w) return; geo = w.geo; this.s = s; this.r = w.r; this.w2 = w.w / 2; c0 = V.set(w.x, w.r, -w.y * s); this.c = new THREE.Vector3(); }
    else { let bits = VOA[p.parte] || 0; if(p.leva) bits |= VOA[p.leva] || 0; if(p.parte === 'carenagem' && m.info.dentro && m.info.dentro.voa) bits |= CAPO; const d = pedaco(m, bits); if(!d) return; geo = d.geo; this.c = d.c; this.h = d.h; this.fino = d.fino; c0 = V.copy(d.c); }
    this.ok = true; const mt = this.mat = k.mk(false, 0, null, this.mov), a = this.a = new THREE.Mesh(geo, mt), b = this.b = new THREE.Mesh(geo, matSombra), l = [a, b]; a.renderOrder = -5; if(!roda){ this.av = avesso({ value: 0 }, this.mov); const d = this.d = new THREE.Mesh(geo, this.av); d.renderOrder = -5; l.push(d); cena.add(d); } else { mt.u.uGiro.value = 0; mt.u.uPneuLiso.value = 1; } if(!roda){ const u = k.mat.u; mt.u.uMosN.value = u.uMosN.value; mt.u.uMosP.value.copy(u.uMosP.value); u.uMos.value.forEach((q, i) => mt.u.uMos.value[i].copy(q)); } for(const o of l){ o.matrixAutoUpdate = false; o.frustumCulled = false; } cena.add(a); cenaS.add(b);
    /* de onde ela sai de verdade: o lugar dela no carro, agora */
    this.de = c0.applyMatrix4(k.mat4).clone(); this.q.setFromRotationMatrix(R.extractRotation(k.mat4)); const e = p.sem || .5, g = 1 + Math.hypot(p.vx, p.vy) * .10; this.gx = (e * 7 % 1 - .5) * 6 * g; this.gz = (e * 13 % 1 - .5) * 6 * g; this.dir = Math.atan2(p.vy, p.vx); this.tomba = 0; this.gi = 0;
  }
  andar(piso){
    const p = this.p, dt = Math.min(.1, Math.max(0, p.t - (this.pt != null ? this.pt : p.t))), v = Math.hypot(p.vx, p.vy); this.pt = p.t; const ar = p.z > .035 || p.vz > .4, y = piso(p.x, p.y); this.t += dt; let he;
    if(this.roda){ /* a roda sai rolando; quando perde a velocidade, deita e roda até parar */
      if(v > 1){ const d = Math.atan2(p.vy, p.vx); let e = Math.atan2(Math.sin(d - this.dir), Math.cos(d - this.dir)); this.dir += e * Math.min(1, dt * 7); } this.gi += v / this.r * dt; if(!ar) this.tomba = Math.max(0, Math.min(1, this.tomba + (v < 2.6 ? dt * (.35 + this.tomba * 3.2) : -dt))); const tb = this.tomba * this.tomba * Math.PI / 2 + (ar ? Math.sin(this.t * 9) * .10 : 0), lado = p.sem > .5 ? 1 : -1;
      const s = this.s; this.q.setFromAxisAngle(EY, this.dir + (s < 0 ? Math.PI : 0) + (this.tomba > .98 ? p.a - (this.a0 != null ? this.a0 : (this.a0 = p.a)) : 0)); this.q.multiply(Q.setFromAxisAngle(EIXO[0], tb * lado * s)); this.q.multiply(Q.setFromAxisAngle(EIXO[2], -this.gi * s)); he = Math.abs(Math.cos(tb)) * this.r + Math.abs(Math.sin(tb)) * this.w2; }
    else { if(ar){ W.set(this.gx, p.w, this.gz); const g = W.length() * dt; if(g > 1e-5) this.q.premultiply(Q.setFromAxisAngle(W.normalize(), g)); }
      else { /* no chão: o eixo mais chato vira para cima, e ela ainda gira com o atrito */
        W.copy(EIXO[this.fino]).applyQuaternion(this.q); V.set(0, W.y < 0 ? -1 : 1, 0); Q.setFromUnitVectors(W, V); T.identity(); const u = 1 - Math.exp(-dt * 10); Q.slerp(ID, 1 - u); this.q.premultiply(Q); if(Math.abs(p.w) > .02) this.q.premultiply(Q.setFromAxisAngle(EY, p.w * dt)); }
      this.q.normalize(); const e = R.makeRotationFromQuaternion(this.q).elements; he = Math.abs(e[1]) * this.h.x + Math.abs(e[5]) * this.h.y + Math.abs(e[9]) * this.h.z; if(!ar) he *= .92; }
    V.set(p.x, y + Math.max(0, p.z) + he, -p.y); if(!this.off){ this.off = this.de.sub(V); if(this.off.length() > 3.5) this.off.set(0, 0, 0); } const f = 1 - Math.min(1, this.t / .5), k = f * f * (3 - 2 * f); V.addScaledVector(this.off, k); V.y = Math.max(V.y, y + he * .9);
    this.m.compose(V, this.q, UM); this.m.multiply(T.makeTranslation(-this.c.x, -this.c.y, -this.c.z)); for(const o of [this.a, this.b, this.d]) if(o){ o.matrix.copy(this.m); } this.mov.por(this.m);
  }
  fim(){ for(const o of [this.a, this.b, this.d]) if(o) o.removeFromParent(); this.mat && this.mat.dispose(); this.av && this.av.dispose(); this.mov.fim(); }
}
const ID = new THREE.Quaternion();
