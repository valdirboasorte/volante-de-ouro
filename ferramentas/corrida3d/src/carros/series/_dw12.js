/* Dallara DW12 (IndyCar, 2012 a 2014), na configuração de circuito misto e de rua. Medidas tiradas de fotos de St. Petersburg 2012 com a câmera
   calculada pelas rodas: um perfil em pista (Ed Carpenter), o Tagliani parado de lado, o Carpenter parado de trás e o Bourdais em Long Beach,
   conferidas pelo entre-eixos de 3,00 m, a largura de 1,99 m e o comprimento de 5,12 m divulgados.
   d = metros atrás do eixo dianteiro, y = meia largura, z = altura. */
import { M, PARTE, dois, espelha, grade, tampa, tubo, barra, caminho, caixa, placa, lamina, lim, mist, suave, pchip } from '../kit.js';
import { fatias } from '../fichas02.js';
export const cv = l => pchip(l.map(k => k[0]), l.map(k => k[1]));
const CA = M.CARB, PR = M.PRETO, EE = 3.00;

/* ── lateral: a prateleira que nasce na célula, o corpo e a corcova na frente do pneu de trás ── */
const POD = {
  fora: cv([[.36, .300], [.50, .355], [.72, .452], [.90, .530], [1.10, .625], [1.22, .690], [1.36, .770], [1.50, .845], [1.66, .905], [1.82, .932], [2.30, .936], [2.75, .926]]),
  labio: cv([[.36, .425], [.60, .400], [.90, .378], [1.22, .358]]),
  topo: cv([[.36, .452], [.80, .449], [1.22, .446], [1.60, .442], [1.78, .438]]),
  crista: cv([[1.50, .442], [1.70, .441], [1.80, .447], [1.94, .470], [2.08, .506], [2.30, .572], [2.50, .622], [2.64, .655], [2.75, .682]]),
  yc: cv([[1.22, .640], [1.50, .672], [1.80, .664], [1.97, .648], [2.30, .636], [2.75, .622]]),
  vale: cv([[1.22, .446], [1.60, .440], [1.90, .425], [2.20, .400], [2.50, .370], [2.75, .335]]),
  dentro: cv([[.36, .270], [1.20, .300], [1.80, .290], [2.20, .250], [2.75, .160]])
};
/* a borda de trás da corcova acompanha o pneu */
const FIM = cv([[.090, 2.630], [.165, 2.594], [.280, 2.582], [.390, 2.592], [.430, 2.640], [.550, 2.704], [.610, 2.738], [.690, 2.752]]);
/* o corte da lateral em d: parede reta até za, curva até a crista (yc, zc), e daí para dentro. S[i] = caminho andado na curva */
const cortes = new Map();
const corte = d => { const k = Math.round(lim(d, 1.22, 2.752) * 200); let c = cortes.get(k); if(c) return c; d = k / 200; const Y = POD.fora(d), t = suave(1.62, 2.10, d), zc = mist(POD.topo(d), POD.crista(d), t > 0 ? 1 : 0), yc = POD.yc(d), za = Math.min(zc - .01, mist(zc - .055, .300, suave(1.55, 2.25, d))), ex = mist(.62, .86, suave(1.6, 2.4, d)), S = [0]; let u = Y, v = za; for(let i = 1; i <= 40; i++){ const a = i / 40 * Math.PI / 2, y = yc + (Y - yc) * Math.pow(Math.cos(a), ex), z = za + (zc - za) * Math.pow(Math.sin(a), ex); S.push(S[i - 1] + Math.hypot(y - u, z - v)); u = y; v = z; } c = { Y, yc, zc, za, ex, S }; cortes.set(k, c); return c; };
const curvaP = (c, r) => { const a = Math.asin(Math.pow(lim(r, 0, 1), 1 / c.ex)) / (Math.PI / 2) * 40, i = Math.min(39, Math.floor(a)); return c.S[i] + (c.S[i + 1] - c.S[i]) * (a - i); };
/* altura vista de lado -> medida na folha da lateral (igual até za; depois, andando pela superfície; acima da crista, para dentro) */
export const ladoP = (d, z) => { if(d < 1.22){ const zt = POD.topo(d); return z; } const c = corte(d); return z <= c.za ? z : z >= c.zc ? c.za + c.S[40] + z - c.zc : c.za + curvaP(c, (z - c.za) / (c.zc - c.za)); };
/* ── espinha: o arco de segurança e a carenagem que desce atrás dele ── */
const ESP = { topo: cv([[1.560, 1.040], [1.600, 1.056], [1.680, 1.038], [1.770, 1.008], [1.908, .964], [2.185, .874], [2.464, .788], [2.665, .722]]), base: cv([[1.56, .700], [1.84, .690], [2.18, .655], [2.51, .615], [2.665, .590]]), wb: cv([[1.56, .150], [1.72, .168], [1.95, .158], [2.20, .128], [2.45, .092], [2.665, .058]]), wt: cv([[1.56, .060], [1.75, .044], [2.10, .032], [2.665, .016]]) };

