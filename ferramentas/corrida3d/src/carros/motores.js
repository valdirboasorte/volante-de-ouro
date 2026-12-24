/* Corrida 3D: o que os F1 de 1961 a 1978 deixavam à mostra atrás do piloto: motor, cornetas de admissão,
   escapes, câmbio, molas e braços da suspensão. Medidas em metros: d = atrás do eixo dianteiro, z = altura. */
import { M, lim, mist, casco, tubo, barra, torno, caixa, placa, caminho, dois, gira, muda, tampa } from './kit.js';

/* n cilindros por bancada, de passo p, com o V aberto em 2 x ang graus. Distâncias medidas do virabrequim, ao longo da
   bancada: bl = topo do bloco, cb = topo do cabeçote, tp = topo da tampa; w = meia largura da tampa.
   tr = cornetas: [y, altura do topo, raio, tela]; ad = de onde a admissão sai (+ dentro do V, - por fora); fios = velas */
const TIPO = {
  dfv: { n: 4, p: .1125, ang: 45, bl: .20, cb: .325, tp: .392, w: .088, tr: [.092, .535, .0245, 1], ad: 1, fios: 1, letra: 'FORD' },
  climax: { n: 4, p: .098, ang: 45, bl: .17, cb: .27, tp: .325, w: .080, tr: [.075, .45, .021, 0], ad: 1, fios: 1 },
  repco: { n: 4, p: .108, ang: 45, bl: .19, cb: .29, tp: .345, w: .078, tr: [.085, .49, .025, 0], ad: 1, fios: 1, letra: 'REPCO' },
  v12: { n: 6, p: .093, ang: 30, bl: .20, cb: .31, tp: .372, w: .080, tr: [.058, .52, .0215, 1], ad: 1, fios: 1 },
  v12c: { n: 6, p: .093, ang: 30, bl: .20, cb: .31, tp: .372, w: .080, tr: [.225, .50, .0215, 1], ad: -1, fios: 0 },
  v6: { n: 3, p: .110, ang: 60, bl: .17, cb: .27, tp: .325, w: .078, tr: [.120, .40, .024, 1], ad: 1, fios: 1 },
  b12: { n: 6, p: .094, ang: 88, bl: .22, cb: .325, tp: .370, w: .070, tr: [.205, .245, .023, 1], ad: 1, fios: 0 },
  h16: { n: 4, p: .115, ang: 88, bl: .20, cb: .30, tp: .345, w: .066, tr: [.150, .47, .022, 0], ad: 1, fios: 1, h: 1 }
};

/* mola helicoidal com o amortecedor por dentro, de a até b */
export function molaA(O, a, b, r = .036, fio = .0062, mat = M.ACO, q = 1){
  const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...v), u = v.map(k => k / l), t = Math.abs(u[2]) > .9 ? [1, 0, 0] : [0, 0, 1], c1 = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], m = Math.hypot(...c1), e1 = c1.map(k => k / m), e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]], em = s => a.map((k, i) => k + v[i] * s), n = Math.round(66 * q), P = [];
  for(let i = 0; i <= n; i++){ const s = .16 + .62 * i / n, g = i / n * 6.5 * 2 * Math.PI, p = em(s); P.push(p.map((k, j) => k + (e1[j] * Math.cos(g) + e2[j] * Math.sin(g)) * r)); }
  O.add(dois(tubo(P, fio, 5)), mat); O.add(dois(barra(em(0), em(1), .011, 8)), M.CROMO); O.add(dois(barra(em(.05), em(.56), .020, 10)), M.ALU); for(const s of [.13, .80]) O.add(dois(barra(em(s), em(s + .018), r * 1.12, 12)), M.ALU);
}

