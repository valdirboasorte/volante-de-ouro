/* ═══ MODO PROPRIETÁRIO · a pintura do carro ═══
   O carro de cada divisão, de lado, nas cores da organização, com os
   patrocinadores nos espaços que compraram: a logo de cada marca, nas cores
   dela quando a tinta deixa e inteira em branco, preto ou sobre um adesivo
   quando não deixa (assets/marcas/marcas.js decide). Uma marca sem arquivo de
   logo aparece por escrito, em Archivo condensado, num tamanho que cabe no
   espaço sem esticar a letra. Quando um contrato acaba, a marca sai do carro
   sozinha (a pintura lê os contratos ativos).

   Os desenhos são vetores feitos à mão em cima das proporções de carros reais
   fotografados de lado (Wikimedia Commons): o McLaren MCL38 de 2024 para o
   monoposto, o Toyota Corolla da Stock Car Pro Series de 2024 para o turismo,
   o Toyota GR010 de 2023 para o protótipo e os monopostos de motor dianteiro
   dos anos 1950 para o antigo. A tinta (cor principal e secundária) fica
   dentro de uma máscara com a carroceria; por cima dela vêm a luz de cima, a
   sombra de baixo, os vincos e as peças de carbono, que não mudam de cor. */
(function(){
'use strict';
const Dono = window.Dono;
const E = Dono.esc;
const Pin = Dono.Pintura = {};

Pin.tipoDe = function(div){
  if(!div) return 'formula';
  if(['stock', 'nascar', 'dtm'].indexOf(div.sk) >= 0) return 'turismo';
  if(div.sk === 'wec') return 'prototipo';
  return 'formula';
};
/* o tipo a partir da série escolhida no assistente (antes de a divisão existir) */
Pin.tipoDaSerie = sk => Pin.tipoDe(sk ? { sk } : null);
/* antes de 1968 os monopostos não tinham asas: esses espaços não existem no carro */
Pin.espacosDoCarro = function(tipo, ano){
  const todos = Object.keys(Dono.Patro.ESPACOS);
  if(tipo === 'formula' && ano < 1968) return todos.filter(k => k !== 'asa_tras' && k !== 'asa_diant');
  return todos;
};

/* onde cada espaço fica no desenho (viewBox 0 0 640 220): x, y, largura, altura e a
   tinta que está embaixo (c1 a principal, c2 a secundária, esc uma peça escura); um sexto
   número inclina o espaço (a faixa do para-brisa do turismo, que se vê de lado na inclinação do vidro).
   No turismo os nomes dos espaços mudam (Pat.NOME_TETO): bico é o teto e cockpit o para-brisa. */
Pin.LUGAR = {
  formula:   { principal: [292, 117, 148, 15, 'c1'], lateral: [300, 136.5, 130, 9, 'c2'], asa_tras: [592, 100, 27, 11, 'c1'], asa_diant: [50, 148, 34, 8, 'esc'], bico: [94, 141, 40, 6.5, 'c1'], cockpit: [402, 87, 54, 9, 'c1'] },
  antigo:    { principal: [166, 120, 126, 16, 'c1'], lateral: [484, 118, 56, 12, 'c1'], bico: [374, 86, 46, 8, 'c1'], cockpit: [226, 99, 56, 7, 'c1'] },
  turismo:   { principal: [216, 100, 180, 30, 'c1'], lateral: [196, 145, 130, 12, 'c2'], asa_tras: [524, 48.2, 52, 5.6, 'esc', -6], asa_diant: [52, 124, 46, 8, 'c1'], bico: [318, 23.6, 86, 6, 'c1'], cockpit: [204.4, 59.8, 66, 8, 'c2', -28.7] },
  prototipo: { principal: [236, 114, 170, 24, 'c1'], lateral: [410, 70, 160, 20, 'c2'], asa_tras: [578, 58.6, 44, 6, 'esc'], asa_diant: [30, 166, 58, 8, 'c2'], bico: [64, 147, 38, 8, 'c1'], cockpit: [238, 105, 44, 7, 'c1'] }
};
/* o retângulo da logo em cada espaço: maior que o do texto, até onde a carroceria deixa */
Pin.LOGO = {
  formula:   { principal: [288, 109, 160, 24.5], lateral: [296, 136, 138, 11.5], asa_tras: [591, 95, 29, 25], asa_diant: [44, 145, 44, 11], bico: [92, 139.5, 44, 9.5], cockpit: [396, 86, 62, 17] },
  antigo:    { principal: [160, 112, 138, 25], lateral: [478, 111, 66, 19], bico: [370, 83, 52, 12.5], cockpit: [224, 96, 64, 10.5] },
  turismo:   { principal: [214, 92, 188, 42], lateral: [194, 140, 136, 18], asa_tras: [521, 46.2, 58, 9, -6], asa_diant: [48, 114, 52, 16], bico: [314, 22.6, 94, 8.4], cockpit: [201, 58.6, 74, 9.6] },
  prototipo: { principal: [232, 112, 180, 32], lateral: [412, 64, 160, 26], asa_tras: [573, 56, 52, 11], asa_diant: [27, 163, 64, 13], bico: [60, 143, 44, 14], cockpit: [232, 99, 58, 12] }
};
Pin.tipoDesenho = (tipo, ano) => tipo === 'formula' && ano < 1968 ? 'antigo' : tipo;

let SEQ = 0;
/* mistura duas cores #rrggbb (t = quanto da segunda) */
Pin.mistura = function(a, b, t){
  const h = c => { c = String(c || '#000').replace('#', ''); if(c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) || 0); };
  const x = h(a), y = h(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const CARBONO = '#16181b', CARBONO2 = '#24272c', VIDRO = '#0b1016';

/* ── a roda: pneu com flanco, aro, raios, cubo e o disco de freio atrás ── */
Pin.roda = function(x, y, r, estilo, u){
  const f = n => n.toFixed(1);
  const aro = r * (estilo === 'antigo' ? .76 : estilo === 'f1' ? .64 : .7);
  let miolo = '';
  if(estilo === 'f1'){
    /* 18 polegadas com a tampa do aro (2022 em diante): disco liso, a faixa do composto no flanco */
    miolo = `<circle r="${f(r * .8)}" fill="none" stroke="#e8b923" stroke-width="${f(r * .05)}" opacity=".92"/>
      <circle r="${f(aro)}" fill="url(#${u}ar)"/>
      <circle r="${f(aro * .82)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1"/>
      <circle r="${f(aro * .3)}" fill="#0c0d0f"/><circle r="${f(aro * .2)}" fill="#c8ccd2"/><circle r="${f(aro * .08)}" fill="#2a2d31"/>`;
  } else if(estilo === 'antigo'){
    /* aro de raios de arame e a borboleta de aperto rápido */
    let raios = '';
    for(let i = 0; i < 32; i++){
      const a = i * Math.PI / 16, b = a + (i % 2 ? .5 : -.5);
      raios += `M${f(Math.cos(b) * r * .16)} ${f(Math.sin(b) * r * .16)}L${f(Math.cos(a) * aro)} ${f(Math.sin(a) * aro)}`;
    }
    miolo = `<circle r="${f(aro)}" fill="#1a1c1f"/><circle r="${f(r * .42)}" fill="#3b3f45"/>
      ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${f(Math.cos(a) * r * .24)}" y1="${f(Math.sin(a) * r * .24)}" x2="${f(Math.cos(a) * r * .41)}" y2="${f(Math.sin(a) * r * .41)}" stroke="#5a6068" stroke-width="1.4"/>`; }).join('')}
      <path d="${raios}" stroke="#d7dbe0" stroke-width=".55" fill="none" opacity=".85"/>
      <circle r="${f(aro)}" fill="none" stroke="#c9ced5" stroke-width="2.2"/><circle r="${f(aro - 2)}" fill="none" stroke="#7d848d" stroke-width=".8"/>
      <circle r="${f(r * .16)}" fill="#cfd4da"/>
      <path d="M${f(-r * .34)} -2.2 L${f(r * .34)} -2.2 L${f(r * .34)} 2.2 L${f(-r * .34)} 2.2 Z" fill="#b9bfc6" transform="rotate(-28)"/>
      <path d="M${f(-r * .34)} -2.2 L${f(r * .34)} -2.2 L${f(r * .34)} 2.2 L${f(-r * .34)} 2.2 Z" fill="#a9b0b8" transform="rotate(62)"/>
      <circle r="${f(r * .08)}" fill="#7a818a"/>`;
  } else {
    /* aro de liga de dez raios (turismo) ou doze raios finos (protótipo): o tambor fundo, o
       disco de freio com os rasgos e a pinça aparecem entre os raios; trava central */
    const lmh = estilo === 'lmh', n = lmh ? 12 : 10, cor = lmh ? '#5a6068' : '#1d2024', borda = lmh ? '#8d949c' : '#41464d', h0 = r * .17, h1 = aro - 1.6;
    let raios = '', rasgos = '';
    for(let i = 0; i < n; i++){
      const a = i * 2 * Math.PI / n - Math.PI / 2, w0 = lmh ? .1 : .16, w1 = lmh ? .065 : .1;
      const p = (rr, da) => `${f(Math.cos(a + da) * rr)} ${f(Math.sin(a + da) * rr)}`;
      raios += `M${p(h0, -w0)}L${p(h1, -w1)}L${p(h1, w1)}L${p(h0, w0)}Z`;
    }
    for(let i = 0; i < 18; i++){ const a = i * Math.PI / 9 + .1; rasgos += `M${f(Math.cos(a) * aro * .5)} ${f(Math.sin(a) * aro * .5)}L${f(Math.cos(a + .18) * aro * .74)} ${f(Math.sin(a + .18) * aro * .74)}`; }
    const pinca = (r0, r1, a0, a1) => { const P = (rr, a) => `${f(Math.cos(a) * rr)} ${f(Math.sin(a) * rr)}`; return `M${P(r1, a0)} A${f(r1)} ${f(r1)} 0 0 1 ${P(r1, a1)} L${P(r0, a1)} A${f(r0)} ${f(r0)} 0 0 0 ${P(r0, a0)} Z`; };
    miolo = `<circle r="${f(r * .9)}" fill="none" stroke="#2a2d32" stroke-width="${f(r * .025)}"/>
      <circle r="${f(r * .81)}" fill="none" stroke="#33373d" stroke-width="${f(r * .03)}" stroke-dasharray="${f(r * .09)} ${f(r * .05)}" opacity=".55"/>
      <circle r="${f(aro)}" fill="#040506"/><circle r="${f(aro * .93)}" fill="none" stroke="#17191d" stroke-width="${f(aro * .1)}"/>
      <circle r="${f(aro * .78)}" fill="#50555c"/><circle r="${f(aro * .78)}" fill="none" stroke="#2e3237" stroke-width="1"/>
      <path d="${rasgos}" stroke="#2b2e33" stroke-width="1.1"/><circle r="${f(aro * .4)}" fill="#2a2d31"/>
      <path d="${pinca(aro * .56, aro * .9, -2.55, -1.75)}" fill="${lmh ? '#c9a227' : '#c3232a'}"/><path d="${pinca(aro * .84, aro * .9, -2.5, -1.8)}" fill="#fff" opacity=".28"/>
      <path d="${raios}" fill="${cor}" stroke="${borda}" stroke-width=".55" stroke-linejoin="round"/>
      <circle r="${f(aro)}" fill="none" stroke="url(#${u}la)" stroke-width="2.2"/>
      <path d="M${f(-aro * .74)} ${f(-aro * .55)} A${f(aro * .92)} ${f(aro * .92)} 0 0 1 ${f(aro * .2)} ${f(-aro * .9)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".9"/>
      <circle r="${f(h0 + 1.2)}" fill="${cor}" stroke="${borda}" stroke-width=".6"/>
      <path d="${Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return `${i ? 'L' : 'M'}${f(Math.cos(a) * r * .1)} ${f(Math.sin(a) * r * .1)}`; }).join('')}Z" fill="${lmh ? '#d6a51c' : '#c62a2a'}"/><circle r="${f(r * .045)}" fill="#111"/><circle cx="${f(-r * .03)}" cy="${f(-r * .04)}" r="${f(r * .025)}" fill="#fff" opacity=".7"/>`;
  }
  return `<g transform="translate(${x} ${y})">
    <circle r="${f(r)}" fill="url(#${u}pn)"/>
    <circle r="${f(r - .8)}" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="1.6"/>
    ${miolo}
    <path d="M${f(-r * .72)} ${f(-r * .62)} A${f(r * .95)} ${f(r * .95)} 0 0 1 ${f(r * .5)} ${f(-r * .82)}" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="${f(r * .07)}" stroke-linecap="round"/>
  </g>`;
};

/* o que vai no <defs> de cada carro: luz da tinta, vidro, pneu, carbono, sombra e a máscara */
Pin.defs = function(u, topo, base, mascara, vidros){
  return `<defs>
    <linearGradient id="${u}lz" gradientUnits="userSpaceOnUse" x1="0" y1="${topo}" x2="0" y2="${base}">
      <stop offset="0" stop-color="#fff" stop-opacity=".36"/><stop offset=".22" stop-color="#fff" stop-opacity=".08"/>
      <stop offset=".46" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".52"/></linearGradient>
    <linearGradient id="${u}rf" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="${u}vd" x1="0" y1="0" x2=".6" y2="1">
      <stop offset="0" stop-color="#3a4654"/><stop offset=".35" stop-color="#121922"/><stop offset="1" stop-color="${VIDRO}"/></linearGradient>
    <linearGradient id="${u}cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#30343a"/><stop offset="1" stop-color="#0c0d0f"/></linearGradient>
    <radialGradient id="${u}pn"><stop offset=".58" stop-color="#0c0d0f"/><stop offset=".8" stop-color="#25282d"/><stop offset=".93" stop-color="#151719"/><stop offset="1" stop-color="#050506"/></radialGradient>
    <linearGradient id="${u}la" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa1aa"/><stop offset=".5" stop-color="#3b3f45"/><stop offset="1" stop-color="#16181b"/></linearGradient>
    <radialGradient id="${u}ar" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#4a4f57"/><stop offset=".55" stop-color="#22252a"/><stop offset="1" stop-color="#0e0f11"/></radialGradient>
    <radialGradient id="${u}sb"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".6" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <pattern id="${u}ml" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="3" fill="#060708"/><rect width="1.1" height="3" fill="#2b2f35"/></pattern>
    <clipPath id="${u}cl">${mascara}</clipPath><clipPath id="${u}cv">${vidros || ''}</clipPath>
  </defs>`;
};
/* a tinta: a forma da carroceria, a cor secundária por cima e a luz, tudo dentro da máscara */
const tinta = (u, c1, livre, extra) => `<g clip-path="url(#${u}cl)"><rect x="0" y="0" width="640" height="220" fill="${c1}"/>${livre}
  <rect x="0" y="0" width="640" height="220" fill="url(#${u}lz)"/><rect x="0" y="0" width="640" height="220" fill="url(#${u}rf)" opacity=".7"/>${extra || ''}</g>`;
const reflexo = (u, d) => `<g clip-path="url(#${u}cv)"><path d="${d}" fill="#fff" opacity=".09"/></g>`;
const vinco = d => `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".38" stroke-width=".8"/>`;
const brilho = (d, o) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o || .3}" stroke-width="1.1" stroke-linecap="round"/>`;
const sombra = (u, cx, rx, y) => `<ellipse cx="${cx}" cy="${y || 191}" rx="${rx}" ry="9" fill="url(#${u}sb)"/>`;

/* o número do carro: o mesmo para a organização inteira, tirado do nome */
Pin.numero = function(o){
  if(o.numero) return String(o.numero);
  const s = String(o.nome || 'A');
  let h = 7; for(let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
  return String(2 + h % 97);
};

/* ── o monoposto moderno, decalcado do McLaren MCL38 de 2024 fotografado de perfil no Wikimedia
   Commons: bico fino e baixo, laterais com a rampa descendo para trás, metade de baixo em
   carbono (fundo, saia das laterais, asas, suspensão), halo a partir de 2018 e a tela do
   IndyCar a partir de 2020 ── */
Pin.FORMULA = {
  tinta: [
    'M38 149 C70 145 120 135 160 125 C182 119 198 114 210 111 L258 107 L260 127 C228 130 196 136 166 144 C128 151 80 154 42 154 Z',
    'M226 113 C262 112 300 115 340 117 C390 119 432 122 468 127 C492 131 506 137 516 145 L517 152 L380 150 L240 147 C233 138 229 125 226 113 Z',
    'M256 107 L362 104 L364 121 L258 123 Z',
    'M360 106 L362 70 C363 66 366 64 371 64 L386 64 C391 64 393 67 394 71 L396 76 C430 80 470 89 500 97 C520 102 536 106 548 113 L548 128 L500 126 L360 121 Z',
    'M500 120 L548 113 L586 124 L590 138 L552 146 L505 140 Z',
    'M584 80 L620 74 C622 74 623 76 623 78 L623 138 L600 146 L590 146 L586 122 Z'
  ]
};
Pin.formula = function(u, c1, c2, o){
  const ano = o.ano, indy = o.sk === 'indy', tx1 = Dono.Org.contraste(c1);
  const faixa = `<path d="M30 151 C80 150 130 146 170 139 L226 133 C300 134 380 136 440 137 C480 137 515 128 548 114 L548 124 C515 140 480 147 440 147 C380 147 300 146 230 145 L170 147 C130 152 80 155 34 156 Z" fill="${c2}"/>
    <path d="M30 151 C80 150 130 146 170 139 L226 133 C300 134 380 136 440 137 C480 137 515 128 548 114" fill="none" stroke="${tx1}" stroke-width="1.4" opacity=".85"/>
    <path d="M584 80 L623 74 L623 86 L585 92 Z" fill="${c2}"/>`;
  const luz = `<rect x="0" y="0" width="640" height="220" fill="url(#${u}st)"/>
    <path d="M40 149 C70 145.5 120 135.5 160 125.5 C182 119.5 198 114.5 210 111.5 L257 107.6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>
    <path d="M228 113.6 C262 112.6 300 115.6 340 117.6 C390 119.6 432 122.6 468 127.6" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="1"/>
    <path d="M397 76.8 C430 80.8 470 89.8 500 97.8 C520 102.8 536 106.8 547 113.4" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>
    <path d="M363 70 C364 66.4 367 64.8 371 64.8 L386 64.8" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>`;
  const halo = ano >= 2018 && !(indy && ano >= 2020)
    ? `<path d="M258 109 C266 98 278 92 296 91 L344 90 C352 90 357 94 359 100" fill="none" stroke="${CARBONO}" stroke-width="5" stroke-linecap="round"/><path d="M261 104 C269 96 280 92.6 296 92.2 L340 91.4" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.1"/>`
    : '';
  const tela = indy && ano >= 2020
    ? `<path d="M256 108 C262 96 276 86 300 82 L344 80 C352 80 356 84 358 92 L358 104 L262 108 Z" fill="url(#${u}vd)" opacity=".86"/><path d="M256 108 C262 96 276 86 300 82 L344 80 C352 80 356 84 358 92" fill="none" stroke="${CARBONO}" stroke-width="2.4"/><path d="M270 96 C280 88 292 84.5 304 83.5" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>`
    : '';
  return `<defs><radialGradient id="${u}st" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(360 122) scale(210 7)"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".6" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    ${sombra(u, 330, 300)}<ellipse cx="173" cy="191.5" rx="30" ry="3" fill="#000" opacity=".55"/><ellipse cx="551" cy="191.5" rx="31" ry="3" fill="#000" opacity=".55"/>
    <path d="M226 146 L517 151 L521 180 L229 183 C225 172 224.5 160 226 146 Z" fill="url(#${u}cb)"/>
    <path d="M229 182.6 C300 181.4 420 180.2 521 179.6" fill="none" stroke="#c9ced5" stroke-opacity=".35" stroke-width=".9"/><path d="M240 162 C320 160 420 162 505 168" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="3"/>
    <path d="M570 118 L602 115 L602 121 L572 124 Z" fill="${CARBONO}"/>
    <path d="M586 146 L616 143 L618 172 L598 181 L588 179 Z" fill="url(#${u}cb)"/><path d="M594 147 L596 179 M602 146 L605 177 M610 145 L613 174" stroke="#050505" stroke-width="1.1"/>
    ${tinta(u, c1, faixa, luz)}
    ${vinco('M210 111 L214 140')}${vinco('M258 107 L260 123')}${vinco('M394 71 L398 120')}${vinco('M468 127 C492 131 506 137 516 145')}
    <path d="M226 113 L238 113 L241 134 L232 141 Z" fill="#050607"/><path d="M227.5 115 L237 115" stroke="#fff" stroke-opacity=".2"/>
    <path d="M410 94 L414 106 M418 95.6 L422 107.4 M426 97.4 L430 109 M434 99.2 L438 110.4 M442 101 L446 112" stroke="#000" stroke-opacity=".55" stroke-width="1.6"/>
    <path d="M258 109 C280 104 330 102 358 105 L358 111 L262 112 Z" fill="#07080a"/>
    <circle cx="330" cy="100" r="10" fill="#eceef1"/><path d="M321 97 C324 92 336 92 340 97 L340 102 L321 102 Z" fill="#101317"/><path d="M322 95 C326 93 334 93 338 95" stroke="${c2}" stroke-width="2" fill="none"/>
    ${halo}${tela}
    <path d="M366 63 L382 61 L384 57 L368 58 Z" fill="${CARBONO}"/><path d="M372 57 L372 52" stroke="${CARBONO}" stroke-width="1.2"/>
    <path d="M232 104 C234 100 240 99 246 100 L247 105 L234 107 Z" fill="${c1}"/><path d="M232 104 C234 100 240 99 246 100 L247 105 L234 107 Z" fill="#000" opacity=".35"/><path d="M239 107 L240 113" stroke="${CARBONO}" stroke-width="1.6"/>
    <path d="M196 126 L228 113 M199 162 L230 151 M186 168 L226 117" stroke="${CARBONO2}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M542 75 C560 71 590 71 606 75 L604 81 C588 78 562 78 544 81 Z" fill="${CARBONO}"/><path d="M548 83 C566 80 588 80 602 83 L600 87 L550 88 Z" fill="${CARBONO2}"/><path d="M543 75.4 C560 71.6 590 71.6 605 75.4" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".8"/>
    <path d="M588 140 L614 138 L614 148 L590 150 Z" fill="url(#${u}cb)"/><rect x="606" y="140" width="7" height="4" rx="1" fill="#e3242b"/>
    <path d="M46 146 C56 135 68 127 80 122 C83 121 85 123 85 126 L86 174 L44 178 L40 174 Z" fill="url(#${u}cb)"/><path d="M47 145 C57 134.6 68.6 127 80 122.6" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".8"/>
    <path d="M14 172 C40 168 80 166 112 166 L113 171 C80 172 42 176 16 180 Z" fill="url(#${u}cb)"/><path d="M24 165 C50 160 84 156 110 154 L111 159 C84 161 52 165 26 170 Z" fill="${CARBONO2}"/><path d="M40 158 C62 153 88 149 110 146 L111 150 C88 153 64 157 42 162 Z" fill="${CARBONO}"/>
    <path d="M14 172 C40 168 80 166 112 166 M24 165 C50 160 84 156 110 154" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width=".7"/>
    %TXT%${Pin.roda(173, 154, 38.5, 'f1', u)}${Pin.roda(551, 152, 39.8, 'f1', u)}`;
};

/* ── o monoposto de motor dianteiro (anos 1950): charuto, raios de arame, número no rabo ── */
Pin.antigo = function(u, c1, c2, o){
  const encosto = 'M352 92 C368 76 392 74 410 82 C420 86 430 92 436 96 L352 96 Z';
  const faixa = `<path d="M30 100 L64 100 L64 160 L30 160 Z" fill="${c2}"/><path d="M60 112 C150 106 300 100 430 102 C500 106 560 114 604 122 L604 126 C560 119 500 111 430 108 C300 106 150 112 62 118 Z" fill="${c2}"/>`;
  const n = Pin.numero(o);
  return `${sombra(u, 320, 290)}
    <path d="M110 150 L150 148 M100 140 L136 132 M430 148 L470 150" stroke="#3a3e44" stroke-width="3" stroke-linecap="round"/>
    ${tinta(u, c1, faixa, brilho('M48 112.5 C120 104.5 240 97.5 300 95.5', .42) + brilho('M380 91 C410 90 430 93 440 97 C500 105 560 113 598 120', .34))}
    ${vinco('M296 95 L294 150')}${vinco('M200 100 C200 120 202 140 204 152')}
    <ellipse cx="42" cy="128" rx="6.5" ry="15" fill="#0a0b0c"/><path d="M37 118 L47 118 M36 123 L48 123 M36 128 L48 128 M36 133 L48 133 M37 138 L47 138" stroke="#9aa1a9" stroke-width=".9"/>
    <ellipse cx="42" cy="128" rx="6.5" ry="15" fill="none" stroke="#c9ced5" stroke-width="1.4"/>
    <path d="${Array.from({ length: 12 }, (_, i) => { const x = 168 + i * 7; return `M${x} ${(102.4 - i * .42).toFixed(1)} l2.6 6`; }).join(' ')}" stroke="#000" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M300 94 L313 77 C315 75 318 75 320 77 L322 80 L314 94 Z" fill="#cfe0ee" opacity=".55"/><path d="M300 94 L313 77" stroke="#c9ced5" stroke-width="1.2"/>
    <path d="M318 86 C322 80 330 80 332 86" fill="none" stroke="#6b4a2b" stroke-width="2.4"/>
    <circle cx="338" cy="78" r="11.5" fill="#e9e6df"/><path d="M327 76 C330 70 344 70 349 76 L349 80 L327 80 Z" fill="#8a5a33" opacity=".9"/><ellipse cx="333" cy="80" rx="6" ry="3.4" fill="#1b2026"/><path d="M330 79 L337 79" stroke="#9fb4c6" stroke-width="1"/>
    <path d="M330 90 C334 86 346 86 352 90 L352 96 L330 96 Z" fill="#2c3036"/>
    <path d="${encosto}" fill="${c1}"/><path d="${encosto}" fill="url(#${u}lz)"/>
    <path d="M250 136 C330 140 430 146 540 152 L548 154" fill="none" stroke="#868d96" stroke-width="5" stroke-linecap="round"/><path d="M250 134.6 C330 138.6 430 144.6 540 150.6" fill="none" stroke="#e3e6ea" stroke-width="1.2" opacity=".8"/>
    <circle cx="560" cy="125" r="11.5" fill="#f4f3ef"/><circle cx="560" cy="125" r="11.5" fill="none" stroke="#000" stroke-opacity=".25"/>
    <text x="560" y="129.6" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-weight="800" font-size="${n.length > 1 ? 12.5 : 14}" fill="#111">${E(n)}</text>
    %TXT%${Pin.roda(113, 144, 46, 'antigo', u)}${Pin.roda(432, 144, 47, 'antigo', u)}`;
};

/* ── o turismo, decalcado de um Toyota Corolla sedã (E210) fotografado de perfil no Wikimedia
   Commons e levado à forma de corrida da Stock Car Pro Series de 2024: carroceria 12 mais
   baixa, caixas de roda justas, splitter, saias, difusor, asa no pescoço de cisne, gaiola e
   piloto atrás do vidro, rede na janela, número no vidro traseiro, faixa no para-brisa ── */
Pin.TURISMO = {
  corpo: 'M50 170 C46 168 45 162 45 152 L46 124 C47 114 52 107 60 101 C90 92 130 80 168 73 C200 56 240 38 300 26 C330 23 390 22 420 26 C450 34 490 52 530 68 C540 72 550 75 554 78 C560 84 562 92 562 102 C565 117 566 130 565 140 C563 152 556 162 548 166 L513.2 168 A45 45 0 1 0 433.3 173 L180.7 173 A45 45 0 1 0 101.7 170 Z',
  dlo: 'M187.5 80.75 C205 64 232 49.5 270 36.5 C292 32.8 318 32.2 340 32.3 L415 35.8 C440 39.5 462 50 477 63.5 L475 65.8 L437.5 73.75 L335 77.5 Z',
  vidros: ['M200 78.6 C214 66 236 52 270 40.2 C290 36.8 308 36 324 35.8 L324 75.6 Z', 'M349 35.9 L413 38.6 L413 72.6 L349 75.2 Z', 'M419 39.4 C437 43 455 52 468 63 L419 71.9 Z']
};
Pin.turismo = function(u, c1, c2, o){
  const T = Pin.TURISMO, tx1 = Dono.Org.contraste(c1), n = Pin.numero(o);
  const fundo = Pin.mistura(c1, '#000', .38);
  const lamina = 'M40 136 C120 138 250 144 330 142 C380 141 420 124 470 100 C500 87 530 81 570 79 L570 104 C530 108 500 118 470 132 C430 152 380 160 330 160 L40 157 Z';
  const livre = `<path d="M40 157 L330 160 C380 160 430 152 470 132 C500 118 530 108 570 104 L570 190 L40 190 Z" fill="${fundo}"/>
    <path d="${lamina}" fill="${c2}"/>
    <path d="M40 132.5 C120 134.5 250 140.5 330 138.5 C380 137.5 420 120.5 470 96.5 C500 83.5 530 77.5 570 75.5" fill="none" stroke="${tx1}" stroke-width="1.6" opacity=".9"/>`;
  /* a luz do estúdio na lataria: o plano de cima claro até o vinco, a faixa da softbox nas
     portas, o vinco da soleira e a sombra que a caixa de roda faz em volta dela */
  const luz = `<path d="M168 73 L187.5 80.75 L335 77.5 L437.5 73.75 L476 65.8 L530 68 L556 80 L560 84 C520 84 480 86 470 86.5 C340 92 200 98 108 104.5 L60 101 Z" fill="#fff" opacity=".1"/>
    <path d="M108 104.5 C200 98 340 94 470 88 C495 87 510 85.6 526 85 L566 84 L566 112 L46 120 Z" fill="url(#${u}hz)"/>
    <rect x="0" y="0" width="640" height="220" fill="url(#${u}st)"/>
    <rect x="0" y="0" width="640" height="220" fill="url(#${u}a1)"/><rect x="0" y="0" width="640" height="220" fill="url(#${u}a2)"/>
    <path d="M110 104 C200 96.5 340 92.5 470 86.5 C495 85.3 510 84 524 83.4" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>
    <path d="M110 106 C200 98.5 340 94.5 470 88.5 C495 87.3 510 86 524 85.4" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="1.6"/>
    <path d="M62 101.5 C92 92.5 132 80.5 168.5 73.5 C200 57 240 39 300 27 C330 24 390 23 420 27" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.1"/>
    <path d="M198 162.5 L410 161.5" stroke="#fff" stroke-opacity=".22" stroke-width="1"/>
    <path d="M181 172 A41 41 0 1 0 102 169 M513 167 A41 41 0 1 0 433 172" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1"/>`;
  const vinco2 = d => `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".42" stroke-width=".8"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width=".6" transform="translate(.8 .4)"/>`;
  return `<defs>
      <linearGradient id="${u}hz" gradientUnits="userSpaceOnUse" x1="0" y1="86" x2="0" y2="118"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".45" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
      <linearGradient id="${u}fa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5d6773"/><stop offset=".45" stop-color="#20262e"/><stop offset="1" stop-color="#0b0e12"/></linearGradient>
      <radialGradient id="${u}pj" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#c9d6e3"/><stop offset=".5" stop-color="#4a5562"/><stop offset="1" stop-color="#0d1116"/></radialGradient>
      <radialGradient id="${u}st" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(310 124) scale(250 8)"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}a1" gradientUnits="userSpaceOnUse" cx="142" cy="150" r="62"><stop offset=".72" stop-color="#000" stop-opacity=".55"/><stop offset=".8" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}a2" gradientUnits="userSpaceOnUse" cx="472" cy="150" r="62"><stop offset=".72" stop-color="#000" stop-opacity=".55"/><stop offset=".8" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}po" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#16181b"/></linearGradient>
      <pattern id="${u}rd" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H3.4M0 0V3.4" stroke="#000" stroke-width=".7" opacity=".55"/></pattern>
    </defs>
    ${sombra(u, 306, 282)}<ellipse cx="142" cy="190" rx="33" ry="3.2" fill="#000" opacity=".55"/><ellipse cx="472" cy="190" rx="33" ry="3.2" fill="#000" opacity=".55"/>
    <path d="M180.7 173 A45 45 0 1 0 101.7 170 Z M513.2 168 A45 45 0 1 0 433.3 173 Z" fill="url(#${u}po)"/>
    ${tinta(u, c1, livre, luz)}
    <path d="${T.dlo}" fill="#08090b"/>
    <g clip-path="url(#${u}cv)">
      <rect x="180" y="30" width="300" height="50" fill="#1a1e24"/>
      <path d="M326 38 L348 38 L348 76 L322 76 Z" fill="#0d0f12"/>
      <path d="M332 36 L332 77 M332 37.5 L266 77 M266 76.5 L332 76.5 M240 54 L332 37.5" stroke="#4a5058" stroke-width="1.9" fill="none"/>
      <path d="M298 66 L320 66 L323 74 L295 74 Z" fill="#26292e"/>
      <circle cx="308" cy="57" r="9.4" fill="#e9eaec"/><path d="M300 53 C306 51 314 52 318 56 L310 57 Z" fill="${c2}"/><path d="M299.5 56 C302 51.5 313 51.5 317 56.5 L317 60 L299.5 60 Z" fill="#0a0c0f"/>
      <path d="M278 62 L284 75" stroke="#0b0c0e" stroke-width="3.2" stroke-linecap="round"/>
      <path d="${T.vidros[0]}" fill="url(#${u}rd)"/>
      <path d="${T.vidros.join(' ')}" fill="url(#${u}vd)" opacity=".8"/>
      <path d="M306 30 L334 30 L286 82 L262 82 Z M346 30 L356 30 L312 82 L304 82 Z M392 30 L420 30 L386 80 L362 80 Z" fill="#fff" opacity=".08"/>
      <rect x="204.4" y="59.8" width="66" height="8" fill="${c2}" transform="rotate(-28.7 237.4 63.8)"/>
      <rect x="355" y="41.5" width="51" height="25" rx="2.2" fill="#f4f4f1"/><path d="M355 41.5 L360 41.5 L360 66.5 L355 66.5 Z" fill="${c2}"/>
      <text x="383" y="61.4" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-weight="800" font-style="italic" font-size="19.5" style="font-stretch:86%" fill="#121212">${E(n)}</text>
    </g>
    <path d="${T.vidros.join(' ')}" fill="none" stroke="#000" stroke-opacity=".7" stroke-width=".8"/>
    <path d="M201 79 C214 66.5 236 52.5 270 40.7 C290 37.3 308 36.5 324 36.3" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width=".8"/>
    ${vinco2('M108 96.5 C132 89 152 82 170 76')}${vinco2('M201 82 C200.5 110 201 140 204 158 C205.5 163 208 164.5 212 164.5 L404 163')}${vinco2('M335 78 L335 163.5')}${vinco2('M461 72 C454 100 432 140 405 163')}${vinco2('M522 69.5 C536 74 548 77 557 80.5')}
    <path d="M214 84 L221 71 C223.5 66.5 229 64.4 235 65 L241.5 66 C245.5 66.8 246.6 70.6 244.6 74.6 L240 84 Z" fill="${c1}"/><path d="M214 84 L221 71 C223.5 66.5 229 64.4 235 65 L241.5 66 C245.5 66.8 246.6 70.6 244.6 74.6 L240 84 Z" fill="url(#${u}lz)"/><path d="M223 69 C228 66 236 66 243 67.8" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".9"/><path d="M226 84 L230 92 L236 92 L234 84 Z" fill="${CARBONO}"/>
    <path d="M52 105 C66 102 90 98.5 108 96 C104 103 92 111 68 122 C61 119 55 112 52 105 Z" fill="url(#${u}fa)"/><path d="M52 105 C66 102 90 98.5 108 96 C104 103 92 111 68 122 C61 119 55 112 52 105 Z" fill="none" stroke="#050607" stroke-width="1"/>
    <path d="M56 107 C70 104 90 100.8 104.5 98.5 C101 102 96 105 90 108" fill="none" stroke="#f4f8fc" stroke-width="1.6" stroke-linecap="round"/><path d="M56 107 C70 104 90 100.8 104.5 98.5" fill="none" stroke="#bfe3ff" stroke-width="3.4" stroke-linecap="round" opacity=".25"/>
    <circle cx="70" cy="112" r="4.4" fill="#151a20"/><circle cx="70" cy="112" r="3" fill="url(#${u}pj)"/><circle cx="69" cy="111" r="1.1" fill="#fff" opacity=".9"/>
    <path d="M47.5 141 C62 139 84 138 98 139 C99.5 145 100.2 151 100.5 156.5 C84 158.4 64 160.4 50 162 C48 155 47.3 148 47.5 141 Z" fill="url(#${u}ml)"/><path d="M47.5 141 C62 139 84 138 98 139 C99.5 145 100.2 151 100.5 156.5 C84 158.4 64 160.4 50 162 C48 155 47.3 148 47.5 141 Z" fill="none" stroke="#000" stroke-opacity=".75" stroke-width="1.2"/><path d="M49 141.6 C63 139.8 84 138.8 97.5 139.7" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width=".7"/>
    <path d="M44 145 L58 142.5 L58 146.5 L44 149 Z" fill="${CARBONO}"/><rect x="50" y="163.5" width="7" height="4" rx="1" fill="#d12a2a"/>
    <path d="M519 82 L556 78.5 C559 80 560.5 85 559 91 L527 92.5 C523 89 520 86 519 82 Z" fill="#4a070c"/><path d="M523 84 L556 81 M525 87.5 L557.5 85.2 M528 90.6 L557.6 89.3" stroke="#e0222c" stroke-width="1.2"/><path d="M520 82 L556 78.6" stroke="#ff8a8f" stroke-opacity=".6" stroke-width=".7"/><rect x="556" y="150" width="5" height="4" rx="1" fill="#d12a2a"/>
    <path d="M178 166 L436 165 L436 176.5 L178 177.5 Z" fill="url(#${u}cb)"/><path d="M178 166 L436 165" stroke="#fff" stroke-opacity=".12"/>
    <rect x="410" y="158" width="19" height="11" rx="2" fill="#1b1d21"/><circle cx="419.5" cy="163.5" r="4" fill="#030303" stroke="#80868f" stroke-width="1.2"/>
    <path d="M36 170.6 L104 169 L105.5 175 L35 177 Z" fill="url(#${u}cb)"/><path d="M36 170.6 L104 169" stroke="#fff" stroke-opacity=".16"/>
    <path d="M514 168 L560 165 L562.5 176 L520 177 Z" fill="url(#${u}cb)"/><path d="M528 167.5 L528.5 177 M540 166.6 L541 177 M552 165.8 L553 176.6" stroke="#050505" stroke-width="1.1"/>
    <path d="M532 70.5 C532 62 536.5 55 544 51.5 L547.5 55 C541.5 58.8 539.6 64 539.6 71 Z" fill="#3a3e45"/><path d="M533 69 C533.4 62 537 56 543.6 52.6" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".7"/>
    <path d="M548 150.5 C556 149.6 562 146.4 564.6 141 C564 152 557 162 548 166.2 Z" fill="#0d0e10"/><rect x="557.5" y="125" width="3" height="9" rx="1" fill="#9e1b22"/>
    <path d="M518 51 L578 44.5 C580.5 44.2 581.5 46.5 580 48.5 L576 53 L522 57.5 Z" fill="url(#${u}cb)"/><path d="M519 50.6 L578.5 44.3" stroke="#fff" stroke-opacity=".25" stroke-width=".8"/>
    <path d="M566 38 L582 36.5 L582 60 L568 61.5 Z" fill="url(#${u}cb)"/><path d="M566 38 L582 36.5 L582 41 L566.4 42.6 Z" fill="${c2}"/><path d="M566 38 L582 36.5 L582 60 L568 61.5 Z" fill="none" stroke="#000" stroke-opacity=".55" stroke-width=".7"/>
    %TXT%${Pin.roda(142, 150, 40, 'raio', u)}${Pin.roda(472, 150, 40, 'raio', u)}`;
};

/* ── o protótipo, decalcado do Porsche 963 de Le Mans 2023 fotografado de perfil no Wikimedia
   Commons (alturas pelas medidas da categoria, porque a foto foi feita de cima): comprido e
   baixo, para-lamas altos que sobem até a cúpula, barbatana alta até a asa, asa no pescoço
   de cisne, entradas de ar laterais, difusor ── */
Pin.PROTOTIPO = {
  corpo: 'M24 178 L26 164 C30 156 40 152 56 147 C78 130 104 104 132 97 C152 94 172 96 188 104 L208 108 C226 94 252 74 290 65 C312 62 336 62 352 64 C366 66 376 70 384 76 L392 92 C430 94 470 92 492 92 C512 90 540 92 556 98 C572 104 598 106 620 108 L622 150 L612 178 L556.2 178 A44 44 0 1 0 491.8 178 L178.2 178 A44 44 0 1 0 113.8 178 Z',
  barbatana: 'M360 72 C400 68 450 65.5 500 63.5 L588 60 L590 68 L578 96 L400 95 C396 86 386 78 360 72 Z',
  cupula: 'M222 104 C240 88 262 74 290 68 C312 65 334 65 350 67 C358 74 364 84 366 96 C320 98 270 101 222 104 Z'
};
Pin.prototipo = function(u, c1, c2, o){
  const T = Pin.PROTOTIPO, tx1 = Dono.Org.contraste(c1), n = Pin.numero(o);
  const varre = 'M18 160 C90 162 160 166 230 160 L470 150 C500 148 540 146 626 140 L626 162 C540 166 500 168 470 168 L230 176 C160 180 90 180 18 180 Z';
  const livre = `<path d="${T.barbatana}" fill="${c2}"/><path d="${varre}" fill="${c2}"/>
    <path d="M18 160 C90 162 160 166 230 160 L470 150 C500 148 540 146 626 140" fill="none" stroke="${tx1}" stroke-width="1.6" opacity=".9"/>`;
  const luz = `<rect x="0" y="0" width="640" height="220" fill="url(#${u}st)"/>
    <rect x="0" y="0" width="640" height="220" fill="url(#${u}a1)"/><rect x="0" y="0" width="640" height="220" fill="url(#${u}a2)"/>
    <path d="M57 147.5 C79 130.5 105 104.6 132 97.6 C152 94.6 172 96.6 187.6 104.6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.1"/>
    <path d="${T.barbatana}" fill="url(#${u}fb)"/>
    <path d="M362 72.6 C400 68.6 450 66.1 500 64.1 L587 60.6" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>
    <path d="M393 92.6 C430 94.6 470 92.6 492 92.6 C512 90.6 540 92.6 556 98.6 C572 104.6 598 106.6 619 108.6" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
    <path d="M178 176 A40 40 0 1 0 114 176 M556 176 A40 40 0 1 0 492 176" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1"/>`;
  return `<defs>
      <radialGradient id="${u}st" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(330 128) scale(250 8)"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset=".6" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}a1" gradientUnits="userSpaceOnUse" cx="146" cy="148" r="62"><stop offset=".7" stop-color="#000" stop-opacity=".55"/><stop offset=".8" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}a2" gradientUnits="userSpaceOnUse" cx="524" cy="148" r="62"><stop offset=".7" stop-color="#000" stop-opacity=".55"/><stop offset=".8" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}po" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#16181b"/></linearGradient>
      <linearGradient id="${u}fb" gradientUnits="userSpaceOnUse" x1="0" y1="62" x2="0" y2="96"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
    </defs>
    ${sombra(u, 322, 306)}<ellipse cx="146" cy="190.5" rx="34" ry="3.2" fill="#000" opacity=".55"/><ellipse cx="524" cy="190.5" rx="34" ry="3.2" fill="#000" opacity=".55"/>
    <path d="M178.2 178 A44 44 0 1 0 113.8 178 Z M556.2 178 A44 44 0 1 0 491.8 178 Z" fill="url(#${u}po)"/>
    <path d="M590 106 C594 90 598 78 606 67 L610.5 69 C604 79 600 91 598.5 107 Z" fill="#3a3e45"/>
    ${tinta(u, c1, livre, luz)}
    <path d="${T.cupula}" fill="url(#${u}vd)"/><g clip-path="url(#${u}cv)"><path d="M292 60 L316 60 L272 108 L250 108 Z M326 60 L334 60 L294 108 L286 108 Z" fill="#fff" opacity=".09"/><circle cx="318" cy="84" r="9" fill="#d9dbde" opacity=".55"/><path d="M310 83 C312 78 324 78 327 83 L327 86 L310 86 Z" fill="#06080a" opacity=".7"/></g>
    <path d="${T.cupula}" fill="none" stroke="#000" stroke-opacity=".6" stroke-width=".9"/><path d="M226 101.5 C244 86 264 73 290 67.4 C312 64.6 334 64.6 349 66.4" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".9"/>
    <path d="M400 95.6 L578 96.6" stroke="#000" stroke-opacity=".5" stroke-width="1.4"/>
    ${vinco('M360 72 C386 78 396 86 400 95')}${vinco('M208 108 L216 172')}${vinco('M404 96 L410 166')}${vinco('M216 110 C240 107 300 104 368 100 L372 150')}
    <path d="M190 112 L214 112 L224 152 L194 164 Z" fill="#050607"/><path d="M193 119 L211 119 M196 129 L214 129 M199 139 L217 139 M202 149 L219 149" stroke="#24272c" stroke-width="1.2"/>
    <path d="M462 116 L484 114 L486 150 L466 152 Z" fill="#050607"/><path d="M463 118 L483 116" stroke="#fff" stroke-opacity=".15"/>
    <path d="${Array.from({ length: 9 }, (_, i) => { const x = 128 + i * 5.2; return `M${x.toFixed(1)} ${(99.6 - i * .35).toFixed(1)} l2.4 -1.8`; }).join(' ')}" stroke="#000" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M198 98 L212 94 L215 100 L201 103 Z" fill="${CARBONO}"/>
    <path d="M60 143 C72 133 86 121 104 110 L109 113 C92 124 78 136 66 147 Z" fill="#07090c"/><path d="M64 142 C76 132 89 121 105 111.6" fill="none" stroke="#eef3f8" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="424" y="118" width="34" height="23" rx="2" fill="#f5f5f2"/><text x="441" y="135.5" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-weight="800" font-size="17" style="font-stretch:88%" fill="#121212">${E(n)}</text>
    <path d="M178 170 L492 168 L492 181 L178 183 Z" fill="url(#${u}cb)"/><path d="M178 170 L492 168" stroke="#fff" stroke-opacity=".12"/>
    <path d="M12 180 L112 178 L113.5 184 L12 186.5 Z" fill="url(#${u}cb)"/><path d="M12 180 L112 178" stroke="#fff" stroke-opacity=".16"/>
    <path d="M556 177 L620 170 L624 184 L562 186 Z" fill="url(#${u}cb)"/><path d="M572 175.6 L573 186 M586 174 L587 185.6 M600 172.6 L601 185.2 M612 171.4 L613 184.8" stroke="#050505" stroke-width="1.2"/>
    <path d="M616 110 L622 110.6 L622 124 L616 123.4 Z" fill="#c4141d"/><path d="M590 104.6 L620 107.4" stroke="#ff4a52" stroke-width="1.2" opacity=".8"/>
    <path d="M572 58 C590 55 610 55 626 57 L624 66 C608 64 590 64 574 66 Z" fill="url(#${u}cb)"/><path d="M573 58.4 C590 55.4 610 55.4 625 57.4" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".8"/>
    <path d="M602 52 L626 50 L628 124 L606 128 Z" fill="${c2}"/><path d="M602 52 L626 50 L628 124 L606 128 Z" fill="url(#${u}lz)"/><path d="M602 52 L626 50 L628 124 L606 128 Z" fill="none" stroke="#000" stroke-opacity=".4" stroke-width=".8"/>
    %TXT%${Pin.roda(146, 148, 42, 'lmh', u)}${Pin.roda(524, 148, 42, 'lmh', u)}`;
};
/* a máscara de cada carro (as formas que recebem tinta) e a faixa de altura da luz */
const MASCARA = {
  formula: Pin.FORMULA.tinta,
  antigo: ['M38 128 C38 116 48 110 70 108 C150 102 240 96 300 94 L330 94 C350 94 360 92 372 90 C400 88 420 90 440 96 C500 104 560 112 602 120 C590 130 560 140 520 146 C420 152 300 154 200 152 C120 150 60 146 44 140 C40 136 38 132 38 128 Z'],
  turismo: [Pin.TURISMO.corpo],
  prototipo: [Pin.PROTOTIPO.barbatana, Pin.PROTOTIPO.corpo]
};
const VIDROS = {
  turismo: Pin.TURISMO.vidros,
  prototipo: [Pin.PROTOTIPO.cupula]
};
const ALTURA = { formula: [62, 184], antigo: [70, 156], turismo: [22, 176], prototipo: [60, 184] };
/* o turismo é desenhado na escala da foto (330 de entre-eixos) e centrado no quadro */
const DESLOC = { turismo: 13 };

/* compõe um nome de marca dentro de um retângulo, sem distorcer: o tamanho sai da largura e da altura */
Pin.texto = function(txt, x, y, w, h, cor){
  let t = String(txt || '').toUpperCase();
  const altura = h * .8, largura = v => w / (Math.max(1, v.length) * .5);
  /* um nome largo demais para o espaço vira a primeira palavra; se nem ela couber, a sigla
     (a altura do espaço limita todos os nomes por igual e não muda nada) */
  const minimo = Math.min(altura, 5.5);
  if(largura(t) < minimo){ const p1 = t.split(/\s+/)[0]; t = largura(p1) >= minimo ? p1 : String(Dono.Org.sigla(txt) || p1.slice(0, 4)).toUpperCase(); }
  const fs = Math.max(3.5, Math.min(altura, largura(t)));
  return `<text x="${x + w / 2}" y="${y + h / 2 + fs * .35}" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-weight="800" font-size="${fs.toFixed(1)}" style="font-stretch:72%" fill="${cor}">${E(t)}</text>`;
};
Pin.svg = function(o){
  const tipo = o.tipo || 'formula';
  const c1 = (o.cores && o.cores.p) || '#0a3d91', c2 = (o.cores && o.cores.s) || '#f0c12e';
  const ano = o.ano || 2026;
  const desenho = Pin.tipoDesenho(tipo, ano);
  const lugar = Pin.LUGAR[desenho];
  const u = 'pz' + (++SEQ) + '-';
  /* a cor do texto segue a tinta que está embaixo de cada espaço */
  const tx = { c1: Dono.Org.contraste(c1), c2: Dono.Org.contraste(c2), esc: '#f2f2f2' };
  const ocup = {};
  (o.contratos || []).forEach(c => { if(lugar[c.espaco]) ocup[c.espaco] = c; });
  const gira = (k, svg) => { const [x, y, w, h, , ang] = lugar[k]; return ang ? `<g transform="rotate(${ang} ${x + w / 2} ${y + h / 2})">${svg}</g>` : svg; };
  const em = k => { const [x, y, w, h, chao] = lugar[k]; return [x, y, w, h, tx[chao] || tx.c1]; };
  const nomeOrg = o.nome && lugar.principal && !ocup.principal ? (([x, y, w, h, cor]) => Pin.texto(o.nome, x, y, w, h, cor))(em('principal')) : '';
  /* a tinta que está embaixo do espaço decide como a logo entra */
  const tintaDe = { c1, c2, esc: CARBONO };
  const marcas = Object.keys(ocup).map(k => {
    const [x, y, w, h, cor] = em(k), id = window.Marcas && (ocup[k].id && Marcas.tem(ocup[k].id) ? ocup[k].id : Marcas.idDe(ocup[k].nome));
    if(!id || !Marcas.temNoAno(id, Marcas.ano())) return gira(k, Pin.texto(ocup[k].nome, x + 2, y, w - 4, h, cor));
    const [lx, ly, lw, lh] = (Pin.LOGO[desenho] || {})[k] || [x, y, w, h];
    return gira(k, Marcas.svg(id, lx, ly, lw, lh, tintaDe[lugar[k][4]] || c1, u, ocup[k].nome));
  }).join('');
  const vagas = o.mostrarVagas ? Object.keys(lugar).filter(k => !ocup[k] && Pin.espacosDoCarro(tipo, ano).indexOf(k) >= 0).map(k => { const [x, y, w, h] = lugar[k]; return gira(k, `<rect class="esp livre" x="${x}" y="${y}" width="${w}" height="${h}"/>`); }).join('') : '';
  const [topo, base] = ALTURA[desenho];
  const desenhar = Pin[desenho];
  return `<svg viewBox="0 0 640 220" role="img" data-i18n-ignore aria-label="${E(o.rotulo || 'Pintura do carro')}"><title>${E(o.rotulo || 'Pintura do carro')}</title>
    ${window.Marcas ? `<defs>${Marcas.filtros(u)}</defs>` : ''}${Pin.defs(u, topo, base, MASCARA[desenho].map(d => `<path d="${d}"/>`).join(''), (VIDROS[desenho] || []).map(d => `<path d="${d}"/>`).join(''))}
    <g${DESLOC[desenho] ? ` transform="translate(${DESLOC[desenho]} 0)"` : ''}>${desenhar(u, c1, c2, { ano, sk: o.sk, nome: o.nome, numero: o.numero }).replace('%TXT%', () => nomeOrg + marcas)}${vagas}</g></svg>`;
};
/* a pintura de uma divisão, com os contratos ativos dela */
Pin.daDivisao = function(div, mostrarVagas){
  const p = Dono.p;
  const contratos = Dono.Patro.ativos(div).map(c => { const m = Dono.Patro.marca(c.marca); return { espaco: c.espaco, nome: m.nome, id: window.Marcas ? Marcas.daMarca(m) : null }; });
  return Pin.svg({ tipo: Pin.tipoDe(div), sk: div.sk, cores: p.org.cores, nome: p.org.comercial, ano: p.ano, contratos, mostrarVagas, rotulo: 'Pintura do carro da ' + div.nome });
};

})();
