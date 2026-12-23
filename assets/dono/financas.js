/* ═══ MODO PROPRIETÁRIO · finanças ═══
   Um diário só para o grupo inteiro. Cada divisão tem o caixa dela (o C.caixa
   do motor do modo chefe) e a holding tem o caixa do grupo (p.fin.caixa).
   Tudo o que a divisão lança no livro dela (salário, prêmio, operação,
   patrocínio...) passa por Chefe.lancar, que aqui ganha um ouvinte: o
   lançamento cai também no diário do grupo, com semana, mês, divisão e conta.
   Transferências entre a holding e uma divisão saem de um lado e entram no
   outro com a mesma referência; no consolidado elas se anulam (conta
   "interno"), então nada é contado duas vezes. Dinheiro nenhum aparece sem
   uma conta de origem. */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;

const Fin = Dono.Fin = {};

/* ── o plano de contas ──
   g: receita | despesa | capital (dinheiro que não é resultado: empréstimo,
   aporte, compra e venda de ativos) | interno (entre holding e divisão) */
Fin.CONTAS = {
  patrocinio:   { n:'Patrocínios', g:'receita' },
  premio:       { n:'Premiação', g:'receita' },
  pagantes:     { n:'Pilotos pagantes', g:'receita' },
  merch:        { n:'Merchandising', g:'receita' },
  licencas:     { n:'Produtos licenciados', g:'receita' },
  eventos:      { n:'Hospitalidade e eventos', g:'receita' },
  tecnologia:   { n:'Venda de tecnologia', g:'receita' },
  componentes:  { n:'Fornecimento de componentes', g:'receita' },
  veiculos:     { n:'Venda de carros de rua', g:'receita' },
  transferencias:{ n:'Transferências de pilotos', g:'receita' },
  dividendosRec:{ n:'Dividendos de participações', g:'receita' },
  dono:         { n:'Aporte do dono anterior', g:'receita' },
  salarios:     { n:'Salários de pilotos', g:'despesa' },
  staff:        { n:'Engenharia (salários)', g:'despesa' },
  pessoal:      { n:'Executivos e chefes de equipe', g:'despesa' },
  operacao:     { n:'Operação de corrida e logística', g:'despesa' },
  desenvolvimento:{ n:'Desenvolvimento do carro', g:'despesa' },
  pesquisa:     { n:'Pesquisa e desenvolvimento', g:'despesa' },
  motor:        { n:'Motores', g:'despesa' },
  instalacoes:  { n:'Instalações', g:'despesa' },
  sede:         { n:'Sede e estrutura corporativa', g:'despesa' },
  academia:     { n:'Academia de pilotos', g:'despesa' },
  reparos:      { n:'Reparos', g:'despesa' },
  marketing:    { n:'Marketing', g:'despesa' },
  seguros:      { n:'Seguros', g:'despesa' },
  inscricao:    { n:'Inscrições e taxas', g:'despesa' },
  fabricacao:   { n:'Fabricação industrial', g:'despesa' },
  juros:        { n:'Juros', g:'despesa' },
  multas:       { n:'Multas', g:'despesa' },
  rescisoes:    { n:'Rescisões de contrato', g:'despesa' },
  dividendos:   { n:'Dividendos a sócios', g:'despesa' },
  banco:        { n:'Parcela de empréstimo da divisão', g:'despesa' },
  outros:       { n:'Outros', g:'despesa' },
  investidor:   { n:'Investidores', g:'capital' },
  aporte:       { n:'Capital do dono', g:'capital' },
  emprestimo:   { n:'Empréstimos recebidos', g:'capital' },
  amortizacao:  { n:'Amortização de dívidas', g:'capital' },
  compra:       { n:'Compra de ativos', g:'capital' },
  venda:        { n:'Venda de ativos', g:'capital' },
  obras:        { n:'Obras', g:'capital' },
  grupo:        { n:'Repasse do grupo', g:'interno' },
  repasse:      { n:'Repasse às divisões', g:'interno' }
};
Fin.conta = k => Fin.CONTAS[k] || { n: k, g: 'despesa' };
/* lançamentos que o motor do chefe faz com valor positivo numa conta de despesa (um estorno) continuam na conta deles */
Fin.grupoDe = (k, v) => { const c = Fin.conta(k); return c.g; };

