/* Porsche 911 GT3 Cup: Porsche Supercup e Porsche Cup do Brasil (2013 em diante). Lataria do 992 (2021 em diante), medida em três fotos do mesmo carro (ferramentas/carros3d/gt3.py, CUP);
   de 2013 a 2020 corria o 991, muito parecido, e o jogo usa a mesma lataria. As pinturas de 2021 (e as da GP Elite de 2022) são lidas das fotos de cada carro (_cuptracos.js); nos outros anos
   a equipe repete a dela, e quem não tem foto corre com as próprias cores num desenho comum. d = metros atrás do eixo dianteiro, z = altura. O número é sempre o que a corrida deu. */
import { T } from './_cuptracos.js';
import { BAND, pais, curto } from './_pais.js';
export const SERIE = { estilos: ['porsche'], anos: [2013, 2026] };
const P = '#17181c', B = '#f3f3f1', AZ = '#1f4fa3', VM = '#d8202c';
const FICHA = { malha: 'gt3-cup', acaba: comum, pa: [3.33, 1.145], porta: [[.60, .20], [.585, .50], [.64, .80], [1.86, .86], [1.845, .62], [1.71, .37], [1.50, .21]], pl: [.742, .582], hc: -.36 };
export const ficha = id => id === 'gt3-cup' ? FICHA : null;
const claro = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150; };
/* ── bandeira do piloto na coluna da porta (lista das bandeiras em _pais.js) */
const COL = [[1.715, .868], [1.852, .868], [1.94, 1.135], [1.835, 1.142]];
function bandeira(p, cc){ const b = BAND[cc]; if(!b) return; p.recorte('lado', COL, g => { const x0 = 1.70, w = .25, y0 = -1.15, h = .29, R = (c, x, y, a, l) => { g.fillStyle = c; g.fillRect(x, y, a, l); }, [k, ...c] = b;
  g.transform(1, 0, -.40, 1, .40 * -1, 0); const X = x0 + .02, W = .145, Y = y0;  /* a coluna é inclinada: a bandeira acompanha */
  if(k === 'v') c.forEach((q, i) => R(q, X, Y + h * i / c.length, W, h / c.length + .002)); else if(k === 'h') c.forEach((q, i) => R(q, X + W * i / c.length, Y, W / c.length + .002, h));
  else { const cx = X + W / 2, cy = Y + h / 2; if(k === 'x'){ R(c[0], X, Y, W, h); R(c[1], cx - .022, Y, .044, h); R(c[1], X, Y + h * .30, W, .044); if(c[2]){ R(c[2], cx - .010, Y, .020, h); R(c[2], X, Y + h * .30 + .012, W, .020); } } else if(k === '+'){ R(c[0], X, Y, W, h); R(c[1], cx - .014, cy - .046, .028, .092); R(c[1], cx - .046, cy - .014, .092, .028); }
    else if(k === 'o'){ R(c[0], X, Y, W, h); g.fillStyle = c[1]; g.beginPath(); g.arc(cx, cy, .040, 0, 7); g.fill(); } else if(k === 'br'){ R('#0f8f3c', X, Y, W, h); g.fillStyle = '#f7d417'; g.beginPath(); g.moveTo(cx, cy - .105); g.lineTo(cx + .058, cy); g.lineTo(cx, cy + .105); g.lineTo(cx - .058, cy); g.fill(); g.fillStyle = '#1f3f94'; g.beginPath(); g.arc(cx, cy, .034, 0, 7); g.fill(); }
    else if(k === 'tr'){ R('#e30a17', X, Y, W, h); g.fillStyle = B; g.beginPath(); g.arc(cx, cy - .02, .036, 0, 7); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(cx, cy - .008, .029, 0, 7); g.fill(); g.fillStyle = B; g.beginPath(); g.arc(cx, cy + .030, .010, 0, 7); g.fill(); }
    else if(k === 'us'){ for(let i = 0; i < 9; i++) R(i % 2 ? B : '#b22234', X + W * i / 9, Y, W / 9 + .001, h); R('#2a3566', X + W * .45, Y, W * .55, h * .42); }
    else { R('#1f3a7c', X, Y, W, h); g.lineCap = 'butt'; for(const [q, l] of [[B, .034], ['#c8102e', .012]]){ g.strokeStyle = q; g.lineWidth = l; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + W, Y + h); g.moveTo(X + W, Y); g.lineTo(X, Y + h); g.stroke(); } R(B, cx - .024, Y, .048, h); R(B, X, cy - .024, W, .048); R('#c8102e', cx - .014, Y, .028, h); R('#c8102e', X, cy - .014, W, .028); } } }); }
