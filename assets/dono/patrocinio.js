/* ═══ MODO PROPRIETÁRIO · patrocínio ═══
   O mercado comercial com marcas reais (dados/dono-marcas.js). O que é fato
   e o que é jogo fica separado: a marca, o país, o setor e o histórico vêm
   do banco; o interesse, o valor, as metas e a satisfação são simulação.

   Disponibilidade no tempo: uma marca só aparece depois de fundada e antes
   de deixar de existir; tabaco só entre 1968 e 2006 (a proibição europeia);
   e, até o último ano documentado da história, uma marca que a história põe
   como patrocinadora de outra equipe naquela série está comprometida com
   ela. Se a equipe da história é a sua (você comprou a equipe), a marca é
   uma parceira histórica e se interessa mais.

   A origem da organização pesa na afinidade, sem ser barreira: uma equipe
   brasileira recebe mais propostas brasileiras, mas negocia com qualquer
   uma. O espaço no carro tem preço: o principal vale mais que o bico. */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const Pat = Dono.Patro = {};

/* ── os espaços de publicidade ──
   share: a fração do valor comercial de um carro que o espaço representa (do jogo) */
Pat.ESPACOS = {
  principal: { n: 'Patrocinador principal', share: .38, carro: true },
  lateral:   { n: 'Laterais', share: .14, carro: true },
  asa_tras:  { n: 'Asa traseira', share: .12, carro: true },
  asa_diant: { n: 'Asa dianteira', share: .07, carro: true },
  bico:      { n: 'Bico', share: .07, carro: true },
  cockpit:   { n: 'Cockpit', share: .05, carro: true },
  macacao:   { n: 'Macacão dos pilotos', share: .06 },
  capacete:  { n: 'Capacetes', share: .04 },
  uniforme:  { n: 'Uniformes da equipe', share: .03 },
  transporte:{ n: 'Caminhões e motorhome', share: .02 },
  tecnico:   { n: 'Parceiro técnico', share: .02 }
};
/* nos carros de teto (NASCAR, Stock Car, DTM) os espaços têm outro nome */
Pat.NOME_TETO = { principal: 'Capô e laterais', lateral: 'Portas', asa_tras: 'Aerofólio traseiro', asa_diant: 'Para-choque', bico: 'Teto', cockpit: 'Para-brisa' };
/* "Ter um piloto brasileiro no carro": o gentílico do jogo, no masculino */
/* o texto da meta de posição sai do mesmo número que o fim do ano confere */
Pat.metaPos = v => v === 1 ? 'Ser campeã entre as equipes' : 'Terminar entre os ' + v + ' primeiros entre as equipes';
Pat.metaPiloto = function(cc){
  const g = typeof GENTILICOS !== 'undefined' && GENTILICOS[cc];
  const adj = g ? String(g).split('/')[0] : null;
  return adj ? 'Ter um piloto ' + adj + ' no carro' : 'Ter um piloto do país da marca no carro';
};
/* o nome de cada categoria de produto, para a tela (a chave é interna) */
Pat.CAT_NOMES = {
  combustivel: 'Combustível', lubrificante: 'Lubrificante', banco: 'Banco', pagamento: 'Meios de pagamento', investimento: 'Investimentos', seguro: 'Seguros',
  cerveja: 'Cerveja', destilado: 'Destilados', refrigerante: 'Refrigerante', isotonico: 'Isotônico', energetico: 'Energético', cafe: 'Café', fastfood: 'Fast-food',
  telecom: 'Telecomunicações', companhia_aerea: 'Companhia aérea', montadora: 'Montadora', pneu: 'Pneus', relogio: 'Relógios', artigos_esportivos: 'Artigos esportivos',
  vestuario: 'Vestuário', hardware: 'Computadores e equipamentos', semicondutor: 'Semicondutores', nuvem: 'Computação em nuvem', software: 'Software', tabaco: 'Tabaco',
  cripto: 'Criptomoedas', logistica: 'Logística', equipamento_piloto: 'Equipamento de piloto', capacete: 'Capacetes', ecommerce: 'Comércio eletrônico', varejo: 'Varejo',
  aluguel_carros: 'Aluguel de carros', aeronautica: 'Aeronáutica', eletromecanica: 'Eletromecânica', siderurgia: 'Siderurgia', mineracao: 'Mineração', calcados: 'Calçados',
  delivery: 'Entrega de comida', utensilios: 'Utensílios', eletronicos: 'Eletrônicos', carrocerias: 'Carrocerias', autopecas: 'Autopeças', baterias: 'Baterias', freios: 'Freios',
  servicos_ti: 'Serviços de tecnologia', papel: 'Papel e celulose', cosmetico: 'Cosméticos', alimento: 'Alimentos', acucar_etanol: 'Açúcar e etanol', eletricidade: 'Energia elétrica',
  construcao: 'Construção', companhia: 'Companhia', aditivo: 'Aditivos', internet: 'Internet', redes: 'Redes', quimica: 'Química', ferramentas: 'Ferramentas', conglomerado: 'Conglomerado',
  higiene: 'Higiene', laticinio: 'Laticínios', espumante: 'Espumante', motores: 'Motores', salgadinho: 'Salgadinhos', biscoito: 'Biscoitos', cereal: 'Cereais', doce: 'Doces',
  hotelaria: 'Hotelaria', turismo: 'Turismo', brinquedo: 'Brinquedos'
};
Pat.nomeCat = k => Pat.CAT_NOMES[k] || String(k).replace(/_/g, ' ');
Pat.nomeEspaco = (k, sk) => (['nascar', 'stock', 'dtm'].indexOf(sk) >= 0 && Pat.NOME_TETO[k]) || Pat.ESPACOS[k].n;

