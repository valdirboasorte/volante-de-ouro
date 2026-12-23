/* As decisões do dono (assets/dono/decisoes.js), a grande corrida (grande.js), as apostas com chance
   à vista (cartas.js) e os defeitos da segunda revisão. Uso: node testes/dono-decisoes.js */
'use strict';
const D = require('./dono-base.js');
let n = 0, falhas = 0;
const ok = (c, t) => { n++; if(!c) falhas++; console.log((c ? '  ✓ ' : '  ✗ ') + t); };
const js = (J, codigo) => JSON.parse(J.run('JSON.stringify(' + codigo + ')'));
const INV = `(p => { let g = 0; while(p.fase === 'inverno' && g++ < 20){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); } })`;
const RUIM = /undefined|NaN|\[object|null/;

console.log('As decisões do dono');
const J = D.carregar({ seed: 81, ui: true });
D.campanha(J, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: 'nascar', cc: 'US', nome: 'Aurora Stock' });
const pk = js(J, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], X = Dono.Decisoes, r = {}; ${INV}(p);
  const s = d.C.temporada, n = s.calendar.length; p.caixaEntrada = [];
  s.round = Math.floor(n / 3); X.pacotes(); const e = Dono.Eventos.abertos().find(x => x.tipo === 'pacote'); r.abriu = !!e; if(!e) return r;
  r.txt = JSON.stringify([e.titulo, e.txt, e.ops]); r.chef = X.chefeLeva(d, e.dados.w); r.padrao = e.padrao; r.chances = e.ops.map(o => o.ch == null ? null : +o.ch.toFixed(2));
  const cx = d.C.caixa + p.fin.caixa, f0 = Dono.em(d, () => Chefe.forca()); r.res = Dono.Eventos.resolver(e.id, 'p0'); r.gasto = Math.round(cx - d.C.caixa - p.fin.caixa); r.mudou = Dono.em(d, () => Chefe.forca()) !== f0;
  r.custo = Dono.em(d, () => Math.round(Chefe.M(Chefe.PACOTE_CUSTO[3]))); X.pacotes(); r.repete = Dono.Eventos.abertos().some(x => x.tipo === 'pacote');
  /* na segunda janela, com o chefe: o dono não é incomodado */
  s.round = Math.floor(2 * n / 3); d.politica.evolucao = 'chefe'; X.pacotes(); r.quieto = !Dono.Eventos.abertos().some(x => x.tipo === 'pacote'); r.chef2 = X.chefeLeva(d, Math.floor(2 * n / 3));
  d.politica.evolucao = 'dono'; p.fdsModo = 'chefe'; X.pacotes(); r.quieto2 = !Dono.Eventos.abertos().some(x => x.tipo === 'pacote'); p.fdsModo = null; return r; })()`);
ok(pk.abriu && !RUIM.test(pk.txt) && pk.padrao === 'chefe' && pk.chances.slice(0, 3).every(x => x > .1 && x < .9), 'a janela de pacote vira decisão, com custo e chance: ' + JSON.stringify(pk.chances));
ok(pk.gasto === pk.custo && pk.mudou && !pk.chef && !pk.repete, 'o pacote custa o que diz e muda o carro: ' + pk.res);
ok(pk.quieto && pk.quieto2 && pk.chef2, 'com o carro ou os domingos na mão do chefe, o dono não é incomodado');

const pd = js(J, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], X = Dono.Decisoes, r = { erros: [], n: 0 }; const s = d.C.temporada;
  const rec = { nossos: [], pts: 0, r: s.round, wet: false, chegada: {} };
  CH_EVENTOS.forEach(def => { p.caixaEntrada = []; let ctx = {}; try { ctx = Dono.em(d, () => def.prep ? def.prep(rec) : {}); } catch(e){ return; }
    def.ops.forEach((o, i) => { p.caixaEntrada = []; d.C.evento = { k: def.k, ctx: JSON.parse(JSON.stringify(ctx)) };
      const foi = Dono.em(d, C => X.paddock(d, C, 0)); const e = p.caixaEntrada[0];
      if(def.k === 'compra'){ if(!foi || e || d.C.evento) r.erros.push('compra: passou'); return; }
      if(!foi || !e || d.C.evento){ r.erros.push(def.k + ': não abriu'); return; }
      if(/undefined|NaN|\\[object/.test(JSON.stringify([e.titulo, e.txt, e.ops]))) r.erros.push(def.k + ': texto quebrado');
      const t = Dono.Eventos.resolver(e.id, 'o' + i); if(!t || /Não foi possível|undefined|NaN/.test(t)) r.erros.push(def.k + '/' + i + ': ' + t); else r.n++; }); });
  p.caixaEntrada = []; return r; })()`);
