/* O dono assiste à corrida (assets/dono/assistir.js): a corrida que passa na tela é, carro por
   carro, a que ficou salva; a ordem do domingo vale; e quem não assiste não muda nada.
   Uso: node testes/dono-assistir.js */
'use strict';
const D = require('./dono-base.js');
let n = 0, falhas = 0;
const ok = (c, t) => { n++; if(!c) falhas++; console.log((c ? '  ✓ ' : '  ✗ ') + t); };
const js = (J, codigo) => JSON.parse(J.run('JSON.stringify(' + codigo + ')'));
const VESPERA = `(() => { const p = Dono.p; let g = 0; while(!Dono.Fds.parado() && g++ < 60){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.ate(); } return Dono.Fds.parado(); })()`;

[['stock', 2026, 'BR'], ['f1', 1986, 'GB']].forEach(([sk, ano, cc], k) => {
  console.log('\n' + sk + ' ' + ano);
  const J = D.carregar({ seed: 40 + k, ui: true });
  D.campanha(J, { tipo: 'grupo', historia: 'bilionario', ano, sk, cc, nome: 'Aurora ' + sk });
  const chega = J.run(VESPERA);
  ok(chega, 'o tempo para na véspera da corrida');
  const a = js(J, `(() => { const d = Dono.Div.ativas()[0], r = {}; r.html = Dono.UI.fdsHTML(); r.pode = Dono.Assistir.pode(d); Dono.Fds.ordem(d, 'ataque');
    const q = Dono.Fds.grid(d).filter(c => c.grid).map(c => [c.nome, c.grid]); r.round = d.C.temporada.round;
    Dono.Assistir.alvo = d.id; const t0 = Date.now(); const rel = Dono.Jogo.ate(); r.ms = Date.now() - t0; r.alvo = Dono.Assistir.alvo;
    const x = Dono.Assistir.pronto; r.tem = !!x; r.avancou = d.C.temporada.round - r.round; r.modos = x.ent.carros.filter(c => c.ctrl).map(c => c.modo);
    const R = Dono.Assistir.repetir(JSON.parse(JSON.stringify(x.ent))); let g = 0; while(!R.fim && g++ < 400000){ if(R.pergunta) AoVivo.opc = { dono: true }, AoVivo.R = R, AoVivo.radio(); Gp.passo(R); }
    AoVivo.opc = null; AoVivo.R = null;
    const o = Gp.ordem(R), rec = rel.corridas.find(c => c.div === d.id).r;
    r.tela = rec.top.map(t => { const s = o.find(y => y.c.nome === t.n); return [t.n, t.dnf ? 'AB' : t.pos, !s ? null : s.estado === 3 ? 'AB' : o.indexOf(s) + 1]; });
    r.nossos = rec.nossos.map(t => { const s = o.find(y => y.c.nome === t.nome); return [t.nome, t.dnf ? 'AB' : t.pos, !s ? null : s.estado === 3 ? 'AB' : o.indexOf(s) + 1]; });
    r.venc = [rec.venc, o[0].c.nome]; r.grid = q.every(([nm, gr]) => { const c = x.ent.carros.find(y => y.nome === nm); return !c || c.grid === gr; }); r.marcas = Dono.Assistir.marcas(d); return r; })()`);
  ok(a.pode && /Largar e assistir/.test(a.html), 'a véspera oferece assistir, sem tirar o Largar');
  ok(a.tem && a.alvo == null && a.avancou === 1, 'a corrida escolhida roda uma vez e o resultado já fica no campeonato (' + a.ms + ' ms)');
  ok(a.modos.length && a.modos.every(m => m === 'atacar'), 'a ordem do domingo vira o ritmo na pista: ' + a.modos);
  ok(a.grid, 'o grid da pista é o que a véspera mostrou');
  ok(a.venc[0] === a.venc[1] && a.tela.every(x => x[1] === x[2]) && a.nossos.every(x => x[1] === x[2]), 'o que passa na tela é o que ficou salvo: vence ' + a.venc[0] + ', nossos ' + JSON.stringify(a.nossos) + (a.tela.some(x => x[1] !== x[2]) ? ' ' + JSON.stringify(a.tela) : ''));
  const b = js(J, `(() => { ${VESPERA}; const d = Dono.Div.ativas()[0]; const antes = d.C.temporada.round; Dono.Jogo.ate(); return { pronto: Dono.Assistir.pronto && Dono.Assistir.pronto.lido, andou: d.C.temporada.round - antes }; })()`);
  ok(b.andou === 1, 'largar sem assistir corre como sempre');
});
console.log(falhas ? `\n${falhas} de ${n} falharam` : `\n${n} verificações, tudo certo`);
process.exit(falhas ? 1 : 0);
