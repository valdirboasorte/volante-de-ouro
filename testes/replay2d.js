/* O replay dos momentos (replay2d.js) nas duas corridas: a pilotada e a do chefe.
   — a passagem só vira momento se a posição ficar; a batida de qualquer carro vira momento;
   — a memória não cresce com a corrida; o clipe tem o que veio antes e o que vem depois;
   — o replay mostra o que aconteceu (mesmas posições), com a câmera no carro certo, até no fogo;
   — ver replays no meio da corrida não muda o resultado dela em nada;
   — os textos dizem quem passou quem, e têm tradução.
   Uso: node testes/replay2d.js   Não modifica arquivos nem saves. */
const fs = require('fs'), path = require('path');
const { carregar2D } = require('./corrida2d');
let falhas = 0, n = 0;
const ok = (c, m, e) => { n++; if(!c){ falhas++; console.log('  ✗ ' + m + (e != null ? ' ' + JSON.stringify(e).slice(0, 500) : '')); } else console.log('  ✓ ' + m); };
const J = carregar2D();

const r = J.run(`(() => {
  const RP = C2D.Replay;
  const nova = (sem, voltas) => { const carros = []; for(let k = 0; k < 8; k++) carros.push({ id: k === 5 ? 'ME' : 'r' + k, nome: k === 5 ? 'Eu' : 'Rival ' + k, grid: k + 1, me: k === 5, ia: { ritmo: k === 5 ? .99 : .86 + k * .006, ruido: .3, erros: 0 } });
    const S = C2D.Sessao.criar({ trkId: 'br_int', ano: 1972, sk: 'f1', nivel: 0, tipo: 'corrida', voltas: voltas || 2, carros, semente: sem }); S.eu.autopiloto = true; return S; };
  const mao = S => S.carros.map(c => [c.id, c.x, c.y, c.psi, c.vx, c.vy, c.r, c.sTot, c.i, c.s, c.d, c.dano, c.estado, c.voltas, c.mascara, c.fogo || 0, !!c.recolhido, (c.marcasDano || []).length, c.partes ? Object.entries(c.partes).map(([k, p]) => [k, p.h, p.solta]) : 0, c.furo || 0, c.marcha, c.rpm]).concat([[S.t, S.passos, S.estado, !!S.sc, (S.detritos || []).length, S.ordem.map(c => c.id).join()]]);
  const texto = S => JSON.stringify(mao(S));
  /* H: o que as telas entregam ao player, sem tela */
  const H = (S, log) => ({ S, el: null, cameras: [['tv', 'TV'], ['tras', 'Atrás']], camera(id){ if(id) this.c = id; return this.c || 'tras'; }, desenhar: (f, dt) => { log.foco.add(f.id); log.q++; }, marcar(){ log.m++; }, limpar(){ log.l++; }, aoFechar(){ log.fim++; } });

  /* 1. uma corrida gravada, com um rival jogado no muro, e outra igual sem gravador nem replay */
  const corre = grava => {
    const S = nova(31); if(grava) RP.comecar(S); const log = { foco: new Set(), q: 0, m: 0, l: 0, fim: 0 }, real = new Map(); let abertos = 0, maxAnel = 0, igual = true;
    for(let k = 0; k < 120 * 400 && !S.acabou; k++){
      if(k === 120 * 60){ const c = S.carros[2]; c.psi += 1.2; c.vx = Math.max(c.vx, 62); }
      C2D.Sessao.passo(S, null, C2D.DT);
      if(!grava) continue;
      maxAnel = Math.max(maxAnel, S.gravacao.anel.length);
      if(k % 6 === 0) real.set(+S.t.toFixed(3), S.carros.map(c => [c.x, c.y, c.psi]));
      /* no meio da corrida: vê cada momento assim que ele fica pronto */
      const m = RP.novidade(S);
      if(m){ const antes = texto(S), X = RP.abrir(H(S, log), m); let t = 0, voltas = 0; if(abertos === 0){ RP.acao(X, 'camera'); RP.acao(X, 'atras'); RP.acao(X, 'tocar'); RP.quadro(X, 0); RP.acao(X, 'tocar'); }
        while(voltas++ < 4000 && RP.quadro(X, t += 33)); abertos++; if(texto(S) !== antes || !X.fechado) igual = false; }
    }
    return { S, log, real, abertos, maxAnel, igual, fim: texto(S) };
  };
  const a = corre(true), b = corre(false), S = a.S, l = RP.lista(S);
  const bat = l.find(m => m.tipo === 'batida' && (m.a === 'r2' || m.outros.indexOf('r2') >= 0)), pas = l.find(m => m.tipo === 'passou');
  /* 2. o clipe conta a verdade: compara com o que a corrida mostrou naquele instante */
  let erro = 0, erroPsi = 0, comparados = 0; const X = RP.abrir(H(S, { foco: new Set(), q: 0, m: 0, l: 0, fim: 0 }), bat || l[0]);
  for(const [t, v] of a.real) if(t > X.t0 + .1 && t < X.t1 - .1){ RP.aplicar(S, X.m, t); S.carros.forEach((c, k) => { erro = Math.max(erro, Math.hypot(c.x - v[k][0], c.y - v[k][1])); erroPsi = Math.max(erroPsi, Math.abs(C2D.ang(c.psi - v[k][2]))); }); comparados++; }
  RP.aplicar(S, X.m, X.m.t - 2); const c2 = S.carros[2], antesDaBatida = { estado: c2.estado, marcas: c2.marcasDano.length, vai: c2.v, inteiro: Object.values(c2.partes).every(p => p.h === 1 && !p.solta) && !c2.fogo, i: Math.abs(c2.i * S.P.ds - c2.s) < S.P.ds * 1.01 };
  RP.aplicar(S, X.m, X.t1); const depois = { estado: c2.estado, marcas: c2.marcasDano.length, pecas: S.detritos.length };
  RP.fechar(X);
  return { l: l.map(m => [m.tipo, m.a, m.b, m.foco, m.n, +m.t.toFixed(1), m.quadros.length, RP.nome(m, S)]), abertos: a.abertos, igual: a.igual, mesmoFim: a.fim === b.fim, maxAnel: a.maxAnel, focos: [...a.log.foco], quadros: a.log.q, marcas: a.log.m, fins: a.log.fim,
    bat: bat && { foco: bat.foco, antes: bat.t - bat.quadros[0].t, dep: bat.quadros[bat.quadros.length - 1].t - bat.t, nome: RP.nome(bat, S) }, pas: pas && { a: pas.a, foco: pas.foco }, erro, erroPsi, comparados, antesDaBatida, depois, acabou: !!S.acabou };
})()`);
ok(r.acabou && r.l.length >= 2 && r.bat && r.pas, 'a corrida gera momentos: passagens suas e a batida do rival', r.l);
ok(r.bat && r.bat.foco === 'r2' && r.bat.antes > 5 && r.bat.dep > 5 && /Rival 2/.test(r.bat.nome), 'a câmera do replay da batida vai para quem bateu, com o antes e o depois', r.bat);
ok(r.pas && r.pas.a === 'ME' && r.pas.foco === 'ME', 'a passagem é sua, e a câmera fica em você', r.pas);
ok(r.erro < .25 && r.erroPsi < .12 && r.comparados > 100, 'o replay mostra o que aconteceu: no máximo 25 cm de diferença', [r.erro, r.erroPsi, r.comparados]);
ok(r.antesDaBatida.estado === 'pista' && r.antesDaBatida.marcas === 0 && r.antesDaBatida.inteiro && r.antesDaBatida.vai > 20 && r.antesDaBatida.i && r.depois.marcas > 0 && r.depois.estado === 'fora', 'antes da batida o carro está inteiro; depois, amassado e fora', [r.antesDaBatida, r.depois]);
ok(r.abertos >= 2 && r.igual && r.fins === r.abertos, 'fechar o replay devolve cada carro ao estado exato', [r.abertos, r.igual, r.fins]);
ok(r.mesmoFim, 'a corrida com replays vistos no meio termina idêntica à mesma corrida sem eles');
ok(r.maxAnel < 340 && r.quadros > 200 && r.marcas > 200, 'a memória é só a dos últimos segundos', [r.maxAnel, r.quadros, r.marcas]);

