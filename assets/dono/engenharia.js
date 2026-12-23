/* ═══ MODO PROPRIETÁRIO · engenharia e infraestrutura ═══
   Dois níveis de estrutura:
   - a de cada divisão (fábrica, túnel de vento, simulador): é a do modo
     chefe (C.instal), construída pela divisão;
   - a do grupo, que o dono constrói uma vez e serve a todas as divisões:
     sede, centro de engenharia, laboratório, centro de testes, telemetria,
     academia de pilotos e fábrica de componentes.
   E os programas de pesquisa de cada divisão, que mudam com a categoria:
   a F1 desenvolve aerodinâmica e unidade de potência; a Fórmula E, energia e
   software; a IndyCar, amortecedores e pacotes de oval; a NASCAR, carroceria
   e acerto de pelotão; o Endurance, eficiência e confiabilidade de 24 horas.

   Como o desempenho entra no carro: pelo mesmo caminho do modo chefe. A
   eficiência da engenharia (Chefe.eficiencia) ganha o bônus do grupo e dos
   programas; e o ganho por tipo de pista entra onde já entram as peças
   (Pecas.delta). A fronteira técnica do modo chefe continua valendo: passar
   do melhor carro do grid custa cada vez mais, e dinheiro não compra
   desempenho infinito. Na F1 com teto de gastos, a pesquisa conta no teto. */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const Eng = Dono.Eng = {};

/* ── as instalações do grupo ──
   custo: por nível, em € de 2020 (escala do modo chefe); manut: por ano, por nível; sem: semanas de obra */
