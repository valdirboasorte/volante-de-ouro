/* Poças e aquaplanagem (carro2d.js, Agua; ia2d.js, comAgua):
   — sem água nada muda; a poça fica sempre no mesmo lugar e enche com a chuva;
   — o pneu decide: o liso flutua antes do intermediário, e este antes do de chuva; gasto, flutua antes;
   — a água funda freia o carro e puxa para o lado dela;
   — uma poça funda no meio de uma curva rápida joga para fora da linha quem não alivia, e a IA alivia;
   — com chuva muito forte a IA termina a corrida, só um pouco mais lenta.
   Uso: node testes/aquaplanagem.js   Não modifica arquivos nem saves. */
const { carregar2D } = require('./corrida2d');
let falhas = 0, n = 0;
const ok = (c, m, e) => { n++; if(!c){ falhas++; console.log('  ✗ ' + m + (e != null ? ' ' + JSON.stringify(e).slice(0, 400) : '')); } else console.log('  ✓ ' + m); };
const J = carregar2D();

const r = J.run(`(() => {
  const A = C2D.Agua, P = C2D.Pista.criar('br_int', 2024, { sk: 'f1', nivel: 0 });
  const pocas = A.de(P), p0 = pocas[0], meio = p0.s + p0.len / 2;
  const mesma = JSON.stringify(A.de(C2D.Pista.criar('br_int', 2024, { sk: 'f1', nivel: 0 }))) === JSON.stringify(pocas);
  const cabe = pocas.every(p => Math.abs(p.d) <= P.meia);
  const fundo = [.2, .4, .6, .9].map(w => A.pocaEm(P, meio, p0.d, w)), lado = A.pocaEm(P, meio, p0.d + p0.larg / 2 + .1, 1), longe = A.pocaEm(P, meio + p0.len, p0.d, 1);
  const vira = A.pocaEm(P, meio + P.L * 3, p0.d, 1) === A.pocaEm(P, meio, p0.d, 1);
  /* a velocidade de flutuar de cada pneu numa água funda */
  const flut = { liso: A.flutua('liso', 0, .8), sulcado: A.flutua('sulcado', 0, .8), I: A.flutua('I', 0, .8), W: A.flutua('W', 0, .8), gasto: A.flutua('W', 1, .8) };
  let s0 = 0; for(let s = 0; s < P.L; s += P.ds) if(Math.abs(C2D.ang(C2D.Pista.ponto(P, s + 160, 0).hd - C2D.Pista.ponto(P, s, 0).hd)) < .01){ s0 = s; break; }
  const guarda = P._pocas;
  const reta = (V, w, pneu, d0, poca) => {
    P._pocas = poca ? [poca] : guarda;
    const c = C2D.Carro.criar(P, { sk: 'f1', ano: 2024, id: 'x' }); C2D.Carro.posicionar(c, P, s0, d0 || 0); c.vx = c.v = V / 3.6; if(pneu) c.pneu = { c: pneu, gasto: 0 };
    let aq = 0; for(let k = 0; k < 120; k++){ C2D.Carro.passo(c, P, { steer: 0, acel: 0, freio: 0 }, C2D.DT, { w, carros: [] }); aq = Math.max(aq, c.aqua || 0); }
    P._pocas = guarda; return { v: c.v * 3.6, giro: C2D.ang(c.psi - P.hd[c.i]) * 57.3, aq };
  };
  const PO = (d, larg) => ({ s: s0 + 6, len: 30, d, larg: larg || 5, sev: 1 });
  const seco = reta(280, 0, 'M', 0, PO(0)), seco2 = reta(280, 0, 'M', 0), umida = reta(280, .3, 'I', 0, PO(0));
  const lisoP = reta(150, .7, 'M', 0, PO(0)), interP = reta(150, .7, 'I', 0, PO(0)), chuvaP = reta(150, .7, 'W', 0, PO(0)), chuvaR = reta(270, .7, 'W', 0, PO(0));
  const semPoca = reta(200, .6, 'W', 0, { s: s0 + 900, len: 10, d: 0, larg: 3, sev: 1 }), comPoca = reta(200, .6, 'W', 0, PO(0)), esq = reta(200, .6, 'W', 0, PO(1.5, 3)), dir = reta(200, .6, 'W', 0, PO(-1.5, 3));

  /* a curva rápida: uma poça funda no traçado, com e sem o aviso para a IA */
  const prof = C2D.IA.perfil(P, true), k = P.linha.k; let ic = 0; for(let i = 0; i < P.n; i++) if(prof[i] > 56 && Math.abs(k[i]) > Math.abs(k[ic]) * (prof[ic] > 56 ? 1 : 0)) ic = i;
  const curva = avisa => {
    P._pocas = [{ s: ((ic * P.ds - 22) % P.L + P.L) % P.L, len: 44, d: P.linha.e[ic], larg: 5, sev: 1 }]; P._iaAgua = null;
    const f = C2D.IA.comAgua; if(!avisa) C2D.IA.semAgua = true;
    const c = C2D.Carro.criar(P, { sk: 'f1', ano: 2024, id: 'x', ia: {} }); c.ia = C2D.IA.criar({ ritmo: .99 }); c.pneu = { c: 'I', gasto: 0 };
    const i0 = (ic - Math.round(500 / P.ds) + P.n) % P.n; C2D.Carro.posicionar(c, P, i0 * P.ds, P.linha.e[i0]); c.vx = c.v = prof[i0] * .97;
    const amb = { w: .7, carros: [c] }; let maxD = 0, vC = 0, aq = 0, bateu = 0;
    for(let q = 0, fim = (ic + Math.round(120 / P.ds)) % P.n; q < 120 * 30 && Math.abs(c.i - fim) > 3; q++){ C2D.Carro.passo(c, P, C2D.IA.comandar(c.ia, c, P, amb), C2D.DT, amb); maxD = Math.max(maxD, Math.abs(c.d - P.linha.e[c.i])); aq = Math.max(aq, c.aqua); bateu = Math.max(bateu, c.batida); if(Math.abs(c.i - ic) < 3) vC = c.v * 3.6; }
    C2D.IA.semAgua = false; P._pocas = guarda; P._iaAgua = null; return { fora: maxD, vC, aq, bateu };
  };
  const semAviso = curva(false), comAviso = curva(true);
  return { mesma, cabe, fundo, lado, longe, vira, qtd: pocas.length, flut, seco, seco2, umida, lisoP, interP, chuvaP, chuvaR, semPoca, comPoca, esq, dir, semAviso, comAviso, vCurva: prof[ic] * 3.6 };
})()`);

