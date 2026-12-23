/* ═══ MODO PROPRIETÁRIO · divisões esportivas ═══
   Uma divisão é uma equipe completa do modo chefe (C), com tudo o que o
   motor do jogo já faz: grid real da época, mercado de pilotos reais com
   contrato, engenheiros reais, carro, instalações, teto de gastos, corrida.
   Quem toma as decisões esportivas é o chefe de equipe que o dono contratou
   (Dono.Pessoal): a competência dele pesa em cada escolha, e o dono decide
   o quanto ele pode decidir sozinho (a autonomia). As corridas são
   instantâneas: a mesma corrida estatística do modo chefe, com semente. */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const Div = Dono.Div = {};

/* o peso de cada série na reputação esportiva e na exposição dos patrocinadores (do jogo) */
Div.PRESTIGIO = { f1: 1, indy: .55, wec: .55, nascar: .5, fe: .42, dtm: .36, stock: .3 };
Div.SUFIXO = { f1: 'F1', indy: 'IndyCar', wec: 'Endurance', nascar: 'NASCAR', fe: 'Fórmula E', dtm: 'DTM', stock: 'Stock Car' };
/* onde cada série corre: o mercado comercial dela (afinidade dos patrocinadores) */
Div.REGIAO = { f1: 'global', indy: 'US', nascar: 'US', wec: 'global', fe: 'global', dtm: 'DE', stock: 'BR' };

/* ═══ AS CATEGORIAS DISPONÍVEIS ═══
   As que o jogo simula de verdade: as sete séries e a escada de acesso de
   cada uma naquela época e naquele país (a mesma do modo chefe). A lista se
   monta pelo banco do jogo: série nova ou categoria nova no banco aparece aqui
   sem mudar este arquivo. */
Div.categorias = function(ano, cc){
  const out = [];
  SERIES_KEYS.forEach(sk => {
    const S = SERIES[sk]; if(!S || ano < S.from) return;
    let L;
    try { L = resolveLadder(eraOfSeries(ano, sk).ladder, cc || 'GB', ano); } catch(e){ return; }
    if(!L || !L.length) return;
    const topo = L[L.length - 1];
    const escada = L.filter(n => n !== topo && !/Kart|Corridas/.test(n));
    const todos = escada.concat([topo]);
    todos.forEach((cat, i) => {
      const nivel = todos.length - 1 - i;
      out.push({ sk, cat, topo: nivel === 0, nivel, escada, serie: S.name, cor: S.color,
        prest: Div.PRESTIGIO[sk] * (nivel === 0 ? 1 : nivel === 1 ? .32 : nivel === 2 ? .18 : .1) });
    });
  });
  return out;
};
/* um C de mentira, só para usar as fórmulas de dinheiro do modo chefe numa categoria */
Div.comFalso = function(sk, cat, ano, cc, fn){
  const C0 = C;
  let L = [];
  try { L = resolveLadder(eraOfSeries(ano, sk).ladder, cc || 'GB', ano); } catch(e){}
  const topo = L[L.length - 1];
  C = { ano, sk, cat, topo: cat === topo, escada: L.filter(n => n !== topo && !/Kart|Corridas/.test(n)),
        eq: { cc: cc || 'GB', nome: '' }, chefe: { cc: cc || 'GB' }, instal: { fabrica: 2, tunel: 0, sim: 0 }, motor: { proprio: false }, pilotos: [], staff: {}, rep: 20 };
  try { return fn(C); } finally { C = C0; }
};
/* quanto custa um ano numa categoria (estimativa, pela fórmula do modo chefe) */
Div.custoAnual = function(sk, cat, ano, cc){
  return Div.comFalso(sk, cat, ano, cc, C => {
    const topo = Chefe.ehTopo();
    const nR = topo ? (calendarFor(ano, sk) || []).length || 12 : Chefe.corridasJunior();
    const areas = topo && sk === 'f1' ? 3 : 2;
    const staff = (topo && sk === 'f1' ? 4 : 3) * Chefe.salarioStaff(64, ano);
    const pilotos = 2 * Chefe.MP(topo ? 1.2e6 : .2e6, ano) * (topo && sk === 'f1' ? 2 : 1);
    const motor = topo && sk === 'f1' && ano >= 1966 ? Chefe.M1(18e6, ano) : 0;
    const v = Chefe.M(1.05e6) * nR + Chefe.M(16e6) * areas + Chefe.M(1.6e6) * 3 + staff + pilotos + motor;
    return Math.round(v / 1000) * 1000;
  });
};

/* ═══ AS REGRAS DE ENTRADA ═══
   Dinheiro não basta. Na categoria principal da F1 a inscrição de uma equipe
   nova passa pela federação (a mesma conta do modo chefe: Chefe.taxaF1 e a
   aprovação pela reputação); as outras categorias pedem caixa para o ano e
   uma estrutura mínima. Os valores e os limiares são do jogo; a taxa da F1 a
   partir de 2021 segue a ordem de grandeza da taxa antidiluição do acordo
   comercial daquele ano (US$ 200 milhões). Comprar uma equipe que já está
   inscrita não paga a taxa: paga a equipe. */
