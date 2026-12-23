/* ═══ MODO PROPRIETÁRIO · pessoal ═══
   Quem trabalha para a organização. Três níveis:
   - a diretoria do grupo (CEO, finanças, comercial, marketing, esporte,
     pessoas, jurídico, logística), contratada pelo dono;
   - o chefe de equipe de cada divisão, também do dono: é ele quem opera o
     lado esportivo (Dono.Div);
   - a engenharia e os pilotos de cada divisão, que vivem no estado do modo
     chefe (C.staff e C.pilotos) e entram no mesmo organograma.
   Chefes de equipe reais (dados/dono-pessoas.js) só aparecem no mercado nos
   anos em que a carreira deles permite; quem estava empregado na história
   naquele ano está sob contrato e custa uma rescisão. Executivos e os chefes
   que completam o mercado são gerados pelo jogo e marcados como fictícios. */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const Pes = Dono.Pessoal = {};

/* ── os cargos ── fx: em que cada um pesa (descrição para a tela; o efeito está no código citado) */
Pes.CARGOS = {
  chefe: { n: 'Chefe de equipe', grupo: 'divisao', ic: 'bandeira', base: 1, d: 'Opera a divisão: pilotos, engenharia, desenvolvimento e a corrida. A competência dele pesa em cada decisão esportiva.' },
  ceo:   { n: 'CEO', grupo: 'diretoria', ic: 'coroa', base: 1.1, d: 'Toca o dia a dia do grupo: com um CEO bom a reputação empresarial cresce mais rápido e os custos de estrutura caem.' },
  cfo:   { n: 'Diretor financeiro', grupo: 'diretoria', ic: 'dinheiro', base: .8, d: 'Melhora a nota de crédito do grupo (juros menores e mais crédito) e reduz o custo dos seguros.' },
  com:   { n: 'Diretor comercial', grupo: 'diretoria', ic: 'maleta', base: .85, d: 'Traz mais propostas de patrocínio e negocia melhor. Pode fechar contratos pequenos sozinho, se o dono delegar.' },
  mkt:   { n: 'Diretor de marketing', grupo: 'diretoria', ic: 'microfone', base: .7, d: 'Faz a popularidade crescer e aumenta a receita de produtos licenciados e de hospitalidade.' },
  esp:   { n: 'Diretor esportivo', grupo: 'diretoria', ic: 'trofeu', base: .8, d: 'Coordena as divisões: as decisões esportivas de todos os chefes de equipe ficam um pouco melhores, e sem chefe a divisão sofre menos.' },
  rh:    { n: 'Diretor de pessoas', grupo: 'diretoria', ic: 'pessoas', base: .5, d: 'Segura a moral da equipe e dificulta o assédio dos concorrentes aos seus funcionários.' },
  jur:   { n: 'Diretor jurídico', grupo: 'diretoria', ic: 'balanca', base: .55, d: 'Protege os contratos: cobra multas de patrocinadores que rompem e reduz o custo de rescisões.' },
  log:   { n: 'Diretor de logística', grupo: 'diretoria', ic: 'mundo', base: .5, d: 'Reduz o custo de operação de cada corrida (transporte, viagens, montagem do box).' }
};
Pes.DIRETORIA = ['ceo', 'cfo', 'com', 'mkt', 'esp', 'rh', 'jur', 'log'];
Pes.ESTILOS = {
  gestor: 'Gestor', tecnico: 'Técnico', comercial: 'Comercial', formador: 'Formador de talentos', estrategista: 'Estrategista'
};

