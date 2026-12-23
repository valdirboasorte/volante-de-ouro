/* O rival do ano (assets/dono/rival.js), o registro do que deu, quem não largou, o caixa vivo nas
   decisões e os dilemas do grupo. Uso: node testes/dono-rival.js */
'use strict';
const D = require('./dono-base.js');
let n = 0, falhas = 0;
const ok = (c, t) => { n++; if(!c) falhas++; console.log((c ? '  ✓ ' : '  ✗ ') + t); };
const js = (J, codigo) => JSON.parse(J.run('JSON.stringify(' + codigo + ')'));
const RUIM = /undefined|NaN|\[object|null/;
/* responde o padrão de tudo, menos do que o teste quer ver */
const ATE = `((cond, menos) => { const p = Dono.p; let g = 0; while(!cond() && g++ < 60){ Dono.Eventos.abertos().filter(e => !menos || menos.indexOf(e.tipo) < 0).forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); if(p.fase === 'balanco' || p.fim) break; } })`;

console.log('O rival do ano');
const J = D.carregar({ seed: 52, ui: true });
D.campanha(J, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: 'stock', cc: 'BR', nome: 'Aurora Stock' });
const ab = js(J, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], r = {}; const ev = () => Dono.Eventos.abertos().find(e => e.tipo === 'rival'); ${ATE}(() => ev(), ['rival']);
  const e = ev(); r.abriu = !!e; if(!e) return r; r.round = d.C.temporada.round; r.txt = JSON.stringify([e.titulo, e.txt, e.ops]); r.ks = e.ops.map(o => o.k); r.padrao = e.padrao;
  const eu = Dono.em(d, () => Chefe.forca()), str = id => d.C.temporada.teams.find(t => t.id === id).str; r.forca = e.dados.L.map(c => [c.nivel, str(c.id) > eu]); r.unico = new Set(e.dados.L.map(c => c.id)).size === e.dados.L.length && !e.dados.L.some(c => c.id === 'EU');
  r.res = Dono.Eventos.resolver(e.id, 'igual'); r.rival = d.rival; r.repete = (() => { Dono.Rival.abrir(); return !!ev(); })(); r.des = Dono.desfechos(1)[0]; return r; })()`);
ok(ab.abriu && ab.round === 0 && !RUIM.test(ab.txt) && ab.ks.length >= 2 && ab.unico && ab.padrao === 'igual', 'a escolha abre antes da primeira corrida, sem repetir equipe: ' + ab.ks);
ok(ab.forca.every(([nv, mais]) => nv === 'igual' || mais === (nv === 'acima')), 'acima é mais forte e abaixo é mais fraca: ' + JSON.stringify(ab.forca));
ok(ab.rival && ab.rival.v === 0 && !ab.repete && ab.des && ab.des.txt === ab.res && ab.des.tit === 'O rival do ano', 'a escolha vale uma vez por ano e entra em "O que deu": ' + ab.res);

const an = js(J, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], r = { erros: [] }; const c0 = Dono.Rival.contar; let n = 0;
  Dono.Rival.contar = function(x, rel){ const a = [x.rival.v, x.rival.d]; c0(x, rel); n++; const b = [x.rival.v, x.rival.d], q = rel.rival, ds = b[0] - a[0] + b[1] - a[1];
    const certo = q.eu == null && q.ela == null ? 0 : q.ela == null || (q.eu != null && q.eu < q.ela) ? 1 : -1; if(q.res !== certo || ds !== Math.abs(certo)) r.erros.push(JSON.stringify(q)); };
  ${ATE}(() => Dono.Eventos.abertos().some(e => e.tipo === 'rivalMeio'), ['rivalMeio']);
  const e = Dono.Eventos.abertos().find(x => x.tipo === 'rivalMeio'); r.meio = !!e; r.round = d.C.temporada.round; r.total = d.C.temporada.calendar.length;
  if(e){ r.txt = JSON.stringify([e.titulo, e.txt, e.ops]); const cx = d.C.caixa + p.fin.caixa, rt = Dono.Decisoes.ritmoDe(d); r.t = Dono.Eventos.resolver(e.id, 'tirar'); r.gasto = Math.round(cx - d.C.caixa - p.fin.caixa) === e.dados.custo; r.ritmo = Dono.Decisoes.ritmoDe(d) - rt; }
  r.rep0 = Dono.p.rep.esportiva; let rep1 = null; const f0 = Dono.Rival.fechar; Dono.Rival.fechar = function(so){ const a = p.rep.esportiva, b = d.C.caixa, antes = d.rival.fim; f0(so); if(!antes && d.rival.fim) r.fechou = { de: a, para: p.rep.esportiva, cx: d.C.caixa - b, round: d.C.temporada.round }; };
  ${ATE}(() => p.fase === 'balanco'); r.rival = d.rival; r.n = n; r.soma = d.rival.v + d.rival.d + d.rival.ult.filter(x => !x).length; r.premio = Dono.Rival.premio(d, d.rival.nivel, d.rival.dobro); r.hist = (p.rivais || []).length;
  Dono.Rival.fechar = f0; f0(); r.hist2 = p.rivais.length; r.html = Dono.UI.rivalHTML(); return r; })()`);
