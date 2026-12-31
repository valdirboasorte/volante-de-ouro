/* GT3 (2016 em diante), a categoria do DTM, dos campeonatos GT World Challenge e das classes GT de hoje: Porsche 911, Ferrari 296, Mercedes-AMG,
   BMW M4, Aston Martin Vantage, McLaren 720S, Ford Mustang, Lamborghini Huracán e Temerario, Audi R8, Corvette Z06 e Lexus RC F.
   Lataria medida em fotos (ferramentas/carros3d/gt3.py). As pinturas do DTM de 2023, 2024 e 2026 são lidas das fotos de cada carro (_gt3tracos.js; 2025 usa a do ano mais próximo); as outras equipes
   correm com as próprias cores num desenho comum da categoria. d = metros atrás do eixo dianteiro, z = altura. O número é sempre o que a corrida deu. */
import { T } from './_gt3tracos.js';
import { gte } from './_gte.js';
export const SERIE = { estilos: ['gt3', 'gt3-911', 'gt3-gt'], anos: [2016, 2026] };
const P = '#0d0e10', B = '#f3f3f1', F = (malha, op) => Object.assign({ malha, acaba: comum }, op);
/* porta: [frente embaixo, frente em cima, trás em cima, meio de trás, trás embaixo]; pl: placa do número; cp: placa do capô [d, y, giro]; hc: d do nome no capô; pa: meio da placa da asa [d, z];
   fx: testeira do para-brisa [d da frente, d do teto] */
