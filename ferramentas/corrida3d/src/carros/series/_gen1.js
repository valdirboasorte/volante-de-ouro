/* Gen1 da Fórmula E (Spark-Renault SRT_01E, chassi Dallara, 2014-15 a 2017-18). Medidas tiradas de fotos com a câmera calculada pelas rodas:
   uma de cima (Jaguar I-Type 1, Frankfurt 2017), um perfil em pista (Londres 2015) e uma de trás (NIO), conferidas pelo entre-eixos de 3,10 m,
   o comprimento de 5,00 m e a largura de 1,80 m divulgados. Duas frentes: asa lisa com placas (2015 e 2016) e a asa em arco que sai do bico
   (2017 e 2018). d = metros atrás do eixo dianteiro, y = meia largura, z = altura. */
import { M, PARTE, dois, espelha, grade, tampa, tubo, barra, caminho, caixa, placa, lamina, lim, mist, suave, pchip } from '../kit.js';
const CA = M.CARB, PR = M.PRETO, EE = 3.10, cv = l => pchip(l.map(k => k[0]), l.map(k => k[1])), LATA = 1.552, LATB = 1.560, RODA0 = 2.822, RODA1 = 2.832, FIM = 3.400;

/* ── a casca: seis pontos por fatia, do meio do topo até a quina de baixo. Antes da lateral ela é a célula (tampo reto, lado em pé);
      depois vira o capô com as laterais, e atrás das rodas só a lâmina baixa que chega até a asa ── */