ok(pd.erros.length === 0 && pd.n >= 10, 'os imprevistos do paddock viram decisão e cada saída resolve (' + pd.n + '): ' + pd.erros.join('; '));

const cx = js(J, `(() => { const p = Dono.p, X = Dono.Decisoes, d = Dono.Div.ativas()[0], r = {}; p.caixaEntrada = []; p.fin.caixa = 4e8; d.avisos = {}; d.politica.cobrir = false;
  const mes = X.mesDe(d); d.C.caixa = Math.round(mes * .4); X.caixa(); const e = Dono.Eventos.abertos().find(x => x.tipo === 'caixaDiv'); r.abriu = !!e; if(!e) return r; r.txt = JSON.stringify([e.titulo, e.txt, e.ops]); r.ks = e.ops.map(o => o.k).join();
  const a = d.C.caixa; r.t = Dono.Eventos.resolver(e.id, 'mandar'); r.meses = (d.C.caixa - a) / mes;
  d.C.caixa = Math.round(mes * .2); X.caixa(); r.repete = Dono.Eventos.abertos().some(x => x.tipo === 'caixaDiv');
  d.politica.cobrir = true; X.caixa(); r.cobriu = d.C.caixa / mes;
  d.politica.cobrir = false; d.politica.corte = p.ano; const s = d.C.temporada; r.leva = X.chefeLeva(d, 1); p.caixaEntrada = []; X.pacotes(); r.semPac = !p.caixaEntrada.some(x => x.tipo === 'pacote'); delete d.politica.corte; return r; })()`);
ok(cx.abriu && !RUIM.test(cx.txt) && cx.ks === 'mandar,cobrir,cortar,nada' && cx.meses > 2.4 && cx.meses < 3.6 && !cx.repete, 'o caixa baixo vira decisão, uma vez por trimestre: ' + cx.t);
ok(Math.abs(cx.cobriu - 1.5) < .05 && !cx.leva && cx.semPac, 'a cobertura automática completa mês e meio; o corte de gastos para os pacotes');

console.log('\nUm grupo, duas equipes');
const gr = js(J, `(() => { const p = Dono.p, X = Dono.Decisoes, r = { erros: [], ks: Object.keys(X.GRUPO) }; const a = Dono.Div.ativas()[0]; let b;
  const cs = Dono.Div.categorias(2026, 'US').filter(c => c.sk === 'indy'); b = Dono.Div.criar({ modo: 'fundar', sk: 'indy', cat: cs.find(c => c.topo).cat, ano: 2026, nome: 'Aurora Indy' });
  [a, b].forEach(d => { if(!d.C.staff.td) d.C.staff.td = { id: 't' + d.id, nome: 'Téc ' + d.id, cc: 'US', funcao: 'td', nv: 80, pot: 80, nasc: 1980, sal: 1e5, ate: 2030 }; });
  Object.keys(X.GRUPO).forEach(k => { if(!X.GRUPO[k].quando(a, b)){ r[k] = 'sem caso'; return; } const m = X.GRUPO[k].montar(a, b); if(/undefined|NaN|\\[object/.test(JSON.stringify(m))) r.erros.push(k + ' texto');
    m.ops.forEach(o => { a.efeitos = []; b.efeitos = []; const t = X.GRUPO[k].fim(o.k, a, b, m.extra || {}); if(!t || /undefined|NaN/.test(t)) r.erros.push(k + '/' + o.k); r[k + '/' + o.k] = [X.ritmoDe(a), X.ritmoDe(b)].sort().join('/'); }); });
  a.efeitos = []; b.efeitos = []; X.efeito(a, 5, 4, 'x'); const t0 = X.ritmoDe(a); p.sem += 5; r.vence = [t0, X.ritmoDe(a)]; p.sem -= 5; return r; })()`);
