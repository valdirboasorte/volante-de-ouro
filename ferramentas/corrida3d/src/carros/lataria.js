/* Carros de carroceria fechada modelados no Blender (ferramentas/carros3d). O arquivo de cada carro traz a metade esquerda da pele, em três
   níveis de detalhe; aqui ela é espelhada, ganha o cockpit de verdade e as peças que uma batida arranca. */
import { M, Obra, PARTE, mist, casco, cortar, tubo, caixa, caminho, dois, espelha, inverte, move, grade } from './kit.js';
import { piloto } from './piloto.js';
import { painelTela, chaves, retrovisor } from './cabine.js';
import { junta } from './fechado.js';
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
export function lataria(F, q, id){
  const D = malhas.get(F.malha), I = Object.assign({}, D.info, F), n = q > .8 ? 0 : q > .4 ? 1 : 2, O = new Obra(q), meio = (I.frente + I.tras) / 2, X = d => meio - d, h = I.W / 2, C = (I.tras - I.frente) / 2, vidro = [], pecas = {}, alto = (I.alto || I.teto) + .05;
  /* o mapa da pintura é o mesmo nos três níveis: as cinco vistas do carro, em metros */
  O.regs = Object.assign({ L: [-C - .02, C + .02, -alto, -.04], R: [-C - .02, C + .02, -alto, -.04], T: [-C - .02, C + .02, -h - .02, h + .02], F: [-h - .02, h + .02, -(I.zFrente || I.cint + .14), -.04], B: [-h - .02, h + .02, -(I.zTras || I.cint + .20), -.04] }, I.regs);
  /* peças com lugar próprio na pintura: '#nome' é vista de lado (placa da asa, barbatana), '^nome' é vista de cima (asa) */
  for(const n in I.placas || {}){ const [a0, a1, b0, b1] = I.placas[n], k = n.slice(1); if(n[0] === '#'){ O.regs[k + 'E'] = [a0 - meio, a1 - meio, -b1, -b0]; O.regs[k + 'D'] = [meio - a1, meio - a0, -b1, -b0]; } else O.regs[k] = [meio - a1, meio - a0, -b1, b1]; }
  const lugar = r => { const k = r.slice(1), ki = I.inclina && I.inclina[r] || 0, kh = Math.hypot(1, ki); return r[0] === '#' ? { reg: (nx, ny) => k + (ny >= 0 ? 'E' : 'D'), mapa: (x, y, z, n) => [n === k + 'D' ? x : -x, -(z + ki * Math.abs(y)) / kh] } : r[0] === '^' ? { reg: k, mapa: (x, y) => [x, -y] } : { reg: r }; };
  O.ombro = I.ombro || .56; /* o lado do carro vai até o ombro: só o que é quase deitado entra na vista de cima */
  for(const g of D.niveis[n]){
    const s = sopa(D, g), t = g.s === 'E' || g.s === 'I' ? s : g.s === 'D' ? espelha(s) : s.concat(espelha(s)); if(g.m === 'vidro'){ for(const x of t) vidro.push(x); continue; }
    O.add(t, g.m, { liso: g.l != null ? g.l : 38, ...(g.r ? lugar(g.r) : null), peca: g.k ? pecas[g.k] || (pecas[g.k] = O.nova()) : undefined });
  }
  /* o que solta numa batida: para-choques e laterais */
  const xF = X(0), xT = X(I.ee), [rf, rt] = I.arcos, xa1 = xF + rf + .03, xa0 = xT - rt - .03, xl1 = xF - rf - .03, xl0 = xT + rt + .03, zF = I.zPF || I.cint - .04, zT = I.zPT || I.cint - .06, zL = I.cint - .015, s0 = I.sola || .10;
  O.partir(PARTE.paraF, (x, y, z) => Math.max(xa1 - x, z - zF), { so: PELE }); O.partir(PARTE.paraT, (x, y, z) => Math.max(x - xa0, z - zT), { so: PELE }); O.partir([PARTE.latE, PARTE.latD], (x, y, z) => Math.max(x - xl1, xl0 - x, z - zL, s0 + .02 - z, h * .66 - Math.abs(y)), { so: PELE });
  const K = cockpit(O, I, X, q);
  const rodas = I.rodas.map((r, i) => ({ x: X(r.d), y: r.y, d: r.D, w: r.w, f: i === 0 ? 1 : 0, tipo: r.tipo }));
  return { dentro: { fechado: true, F: C, h, xF, xT, Ra: rf, zF, zT, zL, s0, xl0, xl1, xa0, xa1, wB: I.wB, tras: !!I.motorT, cup: I.cab === 'nascar' }, obra: O, vidro, rodas, tipoRoda: I.tipo, sulcos: false, era: 7, cabeca: K.cabeca, volante: K.volante, escala: [1, 1, 1], fechado: true, tela: true, num: null, cab: { c0: X(I.c0), c1: X(I.c1), xw: X(I.xw), xr: X(I.xr), wB: I.wB, wR: I.wR, zR: I.teto, cint: I.cint }, luzT: [-C + .02, I.zLuz || I.cint - .14], nome: id, ficha: I, X, lata: true };
}
/* por dentro: forro escuro, painel com tela, banco concha, gaiola, rede (NASCAR) e o piloto */
function cockpit(O, I, X, q){
  const c0 = X(I.c0), c1 = X(I.c1), xw = X(I.xw), xr = X(I.xr), { wB, wR, teto: zR, cint } = I, dir = I.dir || 1, ys = dir * (I.ys != null ? I.ys : I.W / 2 * .38), Vx = X(I.vol != null ? I.vol : I.c0 + .02), xS = Vx - .57, zH = Math.min(zR - .20, cint + (I.zcab || .16)), fino = q > .8, stock = I.cab === 'nascar';
  const V = { x: Vx, y: ys, z: cint - .085 + (I.zvol || 0), inc: 20, r: I.cab === 'hyper' ? .140 : .168, tipo: I.cab === 'hyper' ? 'f1' : stock ? 'gt' : 'gtm' }, R = { cabeca: [xS, ys, zH], volante: V }; if(q < .4){ const T = new Obra(q); piloto(T, { cabeca: [xS, 0, zH], volante: V }, { q, era: 7, ombro: .21, zo: zH - .20, moderno: true }); junta(O, T, 0, ys, 0); return R; }
  const xb = I.xb != null ? X(I.xb) : xr + .10; O.add(cortar(inverte(caixa((xw + xb) / 2, 0, (cint + .22) / 2 + .05, xw - xb + .02, 2 * (wB - .05), cint - .10, .03, 1)), (x, y, z) => z - cint + .005).dentro, M.ESPUMA);
  O.add(casco([[xw + .02, cint - .22, cint - .1, cint - .012, wB * .86, wB * .88, wB * .7, 3, 3, .01], [xw - .26, cint - .26, cint - .1, cint + .012, wB * .88, wB * .90, wB * .7, 3, 3, .015], [xw - .40, cint - .22, cint - .12, cint - .02, wB * .86, wB * .88, wB * .7, 3, 3, .01]], q * .5, { nx: 12 }), M.ESPUMA);
  const xp = Math.min(xw - .42, Vx + .16), zp = cint - .07; painelTela(O, xp, ys, zp, fino); if(fino) chaves(O, xp, ys - dir * .33, zp); retrovisor(O, c0 - .012, ys * .35, zR - .125, stock ? .40 : .23, zR - .03, fino);
  O.add(move(casco([[.12, .22, .30, .36, .20, .22, .14, 3, 3, -.03], [-.10, .20, .32, .40, .22, .25, .12, 3, 2.4, -.05], [-.24, .20, .55, zH - .16, .23, .27, .14, 3, 2.4, -.03], [-.32, .22, .60, zH + .12, .20, .24, .12, 3, 2.4, 0]], q * .5, { nx: 14 }), xS, ys, 0), M.PRETO); if(fino) for(const s of [1, -1]) O.add(caixa(xS - .10, ys + s * .165, zH - .02, .26, .03, .17, .015), M.PRETO);
  /* gaiola: os protótipos de hoje não têm, a cabine é uma peça só de carbono */
  if(I.cab !== 'hyper'){
  const g = stock ? .024 : .021, xg = xS - .34, zt = zR - .085, wt = wR - .07, G = P => O.add(tubo(P, g, fino ? 8 : 5), M.ACO), wb = wB - .07;
  G(caminho([[xg, wb - .03, .25], [xg, wb - .02, cint], [xg, wt, zt - .04], [xg, wt - .10, zt], [xg, -wt + .10, zt], [xg, -wt, zt - .04], [xg, -wb + .02, cint], [xg, -wb + .03, .25]], fino ? 26 : 12));
  for(const s of [1, -1]){ G([[xw - .16, s * (wb - .02), cint - .1], [c0 - .03, s * (wt - .01), zt - .02], [xg, s * wt, zt - .02]]); if(I.gaiolaT !== false) G([[xg, s * (wt - .03), zt - .03], [Math.max(xb + .04, xg - 1.1), s * (wb - .16), cint - .15]]); G([[xw - .2, s * wb, .62], [xg, s * wb, .55]]); if(stock) for(const z of [.42, .74]) G([[xw - .2, s * wb, z], [xg, s * wb, z - .03]]); } G([[c0 - .03, -wt, zt - .02], [c0 - .03, wt, zt - .02]]); G([[xg, -wb + .05, .4], [xg, wt * .6, zt - .04]]);
  }
  /* a rede da janela do piloto: fitas de 2,5 cm em xadrez */
  if(stock && I.rede && fino){ const [d0, d1, z0, z1, y0, y1] = I.rede, xa = X(d1), xz = X(d0), Y = z => dir * mist(y0, y1, (z - z0) / (z1 - z0)), cor = x => mist(z1, z1 - (I.redeC || .10), Math.max(0, (x - mist(xa, xz, .55)) / ((xz - xa) * .45))), fita = P => { const f = grade(P, false); O.add(f, M.BORR); O.add(inverte(f), M.BORR); }, e = .011; for(let x = xa + .02; x < xz; x += .058) fita([[[x - e, Y(z0), z0], [x + e, Y(z0), z0]], [[x - e, Y(cor(x)), cor(x)], [x + e, Y(cor(x)), cor(x)]]]); for(let z = z0 + .02; z < z1; z += .058){ let x1 = xz; while(x1 > xa && cor(x1) < z) x1 -= .02; if(x1 - xa < .08) continue; fita([[[xa, Y(z - e), z - e], [xa, Y(z + e), z + e]], [[x1, Y(z - e), z - e], [x1, Y(z + e), z + e]]]); } }
  const T = new Obra(q); piloto(T, { cabeca: [xS, 0, zH], volante: { x: V.x, z: V.z, r: V.r } }, { q, era: 7, ombro: .21, zo: zH - .20, moderno: true }); junta(O, T, 0, ys, 0); return R;
}
