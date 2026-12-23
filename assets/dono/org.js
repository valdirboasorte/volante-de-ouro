/* ═══ MODO PROPRIETÁRIO · a organização e a reputação ═══ */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const Org = Dono.Org = {};

/* ═══ OS TIPOS DE ORGANIZAÇÃO ═══
   capital: dinheiro da própria empresa (não do dono), em € de 2020.
   rep: reputação inicial (esportiva, empresarial, técnica, popularidade).
   instal: instalações do grupo no começo. dir: cargos da diretoria já ocupados.
   porte: o tamanho da estrutura (salários, custos fixos). */
Org.TIPOS = {
  garagem:    { n: 'Equipe de garagem', curto: 'Garagem', capital: 0, porte: .6, rep: [4, 10, 8, 3], instal: { sede: 1 }, dir: [], fabDiv: 1,
                d: 'Uma oficina, pouca gente e quase nenhum nome. O caminho mais difícil e mais barato: cada patrocinador conquistado conta.' },
  privada:    { n: 'Equipe privada profissional', curto: 'Equipe privada', capital: 8e6, porte: .9, rep: [22, 28, 26, 12], instal: { sede: 2, engenharia: 1, testes: 1 }, dir: ['cfo', 'com'], fabDiv: 2,
                d: 'Uma estrutura que já funciona: instalações, gente experiente, algum nome no paddock. Compete em categorias relevantes desde o começo.' },
  empresa:    { n: 'Empresa entrando no automobilismo', curto: 'Empresa', capital: 40e6, porte: 1.05, rep: [8, 42, 18, 18], instal: { sede: 2, engenharia: 1 }, dir: ['ceo', 'cfo', 'com', 'mkt'], fabDiv: 1,
                d: 'Uma companhia de outro setor que quer correr. Tem caixa, gestão e marketing; falta experiência de pista.' },
  montadora:  { n: 'Montadora independente', curto: 'Montadora', capital: 250e6, porte: 1.2, rep: [12, 45, 38, 30], instal: { sede: 3, engenharia: 2, laboratorio: 1, testes: 1 }, dir: ['ceo', 'cfo', 'com', 'mkt', 'jur'], fabDiv: 2, industria: true, motor: true,
                d: 'Uma fabricante de carros de rua: o automobilismo vende carros, e a pesquisa das pistas melhora o produto. Pode fazer o próprio motor na F1.' },
  fabricante: { n: 'Grande fabricante internacional', curto: 'Fabricante', capital: 1.3e9, porte: 1.5, rep: [18, 62, 52, 48], instal: { sede: 4, engenharia: 3, laboratorio: 2, testes: 2, telemetria: 1 }, dir: ['ceo', 'cfo', 'com', 'mkt', 'esp', 'rh', 'jur', 'log'], fabDiv: 3, industria: true, motor: true,
                d: 'Fábricas, investidores, engenharia e marca conhecida. Dinheiro de sobra — mas dinheiro não ensina a ganhar corrida.' },
  grupo:      { n: 'Grupo empresarial', curto: 'Grupo', capital: 320e6, porte: 1.3, rep: [10, 55, 22, 22], instal: { sede: 3, engenharia: 1 }, dir: ['ceo', 'cfo', 'com', 'esp'], fabDiv: 2,
                d: 'Uma holding de investimentos: compra participações, adquire marcas e monta divisões em várias categorias.' }
};
/* ═══ A HISTÓRIA DO DONO ═══
   pat: patrimônio pessoal (€ de 2020). O dono decide quanto investir na
   organização; o resto fica com ele e pode entrar depois (aporte). */
