/* Corrida 3D: o que se vê de dentro do carro (tela do painel, relógios, chaves, retrovisor).
   Tudo virado para o piloto, que olha para +x; y é a esquerda dele. */
import { M, caixa, torno, barra, grade, muda } from './kit.js';
const PI = Math.PI;
const disco = (O, x, y, z, perfil, n, m) => O.add(muda(torno(perfil, n), (u, v, w) => [x + v, y + u, z + w]), m);
/* a tela viva (marcha, velocidade, posição, volta) numa caixa de carbono com pestana */
export function painelTela(O, x, y, z, perto){
  O.add(caixa(x + .035, y, z + .012, .11, .265, .150, .022, 3), M.CARB); O.add(caixa(x + .03, y, z + .092, .13, .285, .016, .008, 2), M.ESPUMA); if(!perto) return; const a = .098, b = .054, f = x - .0215;
  O.add(caixa(x - .018, y, z, .006, .216, .124, .008, 2), M.PRETO); O.add(grade([[[f, y + a, z + b], [f, y - a, z + b]], [[f, y + a, z - b], [f, y - a, z - b]]], false), M.TELA, { uv: [0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0], liso: 5 });
}
/* chaves e botões no meio do carro */
export function chaves(O, x, y, z){
  O.add(caixa(x + .012, y, z - .01, .02, .27, .150, .012, 2), M.CARB); const cor = [M.LUZB, M.OURO, M.C2, M.BRANCO, M.C1], bt = (yy, zz, r, m) => disco(O, x - .010, yy, zz, [[.001, 0], [r * .9, 0], [r, .003], [r, .016]], 12, m);
  for(let i = 0; i < 5; i++){ const v = y + .10 - i * .05; bt(v, z + .032, .0095, cor[i]); O.add(caixa(x - .001, v, z - .012, .006, .018, .026, .003, 1), M.PRETO); O.add(barra([x - .002, v, z - .012], [x - .026, v, z - (i % 2 ? .002 : .022)], [.0036, .0036], 6), M.ALU); } bt(y + .055, z - .056, .013, M.OURO); bt(y - .055, z - .056, .013, M.BRANCO);
}
/* relógio redondo: fundo preto, aro cromado, riscos e ponteiro (k: 0..1) */
export function relogio(O, x, y, z, r, k){
  const g = r > .035; disco(O, x, y, z, [[.001, -.002], [r * .92, -.002]], g ? 26 : 18, M.PRETO); disco(O, x, y, z, [[r * .90, -.002], [r * .93, -.008], [r, -.007], [r * 1.02, .004]], g ? 26 : 18, M.CROMO);
  const n = g ? 9 : 5, rad = (t, a, b, dx, e, m) => O.add(barra([x + dx, y - Math.cos(t) * a, z + Math.sin(t) * a], [x + dx, y - Math.cos(t) * b, z + Math.sin(t) * b], [e, .0008], 4), m), an = u => (225 - 270 * u) * PI / 180;
  for(let i = 0; i < n; i++) rad(an(i / (n - 1)), r * .70, r * .86, -.0032, r * .030, M.BRANCO); rad(an(k), -r * .12, r * .74, -.0045, r * .026, M.OURO); disco(O, x - .006, y, z, [[.001, 0], [r * .10, 0], [r * .10, .005]], 10, M.PRETO);
}
/* a chapa com os relógios dos carros antigos */
export function relogios(O, x, y, z, perto, mat = M.ALU, larg = .40){
  O.add(caixa(x + .022, y, z - .004, .03, larg, .142, .012, 2), mat); if(!perto) return; const f = x + .007; relogio(O, f, y + .058, z + .004, .050, .62); relogio(O, f, y - .058, z + .004, .050, .48);
  if(larg > .36) for(const [s, a, b] of [[1, .55, .45], [-1, .6, .5]]){ relogio(O, f, y + s * .150, z + .032, .027, a); relogio(O, f, y + s * .150, z - .036, .027, b); }
}
/* retrovisor pendurado no teto */
export function retrovisor(O, x, y, z, larg, zT, perto){
  O.add(caixa(x, y, z, .028, larg, .060, .012, 2), M.PRETO); if(!perto) return; O.add(caixa(x - .016, y, z, .003, larg - .018, .047, .010, 1), M.ESP); O.add(barra([x + .007, y, z + .02], [x + .024, y, zT], .007, 6), M.PRETO);
}
