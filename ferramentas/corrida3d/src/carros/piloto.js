/* Corrida 3D: o piloto (capacete, ombros, braços, luvas) e o volante de cada época. */
import { M, casco, tubo, torno, caixa, caminho, dois, barra, muda, move, gira, cortar, grade, placa, lim, mist } from './kit.js';

/* capacete: esfera com queixo, viseira recortada, aletas e a borda de baixo */
export function capacete(O, c, q, era, op = {}){
  const n = Math.max(10, Math.round(30 * q)), m = Math.max(8, Math.round(22 * q)), P = [], antigo = era <= 1; const R = op.r || .134;
  for(let i = 0; i <= m; i++){ const t = i / m * Math.PI, z = Math.cos(t), r = Math.sin(t), v = []; for(let k = 0; k < n; k++){ const a = k / n * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a), fr = Math.max(0, ca); let x = r * ca * (1.08 + (antigo ? 0 : .10 * fr * lim(-z * 1.6 + .25, 0, 1))), y = r * sa * .93, zz = z * (z > 0 ? 1.02 : antigo ? .72 : .96); if(!antigo && z < -.45){ const k = (-.45 - z) / .55; x *= 1 - .10 * k; } v.push([c[0] + x * R, c[1] + y * R, c[2] + zz * R]); } P.push(v); }
  const s = grade(P, false, true); if(antigo){ O.add(s, M.CAP); O.add(tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - .5) * 2.3; return [c[0] + Math.cos(a) * R * 1.09, Math.sin(a) * R * .95, c[2] - R * .02]; }), [.007, .028], 6), M.VIS); O.add(caixa(c[0] + R * .70, 0, c[2] - R * .72, R * .7, R * 1.2, R * .6, .04), M.PELE); return; }
  const vis = (x, y, z) => { const dz = (z - c[2]) / R, a = Math.atan2(y, x - c[0]); const h = era >= 5 ? .25 : .34, meio = .10; return Math.max(Math.abs(dz - meio) - h * (1 - .18 * Math.pow(Math.abs(a) / 1.35, 2)), Math.abs(a) - 1.42); };
  const K = cortar(s, vis), pc = O.nova(); O.add(K.fora, M.CAP, { peca: pc }); O.add(muda(K.dentro, (x, y, z) => { const d = [x - c[0], y - c[1], z - c[2]]; return [c[0] + d[0] * 1.008, c[1] + d[1] * 1.008, c[2] + d[2] * 1.004]; }), M.VIS); if(q > .6) for(const v of K.voltas) O.add(tubo(v.filter((_, i) => i % 2 === 0), .0035, 5, { fecha: true }), M.PRETO);
  if(q > .6){ O.add(muda(caixa(c[0] - R * .55, 0, c[2] + R * .93, R * .9, R * .8, R * .10, .012), (x, y, z) => [x, y, z - Math.pow((x - c[0]) / R, 2) * R * .42 - Math.pow(y / R, 2) * R * .5]), M.CAP2); O.add(dois(torno([[.001, R * .955], [.020, R * .955], [.022, R * .93]], 12, { x: c[0] + R * .02, z: c[2] + R * .10 })), M.PRETO); O.add(caixa(c[0] + R * 1.08, 0, c[2] - R * .50, .02, .07, .022, .006), M.PRETO); }
}
export function piloto(O, info, o){
  const { q, era, ombro, zo, moderno } = o, c = info.cabeca, V = info.volante; capacete(O, c, q, era);
  /* pescoço, tronco e ombros */
  O.add(casco([[c[0] + .10, zo - .20, zo - .10, zo - .02, .13, .17, .06, 2.4, 2.4, 0], [c[0] + .02, zo - .25, zo - .10, zo + .035, ombro * .9, ombro, ombro * .45, 2.6, 2.2, .01], [c[0] - .06, zo - .26, zo - .10, zo + .04, ombro * .92, ombro, ombro * .5, 2.6, 2.2, .01], [c[0] - .13, zo - .22, zo - .10, zo + .01, ombro * .7, ombro * .8, ombro * .4, 2.4, 2.2, 0]], Math.max(.3, q * .6), { nx: 16 }), M.MAC); O.add(tubo([[c[0] - .01, 0, zo - .02], [c[0], 0, c[2] - .10]], .062, 10), M.PRETO);
  if(moderno && q > .5){ /* apoio cervical */ O.add(tubo(caminho([[c[0] + .08, .075, zo + .035], [c[0] - .04, .10, zo + .06], [c[0] - .11, .05, zo + .10], [c[0] - .12, 0, zo + .115], [c[0] - .11, -.05, zo + .10], [c[0] - .04, -.10, zo + .06], [c[0] + .08, -.075, zo + .035]], 18), [.022, .010], 7), M.CARB); O.add(dois(tubo(caminho([[c[0] + .14, .07, zo - .08], [c[0] + .06, .078, zo + .03], [c[0] - .03, .085, zo + .055]], 6), [.026, .004], 6)), M.C2); }
  if(q < .4) return;
  /* braços: no modelo de perto o antebraço é uma peça viva (acompanha o volante); de longe vai tudo parado */
  const lado = [V.x - .035, V.r * .98, V.z - .005]; if(q >= .9){ const e = cotovelo(c, V, ombro); O.add(dois(tubo(caminho([[c[0] + .0, ombro * .82, zo - .07], [mist(c[0], e[0], .5), mist(ombro, e[1], .62), mist(zo - .08, e[2], .5)], [e[0], e[1], e[2]]], 9), t => { const r = mist(.060, .046, t) * Math.min(1, .2 + Math.sqrt(Math.min(1, (1.001 - t) / .16))); return [r, r]; }, 12)), M.MAC); return; }
  O.add(dois(tubo(caminho([[c[0] + .0, ombro * .86, zo - .07], [mist(c[0], V.x, .38), ombro * 1.06, zo - .15], [mist(c[0], V.x, .72), ombro * .95, V.z - .10], [lado[0] - .05, lado[1] * 1.02, lado[2] - .03]], 10), t => { const r = mist(.055, .036, t); return [r, r]; }, 10)), M.MAC);
}
export const cotovelo = (c, V, ombro = .19) => [Math.max(mist(c[0], V.x, .40), V.x - .34), Math.max(ombro * 1.20, V.r * 1.55), V.z - .155];
/* antebraço de 0,25 m ao longo de x: do cotovelo ao punho; o motor aponta e estica até a luva */
export function antebraco(O){
  O.add(tubo(Array.from({ length: 15 }, (_, i) => [i / 14 * .25, 0, 0]), t => { const r = mist(.047, .032, Math.pow(t, .8)) * Math.min(1, .25 + Math.sqrt(Math.min(1, (t + .002) / .14)) * .8) * (1 + .035 * Math.sin(t * 34) * (1 - t)); return [r, r * 1.04]; }, 14), M.MAC); O.add(tubo([[.232, 0, 0], [.242, 0, 0], [.262, 0, 0], [.268, 0, 0]], t => { const r = [.0335, .0365, .0360, .032][Math.round(t * 3)]; return [r, r * 1.04]; }, 14), M.C1);
}
/* a luva fechada na empunhadura: dedos por trás, polegar na frente. y, z: centro da empunhadura */
function luva(O, y, z, inc = 0){
  const g = [], ro = t => Math.sqrt(Math.max(.02, 1 - Math.pow(Math.max(0, 1 - Math.min(t, 1 - t) / .24), 2))), cap = (P, a, b, n = 11, seg = 9, m = M.LUVA) => g.push([tubo(caminho(P, n), t => { const r = mist(a, b, t) * ro(t); return [r, r]; }, seg), m]);
  /* palma e dorso */
  g.push([tubo(caminho([[-.034, y + .034, z - .046], [-.020, y + .032, z - .026], [-.006, y + .030, z + .002], [.004, y + .028, z + .030], [.008, y + .024, z + .044]], 13), t => { const k = ro(t); return [mist(.026, .023, t) * k, mist(.034, .036, t) * k]; }, 14, { n: 2.5 }), M.LUVA]);
  g.push([tubo(caminho([[-.024, y + .046, z - .020], [-.010, y + .049, z + .006], [.004, y + .046, z + .030]], 9), t => { const k = ro(t); return [.0105 * k, .026 * k]; }, 10), M.C1]);
  for(let k = 0; k < 4; k++){ const w = z + .038 - k * .0225, d = [0, .003, .002, -.003][k]; cap([[-.002, y + .046, w - .002], [.020 + d, y + .044, w], [.036 + d, y + .022, w], [.036 + d, y - .004, w - .001], [.022, y - .022, w - .002]], .0122, .0104, 15, 9); }
  /* base do polegar e polegar */
  cap([[-.030, y + .030, z - .034], [-.034, y + .018, z - .006], [-.031, y + .006, z + .018]], .0205, .0150, 11, 11); cap([[-.032, y + .010, z + .008], [-.034, y - .006, z + .032], [-.0275, y - .022, z + .052], [-.0245, y - .028, z + .058]], .0142, .0112, 12, 10);
  /* punho */
  g.push([tubo(caminho([[-.026, y + .034, z - .036], [-.046, y + .040, z - .056], [-.062, y + .045, z - .072]], 7), t => [mist(.029, .0315, t), mist(.033, .0325, t)], 14), M.LUVA]);
  for(const [t, m] of g) O.add(dois(inc ? muda(t, (a, b, c) => { const s = Math.sin(inc), k = Math.cos(inc), u = b - y, v = c - z; return [a, y + u * k - v * s, z + u * s + v * k]; }) : t), m);
}
export const PUNHO = [-.060, .044, -.070];
/* onde a mão pega: [distância do centro, altura] no plano do volante */
export const maoEm = V => V.tipo === 'f1' || V.tipo === 'f1b' ? [V.r * 1.03, .002] : V.tipo === 'gtm' ? [V.r * .98, .004] : [V.r * .985, .012];
/* o volante é uma malha à parte, no próprio eixo: x para o piloto (para trás), y para a esquerda, z para cima */
export function volante(O, V, q){
  const r = V.r, L = V.tipo; const mao = (y, z) => luva(O, y, z);
  if(L === 'f1' || L === 'f1b'){ const h = L === 'f1' ? .078 : .086, w = r;
    O.add(muda(placa([[-w * .78, -h * .80], [-w * .92, -h * .25], [-w * .86, h * .62], [-w * .55, h * .98], [w * .55, h * .98], [w * .86, h * .62], [w * .92, -h * .25], [w * .78, -h * .80], [w * .35, -h * 1.02], [-w * .35, -h * 1.02]], 'yz', 0, .026, null, { fino: .05 }), (x, y, z) => [x, y, z]), M.CARB, { liso: 25 });
    for(const s of [1, -1]) O.add(tubo(caminho([[.0, s * w * .80, -h * .92], [-.003, s * w * 1.0, -h * .62], [-.006, s * w * 1.05, h * .05], [-.003, s * w * .97, h * .68], [.0, s * w * .74, h * 1.02]], 14), [.0165, .0175], 12), M.BORR);
    /* tela, luzes e botões */
    O.add(grade([[[-.0156, .058, .046], [-.0156, -.058, .046]], [[-.0156, .058, -.020], [-.0156, -.058, -.020]]], false), M.TELA, { uv: [0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0], liso: 5 }); O.add(caixa(-.0132, 0, .013, .003, .128, .076, .003, 1), M.PRETO); for(let k = 0; k < 15; k++) O.add(caixa(-.0150, .063 - k * .009, .0585, .004, .0062, .0052, .001, 1), M.LED, { uv: null });
    const bot = [[.082, .030, M.LUZR], [.082, .004, M.C2], [.088, -.022, M.OURO], [.062, -.040, M.LUZB], [-.082, .030, M.BRANCO], [-.082, .004, M.OURO], [-.088, -.022, M.C1], [-.062, -.040, M.LUZR], [.036, -.036, M.ALU], [-.036, -.036, M.ALU]]; for(const [y, z, m] of bot) if(Math.abs(y) < w * .82) O.add(muda(torno([[.001, 0], [.0062, 0], [.0070, .0025], [.0070, .010]], 12), (a, b, d) => [-.0225 + b, y + a, z + d]), m); for(const [y, z] of [[.055, -.062], [0, -.052], [-.055, -.062]]) O.add(muda(torno([[.001, 0], [.0085, 0], [.0098, .003], [.0098, .012]], 16), (a, b, d) => [-.0245 + b, y + a, z + d]), y ? M.C1 : M.C2); O.add(dois(caixa(.022, w * .60, .012, .005, .075, .036, .003, 1)), M.ALU); O.add(barra([.012, 0, 0], [.17, 0, 0], .021, 12), M.PRETO); mao(w * 1.03, .002); }
  else if(L === 'gtm'){ /* volante de GT e turismo de hoje: aro achatado, miolo de carbono com botões e as luzes de troca */
    const hz = r * .80, C = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), 2.7) + Math.pow(Math.abs(s), 2.7), -1 / 2.7); return [0, c * k * r * .98, s * k * hz]; }); O.add(tubo(C, [.0155, .0175], 12, { fecha: true }), M.BORR);
    O.add(placa([[-r * .52, -hz * .62], [-r * .93, -hz * .22], [-r * .93, hz * .28], [-r * .50, hz * .52], [r * .50, hz * .52], [r * .93, hz * .28], [r * .93, -hz * .22], [r * .52, -hz * .62], [r * .20, -hz * .95], [-r * .20, -hz * .95]], 'yz', .004, .016, null, { fino: .05 }), M.CARB, { liso: 25 }); for(let k = 0; k < 15; k++) O.add(caixa(-.0055, .063 - k * .009, hz * .40, .004, .0062, .0052, .001, 1), M.LED, { uv: null });
    const bt = (y, z, rr, m) => O.add(muda(torno([[.001, 0], [rr * .9, 0], [rr, .0025], [rr, .012]], 14), (a, b, d) => [-.012 + b, y + a, z + d]), m); for(const [y, z, m] of [[.086, .026, M.LUZB], [.092, 0, M.OURO], [.084, -.026, M.BRANCO], [.060, -.052, M.C2], [-.086, .026, M.OURO], [-.092, 0, M.LUZB], [-.084, -.026, M.C2], [-.060, -.052, M.BRANCO]]) bt(y, z, .0078, m); bt(.032, -.060, .0105, M.C1); bt(-.032, -.060, .0105, M.OURO);
    O.add(muda(torno([[.001, 0], [.026, 0], [.031, .006], [.031, .018]], 20), (a, b, d) => [-.014 + b, a, d]), M.PRETO); O.add(muda(torno([[.001, 0], [.017, 0]], 16), (a, b, d) => [-.0146 + b, a, d]), M.C1); O.add(barra([.012, 0, 0], [.20, 0, 0], .021, 12), M.PRETO); mao(r * .98, .004); }
  else { const mad = L === 'madeira', C = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 2 * Math.PI; return [0, Math.cos(a) * r, Math.sin(a) * r]; }); O.add(tubo(C, mad ? .0115 : .0145, 10, { fecha: true }), mad ? M.MADEIRA : M.PRETO); for(const a of [90, 210, 330]){ const g = (a - (a === 90 ? 180 : 0)) * Math.PI / 180; O.add(barra([.018, Math.cos(g) * .02, Math.sin(g) * .02], [0, Math.cos(g) * r * .97, Math.sin(g) * r * .97], [.010, .0025], 6), M.ALU); } O.add(muda(torno([[.001, 0], [.026, 0], [.030, .006], [.030, .02]], 18), (a, b, d) => [.004 + b, a, d]), mad ? M.CROMO : M.PRETO); O.add(barra([.02, 0, 0], [.22, 0, 0], .016, 10), M.PRETO); mao(r * .985, .012); }
}
