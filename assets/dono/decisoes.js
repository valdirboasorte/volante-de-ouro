/* ═══ MODO PROPRIETÁRIO · as decisões que chegam ao dono ═══
   O que o chefe de equipe resolvia calado e agora passa pela mesa do dono:
   · o paddock: os imprevistos do motor do chefe (CH_EVENTOS), com a chance de cada saída à vista;
   · o carro: pacotes de atualização e projetos de peça, com custo, prazo, ganho e chance;
   · o caixa: a divisão que fica sem um mês de operação pede uma decisão, ou o grupo cobre sozinho;
   · o grupo: com duas divisões ou mais, uma vez por mês, uma escolha em que só uma delas ganha.
   Quem não responde fica com o que o chefe faria (a última opção ou a marcada como padrão), e quem
   deixa os fins de semana com o chefe não recebe nada disto: continua tudo como era. */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const X = Dono.Decisoes = {};
const T = Dono.Eventos.TIPOS;
const fmt = v => Dono.Fin.fmt(v);
const pct = v => Math.round(v * 100);
const agora = () => Dono.p.ano * 60 + Dono.p.sem;
X.doDono = () => !(Dono.Fds && Dono.Fds.modo() === 'chefe');

/* ═══ O PADDOCK ═══ o evento já foi sorteado pelo motor (C.evento); aqui ele vira uma decisão.
   Devolve true quando não sobra nada para o chefe resolver. */
X.paddock = function(div, C, padrao){
  const ev = C.evento; if(!ev) return true;
  const def = CH_EVENTOS.find(e => e.k === ev.k);
  /* a proposta pela equipe inteira é assunto do dono e já tem a decisão dela (compraDivisao) */
  if(!def || ev.k === 'compra'){ C.evento = null; return true; }
  if(!X.doDono()) return false;
  const ctx = ev.ctx || {};
  const ops = def.ops.map((o, i) => { const ch = o.ch == null ? null : typeof o.ch === 'function' ? o.ch(ctx) : o.ch; return Object.assign({ k: 'o' + i, t: o.t, d: o.d || '' }, ch == null ? {} : { ch }); });
  const e = Dono.Eventos.abrir({ tipo: 'paddock', ref: div.id + '|' + ev.k, titulo: def.titulo, txt: typeof def.texto === 'function' ? def.texto(ctx) : String(def.texto || ''), ops, padrao: 'o' + padrao,
    dados: { div: div.id, k: ev.k, ctx }, semanas: 3 });
  if(!e) return false;
  C.evento = null;
  return true;
};
T.paddock = { resolver(e, k){
  const div = Dono.Div.porId(e.dados.div), i = +String(k).slice(1);
  if(!div || !div.C || div.status !== 'ativa') return '';
  return Dono.em(div, C => {
    if(!C.temporada) return 'A temporada acabou e o assunto morreu com ela.';
    return Dono.comSemente('paddock|' + e.id + '|' + k, () => {
      C.evento = { k: e.dados.k, ctx: e.dados.ctx };
      const r = Chefe.resolverEvento(i);
      return r && r.txt ? r.txt : '';
    });
  });
} };

