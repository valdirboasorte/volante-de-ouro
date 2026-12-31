/* LMP1 do WEC (2012 a 2020): o que os carros dividem, e o Toyota TS050. Desenhos tirados de fotos de corrida (Wikimedia Commons) medidas sobre o corpo.
   d = metros atrás do eixo da frente, y = esquerda, z = altura. */
import { michelin, dhl, hy, wecLogo, mobil } from './_wectraco.js';
import { K, W, E, D, deg, risco, t, bloco, forma, claro } from './_casas.js';
export { K, W, E, D, deg, risco, t, bloco, forma, claro, michelin, dhl, hy, wecLogo, mobil };
/* a parede de dentro dos para-lamas é medida deitada a 45°: leva (d, z) do desenho para lá; y = distância da parede até o meio do carro */
export const iv = (z, y = .615) => (z + y) / Math.SQRT2, ivs = (P, y) => P.map(q => [q[0], iv(q[1], y)]);
export const ret = (g, cor, x, y, l, h) => { g.fillStyle = cor; g.fillRect(x - l / 2, y - h / 2, l, h); };
/* chapa do número dos LMP1: vermelha, com o patrocínio da prova em cima, e o quadro "P1" ao lado. o: { n: [d, z], h, alt, larg, p1: [d, z], fundo, cor, topo: 'dhl' | 'lm' | 'wec' | '' } */
export function chapa(p, o = {}){
  const [d, z] = o.n || [.86, .30], l = o.larg || .27, h = o.alt || .25, N = p.num, topo = o.topo || (p.lm ? 'lm' : 'dhl'), c = o.reg || 'lam';
  p.solto(c, d, z, {}, g => { ret(g, o.fundo || '#d3202a', 0, .010, l, h); g.save(); g.translate(0, .020); p._texto(g, N, N.length > 1 ? l * .78 : l * .42, { h: h * .66, cor: o.cor || W, f: 'helv', peso: 800 }); g.restore();
    const y = .010 - h / 2 - .032; if(topo === 'dhl'){ ret(g, '#ffcc08', 0, y, l, .062); g.save(); g.translate(0, y); p._logo(g, 'dhl', l * .72, { txt: 0, rec: null }); g.restore(); } else if(topo === 'lm'){ ret(g, '#17479e', 0, y, l, .062); g.save(); g.translate(0, y); p._texto(g, '24h LE MANS', l * .82, { h: .034, cor: W, f: 'helv', peso: 800 }); g.restore(); } else if(topo === 'wec'){ ret(g, W, 0, y, l, .062); g.save(); g.translate(0, y); p._logo(g, 'wec', l * .6, { cor: '#17305f' }); g.restore(); } });
  if(o.p1) p.solto(o.p1c || c, o.p1[0], o.p1[1], {}, g => { ret(g, W, 0, 0, .135, .125); g.strokeStyle = '#c8202c'; g.lineWidth = .007; g.strokeRect(-.062, -.057, .124, .114); p._texto(g, o.cl || 'P1', .095, { h: .078, cor: '#c8202c', f: 'helv', peso: 700 }); });
}
/* "24h" ou "WEC" no bico e no resto da papelada que todo carro leva: placas, asa, chão */
export const pretos = (p, ...x) => p.base(K, 'funE', 'funD', 'pliE', 'pliD', 'asa', 'B', ...x);
/* o carro todo de uma cor */
export const banho = (p, cor) => { p.base(cor); p.base(cor, 'lamE', 'lamD', 'barbE', 'barbD', 'tomE', 'tomD', 'pleE', 'pleD', 'saiE', 'saiD', 'canE', 'canD'); pretos(p); };
export const miCanto = (p, d, z, l = .30) => michelin(p, 'sai', d, z, l);
export const miAsa = p => { for(const y of [-.55, .55]) p.logo('michelin', 'asa', 3.55, y, .34, { cor: '#e9e9e6', um: 1 }); };
export const pilotos = (p, d, z, cor = '#17181b', l = 0) => { if(p.d.pil) p.texto(String(p.d.pil).toUpperCase(), 'lado', d, z, l, { h: .022, cor, larg: 'expanded', peso: 700 }); };
const TR = '#dd1f26', TK = '#131417', TW = '#f3f3f1';
export const gr = (p, c, d, v, l, cor = '#17181b', op = {}) => p.solto(c, d, v, op, g => { const h = l * .25; forma(g, cor === W ? '#0d0d0f' : '#17181b', [[-l * .5, h / 2], [-l * .44, -h / 2], [-l * .28, -h / 2], [-l * .28, h / 2]]); forma(g, TR, [[-l * .28, h / 2], [-l * .28, -h / 2], [-l * .02, -h / 2], [-l * .08, h / 2]]); g.save(); g.translate(-l * .26, 0); p._texto(g, 'GR', l * .34, { h: h * .70, cor: W, it: 1, larg: 'expanded', peso: 900 }); g.restore(); ['TOYOTA', 'GAZOO', 'Racing'].forEach((s, i) => { g.save(); g.translate(l * .22, (i - 1) * h * .34); p._texto(g, s, l * .40, { h: h * .30, cor, larg: 'expanded', peso: 800 }); g.restore(); }); });
const tyHy = (p, c, d, v, l, op = {}, c1 = TR, c2 = '#1d2f6b') => p.solto(c, d, v, op, g => { g.save(); g.translate(0, -l * .13); p._texto(g, 'TOYOTA', l, { h: l * .20, cor: c1, larg: 'expanded', peso: 800 }); g.restore(); g.translate(0, l * .13); p._texto(g, 'HYBRID', l, { h: l * .20, cor: c2, larg: 'expanded', it: 1, peso: 900 }); });
const aw = (g, p, l, cor) => { g.strokeStyle = cor; g.lineWidth = l * .11; g.lineCap = 'butt'; g.beginPath(); g.arc(-l * .26, 0, l * .17, .5 * Math.PI, 2 * Math.PI); g.lineTo(-l * .09, l * .17); g.stroke(); g.beginPath(); g.moveTo(.06 * l, -l * .17); g.lineTo(.06 * l, .02 * l); g.arc(l * .15, .06 * l, l * .10, Math.PI, 0, true); g.lineTo(l * .25, -l * .10); g.moveTo(l * .25, .06 * l); g.arc(l * .35, .06 * l, l * .10, Math.PI, 0, true); g.lineTo(l * .45, -l * .17); g.stroke(); };
const marcas = (p, o) => {
  p.logo('denso', 'lado', 2.37, .560, .56, { cor: TR, rec: [0, 0, 1, .66] }); p.logo('advics', 'lado', 2.62, .672, .15, { cor: '#17181b' }); p.solto('lado', 2.17, .668, {}, g => { ret(g, '#1f7fc4', -.105, 0, .046, .040); g.save(); g.translate(.035, 0); p._texto(g, 'NIPPON STEEL', .200, { cor: '#3a4a5c', peso: 700 }); g.restore(); });
  p.logo('denso', 'barb', o.den[0], o.den[1], .46, { cor: TR, rec: [0, 0, 1, .66] }); if(o.th) tyHy(p, 'barb', o.th[0], o.th[1], o.th[2] || .21); else bloco(p, 'barb', 2.88, .800, [['TOYOTA', -.125, 0, .22, { cor: TR }], ['HYBRID', .125, 0, .22, { cor: '#1d2f6b', it: 1, peso: 900 }]]); p.solto('barb', 1.985, .965, {}, g => { g.strokeStyle = W; g.lineWidth = .006; g.strokeRect(-.075, -.072, .150, .144); p._texto(g, 'HY', .105, { h: .098, cor: W, peso: 800 }); });
  p.texto('ZENT', 'tom', .955, .996, .21, { h: .058, cor: TR, larg: 'expanded', peso: 900 }).texto('AISIN AW', 'tom', 1.255, .996, .17, { cor: '#17181b', larg: 'expanded', peso: 800 }); p.texto('JTEKT', 'ple', 3.595, .82, .135, { cor: '#17181b', larg: 'expanded', peso: 900 });
  if(p.lm) p.solto('lado', 2.31, .33, {}, g => { ret(g, W, 0, 0, .32, .12); p._logo(g, 'wec', .26, { cor: '#17305f' }); });
};
const noseT = (p, d, l, h, cor) => p.texto(p.num, 'topo', d, 0, l, { h, cor, um: 1, f: 'helv', peso: 800 });
function ts050(p, o){
  const v = o.v; banho(p, TW); p.base(TW, 'intE', 'intD');
  /* para-lama da frente: preto por fora e em cima, branco no canto */
  if(v >= 18){
    p.lado(TK, [[-1.1, 0], [-1.1, .8], [.56, .8], [.66, .600], [.36, .555], [.36, 0]]).lado(TW, [[-.735, .19], [-.575, .515], [-.33, .548], [-.33, .19]]).frente(TK, [[.44, 0], [.44, .8], [1.1, .8], [1.1, 0]]);
    p.topo(TK, [[-1, .60], [-.62, .60], [-.40, .67], [-.15, .74], [.30, .76], [.60, .74], [.60, 1], [-1, 1]]).pol('int', TR, [[-1, .2], [-.80, .43], [-.62, .545], [-.40, .620], [-.10, .655], [.40, .640], [.60, .570], [.60, .2]]);
    /* canais do bico: vermelhos (2018) ou pretos com a faixa vermelha (2019 em diante) */
    const can = [[-1, .062], [-.85, .092], [-.70, .108], [-.50, .158], [-.30, .222], [-.10, .298], [.05, .365], [.18, .42], [.40, .47], [.66, .50], [.60, .60], [.40, .575], [.10, .580], [-.20, .600], [-.5, .595], [-.80, .540], [-1, .52]];
    p.topo(TR, can); if(v > 18) p.topo(TK, [[-1, .062], [-.85, .092], [-.70, .108], [-.50, .158], [-.30, .222], [-.10, .298], [.05, .365], [.30, .455], [.30, .50], [0, .478], [-.30, .440], [-.60, .370], [-1, .340]]);
    p.frente(TR, [[.10, .30], [.10, .8], [.58, .8], [.56, .30]]).topo(TK, [[-1, .055], [-.925, .075], [-.885, .085], [-.865, .20], [-.850, .30], [-.815, .45], [-.80, .56], [-1, .60]]).frente(TK, [[.08, 0], [.08, .335], [.30, .345], [.52, .37], [.52, 0]]);
    if(v > 18) for(const s of [E, D]) p.solto('topo', -.40, s === E ? .30 : -.30, {}, g => { if(s === E){ ret(g, W, 0, 0, .17, .10); p._texto(g, 'P1', .12, { h: .075, cor: TR, it: 1, peso: 800 }); } else { ret(g, TR, 0, 0, .19, .10); p._texto(g, 'HY', .15, { h: .075, cor: W, peso: 800 }); } });
    /* número: painel vermelho no meio do bico */
    if(v > 18){ p.topo(TR, [[-.62, -.01], [-.62, .165], [-.40, .225], [-.30, .245], [-.27, 0]]).topo('#c81d24', [[-.250, 0], [-.255, .250], [-.185, .272], [-.180, 0]]); p.texto('24h  TOTAL', 'topo', -.218, 0, .40, { cor: W, um: 1, peso: 800 }); noseT(p, -.44, .115, .19, W); }
    else { p.topo(TR, [[-.55, 0], [-.55, .14], [-.32, .215], [-.28, 0]]); noseT(p, -.42, .10, .17, W); p.topo(W, [[-.27, 0], [-.27, .235], [-.17, .27], [-.17, 0]]); p.logo('wec', 'topo', -.222, 0, .30, { cor: '#17305f', um: 1 }); }
    p.solto('topo', -.705, 0, { um: 1 }, g => aw(g, p, .155, '#17181b')); p.texto('ZENT', 'topo', -.795, 0, .145, { h: .036, cor: TR, um: 1, larg: 'expanded', peso: 900 }); p.solto('topo', -.880, 0, { um: 1 }, g => { g.fillStyle = '#17181b'; g.beginPath(); g.ellipse(0, 0, .052, .034, 0, 0, 7); g.fill(); p._logo(g, 'toyota', .088, { rec: [0, 0, .262, 1], cor: '#e8e9ec' }); });
    gr(p, 'topo', -.065, 0, .34, '#17181b', { um: 1 }); tyHy(p, 'topo', -.02, -.66, .26, { ler: 'dir' });
    p.solto('topo', -.27, .66, {}, g => { ret(g, W, 0, 0, .15, .10); g.fillStyle = '#d3202a'; g.beginPath(); g.arc(0, 0, .030, 0, 7); g.fill(); });
  } else {
    /* 2016 e 2017: bico todo vermelho, canais pretos e para-lamas brancos */
    p.topo(TR, [[-1.1, 0], [-1.1, .09], [-.80, .115], [-.55, .175], [-.30, .245], [-.10, .330], [.10, .43], [.30, .50], [.30, 0]]).frente(TR, [[0, 0], [0, .5], [.10, .5], [.10, 0]]);
    p.topo(TK, [[-1.1, .08], [-.80, .115], [-.55, .175], [-.30, .245], [-.10, .330], [.10, .43], [.40, .52], [.60, .56], [.40, .56], [.10, .545], [-.30, .50], [-.60, .47], [-1.1, .52]]).frente(TK, [[.09, 0], [.09, .6], [.52, .6], [.52, 0]]);
    p.pol('int', TR, [[-1, .2], [-.80, .40], [-.62, .50], [-.40, .565], [-.10, .600], [.40, .60], [.60, .560], [.60, .2]]);
    /* farol na carenagem preta que sobe até a abertura */
    p.topo(TK, [[-1.1, .52], [-.62, .56], [-.36, .63], [-.20, .68], [-.10, .82], [-.20, .90], [-.45, .86], [-.70, .82], [-1.1, .82]]).lado(TK, [[-1.1, 0], [-1.1, .6], [-.62, .56], [-.71, .35], [-.70, 0]]).frente(TK, [[.52, 0], [.52, .7], [.84, .62], [.85, .20], [.85, 0]]);
    p.lado(TR, [[-.86, .165], [-.66, .205], [-.40, .245], [-.40, .215], [-.60, .165], [-.80, .13]]);
    p.topo(W, [[-.445, 0], [-.445, .175], [-.335, .205], [-.335, 0]]); p.logo('wec', 'topo', -.390, 0, .25, { cor: '#17181b', um: 1 }); noseT(p, -.555, .11, .15, W); mobil(p, 'topo', -.665, 0, .18, W, { um: 1 }); p.solto('topo', -.745, 0, { um: 1 }, g => aw(g, p, .13, W)); p.texto('ZENT', 'topo', -.825, 0, .135, { h: .034, cor: W, um: 1, larg: 'expanded', peso: 900 }); gr(p, 'topo', -.215, 0, .30, W, { um: 1 });
    for(const [y, s, f, c] of [[.27, 'P1', W, TR], [-.27, 'HY', TR, W]]) p.solto('topo', -.52, y, {}, g => { ret(g, f, 0, 0, .15, .085); p._texto(g, s, .115, { h: .060, cor: c, it: 1, peso: 800 }); });
    tyHy(p, 'topo', .02, -.66, .22, { ler: 'dir' }); p.solto('topo', -.10, .72, {}, g => { ret(g, W, 0, 0, .15, .10); g.fillStyle = '#d3202a'; g.beginPath(); g.arc(0, 0, .030, 0, 7); g.fill(); });
  }
  /* cabine */
  const cab = v >= 18 ? TW : TK;
  p.topo(cab, [[.40, 0], [.40, .20], [.60, .36], [.75, .42], [1.4, .42], [1.8, .20], [1.8, 0]]);
  p.lado(TK, [[.64, .93], [.68, .74], [.74, .60], [.82, .572], [1.16, .575], [1.24, .600], [1.44, .608], [1.51, .715], [1.90, 1.08], [1.50, 1.08], [1.32, .89], [1.0, .875], [.80, .905]]); if(v < 18) p.lado(TK, [[.40, .70], [.64, .60], [1.4, .60], [1.55, .74], [1.70, 1.1], [.40, 1.1]]);
  p.topo(TK, [[1.36, 0], [1.30, .28], [1.45, .36], [1.62, .22], [1.86, 0]]).pol('barb', TK, [[1.2, .85], [1.2, 1.2], [1.90, 1.2], [1.53, .73], [1.4, .7]]).pol('tom', TW, [[.7, .9], [1.6, .9], [1.6, 1.1], [.7, 1.1]]); if(v < 18) p.pol('tom', TR, [[.7, .9], [.835, .9], [.835, 1.1], [.7, 1.1]]);
  p.texto('DENSO', 'topo', .735, 0, .34, { h: .055, cor: v >= 18 ? TR : '#e8483c', um: 1, larg: 'expanded', it: 1, peso: 800 }); bloco(p, 'topo', .645, 0, [['TOYOTA', -.145, 0, .25, { cor: TR, it: 1 }], ['HYBRID', .145, 0, .25, { cor: '#2a57a8', it: 1, peso: 900 }]], { um: 1 });
  /* barbatana e tampa do motor */
  if(v === 18){ const q = [[1.52, .72], [1.92, 1.2], [3.7, 1.2], [3.7, 1.035], [3.42, .985]]; p.pol('barb', TR, q).lado(TR, [[1.52, .71], [1.60, .86], [1.92, 1.1], [2.9, 1.1], [2.9, .915]]).topo(TR, [[1.62, .20], [1.80, 0], [2.4, 0], [1.75, .26]]); }
  else if(v > 18){ p.pol('barb', TR, [[1.52, .77], [1.92, 1.2], [2.62, 1.2], [2.44, .80], [2.10, .77]]).lado(TR, [[1.50, .76], [1.60, .88], [1.92, 1.1], [2.60, 1.1], [2.44, .80]]); }
  else { p.pol('barb', TR, [[1.62, .62], [1.62, .80], [1.70, 1.2], [2.30, 1.2], [2.14, .98], [1.92, .84]]).lado(TR, [[1.50, .60], [1.62, .82], [1.72, 1.1], [2.30, 1.1], [2.14, .98], [1.86, .76]]).pol('barb', TK, [[2.14, .955], [2.30, 1.2], [3.7, 1.2], [3.7, 1.02], [2.62, 1.03]]); }
  /* tampa escura embaixo da barbatana e o fundo da cauda */
  p.pol('barb', TK, [[2.70, .30], [2.86, .60], [3.24, .665], [3.60, .70], [3.60, .30]]).topo(TK, [[2.30, .30], [2.60, .18], [3.8, .10], [3.8, .60], [3.50, .60], [3.0, .56], [2.55, .50]]).topo(TK, [[2.62, 0], [2.62, .2], [3.8, .2], [3.8, 0]]).pol('int', TK, [[1.95, .2], [2.4, .60], [2.9, .62], [3.45, .50], [3.8, .44], [3.8, .2]]).pol('cab', TK, [[2.45, .3], [2.62, .56], [2.86, .60], [3.5, .5], [3.5, .3]]);
  /* laterais */
  const red = v >= 18 ? [[2.22, .468], [2.72, .455], [2.72, .1], [1.96, .1], [2.04, .185]] : [[2.10, .455], [2.72, .545], [2.72, .1], [2.05, .1], [2.18, .22]], neg = v >= 18 ? [[.98, .30], [1.06, .335], [1.26, .340], [1.56, .372], [1.84, .438], [2.22, .468], [2.04, .185], [1.96, .1], [.98, .1]] : [[.98, .30], [1.06, .335], [1.30, .340], [1.62, .355], [1.82, .435], [2.12, .455], [2.18, .22], [2.05, .1], [.98, .1]];
  p.lado(TK, neg).lado(TR, red); if(v < 18) p.lado(TK, [[1.60, .53], [1.72, .55], [1.95, .66], [2.05, .70], [1.85, .60], [1.72, .52]]).topo(TK, [[1.40, .60], [1.62, .56], [2.1, .62], [1.95, .70], [1.70, .66]]);
  p.lado(TR, v >= 18 ? [[3.28, .575], [3.8, .595], [3.8, .405], [3.40, .255], [3.28, .24]] : [[3.24, .53], [3.8, .36], [3.8, .26], [3.24, .22]]).pol('can', TK, [[3, 0], [4, 0], [4, 1], [3, 1]]);
  p.pol('lam', v >= 18 ? '#c9cbcd' : TW, [[.5, 0], [1.1, 0], [1.1, .6], [.5, .6]]); if(v >= 18) p.lado('#d6d8da', [[.37, .1], [.37, .56], [.66, .602], [.66, .1]]);
  chapa(p, { n: [.868, .285], alt: .235, larg: .262, p1: [.690, .268], topo: o.topo }); bloco(p, 'lado', .505, .520, [['RAYS', 0, -.012, .17, { cor: '#1d2f8c', it: 1, peso: 900 }], ['TERENPU', 0, .034, .13, { cor: '#17181b' }]]);
  p.solto('lam', .985, .290, {}, g => { [[-.03, '#e8483c'], [.03, '#e8483c'], [.085, '#c9cbcf']].forEach(([y, c]) => { g.fillStyle = c; g.beginPath(); g.arc(-.002, y, .019, 0, 7); g.fill(); }); });
  gr(p, 'lado', 1.40, .425, .29); p.solto('lado', -.475, .470, {}, g => { ret(g, '#17469e', 0, 0, .165, .052); p._texto(g, 'AISIN', .130, { h: .034, cor: W, larg: 'expanded', it: 1, peso: 900 }); }); bloco(p, 'lado', -.480, .330, [['MITSUBISHI', .02, -.014, .13, { cor: '#17181b', peso: 600 }], ['ELECTRIC', .02, .014, .11, { cor: '#17181b', peso: 600 }]]);
  p.pol('sai', '#17181b', [[-1, 0], [0, 0], [0, .3], [-1, .3]]); miCanto(p, -.62, .150, .36);
  /* placas da asa: a ponta de cima vermelha */
  p.pol('ple', TR, v >= 18 ? [[3.3, .985], [3.8, 1.045], [3.8, 1.2], [3.3, 1.2]] : [[3.3, .60], [3.8, .52], [3.8, .60], [3.3, .69]]).pol('ple', TR, v >= 18 ? [[3.59, .42], [3.59, .59], [3.8, .60], [3.8, .43]] : [[3.59, .10], [3.8, .10], [3.8, .10]]);
  p.pol('ple', '#101113', [[3.655, .66], [3.655, .95], [3.70, .95], [3.70, .66]]); if(v < 18) mobil(p, 'ple', 3.60, .955, .14, '#17181b');
  marcas(p, { den: v >= 18 ? [v > 18 ? 2.80 : 2.72, .825] : [2.88, .900], th: v >= 18 ? [v > 18 ? 3.18 : 3.10, .845] : 0 }); pilotos(p, 1.53, .60); miAsa(p);
}
export const LMP1 = {
  ts050a: { c: [TW, TW, TR], aro: '#3a3c40', f: p => ts050(p, { v: 16 }) }, ts050b: { c: [TW, TR, TR], aro: '#3a3c40', f: p => ts050(p, { v: 16 }) },
  ts050c: { c: [TW, TW, TR], aro: '#2c2e32', f: p => ts050(p, { v: 18 }) }, ts050d: { c: [TW, TR, TR], aro: '#2c2e32', f: p => ts050(p, { v: 18 }) },
  ts050e: { c: [TW, TW, TR], aro: '#2c2e32', f: p => ts050(p, { v: 19 }) }, ts050f: { c: [TW, TR, TR], aro: '#2c2e32', f: p => ts050(p, { v: 19 }) }
};
