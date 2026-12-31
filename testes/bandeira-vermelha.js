/* A bandeira vermelha: quando a corrida para, a fila dos boxes, a relargada, a corrida que
   acaba ali mesmo e os pontos dela; na corrida do muro (Gp) e na pilotada (C2D). */
const H = require('./base');
let n = 0, falhas = 0;
const ok = (cond, txt, extra) => { n++; if(!cond){ falhas++; console.log('✗ ' + txt + (extra != null ? ' · ' + JSON.stringify(extra).slice(0, 300) : '')); } };

/* ── o motor do muro ── */
const J = H.carregar({ silencioso: true, seed: 5 });
H.novaCarreira(J, { era: 7, ano: 2024, idade: 24, rapido: false });
const r = J.run(`(() => {
  const sea = S.season, M = Engine.montarCorrida(sea), base = Gp.entrada(sea, M, S.series, sea.year, f => !!f.isMe);
  const corre = (ano, trk, mexe, wet) => {
    const ent = Object.assign({}, base, { sk: 'f1', ano, nivel: 0, trkId: trk, seed: 4242, wet: !!wet, carros: base.carros.map((c, i) => Object.assign({}, c, { fora: i === 7 ? 'ACID' : null, fracFora: .3, erro: false, ctrl: i === 3 })) }); delete ent.voltas;
    const R = Gp.criar(ent); mexe(R);
    const o = { fases: [], perguntas: 0, recuo: 0, dupla: 0, trocou: 0 }; let g = 0, fa = null, flag = null; const ant = R.carros.map(s => ({ s: s.s, v: s.voltas }));
    while(!R.fim && g++ < 90000){
      if(R.pergunta){ if(/Corrida parada/.test(R.pergunta.txt)) o.perguntas++; Gp.responder(R, R.pergunta.padrao); }
      Gp.passo(R); const f = R.verm && R.verm.fase;
      if(f !== fa){ o.fases.push(f); if(f === 'recolher') flag = R.verm.ordem.slice();
        if(f === 'parada') o.parados = R.carros.every(s => s.estado === 3 || s.v === 0);
        if(f === 'saida') o.novos = R.carros.filter(s => s.estado !== 3).every(s => s.pneu.voltas <= 1 && s.dano === 0);
        if(f === 'luzes') o.noGrid = R.carros.filter(s => s.estado !== 3).every(s => s.estado === 7 && s.v === 0);
        if(f === 'fim' && !R.encerrada){ const x = Gp.ordem(R).filter(s => s.estado !== 3).map(s => s.i); o.mesmaOrdem = x.join() === flag.filter(i => x.indexOf(i) >= 0).join(); }
        fa = f; }
      R.carros.forEach((s, i) => { const a = ant[i]; if(s.s < a.s - 1 && f !== 'parada') o.recuo++; if(s.voltas > a.v + 1 && f !== 'parada') o.dupla++; a.s = s.s; a.v = s.voltas; });
    }
    const res = Gp.resultado(R); o.fim = R.fim; o.N = R.N; o.enc = R.encerrada || null; o.voltas = res.ordem.filter(x => !x.fora).map(x => x.voltas); o.tempos = res.ordem.filter(x => !x.fora).every(x => Number.isFinite(x.fim)); o.crono = Gp.cronoDe(res); o.tipos = R.eventos.map(e => e.tipo).filter(t => /vermelha|parada|relargada|encerrada/.test(t));
    return o;
  };
  const bate = R => { R.regras.verm.acid = 1; };
  return {
    grid: corre(2024, 'br_int', bate), lancada: corre(2005, 'br_int', bate),
    chuva: corre(2024, 'br_int', R => { R.regras.verm.acid = 0; R.clima.fases = [[0, .5], [R.T * 5, 1], [R.T * 9, .3]]; R.w = .5; }, true),
    semTregua: corre(2024, 'br_int', R => { R.regras.verm.acid = 0; R.clima.fases = [[0, .5], [R.T * 8, 1]]; R.w = .5; }, true),
    kart: Gp.regras('f1', 2024, 4, true, false, { paradas: 0, parado: 3, limite: 22 }, 10).verm,
    epoca: [1965, 1990, 2005, 2024].map(a => Gp.regras('f1', a, 0, false, false, { paradas: 1, parado: 3, limite: 22 }, 60).verm.acid),
    tab: [[1, 50], [10, 50], [20, 50], [30, 50], [40, 50]].map(([v, de]) => Gp.tabelaCortada([25, 18, 15, 12, 10, 8, 6, 4, 2, 1], { v, de }, 'f1', 2024)[0] || 0),
    tabAntiga: Gp.tabelaCortada([25, 18, 15], { v: 20, de: 50 }, 'f1', 2021), tabInteira: Gp.tabelaCortada([25, 18, 15], null, 'f1', 2024)
  };
})()`);
const g = r.grid;
ok(g.fim && g.fases.join() === 'recolher,parada,saida,grid,luzes,fim', 'a batida grave para a corrida, e em 2024 ela relarga do grid', g.fases);
ok(g.parados && g.noGrid, 'todos param na fila dos boxes e, depois, cada um na sua vaga', g);
ok(g.mesmaOrdem, 'a ordem da relargada é a da hora da bandeira');
ok(g.novos, 'com a corrida parada, pneus novos e carro consertado');
ok(g.perguntas === 1, 'quem está no muro escolhe o pneu da relargada', g.perguntas);
ok(!g.recuo && !g.dupla, 'nenhum carro anda para trás e nenhuma volta conta em dobro', [g.recuo, g.dupla]);
ok(g.voltas[0] === g.N && g.tempos, 'a corrida vai até a última volta e todos têm tempo', [g.voltas[0], g.N]);
ok(r.lancada.fases.join() === 'recolher,parada,saida,fim' && r.lancada.mesmaOrdem, 'em 2005 a relargada é lançada, atrás do safety car', r.lancada.fases);
ok(r.chuva.tipos.indexOf('vermelha') >= 0 && !r.chuva.enc && r.chuva.voltas[0] === r.chuva.N, 'chuva demais para a corrida, que volta quando abranda', r.chuva.tipos);
ok(r.semTregua.enc && r.semTregua.enc.volta < r.semTregua.N && r.semTregua.voltas[0] === r.semTregua.enc.volta, 'sem trégua a corrida acaba ali, com a ordem de duas voltas antes', r.semTregua.enc);
ok(r.semTregua.crono.vm && r.semTregua.crono.vm.de === r.semTregua.N, 'o registro da corrida guarda que ela acabou antes', r.semTregua.crono.vm);
ok(r.kart === null, 'o kart não tem bandeira vermelha');
ok(r.epoca[3] > r.epoca[2] && r.epoca[2] > r.epoca[0], 'a F1 de hoje para muito mais do que a de antes', r.epoca);
ok(r.tab.join() === '0,6,13,19,25', 'pontos por distância na F1 desde 2022', r.tab);
ok(r.tabAntiga.join() === '12.5,9,7.5' && r.tabInteira[0] === 25, 'metade dos pontos antes disso; inteiros na corrida completa', r.tabAntiga);

