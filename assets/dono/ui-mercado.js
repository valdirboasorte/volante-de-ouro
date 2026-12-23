/* ═══ MODO PROPRIETÁRIO · as telas do mercado (funcionários e pilotos) ═══
   Cartões de pessoa (foto quando existe, nota, cargo, país, idade, de onde vem),
   filtros (cargo, nacionalidade, qualidade, série de origem, situação, ordem) e a
   proposta ao lado. As fotos são as do verbete de cada pessoa na Wikipedia
   (imagens livres do Wikimedia Commons, com autor e licença), buscadas pelo
   navegador na hora e guardadas no aparelho; sem foto, o monograma. */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const E = Dono.esc;
const U = Dono.UI;
const A = U.a;
const P = U.PAGINAS;
const f = v => U.f(v);
const js = v => JSON.stringify(v).replace(/"/g, '&quot;');
const MP = () => Dono.MP;
const divDe = id => (id && Dono.Div.porId(id)) || null;
const bloco = (titulo, corpo, o) => { o = o || {}; return `<section class="chx-p ${o.cls || ''}"><div class="chx-p-cab"><h2>${titulo}</h2>${o.cab ? `<p>${o.cab}</p>` : ''}</div>${corpo}</section>`; };
const perigo = (k, rot, click) => `<button class="dn-bt perigo${U.armado(k) ? ' armado' : ''}" onclick="${click}">${U.armado(k) ? 'Confirmar: ' + rot.toLowerCase() + '?' : rot}</button>`;

/* ═══ AS FOTOS ═══ */
const CHAVE_FOTOS = 'vdo_dono_fotos_v2';
U._fotos = null;
const fotosCache = () => {
  if(U._fotos) return U._fotos;
  try { U._fotos = JSON.parse(localStorage.getItem(CHAVE_FOTOS) || '{}'); } catch(e){ U._fotos = {}; }
  return U._fotos;
};
const guardarFotos = () => { try { localStorage.setItem(CHAVE_FOTOS, JSON.stringify(U._fotos || {})); } catch(e){} };
const chaveFoto = (nome, w) => (w || nome || '').toLowerCase();
/* os engenheiros cujo verbete tem outro título */
const VERBETE = { 'Derek Gardner': 'Derek Gardner (designer)', 'Peter Wright': 'Peter Wright (engineer)', 'James Allison': 'James Allison (motorsport)', 'Bob Bell': 'Bob Bell (motorsport)',
  'Rob Marshall': 'Rob Marshall (motorsport)', 'Mike Elliott': 'Mike Elliott (Formula One)', 'Paolo Martinelli': 'Paolo Martinelli (engineer)' };
/* o retrato livre que o jogo já tem de um piloto do banco histórico (dados/fotos.js, com autor e licença) */
/* o mesmo sobrenome em outra série pode ser outra pessoa (Tomas e Jody Scheckter): o ano de nascimento decide */
const homonimo = (nome, nasc) => { try { const n = nasc && typeof NASC !== 'undefined' ? NASC[nome] : null, a = n ? +(Array.isArray(n) ? n[0] : typeof n === 'object' ? n.ano || n.nasc : n) : 0; return !!(a && Math.abs(a - nasc) > 2); } catch(e){ return false; } };
const fotoPiloto = (nome, nasc) => { if(homonimo(nome, nasc)) return null; try { const x = typeof Fotos !== 'undefined' ? Fotos.piloto(nome) : null; return x ? { src: x.url, cred: 'Foto: ' + x.autor + (x.lic ? ', ' + x.lic : '') + (x.pagina ? ' · Wikimedia Commons' : '') } : null; } catch(e){ return null; } };
/* o banco de retratos chega uma vez, sem travar a tela */
U.pedirRetratos = function(){
  if(typeof Fotos === 'undefined' || Fotos.ok() || U._retratos || typeof document === 'undefined' || !document.createElement) return;
  U._retratos = true;
  const chegou = () => { U._retratos = false; if(Fotos.ok() && document.body.dataset.tela === 'dono') U.render(); };
  if(Fotos._pedido){ let n = 0; const t = setInterval(() => { if(Fotos.ok() || ++n > 40){ clearInterval(t); chegou(); } }, 250); return; }
  Fotos._pedido = true;
  const s = document.createElement('script'); s.src = 'dados/fotos.js'; s.async = true;
  s.onload = chegou; s.onerror = () => { Fotos._pedido = false; U._retratos = false; };
  document.head.appendChild(s);
};
/* o retrato de uma pessoa: a foto em cache ou o monograma (a busca acontece depois do desenho).
   Quem é fictício fica sempre com o monograma: um homônimo real não empresta o rosto */
U.retrato = function(o){
  if(o.fic) return `<span class="dn-foto">${U.monograma(o.nome, Dono.p ? Dono.p.org.cores.p : '#333')}</span>`;
  if(o.tipo === 'engenheiro' && !o.w && VERBETE[o.nome]) o = Object.assign({}, o, { w: VERBETE[o.nome] });
  let c = o.tipo === 'piloto' ? fotoPiloto(o.nome, o.nasc) || fotosCache()[chaveFoto(o.nome, o.w)] : fotosCache()[chaveFoto(o.nome, o.w)];
  const cor = Dono.p ? Dono.p.org.cores.p : '#333';
  const mono = U.monograma(o.nome, cor);
  /* quem não tinha foto é procurado de novo depois de duas semanas */
  if(c && c.nada && Date.now() - (c.t || 0) > 12096e5) c = null;
  if(c && c.src) return `<span class="dn-foto tem" title="${E(c.cred || 'Foto: Wikimedia Commons')}"><img src="${E(c.src)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('tem'); this.remove()">${mono}</span>`;
  const busca = !c && (o.w || String(o.nome || '').trim().split(/\s+/).length >= 2);
  return `<span class="dn-foto"${busca ? ` data-fq="${E(o.nome)}" data-fw="${E(o.w || '')}" data-ft="${E(o.tipo || 'pessoa')}"` : ''}>${mono}</span>`;
};
/* busca no verbete: o título conhecido (os chefes reais) ou o nome do piloto/engenheiro, aceitando
   só uma página de pessoa do automobilismo (a descrição curta tem de falar de corrida) */
const ACEITA = /racing|motor ?sport|formula (one|two|three|1|2|3|e)\b|nascar|indycar|rally|grand prix|le mans|race car|karting|piloto de|automobil/i;
U.carregarFotos = function(raiz){
  if(typeof fetch !== 'function' || typeof document === 'undefined' || !raiz || !raiz.querySelectorAll) return;
  const els = Array.from(raiz.querySelectorAll('.dn-foto[data-fq]'));
  if(!els.length) return;
  const cache = fotosCache();
  const pend = {};
  els.forEach(el => { const nome = el.getAttribute('data-fq'), w = el.getAttribute('data-fw'), k = chaveFoto(nome, w); if((!cache[k] || cache[k].nada) && !U._buscando?.[k]) pend[k] = { nome, w, tipo: el.getAttribute('data-ft') }; });
  const ks = Object.keys(pend).slice(0, 20);
  if(!ks.length) return;
  U._buscando = U._buscando || {};
  ks.forEach(k => { U._buscando[k] = 1; });
  const titulos = {};
  ks.forEach(k => { const x = pend[k]; const t = x.w && !/^pt:/.test(x.w) ? [x.w.replace(/_/g, ' ')] : x.tipo === 'piloto' ? [x.nome + ' (racing driver)', x.nome] : [x.nome + ' (engineer)', x.nome]; titulos[k] = t; });
  const todos = [...new Set(Object.values(titulos).flat())].slice(0, 48);
  const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages|description|pageprops&piprop=thumbnail|name&pithumbsize=240&pilicense=free&ppprop=disambiguation&titles=' + encodeURIComponent(todos.join('|'));
  fetch(url).then(r => { if(!r.ok) throw new Error('fotos ' + r.status); return r.json(); }).then(d => {
    if(!d || d.error || !d.query) throw new Error('fotos sem resposta');
    const q = d.query;
    const mapa = {};
    (q.normalized || []).forEach(n => { mapa[n.from] = n.to; });
    (q.redirects || []).forEach(n => { mapa[n.from] = n.to; });
    const res = t => { let x = t, i = 0; while(mapa[x] && i++ < 4) x = mapa[x]; return x; };
    const pags = {};
    Object.values(q.pages || {}).forEach(pg => { pags[pg.title] = pg; });
    const arquivos = {};
    ks.forEach(k => {
      const x = pend[k];
      let ok = null;
      for(const t of titulos[k]){
        const pg = pags[res(t)];
        if(!pg || pg.missing != null || (pg.pageprops && pg.pageprops.disambiguation != null) || !pg.thumbnail) continue;
        if(!x.w && !ACEITA.test(pg.description || '') && !(x.tipo === 'engenheiro' && /engineer|aerodynamic/i.test(pg.description || ''))) continue;
        ok = pg; break;
      }
      cache[k] = ok ? { src: ok.thumbnail.source, arq: ok.pageimage, pag: ok.title, t: Date.now() } : { nada: 1, t: Date.now() };
      if(ok && ok.pageimage) arquivos[ok.pageimage] = k;
    });
    guardarFotos();
    U.trocarFotos(ks);
    /* autor e licença de cada foto (Wikimedia Commons) */
    const arqs = Object.keys(arquivos);
    if(!arqs.length) return;
    const u2 = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=extmetadata&iiextmetadatafilter=Artist|LicenseShortName&titles=' + encodeURIComponent(arqs.map(a => 'File:' + a).join('|'));
    return fetch(u2).then(r => r.json()).then(d2 => {
      const q2 = d2 && d2.query || {};
      const mapa2 = {};
      (q2.normalized || []).forEach(n => { mapa2[n.to] = n.from; });
      Object.values(q2.pages || {}).forEach(pg => {
        const ii = pg.imageinfo && pg.imageinfo[0] && pg.imageinfo[0].extmetadata;
        const nomeArq = (mapa2[pg.title] || pg.title).replace(/^File:/, '').replace(/ /g, '_');
        const k = arquivos[nomeArq] || arquivos[nomeArq.replace(/_/g, ' ')] || Object.keys(arquivos).map(a => a.replace(/_/g, ' ') === pg.title.replace(/^File:/, '') ? arquivos[a] : null).find(Boolean);
        if(!k || !cache[k]) return;
        const autor = ii && ii.Artist ? String(ii.Artist.value).replace(/<[^>]+>/g, '').trim().slice(0, 80) : '';
        const lic = ii && ii.LicenseShortName ? ii.LicenseShortName.value : '';
        cache[k].cred = 'Foto: ' + (autor || 'autor no Wikimedia Commons') + (lic ? ', ' + lic : '') + ' · Wikimedia Commons';
        cache[k].arq = pg.title;
      });
      guardarFotos();
      U.trocarFotos(ks);
    });
  }).catch(() => { ks.forEach(k => { delete U._buscando[k]; }); });
};
/* troca o monograma pela foto nos cartões já desenhados */
U.trocarFotos = function(ks){
  const cache = fotosCache();
  document.querySelectorAll('.dn-foto[data-fq]').forEach(el => {
    const k = chaveFoto(el.getAttribute('data-fq'), el.getAttribute('data-fw'));
    if(ks.indexOf(k) < 0) return;
    const c = cache[k];
    if(c && c.src){
      el.removeAttribute('data-fq');
      el.classList.add('tem');
      el.title = c.cred || 'Foto: Wikimedia Commons';
      if(!el.querySelector('img')){ const im = document.createElement('img'); im.src = c.src; im.alt = ''; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer'; im.onerror = () => { el.classList.remove('tem'); im.remove(); }; el.insertBefore(im, el.firstChild); }
    } else if(c) el.removeAttribute('data-fq');
  });
};
/* os créditos das fotos que estão na tela */
U.creditosFotos = function(nomes){
  const cache = fotosCache();
  const L = nomes.filter(n => n.real !== false).map(n => n.tipo === 'piloto' && fotoPiloto(n.nome, n.nasc) || cache[chaveFoto(n.nome, n.w || VERBETE[n.nome])]).filter(c => c && c.src && c.cred);
  if(!L.length) return '';
  return `<p class="dn-creditos dn-nota" data-i18n-ignore>${[...new Set(L.map(c => c.cred.replace(/ · Wikimedia Commons$/, '')))].slice(0, 30).map(t => `<span class="dn-cred-i">${E(t.replace(/^Foto: /, ''))}</span>`).join(' · ')} · Wikimedia Commons</p>`;
};
/* depois de cada desenho, procurar as fotos que faltam */
const render0 = U.render;
U.render = function(){
  const r = render0.apply(U, arguments);
  try { const raiz = document.getElementById('scr-dono'); if(raiz) setTimeout(() => U.carregarFotos(raiz), 60); } catch(e){}
  return r;
};

/* a estrela dos favoritos */
U.botaoFav = nome => { const on = MP().favorito(nome); return `<button class="dn-bt" aria-pressed="${on}" onclick="Dono.UI.a.favoritar(${js(nome)})">${on ? 'Tirar dos favoritos' : 'Marcar como favorito'}</button>`; };
A.favoritar = nome => U.fazer(() => MP().favoritar(nome));

/* ═══ O CARTÃO ═══ */
const nivel = v => v >= 85 ? 'ouro' : v >= 75 ? 'prata' : 'bronze';
U.cartao = function(o){
  const ovr = Math.min(99, Math.round(o.ovr));
  return `<article class="dn-cartao ${nivel(ovr)}${o.sel ? ' sel' : ''}${o.vago ? ' vago' : ''}"${o.i != null ? ` style="--i:${o.i}"` : ''}>
    <div class="dn-cartao-corpo" role="button" tabindex="0" onclick="${o.click}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" aria-label="${E(o.vago ? 'Vago: ' + o.nome : o.nome + ', nota ' + ovr)}">
      <div class="dn-cartao-topo">
        <div class="dn-cartao-nota">${o.vago ? '<b>—</b>' : `<b>${ovr}</b>`}<small>${E(o.pos || '')}</small>${o.pot ? `<em title="Potencial" data-i18n-ignore>POT ${o.potEst ? '~' : ''}${o.pot}</em>` : ''}${o.cc ? `<span class="dn-cartao-flag">${U.flag(o.cc)}</span>` : ''}</div>
        ${o.vago ? '<span class="dn-foto vazia" aria-hidden="true"></span>' : U.retrato({ nome: o.nome, w: o.w, tipo: o.tipo, fic: o.fic, nasc: o.nasc })}
        ${o.selo ? `<span class="dn-cartao-selo ${o.seloCls || ''}">${E(o.selo)}</span>` : ''}
      </div>
      <div class="dn-cartao-nome"><b data-i18n-ignore>${E(o.vago ? 'Vago' : o.nome)}${o.fav ? '<i class="dn-fav" role="img" aria-label="Favorito">★</i>' : ''}</b><small>${o.linha1 || ''}</small></div>
      ${o.linha2 ? `<div class="dn-cartao-orig">${o.linha2}</div>` : ''}
      ${o.num ? `<dl class="dn-cartao-num">${o.num.filter(Boolean).map(([k, v, cls]) => `<div${cls ? ` class="${cls}"` : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
    </div>
    ${o.acoes ? `<div class="dn-cartao-acoes">${o.acoes}</div>` : ''}
  </article>`;
};
const serieTag = U.serieTag = sk => sk ? `<span class="dn-serie" data-sk="${E(sk)}">${E((MP().SERIES[sk] || sk).replace('Fórmula ', 'F').replace('Endurance', 'WEC'))}</span>` : '';
const chancePct = c => `${Math.round(c * 100)}%`;
const chanceCls = c => c >= .6 ? 'bom' : c >= .35 ? '' : 'ruim';

/* ═══ OS FILTROS ═══ cada clique é um "ir" com o filtro trocado */
U._mem = {}; /* os filtros de cada mercado voltam quando o dono volta à lista */
A.filtro = (pag, patch) => { const a = Object.assign({}, U.arg || {}, { pg: 1 }, patch); U._mem[pag] = Object.assign({}, a, { sel: null, pg: 1 }); U.ir(pag, a); };
const ehReal = (C, x) => !!(x && (x.real || (x.mid && C.W && C.W.p[x.mid] && C.W.p[x.mid].r)));
const chipF = (pag, campo, val, rot, atual) => `<button class="dn-fchip" aria-pressed="${String(atual) === String(val)}" onclick="Dono.UI.a.filtro('${pag}', ${js({ [campo]: val })})">${rot}</button>`;
const selF = (pag, campo, ops, atual, rot) => `<label class="dn-fsel"><span>${rot}</span><select onchange="Dono.UI.a.filtro('${pag}', {${campo}: this.value === '' ? null : (isNaN(+this.value) ? this.value : +this.value)})">${ops.map(([v, t]) => `<option value="${E(v)}"${String(atual == null ? '' : atual) === String(v) ? ' selected' : ''}>${E(t)}</option>`).join('')}</select></label>`;
const nomePais = cc => { try { return (typeof Dono.UI.pais === 'function' ? Dono.UI.pais(cc) : cc) || cc; } catch(e){ return cc; } };

/* ═══ FUNCIONÁRIOS ═══ */
P.pessoal = function(arg){
  const p = Dono.p, Pes = Dono.Pessoal;
  arg = arg || {};
  const v = arg.v || (arg.cargo && !arg.pessoa ? 'mercado' : 'equipe');
  const nav = `<div class="chx-vistas">${[['equipe', 'Minha equipe'], ['mercado', 'Mercado de profissionais']].map(([k, n]) => `<button aria-pressed="${k === v}" onclick="Dono.UI.ir('pessoal', ${js(k === 'mercado' ? Object.assign({}, U._mem.pessoal || {}, { v: k }) : { v: k })})">${n}</button>`).join('')}</div>`;
  const chips = [U.chip('Pessoas no grupo', U.n(Pes.totalQuadro()), 'estimativa do quadro'), U.chip('Folha da diretoria', f(Pes.DIRETORIA.reduce((s, c) => { const x = Pes.diretor(c); return s + (x ? x.sal : 0); }, 0)), 'por ano'), U.chip('Caixa do grupo', f(Dono.Fin.caixaTotal()))];
  const html = v === 'mercado' ? U.mercadoPessoal(arg) : U.minhaEquipe(arg);
  return { titulo: 'Funcionários', sub: v === 'mercado' ? 'Quem está livre ou aceita conversar: muda toda semana' : 'Quem trabalha para a organização: substitua, demita ou renove', chips, html: nav + html };
};
/* a minha equipe: diretoria e, em cada divisão, o chefe e a engenharia */
U.minhaEquipe = function(arg){
  const p = Dono.p, Pes = Dono.Pessoal, M = MP();
  const merc = (cargo, div) => `Dono.UI.ir('pessoal', ${js({ v: 'mercado', cargo, div: div ? div.id : null })})`;
  const cartaoPes = (x, cargo, div, i) => {
    if(!x) return U.cartao({ vago: true, nome: M.nomeCargo(cargo), pos: M.ABREV[cargo], linha1: E(M.nomeCargo(cargo)), click: merc(cargo, div), acoes: `<button class="dn-bt tinta" onclick="${merc(cargo, div)}">Contratar</button>`, i });
    const eng = M.ehEng(cargo);
    const hab = eng ? Dono.em(div, () => Chefe.nivelStaff(x)) : Pes.habAtual(x);
    const multa = eng ? M.multaOcupante(cargo, div) : Pes.multa(x);
    const idade = x.nasc ? p.ano - x.nasc : null;
    const k = eng ? 'demEng' + div.id + cargo : 'demitir' + x.id;
    const dem = eng ? `Dono.UI.a.demEng('${div.id}','${cargo}')` : `Dono.UI.a.demitir('${x.id}')`;
    return U.cartao({ nome: x.nome, w: x.w, ovr: hab, pos: M.ABREV[cargo], cc: x.cc, tipo: eng ? 'engenheiro' : 'pessoa', fic: !x.real, i,
      linha1: `${E(M.nomeCargo(cargo))}${idade ? ' · ' + idade + ' anos' : ''}${x.interino ? ' · interino' : ''}`,
      linha2: `${x.real ? '' : '<span class="dn-selo sim">fictício</span> '}contrato até ${x.ate}${x.venceu ? ' (vencido)' : ''}`,
      num: [['Salário', f(x.sal) + '/ano'], eng ? ['Contrato', 'até ' + x.ate] : ['Moral', x.moral != null ? Math.round(x.moral) : '—']],
      click: eng ? merc(cargo, div) : `Dono.UI.ir('pessoal', ${js({ v: 'equipe', pessoa: x.id })})`,
      sel: arg.pessoa && arg.pessoa === x.id,
      acoes: `<button class="dn-bt" onclick="${merc(cargo, div)}">Substituir</button>${eng && x.venceu ? `<button class="dn-bt" onclick="Dono.UI.a.renovarEng('${div.id}','${cargo}')">Renovar</button>` : ''}${perigo(k, 'Demitir' + (multa ? ' (' + f(multa) + ')' : ''), dem)}` });
  };
  const dir = Pes.DIRETORIA.map((c, i) => cartaoPes(Pes.diretor(c), c, null, i)).join('');
  const divs = Dono.Div.ativas().map(d => {
    const tp = Pes.chefeDe(d);
    const eng = Dono.em(d, C => Chefe.funcoesAtivas().map((k, i) => cartaoPes(C.staff[k], k, d, i + 1)).join(''));
    return `<section class="chx-p"><div class="chx-p-cab"><h2 data-i18n-ignore>${E(d.nome)}</h2><p>${E(d.cat)} · o chefe e a engenharia</p></div><div class="dn-cartoes">${cartaoPes(tp, 'chefe', d, 0)}${eng}</div></section>`;
  }).join('');
  const ficha = arg.pessoa && p.pessoas[arg.pessoa] ? U.painelPessoa(p.pessoas[arg.pessoa]) : '';
  return `${ficha ? `<div class="chx-g chx-2">${ficha}<section class="chx-p"><h2>Como funciona</h2><p class="dn-nota">Substituir abre o mercado já no cargo: quem você contratar entra no lugar e a rescisão de quem sai é paga na hora. Demitir deixa o cargo vago (a divisão fica com um interino, se for o chefe).</p></section></div>` : ''}
    <section class="chx-p"><div class="chx-p-cab"><h2>Diretoria do grupo</h2><p>Cada diretor pesa numa parte do negócio</p></div><div class="dn-cartoes">${dir}</div></section>
    ${divs || '<p class="dn-nota">Sem divisões: só a diretoria do grupo.</p>'}
    ${U.creditosFotos(Object.values(p.pessoas).filter(x => x.status === 'ativo'))}`;
};
A.demEng = (divId, cargo) => U.confirmar('demEng' + divId + cargo, () => A.demitirEng(divId, cargo));
A.demitirEng = (divId, cargo) => U.fazer(() => MP().demitirEng(divId, cargo), { ir: 'pessoal', arg: { v: 'equipe' } });
A.renovarEng = (divId, cargo) => U.fazer(() => { const d = divDe(divId); if(!d) return ''; Dono.em(d, () => Chefe.renovarStaff(cargo)); return 'Contrato renovado.'; });

/* o mercado de profissionais */
U.mercadoPessoal = function(arg){
  const p = Dono.p, M = MP();
  const divs = Dono.Div.ativas();
  let cargo = arg.cargo || 'chefe';
  /* trocar para uma divisão que não tem esse cargo volta para o chefe de equipe */
  if(M.ehEng(cargo)){ const dv = divDe(arg.div) || divs[0]; if(dv && Dono.em(dv, () => Chefe.funcoesAtivas().indexOf(cargo) < 0)) cargo = 'chefe'; }
  const precisaDiv = cargo === 'chefe' || M.ehEng(cargo);
  const div = precisaDiv ? (divDe(arg.div) || divs[0] || null) : null;
  if(precisaDiv && !div) return bloco('Mercado de profissionais', '<p class="dn-nota">Chefes de equipe e engenheiros trabalham numa divisão. Abra ou compre uma divisão na expansão; a diretoria do grupo já pode ser contratada.</p>' + `<div class="dn-bts"><button class="dn-bt" onclick="Dono.UI.ir('pessoal', ${js({ v: 'mercado', cargo: 'ceo' })})">Ver a diretoria</button></div>`);
  const todos = M.lista(cargo, div);
  todos.forEach(c => { c.chance = M.chance(c, { sal: 1, anos: 2 }, div); });
  const L = M.filtrar(todos, arg).filter(c => !arg.fav || M.favorito(c.nome));
  const porPag = 24, pg = arg.pg || 1;
  const vis = L.slice(0, porPag * pg);
  const pag = 'pessoal';
  /* a barra de filtros */
  const grupos = [['chefe'], M.ENG.filter(k => div ? Dono.em(div, () => Chefe.funcoesAtivas().indexOf(k) >= 0) : k !== 'mot'), Dono.Pessoal.DIRETORIA];
  const cargosHTML = grupos.map(gr => `<div class="dn-fgrupo">${gr.map(k => `<button class="dn-fchip" aria-pressed="${k === cargo}" onclick="Dono.UI.a.filtro('pessoal', ${js({ cargo: k, cc: null, sk: null })})">${E(M.nomeCargo(k))}</button>`).join('')}</div>`).join('');
  const series = [...new Set(todos.map(c => c.sk).filter(Boolean))];
  const filtros = `<div class="dn-filtros">
    <div class="dn-flinha">${cargosHTML}</div>
    <div class="dn-flinha">
      ${precisaDiv && divs.length > 1 ? selF(pag, 'div', divs.map(d => [d.id, d.nome]), div.id, 'Para a divisão') : ''}
      ${selF(pag, 'cc', [['', 'Todos os países']].concat(M.paises(todos).map(([cc, n]) => [cc, nomePais(cc) + ' (' + n + ')'])), arg.cc, 'Nacionalidade')}
      ${selF(pag, 'ord', [['hab', 'Melhores primeiro'], ['pede', 'Mais baratos'], ['idade', 'Mais jovens'], ['chance', 'Mais fáceis de contratar']], arg.ord || 'hab', 'Ordem')}
    </div>
    <div class="dn-flinha"><span class="dn-frot">Qualidade</span>${[[null, 'Todos'], [60, '60+'], [70, '70+'], [80, '80+'], [88, '88+']].map(([q, t]) => chipF(pag, 'q', q, t, arg.q || null)).join('')}
      <span class="dn-frot">Situação</span>${[[null, 'Todos'], ['livres', 'Livres'], ['empregados', 'Sob contrato'], ['reais', 'Só reais']].map(([s, t]) => chipF(pag, 'sit', s, t, arg.sit || null)).join('')}${chipF(pag, 'fav', arg.fav ? null : 1, 'Meus favoritos', arg.fav ? null : 0)}</div>
    ${series.length > 1 ? `<div class="dn-flinha"><span class="dn-frot">Vem de</span>${chipF(pag, 'sk', null, 'Qualquer categoria', arg.sk || null)}${series.map(sk => chipF(pag, 'sk', sk, M.SERIES[sk] || sk, arg.sk || null)).join('')}</div>` : ''}
  </div>`;
  const ocup = M.ocupante(cargo, div);
  const cards = vis.map((c, i) => U.cartao({ nome: c.nome, w: c.w, ovr: c.hab, pos: M.ABREV[cargo], cc: c.cc, tipo: M.ehEng(cargo) ? 'engenheiro' : 'pessoa', fic: !c.real, i,
    linha1: `${c.idade ? c.idade + ' anos · ' : ''}${E(Dono.Pessoal.ESTILOS[c.esp] || M.nomeCargo(cargo))}`,
    linha2: `${serieTag(c.emprego ? c.emprego.sk : c.sk)} ${c.emprego ? '<span data-i18n-ignore>' + E(c.emprego.eq) + '</span>' : '<b class="dn-livre">Livre</b>'}${c.real ? '' : ' <span class="dn-selo sim">fictício</span>'}`,
    num: [['Pede/ano', f(c.pede)], c.multa ? ['Rescisão', f(c.multa)] : null, ['Chance', chancePct(c.chance), chanceCls(c.chance)]],
    fav: M.favorito(c.nome),
    selo: c.atende === false ? 'Não atende' : null, seloCls: 'ruim',
    sel: arg.sel === c.k,
    click: `Dono.UI.a.filtro('pessoal', ${js({ sel: c.k })})` })).join('');
  const mais = L.length > vis.length ? `<div class="dn-bts"><button class="dn-bt" onclick="Dono.UI.ir('pessoal', ${js(Object.assign({}, arg, { pg: pg + 1 }))})">Mostrar mais (${L.length - vis.length})</button></div>` : '';
  const sel = arg.sel ? todos.find(c => c.k === arg.sel) : null;
  const proposta = sel ? U.propostaPessoal(sel, cargo, div, ocup, arg) : `<section class="chx-p dn-proposta"><div class="chx-p-cab"><h2>${E(M.nomeCargo(cargo))}</h2>${div ? '<p data-i18n-ignore>' + E(div.nome) + '</p>' : ''}</div>
      ${ocup ? `<p class="dn-nota">No cargo hoje: <b data-i18n-ignore>${E(ocup.nome)}</b>. Quem você contratar entra no lugar${M.multaOcupante(cargo, div) ? ' e a rescisão dele (' + f(M.multaOcupante(cargo, div)) + ') é paga na hora' : ''}.</p>` : '<p class="dn-nota">O cargo está vago.</p>'}
      <p class="dn-nota">${E(cargo === 'chefe' ? Dono.Pessoal.CARGOS.chefe.d : M.ehEng(cargo) ? (CH_FUNCOES[cargo] || {}).d || '' : (Dono.Pessoal.CARGOS[cargo] || {}).d || '')}</p>
      <p class="dn-nota">Clique num cartão para ver a ficha e fazer a proposta. Chefes reais vêm de qualquer categoria: quem chega de outra série leva uma temporada para se adaptar.</p></section>`;
  return `<div class="dn-merc">${filtros}
    <div class="dn-merc-corpo"><div class="dn-merc-lista"><p class="dn-merc-conta">${L.length} ${L.length === 1 ? 'pessoa' : 'pessoas'}${L.length !== todos.length ? ' de ' + todos.length : ''}</p>${(r => r.length ? `<p class="dn-nota dn-recusas"><span>Recusaram há pouco e só voltam a ouvir em até um mês:</span> <span data-i18n-ignore>${r.map(x => E(x.nome)).join(', ')}</span></p>` : '')(M.recusaram(cargo))}<div class="dn-cartoes dn-merc-cards">${cards || '<p class="dn-nota">Ninguém com esses filtros. Afrouxe a qualidade ou a nacionalidade.</p>'}</div>${mais}${U.creditosFotos(vis)}</div>
    <div class="dn-merc-lado">${proposta}</div></div></div>`;
};
/* a ficha e a proposta de quem está no mercado */
U.propostaPessoal = function(c, cargo, div, ocup, arg){
  const p = Dono.p, M = MP();
  const of = { sal: arg.sal || 1, anos: arg.anos || 2 };
  const ch = M.chance(c, of, div);
  const conta = M.conta(c, cargo, div, of), { sal, custo, caixa } = conta, falta = !conta.ok;
  /* quem está no cargo hoje, para comparar */
  const hoje = ocup ? (M.ehEng(cargo) ? Dono.em(div, () => Chefe.nivelStaff(ocup)) : Dono.Pessoal.habAtual(ocup)) : null;
  const rende = c.hab - (cargo === 'chefe' && div && c.sk && c.sk !== M.serieDiv(div) ? 3 : 0), dif = hoje == null ? null : Math.round(rende - hoje);
  const carreira = c.carreira ? `<div class="dn-carreira">${Dono.Pessoal.carreiraAte(c.carreira, p.ano).map(x => `<span class="dn-carr">${x[0] + (x[1] === x[0] ? '' : '–' + (x[1] == null ? 'hoje' : x[1]))} · ${serieTag(x[2])} <span data-i18n-ignore>${E(x[3])}</span> · ${E(x[4])}</span>`).join('')}${c.w ? `<span class="dn-fonte">Fonte: <a href="https://${/^pt:/.test(c.w) ? 'pt' : 'en'}.wikipedia.org/wiki/${E(c.w.replace(/^pt:/, ''))}" target="_blank" rel="noopener">Wikipedia</a></span>` : ''}</div>` : '';
  const btn = (campo, val, rot, atual) => `<button class="dn-fchip" aria-pressed="${atual === val}" onclick="Dono.UI.a.filtro('pessoal', ${js({ [campo]: val, sel: c.k, pg: arg.pg || 1 })})">${rot}</button>`;
  const adapta = cargo === 'chefe' && div && c.sk && c.sk !== M.serieDiv(div) ? `<p class="dn-nota">Vem de ${E(M.SERIES[c.sk] || c.sk)}: na primeira temporada na ${E(div.cat)}, rende um pouco menos (−3 de competência) enquanto aprende a categoria.</p>` : '';
  return `<section class="chx-p dn-proposta"><div class="dn-proposta-cab">${U.retrato({ nome: c.nome, w: c.w, tipo: M.ehEng(cargo) ? 'engenheiro' : 'pessoa', fic: !c.real })}<div><h2 data-i18n-ignore>${E(c.nome)}</h2><p>${U.flag(c.cc)} ${E(M.nomeCargo(cargo))}${c.idade ? ' · ' + c.idade + ' anos' : ''}${c.real ? '' : ' · <span class="dn-selo sim">fictício</span>'}</p></div><b class="dn-proposta-nota ${nivel(c.hab)}">${c.hab}</b></div>
    <dl class="chx-fatos chx-fatos-2"><div><dt>Competência</dt><dd>${c.hab} de 100</dd></div><div><dt>Estilo</dt><dd>${E(Dono.Pessoal.ESTILOS[c.esp] || '—')}</dd></div>
      <div><dt>Situação</dt><dd>${c.emprego ? E(c.emprego.cargo) + ' · <span data-i18n-ignore>' + E(c.emprego.eq) + '</span>' : 'Livre no mercado'}</dd></div><div><dt>Pede</dt><dd>${f(c.pede)} por ano</dd></div></dl>
    ${carreira}${adapta}
    <div class="dn-oferta"><span class="dn-frot">Salário</span>${[[1, 'O pedido'], [1.1, '+10%'], [1.25, '+25%'], [1.5, '+50%']].map(([v, t]) => btn('sal', v, t, of.sal)).join('')}</div>
    <div class="dn-oferta"><span class="dn-frot">Contrato</span>${[1, 2, 3, 4].map(a => btn('anos', a, a + (a === 1 ? ' ano' : ' anos'), of.anos)).join('')}</div>
    <dl class="chx-fatos chx-fatos-2"><div><dt>Salário oferecido</dt><dd>${f(sal)} por ano</dd></div><div class="${chanceCls(ch)}"><dt>Chance de aceitar</dt><dd>${chancePct(ch)}</dd></div>
      ${custo ? `<div><dt>Rescisões na assinatura</dt><dd>${f(custo)}</dd></div>` : ''}${ocup ? `<div><dt>Sai do cargo</dt><dd><span data-i18n-ignore>${E(ocup.nome)}</span> (${Math.round(hoje)})</dd></div><div class="${dif > 0 ? 'bom' : dif < 0 ? 'ruim' : ''}"><dt>Muda no cargo</dt><dd>${dif > 0 ? '+' + dif : dif < 0 ? '−' + -dif : 'igual'}</dd></div>` : ''}</dl>
    <p class="dn-nota${falta ? ' neg' : ''}">${falta ? 'Falta caixa: ' : ''}${cargo === 'chefe' || M.ehEng(cargo) ? 'O caixa da divisão' : 'O caixa do grupo'} tem ${f(caixa)}; a contratação pede ${f(custo)} de rescisões e três meses de salário (${f(sal / 4)}) na hora.${conta.cobre ? ' O grupo cobre os ' + f(conta.cobre) + ' que faltam.' : ''}</p>
    <div class="dn-bts"><button class="dn-bt tinta"${falta ? ' disabled' : ''} onclick="Dono.UI.a.proporPes('${cargo}', ${div ? `'${div.id}'` : 'null'}, ${js(c.k)}, ${of.sal}, ${of.anos})">Fazer a proposta</button><button class="dn-bt" onclick="Dono.UI.a.filtro('pessoal', {sel: null})">Fechar</button>${U.botaoFav(c.nome)}</div>
    <p class="dn-nota">Uma recusa fecha a porta por um mês. Pagar mais e dar mais anos ajuda; reputação e o tamanho do projeto também.</p></section>`;
};
/* a resposta de uma proposta fica registrada em "O que deu" */
U.anotar = (r, tit) => { if(r && r.t) Dono.desfecho(tit, '', r.t, r.ok ? 'g' : 'rd'); return r; };
A.proporPes = (cargo, divId, k, sal, anos) => {
  const c = MP().candidato(cargo, divId ? divDe(divId) : null, k);
  const r = U.fazer(() => U.anotar(MP().contratar(cargo, divId, k, { sal, anos }), 'Proposta para ' + (c ? c.nome : MP().nomeCargo(cargo))), { ir: 'pessoal', arg: Object.assign({}, U.arg || {}, { sel: null }) });
  if(r && r.ok && r.estrela) U.cerAnuncio(r.estrela);
};
/* o anúncio de uma contratação grande: raro, merece a tela cheia por três segundos */
U.cerAnuncio = function(e){
  if(!e || !U.cerimonia) return;
  const M = MP();
  const cargo = e.cargo === 'piloto' ? 'piloto' : M.nomeCargo(e.cargo).toLowerCase();
  U.cerimonia(`<div class="dn-cer-in dn-anuncio"><div class="dn-anuncio-foto">${U.retrato({ nome: e.nome, w: e.w, tipo: e.cargo === 'piloto' ? 'piloto' : 'pessoa', fic: e.fic })}</div>
    <p class="dn-cer-sub">${e.pre ? 'Pré-contrato assinado' : 'Contratação'} · <span data-i18n-ignore>${E(e.div || Dono.p.org.nome)}</span></p><h2 class="dn-cer-tit" data-i18n-ignore>${E(e.nome)}</h2>
    <p class="dn-cer-sub">${U.flag(e.cc)} ${e.pre ? 'chega no inverno como' : 'assume como'} ${E(cargo)} · nota <b>${Math.round(e.hab)}</b></p></div>`, {
    cls: 'anuncio', rotulo: 'Contratação de ' + e.nome, dur: 3200,
    semMov: () => U.tarja({ tag: 'Contratação', cap: 's1', tit: e.nome, txt: (e.pre ? 'Pré-contrato: chega no inverno como ' : 'Assume como ') + cargo + '.' }),
    depois(el, quando){ quando(() => el.classList.add('vai'), 60); try { U.carregarFotos(el); } catch(x){} }
  });
};

/* ═══ PILOTOS ═══ */
P.pilotos = function(arg){
  const p = Dono.p, M = MP();
  U.pedirRetratos();
  arg = arg || {};
  const divs = Dono.Div.ativas();
  if(!divs.length) return { titulo: 'Pilotos', html: `<div class="chx-vazio"><h2>Sem divisão</h2><p>Pilotos correm por uma divisão. Abra ou compre uma na expansão.</p><button class="dn-bt" onclick="Dono.UI.ir('expansao')">Ir para a expansão</button></div>` };
  const d = divDe(arg.div) || divs[0];
  const v = arg.v || 'elenco';
  const C = d.C;
  const inverno = C.fase === 'inverno' && !!C.inv;
  const selDiv = divs.length > 1 ? `<div class="chx-vistas">${divs.map(x => `<button aria-pressed="${x === d}" onclick="Dono.UI.ir('pilotos', ${js({ div: x.id, v })})" data-i18n-ignore>${E(x.nome)}</button>`).join('')}</div>` : '';
  const nav = `<div class="chx-vistas">${[['elenco', 'Elenco'], ['mercado', inverno ? 'Mercado de pilotos' : 'Mercado (pré-contratos)'], ['dev', 'Desenvolvimento']].map(([k, n]) => `<button aria-pressed="${k === v}" onclick="Dono.UI.ir('pilotos', ${js(Object.assign({}, k === 'mercado' ? U._mem.pilotos || {} : {}, { div: d.id, v: k }))})">${n}</button>`).join('')}</div>`;
  let html = '';
  if(v === 'mercado') html = U.mercadoPilotos(d, arg, inverno);
  else if(v === 'dev') html = U.devPilotos(d);
  else html = U.elencoPilotos(d, inverno);
  return { titulo: 'Pilotos', sub: inverno ? 'O mercado está aberto: contrate, renove e monte o elenco' : 'Na temporada: pré-contratos para o ano que vem e o desenvolvimento de cada um',
    chips: [U.chip('Autonomia do chefe', { total: 'Total', aprovar: 'Com aprovação', dono: 'Só operação' }[d.politica.autonomia]), U.chip('Caixa da divisão', f(C.caixa), null, C.caixa < 0 ? 'neg' : ''), U.chip('Pré-contratos', (d.pre || []).length)],
    html: selDiv + nav + html };
};
const papelN = { titular: 'Titular', teste: 'Reserva', academia: 'Academia', emprestado: 'Emprestado' };
const tendencia = x => { const h = x.histOvr || []; if(h.length < 2) return ''; const dlt = h[h.length - 1].o - h[h.length - 2].o; return dlt ? `<span class="dn-tend ${dlt > 0 ? 'sobe' : 'desce'}">${dlt > 0 ? '▲ +' : '▼ −'}${Math.abs(dlt)}</span>` : ''; };
U.elencoPilotos = function(d, inverno){
  const M = MP();
  const cards = Dono.em(d, C => C.pilotos.filter(x => x.papel !== 'fora').sort((a, b) => ({ titular: 0, teste: 1, academia: 2 }[a.papel] || 3) - ({ titular: 0, teste: 1, academia: 2 }[b.papel] || 3) || Chefe.hab(b) - Chefe.hab(a)).map((x, i) => {
    const h = Chefe.hab(x), id = Chefe.idade(x), pot = id <= 27 ? M.potencial(x, d) : null, mult = Chefe.multaDispensa(x);
    const ac = [];
    if(x.papel === 'academia' || x.papel === 'teste') ac.push(`<button class="dn-bt" onclick="Dono.UI.a.promoverPiloto('${d.id}','${x.id}')">${x.papel === 'academia' ? 'Subir para reserva' : 'Promover a titular'}</button>`);
    if(inverno && x.venceu) ac.push(`<button class="dn-bt" onclick="Dono.UI.a.renovarPiloto('${d.id}','${x.id}')">Renovar</button>`);
    if(inverno && (x.papel === 'titular' || x.papel === 'teste')) ac.push(perigo('disp' + x.id, 'Dispensar' + (mult ? ' (' + f(mult) + ')' : ''), `Dono.UI.a.dispensar('${d.id}','${x.id}')`));
    return U.cartao({ nome: x.nome, ovr: h, pot, pos: (papelN[x.papel] || x.papel).slice(0, 3).toUpperCase(), cc: x.cc, tipo: 'piloto', fic: !ehReal(C, x), nasc: x.nasc, i,
      linha1: `${papelN[x.papel] || x.papel} · ${id} anos ${tendencia(x)}`, linha2: `contrato até ${x.ate}${x.venceu ? ' (vencido)' : ''} · moral ${Math.round(x.moral || 60)}`,
      num: [['Salário', f(x.sal || 0) + '/ano'], ['Na equipe', x.est ? x.est.gps + (x.est.gps === 1 ? ' GP · ' : ' GPs · ') + x.est.v + ' V' : '—']],
      selo: M.joia(h, pot, id) ? 'Joia' : null, seloCls: 'joia', click: `Dono.UI.ir('pilotos', ${js({ div: d.id, v: 'dev' })})`, acoes: ac.join('') });
  }).join(''));
  const pre = (d.pre || []).length ? bloco('Pré-contratos para ' + (Dono.p.ano + 1), `<ul class="dn-linhas">${d.pre.map(y => `<li><div><b data-i18n-ignore>${E(y.nome)}</b><span>${papelN[y.papel] || y.papel} · ${f(y.sal)} por ano · ${y.anos} ${y.anos === 1 ? 'ano' : 'anos'}</span></div><div class="acoes"><button class="dn-bt" onclick="Dono.UI.a.cancelarPre('${d.id}', ${js(y.nome)})">Desfazer</button></div></li>`).join('')}</ul>`) : '';
  return `<section class="chx-p"><div class="chx-p-cab"><h2 data-i18n-ignore>Elenco da ${E(d.nome)}</h2><p>${inverno ? 'Mercado aberto' : 'Contratos fechados até o inverno'}</p></div><div class="dn-cartoes">${cards || '<p class="dn-nota">Ninguém com contrato.</p>'}</div></section>${pre}
    <section class="chx-p"><h2>Como o piloto evolui</h2><p class="dn-nota">No fim de cada temporada, quem tem até 27 anos cresce além da curva da carreira dele: quanto mais jovem, mais. Titular cresce mais que reserva; a academia lapida os mais novos; o simulador, a academia do grupo, um chefe formador e a moral alta aceleram. Ninguém passa do próprio potencial (POT). Depois dos 30, a idade pesa.</p></section>`;
};
U.mercadoPilotos = function(d, arg, inverno){
  const p = Dono.p, M = MP();
  const L0 = M.mercadoPilotos(d);
  const ocup = Dono.Div.ocupados(d);
  const tit = Dono.em(d, () => Chefe.titulares().filter(x => !x.venceu).length);
  const papel = arg.papel || (tit < 2 ? 'titular' : 'teste');
  const todos = Dono.em(d, C => L0.filter(x => !ocup.has(x.nome)).map(x => {
    /* quem o olheiro já viu aparece com a nota e o potencial reais; os outros, com a estimativa */
    const obs = M.observado(d, x.nome);
    /* a escala vai até 99: a faixa do olheiro também */
    const olho = !obs && x.olho ? { min: Math.min(96, x.olho.min), max: Math.min(99, x.olho.max) } : null;
    const ovr = Math.min(99, olho ? Math.round((olho.min + olho.max) / 2) : Chefe.hab(x));
    const id = Chefe.idade(x);
    /* o potencial só faz sentido para quem ainda cresce, e nunca fica abaixo da nota mostrada */
    const pot = id <= 27 ? Math.max(M.potencial(x, d, !obs), ovr) : null;
    const ch = Chefe.chanceAssinar(x, { sal: 1, anos: 2, n1: false }) * (inverno ? 1 : .92);
    return { x, real: ehReal(C, x), porta: M.portaPiloto(d, x.nome), nome: x.nome, cc: x.cc, ovr, olho, obs, idade: id, pot, pede: x.pede || 0, chance: ch, orig: x.orig, origTxt: x.origTxt, multa: Chefe.multaRival(x), aporte: x.aporte };
  }));
  let L = todos.slice();
  if(arg.cc) L = L.filter(c => c.cc === arg.cc);
  if(arg.q) L = L.filter(c => c.ovr >= arg.q);
  if(arg.pot) L = L.filter(c => c.pot != null && c.pot >= arg.pot);
  if(arg.idade) L = L.filter(c => c.idade <= arg.idade);
  if(arg.obs) L = L.filter(c => c.obs);
  if(arg.fav) L = L.filter(c => M.favorito(c.nome));
  if(arg.orig) L = L.filter(c => (arg.orig === 'livre' ? c.orig === 'livre' : arg.orig === 'base' ? c.orig === 'base' : arg.orig === 'outra' ? c.orig === 'outra' : c.orig !== 'livre' && c.orig !== 'base' && c.orig !== 'outra'));
  const ord = arg.ord || 'ovr';
  L.sort(ord === 'pot' ? (a, b) => (b.pot || b.ovr) - (a.pot || a.ovr) : ord === 'idade' ? (a, b) => a.idade - b.idade : ord === 'pede' ? (a, b) => a.pede - b.pede : ord === 'chance' ? (a, b) => b.chance - a.chance : (a, b) => b.ovr - a.ovr);
  const pag = 'pilotos';
  const paises = {}; todos.forEach(c => { paises[c.cc] = (paises[c.cc] || 0) + 1; });
  const filtros = `<div class="dn-filtros">
    <div class="dn-flinha">${selF(pag, 'cc', [['', 'Todos os países']].concat(Object.keys(paises).sort((a, b) => paises[b] - paises[a]).map(cc => [cc, nomePais(cc) + ' (' + paises[cc] + ')'])), arg.cc, 'Nacionalidade')}
      ${selF(pag, 'ord', [['ovr', 'Melhor nota'], ['pot', 'Maior potencial'], ['idade', 'Mais jovens'], ['pede', 'Mais baratos'], ['chance', 'Mais fáceis']], ord, 'Ordem')}
      ${selF(pag, 'papel', [['titular', 'Como titular'], ['teste', 'Como reserva']], papel, 'Contratar')}</div>
    <div class="dn-flinha"><span class="dn-frot">Nota</span>${[[null, 'Todas'], [65, '65+'], [72, '72+'], [80, '80+'], [86, '86+']].map(([q, t]) => chipF(pag, 'q', q, t, arg.q || null)).join('')}
      <span class="dn-frot">Potencial</span>${[[null, 'Todos'], [80, '80+'], [85, '85+'], [90, '90+']].map(([q, t]) => chipF(pag, 'pot', q, t, arg.pot || null)).join('')}</div>
    <div class="dn-flinha"><span class="dn-frot">Idade</span>${[[null, 'Todas'], [21, 'até 21'], [24, 'até 24'], [28, 'até 28']].map(([q, t]) => chipF(pag, 'idade', q, t, arg.idade || null)).join('')}
      <span class="dn-frot">De onde</span>${[[null, 'Todos'], ['grid', 'Grid'], ['livre', 'Sem vaga'], ['base', 'Categorias de base'], ['outra', 'Outras séries']].map(([q, t]) => chipF(pag, 'orig', q, t, arg.orig || null)).join('')}
      ${chipF(pag, 'obs', arg.obs ? null : 1, 'Só os observados', arg.obs ? null : 0)}${chipF(pag, 'fav', arg.fav ? null : 1, 'Meus favoritos', arg.fav ? null : 0)}</div>
    ${U.barraOlheiro(d, arg.cc)}</div>`;
  const porPag = 24, pg = arg.pg || 1, vis = L.slice(0, porPag * pg);
  const cards = vis.map((c, i) => U.cartao({ nome: c.nome, ovr: c.ovr, pot: c.pot, potEst: !c.obs, pos: 'PIL', cc: c.cc, tipo: 'piloto', fic: !c.real, nasc: c.x.nasc, i,
    linha1: `${c.idade} anos${c.obs ? ' · observado' : c.olho ? ' · estimativa ' + c.olho.min + '–' + c.olho.max : ''}`, linha2: `<span data-i18n-ignore>${E(c.origTxt || '')}</span>`,
    num: [['Pede/ano', f(c.pede)], c.multa ? ['Rescisão', f(c.multa)] : c.aporte ? ['Traz', f(c.aporte), 'bom'] : null, ['Chance', chancePct(c.chance), chanceCls(c.chance)]],
    fav: M.favorito(c.nome),
    selo: M.joia(c.ovr, c.pot, c.idade) ? 'Joia' : null, seloCls: 'joia',
    sel: arg.sel === c.nome, click: `Dono.UI.a.filtro('pilotos', ${js({ sel: c.nome })})` })).join('');
  const sel = arg.sel ? todos.find(c => c.nome === arg.sel) : null;
  const of = { sal: arg.sal || 1, anos: arg.anos || 2 };
  const btn = (campo, val, rot, atual) => `<button class="dn-fchip" aria-pressed="${atual === val}" onclick="Dono.UI.a.filtro('pilotos', ${js({ [campo]: val, sel: sel ? sel.nome : null, pg })})">${rot}</button>`;
  const chSel = sel ? Dono.em(d, () => Chefe.chanceAssinar(sel.x, { sal: of.sal, anos: of.anos, n1: false })) * (inverno ? 1 : .92) : 0;
  const trava = sel ? (sel.porta ? 'Ele recusou há pouco: volta a ouvir em ' + sel.porta + (sel.porta === 1 ? ' semana.' : ' semanas.') : M.vagaPiloto(d, sel.x, papel)) : '';
  const lado = sel ? `<section class="chx-p dn-proposta"><div class="dn-proposta-cab">${U.retrato({ nome: sel.nome, tipo: 'piloto', fic: !sel.real, nasc: sel.x.nasc })}<div><h2 data-i18n-ignore>${E(sel.nome)}</h2><p>${U.flag(sel.cc)} ${sel.idade} anos · <span data-i18n-ignore>${E(sel.origTxt || '')}</span></p></div><b class="dn-proposta-nota ${nivel(sel.ovr)}">${sel.ovr}</b></div>
      <dl class="chx-fatos chx-fatos-2"><div><dt>Nota</dt><dd>${sel.olho ? sel.ovr + ' (entre ' + sel.olho.min + ' e ' + sel.olho.max + ')' : sel.ovr}</dd></div><div><dt>Potencial</dt><dd>${sel.pot != null ? (sel.obs ? sel.pot : '~' + sel.pot + ' (entre ' + Math.max(sel.ovr, sel.pot - 4) + ' e ' + Math.min(99, sel.pot + 3) + ')') + (M.joia(sel.ovr, sel.pot, sel.idade) ? ' · joia' : '') : 'já no auge'}</dd></div>
        <div><dt>Pede</dt><dd>${f(sel.pede)} por ano</dd></div>${sel.multa ? `<div><dt>Rescisão</dt><dd>${f(sel.multa)}</dd></div>` : ''}${sel.aporte ? `<div><dt>Patrocínio que traz</dt><dd>${f(sel.aporte)}</dd></div>` : ''}</dl>
      <div class="dn-oferta"><span class="dn-frot">Salário</span>${[[1, 'O pedido'], [1.15, '+15%'], [1.3, '+30%'], [1.6, '+60%']].map(([v, t]) => btn('sal', v, t, of.sal)).join('')}</div>
      <div class="dn-oferta"><span class="dn-frot">Contrato</span>${[1, 2, 3].map(a => btn('anos', a, a + (a === 1 ? ' ano' : ' anos'), of.anos)).join('')}</div>
      <dl class="chx-fatos chx-fatos-2"><div class="${chanceCls(chSel)}"><dt>Chance de aceitar</dt><dd>${chancePct(chSel)}</dd></div><div><dt>Entra como</dt><dd>${papelN[papel]}</dd></div>
        <div><dt>Custa por ano</dt><dd>${f(Math.round(sel.pede * of.sal) - (sel.aporte || 0))}</dd></div><div class="${d.C.caixa - Math.round(sel.pede * of.sal) - (sel.multa || 0) + (sel.aporte || 0) < 0 ? 'ruim' : ''}"><dt>Caixa da divisão hoje</dt><dd>${f(d.C.caixa)}</dd></div></dl>
      ${trava ? `<p class="dn-nota neg">${E(trava)}</p>` : ''}<div class="dn-bts"><button class="dn-bt tinta"${trava ? ' disabled' : ''} onclick="Dono.UI.a.proporPiloto('${d.id}', ${js(sel.nome)}, '${papel}', ${of.sal}, ${of.anos})">${inverno ? 'Contratar agora' : 'Fechar pré-contrato para ' + (p.ano + 1)}</button><button class="dn-bt" onclick="Dono.UI.a.filtro('pilotos', {sel: null})">Fechar</button>${U.botaoFav(sel.nome)}</div>
      <p class="dn-nota">${inverno ? 'No inverno o contrato vale na hora. Se ele não fechar pelo valor oferecido, pode fazer uma contraproposta, e a resposta é sua.' : 'Na temporada vale o pré-contrato: ele chega no inverno. Uma recusa vale até o mês que vem.'}</p></section>`
    : `<section class="chx-p dn-proposta"><div class="chx-p-cab"><h2>${inverno ? 'Mercado aberto' : 'Pré-contratos'}</h2></div><p class="dn-nota">${inverno ? 'Contrate na hora. ' : 'O mercado mostra quem estará disponível no ano que vem: feche um pré-contrato agora e ele chega no inverno. '}${tit} de 2 titulares com contrato.</p><p class="dn-nota">O selo Joia marca quem tem até 22 anos e potencial alto: barato hoje, craque amanhã.</p></section>`;
  const mais = L.length > vis.length ? `<div class="dn-bts"><button class="dn-bt" onclick="Dono.UI.ir('pilotos', ${js(Object.assign({}, arg, { pg: pg + 1 }))})">Mostrar mais (${L.length - vis.length})</button></div>` : '';
  /* uma contraproposta na mesa: vale até o fim da semana */
  const ct = M.contraDe(d);
  const mesa = ct ? `<div class="dn-dec dn-contra"><b><span data-i18n-ignore>${E(ct.nome)}</span> fez uma contraproposta</b><p>Assina como ${papelN[ct.papel].toLowerCase()} por ${f(ct.sal)} por ano, ${ct.anos} ${ct.anos === 1 ? 'ano' : 'anos'} de contrato. Vale só nesta semana.</p><div class="dn-bts"><button class="dn-bt tinta" onclick="Dono.UI.a.contra('${d.id}', true)">Aceitar ${f(ct.sal)}</button><button class="dn-bt" onclick="Dono.UI.a.contra('${d.id}', false)">Recusar</button></div></div>` : '';
  return `<div class="dn-merc">${mesa}${filtros}<div class="dn-merc-corpo"><div class="dn-merc-lista"><p class="dn-merc-conta">${L.length} ${L.length === 1 ? 'piloto' : 'pilotos'}${L.length !== todos.length ? ' de ' + todos.length : ''}</p><div class="dn-cartoes dn-merc-cards">${cards || `<p class="dn-nota">${arg.fav ? 'Nenhum dos seus favoritos está no mercado agora.' : 'Ninguém com esses filtros.'}</p>`}</div>${mais}${U.creditosFotos(vis.map(c => ({ nome: c.nome, tipo: 'piloto', real: c.real, nasc: c.x.nasc })))}</div><div class="dn-merc-lado">${lado}</div></div></div>`;
};
A.proporPiloto = (divId, nome, papel, sal, anos) => {
  const d = divDe(divId);
  const x = d ? MP().mercadoPilotos(d).find(y => y.nome === nome) : null;
  const hab = x ? Dono.em(d, () => Chefe.hab(x)) : 0, fic = x ? Dono.em(d, C => !ehReal(C, x)) : false;
  const r = U.fazer(() => U.anotar(MP().contratarPiloto(divId, nome, papel, { sal, anos }), 'Proposta para ' + nome), { ir: 'pilotos', arg: Object.assign({}, U.arg || {}, { sel: null }) });
  if(r && r.ok && hab >= 86 && d) U.cerAnuncio({ nome, cc: x.cc, hab, fic, cargo: 'piloto', div: d.nome, pre: !(d.C.fase === 'inverno' && d.C.inv) });
};
A.contra = (divId, sim) => U.fazer(() => U.anotar(MP().responderContra(divId, sim), 'Contraproposta'), { ir: 'pilotos', arg: Object.assign({}, U.arg || {}, { sel: null }) });
A.olheiro = (divId, cc) => U.fazer(() => MP().mandarOlheiro(divId, cc));
/* a barra do olheiro: viajando, de volta com o relatório, ou pronto para ir */
U.barraOlheiro = function(d, cc){
  const M = MP(), o = d.olh, t = Dono.p.ano * 60 + Dono.p.sem;
  if(o && o.fim > t) return `<div class="dn-flinha dn-olheiro"><span class="dn-frot">Olheiro</span><span>Viajando${o.cc ? ' para ver os pilotos de ' + E(nomePais(o.cc)) : ''}: volta em ${o.fim - t} ${o.fim - t === 1 ? 'semana' : 'semanas'}.</span></div>`;
  const rel = o && o.relat ? `<span class="dn-nota">Último relatório: ${o.relat.vistos.length} observados${o.relat.achado ? ', destaque para <b data-i18n-ignore>' + E(o.relat.achado) + '</b>' : ''}.</span>` : '';
  return `<div class="dn-flinha dn-olheiro"><span class="dn-frot">Olheiro</span><button class="dn-bt" onclick="Dono.UI.a.olheiro('${d.id}', ${cc ? js(cc) : 'null'})">Mandar observar ${cc ? 'os pilotos de ' + E(nomePais(cc)) : 'o mercado'} (${f(M.custoOlheiro(d))})</button>${rel}<span class="dn-nota">Ele volta em três semanas com a nota e o potencial reais de até seis pilotos, inclusive o talento que a ficha não mostra.</span></div>`;
};
A.cancelarPre = (divId, nome) => U.fazer(() => MP().cancelarPre(divId, nome));
/* o desenvolvimento: a curva de cada um e o relatório do último fim de temporada */
U.devPilotos = function(d){
  const p = Dono.p, M = MP();
  const u = p.devUltimo && p.devUltimo.ano === p.ano ? p.devUltimo.lista.filter(r => r.div === d.id) : [];
  const linhas = Dono.em(d, C => C.pilotos.filter(x => x.papel !== 'fora').map(x => {
    const h = Chefe.hab(x), pot = Chefe.idade(x) <= 27 ? M.potencial(x, d) : h, hist = (x.histOvr || []).slice(-6);
    const pts = hist.length > 1 ? hist.map((q, i) => `${(i / (hist.length - 1) * 100).toFixed(1)},${(30 - (q.o - 40) / 60 * 30).toFixed(1)}`).join(' ') : '';
    return `<tr><td class="n"><span data-i18n-ignore>${E(x.nome)}</span> ${U.flag(x.cc)}</td><td class="dim">${Chefe.idade(x)}</td><td class="dim">${papelN[x.papel] || x.papel}</td><td class="num"><b>${h}</b></td><td class="num">${pot}</td>
      <td>${pts ? `<svg class="dn-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"/></svg>` : '<span class="dim">—</span>'}</td><td>${tendencia(x)}</td></tr>`;
  }).join(''));
  const rel = u.length ? bloco('Fim da temporada ' + (p.ano - 1), `<ul class="dn-dev">${u.map((r, i) => `<li style="--i:${i}"><b data-i18n-ignore>${E(r.nome)}</b> ${U.flag(r.cc)}<span>${r.idade} anos · ${papelN[r.papel] || r.papel}</span><em class="${r.para > r.de ? 'sobe' : 'desce'}">${r.de} → ${r.para} <small>${r.para > r.de ? '+' : '−'}${Math.abs(r.para - r.de)}</small></em></li>`).join('')}</ul>`, { cab: 'quem subiu e quem caiu' }) : '';
  return `${rel}${bloco('A curva do elenco', `<div class="dn-reg-wrap"><table class="dn-reg"><thead><tr><th>Piloto</th><th>Idade</th><th>Papel</th><th style="text-align:right">Nota</th><th style="text-align:right">Potencial</th><th>Últimos anos</th><th></th></tr></thead><tbody>${linhas}</tbody></table></div>`)}`;
};

/* ═══ O RELATÓRIO DE DESENVOLVIMENTO ═══ na virada do ano, quem subiu e quem caiu (é raro: merece a tela cheia) */
U.cerDev = function(u, fim){
  const p = Dono.p; if(!p || !u || !u.lista || !u.lista.length) return fim && fim();
  const L = u.lista.slice(0, 8);
  const linhas = L.map((r, i) => { const d = r.para - r.de; return `<div class="dn-res-li ${d > 0 ? 'sobe' : 'desce'}" style="--i:${i}"><span class="dn-res-pos dn-dev-num" data-de="${r.de}" data-para="${r.para}">${r.de}</span><span class="dn-res-nome"><b data-i18n-ignore>${E(r.nome)}</b><span>${r.idade} anos · ${E(papelN[r.papel] || r.papel || '')}</span></span><span class="dn-dev-dlt ${d > 0 ? 'sobe' : 'desce'}">${d > 0 ? '+' : '−'}${Math.abs(d)}</span></div>`; }).join('');
  const sobe = u.lista.filter(r => r.para > r.de).length;
  U.cerimonia(`<span class="dn-cer-xadrez" aria-hidden="true"></span>
    <div class="dn-cer-in"><h2 class="dn-cer-tit">Evolução ${u.ano - 1}</h2><p class="dn-cer-sub">${sobe ? sobe + (sobe === 1 ? ' piloto evoluiu' : ' pilotos evoluíram') : 'Ninguém evoluiu'} na temporada. A ficha de cada um está em Pilotos, Desenvolvimento.</p><div class="dn-res">${linhas}</div></div>`, {
    cls: 'ano dev', rotulo: 'Desenvolvimento dos pilotos', fim, dur: 5200,
    semMov: () => U.tarja({ tag: 'Desenvolvimento', cap: 's1', tit: L.slice(0, 3).map(r => r.nome + ' ' + (r.para > r.de ? '+' : '−') + Math.abs(r.para - r.de)).join(' · '), txt: 'Veja todos em Pilotos, Desenvolvimento.' }),
    depois(el, quando){
      quando(() => el.classList.add('vai'), 60);
      /* a nota roda do valor antigo para o novo, um piloto depois do outro */
      el.querySelectorAll('.dn-dev-num').forEach((n, i) => quando(() => { n.textContent = n.getAttribute('data-para'); n.classList.add('virou'); }, 700 + i * 160));
    }
  });
};
const avancarDev = U.avancar;
U.avancar = function(){
  const r = avancarDev.apply(U, arguments);
  try {
    const u = Dono.p && Dono.p.devUltimo;
    if(u && !u.visto && u.ano === Dono.p.ano && u.lista && u.lista.length){
      u.visto = true;
      /* espera as outras cerimônias (o fim do ano) terminarem */
      let t = 0; const tentar = () => { if(U._cer && t++ < 40) return setTimeout(tentar, 400); U.cerDev(u); };
      setTimeout(tentar, 200);
    }
  } catch(e){ console.error(e); }
  return r;
};

})();
