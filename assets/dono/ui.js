/* ═══ MODO PROPRIETÁRIO · a interface: casca, navegação, criação ═══
   A tela do dono usa a folha do modo chefe (.chx: trilho em texto, placar,
   blocos separados por fios) com os componentes do dono (dono.css). As
   páginas de cada área estão em ui-paginas.js; a pintura do carro em
   pintura.js. Tudo é texto nos nós (o tradutor do jogo lê nós de texto). */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const E = Dono.esc;
const U = Dono.UI = Dono.UI || {};

/* dinheiro: o formato do jogo, com bilhões legíveis */
U.f = v => {
  if(!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  if(a >= 1e9){ const s = (v < 0 ? '−' : '') + '€ ' + (a / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: a >= 1e10 ? 1 : 2 }) + ' bi'; return s; }
  return typeof fmtD === 'function' ? fmtD(v) : '€ ' + Math.round(v);
};
U.n = v => Math.round(v).toLocaleString('pt-BR');
U.pct = v => Math.round(v) + '%';
U.gpHTML = gp => Dono.nomeGP(gp) === gp ? esc(gp) : 'GP <span data-i18n-ignore>' + esc(gp) + '</span>';
U.flag = cc => typeof flag === 'function' ? flag(cc) : '';
U.pais = cc => { try { return (COUNTRIES.find(c => c.cc === cc) || {}).name || cc; } catch(e){ return cc; } };
U.niv = (nv, max, obra) => '<span class="dn-niv" aria-label="nível ' + nv + ' de ' + (max || 5) + '">' + Array.from({ length: max || 5 }, (_, i) => '<i class="' + (i < nv ? 'on' : obra && i === nv ? 'obra' : '') + '"></i>').join('') + '</span>';
U.barra = (rot, v, txt) => '<div class="dn-barra"><span>' + E(rot) + '</span><b>' + E(txt != null ? txt : Math.round(v)) + '</b><s><i style="width:' + clamp(v, 0, 100) + '%"></i></s></div>';

/* ═══ AS ÁREAS ═══ */
U.PAGS = [
  ['visao', 'Visão geral'], ['organizacao', 'Organização'], ['divisoes', 'Divisões'], ['pessoal', 'Funcionários'], ['pilotos', 'Pilotos'],
  ['patrocinio', 'Patrocinadores'], ['financas', 'Finanças'], ['engenharia', 'Engenharia'], ['infra', 'Infraestrutura'], ['mercado', 'Mercado'],
  ['expansao', 'Expansão'], ['calendario', 'Calendário'], ['resultados', 'Resultados'], ['historia', 'História']
];
U.pag = 'visao';
U.arg = null;

/* a tela existe no HTML estático (index.html); se não existir, nasce aqui */
U.garantirTela = function(id){
  if(document.getElementById(id)) return document.getElementById(id);
  const s = document.createElement('section');
  s.className = 'screen'; s.id = id;
  const ref = document.getElementById('scr-chefe');
  (ref && ref.parentNode ? ref.parentNode : document.body).appendChild(s);
  return s;
};
U.abrirTela = function(){
  U.garantirTela('scr-dono');
  if(typeof UI !== 'undefined' && UI.show) UI.show('dono');
};

