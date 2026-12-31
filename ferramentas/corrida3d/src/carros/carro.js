/* Corrida 3D: a oficina. Monta cada modelo uma vez por nível de detalhe e veste os carros. */
import * as THREE from 'three';
import { M, Obra } from './kit.js';
import { formula } from './formula.js';
import { roda, raioAro } from './rodas.js';
import { cotovelo, maoEm } from './piloto.js';
import { volante, estampa } from './volantes.js';
import { Maos, LUVAS, tipoLuva, materialMao } from './maos.js';
import { assarAO, soltarAO, aquecerAO } from './ao.js';
import { materialCarro, materialVidro, paleta } from './materiais.js';
import { matSombra } from '../sombra.js';
import { Movel } from '../luz.js';
import { mancha } from '../espelho.js';
import { leve } from '../ceu.js';
import { CORPOS } from './familias.js';
import { sombraSem, avesso, mioloDe, trecho } from './soltas.js';

const lim = (x, a, b) => Math.max(a, Math.min(b, x));
export const NIVEIS = [1, .55, .28];
function geo(d, e = [1, 1, 1]){ const g = new THREE.BufferGeometry(); if(e[0] !== 1 || e[1] !== 1 || e[2] !== 1){ const p = d.pos, n = d.nor; for(let i = 0; i < p.length; i += 3){ p[i] *= e[0]; p[i + 1] *= e[2]; p[i + 2] *= e[1]; const x = n[i] / e[0], y = n[i + 1] / e[2], z = n[i + 2] / e[1], l = Math.hypot(x, y, z) || 1; n[i] = x / l; n[i + 1] = y / l; n[i + 2] = z / l; } }
  g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(d.nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(d.uv, 2)); g.setAttribute('aM', new THREE.BufferAttribute(d.mat, 1)); if(d.parte) g.setAttribute('aParte', new THREE.BufferAttribute(new Uint8Array(d.parte), 1)); g.setAttribute('aAO', new THREE.BufferAttribute(new Float32Array(d.vert).fill(1), 1)); g.setIndex(new THREE.BufferAttribute(d.vert > 65535 ? d.ind : new Uint16Array(d.ind), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }

export class Oficina {
  constructor(r, op = {}){ this.r = r; this.modelos = new Map(); this.op = op; this.contas = []; this.maos = new Maos(r, op.pasta || 'assets/corrida3d/'); aquecerAO(r); }
  /* espera a placa de vídeo terminar as contas de sombra pedidas até aqui */
  async pronta(){ while(this.contas.length) await Promise.all(this.contas.splice(0)); await this.maos.prontas(); }
  /* est: estilo do catálogo 2D; n: nível de detalhe */
  modelo(est, n = 0){
    const k = est + '|' + n; if(this.modelos.has(k)) return this.modelos.get(k); const q = NIVEIS[n], D = C2D.Estilos.DEF[est.split('@')[0]] || C2D.Estilos.DEF['f1-2022'], I = CORPOS(est, D, q); const e = I.escala, O = I.obra; const fino = O.fecha(); const m = { est, n, info: I, corpo: geo(fino, e), atlas: fino.atlas, tri: fino.tri, rodas: [], raioS: 0 };
    I.rodas.forEach((w, i) => { const d = w.d * e[0], l = w.w * e[1], R = roda(w.tipo || I.tipoRoda, d, l, q, { f: w.f, f1: /^f1/.test(est), rA: w.rA, coroa: w.coroa, spec: w.spec }); const g = geo(R); m.tri += R.tri * 2; m.rodas.push({ geo: g, x: w.x * e[0], y: w.y * e[1], r: d / 2, w: l, f: w.f, so: w.so }); });
    if(I.vidro && I.vidro.length){ const v = new Obra(q); v.add(I.vidro, M.PINT, { liso: 60 }); const f = v.fecha({}); m.vidro = geo(f, e); }
    if(n === 0 && I.volante){ const v = new Obra(1); volante(v, I.volante); const fv = v.fecha(); m.volante = geo(fv); m.volAtlas = fv.atlas; m.painel = I.volante.tipo === 'f1' || I.volante.tipo === 'f1b' || !!I.tela; m.vivo = I.volante.tipo === 'f1d' ? 'telinha' : I.volante.painel || 'hoje'; m.volPos = [I.volante.x * e[0], I.volante.z * e[2], I.volante.inc, (I.volante.y || 0) * e[1]]; const V = I.volante, k = cotovelo([I.cabeca[0], 0, I.cabeca[2]], V, I.era >= 5 ? .19 : .21); m.cotovelo = [k[0] * e[0], k[2] * e[2], k[1]]; m.mao = Object.assign({ tipo: tipoLuva(V, I.era) }, maoEm(V)); this.maos.de(m.mao.tipo); this.maos.de('manga'); }
    /* oclusão: o corpo vê as rodas no lugar */
    const mais = []; for(const w of m.rodas) for(const s of w.so ? [w.so] : [1, -1]){ const g = new THREE.BufferGeometry(), p = w.geo.attributes.position.array, o = new Float32Array(p.length); for(let i = 0; i < p.length; i += 3){ o[i] = p[i] * s + w.x; o[i + 1] = p[i + 1] + w.r; o[i + 2] = p[i + 2] * s - w.y * s; } g.setAttribute('position', new THREE.BufferAttribute(o, 3)); g.setIndex(w.geo.index); mais.push(g); }
    const ao = (g, o) => this.contas.push(assarAO(this.r, g, o)); ao(m.corpo, { dirs: n === 0 ? 72 : n === 1 ? 40 : 28, tam: n === 0 ? 768 : n === 1 ? 384 : 256, mais }); for(const w of m.rodas) ao(w.geo, { dirs: n === 2 ? 24 : 40, tam: 256 }); if(m.volante) ao(m.volante, { dirs: 32, tam: 256 }); mais.forEach(g => g.dispose());
    m.olho = I.cabeca ? [I.cabeca[0] * e[0], I.cabeca[2] * e[2], -I.cabeca[1] * e[1]] : [0, 1, 0]; const b = m.corpo.boundingBox; m.caixa = b; m.escala = e; m.vagas = I.vagas || null; this.modelos.set(k, m); return m;
  }
  fim(){ for(const m of this.modelos.values()){ m.corpo.dispose(); m.rodas.forEach(w => w.geo.dispose()); m.vidro && m.vidro.dispose(); m.volante && m.volante.dispose(); m.miolo && m.miolo.dispose(); for(const k in m.pedacos || {}) if(m.pedacos[k]) m.pedacos[k].geo.dispose(); } this.modelos.clear(); this.maos.fim(); this.contas = []; soltarAO(); }
}

const NADA = {}, Q = new THREE.Quaternion(), I0 = new THREE.Quaternion(), V0 = new THREE.Vector3(), V1 = new THREE.Vector3(), VX = new THREE.Vector3(), VY = new THREE.Vector3(), VZ = new THREE.Vector3(), MM = new THREE.Matrix4();
export class Carro {
  /* d: { est, cores, pintura (textura), lateral, sulcos, tela } */
  constructor(of, cena, cenaS, d){
    this.of = of; this.d = d; this.g = new THREE.Group(); this.g.matrixAutoUpdate = false; cena.add(this.g); this.s = new THREE.Group(); this.s.matrixAutoUpdate = false; cenaS && cenaS.add(this.s); this.corpoG = new THREE.Group(); this.g.add(this.corpoG); this.corpoS = new THREE.Group(); this.s.add(this.corpoS);
    const P = this.pal = paleta(d.cores); this.mov = [0, 1, 2].map(() => new Movel()); /* rodas, carroceria, volante */ const mk = (vivo, mov = 0, pin, mv) => materialCarro({ mov: mv || this.mov[mov], paleta: P, pintura: pin || d.pintura, lateral: d.lateral, tela: d.tela, sulcos: d.sulcos, ranhura: d.ranhura, flocos: d.flocos, vivo, cubo: d.cubo, cuboLod: d.cuboLod }); this.mat = mk(!!d.cubo, 1); this.matR = Array.from({ length: Math.max(4, 2 * this.of.modelo(d.est, 1).rodas.length) }, () => mk(false)); this.matV = null; this.mk = mk; this.mv = materialVidro({ vivo: !!d.cubo, cubo: d.cubo, cuboLod: d.cuboLod, alfa: d.vidro });
    this.nivel = -1; this.giro = 0; this.mat4 = new THREE.Matrix4(); this.ant = new THREE.Matrix4(); this.novo = true; this.est = { rol: 0, arf: 0, alt: 0, vr: 0, va: 0, vz: 0 }; this.usar(d.nivel || 0); this.man = mancha(this.m); this.g.add(this.man);
  }
  usar(n){
    if(n === this.nivel) return; this.nivel = n; const m = this.m = this.of.modelo(this.d.est, n); for(const g of [this.corpoG, this.corpoS]) while(g.children.length) g.remove(g.children[0]); (this.rodas || []).forEach(r => { r.a.removeFromParent(); r.b.removeFromParent(); });
    this.corpo = new THREE.Mesh(m.corpo, this.mat); this.corpo.renderOrder = -5; this.corpoG.add(this.corpo); const ms = n === 0 ? this.of.modelo(this.d.est, 1) : m; this.corpoS.add(this.corpoSm = new THREE.Mesh(ms.corpo, this.sSem && this.falta ? this.sSem : matSombra)); this.dentro = null; if(this.falta) this.abrir(); this.rodas = []; let i = 0;
    for(const w of m.rodas) for(const s of w.so ? [w.so] : [1, -1]){ const a = new THREE.Mesh(w.geo, this.matR[i]), b = new THREE.Mesh(w.geo, matSombra); a.renderOrder = -4; a.position.set(w.x, w.r, -w.y * s); b.position.copy(a.position); this.g.add(a); this.s.add(b); this.rodas.push({ a, b, s, w, u: this.matR[i].u }); i++; }
    if(m.vidro){ this.vidro = new THREE.Mesh(m.vidro, this.mv); this.vidro.renderOrder = 50; this.corpoG.add(this.vidro); }
    this.vol = null; this.bra = null; this.luv = null; if(m.volante){ if(!this.matV){ this.texV = leve(new THREE.CanvasTexture(estampa(m.volAtlas, m.info.volante)), true); Object.assign(this.texV, { colorSpace: THREE.SRGBColorSpace, flipY: false, anisotropy: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.matV = this.mk(!!this.d.cubo, 2, this.texV); } this.vol = new THREE.Mesh(m.volante, this.matV); this.volS = new THREE.Mesh(m.volante, matSombra); for(const v of [this.vol, this.volS]){ v.position.set(m.volPos[0], m.volPos[1], -m.volPos[3]); v.rotation.order = 'ZXY'; v.rotation.z = -m.volPos[2] * Math.PI / 180; } this.corpoG.add(this.vol); this.corpoS.add(this.volS); this.girado = 9; this.vestirMaos(m); }
  }
  /* luvas presas ao volante e mangas do cotovelo ao pulso; entram assim que os arquivos chegam */
  vestirMaos(m){
    const L = this.of.maos.de(m.mao.tipo), G = this.of.maos.de('manga'), faz = () => {
      if(this.m !== m || this.acabou || !L.ok || !G.ok) return; const c = this.d.cores.maos || {}, A = m.mao, P = LUVAS[A.tipo], cs = Math.cos(A.inc), sn = Math.sin(A.inc);
      if(!this.matL){ this.matL = [1, -1].map(() => materialMao(L, Object.assign({ mov: this.mov[2], couro: A.tipo === 'couro' }, c))); this.matM = materialMao(G, { mov: this.mov[1], manga: true, luva: c.manga, cor: c.lista, faixa: c.faixa || [.27, .0] }); for(const q of this.matL){ q.u.uPulso.value.set(P.pulso[0], P.pulso[2], -P.pulso[1]); q.u.uPara.value.set(P.dir[0], P.dir[2], -P.dir[1]).normalize(); } }
      this.luv = [1, -1].map((s, i) => { const f = (mt, pai) => { const o = new THREE.Mesh(L.geo, mt); o.position.set(0, A.z, -A.y * s); o.rotation.x = A.inc * s; o.scale.z = s; pai.add(o); return o; }; f(matSombra, this.volS); return f(this.matL[i], this.vol); });
      this.bra = [1, -1].map(s => { const f = (mt, pai) => { const o = new THREE.Mesh(G.geo, mt); o.userData.s = s; pai.add(o); return o; }, b = f(this.matM, this.corpoG); b.userData.irma = f(matSombra, this.corpoS); return b; });
      this.punho = [P.pulso[0], A.z + P.pulso[2] * cs + P.pulso[1] * sn, A.y + P.pulso[1] * cs - P.pulso[2] * sn]; this.girado = 9; }; L.ok && G.ok ? faz() : Promise.all([L.p, G.p]).then(faz);
  }
  /* o carro no mundo: matriz já pronta, velocidade (m/s), volante (rad), freio 0..1, acelerações para o balanço */
  por(mat, e, dt){
    this.mat4.copy(mat); this.novo = false; this.g.matrix.copy(mat); this.s.matrix.copy(mat); this.mov[0].por(mat);
    const S = this.est, k = lim(dt || 0, 0, .05), sem = e.sem || NADA, qR = (sem.FD ? 1 : 0) + (sem.TD ? 1 : 0) - (sem.FE ? 1 : 0) - (sem.TE ? 1 : 0), qA = (sem.FE || sem.FD ? 1 : 0) - (sem.TE || sem.TD ? 1 : 0), mole = e.mole || 1, alvoR = lim(-(e.ay || 0) * .0011 * mole, -.03 * mole, .03 * mole) + lim(qR * .040, -.055, .055), alvoA = lim(-(e.ax || 0) * .0007 * mole, -.02 * mole, .02 * mole) + qA * .020; S.rol += (alvoR - S.rol) * Math.min(1, k * 9); S.arf += (alvoA - S.arf) * Math.min(1, k * 9); const tr = Math.min(1, (e.v || 0) / 70); S.alt = (Math.sin((e.t || 0) * 61) * .4 + Math.sin((e.t || 0) * 37 + 1.3) * .6) * .0022 * tr; this.corpoG.position.y = S.alt - (e.sem ? S.cai = Math.min(.022, (S.cai || 0) + k * .2) : S.cai = 0); this.corpoG.rotation.set(S.rol, 0, -S.arf); this.corpoS.position.copy(this.corpoG.position); this.corpoS.rotation.copy(this.corpoG.rotation); this.corpoG.updateMatrix(); MM.multiplyMatrices(mat, this.corpoG.matrix); this.mov[1].por(MM);
    this.giro += (e.v || 0) * k / (this.rodas[0] ? this.rodas[0].w.r : .33); const w = Math.abs(e.v || 0) / .34 * (1 / 60), bor = e.borra != null ? e.borra : lim((w - .12) / .22, 0, 1);
    for(const r of this.rodas){ const st = r.w.f ? (e.delta || 0) : 0; const nome = (r.w.f ? 'F' : 'T') + (r.s > 0 ? 'E' : 'D'), tt = e.torto ? e.torto[nome] || 0 : 0, mur = e.furo === nome ? .90 : 1; r.a.rotation.x = r.b.rotation.x = tt * .24 * r.s; r.a.scale.y = r.b.scale.y = mur; r.a.position.y = r.b.position.y = r.w.r * mur; r.a.rotation.y = r.b.rotation.y = st + tt * .10 * r.s + (r.s < 0 ? Math.PI : 0); r.u.uGiro.value = r.s < 0 ? this.giro % 6.2831853 : -this.giro % 6.2831853; r.u.uBorra.value = bor; r.u.uFreio.value = e.brasa || 0; r.u.uPneuLiso.value = e.chuva ? 0 : 1; r.a.visible = r.b.visible = !(e.sem && e.sem[nome]); }
    if(this.vol) this.esterco(-1.75 * Math.tanh((e.volante != null ? e.volante : (e.delta || 0) * 5) / 1.75)); if(this.vol){ this.vol.updateMatrix(); this.mov[2].por(MM.multiplyMatrices(mat, this.corpoG.matrix).multiply(this.vol.matrix)); /* refaz MM: `esterco` usa a mesma */ if(e.led) this.matV.u.uLed.value.set(e.led[0], e.led[1], e.farol || 0, 0); } this.mat.u.uLuzTras.value = e.luz || 0; if(e.led) this.mat.u.uLed.value.set(e.led[0], e.led[1], e.farol || 0, 0); else { this.mat.u.uLed.value.z = e.farol || 0; this.mat.u.uLed.value.w = e.giro || 0; }
  }
  /* gira o volante e leva os antebraços junto: do cotovelo parado até o punho da luva */
  esterco(a){
    if(Math.abs(a - this.girado) < .0015) return; this.girado = a; const m = this.m, v = this.vol; v.rotation.x = this.volS.rotation.x = a; v.updateMatrix(); if(!this.bra) return;
    this.bra.forEach((b, i) => { const s = b.userData.s, k = V0.set(m.cotovelo[0], m.cotovelo[1], -m.volPos[3] - s * m.cotovelo[2]), p = V1.set(this.punho[0], this.punho[1], -s * this.punho[2]).applyMatrix4(v.matrix); VX.subVectors(p, k); const d = VX.length(); VX.divideScalar(d); b.position.copy(k); b.quaternion.setFromUnitVectors(VY.set(1, 0, 0), VX); b.scale.set((d - .024) / .25, 1, s); const c = b.userData.irma; c.position.copy(b.position); c.quaternion.copy(b.quaternion); c.scale.copy(b.scale);
      /* a direção do antebraço vista pela luva: o punho dobra até ela, no máximo 62 graus */
      const o = this.luv[i]; o.updateMatrix(); MM.multiplyMatrices(v.matrix, o.matrix).invert(); VZ.copy(VX).negate().transformDirection(MM); const u = this.matL[i].u; Q.setFromUnitVectors(u.uPara.value, VZ); const g = 2 * Math.acos(Math.min(1, Q.w)); if(g > 1.08) Q.slerp(I0, 1 - 1.08 / g); u.uDobra.value.set(Q.x, Q.y, Q.z, Q.w); });
  }
  /* peças que não aparecem agora: b = um bit por número de PARTE (kit.js) */
  esconder(b){ this.oculto = b; this.mat.u.uSem.value = b | (this.falta || 0); if(this.uA) this.uA.value = this.mat.u.uSem.value; }
  /* peças que a batida arrancou: somem do corpo e da sombra, e aparece o que estava por baixo */
  faltar(b){
    if(b === (this.falta || 0)) return; this.falta = b; this.mat.u.uSem.value = b | (this.oculto || 0); if(!b){ this.corpoSm.material = matSombra; if(this.dentro){ this.dentro.removeFromParent(); this.dentro = null; } return; }
    if(!this.sSem){ this.uF = { value: 0 }; this.uA = { value: 0 }; this.sSem = sombraSem(this.uF); this.matA = avesso(this.uA, this.mov[1]); } this.uF.value = b; this.uA.value = b | (this.oculto || 0); this.corpoSm.material = this.sSem; if(this.dentro) this.dentro.removeFromParent(); this.abrir();
  }
  abrir(){ const m = this.m, g = this.dentro = new THREE.Group(), a = new THREE.Mesh(m.corpo, this.matA); a.renderOrder = -5; g.add(a); const mi = this.nivel < 2 ? mioloDe(this.of, this.d.est, geo) : null; if(mi){ const [i, f] = trecho(mi, this.falta), v = new THREE.BufferGeometry(); for(const n in mi.attributes) v.setAttribute(n, mi.attributes[n]); v.setIndex(mi.index); v.boundingSphere = mi.boundingSphere; v.setDrawRange(i, f); const b = new THREE.Mesh(v, this.mat); b.renderOrder = -5; g.add(b); } this.corpoG.add(g); }
  /* amassados: l = marcas da simulação ({ lx, ly, r }), levadas até a pele do carro naquele ponto */
  amassar(l, metal){
    const u = this.mat.u, m = this.of.modelo(this.d.est, 1), T = m.lados || (m.lados = lados(m)), hx = (m.caixa.max.x - m.caixa.min.x) / 2, hz = m.caixa.max.z, n = Math.min(6, l.length); u.uMosN.value = n; u.uMosP.value.set(metal ? .26 : .13, metal ? 1 : 0);
    for(let i = 0; i < n; i++){ const q = l[l.length - 1 - i], x = lim(q.lx, m.caixa.min.x + .05, m.caixa.max.x - .05), w = T[Math.round((x - T.x0) * 10)] || .3, z = lim(-q.ly, -w, w), ponta = Math.abs(q.lx) / hx > Math.abs(q.ly) / hz && Math.abs(q.lx) / hx > .7; u.uMos.value[i].set(x, z, .26 + q.r * .9, ponta ? (x > 0 ? 0 : Math.PI) : Math.atan2(z < 0 ? -1 : 1, .001)); }
  }
  /* x: quanto do carro já queimou (0 a 1); y: brasas acesas agora */
  queimar(x, y){ for(const m of [this.mat, this.matV, ...this.matR]) if(m) m.u.uQueima.value.set(x, y); }
  /* deixa pronto o que aparece numa batida (motor, vigas), para não engasgar na hora */
  preparar(){ mioloDe(this.of, this.d.est, geo); }
  ver(v){ this.g.visible = v; this.s.visible = v; }
  fim(){ this.acabou = true; this.g.removeFromParent(); this.s.removeFromParent(); this.mat.dispose(); (this.matL || []).concat(this.matM || []).forEach(q => q.dispose()); this.matV && this.matV.dispose(); this.texV && this.texV.dispose(); this.mov.forEach(q => q.fim()); this.matR.forEach(m => m.dispose()); this.mv.dispose(); if(this.sSem){ this.sSem.dispose(); this.matA.dispose(); } }
}
/* meia largura da carroceria a cada 10 cm de comprimento */
function lados(m){ const p = m.corpo.attributes.position.array, x0 = m.caixa.min.x, T = new Float32Array(Math.ceil((m.caixa.max.x - x0) * 10) + 2); for(let i = 0; i < p.length; i += 3) if(p[i + 1] > .1){ const k = Math.round((p[i] - x0) * 10), z = Math.abs(p[i + 2]); if(z > T[k]) T[k] = z; } T.x0 = x0; return T; }
/* matriz do carro sobre o terreno: posição do mundo 2D + altura e inclinação da pista */
export function assento(T, x, y, psi, s, d, alvo){
  const c = Math.cos(psi), n = Math.sin(psi); let hd; { const u = ((s % T.P.L) + T.P.L) % T.P.L / T.ds; hd = T.hd[Math.floor(u) % T.N]; } const rel = psi - hd, a = 1.5, b = .8, z = (dx, dy) => T.altura(s + dx * Math.cos(rel) - dy * Math.sin(rel), d + dx * Math.sin(rel) + dy * Math.cos(rel)); const f = z(a, 0), t = z(-a, 0), e = z(0, b), r = z(0, -b), m = (f + t + e + r) / 4;
  VX.set(c * 2 * a, f - t, -n * 2 * a).normalize(); VZ.set(n * 2 * b, r - e, c * 2 * b).normalize(); VY.crossVectors(VZ, VX).normalize(); VZ.crossVectors(VX, VY); alvo.makeBasis(VX, VY, VZ); alvo.setPosition(x, m, -y); return alvo;
}