/* ── o perfil comercial (simulação) ── */
Pat.PERFIS = {
  global:     { n: 'Global', exig: 58, afin: .25, gosta: 'exposicao', d: 'Quer exposição mundial: categoria grande, televisão, muitos países.' },
  premium:    { n: 'Luxo', exig: 72, afin: .3, gosta: 'vencedora', d: 'Só se associa a quem vence ou tem prestígio. Paga bem e cobra imagem.' },
  tecnico:    { n: 'Tecnologia', exig: 52, afin: .3, gosta: 'inovacao', d: 'Valoriza engenharia e inovação. Gosta de equipes com estrutura técnica.' },
  massa:      { n: 'Consumo', exig: 45, afin: .55, gosta: 'popular', d: 'Quer torcida e alcance popular. Mede a popularidade da equipe.' },
  regional:   { n: 'Regional', exig: 22, afin: 1, gosta: 'local', d: 'Quer o mercado de casa. Aceita equipe pequena se ela for do país.' },
  emergente:  { n: 'Em crescimento', exig: 30, afin: .4, gosta: 'emergente', d: 'Empresa nova ou ousada: aposta em quem está subindo. Paga bem, mas o risco de rompimento é maior.' },
  industrial: { n: 'Industrial', exig: 38, afin: .6, gosta: 'estabilidade', d: 'Negócio entre empresas. Paga menos, mas fica muitos anos se a relação for boa.' }
};
/* o bolso anual para o automobilismo, por porte (valores de 2020, do jogo) */
Pat.PODER = [0, .6e6, 3.5e6, 14e6, 45e6, 130e6];

/* ── as marcas, lidas do banco ── */
Pat.marcas = function(){
  if(Pat._m) return Pat._m;
  const D = window.DONO_MARCAS;
  if(!D) return [];
  Pat._m = D.marcas.map(a => ({ id: a[0], nome: a[1], cc: a[2], setor: a[3], cat: a[4], desde: Pat.DESDE[a[0]] || a[5], ate: a[6], porte: a[7], perfil: a[8],
    mercados: a[9] || [], hist: (a[10] || []).map(h => ({ de: h[0], ate: h[1], sk: h[2], com: h[3], tipo: h[4], fimIncerto: h[5] === '?' })), w: a[11], conf: a[12] }));
  /* marcas que mudaram de nome: o nome é o da época da campanha */
  Pat._m.forEach(m => { const L = Pat.NOMES_EPOCA[m.id]; if(!L) return; const atual = m.nome;
    Object.defineProperty(m, 'nome', { enumerable: true, configurable: true, get(){ const ano = Dono.p ? Dono.p.ano : 9999; const x = L.find(([a, b]) => (a == null || ano >= a) && (b == null || ano <= b)); return x ? x[2] : atual; } }); });
  Pat._idx = {}; Pat._m.forEach(m => Pat._idx[m.id] = m);
  return Pat._m;
};
/* [de, até, nome]: o nome que a marca usava naqueles anos */
Pat.NOMES_EPOCA = { vibra: [[null, 2020, 'BR Distribuidora']], pagbank: [[null, 2018, 'PagSeguro']], cielo: [[null, 2009, 'Visanet']], eni: [[null, 2009, 'Agip']], equinor: [[null, 2017, 'Statoil']], btg: [[null, 2008, 'Pactual']], lg: [[null, 1994, 'GoldStar']],
  denso: [[null, 1995, 'Nippondenso']], tagheuer: [[null, 1984, 'Heuer']], visa: [[null, 1975, 'BankAmericard']], bt: [[null, 1990, 'British Telecom']], fedex: [[null, 1993, 'Federal Express']],
  hp: [[null, 1998, 'Hewlett-Packard']], total: [[null, 2020, 'Total']], lenovo: [[null, 2002, 'Legend']] };