Div.MAX_EQUIPES_F1 = 13;
Div.requisitos = function(sk, cat, ano, cc, modo, ctx){
  const p = ctx ? null : (Dono.p && !Dono.p.previa ? Dono.p : null);
  const c = Div.categorias(ano, cc).find(x => x.sk === sk && x.cat === cat);
  if(!c) return { ok: false, motivos: ['Categoria indisponível neste ano.'] };
  const custo = Div.custoAnual(sk, cat, ano, cc);
  const rep = ctx ? ctx.rep : p ? p.rep : { empresarial: 20, tecnica: 20, esportiva: 0 };
  const caixa = ctx ? ctx.caixa : p ? Dono.Fin.caixaTotal() : 0;
  const r = { custo, taxa: 0, repEmp: 0, repTec: 0, caixaMin: custo, motivos: [], avisos: [], aprovacao: false };
  if(modo !== 'comprar'){
    if(c.topo && sk === 'f1'){
      r.taxa = Div.comFalso(sk, cat, ano, cc, () => Chefe.taxaF1());
      r.repEmp = 40; r.repTec = 32; r.aprovacao = ano >= 1990;
      r.caixaMin = custo * 1.3 + r.taxa;
      /* o grid tem limite */
      const n = Div.comFalso(sk, cat, ano, cc, () => Chefe.equipesIA(ano).length);
      if(n >= Div.MAX_EQUIPES_F1) r.motivos.push('O grid já tem ' + n + ' equipes: não há vaga para uma equipe nova. Comprar uma equipe inscrita é o caminho.');
    } else if(c.topo){
      r.taxa = Div.comFalso(sk, cat, ano, cc, () => Math.round(Chefe.M1(6e6, ano) * Chefe.fatorSerie(sk) / 1000) * 1000);
      /* fora da F1 a porta é o dinheiro e uma estrutura mínima: a Stock Car, a IndyCar e a NASCAR têm equipes pequenas */
      r.repEmp = 10; r.repTec = 6;
      r.caixaMin = custo * 1.1 + r.taxa;
    } else {
      r.taxa = 0; r.repEmp = 0; r.repTec = 0;
      r.caixaMin = custo * .9;
    }
  }
  if(p || ctx){
    if(rep.empresarial < r.repEmp) r.motivos.push('Reputação empresarial ' + Math.round(rep.empresarial) + ' de ' + r.repEmp + ' exigidos: a federação e os promotores ainda não confiam na organização.');
    if(rep.tecnica < r.repTec) r.motivos.push('Capacidade técnica ' + Math.round(rep.tecnica) + ' de ' + r.repTec + ' exigidos: falta engenharia para um carro desta categoria.');
    if(caixa < r.caixaMin) r.motivos.push('Caixa de ' + Dono.Fin.fmt(caixa) + ' para ' + Dono.Fin.fmt(r.caixaMin) + ' necessários (um ano de operação' + (r.taxa ? ' e a inscrição' : '') + ').');
    /* uma categoria de acesso aparece na escada de mais de uma série (a F4 alemã serve ao DTM e ao Endurance): o campeonato é um só */
    if(p && p.divs.some(d => d.status === 'ativa' && d.cat === cat)) r.motivos.push('A organização já tem uma divisão nesta categoria.');
  }
  r.ok = !r.motivos.length;
  return r;
};

/* ═══ AS EQUIPES À VENDA ═══
   Na categoria principal de cada série, as equipes reais daquele ano. As de
   fábrica (Ferrari, Mercedes...) não estão à venda; as do topo raramente. O
   preço é o que o dono anterior pede, estimado pelo jogo a partir da força
   da equipe e do valor da vaga — não um negócio real. */
Div.aVenda = function(sk, ano){
  const out = [];
  let era;
  try { era = eraOfSeries(ano, sk); } catch(e){ return out; }
  if(!era || !era.teams) return out;
  const g = Dono.rnd('venda|' + sk + '|' + ano);
  era.teams.forEach((t, idx) => {
    let r;
    try { r = Engine.resolveTeam(t, idx, ano, sk); } catch(e){ r = null; }
    if(!r) return;
    const fabrica = sk === 'f1' && (CH_FABRICAS.indexOf(r.name) >= 0 || CH_FABRICAS.indexOf(t[0]) >= 0);
    if(fabrica) return;
    if(Dono.p && Dono.p.divs.some(d => d.status === 'ativa' && d.sk === sk && d.real === r.name)) return;
    /* vendida pela organização há menos de três anos: o novo dono não revende */
    const vend = Dono.p && Dono.p.vendidas && Dono.p.vendidas[sk + '|' + r.name];
    if(vend != null && ano - vend < 3) return;
    /* quem está no topo do grid quase nunca vende */
    const chance = clamp(.85 - (r.str - 60) / 45, .08, .85);
    if(g.f() > chance) return;
    const preco = Div.precoEquipe(sk, ano, r.str);
    out.push({ idx, nome: r.name, cor: r.color, str: r.str, preco });
  });
  return out.sort((a, b) => b.str - a.str);
};
Div.precoEquipe = function(sk, ano, str){
  const f1 = sk === 'f1';
  const base = Chefe.M1(f1 ? (ano >= 2021 ? 700e6 : ano >= 2010 ? 220e6 : ano >= 1990 ? 90e6 : 30e6) : 70e6, ano) * (f1 ? 1 : Chefe.fatorSerie(sk) * 3.2);
  const q = clamp((str - 50) / 45, 0, 1);
  return Math.round(base * (.45 + q * 1.6) / 1e5) * 1e5;
};

/* ═══ CRIAR UMA DIVISÃO ═══
   modo: 'fundar' (equipe nova na categoria principal da série), 'base'
   (equipe nova numa categoria de acesso) ou 'comprar' (uma equipe real).
   O dinheiro inicial da divisão sai da holding, por transferência registrada:
   o motor do chefe cria a equipe com um caixa de partida, que aqui é zerado. */