/* as regras de o que vale rever, com ordem e posições na mão */
const g = J.run(`(() => {
  const RP = C2D.Replay, P = C2D.Pista.criar('br_int', 1972, { sk: 'f1', nivel: 0 });
  const monta = assistir => { const C = id => ({ id, nome: 'N' + id, x: 0, y: 0, psi: 0, v: 60, s: 0, sTot: 1000, estado: 'pista', voltas: 4, marcasDano: [], mascara: '' }); const l = ['A', 'B', 'C', 'D'].map(C), S = { P, t: 100, verdeEm: 0, estado: 'pista', carros: l, eu: l[1], ordem: l.slice(), detritos: [] }; if(assistir) l[1].meu = true; RP.comecar(S, { assistir }); return S; };
  const anda = (S, s, f) => { for(let k = 0; k < s * 20; k++){ S.t += .05; if(f) f(S); RP.gravar(S); } };
  const troca = (S, a, b) => { const o = S.ordem.slice(), i = o.findIndex(c => c.id === a), j = o.findIndex(c => c.id === b); [o[i], o[j]] = [o[j], o[i]]; S.ordem = o; };
  const tipos = S => S.momentos.map(m => m.tipo + ':' + m.a + '>' + m.b + '@' + m.foco + (m.n > 1 ? 'x' + m.n : ''));
  const out = {};
  { const S = monta(); anda(S, 3); troca(S, 'B', 'A'); anda(S, 9); troca(S, 'B', 'C'); anda(S, 3); out.fica = tipos(S); out.frases = S.momentos.map(m => RP.nome(m, S)); }
  { const S = monta(); anda(S, 3); troca(S, 'B', 'A'); anda(S, .6); troca(S, 'A', 'B'); anda(S, 9); out.disputa = tipos(S); }
  { const S = monta(); anda(S, 3); S.carros[0].box = {}; troca(S, 'B', 'A'); anda(S, 9); out.box = tipos(S); }
  { const S = monta(); anda(S, 3); S.sc = {}; troca(S, 'B', 'A'); anda(S, 9); out.sc = tipos(S); }
  { const S = monta(); anda(S, 3); S.carros[0].sTot = 1400; troca(S, 'B', 'A'); anda(S, 9); out.longe = tipos(S); }
  { const S = monta(); anda(S, 3); troca(S, 'C', 'D'); anda(S, 9); out.alheia = tipos(S); }
  { const S = monta(true); anda(S, 3); troca(S, 'B', 'C'); anda(S, 9); troca(S, 'A', 'C'); anda(S, 9); out.chefe = tipos(S); out.frasesChefe = S.momentos.map(m => RP.nome(m, S)); }
  { const S = monta(true); S.carros[1].meu = false; anda(S, 3); troca(S, 'A', 'B'); anda(S, 9); out.tv = tipos(S); out.fraseTv = S.momentos.map(m => RP.nome(m, S)); }
  { const S = monta(); anda(S, 3); const c = S.carros[3], e = S.carros[2]; c.batida = 20; anda(S, .05); c.batida = 0; anda(S, 2); c.foraTipo = 'ACID'; c.estado = 'fora'; anda(S, .5); e.foraTipo = 'ACID'; e.estado = 'fora'; c.risco = {}; c.fogo = 'INC'; anda(S, 1); c.fogo = 'EXP'; anda(S, 9); const m = S.momentos[0]; out.batida = [S.momentos.length, m.a, m.outros.join(), m.fogo, +(S.t - m.t).toFixed(1), RP.nome(m, S)]; }
  { const S = monta(); anda(S, 3); S.carros[3].foraTipo = 'MEC'; S.carros[3].estado = 'fora'; anda(S, 9); out.quebra = tipos(S); }
  { const S = monta(); for(let k = 0; k < 60; k++){ troca(S, 'B', k % 2 ? 'C' : 'A'); anda(S, 11); } out.teto = S.momentos.length; }
  return out;
})()`);
ok(g.fica.length === 2 && g.fica[0] === 'passou:B>A@B' && g.fica[1].startsWith('passado:'), 'passar e ser passado viram dois momentos', g.fica);
ok(g.disputa.length === 0 && g.box.length === 0 && g.sc.length === 0 && g.longe.length === 0 && g.alheia.length === 0 && g.quebra.length === 0, 'não contam: troca que não fica, box, safety car, carro longe, briga dos outros, quebra', g);
ok(g.chefe[0].startsWith('passa') && g.chefe.length >= 1 && g.tv.join() === 'lider:B>A@B' && /NB assume a liderança/.test(g.fraseTv[0]), 'na corrida do chefe contam os carros dele, e a troca de líder', [g.chefe, g.tv, g.fraseTv]);
ok(g.batida[0] === 1 && g.batida[1] === 'D' && g.batida[2] === 'C' && g.batida[3] === 'EXP' && /ND explode/.test(g.batida[5]), 'uma batida com dois carros é um momento só, e segue até a explosão', g.batida);
ok(g.teto <= 32, 'a lista tem limite', g.teto);
ok(/^Você passa NA$/.test(g.frases[0]) && !g.frases.concat(g.frasesChefe).some(f => /você.*você|\{|undefined/i.test(f)), 'as frases dizem o nome certo', [g.frases, g.frasesChefe]);

/* todas as frases têm tradução nas três línguas */
const fonte = fs.readFileSync(path.join(__dirname, '..', 'assets/corrida2d/replay2d.js'), 'utf8'), trad = fs.readFileSync(path.join(__dirname, '..', 'assets/i18n/corrida3d.js'), 'utf8');
const corpo = fonte.slice(fonte.indexOf('frase(m, S){'), fonte.indexOf('nome(m, S){')), frases = [...new Set((corpo.match(/'[^']*'/g) || []).map(x => x.slice(1, -1)).filter(x => / /.test(x)))];
const sem = frases.filter(x => !trad.includes(JSON.stringify(x)));
ok(frases.length >= 12 && !sem.length, 'as frases do replay têm tradução', sem);

console.log(falhas ? `\nreplay: ${falhas} de ${n} verificações falharam` : `\nreplay: ${n} verificações, tudo certo`);
process.exit(falhas ? 1 : 0);
