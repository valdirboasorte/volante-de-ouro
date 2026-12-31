/* Corrida 3D: os carros de fórmula, dos charutos dos anos 60 à F1 de 2026. As medidas vistas de
   cima vêm do desenho 2D (arte2d/estilos2d); aqui entram as alturas e o que só se vê de lado. */
import { M, Obra, PARTE, casco, lateral, cortar, rareia, tubo, barra, torno, caixa, placa, lamina, asa, caminho, dois, espelha, move, muda, gira, grade, tampa, lim, mist, suave, secao, tabela } from './kit.js';
import { piloto } from './piloto.js';
import { relogio } from './cabine.js';

/* alturas por base: bz/bh = bico (centro, meia altura); ab/at = base e topo do chassi na antepara; aro = beirada do cockpit; nuca; air = topo da entrada de ar; rabo = topo na traseira; dz/tz = asas; era */
const ALT = {
  'f1-2022': { bz: .215, bh: .06, ab: .17, at: .60, aro: .615, nuca: .72, air: .965, rabo: .43, dz: .085, tz: .90, era: 8 },
  'f1-2019': { bz: .225, bh: .055, ab: .22, at: .60, aro: .625, nuca: .73, air: .955, rabo: .40, dz: .08, tz: .865, era: 7 },
  'f1-2012': { bz: .40, bh: .07, ab: .30, at: .625, aro: .62, nuca: .73, air: .955, rabo: .42, dz: .08, tz: .945, era: 6 },
  'f1-2000': { bz: .36, bh: .065, ab: .29, at: .575, aro: .60, nuca: .71, air: .95, rabo: .44, dz: .10, tz: .93, era: 5 },
  'f2-2005': { bz: .33, bh: .065, ab: .26, at: .575, aro: .60, nuca: .71, air: .95, rabo: .44, dz: .09, tz: .92, era: 5 },
  'f1-1988': { bz: .20, bh: .085, ab: .12, at: .47, aro: .545, nuca: .62, air: .90, rabo: .50, dz: .10, tz: .96, era: 4 },
  'f1-1980': { bz: .30, bh: .13, ab: .13, at: .55, aro: .60, nuca: .66, air: .97, rabo: .55, dz: .22, tz: .92, era: 3 },
  'f1-1975': { bz: .16, bh: .055, ab: .10, at: .48, aro: .60, nuca: .66, air: 1.10, rabo: .52, dz: .2, tz: .95, era: 2 },
  'f1-1960': { bz: .33, bh: .10, ab: .13, at: .60, aro: .66, nuca: .70, air: .9, rabo: .46, dz: .1, tz: .9, era: 1 },
  'formulaFord': { bz: .33, bh: .09, ab: .12, at: .56, aro: .62, nuca: .66, air: .9, rabo: .48, dz: .1, tz: .9, era: 1 },
  'f2': { bz: .25, bh: .055, ab: .22, at: .59, aro: .615, nuca: .72, air: .955, rabo: .42, dz: .09, tz: .90, era: 7 },
  'f3': { bz: .25, bh: .055, ab: .22, at: .58, aro: .61, nuca: .72, air: .95, rabo: .42, dz: .09, tz: .88, era: 7 },
  'f4': { bz: .25, bh: .055, ab: .20, at: .56, aro: .60, nuca: .71, air: .94, rabo: .42, dz: .10, tz: .86, era: 7 },
  'indy18': { bz: .20, bh: .06, ab: .16, at: .58, aro: .62, nuca: .73, air: .955, rabo: .40, dz: .09, tz: .98, era: 7 },
  'indy12': { bz: .20, bh: .06, ab: .16, at: .58, aro: .62, nuca: .73, air: .97, rabo: .42, dz: .09, tz: .98, era: 6 },
  'fe1': { bz: .24, bh: .06, ab: .2, at: .59, aro: .615, nuca: .72, air: .95, rabo: .42, dz: .09, tz: .92, era: 6 },
  'fe2': { bz: .22, bh: .075, ab: .17, at: .60, aro: .62, nuca: .72, air: .93, rabo: .45, dz: .09, tz: .70, era: 8 },
  'fe3': { bz: .17, bh: .05, ab: .15, at: .60, aro: .62, nuca: .72, air: .93, rabo: .45, dz: .09, tz: .7, era: 8 }
};

const caixaArr = (cx, cy, hx, hy, r) => (x, y) => { const a = Math.abs(x - cx) - hx + r, b = Math.abs(y - cy) - hy + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };

