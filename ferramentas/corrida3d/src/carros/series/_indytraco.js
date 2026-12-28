/* Ferramentas de traço das pinturas da IndyCar: regiões do Dallara, filetes, estrelas, camuflagem e os selos que todo carro leva.
   Letras das regiões: n = célula e bico, k = tampa do motor, p = lateral, a = anel e colunas do aeroscreen, h = torre do número,
   r = rampas na frente das rodas de trás, b = bocas do turbo, t = placas da asa traseira, d = placas da asa dianteira. */
export const W = '#f3f3f1', K = '#121214';
const RG = { n: 'casco', k: 'capo', p: 'pod', a: 'plA', h: 'plH', r: 'plR', b: 'plB', t: 'plT', d: 'plD' };
export const reg = l => RG[l];
/* polígono visto de lado, em várias regiões */
export const q = (p, rs, cor, pts, op) => { for(const r of rs) p.lado(RG[r], cor, pts, op); return p; };
export const fd = (p, rs, v, pts, op) => { for(const r of rs) p.fade(RG[r], v, pts, op); return p; };
/* filetes paralelos: L = [[cor, largura, quanto sobe]…] */
export const fios = (p, rs, pts, L, op = {}) => { for(const [cor, l, dz = 0] of L) q(p, rs, cor, pts.map(a => [a[0], a[1] + dz]), Object.assign({ linha: l, s: 1, n: 7 }, op)); return p; };
/* altura no bico e na tampa: f = 0 embaixo, 1 no alto */
export const B = (p, d, f) => { const F = p.F.casco, a = p.v(F.base, d), b = p.v(F.topo, d); return [d, a + (b - a) * f]; };
export const bico = (p, L) => L.map(([d, f]) => B(p, d, f));
/* faixa no alto da tampa do motor, de largura w */
export const dorso = (p, cor, w, d0 = 1.95, d1 = 3.3, w2 = w) => { const o = [], n = 9; for(let i = 0; i <= n; i++){ const d = d0 + (d1 - d0) * i / n; o.push([d, p.v(p.F.capo.topo, d) - (w + (w2 - w) * i / n)]); } return q(p, 'kn', cor, [...o, [d1, 1.3], [d0, 1.3]]); };
export const estrela = (p, rs, cor, d, z, r, g = 0) => q(p, rs, cor, Array.from({ length: 10 }, (_, i) => { const a = (i * 36 + g - 90) * Math.PI / 180, k = i % 2 ? r * .40 : r; return [d + Math.cos(a) * k, z - Math.sin(a) * k]; }), { p: .05, junta: 0 });
/* sorteio que sempre dá o mesmo desenho */
export const dado = s => () => { s = s * 16807 % 2147483647; return s / 2147483647; };
/* camuflagem: manchas de várias cores dentro de um contorno */
export function camo(p, rs, pts, cores, n = 40, r = .07, sem = 7){ for(const l of rs){ const R = dado(sem); p.recorte(RG[l], pts, g => { const M = Array.from({ length: n }, () => [R(), R(), R(), R(), R()]); const x0 = Math.min(...pts.map(a => a[0])), x1 = Math.max(...pts.map(a => a[0])); for(const [a, b, c, d, e] of M) for(const s of [1, -1]) for(const t of [1, -1]){ g.fillStyle = cores[Math.floor(c * cores.length)]; g.beginPath(); const x = (x0 + (x1 - x0) * a) * s, y = (l === 'p' || l === 'n' || l === 'k' ? b * .75 : -(.08 + b * .75)) * (l === 'n' || l === 'k' ? t : 1), q2 = r * (.5 + d); for(let i = 0; i < 9; i++){ const u = i / 9 * 2 * Math.PI, k = q2 * (.65 + .5 * Math.abs(Math.sin(u * 2.3 + e * 9))); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(u) * k * 1.7, y + Math.sin(u) * k * .8); } g.closePath(); g.fill(); } }); } return p; }
/* retícula que some: bolinhas ou triângulos cada vez menores de d0 (cheio) até d1 (nada) */
export function reticula(p, rs, cor, d0, d1, z0, z1, e = .034, op = {}){ const n = Math.max(2, Math.round(Math.abs(d1 - d0) / e)), m = Math.max(1, Math.round((z1 - z0) / e)); for(let i = 0; i < n; i++) for(let j = 0; j < m; j++){ const t = (i + .5) / n, k = e * (op.k || .62) * (1 - t * (op.fim != null ? 1 - op.fim : .85)), d = d0 + (d1 - d0) * t, z = z0 + (z1 - z0) * (j + (i % 2 ? .75 : .25)) / m, f = op.quad ? [[-k, -k], [k, -k], [k, k], [-k, k]].map(a => [a[0] * .8, a[1] * .8]) : [[-k, -k * .8], [k, -k * .8], [0, k * .9]]; q(p, rs, cor, f.map(a => [d + a[0], z + a[1]]), { p: .1, junta: 0 }); } return p; }
/* logo com contorno branco por baixo, para fundo escuro */
export const contorno = (p, id, r, d, z, l, cor = W, op = {}) => { for(const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-.7, .7], [.7, .7], [-.7, -.7], [.7, -.7]]) p.logo(id, r, d + a * .004, z + b * .004, l, Object.assign({ cor }, op)); return p.logo(id, r, d, z, l, op); };
/* adesivo dos dois lados do bico, lido por quem olha a lateral; no alto do bico lê-se de frente */
const NZ = { cima: 1, fr: 1 };
/* etiqueta amarela do sistema híbrido, com a seta apontando para a tomada */
const hibrido = (g, dir) => { g.save(); g.scale(dir, 1); const a = .066, h = .021; g.fillStyle = '#f6a800'; g.beginPath(); g.moveTo(-a, -h); g.lineTo(a * .62, -h); g.lineTo(a * 1.05, 0); g.lineTo(a * .62, h); g.lineTo(-a, h); g.closePath(); g.fill(); g.fillStyle = '#d8232a'; g.fillRect(-a * .10, -h * .72, a * .34, h * 1.44); g.beginPath(); g.moveTo(a * .40, -h * .8); g.lineTo(a * .86, 0); g.lineTo(a * .40, h * .8); g.lineTo(a * .52, 0); g.closePath(); g.fill(); g.strokeStyle = '#d8232a'; g.lineWidth = .003; g.beginPath(); g.arc(-a * .55, 0, h * .62, 0, 7); g.stroke(); g.restore(); };
/* o que todo carro leva, nos lugares marcados pelo regulamento.
   o: m = motor ('H' ou 'C'), sc = tinta dos selos no alto, sr = na rampa, sk = na tampa, n = número da torre, nb = do bico, nt = da placa de trás (falso = sem) */