const ZT = [[-1.107, .438], [-1.095, .456], [-1.026, .484], [-.865, .520], [-.744, .546], [-.545, .570], [-.387, .581], [-.10, .589], [.233, .593], [.60, .600], [.95, .604], [1.12, .604], [1.24, .618], [1.36, .650], [1.46, .690], [1.552, .702], [1.64, .716], [1.76, .742], [1.90, .778], [2.00, .806], [2.105, .832], [2.216, .820], [2.31, .806], [2.447, .770], [2.58, .720], [2.677, .670], [2.771, .630], [2.90, .582], [3.10, .528], [3.25, .502], [3.40, .488]];
const TUBO = {
  y: [[-1.107, .070], [-1.095, .080], [-1.074, .092], [-.84, .113], [-.668, .125], [-.38, .144], [-.093, .172], [.193, .197], [.479, .222], [.741, .250], [.933, .280], [1.10, .306], [1.30, .328], [1.552, .345]],
  b: [[-1.107, .422], [-1.02, .410], [-.90, .386], [-.60, .334], [-.30, .284], [0, .234], [.34, .214], [.49, .203], [.79, .181], [1.08, .161], [1.552, .163]]
};
/* célula: [d, y1, z1-zt, y2, z2-zt, y3, z3, y4, k4]: o tampo, o canto e o ombro (perto do cockpit o tampo sobe em volta do piloto) */
const cy1 = cv([[-1.107, .72], [-.5, .80], [.6, .82], [1.1, .74], [1.36, .66], [1.552, .56]]), cy2 = cv([[-1.107, .98], [.7, .99], [1.1, .92], [1.36, .78], [1.552, .72]]), cz2 = cv([[-1.107, .012], [-1.0, .022], [-.6, .034], [.6, .040], [1.1, .048], [1.36, .072], [1.552, .082]]), cz3 = cv([[-1.107, .5], [-.5, .60], [.6, .62], [1.1, .74], [1.36, .745], [1.552, .735]]);
const LT = {
  y1: [[1.56, .150], [1.70, .115], [1.90, .085], [2.10, .060], [2.30, .050], [2.50, .045], [2.82, .044], [3.10, .050], [3.40, .060]], z1: [[1.56, .700], [1.70, .716], [1.90, .752], [2.10, .800], [2.30, .775], [2.50, .722], [2.70, .640], [2.82, .592], [3.10, .518], [3.40, .484]],
  y2: [[1.56, .238], [1.70, .236], [1.90, .210], [2.10, .172], [2.30, .145], [2.50, .135], [2.82, .140], [3.10, .150], [3.40, .160]], z2: [[1.56, .662], [1.70, .658], [1.90, .645], [2.10, .642], [2.30, .632], [2.50, .600], [2.70, .556], [2.82, .530], [3.10, .488], [3.40, .470]],
  y3: [[1.56, .345], [1.70, .362], [1.90, .366], [2.10, .356], [2.30, .340], [2.60, .330], [3.40, .330]], z3: [[1.56, .582], [1.70, .570], [1.90, .557], [2.10, .548], [2.30, .538], [2.50, .521], [2.70, .512], [2.82, .507], [3.10, .466], [3.40, .452]],
  y4: [[1.56, .500], [1.582, .572], [1.62, .636], [1.70, .695], [1.90, .755], [2.10, .800], [2.30, .820], [2.60, .828], [2.82, .826]], z4: [[1.56, .528], [1.70, .536], [1.90, .530], [2.10, .518], [2.30, .512], [2.60, .505], [2.82, .500]],
  y5: [[1.56, .480], [1.582, .552], [1.62, .620], [1.70, .690], [1.90, .764], [2.10, .818], [2.40, .858], [2.64, .873], [2.82, .872]], z5: [[1.56, .205], [1.70, .248], [1.886, .262], [2.15, .243], [2.41, .230], [2.82, .210]],
  yd: [[2.83, .510], [3.10, .506], [3.40, .506]], zd: [[2.83, .470], [3.10, .450], [3.40, .437]], ze: [[2.83, .360], [3.10, .366], [3.40, .420]]
};
const zt = cv(ZT), ty = cv(TUBO.y), tb = cv(TUBO.b), L = Object.fromEntries(Object.entries(LT).map(([k, v]) => [k, cv(v)]));
function pontos(d){
  const T = zt(d);
  if(d < (LATA + LATB) / 2){ const w = ty(d), b = tb(d), h = T - b; return [[0, T], [w * cy1(d), T - .002 - .010 * suave(1.1, 1.5, d)], [w * cy2(d), T - Math.min(h * .35, cz2(d))], [w, b + h * cz3(d)], [w * mist(.86, .80, suave(-.6, .8, d)), b + h * .20], [w * mist(.62, .52, suave(-.6, .8, d)), b]]; }
  const a = [[0, T], [L.y1(d), L.z1(d)], [L.y2(d), L.z2(d)], [L.y3(d), L.z3(d)]];
  return d < (RODA0 + RODA1) / 2 ? a.concat([[L.y4(d), L.z4(d)], [L.y5(d), L.z5(d)]]) : a.concat([[L.yd(d), L.zd(d)], [L.yd(d) - .004, Math.min(L.zd(d) - .010, L.ze(d))]]);
}
const DIV = [5, 6, 6, 6, 5];
function fatia(d, n1, n2, n3){
  const P = pontos(d), N = Math.max(5, n1 + n2 + n3), tubo = d < (LATA + LATB) / 2, dq = d > (RODA0 + RODA1) / 2;
  let c = DIV.map(k => Math.max(1, Math.floor(k * N / 28))), s = c.reduce((a, b) => a + b, 0); for(let i = 0; s > N; i = (i + 1) % 5) if(c[i] > 1){ c[i]--; s--; } for(let i = 1; s < N; i = (i + 1) % 5){ c[i]++; s++; }
  /* quina viva: 0; curva solta: 1 */
  const q = tubo ? [1, .75, .75, .8, .6, 0] : dq ? [1, 1, 1, .8, 0, 0] : [1, 1, 1, .8, .22, 0], D = i => [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], tg = (i, seg) => { const e = i ? D(i - 1) : [P[1][0], P[0][1] - P[1][1]], f = i < 5 ? D(i) : D(4), le = Math.hypot(...e) || 1e-6, lf = Math.hypot(...f) || 1e-6, l = Math.hypot(...D(seg)), m = i ? [e[0] / le + f[0] / lf, e[1] / le + f[1] / lf] : [1, 0], lm = Math.hypot(...m) || 1, u = D(seg); return [mist(u[0], m[0] / lm * l, q[i]), mist(u[1], m[1] / lm * l, q[i])]; }, o = [];
  for(let i = 0; i < 5; i++){ const a = P[i], b = P[i + 1], A = tg(i, i), B = tg(i + 1, i); for(let k = 0; k < c[i]; k++){ const t = k / c[i], t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = 3 * t2 - 2 * t3, h3 = t3 - t2; o.push([Math.max(0, a[0] * h0 + A[0] * h1 + b[0] * h2 + B[0] * h3), a[1] * h0 + A[1] * h1 + b[1] * h2 + B[1] * h3]); } }
  o.push(P[5]); return o;
}