Eng.INSTAL = {
  sede:        { n: 'Sede do grupo', ic: 'casa', custo: [0, 0, 6e6, 16e6, 34e6, 60e6], manut: .5e6, sem: 20, de: 1950,
                 d: 'Escritórios, diretoria e áreas comerciais. Cada nível sustenta mais divisões ao mesmo tempo e pesa na reputação empresarial.' },
  engenharia:  { n: 'Centro de engenharia', ic: 'regua', custo: [0, 8e6, 18e6, 34e6, 56e6, 85e6], manut: .9e6, sem: 30, de: 1950,
                 d: 'Projeto e cálculo compartilhados por todas as divisões: a engenharia de cada uma rende mais.' },
  laboratorio: { n: 'Laboratório de materiais', ic: 'faisca', custo: [0, 5e6, 12e6, 22e6, 36e6, 55e6], manut: .5e6, sem: 26, de: 1965,
                 d: 'Compósitos, metalurgia e motores: melhora chassi e, para quem faz o próprio motor, a potência.' },
  testes:      { n: 'Centro de testes', ic: 'bandeira', custo: [0, 4e6, 10e6, 19e6, 30e6, 46e6], manut: .4e6, sem: 22, de: 1955,
                 d: 'Bancadas e pista própria: menos quebras em todas as divisões.' },
  telemetria:  { n: 'Centro de telemetria', ic: 'radio', custo: [0, 3e6, 8e6, 15e6, 24e6, 36e6], manut: .35e6, sem: 16, de: 1985,
                 d: 'Dados de todas as corridas num lugar só: melhora o acerto e o trabalho em pista das divisões.' },
  academia:    { n: 'Academia de pilotos', ic: 'formatura', custo: [0, 2e6, 5e6, 10e6, 17e6, 26e6], manut: .3e6, sem: 14, de: 1960,
                 d: 'Formação de jovens: os pilotos da academia de cada divisão evoluem mais rápido e há mais vagas.' },
  fabricacao:  { n: 'Fábrica de componentes', ic: 'fabrica', custo: [0, 10e6, 22e6, 40e6, 64e6, 95e6], manut: .8e6, sem: 34, de: 1960,
                 d: 'Produz peças para outras equipes e categorias: uma receita própria, que cresce com a capacidade técnica do grupo.' }
};
Eng.ORDEM = ['sede', 'engenharia', 'laboratorio', 'testes', 'telemetria', 'academia', 'fabricacao'];
Eng.nivel = k => ((Dono.p.instal || {})[k] || { nv: 0 }).nv;
Eng.fator = () => Dono.Pessoal.fatorGrupo();
Eng.custo = function(k, nv){
  const p = Dono.p, c = Eng.INSTAL[k].custo[nv] || 0;
  return Dono.arred(Chefe.M1(c, p.ano) * clamp(Eng.fator(), .25, 1.2), 10000);
};
Eng.semanas = (k, nv) => Math.round(Eng.INSTAL[k].sem * (.7 + nv * .15));
/* quantas divisões a sede sustenta sem perder eficiência */
Eng.capacidadeSede = () => [1, 1, 2, 4, 6, 9][Eng.nivel('sede')] || 1;
Eng.requisitos = function(k, nv){
  const p = Dono.p, m = [];
  if(p.ano < Eng.INSTAL[k].de) m.push('Só existe a partir de ' + Eng.INSTAL[k].de + '.');
  if(nv > 5) m.push('Nível máximo.');
  if(k !== 'sede' && nv > Eng.nivel('sede') + 1) m.push('Pede a sede no nível ' + (nv - 1) + '.');
  if(p.obras && p.obras.some(o => o.k === k)) m.push('Já há uma obra em andamento.');
  const custo = Eng.custo(k, nv);
  if(p.fin.caixa < custo) m.push('Faltam ' + Dono.Fin.fmt(custo - p.fin.caixa) + ' na holding.');
  return m;
};
Eng.construir = function(k){
  const p = Dono.p;
  const nv = Eng.nivel(k) + 1;
  const req = Eng.requisitos(k, nv);
  if(req.length) return { ok: false, t: req[0] };
  const custo = Eng.custo(k, nv);
  Dono.Fin.holding('obras', -custo, 'Obra: ' + Eng.INSTAL[k].n + ' nível ' + nv);
  const sem = Eng.semanas(k, nv);
  const fim = Eng.somarSemanas(p.ano, p.sem, sem);
  (p.obras = p.obras || []).push({ k, nv, ano: fim.ano, sem: fim.sem, custo });
  Dono.Agenda.marcar({ ano: fim.ano, sem: fim.sem, tipo: 'obra', txt: 'Inauguração: ' + Eng.INSTAL[k].n + ' nível ' + nv });
  Dono.noticia('Começa a obra: ' + Eng.INSTAL[k].n.toLowerCase() + ' nível ' + nv + ' (' + Dono.Fin.fmt(custo) + ', pronta em ' + Dono.txData(fim.ano, fim.sem) + ').', '');
  return { ok: true, t: 'Obra iniciada. Pronta em ' + Dono.txData(fim.ano, fim.sem) + '.' };
};
Eng.somarSemanas = (ano, sem, n) => { let s = sem + n, a = ano; while(s > 52){ s -= 52; a++; } return { ano: a, sem: s }; };
/* obras que ficam prontas nesta semana */
Eng.semana = function(){
  const p = Dono.p;
  (p.obras || []).filter(o => o.ano < p.ano || (o.ano === p.ano && o.sem <= p.sem)).forEach(o => {
    p.instal = p.instal || {};
    p.instal[o.k] = { nv: o.nv, ano: p.ano };
    Dono.noticia(Eng.INSTAL[o.k].n + ' nível ' + o.nv + ' inaugurado.', 'g');
    Dono.Rep.mexer('tecnica', 1.5, 'instalação nova');
  });
  p.obras = (p.obras || []).filter(o => !(o.ano < p.ano || (o.ano === p.ano && o.sem <= p.sem)));
};
/* manutenção mensal e a receita da fábrica de componentes */
Eng.custosMes = function(){
  const p = Dono.p;
  let m = 0;
  Eng.ORDEM.forEach(k => { const nv = Eng.nivel(k); if(nv) m += Chefe.M1(Eng.INSTAL[k].manut, p.ano) * nv * clamp(Eng.fator(), .25, 1.2); });
  /* sede pequena para divisões demais: a estrutura improvisada custa mais */
  const excesso = Math.max(0, Dono.Div.ativas().length - Eng.capacidadeSede());
  if(excesso) m += Chefe.M1(.6e6, p.ano) * excesso * Eng.fator();
  if(p.dono.historia === 'bilionario') m *= 1.15;
  if(m > 0) Dono.Fin.holding('sede', -Math.round(m / 12), 'Manutenção das instalações do grupo');
  /* economia de escala: um CEO bom corta parte da estrutura */
  const ceo = Dono.Pessoal.efeito('ceo');
  if(ceo > 0 && m > 0) Dono.Fin.holding('sede', Math.round(m / 12 * .12 * ceo), 'Eficiência de gestão (CEO)');
  const fab = Eng.nivel('fabricacao');
  if(fab){
    const rec = Chefe.M1(.55e6, p.ano) * fab * (.5 + p.rep.tecnica / 100) * clamp(Eng.fator(), .3, 1.2);
    Dono.Fin.holding('componentes', Math.round(rec / 12), 'Peças vendidas a outras equipes');
  }
};
Eng.valorInstalacoes = function(){
  let v = 0;
  Eng.ORDEM.forEach(k => { const nv = Eng.nivel(k); for(let i = 1; i <= nv; i++) v += Eng.custo(k, i) * .8; });
  return v;
};