/* ═══ OS CHEFES DE EQUIPE REAIS ═══ */
Pes.reais = function(){
  const D = window.DONO_PESSOAS;
  if(!D || !D.chefes) return [];
  if(Pes._reais) return Pes._reais;
  return (Pes._reais = D.chefes.map(a => ({ ref: a[0], nome: a[1], cc: a[2], nasc: a[3], morte: a[4], carreira: a[5], esp: a[6], nota: a[7], conf: a[8], w: a[9] })));
};
/* onde a história põe a pessoa naquele ano (ou null) */
Pes.empregoReal = function(r, ano){
  if(ano > Engine.HORIZONTE) return null;
  /* quem acumula dois cargos aparece no mais recente (Zak Brown: McLaren, não a sociedade na United) */
  return Pes.empregosReais(r, ano)[0] || null;
};
Pes.empregosReais = (r, ano) => r.carreira.filter(c => ano >= c[0] && ano <= (c[1] == null ? Engine.HORIZONTE : c[1])).sort((a, b) => b[0] - a[0]);
/* a carreira contada até aquele ano: o que ainda não aconteceu não aparece na ficha */
Pes.carreiraAte = (carreira, ano) => (carreira || []).filter(c => c[0] <= ano).map(c => { const y = c.slice(); if(y[1] == null || y[1] > ano) y[1] = null; return y; });
/* quem a história põe no comando de uma equipe real naquele ano (em qualquer dos cargos que acumula) */
Pes.realDaEquipe = function(sk, nome, ano){
  if(ano > Engine.HORIZONTE || !nome) return null;
  return Pes.reais().filter(r => Pes.disponivelReal(r, ano)).map(r => ({ r, e: Pes.empregosReais(r, ano).find(c => c[2] === sk && Dono.Patro.mesmaEquipe(c[3], nome)) })).filter(x => x.e).sort((a, b) => b.e[0] - a.e[0]).map(x => x.r)[0] || null;
};
/* pode aparecer no mercado naquele ano? vivo, adulto, e dentro da trajetória dele */
Pes.disponivelReal = function(r, ano){
  if(r.morte != null && ano >= r.morte) return false;
  const idade = ano - r.nasc;
  if(idade < 28 || idade > 76) return false;
  const ini = Math.min(...r.carreira.map(c => c[0]));
  /* antes do primeiro cargo de gestão conhecido, a pessoa ainda não estava no paddock como dirigente */
  if(ano < ini - 1) return false;
  return true;
};
/* a competência no ano: a nota do jogo, com a experiência que ele ainda não tinha e a idade */
Pes.habReal = function(r, ano){
  const ini = Math.min(...r.carreira.map(c => c[0]));
  const anosExp = ano - ini;
  let h = r.nota - Math.max(0, 6 - anosExp) * 2.2;
  const idade = ano - r.nasc;
  if(idade > 66) h -= (idade - 66) * 1.5;
  return clamp(Math.round(h), 35, 99);
};
Pes.habAtual = function(x){
  const p = Dono.p;
  /* quem chega de outra categoria passa a primeira temporada aprendendo a nova (Dono.MP) */
  let adapta = 0;
  if(x.origem && x.div && x.desde === p.ano && Dono.Div.porId){ const d = Dono.Div.porId(x.div); if(d && d.sk && (Dono.MP ? Dono.MP.serieDiv(d) : d.sk) !== x.origem) adapta = 3; }
  if(x.ref){ const r = Pes.reais().find(y => y.ref === x.ref); if(r) return clamp(Pes.habReal(r, p.ano) + (x.bonus || 0) - adapta, 30, 99); }
  return clamp(Math.round(x.hab + (x.bonus || 0) - adapta), 25, 99);
};

/* salário de mercado de um cargo: pesa a competência e o tamanho do negócio (a categoria da divisão) */
Pes.salario = function(cargo, hab, ano, fator){
  const c = Pes.CARGOS[cargo] || Pes.CARGOS.chefe;
  const f = fator == null ? 1 : fator;
  const v = Chefe.M1(.75e6, ano) * c.base * Math.exp((hab - 70) / 12) * f;
  return Math.max(Chefe.M1(20e3, ano), Math.round(v / 1000) * 1000);
};
/* o tamanho do negócio de uma divisão, para o salário de quem trabalha nela */
Pes.fatorDiv = function(div){
  if(!div || !div.C) return .5;
  return Dono.em(div, () => clamp(Math.sqrt(Chefe.fatorCat()), .08, 1));
};
Pes.fatorGrupo = function(){
  const p = Dono.p;
  const f = p.divs.filter(d => d.status === 'ativa').reduce((s, d) => Math.max(s, Pes.fatorDiv(d)), .15);
  const tipo = Dono.Org.TIPOS[p.org.tipo] || {};
  return clamp(f * (tipo.porte || 1), .1, 1.4);
};