export function formula(p, est, base, q = 1){
  const A = Object.assign({}, ALT[base] || ALT['f1-2019']); if(est === 'f1-2026') A.air = .95; if(est === 'f3000-1990' || est === 'f3-1995') A.at += .02;
  const E = A.era, O = new Obra(q), det = q >= .45, fino = q >= .8; const [px, pw, bx, bw] = p.bico, [c0a, c1, cw] = p.cock, [m0, m1, mw0, mw1] = p.motor, [fx, fy, fl, fw] = p.rF, [tx, ty, tl, tw] = p.rT;
  /* a abertura do cockpit tem de caber o piloto com o volante à frente dele */
  const mod = E >= 5, c0 = Math.max(c0a, c1 + (mod ? .755 : .70)), C = est ? est.length + base.length : 0; const info = { rodas: [], base, est, era: E };
  const P = O.nova(), aro = A.aro, nuca = A.nuca, meio = (c0 + c1) / 2, xh = E >= 5 ? c1 + .235 : c1 + .145;
  O.dens = { asaTB: 1.7, asaTT: 1.1, asaDT: 1.15, placL: 1.25, placR: 1.25, T: .8 };

  /* ── chassi: bico, cockpit e a base do motor ── */
  let L;
  const mz = z => mist(z, .3, .35);
  if(mod){
    const xm = bx + (px - bx) * .52, z0 = A.bz - A.bh, z1 = A.bz + A.bh, larga = p.flecha;
    L = [
      [px, A.bz - .012, A.bz, A.bz + .012, pw * .35, pw * .62, pw * .35, 2, 2, 0],
      [px - .022, A.bz - A.bh * .62, A.bz, A.bz + A.bh * .62, pw * .6, pw * .92, pw * .55, 2.4, 2.4, 0],
      [px - .075, z0, A.bz, z1, pw * .74, pw * 1.05, pw * .68, 2.6, 2.6, .002],
      [xm, mist(z0, A.ab, E === 6 ? .7 : .45), mist(A.bz, (A.ab + A.at) / 2, .5), mist(z1, A.at, E >= 7 ? .56 : E === 6 ? .8 : .62), pw * .86, larga ? .19 : Math.max(pw * 1.3, mist(pw, bw, .42)), pw * .82, 2.8, 2.7, .006],
      [bx, A.ab, (A.ab + A.at) / 2 + .05, A.at, bw * .60, bw, bw * .74, 3, 3.4, .008],
      [c0 + .12, .10, .42, aro + .004, cw * 1.0, cw * 1.26, cw * .98, 3, 4, .004],
      [mist(c0, c1, .45), .07, .42, aro + .03, cw * 1.12, cw * 1.40, cw * 1.03, 3, 3.6, 0],
      [c1 + .02, .06, .42, nuca, mw0 * .92, Math.max(mw0 * 1.04, cw * 1.36), cw * 1.04, 3, 3.2, 0],
      [c1 - .30, .06, .38, nuca - .08, mw0 * .9, mw0, mw0 * .62, 3, 2.6, 0],
      [mist(c1, m1, .5), .08, .31, .50, mist(mw0, mw1, .45), mist(mw0, mw1, .42) * 1.02, mist(mw0, mw1, .5) * .6, 3, 2.4, 0],
      [m1 + .34, .13, .28, .41, mw1 * 1.0, mw1 * 1.22, mw1 * .7, 2.8, 2.6, 0],
      [m1, .20, .29, .375, mw1 * .72, mw1 * .9, mw1 * .6, 2.6, 2.6, 0]];
  } else if(E === 4){
    L = [
      [px, A.bz - .01, A.bz, A.bz + .01, pw * .5, pw * .8, pw * .5, 2, 2, 0], [px - .05, A.bz - A.bh * .7, A.bz, A.bz + A.bh * .7, pw * .8, pw * 1.08, pw * .7, 2.6, 2.6, .002], [px - .2, .09, A.bz, A.bz + A.bh, pw * .95, pw * 1.18, pw * .8, 3, 3, .004],
      [bx + (px - bx) * .45, .075, .22, mist(A.bz + A.bh, A.at, .52), bw * .86, bw * .96, bw * .62, 3.4, 3, .008], [bx, .06, .26, A.at, bw * .98, bw * 1.06, bw * .72, 3.6, 3.2, .008], [c0 + .1, .05, .30, aro - .01, bw * 1.08, bw * 1.16, cw * .98, 3.6, 3.2, .004],
      [meio, .05, .33, aro + .005, bw * 1.14, bw * 1.22, cw * 1.04, 3.6, 3.2, 0], [c1, .05, .35, nuca, mw0 * 1.02, mw0 * 1.12, cw * 1.04, 3.4, 3, 0], [c1 - .45, .06, .36, .64, mw0 * .98, mw0 * 1.04, mw0 * .56, 3, 2.4, 0], [mist(c1, m1, .62), .08, .32, .55, mist(mw0, mw1, .6), mist(mw0, mw1, .55), mw1 * .7, 3, 2.4, 0], [m1 + .1, .14, .3, .44, mw1 * .9, mw1, mw1 * .62, 2.8, 2.6, 0], [m1, .18, .3, .41, mw1 * .72, mw1 * .84, mw1 * .5, 2.4, 2.4, 0]];
  } else if(E === 3){
    L = [[px, A.bz - .02, A.bz, A.bz + .02, pw * .5, pw * .7, pw * .4, 2, 2, 0], [px - .06, A.bz - A.bh * .75, A.bz, A.bz + A.bh * .7, pw * .8, pw * 1.05, pw * .7, 2.4, 2.4, 0], [px - .3, .14, .31, .47, bw * .74, bw * .86, bw * .56, 2.8, 2.8, .006], [bx, A.ab - .02, .32, A.at, bw * .94, bw, bw * .70, 3, 3, .008], [c0 + .1, .08, .34, aro - .005, bw * 1.0, bw * 1.05, cw * .96, 3.2, 3, 0], [meio, .07, .35, aro + .005, bw * 1.02, bw * 1.08, cw * 1.05, 3.2, 3, 0], [c1, .07, .35, nuca, mw0 * 1.05, mw0 * 1.1, cw, 3.2, 2.8, 0], [c1 - .5, .08, .34, .64, mw0 * .9, mw0 * .95, mw0 * .5, 3, 2.4, 0], [m1 + .3, .14, .34, .58, mw1 * .9, mw1, mw1 * .6, 2.8, 2.4, 0], [m1, .2, .36, .5, mw1 * .7, mw1 * .8, mw1 * .5, 2.4, 2.4, 0]];
  } else if(E === 2){
    const cun = p.cunha; L = [[px, A.bz - .015, A.bz, A.bz + .015, pw * .75, pw * .9, pw * .7, 2, 2, 0], [px - .05, .085, A.bz, A.bz + .05, pw * .92, pw * 1.0, pw * .86, 3, 3, 0], [px - .3, .075, .17, .29, pw * .96, pw, pw * .8, 4, 4, .004], [bx + .12, .07, .25, .43, bw * 1.2, bw * 1.26, bw * .9, 3.6, 3.4, .006], [bx - .1, .06, .28, A.at + .02, bw * 1.1, bw * 1.16, bw * .8, 3.4, 3.2, .004], [c0 + .08, .06, .3, aro, bw * 1.08, bw * 1.13, cw * .98, 3.4, 3.2, 0], [meio, .06, .31, aro + .005, bw * 1.1, bw * 1.15, cw * 1.05, 3.4, 3.2, 0], [c1, .06, .32, nuca, bw * 1.1, bw * 1.14, cw, 3.4, 3, 0], [c1 - .28, .08, .3, .52, bw * .98, bw, bw * .6, 3, 2.8, 0], [c1 - .42, .1, .28, .42, bw * .8, bw * .84, bw * .5, 3, 2.8, 0]];
    if(!cun) L[1] = [px - .05, .12, .24, .33, pw * .7, pw * .9, pw * .6, 2.4, 2.4, 0], L[0][2] = .24, L[0][1] = .22, L[0][3] = .26;
  } else {
    L = [[px, A.bz - .05, A.bz, A.bz + .05, pw * .3, pw * .62, pw * .3, 2, 2, 0], [px - .03, A.bz - .09, A.bz, A.bz + .085, pw * .42, pw * .86, pw * .42, 2, 2, 0], [px - .16, A.bz - .13, A.bz + .01, A.bz + .14, pw * .6, pw * 1.12, pw * .5, 2.1, 2.1, 0], [bx + (px - bx) * .5, .14, .35, .53, bw * .56, bw * .86, bw * .3, 2.2, 2.2, 0], [bx, A.ab, .36, A.at, bw * .7, bw, bw * .36, 2.3, 2.3, 0], [c0 + .15, .11, .37, aro - .03, bw * .74, bw * 1.04, cw * .7, 2.4, 2.4, 0], [c0 - .02, .11, .38, aro, bw * .76, bw * 1.07, cw * .98, 2.5, 2.6, 0], [meio, .11, .38, aro - .01, bw * .78, bw * 1.1, cw * 1.04, 2.5, 2.6, 0], [c1, .11, .38, nuca, bw * .78, bw * 1.1, cw * .95, 2.5, 2.4, 0], [c1 - .22, .12, .37, .60, bw * .74, bw * 1.02, bw * .4, 2.4, 2.2, 0], [m1 + .42, .16, .35, .53, mw1 * 1.0, mw1 * 1.5, mw1 * .5, 2.2, 2.2, 0], [m1 + .06, .21, .345, .47, mw1 * .7, mw1 * 1.05, mw1 * .4, 2, 2, 0], [m1, .26, .345, .43, mw1 * .45, mw1 * .7, mw1 * .3, 2, 2, 0]];
  }
  let S = casco(L, q, { nx: 84 });
  /* o buraco do cockpit */
  const bur = E >= 5 ? caixaArr(meio + .01, 0, (c0 - c1) / 2 + .01, cw * .90, cw * .72) : caixaArr(meio, 0, (c0 - c1) / 2, cw * .92, cw * .82);
  const K = cortar(S, (x, y, z) => z < .4 ? 1 : bur(x, y)), iC = O.m.length, xB = Math.min(fx + .33, px - .16); O.add(K.fora, M.PINT, { peca: P });
  /* o bico sai na antepara, à frente da suspensão; atrás do banco, a pele que cobre o motor */
  O.partir(PARTE.bico, x => xB - x, { de: iC }); if(E >= 3) O.partir(PARTE.capo, (x, y, z) => Math.max(x - c1 + .16, .105 - z), { de: iC }); else O.partir(PARTE.carenagem, (x, y, z) => Math.max(x - c1 + .12, .30 - z), { de: iC }); info.dentro = { xB, sec: tabela(L)(xB), x0: c1 - .18, x1: tx + .30, wb: Math.max(.20, Math.min(cw * 1.3, .36)), zb: nuca - .06, eixo: tx, abre: E >= 3, voa: true, zt: E === 3 ? .60 : .56, motor: /^fe/.test(base) ? 'el' : /^(f4|formulaFord)$/.test(base) || /^f3-(19|200)/.test(est || '') || /^f2-19/.test(est || '') ? 'i4' : /^(indy|cart|usac|champ|dp01|ir)/.test(est || '') ? 'v8t' : E >= 7 ? 'hib' : E === 6 || E === 3 ? 'v8' : 'v10' };
  const volta = K.voltas.sort((a, b) => b.length - a.length)[0];
  if(volta){ const v = rareia(volta, q > .7 ? .03 : .06); v.pop(); O.add(tubo(v, mod ? [.010, .008] : [.013, .011], fino ? 8 : 5, { fecha: true }), mod ? M.PRETO : M.COURO); const cam = [v, v.map(a => [mist(a[0], meio, .06), a[1] * .92, a[2] - .05]), v.map(a => [mist(a[0], meio, .08), a[1] * .92, .30]), v.map(a => [mist(a[0], meio, .3), a[1] * .7, .14])]; let ar = 0; for(let i = 0; i < v.length; i++){ const a = v[i], b = v[(i + 1) % v.length]; ar += a[0] * b[1] - b[0] * a[1]; } const s = grade(cam, ar > 0, true); tampa(s, cam[3], ar > 0); O.add(s, M.PRETO, { liso: 50 });
    if(q >= .9) O.add(dois(tubo(caminho([[c1 + .34, .085, .27], [mist(c0, c1, .40), .098, .36], [c0 - .06, .100, aro - .155], [c0 + .22, .080, .36], [c0 + .50, .07, .26]], 15), t => { const r = mist(.076, .050, t); return [r, r]; }, 14)), M.MAC); }
  info.aro = aro;

  /* ── entrada de ar e tampa do motor ── */
  O.parte = PARTE.carenagem; const xa = c1 - .045; let topoCapo = null;
  if(p.airbox === true && E >= 3 && !(E === 3)){
    const ind = /^indy|^ir|dp01/.test(est || ''), T = A.air, l = [
      [xa, nuca - .04, T - .125, T, .075, .125, .035, 2, 2.1, 0], [xa - .10, nuca - .10, T - .14, T + .008, .10, .145, .045, 2, 2.0, 0], [xa - .36, .44, .66, T - .005, mw0 * .60, mw0 * .66, .04, 2, 1.65, 0], [xa - .78, .34, .50, T - .075, mw0 * .74, mw0 * .80, .026, 2, 1.32, 0],
      [mist(xa, m1, .66), .28, .41, mist(T, A.rabo, .56), mist(mw0, mw1, .55) * .9, mist(mw0, mw1, .55), .02, 2, 1.26, 0], [m1 + .26, .24, .35, A.rabo + .06, mw1 * 1.05, mw1 * 1.12, .016, 2, 1.35, 0], [m1 - .02, .24, .33, A.rabo, mw1 * .84, mw1 * .9, .014, 2, 1.5, 0]];
    const s = casco(l, q, { nx: 58, semTampa: true, fundo: false }); O.add(s, M.PINT, { peca: P + .5 }); topoCapo = tabela(l);
    const bo = secao(topoCapo(xa), 4, 12, 8), rol = []; for(let i = bo.length - 1; i > 0; i--) rol.push([xa, -bo[i][0], bo[i][1]]); for(const b of bo) rol.push([xa, b[0], b[1]]); const cz = T - .1;
    O.add(tubo(rareia(rol, .022), [.012, .012], fino ? 8 : 5, { fecha: true }), M.PINT, { reg: 'T' }); const duto = [rol, rol.map(a => [xa - .06, a[1] * .82, cz + (a[2] - cz) * .82]), rol.map(a => [xa - .2, a[1] * .66, cz + (a[2] - cz) * .66])]; const d = grade(duto, true, true); tampa(d, duto[2], false); O.add(d, M.PRETO, { liso: 60 });
    /* barbatana */
    if(p.fin){ const zt = T - .03, top = [], bai = [], fimF = E >= 8 ? m1 + .30 : m1 + .16, n = 14; for(let i = 0; i <= n; i++){ const x = mist(xa - .30, fimF, i / n); top.push([x, mist(T - .004, E >= 8 ? T - .13 : T - .06, Math.pow(i / n, 1.2))]); const v = topoCapo(x); bai.push([x - (i === n ? -.05 : 0), Math.min(v[2] - .03, mist(T, .6, i / n))]); } O.add(placa(top.concat(bai.reverse()), 'xz', 0, .011, null, { fino: .16 }), M.PINT, { liso: 25 }); }
    /* câmera de TV */
    if(E >= 5 && det){ const zc = T + .045; O.add(caixa(xa - .11, 0, zc - .012, .07, .035, .07, .012), M.PRETO); O.add(muda(caixa(xa - .10, 0, zc + .022, .085, .24, .042, .02, 3), (x, y, z) => [x - Math.abs(y) * .12, y, z]), M.TCAM); O.add(barra([xa - .1, .115, zc + .02], [xa - .055, .117, zc + .018], .014, 8), M.PRETO); }
  } else if(p.airbox === 'alto'){
    const T = A.air, l = [[c1 - .02, .60, T - .16, T, .13, .19, .10, 3, 3, .01], [c1 - .14, .56, T - .17, T + .01, .16, .205, .11, 3, 3, .01], [c1 - .42, .52, T - .24, T - .03, .17, .195, .09, 3, 2.6, .01], [c1 - .74, .50, .74, T - .20, .15, .165, .06, 2.6, 2.4, .005], [c1 - .95, .50, .62, .72, .11, .12, .05, 2.4, 2.2, 0]];
    O.add(casco(l, q, { nx: 34, semTampa: true }), M.PINT); const f = tabela(l), bo = secao(f(c1 - .02), 3, 9, 6), rol = []; for(let i = bo.length - 1; i > 0; i--) rol.push([c1 - .02, -bo[i][0], bo[i][1]]); for(const b of bo) rol.push([c1 - .02, b[0], b[1]]); O.add(tubo(rareia(rol, .03), .012, 6, { fecha: true }), M.PINT, { reg: 'T' }); const duto = [rol, rol.map(a => [c1 - .12, a[1] * .85, T - .12 + (a[2] - T + .12) * .85]), rol.map(a => [c1 - .3, a[1] * .7, T - .14 + (a[2] - T + .14) * .7])]; const d = grade(duto, true, true); tampa(d, duto[2], false); O.add(d, M.PRETO, { liso: 60 });
  } else if(p.airbox === 'periscopio'){ for(const s of [1, -1]){ O.add(casco([[c1 - .10, .60, .69, .755, .05, .062, .045, 3, 3, 0], [c1 - .22, .58, .68, .765, .055, .066, .045, 3, 3, 0], [c1 - .48, .54, .62, .68, .05, .055, .03, 2.4, 2.4, 0]], q * .5, { nx: 14, semTampa: true }).map((v, i) => i % 3 === 1 ? v + s * .16 : v), M.PINT); O.add(caixa(c1 - .16, s * .16, .685, .03, .09, .11, .02), M.PRETO); } }
  /* E3: a carenagem do motor com a tomada pequena no santantônio */
  if(E === 3 && p.airbox){ O.add(casco([[c1 - .10, .62, .74, .83, .09, .13, .06, 2.4, 2.4, 0], [c1 - .25, .58, .72, .82, .13, .17, .07, 2.4, 2.4, 0], [c1 - .6, .50, .64, .74, .17, .19, .07, 2.4, 2.2, 0], [m1 + .35, .44, .53, .60, .12, .14, .05, 2.2, 2.2, 0]], q, { nx: 30 }), M.PINT); O.add(caixa(c1 - .098, 0, .74, .012, .17, .10, .04), M.PRETO); }

  /* ── laterais ── */
  O.parte = [PARTE.latE, PARTE.latD]; if(p.pods && !p.semPods){
    const [a, b, h, forma] = p.pods, yi = Math.min(cw * .9, bw * .8), esp = O.nova(); let l, duto = 3;
    const mm = (a + b) / 2;
    if(forma === 'esculpido'){ const z1 = est === 'f1-2026' ? .60 : .625; l = [
      [a - .30, .42, .48, .555, yi, h * .80, h * .76, h * .68, 3, 3], [a - .05, .395, .475, .585, yi, h * .90, h * .86, h * .78, 4, 4], [a - .004, .378, .472, .602, yi, h * .935, h * .89, h * .80, 4, 4], [a - .012, .362, .47, .615, yi, h * .952, h * .90, h * .805, 4, 4], [a - .06, .335, .468, z1, yi, h * .97, h * .89, h * .81, 3.6, 4],
      [a - .22, .24, .455, z1 + .008, yi, h * .99, h * .82, h * .82, 3, 4], [a - .5, .13, .42, z1 - .012, yi, h, h * .74, h * .80, 2.6, 3.6], [a - .95, .075, .34, z1 - .10, yi * .9, h * .985, h * .80, h * .72, 2.4, 3], [mist(a, b, .72), .06, .235, .39, yi * .7, h * .90, h * .84, h * .56, 2.4, 2.6], [b + .26, .058, .15, .245, yi * .5, h * .70, h * .68, h * .40, 2.4, 2.4], [b, .058, .10, .15, yi * .4, h * .56, h * .54, h * .3, 2.2, 2.2]]; duto = 3; }
    else if(forma === 'efeitoSolo') l = [[a - .25, .16, .29, .40, yi, h * .84, h * .82, h * .80, 6, 6], [a - .02, .12, .28, .425, yi, h * .95, h * .94, h * .90, 8, 8], [a, .105, .28, .435, yi, h * .975, h * .965, h * .92, 8, 8], [a - .012, .09, .28, .445, yi, h * .995, h * .985, h * .93, 9, 9], [a - .1, .055, .28, .455, yi, h, h * .995, h * .94, 12, 10], [mm, .045, .28, .45, yi, h, h * .998, h * .94, 14, 10], [b + .35, .045, .26, .41, yi, h, h * .998, h * .93, 14, 9], [b, .05, .22, .34, yi * .6, h * .96, h * .95, h * .88, 10, 8]];
    else if(forma === 'radiador') l = [[a - .2, .15, .26, .38, yi, h * .86, h * .84, h * .80, 6, 6], [a - .01, .11, .26, .425, yi, h * .955, h * .94, h * .89, 7, 7], [a, .10, .26, .435, yi, h * .975, h * .96, h * .91, 7, 7], [a - .012, .085, .26, .445, yi, h * .995, h * .98, h * .92, 7, 7], [a - .12, .065, .26, .455, yi, h, h * .99, h * .92, 8, 7], [mm, .06, .26, .45, yi, h, h * .99, h * .91, 8, 7], [b + .12, .07, .24, .40, yi * .8, h * .96, h * .94, h * .86, 7, 6], [b, .09, .22, .34, yi * .7, h * .88, h * .86, h * .8, 6, 5]];
    else if(E === 1) l = [[a, .14, .25, .34, yi, h * .8, h * .74, h * .66, 3, 3], [a - .08, .11, .25, .37, yi, h * .98, h * .9, h * .78, 3, 3], [mm, .10, .25, .38, yi, h, h * .92, h * .78, 3, 3], [b, .12, .24, .33, yi, h * .9, h * .84, h * .7, 3, 3]], duto = 0;
    else { const u = E >= 7 ? 1 : 0, z1 = E >= 7 ? .60 : E === 6 ? .585 : E === 4 ? .475 : .545, z0 = u ? .33 : E === 6 ? .22 : .13; l = [
      [a - .28, z0 + .06, mist(z0, z1, .5), z1 - .07, yi, h * .80, h * .77, h * .7, 4, 4], [a - .04, z0 + .025, mist(z0, z1, .5), z1 - .035, yi, h * .905, h * .875, h * .79, 5, 5], [a - .003, z0 + .01, mist(z0, z1, .5), z1 - .018, yi, h * .935, h * .90, h * .81, 5, 5], [a - .012, z0 - .006, mist(z0, z1, .5), z1 - .006, yi, h * .955, h * .915, h * .82, 5, 5], [a - .07, z0 - .03, mist(z0, z1, .5), z1 + .004, yi, h * .975, h * (u ? .86 : .93), h * .82, 4, 4.6],
      [a - .3, u ? .15 : .07, mist(z0, z1, .46), z1 + .01, yi, h, h * (u ? .76 : .94), h * .82, u ? 2.8 : 5, 4.4], [mm + .1, .06, .30, z1 - .02, yi * .9, h * .95, h * (u ? .78 : .9), h * .70, u ? 2.6 : 4, 3.4], [mist(a, b, .74), .055, .25, mist(z1, .30, E >= 6 ? .62 : .4), yi * .7, h * (E >= 5 ? .66 : .82), h * (E >= 5 ? .6 : .78), h * .42, 3, 2.6], [b + .12, .055, .2, mist(z1, .22, E >= 6 ? .85 : .6), yi * .45, h * (E >= 5 ? .43 : .62), h * (E >= 5 ? .4 : .58), h * .24, 2.6, 2.4], [b, .06, .18, mist(z1, .2, .95), yi * .4, h * (E >= 5 ? .34 : .52), h * (E >= 5 ? .32 : .5), h * .2, 2.4, 2.4]]; }
    if(duto){ O.add(dois(lateral(l, q, { de: 0, ate: 2, min: 3 })), M.PRETO, { peca: esp }); O.add(dois(lateral(l, q, { de: 2, fecha: true })), M.PINT, { peca: esp }); const y0 = yi + .01, y1 = l[1][5] * .985; O.add(dois(caixa(a - .24, (y0 + y1) / 2, (l[1][1] + l[1][3]) / 2, .02, y1 - y0, l[1][3] - l[1][1], .004, 1)), M.RAD); }
    else O.add(dois(lateral(l, q, { fecha: true })), M.PINT, { peca: esp });
    info.pod = l; info.podA = a; info.podB = b; info.podH = h; info.dentro.pod = { x: a - .34, y0: Math.max(l[1][4], info.dentro.wb) + .01, y1: h * .90, z0: Math.max(.08, l[1][1] + .01), z1: l[1][3] - .02 };
    if(forma === 'esculpido' && fino && est !== 'f1-2026') for(let i = 0; i < 6; i++) O.add(dois(gira(caixa(mm + .12 - i * .085, h * .47 - i * .012, 0, .05, .2 - i * .012, .004, .002, 1), 'z', 24, [mm + .12 - i * .085, h * .47, 0])).map((v, k, arr) => k % 3 === 2 ? v + zPod(l, arr[k - 2], Math.abs(arr[k - 1])) + .001 : v), M.PRETO);
    /* defletores das eras dos detalhes */
    if(p.barge && det){ const n = E >= 7 ? 4 : E === 6 ? 2 : 2; for(let i = 0; i < n; i++){ const t = i / n, x = mist(1.10, .62, t), y0 = mist(.36, .60, t), alt = E >= 7 ? mist(.44, .34, t) : .42; O.add(dois(lamina([[x, y0, .07], [x - .02, y0 + .01, alt * .6], [x - .07, y0 + .03, alt]], [[x - .22 - (n < 4 ? .22 : 0), y0 + .13, .055], [x - .24 - (n < 4 ? .2 : 0), y0 + .15, alt * .55], [x - .20 - (n < 4 ? .12 : 0), y0 + .12, alt * .95]], fino ? 8 : 4, 3, .006, (u, v) => [0, Math.sin(v * Math.PI) * .03, 0])), E >= 7 ? M.CARB : M.C1); } if(E >= 7) O.add(dois(lamina([[a + .22, h * .95, .06], [a + .17, h * 1.0, .32], [a + .12, h * .98, .56]], [[a + .10, h * 1.0, .055], [a + .05, h * 1.05, .32], [a + .0, h * 1.0, .60]], 8, 2, .006)), M.CARB); }
  }

  /* ── assoalho e difusor ── */
  O.parte = 0; const pi = p.piso || (E >= 4 ? [.7, m1 + .35, h0(p)] : null);
  if(pi){ const [a, b, h] = pi, c = [[a + .05, .16], [a, h * .52], [a - .1, h * .78], [a - .35, h * .93], [a - .9, h], [mist(a, b, .72), h], [b + .28, h * .985], [b + .1, h * .80], [b, h * .55]]; O.add(placa(c.concat(c.slice().reverse().map(k => [k[0], -k[1]])), 'xy', .043, .016, null, { fino: .3 }), M.CARB, { liso: 20 });
    if(E >= 8 && det){ O.add(dois(lamina([[a + .04, .22, .055], [a - .02, h * .55, .06], [a - .14, h * .80, .06], [a - .42, h * .945, .06]], [[a + .10, .24, .16], [a + .05, h * .55, .17], [a - .06, h * .80, .15], [a - .40, h * .955, .10]], 14, 2, .006)), M.CARB); for(let i = 0; i < 3; i++) O.add(dois(lamina([[a + .06, .30 + i * .11, .055], [a - .3, .36 + i * .12, .052]], [[a + .08, .30 + i * .11, .15 - i * .01], [a - .3, .36 + i * .12, .09]], 6, 2, .005)), M.CARB); O.add(dois(lamina([[a - .5, h * .955, .052], [mist(a, b, .5), h * 1.0, .052], [b + .5, h * 1.0, .052]], [[a - .5, h * .965, .085], [mist(a, b, .5), h * 1.02, .10], [b + .5, h * 1.01, .08]], 12, 1, .005)), M.CARB); }
    if(E >= 4){ const xd = Math.min(b, m1 + .3), zf = E >= 8 ? .30 : E >= 5 ? .24 : .26, ld = E >= 8 ? .52 : .48, xf = E >= 7 ? xd - .48 : xd - .34, R = []; for(let i = 0; i <= 8; i++){ const t = i / 8; const x = mist(xd + .12, xf, t), z = .046 + (zf - .046) * Math.pow(t, 1.55), r = []; for(let k = 0; k <= 10; k++){ const y = mist(-ld, ld, k / 10); r.push([x, y, z]); } R.push(r); } const s = grade(R, true).concat(grade(R.map(r => r.map(k => [k[0], k[1], k[2] + .008])), false)); O.add(s, M.CARB); for(const y of [.17, .33, ld]) O.add(dois(placa([[xd + .1, .045], [xf, .05 + (y === ld ? 0 : .03)], [xf, zf + .008], [mist(xd, xf, .6), mist(.05, zf, .42)]], 'xz', y, .006)), M.CARB); }
  } else if(E === 3){ O.add(caixa((bx + m1) / 2, 0, .07, bx - m1 - .1, .5, .03, .01), M.PRETO); }

  /* ── asa dianteira ── */
  if(p.asaD){ O.parte = PARTE.asaD; asaDianteira(O, p, A, E, q, est, det, fino); O.parte = 0; }
  /* ── asa traseira ── */
  if(p.asaT){ O.parte = PARTE.asaT; asaTraseira(O, p, A, E, q, est, det, fino, info); O.parte = 0; }
  else if(p.difusor){ O.add(dois(placa([[m1 + .5, .30], [m1 + .1, .52], [m1 - .28, .64], [m1 - .42, .60], [m1 - .34, .40], [m1 + .1, .26]], 'xz', .50, .012, (x, z) => (z - .3) * .32)), M.PINT); O.add(asa([[0, .43, m1 + .05, .3, 6, .08, .05], [.42, .44, m1 + .05, .3, 6, .08, .05]], q), M.CARB); }

  /* ── traseira: câmbio, estrutura de impacto e luz ── */
  { const xt = p.asaT ? p.asaT.x - p.asaT.prof * (E >= 5 ? .75 : .3) : m1 - .1, zr = E >= 5 ? .315 : .33; O.add(casco([[m1 + .5, .12, .26, .40, mw1 * .9, mw1 * .95, mw1 * .7, 3, 3, 0], [m1, .17, .28, .385, Math.min(.12, mw1 * .8), Math.min(.13, mw1 * .9), .07, 3, 3, 0], [Math.min(m1 - .05, xt + .1), zr - .075, zr, zr + .07, .05, .062, .04, 3, 3, 0], [Math.min(m1 - .08, xt), zr - .055, zr, zr + .052, .035, .045, .03, 3, 3, 0]], q * .6, { nx: 20 }), E >= 4 ? M.CARB : M.ACO); const xl = Math.min(m1 - .08, xt) - .012; if(E >= 4){ O.add(caixa(xl, 0, zr + .005, .02, .075, .085, .008), M.LUZR); info.luz = [xl - .02, 0, zr]; }
    if(E <= 4 || base === 'f2-2005'){ const n = E <= 2 ? 1 : 0; if(n) motorExposto(O, p, A, E, q, det); if(E === 4 && det) O.add(dois(tubo(caminho([[m1 + .45, .16, .22], [m1 + .15, .22, .20], [m1 - .08, .24, .19]], 6), .032, 10)), M.ESCAPE); }
    if(E === 5 && det) O.add(dois(tubo([[m1 + .75, .17, .46], [m1 + .62, .19, .50], [m1 + .50, .20, .515]], .036, 10, { aberto: true })), M.ESCAPE);
    if(E >= 7 && det && !/^fe/.test(base)){ O.add(tubo([[m1 + .1, 0, A.rabo - .03], [m1 - .12, 0, A.rabo + .005]], .052, 14, { aberto: true }), M.ESCAPE); O.add(torno([[.001, 0], [.045, 0]], 12).map((v, i, a) => i % 3 === 0 ? m1 - .06 : i % 3 === 1 ? a[i - 1] : a[i] + A.rabo), M.PRETO); } }

  /* ── suspensão ── */
  suspensao(O, p, A, E, q, det, fino);

  /* ── carenagens das rodas (Indy 2012, Fórmula E) ── */
  const cob = (x, y, lx, lw, z) => { O.add(dois(casco([[x + lx, z - .06, z, z + .02, .02, .05, .02, 2, 2, 0], [x + lx * .75, z - .16, z, z + .13, lw * .8, lw * .9, lw * .4, 2.4, 2.4, .01], [x + lx * .2, z - .12, z + .05, z + .30, lw * .98, lw, lw * .6, 3, 2.6, .01], [x - lx * .3, z - .10, z + .05, z + .29, lw * .98, lw, lw * .6, 3, 2.6, .01], [x - lx * .85, z - .1, z + .03, z + .15, lw * .8, lw * .85, lw * .4, 2.4, 2.4, 0], [x - lx, z - .06, z + .01, z + .05, lw * .5, lw * .6, lw * .3, 2, 2, 0]], q * .8, { nx: 34 }).map((v, i) => i % 3 === 1 ? v + y : v)), M.PINT); };
  if(p.cobreF) cob(fx, fy, fl * .74, fw * .62, fl * .52); if(p.cobreT) cob(tx, ty, tl * .74, tw * .60, tl * .52);
  if(p.protT){ O.add(dois(casco([[tx - .42, .10, .26, .36, .14, .17, .1, 4, 4, 0], [tx - .5, .08, .28, .42, .17, .19, .14, 5, 5, 0], [tx - .66, .10, .3, .42, .17, .185, .12, 5, 5, 0], [tx - .74, .14, .3, .38, .14, .16, .1, 4, 4, 0]], q * .6, { nx: 14 }).map((v, i) => i % 3 === 1 ? v + ty : v)), M.PINT); }

  /* ── retrovisores ── */
  const xr = c0 + (mod ? .14 : .10), yr = cw + (E >= 7 ? .36 : E >= 5 ? .30 : .26), zr = aro + (mod ? .095 : .10); info.espelhos = [];
  if(E >= 5) O.parte = [PARTE.espE, PARTE.espD]; if(E >= 2){ const cas = casco([[xr + .05, zr - .012, zr, zr + .012, .05, .06, .05, 2, 2, 0], [xr + .035, zr - .03, zr, zr + .03, .075, .088, .07, 3, 3, 0], [xr, zr - .038, zr, zr + .038, .085, .097, .08, 4, 4, 0], [xr - .035, zr - .036, zr, zr + .036, .085, .095, .08, 4, 4, 0]], q * .5, { nx: 12 }); O.add(dois(cas.map((v, i) => i % 3 === 1 ? v + yr : v)), mod ? M.PINT : M.C1, { reg: 'T' }); O.add(dois(caixa(xr - .036, yr, zr, .003, .165, .058, .002, 1)), M.ESP); O.add(dois(barra([xr + .01, yr - .07, zr - .02], [xr - .02, cw * 1.12, aro - .02], [.012, .004], 6)), M.CARB); if(E >= 7) O.add(dois(barra([xr + .01, yr + .02, zr - .03], [xr + .0, Math.min(yr, h0(p) * .9), .57], [.012, .004], 6)), M.CARB); }

  /* ── proteção da cabeça ── */
  O.parte = 0;
  if(p.halo && !p.semHalo){ const z = .80, xf = c0 - .015, mt = p.haloLed ? M.C2 : M.CARB; const an = [[c1 + .03, .285, nuca + .015], [c1 + .10, .292, .772], [mist(c0, c1, .55), .270, .822], [mist(c0, c1, .25), .208, .845], [xf - .045, .10, .846], [xf, 0, .842]], arco = an.concat(an.slice(0, -1).reverse().map(k => [k[0], -k[1], k[2]])); O.add(tubo(caminho(arco, Math.round(46 * Math.max(.4, q))), t => { const k = Math.abs(t - .5) * 2; return [mist(.030, .024, k), mist(.024, .021, k)]; }, fino ? 12 : 7, { n: 2.4 }), M.PINT, { reg: 'haloT' }); O.add(tubo(caminho([[xf + .010, 0, .836], [xf + .085, 0, .762], [xf + .235, 0, aro + .02], [xf + .30, 0, aro - .04]], 12), t => [mist(.0125, .0165, t), mist(.036, .036, t)], fino ? 12 : 7), M.PINT, { reg: 'haloT' }); O.add(dois(caixa(c1 + .02, .285, nuca - .02, .12, .05, .09, .02)), M.PINT, { reg: 'T' }); info.halo = true; }
  if(p.aeroscreen){ const z0 = aro + .0, n = Math.round(30 * Math.max(.5, q)), B = [], T = []; for(let i = 0; i <= n; i++){ const a = mist(-1, 1, i / n), g = a * Math.PI * .5, x = mist(c1 + .03, c0 + .20, Math.pow(Math.cos(g), .8)), y = Math.sin(g) * cw * 1.28; B.push([x, y, z0 - .01 + (1 - Math.cos(g)) * .09]); const xx = mist(c1 + .04, c0 - .02, Math.pow(Math.cos(g), .8)); T.push([xx, Math.sin(g) * cw * 1.16, .875 - .07 * Math.pow(Math.abs(a), 3)]); } O.vidro = (O.vidro || []).concat(grade([B, T], false)); O.add(tubo(T, [.017, .019], fino ? 10 : 6), M.CARB); O.add(tubo(B, [.016, .014], fino ? 8 : 5), M.CARB); O.add(tubo([[c0 + .17, 0, z0 + .02], [c0 + .04, 0, .80], [c0 - .03, 0, .872]], [.011, .02], 8), M.CARB); info.aeroscreen = true; }
  if(E <= 4){ /* para-brisa baixo e santantônio */
    const n = Math.round(16 * Math.max(.5, q)), B = [], T = [], h = E === 1 ? .15 : E === 4 ? .055 : .09; for(let i = 0; i <= n; i++){ const g = mist(-1, 1, i / n) * Math.PI * .46, x = c0 + .02 + Math.cos(g) * .10, y = Math.sin(g) * cw * 1.0; B.push([x, y, aro - .012]); T.push([x - .10, y * .92, aro + h * Math.pow(Math.cos(g), .5)]); } O.vidro = (O.vidro || []).concat(grade([B, T], false));
    const hr = E === 1 ? .84 : E === 4 ? .90 : .93, yb = cw * .72; O.add(tubo(caminho([[c1 - .04, yb, .5], [c1 - .05, yb * .92, hr - .14], [c1 - .06, yb * .5, hr - .015], [c1 - .06, 0, hr], [c1 - .06, -yb * .5, hr - .015], [c1 - .05, -yb * .92, hr - .14], [c1 - .04, -yb, .5]], Math.round(22 * Math.max(.5, q))), .018, fino ? 10 : 6), E === 4 ? M.PRETO : M.CROMO); O.add(barra([c1 - .06, 0, hr - .02], [c1 - .5, 0, .55], .014, 8), E === 4 ? M.PRETO : M.CROMO); }

  /* ── banco, encosto, piloto e volante ── */
  if(mod){ const y = cw * .80, e = [[mist(c0, c1, .42), y, aro + .0], [mist(c0, c1, .70), y * 1.0, nuca - .055], [c1 + .10, y * .92, nuca - .015], [c1 + .035, y * .5, nuca + .02], [c1 + .03, 0, nuca + .03]], U = e.concat(e.slice(0, -1).reverse().map(k => [k[0], -k[1], k[2]])); O.add(tubo(caminho(U, Math.round(30 * Math.max(.4, q))), t => { const k = Math.abs(t - .5) * 2; return [mist(.055, .036, k), mist(.075, .042, k)]; }, fino ? 12 : 7, { n: 3 }), /^f1/.test(base) ? M.C1 : M.ESPUMA); O.add(caixa(c1 + .02, 0, nuca - .02, .08, cw * 1.5, .22, .03), M.ESPUMA); }
  else O.add(caixa(c1 + .02, 0, aro - .04, .05, cw * 1.35, .22, .025), E === 1 ? M.COURO : M.PRETO);
  const zcap = p.halo && !p.semHalo || p.aeroscreen ? aro + .10 : mod ? aro + .135 : aro + (E === 1 ? .20 : E === 4 ? .19 : .185), xv = mod ? c0 - .105 : c0 - .06, zv = mod ? aro - .015 : aro - .03;
  if(!mod && fino) for(const s of [1, -1]) relogio(O, c0 - .035, s * .062, aro - .085, .042, s > 0 ? .6 : .48);
  info.cabeca = [xh, 0, zcap]; info.volante = { x: xv, z: zv, inc: mod ? 24 : E === 4 ? 26 : 30, r: mod ? .135 : E === 1 ? .175 : .14, tipo: E >= 7 ? 'f1' : E >= 5 ? 'f1b' : E >= 2 ? 'couro' : 'madeira' };
  piloto(O, info, { q, era: E, ombro: mod ? .185 : .21, zo: mod ? aro - .08 : aro - .02, moderno: mod });
  info.rodas = [{ x: fx, y: fy, d: fl, w: fw, f: 1 }, { x: tx, y: ty, d: tl, w: tw, f: 0 }]; info.tipoRoda = p.arame ? 'arame' : E <= 1 ? 'classica' : E <= 3 ? 'liga70' : E === 4 ? 'raios88' : E <= 6 ? 'raios' : E === 7 ? 'raios18' : 'calota'; if(p.sulcos) info.sulcos = true; if(/^indy|^fe/.test(base)) info.tipoRoda = 'raios18'; if(/^f[234]$/.test(base)) info.tipoRoda = 'raios';
  info.comp = [px, m1]; info.A = A; info.motorSom = 0; info.capo = topoCapo; info.xa = xa; info.p = p; info.vidro = O.vidro; info.obra = O; return info;
}
const h0 = p => p.pods ? p.pods[2] : .5;
/* altura do topo da lateral num ponto (para assentar as guelras) */
function zPod(l, x, y){ let i = 3; while(i < l.length - 2 && l[i + 1][0] > x) i++; const a = l[i], b = l[i + 1], t = lim((a[0] - x) / ((a[0] - b[0]) || 1), 0, 1), v = a.map((k, j) => mist(k, b[j], t)), [, , zm, zt, , yo, , yt, , nt] = v; if(y <= yt) return zt; const u = lim((y - yt) / (yo - yt), 0, 1); return zm + (zt - zm) * Math.pow(Math.max(0, 1 - Math.pow(u, nt)), 1 / nt); }

