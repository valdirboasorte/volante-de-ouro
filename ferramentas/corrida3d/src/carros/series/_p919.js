/* Porsche 919 Hybrid (2014 a 2017): as pinturas de cada ano, tiradas de fotos (Wikimedia Commons) medidas sobre o corpo.
   v: 14 branco e cinza · 15 branco (o ano todo), 'r' vermelho e 'k' preto (nº 17 e 18 em Le Mans) · 16 preto e branco · 17 branco com vermelho e preto */
import { K, W, E, D, t, bloco, ret, chapa, banho, miAsa, pilotos, hy, wecLogo, mobil } from './_p1.js';
import { bibendum } from './_wectraco.js';
const RD = '#d3202a', PK = '#141518', PW = '#f1f1ef', CZ = '#54575c';
const dmg = (p, c, d, v, l, cor, op) => t(p, 'DMG MORI', c, d, v, l, cor, { h: l * .125, peso: 900, ...op });
const chop = (p, c, d, v, l, cor, op) => t(p, 'CHOPARD', c, d, v, l, cor, { peso: 700, ...op });
const escudo = (p, d) => p.solto('topo', d, 0, { um: 1 }, g => { g.fillStyle = '#c9a24a'; g.beginPath(); g.moveTo(-.024, -.016); g.quadraticCurveTo(0, -.022, .024, -.016); g.quadraticCurveTo(.026, .006, 0, .020); g.quadraticCurveTo(-.026, .006, -.024, -.016); g.fill(); g.fillStyle = '#b3202a'; g.fillRect(-.018, -.010, .015, .009); g.fillRect(.003, .000, .012, .009); g.fillStyle = '#17181b'; g.fillRect(.003, -.010, .012, .008); });
/* "PORSCHE INTELLIGENT PERFORMANCE": as três linhas começam do lado da frente nos dois lados */
const pip = (p, d, z, cor, e = 1) => { for(const o of [E, D]) p.solto('lado', d, z, o, g => ['PORSCHE', 'INTELLIGENT', 'PERFORMANCE'].forEach((s, i) => { const l = [.52, .75, .84][i] * e, x = (o.so === 'E' ? 1 : -1) * (-.42 * e + l / 2 + i * .012); g.save(); g.translate(x, (i - 1) * .066 * e); p._texto(g, s, l, { h: .050 * e, cor, larg: 'expanded', peso: 600 }); g.restore(); })); };
const etiqueta = (p, c, d, v, l, cor, op) => p.solto(c, d, v, { ...op }, g => { g.strokeStyle = cor; g.lineWidth = l * .016; g.strokeRect(-l / 2, -l * .11, l, l * .22); g.save(); g.translate(l * .08, 0); p._logo(g, 'michelin', l * .74, { cor }); g.restore(); });

