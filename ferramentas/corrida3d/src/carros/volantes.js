/* Corrida 3D: os volantes de cada época e os painéis atrás deles, vistos de perto pelo piloto.
   O volante tem o próprio eixo: x para a frente (o piloto está em -x), y para a esquerda, z para cima.
   O que é escrito ou estampado nele (marca no miolo, nome dos botões) é pintado num mapa só dele: ver estampa(). */
import { M, tubo, torno, caixa, caminho, dois, barra, muda, gira, grade, placa, mist } from './kit.js';
const PI = Math.PI;
/* onde cada mostrador fica na imagem viva do painel (512 x 512): tela, conta-giros, segundo relógio e dois pequenos */
export const VIVO = { tela: [0, 0, 512, 296], giro: [0, 296, 216, 216], rel: [216, 296, 216, 216], pqA: [432, 296, 80, 108], pqB: [432, 404, 80, 108] };
const uvDe = n => { const [x, y, w, h] = Array.isArray(n) ? n : VIVO[n]; return [x / 512, y / 512, (x + w) / 512, (y + h) / 512]; };
/* retângulo virado para o piloto com um pedaço da imagem viva */
export function mostra(O, x, y, z, l, h, qual, mat = M.MOSTR){ const [a, b, c, d] = uvDe(qual); O.add(grade([[[x, y + l / 2, z + h / 2], [x, y - l / 2, z + h / 2]], [[x, y + l / 2, z - h / 2], [x, y - l / 2, z - h / 2]]], false), mat, { uv: [a, b, a, d, c, d, a, b, c, d, c, b], liso: 5 }); }
/* relógio redondo: aro e a face com o ponteiro vivo */
export function mostrador(O, x, y, z, r, qual, aro = M.PRETO){
  const [a, b, c, d] = uvDe(qual), n = 30, s = [], uv = [], u = (a + c) / 2, v = (b + d) / 2, ru = 104 / 512 * (qual === 'pqA' || qual === 'pqB' ? .36 : 1), P = i => { const g = i / n * 2 * PI; return [[x, y + Math.cos(g) * r, z + Math.sin(g) * r], [u - Math.cos(g) * ru, v - Math.sin(g) * ru]]; };
  for(let i = 0; i < n; i++){ const [p, q] = P(i), [p1, q1] = P(i + 1); s.push(x, y, z, ...p1, ...p); uv.push(u, v, ...q1, ...q); } O.add(s, M.MOSTR, { uv, liso: 5 });
  disco(O, x, y, z, [[r * .97, .001], [r * 1.00, -.0075], [r * 1.07, -.0085], [r * 1.13, -.005], [r * 1.14, .020]], 30, aro);
}
/* peça redonda virada para o piloto: perfil [raio, recuo] a partir da face x0 */
const disco = (O, x0, y, z, perfil, n, m, op) => O.add(muda(torno(perfil, n), (u, v, w) => [x0 + v, y + u, z + w]), m, op);
const parafuso = (O, x, y, z, r = .0042, m = M.ALU) => { disco(O, x - .0030, y, z, [[r * .42, .0016], [r * .5, 0], [r * .9, 0], [r, .0008], [r, .0045]], 12, m); disco(O, x - .0014, y, z, [[.0003, 0], [r * .5, 0]], 6, M.PRETO); };
const botao = (O, x, y, z, r, cor, h = .009) => { disco(O, x - h, y, z, [[.0003, 0], [r * .55, .0002], [r * .72, .0012], [r * .76, .005]], 20, cor); disco(O, x - h + .0032, y, z, [[r * .78, .0008], [r * .84, 0], [r * .98, 0], [r * 1.04, .001], [r * 1.06, h]], 22, M.PRETO); };
const rotativo = (O, x, y, z, r, cor, g = 0) => { disco(O, x - .015, y, z, [[.0003, 0], [r * .62, 0], [r * .70, .0014], [r * .80, .0125], [r, .0135], [r * 1.02, .017]], 18, M.PRETO); O.add(gira(caixa(x - .0156, y, z + r * .34, .0022, .0022, r * .62, .0006, 1), 'x', g, [x, y, z]), M.BRANCO); disco(O, x - .0022, y, z, [[r * 1.08, 0], [r * 1.42, .0004], [r * 1.46, .003]], 24, cor); };
const chave = (O, x, y, z, a = 1) => { disco(O, x - .0030, y, z, [[.0040, 0], [.0062, 0], [.0066, .003]], 10, M.ALU); O.add(barra([x - .002, y, z], [x - .017, y, z + a * .0055], [.0021, .0021], 7), M.ALU); disco(O, x - .0185, y, z + a * .006, [[.0003, 0], [.0022, .0008], [.0026, .003]], 8, M.ALU); };
/* laço do aro: círculo que pode ser achatado embaixo e em cima (fração do raio) */
const laco = (r, n, baixo = 9, cima = 9, lado = 9) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, y = Math.cos(a) * r, z = Math.sin(a) * r, q = (v, k) => v / Math.pow(1 + Math.pow(Math.abs(v) / (k * r), 9), 1 / 9); return [0, q(y, lado), q(z, z < 0 ? baixo : cima)]; });
/* o contorno do miolo com raios: ang = direção de cada raio em graus; mei(t) = meia-largura do raio, do cubo (0) ao aro (1) */
function estrela(ang, s0, s1, mei, rc){
  const P = [], N = 6; ang = ang.slice().sort((a, b) => a - b); ang.forEach((g, k) => { const a = g * PI / 180, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], pt = (s, l) => [u[0] * s + n[0] * l, u[1] * s + n[1] * l]; for(let i = 0; i <= N; i++){ const t = i / N; P.push(pt(mist(s0, s1, t), -mei(t))); } for(let i = N; i >= 0; i--){ const t = i / N; P.push(pt(mist(s0, s1, t), mei(t))); }
    const b = (ang[(k + 1) % ang.length] + (k === ang.length - 1 ? 360 : 0)) * PI / 180, d = Math.asin(Math.min(.99, mei(0) / s0)), a0 = a + d, a1 = b - d, m = Math.max(2, Math.round((a1 - a0) / .22)); for(let i = 1; i < m; i++){ const t = i / m, g2 = mist(a0, a1, t), r = mist(Math.hypot(s0, mei(0)), rc, Math.sin(t * PI)); P.push([Math.cos(g2) * r, Math.sin(g2) * r]); } }); return P;
}
/* eixo e engate rápido atrás do miolo */
const coluna = (O, r = .023, l = .20, m = M.ALU) => { disco(O, .003, 0, 0, [[r * 1.02, 0], [r * 1.10, .003], [r * 1.10, .012], [r * .86, .015], [r * .86, .034], [r * 1.22, .036], [r * 1.22, .047], [.010, .049]], 26, m); O.add(barra([.045, 0, 0], [l, 0, 0], .0115, 14), M.PRETO); };
/* borboletas de troca de marcha atrás do volante */
const borboleta = (O, r, m = M.CARB) => { for(const s of [1, -1]) O.add(muda(placa([[.028, -.012], [r * .62, -.034], [r * .82, -.026], [r * .86, .010], [r * .80, .040], [r * .60, .040], [.028, .012]].map(k => [k[0] * s, k[1]]), 'yz', .030, .0035, null, { fino: .03 }), (x, y, z) => [x - Math.pow(Math.max(0, Math.abs(y) - .03) / r, 2) * .012, y, z]), m, { liso: 25 }); };