/* o "Mobil 1" da placa e do para-choque */
const mobil = (p, v, d, z, l, claro_) => p.texto('Mobil', v, d - l * .13, z, l * .70, { cor: claro_ ? B : AZ, peso: 700 }).caixa(v, d + l * .38, z, l * .20, l * .25, { cor: P }).texto('1', v, d + l * .38, z, l * .07, { cor: B, peso: 800 });
function comum(p){
  const f = p.f, br = p.camp === 'porsche_br', [d, z] = f.pl;
  /* fundo escuro por dentro do vidro e a testeira branca */
  p.pol('topo', '#101114', [[.31, 0], [.35, .35], [.46, .60], [.90, .66], [.96, .60], [.93, .35], [.90, 0]]).pol('topo', B, [[.885, 0], [.90, .30], [.925, .50], [.955, .72], [1.09, .72], [1.045, .50], [1.02, .30], [1.005, 0]]).texto('Mobil', 'topo', .945, -.055, .34, { cor: AZ, peso: 700 }).caixa('topo', .945, .185, .085, .085, { cor: P }).texto('1', 'topo', .945, .185, .030, { cor: B, peso: 800 });
  /* placa do número */
  p.caixa('lado', d, z, .355, .335, { cor: B, r: .010 }); const n = p.num; if(n) p.texto(n, 'lado', d, z + .014, Math.min(.30, [0, .062, .175, .275][n.length] || .29), { cor: P, peso: 600, f: 'helv', h: .172 });
  if(br) p.caixa('lado', d, z - .132, .355, .070, { cor: '#4b2a86', r: .006 }).texto('OAKBERRY', 'lado', d, z - .132, .27, { cor: B, peso: 800, it: 1 }); else mobil(p, 'lado', d, z - .130, .23);
  p.caixa('lado', d - .06, z + .135, .19, .010, { cor: '#c9cbd0' });
  /* adesivos iguais em todos: Hugo Boss, Esso, Mobil 1 e Michelin */
  p.caixa('lado', 1.930, .292, .180, .074, { cor: '#141518', r: .003 }).texto('BOSS', 'lado', 1.930, .299, .130, { cor: B, peso: 600, f: 'serif' }).caixa('lado', 1.930, .200, .172, .084, { cor: VM, r: .003 }).texto('ESSO', 'lado', 1.930, .200, .105, { cor: B, peso: 800 });
  mobil(p, 'lado', -.605, .200, .235, !claro(p.para || '#808080'));
  p.caixa('frente', 0, .455, .50, .056, { cor: '#1f3f94', r: .004 }).texto('MICHELIN', 'frente', .035, .455, .34, { cor: B, peso: 800, it: 1 });
  /* nome no teto e bandeira na coluna */
  const nm = curto(p.d.pil); if(nm) for(const [y, ler] of [[.468, 'esq'], [-.468, 'dir']]) p.texto(nm, 'topo', 1.52, y, Math.min(.60, .040 * nm.length), { cor: claro(p.teto || '#808080') ? P : B, peso: 700, ler }); bandeira(p, pais(p.d.pil));
  const R = 'rgba(8,8,10,.60)'; p.pol('lado', R, f.porta, { linha: .0045, aberto: 1, s: 1 }).pol('lado', 'rgba(255,255,255,.10)', f.porta.map(q => [q[0] + .004, q[1] - .001]), { linha: .0025, aberto: 1, s: 1 });
  const ct = claro(p.cauda || '#808080') ? '#1b1c20' : B; p.texto('PORSCHE', 'tras', 0, .692, .54, { cor: ct, peso: 700, esp: .55 }); if(!p.semGT) p.texto('GT3 Cup', 'tras', 0, .655, .15, { cor: ct, peso: 700, it: 1 });
}
/* cor do espelho e da placa da asa de cada carro (é assim que se conhece o piloto), a asa e o que vai escrito nela */
const AC = { '21_1': [B, '#f486ce', 'BWT', '#1c62b6', 'BWT'], '21_2': ['#f486ce', '#f486ce', 'BWT', '#1c62b6', 'BWT'], '21_3': ['#2f7fc8', '#f486ce', 'BWT', '#1c62b6', 'BWT'], '21_4': [P, P, 'LECHNER', B, 'LECHNER'], '21_5': ['#ee4f2b', P, 'LECHNER', B, 'LECHNER'], '21_6': ['#e8cf2a', '#5fc3ea', 'LOWA', B, 'FACH', '#4fb6e2'], '21_7': [B, P, 'FACH AUTO TECH', B, 'WUNDERLAND', P], '21_8': ['#12a859', P, 'FACH AUTO TECH', B, 'WUNDERLAND'],
  '21_11': ['#c79c5f', P, 'CLRT', B, 'CLRT'], '21_12': ['#2b2f86', P, 'CLRT', B, 'CLRT'], '21_14': ['#2fb4c8', P, '', B, 'DINAMIC'], '21_15': ['#e8e02a', P, '', B, 'morató'], '21_16': ['#e8432e', P, '', B, ''], '21_17': ['#ecd92a', P, 'EXCLUSIVE', B, ''], '21_18': ['#d8242e', P, '', B, ''], '21_27': ['#e6e24a', B, 'nebulus', '#c9222c', 'nebulus', '#d6222e'], '21_28': [B, B, 'nebulus', '#28387e', 'nebulus', '#d6222e'], '21_29': ['#d6e62a', P, 'nebulus', B, 'NEBULUS'],
  '21_30': [P, P, 'MRS', B, 'MRS'], '21_31': ['#c79c5f', '#8a6a4a', '', B, 'MRS', P], '21_34': ['#12d24c', P, '', B, ''], '21_911': ['#d8242e', P, '', B, ''], '22_24': ['#58a6dc', P, 'WARMTESERVICE', B, ''], '22_25': ['#ee6a2c', P, 'WARMTESERVICE', B, ''], '22_26': ['#26309a', P, 'WARMTESERVICE', B, ''], '22_27': [B, P, 'WARMTESERVICE', B, '', P], '22_28': ['#1d1fae', P, 'WARMTESERVICE', B, ''], '22_29': ['#d8322c', P, '', B, 'EXPRESS'], '22_44': [B, P, '', B, 'AvD', '#d8242e'], '22_7': ['#e6432a', P, 'BRANDT', B, 'BRANDT', P] };
