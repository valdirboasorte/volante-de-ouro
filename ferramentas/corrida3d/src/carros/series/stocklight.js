/* Stock Light (Stock Series de 2022 a 2024): o Chevrolet Cruze do chassi JL G-12, de 2022 a 2026. Lataria e adesivos obrigatórios medidos no Anexo Técnico da CBA de 2026
   (ferramentas/carros3d/stock.py, LIGHT). Até 2021 a categoria tinha uma carenagem própria, sem desenho livre, e fica o carro comum. Não há foto livre das equipes: cada uma corre
   com as próprias cores em desenhos comuns, e carros da mesma equipe variam pelo número. d = metros atrás do eixo dianteiro, z = altura. O número é sempre o que a corrida deu. */
export const SERIE = { estilos: ['stock-light'], anos: [2022, 2026] };
const P = '#101114', B = '#f2f2ef', NEON = '#e6ee2c', VD = '#101216';
const FICHA = { malha: 'stock-light', acaba: comum, nv: [2.160, 1.032], pb: [.77, .35], vt: [2.945, .36], fx: [.955, .52], pa: [3.63, 1.155], as: 3.62, hc: -.30, porta: [[.62, .10], [.60, .50], [.64, .745], [1.94, .835], [1.955, .50], [1.93, .10]] };
export const ficha = id => id === 'stock-light' ? FICHA : null;
const claro = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150; };
/* pilha de adesivos: [texto, fundo, letra] de cima para baixo */
const pilha = (p, d, z, w, h, L) => L.forEach(([t, c, k, o], i) => t && p.caixa('lado', d, z - i * h, w, h - .006, { cor: c, r: .003 }).texto(t, 'lado', d, z - i * h, Math.min(w * .86, .030 * t.length), Object.assign({ cor: k, peso: 800 }, o)));
function comum(p){
  const f = p.f, [d, z] = f.nv, n = String(p.num ?? ''), q = (p.d.pil || '').trim(), sobre = (q.split(' ').slice(1).join(' ') || q).toUpperCase(), ano = +p.d.ano || 2026, l3 = n.length > 2 ? .20 : 0;
  /* número amarelo: vidro de trás da porta, para-brisa (com o nome) e vidro de trás */
  p.caixa('lado', d, z, .30, .26, { cor: VD, r: .012 }).texto(n, 'lado', d, z, l3 || Math.min(.18, .098 * n.length), { cor: NEON, peso: 800, h: .150 });
  const vid = (x, y, so) => p.caixa('topo', x, y, .44, .36, { cor: VD, r: 0, so }).texto(n, 'topo', x + (so === 'D' ? .045 : 0), y, l3 ? .28 : Math.min(.24, .13 * n.length), { cor: NEON, peso: 800, h: .150, ler: so === 'E' ? 'tras' : 'frente' });
  vid(f.pb[0], -f.pb[1], 'D'); if(sobre) p.texto(sobre.slice(0, 14), 'topo', f.pb[0] - .095, -f.pb[1], Math.min(.32, .036 * sobre.length + .04), { h: .046, cor: NEON, peso: 700 }); vid(f.vt[0], f.vt[1], 'E');
  /* testeira com o nome da categoria: Stock Series de 2022 a 2024, Stock Light desde 2025 */
  p.pol('topo', '#0d0e10', [[.865, 0], [.875, .35], [.905, .64], [1.045, .64], [1.03, .35], [1.02, 0]]).texto('STOCK', 'topo', .945, -.215, .40, { cor: B, peso: 900, it: 1, h: .070 }).texto(ano < 2025 ? 'SERIES' : 'Light', 'topo', .945, .20, ano < 2025 ? .38 : .30, { cor: B, peso: 400, it: 1, h: .066 });
  /* adesivos obrigatórios, nos lugares do anexo */
  pilha(p, .530, .640, .125, .052, [['blau', '#1b4f9c', B], ['BRB', B, '#1f6fc4'], ['Claro', '#d8202c', B]]); pilha(p, .520, .400, .115, .050, [['AXALTA', B, '#c8202b'], ['SKF', B, '#1f5fc0']]);
  pilha(p, 2.285, .490, .140, .052, [['FREMAX', '#1b1c20', '#f0d22a'], ['FRAS-LE', B, '#c8202b'], ['VIEMAR', '#1b1c20', B]]);
  p.caixa('lado', -.545, .335, .170, .056, { cor: '#f2cf1a', r: .003 }).texto('PIRELLI', 'lado', -.545, .335, .145, { cor: '#c8161f', peso: 800 }).caixa('lado', 3.300, .770, .170, .056, { cor: '#f2cf1a', r: .003 }).texto('PIRELLI', 'lado', 3.300, .770, .145, { cor: '#c8161f', peso: 800 });
  p.texto('CRUZE', 'topo', -.545, 0, .34, { cor: p.bico || '#2b2d31', peso: 700, h: .050, larg: 'expanded' });
  p.pol('lado', 'rgba(8,8,10,.60)', f.porta, { linha: .0045, aberto: 1 }).pol('lado', 'rgba(255,255,255,.12)', f.porta.map(q => [q[0] + .004, q[1] - .001]), { linha: .0025, aberto: 1 });
}
/* desenhos comuns: x base, y segunda cor, w filete */
const DES = [
  /* os blocos inclinados do carro de apresentação da categoria */
  (p, x, y, w) => p.lado(w, [[.95, .765], [1.55, .765], [1.60, .70], [1.45, .62], [1.10, .60], [.75, .51], [.98, .60]]).lado(y, [[.72, .52], [1.50, .52], [1.50, .42], [1.05, .12], [.34, .12], [.66, .32]]).lado(y, [[1.90, .66], [2.45, .66], [2.78, .86], [2.70, .95], [2.10, .95]]).lado(w, [[1.60, .66], [1.90, .66], [2.10, .95], [1.92, .90], [1.66, .76]]).lado(w, [[1.35, .16], [1.75, .16], [2.18, .42], [1.72, .42]]).topo(w, [[-.55, .05], [.05, .30], [.05, .52], [-.55, .30]], { so: 'E' }).topo(y, [[-.45, -.10], [.15, -.36], [.15, -.60], [-.45, -.34]], { so: 'D' }).topo(y, [[2.4, .10], [3.4, .30], [3.4, .60], [2.4, .42]]),
  /* onda que sobe para trás */
  (p, x, y, w) => p.lado(y, [[-1, 0], [.5, 0], [1.3, .30], [2.2, .46], [3.0, .78], [4, .98], [4, 0]]).lado(w, [[.5, 0], [.62, 0], [1.34, .255], [2.24, .415], [3.04, .735], [4, .935], [4, .98], [3.0, .78], [2.2, .46], [1.3, .30]]).topo(y, [[-1, 0], [.35, 0], [.35, .24], [-1, .16]]).topo(w, [[-1, .16], [.35, .24], [.35, .275], [-1, .195]]).topo(y, [[1, 0], [4, 0], [4, .26], [1, .22]]).tras(y, [[-1, 0], [1, 0], [1, .62], [-1, .62]]),
  /* traseira inteira de outra cor, com corte inclinado */
  (p, x, y, w) => p.lado(y, [[1.55, 0], [4, 0], [4, 1.4], [2.35, 1.4]]).lado(w, [[1.43, 0], [1.55, 0], [2.35, 1.4], [2.23, 1.4]]).topo(y, [[2.10, 0], [4, 0], [4, 1.1], [2.02, 1.1]]).topo(w, [[-1, .34], [.35, .50], [.35, .575], [-1, .40]]).tras(y, [[-1, 0], [1, 0], [1, 1.2], [-1, 1.2]]),
  /* dois tons: teto e capô de uma cor, laterais de outra */
  (p, x, y, w) => p.lado(y, [[-1, .55], [.1, .70], [2.0, .80], [4, .90], [4, 1.5], [-1, 1.5]]).lado(w, [[-1, .52], [.1, .67], [2.0, .77], [4, .87], [4, .90], [2.0, .80], [.1, .70], [-1, .55]]).lado(w, [[.38, 0], [2.42, 0], [2.42, .20], [.38, .20]]).topo(y, [[-1, 0], [4, 0], [4, 1.1], [-1, 1.1]]).tras(y, [[-1, .80], [1, .80], [1, 1.2], [-1, 1.2]])
];
const nome = s => String(s || '').split(/\s*\/\s*/)[0].replace(/\bteam\b|racing team|motorsports?|\bracing\b|competi[çc][õo]es|\bsports?\b/gi, '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 12) || String(s || '').toUpperCase().slice(0, 12);
const semente = s => { let h = 7; for(const c of String(s)) h = h * 31 + c.charCodeAt(0) >>> 0; return h; };
const pinta = (cs, k, t) => ({ c: [cs[0], cs[1], cs[2]], aro: '#26282c', f(p){
  const [x, y, w] = cs, m = p.d.marcas || [], tc = claro(x) ? P : B, meio = k === 2 ? [1.12, .60] : k === 0 ? [1.60, .26] : [1.42, .60], l = Math.min(k === 0 ? .62 : .78, .095 * t.length + .06), borda = [claro(tc) ? 'rgba(12,12,14,.55)' : 'rgba(255,255,255,.7)', .008];
  p.base(x); DES[k](p, x, y, w); const cap = k === 1 || k === 3 ? (claro(y) ? P : B) : tc; if(m[0]) p.logo(m[0], 'lado', ...meio, .60).logo(m[0], 'topo', p.f.hc, 0, .58); else if(t) p.texto(t, 'lado', ...meio, l, { cor: tc, peso: 900, borda }).texto(t, 'topo', p.f.hc, 0, Math.min(k === 1 ? .40 : .60, l), { cor: cap, peso: 900, borda }); if(m[1]) p.logo(m[1], 'lado', 2.85, .82, .34);
  p.pol('asa', y, [[2.9, -1.1], [4, -1.1], [4, 1.1], [2.9, 1.1]]).pol('plA', y, [[2.9, .8], [4, .8], [4, 1.6], [2.9, 1.6]]); if(t) p.texto(t, 'asa', p.f.as, 0, Math.min(.60, .09 * t.length), { cor: claro(y) ? P : B, peso: 900, ler: 'tras' }); p.bico = claro(k === 1 || k === 3 ? y : x) ? '#2b2d31' : '#d9dbde'; } });
export function daGaragem(c, ano){
  const [a, b, d] = Array.isArray(c.cc) ? c.cc : [c.cor || '#c8161f', B, P], eq = c.eq && c.eq !== '-' && c.eq !== '?' ? c.eq : '', n = +c.num || semente(c.nome), t = eq ? nome(eq) : '';
  const k = (semente(eq || c.nome) + n) % 4, cs = [a, b || B, d && d !== b ? d : claro(a) ? P : B]; if(cs[0] === cs[1]) cs[1] = claro(cs[0]) ? P : B;
  return { ficha: 'stock-light', librea: pinta(n % 3 === 1 ? [cs[1], cs[0], cs[2]] : cs, k, t) };
}