/* ═══ OS PROGRAMAS DE PESQUISA, POR CATEGORIA ═══
   ef: em que área do carro o programa melhora a eficiência da engenharia
   (aero, chassi, motor, confiab); pista: em que tipo de pista ele rende um
   pouco mais (oval, fast, street, tech, mixed). Cinco níveis de verba. */
Eng.PROGRAMAS = {
  f1: [
    { k: 'aero', n: 'Aerodinâmica (túnel e CFD)', ef: { aero: .05 } },
    { k: 'chassi', n: 'Chassi e suspensão', ef: { chassi: .05 } },
    { k: 'motor', n: 'Unidade de potência', ef: { motor: .06 }, so: 'motorProprio' },
    { k: 'eletronica', n: 'Eletrônica e software de controle', ef: { aero: .015, chassi: .02, confiab: .015 } },
    { k: 'confiab', n: 'Confiabilidade', ef: { confiab: .06 } },
    { k: 'estrategia', n: 'Estratégia e simulação de corrida', pista: { street: .5, tech: .3 } }
  ],
  fe: [
    { k: 'tremforca', n: 'Trem de força elétrico', ef: { chassi: .05 } },
    { k: 'energia', n: 'Software de gestão de energia', ef: { chassi: .035 }, pista: { street: .45 } },
    { k: 'regeneracao', n: 'Eficiência e regeneração', ef: { aero: .03, chassi: .02 } },
    { k: 'confiab', n: 'Confiabilidade', ef: { confiab: .06 } }
  ],
  indy: [
    { k: 'amortecedores', n: 'Amortecedores e acerto', ef: { chassi: .05 } },
    { k: 'ovais', n: 'Pacote de ovais (baixo arrasto)', pista: { oval: .8 } },
    { k: 'mistos', n: 'Pacote de mistos e rua', pista: { street: .55, tech: .45, mixed: .45 } },
    { k: 'confiab', n: 'Confiabilidade', ef: { confiab: .06 } }
  ],
  nascar: [
    { k: 'carroceria', n: 'Carroceria e aerodinâmica de pelotão', ef: { aero: .03, chassi: .03 }, pista: { fast: .4 } },
    { k: 'curtos', n: 'Acerto de ovais curtos', pista: { oval: .55, tech: .2 } },
    { k: 'superspeedway', n: 'Acerto de superspeedway', pista: { fast: .7 } },
    { k: 'confiab', n: 'Confiabilidade', ef: { confiab: .06 } }
  ],
  wec: [
    { k: 'eficiencia', n: 'Eficiência de combustível e stint', ef: { motor: .03, chassi: .02 } },
    { k: 'hibrido', n: 'Sistema híbrido', ef: { motor: .04 }, de: 2012 },
    { k: 'confiab', n: 'Confiabilidade de 24 horas', ef: { confiab: .08 } },
    { k: 'aero', n: 'Aerodinâmica de baixo arrasto', ef: { aero: .04 }, pista: { fast: .35 } }
  ],
  dtm: [
    { k: 'setup', n: 'Acerto e equilíbrio de desempenho', ef: { chassi: .05 } },
    { k: 'freios', n: 'Freios e pneus', pista: { tech: .45, street: .35 } },
    { k: 'confiab', n: 'Confiabilidade', ef: { confiab: .06 } }
  ],
  stock: [
    { k: 'setup', n: 'Acerto', ef: { chassi: .05 } },
    { k: 'motor', n: 'Preparação de motor', pista: { fast: .45, mixed: .25 } },
    { k: 'confiab', n: 'Confiabilidade', ef: { confiab: .06 } }
  ]
};
Eng.CUSTO_PROG = [0, 2e6, 4.5e6, 8e6, 13e6, 19e6];
Eng.programasDe = function(div){
  const lista = Eng.PROGRAMAS[div.sk] || Eng.PROGRAMAS.stock;
  const proprio = div.C && div.C.motor && div.C.motor.proprio;
  return lista.filter(x => (!x.so || (x.so === 'motorProprio' && proprio)) && (!x.de || Dono.p.ano >= x.de));
};
Eng.custoProg = (div, nv) => Dono.em(div, () => Dono.arred(Chefe.M(Eng.CUSTO_PROG[nv] || 0), 1000));
Eng.custoProgramas = function(div){
  const pr = div.pd || {};
  return Eng.programasDe(div).reduce((s, x) => s + Eng.custoProg(div, pr[x.k] || 0), 0);
};
/* a verba do ano sai no começo da temporada; o que for cortado no meio do ano não volta */
Eng.cobrarProgramas = function(div){
  const v = Eng.custoProgramas(div);
  if(v > 0) Dono.Fin.naDivisao(div, 'pesquisa', -v, 'Programas de pesquisa', true);
  div.pdPago = Dono.p.ano;
  return v;
};
/* a maturidade de cada programa: um ano de verba vira conhecimento no ano seguinte */
Eng.amadurecer = function(div){
  const pr = div.pd || {};
  div.pdMat = div.pdMat || {};
  Eng.programasDe(div).forEach(x => {
    const nv = pr[x.k] || 0, m = div.pdMat[x.k] || 0;
    div.pdMat[x.k] = clamp(m + (nv - m) * .55, 0, 5);
  });
};

