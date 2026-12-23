/* ═══ MODO PROPRIETÁRIO · o rival do ano ═══
   Na abertura da temporada o dono aponta uma equipe do grid: a de baixo, a do mesmo tamanho ou a
   de cima. Daí em diante cada corrida vale um ponto para quem chegar na frente com o melhor carro.
   No meio do ano o rival propõe dobrar a aposta. No balanço, o placar vira reputação, popularidade
   e um bônus dos patrocinadores; perder custa só reputação e moral.
   Um rival por ano, sempre da divisão principal do grupo (a vitrine). Com os domingos na mão do
   chefe, ele escolhe a equipe do mesmo tamanho e a história corre sozinha.
   Estado: d.rival = { ano, id, nome, nivel, v, d, dobro, ult[] } e p.rivais (o que já fechou). */
(function(){
'use strict';
const Dono = window.Dono;
const R = Dono.Rival = {};
const fmt = v => Dono.Fin.fmt(v);
const virg = v => String(v).replace('.', ',');
/* o prêmio pelo tamanho do desafio: din é a fração do custo de um ano da divisão */
R.NIVEIS = {
  abaixo: { esp: 1.5, pop: 1, din: .008, perde: -3 },
  igual:  { esp: 3, pop: 2, din: .02, perde: -2 },
  acima:  { esp: 5, pop: 3, din: .045, perde: -1 }
};
R.de = d => d && d.rival && d.rival.ano === Dono.p.ano && d.rival.id ? d.rival : null;
R.daVitrine = () => { const d = Dono.Div.ativas().find(x => R.de(x)); return d ? { d, r: d.rival } : null; };
R.premio = function(d, nivel, dobro){
  const n = R.NIVEIS[nivel], k = dobro ? 2 : 1;
  const ano = Dono.Div.custoAnual(d.sk, d.cat, Dono.p.ano, Dono.p.org.cc) || 0;
  return { esp: n.esp * k, pop: n.pop * k, din: Dono.arred(ano * n.din * k, 1000), perde: n.perde * k };
};
/* as três equipes que fazem sentido hoje, pela força do carro */
R.candidatas = function(d){
  const sea = d.C && d.C.temporada; if(!sea) return [];
  const eu = Dono.em(d, () => Chefe.forca());
  const L = sea.teams.filter(t => t.id !== 'EU').sort((a, b) => b.str - a.str), usadas = new Set(), out = [];
  const poe = (nivel, t) => { if(t && !usadas.has(t.id)){ usadas.add(t.id); out.push({ nivel, id: t.id, nome: t.name, lugar: 1 + L.filter(x => x.str > t.str).length + (eu > t.str ? 1 : 0) }); } };
  poe('igual', L.slice().sort((a, b) => Math.abs(a.str - eu) - Math.abs(b.str - eu))[0]);
  const cima = L.filter(t => t.str > eu && !usadas.has(t.id)), baixo = L.filter(t => t.str <= eu && !usadas.has(t.id));
  poe('acima', cima.length ? cima[Math.max(0, cima.length - 3)] : null);
  poe('abaixo', baixo.length ? baixo[0] : null);
  const ordem = { abaixo: 0, igual: 1, acima: 2 };
  return out.sort((a, b) => ordem[a.nivel] - ordem[b.nivel]);
};
R.fixar = function(d, c){ d.rival = { ano: Dono.p.ano, id: c.id, nome: c.nome, nivel: c.nivel, v: 0, d: 0, ult: [] }; return d.rival; };
/* a escolha chega antes da primeira corrida */
R.abrir = function(){
  const p = Dono.p; if(p.fase !== 'temporada' || !Dono.Metas || p.rivalAno === p.ano) return;
  const d = Dono.Metas.vitrine(); if(!d || !d.C || !d.C.temporada || d.C.temporada.round > 0) return;
  const L = R.candidatas(d); if(!L.length) return;
  p.rivalAno = p.ano;
  const meio = L.find(c => c.nivel === 'igual') || L[0];
  const lugar = Dono.em(d, C => Dono.Decisoes.lugar(C, Chefe.forca()));
  const e = Dono.Decisoes.doDono() && Dono.Eventos.abrir({ tipo: 'rival', ref: d.id, titulo: 'O rival do ano', semanas: 3, padrao: meio.nivel, dados: { div: d.id, L },
    txt: 'A imprensa quer saber quem a ' + d.nome + ' quer bater este ano. O nosso carro é o ' + lugar + 'º em ritmo. Cada corrida vale um ponto para quem chegar na frente.',
    ops: L.map(c => { const x = R.premio(d, c.nivel); return { k: c.nivel, t: c.nome, d: 'Tem o ' + c.lugar + 'º carro em ritmo. Ganhar o ano: reputação esportiva +' + virg(x.esp) + ', popularidade +' + virg(x.pop) + ' e ' + fmt(x.din) + '. Perder: reputação esportiva −' + virg(-x.perde) + '.' }; }) });
  if(!e) R.fixar(d, meio);
};
Dono.Eventos.TIPOS.rival = { resolver(e, k){
  const d = Dono.Div.porId(e.dados.div), c = e.dados.L.find(x => x.nivel === k); if(!d || d.status !== 'ativa' || !c) return '';
  const r = R.fixar(d, c);
  Dono.noticia('A ' + d.nome + ' escolheu o rival do ano: a ' + r.nome + '.', '', { div: d.id });
  return 'O rival do ano é a ' + r.nome + '. O placar começa na próxima corrida.';
} };
/* a corrida terminou: quem chegou na frente leva o ponto */
R.contar = function(d, rel){
  const r = R.de(d); if(!r || !rel || !rel.nossos) return;
  const pos = rel.nossos.filter(n => n.pos && !n.dnf).map(n => n.pos), eu = pos.length ? Math.min(...pos) : null;
  const ela = rel._melhores && rel._melhores[r.nome] != null ? rel._melhores[r.nome] : null;
  const res = eu == null && ela == null ? 0 : ela == null || (eu != null && eu < ela) ? 1 : -1;
  if(res > 0) r.v++; else if(res < 0) r.d++;
  r.ult = r.ult.concat(res).slice(-30);
  rel.rival = { nome: r.nome, res, eu, ela, v: r.v, d: r.d };
};
/* na metade do campeonato, com o placar ainda vivo, vem a provocação */
R.meio = function(){
  const p = Dono.p, x = R.daVitrine(); if(p.fase !== 'temporada' || !x || x.r.meio || !Dono.Decisoes.doDono()) return;
  const { d, r } = x, sea = d.C && d.C.temporada; if(!sea || sea.calendar.length < 6 || sea.round < Math.floor(sea.calendar.length / 2)) return;
  r.meio = true;
  const falta = sea.calendar.length - sea.round; if(Math.abs(r.v - r.d) >= falta) return;
  const pr = R.premio(d, r.nivel, true), custo = Dono.arred(Dono.Decisoes.mesDe(d) * .3, 1000);
  Dono.Eventos.abrir({ tipo: 'rivalMeio', ref: d.id, titulo: 'A ' + r.nome + ' quer dobrar a aposta', semanas: 3, dados: { div: d.id, custo },
    txt: 'Metade do ano e ' + R.placar(r) + ' no duelo. O dono da ' + r.nome + ' propôs, na frente das câmeras, dobrar o que está em jogo. Faltam ' + falta + ' corridas.',
    ops: [{ k: 'dobrar', t: 'Dobrar', d: 'Ganhar o ano passa a valer reputação esportiva +' + virg(pr.esp) + ' e ' + fmt(pr.din) + '. Perder custa ' + virg(-pr.perde) + ' de reputação.' },
      { k: 'tirar', t: 'Tirar um engenheiro deles', d: 'Custa ' + fmt(custo) + '. Ritmo +4 por seis semanas; reputação empresarial −1.' },
      { k: 'nao', t: 'Deixar como está', d: 'O duelo segue valendo o mesmo.' }] });
};
Dono.Eventos.TIPOS.rivalMeio = { resolver(e, k){
  const d = Dono.Div.porId(e.dados.div), r = R.de(d); if(!r || d.status !== 'ativa') return '';
  if(k === 'dobrar'){ r.dobro = true; return 'Aposta dobrada com a ' + r.nome + '. Está ' + R.placar(r) + '.'; }
  if(k === 'tirar'){
    const falta = Dono.Decisoes.pagar(d, e.dados.custo, 'o engenheiro da ' + r.nome); if(falta) return falta;
    Dono.Fin.naDivisao(d, 'staff', -e.dados.custo, 'Engenheiro da ' + r.nome); Dono.Decisoes.efeito(d, 4, 6, 'engenheiro da ' + r.nome); Dono.Rep.mexer('empresarial', -1, 'engenheiro tirado de um rival');
    return 'Um engenheiro da ' + r.nome + ' trocou de box e trouxe o caderno.';
  }
  return 'O duelo com a ' + r.nome + ' segue como estava.';
} };
R.placar = r => r.v + ' a ' + r.d;
/* a última corrida fecha o duelo (antes do balanço, para o bônus entrar nas contas do ano) */
R.fechar = function(so){
  const p = Dono.p;
  (so ? [so] : Dono.Div.ativas()).forEach(d => {
    const r = R.de(d); if(!r || r.fim || !(r.v + r.d)) return;
    const x = R.premio(d, r.nivel, r.dobro); r.fim = r.v > r.d ? 'v' : r.v < r.d ? 'd' : 'e';
    if(r.fim === 'v'){
      Dono.Rep.mexer('esportiva', x.esp, 'o rival do ano ficou para trás'); Dono.Rep.mexer('popularidade', x.pop, 'o rival do ano ficou para trás');
      if(x.din > 0) Dono.Fin.naDivisao(d, 'patrocinio', x.din, 'Bônus pelo duelo do ano');
      r.din = x.din; Dono.noticia('Duelo do ano ganho: ' + R.placar(r) + ' sobre a ' + r.nome + '.', 'g', { div: d.id });
    } else if(r.fim === 'd'){
      Dono.Rep.mexer('esportiva', x.perde, 'o rival do ano ficou na frente'); Dono.em(d, () => Chefe.titulares().forEach(y => Chefe.mexerMoral(y, -3, 'duelo do ano perdido')));
      Dono.noticia('Duelo do ano perdido: ' + R.placar(r) + ' para a ' + r.nome + '.', 'rd', { div: d.id });
    } else Dono.noticia('O duelo do ano com a ' + r.nome + ' terminou empatado em ' + R.placar(r) + '.', '', { div: d.id });
    p.rivais = (p.rivais || []).concat({ ano: p.ano, div: d.nome, nome: r.nome, nivel: r.nivel, v: r.v, d: r.d, fim: r.fim, dobro: !!r.dobro, din: r.din || 0 }).slice(-40);
  });
};

R.ligar = function(){
  if(R._ligado || !Dono.Jogo || !Dono.Div) return; R._ligado = true;
  const correr0 = Dono.Div.correr;
  Dono.Div.correr = function(d){ const r = correr0.apply(Dono.Div, arguments); try { R.contar(d, r); const s = d && d.C && d.C.temporada; if(r && s && s.round >= s.calendar.length){ R.fechar(d); if(r.rival && d.rival) r.rival.fim = d.rival.fim || null; } } catch(e){ console.error(e); } return r; };
  const J = Dono.Jogo, semana0 = J.semana, bal0 = J.balanco;
  J.semana = function(){ const r = semana0.apply(J, arguments); try { if(Dono.p && !Dono.p.fim){ R.abrir(); R.meio(); } } catch(e){ console.error(e); } return r; };
  J.balanco = function(){ try { R.fechar(); } catch(e){ console.error(e); } return bal0.apply(J, arguments); };
};
const ligar0 = Dono.Jogo && Dono.Jogo.ligar;
if(ligar0) Dono.Jogo.ligar = function(){ const r = ligar0.apply(Dono.Jogo, arguments); R.ligar(); return r; };
})();