/* ── o diário ──
   p.fin.mes['2026-03']['div|conta'] = soma do mês; p.fin.anual['2026']['div|conta'];
   p.fin.extrato: os últimos lançamentos, com descrição (os mais novos primeiro).
   Meses de anos antigos são resumidos no ano (fechar o ano guarda os 3 últimos). */
Fin.iniciar = function(p, caixa){
  p.fin = { caixa: Math.round(caixa), mes: {}, anual: {}, extrato: [], dividas: [], historico: [], capital: Math.round(caixa), cobertura: true, marketing: 0 };
};
Fin.chaveMes = (ano, mes) => ano + '-' + (mes < 10 ? '0' : '') + mes;
Fin.registrar = function(div, conta, v, desc){
  const p = Dono.p; if(!p || !v) return;
  const mes = Dono.mesDaSemana(p.ano, p.sem || 1);
  const km = Fin.chaveMes(p.ano, mes), k = (div || 'grupo') + '|' + conta;
  const M = p.fin.mes[km] = p.fin.mes[km] || {};
  M[k] = (M[k] || 0) + v;
  const A = p.fin.anual[p.ano] = p.fin.anual[p.ano] || {};
  A[k] = (A[k] || 0) + v;
  /* no extrato, lançamentos iguais na mesma semana viram uma linha só */
  const e0 = p.fin.extrato[0];
  if(e0 && e0.ano === p.ano && e0.sem === p.sem && e0.div === (div || null) && e0.conta === conta && e0.desc === (desc || null)) e0.v += v;
  else {
    p.fin.extrato.unshift({ ano: p.ano, sem: p.sem, div: div || null, conta, v, desc: desc || null });
    if(p.fin.extrato.length > 400) p.fin.extrato.length = 400;
  }
};

/* o ouvinte do livro do modo chefe: só age quando uma divisão do dono está em operação */
Fin.ligar = function(){
  if(typeof Chefe === 'undefined' || Chefe._donoLigado) return;
  const lancar0 = Chefe.lancar;
  Chefe.lancar = function(cat, v, teto){
    lancar0.call(Chefe, cat, v, teto);
    const op = Dono.op;
    if(op && Dono.p && typeof C !== 'undefined' && C === op.C && Number.isFinite(v) && v) Fin.registrar(op.id, Fin._conta || cat, v, Fin._desc || null);
  };
  Chefe._donoLigado = true;
};

/* lançamento na holding */
Fin.holding = function(conta, v, desc){
  const p = Dono.p; if(!p || !Number.isFinite(v) || !v) return;
  p.fin.caixa += v;
  Fin.registrar(null, conta, v, desc);
};
/* lançamento numa divisão (pelo livro dela) */
Fin.naDivisao = function(div, conta, v, desc, teto){
  if(!div || !Number.isFinite(v) || !v) return;
  Fin._desc = desc || null;
  try { Dono.em(div, () => Chefe.lancar(conta, v, !!teto)); } finally { Fin._desc = null; }
};
/* dinheiro da holding para a divisão (v > 0) ou de volta (v < 0) */
Fin.transferir = function(div, v, motivo){
  v = Math.round(v);
  if(!div || !v) return 0;
  Fin.holding('repasse', -v, (v > 0 ? 'Para ' : 'De ') + div.nome + (motivo ? ': ' + motivo : ''));
  Fin.naDivisao(div, 'grupo', v, v > 0 ? 'Do grupo' + (motivo ? ': ' + motivo : '') : 'Para o grupo');
  return v;
};

