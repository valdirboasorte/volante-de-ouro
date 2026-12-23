/* ═══ MODO PROPRIETÁRIO · o jogo: criar, avançar o tempo, fechar o ano ═══
   O ano do dono: inverno (semanas 1 a 9: contratos, orçamento, obras,
   propostas), temporada (semanas 10 a 48: as corridas de cada divisão caem
   na semana delas e são simuladas na hora, com relatório), balanço (semana
   50: classificação, prêmios, metas dos patrocinadores, reputação, contas)
   e a virada do ano. Todo avanço é explícito: nada passa sem o dono pedir. */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const J = Dono.Jogo = {};

/* o dono encerra a carreira por vontade própria: como na falência, a campanha fica guardada
   para consulta e as decisões se fecham; o índice de campanhas marca que ela terminou */
J.encerrar = function(){
  const p = Dono.p; if(!p || p.fim) return false;
  p.fim = { motivo: 'aposentadoria', txt: 'O dono encerrou a carreira em ' + Dono.txDataAno(p.ano, p.sem) + '.', ano: p.ano, sem: p.sem };
  Dono.noticia(p.fim.txt, 'g');
  try { Dono.Historia && Dono.Historia.registrarFim(); } catch(e){}
  const fim = p.fim; p.fim = null; const gravou = Dono.salvar(); p.fim = fim;
  try { Dono.ls.set(Dono.chave(p.id), Dono.empacotar(p).txt); } catch(e){}
  const d = Dono.indice(), x = d.lista.find(y => y.id === p.id);
  if(x){ x.fim = true; if(!/carreira encerrada$/.test(x.desc || '')) x.desc = (x.desc ? x.desc + ' · ' : '') + 'carreira encerrada'; Dono.gravarIndice(d); }
  return gravou;
};

/* liga os ganchos no motor do chefe (uma vez) */
J.ligar = function(){
  if(typeof Chefe === 'undefined') return false;
  Dono.Fin.ligar();
  Dono.Eng.ligar();
  return true;
};

