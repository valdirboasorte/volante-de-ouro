/* Gen3 da Fórmula E (2023 em diante), com a asa e o bico do Gen3 Evo (2025 em diante). Medidas tiradas de fotos oficiais e de
   salão, com as câmeras calculadas pelas rodas. d = metros atrás do eixo dianteiro, y = meia largura, z = altura.
   A carroceria é uma peça só, em flecha: bico, laterais e o deque de trás saem da mesma casca, com uma quina viva em toda a volta. */
import { M, PARTE, dois, espelha, grade, tampa, tubo, barra, caminho, caixa, placa, asa, lim, mist, suave, pchip } from '../kit.js';
const CA = M.CARB, PR = M.PRETO, EE = 2.97, cv = l => pchip(l.map(k => k[0]), l.map(k => k[1]));

/* ── a casca ── */
const ZT = [[-1.23, .354], [-1.09, .389], [-.84, .442], [-.58, .484], [-.44, .507], [-.33, .534], [-.18, .562], [-.07, .585], [.05, .602], [.37, .614], [.57, .623], [.74, .622], [1.00, .620], [1.20, .614], [1.38, .622], [1.48, .650], [1.54, .680], [1.59, .692], [1.96, .692], [2.20, .684], [2.40, .660], [2.60, .626], [2.80, .600], [3.00, .586], [3.20, .577], [3.395, .566]];
/* ombro do cockpit: até onde vai o alto, e onde ele encontra o deque */
const YB = [[1.10, .300], [2.20, .300], [2.40, .265], [2.60, .215], [2.80, .150], [3.00, .100], [3.395, .080]], ZB = [[1.10, .612], [1.20, .612], [1.38, .620], [1.48, .650], [1.54, .686], [1.59, .697], [1.96, .694], [2.20, .686], [2.40, .662], [2.60, .628], [2.80, .600], [3.00, .585], [3.395, .565]];
const YC = [[1.10, .372], [2.40, .370], [2.60, .355], [2.80, .320], [3.00, .260], [3.395, .220]], ZC = [[1.10, .588], [1.40, .585], [2.30, .586], [2.60, .583], [2.80, .578], [3.00, .572], [3.395, .553]];
/* quina */
const YD = [[-1.23, .040], [-1.20, .046], [-1.10, .062], [-1.00, .070], [-.90, .080], [-.80, .091], [-.70, .107], [-.60, .122], [-.40, .148], [-.20, .180], [-.10, .199], [.07, .246], [.24, .300], [.40, .358], [.55, .414], [.75, .470], [.99, .532], [1.16, .600], [1.29, .647], [1.44, .697], [1.60, .752], [1.80, .803], [1.96, .824], [2.15, .824], [2.40, .810], [2.62, .800]];
const ZD = [[-1.23, .350], [-.80, .408], [-.48, .444], [-.14, .481], [.20, .508], [.38, .516], [.80, .508], [1.13, .498], [1.63, .482], [1.90, .477], [2.20, .482], [2.41, .514], [2.62, .540]];
/* beirada de baixo */
const YE = [[-1.23, .034], [-1.10, .052], [-.92, .068], [-.60, .096], [-.36, .114], [-.15, .128], [-.02, .163], [.05, .182], [.17, .222], [.30, .280], [.43, .330], [.66, .362], [.92, .385], [1.15, .458], [1.42, .518], [1.83, .622], [2.28, .732], [2.62, .800]];
const ZE = [[-1.23, .340], [-1.11, .326], [-.92, .286], [-.85, .281], [-.60, .318], [-.36, .368], [-.15, .415], [.05, .450], [.17, .458], [.43, .410], [.66, .402], [.75, .340], [.83, .276], [.92, .263], [1.15, .246], [1.42, .222], [1.83, .188], [2.28, .153], [2.62, .138]];
/* deque atrás da roda */
const YR = [[2.64, .520], [2.72, .514], [2.90, .470], [3.05, .408], [3.20, .374], [3.395, .368]], ZR = [[2.64, .574], [2.90, .561], [3.05, .554], [3.20, .548], [3.395, .537]];
const [zt, yb, zb, yc, zc, yd, zd, ye, ze, yr, zr] = [ZT, YB, ZB, YC, ZC, YD, ZD, YE, ZE, YR, ZR].map(cv), RODA0 = 2.627, RODA1 = 2.640, FIM = 3.395;
const S = t => t * t * (3 - 2 * t);
/* meia seção, do meio do topo até a beirada de baixo; a mesma conta de pontos em todo o carro */
function fatia(d, n1, n2, n3){
  const at = d > RODA1, vao = d > RODA0 && !at, D = at || vao ? [yr(d), zr(d)] : [yd(d), zd(d)], E = at ? [D[0] - .004, D[1] - .018] : vao ? [D[0], .138] : [ye(d), ze(d)], N = n1 + n2, k = suave(1.08, 1.30, d), T = zt(d), o = [], e = mist(2.5, 3.0, suave(-.4, .6, d)), nb = Math.max(2, Math.round(n2 * .42)), nd = n2 - nb;
  const Y1 = yb(d), Z1 = zb(d), Y2 = Math.min(yc(d), D[0] * .92), Z2 = zc(d);
  for(let i = 0; i < N; i++){ const t = i / N, cu = [D[0] * t, D[1] + (T - D[1]) * (1 - Math.pow(t, e))]; let om; if(i <= n1){ const u = i / n1; om = [(Y1 - .010) * u, mist(T, Z1, S(u))]; } else if(i <= n1 + nb){ const u = (i - n1) / nb; om = [mist(Y1 - .010, Y2, u), mist(Z1, Z2, S(Math.pow(u, .92)))]; } else { const u = (i - n1 - nb) / nd; om = [mist(Y2, D[0], u), mist(Z2, D[1], u) + .006 * Math.sin(Math.PI * u)]; } o.push([mist(cu[0], om[0], k), mist(cu[1], om[1], k)]); }
  o.push(D); for(let i = 1; i <= n3; i++){ const u = i / n3; o.push([mist(D[0], E[0], u), mist(D[1], E[1], u)]); } return o;
}
/* a borda do vão da roda acompanha o pneu, e a ponta do deque também é uma flecha */
const curva = cv([[.10, -.025], [.148, -.030], [.296, -.050], [.434, -.030], [.541, .025], [.60, .025]]);
const desloca = (d, y, z) => d > RODA1 ? suave(3.05, FIM, d) * .105 * y / .37 : suave(2.30, 2.61, d) * curva(z) * suave(.50, .74, y);

