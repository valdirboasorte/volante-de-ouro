/* ═══ MODO PROPRIETÁRIO · agenda, decisões e o mercado ═══ */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;

/* ═══ A AGENDA ═══ os compromissos com data: obras, prazos, reuniões, renovações */
const Ag = Dono.Agenda = {};
Ag.marcar = function(o){
  const p = Dono.p;
  const x = Object.assign({ id: Dono.id('a'), feito: false }, o);
  p.agenda.push(x);
  p.agenda.sort((a, b) => a.ano - b.ano || a.sem - b.sem);
  return x;
};
Ag.vencidos = function(){
  const p = Dono.p;
  return p.agenda.filter(x => !x.feito && (x.ano < p.ano || (x.ano === p.ano && x.sem <= p.sem)));
};
Ag.semana = function(){
  Ag.vencidos().forEach(x => { x.feito = true; });
  const p = Dono.p;
  p.agenda = p.agenda.filter(x => !x.feito || (x.ano >= p.ano - 1));
};
/* o que vem pela frente: agenda + corridas + prazos de decisões, em ordem */
Ag.proximos = function(n){
  const p = Dono.p;
  const L = [];
  p.agenda.filter(x => !x.feito).forEach(x => L.push({ ano: x.ano, sem: x.sem, tipo: x.tipo, txt: x.txt }));
  Dono.Div.ativas().forEach(d => (d.cal || []).forEach(e => { if(d.C && d.C.temporada && e.r > d.C.temporada.round) L.push({ ano: p.ano, sem: e.sem, tipo: 'corrida', txt: Dono.nomeGP(e.gp), div: d.id, cc: e.cc }); }));
  (p.caixaEntrada || []).filter(e => e.status === 'aberto' && e.prazo).forEach(e => L.push({ ano: e.prazo.ano, sem: e.prazo.sem, tipo: 'prazo', txt: 'Prazo: ' + e.titulo }));
  if(p.fase === 'inverno'){
    L.push({ ano: p.ano, sem: Dono.SEM_INI, tipo: 'temporada', txt: 'Começo da temporada' });
    Dono.Div.ativas().forEach(d => L.push({ ano: p.ano, sem: Dono.SEM_INI - 2, tipo: 'ag', txt: 'Lançamento do carro de ' + p.ano + ' · ' + d.nome }));
  }
  /* contratos que vencem no fim do ano: patrocínio e pessoal */
  Dono.Patro.ativos().filter(c => c.fim === p.ano).forEach(c => L.push({ ano: p.ano, sem: Dono.SEM_BALANCO, tipo: 'ag', txt: 'Vence o contrato da ' + Dono.Patro.marca(c.marca).nome }));
  Object.values(p.pessoas).filter(x => x.status === 'ativo' && x.ate === p.ano).forEach(x => L.push({ ano: p.ano, sem: Dono.SEM_BALANCO, tipo: 'ag', txt: 'Vence o contrato de ' + x.nome + ' (' + Dono.Pessoal.nomeCargo(x).toLowerCase() + ')' }));
  if(p.fase === 'temporada') L.push({ ano: p.ano, sem: Dono.SEM_BALANCO, tipo: 'balanco', txt: 'Balanço do ano' });
  return L.filter(x => x.ano > p.ano || (x.ano === p.ano && x.sem >= p.sem)).sort((a, b) => a.ano - b.ano || a.sem - b.sem || (a.tipo === 'corrida' ? -1 : 1)).slice(0, n || 12);
};

/* ═══ AS DECISÕES ═══
   O que chega à mesa do dono: pedidos do pessoal, propostas de investidores
   e fabricantes, oportunidades de compra, disputas comerciais, aprovações
   de contrato. Cada uma tem prazo: se o dono não decide, vale a opção
   marcada como padrão. Poucas e relevantes, não uma fila infinita. */