/* o motor inteiro. v: { tipo, d: face da frente, z: virabrequim, ... } */
export function motorVista(O, X, F, q = 1){
  const v = F.vista, T = Object.assign({}, TIPO[v.tipo] || TIPO.dfv, v.m || {}), { n, p, ang, bl, cb, tp, w } = T, L = n * p + .06, d0 = v.d, xm = X(d0 + L / 2), zc = v.z != null ? v.z : .20, fino = q >= .8, sg = fino ? 10 : 6, cor = v.cor != null ? v.cor : M.PRETO, met = v.met != null ? v.met : M.MAGN;
  const g0 = ang * Math.PI / 180, sn = Math.sin(g0), cs = Math.cos(g0), pt = (s, a, l, zz = zc) => [s * (a * sn + l * cs), zz + a * cs - l * sn], /* a = ao longo da bancada; l = para fora e para baixo */
    bloco = (s, a, b, ww, mat, c = L, r = .012, zz = zc) => O.add(gira(caixa(xm, 0, zz + (a + b) / 2, c, ww * 2, b - a, r), 'x', -s * ang, [xm, 0, zz]), mat);
  /* cárter e bloco */
  const cw = v.cw || .12; O.add(casco([[X(d0), Math.max(.055, zc - .13), zc - .02, zc + .07, cw * .72, cw, .09, 4, 4], [X(d0 + L), Math.max(.055, zc - .13), zc - .02, zc + .07, cw * .72, cw, .09, 4, 4]], .4 * q + .1, { nx: 8 }), met);
  const niveis = T.h ? [zc, zc + .235] : [zc]; for(const zz of niveis) for(const s of [1, -1]){ bloco(s, .03, bl, w * .92, met, L, .012, zz); bloco(s, bl, cb, w * 1.02, M.ALU, L * .985, .010, zz); bloco(s, cb - .002, tp, w, cor, L * .97, .022, zz);
    if(fino){ /* aletas do cabeçote e parafusos da tampa */ for(let k = 0; k < 5; k++) bloco(s, bl + (cb - bl) * (k + .5) / 5 - .003, bl + (cb - bl) * (k + .5) / 5 + .003, w * 1.09, M.ACO, L * .97, .002, zz); for(let i = 0; i <= n; i++) for(const e of [-.72, .72]){ const x = X(d0 + .05 + (L - .10) * i / n), [y, z] = pt(s, tp - .001, e * w, zz), [y2, z2] = pt(s, tp + .006, e * w, zz); O.add(barra([x, y, z], [x, y2, z2], .0052, 6), M.ACO); } } }
  /* o nome fundido na tampa: uma folha por cima, pintada junto com o carro */
  if(T.letra && q >= .45){ const e = tp + .0012, a0 = X(d0 + .06), a1 = X(d0 + L - .06); for(const s of [1, -1]){ const f = (x, l) => { const [y, z] = pt(s, e, l); return [x, y, z]; }, l0 = -w * .62, l1 = w * .62, Q = [f(a0, l0), f(a1, l0), f(a1, l1), f(a0, l1)], tri = s < 0 ? [Q[0], Q[1], Q[2], Q[0], Q[2], Q[3]] : [Q[0], Q[2], Q[1], Q[0], Q[3], Q[2]]; O.add(tri.flat(), M.PINT, { reg: 'tampaM', mapa: (x, y, z) => { const dy = Math.abs(y), l = (dy - e * sn) / (cs || 1e-3); return [s > 0 ? X(0) - x - d0 - L / 2 : x - X(0) + d0 + L / 2, l]; }, liso: 5 }); } }
  /* cornetas de admissão */
  const [ty, th, tr, tela] = v.tr || T.tr, zt = zc + th; for(const s of [1, -1]) for(let i = 0; i < n; i++){ const x = X(d0 + .03 + p * (i + .5)), [ya, za] = pt(s, cb - .03, -w * .9 * T.ad), y = s * ty; O.add(tubo(caminho([[x, ya, za], [x, mist(ya, y, .75), mist(za, zt, .40)], [x, y, mist(za, zt, .72)], [x, y, zt]], fino ? 8 : 5), k => { const r = tr * (.82 + .06 * k + .34 * Math.pow(k, 9)); return [r, r]; }, sg, { cima: [1, 0, 0], aberto: true }), v.corTr != null ? v.corTr : M.ALU);
    if(tela && q >= .45){ const H = [[.0006, .030], [.45, .026], [.80, .014], [1.0, -.002], [1.02, -.010]].map(k => [k[0] * tr * 1.14, k[1]]); O.add(muda(torno(H, sg, { vira: true }), (a, b, c) => [x + a, y + c, zt + b]), M.RAD); O.add(tubo(Array.from({ length: sg }, (_, k) => [x + Math.cos(k / sg * 6.2832) * tr * 1.17, y + Math.sin(k / sg * 6.2832) * tr * 1.17, zt - .002]), .0028, 4, { fecha: true }), M.ALU); } else { const s2 = []; tampa(s2, Array.from({ length: sg }, (_, k) => [x + Math.cos(k / sg * 6.2832) * tr * .95, y + Math.sin(k / sg * 6.2832) * tr * .95, zt - .012]), false); O.add(s2, M.PRETO); } }
  if(q < .45) { cambio(O, X, F, v, d0 + L, q); return d0 + L; }
  /* entre as cornetas: distribuidor, trilho de combustível e os cabos de vela */
  if(ang < 80){ const zv = zc + (bl + .06) * cs + .03; O.add(barra([X(d0 + .02), 0, zv + .045], [X(d0 + .11), 0, zv + .045], .036, 14), M.PRETO); O.add(caixa(xm, 0, zv - .02, L * .80, .09, .05, .012), met); for(const s of [1, -1]) O.add(barra([X(d0 + .04), s * ty * .62, zt - .105], [X(d0 + L - .04), s * ty * .62, zt - .105], .0065, 6), M.OURO);
    if(T.fios) for(const s of [1, -1]) for(let i = 0; i < n; i++){ const x = X(d0 + .03 + p * (i + .5)), [y, z] = pt(s, tp + .004, 0), a = [X(d0 + .10), s * .016, zv + .055 + i * .004]; O.add(tubo(caminho([a, [X(d0 + .14 + i * p * .7), s * (.045 + i * .004), zv + .075], [mist(x, X(d0 + .15), .25), mist(s * .06, y, .55), z + .050], [x, y, z]], 12), .0044, 5), M.FIO); O.add(barra([x, y, z - .004], [x, y + s * .010, z + .016], .0075, 7), M.PRETO); } }
  /* escapes: um tubo por cilindro até o coletor, e daí para trás */
  const es = v.esc || {}, ez = es.z != null ? es.z : .175, ey = es.y != null ? es.y : .255, ed = es.d != null ? es.d : d0 + L + .10; if(es.centro){ /* escapes que saem por dentro do V, em cima */ for(const s of [1, -1]) for(let i = 0; i < n; i++){ const x = X(d0 + .03 + p * (i + .5)), [ya, za] = pt(s, cb - .04, -w * .9), k = (i % 3 - 1) * .042; O.add(tubo(caminho([[x, ya, za], [x - .03, s * .055 + k * .2, za + .085], [X(mist(d0 + .03 + p * (i + .5), ed, .55)), s * (.060 + Math.abs(k) * .5), ez - .01 + k * .4], [X(ed), s * (.070 + (i % 3) * .008), ez + (i % 2) * .030]], 12), .0185, 8), es.mat != null ? es.mat : M.ESCAPE); } }
  else for(const s of [1, -1]) for(let i = 0; i < n; i++){ const x = X(d0 + .03 + p * (i + .5)), [ya, za] = pt(s, cb - .055, w * .95), k = i / Math.max(1, n - 1); O.add(tubo(caminho([[x, ya, za], [x - .012, ya + s * .050, za - .025], [X(mist(d0 + .03 + p * (i + .5), ed, .38)), s * (ey + .045 - .03 * k), mist(za, ez, .62)], [X(ed), s * (ey + (i % 2 ? .020 : -.020)), ez + (i < n / 2 ? .020 : -.020)]], 12), .0190, 8), es.mat != null ? es.mat : M.ESCAPE); }
  for(const e of es.saida || [{ p: [[ed - .01, ey, ez], [ed + .30, ey - .03, ez + .01], [ed + .75, ey - .06, ez + .05]], r: [.036, .046] }]) O.add(dois(tubo(caminho(e.p.map(k => [X(k[0]), k[1], k[2]]), 12), t => { const r = Array.isArray(e.r) ? mist(e.r[0], e.r[1], t) : e.r || .040; return [r, r]; }, 14, { aberto: true })), e.mat != null ? e.mat : es.mat != null ? es.mat : M.ESCAPE), O.add((() => { const u = e.p[e.p.length - 1], r = (Array.isArray(e.r) ? e.r[1] : e.r || .040) * .86, a = X(u[0]) + .03, s = []; tampa(s, Array.from({ length: 12 }, (_, k) => [a, u[1] + Math.cos(k / 12 * 6.2832) * r, u[2] + Math.sin(k / 12 * 6.2832) * r]), true); return dois(s); })(), M.PRETO);
  /* bombas e canos dos lados do bloco */
  for(const s of [1, -1]){ O.add(barra([X(d0 + .03), s * (cw + .045), zc - .05], [X(d0 + .21), s * (cw + .045), zc - .05], .034, 12), M.ALU); O.add(barra([X(d0 + .21), s * (cw + .045), zc - .05], [X(d0 + .36), s * (cw + .040), zc - .05], .024, 10), met); O.add(tubo(caminho([[X(d0 + .04), s * (cw + .06), zc - .03], [X(d0 - .03), s * (cw + .10), zc + .02], [X(d0 - .10), s * (cw + .10), zc + .04]], 8), .017, 8), M.BORR); }
  cambio(O, X, F, v, d0 + L, q); return d0 + L;
}

