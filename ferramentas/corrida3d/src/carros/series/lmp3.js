/* LMP3: o corpo do Ligier JS P320, de longe o carro mais comum da categoria, e a pintura de cada equipe */
import { LMP3, daLMP3 } from './_lmp3.js';
export const SERIE = { estilos: ['lmp3'], anos: [2014, 2026] };
const FICHAS = { ligier: { malha: 'hyper-ligier' } };
export const ficha = id => FICHAS[id];
export function daGaragem(c, ano, est, onde){ const L = daLMP3(c, ano, onde); return L ? { ficha: 'ligier', pneu: L.pneu, librea: L } : null; }
export { LMP3 };
