/* LMP2: o corpo do Oreca 07 em duas versões (kit de Le Mans e o das pistas curtas, com as aletas) e a pintura de cada equipe */
import { LMP2, daLMP2 } from './_lmp2.js';
export const SERIE = { estilos: ['lmp2'], anos: [2017, 2026] };
const F = (malha, op) => Object.assign({ malha }, op);
const FICHAS = { oreca: F('hyper-oreca'), orecas: F('hyper-orecas') };
export const ficha = id => FICHAS[id];
export function daGaragem(c, ano, est, onde){ const L = daLMP2(c, ano, onde); return L ? { ficha: onde && onde.id === 'fr_lem' ? 'oreca' : 'orecas', pneu: L.pneu, librea: L } : null; }
export { LMP2 };