/* ═══ GERAR UMA PESSOA ═══ (fictícia, marcada como tal) */
Pes.gerar = function(cargo, hab, chave, cc){
  const p = Dono.p;
  const g = Dono.rnd('pessoa|' + chave);
  cc = cc || g.pick([p.org.cc, p.org.cc, 'GB', 'IT', 'DE', 'FR', 'US', 'ES', 'JP', 'BR', 'NL', 'AU']);
  const nomes = (typeof NOMES_PROPRIOS !== 'undefined' && (NOMES_PROPRIOS[cc] || NOMES_PROPRIOS.GB)) || ['Alex'];
  const sobren = (typeof NOMES_PAIS !== 'undefined' && (NOMES_PAIS[cc] || NOMES_PAIS.GB)) || (typeof JR_NAMES !== 'undefined' ? JR_NAMES : ['Silva']);
  const idade = hab >= 82 ? g.int(42, 62) : hab >= 70 ? g.int(36, 60) : g.int(29, 55);
  return { nome: g.pick(nomes) + ' ' + g.pick(sobren), cc, nasc: p.ano - idade, real: false, hab: clamp(Math.round(hab), 25, 95),
           esp: g.pick(Object.keys(Pes.ESTILOS)), cargo };
};

/* ═══ O MERCADO ═══
   Chefes de equipe: os reais disponíveis no ano mais alguns gerados. A
   diretoria: profissionais gerados, de vários níveis. A lista muda a cada
   semana de inverno e a cada mês da temporada (semente da campanha). */
Pes.mercado = function(cargo, div, fatorFixo, todos){
  const p = Dono.p, ano = p.ano;
  const chave = 'merc|' + cargo + '|' + ano + '|' + Math.floor((p.sem || 1) / 4) + '|' + (div ? div.id : '');
  const g = Dono.rnd(chave);
  const nossos = new Set(Object.values(p.pessoas).filter(x => x.status === 'ativo').map(x => x.ref || x.nome));
  const out = [];
  const fator = fatorFixo != null ? fatorFixo : div ? Pes.fatorDiv(div) : Pes.fatorGrupo();
  if(cargo === 'chefe'){
    /* as equipes reais que a organização comprou: quem a história põe nelas já é da casa */
    const daCasa = Dono.Div.ativas().filter(d => d.real).map(d => d.real);
    Pes.reais().filter(r => Pes.disponivelReal(r, ano) && !nossos.has(r.ref)).forEach(r => {
      let emp = Pes.empregoReal(r, ano);
      if(emp && daCasa.some(n => Dono.Patro.mesmaEquipe(n, emp[3]))) emp = null;
      const hab = Pes.habReal(r, ano);
      const sal = Pes.salario('chefe', hab, ano, fator);
      out.push({ ref: r.ref, nome: r.nome, cc: r.cc, nasc: r.nasc, real: true, hab, esp: r.esp, cargo,
        emprego: emp ? { eq: emp[3], cargo: emp[4], sk: emp[2] } : null, pede: Math.round(sal * (emp ? 1.25 : 1) / 1000) * 1000,
        sk: (emp || r.carreira.filter(c => c[0] <= ano).slice(-1)[0] || r.carreira[0])[2],
        multa: emp ? Math.round(sal * .9 / 1000) * 1000 : 0, w: r.w, conf: r.conf, carreira: r.carreira });
    });
    /* os reais aparecem quase sempre; o mercado do ano ainda tem 5 nomes gerados */
    for(let i = 0; i < 5; i++){
      const hab = clamp(Math.round(48 + g.f() * 30 + (g.chance(.12) ? 8 : 0)), 40, 86);
      const x = Pes.gerar('chefe', hab, chave + '|' + i);
      out.push(Object.assign(x, { pede: Pes.salario('chefe', x.hab, ano, fator), multa: 0 }));
    }
    /* os reais de outras séries também servem, mas a afinidade com a série da divisão conta na nota */
    /* os reais mais fortes e todos os gerados (a opção de quem tem pouco dinheiro) */
    const reais = out.filter(x => x.real).sort((a, b) => b.hab - a.hab).slice(0, todos ? 999 : 14);
    return reais.concat(out.filter(x => !x.real)).sort((a, b) => b.hab - a.hab);
  }
  for(let i = 0; i < 6; i++){
    const hab = clamp(Math.round(45 + g.f() * 38 + (g.chance(.1) ? 7 : 0)), 35, 92);
    const x = Pes.gerar(cargo, hab, chave + '|' + i);
    out.push(Object.assign(x, { pede: Pes.salario(cargo, x.hab, ano, fator), multa: 0 }));
  }
  return out.sort((a, b) => b.hab - a.hab);
};

