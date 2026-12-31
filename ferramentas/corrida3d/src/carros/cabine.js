/* Corrida 3D: o que se vê de dentro do carro (tela do painel, relógios, chaves, retrovisor).
   Tudo virado para o piloto, que olha para +x; y é a esquerda dele. */
import { M, caixa, torno, barra, grade, muda, gira, placa, lim } from './kit.js';
import { mostra, mostrador, botao, chave, rotativo, parafuso } from './volantes.js';
const PI = Math.PI;
const disco = (O, x, y, z, perfil, n, m) => O.add(muda(torno(perfil, n), (u, v, w) => [x + v, y + u, z + w]), m);
/* a tela viva (marcha, velocidade, posição, volta) numa caixa de carbono com pestana */
export function painelTela(O, x, y, z, perto, k = 1){
  O.add(caixa(x + .035, y, z + .012 * k, .11, .265 * k, .150 * k, .022 * k, 3), M.CARB); O.add(caixa(x + .03, y, z + .092 * k, .13, .285 * k, .016, .008, 2), M.ESPUMA); if(!perto) return; const a = .098 * k, b = .054 * k, f = x - .0215;
  O.add(caixa(x - .018, y, z, .006, .216 * k, .124 * k, .008, 2), M.PRETO); mostra(O, f, y, z, 2 * a, 2 * b, 'tela', M.TELA);
}
/* onde pôr a tela para o piloto ver ela inteira: no vão entre o miolo do volante e o aro de cima. Devolve a altura e o tamanho */
export function vaoDaTela(V, xS, zH, x){
  const g = V.inc * PI / 180, ex = xS + .13, ez = zH + .03, hz = V.r * .80, p = t => { const px = V.x + t * Math.sin(g), pz = V.z + t * Math.cos(g); return ez + (pz - ez) * (x - .0215 - ex) / (px - ex); }, a = p(hz * .36 + .002), b = p(hz - .0155);
  return [(a + b) / 2, lim((b - a) / .114, .6, 1)];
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
/* o painel de Fórmula 1, uma chapa atrás do volante. V: o volante; larg: meia-largura livre na célula; topo: até onde pode subir.
   'ponteiros': conta-giros grande no meio e relógios menores dos lados; 'tag': dois relógios e a caixa do computador em cima (McLaren TAG);
   'digital': cristal líquido com o giro em barras */
export function painelF1(O, tipo, V, larg, topo){
  const g = V.inc * PI / 180, X = V.x + .088 * Math.cos(g), Z = V.z - .088 * Math.sin(g), R = { add: (s, m, op) => O.add(muda(gira(s, 'y', -V.inc), (x, y, z) => [x + X, y, z + Z]), m, op) }, h = Math.min(.19, (topo - Z) / Math.cos(g)), w = larg, zc = V.zc != null ? V.zc : lim(h - (tipo === 'tag' ? .098 : .060), .050, .078);
  const C = []; for(let i = 0; i <= 18; i++){ const a = i / 18 * PI, c = Math.cos(a), s = Math.sin(a); C.push([Math.sign(c) * Math.pow(Math.abs(c), .62) * w, h * .45 + (h - h * .45) * Math.pow(s, .62)]); } C.push([-w, -.055], [-w * .62, -.085], [w * .62, -.085], [w, -.055]); R.add(placa(C, 'yz', .003, .004, null, { fino: .06 }), M.PRETO, { liso: 20 });
  if(tipo === 'digital'){ R.add(caixa(-.004, 0, zc, .030, .162, .092, .010, 3), M.PRETO); R.add(caixa(-.0195, 0, zc, .003, .146, .080, .004, 1), M.CARB); mostra(R, -.0215, 0, zc, .126, .070, 'tela'); for(const s of [1, -1]){ rotativo(R, .0, s * Math.min(w - .020, .104), zc - .012, .0095, s > 0 ? M.OURO : M.LUZR, s * 35); chave(R, .001, s * Math.min(w - .020, .104), zc + .024, s); botao(R, .001, s * .050, zc - .078, .0072, s > 0 ? M.LUZB : M.BRANCO); } for(const y of [-.054, 0, .054]) mostraLuz(R, -.0205, y, zc + .0420, y ? M.LUZR : M.OURO, .0028); }
  else if(tipo === 'tag'){ for(const s of [1, -1]) mostrador(R, -.006, s * .054, zc, .036, s > 0 ? 'giro' : 'rel'); mostraLuz(R, -.001, 0, zc + .022, 40, .0052); const zz = Math.min(h + .004, zc + .088); R.add(caixa(.010, 0, zz, .050, .124, .060, .010, 3), M.PRETO); R.add(caixa(-.0155, 0, zz, .003, .108, .048, .004, 1), M.PRETO); mostra(R, -.0176, -.008, zz, .070, .021, [0, 0, 512, 150]); for(const [z, m] of [[.013, M.ALU], [0, M.ALU], [-.013, M.LUZR]]) mostraLuz(R, -.017, .040, zz + z, m, .0030); botao(R, .001, -.098, zc - .010, .0095, M.PRETO); botao(R, .001, .100, zc - .006, .0100, M.LUZR); }
  else { mostrador(R, -.008, 0, zc + .004, .044, 'giro'); for(const s of [1, -1]){ mostrador(R, -.004, s * Math.min(.083, w - .036), zc + .016, .0265, s > 0 ? 'pqA' : 'pqB'); const y = s * Math.min(.090, w - .026); chave(R, .001, y, zc - .034, s); chave(R, .001, y - s * .018, zc - .034, 1); botao(R, .001, s * .050, zc - .046, .0066, s > 0 ? M.LUZR : M.OURO); } }
  for(const s of [1, -1]) for(const z of [-.042, h * .40]) parafuso(R, .001, s * (w - .009), z, .0036);
}
const mostraLuz = (O, x, y, z, m, r = .0034) => { O.add(muda(torno([[.0003, -.004], [r * .55, -.0034], [r, -.0012], [r, .001]], 14), (u, v, w) => [x + v, y + u, z + w]), m); O.add(muda(torno([[r * 1.02, -.0012], [r * 1.34, -.0012], [r * 1.4, .001]], 14), (u, v, w) => [x + v, y + u, z + w]), M.ALU); };