Div.criar = function(o){
  const p = Dono.p;
  const ano = o.ano || p.ano;
  const tp = o.chefe || { nome: 'Chefe interino', cc: p.org.cc };
  /* numa categoria de acesso, a divisão leva o nome da categoria (Aurora Fórmula 3, não Aurora F1) */
  const nome = o.nome || (p.org.comercial + ' ' + (o.modo === 'base' && o.cat ? o.cat : Div.SUFIXO[o.sk]));
  const div = { id: Dono.id('d'), sk: o.sk, nome, criada: ano, status: 'ativa', modo: o.modo,
    politica: Object.assign({ autonomia: 'aprovar', limiteSalario: null, perfil: 'equilibrio', dev: 'auto', academia: 0, orcamento: null }, o.politica || {}),
    cal: [], arquivo: [], temporadas: [], chefe: null, real: null };
  const C0 = C;
  try {
    const opts = { modo: o.modo === 'comprar' ? 'assumir' : o.modo === 'base' ? 'base' : 'criar', sk: o.sk, ano,
      chefe: { nome: tp.nome, cc: tp.cc || p.org.cc }, eq: { nome, cor: p.org.cores.p, cc: p.org.cc }, fin: 'proprio', realismo: true,
      idx: o.idx, cat: o.cat };
    Dono.comSemente('criar|' + div.id + '|' + ano, () => Chefe.novo(opts));
    div.C = C;
  } finally { C = C0; }
  const Cd = div.C;
  div.cat = Cd.cat;
  if(o.modo === 'comprar'){ div.real = Cd.eq.nome; div.nome = Cd.eq.nome; }
  /* os pilotos que vêm com uma equipe comprada chegam só com o sobrenome (escalações reais):
     a nacionalidade vem dos pilotos reais daquele ano na série, pelo nome completo */
  if(o.modo === 'comprar') Dono.em(div, C => {
    let L = []; try { L = Chefe.pilotosDoAno(ano) || []; } catch(e){}
    (C.pilotos || []).forEach(x => {
      const exato = L.find(y => y.nome === x.nome);
      const m = exato || (x.cc === 'GB' ? L.find(y => String(y.nome).endsWith(' ' + x.nome)) : null);
      if(m && m.cc) x.cc = m.cc;
    });
  });
  /* o dono é a organização: sem conselho, sem investidor externo, sem patrocínio inventado */
  Cd.dir = null; Cd.part = 100;
  Cd.patro = [];
  if(Cd.inv){ Cd.inv.patro = []; Cd.inv.investidores = []; Cd.inv.convites = []; }
  Cd.dono = { div: div.id };
  /* um ex-piloto dono tem nome no paddock: os pilotos atendem melhor a equipe dele */
  if(p.dono.historia === 'expiloto') Cd.rep = Math.min(100, (Cd.rep || 0) + 8);
  /* a equipe comprada vem com o caixa dela (fica na divisão); a fundada começa do zero e recebe da holding */
  const caixaInicial = Cd.caixa;
  if(o.modo !== 'comprar') Cd.caixa = 0;
  else Cd.caixa = Math.round(caixaInicial * .5);
  Cd.livro = {};
  /* uma montadora na F1 faz o próprio motor */
  if(o.motorProprio && o.sk === 'f1' && Chefe.ehTopo){
    Dono.em(div, () => { if(Chefe.ehF1() && C.instal.fabrica < 2) C.instal.fabrica = 2; if(Chefe.ehF1()) Chefe.escolherMotor('__proprio'); });
  }
  p.divs.push(div);
  if(!p.principal) p.principal = div.id;
  return div;
};