/* V: { r, tipo, raios, cor, bot, pal, base }. Cada volante é desenhado do jeito que era na época dele */
export function volante(O, V){
  const r = V.r, t = V.tipo;
  if(t === 'madeira') return madeira(O, V); if(t === 'couro') return couro(O, V); if(t === 'f1d') return anos2000(O, V); if(t === 'gtm') return gt(O, V); if(t === 'f1' || t === 'f1b') return moderno(O, V); return camurca(O, V, t);
}

/* anos 70 a 95: aro grosso de camurça preta, três raios chatos forrados até a metade, miolo parafusado com a marca e botões */
function camurca(O, V, t){
  const r = V.r, novo = t === 'f1c', baixo = V.base || (novo && V.pal ? .86 : 9); const L = laco(r, 72, baixo); O.add(tubo(L, [.0158, .0146], 16, { fecha: true, cima: [1, 0, 0] }), M.CAMUR, { liso: 60 });
  /* costura por dentro do aro */
  { const n = 150, P = laco(r - .0137, n, baixo), s = []; for(let i = 0; i < n; i++){ const [, y, z] = P[i], a = Math.atan2(z, y) + .55; s.push(...barra([-.0056, y - Math.cos(a) * .0016, z - Math.sin(a) * .0016], [-.0056, y + Math.cos(a) * .0016, z + Math.sin(a) * .0016], .00055, 4)); } O.add(s, M.PRETO); }
  const ang = V.raios === 4 ? [45, 135, 225, 315] : [0, 180, 270], mei = t2 => mist(mist(.0235, .0165, Math.min(1, t2 * 2.2)), .0275, Math.pow(t2, 2.1)), s1 = r - .006, S = estrela(ang, .034, s1, mei, .0395); O.add(placa(S, 'yz', 0, .0046, null, { fino: .02 }), V.metal ? M.ALU : M.PRETO, { liso: 25 });
  /* o forro de camurça na ponta de cada raio */
  for(const g of ang){ const a = g * PI / 180, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], R = []; for(let i = 0; i <= 7; i++){ const t2 = mist(.50, 1.02, i / 7), s = mist(.034, s1, t2), w = mei(t2) + .0022, e = .0062 + (i === 0 ? -.0020 : 0), l = []; for(let k = 0; k < 14; k++){ const b = k / 14 * 2 * PI, cy = Math.sign(Math.cos(b)) * Math.pow(Math.abs(Math.cos(b)), .45) * w, cx = Math.sign(Math.sin(b)) * Math.pow(Math.abs(Math.sin(b)), .7) * e; l.push([cx, u[0] * s + n[0] * cy, u[1] * s + n[1] * cy]); } R.push(l); } const q = grade(R, true, true); const c = [0, 0, 0]; for(const p of R[0]) p.forEach((v, i) => c[i] += v / 14); for(let k = 0; k < 14; k++) q.push(...c, ...R[0][k], ...R[0][(k + 1) % 14]); O.add(q, M.CAMUR, { liso: 50 }); }
  /* miolo: seis parafusos e a pastilha com a marca */
  for(let k = 0; k < 6; k++){ const a = (k * 60 + 30) * PI / 180; parafuso(O, -.0023, Math.cos(a) * .0305, Math.sin(a) * .0305); } marca(O, -.0062, .0235, 'cubo'); disco(O, -.0062, 0, 0, [[.0235, 0], [.0247, .0008], [.0250, .004]], 32, M.PRETO); coluna(O);
  const B = V.bot || (novo ? [[.058, .004, .0088, M.LUZR], [-.058, .004, .0088, M.LUZB], [.050, -.022, .0070, M.OURO]] : [[.055, .001, .0092, M.LUZR]]); for(const [y, z, rr, m] of B) botao(O, -.0023, y, z, rr, m); if(V.pal) borboleta(O, r);
}
/* plaquinha redonda com estampa própria */
function marca(O, x, r, nome){ const n = 28, s = []; for(let i = 0; i < n; i++){ const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; s.push(x, 0, 0, x, Math.cos(b) * r, Math.sin(b) * r, x, Math.cos(a) * r, Math.sin(a) * r); } O.add(s, M.PINT, { reg: nome, mapa: (a, y, z) => [-y, -z], liso: 5 }); }