ok(gr.erros.length === 0 && gr['simulador/a'] === '0/5' && gr['engenheiro/emprestar'] === '-4/7' && gr.vence.join() === '5,0', 'o que uma divisão ganha a outra deixa de ter, e o efeito tem prazo: ' + JSON.stringify(gr));

const pt = js(J, `(() => { const p = Dono.p, X = Dono.Decisoes, P = Dono.Patro, r = {}; const [a, b] = Dono.Div.ativas(); const cust = d => Dono.Div.custoAnual(d.sk, d.cat, p.ano, p.org.cc), para = cust(a) >= cust(b) ? a : b, de = para === a ? b : a;
  p.contratos = []; const m = P.marcas().find(x => x && P.situacao(x, para).ok && P.situacao(x, de).ok && !P.conflito(x, para)); if(!m) return { sem: 1 };
  const c = { id: 'ctx', tipo: 'patro', marca: m.id, div: de.id, espaco: P.espacosDe(de).find(k => P.espacosDe(para).includes(k)), valor: 1e6, bonus: {}, metas: [], exclusivo: false, rescisao: .3, renovavel: true, ini: p.ano, fim: p.ano + 2, status: 'ativo', sat: 60, pago: 0, falhas: 0 }; p.contratos.push(c);
  const G = X.GRUPO.patrocinador; r.quando = G.quando(a, b); if(!r.quando) return Object.assign(r, { m: m.id, esp: c.espaco, sit: P.situacao(m, para), at: P.ativos(de).length, liv: P.espacosLivres(para) }); const t = G.montar(a, b); r.txt = JSON.stringify(t);
  r.fica = G.fim('ficar', a, b, t.extra); r.sat = c.sat; r.muda = G.fim('mudar', a, b, t.extra); r.foi = c.div === para.id && c.valor === 1e6 + t.extra.mais;
  /* com o espaço já vendido na outra equipe, nada muda de mãos */
  c.div = de.id; p.contratos.push(Object.assign({}, c, { id: 'cty', div: para.id })); const v = c.valor; r.cheio = G.fim('mudar', a, b, t.extra); r.parado = c.div === de.id && c.valor === v; p.contratos = []; return r; })()`);
ok(pt.quando && !RUIM.test(pt.txt) && pt.sat === 52 && pt.foi && pt.parado, 'a marca troca de equipe só se o espaço estiver livre: ' + (pt.muda || JSON.stringify(pt)));