export function selos(p, o){
  const c = o.sc || W, r = o.sr || c, k = o.sk || c, H = o.m === 'H', n = o.n || { cor: W };
  p.numero('plH', 1.752, .918, n.h || .122, n); if(o.nb !== 0) p.numero('casco', o.nb && o.nb.d || -.095, 0, .150, Object.assign({}, n, NZ, o.nb)); if(o.nt !== 0) p.numero('plT', (o.nt && o.nt.d) || 3.575, (o.nt && o.nt.z) || .485, (o.nt && o.nt.h) || .155, Object.assign({}, n, o.nt));
  p.logo('indycar', 'plA', 1.452, .792, .076).logo('ntt', 'plA', 1.545, .772, .034, { cor: '#1d8fd1' }); if(H) p.logo('honda~1980', 'plA', 1.372, .812, .048, { cor: c }); else p.logo('chevrolet~2012', 'plA', 1.24, .8855, .118);
  p.logo('firestone', 'plR', 2.572, .138, .180, { cor: r }).logo('ntt', 'plR', 2.532, .196, .092, { cor: r }).texto('P', 'plR', 2.640, .196, 0, { h: .034, it: true, peso: 900, cor: r }).solto('plR', 2.598, .196, {}, g => { g.fillStyle = r; g.fillRect(-.0012, -.018, .0024, .036); });
  if(H){ if(o.hrc !== 0) contorno(p, 'hrc', 'plR', 2.515, .292, .205, o.hrcF || W); p.texto('Powered by', ['capo', 'casco'], 2.300, .632, .235, { h: .030, cor: k, larg: 'expanded', peso: 500, rot: o.rk || 0 }).texto('Honda', ['capo', 'casco'], 2.235, .578, .50, { h: .058, cor: k, larg: 'expanded', peso: 600 }); } else if(o.gravata !== 0) p.logo('chevrolet~2012', 'plR', 2.485, .405, .285);
  p.solto(['capo', 'casco'], H ? 1.555 : 2.03, H ? .600 : .628, {}, (g, L) => hibrido(g, (L === 'E' ? -1 : 1) * (H ? -1 : 1)));
  if(o.nome !== 0) p.texto(p.nome('i').replace('.', '. ').toUpperCase(), ['capo', 'casco'], 1.985, .772, .200, { cor: o.cn || k, peso: 700, rot: 0 });
  if(o.pod !== 0) p.logo('firestone', 'pod', .935, .520, .235, { cor: o.cp || r });
  /* a boca do turbo acompanha a cor da tampa */
  if(o.tb) p.tudo(o.tb, 'plB');
  /* atrás da rampa, a chapa de carbono que vai até a roda */
  p.lado('plR', '#101113', [[2.775, 1.2], [2.775, .640], [2.668, .10], [2.668, 0], [3, 0], [3, 1.2]], { junta: 0 });
  /* fendas no alto da placa da asa traseira */
  for(let i = 0; i < 4; i++){ const t = i / 3; q(p, 't', '#060607', [[3.275 - t * .008, .850 - t * .110], [3.640 - t * .060, .861 - t * .092], [3.640 - t * .060, .847 - t * .092], [3.275 - t * .008, .836 - t * .110]], { p: .2, junta: 0 }); }
  /* o alto do bico, de trás para a frente: patrocinador, número, selo da categoria, motor e os outros */
  if(o.topo) p[(o.topo[2] || {}).t ? 'texto' : 'logo'](o.topo[0], 'casco', (o.topo[2] || {}).d || .125, 0, o.topo[1], Object.assign({}, NZ, o.topo[2]));
  p.logo('indycar', 'casco', -.262, 0, .092, NZ); if(H) p.logo('honda~1980', 'casco', -.375, 0, .070, Object.assign({ cor: o.cb || c }, NZ)); else p.logo('chevrolet~2012', 'casco', -.372, 0, .155, NZ);
  for(const [id, d, l, op] of o.bico || []) p[(op && op.t) ? 'texto' : 'logo'](id, 'casco', d, op && op.y || 0, l, Object.assign({}, NZ, op));
  if(o.testa) p.naAsa('visor', o.testa[0] === '$' ? p.nome('M') : o.testa[0], o.testa[3] || 0, .030, o.testa[1], Object.assign({ t: 1, larg: 'expanded', peso: 800 }, o.testa[2])); if(o.testaL) p.naAsa('visor', o.testaL[0], 0, .030, o.testaL[1], o.testaL[2]);
  /* asas: principal da frente, flap, placa da frente, asa de trás (de frente e de trás) e placa de trás */
  const cola = (nm, L, y, s) => { if(L) for(const m of y ? [-1, 1] : [1]) p.naAsa(nm, L[0], m * y, s, L[1], Object.assign({}, L[2])); };
  cola('asaD', o.d1, .60, -1.03); cola('asaD', o.d2, .60, -.725); if(o.pd) p[(o.pd[2] || {}).t ? 'texto' : 'logo'](o.pd[0], 'plD', (o.pd[2] || {}).d || -.70, (o.pd[2] || {}).z || .165, o.pd[1], o.pd[2]);
  if(o.at) p.AT(o.at[0], o.at[1], Object.assign({ e: 0, f: 'asaT' }, o.at[2])).AT(o.at[0], o.at[1] * .92, Object.assign({ e: 1, f: 'asaTr' }, o.at[2], o.at[3])); if(o.pt) p[(o.pt[2] || {}).t ? 'texto' : 'logo'](o.pt[0], 'plT', (o.pt[2] || {}).d || 3.56, (o.pt[2] || {}).z || .665, o.pt[1], o.pt[2]);
  return p;
}
/* pilha de patrocinadores pequenos: L = [[nome ou logo, d, z, largura, opções]…] */
export const pilha = (p, r, L, cor = W) => { for(const [id, d, z, l, op = {}] of L) p[op.g ? 'logo' : 'texto'](id, RG[r], d, z, l, Object.assign(op.g ? { cor } : { cor, peso: 700 }, op)); return p; };