/* 1950 a 65, carros de motor dianteiro: aro fino de madeira com alma de alumínio e rebites */
function madeira(O, V){
  const r = V.r, n = 84, C = laco(r, n); O.add(tubo(C, [.0125, .0098], 14, { fecha: true, cima: [1, 0, 0] }), M.MADEIRA, { liso: 60 }); for(const k of [1, -1]) O.add(tubo(laco(r + k * .0116, n), [.0022, .0016], 6, { fecha: true, cima: [1, 0, 0] }), M.ALU);
  const N = V.raios || 4, ang = N === 3 ? [0, 180, 270] : [38, 142, 218, 322]; raiosFurados(O, ang, .034, r - .010, .0170, .0125, .0032, .0072, 4); for(let k = 0; k < 24; k++){ const a = (k + .5) / 24 * 2 * PI; disco(O, -.0112, Math.cos(a) * r, Math.sin(a) * r, [[.0003, 0], [.0016, .0003], [.0021, .0016]], 8, M.ALU); }
  for(let k = 0; k < 6; k++){ const a = k * PI / 3; parafuso(O, -.0016, Math.cos(a) * .0285, Math.sin(a) * .0285, .0038, M.CROMO); } disco(O, -.013, 0, 0, [[.0175, .0002], [.0190, -.0002], [.0210, .003], [.0215, .013]], 30, M.CROMO); marca(O, -.0130, .0178, 'cubo'); coluna(O, .022, .34, M.ALU);
}
/* raios de alumínio com furos redondos: cada raio é uma fita com os furos recortados */
function raiosFurados(O, ang, s0, s1, w0, w1, esp, rf, nf){
  for(const g of ang){ const a = g * PI / 180, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], pt = (s, l) => [u[0] * s + n[0] * l, u[1] * s + n[1] * l], s = []; const cen = Array.from({ length: nf }, (_, i) => mist(s0 + .014, s1 - .014, (i + .5) / nf)), lim2 = [s0, ...cen.slice(1).map((c, i) => (c + cen[i]) / 2), s1], w = q => mist(w0, w1, (q - s0) / (s1 - s0));
    for(let i = 0; i < nf; i++){ const A = lim2[i], B = lim2[i + 1], c = cen[i], K = 20, rr = rf * mist(1, .72, i / Math.max(1, nf - 1)); const fora = k => { const b = k / K * 2 * PI, cs = Math.cos(b), sn = Math.sin(b), t = Math.min(cs > 0 ? (B - c) / cs : cs < 0 ? (A - c) / cs : 9, 9), h = Math.abs(sn) > 1e-6 ? w(c + cs * .01) / Math.abs(sn) : 9, q = Math.min(t, h); return pt(c + cs * q, sn * q); }, den = k => { const b = k / K * 2 * PI; return pt(c + Math.cos(b) * rr, Math.sin(b) * rr); }; for(let k = 0; k < K; k++){ const p = fora(k), q = fora(k + 1), d = den(k), e = den(k + 1), f = -esp / 2, t = esp / 2; s.push(f, ...p, f, ...e, f, ...q, f, ...p, f, ...d, f, ...e); s.push(t, ...p, t, ...q, t, ...e, t, ...p, t, ...e, t, ...d); s.push(f, ...d, t, ...e, f, ...e, f, ...d, t, ...d, t, ...e); } }
    for(const l of [1, -1]){ const a0 = pt(s0, l * w(s0)), a1 = pt(s1, l * w(s1)), f = -esp / 2, t = esp / 2; l > 0 ? s.push(f, ...a0, f, ...a1, t, ...a1, f, ...a0, t, ...a1, t, ...a0) : s.push(f, ...a0, t, ...a1, f, ...a1, f, ...a0, t, ...a0, t, ...a1); } O.add(s, M.ALU, { liso: 20 }); }
  O.add(placa(Array.from({ length: 32 }, (_, i) => [Math.cos(i / 32 * 2 * PI) * (s0 + .004), Math.sin(i / 32 * 2 * PI) * (s0 + .004)]), 'yz', 0, esp * 1.02), M.ALU);
}
/* anos 60: menor, aro forrado de couro com a costura à vista e três raios de alumínio */
function couro(O, V){
  const r = V.r, C = laco(r, 72); O.add(tubo(C, [.0136, .0120], 14, { fecha: true, cima: [1, 0, 0] }), V.cor != null ? V.cor : M.COUROP, { liso: 60 }); const n = 130, s = []; for(let i = 0; i < n; i++){ const a = i / n * 2 * PI, y = Math.cos(a), z = Math.sin(a), q = r - .0118; for(const k of [1, -1]) s.push(...barra([-.0062, y * q - z * .0012 * k - y * .0012, z * q + y * .0012 * k - z * .0012], [-.0062, y * q + z * .0012 * k + y * .0012, z * q - y * .0012 * k + z * .0012], .0005, 4)); } O.add(s, M.BRANCO);
  raiosFurados(O, [0, 180, 270], .032, r - .008, .0175, .0130, .0036, .0074, 3); for(let k = 0; k < 6; k++){ const a = (k * 60 + 30) * PI / 180; parafuso(O, -.0018, Math.cos(a) * .0275, Math.sin(a) * .0275, .0038); } disco(O, -.010, 0, 0, [[.0165, .0002], [.0180, 0], [.0200, .003], [.0205, .010]], 30, V.preto ? M.PRETO : M.ALU); marca(O, -.0100, .0168, 'cubo'); coluna(O, .021, .30);
}
/* 1996 a 2001: o painel inteiro foi para o volante. Laço fechado achatado, chapa de carbono, telinha de cristal líquido, luzes e botões */
function anos2000(O, V){
  const r = V.r, hz = r * .82; O.add(tubo(laco(r, 84, .80, .70), [.0152, .0150], 16, { fecha: true, cima: [1, 0, 0] }), M.CAMUR, { liso: 60 });
  const H = r * .70, B = r * .80, C = caminho([[-r * .99, .012], [-r * .80, .026], [-.066, H * .62], [-.058, H * .98], [0, H * 1.0], [.058, H * .98], [.066, H * .62], [r * .80, .026], [r * .99, .012], [r * .99, -.016], [r * .74, -.034], [.050, -B * .60], [.030, -B * .99], [0, -B * 1.0], [-.030, -B * .99], [-.050, -B * .60], [-r * .74, -.034], [-r * .99, -.016]].map(k => [0, k[0], k[1]]), 96, true).map(k => [k[1], k[2]]);
  O.add(placa(C, 'yz', .002, .012, null, { fino: .022 }), M.CARB, { liso: 25 }); O.add(muda(caixa(0, 0, .026, .020, .112, .070, .008, 2), (x, y, z) => [x - .006, y, z]), M.PRETO); /* a face pintada, com o nome dos botões */
  const f = -.0166; O.add(grade([[[f, .055, .060], [f, -.055, .060]], [[f, .055, -.008], [f, -.055, -.008]]], false), M.PINT, { reg: 'face', mapa: (x, y, z) => [-y, -z], liso: 5 }); mostra(O, f - .0006, 0, .024, .076, .040, 'tela'); O.add(muda(caixa(0, 0, .024, .0030, .084, .048, .003, 1), (x, y, z) => [x + f + .0012, y, z]), M.PRETO);
  for(let k = 3; k < 12; k++) disco(O, f - .0022, .063 - k * .009, .0535, [[.0003, 0], [.0020, .0004], [.0027, .0022]], 10, M.LED);
  const b = [[.073, .020, M.LUZR], [.073, .000, M.LUZB], [-.073, .020, M.OURO], [-.073, .000, M.C1], [.052, -.020, M.BRANCO], [-.052, -.020, M.LUZR], [.095, .004, M.OURO], [-.095, .004, M.LUZB]]; for(const [y, z, m] of b) if(Math.abs(y) < r * .86) botao(O, -.004, y, z, .0068, m); for(const [y, z, m, g] of [[.026, -.030, M.OURO, -40], [-.026, -.030, M.LUZR, 30], [0, -.062, M.BRANCO, 0]]) rotativo(O, -.004, y, z, .0095, m, g); borboleta(O, r, M.CARB); coluna(O, .024, .18);
}
/* volantes de hoje: duas empunhaduras e a tela */
function moderno(O, V){
  const r = V.r, L = V.tipo, h = L === 'f1' ? .078 : .086, w = r;
  O.add(placa([[-w * .78, -h * .80], [-w * .92, -h * .25], [-w * .86, h * .62], [-w * .55, h * .98], [w * .55, h * .98], [w * .86, h * .62], [w * .92, -h * .25], [w * .78, -h * .80], [w * .35, -h * 1.02], [-w * .35, -h * 1.02]], 'yz', 0, .026, null, { fino: .05 }), M.CARB, { liso: 25 });
  for(const s of [1, -1]) O.add(tubo(caminho([[.0, s * w * .80, -h * .92], [-.003, s * w * 1.0, -h * .62], [-.006, s * w * 1.05, h * .05], [-.003, s * w * .97, h * .68], [.0, s * w * .74, h * 1.02]], 18), [.0165, .0175], 14), M.CAMUR, { liso: 60 });
  mostra(O, -.0156, 0, .013, .116, .066, 'tela', M.TELA); O.add(caixa(-.0132, 0, .013, .003, .128, .076, .003, 1), M.PRETO); for(let k = 0; k < 15; k++) O.add(caixa(-.0150, .063 - k * .009, .0585, .004, .0062, .0052, .001, 1), M.LED, { uv: null });
  for(const [y, z, m] of [[.082, .030, M.LUZR], [.082, .004, M.C2], [.088, -.022, M.OURO], [.062, -.040, M.LUZB], [-.082, .030, M.BRANCO], [-.082, .004, M.OURO], [-.088, -.022, M.C1], [-.062, -.040, M.LUZR], [.036, -.036, M.ALU], [-.036, -.036, M.ALU]]) if(Math.abs(y) < w * .82) botao(O, -.013, y, z, .0066, m, .010); for(const [y, z, m, g] of [[.055, -.062, M.C1, -30], [0, -.052, M.C2, 0], [-.055, -.062, M.C1, 45]]) rotativo(O, -.013, y, z, .0095, m, g); O.add(dois(caixa(.022, w * .60, .012, .005, .075, .036, .003, 1)), M.CARB); O.add(barra([.012, 0, 0], [.17, 0, 0], .021, 16), M.PRETO);
}
/* GT e turismo de hoje: aro achatado, miolo de carbono com botões e as luzes de troca */
function gt(O, V){
  const r = V.r, hz = r * .80, C = Array.from({ length: 64 }, (_, i) => { const a = i / 64 * 2 * PI, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), 2.7) + Math.pow(Math.abs(s), 2.7), -1 / 2.7); return [0, c * k * r * .98, s * k * hz]; }); O.add(tubo(C, [.0155, .0175], 14, { fecha: true, cima: [1, 0, 0] }), M.CAMUR, { liso: 60 });
  O.add(placa([[-r * .52, -hz * .62], [-r * .93, -hz * .22], [-r * .93, hz * .28], [-r * .50, hz * .52], [r * .50, hz * .52], [r * .93, hz * .28], [r * .93, -hz * .22], [r * .52, -hz * .62], [r * .20, -hz * .95], [-r * .20, -hz * .95]], 'yz', .004, .016, null, { fino: .05 }), M.CARB, { liso: 25 }); for(let k = 0; k < 15; k++) O.add(caixa(-.0055, .063 - k * .009, hz * .40, .004, .0062, .0052, .001, 1), M.LED, { uv: null });
  for(const [y, z, m] of [[.086, .026, M.LUZB], [.092, 0, M.OURO], [.084, -.026, M.BRANCO], [.060, -.052, M.C2], [-.086, .026, M.OURO], [-.092, 0, M.LUZB], [-.084, -.026, M.C2], [-.060, -.052, M.BRANCO]]) botao(O, -.004, y, z, .0078, m); rotativo(O, -.004, .032, -.060, .0105, M.C1, -20); rotativo(O, -.004, -.032, -.060, .0105, M.OURO, 30);
  disco(O, -.014, 0, 0, [[.0003, 0], [.026, 0], [.031, .006], [.031, .018]], 26, M.PRETO); marca(O, -.0146, .020, 'cubo'); borboleta(O, r); O.add(barra([.012, 0, 0], [.20, 0, 0], .021, 14), M.PRETO);
}
export { disco, botao, chave, rotativo, parafuso };