const FICHAS = {
  'gt3-porsche': F('gt3-porsche', { fx: [0.84, 0.97], pa: [3.51, 1.125], porta: [[.62, .20], [.60, .55], [.66, .80], [1.78, .83], [1.86, .60], [1.66, .30], [1.60, .20]], pl: [.78, .45], hc: -.62 }),
  'gt3-rsr': F('gt3-rsr', { fx: [0.84, 0.97], pa: [3.50, 1.135], porta: [[.545, .235], [.50, .52], [.55, .70], [.645, .83], [1.726, .85], [1.788, .625], [1.677, .378], [1.44, .24]], pl: [.80, .485], hc: -.46, lt: .76 }),
  'gt3-488': F('gt3-488', { fx: [0.70, 0.83], pa: [3.152, 1.055], porta: [[.50, .20], [.46, .48], [.56, .73], [1.56, .80], [1.60, .56], [1.44, .20]], pl: [.75, .44], hc: -.42 }),
  'gt3-488e': F('gt3-488e', { fx: [0.70, 0.83], pa: [3.331, 1.075], porta: [[.50, .20], [.46, .48], [.56, .73], [1.56, .80], [1.60, .56], [1.44, .20]], pl: [.75, .44], hc: -.42 }),
  'gt3-ferrari': F('gt3-ferrari', { fx: [0.70, 0.81], pa: [3.435, 1.05], porta: [[.52, .20], [.48, .50], [.60, .74], [1.62, .80], [1.66, .60], [1.44, .20]], pl: [.72, .44], hc: -.62 }),
  'gt3-mercedes': F('gt3-mercedes', { fx: [1.30, 1.43], pa: [3.62, 1.105], porta: [[1.00, .26], [1.00, .60], [1.10, .82], [2.28, .84], [2.30, .55], [2.16, .26]], pl: [1.20, .50], hc: -.55 }),
  'gt3-bmw': F('gt3-bmw', { fx: [1.21, 1.34], pa: [3.87, 1.18], porta: [[.72, .22], [.70, .55], [.76, .86], [2.10, .90], [2.18, .62], [2.02, .22]], pl: [.92, .50], hc: -.55 }),
  'gt3-aston': F('gt3-aston', { fx: [1.14, 1.27], pa: [3.46, 1.053], porta: [[.76, .22], [.72, .55], [.84, .84], [2.02, .86], [2.10, .60], [1.96, .22]], pl: [.95, .51], hc: -.55 }),
  'gt3-mclaren': F('gt3-mclaren', { fx: [0.66, 0.79], pa: [3.41, 1.04], porta: [[.56, .22], [.50, .50], [.62, .76], [1.62, .80], [1.50, .44], [1.40, .22]], pl: [.82, .47], hc: -.60 }),
  'gt3-mustang': F('gt3-mustang', { fx: [1.13, 1.27], pa: [3.856, 1.183], porta: [[.78, .22], [.74, .55], [.86, .86], [2.14, .90], [2.22, .62], [2.06, .22]], pl: [.97, .49], hc: -.55 }),
  'gt3-temerario': F('gt3-temerario', { fx: [0.60, 0.72], pa: [3.387, 1.06], porta: [[.42, .20], [.38, .46], [.50, .72], [1.62, .78], [1.70, .56], [1.52, .20]], pl: [.63, .46], hc: -.62 }),
  'gt3-huracan': F('gt3-huracan', { fx: [.58, .70], pa: [3.396, 1.018], porta: [[.44, .20], [.40, .46], [.52, .72], [1.62, .78], [1.66, .52], [1.50, .20]], pl: [.66, .45], hc: -.62 }),
  'gt3-audi': F('gt3-audi', { fx: [0.66, 0.77], pa: [3.3, 1.11], porta: [[.50, .20], [.46, .48], [.56, .74], [1.66, .80], [1.62, .50], [1.48, .20]], pl: [.72, .46], hc: -.62 }),
  'gt3-corvette': F('gt3-corvette', { fx: [0.73, 0.85], pa: [3.506, 1.08], porta: [[.52, .20], [.48, .50], [.58, .76], [1.60, .82], [1.66, .56], [1.48, .20]], pl: [.76, .46], hc: -.60 }),
  'gt3-lexus': F('gt3-lexus', { fx: [1.01, 1.13], pa: [3.67, 1.16], porta: [[.72, .22], [.68, .55], [.78, .86], [2.06, .90], [2.12, .62], [1.98, .22]], pl: [.94, .50], hc: -.55 })
};
export const ficha = id => FICHAS[id];
/* as pinturas da IMSA vêm num arquivo à parte (gt3-imsa.js), baixado só quando a corrida é dela */
let TI = {}; export const extra = onde => onde && onde.camp === 'imsa' ? 'gt3-imsa' : null, ligarExtra = m => { TI = m.T; };
/* placa do DTM (2023 em diante: faixa verde da DEKRA em cima, ADAC embaixo) ou a branca comum dos outros campeonatos */
function placa(p, d, z, dtm, op = {}){
  const w = .40, h = .43, n = p.num; if(!n) return; const L = n.length > 2 ? .33 : 0;
  if(op.imsa){ const c = op.imsa; p.caixa('lado', d, z, .365, .375, { cor: c, r: .004 }).caixa('lado', d, z + .163, .365, .050, { cor: B, r: .002 }).texto('WeatherTech', 'lado', d, z + .163, .30, { cor: '#1a3f7c', peso: 800 }).numero('lado', d, z + .022, .185, { cor: B, l: L ? L * .98 / n.length : 0 })
    .caixa('lado', d - .093, z - .140, .165, .082, { cor: B, r: .003 }, g => { g.fillStyle = '#1b4fa0'; g.fillRect(-.075, .008, .15, .026); p._texto(g, 'IMSA', .11, { cor: '#1b4fa0', peso: 900, it: 1 }); }).caixa('lado', d + .093, z - .140, .165, .082, { cor: P, r: .003 }, g => { g.fillStyle = B; g.beginPath(); for(const [x, y] of [[-.055, .022], [-.02, -.024], [.055, -.024], [.02, .022]]) g.lineTo(x, y); g.closePath(); g.fill(); }); return; }
  if(dtm) p.caixa('lado', d, z, w, h, { cor: B, r: .004 }).caixa('lado', d, z + .146, w, .138, { cor: '#1c7f52', r: .004 }).caixa('lado', d, z - .160, w, .110, { cor: '#eab021', r: .004 }).texto('DEKRA', 'lado', d, z + .146, .33, { cor: B, peso: 700 }).texto('ADAC', 'lado', d, z - .160, .26, { cor: P, peso: 900 }).numero('lado', d, z - .014, .165, { cor: P, l: L ? L / n.length : 0 });
  else p.caixa('lado', d, z, .42, .36, Object.assign({ cor: op.fundo || B, r: .012 }, op.borda ? { borda: [op.borda, .010] } : null)).numero('lado', d, z, .22, { cor: op.cor || P, l: L ? L / n.length : 0 });
}
/* testeira preta e, por dentro do vidro, o fundo escuro da cabine */
function testeira(p){ const f = p.f, [a, b] = f.fx, x = f.xw; p.pol('topo', '#101114', [[x + .05, 0], [x + .09, .35], [x + .20, .60], [a + .02, .74], [b + .10, .70], [b + .035, .35], [b + .005, 0]]); if(p.gtd){ const t = f.malha.slice(4), n = { mustang: 'MUSTANG', bmw: 'BMW M4', aston: 'ASTON MARTIN', mercedes: 'AMG', huracan: 'LAMBORGHINI', temerario: 'LAMBORGHINI', mclaren: 'McLAREN', 488: 'FERRARI', '488e': 'FERRARI', rsr: 'PORSCHE' }[t] || t.toUpperCase(), w = b - a; p.pol('topo', B, [[a, 0], [a + .03, .35], [a + .085, .66], [b + .09, .68], [b + .035, .35], [b + .005, 0]]).pol('topo', p.gtd, [[a + .045, .44], [a + .085, .66], [b + .09, .68], [b + .05, .44]]).texto(n, 'topo', (a + b) / 2 + .008, 0, Math.min(.70, w * .62 * n.length), { cor: P, peso: 800 }); }
  if(p.tst){ const [f1, tx, c1] = p.tst; p.pol('topo', f1, [[x + .05, 0], [x + .09, .35], [x + .20, .60], [a + .02, .74], [b + .10, .70], [b + .035, .35], [b + .005, 0]]).texto(tx, 'topo', (a + b) / 2 - .004, 0, Math.min(.92, .115 * tx.length), { cor: c1, peso: 800 }); return; }
  if(p.dtm) p.texto('DTM', 'topo', (a + b) / 2 - .004, 0, Math.min(.26, (b - a) * 2.1), { cor: '#dba62f', peso: 900 }); }