/* a divisão que vende uma equipe real: o dinheiro entra na holding */
Div.custoVenda = preco => Math.round(Math.max(0, preco) * .07 / 1000) * 1000;
/* o teto de uma proposta por uma equipe comprada há pouco: o mercado lembra quanto ela custou */
Div.tetoOferta = function(div, preco){
  const p = Dono.p;
  if(!div || !div.compra || !(div.compra.preco > 0)) return preco;
  /* o mercado paga pelo que a equipe virou nas mãos da organização, aos poucos: 92% no ano da compra,
     depois 10% a mais por temporada sobre o preço pago (a equipe que só trocou de dono não multiplica de valor) */
  const anos = p.ano - div.compra.ano;
  return Math.min(preco, Math.round(div.compra.preco * (anos < 1 ? .92 : 1 + .1 * anos)));
};
Div.vender = function(div, preco, comprador){
  const p = Dono.p;
  if(!div || div.status !== 'ativa') return false;
  /* o caixa da divisão volta para o grupo; as pessoas da divisão saem com ela */
  const caixa = Math.round(div.C.caixa || 0);
  if(caixa) Dono.Fin.transferir(div, -caixa, 'encerramento');
  Dono.Fin.holding('venda', preco, 'Venda de ' + div.nome + (comprador ? ' para ' + comprador : ''));
  /* uma venda tem custo: bancos, advogados e a comissão do negócio (7%) */
  const custo = Div.custoVenda(preco);
  if(custo) Dono.Fin.holding('outros', -custo, 'Custos da venda de ' + div.nome);
  /* a equipe real vendida não volta para a vitrine de compras tão cedo */
  if(div.real){ p.vendidas = p.vendidas || {}; p.vendidas[div.sk + '|' + div.real] = p.ano; }
  Div.encerrar(div, 'vendida');
  Dono.noticia('A organização vende a ' + div.nome + (comprador ? ' para ' + comprador : '') + ' por ' + Dono.Fin.fmt(preco) + '.', '');
  return true;
};
/* fechar: paga a rescisão de quem tem contrato e entrega a vaga */
Div.fechar = function(div){
  const p = Dono.p;
  if(!div || div.status !== 'ativa') return false;
  const multa = Div.custoFechar(div);
  Dono.Fin.naDivisao(div, 'rescisoes', -multa, 'Rescisões no fechamento');
  const caixa = Math.round(div.C.caixa || 0);
  if(caixa) Dono.Fin.transferir(div, -caixa, 'encerramento');
  Div.encerrar(div, 'fechada');
  Dono.Rep.mexer('empresarial', -5, 'divisão fechada');
  Dono.Rep.mexer('popularidade', -3, 'divisão fechada');
  Dono.noticia('A organização fecha a ' + div.nome + '. Os contratos são rescindidos.', 'rd');
  return true;
};
Div.custoFechar = function(div){
  return Dono.em(div, C => {
    let m = 0;
    C.pilotos.filter(q => q.papel === 'titular' || q.papel === 'teste').forEach(q => m += Chefe.multaDispensa(q));
    Object.values(C.staff).filter(Boolean).forEach(s => m += Math.max(0, (s.ate || C.ano) - C.ano + 1) * (s.sal || 0) * .5);
    return Math.round(m);
  });
};
Div.encerrar = function(div, status){
  const p = Dono.p;
  div.status = status; div.fim = p.ano;
  /* guarda o resumo, solta o estado pesado */
  div.resumoFinal = { temporadas: (div.C.hist || []).length, titulos: (div.C.total || {}).tit || 0, vitorias: (div.C.total || {}).v || 0 };
  div.C = null;
  Object.values(p.pessoas).forEach(x => { if(x.div === div.id && x.status === 'ativo'){ x.status = 'saiu'; x.saida = p.ano; } });
  Dono.Patro && Dono.Patro.encerrarDaDivisao && Dono.Patro.encerrarDaDivisao(div.id);
  if(p.principal === div.id){ const a = p.divs.find(d => d.status === 'ativa'); p.principal = a ? a.id : null; }
};

Div.ativas = () => (Dono.p ? Dono.p.divs.filter(d => d.status === 'ativa') : []);
/* quem já tem contrato com outra divisão do grupo (na hora: os mercados são montados no começo do inverno) */
Div.ocupados = function(div){
  const s = new Set();
  Div.ativas().forEach(d => { if(d !== div && d.C) (d.C.pilotos || []).forEach(q => { if(q.papel !== 'fora') s.add(q.nome); }); });
  return s;
};
Div.porId = id => Dono.p && Dono.p.divs.find(d => d.id === id);
Div.prestigio = d => {
  if(!d.C) return 0;
  const c = Div.categorias(d.C.ano, d.C.eq.cc).find(x => x.sk === d.sk && x.cat === d.C.cat);
  return c ? c.prest : Div.PRESTIGIO[d.sk] * .2;
};

/* ═══ O CHEFE DE EQUIPE OPERA ═══
   A qualidade da decisão sai do chefe contratado: de 0,15 (um interino sem
   experiência) a 1 (os melhores da história). Ela pesa no olho para pilotos,
   na negociação, na divisão do orçamento de desenvolvimento, no acerto e nos
   projetos de peça. O dono define a autonomia: 'total' (o chefe decide
   tudo), 'aprovar' (contratos acima do limite vão para o dono aprovar) ou
   'dono' (pilotos só pelo dono; o chefe opera o resto). */
Div.qualidade = function(div){
  const tp = Dono.Pessoal.chefeDe(div);
  const esp = Dono.Pessoal.efeito('esp') * .08;
  if(!tp) return .15 + esp;
  const hab = Dono.Pessoal.habAtual(tp);
  /* o diretor esportivo do grupo coordena e cobre as falhas do chefe */
  return clamp((hab - 40) / 55 + esp, .15, 1);
};

