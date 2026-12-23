/* ═══ AS LOGOS DO JOGO ═══
   Patrocinadores e equipes com a marca de verdade, e não o nome digitado. Os arquivos
   ficam em assets/marcas/<id>.webp e a ficha de cada um em indice.js (os dois saem de
   ferramentas/marcas/gerar.py; a origem de cada arquivo está em CREDITOS.md).

   Sobre a tinta de um carro vale a regra das equipes de verdade: a logo vai nas próprias
   cores quando elas aparecem bem; quando não, vai inteira em branco ou em preto; e a que
   não funciona em uma cor só ganha um fundo claro ou escuro, como um adesivo. */
(function(){
'use strict';
const I = window.MARCAS_INDICE || {};
const BASE = 'assets/marcas/', VER = '?v=3';
const M = window.Marcas = {};
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const chave = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

M.tem = id => !!(id && I[id]);
M.url = id => BASE + id + '.webp' + VER;
/* ── a logo daquele ano ──
   Muitas marcas mudaram de desenho: <id>~<ano> é o desenho que valeu até aquele ano (a tabela
   MARCAS_EPOCAS vem com o índice). Sem ano pedido, vale o ano da carreira que está na tela. */
const EP = window.MARCAS_EPOCAS || {};
/* o primeiro ano do desenho mais antigo que temos de cada marca que já mudou de cara. Antes dele a
   marca aparece pelo nome escrito (e não vai para o carro), nunca com a logo de hoje */
const NOVAS = { caixa: 1976, mastercard: 1990, magalu: 2005, casasbahia: 2000, ipiranga: 1996, intelbras: 2008, totvs: 2005, tramontina: 1964, liquimoly: 1976, puma: 1958,
  btg: 2009, porto: 2008, localiza: 2021, gerdau: 2011, vale: 2008, suzano: 2018, brahma: 2015, guarana: 2016, havaianas: 2010, moura: 2015, stefanini: 2010, natura: 2018, boticario: 2011,
  sadia: 1995, cielo: 2010, hering: 2020, olympikus: 2010, copersucar: 2024, renner: 2010, positivo: 2018, telmex: 1991, xp: 2017, arm: 2017, breitling: 2018, generali: 2013, neste: 2005,
  moneygram: 2012, schaeffler: 2003, suntory: 2005, tata: 2007, cemex: 1960, embraer: 1969, asahi: 1986, iwc: 2000, msc: 1987, claro: 2003, virgin: 1978 };
M.naEpoca = function(id, ano){
  const L = id && EP[id];
  if(id && ano && NOVAS[id] > ano) return null;
  if(!L || !ano) return id;
  for(let i = 0; i < L.length; i++) if(ano <= L[i]) return I[id + '~' + L[i]] ? id + '~' + L[i] : id;
  return id;
};
M.NOVAS = NOVAS;
M.temNoAno = (id, ano) => M.tem(id) && !!M.naEpoca(id, ano);
M.semEpoca = id => String(id || '').split('~')[0];
M.ano = function(){
  try {
    const tela = typeof document !== 'undefined' ? (document.querySelector('.screen.on') || {}).id || '' : '';
    if(window.Dono && Dono.p && (/dono/.test(tela) || !tela)) return Dono.p.ano;
    if(/chefe/.test(tela)) return typeof C !== 'undefined' && C ? C.ano : 0;
    if(typeof S !== 'undefined' && S && S.driver && /career/.test(tela)) return S.season ? S.season.year : S.year;
    if(typeof C !== 'undefined' && C && document.body.classList.contains('modo-chefe')) return C.ano;
  } catch(e){}
  return 0;
};
M.razao = id => I[id] ? I[id][0] / I[id][1] : 1;

/* ── do nome escrito para a logo ── */
let porNome = null, comDados = false;
const APELIDOS = { brdistribuidora:'brdistribuidora', pagseguro:'pagseguro', visanet:'visanet', cocacola:'cocacola', cigarroshollywood:null };
/* patrocinios.js completa os nomes antigos (Agip, GoldStar...) e pede o mapa de novo */
M.outroNome = (nome, id) => { APELIDOS[chave(nome)] = id; porNome = null; };
M.idDe = function(nome){
  const k = chave(nome);
  /* a lista de marcas do Modo Proprietário só chega quando ele abre: aí o mapa é refeito */
  if(!porNome || (!comDados && window.DONO_MARCAS)){
    porNome = {}; comDados = !!window.DONO_MARCAS;
    Object.keys(I).forEach(id => { if(id.indexOf('-') < 0 && id.indexOf('~') < 0) porNome[id] = id; });
    ((window.DONO_MARCAS || {}).marcas || []).forEach(m => { if(M.tem(m[0])) porNome[chave(m[1])] = m[0]; });
    ((window.MARCAS_LISTA || {}).marcas || []).forEach(m => { if(M.tem(m[0])) porNome[chave(m[1])] = m[0]; });
    Object.keys(APELIDOS).forEach(a => { if(M.tem(APELIDOS[a])) porNome[a] = APELIDOS[a]; });
  }
  return porNome[k] || null;
};
/* a marca do Modo Proprietário: o nome de época (BR Distribuidora, PagSeguro, Visanet) tem a logo de época */
M.daMarca = function(m){
  if(!m) return null;
  const e = chave(m.nome);
  if(m.id && e !== m.id && M.tem(e)) return e;
  return M.tem(m.id) ? m.id : M.idDe(m.nome);
};

/* ── as equipes: nome no jogo, série e anos → arquivo ──
   [nome, arquivo, de, até, série]; a primeira linha que serve ganha.
   Sem o desenho daquele ano, a equipe fica com o escudo da sigla, nunca com a logo de hoje */
const EQUIPES = [
  ['Ferrari','eq-ferrari-50',0,1959],['Ferrari','eq-ferrari-60',1960,1983],['Ferrari','eq-ferrari'],['Ferrari AF Corse','eq-afcorse'],
  ['Penske','eq-penske',1969],['Porsche Penske','eq-penske'],['DS Penske','eq-dspenske'],['McLaren','eq-mclaren'],['NEOM McLaren','eq-mclaren'],['Arrow McLaren','eq-arrowmclaren'],
  ['Porsche','porsche'],['Wood Brothers','eq-woodbrothers'],['Petty Enterprises','eq-petty'],['Petty GMS','eq-pettygms'],['Julian Petty','eq-petty'],
  ['Chip Ganassi','eq-ganassi-02',2002,2008,'nascar'],['Chip Ganassi','eq-ganassi'],['Richard Childress','eq-childress',2000],['Williams','eq-williams',1977],
  ['Team Lotus','eq-teamlotus'],['Lotus Racing','eq-teamlotus'],['Lotus','eq-lotus'],['Lola','eq-lola'],['Hendrick','eq-hendrick'],['Rick Hendrick','eq-hendrick'],
  ['Alfa Romeo','alfaromeo'],['Alfa Romeo Corse','alfaromeo'],['Aston Martin','eq-astonf1',2021,9999,'f1'],['Aston Martin','astonmartin'],
  ['Mercedes','eq-mercedesf1',2010,9999,'f1'],['Mercedes','mercedes'],['AMG Mercedes','eq-amg',2012],['AMG Mercedes','mercedes'],['Mercedes EQ','eq-mercedeseq'],
  ['Toyota','toyota',0,2004],['Toyota','eq-toyota'],['Toyota Gazoo','eq-gazoo'],['Joe Gibbs','eq-gibbs'],['Renault','renault'],['Renault e.dams','eq-dams'],['e.dams Renault','eq-dams'],
  ['Audi','audi'],['Audi Abt','eq-abt'],['Abt Audi','eq-abt'],['Lancia','eq-lancia',1957],['Brabham','eq-brabham'],['Patrick Racing','eq-patrick'],['Newman/Haas','eq-newmanhaas'],
  ['Tyrrell','eq-tyrrell'],['Alpine','alpine'],['Signatech Alpine','eq-signatech'],['Rosberg','eq-rosberg'],['BRM','eq-brm'],['Matra','eq-matra'],['Phoenix','eq-phoenix'],
  ['Nissan','nissan'],['Peugeot','peugeot'],['Andretti','eq-andretti',2024],['Andretti Global','eq-andretti'],
  ['Stewart-Haas','eq-stewarthaas'],['Sauber','eq-sauber',2010],['Kick Sauber','eq-sauber'],['BMW Sauber','eq-bmwsauber'],
  ['Red Bull','eq-redbullracing'],['Holman-Moody','eq-holman'],['Ligier','eq-ligier'],['Minardi','eq-minardi'],['Zakspeed','eq-zakspeed'],
  ['Bardahl','bardahl'],['Vipal','vipal'],['Texaco','texaco'],['Shell','shell'],['Shell Racing','shell'],['Petrobras','petrobras'],['Ipiranga','ipiranga'],['Ipiranga Racing','ipiranga'],['Marlboro','marlboro'],['Mobil','mobil1'],
  ['Osella','eq-osella'],['All American Racers','eq-aar'],['Eagle','eq-aar'],['Roush Racing','eq-roush'],['RFK Racing','eq-rfk'],['Arrows','eq-arrows'],['Footwork','eq-footwork'],
  ['Mücke','eq-mucke'],['Jaguar','jaguar'],['Jaguar TCS','jaguar'],['Jaguar TWR','eq-twr'],['Maserati','maserati'],['Maserati MSG','eq-maseratimsg'],['Cooper','eq-cooper'],
  ['Dale Coyne','eq-coyne',2010],['Gordini','eq-gordini'],['Benetton','eq-benettonf1'],['Jordan','eq-jordan'],['Panther','eq-panther'],
  ['Rahal Letterman Lanigan','eq-rahal'],['Ed Carpenter','eq-carpenter'],['Front Row','eq-frontrow'],['Toro Rosso','eq-tororosso'],['KV Racing','eq-kv'],
  ['Michael Waltrip','eq-waltrip'],['Blau Motorsport','eq-blau'],['Mahindra','eq-mahindra'],['Bentley','bentley'],['Pescarolo','eq-pescarolo'],['Zytek','eq-zytek'],['Kolles','eq-kolles'],['ByKolles','eq-kolles'],
  ['Force India','eq-forceindia'],['Haas','eq-haas'],['Ford','ford'],['Ford Eggenberger','ford'],['Medley/Bassani','medley'],['Duratex','duratex'],['Itaipava','itaipava'],['Prati-Donaduzzi','prati'],['Eurofarma-RC','eurofarma'],
  ['Robert Yates','eq-yates-92',0,2003],['Robert Yates','eq-yates'],['Bill Davis','eq-billdavis'],['JTG Daugherty','eq-jtg'],['ATS','eq-ats'],['Surtees','eq-surtees'],['Schmidt Peterson','eq-schmidt'],
  ['Talbot','eq-talbot'],['Talbot-Lago','eq-talbot'],['Frazer Nash','eq-frazernash'],['Rebellion','eq-rebellion'],['G-Drive','eq-gdrive'],['Leavine Family','eq-leavine'],['BMW Motorsport','eq-bmwm'],['BMW M','eq-bmwm'],['BMW','bmw'],['BMW RMG','bmw'],['Schnitzer BMW','bmw'],
  ['Rover Vitesse','eq-rover'],['Volvo','volvo'],['Opel','opel'],['Opel Euroteam','opel'],['Opel Team Joest','opel'],['Venturi','eq-venturi'],['Honda','honda'],['Larrousse','eq-larrousse'],
  ['Panoz','eq-panoz'],['Lister','eq-lister'],['Strakka','eq-strakka'],['United Autosports','eq-united'],['Vanwall','eq-vanwall'],['Shadow','eq-shadow'],['Ensign','eq-ensign'],['BAR','eq-bar'],
  ['Meyer Shank','eq-shank'],['Juncos Hollinger','eq-juncos'],['Juncos','eq-juncos'],['Furniture Row','eq-furniture'],['Envision','eq-envision'],['DS Virgin','virgin'],['Hesketh','eq-hesketh'],
  ['Team WRT','eq-wrt'],['WRT','eq-wrt'],['Winward','eq-winward'],['Dragon','eq-dragon'],['Copersucar','copersucar'],['Prost','eq-prost'],['Cadillac','eq-cadillacf1',2026,9999,'f1'],['Cadillac','cadillac'],
  ['Trackhouse','eq-trackhouse'],['23XI Racing','eq-xxiii'],['Kaulig','eq-kaulig'],['Spire Motorsports','eq-spire'],['Schubert','eq-schubert'],['Manthey','eq-manthey',2022],['AGS','eq-ags'],
  ['Marussia','eq-marussia'],['Manor','eq-manor'],['AlphaTauri','eq-alphatauri'],['JOTA','eq-jota'],['Legacy Motor Club','eq-legacy'],['NEXTEV','eq-nio'],['NIO','eq-nio'],['NIO 333','eq-nio'],
  ['Techeetah','eq-techeetah'],['DS Techeetah','eq-techeetah'],['Coloni','eq-coloni'],['Leyton House','eq-leytonhouse'],['Stewart','eq-stewart'],['Super Aguri','eq-superaguri'],['HRT','eq-hrt'],['Caterham','eq-caterham'],
  ['DragonSpeed','eq-dragonspeed'],['Racing Team Nederland','eq-nederland'],['Glickenhaus','eq-glickenhaus'],['Lamborghini','lamborghini'],['Rial','eq-rial'],['Dallara','eq-dallara'],['Simtek','eq-simtek'],
  ['Pacific','eq-pacific'],['Forti','eq-forti'],['Virgin','eq-virginf1'],['Racing Point','eq-racingpoint'],['Racing Bulls','eq-racingbulls'],['RB','eq-racingbulls'],['Carlin','eq-carlin'],['SMP Racing','eq-smp'],
  ['Ginetta','eq-ginetta'],['High Class Racing','eq-highclass'],['Cool Racing','eq-coolracing'],['Trulli','eq-trulli'],['Midland','eq-midland'],['Spyker','eq-spyker'],['Brawn','eq-brawn'],['Isotta Fraschini','eq-isotta'],
  ['Wolf','eq-wolf'],['March','eq-march'],['KTF','eq-ktf'],['KTF Sports','eq-ktf'],['TMG Racing','eq-tmg'],['Pole Motorsport','eq-pole'],['Lubrax Podium','lubrax'],['Dreyer & Reinbold','eq-drr'],['Mazda','mazda']
];
const eqIdx = {};
EQUIPES.forEach(l => { const k = chave(l[0]); (eqIdx[k] = eqIdx[k] || []).push(l); });
M.EQUIPES = EQUIPES;
M.equipe = function(nome, sk, ano){
  const L = eqIdx[chave(nome)];
  if(!L) return null;
  const a = ano || 9999;
  const x = L.find(l => (l[2] == null || a >= l[2]) && (l[3] == null || a <= l[3]) && (!l[4] || !sk || l[4] === sk));
  return x && M.tem(x[1]) ? M.naEpoca(x[1], ano) : null;
};

/* ── contraste ── */
const rgb = c => { c = String(c || '#000').trim(); const r = /^rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(c); if(r) return [+r[1], +r[2], +r[3]]; c = c.replace('#', ''); if(c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) || 0); };
const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
const lum = c => { const [r, g, b] = rgb(c).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
const lab = c => {
  const [r, g, b] = rgb(c).map(lin), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const razao = (a, b) => { const x = lum(a) + .05, y = lum(b) + .05; return x > y ? x / y : y / x; };
const dE = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const le = (a, b) => { const r = razao(a, b); return r >= 2.9 || (r >= 2.6 && dE(a, b) >= 90); };
/* quanto da logo aparece bem sobre aquela cor (0 a 1) */
M.nota = (id, fundo) => { const L = I[id] ? I[id][4] : []; let s = 0, t = 0; L.forEach(([c, p]) => { t += p; if(le(c, fundo)) s += p; }); return t ? s / t : 0; };
const memo = {};
/* como pôr a logo sobre aquela cor: { tipo: 'cor' | 'branco' | 'preto' | 'placa', placa } */
M.modo = function(id, fundo){
  const k = id + '|' + fundo;
  if(memo[k]) return memo[k];
  const f = I[id];
  if(!f) return memo[k] = { tipo: 'cor' };
  if(f[2] || M.nota(id, fundo) >= .8) return memo[k] = { tipo: 'cor' };
  if(f[3]) return memo[k] = { tipo: razao('#ffffff', fundo) >= razao('#101214', fundo) * .62 ? 'branco' : 'preto' };
  const cl = M.nota(id, '#ffffff'), placa = cl >= .45 || cl >= M.nota(id, '#101214') ? '#ffffff' : '#101214';
  /* a tinta já é da cor do adesivo: não precisa dele */
  return memo[k] = dE(placa, fundo) < 16 ? { tipo: 'cor' } : { tipo: 'placa', placa };
};
/* das versões da mesma marca (inteira, larga, símbolo), a que mais enche o espaço */
M.melhor = function(id, w, h){
  let bom = id, area = 0;
  [id, id + '-w', id + '-s'].forEach((v, i) => { if(!I[v]) return; const e = Math.min(w / I[v][0], h / I[v][1]), a = I[v][0] * e * I[v][1] * e * (i ? 1 : 1.12); if(a > area){ area = a; bom = v; } });
  return bom;
};
const caber = (id, w, h) => { const e = Math.min(w / I[id][0], h / I[id][1]); return [I[id][0] * e, I[id][1] * e]; };

/* ── numa página: <img> com o tratamento certo para o fundo ── */
M.img = function(id, o){
  o = o || {};
  id = M.naEpoca(id, o.ano || M.ano());
  if(!M.tem(id)) return '';
  const m = o.fundo ? M.modo(id, o.fundo) : { tipo: 'cor' };
  const cls = ['mk', o.cls || '', m.tipo === 'branco' ? 'mk-b' : m.tipo === 'preto' ? 'mk-p' : m.tipo === 'placa' ? (m.placa === '#ffffff' ? 'mk-pc' : 'mk-pe') : ''].filter(Boolean).join(' ');
  return `<img class="${cls}" src="${M.url(id)}" width="${I[id][0]}" height="${I[id][1]}" alt="${esc(o.alt || '')}" loading="${o.ja ? 'eager' : 'lazy'}" decoding="async" draggable="false">`;
};
/* a marca numa plaquinha de fundo claro (listas, cartões, fichas): a logo sempre nas cores dela */
M.placa = function(id, nome, cls, ano){
  id = M.naEpoca(id, ano || M.ano());
  if(!M.tem(id)) return '';
  const escura = M.nota(id, '#ffffff') < .45 && !I[id][2] && M.nota(id, '#14171b') > M.nota(id, '#ffffff');
  return `<span class="mk-placa ${escura ? 'escura' : ''} ${cls || ''}" data-i18n-ignore>${M.img(id, { alt: nome || '' })}</span>`;
};
M.placaEquipe = (nome, sk, ano, cls) => { const id = M.equipe(nome, sk, ano); return id ? M.placa(id, nome, cls, ano) : ''; };

/* ── dentro de um SVG (a pintura do carro) ──
   filtros: os dois <filter> que põem a logo inteira numa cor só; vão uma vez no <defs> */
M.filtros = u => `<filter id="${u}mb" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter><filter id="${u}mp" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .06 0 0 0 0 .07 0 0 0 0 .08 0 0 0 1 0"/></filter>`;
M.svg = function(id, x, y, w, h, fundo, u, nome, ano){
  id = M.melhor(M.naEpoca(id, ano || M.ano()), w, h);
  if(!M.tem(id)) return '';
  const m = M.modo(id, fundo), n = v => v.toFixed(2);
  const folga = m.tipo === 'placa' ? Math.min(h * .1, 1.6) : 0;
  const [lw, lh] = caber(id, w - folga * 4, h - folga * 2);
  const lx = x + (w - lw) / 2, ly = y + (h - lh) / 2;
  const placa = m.tipo === 'placa' ? `<rect x="${n(lx - folga * 2)}" y="${n(ly - folga)}" width="${n(lw + folga * 4)}" height="${n(lh + folga * 2)}" rx="${n(Math.min(1.4, h * .12))}" fill="${m.placa}"/>` : '';
  const fil = m.tipo === 'branco' ? ` filter="url(#${u}mb)"` : m.tipo === 'preto' ? ` filter="url(#${u}mp)"` : '';
  return `${placa}<image class="pin-logo" href="${M.url(id)}" x="${n(lx)}" y="${n(ly)}" width="${n(lw)}" height="${n(lh)}" preserveAspectRatio="xMidYMid meet"${fil}><title>${esc(nome || '')}</title></image>`;
};

/* ── num canvas (o carro da corrida em 2D) ── */
const imagens = {}, tintas = {};
M.carregar = function(id){
  if(!M.tem(id)) return null;
  if(!imagens[id]){ const im = imagens[id] = new Image(); im.decoding = 'async'; im.pronta = new Promise(r => { im.onload = () => r(im); im.onerror = () => r(null); }); im.src = M.url(id); }
  return imagens[id];
};
/* a logo tingida de uma cor só, guardada para não refazer a cada quadro */
M.tingida = function(id, cor){
  const im = M.carregar(id);
  if(!im || !im.complete || !im.naturalWidth) return null;
  if(!cor) return im;
  const k = id + cor;
  if(!tintas[k]){ const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, c.width, c.height); tintas[k] = c; }
  return tintas[k];
};
M.canvas = function(g, id, x, y, w, h, fundo){
  id = M.melhor(id, w, h);
  if(!M.tem(id)) return false;
  const m = M.modo(id, fundo), im = M.tingida(id, m.tipo === 'branco' ? '#ffffff' : m.tipo === 'preto' ? '#101214' : null);
  if(!im) return false;
  const [lw, lh] = caber(id, w, h);
  if(m.tipo === 'placa'){ g.fillStyle = m.placa; g.fillRect(x + (w - lw) / 2 - lh * .1, y + (h - lh) / 2 - lh * .06, lw + lh * .2, lh * 1.12); }
  g.drawImage(im, x + (w - lw) / 2, y + (h - lh) / 2, lw, lh);
  return true;
};
})();