/* quando a marca passou a existir para patrocinar (o serviço no ar, não a fundação da empresa) */
Pat.DESDE = { spotify: 2008 };
Pat.marca = id => { Pat.marcas(); return Pat._idx[id] || null; };
Pat.setores = () => (window.DONO_MARCAS || {}).setores || {};
Pat.url = m => /^https?:/.test(m.w || '') ? m.w : 'https://en.wikipedia.org/wiki/' + m.w;
/* o histórico em texto: anos, com quem e o quê (fim não confirmado aparece como tal) */
Pat.txtHist = h => h.de + (h.ate === h.de ? '' : '–' + (h.ate == null ? 'hoje' : h.ate + (h.fimIncerto ? ' (fim não confirmado)' : ''))) + ' · ' + h.com + ' · ' + h.tipo;

/* o envolvimento da história é com uma equipe (bloqueia) ou com a categoria (não bloqueia, só aproxima)? */
Pat.ehDaCategoria = h => /campeonato|prova|oficial|fornecedora|parceira global|parceira de log|Series|Cup|Fórmula 1$|IndyCar$|NASCAR$|DTM$|Le Mans|relógio oficial|combustível oficial|vencedora/i.test(h.tipo + ' ' + h.com);
/* existe no ano, e o setor era permitido */
Pat.existe = function(m, ano){
  if(m.desde != null && ano < m.desde) return false;
  if(m.ate != null && ano > m.ate) return false;
  if(m.setor === 'tabaco' && (ano < 1968 || ano > 2006)) return false;
  return true;
};
/* o compromisso da história naquele ano e naquela série: com quem a marca estava */
Pat.compromisso = function(m, ano, sk){
  if(ano > Engine.HORIZONTE) return null;
  return m.hist.find(h => h.sk === sk && ano >= h.de && ano <= (h.ate == null ? Engine.HORIZONTE : h.ate) && !Pat.ehDaCategoria(h)) || null;
};
/* a marca, disponível para esta divisão neste ano? motivo quando não */
Pat.situacao = function(m, div){
  const p = Dono.p, ano = p.ano;
  if(!Pat.existe(m, ano)) return { ok: false, motivo: m.desde != null && ano < m.desde ? 'Ainda não existe (fundada em ' + m.desde + ').' : m.setor === 'tabaco' ? 'Publicidade de cigarro proibida nesta época.' : 'Não existe mais.' };
  if(div){
    const c = Pat.compromisso(m, ano, div.sk);
    if(c && !(div.real && c.com && Pat.mesmaEquipe(c.com, div.real))) return { ok: false, motivo: 'Na história, estava com a ' + c.com + ' neste ano.', hist: c };
    if(c) return { ok: true, historica: c };
  }
  /* depois da história: uma rival gerida pela IA pode ter fechado com ela */
  const rival = p.mercado && p.mercado.marcas && p.mercado.marcas[m.id];
  if(rival && rival.ate >= ano && (!div || rival.sk === div.sk)) return { ok: false, motivo: 'Fechou com a ' + rival.eq + ' até ' + rival.ate + ' (simulação).' };
  const ativo = p.contratos.find(c => c.tipo === 'patro' && c.status === 'ativo' && c.marca === m.id);
  if(ativo) return { ok: false, motivo: 'Já patrocina a ' + (Dono.Div.porId(ativo.div) || {}).nome + '.', nosso: ativo };
  return { ok: true };
};
Pat.mesmaEquipe = (a, b) => { const n = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); const x = n(a), y = n(b); return !!x && !!y && (x === y || x.indexOf(y) >= 0 || y.indexOf(x) >= 0); };

/* ── a exclusividade ── a regra de cada categoria pode ser desligada pelo dono */
Pat.regras = function(){
  const p = Dono.p, base = (window.DONO_MARCAS || {}).conflitos || {};
  const off = (p && p.config && p.config.semConflito) || {};
  const r = {};
  Object.keys(base).forEach(k => { if(!off[k]) r[k] = base[k]; });
  return r;
};
Pat.conflito = function(m, div){
  const p = Dono.p;
  const r = Pat.regras()[m.cat];
  if(!r) return null;
  return p.contratos.find(c => c.tipo === 'patro' && c.status === 'ativo' && c.div === (div ? div.id : null) && c.marca !== m.id && r.indexOf((Pat.marca(c.marca) || {}).cat) >= 0) || null;
};
/* os espaços que o carro desta divisão tem (antes de 1968 um monoposto não tem asas) */
Pat.espacosDe = function(div){
  const p = Dono.p;
  if(div && Dono.Pintura) return Dono.Pintura.espacosDoCarro(Dono.Pintura.tipoDe(div), p.ano);
  return Object.keys(Pat.ESPACOS);
};
Pat.espacosLivres = function(div){
  const p = Dono.p;
  const usados = new Set(p.contratos.filter(c => c.tipo === 'patro' && c.status === 'ativo' && c.div === (div ? div.id : null)).map(c => c.espaco));
  return Pat.espacosDe(div).filter(k => !usados.has(k));
};

/* ═══ O VALOR COMERCIAL DE UMA DIVISÃO ═══
   Quanto o carro inteiro vale para os patrocinadores neste ano: o tamanho da
   categoria (a escala de dinheiro do modo chefe), a popularidade e a
   reputação esportiva do grupo e o momento da divisão. */