const Ev = Dono.Eventos = {};
Ev.LIMITE_ABERTOS = 6;
Ev.abrir = function(o){
  const p = Dono.p;
  if(Ev.pendente(o.tipo, o.ref)) return null;
  if(p.caixaEntrada.filter(e => e.status === 'aberto').length >= Ev.LIMITE_ABERTOS && !o.urgente) return null;
  const prazo = o.prazo || Dono.Eng.somarSemanas(p.ano, p.sem || 1, o.semanas || 4);
  const e = Object.assign({ id: Dono.id('e'), status: 'aberto', ano: p.ano, sem: p.sem, prazo, padrao: (o.ops && o.ops[o.ops.length - 1].k) }, o);
  p.caixaEntrada.unshift(e);
  if(p.caixaEntrada.length > 60) p.caixaEntrada.length = 60;
  return e;
};
Ev.pendente = (tipo, ref) => Dono.p.caixaEntrada.some(e => e.status === 'aberto' && e.tipo === tipo && (ref == null || e.ref === ref));
Ev.abertos = () => Dono.p.caixaEntrada.filter(e => e.status === 'aberto');
Ev.resolver = function(id, k){
  const p = Dono.p, e = p.caixaEntrada.find(x => x.id === id);
  if(!e || e.status !== 'aberto') return '';
  let r = '';
  try {
    if(e.tipo === 'aumento' || e.tipo === 'demissao' || e.tipo === 'assedio' || e.tipo === 'renovacao') r = Dono.Pessoal.resolver(e, k);
    else if(Ev.TIPOS[e.tipo] && Ev.TIPOS[e.tipo].resolver) r = Ev.TIPOS[e.tipo].resolver(e, k) || '';
  } catch(err){ console.error(err); r = 'Não foi possível concluir.'; }
  e.status = 'resolvido'; e.escolha = k; e.resultado = r;
  if(r && e.tipo !== 'janela') Dono.desfecho(e.titulo, e.automatico ? 'Sem resposta, valeu o padrão' : (e.ops.find(o => o.k === k) || {}).t, r);
  return r;
};
/* prazos vencidos: vale o padrão */
Ev.semana = function(){
  const p = Dono.p;
  Ev.abertos().forEach(e => {
    if(e.prazo && (e.prazo.ano < p.ano || (e.prazo.ano === p.ano && e.prazo.sem <= p.sem))){
      /* quem resolve é o prazo, não o clique: nada de levar o dono para outra tela */
      e.automatico = true;
      const r = Ev.resolver(e.id, e.padrao);
      if(r && e.tipo !== 'janela') Dono.noticia('Sem resposta do dono, valeu o padrão: ' + r, '');
    }
  });
  Ev.sortear();
};
Ev.TIPOS = {
  investidor: {
    resolver(e, k){
      if(k !== 'aceitar') return 'A proposta do investidor foi recusada.';
      Dono.Fin.diluir(e.dados.pct, e.dados.valor, e.dados.quem);
      return e.dados.quem + ' compra ' + e.dados.pct + '% da organização por ' + Dono.Fin.fmt(e.dados.valor) + '.';
    }
  },
  fabricante: {
    resolver(e, k){
      const p = Dono.p, div = Dono.Div.porId(e.dados.div);
      if(k !== 'aceitar' || !div || div.status !== 'ativa') return 'A parceria com a ' + e.dados.marca + ' não foi adiante.';
      Dono.Fin.naDivisao(div, 'tecnologia', e.dados.valor, 'Parceria técnica: ' + e.dados.marca);
      Dono.Rep.mexer('tecnica', 3, 'parceria com fabricante');
      div.parceria = { marca: e.dados.marca, ate: p.ano + 2 };
      return 'A ' + e.dados.marca + ' entra como parceira técnica da ' + div.nome + ' (' + Dono.Fin.fmt(e.dados.valor) + ' e apoio de engenharia).';
    }
  },
  compraDivisao: {
    resolver(e, k){
      const div = Dono.Div.porId(e.dados.div);
      if(k !== 'vender' || !div || div.status !== 'ativa') return 'A organização recusa vender a ' + (div ? div.nome : 'divisão') + '.';
      Dono.Div.vender(div, e.dados.preco, e.dados.org);
      return 'A ' + div.nome + ' foi vendida para a ' + e.dados.org + '.';
    }
  },
  disputa: {
    resolver(e, k){
      const div = Dono.Div.porId(e.dados.div);
      if(k === 'acordo'){ if(div && div.status === 'ativa') Dono.Fin.naDivisao(div, 'outros', -e.dados.valor, 'Acordo comercial'); else Dono.Fin.holding('outros', -e.dados.valor, 'Acordo comercial'); return 'Acordo fechado por ' + Dono.Fin.fmt(e.dados.valor) + '.'; }
      const jur = Dono.Pessoal.efeito('jur');
      if(Dono.sorte('disp|' + e.id) < .35 + jur * .45){ Dono.Rep.mexer('empresarial', 1, 'disputa vencida'); return 'A organização vence a disputa na justiça.'; }
      const v = Math.round(e.dados.valor * 1.8);
      if(div && div.status === 'ativa') Dono.Fin.naDivisao(div, 'outros', -v, 'Condenação na disputa'); else Dono.Fin.holding('outros', -v, 'Condenação na disputa');
      Dono.Rep.mexer('empresarial', -3, 'disputa perdida');
      return 'A organização perde na justiça e paga ' + Dono.Fin.fmt(v) + '.';
    }
  },
  aprovarPiloto: {
    resolver(e, k){
      const div = Dono.Div.porId(e.dados.div);
      if(k !== 'aprovar' || !div) return 'O dono vetou a contratação de ' + e.dados.nome + '.';
      e.status = 'aprovado';
      const r = Dono.em(div, C => {
        const x = (C.inv && C.inv.mercado || []).find(y => y.nome === e.dados.nome);
        if(!x) return e.dados.nome + ' já não está no mercado.';
        const res = Chefe.negociar(x, { sal: 1, anos: e.dados.anos || 2, n1: false, papel: 'titular' });
        return res.ok ? e.dados.nome + ' assina com a ' + div.nome + '.' : e.dados.nome + ' recusou a proposta.';
      });
      return r;
    }
  },
  oportunidade: {
    resolver(e, k){
      if(k !== 'ver') return 'A oportunidade passou.';
      Dono.UI && Dono.UI.ir && setTimeout(() => Dono.UI.ir('expansao'), 0);
      return 'A oportunidade está na tela de expansão.';
    }
  },
  regulamento: { resolver(){ return ''; } },
  crise: {
    resolver(e, k){
      if(k === 'cortar'){
        /* vale até o fim do ano: sem peças nem pacotes, e a operação de cada corrida mais barata */
        Dono.Div.ativas().forEach(d => { d.politica.corte = Dono.p.ano; });
        Dono.p.fin.marketing = 0;
        return 'Corte de custos até o fim do ano: nada de peças novas, marketing suspenso e cada corrida custa 12% menos.';
      }
      const x = e.dados || {};
      if(k === 'emprestimo'){ if(Dono.Fin.caixaTotal() >= 0) return 'O caixa já está no azul: o empréstimo não foi preciso.'; const of = x.emprestimo || Ev.creditoDe(-Dono.Fin.caixaTotal()); if(of){ Dono.Fin.tomar(of); return 'Empréstimo de emergência: ' + Dono.Fin.fmt(of.principal) + '.'; } return 'Nenhum banco quis emprestar.'; }
      if(k === 'piloto' && x.piloto) return Ev.TIPOS.vendaPiloto.resolver({ id: e.id, dados: x.piloto }, 'vender');
      if(k === 'socio' && x.socio){ Dono.Fin.diluir(x.socio.pct, x.socio.valor, 'socorro na crise'); Dono.noticia('Um sócio entra com ' + Dono.Fin.fmt(x.socio.valor) + ' por ' + x.socio.pct + '% da organização.', ''); return 'O sócio entra com ' + Dono.Fin.fmt(x.socio.valor) + ' por ' + x.socio.pct + '% da organização.'; }
      return 'O dono vai resolver a crise pelas telas de finanças e de expansão.';
    }
  }
};
/* os acontecimentos da semana: pouco frequentes e com consequência */
Ev.sortear = function(){
  const p = Dono.p;
  const g = Dono.rnd('evsem|' + p.ano + '|' + p.sem);
  if(g.f() > .08) return;
  const divs = Dono.Div.ativas();
  const opcoes = [];
  /* um investidor quer entrar (mais comum para quem tem pouco dinheiro e algum resultado) */
  /* quem disse não a um sócio tem um ano de sossego (na crise, eles voltam) */
  if(p.dono.part > 30 && (p.crise || p.investidorUlt == null || p.ano * 52 + p.sem - p.investidorUlt >= 52)) opcoes.push({ w: p.rep.esportiva > 25 ? 1.2 : .6, f(){
    p.investidorUlt = p.ano * 52 + p.sem;
    const valor = Dono.Fin.valorEmpresa().total;
    if(valor <= 0) return;
    const pct = g.int(10, 30);
    const preco = Dono.arred(valor * pct / 100 * (.85 + g.f() * .35), 100000);
    const quem = g.pick(['Um fundo de investimentos', 'Um investidor do Golfo', 'Um grupo de tecnologia', 'Um banco de investimento', 'Uma família de empresários']);
    Ev.abrir({ tipo: 'investidor', titulo: quem + ' quer comprar ' + pct + '%', txt: quem + ' oferece ' + Dono.Fin.fmt(preco) + ' por ' + pct + '% da organização. O dinheiro entra na holding; você fica com ' + Math.round(p.dono.part * (100 - pct) / 100) + '%.' + (p.dono.part * (100 - pct) / 100 < 50 ? ' Abaixo de 50%, um conselho de sócios passa a cobrar resultado.' : ''),
      ops: [{ k: 'aceitar', t: 'Aceitar' }, { k: 'recusar', t: 'Recusar' }], dados: { pct, valor: preco, quem }, semanas: 5 });
  } });
  /* um fabricante propõe parceria técnica a uma divisão */
  if(divs.length) opcoes.push({ w: .8, f(){
    const d = g.pick(divs);
    const fabs = Dono.Patro.marcas().filter(m => m.setor === 'automotivo' && Dono.Patro.existe(m, p.ano) && Dono.Patro.situacao(m, d).ok && m.porte >= 3);
    if(!fabs.length || d.parceria && d.parceria.ate >= p.ano) return;
    const m = g.pick(fabs);
    const valor = Dono.em(d, () => Dono.arred(Chefe.M(g.entre(3e6, 9e6)), 10000));
    Ev.abrir({ tipo: 'fabricante', ref: d.id, titulo: m.nome + ' propõe parceria técnica', txt: 'A ' + m.nome + ' quer ser parceira técnica da ' + d.nome + ': ' + Dono.Fin.fmt(valor) + ' em dinheiro e apoio de engenharia por duas temporadas (simulação).', ops: [{ k: 'aceitar', t: 'Aceitar a parceria' }, { k: 'recusar', t: 'Recusar' }], dados: { div: d.id, marca: m.nome, valor }, semanas: 4 });
  } });
  /* uma rival quer comprar uma divisão */
  if(divs.length >= 1 && Dono.Mercado) opcoes.push({ w: p.crise ? 2.5 : .35, f(){
    const d = g.pick(divs), org = Dono.Mercado.orgAleatoria(g);
    if(!org) return;
    /* uma proposta de compra por divisão por temporada (na crise, as rivais farejam mais) */
    if(!p.crise && d.ultOfertaCompra === p.ano) return;
    d.ultOfertaCompra = p.ano;
    const v = Dono.Fin.valorDivisao(d).total;
    const preco = Dono.arred(Dono.Div.tetoOferta(d, v * (p.crise ? .8 + g.f() * .25 : 1.05 + g.f() * .3)), 100000);
    Ev.abrir({ tipo: 'compraDivisao', ref: d.id, titulo: org.nome + ' quer comprar a ' + d.nome, txt: 'A ' + org.nome + ' oferece ' + Dono.Fin.fmt(preco) + ' pela ' + d.nome + ' inteira (pilotos, estrutura e vaga). O dinheiro entraria na holding.', ops: [{ k: 'vender', t: 'Vender' }, { k: 'recusar', t: 'Recusar' }], dados: { div: d.id, preco, org: org.nome }, semanas: 3 });
  } });
  /* uma disputa comercial com um patrocinador */
  const ct = Dono.Patro.ativos().filter(c => c.sat < 45);
  if(ct.length) opcoes.push({ w: .7, f(){
    const c = g.pick(ct), m = Dono.Patro.marca(c.marca);
    const valor = Dono.arred(c.valor * g.entre(.08, .2), 1000);
    Ev.abrir({ tipo: 'disputa', ref: c.id, titulo: m.nome + ' cobra uma indenização', txt: 'A ' + m.nome + ' diz que a exposição prometida não foi entregue e cobra ' + Dono.Fin.fmt(valor) + '. É possível fazer um acordo ou brigar na justiça (o diretor jurídico ajuda).', ops: [{ k: 'acordo', t: 'Fazer acordo' }, { k: 'justica', t: 'Ir à justiça' }], dados: { div: c.div, valor }, semanas: 4 });
  } });
  /* uma equipe real à venda, abaixo do preço */
  if(p.ano > Engine.HORIZONTE || g.chance(.5)) opcoes.push({ w: .5, f(){
    const sk = g.pick(SERIES_KEYS.filter(k => SERIES[k].from <= p.ano));
    const L = Dono.Div.aVenda(sk, p.ano);
    if(!L.length) return;
    const t = g.pick(L);
    Ev.abrir({ tipo: 'oportunidade', ref: sk + t.idx, titulo: 'A ' + t.nome + ' está à venda', txt: 'O dono da ' + t.nome + ' (' + SERIES[sk].name + ') procura comprador e pede ' + Dono.Fin.fmt(t.preco) + ' (estimativa do jogo).', ops: [{ k: 'ver', t: 'Ver na expansão' }, { k: 'ignorar', t: 'Ignorar' }], dados: { sk, idx: t.idx }, semanas: 6 });
  } });
  const esc = g.pesado(opcoes, o => o.w);
  if(esc) esc.f();
};
/* o crédito que cobre o buraco: a menor oferta que basta ou, se nenhuma basta, a maior */
Ev.creditoDe = function(buraco){ const L = Dono.Fin.ofertasEmprestimo(); return L.find(o => o.principal >= buraco * 1.1) || L[L.length - 1] || null; };
/* as saídas de uma crise, cada uma com o seu preço: vender quem vale mais, dividir a empresa,
   dever ao banco ou apertar o cinto */