/* ═══ A CASCA ═══ */
U.render = function(){
  const p = Dono.p;
  if(!p){ U.saida(); return; }
  U._placarCache = null;
  const raiz = U.garantirTela('scr-dono');
  const pg = U.PAGINAS[U.pag] || U.PAGINAS.visao;
  let r;
  try { r = pg(U.arg); }
  catch(e){ console.error(e); r = { titulo: 'Algo deu errado', html: '<div class="chx-vazio"><h2>Esta área não abriu</h2><p>' + E(e.message) + '</p><button class="dn-bt" onclick="Dono.UI.ir(\'visao\')">Voltar à visão geral</button></div>' }; }
  const marca = {};
  const dec = Dono.Eventos.abertos().length;
  if(dec) marca.visao = dec;
  const ofertas = Dono.Patro.mesa().length;
  if(ofertas) marca.patrocinio = ofertas;
  const semChefe = Dono.Div.ativas().filter(d => { const c = Dono.Pessoal.chefeDe(d); return !c || c.interino; }).length;
  if(semChefe) marca.pessoal = semChefe;
  const salvo = p.salvo ? new Date(p.salvo).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : null;
  const chips = (r.chips || U.chipsPadrao()).concat(!p.fim ? [U.chipAvancar()] : []);
  const foco = U.chaveFoco(raiz);
  /* o trilho rola por dentro: a posição fica igual depois de redesenhar (senão o botão clicado foge do cursor) */
  const trilho0 = raiz.querySelector('.chx-rail'), rolagemTrilho = trilho0 ? trilho0.scrollTop : 0;
  const cap = U.capDe ? U.capDe(U.pag) : 'capa';
  const botao = ([k, n]) => `<button onclick="Dono.UI.ir('${k}')" data-cap="${U.capDe ? U.capDe(k) : ''}"${U.pag === k ? ' aria-current="page"' : ''}><span>${n}</span>${marca[k] ? `<i title="Precisa de você">${marca[k]}<span class="dn-sr"> ${marca[k] === 1 ? 'pendente' : 'pendentes'}</span></i>` : ''}</button>`;
  const nome = Object.fromEntries(U.PAGS);
  const nav = U.CAPS ? U.CAPS.map(([c, rot, ks]) => (rot ? `<p class="dn-nav-cap" data-cap="${c}"><i aria-hidden="true"></i><span>${rot}</span></p>` : '') + ks.filter(k => nome[k]).map(k => botao([k, nome[k]])).join('')).join('') : U.PAGS.map(botao).join('');
  raiz.innerHTML = U.juntar(`<div class="chx dn${U.corParecida && U.corParecida(p.org.cores.p, cap) ? ' dn-par' : ''}" data-cap="${cap}" style="--tc:${E(p.org.cores.p)};--tc2:${E(p.org.cores.s)};${U.varsCor ? U.varsCor(p.org.cores.p, p.org.cores.s) : ''}">
    <aside class="chx-rail" aria-label="Áreas da organização">
      <div class="chx-equipe">${Dono.Org.logoSVG(p.org, 44)}<div><b data-i18n-ignore title="${E(p.org.nome)}" style="--n:${Math.min(18, U.palavraLonga(E(p.org.nome)))}">${E(U.hifenar(p.org.nome, 14))}</b><span class="dn-org-onde"><span>${E((Dono.Org.TIPOS[p.tipo] || {}).curto || '')}</span><span data-i18n-ignore>${E(p.org.cidade || U.pais(p.org.cc))}</span></span></div></div>
      <nav class="chx-nav" aria-label="Áreas">${nav}</nav>
      <div class="chx-rail-pe">
        ${p.fim ? '' : `<button class="chx-sair" onclick="Dono.UI.salvarAgora()">Salvar${salvo ? '<span class="dn-salvo">Salvo às ' + salvo + '</span>' : ''}</button>`}
        <button class="chx-sair" onclick="Dono.UI.outra()">Nova organização</button>
        ${p.fim ? '' : `<button class="chx-sair dn-encerrar${U.armado && U.armado('encerrar') ? ' armado' : ''}" onclick="Dono.UI.encerrar()">${U.armado && U.armado('encerrar') ? 'Confirmar: encerrar a carreira?' : 'Encerrar a carreira'}</button>`}
        <button class="chx-sair" onclick="Dono.UI.sair()">Sair do Modo Proprietário</button>
      </div>
    </aside>
    <div class="chx-main" id="dnMain">
      ${U.palcoDaArea ? U.palcoDaArea(r, chips) : `<header class="chx-topo">
        <div class="chx-topo-tx"><h1 tabindex="-1">${E(r.titulo || '')}</h1>${r.sub ? `<p>${r.sub}</p>` : ''}</div>
        <div class="chx-chips">${chips.join('')}</div>
      </header>`}
      ${p.fim ? U.fimHTML() : ''}
      <div class="chx-pg">${r.html || ''}</div>
      <button class="btn btn-ghost chx-sair-movel" onclick="Dono.UI.sair()">Sair do Modo Proprietário</button>
    </div>
  </div>`);
  const chaveVista = U.pag + '|' + JSON.stringify(U.arg);
  if(U._vista !== chaveVista && U.entrar){ U._vista = chaveVista; U.entrar(document.getElementById('dnMain')); }
  if(r.depois) try { r.depois(); } catch(e){ console.error(e); }
  if(U.marcador) try { U.marcador(raiz); } catch(e){ console.error(e); }
  if(U.moverCarro) try { U.moverCarro(raiz); } catch(e){ console.error(e); }
  /* o placar vira e a etapa nova surge só no primeiro desenho depois do avanço */
  U._virar = false;
  U.voltarFoco(raiz, foco);
  if(U.reguas) U.reguas(raiz);
  /* no celular o índice vira uma fila: o capítulo aberto fica à vista */
  const fila = raiz.querySelector('.chx-rail'), at = raiz.querySelector('.chx-nav [aria-current="page"]');
  if(fila && rolagemTrilho) fila.scrollTop = rolagemTrilho;
  if(fila && at && fila.scrollWidth > fila.clientWidth + 4) fila.scrollLeft = Math.max(0, at.offsetLeft - (fila.clientWidth - at.offsetWidth) / 2);
};
/* "€ 1,2 mi" não se separa no fim da linha */
U.juntar = h => h.replace(/€ (?=\d)/g, '€\u00a0').replace(/(€\u00a0[\d.,]+) (mil|mi|bi)(?![\wÀ-ú])/g, '$1\u00a0$2');
/* o innerHTML troca os botões; sem isto o foco do teclado cairia no <body> a cada clique */
U.chaveFoco = function(raiz){
  const a = document.activeElement;
  if(!a || a === document.body || !raiz.contains(a)) return null;
  return { oc: a.getAttribute('onclick'), id: a.id, tag: a.tagName, oi: a.getAttribute('oninput'), och: a.getAttribute('onchange'), tx: (a.textContent || '').trim().slice(0, 60) };
};
U.voltarFoco = function(raiz, k){
  if(!k) return;
  let alvo = null;
  if(k.id) alvo = document.getElementById(k.id);
  const attr = k.oc ? 'onclick' : k.oi ? 'oninput' : k.och ? 'onchange' : null;
  if(!alvo && attr){
    const v = k.oc || k.oi || k.och;
    const L = [...raiz.querySelectorAll(k.tag.toLowerCase())].filter(e => e.getAttribute(attr) === v);
    alvo = L.find(e => (e.textContent || '').trim().slice(0, 60) === k.tx) || L[0] || null;
  }
  if(!alvo || alvo.disabled) alvo = raiz.querySelector('h1');
  if(alvo && typeof alvo.focus === 'function') try { alvo.focus({ preventScroll: true }); } catch(e){}
};
U.chip = (rot, val, extra, cls) => `<div class="chx-chip${U._virar && U.prova(rot) ? ' mudou' : ''}"><span>${E(rot)}</span><b class="${cls || ''}">${val}</b>${extra ? `<small>${extra}</small>` : ''}${U.prova(rot)}</div>`;
/* a prova de cada número do placar: quanto ele mudou no último avanço do tempo */
/* a prova de cada número do placar: quanto ele mudou desde 1º de janeiro (a base fica no save) */
U.placarAgora = () => Dono.placar ? Dono.placar() : {};
U.prova = function(rot){
  const p = Dono.p; if(!p || !Dono.placarBase) return '';
  const base = Dono.placarBase(); if(!base || base.v[rot] == null) return '';
  const agora = U._placarCache || (U._placarCache = U.placarAgora());
  const v = agora[rot]; if(v == null || typeof v !== 'number') return '';
  const d = v - base.v[rot], ref = Math.max(Math.abs(v), Math.abs(base.v[rot]), 1);
  if(Math.abs(d) < 1000 || Math.abs(d) / ref < .004) return '';
  const desde = base.sem <= 1 ? 'desde 1º de janeiro' : 'desde ' + Dono.txData(base.ano, base.sem);
  return `<span class="dn-prova ${d > 0 ? 'sobe' : 'desce'}" title="${E(desde)}"><span class="dn-sr">${E(desde)}: </span>${d > 0 ? '+ ' + U.f(d) : U.f(d)}</span>`;
};
U.chipsPadrao = function(){
  const p = Dono.p;
  const caixa = Dono.Fin.caixaTotal();
  const a = Dono.Fin.doAno(p.ano);
  return [
    U.chip('Caixa do grupo', U.f(caixa), null, caixa < 0 ? 'neg' : ''),
    U.chip('Resultado do ano', U.f(a.resultado), null, a.resultado < 0 ? 'neg' : ''),
    U.chip('Semana', p.sem + ' de 52', Dono.txDataAno(p.ano, p.sem))
  ];
};
U.chipAvancar = function(){
  const p = Dono.p;
  const t = U.rotuloAvancar();
  return `<button class="dn-avancar-mini" onclick="Dono.UI.avancar()"><span>${E(t.dica)}</span><b>${E(t.curto)}</b></button>`;
};
U.rotuloAvancar = function(){
  const p = Dono.p;
  if(p.fase === 'balanco') return { curto: 'Começar ' + (p.ano + 1), longo: 'Começar a temporada de ' + (p.ano + 1), dica: 'Ano fechado' };
  if(p.fase === 'inverno' && p.sem >= Dono.SEM_INI - 1) return { curto: 'Começar a temporada', longo: 'Começar a temporada', dica: 'Fim do inverno' };
  if(Dono.Fds && Dono.Fds.parado()){ const x = Dono.Fds.desta()[0]; return { curto: 'Largar', longo: (Dono.nomeGP(x.et.gp) === x.et.gp ? 'Largar: ' : 'Largar o ') + Dono.nomeGP(x.et.gp), dica: 'Fim de semana de corrida' }; }
  if(Dono.Fds && Dono.Fds.pendente()){ const x = Dono.Fds.desta()[0]; return { curto: 'Ir para o GP', longo: 'Ir para o fim de semana', dica: Dono.nomeGP(x.et.gp) + ' na semana que vem' }; }
  const prox = Dono.Agenda.proximos(1)[0];
  if(prox && prox.tipo === 'corrida' && prox.sem <= p.sem + 1) return { curto: 'Correr a semana', longo: 'Correr a semana ' + (p.sem + 1), dica: 'Corrida na semana' };
  return { curto: 'Avançar', longo: 'Avançar', dica: 'Até o próximo acontecimento' };
};

