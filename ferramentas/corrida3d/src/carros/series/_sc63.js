/* Lamborghini SC63 (LMDh). Medido em sete fotos do carro parado e pintado pelas fotos de Spa, Le Mans e Watkins Glen (Wikimedia Commons).
   d = metros atrás do eixo da frente, y = esquerda, z = altura. */
import { michelin, boneco, dhl, hy, placaN, fia2, leds, gtp } from './_wectraco.js';
import { quadro, imsaS, boschH, vp } from './_gtp.js';
const K = '#121316', W = '#f2f3f2', VD = '#3fa81b', VM = '#d3202b', VI = '#1f8f43';
const LC = ['lado', 'cab'];
const E = { so: 'E' }, D = { so: 'D' };
const fastron = (p, c, d, v, l, op = {}) => p.solto(c, d, v, op, g => { p._texto(g, 'Fastron', l, { cor: W, f: 'helv', peso: 700 }); g.translate(l * .235, -l * .185); p._texto(g, 'PERTAMINA', l * .50, { cor: W, peso: 800, larg: 'expanded' }); });
const csr2 = (p, d, z, l) => p.solto('lado', d, z, {}, g => p._texto(g, 'CSR2', l, { h: l * .33, cor: W, it: 1, larg: 'expanded', peso: 900 }));
const kw = (p, d, z, l, cor = W) => p.solto('lado', d, z, {}, g => { g.fillStyle = cor; const q = l * .072; for(let i = 0; i < 6; i++) for(let j = 0; j < 6; j++) if((i + j) % 2) g.fillRect(-l * .5 + i * q, -l * .34 + j * q + i * q * .12, q, q); g.translate(l * .13, l * .06); p._texto(g, 'KW', l * .72, { h: l * .40, cor, borda: ['rgba(20,24,22,.55)', l * .025], it: 1, larg: 'expanded', peso: 900 }); });
const bmc = (p, d, z, l, cor = W) => p.solto('lado', d, z, {}, g => { g.fillStyle = cor; g.beginPath(); g.ellipse(0, 0, l * .5, l * .31, 0, 0, 7); g.fill(); g.save(); g.translate(0, -l * .05); p._texto(g, 'BMC', l * .66, { h: l * .24, cor: '#1c2a20', peso: 900 }); g.restore(); g.translate(0, l * .15); p._texto(g, 'Air Filter', l * .46, { cor: '#1c2a20', peso: 700 }); });
const escudo = (p, c, d, v, l, op) => p.logo('lamborghini~2023', c, d, v, l, op);
/* IRON [cabeça de lince] LYNX */
const ironLynx = (p, d, z, l) => p.solto('barb', d, z, {}, g => { for(const [t, x] of [['IRON', -.330], ['LYNX', .330]]){ g.save(); g.translate(x * l, 0); p._texto(g, t, l * .34, { h: l * .092, cor: W, f: 'helv', peso: 600 }); g.restore(); } g.fillStyle = W; const t = P => { g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * l, y * l)); g.fill(); }; t([[-.105, -.085], [-.080, -.055], [-.040, -.040], [-.055, -.062]]); t([[.105, -.085], [.080, -.055], [.040, -.040], [.055, -.062]]); t([[-.022, .040], [0, .046], [.022, .040], [0, .078]]); });
/* o letreiro cursivo acompanha a curva do alto do vidro: vai em sete pedaços */
const cursivo = (p, cor) => { const n = 7, L = .50; for(let i = 0; i < n; i++){ const y = -L / 2 + L / n * (i + .5); p.logo('lamborghini~1971', 'topo', .548 + y * y * 1.45, y, L / n * 1.01, { cor, rec: [i / n, .70, (i + 1) / n, 1], rot: -y * 150 }); } };
const fio = (p, c, cor, P, e, op) => p.pol(c, cor, [...P.map(q => [q[0], q[1] + e / 2]), ...P.slice().reverse().map(q => [q[0], q[1] - e / 2])], op);