console.log('\nA abertura da temporada');
const J9 = D.carregar({ seed: 91, ui: true }); D.campanha(J9, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: 'nascar', cc: 'US', nome: 'Abertura' });
const ab = js(J9, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0]; let g = 0, rel = null; while(g++ < 20 && !(rel && rel.inicio)){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); rel = Dono.Jogo.ate(); }
  const r = { inicio: rel.inicio, fds: rel.fds, round: d.C.temporada.round, parado: Dono.Fds.parado(), grande: !!Dono.Grande.desta(d) };
  const x = Dono.Jogo.ate(); r.correu = x.corridas.length; r.depois = d.C.temporada.round; return r; })()`);
ok(ab.inicio && ab.fds && ab.round === 0 && ab.parado && ab.grande && ab.correu === 1 && ab.depois === 1, 'a primeira corrida do ano também para no fim de semana (Daytona 500 com os três atos)' + (ab.fds ? '' : ' ' + JSON.stringify(ab)));

console.log('\nA grande corrida');
const gc = js(J, `(() => { const p = Dono.p, G = Dono.Grande, r = { erros: [] }, d = Dono.Div.ativas()[0]; r.nascar = G.nome(G.etapa(d));
  Object.keys(G.SITUACOES).forEach(k => { if(G.SITUACOES[k].length !== 3 || G.ATO_NOME[k].length !== 3) r.erros.push(k); G.SITUACOES[k].forEach(L => { if(L.length < 2) r.erros.push(k + ' poucas'); L.forEach(s => { if(s.ops.length !== 2 || !s.t || !s.x) r.erros.push(s.t); s.ops.forEach(o => { if(!G.QUEM[o.quem] || !o.bom[2] || !o.ruim[2] || !(o.bom[0] + o.bom[1] > o.ruim[0] + o.ruim[1])) r.erros.push(s.t + '/' + o.t); }); }); }); });
  return r; })()`);
ok(gc.erros.length === 0 && gc.nascar === 'Daytona 500', 'cada tipo de prova tem três atos com duas saídas de verdade; na NASCAR é a ' + gc.nascar + ' ' + gc.erros.join());
const J2 = D.carregar({ seed: 82, ui: true });
D.campanha(J2, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: 'wec', cc: 'FR', nome: 'Aurora Resistência' });
const lm = js(J2, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], G = Dono.Grande, r = {}; ${INV}(p); const x = G.etapa(d); r.nome = G.nome(x); r.tipo = x.tipo;
  let g = 0; while(d.C.temporada.round < x.i && g++ < 60){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); }
  while(!Dono.Fds.desta().some(y => y.d === d) && g++ < 90) Dono.Jogo.semana();
  p.fdsVisto = Dono.Fds.chave(); r.aviso = p.noticias.some(n => /grande corrida do ano/.test(n.txt)); r.semCarta = Dono.Cartas.desta(d) === null;
  const st = G.desta(d); r.ini = !!st; const h1 = Dono.UI.fdsHTML(); r.tela = /dn-grande/.test(h1) && !/undefined|NaN/.test(h1);
  const conf0 = d.C.carro.confiab, base = JSON.stringify(d.grande); const t1 = G.escolher(d, '0'), v1 = JSON.stringify(d.grande); d.grande = JSON.parse(base); r.mesmo = G.escolher(d, '0') === t1 && JSON.stringify(d.grande) === v1;
  G.escolher(d, '1'); G.escolher(d, 'plano'); r.acabou = G.acabou(d.grande) && G.escolher(d, '0') === ''; r.tela2 = /pode largar/.test(Dono.UI.fdsHTML()); r.ritmo = d.grande.ritmo; r.carro = d.grande.carro; r.chega = G.chega(d, d.grande);
  const cx = d.C.caixa, rel = Dono.Div.correr(d); r.grande = rel.grande; r.conf = d.C.carro.confiab === conf0; r.hist = p.grandes.length === 1 && p.grandes[0].nome === r.nome; r.dinheiro = rel.dinheiro;
  r.histTela = /As grandes corridas/.test(Dono.UI.PAGINAS.historia({}).html); r.res = /dn-rel-grande/.test(Dono.UI.PAGINAS.resultados({ div: d.id }).html); return r; })()`);
ok(lm.nome === '24 Horas de Le Mans' && lm.tipo === 'resistencia' && lm.aviso && lm.semCarta && lm.ini && lm.tela, 'Le Mans é a grande corrida do WEC, com aviso antes e no lugar da carta');
ok(lm.mesmo && lm.acabou && lm.tela2, 'cada ato resolve uma vez e do mesmo jeito ao recarregar (ritmo ' + lm.ritmo + ', carro ' + lm.carro + ', ' + Math.round(lm.chega * 100) + '%)');
ok(lm.grande && lm.grande.atos.length === 3 && lm.conf && lm.hist && lm.histTela && lm.res, 'o resultado entra no relatório e na história, e a confiabilidade do carro volta ao normal');