/* a mesma tela redesenhada (um filtro, um cartão aberto, "mostrar mais") fica onde estava; outra tela
   começa do topo. O que foi clicado é a âncora: ele não foge do cursor quando o que vem antes muda de altura. */
U.telaDe = (pag, a) => pag + '|' + (a && typeof a === 'object' ? [a.v, a.id, a.div].map(x => x == null ? '' : x).join('|') : a == null ? '||' : a);
U.fichaDe = a => a && typeof a === 'object' ? a.sel || a.pessoa || null : null;
U.ir = function(pag, arg, topo){
  const raiz = document.getElementById('scr-dono'), rola = typeof window.scrollTo === 'function';
  const antes = { pag: U.pag, tela: U.telaDe(U.pag, U.arg), ficha: U.fichaDe(U.arg), y: window.scrollY || 0, dentro: ((raiz && raiz.querySelector && raiz.querySelector('.dn-merc-lado')) || {}).scrollTop || 0 };
  const lado = e => e && typeof e.getBoundingClientRect === 'function' ? e.getBoundingClientRect() : null;
  const clicado = document.activeElement, noTrilho = clicado && clicado.closest && clicado.closest('.chx-rail');
  const de = raiz && clicado && raiz.contains && raiz.contains(clicado) && !noTrilho && clicado.getAttribute('onclick') ? { oc: clicado.getAttribute('onclick'), r: lado(clicado) } : null;
  U.pag = U.PAGINAS[pag] ? pag : 'visao';
  U.arg = arg == null ? null : arg;
  U.render();
  const m = document.getElementById('dnMain');
  if(!m || !rola) return;
  let y = 0;
  const mesma = antes.pag === U.pag && !topo && !noTrilho;
  if(mesma){
    const a1 = document.activeElement, r1 = de && de.r && a1 && a1.getAttribute && a1.getAttribute('onclick') === de.oc ? lado(a1) : null;
    if(r1) y = (window.scrollY || 0) + r1.top - de.r.top;
    else if(antes.tela === U.telaDe(U.pag, U.arg)) y = antes.y;
    /* da equipe para o mercado (contratar para um cargo): a lista abre à vista, sem repetir a capa da área */
    else if(U.pag === 'pessoal' || U.pag === 'pilotos'){ const pg = lado(raiz.querySelector('.chx-pg')); if(pg) y = Math.min(antes.y, (window.scrollY || 0) + pg.top - (window.innerWidth <= 1100 ? 124 : 84)); }
  }
  window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
  /* abrir uma ficha: se ela caiu fora da tela (no celular ela mora acima da lista), a tela vai até ela;
     ao fechar, volta para onde o dono estava na lista */
  const fi = U.fichaDe(U.arg);
  if(mesma && fi && fi === antes.ficha && antes.dentro){ const dl = raiz.querySelector('.dn-merc-lado'); if(dl) dl.scrollTop = antes.dentro; }
  if(mesma && fi && fi !== antes.ficha){
    const f = lado(raiz.querySelector('.dn-proposta, .dn-ficha-pessoa'));
    if(f && (f.top > window.innerHeight - 260 || f.top < 60)){ if(!antes.ficha) U._voltaY = antes.y; window.scrollTo({ top: Math.max(0, window.scrollY + f.top - (window.innerWidth <= 1100 ? 124 : 84)), behavior: 'auto' }); }
  } else if(mesma && !fi && antes.ficha && U._voltaY != null){ window.scrollTo({ top: U._voltaY, behavior: 'auto' }); U._voltaY = null; }
  if(!mesma) U._voltaY = null;
};
/* uma ação do dono: roda, avisa, salva de vez em quando e redesenha */
U.fazer = function(fn, opts){
  opts = opts || {};
  let r;
  try { r = fn(); } catch(e){ console.error(e); U.toast('Não foi possível concluir: ' + e.message); return; }
  if(r && typeof r === 'object' && r.t) U.toast(r.t);
  else if(typeof r === 'string' && r) U.toast(r);
  Dono._sujo = true;
  U.autosalvar();
  if(opts.ir) U.ir(opts.ir, opts.arg, opts.topo); else U.render();
  return r;
};
U.toast = msg => { if(typeof UI !== 'undefined' && UI.toast) UI.toast(msg); };

