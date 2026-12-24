/* Corrida 3D: o que aparece por baixo quando uma batida arranca uma peça: motor, câmbio, radiadores, a
   antepara da frente, as vigas e a gaiola. Só é montado para o carro que perdeu alguma coisa. */
import { M, Obra, lim, mist, suave, casco, secao, tubo, barra, torno, caixa, placa, caminho, dois, gira, tampa, tampaFina } from './kit.js';

/* n: cilindros por bancada; ang: meia abertura do V (0 = em linha, 85 = boxer); L: comprimento (m); t: turbo */
const MOTOR = { v8: { n: 4, ang: 45, L: .56 }, v10: { n: 5, ang: 36, L: .62 }, v12: { n: 6, ang: 30, L: .72 }, b12: { n: 6, ang: 84, L: .68 }, v6t: { n: 3, ang: 42, L: .48, t: 2 }, v8t: { n: 4, ang: 45, L: .56, t: 2 }, i4t: { n: 4, ang: 0, L: .50, t: 1 }, i4: { n: 4, ang: 0, L: .50 }, hib: { n: 3, ang: 45, L: .50, t: 3 } };

/* motor de x0 para trás, virabrequim na altura zc e nada acima de zt */
function motor(O, x0, tipo, zc, zt, op = {}){
  const { n, ang, L, t = 0 } = MOTOR[tipo] || MOTOR.v10, xm = x0 - L / 2, x1 = x0 - L, em = ang ? [1, -1] : [1], alt = (s, d, l) => { const g = s * ang * Math.PI / 180; return [d * Math.sin(g) + l * Math.cos(g) * s, zc + d * Math.cos(g) - l * Math.sin(g)]; }, tampaCor = op.cor != null ? op.cor : t === 3 ? M.CARB : M.PRETO, bloco = (s, d, larg, h, mat, c = L, r = .012) => O.add(gira(caixa(xm, 0, zc + d, c, larg, h, r), 'x', -s * ang, [xm, 0, zc]), mat);
  O.add(casco([[x0, .075, .13, zc + .06, .13, .15, .12, 5, 4], [x1, .075, .13, zc + .06, .13, .15, .12, 5, 4]], .4, { nx: 10 }), M.MAGN); /* cárter */
  for(const s of em){ bloco(s, .12, ang > 60 ? .16 : .145, .16, M.MAGN); bloco(s, .222, .170, .062, M.ALU, L * .98); bloco(s, .272, .158, .050, tampaCor, L * .97, .020);
    for(let i = 0; i < n; i++){ const x = x0 - L * (i + .5) / n; for(const l of [-.038, .038]){ const [y, z] = alt(s, .296, l), [y2, z2] = alt(s, .308, l); O.add(barra([x, y, z], [x, y2, z2], .013, 7), M.ALU); }
      /* escape de cada cilindro até o coletor */
      const [ya, za] = alt(s, .215, .085), sy = ang ? s : 1, xc = t ? mist(x0, x1, .72) : x1 + .02, yc = t ? .27 : .215, zz = ang > 60 ? .12 : t ? .22 : .17; O.add(tubo(caminho([[x, ya, za], [x - .02, ya + sy * .055, za - .02], [mist(x, xc, .55), sy * (yc + .05), mist(za, zz, .65)], [xc, sy * (yc + (i - n / 2) * .008), zz]], 9), .0185, 8), M.ESCAPE); } }
  /* admissão */
  const z1 = Math.min(zt, zc + (ang > 60 ? .34 : .45)), eletr = op.simples;
  if(t === 3 || t === 2 || t === 1){ for(const s of ang ? [1, -1] : [-1]) O.add(caixa(xm, ang ? s * .062 : -.17, ang ? z1 - .055 : zc + .27, L * .94, .105, .105, .045, 3), t === 3 ? M.CARB : M.ALU); if(t === 3) O.add(caixa(xm, 0, z1 - .012, L * .8, .20, .03, .014), M.CARB);
    for(const s of t === 2 ? [1, -1] : [1]){ const y = t === 3 ? 0 : s * .30, x = t === 3 ? x1 - .04 : x1 + .10, z = t === 3 ? zc + .24 : .24, ei = t === 3 ? 'x' : 'y', cx = (perf, m) => { const v = torno(perf, 20, { x, z }); O.add(ei === 'y' ? v.map((k, i) => i % 3 === 1 ? k + y : k) : gira(v, 'z', 90, [x, 0, z]), m); };
      cx([[.028, -.075], [.062, -.070], [.078, -.045], [.078, -.022], [.050, -.008], [.034, 0]], M.ESCAPE); cx([[.034, 0], [.055, .010], [.084, .028], [.084, .052], [.060, .072], [.036, .080], [.036, .110]], M.ALU);
      if(t !== 3){ O.add(tubo(caminho([[x, y + s * .10, z], [x + .02, y + s * .06, z + .09], [x + .08, s * .21, mist(z, z1, .60)], [x + .13, s * .075, z1 - .055]], 14), .034, 10), M.ALU); O.add(tubo(caminho([[x - .06, y - s * .04, z], [x - .16, y - s * .07, z + .02], [x1 - .20, s * .17, z + .03]], 10), .038, 10, { aberto: true }), M.ESCAPE); } else O.add(tubo(caminho([[x - .06, 0, z], [x - .2, 0, z + .05], [x - .34, 0, z + .07]], 8), .055, 12, { aberto: true }), M.ESCAPE); } }
  else { for(const s of em) for(let i = 0; i < n; i++){ const x = x0 - L * (i + .5) / n, [ya, za] = ang ? alt(s, .225, -.085) : [-.085, zc + .22], y = ang > 60 ? s * .17 : ang ? s * .048 : -.15; O.add(tubo(caminho([[x, ya, za], [x, mist(ya, y, .7), mist(za, z1, .5)], [x, y, z1]], 6), k => { const w = .021 + Math.pow(k, 5) * .013; return [w, w]; }, 10, { aberto: true, cima: [1, 0, 0] }), op.velho ? M.ALU : M.PRETO); }
    if(!op.velho && ang && ang < 60){ const zb = z1 - .035; O.add(placa([[x0 + .01, .11], [x0 + .01, -.11], [x1 - .02, -.10], [x1 - .02, .10]], 'xy', zb, .008, null, {}), M.CARB); } }
  /* bombas e canos dos lados */
  for(const s of [1, -1]){ O.add(barra([x0 - .05, s * .165, .115], [x0 - .30, s * .165, .115], .032, 10), M.ALU); O.add(tubo(caminho([[x0 - .02, s * .165, .115], [x0 + .05, s * .22, .14], [x0 + .10, s * .30, .20]], 8), .018, 8), M.BORR); }
  O.add(caixa(x0 - .004, 0, zc + .10, .02, .22, .30, .01), M.PRETO); return x1;
}

