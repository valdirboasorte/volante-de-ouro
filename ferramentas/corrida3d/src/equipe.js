/* Corrida 3D: a equipe do box. Os mecânicos esperam na vaga, trabalham em volta do carro parado (pistola, roda que
   sai, roda que entra, macacos) e se afastam na saída. O macacão é da cor da equipe; antes dos anos 70, sem capacete. */
import * as THREE from 'three';
import { material } from './luz.js';
import { matSombra } from './sombra.js';

const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mist = (a, b, t) => a + (b - a) * t, suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const MAC = 0, PRETO = 1, CAP = 2, VIS = 3, PELE = 4, METAL = 5, BORR = 6, DET = 7, ARO = 8;

/* um corpo feito de tubos com ponta redonda; x para a frente, y para cima */
class Corpo {
  constructor(){ this.p = []; this.n = []; this.a = []; this.i = []; }
  anel(c, u, v, r, nx, k, parte){ const b = this.p.length / 3; for(let q = 0; q < k; q++){ const t = q / k * 6.28318, a = Math.cos(t), s = Math.sin(t), x = u[0] * a + v[0] * s, y = u[1] * a + v[1] * s, z = u[2] * a + v[2] * s; this.p.push(c[0] + x * r, c[1] + y * r, c[2] + z * r); const nn = [x + nx[0], y + nx[1], z + nx[2]], m = Math.hypot(...nn) || 1; this.n.push(nn[0] / m, nn[1] / m, nn[2] / m); this.a.push(parte); } return b; }
  tubo(a, b, ra, rb, parte, k = 8){
    let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const L = Math.hypot(...d) || 1e-6; d = d.map(q => q / L); const e = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let u = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]; const m = Math.hypot(...u); u = u.map(q => q / m); const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]; const em = (c, t) => [c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t], nd = t => d.map(q => q * t);
    const an = [this.anel(em(a, -ra * .92), u, v, ra * .30, nd(-3), k, parte), this.anel(em(a, -ra * .55), u, v, ra * .80, nd(-.8), k, parte), this.anel(a, u, v, ra, [0, 0, 0], k, parte), this.anel(b, u, v, rb, [0, 0, 0], k, parte), this.anel(em(b, rb * .55), u, v, rb * .80, nd(.8), k, parte), this.anel(em(b, rb * .92), u, v, rb * .30, nd(3), k, parte)];
    for(let q = 0; q < 5; q++) for(let j = 0; j < k; j++){ const x = an[q] + j, y = an[q] + (j + 1) % k, z = an[q + 1] + j, w = an[q + 1] + (j + 1) % k; this.i.push(x, y, z, y, w, z); } for(const [q, s] of [[an[0], 1], [an[5], 0]]) for(let j = 1; j < k - 1; j++) s ? this.i.push(q, q + j + 1, q + j) : this.i.push(q, q + j, q + j + 1); return this;
  }
  /* peça de revolução em torno do eixo x: [raio, x] */
  disco(c, perfil, parte, k = 20){ const an = perfil.map(([r, x], q) => { const p = perfil[Math.max(0, q - 1)], s = perfil[Math.min(perfil.length - 1, q + 1)], dr = s[0] - p[0], dx = s[1] - p[1], m = Math.hypot(dr, dx) || 1; const b = this.p.length / 3; for(let j = 0; j < k; j++){ const t = j / k * 6.28318, y = Math.cos(t), z = Math.sin(t); this.p.push(c[0] + x, c[1] + y * r, c[2] + z * r); this.n.push(-dr / m, y * dx / m, z * dx / m); this.a.push(parte); } return b; }); for(let q = 0; q < an.length - 1; q++) for(let j = 0; j < k; j++){ const a = an[q] + j, b = an[q] + (j + 1) % k, d = an[q + 1] + j, e = an[q + 1] + (j + 1) % k; this.i.push(a, b, d, b, e, d); } return this; }
  cabeca(c, incl = 0){ const s = Math.sin(incl), k = Math.cos(incl), f = (x, y, z) => [c[0] + x * k + y * s, c[1] - x * s + y * k, c[2] + z]; this.tubo(f(-.02, -.045, 0), f(-.008, .035, 0), .118, .122, CAP, 10); this.tubo(f(.062, .005, -.052), f(.062, .005, .052), .062, .062, VIS, 7); return this; }
  fechar(){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(this.a, 1)); g.setIndex(this.i); return g; }
}
const perna = (C, q, j, p, s) => C.tubo([q[0], q[1], q[2] * s], [j[0], j[1], j[2] * s], .106, .074, MAC).tubo([j[0], j[1], j[2] * s], [p[0], p[1] + .05, p[2] * s], .072, .055, MAC).tubo([p[0] - .05, p[1], p[2] * s], [p[0] + .13, p[1] - .008, p[2] * s], .044, .038, PRETO, 6);
const braco = (C, o, c, m, s) => C.tubo([o[0], o[1], o[2] * s], [c[0], c[1], c[2] * s], .058, .046, MAC, 7).tubo([c[0], c[1], c[2] * s], [m[0], m[1], m[2] * s], .044, .036, MAC, 7).tubo([m[0], m[1], m[2] * s], [m[0] + .05, m[1] - .01, m[2] * s], .042, .036, PRETO, 6);
const tronco = (C, a, b) => { C.tubo([a[0], a[1], -.07], [a[0], a[1], .07], .122, .122, MAC); for(const s of [1, -1]) C.tubo([a[0], a[1], s * .045], [b[0], b[1], s * .070], .122, .128, MAC, 9); C.tubo([a[0], a[1] + .02, -.045], [a[0], a[1] + .02, .045], .136, .136, PRETO); C.tubo([b[0], b[1] + .05, -.14], [b[0], b[1] + .05, .14], .094, .094, DET); C.tubo([b[0] + .01, b[1] + .10, 0], [b[0] + .03, b[1] + .20, 0], .05, .05, PELE, 6); };
const POSES = {
  /* ajoelhado na roda, com a pistola */
  pistola(){ const C = new Corpo(); perna(C, [-.20, .50, .10], [.12, .10, .15], [-.28, .05, .16], 1); perna(C, [-.20, .52, .10], [.20, .52, .14], [.20, .04, .15], -1); tronco(C, [-.22, .56, 0], [.06, .90, 0]); C.cabeca([.16, 1.16, 0], .25); for(const s of [1, -1]) braco(C, [.08, .96, .19], [.30, .74, .21], [.50, .50, .06], s); C.tubo([.46, .42, 0], [.86, .36, 0], .050, .042, METAL, 9).tubo([.54, .40, 0], [.50, .22, 0], .026, .024, PRETO, 6).tubo([.50, .22, 0], [.10, .03, .28], .014, .014, PRETO, 5); return C.fechar(); },
  /* curvado, com as mãos abertas na altura da roda */
  curvado(){ const C = new Corpo(); perna(C, [-.30, .84, .10], [-.06, .48, .15], [-.20, .04, .17], 1); perna(C, [-.30, .84, .10], [.02, .50, .15], [.10, .04, .17], -1); tronco(C, [-.30, .88, 0], [.04, 1.14, 0]); C.cabeca([.18, 1.36, 0], .35); for(const s of [1, -1]) braco(C, [.07, 1.18, .19], [.24, .86, .30], [.42, .52, .31], s); return C.fechar(); },
  /* em pé */
  empe(){ const C = new Corpo(); for(const s of [1, -1]){ perna(C, [-.03, .92, .09], [.03, .49, .11], [-.02, .04, .13], s); braco(C, [.03, 1.42, .20], [.10, 1.14, .27], [.32, 1.04, .15], s); } tronco(C, [-.03, .96, 0], [.02, 1.36, 0]); C.cabeca([.06, 1.66, 0], .06); return C.fechar(); },
  /* no macaco: a alavanca vai da mão até debaixo do carro */
  macaco(){ const C = new Corpo(); perna(C, [-.18, .88, .10], [.05, .49, .12], [.10, .04, .14], 1); perna(C, [-.18, .88, .10], [-.16, .47, .13], [-.40, .04, .14], -1); tronco(C, [-.18, .92, 0], [-.02, 1.28, 0]); C.cabeca([.06, 1.57, 0], .2); for(const s of [1, -1]) braco(C, [.0, 1.33, .20], [.14, 1.04, .25], [.36, .84, .16], s); C.tubo([.40, .84, -.24], [.40, .84, .24], .020, .020, METAL, 6).tubo([.40, .84, 0], [.96, .13, 0], .026, .026, METAL, 6).tubo([.96, .11, -.26], [.96, .11, .26], .030, .030, METAL, 6).tubo([.96, .13, 0], [1.42, .10, 0], .034, .028, METAL, 6); for(const s of [1, -1]) C.tubo([.96, .08, s * .27], [.96, .08, s * .31], .075, .075, PRETO, 9); return C.fechar(); },
  /* no reabastecimento: o galão no ombro e o bico na frente */
  tanque(){ const C = new Corpo(); for(const s of [1, -1]) perna(C, [-.10, .90, .09], [.06, .49, .12], s > 0 ? [.12, .04, .14] : [-.16, .04, .14], s); tronco(C, [-.10, .94, 0], [.0, 1.32, 0]); C.cabeca([.04, 1.62, -.03], .1); braco(C, [.02, 1.38, .20], [.24, 1.18, .26], [.50, .98, .10], 1); braco(C, [.02, 1.38, .20], [.22, 1.20, .28], [.40, 1.10, .10], -1); C.tubo([.28, 1.16, 0], [.72, .90, 0], .085, .070, CAP, 10).tubo([.72, .90, 0], [.92, .78, 0], .036, .030, METAL, 7); return C.fechar(); },
  roda(){ return new Corpo().disco([0, 0, 0], [[.17, -.13], [.24, -.16], [.315, -.155], [.335, -.12], [.34, 0], [.335, .12], [.315, .155], [.24, .16], [.17, .13]], BORR, 22).disco([0, 0, 0], [[.02, -.07], [.07, -.075], [.18, -.055], [.215, -.10], [.236, -.158]], ARO, 18).disco([0, 0, 0], [[.236, .158], [.215, .10], [.18, .055], [.07, .075], [.02, .07]], ARO, 18).fechar(); }
};
const MAX = { pistola: 44, curvado: 84, empe: 40, macaco: 20, tanque: 12, roda: 84 };
const cor = h => { const c = new THREE.Color(h || '#888'); return [c.r, c.g, c.b]; };
/* quem faz o quê em cada época: [pose, x, y, giro, roda?]; u = quanto da parada já passou (0 esperando, 1 saindo) */
function elenco(c, r, ano, sk, u, fase){
  const L = [], R = r.k.m.rodas, sp = c.sp, espera = fase === 'entrando' ? 1 : fase === 'saindo' ? 1 : 0, hw = sp.larg / 2, fr = sp.comp / 2, kart = c.fam === 'kart', f1 = sk === 'f1' && c.fam === 'aberto', aberto = c.fam === 'aberto'; const saiu = fase === 'saindo', tr = u > .02 && u < .98;
  if(kart){ L.push(['pistola', -.25, hw + .75 + espera, -Math.PI / 2]); return L; }
  const velho = ano < 1972;
  if(sk === 'nascar' || c.fam === 'stock' && /cup|xfinity|truck|arca/.test(sp.estilo || '')){
    const s = u < .52 ? -1 : 1, k = tr ? 1 - suave(.42, .50, u) + suave(.54, .62, u) : 0, af = espera * 1.2 + (tr ? (1 - k) * 1.3 : 0);
    for(const g of R){ L.push(['pistola', g.x, s * (g.y + g.w / 2 + .62 + af), s > 0 ? -Math.PI / 2 : Math.PI / 2]); const v = suave(.1, .25, (u % .52) / .52); L.push(['curvado', g.x + (g.f ? .72 : -.72), s * (g.y + .85 + af + (1 - v) * .3), s > 0 ? -Math.PI / 2 : Math.PI / 2, .46]); }
    L.push(['macaco', .1, s * (hw + 1.05 + af), s > 0 ? -Math.PI / 2 : Math.PI / 2]); L.push(['tanque', -fr + .75, hw + .85 + espera, -Math.PI / 2]); return L;
  }
  const n = velho || !f1 ? 1 : ano < 1994 ? 2 : 3;
  for(const g of R) for(const s of g.so ? [g.so] : [1, -1]){
    const a = s > 0 ? -Math.PI / 2 : Math.PI / 2, y0 = g.y + g.w / 2, af = espera * 1.05; L.push(['pistola', g.x, s * (y0 + .78 + af), a]);
    if(n > 1){ const v = suave(.30, .62, u); L.push(['curvado', g.x + .74, s * (y0 + .62 + af + (tr ? (1 - v) * .75 : 0)), a, saiu ? 0 : .46]); }
    if(n > 2){ const v = suave(.10, .40, u); L.push(['curvado', g.x - .74, s * (y0 + .62 + af + (tr ? v * .85 : 0)), a, tr && u > .12 || saiu ? .46 : 0]); }
    if(n === 1 && !velho && u < .98) L.push(['roda', g.x + .66, s * (y0 + .60 + af * .4), a]);
  }
  if(f1 && !velho){ L.push(['macaco', fr + 1.02 + espera * .2, saiu ? hw + 1.4 : 0, Math.PI]); L.push(['macaco', -fr - 1.02 - espera * .3, 0, 0]); for(const s of ano < 1994 ? [] : [1, -1]) L.push(['empe', .15, s * (hw + 1.0 + espera * .5), s > 0 ? -Math.PI / 2 : Math.PI / 2]); if(ano >= 1994 && ano <= 2009) L.push(['tanque', -.55, hw + 1.25 + espera, -Math.PI / 2]); }
  else if(velho){ L.push(['empe', fr + .8, .3 + (saiu ? 2 : 0), Math.PI]); L.push(['tanque', -fr + .7, hw + .75 + espera, -Math.PI / 2]); }
  else { L.push(['tanque', aberto ? -.5 : -fr + .9, hw + .95 + espera, -Math.PI / 2]); L.push(['empe', fr + 1.6, hw + .7, Math.PI * .9]); }
  return L;
}
export class Equipe {
  constructor(cena, cenaS){
    const mat = this.mat = material({ color: 0xffffff, roughness: .85, metalness: 0 }, { chave: 'mecanico', vPars: 'attribute float aP; attribute vec3 aMac; attribute vec4 aCap; varying vec3 vCorP; varying float vPt;',
      vFim: 'vPt = aP; vCorP = aP < .5 ? aMac : aP < 1.5 ? vec3(.022, .022, .024) : aP < 2.5 ? (aCap.w > .5 ? aCap.rgb : vec3(.050, .030, .017)) : aP < 3.5 ? (aCap.w > .5 ? vec3(.012, .013, .016) : vec3(.44, .24, .15)) : aP < 4.5 ? vec3(.44, .24, .15) : aP < 5.5 ? vec3(.42, .43, .45) : aP < 6.5 ? vec3(.022, .022, .023) : aP < 7.5 ? (aCap.w > .5 ? mix(aMac, aCap.rgb, .85) : aMac * .9) : vec3(.075, .075, .08);',
      fPars: 'varying vec3 vCorP; varying float vPt;', fCor: 'diffuseColor.rgb = vCorP;', fRug: 'roughnessFactor = vPt > 1.5 && vPt < 3.5 ? .24 : vPt > 4.5 && vPt < 5.5 ? .36 : vPt > 7.5 ? .38 : .86;', fMetal: 'metalnessFactor = vPt > 4.5 && vPt < 5.5 ? .8 : 0.;' });
    this.l = {}; for(const k in POSES){ const g = POSES[k](), n = MAX[k], m = new THREE.InstancedMesh(g, mat, n), s = new THREE.InstancedMesh(g, matSombra, n); g.setAttribute('aMac', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aCap', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); s.instanceMatrix = m.instanceMatrix; m.count = s.count = 0; m.frustumCulled = s.frustumCulled = false; m.visible = s.visible = false; cena.add(m); cenaS.add(s); this.l[k] = { m, s, g, n, q: 0 }; }
    this.M = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.f = new THREE.Vector3(1, 1, 1); this.Q = new THREE.Quaternion(); this.eixo = new THREE.Vector3(0, 1, 0); this.vaga = new Map(); this.tom = new Map(); this.w = new THREE.Vector3();
  }
  poe(k, x, y, z, giro, t, esc = 1){ const L = this.l[k]; if(L.q >= L.n) return; this.v.set(x, y, z); this.Q.setFromAxisAngle(this.eixo, giro); this.f.setScalar(esc); this.M.compose(this.v, this.Q, this.f); L.m.setMatrixAt(L.q, this.M); L.g.attributes.aMac.setXYZ(L.q, t.mac[0], t.mac[1], t.mac[2]); L.g.attributes.aCap.setXYZW(L.q, t.cap[0], t.cap[1], t.cap[2], t.elmo); L.q++; }
  cores(c, ano){ let t = this.tom.get(c); if(t) return t; const p = c.pintura && c.pintura.c, k = v => v.map(q => Math.min(.72, q * .86 + .012)); t = ano < 1972 ? { mac: cor(['#d9d3c2', '#5d7391', '#cfc6ae', '#e9e6dc'][Math.abs((c.num || 0) * 7) % 4]), cap: [0, 0, 0], elmo: 0 } : { mac: k(cor(p ? p[0] : c.cor)), cap: k(cor(p && p[1] ? p[1] : '#16181b')), elmo: 1 }; this.tom.set(c, t); return t; }
  /* K: a corrida; vis: os carros desenhados neste quadro */
  andar(K, vis){
    const { S, P } = K, T = K.M.T, B = P.box, ano = K.op.ano || P.ano || 2024, sk = K.op.sk; let algum = false; for(const k in this.l) this.l[k].q = 0;
    if(B && S.regras) for(const r of vis){
      const c = r.c, b = c && c.box; if(!b || b.fase === 'fila'){ if(!b) this.vaga.delete(c); continue; } if(r.d > 260 && !this.vaga.has(c)) continue; let v = this.vaga.get(c), u = 0; const L = P.L, falta = ((c.vagaBox - c.s) % L + L) % L;
      if(b.fase === 'parado'){ if(!v || !v.certa){ v = { x: r.e.x, y: r.e.y, psi: r.e.psi, h: r.m.elements[13], certa: true }; this.vaga.set(c, v); } u = b.servir ? 0 : lim((S.t - (b.desde || 0)) / Math.max(.5, (b.ate || 0) - (b.desde || 0)), 0, 1); }
      else if(b.fase === 'entrando'){ if(falta > 110 || b.servir && b.servir.t === 'dt') continue; if(!v){ const d = B.dEm(c.vagaBox); if(d == null) continue; const p = T.mundo(c.vagaBox - .5, d + (Math.sign(B.lado) || 1) * B.larg * .25, 0, this.w); v = { x: p.x, y: -p.z, psi: p.rumo, h: p.y, certa: false }; this.vaga.set(c, v); } }
      else { if(!v) continue; if(L - falta > 55 && falta > 40) { this.vaga.delete(c); continue; } u = 1; }
      const t = this.cores(c, ano), cs = Math.cos(v.psi), sn = Math.sin(v.psi), fase = b.fase === 'parado' && b.servir ? 'entrando' : b.fase; algum = true; let q = 0;
      for(const [pose, lx, ly, a, roda] of elenco(c, r, ano, sk, u, fase)){ q++; const tr = fase === 'parado' && pose === 'pistola' ? Math.sin(K.t * 31 + q * 1.7) * .018 : Math.sin(K.t * 1.7 + q * 2.1) * .03, x = v.x + lx * cs - ly * sn, y = v.y + lx * sn + ly * cs, h = v.h, g = v.psi + a + tr, esc = .97 + ((q * 37) % 11) / 160; if(pose === 'roda'){ this.poe('roda', x, h + .17, -y, g, t); continue; } this.poe(pose, x, h, -y, g, t, esc); if(roda){ const xx = x + Math.cos(g) * roda, yy = y + Math.sin(g) * roda; this.poe('roda', xx, h + .50, -yy, g, t); } }
    }
    if(!algum && !this.tinha) return; this.tinha = algum;
    for(const k in this.l){ const L = this.l[k]; L.m.count = L.s.count = L.q; L.m.visible = L.s.visible = L.q > 0; if(L.q){ L.m.instanceMatrix.needsUpdate = true; L.g.attributes.aMac.needsUpdate = true; L.g.attributes.aCap.needsUpdate = true; } }
  }
  /* o carro sobe nos macacos enquanto trocam as rodas */
  static sobe(c, S, ano){ const b = c.box; if(!b || b.fase !== 'parado' || b.servir || ano < 1972 || c.fam === 'kart') return 0; const u = (S.t - (b.desde || 0)) / Math.max(.5, (b.ate || 0) - (b.desde || 0)); return .065 * suave(.02, .10, u) * (1 - suave(.88, .97, u)); }
  fim(){ for(const k in this.l){ const L = this.l[k]; for(const m of [L.m, L.s]) m.removeFromParent(); L.m.dispose(); L.g.dispose(); } this.mat.dispose(); }
}
