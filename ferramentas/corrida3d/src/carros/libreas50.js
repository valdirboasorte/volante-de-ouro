/* Corrida 3D: as pinturas da Fórmula 1 de 1950 a 1965. Cada carro ia na cor do país da equipe: vermelho da Itália, verde da
   Inglaterra, azul da França, prata da Alemanha, amarelo da Bélgica. Quase sem adesivo: só o número e, às vezes, um escudo. */
import { BR, PR, HV, HP, HB, vai, dn, ponta, semBrilho } from './libreas60.js';
const AM = '#f3cd1a', DIN = { f: 'din', peso: 600, t: 1 };
/* o número: em cima do bico e dos dois lados da cauda (motor na frente) ou embaixo do cockpit (motor atrás) */
const frente = p => p.F.casco.d1 == null && p.F.casco.cauda && p.A.c > .90;
const num = (p, op = {}) => { const A = p.A, f = frente(p), o = vai({ f: 'helv', peso: 700 }, op), b = op.u != null ? op.u : f ? .30 : .40, h = op.h || (f ? .24 : .20); p.numero('casco', A.b + (A.c - A.b) * b, 0, h * (op.bico || .92), vai({ cima: 1, fr: 1 }, o));
  if(f){ const d = A.e + (op.dt || .36), z0 = p.v(p.F.casco.base, d), z1 = A.zc(d); p.numero('casco', d, z0 + (z1 - z0) * (op.v || .60), h, o); } else { const d = op.d != null ? op.d : meioD(p); p.numero('casco', d, op.z || meioZ(p, d), h * .92, o); } return p; };
