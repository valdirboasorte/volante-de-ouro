/* Corrida 3D: a imagem viva do painel do carro em foco. Uma tela de 512 x 512 dividida em pedaços (VIVO, em volantes.js):
   a tela (cristal líquido ou a de hoje), o conta-giros de ponteiro, um segundo relógio e dois pequenos. */
import * as THREE from 'three';
import { leve } from '../ceu.js';
import { VIVO } from './volantes.js';
const PI = Math.PI, lim = (x, a, b) => Math.max(a, Math.min(b, x)), F = 'Archivo, Arial, sans-serif';
/* algarismos de cristal líquido: sete traços, com os apagados quase invisíveis */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', N: 'egc', R: 'eg', P: 'abefg', ' ': '' };
function sete(g, t, x, y, h, cor, apag){ const w = h * .52, e = h * .115, p = h * .17; for(const c of String(t)){ if(c === '.' || c === ':'){ g.fillStyle = cor; if(c === ':'){ g.fillRect(x - p * .35, y + h * .28, e, e); g.fillRect(x - p * .35, y + h * .62, e, e); x += e * 1.2; } else { g.fillRect(x - p * .55, y + h - e, e, e); x += e * .4; } continue; } const s = SEG[c] != null ? SEG[c] : '';
    const H = (yy, k) => { g.fillStyle = s.includes(k) ? cor : apag; g.beginPath(); g.moveTo(x + e * .35, yy); g.lineTo(x + e * .9, yy - e / 2); g.lineTo(x + w - e * .9, yy - e / 2); g.lineTo(x + w - e * .35, yy); g.lineTo(x + w - e * .9, yy + e / 2); g.lineTo(x + e * .9, yy + e / 2); g.fill(); }, V = (xx, a, b, k) => { g.fillStyle = s.includes(k) ? cor : apag; g.beginPath(); g.moveTo(xx, a + e * .2); g.lineTo(xx + e / 2, a + e * .75); g.lineTo(xx + e / 2, b - e * .75); g.lineTo(xx, b - e * .2); g.lineTo(xx - e / 2, b - e * .75); g.lineTo(xx - e / 2, a + e * .75); g.fill(); };
    const y0 = y + e / 2, y1 = y + h / 2, y2 = y + h - e / 2, xa = x + e / 2, xb = x + w - e / 2; H(y0, 'a'); H(y1, 'g'); H(y2, 'd'); V(xa, y0, y1, 'f'); V(xb, y0, y1, 'b'); V(xa, y1, y2, 'e'); V(xb, y1, y2, 'c'); x += w + p; } return x; }
const larg7 = (t, h) => { let x = 0; for(const c of String(t)) x += c === '.' ? h * .115 * .4 : c === ':' ? h * .115 * 1.2 : h * .69; return x - h * .17; };