Org.HISTORIAS = {
  bilionario:  { n: 'Empresário bilionário', pat: 2.4e9, inv: .25, rep: [0, 8, 0, 6], credito: 15, d: 'Patrimônio enorme e acesso fácil a crédito e investidores. Projetos grandes cabem no bolso — e a estrutura que vem com eles custa 15% mais.' },
  milionario:  { n: 'Empresário milionário', pat: 80e6, inv: .6, rep: [0, 3, 0, 0], credito: 6, d: 'Capital relevante e uma estrutura moderada. Investimentos maiores precisam de sócios.' },
  media:       { n: 'Empresário de classe média', pat: 1.8e6, inv: .7, rep: [0, 0, 0, 0], credito: -3, d: 'Pouco capital: o patrocínio decide o ritmo de crescimento.' },
  expiloto:    { n: 'Ex-piloto profissional', pat: 18e6, inv: .6, rep: [14, 2, 2, 8], credito: 2, d: 'Conhece o paddock. Atrai pilotos e chefes de equipe com mais facilidade e começa com algum nome.' },
  engenheiro:  { n: 'Engenheiro', pat: 5e6, inv: .7, rep: [2, 0, 14, 0], credito: 0, d: 'Enxerga talento técnico e monta engenharia melhor: o desenvolvimento rende mais desde o começo.' },
  herdeiro:    { n: 'Herdeiro de montadora', pat: 450e6, inv: .5, rep: [4, 10, 6, 5], credito: 10, d: 'Herdou uma empresa estabelecida. Capital significativo e uma estrutura que já existe.' },
  desconhecido:{ n: 'Empreendedor desconhecido', pat: .35e6, inv: .9, rep: [-3, -3, -3, -3], credito: -15, d: 'Sem dinheiro, sem nome, sem contatos. Uma progressão extremamente difícil.' },
  personalizada:{ n: 'História própria', pat: 10e6, inv: .6, rep: [0, 0, 0, 0], credito: 0, d: 'Você escreve: o capital e dois traços que pesam no jogo.' }
};
Org.TRACOS = {
  contatos:   { n: 'Rede de contatos', d: 'Pilotos e chefes aceitam conversar com mais facilidade.', fx: { pessoal: .06 } },
  carisma:    { n: 'Carisma', d: 'Popularidade inicial maior.', fx: { rep: [0, 0, 0, 8] } },
  negociador: { n: 'Negociador', d: 'Propostas de patrocínio um pouco maiores.', fx: { patro: .05 } },
  tecnico:    { n: 'Formação técnica', d: 'Capacidade técnica inicial maior.', fx: { rep: [0, 0, 10, 0] } },
  nome:       { n: 'Nome no esporte', d: 'Reputação esportiva inicial maior.', fx: { rep: [10, 0, 0, 0] } },
  credito:    { n: 'Bom pagador', d: 'Os bancos emprestam mais e mais barato.', fx: { credito: 10 } }
};
Org.FILOSOFIAS = {
  vencer:   { n: 'Vencer acima de tudo', d: 'A reputação esportiva anda mais rápido com cada resultado, para o bem e para o mal.' },
  formar:   { n: 'Formar talentos', d: 'A academia rende mais e os jovens ganham espaço nas decisões dos chefes.' },
  inovar:   { n: 'Inovar', d: 'A engenharia do grupo rende um pouco mais.' },
  lucrar:   { n: 'Negócio sustentável', d: 'A reputação empresarial cresce mais com contas no azul.' },
  expandir: { n: 'Expandir', d: 'Abrir divisões novas custa menos para a reputação empresarial.' }
};
Org.FORMAS = ['escudo', 'circulo', 'losango', 'hexagono', 'faixa', 'asa'];
Org.SIMBOLOS = ['nenhum', 'estrela', 'raio', 'coroa', 'chevron', 'louro'];
/* cores das organizações: as mesmas do modo chefe, mais algumas */
Org.NOMES_COR = { '#e8112d': 'Vermelho', '#b0001e': 'Vinho', '#ff8000': 'Laranja', '#f0c12e': 'Amarelo-ouro', '#00a651': 'Verde', '#0b6136': 'Verde-escuro', '#00a19c': 'Turquesa', '#3d8ef7': 'Azul-claro', '#0a3d91': 'Azul', '#14213d': 'Azul-marinho', '#6a1b9a': 'Roxo', '#c0c0c0': 'Prata', '#8a5a2b': 'Bronze', '#1a1a1a': 'Preto', '#ffffff': 'Branco' };
Org.nomeCor = c => Org.NOMES_COR[String(c).toLowerCase()] || 'Cor';
Org.CORES = ['#e8112d', '#b0001e', '#ff8000', '#f0c12e', '#00a651', '#0b6136', '#00a19c', '#3d8ef7', '#0a3d91', '#14213d', '#6a1b9a', '#c0c0c0', '#8a5a2b', '#1a1a1a', '#ffffff'];

