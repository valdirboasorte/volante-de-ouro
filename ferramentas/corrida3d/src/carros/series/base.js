/* As categorias de base: Fórmula 2 e Fórmula 3, com o carro e a pintura de cada equipe. */
import { f2n, f2v, f3n, f3v, regn, f4n, gb16, gb22, gb25, levar } from './_base.js';
import { F2 } from './_f2.js';
import { F3 } from './_f3.js';
import { REG, casa } from './_reg.js';
import { F4, academia, selosF4 } from './_f4.js';
import { deF2V, selosV } from './_f2v.js';
import { deF3V, selos3 } from './_f3v.js';
import { deGB3, selosGB } from './_gb3v.js';
export const SERIE = { estilos: ['f2-2018', 'f2-2024', 'f3-2019', 'f3-2025', 'tatuus-t318', 'f4-t421', 'msv-016', 'msv-022', 'msv-025'], anos: [2016, 2026] };
const FICHAS = { f2n: f2n(), f3n: f3n(), f3v: f3v(), regn: regn(), f4n: f4n(), f2v: f2v(), f2v13: f2v({ o13: 1 }), gb16: gb16(), gb22: gb22(), gb25: gb25() };
/* a aleta em cima da roda dianteira é só da F1 de 2022 a 2025 */
for(const F of Object.values(FICHAS)) if(F.susp) F.susp = Object.assign({}, F.susp, { aleta: 0 });
export const ficha = id => FICHAS[id];
/* régua de comprimentos: onde cada ponto do carro da F2 cai no da F3, corpo por corpo; plTZ e plDZ = alturas das placas das asas */
const F2F3 = { casco: [[-1.412, -1.06], [-1.19, -.86], [-.27, -.20], [.25, .28], [.77, .74], [1.3, 1.3], [1.635, 1.645], [2.0, 1.95], [2.83, 2.58], [3.26, 2.98]], capo: [[1.5, 1.52], [1.635, 1.645], [2.36, 2.27], [2.813, 2.61], [3.15, 2.90]], pod: [[.80, .72], [1.06, .96], [1.5, 1.42], [2.13, 2.03], [2.31, 2.11], [2.75, 2.46], [2.96, 2.70]], plT: [[3.38, 3.19], [3.81, 3.64]], plTZ: [[.33, .27], [.60, .62], [.876, .915]], plD: [[-1.135, -.905], [-.41, -.365]], plDZ: [[.046, .046], [.44, .345]] };
/* a F2 levada para o corpo da Regional (o T-318 não tem barbatana: a tampa do motor vai até o fim) */
const F2RG = { casco: [[-1.412, -1.165], [-1.19, -.985], [-.75, -.62], [-.27, -.22], [.25, .24], [.77, .79], [1.3, 1.3], [1.635, 1.665], [2.0, 2.0], [2.83, 2.72], [3.26, 3.06]], capo: [[1.5, 1.53], [1.635, 1.665], [2.0, 2.02], [2.36, 2.44], [2.685, 2.95], [3.15, 3.06]], pod: [[.80, .83], [1.06, 1.06], [1.5, 1.5], [2.13, 2.10], [2.75, 2.50], [2.96, 2.66]], plT: [[3.38, 3.30], [3.81, 3.69]], plTZ: [[.33, .27], [.60, .55], [.876, .824]], plD: [[-1.135, -1.02], [-.41, -.455]], plDZ: [[.046, .046], [.44, .36]] };
/* pneus da Fórmula Regional: Pirelli na Europa e no Oriente Médio, Hankook na América, na Eurocup-3 e na W Series */
const TR = [[/^mp\b|\bmp motorsport/i, b => b ? 'mp' : 'mpRB'], [/campos|griffin/i, () => 'campos'], [/hitech/i, b => b ? 'hit8' : 'hitech'], [/rodin|carlin/i, b => b ? 'rodinM' : 'rodin'], [/phm|aix/i, b => b ? 'aixB' : 'aix']], CAM = { 89: 0, 3: 2, 14: 3, 45: 3, 23: 0, 99: 0, 10: 0, 5: 3, 20: 0, 9: 1, 6: 2, 22: 0, 55: 1, 74: 1, 16: 1, 21: 2, 96: 2 }, CAMC = ['#e8252c', '#dfe81e', '#2a78d0', '#17181b'], soma = s => { let h = 0; for(const l of String(s)) h = (h * 31 + l.charCodeAt(0)) >>> 0; return h; };
function regional(c, ano, n, eq, sk){
  const pneu = /fram|eurocup3|w_series/.test(sk) ? 'HANKOOK' : 'PIRELLI', alpine = sk === 'frec' && ano >= 2021 && ano <= 2025, tcam = CAMC[CAM[n] != null ? CAM[n] : n % 4], com = f => p => { p.reg = { pneu, alpine }; return f(p); }, o = { tcam, aro: '#d2d5d9', calota: '#17181b' };
  const r = REG.find(l => l[0].test(eq)), f2 = !r && TR.find(l => l[0].test(eq)); if(r) return { ficha: 'regn', pneu, librea: Object.assign(o, { c: [r[2][0], r[2][1] || tcam, r[2][2]], f: com(p => r[1](p, n)) }) };
  if(f2){ const l = F2[f2[1](par(n), ano, n)]; return { ficha: 'regn', pneu, librea: Object.assign({}, l, o, { f: com(p => l.f(levar(p, FICHAS.f2n, FICHAS.regn, F2RG))) }) }; }
  const cs = (c.pintura && c.pintura.c || [c.cor || '#c8202c', '#f0f1f3', '#111317']).slice(0, 3); return { ficha: 'regn', pneu, librea: Object.assign(o, { c: [cs[0], cs[1], '#17181b'], f: com(p => casa(p, cs, eq, soma(eq))) }) };
}
/* Fórmula 4: a tampa do motor mais a barbatana fazem o mesmo desenho da tampa da Regional, por isso as alturas não mudam ali */
const RGF4 = { casco: [[-1.165, -1.30], [-.985, -1.10], [-.62, -.68], [-.22, -.20], [.24, .22], [.79, .77], [1.3, 1.3], [1.665, 1.69], [2.0, 2.0], [2.72, 2.76], [3.06, 3.04]], capo: [[1.53, 1.55], [1.665, 1.69], [2.02, 2.0], [2.44, 2.40], [2.95, 2.90], [3.06, 3.06]], capoZ: [[0, 0], [.6, .6], [1.2, 1.2]], pod: [[.83, .80], [1.06, 1.0], [1.5, 1.5], [2.10, 2.15], [2.50, 2.56], [2.66, 2.72]], plT: [[3.30, 3.20], [3.69, 3.60]], plTZ: [[.27, .29], [.55, .56], [.824, .838]], plD: [[-1.02, -1.015], [-.455, -.457]], plDZ: [[.046, .05], [.36, .22]] };
const F2F4 = { casco: [[-1.412, -1.30], [-1.19, -1.10], [-.75, -.68], [-.27, -.20], [.25, .22], [.77, .77], [1.3, 1.3], [1.635, 1.69], [2.0, 2.0], [2.83, 2.76], [3.26, 3.04]], capo: [[1.5, 1.55], [1.635, 1.69], [2.0, 2.0], [2.36, 2.40], [2.685, 2.90], [3.15, 3.06]], capoZ: [[0, 0], [.6, .58], [.985, .985]], pod: [[.80, .80], [1.06, 1.0], [1.5, 1.5], [2.13, 2.15], [2.75, 2.56], [2.96, 2.72]], plT: [[3.38, 3.20], [3.81, 3.60]], plTZ: [[.33, .29], [.60, .56], [.876, .838]], plD: [[-1.135, -1.015], [-.41, -.457]], plDZ: [[.046, .05], [.44, .22]] };
/* a pintura da casa (medidas da Regional) no Dallara F2 2018 */
const RGF2 = { casco: [[-1.165, -1.335], [-.985, -1.19], [-.62, -.75], [-.22, -.27], [.24, .25], [.79, .77], [1.3, 1.3], [1.665, 1.64], [2.0, 2.0], [2.72, 2.83], [3.06, 3.20]], capo: [[1.53, 1.5], [1.665, 1.64], [2.02, 2.0], [2.44, 2.50], [2.95, 3.0], [3.06, 3.16]], capoZ: [[0, 0], [.6, .6], [.985, 1.0]], pod: [[.83, .85], [1.06, 1.08], [1.5, 1.55], [2.10, 2.22], [2.50, 2.72], [2.66, 2.96]], plT: [[3.30, 3.24], [3.69, 3.78]], plTZ: [[.27, .35], [.55, .56], [.824, .90]], plD: [[-1.02, -1.03], [-.455, -.42]], plDZ: [[.046, .07], [.36, .31]] };
function formula2(c, ano, n, eq){
  const b = n <= 12 ? (n + 1) % 2 : n % 2, r = deF2V(eq, ano, n), L = (k, f) => ({ ficha: ano < 2020 ? 'f2v13' : 'f2v', librea: { c: k, tcam: b ? '#d6f01e' : '#17181b', aro: ano < 2020 ? '#b9bcc1' : '#8a8d93', calota: '#17181b', f } });
  if(r) return L(r[0], r[1]); const cs = (c.pintura && c.pintura.c || [c.cor || '#c8202c', '#f0f1f3', '#111317']).slice(0, 3);
  return L([cs[0], cs[1], '#17181b'], p => { p.reg = { pneu: 'PIRELLI', alpine: false, selos: o => selosV(p, o) }; return casa(levar(p, FICHAS.regn, FICHAS.f2v, RGF2), cs, eq, soma(eq)); });
}
/* Dallara F3 2019: a pintura da casa vem da Regional e, nas equipes que também correm na F2, da F2 de 2018 */
const RGF3 = { casco: [[-1.165, -1.135], [-.985, -.95], [-.62, -.62], [-.22, -.24], [.24, .24], [.79, .77], [1.3, 1.3], [1.665, 1.64], [2.0, 1.98], [2.72, 2.60], [3.06, 2.98]], capo: [[1.53, 1.5], [1.665, 1.64], [2.02, 1.98], [2.44, 2.34], [2.95, 2.80], [3.06, 2.95]], capoZ: [[0, 0], [.6, .6], [.985, .955]], pod: [[.83, .80], [1.06, 1.02], [1.5, 1.48], [2.10, 2.05], [2.50, 2.55], [2.66, 2.76]], plT: [[3.30, 3.15], [3.69, 3.60]], plTZ: [[.27, .40], [.55, .66], [.824, .96]], plD: [[-1.02, -.937], [-.455, -.40]], plDZ: [[.046, .054], [.36, .26]] };
const F2F3V = { casco: [[-1.335, -1.135], [-1.02, -.90], [-.54, -.48], [-.27, -.24], [.25, .26], [.64, .64], [1.3, 1.3], [1.635, 1.64], [2.0, 1.98], [2.83, 2.62], [3.2, 2.98]], capo: [[1.5, 1.5], [1.635, 1.64], [2.05, 2.02], [2.45, 2.30], [2.70, 2.545], [3.16, 2.95]], capoZ: [[0, 0], [.62, .62], [1.0, .955]], pod: [[.80, .72], [1.02, .93], [1.2, 1.12], [1.5, 1.45], [2.2, 2.03], [2.5, 2.34], [2.75, 2.55], [2.96, 2.76]], plT: [[3.24, 3.14], [3.5, 3.385], [3.78, 3.60]], plTZ: [[.35, .40], [.60, .66], [.90, .96]], plD: [[-1.03, -.937], [-.42, -.40]], plDZ: [[.07, .054], [.31, .26]] };
function formula3(c, ano, n, eq){
  const r = deF3V(eq, ano, n), L = (k, f) => ({ ficha: 'f3v', librea: { c: k, tcam: ['#17181b', '#d6f01e', '#f0431e'][trio(n)], aro: '#b9bcc1', calota: '#17181b', f } });
  if(Array.isArray(r)) return L(r[0], r[1]); if(r === 'f2'){ const g = deF2V(eq, 2022, 20 + trio(n)); return L([g[0][0], '#e2321e', g[0][2]], p => { p.f3 = o => selos3(p, o); return g[1](levar(p, FICHAS.f2v, FICHAS.f3v, F2F3V)); }); }
  const cs = (c.pintura && c.pintura.c || [c.cor || '#c8202c', '#f0f1f3', '#111317']).slice(0, 3);
  return L([cs[0], '#e2321e', '#17181b'], p => { p.reg = { pneu: 'PIRELLI', alpine: false, selos: o => selos3(p, o) }; return casa(levar(p, FICHAS.regn, FICHAS.f3v, RGF3), cs, eq, soma(eq)); });
}
/* GB3: o desenho de cada equipe; quem não foi fotografado no carro novo leva a pintura de 2024, e as outras usam as cores do jogo */
const RGGB = { casco: [[-1.165, -1.02], [-.985, -.87], [-.62, -.56], [-.22, -.20], [.24, .22], [.79, .77], [1.3, 1.25], [1.665, 1.60], [2.0, 1.94], [2.72, 2.62], [3.06, 3.04]], capo: [[1.53, 1.46], [1.665, 1.60], [2.02, 1.96], [2.44, 2.38], [2.95, 2.92], [3.06, 3.09]], capoZ: [[0, 0], [.6, .58], [.985, .845]], pod: [[.83, .72], [1.06, .94], [1.5, 1.40], [2.10, 1.98], [2.50, 2.38], [2.66, 2.52]], plT: [[3.30, 3.15], [3.69, 3.62]], plTZ: [[.27, .31], [.55, .56], [.824, .885]], plD: [[-1.02, -.965], [-.455, -.40]], plDZ: [[.046, .046], [.36, .32]] };
const GB25 = { casco: [[-1.02, -1.262], [-.60, -.76], [-.274, -.32], [.2, .2], [.85, .90], [1.3, 1.31], [1.6, 1.63], [2.0, 2.05], [2.52, 2.55], [3.04, 3.14]], capo: [[1.46, 1.48], [1.575, 1.59], [2.05, 2.08], [2.5, 2.60], [3.095, 3.30]], capoZ: [[0, 0], [.6, .6], [.835, .826]], pod: [[.72, .80], [.85, .94], [1.4, 1.45], [2.0, 2.02], [2.52, 2.50]], plT: [[3.10, 3.27], [3.66, 3.81]], plTZ: [[.30, .35], [.60, .60], [.89, .87]], plD: [[-.965, -.915], [-.40, -.43]], plDZ: [[.046, .058], [.32, .31]] };
function gb3(c, ano, n, eq, est){ const novo = est === 'msv-025', r = deGB3(eq, ano, n, novo), id = novo ? 'gb25' : est === 'msv-016' ? 'gb16' : 'gb22', L = (k, f, tcam) => ({ ficha: id, pneu: 'PIRELLI', librea: { c: k, tcam, aro: '#c9ccd1', calota: '#17181b', f: p => { p.gv = novo ? 25 : est === 'msv-016' ? 16 : 22; return f(p); } } }), pra25 = (p, de) => { const l = levar(p, FICHAS[de], FICHAS.gb25, GB25); l.gbo = p; return l; };
  if(r) return L(r.c, p => r.f(r.leva ? pra25(p, 'gb22') : p), r.tcam); const cs = (c.pintura && c.pintura.c || [c.cor || '#c8202c', '#f0f1f3', '#111317']).slice(0, 3);
  return L([cs[0], '#17181b', cs[0]], p => { const q = novo ? pra25(p, 'gb22') : p, k = levar(q, FICHAS.regn, FICHAS.gb22, RGGB); k.reg = { pneu: 'PIRELLI', alpine: false, selos: o => selosGB(p, o) }; casa(k, cs, eq, soma(eq)); if(p.tem('plCE')) p.tudo('#17181b', 'plC'); return p; }, CAM4[n % 4]); }