Pat.capacidade = function(div){
  const p = Dono.p;
  const rep = p.rep;
  return Dono.em(div, C => {
    const base = Chefe.M(105e6);
    const momento = clamp(1 - ((C.ultimaPos || 6) - 1) / Math.max(4, (C.temporada ? C.temporada.teams.length : 12)), 0, 1);
    const atr = .3 + rep.popularidade / 160 + rep.esportiva / 200 + momento * .25 + (C.rep || 0) / 260;
    const mkt = Dono.Pessoal.efeito('mkt') * .1;
    return Math.round(base * atr * (1 + mkt));
  });
};
/* o quanto a divisão atrai uma marca: perto de 0 (nada) a 1+ */
Pat.atratividade = function(m, div){
  const p = Dono.p, perf = Pat.PERFIS[m.perfil] || Pat.PERFIS.global;
  const prest = Dono.Div.prestigio(div);
  const rep = p.rep;
  let a = 0;
  /* o que a marca procura */
  if(perf.gosta === 'exposicao') a += prest * 55 + rep.popularidade * .35;
  if(perf.gosta === 'vencedora') a += rep.esportiva * .6 + prest * 30 + Dono.Rep.valorMarcaIdx() * .2;
  if(perf.gosta === 'inovacao') a += rep.tecnica * .55 + prest * 25 + (div.sk === 'fe' ? 12 : 0);
  if(perf.gosta === 'popular') a += rep.popularidade * .6 + prest * 22;
  /* a marca regional quer o mercado de casa: fora dele, quase não olha */
  const casa = m.cc === p.org.cc || m.mercados.indexOf(p.org.cc) >= 0;
  const casaSerie = m.cc === Dono.Div.REGIAO[div.sk] || m.mercados.indexOf(Dono.Div.REGIAO[div.sk]) >= 0;
  if(perf.gosta === 'local') a += casa ? 30 + prest * 15 : casaSerie ? 14 + prest * 10 : -25;
  if(perf.gosta === 'emergente') a += 25 + Dono.Rep.tendencia() * 2 + prest * 20;
  if(perf.gosta === 'estabilidade') a += rep.empresarial * .5 + prest * 15;
  /* a afinidade de país e de mercado */
  const mercadoSerie = Dono.Div.REGIAO[div.sk];
  const doPais = m.cc === p.org.cc || m.mercados.indexOf(p.org.cc) >= 0;
  if(doPais) a += 40 * perf.afin + 6;
  if(mercadoSerie !== 'global' && (m.cc === mercadoSerie || m.mercados.indexOf(mercadoSerie) >= 0)) a += 18 * perf.afin + 4;
  /* quem já esteve na série gosta dela */
  if(m.hist.some(h => h.sk === div.sk)) a += 6;
  if(Pat.situacao(m, div).historica) a += 22;
  /* a exigência da marca, pelo porte e pelo perfil */
  const exig = perf.exig + (m.porte - 3) * 9;
  return clamp(a / Math.max(20, exig + 25), 0, 1.6);
};

/* ═══ AS PROPOSTAS ═══
   A cada mês da temporada (e a cada duas semanas de inverno) o mercado traz
   propostas para cada divisão. Diretor comercial bom traz mais. */