/* quem aceita: dinheiro, o tamanho do projeto e a reputação da organização */
Pes.chance = function(c, of){
  const p = Dono.p;
  const rep = (p.rep.esportiva * .5 + p.rep.empresarial * .5);
  /* quem é muito bom quer um projeto à altura; quem é mediano aceita uma equipe pequena */
  let ch = .62 + (of.sal - 1) * .75 + (rep - (c.hab - 45) * .9) / 80 + (of.anos >= 3 ? .03 : 0);
  if(c.emprego) ch -= .18;
  if(c.real && c.hab >= 88) ch -= .08;
  /* um ex-piloto dono tem amigos no paddock */
  if(p.dono.historia === 'expiloto') ch += .06;
  if((p.dono.tracos || []).indexOf('contatos') >= 0) ch += .06;
  if(c.real && Dono.Org.TIPOS[p.org.tipo] && Dono.Org.TIPOS[p.org.tipo].porte >= 1.2) ch += .05;
  return clamp(ch, .03, .95);
};
Pes.contratar = function(c, of, div){
  const p = Dono.p;
  if(Object.values(p.pessoas).some(x => x.status === 'ativo' && ((c.ref && x.ref === c.ref) || (!c.ref && x.nome === c.nome && x.nasc === c.nasc))))
    return { ok: false, t: c.nome + ' já trabalha para a organização.' };
  const ch = Pes.chance(c, of);
  const t = of.decidido || Dono.sorte('contr|' + (c.ref || c.nome) + '|' + p.ano + '|' + p.sem + '|' + of.sal) < ch;
  if(!t) return { ok: false, t: c.nome + ' recusou a proposta.' + (c.emprego ? ' Está bem empregado na ' + c.emprego.eq + '.' : '') };
  const sal = Math.round(c.pede * of.sal / 1000) * 1000;
  if(c.multa){
    if(div) Dono.Fin.naDivisao(div, 'rescisoes', -c.multa, 'Rescisão paga à ' + c.emprego.eq);
    else Dono.Fin.holding('rescisoes', -c.multa, 'Rescisão paga à ' + c.emprego.eq);
  }
  /* quem ocupava o cargo sai */
  const ant = Pes.ocupante(c.cargo, div);
  if(ant) Pes.demitir(ant.id, { semNoticia: true, semInterino: true });
  const x = { id: Dono.id('p'), ref: c.ref || null, nome: c.nome, cc: c.cc, nasc: c.nasc, real: !!c.real, cargo: c.cargo, div: div ? div.id : null,
    sal, ate: p.ano + (p.fase === 'balanco' ? 1 : 0) + of.anos - 1, hab: c.hab, esp: c.esp, moral: 70, status: 'ativo', desde: p.ano, w: c.w || null };
  p.pessoas[x.id] = x;
  if(div && c.cargo === 'chefe'){
    div.chefe = x.id;
    Dono.em(div, C => { C.chefe = { nome: x.nome, cc: x.cc }; });
  }
  Dono.noticia(x.nome + ' é ' + (c.cargo === 'chefe' ? 'o novo chefe de equipe da ' + div.nome : Pes.CARGOS[c.cargo].n.toLowerCase() + ' do grupo') + '.', 'g');
  return { ok: true, t: x.nome + ' assina por ' + of.anos + (of.anos > 1 ? ' anos' : ' ano') + '.', x };
};
Pes.ocupante = function(cargo, div){
  const p = Dono.p;
  return Object.values(p.pessoas).find(x => x.status === 'ativo' && x.cargo === cargo && (div ? x.div === div.id : !x.div)) || null;
};
Pes.chefeDe = function(div){
  const p = Dono.p;
  if(!p || !div) return null;
  const x = div.chefe && p.pessoas[div.chefe];
  return x && x.status === 'ativo' ? x : null;
};
Pes.diretor = cargo => Pes.ocupante(cargo, null);
/* o efeito de um diretor: 0 sem ninguém no cargo; até 1 com o melhor do mercado */
Pes.efeito = function(cargo){
  const x = Pes.diretor(cargo);
  if(!x) return 0;
  return clamp((Pes.habAtual(x) - 35) / 60, 0, 1) * clamp((x.moral || 60) / 70, .6, 1.1);
};
Pes.multa = x => Math.round(Math.max(0, (x.ate || 0) - Dono.p.ano + 1) * (x.sal || 0) * .5 * (1 - Pes.efeito('jur') * .25));
Pes.demitir = function(id, o){
  o = o || {};
  const p = Dono.p, x = p.pessoas[id];
  if(!x || x.status !== 'ativo') return false;
  const m = Pes.multa(x);
  const div = x.div && Dono.Div.porId(x.div);
  if(m){ if(div && div.status === 'ativa') Dono.Fin.naDivisao(div, 'rescisoes', -m, 'Rescisão de ' + x.nome); else Dono.Fin.holding('rescisoes', -m, 'Rescisão de ' + x.nome); }
  x.status = 'saiu'; x.saida = p.ano;
  if(div && div.chefe === id){
    div.chefe = null;
    Dono.em(div, C => { C.chefe = { nome: 'Chefe interino', cc: p.org.cc }; });
  }
  if(!o.semNoticia) Dono.noticia(x.nome + ' deixa a organização.' + (m ? ' Rescisão de ' + Dono.Fin.fmt(m) + '.' : ''), '');
  if(!o.semInterino) Pes.garantirChefes();
  /* demitir à toa pesa na moral de quem fica */
  Object.values(p.pessoas).forEach(y => { if(y.status === 'ativo' && y !== x) y.moral = clamp(y.moral - 1.5, 5, 99); });
  return true;
};
Pes.renovar = function(id, anos, mult){
  const p = Dono.p, x = p.pessoas[id]; if(!x) return { ok: false };
  const div = x.div && Dono.Div.porId(x.div);
  const merc = Pes.salario(x.cargo, Pes.habAtual(x), p.ano, div ? Pes.fatorDiv(div) : Pes.fatorGrupo());
  const pede = Math.max(x.sal, merc) * (x.moral < 50 ? 1.15 : 1);
  const ch = clamp(.55 + (mult - 1) * 1.4 + (x.moral - 55) / 80, .05, .97);
  if(Dono.sorte('ren|' + id + '|' + p.ano + '|' + mult) > ch) return { ok: false, t: x.nome + ' não aceitou renovar nessas condições.' };
  x.sal = Math.round(pede * mult / 1000) * 1000; x.ate = p.ano + anos; x.moral = clamp(x.moral + 6, 5, 99);
  delete x.vence;
  return { ok: true, t: x.nome + ' renova até ' + x.ate + '.' };
};
Pes.bonus = function(id, valor){
  const p = Dono.p, x = p.pessoas[id]; if(!x || x.status !== 'ativo') return false;
  const div = x.div && Dono.Div.porId(x.div);
  if(div && div.status === 'ativa') Dono.Fin.naDivisao(div, 'pessoal', -valor, 'Bônus a ' + x.nome); else Dono.Fin.holding('pessoal', -valor, 'Bônus a ' + x.nome);
  x.moral = clamp(x.moral + clamp(valor / Math.max(1, x.sal) * 40, 2, 18), 5, 99);
  return true;
};
/* promover: alguém da casa assume um cargo da diretoria (ou um chefe passa a chefiar outra divisão) */
Pes.promover = function(id, cargo, div){
  const p = Dono.p, x = p.pessoas[id]; if(!x || x.status !== 'ativo') return { ok: false };
  const ant = Pes.ocupante(cargo, div);
  if(ant && ant.id !== id) Pes.demitir(ant.id, { semNoticia: true, semInterino: true });
  const deDiv = x.div && Dono.Div.porId(x.div);
  if(deDiv && deDiv.chefe === id){ deDiv.chefe = null; Dono.em(deDiv, C => { C.chefe = { nome: 'Chefe interino', cc: p.org.cc }; }); }
  x.cargo = cargo; x.div = div ? div.id : null; delete x.interino;
  x.sal = Math.max(x.sal, Pes.salario(cargo, Pes.habAtual(x), p.ano, div ? Pes.fatorDiv(div) : Pes.fatorGrupo()));
  x.moral = clamp(x.moral + 10, 5, 99);
  if(div && cargo === 'chefe'){ div.chefe = x.id; Dono.em(div, C => { C.chefe = { nome: x.nome, cc: x.cc }; }); }
  Dono.noticia(x.nome + ' assume ' + (cargo === 'chefe' ? 'a chefia da ' + div.nome : 'o cargo de ' + Pes.CARGOS[cargo].n.toLowerCase()) + '.', 'g');
  Pes.garantirChefes();
  return { ok: true };
};

