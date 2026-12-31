/* Os protótipos GTP da IMSA (2023 em diante) que não correm no WEC: Cadillac da Whelen, da Wayne Taylor e da Ganassi.
   Tirados das fotos de Watkins Glen e de Le Mans (Wikimedia Commons). d = metros atrás do eixo da frente, y = esquerda, z = altura. */
import { michelin, bibendum, leds, trama, mobil, gtp, bandeiraUS } from './_wectraco.js';
const K = '#111215', W = '#f3f3f1', V = '#c3152c', CIN = '#8a9099', AM = '#ecc31c', AZ = '#22379a';
const deg = (de, ate, cor, a0 = 0) => { const h = cor.replace('#', ''), c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(','); return { de: [...de, `rgba(${c},${a0})`], ate: [...ate, `rgba(${c},1)`] }; };
/* número branco no quadro preto, com a tira da WeatherTech em cima */
export const quadro = (p, c, d, v, l, op = {}) => p.solto(c, d, v, op, g => { const h = l * (op.k || 1.12); g.fillStyle = '#f2f2ef'; g.fillRect(-l / 2, -h / 2 - l * .20, l, l * .20); g.fillStyle = '#101114'; g.fillRect(-l / 2, -h / 2, l, h); g.save(); g.translate(0, -h / 2 - l * .10); p._texto(g, 'WeatherTech', l * .90, { h: l * .15, cor: '#17181b', peso: 800 }); g.restore(); g.translate(0, l * .01); p._texto(g, p.num, 0, { h: h * .56, cor: '#f6f6f3', f: 'helv', peso: 800 }); });
export const imsaS = (p, c, d, v, l = .10) => p.solto(c, d, v, {}, g => { g.fillStyle = '#17181b'; g.beginPath(); g.moveTo(-l / 2, -l * .30); g.lineTo(l / 2, -l * .30); g.lineTo(l * .36, l * .34); g.lineTo(-l * .36, l * .34); g.fill(); g.save(); g.translate(0, -l * .10); p._texto(g, 'WeatherTech', l * .80, { cor: '#e9e9e6', peso: 700 }); g.restore(); g.translate(0, l * .10); p._texto(g, 'IMSA', l * .44, { cor: '#e9e9e6', it: true, peso: 900 }); });
export const boschH = (p, d, z) => p.caixa('ple', d, z, .190, .130, { cor: '#e4e6e8', r: .012 }, g => { g.save(); g.translate(0, -.036); p._texto(g, 'HYBRID', .140, { h: .030, cor: '#2a2d33', larg: 'expanded', peso: 600 }); g.restore(); g.save(); g.translate(0, -.006); p._texto(g, 'ELECTRIFIED', .120, { h: .010, cor: '#2a2d33', peso: 500 }); g.restore(); g.translate(0, .032); p._logo(g, 'bosch', .150); });
export const vp = (p, c, d, v, l) => p.solto(c, d, v, { rot: -8 }, g => { g.fillStyle = '#f1f1ee'; g.beginPath(); g.ellipse(0, 0, l * .52, l * .36, 0, 0, 7); g.fill(); g.fillStyle = '#c8202c'; g.beginPath(); g.ellipse(0, 0, l * .48, l * .32, 0, 0, 7); g.fill(); g.save(); g.translate(0, -l * .05); p._texto(g, 'VP', l * .46, { h: l * .30, cor: '#23399a', borda: ['#f4f4f1', l * .05], it: true, peso: 900 }); g.restore(); g.translate(l * .06, l * .17); p._texto(g, 'Racing', l * .44, { cor: '#f4f4f1', f: 'script', peso: 700 }); });
/* Cadillac V-Series.R: o que os três têm igual, e as cores de cada um em o */
function cad(p, o){
  const x = o.base, n = +p.num; p.base(x); for(const r of ['ple', 'aba', 'barb']) p.base(K, r + 'E', r + 'D'); p.base(x, 'lamE', 'lamD', 'sta'); p.base(K, 'asa', 'B');
  /* cauda preta: a cor some aos poucos do meio do flanco para trás */
  if(o.fade) o.fade(p); else p.lado(deg([2.10, .62], [2.62, .80], K), [[1.70, .05], [4.2, .05], [4.2, 1.0], [1.70, 1.0]]).topo(deg([1.95, .80], [2.40, .66], K), [[1.70, .28], [4.2, .28], [4.2, 1.05], [1.70, 1.05]]);
  p.topo(K, [[2.72, .38], [4.2, .38], [4.2, 1.05], [2.72, 1.05]]).topo(K, [[3.30, 0], [4.2, 0], [4.2, .5], [3.30, .5]]).lado(K, [[2.92, .05], [4.2, .05], [4.2, 1.0], [2.92, 1.0]]);
  p.pol('int', K, [[2.0, 0], [4.2, 0], [4.2, 1.4], [2.0, 1.4]]).pol('fun', K, [[2.6, 0], [4.2, 0], [4.2, 1.3], [2.6, 1.3]]);
  /* soleira preta com a cunha que sobe atrás do para-lama */
  p.lado(K, [[.60, .05], [.60, .300], [.735, .300], [.80, .455], [1.05, .415], [1.24, .300], [1.76, .285], [1.92, .175], [2.95, .145], [2.95, .05]]).pol('lam', x, [[.30, .05], [.30, .47], [.72, .47], [.86, .30], [1.02, .14], [1.02, .05]]);
  /* dentro do para-lama da frente: as cores da V, sobre preto */
  p.pol('int', K, [[-.27, 1.12], [-.269, 1.025], [-.216, .976], [-.16, .915], [-.09, .868], [.19, .856], [.62, .82], [.62, 1.12]]).pol('int', CIN, [[-.25, .955], [-.13, .84], [.19, .84], [.19, .70], [-.18, .72]]).pol('int', AZ, [[-.21, .984], [-.03, .992], [.074, .931], [-.11, .924]]).pol('int', AM, [[.072, .996], [.52, .975], [.40, .935], [.315, .905], [.207, .868]]);
  p.topo(K, [[-.07, 0], [-.05, .20], [.05, .34], [.16, .44], [.262, .53], [.40, .60], [.40, 0]]);
  o.capo(p); quadro(p, 'topo', -.215, .02, .270, { k: .78 }); p.logo('cadillac', 'topo', -.835, 0, .150, { rec: [.06, 0, .98, .52] });
  /* cabine */
  o.cabine(p); [...'CADILLAC'].forEach((l, i) => { const y = -.290 + i * .083; p.texto(l, 'topo', .592 + y * y * 1.9, y, 0, { h: .058, cor: W, larg: 'expanded', peso: 400, rot: -y * 105 }); }); p.texto('C', 'cab', .750, .876, 0, { h: .044, cor: W, larg: 'expanded', peso: 400, rot: -8 });
  if(p.d.pil) p.texto(String(p.d.pil).toUpperCase(), 'cab', 1.42, .962, 0, { h: .028, cor: o.nomeC || W, f: 'helv', peso: 700 });
  /* chapa do número, selos e patrocínios de todo Cadillac */
  quadro(p, 'lam', .500, .288, .215, {}); imsaS(p, 'lam', .735, .235, .105); p.logo('dallara', 'lado', -.482, .455, .155, { cor: o.claro ? '#17181b' : W }).logo('motul', 'lado', -.485, .268, .155); michelin(p, 'lado', -.480, .170, .240); gtp(p, 1.985, .270); leds(p, [[2.360, .405], [2.600, .405], [2.600, .195], [2.360, .195]]);
  mobil(p, 'lado', 3.690, .640, .330, W); bibendum(p, 3.735, .435, .200, { cor: W }); vp(p, 'lado', 3.560, .375, .155); bandeiraUS(p, 'lado', 3.590, .255, .120); michelin(p, 'aba', 3.690, .195, .335);
  /* barbatana com as cores da V */
  const fx = (cor, d0, d1, z1, z0, k = .10) => p.pol('barb', cor, [[d0, z1], [d1, z1], [d1 + k, z0], [d0 + k, z0]]);
  fx(AM, 2.340, 2.790, 1.005, .942); fx(AM, 2.690, 3.080, .820, .758); fx(o.vF || '#c9242c', 2.915, 3.520, 1.004, .902); fx(CIN, 3.115, 3.550, .878, .830, .08); fx(AZ, 3.245, 3.570, .804, .752, .08); p.texto('CADILLAC', 'barb', 3.133, 1.052, .665, { cor: '#eaeaec', larg: 'expanded', peso: 400, esp: .06 }); if(o.fio) p.pol('barb', o.fio, [[1.70, 1.100], [4.02, 1.100], [4.02, 1.125], [1.70, 1.125]]);
  boschH(p, 3.880, 1.045); p.logo('cadillacv', 'ple', 3.850, .895, .160);
  o.lado(p, n); return p;
}
/* Whelen: vermelho, teto branco com a faixa que desce pela raiz da barbatana */
const WV = '#d3141f'; const whelenT = (p, c, d, v, l, op = {}) => p.solto(c, d, v, op, g => { const e = l; g.fillStyle = op.cor || W; const t = (s, x, h, larg) => { g.save(); g.translate(x * e, (op.pe || 0)); p._texto(g, s, larg * e, { h: h * e, cor: op.cor || W, it: true, larg: 'expanded', peso: 900 }); g.restore(); }; t('W', -.366, .190, .275); g.translate(0, .010 * e); t('HELEN', .118, .150, .745); });
const whelen = p => cad(p, { base: WV, nomeC: '#17181b', capo(){
  p.topo(CIN, [[-.10, .20], [.02, .22], [.30, .52], [.22, .58], [-.02, .46]]); whelenT(p, 'topo', -.560, 0, .760);
}, cabine(){
  p.pol('cab', WV, [[-1, 0], [4.2, 0], [4.2, 1.3], [-1, 1.3]]); for(const c of ['lado', 'cab']) p.pol(c, K, [[.72, .655], [1.264, .653], [1.378, .658], [1.545, .676], [1.560, .74], [1.550, .88], [1.50, .945], [.86, .945], [.60, .835], [.72, .80]]).pol(c, W, [[.88, .935], [1.52, .938], [1.72, .930], [2.30, .770], [2.95, .600], [3.10, .600], [2.40, .840], [1.90, 1.02], [1.70, 1.3], [.80, 1.3]]);
  p.topo(K, [[.30, 0], [.30, .50], [.62, .50], [.72, .30], [.76, 0]]).topo(W, [[.76, 0], [.72, .30], [.90, .42], [1.50, .40], [1.75, .36], [2.4, .20], [3.0, .14], [3.2, .12], [3.2, 0]]).topo(K, [[1.62, 0], [1.62, .16], [2.2, .10], [3.2, .06], [3.2, 0]]);
}, lado(){
  whelenT(p, 'lado', 1.560, .440, 1.080, { rot: -1.5 }); bibendum(p, .330, .600, .150, { cor: W }); p.lado(W, [[1.72, .735], [2.42, .655], [2.42, .640], [1.72, .715]]).topo(W, [[1.75, .800], [2.46, .720], [2.46, .705], [1.75, .775]]); p.pol(['lado', 'cab'], AM, [[.66, .610], [.92, .625], [.96, .570], [.72, .545]]); whelenT(p, 'asa', 3.850, 0, 1.450, { ler: 'tras' });
  p.pol('ple', V, [[3.76, 1.150], [3.985, 1.150], [3.985, 1.118], [3.76, 1.118]]);
} });
/* Whelen de 2023 e 2024: só a frente é vermelha; o flanco escurece na porta e o nome fica no ombro do para-lama de trás */
const whelen23 = p => cad(p, { base: WV, nomeC: '#17181b', fade(){
  p.lado(deg([1.22, .52], [1.92, .66], K), [[1.10, .05], [4.2, .05], [4.2, 1.0], [1.10, 1.0]]).topo(deg([1.20, .80], [1.80, .70], K), [[1.10, .24], [4.2, .24], [4.2, 1.05], [1.10, 1.05]]).topo(K, [[1.95, 0], [4.2, 0], [4.2, .30], [1.95, .30]]);
}, capo(){ whelenT(p, 'topo', -.560, 0, .760); }, cabine(){
  p.pol('cab', WV, [[-1, 0], [4.2, 0], [4.2, 1.3], [-1, 1.3]]); for(const c of ['lado', 'cab']) p.pol(c, deg([1.10, .60], [1.50, .66], K), [[1.05, .30], [4.2, .30], [4.2, 1.3], [1.05, 1.3]]).pol(c, K, [[.72, .655], [1.264, .653], [1.378, .658], [1.545, .676], [4.2, .56], [4.2, 1.3], [1.50, .945], [.86, .945], [.60, .835], [.72, .80]]).pol(c, W, c === 'cab' ? [[.88, .935], [1.52, .938], [1.72, .930], [2.30, .770], [2.95, .600], [3.10, .600], [2.40, .840], [1.90, 1.02], [1.70, 1.3], [.80, 1.3]] : [[.88, .935], [1.52, .938], [1.72, .930], [2.05, .840], [2.05, 1.3], [.80, 1.3]]); p.pol('cab', K, [[2.55, 0], [4.2, 0], [4.2, .60], [2.95, .595], [2.55, .60]]).pol('fun', K, [[1.6, 0], [4.2, 0], [4.2, 1.3], [1.6, 1.3]]);
  p.pol('cab', K, [[.30, .60], [.74, .66], [.92, .93], [.92, 1.02], [.30, 1.02]]);
  p.topo(K, [[.30, 0], [.30, .50], [.62, .56], [.96, .56], [.90, .42], [.72, .30], [.76, 0]]).topo(W, [[.76, 0], [.72, .30], [.90, .42], [1.50, .40], [1.75, .36], [2.4, .20], [3.0, .14], [3.2, .12], [3.2, 0]]).topo(K, [[1.62, 0], [1.62, .16], [2.2, .10], [3.2, .06], [3.2, 0]]);
}, lado(){
  const r = (cor, d0, d1, z0, z1, e = .012) => p.lado(cor, [[d0, z0 - e], [d0 + .02, z0 + e], [d1, z1 + e], [d1 - .03, z1 - e]]); r('#e0202c', 1.02, 2.62, .452, .464, .010); r(W, 1.34, 2.08, .508, .520, .008); r(W, 1.12, 1.56, .372, .378, .014); r(W, 1.22, 1.62, .326, .331, .008); r(W, .74, 1.04, .452, .446, .018);
  for(const c of ['lado', 'cab']) p.pol(c, W, [[1.52, .700], [1.96, .700], [1.96, .724], [1.54, .724]]).pol(c, '#e0202c', [[1.58, .744], [1.92, .744], [1.92, .752], [1.58, .752]]).pol(c, W, [[.66, .668], [1.00, .676], [.98, .706], [.70, .706]]);
  whelenT(p, 'lado', 2.395, .562, .720, { rot: -1 }); p.logo('cadillacv', 'lado', .305, .640, .120, { cor: W }); p.texto('CADILLAC RACING', 'lado', .315, .600, .110, { cor: W, larg: 'expanded', peso: 600 }); whelenT(p, 'asa', 3.850, 0, 1.450, { ler: 'tras' });
  p.pol('ple', V, [[3.66, 1.150], [3.985, 1.150], [3.985, 1.118], [3.66, 1.118]]);
} });
/* Wayne Taylor: DEX no cromado (nº 40) e no azul (nº 10) */
const dex = (p, c, d, v, l, cor, op = {}) => p.solto(c, d, v, op, g => { g.transform(1, 0, -.20, 1, 0, 0); const h = l * .22, q = P => { g.beginPath(); P.forEach((r, i) => g[i ? 'lineTo' : 'moveTo'](r[0] * l, r[1] * h)); g.closePath(); g.fill(); }; g.fillStyle = cor; g.beginPath(); g.moveTo(-.50 * l, -.5 * h); g.lineTo(-.29 * l, -.5 * h); g.quadraticCurveTo(-.165 * l, -.5 * h, -.165 * l, -.05 * h); g.quadraticCurveTo(-.165 * l, .5 * h, -.32 * l, .5 * h); g.lineTo(-.50 * l, .5 * h); g.closePath(); g.moveTo(-.405 * l, -.22 * h); g.lineTo(-.405 * l, .23 * h); g.lineTo(-.33 * l, .23 * h); g.quadraticCurveTo(-.262 * l, .23 * h, -.262 * l, -.02 * h); g.quadraticCurveTo(-.262 * l, -.22 * h, -.31 * l, -.22 * h); g.closePath(); g.fill('evenodd');
  q([[-.150, -.5], [.150, -.5], [.150, -.24], [-.060, -.24], [-.060, -.12], [.130, -.12], [.130, .11], [-.060, .11], [-.060, .24], [.155, .24], [.155, .5], [-.150, .5]]); q([[.170, -.5], [.285, -.5], [.345, -.17], [.415, -.5], [.525, -.5], [.405, .0], [.525, .5], [.410, .5], [.340, .17], [.265, .5], [.155, .5], [.285, .0]]); });