function asaDianteira(O, p, A, E, q, est, det, fino){
  const { x, prof, larg, el, curva, placas } = p.asaD, h = larg / 2, [px, pw] = p.bico, z0 = A.dz, n = Math.max(1, el);
  if(p.asaD.fe){ O.add(asa([[0, z0 + .03, x, prof, 5, .07, .05], [h * .6, z0 + .02, x - .04, prof * .9, 6, .07, .05], [h, z0 + .04, x - .16, prof * .7, 7, .07, .04]], q, { n: 16 }), M.PINT, { reg: 'asaDT' }); O.add(dois(lamina([[x - .10, h, .045], [x - .12, h + .005, .2]], [[x - .62, h + .015, .05], [x - .56, h + .02, .24]], 6, 4, .008)), M.PINT, { reg: 'lado' }); for(const s of [1, -1]) O.add(caixa(x - prof * .55, s * pw * .8, (z0 + A.bz) / 2 + .02, prof * .5, .012, A.bz - z0 + .02, .004), M.CARB); return; }
  if(curva){ /* a asa de 2022: quatro lâminas que nascem no bico e viram placa na ponta */
    const cor = [M.CARB, M.PINT, M.PINT, M.PINT, M.PINT], c0 = prof / n * 1.42; for(let k = 0; k < n; k++){ const t = k / n, dx = prof * t * .98, rz = k * .036, g = 5 + k * 6.5; O.add(asa([[0, z0 + .055 + rz * .9, x - dx, c0, g, .10, .06], [.13, z0 + .058 + rz * .95, x - .008 - dx, c0, g, .10, .07], [h * .36, z0 + .018 + rz * 1.05, x - .03 - dx, c0 * 1.03, g + 2, .10, .085], [h * .66, z0 + .004 + rz * 1.15, x - .085 - dx * .97, c0 * .98, g + 2, .095, .08], [h * .88, z0 + .022 + rz * 1.22, x - .15 - dx * .93, c0 * .88, g + 1, .09, .065], [h * .985, z0 + .05 + rz * 1.3, x - .20 - dx * .90, c0 * .80, g, .08, .05]], q, { n: 20, nc: 8 }), k === 0 ? cor[0] : M.PINT, { reg: 'asaDT' }); }
    O.add(dois(lamina([[x - .12, h * .985, .05], [x - .15, h * .995, .10], [x - .24, h, .18], [x - .33, h * .985, .245]], [[x - .60, h * 1.0, .05], [x - .61, h * 1.0, .13], [x - .605, h * .995, .23], [x - .59, h * .975, .315]], fino ? 12 : 6, 5, .008, (u, v) => [0, Math.sin(v * Math.PI) * .012, 0])), M.PINT, { reg: 'lado' }); if(det) O.add(dois(lamina([[x - .30, h + .0, .12], [x - .32, h + .035, .13]], [[x - .52, h + .0, .155], [x - .50, h + .04, .165]], 4, 3, .005)), M.CARB); if(px < x - .02) for(const s of [1, -1]) O.add(caixa(mist(px, x, .5) - .03, s * pw * .55, z0 + .075, x - px + .05, .012, .03, .004), M.CARB); return; }
  const alto = A.bz - A.bh > z0 + .10; /* bico alto: asa pendurada em dois pilares */
  if(E >= 6 || n >= 3){ const zc = z0 + (E >= 6 ? .02 : .0); O.add(asa([[0, zc, x, prof * .52, 1, .09, .03], [.235, zc, x, prof * .52, 1, .09, .03], [.30, zc + .012, x - .005, prof * .50, 4, .10, .07], [h * .7, z0 + .005, x - .04, prof * .46, 5, .10, .08], [h * .97, z0 + .02, x - .09, prof * .42, 4, .09, .06]], q, { n: 20, nc: 8 }), M.PINT, { reg: 'asaDT' }); for(let k = 1; k < n; k++){ const dx = prof * (.40 + .155 * (k - 1)), rz = .038 * k; O.add(asa([[.255, zc + rz * .9, x - dx, prof * .24, 10 + k * 7, .10, .07], [h * .55, z0 + .012 + rz * 1.05, x - .03 - dx, prof * .25, 11 + k * 7, .10, .08], [h * .96, z0 + .03 + rz * 1.2, x - .08 - dx * .96, prof * .21, 9 + k * 6, .09, .06]], q, { n: 14, nc: 7 }), M.PINT, { reg: 'asaDT' }); if(det) O.add(dois(caixa(x - dx - prof * .12, .252, zc + rz * .7, prof * .25, .006, .05, .002, 1)), M.CARB); }
    O.add(dois(lamina([[x - .05, h * .975, .045], [x - .07, h * .985, .14], [x - .14, h * .98, .22]], [[x - prof - .14, h * 1.0, .045], [x - prof - .15, h * 1.0, .16], [x - prof - .13, h * .985, .275]], fino ? 10 : 5, 6, .008, (u, v) => [0, -Math.sin(v * Math.PI) * .018, 0])), M.PINT, { reg: 'lado' }); O.add(dois(placa([[x - .07, h * .90], [x - .04, h * .97], [x - prof - .14, h * 1.0], [x - prof - .14, h * .88]], 'xy', .046, .006)), M.CARB);
    if(det && E >= 6 && !/^f[34]/.test(est || '')){ for(let k = 0; k < 2; k++) O.add(asa([[h * .72, .23 + k * .04, x - .17 - k * .05, .11, 12 + k * 7, .08, .07], [h * .85, .235 + k * .042, x - .18 - k * .05, .12, 12 + k * 7, .08, .07], [h * .965, .245 + k * .042, x - .20 - k * .05, .11, 12 + k * 6, .08, .05]], q, { n: 6, nc: 6, min: 3 }), M.PINT, { reg: 'asaDT' }); O.add(dois(placa([[x - .16, .10], [x - .18, .245], [x - .36, .33], [x - .34, .12]], 'xz', h * .725, .005)), M.CARB); }
  } else { const c = n > 1 ? .72 : 1; O.add(asa([[0, z0, x, prof * c, 3, .11, .06], [h * .5, z0, x - .004, prof * c, 3, .11, .07], [h * .985, z0, x - .01, prof * c, 3, .11, .06]], q, { n: 12, nc: 8 }), M.PINT, { reg: 'asaDT' }); for(let k = 1; k < n; k++) O.add(asa([[pw * 1.2, z0 + .05 * k, x - prof * (.55 + .2 * k), prof * .42, 14 + 9 * k, .10, .07], [h * .98, z0 + .055 * k, x - prof * (.55 + .2 * k), prof * .42, 14 + 9 * k, .10, .07]], q, { n: 8, nc: 7 }), M.PINT, { reg: 'asaDT' });
    const lp = placas ? Math.max(prof * 1.25, placas) : prof * 1.2, hp = E >= 5 ? .23 : E === 4 ? .20 : .16; O.add(dois(placa([[x + .03, .055], [x + .045, .10], [x + .0, z0 + hp * .72], [x - lp * .45, z0 + hp], [x - lp + .02, z0 + hp], [x - lp, z0 + hp * .8], [x - lp, .05]], 'xz', h, .010, null, { fino: .25 })), M.PINT, { reg: 'lado', liso: 20 }); if(E >= 4) O.add(dois(placa([[x + .02, h - .055], [x + .02, h + .004], [x - lp, h + .004], [x - lp, h - .055]], 'xy', .052, .007)), M.CARB); }
  if(alto) O.add(dois(lamina([[x - .04, pw * .85, z0 + .01], [x - .06, pw * .86, A.bz - A.bh + .03]], [[x - prof * .52, pw * .85, z0 + .02], [x - prof * .9, pw * .88, A.bz - A.bh + .05]], 5, 3, .013)), M.CARB); else if(px < x - .03) for(const s of [1, -1]) O.add(caixa(mist(x - prof * .3, px, .4), s * pw * .7, (z0 + A.bz) / 2, prof * .5, .013, Math.max(.05, A.bz - z0), .004), M.CARB);
}