/* ── o inverno da divisão, pelo chefe ── */
Div.inverno = function(div, opts){
  opts = opts || {};
  const q = Div.qualidade(div), pol = div.politica, p = Dono.p;
  const tp = Dono.Pessoal.chefeDe(div);
  const r = Dono.rnd('inv|' + div.id + '|' + p.ano + '|' + (opts.passo || 0));
  return Dono.comSemente('invsim|' + div.id + '|' + p.ano + '|' + (opts.passo || 0), () => Dono.em(div, C => {
    const inv = C.inv; if(!inv || C.fase !== 'inverno') return { feito: false };
    const log = [];
    inv.patro = []; inv.investidores = []; inv.convites = [];
    /* 1. quem quer sair: o chefe segura quem vale a pena */
    while(inv.decisoes && inv.decisoes.length){
      const d = inv.decisoes[0];
      const pil = C.pilotos.find(x => x.id === d.pid);
      const vale = pil && Chefe.hab(pil) >= 80 && q > .45;
      log.push(Chefe.resolverSaida(d, vale ? 'aumento' : 'liberar'));
    }
    const orc = Div.orcamentoPilotos(div);
    const ocupados = Div.ocupados(div);
    const pedeSL = Chefe.ehF1() && C.ano >= 2016;
    const elegivel = x => !ocupados.has(x.nome) && x.papel !== 'fora' && (!pedeSL || Chefe.superlicenca(x, C.ano).ok);
    const estima = x => Chefe.hab(x) + r.gauss() * (1 - q) * 5;
    const custoDe = x => Math.max(0, (x.pede || x.sal || 0) - (x.aporte || 0));
    const nota = x => {
      let v = estima(x) - custoDe(x) / Math.max(1, orc.porPiloto) * 6;
      const id = Chefe.idade(x);
      if(pol.perfil === 'juventude' || p.org.filosofia === 'formar') v += id <= 23 ? (pol.perfil === 'juventude' ? 4 : 2) : id >= 32 ? -4 : 0;
      if(pol.perfil === 'experiencia') v += id >= 28 ? 3 : id <= 21 ? -3 : 0;
      if(pol.perfil === 'pagantes') v += x.aporte ? 6 : -2;
      if(x.cc === p.org.cc) v += 1.5;
      return v;
    };
    /* 2. renovações: quem vale o que pede */
    C.pilotos.filter(x => x.venceu && (x.papel === 'titular' || x.papel === 'teste')).forEach(x => {
      if(pol.autonomia === 'dono' && !opts.forcar) return;
      const bom = nota(x) >= 60 + (1 - q) * 4;
      if(bom){ const res = Chefe.negociar(x, { sal: 1, anos: Chefe.idade(x) >= 33 ? 1 : 2, n1: false, papel: x.papel }); log.push(x.nome + (res.ok ? ' renovou.' : ' não renovou.')); }
    });
    /* 3. completar os titulares */
    const precisa = () => Chefe.titulares().filter(x => !x.venceu).length < 2;
    let guarda = 0;
    while(precisa() && guarda++ < 14){
      if(pol.autonomia === 'dono' && !opts.forcar) break;
      const cands = (inv.mercado || []).filter(x => !x.recusou && elegivel(x))
        .filter(x => pol.autonomia === 'total' || opts.forcar || pol.limiteSalario == null || custoDe(x) <= pol.limiteSalario || Div.jaPediu(div, x))
        .map(x => ({ x, n: nota(x) })).sort((a, b) => b.n - a.n);
      if(!cands.length) break;
      /* o melhor que cabe no orçamento; um chefe fraco erra a mira de vez em quando */
      let alvo = cands[0].x;
      if(r.chance((1 - q) * .35) && cands.length > 3) alvo = cands[r.int(1, Math.min(4, cands.length - 1))].x;
      const sal = q >= .7 ? .95 : q >= .45 ? 1 : 1.12;
      const res = inv.tent.pil < 9 ? Chefe.negociar(alvo, { sal, anos: r.pick([1, 2, 2, 3]), n1: false, papel: 'titular' }) : { ok: false };
      if(res.ok){ log.push(alvo.nome + ' assina.'); continue; }
      if(res.contra && custoDe(alvo) <= orc.porPiloto * 1.6){ Chefe.assinar(alvo, { sal: 1, anos: 1, n1: false, papel: 'titular', salFixo: res.contra }, 1); log.push(alvo.nome + ' assina pela contraproposta.'); continue; }
      alvo.recusou = true;
    }
    /* 4. sem acordo com ninguém: o mais barato do mercado, para o carro não ficar parado */
    if(opts.forcar){
      let g = 0;
      while(precisa() && (inv.mercado || []).some(elegivel) && g++ < 30){
        const x = inv.mercado.filter(elegivel).sort((a, b) => custoDe(a) - custoDe(b))[0];
        Chefe.assinar(x, { sal: 1, anos: 1, n1: false, papel: 'titular' }, 1);
        log.push(x.nome + ' assina às pressas.');
      }
    }
    /* 5. o motor (F1, sem motor próprio) */
    if(Chefe.ehF1() && !C.motor.proprio && !C.motor.nome){
      const ms = Chefe.motoresDe(C.ano).slice().sort((a, b) => (b.perf - a.perf) * q + (a.custo - b.custo) * (1 - q) * 10);
      let ok = false;
      for(const m of ms){ const res = Chefe.escolherMotor(m.nome, r.pick([1, 2, 3])); if(res.ok){ ok = true; log.push('Motor: ' + m.nome + '.'); break; } }
      if(!ok){ const m = Chefe.motorObrigado(); if(m) Chefe.escolherMotor(m.nome, 1); }
    }
    /* 6. o plano de desenvolvimento, dentro do orçamento do dono */
    Div.planoDev(div, q, r);
    /* 7. a engenharia: troca quem está fraco, se há dinheiro e o chefe enxerga */
    if(q > .35 && inv.staffMerc && inv.staffMerc.length && inv.tent.staff < 3){
      Chefe.funcoesAtivas().forEach(f => {
        const at = C.staff[f]; const nvAt = at ? Chefe.nivelStaff(at) : 0;
        /* quem o dono contratou fica até o contrato vencer */
        if(at && at.dono && !at.venceu && !at.aposentou) return;
        const melhor = inv.staffMerc.filter(s => s.funcao === f).sort((a, b) => Chefe.nivelStaff(b) - Chefe.nivelStaff(a))[0];
        if(melhor && Chefe.nivelStaff(melhor) > nvAt + 5 - q * 3 && C.caixa > melhor.sal * 2 && inv.tent.staff < 3){
          const res = Chefe.contratarStaff(melhor, q > .7 ? 1.1 : 1);
          if(res.ok) log.push(melhor.nome + ' contratado: ' + CH_FUNCOES[f].n.toLowerCase() + '.');
        }
      });
    }
    /* contratos de engenharia que venceram: renova quem é bom */
    Object.keys(C.staff).forEach(k => { const s = C.staff[k]; if(s && s.venceu && !s.aposentou && Chefe.nivelStaff(s) >= 60) Chefe.renovarStaff(k); });
    /* 8. a academia, na política do dono */
    C.acad = clamp(pol.academia == null ? 1 : pol.academia, 0, 3);
    if(C.acad > 0 && inv.olheiros && inv.olheiros.length && Chefe.academia().length < Chefe.vagasAcademia() - 1){
      const lv = inv.olheiros.filter(x => !ocupados.has(x.nome)).sort((a, b) => (b.pot || 0) - (a.pot || 0))[0];
      if(lv && r.chance(.3 + q * .4)){ lv.papel = 'academia'; lv.ate = C.ano + 3; lv.sal = 0; C.pilotos.push(lv); Chefe.ligar(lv); inv.olheiros = inv.olheiros.filter(x => x !== lv); log.push(lv.nome + ' entra na academia.'); }
    }
    div.invLog = (div.invLog || []).concat(log).slice(-30);
    div.invFeito = p.ano;
    return { feito: true, log };
  }));
};
/* quanto o chefe pode gastar com os dois titulares (salário menos o que o piloto traz) */
Div.orcamentoPilotos = function(div){
  return Dono.em(div, C => {
    const base = Chefe.MP(Chefe.ehTopo() ? 2.2e6 : .25e6) * (Chefe.ehF1() ? 2.4 : 1);
    const lim = div.politica.limiteSalario;
    const porPiloto = Math.max(lim != null ? Math.min(lim, base * 4) : base, base * .25);
    return { porPiloto };
  });
};
Div.jaPediu = (div, x) => (Dono.p.caixaEntrada || []).some(e => e.tipo === 'aprovarPiloto' && e.div === div.id && e.nome === x.nome && e.status === 'aprovado');
/* desenvolvimento: dinheiro nas áreas que pesam no regulamento do ano */
Div.planoDev = function(div, q, r){
  return Dono.em(div, C => {
    const pol = div.politica;
    const areas = Chefe.areasAtivas();
    if(pol.dev !== 'auto' && pol.dev != null){
      areas.forEach(a => C.plano[a] = clamp(+pol.dev, 0, 5));
      if(areas.indexOf('futuro') >= 0) C.plano.futuro = clamp(Math.round(+pol.dev * .6), 0, 5);
      return;
    }
    /* automático: o maior nível que o caixa da divisão e o repasse previsto aguentam */
    const pesos = Chefe.pesos(C.ano);
    /* o que a divisão vai ter na largada: o grupo só completa até o orçamento, não soma os dois.
       O patrocínio já assinado entra pela metade: a outra metade paga a operação das corridas */
    const caixaPrev = Math.max(C.caixa, Math.min(div.politica.orcamento || 0, Math.max(0, C.caixa) + Math.max(0, Dono.p.fin.caixa)))
      + (Dono.Patro ? Dono.Patro.ativos(div).reduce((s, c) => s + (c.valor || 0), 0) * .5 : 0);
    let nivel = 3;
    for(let n = 5; n >= 0; n--){
      const pl = {}; areas.forEach(a => pl[a] = n);
      if(Chefe.custoPlano(pl) <= Math.max(0, caixaPrev) * .55){ nivel = n; break; }
      nivel = n;
    }
    areas.forEach(a => {
      let lv = nivel;
      if(a !== 'confiab' && a !== 'futuro' && pesos[a] != null && q > .5) lv += pesos[a] >= .4 ? 1 : pesos[a] <= .27 ? -1 : 0;
      if(r && r.chance((1 - q) * .3)) lv += r.pick([-1, 1]);
      if(a === 'futuro') lv = Math.round(nivel * (q > .6 ? .8 : .4));
      C.plano[a] = clamp(lv, 0, 5);
    });
  });
};