const LI = {}, SO = { so: 'E' }, corDe = (t, l) => t.pal[l];
/* pintura lida das fotos */
const real = k => LI[k] || (LI[k] = (() => { const t = T[k], [esp, asa, ta, ca, tp, pla = esp] = AC[k] || [P, P, '', B, '']; return { c: [t.b, esp, B], aro: '#45423f', f(p){
  p.base(t.b); p.traco('lado', t.lado, t.pal, { vira: t.vira }).traco('topo', t.topo, t.pal, SO).traco('frente', t.frente, t.pal, SO).traco('tras', t.tras, t.pal, SO);
  for(const [x, d, z, l, cor, q] of t.tx) p.texto(x, 'lado', d, z, l, Object.assign({ cor }, q)); for(const [x, d, y, l, cor, q] of t.tt) p.texto(x, 'topo', d, y, l, Object.assign({ cor }, q)); for(const [x, y, z, l, cor, q] of t.tr) p.texto(x, 'tras', y, z, l, Object.assign({ cor }, q));
  asas(p, asa, ta, ca, pla, tp); p.para = PARA[k] || t.b; p.teto = TETO[k] || t.b; p.cauda = CAUDA[k] || t.b; p.semGT = t.tr.length && k !== '22_7'; } }; })());
function asas(p, asa, ta, ca, pla, tp){ const [d, z] = p.f.pa; p.pol('asa', asa, [[2.9, -1.1], [3.7, -1.1], [3.7, 1.1], [2.9, 1.1]]).pol('plA', pla, [[2.9, .8], [3.8, .8], [3.8, 1.6], [2.9, 1.6]]);
  if(ta) p.texto(ta, 'asa', 3.34, 0, Math.min(.80, .12 * ta.length), { cor: ca, peso: 800 }); if(tp) p.texto(tp, 'plA', d, z, Math.min(.30, .06 * tp.length), { cor: claro(pla) ? P : B, peso: 800 }); }