/* ── as somas ── */
Fin.somar = function(tab, filtroDiv){
  const r = { receita: {}, despesa: {}, capital: {}, interno: {}, porDiv: {}, tr: 0, td: 0, tc: 0, resultado: 0 };
  Object.keys(tab || {}).forEach(k => {
    const i = k.indexOf('|'), div = k.slice(0, i), conta = k.slice(i + 1), v = tab[k];
    if(filtroDiv && div !== filtroDiv) return;
    const g = Fin.grupoDe(conta, v);
    r[g][conta] = (r[g][conta] || 0) + v;
    const d = r.porDiv[div] = r.porDiv[div] || { tr: 0, td: 0, tc: 0, ti: 0 };
    if(g === 'receita'){ r.tr += v; d.tr += v; }
    else if(g === 'despesa'){ r.td += v; d.td += v; }
    else if(g === 'capital'){ r.tc += v; d.tc += v; }
    else d.ti += v;
  });
  r.resultado = r.tr + r.td;
  return r;
};
Fin.doMes = (ano, mes, div) => Fin.somar((Dono.p.fin.mes || {})[Fin.chaveMes(ano, mes)], div);
Fin.doAno = (ano, div) => Fin.somar((Dono.p.fin.anual || {})[ano], div);

/* caixa consolidado: holding + divisões ativas */
Fin.caixaDivisoes = p => (p || Dono.p).divs.filter(d => d.status === 'ativa' && d.C).reduce((s, d) => s + (d.C.caixa || 0), 0);
Fin.caixaTotal = p => { p = p || Dono.p; return p.fin.caixa + Fin.caixaDivisoes(p); };
Fin.dividaTotal = p => { p = p || Dono.p;
  return p.fin.dividas.reduce((s, x) => s + x.saldo, 0)
    + p.divs.filter(d => d.status === 'ativa' && d.C && d.C.divida).reduce((s, d) => s + (d.C.divida.parcela || 0) * (d.C.divida.restam || 0), 0); };

/* ═══ DÍVIDAS ═══
   Um banco empresta pelo que a organização parece: reputação empresarial,
   o tamanho da receita e o quanto ela já deve. Parcela mensal fixa (tabela
   Price). A taxa é do jogo, não de um banco real. */