/* ═══ A TEMPORADA ═══ */
/* começa o ano de uma divisão: o que faltar no inverno, o chefe resolve às pressas */
Div.comecar = function(div){
  const p = Dono.p;
  Div.inverno(div, { passo: 9 });
  let falta = Dono.em(div, () => Chefe.pendencias());
  if(falta.length) { Div.inverno(div, { passo: 10, forcar: true }); falta = Dono.em(div, () => Chefe.pendencias()); }
  /* superlicença: quem não tem não corre como titular; o chefe põe outro */
  if(falta.length){
    Dono.em(div, C => {
      Chefe.titulares().forEach(x => { const sl = Chefe.superlicenca(x); if(!sl.ok){ x.papel = 'teste'; } });
    });
    Div.inverno(div, { passo: 11, forcar: true });
    falta = Dono.em(div, () => Chefe.pendencias());
  }
  if(falta.length) return { ok: false, falta };
  Dono.comSemente('temp|' + div.id + '|' + p.ano, () => Dono.em(div, () => Chefe.comecarTemporada()));
  /* o calendário do dono: em que semana cai cada etapa */
  const sea = div.C.temporada;
  div.cal = sea.calendar.map((e, i) => ({ r: i + 1, sem: Dono.semanaDaEtapa(i, sea.calendar.length), gp: e.gp, circ: e.circ, cc: e.cc, type: e.type }));
  div.relat = [];
  return { ok: true };
};
/* uma etapa: corrida instantânea, com semente, e o relatório do dono */
Div.correr = function(div){
  const p = Dono.p;
  const sea = div.C && div.C.temporada;
  if(!sea || sea.round >= sea.calendar.length) return null;
  const r0 = sea.round;
  const q = Div.qualidade(div);
  return Dono.comSemente('corr|' + div.id + '|' + p.ano + '|' + r0, () => Dono.em(div, C => {
    const g = Dono.rnd('op|' + div.id + '|' + p.ano + '|' + r0);
    /* o fim de semana pelo chefe: pacotes, peças e acerto */
    const X = Dono.Decisoes, corte = div.politica.corte === p.ano;
    if(Chefe.janelaPacote && Chefe.janelaPacote() != null && C.caixa > 0 && (!X || X.chefeLeva(div, Chefe.janelaPacote())) && g.chance(.25 + q * .4)){
      const ar = Chefe.areasAtivas().filter(x => x !== 'futuro');
      const pesos = Chefe.pesos(C.ano);
      const area = q > .5 ? ar.slice().sort((a, b) => (pesos[b] || 0) - (pesos[a] || 0))[0] : g.pick(ar);
      Chefe.levarPacote(area, q > .7 ? 2 : 1);
    }
    if(Pecas.ativo()){
      const P = Pecas.P();
      if(C.caixa > 0 && !corte && g.chance(.2 + q * .35)){
        const ps = Pecas.partes();
        const parte = g.pick(ps);
        const focos = Object.keys(Pecas.PARTES[parte].w);
        Pecas.projetar(parte, q > .55 ? focos[0] : g.pick(focos), q > .75 ? 1 : 0);
      }
      P.proj.filter(x => x.st === 'pronto').forEach(x => { if(X) X.projetoPronto(div, C, x); if(x.dif > 0 && C.caixa > 0) Pecas.fabricar(x.e, q > .6 ? 2 : 1); else Pecas.arquivar(x.id); });
    }
    if(Acerto.ativo()) [0, 1].forEach(k => { if(g.chance(.35 + q * .65)) Acerto.auto(k); });
    const champAntes = sea.round ? Chefe.posConstrutores(sea, 'EU') : null;
    const rec = Chefe.correr();
    delete rec.tl;
    if(X) X.economia(div, C, rec);
    /* o diretor de logística barateia a operação de cada corrida (transporte, viagens, montagem do box) */
    const lg = Dono.Pessoal.efeito('log');
    if(lg > 0){ Dono.Fin._desc = 'Eficiência logística'; Chefe.lancar('operacao', Math.round(Chefe.M(1.05e6) * .12 * lg)); Dono.Fin._desc = null; rec.dinheiro += Math.round(Chefe.M(1.05e6) * .12 * lg); }
    /* um imprevisto do fim de semana: o chefe escolhe */
    try {
      Chefe.sortearEvento(rec);
      if(C.evento){
        const def = CH_EVENTOS.find(e => e.k === C.evento.k);
        let esc = def.ops.findIndex(o => !o.ch);
        def.ops.forEach((o, i) => { if(o.ch && o.ch * q > .42) esc = i; });
        if(esc < 0) esc = 0;
        /* o pai que paga pela vaga de reserva: o chefe não troca um reserva jovem, formado ou contratado pelo dono */
        if(C.evento.k === 'pagante'){ const res = Chefe.pilotoDe('teste'); if(res && (res.dono || res.devDono || Chefe.idade(res) <= 25)) esc = def.ops.length - 1; }
        /* o imprevisto vira uma decisão do dono; sem lugar na mesa (ou com os domingos do chefe), o chefe resolve */
        if(!X || !X.paddock(div, C, esc)){
          const rs = Chefe.resolverEvento(esc);
          rec.evento = { titulo: def.titulo, op: def.ops[esc].t, txt: (rs && rs.txt) || '' };
        }
      }
    } catch(e){ console.error(e); }
    const rel = Div.relatorio(div, rec, champAntes);
    /* a melhor chegada de cada equipe, só para fechar as apostas do domingo (não vai para o save) */
    const mel = {};
    ((rec.chegada || {}).finish || []).forEach((y, i) => { const t = y && y.f && sea.teams.find(z => z.id === y.f.teamId); if(t && !y.dnf && mel[t.name] == null) mel[t.name] = y.pos || i + 1; });
    Object.defineProperty(rel, '_melhores', { value: mel, enumerable: false });
    div.relat.push(rel);
    return rel;
  }));
};
Div.FORA = { DNPQ: 'não passou da pré-classificação', DNQ: 'ficou fora do corte do grid', DNS: 'não foi liberado para correr' };
/* o que falta para começar o ano, em frase (o motor devolve só o nome da coisa) */
Div.faltaTxt = function(div, falta){
  const n = Dono.em(div, () => Chefe.titulares().filter(x => !x.venceu).length);
  return (falta || Dono.em(div, () => Chefe.pendencias())).map(t => /^dois pilotos titulares/.test(t) ? (n ? 'falta 1 piloto titular com contrato' : 'faltam 2 pilotos titulares com contrato') : /^um fornecedor/.test(t) ? 'falta ' + t : t);
};
/* o relatório do dono: a corrida que a pista deu, sem números inventados */
Div.relatorio = function(div, rec, champAntes){
  const sea = div.C.temporada;
  const ch = rec.chegada || {};
  const fin = (ch.finish || []).slice();
  /* o ritmo: a posição de cada carro nosso no valor de corrida (quem largou), antes de abandonos */
  const porRitmo = fin.slice().sort((a, b) => (b.v || 0) - (a.v || 0));
  const tits = C.pilotos.filter(y => y.papel === 'titular').length ? Chefe.titulares() : [];
  const nossos = rec.nossos.map(x => {
    const f = fin.find(y => y.f && y.f.name === x.nome);
    /* o titular que ele substitui, se houver */
    const dono = f && f.f && f.f.carro != null ? tits[f.f.carro] : null, lugar = dono && dono.id !== f.f.pid && dono.nome !== x.nome ? dono.nome : null;
    const ritmo = f ? porRitmo.indexOf(f) + 1 : null;
    return Object.assign({}, x, { ritmo }, lugar ? { lugar } : {});
  });
  return {
    r: rec.r, gp: rec.gp, circ: rec.circ, cc: rec.cc, type: rec.type, chuva: !!rec.wet,
    nossos, pts: rec.pts, venc: rec.venc, pole: rec.pole,
    /* quem estava inscrito e não largou (pré-classificação, corte do grid ou veto): sem isto o carro some do relatório */
    fora: (rec.naoLargaram || []).map(x => ({ nome: x.nome, k: x.k })),
    top: (rec.top || []).slice(0, 10).map(t => ({ n: t.n, t: t.t, pos: t.pos, dnf: t.dnf, me: t.me })),
    notas: rec.notas || [], lesoes: rec.lesoes || [], evento: rec.evento || null,
    champ: rec.champ, champAntes, n: sea.teams.length,
    dinheiro: Math.round(rec.dinheiro || 0), largaram: fin.length
  };
};
/* fim do ano de uma divisão: o balanço do motor do chefe */
Div.balanco = function(div){
  const p = Dono.p;
  const b = Dono.comSemente('bal|' + div.id + '|' + p.ano, () => Dono.em(div, C => {
    const bal = Chefe.fimDeTemporada();
    /* teto de gastos estourado: o chefe declara (esconder não é decisão de funcionário) */
    if(bal.estouro) bal.tetoTxt = Chefe.resolverTeto('declarar');
    /* falência da divisão: o grupo cobre, se puder (o motor do chefe só registra) */
    if(bal.falencia){ bal.falenciaGrupo = true; C.balanco.falencia = null; }
    return bal;
  }));
  /* guarda as corridas do ano em resumo (as últimas cinco temporadas) */
  div.arquivo.push({ ano: p.ano, cat: div.C.hist.length ? div.C.hist[div.C.hist.length - 1].cat : div.cat, relat: (div.relat || []).map(x => ({ r: x.r, gp: x.gp, cc: x.cc, nossos: x.nossos.map(n => ({ nome: n.nome, pos: n.pos, dnf: n.dnf, pts: n.pts })), venc: x.venc, champ: x.champ })) });
  if(div.arquivo.length > 5) div.arquivo.shift();
  div.ultimoBalanco = { ano: p.ano, pos: b.reg.pos, n: b.reg.n, pts: b.reg.pts, v: b.reg.v, pod: b.reg.pod, poles: b.reg.poles, premio: Math.round(b.premio || 0), campeao: !!(b.reg.pos === 1), pilotoCampeao: !!b.nossoCampeao, campeaoPiloto: b.reg.campeaoPiloto, campeaoEq: b.reg.campeaoEq, pilotos: b.reg.pilotos, cat: b.reg.cat, teto: b.tetoTxt || null };
  return b;
};
Div.novoAno = function(div){
  Dono.comSemente('ano|' + div.id + '|' + Dono.p.ano, () => Dono.em(div, C => {
    if(C.fase === 'balanco') Chefe.proximoAno();
    if(C.inv){ C.inv.patro = []; C.inv.investidores = []; C.inv.convites = []; }
  }));
  div.cat = div.C.cat;
  div.cal = []; div.relat = [];
};