/* os rótulos do painel na língua da página */
const LINGUA = { en: { VOLTA: 'LAP', COMB: 'FUEL', PNEU: 'TYRE' }, es: { VOLTA: 'VUELTA', PNEU: 'NEUM' } }; LINGUA.ja = LINGUA.en;
const rotulo = t => (LINGUA[globalThis.VDO_I18N && globalThis.VDO_I18N.language] || {})[t] || t;
export class PainelVivo {
  constructor(){ const c = this.cv = document.createElement('canvas'); c.width = c.height = 512; this.g = c.getContext('2d'); const t = this.tex = leve(new THREE.CanvasTexture(c), true); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; this.desenha({ tipo: 'hoje', m: 'N', v: 0, p: '', n: '' }); }
  /* o: { tipo, m marcha, v km/h, p posição, n volta, e e er (energia ou combustível), giro 0..1, max giro máximo (rpm), comb 0..1, turbo bar ou null } */
  desenha(o){
    const gi = Math.round((o.giro || 0) * 160), k = [o.tipo, o.m, o.v, o.p, o.n, o.e, gi, o.comb != null ? Math.round(o.comb * 40) : '', o.turbo != null ? Math.round(o.turbo * 20) : ''].join('|'); if(k === this.k) return false; this.k = k; const t = o.tipo || 'hoje'; if(t === 'hoje') this.hoje(o); else if(t === 'ponteiros' || t === 'tag') this.ponteiros(o, t); else this.lcd(o, t === 'telinha'); this.tex.needsUpdate = true; return true;
  }
  hoje(o){
    const g = this.g; g.save(); g.scale(2, 2); g.fillStyle = '#05070a'; g.fillRect(0, 0, 256, 148); g.fillStyle = '#121a22'; g.fillRect(4, 4, 78, 66); g.fillRect(4, 76, 78, 66); g.fillRect(174, 4, 78, 66); g.fillRect(174, 76, 78, 66); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 112px ' + F; g.fillStyle = '#ffffff'; g.fillText(o.m, 128, 82);
    const cx = (x, y, r, t, cor) => { g.font = '600 15px ' + F; g.fillStyle = '#7f94a8'; g.fillText(r, x, y - 20); g.font = '800 30px ' + F; g.fillStyle = cor; g.fillText(t, x, y + 8); }; cx(43, 38, 'KM/H', String(o.v), '#7dff9a'); cx(43, 110, 'POS', o.p, '#ffd84a'); cx(213, 38, rotulo('VOLTA'), o.n, '#ffffff'); cx(213, 110, rotulo(o.er || 'BAT'), o.e != null ? String(o.e) : '--', '#58c8ff'); g.restore();
  }
  /* cristal líquido: no painel (1987 a 95) ou na telinha do volante (1996 a 2001) */
  lcd(o, volante){
    const g = this.g, on = '#141a12', ap = 'rgba(20,26,18,.07)', W = 512, H = 296; const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, volante ? '#a9b59a' : '#98a588'); f.addColorStop(1, volante ? '#93a083' : '#84916f'); g.fillStyle = f; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic'; const max = Math.ceil((o.max || 13000) / 1000), N = 44, k = Math.round(N * lim(o.giro || 0, 0, 1)), rot = (t, x, y, a = 'left', px = 19) => { g.font = '700 ' + px + 'px ' + F; g.textAlign = a; g.fillStyle = on; g.fillText(t, x, y); };
    /* giro em barras que crescem */
    for(let i = 0; i < N; i++){ const h = 26 + 40 * Math.pow(i / N, 1.4), x = 18 + i * 10.9; g.fillStyle = i < k ? on : ap; g.fillRect(x, 84 - h, 8.3, h); } for(let i = 2; i <= max; i += 2) rot(String(i), 18 + N * 10.9 * i / max - 4, 103, 'center', 16);
    if(volante){ sete(g, o.m, 214, 122, 146, on, ap); const v = String(o.v).padStart(3, ' '); sete(g, v, 28, 134, 60, on, ap); rot('km/h', 28, 220); sete(g, String(o.n).padStart(2, ' '), 396, 134, 60, on, ap); rot('LAP', 396, 220); if(o.comb != null) rot('FUEL', 28, 276); if(o.comb != null) for(let i = 0; i < 9; i++){ g.fillStyle = i < Math.round(o.comb * 9) ? on : ap; g.fillRect(90 + i * 11, 260, 8, 18); } if(o.p) rot(o.p, 484, 278, 'right', 26); }
    else { const v = String(o.v).padStart(3, ' '); sete(g, v, 28, 128, 92, on, ap); rot('km/h', 218, 220); sete(g, o.m, 300, 128, 92, on, ap); rot('GEAR', 298, 248, 'left', 17); sete(g, String(o.n).padStart(2, ' '), 398, 128, 62, on, ap); rot('LAP', 398, 216, 'left', 17); if(o.comb != null) rot('FUEL', 28, 270); else if(o.p) rot(o.p, 28, 274, 'left', 30); if(o.comb != null) for(let i = 0; i < 16; i++){ g.fillStyle = i < Math.round(o.comb * 16) ? on : ap; g.fillRect(90 + i * 11.5, 254, 9, 19); } if(o.turbo != null){ rot('BAR', 484, 272, 'right', 17); sete(g, o.turbo.toFixed(1), 372, 234, 40, on, ap); } }
  }
  ponteiros(o, t){
    const g = this.g, [x, y, w] = VIVO.giro, tag = t === 'tag', max = Math.ceil((o.max || 11000) / 1000) + 1, cor = tag ? '#f0c53a' : '#f2f1ea';
    this.dial(x + w / 2, y + w / 2, 104, { max, de: 0, val: (o.giro || 0) * (o.max || 11000) / 1000, passo: max > 12 ? 2 : 1, cor, titulo: 'RPM', sub: 'x 1000', verm: (o.max || 11000) / 1000 - .4, fraco: tag }); const [x2, y2] = VIVO.rel; if(o.turbo != null) this.dial(x2 + w / 2, y2 + w / 2, 104, { max: 4, de: 0, val: o.turbo, passo: 1, cor: tag ? '#a8e04a' : cor, titulo: 'BAR', sub: 'BOOST' }); else this.dial(x2 + w / 2, y2 + w / 2, 104, { max: 10, de: 0, val: 6.4, passo: 2, cor, titulo: 'BAR', sub: 'OIL' });
    const pq = (q, d) => { const [a, b, l, h] = VIVO[q]; this.dial(a + l / 2, b + h / 2, 37.5, d); }; pq('pqA', { max: 130, de: 30, val: 86, passo: 50, meio: 2, cor, titulo: 'H2O' }); pq('pqB', o.comb != null ? { max: 1, de: 0, val: o.comb, passo: .5, cor, titulo: 'FUEL', txt: ['E', '½', 'F'] } : { max: 10, de: 0, val: 6.1, passo: 5, cor, titulo: 'OIL' });
    if(tag){ g.fillStyle = '#7e8a70'; g.fillRect(0, 0, 512, 150); const on = '#161c13', ap = 'rgba(20,26,18,.08)'; sete(g, String(o.n || 0).padStart(2, ' '), 26, 30, 92, on, ap); sete(g, o.comb != null ? String(Math.round(o.comb * 220)).padStart(3, ' ') : '220', 262, 30, 92, on, ap); }
  }
  /* relógio de ponteiro num círculo de raio R */
  dial(cx, cy, R, d){
    const g = this.g, an = v => (135 + 270 * lim((v - d.de) / (d.max - d.de), -.02, 1.02)) * PI / 180, p = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r], gr = R > 60; g.save(); g.beginPath(); g.arc(cx, cy, R + 1, 0, 7); g.clip(); const f = g.createRadialGradient(cx - R * .3, cy - R * .4, R * .1, cx, cy, R * 1.05); f.addColorStop(0, '#17181b'); f.addColorStop(1, '#0a0b0c'); g.fillStyle = f; g.fillRect(cx - R - 1, cy - R - 1, 2 * R + 2, 2 * R + 2);
    const n = Math.round((d.max - d.de) / d.passo), m = gr ? 5 : 2; if(d.verm != null){ g.strokeStyle = '#d3261c'; g.lineWidth = R * .07; g.beginPath(); g.arc(cx, cy, R * .90, an(d.verm), an(d.max)); g.stroke(); }
    for(let i = 0; i <= n * m; i++){ const v = d.de + (d.max - d.de) * i / (n * m), a = an(v), M = i % m === 0; g.strokeStyle = d.cor; g.lineWidth = R * (M ? .030 : .014); g.beginPath(); g.moveTo(...p(a, R * (M ? .80 : .86))); g.lineTo(...p(a, R * .94)); g.stroke(); if(M){ g.fillStyle = d.cor; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + R * (gr ? (n > 9 ? .155 : .185) : .26) + 'px ' + F; const t = d.txt ? d.txt[i / m] : String(Math.round(v)); g.fillText(t, ...p(a, R * (gr ? .64 : .54))); } }
    g.fillStyle = d.cor; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + R * (gr ? .13 : .22) + 'px ' + F; g.fillText(d.titulo, cx, cy + R * (gr ? .36 : .62)); if(d.sub){ g.font = '600 ' + R * .085 + 'px ' + F; g.fillText(d.sub, cx, cy + R * .50); }
    const a = an(d.val); g.strokeStyle = '#f2541c'; g.lineCap = 'round'; g.lineWidth = R * (gr ? .036 : .07); g.beginPath(); g.moveTo(...p(a + PI, R * .16)); g.lineTo(...p(a, R * .82)); g.stroke(); g.fillStyle = '#050506'; g.beginPath(); g.arc(cx, cy, R * (gr ? .11 : .16), 0, 7); g.fill(); g.restore();
  }
  fim(){ this.tex.dispose(); }
}
