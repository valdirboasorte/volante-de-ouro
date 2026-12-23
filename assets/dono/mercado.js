/* ═══ MODO PROPRIETÁRIO · o mercado de profissionais e a evolução dos pilotos ═══
   Um mercado vivo para o dono contratar quem quiser, quando quiser:
   - chefes de equipe reais de qualquer categoria (dados/dono-pessoas.js: F1, F2,
     F3, endurance, IndyCar, NASCAR, DTM, Fórmula E), cada um no ano em que a
     carreira dele permite, livre ou sob contrato (aí custa rescisão);
   - a engenharia de cada divisão (diretor técnico, projetista, aerodinâmica,
     motores, mecânicos): os engenheiros reais da F1 (CH_ENGENHEIROS) e
     profissionais gerados pelo jogo, marcados como fictícios;
   - a diretoria do grupo.
   A lista muda toda semana: quem estava livre acerta com uma rival, gente nova
   aparece. O estado fica no save (p.mp) para a lista não embaralhar a cada clique.

   Os pilotos: mercado o ano inteiro. No inverno, contrato na hora; na
   temporada, pré-contrato para o ano seguinte (assinado sozinho no inverno).
   E a evolução: quem é jovem, corre e tem estrutura cresce no fim de cada
   temporada além da curva da história, até o teto do talento dele (o potencial),
   como num jogo de futebol de carreira. */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const MP = Dono.MP = {};

MP.ENG = ['td', 'proj', 'aero', 'mot', 'box'];
MP.SERIES = { f1: 'Fórmula 1', f2: 'Fórmula 2', f3: 'Fórmula 3', f4: 'Fórmula 4', wec: 'Endurance', indy: 'IndyCar', nascar: 'NASCAR', dtm: 'DTM', fe: 'Fórmula E', stock: 'Stock Car' };
MP.ABREV = { chefe: 'CHE', td: 'DT', proj: 'PRJ', aero: 'AER', mot: 'MOT', box: 'MEC', ceo: 'CEO', cfo: 'FIN', com: 'COM', mkt: 'MKT', esp: 'ESP', rh: 'RH', jur: 'JUR', log: 'LOG' };
/* quantos gerados cada cargo mantém no mercado (os reais vêm por cima) */
MP.ALVO = { chefe: 9, td: 5, proj: 5, aero: 4, mot: 3, box: 5, ceo: 4, cfo: 4, com: 4, mkt: 4, esp: 4, rh: 3, jur: 3, log: 3 };
MP.ehEng = k => MP.ENG.indexOf(k) >= 0;
MP.nomeCargo = function(k){
  if(k === 'ceo') return 'CEO';
  if(MP.ehEng(k)) return (typeof CH_FUNCOES !== 'undefined' && CH_FUNCOES[k]) ? CH_FUNCOES[k].n : k;
  return (Dono.Pessoal.CARGOS[k] || {}).n || k;
};
MP.cargos = () => ['chefe'].concat(MP.ENG, Dono.Pessoal.DIRETORIA);
const agora = () => Dono.p.ano * 60 + (Dono.p.sem || 1);

/* ═══ O ESTADO ═══ */
MP.garantir = function(){
  const p = Dono.p;
  if(!p.mp || p.mp.v !== 1) p.mp = { v: 1, t: 0, ger: [], fora: {}, n: 0 };
  if(p.mp.t !== agora()) MP.girar();
  return p.mp;
};
/* a semana do mercado: quem passou do prazo sai (às vezes assinando com uma rival), gente nova chega */
MP.girar = function(){
  const p = Dono.p, m = p.mp, t = agora();
  const g = Dono.rnd('mp|' + t);
  const primeiro = !m.t;
  m.ger = m.ger.filter(x => {
    if(x.sai > t) return true;
    /* quem já trabalha para nós não "acerta" com ninguém; e só vira notícia quem o dono marcou ou um nome grande */
    if(MP.daCasa && MP.daCasa(x.nome)) return false;
    if((x.hab >= 80 || MP.favorito(x.nome)) && (MP.favorito(x.nome) || g.chance(.45)) && !primeiro && Dono.Mercado && Dono.Mercado.orgAleatoria){
      const org = Dono.Mercado.orgAleatoria(g);
      if(org && g.chance(.5)) Dono.noticia(x.nome + ' (' + MP.nomeCargo(x.cargo).toLowerCase() + ', competência ' + Math.round(x.hab) + ') acerta com a ' + org.nome + '.', '', { mercado: true });
    }
    return false;
  });
  /* quem recusou volta a atender depois de um mês */
  Object.keys(m.fora).forEach(k => { if(m.fora[k] <= t) delete m.fora[k]; });
  MP.cargos().forEach(cargo => {
    const tem = m.ger.filter(x => x.cargo === cargo).length;
    const falta = MP.ALVO[cargo] - tem;
    for(let i = 0; i < falta; i++){
      /* no primeiro giro o mercado nasce cheio; depois, chega um por vez, nem toda semana */
      if(!primeiro && i > 0 && !g.chance(.35)) break;
      if(!primeiro && !g.chance(.6)) break;
      m.ger.push(MP.novo(cargo, g, t, primeiro));
    }
  });
  m.t = t;
};
/* uma pessoa nova no mercado: competência, origem (série, anos de estrada) e quanto tempo fica disponível */
MP.novo = function(cargo, g, t, primeiro){
  const p = Dono.p, m = p.mp;
  m.n = (m.n || 0) + 1;
  const eng = MP.ehEng(cargo), dir = Dono.Pessoal.DIRETORIA.indexOf(cargo) >= 0;
  /* a série de onde vem: a das divisões da casa pesa mais, mas vem gente de todo lado */
  const casa = Dono.Div.ativas().map(d => d.sk);
  const sks = ['f1', 'f2', 'f3', 'wec', 'indy', 'nascar', 'dtm', 'fe', 'stock'];
  const sk = dir ? null : (casa.length && g.chance(.45) ? g.pick(casa) : g.pick(sks));
  const topo = sk === 'f1' || sk === 'wec' || sk === 'indy' || sk === 'nascar';
  let hab = 46 + g.f() * 30 + (topo ? 5 : 0) + (g.chance(.1) ? 9 : 0) + (g.chance(.03) ? 8 : 0);
  hab = clamp(Math.round(hab), 38, 93);
  const x = Dono.Pessoal.gerar(cargo, hab, 'mp|' + m.n + '|' + cargo);
  const idade = p.ano - x.nasc;
  /* os jovens ainda têm para onde crescer */
  const pot = idade < 38 ? clamp(hab + g.int(2, 12), hab, 95) : hab;
  return Object.assign(x, {
    k: 'g' + m.n.toString(36), cargo, real: false, hab, pot, sk, exp: Math.max(1, idade - 26 - g.int(0, 4)),
    livre: g.chance(.55), entrou: t, sai: t + (primeiro ? g.int(2, 12) : g.int(4, 12))
  });
};