/* ═══ O CARRO ═══ */
/* em que lugar do grid está o carro, em ritmo puro, com uma dada força */
X.lugar = (C, forca) => C.temporada ? 1 + C.temporada.teams.filter(t => t.id !== 'EU' && t.str > forca).length : null;
/* quanto falta para o carro logo acima */
X.folga = (C, forca) => { const t = C.temporada.teams.filter(x => x.id !== 'EU' && x.str > forca).sort((a, b) => a.str - b.str)[0]; return t ? ', a ' + (Math.round((t.str - forca) * 10) / 10).toString().replace('.', ',') + ' da ' + t.name : ''; };
/* as chances do motor: "ótimo" ou "bom" contam como certo */
X.pacotePrev = function(C, area, nivel){
  const ef = Chefe.eficiencia(area) * (1 - (C.plano.futuro || 0) * .08);
  const ch = clamp(.42 + (ef - 1) * .6 + (C.instal.sim || 0) * .03, .15, .85);
  const folga = clamp((104 - C.carro[area]) / 30, .2, 1), ganho = [0, 1.3, 2.5, 3.9][nivel] * ef * folga;
  const novo = Object.assign({}, C.carro); novo[area] = clamp(novo[area] + ganho, 5, 100);
  return { area, nivel, ch, ganho, custo: Math.round(Chefe.M(Chefe.PACOTE_CUSTO[nivel]) / 1000) * 1000, antes: X.lugar(C, Chefe.forca()), depois: X.lugar(C, Chefe.forca(novo)) };
};
const NIVEL = ['', 'pequeno', 'médio', 'grande'];
const artigo = { aero: 'na aerodinâmica', chassi: 'no chassi', motor: 'no motor', confiab: 'na confiabilidade' };
const txtPacote = v => 'Custa ' + fmt(v.custo) + '. ' + (v.area === 'confiab' ? 'Quebra menos: +' + (Math.round(v.ganho * 10) / 10).toString().replace('.', ',') + ' de confiabilidade.' : 'Se der certo: +' + (Math.round(v.ganho * 10) / 10).toString().replace('.', ',') + ' na área. ' + (v.depois < v.antes ? 'O carro iria do ' + v.antes + 'º para o ' + v.depois + 'º lugar em ritmo.' : 'Aproxima o carro do ' + Math.max(1, v.antes - 1) + 'º em ritmo.'));
X.pacotes = function(){
  const p = Dono.p;
  if(p.fase !== 'temporada' || !X.doDono()) return;
  Dono.Div.ativas().forEach(div => { if(div.C && div.politica.evolucao !== 'chefe' && div.politica.corte !== p.ano) Dono.em(div, C => {
    if(!C.temporada || C.temporada.round >= C.temporada.calendar.length - 1) return;
    if(Pecas.ativo()) return X.projeto(div, C);
    const w = Chefe.janelaPacote(); if(w == null) return;
    const chave = p.ano + '|' + w;
    if(div.pac && div.pac.k === chave) return;
    const pesos = Chefe.pesos(C.ano), ar = Chefe.areasAtivas().filter(a => a !== 'futuro' && a !== 'confiab').sort((a, b) => (pesos[b] || 0) - (pesos[a] || 0));
    const a0 = ar[0], a1 = ar[1] || 'confiab';
    const L = [X.pacotePrev(C, a0, 3), X.pacotePrev(C, a0, 1), X.pacotePrev(C, a1, 2)];
    const e = Dono.Eventos.abrir({ tipo: 'pacote', ref: div.id, titulo: 'A fábrica quer um pacote de atualização', semanas: 4, dados: { div: div.id, w, cx: fmt(Math.round(C.caixa)), L: L.map(v => ({ a: v.area, n: v.nivel })) },
      txt: 'O carro da ' + div.nome + ' é o ' + L[0].antes + 'º de ' + C.temporada.teams.length + ' em ritmo. Dá para levar um pacote à pista já na próxima corrida; o dinheiro sai do caixa da divisão (' + fmt(Math.round(C.caixa)) + ') e, se faltar, do grupo.',
      ops: L.map((v, i) => ({ k: 'p' + i, t: 'Pacote ' + NIVEL[v.nivel] + ' ' + artigo[v.area], d: txtPacote(v), ch: v.ch })).concat([{ k: 'nao', t: 'Guardar o dinheiro', d: 'Nada muda no carro.' }, { k: 'chefe', t: 'Deixar com o chefe', d: 'Ele escolhe a área e o tamanho, se o caixa deixar.' }]) });
    /* a mesa está cheia: o chefe decide, como antes */
    div.pac = { k: chave, st: e ? 'mesa' : 'chefe' };
  }); });
};
/* o chefe pode levar um pacote por conta própria? */
X.chefeLeva = (div, w) => div.politica.corte !== Dono.p.ano && !(div.pac && div.pac.k === Dono.p.ano + '|' + w && div.pac.st !== 'chefe');
/* paga da divisão; o que faltar vem do grupo. Devolve '' ou o motivo de não dar */
X.pagar = function(div, custo, motivo){
  const falta = Math.max(0, custo - Math.max(0, div.C.caixa));
  if(falta > Math.max(0, Dono.p.fin.caixa)) return 'Falta dinheiro: ' + motivo + ' custa ' + fmt(custo) + ' e o grupo não cobre.';
  if(falta > 0) Dono.Fin.transferir(div, Math.ceil(falta / 1000) * 1000, motivo);
  return '';
};
const TIER = { otimo: 'Deu muito certo', bom: 'Deu certo', morno: 'Rendeu pouco', ruim: 'Não funcionou' };
T.pacote = { resolver(e, k){
  const div = Dono.Div.porId(e.dados.div); if(!div || !div.C || !div.C.temporada) return '';
  const marca = st => { if(div.pac) div.pac.st = st; };
  if(k === 'chefe'){ marca('chefe'); return 'O chefe da ' + div.nome + ' cuida do pacote.'; }
  if(k === 'nao'){ marca('nao'); return 'A ' + div.nome + ' guarda o dinheiro desta janela.'; }
  const v = e.dados.L[+String(k).slice(1)]; if(!v) return '';
  return Dono.em(div, C => {
    if(Chefe.janelaPacote() !== e.dados.w){ marca('nao'); return 'A janela deste pacote já fechou.'; }
    const custo = Math.round(Chefe.M(Chefe.PACOTE_CUSTO[v.n])), falta = X.pagar(div, custo, 'pacote de atualização');
    if(falta){ marca('chefe'); return falta; }
    const antes = X.lugar(C, Chefe.forca());
    const r = Dono.comSemente('pacote|' + e.id + '|' + k, () => Chefe.levarPacote(v.a, v.n));
    marca('feito');
    if(!r) return 'A janela deste pacote já fechou.';
    const depois = X.lugar(C, Chefe.forca()), d = Math.round(r.delta * 10) / 10, sinal = (d >= 0 ? '+' : '−') + String(Math.abs(d)).replace('.', ',');
    const t = TIER[r.tier] + ': ' + sinal + ' ' + artigo[v.a] + '. O carro da ' + div.nome + (depois !== antes ? ' foi do ' + antes + 'º para o ' + depois + 'º em ritmo.' : ' segue o ' + depois + 'º em ritmo' + X.folga(C, Chefe.forca()) + '.');
    Dono.noticia('Pacote de atualização: ' + t, r.tier === 'ruim' ? 'rd' : r.tier === 'morno' ? '' : 'g', { div: div.id });
    return t;
  });
} };
/* na F1 e no WEC o carro é feito de peças: três vezes por ano o dono pode bancar um projeto a mais */
X.projeto = function(div, C){
  const p = Dono.p, sea = C.temporada, n = sea.calendar.length;
  const qual = [.12, .38, .62].findIndex((f, i, a) => sea.round >= Math.floor(n * f) && sea.round < Math.floor(n * (a[i + 1] || .8)));
  if(qual < 0) return;
  const chave = p.ano + '|p' + qual;
  if(div.pac && div.pac.k === chave) return;
  const P = Pecas.P(); if(!P || P.proj.filter(x => x.st === 'proj').length >= Pecas.capacidade()) return;
  /* o que as próximas pistas pedem do carro */
  const pede = {}; sea.calendar.slice(sea.round + 1, sea.round + 7).forEach(t => { const w = Pecas.PISTA[t.type] || Pecas.PISTA.mixed; Object.keys(w).forEach(a => pede[a] = (pede[a] || 0) + w[a]); });
  const cands = [];
  Pecas.partes().forEach(parte => {
    if(P.proj.some(x => x.st === 'proj' && x.p === parte)) return;
    const def = Pecas.PARTES[parte];
    Object.keys(def.w).forEach(foco => [1, 2].forEach(int => {
      const v = Pecas.previsao(parte, foco, int), r = Pecas.etapaPronta(v.dias + Pecas.diasFab(parte, 2));
      if(r == null || (v.horas && P.horas + v.horas > P.horasAno)) return;
      cands.push({ parte, foco, int, custo: v.custo, ch: v.chance, ganho: v.ganho * 1.7, r, nota: v.ganho * v.chance * (.4 + (pede[foco] || 0)) * (def.w[foco] || .2) });
    }));
  });
  if(!cands.length) return;
  cands.sort((a, b) => b.nota - a.nota);
  const esc = [cands[0]];
  const outra = cands.find(c => c.parte !== esc[0].parte); if(outra) esc.push(outra);
  const barata = cands.filter(c => esc.every(e => e.parte !== c.parte)).sort((a, b) => b.nota / b.custo - a.nota / a.custo)[0]; if(barata) esc.push(barata);
  const e = Dono.Eventos.abrir({ tipo: 'projeto', ref: div.id, titulo: 'Um projeto a mais para o carro', semanas: 4, dados: { div: div.id, cx: fmt(Math.round(C.caixa)), L: esc.map(c => ({ parte: c.parte, foco: c.foco, int: c.int })) },
    txt: 'A fábrica da ' + div.nome + ' tem lugar para um projeto além da rotina do chefe. As próximas pistas pedem ' + Pecas.ATTR[Object.keys(pede).sort((a, b) => pede[b] - pede[a])[0]].toLowerCase() + '. O dinheiro sai do caixa da divisão (' + fmt(Math.round(C.caixa)) + ') e, se faltar, do grupo.',
    ops: esc.map((c, i) => ({ k: 'p' + i, t: Pecas.PARTES[c.parte].n + ': ' + Pecas.ATTR[c.foco].toLowerCase(), d: 'Projeto ' + Pecas.INT[c.int].n.toLowerCase() + ', ' + fmt(Math.round(c.custo / 1000) * 1000) + '. Se der certo: +' + (Math.round(c.ganho * 10) / 10).toString().replace('.', ',') + ' no ponto forte. Corre a partir do GP ' + sea.calendar[c.r].gp + '.', ch: c.ch })).concat([{ k: 'nao', t: 'Só a rotina do chefe', d: 'Nenhum gasto extra.' }]) });
  if(e) div.pac = { k: chave, st: 'mesa' };
};
T.projeto = { resolver(e, k){
  const div = Dono.Div.porId(e.dados.div); if(!div || !div.C || !div.C.temporada) return '';
  if(div.pac) div.pac.st = 'chefe';
  if(k === 'nao') return 'A ' + div.nome + ' segue com a rotina do chefe.';
  const c = e.dados.L[+String(k).slice(1)]; if(!c) return '';
  return Dono.em(div, C => {
    const v = Pecas.previsao(c.parte, c.foco, c.int), falta = X.pagar(div, v.custo, 'projeto do dono');
    if(falta) return falta;
    const r = Pecas.projetar(c.parte, c.foco, c.int);
    if(!r.ok) return r.motivo;
    r.proj.dono = true;
    return Pecas.PARTES[c.parte].n + ' na prancheta: o projeto custou ' + fmt(Math.round(v.custo / 1000) * 1000) + ' e fica pronto em cerca de ' + Math.max(1, Math.round(v.dias / 7)) + ' semanas.';
  });
} };
/* o projeto que o dono bancou ficou pronto: ele fica sabendo no que deu */
X.projetoPronto = function(div, C, pr){
  if(!pr.dono || pr.avisado) return; pr.avisado = true;
  /* na mesma régua da promessa: o ponto forte da peça, contra a melhor versão que havia */
  const nova = Pecas.esp(pr.e), ant = (C.pecas.esp[pr.p] || []).filter(x => x !== nova && x.n < (nova ? nova.n : 99)).sort((a, b) => Pecas.notaEsp(b) - Pecas.notaEsp(a))[0];
  const ganho = nova && ant && nova.a[pr.foco] != null && ant.a[pr.foco] != null ? nova.a[pr.foco] - ant.a[pr.foco] : pr.dif || 0;
  const g = Math.round(ganho * 10) / 10, serve = (pr.dif || 0) > 0, num = (g >= 0 ? '+' : '−') + String(Math.abs(g)).replace('.', ',');
  const t = Pecas.PARTES[pr.p].n + ': ' + num + ' em ' + Pecas.ATTR[pr.foco].toLowerCase() + '. ' + (TIER[pr.tier] || TIER.bom) + '. ' + (serve ? 'Vai para os dois carros.' : 'A versão antiga continua no carro.');
  Dono.noticia('O seu projeto na ' + div.nome + ' ficou pronto. ' + t, serve ? 'g' : 'rd', { div: div.id });
  Dono.desfecho('Um projeto a mais para o carro', '', t, serve ? 'g' : 'rd');
};