Fin.rating = function(){
  const p = Dono.p;
  const rec = Math.max(1, Fin.receitaAnualEstimada());
  const alav = Fin.dividaTotal() / rec;
  const emp = (p.rep && p.rep.empresarial) || 30;
  let nota = emp * .7 + clamp(30 - alav * 25, -30, 30) + (Fin.caixaTotal() > 0 ? 6 : -12) + ((p.dono && p.dono.credito) || 0) + (Dono.Pessoal ? Dono.Pessoal.efeito('cfo') * 10 : 0);
  if(p.crise) nota -= 20;
  nota = clamp(Math.round(nota), 0, 100);
  const faixas = [[85,'AAA'],[75,'AA'],[65,'A'],[55,'BBB'],[45,'BB'],[35,'B'],[25,'CCC'],[0,'D']];
  const letra = faixas.find(f => nota >= f[0])[1];
  return { nota, letra, taxa: clamp(.035 + (100 - nota) * .0011, .03, .19), limite: Math.max(0, rec * clamp((nota - 20) / 55, 0, 1.6) - Fin.dividaTotal()) };
};
Fin.receitaAnualEstimada = function(){
  const p = Dono.p;
  const a = Fin.doAno(p.ano - 1), b = Fin.doAno(p.ano);
  const ultima = a.tr > 0 ? a.tr : 0;
  /* no primeiro ano, a projeção de cada divisão */
  if(ultima) return ultima;
  let proj = 0;
  p.divs.filter(d => d.status === 'ativa' && d.C).forEach(d => { try { proj += Dono.em(d, () => Chefe.projecao().tr); } catch(e){} });
  return Math.max(b.tr, proj + Dono.Patro.valorAnualContratos());
};
Fin.ofertasEmprestimo = function(){
  const r = Fin.rating(), p = Dono.p;
  if(r.limite <= 0) return [];
  const base = r.limite;
  return [[.25, 24], [.5, 48], [1, 72]].map(([f, meses]) => {
    const principal = Dono.arred(base * f, 10000);
    return { principal, meses, taxa: r.taxa + (meses - 24) * .0004, parcela: Fin.parcela(principal, r.taxa + (meses - 24) * .0004, meses) };
  }).filter(o => o.principal > 0);
};
Fin.parcela = (P, taxaAno, meses) => { const i = taxaAno / 12; return Math.round(P * i / (1 - Math.pow(1 + i, -meses))); };
Fin.tomar = function(of){
  const p = Dono.p;
  const d = { id: Dono.id('emp'), principal: of.principal, saldo: of.principal, taxa: of.taxa, meses: of.meses, restam: of.meses, parcela: of.parcela, ano: p.ano, sem: p.sem };
  p.fin.dividas.push(d);
  Fin.holding('emprestimo', of.principal, 'Empréstimo de ' + of.meses + ' meses');
  Dono.noticia('A organização toma um empréstimo de ' + fmt(of.principal) + ' em ' + of.meses + ' parcelas.', '');
  return d;
};
/* a parcela do mês: juros vão para o resultado, a amortização reduz a dívida */
Fin.pagarDividas = function(){
  const p = Dono.p;
  p.fin.dividas.forEach(d => {
    if(d.restam <= 0) return;
    const juros = Math.round(d.saldo * d.taxa / 12);
    const amort = Math.min(d.saldo, d.parcela - juros);
    Fin.holding('juros', -juros, 'Juros do empréstimo');
    Fin.holding('amortizacao', -amort, 'Amortização');
    d.saldo = Math.max(0, d.saldo - amort);
    d.restam--;
    if(d.saldo <= 1) d.restam = 0;
  });
  p.fin.dividas = p.fin.dividas.filter(d => d.restam > 0 && d.saldo > 0);
};
/* quitar antes do prazo: paga o saldo, sem multa */
Fin.quitar = function(id){
  const p = Dono.p, d = p.fin.dividas.find(x => x.id === id);
  if(!d || p.fin.caixa < d.saldo) return false;
  Fin.holding('amortizacao', -d.saldo, 'Quitação antecipada');
  p.fin.dividas = p.fin.dividas.filter(x => x !== d);
  return true;
};
/* renegociar: mais prazo, parcela menor, a reputação empresarial sofre */
Fin.renegociar = function(id){
  const p = Dono.p, d = p.fin.dividas.find(x => x.id === id);
  if(!d || d.renegociada) return false;
  d.restam += 24; d.taxa += .015; d.parcela = Fin.parcela(d.saldo, d.taxa, d.restam); d.renegociada = true;
  Dono.Rep.mexer('empresarial', -6, 'dívida renegociada');
  Dono.noticia('A organização renegocia uma dívida: mais 24 meses, juros maiores.', 'rd');
  return true;
};

/* ═══ O MÊS ═══
   Na virada de cada mês a holding paga o que é dela: executivos, chefes de
   equipe (lançados na divisão onde trabalham), sede, marketing, seguros e
   dívidas. Divisão com caixa negativo recebe a cobertura do grupo, se o dono
   deixou a cobertura automática ligada e a holding tem dinheiro. */
Fin.fecharMes = function(mes){
  const p = Dono.p;
  Fin.pagarDividas();
  try { Dono.Pessoal.pagarMes(); } catch(e){ console.error(e); }
  try { Dono.Eng && Dono.Eng.custosMes && Dono.Eng.custosMes(); } catch(e){ console.error(e); }
  if(p.fin.marketing > 0) Fin.holding('marketing', -Math.round(p.fin.marketing / 12), 'Campanha de marketing');
  const seg = Math.round(Fin.valorAtivos() * .004 / 12 * (1 - Dono.Pessoal.efeito('cfo') * .25));
  if(seg > 0) Fin.holding('seguros', -seg, 'Seguro das instalações');
  /* a marca rende: produtos licenciados o ano todo, hospitalidade nos meses de corrida (do jogo, pela popularidade) */
  const pop = (p.rep.popularidade || 0) / 100, mkt = Dono.Pessoal.efeito('mkt'), tam = Dono.Pessoal.fatorGrupo();
  if(Dono.Div.ativas().length){
    const lic = Chefe.M1(6e6, p.ano) * tam * Math.pow(pop, 1.6) * (1 + mkt * .5) / 12;
    if(lic >= 1000) Fin.holding('licencas', Math.round(lic), 'Produtos licenciados');
    if(p.fase === 'temporada'){
      const hosp = Chefe.M1(3e6, p.ano) * tam * pop * (1 + mkt * .5) / 9;
      if(hosp >= 1000) Fin.holding('eventos', Math.round(hosp), 'Hospitalidade nas corridas');
    }
  }
  try { Dono.Ind && Dono.Ind.mes && Dono.Ind.mes(mes); } catch(e){ console.error(e); }
  try { Dono.Patro && Dono.Patro.mes && Dono.Patro.mes(mes); } catch(e){ console.error(e); }
  if(p.fin.cobertura) p.divs.filter(d => d.status === 'ativa' && d.C && d.C.caixa < 0).forEach(d => {
    const falta = -d.C.caixa;
    const da = Math.min(falta, Math.max(0, p.fin.caixa));
    if(da > 0) Fin.transferir(d, Math.ceil(da / 1000) * 1000, 'cobertura de caixa');
  });
  Fin.checarCrise();
};