Pat.gerarOfertas = function(div, n, chave){
  const p = Dono.p, ano = p.ano;
  const g = Dono.rnd('of|' + div.id + '|' + ano + '|' + chave);
  const livres = Pat.espacosLivres(div);
  if(!livres.length) return [];
  const cands = Pat.marcas().map(m => ({ m, s: Pat.situacao(m, div) })).filter(x => x.s.ok)
    .filter(x => !Pat.conflito(x.m, div))
    .map(x => ({ m: x.m, a: Pat.atratividade(x.m, div) })).filter(x => x.a >= .42);
  const out = [];
  const usados = new Set();
  for(let i = 0; i < n && cands.length; i++){
    const esc = g.pesado(cands.filter(x => !usados.has(x.m.id)), x => Math.pow(x.a, 2.2) * (1 + (x.m.porte >= 4 ? .2 : 0)));
    if(!esc) break;
    usados.add(esc.m.id);
    const of = Pat.montarOferta(esc.m, div, esc.a, g, livres);
    if(of) out.push(of);
  }
  return out;
};
/* uma proposta concreta: espaço, valor, duração, bônus, metas e cláusulas */
Pat.montarOferta = function(m, div, atr, g, livres){
  const p = Dono.p, ano = p.ano;
  const perf = Pat.PERFIS[m.perfil] || Pat.PERFIS.global;
  /* a marca grande quer o espaço grande; a pequena se contenta com o que der */
  const ordem = Object.keys(Pat.ESPACOS).filter(k => livres.indexOf(k) >= 0).sort((a, b) => Pat.ESPACOS[b].share - Pat.ESPACOS[a].share);
  if(!ordem.length) return null;
  let espaco;
  if(m.porte >= 4 && atr >= .8) espaco = ordem[0];
  else if(m.porte <= 2) espaco = ordem[Math.min(ordem.length - 1, g.int(2, Math.max(2, ordem.length - 1)))];
  else espaco = ordem[Math.min(ordem.length - 1, g.int(0, 3))];
  if(m.setor === 'equipamento' || m.cat === 'pneu' || m.cat === 'lubrificante') espaco = livres.indexOf('tecnico') >= 0 ? 'tecnico' : espaco;
  const cap = Pat.capacidade(div);
  const poder = Pat.PODER[m.porte] * Chefe.escala(ano);
  const share = Pat.ESPACOS[espaco].share;
  let valor = Math.min(cap * share * clamp(atr, .3, 1.25) * (.85 + g.f() * .3), poder * (espaco === 'principal' ? 1 : .55));
  valor *= 1 + Dono.Pessoal.efeito('com') * .12 + ((p.dono.tracos || []).indexOf('negociador') >= 0 ? .05 : 0);
  valor = Math.max(Chefe.M1(15e3, ano), Dono.arred(valor, valor > 2e6 ? 50000 : 5000));
  const anos = m.perfil === 'industrial' ? g.int(2, 4) : m.perfil === 'emergente' ? g.int(1, 2) : g.int(1, 3);
  const metas = [];
  const nEq = Dono.em(div, C => C.temporada ? C.temporada.teams.length : Chefe.nEquipesEstimado());
  const ult = Dono.em(div, C => C.ultimaPos || Math.ceil(nEq * .6));
  if(perf.gosta === 'vencedora' || (m.porte >= 4 && g.chance(.6))) { const v = clamp(ult - g.int(0, 2), 1, nEq); metas.push({ k: 'pos', v, n: Pat.metaPos(v) }); }
  else if(g.chance(.5)) metas.push({ k: 'pontos', v: 1, n: 'Marcar pontos no campeonato' });
  if(perf.gosta === 'local' && g.chance(.5)) metas.push({ k: 'piloto', v: m.cc, n: Pat.metaPiloto(m.cc) });
  if(perf.gosta === 'popular' || g.chance(.3)) metas.push({ k: 'eventos', v: g.int(2, 6), n: 'Ações promocionais com os pilotos' });
  if(metas.length) metas[0].principal = true;
  const exclusivo = m.perfil === 'premium' || (espaco === 'principal' && g.chance(.6));
  return {
    id: Dono.id('of'), marca: m.id, div: div.id, espaco, valor, anos, ano,
    /* contrato pequeno arredonda de cem em cem: um bônus nunca vira zero */
    bonus: { vitoria: Dono.arred(valor * .025, valor < 5e5 ? 100 : 1000), podio: Dono.arred(valor * .008, valor < 5e5 ? 100 : 1000), titulo: Dono.arred(valor * .25, 1000) },
    metas, exclusivo, rescisao: m.perfil === 'emergente' ? .25 : .4, renovavel: true, rodadas: 0, paciencia: m.perfil === 'premium' ? 1 : m.perfil === 'regional' ? 3 : 2,
    atr: Math.round(atr * 100) / 100, validade: { ano, sem: Math.min(52, (p.sem || 1) + 6) }
  };
};
/* as propostas abertas na mesa (com validade) */
Pat.mesa = function(){ const p = Dono.p; p.ofertas = (p.ofertas || []).filter(o => o.ano === p.ano && o.validade.sem >= (p.sem || 1) && Pat.situacao(Pat.marca(o.marca), Dono.Div.porId(o.div)).ok && Pat.espacosLivres(Dono.Div.porId(o.div)).indexOf(o.espaco) >= 0); return p.ofertas; };
Pat.renovarMesa = function(chave){
  const p = Dono.p;
  const n = 1 + Math.round(Dono.Pessoal.efeito('com') * 2);
  Dono.Div.ativas().forEach(div => {
    const novas = Pat.gerarOfertas(div, n + (p.sem < 10 ? 1 : 0), chave + '|' + div.id);
    novas.forEach(o => { if(!(p.ofertas || []).some(x => x.marca === o.marca && x.div === o.div)) (p.ofertas = p.ofertas || []).push(o); });
  });
  /* o diretor comercial com delegação fecha os contratos pequenos sozinho */
  if(p.delegar && p.delegar.patro && Dono.Pessoal.diretor('com')){
    const lim = p.delegar.patroLimite || 0;
    Pat.mesa().slice().sort((a, b) => b.valor - a.valor).forEach(o => { if(o.valor <= lim && !Pat.conflito(Pat.marca(o.marca), Dono.Div.porId(o.div))) { const r = Pat.aceitar(o.id, true); if(r.ok) Dono.noticia('O diretor comercial fecha com a ' + Pat.marca(o.marca).nome + ' (' + Dono.Fin.fmt(o.valor) + ' por ano).', 'g'); } });
  }
};