/* ═══ O CAIXA DA DIVISÃO ═══ */
X.mesDe = div => (Dono.Div.custoAnual(div.sk, div.cat, Dono.p.ano, Dono.p.org.cc) || 0) / 12;
X.caixa = function(){
  const p = Dono.p; if(p.fase === 'balanco') return;
  const tri = p.ano * 4 + Math.floor((p.sem - 1) / 13);
  Dono.Div.ativas().forEach(div => {
    const mes = X.mesDe(div); if(!div.C || !(mes > 0)) return;
    div.avisos = div.avisos || {};
    if(div.politica.cobrir && div.C.caixa < mes * .5){
      const v = Dono.arred(Math.min(mes * 1.5 - div.C.caixa, Math.max(0, p.fin.caixa - mes)), 1000);
      if(v > mes * .1){
        Dono.Fin.transferir(div, v, 'cobertura automática');
        if(div.avisos.cob !== tri){ div.avisos.cob = tri; Dono.noticia('O grupo cobriu o caixa da ' + div.nome + ': ' + fmt(v) + ', como você mandou.', '', { div: div.id }); }
        return;
      }
    }
    /* entre meio mês e um mês, quem mandou cobrir sozinho não precisa ser perguntado de novo */
    if(div.politica.cobrir && div.C.caixa >= mes * .5 && p.fin.caixa > mes * 1.5) return;
    if(div.C.caixa >= mes || div.avisos.cx === tri) return;
    div.avisos.cx = tri;
    const cx = Math.round(div.C.caixa), { tres, ops, txt } = X.caixaMonta(div, mes);
    if(!X.doDono() || ops.length < 2 || !Dono.Eventos.abrir({ tipo: 'caixaDiv', ref: div.id, titulo: 'O caixa da ' + div.nome + ' está acabando', semanas: 4, dados: { div: div.id, v: tres }, txt, ops }))
      Dono.noticia('O caixa da ' + div.nome + ' está em ' + fmt(cx) + ' e não paga um mês de operação. O dinheiro vai pela página da divisão, em “Mandar dinheiro”.', 'rd', { div: div.id });
  });
};
/* o texto e as saídas, com o dinheiro de agora (a decisão fica semanas na mesa e o caixa anda) */
X.caixaMonta = function(div, mes){
    const p = Dono.p, cx = Math.round(div.C.caixa);
    const tres = Dono.arred(Math.min(mes * 3 - Math.min(0, cx), Math.max(0, p.fin.caixa) * .8), 1000);
    const ops = [];
    if(tres >= mes * .8){
      const nm = Math.max(1, Math.round((tres + Math.min(0, cx)) / mes));
      ops.push({ k: 'mandar', t: 'Mandar ' + fmt(tres), d: 'Sai da holding (' + fmt(p.fin.caixa) + ') e paga cerca de ' + nm + (nm === 1 ? ' mês de operação.' : ' meses de operação.') });
      if(!div.politica.cobrir) ops.push({ k: 'cobrir', t: 'Cobrir sozinho daqui para a frente', d: 'Sempre que faltar meio mês de operação, o grupo completa até um mês e meio.' });
    }
    if(p.fase === 'temporada' && div.politica.corte !== p.ano) ops.push({ k: 'cortar', t: 'Mandar cortar gastos', d: 'Sem peças novas até o fim do ano e cada corrida custa 12% menos. A moral dos pilotos cai 4.' });
    ops.push({ k: 'nada', t: 'Deixar como está', d: 'O chefe corre no vermelho; no fim do ano a conta vem para o grupo.' });
    return { tres, ops, txt: (cx < 0 ? 'A divisão já deve ' + fmt(-cx) : 'Sobram ' + fmt(cx) + ' na divisão') + ' e um mês de operação custa ' + fmt(Math.round(mes)) + '.' + (div.politica.cobrir ? ' O grupo não tem mais dinheiro para cobrir sozinho.' : '') };
};
/* as decisões que falam de dinheiro mostram o número de agora; a que perdeu o motivo sai da mesa */
X.refrescar = function(){
  Dono.Eventos.abertos().forEach(e => {
    const div = e.dados && e.dados.div ? Dono.Div.porId(e.dados.div) : null; if(!div || !div.C) return;
    if(e.tipo === 'caixaDiv'){
      const mes = X.mesDe(div); if(!(mes > 0)) return;
      if(div.C.caixa >= mes * 1.2){ e.status = 'resolvido'; e.resultado = ''; return; }
      const m = X.caixaMonta(div, mes); if(m.ops.length < 2) return;
      e.txt = m.txt; e.ops = m.ops; e.dados.v = m.tres;
    } else if(e.dados.cx){ const novo = fmt(Math.round(div.C.caixa)); if(novo !== e.dados.cx){ e.txt = e.txt.replace('(' + e.dados.cx + ')', '(' + novo + ')'); e.dados.cx = novo; } }
  });
};
T.caixaDiv = { resolver(e, k){
  const p = Dono.p, div = Dono.Div.porId(e.dados.div); if(!div || div.status !== 'ativa') return '';
  if(k === 'mandar' || k === 'cobrir'){
    if(k === 'cobrir') div.politica.cobrir = true;
    const v = Dono.arred(Math.min(k === 'cobrir' ? Math.max(0, X.mesDe(div) * 1.5 - div.C.caixa) : e.dados.v, Math.max(0, p.fin.caixa)), 1000);
    if(v > 0) Dono.Fin.transferir(div, v, k === 'cobrir' ? 'cobertura automática' : 'decisão do dono');
    return k === 'cobrir' ? 'Daqui para a frente o grupo completa o caixa da ' + div.nome + ' sozinho.' : v > 0 ? fmt(v) + ' na conta da ' + div.nome + '.' : 'A holding não tinha dinheiro para mandar.';
  }
  if(k === 'cortar'){ div.politica.corte = p.ano; Dono.em(div, () => Chefe.titulares().forEach(x => Chefe.mexerMoral(x, -4, 'corte de gastos'))); return 'A ' + div.nome + ' aperta o cinto até o fim do ano.'; }
  return 'A ' + div.nome + ' segue como está.';
} };
/* quem está em corte gasta 12% menos por corrida */
X.economia = (div, C, rec) => { if(div.politica.corte !== Dono.p.ano) return; const v = Math.round(Chefe.M(1.05e6) * .12); Dono.Fin._desc = 'Corte de gastos'; Chefe.lancar('operacao', v); Dono.Fin._desc = null; if(rec) rec.dinheiro += v; };