/* ═══ CRISE E FALÊNCIA ═══
   Caixa consolidado negativo no fim do mês abre uma crise, com prazo. Durante
   a crise: vender ativos, buscar investidor, cortar custos, renegociar. A
   falência só chega se o prazo acaba e o buraco continua maior do que a
   organização consegue cobrir — nunca por um evento aleatório. */
Fin.LIMITE_CRISE_SEMANAS = 16;
Fin.checarCrise = function(){
  const p = Dono.p;
  const caixa = Fin.caixaTotal();
  if(caixa >= 0){
    if(p.crise){ Dono.noticia('A organização sai da crise financeira: o caixa voltou ao azul.', 'g'); Dono.Rep.mexer('empresarial', 3, 'saída da crise'); }
    p.crise = null;
    return;
  }
  if(!p.crise){
    p.crise = { ano: p.ano, sem: p.sem, prazo: Fin.LIMITE_CRISE_SEMANAS, buraco: -caixa };
    Dono.noticia('Crise financeira: o caixa do grupo está negativo em ' + fmt(-caixa) + '. Há ' + Fin.LIMITE_CRISE_SEMANAS + ' semanas para resolver.', 'rd');
    Dono.Rep.mexer('empresarial', -8, 'crise financeira');
    Dono.Eventos && Dono.Eventos.crise && Dono.Eventos.crise();
    return;
  }
  p.crise.buraco = -caixa;
  /* enquanto o buraco existir, as saídas voltam à mesa: uma decisão só pode não ter bastado */
  if(Dono.Eventos && Dono.Eventos.crise && !Dono.Eventos.pendente('crise') && (p.ano - p.crise.ano) * 52 + (p.sem - p.crise.sem) < p.crise.prazo - 1) Dono.Eventos.crise();
  const passadas = (p.ano - p.crise.ano) * 52 + (p.sem - p.crise.sem);
  if(passadas >= p.crise.prazo){
    /* acabou o prazo: o que os credores aceitam depende do quanto falta perto do tamanho do grupo */
    /* o que os credores olham: o que a organização vale em ativos (sem o caixa, que é o próprio buraco) */
    const ve = Fin.valorEmpresa(), valor = Math.max(0, ve.total - ve.caixa);
    if(-caixa > valor * .45 || valor <= 0) Fin.falir('O prazo da crise acabou e a dívida passou do que a organização vale.');
    else {
      /* os credores aceitam um acordo: um investidor entra no capital e cobre o buraco */
      const pct = clamp(Math.ceil((-caixa * 1.3) / Math.max(1, valor) * 100), 5, 60);
      Dono.Fin.diluir(pct, -caixa * 1.15, 'acordo com credores');
      p.crise = null;
      Dono.noticia('Acordo com os credores: um fundo assume ' + pct + '% da organização e cobre o buraco.', 'rd');
    }
  }
};
/* entrada de investidor no capital da holding: o dono fica com menos */
Fin.diluir = function(pct, dinheiro, motivo){
  const p = Dono.p;
  p.dono.part = Math.max(1, Math.round(p.dono.part * (100 - pct) / 100));
  Fin.holding('investidor', Math.round(dinheiro), 'Investidor: ' + (motivo || 'aumento de capital'));
  (p.socios = p.socios || []).push({ ano: p.ano, pct, valor: Math.round(dinheiro), motivo: motivo || '' });
  /* sócio com mais da metade manda: se o dono cai abaixo de 50%, o conselho pode tirá-lo */
  if(p.dono.part < 50 && !p.conselho){ p.conselho = { conf: 55, desde: p.ano }; Dono.noticia('Com menos da metade da organização, o dono passa a responder a um conselho de sócios.', 'rd'); }
};
Fin.falir = function(motivo){
  const p = Dono.p;
  p.fim = { motivo: 'falencia', txt: motivo, ano: p.ano, sem: p.sem };
  Dono.noticia('Falência: ' + motivo, 'rd');
  try { Dono.Historia && Dono.Historia.registrarFim(); } catch(e){}
  /* grava o fim da campanha uma última vez */
  const fim = p.fim; p.fim = null; Dono.salvar(); p.fim = fim;
  try { Dono.ls.set(Dono.chave(p.id), Dono.empacotar(p).txt); } catch(e){}
};