/* ═══ A NEGOCIAÇÃO ═══
   Cada pedido é uma rodada. A marca aceita, recusa ou perde a paciência e
   vai embora. A conta: o quanto ela gosta da divisão (atratividade), o
   quanto o pedido pesa e quantas vezes você já pediu. */
Pat.negociar = function(ofId, acao, extra){
  const p = Dono.p, o = (p.ofertas || []).find(x => x.id === ofId);
  if(!o) return { ok: false, t: 'A proposta não está mais na mesa.' };
  const m = Pat.marca(o.marca), div = Dono.Div.porId(o.div);
  o.rodadas++;
  const sorte = Dono.sorte('neg|' + o.id + '|' + o.rodadas + '|' + acao);
  const folga = clamp(o.atr - .45, 0, 1);
  let ch = 0, novo = null, t = '';
  if(acao === 'mais'){
    const pct = extra === 20 ? .2 : .1;
    ch = clamp(.25 + folga * .9 - pct * 1.6 - (o.rodadas - 1) * .12 + Dono.Pessoal.efeito('com') * .15, .03, .9);
    if(sorte < ch){ o.valor = Dono.arred(o.valor * (1 + pct), 1000); o.bonus.titulo = Dono.arred(o.valor * .25, 1000); t = m.nome + ' aceita pagar ' + Dono.Fin.fmt(o.valor) + ' por ano.'; novo = true; }
  } else if(acao === 'menosMetas'){
    if(!o.metas.length) return { ok: false, t: 'A proposta já não tem metas.' };
    ch = clamp(.5 + folga * .6 - (o.rodadas - 1) * .1, .05, .95);
    if(sorte < ch){ const tirada = o.metas.pop(); o.valor = Dono.arred(o.valor * .93, 1000); t = 'A marca tira a meta "' + tirada.n + '" e baixa o valor para ' + Dono.Fin.fmt(o.valor) + '.'; novo = true; }
  } else if(acao === 'longo'){
    ch = clamp(.55 + folga * .4 - (o.rodadas - 1) * .08 + (m.perfil === 'industrial' ? .2 : 0) - (m.perfil === 'emergente' ? .25 : 0), .05, .95);
    if(sorte < ch){ o.anos = Math.min(5, o.anos + 2); o.valor = Dono.arred(o.valor * .96, 1000); t = 'Contrato de ' + o.anos + ' anos, a ' + Dono.Fin.fmt(o.valor) + ' por ano.'; novo = true; }
  } else if(acao === 'espaco'){
    const alvo = extra;
    if(!alvo || Pat.espacosLivres(div).indexOf(alvo) < 0) return { ok: false, t: 'Esse espaço não está livre.' };
    const r = Pat.ESPACOS[alvo].share / Pat.ESPACOS[o.espaco].share;
    ch = r > 1 ? clamp(.35 + folga * .7 - (r - 1) * .15 - (o.rodadas - 1) * .1, .05, .9) : .9;
    if(sorte < ch){ const poder = Pat.PODER[m.porte] * Chefe.escala(p.ano); o.valor = Dono.arred(Math.min(o.valor * (r > 1 ? Math.min(r, 2.2) * .9 : r * 1.05), poder), 1000); o.espaco = alvo; t = m.nome + ' topa o espaço ' + Pat.nomeEspaco(alvo, div.sk).toLowerCase() + ': ' + Dono.Fin.fmt(o.valor) + ' por ano.'; novo = true; }
  }
  if(novo) return { ok: true, t, o };
  /* não deu: a marca pode perder a paciência */
  if(o.rodadas > o.paciencia || Dono.sorte('pac|' + o.id + '|' + o.rodadas) < .25 + (o.rodadas - 1) * .2){
    p.ofertas = p.ofertas.filter(x => x !== o);
    return { ok: false, saiu: true, t: m.nome + ' encerra a conversa e retira a proposta.' };
  }
  return { ok: false, t: m.nome + ' não aceita. A proposta continua como estava.' };
};
Pat.recusar = function(ofId){
  const p = Dono.p, o = (p.ofertas || []).find(x => x.id === ofId); if(!o) return;
  p.ofertas = p.ofertas.filter(x => x !== o);
  (p.recusadas = p.recusadas || {})[o.marca] = p.ano;
};
Pat.aceitar = function(ofId, auto){
  const p = Dono.p, o = (p.ofertas || []).find(x => x.id === ofId);
  if(!o) return { ok: false, t: 'A proposta não está mais na mesa.' };
  const m = Pat.marca(o.marca), div = Dono.Div.porId(o.div);
  if(Pat.espacosLivres(div).indexOf(o.espaco) < 0) return { ok: false, t: 'O espaço ' + Pat.nomeEspaco(o.espaco, div.sk).toLowerCase() + ' já tem dono.' };
  const cf = Pat.conflito(m, div);
  if(cf) return { ok: false, t: 'Conflito de exclusividade com a ' + Pat.marca(cf.marca).nome + ' (mesma categoria de produto).' };
  const s = Pat.situacao(m, div); if(!s.ok) return { ok: false, t: s.motivo };
  const c = { id: Dono.id('ct'), tipo: 'patro', marca: o.marca, div: o.div, espaco: o.espaco, valor: o.valor, bonus: o.bonus, metas: o.metas,
    exclusivo: o.exclusivo, rescisao: o.rescisao, renovavel: o.renovavel, ini: p.ano, fim: p.ano + o.anos - 1, status: 'ativo', sat: 62,
    pago: 0, falhas: 0, historica: !!s.historica, auto: !!auto };
  p.contratos.push(c);
  p.ofertas = p.ofertas.filter(x => x !== o);
  Dono.Rep.mexer('empresarial', .6, 'contrato novo');
  if(!auto) Dono.noticia(m.nome + ' passa a patrocinar a ' + div.nome + ' (' + Pat.nomeEspaco(o.espaco, div.sk).toLowerCase() + ', ' + Dono.Fin.fmt(o.valor) + ' por ano, até ' + c.fim + ').', 'g');
  return { ok: true, c, t: 'Contrato assinado com a ' + m.nome + '.' };
};
/* encerrar antes do fim: o dono paga a multa */
Pat.multaRescisao = c => Dono.arred(c.valor * Math.max(0, c.fim - Dono.p.ano + 1) * .3 * (1 - Dono.Pessoal.efeito('jur') * .3), 1000);
Pat.encerrar = function(id){
  const p = Dono.p, c = p.contratos.find(x => x.id === id && x.status === 'ativo'); if(!c) return false;
  const multa = Pat.multaRescisao(c), div = Dono.Div.porId(c.div);
  if(multa){ if(div && div.status === 'ativa') Dono.Fin.naDivisao(div, 'rescisoes', -multa, 'Multa de rescisão: ' + Pat.marca(c.marca).nome); else Dono.Fin.holding('rescisoes', -multa, 'Multa de rescisão'); }
  c.status = 'encerrado'; c.saida = p.ano; c.motivo = 'rescindido pelo dono';
  Dono.Rep.mexer('empresarial', -2.5, 'contrato rompido');
  Dono.noticia('A organização rompe o contrato com a ' + Pat.marca(c.marca).nome + '. Multa de ' + Dono.Fin.fmt(multa) + '.', 'rd');
  return true;
};
Pat.encerrarDaDivisao = function(divId){
  const p = Dono.p;
  p.contratos.forEach(c => { if(c.tipo === 'patro' && c.status === 'ativo' && c.div === divId){ c.status = 'encerrado'; c.saida = p.ano; c.motivo = 'divisão encerrada'; } });
  p.ofertas = (p.ofertas || []).filter(o => o.div !== divId);
};
Pat.ativos = div => Dono.p.contratos.filter(c => c.tipo === 'patro' && c.status === 'ativo' && (!div || c.div === div.id));