const wtr = (p, a) => { const x = a ? '#0b62d6' : '#c9ccd0', cd = a ? W : '#d3202b'; return cad(p, { base: x, claro: !a, fio: a ? '#1b50c8' : V, capo(){
  if(a) p.topo('#0a3fae', [[-.52, .10], [-.10, .20], [.02, .34], [-.12, .44], [-.50, .30]]).topo('#1f86e8', [[-.95, 0], [-.70, 0], [-.62, .40], [-.66, .72], [-.90, .55]]); else p.topo('#e6e8ea', [[-.95, 0], [-.62, 0], [-.50, .40], [-.60, .74], [-.92, .55]]).topo('#9aa0a8', [[-.36, .20], [-.05, .24], [.04, .38], [-.22, .44]]);
  dex(p, 'topo', -.490, .020, .480, cd, { rot: 0 }); p.texto('WTR', 'topo', -.915, 0, .100, { cor: a ? W : '#1f2126', it: true, larg: 'expanded', peso: 900 });
}, cabine(){
  p.pol('cab', x, [[-1, 0], [4.2, 0], [4.2, 1.3], [-1, 1.3]]); for(const c of ['lado', 'cab']) p.pol(c, K, [[.72, .655], [1.264, .653], [1.378, .658], [1.545, .676], [1.560, .74], [1.550, .88], [1.62, 1.0], [2.2, .90], [2.9, .66], [3.2, .60], [3.2, 1.3], [.40, 1.3], [.40, .835], [.72, .80]]).pol(c, deg([1.86, .80], [2.30, .96], K), [[1.60, .60], [3.2, .56], [3.2, 1.3], [1.60, 1.3]]);
  p.topo(K, [[.30, 0], [.30, .50], [.60, .50], [.93, .485], [1.25, .465], [1.51, .420], [1.90, .30], [2.6, .20], [3.2, .16], [3.2, 0]]);
}, lado(){
  dex(p, 'lado', 1.560, .430, .780, cd, { rot: -2 }); dex(p, 'lado', .330, .640, .170, a ? '#cfe3fb' : cd); p.lado(a ? W : V, [[1.50, .705], [2.42, .655], [2.42, .642], [1.50, .688]]).topo(a ? W : V, [[1.75, .800], [2.46, .720], [2.46, .705], [1.75, .775]]); p.pol(['lado', 'cab'], AM, [[.70, .610], [.88, .620], [.90, .592], [.74, .582]]);
  p.pol('ple', a ? '#1b50c8' : V, [[3.70, 1.150], [3.985, 1.150], [3.985, 1.122], [3.70, 1.122]]); dex(p, 'asa', 3.850, 0, 1.100, a ? W : '#d3202b', { ler: 'tras' });
} }); };
/* Ganassi: a frente de uma cor (amarela no 01, azul no 02) que vira preto pela retícula na porta, com os riscos de velocidade */
const ganassi = (p, y) => { const x = y ? '#f2c11a' : '#1f49b4'; return cad(p, { base: x, claro: y, fade(){
  p.lado(K, [[1.84, .05], [4.2, .05], [4.2, 1.0], [1.84, 1.0]]); trama(p, 'lado', [[1.28, .05], [1.90, .05], [1.90, 1.0], [1.28, 1.0]], K, (d, z) => (d - 1.36 + (z - .50) * .30) / .46); p.topo(K, [[1.80, .24], [4.2, .24], [4.2, 1.05], [1.80, 1.05]]); trama(p, 'topo', [[1.25, .50], [1.84, .50], [1.84, 1.02], [1.25, 1.02]], K, d => (d - 1.30) / .46);
}, capo(){ p.solto('topo', -.350, .30, { rot: 14 }, g => { p._texto(g, 'CADILLAC RACING', .150, { cor: '#17181b', larg: 'expanded', peso: 600 }); }); }, cabine(){
  p.pol('cab', x, [[-1, 0], [4.2, 0], [4.2, 1.3], [-1, 1.3]]); for(const c of ['lado', 'cab']){ p.pol(c, K, [[.72, .655], [1.264, .653], [1.378, .658], [1.42, .64], [1.42, .56], [4.2, .50], [4.2, 1.3], [1.46, 1.3], [1.42, .965], [.86, .945], [.60, .835], [.72, .80]]); trama(p, c, [[1.05, .50], [1.46, .50], [1.46, .655], [1.05, .655]], K, d => (d - 1.10) / .36); }
  p.topo(K, [[.30, 0], [.30, .50], [.62, .50], [.72, .30], [.76, 0]]).topo(K, [[1.44, 0], [1.44, .50], [2.6, .30], [3.2, .16], [3.2, 0]]);
}, lado(){
  const r = (cor, d0, d1, z0, z1, e = .013) => p.lado(cor, [[d0, z0 - e], [d0, z0 + e * .6], [d1, z1 + e * .6], [d1 - .03, z1 - e]]); r('#d8262c', .98, 2.52, .535, .560, .012); r(W, .92, 1.34, .575, .590, .011); r(W, 1.24, 1.56, .468, .476, .012); r(W, 1.10, 1.36, .415, .422, .010); r(W, 1.62, 1.86, .610, .618, .010); p.pol('cab', W, [[1.76, .840], [1.94, .815], [1.93, .800], [1.75, .824]]).pol('cab', W, [[2.02, .770], [2.20, .742], [2.19, .728], [2.01, .755]]);
  p.logo('cadillacv', 'lado', .305, .625, .135).texto('CADILLAC RACING', 'lado', .315, .585, .115, { cor: y ? '#17181b' : W, larg: 'expanded', peso: 600 }); p.logo('eq-ganassi', 'lado', 3.735, .245, .110, { cor: W }); p.pol('ple', x, [[3.70, 1.150], [3.985, 1.150], [3.985, 1.122], [3.70, 1.122]]);
} }); };
/* ── Acura ARX-06: o que todos têm igual. o: { base, claro, fundo (parte de baixo), pontaAba, w cor das letras do bico } ── */
const NB = '#eef0f1', RS = '#dd1c8a', AZM = '#2b5fd6', emblemaA = (p, c, d, v, l, cor, op = {}) => p.solto(c, d, v, op, g => { g.strokeStyle = cor; g.lineWidth = l * .055; g.beginPath(); g.ellipse(0, 0, l * .5, l * .44, 0, 0, 7); g.stroke(); g.lineWidth = l * .085; g.beginPath(); g.moveTo(-l * .22, l * .33); g.lineTo(-l * .03, -l * .34); g.lineTo(l * .03, -l * .34); g.lineTo(l * .22, l * .33); g.stroke(); g.lineWidth = l * .06; g.beginPath(); g.moveTo(-l * .10, l * .12); g.lineTo(l * .10, l * .12); g.stroke(); });
const acuraTS = (p, d, z) => { p.solto('barb', d, z, {}, g => { emb0(g, -.325, .072, W); g.save(); g.translate(-.125, 0); p._texto(g, 'ACURA', .300, { cor: W, larg: 'expanded', peso: 700 }); g.restore(); g.translate(.215, 0); typeS0(p, g, .230, W); }); };
const typeS = (p, c, d, v, l, cor, op = {}) => p.solto(c, d, v, op, g => typeS0(p, g, l, cor));
const typeS0 = (p, g, l, cor) => {   g.save(); g.translate(-l * .20, 0); p._texto(g, 'Type', l * .52, { cor, it: true, peso: 500 }); g.restore(); g.translate(l * .30, 0); g.fillStyle = '#e02a2a'; g.beginPath(); for(const [i, [x, y]] of [[-.02, -.13], [.24, -.13], [.21, -.05], [.05, -.05], [.045, -.03], [.20, -.03], [.16, .13], [-.12, .13], [-.09, .05], [.08, .05], [.085, .03], [-.07, .03]].entries()) g[i ? 'lineTo' : 'moveTo'](x * l, y * l); g.fill(); };
const curbA = (p, c, d, v, l, cor = W) => p.solto(c, d, v, {}, g => { g.save(); g.translate(0, -l * .10); p._texto(g, 'CURB', l, { h: l * .30, cor, larg: 'condensed', peso: 800 }); g.restore(); g.fillStyle = cor; g.fillRect(-l * .5, l * .095, l, l * .018); g.translate(0, l * .19); p._texto(g, 'AGAJANIAN', l * .98, { h: l * .085, cor, larg: 'expanded', peso: 700 }); });
const LC2 = ['lado', 'cab'];
const emb0 = (g, x, l, cor) => { g.save(); g.translate(x, 0); g.strokeStyle = cor; g.lineWidth = l * .055; g.beginPath(); g.ellipse(0, 0, l * .5, l * .44, 0, 0, 7); g.stroke(); g.lineWidth = l * .085; g.beginPath(); g.moveTo(-l * .22, l * .33); g.lineTo(-l * .03, -l * .34); g.lineTo(l * .03, -l * .34); g.lineTo(l * .22, l * .33); g.stroke(); g.lineWidth = l * .06; g.beginPath(); g.moveTo(-l * .10, l * .12); g.lineTo(l * .10, l * .12); g.stroke(); g.restore(); };
/* emblema + ACURA (l = largura toda) e, se tp, o Type S ao lado ou embaixo */
const acura = (p, c, d, v, l, cor = W, op = {}) => p.solto(c, d, v, op, g => { const e = l * .17; emb0(g, -l * .5 + e * .5, e, cor); g.translate(l * .095, 0); p._texto(g, 'ACURA', l * .80, { h: l * .135, cor, larg: 'expanded', peso: 700 }); });
function arx(p, o){
  p.base(o.base); for(const r of ['ple', 'barb']) p.base(o.asa || K, r + 'E', r + 'D'); p.base(K, 'lamE', 'lamD', 'abaE', 'abaD', 'asa', 'B', 'sta');
  o.pinta(p);
  /* canto de baixo do bico, soleira e o que fica escondido */
  p.lado(K, [[-.36, .345], [-.386, .343], [-.622, .210], [-.755, .150], [-.90, .10], [-.90, .02], [-.36, .02]]).lado(o.canto || K, [[-.36, .345], [-.386, .343], [-.600, .222], [-.36, .272]]).lado(K, [[.35, .02], [.35, .165], [2.80, .188], [2.80, .02]]).pol('fun', K, [[2.55, 0], [4.2, 0], [4.2, 1.3], [2.55, 1.3]]).pol('aba', o.canto || K, [[-.36, .345], [-.386, .343], [-.600, .222], [-.36, .272]]);
  /* bico, capô e vidro */
  emblemaA(p, 'topo', -.945, 0, .125, o.emb || W); quadro(p, 'topo', -.235, 0, .330, { k: .56 }); [...'ACURA'].forEach((l, i) => { const y = -.150 + i * .075; p.texto(l, 'topo', .598 + y * y * 1.5, y, 0, { h: .062, cor: W, larg: 'expanded', peso: 600, rot: -y * 95 }); });
  p.topo(K, [[.075, 0], [.095, .15], [.17, .26], [.27, .345], [.45, .42], [.62, .53], [1.05, .53], [1.30, .51], [1.47, .47], [1.47, .445], [1.10, .440], [.92, .395], [.84, .350], [.745, .290], [.690, .200], [.655, .10], [.645, 0]]);
  if(p.d.pil) p.texto(String(p.d.pil).split(' ').pop().toUpperCase(), 'cab', 1.13, .962, 0, { h: .026, cor: o.nomeC || '#17181b', f: 'helv', peso: 700 });
  /* chapa do número, selos e patrocínios de todo Acura */
  quadro(p, 'lam', .845, .268, .275, { k: .90 }); imsaS(p, 'lam', .560, .340, .110); p.logo('motul', 'lado', -.470, .235, .150); michelin(p, 'lado', -.500, .150, .235); gtp(p, 2.630, .268);
  boschH(p, 3.830, 1.045); if(!o.pleA){ acura(p, 'ple', 3.835, .845, .235); typeS(p, 'ple', 3.840, .795, .130, W); } vp(p, 'aba', 3.790, .195, .125); if(o.led !== 0) leds(p, [[2.005, .388], [2.208, .388], [2.208, .226], [2.005, .226]]);
  o.lado(p); return p;
}
/* Meyer Shank de 2023: branco na frente, rosa atrás e preto embaixo, com riscos azuis (AutoNation e SiriusXM) */
const msr23 = p => arx(p, { base: NB, canto: AZM, emb: '#17181b', pinta(){
  p.pol('int', RS, [[1.5, .3], [1.5, 1.4], [4.2, 1.4], [4.2, .3]]);
  p.topo(RS, [[2.0, 0], [2.0, 1.1], [4.2, 1.1], [4.2, 0]]).pol(LC2, RS, [[1.50, .660], [1.80, .788], [2.0, .800], [2.70, .790], [4.2, .80], [4.2, .55], [2.05, .55], [2.0, .660]]);
  /* preto de baixo, faixa rosa e riscos azuis */
  p.lado(K, [[.33, .02], [.33, .412], [.56, .432], [.82, .484], [1.02, .490], [1.10, .497], [1.50, .492], [2.0, .452], [2.82, .372], [2.82, .02]]).lado(AZM, [[1.00, .505], [1.10, .556], [1.45, .580], [1.75, .585], [1.62, .560], [1.30, .532], [1.05, .500]]).lado(RS, [[.50, .432], [.72, .492], [.84, .490]]).lado(RS, [[1.02, .502], [1.40, .552], [1.75, .572], [2.10, .585], [2.60, .56], [2.84, .47], [2.84, .378], [2.30, .435], [1.70, .492], [1.30, .512]]);
  p.lado(AZM, [[1.10, .487], [1.50, .478], [2.0, .436], [2.80, .330], [2.80, .218], [2.40, .222], [2.56, .262], [2.30, .305], [2.05, .385], [1.50, .458]]).lado(NB, [[1.10, .476], [1.28, .440], [1.395, .480], [1.98, .338], [1.98, .305], [1.40, .455], [1.275, .418], [1.12, .470]]).lado(NB, [[2.00, .218], [2.20, .288], [2.33, .256], [2.18, .232]]);
  p.lado(K, [[2.06, .588], [2.55, .612], [2.86, .592], [2.86, .52], [2.60, .530]]).lado(AZM, [[2.10, .590], [2.58, .632], [2.86, .606], [2.86, .592], [2.58, .616]]).lado(AZM, [[2.32, .560], [2.86, .522], [2.86, .500], [2.60, .520]]).lado(NB, [[2.19, .571], [2.60, .603], [2.88, .565], [2.60, .534]]);
  p.lado(K, [[3.40, .625], [3.52, .612], [3.80, .560], [4.0, .56], [4.0, .02], [3.40, .02]]).lado(NB, [[3.40, .610], [3.79, .548], [3.79, .530], [3.52, .533], [3.40, .57]]).lado(AZM, [[3.48, .500], [3.73, .474], [3.52, .375], [3.48, .375]]);
  /* cabine: preto em volta dos vidros, a flecha branca, o azul e a espinha preta */
  p.pol(LC2, K, [[.33, .68], [.33, .80], [.42, .870], [.60, .915], [.95, .936], [1.475, .940], [1.62, .945], [2.05, .905], [1.80, .69], [1.34, .682], [.66, .682]]).pol(LC2, NB, [[1.475, .955], [1.62, .945], [1.76, .952], [2.12, .902], [2.30, .84], [2.12, 1.0], [1.80, 1.06], [1.475, 1.045]]);
  p.pol(LC2, AZM, [[1.44, .668], [1.74, .862], [2.12, .846], [2.64, .772], [2.30, .772], [2.0, .797], [1.80, .787], [1.56, .660]]).pol(LC2, NB, [[1.33, .686], [1.57, .895], [1.80, .902], [2.36, .845], [2.10, .858], [1.74, .872], [1.63, .850], [1.42, .690]]);
  p.pol(LC2, RS, [[1.02, 1.022], [1.46, 1.050], [1.60, 1.040], [1.60, 1.3], [1.02, 1.3]]).pol(LC2, K, [[1.10, 1.058], [1.48, 1.060], [1.80, 1.040], [2.12, .952], [2.52, .802], [2.75, .73], [3.3, .60], [3.3, 1.3], [1.10, 1.3]]).pol(LC2, AZM, [[1.80, 1.036], [2.12, .945], [2.52, .795], [2.44, .800], [2.10, .926]]);
  p.lado(NB, [[1.0, .668], [1.60, .640], [2.0, .628], [2.0, .60], [1.60, .592], [1.10, .60], [.66, .62], [.66, .675]]).lado(AZM, [[.62, .668], [.80, .630], [1.02, .622], [.80, .648]]).lado(K, [[.74, .690], [1.32, .668], [1.60, .650], [1.30, .656], [.78, .676]]);
  p.topo(K, [[1.05, 0], [1.05, .15], [1.8, .10], [3.4, .03], [3.4, 0]]).topo(NB, [[.645, 0], [.655, .10], [.690, .200], [.745, .290], [.84, .345], [1.05, .320], [1.0, 0]]).topo(AZM, [[.66, .02], [.66, .10], [.88, .13], [1.02, .10], [.86, .06]]).topo(AZM, [[.66, -.02], [.66, -.10], [.88, -.13], [1.02, -.10], [.86, -.06]]);
  /* lâmina do bico: azul e rosa; faixa azul dentro do para-lama */
  p.frente(AZM, [[.16, .335], [.38, .345], [.42, .410], [.28, .412], [.205, .402]]).frente(RS, [[.38, .345], [.80, .370], [.86, .450], [.73, .424], [.42, .411]]).topo(AZM, [[-.66, .665], [-.60, .715], [-.46, .675], [-.20, .640], [.30, .655], [.30, .640], [-.20, .620], [-.50, .600]]).pol('int', AZM, [[-.68, .828], [-.60, .912], [-.45, .918], [-.20, .922], [.33, .950], [.33, .940], [0, .898], [-.30, .852], [-.66, .816]]);
}, lado(){
  p.logo('autonation', 'topo', -.850, 0, .500, { cor: '#17181b' }).logo('acura', 'topo', -.520, -.02, .270, { cor: '#17181b', ext: 'p' }); typeS(p, 'topo', -.445, .06, .150, '#17181b'); for(const s of [1, -1]) p.logo('siriusxm', 'topo', -.735, s * .430, .235, { cor: '#1f3f9c', rot: s * -14 });
  p.logo('autonation', 'lado', 2.510, .690, .660, { cor: W }); p.solto('lado', .620, .555, {}, g => { g.fillStyle = '#1d3f8c'; g.beginPath(); g.moveTo(-.050, .050); g.lineTo(0, -.052); g.lineTo(.050, .050); g.lineTo(.018, .050); g.lineTo(-.004, .002); g.lineTo(-.022, .050); g.fill(); }); p.solto('lado', .470, .556, {}, g => { for(const [t, y, x] of [['ARCTIC', -.022, 0], ['WOLF', .022, .015]]){ g.save(); g.translate(x, y); p._texto(g, t, t === 'WOLF' ? .115 : .165, { h: .040, cor: '#17181b', f: 'helv', peso: 500 }); g.restore(); } });
  p.solto('lado', 1.10, .298, {}, g => { g.fillStyle = '#e6c61c'; g.beginPath(); g.ellipse(0, 0, .058, .034, 0, 0, 7); g.fill(); g.fillStyle = '#c02229'; g.beginPath(); g.moveTo(-.025, .004); g.lineTo(0, -.024); g.lineTo(.025, .004); g.fill(); g.translate(0, .010); p._texto(g, 'PENNZOIL', .092, { cor: '#17181b', peso: 800 }); }).texto('AERO', 'lado', 1.12, .215, .160, { cor: W, larg: 'expanded', peso: 700 }).texto('ELS STUDIO 3D', 'lado', 1.68, .255, .330, { cor: '#8d9298', it: true, larg: 'expanded', peso: 500 });
  p.solto('cab', 2.075, .770, {}, g => { g.strokeStyle = W; for(let i = 0; i < 24; i++){ const a = i * Math.PI / 12; g.lineWidth = .007; g.beginPath(); g.moveTo(Math.cos(a) * .050, Math.sin(a) * .050); g.lineTo(Math.cos(a) * .092, Math.sin(a) * .092); g.stroke(); } g.lineWidth = .006; g.beginPath(); g.arc(0, 0, .097, 0, 7); g.stroke(); p._texto(g, 'LIBERTY', .150, { cor: W, peso: 800 }); }); curbA(p, 'cab', 2.300, .800, .150);
  p.logo('siriusxm', 'barb', 2.950, 1.030, .880, { cor: '#eceef0' }); acuraTS(p, 2.950, .895); bibendum(p, 3.560, .470, .160, { cor: W });
} });
/* desenhos dos patrocinadores de 2025 */
const phillips0 = (p, g, l, op = {}) => { const E = k => { g.beginPath(); for(const [i, [x, y]] of [[-.44, -.36], [-.28, -.46], [0, -.40], [.28, -.46], [.44, -.36], [.38, -.10], [.46, .16], [.34, .36], [0, .50], [-.34, .36], [-.46, .16], [-.38, -.10]].entries()) g[i ? 'lineTo' : 'moveTo'](x * l * k, y * l * k); g.closePath(); }; g.lineJoin = 'round'; E(1.08); g.fillStyle = op.b || '#17181b'; g.fill(); E(1.0); g.fillStyle = W; g.fill(); g.save(); E(.90); g.clip(); g.fillStyle = '#d2202c'; g.fillRect(-l, -l * .10, 2 * l, l); g.restore(); g.save(); g.translate(0, -l * .22); p._texto(g, 'PHILLIPS', l * .66, { h: l * .15, cor: '#17181b', peso: 900 }); g.restore(); g.translate(0, l * .13); p._texto(g, '66', l * .56, { h: l * .36, cor: W, peso: 900 }); };
const phillips = (p, c, d, v, l, op = {}) => p.solto(c, d, v, op, g => phillips0(p, g, l, op));
const kendall = (p, c, d, v, l, op = {}) => p.solto(c, d, v, op, g => { g.fillStyle = W; g.beginPath(); g.arc(0, 0, l * .5, 0, 7); g.fill(); g.fillStyle = '#d2202c'; g.beginPath(); g.arc(0, 0, l * .46, 0, 7); g.fill(); g.fillStyle = g.strokeStyle = W; g.lineCap = 'round'; g.lineWidth = l * .085; for(const [x, y] of [[-.13, -.32], [.10, -.34]]){ g.beginPath(); g.moveTo(-l * .01, l * .02); g.lineTo(x * l, y * l); g.stroke(); } g.beginPath(); g.ellipse(-l * .01, l * .09, l * .135, l * .15, 0, 0, 7); g.fill(); g.fillRect(-l * .075, l * .18, l * .14, l * .18); g.strokeStyle = '#d2202c'; g.lineWidth = l * .022; for(const y of [.03, .10]){ g.beginPath(); g.moveTo(-l * .02, l * y); g.lineTo(l * .12, l * y); g.stroke(); } });
const robo0 = (g, l, op = {}) => { const e = (x, y, a, b, cor, r = 0) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x * l, y * l, a * l, b * l, r, 0, 7); g.fill(); }; if(op.corpo !== 0){ e(0, .52, .24, .20, '#dfe6f0'); e(0, .55, .13, .14, '#2458c4'); } e(0, 0, .50, .46, '#eef3f8'); e(.02, .05, .39, .32, '#12204a'); e(-.15, .05, .105, .13, '#e9f3fb'); e(.19, .05, .105, .13, '#e9f3fb'); e(-.15, .06, .055, .07, '#1d2c5e'); e(.19, .06, .055, .07, '#1d2c5e'); g.strokeStyle = '#1a43b4'; g.lineWidth = l * .035; g.beginPath(); g.ellipse(0, 0, l * .50, l * .46, 0, 0, 7); g.stroke(); };
const robo = (p, c, d, v, l, op = {}) => p.solto(c, d, v, op, g => robo0(g, l, op));
const konica0 = (g, l) => { g.fillStyle = '#1f8be0'; g.beginPath(); g.ellipse(0, 0, l * .5, l * .44, 0, 0, 7); g.fill(); g.strokeStyle = W; for(let i = -2; i < 3; i++){ g.lineWidth = l * (.052 - Math.abs(i) * .009); const y = i * l * .095, m = l * (.44 - Math.abs(i) * .05); g.beginPath(); g.moveTo(-m, y); g.lineTo(m, y); g.stroke(); } };
const konica = (p, c, d, v, l, op = {}) => p.solto(c, d, v, op, g => konica0(g, l));
/* Meyer Shank de 2025 e 2026: o mesmo desenho nos dois. A nº 60 azul e turquesa (askROI), a nº 93 vermelha e preta (Phillips 66 e Kendall) */
const msr25 = (p, o) => arx(p, { base: NB, canto: NB, emb: W, asa: K, pleA: 1, pinta(){
  p.base(NB, 'lamE', 'lamD');
  /* bico e para-lamas da frente na cor viva; o capô escuro com os lados pontilhados */
  p.topo(o.v, [[-1.1, 0], [-1.1, 1.1], [1.04, 1.1], [1.04, .50], [.72, .50], [.40, .40], [-.10, .34], [-.62, .30], [-.80, .24], [-.80, 0]]).frente(o.v, [[0, .35], [0, .60], [.60, .60], [1.1, .80], [1.1, .33], [.80, .20], [.80, .372], [.42, .372], [.16, .35]]).pol('int', o.v, [[-1.1, .3], [-1.1, 1.3], [.45, 1.3], [.45, .3]]);
  p.lado(o.v, [[-1.1, .33], [-.80, .235], [-.60, .245], [-.33, .385], [-.15, .40], [-.15, .9], [-1.1, .9]]).lado(o.v, [[.15, .44], [.15, .60], [-.33, .60], [-.33, .85], [1.03, .85], [1.05, .60], [1.55, .598], [2.10, .560], [2.84, .435], [2.84, .415], [2.10, .520], [1.55, .555], [1.05, .552], [.72, .495], [.33, .445]]);
  if(o.v2) p.lado(o.v2, [[.86, .565], [1.05, .612], [1.55, .612], [2.10, .570], [2.84, .445], [2.84, .415], [2.10, .520], [1.55, .555], [1.05, .552], [.72, .495]]);
  p.lado(NB, [[.33, .454], [.72, .505], [1.05, .562], [1.55, .565], [2.10, .530], [2.84, .425], [2.84, .412], [2.10, .518], [1.55, .553], [1.05, .550], [.72, .493], [.33, .442]]).lado(NB, [[-1.0, .20], [-.60, .232], [-.33, .365], [-.33, .02], [-1.0, .02]]);
  p.topo(o.h, [[-.80, 0], [-.80, .13], [-.42, .27], [-.02, .37], [.10, .37], [.10, 0]]); trama(p, 'topo', [[-.76, .13], [-.70, .31], [-.05, .39], [-.05, .30], [-.42, .20]], NB, (d, y) => Math.min(1, .25 + 3.2 * (y - .13 - (d + .76) * .18)), { e: .022 }); p.topo(NB, [[-.09, .02], [-.02, .24], [.16, .385], [.25, .43], [.29, .40], [.09, .30], [.02, .16], [.0, .02]]);
  /* ombro liso atrás do para-lama e traseira na cor escura */
  const M = o.m; p.pol(LC2, M, [[1.03, .698], [1.10, .628], [1.55, .622], [2.10, .580], [2.84, .455], [2.84, .60], [2.6, 1.0], [2.0, .80], [1.60, .705]]).topo(M, [[1.02, .50], [.98, .82], [1.05, 1.1], [4.2, 1.1], [4.2, 0], [2.5, 0], [2.0, .42], [1.5, .56]]).lado(o.t, [[2.84, .44], [2.02, .585], [1.98, .60], [2.0, .80], [2.7, .83], [4.2, .83], [4.2, .30], [3.40, .30], [3.40, .62], [2.84, .62]]).topo(o.t, [[2.02, .55], [2.02, 1.1], [4.2, 1.1], [4.2, 0], [2.6, 0], [2.4, .40]]);
  p.lado(NB, [[3.42, .385], [3.98, .345], [3.98, .240], [3.42, .240]]);
  /* cabine branca que some em pontos pretos; barra colorida embaixo dos vidros */
  p.pol(LC2, K, [[.33, .70], [.33, .80], [.42, .880], [.60, .925], [.95, .946], [1.475, .950], [1.62, .955], [1.96, .930], [2.02, .900], [1.72, .888], [1.62, .900], [1.42, .720], [1.10, .690], [.66, .682]]);
  p.pol(LC2, o.f, [[1.70, 1.120], [1.90, 1.055], [2.20, .955], [2.55, .820], [2.70, .765], [3.2, .60], [3.2, 1.3], [1.70, 1.3]]); trama(p, ['cab'][0], [[1.95, 1.0], [2.20, .945], [2.62, .800], [2.62, .770], [2.25, .772], [1.90, .800]], o.pt, (d, z) => Math.min(1, Math.max(0, (d - 1.92) * 1.65)), { e: .021 });
  p.pol(LC2, NB, [[1.05, .690], [1.50, .712], [2.05, .742], [2.05, .728], [1.50, .698], [1.05, .676]]).pol(LC2, o.b, [[1.24, .708], [1.60, .752], [2.02, .792], [2.50, .772], [2.72, .770], [2.40, .745], [2.05, .745], [1.50, .716]]);
  p.topo(o.f, [[1.05, 0], [1.05, .15], [1.8, .10], [3.4, .03], [3.4, 0]]);
  /* barbatana: a cor vira preto em pontinhos */
  p.pol('barb', o.f, [[1.4, .5], [1.4, 1.2], [2.80, 1.2], [2.62, .5]]); trama(p, 'barb', [[2.05, .56], [2.05, 1.15], [3.05, 1.15], [3.05, .56]], K, (d, z) => Math.min(1.9, Math.max(0, (d - 2.10 - (z - .56) * .35) * 2.3)), { e: .030 }); p.pol('barb', K, [[2.66, .5], [2.88, 1.2], [2.88, 1.5], [4.2, 1.5], [4.2, .5]]).pol('int', o.t, [[1.5, .3], [1.5, 1.4], [4.2, 1.4], [4.2, .3]]).pol('fun', NB, [[.3, .1], [.3, .5], [2.5, .5], [2.5, .1]]);
}, lado(){
  o.frase(p); for(const s of [1, -1]) p.pol('int', o.placa ? W : 'rgba(0,0,0,0)', [[-.36, .905], [-.34, .985], [.10, .990], [.12, .910]], { so: s > 0 ? 'E' : 'D' }); if(o.placa) emblemaA(p, 'int', -.285, .948, .062, '#17181b').texto('ACURA', 'int', -.060, .948, .290, { cor: '#17181b', larg: 'expanded', peso: 700 });
  acura(p, 'lado', 2.400, .700, .690); typeS(p, 'lado', 2.420, .600, .400, W); p.logo('hrc', 'lado', 2.390, .345, .210, {}); emblemaA(p, 'ple', 3.800, .890, .140, W);
  p.solto('lado', 1.095, .270, {}, g => { g.strokeStyle = '#d63a8c'; g.lineWidth = .012; g.beginPath(); g.arc(0, -.02, .030, .8, 5.6); g.stroke(); g.translate(0, .036); p._texto(g, "Helen's Pink Sky", .120, { cor: '#d63a8c', it: true, peso: 500 }); }); curbA(p, 'barb', 3.520, 1.080, .200); bibendum(p, 3.560, .520, .170, { cor: W }); vp(p, 'lado', 3.740, .470, .130);
  p.solto('lado', -.480, .355, {}, g => { g.save(); g.translate(0, -.017); p._texto(g, 'ACURA', .085, { cor: o.v2 ? '#17181b' : W, larg: 'expanded', peso: 700 }); g.restore(); g.translate(0, .010); p._texto(g, 'MSR', .080, { h: .026, cor: '#23399a', borda: [W, .006], it: true, peso: 900 }); });
} });
const msr60 = p => msr25(p, { v: '#16bfe2', v2: '#1f86e0', h: '#1b45c4', m: '#1b3fd0', t: '#1a33c4', b: '#1b3fd0', f: '#1a4bc8', pt: '#1a33c4', frase(q){
  q.texto('askROI', 'topo', -.850, 0, .400, { h: .085, cor: '#12308c', peso: 600 }); robo(q, 'topo', -.560, 0, .300, { corpo: 0 }); robo(q, 'lado', 1.620, .455, .270); q.solto('barb', 2.760, .985, {}, g => { g.save(); g.translate(-.410, 0); robo0(g, .165); g.restore(); g.translate(.090, 0); q._texto(g, 'askROI', .640, { h: .165, cor: '#dfe6f2', peso: 600 }); }).logo('siriusxm', 'lado', 3.640, .640, .200, { cor: W }).logo('siriusxm', 'topo', -.400, .720, .230, { cor: '#12308c', rot: 0 }).logo('siriusxm', 'topo', -.400, -.720, .230, { cor: '#12308c', rot: 0 }).pol('topo', '#d61f8f', [[.98, .03], [.98, .13], [1.45, .13], [1.45, .03]]).pol('topo', '#d61f8f', [[.98, -.03], [.98, -.13], [1.45, -.13], [1.45, -.03]]);
} });
const msr93 = p => msr25(p, { v: '#d8202a', h: '#17181b', m: '#1a1b1f', t: '#17181b', b: '#c41d27', f: '#cf1f29', pt: '#17181b', placa: 1, frase(q){
  q.texto('LUBRICANTS', 'topo', -.850, 0, .500, { h: .062, cor: W, larg: 'expanded', peso: 700 }); phillips(q, 'topo', -.625, 0, .260); kendall(q, 'lado', 1.780, .375, .205); q.lado('#17181b', [[1.622, .455], [1.632, .455], [1.632, .285], [1.622, .285]]); phillips(q, 'lado', 1.460, .390, .200); q.solto('barb', 2.740, 1.000, {}, g => { g.save(); g.translate(-.560, 0); phillips0(q, g, .165); g.restore(); g.translate(.085, 0); q._texto(g, 'BRING THE GO', 1.020, { h: .165, cor: '#e8e8e6', larg: 'condensed', peso: 800 }); }); kendall(q, 'topo', .620, -.300, .070); q.texto('Kendall', 'topo', .655, -.120, .230, { h: .058, cor: '#17181b', it: true, peso: 700 }); q.texto('Kendall', 'topo', .655, .230, .230, { h: .058, cor: '#17181b', it: true, peso: 700 });
} });
/* Wayne Taylor com a Andretti, 2023 e 2024: a nº 10 preta e azul (Konica Minolta), a nº 40 preta e vermelha (DEX) */
const wtrA = (p, z) => { const [E, C1, C2, C3, FX] = z ? ['#a31220', '#c4182a', '#e23a44', '#f06a6a', '#8a1a22'] : ['#1a3fb4', '#1668d8', '#1fa0ec', '#4cc3f4', '#256c88'], GR = '#4b4d54', CZ = '#a9a8a6'; return arx(p, { base: K, canto: C1, emb: W, asa: K, pinta(){
  p.topo(C1, [[-1.1, 0], [-1.1, 1.1], [.50, 1.1], [.62, .62], [.30, .52], [-.10, .56], [-.62, .46], [-.80, .30], [-.80, 0]]).frente(C1, [[0, .35], [0, .52], [.60, .56], [1.1, .85], [1.1, .10], [.70, .10], [.80, .372], [.42, .372], [.16, .35]]).pol('int', { de: [-.70, .8, C2], ate: [.40, .9, E] }, [[-1.1, .3], [-1.1, 1.3], [.45, 1.3], [.45, .3]]);
  p.lado(C1, [[-1.1, .20], [-.33, .10], [-.15, .4], [-.15, .9], [-1.1, .9]]).lado({ de: [-.70, .5, C1], ate: [.90, .4, E] }, [[.15, .47], [.15, .60], [-.35, .60], [-.35, .85], [.40, .85], [.72, .702], [1.10, .640], [.90, .56], [.60, .505], [.33, .470], [.33, .60]]).lado(C2, [[.42, .478], [.80, .560], [1.22, .590], [1.42, .600], [1.30, .555], [.95, .528], [.60, .472]]).lado(NB, [[1.18, .592], [1.40, .610], [1.52, .574], [1.36, .548], [1.24, .552]]).lado(C3, [[.92, .548], [1.18, .590], [1.36, .548], [1.10, .535]]);
  /* sombras cinza e o risco claro que desce para trás */
  p.lado(GR, [[1.36, .545], [1.60, .600], [2.05, .600], [2.45, .555], [2.82, .420], [2.30, .478], [1.80, .520]]).lado(CZ, [[1.10, .505], [1.40, .505], [2.02, .395], [2.80, .270], [2.80, .245], [2.02, .345], [1.46, .465]]).lado(FX, [[1.10, .500], [1.44, .468], [2.02, .345], [2.45, .280], [2.30, .240], [2.02, .240], [1.50, .345], [1.20, .420]]).lado(E, [[.33, .455], [1.10, .498], [1.38, .398], [2.02, .240], [1.95, .175], [.33, .15]]);
  p.pol('lam', C1, [[.20, .0], [.20, .50], [1.10, .50], [1.10, 0]]);
  /* capô preto com as setas; lados do canal */
  p.topo(C2, [[-.70, .25], [-.40, .28], [.12, .40], [.30, .50], [.42, .50], [.18, .345], [-.05, .02], [-.09, .02], [-.02, .26], [.08, .345], [-.35, .245]]).topo(CZ, [[-.16, .02], [-.09, .22], [-.05, .22], [-.12, .02]]).topo(C1, [[.655, 0], [.665, .13], [.74, .25], [1.04, .30], [.92, .12], [.80, .05], [.74, 0]]);
  /* cabine grafite com frisos, barra azul embaixo do vidro */
  p.pol(LC2, GR, [[1.50, .95], [2.0, .952], [2.68, .792], [2.2, .800], [1.80, .838], [1.50, .858]]).pol(LC2, C3, [[.66, .682], [1.05, .690], [1.50, .714], [2.02, .756], [2.02, .722], [1.50, .672], [1.0, .660], [.66, .668]]).pol(LC2, CZ, [[1.60, 1.045], [2.10, .958], [2.72, .800], [2.62, .800], [2.05, .944], [1.60, 1.030]]);
  p.topo(GR, [[2.02, .60], [2.10, .90], [2.80, .985], [3.90, .97], [3.90, .90], [2.80, .80]]).pol('barb', C1, [[1.4, 1.128], [1.4, 1.2], [4.2, 1.2], [4.2, 1.128]]).topo(C2, [[1.05, .02], [1.05, .145], [1.10, .150], [1.80, .095], [1.80, .085], [1.10, .135], [1.10, .02]]);
  p.lado(C3, [[3.42, .360], [3.56, .368], [3.98, .275], [3.42, .275]]).lado(W, [[3.42, .300], [3.98, .285], [3.60, .372]]);
}, lado(){
  if(z){ dex(p, 'topo', -.850, 0, .340, W, { rot: 0 }); dex(p, 'topo', -.560, 0, .300, W, { rot: 0 }); dex(p, 'barb', 2.900, 1.020, .720, W); } else { p.texto('KONICA MINOLTA', 'topo', -.850, 0, .600, { h: .056, cor: W, larg: 'expanded', peso: 700 }); konica(p, 'topo', -.600, 0, .230); p.solto('barb', 2.900, 1.010, {}, g => { g.save(); g.translate(-.520, 0); konica0(g, .165); g.restore(); g.translate(.090, 0); p._texto(g, 'KONICA MINOLTA', .960, { h: .098, cor: W, larg: 'expanded', peso: 800 }); }); }
  acuraTS(p, 3.020, .865);
  p.texto('HARRISON', 'lado', 2.470, .690, .420, { h: .050, cor: W, larg: 'expanded', peso: 800, it: true }).texto('ANDRETTI', 'lado', 2.480, .625, .400, { h: .032, cor: W, larg: 'expanded', peso: 700 }); p.solto('lado', 2.090, .675, {}, g => { g.fillStyle = '#e8d7d5'; g.beginPath(); g.arc(0, 0, .062, 0, 7); g.fill(); g.fillStyle = '#c93338'; g.beginPath(); g.arc(0, 0, .040, 0, 7); g.fill(); }); p.texto('WTR', 'lado', 2.700, .555, .140, { cor: W, it: true, larg: 'expanded', peso: 900 });
  for(const [t, z0, l] of [['PENNZOIL', .610, .120], ['CHEVROLET', 0, 0]]) if(l) p.texto(t, 'lado', 3.600, z0, l, { cor: '#e9c21c', peso: 800 }); bibendum(p, 3.800, .520, .180, { cor: W });
} }); };
const CR = { metal: .9, rug: .16, coat: 1 }, MT = { metal: .55, rug: .26, coat: 1 };
export const GTP = {
  msr60: { c: [NB, '#17181b', '#1b45c4'], aro: '#17181b', f: msr60 }, msr93: { c: [NB, '#17181b', '#d8202a'], aro: '#17181b', f: msr93 }, wtrA10: { c: [K, '#17181b', '#1668d8'], aro: '#17181b', f: p => wtrA(p, 0) }, wtrA40: { c: [K, '#17181b', '#c4182a'], aro: '#17181b', f: p => wtrA(p, 1) },
  msr23: { c: [NB, '#17181b', '#2b5fd6'], aro: '#17181b', f: msr23 },
  whelen: { c: [WV, '#17181b', W], aro: '#1a1b1e', f: whelen }, whelen23: { c: [WV, '#17181b', WV], aro: '#1a1b1e', f: whelen23 },
  wtr10: { c: ['#0b62d6', '#17181b', '#1b50c8'], aro: '#1a1b1e', acab: MT, f: p => wtr(p, 1) }, wtr40: { c: ['#c9ccd0', '#17181b', V], aro: '#1a1b1e', acab: CR, f: p => wtr(p, 0) },
  ganassi1: { c: ['#f2c11a', '#17181b', '#f2c11a'], aro: '#2a2b2f', f: p => ganassi(p, 1) }, ganassi2: { c: ['#1f49b4', '#17181b', '#1f49b4'], aro: '#2a2b2f', f: p => ganassi(p, 0) }
};
export function daIMSA(c, ano){
  const e = c.eq || '', m = (c.marcas || []).join(' '), n = +c.num || 0;
  if(/whelen/i.test(e)) return { ficha: 'cadillac', librea: ano < 2025 ? GTP.whelen23 : GTP.whelen };
  if(/cadillac racing|ganassi/i.test(e)) return { ficha: 'cadillac', librea: n === 2 ? GTP.ganassi2 : GTP.ganassi1 };
  if(/aston martin thor|heart of racing/i.test(e) && n === 23) return { ficha: 'aston', librea: { ref: 'aston23' } };
  if(/bmw m team/i.test(e)) return { ficha: 'bmw', librea: { ref: (n === 25 ? 'bmwi25' : 'bmwi24') + (ano < 2025 ? 'a' : ano < 2026 ? 'b' : 'c') } };
  if(/meyer shank/i.test(e)) return { ficha: 'acura', librea: n === 93 ? GTP.msr93 : ano < 2025 ? GTP.msr23 : GTP.msr60 };
  if(/lamborghini/i.test(e) && n === 63) return { ficha: 'lamborghini', librea: { ref: ano < 2025 ? 'sc63im' : 'sc63sq' } };
  if(/wayne taylor/i.test(e) && (/cadillac/i.test(e) || ano >= 2025)) return { ficha: 'cadillac', librea: n === 40 ? GTP.wtr40 : GTP.wtr10 };
  if(/wayne taylor/i.test(e)) return { ficha: 'acura', librea: n === 40 ? GTP.wtrA40 : GTP.wtrA10 };
  return null;
}