/* ═══ UM GRUPO, DUAS EQUIPES ═══ o que uma divisão ganha, a outra deixa de ter */
/* um efeito com prazo no ritmo de uma divisão (entra na conta das cartas, em cartas.js) */
X.efeito = (div, ritmo, semanas, motivo) => { (div.efeitos = (div.efeitos || []).filter(x => x.ate > agora())).push({ ritmo, ate: agora() + semanas, motivo }); };
X.ritmoDe = div => (div.efeitos || []).filter(x => x.ate >= agora()).reduce((s, x) => s + x.ritmo, 0);
X.GRUPO = {
  simulador: {
    quando: (a, b) => true,
    montar: (a, b) => ({ titulo: 'Uma vaga no simulador', txt: 'O simulador do grupo só tem uma semana livre antes das próximas corridas, e as duas equipes pediram.',
      ops: [{ k: 'a', t: 'Dar para a ' + a.nome, d: 'Ritmo +5 por um mês. A outra equipe fica sem nada.' }, { k: 'b', t: 'Dar para a ' + b.nome, d: 'Ritmo +5 por um mês. A outra equipe fica sem nada.' }, { k: 'meio', t: 'Dividir a semana', d: 'Ritmo +2 para as duas.' }] }),
    fim(k, a, b){ if(k === 'meio'){ X.efeito(a, 2, 4, 'simulador'); X.efeito(b, 2, 4, 'simulador'); return 'As duas equipes dividem a semana no simulador.'; } const g = k === 'a' ? a : b; X.efeito(g, 5, 4, 'simulador'); return 'O simulador é da ' + g.nome + ' nesta semana.'; }
  },
  engenheiro: {
    quando: (a, b) => { const n = d => d.C.staff && d.C.staff.td ? Dono.em(d, () => Chefe.nivelStaff(d.C.staff.td)) : 0; return Math.max(n(a), n(b)) >= 58; },
    montar(a, b){
      const n = d => d.C.staff && d.C.staff.td ? Dono.em(d, () => Chefe.nivelStaff(d.C.staff.td)) : 0, de = n(a) >= n(b) ? a : b, para = de === a ? b : a, nome = de.C.staff.td.nome;
      return { titulo: 'Um engenheiro para duas equipes', extra: { de: de.id, para: para.id, nome }, txt: 'A ' + para.nome + ' está perdida no acerto e pede ' + nome + ', o diretor técnico da ' + de.nome + ', emprestado por seis semanas.',
        ops: [{ k: 'emprestar', t: 'Emprestar ' + nome, d: para.nome + ': ritmo +7. ' + de.nome + ': ritmo −4.' }, { k: 'remoto', t: 'Ajudar de longe', d: para.nome + ': ritmo +3. ' + de.nome + ': ritmo −1.' }, { k: 'nao', t: 'Cada um com a sua equipe', d: 'Nada muda.' }] };
    },
    fim(k, a, b, x){ const de = Dono.Div.porId(x.de), para = Dono.Div.porId(x.para); if(k === 'nao' || !de || !para) return 'Cada equipe segue com os seus engenheiros.'; X.efeito(para, k === 'emprestar' ? 7 : 3, 6, x.nome); X.efeito(de, k === 'emprestar' ? -4 : -1, 6, 'sem ' + x.nome);
      /* quem fica sem o engenheiro não gosta, e quem recebe lembra */
      if(k === 'emprestar'){ Dono.em(de, () => Chefe.titulares().forEach(y => Chefe.mexerMoral(y, -3, 'engenheiro emprestado'))); Dono.em(para, () => Chefe.titulares().forEach(y => Chefe.mexerMoral(y, 3, 'engenheiro emprestado'))); }
      return x.nome + (k === 'emprestar' ? ' vai para a ' + para.nome + ' por seis semanas.' : ' ajuda a ' + para.nome + ' sem sair da ' + de.nome + '.'); }
  },
  /* os dois chefes não se falam: tomar um lado tem preço no outro */
  briga: {
    quando: (a, b) => !!(Dono.Pessoal.chefeDe(a) && Dono.Pessoal.chefeDe(b)),
    montar(a, b){
      const ca = Dono.Pessoal.chefeDe(a).nome, cb = Dono.Pessoal.chefeDe(b).nome, v = Dono.arred(Math.max(20000, X.mesDe(a) * .15 + X.mesDe(b) * .15), 1000);
      return { titulo: 'Dois chefes, um microfone', extra: { ca, cb, v }, txt: ca + ', da ' + a.nome + ', disse ao vivo que a ' + b.nome + ' gasta o dinheiro dos outros. ' + cb + ' quer uma resposta sua.',
        ops: [{ k: 'a', t: 'Dar razão à ' + a.nome, d: 'Moral +6 na ' + a.nome + ' e −7 na outra.' }, { k: 'b', t: 'Dar razão à ' + b.nome, d: 'Moral +6 na ' + b.nome + ' e −7 na outra.' }, { k: 'jantar', t: 'Levar os dois para jantar', d: 'Custa ' + fmt(v) + ' à holding. Moral +2 nas duas.' }, { k: 'nao', t: 'Deixar passar', d: 'Moral −2 nas duas.' }] };
    },
    fim(k, a, b, x){
      const mo = (d, v) => Dono.em(d, () => Chefe.titulares().forEach(y => Chefe.mexerMoral(y, v, 'a briga dos chefes')));
      if(k === 'jantar'){ if(Dono.p.fin.caixa < x.v) k = 'nao'; else { Dono.Fin.holding('outros', -x.v, 'Jantar de reconciliação'); mo(a, 2); mo(b, 2); return x.ca + ' e ' + x.cb + ' saíram do restaurante rindo. Por enquanto.'; } }
      if(k === 'nao'){ mo(a, -2); mo(b, -2); return 'O dono ficou calado, e os dois lados notaram.'; }
      const g = k === 'a' ? a : b, o = g === a ? b : a; mo(g, 6); mo(o, -7); return 'A ' + g.nome + ' ganhou o dono do lado dela. A ' + o.nome + ' não vai esquecer.';
    }
  },
  /* a marca do grupo quer gente num evento, e quem vai perde treino */
  evento: {
    quando: (a, b) => true,
    montar(a, b){
      const v = Dono.arred(Math.max(30000, (X.mesDe(a) + X.mesDe(b)) * .35), 1000);
      return { titulo: 'Um evento no dia do treino', extra: { v }, txt: 'Um salão do automóvel paga ' + fmt(v) + ' para ter uma equipe inteira do grupo no estande, justo na semana do treino privado.',
        ops: [{ k: 'a', t: 'Mandar a ' + a.nome, d: '+ ' + fmt(v) + ' e popularidade +1. Ritmo −4 por três semanas.' }, { k: 'b', t: 'Mandar a ' + b.nome, d: '+ ' + fmt(v) + ' e popularidade +1. Ritmo −4 por três semanas.' }, { k: 'nao', t: 'Ninguém vai', d: 'As duas treinam: ritmo +1 por três semanas.' }] };
    },
    fim(k, a, b, x){
      if(k === 'nao'){ X.efeito(a, 1, 3, 'treino privado'); X.efeito(b, 1, 3, 'treino privado'); return 'As duas equipes treinaram, e o estande ficou vazio.'; }
      const g = k === 'a' ? a : b; Dono.Fin.naDivisao(g, 'eventos', x.v, 'Salão do automóvel'); Dono.Rep.mexer('popularidade', 1, 'salão do automóvel'); X.efeito(g, -4, 3, 'semana sem treino');
      return 'A ' + g.nome + ' tirou fotos a semana toda e perdeu o treino.';
    }
  },
  patrocinador: {
    quando: (a, b) => !!X.migravel(a, b),
    montar(a, b){
      const m = X.migravel(a, b), marca = Dono.Patro.marca(m.c.marca).nome, mais = Dono.arred(m.c.valor * .35, 1000);
      return { titulo: 'O patrocinador quer trocar de equipe', extra: { c: m.c.id, para: m.para.id, mais }, txt: 'A ' + marca + ' patrocina a ' + m.de.nome + ' por ' + fmt(m.c.valor) + ' por ano e quer ir para a ' + m.para.nome + ', que aparece mais. Paga ' + fmt(mais) + ' a mais por isso.',
        ops: [{ k: 'mudar', t: 'Levar para a ' + m.para.nome, d: '+ ' + fmt(mais) + ' por ano. A ' + m.de.nome + ' perde a receita e a moral cai 5.' }, { k: 'ficar', t: 'Manter na ' + m.de.nome, d: 'A satisfação da marca cai 8.' }] };
    },
    fim(k, a, b, x){
      const c = Dono.p.contratos.find(y => y.id === x.c), para = Dono.Div.porId(x.para); if(!c || c.status !== 'ativo' || !para) return 'A marca desistiu da ideia.';
      const de = Dono.Div.porId(c.div), marca = Dono.Patro.marca(c.marca).nome;
      if(k !== 'mudar'){ c.sat = clamp(c.sat - 8, 0, 100); return 'A ' + marca + ' fica onde está, menos contente.'; }
      const livre = Dono.Patro.espacosLivres(para).find(s => (s.k || s) === c.espaco); if(!livre) return 'O espaço no carro da ' + para.nome + ' já foi vendido: a ' + marca + ' fica onde está.';
      if(Dono.Patro.conflito(Dono.Patro.marca(c.marca), para)) return 'A ' + para.nome + ' já tem uma marca do mesmo ramo: a ' + marca + ' fica onde está.';
      c.div = para.id; c.valor += x.mais; c.sat = clamp(c.sat + 6, 0, 100);
      if(de && de.C) Dono.em(de, () => Chefe.titulares().forEach(y => Chefe.mexerMoral(y, -5, 'perdeu o patrocinador')));
      return 'A ' + marca + ' passa para a ' + para.nome + ' e paga ' + fmt(c.valor) + ' por ano.';
    }
  }
};
/* um contrato que cabe no mesmo espaço do carro da outra equipe, da menos popular para a de cima */
X.migravel = function(a, b){
  const P = Dono.Patro; if(!P || !P.espacosLivres) return null;
  const peso = d => Dono.Div.custoAnual(d.sk, d.cat, Dono.p.ano, Dono.p.org.cc) || 0, para = peso(a) >= peso(b) ? a : b, de = para === a ? b : a;
  const livres = new Set(P.espacosLivres(para).map(s => s.k || s));
  /* "já é nossa" não impede a troca: é justamente a marca que quer mudar de carro */
  const pode = y => { const s = P.situacao(P.marca(y.marca), para); return s.ok || !!(s.nosso && s.nosso.id === y.id); };
  const c = P.ativos(de).find(y => livres.has(y.espaco) && pode(y) && !P.conflito(P.marca(y.marca), para));
  return c ? { c, de, para } : null;
};
X.grupo = function(){
  const p = Dono.p, divs = Dono.Div.ativas().filter(d => d.C && d.C.temporada);
  if(p.fase !== 'temporada' || !X.doDono() || divs.length < 2) return;
  /* um dilema a cada dois meses, sem repetir enquanto houver outro que caiba */
  const mes = Dono.mesDaSemana(p.ano, p.sem), ch = p.ano + '|' + Math.ceil(mes / 2);
  if(p.grupoMes === ch || p.sem > 46) return;
  p.grupoMes = ch;
  const g = Dono.rnd('grupo|' + ch), a = g.pick(divs), b = g.pick(divs.filter(d => d !== a));
  const usados = p.grupoUsados || [], cabem = Object.keys(X.GRUPO).filter(k => X.GRUPO[k].quando(a, b)); if(!cabem.length) return;
  const novos = cabem.filter(k => usados.indexOf(k) < 0);
  const ks = novos.length ? novos : cabem.filter(k => k !== usados[usados.length - 1]); if(!ks.length) return;
  const k = g.pick(ks), m = X.GRUPO[k].montar(a, b);
  p.grupoUsados = (novos.length ? usados : usados.slice(-1)).concat(k);
  /* sem resposta, vale a saída que não tira nada de ninguém: a última */
  Dono.Eventos.abrir({ tipo: 'grupo', ref: k, titulo: m.titulo, txt: m.txt, ops: m.ops, semanas: 3, dados: { k, a: a.id, b: b.id, x: m.extra || null } });
};
T.grupo = { resolver(e, k){ const a = Dono.Div.porId(e.dados.a), b = Dono.Div.porId(e.dados.b); if(!a || !b || a.status !== 'ativa' || b.status !== 'ativa') return 'Uma das equipes já não existe.'; return X.GRUPO[e.dados.k].fim(k, a, b, e.dados.x || {}); } };

/* ═══ OS GANCHOS ═══ */
X.ligar = function(){
  if(X._ligado || !Dono.Jogo) return; X._ligado = true;
  const J = Dono.Jogo, semana0 = J.semana;
  J.semana = function(){
    const r = semana0.apply(J, arguments);
    try { if(Dono.p && !Dono.p.fim){ X.refrescar(); X.caixa(); X.pacotes(); X.grupo(); } } catch(e){ console.error(e); }
    return r;
  };
};
const ligar0 = Dono.Jogo && Dono.Jogo.ligar;
if(ligar0) Dono.Jogo.ligar = function(){ const r = ligar0.apply(Dono.Jogo, arguments); X.ligar(); return r; };
})();