function comum(p){
  testeira(p);
  const f = p.f, dtm = p.dtm, [d, z] = p.pl || f.pl, R = p.liso ? 'rgba(8,8,10,.5)' : 'rgba(8,8,10,.62)'; placa(p, d, z, dtm, p.op);
  p.pol('lado', R, f.porta, { linha: .0045, aberto: 1 }).pol('lado', 'rgba(255,255,255,.10)', f.porta.map(q => [q[0] + .004, q[1] - .001]), { linha: .0025, aberto: 1 });
  p.numero('tras', -.52, .56, .11, { cor: p.claro ? P : B, borda: [p.claro ? B : P, .008] });
}
const claro = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150; };
/* pintura lida das fotos: t = desenho; o = { asa, pla: cores da asa e das placas, tras(p): retoques de trás, nome: [texto, cor] na asa } */
const real = (k, o = {}) => ({ c: o.c || [T[k].b, P, B], f(p){
  const t = T[k], E = { so: 'E' }, [d, z] = p.f.pa, ano = k.slice(0, 2); p.base(o.base || t.b); p.traco('lado', t.lado, t.pal, { vira: t.vira }).traco('topo', t.topo, t.pal, E).traco('frente', t.frente, t.pal, E);
  p.pol('asa', o.asa || P, [[3, -1.1], [4.5, -1.1], [4.5, 1.1], [3, 1.1]]).pol('plA', o.pla || (ano < 25 ? P : o.asa || P), [[3, .8], [4.5, .8], [4.5, 1.6], [3, 1.6]]);
  if(ano === '23') p.texto('DTM', 'plA', d, z, .20, { cor: '#dba62f', peso: 900, inc: .15 }); else if(ano === '24') p.texto('MASCOT', 'plA', d, z + .024, .22, { cor: B, peso: 700 }).texto('WORKWEAR', 'plA', d, z - .026, .22, { cor: B, peso: 600 });
  if(o.mais) o.mais(p); p.pl = t.pl; p.claro = claro(o.base || t.b);
} });
/* IMSA: espelhos, placas da asa e do número na cor da classe (vermelho = GTD PRO, verde = GTD). o: { pro, asa, tp: [texto da placa da asa, cor], mais } */
const PRO = '#c4202b', GTD = '#0e8f49';
const imsa = (k, o = {}) => { const t = TI[k], cl = o.pro ? PRO : GTD; return { m: t.m, c: [o.c || t.b, cl, B], f(p){
  const E = { so: 'E', esp: 1 }, [d, z] = p.f.pa; p.base(o.base || t.b); p.traco('lado', t.lado, t.pal, { vira: t.vira, ladoV: 'E' }).traco('topo', t.topo, t.pal, E).traco('frente', t.frente, t.pal, E);
  for(const [x, dd, zz, l, cor, q] of t.tx || []) p.texto(x, 'lado', dd, zz, l, Object.assign({ cor }, q));
  p.pol('asa', o.asa || P, [[3, -1.1], [4.5, -1.1], [4.5, 1.1], [3, 1.1]]).pol('plA', cl, [[3, .8], [4.5, .8], [4.5, 1.6], [3, 1.6]]); if(o.tp) p.texto(o.tp, 'plA', d, z, Math.min(.26, .075 * o.tp.length), { cor: B, peso: 900 });
  if(o.mais) o.mais(p); p.pl = t.pl; p.claro = claro(o.base || t.b); p.gtd = cl; p.op = { imsa: cl };
} }; };
const L = {
  '26_7': real('26_7', { pla: '#cfe62e' }), '26_8': real('26_8', { asa: '#cfe62e' }), '26_10': real('26_10', { asa: '#1a2036' }), '26_130': real('26_130', { asa: '#1a2036' }), '26_14': real('26_14', { asa: '#d3262e' }), '26_16': real('26_16'), '26_25': real('26_25'),
  '26_19': real('26_19', { c: ['#a58428', P, B] }), '26_63': real('26_63', { c: ['#a58428', P, B] }), '26_22': real('26_22', { asa: '#1779cb' }), '26_29': real('26_29'), '26_3': real('26_3', { pla: '#e0382c' }), '26_11': real('26_11', { asa: '#107a4b' }), '26_64': real('26_64', { asa: '#8957b5' }), '26_36': real('26_36', { asa: '#19398c' }),
  '26_69': real('26_69', { asa: '#1b2252' }), '26_80': real('26_80', { asa: '#1a33a6' }), '26_48': real('26_48', { asa: '#e5d934' }), '26_84': real('26_84', { asa: '#cf1d25' }), '26_90': real('26_90', { asa: '#2ccd5b' }), '26_91': real('26_91', { asa: '#d7e91d' })
};
for(const k of Object.keys(T)) if(!L[k]) L[k] = real(k, { asa: { '23_4': '#ebb43c', '23_6': '#aad733', '23_92': '#aed43a', '23_94': '#aed43a', '23_84': '#e681b2', '23_24': '#e02a26', '23_19': '#6d4c25', '24_19': B, '24_63': '#dcab62', '24_71': '#22304a', '24_92': '#b2ca3e', '24_94': '#b2ca3e' }[k] });
/* a pintura da equipe que não tem foto lida: as cores do time num desenho comum da categoria. o: { t: letreiro da porta, tc: cor dele, mais } */
const DES = [
  (p, y, w) => p.lado(y, [[-1.3, .05], [5, .05], [5, .62], [3.2, .50], [1.8, .34], [.4, .26], [-1.3, .24]]).lado(w, [[-1.3, .24], [.4, .26], [1.8, .34], [3.2, .50], [5, .62], [5, .66], [3.2, .54], [1.8, .375], [.4, .29], [-1.3, .27]]).topo(y, [[-1.3, 0], [5, 0], [5, .30], [-1.3, .20]]).topo(w, [[-1.3, .20], [5, .30], [5, .34], [-1.3, .235]]),
  (p, y, w) => p.lado(y, [[1.55, 0], [5, 0], [5, 1.5], [2.75, 1.5]]).lado(w, [[1.42, 0], [1.55, 0], [2.75, 1.5], [2.60, 1.5]]).topo(y, [[2.4, 0], [5, 0], [5, 1.1], [2.1, 1.1]]).topo(w, [[-1.3, .34], [.6, .52], [.6, .60], [-1.3, .42]]),
  (p, y, w) => p.lado(y, [[-1.3, .62], [.4, .74], [2.0, .78], [5, .74], [5, 1.5], [-1.3, 1.5]]).lado(w, [[-1.3, .58], [.4, .70], [2.0, .74], [5, .70], [5, .74], [2.0, .78], [.4, .74], [-1.3, .62]]).topo(y, [[-1.3, .55], [5, .45], [5, 1.1], [-1.3, 1.1]]).lado(w, [[-1.3, 0], [5, 0], [5, .20], [-1.3, .20]]),
  (p, y, w) => p.lado(y, [[-1.3, 0], [.9, 0], [1.5, .34], [3.0, .40], [5, .52], [5, 0]]).lado(y, [[2.2, 1.5], [2.75, .78], [5, .70], [5, 1.5]]).lado(w, [[2.12, 1.5], [2.70, .745], [5, .665], [5, .70], [2.75, .78], [2.2, 1.5]]).topo(y, [[-1.3, .62], [-.2, .30], [.3, .30], [.3, 0], [-1.3, 0]]).topo(w, [[-1.3, .66], [-.18, .33], [.3, .33], [.3, .30], [-.2, .30], [-1.3, .62]]),
  /* xadrez escocês da Pfaff */
  (p, y, w) => { for(const v of ['lado', 'topo']){ for(let k = -3; k < 13; k++) p.pol(v, y, [[k * .42, -.1], [k * .42 + .20, -.1], [k * .42 + .20, 1.5], [k * .42, 1.5]]).pol(v, w, [[k * .42 + .30, -.1], [k * .42 + .315, -.1], [k * .42 + .315, 1.5], [k * .42 + .30, 1.5]]); for(let k = 0; k < 4; k++) p.pol(v, 'rgba(12,12,14,.55)', [[-1.3, k * .38 + .08], [5, k * .38 + .08], [5, k * .38 + .26], [-1.3, k * .38 + .26]]).pol(v, w, [[-1.3, k * .38 + .33], [5, k * .38 + .33], [5, k * .38 + .342], [-1.3, k * .38 + .342]]); } },
  /* o dinossauro da AO Racing: barriga clara, manchas escuras nas costas e dentes no bico */
  (p, y, w) => { p.lado(w, [[-1.3, 0], [5, 0], [5, .26], [3.0, .30], [1.4, .24], [-.4, .30], [-1.3, .30]]); for(let k = 0; k < 12; k++){ const x = -.5 + k * .36, h = .10 + (k * 37 % 5) * .03; p.lado(y, [[x, .98], [x + .10, .70 - h], [x + .20, .98]]).topo(y, [[x, .80], [x + .10, .42 - h], [x + .20, .80]]); }
    for(let k = 0; k < 7; k++) p.lado(B, [[-1.0 + k * .10, .43], [-.90 + k * .10, .43], [-.95 + k * .10, .34]]).frente(B, [[.04 + k * .13, .36], [.16 + k * .13, .36], [.10 + k * .13, .27]]); }
];
const generica = (cs, k, eq, o = {}) => ({ c: [cs[0], P, cs[2]], f(p){
  const [x, y, w] = cs, m = p.d.marcas || [], f = p.f, dz = f.pl[0], z = f.pl[1], tc = o.tc || (claro(x) ? P : B); p.base(x); DES[k](p, y, w);
  p.pol('asa', o.asa || P, [[3, -1.1], [4.5, -1.1], [4.5, 1.1], [3, 1.1]]).pol('plA', y, [[3, .8], [4.5, .8], [4.5, 1.6], [3, 1.6]]);
  const t = o.t || nome(eq), l = Math.min(f.lt || .92, .085 * t.length + .10), borda = [claro(tc) ? 'rgba(12,12,14,.55)' : 'rgba(255,255,255,.65)', .008];
  if(m[0] && !o.tc) p.logo(m[0], 'lado', dz + .62, z + .02, .62).logo(m[0], 'topo', f.hc, 0, .62); else if(t) p.texto(t, 'lado', dz + .30 + l / 2, z + .06, l, { cor: tc, peso: 800, borda }).texto(t, 'topo', f.hc, 0, Math.min(.62, l), { cor: tc, peso: 800, borda });
  if(m[1]) p.logo(m[1], 'lado', -.55, .58, .24); if(m[2]) p.logo(m[2], 'lado', dz + .62, z - .20, .34);
  p.claro = claro(x); p.op = p.camp === 'wec' || p.camp === 'elms' ? { fundo: '#ef7d1c', cor: B, borda: B } : p.camp === 'imsa' ? { fundo: B, borda: '#2c9440' } : { fundo: B, borda: P };
} });
const nome = s => String(s || '').split(/\s*\/\s*/)[0].replace(/mercedes-amg team|audi sport team|bmw m team|\bteam\b|racing team|motorsports?|competizione|competition|performance|autosports?|\bracing\b|\bby\b.*|\bwith\b.*/gi, '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 14) || String(s || '').toUpperCase().slice(0, 14);
/* as equipes mais conhecidas fora do DTM: cores e letreiro de memória, em desenho simplificado (não são cópia de foto). [equipe, cores, desenho, opções, só estes números] */
const R = '#c8161f', K = '#15171b', A = '#1c3f94', Y = '#f5c800';
const CASAS = [
  [/pratt|^corvette racing/i, ['#a2a7ad', Y, K], 0, { t: 'CORVETTE' }, [4]], [/pratt|^corvette racing/i, [Y, K, '#a2a7ad'], 0, { t: 'CORVETTE' }], [/pfaff/i, ['#b3161f', K, '#e8e8e6'], 4, { t: 'PFAFF', tc: B }], [/^ao\b/i, ['#4aa63c', '#1f5e25', '#cfd9a0'], 5, { t: 'AO' }],
  [/united autosports/i, ['#ff7d14', '#17377f', B], 3, { t: 'UNITED' }], [/\bwrt\b/i, [K, '#e3f02a', B], 3, { t: 'WRT', tc: '#e3f02a', asa: '#e3f02a' }, [46]], [/almanar/i, [B, '#b8161f', '#0f7a45'], 1, { t: 'ALMANAR' }], [/\bwrt\b/i, ['#e9eaec', K, R], 3, { t: 'WRT' }],
  [/rowe/i, [B, '#0b5fae', '#6fb52c'], 1, { t: 'ROWE', tc: '#0b5fae' }], [/iron dames/i, ['#e4418f', K, B], 0, { t: 'IRON DAMES' }], [/iron lynx/i, [Y, K, B], 3, { t: 'IRON LYNX' }], [/vista/i, [R, A, B], 1, { t: 'VISTA' }], [/francorchamps/i, [R, Y, K], 0, { t: 'AF CORSE' }], [/af corse|risi|triarsi/i, [R, B, K], 1, {}],
  [/heart of racing/i, ['#1d3f94', B, R], 3, { t: 'HEART OF RACING' }], [/multimatic|proton comp/i, [B, A, R], 1, {}, [64, 65, 77, 88]], [/vasser/i, ['#14315f', B, R], 1, { t: 'LEXUS' }], [/akk?odis/i, [B, '#14315f', '#e8a020'], 1, { t: 'AKKODIS' }], [/turner/i, ['#1d56b8', Y, B], 3, { t: 'TURNER' }],
  [/garage 59|\brjn\b/i, ['#f47b20', K, '#2a9bd6'], 3, {}], [/comtoyou/i, ['#0b5f5b', '#cfe62e', '#ee5546'], 0, { t: 'COMTOYOU' }], [/verstappen/i, ['#17213f', '#d8202c', '#f2b81e'], 1, { t: 'VERSTAPPEN' }], [/goodsmile/i, ['#39c5bb', B, '#e4418f'], 2, { t: 'GOODSMILE' }], [/crowdstrike/i, [K, '#e01f3d', B], 1, { t: 'CROWDSTRIKE' }],
  [/ceccato|bmw italia/i, [B, '#1c69d4', R], 0, { t: 'BMW ITALIA' }], [/getspeed/i, [K, '#1fb4e8', B], 1, { t: 'GETSPEED' }], [/sainte?[ée]?loc/i, [K, R, B], 1, { t: 'SAINTELOC' }], [/barwell/i, [K, '#7ac42c', B], 0, { t: 'BARWELL' }], [/cetilar/i, ['#16245c', '#3f9fdc', B], 0, { t: 'CETILAR' }], [/magnus/i, [K, R, B], 3, { t: 'MAGNUS' }],
  [/lone star/i, ['#14315f', R, B], 1, { t: 'LONE STAR' }], [/johor|\bjmr\b/i, ['#14489c', R, B], 1, { t: 'JMR' }], [/d.?station/i, ['#0e6b4a', '#d8e02a', B], 0, { t: "D'STATION" }], [/rutronik/i, ['#14489c', '#d6e62a', B], 1, { t: 'RUTRONIK' }]
];
/* equipe → pinturas por ano: { número: desenho }. Quando o número da corrida não está na lista, a equipe usa um dos desenhos dela com o número dado */
const de = (a, ...n) => Object.fromEntries(n.map(x => [x, a + '_' + x]));
const DTM = [
  [/manthey/i, { 2023: de(23, 90, 91), 2024: de(24, 90, 91), 2025: { 90: '24_90', 91: '24_91', 92: '24_91' }, 2026: de(26, 90, 91) }], [/landgraf/i, { 2025: de(26, 22, 84), 2026: de(26, 22, 84) }],
  [/winward|ravenol|mann|\bbwt\b/i, { 2023: de(23, 22, 27, 48, 84), 2024: de(24, 22, 130), 2025: { 48: '24_22', 24: '26_80' }, 2026: de(26, 48, 80) }],
  [/schubert/i, { 2023: de(23, 1, 33), 2024: de(24, 11, 31, 33), 2025: de(24, 11, 33), 2026: de(26, 3, 11) }], [/project 1/i, { 2023: de(23, 11, 56) }], [/emil frey/i, { 2023: de(23, 14, 69), 2024: de(24, 14, 69), 2025: de(24, 14, 69), 2026: de(26, 14, 69) }],
  [/comtoyou/i, { 2025: de(26, 7, 8), 2026: de(26, 7, 8) }], [/d[öo]rr/i, { 2024: de(24, 25, 85), 2025: de(26, 16, 25), 2026: de(26, 16, 25) }], [/hrt|haupt/i, { 2023: de(23, 4, 36), 2024: de(24, 4, 36), 2025: de(26, 36, 64), 2026: de(26, 36, 64) }],
  [/abt/i, { 2023: de(23, 3, 7), 2024: de(24, 3, 7), 2026: de(26, 10, 130) }], [/grt|grasser/i, { 2023: de(23, 19, 63), 2024: de(24, 19, 63), 2025: { 19: '24_63', 63: '24_63' }, 2026: de(26, 19, 63) }], [/land[- ]motor|^land\b/i, { 2026: de(26, 29) }],
  [/\bssr\b/i, { 2023: de(23, 6, 92, 94), 2024: de(24, 92, 94) }], [/bernhard/i, { 2023: de(23, 24, 75) }], [/toksport/i, { 2023: de(23, 9, 99) }], [/attempto|orange1/i, { 2022: { 40: '23_40' }, 2023: de(23, 40, 83) }], [/engstler|liqui/i, { 2023: de(23, 8) }], [/paul motorsport/i, { 2024: de(24, 71), 2025: de(24, 71) }]
];
/* IMSA: [equipe, { ano: { número: [desenho, opções] } }], lido das fotos das 6 Horas de Watkins Glen de 2023, 2025 e 2026. Ano sem foto usa o mais próximo que a equipe tem com o mesmo carro */
const D = (a, ...l) => Object.fromEntries(l.map(x => { const [n, o] = Array.isArray(x) ? x : [x]; return [n, ['i' + a + '_' + n, o || {}]]; })), US = { tp: 'US', asa: PRO }, FO = { tp: 'FORD' };
/* o Rexy da AO: os dentes em volta da boca */
const dentes = p => { p.pol('frente', '#15181b', [[-.96, .40], [.96, .40], [.96, .20], [-.96, .20]]); for(let i = -8; i <= 8; i++){ const y = i * .112; p.pol('frente', '#f1f2ee', [[y - .05, .40], [y + .05, .40], [y + .006, .302]]); if(i < 8) p.pol('frente', '#f1f2ee', [[y + .016, .205], [y + .096, .205], [y + .056, .275]]); } };
const IMSA = [
  [/triarsi/i, { 2023: D(23, '023'), 2025: D(25, '021', '023'), 2026: D(26, '023', '033') }], [/paul miller/i, { 2023: D(23, ['1', { tp: 'US' }]), 2025: D(25, ['1', US], ['48', US]), 2026: D(26, ['1', US]) }],
  [/vasser/i, { 2023: D(23, '12', '14'), 2025: D(25, '12', '14'), 2026: D(26, '12', '14') }], [/wright/i, { 2023: D(23, ['16', { tp: 'UNA VIDA' }], '77'), 2025: D(25, ['120', { tp: 'VP' }]) }], [/\bawa\b|13 auto/i, { 2025: D(25, ['13', { tp: 'AWA' }]), 2026: D(26, '13') }],
  [/van der steur/i, { 2025: D(25, '19') }], [/af corse/i, { 2023: D(23, '61'), 2025: D(25, '21'), 2026: D(26, '21') }], [/heart of racing/i, { 2023: D(23, '23', '27'), 2025: D(25, '27'), 2026: D(26, '27') }], [/pratt|^corvette racing/i, { 2023: D(23, '3'), 2025: D(25, '3', '4'), 2026: D(26, '3', '4') }],
  [/korthoff/i, { 2023: D(23, ['32', { asa: '#17a59f' }]), 2025: D(25, '32') }], [/conquest/i, { 2025: D(25, '34'), 2026: D(26, '34') }], [/dxdt/i, { 2025: D(25, '36'), 2026: D(26, '36') }], [/magnus/i, { 2023: D(23, '44'), 2025: D(25, '44'), 2026: D(26, '44') }], [/wayne taylor|andretti/i, { 2025: D(25, '45'), 2026: D(26, '45') }],
  [/cetilar/i, { 2023: D(23, '47'), 2025: D(25, ['47', { tp: 'Cetilar' }]) }], [/winward/i, { 2023: D(23, ['57', { tp: 'WARD' }]), 2025: D(25, ['57', { tp: 'CRAIN' }]), 2026: D(26, ['57', { tp: 'CRAIN' }]) }], [/multimatic|^ford racing/i, { 2025: D(25, ['64', FO], ['65', FO]) }], [/gradient/i, { 2025: D(25, ['66', FO]) }], [/myers riley/i, { 2026: D(26, ['16', FO]) }],
  [/inception/i, { 2023: D(23, '70'), 2025: D(25, '70') }], [/^ao\b/i, { 2023: D(23, ['80', { tp: 'AO', asa: '#1fb054', mais: dentes }]), 2025: D(25, ['77', { tp: 'AO', asa: '#17a870', mais: dentes }]) }], [/forte/i, { 2023: D(23, '78'), 2025: D(25, '78') }], [/lone star/i, { 2025: D(25, '80') }], [/dragonspeed/i, { 2025: D(25, '81') }],
  [/pfaff/i, { 2023: D(23, '9'), 2025: D(25, ['9', { tp: 'MOTUL' }]), 2026: D(26, ['9', { tp: 'DU ER', asa: '#e9a413' }]) }], [/turner/i, { 2023: D(23, '95', '96'), 2025: D(25, '96') }], [/kelly.?moss/i, { 2023: D(23, '91', '92') }], [/iron lynx/i, { 2023: D(23, '63') }], [/iron dames/i, { 2023: D(23, '83') }], [/\bnte\b/i, { 2023: D(23, '42') }],
  [/weathertech/i, { 2023: D(23, '79') }], [/risi/i, { 2023: D(23, '62') }], [/^rs1/i, { 2026: D(26, '28') }]
];
/* quem corre na GTD PRO (placa vermelha) em cada ano; os outros são GTD (verde) */
const PROS = { 2022: '2 3 4 9 14 15 19 23 24 25 62 63 79 93 97', 2023: '3 9 14 19 23 53 61 62 63 64 79 95', 2024: '1 3 4 9 14 15 19 23 35 60 62 64 65 75 77 82', 2025: '007 1 3 4 9 14 15 20 48 64 65 69 75 77 81 91', 2026: '033 1 3 4 9 14 15 48 59 62 64 65 68 69 74 75 77 81 911' };
const ePRO = (num, ano) => ano >= 2022 && (PROS[Math.min(2026, Math.max(2022, ano))]).split(' ').includes(String(num)), FEI = {};
/* m: a marca do carro naquele ano (do histórico): a pintura só serve se for do mesmo carro */
function daIMSA(eq, num, ano, m){ const l = IMSA.find(x => x[0].test(eq)), pro = ePRO(num, ano); if(!l) return null; let mel = null; for(const a of Object.keys(l[1])) for(const n of Object.keys(l[1][a])){ const q = l[1][a][n], t = TI[q[0]]; if(!t || m && t.m !== m) continue; const nota = Math.abs(a - ano) * 10 + (n === num ? 0 : 3); if(!mel || nota < mel[0]) mel = [nota, q]; }
  if(!mel) return null; const [k, o] = mel[1], id = k + (pro ? 'p' : ''); return FEI[id] || (FEI[id] = imsa(k, Object.assign({}, o, { pro }))); }
/* marca de cada equipe quando não há desenho, pelo nome do carro, dos patrocinadores ou da própria equipe */
const MARCAS = [[/temerario/i, 'temerario'], [/lambo|hurac|grasser|\bgrt\b|\bssr\b|iron lynx/i, 'huracan'], [/ferrari|kessel|296|488|af corse|emil frey|vista|triarsi|risi|cetilar|conquest/i, 'ferrari'], [/porsche|manthey|911|pfaff|wright|proton|pure rxcing|herberth|lionspeed|rutronik|ebm|bernhard|toksport|dinamic|kellymoss|\bao\b/i, 'porsche'], [/merc|amg|good ?smile|winward|landgraf|\bhrt\b|haupt|akkodis|gruppe ?m|\bgetspeed|getspeed|madpanda|korthoff|2 ?seas|riley|lone star|craft-?bamboo/i, 'mercedes'], [/audi|phoenix|\babt\b|attempto|engstler|saint[eé]loc|\bland\b|\bwrt\b|r8/i, 'audi'], [/bmw|schubert|rowe|\bbmw m\b|paul miller|turner|walkenhorst|century|project 1|\bm4\b/i, 'bmw'], [/aston|vantage|comtoyou|heart of racing|beechdean|walkenhorst|\btf sport|garage 59 aston/i, 'aston'], [/mclaren|720|garage 59|d[öo]rr|united autosports|optimum|inception|crowdstrike|\bjp\b/i, 'mclaren'], [/ford|mustang|proton ford|multimatic|gradient|dragon/i, 'mustang'], [/corvette|chev|z06|c8|pratt|\bdxdt\b|awa/i, 'corvette'], [/lexus|rc ?f|vasser|akkodis|toyota/i, 'lexus']];
const semente = s => { let h = 7; for(const c of String(s)) h = h * 31 + c.charCodeAt(0) >>> 0; return h; };
/* o carro que a equipe usou naquele ano no campeonato, pelo histórico do jogo (HIST.T: piloto, equipe, carro, número) */
function historico(c, ano, camp){ const H = typeof window !== 'undefined' && window.HIST, t = H && H.T && H.T[camp] && H.T[camp][ano]; if(!t || !t[5]) return ''; try { const l = String(t[5]).split(/[;|]/).map(x => x.split(',')), q = l.filter(x => (H.E[parseInt(x[1], 36)] || '') === c.eq), m = q.find(x => String(x[3]) === String(c.num)) || q[0]; return m ? H.K[parseInt(m[2], 36)] || '' : ''; } catch(e){ return ''; } }
/* os que têm corpo próprio desde antes de 2022: vale em qualquer ano. O RSR de 2013 a 2016 (motor atrás) aparece com o corpo do de 2017 */
const GTES = [[/488 GTE/i, '488e', 'f'], [/488/, '488', 'g'], [/911 RSR/i, 'rsr', 'r']], corpoGTE = h => { const x = h && GTES.find(q => q[0].test(h)); return x || null; };
/* antes de 2022 só entram os modelos que já eram os de hoje; os que saíram de linha (BMW M6, Bentley, Acura NSX, GTE…) seguem no corpo comum da categoria */
const ANTES = [[/GT4|Vantage GTE|M8 GTE|ultra|GT America/i, null], [/R8 LMS/i, 'audi'], [/AMG GT3/i, 'mercedes'], [/Hurac[áa]n GT3/i, 'huracan'], [/911 GT3 R/i, 'porsche'], [/RC ?F GT3/i, 'lexus'], [/Vantage AMR GT3/i, 'aston'], [/720S/i, 'mclaren'], [/Vantage AMR|M177/i, 'aston']];
export function daGaragem(c, ano, est, onde){
  if(ano < 2022){ const h = historico(c, ano, onde && onde.camp), x = h && ANTES.find(q => q[0].test(h)); if(!corpoGTE(h) && (!x || !x[1])) return null; }
  const r = escolhe(c, ano, est, onde); if(r && onde && onde.camp === 'imsa' && ano < 2019) r.pneu = 'CONTINENTAL'; return r;
}
function escolhe(c, ano, est, onde){
  const eq = c.eq || '', camp = onde && onde.camp, n = +c.num || 0, l = DTM.find(x => x[0].test(eq)); let d = l && l[1][ano];
  if(camp === 'imsa'){ const h = historico(c, ano, camp), x = MARCAS.find(q => q[0].test(h)), q = (x || !h) && !corpoGTE(h) && daIMSA(eq, String(c.num), ano, x && x[1]); if(q) return { ficha: 'gt3-' + q.m, librea: { c: q.c, f(p){ p.camp = camp; p.dtm = false; q.f(p); } } }; d = null; }
  if(d && corpoGTE(historico(c, ano, camp))) d = null; /* a tabela da DTM vale para a mesma equipe em outros campeonatos, desde que com os mesmos carros */
  if(d){ const k = d[n] ? n : Object.keys(d)[n % Object.keys(d).length], id = d[k], q = L[id]; return { ficha: 'gt3-' + T[id].m, librea: { c: q.c, f(p){ p.dtm = camp === 'dtm'; q.f(p); } } }; }
  const de = s => { const m = s && MARCAS.find(x => x[0].test(s)); return m && m[1]; }, h0 = historico(c, ano, camp), g0 = corpoGTE(h0) || (!h0 && camp === 'dtm' && ano < 2023 && /af corse/i.test(eq) ? GTES[1] : null), m = g0 ? g0[1] : de(h0) || de(eq) || de((c.marcas || []).join(' ')) || (est === 'gt3-911' ? 'porsche' : est === 'gt3-gt' ? ['ferrari', 'mclaren', 'huracan', 'corvette'][semente(eq) % 4] : ['mercedes', 'bmw', 'aston', 'mustang'][semente(eq) % 4]);
  /* as pinturas lidas das fotos do GTE; quem não tem a sua segue no desenho comum */
  const gd = g0 && gte(g0[2], eq, c.num, ano); if(gd) return { ficha: 'gt3-' + m, librea: { c: gd.c, f(p){ p.camp = camp; p.dtm = camp === 'dtm'; p.tst = p.dtm ? null : gd.tst; gd.f(p); p.claro = claro(gd.c[0]); p.op = camp === 'wec' || camp === 'elms' || camp === 'asian_lms' ? { fundo: gd.pro ? '#12874a' : '#e4571f', cor: B, borda: B } : camp === 'imsa' ? { fundo: B, borda: R } : { fundo: B, borda: P }; } } };
  const q = CASAS.find(x => x[0].test(eq) && (!x[4] || x[4].includes(n))), [c0, c1, c2] = Array.isArray(c.cc) ? c.cc : c.pintura && c.pintura.c || [c.cor || R, B, P], g = q ? generica(q[1], q[2], eq, q[3]) : generica([c0, c1 || B, c2 || P], semente(eq) % 4, eq), f0 = g.f; g.f = p => { p.camp = camp; p.dtm = camp === 'dtm'; f0(p); };
  if(camp === 'imsa'){ const cl = ePRO(c.num, ano) ? PRO : GTD, f1 = g.f; g.c = [g.c[0], cl, g.c[2]]; g.f = p => { f1(p); p.pol('plA', cl, [[3, .8], [4.5, .8], [4.5, 1.6], [3, 1.6]]); p.gtd = cl; p.op = { imsa: cl }; }; }
  return { ficha: 'gt3-' + m, librea: g };
}