/* ── o efeito na engenharia de uma divisão ── */
Eng.bonusEficiencia = function(div, area){
  const p = Dono.p;
  if(!p) return 0;
  let b = 0;
  const nv = k => Eng.nivel(k);
  const cap = Eng.capacidadeSede(), n = Dono.Div.ativas().length;
  const dilui = n > cap ? cap / n : 1;
  b += nv('engenharia') * .012 * dilui;
  if(area === 'chassi' || area === 'motor') b += nv('laboratorio') * .01 * dilui;
  if(area === 'confiab') b += nv('testes') * .014 * dilui;
  if(area === 'aero' || area === 'chassi') b += nv('telemetria') * .006 * dilui;
  /* programas da própria divisão (pela maturidade) */
  const mat = div.pdMat || {};
  Eng.programasDe(div).forEach(x => { if(x.ef && x.ef[area]) b += x.ef[area] * (mat[x.k] || 0) / 5; });
  /* o diretor esportivo coordena; a filosofia de inovar rende */
  if(p.org.filosofia === 'inovar') b += .012;
  if(p.dono.historia === 'engenheiro') b += .01;
  /* nas categorias de acesso o carro é quase igual para todos: a estrutura do grupo rende pouco */
  if(div.C && div.C.topo === false) b *= .25;
  return b;
};
Eng.deltaPista = function(div, trk){
  if(!trk || (div.C && div.C.topo === false)) return 0;
  const mat = div.pdMat || {};
  let d = 0;
  Eng.programasDe(div).forEach(x => { if(x.pista && x.pista[trk.type]) d += x.pista[trk.type] * (mat[x.k] || 0) / 5; });
  d += Eng.nivel('telemetria') * .05;
  return Math.min(1.6, d);
};

