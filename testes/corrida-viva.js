/* O chefe de equipe na pista 2D (assets/corrida2d/chefe2d.js): a corrida do fim de semana vira uma
   corrida pilotada, corre inteira, e a chegada volta ao campeonato pelo caminho de sempre.
   Uso: node testes/corrida-viva.js   Não modifica arquivos nem saves. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { carregar2D } = require('./corrida2d');
let n = 0, falhas = 0;
const ok = (c, t, d) => { n++; if(!c) falhas++; console.log((c ? '  ✓ ' : '  ✗ ') + t + (c || d === undefined ? '' : '\n      ' + JSON.stringify(d).slice(0, 700))); };
[['f1', 1986, 1, 180000], ['stock', 2026, 0, 6000]].forEach(([sk, ano, idx, ate]) => {
  console.log('\n' + sk + ' ' + ano);
  const J = carregar2D({ seed: 21 });
  const f = path.join(__dirname, '..', 'assets', 'corrida2d', 'chefe2d.js'); vm.runInContext(fs.readFileSync(f, 'utf8'), J.ctx, { filename: f });
  const r = JSON.parse(J.run(`JSON.stringify((() => {
    Chefe.novo({ modo: 'assumir', sk: '${sk}', ano: ${ano}, idx: ${idx}, chefe: { nome: 'Teste Muro', cc: 'BR' }, realismo: true }); Chefe.comecarTemporada();
    const M = Chefe.montar(), ent = Gp.entrada(C.temporada, M, '${sk}', C.temporada.ano, f => f.teamId === 'EU', { gestao: true });
    const antes = JSON.stringify(ent), eu = ent.carros.find(c => c.ctrl), out = { grid: ent.carros.length };
    const def = C2D.PilotarChefe.definir(ent, eu.id, { dist: .05, ia: 'medio' }), d2 = C2D.PilotarChefe.definir(ent, eu.id, { dist: .05, ia: 'medio' });
    out.intacto = JSON.stringify(ent) === antes; out.igual = JSON.stringify(def.carros) === JSON.stringify(d2.carros);
    out.n = def.carros.length; out.eu = def.carros.filter(c => c.me).length; out.voltas = def.voltas; out.k = def.carros.map(c => c.k);
    const S = C2D.Sessao.criar(Object.assign({}, def, { tipo: 'corrida', carros: def.carros.map(c => c.me ? Object.assign({}, c, { me: false, ia: def.carros.find(x => x.ia).ia }) : c) })); /* o seu carro também anda sozinho aqui */
    /* a F1 vai até a bandeirada; na outra série bastam 50 s: sem comando, o seu carro espera na vaga e o piloto automático assume em cerca de 20 s */
    let g = 0; while(!S.acabou && g++ < ${ate}) C2D.Sessao.passo(S, null, C2D.DT);
    out.acabou = S.acabou; out.andaram = S.carros.filter(c => c.vx > 5).length; return out; })())`));
  ok(r.intacto, 'preparar a corrida 2D não mexe na corrida do campeonato');
  ok(r.igual, 'a mesma etapa prepara sempre os mesmos carros');
  ok(r.eu === 1 && r.n > 8, `${r.n} carros no grid de ${r.grid}, um deles é seu`, r);
  ok(r.voltas >= 3 && r.k.every(k => k >= 1 && k < 1.15), 'a força de cada equipe vira ritmo, sem carro absurdo', [Math.min(...r.k), Math.max(...r.k)]);
  if(sk === 'f1') ok(r.acabou, 'a corrida chega à bandeirada (' + r.voltas + ' voltas)', r);
  else ok(r.andaram > r.n * .8, r.andaram + ' carros andando depois da largada', r);
});
console.log(falhas ? `\n${falhas} de ${n} falharam` : `\n${n} verificações, tudo certo`);
process.exit(falhas ? 1 : 0);