Ev.crise = function(){
  const buraco = Math.max(1, -Dono.Fin.caixaTotal()), dados = {}, ops = [], fmt = Dono.Fin.fmt;
  if(Dono.MP && Dono.MP.valorPiloto){
    let top = null;
    Dono.Div.ativas().forEach(d => { if(d.C) d.C.pilotos.filter(x => x.papel !== 'fora').forEach(x => { const v = Math.round(Dono.MP.valorPiloto(x, d) * .9 / 1000) * 1000; if(v > 0 && (!top || v > top.valor)) top = { div: d.id, nome: x.nome, valor: v, quem: 'uma equipe rival', tit: x.papel === 'titular' }; }); });
    if(top && top.valor >= buraco * .1){
      const d = Dono.Div.porId(top.div), vazio = top.tit && !Dono.em(d, C => Dono.MP.herdeiro(C));
      dados.piloto = top; ops.push({ k: 'piloto', t: 'Vender ' + top.nome + ' por ' + fmt(top.valor), d: 'Cobre ' + Math.min(100, Math.round(top.valor / buraco * 100)) + '% do buraco.' + (vazio ? ' Sem reserva pronto: o carro corre com um piloto de aluguel.' : top.tit ? ' O reserva assume o carro.' : '') });
    }
  }
  const ve = Dono.Fin.valorEmpresa(), ativos = Math.max(0, ve.total - ve.caixa);
  if(ativos > 0){ const valor = Dono.arred(buraco * 1.25, 1000), pct = Math.ceil(valor * 1.1 / ativos * 100); if(pct <= 49){ dados.socio = { pct: Math.max(5, pct), valor }; ops.push({ k: 'socio', t: 'Trazer um sócio: ' + fmt(valor) + ' por ' + dados.socio.pct + '%', d: 'Cobre tudo com folga. Você fica com ' + Math.round(Dono.p.dono.part * (100 - dados.socio.pct) / 100) + '% da organização.' }); } }
  const cr = Ev.creditoDe(buraco);
  if(cr){ dados.emprestimo = cr; ops.push({ k: 'emprestimo', t: 'Empréstimo de ' + fmt(cr.principal), d: 'Parcelas de ' + fmt(cr.parcela) + ' por mês.' }); }
  if(Dono.p.fase === 'temporada' && !Dono.Div.ativas().every(d => d.politica.corte === Dono.p.ano)) ops.push({ k: 'cortar', t: 'Cortar custos agora', d: 'Sem peças novas nem marketing até o fim do ano; cada corrida custa 12% menos. Sozinho, raramente basta.' });
  ops.push({ k: 'manual', t: 'Resolver pelas telas', d: 'Vender uma divisão, mexer no quadro ou negociar patrocínio por conta própria.' });
  Ev.abrir({ tipo: 'crise', titulo: 'Crise financeira', urgente: true, txt: 'Faltam ' + fmt(buraco) + ' no caixa do grupo. Há ' + Dono.Fin.LIMITE_CRISE_SEMANAS + ' semanas para resolver: cortar custos, tomar crédito, vender um ativo ou trazer um investidor. Se o buraco continuar maior que a organização, é falência.',
    ops, dados, semanas: 3 });
};

