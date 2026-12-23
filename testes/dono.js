/* O Modo Proprietário, de ponta a ponta, no Node:
   criação (tipos, histórias, categorias, épocas, compra e participação), regras de
   entrada, patrocínio (biblioteca, época, compromisso da história, negociação,
   contrato, exclusividade, pintura, fim de contrato), pessoas (disponibilidade
   histórica, contratação, demissão), economia (diário reconciliado, transferências
   internas, empréstimo, obras, crise e falência), corridas (determinismo e coerência
   dos relatórios), saves (compressão, carregar igual, várias campanhas, ponto de
   restauração) e as páginas da interface.
   Uso: node testes/dono.js   Não modifica arquivos nem saves do navegador. */
'use strict';
const D = require('./dono-base');
let falhas = 0, n = 0;
const ok = (c, m) => { n++; if(!c){ falhas++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };
const js = (J, code) => JSON.parse(J.run('JSON.stringify(' + code + ')'));

const J = D.carregar({ seed: 11 });

/* ═══ 1. criação ═══ */
console.log('Criação');
D.campanha(J, { tipo: 'garagem', historia: 'milionario', ano: 2026, sk: 'stock', cc: 'BR', nome: 'Aurora Racing' });
let p = js(J, '({ caixa: Dono.p.fin.caixa, divs: Dono.p.divs.length, cat: Dono.p.divs[0].cat, divCaixa: Dono.p.divs[0].C.caixa, chefe: Dono.Pessoal.chefeDe(Dono.p.divs[0]) && Dono.Pessoal.chefeDe(Dono.p.divs[0]).nome, patro: Dono.p.divs[0].C.patro.length, dir: Dono.p.divs[0].C.dir, cor: Dono.p.divs[0].C.eq.cor, rep: Dono.p.rep })');
ok(p.divs === 1 && p.cat === 'Stock Car', 'equipe de garagem brasileira na Stock Car em 2026');
ok(p.divCaixa > 0 && p.caixa > 0, 'o orçamento da divisão saiu da holding por transferência registrada');
ok(p.chefe && p.patro === 0 && p.dir === null, 'a divisão tem chefe (interino), nenhum patrocinador inventado e nenhum conselho: o dono é a organização');
ok(p.cor === '#0a3d91', 'a divisão corre com as cores da organização');
const req = js(J, `(() => { const c = Dono.Div.categorias(2026, 'BR').find(x => x.sk === 'f1' && x.topo); return Dono.Div.requisitos('f1', c.cat, 2026, 'BR', 'fundar'); })()`);
ok(!req.ok && req.motivos.length && req.taxa > 0, 'a garagem não entra na F1: a inscrição e a reputação não fecham (' + req.motivos.length + ' motivos)');
const cats = js(J, `Dono.Div.categorias(1985, 'GB').map(c => c.sk + ':' + c.cat)`);
ok(cats.some(c => c.startsWith('f1:')) && !cats.some(c => c.startsWith('fe:')) && !cats.some(c => c.startsWith('stock:')) === false, 'as categorias seguem a época: em 1985 há F1, não há Fórmula E (' + cats.length + ' categorias)');
ok(!cats.some(c => c.startsWith('fe:')), 'nenhuma Fórmula E em 1985');

const J2 = D.carregar({ seed: 12 });
D.campanha(J2, { tipo: 'fabricante', historia: 'bilionario', ano: 2026, sk: 'f1', cc: 'DE', nome: 'Kessler Motoren' });
p = js(J2, '({ cat: Dono.p.divs[0].cat, motor: Dono.p.divs[0].C.motor, ind: !!Dono.p.ind, dir: Object.values(Dono.p.pessoas).filter(x => !x.div).length, caixa: Dono.Fin.caixaTotal() })');
ok(p.cat === 'Fórmula 1' && p.motor.proprio, 'grande fabricante na F1 com motor próprio');
ok(p.ind && p.dir === 8, 'a fabricante vem com fábrica de carros de rua e a diretoria inteira');
const J3 = D.carregar({ seed: 13 });
const venda = js(J3, `Dono.Div.aVenda('indy', 2010)`);
ok(venda.length > 0 && venda.every(t => t.preco > 0), 'equipes reais da IndyCar 2010 à venda, com preço (' + venda.length + ')');
D.campanha(J3, { tipo: 'grupo', historia: 'herdeiro', ano: 2010, cc: 'US', nome: 'Liberty Hill Group', entrada: { modo: 'comprar', sk: 'indy', idx: venda[0].idx, preco: venda[0].preco, nome: venda[0].nome } });
p = js(J3, '({ nome: Dono.p.divs[0].nome, real: Dono.p.divs[0].real, pil: Dono.p.divs[0].C.pilotos.filter(x => x.papel === "titular").map(x => x.nome), compra: Dono.Fin.doAno(2010).capital.compra })');
ok(p.real === venda[0].nome && p.pil.length >= 1, 'compra da ' + p.nome + ': vem com os pilotos reais (' + p.pil.join(', ') + ')');
ok(p.compra === -venda[0].preco, 'a compra sai da holding como movimento de capital, não como despesa');
const J4 = D.carregar({ seed: 14 });
const v4 = js(J4, `Dono.Div.aVenda('f1', 2005)`);
D.campanha(J4, { tipo: 'empresa', historia: 'expiloto', ano: 2005, cc: 'IT', nome: 'Rosso Capitale', entrada: { modo: 'investidor', sk: 'f1', idx: v4[0].idx, preco: v4[0].preco, nome: v4[0].nome, pct: 15 } });
p = js(J4, '({ divs: Dono.p.divs.length, part: Dono.p.participacoes })');
ok(p.divs === 0 && p.part.length === 1 && p.part[0].pct === 15, 'entrar como investidor: 15% da ' + v4[0].nome + ' em 2005, sem divisão própria');
D.ano(J4);
p = js(J4, '({ div: Dono.p.participacoes[0].ultimoDiv, hist: Dono.p.historia.length })');
ok(p.div > 0 && p.hist === 1, 'a participação paga dividendos no fim do ano');

/* ═══ 2. patrocínio ═══ */
console.log('Patrocínio');
const m = js(J, `(() => { const P = Dono.Patro; const t = P.marcas();
  const br = t.filter(x => x.cc === 'BR').length, banc = t.filter(x => x.setor === 'financas').length;
  const div = Dono.p.divs[0];
  return { total: t.length, br, banc,
    tabaco: Dono.Patro.existe(P.marca('marlboro'), 2010), tabaco85: Dono.Patro.existe(P.marca('marlboro'), 1985),
    nubank90: Dono.Patro.existe(P.marca('nubank'), 1990),
    petronasMerc: (() => { const C0 = Dono.p.ano; Dono.p.ano = 2015; const s = P.situacao(P.marca('petronas'), { sk: 'f1', id: 'x' }); Dono.p.ano = C0; return s; })(),
    petronasStock: P.situacao(P.marca('petronas'), div).ok };
})()`);
ok(m.total >= 250, m.total + ' marcas reais no banco');
ok(m.br >= 45 && m.banc >= 20, m.br + ' brasileiras e ' + m.banc + ' de bancos e finanças');
ok(!m.tabaco && m.tabaco85 && !m.nubank90, 'a época vale: cigarro só até 2006, Nubank só depois de fundado');
ok(!m.petronasMerc.ok && /Mercedes/.test(m.petronasMerc.motivo), 'em 2015 a Petronas está com a Mercedes na F1 (história): indisponível');
ok(m.petronasStock, 'na Stock Car a mesma Petronas pode negociar');
const af = js(J, `(() => { const div = Dono.p.divs[0], P = Dono.Patro; return { br: P.atratividade(P.marca('ipiranga'), div), de: P.atratividade(P.marca('liquimoly'), div) }; })()`);
ok(af.br > af.de, 'uma equipe brasileira na Stock Car atrai mais uma marca brasileira regional (' + af.br.toFixed(2) + ') que uma alemã regional (' + af.de.toFixed(2) + ')');
const neg = js(J, `(() => { const P = Dono.Patro, div = Dono.p.divs[0];
  Dono.p.ofertas = []; const g = Dono.rnd('t'); const of = P.montarOferta(P.marca('ipiranga'), div, 1.1, g, P.espacosLivres(div)); Dono.p.ofertas.push(of);
  const v0 = of.valor, a0 = of.anos; const r1 = P.negociar(of.id, 'longo'); const ainda = Dono.p.ofertas.find(x => x.id === of.id);
  return { v0, a0, r1, ainda: !!ainda, anos: ainda ? ainda.anos : null, espaco: of.espaco };
})()`);
ok(neg.r1.ok ? neg.anos === Math.min(5, neg.a0 + 2) : true, 'pedir contrato mais longo muda a duração quando a marca aceita (' + neg.r1.t + ')');
const ac = js(J, `(() => { const P = Dono.Patro, div = Dono.p.divs[0];
  let of = Dono.p.ofertas[0]; if(!of){ of = P.montarOferta(P.marca('ipiranga'), div, 1.1, Dono.rnd('t2'), P.espacosLivres(div)); Dono.p.ofertas.push(of); }
  const r = P.aceitar(of.id); const svg = Dono.Pintura.daDivisao(div);
  /* exclusividade: outra marca de combustível não entra */
  const g = Dono.rnd('t3'); const of2 = P.montarOferta(P.marca('vibra'), div, 1.1, g, P.espacosLivres(div)); Dono.p.ofertas.push(of2);
  const r2 = P.aceitar(of2.id);
  Dono.p.config.semConflito.combustivel = true;
  const r3 = P.aceitar(of2.id);
  Dono.p.config.semConflito.combustivel = false;
  return { r, svg: svg.indexOf('IPIRANGA') >= 0, r2, r3, n: P.ativos(div).length };
})()`);
ok(ac.r.ok && ac.svg, 'contrato aceito e a marca aparece escrita na pintura do carro');
/* os quatro desenhos: cada espaço comporta um nome de marca inteiro e cada carro tem os próprios ids (vários carros na mesma página) */
const pin = js(J, `(() => { const P = Dono.Pintura, falhas = [];
  [['formula', 2026], ['formula', 1957], ['turismo', 2026], ['prototipo', 2026]].forEach(([t, a]) => { const d = P.tipoDesenho(t, a);
    Object.keys(P.LUGAR[d]).forEach(k => { const svg = P.svg({ tipo: t, ano: a, cores: { p: '#0a3d91', s: '#f0c12e' }, contratos: [{ espaco: k, nome: 'Ipiranga' }] }); if(svg.indexOf('>IPIRANGA<') < 0) falhas.push(d + '.' + k); }); });
  const id = svg => (svg.match(/id="([^"]+)"/) || [])[1]; const a = id(P.svg({ tipo: 'turismo' })), b = id(P.svg({ tipo: 'turismo' }));
  return { falhas, ids: a && b && a !== b }; })()`);
ok(!pin.falhas.length && pin.ids, 'nos quatro carros cada espaço cabe um nome de marca inteiro, e cada desenho tem ids próprios' + (pin.falhas.length ? ': ' + pin.falhas.join(', ') : ''));
ok(!ac.r2.ok && /exclusividade/i.test(ac.r2.t), 'duas marcas de combustível não dividem a equipe: ' + ac.r2.t);
ok(ac.r3.ok, 'desligada a regra de exclusividade, a segunda marca entra');
const pag = js(J, `(() => { const div = Dono.p.divs[0]; const a = Dono.Fin.doAno(Dono.p.ano, div.id).receita.patrocinio || 0;
  Dono.Patro.mes(Dono.mesDaSemana(Dono.p.ano, Dono.p.sem)); return { antes: a, depois: Dono.Fin.doAno(Dono.p.ano, div.id).receita.patrocinio || 0, mensal: Dono.Patro.ativos(div).reduce((s, c) => s + Math.round(c.valor / 12), 0) }; })()`);
ok(Math.abs(pag.depois - pag.antes - pag.mensal) < 2, 'a parcela mensal dos contratos entra no livro da divisão como patrocínio');
const enc = js(J, `(() => { const P = Dono.Patro, div = Dono.p.divs[0]; const c = P.ativos(div)[0]; const multa = P.multaRescisao(c); const cx = div.C.caixa; P.encerrar(c.id);
  return { saiu: !P.ativos(div).some(x => x.id === c.id), multa, pagou: Math.round(cx - div.C.caixa), svg: Dono.Pintura.daDivisao(div).indexOf(P.marca(c.marca).nome.toUpperCase()) < 0 }; })()`);
ok(enc.saiu && enc.pagou === enc.multa && enc.svg, 'encerrar o contrato paga a multa (' + enc.multa + ') e tira a marca do carro');
const fim = js(J, `(() => { const P = Dono.Patro, div = Dono.p.divs[0]; const c = P.ativos(div)[0]; if(!c) return null; c.fim = Dono.p.ano - 1; c.sat = 90; const ano = Dono.p.ano; P.inverno();
  return { status: c.status, renov: (Dono.p.ofertas || []).some(o => o.renovacao && o.marca === c.marca), svg: Dono.Pintura.daDivisao(div).indexOf(P.marca(c.marca).nome.toUpperCase()) < 0 }; })()`);
ok(fim && fim.status === 'encerrado' && fim.svg, 'contrato vencido sai do carro sozinho');
ok(fim && fim.renov, 'marca satisfeita manda proposta de renovação');
const bib = js(J, `(() => { const P = Dono.Patro; return { jp: P.marcas().filter(x => x.cc === 'JP').length, luxo: P.marcas().filter(x => x.setor === 'luxo').map(x => x.nome).length, hist: P.marcas().filter(x => x.hist.length).length, fontes: P.marcas().every(x => x.w && P.url(x).startsWith('http')) }; })()`);
ok(bib.jp > 10 && bib.luxo >= 7 && bib.hist > 90 && bib.fontes, 'biblioteca filtrável por país e setor, ' + bib.hist + ' marcas com histórico documentado, todas com fonte');

/* ═══ 3. pessoas ═══ */
console.log('Pessoas');
const pes = js(J, `(() => { const Pes = Dono.Pessoal; const R = Pes.reais(); const r = id => R.find(x => x.ref === id);
  return { wolff90: Pes.disponivelReal(r('wolff'), 1990), wolff20: Pes.disponivelReal(r('wolff'), 2020), enzo90: Pes.disponivelReal(r('eferrari'), 1990),
    brawn00: Pes.empregoReal(r('brawn'), 2000), horner26: Pes.empregoReal(r('horner'), 2026), n: R.length };
})()`);
ok(pes.n >= 60, pes.n + ' chefes e dirigentes reais no banco');
ok(!pes.wolff90 && pes.wolff20, 'Toto Wolff não está no mercado de 1990; em 2020 está');
ok(!pes.enzo90, 'Enzo Ferrari não aparece depois de morrer (1988)');
ok(pes.brawn00 && pes.brawn00[3] === 'Ferrari' && !pes.horner26, 'em 2000 Ross Brawn está empregado na Ferrari (rescisão); em 2026 Horner está livre');
const contr = js(J, `(() => { const Pes = Dono.Pessoal, div = Dono.p.divs[0]; let r = null, tent = 0;
  for(const c of Pes.mercado('chefe', div)){ tent++; for(const m of [1, 1.3, 1.6]){ r = Pes.contratar(c, { sal: m, anos: 2 }, div); if(r.ok) break; } if(r && r.ok) break; }
  const tp = Pes.chefeDe(div);
  const dup = Pes.contratar(Object.assign({}, Pes.mercado('cfo')[0]), { sal: 1.6, anos: 2 }, null);
  return { ok: !!(r && r.ok), nome: tp && tp.nome, cnome: Dono.em(div, C => C.chefe.nome), tent, prob: Dono.verificar() };
})()`);
ok(contr.ok && contr.nome === contr.cnome, 'chefe de equipe contratado, e o motor do chefe passa a usar o nome dele (' + contr.nome + ')');
ok(!contr.prob.length, 'nenhuma pessoa duplicada');
const dem = js(J, `(() => { const Pes = Dono.Pessoal, div = Dono.p.divs[0]; const tp = Pes.chefeDe(div); const m = Pes.multa(tp); const cx = div.C.caixa; Pes.demitir(tp.id); const novo = Pes.chefeDe(div); return { m, pagou: Math.round(cx - div.C.caixa), vago: !!novo && novo.interino && novo.id !== tp.id }; })()`);
ok(dem.vago && Math.abs(dem.pagou - dem.m) <= 1, 'demitir paga a rescisão (' + dem.m + ') e um interino assume até o dono contratar');
const pil = js(J, `(() => { const div = Dono.p.divs[0]; return Dono.em(div, C => { const ant = new Set(C.pilotos.map(x => x.nome)); const merc = (C.inv && C.inv.mercado) || []; let r = null;
  for(const x of merc){ r = Chefe.negociar(x, { sal: 1.3, anos: 2, n1: false, papel: 'teste' }); if(r.ok) return { ok: true, nome: x.nome, real: x.real }; } return { ok: false, n: merc.length }; }); })()`);
ok(pil.ok, 'contratar um piloto real do mercado da época (' + pil.nome + ')');
const reserv = js(J2, `(() => { const p = Dono.p; const nomes = p.divs[0].C.pilotos.map(x => x.nome); const res = Dono.em(p.divs[0], () => Chefe.reservados()); return { ok: nomes.every(nm => res.has(nm)) }; })()`);
ok(reserv.ok, 'pilotos da divisão ficam reservados no motor do chefe');

/* ═══ 4. economia e corridas ═══ */
console.log('Economia e corridas');
const J5 = D.carregar({ seed: 21 });
D.campanha(J5, { tipo: 'privada', historia: 'milionario', ano: 2024, sk: 'indy', cc: 'US', nome: 'Lone Star Racing', semente: 555 });
const a1 = D.ano(J5, 'patrocinio');
const ec = js(J5, `(() => { const p = Dono.p, F = Dono.Fin;
  /* o diário reconcilia: tudo que entrou e saiu da divisão está no diário */
  const soma = div => Object.keys(p.fin.anual).reduce((s, a) => s + Object.keys(p.fin.anual[a]).filter(k => k.startsWith(div + '|')).reduce((t, k) => t + p.fin.anual[a][k], 0), 0);
  const d = p.divs[0];
  const hold = soma('grupo');
  const a = F.doAno(2024);
  return { div: Math.round(soma(d.id)), caixaDiv: Math.round(d.C.caixa), hold: Math.round(hold), caixaHold: Math.round(p.fin.caixa), interno: a.interno, rec: a.tr, desp: a.td,
    patro: a.receita.patrocinio || 0, sal: a.despesa.salarios || 0, ano: p.ano, fase: p.fase, prob: Dono.verificar() };
})()`);
ok(Math.abs(ec.div - ec.caixaDiv) <= 2, 'o diário da divisão fecha com o caixa dela (' + ec.div + ' = ' + ec.caixaDiv + ')');
ok(Math.abs(ec.hold - ec.caixaHold) <= 2, 'o diário da holding fecha com o caixa dela');
ok(Math.abs((ec.interno.grupo || 0) + (ec.interno.repasse || 0)) <= 2, 'transferências internas se anulam no consolidado');
ok(ec.patro > 0 && ec.sal < 0, 'patrocínios recebidos e salários pagos no ano');
ok(ec.ano === 2025 && ec.fase === 'inverno' && !ec.prob.length, 'o ano fechou, virou e o estado está íntegro');
ok(a1.balanco && a1.balanco.divs.length === 1 && a1.balanco.divs[0].pos > 0, 'balanço do ano com a posição da divisão (' + a1.balanco.divs[0].pos + 'º)');
const rel = js(J5, `(() => { const d = Dono.p.divs[0]; const h = d.C.hist[d.C.hist.length - 1]; const arq = d.arquivo[d.arquivo.length - 1];
  const pts = arq.relat.reduce((s, r) => s + r.nossos.reduce((t, x) => t + x.pts, 0), 0); const vit = arq.relat.filter(r => r.nossos.some(x => x.pos === 1)).length; return { pts, histPts: h.pts, vit, histV: h.v, n: arq.relat.length }; })()`);
ok(rel.pts === rel.histPts && rel.vit === rel.histV, 'os relatórios das ' + rel.n + ' corridas somam os mesmos pontos e vitórias da classificação');
/* determinismo: a mesma campanha, do mesmo ponto, dá o mesmo ano */
const save = J5.run('JSON.stringify(Dono.p)');
const corrA = js(J5, `(() => { Dono.Div.ativas().forEach(d => { d.politica.autonomia = 'total'; }); let g = 0; while(Dono.p.fase === 'inverno' && g++ < 20) Dono.Jogo.semana(); g = 0; while(Dono.p.sem < 30 && g++ < 40) Dono.Jogo.semana(); return Dono.p.divs[0].relat.map(r => r.nossos.map(x => x.pos + ':' + x.pts).join(',')).join('|'); })()`);
J5.ctx.__s = save;
J5.run('Dono.p = Dono.migrar(JSON.parse(__s))');
const corrB = js(J5, `(() => { Dono.Div.ativas().forEach(d => { d.politica.autonomia = 'total'; }); let g = 0; while(Dono.p.fase === 'inverno' && g++ < 20) Dono.Jogo.semana(); g = 0; while(Dono.p.sem < 30 && g++ < 40) Dono.Jogo.semana(); return Dono.p.divs[0].relat.map(r => r.nossos.map(x => x.pos + ':' + x.pts).join(',')).join('|'); })()`);
ok(corrA === corrB && corrA.length > 10, 'corridas determinísticas: o mesmo save, as mesmas decisões, os mesmos resultados');
const emp = js(J5, `(() => { const F = Dono.Fin; const of = F.ofertasEmprestimo()[0]; if(!of) return null; const c0 = Dono.p.fin.caixa; F.tomar(of); const c1 = Dono.p.fin.caixa; F.pagarDividas(); const d = Dono.p.fin.dividas[0];
  return { entrou: Math.round(c1 - c0), principal: of.principal, saldo: d.saldo < of.principal, rest: d.restam === of.meses - 1, juros: (F.doAno(Dono.p.ano).despesa.juros || 0) < 0 }; })()`);
ok(emp && emp.entrou === emp.principal && emp.saldo && emp.rest && emp.juros, 'empréstimo: o dinheiro entra, a parcela paga juros (despesa) e amortiza');
const obra = js(J5, `(() => { const E = Dono.Eng; Dono.p.fin.caixa += 1e8; const nv = E.nivel('testes'); const r = E.construir('testes'); const o = Dono.p.obras[0]; let g = 0; while(E.nivel('testes') === nv && g++ < 80){ if(Dono.p.fase === 'balanco') Dono.Jogo.novoAno(); else Dono.Jogo.semana(); } return { r: r.ok, nv0: nv, nv1: E.nivel('testes'), g, sem: E.semanas('testes', nv + 1) }; })()`);
ok(obra.r && obra.nv1 === obra.nv0 + 1 && obra.g >= obra.sem - 1, 'obra do centro de testes começa e fica pronta depois das ' + obra.sem + ' semanas de obra');
const exp = js(J5, `(() => { const p = Dono.p; while(p.fase !== 'inverno'){ if(p.fase === 'balanco') Dono.Jogo.novoAno(); else Dono.Jogo.semana(); }
  p.fin.caixa += 5e8; p.rep.empresarial = 60; p.rep.tecnica = 50;
  const cat = Dono.Div.categorias(p.ano, 'US').find(c => c.sk === 'nascar' && c.topo).cat;
  const r = Dono.Jogo.abrirDivisao({ sk: 'nascar', cat }); return { r: r.ok, t: r.t, n: Dono.Div.ativas().length, nomes: Dono.Div.ativas().map(d => d.nome) }; })()`);
ok(exp.r && exp.n === 2, 'expansão: abre a divisão da NASCAR (' + exp.nomes.join(' + ') + ')');
const vend = js(J5, `(() => { const d = Dono.Div.ativas()[1]; const c0 = Dono.p.fin.caixa; const v = Dono.Fin.valorDivisao(d).total; Dono.Div.vender(d, Math.round(v), 'Teste Group'); return { st: d.status, n: Dono.Div.ativas().length, entrou: Dono.p.fin.caixa - c0 > 0 }; })()`);
ok(vend.st === 'vendida' && vend.n === 1 && vend.entrou, 'vender a divisão: sai do grupo e o dinheiro entra na holding');
/* crise e falência: sem dinheiro, sem crédito, o buraco maior que a organização */
const J6 = D.carregar({ seed: 31 });
D.campanha(J6, { tipo: 'garagem', historia: 'desconhecido', ano: 2026, sk: 'stock', cc: 'BR', nome: 'Garagem Quebrada', base: true });
const cr = js(J6, `(() => { const p = Dono.p; p.fin.caixa = -Math.abs(Dono.Fin.valorEmpresa().total) * 3 - 5e6; p.fin.cobertura = false; Dono.Fin.checarCrise(); const crise = !!p.crise;
  let g = 0; while(!p.fim && g++ < 40){ p.sem++; if(p.sem > 52){ p.sem = 1; p.ano++; } Dono.Fin.checarCrise(); }
  return { crise, fim: p.fim, g }; })()`);
ok(cr.crise && cr.fim && cr.fim.motivo === 'falencia', 'caixa muito negativo abre uma crise com prazo; o prazo acaba e a falência chega (' + cr.g + ' semanas)');
const J7 = D.carregar({ seed: 32 });
D.campanha(J7, { tipo: 'privada', historia: 'milionario', ano: 2026, sk: 'stock', cc: 'BR', nome: 'Acordo Racing' });
const cr2 = js(J7, `(() => { const p = Dono.p; const ve = Dono.Fin.valorEmpresa(); const v = ve.total - ve.caixa; p.fin.caixa = -v * .2 - Dono.Fin.caixaDivisoes(); p.fin.cobertura = false; Dono.Fin.checarCrise(); let g = 0; while(p.crise && g++ < 40){ p.sem++; Dono.Fin.checarCrise(); } return { fim: p.fim, part: p.dono.part, caixa: Dono.Fin.caixaTotal() > 0 }; })()`);
ok(!cr2.fim && cr2.part < 100 && cr2.caixa, 'buraco menor que a organização: os credores fazem acordo e um fundo entra no capital (o dono fica com ' + cr2.part + '%)');

/* ═══ 5. saves ═══ */
console.log('Saves');
const sv = js(J5, `(() => { Dono.salvar(); const id = Dono.p.id; const antes = JSON.stringify(Dono.p); const r = Dono.carregar(id); const depois = JSON.stringify(Dono.p);
  const raw = Dono.ls.get(Dono.chave(id)); return { ok: r.ok, igual: antes.replace(/"salvo":\\d+/, '') === depois.replace(/"salvo":\\d+/, ''), tam: raw.length, json: antes.length, idx: Dono.indice().lista.length }; })()`);
ok(sv.ok && sv.igual, 'salvar e carregar devolvem a mesma campanha');
ok(sv.tam < sv.json * .3, 'o save vai comprimido: ' + Math.round(sv.json / 1024) + ' KB viram ' + Math.round(sv.tam / 1024) + ' KB');
const multi = js(J5, `(() => { const a = Dono.p; Dono.salvar(); const idA = a.id; const nomeA = a.org.nome;
  const b = Dono.Jogo.criar({ id: 'segunda', semente: 9, tipo: 'garagem', historia: 'media', ano: 1995, org: { nome: 'Segunda Org', comercial: 'Segunda', abrev: 'SEG', cc: 'GB', cidade: 'Londres', cores: { p: '#0b6136', s: '#ffffff' }, logo: { forma: 'circulo', simbolo: 'nenhum' }, filosofia: 'formar' }, dono: { nome: 'B', cc: 'GB' }, entrada: { modo: 'fundar', sk: 'f1', cat: Dono.Div.categorias(1995, 'GB').find(c => c.sk === 'f1' && !c.topo).cat } });
  Dono.salvar(); const rA = Dono.carregar(idA); const okA = Dono.p.org.nome === nomeA; const rB = Dono.carregar('segunda'); const okB = Dono.p.org.nome === 'Segunda Org' && Dono.p.ano === 1995;
  return { okA, okB, n: Dono.indice().lista.length };
})()`);
ok(multi.okA && multi.okB && multi.n >= 2, 'duas campanhas lado a lado, sem uma mexer na outra');
const rest = js(J5, `(() => { Dono.carregar('segunda'); Dono.salvar({ restauracao: true }); const id = Dono.p.id; const ano = Dono.p.ano;
  Dono.ls.set(Dono.chave(id), 'VDOP1:{"v":1,"ck":1,"n":5}\\nlixo'); const r = Dono.carregar(id); return { ok: r.ok, origem: r.origem, ano: Dono.p.ano === ano }; })()`);
ok(rest.ok && rest.origem === 'restauracao' && rest.ano, 'save principal estragado: a campanha abre pelo ponto de restauração');
const lz = js(J5, `(() => { let falhas = 0; for(let k = 0; k < 200; k++){ let s = ''; const n = (k * 37) % 900; for(let i = 0; i < n; i++) s += String.fromCharCode((i * 7 + k * 13) % (k % 3 ? 300 : 60000)); if(Dono.LZ.descomprimir(Dono.LZ.comprimir(s)) !== s) falhas++; } return falhas; })()`);
ok(lz === 0, 'a compressão devolve exatamente o texto em 200 casos');
const modos = js(J5, `({ save: Dono.ls.get('vdo_save'), chefe: Dono.ls.get('vdo_chefe') })`);
ok(modos.save === null && modos.chefe === null, 'os saves dos modos piloto e chefe não são tocados');

/* ═══ 6. a interface (DOM falso) ═══ */
console.log('Interface');
const J8 = D.carregar({ seed: 41, ui: true });
D.campanha(J8, { tipo: 'montadora', historia: 'herdeiro', ano: 2015, sk: 'fe', cc: 'IN', nome: 'Bharat Motors', segmento: 'eletrico' });
D.ano(J8, 'patrocinio');
const ui = js(J8, `(() => { const out = {}; const d = Dono.p.divs[0];
  [['visao'], ['organizacao'], ['divisoes'], ['divisoes', d.id], ['pessoal'], ['pessoal', { cargo: 'ceo' }], ['pilotos'], ['patrocinio', { v: 'mesa' }], ['patrocinio', { v: 'contratos' }], ['patrocinio', { v: 'biblioteca' }], ['patrocinio', { v: 'pintura' }], ['patrocinio', { v: 'regras' }], ['patrocinio', { v: 'marca', id: 'mahindra' }], ['financas'], ['engenharia'], ['infra'], ['mercado'], ['expansao'], ['calendario'], ['resultados'], ['historia']]
    .forEach(([k, a]) => { try { const r = Dono.UI.PAGINAS[k](a); out[k + (a ? '+' : '')] = !!(r && r.html && r.html.length > 50); } catch(e){ out[k] = 'erro: ' + e.message; } });
  return out; })()`);
ok(Object.values(ui).every(v => v === true), '21 vistas das 14 áreas montam sem erro: ' + Object.keys(ui).filter(k => ui[k] !== true).join(', '));
const sel = js(J8, `Dono.Div.categorias(2015, 'IN').filter(c => c.sk === 'fe').length`);
ok(sel >= 1, 'Fórmula E disponível em 2015');

/* encerrar a carreira: o fim fica no save, o índice marca e as decisões se fecham */
const fimCarreira = js(J8, `(() => { const id = Dono.p.id; const gravou = Dono.Jogo.encerrar(); const x = Dono.indice().lista.find(y => y.id === id);
  const r = Dono.carregar(id); const html = Dono.UI.PAGINAS.organizacao().html;
  return { gravou, abriu: r.ok, fim: Dono.p.fim && Dono.p.fim.motivo, marcado: !!(x && x.fim), salvaDepois: Dono.salvar(), semEncerrar: html.indexOf('Encerrar a carreira') < 0, novaOrg: html.indexOf('Nova organização') >= 0 }; })()`);
ok(fimCarreira.gravou && fimCarreira.abriu && fimCarreira.fim === 'aposentadoria' && fimCarreira.marcado && fimCarreira.salvaDepois === false && fimCarreira.semEncerrar && fimCarreira.novaOrg, 'encerrar a carreira: o fim fica guardado, o índice marca e as decisões se fecham');

/* ═══ 7. a temporada como jogo: fim de semana, metas, marcos, radar ═══ */
console.log('Temporada como jogo');
const J9 = D.carregar({ seed: 51, ui: true });
D.campanha(J9, { tipo: 'garagem', historia: 'milionario', ano: 2026, sk: 'stock', cc: 'BR', nome: 'Aurora Racing' });
const metas0 = js(J9, `Dono.Metas.lista().map(x => ({ k: x.k, txt: Dono.Metas.ler(x).txt }))`);
ok(metas0.length === 3 && metas0.every(x => x.txt), 'três metas da temporada nascem com a organização: ' + metas0.map(x => x.k).join(', '));
const sub = js(J9, `(() => { const a = Dono.Metas.lista()[0].alvo; const t = Dono.Metas.subir(0); const x = Dono.Metas.lista()[0]; return { a, b: x.alvo, amb: x.amb, t }; })()`);
ok(sub.amb && sub.b !== sub.a, 'no inverno o dono sobe uma meta: o alvo muda e o prêmio dobra');
const fds = js(J9, `(() => {
  const p = Dono.p, d = p.divs[0];
  let g = 0; while(p.fase === 'inverno' && g++ < 20) Dono.Jogo.semana();
  let rel = null, grid = null, ordem = null; g = 0;
  while(g++ < 12){ rel = Dono.Jogo.ate(); if(rel && rel.fds) break; }
  const parado = Dono.Fds.parado(), semParada = p.sem;
  grid = Dono.Fds.grid(d);
  Dono.Fds.ordem(d, 'ataque'); ordem = JSON.parse(JSON.stringify(d.C.decisao));
  const r2 = Dono.Jogo.ate();
  const ult = d.relat[d.relat.length - 1];
  return { fds: !!(rel && rel.fds), parado, correu: r2.corridas.length, semParada, semDepois: p.sem,
    mesmoGrid: grid.every(c => { const n = ult.nossos.find(x => x.nome === c.nome); return !n || n.grid === c.grid; }),
    ordem: ordem.estr[0] + '/' + ordem.motor, depois: d.C.decisao.estr[0] + '/' + d.C.decisao.motor, marcos: Object.keys(p.marcos), novos: p.marcosNovos.length, cont: p.cont.corridas };
})()`);
ok(fds.fds && fds.parado && fds.correu === 1 && fds.semDepois === fds.semParada + 1, 'o avanço para na véspera do fim de semana e o próximo clique larga a corrida');
ok(fds.mesmoGrid, 'o grid mostrado antes da corrida é o grid da largada');
ok(fds.ordem === 'ataque/max' && fds.depois === 'normal/normal', 'a ordem do dono (atacar) vale só para aquele domingo');
ok(fds.marcos.indexOf('corrida1') >= 0 && fds.novos >= 1 && fds.cont >= 2, 'os marcos contam as corridas e o primeiro já vem com festa: ' + fds.marcos.join(', '));
const velho = js(J9, `(() => { const p = Dono.p; delete p.marcos; p.marcosNovos = []; Dono.Marcos.checar(); return { n: Object.keys(p.marcos).length, novos: p.marcosNovos.length }; })()`);
ok(velho.n >= 1 && velho.novos === 0, 'num save antigo os marcos já conquistados entram sem festa');
const rad = js(J9, `(() => { const r = Dono.Radar.calc(); return { ok: typeof r.caixa === 'number' && typeof r.projFim === 'number' && ['verde', 'amarelo', 'vermelho'].indexOf(r.nivel) >= 0, txt: Dono.Radar.txt(r) }; })()`);
ok(rad.ok && rad.txt.length > 10, 'o radar de caixa projeta o ano: ' + rad.txt);
const ano9 = js(J9, `(() => { const p = Dono.p; let g = 0; while(p.fase === 'temporada' && g++ < 80){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); } return { fase: p.fase, fechadas: !!(p.metas && p.metas.fechadas), ok: p.metas && p.metas.ok, html: Dono.UI.PAGINAS.historia().html.indexOf('dn-marcos') >= 0, visao: Dono.UI.PAGINAS.visao().html.indexOf('Metas de') >= 0 }; })()`);
ok(ano9.fase === 'balanco' && ano9.fechadas, 'o balanço cobra as metas do ano (' + ano9.ok + ' de 3)');
ok(ano9.html && ano9.visao, 'a visão geral mostra as metas e a história mostra a estante de marcos');
const novas = js(J9, `(() => { Dono.Jogo.novoAno(); return { ano: Dono.p.metas.ano === Dono.p.ano, n: Dono.p.metas.lista.length, fechadas: Dono.p.metas.fechadas }; })()`);
ok(novas.ano && novas.n === 3 && !novas.fechadas, 'o ano novo traz metas novas');
const prom = js(J9, `(() => { const d = Dono.p.divs[0]; return Dono.em(d, C => { const r = C.pilotos.find(x => x.papel === 'teste') || C.pilotos.find(x => x.papel === 'academia'); if(!r) return { sem: true }; const antes = r.papel; Dono.UI.a.promoverPiloto(d.id, r.id); return { antes, depois: r.papel }; }); })()`);
ok(prom.sem || (prom.antes === 'academia' && prom.depois === 'teste') || (prom.antes === 'teste' && prom.depois === 'titular'), 'o dono promove um piloto da academia ou da reserva' + (prom.sem ? ' (sem candidato nesta campanha)' : ': ' + prom.antes + ' → ' + prom.depois));
const fmtBi = js(J9, `[Dono.Fin.fmt(1031e6), Dono.Fin.fmt(-2.5e9)]`);
ok(fmtBi[0] === '€ 1,03 bi' && fmtBi[1] === '−€ 2,5 bi', 'bilhões aparecem em bi: ' + fmtBi.join(' · '));
/* uma organização sem divisão (só participações) ganha uma meta que ela pode cumprir */
const semDiv = js(J9, `(() => { const p = Dono.p; Dono.Div.ativas().forEach(d => Dono.Div.encerrar(d, 'fechada')); delete p.metas; p.fase = 'inverno';
  const l = Dono.Metas.lista(), i = l.findIndex(m => m.k === 'divisao'); return { i, txt: i >= 0 ? Dono.Metas.ler(l[i]).txt : '', sub: i >= 0 ? Dono.Metas.subir(i) : 'x', ks: l.map(m => m.k) }; })()`);
ok(semDiv.i >= 0 && semDiv.txt && semDiv.sub === '' && semDiv.ks.indexOf('pos') < 0, 'sem divisão, a meta é abrir a primeira (e ela não sobe): ' + semDiv.ks.join(', '));
/* a mesma categoria de acesso aparece na escada de duas séries: o campeonato é um só */
const J9b = D.carregar({ seed: 53 });
const dupCat = js(J9b, `(() => { const por = {}; Dono.Div.categorias(2026, 'DE').forEach(c => (por[c.cat] = por[c.cat] || []).push(c.sk)); const k = Object.keys(por).find(c => new Set(por[c]).size > 1); return k ? { cat: k, sks: [...new Set(por[k])] } : null; })()`);
if(dupCat){
  D.campanha(J9b, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: dupCat.sks[0], cat: dupCat.cat, cc: 'DE', nome: 'Nord Rennsport' });
  J9b.ctx.__dup = dupCat;
  const req = js(J9b, `Dono.Div.requisitos(__dup.sks[1], __dup.cat, 2026, 'DE', 'fundar').motivos`);
  ok(req.some(t => /já tem uma divisão nesta categoria/.test(t)), 'a ' + dupCat.cat + ' (escada de ' + dupCat.sks.join(' e ') + ') não aceita uma segunda divisão da mesma organização');
} else ok(true, 'nenhuma categoria repetida entre as escadas em 2026 (nada a checar)');
const J10 = D.carregar({ seed: 52 });
const venda10 = js(J10, `Dono.Div.aVenda('f1', 1994)`);
D.campanha(J10, { tipo: 'grupo', historia: 'herdeiro', ano: 1994, cc: 'GB', nome: 'Aurora Group', entrada: { modo: 'comprar', sk: 'f1', idx: venda10[0].idx, preco: venda10[0].preco, nome: venda10[0].nome } });
const val10 = js(J10, `(() => { const d = Dono.p.divs[0]; return { v: Dono.Fin.valorDivisao(d).total, preco: d.compra ? d.compra.preco : null }; })()`);
ok(val10.preco == null || Math.abs(val10.v - val10.preco) < val10.preco * .05, 'uma equipe comprada vale o que se pagou por ela no ano da compra');

console.log('\n' + (n - falhas) + ' de ' + n + ' verificações ok');
process.exitCode = falhas ? 1 : 0;