/* ═══ QUEM ESTÁ NO MERCADO ═══ cada um no formato que Pessoal.contratar entende */
const ehNosso = function(){
  const p = Dono.p;
  const nossos = new Set();
  Object.values(p.pessoas).forEach(x => { if(x.status === 'ativo') nossos.add(x.ref || x.nome); });
  Dono.Div.ativas().forEach(d => { if(d.C && d.C.staff) Object.values(d.C.staff).forEach(s => { if(s) nossos.add(s.nome); }); });
  return nossos;
};
MP.daCasa = nome => { const p = Dono.p; return ehNosso().has(nome) || Object.values(p.pessoas).some(x => x.status === 'ativo' && x.nome === nome); };
/* os favoritos do dono: profissionais e pilotos marcados com a estrela (viram notícia quando algo muda) */
MP.favorito = nome => !!(Dono.p.favs && Dono.p.favs[nome]);
MP.favoritar = function(nome){ const p = Dono.p; p.favs = p.favs || {}; if(p.favs[nome]){ delete p.favs[nome]; return nome + ' saiu dos seus favoritos.'; } p.favs[nome] = p.ano; return nome + ' está nos seus favoritos.'; };
/* um real sob contrato atende ou não, mês a mês (o mesmo sorteio a semana inteira do mês) */
const atende = (k, emp) => !emp || Dono.sorte('atende|' + k + '|' + Dono.p.ano + '|' + Dono.mesDaSemana(Dono.p.ano, Dono.p.sem)) < .6;
MP.reaisChefe = function(){
  const p = Dono.p, ano = p.ano, Pes = Dono.Pessoal;
  const daCasa = Dono.Div.ativas().filter(d => d.real).map(d => d.real);
  return Pes.reais().filter(r => Pes.disponivelReal(r, ano)).map(r => {
    let emp = Pes.empregoReal(r, ano);
    if(emp && daCasa.some(n => Dono.Patro.mesmaEquipe(n, emp[3]))) emp = null;
    const sk = (emp || r.carreira.filter(c => c[0] <= ano).slice(-1)[0] || r.carreira[0])[2];
    return { k: 'r:' + r.ref, ref: r.ref, nome: r.nome, cc: r.cc, nasc: r.nasc, real: true, hab: Pes.habReal(r, ano), esp: r.esp, cargo: 'chefe',
      sk, emprego: emp ? { eq: emp[3], cargo: emp[4], sk: emp[2] } : null, livre: !emp, w: r.w, conf: r.conf, carreira: r.carreira, atende: atende(r.ref, emp) };
  });
};
MP.reaisEng = function(cargo){
  if(typeof CH_ENGENHEIROS === 'undefined') return [];
  const ano = Dono.p.ano;
  return CH_ENGENHEIROS.filter(e => e[2] === cargo && ano >= e[4] && ano <= e[5] - 1).map(e => {
    /* a nota do ano, como o motor do chefe calcula para os reais */
    const hab = clamp(Math.round(e[3] - Math.max(0, 3 - (ano - e[4])) * 2 - Math.max(0, ano - (e[5] - 3)) * 1.5), 40, 99);
    return { k: 'e:' + e[0], nome: e[0], cc: e[1], nasc: null, real: true, hab, cargo, sk: 'f1', emprego: { eq: 'equipe da F1', cargo: MP.nomeCargo(cargo), sk: 'f1' }, livre: false, atende: atende(e[0], true) };
  });
};
/* a lista de um cargo, com o preço para aquela divisão (ou para o grupo) */
MP.lista = function(cargo, div){
  const p = Dono.p, Pes = Dono.Pessoal, m = MP.garantir();
  const nossos = ehNosso();
  let L = [];
  if(cargo === 'chefe') L = MP.reaisChefe();
  else if(MP.ehEng(cargo)) L = MP.reaisEng(cargo);
  L = L.concat(m.ger.filter(x => x.cargo === cargo).map(x => Object.assign({}, x, { emprego: x.livre ? null : { eq: 'equipe da ' + (MP.SERIES[x.sk] || 'categoria'), cargo: MP.nomeCargo(cargo), sk: x.sk }, atende: true })));
  const t = agora();
  L = L.filter(c => !nossos.has(c.ref || c.nome) && !(m.fora[c.k] > t));
  const fator = div ? Pes.fatorDiv(div) : Pes.fatorGrupo();
  return L.map(c => {
    /* a engenharia: o salário do motor do chefe, com um piso de um terço do que um chefe do mesmo nível ganharia (nas séries pequenas o motor paga pouco demais) */
    const pede = MP.ehEng(cargo) && div ? Math.max(Dono.em(div, () => Chefe.salarioStaff(c.hab, p.ano)), Pes.salario('chefe', c.hab, p.ano, fator) * .34) : Pes.salario(cargo === 'chefe' ? 'chefe' : cargo, c.hab, p.ano, fator);
    const pedeFinal = Math.round(pede * (c.emprego ? 1.2 : 1) / 1000) * 1000;
    return Object.assign(c, { idade: c.nasc ? p.ano - c.nasc : null, pede: pedeFinal, multa: c.emprego ? Math.round(pedeFinal * .8 / 1000) * 1000 : 0 });
  });
};
MP.candidato = (cargo, div, k) => MP.lista(cargo, div).find(c => c.k === k) || null;

/* quem disse não há pouco, com o nome (some da lista por um mês) */
MP.recusaram = cargo => { const m = MP.garantir(); return (m.recusas || []).filter(x => x.cargo === cargo && m.fora[x.k] > agora()); };