/* ── peças de fora da casca ── */
function extra(O, { X, X0, q, det, fino, info }, op){
  const G = O.regs = O.regs || {}, n = (k, a = 3) => Math.max(a, Math.round(k * q)), V = l => l.map(p => [X(p[0]), p[1], p[2]]);
  const pinE = (nm, parte = 0) => ({ reg: (nx, ny) => ny >= 0 ? nm + 'E' : nm + 'D', mapa: (x, y, z, k) => [k === nm + 'D' ? x - X0 : X0 - x, -z], parte, liso: 40 }), quadro = (nm, a, b, z0, z1) => { G[nm + 'E'] = [a, b, -z1, -z0]; G[nm + 'D'] = [-b, -a, -z1, -z0]; };
  /* avesso pintado, quase sem gastar folha */
  const pinI = (nm, parte = 0) => { G[nm] = [-.02, .02, -.02, .02]; return { reg: () => nm, mapa: () => [0, 0], parte, liso: 40 }; };

  /* ── santantônio e a caixa de trás, com a boca na frente e a saída de ar oca ── */
  { const L = [[1.769, .690, .150, .175, .190], [1.809, .733, .110, .160, .180], [1.834, .790, .080, .130, .172], [1.843, .880, .070, .104, .168], [1.854, .975, .058, .098, .165], [1.870, 1.008, .055, .098, .165], [1.910, 1.024, .055, .100, .160], [1.966, 1.024, .054, .094, .140], [2.060, 1.016, .052, .080, .110], [2.170, 1.007, .050, .068, .084], [2.400, .952, .050, .060, .068], [2.620, .899, .050, .056, .060], [2.800, .853, .050, .054, .056]].map(k => k), t = [1, 2, 3, 4].map(i => pchip(L.map(k => k[0]), L.map(k => k[i]))), ds = q > .5 ? L.map(k => k[0]).concat([1.789, 1.822, 2.28, 2.51, 2.71]).sort((a, b) => a - b) : L.filter((k, i) => i % 2 === 0).map(k => k[0]);
    /* a frente cai para a frente no alto */
    const tomba = (d, z) => (1 - suave(1.86, 2.10, d)) * .036 * lim((.900 - z) / .1, -1, 1) * lim((z - .72) / .08, 0, 1);
    const m = n(9, 4), anel = (d, r = 0) => { const [z1, wt, w8, w6] = t.map(f => f(d)), y = pchip([.58, .69, .80, 1.03].map((z, i) => z), [w6 + .004, w6, w8, Math.min(wt, w8)]), l = [[0, z1 - r], [wt * .62, z1 - .001 - r]]; for(let i = 0; i <= m; i++){ const z = mist(z1 - .012 - r, .590 + r, Math.pow(i / m, .9)); l.push([Math.max(.004, Math.min(y(z), i ? 9 : wt) - r), z]); } const c = l.map(p => [X(d + tomba(d, p[1]) + suave(2.3, 2.8, d) * .118 * lim((.853 - p[1]) / .245, -.05, 1.1)), p[0], p[1]]); return c.slice(1).reverse().map(p => [p[0], -p[1], p[2]]).concat(c); };
    const A = ds.map(d => anel(d)), s = grade(A, true); O.add(s, M.PINT, pinE('plH', PARTE.carenagem)); quadro('plH', 1.68, 2.95, .580, 1.030);
    const u = A[A.length - 1], b1 = anel(2.8, .009), dd = b1.map(p => [p[0] + .10, p[1] * .9, p[2]]); O.add(grade([u, b1], true), M.PINT, pinE('plH', PARTE.carenagem)); O.add(grade([b1, dd], true), PR, { parte: PARTE.carenagem }); const g = []; tampa(g, dd, true); O.add(g, PR, { parte: PARTE.carenagem });
    if(det){ O.add(caixa(X(2.80), 0, .765, .030, .034, .090, .010), PR, { parte: PARTE.carenagem }); O.add(caixa(X(2.835), 0, .690, .016, .062, .110, .018), CA, { parte: PARTE.carenagem }); }
    /* a boca */
    { const df = z => cv([[.745, 1.817], [.790, 1.834], [.880, 1.843], [.975, 1.854]])(z) + tomba(1.82, z), c = [[.052, .792], [.060, .800], [.060, .815], [.048, .900], [.038, .955], [.028, .966], [0, .968]], p = c.concat(c.slice(0, -1).reverse().map(k => [-k[0], k[1]])), g2 = p.map(k => [X(df(k[1]) - .0035), k[0], k[1]]), s2 = []; tampa(s2, g2, false); O.add(dois(s2.slice(0, 0)).concat(s2), PR, { parte: 0 }); if(det) O.add(tubo(g2, .0035, 5, { fecha: true }), PR); } }

  /* ── câmera em cima ── */
  { const c = [[1.835, 1.048, 1.074, .024], [1.90, 1.036, 1.102, .034], [2.01, 1.036, 1.140, .036], [2.10, 1.058, 1.116, .032], [2.125, 1.068, 1.106, .024]], R = c.map(([d, a, b, w]) => { const r = []; for(let i = 0; i < 12; i++){ const g = i / 12 * 2 * Math.PI, cs = Math.cos(g), sn = Math.sin(g); r.push([X(d), Math.sign(cs) * Math.pow(Math.abs(cs), .6) * w, (a + b) / 2 + Math.sign(sn) * Math.pow(Math.abs(sn), .6) * (b - a) / 2]); } return r; }), s = grade(R, false, true); tampa(s, R[0], true); tampa(s, R[R.length - 1], false); O.add(dois(s), M.TCAM, { liso: 50 }); O.add(caixa(X(1.99), 0, 1.024, .15, .030, .034, .008), PR); }

  /* ── placas inclinadas dos lados: do alto do santantônio até o deque, soltas da caixa ── */
  { const nu = n(7), nv = n(9, 4), P = (u, v) => { const F = [mist(2.280, 1.940, v), mist(.638, 1.013, v)], R = [mist(2.800, 2.100, v), mist(.608, 1.006, v)], h = 1 - v; return [mist(F[0], R[0], u), mist(mist(.374, .358, u), mist(.100, .092, u), 1 - (.92 * h + .08 * h * h * h * h)), mist(F[1], R[1], u)]; }, A = [], B = []; for(let j = 0; j <= nv; j++){ const a = [], b = []; for(let i = 0; i <= nu; i++){ const p = P(i / nu, j / nv); a.push([X(p[0]), p[1], p[2]]); b.push([X(p[0]), p[1] - .016, p[2] - .004]); } A.push(a); B.push(b); }
    const fora = grade(A, true), dn = grade(B, false), bd = []; for(const k of [l => l[0], l => l[nu]]) bd.push(...grade([A.map(k), B.map(k)], k(A[0]) === A[0][0])); const alto = grade([A[nv], B[nv]], false); O.add(dois(fora), M.PINT, pinE('plR', PARTE.carenagem)); quadro('plR', 1.92, 2.82, .600, 1.020); O.add(dois(dn).concat(dois(bd), dois(bd.slice().reduce((o, _, i, l) => { if(i % 9 === 0) o.push(...l.slice(i, i + 3), ...l.slice(i + 6, i + 9), ...l.slice(i + 3, i + 6)); return o; }, [])), dois(alto)), M.PINT, pinI('plRi', PARTE.carenagem)); }
  /* furo do duto atrás do selo da categoria */
  if(det) O.add(dois(muda3(disco([X(2.185), .333, .664], [.10, .96, .26], .038, .025, 18, X))), PR, { parte: PARTE.carenagem });

  /* ── molduras na frente das rodas de trás: tampa e face de fora, abertas na frente ── */
  { const L = [[2.470, 2.735, .530, .597], [2.490, 2.735, .640, .616], [2.522, 2.730, .765, .632], [2.530, 2.728, .792, .632], [2.527, 2.726, .803, .622], [2.470, 2.692, .8045, .580], [2.412, 2.655, .8050, .536]], m = n(5, 2), li = (r, k) => Array.from({ length: m + 1 }, (_, i) => [X(mist(L[r][0], L[r][1], i / m)), L[r][2] - k, L[r][3] - k * (r < 4 ? 1 : 0)]), A = L.map((_, r) => li(r, 0)), B = L.map((_, r) => li(r, .012));
    const folha = { reg: (nx, ny, nz) => (nz > .5 ? O._l : ny) >= 0 ? 'plBE' : 'plBD', mapa: (x, y, z, k) => { const a = Math.abs(y), s = a > .797 ? z : .630 + (.803 - a); return [k === 'plBD' ? x - X0 : X0 - x, -s]; }, parte: PARTE.carenagem, liso: 40 };
    const s = grade(A, false); O._l = 1; O.add(s, M.PINT, folha); O._l = -1; O.add(espelha(s), M.PINT, folha); delete O._l; G.plBE = [2.40, 2.75, -.915, -.530]; G.plBD = [-2.75, -2.40, -.915, -.530];
    const bd = f => { const a = A.map(f), b = B.map(f), g = grade([a, b], true); return dois(g.concat(vira(g))); }; O.add(dois(grade(B, true)), CA, { parte: PARTE.carenagem }); O.add(bd(l => l[0]).concat(bd(l => l[m])), M.PINT, pinI('plBi', PARTE.carenagem));
    if(det) for(const y of [.585, .635, .685, .735]) O.add(dois(placa([[X(2.50), .566], [X(2.72), .566], [X(2.72), .626], [X(2.52), .612]], 'xz', y, .006)), PR, { parte: PARTE.carenagem }); }

  /* ── asinhas de trás ── */
  { const c = [[3.050, .547], [3.150, .666], [3.225, .735], [3.248, .800], [3.660, .800], [3.612, .645], [3.565, .490]], y = (d, z) => mist(mist(.332, .385, lim((d - 3.05) / .5, 0, 1)), .475, lim((z - .50) / .30, 0, 1)), s = placa(c.map(k => [X(k[0]), k[1]]), 'xz', 0, .013, (x, z) => y(X0 - x, z), { fino: .10 });
    for(const e of [1, -1]) O.add(e > 0 ? s : espelha(s), M.PINT, { liso: 30, parte: PARTE.asaT, reg: (nx, ny) => ny * e > .5 ? e > 0 ? 'plTE' : 'plTD' : e > 0 ? 'plUD' : 'plUE', mapa: (x, y2, z, k) => [k.endsWith('D') ? x - X0 : X0 - x, -z] }); quadro('plT', 3.040, 3.670, .482, .808); quadro('plU', 3.040, 3.670, .482, .808);
    O.add(dois(tubo(V([[3.236, .487, .800], [3.40, .487, .802], [3.664, .487, .802]]), [.015, .011], fino ? 8 : 5)), CA, { parte: PARTE.asaT }); if(det) O.add(dois(barra([X(3.30), .30, .555], [X(3.36), .385, .565], [.010, .020], 6)), CA, { parte: PARTE.asaT }); }

  /* ── assoalho: a rampa que sobe até a carroceria e o filete pintado da beirada ── */
  { const nd = n(14, 5), m = n(8, 4), A = []; for(let j = 0; j <= m; j++){ const t = j / m, l = []; for(let i = 0; i <= nd; i++){ const d = mist(mist(1.205, .930, t), 2.690, i / nd), dl = Math.min(d, 2.62), y = mist(.806, ye(dl) - .012, t), z = .106 + (ze(dl) + .004 - .106) * Math.pow(t, 3.2); l.push([X(d), y, z]); } A.push(l); } O.add(dois(grade(A, true)), M.PINT, Object.assign(pinE('plF'), { liso: 50 })); quadro('plF', .925, 2.695, .100, .275); O.add(dois(grade([A[0], A[0].map(p => [p[0], .821, .104])], false)), CA);
    const f = [0, 1].map(k => Array.from({ length: n(10, 4) + 1 }, (_, i) => [X(mist(1.200, 2.690, i / n(10, 4))), .8212, k ? .074 : .106])); O.add(dois(grade(f, false)), M.PINT, pinE('plS')); quadro('plS', 1.190, 2.700, .070, .110);
    /* frente do assoalho e a célula preta por baixo do bico */
    const T = [[-.66, .060, .255, .300], [-.52, .090, .185, .335], [-.38, .108, .120, .366], [-.20, .122, .082, .410], [-.02, .150, .064, .446], [.20, .172, .058, .460], [.44, .196, .056, .414], [.68, .238, .056, .404], [.84, .300, .056, .300], [.98, .372, .058, .266]], R = T.map(([d, w, a, b]) => [[X(d), -w, b], [X(d), -w, mist(a, b, .4)], [X(d), -w * .92, a], [X(d), 0, a], [X(d), w * .92, a], [X(d), w, mist(a, b, .4)], [X(d), w, b]]); O.add(grade(R, false), CA, { liso: 40 }); const g = []; tampa(g, R[0], true); O.add(dois(g.slice(0, 0)).concat(g, vira(g)), CA);
    O.add(dois(placa([[.35, .118], [.385, .040], [.90, .040], [.93, .085], [.84, .215], [.72, .285], [.60, .230]].map(k => [X(k[0]), k[1]]), 'xz', .312, .010)), CA);
    /* miolo preto atrás da carroceria e a caixa de batida, com a luz na ponta */
    O.add(caixa(X(2.88), 0, .315, .50, .46, .36, .03), PR); const cb = [[3.02, .105, .245, .470], [3.30, .082, .254, .432], [3.55, .066, .266, .412], [3.83, .056, .277, .403]].map(([d, w, a, b]) => [[X(d), -w, a], [X(d), w, a], [X(d), w, b], [X(d), -w, b]]), sb = grade(cb, false, true); O.add(sb.concat(vira(sb)), CA, { liso: 20 }); const k = cb[3], ki = k.map(p => [p[0] + .02, p[1] * .84, .340 + (p[2] - .340) * .84]), fu = []; O.add(grade([k, ki], false, true).concat(grade([k, ki], true, true)), CA); tampa(fu, ki, false); O.add(fu.concat(vira(fu)), PR); O.add(caixa(X(3.822), 0, .340, .020, .070, .078, .008), M.LUZR); info.luz = [X(3.835), 0, .340]; if(det) O.add(dois(placa([[3.60, .272], [3.80, .280], [3.79, .230], [3.76, .247], [3.72, .225], [3.68, .245]].map(p => [X(p[0]), p[1]]), 'xz', .030, .006)), CA); }

  /* ── asa de baixo na frente e as lâminas pequenas de dentro das placas ── */
  { const l = [[0, .114, -.962, .400, 2], [.20, .114, -.962, .402, 2], [.33, .113, -.962, .398, 2], [.395, .112, -.960, .368, 2], [.44, .111, -.950, .285, 3], [.52, .108, -.905, .265, 4], [.64, .103, -.822, .235, 5], [.768, .098, -.738, .205, 5]].map(k => [k[0], k[1], X(k[2]), k[3], k[4], .060, .030]); O.add(asa(l, q, { n: 18, nc: 8, ponta: true }), M.PINT, { parte: PARTE.asaD, reg: (nx, ny, nz) => nz >= -.05 ? 'asaL' : 'asaLb', mapa: (x, y, z, k) => k === 'asaL' ? [y, x - X0] : [y * .05, (x - X0) * .05] }); G.asaL = [-.780, .780, .500, .975]; G.asaLb = [-.045, .045, .015, .055];
    if(det) O.add(asa([[.500, .150, X(-.745), .160, 16, .07, .08], [.780, .158, X(-.690), .210, 18, .07, .08]], q, { n: 4, nc: 6, ponta: true }), CA, { parte: PARTE.asaD }); }

  /* os dois lados do pé da asa levam o selo da FIA */
  { const l = z => [[X(-.905), .1202, z], [X(-.645), .1202, z]]; O.add(dois(grade([l(.140), l(.285)], true)), M.PINT, pinE('plC', PARTE.asaD)); quadro('plC', -.910, -.640, .135, .290); }

  /* ── halo: arco largo, a perna no meio deitada para trás e o friso de luz ── */
  { const an = [[1.800, .272, .706], [1.700, .284, .718], [1.560, .298, .740], [1.410, .304, .774], [1.290, .288, .802], [1.190, .230, .820], [1.120, .122, .826], [1.100, 0, .827]].map(k => [X(k[0]), k[1], k[2]]), l = caminho(an.concat(an.slice(0, -1).reverse().map(k => [k[0], -k[1], k[2]])), n(46, 16)), ac = [0]; for(let i = 1; i < l.length; i++) ac.push(ac[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1], l[i][2] - l[i - 1][2])); const T = ac[ac.length - 1] / 2, perto = (x, y) => { let m = 9, r = 0; for(let i = 0; i < l.length; i++){ const e = (l[i][0] - x) ** 2 + (l[i][1] - y) ** 2; if(e < m){ m = e; r = i; } } return r; };
    O.add(tubo(l, t => { const k = Math.abs(t - .5) * 2; return [mist(.036, .026, k * k), mist(.027, .021, k)]; }, fino ? 12 : 7, { n: 2.8 }), M.PINT, { reg: 'halo', mapa: (x, y, z) => { const i = perto(x, y), dentro = Math.hypot(x - X(1.45), y) < Math.hypot(l[i][0] - X(1.45), l[i][1]); return [T - ac[i], -(z - l[i][2]) - (dentro ? .040 : 0)]; }, parte: 0 }); G.halo = [-T - .01, T + .01, -.074, .034];
    { const m = fino ? 12 : 8, pf = [[1.115, .857], [1.022, .836], [.961, .798], [.891, .748], [.822, .697], [.772, .649], [.739, .604]], pt = [[1.115, .792], [1.033, .777], [.989, .750], [.955, .716], [.932, .665], [.929, .640], [.930, .604]], R = pf.map((a, i) => { const b = pt[i], w = mist(.013, .022, i / 6); return Array.from({ length: m }, (_, j) => { const g = j / m * 2 * Math.PI, c = Math.cos(g), k = (1 + Math.sign(c) * Math.pow(Math.abs(c), .8)) / 2; return [X(mist(b[0], a[0], k)), w * Math.sin(g), mist(b[1], a[1], k)]; }); }); O.add(grade(R, false, true), M.PINT, pinE('plA')); quadro('plA', .725, 1.130, .595, .870); }
    O.add(caixa(X(.868), 0, .624, .19, .075, .018, .008), PR); O.add(dois(caixa(X(1.795), .270, .698, .15, .062, .038, .014)), PR); }

  /* ── retrovisores: o braço sobe da carroceria em arco ── */
  O.add(dois(tubo(caminho(V([[.880, .262, .600], [.885, .268, .660], [.905, .300, .715], [.940, .360, .728], [.985, .420, .715]]), 9), [.026, .007], fino ? 8 : 5)), M.C1);
  if(det) O.add(barra([X(.62), 0, .620], [X(.63), 0, .700], .0024, 5), PR);
}
const vira = s => { const o = []; for(let i = 0; i < s.length; i += 9) o.push(...s.slice(i, i + 3), ...s.slice(i + 6, i + 9), ...s.slice(i + 3, i + 6)); return o; };
/* disco virado para uma direção (o furo do duto): centro, normal no sistema do carro (trás, lado, cima), meios-eixos */
function disco(c, nor, a, b, m){ const N = [-nor[0], nor[1], nor[2]], l = Math.hypot(...N), u = N.map(v => v / l), t = [1 - u[0] * u[0], -u[0] * u[1], -u[0] * u[2]], lt = Math.hypot(...t), A = t.map(v => v / lt), B = [u[1] * A[2] - u[2] * A[1], u[2] * A[0] - u[0] * A[2], u[0] * A[1] - u[1] * A[0]], r = []; for(let i = 0; i < m; i++){ const g = i / m * 2 * Math.PI, x = Math.cos(g) * a, y = Math.sin(g) * b; r.push([0, 1, 2].map(k => c[k] + A[k] * x + B[k] * y + u[k] * .012)); } const s = []; tampa(s, r, true); return s; }
const muda3 = s => s.concat(vira(s));

