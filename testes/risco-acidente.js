/* O acidente grave (regras2d.js, C2D.Risco; carro2d.js, gravidade; index.html, Engine.ferimento):
   — raspar no muro não conta, mesmo a 300 km/h; bater em cheio conta, e de lado conta em parte;
   — a época manda: comum nos anos 50 e 60, raríssimo hoje; explosão, só até o começo dos anos 90;
   — várias pancadas somam a mesma chance de uma só; a mesma semente dá sempre o mesmo;
   — o fogo pega depois da pancada, a explosão depois do fogo, e o carro fica na pista queimando;
   — a lesão vai de nada a morte, com a época pesando mais que tudo.
   Uso: node testes/risco-acidente.js   Não modifica arquivos nem saves. */
const { carregar2D } = require('./corrida2d');
let falhas = 0, n = 0;
const ok = (c, m, e) => { n++; if(!c){ falhas++; console.log('  ✗ ' + m + (e != null ? ' ' + JSON.stringify(e).slice(0, 400) : '')); } else console.log('  ✓ ' + m); };
const J = carregar2D();

const r = J.run(`(() => {
  const G = C2D.Carro.gravidade, R = C2D.Risco;
  const grav = { raspa: G(3, 83), lado: G(22, 83), cheio: G(83, 83), devagar: G(25, 27) };
  const nova = (ano, semente) => ({ ano, semente, t: 10, eventos: [], carros: [] });
  const taxa = (ano, passos, n) => {
    const c = { INC: 0, EXP: 0 };
    for(let k = 0; k < n; k++){ const S = nova(ano, 100 + k), x = { id: 'c' + k % 7, fam: 'aberto', estado: 'fora', sp: { comp: 4, larg: 2 } }; for(const g of passos){ x.grave = g; R.bateu(S, x); } if(x.risco) c[x.risco.tipo]++; }
    return { fogo: (c.INC + c.EXP) / n, exp: c.EXP / n };
  };
  const anos = {}; for(const a of [1955, 1968, 1975, 1986, 1998, 2008, 2024]) anos[a] = taxa(a, [83], 3000);
  const parcelada = taxa(1955, [45, 52, 60, 71, 83], 3000), fraca = taxa(1955, [38], 500), recente = R.fogo(2024, 90);
  const mesma = (() => { const f = () => { const S = nova(1960, 5), l = []; for(let k = 0; k < 40; k++){ const x = { id: 'z' + k, fam: 'aberto', estado: 'fora', grave: 80 }; R.bateu(S, x); l.push(x.risco || 0); } return JSON.stringify(l); }; return f() === f(); })();
  const kart = (() => { const x = { id: 'k', fam: 'kart', estado: 'fora', grave: 90 }; for(let k = 0; k < 50; k++) { x.riscoG = 0; x.riscoP = 0; R.bateu(nova(1955, k), x); } return !x.risco; })();
  /* uma corrida de verdade: o carro é jogado contra o muro até um deles explodir */
  let caso = null;
  for(let s = 1; s < 60 && !caso; s++){
    const carros = [{ id: 'eu', nome: 'Eu', me: true, grid: 1 }, { id: 'b', nome: 'B', grid: 2, ia: { ritmo: .95 } }];
    const S = C2D.Sessao.criar({ trkId: 'it_mza', ano: 1958, sk: 'f1', nivel: 0, tipo: 'corrida', voltas: 5, carros, semente: s, semLargada: true });
    const b = S.carros[1]; C2D.Carro.posicionar(b, S.P, 300, 0); b.psi += 1.1; b.vx = b.v = 80;
    for(let k = 0; k < 120 * 6 && !b.risco; k++) C2D.Sessao.passo(S, { steer: 0, acel: 0, freio: 1 }, C2D.DT);
    if(!b.risco || b.risco.tipo !== 'EXP') continue;
    const antes = b.fogo, t0 = S.t; let tF = null, tE = null; const pecas0 = (S.detritos || []).length;
    let sumiu = null; for(let k = 0; k < 120 * 70; k++){ C2D.Sessao.passo(S, { steer: 0, acel: 0, freio: 1 }, C2D.DT); if(b.fogo && tF == null) tF = S.t - t0; if(b.fogo === 'EXP' && tE == null){ tE = S.t - t0; caso = { pecas: S.detritos.length - pecas0 }; } if(b.recolhido && sumiu == null) sumiu = S.t - t0; }
    const res = C2D.Corrida.resultado(S).ordem.find(o => o.id === 'b');
    caso = Object.assign(caso || {}, { antes: antes === undefined, tF, tE, sumiu, estado: b.estado, tipo: b.foraTipo, res, soltas: b.mascara.split(',').length, eventos: S.eventos.filter(e => e.tipo === 'fogo').map(e => e.fogo) });
  }
  return { grav, anos, parcelada, fraca, recente, mesma, kart, caso };
})()`);