ok(r.mesma && r.cabe && r.qtd >= 3 && r.qtd <= 14 && r.vira, 'as poças são da pista: sempre as mesmas, dentro dela, volta após volta', r.qtd);
ok(r.fundo[0] === 0 && r.fundo[1] > 0 && r.fundo[2] > r.fundo[1] && r.fundo[3] >= r.fundo[2] && r.lado === 0 && r.longe === 0, 'a poça enche com a chuva e acaba na beira', [r.fundo, r.lado, r.longe]);
ok(r.flut.liso < r.flut.sulcado && r.flut.sulcado <= r.flut.I && r.flut.I < r.flut.W && r.flut.gasto < r.flut.W, 'o pneu decide quando flutua: liso, sulcado, intermediário, chuva; o gasto flutua antes', r.flut);
ok(r.seco.v === r.seco2.v && r.seco.giro === r.seco2.giro && r.seco.aq === 0 && r.umida.aq === 0, 'pista seca ou só úmida: a poça não existe', [r.seco, r.umida]);
ok(r.lisoP.aq > .9 && r.interP.aq > .1 && r.interP.aq <= r.lisoP.aq && r.chuvaP.aq === 0 && r.chuvaR.aq > .5, 'a 150 km/h na poça o liso flutua e o de chuva não; a 270 até o de chuva flutua', [r.lisoP.aq, r.interP.aq, r.chuvaP.aq, r.chuvaR.aq]);
ok(r.comPoca.v < r.semPoca.v - 1, 'a água funda freia o carro', [r.semPoca.v, r.comPoca.v]);
ok(r.esq.giro - r.semPoca.giro > .04 && r.dir.giro - r.semPoca.giro < -.04, 'com um lado na água, o carro puxa para ela', [r.esq.giro, r.semPoca.giro, r.dir.giro]);
ok(r.semAviso.fora > 5, 'poça funda numa curva rápida (' + Math.round(r.vCurva) + ' km/h): sem aliviar, o carro de intermediário é jogado mais de 5 m para fora da linha', r.semAviso);
ok(r.comAviso.fora < r.semAviso.fora / 2 && r.comAviso.vC < r.semAviso.vC, 'a IA conhece a água: alivia antes e escorrega menos da metade', r.comAviso);

/* a corrida inteira debaixo de chuva muito forte */
const c = J.run(`(() => {
  const corre = w => {
    const carros = []; for(let k = 0; k < 8; k++) carros.push({ id: 'r' + k, nome: 'R' + k, grid: k + 1, me: k === 0, pneuIni: 'W', ia: { ritmo: .97 - k * .003, ruido: .3, erros: 0 } });
    const S = C2D.Sessao.criar({ trkId: 'br_int', ano: 2024, sk: 'f1', nivel: 0, tipo: 'corrida', voltas: 2, carros, semente: 11, w }); S.eu.autopiloto = true;
    let g = 0; while(!S.acabou && g++ < 120 * 330) C2D.Sessao.passo(S, null, C2D.DT);
    return { fora: S.carros.filter(c => c.estado === 'fora').length, melhor: Math.min(...S.carros.map(c => c.melhor)), acabou: !!S.acabou };
  };
  return { media: corre(.6), forte: corre(1) };
})()`);
ok(c.forte.acabou && c.forte.fora === 0 && c.media.fora === 0, 'com a chuva no máximo ninguém da IA abandona', c);
ok(c.forte.melhor > c.media.melhor && c.forte.melhor < c.media.melhor * 1.08, 'e a volta fica só um pouco mais lenta', c);
ok(!JSON.stringify([r, c]).includes('null'), 'nenhum número quebrado');

console.log(falhas ? `\naquaplanagem: ${falhas} de ${n} verificações falharam` : `\naquaplanagem: ${n} verificações, tudo certo`);
process.exit(falhas ? 1 : 0);
