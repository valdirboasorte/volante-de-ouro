/* Carros de carroceria fechada modelados no Blender (ferramentas/carros3d). O arquivo de cada carro traz a metade esquerda da pele, em três
   níveis de detalhe; aqui ela é espelhada, ganha o cockpit de verdade e as peças que uma batida arranca. */
import { M, Obra, PARTE, mist, lim, torno, casco, cortar, tubo, caixa, caminho, dois, espelha, inverte, move, grade } from './kit.js';
import { piloto } from './piloto.js';
import { painelTela, vaoDaTela, chaves, retrovisor } from './cabine.js';
import { junta } from './fechado.js';
import { casca } from './casca.js';
const malhas = new Map();
export const temMalha = id => malhas.has(id);
export async function abrirMalha(url, id){
  if(malhas.has(id)) return; const r = await fetch(url); if(!r.ok) throw new Error(id + ' ' + r.status); let u = await r.arrayBuffer(); const q = new Uint8Array(u, 0, 2);
  if(q[0] === 31 && q[1] === 139) u = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(u).getUint32(4, true), D = JSON.parse(new TextDecoder().decode(new Uint8Array(u, 8, n))), v = new Uint16Array(u, 8 + n); let o = 0; for(const N of D.niveis) for(const g of N){ g.o = o; o += g.v * 3 + g.t * 3; } D.d = v; malhas.set(id, D);
}
/* as posições vêm em décimos de milímetro, cada número guardado como a diferença para o anterior */
function sopa(D, g){
  const v = D.d, P = new Float64Array(g.v * 3), s = new Array(g.t * 9); let o = g.o; for(let k = 0; k < 3; k++){ let a = 0; for(let i = 0; i < g.v; i++){ a = (a + v[o++]) & 65535; P[i * 3 + k] = (a > 32767 ? a - 65536 : a) / 10000; } }
  let a = 0; for(let i = 0; i < g.t * 3; i++){ a = (a + v[o++]) & 65535; s[i * 3] = P[a * 3]; s[i * 3 + 1] = P[a * 3 + 1]; s[i * 3 + 2] = P[a * 3 + 2]; } return s;
}
const PELE = [M.PINT, M.CARB, M.PRETO, M.GRELHA, M.ESCAPE, M.VIDROE, M.FAROL, M.LUZR, M.BRANCO, M.LED, M.CROMO, M.ALU];
/* a que pedaço solto pertence cada triângulo (os que se encostam são o mesmo pedaço) */
function pedacos(s){
  const n = s.length / 9, pai = Array.from({ length: n }, (_, i) => i), raiz = i => { while(pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; }, dono = new Map();
  for(let i = 0; i < n * 3; i++){ const k = s[i * 3] + ',' + s[i * 3 + 1] + ',' + s[i * 3 + 2], t = i / 3 | 0, d = dono.get(k); if(d == null) dono.set(k, t); else pai[raiz(t)] = raiz(d); }
  return pai.map((_, i) => raiz(i));
}
/* As malhas trazem o corpo inteiro, também embaixo da cabine: sem abrir o vão, essa chapa passa por cima do painel, do volante e das mãos.
   Numa peça preta só sai a chapa (as molduras dos vidros ficam); no corpo pintado, só o que está na altura da cintura. */
function abreVao(s, I, X, corpo, dentro){
  const xf = X(I.xw) - .05, xb = (I.xb != null ? X(I.xb) : X(I.xr) + .10) + .005, w = I.wB - .055, vao = (x, y) => Math.max(x - xf, xb - x, Math.abs(y) - w);
  if(corpo){ const K = cortar(s, (x, y, z) => Math.max(dentro(x, y), I.cint - .20 - z)); return [K.fora, move(cortar(K.dentro, vao).fora, 0, 0, -.008)]; }
  const R = pedacos(s), n = R.length, area = new Map();
  for(let t = 0; t < n; t++){ const o = t * 9, x = (s[o] + s[o + 3] + s[o + 6]) / 3, y = (s[o + 1] + s[o + 4] + s[o + 7]) / 3, z = (s[o + 2] + s[o + 5] + s[o + 8]) / 3; if(vao(x, y) > 0 || Math.abs(z - I.cint) > .20) continue; const a = ((s[o + 3] - s[o]) * (s[o + 7] - s[o + 1]) - (s[o + 4] - s[o + 1]) * (s[o + 6] - s[o])) / 2, r = R[t]; if(a > 0) area.set(r, (area.get(r) || 0) + a); }
  const chapa = new Set([...area].filter(e => e[1] > .15).map(e => e[0])); if(!chapa.size) return [s]; const A = [], B = [];
  for(let t = 0; t < n; t++){ const L = chapa.has(R[t]) ? A : B; for(let j = 0; j < 9; j++) L.push(s[t * 9 + j]); }
  return [move(cortar(A, vao).fora, 0, 0, -.008).concat(B)];
}
/* onde fica o piloto: a mesma conta para o cockpit e para o que se abre na frente dele */
function posto(I, X){ const Vx = X(I.vol != null ? I.vol : I.c0 + .02); return { Vx, xS: Vx - .57, ys: (I.dir || 1) * (I.ys != null ? I.ys : I.W / 2 * .38), zH: Math.min(I.teto - .20, I.cint + (I.zcab || .16)) }; }
/* O vidro medido nas fotos acaba na testeira, e do banco ela tampa a pista logo acima do horizonte. Por dentro o para-brisa sobe até 12 graus:
   sai só o forro (o teto de fora não é desenhado por dentro), que vira vidro, e o lado de dentro da moldura antiga. */
function abreTesteira(I, X, vidro){
  const { xS, zH } = posto(I, X), ex = xS + .13, ez = zH + .03, sobe = Math.tan(12 * Math.PI / 180), hyper = I.cab === 'hyper';
  /* só o para-brisa: o vidro que passa pelo meio do carro, na frente do piloto */
  const R = pedacos(vidro), quem = new Map(); for(let t = 0; t < R.length; t++){ const o = t * 9; if(vidro[o] > ex + .1 && Math.min(Math.abs(vidro[o + 1]), Math.abs(vidro[o + 4]), Math.abs(vidro[o + 7])) < .02) quem.set(R[t], (quem.get(R[t]) || 0) + 1); }
  const pb = [...quem].sort((a, b) => b[1] - a[1])[0], P = []; if(!pb) return null; for(let t = 0; t < R.length; t++) if(R[t] === pb[0]) for(let k = 0; k < 9; k += 3) P.push([vidro[t * 9 + k], Math.abs(vidro[t * 9 + k + 1]), vidro[t * 9 + k + 2]]);
  const W = Math.max(...P.map(p => p[1])), xt = Math.min(...P.map(p => p[0])), xf = Math.max(...P.map(p => p[0])), N = 24, topo = new Array(N + 1).fill(-1), meia = new Array(N + 1).fill(0);
  for(const [x, y, z] of P){ const dx = x - ex, k = Math.round(y / W * N), m = (z - ez) / dx; if(dx > .15 && m < .6) for(const j of [k - 1, k, k + 1]) if(j >= 0 && j <= N && m > topo[j]) topo[j] = m; const h = Math.round((x - xt) / (xf - xt) * N); if(y > meia[h]) meia[h] = y; }
  for(let k = N - 1; k >= 0; k--) if(meia[k] < .1 || meia[k] > meia[k + 1]) meia[k] = meia[k + 1]; /* a coluna só fecha para trás */
  const inc = Math.max(0, (meia[7] - meia[1]) / (6 * (xf - xt) / N)), beira = x => x < xt ? meia[0] - inc * (xt - x) : (k => mist(meia[Math.floor(k)], meia[Math.ceil(k)], k - Math.floor(k)))(Math.min(1, (x - xt) / (xf - xt)) * N);
  /* nos protótipos o vidro dá a volta até a coluna: abre até ela; nos GT a coluna fica do lado: abre até a largura do vidro */
  const lado = (x, y) => hyper ? Math.max(xt + .004, ex + .06) - x : Math.max(ex + .12 - x, Math.abs(y) - beira(x) + .010), zona = (x, y, z) => Math.max(z - ez - sobe * (x - ex), lado(x, y), ez - .012 - z);
  return { forro: s => cortar(s, zona), pontas: [], moldura(s){ const o = [], fora = [], fica = []; for(let i = 0; i < s.length; i += 9){ const c = [0, 1, 2].map(k => (s[i + k] + s[i + 3 + k] + s[i + 6 + k]) / 3), dx = c[0] - ex, m = (c[2] - ez) / dx, u = topo[Math.round(Math.min(1, Math.abs(c[1]) / W) * N)]; if(dx > .1 && m < sobe + .03 && c[2] > ez - .07 && m > u - .045 && lado(c[0], c[1]) < .02){ const a = [s[i + 3] - s[i], s[i + 4] - s[i + 1], s[i + 5] - s[i + 2]], b = [s[i + 6] - s[i], s[i + 7] - s[i + 1], s[i + 8] - s[i + 2]], nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0]; if(-nx * dx - ny * c[1] - nz * (c[2] - ez) > 0){ for(let k = 0; k < 9; k += 3) fora.push([s[i + k], s[i + k + 1], s[i + k + 2]]); continue; } } else if(dx > .1 && c[2] > ez - .16 && c[1] > W * .4) for(let k = 0; k < 9; k += 3) fica.push([s[i + k], s[i + k + 1], s[i + k + 2]]); for(let j = 0; j < 9; j++) o.push(s[i + j]); }
    if(fora.length){ const F = new Set(fora.map(v => v.join())), L = fica.filter(v => v[1] < W + .05 && F.has(v.join())); while(L.length){ const g = [L.pop()]; for(let i = 0; i < g.length; i++) for(let j = L.length - 1; j >= 0; j--) if(Math.hypot(L[j][0] - g[i][0], L[j][1] - g[i][1], L[j][2] - g[i][2]) < .022) g.push(L.splice(j, 1)[0]); if(g.length > 2 && g[0][1] > W * .7) this.pontas.push([0, 1, 2].map(k => g.reduce((a, v) => a + v[k], 0) / g.length)); } } return o; } };
}
export function lataria(F, q, id){
  const D = malhas.get(F.malha), I = Object.assign({}, D.info, F), n = q > .8 ? 0 : q > .4 ? 1 : 2, O = new Obra(q), meio = (I.frente + I.tras) / 2, X = d => meio - d, h = I.W / 2, C = (I.tras - I.frente) / 2, vidro = [], pecas = {}, alto = (I.alto || I.teto) + .05;
  /* o mapa da pintura é o mesmo nos três níveis: as cinco vistas do carro, em metros */
  O.regs = Object.assign({ L: [-C - .02, C + .02, -alto, -.04], R: [-C - .02, C + .02, -alto, -.04], T: [-C - .02, C + .02, -h - .02, h + .02], F: [-h - .02, h + .02, -(I.zFrente || I.cint + .14), -.04], B: [-h - .02, h + .02, -(I.zTras || I.cint + .20), -.04] }, I.regs);
  /* peças com lugar próprio na pintura: '#nome' é vista de lado (placa da asa, barbatana), '^nome' é vista de cima (asa) */
  for(const n in I.placas || {}){ const [a0, a1, b0, b1] = I.placas[n], k = n.slice(1); if(n[0] === '#'){ O.regs[k + 'E'] = [a0 - meio, a1 - meio, -b1, -b0]; O.regs[k + 'D'] = [meio - a1, meio - a0, -b1, -b0]; } else O.regs[k] = [meio - a1, meio - a0, -b1, b1]; }
  const lugar = r => { const k = r.slice(1), ki = I.inclina && I.inclina[r] || 0, kh = Math.hypot(1, ki); return r[0] === '#' ? { reg: (nx, ny) => k + (ny >= 0 ? 'E' : 'D'), mapa: (x, y, z, n) => [n === k + 'D' ? x : -x, -(z + ki * Math.abs(y)) / kh] } : r[0] === '^' ? { reg: k, mapa: (x, y) => [x, -y] } : { reg: r }; };
  if(I.aba && I.asaH && I.asaP) for(const k of ['abaF', 'abaB']){ const l = I.aba[I.aba.length - 1][1] + .02; O.regs[k] = [-l, l, -I.asaH - .01, .01]; }
  O.ombro = I.ombro || .56; /* o lado do carro vai até o ombro: só o que é quase deitado entra na vista de cima */
  /* até onde vai o lado de dentro: a beira de baixo dos vidros, medida na própria malha (a pintura não entra na cabine) */
  const contorno = [], voltas = []; let testeira = null, bv = null, dentro0 = null; const beiraDoVidro = () => { if(bv) return bv; const g = D.niveis[n].find(g => g.m === 'vidro'), s = g ? sopa(D, g) : [], P = []; for(let i = 0; i < s.length; i += 3) P.push([s[i], Math.abs(s[i + 1])]); const x1 = X(I.xw) - .05, x0 = (I.xb != null ? X(I.xb) : X(I.xr) + .10), N = 24, T = Array.from({ length: N + 1 }, (_, k) => { const x = mist(x0, x1, k / N); let y = 0; for(const p of P) if(Math.abs(p[0] - x) < .09 && p[1] > y) y = p[1]; return y; }); return bv = (x, y) => { const u = lim((x - x0) / (x1 - x0), 0, 1) * N, k = Math.min(N - 1, Math.floor(u)); return Math.max(x - x1, x0 - x, Math.abs(y) - Math.max(I.wB - .055, Math.min(I.wB, mist(T[k], T[k + 1], u - k)) - .006)); }; };
  for(const g of D.niveis[n]){
    let s = sopa(D, g);
    if(!n && (g.m === M.ESPUMA || g.m === M.PRETO && g.s !== 'I')){ if(testeira === null){ const v = D.niveis[n].find(g => g.m === 'vidro'); testeira = abreTesteira(I, X, v ? sopa(D, v) : []); if(testeira){ let a = 0; for(const f of D.niveis[n]) if(f.m === M.ESPUMA) a += testeira.forro(sopa(D, f)).dentro.length / 9; if(a < 12) testeira = null; } testeira = testeira || false; } if(!testeira) ; else if(g.m === M.PRETO) s = testeira.moldura(s); else { const K = testeira.forro(s); s = K.fora; if(K.dentro.length) for(const x of K.dentro.concat(espelha(K.dentro))) vidro.push(x); for(const l of K.voltas) if(l.reduce((a, p, i) => i ? a + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1], p[2] - l[i - 1][2]) : 0, 0) > .025){ const P = [l[0]]; for(const p of l){ const u = P[P.length - 1]; if(Math.hypot(p[0] - u[0], p[1] - u[1], p[2] - u[2]) > .012) P.push(p); } if(P.length > 1) O.add(dois(tubo(P, .006, 5)), M.PRETO); contorno.push(...l); voltas.push(l); } } }
    if(n < 2 && (g.m === M.PRETO && !g.r || g.k === 'corpo')){ const [f, forro] = abreVao(s, I, X, g.k === 'corpo', beiraDoVidro()); s = f; if(forro && forro.length) O.add(forro.concat(espelha(forro)), M.PRETO, { liso: 40 }); } const t = g.s === 'E' || g.s === 'I' ? s : g.s === 'D' ? espelha(s) : s.concat(espelha(s)); if(g.m === 'vidro'){ for(const x of t) vidro.push(x); continue; }
    const op = { liso: g.l != null ? g.l : 38, ...(g.r ? lugar(g.r) : null), peca: g.k ? pecas[g.k] || (pecas[g.k] = O.nova()) : undefined };
    if(I.flanco && g.m === M.PINT && !g.r){ op.peca = op.peca || O.nova(); const A = [], B = []; for(let i = 0; i < t.length; i += 9){ const d = meio - (t[i] + t[i + 3] + t[i + 6]) / 3, y = Math.abs(t[i + 1] + t[i + 4] + t[i + 7]) / 3, z = (t[i + 2] + t[i + 5] + t[i + 8]) / 3, L = I.flanco.some(k => d > k[0] && d < k[1] && y > k[2] && z < k[3]) ? A : B; for(let j = 0; j < 9; j++) L.push(t[i + j]); } if(A.length) O.add(A, g.m, { ...op, reg: 'lado' }); if(B.length) O.add(B, g.m, op); }   /* o ombro das portas e dos para-lamas é pintado com o lado, mesmo quase deitado: letreiro que chega ao vidro não é cortado */
    else O.add(t, g.m, op);
  }
  /* aerofólio de chapa que muda de altura com o ano (NASCAR): aba = pé da chapa [d, y, z] do centro à ponta, asaH = altura, asaM = material;
     asaP = as duas faces são pintadas ('abaF' a da frente, 'abaB' a de trás; (y, altura ao longo da chapa)) */
  if(I.aba && I.asaH){ const nv = n ? 3 : 8, H = I.asaH, pe = [], N = I.aba.length - 1; for(let i = 0; i <= nv; i++){ const t = i / nv * N, k = Math.min(N - 1, Math.floor(t)), f = t - k, A = I.aba[k], B = I.aba[k + 1]; pe.push([0, 1, 2].map(j => mist(A[j], B[j], f))); }
    const [kd, kz] = I.asaI || [.53, .85], P = e => pe.map(([d, y, z]) => [0, .5, 1].map(u => [X(d + kd * H * u + kz * e), y + .005 * u, z + kz * H * u - kd * e])), a = P(-.003), b = P(.003), m = I.asaM || M.C3; let s = I.asaP ? [] : grade(a, true).concat(grade(b, false)); for(const [c, d, v] of [[a.map(l => l[2]), b.map(l => l[2]), true], [a[nv], b[nv], true]]) s = s.concat(grade([c, d], v)); O.add(dois(s), m, { liso: 20 });
    if(I.asaP){ const alt = (y, z) => { const u = Math.abs(y), k = u < I.aba[1][1] ? 0 : 1, A = I.aba[k], B = I.aba[k + 1]; return (z - mist(A[2], B[2], (u - A[1]) / (B[1] - A[1]))) / kz; }; O.add(dois(grade(a, true)), M.PINT, { liso: 20, reg: 'abaB', mapa: (x, y, z) => [-y, -alt(y, z)] }); O.add(dois(grade(b, false)), M.PINT, { liso: 20, reg: 'abaF', mapa: (x, y, z) => [y, -alt(y, z)] }); }
    if(!n) for(const y of [.12, .36, .58]){ const [d, , z] = I.aba[y < .37 ? (y < .2 ? 0 : 1) : 2], h = H * .82; O.add(dois(tubo([[X(d + .004), y, z + .004], [X(d + kd * h + .050), y, z + .006], [X(d + kd * h + .006), y, z + kz * h]], .006, 5)), M.PRETO); } }
  /* o que solta numa batida: para-choques e laterais */
  const xF = X(0), xT = X(I.ee), [rf, rt] = I.arcos, xa1 = xF + rf + .03, xa0 = xT - rt - .03, xl1 = xF - rf - .03, xl0 = xT + rt + .03, zF = I.zPF || I.cint - .04, zT = I.zPT || I.cint - .06, zL = I.cint - .015, s0 = I.sola || .10;
  O.partir(PARTE.paraF, (x, y, z) => Math.max(xa1 - x, z - zF), { so: PELE }); O.partir(PARTE.paraT, (x, y, z) => Math.max(x - xa0, z - zT), { so: PELE }); O.partir([PARTE.latE, PARTE.latD], (x, y, z) => Math.max(x - xl1, xl0 - x, z - zL, s0 + .02 - z, h * .66 - Math.abs(y)), { so: PELE });
  if(!n){
    const falta = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), liga = (a, b, r) => O.add(dois(tubo([a, a.map((v, i) => (v + b[i]) / 2), b], r, 7)), M.PRETO); /* o contorno pode vir em pedaços */
    voltas.forEach((l, i) => { for(const a of [l[0], l[l.length - 1]]){ let m = null; voltas.forEach((o, j) => { if(j > i) for(const b of [o[0], o[o.length - 1]]){ const e = falta(a, b); if(e > .008 && e < .12 && (!m || e < m[0])) m = [e, b]; } }); if(m) liga(a, m[1], .006); } });
    if(testeira && contorno.length) for(const a of testeira.pontas){ const b = contorno.reduce((m, p) => { const e = Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]); return !m || e < m[0] ? [e, p] : m; }, null); if(b[0] > .012 && b[0] < .30 && b[1][2] > a[2] - .02) liga(a, b[1], .009); }
    /* daqui em diante é tudo interior: nada passa da pele do carro */
    dentro0 = O.m.length;
    /* acabamento da porta: da parede do habitáculo até a beira de baixo do vidro, dos dois lados */
    const x0 = (I.xb != null ? X(I.xb) : X(I.xr) + .10), x1 = X(I.xw) - .02, V = []; for(let i = 0; i < vidro.length; i += 3) if(vidro[i + 1] > I.wB * .6 && vidro[i + 2] < I.cint + .30) V.push([vidro[i], vidro[i + 1], vidro[i + 2]]);
    if(V.length > 20){ const A = [], N = 26; for(let k = 0; k <= N; k++){ const x = mist(x1, x0, k / N); let m = null; for(const v of V){ const d = Math.abs(v[0] - x); if(d < .07 && (!m || v[2] < m[2])) m = v; } A.push(m && [x, Math.max(I.wB - .045, m[1] * .972 - .004), Math.max(I.cint - .02, m[2] - .002)]); }
      for(let k = 0; k <= N; k++) if(!A[k]){ let j = 1; while(j <= N && !A[k - j] && !A[k + j]) j++; const m = A[k - j] || A[k + j]; A[k] = [mist(x1, x0, k / N), m[1], m[2]]; }
      for(let r = 0; r < 2; r++){ const Z = A.map(a => a[2]), f = r ? Math.max : Math.min; for(let k = 0; k <= N; k++) A[k][2] = f(...Z.slice(Math.max(0, k - 4), k + 5)); } /* sem espigão junto da coluna */
      const f = grade(A.map(a => [[a[0], I.wB - .052, I.cint - .03], [a[0], mist(I.wB - .052, a[1], .5), mist(I.cint - .012, a[2], .62)], a]), false); O.add(dois(f.concat(inverte(f))), M.ESPUMA, { liso: 50 }); } }
  const S = casca(O, vidro, (I.xb != null ? X(I.xb) : X(I.xr) + .10) - .30, X(I.xw) + .30, I.cint, (I.alto || I.teto) + .05, h + .05), de = dentro0 == null ? O.m.length : dentro0, K = cockpit(O, I, X, q, S); O.interior = de; if(!lataria.solto && I.cab !== 'hyper') S.encolhe(O, de); /* nos protótipos o forro da porta passa da pele de propósito: é ele que tapa a lateral por dentro */
  const rodas = I.rodas.map((r, i) => ({ x: X(r.d), y: r.y, d: r.D, w: r.w, f: i === 0 ? 1 : 0, tipo: r.tipo }));
  return { dentro: { fechado: true, F: C, h, xF, xT, Ra: rf, zF, zT, zL, s0, xl0, xl1, xa0, xa1, wB: I.wB, tras: !!I.motorT, cup: I.cab === 'nascar' }, obra: O, vidro, rodas, tipoRoda: I.roda || (I.tipo === 'gt3' ? 'gt' : I.tipo), sulcos: false, era: 7, cabeca: K.cabeca, volante: K.volante, escala: [1, 1, 1], fechado: true, tela: true, num: null, cab: { c0: X(I.c0), c1: X(I.c1), xw: X(I.xw), xr: X(I.xr), wB: I.wB, wR: I.wR, zR: I.teto, cint: I.cint }, luzT: [-C + .02, I.zLuz || I.cint - .14], nome: id, ficha: I, X, lata: true };
}
/* por dentro: forro escuro, painel com tela, banco concha, gaiola, rede (NASCAR) e o piloto */
function cockpit(O, I, X, q, S){
  const c0 = X(I.c0), c1 = X(I.c1), xw = X(I.xw), xr = X(I.xr), { wB, wR, teto: zR, cint } = I, dir = I.dir || 1, { Vx, xS, ys, zH } = posto(I, X), fino = q > .8, stock = I.cab === 'nascar';
  const V = { x: Vx, y: ys, z: cint - .085 + (I.zvol || 0), inc: 20, r: I.cab === 'hyper' ? .140 : .168, tipo: I.cab === 'hyper' ? 'f1' : stock ? 'gt' : 'gtm' }, R = { cabeca: [xS, ys, zH], volante: V }; if(q < .4){ const T = new Obra(q); piloto(T, { cabeca: [xS, 0, zH], volante: V }, { q, era: 7, ombro: .21, zo: zH - .20, moderno: true }); junta(O, T, 0, ys, 0); return R; }
  const xb = I.xb != null ? X(I.xb) : xr + .10; O.add(cortar(inverte(caixa((xw + xb) / 2, 0, (cint + .22) / 2 + .05, xw - xb + .02, 2 * (wB - .05), cint - .10, .03, 1)), (x, y, z) => z - cint + .005).dentro, M.ESPUMA);
  const xd = Math.max(xw - .40, Vx + .10), xm = mist(xw + .02, xd, .67);
  O.add(casco([[xw + .02, cint - .22, cint - .1, cint - .012, wB * .86, wB * .88, wB * .7, 3, 3, .01], [xm, cint - .26, cint - .1, cint + .012, wB * .88, wB * .90, wB * .7, 3, 3, .015], [xd, cint - .22, cint - .12, cint - .02, wB * .86, wB * .88, wB * .7, 3, 3, .01]], q * .5, { nx: 12 }), M.ESPUMA);
  const xp = Math.min(xd - .02, Vx + .16), zp = cint - .07, [zt0, kt] = V.tipo === 'gtm' ? vaoDaTela(V, xS, zH, xp) : [zp, 1]; if(V.tipo !== 'f1') painelTela(O, xp, ys, zt0, fino, kt);
  /* a caixa de roda da frente entra no vão dos pés: sem ela o pneu aparece por dentro */
  if(fino && I.rodas[0]){ const r = I.rodas[0], yi = r.y - r.w / 2 - .035, R = Math.max(I.arcos[0], r.D / 2 + .03) + .012; O.add(dois(cortar(torno([[R, wB + .1], [R, yi], [.02, yi]], 40, { x: X(r.d), z: r.D / 2, de: -.5, ate: Math.PI + .5 }), (x, y, z) => Math.max(x - xw, Math.abs(y) - wB + .05, z - cint + .03)).dentro), M.ESPUMA, { liso: 40 }); } if(fino) chaves(O, xp, ys - dir * .33, zp); { const zE = Math.min(zR, I.zRet || zR); retrovisor(O, c0 - .012, ys * .35, zE - .125, stock ? .40 : I.cab === 'hyper' ? .17 : .23, zE - .03, fino); } /* zRet: a altura do teto em cima do espelho, para a haste não furar a chapa */
  { const k = I.banco || 1; O.add(move(casco([[.12, .22, .30, .36, .20, .22, .14, 3, 3, -.03], [-.10, .20, .32, .40, .22, .25, .12, 3, 2.4, -.05], [-.24, .20, .55, zH - .16, .23, .27, .14, 3, 2.4, -.03], [-.32, .22, .60, zH + .12, .20, .24, .12, 3, 2.4, 0]].map(f => f.map((v, i) => i > 3 && i < 7 ? v * k : v)), q * .5, { nx: 14 }), xS, ys, 0), M.PRETO); } /* banco: encosto mais estreito onde a cabine afina logo atrás do piloto */ if(fino) for(const s of [1, -1]) O.add(caixa(xS - .10, ys + s * .165, zH - .02, .26, .03, .17, .015), M.PRETO);
  /* gaiola: os protótipos de hoje não têm, a cabine é uma peça só de carbono */
  if(I.cab !== 'hyper'){
  const g = stock ? .024 : .021, xg = xS - .34, zt = zR - .085, wt = wR - .07, G = P => O.add(tubo(lataria.solto ? P : S.trilho(P, g + .010), g, fino ? 12 : 5), M.ACO), wb = wB - .07, xh = stock ? c0 - .03 : c0 - .13, zh = stock ? zt : zR - .055;
  G(caminho([[xg, wb - .03, .25], [xg, wb - .02, cint], [xg, wt, zt - .04], [xg, wt - .10, zt], [xg, -wt + .10, zt], [xg, -wt, zt - .04], [xg, -wb + .02, cint], [xg, -wb + .03, .25]], fino ? 26 : 12));
  for(const s of [1, -1]){ G([[xw - .16, s * (wb - .02), cint - .1], [xh, s * (wt - .01), zh - .02], [xg, s * wt, zt - .02]]); if(I.gaiolaT !== false) G([[xg, s * (wt - .03), zt - .03], [Math.max(xb + .04, xg - 1.1), s * (wb - .16), cint - .15]]); G([[xw - .2, s * wb, .62], [xg, s * wb, .55]]); if(stock) for(const z of [.42, .74]) G([[xw - .2, s * wb, z], [xg, s * wb, z - .03]]); } G([[xh, -wt, zh - .02], [xh, wt, zh - .02]]); G([[xg, -wb + .05, .4], [xg, wt * .6, zt - .04]]);
  }
  /* a rede da janela do piloto: fitas de 2,5 cm em xadrez */
  if(stock && I.rede && fino){ const [d0, d1, z0, z1, y0, y1] = I.rede, xa = X(d1), xz = X(d0), Y = z => dir * mist(y0, y1, (z - z0) / (z1 - z0)), cor = x => mist(z1, z1 - (I.redeC || .10), Math.max(0, (x - mist(xa, xz, .55)) / ((xz - xa) * .45))), fita = P => { const f = grade(P, false); O.add(f, M.BORR); O.add(inverte(f), M.BORR); }, e = .011; for(let x = xa + .02; x < xz; x += .058) fita([[[x - e, Y(z0), z0], [x + e, Y(z0), z0]], [[x - e, Y(cor(x)), cor(x)], [x + e, Y(cor(x)), cor(x)]]]); for(let z = z0 + .02; z < z1; z += .058){ let x1 = xz; while(x1 > xa && cor(x1) < z) x1 -= .02; if(x1 - xa < .08) continue; fita([[[xa, Y(z - e), z - e], [xa, Y(z + e), z + e]], [[x1, Y(z - e), z - e], [x1, Y(z + e), z + e]]]); } }
  const T = new Obra(q); piloto(T, { cabeca: [xS, 0, zH], volante: { x: V.x, z: V.z, r: V.r } }, { q, era: 7, ombro: .21, zo: zH - .20, moderno: true }); junta(O, T, 0, ys, 0); return R;
}