/* ═══ OS GANCHOS NO MOTOR DO CHEFE ═══
   Só agem quando a equipe em operação é uma divisão do dono (C.dono): a
   carreira de chefe, o multiplayer e o modo piloto não mudam em nada. */
Eng.ligar = function(){
  if(typeof Chefe === 'undefined' || Chefe._donoEng) return;
  const ef0 = Chefe.eficiencia;
  Chefe.eficiencia = function(area){
    const e = ef0.call(Chefe, area);
    if(typeof C !== 'undefined' && C && C.dono && Dono.op && Dono.op.C === C) return clamp(e + Eng.bonusEficiencia(Dono.op, area), .45, 1.6);
    return e;
  };
  if(typeof Pecas !== 'undefined' && Pecas.delta){
    const d0 = Pecas.delta;
    Pecas.delta = function(k, trk){
      const v = d0.call(Pecas, k, trk);
      if(typeof C !== 'undefined' && C && C.dono && Dono.op && Dono.op.C === C) return v + Eng.deltaPista(Dono.op, trk);
      return v;
    };
  }
  /* a academia do grupo: os jovens das divisões crescem um pouco mais */
  const ev0 = Chefe.evoluir;
  Chefe.evoluir = function(pl){
    ev0.call(Chefe, pl);
    if(typeof C !== 'undefined' && C && C.dono && Dono.op && Dono.op.C === C && pl && pl.papel === 'academia'){
      const nv = Eng.nivel('academia');
      if(nv || Dono.p.org.filosofia === 'formar') pl.extra = Math.min(4, (pl.extra || 0) + nv * .05 + (Dono.p.org.filosofia === 'formar' ? .06 : 0));
    }
  };
  const va0 = Chefe.vagasAcademia;
  Chefe.vagasAcademia = function(){
    const v = va0.call(Chefe);
    if(typeof C !== 'undefined' && C && C.dono && Dono.op && Dono.op.C === C) return v + Math.floor(Eng.nivel('academia') / 2);
    return v;
  };
  Chefe._donoEng = true;
};

/* ═══ A INDÚSTRIA (montadoras) ═══
   Uma montadora vende carros de rua. O tamanho da fábrica, o segmento e o
   valor da marca decidem quantos; o automobilismo ajuda a vender (a vitória
   no domingo, a venda na segunda), e a tecnologia das corridas melhora o
   produto. Números do jogo, numa escala plausível, não de uma empresa real. */