/* ═══ SUBIR DE CATEGORIA ═══ a mesma regra do modo chefe, decidida pelo dono */
Div.opcaoSubir = function(div){
  return Dono.em(div, C => C.fase === 'inverno' && C.inv ? C.inv.subir : null);
};
Div.subir = function(div){
  const p = Dono.p;
  const op = Div.opcaoSubir(div);
  if(!op || !op.ok) return { ok: false, t: 'A divisão ainda não pode subir.' };
  /* a holding manda o dinheiro da subida antes; o motor do chefe cobra dentro da divisão */
  const falta = Math.max(0, op.custo - div.C.caixa + Div.custoAnual(div.sk, op.alvo, p.ano, p.org.cc) * .3);
  if(falta > p.fin.caixa) return { ok: false, t: 'Falta dinheiro na holding: a subida pede ' + Dono.Fin.fmt(falta) + '.' };
  if(falta > 0) Dono.Fin.transferir(div, Math.round(falta), 'subida para a ' + op.alvo);
  const res = Dono.comSemente('subir|' + div.id + '|' + p.ano, () => Dono.em(div, C => { const r = Chefe.subir(false); if(C.inv){ C.inv.patro = []; C.inv.investidores = []; } return r; }));
  if(res.ok){ div.cat = div.C.cat; Dono.noticia(div.nome + ' sobe para a ' + div.cat + '.', 'g'); div.nome = div.real ? div.nome : div.nome; }
  return res;
};

})();