/* ── arco de segurança, espinha, encosto e câmera de TV ── */
export function arco(O, cx){
  const { X, X0, fino } = cx, { n, quadro } = ferr(O, cx);
  { const nz = n(12, 6), m = 2 * nz + 1, sec = d => { const T = ESP.topo(d), B = ESP.base(d), a = ESP.wb(d), b = ESP.wt(d), fr = 1 - suave(1.56, 1.80, d), o = []; for(let i = 0; i <= nz; i++){ const t = i / nz, s = Math.min(1, t / .70), u = lim((t - .70) / .30, 0, 1), r = b * .85, zq = T - r, y = u ? b * Math.cos(u * Math.PI / 2) : mist(a, b, Math.pow(s, mist(.80, 1.25, fr))), z = u ? zq + r * Math.sin(u * Math.PI / 2) : mist(B, zq, s); o.push([y, z]); } return o.concat(o.slice(0, -1).reverse().map(p => [-p[0], p[1]])); };
    const pt = { reg: (nx, ny) => ny >= 0 ? 'plHE' : 'plHD', mapa: (x, y, z, k) => [k === 'plHD' ? x - X0 : X0 - x, -z], parte: PARTE.carenagem, liso: 50 }, nd = n(22, 8), S = []; for(let i = 0; i <= nd; i++){ const u = i / nd, d = 1.56 + 1.105 * (u * .7 + u * u * .3); S.push(sec(d).map(p => [X(d), p[0], p[1]])); }
    if(!cx.semEspinha){ const s = grade(S, false); O.add(s, M.PINT, pt); const f = []; tampa(f, S[nd], true); O.add(dois(f).slice(0, f.length), PR); quadro('plH', 1.42, 2.70, .58, 1.075); }
    /* a boca: moldura pintada e o vão preto para dentro */
    const F = S[0], alto = F.map(p => p[2]), zb = .872, k = (p, e, dx) => [p[0] + dx, p[1] * e, zb + (Math.max(p[2], zb) - zb) * (e * .5 + .5) * .86 + .012]; const anel = F.filter(p => p[2] >= zb - .02), I = anel.map(p => k(p, .70, -.012)), I2 = anel.map(p => k(p, .52, -.16)); O.add(grade([anel, I], false), M.PINT, pt); O.add(grade([I, I2], false), PR, { liso: 60 }); { const t = []; tampa(t, I2, true); O.add(t, PR); const t2 = []; tampa(t2, I2, false); O.add(t2, PR); }
    /* o encosto arredondado na frente dela */
    const EN = [[1.452, .118, .742], [1.462, .138, .790], [1.484, .152, .832], [1.520, .156, .862], [1.562, .150, .880]].map(([d, w, T]) => { const o = []; for(let i = 0; i <= m; i++){ const a = i / m * Math.PI; o.push([X(d), w * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .72), .690 + (T - .690) * Math.pow(Math.sin(a), .72)]); } return o; }); O.add(grade(EN, false), M.PINT, pt); const p0 = []; tampa(p0, EN[0], false); O.add(p0, M.ESPUMA); O.add(p0.length ? grade([EN[4], EN[4].map(p => [p[0] - .01, p[1] * .5, .86])], false) : [], M.PINT, pt);
    /* câmera de TV: o cilindro em cima do arco */
    O.add(tubo([[X(1.622), 0, 1.040], [X(1.622), 0, 1.090]], [.040, .034], fino ? 14 : 7), PR); O.add(tubo([[X(1.622), 0, 1.084], [X(1.622), 0, 1.152]], .046, fino ? 18 : 8), M.TCAM); O.add(tubo([[X(1.622), 0, 1.152], [X(1.622), 0, 1.158]], [.046, .036], fino ? 18 : 8), M.TCAM); O.add(caixa(X(1.700), 0, 1.066, .075, .050, .022, .006), M.TCAM); }
}
/* ── bocas do turbo, uma de cada lado do cockpit ── */
export function turbo(O, cx){
  const { X, X0, fino } = cx, { quadro } = ferr(O, cx);
  { quadro('plB', 1.52, 2.34, .44, .76); const N = fino ? 26 : 12, anel = (d, y, z, a, b, g) => { const o = []; for(let i = 0; i < N; i++){ const t = i / N * 2 * Math.PI, e = v => Math.sign(v) * Math.pow(Math.abs(v), .82), u = e(Math.cos(t)) * a, k = e(Math.sin(t)) * b; o.push([X(d + u * Math.cos(g)), y + u * Math.sin(g) - Math.max(0, k) * .22, z + k]); } return o; }, L = [anel(1.662, .384, .612, .088, .102, .16), anel(1.670, .380, .612, .098, .112, .15), anel(1.690, .368, .611, .114, .120, .10), anel(1.715, .335, .610, .120, .122, .04)], s = grade(L, false, true), D = [L[0], anel(1.666, .372, .612, .082, .096, .16), anel(1.676, .345, .612, .074, .088, .10)], t = grade(D, false, true); tampa(t, D[2], true);
    O.add(dois(s), M.PINT, { reg: (nx, ny) => ny >= 0 ? 'plBE' : 'plBD', mapa: (x, y, z, k) => [k === 'plBD' ? x - X0 : X0 - x, -z] }); O.add(dois(t), PR); O.add(dois(tubo(L[0], .0055, fino ? 6 : 4, { fecha: true })), CA); }
}
/* tábua de carbono entre as duas proteções, a caixa de batida com a luz e a caixa de câmbio */
export function miolo(O, { X }){
  O.add(placa([[3.452, .372], [3.470, .392], [3.628, .372], [3.632, .345], [3.480, .356]].map(k => [X(k[0]), k[1]]), 'xz', 0, 1.18), CA, { parte: PARTE.asaT, liso: 25 });
  { const cb = [[3.050, .100, .180, .470], [3.300, .092, .240, .455], [3.500, .082, .290, .440], [3.675, .078, .300, .428]].map(([d, w, a, b]) => [[w, a], [w, b], [-w, b], [-w, a]].map(p => [X(d), p[0], p[1]])), s = grade(cb, true, true); tampa(s, cb[3], true); O.add(s, PR, { parte: PARTE.asaT, liso: 20 }); O.add(caixa(X(3.679), 0, .364, .008, .100, .094, .006), M.LUZR); }
}
export const ferr = (O, { X, X0, q, fino }) => {
  const G = O.regs = O.regs || {}, n = (k, a = 3) => Math.max(a, Math.round(k * q)), V = l => l.map(p => [X(p[0]), p[1], p[2]]), quadro = (nm, a, b, z0, z1) => { G[nm + 'E'] = [a, b, -z1, -z0]; G[nm + 'D'] = [-b, -a, -z1, -z0]; };
  const pin = (nm, v = (x, y, z) => z, parte = 0, u = x => X0 - x, liso = 40) => ({ nm, mapa: (x, y, z, k) => { const a = u(x, Math.abs(y), z); return [k === nm + 'D' ? -a : a, -v(x, Math.abs(y), z)]; }, parte, liso }), deitada = (x, y) => 1.5 - y;
  const par = (s, o) => { O.add(s, M.PINT, Object.assign({}, o, { reg: o.nm + 'E' })); O.add(espelha(s), M.PINT, Object.assign({}, o, { reg: o.nm + 'D' })); }, preta = (s, o) => O.add(dois(s), CA, o);
  return { G, n, V, quadro, pin, deitada, par, preta, X, X0, q, fino };
};
function extra(O, cx, op){
  const { X, X0, q, fino } = cx, { G, n, V, quadro, pin, deitada, par, preta } = ferr(O, cx);

  /* folha da lateral (plP): na parede vale a altura; passando da quina ou da crista, continua medindo para dentro */
  { const pP = Object.assign(pin('plP', (x, y, z) => { let d = X0 - x; if(d < 1.22){ const k = POD.fora(d) - .035; return y > k ? z : Math.max(z, POD.topo(d) - .004) + (k - y); } if(d > 2.35) d = 2.35 + .402 * (d - 2.35) / (FIM(lim(z, .09, .69)) - 2.35); const c = corte(d); return y < c.yc - .002 ? c.za + c.S[40] + (c.yc - y) : z <= c.za ? z : c.za + curvaP(c, (z - c.za) / (c.zc - c.za)); }), { liso: 45 });
    const m1 = n(5), m2 = n(12, 5), m3 = n(5), linha = d => { const Y = POD.fora(d);
      if(d < 1.22){ const zt = POD.topo(d), zl = POD.labio(d); return caminho([[0, Y - .030, zl], [0, Y - .006, zl + .010], [0, Y, mist(zl, zt, .45)], [0, Y - .010, zt - .014], [0, Y - .036, zt - .002], [0, mist(Y, POD.dentro(d), .55), zt], [0, POD.dentro(d), zt + .002]], m1 + m2 + m3); }
      const t = suave(1.62, 2.10, d), zc = mist(POD.topo(d), POD.crista(d), t > 0 ? 1 : 0), yc = POD.yc(d), zv = POD.vale(d), yi = POD.dentro(d), za = mist(zc - .055, .300, suave(1.55, 2.25, d)), p = [[0, Y + .004, .092], [0, Y + .003, mist(.092, za, .5)], [0, Y, za]];
      for(let k = 1; k <= 5; k++){ const a = k / 5 * Math.PI / 2, ex = mist(.62, .86, suave(1.6, 2.4, d)); p.push([0, yc + (Y - yc) * Math.pow(Math.cos(a), ex), za + (zc - za) * Math.pow(Math.sin(a), ex)]); }
      const cai = suave(1.80, 2.15, d); p.push([0, yc - .022, zc - .012 * cai], [0, mist(mist(yc, yi, .35), yc - .045, cai), mist(mist(zc, zv, .3), mist(zc, zv, .42), cai)], [0, mist(mist(yc, yi, .65), yc - .085, cai), mist(mist(zc, zv, .7), mist(zc, zv, .86), cai)], [0, mist(yc, yi, .8) , zv + .002], [0, yi, zv]); return caminho(p, m1 + m2 + m3); };
    const A = [], nA = n(12, 5); for(let i = 0; i <= nA; i++){ const d = mist(.36, 1.22, i / nA); A.push(linha(d).map(p => [X(d), p[1], p[2]])); } par(grade(A, false), pP);
    const B = [], nB = n(30, 11), dc = d => d; for(let i = 0; i <= nB; i++){ const u = i / nB, d = mist(1.22, 2.752, u), l = linha(d); B.push(l.map(p => [X(d > 2.35 ? mist(2.35, FIM(lim(p[2], .09, .69)), (d - 2.35) / (2.752 - 2.35)) : dc(d)), p[1], p[2]])); } par(grade(B, false), pP); quadro('plP', .34, 2.77, .080, 1.36);
    /* por baixo da prateleira, a boca do radiador e o forro da corcova virado para o pneu */
    preta(grade(A.map(l => [[l[0][0], l[0][1], l[0][2]], [l[0][0], .28, l[0][2] + .012]]), true)); const a0 = B[0], bo = a0.filter(p => p[2] < .40 || p[1] > .60).slice(0, 4);
    preta(grade([[[X(1.245), .30, .100], [X(1.245), .30, .420]], [[X(1.33), .72, .100], [X(1.33), .72, .420]]], true)); O.add(dois(grade([a0.slice(0, m1 + 1).map(p => [p[0], p[1], p[2]]), a0.slice(0, m1 + 1).map(p => [p[0] - .07, p[1] - .050, p[2]])], false)), M.C1);
    const F = B[nB], Fi = F.map(p => [p[0] + .02, p[1] - .02, p[2] - .012]), Fd = F.map(p => [X(2.40), Math.max(.36, p[1] - .10), Math.min(p[2], .40)]); O.add(dois(grade([F, Fi], false)), CA); O.add(dois(grade([Fi, Fd], false)), CA); }

  /* ── a carenagem baixa na frente da lateral, com o nariz arredondado para dentro ── */
  { const top = cv([[.724, .115], [.735, .150], [.80, .178], [1.00, .226], [1.25, .300], [1.52, .357], [1.565, .358]]), L = [[.880, .800, .7], [.800, .860, .85], [.748, .918, .95], [.724, .955, 1], [.735, .968, 1], [.800, .972, 1], [1.00, .975, 1], [1.25, .975, 1], [1.50, .972, 1], [1.565, .970, 1]], A = L.map(([d, y, k], i) => { const T = i < 3 ? mist(.110, .135, i / 2) : top(d); return [.080, mist(.080, T, .5), T - .008, T].map((z, j) => [X(d + (j === 3 ? .004 : 0)), y - (j === 3 ? .010 : 0), z]); });
    par(grade(A, false), pin('plN')); quadro('plN', .70, 1.60, .060, .380); O.add(dois(grade(A.map(l => l.map(p => [p[0] - .006, p[1] - .016, p[2]])), true)), CA); O.add(dois(grade([A[9], A[9].map(p => [p[0], p[1] - .016, p[2]])], false)), CA); O.add(dois(tubo(L.map((k, i) => [X(k[0]), k[1] - .008, i < 3 ? mist(.110, .135, i / 2) : top(k[0])]), .008, 5)), M.PINT, { reg: (nx, ny) => ny >= 0 ? 'plNE' : 'plND', mapa: (x, y, z, k) => [k === 'plND' ? x - X0 : X0 - x, -z] }); }

  arco(O, cx); turbo(O, cx);

  /* ── a proteção atrás da roda traseira: parede de fora, tampo inclinado, parede de dentro e a janela atrás ── */
  { const zi = cv([[3.10, .630], [3.23, .622], [3.44, .588], [3.60, .540], [3.634, .524]]), zo = cv([[3.10, .600], [3.23, .582], [3.36, .550], [3.60, .452], [3.634, .430]]), zb = cv([[3.22, .104], [3.44, .104], [3.56, .188], [3.634, .238]]), yo = cv([[3.10, .938], [3.36, .926], [3.634, .892]]), yi = .572, fr = z => 3 + Math.sqrt(Math.max(.02, .385 * .385 - (z - .351) ** 2)), nd = n(10, 5), m = n(6, 3), W = [], T = [], I = [];
    for(let i = 0; i <= nd; i++){ const u = i / nd, w = [], t = [], v = []; for(let k = 0; k <= m; k++){ const s = k / m, z0 = mist(.104, zo(3.25), s), d = mist(fr(z0), 3.634, u), z = mist(zb(d), zo(d) - .012, s); w.push([X(d), yo(d) + .004 * Math.sin(s * Math.PI), z]); const dt = mist(mist(fr(zo(3.25)), fr(.622), s), 3.634, u), y = mist(yo(dt) - .012, yi + .012, s); t.push([X(dt), y, mist(zo(dt), zi(dt), Math.pow(s, .85))]); const z1 = mist(.622, .385, s), dv = mist(fr(z1), 3.634, u); v.push([X(dv), yi, mist(zi(dv) - .012, .385, s)]); } W.push(w); T.push([w[m]].concat(t)); I.push([t[m]].concat(v)); }
    par(grade(W, false), pin('plG', undefined, PARTE.asaT)); quadro('plG', 3.20, 3.66, .090, .640); par(grade(T, false), pin('plU', deitada, PARTE.asaT)); quadro('plU', 3.20, 3.66, .53, .95); par(grade(I, false), pin('plI', undefined, PARTE.asaT)); quadro('plI', 3.20, 3.66, .37, .65);
    /* moldura e o vão escuro */
    const c = W[nd].concat(T[nd].slice(1), I[nd].slice(1), [[X(3.634), .600, .345], [X(3.634), .640, .270]]), ce = [0, .75, .37], de = c.map(p => [p[0] + .002, mist(ce[1], p[1], .90), mist(ce[2], p[2], .88)]), fu = de.map(p => [X(3.40), p[1], p[2]]); preta(grade([c, de], true, true)); preta(grade([de, fu], true, true)); { const t = []; tampa(t, fu, false); O.add(dois(t), PR); }
    preta(grade(W.map(l => l.map(p => [p[0], p[1] - .012, p[2]])), true)); preta(grade(T.map(l => l.map(p => [p[0], p[1], p[2] - .012])), true)); preta(grade(I.map(l => l.map(p => [p[0], p[1] + .012, p[2]])), true)); }
  miolo(O, cx);

  /* ── a frente do assoalho, recortada para trás no meio, e o defletor embaixo da célula ── */
  O.add(dois(lamina(V([[.40, .180, .150], [.42, .300, .165], [.46, .400, .180]]), V([[1.02, .180, .085], [1.02, .420, .090], [.90, .660, .095]]), n(8, 4), n(5), .012, (a, b) => [0, 0, -Math.sin(a * Math.PI) * .012])), CA);
}
export const lam = (d, L, e = .09, f = .055) => ({ e: L.map(([y, z, dd, c, g]) => [y, z, d + dd, c, g, e, f]) }), toe = (d, z) => .060 * (d + 1.2) / .74 - .030;
/* roda de 15 polegadas, seis pares de raios */
export const RODA = { n: 6, par: .021, l: [[0, .020], [.5, .012], [1, .015]], y: [[0, -.012], [.5, -.012], [1, -.004]], e: .022, f: [.030, .095], cubo: .058, polF: 15, polT: 15, porca: M.ACO };
export function dw12(o = {}){
  const bico = o.bico || [[-1.274, .238, .288, .046], [-1.262, .222, .312, .076], [-1.225, .210, .331, .100], [-1.12, .202, .349, .122], [-.90, .200, .377, .144], [-.70, .200, .411, .160], [-.47, .198, .468, .176], [-.28, .190, .510, .198]], cel = [[-.10, .173, .552, .220], [.10, .152, .592, .244], [.33, .122, .618, .279], [.59, .092, .637, .317], [.78, .075, .648, .336], [.92, .066, .651, .346], [1.05, .058, .662, .354], [1.18, .053, .692, .359], [1.30, .050, .728, .363], [1.42, .049, .758, .364], [1.52, .049, .772, .356], [1.60, .049, .700, .346], [1.72, .049, .590, .322], [1.95, .050, .540, .306], [2.20, .054, .485, .270], [2.56, .074, .420, .202], [2.95, .118, .368, .138], [3.10, .160, .350, .110]];
  return Object.assign({ era: 8, id: 'dw12', tiras: 1, ee: EE, bitola: [1.736, 1.634], pneus: [.650, .254, .702, .356], roda: RODA, fim: 3.88, motorT: 'v6t',
    casco: fatias([...bico, ...cel], { d1: 3.10, bico: -.34, alt: [[-1.3, .50], [0, .62], [1.0, .68], [3.1, .5]], tt: [[-1.2, .60], [-.7, .64], [0, .68], [.8, .84], [1.5, .84], [2.0, .74], [3.1, .7]], tb: [[-1.2, .74], [0, .80], [1.2, .92]], nt: [[-1.3, 2.6], [-1.0, 3.2], [-.3, 3.8], [.6, 3.4], [1.1, 3.0], [1.6, 3.0]], ab: [[-1.2, .16], [-.3, .11], [.3, .10], [.75, .14], [1.1, .08], [1.4, .03]] }),
    cabine: { boca: [[.80, 0], [.808, .080], [.85, .150], [.95, .192], [1.12, .214], [1.30, .216], [1.42, .198], [1.475, .140], [1.490, 0]], borda: [.006, .005], vol: [.985, .565, .125, 'f1', 22], cabeca: [1.300, .706], encosto: null, colar: { d0: 1.10, d1: 1.42, z: .730, y: .170, mat: M.PRETO }, ombro: .19, zo: .525 },
    capo: { topo: [[1.540, .752], [1.70, .742], [1.90, .722], [2.18, .690], [2.50, .652], [2.68, .622], [2.92, .552], [3.12, .478]], base: [[1.540, .500], [1.8, .470], [2.0, .440], [2.4, .385], [2.75, .340], [3.12, .310]], meia: [[1.540, .366], [1.60, .392], [1.70, .428], [1.82, .440], [1.98, .416], [2.20, .358], [2.45, .288], [2.70, .216], [2.95, .160], [3.12, .128]], k1: [[1.540, .56], [2.1, .52], [2.6, .46], [3.12, .4]], k2: [[1.540, .98], [2.1, .96], [3.12, .80]], k3: [[1.540, .66], [2.1, .62], [3.12, .6]] },
    piso: { plan: [[.98, .10], [1.02, .42], [.90, .66], [.80, .84], [.752, .930], [.80, .966], [1.10, .968], [2.60, .962], [2.66, .600], [3.02, .600], [3.30, .55], [3.44, .50]], z: .055, esp: .022, dif: [2.90, 3.56, .50, .270, 3] },
    asaD: { nova: 1, el: [lam(-1.165, [[0, .212, -.020, .235, 1], [.13, .206, -.020, .240, 1], [.20, .176, -.012, .270, 2], [.29, .118, 0, .330, 3], [.38, .092, .005, .370, 4], [.55, .086, .005, .380, 4], [.832, .086, .005, .380, 4]]), lam(-1.165, [[.300, .118, .350, .080, 16], [.40, .120, .345, .190, 24], [.60, .126, .340, .260, 30], [.832, .130, .340, .270, 32]], .07, .06), lam(-1.165, [[.400, .286, .010, .250, 13], [.60, .290, .002, .258, 13], [.832, .292, .000, .262, 13]], .08, .055), lam(-1.165, [[.440, .254, .345, .265, 26], [.60, .260, .345, .268, 27], [.838, .264, .345, .270, 27]], .07, .06)],
      placas: [{ y: .836, dv: toe, c: [[-1.200, .076], [-1.200, .331], [-.900, .358], [-.868, .272], [-.840, .262], [-.468, .378], [-.455, .360], [-.455, .076]], e: .010 }, { y: .836, dv: toe, c: [[-1.20, .070], [-1.20, .080], [-.86, .080], [-.86, .070]], e: .200, mat: CA }, { y: .398, c: [[-1.160, .235], [-1.160, .325], [-.905, .362], [-.895, .300], [-.940, .215]], e: .007 }, { y: .438, c: [[-.830, .175], [-.830, .272], [-.575, .392], [-.560, .360], [-.640, .150]], e: .007 }],
      pilP: [{ y: .086, e: .020, c: [[-1.12, .205], [-1.10, .260], [-.80, .270], [-.86, .195]] }] },
    asaT: { h: .560, el: [[.742, 3.196, .300, 12, .10, .08], [.822, 3.470, .400, 27, .08, .08]], viga: [], placas: [{ c: [[3.176, 1.018], [3.848, 1.006], [3.872, .985], [3.872, .830], [3.835, .770], [3.760, .716], [3.690, .665], [3.650, .610], [3.618, .545], [3.340, .605], [3.186, .626]], e: .013, y: .566 }], mastro: [{ c: [[3.27, .420], [3.30, .60], [3.33, .790], [3.46, .800], [3.45, .60], [3.46, .420]], y: .078, e: .012 }] },
    susp: { mat: CA, r: [.026, .006], f: { a: [-.14, .462, .41, .492], b: [-.12, .232, .45, .197], emp: [.14, .500, 1], dir: [.05, .394] } }, tras: false,
    esp: { d: .735, y: .452, z: .705, w: .230, h: .075, p: .160, mat: o.esp != null ? o.esp : M.C1, pe: [.775, .340, .545], haste: [.018, .008] }, extra: (O, c) => extra(O, c, o) }, o.troca);
}