/* ═══ O TEMPO ═══ */
U.avancar = function(so){
  const p = Dono.p; if(!p || p.fim) return;
  if(p.fase === 'balanco'){
    U.fazer(() => { Dono.Jogo.novoAno(); return 'Começa o inverno de ' + Dono.p.ano + '.'; }, { ir: 'visao', topo: true });
    return;
  }
  /* a grande corrida com decisões do muro em aberto: o primeiro clique avisa, o segundo larga */
  const muro = U.muroAberto();
  if(muro && U._muro !== muro){ U._muro = muro; U.toast('Ainda há decisões do muro em aberto.'); if(U.pag !== 'visao') U.ir('visao', null, true); else U.render(); U.mostrarMuro(); return; }
  /* 'semana' anda uma só; sem nada, vai até o próximo acontecimento. As cerimônias são as mesmas */
  const rel = so === 'semana' ? Dono.Jogo.semana() : Dono.Jogo.ate();
  U.ultimo = rel;
  Dono._sujo = true;
  U.autosalvar(true);
  if(p.fase === 'balanco') U.ir('historia', 'balanco', true);
  else U.ir('visao', null, true);
  if(rel && rel.corridas && rel.corridas.length){
    const vit = rel.corridas.filter(x => x.r.nossos.some(n => n.pos === 1)).length;
    U.toast(rel.corridas.length === 1 ? Dono.nomeGP(rel.corridas[0].r.gp) + ' disputado.' : rel.corridas.length + ' corridas disputadas.' + (vit ? ' ' + vit + (vit === 1 ? ' vitória.' : ' vitórias.') : ''));
  }
};

/* leva a tela até as decisões em aberto da grande corrida */
U.mostrarMuro = function(){
  const e = document.querySelector('#scr-dono .dn-grande'); if(!e) return;
  const calmo = document.documentElement.classList.contains('sem-mov') || document.body.classList.contains('sem-mov') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  try { e.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); } catch(x){}
  const b = e.querySelector('.dn-carta-op'); if(b) try { b.focus({ preventScroll: true }); } catch(x){}
};

