/* Toyota TS040 Hybrid (2014 e 2015): branco e azul com os filetes vermelhos. Medidas tiradas das fotos do nº 8 em Genebra e Frankfurt e do nº 1 em Goodwood. */
import { K, W, risco, bloco, ret, chapa, banho, miCanto, miAsa, pilotos, wecLogo, mobil } from './_p1.js';
const AZ = '#1c3cbe', VM = '#c4261c', BR = '#f4f4f2', TX = '#17181b', AM = '#1b3f9c';
const aw = (g, l, cor) => { g.strokeStyle = cor; g.lineWidth = l * .11; g.lineCap = 'butt'; g.beginPath(); g.arc(-l * .26, 0, l * .17, .5 * Math.PI, 2 * Math.PI); g.lineTo(-l * .09, l * .17); g.stroke(); g.beginPath(); g.moveTo(.06 * l, -l * .17); g.lineTo(.06 * l, .02 * l); g.arc(l * .15, .06 * l, l * .10, Math.PI, 0, true); g.lineTo(l * .25, -l * .10); g.moveTo(l * .25, .06 * l); g.arc(l * .35, .06 * l, l * .10, Math.PI, 0, true); g.lineTo(l * .45, -l * .17); g.stroke(); };
const tyHy = (p, c, d, v, l, op = {}) => bloco(p, c, d, v, [['TOYOTA', -l * .27, 0, l * .46, { cor: VM }], ['HYBRID', l * .25, 0, l * .48, { cor: AM, it: 1, peso: 900 }]], op);
/* o desenho de luz por cima do azul: linhas finas e claras que se cruzam */
const raios = (p, c, L) => { for(const [a, b] of L) p.pol(c, 'rgba(150,205,255,.55)', [a, b], { linha: .006 }); };
function ts040(p){
  const n = p.num; banho(p, BR); p.base(BR, 'intE', 'intD');
  /* para-lama da frente: azul embaixo, com o filete vermelho */
  p.lado(AZ, [[-1.1, 0], [-1.1, .62], [-.542, .492], [-.317, .425], [-.20, .39], [-.20, 0]]); risco(p, 'lado', VM, [[-.72, .575], [-.542, .516], [-.317, .452], [-.20, .415]], .030);
  p.lado(AZ, [[.20, .02], [.20, .315], [.365, .232], [.586, .150], [.62, .02]]); risco(p, 'lado', VM, [[.26, .312], [.375, .258], [.50, .205], [.585, .170]], .010);
  raios(p, 'lado', [[[-.40, .44], [-.44, .20]], [[-.30, .33], [-.68, .40]], [[-.52, .47], [-.34, .28]]]);
  p.frente(AZ, [[.44, 0], [.44, .40], [.60, .30], [.70, .255], [.80, .285], [.90, .40], [.98, .44], [.98, 0]]);
  p.pol('int', AZ, [[-1, 0], [-1, .30], [-.80, .40], [-.50, .52], [-.20, .60], [.25, .63], [.60, .60], [.60, 0]]); risco(p, 'int', VM, [[-.80, .425], [-.50, .545], [-.20, .625], [.25, .655]], .016);
  p.pol('sai', '#17181b', [[-1, 0], [0, 0], [0, .3], [-1, .3]]);
  /* bico: crista branca, filetes vermelhos e o tapete preto dos dois lados */
  p.topo('#17181b', [[-1.1, .04], [-.88, .075], [-.74, .112], [-.60, .160], [-.42, .172], [-.24, .222], [-.10, .30], [-.08, .52], [-.50, .52], [-1.1, .55]]).frente('#17181b', [[.05, 0], [.05, .20], [.10, .235], [.30, .24], [.50, .24], [.50, 0]]).pol('cab', '#17181b', [[-1.1, 0], [-1.1, .42], [-.62, .42], [-.44, .46], [-.30, .46], [-.30, 0]]);
  p.topo(AZ, [[-.42, .172], [-.24, .222], [-.10, .30], [-.06, .52], [.10, .56], [.32, .56], [.36, .40], [.22, .30], [.10, .24], [-.10, .20], [-.30, .172]]).pol('cab', AZ, [[-.44, .455], [-.30, .455], [0, .52], [.4, .50], [.4, .70], [.1, .66], [-.10, .64], [-.30, .565], [-.44, .50]]);
  risco(p, 'topo', VM, [[-.50, .163], [-.42, .160], [-.30, .160], [-.12, .185], [.08, .225]], .022);
  p.topo(VM, [[-.705, 0], [-.705, .104], [-.60, .142], [-.462, .152], [-.462, 0]]).topo('#17479e', [[-.462, 0], [-.462, .166], [-.372, .176], [-.372, 0]]);
  p.texto(p.lm ? '24h LE MANS' : 'WEC', 'topo', -.414, 0, p.lm ? .29 : .16, { h: .050, cor: W, um: 1, f: 'helv', peso: 800 }).texto(n, 'topo', -.585, 0, .10, { h: .165, cor: W, um: 1, f: 'helv', peso: 800 });
  mobil(p, 'topo', -.738, 0, .165, AM, { um: 1 }); p.solto('topo', -.800, 0, { um: 1 }, g => aw(g, .135, TX)); p.texto('ZENT', 'topo', -.862, 0, .105, { h: .030, cor: VM, um: 1, larg: 'expanded', peso: 900 });
  p.solto('topo', -.285, 0, { um: 1 }, g => { g.strokeStyle = '#e0601c'; g.lineWidth = .010; g.beginPath(); g.moveTo(-.045, .030); g.lineTo(-.045, -.012); g.arc(0, -.012, .045, Math.PI, 0); g.lineTo(.045, .030); g.stroke(); });
  for(const [y, s, f, c] of [[.385, 'P1', W, VM], [-.385, 'HY', VM, W]]) p.solto('topo', -.36, y, {}, g => { ret(g, f, 0, 0, .150, .075); if(f === W){ g.strokeStyle = VM; g.lineWidth = .006; g.strokeRect(-.074, -.032, .148, .064); } p._texto(g, s, .110, { h: .056, cor: c, it: 1, peso: 800 }); });
  tyHy(p, 'int', -.12, .690, .30); p.texto(n, 'int', -.06, .645, 0, { h: .045, cor: VM, f: 'helv', peso: 700 });
  /* cabine: vidro escuro até atrás, faixa branca dos nomes em cima do para-brisa */
  p.topo(K, [[.40, 0], [.40, .20], [.60, .38], [.75, .44], [1.5, .44], [1.76, .24], [1.80, 0]]).topo(BR, [[.50, 0], [.52, .17], [.62, .285], [.78, .30], [.98, .20], [1.30, .10], [1.30, 0]]);
  p.texto('DENSO', 'topo', .745, 0, .34, { h: .055, cor: VM, um: 1, larg: 'expanded', it: 1, peso: 800 }); bloco(p, 'topo', .650, 0, [['TOYOTA', -.120, 0, .21, { cor: VM, it: 1 }], ['HYBRID', .120, 0, .21, { cor: AM, it: 1, peso: 900 }]], { um: 1 });
  /* azul do pé do vidro até a tampa do motor, com a faixa branca dos parceiros no meio */
  p.topo(AZ, [[.12, .30], [.30, .40], [.50, .455], [.52, .80], [.66, .80], [1.00, .87], [1.75, .97], [2.1, .97], [2.4, .60], [2.55, .45], [2.55, .18], [1.9, .36], [1.5, .46], [.70, .46]]).topo(BR, [[.62, .57], [.92, .50], [1.28, .52], [1.56, .62], [1.76, .82], [1.74, .92], [1.42, .72], [1.10, .64], [.80, .66]]);
  p.topo(BR, [[1.72, 0], [1.72, .235], [1.86, .215], [2.05, .165], [2.30, .115], [2.62, .085], [3.8, .06], [3.8, 0]]); risco(p, 'topo', VM, [[1.66, .285], [1.80, .245], [1.96, .200], [2.14, .155], [2.34, .118]], .020);
  /* lateral: azul em cima, filete branco e vermelho, corpo branco */
  const q = [[1.00, .545], [1.12, .505], [1.335, .468], [1.848, .425], [2.10, .604], [2.40, .570], [2.66, .533]];
  p.lado(AZ, [[1.00, .80], ...q, [2.85, .60], [3.00, .62], [3.22, .560], [3.34, .420], [3.8, .335], [3.8, .470], [3.569, .485], [3.256, .574], [2.969, .690], [2.822, .722], [2.642, .738], [2.40, .80]]); risco(p, 'lado', BR, q, .040); risco(p, 'lado', VM, [[1.03, .518], [1.13, .483], [1.34, .446], [1.850, .400], [2.115, .580], [2.40, .550], [2.64, .523]], .022);
  raios(p, 'lado', [[[2.05, .62], [2.20, .72]], [[2.42, .60], [2.33, .74]], [[1.55, .52], [1.95, .48]]]);
  p.solto('lado', 1.335, .478, {}, g => { g.fillStyle = '#0d0e10'; g.beginPath(); g.ellipse(0, 0, .036, .028, 0, 0, 7); g.fill(); });
  p.lado('#b9bab9', [[.98, .46], [1.05, .470], [1.12, .370], [1.36, .235], [1.45, .150], [1.60, .15], [1.44, .28], [1.26, .42], [1.10, .478]]);
  /* para-lama de trás: azul por dentro, branco por fora, com o filete no encontro */
  p.topo(AZ, [[1.70, .56], [1.70, .97], [2.55, .97], [2.70, .76], [3.8, .72], [3.8, .50]]).topo(BR, [[2.52, .97], [2.62, .80], [2.78, .745], [3.2, .725], [3.8, .715], [3.8, 1]]); risco(p, 'topo', VM, [[2.60, .84], [2.78, .735], [3.0, .722]], .016); p.pol('int', AZ, [[1.6, .2], [1.6, .9], [3.8, .9], [3.8, .2]]);
  /* a lateral da cabine fica por cima do que o para-lama pintou */
  p.pol('cab', BR, [[1.70, .60], [1.70, 1.1], [3.8, 1.1], [3.8, .40], [2.4, .40]]).pol('cab', K, [[.40, .70], [.62, .60], [1.44, .60], [1.459, .690], [1.60, .765], [1.83, .884], [1.70, 1.1], [.40, 1.1]]);
  p.pol('cab', AZ, [[.10, .56], [.10, .70], [.40, .69], [.60, .60], [.86, .575], [1.015, .572], [1.371, .566], [1.459, .690], [1.60, .765], [1.83, .884], [2.05, .838], [2.28, .775], [2.48, .700], [2.66, .628], [2.95, .52], [2.95, .30], [.10, .30]]);
  risco(p, 'cab', VM, [[1.50, .905], [1.60, .845], [1.75, .862], [1.86, .892], [2.05, .853], [2.28, .790], [2.48, .714], [2.64, .652]], .016);
  p.topo('#26272a', [[2.55, .10], [2.62, .30], [2.66, .46], [3.8, .52], [3.8, .06], [2.9, .08]]);
  raios(p, 'cab', [[[1.62, .70], [1.90, .80]], [[1.95, .60], [2.10, .80]], [[1.70, .58], [2.20, .66]]]);
  p.solto('cab', 1.711, .709, { so: 'D' }, g => { for(const [r, c] of [[.068, '#121316'], [.052, '#c9c9c7'], [.040, '#8b8c8e'], [.026, '#3a3b3e']]){ g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); } });
  if(p.d.pil) p.texto(String(p.d.pil).toUpperCase(), 'cab', 1.545, .652, .13, { h: .020, cor: W, larg: 'expanded', peso: 700 });
  p.pol('cab', '#1a1b1e', [[2.48, .20], [2.56, .47], [2.9, .47], [3.3, .41], [3.8, .36], [3.8, .20]]);
  /* papelada */
  chapa(p, { reg: 'lado', n: [.885, .305], alt: .275, larg: .350, fundo: VM }); p.solto('lado', .468, .345, {}, g => { ret(g, W, 0, 0, .150, .160); g.strokeStyle = VM; g.lineWidth = .007; g.strokeRect(-.070, -.074, .140, .148); p._texto(g, 'P1', .105, { h: .092, cor: VM, f: 'helv', peso: 700 }); });
  p.solto('lado', .600, .375, {}, g => { for(const y of [-.105, 0, .105]){ g.fillStyle = '#8d8c88'; g.beginPath(); g.arc(0, y, .026, 0, 7); g.fill(); } ret(g, '#8d8c88', 0, 0, .012, .20); });
  bloco(p, 'lado', .457, .570, [['TAKATA', 0, -.026, .19, { cor: TX, peso: 700 }], ['TERENPU', 0, .034, .15, { cor: TX, peso: 700 }]]);
  p.solto('lado', -.410, .575, {}, g => { ret(g, '#17469e', 0, 0, .178, .046); p._texto(g, 'AISIN', .140, { h: .032, cor: W, larg: 'expanded', it: 1, peso: 900 }); }); miCanto(p, -.530, .150, .34);
  p.logo('denso', 'lado', 2.235, .300, .66, { cor: VM, rec: [0, 0, 1, .66] }); p.logo('advics', 'lado', 2.475, .447, .15, { cor: TX }); p.solto('lado', 2.215, .448, {}, g => { ret(g, '#1f7fc4', -.125, 0, .050, .046); g.save(); g.translate(.030, 0); p._linhas(g, ['NIPPON STEEL &', 'SUMITOMO METAL'], .20, { cor: '#3a4a5c', peso: 700, h: .018, e: .024 }); g.restore(); });
  p.solto('lado', 2.530, .632, {}, g => { ret(g, W, 0, 0, .30, .088); p._logo(g, 'wec', .22, { cor: '#17305f' }); }); p.texto('TMG', 'lado', 3.425, .330, .12, { h: .036, cor: TX, larg: 'expanded', peso: 900 }); tyHy(p, 'topo', 3.02, .835, .62, { rot: 90 });
  /* tomada de ar e barbatana */
  p.texto('ZENT', 'tom', .930, 1.020, .16, { h: .040, cor: VM, larg: 'expanded', it: 1, peso: 900 }).texto('AISIN AW', 'tom', 1.205, 1.018, .24, { h: .026, cor: TX, larg: 'expanded', peso: 800 }).texto('zf.com', 'tom', 1.475, 1.016, .11, { h: .026, cor: AM, peso: 700 });
  p.pol('barb', AZ, [[3.8, 1.012], [3.51, 1.015], [3.02, 1.034], [2.80, .945], [2.44, 1.022], [2.28, 1.2], [3.8, 1.2]]); risco(p, 'barb', VM, [[3.51, .990], [3.02, 1.010], [2.79, .915], [2.42, .996], [2.20, 1.035]], .018);
  p.logo('denso', 'barb', 3.12, .868, .46, { cor: VM, rec: [0, 0, 1, .66] }); tyHy(p, 'barb', 3.07, .762, .47); p.solto('barb', 2.14, .925, {}, g => { ret(g, VM, 0, 0, .125, .125); p._texto(g, 'HY', .10, { h: .080, cor: W, peso: 800 }); });
  /* placas da asa */
  p.pol('ple', VM, [[3.3, .880], [3.3, 1.2], [3.8, 1.2], [3.8, .880]]).texto('TOTAL', 'ple', 3.565, .962, .24, { h: .056, cor: W, larg: 'expanded', peso: 800 }).texto('JTEKT', 'ple', 3.575, .795, .155, { h: .046, cor: TX, f: 'serif', peso: 800 }); miAsa(p);
}
const L = m => ({ c: [BR, AZ, m], aro: '#26282c', f: ts040 });
export const TS040 = { ts040a: L(BR), ts040b: L('#d02a22') };
