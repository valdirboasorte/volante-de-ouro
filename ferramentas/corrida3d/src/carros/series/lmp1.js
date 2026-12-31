/* LMP1 do WEC, de Le Mans e das outras séries (2012 a 2020): cada carro com o seu corpo (ferramentas/carros3d/p1.py) e a pintura do ano */
import { LMP1 as TS } from './_p1.js';
import { P919 } from './_p919.js';
import { R18 } from './_r18.js';
import { TS040 } from './_ts040.js';
import { TS030 } from './_ts030.js';
import { REB13 } from './_reb13.js';
import { BR1 } from './_br1.js';
import { RONE } from './_rone.js';
import { GINETTA } from './_ginetta.js';
const LMP1 = { ...TS, ...P919, ...R18, ...TS040, ...TS030, ...REB13, ...BR1, ...RONE, ...GINETTA };
export const SERIE = { estilos: ['lmp1'], anos: [2012, 2020] };
const F = malha => ({ malha });
const FICHAS = { ts050: F('p1-ts050'), p919: F('p1-p919'), r14: F('p1-r14'), r16: F('p1-r16'), r12: F('p1-r12'), r13: F('p1-r13'), t40: F('p1-ts040'), t30: F('p1-ts030'), t33: F('p1-ts033'), reb: F('p1-reb13'), br1: F('p1-br1'), rone: F('p1-rone'), gin: F('p1-ginetta') };
export const ficha = id => FICHAS[id];
/* [equipe, anos, corpo, pintura(número, ano, é Le Mans?)] */
const REGRAS = [
  [/toyota/i, 2012, 2012, 't30', n => n === 8 ? 'ts030b' : 'ts030a'],
  [/toyota/i, 2013, 2013, 't33', n => n === 8 ? 'ts033b' : 'ts033a'],
  [/toyota/i, 2014, 2015, 't40', (n, a) => (a < 2015 ? n === 8 : n === 1) ? 'ts040a' : 'ts040b'],
  [/toyota/i, 2016, 2020, 'ts050', (n, a) => a < 2018 ? (n % 2 ? 'ts050a' : 'ts050b') : a < 2019 ? (n === 7 ? 'ts050d' : 'ts050c') : n === 7 ? 'ts050f' : 'ts050e'],
  [/rebellion/i, 2014, 2016, 'rone', (n, a) => a < 2015 ? 'rone14' : 'rone15'],
  [/rebellion/i, 2018, 2020, 'reb', n => n === 1 ? 'reb13a' : 'reb13b'],
  [/cefc|trsm|ginetta/i, 2018, 2019, 'gin', () => 'gincefc'],
  [/lnt/i, 2018, 2020, 'gin', () => 'ginlnt'],
  [/smp/i, 2018, 2020, 'br1', () => 'smp'],
  [/dragon/i, 2018, 2020, 'br1', n => n === 10 ? 'dragon' : ''],
  [/^porsche/i, 2014, 2017, 'p919', (n, a, lm) => a < 2015 ? 'p919a' : a < 2016 ? (lm && n === 17 ? 'p919r' : lm && n === 18 ? 'p919k' : 'p919b') : a < 2017 ? 'p919c' : 'p919d'],
  [/audi/i, 2014, 2015, 'r14', (n, a) => a < 2015 ? 'r18c' : 'r18d'],
  [/audi/i, 2012, 2012, 'r12', (n) => 'r12' + 'abc'[(n - 1) % 3]],
  [/audi/i, 2013, 2013, 'r13', (n) => 'r13' + 'abc'[(n - 1) % 3]],
  [/audi/i, 2016, 2016, 'r16', () => 'r18e']
];
export function daGaragem(c, ano, est, onde){
  const n = +c.num || 0, lm = !!(onde && onde.id === 'fr_lem'), r = REGRAS.find(q => q[0].test(c.eq || '') && ano >= q[1] && ano <= q[2]), L = r && LMP1[r[4](n, ano, lm)]; if(!L) return null;
  return { ficha: r[3], librea: lm ? { ...L, f: p => { p.lm = { nome: '24h LE MANS' }; L.f(p); } } : L };
}