/* ═══ O MERCADO: as outras organizações ═══
   Cada equipe real da categoria de uma divisão é uma organização rival, com
   uma personalidade (do jogo). Elas disputam marcas e pessoas, fazem
   propostas e compram. Até o último ano documentado, os acertos comerciais
   delas não ganham nome (para não inventar história): a marca aparece só
   como ocupada; depois disso, a simulação diz quem fechou com quem. */
const Mer = Dono.Mercado = {};
Mer.PERSONALIDADES = {
  conservadora: { n: 'Conservadora', lance: .9, assedio: .6, marcas: .7 },
  agressiva:    { n: 'Agressiva', lance: 1.25, assedio: 1.6, marcas: 1.3 },
  tecnologica:  { n: 'Tecnológica', lance: 1, assedio: 1.2, marcas: .9 },
  cautelosa:    { n: 'Financeiramente cautelosa', lance: .8, assedio: .5, marcas: .6 },
  resultados:   { n: 'Focada em resultados', lance: 1.1, assedio: 1.3, marcas: 1.1 },
  talentos:     { n: 'Formadora de talentos', lance: .95, assedio: .8, marcas: .8 },
  expansao:     { n: 'Expansão internacional', lance: 1.15, assedio: 1, marcas: 1.2 }
};
Mer.iniciar = function(){
  const p = Dono.p;
  p.mercado = p.mercado || { orgs: {}, marcas: {}, noticias: [] };
};
/* as organizações rivais do ano: as equipes da categoria de cada divisão */
Mer.orgs = function(){
  const p = Dono.p;
  const out = [];
  const vistos = new Set();
  Dono.Div.ativas().forEach(d => {
    const teams = d.C && d.C.temporada ? d.C.temporada.teams : Dono.em(d, () => Chefe.ehTopo() ? Chefe.equipesIA(d.C.ano) : Chefe.equipesJunior(d.C.ano));
    (teams || []).filter(t => t.id !== 'EU' && !t.humana).forEach(t => {
      if(vistos.has(t.name)) return; vistos.add(t.name);
      const k = Object.keys(Mer.PERSONALIDADES);
      const perso = k[Dono.fnv(t.name + '|' + d.sk) % k.length];
      const o = p.mercado.orgs[t.name] || (p.mercado.orgs[t.name] = { nome: t.name, perso, desde: p.ano });
      out.push(Object.assign({ sk: d.sk, cat: d.cat, str: t.str, cor: t.color }, o));
    });
  });
  return out;
};
Mer.orgAleatoria = function(g){ const L = Mer.orgs(); return L.length ? g.pick(L) : null; };
/* o inverno do mercado: as rivais fecham com marcas (a partir da simulação) */
Mer.inverno = function(){
  const p = Dono.p;
  const g = Dono.rnd('merc|' + p.ano);
  Object.keys(p.mercado.marcas).forEach(id => { if(p.mercado.marcas[id].ate < p.ano) delete p.mercado.marcas[id]; });
  const orgs = Mer.orgs();
  if(!orgs.length) return;
  const livres = Dono.Patro.marcas().filter(m => Dono.Patro.existe(m, p.ano) && !p.mercado.marcas[m.id] && !Dono.Patro.ativos().some(c => c.marca === m.id));
  const n = Math.min(livres.length, Math.round(orgs.length * .6));
  for(let i = 0; i < n; i++){
    const o = g.pick(orgs), perso = Mer.PERSONALIDADES[o.perso];
    if(!g.chance(.35 * perso.marcas)) continue;
    const m = g.pesado(livres.filter(x => !p.mercado.marcas[x.id]), x => x.porte * (x.hist.some(h => h.sk === o.sk) ? 2 : 1) * (o.str / 70));
    if(!m) continue;
    const ate = p.ano + g.int(1, 3);
    const anon = p.ano <= Engine.HORIZONTE;
    p.mercado.marcas[m.id] = { eq: anon ? 'outra equipe da categoria' : o.nome, sk: o.sk, ate };
    if(!anon) Mer.noticia(o.nome + ' fecha patrocínio com a ' + m.nome + ' até ' + ate + ' (simulação).');
  }
};
Mer.noticia = function(t){ const p = Dono.p; p.mercado.noticias.unshift({ ano: p.ano, sem: p.sem, t }); if(p.mercado.noticias.length > 60) p.mercado.noticias.length = 60; };
/* a disputa por uma equipe à venda: uma rival pode cobrir o seu lance */
Mer.disputarCompra = function(sk, idx, preco){
  const p = Dono.p;
  const g = Dono.rnd('lance|' + sk + '|' + idx + '|' + p.ano + '|' + p.sem);
  const orgs = Mer.orgs().filter(o => o.sk === sk);
  const rival = orgs.length ? g.pick(orgs) : null;
  if(!rival) return null;
  const perso = Mer.PERSONALIDADES[rival.perso];
  if(g.f() < .22 * perso.lance) return { rival: rival.nome, preco: Dono.arred(preco * (1.08 + g.f() * .15), 100000) };
  return null;
};

})();