function asaTraseira(O, p, A, E, q, est, det, fino, info){
  const { x, prof, larg, el, poste, dupla, viga } = p.asaT, h = larg / 2, tz = A.tz, xf = x - prof;
  info.asaT = { x, prof, h, z: tz };
  if(E >= 8 && viga){ /* 2022: a asa que se dobra e vira a própria lateral */
    const zt = tz - .045, c = prof * .62; O.add(asa([[0, zt - .035, x - .02, c, 9, .10, .075], [h * .45, zt - .03, x - .02, c, 9, .10, .075], [h * .76, zt - .02, x - .02, c, 9, .10, .07], [h * .92, zt - .045, x - .018, c, 8, .09, .055], [h * .985, zt - .11, x - .012, c * .98, 5, .07, .03], [h * .995, zt - .20, x + .0, c * .98, 2, .055, .015], [h * .985, zt - .32, x + .035, c * .96, 0, .05, 0]], q, { n: 26, nc: 9 }), M.PINT, { reg: 'asaTT' }); O.add(asa([[0, zt + .045, x - .02 - c * .80, prof * .38, 30, .09, .08], [h * .74, zt + .052, x - .02 - c * .80, prof * .38, 30, .09, .08], [h * .90, zt + .035, x - .02 - c * .80, prof * .36, 28, .08, .05]], q, { n: 14, nc: 8 }), M.PINT, { reg: 'asaTB' });
    O.add(dois(lamina([[x + .04, h * .985, zt - .30], [x + .05, h * .96, .42], [x + .16, h * .90, .20]], [[x - c * .98, h * .99, zt - .20], [x - c * .86, h * .965, .42], [x - c * .55, h * .92, .20]], fino ? 10 : 5, 4, .010)), M.PINT, { reg: 'lado' }); O.add(dois(lamina([[x - c * .72, h * .985, zt - .02], [x - c * .82, h * 1.0, zt - .16]], [[x - prof * 1.0, h * .90, zt + .08], [x - prof * .96, h * .995, zt - .13]], 6, 3, .008)), M.PINT, { reg: 'lado' });
    for(let k = 0; k < 2; k++) O.add(asa([[0, .455 + k * .055, x + .06 - k * .075, .13, 10 + k * 12, .09, .08], [h * .5, .445 + k * .055, x + .06 - k * .075, .13, 10 + k * 12, .09, .08], [h * .955, .40 + k * .055, x + .06 - k * .075, .13, 8 + k * 10, .08, .06]], q, { n: 10, nc: 7 }), M.CARB);
    for(const s of [1, -1]) O.add(tubo(caminho([[x + .20, s * .06, .40], [x + .16, s * .06, .62], [x + .04, s * .06, zt + .045], [x - .06, s * .06, zt + .055], [x - .10, s * .06, zt - .02]], 14), [.008, .035], 8), M.CARB); if(det){ O.add(caixa(x - c * .72, 0, zt + .035, .16, .035, .035, .012), M.CARB); O.add(dois(caixa(xf + .06, h * .93, .56, .012, .012, .17, .004, 1)), M.LUZR); } return; }
  const simples = E <= 3 || poste, ch = simples ? prof * (el > 1 ? .72 : 1) : prof * .66, zt = tz - (simples ? .06 : .05);
  const inc = simples ? 9 : 10; O.add(asa([[0, zt - .02, x, ch, inc, .12, .07], [h * .5, zt - .02, x, ch, inc, .12, .07], [h * .99, zt - .02, x, ch, inc, .12, .07]], q, { n: 12, nc: 9 }), M.PINT, { reg: el > 1 ? 'asaTT' : 'asaTB' });
  if(el > 1){ const n = Math.min(3, el); for(let k = 1; k < n; k++) O.add(asa([[0, zt + .035 + (k - 1) * .055, x - ch * (.80 + (k - 1) * .24), prof * (E >= 7 ? .42 : .36), 26 + k * 6, .10, .08], [h * .99, zt + .035 + (k - 1) * .055, x - ch * (.80 + (k - 1) * .24), prof * (E >= 7 ? .42 : .36), 26 + k * 6, .10, .08]], q, { n: 8, nc: 8 }), M.PINT, { reg: 'asaTB' }); }
  if(dupla) O.add(asa([[0, zt - .16, x - ch * .3, prof * .7, 14, .1, .07], [h * .99, zt - .16, x - ch * .3, prof * .7, 14, .1, .07]], q, { n: 8 }), M.PINT, { reg: 'asaTT' });
  const base = simples ? zt - .16 : E === 4 ? .52 : E === 5 ? .40 : .34, x1 = x + (simples ? .06 : E >= 7 ? .06 : .05), x2 = xf - (simples ? .02 : E === 4 ? .10 : .10), topo = tz + (simples ? .03 : .012);
  const c = simples ? [[x1, base + .03], [x1 + .01, zt + .02], [x1 - .05, topo], [x2 + .02, topo + .015], [x2, topo], [x2, base]] : E >= 7 ? [[x1 + .02, base + .02], [x1 + .015, topo - .16], [x1 - .035, topo - .03], [x1 - .10, topo], [x2 + .015, topo], [x2, topo - .02], [x2, topo - .24], [x2 + .10, base + .16], [x2 + .14, base], [x1 - .08, base - .02]] : [[x1 + .02, base], [x1 + .02, topo - .05], [x1 - .03, topo], [x2, topo], [x2, base + (E === 4 ? .02 : .12)], [x2 + .08, base]];
  O.add(dois(placa(c, 'xz', h, simples ? .008 : .012, null, { fino: .22 })), M.PINT, { reg: null, liso: 18 });
  if(det && !simples && E >= 5) for(let k = 0; k < 4; k++) O.add(dois(caixa(mist(x1, x2, .30 + k * .012), h + .006, topo - .05 - k * .032, .15, .004, .010, .001, 1)), M.PRETO);
  if(poste) O.add(casco([[x + .06, .36, .5, zt - .01, .02, .026, .02, 3, 3, 0], [x - ch * .25, .40, .5, zt, .024, .03, .024, 3, 3, 0], [x - ch * .62, .44, .5, zt + .01, .012, .016, .012, 3, 3, 0]], q * .5, { nx: 10 }), M.ALU);
  else { if(E <= 6 && E >= 4) O.add(asa([[0, .40, x + .03, .16, 8, .1, .07], [h * .98, .40, x + .03, .16, 8, .1, .07]], q, { n: 6 }), M.CARB); if(E >= 7) for(const s of [1, -1]) O.add(tubo(caminho([[x + .18, s * .05, .40], [x + .13, s * .05, .60], [x + .02, s * .05, zt + .05], [x - .07, s * .05, zt + .045], [x - .10, s * .05, zt - .02]], 12), [.007, .032], 8), M.CARB); else O.add(dois(placa([[x + .10, .36], [x - .02, zt - .02], [x - ch * .5, zt - .01], [x - .08, .36]], 'xz', .055, .010)), M.CARB); }
  if(E >= 6 && det) O.add(caixa(x - ch * .74, 0, zt + .03, .15, .034, .034, .012), M.CARB);
}