/* ═══ FILTROS ═══ nacionalidade, qualidade mínima, série de origem, situação e ordem */
MP.filtrar = function(L, f){
  f = f || {};
  let R = L.slice();
  if(f.cc) R = R.filter(c => c.cc === f.cc);
  if(f.q) R = R.filter(c => c.hab >= f.q);
  if(f.sk) R = R.filter(c => c.sk === f.sk || (c.carreira && c.carreira.some(x => x[2] === f.sk)));
  if(f.sit === 'livres') R = R.filter(c => !c.emprego);
  if(f.sit === 'empregados') R = R.filter(c => !!c.emprego);
  if(f.sit === 'reais') R = R.filter(c => c.real);
  if(f.idade) R = R.filter(c => c.idade == null || c.idade <= f.idade);
  const ord = f.ord || 'hab';
  R.sort(ord === 'pede' ? (a, b) => a.pede - b.pede : ord === 'idade' ? (a, b) => (a.idade || 99) - (b.idade || 99) : ord === 'chance' ? (a, b) => (b.chance || 0) - (a.chance || 0) : (a, b) => b.hab - a.hab || a.pede - b.pede);
  return R;
};
MP.paises = L => { const c = {}; L.forEach(x => { c[x.cc] = (c[x.cc] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a]).map(k => [k, c[k]]); };

/* ═══ A CHANCE E A CONTRATAÇÃO ═══ */
MP.chance = function(c, of, div){
  of = of || { sal: 1, anos: 2 };
  if(!MP.ehEng(c.cargo)) return Dono.Pessoal.chance(c, of) * (c.atende === false ? .25 : 1);
  const p = Dono.p;
  const rep = div && div.C ? (div.C.rep || 0) : (p.rep.esportiva || 0);
  let ch = .55 + (rep - (c.hab - 45) * 1.15) / 110 + (of.sal - 1) * .7 + (of.anos >= 3 ? .03 : 0);
  if(c.emprego) ch -= .16;
  if(c.atende === false) ch *= .25;
  return clamp(ch, .04, .95);
};
/* quem ocupa o cargo hoje (para a tela de "substituir") */
MP.ocupante = function(cargo, div){
  if(MP.ehEng(cargo)) return div && div.C ? (div.C.staff[cargo] || null) : null;
  return Dono.Pessoal.ocupante(cargo, cargo === 'chefe' ? div : null);
};
/* de onde sai o dinheiro: a engenharia e o chefe pagam pela divisão, a diretoria pelo grupo */
MP.caixaPara = (cargo, div) => (div && div.C && (cargo === 'chefe' || MP.ehEng(cargo))) ? div.C.caixa : Dono.p.fin.caixa;
MP.multaOcupante = function(cargo, div){
  const x = MP.ocupante(cargo, div);
  if(!x) return 0;
  if(MP.ehEng(cargo)) return x.venceu ? 0 : Math.round(Math.max(0, x.ate - Dono.p.ano + 1) * x.sal * .5 / 1000) * 1000;
  return Dono.Pessoal.multa(x);
};
/* o ano em que um contrato novo começa a contar: no balanço, a temporada já acabou */
MP.anoBase = () => Dono.p.ano + (Dono.p.fase === 'balanco' ? 1 : 0);
/* a série em que a divisão corre de verdade: a base da F1 é F2 ou F3 (a F4 conta como F3) */
MP.serieDiv = function(div){
  if(!div) return null;
  if(div.sk !== 'f1' || !div.C || div.C.topo !== false) return div.sk;
  const n = String(div.C.cat || div.cat || '');
  return /[34]/.test(n) && !/3000/.test(n) ? 'f3' : 'f2';
};
/* a conta de uma contratação: rescisões, três meses de salário, o caixa que paga e quanto a
   holding cobre quando a divisão não tem tudo */
MP.conta = function(c, cargo, div, of){
  const daDiv = !!(div && div.C && (cargo === 'chefe' || MP.ehEng(cargo)));
  const custo = (c.multa || 0) + MP.multaOcupante(cargo, div);
  const sal = Math.round(c.pede * of.sal / 1000) * 1000, precisa = custo + sal / 4;
  const caixa = MP.caixaPara(cargo, div);
  let cobre = 0;
  if(precisa > caixa && daDiv){ const falta = Math.round((precisa - caixa) / 1000) * 1000 + 1000; if(Dono.p.fin.caixa >= falta) cobre = falta; }
  return { custo, sal, precisa, caixa, cobre, daDiv, ok: precisa <= caixa + cobre };
};
MP.contratar = function(cargo, divId, k, of){
  const p = Dono.p;
  const div = divId ? Dono.Div.porId(divId) : null;
  if((cargo === 'chefe' || MP.ehEng(cargo)) && !div) return { ok: false, t: 'Escolha a divisão.' };
  if(MP.ehEng(cargo) && Dono.em(div, () => Chefe.funcoesAtivas().indexOf(cargo) < 0)) return { ok: false, t: 'A ' + div.nome + ' não tem esse cargo na categoria em que corre.' };
  const c = MP.candidato(cargo, div, k);
  if(!c) return { ok: false, t: 'Essa pessoa já não está no mercado.' };
  of = Object.assign({ sal: 1, anos: 2 }, of || {});
  /* sem caixa para as rescisões e três meses de salário, a proposta nem sai */
  const { custo, sal: salOf, caixa, cobre, ok: paga } = MP.conta(c, cargo, div, of);
  if(!paga) return { ok: false, t: 'Falta caixa: a contratação pede ' + Dono.Fin.fmt(custo) + ' de rescisões e três meses de salário (' + Dono.Fin.fmt(salOf / 4) + '); ' + (div && cargo !== 'ceo' && Dono.Pessoal.DIRETORIA.indexOf(cargo) < 0 ? 'a divisão' : 'o grupo') + ' tem ' + Dono.Fin.fmt(caixa) + '.' };
  const ch = MP.chance(c, of, div);
  const sorte = Dono.sorte('mpC|' + k + '|' + p.ano + '|' + p.sem + '|' + of.sal + '|' + of.anos);
  const m = p.mp;
  if(sorte >= ch){
    /* um "não" fecha a porta por um mês */
    m.fora[k] = agora() + 4;
    (m.recusas = (m.recusas || []).filter(x => m.fora[x.k] > agora() && x.k !== k)).push({ k, nome: c.nome, cargo });
    return { ok: false, t: c.nome + ' recusou a proposta' + (c.emprego ? '. Continua na ' + c.emprego.eq : '') + '.' };
  }
  /* aceitou: só agora a holding cobre o que falta no caixa da divisão */
  if(cobre) Dono.Fin.transferir(div, cobre, 'contratação de ' + c.nome);
  if(!MP.ehEng(cargo)){
    /* a decisão já foi tomada aqui: Pessoal.contratar não sorteia de novo */
    const r = Dono.Pessoal.contratar(Object.assign({}, c, { pede: c.pede }), Object.assign({ decidido: true }, of), cargo === 'chefe' ? div : null);
    if(r && r.ok && r.x && c.sk && cargo === 'chefe') r.x.origem = c.sk;
    if(r && r.ok && c.hab >= 84) r.estrela = { nome: c.nome, cc: c.cc, hab: c.hab, cargo, fic: !c.real, w: c.w, div: div ? div.nome : null };
    return r;
  }
  /* a engenharia vive no estado do motor do chefe (C.staff) */
  const ant = div.C.staff[cargo];
  const multaAnt = MP.multaOcupante(cargo, div);
  const sal = Math.round(c.pede * of.sal / 1000) * 1000;
  Dono.em(div, C => {
    if(multaAnt) Dono.Fin.naDivisao(div, 'rescisoes', -multaAnt, 'Rescisão de ' + ant.nome);
    if(c.multa) Dono.Fin.naDivisao(div, 'rescisoes', -c.multa, 'Rescisão de ' + c.nome);
    C.staff[cargo] = { id: Chefe.novoId(), nome: c.nome, cc: c.cc, funcao: cargo, nv: c.hab, real: !!c.real, nasc: c.nasc || (p.ano - 45), pot: c.pot || c.hab, sal, ate: MP.anoBase() + of.anos - 1, dono: true };
  });
  Dono.noticia(c.nome + ' assume como ' + MP.nomeCargo(cargo).toLowerCase() + ' da ' + div.nome + (ant ? ', no lugar de ' + ant.nome : '') + '.', 'g');
  return { ok: true, estrela: c.hab >= 84 ? { nome: c.nome, cc: c.cc, hab: c.hab, cargo, fic: !c.real, div: div.nome } : null, t: c.nome + ' assina por ' + of.anos + (of.anos > 1 ? ' anos' : ' ano') + (multaAnt ? '. Rescisão de ' + Dono.Fin.fmt(multaAnt) + ' a ' + ant.nome : '') + (c.multa ? '. Rescisão de ' + Dono.Fin.fmt(c.multa) + ' à equipe dele' : '') + '.' };
};
/* demitir alguém da engenharia: paga metade do que falta do contrato e o cargo fica vago */
MP.demitirEng = function(divId, cargo){
  const div = Dono.Div.porId(divId);
  if(!div || !div.C || !div.C.staff[cargo]) return { ok: false, t: '' };
  const s = div.C.staff[cargo], multa = MP.multaOcupante(cargo, div);
  if(multa) Dono.Fin.naDivisao(div, 'rescisoes', -multa, 'Rescisão de ' + s.nome);
  Dono.em(div, C => { C.staff[cargo] = null; });
  Dono.noticia(s.nome + ' deixa a ' + div.nome + '.' + (multa ? ' Rescisão de ' + Dono.Fin.fmt(multa) + '.' : ''), '');
  return { ok: true, t: s.nome + ' foi demitido.' + (multa ? ' Rescisão de ' + Dono.Fin.fmt(multa) + '.' : ' O contrato já tinha vencido.') + ' Contrate alguém no mercado.' };
};

/* ═══ OS PILOTOS ═══ */
/* a lista de pilotos de uma divisão: no inverno, o mercado do motor; na temporada, a mesma
   lista montada para o ano que vem (com a semente do mês, para não embaralhar) */
MP.mercadoPilotos = function(div){
  const p = Dono.p;
  return Dono.em(div, C => {
    if(C.fase === 'inverno' && C.inv && C.inv.mercado) return MP.acertarFichas(C, C.inv.mercado);
    const chave = 'mpPil|' + div.id + '|' + p.ano + '|' + Dono.mesDaSemana(p.ano, p.sem);
    if(!div._mpPil || div._mpPil.chave !== chave){
      const L = MP.acertarFichas(C, Dono.comSemente(chave, () => Chefe.ehTopo() ? Chefe.mercadoPilotos() : Chefe.mercadoJunior()));
      Object.defineProperty(div, '_mpPil', { value: { chave, L }, enumerable: false, configurable: true, writable: true });
    }
    return div._mpPil.L;
  });
};
/* o motor do chefe põe a bandeira britânica em quem corre fora da F1 sem ficha própria: o banco do
   mundo sabe o país certo. E ninguém pede zero: sem um piso, "oferecer 60% a mais" sairia de graça. */
MP.PAIS = { 'Tracy': 'CA', 'Sarah Fisher': 'US', 'Nelsinho Piquet': 'BR', 'Hirakawa': 'JP', 'Christensen': 'DK', 'Nielsen': 'DK', 'Pier Guidi': 'IT' };
MP.acertarFichas = function(C, L){
  if(!C.W || !C.W.p) return L;
  if(C.pilotos && L !== C.pilotos) MP.acertarFichas(C, C.pilotos);
  if(!C._paises || C._paises.ano !== C.ano){
    const m = {}, dup = {};
    Object.values(C.W.p).forEach(r => { if(!r || !r.n || !r.cc) return; if(m[r.n] && m[r.n] !== r.cc) dup[r.n] = 1; m[r.n] = r.cc; });
    Object.keys(dup).forEach(n => delete m[n]);
    Object.defineProperty(C, '_paises', { value: { ano: C.ano, m }, enumerable: false, configurable: true, writable: true });
  }
  const m = C._paises.m, piso = Dono.arred(Math.max(1000, Chefe.MP ? Chefe.MP(.03e6) : 0), 1000);
  /* na NASCAR, "GB" é sempre a falta de ficha: o grid e a base são americanos */
  const casa = Chefe.sk && Chefe.sk() === 'nascar' ? 'US' : null;
  (L || []).forEach(x => { if(x.cc === 'GB') x.cc = MP.PAIS[x.nome] || (m[x.nome] !== 'GB' && m[x.nome]) || casa || 'GB'; if(L !== C.pilotos && x.pede != null && x.pede < piso) x.pede = piso; });
  return L;
};
/* o potencial de um piloto: o teto que a curva dele alcança nos próximos anos, mais a
   margem que um jovem bem trabalhado ainda tem (é o que o olheiro consegue ver) */
MP.potencial = function(x, div, semOculto){
  return Dono.em(div, C => {
    /* quem já é da casa tem o teto fixado na chegada: não oscila de um ano para o outro */
    const daCasa = C.pilotos.indexOf(x) >= 0;
    if(daCasa && x.potFix != null) return clamp(Math.max(x.potFix, Chefe.hab(x)), 30, 99);
    const ano = Dono.p.ano, id = Chefe.idade(x);
    let teto = Chefe.hab(x);
    if(x.real && x.base){ for(let y = ano + 1; y <= ano + 8; y++) teto = Math.max(teto, Chefe.hab(x, y)); }
    else { const rec = Chefe.recDe ? Chefe.recDe(x) : null; teto = Math.max(teto, rec ? rec.pt : (x.pot || teto)); }
    const margem = id <= 19 ? 6 : id <= 21 ? 5 : id <= 23 ? 3 : id <= 25 ? 1 : 0;
    /* o talento escondido: cada piloto tem um pouco a mais (ou a menos) do que a ficha mostra */
    const oculto = Math.round((Dono.sorte('talento|' + x.nome) - .4) * 5);
    const v = clamp(Math.round(teto + margem + (id <= 25 && !semOculto ? oculto : 0)), Chefe.hab(x), 99);
    if(daCasa && !semOculto) x.potFix = v;
    return v;
  });
};
MP.joia = (ovr, pot, idade) => idade != null && idade <= 22 && pot >= 84 && pot - ovr >= 6;
/* contratar já (no inverno) ou fechar o pré-contrato para o ano que vem (na temporada) */
MP.contratarPiloto = function(divId, nome, papel, of){
  const p = Dono.p, div = Dono.Div.porId(divId);
  if(!div) return { ok: false, t: '' };
  of = Object.assign({ sal: 1, anos: 2 }, of || {});
  if(Dono.Div.ocupados(div).has(nome)) return { ok: false, t: nome + ' já tem contrato com outra divisão do grupo.' };
  const L = MP.mercadoPilotos(div);
  const x = L.find(y => y.nome === nome);
  if(!x) return { ok: false, t: nome + ' já não está no mercado.' };
  const outra = Dono.Div.ativas().find(d => d !== div && (d.pre || []).some(y => y.nome === nome));
  if(outra) return { ok: false, t: nome + ' já tem pré-contrato com a ' + outra.nome + '.' };
  const trava = MP.vagaPiloto(div, x, papel);
  if(trava) return { ok: false, t: trava };
  const porta = MP.portaPiloto(div, nome);
  if(porta) return { ok: false, t: nome + ' recusou há pouco: volte a procurar em ' + porta + (porta === 1 ? ' semana.' : ' semanas.') };
  return Dono.em(div, C => {
    if(C.fase === 'inverno' && C.inv){
      /* a resposta sai da semente da semana e da oferta; a conta de tentativas é do chefe, não do dono */
      const tent = C.inv.tent.pil;
      const r = Dono.comSemente('neg|' + div.id + '|' + nome + '|' + p.ano + '|' + p.sem + '|' + of.sal + '|' + of.anos, () => Chefe.negociar(x, { sal: of.sal, anos: of.anos, n1: false, papel }));
      C.inv.tent.pil = tent;
      if(r.ok){ x.dono = true;  Dono.noticia(nome + ' assina com a ' + div.nome + ' por ' + of.anos + (of.anos > 1 ? ' anos' : ' ano') + '.', 'g'); return { ok: true, t: nome + ' assina com a ' + div.nome + '.' }; }
      if(r.contra){ div.contra = { nome, papel, anos: of.anos, sal: r.contra, ano: p.ano, sem: p.sem }; return { ok: false, contra: true, t: nome + ' não fechou por esse valor, mas assina por ' + Dono.Fin.fmt(r.contra) + ' por ano. A resposta é sua.' }; }
      (div.recPil = div.recPil || {})[nome] = agora() + 2;
      return { ok: false, t: nome + ' recusou a proposta.' };
    }
    /* na temporada: pré-contrato. A decisão sai agora; a assinatura, no inverno */
    div.pre = div.pre || [];
    if(div.pre.some(y => y.nome === nome)) return { ok: false, t: 'Já existe um pré-contrato com ' + nome + '.' };
    if(div.pre.length >= 3) return { ok: false, t: 'São no máximo três pré-contratos por divisão.' };
    const ch = Chefe.chanceAssinar(x, { sal: of.sal, anos: of.anos, n1: false }) * .92;
    if(Dono.sorte('pre|' + div.id + '|' + nome + '|' + p.ano + '|' + Dono.mesDaSemana(p.ano, p.sem) + '|' + of.sal) >= ch) return { ok: false, t: nome + ' não quis assinar agora. Tente de novo no mês que vem ou ofereça mais.' };
    div.pre.push({ nome, papel, sal: Math.round((x.pede || 0) * of.sal / 1000) * 1000, anos: of.anos, ano: p.ano + 1,
      f: { cc: x.cc, nasc: x.nasc, real: !!x.real, base: x.base || null, mid: x.mid || null, skill: Chefe.hab(x), orig: x.orig || null } });
    Dono.noticia('A ' + div.nome + ' fecha pré-contrato com ' + nome + ' para ' + (p.ano + 1) + '.', 'g');
    return { ok: true, t: 'Pré-contrato fechado: ' + nome + ' chega à ' + div.nome + ' em ' + (p.ano + 1) + '.' };
  });
};
/* cabe mais um? dois titulares com contrato bastam; na F1, titular precisa de superlicença */
MP.vagaPiloto = function(div, x, papel){
  /* quem corre como titular só troca a vaga por um banco de reserva numa equipe bem mais forte */
  if(papel !== 'titular') return x.strHist != null && Dono.em(div, C => C.rep < clamp((x.strHist - 50) * 1.7, 0, 100) + 25) ? x.nome + ' é titular e não aceita ser reserva: ofereça uma vaga de titular.' : '';
  return Dono.em(div, C => {
    const inverno = C.fase === 'inverno' && C.inv, ano = Dono.p.ano;
    const ja = C.pilotos.filter(y => y.papel === 'titular' && !y._sair && (inverno ? !y.venceu : y.ate > ano)).length + (inverno ? 0 : (div.pre || []).filter(y => y.papel === 'titular').length);
    if(ja >= 2) return 'A ' + div.nome + ' já tem dois titulares com contrato' + (inverno ? '' : ' para ' + (ano + 1)) + ': dispense um deles ou contrate como reserva.';
    const sl = Chefe.superlicenca(x, inverno ? ano : ano + 1);
    return sl && !sl.ok ? x.nome + ' ainda não tem superlicença para ser titular na F1: contrate como reserva.' : '';
  });
};
/* quantas semanas faltam para um piloto que recusou voltar a ouvir */
MP.portaPiloto = function(div, nome){ const t = div && div.recPil && div.recPil[nome]; return t && t > agora() ? t - agora() : 0; };
/* a contraproposta em cima da mesa vale na semana em que foi feita */
MP.contraDe = function(div){ const c = div && div.contra; return c && c.ano === Dono.p.ano && c.sem === Dono.p.sem ? c : null; };
MP.responderContra = function(divId, aceita){
  const div = Dono.Div.porId(divId), c = MP.contraDe(div);
  if(!c) return { ok: false, t: 'A contraproposta já não vale.' };
  div.contra = null;
  if(!aceita){ (div.recPil = div.recPil || {})[c.nome] = agora() + 2; return { ok: false, t: 'Sem acordo com ' + c.nome + '.' }; }
  const x = MP.mercadoPilotos(div).find(y => y.nome === c.nome);
  const outra = Dono.Div.ativas().find(d => d !== div && (d.pre || []).some(y => y.nome === c.nome));
  const trava = !x ? c.nome + ' já não está no mercado.' : Dono.Div.ocupados(div).has(c.nome) ? c.nome + ' já tem contrato com outra divisão do grupo.' : outra ? c.nome + ' já tem pré-contrato com a ' + outra.nome + '.' : MP.vagaPiloto(div, x, c.papel);
  if(trava) return { ok: false, t: trava };
  Dono.em(div, () => Chefe.assinar(x, { sal: 1, anos: c.anos, n1: false, papel: c.papel, salFixo: c.sal }, 1));
  x.dono = true;
  Dono.noticia(c.nome + ' assina com a ' + div.nome + ' depois de uma contraproposta.', 'g');
  return { ok: true, t: c.nome + ' assina com a ' + div.nome + ' por ' + Dono.Fin.fmt(c.sal) + ' por ano.' };
};
MP.cancelarPre = function(divId, nome){
  const div = Dono.Div.porId(divId); if(!div || !div.pre) return '';
  div.pre = div.pre.filter(y => y.nome !== nome);
  return 'Pré-contrato desfeito com ' + nome + '.';
};
/* no inverno, os pré-contratos viram contrato (quem sumiu do mercado, por aposentadoria ou outra razão, cai) */
MP.cumprirPre = function(){
  const p = Dono.p;
  Dono.Div.ativas().forEach(div => {
    if(!div.pre || !div.pre.length) return;
    const pend = div.pre.filter(y => y.ano <= p.ano);
    div.pre = div.pre.filter(y => y.ano > p.ano);
    pend.forEach(y => {
      Dono.em(div, C => {
        let x = C.inv && C.inv.mercado ? C.inv.mercado.find(z => z.nome === y.nome) : null;
        const rec = y.f && y.f.mid && C.W ? C.W.p[y.f.mid] : null;
        /* a lista do inverno é uma amostra: quem assinou e segue na ativa vem mesmo fora dela */
        if(!x && y.f && C.inv && !(y.f.mid && !(rec && (rec.st === 'a' || rec.st === 'l')))) try { x = Chefe.fichaMercado(Object.assign({ nome: y.nome }, y.f)); if(x && !(Chefe.hab(x) > 30)) x = null; } catch(e){ x = null; }
        if(x && Dono.Div.ocupados(div).has(y.nome)) x = null;
        if(!x){ Dono.noticia('O pré-contrato com ' + y.nome + ' caiu: ele não está disponível em ' + p.ano + '.', 'rd'); return; }
        const papel = MP.vagaPiloto(div, x, y.papel) ? 'teste' : y.papel;
        Chefe.assinar(x, { sal: 1, anos: y.anos, n1: false, papel, salFixo: y.sal }, 1);
        x.dono = true;
        Dono.noticia(y.nome + ' chega à ' + div.nome + (papel !== y.papel ? ' como reserva: não havia carro de titular para ele.' : ', como combinado no pré-contrato.'), 'g');
      });
    });
  });
};

/* ═══ A EVOLUÇÃO NO FIM DA TEMPORADA ═══
   O ganho além da curva da história: idade, minutos (titular corre, reserva treina,
   a academia lapida), estrutura (simulador, academia do grupo), um chefe formador e a
   moral. Fica em x.devDono (somado por Chefe.hab) e não passa do potencial. */
MP.evoluir = function(){
  const p = Dono.p, rel = [];
  Dono.Div.ativas().forEach(div => {
    if(!div.C) return;
    const tp = Dono.Pessoal.chefeDe(div);
    const fChefe = tp && tp.esp === 'formador' ? 1.25 : 1;
    const acad = Dono.Eng && Dono.Eng.nivel ? Dono.Eng.nivel('academia') : 0;
    Dono.em(div, C => {
      const sim = (C.instal && C.instal.sim) || 0;
      C.pilotos.filter(x => x.papel !== 'fora').forEach(x => {
        const antes = Chefe.hab(x);
        const id = Chefe.idade(x);
        /* depois dos 31, o que foi treinado também se perde aos poucos */
        if(id >= 31 && x.devDono) x.devDono = Math.max(0, Math.round((x.devDono - .8) * 10) / 10);
        const fIdade = id <= 19 ? 1 : id <= 21 ? .9 : id <= 23 ? .72 : id <= 25 ? .48 : id <= 27 ? .22 : 0;
        if(fIdade > 0){
          const fPapel = { titular: 1, teste: .7, academia: .75, emprestado: .85 }[x.papel] || .5;
          const fEstr = 1 + sim * .08 + acad * .06;
          const fMoral = clamp((x.moral || 60) / 70, .6, 1.2);
          const g = Dono.rnd('dev|' + x.nome + '|' + p.ano);
          let ganho = 2.4 * fIdade * fPapel * fEstr * fChefe * fMoral + g.gauss() * .6;
          const teto = MP.potencial(x, div);
          ganho = clamp(ganho, 0, Math.max(0, teto - antes));
          x.devDono = Math.round(((x.devDono || 0) + ganho) * 10) / 10;
        }
        x._devAntes = antes;
        if(!x.histOvr || !x.histOvr.length) x.histOvr = [{ a: p.ano, o: antes }];
        rel.push({ div: div.id, nome: x.nome, de: antes, para: Chefe.hab(x) });
      });
    });
  });
  return rel;
};
/* depois do ano novo (a curva da história também andou): o quanto cada um mudou desde o fim
   da temporada, para o relatório de desenvolvimento e o gráfico da ficha */
MP.depoisDoAnoNovo = function(){
  const p = Dono.p, lista = [];
  Dono.Div.ativas().forEach(div => Dono.em(div, C => C.pilotos.filter(x => x.papel !== 'fora' && x._devAntes != null).forEach(x => {
    const de = x._devAntes, para = Chefe.hab(x);
    delete x._devAntes;
    x.histOvr = (x.histOvr || []).filter(h => h.a < p.ano).concat([{ a: p.ano, o: para }]).slice(-8);
    if(para !== de) lista.push({ div: div.id, nome: x.nome, cc: x.cc, idade: Chefe.idade(x), de, para, papel: x.papel });
  })));
  lista.sort((a, b) => (b.para - b.de) - (a.para - a.de));
  p.devUltimo = { ano: p.ano, lista, visto: false };
};

/* ═══ O OLHEIRO ═══ manda observar os pilotos de um país (ou do mundo) por três semanas: quem ele
   viu aparece com a nota e o potencial reais, com o talento escondido descoberto (às vezes para
   cima, às vezes para baixo). Um olheiro por divisão de cada vez. */
MP.custoOlheiro = function(div){ return Math.max(40000, Math.round(Dono.em(div, () => Chefe.M1 ? Chefe.M1(.12e6, Dono.p.ano) * Math.sqrt(Chefe.fatorCat()) : 120000) / 1000) * 1000); };
MP.observado = (div, nome) => !!(div && div.obs && div.obs[nome]);
MP.mandarOlheiro = function(divId, cc){
  const p = Dono.p, div = Dono.Div.porId(divId);
  if(!div) return { ok: false, t: '' };
  if(div.olh && div.olh.fim > agora()) return { ok: false, t: 'O olheiro ainda está viajando: volta em ' + Math.max(1, div.olh.fim - agora()) + ' semana(s).' };
  const custo = MP.custoOlheiro(div);
  if(div.C.caixa < custo) return { ok: false, t: 'A divisão não tem ' + Dono.Fin.fmt(custo) + ' para a viagem do olheiro.' };
  Dono.em(div, () => Chefe.lancar('staff', -custo));
  div.olh = { cc: cc || null, ini: agora(), fim: agora() + 3 };
  return { ok: true, t: 'O olheiro parte para observar ' + (cc ? 'os pilotos de ' + (Dono.UI && Dono.UI.pais ? Dono.UI.pais(cc) : cc) : 'os melhores pilotos do mercado') + '. Volta em três semanas (' + Dono.Fin.fmt(custo) + ').' };
};
MP.olheiroSemana = function(){
  const p = Dono.p;
  Dono.Div.ativas().forEach(div => {
    const o = div.olh;
    if(!o || o.pronto || o.fim > agora()) return;
    o.pronto = true;
    const L = MP.mercadoPilotos(div).filter(x => !o.cc || x.cc === o.cc);
    /* os que ele vê: os mais jovens e promissores primeiro, até seis */
    const nota = x => { const id = Chefe.idade(x), pt = MP.potencial(x, div, true); return pt + (id <= 21 ? 8 : id <= 24 ? 5 : id <= 27 ? 1 : -10); };
    const vistos = Dono.em(div, () => L.filter(x => !(div.obs && div.obs[x.nome])).sort((a, b) => nota(b) - nota(a)).slice(0, 6));
    div.obs = div.obs || {};
    vistos.forEach(x => { div.obs[x.nome] = p.ano; });
    const achado = Dono.em(div, () => vistos.map(x => ({ n: x.nome, d: MP.potencial(x, div) - MP.potencial(x, div, true), pot: MP.potencial(x, div) })).sort((a, b) => b.d - a.d)[0]);
    Dono.noticia('O olheiro da ' + div.nome + ' voltou: ' + vistos.length + ' pilotos observados' + (achado && achado.d >= 2 ? '. Destaque: ' + achado.n + ', potencial ' + achado.pot + ', acima do que se dizia' : '') + '.', 'g', { olheiro: div.id });
    o.relat = { vistos: vistos.map(x => x.nome), achado: achado && achado.d >= 2 ? achado.n : null };
  });
  /* a observação vale para a temporada em que foi feita e a seguinte */
  Dono.Div.ativas().forEach(div => { if(div.obs) Object.keys(div.obs).forEach(n => { if(div.obs[n] < p.ano - 1) delete div.obs[n]; }); });
};

/* ═══ OS CONTRATOS DOS PILOTOS ═══ em outubro, cada contrato que acaba no fim do ano vira uma
   decisão (sem resposta, a casa renova quem é titular ou jovem). "Deixar sair" libera no inverno. */
MP.renovacoesPilotos = function(){
  const p = Dono.p;
  if(p.fase !== 'temporada' || Dono.mesDaSemana(p.ano, p.sem) < 10) return;
  /* com a mesa cheia, a decisão espera a semana seguinte */
  Dono.Div.ativas().forEach(div => Dono.em(div, C => {
   let vagas = MP.vagasTitular(div, C);
   C.pilotos.filter(x => x.papel !== 'fora' && x.ate === p.ano && x._renovAno !== p.ano).sort((a, b) => Chefe.hab(b) - Chefe.hab(a)).forEach(x => {
    const h = Chefe.hab(x), id = Chefe.idade(x);
    /* o carro já prometido num pré-contrato não se promete de novo: o padrão vira a saída */
    const semVaga = x.papel === 'titular' && vagas <= 0;
    if(x.papel === 'titular') vagas--;
    const novo = semVaga ? (div.pre || []).filter(y => y.papel === 'titular').map(y => y.nome)[0] : null;
    const pede = Math.round(Math.max((x.sal || 0) * 1.08, Chefe.MP ? Chefe.MP(.05e6) : 0) / 1000) * 1000;
    const fica = (x.papel === 'titular' || id <= 23) && !semVaga;
    const aberta = Dono.Eventos.abrir({ tipo: 'renovaPiloto', ref: div.id + '|' + x.nome, urgente: x.papel === 'titular', titulo: 'Vence o contrato de ' + x.nome + ' (' + p.ano + ')',
      txt: x.nome + ' (' + ({ titular: 'titular', teste: 'reserva', academia: 'academia' }[x.papel] || x.papel) + ' da ' + div.nome + ', ' + id + ' anos, nota ' + h + ') termina o contrato em dezembro e pede ' + Dono.Fin.fmt(pede) + ' por ano para ficar mais dois anos.' + (semVaga ? (novo ? ' O carro dele em ' + (p.ano + 1) + ' já foi prometido a ' + novo + '.' : ' Os dois carros de ' + (p.ano + 1) + ' já têm dono.') : ''),
      ops: fica ? [{ k: 'sair', t: 'Deixar sair' }, { k: 'renovar', t: 'Renovar por dois anos' }] : [{ k: 'renovar', t: 'Renovar por dois anos' }, { k: 'sair', t: 'Deixar sair' }],
      dados: { div: div.id, nome: x.nome, pede }, semanas: 6 });
    if(aberta) x._renovAno = p.ano;
   });
  }));
};
/* quantos carros de titular do ano que vem ainda não têm dono (contratos longos e pré-contratos contam) */
MP.vagasTitular = (div, C) => 2 - C.pilotos.filter(y => y.papel === 'titular' && !y._sair && y.ate > Dono.p.ano).length - (div.pre || []).filter(y => y.papel === 'titular').length;
Dono.Eventos.TIPOS.renovaPiloto = {
  resolver(e, k){
    const div = Dono.Div.porId(e.dados.div);
    if(!div || !div.C) return '';
    return Dono.em(div, C => {
      const x = C.pilotos.find(y => y.nome === e.dados.nome && y.papel !== 'fora');
      if(!x) return e.dados.nome + ' já não está na equipe.';
      if(k === 'renovar' && x.papel === 'titular' && x.ate <= Dono.p.ano && MP.vagasTitular(div, C) <= 0){ x._sair = true; return x.nome + ' não renova: os dois carros de titular da ' + div.nome + ' já têm dono no ano que vem.'; }
      if(k === 'renovar'){ x.ate = Math.max(x.ate, Dono.p.ano + 2); x.sal = e.dados.pede; delete x.venceu; x._sair = false; Chefe.mexerMoral && Chefe.mexerMoral(x, 6, 'contrato renovado'); Dono.noticia(x.nome + ' renova com a ' + div.nome + ' até ' + x.ate + '.', 'g'); return x.nome + ' renova até ' + x.ate + '.'; }
      x._sair = true;
      return x.nome + ' sai da ' + div.nome + ' no fim do contrato.';
    });
  }
};
/* no inverno: quem o dono deixou sair vai embora (o contrato acabou, não há rescisão) */
MP.liberarSaidas = function(){
  Dono.Div.ativas().forEach(div => Dono.em(div, C => C.pilotos.filter(x => x._sair && x.papel !== 'fora').forEach(x => {
    try { Chefe.dispensar(x); } catch(e){ x.papel = 'fora'; }
    Dono.noticia(x.nome + ' deixa a ' + div.nome + ' com o fim do contrato.', '');
  })));
};

/* ═══ VENDER PILOTOS ═══ quem a casa formou e cresceu atrai equipes maiores: uma proposta de
   transferência chega (no máximo uma por divisão por mês). Vender põe o dinheiro no caixa da
   divisão e abre a vaga; segurar um piloto que queria ir pesa na moral dele. */
MP.valorPiloto = function(x, div){
  return Dono.em(div, C => {
    const h = Chefe.hab(x), id = Chefe.idade(x), anos = Math.max(1, (x.ate || Dono.p.ano) - Dono.p.ano + 1);
    const pot = MP.potencial(x, div);
    const base = (Chefe.MP ? Chefe.MP(.35e6) : .35e6) * Math.exp((h - 70) / 7.5);
    const fJovem = id <= 21 ? 1.7 : id <= 24 ? 1.35 : id <= 28 ? 1 : .6;
    const cheio = base * fJovem * (1 + Math.max(0, pot - h) / 25) * (.7 + anos * .25);
    /* ninguém vende um piloto por menos do que ele custaria num ano de salário de mercado */
    const sal = Chefe.salarioPedido ? Chefe.salarioPedido(x, Dono.p.ano) || 0 : 0;
    return Math.round(Math.max(cheio, sal * (id <= 28 ? 1.25 : .7)) / 1000) * 1000;
  });
};
MP.propostasPilotos = function(){
  const p = Dono.p;
  if(p.fase !== 'temporada') return;
  const mes = Dono.mesDaSemana(p.ano, p.sem);
  Dono.Div.ativas().forEach(div => {
    if(!div.C || (div.mpVenda && div.mpVenda === p.ano * 12 + mes)) return;
    const g = Dono.rnd('venda|' + div.id + '|' + p.ano + '|' + mes);
    if(!g.chance(.3)) return;
    const cands = Dono.em(div, C => C.pilotos.filter(x => x.papel !== 'fora' && Chefe.idade(x) <= 27 && (x.devDono || 0) >= 2 && !Dono.Eventos.pendente('vendaPiloto', div.id + '|' + x.nome)));
    if(!cands.length) return;
    const x = g.pick(cands);
    const org = Dono.Mercado && Dono.Mercado.orgAleatoria ? Dono.Mercado.orgAleatoria(g) : null;
    const quem = org ? org.nome : 'Uma equipe maior';
    const valor = Math.round(MP.valorPiloto(x, div) * (.85 + g.f() * .5) / 1000) * 1000;
    div.mpVenda = p.ano * 12 + mes;
    Dono.Eventos.abrir({ tipo: 'vendaPiloto', ref: div.id + '|' + x.nome, titulo: quem + ' quer ' + x.nome,
      txt: quem + ' oferece ' + Dono.Fin.fmt(valor) + ' pela transferência de ' + x.nome + ' (' + Dono.em(div, () => Chefe.idade(x)) + ' anos, nota ' + Dono.em(div, () => Chefe.hab(x)) + ', formado na ' + div.nome + '). O dinheiro entra no caixa da divisão e a vaga fica aberta' + (x.papel === 'titular' ? (Dono.em(div, C => MP.herdeiro(C)) ? ': o reserva assume o carro.' : ': sem reserva pronto, um piloto de aluguel corre no lugar dele.') : '.'),
      ops: [{ k: 'vender', t: 'Vender por ' + Dono.Fin.fmt(valor) }, { k: 'contra', t: 'Pedir 30% a mais' }, { k: 'segurar', t: 'Segurar o piloto' }], dados: { div: div.id, nome: x.nome, valor, quem }, semanas: 3 });
  });
};
Dono.Eventos.TIPOS.vendaPiloto = {
  resolver(e, k){
    const div = Dono.Div.porId(e.dados.div);
    if(!div || !div.C) return '';
    return Dono.em(div, C => {
      const x = C.pilotos.find(y => y.nome === e.dados.nome && y.papel !== 'fora');
      if(!x) return e.dados.nome + ' já não está na equipe.';
      let valor = e.dados.valor;
      if(k === 'contra'){
        /* a contraproposta: metade das vezes eles pagam, metade desistem */
        if(Dono.sorte('vendaC|' + e.id) < .5) return e.dados.quem + ' desistiu: achou caro demais.';
        valor = Math.round(valor * 1.3 / 1000) * 1000; k = 'vender';
      }
      if(k === 'vender'){
        const tit = x.papel === 'titular', carro = x.carro;
        x.multaZero = true;
        const sal = x.sal; x.sal = 0; x.ate = Dono.p.ano - 1;
        try { Chefe.dispensar(x); } catch(err){ x.papel = 'fora'; }
        x.sal = sal;
        Dono.Fin.naDivisao(div, 'transferencias', valor, 'Venda de ' + x.nome);
        const volta = MP.mantendoGrid(C);
        /* o reserva mais bem cotado (e com superlicença, onde ela existe) assume o carro */
        if(tit){ const r = MP.herdeiro(C); if(r){ r.papel = 'titular'; r.carro = carro; } volta(); }
        Dono.noticia(x.nome + ' é vendido à ' + e.dados.quem + ' por ' + Dono.Fin.fmt(valor) + '. Formado na ' + div.nome + '.', 'g');
        return x.nome + ' vendido por ' + Dono.Fin.fmt(valor) + '.';
      }
      if(Chefe.mexerMoral) Chefe.mexerMoral(x, -8, 'transferência barrada');
      return x.nome + ' fica, contrariado: queria a ' + e.dados.quem + '.';
    });
  }
};

/* com o fim de semana parado, o grid já saiu: quem troca de piloto larga do lugar que o carro conquistou */
MP.mantendoGrid = function(C){
  const sea = C.temporada, qs = sea && sea.qs;
  if(!qs || qs.rd !== sea.round || !qs.grid) return () => {};
  const antes = {}; sea.field.filter(f => f.teamId === 'EU' && f.ativo).forEach(f => { antes[f.carro] = f.id; });
  return () => {
    try {
      Chefe.escalar(sea);
      sea.field.filter(f => f.teamId === 'EU' && f.ativo).forEach(f => {
        const a = antes[f.carro]; if(!a || a === f.id) return;
        ['grid', 'fora'].forEach(k => { if(qs[k] && qs[k][a] != null && qs[k][f.id] == null){ qs[k][f.id] = qs[k][a]; delete qs[k][a]; } });
        ['vivos', 'inscritos', 'isentos'].forEach(k => { if(Array.isArray(qs[k])) qs[k] = qs[k].map(id => id === a ? f.id : id); });
      });
    } catch(e){ console.error(e); }
  };
};
/* quem herda um carro que ficou vago de repente */
MP.herdeiro = C => C.pilotos.filter(y => y.papel === 'teste' && !(y.lesao > 0) && (!Chefe.superlicenca || Chefe.superlicenca(y).ok)).sort((a, b) => Chefe.hab(b) - Chefe.hab(a))[0] || null;

/* ═══ A JANELA DE INVERNO ═══ na primeira semana do inverno, o avanço para: renovações, saídas,
   pré-contratos chegando e o mercado aberto até a semana 9 */
MP.janela = function(){
  const p = Dono.p;
  if(p.fase !== 'inverno' || !Dono.Div.ativas().length) return;
  /* elenco fechado: o lembrete da janela perdeu a razão de estar na mesa */
  const cheio = Dono.Div.ativas().every(d => Dono.em(d, C => !Chefe.pendencias().length && !C.pilotos.some(x => x.venceu && x.papel !== 'fora')));
  if(cheio) Dono.Eventos.abertos().filter(e => e.tipo === 'janela').forEach(e => { e.status = 'resolvido'; e.resultado = ''; });
  if(p.mpJanela === p.ano) return;
  p.mpJanela = p.ano;
  if(cheio){ Dono.noticia('A janela de inverno está aberta até a semana 9. O elenco já está completo.', ''); return; }
  const vencidos = [];
  Dono.Div.ativas().forEach(d => Dono.em(d, C => C.pilotos.forEach(x => { if(x.venceu && x.papel !== 'fora') vencidos.push(x.nome); })));
  const favs = Object.keys(p.favs || {}), livres = [];
  if(favs.length) Dono.Div.ativas().forEach(d => { try { MP.mercadoPilotos(d).forEach(x => { if(MP.favorito(x.nome) && livres.indexOf(x.nome) < 0 && x.orig === 'livre') livres.push(x.nome); }); } catch(e){} });
  Dono.Eventos.abrir({ tipo: 'janela', ref: String(p.ano), urgente: true, titulo: 'Janela de inverno ' + p.ano + ' aberta',
    txt: 'O mercado de pilotos e de profissionais está aberto até a semana 9. ' + (vencidos.length ? 'Contratos vencidos para decidir: ' + vencidos.slice(0, 4).join(', ') + '. ' : '') + (livres.length ? 'Dos seus favoritos, estão sem equipe: ' + livres.slice(0, 4).join(', ') + '. ' : '') + 'Sem decisão, o chefe resolve o elenco na semana 6.',
    ops: [{ k: 'ok', t: 'Abrir o mercado de pilotos' }], dados: {}, semanas: 5 });
};
Dono.Eventos.TIPOS.janela = { resolver(e, k){ if(k === 'ok' && !e.automatico && Dono.UI && Dono.UI.ir && typeof document !== 'undefined' && !Dono.UI._semIr) setTimeout(() => { try { Dono.UI.ir('pilotos', { v: 'mercado' }); } catch(x){} }, 0); return 'A janela de inverno vai até a semana 9.'; } };

/* ═══ O TREINO LIVRE DO JOVEM ═══ uma escolha de cada fim de semana: o reserva (ou o melhor da
   academia) roda no primeiro treino livre. Ele evolui um pouco (até o potencial); o titular que
   cede o carro fica menos contente. Vale só para aquele fim de semana. */
MP.jovemTL1 = function(div){
  if(!div || !div.C) return null;
  return Dono.em(div, C => C.pilotos.filter(x => (x.papel === 'teste' || x.papel === 'academia') && Chefe.idade(x) <= 25 && !(x.lesao > 0))
    .sort((a, b) => (a.papel === 'teste' ? 0 : 1) - (b.papel === 'teste' ? 0 : 1) || MP.potencial(b, div) - MP.potencial(a, div))[0] || null);
};
/* quem correu no lugar de um titular machucado: aparece no resultado e vira notícia uma vez por lesão */
MP.contarSubstituto = function(div, r){
  const sub = (r.nossos || []).filter(x => x.lugar);
  if(!sub.length){ div.subst = null; return; }
  const ch = sub.map(x => x.nome + '>' + x.lugar).join('|');
  if(div.subst === ch) return;
  div.subst = ch;
  sub.forEach(x => Dono.noticia(x.nome + ' corre no lugar de ' + x.lugar + ' na ' + div.nome + '.', '', { div: div.id }));
};
MP.aplicarTL1 = function(div, r){
  if(!div.fdsJovem) return;
  div.fdsJovem = false;
  const j = MP.jovemTL1(div);
  if(!j) return;
  Dono.em(div, C => {
    const id = Chefe.idade(j), h = Chefe.hab(j), teto = MP.potencial(j, div);
    const ganho = clamp(.4 * (id <= 21 ? 1 : id <= 23 ? .8 : .55), 0, Math.max(0, teto - h));
    j.devDono = Math.round(((j.devDono || 0) + ganho) * 10) / 10;
    const tit = Chefe.titulares().slice().sort((a, b) => Chefe.hab(a) - Chefe.hab(b))[0];
    if(tit && Chefe.mexerMoral) Chefe.mexerMoral(tit, -2, 'cedeu o treino livre');
    const g1 = Math.round(ganho * 10) / 10;
    if(r) r.tl1 = { nome: j.nome, ganho: g1, cedeu: tit ? tit.nome : null };
  });
};

/* ═══ OS AVISOS ═══ antes do problema virar crise: piloto desmotivado e divisão sem um mês de caixa
   (uma vez por trimestre cada um) */
/* a academia sobe para a reserva; o reserva toma a vaga do titular com contrato vencido ou do mais fraco */
MP.promoverPiloto = function(d, pid){
  if(!d || !d.C) return '';
  return Dono.em(d, C => {
    const x = C.pilotos.find(y => y.id === pid); if(!x) return '';
    if(x.papel === 'academia'){ x.papel = 'teste'; x.sal = Math.max(x.sal || 0, Chefe.MP(.15e6)); Chefe.mexerMoral(x, 8, 'subiu da academia'); return x.nome + ' sobe da academia para piloto reserva.'; }
    if(x.papel !== 'teste') return '';
    const sl = Chefe.superlicenca ? Chefe.superlicenca(x) : { ok: true };
    if(!sl.ok) return x.nome + ' não tem superlicença (' + sl.total + ' de 40 pontos).';
    const tit = Chefe.titulares();
    const volta = MP.mantendoGrid(C);
    if(tit.length >= 2){ const sai = tit.find(y => y.venceu) || tit.slice().sort((a, b) => Chefe.hab(a) - Chefe.hab(b))[0]; x.carro = sai.carro; sai.papel = 'teste'; sai.carro = 9; sai._pediuAno = Dono.p.ano; if(C.n1 === sai.id) C.n1 = null; Chefe.mexerMoral(sai, -12, 'rebaixado a reserva'); }
    else { const usados = tit.map(y => y.carro); x.carro = usados.indexOf(0) < 0 ? 0 : 1; }
    x.papel = 'titular'; Chefe.mexerMoral(x, 10, 'promovido a titular'); volta();
    return x.nome + ' é titular da ' + d.nome + '.';
  });
};
/* o reserva que alcançou o titular bate à porta do dono, uma vez por temporada */
MP.reservaPede = function(div){
  Dono.em(div, C => {
    const tit = Chefe.titulares().filter(x => !(x.lesao > 0)); if(tit.length < 2) return;
    const pior = tit.slice().sort((a, b) => Chefe.hab(a) - Chefe.hab(b))[0];
    const x = C.pilotos.filter(y => y.papel === 'teste' && Chefe.idade(y) <= 27 && !(y.lesao > 0) && y._pediuAno !== Dono.p.ano && Chefe.hab(y) > Chefe.hab(pior)).sort((a, b) => Chefe.hab(b) - Chefe.hab(a))[0];
    if(!x || (Chefe.superlicenca && !Chefe.superlicenca(x).ok)) return;
    const e = Dono.Eventos.abrir({ tipo: 'vagaTitular', ref: x.id, titulo: x.nome + ' quer a vaga de titular', dados: { div: div.id, pid: x.id }, semanas: 4,
      txt: x.nome + ' (nota ' + Math.min(99, Chefe.hab(x)) + ') já rende mais do que ' + pior.nome + ' (nota ' + Math.min(99, Chefe.hab(pior)) + ') na ' + div.nome + ' e pede o carro. Quem perde a vaga vai para a reserva, contrariado.',
      ops: [{ k: 'promover', t: 'Dar o carro a ' + x.nome }, { k: 'manter', t: 'Manter ' + pior.nome }] });
    if(e) x._pediuAno = Dono.p.ano;
  });
};
Dono.Eventos.TIPOS.vagaTitular = { resolver(e, k){
  const div = Dono.Div.porId(e.dados.div);
  if(!div || !div.C) return '';
  if(k === 'promover') return MP.promoverPiloto(div, e.dados.pid);
  return Dono.em(div, C => { const x = C.pilotos.find(y => y.id === e.dados.pid); if(!x || x.papel !== 'teste') return ''; Chefe.mexerMoral(x, -5, 'pediu a vaga e ouviu um não'); return x.nome + ' segue na reserva, contrariado.'; });
} };
MP.avisos = function(){
  const p = Dono.p;
  if(p.fase === 'balanco') return;
  const tri = p.ano * 4 + Math.floor((p.sem - 1) / 13);
  Dono.Div.ativas().forEach(div => {
    if(!div.C) return;
    if(p.sem >= 14 && p.sem <= 44) MP.reservaPede(div);
    div.avisos = div.avisos || {};
    Dono.em(div, C => C.pilotos.filter(x => x.papel === 'titular' && x.moral != null && x.moral < 35).forEach(x => {
      if(div.avisos['m' + x.id] === tri) return;
      div.avisos['m' + x.id] = tri;
      Dono.noticia('A moral de ' + x.nome + ' caiu para ' + Math.round(x.moral) + ': um piloto assim rende menos e pensa em sair da ' + div.nome + '.', 'rd');
    }));
    /* o caixa baixo virou decisão do dono (decisoes.js) */
    Object.keys(div.avisos).forEach(k => { if(div.avisos[k] < tri) delete div.avisos[k]; });
  });
};

/* ═══ OS GANCHOS ═══ */
MP.ligar = function(){
  if(MP._ligado || typeof Chefe === 'undefined' || !Dono.Jogo) return;
  MP._ligado = true;
  /* a evolução do dono entra na conta de todo mundo que olha para o piloto */
  const hab0 = Chefe.hab;
  Chefe.hab = function(x, ano){
    const v = hab0.call(Chefe, x, ano);
    /* o ganho nunca leva a nota acima do potencial, mesmo quando a curva dele continua subindo */
    return x && x.devDono ? clamp(Math.max(v, Math.min(Math.round(v + x.devDono), x.potFix || 99)), 30, 99) : v;
  };
  /* dispensar um piloto paga a multa numa conta própria: não é a folha do mês */
  const disp0 = Chefe.dispensar;
  Chefe.dispensar = function(x){ const F = Dono.Fin; F._conta = 'rescisoes'; F._desc = 'Rescisão de ' + ((x && x.nome) || ''); try { return disp0.apply(Chefe, arguments); } finally { F._conta = null; F._desc = null; } };
  const J = Dono.Jogo;
  const semana0 = J.semana;
  J.semana = function(){
    const r = semana0.apply(J, arguments);
    try { if(Dono.p && !Dono.p.fim){ MP.garantir(); MP.olheiroSemana(); MP.renovacoesPilotos(); MP.propostasPilotos(); MP.janela(); MP.avisos(); } } catch(e){ console.error(e); }
    return r;
  };
  /* o chefe resolve o inverno sozinho (com autonomia): o que ele fez vira notícia */
  if(Dono.Div && Dono.Div.inverno && !Dono.Div._mpInv){
    const inv0 = Dono.Div.inverno;
    Dono.Div.inverno = function(d){
      const r = inv0.apply(Dono.Div, arguments);
      try { if(r && r.feito && r.log && r.log.length && !MP._manual) Dono.noticia('O chefe da ' + d.nome + ' resolveu o inverno: ' + r.log.slice(0, 4).join(' '), ''); } catch(e){}
      return r;
    };
    Dono.Div._mpInv = true;
  }
  if(Dono.Div && Dono.Div.correr && !Dono.Div._mpTL){
    const correr0 = Dono.Div.correr;
    Dono.Div.correr = function(d){
      const r = correr0.apply(Dono.Div, arguments);
      try { if(r && d){ MP.aplicarTL1(d, r); MP.contarSubstituto(d, r); } } catch(e){ console.error(e); }
      return r;
    };
    Dono.Div._mpTL = true;
  }
  const ano0 = J.novoAno;
  J.novoAno = function(){
    let rel = null;
    const de = Dono.p && Dono.p.ano;
    try { if(Dono.p && !Dono.p.fim && Dono.p.fase === 'balanco') rel = MP.evoluir(); } catch(e){ console.error(e); }
    const r = ano0.apply(J, arguments);
    try { if(Dono.p && Dono.p.ano !== de){ MP.depoisDoAnoNovo(); MP.liberarSaidas(); MP.cumprirPre(); /* o ponto de restauração do ano guarda também o que mudou aqui */ if(!Dono.p.fim) Dono.salvar({ restauracao: true }); } } catch(e){ console.error(e); }
    return r;
  };
};
const ligar0 = Dono.Jogo && Dono.Jogo.ligar;
if(ligar0){ Dono.Jogo.ligar = function(){ const r = ligar0.apply(Dono.Jogo, arguments); MP.ligar(); return r; }; }

})();
