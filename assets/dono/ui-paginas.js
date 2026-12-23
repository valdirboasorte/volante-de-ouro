/* ═══ MODO PROPRIETÁRIO · as páginas das 14 áreas ═══
   Cada página devolve { titulo, sub, chips, html }. As ações ficam em
   Dono.UI.a (chamadas pelos botões) e sempre passam por Dono.UI.fazer, que
   salva de vez em quando e redesenha. */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const E = Dono.esc;
const U = Dono.UI;
const A = U.a = {};
const P = U.PAGINAS = U.PAGINAS || {};
const f = v => U.f(v);
const js = v => JSON.stringify(v).replace(/"/g, '&quot;');
U.tipoPista = t => ({ oval: 'ovais', fast: 'circuitos rápidos', street: 'circuitos de rua', tech: 'circuitos técnicos', road: 'circuitos mistos', mixed: 'circuitos mistos' })[t] || (typeof TIPO_NOME !== 'undefined' && TIPO_NOME[t]) || t;
const bloco = (titulo, corpo, o) => { o = o || {}; return `<section class="chx-p ${o.cls || ''}">${o.cab || o.ir ? `<div class="chx-p-cab"><h2>${o.ir ? `<button class="chx-ir" onclick="Dono.UI.ir('${o.ir}'${o.arg != null ? ', ' + js(o.arg) : ''})">${titulo}</button>` : titulo}</h2>${o.cab ? `<p>${o.cab}</p>` : ''}</div>` : `<h2>${titulo}</h2>`}${corpo}</section>`; };
const linha = (cols, cls) => `<div class="chx-g ${cls || ''}">${cols.join('')}</div>`;
const vazio = (t, d, acao) => `<div class="chx-vazio"><h2>${t}</h2><p>${d}</p>${acao || ''}</div>`;
const div0 = () => Dono.Div.ativas()[0] || null;
const divDe = id => (id && Dono.Div.porId(id)) || null;
const corDa = d => Dono.p.org.cores.p;
/* ações sem volta pedem um segundo clique no mesmo botão (sem janela do navegador) */
U._arm = null;
U.armado = k => U._arm === k;
U.confirmar = function(k, fn){
  if(U._arm === k){ U._arm = null; fn(); return; }
  U._arm = k; U.render();
  clearTimeout(U._armT); U._armT = setTimeout(() => { if(U._arm === k){ U._arm = null; U.render(); } }, 5000);
};
const perigo = (k, rot, click) => `<button class="dn-bt perigo${U.armado(k) ? ' armado' : ''}" onclick="${click}">${U.armado(k) ? 'Confirmar: ' + rot.toLowerCase() + '?' : rot}</button>`;

/* ═══ O ANO EM FAIXAS ═══ */
U.faixas = function(){
  const p = Dono.p, ano = p.ano;
  const lanes = Dono.Div.ativas();
  /* os meses no alto */
  let meses = '', ini = 1;
  for(let w = 1; w <= 53; w++){
    const m = w <= 52 ? Dono.mesDaSemana(ano, w) : 13;
    const m0 = Dono.mesDaSemana(ano, ini);
    if(m !== m0 || w === 53){ meses += `<div class="dn-mes" style="grid-column:${ini + 1} / ${w + 1}">${E(Dono.nomeMes(m0, true))}</div>`; ini = w; }
  }
  const sem = w => 'dn-sem' + (w < Dono.SEM_INI ? ' inv' : '') + (w === p.sem ? ' agora' : '') + (w < p.sem ? ' passou' : '');
  const laneDiv = d => {
    const sea = d.C && d.C.temporada;
    const porSem = {};
    if(sea && d.cal && d.cal.length){
      d.cal.forEach((e, i) => { (porSem[e.sem] = porSem[e.sem] || []).push({ e, i }); });
    } else if(p.fase === 'inverno'){
      /* no inverno, as etapas previstas (o número de corridas da categoria) */
      const n = Dono.em(d, C => { try { return Chefe.ehTopo() ? (calendarFor(C.ano, Chefe.sk()) || []).length : Chefe.corridasJunior(); } catch(e){ return 0; } });
      for(let i = 0; i < n; i++){ const w = Dono.semanaDaEtapa(i, n); (porSem[w] = porSem[w] || []).push({ prev: true, i }); }
    }
    let cels = '';
    for(let w = 1; w <= 52; w++){
      const L = porSem[w];
      let c = '';
      if(L){
        const x = L[L.length - 1];
        if(x.prev) c = `<span class="dn-cel vem prev" title="Etapa ${x.i + 1} (prevista)" aria-label="Etapa ${x.i + 1} (prevista)">${x.i + 1}</span>`;
        else if(sea && x.i < sea.round){
          const rel = (d.relat || [])[x.i];
          const ps = rel ? rel.nossos.map(n => n.pos).filter(Boolean) : [];
          const best = ps.length ? Math.min(...ps) : null;
          const cls = best === 1 ? 'p1' : best && best <= 3 ? 'pod' : rel && rel.pts > 0 ? 'pts' : best ? '' : 'dnf';
          c = `<button class="dn-cel ${cls}" title="${best ? 'melhor carro em ' + best + 'º' : 'sem carro na chegada'} · ${E(Dono.nomeGP(x.e.gp))}" aria-label="${best ? 'melhor carro em ' + best + 'º' : 'sem carro na chegada'} · ${E(Dono.nomeGP(x.e.gp))}" onclick="Dono.UI.ir('resultados', ${js({ div: d.id, r: x.i })})">${best || 'A'}</button>`;
        } else c = `<span class="dn-cel vem" title="${E(Dono.txData(ano, w))} · ${E(Dono.nomeGP(x.e.gp))}" aria-label="${E(Dono.txData(ano, w))} · ${E(Dono.nomeGP(x.e.gp))}">${x.i + 1}</span>`;
      }
      cels += `<div class="${sem(w)}">${c}</div>`;
    }
    return `<div class="dn-lane-n"><span data-i18n-ignore>${E(d.nome)}</span></div><div class="dn-lane-pad"></div>${cels}`;
  };
  /* a faixa do grupo: obras, prazos, compromissos, o começo e o fim do ano */
  const ag = {};
  p.agenda.filter(x => !x.feito && x.ano === ano).forEach(x => { ag[x.sem] = ag[x.sem] || 'ag'; if(x.tipo === 'obra') ag[x.sem] = 'obra'; });
  (p.obras || []).filter(o => o.ano === ano).forEach(o => { ag[o.sem] = 'obra'; });
  Dono.Eventos.abertos().forEach(e => { if(e.prazo && e.prazo.ano === ano) ag[e.prazo.sem] = 'prazo'; });
  ag[Dono.SEM_INI] = ag[Dono.SEM_INI] || 'temporada';
  let cg = '';
  const rotAg = { obra: 'Obra fica pronta', prazo: 'Prazo de uma decisão', temporada: 'Começo da temporada', ag: 'Compromisso' };
  for(let w = 1; w <= 52; w++) cg += `<div class="${sem(w)}">${ag[w] ? `<span class="dn-cel ${ag[w]}" role="img" title="${rotAg[ag[w]]}" aria-label="${rotAg[ag[w]]}"></span>` : ''}</div>`;
  return `<section class="dn-ano"><div class="dn-ano-cab"><h2>${ano}, semana a semana</h2><p>${E(Dono.txData(ano, p.sem))} · ${p.fase === 'inverno' ? 'inverno: contratos, orçamento e obras' : p.fase === 'temporada' ? 'temporada em andamento' : 'balanço do ano'}</p></div>
    <div class="dn-faixas" tabindex="0" role="region" aria-label="O ano em faixas: uma linha por divisão e uma do grupo"><div class="dn-faixas-in">
      <div class="dn-canto"></div>${meses}
      ${lanes.map(laneDiv).join('')}
      <div class="dn-lane-n grupo"><span>Grupo</span></div><div class="dn-lane-pad"></div>${cg}
    </div></div>
    <p class="dn-legenda"><span><i class="p1"></i>vitória</span><span><i></i>resultado (melhor carro)</span><span><i class="vem"></i>etapa por correr</span>${p.fase === 'inverno' ? '<span><i class="vem prev"></i>prevista</span>' : ''}<span><i class="obra"></i>obra pronta</span><span><i class="prazo"></i>prazo de decisão</span><span><i class="ag"></i>compromisso</span><span><i class="temporada"></i>começo da temporada</span><span>A: nenhum carro chegou</span></p>
    ${lanes.length ? '' : '<p class="dn-nota">Sem divisões, o ano só tem a faixa do grupo. Abra ou compre uma divisão na expansão.</p>'}</section>`;
};

/* ═══ A VOLTA DO ANO ═══ a temporada como uma volta: uma pista por divisão, as etapas como
   curvas numeradas coloridas pelo resultado (as cores da cronometragem), o inverno como o
   pit lane hachurado e o carro da organização na semana de hoje */
U.volta = function(){
  const p = Dono.p, ano = p.ano;
  const lanes = Dono.Div.ativas();
  const pc = w => ((w - .5) / 52 * 100).toFixed(2);
  const ini = ((Dono.SEM_INI - 1) / 52 * 100).toFixed(2) + '%';
  const feito = p.fase === 'balanco' ? 1 : Math.max(0, Math.min(1, (p.sem - .5) / 52));
  let meses = '', m0 = 0;
  for(let w = 1; w <= 52; w++){ const m = Dono.mesDaSemana(ano, w); if(m !== m0){ meses += `<span style="left:${pc(w + 1.5)}%">${E(Dono.nomeMes(m, true))}</span>`; m0 = m; } }
  const carroX = p.fase === 'balanco' ? 100 : +pc(p.sem);
  const carro = `<span class="dn-volta-carro${carroX > 86 ? ' fim' : ''}" style="--x:${carroX}%" data-sigla="${E(p.org.abrev || '')}" aria-hidden="true"><b>Semana ${p.sem}</b></span>`;
  const linha = (rot, marcas, cls, dica, traduz) => `<div class="dn-volta-lin ${cls || ''}"><b${traduz ? '' : ' data-i18n-ignore'}${dica ? ` title="${dica}"` : ''}>${rot}</b><div class="dn-volta-pista" style="--ini:${ini};--feito:${feito}"><div class="dn-volta-asf"><span class="dn-volta-inv"></span><span class="dn-volta-feito"></span><span class="dn-volta-ch"></span></div>${marcas}${carro}</div></div>`;
  const marcasDiv = d => {
    const sea = d.C && d.C.temporada;
    let L = [];
    if(sea && d.cal && d.cal.length) L = d.cal.map((e, i) => ({ e, i, w: e.sem }));
    else if(p.fase === 'inverno'){
      const n = Dono.em(d, C => { try { return Chefe.ehTopo() ? (calendarFor(C.ano, Chefe.sk()) || []).length : Chefe.corridasJunior(); } catch(e){ return 0; } });
      for(let i = 0; i < n; i++) L.push({ prev: true, i, w: Dono.semanaDaEtapa(i, n) });
    }
    /* calendário cheio (corridas em semanas seguidas): marcas estreitas, e a posição embaixo só onde
       cabe, com preferência para pontos, pódios e vitórias */
    const denso = L.some((x, i) => i && x.w - L[i - 1].w < 2);
    const melhorDe = i => { const r = (d.relat || [])[i], ps = r ? r.nossos.filter(n => n.pos && !n.dnf).map(n => n.pos) : []; return { b: ps.length ? Math.min(...ps) : null, pts: r ? r.pts > 0 : false }; };
    const comRot = [];
    if(denso && sea) L.filter(x => !x.prev && x.i < sea.round).map(x => Object.assign({ w: x.w }, melhorDe(x.i))).sort((a, b) => (b.pts - a.pts) || (a.b || 99) - (b.b || 99) || b.w - a.w).forEach(x => { if(comRot.every(w => Math.abs(w - x.w) >= 2)) comRot.push(x.w); });
    const marcas = L.map(x => {
      const st = `style="left:${pc(x.w)}%"`;
      if(x.prev) return `<span class="dn-volta-et vem" ${st} role="img" aria-label="Etapa ${x.i + 1} (prevista)" title="Etapa ${x.i + 1} (prevista)">${x.i + 1}</span>`;
      if(sea && x.i < sea.round){
        const rel = (d.relat || [])[x.i];
        const ps = rel ? rel.nossos.filter(n => n.pos && !n.dnf).map(n => n.pos) : [];
        const best = ps.length ? Math.min(...ps) : null;
        const cls = best === 1 ? 'p1' : best && best <= 3 ? 'pod' : rel && rel.pts > 0 ? 'pts' : best ? 'fora' : 'dnf';
        const rot = (best ? 'melhor carro em ' + best + 'º' : 'sem carro na chegada') + ' · ' + Dono.nomeGP(x.e.gp);
        return `<button class="dn-volta-et ${cls}${U._virar && x.i === sea.round - 1 ? ' novo' : ''}" ${st} title="${E(rot)}" aria-label="${E(rot)}" onclick="Dono.UI.ir('resultados', ${js({ div: d.id, r: x.i })})">${x.i + 1}${!denso || comRot.indexOf(x.w) >= 0 ? `<i aria-hidden="true">${best ? 'P' + best : 'AB'}</i>` : ''}</button>`;
      }
      const rot = Dono.txData(ano, x.w) + ' · ' + Dono.nomeGP(x.e.gp);
      return `<span class="dn-volta-et vem" ${st} role="img" title="${E(rot)}" aria-label="${E(rot)}">${x.i + 1}</span>`;
    }).join('');
    return denso ? `<div class="dn-volta-denso">${marcas}</div>` : marcas;
  };
  /* o grupo: obras, prazos e compromissos do ano */
  const ag = {};
  p.agenda.filter(x => !x.feito && x.ano === ano).forEach(x => { ag[x.sem] = ag[x.sem] || 'ag'; if(x.tipo === 'obra') ag[x.sem] = 'obra'; });
  (p.obras || []).filter(o => o.ano === ano).forEach(o => { ag[o.sem] = 'obra'; });
  Dono.Eventos.abertos().forEach(e => { if(e.prazo && e.prazo.ano === ano) ag[e.prazo.sem] = 'prazo'; });
  const rotAg = { obra: 'Obra fica pronta', prazo: 'Prazo de uma decisão', ag: 'Compromisso' };
  const evs = Object.keys(ag).map(w => `<span class="dn-volta-ev ${ag[w]}" style="left:${pc(+w)}%" role="img" title="${rotAg[ag[w]]} · ${E(Dono.txData(ano, +w))}" aria-label="${rotAg[ag[w]]} · ${E(Dono.txData(ano, +w))}"></span>`).join('');
  const fase = p.fase === 'inverno' ? 'inverno: contratos, orçamento e obras' : p.fase === 'temporada' ? 'temporada em andamento' : 'balanço do ano';
  return `<section class="dn-volta" role="region" aria-label="A volta de ${ano}: uma pista por divisão">
    <div class="dn-volta-cab"><h2>A volta de ${ano}</h2><p>Semana ${p.sem} de 52 · ${E(Dono.txData(ano, p.sem))} · ${fase}</p></div>
    <div class="dn-volta-rolo"><div class="dn-volta-in">
      <div class="dn-volta-lin dn-volta-cabm"><b></b><div class="dn-volta-meses" aria-hidden="true">${meses}</div></div>
      ${lanes.map(d => linha(lanes.length > 1 ? E(d.cat) : E(d.nome), marcasDiv(d), '', E(d.nome), lanes.length > 1)).join('')}
      <div class="dn-volta-lin grupo"><b>Grupo</b><div class="dn-volta-grupo">${evs}</div></div>
    </div></div>
    <p class="dn-volta-leg"><span><i class="p1"></i>vitória</span><span><i class="pod"></i>pódio</span><span><i class="pts"></i>pontos</span><span><i class="fora"></i>sem pontos</span><span><i class="dnf"></i>nenhum carro chegou</span><span><i class="vem"></i>etapa por correr</span><span><i class="ev-obra"></i>obra pronta</span><span><i class="ev-prazo"></i>prazo de decisão</span></p>
    ${lanes.length ? '' : '<p class="dn-nota">Sem divisões, o ano só tem a linha do grupo. Abra ou compre uma divisão na expansão.</p>'}</section>`;
};
/* as faixas abrem na semana atual (no celular e em telas estreitas, o ano não cabe inteiro) */
U.rolarFaixas = function(){
  const box = document.querySelector('.dn-faixas'), cur = box && box.querySelector('.dn-sem.agora');
  if(box && cur && box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, cur.offsetLeft - box.clientWidth * .4);
  const rolo = document.querySelector('.dn-volta-rolo');
  if(rolo && rolo.scrollWidth > rolo.clientWidth + 4){ const p = Dono.p; rolo.scrollLeft = Math.max(0, rolo.scrollWidth * Math.min(1, p.sem / 52) - rolo.clientWidth * .45); }
};
/* ═══ VISÃO GERAL ═══ */
P.visao = function(){
  const p = Dono.p;
  const caixa = Dono.Fin.caixaTotal(), a = Dono.Fin.doAno(p.ano), divida = Dono.Fin.dividaTotal();
  const chips = [U.chip('Caixa do grupo', f(caixa), null, caixa < 0 ? 'neg' : ''), U.chip('Receita do ano', f(a.tr)),
    U.chip('Valor da marca', f(Dono.Rep.valorMarca())), U.chip('Dívida', f(divida), null, divida > 0 ? 'neg' : '')];
  const divs = Dono.Div.ativas();
  const torre = divs.length ? `<ul class="dn-torre">${divs.map(d => {
    const sea = d.C.temporada, tp = Dono.Pessoal.chefeDe(d);
    const pos = sea && sea.round ? Dono.em(d, () => Chefe.posConstrutores(sea, 'EU')) : d.ultimoBalanco ? d.ultimoBalanco.pos : null;
    const n = sea ? sea.teams.length : d.ultimoBalanco ? d.ultimoBalanco.n : null;
    const prox = d.cal && sea ? d.cal[sea.round] : null;
    return `<li class="com-foto">${U.miniSerie ? U.miniSerie(d) : ''}<div><b data-i18n-ignore>${E(d.nome)}</b><span>${E(d.cat)} · ${tp ? E(tp.nome) + (tp.interino ? ' (interino)' : '') : 'sem chefe'}</span></div>
      <div class="c3"><span>${prox ? E(Dono.txData(p.ano, prox.sem, true)) + ' · ' + E(Dono.nomeGP(prox.gp)) : p.fase === 'inverno' ? 'Inverno' : sea ? 'Temporada encerrada' : '—'}</span></div>
      <em>${pos ? pos + 'º' : '—'}${n ? `<small> /${n}</small>` : ''}</em>
      <div class="c5"><span class="${d.C.caixa < 0 ? 'neg' : ''}">Caixa ${f(d.C.caixa)}</span></div>
      <button class="dn-bt" onclick="Dono.UI.ir('divisoes', '${d.id}')">Abrir</button></li>`; }).join('')}</ul>${U.creditos ? U.creditos([...new Set(divs.map(d => d.sk))].map(k => [SERIES[k].name, 'serie-' + k])) : ''}`
    : `<p class="dn-nota">A organização ainda não tem divisão esportiva. ${p.participacoes.length ? 'Por enquanto ela vive das participações.' : ''} Abra ou compre uma na expansão.</p>`;
  /* o que vem */
  const vem = Dono.Agenda.proximos(3);
  const rot = U.rotuloAvancar();
  const pend = [];
  divs.forEach(d => {
    const tp = Dono.Pessoal.chefeDe(d);
    if(!tp || tp.interino) pend.push({ t: d.nome + ' sem chefe de equipe efetivo', d: 'Um interino está no cargo. Contrate um chefe na área de funcionários.', ir: ['pessoal', { cargo: 'chefe', div: d.id }] });
    if(p.fase === 'inverno'){
      const falta = Dono.em(d, () => Chefe.pendencias());
      if(falta.length) pend.push({ t: d.nome + ': ' + Dono.Div.faltaTxt(d, falta)[0], d: d.politica.autonomia === 'dono' ? 'Você escolhe os pilotos (autonomia do chefe: só operação).' : 'O chefe resolve até o começo da temporada, ou você decide antes.', ir: ['pilotos', { div: d.id }] });
    }
  });
  /* o orçamento do ano sai da holding na abertura: se não couber, o aviso vem antes, não na notícia do dia */
  if(p.fase === 'inverno'){
    const pede = Dono.Div.ativas().reduce((s, d) => s + Math.max(0, (d.politica.orcamento || 0) - Math.max(0, d.C.caixa)), 0), tem = Math.max(0, p.fin.caixa);
    if(pede > tem * 1.02 + 1000) pend.push({ t: 'Faltam ' + f(pede - tem) + ' para o orçamento do ano', d: 'As divisões pedem ' + f(pede) + ' na abertura da temporada e a holding tem ' + f(tem) + '. Corte o orçamento, busque patrocínio ou contrate mais barato.', ir: ['financas'] });
  }
  const mesa = Dono.Patro.mesa().length;
  if(mesa) pend.push({ t: mesa + (mesa === 1 ? ' proposta de patrocínio na mesa' : ' propostas de patrocínio na mesa'), d: 'Valem por algumas semanas.', ir: ['patrocinio'] });
  const prox = `<section class="chx-p dn-prox"><h2>${p.fase === 'balanco' ? 'Ano fechado' : p.fase === 'inverno' ? 'Inverno de ' + p.ano : 'Próximos dias'}</h2>
    <div class="dn-semana"><span>Semana</span><b>${p.sem}</b><span><span>de ${52}</span> · ${E(Dono.txData(p.ano, p.sem, true))}</span></div>
    ${p.fim ? '' : `<button class="btn btn-gold chx-acao" onclick="Dono.UI.avancar()">${E(rot.longo)}</button>
    ${p.fase !== 'balanco' ? `<button class="btn btn-ghost chx-acao2" onclick="Dono.UI.a.semana()">Avançar só uma semana</button>` : `<button class="btn btn-ghost chx-acao2" onclick="Dono.UI.ir('historia','balanco')">Ver o balanço</button>`}`}
    <ul class="dn-vem">${vem.length ? vem.map(x => `<li><small>${Dono.txData(x.ano, x.sem, true)}</small><span>${x.cc ? U.flag(x.cc) : ''}${E(x.txt)}${x.div ? ' · <span data-i18n-ignore>' + E((divDe(x.div) || {}).nome || '') + '</span>' : ''}</span></li>`).join('') : '<li><small></small><span>Nada marcado.</span></li>'}</ul>
    <p class="dn-nota">${p.fase === 'inverno' ? 'A temporada começa na semana ' + Dono.SEM_INI + ' (' + Dono.txData(p.ano, Dono.SEM_INI, true) + '). Até lá: contratos, orçamento, obras e patrocínio.' : p.fase === 'balanco' ? 'O balanço do ano está na área de história.' : 'Avançar leva até o próximo acontecimento: uma corrida, uma decisão nova ou o fim do mês.'}</p></section>`;
  if(Dono.Decisoes) Dono.Decisoes.refrescar();
  const decs = Dono.Eventos.abertos();
  const decHTML = bloco('Decisões', (decs.length ? decs.map(U.decisaoHTML).join('') : '') +
    (pend.length ? `<div class="chx-tarefas">${pend.map(x => `<button class="chx-tarefa" onclick="Dono.UI.ir('${x.ir[0]}'${x.ir[1] ? ', ' + js(x.ir[1]) : ''})"><span class="st pend">!</span><div><b>${E(x.t)}</b><span>${E(x.d)}</span></div><span class="chev" aria-hidden="true"></span></button>`).join('')}</div>` : '') +
    (!decs.length && !pend.length ? `<p class="dn-nota">${Dono.Fds && Dono.Fds.parado() ? 'Na mesa, só o fim de semana de corrida, aqui em cima.' : 'Nada esperando por você agora.'}</p>` : ''), { cab: decs.length + pend.length ? (decs.length + pend.length) + ' em aberto' : '' }) + U.desfechosHTML();
  /* finanças e reputação */
  const meses = U.grafMeses(p.ano, 150);
  const fin = bloco('Finanças', `${U.radarHTML()}${meses}<dl class="chx-num"><div><dt>Receita do ano</dt><dd>${f(a.tr)}</dd></div><div><dt>Despesa do ano</dt><dd>${f(-a.td)}</dd></div><div class="${a.resultado < 0 ? 'neg' : ''}"><dt>Resultado</dt><dd>${f(a.resultado)}</dd></div></dl>`, { ir: 'financas', cab: 'Holding ' + f(p.fin.caixa) });
  const r = p.rep;
  const rep = bloco('Reputação', `<div class="chx-barras">${U.barra('Esportiva', r.esportiva)}${U.barra('Popularidade', r.popularidade)}${U.barra('Empresarial', r.empresarial)}${U.barra('Capacidade técnica', r.tecnica)}</div>`, { ir: 'organizacao' });
  const news = bloco('Notícias', `<ul class="chx-news">${p.noticias.slice(0, 7).map(n => `<li class="${n.tipo}">${E(n.txt)}<small>${E(Dono.txDataAno(n.ano, n.sem))}</small></li>`).join('') || '<li>Nada ainda.</li>'}</ul>`, { ir: 'mercado' });
  const pat = bloco('Patrocinadores', divs.length ? `<ul class="dn-linhas">${divs.map(d => { const at = Dono.Patro.ativos(d); const total = Dono.Patro.espacosDe(d).length;
      return `<li><div><b data-i18n-ignore>${E(d.nome)}</b><span>${at.length} de ${total} espaços vendidos</span>${at.length ? '<span class="dn-logos" data-i18n-ignore>' + at.slice(0, 4).map(c => { const m = Dono.Patro.marca(c.marca); return U.logoMarca(m, 'p') || E(m.nome); }).join('') + '</span>' : ''}</div><em>${f(at.reduce((s, c) => s + c.valor, 0))}</em></li>`; }).join('')}</ul>` : '<p class="dn-nota">Sem divisão, sem carro para vender.</p>', { ir: 'patrocinio', cab: mesa ? mesa + ' na mesa' : '' });
  return { titulo: 'Visão geral', tituloHTML: `<span data-i18n-ignore>${E(p.org.nome)}</span>`, sub: `<span>Visão geral</span> · ${E((Dono.Org.TIPOS[p.tipo] || {}).n || '')} · ${E(U.pais(p.org.cc))} · <span>fundada em ${p.org.fundada}</span>`, chips,
    /* no fim de semana de corrida, a corrida vem primeiro e com a largura toda */
    html: U.volta() + (Dono.Fds && Dono.Fds.parado() ? U.fdsHTML() : '') + linha([`<div class="chx-col">${bloco('Divisões', torre, { ir: 'divisoes', cab: divs.length + (divs.length === 1 ? ' divisão' : ' divisões') })}${U.rivalHTML()}${U.metasHTML()}${fin}${pat}</div>`, `<div class="chx-col dn-agora">${decs.length ? decHTML + prox : prox + decHTML}</div>`], 'chx-visao') + linha([rep, news], 'chx-2'), depois: U.rolarFaixas };
};
/* ═══ O FIM DE SEMANA ═══ o grid real e a ordem do dono para o domingo */
U.fdsHTML = function(){
  const L = Dono.Fds ? Dono.Fds.desta() : [];
  if(!L.length) return '';
  const sob = n => { try { return Engine.sobrenome(n); } catch(e){ return n; } };
  const blocos = L.map(x => {
    const d = x.d, g = Dono.Fds.grid(d), ord = Dono.Fds.ordemDe(d), n1 = Dono.Fds.n1De(d);
    const chuva = Math.round((x.et.rainP || 0) * 100);
    const ops = Object.keys(Dono.Fds.ORDENS).map(k => `<button class="dn-bt" aria-pressed="${ord === k}" onclick="Dono.UI.a.fdsOrdem('${d.id}','${k}')">${E(Dono.Fds.ORDENS[k].n)}</button>`).join('');
    const largam = g.filter(c => !c.fora && c.pid);
    const eq = largam.length >= 2 ? `<div class="dn-fds-linha"><span>Ordem de equipe</span><div class="dn-bts"><button class="dn-bt" aria-pressed="${!n1}" onclick="Dono.UI.a.fdsN1('${d.id}','')">Corrida livre</button>${largam.map(c => `<button class="dn-bt" aria-pressed="${n1 === c.pid}" onclick="Dono.UI.a.fdsN1('${d.id}','${c.pid}')"><span>Favorecer</span> <span data-i18n-ignore>${E(sob(c.nome))}</span></button>`).join('')}</div></div>` : '';
    const aposta = U.grandeHTML(d) || U.cartaHTML(d);
    return `<div class="dn-fds${aposta ? ' larga' : ''}">
      <div class="dn-fds-cab"><b>${U.gpHTML(x.et.gp)}</b><span><span data-i18n-ignore>${E(d.nome)}</span> · <span>etapa ${x.r + 1} de ${x.n}</span> · <span>${chuva}% de chance de chuva</span>${(() => { const F = Dono.Fds.forca(d); return F ? ` · <span>o carro é o ${F.carro}º de ${F.n} em ritmo</span> · <span>a dupla de pilotos é a ${F.pilotos}ª de ${F.n}</span>` : ''; })()}</span></div>
      <div class="dn-fds-lado"><ol class="dn-fds-grid">${g.map((c, i) => `<li style="--i:${i}" class="${c.rival ? 'rival' : ''}"><span class="dn-fds-pos${c.fora ? ' fora' : ''}">${c.fora ? 'NL' : c.grid || '—'}</span><b data-i18n-ignore>${E(c.nome)}</b><small>${c.rival ? '<span data-i18n-ignore>' + E(c.equipe) + '</span>' : c.fora ? 'não larga' : '<span>larga em ' + c.grid + 'º</span>'}${c.lugar ? ' · <span>no lugar de ' + E(sob(c.lugar)) + '</span>' : ''}</small></li>`).join('') || '<li><b>Nenhum carro inscrito.</b></li>'}</ol>
      <div class="dn-fds-linha"><span>Ordem para o domingo</span><div class="dn-bts">${ops}</div></div>
      <p class="dn-nota">${E(Dono.Fds.ORDENS[ord].txt)}</p>${eq}${Dono.MP && Dono.MP.jovemTL1 ? (() => { const j = Dono.MP.jovemTL1(d); if(!j) return ''; const on = !!d.fdsJovem; return `<div class="dn-fds-linha"><span>Treino livre 1</span><div class="dn-bts"><button class="dn-bt" aria-pressed="${!on}" onclick="Dono.UI.a.fdsJovem('${d.id}', false)">Os titulares</button><button class="dn-bt" aria-pressed="${on}" onclick="Dono.UI.a.fdsJovem('${d.id}', true)">O carro para <span data-i18n-ignore>${E(sob(j.nome))}</span></button></div></div>${on || !(d.relat || []).some(x => x.tl1) ? '<p class="dn-nota">O jovem ganha quilometragem e evolui um pouco; o titular que cede o carro perde ritmo de treino e fica menos contente.</p>' : ''}`; })() : ''}${U.assistirHTML ? U.assistirHTML(d) : ''}</div>${aposta}</div>`;
  }).join('');
  return `<section class="chx-p dn-fds-p" data-cap="s3"><h2>Fim de semana de corrida</h2>${blocos}
    <p class="dn-nota">O grid é a classificação que a pista deu. A ordem vale só para este domingo e depois volta ao normal.</p>
    <button class="chx-mais" onclick="Dono.UI.a.fdsModo('chefe')">Deixar os fins de semana com o chefe</button></section>`;
};
/* a carta do domingo: a situação, as escolhas com o prêmio e o risco, e o placar do ano */
U.cartaHTML = function(d){
  const K = Dono.Cartas, c = K && K.desta(d);
  if(!c) return '';
  const esc = K.opDe(c), pl = K.placar(d);
  const varias = Dono.Div.ativas().length > 1;
  const ops = K.ops(c).map(o => `<button class="dn-carta-op" aria-pressed="${o.k === esc}" onclick="Dono.UI.a.carta('${d.id}','${o.k}')"><b>${E(o.t)}</b>${U.chanceHTML(o.ch)}<span>${E(o.d)}</span></button>`).join('');
  return `<div class="dn-carta"><div class="dn-carta-cab"><h3>${E(K.BARALHO[c.k].titulo)}</h3>${pl.g + pl.p ? `<span>${varias ? '<i data-i18n-ignore>' + E(d.nome) + '</i> · ' : ''}Apostas do ano: ${pl.g} ${pl.g === 1 ? 'ganha' : 'ganhas'}, ${pl.p} ${pl.p === 1 ? 'perdida' : 'perdidas'}${pl.din ? ' · <span>saldo em dinheiro</span> <b class="' + (pl.din > 0 ? 'bom' : 'neg') + '">' + (pl.din > 0 ? '+ ' : '− ') + f(Math.abs(pl.din)) + '</b>' : ''}</span>` : ''}</div>
    <p>${E(K.texto(c))}</p><div class="dn-carta-ops">${ops}</div></div>`;
};
/* a chance de dar certo, com a mesma leitura em todo o modo: verde, neutra ou vermelha */
U.chanceHTML = ch => ch == null ? '' : `<em class="dn-chance ${ch >= .6 ? 'bom' : ch < .35 ? 'ruim' : ''}">${Math.round(ch * 100)}% de dar certo</em>`;
/* a grande corrida do ano: três atos, um de cada vez, e dois medidores */
/* a grande corrida não larga por engano: com decisões do muro em aberto, o primeiro clique só avisa */
U.muroChave = d => d.id + '|' + Dono.p.ano + '|' + Dono.p.sem;
U.muroAberto = function(){
  const G = Dono.Grande; if(!G || !Dono.Fds || !Dono.Fds.parado()) return null;
  const x = Dono.Fds.desta().find(y => { const g = G.desta(y.d); return g && !G.acabou(g); });
  return x ? U.muroChave(x.d) : null;
};
U.grandeHTML = function(d){
  const G = Dono.Grande, g = G && G.desta(d); if(!g) return '';
  const n = g.atos.length, fimA = G.acabou(g), nomes = G.ATO_NOME[g.tipo], pr = G.premio(d);
  const sinal = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
  const ef = r => `<i>ritmo ${r[0] ? sinal(r[0]) : 'igual'}</i><i>carro ${r[1] ? sinal(r[1]) : 'igual'}</i>`;
  const atos = nomes.map((nm, i) => { const a = i < n ? G.contar(g, i) : null;
    return `<li class="${a ? (a.bom === true ? 'bom' : a.bom === false ? 'ruim' : 'feito') : i === n ? 'agora' : ''}"><b>${E(nm)}</b>${a ? `<span>${E(a.op)}</span><span>${E(a.txt)}</span>` : `<span>${i === n ? 'É a sua vez' : 'Ainda por vir'}</span>`}</li>`; }).join('');
  const chega = Math.round(G.chega(d, g) * 100);
  const med = `<dl class="dn-medidores"><div class="${g.ritmo > 0 ? 'bom' : g.ritmo < 0 ? 'ruim' : ''}"><dt>Ritmo ganho</dt><dd>${sinal(g.ritmo) || '0'}</dd></div><div class="${chega >= 80 ? 'bom' : chega < 62 ? 'ruim' : ''}"><dt>Chance de o carro aguentar</dt><dd>${chega}%</dd></div></dl>`;
  let corpo;
  if(fimA) corpo = '<p>Os três atos passaram. Agora é com os pilotos: pode largar.</p>';
  else {
    const s = G.sit(g, n);
    corpo = `<div class="dn-ato" data-ato="${n}"><h4>${E(s.t)}</h4><p>${E(s.x)}</p><div class="dn-carta-ops">${s.ops.map((o, i) => `<button class="dn-carta-op" onclick="Dono.UI.a.grande('${d.id}','${i}')"><b>${E(o.t)}</b>${U.chanceHTML(G.chance(d, o))}<span class="dn-ef"><small>Se der certo</small>${ef(o.bom)}</span><span class="dn-ef"><small>Se der errado</small>${ef(o.ruim)}</span></button>`).join('')}
      <button class="dn-carta-op plano" onclick="Dono.UI.a.grande('${d.id}','plano')"><b>Seguir o plano do box</b><span>Nada muda.</span></button></div></div>`;
  }
  return `<div class="dn-carta dn-grande"><div class="dn-carta-cab"><h3>A grande corrida do ano</h3></div>
    <p>Vitória: ${f(Dono.arred(pr.v, 1000))}. Pódio: ${f(Dono.arred(pr.pod, 1000))}. Entre os dez primeiros: ${f(Dono.arred(pr.pts, 1000))}.</p>
    <ol class="dn-atos">${atos}</ol>${med}${corpo}${!fimA && U._muro === U.muroChave(d) ? `<p class="dn-nota neg">${nomes.length - n === 1 ? 'Falta 1 decisão do muro.' : 'Faltam ' + (nomes.length - n) + ' decisões do muro.'} Largar agora deixa o resto com o plano do box.</p>` : ''}</div>`;
};
/* o resultado aparece no próprio ato, na mesma tela: um aviso no canto só repetiria a frase */
A.grande = (id, op) => U.fazer(() => { Dono.Grande.escolher(divDe(id), op); return ''; });
A.carta = (id, op) => U.fazer(() => Dono.Cartas.escolher(divDe(id), op));
A.fdsOrdem = (id, k) => U.fazer(() => Dono.Fds.ordem(divDe(id), k));
A.fdsJovem = (id, on) => U.fazer(() => { const d = divDe(id); if(!d) return ''; d.fdsJovem = !!on; const j = Dono.MP.jovemTL1(d); return on && j ? 'No treino livre 1, o carro é de ' + j.nome + '.' : 'Os titulares fazem o treino livre 1.'; });
A.fdsN1 = (id, pid) => U.fazer(() => Dono.Fds.n1(divDe(id), pid || null));
A.fdsModo = m => U.fazer(() => { Dono.p.fdsModo = m; return m === 'chefe' ? 'O chefe decide os fins de semana: o avanço não para antes das corridas.' : 'O tempo para antes de cada corrida, para você dar a ordem do domingo.'; });

/* ═══ AS METAS DA TEMPORADA ═══ */
U.metasHTML = function(){
  const p = Dono.p, m = Dono.Metas && Dono.Metas.garantir();
  if(!m || !m.lista.length) return '';
  const inv = p.fase === 'inverno' && !m.fechadas;
  const it = m.lista.map((x, i) => {
    const l = Dono.Metas.ler(x);
    const st = l.cancelada ? 'cancelada' : m.fechadas ? (x.fim ? 'ok' : 'perdida') : l.ok ? 'alvo' : '';
    const est = l.cancelada ? 'Cancelada' : m.fechadas ? (x.fim ? 'Cumprida' : 'Perdida') : l.ok ? 'No alvo' : 'Em aberto';
    return `<li class="${st}"><div class="dn-meta-tx"><b>${E(l.txt)}</b><span>${E(m.fechadas ? x.atualFim || l.atual : l.atual)}${x.amb ? ' · <span>meta alta: prêmio e castigo em dobro</span>' : ''}</span></div>
      <s class="dn-meta-barra" aria-hidden="true"><i style="--p:${(m.fechadas ? (x.fim ? 1 : l.pct) : l.pct).toFixed(3)}"></i></s>
      ${inv && !l.cancelada && x.k !== 'divisao' ? `<button class="dn-bt" onclick="Dono.UI.a.meta(${i}, ${x.amb ? 0 : 1})">${x.amb ? 'Voltar ao normal' : 'Subir a meta'}</button>` : `<em class="dn-meta-st">${est}</em>`}</li>`;
  }).join('');
  return bloco('Metas de ' + m.ano, `<ul class="dn-metas">${it}</ul><p class="dn-nota">${inv ? 'No inverno dá para subir cada meta: o prêmio e o castigo dobram. ' : ''}Meta cumprida melhora a reputação${p.conselho ? ' e a confiança do conselho' : ''}; meta perdida custa.</p>`,
    { cab: m.fechadas ? m.ok + ' de ' + (m.validas != null ? m.validas : m.lista.length) + ' cumpridas' : '' });
};
A.meta = (i, subir) => U.fazer(() => subir ? Dono.Metas.subir(i) : Dono.Metas.descer(i));

/* ═══ O RADAR DE CAIXA ═══ */
U.radarHTML = function(){
  const R = Dono.Radar && Dono.Radar.calc(); if(!R) return '';
  const pl = R.plano;
  return `<div class="dn-radar ${R.nivel}" role="status"><i aria-hidden="true"></i><div><b>${E(Dono.Radar.txt(R))}</b>${pl ? `<span><span>Projeção das divisões</span> ${f(pl.saldo)}${pl.academia ? ' · <span>academia de pilotos</span> ' + f(-pl.academia) : ''}${pl.patro ? ' · <span>patrocínio contratado</span> ' + f(pl.patro) : ''}</span>` : R.porSemana ? `<span><span>Ritmo</span> ${f(R.porSemana)} <span>por semana</span> · <span>fim do ano</span> ${f(R.projFim)}${R.premio ? ` · <span>${R.pos ? 'prêmio do campeonato em ' + R.pos + 'º' : 'prêmio dos campeonatos'}</span> + ${f(R.premio)}` : ''}</span>` : ''}</div></div>`;
};

/* ═══ OS MARCOS ═══ a estante na história */
U.marcosHTML = function(){
  const p = Dono.p; if(!Dono.Marcos) return '';
  Dono.Marcos.checar();
  const feitos = Dono.Marcos.LISTA.filter(m => p.marcos[m.k]).length;
  const it = Dono.Marcos.LISTA.map((m, i) => {
    const f0 = p.marcos[m.k];
    return `<li class="dn-marco ${f0 ? Dono.Marcos.TIER[m.t] : 'bloq'}" style="--i:${i}"><i aria-hidden="true"></i><b>${E(m.n)}</b><span>${f0 ? E(Dono.txDataAno(f0.ano, f0.sem)) : E(m.txt)}</span></li>`;
  }).join('');
  return bloco('Marcos', `<ul class="dn-marcos">${it}</ul>`, { cab: feitos + ' de ' + Dono.Marcos.LISTA.length });
};

U.decisaoHTML = function(e){
  const d = e.dados && e.dados.div && Dono.Div.ativas().length > 1 ? divDe(e.dados.div) : null;
  /* com prêmio, risco ou chance para mostrar, cada saída é um cartão; sem isso, botões simples */
  const rica = e.ops.some(o => o.d || o.ch != null);
  const ops = rica ? `<div class="dn-carta-ops">${e.ops.map(o => `<button class="dn-carta-op" onclick="Dono.UI.a.decidir('${e.id}','${o.k}')"><b>${E(o.t)}</b>${U.chanceHTML(o.ch)}${o.d ? `<span>${E(o.d)}</span>` : ''}</button>`).join('')}</div>`
    : `<div class="dn-bts">${e.ops.map(o => `<button class="dn-bt" onclick="Dono.UI.a.decidir('${e.id}','${o.k}')">${E(o.t)}</button>`).join('')}</div>`;
  return `<div class="dn-dec${rica ? ' rica' : ''}"><b>${E(e.titulo)}</b>${d ? `<small class="dn-dec-div" data-i18n-ignore>${E(d.nome)}</small>` : ''}<p>${E(e.txt)}</p>${ops}
    ${e.prazo ? `<small>${e.prazo.ano < Dono.p.ano || (e.prazo.ano === Dono.p.ano && e.prazo.sem <= Dono.p.sem) ? '<span>Último dia para responder</span>' : `<span>Prazo:</span> ${E(Dono.txData(e.prazo.ano, e.prazo.sem))}`}${e.ops.length > 1 ? ` · <span>Sem resposta, vale “${E((e.ops.find(o => o.k === e.padrao) || {}).t || '')}”</span>` : ''}</small>` : ''}</div>`;
};
/* o que as escolhas das últimas semanas deram: a tarja passa, isto fica */
U.desfechosHTML = function(){
  const L = Dono.desfechos(3).slice(0, 4); if(!L.length) return '';
  return bloco('O que deu', `<ul class="dn-desf">${L.map(x => `<li class="${x.tom || ''}"><b>${E(x.tit)}</b>${x.op ? `<span>${E(x.op)}</span>` : ''}<p>${E(x.txt)}</p></li>`).join('')}</ul>`);
};
/* o rival do ano: o placar das corridas e o que está em jogo */
U.rivalHTML = function(){
  const V = Dono.Rival && Dono.Rival.daVitrine(); if(!V) return '';
  const { d, r } = V, s = d.C && d.C.temporada, pr = Dono.Rival.premio(d, r.nivel, r.dobro), falta = s ? Math.max(0, s.calendar.length - s.round) : 0;
  const vg = v => String(v).replace('.', ','), lado = r.v > r.d ? 'frente' : r.v < r.d ? 'atras' : '';
  const pe = r.fim ? (r.fim === 'v' ? 'Duelo ganho.' : r.fim === 'd' ? 'Duelo perdido.' : 'Duelo empatado.')
    : (falta === 1 ? 'Falta 1 corrida.' : 'Faltam ' + falta + ' corridas.') + ' Ganhar o ano: reputação esportiva +' + vg(pr.esp) + ', popularidade +' + vg(pr.pop) + ' e ' + f(pr.din) + '. Perder: reputação esportiva −' + vg(-pr.perde) + '.';
  return bloco('Rival do ano', `<div class="dn-rival ${lado}"><span class="nos" data-i18n-ignore>${E(d.nome)}</span><b class="nos">${r.v}</b><b>${r.d}</b><span data-i18n-ignore>${E(r.nome)}</span></div>
    ${r.ult.length ? `<ol class="dn-rival-seq">${r.ult.map(v => `<li class="${v > 0 ? 'v' : v < 0 ? 'd' : 'e'}"><span class="dn-sr">${v > 0 ? 'na frente' : v < 0 ? 'atrás' : 'sem ponto'}</span></li>`).join('')}</ol>` : ''}
    <p class="dn-nota">${pe}</p>`, { cab: r.dobro ? 'Aposta dobrada' : '' });
};
A.decidir = (id, k) => U.fazer(() => Dono.Eventos.resolver(id, k));
A.semana = () => U.avancar('semana');

/* o dinheiro do ano desenhado: o que entra sobe em verde e o que sai desce em laranja a partir da
   mesma linha, na mesma escala; o resultado de cada mês é a linha de pontos. O mês corrente fica marcado. */
U.grafMeses = function(ano, alt){
  const p = Dono.p;
  const vals = [];
  for(let m = 1; m <= 12; m++){ const s = Dono.Fin.doMes(ano, m); vals.push({ m, r: s.tr, d: -s.td, l: s.resultado }); }
  if(!vals.some(v => v.r || v.d)) return '<p class="dn-nota">Nenhum lançamento em ' + ano + ' ainda: o dinheiro começa a se mexer quando o tempo anda.</p>';
  const maxR = Math.max(1, ...vals.map(v => v.r)), maxD = Math.max(1, ...vals.map(v => v.d));
  const H = alt || 170, W = 600, bw = W / 12, topo = 8, pe = 8;
  const k = (H - topo - pe) / (maxR + maxD), y0 = topo + maxR * k;
  const atual = p && p.ano === ano && Dono.mesDaSemana ? Dono.mesDaSemana(ano, p.sem) : 0;
  let fundo = '', barras = '', pontos = '';
  const pts = [];
  vals.forEach((v, i) => {
    const cx = i * bw + bw / 2, w = bw * .34, mes = E(Dono.nomeMes(v.m));
    if(v.m === atual) fundo += `<rect class="agora" x="${i * bw}" y="0" width="${bw}" height="${H}"/>`;
    if(v.r) barras += `<rect class="rec" x="${cx - w / 2}" y="${y0 - v.r * k}" width="${w}" height="${v.r * k}" style="--i:${i}"><title>Receita: ${mes} · ${E(f(v.r))}</title></rect>`;
    if(v.d) barras += `<rect class="desp" x="${cx - w / 2}" y="${y0 + 1}" width="${w}" height="${Math.max(0, v.d * k - 1)}" style="--i:${i}"><title>Despesa: ${mes} · ${E(f(v.d))}</title></rect>`;
    if(v.r || v.d){ const yl = Math.max(4, Math.min(H - 4, y0 - v.l * k)); pts.push([cx, yl]);
      pontos += `<i class="${v.l < 0 ? 'neg' : ''}" style="left:${(cx / W * 100).toFixed(2)}%;top:${(yl / H * 100).toFixed(2)}%" title="${E(Dono.nomeMes(v.m))}: ${E(f(v.l))}"></i>`; }
  });
  const linha = pts.length > 1 ? `<path class="liq" d="${pts.map((q, n) => (n ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ')}" vector-effect="non-scaling-stroke"/>` : '';
  return `<div class="dn-graf dn-graf-fluxo">
    <div class="dn-graf-plot" style="height:${H}px"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Receita e despesa de cada mês de ${ano}">${fundo}${barras}<line class="zero" x1="0" x2="${W}" y1="${y0}" y2="${y0}" vector-effect="non-scaling-stroke"/>${linha}</svg>${pontos}
      <span class="dn-graf-rot cima">${E(f(maxR))}</span><span class="dn-graf-rot baixo">${E(f(maxD))}</span></div>
    <div class="dn-graf-meses" aria-hidden="true">${vals.map(v => `<span class="${v.m === atual ? 'agora' : ''}">${E(Dono.nomeMes(v.m, true))}</span>`).join('')}</div>
    <p class="dn-legenda"><span><i style="background:var(--g-rec)"></i>receita</span><span><i style="background:var(--g-desp)"></i>despesa</span><span><i class="ponto"></i>resultado do mês</span><span>Transferências internas não contam.</span></p></div>`;
};

/* ═══ ORGANIZAÇÃO ═══ */
P.organizacao = function(){
  const p = Dono.p, o = p.org, r = p.rep;
  const ident = bloco('Identidade', `<div style="display:flex; gap:20px; align-items:center; flex-wrap:wrap">${Dono.Org.logoSVG(o, 96)}<div><p class="dn-wordmark" data-i18n-ignore style="font-size:44px">${E(o.nome)}</p><p class="dn-nota">${E(Dono.Org.TIPOS[p.tipo].n)} · fundada em ${o.fundada} · <span data-i18n-ignore>${E(o.cidade)}</span> · ${E(U.pais(o.cc))}</p></div></div>
    <dl class="chx-fatos"><div><dt>Nome comercial</dt><dd data-i18n-ignore>${E(o.comercial)}</dd></div><div><dt>Sigla</dt><dd data-i18n-ignore>${E(o.abrev)}</dd></div><div><dt>Filosofia</dt><dd>${E(Dono.Org.FILOSOFIAS[o.filosofia].n)}: ${E(Dono.Org.FILOSOFIAS[o.filosofia].d)}</dd></div></dl>
    <div class="dn-campo"><span>Cores</span><div class="dn-cores">${Dono.Org.CORES.map(c => `<button class="dn-cor" style="background:${c}" aria-label="${E(Dono.Org.nomeCor(c))}" aria-pressed="${o.cores.p === c}" onclick="Dono.UI.a.cor('p','${c}')"></button>`).join('')}</div>
      <div class="dn-cores">${Dono.Org.CORES.map(c => `<button class="dn-cor" style="background:${c}" aria-label="${E(Dono.Org.nomeCor(c))}" aria-pressed="${o.cores.s === c}" onclick="Dono.UI.a.cor('s','${c}')"></button>`).join('')}</div><small>A mudança vale para as divisões e para a pintura dos carros.</small></div>`);
  const d = p.dono, H = Dono.Org.HISTORIAS[d.historia];
  const dono = bloco('O dono', `<dl class="chx-fatos"><div><dt>Nome</dt><dd data-i18n-ignore>${E(d.nome)}</dd></div><div><dt>História</dt><dd>${E(H.n)}${d.historiaTxt ? ': <span data-i18n-ignore>' + E(d.historiaTxt) + '</span>' : ''}</dd></div>
      <div><dt>Participação na organização</dt><dd>${d.part}%</dd></div><div><dt>Patrimônio fora da empresa</dt><dd>${f(d.pat)}</dd></div>${p.conselho ? `<div class="${p.conselho.conf < 35 ? 'neg' : ''}"><dt>Confiança do conselho de sócios</dt><dd>${Math.round(p.conselho.conf)} de 100</dd></div>` : ''}</dl>
    ${d.pat > 0 && !p.fim ? `<div class="dn-bts">${[.1, .25, .5].map(x => `<button class="dn-bt" onclick="Dono.UI.a.aporte(${x})">Aportar ${f(d.pat * x)}</button>`).join('')}</div><p class="dn-nota">O aporte sai do patrimônio pessoal e entra no caixa da holding. Não volta.</p>` : ''}
    ${(p.socios || []).length ? `<ul class="dn-linhas">${p.socios.map(s => `<li><div><b>${s.ano}: ${E(s.motivo)}</b><span>${s.pct}% vendidos</span></div><em>${f(s.valor)}</em></li>`).join('')}</ul>` : ''}`);
  const log = (p.repLog || []).slice(0, 10);
  const rep = bloco('Reputação e marca', `<div class="chx-barras">${U.barra('Reputação esportiva', r.esportiva)}${U.barra('Popularidade', r.popularidade)}${U.barra('Reputação empresarial', r.empresarial)}${U.barra('Capacidade técnica', r.tecnica)}</div>
    <dl class="chx-fatos chx-fatos-2"><div><dt>Valor da marca</dt><dd>${f(Dono.Rep.valorMarca())}</dd></div><div><dt>Títulos</dt><dd>${p.titulos.length}</dd></div><div><dt>Nota de crédito</dt><dd>${Dono.Fin.rating().letra}</dd></div></dl>
    ${log.length ? `<ul class="dn-linhas">${log.map(x => `<li><div><b>${E(Dono.Rep.NOMES[x.k])}</b><span>${E(x.motivo)} · ${E(Dono.txDataAno(x.ano, x.sem))}</span></div><em class="${x.d < 0 ? 'neg' : 'pos'}">${x.d > 0 ? '+' : x.d < 0 ? '−' : ''}${String(Math.abs(x.d)).replace('.', ',')}</em></li>`).join('')}</ul>` : ''}
    <p class="dn-nota">Esportiva vem dos resultados; popularidade, da torcida e do marketing; empresarial, das contas e dos contratos; técnica, da estrutura e da engenharia. O valor da marca é uma estimativa do jogo.</p>`);
  const cf = p.config, dl = p.delegar;
  const lim = [0, .3e6, 1e6, 3e6, 10e6].map(v => Dono.arred(Chefe.M1(v, p.ano), 10000));
  const regras = bloco('Regras da casa', `<ul class="dn-linhas pilha">
    <li><div><b>Cobertura automática</b><span>No fim de cada mês, a holding cobre o caixa negativo das divisões.</span></div><div class="dn-bts"><button class="dn-bt" aria-pressed="${p.fin.cobertura}" onclick="Dono.UI.a.cobertura(true)">Ligada</button><button class="dn-bt" aria-pressed="${!p.fin.cobertura}" onclick="Dono.UI.a.cobertura(false)">Desligada</button></div></li>
    <li><div><b>Diretor comercial fecha contratos pequenos</b><span>${Dono.Pessoal.diretor('com') ? 'Propostas até o limite são aceitas por ele, sem passar por você.' : 'Pede um diretor comercial contratado.'}</span></div><div class="dn-bts">${lim.map(v => `<button class="dn-bt" ${Dono.Pessoal.diretor('com') ? '' : 'disabled'} aria-pressed="${dl.patro ? dl.patroLimite === v : v === 0}" onclick="Dono.UI.a.delegar(${v})">${v ? 'até ' + f(v) : 'Não'}</button>`).join('')}</div></li>
  </ul>`);
  /* a campanha: salvar, começar outra organização, encerrar a carreira e as outras campanhas guardadas */
  const outras = Dono.indice().lista.filter(x => x.id !== p.id).sort((a, b) => (b.data || 0) - (a.data || 0));
  const camp = bloco('A campanha', `<p class="dn-nota">Cada organização é uma campanha guardada neste aparelho. Começar outra não apaga esta: ela continua em Jogos salvos e você volta quando quiser.</p>
    <div class="dn-bts">${p.fim ? '' : '<button class="dn-bt" onclick="Dono.UI.salvarAgora()">Salvar agora</button>'}<button class="dn-bt tinta" onclick="Dono.UI.outra()">Nova organização</button>${p.fim ? '' : perigo('encerrar', 'Encerrar a carreira', 'Dono.UI.encerrar()')}</div>
    ${p.fim ? '' : '<p class="dn-nota">Encerrar a carreira fecha as decisões desta organização de vez; a campanha fica guardada para consulta, com a história.</p>'}
    ${outras.length ? `<h3 class="dn-sub">Outras campanhas</h3><ul class="dn-linhas">${outras.map(x => `<li><div><b data-i18n-ignore>${E(x.nome)}</b><span>${E(x.desc || '')}</span></div><div class="acoes"><button class="dn-bt" onclick="Dono.UI.trocar('${x.id}')">Abrir</button></div></li>`).join('')}</ul>` : ''}`);
  return { titulo: 'Organização', sub: 'Quem somos, de quem é e como a casa funciona', html: linha([ident, dono], 'chx-2') + linha([rep, regras], 'chx-2') + camp };
};
A.cor = (k, c) => U.fazer(() => { Dono.p.org.cores[k] = c; });
A.aporte = x => U.fazer(() => Dono.Jogo.aporte(Dono.p.dono.pat * x) ? 'Aporte feito.' : '');
A.cobertura = v => U.fazer(() => { Dono.p.fin.cobertura = v; });
A.delegar = v => U.fazer(() => { Dono.p.delegar.patro = v > 0; Dono.p.delegar.patroLimite = v; });

/* ═══ DIVISÕES ═══ */
P.divisoes = function(id){
  const p = Dono.p;
  const d = divDe(id);
  if(d) return U.divisao(d);
  const todas = p.divs;
  const ativas = Dono.Div.ativas();
  const rows = ativas.map(d => { const b = d.ultimoBalanco, tp = Dono.Pessoal.chefeDe(d), v = Dono.Fin.valorDivisao(d);
    return `<li class="com-foto">${U.miniSerie ? U.miniSerie(d) : ''}<div><b data-i18n-ignore>${E(d.nome)}</b><span>${E(d.cat)} · desde ${d.criada}</span></div><div class="c3"><span>${tp ? E(tp.nome) : 'sem chefe'}</span></div><em>${b ? b.pos + 'º' : '—'}${b ? `<small> /${b.n}</small>` : ''}</em><div class="c5"><span>Valor ${f(v.total)}</span></div><button class="dn-bt" onclick="Dono.UI.ir('divisoes','${d.id}')">Abrir</button></li>`; }).join('');
  const antigas = todas.filter(d => d.status !== 'ativa');
  return { titulo: 'Divisões', sub: 'Cada divisão é uma equipe inteira, com chefe, pilotos, carro e caixa próprios',
    html: bloco('Divisões ativas', ativas.length ? `<ul class="dn-torre">${rows}</ul>${U.creditos ? U.creditos([...new Set(ativas.map(d => d.sk))].map(k => [SERIES[k].name, 'serie-' + k])) : ''}` : '<p class="dn-nota">Nenhuma divisão ativa.</p>', { cab: `<button class="chx-mais" onclick="Dono.UI.ir('expansao')">Abrir ou comprar uma divisão</button>` }) +
      (antigas.length ? bloco('Divisões encerradas', `<ul class="dn-linhas">${antigas.map(d => `<li class="fora"><div><b data-i18n-ignore>${E(d.nome)}</b><span>${E(d.cat)} · ${d.criada} a ${d.fim} · ${d.status === 'vendida' ? 'vendida' : 'fechada'}</span></div><em>${(d.resumoFinal || {}).titulos || 0} títulos</em></li>`).join('')}</ul>`) : '') };
};
U.divisao = function(d){
  const p = Dono.p, C = d.C;
  const sea = C.temporada, tp = Dono.Pessoal.chefeDe(d);
  const pos = sea && sea.round ? Dono.em(d, () => Chefe.posConstrutores(sea, 'EU')) : null;
  const forca = Dono.em(d, () => (Math.round(Chefe.forca() * 10) / 10).toFixed(1).replace('.', ','));
  const pol = d.politica;
  const v = Dono.Fin.valorDivisao(d);
  const chips = [U.chip('Categoria', E(d.cat)), U.chip('Posição', pos ? pos + 'º de ' + sea.teams.length : d.ultimoBalanco ? d.ultimoBalanco.pos + 'º em ' + d.ultimoBalanco.ano : '—'),
    U.chip('Carro', sea ? sea.rankCarro + 'º do grid' : 'força ' + forca), U.chip('Caixa da divisão', f(C.caixa), null, C.caixa < 0 ? 'neg' : '')];
  const tit = Dono.em(d, () => Chefe.titulares());
  const res = bloco('A equipe', `<dl class="chx-fatos">
    <div><dt>Chefe de equipe</dt><dd>${tp ? `<span data-i18n-ignore>${E(tp.nome)}</span> · competência ${Dono.Pessoal.habAtual(tp)}${tp.interino ? ' · interino' : ''}` : 'Vago'}</dd></div>
    <div><dt>Pilotos titulares</dt><dd data-i18n-ignore>${tit.length ? tit.map(x => E(x.nome)).join(', ') : 'nenhum com contrato'}</dd></div>
    ${Dono.em(d, () => Chefe.ehF1()) ? `<div><dt>Motor</dt><dd>${C.motor.proprio ? 'Próprio' : C.motor.nome ? E(C.motor.nome) + ' (cliente)' : 'sem fornecedor'}</dd></div>` : ''}
    <div><dt>Estrutura</dt><dd>fábrica ${U.niv(C.instal.fabrica || 0)} · túnel ${U.niv(C.instal.tunel || 0)} · simulador ${U.niv(C.instal.sim || 0)}</dd></div>
    <div><dt>Reputação da equipe</dt><dd>${Math.round(C.rep || 0)} de 100</dd></div>
    <div><dt>Valor estimado</dt><dd>${f(v.total)} <span class="dn-selo sim">estimativa do jogo</span></dd></div>
  </dl><div class="dn-bts"><button class="dn-bt" onclick="Dono.UI.ir('pilotos', ${js({ div: d.id })})">Pilotos</button><button class="dn-bt" onclick="Dono.UI.ir('pessoal', ${js({ div: d.id })})">Funcionários</button><button class="dn-bt" onclick="Dono.UI.ir('engenharia', '${d.id}')">Engenharia</button><button class="dn-bt" onclick="Dono.UI.ir('resultados', ${js({ div: d.id })})">Resultados</button><button class="dn-bt" onclick="Dono.UI.ir('patrocinio', ${js({ v: 'pintura', div: d.id })})">Pintura</button></div>`);
  const opc = (k, val, txt) => `<button class="dn-bt" aria-pressed="${pol[k] === val}" onclick="Dono.UI.a.pol('${d.id}','${k}',${js(val)})">${txt}</button>`;
  const custo = Dono.Div.custoAnual(d.sk, d.cat, p.ano, p.org.cc);
  const orcs = [.6, .85, 1, 1.25, 1.6].map(x => Dono.arred(custo * x, 1000));
  const lims = [null].concat([.15e6, .5e6, 1.5e6, 4e6, 10e6].map(x => Dono.em(d, () => Dono.arred(Chefe.MP(x), 10000))));
  const polHTML = bloco('Como o chefe trabalha', `<ul class="dn-linhas pilha">
    <li><div><b>Autonomia</b><span>${pol.autonomia === 'total' ? 'O chefe decide tudo do esporte.' : pol.autonomia === 'aprovar' ? 'Contratos acima do limite de salário passam por você.' : 'Pilotos só com você; o chefe opera o resto.'}</span></div><div class="dn-bts">${opc('autonomia', 'total', 'Total')}${opc('autonomia', 'aprovar', 'Com aprovação')}${opc('autonomia', 'dono', 'Só operação')}</div></li>
    <li><div><b>Limite de salário sem aprovação</b><span>Vale para a autonomia com aprovação.</span></div><div class="dn-bts">${lims.map(x => `<button class="dn-bt" aria-pressed="${pol.limiteSalario === x}" onclick="Dono.UI.a.pol('${d.id}','limiteSalario',${js(x)})">${x == null ? 'Sem limite' : f(x)}</button>`).join('')}</div></li>
    <li><div><b>Perfil de pilotos</b><span>O que o chefe procura no mercado.</span></div><div class="dn-bts">${opc('perfil', 'equilibrio', 'Equilíbrio')}${opc('perfil', 'experiencia', 'Experiência')}${opc('perfil', 'juventude', 'Juventude')}${opc('perfil', 'pagantes', 'Pilotos que pagam')}</div></li>
    <li><div><b>Desenvolvimento do carro</b><span>No automático, o chefe gasta o que o caixa da divisão aguenta.</span></div><div class="dn-bts">${opc('dev', 'auto', 'Automático')}${[0, 1, 2, 3, 4, 5].map(x => opc('dev', x, Chefe.DEV_NOME[x])).join('')}</div></li>
    <li><div><b>Pacotes e projetos do ano</b><span>${(pol.evolucao || 'dono') === 'dono' ? 'Quando a fábrica puder melhorar o carro, a escolha chega à sua mesa.' : 'O chefe gasta com melhorias quando acha que vale.'}</span></div><div class="dn-bts"><button class="dn-bt" aria-pressed="${(pol.evolucao || 'dono') === 'dono'}" onclick="Dono.UI.a.pol('${d.id}','evolucao','dono')">Perguntar a mim</button>${opc('evolucao', 'chefe', 'Deixar com o chefe')}</div></li>
    <li><div><b>Caixa baixo</b><span>${pol.cobrir ? 'O grupo completa sozinho quando faltar meio mês de operação.' : 'Quando faltar dinheiro, a decisão chega à sua mesa.'}</span></div><div class="dn-bts"><button class="dn-bt" aria-pressed="${!pol.cobrir}" onclick="Dono.UI.a.pol('${d.id}','cobrir',false)">Perguntar a mim</button>${opc('cobrir', true, 'Cobrir sozinho')}</div></li>
    <li><div><b>Academia de pilotos</b><span>${Dono.em(d, () => { const n = Chefe.academia().length, cA = Chefe.custoAcademia(); return (n ? n + (n === 1 ? ' garoto no programa' : ' garotos no programa') : 'Ninguém no programa') + ' · custa ' + f(cA) + ' por ano no tamanho atual. Cada tamanho acima abre mais vagas e custa mais.'; })}</span></div><div class="dn-bts">${[0, 1, 2, 3].map(x => opc('academia', x, ['Fechada', 'Pequena', 'Média', 'Grande'][x])).join('')}</div></li>
    <li><div><b>Orçamento anual (repasse do grupo)</b><span>Sai da holding no começo de cada temporada. Custo estimado de um ano nesta categoria: ${f(custo)}.</span></div><div class="dn-bts">${orcs.map(x => `<button class="dn-bt" aria-pressed="${pol.orcamento === x}" onclick="Dono.UI.a.pol('${d.id}','orcamento',${x})">${f(x)}</button>`).join('')}</div></li>
  </ul>`);
  /* ações estruturais */
  const sub = Dono.Div.opcaoSubir(d);
  const fecha = Dono.Div.custoFechar(d);
  const acoes = bloco('Decisões da divisão', `<ul class="dn-linhas">
    ${p.fase === 'inverno' ? `<li><div><b>Inverno pelo chefe</b><span>${d.invFeito === p.ano ? 'O chefe já passou pelo mercado neste inverno.' : 'O chefe resolve pilotos, motor, engenharia e plano de desenvolvimento agora, dentro da autonomia.'}</span></div><div class="acoes"><button class="dn-bt" onclick="Dono.UI.a.inverno('${d.id}')">Deixar o chefe resolver</button></div></li>` : ''}
    ${sub ? `<li><div><b>Subir para a ${E(sub.alvo)}</b><span>${sub.ok ? 'Custo de ' + f(sub.custo) + (sub.topo ? '. Na categoria principal a federação analisa a inscrição.' : '.') : 'Pede um pódio no campeonato ou reputação da equipe ' + sub.repMin + '.'}</span></div><div class="acoes"><button class="dn-bt" ${sub.ok ? '' : 'disabled'} onclick="Dono.UI.a.subir('${d.id}')">Subir</button></div></li>` : ''}
    <li><div><b>Mandar dinheiro</b><span>Da holding (${f(p.fin.caixa)}) para a divisão, ou de volta.</span></div><div class="acoes">${[.1, .25].map(x => `<button class="dn-bt" onclick="Dono.UI.a.transf('${d.id}', ${Dono.arred(custo * x, 1000)})">+ ${f(Dono.arred(custo * x, 1000))}</button>`).join('')}${C.caixa > 0 ? `<button class="dn-bt" onclick="Dono.UI.a.transf('${d.id}', ${-Dono.arred(C.caixa * .5, 1000)})">Trazer ${f(Dono.arred(C.caixa * .5, 1000))}</button>` : ''}</div></li>
    <li><div><b>Vender a divisão</b><span>Uma rival paga perto do valor estimado (${f(v.total)}). Pilotos, engenharia e vaga vão junto.</span></div><div class="acoes"><button class="dn-bt" onclick="Dono.UI.a.venderOferta('${d.id}')">Procurar comprador</button></div></li>
    <li><div><b>Fechar a divisão</b><span>Paga as rescisões (${f(fecha)}) e devolve a vaga. A reputação empresarial sente.</span></div><div class="acoes">${perigo('fechar' + d.id, 'Fechar', `Dono.UI.a.fechar('${d.id}')`)}</div></li>
  </ul>`);
  const log = d.invLog && d.invLog.length ? bloco('O que o chefe fez no inverno', `<ul class="chx-news">${d.invLog.slice(-8).reverse().map(t => `<li>${E(t)}</li>`).join('')}</ul>`) : '';
  return { titulo: d.nome, tituloHTML: `<span data-i18n-ignore>${E(d.nome)}</span>`, foto: 'serie-' + d.sk, rotuloFoto: SERIES[d.sk] ? SERIES[d.sk].name : '', palcoAntes: U.LOGO_SERIE && U.LOGO_SERIE[d.sk] ? `<img class="dn-palco-logo" src="assets/logos/${U.LOGO_SERIE[d.sk]}" alt="" decoding="async">` : '', sub: '<button class="chx-mais" onclick="Dono.UI.ir(\'divisoes\')">Todas as divisões</button>', chips,
    html: `<section class="chx-p dn-carro">${Dono.Pintura.daDivisao(d)}</section>` + linha([res, polHTML], 'chx-2') + linha([acoes, log || bloco('Temporada', U.resumoTemporada(d))], 'chx-2') };
};
U.resumoTemporada = function(d){
  const r = d.relat || [];
  if(!r.length) return '<p class="dn-nota">Nenhuma corrida disputada nesta temporada.</p>';
  return `<ul class="dn-linhas">${r.slice(-6).reverse().map(x => `<li><div><b>${U.flag(x.cc)} ${E(Dono.nomeGP(x.gp))}</b><span>${x.nossos.map(n => E(n.nome) + ' ' + (n.pos ? n.pos + 'º' : 'abandono')).join(' · ')}</span></div><em>${U.pts(x.pts)}</em></li>`).join('')}</ul>`;
};
A.pol = (id, k, v) => U.fazer(() => { const d = divDe(id); if(d) d.politica[k] = v; });
A.inverno = id => U.fazer(() => { const d = divDe(id); const r = Dono.Div.inverno(d); return r.feito ? 'O chefe passou pelo mercado: ' + (r.log.slice(0, 3).join(' ') || 'nada mudou.') : 'O inverno já terminou.'; });
A.subir = id => U.fazer(() => Dono.Div.subir(divDe(id)));
A.transf = (id, v) => U.fazer(() => { const d = divDe(id); const p = Dono.p; if(v > 0 && p.fin.caixa < v) return 'A holding não tem esse dinheiro.'; Dono.Fin.transferir(d, v, 'decisão do dono'); return v > 0 ? 'Dinheiro enviado.' : 'Dinheiro trazido para a holding.'; });
A.venderOferta = function(id){
  const d = divDe(id); const p = Dono.p;
  const g = Dono.rnd('vendaManual|' + id + '|' + p.ano + '|' + p.sem);
  const org = Dono.Mercado.orgAleatoria(g);
  const v = Dono.Fin.valorDivisao(d).total;
  const preco = Dono.arred(Dono.Div.tetoOferta(d, v * (.88 + g.f() * .2)), 100000);
  Dono.Eventos.abrir({ tipo: 'compraDivisao', ref: d.id, urgente: true, titulo: (org ? org.nome : 'Um grupo de investidores') + ' quer comprar a ' + d.nome, txt: 'A proposta é de ' + f(preco) + ' pela divisão inteira. O dinheiro entra na holding, menos ' + f(Dono.Div.custoVenda(preco)) + ' de custos da venda.', ops: [{ k: 'vender', t: 'Vender' }, { k: 'recusar', t: 'Recusar' }], dados: { div: d.id, preco, org: org ? org.nome : 'um grupo de investidores' }, semanas: 2 });
  U.ir('visao');
};
A.fechar = id => U.confirmar('fechar' + id, () => U.fazer(() => { Dono.Div.fechar(divDe(id)); return 'Divisão fechada.'; }, { ir: 'divisoes' }));

/* ═══ FUNCIONÁRIOS: o organograma ═══ */
P.pessoal = function(arg){
  const p = Dono.p;
  arg = arg || {};
  const Pes = Dono.Pessoal;
  const pes = (x, cargo, div, extra) => {
    const sel = arg.cargo === cargo && (arg.div || null) === (div ? div.id : null);
    if(!x) return `<button class="dn-pes vago" onclick="Dono.UI.ir('pessoal', ${js({ cargo, div: div ? div.id : null })})"${sel ? ' aria-current="true"' : ''}><small>${E(Pes.CARGOS[cargo].n)}</small><b>Vago</b><span>Contratar</span></button>`;
    return `<button class="dn-pes" onclick="Dono.UI.ir('pessoal', ${js({ pessoa: x.id, cargo, div: div ? div.id : null })})">${U.monograma ? U.monograma(x.nome, p.org.cores.p) : ''}<small>${E(Pes.CARGOS[cargo].n)}${x.interino ? ' · interino' : ''}</small><b data-i18n-ignore>${E(x.nome)}</b><span>${U.flag(x.cc)}${x.nasc ? ` <span class="dn-pes-idade">${p.ano - x.nasc} anos</span>` : ''}${x.real ? '' : ' <span class="dn-selo sim">fictício</span>'}</span><span class="dn-pes-num"><span>competência ${Pes.habAtual(x)}</span> · <span>moral ${Math.round(x.moral)}</span> · <span>até ${x.ate}</span></span></button>`;
  };
  const dir = Pes.DIRETORIA.map(c => pes(Pes.diretor(c), c, null)).join('');
  const divs = Dono.Div.ativas().map(d => {
    const tp = Pes.chefeDe(d);
    const q = Pes.quadro(d);
    const staff = Dono.em(d, C => Chefe.funcoesAtivas().map(k => { const s = C.staff[k]; return `<div class="dn-pes"><small>${E(CH_FUNCOES[k].n)}</small><b data-i18n-ignore>${s ? E(s.nome) : 'Vago'}</b><span>${s ? 'nível ' + Chefe.nivelStaff(s) + (s.real ? ' · real' : '') + ' · até ' + s.ate : 'o chefe contrata no inverno'}</span></div>`; }).join(''));
    return `<div class="dn-org-div"><header><b data-i18n-ignore>${E(d.nome)}</b><span>${E(d.cat)} · ${U.n(q.total)} pessoas (estimativa)</span></header>
      <div class="dn-org-linha">${pes(tp, 'chefe', d)}${staff}</div>
      </div>`;
  }).join('');
  const org = `<div class="dn-org">
    <div class="dn-org-nivel"><h3>Dono</h3><div class="dn-org-linha"><div class="dn-pes topo"><small>Dono · ${p.dono.part}% da organização</small><b data-i18n-ignore>${E(p.dono.nome)}</b><span>${E(Dono.Org.HISTORIAS[p.dono.historia].n)}</span></div></div></div>
    <div class="dn-org-nivel"><h3>Diretoria do grupo</h3><div class="dn-org-linha">${dir}</div></div>
    <div class="dn-org-nivel"><h3>Divisões</h3>${divs || '<p class="dn-nota">Sem divisões.</p>'}</div></div>`;
  let painel = '';
  const div = arg.div ? divDe(arg.div) : null;
  /* um interino no cargo: a ficha dele e, logo abaixo, quem dá para contratar no lugar */
  if(arg.pessoa && p.pessoas[arg.pessoa]) painel = U.painelPessoa(p.pessoas[arg.pessoa]) + (p.pessoas[arg.pessoa].interino ? U.painelMercado(p.pessoas[arg.pessoa].cargo, div) : '');
  else if(arg.cargo) painel = U.painelMercado(arg.cargo, div);
  else if(div) painel = U.painelMercado('chefe', div);
  const chips = [U.chip('Pessoas no grupo', U.n(Pes.totalQuadro()), 'estimativa do quadro'), U.chip('Folha da diretoria', f(Pes.DIRETORIA.reduce((s, c) => { const x = Pes.diretor(c); return s + (x ? x.sal : 0); }, 0)), 'por ano'), U.chip('Caixa do grupo', f(Dono.Fin.caixaTotal()))];
  return { titulo: 'Funcionários', sub: 'O organograma da organização: clique num cargo para contratar, renovar ou mudar', chips,
    html: linha([`<section class="chx-p">${org}</section>`, painel ? `<div class="chx-col">${painel}</div>` : `<section class="chx-p"><h2>Como funciona</h2><p class="dn-nota">A diretoria trabalha para o grupo inteiro: cada diretor pesa numa parte do negócio (a descrição aparece ao clicar no cargo). O chefe de cada divisão opera o esporte. A engenharia das divisões é contratada pelo chefe, no inverno.</p><p class="dn-nota">Os executivos e alguns chefes são gerados pelo jogo e marcados como fictícios. Os chefes reais trazem a carreira do verbete de cada um na Wikipedia.</p></section>`], 'chx-visao') };
};
U.painelPessoa = function(x){
  const p = Dono.p, Pes = Dono.Pessoal;
  const div = x.div && divDe(x.div);
  const mult = Pes.multa(x);
  const promo = Pes.DIRETORIA.filter(c => c !== x.cargo && !Pes.diretor(c)).slice(0, 4);
  const outras = x.cargo === 'chefe' ? Dono.Div.ativas().filter(d => d.id !== x.div) : [];
  const r = x.ref ? Pes.reais().find(y => y.ref === x.ref) : null;
  return bloco(E(x.nome), `<dl class="chx-fatos"><div><dt>Cargo</dt><dd>${E(Pes.nomeCargo(x))}${div ? ' · <span data-i18n-ignore>' + E(div.nome) + '</span>' : ''}</dd></div>
    <div><dt>Competência</dt><dd>${Pes.habAtual(x)} de 100 <span class="dn-selo sim">leitura do jogo</span></dd></div><div><dt>Estilo</dt><dd>${E(Pes.ESTILOS[x.esp] || '—')}</dd></div>
    <div><dt>Moral</dt><dd>${Math.round(x.moral)} de 100</dd></div><div><dt>Salário</dt><dd>${f(x.sal)} por ano, até ${x.ate}</dd></div>
    <div><dt>Idade</dt><dd>${p.ano - x.nasc} anos</dd></div>${r ? `<div><dt>Carreira real</dt><dd>${Pes.carreiraAte(r.carreira, p.ano).map(c => `<span class="dn-carr">${c[0] + (c[1] === c[0] ? '' : '–' + (c[1] == null ? 'hoje' : c[1]))} · ${E(c[4])} · <span data-i18n-ignore>${E(c[3])}</span></span>`).join('')}<span class="dn-fonte">Fonte: <a href="https://en.wikipedia.org/wiki/${E(r.w)}" target="_blank" rel="noopener">Wikipedia</a></span></dd></div>` : '<div><dt>Origem</dt><dd>Profissional fictício, gerado pelo jogo</dd></div>'}</dl>
    <p class="dn-nota">${E((Pes.CARGOS[x.cargo] || {}).d || '')}</p>
    <div class="dn-bts">${[1, 2, 3].map(a => `<button class="dn-bt" onclick="Dono.UI.a.renovar('${x.id}', ${a})">Renovar por ${a} ${a === 1 ? 'ano' : 'anos'}</button>`).join('')}</div>
    <div class="dn-bts"><button class="dn-bt" onclick="Dono.UI.a.bonus('${x.id}', ${Dono.arred(x.sal * .1, 1000)})">Bônus de ${f(Dono.arred(x.sal * .1, 1000))}</button>${promo.map(c => `<button class="dn-bt" onclick="Dono.UI.a.promover('${x.id}','${c}')">Promover a ${E(c === 'ceo' ? 'CEO' : Pes.CARGOS[c].n.toLowerCase())}</button>`).join('')}
      ${outras.map(d => `<button class="dn-bt" onclick="Dono.UI.a.promover('${x.id}','chefe','${d.id}')">Levar para a ${E(d.nome)}</button>`).join('')}</div>
    <div class="dn-bts">${perigo('demitir' + x.id, 'Demitir' + (mult ? ' (rescisão ' + f(mult) + ')' : ''), `Dono.UI.a.demitir('${x.id}')`)}</div>`, { cls: 'dn-ficha-pessoa' });
};
U.painelMercado = function(cargo, div){
  const p = Dono.p, Pes = Dono.Pessoal;
  const ocup = Pes.ocupante(cargo, div);
  const lista = Pes.mercado(cargo, div);
  return bloco('Contratar: ' + E(cargo === 'ceo' ? 'CEO' : Pes.CARGOS[cargo].n.toLowerCase()) + (div ? ' da ' + E(div.nome) : ''), `<p class="dn-nota">${E(Pes.CARGOS[cargo].d)}</p>${ocup ? `<p class="dn-nota">No cargo hoje: <b data-i18n-ignore>${E(ocup.nome)}</b></p>` : ''}
    <ul class="dn-linhas">${lista.map(c => { const ch = Pes.chance(c, { sal: 1, anos: 2 }); const k = c.ref || c.nome;
      return `<li><div><b><span data-i18n-ignore>${E(c.nome)}</span> ${U.flag(c.cc)}${c.real ? '' : ' <span class="dn-selo sim">fictício</span>'}</b><span>competência ${c.hab} · ${E(Pes.ESTILOS[c.esp] || '')} · ${p.ano - c.nasc} anos${c.emprego ? ' · ' + E(c.emprego.cargo) + ' (' + E(c.emprego.eq) + ')' : ''} · chance ${Math.round(ch * 100)}%</span><span>Pede ${f(c.pede)} por ano${c.multa ? ' + rescisão de ' + f(c.multa) : ''}</span></div>
        <div class="acoes"><button class="dn-bt" onclick="Dono.UI.a.contratar(${js(k)}, '${cargo}', ${div ? `'${div.id}'` : 'null'}, 1)">Oferecer o pedido</button><button class="dn-bt" onclick="Dono.UI.a.contratar(${js(k)}, '${cargo}', ${div ? `'${div.id}'` : 'null'}, 1.2)">Oferecer 20% a mais</button></div></li>`; }).join('')}</ul>`);
};
A.contratar = (k, cargo, divId, mult) => U.fazer(() => { const div = divDe(divId); const c = Dono.Pessoal.mercado(cargo, div).find(x => (x.ref || x.nome) === k); if(!c) return 'A pessoa saiu do mercado.'; const r = Dono.Pessoal.contratar(c, { sal: mult, anos: 2 }, div); return r; });
A.renovar = (id, anos) => U.fazer(() => Dono.Pessoal.renovar(id, anos, 1.05));
A.bonus = (id, v) => U.fazer(() => Dono.Pessoal.bonus(id, v) ? 'Bônus pago.' : '');
A.promover = (id, cargo, divId) => U.fazer(() => { Dono.Pessoal.promover(id, cargo, divDe(divId)); return 'Feito.'; });
A.demitir = id => U.confirmar('demitir' + id, () => U.fazer(() => Dono.Pessoal.demitir(id) ? 'Demitido.' : '', { ir: 'pessoal' }));

/* ═══ PILOTOS ═══ */
P.pilotos = function(arg){
  const p = Dono.p;
  const divs = Dono.Div.ativas();
  if(!divs.length) return { titulo: 'Pilotos', html: vazio('Sem divisão', 'Pilotos correm por uma divisão. Abra ou compre uma na expansão.', `<button class="dn-bt" onclick="Dono.UI.ir('expansao')">Ir para a expansão</button>`) };
  const d = divDe(arg && arg.div) || divs[0];
  const sel = `<div class="chx-vistas">${divs.map(x => `<button aria-pressed="${x === d}" onclick="Dono.UI.ir('pilotos', ${js({ div: x.id })})" data-i18n-ignore>${E(x.nome)}</button>`).join('')}</div>`;
  const C = d.C;
  const inverno = C.fase === 'inverno' && C.inv;
  const papelN = { titular: 'Titular', teste: 'Reserva e testes', academia: 'Academia', emprestado: 'Emprestado' };
  const elenco = Dono.em(d, () => C.pilotos.filter(x => x.papel !== 'fora').map(x => {
    const h = Chefe.hab(x), mult = Chefe.multaDispensa(x);
    return `<li><div><b><span data-i18n-ignore>${E(x.nome)}</span> ${U.flag(x.cc)}</b><span>${papelN[x.papel] || x.papel} · ${Chefe.idade(x)} anos · contrato até ${x.ate}${x.venceu ? ' (vencido)' : ''} · ${f(x.sal || 0)} por ano${x.aporte ? ' · traz ' + f(x.aporte) : ''}</span><span>nível ${Math.round(h)} · moral ${Math.round(x.moral || 60)}${x.est ? ' · ' + x.est.gps + ' GPs, ' + x.est.v + ' vitórias' : ''}</span></div>
      <div class="acoes">${x.papel === 'academia' || x.papel === 'teste' ? `<button class="dn-bt" onclick="Dono.UI.a.promoverPiloto('${d.id}','${x.id}')">${x.papel === 'academia' ? 'Subir para reserva' : 'Promover a titular'}</button>` : ''}${inverno && x.venceu ? `<button class="dn-bt" onclick="Dono.UI.a.renovarPiloto('${d.id}','${x.id}')">Renovar</button>` : ''}${inverno && (x.papel === 'titular' || x.papel === 'teste') ? perigo('disp' + x.id, 'Dispensar' + (mult ? ' (' + f(mult) + ')' : ''), `Dono.UI.a.dispensar('${d.id}','${x.id}')`) : ''}</div></li>`; }).join(''));
  let merc = '';
  if(inverno){
    const tit = Dono.em(d, () => Chefe.titulares().filter(x => !x.venceu).length);
    const ocup = Dono.Div.ocupados(d);
    const lista = Dono.em(d, () => (C.inv.mercado || []).filter(x => !ocup.has(x.nome)).slice(0, 30).map(x => {
      const ch = Chefe.chanceAssinar(x, { sal: 1, anos: 2, n1: false });
      return `<tr><td class="n"><span data-i18n-ignore>${E(x.nome)}</span></td><td>${U.flag(x.cc)}</td><td class="dim oc">${Chefe.idade(x)}</td><td class="num">${x.olho ? x.olho.min + '–' + x.olho.max : Math.round(Chefe.hab(x))}</td><td class="dim oc">${E(x.origTxt || '')}</td>
        <td class="num">${f(x.pede || 0)}${x.aporte ? '<br><small>traz ' + f(x.aporte) + '</small>' : ''}${Chefe.multaRival(x) ? '<br><small>rescisão ' + f(Chefe.multaRival(x)) + '</small>' : ''}</td><td class="dim oc">${Math.round(ch * 100)}%</td>
        <td style="text-align:right"><button class="dn-bt" onclick="Dono.UI.a.contratarPiloto('${d.id}', ${js(x.nome)}, '${tit < 2 ? 'titular' : 'teste'}')">${tit < 2 ? 'Titular' : 'Reserva'}</button></td></tr>`; }).join(''));
    merc = bloco('Mercado de pilotos de ' + p.ano, `<p class="dn-nota">Pilotos reais e disponíveis naquele ano, com os contratos da história: quem está preso a uma rival custa rescisão. O nível aparece como a faixa que o olheiro enxerga.</p>
      <div class="dn-reg-wrap"><table class="dn-reg"><thead><tr><th>Piloto</th><th>País</th><th class="oc">Idade</th><th style="text-align:right">Nível</th><th class="oc">De onde vem</th><th style="text-align:right">Pede</th><th class="oc">Chance</th><th></th></tr></thead><tbody>${lista}</tbody></table></div>`, { cab: tit + ' de 2 titulares com contrato' });
  } else merc = bloco('Mercado de pilotos', '<p class="dn-nota">O mercado abre no inverno (semanas 1 a 9). Na temporada, os contratos ficam como estão; um piloto machucado é substituído pelo reserva.</p>');
  return { titulo: 'Pilotos', sub: 'Pilotos reais da época, contratados pela divisão', chips: [U.chip('Autonomia do chefe', { total: 'Total', aprovar: 'Com aprovação', dono: 'Só operação' }[d.politica.autonomia]), U.chip('Caixa da divisão', f(C.caixa), null, C.caixa < 0 ? 'neg' : '')],
    html: sel + linha([bloco('Elenco da ' + E(d.nome), `<ul class="dn-linhas">${elenco || '<li><div><b>Ninguém com contrato.</b></div></li>'}</ul>`), merc], 'chx-2') };
};
A.contratarPiloto = (divId, nome, papel) => U.fazer(() => { const d = divDe(divId); if(Dono.Div.ocupados(d).has(nome)) return nome + ' já tem contrato com outra divisão do grupo.'; return Dono.em(d, C => { const x = (C.inv.mercado || []).find(y => y.nome === nome); if(!x) return 'Ele já não está no mercado.'; const r = Chefe.negociar(x, { sal: 1, anos: 2, n1: false, papel }); if(r.ok) return nome + ' assina com a ' + d.nome + '.'; if(r.contra){ Chefe.assinar(x, { sal: 1, anos: 1, n1: false, papel, salFixo: r.contra }, 1); return nome + ' aceita por ' + f(r.contra) + ' por ano (contraproposta).'; } return nome + ' recusou.'; }); });
/* a escada do elenco: da academia para reserva, da reserva para titular (no lugar de quem tiver o contrato vencido ou do pior titular) */
A.promoverPiloto = (divId, pid) => U.fazer(() => Dono.MP.promoverPiloto(divDe(divId), pid));
A.renovarPiloto = (divId, pid) => U.fazer(() => { const d = divDe(divId); return Dono.em(d, C => { const x = C.pilotos.find(y => y.id === pid); if(!x) return ''; const r = Chefe.negociar(x, { sal: 1.05, anos: 2, n1: false, papel: x.papel }); return r.ok ? x.nome + ' renova.' : x.nome + ' não aceitou renovar.'; }); });
A.dispensar = (divId, pid) => U.confirmar('disp' + pid, () => U.fazer(() => { const d = divDe(divId); return Dono.em(d, C => { const x = C.pilotos.find(y => y.id === pid); if(x){ Chefe.dispensar(x); return x.nome + ' deixa a equipe.'; } }); }));

/* ═══ PATROCINADORES ═══ */
P.patrocinio = function(arg){
  const p = Dono.p;
  arg = arg || {};
  if(arg.v === 'marca') return U.paginaMarca(arg.id);
  const v = arg.v || (Dono.Patro.mesa().length ? 'mesa' : 'contratos');
  const vistas = [['mesa', 'Propostas'], ['contratos', 'Contratos'], ['biblioteca', 'Biblioteca de marcas'], ['pintura', 'Pintura dos carros'], ['regras', 'Exclusividade']];
  const nav = `<div class="chx-vistas">${vistas.map(([k, n]) => `<button aria-pressed="${k === v}" onclick="Dono.UI.ir('patrocinio', ${js({ v: k })})">${n}</button>`).join('')}</div>`;
  const ativos = Dono.Patro.ativos();
  const chips = [U.chip('Contratos ativos', ativos.length), U.chip('Por ano', f(Dono.Patro.valorAnualContratos())), U.chip('Na mesa', Dono.Patro.mesa().length)];
  let html = '';
  if(v === 'mesa') html = U.mesaHTML();
  if(v === 'contratos') html = U.contratosHTML();
  if(v === 'biblioteca') html = U.bibliotecaHTML(arg);
  if(v === 'pintura') html = U.pinturaHTML(arg);
  if(v === 'regras') html = U.regrasHTML();
  return { titulo: 'Patrocinadores', sub: 'Marcas reais, valores da simulação. Nenhuma marca tem parceria com o jogo.', chips, foto: null, palcoFundo: U.paredeFundo ? U.paredeFundo(ativos.length ? ativos.map(c => Dono.Patro.marca(c.marca).nome) : [p.org.nome], { org: p.org }) : '', html: nav + html };
};
U.mesaHTML = function(){
  const mesa = Dono.Patro.mesa();
  if(!mesa.length) return bloco('Propostas na mesa', '<p class="dn-nota">Nenhuma proposta agora. O mercado traz propostas a cada dois meses na temporada e com mais frequência no inverno; um diretor comercial traz mais. Na biblioteca dá para pedir uma proposta a uma marca.</p>');
  return mesa.map(o => {
    const m = Dono.Patro.marca(o.marca), d = divDe(o.div);
    const livres = Dono.Patro.espacosLivres(d).filter(k => k !== o.espaco);
    const conf = Dono.Patro.conflito(m, d);
    return `<section class="chx-p"><div class="chx-p-cab dn-cab-logo">${U.logoMarca(m, 'g')}<h2><button class="chx-ir" onclick="Dono.UI.ir('patrocinio', ${js({ v: 'marca', id: m.id })})" data-i18n-ignore>${E(m.nome)}</button></h2><p>${o.renovacao ? 'Renovação · ' : ''}${U.flag(m.cc)} ${E(Dono.Patro.setores()[m.setor] || m.setor)} → <span data-i18n-ignore>${E(d.nome)}</span></p></div>
      <dl class="chx-fatos chx-fatos-2"><div><dt>Por ano</dt><dd>${f(o.valor)}</dd></div><div><dt>Duração</dt><dd>${o.anos} ${o.anos === 1 ? 'ano' : 'anos'}</dd></div><div><dt>Espaço</dt><dd>${E(Dono.Patro.nomeEspaco(o.espaco, d.sk))}</dd></div><div><dt>Bônus</dt><dd>${o.bonus.vitoria ? f(o.bonus.vitoria) + ' por vitória' : 'Nenhum'}</dd></div></dl>
      <dl class="chx-fatos"><div><dt>Metas</dt><dd>${o.metas.length ? o.metas.map(x => `<span class="dn-carr">${E(x.n)}</span>`).join('') : 'Nenhuma'}</dd></div><div><dt>Cláusulas</dt><dd>${o.exclusivo ? 'Exclusividade no setor. ' : ''}${o.bonus.podio && o.bonus.titulo ? `Bônus por pódio de ${f(o.bonus.podio)} e por título de ${f(o.bonus.titulo)}. ` : o.bonus.titulo ? `Bônus por título de ${f(o.bonus.titulo)}. ` : ''}Duas metas falhadas seguidas permitem à marca sair.</dd></div>
        <div><dt>Validade</dt><dd>até ${Dono.txData(o.validade.ano, o.validade.sem)}</dd></div>${conf ? `<div class="neg"><dt>Conflito</dt><dd>Exclusividade com a ${E(Dono.Patro.marca(conf.marca).nome)}</dd></div>` : ''}</dl>
      <div class="dn-bts"><button class="dn-bt tinta" ${conf ? 'disabled' : ''} onclick="Dono.UI.a.aceitar('${o.id}')">Aceitar</button><button class="dn-bt" onclick="Dono.UI.a.neg('${o.id}','mais',10)">Pedir 10% a mais</button><button class="dn-bt" onclick="Dono.UI.a.neg('${o.id}','mais',20)">Pedir 20% a mais</button>${o.metas.length ? `<button class="dn-bt" onclick="Dono.UI.a.neg('${o.id}','menosMetas')">Menos metas</button>` : ''}<button class="dn-bt" onclick="Dono.UI.a.neg('${o.id}','longo')">Contrato mais longo</button>
        ${livres.length ? `<label class="dn-campo" style="min-width:200px"><select aria-label="Oferecer outro espaço" onchange="if(this.value) Dono.UI.a.neg('${o.id}','espaco', this.value)"><option value="">Oferecer outro espaço…</option>${livres.map(k => `<option value="${k}">${E(Dono.Patro.nomeEspaco(k, d.sk))}</option>`).join('')}</select></label>` : ''}
        <button class="dn-bt perigo" onclick="Dono.UI.a.recusar('${o.id}')">Recusar</button></div>
      <p class="dn-nota">Cada pedido é uma rodada: a marca pode aceitar, recusar ou perder a paciência e ir embora.</p></section>`; }).join('');
};
A.aceitar = id => U.fazer(() => Dono.Patro.aceitar(id));
A.neg = (id, ac, x) => U.fazer(() => Dono.Patro.negociar(id, ac, x));
A.recusar = id => U.fazer(() => { Dono.Patro.recusar(id); return 'Proposta recusada.'; });
U.contratosHTML = function(){
  const divs = Dono.Div.ativas();
  if(!divs.length) return bloco('Contratos', '<p class="dn-nota">Sem divisões.</p>');
  return divs.map(d => { const at = Dono.Patro.ativos(d);
    return bloco(E(d.nome), at.length ? `<ul class="dn-linhas">${at.map(c => { const m = Dono.Patro.marca(c.marca), lg = U.logoMarca(m);
      return `<li${lg ? ' class="com-logo"' : ''}>${lg}<div><b><button class="chx-mais" onclick="Dono.UI.ir('patrocinio', ${js({ v: 'marca', id: m.id })})" data-i18n-ignore>${E(m.nome)}</button></b><span>${E(Dono.Patro.nomeEspaco(c.espaco, d.sk))} · ${c.ini} a ${c.fim} · satisfação ${Math.round(c.sat)} de 100${c.historica ? ' · parceira histórica desta equipe' : ''}</span>
        <span>${c.metas.length ? 'Metas: ' + c.metas.map(x => E(x.n) + (x.ultimo == null ? '' : x.ultimo ? ' (cumprida)' : ' (falhou)')).join(' · ') : 'Sem metas'} · pago até agora ${f(c.pago)}</span></div>
        <div class="acoes"><em>${f(c.valor)}</em>${perigo('enc' + c.id, 'Encerrar (' + f(Dono.Patro.multaRescisao(c)) + ')', `Dono.UI.a.encerrar('${c.id}')`)}</div></li>`; }).join('')}</ul>` : '<p class="dn-nota">Nenhum contrato nesta divisão.</p>', { cab: at.length + ' de ' + Dono.Patro.espacosDe(d).length + ' espaços' }); }).join('');
};
A.encerrar = id => U.confirmar('enc' + id, () => U.fazer(() => Dono.Patro.encerrar(id) ? 'Contrato encerrado.' : ''));
U.bibliotecaHTML = function(arg){
  const p = Dono.p;
  const F = U.filtro = Object.assign({ q: '', cc: '', setor: '', perfil: '', porte: '', hist: '', disp: '', div: (div0() || {}).id || '', n: 40 }, U.filtro || {}, arg.f || {});
  const div = divDe(F.div);
  const setores = Dono.Patro.setores();
  const ccs = [...new Set(Dono.Patro.marcas().map(m => m.cc))].sort((a, b) => U.pais(a).localeCompare(U.pais(b)));
  let L = Dono.Patro.marcas().map(m => ({ m, s: Dono.Patro.situacao(m, div) }));
  const q = F.q.trim().toLowerCase();
  if(q) L = L.filter(x => x.m.nome.toLowerCase().indexOf(q) >= 0);
  if(F.cc) L = L.filter(x => x.m.cc === F.cc);
  if(F.setor) L = L.filter(x => x.m.setor === F.setor);
  if(F.perfil) L = L.filter(x => x.m.perfil === F.perfil);
  if(F.porte) L = L.filter(x => F.porte === 'p' ? x.m.porte <= 2 : F.porte === 'm' ? x.m.porte === 3 : x.m.porte >= 4);
  if(F.hist) L = L.filter(x => F.hist === 's' ? x.m.hist.length : !x.m.hist.length);
  if(F.disp) L = L.filter(x => F.disp === 's' ? x.s.ok : !x.s.ok);
  if(div) L.forEach(x => { x.a = x.s.ok ? Dono.Patro.atratividade(x.m, div) : 0; });
  L.sort((a, b) => (b.a || 0) - (a.a || 0) || a.m.nome.localeCompare(b.m.nome));
  const sel = (k, op) => `<label class="dn-campo"><span>${op[0]}</span><select onchange="Dono.UI.a.filtro('${k}', this.value)">${op[1].map(([v, t]) => `<option value="${E(v)}" ${F[k] === v ? 'selected' : ''}>${E(t)}</option>`).join('')}</select></label>`;
  const filtros = `<div class="dn-filtros"><label class="dn-campo"><span>Buscar</span><input type="search" value="${E(F.q)}" placeholder="Nome da marca" onchange="Dono.UI.a.filtro('q', this.value)"></label>
    ${sel('div', ['Afinidade com', Dono.Div.ativas().map(d => [d.id, d.nome]).concat([['', 'nenhuma divisão']])])}
    ${sel('cc', ['País', [['', 'Todos']].concat(ccs.map(c => [c, U.pais(c)]))])}${sel('setor', ['Setor', [['', 'Todos']].concat(Object.keys(setores).map(k => [k, setores[k]]))])}
    ${sel('perfil', ['Perfil (simulação)', [['', 'Todos']].concat(Object.keys(Dono.Patro.PERFIS).map(k => [k, Dono.Patro.PERFIS[k].n]))])}${sel('porte', ['Faixa de investimento', [['', 'Todas'], ['p', 'Pequena'], ['m', 'Média'], ['g', 'Grande']]])}
    ${sel('hist', ['Histórico no automobilismo', [['', 'Todos'], ['s', 'Com histórico registrado'], ['n', 'Sem registro']]])}${sel('disp', ['Disponibilidade em ' + p.ano, [['', 'Todas'], ['s', 'Disponíveis'], ['n', 'Indisponíveis']]])}</div>`;
  const rows = L.slice(0, F.n).map(({ m, s, a }) => `<tr class="clic" onclick="Dono.UI.ir('patrocinio', ${js({ v: 'marca', id: m.id })})"><td class="n"><span class="dn-n-logo">${U.logoMarca(m, 'p')}<button class="chx-mais" data-i18n-ignore onclick="event.stopPropagation(); Dono.UI.ir('patrocinio', ${js({ v: 'marca', id: m.id })})">${E(m.nome)}</button></span></td><td>${U.flag(m.cc)}</td><td class="dim oc">${E(setores[m.setor] || m.setor)}</td><td class="dim oc">${E(Dono.Patro.PERFIS[m.perfil].n)}</td>
    <td class="oc">${U.niv(m.porte)}</td><td class="dim oc">${m.hist.length ? m.hist.length + (m.hist.length === 1 ? ' registro' : ' registros') : '—'}</td>
    <td>${s.ok ? `<span class="dn-selo ok">Disponível</span>` : `<span class="dn-selo no" title="${E(s.motivo)}">Indisponível</span>`}</td><td class="num">${div && s.ok ? Math.round(clamp(a, 0, 1.6) / 1.6 * 100) + '%' : '—'}</td></tr>`).join('');
  return bloco('Biblioteca de marcas', `${filtros}<div class="dn-reg-wrap"><table class="dn-reg"><thead><tr><th>Marca</th><th>País</th><th class="oc">Setor</th><th class="oc">Perfil</th><th class="oc">Porte</th><th class="oc">Histórico</th><th>Situação</th><th style="text-align:right">Afinidade</th></tr></thead><tbody>${rows || '<tr><td colspan="8" class="dim">Nenhuma marca com esses filtros.</td></tr>'}</tbody></table></div>
    ${L.length > F.n ? `<button class="chx-mais" onclick="Dono.UI.a.filtro('n', ${F.n + 60})">Mostrar mais (${L.length - F.n} restantes)</button>` : ''}
    <p class="dn-nota">${Dono.Patro.marcas().length} marcas reais. País, setor, fundação e histórico vêm de fonte pública (o verbete de cada uma); perfil, porte e afinidade são da simulação. Indisponível: ainda não existia, já não existe, publicidade proibida na época ou, na história, estava com outra equipe naquele ano.</p>`, { cab: L.length + ' marcas' });
};
A.filtro = (k, v) => { U.filtro = U.filtro || {}; U.filtro[k] = k === 'n' ? +v : v; if(k !== 'n') U.filtro.n = 40; U.ir('patrocinio', { v: 'biblioteca' }); };
U.paginaMarca = function(id){
  const p = Dono.p, m = Dono.Patro.marca(id);
  if(!m) return { titulo: 'Marca', html: vazio('Marca não encontrada', '') };
  const setores = Dono.Patro.setores(), perf = Dono.Patro.PERFIS[m.perfil];
  const divs = Dono.Div.ativas();
  const sit = divs.map(d => { const s = Dono.Patro.situacao(m, d); const a = s.ok ? Dono.Patro.atratividade(m, d) : 0; const conf = s.ok ? Dono.Patro.conflito(m, d) : null; const pediu = (p.pedidos || {})[m.id + '|' + d.id] === p.ano;
    return `<li><div><b data-i18n-ignore>${E(d.nome)}</b><span>${s.ok ? (s.historica ? 'Parceira histórica desta equipe. ' : '') + 'Interesse ' + Math.round(clamp(a, 0, 1.6) / 1.6 * 100) + '%' + (a < .42 ? ': por enquanto, a divisão não interessa à marca.' : '.') : E(s.motivo)}${conf ? ' Conflito com a ' + E(Dono.Patro.marca(conf.marca).nome) + '.' : ''}</span></div>
      <div class="acoes">${s.ok && !conf ? `<button class="dn-bt" ${pediu ? 'disabled' : ''} onclick="Dono.UI.a.pedir('${m.id}','${d.id}')">${pediu ? 'Já pediu neste ano' : 'Pedir uma proposta'}</button>` : ''}</div></li>`; }).join('');
  const hist = m.hist.length ? `<ul class="dn-linhas">${m.hist.map(h => `<li><div><b>${E(Dono.Patro.txtHist(h))}</b><span>${E(h.sk === 'outra' ? 'Outra categoria' : (SERIES[h.sk] || {}).name || h.sk)}</span></div></li>`).join('')}</ul>` : '<p class="dn-nota">O jogo não registrou envolvimento desta marca no automobilismo. Isso não quer dizer que nunca houve.</p>';
  const nossos = p.contratos.filter(c => c.marca === m.id);
  return { titulo: m.nome, tituloHTML: `<span data-i18n-ignore>${E(m.nome)}</span>`, foto: null, palcoFundo: U.paredeFundo ? U.paredeFundo([m.nome]) : '', sub: '<button class="chx-mais" onclick="Dono.UI.ir(\'patrocinio\', {v:\'biblioteca\'})">Biblioteca de marcas</button>',
    html: `<section class="chx-p dn-marca-ficha">${U.logoMarca(m, 'gg') || `<p class="dn-wordmark" data-i18n-ignore>${E(m.nome)}</p>`}<p class="dn-nota">${U.flag(m.cc)} ${E(U.pais(m.cc))} · ${E(setores[m.setor] || m.setor)}${m.desde ? ' · fundada em ' + m.desde : ''}${m.ate ? ' · até ' + m.ate : ''}</p></section>` +
      linha([bloco('Ficha', `<dl class="chx-fatos"><div><dt>Setor</dt><dd>${E(setores[m.setor] || m.setor)}</dd></div><div><dt>Categoria de produto</dt><dd>${E(Dono.Patro.nomeCat(m.cat))}</dd></div>
        <div><dt>Mercados de interesse</dt><dd>${m.mercados.length ? m.mercados.map(c => `<span>${E(c === 'LA' ? 'América Latina' : U.pais(c))}</span>`).join(', ') : 'Global'}</dd></div>
        <div><dt>Perfil comercial</dt><dd>${E(perf.n)}: ${E(perf.d)} <span class="dn-selo sim">simulação</span></dd></div><div><dt>Porte no jogo</dt><dd>${m.porte} de 5 · até ${f(Dono.Patro.PODER[m.porte] * Chefe.escala(p.ano))} por ano no automobilismo <span class="dn-selo sim">simulação</span></dd></div></dl>
        <p class="dn-fonte">Fonte dos fatos: <a href="${E(Dono.Patro.url(m))}" target="_blank" rel="noopener">${/^https?:/.test(m.w) ? 'site da empresa' : 'Wikipedia'}</a>${m.conf === 'm' ? ' · confiança média: parte do registro não foi confirmada pela fonte' : ''}. O uso do nome na simulação não indica parceria real.</p>`),
        bloco('No automobilismo', hist)], 'chx-2') +
      linha([bloco('Para as suas divisões', divs.length ? `<ul class="dn-linhas">${sit}</ul>` : '<p class="dn-nota">Sem divisões.</p>'),
        bloco('Com a organização', nossos.length ? `<ul class="dn-linhas">${nossos.map(c => `<li><div><b>${c.ini} a ${c.fim} · ${E(Dono.Patro.nomeEspaco(c.espaco, (divDe(c.div) || {}).sk))}</b><span>${c.status === 'ativo' ? 'Ativo' : 'Encerrado: ' + E(c.motivo || '')}</span></div><em>${f(c.valor)}</em></li>`).join('')}</ul>` : '<p class="dn-nota">Nenhum contrato até agora.</p>')], 'chx-2') };
};
A.pedir = (mid, did) => U.fazer(() => {
  const p = Dono.p, m = Dono.Patro.marca(mid), d = divDe(did);
  /* o comercial bate em uma porta por vez: um pedido a cada três semanas por divisão */
  const ult = (p.pedidosDiv = p.pedidosDiv || {})[did];
  const espera = ult ? 3 - ((p.ano - ult.ano) * 52 + p.sem - ult.sem) : 0;
  if(espera > 0) return 'O comercial ainda está na última reunião. O próximo pedido sai em ' + espera + (espera === 1 ? ' semana.' : ' semanas.');
  p.pedidosDiv[did] = { ano: p.ano, sem: p.sem };
  (p.pedidos = p.pedidos || {})[mid + '|' + did] = p.ano;
  const a = Dono.Patro.atratividade(m, d);
  const g = Dono.rnd('pedido|' + mid + '|' + did + '|' + p.ano);
  if(a < .42 || !g.chance(.3 + a * .65)) return m.nome + ' agradeceu e disse que, por enquanto, não tem interesse.';
  const of = Dono.Patro.montarOferta(m, d, a, g, Dono.Patro.espacosLivres(d));
  if(!of) return 'Não há espaço livre no carro.';
  (p.ofertas = p.ofertas || []).push(of);
  return m.nome + ' mandou uma proposta: ' + f(of.valor) + ' por ano.';
}, { ir: 'patrocinio', arg: { v: 'mesa' } });
U.pinturaHTML = function(arg){
  const divs = Dono.Div.ativas();
  if(!divs.length) return bloco('Pintura', '<p class="dn-nota">Sem divisões.</p>');
  return divs.filter(d => !arg.div || d.id === arg.div).map(d => {
    const at = Dono.Patro.ativos(d);
    const por = {}; at.forEach(c => por[c.espaco] = c);
    const esps = Dono.Patro.espacosDe(d);
    return `<section class="chx-p"><div class="chx-p-cab"><h2 data-i18n-ignore>${E(d.nome)}</h2><p>${at.length} de ${esps.length} espaços vendidos</p></div><div class="dn-pintura">${Dono.Pintura.daDivisao(d, true)}
      <ul class="dn-esps">${esps.map(k => { const c = por[k]; return `<li class="${c ? '' : 'livre'}"><span>${E(Dono.Patro.nomeEspaco(k, d.sk))} · ${Math.round(Dono.Patro.ESPACOS[k].share * 100)}% do valor do carro</span>${c ? U.logoMarca(Dono.Patro.marca(c.marca)) : ''}<b data-i18n-ignore>${c ? E(Dono.Patro.marca(c.marca).nome) : 'Livre'}</b><em>${c ? f(c.valor) + ' por ano, até ' + c.fim : 'à venda'}</em></li>`; }).join('')}</ul>
      <p class="dn-nota">A pintura acompanha os contratos: quando um termina, a marca sai do carro. As logos são das próprias empresas e mudam com a época.</p></div></section>`; }).join('');
};
U.regrasHTML = function(){
  const p = Dono.p, base = (window.DONO_MARCAS || {}).conflitos || {}, off = p.config.semConflito;
  return bloco('Exclusividade comercial', `<p class="dn-nota">Marcas da mesma categoria de produto não dividem a mesma equipe. Cada regra pode ser desligada.</p><ul class="dn-linhas">${Object.keys(base).map(k => `<li><div><b>${E(Dono.Patro.nomeCat(k))}</b><span>${base[k].length > 1 || base[k][0] !== k ? 'Não divide a equipe com: ' + base[k].map(x => '<span>' + E(Dono.Patro.nomeCat(x)) + '</span>').join(', ') : 'Uma marca por equipe'}</span></div><div class="dn-bts"><button class="dn-bt" aria-pressed="${!off[k]}" onclick="Dono.UI.a.regra('${k}', false)">Ligada</button><button class="dn-bt" aria-pressed="${!!off[k]}" onclick="Dono.UI.a.regra('${k}', true)">Desligada</button></div></li>`).join('')}</ul>`);
};
A.regra = (k, desliga) => U.fazer(() => { Dono.p.config.semConflito[k] = desliga; }, { ir: 'patrocinio', arg: { v: 'regras' } });

/* ═══ FINANÇAS ═══ */
P.financas = function(){
  const p = Dono.p, Fn = Dono.Fin;
  const a = Fn.doAno(p.ano), val = Fn.valorEmpresa(), rat = Fn.rating();
  const chips = [U.chip('Caixa do grupo', f(Fn.caixaTotal()), 'holding ' + f(p.fin.caixa), Fn.caixaTotal() < 0 ? 'neg' : ''), U.chip('Patrimônio', f(Fn.patrimonio())), U.chip('Valor da empresa', f(val.total), 'estimativa do jogo'),
    U.chip('Capital de giro', f(Fn.capitalGiro())), U.chip('Dívida', f(Fn.dividaTotal()), null, Fn.dividaTotal() > 0 ? 'neg' : ''), U.chip('Crédito', rat.letra, 'juros de ' + (rat.taxa * 100).toFixed(1).replace('.', ',') + '% ao ano')];
  const contas = (g, obj) => Object.keys(obj).sort((x, y) => Math.abs(obj[y]) - Math.abs(obj[x])).map(k => `<li><div><b>${E(Fn.conta(k).n)}</b></div><em class="${obj[k] < 0 ? 'neg' : ''}">${f(obj[k])}</em></li>`).join('');
  const dre = bloco('Demonstrativo de ' + p.ano, `<ul class="dn-linhas">${contas('receita', a.receita) || '<li><div><span>Sem receitas ainda.</span></div></li>'}<li class="nossa"><div><b>Receitas</b></div><em>${f(a.tr)}</em></li>
    ${contas('despesa', a.despesa)}<li class="nossa"><div><b>Despesas</b></div><em class="neg">${f(a.td)}</em></li><li class="nossa"><div><b>Resultado</b></div><em class="${a.resultado < 0 ? 'neg' : a.resultado > 0 ? 'pos' : ''}">${f(a.resultado)}</em></li></ul>
    ${Object.keys(a.capital).length ? `<h3 class="dn-sub">Movimentos de capital</h3><ul class="dn-linhas">${contas('capital', a.capital)}</ul>` : ''}
    <p class="dn-nota">Consolidado do grupo. As transferências entre a holding e as divisões se anulam e não aparecem como receita nem despesa.</p>`, { cab: 'consolidado' });
  const porDiv = bloco('Por divisão', `<ul class="dn-linhas">${Dono.Div.ativas().map(d => { const s = Fn.doAno(p.ano, d.id); return `<li><div><b data-i18n-ignore>${E(d.nome)}</b><span>receita ${f(s.tr)} · despesa ${f(-s.td)} · caixa ${f(d.C.caixa)}</span></div><em class="${s.resultado < 0 ? 'neg' : ''}">${f(s.resultado)}</em></li>`; }).join('')}
    <li><div><b>Holding</b><span>receita ${f(Fn.doAno(p.ano, 'grupo').tr)} · despesa ${f(-Fn.doAno(p.ano, 'grupo').td)} · caixa ${f(p.fin.caixa)}</span></div><em class="${Fn.doAno(p.ano, 'grupo').resultado < 0 ? 'neg' : ''}">${f(Fn.doAno(p.ano, 'grupo').resultado)}</em></li></ul>`);
  const divs = p.fin.dividas;
  const ofs = Fn.ofertasEmprestimo();
  const div = bloco('Dívidas e crédito', `${divs.length ? `<ul class="dn-linhas">${divs.map(x => `<li><div><b>Empréstimo de ${x.ano}</b><span>parcela ${f(x.parcela)} por mês · faltam ${x.restam} meses · juros de ${(x.taxa * 100).toFixed(1).replace('.', ',')}% ao ano</span></div><div class="acoes"><em>${f(x.saldo)}</em><button class="dn-bt" ${p.fin.caixa < x.saldo ? 'disabled title="A holding não tem caixa para quitar."' : ''} onclick="Dono.UI.a.quitar('${x.id}')">Quitar</button>${x.renegociada ? '' : `<button class="dn-bt" onclick="Dono.UI.a.reneg('${x.id}')">Renegociar</button>`}</div></li>`).join('')}</ul>` : '<p class="dn-nota">Sem dívidas.</p>'}
    <h3 class="dn-sub">O que os bancos oferecem</h3>${ofs.length ? `<ul class="dn-linhas">${ofs.map((o, i) => `<li><div><b>${f(o.principal)} em ${o.meses} meses</b><span>parcela de ${f(o.parcela)} · ${(o.taxa * 100).toFixed(1).replace('.', ',')}% ao ano</span></div><div class="acoes"><button class="dn-bt" onclick="Dono.UI.a.tomar(${i})">Tomar</button></div></li>`).join('')}</ul>` : '<p class="dn-nota">Com a nota de crédito de hoje, nenhum banco empresta mais.</p>'}
    <p class="dn-nota">Taxas e limites são do jogo, pela nota de crédito: reputação empresarial, receita e o quanto o grupo já deve.</p>`);
  const ctrl = bloco('Controles', `<ul class="dn-linhas pilha"><li><div><b>Marketing do grupo</b><span>Verba anual, paga mês a mês. Faz a popularidade crescer.</span></div><div class="dn-bts">${[0, .5e6, 2e6, 6e6, 15e6].map(v => { const x = Dono.arred(Chefe.M1(v, p.ano) * Math.max(.2, Dono.Pessoal.fatorGrupo()), 10000); return `<button class="dn-bt" aria-pressed="${p.fin.marketing === x}" onclick="Dono.UI.a.mkt(${x})">${x ? f(x) : 'Nada'}</button>`; }).join('')}</div></li></ul>`);
  const hist = p.fin.historico.slice(-12).reverse();
  const hHTML = bloco('Ano a ano', hist.length ? `<div class="dn-reg-wrap"><table class="dn-reg"><thead><tr><th>Ano</th><th style="text-align:right">Receita</th><th style="text-align:right">Despesa</th><th style="text-align:right">Resultado</th><th style="text-align:right">Caixa</th><th style="text-align:right">Valor</th></tr></thead><tbody>${hist.map(h => `<tr><td class="n">${h.ano}</td><td class="num">${f(h.receita)}</td><td class="num">${f(-h.despesa)}</td><td class="num" style="color:${h.resultado < 0 ? 'var(--red-txt)' : 'inherit'}">${f(h.resultado)}</td><td class="num">${f(h.caixa)}</td><td class="num">${f(h.valor)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="dn-nota">O primeiro ano ainda não fechou.</p>');
  const ext = bloco('Extrato', `<ul class="dn-linhas">${p.fin.extrato.slice(0, 30).map(x => `<li><div><b>${E(x.desc || Fn.conta(x.conta).n)}</b><span>${E(Dono.txDataAno(x.ano, x.sem))} · ${E(Fn.conta(x.conta).n)} · ${x.div ? '<span data-i18n-ignore>' + E((divDe(x.div) || {}).nome || 'divisão encerrada') + '</span>' : 'holding'}</span></div><em class="${x.v < 0 ? 'neg' : 'pos'}">${f(x.v)}</em></li>`).join('')}</ul>`, { cab: 'os lançamentos mais recentes' });
  const vb = bloco('Quanto a organização vale', `<dl class="chx-fatos">${val.divisoes.map(x => `<div><dt data-i18n-ignore>${E(x.d.nome)}</dt><dd>${f(x.v.total - x.v.caixa)}</dd></div>`).join('')}<div><dt>Marca</dt><dd>${f(val.marca)}</dd></div><div><dt>Instalações do grupo</dt><dd>${f(val.inst)}</dd></div>${val.ind ? `<div><dt>Indústria</dt><dd>${f(val.ind)}</dd></div>` : ''}${val.part ? `<div><dt>Participações</dt><dd>${f(val.part)}</dd></div>` : ''}<div><dt>Caixa</dt><dd>${f(val.caixa)}</dd></div><div class="neg"><dt>Dívidas</dt><dd>${f(-val.divida)}</dd></div><div><dt>Total</dt><dd><b>${f(val.total)}</b> · do dono (${p.dono.part}%): ${f(val.doDono)}</dd></div></dl><p class="dn-nota sim"><b>Simulação:</b> a avaliação é uma estimativa do jogo (vaga na categoria, estrutura, receita, marca, caixa e dívidas), não um preço de mercado real.</p>`);
  return { titulo: 'Finanças', sub: 'Caixa, contas, dívidas e o valor do grupo', chips,
    html: bloco('Mês a mês em ' + p.ano, U.grafMeses(p.ano, 190)) + linha([dre, `<div class="chx-col">${porDiv}${vb}</div>`], 'chx-2') + linha([div, `<div class="chx-col">${ctrl}${hHTML}</div>`], 'chx-2') + ext };
};
A.quitar = id => U.fazer(() => Dono.Fin.quitar(id) ? 'Dívida quitada.' : 'Não deu para quitar.');
A.reneg = id => U.fazer(() => Dono.Fin.renegociar(id) ? 'Dívida renegociada.' : '');
A.tomar = i => U.fazer(() => { const of = Dono.Fin.ofertasEmprestimo()[i]; if(!of) return ''; Dono.Fin.tomar(of); return 'Empréstimo de ' + f(of.principal) + ' na holding.'; });
A.mkt = v => U.fazer(() => { Dono.p.fin.marketing = v; });

/* ═══ ENGENHARIA ═══ */
P.engenharia = function(id){
  const divs = Dono.Div.ativas();
  if(!divs.length) return { titulo: 'Engenharia', html: vazio('Sem divisão', 'A engenharia trabalha nos carros das divisões.') };
  const d = divDe(id) || divs[0];
  const p = Dono.p, C = d.C;
  const sel = `<div class="chx-vistas">${divs.map(x => `<button aria-pressed="${x === d}" onclick="Dono.UI.ir('engenharia','${x.id}')" data-i18n-ignore>${E(x.nome)}</button>`).join('')}</div>`;
  const areas = Dono.em(d, () => Chefe.areasAtivas().filter(a => a !== 'futuro'));
  const carro = bloco('O carro', `<div class="chx-barras">${['aero', 'chassi', 'motor', 'confiab'].map(a => U.barra(Chefe.AREAS[a].n + (areas.indexOf(a) < 0 && a !== 'confiab' ? ' (fora do desenvolvimento nesta categoria)' : ''), C.carro[a] || 0)).join('')}</div>
    <dl class="chx-fatos chx-fatos-2"><div><dt>Força do carro</dt><dd>${Dono.em(d, () => (Math.round(Chefe.forca() * 10) / 10).toFixed(1).replace('.', ','))}</dd></div>${C.temporada ? `<div><dt>No grid</dt><dd>${C.temporada.rankCarro}º</dd></div>` : ''}<div><dt>Plano de gasto</dt><dd>${f(Dono.em(d, () => Chefe.custoPlano()))}</dd></div></dl>
    <p class="dn-nota">Os números do carro são os do motor do modo chefe. Acima do melhor carro da época, cada ponto custa mais: dinheiro não compra desempenho infinito.</p>`);
  const prog = d.pd || {}, mat = d.pdMat || {};
  const progs = bloco('Programas de pesquisa', `<ul class="dn-linhas pilha">${Dono.Eng.programasDe(d).map(x => `<li><div><b>${E(x.n)}</b><span>maturidade ${(mat[x.k] || 0).toFixed(1).replace('.', ',')} de 5 · ${x.ef ? 'Melhora: ' + Object.keys(x.ef).map(a => `<span>${E(Chefe.AREAS[a].n)}</span>`).join(', ') : ''}${x.ef && x.pista ? ' · ' : ''}${x.pista ? 'Rende mais em: ' + Object.keys(x.pista).map(t => `<span>${E(U.tipoPista(t))}</span>`).join(', ') : ''}</span></div>
      <div class="dn-bts">${[0, 1, 2, 3, 4, 5].map(n => `<button class="dn-bt" aria-pressed="${(prog[x.k] || 0) === n}" onclick="Dono.UI.a.prog('${d.id}','${x.k}',${n})">${n ? f(Dono.Eng.custoProg(d, n)) : 'Nada'}</button>`).join('')}</div></li>`).join('')}</ul>
    <p class="dn-nota">A verba de cada programa é paga no começo da temporada e vira conhecimento aos poucos: a maturidade sobe um pouco a cada ano de verba. Custo anual escolhido: ${f(Dono.Eng.custoProgramas(d))}. Cada categoria tem a própria árvore.</p>`);
  const teto = Dono.em(d, () => Chefe.tetoConta());
  const tetoHTML = teto ? bloco('Teto de gastos', `<dl class="chx-fatos chx-fatos-2"><div><dt>Limite do ano</dt><dd>${f(teto.teto)}</dd></div><div><dt>Gasto até agora</dt><dd>${f(teto.gasto)}</dd></div><div class="${teto.pct > 1 ? 'neg' : ''}"><dt>Projeção</dt><dd>${f(teto.proj)}</dd></div></dl><p class="dn-nota">A pesquisa conta no teto. Estourar significa multa e menos túnel de vento no ano seguinte.</p>`) : '';
  const staff = bloco('Engenharia da divisão', `<ul class="dn-linhas">${Dono.em(d, () => Chefe.funcoesAtivas().map(k => { const s = C.staff[k]; return `<li><div><b>${E(CH_FUNCOES[k].n)}</b><span data-i18n-ignore>${s ? E(s.nome) + (s.real ? '' : '') : 'Vago'}</span></div><em>${s ? Chefe.nivelStaff(s) : '—'}</em></li>`; }).join(''))}</ul><p class="dn-nota">O chefe de equipe preenche as vagas no inverno; você contrata, substitui ou demite quando quiser.</p><div class="dn-bts"><button class="dn-bt" onclick="Dono.UI.ir('pessoal', ${js({ v: 'equipe' })})">Mudar a engenharia</button></div>`);
  return { titulo: 'Engenharia', sub: 'Pesquisa e desenvolvimento por categoria', html: sel + linha([carro, `<div class="chx-col">${staff}${tetoHTML}</div>`], 'chx-2') + progs };
};
A.prog = (id, k, n) => U.fazer(() => { const d = divDe(id); d.pd = d.pd || {}; d.pd[k] = n; return Dono.p.fase === 'inverno' ? 'Vale a partir desta temporada.' : 'Vale a partir da próxima temporada (a verba deste ano já foi paga).'; });

/* ═══ INFRAESTRUTURA ═══ */
P.infra = function(){
  const p = Dono.p, Eng = Dono.Eng;
  const obras = p.obras || [];
  const grupo = bloco('Instalações do grupo', `<div class="dn-instals">${Eng.ORDEM.map((k, i) => { const I = Eng.INSTAL[k], nv = Eng.nivel(k), ob = obras.find(o => o.k === k); const req = nv < 5 ? Eng.requisitos(k, nv + 1) : ['Nível máximo.'];
    return `<article class="dn-instal dn-sobe${ob ? ' obra' : ''}" style="--i:${i}"><div class="dn-instal-foto">${U.foto('instal-' + k, { sizes: '(max-width: 700px) 92vw, 30vw' })}<b>${E(I.n)}</b><span class="niv" role="img" aria-label="Nível ${nv} de 5">${[1, 2, 3, 4, 5].map(j => `<i class="${j <= nv ? 'on' : ''}"></i>`).join('')}</span></div>
      <div class="dn-instal-tx"><p>${E(I.d)}</p><p>${ob ? 'Obra do nível ' + ob.nv + ' pronta em ' + Dono.txData(ob.ano, ob.sem) : nv < 5 ? 'Nível ' + (nv + 1) + ': ' + f(Eng.custo(k, nv + 1)) + ', ' + Eng.semanas(k, nv + 1) + ' semanas de obra' + (req.length ? ' · ' + E(req[0]) : '') : 'Nível máximo'}</p>
      <div class="acoes"><span>${nv ? 'manutenção ' + f(Chefe.M1(I.manut, p.ano) * nv * clamp(Eng.fator(), .25, 1.2)) + ' por ano' : 'instalação nova'}</span>${!ob && nv < 5 ? `<button class="dn-bt" ${req.length ? `disabled title="${E(req[0])}"` : ''} onclick="Dono.UI.a.construir('${k}')">Construir</button>` : ''}</div></div></article>`; }).join('')}</div>
    <p class="dn-nota">A sede sustenta ${Eng.capacidadeSede()} ${Eng.capacidadeSede() === 1 ? 'divisão' : 'divisões'}. Com mais divisões que isso, a estrutura improvisada custa mais e o centro de engenharia rende menos para cada uma.</p>
    ${U.creditos(Eng.ORDEM.map(k => [Eng.INSTAL[k].n, 'instal-' + k]))}`);
  const divs = Dono.Div.ativas().map(d => bloco(E(d.nome), `<ul class="dn-linhas">${Dono.em(d, C => ['fabrica', 'tunel', 'sim'].filter(k => C.ano >= Chefe.INSTAL[k].de).map(k => { const nv = C.instal[k] || 0, ob = C.obras[k]; const custo = nv < 5 ? Chefe.custoInstal(k, nv + 1) : 0;
      return `<li><div><b>${E(Chefe.nomeInstal(k))} ${U.niv(nv, 5, !!ob)}</b><span>${E(Chefe.INSTAL[k].d)}</span><span>${ob ? 'Obra pronta em ' + ob.pronto : nv < 5 ? 'Nível ' + (nv + 1) + ': ' + f(custo) + ' (pronto no ano seguinte)' : 'Nível máximo'}${nv ? ' · equipamento de ' + Chefe.idadeInstal(k) + ' anos' : ''}</span></div>
        <div class="acoes">${!ob && nv < 5 ? `<button class="dn-bt" ${C.caixa < custo ? 'disabled' : ''} onclick="Dono.UI.a.construirDiv('${d.id}','${k}')">Construir</button>` : ''}${!ob && nv && Chefe.idadeInstal(k) >= 3 ? `<button class="dn-bt" onclick="Dono.UI.a.modernizar('${d.id}','${k}')">Modernizar (${f(Chefe.custoModernizar(k))})</button>` : ''}</div></li>`; }).join(''))}</ul><p class="dn-nota">Pago pelo caixa da divisão (${f(d.C.caixa)}).</p>`)).join('');
  let ind = '';
  if(p.ind){
    const I = p.ind, S = Dono.Ind.SEGMENTOS[I.seg];
    ind = bloco('Fábrica de carros de rua', `<dl class="chx-fatos chx-fatos-2"><div><dt>Segmento</dt><dd>${E(S.n)}</dd></div><div><dt>Capacidade</dt><dd>${U.n(I.cap)} por ano</dd></div><div><dt>Vendas estimadas</dt><dd>${U.n(Dono.Ind.vendasAno())} por ano</dd></div></dl>
      ${I.hist.length ? `<ul class="dn-linhas">${I.hist.slice(-5).reverse().map(h => `<li><div><b>${h.ano}</b></div><em>${U.n(h.un)} carros</em></li>`).join('')}</ul>` : ''}
      <div class="dn-bts"><button class="dn-bt" onclick="Dono.UI.a.ampliar()">Ampliar a fábrica em 50% (${f(Dono.Ind.custoAmpliar())})</button></div>
      <p class="dn-nota sim"><b>Simulação:</b> vendas, preço e margem são números do jogo. Vitórias e a reputação técnica do grupo ajudam a vender.</p>`);
  }
  return { titulo: 'Infraestrutura', sub: 'O que o grupo constrói e o que cada divisão constrói', chips: [U.chip('Holding', f(p.fin.caixa)), U.chip('Obras em andamento', obras.length + Dono.Div.ativas().reduce((s, d) => s + Object.keys(d.C.obras || {}).length, 0))],
    html: grupo + linha([`<div class="chx-col">${divs}</div>`, `<div class="chx-col">${ind}</div>`], 'chx-2') };
};
A.construir = k => U.fazer(() => Dono.Eng.construir(k));
A.construirDiv = (id, k) => U.fazer(() => { const d = divDe(id); const r = Dono.em(d, () => Chefe.construir(k)); return r ? 'Obra iniciada: nível ' + r.nv + ' por ' + f(r.custo) + '.' : 'Não deu para construir.'; });
A.modernizar = (id, k) => U.fazer(() => { const d = divDe(id); const r = Dono.em(d, () => Chefe.modernizar(k)); return r ? 'Modernização iniciada.' : 'Não deu para modernizar.'; });
A.ampliar = () => U.fazer(() => Dono.Ind.ampliar());

/* ═══ MERCADO ═══ */
P.mercado = function(){
  const p = Dono.p;
  const orgs = Dono.Mercado.orgs();
  const tab = bloco('Organizações rivais', orgs.length ? `<div class="dn-reg-wrap"><table class="dn-reg"><thead><tr><th>Equipe</th><th>Série</th><th>Personalidade</th><th style="text-align:right">Força</th></tr></thead><tbody>${orgs.sort((a, b) => b.str - a.str).map(o => `<tr><td class="n" data-i18n-ignore><span class="dn-n-logo">${U.logoEquipe(o.nome, o.sk, p.ano, 'p')}<span>${E(o.nome)}</span></span></td><td class="dim">${E(o.cat || SERIES[o.sk].name)}</td><td class="dim">${E(Dono.Mercado.PERSONALIDADES[o.perso].n)}</td><td class="num">${Math.round(o.str)}</td></tr>`).join('')}</tbody></table></div>
    <p class="dn-nota sim"><b>Simulação:</b> cada equipe real das categorias das suas divisões é uma organização rival com uma personalidade dada pelo jogo. Elas disputam marcas e funcionários e fazem propostas pelas suas divisões. A força é a do motor do jogo para aquele ano.</p>` : '<p class="dn-nota">Sem divisões, sem rivais diretos.</p>');
  const marcas = Object.keys(p.mercado.marcas || {}).map(id => ({ m: Dono.Patro.marca(id), x: p.mercado.marcas[id] })).filter(y => y.m);
  const mHTML = bloco('Marcas com as rivais', marcas.length ? `<ul class="dn-linhas">${marcas.map(y => `<li class="com-logo">${U.logoMarca(y.m)}<div><b data-i18n-ignore>${E(y.m.nome)}</b><span>${E(y.x.eq)} · ${E(SERIES[y.x.sk] ? SERIES[y.x.sk].name : '')} · até ${y.x.ate}</span></div></li>`).join('')}</ul><p class="dn-nota">Até o último ano documentado, o jogo não dá nome a acordos que a história não registrou.</p>` : '<p class="dn-nota">Nenhuma marca fechada pelas rivais ainda.</p>');
  const news = bloco('Notícias do mercado', `<ul class="chx-news">${(p.mercado.noticias || []).slice(0, 12).map(n => `<li>${E(n.t)}<small>${n.ano}</small></li>`).join('') || '<li>Nada ainda.</li>'}</ul><ul class="chx-news">${p.noticias.slice(0, 10).map(n => `<li class="${n.tipo}">${E(n.txt)}<small>${E(Dono.txDataAno(n.ano, n.sem))}</small></li>`).join('')}</ul>`);
  return { titulo: 'Mercado', sub: 'O mundo continua sem você', html: linha([tab, `<div class="chx-col">${mHTML}${news}</div>`], 'chx-2') };
};

/* ═══ EXPANSÃO ═══ */
P.expansao = function(arg){
  const p = Dono.p;
  arg = arg || {};
  const cats = Dono.Div.categorias(p.ano, p.org.cc);
  const porSerie = {};
  cats.forEach(c => (porSerie[c.sk] = porSerie[c.sk] || []).push(c));
  const inv = p.fase === 'inverno';
  const abrir = bloco('Abrir uma divisão', `${inv ? '' : '<p class="dn-nota">Divisões novas entram no inverno, antes da temporada.</p>'}<div class="dn-cats">${SERIES_KEYS.filter(sk => porSerie[sk]).map(sk => `<div class="dn-cat-serie">${U.faixaSerie ? U.faixaSerie(sk) : `<b>${E(SERIES[sk].name)}</b>`}${porSerie[sk].slice().reverse().map(c => { const r = Dono.Div.requisitos(sk, c.cat, p.ano, p.org.cc, 'fundar');
      return `<div class="dn-cat-linha"><div><b>${E(c.cat)}</b><span>${c.topo ? 'Principal' : 'Acesso'} · ${f(r.custo)} por ano${r.taxa ? ' · inscrição ' + f(r.taxa) : ''}${r.motivos.length ? ' · ' + E(r.motivos[0]) : ''}</span></div><span class="dn-selo ${r.ok ? 'ok' : 'no'}">${r.ok ? 'Possível' : 'Ainda não'}</span>
        <button class="dn-bt" ${r.ok && inv ? '' : 'disabled'} onclick="Dono.UI.a.abrir('${sk}', ${js(c.cat)})">Abrir</button></div>`; }).join('')}</div>`).join('')}</div>${U.creditos ? U.creditos(SERIES_KEYS.filter(k => porSerie[k]).map(k => [SERIES[k].name, 'serie-' + k])) : ''}
    <p class="dn-nota">Custos pela conta do jogo para a época; na F1, a federação ainda analisa a inscrição. A reputação empresarial e a capacidade técnica do grupo contam.</p>`);
  const sks = SERIES_KEYS.filter(k => SERIES[k].from <= p.ano);
  const sk = sks.indexOf(arg.sk) >= 0 ? arg.sk : sks[0];
  const venda = Dono.Div.aVenda(sk, p.ano);
  const comprar = bloco('Comprar uma equipe', `<div class="chx-vistas" style="margin:0">${sks.map(k => `<button aria-pressed="${k === sk}" onclick="Dono.UI.ir('expansao', ${js({ sk: k })})">${E(SERIES[k].name)}</button>`).join('')}</div>
    ${venda.length ? `<ul class="dn-linhas">${venda.map(t => `<li><div><b data-i18n-ignore>${E(t.nome)}</b><span>força ${Math.round(t.str)} em ${p.ano} · participação de 20%: ${f(t.preco * .2)}</span></div><div class="acoes"><em>${f(t.preco)}</em><button class="dn-bt" ${inv && p.fin.caixa >= t.preco ? '' : `disabled title="${!inv ? 'Compras de equipe fecham no inverno.' : 'A holding não tem caixa para esta compra.'}"`} onclick="Dono.UI.a.comprar('${sk}', ${t.idx}, ${t.preco}, ${js(t.nome)})">Comprar</button><button class="dn-bt" ${p.fin.caixa >= t.preco * .2 ? '' : 'disabled title="A holding não tem caixa para esta compra."'} onclick="Dono.UI.a.participar('${sk}', ${t.idx}, ${t.preco}, ${js(t.nome)}, 20)">Comprar 20%</button></div></li>`).join('')}</ul>` : '<p class="dn-nota">Nenhuma equipe desta série está à venda neste ano.</p>'}
    ${U.disputa ? `<div class="dn-dec"><b>A ${E(U.disputa.rival)} cobriu o seu lance</b><p>A venda da ${E(U.disputa.nome)} agora sai por ${f(U.disputa.preco)}.</p><div class="dn-bts"><button class="dn-bt" ${p.fin.caixa >= U.disputa.preco ? '' : 'disabled'} onclick="Dono.UI.a.cobrir()">Cobrir</button><button class="dn-bt" onclick="Dono.UI.disputa=null; Dono.UI.render()">Desistir</button></div></div>` : ''}
    <p class="dn-nota sim"><b>Simulação:</b> quem vende e o preço são do jogo, a partir da força real da equipe. Comprar dispensa a inscrição: a equipe vem com pilotos, engenharia e vaga. As equipes de fábrica não vendem.</p>`);
  const parts = bloco('Participações', (p.participacoes || []).length ? `<ul class="dn-linhas">${p.participacoes.map(x => `<li><div><b data-i18n-ignore>${E(x.nome)}</b><span>${x.pct}% · ${E(SERIES[x.sk].name)} · desde ${x.ano}${x.ultimoDiv != null ? ' · último dividendo ' + f(x.ultimoDiv) : ''}</span></div><div class="acoes"><em>${f(x.valor)}</em>${p.divs.some(d => d.status === 'ativa' && d.sk === x.sk && d.C && d.C.topo) ? '' : `<button class="dn-bt" ${inv && p.fin.caixa >= Dono.Jogo.precoControle(x) ? '' : 'disabled'} onclick="Dono.UI.a.controlar('${x.id}')">Comprar o controle (${f(Dono.Jogo.precoControle(x))})</button>`}<button class="dn-bt" onclick="Dono.UI.a.venderPart('${x.id}')">Vender</button></div></li>`).join('')}</ul>` : '<p class="dn-nota">Nenhuma participação. Comprar parte de uma equipe rende dividendos pelo resultado dela, sem mandar no esporte; comprar a equipe inteira a transforma numa divisão.</p>');
  const regioes = {};
  Dono.Div.ativas().forEach(d => { const r = Dono.Div.REGIAO[d.sk]; regioes[r] = (regioes[r] || 0) + 1; });
  const pres = bloco('Presença', `<dl class="chx-fatos chx-fatos-2"><div><dt>Divisões</dt><dd>${Dono.Div.ativas().length}</dd></div><div><dt>Sede sustenta</dt><dd>${Dono.Eng.capacidadeSede()}</dd></div>${Object.keys(regioes).map(r => `<div><dt>${r === 'global' ? 'Campeonatos mundiais' : 'Mercado ' + E(U.pais(r))}</dt><dd>${regioes[r]}</dd></div>`).join('')}</dl>
    <p class="dn-nota">Cada divisão nova aumenta a popularidade e o valor da marca, e cada mercado novo traz patrocinadores de lá. Também aumenta a folha, a estrutura e o risco.</p>`);
  return { titulo: 'Expansão', sub: 'Novas categorias, compras, participações', chips: [U.chip('Holding', f(p.fin.caixa)), U.chip('Reputação empresarial', Math.round(p.rep.empresarial)), U.chip('Capacidade técnica', Math.round(p.rep.tecnica))],
    html: linha([abrir, `<div class="chx-col">${comprar}${parts}${pres}</div>`], 'chx-2') };
};
A.abrir = (sk, cat) => U.fazer(() => Dono.Jogo.abrirDivisao({ sk, cat }), { ir: 'divisoes' });
A.comprar = (sk, idx, preco, nome) => { const r = Dono.Jogo.comprarEquipe({ sk, idx, preco, nome }); if(!r.ok && r.disputa){ U.disputa = Object.assign({ sk, idx, nome }, r.disputa); U.toast(r.t); U.render(); return; } U.disputa = null; U.fazer(() => r, { ir: r.ok ? 'divisoes' : 'expansao' }); };
A.cobrir = () => { const d = U.disputa; if(!d) return; U.disputa = null; U.fazer(() => Dono.Jogo.comprarEquipe({ sk: d.sk, idx: d.idx, preco: d.preco, nome: d.nome, cobrir: true, precoCoberto: d.preco }), { ir: 'divisoes' }); };
A.participar = (sk, idx, preco, nome, pct) => U.fazer(() => Dono.Jogo.comprarParticipacao({ sk, idx, preco, nome, pct }));
A.venderPart = id => U.fazer(() => Dono.Jogo.venderParticipacao(id));
A.controlar = id => U.fazer(() => Dono.Jogo.controlar(id), { ir: 'divisoes' });

/* ═══ CALENDÁRIO ═══ */
P.calendario = function(){
  const p = Dono.p;
  const L = Dono.Agenda.proximos(60);
  const porMes = {};
  L.forEach(x => { const k = x.ano + '-' + Dono.mesDaSemana(x.ano, x.sem); (porMes[k] = porMes[k] || []).push(x); });
  const ag = Object.keys(porMes).map(k => { const [a, m] = k.split('-').map(Number); return `<h3 class="dn-sub">${E(Dono.nomeMes(m))} · ${a}</h3><ul class="dn-vem">${porMes[k].map(x => `<li><small>${Dono.txData(x.ano, x.sem, true)}</small><span>${x.cc ? U.flag(x.cc) : ''}${E(x.txt)}${x.div ? ' · <span data-i18n-ignore>' + E((divDe(x.div) || {}).nome || '') + '</span>' : ''}</span></li>`).join('')}</ul>`; }).join('');
  const cals = Dono.Div.ativas().map(d => bloco(E(d.nome), d.cal && d.cal.length ? `<ul class="dn-vem">${d.cal.map((e, i) => { const rel = (d.relat || [])[i]; return `<li><small>${Dono.txData(p.ano, e.sem, true)}</small><span>${U.flag(e.cc)}GP ${E(e.gp)}${rel ? ' · ' + rel.nossos.map(n => n.pos ? n.pos + 'º' : 'abandono').join(' · ') : ''}</span></li>`; }).join('')}</ul><p class="dn-nota">A ordem das etapas é a do calendário real da categoria; a semana de cada uma é aproximada.</p>` : '<p class="dn-nota">O calendário sai no começo da temporada.</p>')).join('');
  return { titulo: 'Calendário', sub: 'Corridas, obras, prazos e compromissos', html: linha([bloco('Próximos compromissos', ag || '<p class="dn-nota">Nada marcado.</p>'), `<div class="chx-col">${cals || bloco('Corridas', '<p class="dn-nota">Sem divisões.</p>')}</div>`], 'chx-2') };
};

/* ═══ RESULTADOS ═══ */
P.resultados = function(arg){
  const p = Dono.p;
  arg = arg || {};
  const divs = Dono.Div.ativas();
  if(!divs.length) return { titulo: 'Resultados', html: vazio('Sem divisão', 'Os resultados aparecem quando a organização tiver uma equipe correndo.') };
  const d = divDe(arg.div) || divs[0];
  const sel = `<div class="chx-vistas">${divs.map(x => `<button aria-pressed="${x === d}" onclick="Dono.UI.ir('resultados', ${js({ div: x.id })})" data-i18n-ignore>${E(x.nome)}</button>`).join('')}</div>`;
  const sea = d.C.temporada;
  const rel = d.relat || [];
  const r = arg.r != null ? rel[arg.r] : rel[rel.length - 1];
  let relHTML = '<p class="dn-nota">Nenhuma corrida disputada nesta temporada.</p>';
  if(r){
    const mov = r.champAntes ? r.champAntes - r.champ : 0;
    relHTML = `<div class="dn-rel"><div class="dn-rel-cab">${U.flag(r.cc)}<div><b>${E(Dono.nomeGP(r.gp))}</b><span>${E(r.circ || '')} · etapa ${r.r}${r.chuva ? ' · com chuva' : ''}</span></div></div>
      <ul class="dn-linhas">${r.nossos.map(n => `<li class="nossa"><div><b data-i18n-ignore>${E(n.nome)}</b><span>largou em ${n.grid || '—'}º · ritmo de corrida ${n.ritmo ? n.ritmo + 'º de ' + r.largaram : '—'}${n.fl ? ' · volta mais rápida' : ''}</span></div><em>${n.pos ? n.pos + 'º' : n.dnf === 'MEC' ? 'quebrou' : n.dnf === 'ACID' ? 'acidente' : 'fora'} · ${U.pts(n.pts)}</em></li>`).join('')}${(r.fora || []).map(x => `<li class="nossa"><div><b data-i18n-ignore>${E(x.nome)}</b><span>${E(Dono.Div.FORA[x.k] || 'não largou')}</span></div><em>não largou</em></li>`).join('')}</ul>
      <dl class="chx-fatos chx-fatos-2"><div><dt>Vencedor</dt><dd data-i18n-ignore>${E(r.venc || '—')}</dd></div><div><dt>Pole</dt><dd data-i18n-ignore>${E(r.pole || '—')}</dd></div><div><dt>Equipes</dt><dd>${r.champ}º${mov ? (mov > 0 ? ' (sobe ' + mov + ')' : ' (cai ' + (-mov) + ')') : ''}</dd></div><div class="${r.dinheiro < 0 ? 'neg' : ''}"><dt>Prêmios menos custos</dt><dd>${f(r.dinheiro)}</dd></div></dl>
      ${r.notas.length ? `<ul class="chx-news">${r.notas.map(t => `<li>${E(t)}</li>`).join('')}</ul>` : ''}${r.grande ? `<div class="dn-rel-grande"><b>${E(r.grande.nome)}</b>${r.grande.v ? `<span>Prêmio: ${f(r.grande.v)}</span>` : ''}${r.grande.atos.length ? `<ul class="chx-news">${r.grande.atos.map(a => `<li class="${a.bom === true ? 'g' : a.bom === false ? 'rd' : ''}">${E(a.op)} <small>${E(a.txt)}</small></li>`).join('')}</ul>` : ''}</div>` : ''}${r.carta ? `<div class="dn-rel-grande"><b>${E(r.carta.titulo)}</b><span>${E(r.carta.op || '')}</span><span>${E(r.carta.txt)}</span>${r.carta.fora ? '<span>Mas nenhum carro da equipe chegou ao fim.</span>' : ''}</div>` : ''}${r.rival ? `<div class="dn-rel-grande"><b>Rival do ano</b><span>${U.rivalTxt(r.rival)}</span></div>` : ''}${r.tl1 ? `<p class="dn-nota">${U.tl1Txt(r.tl1)}</p>` : ''}${r.nossos.filter(n => n.lugar).map(n => `<p class="dn-nota">${E(n.nome + ' correu no lugar de ' + n.lugar + '.')}</p>`).join('')}
      ${r.evento ? `<p class="dn-nota"><b>${E(r.evento.titulo)}.</b> O chefe escolheu: ${E(r.evento.op)}. ${E(r.evento.txt)}</p>` : ''}
      ${r.lesoes.length ? `<p class="dn-nota">${r.lesoes.map(l => E(l.nome) + (l.fatal ? ' morreu no acidente.' : ' se machucou e fica fora por ' + l.corridas + (l.corridas === 1 ? ' corrida.' : ' corridas.'))).join(' ')}</p>` : ''}
      <h3 class="dn-sub">Os dez primeiros</h3><ul class="dn-linhas">${r.top.map((t, i) => `<li class="${t.me ? 'nossa' : ''}"><div><b><span data-i18n-ignore>${E(t.n)}</span></b><span data-i18n-ignore>${E(t.t || '')}</span></div><em>${t.pos ? t.pos + 'º' : 'fora'}</em></li>`).join('')}</ul>
      <p class="dn-nota">Corrida instantânea: a mesma simulação do modo chefe, com a semente da campanha. O resultado fica gravado e não muda ao carregar o jogo.</p></div>`;
  }
  const lista = rel.length ? `<ul class="dn-linhas">${rel.map((x, i) => `<li class="${x === r ? 'nossa' : ''}"><div><b>${U.flag(x.cc)} ${x.r}. ${E(Dono.nomeGP(x.gp))}</b><span>${x.nossos.map(n => n.pos ? n.pos + 'º' : 'abandono').join(' · ')}</span></div><div class="acoes"><em>${U.pts(x.pts)}</em><button class="dn-bt" onclick="Dono.UI.ir('resultados', ${js({ div: d.id, r: i })})">Ver</button></div></li>`).join('')}</ul>` : '<p class="dn-nota">Nenhuma corrida ainda.</p>';
  const tab = sea && sea.round ? Dono.em(d, () => `<ul class="chx-lista">${Chefe.construtores(sea).slice(0, 14).map((t, i) => `<li class="${t.nossa ? 'nossa' : ''}"><b>${i + 1}</b><s style="background:${t.nossa ? 'var(--tc)' : E(t.color || '#888')}"></s><span data-i18n-ignore>${E(t.name)}</span><em>${t.pts}</em><small>pts</small></li>`).join('')}</ul>`) : '<p class="dn-nota">A classificação aparece depois da primeira corrida.</p>';
  const arq = (d.arquivo || []).slice().reverse();
  return { titulo: 'Resultados', sub: E(d.cat) + ' ' + p.ano, html: sel + linha([bloco('Relatório da corrida', relHTML), `<div class="chx-col">${bloco('Classificação das equipes', tab)}${bloco('Corridas do ano', lista)}${arq.length ? bloco('Temporadas anteriores', `<ul class="dn-linhas">${arq.map(a => `<li><div><b>${a.ano} · ${E(a.cat)}</b><span>${a.relat.length} corridas · ${(v => v + (v === 1 ? ' vitória' : ' vitórias'))(a.relat.filter(x => x.nossos.some(n => n.pos === 1)).length)}</span></div><em>${(d.C.hist.find(h => h.ano === a.ano) || {}).pos || '—'}º</em></li>`).join('')}</ul>`) : ''}</div>`], 'chx-visao') };
};

U.pts = v => v + (v === 1 ? ' pt' : ' pts');
/* o duelo numa corrida: quem chegou na frente e o placar */
U.rivalTxt = x => `${x.res > 0 ? 'Na frente da' : x.res < 0 ? 'Atrás da' : 'Sem ponto contra a'} <span data-i18n-ignore>${E(x.nome)}</span> · ${x.v} a ${x.d}${x.fim ? ' · ' + (x.fim === 'v' ? 'duelo do ano ganho' : x.fim === 'd' ? 'duelo do ano perdido' : 'duelo do ano empatado') : ''}`;
/* o que o treino livre rendeu ao garoto */
U.tl1Txt = t => E(t.ganho > 0 ? t.nome + ' andou no treino livre e evoluiu + ' + String(t.ganho).replace('.', ',') + '.' : t.nome + ' andou no treino livre, mas já está no potencial dele.');
/* ═══ HISTÓRIA ═══ */
P.historia = function(arg){
  const p = Dono.p;
  const b = p.balanco;
  let balanco = '';
  if(b){
    balanco = `<section class="chx-p dn-prox"><h2>Balanço de ${b.ano}</h2><p>O ano está fechado. Revise e comece o próximo.</p>
      <ul class="dn-linhas">${b.divs.map(x => `<li class="${x.campeao ? 'nossa' : ''}"><div><b data-i18n-ignore>${E(x.nome)}</b><span>${E(x.cat)} · ${x.v} ${x.v === 1 ? 'vitória' : 'vitórias'} · ${x.pod} ${x.pod === 1 ? 'pódio' : 'pódios'} · prêmio ${f(x.premio)}${x.campeaoPiloto ? ' · campeão: ' + E(x.campeaoPiloto.nome) : ''}${x.teto ? ' · ' + E(x.teto) : ''}</span></div><em>${x.pos}º <small>/${x.n}</small></em></li>`).join('')}</ul>
      <dl class="chx-fatos chx-fatos-2"><div><dt>Receita</dt><dd>${f(b.fin.receita)}</dd></div><div><dt>Despesa</dt><dd>${f(-b.fin.despesa)}</dd></div><div class="${b.fin.resultado < 0 ? 'neg' : ''}"><dt>Resultado</dt><dd>${f(b.fin.resultado)}</dd></div><div><dt>Valor da empresa</dt><dd>${f(b.fin.valor)}</dd></div></dl>
      ${p.fim ? '' : `<button class="btn btn-gold chx-acao" onclick="Dono.UI.avancar()">Começar a temporada de ${p.ano + 1}</button>`}
      ${b.patro.length ? (() => { const grupos = [['ok', 'Metas cumpridas', x => x.ok && !x.saiu && !x.calote], ['falha', 'Metas falharam', x => !x.ok && !x.saiu && !x.calote], ['saiu', 'Saíram por metas não cumpridas', x => x.saiu], ['calote', 'Romperam sem pagar', x => x.calote]];
        return `<h3 class="dn-sub">Patrocinadores no fim do ano</h3><ul class="dn-linhas">${grupos.map(([k, t, fn]) => { const L = b.patro.filter(fn); return L.length ? `<li><div><b>${t}</b><span data-i18n-ignore>${L.map(x => E(Dono.Patro.marca(x.marca).nome)).join(', ')}</span></div><em class="${k === 'ok' ? 'pos' : k === 'falha' ? '' : 'neg'}">${L.length}</em></li>` : ''; }).join('')}</ul>`; })() : ''}</section>`;
  }
  /* o ano em resumo: as metas uma a uma e o duelo, ao lado das contas */
  if(b && p.fase === 'balanco') balanco += U.metasHTML() + U.rivalHTML();
  const tit = p.titulos.length ? `<ul class="dn-linhas">${p.titulos.slice().reverse().map(t => `<li class="nossa"><div><b>${t.ano} · ${E(t.cat)}</b><span><span data-i18n-ignore>${E(t.nome)}</span> · ${t.tipo === 'pilotos' ? 'título de pilotos' + (t.piloto ? ' com ' + E(t.piloto) : '') : 'título de equipes'}</span></div></li>`).join('')}</ul>` : '<p class="dn-nota">Nenhum título ainda.</p>';
  const anos = p.historia.slice().reverse();
  const gr = (p.grandes || []).slice().reverse();
  const grandes = gr.length ? bloco('As grandes corridas', `<ul class="dn-linhas">${gr.slice(0, 20).map(g => `<li class="${g.pos === 1 ? 'nossa' : ''}"><div><b>${g.ano} · ${E(g.nome)}</b><span><span data-i18n-ignore>${E(g.div)}</span>${g.piloto ? ' · <span data-i18n-ignore>' + E(g.piloto) + '</span>' : ''}${g.v ? ' · ' + f(g.v) : ''}</span></div><em>${g.pos ? g.pos + 'º' : 'fora'}</em></li>`).join('')}</ul>`, { cab: gr.filter(g => g.pos === 1).length ? gr.filter(g => g.pos === 1).length + (gr.filter(g => g.pos === 1).length === 1 ? ' vitória' : ' vitórias') : '' }) : '';
  const tab = anos.length ? `<div class="dn-reg-wrap"><table class="dn-reg"><thead><tr><th>Ano</th><th>Divisões e posições</th><th style="text-align:right">Resultado</th><th style="text-align:right">Valor</th><th style="text-align:right">Esportiva</th></tr></thead><tbody>${anos.map(h => `<tr><td class="n">${h.ano}</td><td class="dim">${h.divs.map(x => E(x.cat) + ' ' + x.pos + 'º').join(' · ') || '—'}</td><td class="num" style="color:${h.fin.resultado < 0 ? 'var(--red-txt)' : 'inherit'}">${f(h.fin.resultado)}</td><td class="num">${f(h.fin.valor)}</td><td class="num">${Math.round(h.rep.esportiva)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="dn-nota">O primeiro ano ainda não terminou.</p>';
  const rh = (p.repHist || []);
  let graf = '';
  if(rh.length >= 2){
    const W = 600, H = 160, n = rh.length;
    const x = i => 20 + i * (W - 30) / Math.max(1, n - 1), y = v => H - 18 - v / 100 * (H - 30);
    const ln = k => rh.map((r, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(r[k]).toFixed(1)).join(' ');
    graf = `<div class="dn-graf"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Reputação ano a ano"><line class="eixo" x1="20" x2="${W}" y1="${H - 18}" y2="${H - 18}"/>
      <path d="${ln('e')}" fill="none" stroke="var(--g-1)" stroke-width="2.5" vector-effect="non-scaling-stroke"/><path d="${ln('p')}" fill="none" stroke="var(--g-2)" stroke-width="2.5" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/><path d="${ln('m')}" fill="none" stroke="var(--g-3)" stroke-width="2.5" stroke-dasharray="1.5 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      </svg><div class="dn-graf-anos" aria-hidden="true"><span>${rh[0].ano}</span><span>${rh[n - 1].ano}</span></div>
      <p class="dn-legenda"><span><i style="background:var(--g-1); height:3px"></i>esportiva</span><span><i class="tracejada" style="--gc:var(--g-2)"></i>popularidade</span><span><i class="pontilhada" style="--gc:var(--g-3)"></i>empresarial</span></p></div>`;
  }
  return { titulo: 'História', sub: E(p.org.nome) + ' desde ' + p.org.fundada, chips: [U.chip('Títulos', p.titulos.length), U.chip('Temporadas', p.historia.length), U.chip('Valor da marca', f(Dono.Rep.valorMarca()))],
    html: !balanco && !p.titulos.length && !anos.length && !graf && !gr.length
      ? `<section class="chx-p dn-hist-vazia"><b class="dn-hist-ano">${p.org.fundada}</b><div><h2>Títulos</h2><p class="dn-nota">Nenhum título ainda.</p><p class="dn-nota">O primeiro ano ainda não terminou.</p></div></section>` + U.marcosHTML()
      : (balanco ? linha([balanco, bloco('Títulos', tit)], 'chx-visao') : bloco('Títulos', tit)) + grandes + U.marcosHTML() + bloco('Ano a ano', tab) + (graf ? bloco('Reputação ao longo dos anos', graf) : '') };
};

})();
