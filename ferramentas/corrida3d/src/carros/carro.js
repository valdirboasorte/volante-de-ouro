/* Corrida 3D: a oficina. Monta cada modelo uma vez por nível de detalhe e veste os carros. */
import * as THREE from 'three';
import { M, Obra } from './kit.js';
import { formula } from './formula.js';
import { roda, raioAro } from './rodas.js';
import { volante, antebraco, cotovelo, PUNHO, maoEm } from './piloto.js';
import { assarAO } from './ao.js';
import { materialCarro, materialVidro, paleta } from './materiais.js';
import { matSombra } from '../sombra.js';
import { Movel } from '../luz.js';
import { mancha } from '../espelho.js';
import { CORPOS } from './familias.js';

const lim = (x, a, b) => Math.max(a, Math.min(b, x));
export const NIVEIS = [1, .55, .28];
function geo(d, e = [1, 1, 1]){ const g = new THREE.BufferGeometry(); if(e[0] !== 1 || e[1] !== 1 || e[2] !== 1){ const p = d.pos, n = d.nor; for(let i = 0; i < p.length; i += 3){ p[i] *= e[0]; p[i + 1] *= e[2]; p[i + 2] *= e[1]; const x = n[i] / e[0], y = n[i + 1] / e[2], z = n[i + 2] / e[1], l = Math.hypot(x, y, z) || 1; n[i] = x / l; n[i + 1] = y / l; n[i + 2] = z / l; } }
  g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(d.nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(d.uv, 2)); g.setAttribute('aM', new THREE.BufferAttribute(d.mat, 1)); g.setAttribute('aAO', new THREE.BufferAttribute(new Float32Array(d.vert).fill(1), 1)); g.setIndex(new THREE.BufferAttribute(d.vert > 65535 ? d.ind : new Uint16Array(d.ind), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }

export class Oficina {
  constructor(r, op = {}){ this.r = r; this.modelos = new Map(); this.op = op; }
  /* est: estilo do catálogo 2D; n: nível de detalhe */
  modelo(est, n = 0){
    const k = est + '|' + n; if(this.modelos.has(k)) return this.modelos.get(k); const q = NIVEIS[n], D = C2D.Estilos.DEF[est] || C2D.Estilos.DEF['f1-2022'], I = CORPOS(est, D, q); const e = I.escala, O = I.obra; const fino = O.fecha(); const m = { est, n, info: I, corpo: geo(fino, e), atlas: fino.atlas, tri: fino.tri, rodas: [], raioS: 0 };
    I.rodas.forEach((w, i) => { const d = w.d * e[0], l = w.w * e[1], R = roda(w.tipo || I.tipoRoda, d, l, q, { f: w.f, f1: /^f1/.test(est), rA: w.rA, coroa: w.coroa }); const g = geo(R); m.tri += R.tri * 2; m.rodas.push({ geo: g, x: w.x * e[0], y: w.y * e[1], r: d / 2, w: l, f: w.f, so: w.so }); });
    if(I.vidro && I.vidro.length){ const v = new Obra(q); v.add(I.vidro, M.PINT, { liso: 60 }); const f = v.fecha({}); m.vidro = geo(f, e); }
    if(n === 0 && I.volante){ const v = new Obra(1); volante(v, I.volante, 1); m.volante = geo(v.fecha()); m.painel = I.volante.tipo === 'f1' || I.volante.tipo === 'f1b' || !!I.tela; m.volPos = [I.volante.x * e[0], I.volante.z * e[2], I.volante.inc, (I.volante.y || 0) * e[1]]; const a = new Obra(1); antebraco(a); m.braco = geo(a.fecha()); const V = I.volante, k = cotovelo([I.cabeca[0], 0, I.cabeca[2]], V, I.era >= 5 ? .19 : .21); m.cotovelo = [k[0] * e[0], k[2] * e[2], k[1]]; const re = maoEm(V); m.punho = [PUNHO[0], re[1] + PUNHO[2], re[0] + PUNHO[1]]; }
    /* oclusão: o corpo vê as rodas no lugar */
    const mais = []; for(const w of m.rodas) for(const s of w.so ? [w.so] : [1, -1]){ const g = new THREE.BufferGeometry(), p = w.geo.attributes.position.array, o = new Float32Array(p.length); for(let i = 0; i < p.length; i += 3){ o[i] = p[i] * s + w.x; o[i + 1] = p[i + 1] + w.r; o[i + 2] = p[i + 2] * s - w.y * s; } g.setAttribute('position', new THREE.BufferAttribute(o, 3)); g.setIndex(w.geo.index); mais.push(g); }
    m.corpo.attributes.aAO.array.set(assarAO(this.r, m.corpo, { dirs: n ? 40 : 72, tam: n ? 384 : 768, mais })); for(const w of m.rodas) w.geo.attributes.aAO.array.set(assarAO(this.r, w.geo, { dirs: 40, tam: 256 })); if(m.volante) m.volante.attributes.aAO.array.set(assarAO(this.r, m.volante, { dirs: 32, tam: 256 })); mais.forEach(g => g.dispose());
    m.olho = I.cabeca ? [I.cabeca[0] * e[0], I.cabeca[2] * e[2], -I.cabeca[1] * e[1]] : [0, 1, 0]; const b = m.corpo.boundingBox; m.caixa = b; m.escala = e; m.vagas = I.vagas || null; this.modelos.set(k, m); return m;
  }
  fim(){ for(const m of this.modelos.values()){ m.corpo.dispose(); m.rodas.forEach(w => w.geo.dispose()); m.vidro && m.vidro.dispose(); m.volante && m.volante.dispose(); m.braco && m.braco.dispose(); } this.modelos.clear(); }
}

const I4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V0 = new THREE.Vector3(), V1 = new THREE.Vector3(), VX = new THREE.Vector3(), VY = new THREE.Vector3(), VZ = new THREE.Vector3(), MM = new THREE.Matrix4();
export class Carro {
  /* d: { est, cores, pintura (textura), lateral, sulcos, tela } */
  constructor(of, cena, cenaS, d){
    this.of = of; this.d = d; this.g = new THREE.Group(); this.g.matrixAutoUpdate = false; cena.add(this.g); this.s = new THREE.Group(); this.s.matrixAutoUpdate = false; cenaS && cenaS.add(this.s); this.corpoG = new THREE.Group(); this.g.add(this.corpoG); this.corpoS = new THREE.Group(); this.s.add(this.corpoS);
    const P = this.pal = paleta(d.cores); this.mov = [0, 1, 2].map(() => new Movel()); /* rodas, carroceria, volante */ const mk = (vivo, mov = 0) => materialCarro({ mov: this.mov[mov], paleta: P, pintura: d.pintura, lateral: d.lateral, tela: d.tela, sulcos: d.sulcos, flocos: d.flocos, vivo, cubo: d.cubo, cuboLod: d.cuboLod }); this.mat = mk(!!d.cubo, 1); this.matR = [0, 1, 2, 3].map(() => mk(false)); this.matV = null; this.mk = mk; this.mv = materialVidro({ vivo: !!d.cubo, cubo: d.cubo, cuboLod: d.cuboLod, alfa: d.vidro });
    this.nivel = -1; this.giro = 0; this.mat4 = new THREE.Matrix4(); this.ant = new THREE.Matrix4(); this.novo = true; this.est = { rol: 0, arf: 0, alt: 0, vr: 0, va: 0, vz: 0 }; this.usar(d.nivel || 0); this.man = mancha(this.m); this.g.add(this.man);
  }
  usar(n){
    if(n === this.nivel) return; this.nivel = n; const m = this.m = this.of.modelo(this.d.est, n); for(const g of [this.corpoG, this.corpoS]) while(g.children.length) g.remove(g.children[0]); (this.rodas || []).forEach(r => { r.a.removeFromParent(); r.b.removeFromParent(); });
    this.corpo = new THREE.Mesh(m.corpo, this.mat); this.corpo.renderOrder = -5; this.corpoG.add(this.corpo); const ms = n === 0 ? this.of.modelo(this.d.est, 1) : m; this.corpoS.add(new THREE.Mesh(ms.corpo, matSombra)); this.rodas = []; let i = 0;
    for(const w of m.rodas) for(const s of w.so ? [w.so] : [1, -1]){ const a = new THREE.Mesh(w.geo, this.matR[i]), b = new THREE.Mesh(w.geo, matSombra); a.renderOrder = -4; a.position.set(w.x, w.r, -w.y * s); b.position.copy(a.position); this.g.add(a); this.s.add(b); this.rodas.push({ a, b, s, w, u: this.matR[i].u }); i++; }
    if(m.vidro){ this.vidro = new THREE.Mesh(m.vidro, this.mv); this.vidro.renderOrder = 50; this.corpoG.add(this.vidro); }
    this.vol = null; this.bra = null; if(m.volante){ this.matV = this.matV || this.mk(!!this.d.cubo, 2); this.vol = new THREE.Mesh(m.volante, this.matV); this.vol.position.set(m.volPos[0], m.volPos[1], -m.volPos[3]); this.vol.rotation.order = 'ZXY'; this.vol.rotation.z = -m.volPos[2] * Math.PI / 180; this.corpoG.add(this.vol); this.bra = [1, -1].map(s => { const b = new THREE.Mesh(m.braco, this.mat); b.userData.s = s; this.corpoG.add(b); return b; }); this.girado = 9; }
  }
  /* o carro no mundo: matriz já pronta, velocidade (m/s), volante (rad), freio 0..1, acelerações para o balanço */
  por(mat, e, dt){
    this.mat4.copy(mat); this.novo = false; this.g.matrix.copy(mat); this.s.matrix.copy(mat); this.mov[0].por(mat);
    const S = this.est, k = lim(dt || 0, 0, .05), alvoR = lim(-(e.ay || 0) * .0011, -.03, .03), alvoA = lim(-(e.ax || 0) * .0007, -.02, .02); S.rol += (alvoR - S.rol) * Math.min(1, k * 9); S.arf += (alvoA - S.arf) * Math.min(1, k * 9); const tr = Math.min(1, (e.v || 0) / 70); S.alt = (Math.sin((e.t || 0) * 61) * .4 + Math.sin((e.t || 0) * 37 + 1.3) * .6) * .0022 * tr; this.corpoG.position.y = S.alt; this.corpoG.rotation.set(S.rol, 0, -S.arf); this.corpoS.position.copy(this.corpoG.position); this.corpoS.rotation.copy(this.corpoG.rotation); this.corpoG.updateMatrix(); MM.multiplyMatrices(mat, this.corpoG.matrix); this.mov[1].por(MM);
    this.giro += (e.v || 0) * k / (this.rodas[0] ? this.rodas[0].w.r : .33); const w = Math.abs(e.v || 0) / .34 * (1 / 60), bor = e.borra != null ? e.borra : lim((w - .12) / .22, 0, 1);
    for(const r of this.rodas){ const st = r.w.f ? (e.delta || 0) : 0; r.a.rotation.y = r.b.rotation.y = st + (r.s < 0 ? Math.PI : 0); r.u.uGiro.value = r.s < 0 ? this.giro % 6.2831853 : -this.giro % 6.2831853; r.u.uBorra.value = bor; r.u.uFreio.value = e.brasa || 0; r.u.uPneuLiso.value = e.chuva ? 0 : 1; r.a.visible = r.b.visible = !(e.sem && e.sem[(r.w.f ? 'F' : 'T') + (r.s > 0 ? 'E' : 'D')]); }
    if(this.vol) this.esterco(-1.75 * Math.tanh((e.volante != null ? e.volante : (e.delta || 0) * 5) / 1.75)); if(this.vol){ this.vol.updateMatrix(); this.mov[2].por(MM.multiply(this.vol.matrix)); if(e.led) this.matV.u.uLed.value.set(e.led[0], e.led[1], e.farol || 0, 0); } this.mat.u.uLuzTras.value = e.luz || 0; if(e.led) this.mat.u.uLed.value.set(e.led[0], e.led[1], e.farol || 0, 0); else { this.mat.u.uLed.value.z = e.farol || 0; this.mat.u.uLed.value.w = e.giro || 0; }
  }
  /* gira o volante e leva os antebraços junto: do cotovelo parado até o punho da luva */
  esterco(a){
    if(Math.abs(a - this.girado) < .0015) return; this.girado = a; const m = this.m, v = this.vol; v.rotation.x = a; v.updateMatrix(); for(const b of this.bra){ const s = b.userData.s, k = V0.set(m.cotovelo[0], m.cotovelo[1], -m.volPos[3] - s * m.cotovelo[2]), p = V1.set(m.punho[0], m.punho[1], -s * m.punho[2]).applyMatrix4(v.matrix); b.position.copy(k); VX.subVectors(p, k); const d = VX.length(); VX.divideScalar(d); b.quaternion.setFromUnitVectors(VY.set(1, 0, 0), VX); b.scale.set(d / .25, 1, 1); }
  }
  ver(v){ this.g.visible = v; this.s.visible = v; }
  fim(){ this.g.removeFromParent(); this.s.removeFromParent(); this.mat.dispose(); this.matV && this.matV.dispose(); this.mov.forEach(q => q.fim()); this.matR.forEach(m => m.dispose()); this.mv.dispose(); }
}
/* matriz do carro sobre o terreno: posição do mundo 2D + altura e inclinação da pista */
export function assento(T, x, y, psi, s, d, alvo){
  const c = Math.cos(psi), n = Math.sin(psi); let hd; { const u = ((s % T.P.L) + T.P.L) % T.P.L / T.ds; hd = T.hd[Math.floor(u) % T.N]; } const rel = psi - hd, a = 1.5, b = .8, z = (dx, dy) => T.altura(s + dx * Math.cos(rel) - dy * Math.sin(rel), d + dx * Math.sin(rel) + dy * Math.cos(rel)); const f = z(a, 0), t = z(-a, 0), e = z(0, b), r = z(0, -b), m = (f + t + e + r) / 4;
  VX.set(c * 2 * a, f - t, -n * 2 * a).normalize(); VZ.set(n * 2 * b, r - e, c * 2 * b).normalize(); VY.crossVectors(VZ, VX).normalize(); VZ.crossVectors(VX, VY); alvo.makeBasis(VX, VY, VZ); alvo.setPosition(x, m, -y); return alvo;
}