/* ── o que é estampado no volante: a marca no miolo e o nome dos botões. at: atlas da malha ── */
export function estampa(at, V, lado = 512){
  const cv = document.createElement('canvas'); cv.width = cv.height = lado; const g = cv.getContext('2d'); g.fillStyle = '#0e0f11'; g.fillRect(0, 0, lado, lado); g.textAlign = 'center'; g.textBaseline = 'middle';
  for(const n in at.regs){ const R = at.regs[n], k = R.e * lado / 1000; g.save(); g.setTransform(k, 0, 0, k, (R.px - R.a0 * R.e) * lado, (R.py - R.b0 * R.e) * lado); g.beginPath(); g.rect(R.a0 * 1000 - 1, R.b0 * 1000 - 1, (R.a1 - R.a0) * 1000 + 2, (R.b1 - R.b0) * 1000 + 2); g.clip(); (n === 'face' ? face : cubo)(g, V); g.restore(); } return cv;
}
const letra = (g, t, x, y, px, cor, f = '800', larg) => { g.font = f + ' ' + px + 'px Archivo, Arial, sans-serif'; g.fillStyle = cor; if(larg){ const w = g.measureText(t).width; g.save(); g.translate(x, y); g.scale(larg / w, 1); g.fillText(t, 0, 0); g.restore(); } else g.fillText(t, x, y); };
function cubo(g, V){
  if(Array.isArray(V.marca)){ const [c, t, k, d] = V.marca; g.fillStyle = '#b9bcc0'; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); if(t) letra(g, t, 0, .4, 6.4, k, '900', Math.min(25, 5.2 * t.length)); g.strokeStyle = k; g.lineCap = 'round';
    if(d === 'estrela'){ g.lineWidth = 1.1; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.stroke(); g.fillStyle = k; for(let i = 0; i < 3; i++){ g.save(); g.rotate(i * Math.PI * 2 / 3); g.beginPath(); g.moveTo(0, -12.6); g.lineTo(1.9, -1.1); g.lineTo(-1.9, -1.1); g.closePath(); g.fill(); g.restore(); } }
    if(d === 'tridente'){ g.lineWidth = 1.7; g.beginPath(); g.moveTo(0, 11); g.lineTo(0, -11); g.moveTo(-6, -9.5); g.lineTo(-5, -1); g.quadraticCurveTo(0, 3.4, 5, -1); g.lineTo(6, -9.5); g.stroke(); } return; }
  if(V.marca === 'personal'){ g.fillStyle = '#f3f3f1'; g.beginPath(); for(let i = 0; i < 7; i++){ const x = -9 + i * 3, y = i % 2 ? -3.4 : -10.6 - (i === 3 ? 0 : 0) + Math.abs(i - 3) * .7; i ? g.lineTo(x, i % 2 ? -5.6 : y) : g.moveTo(x, y); } g.lineTo(8.4, -2.4); g.lineTo(-8.4, -2.4); g.closePath(); g.fill(); for(const [x, y] of [[-9, -10], [-3, -11.4], [3, -11.4], [9, -10]]){ g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); } letra(g, 'personal', 0, 1.6, 6.2, '#f3f3f1', '900', 20); g.fillRect(-8.6, 5.4, 17.2, 2.2); g.beginPath(); g.moveTo(-8.6, 8.8); g.lineTo(8.6, 8.8); g.lineTo(6.6, 12); g.lineTo(-6.6, 12); g.fill(); return; }
  g.strokeStyle = '#f2c500'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-15.5, -5.2); g.lineTo(11.5, -5.2); g.quadraticCurveTo(14.5, -5.2, 15.8, 0); g.quadraticCurveTo(14.5, 5.2, 11.5, 5.2); g.lineTo(-15.5, 5.2); g.closePath(); g.stroke(); letra(g, 'MOMO', -.6, .5, 8, '#f2c500', '900', 23);
}
function face(g, V){ g.fillStyle = '#121316'; g.fillRect(-60, -64, 120, 78); const t = V.rotulos || ['PIT', 'RADIO', 'N', 'ACK', 'DRINK', 'OIL']; [[-47, -52, 0], [47, -52, 1], [-47, -34, 2], [47, -34, 3], [-47, -6, 4], [47, -6, 5]].forEach(([x, y, i]) => letra(g, t[i], x, y, 3.2, '#e9e9e6', '800')); letra(g, 'MIX', -26, 4.5, 3.4, '#e9e9e6', '800'); letra(g, 'DIFF', 26, 4.5, 3.4, '#e9e9e6', '800'); }