/* capa seca, câmbio, semieixos e o radiador de óleo */
function cambio(O, X, F, v, d1, q){
  const c = Object.assign({ w: .105, h: .27, z: .27, fim: F.ee + .36 }, v.cambio || {}), met = c.mat != null ? c.mat : M.MAGN, ee = F.ee, zc = v.z != null ? v.z : .20;
  O.add(casco([[X(d1 - .02), zc - .12, zc + .02, zc + .20, .13, .16, .11, 4, 3], [X(mist(d1, ee, .55)), c.z - c.h * .45, c.z, c.z + c.h * .42, c.w * .9, c.w, c.w * .72, 4, 3.4], [X(ee - .10), c.z - c.h / 2, c.z, c.z + c.h / 2, c.w, c.w * 1.05, c.w * .8, 5, 4], [X(ee + .14), c.z - c.h / 2, c.z, c.z + c.h / 2, c.w * .96, c.w, c.w * .78, 5, 4], [X(c.fim), c.z - c.h * .42, c.z, c.z + c.h * .40, c.w * .86, c.w * .9, c.w * .7, 5, 4]], .45 * q + .1, { nx: 16 }), met);
  { const s = [], r = Array.from({ length: 14 }, (_, k) => { const g = k / 14 * 6.2832, a = Math.cos(g), b = Math.sin(g); return [X(c.fim) + .002, Math.sign(a) * Math.pow(Math.abs(a), .55) * c.w * .86, c.z + Math.sign(b) * Math.pow(Math.abs(b), .55) * c.h * .41]; }); tampa(s, r, true); O.add(s, met); } if(q < .45) return;
  /* flanges, tampa redonda do diferencial e a tampa de trás com os parafusos */
  O.add(caixa(X(ee + .15), 0, c.z, .018, c.w * 2.24, c.h * 1.05, .02), met); O.add(caixa(X(d1), 0, zc + .04, .016, .34, .32, .03), met); O.add(dois(torno([[.0005, c.w + .030], [.060, c.w + .028], [.085, c.w + .014], [.092, c.w * .8]], 18, { x: X(ee), z: c.z })), M.ALU); O.add(caixa(X(c.fim) - .012, 0, c.z, .022, c.w * 1.5, c.h * .66, .02), M.ALU);
  for(const y of [-.6, 0, .6]) for(const z of [-.24, .24]) O.add(barra([X(c.fim) - .020, y * c.w, c.z + z * c.h], [X(c.fim) - .030, y * c.w, c.z + z * c.h], .0065, 6), M.ACO); O.add(barra([X(d1 + .02), .09, zc + .23], [X(c.fim - .04), .05, c.z + c.h * .46], .0085, 7), M.ACO); /* haste do câmbio */
  if(v.oleo){ const [d, y, z, l, h, e = .05, inc = 0] = v.oleo; O.add(gira(caixa(X(d), y, z, e, l, h, .006, 1), 'y', inc, [X(d), y, z]), M.RAD); for(const s of [1, -1]) O.add(gira(caixa(X(d), y + s * l * .52, z, e * 1.15, .022, h * 1.04, .006, 1), 'y', inc, [X(d), y, z]), M.ALU); }
  if(v.tanque){ const [d, y, z, l, w, h, m = M.ALU] = v.tanque; O.add(caixa(X(d), y, z, l, w, h, .025, 2), m); O.add(barra([X(d), y, z + h / 2], [X(d), y, z + h / 2 + .022], .024, 12), M.PRETO); }
}

/* braços longos da roda de trás até a célula, molas e barra estabilizadora (o resto da suspensão está em real.js) */
export function tensores(O, X, F, q = 1){
  const v = F.vista || {}, sg = q >= .8 ? 8 : 6, r = v.rb || .0125, m = v.matB != null ? v.matB : M.CROMO; for(const [a, b, rr] of v.bracos || []) O.add(dois(barra([X(a[0]), a[1], a[2]], [X(b[0]), b[1], b[2]], rr || r, sg)), m); if(q < .45) return; for(const [a, b, rr, mt] of v.molas || []) molaA(O, [X(a[0]), a[1], a[2]], [X(b[0]), b[1], b[2]], rr || .036, .0062, mt != null ? mt : M.ACO, q);
  if(v.barraE){ const [d, y, z, d2] = v.barraE; O.add(tubo(caminho([[X(d2), y, z - .05], [X(d), y * .96, z], [X(d), 0, z], [X(d), -y * .96, z], [X(d2), -y, z - .05]], 14), .009, 6), M.ACO); }
}