export function p919(p, o){
  const v = o.v, c = o.c || '', b16 = v === 16, b17 = v === 17, C = b16 || c === 'k' ? PK : c === 'r' ? RD : PW, S = v === 14 ? CZ : c ? PW : PK, tx = C === PW ? '#17181b' : W, esc = C !== PW;
  banho(p, C); p.base(b16 ? '#26282c' : C, 'intE', 'intD');
  const faixaBico = [[-1.1, .262], [-.90, .262], [-.484, .238], [-.203, .262], [-.06, .285], [-.06, .335], [-.20, .322], [-.42, .322], [-.70, .350], [-.90, .375], [-1.1, .375]];
  if(b16){
    /* 2016: bico e para-lamas pretos, duas faixas brancas e a lateral toda branca */
    p.lado(PW, [[-.41, 0], [-.41, .208], [-.525, .500], [-.50, .553], [-.385, .650], [-.117, .699], [.18, .702], [.33, .690], [.47, .640], [.62, .560], [.70, .514], [1.5, .516], [2.02, .512], [2.07, .560], [2.18, .660], [2.32, .705], [2.72, .735], [3.13, .672], [3.8, .60], [3.8, 0]]);
    p.topo(PW, faixaBico).topo(PW, [[-.07, .280], [.02, .235], [.16, .325], [.32, .405], [.56, .42], [.50, .49], [.20, .49], [0, .41], [-.07, .338]]).frente(PW, [[.262, 0], [.262, .32], [.375, .32], [.375, 0]]).topo('#2b2d31', [[.55, .46], [2.0, .50], [2.0, .89], [.75, .89]]);
    /* cabine: teto branco na frente e a faixa que desce em diagonal até o motor */
    p.topo(PW, [[.52, 0], [.56, .30], [.66, .345], [.90, .345], [1.12, .30], [1.17, 0]]).lado(PW, [[.70, .84], [.86, .905], [1.08, 1.0], [1.20, 1.0], [1.42, .935], [1.62, .80], [1.82, .655], [1.98, .60], [2.16, .60], [1.95, .705], [1.72, .84], [1.52, .935], [1.30, .985], [.9, 1.0], [.6, .93]]);
    p.topo('#3a3c41', [[2.05, 0], [2.05, .30], [2.32, .30], [2.32, 0]]).topo('#6b6e73', [[2.62, 0], [2.62, .60], [2.82, .60], [2.82, 0]]).topo('#a5a8ab', [[3.30, .16], [3.30, .55], [3.48, .55], [3.48, .16]]);
    p.pol('cab', PK, [[1.8, .2], [1.8, 1.1], [3.8, 1.1], [3.8, .2]]).pol('cab', PW, [[1.80, .67], [1.98, .60], [2.16, .60], [1.95, .705], [1.80, .79]]);
  } else if(b17){
    /* 2017: branco em cima, a linha vermelha contornando e o preto embaixo */
    p.topo(RD, [[-1.1, 0], [-1.1, .57], [-.835, .54], [-.800, .30], [-.840, 0]]).topo(PK, [[-1.1, 0], [-1.1, .57], [-.865, .54], [-.845, .30], [-.880, 0]]).frente(RD, [[0, .32], [.30, .345], [.55, .37], [.55, .30], [0, .28]]).frente(PK, [[0, 0], [0, .300], [.30, .318], [.55, .335], [.55, 0]]);
    p.topo(RD, [[-1.1, .52], [-.72, .52], [-.50, .54], [-.30, .60], [-.12, .72], [.05, .84], [.22, 1], [-1.1, 1]]).topo(PK, [[-1.1, .55], [-.70, .555], [-.55, .60], [-.46, .72], [-.42, 1], [-1.1, 1]]).frente(RD, [[.52, .30], [.52, .69], [1, .69], [1, .30]]).frente(PK, [[.55, 0], [.55, .610], [.62, .655], [.80, .650], [1, .60], [1, 0]]);
    p.lado(RD, [[-1.1, 0], [-1.1, .8], [.02, .8], [.10, .712], [-.12, .690], [-.20, 0]]).lado(PK, [[-1.1, 0], [-1.1, .70], [-.62, .665], [-.45, .648], [-.33, .60], [-.30, 0]]).pol('int', RD, [[-1, .2], [-.80, .50], [-.68, .62], [-.55, .66], [-.40, .66], [-.66, .47], [-.80, .2]]);
    p.lado(RD, [[1.10, .1], [1.10, .33], [1.35, .285], [1.75, .275], [2.05, .30], [2.30, .40], [2.52, .56], [2.62, .69], [2.75, .7], [2.75, .1]]).lado(PK, [[1.02, .1], [1.02, .47], [1.12, .45], [1.22, .33], [1.45, .250], [1.80, .235], [2.10, .262], [2.34, .36], [2.50, .48], [2.75, .60], [2.75, .1]]);
    p.lado(RD, [[3.12, .8], [3.22, .60], [3.24, .1], [3.8, .1], [3.8, .8]]).lado(PK, [[3.20, .8], [3.30, .58], [3.30, .1], [3.8, .1], [3.8, .8]]);
    p.pol('cab', PW, [[1.8, .2], [1.8, 1.1], [3.0, 1.1], [3.0, .2]]);
    p.topo(RD, [[3.10, .90], [3.00, .62], [3.02, .50], [3.22, .34], [3.26, 0], [3.8, 0], [3.8, .95]]).topo(PK, [[3.22, .95], [3.12, .62], [3.14, .52], [3.34, .36], [3.38, 0], [3.8, 0], [3.8, .95]]).pol('int', RD, [[2.95, .2], [2.95, .8], [3.8, .8], [3.8, .2]]).pol('int', PK, [[3.08, .2], [3.08, .8], [3.8, .8], [3.8, .2]]);
    p.topo(RD, [[.52, 0], [.54, .30], [.60, .36], [.655, .345], [.615, .28], [.590, 0]]);
  } else {
    /* 2014 e 2015: a ponta do bico na outra cor, com as duas faixas, e os blocos atravessando os para-lamas */
    p.topo(S, [[-1.1, 0], [-1.1, .56], [-.835, .54], [-.812, .30], [-.830, 0]]).frente(S, [[0, 0], [0, .325], [.30, .325], [.54, .34], [.54, 0]]).topo(C, [[-1.1, .262], [-.80, .262], [-.80, .375], [-1.1, .375]]).frente(C, [[.262, 0], [.262, .35], [.375, .35], [.375, 0]]);
    p.topo(S, [[-.615, 0], [-.615, .195], [-.50, .235], [-.50, 0]]); for(const [a, b2, y0, y1] of [[-.70, -.24, .575, .665], [-.24, -.02, .575, .635]]) p.topo(S, [[a, y0], [a, y1], [b2, y1], [b2, y0]]);
    if(c === 'r' || c === 'k'){ p.topo(S, [[-.77, .15], [-.62, .105], [-.62, .195], [-.44, .275], [-.20, .345], [0, .37], [0, .30], [-.20, .285], [-.44, .205], [-.50, 0], [-.60, 0]]).topo(S, [[-.62, .72], [-.62, .76], [-.02, .84], [-.02, .80]]); p.lado(S, [[-1.1, 0], [-1.1, .45], [-.70, .40], [-.63, .30], [-.60, 0]]).lado(C, [[-.745, .1], [-.80, .45], [-.76, .45], [-.70, .1]]).frente(S, [[.54, 0], [.54, .37], [.88, .37], [.90, 0]]); }
    else { p.pol('int', S, [[-.05, .2], [-.05, .8], [.15, .8], [.15, .2]]).topo(S, [[.10, .55], [.10, .80], [.02, .80], [.02, .55]]); p.topo(S, [[.88, .47], [.88, .9], [1.02, .9], [1.02, .47]]).topo(S, [[1.38, .47], [1.38, .9], [1.46, .9], [1.46, .47]]); }
    const S2 = c === 'r' ? '#a5131c' : c === 'k' ? '#3a3c41' : '#a9acb0';
    p.topo(S2, [[2.10, 0], [2.10, .32], [2.34, .32], [2.34, 0]]).topo(S2, [[2.70, .30], [2.70, .60], [2.86, .60], [2.86, .30]]).pol('int', S2, [[2.02, .3], [2.02, .7], [2.15, .7], [2.15, .3]]); if(v === 15) p.topo(S, [[.52, .05], [.52, .33], [.72, .34], [.72, .05]]).topo(S2, [[.80, 0], [.80, .33], [1.30, .33], [1.30, 0]]);
    else p.topo(S, [[.62, .10], [.62, .34], [.70, .34], [.70, .10]]).topo(S2, [[.98, 0], [.98, .33], [1.16, .33], [1.16, 0]]);
  }
  /* a coluna preta em volta da janela, e o vidro de trás */
  p.lado(PK, [[.60, .70], [.66, .82], [.80, .888], [1.05, .900], [1.28, .885], [1.46, .826], [1.60, .72], [1.66, .60], [1.60, .565], [.70, .565], [.56, .60]]);
  /* bico: escudo, número, prova, DMG MORI */
  const n17 = b17 || b16; escudo(p, -.872);
  p.solto('topo', -.682, 0, { um: 1 }, g => { const l = p.num.length > 1 ? .235 : .195; ret(g, c === 'r' ? RD : '#d3202a', 0, 0, l, .125); p._texto(g, p.num, p.num.length > 1 ? .165 : 0, { h: .092, cor: W, f: 'helv', peso: 800 }); });
  if(p.lm) p.solto('topo', -.585, 0, { um: 1 }, g => { ret(g, '#1c3f94', 0, 0, .27, .048); p._texto(g, '24h LE MANS', .22, { h: .026, cor: W, f: 'helv', peso: 800 }); });
  p.solto('topo', -.525, 0, { um: 1 }, g => { if(!b17) ret(g, W, 0, 0, .27, .056); p._logo(g, 'wec', .125, { cor: '#17305f' }); });
  const cd = b16 || esc ? W : '#17181b'; dmg(p, 'topo', -.425, 0, .40, cd, { um: 1, h: .040 });
  const papel = b16 ? '#17181b' : tx, yb = .312;
  for(const s of [1, -1]){ const y = yb * s, op = {}; if(s > 0) p.solto('topo', -.700, y, op, g => { ret(g, W, 0, 0, .125, .078); g.strokeStyle = RD; g.lineWidth = .006; g.strokeRect(-.057, -.034, .114, .068); p._texto(g, 'P1', .088, { h: .050, cor: RD, f: 'helv', peso: 700 }); }); else p.solto('topo', -.700, y, op, g => { ret(g, b17 || c === 'r' ? W : RD, 0, 0, .125, .078); p._texto(g, 'HY', .094, { h: .058, cor: b17 || c === 'r' ? RD : W, peso: 800 }); }); }
  for(const s of [1, -1]){ const f = b17 ? -.872 : -.785, q = b17 ? W : papel, o2 = {}; mobil(p, 'topo', f, yb * s, .11, q, o2); etiqueta(p, 'topo', f - .032, yb * s, .11, q, o2); if(!b17) chop(p, 'topo', f - .062, yb * s, .10, q, o2); }
  /* para-lama da frente */
  const fl = b16 || b17 ? W : c ? W : '#17181b';
  if(b17){ chop(p, 'lado', -.66, .300, .14, W); dmg(p, 'lado', -.60, .235, .16, W); bibendum(p, -.470, .400, .17); }
  else { p.logo('schaeffler', 'lado', b16 ? -.625 : -.52, b16 ? .300 : .450, .15, { cor: fl }); dmg(p, 'lado', -.66, .235, .16, c ? '#17181b' : fl); bibendum(p, -.445, b16 ? .420 : .30, .15, c || v === 14 ? {} : {}); }
  bloco(p, 'int', -.05, .565, [['PORSCHE', 0, -.018, .19, { cor: b16 ? W : c ? W : v === 14 ? '#17181b' : '#8a2a35', peso: 600 }], ['919 hybrid', .01, .022, .17, { cor: b16 ? W : c ? W : v === 14 ? '#17181b' : '#8a2a35', it: 1, larg: 'normal', peso: 500 }]]);
  p.solto('topo', -.47, .735, {}, g => { ['#17181b', '#d3202a', '#f2c21a'].forEach((q, i) => ret(g, q, 0, -.018 + i * .018, .085, .018)); });
  /* número e papelada da lateral */
  p.pol('lam', C, [[.5, 0], [2, 0], [2, .6], [.5, .6]]); if(b16) p.pol('lam', PW, [[.5, 0], [2, 0], [2, .6], [.5, .6]]); if(b17) p.pol('lam', PK, [[1.10, 0], [2, 0], [2, .6], [1.10, .6]]);
  chapa(p, { n: [.755, .300], alt: .27, larg: .34, fundo: RD, p1: [.485, .430], p1c: 'lado' }); p.solto('lam', .985, .32, {}, g => { for(const [y, q] of [[-.06, '#c9b06a'], [0, '#c9b06a'], [.06, '#c9b06a']]){ g.fillStyle = q; g.beginPath(); g.arc(0, y, .014, 0, 7); g.fill(); } });
  const lt = b16 || C === PW ? '#17181b' : W;
  if(c) p.solto('lado', 1.27, .470, {}, g => { ret(g, W, 0, 0, .21, .066); p._logo(g, 'wec', .145, { cor: '#17305f' }); }); else wecLogo(p, 'lado', b17 ? 1.46 : 1.28, b17 ? .482 : .468, .17, '#17305f');
  if(b17){ pip(p, 1.94, .418, lt, .72); p.logo('schaeffler', 'lado', 2.17, .575, .30, { cor: lt }); } else pip(p, 2.02, .385, lt, .92);
  /* traseira */
  const tr = b17 ? W : lt; mobil(p, 'lado', 3.50, .535, .19, tr); bibendum(p, 3.50, .36, .17, b17 || c ? {} : { cor: '#e9e9e6' }); etiqueta(p, 'int', 3.36, .47, .32, b17 || esc ? W : '#17181b'); if(b16 || b17) dmg(p, 'topo', b17 ? 3.42 : 3.05, .66, .18, b17 ? W : '#b9bcc0');
  /* barbatana */
  const F = b16 || c === 'k' ? PK : C; p.pol('barb', F, [[1, 0], [4, 0], [4, 1.3], [1, 1.3]]); if(b17) p.pol('barb', RD, [[3.26, 0], [3.26, 1.3], [3.8, 1.3], [3.8, 0]]);
  else if(b16) for(const [a, d2, q] of [[1.5, 1.93, '#34363a'], [3.02, 3.20, '#4a4c50'], [3.20, 3.33, '#7d7c74'], [3.33, 3.8, '#8d8a80']]) p.pol('barb', q, [[a, 0], [a, 1.3], [d2, 1.3], [d2, 0]]); else if(v === 14) p.pol('barb', '#b4b7ba', [[1.5, 0], [1.5, 1.3], [1.86, 1.3], [1.86, 0]]);
  hy(p, 'barb', 2.03, .985, .112, c === 'r' ? { fundo: RD } : {});
  if(v === 14){ dmg(p, 'barb', 2.62, .930, .94, '#17181b', { h: .105 }); t(p, '919 hybrid', 'barb', 2.72, 1.016, .40, RD, { it: 1, larg: 'normal', peso: 500 }); }
  else { p.logo('porsche', 'barb', 2.62, 1.006, .90, { cor: c === 'r' ? W : '#e0392c' }); if(c === 'r') p.pol('barb', PW, [[2.18, .855], [2.18, .955], [3.06, .955], [3.06, .855]]); dmg(p, 'barb', 2.62, .905, .84, b16 || c === 'k' ? W : '#17181b', { h: .088 }); }
  /* tomada do teto, para-brisa e placas */
  const cT = b16 || b17 ? PK : c === 'r' ? RD : v === 15 && !c ? '#8f9297' : C; p.pol('tom', b17 ? PW : cT, [[.7, .8], [2, .8], [2, 1.2], [.7, 1.2]]); mobil(p, 'tom', 1.0, .996, .20, b17 || cT === PW || cT === '#8f9297' ? '#17181b' : W);
  if(v !== 14) p.logo('porsche', 'topo', .625, 0, .46, { cor: '#e0392c', um: 1 }); t(p, '919 hybrid', 'lado', 1.14, .918, .16, b16 || C === PW ? RD : W, { it: 1, larg: 'normal', peso: 500 });
  p.base(PK, 'pleE', 'pleD'); chop(p, 'ple', 3.495, 1.005, .20, W); t(p, 'OFFICIAL TIMING PARTNER', 'ple', 3.495, .975, .19, W, { h: .010 }); p.logo('adidas', 'ple', 3.495, .885, .16, { cor: W }); if(v === 14) p.logo('schaeffler', 'ple', 3.495, .77, .19, { cor: W });
  p.pol('sai', '#17181b', [[-1.2, 0], [1, 0], [1, .5], [-1.2, .5]]); pilotos(p, 1.18, .572, W); miAsa(p);
}
const L = (c1, c2, o, aro = '#15161a') => ({ c: [c1, PK, c2], aro, f: p => p919(p, o) });
export const P919 = { p919a: L(PW, CZ, { v: 14 }, '#b9bdc2'), p919b: L(PW, RD, { v: 15 }), p919r: L(RD, PW, { v: 15, c: 'r' }), p919k: L(PK, PW, { v: 15, c: 'k' }), p919c: L(PK, PW, { v: 16 }), p919d: L(PW, RD, { v: 17 }) };