/* ═══ CRIAR A CAMPANHA ═══ */
J.criar = function(o){
  J.ligar();
  const T = Dono.Org.TIPOS[o.tipo] || Dono.Org.TIPOS.garagem;
  const H = Dono.Org.HISTORIAS[o.historia] || Dono.Org.HISTORIAS.media;
  const ano = o.ano;
  const esc = Chefe.escala(ano);
  const p = {
    v: Dono.V, id: o.id || Dono.novoIdCampanha(), semente: o.semente || (Date.now() % 2147483647), criado: Date.now(), seq: 0,
    ano, sem: 1, fase: 'inverno', inicio: ano, tipo: o.tipo,
    org: Object.assign({}, o.org, { tipo: o.tipo, fundada: Math.min(o.org && o.org.fundada || ano, ano) }),
    dono: { nome: o.dono.nome, cc: o.dono.cc || o.org.cc, historia: o.historia, historiaTxt: o.historiaTxt || '', tracos: o.tracos || [], part: 100, pat: 0, credito: H.credito },
    rep: { esportiva: 0, popularidade: 0, empresarial: 0, tecnica: 0 },
    divs: [], pessoas: {}, contratos: [], ofertas: [], agenda: [], caixaEntrada: [], noticias: [], participacoes: [], titulos: [],
    instal: {}, obras: [], config: { semConflito: {} }, delegar: { patro: false, patroLimite: 0 }, historia: [], principal: null
  };
  Dono.p = p;
  /* o dinheiro: o que o dono investe do patrimônio dele + o capital da empresa */
  let pat = H.pat * esc;
  if(o.historia === 'personalizada' && o.patrimonio) pat = o.patrimonio * esc;
  const investe = clamp(o.investir == null ? H.inv : o.investir, .05, 1);
  const capDono = Math.round(pat * investe);
  p.dono.pat = Math.round(pat - capDono);
  Dono.Fin.iniciar(p, 0);
  Dono.Fin.holding('aporte', capDono, 'Capital investido pelo dono');
  if(T.capital) Dono.Fin.holding('aporte', Math.round(T.capital * esc), 'Capital da empresa');
  /* a reputação de partida */
  const rr = [0, 0, 0, 0];
  T.rep.forEach((v, i) => rr[i] += v); H.rep.forEach((v, i) => rr[i] += v);
  (p.dono.tracos || []).forEach(t => { const fx = (Dono.Org.TRACOS[t] || {}).fx || {}; if(fx.rep) fx.rep.forEach((v, i) => rr[i] += v); if(fx.credito) p.dono.credito += fx.credito; });
  p.rep = { esportiva: clamp(rr[0], 0, 100), empresarial: clamp(rr[1], 0, 100), tecnica: clamp(rr[2], 0, 100), popularidade: clamp(rr[3], 0, 100) };
  /* as instalações do grupo */
  Object.keys(T.instal).forEach(k => { if(ano >= Dono.Eng.INSTAL[k].de) p.instal[k] = { nv: T.instal[k], ano }; });
  if(!p.instal.sede) p.instal.sede = { nv: 1, ano };
  /* a diretoria que a organização já tem */
  T.dir.forEach((cargo, i) => {
    const hab = clamp(Math.round(54 + T.porte * 12 + (Dono.sorte('dir|' + cargo) - .5) * 16), 40, 86);
    const x = Dono.Pessoal.gerar(cargo, hab, 'ini|' + cargo + '|' + i);
    const id = Dono.id('p');
    p.pessoas[id] = Object.assign(x, { id, sal: Dono.Pessoal.salario(cargo, x.hab, ano, clamp(T.porte * .6, .2, 1.2)), ate: ano + 2, moral: 68, status: 'ativo', desde: ano, div: null });
  });
  /* a indústria das montadoras */
  if(T.industria) Dono.Ind.criar(o.segmento || 'medio', o.tipo === 'fabricante' ? 380000 : 42000);
  Dono.Mercado.iniciar();
  /* a entrada no automobilismo */
  const e = o.entrada || { modo: 'fundar', sk: 'stock' };
  let div = null;
  if(e.modo === 'investidor'){
    const pct = e.pct || 20;
    const preco = Dono.arred(e.preco * pct / 100, 10000);
    Dono.Fin.holding('compra', -preco, 'Participação de ' + pct + '% na ' + e.nome);
    p.participacoes.push({ id: Dono.id('pt'), nome: e.nome, sk: e.sk, idx: e.idx, pct, valor: preco, custo: preco, ano });
    Dono.noticia('A ' + p.org.nome + ' compra ' + pct + '% da ' + e.nome + '.', 'g');
  } else if(e.modo === 'comprar'){
    Dono.Fin.holding('compra', -e.preco, 'Compra da ' + e.nome);
    div = Dono.Div.criar({ modo: 'comprar', sk: e.sk, idx: e.idx, ano });
    div.compra = { preco: e.preco, ano };
    Dono.noticia('A ' + p.org.nome + ' compra a ' + div.nome + '.', 'g');
  } else {
    const req = Dono.Div.requisitos(e.sk, e.cat, ano, p.org.cc, e.modo);
    if(req.taxa) Dono.Fin.holding('inscricao', -req.taxa, 'Inscrição na ' + e.cat);
    const topo = Dono.Div.categorias(ano, p.org.cc).find(c => c.sk === e.sk && c.cat === e.cat);
    div = Dono.Div.criar({ modo: topo && topo.topo ? 'fundar' : 'base', sk: e.sk, cat: e.cat, ano, nome: o.nomeDivisao, motorProprio: T.motor && e.sk === 'f1' });
    Dono.em(div, C => { C.instal.fabrica = Math.max(C.instal.fabrica || 0, T.fabDiv); });
    Dono.noticia('Nasce a ' + p.org.nome + '. A primeira divisão estreia na ' + div.cat + ' em ' + ano + '.', 'g');
  }
  if(div){
    /* o chefe de equipe escolhido na criação (já aceitou o convite) ou um interino */
    if(o.chefe) J.contratarChefeInicial(div, o.chefe);
    else if(!(div.compra && J.chefeDaCompra(div, e.sk, e.nome))) J.chefeInterino(div);
    /* o orçamento do primeiro ano: o que a divisão precisa, sem raspar a holding */
    const custo = Dono.Div.custoAnual(div.sk, div.cat, ano, p.org.cc);
    const orc = Math.max(0, Math.min(p.fin.caixa * .8, custo * 1.15));
    if(orc > 0) Dono.Fin.transferir(div, Dono.arred(orc, 1000), 'orçamento do primeiro ano');
    div.politica.orcamento = Dono.arred(custo, 1000);
  }
  Dono.Patro.renovarMesa('ini');
  return p;
};
J.chefeInterino = function(div){
  const p = Dono.p;
  const x = Dono.Pessoal.gerar('chefe', 50 + Dono.sorte('int|' + div.id) * 10, 'interino|' + div.id);
  const id = Dono.id('p');
  p.pessoas[id] = Object.assign(x, { id, cargo: 'chefe', div: div.id, sal: Dono.Pessoal.salario('chefe', x.hab, p.ano, Dono.Pessoal.fatorDiv(div)), ate: p.ano + 1, moral: 60, status: 'ativo', desde: p.ano, interino: true });
  div.chefe = id;
  Dono.em(div, C => { C.chefe = { nome: x.nome, cc: x.cc }; });
  return p.pessoas[id];
};
J.contratarChefeInicial = function(div, c){
  const p = Dono.p;
  const id = Dono.id('p');
  const anos = c.anos || 2;
  if(c.multa) Dono.Fin.holding('rescisoes', -c.multa, 'Rescisão paga à ' + (c.emprego ? c.emprego.eq : 'equipe anterior'));
  p.pessoas[id] = { id, ref: c.ref || null, nome: c.nome, cc: c.cc, nasc: c.nasc, real: !!c.real, cargo: 'chefe', div: div.id, sal: Math.round(c.pede * (c.sal || 1) / 1000) * 1000,
    ate: p.ano + anos - 1, hab: c.hab, esp: c.esp, moral: 72, status: 'ativo', desde: p.ano, w: c.w || null };
  div.chefe = id;
  Dono.em(div, C => { C.chefe = { nome: c.nome, cc: c.cc }; });
  Dono.noticia(c.nome + ' é o chefe de equipe da ' + div.nome + '.', 'g');
};