const CAM4 = ['#17181b', '#e8d21c', '#17181b', '#ff6a1a'];
function formula4(c, ano, n, eq, sk){
  const o = { tcam: CAM4[n % 4], aro: '#eceef0', calota: '#17181b' }, L = (k, f) => ({ ficha: 'f4n', pneu: 'PIRELLI', librea: Object.assign(o, { c: k, f: p => { p.f4 = { sk, ano }; return f(p); } }) });
  const deRG = f => p => { p.reg = { pneu: 'PIRELLI', alpine: false, selos: op => selosF4(p, op) }; return f(levar(p, FICHAS.regn, FICHAS.f4n, RGF4)); };
  if(sk === 'f1_academy'){ const a = academia(c.nome || c.pil, ano); if(a) return L([a[0][0], a[0][1], '#17181b'], a[1]); }
  const r = F4.find(l => l[0].test(eq)); if(r) return L(r[2], p => r[1](p, n)); const g = REG.find(l => l[0].test(eq)); if(g) return L([g[2][0], g[2][1] || '#17181b', g[2][2]], deRG(p => g[1](p, n)));
  const f2 = TR.find(l => l[0].test(eq)) || (/virtuosi|invicta/i.test(eq) ? [0, b => b ? 'invB' : 'inv'] : null); if(f2){ const l = F2[f2[1](par(n), ano, n)]; return L(l.c, p => { l.f(levar(p, FICHAS.f2n, FICHAS.f4n, F2F4)); p.tudo('#17181b', 'plT'); return selosF4(p); }); }
  const cs = (c.pintura && c.pintura.c || [c.cor || '#c8202c', '#f0f1f3', '#111317']).slice(0, 3); return L([cs[0], cs[1], '#17181b'], deRG(p => casa(p, cs, eq, soma(eq))));
}
/* o segundo carro de cada dupla leva a câmera amarela e, em várias equipes, outra pintura; na F3 são três carros: preta, amarela e vermelha */
const par = n => n <= 12 ? (n + 1) % 2 : (n % 2 + (n > 13 && n < 18 || n > 19 ? 0 : 1)) % 2, trio = n => ((n <= 12 ? n - 1 : n - 14) % 3 + 3) % 3;
const T2 = [[/dams/i, (b, a) => b && a > 2024 ? 'damsRosa' : 'dams'], [/prema/i, (b, a) => a === 2025 ? b ? 'premaRosa' : 'premaN' : 'premaC'], [/campos/i, () => 'campos'], [/^mp|mp motorsport/i, b => b ? 'mp' : 'mpRB'], [/^art\b|art grand/i, b => b ? 'artGR' : 'art'], [/hitech/i, b => b ? 'hit8' : 'hitech'], [/aix|phm/i, b => b ? 'aixB' : 'aix'], [/invicta|virtuosi/i, b => b ? 'invB' : 'inv'], [/rodin|carlin/i, b => b ? 'rodinM' : 'rodin'], [/trident/i, b => b ? 'triB' : 'tri'], [/amersfoort/i, b => b ? 'varaB' : 'vara']];
const T3 = [[/dams/i, 'dams'], [/prema/i, 'prema'], [/campos/i, 'campos'], [/^mp|mp motorsport/i, 'mp'], [/^art\b|art grand/i, 'art'], [/hitech/i, 'hitech'], [/aix|phm/i, 'aix'], [/rodin|carlin/i, 'rodin'], [/trident/i, 'tri'], [/amersfoort/i, 'vara']];
/* cores da casa e do retrovisor (c = [casa, retrovisor, detalhe]) dos carros da F3 */
const CF = { dams: ['#0c1430', '#0c1430', '#1697e0'], dams1: ['#f07cc8', '#f07cc8', '#17224f'], prema: ['#17181b', '#e0121d', '#ff8a12'], prema2: ['#e0121d', '#e0121d', '#eef0f4'], campos: ['#f0f1f3', '#e01a22', '#e01a22'], campos3: ['#12151d', '#1a1c22', '#f6a516'], mp: ['#12151d', '#1a1c22', '#f6a516'], mp2: ['#f2571b', '#181a22', '#181a22'], mp3: ['#1163d6', '#121318', '#eef0f2'], art: ['#17181b', '#d3131d', '#d3131d'], hitech: ['#a9adb6', '#a9adb6', '#e2141e'], hitech1: ['#ff8a12', '#1a1b1e', '#1a1b1e'], aix: ['#4b2b1e', '#12df3c', '#12df3c'], rodin: ['#0d0e12', '#eef0f2', '#eef0f2'], tri: ['#151b55', '#e41a2c', '#e41a2c'], vara: ['#0e1015', '#0e1015', '#ff4a12'] };
export function daGaragem(c, ano, est, onde){ const n = +c.num || 0, eq = c.eq || '';
  if(est === 'f3-2025'){ const i = trio(n), k = (T3.find(l => l[0].test(eq)) || [0, 'rodin'])[1], cor = CF[k + (i + 1)] || CF[k]; return { ficha: 'f3n', librea: { c: cor, tcam: ['#17181b', '#d6f01e', '#e02418'][i], aro: '#1d1e21', calota: '#17181b', f: p => F3(p, levar(p, FICHAS.f2n, FICHAS.f3n, F2F3))[k + (i + 1)]() } }; }
  if(/^msv-0/.test(est)) return gb3(c, ano, n, eq, est);
  if(est === 'f3-2019') return formula3(c, ano, n, eq);
  if(est === 'tatuus-t318') return regional(c, ano, n, eq, onde && (onde.camp || onde.sk) || '');
  if(est === 'f2-2018') return formula2(c, ano, n, eq);
  if(est === 'f4-t421') return formula4(c, ano, n, eq, onde && (onde.camp || onde.sk) || '');
  const b = par(n), k = T2.find(l => l[0].test(eq)), l = F2[k ? k[1](b, ano, n) : 'inv']; return { ficha: 'f2n', librea: Object.assign({ tcam: b ? '#d6f01e' : '#17181b', aro: '#a9adb2', calota: '#17181b' }, l) }; }