/* ═══ O MÊS DO PESSOAL ═══ salário, moral, pedidos, propostas de fora */
Pes.pagarMes = function(){
  const p = Dono.p;
  Object.values(p.pessoas).forEach(x => {
    if(x.status !== 'ativo') return;
    const v = -Math.round(x.sal / 12);
    const div = x.div && Dono.Div.porId(x.div);
    if(div && div.status === 'ativa') Dono.Fin.naDivisao(div, 'pessoal', v, x.nome);
    else Dono.Fin.holding('pessoal', v, x.nome);
  });
};
Pes.mes = function(mes){
  const p = Dono.p;
  const rh = Pes.efeito('rh');
  Object.values(p.pessoas).forEach(x => {
    if(x.status !== 'ativo') return;
    const div = x.div && Dono.Div.porId(x.div);
    const merc = Pes.salario(x.cargo, Pes.habAtual(x), p.ano, div ? Pes.fatorDiv(div) : Pes.fatorGrupo());
    /* a moral anda para um alvo: salário perto do mercado, resultados, autonomia */
    let alvo = 62 + clamp((x.sal / Math.max(1, merc) - 1) * 40, -22, 14) + rh * 8;
    if(div && div.politica.autonomia === 'dono' && x.cargo === 'chefe') alvo -= 8;
    if(div && div.ultimoBalanco && x.cargo === 'chefe') alvo += clamp((div.ultimoBalanco.n / 2 - div.ultimoBalanco.pos) * 1.5, -10, 10);
    if(p.crise) alvo -= 10;
    x.moral = clamp(x.moral + (alvo - x.moral) * .12, 5, 99);
    /* evolução: quem é novo e bom cresce um pouco; os fictícios envelhecem */
    if(!x.ref && mes === 12){
      const id = p.ano - x.nasc;
      x.hab = clamp(x.hab + (id < 40 ? .8 : id > 60 ? -1.2 : .2), 25, 95);
    }
    const g = Dono.rnd('pes|' + x.id + '|' + p.ano + '|' + mes);
    /* o contrato acaba no fim do ano: em outubro o dono decide (sem resposta, a casa renova) */
    if(mes === 9 && x.ate === p.ano && !x.interino && !Dono.Eventos.pendente('renovacao', x.id)){
      const pede = Math.round(Math.max(x.sal * 1.08, merc * .95) / 1000) * 1000;
      Dono.Eventos.abrir({ tipo: 'renovacao', ref: x.id, urgente: x.cargo === 'chefe', titulo: 'Vence o contrato de ' + x.nome + ' (' + p.ano + ')',
        txt: x.nome + ' (' + Pes.nomeCargo(x) + ', competência ' + Pes.habAtual(x) + ') termina o contrato em dezembro e pede ' + Dono.Fin.fmt(pede) + ' por ano para ficar mais dois anos.',
        ops: [{ k: 'sair', t: 'Deixar o contrato acabar' }, { k: 'renovar', t: 'Renovar por dois anos' }], padrao: 'renovar', dados: { pede }, semanas: 6 });
    }
    /* pedido de aumento */
    /* um pedido de aumento por vez no grupo, e cada pessoa pede no máximo uma vez por ano */
    if(x.moral < 52 && x.sal < merc * .92 && g.chance(.16) && !Dono.Eventos.pendente('aumento') && !(x.ultPedido && (p.ano - x.ultPedido.ano) * 12 + mes - x.ultPedido.mes < 12) && (x.ultPedido = { ano: p.ano, mes }))
      Dono.Eventos.abrir({ tipo: 'aumento', ref: x.id, titulo: x.nome + ' pede aumento',
        txt: x.nome + ' (' + Pes.nomeCargo(x) + ') diz que ganha abaixo do mercado e quer ' + Dono.Fin.fmt(Math.round(merc / 1000) * 1000) + ' por ano.',
        ops: [{ k: 'dar', t: 'Dar o aumento' }, { k: 'meio', t: 'Oferecer metade' }, { k: 'nao', t: 'Recusar' }], dados: { pede: Math.round(merc / 1000) * 1000 } });
    /* pedido de demissão */
    if(x.moral < 24 && g.chance(.25) && !Dono.Eventos.pendente('demissao', x.id))
      Dono.Eventos.abrir({ tipo: 'demissao', ref: x.id, titulo: x.nome + ' quer sair',
        txt: x.nome + ' está insatisfeito e pediu para deixar o cargo de ' + Pes.nomeCargo(x).toLowerCase() + '.',
        ops: [{ k: 'segurar', t: 'Oferecer 30% a mais' }, { k: 'liberar', t: 'Liberar sem multa' }] });
    /* proposta de um concorrente para os bons */
    const hab = Pes.habAtual(x);
    if(hab >= 74 && g.chance(.025 * (1 - rh * .6)) && Dono.Mercado && !Dono.Eventos.pendente('assedio', x.id)){
      const org = Dono.Mercado.orgAleatoria(g);
      if(org) Dono.Eventos.abrir({ tipo: 'assedio', ref: x.id, titulo: org.nome + ' quer ' + x.nome,
        txt: 'A ' + org.nome + ' ofereceu a ' + x.nome + ' um contrato ' + Math.round(20 + g.f() * 30) + '% maior para trabalhar lá.',
        ops: [{ k: 'cobrir', t: 'Cobrir a oferta' }, { k: 'liberar', t: 'Deixar ir' }], dados: { org: org.nome, mult: 1.2 + g.f() * .3 } });
    }
    /* aposentadoria */
    if(mes === 12 && p.ano - x.nasc >= 70 && g.chance(.35)){
      x.status = 'aposentado'; x.saida = p.ano;
      if(div && div.chefe === x.id){ div.chefe = null; Dono.em(div, C => { C.chefe = { nome: 'Chefe interino', cc: p.org.cc }; }); }
      Dono.noticia(x.nome + ' se aposenta.', '');
    }
  });
  Pes.garantirChefes();
};
Pes.nomeCargo = x => (Pes.CARGOS[x.cargo] || {}).n || x.cargo;
/* nenhuma divisão fica sem chefe: quem sai é substituído por um interino até o dono contratar */
Pes.garantirChefes = function(){
  const p = Dono.p; if(!p || !Dono.Jogo) return;
  Dono.Div.ativas().forEach(d => {
    const tp = Pes.chefeDe(d);
    if(!tp){ const x = Dono.Jogo.chefeInterino(d); Dono.noticia(x.nome + ' assume a ' + d.nome + ' como chefe interino.', ''); }
    else if(tp.interino && tp.ate < p.ano + 1) tp.ate = p.ano + 1;
  });
};
/* no começo do ano: quem tem contrato vencido sai, a menos que o dono tenha renovado */
Pes.inverno = function(){
  const p = Dono.p;
  /* uma renovação ainda sem resposta vale o padrão (renovar) antes de o contrato acabar */
  Dono.Eventos.abertos().filter(e => e.tipo === 'renovacao').forEach(e => { const r = Dono.Eventos.resolver(e.id, e.padrao); e.automatico = true; if(r) Dono.noticia('Sem resposta do dono, valeu o padrão: ' + r, ''); });
  Object.values(p.pessoas).forEach(x => {
    if(x.status !== 'ativo' || x.ate >= p.ano) return;
    x.status = 'saiu'; x.saida = p.ano;
    const div = x.div && Dono.Div.porId(x.div);
    if(div && div.chefe === x.id){ div.chefe = null; Dono.em(div, C => { C.chefe = { nome: 'Chefe interino', cc: p.org.cc }; }); }
    Dono.noticia(x.nome + ' deixa a organização no fim do contrato.', '');
  });
  Pes.garantirChefes();
};
/* resolver um evento de pessoal */
Pes.resolver = function(ev, k){
  const p = Dono.p, x = p.pessoas[ev.ref];
  if(!x || x.status !== 'ativo') return 'A pessoa já não trabalha aqui.';
  if(ev.tipo === 'renovacao'){
    if(k === 'renovar'){ x.sal = ev.dados.pede; x.ate = Math.max(x.ate, (ev.ano || p.ano) + 2); x.moral = clamp(x.moral + 8, 5, 99); return x.nome + ' renova até ' + x.ate + '.'; }
    return x.nome + ' sai no fim do contrato.';
  }
  if(ev.tipo === 'aumento'){
    if(k === 'dar'){ x.sal = ev.dados.pede; x.moral = clamp(x.moral + 16, 5, 99); return x.nome + ' agradece o aumento.'; }
    if(k === 'meio'){ x.sal = Math.round((x.sal + ev.dados.pede) / 2 / 1000) * 1000; x.moral = clamp(x.moral + 5, 5, 99); return x.nome + ' aceita, sem entusiasmo.'; }
    x.moral = clamp(x.moral - 10, 5, 99); return x.nome + ' não gostou da resposta.';
  }
  if(ev.tipo === 'demissao'){
    if(k === 'segurar'){ x.sal = Math.round(x.sal * 1.3 / 1000) * 1000; x.moral = clamp(x.moral + 22, 5, 99); return x.nome + ' fica, ganhando mais.'; }
    x.ate = p.ano - 1; const div = x.div && Dono.Div.porId(x.div);
    x.status = 'saiu'; x.saida = p.ano;
    if(div && div.chefe === x.id){ div.chefe = null; Dono.em(div, C => { C.chefe = { nome: 'Chefe interino', cc: p.org.cc }; }); }
    Dono.noticia(x.nome + ' deixa a organização a pedido.', ''); Pes.garantirChefes(); return x.nome + ' foi liberado.';
  }
  if(ev.tipo === 'assedio'){
    if(k === 'cobrir'){ x.sal = Math.round(x.sal * ev.dados.mult / 1000) * 1000; x.moral = clamp(x.moral + 8, 5, 99); x.ate = Math.max(x.ate, p.ano + 1); return x.nome + ' fica, com o salário da proposta.'; }
    x.status = 'saiu'; x.saida = p.ano;
    const div = x.div && Dono.Div.porId(x.div);
    if(div && div.chefe === x.id){ div.chefe = null; Dono.em(div, C => { C.chefe = { nome: 'Chefe interino', cc: p.org.cc }; }); }
    Dono.noticia(x.nome + ' troca a organização pela ' + ev.dados.org + '.', 'rd'); Pes.garantirChefes(); return x.nome + ' foi para a ' + ev.dados.org + '.';
  }
  return '';
};