/* ═══ QUANTO A ORGANIZAÇÃO VALE ═══
   Uma estimativa do jogo, não uma avaliação de mercado real: o valor da vaga
   na categoria (a franquia), as instalações pelo custo de reposição menos o
   desgaste, a receita recorrente, a marca, a indústria e o caixa, menos as
   dívidas. Serve para comprar, vender e negociar com investidores. */
Fin.valorDivisao = function(d){
  if(!d || !d.C) return { total: 0 };
  return Dono.em(d, C => {
    const ano = C.ano, topo = Chefe.ehTopo();
    const fator = Chefe.fatorCat();
    /* a vaga na categoria: na F1 moderna, cara (poucas, protegidas pelo acordo comercial) */
    let franquia = Chefe.M1(topo && Chefe.sk() === 'f1' ? (ano >= 2021 ? 900e6 : ano >= 2010 ? 300e6 : 120e6) : 60e6, ano) * (topo && Chefe.sk() === 'f1' ? 1 : fator / .07 * .07);
    if(!topo) franquia *= .6;
    const rep = C.rep || 0;
    franquia *= .55 + rep / 100;
    let inst = 0;
    ['fabrica','tunel','sim'].forEach(k => { const nv = C.instal[k] || 0; for(let i = 2; i <= nv; i++) inst += Chefe.custoInstal(k, i) * (1 - Chefe.obsoleto(k)); });
    let receita = 0;
    try { receita = Chefe.projecao().tr; } catch(e){}
    const caixa = C.caixa || 0;
    const divida = C.divida ? (C.divida.parcela || 0) * (C.divida.restam || 0) : 0;
    let total = Math.max(0, franquia + inst * .8 + receita * 1.2 + caixa - divida);
    /* uma equipe comprada vale o que se pagou por ela; a conta do jogo assume aos poucos (4 anos) */
    if(d.compra && d.compra.preco > 0){ const w = clamp((Dono.p.ano - d.compra.ano) / 4, 0, 1); total = d.compra.preco * (1 - w) + total * w; }
    return { franquia, inst, receita, caixa, divida, total };
  });
};
Fin.valorAtivos = function(){
  const p = Dono.p;
  let v = 0;
  p.divs.filter(d => d.status === 'ativa' && d.C).forEach(d => Dono.em(d, C => { ['fabrica','tunel','sim'].forEach(k => { const nv = C.instal[k] || 0; for(let i = 2; i <= nv; i++) v += Chefe.custoInstal(k, i); }); }));
  if(Dono.Eng && Dono.Eng.valorInstalacoes) v += Dono.Eng.valorInstalacoes();
  if(Dono.Ind && Dono.Ind.valor) v += Dono.Ind.valor();
  return v;
};
Fin.valorEmpresa = function(){
  const p = Dono.p;
  const divs = p.divs.filter(d => d.status === 'ativa').map(d => ({ d, v: Fin.valorDivisao(d) }));
  const somaDiv = divs.reduce((s, x) => s + x.v.total - x.v.caixa, 0);
  const marca = (Dono.Rep ? Dono.Rep.valorMarca() : 0);
  const inst = Dono.Eng && Dono.Eng.valorInstalacoes ? Dono.Eng.valorInstalacoes() : 0;
  const ind = Dono.Ind && Dono.Ind.valor ? Dono.Ind.valor() : 0;
  const part = (p.participacoes || []).reduce((s, x) => s + (x.valor || 0), 0);
  const caixa = Fin.caixaTotal(), divida = p.fin.dividas.reduce((s, x) => s + x.saldo, 0);
  const total = Math.max(0, somaDiv + marca + inst + ind + part + caixa - divida);
  return { divisoes: divs, somaDiv, marca, inst, ind, part, caixa, divida, total, doDono: total * (p.dono.part || 100) / 100 };
};
/* patrimônio: o que o grupo tem menos o que deve (ativos pelo valor contábil) */
Fin.patrimonio = function(){ return Fin.caixaTotal() + Fin.valorAtivos() + (Dono.p.participacoes || []).reduce((s, x) => s + (x.valor || 0), 0) - Fin.dividaTotal(); };
/* capital de giro: caixa + o que os contratos ainda vão pagar este ano − o que a operação ainda vai gastar este ano */
Fin.capitalGiro = function(){
  const p = Dono.p;
  let entra = 0, sai = 0;
  p.divs.filter(d => d.status === 'ativa' && d.C).forEach(d => {
    try { Dono.em(d, C => { const f = Chefe.fluxo(); if(f){ entra += f.entra * f.resta; sai += f.sai * f.resta; } }); } catch(e){}
  });
  entra += Dono.Patro ? Dono.Patro.aReceberNoAno() : 0;
  sai += p.fin.dividas.reduce((s, d) => s + d.parcela * Math.min(12, d.restam), 0);
  return Fin.caixaTotal() + entra - sai;
};