/* ═══ AVANÇAR ═══ */
J.semana = function(){
  const p = Dono.p;
  if(!p || p.fim) return null;
  const rel = { ano: p.ano, sem: p.sem, corridas: [], noticias0: p.noticias.length ? p.noticias[0].id : null };
  if(p.fase === 'balanco') return null;
  /* o inverno termina na semana 10: a temporada começa */
  if(p.fase === 'inverno' && p.sem >= Dono.SEM_INI - 1){ J.iniciarTemporada(); rel.inicio = true; }
  const mesAntes = Dono.mesDaSemana(p.ano, p.sem);
  p.sem++;
  Dono.Eng.semana();
  Dono.Agenda.semana();
  /* o inverno do chefe: na semana 6, quem tem autonomia já resolveu o que dava */
  if(p.fase === 'inverno' && p.sem === 6) Dono.Div.ativas().forEach(d => { if(d.invFeito !== p.ano && d.politica.autonomia !== 'dono') Dono.Div.inverno(d); });
  if(p.fase === 'temporada'){
    Dono.Div.ativas().forEach(d => {
      while(d.C && d.C.temporada && d.cal[d.C.temporada.round] && d.cal[d.C.temporada.round].sem <= p.sem){
        const r = Dono.Div.correr(d);
        if(!r) break;
        Dono.Patro.aposCorrida(d, r);
        rel.corridas.push({ div: d.id, r });
        J.noticiaCorrida(d, r);
      }
    });
  }
  const mes = Dono.mesDaSemana(p.ano, p.sem);
  if(mes !== mesAntes){
    Dono.Fin.fecharMes(mesAntes);
    Dono.Pessoal.mes(mesAntes);
    rel.mesFechado = mesAntes;
  }
  Dono.Eventos.semana();
  if(p.fase === 'temporada' && p.sem >= Dono.SEM_BALANCO) { J.balanco(); rel.balanco = true; }
  rel.novas = p.noticias.findIndex(n => n.id === rel.noticias0);
  if(rel.novas < 0) rel.novas = p.noticias.length;
  Dono._sujo = true;
  return rel;
};
/* avança até alguma coisa acontecer: uma corrida, uma decisão nova, o fim de um mês, o balanço */
J.ate = function(){
  const p = Dono.p;
  const abertos = Dono.Eventos.abertos().length;
  let rel = null, n = 0;
  do {
    const r = J.semana();
    if(!r) break;
    rel = rel ? Object.assign(rel, { corridas: rel.corridas.concat(r.corridas), balanco: r.balanco || rel.balanco, inicio: r.inicio || rel.inicio, mesFechado: r.mesFechado || rel.mesFechado, ateSem: p.sem }) : Object.assign(r, { ateSem: p.sem });
    n++;
    if(r.corridas.length || r.balanco || r.inicio || Dono.Eventos.abertos().length > abertos || p.crise && n >= 1 || p.fim) break;
  } while(n < 12 && p.fase !== 'balanco');
  return rel;
};
J.noticiaCorrida = function(d, r){
  const best = r.nossos.filter(x => x.pos).sort((a, b) => a.pos - b.pos)[0];
  (r.fora || []).forEach(x => Dono.noticia(x.nome + ' não largou no ' + Dono.nomeGP(r.gp) + ': ' + Dono.Div.FORA[x.k] + '.', 'rd', { div: d.id }));
  if(r.nossos.some(x => x.pos === 1)) Dono.noticia(d.nome + (Dono.nomeGP(r.gp) === r.gp ? ' vence: ' : ' vence o ') + Dono.nomeGP(r.gp) + ' com ' + r.nossos.find(x => x.pos === 1).nome + '.', 'g', { div: d.id });
  else if(best && best.pos <= 3) Dono.noticia(d.nome + (Dono.nomeGP(r.gp) === r.gp ? ': pódio, ' : ': pódio no ') + Dono.nomeGP(r.gp) + ' (' + best.nome + ', ' + best.pos + 'º).', 'g', { div: d.id });
};
J.iniciarTemporada = function(){
  const p = Dono.p;
  if(p.fase !== 'inverno') return;
  const problemas = [];
  Dono.Div.ativas().forEach(d => {
    /* o orçamento do ano: a holding manda o que a política da divisão pede */
    const orc = d.politica.orcamento || 0;
    if(orc > 0){
      const falta = Math.max(0, orc - Math.max(0, d.C.caixa));
      const manda = Math.min(falta, Math.max(0, p.fin.caixa));
      if(manda > 0) Dono.Fin.transferir(d, Dono.arred(manda, 1000), 'orçamento de ' + p.ano);
      if(manda < falta) problemas.push(d.nome + ': o orçamento pedia ' + Dono.Fin.fmt(falta) + ' e a holding só tinha ' + Dono.Fin.fmt(manda) + '.');
    }
    const r = Dono.Div.comecar(d);
    if(!r.ok) problemas.push(d.nome + ': ' + Dono.Div.faltaTxt(d, r.falta).join(', ') + '.');
    else Dono.Eng.cobrarProgramas(d);
  });
  p.fase = 'temporada';
  p.sem = Math.max(p.sem, Dono.SEM_INI - 1);
  if(problemas.length) Dono.noticia('Começo de temporada com problemas: ' + problemas.join(' '), 'rd');
  Dono.noticia('Começa a temporada de ' + p.ano + '.', '');
  return problemas;
};
J.balanco = function(){
  const p = Dono.p;
  const res = { ano: p.ano, divs: [] };
  Dono.Div.ativas().forEach(d => {
    if(!d.C || !d.C.temporada) return;
    /* corridas que ainda faltam (calendário apertado): correm agora */
    let g = 0;
    while(d.C.temporada.round < d.C.temporada.calendar.length && g++ < 40){ const r = Dono.Div.correr(d); if(!r) break; Dono.Patro.aposCorrida(d, r); }
    const b = Dono.Div.balanco(d);
    res.divs.push({ div: d.id, nome: d.nome, cat: b.reg.cat, pos: b.reg.pos, n: b.reg.n, pts: b.reg.pts, v: b.reg.v, pod: b.reg.pod, premio: Math.round(b.premio || 0), campeao: b.reg.pos === 1, campeaoPiloto: b.reg.campeaoPiloto, nossoCampeao: !!b.nossoCampeao, teto: b.tetoTxt || null });
    if(b.reg.pos === 1){ p.titulos.push({ ano: p.ano, div: d.id, nome: d.nome, cat: b.reg.cat, tipo: 'equipes' }); Dono.noticia(d.nome + ' é campeã da ' + b.reg.cat + ' de ' + p.ano + '.', 'g'); }
    if(b.nossoCampeao){ p.titulos.push({ ano: p.ano, div: d.id, nome: d.nome, cat: b.reg.cat, tipo: 'pilotos', piloto: b.reg.campeaoPiloto && b.reg.campeaoPiloto.nome }); }
    /* a divisão quebrou: o grupo cobre, se puder */
    if(d.C.caixa < 0 && p.fin.cobertura){ const da = Math.min(-d.C.caixa, Math.max(0, p.fin.caixa)); if(da > 0) Dono.Fin.transferir(d, Math.ceil(da / 1000) * 1000, 'cobertura de fim de ano'); }
  });
  res.patro = Dono.Patro.fimDoAno().map(x => ({ marca: x.c.marca, div: x.c.div, ok: x.ok, saiu: x.saiu, calote: x.calote }));
  /* participações minoritárias: dividendos pelo resultado real da equipe (a história, quando o banco tem) */
  (p.participacoes || []).forEach(pt => { const dv = J.dividendo(pt); if(dv > 0) Dono.Fin.holding('dividendosRec', dv, 'Dividendos da ' + pt.nome); pt.ultimoDiv = dv; });
  Dono.Rep.fimDoAno();
  Dono.Fin.fecharAno(p.ano);
  const f = Dono.Fin.doAno(p.ano);
  res.fin = { receita: Math.round(f.tr), despesa: Math.round(f.td), resultado: Math.round(f.resultado), caixa: Math.round(Dono.Fin.caixaTotal()), valor: Math.round(Dono.Fin.valorEmpresa().total) };
  res.rep = Object.assign({}, p.rep);
  p.historia.push(res);
  if(p.historia.length > 120) p.historia.shift();
  p.balanco = res;
  p.fase = 'balanco';
  p.sem = Dono.SEM_BALANCO;
  return res;
};
/* dividendos de uma participação: pela posição da equipe (banco histórico) ou, sem ela, pelo tamanho */
J.dividendo = function(pt){
  const p = Dono.p;
  let pos = null, n = 10;
  try {
    const era = eraOfSeries(p.ano, pt.sk);
    const ordem = era.teams.map((t, i) => { const r = Engine.resolveTeam(t, i, p.ano, pt.sk); return r ? { n: r.name, s: r.str } : null; }).filter(Boolean).sort((a, b) => b.s - a.s);
    n = ordem.length; pos = ordem.findIndex(x => Dono.Patro.mesmaEquipe(x.n, pt.nome)) + 1;
  } catch(e){}
  const lugar = pos ? clamp(1 - (pos - 1) / Math.max(1, n - 1), 0, 1) : .4;
  const lucro = pt.valor / Math.max(1, pt.pct / 100) * (.02 + lugar * .06);
  pt.valor = Dono.arred(pt.valor * (.97 + lugar * .08), 10000);
  return Math.round(lucro * pt.pct / 100);
};
J.novoAno = function(){
  const p = Dono.p;
  if(p.fase !== 'balanco') return;
  Dono.Div.ativas().forEach(d => { Dono.Div.novoAno(d); Dono.Eng.amadurecer(d); d.invFeito = null; });
  p.ano++; p.sem = 1; p.fase = 'inverno'; p.balanco = null;
  Dono.Pessoal.inverno();
  Dono.Patro.inverno();
  Dono.Mercado.inverno();
  /* o conselho de sócios, se houver: cobra resultado e contas */
  if(p.conselho){
    const h = p.historia[p.historia.length - 1];
    const d = (h && h.fin.resultado > 0 ? 6 : -9) + (h && h.divs.some(x => x.pos <= 3) ? 5 : -2);
    p.conselho.conf = clamp(p.conselho.conf + d, 0, 100);
    if(p.conselho.conf < 18){ p.fim = { motivo: 'conselho', txt: 'O conselho de sócios tirou o dono do comando da organização.', ano: p.ano }; Dono.noticia(p.fim.txt, 'rd'); }
  }
  /* regulamento novo na F1: aviso para quem tem divisão lá */
  if(typeof CH_REGRAS !== 'undefined' && CH_REGRAS[p.ano] && Dono.Div.ativas().some(d => d.sk === 'f1' && d.C && d.C.topo)) Dono.noticia('Regulamento novo na F1 em ' + p.ano + ': ' + CH_REGRAS[p.ano] + '.', '');
  /* categorias que passam a existir neste ano */
  SERIES_KEYS.forEach(sk => { if(SERIES[sk].from === p.ano) Dono.noticia('Nova categoria: a ' + SERIES[sk].name + ' estreia em ' + p.ano + '. Ela já aparece na expansão.', 'g'); });
  Dono.Patro.renovarMesa('ano');
  Dono.salvar({ restauracao: true });
};

