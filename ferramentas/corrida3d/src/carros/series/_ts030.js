/* Toyota TS030 Hybrid (2012 e 2013): azul com os painéis brancos e o filete vermelho e cinza. Medidas tiradas das fotos do nº 7 em Paris, Chicago e Fuji e do nº 8 em Silverstone. */
import { K, W, risco, bloco, ret, chapa, banho, miCanto, miAsa } from './_p1.js';
const AZ = '#1b2f9e', VM = '#cc2027', BR = '#f3f3f1', CZ = '#8a8c89', TX = '#17181b', AM = '#1b2f7e', CB = '#17181a';
/* o filete: vermelho por fora e cinza por dentro, correndo junto da beira do painel branco */
const filete = (p, c, L, dy, l = .013) => { risco(p, c, VM, L.map(([d, v]) => [d, v + dy * .8]), l); risco(p, c, CZ, L.map(([d, v]) => [d, v + dy * 2.0]), l * .7); };
const raios = (p, c, L) => { for(const [a, b] of L) p.pol(c, 'rgba(120,175,255,.55)', [a, b], { linha: .006 }); };
const tyHy = (p, c, d, v, l, op = {}, c2 = AM) => bloco(p, c, d, v, [['TOYOTA', -l * .26, 0, l * .46, { cor: VM, peso: 700 }], ['HYBRID', l * .25, 0, l * .46, { cor: c2, peso: 800 }]], op);
function ts030(p){
  const n = p.num, novo = p.t13; banho(p, AZ); p.base(BR, 'intE', 'intD');
  /* para-lama da frente: branco em cima, azul por fora e por dentro */
  p.topo(BR, [[-.752, .30], [-.752, .56], [-.670, .590], [-.602, .615], [-.558, .674], [-.512, .755], [-.415, .838], [-.287, .876], [-.058, .908], [.30, .918], [.62, .905], [.80, .86], [.66, .70], [.257, .62], [.05, .575], [-.12, .545], [-.24, .515], [-.40, .50], [-.5, .30]]);
  p.lado(BR, [[-.47, .64], [-.415, .640], [-.287, .670], [-.058, .690], [.20, .680], [.45, .640], [.45, .9], [-.47, .9]]); p.frente(BR, [[.40, .16], [.47, .16], [.545, .28], [.575, .38], [.608, .47], [.625, .530], [.674, .582], [.755, .612], [.843, .634], [.90, .668], [.90, .9], [.40, .9]]);
  filete(p, 'topo', [[-.602, .615], [-.558, .674], [-.512, .755], [-.415, .838], [-.287, .876], [-.058, .908], [.30, .918], [.62, .905]], -.015); filete(p, 'frente', [[.560, .33], [.608, .47], [.625, .530], [.674, .582], [.755, .612]], .012);
  p.pol('int', AZ, [[-1, 0], [-1, .16], [-.700, .160], [-.600, .225], [-.493, .280], [-.338, .358], [-.198, .524], [-.022, .655], [.15, .672], [.257, .668], [.30, .9], [1.5, .9], [1.5, 0]]);
  raios(p, 'lado', [[[-.56, .30], [-.70, .42]], [[-.40, .20], [-.62, .26]], [[-.45, .52], [-.38, .36]], [[.55, .52], [.70, .36]]]);
  p.pol('sai', AZ, [[-1, 0], [0, 0], [0, .3], [-1, .3]]);
  /* bico: a língua branca com o filete em volta, os lados azuis e o tapete de carbono */
  p.topo(CB, [[-1.1, .176], [-.76, .176], [-.65, .186], [-.48, .205], [-.25, .232], [-.10, .250], [.05, .292], [.18, .365], [.30, .430], [.50, .470], [1.02, .490], [1.02, .56], [.80, .635], [.50, .615], [.20, .590], [0, .505], [-.25, .478], [-.50, .468], [-.80, .43], [-1.1, .42]]).frente(CB, [[.176, 0], [.176, .19], [.30, .19], [.46, .19], [.46, 0]]).pol('cab', CB, [[-1.1, 0], [-1.1, .105], [-.76, .105], [-.60, .20], [-.40, .285], [-.20, .365], [0, .435], [.12, .49], [.20, .53], [.25, 0]]);
  const na = [[-.704, 0], [-.698, .060], [-.680, .084], [-.655, .094], [-.513, .112], [-.354, .130], [-.225, .152], [-.200, .150], [-.140, .122], [-.050, .142], [.10, .170], [.22, .188]];
  p.topo(BR, [...na, [.30, .19], [.30, 0]]); for(const [q, c, l] of [[.012, VM, .013], [.030, CZ, .009]]) risco(p, 'topo', c, na.map(([d, y]) => [Math.max(d, -.704 + q), Math.max(0, y - q)]), l);
  p.solto('topo', -.112, 0, { um: 1 }, g => { g.strokeStyle = '#d8391f'; g.lineWidth = .012; g.beginPath(); g.moveTo(-.060, -.024); g.lineTo(.060, -.024); g.moveTo(-.034, -.024); g.lineTo(-.034, .006); g.arc(0, .006, .034, Math.PI, 0, true); g.lineTo(.034, -.024); g.stroke(); });
  p.texto('DENSO', 'topo', -.270, 0, .195, { h: .042, cor: VM, um: 1, f: 'serif', it: 1, peso: 700 }).solto('topo', -.345, 0, { um: 1 }, g => { ret(g, VM, 0, 0, .118, .032); p._texto(g, 'TOTAL', .096, { h: .022, cor: W, peso: 800 }); }); p.solto('topo', -.408, 0, { um: 1 }, g => { g.fillStyle = AM; for(let i = 0; i < 6; i++){ g.save(); g.rotate(i * Math.PI / 3); g.fillRect(-.004, -.019, .008, .015); g.restore(); } });
  p.texto('Matmut', 'topo', -.452, 0, .115, { h: .028, cor: TX, um: 1, peso: 500 }).texto('ZENT', 'topo', -.532, 0, .130, { h: .036, cor: VM, um: 1, peso: 800 }).texto('TOYOTA', 'topo', -.602, 0, .085, { h: .018, cor: VM, um: 1, peso: 600 });
  p.solto('topo', -.195, .330, {}, g => { ret(g, W, 0, 0, .120, .110); g.strokeStyle = VM; g.lineWidth = .006; g.strokeRect(-.054, -.049, .108, .098); p._texto(g, 'P1', .082, { h: .060, cor: VM, f: 'helv', peso: 700 }); });
  if(novo) p.solto('topo', -.195, -.330, {}, g => { ret(g, '#ffcc08', 0, 0, .165, .070); p._logo(g, 'dhl', .130, { txt: 0, rec: null }); });
  /* número e bandeira em cima dos para-lamas */
  p.topo(VM, [[-.010, .590], [-.070, .880], [-.292, .850], [-.250, .565]], { so: 'D' }).solto('topo', -.155, -.722, {}, g => p._texto(g, n, .15, { h: .165, cor: W, f: 'helv', peso: 700 }));
  if(p.lm && !novo) p.solto('topo', -.352, -.695, {}, g => { ret(g, W, 0, 0, .265, .064); g.strokeStyle = '#56618c'; g.lineWidth = .003; g.strokeRect(-.130, -.030, .26, .060); g.save(); g.translate(-.090, 0); p._texto(g, '24', .060, { h: .044, cor: VM, it: 1, peso: 700 }); g.restore(); g.translate(.035, 0); p._texto(g, 'HEURES DU MANS', .165, { h: .024, cor: '#1b2550', peso: 800 }); });
  else p.solto('topo', -.330, -.700, {}, g => { ret(g, VM, 0, 0, .265, .058); p._texto(g, 'fiawec.com', .210, { h: .038, cor: W, peso: 700 }); });
  p.solto('topo', -.140, .715, {}, g => { g.strokeStyle = '#c9cac8'; g.lineWidth = .003; g.strokeRect(-.110, -.070, .22, .14); g.fillStyle = VM; g.beginPath(); g.ellipse(0, 0, .046, .046, 0, 0, 7); g.fill(); }).solto('topo', -.300, .700, {}, g => p._logo(g, 'wec', .175, { cor: TX }));
  /* cabine: vidro escuro até atrás; o nome por cima do para-brisa */
  p.topo(K, [[.16, 0], [.16, .10], [.20, .21], [.30, .30], [.30, .60], [1.50, .60], [1.62, .30], [1.66, 0]]).pol('cab', K, [[.16, .56], [.30, .580], [.46, .605], [.62, .618], [.80, .580], [.92, .536], [1.46, .536], [1.62, .620], [1.70, .720], [1.68, .82], [1.60, .92], [1.50, 1.1], [.16, 1.1]]);
  if(novo) p.texto('DENSO', 'topo', .690, 0, .26, { h: .046, cor: VM, um: 1, larg: 'expanded', it: 1, peso: 800 }); bloco(p, 'topo', .600, 0, [['TOYOTA', -.106, 0, .190, { cor: VM, peso: 700 }], ['HYBRID', .106, 0, .190, { cor: '#2a50b8', peso: 700 }]], { um: 1 });
  /* tampa do motor: o dorso branco, os dois frisos azuis e as faixas pretas dos escapes */
  p.topo(BR, [[1.62, 0], [1.60, .30], [1.90, .30], [2.10, .235], [2.30, .180], [2.50, .140], [2.94, .080], [3.8, .066], [3.8, 0]]).pol('cab', BR, [[1.52, 1.1], [1.62, .945], [1.76, .845], [1.95, .750], [2.25, .625], [2.50, .552], [2.70, .500], [2.94, .440], [3.2, .385], [3.8, .31], [3.8, 1.1]]);
  const f = [[1.045, .560], [1.40, .515], [1.80, .478], [2.16, .448], [2.36, .470], [2.62, .457], [2.95, .425], [3.25, .415], [3.8, .372]];
  p.topo(BR, [...f, [3.8, .866], [2.0, .866], [1.75, .835], [1.40, .842], [1.12, .848], [1.02, .848]]); p.topo(CB, [[2.22, .30], [2.24, .462], [2.36, .465], [2.62, .455], [2.95, .425], [3.25, .415], [3.8, .372], [3.8, .152], [2.94, .155], [2.60, .175], [2.36, .200]]).pol('cab', CB, [[2.36, .30], [2.40, .475], [2.62, .455], [2.80, .42], [2.80, .2]]);
  filete(p, 'topo', [...f.slice(0, 4), [2.36, .505], [3.10, .490]], .013); filete(p, 'topo', [[1.045, .560], [1.02, .848]].map(([d, y]) => [d + .012, y]), 0, .010); filete(p, 'topo', [[1.02, .848], [1.12, .848], [1.40, .842], [1.75, .835], [2.0, .866], [2.4, .866], [2.9, .866], [3.3, .860]], -.013);
  /* lateral: azul em cima, branca embaixo, com o degrau do filete */
  const q = [[1.10, .395], [1.62, .385], [1.75, .450], [2.60, .452]];
  p.lado(BR, [...q, [2.60, .02], [1.34, .02], [1.27, .16], [1.13, .36]]); filete(p, 'lado', q, -.013, .013); p.lado(CB, [[.40, 0], [.40, .125], [2.5, .125], [2.5, 0]]);
  raios(p, 'lado', [[[1.75, .52], [2.02, .60]], [[1.30, .46], [1.62, .43]]]);
  
  chapa(p, { reg: 'lado', n: [.900, .280], alt: .270, larg: .300, fundo: VM, topo: novo || !p.lm ? 'wec' : 'lm' }); p.solto('lado', .585, .300, {}, g => { ret(g, W, 0, 0, .125, .150); g.strokeStyle = VM; g.lineWidth = .006; g.strokeRect(-.057, -.069, .114, .138); p._texto(g, 'P1', .085, { h: .078, cor: VM, f: 'helv', peso: 700 }); });
  p.texto('DENSO', 'lado', 2.150, .318, .56, { h: .150, cor: VM, f: 'serif', peso: 500 }); p.logo('advics', 'lado', 2.02, .180, .15, { cor: TX }); p.solto('lado', 2.28, .180, {}, g => ret(g, '#3a4a5c', 0, 0, .070, .060)); p.solto('lado', 1.77, .180, {}, g => { ret(g, '#dfe4ea', 0, 0, .13, .050); p._texto(g, 'NISSHINBO', .115, { h: .020, cor: AM, peso: 800 }); });
  p.solto('lado', 2.360, .532, {}, g => { ret(g, W, 0, 0, .210, .125); if(p.lm){ g.save(); g.translate(0, -.034); p._texto(g, '24h LE MANS', .17, { h: .028, cor: '#1b2550', peso: 800 }); g.restore(); g.translate(0, .026); } p._logo(g, 'wec', .160, { cor: TX }); });
  if(novo) p.solto('lado', 2.175, .540, {}, g => { ret(g, '#ffcc08', 0, 0, .120, .115); p._logo(g, 'dhl', .10, { txt: 0, rec: null }); });
  miCanto(p, -.500, .155, .34); tyHy(p, 'topo', 2.36, .800, .62, { rot: 90 });
  if(p.d.pil) p.texto(String(p.d.pil).toUpperCase(), 'cab', 1.590, .690, .11, { h: .018, cor: W, larg: 'expanded', peso: 700 });
  /* os parceiros em miúdos em cima da caixa lateral */
  const ps = ['AICHI', 'TOYOTA TSUSHO', 'HINO', 'TOKAI RIKA', 'DAIHATSU', 'TAKATA', 'JTEKT', 'AISIN AW', 'ZF', 'KYB', 'TOYODA GOSEI', 'RAYS']; ps.forEach((s, i) => p.texto(s, 'topo', 1.17 + .075 * (i % 6), .62 + .125 * (i / 6 | 0), .085, { h: .015, cor: i % 4 === 1 ? VM : i % 4 === 2 ? AM : TX, peso: 700 }));
  /* tomada de ar e barbatana: o azul desce em ponta por cima do branco */
  p.base(BR, 'tomE', 'tomD', 'barbE', 'barbD'); p.texto('ZENT', 'tom', 1.220, .990, .20, { h: .048, cor: VM, peso: 800 });
  const z = [[3.8, .985], [2.560, .962], [2.375, .898], [1.970, .992], [1.70, 1.022]]; p.pol('barb', AZ, [...z, [1.60, 1.2], [3.8, 1.2]]); filete(p, 'barb', z, -.012, .012);
  p.texto('DENSO', 'barb', 2.900, .862, .46, { h: .092, cor: VM, f: 'serif', peso: 500 }); tyHy(p, 'barb', 2.900, .770, .44, {}, TX);
  p.solto('barb', 2.080, .915, {}, g => { for(let i = 0; i < 3; i++) forma3(g, -.045 + i * .038, .030 + i * .012); });
  /* placas da asa */
  p.base(BR, 'pleE', 'pleD'); if(novo){ p.pol('ple', VM, [[3, .690], [3, 1.2], [3.9, 1.2], [3.9, .690]]).texto('TOTAL', 'ple', 3.430, .890, .30, { h: .075, cor: W, larg: 'expanded', peso: 800 }).texto('JTEKT', 'ple', 3.545, .600, .165, { h: .050, cor: TX, f: 'serif', peso: 800 }).solto('ple', 3.575, .490, {}, g => { ret(g, '#17469e', 0, 0, .150, .062); p._texto(g, 'AISIN', .120, { h: .030, cor: W, it: 1, peso: 900 }); }); p.texto('Matmut', 'ple', 3.590, .395, .15, { h: .040, cor: AM, peso: 600 }).texto('TAKATA', 'ple', 3.600, .310, .14, { h: .034, cor: TX, peso: 800 }); }
  else p.pol('ple', VM, [[3, .935], [3, 1.2], [3.8, 1.2], [3.8, .960]]).texto('TOTAL', 'ple', 3.480, .998, .23, { h: .056, cor: W, larg: 'expanded', peso: 800 }).texto('JTEKT', 'ple', 3.470, .890, .150, { h: .036, cor: TX, f: 'serif', peso: 800 }).texto('Matmut', 'ple', 3.470, .775, .22, { h: .056, cor: TX, peso: 500 });
  miAsa(p);
}
function forma3(g, x, h){ g.fillStyle = VM; g.beginPath(); g.moveTo(x - .014, h); g.lineTo(x - .004, -h); g.lineTo(x + .024, -h); g.lineTo(x + .012, h); g.fill(); }
const L = (m, t13) => ({ c: [BR, AZ, m], aro: '#1b1c1f', f: p => { p.t13 = t13; ts030(p); } });
export const TS030 = { ts030a: L(BR), ts030b: L('#d02a22'), ts033a: L(BR, 1), ts033b: L('#d02a22', 1) };