/* ═══ O ORGANOGRAMA ═══
   Diretoria, chefes, engenharia de cada divisão (o C.staff do motor do chefe)
   e o quadro de cada departamento. O quadro (quantas pessoas) é uma
   estimativa do jogo a partir da estrutura (instalações, carros, categoria):
   ele mostra o tamanho da organização; o custo de cada área já está nas
   contas da divisão (operação, engenharia, instalações). */
Pes.quadro = function(div){
  if(!div || !div.C) return null;
  return Dono.em(div, C => {
    const f = clamp(Math.sqrt(Chefe.fatorCat()), .08, 1);
    const inst = C.instal || {};
    const carros = Math.max(2, Chefe.titulares().length);
    const eng = Math.round((12 + (inst.fabrica || 0) * 38 + (inst.tunel || 0) * 30 + (inst.sim || 0) * 14) * f + 4);
    const prod = Math.round((10 + (inst.fabrica || 0) * 45) * f + 3);
    const pista = Math.round(carros * (8 + 10 * f) + 4);
    const log = Math.round(6 + 26 * f);
    const com = Math.round(3 + 40 * f);
    const adm = Math.round(4 + 30 * f);
    return { eng, prod, pista, log, com, adm, total: eng + prod + pista + log + com + adm };
  });
};
Pes.totalQuadro = function(){
  const p = Dono.p;
  let t = Object.values(p.pessoas).filter(x => x.status === 'ativo').length;
  p.divs.filter(d => d.status === 'ativa').forEach(d => { const q = Pes.quadro(d); if(q) t += q.total; });
  if(Dono.Ind && Dono.Ind.quadro) t += Dono.Ind.quadro();
  return t;
};

})();
