/* O pincel dos carros de carroceria fechada. A pintura é feita em cinco vistas, sempre em metros:
     'lado'   (d, z)  d = atrás do eixo dianteiro, z = altura; sai dos dois lados, e o texto se lê certo em cada um
     'topo'   (d, y)  capô, teto e tampa; y = distância do meio (os dois lados iguais, a não ser que se peça um só)
     'frente' e 'tras' (y, z)
   As ajudas de adesivo (logo, texto, numero, caixa, linhas, forma) são as mesmas do Pincel dos monopostos. */
import { Pincel } from './librea.js';
import { caminho } from './kit.js';
/* as peças com lugar próprio entram pelo nome: p.pol('barb', …), p.logo(id, 'ple', …) em (d, z); 'asa' em (d, y) */
const DE_CIMA = { topo: 'T', asa: 'asa', sta: 'sta' }, vistas = c => V[c] || (c in DE_CIMA ? [[c, 'E', -1, -1], [c, 'D', -1, 1]] : [[c + 'E', 'E', 1, 1], [c + 'D', 'D', -1, 1]]), deLado = c => c === 'lado' || !V[c] && !(c in DE_CIMA);
const V = { lado: [['L', 'E', 1, 1], ['R', 'D', -1, 1]], topo: [['T', 'E', -1, -1], ['T', 'D', -1, 1]], frente: [['F', 'E', 1, 1], ['F', 'D', -1, 1]], tras: [['B', 'E', -1, 1], ['B', 'D', 1, 1]] };
/* os desenhos lidos de foto vêm em letras: cada uma vale um número de 0 a 63 */
const NUM = (t, i) => { const q = t.charCodeAt(i); return q === 45 ? 62 : q === 95 ? 63 : q < 58 ? q - 48 : q < 91 ? q - 55 : q - 61; };
export class Lata extends Pincel {
  constructor(m, cv, lado, d){ super(m, cv, lado, d); this.mt = m.info.X(0); this.f = m.info.ficha; }
  /* f(g, lado) desenhando em (d, −z) ou (d, y), com o avesso já desvirado */
  /* 'cab': a lateral da cabine atrás da porta, quando o corpo a separa. Os polígonos de 'lado' pintam também nela; adesivo só com o nome dela.
     'fun': degraus e bocas no meio do carro, virados para a frente ou para trás, pintados junto com 'lado'.
     'int': a parede de dentro dos para-lamas, que olha para o meio do carro ('E' = a que olha para a esquerda); só pinta quem a chama pelo nome */
  vista(c, so, f){ if(c === 'lado') for(const k of ['cab', 'fun']) if(this.f.placas && this.f.placas['#' + k]) this.vista(k, so, f); const s = c === 'frente' || c === 'tras' ? 0 : this.mt; for(const [nm, L, a, b] of vistas(c)) if(!so || so === L) this.em(nm, g => { g.transform(a, 0, 0, b, -a * s, 0); f(g, L); }); return this; }
  base(cor, ...vs){ for(const v of vs.length ? vs : ['L', 'R', 'T', 'F', 'B', ...['cab', 'int', 'fun'].flatMap(k => this.f.placas && this.f.placas['#' + k] ? [k + 'E', k + 'D'] : [])]) this.em(v, (g, r) => { g.fillStyle = cor; g.fillRect(r.a0 - 1, r.b0 - 1, r.a1 - r.a0 + 2, r.b1 - r.b0 + 2); }); return this; }
  _traco(g, c, pts, op){ let P = pts; if(op.s) P = caminho(pts.map(p => [p[0], p[1], 0]), Math.max(16, pts.length * (op.n || 12)), !op.linha && !op.aberto); const k = c in DE_CIMA ? 1 : -1; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], k * p[1])); if(!op.linha && !op.aberto) g.closePath(); }
  /* polígono: p.pol('lado', '#c00', [[d, z]...]). op: so 'E'/'D', s = curva suave, linha = espessura do traço; cor pode ser { de: [d, z, cor], ate: [d, z, cor] } */
  pol(c, cor, pts, op = {}){
    if(Array.isArray(c)){ for(const k of c) this.pol(k, cor, pts, op); return this; } const k = c in DE_CIMA ? 1 : -1;
    return this.vista(c, op.so, g => { this._traco(g, c, pts, op); let t = cor; if(typeof cor === 'object'){ const { de, ate, meio } = cor; t = g.createLinearGradient(de[0], k * de[1], ate[0], k * ate[1]); t.addColorStop(0, de[2]); if(meio) for(const [u, q] of meio) t.addColorStop(u, q); t.addColorStop(1, ate[2]); } if(op.linha){ g.strokeStyle = t; g.lineWidth = op.linha; g.lineJoin = op.junta || 'round'; g.lineCap = op.ponta || 'butt'; g.stroke(); } else { g.fillStyle = t; g.fill(op.regra || 'nonzero'); } });
  }
  /* desenho lido das fotos (ferramentas/carros3d/foto/traca.py): 'k,a0,b1;' (pixels por metro e canto de cima) e um trecho por polígono: a letra da cor,
     o primeiro ponto (dois sinais por número) e os passos até os outros (um sinal por número). pal: { letra: cor }; letra sem cor fica de fora.
     op.esp: desenho lido de foto do outro lado (o que é de cima e de frente entra trocado de lado) */
  traco(c, txt, pal, op = {}){ const [cab, ...T] = txt.split(';'), [k, a0, b1] = cab.split(',').map(Number), s = (c in DE_CIMA ? 1 : -1) * (op.esp && c in DE_CIMA ? -1 : 1), ex = op.esp && c === 'frente' ? -1 : 1, n = NUM;
    const pinta = g => { g.lineJoin = 'round'; g.lineWidth = 1.6 / k; for(const t of T){ const cor = pal[t[0]]; if(!cor) continue; let x = n(t, 1) * 64 + n(t, 2), y = n(t, 3) * 64 + n(t, 4); g.beginPath(); g.moveTo(ex * (a0 + x / k), s * (b1 - y / k)); for(let i = 5; i < t.length; i += 2){ x += n(t, i) - 32; y += n(t, i + 1) - 32; g.lineTo(ex * (a0 + x / k), s * (b1 - y / k)); } g.closePath(); g.fillStyle = g.strokeStyle = cor; g.fill(); g.stroke(); } };
    /* op.vira: caixas [d0, d1, z0, z1] com letreiro; no lado direito, que sai espelhado, o que está dentro de cada uma é redesenhado ao contrário para se ler certo */
    return this.vista(c, op.so, (g, L) => { pinta(g); if(L === (op.ladoV || 'D') && op.vira) for(const [d0, d1, z0, z1, m = 0] of op.vira){ const u = m * (d1 - d0) / 2, S = d0 + d1; g.save(); g.beginPath(); for(const [x, y] of [[d0, z0 - u], [d1, z0 + u], [d1, z1 + u], [d0, z1 - u]]) g.lineTo(x, s * y); g.clip(); g.transform(-1, -2 * m * s, 0, 1, S, m * S * s); pinta(g); g.restore(); } }); }
  /* um número ou letreiro recortado de um desenho lido de foto ('k,larg,alt;' + polígonos em letras), levado para outro lugar do carro: larg = largura nova,
     op.alt = altura máxima; em pal, 'z' é a cor do lugar novo (o fundo que aparece dentro das letras) */
  pedaco(c, d, v, txt, pal, larg, op = {}){ const [cab, ...T] = txt.split(';'), [k, w, h] = cab.split(',').map(Number), s = Math.min(larg / w, op.alt ? op.alt / h : 9), L = [];
    for(const t of T){ let x = NUM(t, 1) * 64 + NUM(t, 2), y = NUM(t, 3) * 64 + NUM(t, 4); const P = [[x, y]]; for(let i = 5; i < t.length; i += 2) P.push([x += NUM(t, i) - 32, y += NUM(t, i + 1) - 32]); L.push([pal[t[0]], P]); }
    return this.solto(c, d, v, op, g => { g.lineJoin = 'round'; g.lineWidth = 1.2 / k * s; for(const [cor, P] of L){ if(!cor) continue; g.beginPath(); for(const q of P) g.lineTo((q[0] / k - w / 2) * s, (q[1] / k - h / 2) * s); g.closePath(); g.fillStyle = g.strokeStyle = cor; g.fill(); g.stroke(); } }); }
  lado(cor, pts, op){ return this.pol('lado', cor, pts, op); }
  topo(cor, pts, op){ return this.pol('topo', cor, pts, op); }
  frente(cor, pts, op){ return this.pol('frente', cor, pts, op); }
  tras(cor, pts, op){ return this.pol('tras', cor, pts, op); }
  /* faixa que dá a volta no carro: de d0 a d1 na altura do ombro (z = .85), inclinada inc (metros de d por metro de altura) e, em cima, puxando v por metro de y */
  volta(cor, d0, d1, op = {}){ const { inc = 0, v = 0, so } = op, z = .85, a = z => d0 + inc * (z - .85), b = z => d1 + inc * (z - .85); this.lado(cor, [[a(0), 0], [b(0), 0], [b(1.4), 1.4], [a(1.4), 1.4]], { so }); this.topo(cor, [[d0 - v * .9, 0], [d1 - v * .9, 0], [d1 + v * .1, 1], [d0 + v * .1, 1]], { so }); if(d0 < -.6) this.base(cor, 'F'); if(d1 > 3.6) this.base(cor, 'B'); return this; }
  /* recorte: f(g, lado) desenha só dentro do polígono, nas mesmas coordenadas */
  recorte(c, pts, f, op = {}){ return this.vista(c, op.so, (g, L) => { this._traco(g, c, pts, op); g.clip(); f(g, L); }); }
  _poe(c, d, v, op, f){
    if(Array.isArray(c)){ for(const k of c) this._poe(k, d, v, op, f); return this; } const R = (op.rot || 0) * Math.PI / 180, m = this.mt, faz = (nm, u, w, r, L) => this.em(nm, g => { g.translate(u, w); if(r) g.rotate(r); if(op.inc) g.transform(1, 0, -op.inc, 1, 0, 0); f(g, L); });
    if(deLado(c)){ const [e, r] = c === 'lado' ? ['L', 'R'] : [c + 'E', c + 'D']; if(op.so !== 'D') faz(e, d - m, -v, R, 'E'); if(op.so !== 'E') faz(r, m - d, -v, -R, 'D'); return this; }
    if(c in DE_CIMA){ const g0 = op.ler === 'tras' ? 90 : op.ler === 'dir' ? 0 : op.ler === 'esq' ? 180 : -90; for(const s of op.par && v ? [1, -1] : [1]) faz(DE_CIMA[c], m - d, -v * s, g0 * Math.PI / 180 + R * s, s > 0 ? 'E' : 'D'); return this; }
    const k = c === 'tras' ? -1 : 1; for(const s of op.par && d ? [1, -1] : [1]) faz(c === 'tras' ? 'B' : 'F', k * d * s, -v, R * s, s > 0 ? 'E' : 'D'); return this;
  }
  /* emendas da chapa: porta, capô, tampa, para-choques */
  emendas(l){ for(const [c, pts, op = {}] of l || []) this.pol(c, 'rgba(8,8,10,.62)', pts, Object.assign({ linha: .0042 }, op)).pol(c, 'rgba(255,255,255,.10)', pts.map(p => [p[0] + .004, p[1] - .001]), Object.assign({}, op, { linha: .0025 })); return this; }
  fim(){ if(this.f.acaba) this.f.acaba(this); this.emendas(this.f.emendas); return this; }
}
