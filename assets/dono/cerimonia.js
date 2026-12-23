/* ═══ MODO PROPRIETÁRIO · os momentos de transmissão ═══
   O que o dono vê quando algo acontece, no idioma das transmissões de corrida:
   - a tarja (lower third): avisos, contratos, obras e dinheiro entram pelo canto como
     na TV, empilham até três e saem sozinhos;
   - as luzes de largada: o começo de cada temporada apaga as cinco luzes vermelhas;
   - a bandeirada: depois de cada fim de semana, a classificação dos nossos carros
     (largada, chegada, ganho de posições, pontos) entra linha a linha;
   - o fim do ano: o quadriculado com a posição final de cada divisão.
   Tudo pula com um clique ou uma tecla, e a chave de movimento do jogo (.sem-mov)
   troca as cerimônias por tarjas. Só apresentação: nada aqui muda o jogo. */
(function(){
'use strict';
const U = Dono.UI;
const E = s => Dono.esc(s);
const mov = () => !document.documentElement.classList.contains('sem-mov');
const raf = f => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : setTimeout(f, 16));
const COR = { s1: ['#e10600', '#ffffff'], s2: ['#1463f0', '#ffffff'], s3: ['#ffc800', '#111317'] };

/* ═══ a tarja ═══ */
/* o assunto de cada aviso, pelo que ele diz (a ordem importa: o primeiro que casar vale) */
U.TAG_TARJA = [
  [/patroc|exclusividade|pintura|espaço/i, 'Patrocínio', 's2'],
  [/vence o GP|pódio|corrida|GP |disputad|temporada/i, 'Corrida', 's3'],
  [/obra|constru|instala|fábrica|túnel|simulador|moderniz|amplia/i, 'Obra', 's2'],
  [/assina|renova|contrat|demit|promov|chefe|piloto|diretor|engenheir|academia/i, 'Equipe', 's1'],
  [/empréstimo|dívida|investidor|dividend|aporte|transfer|venda|vend|compra|particip/i, 'Negócio', 's2'],
  [/salv/i, 'Box', 'capa']
];
U.tarja = function(o){
  if(typeof o === 'string') o = { txt: o };
  /* uma cerimônia na tela: a tarja espera ela acabar */
  if(U._cer && !o.agora){ (U._filaTarjas = U._filaTarjas || []).push(o); return; }
  const txt = String(o.txt || '').trim();
  if(!txt) return;
  const regra = o.tag ? null : U.TAG_TARJA.find(([re]) => re.test(txt));
  const tag = o.tag || (regra ? regra[1] : 'Aviso');
  const cap = o.cap || (regra ? regra[2] : 'capa');
  const p = Dono.p;
  const [cor, corOn] = cap === 'capa' ? [p ? p.org.cores.p : '#e10600', null] : COR[cap];
  let box = document.getElementById('dnTarjas');
  if(!box){
    box = document.createElement('div'); box.id = 'dnTarjas'; box.className = 'dn-tarjas';
    box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = 'dn-tarja';
  const on = corOn || (p && cap === 'capa' ? (U.varsCor(cor).match(/--org-on:([^;]+)/) || [0, '#fff'])[1] : '#fff');
  el.style.setProperty('--tc', cor); el.style.setProperty('--tc-on', on);
  el.innerHTML = `<span class="dn-tarja-tag">${E(tag)}</span><span class="dn-tarja-tx">${o.tit ? `<b>${E(o.tit)}</b>` : ''}<span>${E(txt)}</span></span>`;
  el.addEventListener('click', () => sair(el));
  box.appendChild(el);
  while(box.children.length > 3) box.removeChild(box.firstChild);
  raf(() => raf(() => el.classList.add('vis')));
  const dur = o.dur || Math.min(7000, 3200 + txt.length * 28);
  el._t = setTimeout(() => sair(el), dur);
};
function sair(el){
  if(!el || el._saindo) return;
  el._saindo = true; clearTimeout(el._t);
  el.classList.add('sai');
  setTimeout(() => { if(el.parentNode) el.parentNode.removeChild(el); }, mov() ? 340 : 0);
}
/* os avisos do modo viram tarjas enquanto o dono está na sala; fora dela, o aviso do jogo */
const toast0 = U.toast;
U.toast = function(msg){
  if(U._calaGP && /disputad/.test(String(msg))) return;
  const tela = document.body && document.body.getAttribute('data-tela') || '';
  if(tela.indexOf('dono') === 0 && typeof document.createElement === 'function' && document.body && document.body.appendChild) return U.tarja(msg);
  return toast0(msg);
};

/* ═══ a cerimônia: a tela cheia que pula com um clique ═══ */
U.cerimonia = function(html, o){
  o = o || {};
  const raiz = document.getElementById('scr-dono');
  if(!raiz || !mov()){ if(o.semMov) o.semMov(); if(o.fim) o.fim(); return null; }
  U.fecharCerimonia(true);
  const p = Dono.p;
  const el = document.createElement('div');
  el.className = 'dn dn-cer ' + (o.cls || '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.rotulo || 'Momento da temporada'); el.tabIndex = -1;
  if(p) el.setAttribute('style', U.varsCor(p.org.cores.p, p.org.cores.s));
  el.innerHTML = html + '<span class="dn-cer-pular">Clique ou aperte uma tecla para pular</span>';
  const foco = document.activeElement;
  const fim = () => {
    if(el._fechado) return; el._fechado = true;
    clearTimeout(el._t); (el._ts || []).forEach(clearTimeout);
    document.removeEventListener('keydown', tecla, true);
    el.classList.add('sai');
    setTimeout(() => { if(el.parentNode) el.parentNode.removeChild(el); if(foco && foco.focus && document.contains(foco)) try { foco.focus({ preventScroll: true }); } catch(e){} }, 360);
    if(U._cer === el) U._cer = null;
    if(o.fim) o.fim();
    if(!U._cer && U._filaTarjas && U._filaTarjas.length){ const L = U._filaTarjas; U._filaTarjas = []; setTimeout(() => L.forEach(t => U.tarja(t)), 380); }
  };
  const tecla = ev => { ev.preventDefault(); ev.stopPropagation(); fim(); };
  el.addEventListener('click', fim);
  document.addEventListener('keydown', tecla, true);
  el._fim = fim; el._ts = [];
  raiz.appendChild(el);
  try { el.focus({ preventScroll: true }); } catch(e){}
  U._cer = el;
  if(o.depois) o.depois(el, (fn, ms) => { el._ts.push(setTimeout(() => { if(!el._fechado) fn(); }, ms)); });
  if(o.dur) el._t = setTimeout(fim, o.dur);
  return el;
};
U.fecharCerimonia = function(semFim){ const c = U._cer; if(c && c._fim){ if(semFim){ c._fechado = true; if(c.parentNode) c.parentNode.removeChild(c); } else c._fim(); } U._cer = null; };

/* ═══ as luzes de largada: o começo da temporada ═══ */
U.cerLargada = function(fim){
  const p = Dono.p; if(!p) return fim && fim();
  const divs = Dono.Div.ativas();
  const etapas = divs.reduce((s, d) => s + ((d.C && d.C.temporada && d.C.temporada.calendar) ? d.C.temporada.calendar.length : 0), 0);
  const px = U.proximaPista && U.proximaPista();
  const sub = (divs.length === 1 ? E(divs[0].cat) : divs.length + ' divisões') + ' · ' + etapas + (etapas === 1 ? ' etapa' : ' etapas') + (px ? ' · primeira: GP <span data-i18n-ignore>' + E(px.et.gp) + '</span>' : '');
  const colunas = [0, 1, 2, 3, 4].map(() => '<span><i></i><i></i></span>').join('');
  U.cerimonia(`
    <div class="dn-cer-in"><div class="dn-luzes" aria-hidden="true">${colunas}</div>
      <h2 class="dn-cer-tit">Temporada ${p.ano}</h2><p class="dn-cer-sub">${sub}</p></div>`, {
    cls: 'largada', rotulo: 'Começo da temporada de ' + p.ano, fim,
    semMov: () => U.tarja({ tag: 'Largada', cap: 's3', tit: 'Temporada ' + p.ano, txt: 'Começa a temporada.' }),
    depois(el, quando){
      const cols = el.querySelectorAll('.dn-luzes > span');
      cols.forEach((c, i) => quando(() => c.querySelectorAll('i').forEach(x => x.classList.add('on')), 260 + i * 420));
      /* a espera antes de apagar varia, como na pista */
      const apaga = 260 + 5 * 420 + 500 + Math.round(Math.random() * 600);
      quando(() => { el.querySelectorAll('.dn-luzes i').forEach(x => x.classList.remove('on')); el.classList.add('vai'); }, apaga);
      quando(() => el._fim && el._fim(), apaga + 1900);
    }
  });
};

/* ═══ a bandeirada: o resultado de um fim de semana ═══ */
U.classeRes = x => x.dnf ? 'dnf' : x.pos === 1 ? 'p1' : x.pos && x.pos <= 3 ? 'pod' : x.pts > 0 ? 'pts' : 'fora';
U.cerCorrida = function(corridas, fim){
  const L = (corridas || []).filter(c => c && c.r && c.r.nossos && c.r.nossos.length);
  if(!L.length) return fim && fim();
  /* várias corridas num avanço só: a última em destaque, as outras numa linha */
  const c = L[L.length - 1], r = c.r, d = Dono.Div.porId(c.div);
  const linhas = r.nossos.slice().sort((a, b) => (a.dnf ? 99 : a.pos || 98) - (b.dnf ? 99 : b.pos || 98)).map((x, i) => {
    const ganho = !x.dnf && x.grid && x.pos ? x.grid - x.pos : 0;
    return `<div class="dn-res-li ${U.classeRes(x)}" style="--i:${i}"><span class="dn-res-pos">${x.dnf ? 'AB' : x.pos ? x.pos : '—'}</span>
      <span class="dn-res-nome"><b data-i18n-ignore>${E(x.nome)}</b><span>${x.grid ? 'largou em ' + x.grid + 'º' : ''}${x.pts ? ' · ' + x.pts + (x.pts === 1 ? ' ponto' : ' pontos') : ''}${x.fl ? ' · volta mais rápida' : ''}${x.dnf ? (x.dnf === 'MEC' ? ' · quebrou' : x.dnf === 'ACID' ? ' · acidente' : ' · abandono') : ''}${x.lugar ? ' · <span>no lugar de ' + E(x.lugar) + '</span>' : ''}</span></span>
      ${ganho ? `<span class="dn-res-ganho ${ganho > 0 ? 'sobe' : 'desce'}">${Math.abs(ganho)}</span>` : '<span></span>'}</div>`;
  }).join('');
  const foraHTML = (r.fora || []).map((x, i) => `<div class="dn-res-li fora" style="--i:${r.nossos.length + i}"><span class="dn-res-pos">NL</span><span class="dn-res-nome"><b data-i18n-ignore>${E(x.nome)}</b><span>${E(Dono.Div.FORA[x.k] || 'não largou')}</span></span><span></span></div>`).join('');
  const melhor = r.nossos.filter(x => x.pos && !x.dnf).sort((a, b) => a.pos - b.pos)[0];
  const tit = melhor && melhor.pos === 1 ? 'Vitória' : melhor && melhor.pos <= 3 ? 'Pódio' : Dono.nomeGP(r.gp);
  const champ = r.champ ? `${r.champ}º no campeonato de equipes${r.champAntes && r.champAntes !== r.champ ? ` · era ${r.champAntes}º` : ''}` : '';
  const outras = L.length > 1 ? `<p class="dn-cer-sub">${L.slice(0, -1).map(x => U.gpHTML(x.r.gp) + ': ' + (x.r.nossos.filter(n => n.pos && !n.dnf).sort((a, b) => a.pos - b.pos).map(n => n.pos + 'º')[0] || 'sem carro na chegada')).join(' · ')}</p>` : '';
  /* o que a ordem do domingo causou, nos números da corrida */
  const ORD = { ataque: 'Ordem do dono: atacar', poupar: 'Ordem do dono: poupar o carro' };
  const ganhoTot = r.nossos.reduce((s2, x) => s2 + (!x.dnf && x.grid && x.pos ? x.grid - x.pos : 0), 0);
  const quebras = r.nossos.filter(x => x.dnf === 'MEC').length, batidas = r.nossos.filter(x => x.dnf === 'ACID').length;
  const efeito = r.ordem && ORD[r.ordem] ? ORD[r.ordem] + ' · ' + (quebras ? (quebras === 1 ? '1 carro quebrou' : quebras + ' carros quebraram') : batidas ? (batidas === 1 ? '1 carro bateu' : batidas + ' carros bateram') : ganhoTot > 0 ? 'ganhou ' + ganhoTot + (ganhoTot === 1 ? ' posição' : ' posições') : ganhoTot < 0 ? 'perdeu ' + (-ganhoTot) + (ganhoTot === -1 ? ' posição' : ' posições') : 'terminou onde largou') : '';
  /* os lances que o motor registrou: o imprevisto do fim de semana e o que aconteceu com os nossos carros */
  const L2 = [];
  if(r.evento && r.evento.titulo) L2.push(r.evento.titulo + (r.evento.op ? ' · ' + r.evento.op : ''));
  if(r.tl1) L2.push(r.tl1.ganho > 0 ? r.tl1.nome + ' andou no treino livre e evoluiu + ' + String(r.tl1.ganho).replace('.', ',') + '.' : r.tl1.nome + ' andou no treino livre, mas já está no potencial dele.');
  (r.notas || []).slice(0, 3).forEach(n => L2.push(n));
  /* na grande corrida, os três atos e o prêmio tomam o lugar da carta */
  const gr = r.grande, atosG = gr ? gr.atos.filter(a => a.bom != null) : [];
  const carta = gr ? `<div class="dn-cer-carta ${gr.pos && gr.pos <= 3 ? 'bom' : ''}"><b>A grande corrida do ano</b><span>${gr.v ? 'Prêmio: ' + U.f(gr.v) : 'Sem prêmio desta vez'}</span>${atosG.length ? `<p>${atosG.map(a => E(a.txt)).join(' ')}</p>` : ''}</div>` : r.carta ? `<div class="dn-cer-carta ${r.carta.bom === true ? 'bom' : r.carta.bom === false ? 'ruim' : ''}"><b>${E(r.carta.titulo)}</b><span>${E(r.carta.op || '')}</span><p>${E(r.carta.txt)}</p>${r.carta.fora ? '<p>Mas nenhum carro da equipe chegou ao fim.</p>' : ''}</div>` : '';
  const lances = L2.length ? `<ul class="dn-cer-lances">${L2.slice(0, 4).map((t, i) => `<li style="--i:${i}">${E(t)}</li>`).join('')}</ul>` : '';
  const sub = `${tit !== Dono.nomeGP(r.gp) ? U.gpHTML(r.gp) + ' · ' : ''}<span data-i18n-ignore>${E(d ? d.nome : '')}</span>${r.chuva ? ' · com chuva' : ''}${champ ? ' · ' + champ : ''}`;
  const grande = melhor && melhor.pos <= 3;
  U.cerimonia(`<span class="dn-cer-xadrez" aria-hidden="true"></span>${grande ? '' : ''}
    <div class="dn-cer-in"><h2 class="dn-cer-tit">${grande ? E(tit) : U.gpHTML(r.gp)}</h2><p class="dn-cer-sub">${sub}</p>
      <div class="dn-res">${linhas}${foraHTML}</div>${r.rival ? `<p class="dn-cer-sub dn-cer-rival ${r.rival.res > 0 ? 'bom' : r.rival.res < 0 ? 'ruim' : ''}"><b>Rival do ano</b> <span>${U.rivalTxt(r.rival)}</span></p>` : ''}${carta}${efeito ? `<p class="dn-cer-sub dn-cer-ordem">${efeito}</p>` : ''}${lances}${outras}</div>`, {
    cls: 'bandeirada', rotulo: 'Resultado: ' + Dono.nomeGP(r.gp), fim, dur: 4200 + r.nossos.length * 600 + (r.carta || r.grande ? 2200 : 0),
    semMov: () => U.tarja({ tag: grande ? tit : 'Corrida', cap: 's3', tit: Dono.nomeGP(r.gp), txt: r.nossos.map(x => x.nome + ': ' + (x.dnf ? (x.dnf === 'MEC' ? 'quebrou' : x.dnf === 'ACID' ? 'acidente' : 'abandono') : x.pos + 'º')).join(' · ') + (r.carta ? ' · ' + r.carta.txt : '') }),
    depois(el, quando){ quando(() => el.classList.add('vai'), 60); }
  });
};

/* ═══ o fim do ano: a bandeira quadriculada da temporada ═══ */
U.cerAno = function(fim){
  const p = Dono.p; if(!p) return fim && fim();
  const linhas = Dono.Div.ativas().map((d, i) => {
    let cp = null; try { cp = Dono.em(d, () => Chefe.posConstrutores(d.C.temporada, 'EU')); } catch(e){}
    const cls = cp === 1 ? 'p1' : cp && cp <= 3 ? 'pod' : 'pts';
    return `<div class="dn-res-li ${cls}" style="--i:${i}"><span class="dn-res-pos">${cp || '—'}</span><span class="dn-res-nome"><b data-i18n-ignore>${E(d.nome)}</b><span>${E(d.cat)} · campeonato de equipes</span></span><span></span></div>`;
  }).join('');
  U.cerimonia(`<span class="dn-cer-xadrez" aria-hidden="true"></span>
    <div class="dn-cer-in"><h2 class="dn-cer-tit">Fim de ${p.ano}</h2><p class="dn-cer-sub">A bandeira quadriculada da temporada. O balanço do ano está na história.</p>${linhas ? `<div class="dn-res">${linhas}</div>` : ''}</div>`, {
    cls: 'ano', rotulo: 'Fim da temporada de ' + p.ano, fim, dur: 4200,
    semMov: () => U.tarja({ tag: 'Bandeirada', cap: 's3', tit: 'Fim de ' + p.ano, txt: 'O balanço do ano está na história.' }),
    depois(el, quando){ quando(() => el.classList.add('vai'), 60); }
  });
};

/* ═══ os marcos: as primeiras vezes ═══ os grandes em tela cheia, os outros numa tarja */
U.cerMarco = function(k, fim){
  const m = Dono.Marcos && Dono.Marcos.de(k); if(!m) return fim && fim();
  const tier = Dono.Marcos.TIER[m.t] || 'bronze';
  if(!m.grande) { U.tarja({ tag: 'Marco', cap: 's3', tit: m.n, txt: m.txt, dur: 5200 }); return fim && fim(); }
  U.cerimonia(`<span class="dn-cer-xadrez" aria-hidden="true"></span>
    <div class="dn-cer-in"><span class="dn-cer-trofeu ${tier}" aria-hidden="true"></span><h2 class="dn-cer-tit">${E(m.n)}</h2><p class="dn-cer-sub">${E(m.txt)} <span data-i18n-ignore>${E(Dono.p.org.nome)}</span> · ${E(Dono.txDataAno(Dono.p.ano, Dono.p.sem))}</p></div>`, {
    cls: 'marco ' + tier, rotulo: m.n, fim, dur: 4600,
    semMov: () => U.tarja({ tag: 'Marco', cap: 's3', tit: m.n, txt: m.txt }),
    depois(el, quando){ quando(() => el.classList.add('vai'), 60); }
  });
};
U.mostrarMarcos = function(fim){
  const L = Dono.Marcos ? Dono.Marcos.tirarNovos() : [];
  const prox = () => { const k = L.shift(); if(k) U.cerMarco(k, prox); else if(fim) fim(); };
  prox();
};
/* uma ação do dono (fechar patrocínio, comprar, abrir divisão) pode cumprir um marco na hora */
const fazer0 = U.fazer;
U.fazer = function(){
  const r = fazer0.apply(U, arguments);
  try { if(Dono.p && Dono.Marcos && !U._cer){ Dono.Marcos.checar(); U.mostrarMarcos(); } } catch(e){ console.error(e); }
  return r;
};

/* ═══ o avançar com cerimônia: a largada, as bandeiradas e o fim do ano, em ordem ═══ */
const avancar0 = U.avancar;
U.avancar = function(){
  const p = Dono.p; if(!p || p.fim) return avancar0.apply(U, arguments);
  U._placarAntes = U.placarAgora ? U.placarAgora() : null;
  U._virar = true;
  const antes = U.ultimo;
  U._calaGP = true;
  let r; try { r = avancar0.apply(U, arguments); } finally { U._calaGP = false; }
  const rel = U.ultimo;
  if(!rel || rel === antes || rel._visto) return r;
  const fila = [];
  if(rel.inicio) fila.push(f => U.cerLargada(f));
  if(rel.corridas && rel.corridas.length) fila.push(f => U.cerCorrida(rel.corridas, f));
  if(rel.balanco) fila.push(f => U.cerAno(f));
  fila.push(f => U.mostrarMarcos(f));
  if(rel.fds && Dono.Fds){ const x = Dono.Fds.desta()[0]; if(x) fila.push(f => { U.tarja({ tag: 'Fim de semana', cap: 's3', tit: Dono.nomeGP(x.et.gp), txt: Dono.Grande && Dono.Grande.desta(x.d) ? 'É a grande corrida do ano: três decisões do muro antes da largada.' : 'O grid saiu. Dê a ordem para o domingo e largue.' }); f(); }); }
  const prox = () => { const f = fila.shift(); if(f) f(prox); };
  U.ultimo = Object.assign({}, rel, { _visto: true });
  prox();
  return r;
};
})();