function extra(O, { X, X0, q, det, fino }, op){
  const G = O.regs = O.regs || {}, n = (k, a = 3) => Math.max(a, Math.round(k * q)), V = l => l.map(p => [X(p[0]), p[1], p[2]]), quadro = (nm, a, b, z0, z1) => { G[nm + 'E'] = [a, b, -z1, -z0]; G[nm + 'D'] = [-b, -a, -z1, -z0]; };
  /* folha: v é o que faz as vezes de altura (z nas chapas em pé, y nas deitadas) */
  const pin = (nm, v = (x, y, z) => z, parte = 0, u = x => X0 - x) => ({ nm, mapa: (x, y, z, k) => { const a = u(x, Math.abs(y), z); return [k === nm + 'D' ? -a : a, -v(x, Math.abs(y), z)]; }, parte, liso: 40 }), deitada = (x, y) => y;
  const par = (s, o) => { O.add(s, M.PINT, Object.assign({}, o, { reg: o.nm + 'E' })); O.add(espelha(s), M.PINT, Object.assign({}, o, { reg: o.nm + 'D' })); };

  /* ── a corcova na frente do pneu de trás: nasce numa ponta em cima da lateral e abre até a roda, onde é cortada ── */
  { const di = cv([[2.215, .745], [2.40, .690], [2.60, .632], [2.822, .590]]), zi = cv([[2.215, .514], [2.40, .566], [2.60, .622], [2.822, .668]]), yo = d => L.y4(d) - .006, zo = d => mist(L.z4(d), mist(.514, .540, suave(2.3, 2.82, d)), 1), nd = n(12, 5), m = n(7, 3), A = [], B = [];
    for(let i = 0; i <= nd; i++){ const d = mist(2.215, 2.822, i / nd), a = di(d), z = zi(d), Y = yo(d), Z = zo(d), pe = Math.max(.36, a - .055 * suave(2.215, 2.5, d)), zp = Math.min(z - .004, mist(L.z3(d), L.z4(d), lim((pe - L.y3(d)) / (L.y4(d) - L.y3(d)), 0, 1)) - .006), l = []; for(let k = 0; k <= m; k++){ const t = k / m; l.push([X(d), mist(a, Y, t), mist(z, Z, Math.pow(t, 1.35)) + Math.sin(t * Math.PI) * .012 * suave(2.215, 2.6, d)]); } A.push(l); B.push([[X(d), pe, zp], [X(d), mist(pe, a, .75), mist(zp, z, .55)], [X(d), a, z]]); }
    par(grade(A, true), pin('plK', deitada, PARTE.carenagem)); quadro('plK', 2.20, 2.84, .560, .840); par(grade(B, true), pin('plJ', undefined, PARTE.carenagem)); quadro('plJ', 2.20, 2.84, .40, .68);
    /* fundo preto virado para o pneu */
    const f = A[nd], g = f.map(p => [p[0], p[1], Math.min(p[2] - .01, .47)]); O.add(dois(grade([f, g], true)), CA, { parte: PARTE.carenagem }); O.add(dois(grade([B[nd], B[nd].map(p => [p[0], Math.max(p[1], .50), .45])], true)), CA, { parte: PARTE.carenagem }); }

  /* ── a saia preta embaixo da lateral, até o assoalho ── */
  { const R = [], nd = n(18, 7); for(let i = 0; i <= nd; i++){ const d = mist(1.50, 2.80, i / nd), dl = Math.max(1.562, d), y = L.y5(dl), z = L.z5(dl) + .004, b = mist(.02, .05, suave(1.5, 2.2, d)); R.push(V([[d, y - .012, z], [d, y - .035, mist(z, .06, .4)], [d, y - .030, mist(z, .06, .75)], [d, y + b * .2, .066]])); } O.add(dois(grade(R, true)), CA, { liso: 50 }); O.add(dois(grade([R[nd], R[nd].map(p => [p[0], .5, p[2]])], true)), CA); }

  /* ── aleta na frente da lateral, presa na célula por um pescoço, e a asinha preta de baixo ── */
  { const A = V([[.962, .272, .500], [1.012, .400, .515], [1.082, .636, .517]]), B = V([[1.425, .325, .520], [1.440, .420, .522], [1.452, .646, .512]]); par(lamina(A, B, n(8, 4), n(6), .026, (a, b) => [0, 0, Math.sin(b * Math.PI) * .016]), pin('plN', deitada, PARTE.carenagem)); quadro('plN', .95, 1.47, .26, .66);
    /* o pescoço: sai da aleta e cai para dentro da boca da lateral */
    O.add(dois(lamina(V([[1.30, .420, .515], [1.31, .400, .470], [1.32, .345, .440]]), V([[1.455, .420, .512], [1.550, .420, .500], [1.555, .350, .470]]), n(5), n(4), .016)), M.C1, { parte: PARTE.carenagem });
    O.add(dois(lamina(V([[1.040, .300, .150], [1.090, .560, .165], [1.160, .735, .175]]), V([[1.540, .300, .110], [1.530, .560, .175], [1.500, .735, .180]]), n(6), n(5), .016, (a, b) => [0, 0, Math.sin(b * Math.PI) * .014])), op.vane != null ? op.vane : CA, { liso: 40 }); O.add(dois(placa([[1.150, .095], [1.150, .185], [1.300, .222], [1.445, .215], [1.580, .125], [1.560, .095]].map(k => [X(k[0]), k[1]]), 'xz', .738, .010)), CA); }

  /* ── arco de segurança vazado, que desce para trás em cima do capô ── */
  { const top = cv([[1.722, 1.000], [1.745, 1.030], [1.80, 1.040], [1.905, 1.030], [1.945, .972], [1.985, .920], [2.050, .884], [2.150, .848], [2.260, .816]]), base = cv([[1.722, .700], [2.26, .790]]), wb = cv([[1.722, .150], [1.90, .130], [2.05, .092], [2.26, .050]]), wt = cv([[1.722, .040], [1.90, .044], [2.05, .040], [2.26, .030]]), F0 = [1.722, 1.735, 1.76, 1.82, 1.905, 1.945, 1.985, 2.05, 2.15, 2.26], m = n(9, 5), arco = (d, g, k) => { const T = top(d) - g * k, B = base(d), W = wb(d) - g, w = Math.max(.008, wt(d) - g * .8), o = []; for(let i = 0; i <= m; i++){ const t = i / m, s = Math.min(1, t / .72), u = lim((t - .72) / .28, 0, 1); o.push(u ? [w * Math.cos(u * Math.PI / 2), T - .030 + .030 * Math.sin(u * Math.PI / 2)] : [mist(W, w, Math.pow(s, .85)), mist(B, T - .030, s)]); } return o.map(p => [X(d), p[0], p[1]]).concat(o.slice(0, -1).reverse().map(p => [X(d), -p[0], p[1]])); };
    const pt = { reg: (nx, ny) => ny >= 0 ? 'plHE' : 'plHD', mapa: (x, y, z, k) => [k === 'plHD' ? x - X0 : X0 - x, -z], parte: PARTE.carenagem, liso: 50 }, R = F0.map(d => arco(d, 0, 0)), dent = F0.filter(d => d < 2.0), I = dent.map(d => arco(d, .026, 1.0)); O.add(grade(R, false), M.PINT, pt); O.add(grade(I, true), M.PINT, pt); O.add(grade([R[0], I[0]], true), M.PINT, pt); O.add(dois(grade([I[I.length - 1], I[I.length - 1].map(p => [p[0] - .05, p[1] * .8, Math.min(p[2], zt(X0 - p[0]) + .01)])], true)), PR); quadro('plH', 1.70, 2.28, .690, 1.045);
    const s = grade([[1.752, 1.036, .034, .004], [1.790, 1.052, .052, .020], [1.900, 1.052, .052, .020], [1.932, 1.036, .034, .004]].map(([d, z, a, b]) => Array.from({ length: 12 }, (_, i) => { const g = i / 12 * 2 * Math.PI; return [X(d), Math.cos(g) * a, z + Math.sin(g) * b]; })), false, true); O.add(s, PR, { liso: 50, parte: PARTE.carenagem }); }

  /* ── a caixa atrás da roda traseira, com o número: topo inclinado, lado em pé e a face de trás ── */
  { const c = [[3.352, .690], [3.725, .572], [3.732, .540], [3.728, .285], [3.700, .268], [3.490, .215], [3.462, .310], [3.470, .470], [3.430, .590]], W0 = .640, W1 = .828, s = placa(c.map(k => [X(k[0]), k[1]]), 'xz', (W0 + W1) / 2, W1 - W0, null, { fino: .12 }), sai = (x, y, z) => y; const lado = [], topo = [], tras = [], den = [], resto = []; for(let i = 0; i < s.length; i += 9){ const a = s.slice(i, i + 9), u = [a[3] - a[0], a[4] - a[1], a[5] - a[2]], v = [a[6] - a[0], a[7] - a[1], a[8] - a[2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...N) || 1, d = X0 - (a[0] + a[3] + a[6]) / 3; (N[1] / l > .6 ? lado : N[1] / l < -.6 ? den : N[2] / l > .5 ? topo : N[0] / l < -.5 && d > 3.65 ? tras : resto).push(...a); }
    par(lado, pin('plG', undefined, PARTE.asaT)); quadro('plG', 3.34, 3.74, .20, .70); par(topo, pin('plU', deitada, PARTE.asaT)); quadro('plU', 3.34, 3.74, .63, .84); par(den, pin('plI', undefined, PARTE.asaT)); quadro('plI', 3.34, 3.74, .20, .70); const mt = Object.assign(pin('plR', undefined, PARTE.asaT, (x, y) => 4.4 - y)); par(tras, mt); quadro('plR', 3.56, 3.77, .25, .59); O.add(dois(resto), CA, { parte: PARTE.asaT }); }
  /* a viga preta entre as duas caixas e a caixa de batida com a luz */
  O.add(placa([[3.500, .452], [3.715, .458], [3.722, .358], [3.700, .352], [3.530, .432]].map(k => [X(k[0]), k[1]]), 'xz', 0, 1.29), CA, { parte: PARTE.asaT, liso: 25 });
  { const cb = [[3.300, .110, .170, .400], [3.600, .085, .230, .385], [3.925, .058, .265, .385]].map(([d, w, a, b]) => { const r = .022; return [[w, a + r], [w, b - r], [w - r, b], [-w + r, b], [-w, b - r], [-w, a + r], [-w + r, a], [w - r, a]].map(p => [X(d), p[0], p[1]]); }), s = grade(cb, true, true); tampa(s, cb[2], true); O.add(dois(s), CA, { liso: 25 }); for(let i = 0; i < 4; i++) for(const e of [1, -1]) O.add(caixa(X(3.929), e * .022, .288 + i * .025, .010, .026, .020, .004), M.LUZR); O.add(dois(placa([[3.500, .440], [3.700, .450], [3.560, .330], [3.460, .340]].map(k => [X(k[0]), k[1]]), 'xz', .070, .012)), CA); }
  /* braços da traseira até a caixa do número */
  O.add(dois(barra([X(3.42), .10, .30], [X(3.60), .64, .34], [.030, .008], fino ? 10 : 6)), CA);

  /* ── frente ── */
  const arcoF = op.arco, bordaF = arcoF ? [[-.440, .846, .612], [-.515, .866, .520], [-.595, .868, .400], [-.675, .850, .260], [-.740, .828, .160], [-.788, .806, .078]] : [[-.359, .868, .570], [-.478, .884, .490], [-.590, .892, .386], [-.664, .894, .276], [-.707, .892, .168], [-.722, .890, .078]], costaF = arcoF ? [[-.332, .842, .612], [-.360, .866, .520], [-.380, .876, .400], [-.402, .880, .260], [-.425, .880, .160], [-.445, .876, .078]] : [[-.332, .870, .552], [-.312, .884, .480], [-.302, .890, .386], [-.302, .892, .276], [-.308, .892, .168], [-.317, .890, .078]];
  par(lamina(V(bordaF), V(costaF), n(18, 7), n(6), .012, (a, b) => [0, Math.sin(b * Math.PI) * .008, 0]), pin('plF', undefined, PARTE.asaD)); quadro('plF', -.87, -.28, .060, .640);
  if(arcoF){ /* o arco: sai do lado do bico, sobe por cima do vão e desce para virar a placa */
    const A = [[-.772, .120, .498], [-.770, .240, .496], [-.755, .355, .512], [-.655, .505, .560], [-.530, .690, .612], [-.465, .800, .632], [-.440, .846, .612]], B = [[-.440, .140, .528], [-.445, .240, .528], [-.456, .365, .548], [-.408, .590, .608], [-.360, .745, .648], [-.338, .815, .642], [-.332, .842, .612]]; par(lamina(V(A), V(B), n(24, 9), n(7), .022, (a, b) => [0, 0, Math.sin(b * Math.PI) * .012]), pin('plA', deitada, PARTE.asaD)); quadro('plA', -.80, -.32, .10, .87);
    /* o lado de dentro da placa: uma vela que fecha da borda da frente até a base */
    par(lamina(V([[-.515, .858, .520], [-.595, .858, .400], [-.675, .840, .260], [-.740, .818, .160], [-.786, .798, .078]]), V([[-.410, .800, .470], [-.440, .762, .380], [-.485, .738, .270], [-.530, .728, .170], [-.580, .724, .095]]), n(12, 5), n(5), .010), pin('plE', undefined, PARTE.asaD)); quadro('plE', -.80, -.40, .070, .54); }
  else { /* a face da frente da placa: curva, da largura do pneu em cima e fina embaixo */
    par(lamina(V(bordaF), V([[-.352, .690, .556], [-.462, .688, .480], [-.566, .700, .380], [-.640, .730, .272], [-.690, .768, .168], [-.716, .800, .082]]), n(18, 7), n(6), .012, (a, b) => [-Math.sin(b * Math.PI) * -.020, 0, Math.sin(b * Math.PI) * .014]), pin('plA', undefined, PARTE.asaD, (x, y) => -.2 - y)); quadro('plA', -1.11, -.87, .060, .60); }
  /* os pés do bico */
  par(placa([[-.925, .108], [-.912, .408], [-.650, .362], [-.690, .112]].map(k => [X(k[0]), k[1]]), 'xz', .086, .020), pin('plC', undefined, PARTE.asaD)); quadro('plC', -.94, -.63, .10, .43);
  /* asinhas pretas de dentro, encostadas na placa */
  par(lamina(V([[-.770, .470, .150], [-.775, .600, .155], [-.770, .760, .165]]), V([[-.545, .470, .268], [-.545, .600, .275], [-.540, .740, .285]]), n(5), n(4), .012, (a, b) => [0, 0, -Math.sin(b * Math.PI) * .014]), pin('plQ', deitada, PARTE.asaD)); quadro('plQ', -.79, -.52, .455, .775); O.add(dois(placa([[-.790, .110], [-.785, .165], [-.540, .300], [-.525, .275], [-.560, .150], [-.640, .110]].map(k => [X(k[0]), k[1]]), 'xz', .470, .010)), CA, { parte: PARTE.asaD });
}
/* roda de 18 polegadas da OZ: quinze raios finos */
const RODA = { n: 15, l: [[0, .022], [.35, .017], [.80, .019], [1, .032]], y: [[0, -.020], [.45, -.014], [.85, -.003], [1, .005]], e: .020, cubo: .044, polF: 18, polT: 18, anel: [.945, 1.0, .010], porca: M.CA1 };
export function gen1(arco){
  const reto = () => 0, asa = arco ? [[0, .100, -.945, .262, 5, .09, .05], [.135, .100, -.943, .262, 5, .09, .05], [.440, .098, -.895, .250, 5, .09, .05], [.645, .096, -.862, .240, 5, .09, .05], [.796, .094, -.806, .220, 5, .09, .05]] : [[0, .100, -.930, .262, 5, .09, .05], [.135, .100, -.928, .262, 5, .09, .05], [.440, .098, -.872, .250, 5, .09, .05], [.645, .096, -.816, .235, 5, .09, .05], [.880, .092, -.722, .200, 5, .09, .05]];
  return { era: 8, id: arco ? 'gen1b' : 'gen1a', tiras: 1, ee: EE, bitola: [1.550, 1.490], pneus: [.650, .250, .690, .305], roda: RODA, fim: 3.94, sulcos: 1,
    casco: { topo: ZT, base: TUBO.b.concat([[1.62, .205], [1.886, .262], [2.41, .230], [2.82, .210], [2.832, .360], [3.40, .420]]), meia: TUBO.y.concat([[1.56, .500], [1.62, .636], [1.90, .764], [2.40, .858], [2.82, .872], [2.832, .510], [3.40, .506]]), sec: fatia, nos: [[LATA], [LATB], [1.570], [1.582], [1.60], [1.62], [1.70], [RODA0], [RODA1]], d1: FIM, bico: -.420, furta: (x, y, z) => { const d = EE * .49 - x; return d > LATA + .001 && d < LATB - .001 && y > .36 && y < .47 && z > .20 || d > RODA0 + .001 && d < RODA1 - .001; } },
    cabine: { boca: [[.766, 0], [.776, .110], [.800, .168], [.897, .194], [1.120, .198], [1.350, .194], [1.480, .186], [1.560, .140], [1.590, 0]], borda: [.010, .008], vol: [.985, .600, .125, 'f1', 22], cabeca: [1.480, .706], encosto: [1.600, .730, .26, .22, .05], ombro: .180, zo: .55 },
    piso: { plan: [[1.30, .28], [1.48, .56], [1.64, .670], [1.86, .765], [2.14, .840], [2.42, .880], [2.760, .885], [2.775, .600], [3.10, .480]], z: .058, esp: .020, dif: [2.90, 3.50, .380, .240, 3] },
    asaD: { nova: 1, el: [{ e: asa }], placas: [] },
    asaT: { h: .560, el: [[.846, 3.462, .200, 3, .10, .05], [.858, 3.648, .165, 20, .08, .05]], viga: [], placas: [{ y: .566, c: [[3.350, .912], [3.440, .908], [3.802, .888], [3.806, .800], [3.700, .610], [3.690, .455], [3.500, .455], [3.440, .600], [3.352, .720]], e: .012 }], mastro: [] },
    esp: { d: .830, y: .345, z: .655, w: .155, h: .055, p: .085, mat: M.C1, pe: [.905, .268, .560] }, halo: null, tras: false,
    susp: { mat: CA, r: [.024, .006], f: { a: [-.20, .470, .24, .500], b: [-.16, .285, .42, .240], emp: [.20, .500, 1], dir: [-.05, .400] } }, extra: (O, c) => extra(O, c, { arco }) };
}