/* ═══ O DINHEIRO ═══ parcela mensal; bônus por resultado */
Pat.mes = function(mes){
  const p = Dono.p;
  Pat.ativos().forEach(c => {
    const div = Dono.Div.porId(c.div); if(!div || div.status !== 'ativa') return;
    const v = Math.round(c.valor / 12);
    Dono.Fin.naDivisao(div, 'patrocinio', v, Pat.marca(c.marca).nome);
    c.pago += v;
    /* as ações promocionais tomam o tempo dos pilotos e trazem torcida */
    const ev = c.metas.find(x => x.k === 'eventos');
    if(ev && mes % 3 === 0) Dono.Rep.mexer('popularidade', .15, 'ações promocionais');
  });
  if(mes % 2 === 0 || (p.sem || 1) < 10) Pat.renovarMesa('m' + mes);
};
Pat.aposCorrida = function(div, rel){
  Pat.ativos(div).forEach(c => {
    const m = Pat.marca(c.marca);
    if(rel.nossos.some(x => x.pos === 1)){ Dono.Fin.naDivisao(div, 'patrocinio', c.bonus.vitoria, 'Bônus de vitória: ' + m.nome); c.pago += c.bonus.vitoria; c.sat = clamp(c.sat + 2.5, 0, 100); }
    const pods = rel.nossos.filter(x => x.pos && x.pos <= 3).length;
    if(pods){ Dono.Fin.naDivisao(div, 'patrocinio', c.bonus.podio * pods, 'Bônus de pódio: ' + m.nome); c.pago += c.bonus.podio * pods; c.sat = clamp(c.sat + .8 * pods, 0, 100); }
    if(!rel.nossos.some(x => x.pts > 0)) c.sat = clamp(c.sat - .35, 0, 100);
  });
};
/* fim do ano: metas, satisfação, rompimentos, renovações */
Pat.fimDoAno = function(){
  const p = Dono.p, ano = p.ano;
  const res = [];
  Pat.ativos().forEach(c => {
    const div = Dono.Div.porId(c.div), m = Pat.marca(c.marca);
    if(!div || !div.ultimoBalanco) return;
    const b = div.ultimoBalanco;
    let ok = true;
    c.metas.forEach(mt => {
      let feito = true;
      if(mt.k === 'pos') feito = b.pos <= mt.v;
      if(mt.k === 'pontos') feito = b.pts > 0;
      if(mt.k === 'piloto') feito = Dono.em(div, () => Chefe.titulares().some(x => x.cc === mt.v)) || (b.pilotos || []).some(x => x.cc === mt.v);
      mt.ultimo = feito;
      if(!feito) ok = false;
    });
    if(b.pos === 1 && c.bonus.titulo){ Dono.Fin.naDivisao(div, 'patrocinio', c.bonus.titulo, 'Bônus de título: ' + m.nome); c.pago += c.bonus.titulo; }
    const perf = Pat.PERFIS[m.perfil] || Pat.PERFIS.global;
    c.sat = clamp(c.sat + (ok ? 9 : -13) + (b.pos <= 3 ? 4 : 0) + (p.rep.popularidade - 45) / 12 - (p.crise ? 8 : 0) + (perf.gosta === 'estabilidade' ? 3 : 0), 0, 100);
    c.falhas = ok ? 0 : (c.falhas || 0) + 1;
    /* duas metas falhadas seguidas: a marca usa a cláusula de saída */
    if(c.falhas >= 2 && c.fim > ano && Dono.sorte('rompe|' + c.id + '|' + ano) < .55 + (m.perfil === 'emergente' ? .2 : 0)){
      c.status = 'encerrado'; c.saida = ano; c.motivo = 'metas não cumpridas';
      /* cobrar a multa de quem sai: o jurídico consegue parte */
      const jur = Dono.Pessoal.efeito('jur');
      if(jur > 0) Dono.Fin.naDivisao(div, 'patrocinio', Dono.arred(c.valor * .15 * jur, 1000), 'Multa paga pela ' + m.nome);
      Dono.noticia(m.nome + ' usa a cláusula de saída e deixa a ' + div.nome + ': metas não cumpridas.', 'rd');
      res.push({ c, saiu: true });
      return;
    }
    /* calote: marcas em crescimento às vezes não pagam (simulação) */
    if(m.perfil === 'emergente' && Dono.sorte('calote|' + c.id + '|' + ano) < .06){
      c.status = 'encerrado'; c.saida = ano; c.motivo = 'deixou de pagar';
      Dono.Fin.naDivisao(div, 'patrocinio', -Dono.arred(c.valor * .2, 1000), 'Parcela não paga: ' + m.nome);
      Dono.noticia(m.nome + ' deixou de pagar a última parcela e rompeu o contrato com a ' + div.nome + '.', 'rd');
      res.push({ c, calote: true });
      return;
    }
    res.push({ c, ok });
  });
  return res;
};
/* contratos que acabam: renovação (proposta da marca, se gostou) */
Pat.inverno = function(){
  const p = Dono.p, ano = p.ano;
  Pat.ativos().forEach(c => {
    if(c.fim >= ano) return;
    const m = Pat.marca(c.marca), div = Dono.Div.porId(c.div);
    c.status = 'encerrado'; c.saida = ano; c.motivo = 'fim do contrato';
    if(!div || div.status !== 'ativa') return;
    if(c.sat >= 62 && c.renovavel && Pat.existe(m, ano) && Pat.situacao(m, div).ok){
      const g = Dono.rnd('renov|' + c.id + '|' + ano);
      const valor = Dono.arred(c.valor * clamp(.92 + (c.sat - 62) / 120 + g.f() * .08, .85, 1.35), 1000);
      (p.ofertas = p.ofertas || []).push({ id: Dono.id('of'), marca: c.marca, div: c.div, espaco: c.espaco, valor, anos: c.sat >= 80 ? 3 : 2, ano,
        bonus: c.bonus, metas: c.metas.map(x => Object.assign({}, x)), exclusivo: c.exclusivo, rescisao: c.rescisao, renovavel: true, rodadas: 0, paciencia: 2,
        atr: Pat.atratividade(m, div), validade: { ano, sem: 9 }, renovacao: true });
      Dono.noticia(m.nome + ' quer renovar com a ' + div.nome + '. A proposta está na mesa até o fim do inverno.', 'g');
    } else Dono.noticia(m.nome + ' encerra o patrocínio da ' + div.nome + ' no fim do contrato.', '');
  });
};
Pat.valorAnualContratos = () => Pat.ativos().reduce((s, c) => s + c.valor, 0);
Pat.aReceberNoAno = function(){ const p = Dono.p; const mesesFaltam = 12 - Dono.mesDaSemana(p.ano, p.sem || 1); return Pat.ativos().reduce((s, c) => s + c.valor / 12 * mesesFaltam, 0); };

})();