function sc63(p, o, u){
  const v = o.v || VD, wec = !o.im;
  p.base(v); for(const r of ['ple', 'barb', 'aba', 'lam']) p.base(K, r + 'E', r + 'D'); p.base(K, 'asa', 'B', 'sta', 'pli');
  if(o.antes) o.antes(p);
  const vf = o.vf || v; p.pol('int', vf, [[-1, 0], [1, 0], [1, 1.4], [-1, 1.4]]).frente(K, [[-1.1, 0], [1.1, 0], [1.1, .70], [-1.1, .70]]); for(const k of [1, -1]) p.frente(vf, [[k * .795, .190], [k * 1.0, .190], [k * 1.0, .70], [k * .845, .70], [k * .826, .375]]);
  /* canto de baixo do bico, vão atrás da roda da frente, soleira e cauda: carbono */
  p.lado(K, [[-.33, .20], [-.628, .176], [-.70, .165], [-.95, .10], [-.95, .02], [-.33, .02]]).lado(K, [[.28, .02], [.28, .440], [.337, .445], [.716, .456], [.72, .490], [.80, .50], [.955, .455], [1.00, .290], [1.10, .235], [1.25, .206], [1.50, .214], [1.86, .226], [2.20, .248], [2.661, .275], [2.72, .400], [2.768, .505], [2.83, .56], [2.83, .02]]);
  p.topo(K, [[.375, .690], [.375, .960], [.50, .950], [.71, .958], [.97, .955], [.955, .840], [.90, .775], [.80, .765], [.70, .775], [.58, .725], [.48, .690]]);
  p.lado(K, [[3.335, .655], [3.405, .748], [3.43, .90], [4.2, .90], [4.2, .05], [3.20, .05], [3.20, .40]]).topo(K, [[3.405, 1.1], [3.405, .885], [3.33, .840], [3.42, .620], [3.46, .33], [3.10, .18], [3.10, 0], [4.2, 0], [4.2, 1.1]]);
  p.pol('int', K, [[3.43, 0], [4.2, 0], [4.2, 1.4], [3.43, 1.4]]).pol('fun', K, [[2.55, 0], [4.2, 0], [4.2, 1.3], [2.55, 1.3]]).pol('fun', K, [[-1.1, 0], [1.1, 0], [1.1, .50], [-1.1, .30]]);
  /* capô do meio, com a faixa italiana quebrada pela chapa do número */
  const capo = [[-1.08, 0], [-1.05, .11], [-.985, .165], [-.771, .238], [-.542, .515], [-.500, .490], [-.125, .535], [-.218, .315], [.20, .400], [.36, .440], [.40, 0]];
  p.topo(K, capo); if(o.capo !== K) p.topo(o.capo, [[-1.08, 0], [-1.05, .11], [-.985, .158], [-.771, .226], [-.50, .246], [-.22, .262], [.02, .235], [.055, .12], [.065, 0]]);
  const F = (a, b) => p.topo(W, [[a, 0], [a, .026], [b, .026], [b, 0]]).topo(VM, [[a, .025], [a, .072], [b, .072], [b, .025]], E).topo(VI, [[a, .025], [a, .072], [b, .072], [b, .025]], D);
  /* cabine: teto claro, faixa preta por cima dos vidros e o ombro na cor da carroceria */
  p.pol(LC, K, [[.74, .62], [1.0, .662], [1.205, .674], [1.350, .764], [1.56, .800], [1.86, .832], [2.02, .888], [2.10, .860], [2.10, 1.25], [.10, 1.25], [.10, .80], [.60, .745]]).pol('cab', K, [[2.02, .888], [2.72, .690], [3.0, .50], [4.2, .50], [4.2, 1.25], [2.0, 1.25]]).pol('lado', K, [[.78, .575], [1.36, .575], [1.475, .72], [1.510, .90], [.78, .90]], D).topo(K, [[.03, 0], [.05, .20], [.16, .37], [.36, .44], [.60, .50], [1.3, .46], [1.9, .40], [2.02, .33], [2.40, .335], [2.72, .33], [3.2, .20], [3.2, 0]]);
  if(o.teto){ const t = o.teto; p.topo(t, [[.640, 0], [.665, .15], [.72, .27], [.79, .345], [.95, .375], [1.25, .370], [1.60, .360], [1.80, .330], [2.00, .250], [2.16, .175], [2.12, .12], [1.85, .10], [1.72, .13], [1.45, .17], [1.27, .17], [1.27, 0]]).pol(LC, t, [[.80, .940], [.88, .922], [1.56, .922], [1.80, .912], [2.10, .905], [2.18, .925], [2.0, .985], [1.75, 1.02], [1.50, 1.04], [.95, 1.04], [.74, .985]]); }
  if(o.fita){ p.topo(o.fita, [[.500, 0], [.520, .12], [.57, .22], [.66, .31], [.80, .365], [.80, .30], [.70, .20], [.655, .12], [.640, 0]]); }
  if(o.cabine) o.cabine(p);
  if(!o.liso){ F(.655, .93); F(1.13, 1.265); } p.topo(K, [[.93, 0], [.93, .085], [1.13, .085], [1.13, 0]]); cursivo(p, o.fita ? '#17181b' : W);
  if(p.d.pil) p.texto(String(p.d.pil).split(' ').pop().toUpperCase(), 'lado', 1.18, .952, 0, { h: .028, cor: '#17181b', f: 'helv', peso: 700 });
  /* tampa do tanque e tomada do ar comprimido */
  p.solto(LC, 1.880, .772, {}, g => { for(const [r, c] of [[.046, o.anel || '#e9ecea'], [.037, '#17181b'], [.027, '#d8dbd9'], [.010, '#17181b']]){ g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); } });
  /* as seis fendas na frente da tomada de ar */
  for(let i = 0; i < 7; i++){ const x = 1.497 + i * .0265; p.lado(K, [[x, .371 + i * .0015], [x + .013, .372 + i * .0015], [x + .064, .322], [x + .050, .321]]); }
  /* linha da tampa, contínua do para-lama até a roda de trás */
  fio(p, 'lado', 'rgba(10,20,12,.75)', [[1.00, .470], [1.49, .478], [1.78, .484], [1.895, .513], [2.146, .523], [2.77, .530]], .006); fio(p, 'lado', 'rgba(10,20,12,.6)', [[1.485, .475], [1.493, .522]], .004);
  if(o.faixa) o.faixa(p);
  if(o.capo === K || o.tri){ F(-1.06, wec ? -.80 : -.70); F(-.36, .06); }
  escudo(p, 'topo', -.930, 0, .058); escudo(p, 'lado', .405, .545, .056);
  /* patrocínios de todos */
  fastron(p, 'lado', -.535, .325, .240); michelin(p, 'aba', -.500, .128, .235); csrOu(p, o); kw(p, 2.605, .478, .150); bmc(p, 2.632, .318, .088);
  p.solto('aba', 3.610, .490, {}, g => boneco(g, .200, '#eceeec'));
  fastron(p, 'ple', 3.800, .930, .220); p.logo('akrapovic', 'ple', 3.810, .870, .190, { cor: W });
  if(!o.liso) ironLynx(p, 3.160, 1.040, .660);
  if(wec){
    const lm = o.lm; hy(p, 'barb', 2.735, 1.030, .135); hy(p, 'topo', -.830, -.360, .115, { um: 1 }); u.hyperCar(p, 'topo', -.830, .345, .150, W, { um: 1 });
    u.hyperCar(p, 'lado', 1.180, .415, .175, W); michelin(p, 'lado', 2.445, .222, .315); fia2(p, 'lado', 1.660, .700, .130, W); p.texto('ROGER DUBUIS', 'lado', 1.130, .605, .330, { cor: W, f: 'serif', peso: 800 });
    placaN(p, 'topo', -.560, 0, .215, { fundo: '#dd2f36', l: .270, borda: null }); p.solto('topo', -.408, 0, {}, g => { g.fillStyle = '#eef4f7'; g.fillRect(-.135, -.044, .270, .088); p._logo(g, 'wec', .150, { cor: '#2a9fd6' }); }); fia2(p, 'topo', -.735, 0, .110, o.capo === K ? W : '#17181b');
    placaN(p, 'lam', .520, .262, .215, { fundo: '#d8262d', l: .285, cor: lm ? '#b9bcbf' : W }); if(lm){ p.solto('lam', .520, .408, {}, g => { g.fillStyle = '#eef0ef'; g.fillRect(-.1425, -.034, .285, .068); }); u.lemans24(p, 'lam', .455, .408, .105); } else p.solto('lam', .520, .400, {}, g => { g.fillStyle = '#ffcc08'; g.fillRect(-.1425, -.034, .285, .068); p._logo(g, 'dhl', .20, { txt: 0, rec: null }); });
    for(const z of [.345, .268, .190]) p.solto('lam', .705, z, {}, g => { g.fillStyle = '#c9cccb'; g.beginPath(); g.arc(0, 0, .026, 0, 7); g.fill(); }); if(lm) p.solto('lado', 1.300, .270, {}, g => { g.fillStyle = '#eef4f7'; g.fillRect(-.070, -.036, .140, .072); p._logo(g, 'wec', .118, { cor: '#1f8fc8' }); });
  } else {
    quadro(p, 'lam', .560, .262, .245, { k: .86 }); gtp(p, o.selo[0], o.selo[1]); imsaS(p, 'lado', o.selo[2], o.selo[3], .115); p.solto('lado', o.selo[2] + .165, o.selo[3], {}, g => { g.fillStyle = '#eef0f0'; g.fillRect(-.062, -.030, .124, .060); g.fillStyle = '#1b56a8'; g.fillRect(-.062, .006, .124, .024); g.save(); g.translate(0, -.012); p._texto(g, 'MICHELIN', .108, { cor: '#1b3f86', it: 1, peso: 800 }); g.restore(); g.translate(0, .018); p._texto(g, 'ENDURANCE CUP', .110, { cor: W, peso: 800 }); }); p.logo('motul', 'lado', -.480, .238, .150); boschH(p, 3.878, 1.060); vp(p, 'aba', 3.655, .220, .135);
    leds(p, [[2.10, .432], [2.28, .432], [2.28, .312], [2.10, .312]]); quadro(p, 'topo', -.500, 0, .230, { k: .74 }); if(o.nome) p.texto('ROGER DUBUIS', 'lado', 1.130, .605, .330, { cor: W, f: 'serif', peso: 800 });
  }
  if(o.fim) o.fim(p);
}
const csrOu = (p, o) => o.semCSR ? null : csr2(p, 2.480, .672, .370);