export function miolo(I, q = .6){
  const D = I.dentro; if(!D) return null; const O = new Obra(q); D.fechado ? fechado(O, D) : D.frente ? dianteiro(O, D) : aberto(O, I, D); return O;
}

/* monoposto de motor atrás */
function aberto(O, I, D){
  const E = I.era, lata = E <= 3 ? M.ALU : M.CARB;
  /* antepara onde o bico encaixa: chapa, pinos, cilindros de freio e a caixa da direção */
  { const r = secao(D.sec, 3, 9, 6), x = D.xB - .012, R = []; for(let i = r.length - 1; i > 0; i--) R.push([x, -r[i][0] * .985, r[i][1]]); for(const p of r) R.push([x, p[0] * .985, p[1]]); const s = []; tampaFina(s, R, false, 10); O.add(s, lata); const [zb, , zt, wb, wm] = D.sec, zm = (zb + zt) / 2, h = zt - zb, w = Math.max(wb, wm);
    O.add(tubo(R.map(p => [x + .004, p[1] * .97, mist(zm, p[2], .97)]), .006, 5, { fecha: true }), M.PRETO); for(const [y, z] of [[.72, .30], [.72, -.30]]) O.add(dois(barra([x, w * y, zm + h * z], [x + .045, w * y, zm + h * z], .011, 8)), M.ACO); if(h > .16){ for(const y of [-.05, 0, .05]) O.add(barra([x, y, zm + h * .10], [x + .10, y, zm + h * .10], .014, 8), M.ALU); O.add(caixa(x + .02, 0, zm - h * .20, .04, w * .9, h * .22, .01), M.PRETO); } }
  O.corte = O.m.length; /* daqui em diante só aparece sem a tampa ou sem uma lateral */ if(!D.abre || D.vista) return;
  /* a parede de trás da célula, com o tanque de óleo */
  const { x0, x1, wb, zb } = D, zt = D.zt || .56; O.add(casco([[x0 + .20, .07, .28, zb, wb, wb * 1.03, wb * .8, 6, 5], [x0 + .01, .07, .28, zb - .02, wb * .97, wb, wb * .75, 6, 5]], .4, { nx: 10 }), lata); if(E >= 4) O.add(barra([x0 - .005, wb * .62, .12], [x0 - .005, wb * .62, Math.min(zb - .08, .42)], .055, 14), M.ALU);
  const tipo = D.motor || 'v10', folga = x0 - .03 - x1; let xf;
  if(tipo === 'el'){ O.add(caixa((x0 + x1) / 2 + .06, 0, .27, folga * .82, .44, .36, .03, 2), M.PRETO); O.add(caixa((x0 + x1) / 2 + .06, 0, .455, folga * .70, .30, .02, .008), M.ALU); O.add(barra([x1 + .16, -.17, .24], [x1 + .16, .17, .24], .11, 20), M.ALU); for(const s of [1, -1]) O.add(tubo(caminho([[x0 - .06, s * .12, .47], [x0 - .22, s * .16, .52], [x1 + .16, s * .14, .36]], 12), .016, 8), M.OURO); xf = x1 + .05; }
  else xf = motor(O, x0 - .03, tipo, E <= 3 ? .19 : .155, zt, { cor: D.cor, velho: E <= 4 });
  /* do motor ao câmbio */
  if(xf - x1 > .03) O.add(casco([[xf + .005, .09, .24, .40, .15, .17, .11, 4, 3], [mist(xf, x1, .35), .10, .24, .37, .13, .145, .09, 3.4, 3], [x1 - .06, .13, .25, .37, .095, .105, .07, 3, 3]], .5, { nx: 12 }), M.MAGN); for(const s of [1, -1]) O.add(tubo(caminho([[x0 - .02, s * .10, zb - .10], [mist(x0, x1, .4), s * .21, .40], [x1, s * .13, .36]], 10), .012, 7), E <= 3 ? M.ACO : M.CARB);
  /* radiadores nas laterais: colmeia entre dois tanques de alumínio, inclinada como nos carros de verdade */
  if(D.pod){ const { x, y0, y1, z0, z1 } = D.pod, ym = (y0 + y1) / 2, zm = (z0 + z1) / 2, L = y1 - y0; O.add(dois(gira(caixa(x, ym, zm, .055, L * 1.02, (z1 - z0) * .92, .006, 1), 'z', 26, [x, ym, zm])), M.RAD); for(const e of [-1, 1]) O.add(dois(gira(caixa(x, ym + e * L * .52, zm, .065, .032, (z1 - z0) * .96, .012), 'z', 26, [x, ym, zm])), M.ALU); for(const e of [-1, 1]) O.add(dois(gira(caixa(x, ym, zm + e * (z1 - z0) * .465, .062, L * 1.04, .012, .004, 1), 'z', 26, [x, ym, zm])), M.ALU); O.add(dois(tubo(caminho([[x - .08, y1 - .05, z1 - .04], [x - .30, mist(y0, y1, .5), z1 - .03], [x0 - .08, .18, .30]], 12), .021, 9)), M.ALU); O.add(dois(tubo(caminho([[x - .04, y0 + .03, z0 + .05], [x - .30, y0 + .02, z0 + .05], [x0 - .10, .17, .13]], 12), .019, 9)), M.BORR); O.add(dois(caixa(x - .26, y0 + .06, z0 + .10, .22, .10, .15, .02)), M.PRETO); O.add(dois(caixa(x - .26, y0 + .06, z0 + .182, .16, .07, .012, .004)), M.ALU); }
}