/* ═══ SALVAR ═══ automático a cada avanço (no máximo um a cada oito segundos), na virada do ano e ao sair */
U._ultimoSave = 0;
U.autosalvar = function(forte){
  if(!Dono.p || !Dono._sujo) return;
  const agora = Date.now();
  if(!forte && agora - U._ultimoSave < 20000) return;
  if(forte && agora - U._ultimoSave < 8000) return;
  if(Dono.salvar()) U._ultimoSave = agora;
};
U.salvarAgora = function(){
  if(Dono.salvar()){ U._ultimoSave = Date.now(); U.toast('Campanha salva neste aparelho.'); U.render(); }
};
U.sair = function(){
  if(Dono.p && !Dono.p.fim) Dono.salvar();
  if(typeof UI !== 'undefined'){ UI.close && UI.close(); UI.show && UI.show('intro'); }
  try { Game.checkSave(); } catch(e){}
  U.checar();
};
U.saida = U.sair;
/* começar outra organização: a campanha aberta fica guardada em "Jogos salvos" */
U.outra = function(){
  const p = Dono.p;
  if(p && !p.fim) Dono.salvar();
  U.novo();
  if(p) U.toast(p.org.nome + ' fica guardada em Jogos salvos.');
};
/* trocar de campanha sem sair do modo */
U.trocar = function(id){
  if(Dono.p && !Dono.p.fim) Dono.salvar();
  U.continuar(id);
};
/* encerrar a carreira: o segundo clique no mesmo botão confirma (sem janela do navegador) */
U.encerrar = function(){
  const p = Dono.p; if(!p || p.fim) return;
  U.confirmar('encerrar', () => {
    Dono.Jogo.encerrar();
    U.pag = 'visao'; U.arg = null; U.render();
    U.toast('Carreira encerrada. A campanha fica guardada para consulta.');
  });
};
U.continuar = function(id){
  Dono.Jogo.ligar();
  U.carregarDados(() => {
    const d = Dono.indice();
    const alvo = id || d.ativa || (d.lista[0] && d.lista[0].id);
    if(!alvo){ U.novo(); return; }
    const r = Dono.carregar(alvo);
    if(!r.ok){ U.toast(r.erro); return; }
    if(r.origem === 'restauracao') U.toast('O save principal estava com problema: a campanha voltou ao começo do ano.');
    if(r.problemas && r.problemas.length) console.warn('Modo Proprietário: problemas corrigidos ao abrir', r.problemas);
    U._ultimoSave = Date.now();
    U.pag = 'visao'; U.arg = null;
    U.abrirTela(); U.render();
  });
};
U.fimHTML = function(){
  const f = Dono.p.fim;
  return `<div class="chx-vazio dn-fim"><h2>${f.motivo === 'falencia' ? 'Falência' : f.motivo === 'aposentadoria' ? 'Carreira encerrada' : 'Fim da gestão'}</h2><p><span>${E(f.txt)}</span> <span>A campanha fica guardada para consulta; as decisões estão encerradas.</span></p>
    <div class="dn-bts"><button class="btn btn-gold" onclick="Dono.UI.outra()">Começar outra organização</button><button class="dn-bt" onclick="Dono.UI.ir('historia')">Ver a história</button></div></div>`;
};

/* ═══ OS DADOS SOB DEMANDA ═══ marcas e pessoas só carregam quando o modo abre */
U.carregarDados = function(depois){
  if(window.DONO_MARCAS && window.DONO_PESSOAS){ depois(); return; }
  let faltam = 0, falhou = false;
  const aviso = setTimeout(() => U.toast('Carregando marcas e pessoas reais…'), 600);
  const fim = () => { if(--faltam) return; clearTimeout(aviso); if(falhou) U.toast('Parte dos dados não carregou. Marcas e chefes reais podem faltar; recarregue a página.'); depois(); };
  const um = src => { faltam++; const s = document.createElement('script'); s.src = src; s.onload = fim; s.onerror = () => { falhou = true; fim(); }; document.head.appendChild(s); };
  if(!window.DONO_MARCAS) um('dados/dono-marcas.js?v=20261217b');
  if(!window.DONO_PESSOAS) um('dados/dono-pessoas.js?v=20261221b');
};