const Ind = Dono.Ind = {};
Ind.SEGMENTOS = {
  popular:   { n: 'Popular', preco: 14e3, margem: .06, volume: 1, d: 'Muitos carros, margem pequena. O nome nas pistas ajuda pouco por unidade, muito no total.' },
  medio:     { n: 'Médio', preco: 28e3, margem: .08, volume: .55, d: 'O meio do mercado: preço, volume e imagem equilibrados.' },
  premium:   { n: 'Premium', preco: 55e3, margem: .12, volume: .22, d: 'Menos carros, margem alta. Vitórias nas pistas pesam bastante na imagem.' },
  esportivo: { n: 'Esportivo', preco: 140e3, margem: .2, volume: .04, d: 'Poucos carros e caros. O automobilismo é o próprio produto.' },
  eletrico:  { n: 'Elétrico', preco: 42e3, margem: .07, volume: .3, d: 'Tecnologia nova: a Fórmula E e a eficiência vendem.', de: 2008 }
};
Ind.ativa = () => !!(Dono.p && Dono.p.ind);
Ind.criar = function(segmento, capacidade){
  const p = Dono.p;
  p.ind = { seg: segmento, cap: capacidade || 40000, nivel: 1, unidades: 0, hist: [] };
};
/* carros vendidos no ano (estimativa do mês × 12) */
Ind.vendasAno = function(){
  const p = Dono.p, I = p.ind; if(!I) return 0;
  const S = Ind.SEGMENTOS[I.seg] || Ind.SEGMENTOS.medio;
  const marca = Dono.Rep.valorMarcaIdx() / 100;
  const pista = clamp(p.rep.esportiva / 100, 0, 1) * (I.seg === 'esportivo' || I.seg === 'premium' ? 1.3 : .7);
  const fe = I.seg === 'eletrico' && Dono.Div.ativas().some(d => d.sk === 'fe') ? .15 : 0;
  const demanda = I.cap * (.42 + marca * .4 + pista * .25 + fe) * S.volume / .55;
  return Math.round(Math.min(I.cap, demanda));
};
Ind.mes = function(mes){
  const p = Dono.p, I = p.ind; if(!I) return;
  const S = Ind.SEGMENTOS[I.seg] || Ind.SEGMENTOS.medio;
  const un = Ind.vendasAno() / 12;
  const preco = S.preco * Chefe.escala(p.ano);
  const receita = un * preco;
  const tecnica = clamp(p.rep.tecnica / 100, 0, 1);
  const margem = S.margem + tecnica * .03;
  Dono.Fin.holding('veiculos', Math.round(receita * margem), 'Margem dos carros de rua');
  /* a fábrica parada também custa */
  Dono.Fin.holding('fabricacao', -Math.round(I.cap * preco * .006 / 12), 'Custo fixo da fábrica de carros');
  I.unidades = (I.unidades || 0) + un;
  if(mes === 12){ I.hist.push({ ano: p.ano, un: Math.round(I.unidades), cap: I.cap }); I.unidades = 0; if(I.hist.length > 40) I.hist.shift(); }
};
Ind.custoAmpliar = () => { const p = Dono.p, I = p.ind; const S = Ind.SEGMENTOS[I.seg] || Ind.SEGMENTOS.medio; return Dono.arred(I.cap * .5 * S.preco * .12 * Chefe.escala(p.ano), 100000); };
Ind.ampliar = function(){
  const p = Dono.p, I = p.ind; if(!I) return { ok: false };
  const c = Ind.custoAmpliar();
  if(p.fin.caixa < c) return { ok: false, t: 'Faltam ' + Dono.Fin.fmt(c - p.fin.caixa) + ' na holding.' };
  Dono.Fin.holding('obras', -c, 'Ampliação da fábrica de carros');
  I.cap = Math.round(I.cap * 1.5); I.nivel++;
  Dono.noticia('A fábrica de carros de rua amplia a capacidade para ' + I.cap.toLocaleString('pt-BR') + ' unidades por ano.', 'g');
  return { ok: true };
};
Ind.valor = function(){ const p = Dono.p, I = p.ind; if(!I) return 0; const S = Ind.SEGMENTOS[I.seg] || Ind.SEGMENTOS.medio; return Ind.vendasAno() * S.preco * Chefe.escala(p.ano) * S.margem * 6 + I.cap * S.preco * .2 * Chefe.escala(p.ano); };
Ind.quadro = function(){ const p = Dono.p, I = p.ind; if(!I) return 0; return Math.round(I.cap / 60); };

})();
