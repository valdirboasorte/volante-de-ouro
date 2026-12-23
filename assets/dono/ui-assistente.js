/* ═══ MODO PROPRIETÁRIO · o assistente de fundação ═══
   Seis passos em palco: o perfil da organização, o dono, a identidade (com a
   vitrine ao vivo), a época e a série, o chefe de equipe e o cartão de lançamento.
   Só apresentação: as regras, a prévia e a fundação estão em ui.js e nos módulos. */
(function(){
'use strict';
const U = Dono.UI;
const E = s => Dono.esc(s);
const js = v => JSON.stringify(v).replace(/"/g, '&quot;');

/* o foco de cada perfil, em poucas palavras (o que o tipo faz no jogo) */
U.FOCO_TIPO = { garagem: 'Crescer do zero', privada: 'Desempenho na pista', empresa: 'Marca e caixa', montadora: 'Vender carros de rua', fabricante: 'Domínio técnico', grupo: 'Participações e divisões' };

U.wiz = function(){
  const n = U.rasc;
  const raiz = U.garantirTela('scr-dono-novo');
  const foco = U.chaveFoco(raiz);
  const pr = U.previa();
  const corpo = U['passo' + n.passo]();
  const podeIr = k => k <= U.passoMax();
  const parado = n.passo < 6 ? !podeIr(n.passo + 1) : U.validar().length > 0;
  const mudou = U._passoVisto !== n.passo;
  U._passoVisto = n.passo;
  const faltas = parado && n.passo >= 3 && !(n.passo === 4 && n.entrada.modo === 'fundar' && n.entrada.cat) ? U.validar() : [];
  const dica = { 1: 'Escolha o perfil: ele decide o dinheiro, a estrutura e a reputação de partida.', 2: 'O dono decide o patrimônio e o crédito nos bancos.', 3: 'O nome, as cores e o emblema aparecem em tudo o que é da organização.',
    4: 'Escolha o ano da estreia, o jeito de entrar e a série.', 5: 'Sem chefe escolhido, um interino assume e você contrata outro no inverno.', 6: 'Confira antes de fundar. Depois disso, o tempo só anda quando você mandar.' }[n.passo];
  raiz.innerHTML = `<div class="dn-w dn" data-passo="${n.passo}" style="--tc:${E(n.org.cores.p)};--tc2:${E(n.org.cores.s)};${U.varsCor(n.org.cores.p, n.org.cores.s)}">
    <header class="dn-w-topo">
      <button class="dn-w-sair" onclick="UI.show('intro')">Voltar à abertura</button>
      <ol class="dn-w-passos" aria-label="Passos da fundação">${U.PASSOS.map(([k, t]) => `<li><button onclick="Dono.UI.set('passo', ${k})"${n.passo === k ? ' aria-current="step"' : ''}${podeIr(k) ? '' : ' disabled'} class="${k < n.passo ? 'feito' : ''}"><i>${k}</i><span>${t}</span></button></li>`).join('')}</ol>
      <div class="dn-w-mini">${Dono.Org.logoSVG(n.org, 38)}<div><b data-i18n-ignore>${E(n.org.nome || 'Sem nome')}</b><span>Caixa de partida: ${U.f(pr.caixa)}</span></div></div>
    </header>
    <main class="dn-w-palco${mudou ? ' dn-entra' : ''}" id="dnWizPalco">${corpo}</main>
    <footer class="dn-w-pe"><div class="dn-w-pe-in">
      <div class="dn-w-pe-tx">${faltas.length ? `<ul class="dn-faltas" role="status">${faltas.map(t => `<li>${E(t)}</li>`).join('')}</ul>` : `<span>${dica}</span>`}</div>
      <div class="dn-w-pe-bts">${n.passo > 1 ? `<button class="btn btn-ghost" onclick="Dono.UI.set('passo', ${n.passo - 1})">Voltar</button>` : ''}
        ${n.passo < 6 ? `<button class="btn btn-gold" ${podeIr(n.passo + 1) ? '' : 'disabled'} onclick="Dono.UI.set('passo', ${n.passo + 1})">Continuar</button>`
          : `<button class="btn btn-gold" ${U.validar().length ? 'disabled' : ''} onclick="Dono.UI.fundar()">Fundar a organização</button>`}</div>
    </div></footer>
  </div>`;
  U.voltarFoco(raiz, foco);
  U.reguas(raiz);
  /* no celular a faixa dos passos rola: o passo atual fica à vista */
  const faixa = raiz.querySelector('.dn-w-passos'), atual = faixa && faixa.querySelector('[aria-current="step"]');
  if(atual && faixa.scrollWidth > faixa.clientWidth + 2) faixa.scrollLeft += atual.getBoundingClientRect().left - faixa.getBoundingClientRect().left - 8;
  if(mudou && typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'auto' });
};

/* a vitrine: a organização como vai aparecer, atualizada a cada letra */
U.vitrine = function(cls){
  const n = U.rasc, o = n.org;
  return `<div class="dn-vitrine-palco ${cls || ''}" style="--tc:${E(o.cores.p)};--tc2:${E(o.cores.s)}">
    <div class="dn-vitrine-cab">${Dono.Org.logoSVG(o, 120)}<div><p class="dn-vitrine-nome" data-i18n-ignore style="--n:${Math.min(16, U.palavraLonga(E(o.nome || 'Sem nome')))}">${E(U.hifenar(o.nome || 'Sem nome', 11))}</p>
      <p class="dn-vitrine-sub"><b data-i18n-ignore>${E(o.abrev || '')}</b> · <span data-i18n-ignore>${E(o.cidade || '')}</span> · ${E(U.pais(o.cc))} · <span>fundada em ${o.fundada || n.ano}</span></p></div></div>
    <div></div>
    <div class="dn-vitrine-carro">${Dono.Pintura ? (() => { const c = { tipo: Dono.Pintura.tipoDaSerie(n.entrada && n.entrada.sk), sk: n.entrada && n.entrada.sk, ano: n.ano, cores: o.cores, nome: o.comercial, contratos: [] };
      return Dono.Pintura.svg(c) + `<div class="reflexo" aria-hidden="true">${Dono.Pintura.svg(Object.assign({ rotulo: '' }, c))}</div>`; })() : ''}</div>
  </div>`;
};
U.atualizarVitrine = function(){
  const v = document.querySelector('#scr-dono-novo .dn-vitrine-palco');
  if(v){ const t = document.createElement('div'); t.innerHTML = U.vitrine(); v.replaceWith(t.firstElementChild); }
  const m = document.querySelector('#scr-dono-novo .dn-w-mini');
  if(m){ const pr = U.previa(); m.innerHTML = `${Dono.Org.logoSVG(U.rasc.org, 38)}<div><b data-i18n-ignore>${E(U.rasc.org.nome || 'Sem nome')}</b><span>Caixa de partida: ${U.f(pr.caixa)}</span></div>`; }
};

const tira = (on, b, span, em, click, dis) => `<button type="button" class="dn-tira" role="radio" aria-checked="${!!on}"${dis ? ' disabled' : ''} onclick="${click}"><b>${b}</b>${span ? `<span>${span}</span>` : ''}${em ? `<em>${em}</em>` : ''}</button>`;
U.tira = tira;

/* 1 · o perfil da organização */
U.passo1 = function(){
  const n = U.rasc, esc = Chefe.escala(n.ano), pr = U.previa();
  const K = Object.keys(Dono.Org.TIPOS), T = Dono.Org.TIPOS[n.tipo];
  return `<div class="dn-w-cab"><h2>Escolha o perfil da organização</h2><p>Você é o dono: não pilota e não fica no muro dos boxes. Escolhe o tamanho da empresa, contrata quem decide o esporte e constrói o resto. Cada tipo começa com outro dinheiro, outra estrutura e outra reputação.</p></div>
    <div class="dn-w-sec">
      <div class="dn-placas p6" role="radiogroup" aria-label="Tipo de organização">${K.map((k, i) => { const X = Dono.Org.TIPOS[k];
        return U.placa({ i, foto: 'perfil-' + k, sizes: '(max-width: 700px) 74vw, (max-width: 1280px) 32vw, 16vw', titulo: E(X.n), linha: E(U.FOCO_TIPO[k] || X.curto), on: n.tipo === k, click: `Dono.UI.set('tipo','${k}')`,
          fatos: [['Capital', X.capital ? U.f(X.capital * esc) : 'só o do dono']] }); }).join('')}</div>
      <div class="dn-w-det"><div><b>${E(T.n)}</b><p>${E(T.d)}</p></div>
        <dl><div><dt>Caixa de partida</dt><dd>${U.f(pr.caixa)}</dd></div><div><dt>Reputação empresarial</dt><dd>${Math.round(pr.rep.empresarial)}</dd></div>
          <div><dt>Capacidade técnica</dt><dd>${Math.round(pr.rep.tecnica)}</dd></div><div><dt>Popularidade</dt><dd>${Math.round(pr.rep.popularidade)}</dd></div></dl></div>
      ${U.creditos(K.map(k => [Dono.Org.TIPOS[k].n, 'perfil-' + k]))}
    </div>
    ${T.industria ? `<div class="dn-w-sec"><h3>Segmento dos carros de rua</h3><div class="dn-tiras" role="radiogroup" aria-label="Segmento dos carros de rua">${Object.keys(Dono.Ind.SEGMENTOS).filter(k => !Dono.Ind.SEGMENTOS[k].de || n.ano >= Dono.Ind.SEGMENTOS[k].de).map(k => { const S = Dono.Ind.SEGMENTOS[k];
      return tira(n.segmento === k, E(S.n), E(S.d), 'Preço médio ' + U.f(S.preco * esc), `Dono.UI.set('segmento','${k}')`); }).join('')}</div><p class="dn-nota sim"><b>Simulação:</b> a fábrica, o volume e a margem são números do jogo.</p></div>` : ''}`;
};

/* 2 · o dono */
U.passo2 = function(){
  const n = U.rasc, pr = U.previa(), H = Dono.Org.HISTORIAS[n.historia], esc = Chefe.escala(n.ano);
  const inv = Math.round((n.investir == null ? H.inv : n.investir) * 100);
  const K = Object.keys(Dono.Org.HISTORIAS);
  return `<div class="dn-w-cab"><h2>Quem é o dono</h2><p>A história do dono decide o patrimônio, o crédito nos bancos e por onde a reputação começa. O patrimônio que não for investido fica com o dono e pode entrar na empresa depois.</p></div>
    <div class="dn-w-nome">
      <label class="dn-campo grande"><span>Nome do dono</span><input type="text" maxlength="40" value="${E(n.dono.nome)}" placeholder="Por exemplo, Emerson Fittipaldi" oninput="Dono.UI.set('dono.nome', this.value, true)" onchange="Dono.UI.wiz()" autocomplete="off"></label>
      <label class="dn-campo"><span>Nacionalidade</span><select onchange="Dono.UI.set('dono.cc', this.value)">${COUNTRIES.map(c => `<option value="${c.cc}" ${c.cc === n.dono.cc ? 'selected' : ''}>${E(c.name)}</option>`).join('')}</select></label>
    </div>
    <div class="dn-w-sec"><h3>A história</h3>
      <div class="dn-placas p4" role="radiogroup" aria-label="A história do dono">${K.map((k, i) => { const X = Dono.Org.HISTORIAS[k];
        return U.placa({ i, cls: 'larga', foto: U.temFoto('historia-' + k) ? 'historia-' + k : null, fundo: U.temFoto('historia-' + k) ? '' : `<span class="dn-placa-cor">${Dono.Org.logoSVG(n.org, 96)}</span>`,
          sizes: '(max-width: 700px) 74vw, (max-width: 1100px) 46vw, 24vw', titulo: E(X.n), on: n.historia === k, click: `Dono.UI.set('historia','${k}'); Dono.UI.set('investir', null)`,
          fatos: [['Patrimônio', k === 'personalizada' ? 'você define' : U.f(X.pat * esc)]] }); }).join('')}</div>
      <div class="dn-w-det"><div><b>${E(H.n)}</b><p>${E(H.d)}</p></div>
        <dl><div><dt>Patrimônio</dt><dd>${U.f(pr.pat)}</dd></div><div><dt>Reputação esportiva</dt><dd>${Math.round(pr.rep.esportiva)}</dd></div>
          <div><dt>Reputação empresarial</dt><dd>${Math.round(pr.rep.empresarial)}</dd></div><div><dt>Capacidade técnica</dt><dd>${Math.round(pr.rep.tecnica)}</dd></div></dl></div>
      ${n.historia === 'personalizada' ? `<div class="dn-campos"><label class="dn-campo"><span>Patrimônio em valores de 2020 (€)</span><input type="number" min="200000" max="5000000000" step="100000" value="${Math.round(n.patrimonio)}" onchange="Dono.UI.set('patrimonio', Math.max(2e5, Math.min(5e9, +this.value || 2e5)))"></label>
        <label class="dn-campo"><span>Sua história, em uma frase (opcional)</span><input type="text" maxlength="140" value="${E(n.historiaTxt || '')}" oninput="Dono.UI.set('historiaTxt', this.value, true)"></label></div>
        <h3 class="dn-sub">Dois traços</h3><div class="dn-tiras">${Object.keys(Dono.Org.TRACOS).map(k => tira(n.tracos.indexOf(k) >= 0, E(Dono.Org.TRACOS[k].n), E(Dono.Org.TRACOS[k].d), '', `Dono.UI.traco('${k}')`, n.tracos.length >= 2 && n.tracos.indexOf(k) < 0)).join('')}</div>` : ''}
      ${U.creditos(K.filter(k => U.temFoto('historia-' + k)).map(k => [Dono.Org.HISTORIAS[k].n, 'historia-' + k]))}
    </div>
    <div class="dn-w-sec"><h3>Quanto investir</h3>
      <div class="dn-aloc"><div class="dn-aloc-barra" aria-hidden="true"><i style="width:${inv}%"></i></div>
        <div class="dn-faixa-range"><label for="dnInvestir">Parte do patrimônio que entra na organização: ${inv}%</label>
          <input id="dnInvestir" type="range" min="5" max="100" step="5" value="${inv}" oninput="Dono.UI.set('investir', this.value / 100, true); Dono.UI.atualizarAloc(this.value)" onchange="Dono.UI.wiz()"></div>
        <div class="dn-aloc-leg"><div class="dn-aloc-org"><small>Investido pelo dono</small><b>${U.f(pr.pat * pr.inv)}</b></div><div class="dn-aloc-dono"><small>Fica com o dono</small><b>${U.f(pr.pessoal)}</b></div><div><small>Caixa de partida da organização</small><b>${U.f(pr.caixa)}</b></div></div></div>
      <p class="dn-nota">Valores na moeda do jogo, na escala do ano escolhido (${n.ano}).</p></div>`;
};
U.atualizarAloc = function(v){
  const raiz = document.getElementById('scr-dono-novo'); if(!raiz) return;
  const b = raiz.querySelector('.dn-aloc-barra i'); if(b) b.style.width = v + '%';
  const l = raiz.querySelector('label[for="dnInvestir"]'); if(l) l.textContent = 'Parte do patrimônio que entra na organização: ' + v + '%';
  const pr = U.previa(), L = raiz.querySelectorAll('.dn-aloc-leg b');
  if(L.length === 3){ L[0].textContent = U.f(pr.pat * pr.inv); L[1].textContent = U.f(pr.pessoal); L[2].textContent = U.f(pr.caixa); }
};

/* 3 · a identidade: vitrine ao vivo à esquerda, as escolhas à direita */
U.passo3 = function(){
  const n = U.rasc, o = n.org;
  const cores = alvo => `<div class="dn-cores grandes">${Dono.Org.CORES.map(c => `<button class="dn-cor" style="background:${c}" aria-label="${E(Dono.Org.nomeCor(c))}" aria-pressed="${o.cores[alvo] === c}" onclick="Dono.UI.set('org.cores.${alvo}','${c}')"></button>`).join('')}</div><p class="dn-cor-nome">${E(Dono.Org.nomeCor(o.cores[alvo]))}</p>`;
  const NF = { escudo: 'Escudo', circulo: 'Círculo', losango: 'Losango', hexagono: 'Hexágono', faixa: 'Faixa', asa: 'Asa' };
  const NS = { nenhum: 'Nenhum', estrela: 'Estrela', raio: 'Raio', coroa: 'Coroa', chevron: 'Divisa', louro: 'Louros' };
  return `<div class="dn-w-cab"><h2>A identidade</h2><p>O nome, a sigla, as cores e o emblema aparecem nas divisões, nos carros e em tudo o que é da organização. O emblema é desenhado pelo jogo a partir das suas escolhas.</p></div>
    <div class="dn-w-ident">
      <div class="dn-vitrine">${U.vitrine()}
        <div class="dn-vitrine-tams" aria-hidden="true">${Dono.Org.logoSVG(o, 64)}${Dono.Org.logoSVG(o, 40)}${Dono.Org.logoSVG(o, 24)}<small>O emblema nos tamanhos da central</small></div></div>
      <div class="dn-w-form">
        <div class="dn-w-sec"><h3>Nome e sede</h3><div class="dn-campos">
          <label class="dn-campo"><span>Nome da organização</span><input type="text" maxlength="36" value="${E(o.nome)}" oninput="Dono.UI.set('org.nome', this.value, true); Dono.UI.atualizarVitrine()" onchange="Dono.UI.wiz()" autocomplete="off"></label>
          <label class="dn-campo"><span>Nome comercial (o nome das equipes)</span><input type="text" maxlength="20" value="${E(o.comercial)}" oninput="Dono.UI.set('org.comercial', this.value, true); Dono.UI.atualizarVitrine()" onchange="Dono.UI.wiz()" autocomplete="off"></label>
          <label class="dn-campo"><span>Sigla</span><input type="text" maxlength="3" value="${E(o.abrev)}" oninput="Dono.UI.set('org.abrev', this.value.toUpperCase(), true); Dono.UI.atualizarVitrine()" onchange="Dono.UI.wiz()" autocomplete="off"></label>
          <label class="dn-campo"><span>Cidade-sede</span><input type="text" maxlength="32" value="${E(o.cidade)}" oninput="Dono.UI.set('org.cidade', this.value, true); Dono.UI.atualizarVitrine()" autocomplete="off"></label>
          <label class="dn-campo"><span>País</span><select onchange="Dono.UI.set('org.cc', this.value)">${COUNTRIES.map(c => `<option value="${c.cc}" ${c.cc === o.cc ? 'selected' : ''}>${E(c.name)}</option>`).join('')}</select><small>Pesa na afinidade dos patrocinadores, sem fechar portas.</small></label>
          <label class="dn-campo"><span>Ano de fundação</span><input type="number" min="1900" max="${n.ano}" value="${o.fundada || n.ano}" onchange="Dono.UI.set('org.fundada', Math.max(1900, Math.min(${n.ano}, +this.value || ${n.ano})))"><small>Uma casa antiga tem mais história na marca; o dinheiro e a estrutura não mudam.</small></label>
        </div></div>
        <div class="dn-w-sec"><h3>Cores</h3><div class="dn-campos"><div class="dn-campo"><span>Principal</span>${cores('p')}</div><div class="dn-campo"><span>Secundária</span>${cores('s')}</div></div></div>
        <div class="dn-w-sec"><h3>Emblema</h3>
          <div class="dn-campo"><span>Forma</span><div class="dn-tiles" role="radiogroup" aria-label="Forma">${Dono.Org.FORMAS.map(f => `<button type="button" class="dn-tile" role="radio" aria-checked="${o.logo.forma === f}" onclick="Dono.UI.set('org.logo.forma','${f}')">${Dono.Org.logoSVG(Object.assign({}, o, { logo: { forma: f, simbolo: o.logo.simbolo } }), 52)}<span>${NF[f]}</span></button>`).join('')}</div></div>
          <div class="dn-campo"><span>Símbolo</span><div class="dn-tiles" role="radiogroup" aria-label="Símbolo">${Dono.Org.SIMBOLOS.map(f => `<button type="button" class="dn-tile" role="radio" aria-checked="${o.logo.simbolo === f}" onclick="Dono.UI.set('org.logo.simbolo','${f}')">${Dono.Org.logoSVG(Object.assign({}, o, { logo: { forma: o.logo.forma, simbolo: f } }), 52)}<span>${NS[f]}</span></button>`).join('')}</div></div>
        </div>
        <div class="dn-w-sec"><h3>Filosofia</h3><div class="dn-tiras" role="radiogroup" aria-label="Filosofia">${Object.keys(Dono.Org.FILOSOFIAS).map(k => tira(o.filosofia === k, E(Dono.Org.FILOSOFIAS[k].n), E(Dono.Org.FILOSOFIAS[k].d), '', `Dono.UI.set('org.filosofia','${k}')`)).join('')}</div></div>
      </div>
    </div>`;
};

/* 4 · a época, o jeito de entrar e a série */
U.passo4 = function(){
  const n = U.rasc, pr = U.previa(), e = n.entrada;
  const cats = Dono.Div.categorias(n.ano, n.org.cc);
  const porSerie = {};
  cats.forEach(c => (porSerie[c.sk] = porSerie[c.sk] || []).push(c));
  const fim = Math.min(2026, Engine.HORIZONTE);
  const series = e.modo === 'fundar' ? SERIES_KEYS.filter(sk => porSerie[sk]) : SERIES_KEYS.filter(sk => SERIES[sk].from <= n.ano);
  const sk = series.indexOf(e.sk) >= 0 ? e.sk : series[0];
  const modos = [['fundar', 'Criar uma equipe', 'Do zero, numa categoria principal ou de acesso: carro do fim do grid, tudo por construir.'],
    ['comprar', 'Comprar uma equipe', 'Uma equipe real daquele ano, com pilotos, engenharia e vaga no grid. Sem taxa de inscrição: paga-se a equipe.'],
    ['investidor', 'Entrar como investidor', 'Uma participação minoritária numa equipe real: dividendos pelo resultado dela, sem mandar no esporte. Divisões próprias vêm depois.']];
  const Mx = modos.find(m => m[0] === e.modo);
  const placasSerie = series.map((k, i) => {
    const nCat = (porSerie[k] || []).length, venda = e.modo === 'fundar' ? null : Dono.Div.aVenda(k, n.ano).length;
    return U.placa({ i, cls: 'media', foto: 'serie-' + k, logo: U.LOGO_SERIE[k], sizes: '(max-width: 700px) 46vw, 15vw', titulo: E(SERIES[k].name), on: sk === k,
      click: `Dono.UI.set('entrada.sk','${k}', true); Dono.UI.set('entrada.cat', null, true); Dono.UI.set('entrada.idx', null)`,
      fatos: [e.modo === 'fundar' ? ['Categorias', nCat] : ['À venda', venda]] });
  }).join('');
  let bloco = '';
  if(e.modo === 'fundar'){
    const L = (porSerie[sk] || []).slice().reverse();
    bloco = `<div class="dn-cats2" role="radiogroup" aria-label="Categoria">${L.map(c => {
      const r = Dono.Div.requisitos(sk, c.cat, n.ano, n.org.cc, 'fundar', { rep: pr.rep, caixa: pr.caixa });
      return `<button type="button" class="dn-cat2" role="radio" aria-checked="${e.sk === sk && e.cat === c.cat}" onclick="Dono.UI.set('entrada.sk','${sk}', true); Dono.UI.set('entrada.cat', ${js(c.cat)})">
        <div><b>${E(c.cat)}</b><span>${c.topo ? 'Categoria principal' : 'Categoria de acesso'} · ${U.f(r.custo)} por ano${r.taxa ? ' · inscrição ' + U.f(r.taxa) : ''}</span></div>
        <span class="dn-selo ${r.ok ? 'ok' : 'no'}">${r.ok ? 'Dá para entrar' : 'Ainda não'}</span></button>`; }).join('')}</div>`;
    if(e.cat && e.sk === sk){
      const r = Dono.Div.requisitos(e.sk, e.cat, n.ano, n.org.cc, 'fundar', { rep: pr.rep, caixa: pr.caixa });
      bloco += `<dl class="chx-fatos"><div><dt>Custo de um ano (estimativa)</dt><dd>${U.f(r.custo)}</dd></div>${r.taxa ? `<div><dt>Inscrição</dt><dd>${U.f(r.taxa)}</dd></div>` : ''}
        <div><dt>Caixa necessário</dt><dd>${U.f(r.caixaMin)}</dd></div>${r.repEmp ? `<div><dt>Reputação empresarial mínima</dt><dd>${r.repEmp} (você tem ${Math.round(pr.rep.empresarial)})</dd></div>` : ''}
        ${r.repTec ? `<div><dt>Capacidade técnica mínima</dt><dd>${r.repTec} (você tem ${Math.round(pr.rep.tecnica)})</dd></div>` : ''}${r.aprovacao ? `<div><dt>Aprovação</dt><dd>A federação analisa a inscrição de cada equipe nova</dd></div>` : ''}
        ${r.motivos.map(m => `<div class="neg"><dt>Falta</dt><dd>${E(m)}</dd></div>`).join('')}</dl>
        <p class="dn-nota">Os custos são a conta do jogo para a categoria e a época. A taxa da F1 a partir de 2021 segue a ordem de grandeza da taxa antidiluição do acordo comercial (US$ 200 milhões); antes disso, os valores são do jogo.</p>`;
    }
  } else {
    const L = Dono.Div.aVenda(sk, n.ano);
    bloco = `${e.modo === 'investidor' ? `<div class="dn-faixa-range"><label for="dnPct">Participação: ${e.pct}%</label><input id="dnPct" type="range" min="5" max="45" step="5" value="${e.pct}" oninput="Dono.UI.set('entrada.pct', +this.value, true); this.previousElementSibling.textContent='Participação: ' + this.value + '%'" onchange="Dono.UI.wiz()"></div>` : ''}
      ${L.length ? `<div class="dn-reg-wrap"><table class="dn-reg"><thead><tr><th>Equipe</th><th>Força no ano</th><th style="text-align:right">${e.modo === 'investidor' ? 'Preço da participação' : 'Preço pedido'}</th><th></th></tr></thead><tbody>${L.map(t => {
        const preco = e.modo === 'investidor' ? t.preco * e.pct / 100 : t.preco;
        const sel = e.idx === t.idx && e.sk === sk;
        return `<tr class="${sel ? 'nossa' : ''}"><td class="n" data-i18n-ignore><span class="dn-n-logo">${U.logoEquipe(t.nome, sk, n.ano, 'p')}<span>${E(t.nome)}</span></span></td><td class="dim">${Math.round(t.str)}</td><td class="num">${U.f(preco)}</td><td style="text-align:right"><button class="dn-bt${sel ? ' tinta' : ''}" ${pr.caixa < preco ? 'disabled title="O caixa de partida não paga esta compra."' : ''} onclick="Dono.UI.escolherEquipe('${sk}', ${t.idx}, ${t.preco}, ${js(t.nome)})">${sel ? 'Escolhida' : 'Escolher'}</button></td></tr>`; }).join('')}</tbody></table></div>`
        : '<p class="dn-nota">Nenhuma equipe desta série está à venda neste ano.</p>'}
      <p class="dn-nota sim"><b>Simulação:</b> quem vende e o preço pedido são do jogo, a partir da força real da equipe naquele ano; as equipes de fábrica não estão à venda.</p>`;
  }
  const fo = U.folego();
  if(fo) bloco += `<p class="dn-nota${fo.meses < 9 ? ' neg' : ''}">${E(U.folegoTxt(fo))}</p>`;
  return `<div class="dn-w-cab"><h2>Época e série</h2><p>Escolha o ano da estreia e por onde entrar. A categoria inicial é livre, desde que a organização tenha condições: dinheiro para um ano de operação e, nas categorias grandes, nome e estrutura.</p></div>
    <div class="dn-w-ano">
      <div class="dn-w-ano-n"><button type="button" aria-label="Ano anterior" ${n.ano <= 1950 ? 'disabled' : ''} onclick="Dono.UI.set('ano', ${Math.max(1950, n.ano - 1)})"><span class="dn-chev esq" aria-hidden="true"></span></button><b>${n.ano}</b><button type="button" aria-label="Ano seguinte" ${n.ano >= fim ? 'disabled' : ''} onclick="Dono.UI.set('ano', ${Math.min(fim, n.ano + 1)})"><span class="dn-chev" aria-hidden="true"></span></button></div>
      <div class="dn-w-ano-r"><input type="range" min="1950" max="${fim}" step="1" value="${n.ano}" aria-label="Temporada de estreia" oninput="this.closest('.dn-w-ano').querySelector('.dn-w-ano-n b').textContent = this.value" onchange="Dono.UI.set('ano', +this.value)">
        <div class="dn-w-ano-dec" aria-hidden="true">${[1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map(a => `<span>${a}</span>`).join('')}</div>
        <p>Pilotos, chefes de equipe, marcas e regras são os daquele ano.</p></div>
    </div>
    <div class="dn-w-sec"><h3>Como entrar</h3>
      <div class="dn-placas p3" role="radiogroup" aria-label="Como entrar">${modos.map(([k, t], i) => U.placa({ i, cls: 'larga', foto: 'entrada-' + k, sizes: '(max-width: 700px) 74vw, 32vw', titulo: E(t), on: e.modo === k,
        click: `Dono.UI.set('entrada.modo','${k}', true); Dono.UI.set('entrada.idx', null)` })).join('')}</div>
      <div class="dn-w-det"><div><b>${E(Mx[1])}</b><p>${E(Mx[2])}</p></div><div></div></div>
    </div>
    <div class="dn-w-sec"><h3>A série <small>${series.length} disponíveis em ${n.ano}</small></h3>
      <div class="dn-placas ps" role="radiogroup" aria-label="Série" style="--n:${Math.max(4, series.length)}">${placasSerie}</div>
      <h3 class="dn-sub">${e.modo === 'fundar' ? 'Categoria' : 'Equipe'} · <span data-i18n-ignore>${E(SERIES[sk] ? SERIES[sk].name : '')}</span></h3>
      ${bloco}
      ${U.creditos([].concat(modos.map(m => [m[1], 'entrada-' + m[0]]), series.map(k => [SERIES[k].name, 'serie-' + k])))}
    </div>`;
};

/* 5 · o chefe de equipe: os reais de qualquer categoria naquele ano, com foto e filtros */
U.passo5 = function(){
  const n = U.rasc;
  if(n.entrada.modo === 'investidor') return `<div class="dn-w-cab"><h2>Chefe de equipe</h2><p>Como investidora, a organização não tem uma equipe para chefiar ainda. Quando abrir ou comprar a primeira divisão, o mercado de chefes estará na área de funcionários.</p></div>`;
  const M = Dono.MP, fator = U.fatorEntrada(), fl = n.fChefe || (n.fChefe = {});
  const todos = U.comPrevia(() => Dono.Pessoal.mercado('chefe', null, fator, true).map(c => Object.assign(c, { idade: c.nasc ? n.ano - c.nasc : null, chance: Dono.Pessoal.chance(c, { sal: 1, anos: 2 }) })));
  /* um filtro que não existe naquele ano não esvazia a lista */
  if(fl.cc && !todos.some(c => c.cc === fl.cc)) fl.cc = null;
  if(fl.sk && !todos.some(c => c.sk === fl.sk)) fl.sk = null;
  const L = M.filtrar(todos, fl), vis = L.slice(0, fl.pg || 24);
  const vistos = new Set(n.recusaram);
  const casa = U.chefeDaCasa();
  const chip = (campo, v, t) => `<button class="dn-fchip" aria-pressed="${(fl[campo] || null) === v}" onclick="Dono.UI.set('fChefe.${campo}', ${js(v)})">${t}</button>`;
  const sel = (campo, ops, rot) => `<label class="dn-fsel"><span>${rot}</span><select onchange="Dono.UI.set('fChefe.${campo}', this.value || null)">${ops.map(([v, t]) => `<option value="${E(v)}"${(fl[campo] || '') === v ? ' selected' : ''}>${E(t)}</option>`).join('')}</select></label>`;
  const series = [...new Set(todos.map(c => c.sk).filter(Boolean))];
  const cards = vis.map((c, i) => { const k = c.ref || c.nome, recusou = vistos.has(k), on = n.chefe && (n.chefe.ref || n.chefe.nome) === k, daCasa = !!(casa && c.ref && casa.ref === c.ref);
    return U.cartao({ nome: c.nome, w: c.w, ovr: c.hab, pos: M.ABREV.chefe, cc: c.cc, tipo: 'pessoa', fic: !c.real, i: Math.min(i, 12), sel: on,
      linha1: `${c.idade ? c.idade + ' anos · ' : ''}${E(Dono.Pessoal.ESTILOS[c.esp] || 'Chefe de equipe')}`,
      linha2: `${c.sk ? U.serieTag(c.sk) : ''} ${c.emprego ? '<span data-i18n-ignore>' + E(c.emprego.eq) + '</span>' : '<b class="dn-livre">Livre</b>'}${c.real ? '' : ' <span class="dn-selo sim">fictício</span>'}`,
      num: [['Pede/ano', U.f(c.pede)], c.multa && !daCasa ? ['Rescisão', U.f(c.multa)] : null, daCasa ? null : ['Chance', Math.round(c.chance * 100) + '%', c.chance >= .6 ? 'bom' : c.chance >= .35 ? '' : 'ruim']],
      click: on || recusou || daCasa ? '' : `Dono.UI.convidarChefe(${js(k)})`,
      acoes: daCasa ? (n.chefe ? '<button class="dn-bt" onclick="Dono.UI.set(\'chefe\', null)">Manter no cargo</button>' : '<span class="dn-selo ok">Continua no cargo</span>') : recusou ? '<span class="dn-selo no">Recusou</span>' : on ? '<span class="dn-selo ok">Contratado</span>' : `<button class="dn-bt" onclick="Dono.UI.convidarChefe(${js(k)})">Convidar</button>` }); }).join('');
  setTimeout(() => { try { U.carregarFotos(document.getElementById('scr-dono-novo')); } catch(e){} }, 60);
  return `<div class="dn-w-cab"><h2>Chefe de equipe</h2><p>Quem opera o esporte: escolhe pilotos e engenharia, divide o orçamento de desenvolvimento e comanda os fins de semana. Chefes reais de qualquer categoria podem assumir a sua equipe, nos anos em que a carreira deles permite; quem estava empregado custa uma rescisão, e quem chega de outra série leva uma temporada para se adaptar.</p></div>
    <div class="dn-w-sec"><h3>Mercado de ${n.ano} <small>${L.length} de ${todos.length} nomes</small></h3>
      ${n.chefe ? `<p class="dn-nota"><b data-i18n-ignore>${E(n.chefe.nome)}</b> aceitou o convite: contrato de ${n.chefe.anos} anos a ${U.f(Math.round(n.chefe.pede * (n.chefe.sal || 1)))} por ano.</p>` : casa ? `<p class="dn-nota"><b data-i18n-ignore>${E(casa.nome)}</b> já comanda esta equipe e continua no cargo, sem rescisão, se você não convidar outra pessoa.</p>` : ''}
      <div class="dn-filtros"><div class="dn-flinha">${sel('cc', [['', 'Todos os países']].concat(M.paises(todos).map(([cc, q]) => [cc, U.pais(cc) + ' (' + q + ')'])), 'Nacionalidade')}${sel('ord', [['', 'Melhores primeiro'], ['pede', 'Mais baratos'], ['idade', 'Mais jovens'], ['chance', 'Mais fáceis de contratar']], 'Ordem')}</div>
        <div class="dn-flinha"><span class="dn-frot">Qualidade</span>${[[null, 'Todos'], [60, '60+'], [70, '70+'], [80, '80+'], [88, '88+']].map(([q, t]) => chip('q', q, t)).join('')}<span class="dn-frot">Situação</span>${[[null, 'Todos'], ['livres', 'Livres'], ['empregados', 'Sob contrato'], ['reais', 'Só reais']].map(([q, t]) => chip('sit', q, t)).join('')}</div>
        ${series.length > 1 ? `<div class="dn-flinha"><span class="dn-frot">Vem de</span>${chip('sk', null, 'Qualquer categoria')}${series.map(k => chip('sk', k, M.SERIES[k] || k)).join('')}</div>` : ''}</div>
      <div class="dn-cartoes dn-merc-cards">${cards || '<p class="dn-nota">Ninguém com esses filtros. Afrouxe a qualidade ou a nacionalidade.</p>'}</div>
      ${L.length > vis.length ? `<div class="dn-bts"><button class="dn-bt" onclick="Dono.UI.set('fChefe.pg', ${vis.length + 24})">Mostrar mais (${L.length - vis.length})</button></div>` : ''}
      ${U.creditosFotos(vis)}
      <p class="dn-nota">Competência e estilo são leituras do jogo, não fatos. Fonte das carreiras dos reais: verbete de cada pessoa na Wikipedia. As fotos são livres, do Wikimedia Commons; quem não tem foto livre aparece com as iniciais.</p>
    </div>`;
};

/* 6 · o cartão de lançamento */
U.passo6 = function(){
  const n = U.rasc, pr = U.previa(), e = n.entrada;
  const val = U.validar();
  const ent = e.modo === 'fundar' ? 'Equipe nova na ' + (e.cat || '—') : e.modo === 'comprar' ? 'Compra da ' + (e.nome || '—') : 'Participação de ' + e.pct + '% na ' + (e.nome || '—');
  return `<div class="dn-w-cab"><h2>Pronta para nascer</h2><p>Confira antes de fundar. Depois disso, o tempo só anda quando você mandar.</p></div>
    <div class="dn-lanc">${U.vitrine()}
      <dl class="dn-lanc-fatos">
        <div><dt>Tipo</dt><dd>${E(Dono.Org.TIPOS[n.tipo].n)}</dd></div><div><dt>Dono</dt><dd><span data-i18n-ignore>${E(n.dono.nome)}</span> · ${E(Dono.Org.HISTORIAS[n.historia].n)}</dd></div>
        <div><dt>Sede</dt><dd><span data-i18n-ignore>${E(n.org.cidade)}</span> · ${E(U.pais(n.org.cc))}</dd></div><div><dt>Filosofia</dt><dd>${E(Dono.Org.FILOSOFIAS[n.org.filosofia].n)}</dd></div>
        <div><dt>Estreia</dt><dd>${n.ano} · ${E(ent)}</dd></div><div><dt>Chefe de equipe</dt><dd>${n.chefe ? `<span data-i18n-ignore>${E(n.chefe.nome)}</span>` : e.modo === 'investidor' ? '—' : U.chefeDaCasa() ? `<span data-i18n-ignore>${E(U.chefeDaCasa().nome)}</span> · continua no cargo` : 'Um interino, até você contratar'}</dd></div>
        <div><dt>Caixa de partida</dt><dd>${U.f(pr.caixa)}</dd></div>
        <div><dt>Reputação</dt><dd>esportiva ${Math.round(pr.rep.esportiva)} · empresarial ${Math.round(pr.rep.empresarial)} · técnica ${Math.round(pr.rep.tecnica)} · popularidade ${Math.round(pr.rep.popularidade)}</dd></div>
        ${(() => { const fo = U.folego(); return fo ? `<div${fo.meses < 9 ? ' class="neg"' : ''}><dt>Fôlego</dt><dd>${E(U.folegoTxt(fo))}</dd></div>` : ''; })()}
        ${val.map(m => `<div class="neg"><dt>Falta</dt><dd>${E(m)}</dd></div>`).join('')}
      </dl>
    </div>
    <div class="dn-lanc-fotos">${U.placa({ cls: 'larga', foto: 'perfil-' + n.tipo, titulo: E(Dono.Org.TIPOS[n.tipo].n), role: 'link', click: `Dono.UI.set('passo', 1)` })}
      ${U.placa({ cls: 'larga', foto: 'serie-' + e.sk, logo: U.LOGO_SERIE[e.sk], titulo: E(SERIES[e.sk] ? SERIES[e.sk].name : ''), role: 'link', click: `Dono.UI.set('passo', 4)` })}</div>
    ${U.creditos([[Dono.Org.TIPOS[n.tipo].n, 'perfil-' + n.tipo], [SERIES[e.sk] ? SERIES[e.sk].name : '', 'serie-' + e.sk]])}`;
};
})();
