/* Fórmula 3 dos Dallara F312 (2012 a 2018) e 320 (2019 em diante): Europeu da FIA, Euroformula, inglesa, alemã, japonesa e Super Formula Lights */
import { f312, f320 } from './_f312.js';
import { deF312, casaF312 } from './_f312v.js';
export const SERIE = { estilos: ['f3-2012', 'f3-2016', 'dallara-320'], anos: [2012, 2026] };
const FICHAS = { f312: f312(), f320: f320() };
export const ficha = id => FICHAS[id];
export function daGaragem(c, ano, est, onde){ const camp = onde && onde.camp || '', n = +c.num || 0, eq = /\w/.test(c.eq || '') ? c.eq : ''; if(/sudam|brasil/.test(camp)) return null;
  const pneu = camp === 'sf_lights' || camp === 'f3_japao' && ano > 2015 ? 'YOKOHAMA' : camp === 'euroformula' ? ano > 2022 ? 'PIRELLI' : ano > 2018 ? 'MICHELIN' : 'DUNLOP' : camp === 'f3_brit' ? 'COOPER' : camp === 'f3_alema' && ano < 2012 ? 'YOKOHAMA' : 'HANKOOK', reg = { camp, ano, pneu, v20: est === 'dallara-320' };
  const r = deF312(eq, ano, n, camp, c.nome || ''), cs = (c.pintura && c.pintura.c || [c.cor || '#c8202c', '#f0f1f3', '#111317']).slice(0, 3), L = r || casaF312(cs, eq, n, camp, ano);
  return { ficha: est === 'dallara-320' ? 'f320' : 'f312', pneu, librea: { c: [L.c[0], L.c[1] || L.c[0], L.c[2] || '#15161a'], tcam: L.arco || '#17181b', aro: L.aro || '#a9adb3', calota: '#17181b', f: p => { p.reg = reg; return L.f(p, n); } } }; }