/* a corrida que acabou antes chega ao campeonato com os pontos menores e a explicação no resultado */
const cp = J.run(`(() => { const sea = S.season; sea.round = sea.round || 0; const M = Engine.montarCorrida(sea), todos = M.running.concat(M.out).map((x, i) => Object.assign({}, x, { pos: i + 1, out: false, dnf: null }));
  const faz = vm => { const s0 = JSON.parse(JSON.stringify(sea)); const id0 = todos[0].f.id, a0 = (sea.dstand || {})[id0] || 0, rec = Engine.runRace(sea, { montagem: M, finish: todos.map(x => Object.assign({}, x)), flId: null, sc: false, crono: Object.assign({ n: 50, dif: [0], tv: 100 }, vm ? { vm } : {}), notas: [] }); const p = sea.dstand[id0] - a0; Object.assign(sea, s0); return { p, html: classifHTML(rec).slice(0, 400) }; };
  return { cheia: faz(null), curta: faz({ v: 20, de: 50, m: 'chuva' }), tab: sea.pts.p.slice(0, 3) }; })()`);
ok(!/aviso-vm/.test(cp.cheia.html) && /aviso-vm/.test(cp.curta.html) && /volta 20 de 50/.test(cp.curta.html) && /reduzidos/.test(cp.curta.html), 'o resultado explica que a corrida acabou antes', cp);
ok(cp.cheia.p >= cp.tab[0] && cp.curta.p > 0 && cp.curta.p < cp.cheia.p * .6, 'e os pontos do vencedor entram menores no campeonato', [cp.cheia.p, cp.curta.p, cp.tab]);

