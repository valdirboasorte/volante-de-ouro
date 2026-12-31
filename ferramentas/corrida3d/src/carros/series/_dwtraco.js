/* Ferramentas de traço das pinturas do Dallara DW12 (IndyCar, 2012 a 2017) e os selos que todo carro leva.
   Letras das regiões: n = célula e bico, k = tampa do motor, p = lateral e corcova, v = carenagem baixa na frente da lateral, h = arco e espinha,
   b = bocas do turbo, g = parede de fora da proteção traseira, u = tampo dela (a segunda medida é y), i = parede de dentro,
   t = placas da asa traseira, d = placas da asa dianteira.
   Nos kits de 2015 a 2017 há mais: R = rampa ou cascata da asa dianteira, V = a parede de fora dela, w = rampa na frente da roda traseira, f = asinhas
   e degraus, l = alça da proteção. Em R e w (e no f da Chevrolet) a primeira medida é y: são lidas de frente. */
import { ladoP } from './_dw12.js';
export const W = '#f3f3f1', K = '#121214', P0 = '#1a1b1e', VM = '#d3202c';
const RG = { n: 'casco', k: 'capo', p: 'plP', v: 'plN', h: 'plH', b: 'plB', g: 'plG', u: 'plU', i: 'plI', t: 'plT', d: 'plD', R: 'plR', w: 'plW', f: 'plF', l: 'plL', V: 'plV' };
/* polígono visto de lado, em várias regiões */
const miudo = (pts, aberto) => { const o = [], n = pts.length; for(let i = 0; i < n; i++){ const a = pts[i], b = pts[(i + 1) % n]; if(aberto && i === n - 1){ o.push(a); break; } const k = Math.max(1, Math.min(60, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .03))); for(let j = 0; j < k; j++) o.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } return o; };
/* na lateral (p) a altura é a vista de lado: aqui ela vira medida da folha, que anda pela superfície */
export const q = (p, rs, cor, pts, op = {}) => { for(const r of rs) if(r === 'p') p.lado('plP', cor, miudo(op.s ? curva(op.linha ? pts : pts.concat([pts[0]])) : pts, !!op.linha).map(a => [a[0], (p.mapaP || ladoP)(a[0], a[1])]), Object.assign({}, op, { s: 0 })); else if(r === 'u') p.lado('plU', cor, pts.map(a => [a[0], 1.5 - a[1]]), op); else p.lado(RG[r], cor, pts, op); return p; };
export const tinta = (p, rs, cor) => p.tudo(cor, ...[...rs].map(r => RG[r]));
export const fd = (p, rs, v, pts, op) => { for(const r of rs) p.fade(RG[r], v, pts, op); return p; };
/* filetes paralelos: L = [[cor, largura, quanto sobe]…] */
export const fios = (p, rs, pts, L, op = {}) => { for(const [cor, l, dz = 0] of L) q(p, rs, cor, pts.map(a => [a[0], a[1] + dz]), Object.assign({ linha: l, s: 1, n: 7 }, op)); return p; };
/* adesivo no alto do bico, lido de frente */
export const NZ = { cima: 1, fr: 1 };
/* o que fica acima de uma linha, com a borda macia */
export const acima = (p, rs, cor, L, op) => q(p, rs, cor, [...L, [L[L.length - 1][0], 1.4], [L[0][0], 1.4]], Object.assign({ junta: 0 }, op));
export const abaixo = (p, rs, cor, L, op) => q(p, rs, cor, [...L, [L[L.length - 1][0], -.1], [L[0][0], -.1]], Object.assign({ junta: 0 }, op));
/* linha que passa pelos pontos, já quebrada em passos miúdos */
export const curva = (L, n = 8) => { const o = [], f = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for(let i = 0; i < L.length - 1; i++) for(let k = 0; k < n; k++){ const A = L[Math.max(0, i - 1)], B = L[i], C = L[i + 1], D = L[Math.min(L.length - 1, i + 2)], t = k / n; o.push([f(A[0], B[0], C[0], D[0], t), f(A[1], B[1], C[1], D[1], t)]); } o.push(L[L.length - 1]); return o; };
/* contorno das placas das asas, para filete e moldura */
export const PT = [[3.176, 1.018], [3.848, 1.006], [3.872, .985], [3.872, .830], [3.835, .770], [3.760, .716], [3.690, .665], [3.650, .610], [3.618, .545], [3.340, .605], [3.186, .626]], PD = [[-1.200, .076], [-1.200, .331], [-.900, .358], [-.868, .272], [-.840, .262], [-.468, .378], [-.455, .360], [-.455, .076]];
export const moldura = (p, r, pts, cor, l, dentro = 0) => { const cx = pts.reduce((s, a) => s + a[0], 0) / pts.length, cz = pts.reduce((s, a) => s + a[1], 0) / pts.length, k = 1 - dentro; return q(p, r, cor, pts.concat([pts[0]]).map(a => [cx + (a[0] - cx) * k, cz + (a[1] - cz) * k]), { linha: l }); };
export const noTampo = (p, d, y, f) => p.solto('plU', d, 1.5 - y, {}, (g, L) => { g.rotate((L === 'E' ? -1 : 1) * Math.PI / 2); f(g); });
/* letreiro no tampo da proteção traseira, lido por quem vem atrás */
export const tampo = (p, id, d, y, l, op = {}) => noTampo(p, d, y, g => op.t ? p._texto(g, id, l, op) : p._logo(g, id, l, op));
/* na placa e no elemento da asa dianteira, um de cada lado: s = d */
export const naFrente = (p, id, y, s, l, op = {}) => { for(const m of [-1, 1]) p.naAsa('asaD', id, m * y, s, l, op); return p; };
/* Verizon de 2012 a 2014: letras de uma cor e o Z vermelho */
const VR = [.03, .60, .93, 1];
export const verizon = (p, r, d, z, l, cor = W, op = {}) => p.logo('verizon~2014', r, d, z, l, Object.assign({ rec: VR, ext: 'p', cor }, op)).logo('verizon~2014', r, d, z, l, Object.assign({ rec: VR, ext: 'v' }, op));
export const verizonAsa = (p, nm, y, s, l, cor = W, op = {}) => p.naAsa(nm, 'verizon~2014', y, s, l, Object.assign({ rec: VR, ext: 'p', cor }, op)).naAsa(nm, 'verizon~2014', y, s, l, Object.assign({ rec: VR, ext: 'v' }, op));
/* alvo da Target */
export const alvo = (p, r, d, z, l, a = '#cc1626', b = W, op = {}) => p.solto(r, d, z, op, g => { for(const [k, c] of [[1, a], [.68, b], [.36, a]]){ g.fillStyle = c; g.beginPath(); g.arc(0, 0, l / 2 * k, 0, 7); g.fill(); } });
/* ABC Supply: letras listradas de azul e vermelho */
export const abc = (p, g, l, h, A = '#24407c', R = '#c61d2e') => { const T = c => p._texto(g, 'ABC', l, { h, cor: c, it: true, peso: 900, larg: 'expanded', f: 'slab' }), y = (y0, y1, c) => { g.save(); g.beginPath(); g.rect(-l, y0 * h, l * 2, (y1 - y0) * h); g.clip(); T(c); g.restore(); }; for(const [a, b, c] of [[-.52, -.33, A], [-.29, -.17, A], [-.13, -.02, A], [.02, .13, R], [.17, .29, R], [.33, .52, R]]) y(a, b, c); };
/* selo da categoria: IZOD até 2013, Verizon de 2014 em diante */
const serie = (p, o) => p.solto('plH', 1.728, .962, {}, g => { if(p.ano <= 2013){ g.fillStyle = '#c3202c'; g.beginPath(); g.roundRect(-.062, -.034, .124, .036, .004); g.fill(); p._texto(g, 'IZOD', .098, { h: .022, cor: W, peso: 800, dy: 0 }); } else { g.save(); g.translate(0, -.018); p._logo(g, 'verizon~2014', .105, { rec: VR, ext: 'p', cor: o.c }); p._logo(g, 'verizon~2014', .105, { rec: VR, ext: 'v' }); g.restore(); } p._linhas(g, ['INDYCAR', 'SERIES'], 0, { h: .010, e: .014, cor: o.c, peso: 800 }); });
/* o que todo carro leva. o: m = motor (C, H ou L), c = tinta dos selos no alto, sp = na lateral (falso = sem), su = no tampo, n = número da placa traseira, nb = do bico, ng = na proteção */
export function selos(p, o){
  const c = o.c || W, n = Object.assign({ cor: W, peso: 900 }, o.n);
  if(o.nt !== 0) p.numero('plT', n.d || 3.530, n.z || .862, n.h || .176, n); if(o.nb !== 0) p.numero('casco', .06, 0, .150, Object.assign({}, n, { d: 0, z: 0 }, NZ, o.nb)); if(o.ng) p.numero('plG', 3.520, .420, .120, Object.assign({}, n, o.ng));
  const ld = (o.md || 1.985), lz = o.mz || .868; if(o.m === 'C') p.logo('chevrolet~2012', 'plH', ld + .02, lz - .012, .285, { rot: o.mr != null ? o.mr : 0 }); else if(o.m === 'H') p.logo('honda', 'plH', ld, lz, .250, { cor: o.cm || c }); else if(o.m === 'L') p.texto('LOTUS', 'plH', ld - .03, lz + .005, .200, { cor: o.cm || c, f: 'serif', peso: 700 });
  serie(p, { c });
  if(o.sp !== 0) p.logo('firestone', 'plP', o.fd || 1.010, o.fz || .418, .270, { cor: o.sp || c }); if(o.su !== 0) tampo(p, 'firestone', 3.585, .755, .250, { cor: o.su || c });
  p.logo('dallara', 'casco', -.86, 0, .085, Object.assign({ cor: o.cb || c }, NZ)); p.logo(o.m === 'H' ? 'honda~1980' : 'chevrolet~2012', 'casco', -.235, 0, o.m === 'H' ? .078 : .150, Object.assign({}, NZ, o.m === 'H' ? { cor: o.cb || c } : {})); if(o.m === 'L') p.texto('LOTUS', 'casco', -.235, 0, .11, Object.assign({ cor: o.cb || c, f: 'serif', peso: 700 }, NZ));
  if(o.nome !== 0) p.texto(p.nome('i').replace('.', '. '), 'casco', 1.165, .620, .170, { cor: o.cn || c, peso: 700 });
  p.solto('plH', 1.735, .846, {}, g => { g.fillStyle = '#d3222c'; g.beginPath(); g.arc(.018, 0, .014, 0, 7); g.fill(); p._texto(g, '', 0, {}); g.fillStyle = c; g.fillRect(-.028, -.010, .014, .004); g.fillRect(-.028, .006, .014, .004); });
  for(const m of [-1, 1]) p.naAsa('asaT', 'sunoco', m * .505, .285, .085);
  return p;
}
