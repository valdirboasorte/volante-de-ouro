/* As categorias de base: Fórmula 2 e Fórmula 3, com o carro e a pintura de cada equipe. */
import { f2n, f3n, regn, levar } from './_base.js';
import { F2 } from './_f2.js';
import { F3 } from './_f3.js';
export const SERIE = { estilos: ['f2-2024', 'f3-2025', 'tatuus-t318'], anos: [2018, 2026] };
const FICHAS = { f2n: f2n(), f3n: f3n(), regn: regn() };
export const ficha = id => FICHAS[id];
/* régua de comprimentos: onde cada ponto do carro da F2 cai no da F3, corpo por corpo; plTZ e plDZ = alturas das placas das asas */
const F2F3 = { casco: [[-1.412, -1.06], [-1.19, -.86], [-.27, -.20], [.25, .28], [.77, .74], [1.3, 1.3], [1.635, 1.645], [2.0, 1.95], [2.83, 2.58], [3.26, 2.98]], capo: [[1.5, 1.52], [1.635, 1.645], [2.36, 2.27], [2.813, 2.61], [3.15, 2.90]], pod: [[.80, .72], [1.06, .96], [1.5, 1.42], [2.13, 2.03], [2.31, 2.11], [2.75, 2.46], [2.96, 2.70]], plT: [[3.38, 3.19], [3.81, 3.64]], plTZ: [[.33, .27], [.60, .62], [.876, .915]], plD: [[-1.135, -.905], [-.41, -.365]], plDZ: [[.046, .046], [.44, .345]] };
/* o segundo carro de cada dupla leva a câmera amarela e, em várias equipes, outra pintura; na F3 são três carros: preta, amarela e vermelha */
const par = n => n <= 12 ? (n + 1) % 2 : (n % 2 + (n > 13 && n < 18 || n > 19 ? 0 : 1)) % 2, trio = n => ((n <= 12 ? n - 1 : n - 14) % 3 + 3) % 3;
const T2 = [[/dams/i, (b, a) => b && a > 2024 ? 'damsRosa' : 'dams'], [/prema/i, (b, a) => a === 2025 ? b ? 'premaRosa' : 'premaN' : 'premaC'], [/campos/i, () => 'campos'], [/^mp|mp motorsport/i, b => b ? 'mp' : 'mpRB'], [/^art\b|art grand/i, b => b ? 'artGR' : 'art'], [/hitech/i, b => b ? 'hit8' : 'hitech'], [/aix|phm/i, b => b ? 'aixB' : 'aix'], [/invicta|virtuosi/i, b => b ? 'invB' : 'inv'], [/rodin|carlin/i, b => b ? 'rodinM' : 'rodin'], [/trident/i, b => b ? 'triB' : 'tri'], [/amersfoort/i, b => b ? 'varaB' : 'vara']];
const T3 = [[/dams/i, 'dams'], [/prema/i, 'prema'], [/campos/i, 'campos'], [/^mp|mp motorsport/i, 'mp'], [/^art\b|art grand/i, 'art'], [/hitech/i, 'hitech'], [/aix|phm/i, 'aix'], [/rodin|carlin/i, 'rodin'], [/trident/i, 'tri'], [/amersfoort/i, 'vara']];
/* cores da casa e do retrovisor (c = [casa, retrovisor, detalhe]) dos carros da F3 */
const CF = { dams: ['#0c1430', '#0c1430', '#1697e0'], dams1: ['#f07cc8', '#f07cc8', '#17224f'], prema: ['#17181b', '#e0121d', '#ff8a12'], prema2: ['#e0121d', '#e0121d', '#eef0f4'], campos: ['#f0f1f3', '#e01a22', '#e01a22'], campos3: ['#12151d', '#1a1c22', '#f6a516'], mp: ['#12151d', '#1a1c22', '#f6a516'], mp2: ['#f2571b', '#181a22', '#181a22'], mp3: ['#1163d6', '#121318', '#eef0f2'], art: ['#17181b', '#d3131d', '#d3131d'], hitech: ['#a9adb6', '#a9adb6', '#e2141e'], hitech1: ['#ff8a12', '#1a1b1e', '#1a1b1e'], aix: ['#4b2b1e', '#12df3c', '#12df3c'], rodin: ['#0d0e12', '#eef0f2', '#eef0f2'], tri: ['#151b55', '#e41a2c', '#e41a2c'], vara: ['#0e1015', '#0e1015', '#ff4a12'] };
export function daGaragem(c, ano, est){ const n = +c.num || 0, eq = c.eq || '';
  if(est === 'f3-2025'){ const i = trio(n), k = (T3.find(l => l[0].test(eq)) || [0, 'rodin'])[1], cor = CF[k + (i + 1)] || CF[k]; return { ficha: 'f3n', librea: { c: cor, tcam: ['#17181b', '#d6f01e', '#e02418'][i], aro: '#1d1e21', calota: '#17181b', f: p => F3(p, levar(p, FICHAS.f2n, FICHAS.f3n, F2F3))[k + (i + 1)]() } }; }
  if(est === 'tatuus-t318') return { ficha: 'regn', librea: { c: ['#ff6a1a', '#d81826', '#26309a'], tcam: '#d81826', aro: '#b4b8bd', calota: '#17181b', f: p => p } };
  const b = par(n), k = T2.find(l => l[0].test(eq)), l = F2[k ? k[1](b, ano, n) : 'inv']; return { ficha: 'f2n', librea: Object.assign({ tcam: b ? '#d6f01e' : '#17181b', aro: '#a9adb2', calota: '#17181b' }, l) }; }