console.log('\nAs apostas com a chance à vista');
const ap = js(J2, `(() => { const K = Dono.Cartas, d = Dono.Div.ativas()[0], r = { erros: [] }, ct = K.BARALHO.patrocinio;
  const c0 = K.contexto(d, { r: 3, n: 8, et: { cc: 'FR' } }, []);
  for(let mg = 1; mg <= 40; mg++){ const c = ct.montar(Object.assign({}, c0, { mg, carros: 40, v: 100000 })); const ev = c.p / 100 * c.ga - (1 - c.p / 100) * c.pa;
    if(c.p < 25 || c.p > 75) r.erros.push(mg + ': ' + c.p + '%'); if(ev < 0) r.erros.push(mg + ': aposta injusta'); if(c.alto && !(c.alto < c.alvo && c.q < c.p && c.gb > c.ga)) r.erros.push(mg + ': dobrar ' + JSON.stringify(c)); }
  let u = 0; for(let k = 1; k <= 20; k++){ const v = K.chance(d, 8, k); if(v < u) r.erros.push('não cresce'); u = v; } return r; })()`);
ok(ap.erros.length === 0, 'a meta justa fica perto de 50% em qualquer lugar do grid e paga o risco: ' + ap.erros.slice(0, 4).join('; '));

console.log('\nDefeitos da segunda revisão');
const J3 = D.carregar({ seed: 83, ui: true });
D.campanha(J3, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: 'f1', cc: 'BR', nome: 'Aurora F1' });
const rv = js(J3, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], MP = Dono.MP, r = {}; p.fin.caixa = 5e9; d.C.caixa = 1e9; ${INV}(p);
  const tit = () => Dono.em(d, () => Chefe.titulares());
  /* o grid acompanha o carro quando o piloto troca */
  p.sem = Math.max(p.sem, d.cal[0].sem - 1); p.fdsVisto = Dono.Fds.chave(); const g0 = Dono.Fds.grid(d).filter(c => !c.rival); r.g0 = g0.map(c => c.grid);
  let res = d.C.pilotos.find(x => x.papel === 'teste'); if(!res){ const x = MP.mercadoPilotos(d).find(y => !MP.vagaPiloto(d, y, 'teste')); Dono.em(d, () => Chefe.assinar(x, { sal: 1, anos: 2, n1: false, papel: 'teste' }, 1)); res = d.C.pilotos.find(x => x.papel === 'teste'); }
  const sl0 = Chefe.superlicenca; Chefe.superlicenca = () => ({ ok: true, total: 40 }); r.prom = MP.promoverPiloto(d, res.id); const g1 = Dono.Fds.grid(d).filter(c => !c.rival); r.g1 = g1.map(c => c.grid); r.entrou = g1.some(c => c.nome === res.nome); Chefe.superlicenca = sl0;
  const rel = Dono.Div.correr(d); r.largou = rel.nossos.map(x => x.grid);
  /* renovação de quem já teve o carro vendido num pré-contrato */
  tit().forEach(x => { x.ate = p.ano; delete x._renovAno; }); d.pre = [{ nome: 'Fulano Novo', papel: 'titular', sal: 1, anos: 2 }]; p.caixaEntrada = []; p.sem = 41; MP.renovacoesPilotos();
  const ev = p.caixaEntrada.filter(e => e.tipo === 'renovaPiloto'); r.padroes = ev.filter(e => tit().some(x => x.nome === e.dados.nome)).map(e => e.padrao).sort().join(); r.avisa = ev.some(e => /Fulano Novo/.test(e.txt));
  const fica = ev.find(e => e.padrao === 'renovar'), sai = ev.find(e => e.padrao === 'sair' && tit().some(x => x.nome === e.dados.nome)); if(fica) Dono.Eventos.resolver(fica.id, 'renovar'); if(sai) r.nega = Dono.Eventos.resolver(sai.id, 'renovar'); r.vagas = MP.vagasTitular(d, d.C);
  return r; })()`);
ok(rv.entrou && rv.g0.slice().sort().join() === rv.g1.slice().sort().join() && rv.largou.every(x => x), 'trocar de piloto com o grid pronto não tira o lugar do carro: ' + rv.g0 + ' → ' + rv.g1 + ', largaram ' + rv.largou);
ok(rv.padroes === 'renovar,sair' && rv.avisa && /não renova/.test(rv.nega || '') && rv.vagas === 0, 'um pré-contrato de titular não cria um terceiro titular: ' + rv.padroes + ' · ' + rv.nega);
const rd = js(J3, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], r = {}; const R = Dono.Radar; const a = R.calc(); Dono.Fin.naDivisao(d, 'transferencias', 90e6, 'Venda'); Dono.Fin.naDivisao(d, 'rescisoes', -40e6, 'Rescisão'); Dono.Fin.naDivisao(d, 'desenvolvimento', -8e6, 'Pacote'); const b = R.calc(); r.a = Math.round(a.porSemana || 0); r.b = Math.round(b.porSemana || 0); return r; })()`);
ok(Math.abs(rd.a - rd.b) < 1, 'uma venda, uma rescisão ou um pacote não viram ritmo de caixa: ' + rd.a + ' = ' + rd.b);
const cr = js(J3, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], r = {}; p.caixaEntrada = []; p.crise = null; p.fim = null; p.fin.caixa = -3e7 - Math.max(0, d.C.caixa); Dono.Fin.checarCrise(); let e = Dono.Eventos.abertos().find(x => x.tipo === 'crise'); r.abriu = !!e; if(!e) return r; r.txt = JSON.stringify([e.txt, e.ops]);
  const of = e.dados.emprestimo; if(of){ const n = p.fin.emprestimos ? p.fin.emprestimos.length : 0, cx = p.fin.caixa; Dono.Eventos.resolver(e.id, 'emprestimo'); r.emp = Math.round(p.fin.caixa - cx) === of.principal; p.fin.caixa = cx; }
  else Dono.Eventos.resolver(e.id, 'manual');
  Dono.Fin.checarCrise(); e = Dono.Eventos.abertos().find(x => x.tipo === 'crise'); r.volta = !!e; if(e && e.ops.some(o => o.k === 'cortar')){ r.t = Dono.Eventos.resolver(e.id, 'cortar'); r.corte = d.politica.corte === p.ano; r.dev = d.politica.dev; } else r.corte = 'sem'; return r; })()`);
ok(cr.abriu && !/undefined|NaN/.test(cr.txt) && cr.emp !== false && cr.volta && cr.corte, 'a crise volta à mesa enquanto o buraco existir; o empréstimo é o do botão e o corte vale já: ' + cr.t);
const wz = js(J3, `(() => { const Pes = Dono.Pessoal, r = {}; r.cat = (Pes.realDaEquipe('f1', 'Caterham', 2014) || {}).nome; r.haas = (Pes.realDaEquipe('f1', 'Haas', 2026) || {}).nome; const x = Pes.reais().find(y => y.carreira.some(c => c[0] > 2000)); r.car = Pes.carreiraAte(x.carreira, 1999).every(c => c[0] <= 1999);
  const d = Dono.Div.ativas()[0]; return r; })()`);
ok(wz.cat && wz.haas && wz.car, 'a equipe comprada mantém o chefe real (' + wz.cat + ', ' + wz.haas + ') e a carreira não conta o futuro');
const nas = js(J, `(() => { const d = Dono.Div.ativas()[0]; const L = Dono.MP.mercadoPilotos(d); return { n: L.length, gb: L.filter(x => x.cc === 'GB').map(x => x.nome), us: L.filter(x => x.cc === 'US').length, zero: L.filter(x => !(x.pede > 0)).length }; })()`);
ok(nas.us > nas.n * .5 && nas.gb.length < nas.n * .2 && nas.zero === 0, 'os pilotos da NASCAR são americanos e ninguém pede zero: ' + nas.us + ' de ' + nas.n + ', ingleses ' + nas.gb.length);

console.log('\n' + (n - falhas) + ' de ' + n + ' verificações ok');
process.exitCode = falhas ? 1 : 0;