/* ═══ FECHAR O ANO ═══ guarda o resumo e encolhe o diário */
Fin.fecharAno = function(ano){
  const p = Dono.p;
  const a = Fin.doAno(ano);
  const v = Fin.valorEmpresa();
  p.fin.historico.push({ ano, receita: Math.round(a.tr), despesa: Math.round(a.td), resultado: Math.round(a.resultado), capital: Math.round(a.tc),
    caixa: Math.round(Fin.caixaTotal()), divida: Math.round(Fin.dividaTotal()), valor: Math.round(v.total), part: p.dono.part,
    receitas: Object.fromEntries(Object.entries(a.receita).map(([k, x]) => [k, Math.round(x)])),
    despesas: Object.fromEntries(Object.entries(a.despesa).map(([k, x]) => [k, Math.round(x)])) });
  /* meses de mais de três anos atrás saem (o ano fica no anual e no histórico) */
  Object.keys(p.fin.mes).forEach(k => { if(+k.slice(0, 4) < ano - 2) delete p.fin.mes[k]; });
  Object.keys(p.fin.anual).forEach(k => { if(+k < ano - 12){
    /* mais de doze anos: guarda só o total por divisão e grupo de conta */
    const t = p.fin.anual[k], r = {};
    Object.keys(t).forEach(kk => { const conta = kk.slice(kk.indexOf('|') + 1); r['grupo|' + conta] = (r['grupo|' + conta] || 0) + t[kk]; });
    p.fin.anual[k] = r;
  } });
};

/* ── formatação: o dinheiro do jogo (€), curto e legível ── */
/* bilhões em bi (o jogo base para nos milhões) */
const fmt = Fin.fmt = function(v){
  if(Math.abs(v) >= 1e9){ const a = Math.abs(v) / 1e9; return (v < 0 ? '−' : '') + '€ ' + a.toFixed(a >= 10 ? 1 : 2).replace(/\.?0+$/, '').replace('.', ',') + ' bi'; }
  return typeof fmtD === 'function' ? fmtD(v) : '€ ' + Math.round(v);
};
Fin.fmtLongo = function(v){
  const neg = v < 0, a = Math.abs(Math.round(v));
  const s = (neg ? '−' : '') + '€ ';
  if(a >= 1e9) return s + (a / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' bi';
  return fmt(v);
};

})();
