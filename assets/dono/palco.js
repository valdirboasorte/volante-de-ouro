/* ═══ MODO PROPRIETÁRIO · o guia do circuito ═══
   As peças visuais que o assistente e a central dividem: a foto com versão de
   celular, a placa (foto com legenda embaixo, escolhível), a abertura de cada área
   (o campo do setor em diagonal + foto real, ou o traçado real do próximo circuito
   na capa), o crédito das fotos, o monograma, a placa com a logo das marcas e o
   marcador do índice que desliza de uma área para a outra. Fotos reais de licença
   livre (Dono.FOTOS, gerado por ferramentas/dono/fotos.py). As cores da organização
   viram variáveis CSS com o contraste calculado aqui (U.varsCor). */
(function(){
'use strict';
const U = Dono.UI;
const E = s => Dono.esc(s);
const FOT = () => Dono.FOTOS || {};

/* enquadramento de cada foto dentro das placas altas (o assunto no terço certo) */
U.ENQ = {
  'perfil-garagem': '38% 50%', 'perfil-privada': '50% 45%', 'perfil-empresa': '50% 40%', 'perfil-montadora': '30% 55%',
  'perfil-fabricante': '50% 50%', 'perfil-grupo': '62% 55%', 'historia-bilionario': '50% 55%', 'historia-milionario': '50% 60%',
  'historia-media': '50% 50%', 'historia-expiloto': '50% 50%', 'historia-engenheiro': '45% 50%', 'historia-herdeiro': '50% 45%',
  'historia-desconhecido': '50% 60%', 'entrada-fundar': '50% 55%', 'entrada-comprar': '45% 55%', 'entrada-investidor': '50% 60%',
  'serie-f1': '42% 40%', 'serie-indy': '50% 55%', 'serie-nascar': '50% 50%', 'serie-wec': '45% 55%', 'serie-stock': '50% 55%', 'serie-dtm': '50% 55%', 'serie-fe': '50% 55%'
};
/* o logotipo de texto de cada série (domínio público, já usado na abertura) */
U.LOGO_SERIE = { f1: 'f1.svg', indy: 'indycar.svg', nascar: 'nascar.svg', wec: 'wec.svg', stock: 'stockcar.png', dtm: 'dtm.svg', fe: 'formula-e.svg' };

/* as cores da organização: a cor crua, a tinta que lê em cima dela, a versão funda
   que lê sobre o papel branco e o tom claro de fundo (contraste WCAG calculado) */
const hexRgb = h => { let x = String(h || '').trim().replace('#', ''); if(x.length === 3) x = x.split('').map(c => c + c).join('');
  const n = parseInt(x, 16); return /^[0-9a-f]{6}$/i.test(x) ? [n >> 16 & 255, n >> 8 & 255, n & 255] : [60, 64, 70]; };
const lum = c => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const mistura = (c, alvo, t) => c.map((v, i) => Math.round(v + (alvo[i] - v) * t));
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
/* os chãos do guia do circuito: o painel e o asfalto da noite (#1a1b1d, #121314) e o concreto do dia (#dfddd8) */
const TINTA = [18, 20, 22], BRANCO = [255, 255, 255], PAINEL_NOITE = [26, 27, 29], PAPEL_NOITE = [18, 19, 20], CONCRETO = [223, 221, 216];
U.varsCor = function(c1, c2){
  const a = hexRgb(c1), b = hexRgb(c2 || c1);
  const on = contraste(a, BRANCO) >= contraste(a, TINTA) ? '#ffffff' : '#121416';
  let deep = a, t = 0;
  while(contraste(deep, CONCRETO) < 4.6 && t < 1){ t += .06; deep = mistura(a, TINTA, t); }
  const on2 = contraste(b, BRANCO) >= contraste(b, TINTA) ? '#ffffff' : '#121416';
  /* na edição noturna: a versão clara que lê sobre o painel escuro e o tom do chão */
  let claro = a; t = 0;
  while(contraste(claro, PAINEL_NOITE) < 4.6 && t < 1){ t += .06; claro = mistura(a, BRANCO, t); }
  return `--org:${hex(a)};--org-on:${on};--org-deep:${hex(deep)};--org-soft:${hex(mistura(a, BRANCO, .86))};--org-tint:${hex(mistura(a, BRANCO, .955))};--org2:${hex(b)};--org2-on:${on2}` +
    `;--org-claro:${hex(claro)};--org-noite:${hex(mistura(a, PAPEL_NOITE, .84))}`;
};

/* os setores do circuito: cada área da central pertence a um (as cores dos mapas oficiais
   de pista: setor 1 vermelho, setor 2 azul, setor 3 amarelo); a visão geral é a largada */
U.CAPS = [
  ['capa', '', ['visao']],
  ['s1', 'A organização', ['organizacao', 'divisoes', 'expansao', 'pessoal', 'pilotos']],
  ['s2', 'Negócio e técnica', ['patrocinio', 'financas', 'mercado', 'engenharia', 'infra']],
  ['s3', 'A temporada', ['calendario', 'resultados', 'historia']]
];
U.capDe = k => (U.CAPS.find(c => c[2].indexOf(k) >= 0) || U.CAPS[0])[0];
/* a cor de cada setor (a mesma de palco.css); quando a da organização é parecida,
   o botão de avançar se inverte para continuar visível sobre o campo de cor */
U.CAPCOR = { s1: '#e10600', s2: '#1463f0', s3: '#ffc800' };
U.corParecida = function(cor, cap){
  if(cap === 'capa') return true;
  const a = hexRgb(cor), b = hexRgb(U.CAPCOR[cap] || '#000000');
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 120;
};

U.temFoto = k => !!FOT()[k];
/* <img> com a versão de 800 px para telas pequenas; se falhar, some e fica o fundo */
U.foto = function(k, o){
  o = o || {};
  const f = FOT()[k]; if(!f) return '';
  const pos = o.pos || U.ENQ[k];
  return `<img class="${o.cls || ''}" src="${E(f.m)}" srcset="${E(f.m)} 800w, ${E(f.src)} 1600w" sizes="${o.sizes || '(max-width: 700px) 92vw, 40vw'}" alt="${E(o.alt || '')}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${pos ? ` style="object-position:${pos}"` : ''} onload="this.classList.add('ok')" onerror="this.remove()">`;
};
/* o crédito de um grupo de fotos: [rótulo, chave] */
U.creditos = function(L, cls){
  const vias = new Set();
  const itens = L.filter(x => x && FOT()[x[1]]).map(([r, k]) => {
    const f = FOT()[k]; vias.add(f.via || 'Wikimedia Commons');
    return `<span class="dn-cred-i"><span>${E(r)}</span>: <a href="${E(f.pagina)}" target="_blank" rel="noopener noreferrer" data-i18n-ignore>${E(f.autor || 'autor desconhecido')}</a>, <span data-i18n-ignore>${E(f.lic)}</span></span>`;
  });
  if(!itens.length) return '';
  return `<p class="dn-creditos ${cls || ''}"><span>${itens.length > 1 ? 'Fotos' : 'Foto'}</span> · ${itens.join(' · ')} · <span data-i18n-ignore>${E([...vias].join(', '))}</span></p>`;
};

/* o crédito de uma foto só, numa linha: "Foto: autor, licença · fonte" */
U.creditoCurto = function(k, rotulo){
  const f = FOT()[k]; if(!f) return '';
  return `<p class="dn-creditos curto">${rotulo ? `<span>${E(rotulo)}</span> · ` : ''}<span>Foto</span>: <a href="${E(f.pagina)}" target="_blank" rel="noopener noreferrer" data-i18n-ignore>${E(f.autor || 'autor desconhecido')}</a>, <span data-i18n-ignore>${E(f.lic)} · ${E(f.via || 'Wikimedia Commons')}</span></p>`;
};

/* uma placa escolhível: a foto, e embaixo dela a legenda com o nome e os fatos */
U.placa = function(o){
  const fatos = (o.fatos || []).filter(Boolean);
  return `<button type="button" class="dn-placa ${o.cls || ''}" ${o.role === 'link' ? '' : `role="radio" aria-checked="${!!o.on}"`}${o.dis ? ' disabled' : ''} onclick="${o.click}" style="--i:${o.i || 0}">
    <span class="dn-placa-img" aria-hidden="true">${o.foto ? U.foto(o.foto, { sizes: o.sizes }) : ''}${o.fundo || ''}</span>
    ${o.logo ? `<span class="dn-placa-logo" aria-hidden="true"><img src="assets/logos/${E(o.logo)}" alt="" decoding="async"></span>` : ''}
    <span class="dn-placa-tx"><b>${o.titulo}</b>${o.linha ? `<span class="dn-placa-l">${o.linha}</span>` : ''}
      ${fatos.length ? `<span class="dn-placa-f">${fatos.map(([a, b]) => `<span><small>${a}</small><em>${b}</em></span>`).join('')}</span>` : ''}</span>
    ${o.selo ? `<span class="dn-placa-selo ${o.seloCls || ''}">${o.selo}</span>` : ''}
    <span class="dn-placa-ok" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></span>
  </button>`;
};

/* a abertura de uma área: o campo do setor em diagonal com o título e o placar, ao lado da
   foto real (ou do traçado do próximo circuito, na capa) */
U.palco = function(o){
  const tem = o.foto && FOT()[o.foto];
  const lado = o.pista ? `<div class="dn-palco-img pista">${o.pista}</div>`
    : `<div class="dn-palco-img" aria-hidden="${tem ? 'false' : 'true'}">${tem ? U.foto(o.foto, { eager: true, sizes: '(max-width: 980px) 100vw, 46vw', pos: o.pos }) : (o.fundo || '')}
      ${tem ? `<div class="dn-palco-cred">${U.creditoCurto(o.foto, o.rotuloFoto)}</div>` : ''}</div>`;
  return `<section class="dn-palco ${tem || o.pista ? '' : o.fundo ? 'com-fundo' : 'sem-foto'} ${o.cls || ''}">
    <div class="dn-palco-campo">
      <div class="dn-palco-tx">${o.antes || ''}<div class="dn-palco-tit"><h1 tabindex="-1" style="--n:${U.palavraLonga(o.titulo)}">${o.titulo}</h1>${o.sub ? `<p>${o.sub}</p>` : ''}</div>${o.depois || ''}</div>
      ${o.chips ? `<div class="dn-palco-placar">${o.chips}</div>` : ''}
    </div>
    ${lado}
  </section>`;
};

/* o título encolhe para a palavra mais longa caber inteira na largura do campo */
/* palavras compridas demais para a coluna (Rennsportgemeinschaft): hífens discretos que o navegador só usa se precisar */
U.hifenar = (t, max) => String(t || '').replace(/\S+/g, w => w.length <= (max || 12) ? w : w.slice(0, 4) + w.slice(4, -3).replace(/(.{3})/g, '$1\u00AD') + w.slice(-3));
U.palavraLonga = h => Math.max(6, ...String(h || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, 'x').split(/\s+/).map(w => w.length));

/* o traçado real de um circuito (Pista.de, os mesmos dados da corrida), desenhado à mão
   na entrada da área; o carro da organização dá uma volta e para na linha de chegada */
U.pistaSVG = function(trkId, ano, o){
  o = o || {};
  let g = null;
  try { g = typeof Pista !== 'undefined' ? Pista.de(trkId, ano) : null; } catch(e){ g = null; }
  if(!g || !g.n) return '';
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for(let i = 0; i < g.n; i++){ x0 = Math.min(x0, g.x[i]); x1 = Math.max(x1, g.x[i]); y0 = Math.min(y0, -g.y[i]); y1 = Math.max(y1, -g.y[i]); }
  const s = 300 / Math.max(1, x1 - x0, y1 - y0), passo = Math.max(1, Math.floor(g.n / 260));
  const pts = [];
  for(let i = 0; i < g.n; i += passo) pts.push([(g.x[i] - x0) * s, (-g.y[i] - y0) * s]);
  const anel = pts.concat([pts[0]]);
  const acc = [0]; for(let i = 1; i < anel.length; i++) acc.push(acc[i - 1] + Math.hypot(anel[i][0] - anel[i - 1][0], anel[i][1] - anel[i - 1][1]));
  const len = acc[acc.length - 1];
  const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('') + 'Z';
  /* os três setores: a volta em terços do comprimento (aproximados; o banco não tem as linhas de cronometragem) */
  const setor = k => { const a = len * k / 3, b = len * (k + 1) / 3; const L = []; for(let i = 0; i < anel.length; i++){ if(acc[i] >= a && acc[i] <= b) L.push(anel[i]); } return { d: L.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(''), len: Math.ceil(b - a) }; };
  const setores = [0, 1, 2].map(setor);
  const w = (x1 - x0) * s, h = (y1 - y0) * s;
  /* a linha de chegada: um traço perpendicular ao primeiro trecho */
  const a = pts[0], b = pts[Math.min(3, pts.length - 1)], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
  const lx = Math.cos(ang) * 9, ly = Math.sin(ang) * 9;
  const mover = o.animar && !document.documentElement.classList.contains('sem-mov');
  const carro = `<circle class="carro" r="6.5" cx="${mover ? 0 : a[0].toFixed(1)}" cy="${mover ? 0 : a[1].toFixed(1)}">${mover ? `<animateMotion dur="2.8s" begin="1.5s" fill="freeze" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".77 0 .175 1" path="${d}"/>` : ''}</circle>`;
  const carroIni = mover ? `<circle class="carro" r="6.5" cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}"><set attributeName="visibility" to="hidden" begin="1.5s" fill="freeze"/></circle>` : '';
  return `<figure class="dn-pista"><svg viewBox="-12 -12 ${(w + 24).toFixed(0)} ${(h + 24).toFixed(0)}" role="img" aria-label="Traçado de ${E(o.circ || '')}" style="--len:${Math.ceil(len)}">
      <path class="borda" d="${d}"/>${setores.map((x, k) => `<path class="traco s${k + 1}" d="${x.d}" style="--len:${x.len}"/>`).join('')}
      <line class="largada" x1="${(a[0] - lx).toFixed(1)}" y1="${(a[1] - ly).toFixed(1)}" x2="${(a[0] + lx).toFixed(1)}" y2="${(a[1] + ly).toFixed(1)}"/>
      ${carroIni}${carro}</svg>
    ${o.legenda ? `<figcaption>${o.legenda}${g.fonte ? `<small><span>Traçado:</span> <span data-i18n-ignore>${E(g.fonte)}</span> · <span>setores aproximados</span></small>` : ''}</figcaption>` : ''}</figure>`;
};
/* a próxima corrida do grupo, com o traçado (para a capa) */
U.proximaPista = function(){
  const p = Dono.p;
  const ev = Dono.Agenda.proximos(12).find(x => x.tipo === 'corrida');
  if(!ev) return null;
  const d = Dono.Div.porId(ev.div); if(!d || !d.C || !d.C.temporada) return null;
  const cal = d.C.temporada.calendar || [];
  const et = cal.find(t => t && Dono.nomeGP(t.gp) === ev.txt) || cal[d.C.temporada.round];
  if(!et || !et.id) return null;
  const faltam = (ev.ano - p.ano) * 52 + ev.sem - p.sem;
  return { d, et, ev, faltam };
};

/* a foto de cada área da central (a visão geral usa a foto do perfil da organização) */
U.FOTO_AREA = { organizacao: 'area-organizacao', divisoes: 'area-divisoes', pessoal: 'area-pessoal', pilotos: 'area-pilotos', financas: 'area-financas',
  engenharia: 'area-engenharia', infra: 'area-infra', mercado: 'area-mercado', expansao: 'area-expansao', calendario: 'area-calendario', resultados: 'area-resultados', historia: 'area-historia' };
U.palcoDaArea = function(r, chips){
  const p = Dono.p, casa = U.pag === 'visao';
  const novaVista = U._vista !== U.pag + '|' + JSON.stringify(U.arg);
  let pista = '';
  if(casa && r.foto === undefined){
    const px = U.proximaPista();
    if(px){
      const quando = px.faltam <= 0 ? 'nesta semana' : px.faltam === 1 ? 'na semana que vem' : 'em ' + px.faltam + ' semanas';
      pista = U.pistaSVG(px.et.id, p.ano, { animar: novaVista, circ: px.et.circ, legenda: `<b>${U.gpHTML(px.et.gp)}</b><span><span data-i18n-ignore>${E(px.et.circ || '')}</span> · ${E(Dono.txData(px.ev.ano, px.ev.sem))} · ${quando}</span>` });
    }
  }
  const foto = r.foto !== undefined ? r.foto : casa ? 'perfil-' + p.tipo : U.FOTO_AREA[U.pag];
  return U.palco({ foto: pista ? null : foto, pista, titulo: r.tituloHTML || E(r.titulo || ''), sub: r.sub, chips: chips.join(''), cls: (casa ? 'casa ' : '') + (r.palcoCls || ''),
    antes: casa ? Dono.Org.logoSVG(p.org, 96) : (r.palcoAntes || ''), fundo: r.palcoFundo, rotuloFoto: r.rotuloFoto });
};

/* a miniatura da série de uma divisão: a foto da categoria com o logotipo de texto */
U.miniSerie = d => `<span class="dn-mini-foto" aria-hidden="true">${U.foto('serie-' + d.sk, { sizes: '112px' })}${U.LOGO_SERIE[d.sk] ? `<img class="dn-mini-logo" src="assets/logos/${U.LOGO_SERIE[d.sk]}" alt="" decoding="async">` : ''}</span>`;

/* a faixa de uma série (foto, logotipo de texto e nome) como cabeçalho de lista */
U.faixaSerie = sk => `<div class="dn-faixa-serie">${U.foto('serie-' + sk, { sizes: '(max-width: 700px) 92vw, 46vw' })}<span class="dn-faixa-rot">${U.LOGO_SERIE[sk] ? `<img class="dn-faixa-logo" src="assets/logos/${U.LOGO_SERIE[sk]}" alt="" decoding="async">` : ''}<b>${Dono.esc(SERIES[sk] ? SERIES[sk].name : sk)}</b></span></div>`;

/* o monograma de uma pessoa (não há retratos: nenhuma cara inventada) */
U.monograma = function(nome, cor){
  const p = String(nome || '?').replace(/[^\p{L}\s'-]/gu, '').split(/\s+/).filter(Boolean);
  const ini = (p.length > 1 ? p[0][0] + p[p.length - 1][0] : (p[0] || '?').slice(0, 2)).toUpperCase();
  return `<span class="dn-mono" style="${cor ? '--mc:' + E(cor) : ''}" aria-hidden="true" data-i18n-ignore>${E(ini)}</span>`;
};

/* a logo de uma marca real numa plaquinha (assets/marcas/marcas.js); sem arquivo, nada */
U.logoMarca = (m, cls) => window.Marcas && m ? Marcas.placa(Marcas.daMarca(m), m.nome, cls) : '';
U.logoEquipe = (nome, sk, ano, cls) => window.Marcas ? Marcas.placaEquipe(nome, sk, ano, cls) : '';
/* uma marca real no painel: a logo dela ou, sem arquivo, o nome composto em letra */
U.placaMarca = function(m, o){
  o = o || {};
  const n = String(m.nome || '');
  const lg = window.Marcas && Marcas.daMarca(m);
  if(lg && Marcas.temNoAno(lg, Marcas.ano())) return `<span class="dn-pm dn-pm-lg ${o.cls || ''}" data-i18n-ignore>${Marcas.img(lg, { alt: n, fundo: '#101214' })}${o.pe ? `<small>${E(o.pe)}</small>` : ''}</span>`;
  const pal = Math.max(...n.split(/\s+/).map(x => x.length)), tam = n.length > 18 || pal > 12 ? 'l3' : n.length > 11 || pal > 7 ? 'l2' : 'l1';
  return `<span class="dn-pm ${o.claro ? 'claro' : ''} ${tam} ${o.cls || ''}" data-i18n-ignore><b>${E(n)}</b>${o.pe ? `<small>${E(o.pe)}</small>` : ''}</span>`;
};

/* as réguas do jogo pintam a parte cheia pela variável --pct de cada controle */
U.pctRegua = function(el){
  const mn = +el.min || 0, mx = +el.max || 100, v = +el.value;
  el.style.setProperty('--pct', (mx > mn ? (v - mn) / (mx - mn) * 100 : 0).toFixed(1) + '%');
};
U.reguas = function(raiz){ (raiz || document).querySelectorAll('.dn input[type=range]').forEach(U.pctRegua); };
document.addEventListener('input', ev => { const t = ev.target; if(t && t.matches && t.matches('.dn input[type=range]')) U.pctRegua(t); }, true);

/* o painel de fundo das entrevistas: as logos das marcas da casa repetidas em fileiras
   desencontradas como num painel de verdade; com a organização, o emblema dela se alterna */
U.paredeFundo = function(nomes, o){
  o = o || {};
  const L = (nomes || []).filter(Boolean);
  if(!L.length) return '';
  const filas = [];
  for(let r = 0; r < 6; r++){
    const cel = [];
    for(let i = 0; i < 7; i++){
      const k = r * 7 + i;
      if(o.org && (i + r) % 2 === 1) cel.push(`<span class="dn-pm dn-pm-emb" aria-hidden="true">${Dono.Org.logoSVG(o.org, 40)}</span>`);
      else cel.push(U.placaMarca({ nome: L[(k + r) % L.length] }, { claro: L.length > 2 && k % 5 === 2 }));
    }
    filas.push(`<div class="dn-parede-fila">${cel.join('')}</div>`);
  }
  return `<div class="dn-parede dn-parede-palco">${filas.join('')}</div>`;
};

/* a entrada da área nova: o setor passa em diagonal, o título acelera e os painéis entram
   em fila (palco.css, .dn-entra); a chave de movimento do jogo desliga tudo */
U.entrar = function(el){
  if(!el || !el.classList) return;
  el.classList.remove('dn-entra'); void el.offsetWidth; el.classList.add('dn-entra');
  let i = 0;
  el.querySelectorAll('.dn-torre > li, .chx-lista > li, .dn-linhas > li, .dn-reg tbody tr').forEach(x => { if(i < 24) x.style.setProperty('--i', i++); });
  el.querySelectorAll('.dn-palco-placar > *').forEach((x, k) => x.style.setProperty('--i', k));
  /* a classe sai quando a entrada acaba: um redesenho no meio (um clique) não repete nada */
  clearTimeout(U._tEntra);
  U._tEntra = setTimeout(() => { if(el.classList) el.classList.remove('dn-entra'); }, 1800);
};
/* o marcador do índice: fica sob a área aberta. Trocar de área é frequente demais para
   ele viajar por cima dos outros itens: aparece no lugar, com um fade curto, e a zebra
   corre da esquerda (o sinal de que a área mudou) */
U.marcador = function(raiz){
  const nav = raiz && raiz.querySelector && raiz.querySelector('.chx-nav');
  if(!nav) return;
  const at = nav.querySelector('button[aria-current="page"]');
  let ind = nav.querySelector('.dn-nav-ind');
  if(!at){ if(ind) ind.remove(); return; }
  if(!ind){ ind = document.createElement('span'); ind.className = 'dn-nav-ind'; ind.setAttribute('aria-hidden', 'true'); nav.insertBefore(ind, nav.firstChild); }
  const top = at.offsetTop, h = at.offsetHeight, cap = at.getAttribute('data-cap') || 'capa';
  ind.setAttribute('data-cap', cap);
  ind.style.top = top + 'px'; ind.style.height = h + 'px';
  const antes = U._marcTop;
  U._marcTop = top;
  if(antes != null && antes !== top && typeof ind.animate === 'function' && !document.documentElement.classList.contains('sem-mov'))
    ind.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: 'cubic-bezier(.23,1,.32,1)' });
};
/* o carro da volta do ano: anda da semana em que estava até a de agora */
U.moverCarro = function(raiz){
  const L = raiz && raiz.querySelectorAll ? raiz.querySelectorAll('.dn-volta-carro') : [];
  if(!L.length) return;
  const x = parseFloat(L[0].style.getPropertyValue('--x')) || 0;
  const antes = U._carroX;
  U._carroX = x;
  if(antes == null || Math.abs(antes - x) < .1 || document.documentElement.classList.contains('sem-mov')) return;
  L.forEach(el => { if(typeof el.animate === 'function') el.animate([{ transform: `translateX(${antes}%)` }, { transform: `translateX(${x}%)` }], { duration: 900, easing: 'cubic-bezier(.77,0,.175,1)' }); });
  const feito = raiz.querySelectorAll('.dn-volta-feito');
  feito.forEach(el => { if(typeof el.animate === 'function') el.animate([{ width: Math.max(0, antes) + '%' }, { width: (parseFloat(getComputedStyle(el.parentNode.parentNode).getPropertyValue('--feito')) * 100 || x) + '%' }], { duration: 900, easing: 'cubic-bezier(.77,0,.175,1)' }); });
};
})();
