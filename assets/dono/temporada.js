/* ═══ MODO PROPRIETÁRIO · a temporada como jogo ═══
   O que dá ritmo ao ano do dono, montado sobre as regras que já existem:
   - O fim de semana: o tempo para antes de cada corrida; o dono vê o grid real (a
     classificação simulada e guardada, a mesma que a corrida usa) e dá a ordem do
     domingo, com as decisões do motor do chefe (estratégia, motor, ordem de equipe).
   - As metas da temporada: três por ano, geradas dos números reais da organização;
     o dono pode subir cada uma (mais prêmio, mais risco). O fim do ano cobra.
   - Os marcos: as primeiras vezes e as grandes conquistas, com data, na história.
   - O radar de caixa: quantas semanas o dinheiro aguenta no ritmo atual e como o
     ano termina, para a crise nunca chegar sem aviso.
   Tudo o que é número vem do jogo; nada aqui inventa resultado. */
(function(){
'use strict';
const J = Dono.Jogo;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = v => Dono.Fin.fmt(v);

/* ═══ O FIM DE SEMANA ═══ */
const F = Dono.Fds = {};
F.ORDENS = {
  ataque: { n: 'Atacar', txt: 'Os dois carros atacam e o motor vai na potência máxima: ganha posições, bate e quebra mais.', estr: 'ataque', motor: 'max' },
  normal: { n: 'Normal', txt: 'O chefe corre como achar melhor.', estr: 'normal', motor: 'normal' },
  poupar: { n: 'Poupar o carro', txt: 'Ritmo de cruzeiro e motor poupado: quebra menos e perde ritmo.', estr: 'poupar', motor: 'poupar' }
};
/* as divisões com corrida na próxima semana */
F.desta = function(){
  const p = Dono.p;
  if(!p || p.fim || p.fase !== 'temporada') return [];
  return Dono.Div.ativas().map(d => {
    const sea = d.C && d.C.temporada;
    if(!sea || sea.round >= sea.calendar.length) return null;
    const e = d.cal && d.cal[sea.round];
    if(!e || e.sem > p.sem + 1) return null;
    return { d, e, et: sea.calendar[sea.round], r: sea.round, n: sea.calendar.length };
  }).filter(Boolean);
};
F.chave = () => { const p = Dono.p; return p.ano + '|' + (p.sem + 1); };
F.modo = () => (Dono.p && Dono.p.fdsModo) || 'decidir';
/* o tempo ainda não parou para este fim de semana */
F.pendente = () => F.modo() !== 'chefe' && F.desta().length > 0 && Dono.p.fdsVisto !== F.chave();
/* o tempo está parado no fim de semana, esperando a largada */
F.parado = () => F.desta().length > 0 && Dono.p.fdsVisto === F.chave();
/* o grid: a classificação da etapa (a simulada fica guardada e é a que a corrida usa) */
F.grid = function(d){
  const p = Dono.p, sea = d.C && d.C.temporada; if(!sea) return [];
  try {
    return Dono.comSemente('grid|' + d.id + '|' + p.ano + '|' + sea.round, () => Dono.em(d, C => {
      const s = C.temporada;
      Chefe.escalar(s);
      const qs = Chefe.gridDaEtapa(s);
      const tits = Chefe.titulares();
      const nossos = s.field.filter(f => f.teamId === 'EU' && f.ativo).map(f => ({ id: f.id, pid: f.pid, nome: f.name, cc: f.cc, lugar: tits[f.carro] && tits[f.carro].id !== f.pid ? tits[f.carro].nome : null, carro: f.carro, grid: qs.grid[f.id] || null, fora: !!qs.fora[f.id] }))
        .sort((a, b) => (a.grid || 99) - (b.grid || 99));
      /* a primeira fila, para o dono saber contra quem larga */
      const frente = s.field.filter(f => qs.grid[f.id] && qs.grid[f.id] <= 2 && f.teamId !== 'EU').map(f => { const t = s.teams.find(y => y.id === f.teamId); return { nome: f.name, equipe: t ? t.name : '', grid: qs.grid[f.id], rival: true }; });
      return nossos.concat(frente).sort((a, b) => (a.grid || 99) - (b.grid || 99));
    }));
  } catch(e){ console.error(e); return []; }
};
F.ordemDe = function(d){
  const dc = d.C && d.C.decisao;
  if(!dc) return 'normal';
  const e0 = dc.estr && dc.estr[0];
  return e0 === 'ataque' && dc.motor === 'max' ? 'ataque' : e0 === 'poupar' && dc.motor === 'poupar' ? 'poupar' : 'normal';
};
/* o carro e a dupla de pilotos contra o grid de hoje: o carro 8º com a dupla 1ª pode, sim, ganhar */
F.forca = function(d){
  const s = d && d.C && d.C.temporada; if(!s) return null;
  try {
    const n = s.teams.length, carro = Dono.em(d, C => 1 + C.temporada.teams.filter(t => t.id !== 'EU' && t.str > Chefe.forca()).length);
    const dupla = id => { const L = s.field.filter(f => f.teamId === id && (id !== 'EU' || f.ativo)).map(f => f.skill || 0).sort((a, b) => b - a).slice(0, 2); return L.length ? L.reduce((x, y) => x + y, 0) / L.length : 0; };
    const eu = dupla('EU'); if(!eu) return null;
    return { carro, n, pilotos: 1 + s.teams.filter(t => t.id !== 'EU' && dupla(t.id) > eu).length };
  } catch(e){ return null; }
};
F.ordem = function(d, k){
  const o = F.ORDENS[k]; if(!o || !d || !d.C) return '';
  Dono.em(d, C => {
    C.decisao = C.decisao || { estr: { 0: 'normal', 1: 'normal' }, motor: 'normal', ordem: 'livre' };
    C.decisao.estr = Object.assign({}, C.decisao.estr || {}, { 0: o.estr, 1: o.estr });
    C.decisao.motor = o.motor;
  });
  d.fdsOrdem = k;
  return k === 'normal' ? 'A ' + d.nome + ' corre do jeito do chefe.' : 'Ordem para o domingo: ' + o.n.toLowerCase() + '.';
};
/* ordem de equipe: um piloto número 1 (o outro abre caminho quando está logo à frente) */
F.n1 = function(d, pid){
  if(!d || !d.C) return '';
  Dono.em(d, C => { C.decisao = C.decisao || {}; if(pid){ C.decisao.ordem = 'n1'; C.n1 = pid; } else C.decisao.ordem = 'livre'; });
  return pid ? 'Ordem de equipe dada.' : 'Corrida livre entre os pilotos.';
};
F.n1De = d => (d.C && d.C.decisao && d.C.decisao.ordem === 'n1') ? d.C.n1 : null;

/* cada semana conta os resultados, confere os marcos e o radar */
const semana0 = J.semana;
/* a temporada abre num passo só dela: a primeira corrida é na semana seguinte e também tem
   fim de semana (sem isto ela corria junto com a abertura, e na NASCAR a Daytona 500 sumia) */
F.abrir = function(){
  const p = Dono.p, id0 = p.noticias.length ? p.noticias[0].id : null;
  const rel = { ano: p.ano, sem: p.sem, corridas: [], noticias0: id0, inicio: true };
  /* o carro e o motor do ano são pagos agora: até a primeira corrida o radar segue o plano do inverno */
  try { const c = R.calc(); p.planoAbertura = c && c.plano ? Object.assign({ ano: p.ano }, c.plano) : null; } catch(e){ p.planoAbertura = null; }
  J.iniciarTemporada();
  if(F.pendente()){ p.fdsVisto = F.chave(); rel.fds = true; }
  rel.novas = p.noticias.findIndex(n => n.id === id0);
  if(rel.novas < 0) rel.novas = p.noticias.length;
  Dono._sujo = true;
  return rel;
};
J.semana = function(){
  const p = Dono.p;
  const r = p && !p.fim && p.fase === 'inverno' && p.sem >= Dono.SEM_INI - 1 && F.modo() !== 'chefe' ? F.abrir() : semana0.apply(J, arguments);
  if(!r) return r;
  try { contar(r); MK.checar(); R.checar(); } catch(e){ console.error(e); }
  return r;
};
/* o avançar até alguma coisa acontecer, agora também até o próximo fim de semana de corrida
   (no modo "decidir"): o tempo para na véspera e o dono dá a ordem antes de largar */
J.ate = function(){
  const p = Dono.p;
  if(!p || p.fim) return null;
  if(F.pendente()){
    p.fdsVisto = F.chave();
    return { ano: p.ano, sem: p.sem, corridas: [], fds: true, ateSem: p.sem, noticias0: p.noticias.length ? p.noticias[0].id : null, novas: 0 };
  }
  const antesIds = new Set(Dono.Eventos.abertos().map(e => e.id));
  let rel = null, n = 0;
  do {
    const r = J.semana();
    if(!r) break;
    rel = rel ? Object.assign(rel, { corridas: rel.corridas.concat(r.corridas), balanco: r.balanco || rel.balanco, inicio: r.inicio || rel.inicio, mesFechado: r.mesFechado || rel.mesFechado, fds: r.fds || rel.fds, ateSem: p.sem }) : Object.assign(r, { ateSem: p.sem });
    n++;
    const abertos = Dono.Eventos.abertos();
    const nova = abertos.some(e => !antesIds.has(e.id));
    /* um prazo vence na semana que vem: o tempo para antes de valer a resposta padrão */
    const vence = abertos.find(e => e.prazo && !e.lembrado && ((e.prazo.ano - p.ano) * 52 + e.prazo.sem - p.sem) <= 1);
    if(vence){ vence.lembrado = true; rel.prazo = vence.id; }
    if(r.corridas.length || r.balanco || r.inicio || nova || vence || p.crise && n >= 1 || p.fim) break;
    if(F.pendente()){ p.fdsVisto = F.chave(); rel.fds = true; break; }
  } while(n < 12 && p.fase !== 'balanco');
  return rel;
};

/* ═══ OS NÚMEROS DA CASA (para metas e marcos) ═══ */
function contar(r){
  const p = Dono.p;
  const c = p.cont = p.cont || { corridas: 0, pontos: 0, podios: 0, vitorias: 0, dobradinhas: 0, poles: 0 };
  (r.corridas || []).forEach(x => {
    /* a ordem do dono valia só para aquele domingo */
    const d = Dono.Div.porId(x.div);
    /* a ordem que valeu naquele domingo fica no relatório da corrida (e na bandeirada) */
    if(d && x.r){ x.r.ordem = d.fdsOrdem || 'normal'; const rel = (d.relat || [])[(d.relat || []).length - 1]; if(rel && rel.gp === x.r.gp) rel.ordem = x.r.ordem; }
    if(d && d.C) Dono.em(d, C => { if(C.decisao){ C.decisao.estr = { 0: 'normal', 1: 'normal' }; C.decisao.motor = 'normal'; C.decisao.ordem = 'livre'; } });
    if(d) d.fdsOrdem = null;
    const rr = x.r; if(!rr || !rr.nossos) return;
    c.corridas++;
    const pos = rr.nossos.filter(n => n.pos && !n.dnf).map(n => n.pos);
    if(rr.pts > 0) c.pontos++;
    if(pos.some(v => v <= 3)) c.podios++;
    if(pos.indexOf(1) >= 0) c.vitorias++;
    if(pos.indexOf(1) >= 0 && pos.indexOf(2) >= 0) c.dobradinhas++;
    if(rr.pole && rr.nossos.some(n => n.nome === rr.pole)) c.poles++;
  });
}
/* os resultados do ano de uma divisão, a partir dos relatórios das corridas */
const doAno = d => {
  const L = (d.relat || []).filter(x => x && x.nossos);
  const pos = x => x.nossos.filter(n => n.pos && !n.dnf).map(n => n.pos);
  return { corridas: L.length, pontos: L.filter(x => x.pts > 0).length, podios: L.filter(x => pos(x).some(v => v <= 3)).length, vitorias: L.filter(x => pos(x).indexOf(1) >= 0).length };
};
const posAgora = d => { try { const sea = d.C && d.C.temporada; return sea && sea.round ? Dono.em(d, () => Chefe.posConstrutores(sea, 'EU')) : null; } catch(e){ return null; } };
const nEquipes = d => { const sea = d.C && d.C.temporada; return sea ? sea.teams.length : null; };

/* ═══ AS METAS DA TEMPORADA ═══ */
const M = Dono.Metas = {};
/* a divisão que é a vitrine do grupo: a de categoria mais alta (a mais cara) */
M.vitrine = function(){
  const L = Dono.Div.ativas(); if(!L.length) return null;
  const peso = d => { try { return Dono.em(d, () => (Chefe.ehTopo() ? 1e6 : 0) + Chefe.fatorCat() * 1e5); } catch(e){ return 0; } };
  return L.slice().sort((a, b) => peso(b) - peso(a))[0];
};
M.gerar = function(){
  const p = Dono.p; if(!p) return null;
  const lista = [];
  const d = M.vitrine();
  if(d){
    const ult = d.ultimoBalanco;
    if(ult && ult.pos){
      const alvo = Math.max(1, ult.pos - (ult.pos > 6 ? 2 : 1));
      lista.push({ k: 'pos', div: d.id, alvo, base: alvo, txt: '' });
    } else lista.push({ k: 'pontos', div: d.id, alvo: 3, base: 3, txt: '' });
    /* uma segunda divisão ganha a sua meta própria, mais leve */
    const outra = Dono.Div.ativas().find(x => x !== d);
    if(outra && !(outra.ultimoBalanco && outra.ultimoBalanco.pos <= 3)) lista.push({ k: 'pontos', div: outra.id, alvo: 4, base: 4 });
    else if(outra) lista.push({ k: 'podios', div: outra.id, alvo: 3, base: 3 });
  }
  /* dinheiro: fechar o ano melhor que o plano (a projeção das divisões, o patrocínio contratado e o custo do grupo) */
  const caixa = Dono.Fin.caixaTotal();
  let plano = null; try { const rr = R.calc(); plano = rr && rr.plano; } catch(e){}
  const saldo = plano ? plano.saldo : -Math.abs(caixa) * .3;
  /* o plano das divisões não conta o desenvolvimento que o chefe gasta: a meta deixa queimar até 20% do caixa */
  const alvoCx = Math.round(caixa > 0 ? Math.max(caixa * .15, caixa - Math.max(saldo < 0 ? -saldo * .8 : 0, caixa * .2)) : caixa * .5);
  if(lista.length < 3) lista.push({ k: 'caixa', alvo: alvoCx, base: alvoCx, ini: Math.round(caixa), saldo: Math.round(saldo) });
  /* sem divisão não há carro para vender: a meta é ter a primeira divisão até o fim do ano */
  if(!Dono.Div.ativas().length && lista.length < 3) lista.push({ k: 'divisao', alvo: 1, base: 1 });
  /* negócio: patrocínio no fim do ano acima do que entra hoje */
  else if(lista.length < 3){
    const pat = Dono.Patro.valorAnualContratos();
    const antes = ((Dono.Fin.doAno(p.ano - 1) || {}).receita || {}).patrocinio || 0;
    const ref = Math.max(pat, antes);
    const alvo = ref > 0 ? Dono.arred(ref * 1.2, 10000) : null;
    if(alvo) lista.push({ k: 'patro', alvo, base: alvo });
    else lista.push({ k: 'contratos', alvo: 2, base: 2 });
  }
  p.metas = { ano: p.ano, lista: lista.slice(0, 3), fechadas: false };
  return p.metas;
};
M.garantir = function(){
  const p = Dono.p; if(!p || p.fim) return null;
  if(!p.metas || p.metas.ano !== p.ano) M.gerar();
  return p.metas;
};
M.lista = () => { const m = M.garantir(); return m ? m.lista : []; };
/* subir uma meta: mais difícil, o dobro do prêmio e do castigo (só no inverno) */
M.subir = function(i){
  const p = Dono.p, m = M.garantir(); if(!m || p.fase !== 'inverno') return 'As metas só mudam no inverno.';
  const x = m.lista[i]; if(!x || x.amb || x.k === 'divisao') return '';
  x.amb = true;
  if(x.k === 'pos') x.alvo = Math.max(1, x.alvo - (x.alvo > 4 ? 2 : 1));
  else if(x.k === 'pontos' || x.k === 'podios' || x.k === 'contratos') x.alvo = x.alvo + Math.max(1, Math.round(x.alvo * .6));
  else if(x.k === 'caixa') x.alvo = Math.round(x.ini != null && x.ini > 0 ? x.ini - (x.ini - x.alvo) * .5 : x.alvo * 1.25);
  else if(x.k === 'patro') x.alvo = Dono.arred(x.alvo * 1.25, 10000);
  return 'Meta mais alta: o prêmio e o castigo dobram.';
};
M.descer = function(i){
  const p = Dono.p, m = M.garantir(); if(!m || p.fase !== 'inverno') return '';
  const x = m.lista[i]; if(!x || !x.amb) return '';
  x.amb = false; x.alvo = x.base;
  return 'Meta de volta ao normal.';
};
/* o texto e o andamento de uma meta, sempre a partir do estado real */
M.ler = function(x){
  const p = Dono.p, d = x.div ? Dono.Div.porId(x.div) : null;
  const nome = d ? d.nome : '';
  /* a divisão foi vendida ou fechada: a meta sai da conta, sem prêmio nem castigo */
  if(x.div && (!d || d.status !== 'ativa')) return { txt: (nome ? nome + ': ' : '') + 'meta cancelada (a divisão saiu do grupo)', curto: '—', atual: 'cancelada', ok: false, pct: 0, nome, cancelada: true };
  if(x.k === 'pos'){
    const atual = d ? posAgora(d) : null;
    return { txt: x.alvo === 1 ? nome + ' campeã do campeonato de equipes' : nome + ' entre as ' + x.alvo + ' primeiras do campeonato de equipes', curto: 'Top ' + x.alvo, atual: atual ? atual + 'º' : 'ainda sem corrida', ok: atual != null && atual <= x.alvo, pct: atual ? clamp(1 - (atual - x.alvo) / Math.max(1, (nEquipes(d) || 10) - x.alvo), 0, 1) : 0, nome };
  }
  if(x.k === 'pontos' || x.k === 'podios'){
    const a = d ? doAno(d)[x.k] : 0;
    return { txt: nome + (x.k === 'pontos' ? ' pontua em ' + x.alvo + ' corridas' : ' sobe ao pódio ' + x.alvo + ' vezes'), curto: Math.min(a, x.alvo) + ' de ' + x.alvo, atual: a >= x.alvo ? 'cumprida, com ' + a : a + ' de ' + x.alvo, ok: a >= x.alvo, pct: clamp(a / x.alvo, 0, 1), nome };
  }
  if(x.k === 'caixa'){
    const c = Dono.Fin.caixaTotal();
    return { txt: 'Fechar o ano com o caixa do grupo acima de ' + fmt(x.alvo), curto: fmt(c), atual: 'hoje ' + fmt(c), ok: c >= x.alvo, pct: x.ini > x.alvo ? clamp((c - x.alvo) / Math.max(1, x.ini - x.alvo), 0, 1) : (c >= x.alvo ? 1 : 0) };
  }
  if(x.k === 'patro'){
    const v = Dono.Patro.valorAnualContratos();
    return { txt: 'Patrocínio por ano acima de ' + fmt(x.alvo), curto: fmt(v), atual: 'hoje ' + fmt(v), ok: v >= x.alvo, pct: clamp(v / x.alvo, 0, 1) };
  }
  if(x.k === 'divisao'){
    const n = Dono.Div.ativas().length;
    return { txt: 'Abrir ou comprar a primeira divisão esportiva', curto: n + ' de 1', atual: n ? 'feito' : 'nenhuma divisão ainda', ok: n >= 1, pct: n ? 1 : 0 };
  }
  if(x.k === 'contratos'){
    const n = Dono.Patro.ativos().length;
    return { txt: 'Ter ' + x.alvo + ' contratos de patrocínio ativos', curto: Math.min(n, x.alvo) + ' de ' + x.alvo, atual: n + (n === 1 ? ' contrato ativo' : ' contratos ativos'), ok: n >= x.alvo, pct: clamp(n / x.alvo, 0, 1) };
  }
  return { txt: '', atual: '', ok: false, pct: 0 };
};
M.PREMIO = { emp: 2, pop: 2, conf: 6 };
/* o fim do ano cobra: reputação (e a confiança do conselho, se houver um) */
M.fechar = function(){
  const p = Dono.p, m = p.metas;
  if(!m || m.ano !== p.ano || m.fechadas) return null;
  let ok = 0;
  m.lista.forEach(x => {
    const l = M.ler(x); x.fim = l.ok; x.atualFim = l.atual;
    if(l.cancelada){ x.cancelada = true; return; }
    const k = x.amb ? 2 : 1;
    if(l.ok){ ok++; Dono.Rep.mexer(x.k === 'caixa' || x.k === 'patro' || x.k === 'contratos' || x.k === 'divisao' ? 'empresarial' : 'esportiva', M.PREMIO.emp * k, 'meta da temporada cumprida'); Dono.Rep.mexer('popularidade', 1 * k, 'meta da temporada'); }
    else Dono.Rep.mexer(x.k === 'caixa' || x.k === 'patro' || x.k === 'contratos' || x.k === 'divisao' ? 'empresarial' : 'esportiva', -1.5 * k, 'meta da temporada perdida');
    if(p.conselho) p.conselho.conf = clamp(p.conselho.conf + (l.ok ? M.PREMIO.conf : -M.PREMIO.conf) * k, 0, 100);
  });
  const validas = m.lista.filter(x => !x.cancelada).length;
  m.fechadas = true; m.ok = ok; m.validas = validas;
  Dono.noticia('Metas de ' + p.ano + ': ' + ok + ' de ' + validas + ' cumpridas.', ok === validas ? 'g' : ok ? '' : 'rd');
  return m;
};
const bal0 = J.balanco;
J.balanco = function(){ const r = bal0.apply(J, arguments); try { M.fechar(); MK.checar(); /* as metas mexem na reputação: a foto do ano é a de depois delas */ if(r && r.rep) r.rep = Object.assign({}, Dono.p.rep); } catch(e){ console.error(e); } return r; };
const novo0 = J.novoAno;
J.novoAno = function(){ const r = novo0.apply(J, arguments); try { if(Dono.p && Dono.p.fase === 'inverno'){ M.gerar(); Dono.p.placarAno = { ano: Dono.p.ano, sem: 1, v: Dono.placar() }; } } catch(e){ console.error(e); } return r; };
const criar0 = J.criar;
J.criar = function(){ const r = criar0.apply(J, arguments); try { const p = Dono.p; p.cont = p.cont || { corridas: 0, pontos: 0, podios: 0, vitorias: 0, dobradinhas: 0, poles: 0 }; p.marcos = p.marcos || {}; p.marcosNovos = []; M.gerar(); p.placarAno = { ano: p.ano, sem: 1, v: Dono.placar() }; } catch(e){ console.error(e); } return r; };

/* ═══ OS MARCOS ═══ as primeiras vezes e as grandes conquistas */
const MK = Dono.Marcos = {};
MK.LISTA = [
  { k: 'corrida1', n: 'A primeira largada', txt: 'A organização larga pela primeira vez.', t: 1, c: (p, c) => c.corridas >= 1 },
  { k: 'patro1', n: 'O primeiro patrocinador', txt: 'Uma marca põe dinheiro na organização.', t: 1, c: p => Dono.Patro.ativos().length >= 1 },
  { k: 'pontos1', n: 'Os primeiros pontos', txt: 'Um carro da organização pontua.', t: 1, c: (p, c) => c.pontos >= 1 },
  { k: 'rival1', n: 'O rival batido', txt: 'Vencer o duelo do ano contra a equipe que você escolheu.', t: 2, c: p => (p.rivais || []).some(x => x.fim === 'v') },
  { k: 'podio1', n: 'O primeiro pódio', txt: 'Um carro da organização no pódio.', t: 2, c: (p, c) => c.podios >= 1, grande: true },
  { k: 'vitoria1', n: 'A primeira vitória', txt: 'A organização vence uma corrida.', t: 3, c: (p, c) => c.vitorias >= 1, grande: true },
  { k: 'pole1', n: 'A primeira pole', txt: 'Um carro da organização larga na frente de todos.', t: 2, c: (p, c) => c.poles >= 1 },
  { k: 'dobradinha', n: 'Dobradinha', txt: 'Primeiro e segundo lugares na mesma corrida.', t: 3, c: (p, c) => c.dobradinhas >= 1, grande: true },
  { k: 'vitorias10', n: 'Dez vitórias', txt: 'A organização chega a dez vitórias.', t: 3, c: (p, c) => c.vitorias >= 10 },
  { k: 'vitorias50', n: 'Cinquenta vitórias', txt: 'Meia centena de vitórias.', t: 4, c: (p, c) => c.vitorias >= 50 },
  { k: 'grande1', n: 'Dona da grande corrida', txt: 'A organização vence a grande corrida do ano de uma categoria.', t: 4, c: p => (p.grandes || []).some(g => g.pos === 1), grande: true },
  { k: 'titulo1', n: 'O primeiro título', txt: 'A organização é campeã.', t: 4, c: p => (p.titulos || []).length >= 1, grande: true },
  { k: 'titulos5', n: 'Cinco títulos', txt: 'Uma dinastia começa.', t: 4, c: p => (p.titulos || []).length >= 5 },
  { k: 'div2', n: 'Um grupo de verdade', txt: 'A organização corre em duas categorias.', t: 2, c: () => Dono.Div.ativas().length >= 2 },
  { k: 'div4', n: 'Um império', txt: 'Quatro divisões ao mesmo tempo.', t: 3, c: () => Dono.Div.ativas().length >= 4 },
  { k: 'compra1', n: 'A primeira compra', txt: 'A organização compra uma equipe real.', t: 2, c: () => Dono.Div.ativas().some(d => d.real) },
  { k: 'f1', n: 'Na Fórmula 1', txt: 'Uma divisão no grid da categoria máxima.', t: 4, c: () => Dono.Div.ativas().some(d => d.sk === 'f1' && d.C && d.C.topo), grande: true },
  { k: 'lucro1', n: 'Um ano no azul', txt: 'A organização fecha um ano com lucro.', t: 2, c: p => (p.historia || []).some(h => h.fin && h.fin.resultado > 0) },
  { k: 'metas3', n: 'Ano perfeito', txt: 'Todas as metas de uma temporada cumpridas.', t: 3, c: p => !!(p.metas && p.metas.fechadas && p.metas.validas >= 2 && p.metas.ok === p.metas.validas) },
  { k: 'decada', n: 'Dez temporadas', txt: 'Uma década de organização.', t: 3, c: p => (p.historia || []).length >= 10 }
];
MK.TIER = { 1: 'bronze', 2: 'prata', 3: 'ouro', 4: 'lenda' };
MK.de = k => MK.LISTA.find(x => x.k === k);
/* confere os marcos; os que já valiam quando o save foi aberto pela primeira vez entram sem festa */
MK.checar = function(silencioso){
  const p = Dono.p; if(!p) return [];
  const primeira = !p.marcos;
  p.marcos = p.marcos || {};
  p.marcosNovos = p.marcosNovos || [];
  const c = p.cont = p.cont || { corridas: 0, pontos: 0, podios: 0, vitorias: 0, dobradinhas: 0, poles: 0 };
  /* um save antigo: as vitórias, os pódios e as corridas dos anos passados contam (sem festa) */
  if(primeira){
    c.corridas = c.pontos = c.podios = c.vitorias = 0;
    (p.historia || []).forEach(h => (h.divs || []).forEach(x => { c.corridas += 1; if(x.pts > 0) c.pontos += 1; c.podios += x.pod || 0; c.vitorias += x.v || 0; }));
    Dono.Div.ativas().forEach(d => { const a = doAno(d); c.corridas += a.corridas; c.pontos += a.pontos; c.podios += a.podios; c.vitorias += a.vitorias; });
  }
  const novos = [];
  MK.LISTA.forEach(m => {
    if(p.marcos[m.k]) return;
    let ok = false; try { ok = !!m.c(p, c); } catch(e){}
    if(!ok) return;
    p.marcos[m.k] = { ano: p.ano, sem: p.sem };
    if(primeira || silencioso) return;
    novos.push(m.k);
    p.marcosNovos.push(m.k);
    Dono.noticia('Marco · ' + m.n + ' · ' + m.txt, 'g');
  });
  if(p.marcosNovos.length > 8) p.marcosNovos = p.marcosNovos.slice(-8);
  return novos;
};
MK.tirarNovos = function(){ const p = Dono.p; const L = (p && p.marcosNovos) || []; if(p) p.marcosNovos = []; return L; };

/* ═══ O PLACAR DA CAPA ═══ os números da casa e a base do ano (1º de janeiro), guardada no save */
Dono.placar = function(){
  const p = Dono.p; if(!p) return {};
  const Fn = Dono.Fin;
  const o = { 'Caixa do grupo': Fn.caixaTotal(), 'Holding': p.fin.caixa, 'Dívida': Fn.dividaTotal() };
  try { o['Valor da marca'] = Dono.Rep.valorMarca(); } catch(e){}
  try { o['Patrimônio'] = Fn.patrimonio(); } catch(e){}
  try { o['Valor da empresa'] = Fn.valorEmpresa().total; } catch(e){}
  return o;
};
Dono.placarBase = function(){
  const p = Dono.p; if(!p) return null;
  if(!p.placarAno || p.placarAno.ano !== p.ano) p.placarAno = { ano: p.ano, sem: p.sem, v: Dono.placar() };
  return p.placarAno;
};

/* um save antigo: a meta de posição dos patrocinadores com o texto do número certo */
(Dono.migracoes || []).push(function(p){ (p.contratos || []).concat(p.ofertas || []).forEach(c => (c.metas || []).forEach(mt => { if(mt.k === 'pos' && Dono.Patro && Dono.Patro.metaPos) mt.n = Dono.Patro.metaPos(mt.v); })); });

/* ═══ O RADAR DE CAIXA ═══ */
const R = Dono.Radar = {};
/* o que se paga (ou entra) uma vez só não é ritmo: taxa de inscrição, compra e venda de equipes,
   obras, aportes e empréstimos ficam fora da projeção */
R.UNICAS = { inscricao: 1, compra: 1, venda: 1, obras: 1, aporte: 1, dono: 1, investidor: 1, emprestimo: 1, amortizacao: 1, transferencias: 1, multas: 1, rescisoes: 1, outros: 1, desenvolvimento: 1 };
R.recorrente = function(mapa, div){
  const m = {};
  Object.keys(mapa || {}).forEach(k => { if(!R.UNICAS[k.split('|')[1]]) m[k] = mapa[k]; });
  return Dono.Fin.somar(m, div);
};
R.calc = function(){
  const p = Dono.p; if(!p) return null;
  const caixa = Dono.Fin.caixaTotal();
  const fimAno = p.fase === 'balanco';
  /* o ritmo: o resultado dos dois últimos meses fechados (ou do mês corrente, no começo).
     O desenvolvimento do carro vem em golpes (um pacote, um projeto): entra pela média da temporada,
     para a projeção não saltar de um mês para o outro */
  const mes = Dono.mesDaSemana(p.ano, p.sem);
  let soma = 0, meses = 0;
  const doMesRec = (m, dv) => R.recorrente((p.fin.mes || {})[Dono.Fin.chaveMes(p.ano, m)], dv);
  /* o carro do ano e o motor são pagos de uma vez em fevereiro: o ritmo da temporada começa em março */
  for(let m = mes - 1; m >= Math.max(p.fase === 'temporada' ? 3 : 1, mes - 2); m--){ const r = doMesRec(m); soma += r.tr + r.td; meses++; }
  if(!meses){ const r = doMesRec(mes); soma = r.tr + r.td; meses = Math.max(.25, (p.sem % 4.33) / 4.33); }
  let dev = 0, mDev = 0;
  for(let m = 3; m < mes; m++){ const x = (p.fin.mes || {})[Dono.Fin.chaveMes(p.ano, m)] || {}; Object.keys(x).forEach(k => { if(k.split('|')[1] === 'desenvolvimento') dev += x[k]; }); mDev++; }
  const porSemana = (soma / Math.max(.25, meses) + (p.fase === 'temporada' && mDev ? dev / Math.max(3, mDev) : 0)) / 4.33;
  const restam = Math.max(0, (p.fase === 'balanco' ? 0 : Dono.SEM_BALANCO - p.sem));
  /* no inverno, o plano do ano: o que cada divisão projeta gastar e ganhar */
  let plano = null;
  if(p.fase === 'inverno'){
    let saldo = 0, academia = 0;
    Dono.Div.ativas().forEach(d => { try { const pr = Dono.em(d, () => Chefe.projecao()); saldo += pr.saldo || 0; academia += (pr.c && pr.c.academia) || 0; } catch(e){} });
    const grupo = R.recorrente((p.fin.anual || {})[p.ano - 1], 'grupo');
    const custoGrupo = grupo.td ? grupo.td : doMesRec(mes, 'grupo').td * 12;
    const patro = Dono.Patro.valorAnualContratos();
    plano = { saldo: Math.round(saldo + custoGrupo + patro), academia: Math.round(academia), patro: Math.round(patro), fim: Math.round(caixa + saldo + custoGrupo + patro) };
  }
  else if(p.fase === 'temporada' && p.sem < Dono.SEM_INI && p.planoAbertura && p.planoAbertura.ano === p.ano) plano = p.planoAbertura;
  const projFim = plano ? plano.fim : Math.round(caixa + porSemana * restam);
  /* o prêmio do campeonato cai no balanço, pela posição de hoje: fora da conta do caixa que corre, mas à vista */
  let premio = 0; const pos = [];
  if(p.fase === 'temporada' && !plano) Dono.Div.ativas().forEach(d => { try { const x = Dono.em(d, () => Chefe.fluxo()); if(x && x.premio > 0){ premio += x.premio; const lugar = posAgora(d); if(lugar) pos.push(lugar); } } catch(e){} });
  /* um caixa que dura além do balanço não "zera": o ano fecha antes, e com o prêmio */
  const zera = porSemana < 0 && caixa > 0 ? Math.floor(caixa / -porSemana) : caixa <= 0 ? 0 : null;
  /* com o plano do ano na mão vale o plano: carro e motor pagos de uma vez na abertura não são o "ritmo" da temporada */
  const semanas = zera != null && caixa > 0 && (plano || (p.fase === 'temporada' && zera > restam)) ? null : zera;
  const nivel = caixa < 0 ? 'vermelho' : (semanas != null && semanas <= 12) || projFim + premio < 0 ? 'vermelho' : (semanas != null && semanas <= 26) || projFim + premio < caixa * .25 ? 'amarelo' : 'verde';
  return { caixa: Math.round(caixa), porSemana: Math.round(porSemana), semanas, projFim, premio: Math.round(premio), pos: pos.length === 1 ? pos[0] : null, restam, plano, nivel, fimAno };
};
R.txt = function(r){
  r = r || R.calc(); if(!r) return '';
  if(r.caixa < 0) return 'O caixa do grupo está negativo.';
  if(r.plano) return r.plano.fim < 0 ? 'O plano do ano fecha no vermelho: ' + fmt(r.plano.fim) + ' no fim da temporada.' : 'O plano do ano fecha com ' + fmt(r.plano.fim) + ' no caixa.';
  if(r.semanas != null && r.semanas < 60) return 'No ritmo dos últimos meses, o caixa zera em ' + r.semanas + (r.semanas === 1 ? ' semana.' : ' semanas.');
  return 'No ritmo dos últimos meses, o ano termina com ' + fmt(r.projFim) + ' no caixa.';
};
/* o aviso chega antes da crise, uma vez por nível */
R.checar = function(){
  const p = Dono.p; if(!p || p.fim) return;
  const r = R.calc(); if(!r) return;
  const k = r.nivel;
  if(k === 'verde'){ p.radarAviso = null; return; }
  if(p.radarAviso === k + '|' + p.ano) return;
  if(k === 'amarelo' && p.radarAviso && p.radarAviso.indexOf('vermelho') === 0) return;
  p.radarAviso = k + '|' + p.ano;
  if(r.caixa >= 0) Dono.noticia('Radar de caixa · ' + R.txt(r), k === 'vermelho' ? 'rd' : '');
};
})();