/* ── a corrida pilotada ── */
const { carregar2D } = require('./corrida2d');
const K = carregar2D();
const p = K.run(`(() => {
  const roda = (ano, chuva) => {
    const carros = []; for(let k = 0; k < 8; k++) carros.push({ id: 'c' + k, nome: 'P' + k, grid: k + 1, eq: 'E' + (k >> 1), me: k === 3, ia: { ritmo: .985 - k * .003, ruido: .2, erros: 0 } });
    const S = C2D.Sessao.criar({ trkId: 'br_int', ano, sk: 'f1', nivel: 0, tipo: 'corrida', voltas: 3, carros, semente: 9, w: chuva ? .5 : 0 }); S.eu.autopiloto = true;
    let g = 0; const dt = C2D.DT * 2; while(g++ < 40000 && !(S.lider && S.lider.sTot > 1.2 * S.P.L)) C2D.Sessao.passo(S, null, dt);
    if(chuva){ S.clima = { fases: [[0, 1]] }; S.amb.w = .97; } else C2D.Vermelha.abrir(S, 'batida', 'c7');
    C2D.Sessao.passo(S, null, dt); const o = { abriu: !!S.verm, motivo: S.verm && S.verm.motivo, flag: S.verm ? S.verm.ordem.slice() : [] }; g = 0;
    while(S.verm && g++ < 4000) C2D.Sessao.passo(S, null, dt);
    const v = S.ordem.filter(c => c.estado === 'pista'); o.estado = S.estado; o.voltas = v.map(c => c.voltas); o.ordem = v.map(c => c.id).join() === o.flag.filter(i => v.some(c => c.id === i)).join(); o.novos = v.every(c => c.pneu.gasto === 0); o.chuvaPneu = v.every(c => Gp.COMP[c.pneu.c].chuva);
    g = 0; while(!S.acabou && g++ < 60000) C2D.Sessao.passo(S, null, dt); const c1 = S.ordem[0]; o.fim = S.acabou; o.vencedor = c1.voltas; o.chegaram = S.carros.filter(c => c.estado === 'chegou').length; o.uma = S.verms; return o;
  };
  /* com a tela aberta, a sessão espera a escolha do pneu */
  const espera = () => { const carros = []; for(let k = 0; k < 4; k++) carros.push({ id: 'c' + k, nome: 'P' + k, grid: k + 1, eq: 'E' + k, me: k === 3, ia: { ritmo: .98, ruido: .2, erros: 0 } }); const S = C2D.Sessao.criar({ trkId: 'br_int', ano: 2024, sk: 'f1', nivel: 0, tipo: 'corrida', voltas: 4, carros, semente: 9 }); let g = 0; S.eu.autopiloto = true; while(g++ < 20000 && !(S.lider && S.lider.sTot > 900)) C2D.Sessao.passo(S, null, C2D.DT * 2); S.vermUI = true; C2D.Vermelha.abrir(S, 'batida', 'c2'); while(S.t - S.verm.desde < 6.3) C2D.Sessao.passo(S, null, C2D.DT * 2); S.eu.autopiloto = false; for(g = 0; g < 120; g++) C2D.Sessao.passo(S, null, C2D.DT * 2); const t = S.t, f = S.verm && S.verm.fase; for(g = 0; g < 50; g++) C2D.Sessao.passo(S, null, C2D.DT); const parou = S.t === t; C2D.Vermelha.recomecar(S, 'H'); return { f, parou, pneu: S.eu.pneu.c, est: S.estado, voltas: S.eu.voltas }; };
  /* em rede quem manda é a sala: lá segue o safety car */
  const rede = () => { const S = { tipo: 'corrida', regras: { verm: { acid: 1 } }, rede: {}, estado: 'pista', lider: { voltas: 1 }, N: 9 }; return C2D.Vermelha.pode(S); };
  return { seco: roda(2024, false), molhado: roda(2024, true), espera: espera(), rede: rede() };
})()`);
ok(p.seco.abriu && p.seco.estado === 'luzes' && p.seco.ordem && p.seco.novos, 'pilotada: para, troca os pneus e volta ao grid na mesma ordem', p.seco);
ok(p.seco.voltas.every(v => v === 2) && p.seco.fim && p.seco.vencedor === 3, 'pilotada: a volta da bandeira conta, e a corrida vai até o fim', p.seco);
ok(p.molhado.motivo === 'chuva' && p.molhado.estado === 'lancada' && p.molhado.chuvaPneu && p.molhado.uma === 1, 'pilotada: na chuva a relargada é lançada, com pneu de chuva, e a chuva abranda', p.molhado);
ok(p.espera.f === 'parada' && p.espera.parou && p.espera.pneu === 'H' && p.espera.est === 'luzes' && p.espera.voltas === 1, 'pilotada: a sessão espera a escolha do pneu', p.espera);
ok(p.rede === false, 'pilotada em rede: sem bandeira vermelha');
console.log(falhas ? falhas + ' de ' + n + ' falharam' : 'bandeira vermelha: ' + n + ' verificações, tudo certo');
process.exit(falhas ? 1 : 0);