/* ═══ EXPANDIR ═══ abrir, comprar, vender, fechar */
J.abrirDivisao = function(o){
  const p = Dono.p;
  if(p.fase !== 'inverno') return { ok: false, t: 'Divisões novas entram no inverno, antes da temporada.' };
  const req = Dono.Div.requisitos(o.sk, o.cat, p.ano, p.org.cc, 'fundar');
  if(!req.ok) return { ok: false, t: req.motivos[0] };
  if(req.aprovacao){
    const ch = clamp(.3 + p.rep.empresarial / 110, .2, .92);
    if(Dono.sorte('fia|' + o.sk + '|' + p.ano) > ch) { (p.recusasFia = p.recusasFia || {})[o.sk + p.ano] = 1; return { ok: false, t: 'A federação recusou a inscrição: faltou estrutura ou faltou confiança. Tente no ano que vem.' }; }
  }
  if(req.taxa) Dono.Fin.holding('inscricao', -req.taxa, 'Inscrição na ' + o.cat);
  const topo = Dono.Div.categorias(p.ano, p.org.cc).find(c => c.sk === o.sk && c.cat === o.cat);
  const T = Dono.Org.TIPOS[p.tipo] || {};
  const div = Dono.Div.criar({ modo: topo && topo.topo ? 'fundar' : 'base', sk: o.sk, cat: o.cat, ano: p.ano, nome: o.nome, motorProprio: T.motor && o.sk === 'f1' });
  Dono.em(div, C => { C.instal.fabrica = Math.max(C.instal.fabrica || 0, T.fabDiv || 1); });
  J.chefeInterino(div);
  div.politica.orcamento = Dono.arred(req.custo, 1000);
  Dono.Fin.transferir(div, Dono.arred(Math.min(req.custo, Math.max(0, p.fin.caixa)), 1000), 'orçamento inicial');
  if(p.org.filosofia !== 'expandir') Dono.Rep.mexer('empresarial', -1, 'expansão');
  Dono.Rep.mexer('popularidade', 2, 'nova divisão');
  Dono.noticia('A ' + p.org.nome + ' abre a ' + div.nome + ', na ' + div.cat + '.', 'g');
  return { ok: true, div, t: 'A ' + div.nome + ' está criada. Contrate um chefe de equipe e os pilotos antes da temporada.' };
};
/* comprar uma equipe real: quem a história põe no comando dela naquele ano continua no cargo (se estiver livre) */
J.chefeDaCompra = function(div, sk, nomeEquipe){
  const p = Dono.p, P = Dono.Pessoal;
  if(!P || !P.reais) return null;
  const nossos = new Set(Object.values(p.pessoas).filter(x => x.status === 'ativo').map(x => x.ref));
  const real = P.realDaEquipe(sk, nomeEquipe, p.ano);
  if(!real || nossos.has(real.ref)) return null;
  const hab = P.habReal(real, p.ano);
  J.contratarChefeInicial(div, { ref: real.ref, nome: real.nome, cc: real.cc, nasc: real.nasc, real: true, hab, esp: real.esp, w: real.w, anos: 2, pede: P.salario('chefe', hab, p.ano, P.fatorDiv(div)) });
  return real;
};
J.comprarEquipe = function(o){
  const p = Dono.p;
  if(p.fase !== 'inverno') return { ok: false, t: 'Compras de equipe fecham no inverno.' };
  if(p.divs.some(d => d.status === 'ativa' && d.sk === o.sk && d.C && d.C.topo)) return { ok: false, t: 'A organização já tem uma equipe na categoria principal desta série.' };
  let preco = o.preco;
  const disputa = Dono.Mercado.disputarCompra(o.sk, o.idx, preco);
  if(disputa && !o.cobrir) return { ok: false, disputa, t: 'A ' + disputa.rival + ' cobriu a oferta: agora a venda sai por ' + Dono.Fin.fmt(disputa.preco) + '.' };
  if(o.cobrir && o.precoCoberto) preco = o.precoCoberto;
  if(p.fin.caixa < preco) return { ok: false, t: 'Faltam ' + Dono.Fin.fmt(preco - p.fin.caixa) + ' na holding.' };
  Dono.Fin.holding('compra', -preco, 'Compra da ' + o.nome);
  const div = Dono.Div.criar({ modo: 'comprar', sk: o.sk, idx: o.idx, ano: p.ano });
  div.compra = { preco, ano: p.ano };
  if(!J.chefeDaCompra(div, o.sk, o.nome)) J.chefeInterino(div);
  div.politica.orcamento = Dono.arred(Dono.Div.custoAnual(div.sk, div.cat, p.ano, p.org.cc), 1000);
  /* participação que vira controle */
  p.participacoes = (p.participacoes || []).filter(x => !(x.sk === o.sk && x.idx === o.idx));
  Dono.Rep.mexer('popularidade', 3, 'compra de equipe');
  Dono.Rep.mexer('esportiva', Dono.em(div, C => C.rep) * .08, 'compra de equipe');
  Dono.noticia('A ' + p.org.nome + ' compra a ' + div.nome + ' por ' + Dono.Fin.fmt(preco) + '.', 'g');
  return { ok: true, div, t: 'A ' + div.nome + ' agora é sua. Os pilotos e a engenharia vieram com ela.' };
};
J.comprarParticipacao = function(o){
  const p = Dono.p;
  const preco = Dono.arred(o.preco * o.pct / 100, 10000);
  if(p.fin.caixa < preco) return { ok: false, t: 'Faltam ' + Dono.Fin.fmt(preco - p.fin.caixa) + ' na holding.' };
  Dono.Fin.holding('compra', -preco, 'Participação de ' + o.pct + '% na ' + o.nome);
  const ja = (p.participacoes || []).find(x => x.sk === o.sk && x.idx === o.idx);
  if(ja){ ja.pct += o.pct; ja.valor += preco; ja.custo += preco; }
  else p.participacoes.push({ id: Dono.id('pt'), nome: o.nome, sk: o.sk, idx: o.idx, pct: o.pct, valor: preco, custo: preco, ano: p.ano });
  Dono.noticia('A organização compra ' + o.pct + '% da ' + o.nome + '.', '');
  return { ok: true, t: 'Participação comprada.' };
};
/* uma participação que vira controle: paga o resto da equipe e ela vira uma divisão */
J.controlar = function(id){
  const p = Dono.p, pt = (p.participacoes || []).find(x => x.id === id); if(!pt) return { ok: false };
  if(p.fase !== 'inverno') return { ok: false, t: 'Compras de equipe fecham no inverno.' };
  const preco = Dono.arred(Dono.Div.precoEquipe(pt.sk, p.ano, J.forcaDe(pt)) * (100 - pt.pct) / 100, 100000);
  const r = J.comprarEquipe({ sk: pt.sk, idx: pt.idx, preco, nome: pt.nome, cobrir: true, precoCoberto: preco });
  if(r.ok) Dono.noticia('A ' + p.org.nome + ' compra o controle da ' + pt.nome + ' (tinha ' + pt.pct + '%).', 'g');
  return r;
};
J.forcaDe = function(pt){
  try { const era = eraOfSeries(Dono.p.ano, pt.sk); const t = era.teams[pt.idx]; const r = t && Engine.resolveTeam(t, pt.idx, Dono.p.ano, pt.sk); return r ? r.str : 70; } catch(e){ return 70; }
};
J.precoControle = function(pt){ return Dono.arred(Dono.Div.precoEquipe(pt.sk, Dono.p.ano, J.forcaDe(pt)) * (100 - pt.pct) / 100, 100000); };
J.venderParticipacao = function(id){
  const p = Dono.p, pt = (p.participacoes || []).find(x => x.id === id); if(!pt) return { ok: false };
  Dono.Fin.holding('venda', pt.valor, 'Venda da participação na ' + pt.nome);
  p.participacoes = p.participacoes.filter(x => x !== pt);
  return { ok: true, t: 'Participação vendida por ' + Dono.Fin.fmt(pt.valor) + '.' };
};
/* aporte do patrimônio pessoal do dono na holding */
J.aporte = function(v){
  const p = Dono.p;
  v = Math.min(Math.round(v), p.dono.pat);
  if(v <= 0) return false;
  p.dono.pat -= v;
  Dono.Fin.holding('aporte', v, 'Aporte do dono');
  return true;
};

})();