/* ═══ O EMBLEMA ═══
   Um emblema geométrico feito pelo jogo, com a sigla da organização: nada de
   logo de empresa real. Duas cores, forma e símbolo escolhidos pelo jogador. */
Org.contraste = function(hex){
  const h = String(hex || '#000').replace('#', '');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#0b0c0e' : '#ffffff';
};
Org.logoSVG = function(o, tam){
  o = o || {};
  const p1 = o.cores ? o.cores.p : '#0a3d91', p2 = o.cores ? o.cores.s : '#f0c12e';
  const forma = (o.logo && o.logo.forma) || 'escudo', simb = (o.logo && o.logo.simbolo) || 'nenhum';
  const sig = Dono.esc(String(o.abrev || (o.nome || 'VDO').slice(0, 3)).toUpperCase().slice(0, 3));
  const tx = Org.contraste(p1);
  const id = 'lg' + Dono.fnv(JSON.stringify([p1, p2, forma, simb, sig])).toString(36);
  let fundo = '', borda = '';
  if(forma === 'escudo'){ fundo = '<path d="M50 4 L92 16 V48 C92 72 74 88 50 96 C26 88 8 72 8 48 V16 Z" fill="' + p1 + '"/>'; borda = '<path d="M50 10 L86 20 V48 C86 68 71 82 50 89 C29 82 14 68 14 48 V20 Z" fill="none" stroke="' + p2 + '" stroke-width="3"/>'; }
  else if(forma === 'circulo'){ fundo = '<circle cx="50" cy="50" r="46" fill="' + p1 + '"/>'; borda = '<circle cx="50" cy="50" r="39" fill="none" stroke="' + p2 + '" stroke-width="3"/>'; }
  else if(forma === 'losango'){ fundo = '<path d="M50 3 L97 50 L50 97 L3 50 Z" fill="' + p1 + '"/>'; borda = '<path d="M50 13 L87 50 L50 87 L13 50 Z" fill="none" stroke="' + p2 + '" stroke-width="3"/>'; }
  else if(forma === 'hexagono'){ fundo = '<path d="M50 4 L90 27 V73 L50 96 L10 73 V27 Z" fill="' + p1 + '"/>'; borda = '<path d="M50 12 L83 31 V69 L50 88 L17 69 V31 Z" fill="none" stroke="' + p2 + '" stroke-width="3"/>'; }
  else if(forma === 'faixa'){ fundo = '<rect x="4" y="22" width="92" height="56" rx="10" fill="' + p1 + '"/>'; borda = '<rect x="4" y="66" width="92" height="7" fill="' + p2 + '"/>'; }
  else { fundo = '<path d="M4 40 L50 18 L96 40 L84 82 L50 70 L16 82 Z" fill="' + p1 + '"/>'; borda = '<path d="M14 44 L50 27 L86 44" fill="none" stroke="' + p2 + '" stroke-width="3.5" stroke-linejoin="round"/>'; }
  let sim = '';
  if(simb === 'estrela') sim = '<path d="M50 16 l3.2 6.6 7.3 1 -5.3 5.1 1.3 7.2 -6.5 -3.4 -6.5 3.4 1.3 -7.2 -5.3 -5.1 7.3 -1z" fill="' + p2 + '"/>';
  if(simb === 'raio') sim = '<path d="M54 14 L42 33 H51 L46 46 L60 26 H51 Z" fill="' + p2 + '"/>';
  if(simb === 'coroa') sim = '<path d="M38 34 L40 20 L46 27 L50 18 L54 27 L60 20 L62 34 Z" fill="' + p2 + '"/>';
  if(simb === 'chevron') sim = '<path d="M36 22 L50 32 L64 22 L64 28 L50 38 L36 28 Z" fill="' + p2 + '"/>';
  if(simb === 'louro') sim = '<path d="M30 70 C26 60 28 50 34 44 M70 70 C74 60 72 50 66 44" fill="none" stroke="' + p2 + '" stroke-width="3" stroke-linecap="round"/>';
  const ySig = forma === 'faixa' ? 58 : simb !== 'nenhum' && simb !== 'louro' ? 66 : 60;
  const fs = sig.length >= 3 ? 27 : 33;
  return '<svg class="dn-logo" viewBox="0 0 100 100" width="' + (tam || 48) + '" height="' + (tam || 48) + '" role="img" data-i18n-ignore aria-label="' + Dono.esc(o.nome || '') + '"><title>' + Dono.esc(o.nome || '') + '</title>' + fundo + borda + sim +
    '<text x="50" y="' + ySig + '" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-weight="800" font-size="' + fs + '" letter-spacing="1" style="font-stretch:72%" fill="' + tx + '">' + sig + '</text></svg>';
};
/* uma sigla a partir do nome */
Org.sigla = function(nome){
  const pal = String(nome || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().split(/[^A-Z0-9]+/).filter(x => x && ['DE','DA','DO','E','THE','OF','RACING','TEAM','EQUIPE','MOTORSPORT','MOTORSPORTS','GRUPO','GROUP'].indexOf(x) < 0);
  if(!pal.length) return 'VDO';
  if(pal.length === 1) return pal[0].slice(0, 3);
  return pal.slice(0, 3).map(x => x[0]).join('');
};

/* ═══ A REPUTAÇÃO ═══
   Quatro indicadores separados, mais o valor da marca. Nada se mistura: um
   título melhora a reputação esportiva; um ano no azul, a empresarial. */
const Rep = Dono.Rep = {};
Rep.NOMES = { esportiva: 'Reputação esportiva', popularidade: 'Popularidade', empresarial: 'Reputação empresarial', tecnica: 'Capacidade técnica' };
Rep.mexer = function(k, d, motivo){
  const p = Dono.p; if(!p || !p.rep || !(k in p.rep)) return;
  const antes = p.rep[k];
  p.rep[k] = clamp(antes + d, 0, 100);
  p.repLog = p.repLog || [];
  if(Math.abs(d) >= .5){ p.repLog.unshift({ ano: p.ano, sem: p.sem, k, d: Math.round((p.rep[k] - antes) * 10) / 10, motivo: motivo || '' }); if(p.repLog.length > 40) p.repLog.length = 40; }
};
/* a capacidade técnica é medida, não decretada: estrutura e gente */
Rep.tecnicaMedida = function(){
  const p = Dono.p;
  let s = 0, n = 0;
  Dono.Eng.ORDEM.forEach(k => { if(k === 'sede' || k === 'academia' || k === 'fabricacao') return; s += Dono.Eng.nivel(k) * 20; n++; });
  let inst = n ? s / n : 0;
  let eng = 0, ne = 0;
  Dono.Div.ativas().forEach(d => Dono.em(d, C => {
    ['fabrica', 'tunel', 'sim'].forEach(k => { inst += (C.instal[k] || 0) * 4 / Math.max(1, Dono.Div.ativas().length); });
    Object.values(C.staff || {}).filter(Boolean).forEach(x => { eng += Chefe.nivelStaff(x); ne++; });
  }));
  const gente = ne ? (eng / ne - 40) * 1.4 : 10;
  return clamp(inst * .45 + gente * .45 + (p.dono.historia === 'engenheiro' ? 8 : 0), 0, 100);
};
Rep.fimDoAno = function(){
  const p = Dono.p;
  const r = p.rep;
  /* esportiva: os resultados de todas as divisões, pelo peso de cada categoria */
  let alvo = 0, peso = 0;
  Dono.Div.ativas().forEach(d => {
    const b = d.ultimoBalanco; if(!b || b.ano !== p.ano) return;
    const pr = Dono.Div.prestigio(d);
    const lugar = clamp(1 - (b.pos - 1) / Math.max(1, b.n - 1), 0, 1);
    const v = lugar * 72 + (b.campeao ? 22 : 0) + (b.pilotoCampeao ? 8 : 0) + Math.min(10, b.v * 1.2);
    alvo = Math.max(alvo, v * (.5 + pr * .5));
    peso += pr;
  });
  const fil = p.org.filosofia === 'vencer' ? 1.25 : 1;
  if(peso > 0) r.esportiva = clamp(r.esportiva + (alvo - r.esportiva) * .32 * fil, 0, 100);
  else r.esportiva = clamp(r.esportiva - 2, 0, 100);
  /* popularidade: esporte, marketing, tamanho e nacionalidade */
  const mkt = Dono.Pessoal.efeito('mkt'), verba = p.fin.marketing > 0 ? clamp(p.fin.marketing / Math.max(1, Chefe.M1(5e6, p.ano)), 0, 3) : 0;
  const nDiv = Dono.Div.ativas().length;
  const popAlvo = r.esportiva * .55 + mkt * 14 + verba * 6 + Math.min(18, nDiv * 4) + Rep.valorMarcaIdx() * .1;
  r.popularidade = clamp(r.popularidade + (popAlvo - r.popularidade) * .25, 0, 100);
  /* empresarial: contas, dívidas, crises */
  const a = Dono.Fin.doAno(p.ano);
  const lucro = a.resultado, receita = Math.max(1, a.tr);
  let empAlvo = 50 + clamp(lucro / receita * 60, -25, 20) - (p.crise ? 25 : 0) - clamp(Dono.Fin.dividaTotal() / receita * 10, 0, 20) + Dono.Pessoal.efeito('ceo') * 12 + Dono.Eng.nivel('sede') * 2;
  if(p.org.filosofia === 'lucrar' && lucro > 0) empAlvo += 6;
  r.empresarial = clamp(r.empresarial + (empAlvo - r.empresarial) * .22, 0, 100);
  /* técnica: a medida */
  r.tecnica = clamp(r.tecnica + (Rep.tecnicaMedida() - r.tecnica) * .4, 0, 100);
  (p.repHist = p.repHist || []).push({ ano: p.ano, e: Math.round(r.esportiva), p: Math.round(r.popularidade), m: Math.round(r.empresarial), t: Math.round(r.tecnica), v: Math.round(Rep.valorMarca()) });
  if(p.repHist.length > 80) p.repHist.shift();
};
/* o valor da marca (€): popularidade, história, títulos, presença em vários mercados e os contratos */
Rep.valorMarca = function(){
  const p = Dono.p; if(!p) return 0;
  const r = p.rep;
  const titulos = (p.titulos || []).length;
  const regioes = new Set(Dono.Div.ativas().map(d => Dono.Div.REGIAO[d.sk])).size;
  const contratos = Dono.Patro ? Dono.Patro.valorAnualContratos() : 0;
  const anos = p.ano - (p.org.fundada || p.ano);
  const base = Math.pow(r.popularidade / 10, 1.6) * .9e6 + r.esportiva * .25e6 + titulos * 6e6 + regioes * 4e6 + Math.min(40, anos) * .3e6;
  return Math.round(Chefe.M1(base, p.ano) + contratos * 1.5);
};
Rep.valorMarcaIdx = function(){ const p = Dono.p; if(!p) return 0; const r = p.rep; return clamp(r.popularidade * .5 + r.esportiva * .3 + Math.min(20, (p.titulos || []).length * 3), 0, 100); };
Rep.tendencia = function(){ const h = (Dono.p.repHist || []); if(h.length < 2) return 0; return h[h.length - 1].e - h[h.length - 2].e; };

})();