/* 2025: Squadra Corse, a bandeira da Itália ao longo do carro, com camuflagem e riscos por cima */
const riscos = (p, c, zona, cor, op) => p.recorte(c, zona, g => { const X = zona.map(q => q[0]), Z = zona.map(q => q[1]), s = c === 'topo' ? 1 : -1; g.strokeStyle = cor; g.lineWidth = .0075; const a = Math.min(...X) - .4, b = Math.max(...X) + .4, y0 = Math.min(...Z), y1 = Math.max(...Z); for(let x = a; x < b; x += .021){ g.beginPath(); g.moveTo(x, s * y0); g.lineTo(x + (y1 - y0) * .75, s * y1); g.stroke(); } }, op);
const VE = '#0d9a4a', VE2 = '#0b6e3a', BR = '#e1e5e4', BR2 = '#c2c9ca', VR = '#d2151f', VR2 = '#8e1119';
const squadra = {
  im: 1, v: VR, vf: VE, liso: 1, capo: W, teto: '#b9c6d2', semCSR: 1, anel: '#cfd3d2', selo: [1.735, .268, 1.385, .268],
  antes(p){
    /* verde na frente, branco no meio, vermelho atrás */
    p.lado(VE, [[-1.2, 0], [-1.2, 1.1], [.95, 1.1], [.95, 0]]).topo(VE, [[-1.2, 0], [-1.2, 1.1], [.80, 1.1], [.80, 0]]);
    p.lado(BR, [[.80, 0], [.80, .9], [1.74, .9], [1.80, .60], [1.80, .520], [1.88, .440], [1.96, .400], [2.02, .280], [2.07, .0]]).topo(BR, [[.78, .40], [.78, .74], [.86, 1.1], [1.80, 1.1], [1.70, .55], [1.72, .30], [.78, .30]]);
    const L = (cor, P, op) => p.lado(cor, P, op), T = (cor, P, op) => p.topo(cor, P, op);
    L(VE2, [[-.60, .52], [-.50, .43], [-.42, .47], [-.40, .36], [-.36, .30], [-.58, .22], [-.52, .34]]); L(VE2, [[-.10, .73], [.02, .69], [.16, .72], [.10, .76]]); L(VE2, [[.30, .70], [.40, .60], [.52, .64], [.62, .55], [.56, .50], [.34, .50]]);
    T(VE2, [[-.72, .42], [-.60, .52], [-.46, .50], [-.40, .60], [-.56, .64], [-.70, .56]]); T(VE2, [[-.10, .40], [.06, .56], [.20, .50], [.16, .62], [-.04, .62], [-.16, .54]]);
    L(BR2, [[1.05, .47], [1.22, .40], [1.36, .46], [1.30, .52], [1.10, .52]]); L(BR2, [[1.42, .30], [1.60, .24], [1.80, .28], [1.72, .33], [1.50, .33]]);
    L(VR2, [[2.10, .60], [2.24, .54], [2.40, .62], [2.62, .56], [2.80, .66], [2.62, .74], [2.44, .69], [2.26, .72]]); L(VR2, [[2.60, .44], [2.76, .50], [2.72, .34], [2.64, .30]]); L(VR2, [[2.06, .26], [2.30, .29], [2.50, .27], [2.40, .24]]); L(VR2, [[2.92, .76], [3.10, .74], [3.24, .77], [3.12, .80]]);
    T(VR2, [[2.10, .60], [2.35, .72], [2.60, .66], [2.80, .80], [2.55, .88], [2.25, .82]]); T(VR2, [[2.90, .90], [3.15, .86], [3.30, .96], [3.05, 1.0]]);
    riscos(p, 'lado', [[-.50, .60], [-.36, .66], [-.36, .48], [-.46, .46]], 'rgba(6,60,30,.75)'); riscos(p, 'lado', [[.14, .72], [.32, .70], [.52, .60], [.34, .58], [.24, .66]], 'rgba(6,60,30,.75)'); riscos(p, 'topo', [[-.30, .56], [-.10, .64], [.10, .60], [-.05, .50]], 'rgba(6,60,30,.7)');
    riscos(p, 'lado', [[1.02, .52], [1.50, .52], [1.62, .40], [1.44, .37], [1.12, .44]], 'rgba(70,82,86,.55)'); riscos(p, 'lado', [[1.10, .32], [1.36, .33], [1.44, .23], [1.18, .22]], 'rgba(70,82,86,.5)'); riscos(p, 'topo', [[1.10, .60], [1.50, .60], [1.62, .85], [1.20, .82]], 'rgba(70,82,86,.45)');
    riscos(p, 'lado', [[2.30, .72], [2.60, .75], [2.52, .60], [2.26, .60]], 'rgba(70,6,12,.55)'); riscos(p, 'lado', [[2.62, .36], [2.74, .44], [2.70, .29], [2.62, .28]], 'rgba(70,6,12,.55)');
  },
  cabine(p){
    p.pol(LC, BR, [[.98, .562], [1.02, .665], [1.205, .676], [1.350, .766], [1.56, .802], [1.68, .812], [1.70, .890], [1.80, .880], [1.80, .740], [1.76, .60], [1.74, .562], [.98, .562]]).pol('lado', K, [[.78, .575], [1.36, .575], [1.475, .72], [1.510, .90], [.78, .90]], D);
    for(const c of LC) riscos(p, c, [[1.54, .76], [1.60, .79], [1.74, .70], [1.72, .58], [1.50, .60]], 'rgba(70,82,86,.5)'); p.pol(LC, VR2, [[1.96, .84], [2.06, .80], [2.20, .82], [2.40, .74], [2.22, .70], [2.02, .73]]); for(const c of LC) riscos(p, c, [[2.06, .80], [2.30, .76], [2.40, .70], [2.10, .69]], 'rgba(70,6,12,.55)');
  },
  faixa(p){ fio(p, 'lado', VM, [[.30, .466], [.716, .479]], .040); fio(p, 'topo', VM, [[-1.06, .118], [-.985, .162], [-.771, .230], [-.50, .250], [-.22, .266], [.02, .240]], .012); },
  fim(p){
    fio(p, 'barb', VM, [[2.227, .974], [2.655, 1.124], [4.13, 1.160]], .020); fio(p, 'ple', VM, [[3.73, 1.133], [4.00, 1.139]], .018); p.pol('ple', VM, [[3.787, 1.141], [3.760, 1.141], [3.745, 1.112], [3.680, 1.011], [3.533, .762], [3.555, .762], [3.698, 1.005], [3.760, 1.108]]);
    p.solto('barb', 2.790, 1.020, {}, g => { g.globalAlpha = .50; p._logo(g, 'lamborghini~2023', .115); }); p.texto('SQUADRA CORSE', 'barb', 3.190, 1.045, .560, { h: .038, cor: '#e8eae9', larg: 'expanded', peso: 600 }); p.logo('alpinestars~2019', 'lado', 1.455, .412, .285, { rec: [.22, 0, .92, .62], cor: '#17181b' });
  }
};
const NEG = { capo: K, teto: '#c3ccd6' }, BRA = { capo: W, tri: 1, teto: '#f0f2f3', fita: '#f0f2f3' };
export const SC63 = u => ({
  sc63: { c: [VD, '#17181b', VM], aro: '#141518', f: p => sc63(p, NEG, u) }, sc63lm: { c: [VD, '#17181b', VM], aro: '#141518', f: p => sc63(p, { ...NEG, lm: 1, anel: '#e6e23a' }, u) },
  sc19lm: { c: [VD, '#17181b', VM], aro: '#141518', f: p => sc63(p, { ...BRA, lm: 1, anel: '#e6e23a' }, u) },
  sc63im: { c: [VD, '#17181b', VM], aro: '#141518', f: p => sc63(p, { ...BRA, fita: 0, im: 1, nome: 1, selo: [2.480, .222, 1.180, .300] }, u) },
  sc63sq: { c: [VR, '#17181b', VM], aro: '#141518', f: p => sc63(p, squadra, u) }
});
