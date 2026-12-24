/* O jogo dentro do Node: a pista como a corrida a vê (o mesmo eixo do 2D, do 3D e do servidor). */
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { dirname, join } from 'node:path';
export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const require = createRequire(import.meta.url), log = console.log; console.log = () => {}; const { carregar2D } = require(join(RAIZ, 'testes', 'corrida2d.js')); const J = carregar2D({ seed: 7 }); console.log = log;
/* { L, n, ds, meia, tipo, oval, x, y, hd, escE, escD, lado (dos boxes), nome } */
export function pista(id, ano = 2024){ return JSON.parse(J.run(`JSON.stringify((() => { const P = C2D.Pista.criar(${JSON.stringify(id)}, ${ano}, {}); return { id: P.id, L: P.L, n: P.n, ds: P.ds, meia: P.meia, tipo: P.tipo, oval: P.oval, kart: P.kart, x: Array.from(P.x), y: Array.from(P.y), hd: Array.from(P.hd), escE: Array.from(P.escE), escD: Array.from(P.escD), pit: Array.from({ length: P.n }, (_, i) => { const d = !P.kart && P.box && P.box.comp > 260 ? P.box.dEm(i * P.ds) : null; return d == null ? 0 : d; }), larg: P.box ? P.box.larg : 0, box: P.box && { ini: P.box.ini, comp: P.box.comp, d: P.box.d, lado: P.box.lado }, nome: P.nome, fonte: P.g.fonte, arquivo: P.g.arquivo }; })())`)); }
export const dado = expr => JSON.parse(J.run('JSON.stringify(' + expr + ')'));
