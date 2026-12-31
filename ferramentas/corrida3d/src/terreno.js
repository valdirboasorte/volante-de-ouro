/* Corrida 3D: o relevo. A física da corrida é plana; aqui a pista ganha subida, descida e inclinação
   (só no desenho), e o terreno em volta acompanha. Tudo sai da mesma pista do 2D. */
import * as THREE from 'three';

const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mod = (a, n) => ((a % n) + n) % n, suave = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
export function rnd(s){ let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const hashTxt = s => { let h = 2166136261; for(let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/* inclinação das curvas dos ovais (graus) */
const BANCO = [[/tal|talladega/, 33], [/day/, 31], [/bri|bristol/, 26], [/cha|charlotte/, 24], [/atl/, 24], [/dov/, 24], [/dar|darlington/, 23], [/tex|txw/, 24], [/mic|mis/, 18], [/kan/, 17], [/chi/, 18], [/lvs|lv/, 20], [/hom/, 18], [/nas/, 14], [/iow/, 13], [/gat/, 10], [/ric/, 14], [/mar/, 12], [/ind|indy/, 9.2], [/poc/, 11], [/fon|cal|ont/, 14], [/roc/, 23], [/ken/, 14], [/pho|phx/, 9], [/nsh/, 12], [/wil/, 14], [/mil/, 9], [/avu/, 24]];

export class Terreno {
  constructor(P, tema, relevo){
    this.P = P; const F = this.F = 2, n = P.n, N = this.N = n * F, ds = this.ds = P.ds / F, h = hashTxt(P.id), R = rnd(h);
    const X = this.X = new Float32Array(N), Y = this.Y = new Float32Array(N), H = this.hd = new Float32Array(N), K = this.k = new Float32Array(N), Z = this.z = new Float32Array(N), B = this.b = new Float32Array(N);
    for(let i = 0; i < N; i++){
      const a = Math.floor(i / F), f = (i % F) / F, p = q => mod(a + q, n), c = (A, f) => { const p0 = A[p(-1)], p1 = A[p(0)], p2 = A[p(1)], p3 = A[p(2)]; return p1 + .5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0))); };
      X[i] = c(P.x, f); Y[i] = c(P.y, f); K[i] = P.k[a] * (1 - f) + P.k[p(1)] * f;
    }
    for(let i = 0; i < N; i++){ const a = mod(i - 1, N), b = mod(i + 1, N); H[i] = Math.atan2(Y[b] - Y[a], X[b] - X[a]); }
    /* busca rápida por posição */
    const C = this.cel = 24, g = this.grade = new Map(); for(let i = 0; i < N; i += 1){ const k = this.ch(X[i], Y[i]); let l = g.get(k); if(!l) g.set(k, l = []); l.push(i); }
    /* perfil de altura: o real (relevo-dados) ou suaves ondulações do lugar */
    const amp = P.oval || P.kart ? .4 : tema.bioma === 'alpino' || tema.bioma === 'montanha' ? 14 : P.tipo === 'street' ? 1.6 : tema.solo === 'areia' || tema.bioma === 'deserto' ? 3 : tema.costa ? 4 : 7;
    if(relevo && relevo.p){ const p = relevo.p, m = p.length; for(let i = 0; i < N; i++){ const u = i / N * m, a = Math.floor(u), f = u - a, c = q => p[mod(a + q, m)]; Z[i] = .5 * ((2 * c(0)) + (c(1) - c(-1)) * f + (2 * c(-1) - 5 * c(0) + 4 * c(1) - c(2)) * f * f + (3 * c(0) - c(-1) - 3 * c(1) + c(2)) * f * f * f) * (relevo.e || .1); } }
    else { const fs = [1, 2, 3, 4, 6].map((q, i) => [q, R() * 6.283, amp * [.55, .5, .34, .2, .1][i] * (.6 + .8 * R())]); for(let i = 0; i < N; i++){ let z = 0; for(const [q, a, m] of fs) z += Math.sin(i / N * 6.2831853 * q + a) * m; Z[i] = z; } }
    /* a reta de largada é quase plana, sem degrau nas pontas */
    { const w = new Float32Array(N), L = P.L; const z0 = Z[0]; for(let i = 0; i < N; i++){ let s = i * ds; if(s > L / 2) s -= L; w[i] = 1 - suave((Math.abs(s + 60) - 230) / 260); } for(let i = 0; i < N; i++) if(!(relevo && relevo.p)) Z[i] = z0 + (Z[i] - z0) * (1 - .94 * w[i]); }
    for(let q = 0; q < 10; q++){ const c = Z.slice(); for(let i = 0; i < N; i++) Z[i] = c[i] * .4 + (c[mod(i - 1, N)] + c[mod(i + 1, N)] + c[mod(i - 3, N)] + c[mod(i + 3, N)]) * .15; }
    if(!(relevo && relevo.p)) this.nivela(Z);
    this.pontes = this.cruzas(Z);
    const base = this.base = Z.reduce((a, b) => a + b, 0) / N; for(let i = 0; i < N; i++) Z[i] -= base; this.zb = Z.slice();
    /* inclinação: para dentro da curva */
    const bo = P.oval ? (BANCO.find(b => b[0].test(P.id)) || [0, 12])[1] * Math.PI / 180 : 0;
    for(let i = 0; i < N; i++) B[i] = P.oval ? -Math.sign(P.dentro || 1) * Math.tan(bo * lim(Math.abs(K[i]) * 260, .16, 1)) : -Math.sign(K[i]) * Math.min(P.tipo === 'street' ? .02 : .045, Math.abs(K[i]) * 2.6);
    /* curva de verdade com inclinação de oval (Zandvoort, Madri): [de, até, graus] */ const inc = !P.oval && relevo && relevo.inc || []; for(const [a, b, g] of inc){ /* o lado é o da curva inteira: nas pontas a pista já é quase reta e o sinal enganava */ let v = 0; for(let i = Math.round(a / ds); i <= Math.round(b / ds); i++) v += K[mod(i, N)]; for(let i = Math.round(a / ds); i <= Math.round(b / ds); i++) B[mod(i, N)] = -Math.sign(v) * Math.tan(g * Math.PI / 180); }
    for(let q = 0; q < (P.oval ? 26 : 12); q++){ const c = B.slice(); for(let i = 0; i < N; i++) B[i] = (c[i] + c[mod(i - 1, N)] + c[mod(i + 1, N)] + c[mod(i - 4, N)] + c[mod(i + 4, N)]) / 5; }
    if(P.oval) for(let i = 0; i < N; i++) Z[i] += Math.abs(B[i]) * P.meia; else for(const [a, b] of inc) for(let i = Math.round(a / ds) - 60; i <= Math.round(b / ds) + 60; i++){ const k = mod(i, N); Z[k] += Math.max(0, Math.abs(B[k]) - .045) * P.meia; }
    this.junta(); for(const q of this.pontes) for(const c of [q.cima, q.baixo]) for(let e = -45; e <= 45; e++){ const k = mod(c + e, N) * 2; this.perto2[k] = this.perto2[k + 1] = 0; }
    this.tun = (relevo && relevo.tun || []).map(t => ({ a: t[0], b: t[1], alt: t[2] || 6.2, ab: t[3] || [] })); this.malhaAltura(tema, R, relevo);
  }
  /* túneis do lugar real: em qual o ponto i da volta está, a quantos metros da entrada (x) e da boca mais perto (f) */
  tunel(i){ const L = this.P.L; for(const t of this.tun){ const x = mod(i * this.ds - t.a, L), C = t.b - t.a; if(x <= C) return { t, x, f: Math.min(x, C - x) }; } return null; }
  /* a varanda do túnel: onde a parede dá lugar a colunas, quantos metros de piso há além do muro */
  varanda(i, l){ if(!this.tun.length) return 0; const q = this.tunel(i); if(q) for(const [ld, a, b, r] of q.t.ab) if(ld === l && q.t.a + q.x >= a && q.t.a + q.x <= b) return r; return 0; }
  /* as ondulações inventadas seguem a volta, e duas retas vizinhas (AVUS, Modena, Interlagos) podiam cair em alturas bem
     diferentes, com um paredão entre elas. Aqui um ponto a cada 26 m (10 m no kart, em que as duas pernas do grampo quase se tocam) é puxado até a subida entre trechos vizinhos ficar
     suave (e a da própria volta não passar de 7%); a diferença volta para a pista por uma curva lisa */
  nivela(Z){
    const N = this.N, L = N * this.ds, kart = this.P.kart, M = Math.max(24, Math.round(L / (kart ? 10 : 26))), e = N / M, pa = [], z0 = new Float64Array(M), X = [], Y = []; for(let a = 0; a < M; a++){ const i = Math.round(a * e) % N; z0[a] = Z[i]; X.push(this.X[i]); Y.push(this.Y[i]); }
    for(let a = 0; a < M; a++) for(let b = a + 1; b < M; b++){ const s = Math.min(b - a, M - b + a) * L / M; if(s < (kart ? 24 : 60)) continue; const d = Math.hypot(X[a] - X[b], Y[a] - Y[b]); if(d < (kart ? 30 : 78)) pa.push([a, b, Math.max(0, d - 2 * this.P.meia - 3) * .045]); }
    if(!pa.length) return; for(const q of [1, 3]) for(let a = 0; a < M; a++) pa.push([a, (a + q) % M, q * L / M * .07]);
    const z = z0.slice(), C = new Float64Array(M), W = new Float64Array(M), dob = L / M * .04;
    for(let v = 0; v < 400; v++){
      let pior = 0; C.fill(0); W.fill(0); const poe = (a, k, w) => { C[a] += k * w; W[a] += w; };
      for(const [a, b, m] of pa){ const g = z[a] - z[b], x = Math.abs(g) - m; if(x > 0){ pior = Math.max(pior, x); const k = Math.sign(g) * x * .5; poe(a, -k, x); poe(b, k, x); } }
      for(let a = 0; a < M; a++){ const p = (a + M - 1) % M, q = (a + 1) % M, g = z[p] - 2 * z[a] + z[q], x = Math.abs(g) - dob; if(x > 0){ pior = Math.max(pior, x); const k = Math.sign(g) * x * .25; poe(a, k, x); poe(p, -k, x); poe(q, -k, x); } }
      if(pior < .06) break; for(let a = 0; a < M; a++) C[a] = W[a] ? C[a] / W[a] : 0; for(let a = 0; a < M; a++) z[a] += C[a] * .6 + (C[(a + M - 1) % M] + C[(a + 1) % M]) * .2;
    }
    for(let i = 0; i < N; i++){ const u = i / e, a = Math.floor(u), t = u - a, d = q => z[mod(a + q, M)] - z0[mod(a + q, M)]; Z[i] += (d(-1) * (1 - t) ** 3 + d(0) * (3 * t ** 3 - 6 * t * t + 4) + d(1) * (-3 * t ** 3 + 3 * t * t + 3 * t + 1) + d(2) * t ** 3) / 6; }
  }
  /* onde a pista passa por cima dela mesma (Suzuka): a segunda passagem sobe, a primeira desce, e montar.js faz o viaduto */
  cruzas(Z){
    const { P, N, ds, F, X, Y, hd } = this, l = P.oval || P.kart ? [] : C2D.Carro.cruzes(P);
    /* (na oval antiga de Monza é a primeira passagem que está por cima) */ if(P.g && P.g.sobe) for(const q of l) q.reverse();
    return l.map(([i, j]) => {
      let baixo = i * F, cima = j * F, m = 1e9; for(let a = -5; a <= 5; a++) for(let b = -5; b <= 5; b++){ const p = mod(i * F + a, N), q = mod(j * F + b, N), d = Math.hypot(X[p] - X[q], Y[p] - Y[q]); if(d < m){ m = d; baixo = p; cima = q; } }
      const hb = hd[baixo], dh = hd[cima] - hb, falta = 6.1 - (Z[cima] - Z[baixo]), sino = (s, p, r) => 1 - suave((s - p) / r);
      for(let e = -Math.ceil(240 / ds); e <= 240 / ds; e++){ const s = Math.abs(e * ds); Z[mod(cima + e, N)] += falta * .62 * sino(s, 26, 190); Z[mod(baixo + e, N)] -= falta * .38 * sino(s, 16, 130); }
      return { baixo, cima, x: X[baixo], y: Y[baixo], cb: Math.cos(hb), sb: Math.sin(hb), cos: Math.abs(Math.cos(dh)), sen: Math.abs(Math.sin(dh)), larg: P.meia + 3.2, muro: [null, null] };
    });
  }
  /* o ponto mais perto só entre os índices em volta de c (na ponte, qual das duas pistas é) */
  pertoEm(x, y, c, raio = 70){
    const { N, X, Y } = this, r = Math.ceil(raio / this.ds); let m = 1e18, q = 0; for(let e = -r; e <= r; e++){ const i = mod(c + e, N), dx = x - X[i], dy = y - Y[i], d = dx * dx + dy * dy; if(d < m){ m = d; q = i; } }
    const h = this.hd[q]; return { i: q, d: -(x - X[q]) * Math.sin(h) + (y - Y[q]) * Math.cos(h), dist: Math.sqrt(m) };
  }
  ch(x, y){ return (Math.floor(x / this.cel) + 5000) * 20011 + Math.floor(y / this.cel) + 5000; }
  /* o ponto da pista mais perto: { i, d (lado), dist } ou nulo além de R */
  perto(x, y, R = 60){
    let m = 1e18, q = -1; const c = this.cel, r = Math.ceil(R / c);
    for(let k = 0; k <= r && (q < 0 || (k - 1) * c < Math.sqrt(m)); k++) for(let a = -k; a <= k; a++) for(let b = -k; b <= k; b++){ if(Math.max(Math.abs(a), Math.abs(b)) !== k) continue; const l = this.grade.get(this.ch(x + a * c, y + b * c)); if(l) for(const i of l){ const dx = x - this.X[i], dy = y - this.Y[i], d = dx * dx + dy * dy; if(d < m){ m = d; q = i; } } }
    if(q < 0) return null; const dx = x - this.X[q], dy = y - this.Y[q], h = this.hd[q]; return { i: q, d: -dx * Math.sin(h) + dy * Math.cos(h), dist: Math.sqrt(m) };
  }
  /* altura do piso no ponto (s, d) da pista */
  altura(s, d){
    const u = mod(s, this.P.L) / this.ds, i = Math.floor(u) % this.N, j = (i + 1) % this.N, f = u - Math.floor(u); const z = this.z[i] + (this.z[j] - this.z[i]) * f, b = this.b[i] + (this.b[j] - this.b[i]) * f, z0 = z + b * this.lado(d); if(Math.abs(d) <= this.P.meia + 1.4) return z0;
    const A = this.perto2[i * 2 + (d > 0 ? 1 : 0)]; if(!A) return z0; const h = this.hd[i]; return z0 + (this.media(this.X[i] + (this.X[j] - this.X[i]) * f - Math.sin(h) * d, this.Y[i] + (this.Y[j] - this.Y[i]) * f + Math.cos(h) * d, z0) - z0) * A;
  }
  /* onde dois pedaços da pista passam perto (grampos, retas paralelas), o chão entre eles é um só: a altura é a média
     dos trechos em volta, cada um pesando pela distância. Vale igual vindo de qualquer um dos lados */
  media(x, y, z0){
    const c = this.cel, m = this.P.meia + 1.4; let S = 0, W = 0; for(let a = -2; a <= 2; a++) for(let b = -2; b <= 2; b++){ const l = this.grade.get(this.ch(x + a * c, y + b * c)); if(l) for(const i of l){ const dx = x - this.X[i], dy = y - this.Y[i], q = Math.max(0, Math.sqrt(dx * dx + dy * dy) - m), w = 1 / ((q * q + .2) * (q * q + .2)), h = this.hd[i]; S += w * (this.z[i] + this.b[i] * this.lado(-dx * Math.sin(h) + dy * Math.cos(h))); W += w; } }
    return W ? S / W : z0;
  }
  junta(){
    const N = this.N, m = this.P.meia + 1.4, F = new Float32Array(N * 2); this.perto2 = new Float32Array(N * 2); if(this.P.oval) return;
    for(let i = 0; i < N; i += 2) for(const l of [-1, 1]) for(const e of [7, 21]){ const h = this.hd[i], d = (m + e) * l, q = this.perto(this.X[i] - Math.sin(h) * d, this.Y[i] + Math.cos(h) * d, m + e); if(q && q.dist < m + e - 1){ for(let j = -9; j <= 9; j++) F[mod(i + j, N) * 2 + (l > 0 ? 1 : 0)] = 1; break; } }
    for(let i = 0; i < N; i++) for(let l = 0; l < 2; l++){ let s = 0; for(let j = -7; j <= 7; j++) s += F[mod(i + j, N) * 2 + l]; this.perto2[i * 2 + l] = suave(s / 15); }
  }
  lado(d){ const m = this.P.meia + 1.7, a = Math.abs(d); if(a <= m) return d; const dentro = this.P.oval && Math.sign(d) === Math.sign(this.P.dentro || 1); return Math.sign(d) * (m + (dentro ? .32 * (a - m) : 9 * (1 - Math.exp(-(a - m) / 9)))); }
  /* posição no mundo do three (x, altura, -y) de um ponto da pista */
  mundo(s, d, alto = 0, v = new THREE.Vector3()){
    const u = mod(s, this.P.L) / this.ds, i = Math.floor(u) % this.N, j = (i + 1) % this.N, f = u - Math.floor(u); let dh = this.hd[j] - this.hd[i]; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); const h = this.hd[i] + dh * f, x = this.X[i] + (this.X[j] - this.X[i]) * f - Math.sin(h) * d, y = this.Y[i] + (this.Y[j] - this.Y[i]) * f + Math.cos(h) * d;
    v.set(x, this.altura(s, d) + alto, -y); v.rumo = h; return v;
  }
  /* do eixo até o fim do piso plano, no lado mais largo (com a pit lane): a mesma conta de Chao.borda */
  larguraLivre(){ const { P, N, F } = this, o = new Float32Array(N), B = P.box; for(let i = 0; i < N; i++){ const a = Math.floor(i / F) % P.n; let e = Math.max(P.escE[a], P.escD[a]); if(!P.kart && B && B.comp > 260){ const d = B.dEm(i * this.ds); if(d != null) e = Math.max(e, Math.abs(d) - P.meia + B.larg / 2 + 3.4); } o[i] = P.meia + e; } return o; }
  malhaAltura(tema, R, relevo){
    const { X, Y, N } = this, P = this.P; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for(let i = 0; i < N; i++){ x0 = Math.min(x0, X[i]); x1 = Math.max(x1, X[i]); y0 = Math.min(y0, Y[i]); y1 = Math.max(y1, Y[i]); }
    const m = P.kart ? 320 : 950; x0 -= m; y0 -= m; x1 += m; y1 += m; const c = this.c = Math.max(P.kart ? 5 : 8, Math.sqrt((x1 - x0) * (y1 - y0) / 230000)), W = this.W = Math.ceil((x1 - x0) / c) + 1, A = this.A = Math.ceil((y1 - y0) / c) + 1; this.gx = x0; this.gy = y0;
    /* a pista mais perto de cada nó (propagação) */
    const D = new Float32Array(W * A).fill(1e9), Q = new Int32Array(W * A).fill(-1);
    for(let i = 0; i < N; i++){ const a = Math.round((X[i] - x0) / c), b = Math.round((Y[i] - y0) / c), k = b * W + a, d = Math.hypot(X[i] - (x0 + a * c), Y[i] - (y0 + b * c)); if(d < D[k]){ D[k] = d; Q[k] = i; } }
    const v = (k, a, b, q) => { if(q < 0) return; const d = Math.hypot(X[q] - (x0 + a * c), Y[q] - (y0 + b * c)); if(d < D[k]){ D[k] = d; Q[k] = q; } };
    for(let p = 0; p < 2; p++){
      for(let b = 0; b < A; b++){ for(let a = 0; a < W; a++){ const k = b * W + a; if(a) v(k, a, b, Q[k - 1]); if(b){ v(k, a, b, Q[k - W]); if(a) v(k, a, b, Q[k - W - 1]); if(a < W - 1) v(k, a, b, Q[k - W + 1]); } } for(let a = W - 2; a >= 0; a--) v(b * W + a, a, b, Q[b * W + a + 1]); }
      for(let b = A - 1; b >= 0; b--){ for(let a = W - 1; a >= 0; a--){ const k = b * W + a; if(a < W - 1) v(k, a, b, Q[k + 1]); if(b < A - 1){ v(k, a, b, Q[k + W]); if(a) v(k, a, b, Q[k + W - 1]); if(a < W - 1) v(k, a, b, Q[k + W + 1]); } } for(let a = 1; a < W; a++) v(b * W + a, a, b, Q[b * W + a - 1]); }
    }
    this.D = D; this.Q = Q;
    const H = this.H = new Float32Array(W * A), fixo = new Uint8Array(W * A), zb = this.zb;
    const morro = { alpino: 150, montanha: 110, nordico: 34, temperado: 26, continental: 22, tropical: 60, cerrado: 24, mediterraneo: 46, semiarido: 40, deserto: 7, duna: 6, pradaria: 7 }[tema.bioma] || 20, fases = [R() * 9, R() * 9, R() * 9, R() * 9];
    const ond = (x, y) => (Math.sin(x * .0031 + fases[0]) * Math.cos(y * .0027 + fases[1]) + .5 * Math.sin(x * .0071 + y * .0042 + fases[2]) + .28 * Math.sin(y * .0131 - x * .0093 + fases[3]));
    for(let k = 0; k < W * A; k++){ const q = Q[k]; let z = 0; for(let j = -6; j <= 6; j += 3) z += zb[mod(q + j, N)]; H[k] = z / 5; fixo[k] = D[k] < P.meia + 30 ? 1 : 0; }
    for(let p = 0; p < 34; p++) for(let b = 1; b < A - 1; b++) for(let a = 1; a < W - 1; a++){ const k = b * W + a; if(!fixo[k]) H[k] = (H[k] + H[k - 1] + H[k + 1] + H[k - W] + H[k + W]) * .2; else if(D[k] > P.meia + 14 && p < 6) H[k] = H[k] * .7 + (H[k - 1] + H[k + 1] + H[k - W] + H[k + W]) * .075; }
    /* o relevo medido: perto da pista vale a altura dela; dali para fora, o chão de verdade */
    if(relevo && relevo.H){ const lv = this.larguraLivre(), tn = this.tun.length ? Array.from({ length: N }, (_, i) => this.tunel(i)) : null; for(let b = 0; b < A; b++) for(let a = 0; a < W; a++){ const k = b * W + a, q = Q[k], x = x0 + a * c, y = y0 + b * c, alvo = relevo.H(x, y) - this.base; let z = 0; for(let j = -4; j <= 4; j += 2) z += zb[mod(q + j, N)]; z /= 5; if(tn && tn[q]){ /* em cima do túnel: o chão de verdade, nunca mais baixo que o teto */ const l = -(x - X[q]) * Math.sin(this.hd[q]) + (y - Y[q]) * Math.cos(this.hd[q]) > 0 ? 1 : -1; H[k] = D[k] < lv[q] + 8 + this.varanda(q, l) ? Math.max(alvo, z + tn[q].t.alt + 2) : alvo; continue; } const w = suave((D[k] - lv[q] - 6) / 15); H[k] = z * (1 - w) + alvo * w; } return; }
    const rua = P.tipo === 'street' || P.kart ? .25 : 1;
    if(!(P.oval)) for(let b = 0; b < A; b++) for(let a = 0; a < W; a++){ const k = b * W + a, f = suave((D[k] - 60) / 700); if(f > 0) H[k] += (Math.abs(ond(x0 + a * c, y0 + b * c)) * .9 + .15) * morro * f * f * rua + ond(x0 * 3 + a * c * 4, b * c * 4) * 1.4 * Math.min(1, f * 5); }
  }
  /* altura do terreno em (x, y) da pista */
  chao(x, y){ const u = lim((x - this.gx) / this.c, 0, this.W - 1.001), v = lim((y - this.gy) / this.c, 0, this.A - 1.001), a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, k = b * this.W + a, H = this.H; return (H[k] * (1 - f) + H[k + 1] * f) * (1 - g) + (H[k + this.W] * (1 - f) + H[k + this.W + 1] * f) * g; }
  dist(x, y){ const a = Math.round((x - this.gx) / this.c), b = Math.round((y - this.gy) / this.c); return a < 0 || b < 0 || a >= this.W || b >= this.A ? 1e4 : this.D[b * this.W + a]; }
}
