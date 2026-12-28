/* Europa: a Asa de Silverstone, o touro da Áustria e as bandeiras do Senna em Ímola */
import { ferramentas } from './util.js';
/* ── Silverstone: o prédio dos boxes de 2011, com o telhado de lâminas brancas ── */
export function silverstone(C, H){
  const U = ferramentas(C, H), { K } = U, B = C.cen.boxes; if(!B || C.ano < 2011) return; const l = B.lado, s0 = B.ini - 14, s1 = B.fim + 16, n = 6, d = B.d0, u = f => { const q = f * n; return q >= n ? 1 : q - Math.floor(q); };
  U.beira(s0, s1, l, d, () => [[2.2, 8.3], [2.2, 15.4]], '#aebac2', K.VIDRO, { uma: 1 }); U.beira(s0, s1, l, d, () => [[-1.6, 8.32], [2.3, 8.32]], '#dfe2e4', K.LISO, { passo: 12 });
  U.beira(s0, s1, l, d, () => [[31, 0], [31, 17]], '#dfe3e6', K.CHAPA, { uma: 1 }); U.beira(s0, s1, l, d, () => [[15, 8.2], [31, 8.2]], '#dfe3e6', K.CHAPA, { passo: 14 });
  /* as lâminas: cada uma sobe até uma ponta que avança sobre os boxes */
  U.beira(s0, s1, l, d, f => [[-2.5 - 9.5 * u(f), 15.6 + 9 * u(f)], [6, 16.4 + 6.6 * u(f)], [20, 17.4 + 2 * u(f)], [32, 16.8]], '#f1f3f4', K.LISO, { passo: 4, baixo: '#cfd4d8' }); U.beira(s0, s1, l, d, f => [[-2.5 - 9.5 * u(f), 14.9 + 9 * u(f)], [-2.5 - 9.5 * u(f), 15.6 + 9 * u(f)]], '#c9ced2', K.METAL, { passo: 4 });
  for(let k = 0; k < n; k++){ const s = s0 + (s1 - s0) * (k + .94) / n, m = U.margem(s, l, 0), i = m.i, h = U.T.hd[i], p = q => [U.T.X[i] - Math.sin(h) * (d + q) * l, U.T.Y[i] + Math.cos(h) * (d + q) * l], F = U.no(...p(-1), h, U.T.z[i] + U.T.base); for(const e of [-1, 1]) C.b(F).cano(F.p(e * 3, 8.3, 0), F.p(0, 22, l * -5), .22, '#eceef0', K.METAL, 6, true); }
  { const i = U.margem((s0 + s1) / 2, l, 0).i, h = U.T.hd[i], F = U.no(U.T.X[i] - Math.sin(h) * (d + 2.1) * l, U.T.Y[i] + Math.cos(h) * (d + 2.1) * l, h, U.T.z[i] + U.T.base); U.letreiro(C.b(F), F, 0, 0, 9.1, 22, 'SILVERSTONE', '#8f9ba3', '#ffffff', 0, -l); }
}
/* ── Áustria: o touro de aço que salta por dentro do arco, no meio do circuito ── */
export function austria(C, H){
  const U = ferramentas(C, H), { K } = U; if(C.ano < 2012) return; const [x, y] = U.afasta(8, -78, 10.6), hd = -.35, F = U.no(x, y, hd), z = F.y, b = C.b(F), e = 1.18, P = (a, l, h) => { const q = F.p(a * e, h * e, l * e); return [q[0], -q[2], q[1]]; }, W = (a, l, h) => F.p(a * e, h * e, l * e), cor = '#7a3f24', cano = (p, q, r, c = cor) => b.cano(W(...p), W(...q), r * e, c, K.TIJOLO, 8, true); U.tira([x, y, 14]);
  b.caixa(F, -9, 9, -5, .8, -5, 5, '#b9b5ab', K.CONC);
  U.corpo(b, [[-5.3, 6.1, .5, .6], [-4.9, 6.2, 1.15, 1.45], [-3.6, 6.8, 1.35, 1.75], [-1.6, 7.7, 1.2, 1.6], [.6, 8.9, 1.45, 2.0], [2.2, 9.9, 1.55, 2.3], [3.3, 10.4, 1.2, 1.85], [4.3, 10.2, .9, 1.3], [5.3, 9.6, .75, .95], [6.3, 8.8, .5, .6], [6.7, 8.4, .1, .15]].map(([a, h, r, q]) => ({ p: P(a, 0, h), r: [r * e, q * e] })), hd, (i, k) => (i + k) % 2 ? '#7a3f24' : '#86492b', K.TIJOLO, 12);
  for(const s of [-1, 1]){ cano([-4.4, s * .9, 5.6], [-5.9, s * 1.05, 3.2], .62); cano([-5.9, s * 1.05, 3.2], [-7.0, s * 1.0, 1.9], .36); cano([-7.0, s * 1.0, 1.9], [-6.4, s * 1.0, .8], .3); cano([1.9, s * .95, 8.6], [3.9, s * 1.1, 7.2], .5); cano([3.9, s * 1.1, 7.2], [3.2, s * 1.05, 5.5], .3); cano([3.2, s * 1.05, 5.5], [3.7, s * 1.05, 4.9], .26); cano([4.9, s * .5, 10.5], [5.0, s * 1.7, 10.9], .22, '#d9d3c4'); cano([5.0, s * 1.7, 10.9], [5.5, s * 2.0, 12.0], .14, '#d9d3c4'); }
  cano([-5.2, 0, 6.5], [-6.6, .2, 8.4], .16); cano([-6.6, .2, 8.4], [-8.0, .3, 7.9], .12); cano([-8, .3, 7.9], [-8.6, .3, 7], .22);
  /* o arco */ U.aro(b, [F.x, F.y + 7.2, F.z], hd + Math.PI / 2, 10.6, .62, '#d2d5d8', K.METAL, 56); U.aro(b, [F.x, F.y + 7.2, F.z], hd + Math.PI / 2, 9.7, .2, '#b9985a', K.METAL, 56);
}
/* ── Ímola: as bandeiras do Brasil que a torcida deixa na cerca da Tamburello ── */
export function imola(C, H){
  const U = ferramentas(C, H), { K } = U; if(C.ano >= 1995) for(let k = 0; k < 7; k++){ const m = U.margem(742 + k * 9, -1, 1.2); U.bandeira(m.x, m.y, 4.6, k % 3 === 1 ? ['#1f8a3b', '#f4d21f', '#1f8a3b'] : k % 3 === 2 ? ['#f4d21f', '#f4d21f', '#1f8a3b'] : ['#1f8a3b', '#f4d21f', '#2a4fa0'], { L: 2.6, r: .04, hd: m.hd }); }
}
