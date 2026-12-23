/* ═══ O GUIA DO CIRCUITO NOS TRÊS MODOS ═══
   O chefe de equipe e a carreira de piloto usam a mesma linguagem do Modo Proprietário
   (assets/dono/palco.css): o índice em três setores, a abertura de cada área com o campo
   de cor, o placar e a foto (ou o traçado real do próximo circuito), a temporada como uma
   volta e os painéis com a placa do setor. Só veste as telas: não muda simulação, save
   nem multiplayer. Fica fora dos <script> embutidos de propósito (a versão do jogo que o
   servidor confere não muda por causa do visual).
   As duas telas continuam desenhadas pelo código de sempre; aqui o trilho é reagrupado e
   o alto da página vira a abertura. Sem DOM de verdade (os testes), nada acontece. */
(function(){
'use strict';
if(typeof window === 'undefined' || typeof document === 'undefined') return;
const U = window.Dono && Dono.UI;
if(!U || !U.palco || !U.varsCor) return;
const E = s => Dono.esc(s);
const tenta = (f, d) => { try { return f(); } catch(e){ return d; } };
const semMov = () => document.documentElement.classList.contains('sem-mov');

const G = window.Guia = {};

/* os setores de cada modo: [setor, nome, áreas] (o mesmo desenho de U.CAPS) */
G.CAPS = {
  chefe: [
    ['capa', '', ['visao']],
    ['s1', 'A equipe', ['pilotos', 'funcionarios', 'desenvolvimento', 'instalacoes']],
    ['s2', 'O negócio', ['financas', 'patrocinadores', 'regulamentos']],
    ['s3', 'A temporada', ['calendario', 'corrida', 'classificacao', 'historico']]
  ],
  piloto: [
    ['capa', '', ['inicio']],
    ['s1', 'O piloto', ['perfil', 'estatisticas', 'noticias']],
    ['s2', 'A carreira', ['equipe', 'mercado']],
    ['s3', 'A temporada', ['calendario', 'resultados']]
  ]
};
G.capDe = (modo, k) => (G.CAPS[modo].find(c => c[2].indexOf(k) >= 0) || G.CAPS[modo][0])[0];

/* a foto de cada área (as mesmas do proprietário, livres e com crédito; dono/fotos.js) */
G.FOTO = {
  chefe: { calendario: 'area-calendario', pilotos: 'area-pilotos', funcionarios: 'area-pessoal', desenvolvimento: 'area-engenharia', instalacoes: 'area-infra',
    financas: 'area-financas', regulamentos: 'area-organizacao', corrida: 'area-divisoes', classificacao: 'area-resultados', historico: 'area-historia' },
  piloto: { perfil: 'area-pilotos', equipe: 'area-divisoes', calendario: 'area-calendario', resultados: 'area-resultados', estatisticas: 'area-historia', mercado: 'area-mercado', noticias: 'area-expansao' }
};

/* a segunda cor da equipe: a da pintura daquele ano quando o banco de pinturas está
   carregado; senão um branco ou um grafite, conforme a primeira */
const lumin = h => { const n = parseInt(String(h || '').replace('#', ''), 16) || 0; return (.299 * (n >> 16 & 255) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; };
G.cor2 = cor => lumin(cor) > .62 ? '#1d2025' : '#f3f5f8';

/* as cores da equipe viram as variáveis do estilo, na raiz da tela */
/* um cinza médio apaga a página inteira: a equipe cinza corre de prata */
G.vivo = function(c){
  const h = c.replace('#', ''), x = (h.length === 3 ? h.replace(/./g, '$&$&') : h).slice(0, 6), v = [0, 2, 4].map(i => parseInt(x.substr(i, 2), 16));
  const mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
  return mx - mn < 26 && mx > 96 && mx < 206 ? '#d3d8df' : c;
};
G.cores = function(raiz, cor, cap, cls){
  const c1 = G.vivo(/^#[0-9a-f]{3,8}$/i.test(cor || '') ? cor : '#3a3f46'), c2 = G.cor2(c1);
  raiz.classList.add('dn', 'gz');
  if(cls) raiz.classList.add(cls);
  raiz.classList.toggle('dn-par', !!U.corParecida(c1, cap));
  if(raiz.getAttribute('data-cap') !== cap) raiz.setAttribute('data-cap', cap);
  const chave = c1 + c2;
  if(raiz.dataset.gzCor !== chave){
    raiz.dataset.gzCor = chave;
    (U.varsCor(c1, c2) + ';--tc:' + c1 + ';--tc2:' + c2).split(';').forEach(p => { const i = p.indexOf(':'); if(i > 0) raiz.style.setProperty(p.slice(0, i), p.slice(i + 1)); });
  }
};

/* o emblema: a logo real da equipe daquele ano ou, sem ela, um escudo com a sigla nas cores dela */
G.emblema = function(nome, sk, ano, cor, tam){
  const id = window.Marcas && nome ? tenta(() => Marcas.equipe(nome, sk, ano), null) : null;
  if(id) return `<span class="gz-emb" aria-hidden="true">${Marcas.img(id, { alt: '', ja: true })}</span>`;
  const sig = tenta(() => Dono.Org.sigla(nome), '') || String(nome || 'VDO').slice(0, 3);
  return Dono.Org.logoSVG({ nome, abrev: sig, cores: { p: cor || '#3a3f46', s: G.cor2(cor) } }, tam || 48);
};

/* ── o trilho: o mesmo índice, agrupado pelos setores, com o emblema no alto ── */
G.trilho = function(rail, modo, eq){
  if(!rail || !rail.querySelector) return;
  const nav = rail.querySelector('.chx-nav'); if(!nav || nav.querySelector('.dn-nav-cap')) return;
  const bts = {}; nav.querySelectorAll('button[data-pg]').forEach(b => { bts[b.dataset.pg] = b; });
  G.CAPS[modo].forEach(([cap, rot, ks]) => {
    const tem = ks.filter(k => bts[k]); if(!tem.length) return;
    if(rot) nav.insertAdjacentHTML('beforeend', `<p class="dn-nav-cap" data-cap="${cap}"><i aria-hidden="true"></i><span>${rot}</span></p>`);
    tem.forEach(k => { const b = bts[k]; b.setAttribute('data-cap', cap); nav.appendChild(b); const sel = b.querySelector('i'); if(sel && !sel.querySelector('.dn-sr')) sel.insertAdjacentHTML('beforeend', '<span class="dn-sr"> pendente</span>'); });
  });
  const cab = rail.querySelector('.chx-equipe');
  if(cab){
    cab.setAttribute('data-mk', '1'); /* a logo já vai aqui: patrocinios.js não põe outra */
    const s = cab.querySelector('s'); if(s) s.remove();
    const b = cab.querySelector('b');
    if(b){ const t = b.textContent; b.style.setProperty('--n', Math.min(18, U.palavraLonga(E(t)))); b.title = t; b.setAttribute('data-i18n-ignore', ''); b.textContent = U.hifenar(t, 14); }
    cab.insertAdjacentHTML('afterbegin', G.emblema(eq.nome, eq.sk, eq.ano, eq.cor, 48));
  }
};
/* a marca da área aberta (a zebra embaixo do item) e, no celular, a área à vista na fila */
G.marcador = function(raiz){
  const rail = raiz.querySelector('.chx-rail'), at = raiz.querySelector('.chx-nav button[aria-current="page"]');
  tenta(() => { U._marcTop = null; U.marcador(raiz); });
  if(rail && at && rail.scrollWidth > rail.clientWidth + 4) rail.scrollLeft = Math.max(0, at.offsetLeft - (rail.clientWidth - at.offsetWidth) / 2);
};

/* ── a abertura: o alto de antes (título, linha e placar) vira o palco do setor ── */
G.palco = function(topo, o){
  if(!topo || !topo.querySelector) return;
  const h1 = topo.querySelector('h1'), p = topo.querySelector('.chx-topo-tx p'), chips = topo.querySelector('.chx-chips');
  if(!h1) return;
  const sub = p ? p.innerHTML : '';
  topo.classList.add('gz-topo');
  topo.innerHTML = U.palco(Object.assign({ titulo: h1.innerHTML, sub: o.sub != null ? o.sub : sub, chips: (chips ? chips.innerHTML : '') + (o.acao || '') }, o));
  if(o.externa) G.fotoExterna(topo.querySelector('.dn-palco'), o.externa);
};
/* a foto do carro da equipe naquele ano (Commons), no lugar da foto da área */
G.fotoExterna = function(palco, f){
  const img = palco && palco.querySelector('.dn-palco-img'); if(!img) return;
  palco.classList.remove('sem-foto', 'com-fundo');
  img.setAttribute('aria-hidden', 'false');
  img.innerHTML = `<img src="${E(f.src)}" alt="${E(f.alt || '')}" decoding="async"${f.externa ? ' referrerpolicy="no-referrer"' : ''}><div class="dn-palco-cred"><p class="dn-creditos curto">${f.credito || ''}</p></div>`;
  const im = img.querySelector('img');
  im.onerror = () => { if(f.reserva && !im.dataset.res){ im.dataset.res = '1'; im.src = f.reserva.src; im.alt = f.reserva.alt || ''; const c = img.querySelector('.dn-creditos'); if(c) c.textContent = f.reserva.credito || ''; } else { im.remove(); } };
};
/* o traçado real da próxima etapa, com os três setores, para a capa */
G.pista = function(et, ano, nova, legenda){
  if(!et || !et.id) return '';
  return tenta(() => U.pistaSVG(et.id, ano, { animar: nova, circ: et.circ, legenda }), '');
};
G.gp = t => { const n = String(t && t.gp || ''); return `<span>GP</span> <span data-i18n-ignore>${E(n)}</span>`; };
G.avancar = (rot, txt, fn, dis) => `<button type="button" class="dn-avancar-mini" onclick="${fn}"${dis ? ' disabled' : ''}><span>${rot}</span><b>${txt}</b></button>`;

/* a seta escrita no fim dos botões principais sai: o estilo desenha a dele */
G.semSeta = function(raiz){
  if(!raiz || !raiz.querySelectorAll) return;
  raiz.querySelectorAll('.btn-gold,.btn-primary').forEach(b => {
    const n = b.lastChild; if(n && n.nodeType === 3 && /\s*→\s*$/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\s*→\s*$/, '');
  });
};
/* a página nova entra como no proprietário; um redesenho no mesmo lugar não repete nada */
G.entrar = function(main, nova){
  G.semSeta(main);
  if(nova && !semMov()) tenta(() => U.entrar(main));
};

/* ═══ O CHEFE DE EQUIPE ═══ */
(function(){
  if(typeof UIC === 'undefined' || !UIC.trilho || UIC._guia) return;
  UIC._guia = true;
  let vista = null, nova = false;
  const raiz = () => { const r = document.getElementById('chRail'); return r && r.closest ? r.closest('.chx') : null; };
  const eq = () => ({ nome: C.eq.nome, cor: C.eq.cor, sk: tenta(() => Chefe.sk(), null), ano: C.ano });

  const trilho0 = UIC.trilho;
  UIC.trilho = function(){
    const r = trilho0.apply(this, arguments);
    const x = raiz(); if(!x || !C) return r;
    tenta(() => { G.cores(x, C.eq.cor, G.capDe('chefe', UIC.pag), 'gz-chefe'); G.trilho(document.getElementById('chRail'), 'chefe', eq()); });
    return r;
  };

  /* o placar da capa: o que já estava no alto e o botão que leva ao próximo passo */
  const passo = () => {
    const sea = C.temporada;
    if(C.fase === 'inverno'){ const falta = tenta(() => Chefe.pendencias(), []) || []; return falta.length ? '' : G.avancar('Pré-temporada pronta', 'Começar ' + C.ano, 'UIC.comecar()'); }
    if(C.fase === 'balanco' || !sea || sea.round >= sea.calendar.length) return G.avancar('Temporada encerrada', 'Balanço de ' + C.ano, 'UIC.fimTemporada()');
    const qs = sea.qs && sea.qs.rd === sea.round ? sea.qs : null;
    return G.avancar(`<span>Etapa</span> ${sea.round + 1}/${sea.calendar.length} · ${G.gp(sea.calendar[sea.round])}`, !qs ? 'Preparar o fim de semana' : !qs.concluida ? 'Continuar a classificação' : !qs.grid ? 'Ver o grid' : 'Ir para a largada', 'UIC.irCorrida()');
  };
  const topo0 = UIC.topo;
  UIC.topo = function(){
    const r = topo0.apply(this, arguments);
    const x = raiz(), t = document.getElementById('chTopo'); if(!x || !t || !C) return r;
    tenta(() => {
      const casa = UIC.pag === 'visao', cap = G.capDe('chefe', UIC.pag);
      G.cores(x, C.eq.cor, cap, 'gz-chefe');
      const o = { cls: casa ? 'casa' : '' };
      if(casa){
        /* o traçado da próxima etapa; na pré-temporada, o da que abre o ano; no fim, o da última */
        const sea = C.temporada; let et = null, rot = '';
        if(sea && C.fase === 'temporada' && sea.calendar[sea.round]) et = sea.calendar[sea.round];
        else if(sea && sea.calendar.length){ et = sea.calendar[sea.calendar.length - 1]; rot = 'A última etapa do ano'; }
        else { const id = (tenta(() => Chefe.ehTopo() ? calendarFor(C.ano, Chefe.sk()) : [], []) || [])[0]; if(id && TRACKS[id]){ et = Object.assign({ id }, TRACKS[id]); rot = 'A etapa que abre o ano'; } }
        o.titulo = E(U.hifenar(C.eq.nome, 14)); o.antes = G.emblema(C.eq.nome, eq().sk, C.ano, C.eq.cor, 96);
        o.sub = `<span>${E(C.cat)}</span> · <span>${C.fase === 'inverno' ? 'pré-temporada de ' + C.ano : 'temporada ' + C.ano}</span>${C.chefe && C.chefe.nome ? ` · <span>chefe de equipe</span> <span data-i18n-ignore>${E(C.chefe.nome)}</span>` : ''}`;
        o.acao = passo();
        o.pista = et ? G.pista(et, sea ? sea.ano : C.ano, nova, `<b>${G.gp(et)}</b><span>${rot ? `<span>${rot}</span> · ` : ''}<span data-i18n-ignore>${E(et.circ || '')}</span></span>`) : '';
        if(!o.pista) o.externa = UIC.fotoCapa((tenta(() => Chefe.titulares(), []) || []).map(p => p.nome));
      } else if(UIC.pag === 'patrocinadores'){
        const nomes = (C.patro || []).map(s => s.nome);
        o.fundo = nomes.length ? U.paredeFundo(nomes) : ''; if(!o.fundo) o.foto = 'area-financas';
      } else o.foto = G.FOTO.chefe[UIC.pag];
      /* a foto do carro aparece uma vez só: na abertura ou na capa de baixo */
      x.classList.toggle('gz-carro', !!o.externa);
      /* o próximo passo está na abertura: o painel da etapa não repete o mesmo botão */
      x.classList.toggle('gz-passo', !!o.acao);
      G.palco(t, o);
      G.marcador(x);
    });
    return r;
  };
  const pagina0 = UIC.pagina;
  UIC.pagina = function(k){
    const alvo = UIC.PAGS.some(p => p[0] === k) ? k : 'visao';
    nova = vista !== alvo; vista = alvo;
    const r = pagina0.apply(this, arguments);
    const x = raiz(); if(x) G.entrar(x.querySelector('.chx-main'), nova);
    nova = false;
    return r;
  };
  const mostrar0 = UIC.mostrar;
  UIC.mostrar = function(chave){
    const r = mostrar0.apply(this, arguments);
    const x = raiz(); if(x){ if(chave === 'instalacoes') tenta(() => fotosInstal(x)); G.semSeta(x.querySelector('.chx-main')); }
    return r;
  };
  /* as instalações com a foto de cada prédio, como no proprietário */
  const FOTO_INSTAL = { fabrica: 'instal-fabricacao', tunel: 'area-engenharia', get sim(){ return C.ano < 1995 ? 'instal-testes' : 'instal-telemetria'; } };
  function fotosInstal(x){
    const cards = x.querySelectorAll('.chx-hosp .mbd > .ch-card'); if(!cards.length) return;
    const ks = Object.keys(Chefe.INSTAL).filter(k => Chefe.ehF1() || k === 'fabrica');
    const g = document.createElement('div'); g.className = 'gz-instals' + (cards.length === 1 ? ' uma' : '');
    cards[0].parentNode.insertBefore(g, cards[0]);
    const usadas = [];
    cards.forEach((c, i) => { g.appendChild(c); const f = FOTO_INSTAL[ks[i]]; if(f && U.temFoto(f)){ usadas.push([Chefe.nomeInstal(ks[i]), f]); c.insertAdjacentHTML('afterbegin', `<div class="gz-instal-foto" aria-hidden="true">${U.foto(f, { sizes: '(max-width: 700px) 92vw, 30vw' })}</div>`); } });
    if(usadas.length) g.insertAdjacentHTML('afterend', U.creditos(usadas));
  }
  /* quem volta ao chefe depois de outra tela vê a entrada de novo */
  if(typeof UI !== 'undefined' && UI.show){
    const show0 = UI.show;
    UI.show = function(nome){ if(nome !== 'chefe') vista = null; return show0.apply(this, arguments); };
  }

  /* a capa: o carro de verdade daquele ano e os dois pilotos (o nome da equipe já está no alto) */
  const capa0 = UIC.capaHtml;
  UIC.capaHtml = function(){
    return capa0.apply(this, arguments).replace(/<div class="chx-capa-tx"><h2>[\s\S]*?<\/h2>/, '<div class="chx-capa-tx">');
  };
  /* a folha da capa: a etapa e a tabela de construtores ao lado do carro; notícias embaixo */
  UIC.pg_visao = function(){
    const sea = C.temporada, inverno = C.fase === 'inverno';
    const fim = !inverno && (C.fase === 'balanco' || !sea || sea.round >= sea.calendar.length);
    const lado = inverno ? UIC.ladoInverno() : fim ? UIC.ladoFim() : UIC.ladoProxima();
    return `<div class="chx-g chx-visao">${UIC.capaHtml()}<div class="chx-col">${lado}${inverno ? UIC.pUltimo() : UIC.pConstrutores()}</div></div>
      ${UIC.faixaHtml()}
      <div class="chx-g chx-3"><div class="chx-col">${UIC.pCarro()}${UIC.pInstal()}</div><div class="chx-col">${UIC.pCaixa()}${UIC.pEngenharia()}</div><div class="chx-col">${UIC.pNoticias()}</div></div>
      <button class="btn btn-ghost btn-sm chx-sair-movel" onclick="UIC.sair()">Sair do modo chefe</button>`;
  };
  /* a próxima etapa: o traçado está na abertura; aqui ficam os fatos e as decisões */
  const prox0 = UIC.ladoProxima;
  UIC.ladoProxima = function(){ return prox0.apply(this, arguments).replace(/<figure class="chx-tracado">[\s\S]*?<\/figure>/, ''); };
})();

/* ═══ O PILOTO ═══ chamado pelo painel-piloto.js depois de desenhar cada área */
(function(){
  G.piloto = function(raiz, pg, nova){
    if(!raiz || typeof S === 'undefined' || !S || !S.season) return;
    const sea = S.season, t = S.team || { name: '', color: '#3a3f46' }, cap = G.capDe('piloto', pg), casa = pg === 'inicio';
    const eq = { nome: t.name, cor: t.color, sk: S.series, ano: sea.year };
    G.cores(raiz, t.color, cap, 'gz-piloto');
    G.trilho(raiz.querySelector('.chx-rail'), 'piloto', eq);
    const topo = raiz.querySelector('.chx-topo'), o = { cls: casa ? 'casa' : '' };
    const px = S.retired || sea.fired ? null : sea.calendar[sea.round];
    if(casa){
      const d = S.driver;
      o.titulo = E(U.hifenar(d.name, 14));
      o.antes = `<span class="gz-num" data-i18n-ignore>${d.num}</span>`;
      o.sub = `<span data-i18n-ignore>${E(t.name)}</span> · <span>${E(sea.cat)}</span> · <span>temporada</span> <span>${sea.year}</span>`;
      o.acao = S.retired ? G.avancar('Carreira encerrada', 'Ver a carreira', 'UI.careerEnd(S.fimRec, S.fimRazao)')
        : px ? G.avancar(`<span>Etapa</span> ${px.r}/${sea.calendar.length} · ${sea.isTop ? G.gp(px) : `<span data-i18n-ignore>${E(px.gp)}</span>`}`, S.papel && tenta(() => Engine.meAusente(sea), false) ? 'Fim de semana' : 'Correr', 'Game.nextRace()')
        : G.avancar('Todas as etapas disputadas', 'Encerrar ' + sea.year, 'Game.endSeason()');
      o.pista = px ? G.pista(px, sea.year, nova, `<b>${sea.isTop ? G.gp(px) : `<span data-i18n-ignore>${E(px.gp)}</span>`}</b><span><span data-i18n-ignore>${E(px.circ || '')}</span></span>`) : '';
      if(!o.pista) o.foto = 'area-historia';
    } else o.foto = G.FOTO.piloto[pg];
    G.palco(topo, o);
    G.marcador(raiz);
    G.entrar(raiz.querySelector('.chx-main'), nova);
  };
})();

/* ═══ AS FICHAS DE CRIAÇÃO ═══ a carreira nova do piloto e a do chefe: a mesma abertura e os
   mesmos painéis; os campos e os botões são os de sempre */
(function(){
  const FICHAS = { 'scr-chefe-novo': 'area-organizacao', 'scr-new': 'area-pilotos' };
  const vestir = sc => [].forEach.call(sc.children, el => { if(el.nodeType === 1 && !el.classList.contains('gz-ficha')) G.cores(el, '#e10600', 'capa', 'gz-ficha'); });
  G.fichas = function(){
    Object.keys(FICHAS).forEach(id => {
      const sc = document.getElementById(id); if(!sc || !sc.querySelector) return;
      if(sc.dataset.gz){ vestir(sc); return; }
      const hd = sc.querySelector('.form-hd'), h2 = hd && hd.querySelector('h2'), p = hd && hd.querySelector('p'); if(!h2) return;
      sc.dataset.gz = '1';
      vestir(sc);
      /* o passo do retrato entra depois, quando a tela abre: recebe a mesma roupa */
      if(typeof MutationObserver !== 'undefined') new MutationObserver(() => vestir(sc)).observe(sc, { childList: true });
      hd.innerHTML = U.palco({ titulo: h2.innerHTML, sub: p ? p.innerHTML : '', foto: FICHAS[id], cls: 'casa' });
    });
  };
  tenta(G.fichas);
  /* a lista de equipes do ano: o escudo de cada uma no lugar da faixa colorida */
  if(typeof UIC !== 'undefined' && UIC.formEquipe){
    const forma0 = UIC.formEquipe;
    UIC.formEquipe = function(){
      const r = forma0.apply(this, arguments);
      tenta(() => {
        const n = UIC.n; if(n.modo !== 'assumir') return;
        document.querySelectorAll('#chnEquipe .offer').forEach(o => {
          const on = o.querySelector('.on'); if(!on) return;
          const cor = o.style.borderLeftColor, id = window.Marcas && Marcas.equipe ? Marcas.equipe(on.textContent.trim(), SERIES[n.sk] ? n.sk : 'f1', n.ano) : null;
          o.style.borderLeft = '';
          on.insertAdjacentHTML('beforebegin', id ? `<span class="gz-esc" aria-hidden="true">${Marcas.img(id, { alt: '' })}</span>` : `<i class="gz-cor" style="background:${cor}" aria-hidden="true"></i>`);
        });
      });
      return r;
    };
  }
})();

/* ═══ AS JANELAS ═══ as decisões que abrem por cima do chefe e do piloto falam a mesma língua */
(function(){
  if(typeof UI === 'undefined' || !UI.modal || UI.modal._guia) return;
  const modal0 = UI.modal;
  UI.modal = function(){
    const r = modal0.apply(this, arguments);
    const m = document.getElementById('modal'); if(!m || !m.classList || !m.style) return r;
    const tela = document.body && document.body.dataset ? document.body.dataset.tela || '' : '';
    const chefe = /^chefe/.test(tela), piloto = tela === 'career' || tela === 'new';
    if(!chefe && !piloto) return r;
    tenta(() => {
      const cor = chefe && typeof C !== 'undefined' && C && C.eq ? C.eq.cor : piloto && typeof S !== 'undefined' && S && S.team ? S.team.color : '#e10600';
      const x = document.querySelector((chefe ? '#scr-chefe' : '#scr-career') + ' .chx.gz');
      G.cores(m, cor, x ? x.getAttribute('data-cap') : 'capa', 'gz-modal');
      G.semSeta(m);
    });
    return r;
  };
  UI.modal._guia = true;
})();
})();
