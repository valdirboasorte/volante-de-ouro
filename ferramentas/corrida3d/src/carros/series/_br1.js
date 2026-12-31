/* BR Engineering BR1 (2018 e 2019): SMP Racing e DragonSpeed. Desenhos medidos nas fotos de Silverstone 2018 e Spa 2019. */
import { W, risco, ret, chapa, banho, miAsa, forma, ivs } from './_p1.js';
const PT = '#131417', AZ = '#1b57c2', AC = '#3a97dc', AE = '#1c3f9c', VM = '#a4141c', BC = '#eef1f3', PRATA = '#ccd3da', TX = '#17181b';
const estrela = (p, c, cor, d, v, r, rot = 0, op) => p.pol(c, cor, Array.from({ length: 10 }, (_, i) => { const a = (i * 36 + rot + 90) * Math.PI / 180, k = i % 2 ? r * .40 : r; return [d + k * Math.cos(a), v + k * Math.sin(a)]; }), op);
/* o que os dois carros têm igual: chão, canto da frente e placas em preto; moldura do farol */
function base(p, cor){
  banho(p, cor); p.base(cor, 'intE', 'intD', 'funE', 'funD'); p.base(PT, 'staE', 'staD', 'sta', 'saiE', 'saiD', 'pleE', 'pleD', 'barbE', 'barbD');
  p.frente(PT, [[.640, .578], [.870, .580], [.914, .550], [.916, .430], [.904, .330], [.862, .268], [.740, .258], [.612, .256], [.590, .330], [.600, .390], [.628, .425], [.602, .480], [.610, .560]]);
  p.lado(PT, [[-.70, .258], [-.525, .268], [-.500, .420], [-.478, .550], [-.540, .578], [-.72, .58]]).lado(PT, [[-.75, .05], [-.75, .172], [-.30, .172], [-.30, .05]]).frente(PT, [[.58, 0], [.58, .180], [1, .180], [1, 0]]);
  for(const c of ['cab', 'fun']) p.pol(c, cor, [[-1, 0], [-1, .8], [.16, .8], [.16, 0]]);
  p.solto('lado', -.395, .222, {}, g => { ret(g, '#23479c', 0, 0, .185, .040); g.fillStyle = '#ffd500'; g.fillRect(-.0925, -.020, .030, .040); g.translate(.014, 0); p._logo(g, 'michelin', .125, { cor: W }); });
}
const escape = p => p.solto('lam', 2.4575, .262, {}, g => { for(const x of [-.0425, .0425]){ g.fillStyle = '#8d9196'; g.beginPath(); g.ellipse(x, 0, .040, .036, 0, 0, 7); g.fill(); g.fillStyle = '#0b0b0c'; g.beginPath(); g.ellipse(x, 0, .029, .026, 0, 0, 7); g.fill(); } });
const fer = (p, g, l) => { g.lineWidth = l * .045; g.strokeStyle = W; g.beginPath(); g.ellipse(0, 0, l * .50, l * .30, 0, 0, 7); g.stroke(); g.fillStyle = W; g.beginPath(); g.ellipse(0, 0, l * .45, l * .25, 0, 0, 7); g.fill(); p._texto(g, 'AER', l * .74, { h: l * .30, cor: VM, it: 1, larg: 'expanded', peso: 900 }); };
const rs = (p, g, l, h, cor = W) => { g.strokeStyle = cor; g.lineWidth = l * .022; for(const k of [1, .86]){ g.beginPath(); g.ellipse(0, 0, l * .5 * k, h * .5 * k, 0, 0, 7); g.stroke(); } p._texto(g, 'R', l * .30, { h: h * .66, cor, f: 'serif', it: 1, peso: 800 }); for(const [s, x] of [['K', -.31], ['B', .31]]){ g.save(); g.translate(l * x, 0); p._texto(g, s, l * .13, { h: h * .28, cor, f: 'serif', peso: 800 }); g.restore(); } };
function smp(p){
  const n = +p.num; base(p, AZ);
  /* para-lama da frente: azul, a faixa branca em diagonal por cima e vermelho até a porta */
  p.topo(AC, [[-.52, .56], [-.40, .56], [-.24, .82], [-.16, .95], [-.40, .95]]);
  p.topo(VM, [[-.28, .54], [-.18, .66], [-.06, .82], [.04, .96], [.72, .96], [.72, .60], [.60, .54]]).topo(BC, [[-.42, .54], [-.34, .66], [-.24, .82], [-.12, .96], [.05, .96], [-.06, .82], [-.18, .66], [-.27, .54]]);
  p.pol('int', VM, ivs([[-.15, .80], [-.36, .30], [.10, .30], [.70, .30], [.70, .80]])).pol('int', BC, ivs([[-.29, .80], [-.48, .30], [-.36, .30], [-.13, .80]]));
  p.lado(VM, [[-.06, .69], [.02, .60], [.38, .52], [.38, .1], [.49, .1], [.49, .48], [.66, .52], [.72, .75], [-.06, .75]]).lado(BC, [[-.246, .75], [-.246, .68], [-.12, .60], [.0, .62], [-.055, .75]]).pol('lam', VM, [[.36, .1], [.36, .47], [.590, .52], [.590, .1]]);
  /* lateral: azul claro, faixa branca e azul escuro */
  p.lado(AC, [[.64, .1], [.64, .56], [1.80, .56], [1.62, .30], [1.60, .1]]).pol('lam', AC, [[.590, .1], [.590, .52], [1.70, .52], [1.45, .28], [1.45, .1]]).topo(AC, [[.72, .50], [.72, 1], [1.62, 1], [1.72, .50]]).topo(BC, [[.70, .44], [.72, .62], [1.36, .60], [1.80, .50], [1.60, .40]]);
  for(const c of ['lado', 'lam']) p.pol(c, AE, [[1.48, .10], [1.48, .29], [1.60, .42], [1.80, .49], [2.65, .49], [2.65, .10]]).pol(c, BC, [[1.42, .25], [1.54, .465], [1.70, .52], [1.82, .515], [1.62, .42], [1.50, .25]]);
  /* para-lama de trás */
  p.lado(AC, [[1.80, .49], [1.76, .60], [1.92, .72], [2.10, .77], [2.14, .72], [2.36, .49]]).lado(VM, [[2.16, .82], [2.76, .82], [2.84, .66], [2.66, .22], [2.60, .30], [2.40, .52]]).lado(AZ, [[2.80, .85], [2.86, .66], [3.0, .5], [3.9, .5], [3.9, .85]]);
  for(const c of ['lado', 'lam']) p.pol(c, BC, [[2.06, .80], [2.21, .80], [2.225, .70], [2.67, .275], [2.67, .16], [2.60, .16], [2.12, .665]]); p.lado(BC, [[2.715, .82], [2.80, .82], [2.875, .655], [2.825, .650]]);
  p.topo(AC, [[1.76, .50], [1.76, 1], [2.10, 1], [2.10, .50]]).topo(VM, [[2.18, .50], [2.18, 1], [2.74, 1], [2.74, .50]]).topo(BC, [[2.06, .50], [2.08, 1], [2.21, 1], [2.19, .50]]).topo(BC, [[2.72, .50], [2.72, 1], [2.80, 1], [2.80, .50]]);
  /* bico */
  p.solto('topo', -.100, 0, { um: 1 }, g => rs(p, g, .270, .100)); p.solto('topo', -.330, 0, { um: 1 }, g => { g.fillStyle = '#7f7a66'; for(const s of [-1, 1]){ g.beginPath(); g.moveTo(0, .055); g.quadraticCurveTo(s * .03, .02, s * .085, .030); g.lineTo(s * .095, -.045); g.quadraticCurveTo(s * .05, -.015, s * .035, -.055); g.lineTo(0, -.035); g.fill(); } });
  p.solto('topo', .130, 0, { um: 1 }, g => { ret(g, W, 0, 0, .36, .050); ret(g, '#c4161f', 0, 0, .16, .062); p._texto(g, p.num, .095, { h: .046, cor: W, f: 'helv', peso: 800 }); });
  p.solto('cab', -.370, .418, { so: 'D', rot: 28 }, g => { ret(g, W, 0, 0, .125, .078); p._texto(g, 'P1', .090, { h: .058, cor: '#c4161f', f: 'helv', peso: 700 }); }); p.solto('cab', -.370, .418, { so: 'E', rot: 28 }, g => { ret(g, W, 0, -.027, .150, .028); ret(g, '#1c3fa0', 0, 0, .150, .028); ret(g, '#c4161f', 0, .027, .150, .028); });
  for(const s of [1, -1]) p.solto('topo', -.330, .745 * s, { rot: -10 * s }, g => p._texto(g, '@VLADZOLOV_RACE', .30, { h: .026, cor: AE, it: 1, peso: 800 }));
  /* cabine espelhada, com a faixa branca e a tampa do motor vermelha */
  p.topo(PT, [[.08, 0], [.08, .46], [.42, .46], [.66, .46], [.80, .34], [.90, .20], [.93, 0]]).pol(['cab', 'fun'], PT, [[.30, .55], [.70, .66], [.80, .84], [.80, 1.1], [.30, 1.1]]);
  p.topo(PRATA, [[.93, 0], [.90, .20], [.80, .34], [.70, .46], [1.62, .46], [1.80, 0]]).pol(['cab', 'fun'], PRATA, [[.64, .50], [.70, .66], [.80, .84], [.90, 1.1], [1.80, 1.1], [1.62, .92], [1.52, .75], [1.50, .50]]);
  p.topo(VM, [[1.92, 0], [1.90, .44], [2.7, .44], [2.7, 0]]).topo(BC, [[1.76, 0], [1.60, .46], [1.80, .46], [1.95, 0]]).pol(['cab', 'fun'], VM, [[1.60, .50], [1.93, .945], [2.0, 1.1], [2.8, 1.1], [2.8, .50]]).pol(['cab', 'fun'], BC, [[1.50, .50], [1.525, .75], [1.625, .92], [1.78, 1.1], [2.0, 1.1], [1.93, .945], [1.60, .50]]);
  p.solto('cab', 2.080, .755, {}, g => fer(p, g, .24)); if(p.d.pil) p.texto(String(p.d.pil).toUpperCase(), ['cab', 'topo'], .960, .600, .24, { h: .028, cor: TX, larg: 'expanded', it: 1, peso: 700 });
  /* papelada da lateral */
  escape(p); chapa(p, { reg: 'lam', n: [.700, .270], alt: .250, larg: .290, fundo: VM, p1: [.955, .400] });
  p.solto('lam', 2.090, .345, {}, g => { p._texto(g, 'KMP', .30, { h: .088, cor: W, f: 'serif', peso: 600 }); }).solto('lam', 2.090, .248, {}, g => { ret(g, VM, 0, 0, .28, .054); p._texto(g, 'GROUP', .24, { h: .042, cor: W, peso: 600 }); }); p.texto('LETBURG FINANCE', 'lado', 2.010, .515, .24, { h: .022, cor: W, peso: 700 });
  p.solto('lado', 2.590, .610, {}, g => rs(p, g, .24, .150)); p.solto('can', 3.520, .420, {}, g => { g.strokeStyle = W; g.lineWidth = .006; g.beginPath(); g.ellipse(0, 0, .075, .036, 0, 0, 7); g.stroke(); p._texto(g, 'BELL', .10, { h: .038, cor: W, it: 1, peso: 900 }); }).texto('HEXIS', 'can', 3.520, .325, .17, { h: .050, cor: W, larg: 'expanded', it: 1, peso: 900 }).texto('de.fra', 'can', 3.530, .245, .13, { h: .036, cor: '#d9c62a', it: 1, peso: 900 });
  /* tomada e barbatana: vermelha na frente, a faixa branca que abre para trás e o preto com o nome */
  p.base(VM, 'tomE', 'tomD'); if(n === 11) p.pol('tom', AZ, [[.95, .95], [.95, 1.15], [1.24, 1.15], [1.20, .95]]).topo(AZ, [[.98, 0], [.98, .08], [1.22, .08], [1.22, 0]]);
  p.pol('barb', VM, [[1.5, 1.2], [2.80, 1.2], [2.10, .940], [2.36, .68], [2.40, .4], [1.5, .4]]).pol('barb', BC, [[2.083, .945], [2.748, 1.13], [3.150, 1.13], [2.205, .882], [2.52, .56], [2.44, .56]]);
  p.solto('barb', 2.880, .848, {}, g => { g.save(); g.translate(-.470, 0); g.strokeStyle = W; g.lineWidth = .030; g.beginPath(); g.arc(.020, -.005, .085, .6, 3.6); g.stroke(); forma(g, W, [[.045, .130], [-.005, -.040], [.060, .030], [.085, .110]]); forma(g, '#2f86d8', [[-.010, .110], [-.070, .020], [.010, .040]]); g.restore(); g.translate(.110, 0); p._texto(g, 'SMP RACING', .860, { h: .118, cor: W, it: 1, peso: 800 }); });
  /* placas da asa */
  p.pol('ple', AZ, [[3.40, 1.12], [3.74, 1.12], [3.74, 1.040], [3.40, .990]]).pol('ple', VM, [[3.40, 1.075], [3.74, 1.105], [3.74, 1.12], [3.40, 1.12]]); p.solto('ple', 3.565, .985, {}, g => { p._texto(g, 'BR1', .235, { h: .085, cor: W, it: 1, larg: 'expanded', peso: 900 }); p._texto(g, 'BR1', .220, { h: .072, cor: '#c4161f', it: 1, larg: 'expanded', peso: 900 }); }).logo('michelin', 'ple', 3.670, .66, .10, { cor: W }); miAsa(p);
}
function dragon(p){
  const AZ2 = '#26309b', V2 = '#c81f2e', BR = '#eceef0'; base(p, BR); p.base(PT, 'canE', 'canD');
  p.lado(PT, [[3.22, .52], [3.9, .52], [3.9, 0], [3.22, 0]]);
  /* bico: a faixa azul com as estrelas e o friso vermelho do lado esquerdo */
  p.topo(AZ2, [[-1, -.215], [-.70, -.205], [-.40, -.255], [-.05, -.315], [-.05, .280], [-.265, .245], [-.55, .215], [-.75, .180], [-1, .180]]); risco(p, 'topo', V2, [[-.05, .285], [-.265, .250], [-.55, .218], [-.80, .185]], .012);
  p.topo(V2, [[-.05, -.33], [-.05, .30], [.07, .32], [.07, -.35]]); p.solto('topo', .010, 0, { um: 1 }, g => p._texto(g, p.num, .22, { h: .085, cor: W, f: 'helv', peso: 800 })); for(const [d, r] of [[-.700, .078], [-.500, .088], [-.290, .088]]) estrela(p, 'topo', W, d, 0, r, 90);
  p.solto('cab', -.330, .440, { so: 'D', rot: 28 }, g => { ret(g, W, 0, 0, .100, .064); p._texto(g, 'P1', .070, { h: .046, cor: V2, f: 'helv', peso: 700 }); }); p.solto('cab', -.440, .392, { rot: 28 }, g => { ret(g, V2, 0, 0, .150, .040); p._texto(g, 'MOTUL', .128, { h: .028, cor: W, larg: 'expanded', it: 1, peso: 900 }); });
  p.solto('cab', -.520, .345, { so: 'E', rot: 28 }, g => { g.translate(0, -.016); p._texto(g, 'Dragon', .12, { h: .032, cor: V2, it: 1, peso: 800 }); g.translate(.018, .034); p._texto(g, 'Speed', .10, { h: .032, cor: TX, it: 1, peso: 800 }); });
  const gar = (g, r) => { g.fillStyle = TX; for(let i = 0; i < 20; i++){ g.save(); g.rotate(i * Math.PI / 10); g.fillRect(-r * .075, -r, r * .15, r * .24); g.restore(); } g.strokeStyle = TX; g.lineWidth = r * .24; g.beginPath(); g.arc(0, 0, r * .78, 0, 7); g.stroke(); g.lineWidth = r * .045; g.beginPath(); g.arc(0, 0, r * .56, 0, 7); g.stroke(); p._texto(g, 'I', r * .28, { h: r * .74, cor: TX, f: 'serif', peso: 700 }); };
  for(const s of [1, -1]) p.solto('topo', -.300, .755 * s, {}, g => gar(g, .092)); p.solto('lado', 2.120, .620, {}, g => gar(g, .112));
  estrela(p, 'lado', V2, -.300, .545, .062, 0); estrela(p, 'lado', BR, -.300, .545, .052, 0); p.solto('lado', -.300, .542, {}, g => p._texto(g, '10', .050, { h: .034, cor: V2, f: 'helv', peso: 800 }));
  /* lateral: a faixa sobe do vão até a roda de trás, com três estrelas */
  for(const c of ['lado', 'lam']){ p.pol(c, V2, [[1.36, .300], [1.36, .335], [1.84, .440], [2.90, .690], [2.90, .33], [2.72, .290], [2.15, .150], [1.36, .15]]).pol(c, AZ2, [[1.40, .300], [1.40, .325], [1.84, .420], [2.90, .670], [2.90, .355], [2.72, .312], [2.15, .172], [1.90, .15], [1.40, .15]]); for(const [d, z] of [[2.000, .285], [2.245, .362], [2.490, .425]]) estrela(p, c, W, d, z, .088, 0); }
  escape(p); chapa(p, { reg: 'lam', n: [.700, .270], alt: .250, larg: .290, fundo: V2, p1: [.955, .390] }); p.solto('topo', 1.480, .720, { ler: 'dir' }, g => { p._texto(g, 'DRAGON SPEED', .42, { h: .050, cor: V2, larg: 'expanded', it: 1, peso: 800 }); });
  p.solto('can', 3.560, .345, {}, g => { ret(g, V2, 0, 0, .24, .090); p._texto(g, 'MOTUL', .20, { h: .052, cor: W, larg: 'expanded', it: 1, peso: 900 }); });
  /* cabine branca; estrela com o número no teto */
  estrela(p, 'topo', V2, .690, 0, .160, 0); estrela(p, 'topo', '#b9bfc9', .690, 0, .142, 0); p.solto('topo', .690, 0, { um: 1 }, g => p._texto(g, '10', .13, { h: .066, cor: V2, f: 'helv', peso: 800 }));
  if(p.d.pil) p.texto(String(p.d.pil).toUpperCase(), 'cab', 1.240, .945, .20, { h: .024, cor: TX, larg: 'expanded', peso: 700 });
  p.base(BR, 'tomE', 'tomD').pol('tom', V2, [[.95, .95], [.95, 1.15], [1.060, 1.15], [1.060, .95]]); p.solto('tom', 1.290, 1.048, {}, g => { p._texto(g, 'FORMULAONEIMPORTS', .40, { h: .034, cor: TX, peso: 500 }); });
  /* barbatana: a bandeira americana em diagonal */
  p.pol('barb', BR, [[1.5, 1.2], [1.5, .4], [3.0, .4], [2.888, .610], [2.257, .800], [1.788, .970], [1.30, 1.12], [1.30, 1.2]]).pol('tom', AZ2, [[1.46, 1.10], [2.1, 1.10], [2.1, .87], [1.788, .985]]).pol('barb', V2, [[1.40, 1.115], [2.33, 1.13], [3.300, .805], [3.300, .590], [2.888, .612], [2.257, .800], [1.788, .968]]).pol('barb', AZ2, [[1.46, 1.118], [2.30, 1.13], [3.300, .782], [3.300, .610], [2.888, .634], [2.257, .824], [1.788, .990]]);
  for(const [d, z] of [[1.780, 1.050], [2.010, 1.035], [2.250, .990], [2.500, .915], [2.765, .830], [3.040, .738]]) estrela(p, 'barb', W, d, z, .078, 0);
  p.solto('ple', 3.570, 1.060, {}, g => { p._texto(g, 'Dragon', .17, { h: .042, cor: V2, it: 1, peso: 800 }); g.translate(.03, .042); p._texto(g, 'Speed', .14, { h: .042, cor: W, it: 1, peso: 800 }); }); estrela(p, 'ple', W, 3.560, .905, .072, 0); p.solto('ple', 3.560, .902, {}, g => p._texto(g, '10', .062, { h: .044, cor: V2, f: 'helv', peso: 800 })).logo('michelin', 'ple', 3.670, .66, .10, { cor: W }); miAsa(p);
}
const L = (f, c, aro) => ({ c, aro, f });
export const BR1 = { smp: L(smp, [AZ, '#e9ecef', VM], '#26282b'), dragon: L(dragon, ['#eceef0', '#d0252f', '#26309b'], '#33363a') };
