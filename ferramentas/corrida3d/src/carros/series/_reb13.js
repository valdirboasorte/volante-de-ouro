/* Rebellion R13 (2018 a 2020) e Alpine A480 (2021 e 2022): o mesmo carro da Oreca com duas pinturas. Desenhos medidos nas fotos de Silverstone 2018, Spa 2019, Reims e Bahrein 2021. */
import { K, W, risco, bloco, ret, chapa, banho, miAsa, wecLogo, iv, ivs } from './_p1.js';
const PR = '#18191b', VM = '#d3222a', CZ = '#5d6065', TX = '#17181b';
/* uma garra: risco que nasce fino, engorda no meio e some em ponta; f = quanto ela se curva */
const garra = (p, c, cor, a, b, w, f = 0, op) => { const n = 9, A = [], B = [], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; for(let i = 0; i <= n; i++){ const t = i / n, h = w * Math.pow(Math.sin(Math.PI * Math.min(1, .08 + t * .92)), .7) * .5, s = f * Math.sin(Math.PI * t), x = a[0] + dx * t + nx * s, y = a[1] + dy * t + ny * s; A.push([x + nx * h, y + ny * h]); B.unshift([x - nx * h, y - ny * h]); } p.pol(c, cor, [...A, ...B], op); };
const garras = (p, c, cor, L) => { for(const [a, b, w, f] of L) garra(p, c, cor, a, b, w, f); };
/* REBELLION com o segundo E virado */
export const reb = (p, g, l, cor, h = l * .125) => { const o = { h, cor, larg: 'expanded', peso: 500 }; g.save(); g.translate(-l * .338, 0); p._texto(g, 'REB', l * .315, o); g.restore(); g.save(); g.translate(-l * .122, 0); g.scale(-1, 1); p._texto(g, 'E', l * .085, o); g.restore(); g.save(); g.translate(l * .222, 0); p._texto(g, 'LLION', l * .555, o); g.restore(); };
const tvr = (p, g, l, cor, fundo) => { const h = l * .40; p._texto(g, 'TVR', l, { h, cor, larg: 'expanded', it: 1, peso: 900 }); g.fillStyle = fundo; for(let i = 0; i < 6; i++) g.fillRect(-l * .56, -h * .52 + (i + .8) * h / 7, l * 1.12, h * .035); };
export const motul = (p, c, d, v, l, op = {}) => p.solto(c, d, v, op, g => p._texto(g, 'MOTUL', l, { h: l * .24, cor: W, larg: 'expanded', it: 1, peso: 900 }));
function reb13(p){
  const n = +p.num, um = n === 1, teto = um ? VM : '#e9ecef'; banho(p, PR); p.base(PR, 'intE', 'intD', 'staE', 'staD', 'sta');
  /* para-lamas */
  garras(p, 'lado', VM, [[[-.62, .40], [-.30, .60], .040, .02], [[-.66, .30], [-.34, .50], .055, .02], [[-.62, .235], [-.40, .36], .045, .01], [[-.45, .22], [-.36, .30], .030, 0], [[.40, .56], [.74, .42], .030, .03], [[.55, .60], [.86, .50], .026, .02]]);
  garras(p, 'topo', VM, [[[-.56, .60], [-.30, .74], .055, .02], [[-.58, .72], [-.24, .84], .045, .02], [[-.46, .84], [-.14, .92], .035, .01], [[.45, .62], [.70, .80], .045, .02], [[.62, .58], [.86, .84], .035, .02]]);
  garras(p, 'lado', VM, [[[2.20, .60], [2.52, .42], .036, .03], [[2.36, .68], [2.66, .56], .030, .02], [[3.30, .66], [3.70, .52], .032, .02], [[3.28, .56], [3.66, .40], .040, .02]]); garras(p, 'can', VM, [[[3.28, .56], [3.66, .40], .040, .02], [[3.30, .34], [3.60, .20], .040, .02], [[3.34, .22], [3.52, .14], .030, .01]]);
  garras(p, ['lado', 'lam'], CZ, [[[1.72, .60], [2.10, .30], .050, .04], [[1.40, .30], [1.90, .18], .040, .02], [[2.10, .34], [2.50, .16], .045, .03]]);
  p.base(VM, 'saiE', 'saiD'); garras(p, 'sai', PR, [[[-.92, .20], [-.70, .06], .050, .01], [[-.46, .22], [-.34, .08], .040, .01]]);
  p.pol('lado', '#141518', [[-.66, .30], [-.50, .30], [-.40, .60], [-.40, .68], [-.70, .68]]).pol('topo', '#141518', [[-.70, .58], [-.52, .60], [-.45, .70], [-.41, .88], [-.70, .92]]);
  /* bico: vermelho dos lados com as garras pretas, escudo branco e preto no meio */
  p.topo(VM, [[-.72, .56], [-.90, .16], [-.72, .16], [-.46, .27], [-.20, .33], [.12, .38], [.30, .42], [.30, .48], [0, .44], [-.30, .43], [-.52, .48]]).pol('int', VM, ivs([[-1, 0], [-1, .24], [-.60, .30], [-.40, .40], [-.10, .53], [.30, .56], [.30, 0]])); garras(p, 'topo', PR, [[[-.80, .18], [-.62, .54], .085, .02], [[-.66, .20], [-.46, .48], .080, .02], [[-.50, .26], [-.24, .45], .070, .01], [[-.30, .31], [.06, .44], .050, .01], [[-.06, .34], [.24, .42], .030, .01]]);
  garras(p, 'topo', VM, [[[.14, .20], [-.20, .10], .050, .03], [[.16, .30], [-.16, .22], .045, .03], [[.18, .38], [-.06, .32], .040, .02], [[.10, .06], [-.16, .02], .040, .01]]);
  const e = [[-.222, 0], [-.224, .175], [-.246, .206], [-.290, .226], [-.340, .236], [-.440, .224], [-.560, .186], [-.720, .108], [-.850, .050], [-.905, 0]], q = [[-.234, 0], [-.236, .168], [-.254, .194], [-.292, .212], [-.342, .222], [-.436, .211], [-.552, .174], [-.712, .098], [-.838, .043], [-.888, 0]]; p.topo(W, e).topo('#15171c', q);
  p.solto('topo', -.282, 0, { um: 1 }, g => reb(p, g, .340, W, .036)).solto('topo', -.362, 0, { um: 1 }, g => tvr(p, g, .270, '#c3c6cb', '#15171c')).texto('RACING', 'topo', -.442, 0, .210, { h: .020, cor: '#c3c6cb', larg: 'expanded', um: 1, peso: 500 });
  /* a bandeira inglesa em branco no pé do escudo */
  p.recorte('topo', q, g => { g.fillStyle = W; g.fillRect(-.492, -.3, .016, .6); g.strokeStyle = W; g.lineWidth = .040; g.beginPath(); g.moveTo(-.492, .235); g.lineTo(-.700, .015); g.moveTo(-.492, -.235); g.lineTo(-.700, -.015); g.stroke(); g.fillStyle = '#15171c'; g.fillRect(-.92, -.026, .428, .052); g.fillRect(-.655, -.3, .060, .6); g.fillStyle = W; g.fillRect(-.92, -.011, .428, .022); g.fillRect(-.638, -.3, .026, .6); g.lineWidth = .024; g.beginPath(); g.moveTo(-.655, .055); g.lineTo(-.76, .115); g.moveTo(-.655, -.055); g.lineTo(-.76, -.115); g.stroke(); });
  for(const s of [1, -1]){ p.solto('topo', -.540, .430 * s, { rot: -8 * s }, g => { ret(g, W, 0, 0, .215, .048); p._logo(g, 'wec', .13, { cor: TX }); }); p.texto('NORTHWIRE', 'topo', -.605, .410 * s, .215, { h: .030, cor: W, larg: 'expanded', peso: 800, rot: -8 * s }).texto('LEMO', 'topo', -.665, .395 * s, .215, { h: .042, cor: W, larg: 'expanded', it: 1, peso: 900, rot: -8 * s }); }
  p.solto('topo', -.470, .440, {}, g => { ret(g, W, 0, 0, .110, .055); p._texto(g, 'P1', .070, { h: .040, cor: VM, f: 'helv', peso: 800 }); });
  for(const s of [1, -1]) p.solto('sta', -.885, .52 * s, {}, g => { const o = { h: .078, cor: W, larg: 'expanded', peso: 600 }; if(s > 0) p._texto(g, 'LLION', .60, o); else { g.save(); g.translate(-.060, 0); p._texto(g, 'REB', .40, o); g.restore(); g.translate(.215, 0); g.scale(-1, 1); p._texto(g, 'E', .11, o); } });
  p.solto('int', -.14, iv(.610), {}, g => tvr(p, g, .27, '#c3c6cb', PR)).solto('int', -.14, iv(.515), {}, g => reb(p, g, .46, W, .052));
  /* cabine: teto da cor do carro, com as garras que descem pela tampa do motor */
  p.topo(PR, [[.10, 0], [.10, .5], [.70, .5], [.60, 0]]).topo(teto, [[.530, 0], [.555, .20], [.640, .32], [.700, .44], [1.56, .44], [1.70, .30], [1.74, 0]]).pol('cab', teto, [[.62, .80], [.70, .86], [.86, .84], [.96, .925], [1.46, .930], [1.60, .90], [1.60, 1.1], [.62, 1.1]]);
  if(!um) p.topo(VM, [[.530, 0], [.555, .20], [.640, .32], [.690, .40], [.760, .40], [.720, .30], [.690, .16], [.690, 0]]);
  p.topo(VM, [[1.55, 0], [1.52, .44], [2.10, .34], [2.50, .20], [2.62, 0]]).pol('cab', VM, [[1.50, .60], [1.50, .945], [1.62, 1.0], [1.90, .98], [2.20, .84], [2.56, .70], [2.30, .705], [2.00, .715], [1.84, .66], [1.70, .60]]);
  garras(p, 'cab', PR, [[[1.50, .66], [1.80, .98], .050, -.03], [[1.56, .60], [2.02, .94], .058, -.04], [[1.72, .62], [2.24, .82], .050, -.03], [[1.90, .70], [2.44, .74], .036, -.02], [[1.52, .86], [1.66, .99], .036, 0]]); garras(p, 'cab', VM, [[[.62, .55], [1.02, .585], .034, .01], [[1.02, .52], [1.52, .62], .040, .02]]);
  garras(p, 'topo', PR, [[[1.60, .34], [2.00, .10], .050, .03], [[1.80, .34], [2.24, .10], .046, .03], [[2.04, .30], [2.44, .08], .040, .02]]);
  motul(p, 'topo', .628, 0, .39, { um: 1 }); p.solto('topo', .800, 0, { um: 1 }, g => reb(p, g, .40, um ? W : TX, .044)); p.texto('GOODWILL', 'cab', 1.250, .950, .28, { h: .034, cor: um ? W : TX, larg: 'expanded', peso: 700 });
  if(p.d.pil) p.texto(String(p.d.pil).toUpperCase(), 'cab', 1.250, .990, .15, { h: .018, cor: um ? W : TX, larg: 'expanded', peso: 700 });
  p.solto('cab', 2.160, .762, { rot: 12 }, g => reb(p, g, .74, W, .072)); p.solto('cab', 1.660, .800, {}, g => { g.strokeStyle = W; g.lineWidth = .010; for(const a of [-1.9, .2, 2.3]){ const x = Math.cos(a) * .072, y = Math.sin(a) * .072; g.beginPath(); g.moveTo(0, 0); g.lineTo(x * .6, y * .6); g.stroke(); g.beginPath(); g.arc(x, y, .030, 0, 7); g.stroke(); } });
  p.solto('cab', 1.705, .635, {}, g => { ret(g, '#101113', 0, 0, .005, .005); p._texto(g, 'G-DRIVE', .115, { h: .026, cor: W, larg: 'expanded', it: 1, peso: 800 }); });
  /* lateral */
  p.solto(['lado', 'lam'], 1.890, .342, {}, g => reb(p, g, 1.30, W, .102)).solto('lado', 2.270, .580, {}, g => tvr(p, g, .54, '#c3c6cb', PR)).texto('RACING', 'lado', 2.270, .487, .50, { h: .036, cor: '#c3c6cb', larg: 'expanded', peso: 500 });
  p.texto('Modex', ['lado', 'lam'], 1.670, .225, .25, { h: .054, cor: W, peso: 500 }).texto('Auto Bahner', ['lado', 'lam'], 2.260, .215, .24, { h: .034, cor: W, peso: 600 });
  chapa(p, { reg: 'lam', n: [.757, .300], alt: .265, larg: .340, fundo: VM, p1: [.490, .235] });
  p.texto('ROLAND ITEN', 'lado', -.420, .440, .34, { h: .034, cor: W, f: 'serif', peso: 600, rot: -24 }).texto('IDEC SPORT', 'lado', -.480, .300, .34, { h: .044, cor: W, f: 'serif', peso: 600, rot: -18 }); motul(p, 'sai', -.500, .125, .24);
  p.texto('PASO', 'lado', 3.500, .545, .22, { h: .052, cor: W, peso: 400 }).logo('oreca', 'can', 3.490, .438, .24, { cor: W }).solto('can', 3.495, .350, {}, g => { ret(g, '#2a4fa0', 0, 0, .25, .052); p._logo(g, 'michelin', .21, { cor: W }); });
  /* tomada de ar e barbatana */
  p.base(VM, 'tomE', 'tomD'); garras(p, 'tom', PR, [[[1.30, 1.10], [1.52, .98], .040, 0], [[1.46, 1.10], [1.72, .96], .046, 0], [[1.66, 1.09], [1.90, .92], .040, 0]]); p.solto('tom', 1.070, 1.045, {}, g => { g.strokeStyle = W; g.lineWidth = .005; g.strokeRect(-.070, -.020, .14, .040); p._texto(g, 'R3B', .11, { h: .026, cor: W, larg: 'expanded', peso: 800 }); });
  garras(p, 'barb', VM, [[[1.66, 1.09], [1.80, .93], .050, 0], [[1.80, 1.10], [2.02, .84], .070, .02], [[2.02, 1.10], [2.24, .74], .080, .03], [[2.24, 1.10], [2.44, .66], .070, .03], [[2.42, 1.10], [2.60, .70], .050, .03], [[2.56, 1.02], [2.72, .72], .034, .02]]); garras(p, 'barb', CZ, [[[2.80, .74], [3.36, .66], .040, .02], [[2.70, .62], [3.30, .56], .040, .02]]);
  motul(p, 'barb', 2.020, 1.066, .25);
  p.solto('barb', 2.880, .985, {}, g => { const o = { h: .180, larg: 'expanded', it: 1, peso: 900 }; for(const [s, x, l, c, b] of [['1', -.150, .10, VM, W], ['3', .060, .25, W, null]]){ g.save(); g.translate(x, 0); if(b) p._texto(g, s, l * 1.14, { ...o, h: .200, cor: b }); p._texto(g, s, l, { ...o, cor: c }); g.restore(); } }).texto('R3B', 'barb', 2.860, .845, .42, { h: .070, cor: W, larg: 'expanded', it: 1, peso: 900 }).texto('Auto Bahner', 'barb', 3.420, 1.075, .20, { h: .034, cor: W, peso: 600 });
  p.solto('barb', 3.260, .900, {}, g => p._linhas(g, ['POLETUS'], .11, { cor: W, peso: 500, h: .022 }));
  /* placas da asa: a bandeira suíça */
  p.base(VM, 'pleE', 'pleD'); motul(p, 'ple', 3.560, 1.050, .24).solto('ple', 3.570, .865, {}, g => { ret(g, W, 0, 0, .125, .038); ret(g, W, 0, 0, .038, .125); }); miAsa(p);
}
/* ── Alpine A480: azul que escurece para trás, com as riscas da bandeira da França na lateral e na barbatana ── */
const AZ = '#1c5fc4', AE = '#0f2f6e', PT = '#14161b';
function a480(p){
  const v = p.d.ano || 0; banho(p, AZ); p.base(PT, 'intE', 'intD', 'saiE', 'saiD', 'staE', 'staD', 'sta', 'canE', 'canD', 'pleE', 'pleD', 'barbE', 'barbD', 'tomE', 'tomD'); const riscas = (c, x, z0, z1, k, n = 3) => { [['#f2f2f0', .050], ['#d8262e', .040], ['#f2f2f0', .018]].slice(0, n).reduce((a, [cor, l]) => { p.pol(c, cor, [[a, z0], [a + l, z0], [a + l + k, z1], [a + k, z1]]); return a + l + .022; }, x); };
  /* para-lamas pretos em cima, azul que escurece na lateral */
  p.topo(PT, [[-1, .54], [-.50, .56], [-.10, .56], [.30, .54], [.60, .62], [.80, .80], [.80, 1], [-1, 1]]).lado({ de: [.6, .4, AZ], meio: [[.5, AE]], ate: [2.7, .4, PT] }, [[.40, 0], [.40, .9], [3.9, .9], [3.9, 0]]).pol('lam', { de: [.6, .4, AZ], meio: [[.5, AE]], ate: [2.7, .4, PT] }, [[.30, 0], [.30, .9], [2.8, .9], [2.8, 0]]);
  p.lado(PT, [[-1, .40], [-.30, .70], [-1, .9]]).lado({ de: [-.7, .4, AE], ate: [-.3, .4, AZ] }, [[-1, 0], [-1, .42], [-.40, .62], [-.30, .60], [-.30, 0]]).topo(PT, [[1.70, .45], [3.9, .45], [3.9, 1], [1.90, 1], [1.80, .70]]).topo(PT, [[2.50, 0], [2.50, .5], [3.9, .5], [3.9, 0]]);
  for(const c of ['lado', 'lam']){ riscas(c, 2.02, .10, .80, .42); }
  /* bico: azul com a ponta e os canais pretos */
  p.topo(PT, [[-1, .30], [-.72, .34], [-.44, .40], [-.10, .43], [.30, .46], [.30, .62], [-1, .62]]).topo(AE, [[-1, 0], [-1, .30], [-.76, .22], [-.70, 0]]).frente(PT, [[.54, 0], [.54, .9], [1, .9], [1, 0]]);
  const f = p.num; p.solto('topo', -.300, 0, { um: 1 }, g => { p._texto(g, f, .30, { h: .165, cor: W, larg: 'expanded', it: 1, peso: 900 }); }).logo('alpine', 'topo', -.640, 0, .16, { cor: W, um: 1 }); risco(p, 'topo', '#d8262e', [[-.12, .12], [-.42, .20], [-.62, .12]], .012);
  for(const s of [1, -1]) p.solto('topo', -.600, .400 * s, { rot: -8 * s }, g => p._logo(g, 'elf', .17, { cor: W }));
  p.solto('topo', -.420, .470, {}, g => { ret(g, W, 0, 0, .110, .055); p._texto(g, 'HY', .070, { h: .040, cor: '#d8262e', f: 'helv', peso: 800 }); });
  /* teto branco da Matmut, descendo em azul pela tampa */
  p.topo(PT, [[.10, 0], [.10, .5], [.70, .5], [.60, 0]]).topo('#eef0f1', [[.530, 0], [.555, .20], [.640, .32], [.700, .44], [1.30, .44], [1.52, 0]]).pol('cab', '#eef0f1', [[.62, .80], [.70, .86], [.86, .84], [.96, .925], [1.30, .930], [1.40, 1.1], [.62, 1.1]]).pol('cab', PT, [[1.50, .55], [1.50, .93], [2.2, 1.0], [3.4, .8], [3.4, .3], [1.8, .5]]).topo(AZ, [[1.52, 0], [1.30, .44], [1.90, .40], [2.50, .12], [2.50, 0]]).pol('cab', AZ, [[1.40, 1.1], [1.30, .93], [1.50, .93], [1.70, .84], [2.40, .74], [2.40, 1.1]]);
  p.solto('topo', .660, 0, { um: 1 }, g => p._texto(g, 'Matmut', .43, { h: .095, cor: TX, peso: 600 })); p.logo('alpine', 'cab', 1.90, .760, .30, { cor: W }); if(p.d.pil) p.texto(String(p.d.pil).toUpperCase(), 'cab', 1.150, .955, .20, { h: .022, cor: TX, larg: 'expanded', peso: 700 });
  /* papelada */
  chapa(p, { reg: 'lam', n: [.757, .300], alt: .265, larg: .340, fundo: VM, p1: [.490, .235], cl: 'HY' }); p.logo('alpine', 'lado', 1.500, .420, .40, { cor: W }).logo('elf', 'lado', -.500, .300, .26, { cor: W }); p.texto('Matmut', 'lam', 1.560, .250, .36, { h: .074, cor: W, peso: 600 }).texto('ALPINE', 'lado', 2.300, .600, .30, { h: .046, cor: W, larg: 'expanded', peso: 600 }); p.solto('can', 3.495, .350, {}, g => p._logo(g, 'michelin', .24, { cor: W }));
  /* barbatana: a bandeira em faixas inclinadas */
  p.pol('barb', AZ, [[1.6, 1.2], [2.55, 1.2], [2.25, .60], [1.6, .60]]); [['#1c5fc4', 2.60], ['#f2f2f0', 2.72], ['#d8262e', 2.84]].forEach(([c, x]) => p.pol('barb', c, [[x, 1.2], [x + .095, 1.2], [x - .205, .40], [x - .30, .40]])); p.logo('elf', 'barb', 3.180, .960, .40, { cor: W }); p.texto(f, 'barb', 2.080, 1.000, .30, { h: .130, cor: W, larg: 'expanded', it: 1, peso: 900 });
  p.logo('alpine', 'ple', 3.560, 1.020, .18, { cor: W }).texto(f, 'ple', 3.575, .860, .17, { h: .10, cor: W, f: 'helv', peso: 800 }); miAsa(p);
}
const L = (f, c, aro) => ({ c, aro, f });
export const REB13 = { reb13a: L(reb13, [PR, VM, VM], '#1c1d20'), reb13b: L(reb13, [PR, '#d9dbde', VM], '#1c1d20') }, A480 = L(a480, [AZ, PT, W], '#1c1d20');