ok(an.erros.length === 0 && an.n === an.total && an.soma === an.total, 'cada corrida conta uma vez, para quem chegou na frente: ' + an.rival.v + ' a ' + an.rival.d + ' em ' + an.total + ' ' + an.erros.join());
ok(!an.meio || (an.round >= Math.floor(an.total / 2) && !RUIM.test(an.txt) && an.gasto && an.ritmo === 4), 'na metade vem a provocação; tirar o engenheiro custa o que diz e dá ritmo: ' + (an.t || 'placar já decidido'));
ok(an.fechou && an.fechou.round === an.total && an.hist === 1 && an.hist2 === 1 && ['v', 'd', 'e'].includes(an.rival.fim), 'a última corrida fecha o duelo, uma vez só: ' + JSON.stringify(an.fechou));
const pr = js(J, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], r = {}; const R = Dono.Rival; ['v', 'd', 'e'].forEach(f => [false, true].forEach(dob => { p.rep.esportiva = 50; d.rival = { ano: p.ano, id: 'x', nome: 'Teste', nivel: 'igual', v: f === 'd' ? 2 : 5, d: f === 'v' ? 2 : 5, ult: [], dobro: dob }; const cx = d.C.caixa; R.fechar(d); r[f + (dob ? 2 : 1)] = [+(p.rep.esportiva - 50).toFixed(2), Math.round(d.C.caixa - cx)]; })); r.pr = R.premio(d, 'igual', false); return r; })()`);
ok(pr.v1[0] > 0 && pr.v2[0] > pr.v1[0] && pr.d1[0] < 0 && pr.d2[0] < pr.d1[0] && pr.e1[0] === 0 && pr.v1[1] === pr.pr.din && pr.v2[1] === pr.pr.din * 2 && pr.d1[1] === 0, 'ganhar paga, perder custa, empatar não muda, e a aposta dobrada dobra: ' + JSON.stringify(pr));
const sv = js(J, `(() => { const d = Dono.Div.ativas()[0]; const a = JSON.stringify([d.rival, Dono.p.rivais, Dono.p.desfechos]); Dono.salvar(); const id = Dono.p.id, antes = Dono.p; Dono.carregar(id); if(Dono.p === antes) return { igual: false, mesmo: true }; const e = Dono.Div.ativas()[0]; return { igual: a === JSON.stringify([e.rival, Dono.p.rivais, Dono.p.desfechos]), tem: !!e.rival }; })()`);
ok(sv.igual && sv.tem, 'o duelo e o registro sobrevivem a salvar e abrir' + (sv.mesmo ? ' (o arquivo não foi lido)' : ''));

console.log('\nO que deu');
const ds = js(J, `(() => { const p = Dono.p, r = {}; p.desfechos = []; for(let i = 0; i < 20; i++) Dono.desfecho('T' + i, 'op', 'txt ' + i); r.max = p.desfechos.length; r.pri = p.desfechos[0].tit; r.html = Dono.UI.desfechosHTML(); p.desfechos.forEach(x => x.sem -= 10); r.velho = Dono.desfechos(3).length; return r; })()`);
ok(ds.max === 12 && ds.pri === 'T19' && ds.velho === 0 && !RUIM.test(ds.html) && /txt 19/.test(ds.html), 'guarda os doze últimos, mostra os novos e esquece os antigos');

console.log('\nO caixa vivo');
const cx = js(J, `(() => { const p = Dono.p, X = Dono.Decisoes, d = Dono.Div.ativas()[0], r = {}; if(p.fase === 'balanco') Dono.Jogo.novoAno(); ${ATE}(() => p.fase === 'temporada' && d.C.temporada && d.C.temporada.round > 1); p.fin.caixa = 5e8; p.caixaEntrada = []; d.avisos = {}; d.politica.cobrir = false;
  const mes = X.mesDe(d); d.C.caixa = Math.round(mes * .7); X.caixa(); const e = Dono.Eventos.abertos().find(x => x.tipo === 'caixaDiv'); r.abriu = !!e; if(!e) return r; const t0 = e.txt; d.C.caixa = Math.round(mes * .4); X.refrescar(); r.mudou = e.txt !== t0 && e.status === 'aberto';
  d.C.caixa = Math.round(mes * 2); X.refrescar(); r.saiu = e.status === 'resolvido'; r.quieto = !Dono.desfechos(0).some(x => x.tit === e.titulo);
  d.avisos = {}; d.politica.cobrir = true; d.C.caixa = Math.round(mes * .7); X.caixa(); r.semPergunta = !Dono.Eventos.abertos().some(x => x.tipo === 'caixaDiv'); d.politica.cobrir = false; return r; })()`);
ok(cx.abriu && cx.mudou && cx.saiu && cx.quieto && cx.semPergunta, 'o texto acompanha o caixa, a decisão sai quando o dinheiro volta e quem cobre sozinho não é perguntado: ' + JSON.stringify(cx));
const rd = js(J, `(() => { const p = Dono.p, r = {}; const L = []; const D2 = Dono.Radar; for(let s = p.sem; s < 50 && p.fase === 'temporada'; s++){ const c = D2.calc(); if(c.semanas != null && c.caixa > 0 && (c.plano || c.semanas > c.restam)) L.push(p.sem); Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); } r.L = L; return r; })()`);
ok(rd.L.length === 0, 'o radar não anuncia caixa zerado contra o próprio plano do ano: ' + rd.L.join());

console.log('\nOs dilemas do grupo');
const gr = js(J, `(() => { const p = Dono.p, X = Dono.Decisoes, r = { seq: [] }; ${ATE}(() => p.fase === 'balanco'); if(p.fase === 'balanco') Dono.Jogo.novoAno(); p.fin.caixa = 5e9; const cat = Dono.Div.categorias(p.ano, 'US').find(c => c.sk === 'indy' && c.topo); Dono.Div.criar({ modo: 'fundar', sk: 'indy', cat: cat.cat, ano: p.ano, nome: 'Aurora Indy' }); ${ATE}(() => p.fase === 'temporada'); r.divs = Dono.Div.ativas().filter(d => d.C.temporada).length;
  p.grupoUsados = []; const sem = p.sem; for(let i = 0; i < 12; i++){ p.grupoMes = null; p.caixaEntrada = []; p.sem = 5 + i * 3; X.grupo(); const e = Dono.Eventos.abertos().find(x => x.tipo === 'grupo'); if(e){ r.seq.push(e.dados.k); if(/undefined|NaN/.test(JSON.stringify([e.txt, e.ops]))) r.ruim = e.dados.k; } } p.sem = sem; p.caixaEntrada = []; r.tipos = new Set(r.seq).size; return r; })()`);
ok(gr.seq.length >= 8 && !gr.ruim && gr.tipos >= 4 && gr.seq.every((k, i) => !i || k !== gr.seq[i - 1]), 'os dilemas variam e nunca repetem em seguida (' + gr.divs + ' divisões): ' + gr.seq);

console.log('\nQuem não largou');
const J2 = D.carregar({ seed: 33, ui: true });
D.campanha(J2, { tipo: 'privada', historia: 'milionario', ano: 1988, sk: 'f1', cc: 'FR', nome: 'Aurora F1' });
const nl = js(J2, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], r = { fora: 0, sumiu: [], ruim: [] }; const c0 = Dono.Div.correr; Dono.Div.correr = function(x){ const tit = Dono.em(x, () => Chefe.titulares().filter(y => !(y.lesao > 0)).map(y => y.nome)); const rel = c0.apply(Dono.Div, arguments); if(!rel) return rel;
    const vistos = rel.nossos.map(y => y.nome).concat((rel.fora || []).map(y => y.nome)); r.fora += (rel.fora || []).length; (rel.fora || []).forEach(y => { if(!y.nome || RUIM.test(JSON.stringify(y.motivo || y.st || 'x'))) r.ruim.push(JSON.stringify(y)); }); if(vistos.length < Math.min(2, tit.length)) r.sumiu.push(rel.gp + ': ' + vistos); return rel; };
  const RUIM = /undefined|NaN/; ${ATE}(() => p.fase === 'balanco'); r.n = d.C.temporada ? d.C.temporada.round : 16; return r; })()`);
ok(nl.sumiu.length === 0 && nl.ruim.length === 0, 'todo titular aparece no relatório, largando ou não (' + nl.fora + ' vezes fora do grid): ' + nl.sumiu.concat(nl.ruim).join('; '));

console.log('\n' + (n - falhas) + ' de ' + n + ' verificações ok');
process.exitCode = falhas ? 1 : 0;
