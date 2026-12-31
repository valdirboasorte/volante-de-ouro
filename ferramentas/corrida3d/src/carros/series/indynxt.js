/* Indy Lights e Indy NXT com o Dallara IL-15 (2015 em diante; halo a partir de 2021) */
import { il15 } from './_il15.js';
import { deIL15, casaIL15 } from './_il15v.js';
export const SERIE = { estilos: ['il15', 'il15-aero'], anos: [2015, 2026] };
const FICHAS = { il15: il15(false), il15h: il15(true) };
export const ficha = id => FICHAS[id];
export function daGaragem(c, ano, est, onde){ const n = +c.num || 0, eq = /\w/.test(c.eq || '') ? c.eq : '', pneu = ano < 2023 ? 'COOPER' : 'FIRESTONE', reg = { ano, pneu, nome: c.nome || '' };
  const cs = (c.pintura && c.pintura.c || [c.cor || '#c8202c', '#f0f1f3', '#111317']).slice(0, 3), L = deIL15(eq, ano, n, c.nome || '') || casaIL15(cs, eq, n, ano);
  return { ficha: ano < 2021 ? 'il15' : 'il15h', pneu, librea: { c: [L.c[0], L.c[1] || L.c[0], L.c[2] || L.c[0]], tcam: L.tcam || '#17181b', aro: L.aro || '#cfd2d6', calota: '#17181b', f: p => { p.reg = reg; return L.f(p, n); } } }; }