/* placa lateral da asa da frente: abre para trás e tomba para dentro no alto */
const PF = [[.060, -.763, .770], [.161, -.759, .770], [.249, -.727, .715], [.313, -.694, .676], [.378, -.638, .684], [.426, -.605, .670]], PT = [[.050, -.410, .812], [.145, -.400, .806], [.262, -.380, .796], [.345, -.362, .786], [.392, -.325, .798], [.422, -.310, .793]], [dF, yF, dT, yT] = [[PF, 1], [PF, 2], [PT, 1], [PT, 2]].map(([l, k]) => pchip(l.map(a => a[0]), l.map(a => a[k])));
const abre = (d, z) => mist(yF(z), yT(z), lim((d - dF(z)) / (dT(z) - dF(z)), 0, 1));
export function gen3(o = {}){
  return { era: 8, id: 'gen3', tiras: 1, ee: EE, bitola: [1.470, 1.436], pneus: [.636, .230, .678, .270], roda: RODA, fim: 3.83, sulcos: 1,
    casco: { topo: ZT, base: [[-1.23, .340], [-.85, .281], [0, .44], [.60, .404], [.92, .263], [2.62, .138], [2.66, .552], [3.395, .520]], meia: YD.concat([[2.66, .518], [2.90, .470], [3.20, .374], [3.395, .368]]), sec: fatia, dx: desloca, nos: [[RODA0 - .001], [RODA0 + .0119], [RODA1 + .0119]], furta: (d, y, z) => d > 2.54 && d < 2.70 && y > .515 && y < .765 && z < .548, d1: FIM, cauda: 1 },
    cabine: { boca: [[.915, 0], [.925, .105], [.96, .172], [1.04, .220], [1.15, .235], [1.26, .226], [1.42, .206], [1.60, .194], [1.70, .150], [1.735, 0]], borda: [.010, .008], vol: [1.085, .590, .125, 'f1', 22], cabeca: [1.562, .716], encosto: [1.70, .70, .26, .20, .05], ombro: .185, zo: .53 },
    piso: { plan: [[.34, .150], [.86, .190], [.93, .350], [.97, .425], [1.20, .818], [2.685, .818], [2.70, .600], [2.98, .520]], z: .064, esp: .020, dif: [2.76, 3.46, .440, .290, 3] },
    asaD: { el: [{ n: 12, e: [[.070, .418, -.850, .272, 4, .07, .03], [.20, .417, -.828, .252, 4, .07, .03], [.38, .416, -.803, .250, 4, .07, .03], [.50, .416, -.742, .268, 4, .07, .03], [.60, .418, -.664, .278, 3, .07, .03], [.668, .422, -.607, .272, 2, .07, .03], [.730, .422, -.463, .154, 2, .09, .03], [.788, .422, -.326, .018, 2, .20, .03]] }],
      placas: [{ y: 0, dv: abre, e: .011, c: [...PF.map(k => [k[1], k[0]]), ...PT.slice().reverse().map(k => [k[1], k[0]])] }],
      pilP: [{ y: .102, e: .034, c: [[-.956, .112], [-.918, .296], [-.600, .330], [-.612, .112]] }] },
    esp: { d: 1.000, y: .468, z: .703, w: .185, h: .064, p: .120, mat: M.C1 }, halo: null, tras: false,
    susp: { mat: CA, r: [.024, .006], f: { a: [-.16, .420, .40, .420], b: [-.12, .190, .42, .190], emp: [.12, .430, 1], dir: [.05, .340] } }, extra: (O, c) => extra(O, c, o) };
}
/* roda de 17 polegadas: sete raios finos, abertos na ponta */
const RODA = { n: 7, l: [[0, .024], [.45, .013], [.8, .016], [1, .030]], y: [[0, -.030], [.5, -.026], [.85, -.010], [1, .001]], e: .020, f: [.014, .016], cubo: .046, polF: 17.4, polT: 17.4, anel: [.955, 1.0, .010], porca: M.CA1,
  /* o aro de dentro colorido aparece entre os raios; a beirada leva o filete */
  faixas: [[.775, .950, -.0135, M.CA2], [.955, 1.0, .0112, M.CA3]], faixasT: [[.775, .950, -.0135, M.CA4], [.955, 1.0, .0112, M.CA5]] };