const disco = { cor: PR, disco: BR, rd: .90 };
/* carro de motor atrás: o disco vai na lata embaixo do cockpit, entre o assoalho e a beirada do buraco */
const meioD = p => p.A.c + (p.A.e - p.A.c) * .52, meioZ = (p, d) => p.v(p.F.casco.base, d) + (p.A.zc(d) - p.v(p.F.casco.base, d)) * .47;
/* escudo da Ferrari nos lados, perto do para-brisa */
const escudo = p => { const A = p.A; p.cavalo('casco', A.c - (frente(p) ? .20 : .02), A.zc(A.c - .20) - (frente(p) ? .17 : .14), frente(p) ? .105 : .080); return p; };
/* a cor do país pelo nome da equipe */
const PAIS = [
  [/ecurie ecosse/, ['#1c2f63', BR]], [/walker/, ['#14234f', BR]], [/bandeirantes/, ['#f2cd1c', '#1d6b3a']], [/sud americana|fangio|daponte|mieres|marimon|gonzalez|estefano/, ['#2f74b8', AM]], [/uria/, ['#8fc0e0', '#c8141c']], [/bhanudej/, ['#5f9fd6', AM]],
  [/belge|belgique|francorchamps|legat|berger|walckiers|pilette|eperon|galloise|scirocco belge/, [AM, PR]], [/espadon|graffenried|suisse|siffert|filipinetti|rochat|balsa sp/, ['#b8161e', BR]],
  [/talbot|rosier|pozzi|etancelin|sommer|bleue|lutetia|levegh|mairesse|cabantous|chaboud|grignard|gordini|simon|lucienbonnet|testut|bugatti|balsa|bayol|chiron|manzon|trintignant|collomb|urbain|demi litre/, ['#2a5fae', BR]],
  [/veritas|ulmen|riess|helfrich|heeks|niedermayr|brudes|motor presse|klenk|peters|nacke|fischer|krakau|klodwig|krause|greifzu|rennkollektiv|bauer|loof|herrmann|karch|seidel|bechem|stuck|\bafm\b|colonia|kuhnke|pietsch|porsche|behra|daimler|blanchard/, ['#b4b9be', PR]],
  [/camoradi|leader cards|lubin|cade|hap sharp|jim hall|wyatt|wheeler|harrison|momo|zerex|mecom|revson|armbruster|dochnal|temple buell|north american/, ['#eceae2', '#1f4fa0']], [/bonnier|maarsbergen/, ['#e8701a', PR]],
  [/centro sud|maserati|ferrari|osca|milano|varzi|plate|branca|filippis|landi|marzotto|caprara|piotti|guastalla|volpini|scotti|scarlatti|ugolini|castellotti|dusio|munaron|de riu|volonterio|biondetti|de tomaso|settecolli|serenissima|venezia|ambroeus|pescara|starrabba|jolly|fisa|turismo e sport|derrington|creus|godia|chimeri|monte carlo|lupini/, ['#ae151c', BR]]
];
const VERDE = ['#12432e', BR], pais = p => { const n = String(p.d.eq || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); for(const [re, c] of PAIS) if(re.test(n)) return c; return VERDE; };
export const L50 = {
  /* quem não tem pintura própria: a cor do país */
  pais50: { c: ['#12432e', BR], aro: '#c9ccd0', f(p){ const [a, b] = pais(p); p.base(a); const cl = /^#(e|f)/.test(a); num(p, cl ? { cor: PR } : b === PR ? disco : p.ano > 1957 ? disco : { cor: BR }); } },
  alfa50: { c: ['#8f1217', BR, '#1d6b3a'], aro: '#c9ccd0', f(p){ const A = p.A; p.base('#93141a'); num(p, { cor: BR, h: .26, v: .58 }); p.solto('casco', .82, .60, {}, g => trevo(g, .20)); p.solto('casco', A.b + .06, 0, { cima: 1, fr: 1 }, g => p._logo(g, 'eq-alfa-romeo', .06)); } },
  ferrari50: { c: ['#b1121a', BR, '#ffd400'], aro: '#c9ccd0', f(p){ p.base(p.ano > 1957 ? '#b8131b' : '#aa1219'); num(p, p.ano === 1957 || p.ano > 1957 && p.ano < 1961 ? { cor: BR } : { cor: BR }); escudo(p); } },
  ferrari61: { c: ['#b8131b', BR, '#ffd400'], aro: '#b9b9b6', f(p){ const A = p.A, B = { f: 'helv', peso: 700, cor: BR }; p.base('#b9131b'); p.numero('casco', A.b + .62, 0, .20, vai(B, { cima: 1, fr: 1 })); p.numero('casco', A.e + .16, .44, .21, B); escudo(p); p.solto('casco', A.b + .30, 0, { cima: 1, fr: 1 }, g => { p._forma(g, 'escudo', .040, { cor: '#ffd400' }); }); } },
  lancia50: { c: ['#8f1118', BR, '#1c3f94'], aro: '#c9ccd0', f(p){ const A = p.A; p.base('#96121a'); num(p, { cor: BR, h: .24 }); p.solto('casco', A.b + .06, 0, { cima: 1, fr: 1 }, g => p._logo(g, 'eq-lancia', .055)); } },
  maserati50: { c: ['#b0141c', BR, AM], aro: '#c9ccd0', f(p){ const A = p.A, n = String(p.d.eq || ''); p.base('#b1151d'); if(p.ano === 1957 && /alfieri/i.test(n)) p.frente(AM, A.b + .10); num(p, { cor: BR, h: .25 }); p.solto('casco', A.b + .20, 0, { cima: 1, fr: 1 }, g => tridente(g, .055)); } },
  mercedes54: { c: ['#bfc4c8', '#c01820'], aro: '#d5d8da', f(p){ p.base('#bcc1c5'); num(p, { cor: '#c4161e', h: .25 }); } },
  gordini50: { c: ['#3f82c4', BR], aro: '#c9ccd0', f(p){ p.base('#3d80c2'); num(p, { cor: BR }); for(const m of [1]) p.solto('casco', p.A.c - .16, .62, {}, g => { g.fillStyle = BR; g.beginPath(); g.arc(0, 0, .040, 0, 7); g.fill(); p._texto(g, 'G', 0, vai(HV, { h: .055, cor: '#1f4f9c' })); }); } },
  talbot50: { c: ['#1f4f9e', BR], aro: '#c9ccd0', f(p){ p.base('#1f4f9d'); num(p, { cor: BR, h: .26 }); } },
  vanwall57: { c: ['#0f3626', BR], aro: '#c9ccd0', f(p){ const A = p.A; p.base('#0f3627'); num(p, { cor: BR, h: .26, u: .34, v: .56 }); p.texto('Vanwall', 'casco', A.c - .36, .72, .30, { f: 'serif', peso: 700, cor: BR, it: 1 }); } },
  /* BRM: verde bem escuro; em 1951 o V16 era verde-claro */
  brm50: { c: ['#5f9a72', BR], aro: '#c9ccd0', f(p){ const v = p.ano < 1952; p.base(v ? '#6fa57e' : '#10362b'); num(p, v ? { cor: BR, h: .25 } : disco); p.solto('casco', p.A.b + .10, 0, { cima: 1, fr: 1 }, g => p._logo(g, 'eq-brm', .05)); } },
  brm62: { c: ['#26352f', BR], aro: '#b9babb', f(p){ const A = p.A; p.base('#25362f'); p.numero('casco', A.b + .42, 0, .20, { cima: 1, fr: 1, f: 'helv', peso: 700, cor: BR }); p.numero('casco', meioD(p), meioZ(p, meioD(p)), .22, { f: 'helv', peso: 700, cor: BR }); p.solto('casco', A.b + .10, 0, { cima: 1, fr: 1 }, g => p._logo(g, 'eq-brm', .05)); if(p.ano === 1961) p.numero('casco', A.b + .42, 0, .20, vai({ cima: 1, fr: 1, f: 'helv', peso: 700 }, disco)); } },
  connaught: { c: ['#1c5a3c', BR], aro: '#c9ccd0', f(p){ p.base('#1b573a'); num(p, { cor: BR }); } },
  hwm50: { c: ['#4f8f62', BR], aro: '#c9ccd0', f(p){ p.base('#4d8c60'); num(p, { cor: BR }); } },
  era50: { c: ['#16241d', BR], aro: '#c9ccd0', f(p){ p.base('#15231c'); num(p, { cor: BR, v: .5 }); } },
  /* Cooper de fábrica: verde com duas faixas brancas que se fecham no bico */
  cooper59: { c: ['#123f2c', BR], aro: '#2f3134', f(p){ const A = p.A; p.base('#113d2b'); if(p.ano > 1957) for(const s of [1]) p.cima('casco', BR, [[A.b - .1, .030], [A.b + .10, .045], [A.c - .02, .200], [A.c - .02, .245], [A.b + .10, .082], [A.b - .1, .065]], { s: 0 }); p.numero('casco', A.b + .42, 0, .20, vai({ cima: 1, fr: 1, f: 'helv', peso: 700 }, disco)); if(p.ano < 1961) p.numero('casco', A.r + .20, .50, .21, vai({ f: 'helv', peso: 700 }, disco)); else p.numero('casco', meioD(p), meioZ(p, meioD(p)), .185, vai({ f: 'helv', peso: 700 }, disco)); p.solto('casco', A.b + .08, 0, { cima: 1, fr: 1 }, g => p._logo(g, 'eq-cooper', .05)); } },
  walker59: { c: ['#14234f', BR], aro: '#c9ccd0', f(p){ const A = p.A, az = '#13224d'; p.base(az); p.frente(BR, A.b + .17); p.frente(az, A.b + .060); p.numero('casco', A.b + .46, 0, .20, vai({ cima: 1, fr: 1, f: 'helv', peso: 700 }, disco)); if(p.F.casco.cauda && p.ano < 1961) p.numero('casco', A.r + .20, .50, .21, vai({ f: 'helv', peso: 700 }, disco)); else p.numero('casco', meioD(p), meioZ(p, meioD(p)), .185, vai({ f: 'helv', peso: 700 }, disco)); } },
  lotus58: { c: ['#0e3d29', AM], aro: '#f1cf1f', aroMetal: '#f1cf1f', f(p){ const A = p.A, v = '#0e3c28'; p.base(v); num(p, vai(disco, { h: .21, dt: .30 })); p.solto('casco', A.b + .10, 0, { cima: 1, fr: 1 }, g => p._logo(g, 'eq-lotus', .06)); } },
  lotus62: { c: ['#0c4129', '#f5cf1c'], aro: '#f1cf1f', aroMetal: '#f1cf1f', f(p){ const A = p.A, am = '#f5cd1a'; p.base('#0c4029'); if(p.ano > 1961){ p.espinha(am, .062, A.b - .1, 9); p.saia(am, .30, .306, A.c - .3, 9); } dn(p, .42, .20); p.numero('casco', A.e - .10, .37, .20, vai({ f: 'helv', peso: 700 }, disco)); p.texto('TEAM LOTUS', 'casco', A.c + .30, A.zc(A.c + .30) - .07, .30, vai(HV, { cor: am })); p.solto('casco', A.b + .14, 0, { cima: 1, fr: 1 }, g => p._logo(g, 'eq-lotus', .10)); } },
  brp60: { c: ['#a3c97a', PR], aro: '#2f3134', f(p){ p.base('#a0c676'); num(p, disco); } },
  aston59: { c: ['#5d8f78', BR], aro: '#c9ccd0', f(p){ p.base('#5b8d76'); num(p, disco); p.solto('casco', p.A.b + .10, 0, { cima: 1, fr: 1 }, g => p._logo(g, 'aston-martin', .16)); } },
  scarab60: { c: ['#1c3f8f', BR], aro: '#c9ccd0', f(p){ const A = p.A; p.base('#1b3d8c'); p.frente(BR, A.b + .30, -.2); p.lado('casco', BR, [[A.b, .44], [1.2, .50], [2.8, .46]], { linha: .020 }); num(p, disco); } },
  yeoman60: { c: ['#12432e', '#c8141c'], aro: '#c9ccd0', f(p){ const A = p.A; p.base('#11412d'); p.frente('#c4151d', A.b + .15); p.frente('#11412d', A.b + .05); num(p, disco); } },
  porsche60: { c: ['#b9bdc1', PR], aro: '#c9ccd0', f(p){ p.base('#b7bbbf'); num(p, disco); if(p.ano > 1961) p.solto('casco', p.A.b + .16, 0, { cima: 1, fr: 1 }, g => p._logo(g, 'porsche', .05)); } },
  maarsbergen: { c: ['#e8701a', PR], aro: '#c9ccd0', f(p){ p.base('#e66d18'); num(p, disco); } },
  brabham62: { c: ['#1d7f8c', '#d9ad4a'], aro: '#a9a9a6', f(p){ const A = p.A, ou = p.ano < 1964 ? '#d6aa48' : '#c9a24a', b = p.ano < 1965 ? '#1b7a88' : '#0d3a2a'; p.base(b); p.espinha(ou, .060); p.frente(ou, A.b + .035); dn(p, .46, .19); p.numero('casco', A.e - .08, .37, .19, vai({ f: 'helv', peso: 700 }, disco)); } },
  bowmaker62: { c: ['#1a2f55', '#c8141c'], aro: '#a9a9a6', f(p){ const A = p.A; p.base('#192d52'); p.frente('#c4151d', A.b + .13); p.frente('#192d52', A.b + .05); num(p, disco); } },
  parnell63: { c: ['#14306a', BR], aro: '#a9a9a6', f(p){ p.base('#133068'); p.espinha(BR, .035); num(p, disco); } },
  siffert63: { c: ['#b8161e', BR], aro: '#a9a9a6', f(p){ p.base('#b5151d'); p.espinha(BR, .055); num(p, disco); } },
  ats63: { c: ['#b3151d', BR], aro: '#b9b9b6', f(p){ p.base('#b1141c'); num(p, { cor: BR }); } },
  honda64: { c: ['#efe9da', '#d3141c'], aro: '#b9babb', f(p){ const A = p.A, vm = '#cf141c'; p.base('#eee8d8'); p.solto('casco', A.c - .24, 0, { cima: 1, fr: 1 }, g => { g.fillStyle = vm; g.beginPath(); g.arc(0, 0, .135, 0, 7); g.fill(); }); p.numero('casco', A.b + .32, 0, .19, { cima: 1, fr: 1, f: 'helv', peso: 700, cor: PR }); p.numero('casco', meioD(p) + .12, meioZ(p, meioD(p)), .20, { f: 'helv', peso: 700, cor: PR }); p.texto('HONDA', 'casco', A.c + .10, .30, .20, HP); } },
  /* Ferrari azul e branca da equipe americana, no fim de 1964 */
  sulafrica: { c: ['#1d4f9a', BR], aro: '#a9a9a6', f(p){ const c = p.d.cs || []; p.base(c[0] || '#1d4f9a'); num(p, disco); } }
};
semBrilho(L50, .45);
/* o trevo de quatro folhas da Alfa no triângulo branco */
function trevo(g, l){ g.fillStyle = BR; g.beginPath(); g.moveTo(-l * .56, l * .42); g.lineTo(l * .56, l * .42); g.lineTo(0, -l * .56); g.closePath(); g.fill(); g.fillStyle = '#1d6b3a'; for(let k = 0; k < 4; k++){ g.save(); g.translate(0, l * .10); g.rotate(k * Math.PI / 2 + Math.PI / 4); for(const m of [-1, 1]){ g.beginPath(); g.arc(m * l * .052, -l * .135, l * .072, 0, 7); g.fill(); } g.beginPath(); g.moveTo(-l * .11, -l * .115); g.lineTo(l * .11, -l * .115); g.lineTo(0, 0); g.closePath(); g.fill(); g.restore(); } g.strokeStyle = '#1d6b3a'; g.lineWidth = l * .024; g.beginPath(); g.moveTo(0, l * .10); g.quadraticCurveTo(l * .04, l * .24, l * .10, l * .34); g.stroke(); }
/* o tridente da Maserati no oval */
function tridente(g, l){ g.fillStyle = '#1c2f6b'; g.beginPath(); g.ellipse(0, 0, l * .52, l * .70, 0, 0, 7); g.fill(); g.strokeStyle = '#d3222a'; g.lineWidth = l * .085; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, l * .42); g.lineTo(0, -l * .46); g.moveTo(-l * .26, -l * .40); g.lineTo(-l * .22, -l * .05); g.quadraticCurveTo(0, l * .12, l * .22, -l * .05); g.lineTo(l * .26, -l * .40); g.stroke(); }