/* carro de carroceria: vigas de batida, radiador, tanque, silenciador e as barras das portas */
function fechado(O, D){
  const { F, h, zF, zT, zL, s0, xl0, xl1, xa0, xa1, wB } = D, cup = D.cup, viga = cup ? M.ACO : M.ALU, zv = lim((s0 + zF) / 2, .28, .46), xv = F - .15;
  if(cup) for(const z of [zv - .09, zv + .09]) O.add(tubo(caminho([[xa1 - .02, h * .62, z], [xv - .06, h * .55, z], [xv, h * .30, z], [xv, -h * .30, z], [xv - .06, -h * .55, z], [xa1 - .02, -h * .62, z]], 20), .022, 8), viga); else O.add(tubo(caminho([[xv - .13, h * .66, zv], [xv - .03, h * .40, zv], [xv, 0, zv], [xv - .03, -h * .40, zv], [xv - .13, -h * .66, zv]], 18), [.026, .055], 10), viga);
  O.add(dois(barra([xa1 - .10, h * .42, zv], [xv - .04, h * .42, zv], [.032, .042], 8)), cup ? M.ACO : M.PRETO); { const x = Math.min(xa1 + .10, xv - .12), zr = lim(zF - .06, .40, .62), al = zr - s0 - .05, zm = s0 + .05 + al / 2; O.add(gira(caixa(x, 0, zm, .055, h * 1.02, al, .006, 1), 'y', 10, [x, 0, zm]), M.RAD); for(const s of [1, -1]) O.add(gira(caixa(x, s * h * .54, zm, .07, .06, al * 1.02, .014), 'y', 10, [x, 0, zm]), M.ALU); O.add(gira(caixa(x, 0, zm + al / 2, .075, h * 1.06, .025, .008), 'y', 10, [x, 0, zm]), M.PRETO); O.add(dois(tubo(caminho([[xv - .06, h * .60, zv - .06], [xa1 + .02, h * .66, zv - .08], [D.xF + .10, h * .58, .34]], 10), .042, 10)), M.PRETO); if(D.proto){ O.add(casco([[xv - .02, .14, .24, .34, .12, .14, .09, 4, 4], [xa1 - .02, .11, .27, .44, .20, .23, .16, 4, 4]], .5, { nx: 12 }), M.CARB); } }
  /* atrás */
  { const xt = -F + .13, z = lim(zT - .16, .30, .46); O.add(tubo(caminho([[xa0 + .02, h * .60, z], [xt + .05, h * .52, z], [xt, 0, z], [xt + .05, -h * .52, z], [xa0 + .02, -h * .60, z]], 18), cup ? .022 : [.024, .048], 8), viga); if(D.tras){ O.add(caixa(xa0 - .02, 0, .30, .30, .36, .26, .03), M.MAGN); for(const s of [1, -1]){ O.add(caixa(xa0 - .02, s * .30, .33, .28, .22, .15, .02), M.ALU); O.add(barra([xt + .14, s * .10, .24], [xt + .14, s * .46, .24], .070, 14), M.ESCAPE); } } else { O.add(caixa(mist(xa0, xt, .30), 0, .38, Math.max(.14, (xa0 - xt) * .6), h * .86, .26, .03), M.PRETO); O.add(barra([xt + .13, -h * .34, .22], [xt + .13, h * .34, .22], .072, 16), M.ESCAPE); O.add(tubo(caminho([[xt + .13, h * .34, .22], [xt + .20, h * .46, .24], [xa0 + .05, h * .44, .20]], 9), .030, 9), M.ESCAPE); } }
  /* soleira e barras das portas */
  O.add(dois(barra([xl0 - .02, h * .80, s0 + .075], [xl1 + .02, h * .80, s0 + .075], [.048, .040], 8)), cup ? M.ACO : M.PRETO); const y = Math.min(h * .80, wB), a = xl0 + .06, b = xl1 - .06;
  if(D.proto){ O.add(dois(caixa((a + b) / 2 + .15, .46, (s0 + zL) / 2, (b - a) * .85, .035, zL - s0 - .04, .01)), M.CARB); const xr = b - .34, zm = (s0 + zL) / 2 + .02; O.add(dois(gira(caixa(xr, .64, zm, .06, .34, (zL - s0) * .74, .006, 1), 'z', 30, [xr, .64, zm])), M.RAD); O.add(dois(gira(caixa(xr - .30, .62, zm, .09, .26, (zL - s0) * .60, .012), 'z', 20, [xr - .30, .62, zm])), M.ALU); O.add(dois(tubo(caminho([[xr - .06, .72, zm + .12], [xr - .35, .60, zm + .16], [a - .02, .40, .40]], 12), .032, 9)), M.ALU); return; }
  if(cup){ for(let i = 0; i < 4; i++){ const z = mist(s0 + .20, zL - .06, i / 3); O.add(dois(tubo(caminho([[b + .02, y * .96, z], [mist(a, b, .75), y * 1.05, z], [mist(a, b, .25), y * 1.05, z], [a - .02, y * .96, z]], 12), .021, 8)), M.ACO); } for(const t of [.25, .5, .75]) O.add(dois(barra([mist(a, b, t), y * 1.045, s0 + .18], [mist(a, b, t), y * 1.045, zL - .05], .016, 7)), M.ACO); }
  else { const r = .020; O.add(dois(barra([a, y * .98, zL - .05], [b, y * .98, s0 + .16], r, 8)), M.ACO); O.add(dois(barra([a, y * .98, s0 + .16], [b, y * .98, zL - .05], r, 8)), M.ACO); O.add(dois(barra([a, y * .98, zL - .04], [b, y * .98, zL - .04], r * .8, 8)), M.ACO); }
}

/* motor na frente do piloto: radiador no lugar da grade e o motor sob o capô */
function dianteiro(O, D){
  const { xB, x0, w, zc, linha } = D, zm = .48; O.add(caixa(xB + .015, 0, zm, .05, w * 1.45, .40, .02, 1), M.RAD); for(const s of [1, -1]) O.add(caixa(xB + .015, s * w * .76, zm, .06, .03, .42, .01), M.ALU); O.add(caixa(xB + .015, 0, zm + .21, .07, w * 1.5, .035, .012), M.ALU); for(const s of [1, -1]) for(const z of [.30, .56]) O.add(barra([x0 - .06, s * w * .82, z], [xB - .02, s * w * .74, z], .017, 7), M.PRETO);
  O.corte = O.m.length; motor(O, Math.min(xB - .10, x0 + (xB - x0) * .92), linha ? 'i4' : 'v8', .33, zc + .20, { velho: true });
}