function suspensao(O, p, A, E, q, det, fino){
  const [fx, fy, fl, fw] = p.rF, [tx, ty, tl, tw] = p.rT, [px, pw, bx, bw] = p.bico, [m0, m1, mw0, mw1] = p.motor, mat = E >= 5 ? M.CARB : E >= 4 ? M.PRETO : M.CROMO, r = E >= 5 ? [.021, .0065] : E === 4 ? [.016, .007] : .0105, sg = fino ? 10 : 6; const S = (a, b, rr = r, m = mat) => O.add(dois(barra(a, b, rr, sg)), m);
  const f = fl / 2, t = tl / 2, yf = fy - fw / 2 + .015, yt = ty - tw / 2 + .015, xr = lim((fx - bx) / (px - bx), 0, 1), cf = mist(bw, pw * 1.3, xr * .8) * .92, zf1 = mist(A.at, A.bz + A.bh, xr * .6) - .06, zf0 = Math.max(.11, mist(A.ab, A.bz - A.bh, xr * .6) + .03), ce = Math.max(.13, mw0 * .72), ct = Math.max(.1, mw1 * 1.0);
  const zs = E >= 7 ? .15 : .12; /* braços de cima e de baixo */
  S([fx + .02, yf, f + zs], [fx + .26, cf * .86, zf1]); S([fx - .02, yf, f + zs], [fx - .34, cf * 1.05, zf1 + .01]); S([fx + .02, yf, f - .13], [fx + .30, cf * .84, zf0]); S([fx - .02, yf, f - .13], [fx - .38, cf * 1.05, zf0]);
  S([fx + .09, yf, f + .05], [fx + .14, cf, mist(zf0, zf1, .55)], E >= 5 ? [.015, .006] : .009); S([fx, yf - .02, f - .11], [fx - .06, cf * .9, zf1 + .05], E >= 5 ? [.014, .008] : .009, E >= 5 ? M.CARB : M.PRETO);
  S([tx + .02, yt, t + .13], [tx + .42, ce * .8, .40]); S([tx - .03, yt, t + .13], [tx - .20, ct, .38]); S([tx + .02, yt, t - .14], [tx + .46, ce, .13]); S([tx - .03, yt, t - .14], [tx - .24, ct, .14]); S([tx - .10, yt, t - .06], [tx - .26, ct, .22], E >= 5 ? [.013, .006] : .009); S([tx + .02, yt - .02, t - .12], [tx + .12, ct * 1.1, .42], E >= 5 ? [.013, .007] : .009);
  S([tx, yt + .02, t], [tx + .02, ct * .8, .30], .024, M.ACO); if(det){ O.add(dois(torno([[.012, ct * .78], [.052, ct * .82], [.05, ct * .82 + .035], [.026, ct * .82 + .07]], 14, { x: tx + .02, z: .30, vira: true })), M.BORR);
    /* freios: dutos e tampas do lado de dentro */
    if(E >= 5){ O.add(dois(torno([[.03, yf - .012], [f * .56, yf - .012], [f * .60, yf + .004], [f * .60, yf + .05]], 26, { x: fx, z: f, vira: false })), M.CARB); O.add(dois(torno([[.03, yt - .012], [t * .56, yt - .012], [t * .60, yt + .004], [t * .60, yt + .05]], 26, { x: tx, z: t })), M.CARB); O.add(dois(caixa(fx + f * .42, yf - .035, f + .02, .13, .05, .16, .02)), M.CARB); O.add(dois(caixa(tx + t * .40, yt - .035, t + .02, .12, .05, .18, .02)), M.CARB); O.add(dois(caixa(fx + f * .485, yf - .035, f + .02, .004, .036, .13, .001, 1)), M.PRETO); O.add(dois(caixa(tx + t * .475, yt - .035, t + .02, .004, .036, .15, .001, 1)), M.PRETO); if(E >= 7) for(let k = 0; k < 3; k++) O.add(dois(lamina([[tx - t * .15, yt - .02, .10 + k * .07], [tx - t * .15, yt - .11, .10 + k * .07]], [[tx - t * .85, yt - .015, .16 + k * .085], [tx - t * .8, yt - .09, .16 + k * .085]], 3, 4, .005)), M.CARB); }
    else if(E === 4) O.add(dois(caixa(fx + f * .5, yf - .04, f, .12, .06, .12, .03)), M.PRETO); }
  if(E <= 3 && det){ for(const s of [1, -1]){ O.add(mola(fx - .05, s * (cf + .10), .28, fx - .02, s * (yf - .12), .16, .028), M.C2); O.add(mola(tx + .10, s * (ct + .10), .48, tx + .02, s * (yt - .08), .18, .032), M.C2); } }
}
function mola(x0, y0, z0, x1, y1, z1, r){ const n = 54, v = 7, P = [], d = [x1 - x0, y1 - y0, z1 - z0]; for(let i = 0; i <= n; i++){ const t = i / n, a = t * v * 2 * Math.PI; P.push([x0 + d[0] * t + Math.cos(a) * r, y0 + d[1] * t + Math.sin(a) * r * .7, z0 + d[2] * t + Math.sin(a) * r * .7]); } return tubo(P, .0055, 5).concat(barra([x0, y0, z0], [x1, y1, z1], .012, 6)); }