const a = r.anos;
ok(r.grav.raspa < 5 && r.grav.lado > 40 && r.grav.lado < 60 && r.grav.cheio === 83 && r.grav.devagar < 32, 'a força: raspar não conta, de lado conta em parte, em cheio conta tudo', r.grav);
ok(a[1955].fogo > .5 && a[1968].fogo > .45 && a[1955].exp > .18, 'anos 50 e 60, em cheio a 300 km/h: fogo em mais da metade, explosão em uma de cada cinco', [a[1955], a[1968]]);
ok(a[1955].fogo >= a[1975].fogo && a[1975].fogo > a[1986].fogo && a[1986].fogo > a[1998].fogo && a[1998].fogo > a[2008].fogo, 'a chance só cai com o tempo', a);
ok(a[1998].exp === 0 && a[2024].exp === 0 && a[1986].exp < .02, 'explosão acaba no começo dos anos 90', [a[1986], a[1998]]);
ok(r.recente < .005 && a[2024].fogo < .012, 'hoje é raríssimo: menos de 1 em 200 mesmo na pior batida', [r.recente, a[2024]]);
ok(Math.abs(r.parcelada.fogo - a[1955].fogo) < .04, 'várias pancadas crescentes dão a mesma chance de uma só', [r.parcelada, a[1955]]);
ok(r.fraca.fogo === 0 && r.kart && r.mesma, 'pancada fraca e kart não pegam fogo; a mesma semente dá o mesmo', [r.fraca, r.kart, r.mesma]);
ok(r.caso && r.caso.antes && r.caso.tF > 0 && r.caso.tF < 1.3 && r.caso.tE > r.caso.tF + .4, 'na corrida: a pancada, depois o fogo, depois a explosão', r.caso);
ok(r.caso && r.caso.pecas > 8 && r.caso.soltas >= 3 && r.caso.eventos.join() === 'INC,EXP', 'a explosão espalha as peças', r.caso);
ok(r.caso && r.caso.sumiu > 45 && r.caso.estado === 'fora' && r.caso.tipo === 'ACID', 'o carro fica queimando na pista antes de ser tirado', r.caso);
ok(r.caso && r.caso.res.fogo === 'EXP' && r.caso.res.grav > 40 && r.caso.res.fora === 'ACID', 'o resultado leva a força e o fogo para a carreira', r.caso && r.caso.res);

/* a lesão, no motor da carreira */
const f = J.run(`(() => {
  const S0 = typeof S !== 'undefined' ? S : null;
  S = { driver: { age: 28 }, prep: null, opts: {}, dif: 'normal' };
  const pes = Engine.pessoal, dif = Engine.dif; Engine.pessoal = () => 0; Engine.dif = () => ({ lesao: 1 });
  const conta = (danger, mine, restam) => { const o = { nada: 0, fora: 0, fim: 0, morte: 0, max: 0, n: 4000 }; for(let k = 0; k < o.n; k++){ const x = Engine.ferimento(mine, { danger }, restam == null ? 14 : restam); if(!x) o.nada++; else if(x.fatal) o.morte++; else { if(x.aposenta) o.fim++; o.fora++; o.max = Math.max(o.max, x.races); } } for(const k of ['nada', 'fora', 'fim', 'morte']) o[k] /= o.n; return o; };
  const out = { a50exp: conta(.115, { grav: 83, fogo: 'EXP' }), a50: conta(.115, { grav: 83 }), a70: conta(.075, { grav: 83, fogo: 'INC' }), hoje: conta(.006, { grav: 83 }), hojeFogo: conta(.006, { grav: 83, fogo: 'INC' }), leve: conta(.115, { grav: 39 }), ultima: conta(.115, { grav: 83, fogo: 'EXP' }, 0) };
  Engine.pessoal = pes; Engine.dif = dif; S = S0; return out;
})()`);
ok(f.a50exp.morte > .4 && f.a50exp.morte < .62 && f.a50exp.nada < .05, 'explosão nos anos 50: metade não sobrevive, e quem sobrevive se machuca', f.a50exp);
ok(f.a50.morte > .05 && f.a50.morte < .16 && f.a50.fora > .35 && f.a50.max >= 5, 'batida em cheio nos anos 50, sem fogo: quase sempre várias corridas fora', f.a50);
ok(f.a70.morte < f.a50exp.morte && f.a70.morte > .1, 'anos 70: menos, mas ainda perigoso', f.a70);
ok(f.hoje.morte < .006 && f.hoje.nada > .85 && f.hoje.max <= 4, 'hoje: quase sempre sai andando', f.hoje);
ok(f.hojeFogo.morte < .02 && f.hojeFogo.fora > .1, 'fogo hoje: machuca, e a morte continua rara', f.hojeFogo);
ok(f.leve.nada > .95, 'pancada no limite: quase nunca machuca', f.leve);
ok(f.ultima.max === 1 && f.a50exp.fim > 0, 'na última corrida a lesão não estoura o calendário; algumas encerram a carreira', [f.ultima, f.a50exp]);

console.log(falhas ? `\nacidente grave: ${falhas} de ${n} verificações falharam` : `\nacidente grave: ${n} verificações, tudo certo`);
process.exit(falhas ? 1 : 0);