/* ═══ A ABERTURA ═══ o cartão "Continuar como proprietário" e a lista em "Jogos salvos" */
U.checar = function(){
  const b = document.getElementById('btnDonoCont'); if(!b) return;
  const d = Dono.indice();
  const x = d.lista.find(y => y.id === d.ativa) || d.lista.slice().sort((a, b2) => (b2.data || 0) - (a.data || 0))[0];
  if(!x){ b.style.display = 'none'; return; }
  const desc = document.getElementById('donoContDesc');
  if(desc) desc.textContent = x.nome + ' · ' + x.desc;
  b.style.display = 'flex';
  b.onclick = () => U.continuar(x.id);
  /* "Jogos salvos" também lista as campanhas do dono: com mais de uma, é por lá que se escolhe */
  const bs = document.getElementById('btnSaves'), sd = document.getElementById('savesDesc');
  if(bs && sd){
    let outros = 0; try { outros = Saves.jogos().guard.length; } catch(e){}
    const tot = outros + d.lista.length;
    if(d.lista.length > 1 || outros){ bs.style.display = 'flex'; sd.textContent = tot === 1 ? '1 jogo guardado' : tot + ' jogos guardados'; }
  }
};
U.ligarAbertura = function(){
  if(typeof Game !== 'undefined' && Game.checkSave && !Game._donoCheck){
    const c0 = Game.checkSave;
    Game.checkSave = function(){ const r = c0.apply(Game, arguments); try { U.checar(); } catch(e){} return r; };
    Game._donoCheck = true;
  }
  if(typeof Saves !== 'undefined' && Saves.abrir && !Saves._dono){
    const a0 = Saves.abrir;
    Saves.abrir = function(){
      const r = a0.apply(Saves, arguments);
      try { U.savesNaJanela(); } catch(e){ console.error(e); }
      return r;
    };
    Saves._dono = true;
  }
  /* o crédito da foto do cartão do modo, na janela de créditos da abertura */
  if(typeof Abertura !== 'undefined' && Abertura.creditos && !Abertura._dono){
    const c0 = Abertura.creditos;
    Abertura.creditos = function(){
      const r = c0.apply(Abertura, arguments);
      try {
        const ul = document.querySelector('ul.creditos');
        if(ul){
          ul.insertAdjacentHTML('beforeend', '<li><b>O grid em Spa-Francorchamps antes da largada, 2008</b> — Mark McArdle, CC BY-SA 2.0, via Wikimedia Commons (cartão do Modo Proprietário)</li>');
          /* as fotos do Modo Proprietário (assistente e central), uma por linha */
          const F = Dono.FOTOS || {}, vistos = new Set();
          Object.keys(F).sort().forEach(k => { const f = F[k]; if(vistos.has(f.pagina)) return; vistos.add(f.pagina);
            ul.insertAdjacentHTML('beforeend', `<li><a href="${E(f.pagina)}" target="_blank" rel="noopener noreferrer" data-i18n-ignore><b>${E(f.titulo)}</b></a> — <span data-i18n-ignore>${E(f.autor || 'autor desconhecido')}, ${E(f.lic)}, via ${E(f.via || 'Wikimedia Commons')}</span> (<span>Modo Proprietário</span>)</li>`); });
        }
      } catch(e){}
      return r;
    };
    Abertura._dono = true;
  }
  U.checar();
};
U.savesNaJanela = function(apagando){
  const corpo = document.querySelector('.mbd.sv');
  if(!corpo) return;
  const d = Dono.indice();
  if(!d.lista.length) return;
  const quando = t => t ? new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
  const tam = n => n > 1e6 ? (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
  const html = `<span class="lbl">Modo Proprietário</span>` + d.lista.slice().sort((a, b) => (b.data || 0) - (a.data || 0)).map(x => apagando === x.id
    ? `<div class="sv-item sv-apagar"><div class="sv-tx"><b>Apagar esta campanha?</b><span class="sv-desc"><span data-i18n-ignore>${E(x.nome)}</span> · <span>Não dá para desfazer.</span></span></div>
        <div class="sv-bts"><button class="btn btn-ghost btn-sm" onclick="Saves.abrir()">Cancelar</button><button class="btn btn-sm dn-apagar" onclick="Dono.apagar('${x.id}');Saves.abrir()">Apagar</button></div></div>`
    : `<div class="sv-item"><div class="sv-tx"><span class="sv-modo">Proprietário · <span>${quando(x.data)}</span> · <span>${tam(x.tam || 0)}</span></span>
        <b data-i18n-ignore>${E(x.nome)}</b><span class="sv-desc">${E(x.desc)}</span></div>
      <div class="sv-bts"><button class="btn btn-primary btn-sm" onclick="UI.close();Dono.UI.continuar('${x.id}')">Jogar</button><button class="btn btn-ghost btn-sm" onclick="Dono.UI.savesNaJanela('${x.id}')">Apagar</button></div></div>`).join('');
  let box = corpo.querySelector('.dn-saves');
  if(!box){ box = document.createElement('div'); box.className = 'dn-saves'; const uso = corpo.querySelector('.sv-uso'); corpo.insertBefore(box, uso || null); }
  box.innerHTML = html;
};

/* ═══ CRIAR UMA ORGANIZAÇÃO ═══
   Seis passos: o tipo de organização, o dono e a história dele, a identidade,
   a época e a categoria (com as regras de entrada), o chefe de equipe e o
   resumo. Nada é criado antes do último botão. */
U.novo = function(){
  Dono.Jogo.ligar();
  U.carregarDados(() => {
    const ano = Math.min(Engine.HORIZONTE, 2026);
    U.rasc = { passo: 1, tipo: 'garagem', historia: 'milionario', tracos: [], patrimonio: 10e6, investir: null,
      org: { nome: 'Aurora Racing', comercial: 'Aurora', abrev: 'AUR', cc: 'BR', cidade: 'São Paulo', cores: { p: '#0a3d91', s: '#f0c12e' }, logo: { forma: 'escudo', simbolo: 'estrela' }, filosofia: 'vencer' },
      dono: { nome: '', cc: 'BR' }, ano, segmento: 'medio', entrada: { modo: 'fundar', sk: 'stock', cat: null, idx: null, pct: 20 }, chefe: null, recusaram: [], tentativas: 0 };
    U.garantirTela('scr-dono-novo');
    if(typeof UI !== 'undefined' && UI.show) UI.show('dono-novo');
    U.wiz();
  });
};
U.PASSOS = [[1, 'Organização'], [2, 'O dono'], [3, 'Identidade'], [4, 'Época e categoria'], [5, 'Chefe de equipe'], [6, 'Resumo']];
U.set = function(caminho, v, semRender){
  const n = U.rasc; const partes = caminho.split('.');
  let o = n; for(let i = 0; i < partes.length - 1; i++) o = o[partes[i]];
  const mudou = o[partes[partes.length - 1]] !== v;
  o[partes[partes.length - 1]] = v;
  if(caminho === 'org.nome'){ n.org.abrev = Dono.Org.sigla(v); n.org.comercial = String(v || '').split(' ')[0] || v; }
  if(caminho === 'ano' || caminho === 'org.cc'){ n.entrada.cat = null; n.entrada.idx = null; n.chefe = null; }
  /* o salário do convite vale para a categoria em que foi feito: mudou a entrada, o chefe volta ao mercado */
  if(caminho.indexOf('entrada') === 0 && caminho !== 'entrada.pct' && mudou){ n.chefe = null; n.recusaram = []; }
  if(!semRender) U.wiz();
};
/* a prévia: dinheiro e reputação de partida, sem criar nada */
U.previa = function(){
  const n = U.rasc;
  const T = Dono.Org.TIPOS[n.tipo], H = Dono.Org.HISTORIAS[n.historia];
  const esc = Chefe.escala(n.ano);
  const pat = (n.historia === 'personalizada' ? n.patrimonio : H.pat) * esc;
  const inv = n.investir == null ? H.inv : n.investir;
  const caixa = pat * inv + T.capital * esc;
  const rr = [0, 0, 0, 0];
  T.rep.forEach((v, i) => rr[i] += v); H.rep.forEach((v, i) => rr[i] += v);
  n.tracos.forEach(t => { const fx = (Dono.Org.TRACOS[t] || {}).fx || {}; if(fx.rep) fx.rep.forEach((v, i) => rr[i] += v); });
  return { pat, inv, caixa, pessoal: pat * (1 - inv), rep: { esportiva: clamp(rr[0], 0, 100), empresarial: clamp(rr[1], 0, 100), tecnica: clamp(rr[2], 0, 100), popularidade: clamp(rr[3], 0, 100) } };
};
U.passoMax = function(){
  const n = U.rasc;
  if(!n.org.nome || !n.dono.nome) return 3;
  if(n.entrada.modo !== 'investidor' && !n.entrada.cat && n.entrada.modo !== 'comprar') return 4;
  if(n.entrada.modo === 'comprar' && n.entrada.idx == null) return 4;
  if(n.entrada.modo === 'investidor' && n.entrada.idx == null) return 4;
  if(U.checarEntrada().motivos.length) return 4;
  return 6;
};
U.validar = function(){
  const n = U.rasc, m = [];
  if(!String(n.org.nome || '').trim()) m.push('Dê um nome à organização.');
  if(!String(n.dono.nome || '').trim()) m.push('Dê um nome ao dono.');
  const ce = U.checarEntrada();
  m.push(...ce.motivos);
  return m;
};
U.checarEntrada = function(){
  const n = U.rasc, pr = U.previa(), e = n.entrada;
  if(e.modo === 'comprar' || e.modo === 'investidor'){
    if(e.idx == null) return { motivos: ['Escolha a equipe.'] };
    const preco = e.modo === 'comprar' ? e.preco : e.preco * e.pct / 100;
    return { motivos: pr.caixa < preco ? ['O caixa de partida (' + U.f(pr.caixa) + ') não paga ' + U.f(preco) + '.'] : [], preco };
  }
  if(!e.cat) return { motivos: ['Escolha a categoria.'] };
  const r = Dono.Div.requisitos(e.sk, e.cat, n.ano, n.org.cc, 'fundar', { rep: pr.rep, caixa: pr.caixa });
  return r;
};
/* quanto fôlego sobra depois da compra: a temporada de operação contra o que fica no caixa */
U.folego = function(){
  const n = U.rasc, e = n.entrada;
  if(e.modo !== 'comprar' || e.idx == null) return null;
  const cs = Dono.Div.categorias(n.ano, n.org.cc).filter(c => c.sk === e.sk), topo = cs.find(c => c.topo) || cs[0];
  if(!topo) return null;
  const custo = Dono.Div.custoAnual(e.sk, topo.cat, n.ano, n.org.cc), sobra = U.previa().caixa - e.preco;
  if(sobra < 0) return null; /* a compra nem cabe no caixa: quem avisa é a lista do que falta */
  return { custo, sobra, meses: Math.max(0, Math.floor(sobra / Math.max(1, custo) * 12)) };
};
U.folegoTxt = function(x){ return 'Depois da compra sobram ' + U.f(x.sobra) + ' e uma temporada custa ' + U.f(x.custo) + ': ' + (x.meses >= 12 ? 'há dinheiro para o ano todo.' : 'sem patrocínio, o caixa dura ' + x.meses + (x.meses === 1 ? ' mês.' : ' meses.')); };
U.traco = function(k){ const t = U.rasc.tracos; const i = t.indexOf(k); if(i >= 0) t.splice(i, 1); else if(t.length < 2) t.push(k); U.wiz(); };
U.escolherEquipe = function(sk, idx, preco, nome){ const e = U.rasc.entrada; e.sk = sk; e.idx = idx; e.preco = preco; e.nome = nome; U.rasc.chefe = null; U.wiz(); };
/* o mercado de chefes no ano escolhido: usa uma campanha de prévia (nada é gravado) */
U.comPrevia = function(fn){
  const n = U.rasc, pr = U.previa();
  const ant = Dono.p;
  Dono.p = { previa: true, ano: n.ano, sem: 1, semente: 7, seq: 0, pessoas: {}, divs: [], org: Object.assign({}, n.org, { tipo: n.tipo }), tipo: n.tipo, rep: pr.rep, dono: { historia: n.historia, part: 100 }, contratos: [], fin: { caixa: pr.caixa } };
  try { return fn(); } finally { Dono.p = ant; }
};
U.fatorEntrada = function(){
  const n = U.rasc, e = n.entrada;
  let cat = e.cat;
  if(!cat){ const c = Dono.Div.categorias(n.ano, n.org.cc).find(x => x.sk === e.sk && x.topo); cat = c ? c.cat : null; }
  return Dono.Div.comFalso(e.sk, cat, n.ano, n.org.cc, () => clamp(Math.sqrt(Chefe.fatorCat()), .08, 1));
};
/* comprando uma equipe real, quem a história põe no comando dela fica no cargo se você não trouxer outro */
U.chefeDaCasa = function(){ const n = U.rasc, e = n.entrada; return e.modo === 'comprar' && e.idx != null && e.nome ? U.comPrevia(() => Dono.Pessoal.realDaEquipe(e.sk, e.nome, n.ano)) : null; };
U.convidarChefe = function(k){
  const n = U.rasc, fator = U.fatorEntrada();
  const c = U.comPrevia(() => Dono.Pessoal.mercado('chefe', null, fator, true).find(x => (x.ref || x.nome) === k));
  if(!c) return;
  const casa = U.chefeDaCasa();
  if(casa && casa.ref === c.ref){ U.toast(c.nome + ' já é da equipe e continua no cargo.'); return; }
  const ch = U.comPrevia(() => Dono.Pessoal.chance(c, { sal: 1, anos: 2 }));
  n.tentativas++;
  const sorte = Dono.fnv(k + '|' + n.ano + '|' + n.tentativas + '|' + n.org.nome) / 4294967296;
  if(sorte < ch){ n.chefe = Object.assign({}, c, { sal: 1, anos: 2 }); U.toast(c.nome + ' aceitou o convite.'); }
  else { n.recusaram.push(k); U.toast(c.nome + ' recusou o convite.'); }
  U.wiz();
};
U.fundar = function(){
  const n = U.rasc;
  if(U.validar().length) return U.wiz();
  /* a campanha atual (se houver) fica salva antes de começar outra */
  if(Dono.p && !Dono.p.previa && !Dono.p.fim) Dono.salvar();
  const e = n.entrada;
  const entrada = e.modo === 'fundar' ? { modo: 'fundar', sk: e.sk, cat: e.cat }
    : e.modo === 'comprar' ? { modo: 'comprar', sk: e.sk, idx: e.idx, preco: e.preco, nome: e.nome }
    : { modo: 'investidor', sk: e.sk, idx: e.idx, preco: e.preco, nome: e.nome, pct: e.pct };
  let p;
  try {
    p = Dono.Jogo.criar({ tipo: n.tipo, historia: n.historia, tracos: n.tracos, patrimonio: n.patrimonio, historiaTxt: n.historiaTxt, investir: n.investir, ano: n.ano,
      org: Object.assign(JSON.parse(JSON.stringify(n.org)), { fundada: Math.min(n.org.fundada || n.ano, n.ano) }), dono: { nome: n.dono.nome.trim(), cc: n.dono.cc }, segmento: n.segmento, entrada, chefe: n.chefe });
  } catch(err){ console.error(err); U.toast('Não foi possível criar a organização: ' + err.message); return; }
  if(!Dono.salvar()) U.toast('A organização foi criada, mas não coube no espaço do aparelho. Libere espaço em "Jogos salvos".');
  U._ultimoSave = Date.now();
  U.pag = 'visao'; U.arg = null;
  U.abrirTela(); U.render();
};

/* ═══ LIGAR ═══ */
U.iniciar = function(){
  try { Dono.Jogo.ligar(); } catch(e){}
  try { U.ligarAbertura(); } catch(e){ console.error(e); }
  /* nomes próprios do modo (marcas, pessoas, equipes, a organização): o tradutor não mexe neles */
  const nomesBase = window.VDO_LANGUAGE_NAMES;
  let nomesCache = null, nomesChave = '';
  window.VDO_LANGUAGE_NAMES = function(){
    const s = typeof nomesBase === 'function' ? nomesBase() : new Set();
    if(!/^dono/.test((document.body && document.body.dataset.tela) || '')) return s;
    const p = Dono.p, chave = p ? p.id + '|' + p.ano + '|' + p.semana + '|' + p.divs.length + '|' + Object.keys(p.pessoas).length : '-';
    if(chave !== nomesChave){
      nomesChave = chave; nomesCache = new Set();
      const add = n => { if(n && typeof n === 'string' && n.length > 1) nomesCache.add(n.replace(/\s+/g, ' ').trim()); };
      try { Dono.Patro.marcas().forEach(m => add(m.nome)); } catch(e){}
      try { Dono.Pes.reais().forEach(x => add(x.nome)); } catch(e){}
      if(p){
        add(p.org.nome); add(p.org.comercial); add(p.org.abrev); add(p.org.cidade);
        p.divs.forEach(d => { add(d.nome); add(d.real); (d.C && d.C.pilotos || []).forEach(q => add(q.nome || q.name)); });
        Object.values(p.pessoas).forEach(x => add(x.nome));
        Object.keys((p.mercado && p.mercado.orgs) || {}).forEach(add);
        (p.participacoes || []).forEach(x => add(x.nome));
      }
      if(U.rasc && U.rasc.org){ add(U.rasc.org.nome); add(U.rasc.org.comercial); add(U.rasc.org.cidade); }
    }
    nomesCache.forEach(n => s.add(n));
    return s;
  };
  window.addEventListener('vdo:languagechange', () => { try { const t = document.body.dataset.tela; if(t === 'dono' && Dono.p) U.render(); else if(t === 'dono-novo' && U.rasc) U.wiz(); } catch(e){} });
  window.addEventListener('pagehide', () => { try { if(Dono.p && Dono._sujo && !Dono.p.fim) Dono.salvar(); } catch(e){} });
  document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') try { if(Dono.p && Dono._sujo && !Dono.p.fim) Dono.salvar(); } catch(e){} });
  /* #proprietario abre direto (útil para testar) */
  if(location.hash === '#proprietario') setTimeout(() => U.continuar(), 0);
};
U.PAGINAS = U.PAGINAS || {};
if(typeof document !== 'undefined' && document.readyState !== 'loading') setTimeout(U.iniciar, 0);
else if(typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', U.iniciar);

})();