function motorExposto(O, p, A, E, q, det){
  const [m0, m1] = p.motor, c1 = p.cock[1], x0 = c1 - (E === 2 ? .40 : .30), n = 4; O.add(caixa(x0 - .30, 0, .26, .60, .34, .24, .03), M.ACO);
  for(const s of [1, -1]){ O.add(gira(caixa(x0 - .30, s * .15, .43, .56, .13, .13, .02), 'x', s * -32, [x0 - .3, s * .15, .43]), M.ALU); O.add(gira(caixa(x0 - .30, s * .185, .505, .54, .10, .04, .015), 'x', s * -32, [x0 - .3, s * .185, .505]), E === 2 ? M.PRETO : M.ALU);
    for(let k = 0; k < n; k++){ const x = x0 - .08 - k * .14; if(!(E === 2 && p.airbox)) O.add(tubo([[x, s * .06, .50], [x, s * .065, .58], [x, s * .067, .615]], t => { const w = .022 + Math.pow(t, 4) * .014; return [w, w]; }, 10, { aberto: true, cima: [1, 0, 0] }), M.ALU); if(det) O.add(tubo(caminho([[x, s * .23, .40], [x - .03, s * .31, .34], [x - .16, s * .30, .27], [m1 + .35, s * .24, .25]], 9), .020, 8), M.ESCAPE); }
    O.add(tubo(caminho([[m1 + .40, s * .24, .25], [m1 + .15, s * .22, .27], [m1 - .22, s * .19, .30]], 8), .034, 12, { aberto: true }), M.ESCAPE); }
  O.add(casco([[x0 - .58, .14, .27, .42, .13, .15, .1, 4, 4, 0], [x0 - .85, .15, .28, .40, .11, .13, .09, 4, 4, 0], [m1 - .02, .20, .29, .38, .07, .09, .06, 4, 4, 0]], q * .5, { nx: 12 }), M.ACO); if(det) O.add(caixa(m1 + .05, 0, .42, .10, .20, .06, .02), M.ALU);
}