/* cor de fundo onde vão o Mobil 1 do para-choque, o nome no teto e o PORSCHE de trás */
const PARA = { '21_4': P, '21_5': '#2a3b59', '21_6': '#90c22c', '21_14': P, '21_15': P, '21_16': P, '21_17': '#a4a7aa', '21_18': '#a4a7aa', '21_27': P, '21_29': P, '21_30': P, '21_31': P, '21_34': P, '21_911': '#b2b4b7' };
const TETO = { '21_27': P, '21_30': P, '21_31': P, '21_34': P, '21_17': '#1581cd', '21_18': '#1579c6' }, CAUDA = { '21_4': '#df382e', '21_5': '#2a3b59', '21_14': '#12d24c', '21_15': '#12d24c', '21_16': '#12d24c', '21_17': '#1581cd', '21_18': '#1579c6', '21_27': '#e0222c', '21_29': P, '21_31': P, '21_34': '#12d24c', '21_911': P, '22_29': P, '22_44': '#1f8a4a', '22_7': '#3fae49' };
/* equipe sem foto: as cores dela num desenho comum */
const DES = [
  (p, x, y, w) => p.lado(y, [[-1.3, 0], [.45, 0], [.95, .34], [2.1, .46], [2.9, .62], [5, .66], [5, 0]]).lado(w, [[.45, 0], [.52, 0], [1.0, .305], [2.1, .425], [2.9, .585], [5, .625], [5, .66], [2.9, .62], [2.1, .46], [.95, .34]]).topo(y, [[-1.2, 0], [.4, 0], [.4, .30], [-1.2, .20]]).topo(w, [[-1.2, .20], [.4, .30], [.4, .335], [-1.2, .235]]).tras(y, [[-1.1, 0], [1.1, 0], [1.1, .66], [-1.1, .66]]),
  (p, x, y, w) => p.lado(y, [[1.35, 0], [5, 0], [5, 1.5], [2.45, 1.5]]).lado(w, [[1.24, 0], [1.35, 0], [2.45, 1.5], [2.34, 1.5]]).topo(y, [[2.2, 0], [5, 0], [5, 1.1], [2.0, 1.1]]).topo(w, [[-1.2, .30], [.4, .46], [.4, .54], [-1.2, .37]]).tras(y, [[-1.1, 0], [1.1, 0], [1.1, 1.2], [-1.1, 1.2]]),
  (p, x, y, w) => p.lado(y, [[-1.3, .60], [.3, .74], [1.9, .80], [5, .76], [5, 1.5], [-1.3, 1.5]]).lado(w, [[-1.3, .565], [.3, .705], [1.9, .765], [5, .725], [5, .76], [1.9, .80], [.3, .74], [-1.3, .60]]).topo(y, [[-1.3, 0], [5, 0], [5, 1.1], [-1.3, 1.1]]).lado(w, [[.35, 0], [2.1, 0], [2.1, .19], [.35, .19]]).tras(y, [[-1.1, .735], [1.1, .735], [1.1, 1.2], [-1.1, 1.2]]),
  (p, x, y, w) => p.lado(y, [[.30, .16], [.62, .86], [1.35, .86], [1.02, .16]]).lado(w, [[1.02, .16], [1.35, .86], [1.42, .86], [1.09, .16]]).lado(y, [[2.55, 0], [2.95, 1.2], [5, 1.2], [5, 0]]).lado(w, [[2.48, 0], [2.88, 1.2], [2.95, 1.2], [2.55, 0]]).topo(y, [[-1.2, 0], [.4, 0], [.4, .17], [-1.2, .12]]).topo(y, [[.9, 0], [2.1, 0], [2.1, .24], [.9, .22]]).tras(y, [[-1.1, .53], [1.1, .53], [1.1, .735], [-1.1, .735]])
];
const semente = s => { let h = 7; for(const c of String(s)) h = h * 31 + c.charCodeAt(0) >>> 0; return h; };
const nome = s => String(s || '').split(/\s*\/\s*/)[0].replace(/^team\s+|\bteam\b|racing team|motorsports?|\bracing\b|\bs\.?r\.?l\.?\b|\bby\b.*|\bwith\b.*|\bgt\b/gi, '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 16) || String(s || '').toUpperCase().slice(0, 16);
const generica = (cs, k, eq, o = {}) => ({ c: [cs[0], o.esp || cs[1], cs[2]], aro: '#45423f', f(p){
  const [x, y, w] = cs, m = p.d.marcas || [], tc = o.tc || (claro(x) ? P : B); p.base(x); DES[k](p, x, y, w); const t = o.t || nome(eq), l = Math.min(.86, .085 * t.length + .10), borda = [claro(tc) ? 'rgba(12,12,14,.5)' : 'rgba(255,255,255,.65)', .008];
  if(m[0] && !o.t) p.logo(m[0], 'lado', 1.36, .60, .62).logo(m[0], 'topo', p.f.hc, 0, .60); else if(t) p.texto(t, 'lado', .98 + l / 2, .60, l, { cor: tc, peso: 800, borda }).texto(t, 'topo', p.f.hc, 0, Math.min(.66, l), { cor: k === 2 ? (claro(y) ? P : B) : tc, peso: 800, borda });
  if(m[1]) p.logo(m[1], 'lado', 2.62, .81, .30); asas(p, P, t.length < 14 ? t : '', B, y, ''); p.para = k === 0 ? y : x; p.teto = k === 2 ? y : x; p.cauda = k === 2 ? x : y; } });
/* equipe → pinturas [ano da foto, números]; se o número da corrida não está na lista, a equipe usa uma das dela com o número dado. o: só até/desde tal ano */
const EQ = [[/^bwt lechner|^lechner racing$|walter lechner|lechner msg/i, '21', [1, 2, 3], 2018], [/lechner racing (middle|academy)/i, '21', [4, 5]], [/fach/i, '21', [6, 7, 8]], [/clrt/i, '21', [11, 12]], [/dinamic/i, '21', [14, 15, 16]], [/parker/i, '21', [17, 18]], [/huber/i, '21', [27, 28, 29]], [/mrs|cup-racing/i, '21', [30, 31]], [/^porsche (motorsport|ag)|h\.?c\.? f\. porsche/i, '21', [911]], [/gp elite/i, '22', [24, 25, 26, 27, 28, 29]], [/^id racing/i, '22', [44]]];
/* cores conhecidas de quem não tem foto (de memória, desenho simplificado) */
const CASAS = [[/alm[ée]ras|forestier/i, ['#e9ebee', '#1f4fa3', VM], 1, { t: 'ALMÉRAS' }], [/ombra/i, ['#16181d', '#e8d22a', B], 3, { t: 'OMBRA' }], [/target/i, ['#f1f1ef', '#d8202c', P], 0, { t: 'TARGET' }], [/lukas|f[öo]rch|olimp/i, ['#1f4fa3', VM, B], 0, { t: 'FÖRCH' }], [/verva/i, ['#f1f1ef', '#d8202c', '#8a8f96'], 1, { t: 'VERVA' }], [/lechner/i, ['#c9cdd2', '#1f4fa3', VM], 0, { t: 'LECHNER' }],
  [/momo|megatron|partrax/i, ['#c8202a', P, '#f2c21a'], 1, { t: 'MOMO' }], [/hadeca/i, ['#17181c', '#e8622a', B], 0, { t: 'HADECA' }], [/century/i, ['#1f2f5c', '#e8622a', B], 1, { t: 'CENTURY' }], [/project 1|allyou/i, ['#f1f1ef', '#3fae49', P], 3, { t: 'PROJECT 1' }], [/bleekemolen/i, ['#ee6a1c', P, B], 0, { t: 'BLEEKEMOLEN' }], [/attempto/i, ['#17181c', '#8bc63f', B], 1, { t: 'ATTEMPTO' }], [/looping|cartech/i, ['#f1f1ef', '#e8a01c', '#1f4fa3'], 3, { t: 'CARTECH' }]];
export function daGaragem(c, ano, est, onde){
  const eq = c.eq || '', n = +c.num || 0, camp = onde && onde.camp, poe = q => ({ ficha: 'gt3-cup', pneu: 'MICHELIN', librea: { c: q.c, aro: q.aro, f(p){ p.camp = camp; q.f(p); } } });
  if(/brandt|paludo/i.test(eq + ' ' + (c.nome || '')) && camp === 'porsche_br') return poe(real('22_7'));
  const l = EQ.find(x => x[0].test(eq) && (!x[3] || ano >= x[3])); if(l) return poe(real(l[1] + '_' + (l[2].includes(n) ? n : l[2][n % l[2].length])));
  const q = CASAS.find(x => x[0].test(eq)), [c0, c1, c2] = Array.isArray(c.cc) ? c.cc : [c.cor || '#c8161f', B, P], g = q ? generica(q[1], q[2], eq, q[3]) : generica([c0, c1 || B, c2 || P], semente(eq || c.nome) % 4, eq || curto(c.nome)); return poe(g);
}
