/* Dallara DW12 com os kits aerodinâmicos de 2015 a 2017, na configuração de circuito misto: o da Chevrolet e o da Honda.
   Medidas do kit da Chevrolet: fotos de Sonoma 2015 (o Montoya em três quartos com a câmera calculada pelas rodas, o carro 8 de frente e o Pagenaud
   de lado) e de Indianápolis 2015. A célula, a tampa, o arco e a espinha são os de _dw12.js.
   Regiões: plP lateral, plN carenagem baixa, plR rampa na frente da roda dianteira, plD aleta da asa dianteira, plW rampa na frente da roda traseira,
   plF asinha da lateral, plG parede de fora da proteção traseira, plU o tampo dela, plL a alça, plT placas da asa traseira. */
import { M, PARTE, dois, espelha, grade, tampa, tubo, barra, caminho, caixa, placa, lamina, lim, mist, suave } from '../kit.js';
import { dw12, ferr, arco, turbo, miolo, lam, cv } from './_dw12.js';
const CA = M.CARB, PR = M.PRETO, deFrente = (x, y) => y;
/* curva por pontos no plano d-z, em n passos */
const linha = (P, n) => caminho(P.map(p => [p[0], 0, p[1]]), n + 1).map(p => [p[0], p[2]]);

/* ───────────────────────── Chevrolet ───────────────────────── */
const PC = {
  fora: cv([[.66, .330], [.72, .430], [.80, .560], [.90, .670], [1.02, .742], [1.18, .782], [1.40, .800], [2.05, .802], [2.30, .796], [2.52, .780]]),
  topo: cv([[.66, .470], [.80, .505], [1.00, .515], [1.40, .508], [2.05, .478], [2.52, .462]]),
  lip: cv([[.66, .440], [.76, .385], [.90, .358], [1.06, .348]]),
  dentro: cv([[.66, .270], [1.20, .310], [1.60, .345], [1.80, .335], [2.10, .275], [2.52, .180]]),
  sobe: cv([[.66, .02], [1.00, .075], [1.40, .100], [1.80, .070], [2.20, .010], [2.52, -.04]])
};
const PC_R = d => .050 + .020 * suave(.9, 1.2, d);
/* altura vista de lado -> medida da folha: passando da quina, continua para dentro */
export const ladoC = (d, z) => z;
function chevrolet(O, cx, op){
  const { X, X0, fino } = cx, { n, V, quadro, pin, deitada, par, preta } = ferr(O, cx);
  arco(O, cx); turbo(O, cx); miolo(O, cx);
  /* lateral: o teto arredondado que nasce na célula, a parede reta e a tampa plana */
  { const pP = Object.assign(pin('plP', (x, y, z) => { const d = X0 - x, Y = PC.fora(d), r = PC_R(d); return y > Y - r ? z : PC.topo(d) + (Y - r - y); }), { liso: 45 }), m = n(9, 4);
    const alto = (d, zb) => { const Y = PC.fora(d), T = PC.topo(d), r = PC_R(d), yi = PC.dentro(d), s = PC.sobe(d), o = [[0, Y, mist(zb, T - r, .5)], [0, Y, T - r]]; for(let k = 1; k <= 4; k++){ const a = k / 4 * Math.PI / 2; o.push([0, Y - r + r * Math.cos(a), T - r + r * Math.sin(a)]); } for(const [u, h] of [[.35, .10], [.65, .38], [.86, .72], [1, 1]]) o.push([0, mist(Y - r, yi, u), T + s * h]); return o; };
    const A = [], nA = n(12, 5); for(let i = 0; i <= nA; i++){ const d = mist(.66, 1.06, i / nA), Y = PC.fora(d), zl = PC.lip(d), yi = PC.dentro(d); A.push([[0, mist(Y, yi, .5), zl + .012], [0, Y - .045, zl], [0, Y - .010, zl + .022]].concat(alto(d, zl + .02)).map(p => [X(d), p[1], p[2]])); } par(grade(A, false), pP);
    const B = [], nB = n(16, 6); for(let i = 0; i <= nB; i++){ const d = mist(1.06, 2.52, i / nB), Y = PC.fora(d); B.push([[0, Y - .050, .085], [0, Y - .012, .105], [0, Y - .002, .200]].concat(alto(d, .2)).map(p => [X(d), p[1], p[2]])); } par(grade(B, false), pP); quadro('plP', .64, 2.54, .080, 1.10);
    /* a boca do radiador embaixo do teto: o vão escuro */
    preta(grade([[[X(1.10), .30, .085], [X(1.10), .30, .400]], [[X(1.06), .748, .085], [X(1.06), .748, .400]]], true)); preta(grade(A.map(l => [[l[0][0], .26, l[0][2] + .02], [l[0][0], l[1][1], l[1][2] + .004]]), false)); O.add(dois(grade([B[0].slice(0, 5), B[0].slice(0, 5).map(p => [p[0] - .06, p[1] - .045, p[2]])], false)), M.C1); }
  /* carenagem baixa: nasce num nariz redondo, sobe em cunha e acaba cortada em pé, encostada na lateral */
  { const zr = cv([[.735, .165], [.90, .212], [1.28, .306], [1.565, .368]]), L = [[.86, .815, .115], [.79, .880, .135], [.745, .922, .150], [.735, .940, .160], [.80, .945], [.95, .945], [1.12, .942], [1.30, .932], [1.45, .915], [1.565, .895]], A = L.map(([d, y, z0], i) => { const Y = PC.fora(Math.max(1.0, d)), z = z0 || zr(d); return [[y - .012, .070], [y, .100], [y, mist(.1, z, .7)], [y - .008, z], [mist(y, Y, i < 4 ? .25 : .55), z + (i < 4 ? .004 : .016)], [i < 4 ? y - .05 : Y - .004, z + (i < 4 ? 0 : .034)]].map(p => [X(d), p[0], p[1]]); });
    const pN = pin('plN'), F = A[A.length - 1]; par(grade(A, false), pN); par(grade([F, F.map(p => [p[0], PC.fora(1.565) - .01, p[2]])], false), pN); quadro('plN', .72, 1.60, .055, .430); }
  /* rampa na frente da roda traseira, côncava, com a borda virada para trás */
  { const nT = n(12, 5), nY = n(8, 4), fo = linha([[2.500, .090], [2.488, .240], [2.505, .385], [2.545, .500], [2.620, .600], [2.755, .712]], nT * 2), de = linha([[2.06, .476], [2.28, .486], [2.44, .520], [2.58, .590], [2.750, .712]], nT * 2);
    const pW = pin('plW', (x, y, z) => z + Math.max(0, 2.5 - (X0 - x)) * .5, PARTE.asaT, deFrente, 50);
    const S = []; for(let j = 0; j <= nY; j++){ const y = mist(.985, .560, j / nY), w = suave(.86, .66, y), l = []; for(let i = 0; i <= nT * 2; i++){ const a = fo[i], b = de[i], k = i / (nT * 2), bo = .045 * Math.sin(Math.PI * lim((y - .56) / .425, 0, 1)) * suave(.55, .8, k) * suave(1, .86, k); l.push([X(mist(a[0], b[0], w) + bo), y, mist(a[1], b[1], w)]); } S.push(l); } const T = S[0].map((_, i) => S.map(l => l[i])); par(grade(T, false), pW); preta(grade(T.map(l => l.map(p => [p[0] - .014, p[1], p[2] - .004])), true)); quadro('plW', .50, .96, .080, .80);
    par(grade([S[0], S[0].map((p, i) => [p[0] - .030 - .03 * i / (nT * 2), p[1] - .004, p[2]])], true), pW); par(grade([S[nY].slice(nT), S[nY].slice(nT).map(p => [p[0] - .035, p[1] + .002, p[2]])], false), pW); }
  /* asinha em cima da lateral: poste de dentro, plano enviesado e o tirante de fora */
  if(op.asinha !== 0){ const p = pin('plF', x => 3 - (X0 - x), 0, deFrente); par(lamina(V([[1.92, .600, .668], [2.10, .940, .622]]), V([[2.17, .600, .700], [2.41, .940, .664]]), 6, 3, .014, (a, b) => [0, 0, -Math.sin(a * Math.PI) * .012]), p); quadro('plF', .56, .97, .56, 1.12); O.add(dois(placa([[1.915, .480], [1.925, .672], [2.165, .700], [2.150, .470]].map(k => [X(k[0]), k[1]]), 'xz', .600, .012)), M.C1); O.add(dois(barra([X(2.20), .925, .640], [X(2.16), .800, .470], .012, 4, 4)), CA); }
  /* ── proteção da roda traseira: tampo que abraça o pneu, parede de fora e a alça ── */
  { const nT = n(14, 6), P = linha([[3.02, .722], [3.18, .718], [3.36, .690], [3.50, .640], [3.61, .572], [3.682, .480], [3.704, .350], [3.692, .130]], nT), yi = .578, yo = .888, pU = pin('plU', (x, y, z) => 1.5 - y, PARTE.asaT), S = P.map((p, i) => [yo, yo - .012, mist(yo, yi, .5), yi].map((y, j) => [X(p[0] - (j ? 0 : .012)), y, p[1] - (j ? 0 : .012) - (j === 3 ? .004 : 0)])); /* a medida ao longo do tampo é o caminho andado */
    const cam = [0]; for(let i = 1; i < P.length; i++) cam.push(cam[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const total = cam[cam.length - 1], ach = (d, z) => { let b = 0, m = 9; P.forEach((p, i) => { const e = Math.hypot(p[0] - d, p[1] - z); if(e < m){ m = e; b = i; } }); return cam[b]; }; pU.mapa = (x, y, z, k) => [(k === 'plUD' ? -1 : 1) * (3 + ach(X0 - x, z)), -(1.5 - Math.abs(y))]; par(grade(S, false), pU); quadro('plU', 2.97, 3.03 + total, .57, .95); preta(grade(S.map(l => l.slice(1).map(p => [p[0] + .010, p[1], p[2] - .010])), true));
    const arcoP = P.map(([d, z]) => { const a = Math.atan2(z - .351, d - 3), r = .366; return [3 + r * Math.cos(a), .351 + r * Math.sin(a)]; }), W = P.map((p, i) => { const a = arcoP[i]; const b = p[1] < .30 ? [Math.min(p[0] - .02, 3 + Math.sqrt(Math.max(.01, .134 - (p[1] - .351) ** 2))), p[1]] : a; return [[X(b[0]), yo, b[1]], [X(mist(b[0], p[0] - .012, .5)), yo + .003, mist(b[1], p[1] - .012, .5)], [X(p[0] - .012), yo, p[1] - .012]]; }); par(grade(W, false), pin('plG', undefined, PARTE.asaT)); quadro('plG', 2.98, 3.72, .110, .730); preta(grade(W.map(l => l.map(p => [p[0], p[1] - .012, p[2]])), true));
    /* alça: uma cinta larga que sai da placa da asa, passa por cima e desce na quina de fora */
    const pl = [[.578, .700], [.582, .775], [.612, .828], [.670, .850], [.800, .848], [.868, .828], [.900, .775], [.902, .640]], c = caminho(pl.map(p => [0, p[0], p[1]]), n(20, 9)), dm = i => mist(3.625, 3.615, i / c.length) + .02 * Math.sin(i / c.length * Math.PI), F = c.map((p, i) => [[X(dm(i) - .085), p[1], p[2] - .012], [X(dm(i) + .090), p[1], p[2] + .014]]), I = c.map((p, i) => [[X(dm(i) - .085), mist(p[1], .74, .035), p[2] - .012 - .012], [X(dm(i) + .090), mist(p[1], .74, .035), p[2] + .002]]);
    const pL = pin('plL', deitada, PARTE.asaT); par(grade(F, false), pL); par(grade(I, true), pL); quadro('plL', 3.50, 3.76, .57, .95); preta(grade(F.map((l, i) => [l[1], I[i][1]]), false)); O.add(dois(grade(F.map((l, i) => [l[0], I[i][0]]), true)), M.C1); }
  /* ── asa dianteira: a rampa que joga o ar por cima do pneu e o pé dela ── */
  { const nT = n(12, 5), pR = pin('plR', x => X0 - x + 1.5, PARTE.asaD, deFrente), C = [[-1.150, .088], [-1.02, .112], [-.86, .170], [-.70, .252], [-.54, .345], [-.36, .438]], S = linha(C, nT).map(([d, z], i) => { const u = i / nT, y0 = .712, y1 = mist(.915, .935, u); return [[X(d), y1, z - .060 * (1 - u) - .004], [X(d), y1 - .010, z - .034 * (1 - u)], [X(d), mist(y0, y1, .62), z - .010 * (1 - u)], [X(d), mist(y0, y1, .3), z], [X(d), y0, z + .004]]; }); par(grade(S, false), pR); quadro('plR', .68, .96, .32, 1.16); preta(grade(S.map(l => l.map(p => [p[0] - .006, p[1], p[2] - .012])), true));
    par(grade(S.map((l, i) => [l[0], [l[0][0], l[0][1] + .004, mist(.060, .055, i / nT)]]), true), pin('plV', undefined, PARTE.asaD)); quadro('plV', -1.18, -.34, .050, .450);
    O.add(dois(placa(linha(C, nT).concat([[-.37, .10], [-1.13, .080]]).map(k => [X(k[0]), k[1]]), 'xz', .712, .008)), M.C1, { parte: PARTE.asaD }); O.add(dois(lamina(V([[-1.175, .70, .070], [-1.175, .775, .074], [-1.175, .83, .046], [-1.170, .885, .040], [-1.15, .975, .036]]), V([[-.80, .70, .060], [-.80, .775, .060], [-.80, .83, .044], [-.80, .885, .040], [-.78, .965, .036]]), 10, 3, .008)), CA, { parte: PARTE.asaD }); }
  /* frente do assoalho e o defletor embaixo da célula */
  O.add(dois(lamina(V([[.40, .180, .150], [.42, .300, .165], [.46, .400, .180]]), V([[1.02, .180, .085], [1.02, .420, .090], [.90, .660, .095]]), n(8, 4), n(5), .012, (a, b) => [0, 0, -Math.sin(a * Math.PI) * .012])), CA);
}
export const dwChevrolet = (o = {}) => dw12({ esp: M.C3,
  bico: [[-1.274, .226, .268, .082], [-1.262, .212, .292, .106], [-1.225, .204, .314, .124], [-1.12, .200, .342, .138], [-.90, .200, .382, .152], [-.70, .200, .420, .163], [-.47, .198, .474, .178], [-.28, .190, .514, .198]],
  troca: { id: 'dwc',
    asaD: { nova: 1, el: [lam(-1.200, [[0, .205, 0, .24, 1], [.11, .200, 0, .24, 1], [.18, .160, 0, .25, 2], [.26, .108, .002, .27, 3], [.36, .086, .005, .29, 4], [.55, .078, .005, .29, 4], [.712, .092, .005, .29, 4]]), lam(-1.200, [[.348, .134, .235, .210, 20], [.52, .134, .235, .215, 21], [.708, .136, .235, .220, 23]], .08, .05), lam(-1.200, [[.348, .220, .425, .220, 20], [.52, .226, .425, .235, 26], [.708, .236, .425, .260, 34]], .08, .05)],
      placas: [{ y: .345, c: [[-1.000, .092], [-.735, .385], [-.415, .395], [-.560, .260], [-.800, .110]], e: .012 }],
      pilP: [{ y: .110, e: .020, c: [[-1.12, .200], [-1.10, .262], [-.80, .272], [-.86, .195]] }] },
    asaT: { h: .546, el: [[.728, 3.100, .290, 8, .10, .06], [.782, 3.362, .420, 24, .09, .08]], viga: [], placas: [{ c: [[3.085, 1.034], [3.640, 1.030], [3.690, 1.012], [3.755, .955], [3.752, .690], [3.560, .690], [3.500, .640], [3.330, .640], [3.200, .672], [3.030, .676], [3.045, .800]], e: .013, y: .553 }], mastro: [{ c: [[3.17, .420], [3.20, .60], [3.23, .775], [3.36, .785], [3.35, .60], [3.36, .420]], y: .078, e: .012 }] },
    extra: (O, c) => chevrolet(O, c, o) } });

/* ───────────────────────── Honda ─────────────────────────
   Medidas: Marco Andretti em Long Beach 2015 (câmera calculada pelas quatro rodas) e o Hawksworth, no mesmo lugar.
   Regiões que mudam: plH capô alto em lâmina, plP lateral com o painel em ponta, plF degraus, plN carenagem baixa, plG proteção, plU caixa de cima,
   plV placa da asa dianteira, plR cascata, plT placas da asa traseira. */
const PH = {
  fora: cv([[.50, .300], [.56, .450], [.64, .590], [.78, .700], [.95, .770], [1.20, .815], [1.60, .845], [2.00, .885], [2.33, .930], [2.75, .935]]),
  topo: cv([[.50, .500], [.70, .522], [.95, .520], [1.40, .500], [1.90, .470], [2.33, .452], [2.75, .440]]),
  dentro: cv([[.50, .250], [1.20, .310], [1.60, .345], [1.80, .335], [2.10, .275], [2.52, .180]]),
  sobe: cv([[.50, .01], [1.00, .075], [1.40, .105], [1.80, .080], [2.20, .030], [2.52, -.03]]),
  /* capô: altura e meia largura da lâmina e da base */
  cTopo: cv([[1.56, 1.052], [1.80, 1.046], [2.20, 1.028], [2.53, 1.000], [2.80, .826], [3.06, .640], [3.22, .530]]),
  cBase: cv([[1.56, .690], [1.80, .640], [2.20, .570], [2.53, .515], [2.80, .470], [3.22, .420]]),
  cwt: cv([[1.56, .118], [1.70, .078], [1.95, .046], [2.53, .026], [3.22, .024]]),
  cwb: cv([[1.56, .205], [1.80, .232], [2.20, .220], [2.53, .170], [2.80, .120], [3.22, .060]])
};
const PH_R = d => .055 + .015 * suave(.8, 1.2, d);
function honda(O, cx, op){
  const { X, X0, fino } = cx, { n, V, quadro, pin, deitada, par, preta } = ferr(O, cx);
  arco(O, Object.assign({}, cx, { semEspinha: 1 })); turbo(O, cx); miolo(O, cx);
  /* capô alto */
  { const nd = n(26, 9), nz = n(12, 6), pt = { reg: (nx, ny) => ny >= 0 ? 'plHE' : 'plHD', mapa: (x, y, z, k) => [k === 'plHD' ? x - X0 : X0 - x, -z], parte: PARTE.carenagem, liso: 42 }, S = [];
    const sec = d => { const T = PH.cTopo(d), B = PH.cBase(d), a = PH.cwb(d), b = PH.cwt(d), o = []; for(let i = 0; i <= nz; i++){ const t = i / nz, s = Math.min(1, t / .8), u = lim((t - .8) / .2, 0, 1), r = b * .7, zq = T - r; o.push([u ? b * Math.cos(u * Math.PI / 2) : mist(a, b, 1 - Math.pow(1 - s, 1.9)), u ? zq + r * Math.sin(u * Math.PI / 2) : mist(B, zq, s)]); } return o.concat(o.slice(0, -1).reverse().map(p => [-p[0], p[1]])); };
    for(let i = 0; i <= nd; i++){ const d = i === nd ? 3.22 : 1.56 + 1.66 * i / nd; S.push(sec(d).map(p => [X(d), p[0], p[1]])); } O.add(grade(S, false), M.PINT, pt); const f = []; tampa(f, S[nd], true); O.add(f, PR); quadro('plH', 1.42, 3.24, .42, 1.075); }
  /* lateral: teto arredondado, parede reta e o painel que termina em ponta na frente do pneu */
  { const pP = Object.assign(pin('plP', (x, y, z) => { const d = X0 - x, Y = PH.fora(d), r = PH_R(d); return y > Y - r ? z : PH.topo(d) + (Y - r - y); }), { liso: 45 }), m = n(9, 4);
    const alto = (d, zb) => { const Y = PH.fora(d), T = PH.topo(d), r = PH_R(d), yi = PH.dentro(d), s = PH.sobe(d), o = [[0, Y, mist(zb, T - r, .5)], [0, Y, T - r]]; for(let k = 1; k <= 4; k++){ const a = k / 4 * Math.PI / 2; o.push([0, Y - r + r * Math.cos(a), T - r + r * Math.sin(a)]); } for(const [u, h] of [[.35, .10], [.65, .38], [.86, .72], [1, 1]]) o.push([0, mist(Y - r, yi, u), T + s * h]); return o; };
    const lip = cv([[.50, .400], [.62, .375], [.80, .368], [1.02, .362]]), A = [], nA = n(12, 5); for(let i = 0; i <= nA; i++){ const d = mist(.50, .80, i / nA), Y = PH.fora(d), zl = lip(d), yi = PH.dentro(d); A.push([[0, mist(Y, yi, .5), zl + .012], [0, Y - .045, zl], [0, Y - .008, zl + .022]].concat(alto(d, zl + .02)).map(p => [X(d), p[1], p[2]])); } par(grade(A, false), pP);
    const B = [], nB = n(16, 6), fim = 2.34; for(let i = 0; i <= nB; i++){ const d = mist(.80, fim, i / nB), Y = PH.fora(d); B.push([[0, Y - .050, .085], [0, Y - .012, .105], [0, Y - .002, .200]].concat(alto(d, .2)).map(p => [X(d), p[1], p[2]])); } par(grade(B, false), pP);
    /* o painel de fora, da lateral até a ponta alta */
    par(placa([[2.32, .100], [2.32, .545], [2.752, .662], [2.700, .420], [2.668, .128], [2.60, .100]].map(k => [X(k[0]), k[1]]), 'xz', .930, .012, undefined, fino ? { fino: .12 } : {}), Object.assign({}, pP, { mapa: pin('plP').mapa })); quadro('plP', .48, 2.78, .080, 1.10);
    par(grade([[[X(2.14), .893, .440], [X(2.14), .895, .464]], [[X(2.33), .925, .430], [X(2.33), .930, .546]]], false), Object.assign({}, pP, { mapa: pin('plP').mapa }));
    /* o rebaixo do teto entre os degraus, caindo para dentro do pneu */
    preta(grade([[[X(2.34), .925, .440], [X(2.34), .55, .452], [X(2.34), .275, .470]], [[X(2.52), .925, .300], [X(2.52), .55, .330], [X(2.52), .200, .440]]], true));
    preta(grade([[[X(.92), .26, .085], [X(.92), .26, .420]], [[X(.82), .675, .085], [X(.82), .675, .400]]], true)); preta(grade(A.map(l => [[l[0][0], .24, l[0][2] + .02], [l[0][0], l[1][1], l[1][2] + .004]]), false)); O.add(dois(grade([B[0].slice(0, 5), B[0].slice(0, 5).map(p => [p[0] - .06, p[1] - .045, p[2]])], false)), M.C1); }
  /* os dois degraus: lâminas largas do painel até a célula, com o pé de dentro */
  { const p = pin('plF', deitada); par(lamina(V([[2.13, .560, .560], [2.17, .900, .552]]), V([[2.44, .560, .612], [2.40, .900, .586]]), 5, 3, .014, (a, b) => [0, 0, -Math.sin(b * Math.PI) * .012]), p); par(lamina(V([[2.33, .560, .646], [2.37, .925, .612]]), V([[2.66, .560, .704], [2.68, .925, .672]]), 5, 3, .014, (a, b) => [0, 0, -Math.sin(b * Math.PI) * .012]), p); quadro('plF', 2.10, 2.72, .54, .95);
    par(placa([[2.05, .455], [2.10, .570], [2.36, .655], [2.665, .712], [2.66, .600], [2.50, .440]].map(k => [X(k[0]), k[1]]), 'xz', .560, .012), pin('plI')); quadro('plI', 2.02, 2.70, .42, .74); par(placa([[2.16, .455], [2.165, .556], [2.40, .592], [2.40, .53], [2.33, .46]].map(k => [X(k[0]), k[1]]), 'xz', .905, .010), pin('plI')); }
  /* carenagem baixa: uma cunha solta, com a aba curva atrás dela */
  { const C = [[.705, .205], [.742, .108], [1.625, .092], [1.565, .372], [1.30, .335], [1.08, .290], [.86, .240]]; par(placa(C.map(k => [X(k[0]), k[1]]), 'xz', .945, .014, (x, z) => .012 * Math.sin((X0 - x - .7) * 3.2), fino ? { fino: .14 } : {}), pin('plN')); quadro('plN', .68, 1.96, .055, .400);
    preta(grade([[[X(.74), .935, .110], [X(.74), .80, .085], [X(.90), .62, .075]], [[X(1.62), .935, .092], [X(1.62), .80, .080], [X(1.62), .62, .075]]], true));
    par(lamina(V([[1.60, .930, .165], [1.62, .925, .245], [1.72, .905, .298]]), V([[1.80, .925, .125], [1.90, .925, .200], [1.93, .895, .280]]), 6, 3, .010, (a, b) => [0, .015 * Math.sin(b * Math.PI), 0]), pin('plN')); }
  /* ── proteção traseira: parede larga até o chão, tampo sobre o pneu e a caixa de prateleiras em cima ── */
  { const yo = .932, yi = .578, nT = n(12, 5), P = linha([[2.985, .748], [3.10, .758], [3.25, .748], [3.40, .708], [3.52, .640], [3.60, .540], [3.635, .420], [3.625, .300]], nT), pG = pin('plG', undefined, PARTE.asaT), W = P.map(([d, z]) => { const a = Math.atan2(z - .351, d - 3), r = .372; return [[X(3 + r * Math.cos(a)), yo - .006, .351 + r * Math.sin(a)], [X(d), yo, z]]; });
    par(grade(W, false), pG); preta(grade(W.map(l => l.map(p => [p[0], p[1] - .012, p[2]])), true));
    par(placa([[3.350, .118], [3.338, .180], [3.372, .420], [3.40, .560], [3.36, .690], [3.300, .770], [3.400, .800], [3.432, .926], [3.735, .866], [3.718, .600], [3.695, .340], [3.560, .190], [3.420, .122]].map(k => [X(k[0]), k[1]]), 'xz', yo + .002, .014, undefined, fino ? { fino: .12 } : {}), pG); quadro('plG', 2.96, 3.76, .100, .945);
    const pU = pin('plU', deitada, PARTE.asaT); par(grade(P.map((p, i) => [yo, mist(yo, yi, .5), yi].map(y => [X(p[0]), y, p[1]])), false), pU); preta(grade(P.map(p => [yo, mist(yo, yi, .5), yi].map(y => [X(p[0] - .008), y, p[1] - .012])), true)); quadro('plU', 2.96, 3.78, .55, .95);
    par(lamina(V([[3.29, yi, .905], [3.42, yo, .905]]), V([[3.62, yi, .888], [3.735, yo, .862]]), 4, 3, .014, (a, b) => [0, 0, -Math.sin(b * Math.PI) * .012]), pU); par(lamina(V([[3.22, yi, .815], [3.36, yo, .800]]), V([[3.66, yi, .770], [3.72, yo, .720]]), 4, 3, .012, (a, b) => [0, 0, -Math.sin(b * Math.PI) * .010]), pU); }
  /* ── asa dianteira: a placa de fora e a cascata de quatro lâminas ── */
  { const C = [[-.520, .100], [-.530, .428], [-1.080, .440], [-1.098, .300], [-1.045, .080]]; par(placa(C.map(k => [X(k[0]), k[1]]), 'xz', .945, .012, (x, z) => .012 * Math.sin((X0 - x + .5) * 3)), pin('plV', undefined, PARTE.asaD)); quadro('plV', -1.12, -.49, .070, .460); O.add(dois(placa(C.map(k => [X(k[0] * .998), k[1]]), 'xz', .9375, .002, (x, z) => .012 * Math.sin((X0 - x + .5) * 3))), CA, { parte: PARTE.asaD }); O.add(dois(placa([[-.50, .055], [-.50, .110], [-1.04, .092], [-1.10, .050]].map(k => [X(k[0]), k[1]]), 'xz', .955, .014)), CA, { parte: PARTE.asaD });
    const pR = pin('plR', x => X0 - x + 1.5, PARTE.asaD, deFrente), al = [[-1.060, .170, .215], [-.930, .268, .200], [-.800, .352, .215]]; al.forEach(([d, z, c], i) => { const y0 = .350 + .022 * i, zp = .100 + .030 * i, f = (dd, zz) => [[d + dd + .040, y0, zp + zz * .6], [d + dd + .020, y0 + .022, mist(zp, z, .52) + zz * .8], [d + dd + .006, y0 + .075, mist(zp, z, .86) + zz], [d + dd, y0 + .165, z + zz], [d + dd, .640, z + zz + .004], [d + dd, .716, z + zz]]; par(lamina(V(f(0, 0)), V(f(c, .066 + .008 * i)), n(14, 7), 2, .009, (a, b) => [0, 0, -Math.sin(b * Math.PI) * .012]), pR); });
    for(const [d, z, c] of [[-1.030, .205, .150], [-.900, .300, .140], [-.775, .382, .135]]) par(lamina(V([[d, .722, z], [d + .01, .940, z - .004]]), V([[d + c, .722, z + .050], [d + c, .940, z + .046]]), 3, 2, .008, (a, b) => [0, 0, -Math.sin(b * Math.PI) * .010]), pR); quadro('plR', .33, .96, .40, .98);
    O.add(dois(barra([X(-1.03), .560, .120], [X(-.68), .560, .400], .007, 4, 4)), CA, { parte: PARTE.asaD }); O.add(dois(placa([[-1.09, .090], [-1.08, .200], [-.95, .310], [-.80, .400], [-.60, .440], [-.575, .400], [-.70, .230], [-.80, .090]].map(k => [X(k[0]), k[1]]), 'xz', .719, .007)), CA, { parte: PARTE.asaD }); }
  O.add(dois(lamina(V([[.40, .180, .150], [.42, .300, .165], [.46, .400, .180]]), V([[1.02, .180, .085], [1.02, .420, .090], [.90, .660, .095]]), n(8, 4), n(5), .012, (a, b) => [0, 0, -Math.sin(a * Math.PI) * .012])), CA);
}
export const dwHonda = (o = {}) => dw12({ esp: M.C3,
  bico: [[-1.274, .150, .246, .100], [-1.262, .146, .270, .122], [-1.225, .150, .292, .136], [-1.12, .165, .330, .146], [-.90, .182, .378, .156], [-.70, .192, .420, .165], [-.47, .198, .474, .178], [-.28, .190, .514, .198]],
  troca: { id: 'dwh',
    asaD: { nova: 1, el: [lam(-1.215, [[0, .190, 0, .22, 2], [.10, .186, 0, .22, 2], [.17, .165, .005, .24, 3], [.27, .120, .015, .28, 4], [.38, .084, .025, .30, 5], [.60, .070, .030, .31, 5], [.945, .072, .045, .30, 5]])],
      placas: [], pilP: [{ y: .105, e: .020, c: [[-1.12, .190], [-1.10, .250], [-.80, .268], [-.86, .185]] }] },
    asaT: { h: .546, el: [[.722, 3.120, .300, 8, .10, .06], [.852, 3.240, .310, 10, .09, .08], [.918, 3.520, .260, 24, .08, .08]], viga: [], placas: [{ c: [[3.096, 1.080], [3.824, 1.078], [3.832, .815], [3.700, .740], [3.560, .690], [3.300, .690], [3.089, .694]], e: .013, y: .558 }], mastro: [{ c: [[3.18, .420], [3.20, .60], [3.24, .900], [3.40, .910], [3.38, .60], [3.38, .420]], y: .085, e: .012 }] },
    extra: (O, c) => honda(O, c, o) } });
