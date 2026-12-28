/* Corrida 3D: a caixa de ferramentas de modelagem dos carros. Tudo é feito em "sopas" de triângulos
   (x para a frente, y para a esquerda, z para cima, em metros) e só no fim vira malha, com as
   normais suavizadas por ângulo e o mapa da pintura montado sozinho. */

export const M = { PINT: 0, CARB: 1, PRETO: 2, ALU: 3, ACO: 4, BORR: 5, DISCO: 6, ESP: 7, LUZR: 8, FAROL: 9, C1: 10, C2: 11, C3: 12, CAP: 13, VIS: 14, MAC: 15, LUVA: 16, ESPUMA: 17, CROMO: 18, COURO: 19, MADEIRA: 20, TELA: 21, RAD: 22, ESCAPE: 23, TCAM: 24, VIDROE: 25, ARO: 26, LAT: 27, BANDA: 28, LED: 29, CAP2: 30, BRANCO: 31, ARO2: 32, RAIO: 33, BORRAO: 34, OURO: 35, PELE: 36, LUZB: 37, GRELHA: 38, LONA: 39, GIRO: 41, PISO: 42, MAGN: 43, MOSTR: 44, CAMUR: 45, COUROP: 46, FIO: 47, CA1: 48, CA2: 49, CA3: 50, CA4: 51, CA5: 52 };
export const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mist = (a, b, t) => a + (b - a) * t, suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, gauss = x => Math.exp(-x * x);
const PI = Math.PI;

/* interpolação que não passa do ponto (PCHIP), para tabelas [x, v...] ou linhas soltas */
export function pchip(xs, ys){
  const n = xs.length; if(n === 1) return () => ys[0]; const h = [], d = [], m = new Array(n); for(let i = 0; i < n - 1; i++){ h[i] = xs[i + 1] - xs[i] || 1e-9; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2]; for(let i = 1; i < n - 1; i++){ if(d[i - 1] * d[i] <= 0) m[i] = 0; else { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); } }
  return x => { let i = 0; if(xs[n - 1] > xs[0]){ if(x <= xs[0]) return ys[0]; if(x >= xs[n - 1]) return ys[n - 1]; while(i < n - 2 && x > xs[i + 1]) i++; } else { if(x >= xs[0]) return ys[0]; if(x <= xs[n - 1]) return ys[n - 1]; while(i < n - 2 && x < xs[i + 1]) i++; } const t = (x - xs[i]) / h[i], t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (3 * t2 - 2 * t3) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1]; };
}
/* tabela de linhas [x, a, b, c...] -> f(x) = [a, b, c...]; as linhas vão da frente para trás */
export function tabela(l){ const xs = l.map(r => r[0]), fs = l[0].slice(1).map((_, k) => pchip(xs, l.map(r => r[k + 1]))); return x => fs.map(f => f(x)); }
/* curva 3D suave por pontos (Catmull-Rom centrípeta) */
export function caminho(P, n, fecha){
  const o = [], m = P.length, seg = fecha ? m : m - 1, g = i => fecha ? P[(i + m) % m] : i < 0 ? P[0].map((v, k) => 2 * v - P[1][k]) : i >= m ? P[m - 1].map((v, k) => 2 * v - P[m - 2][k]) : P[i];
  const comp = []; let tot = 0; for(let i = 0; i < seg; i++){ const a = g(i), b = g(i + 1); const d = Math.hypot(...a.slice(0, 3).map((v, k) => b[k] - v)); comp.push(d); tot += d; }
  for(let j = 0; j < (fecha ? n : n); j++){ let u = tot * j / (fecha ? n : n - 1), i = 0; while(i < seg - 1 && u > comp[i]){ u -= comp[i]; i++; } const t = comp[i] ? Math.min(1, u / comp[i]) : 0, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), dd = (p, q) => Math.max(1e-4, Math.sqrt(Math.hypot(...p.slice(0, 3).map((v, k) => q[k] - v)))); const t0 = 0, t1 = dd(a, b), t2 = t1 + dd(b, c), t3 = t2 + dd(c, d), T = t1 + (t2 - t1) * t;
    o.push(b.map((_, k) => { const A1 = (t1 - T) / (t1 - t0) * a[k] + (T - t0) / (t1 - t0) * b[k], A2 = (t2 - T) / (t2 - t1) * b[k] + (T - t1) / (t2 - t1) * c[k], A3 = (t3 - T) / (t3 - t2) * c[k] + (T - t2) / (t3 - t2) * d[k], B1 = (t2 - T) / (t2 - t0) * A1 + (T - t0) / (t2 - t0) * A2, B2 = (t3 - T) / (t3 - t1) * A2 + (T - t1) / (t3 - t1) * A3; return (t2 - T) / (t2 - t1) * B1 + (T - t1) / (t2 - t1) * B2; })); }
  return o;
}

/* ── sopas ── */
export function grade(P, vira, fechaV, fechaU){ /* P[a][b] = [x,y,z] */
  const s = [], nu = P.length, nv = P[0].length, q = (a, b, c) => { const d1 = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]), d2 = Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]), d3 = Math.abs(c[0] - b[0]) + Math.abs(c[1] - b[1]) + Math.abs(c[2] - b[2]); if(d1 < 1e-7 || d2 < 1e-7 || d3 < 1e-7) return; vira ? s.push(...a, ...c, ...b) : s.push(...a, ...b, ...c); };
  for(let a = 0; a < (fechaU ? nu : nu - 1); a++) for(let b = 0; b < (fechaV ? nv : nv - 1); b++){ const A = P[a], B = P[(a + 1) % nu], b1 = (b + 1) % nv, p = A[b], r = B[b], t = A[b1], w = B[b1]; const x = [(p[0] - w[0]), p[1] - w[1], p[2] - w[2]], y = [r[0] - t[0], r[1] - t[1], r[2] - t[2]]; if(x[0] * x[0] + x[1] * x[1] + x[2] * x[2] <= y[0] * y[0] + y[1] * y[1] + y[2] * y[2]){ q(p, r, w); q(p, w, t); } else { q(p, r, t); q(t, r, w); } }
  return s;
}
export const espelha = s => { const o = new Array(s.length); for(let i = 0; i < s.length; i += 9){ for(let k = 0; k < 3; k++){ const a = i + k * 3, b = i + (2 - k) * 3; o[a] = s[b]; o[a + 1] = -s[b + 1]; o[a + 2] = s[b + 2]; } } return o; };
export const dois = s => s.concat(espelha(s));
export const move = (s, x = 0, y = 0, z = 0, e = 1) => { const o = new Array(s.length); for(let i = 0; i < s.length; i += 3){ o[i] = s[i] * e + x; o[i + 1] = s[i + 1] * e + y; o[i + 2] = s[i + 2] * e + z; } return o; };
export const muda = (s, f) => { const o = new Array(s.length); for(let i = 0; i < s.length; i += 3){ const p = f(s[i], s[i + 1], s[i + 2]); o[i] = p[0]; o[i + 1] = p[1]; o[i + 2] = p[2]; } return o; };
export const inverte = s => { const o = s.slice(); for(let i = 0; i < s.length; i += 9) for(let k = 0; k < 3; k++){ o[i + 3 + k] = s[i + 6 + k]; o[i + 6 + k] = s[i + 3 + k]; } return o; };
/* giro em graus: 'y' = arfagem (nariz sobe), 'z' = guinada, 'x' = rolagem */
export const gira = (s, eixo, g, c = [0, 0, 0]) => { const a = g * PI / 180, C = Math.cos(a), S = Math.sin(a); return muda(s, (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; const p = eixo === 'z' ? [x * C - y * S, x * S + y * C, z] : eixo === 'x' ? [x, y * C - z * S, y * S + z * C] : [x * C - z * S, y, x * S + z * C]; return [p[0] + c[0], p[1] + c[1], p[2] + c[2]]; }); };

/* ── corpos por seções ── linhas [x, zb, zm, zt, wb, wm, wt, nb, nt, cr]: base, altura mais larga, topo; meias-larguras; quanto cada canto é quadrado; abaulado do topo */
export function secao(v, n1, n2, n3){
  const [zb, zm, zt, wb, wm, wt, nb = 2, nt = 2, cr = 0] = v, o = [];
  for(let i = 0; i < n1; i++){ const t = i / n1; o.push([wt * t, zt + cr * (1 - t * t)]); }
  for(let i = 0; i <= n2; i++){ const a = i / n2 * PI / 2, s = Math.pow(Math.sin(a), 2 / nt), c = Math.pow(Math.cos(a), 2 / nt); o.push([wt + (wm - wt) * s, zm + (zt - zm) * c]); }
  for(let i = 1; i <= n3; i++){ const a = i / n3 * PI / 2, s = Math.pow(Math.sin(a), 2 / nb), c = Math.pow(Math.cos(a), 2 / nb); o.push([wb + (wm - wb) * c, zm + (zb - zm) * s]); }
  return o;
}
/* estações ao longo do comprimento, mais juntas nas pontas e perto das linhas da tabela */
export function estacoes(l, n){ const x0 = l[0][0], x1 = l[l.length - 1][0], o = []; for(let i = 0; i <= n; i++){ const t = i / n, u = .5 - .5 * Math.cos(t * PI); o.push(x0 + (x1 - x0) * (t * .72 + u * .28)); } return o; }
export function casco(l, q, op = {}){
  const f = tabela(l), nx = Math.max(10, Math.round((op.nx || 78) * q)), xs = op.xs || estacoes(l, nx), n1 = Math.max(2, Math.round(4 * q)), n2 = Math.max(4, Math.round((op.n2 || 13) * q)), n3 = Math.max(3, Math.round((op.n3 || 9) * q)), P = [];
  for(const x of xs){ const v = f(x), s = secao(v, n1, n2, n3), r = []; for(let i = s.length - 1; i > 0; i--) r.push([x, -s[i][0], s[i][1]]); for(const p of s) r.push([x, p[0], p[1]]); if(op.muda) for(const p of r) op.muda(p); P.push(r); }
  const s = grade(P, true); if(!op.semTampa){ op.fina ? tampaFina(s, P[0], false, op.fina) : tampa(s, P[0], false); op.fina ? tampaFina(s, P[P.length - 1], true, op.fina) : tampa(s, P[P.length - 1], true); } if(op.fundo !== false){ for(let a = 0; a < P.length - 1; a++){ const A = P[a], B = P[a + 1], u = A.length - 1; s.push(...A[0], ...B[0], ...A[u], ...B[0], ...B[u], ...A[u]); } } return s;
}
/* tampa em faixas horizontais finas: serve para recortar grade e faróis nela */
export function tampaFina(s, r, vira, n){ const m = (r.length - 1) / 2, L = []; for(let i = 0; i <= m; i++){ const a = r[m - i], b = r[m + i], l = []; for(let k = 0; k <= n; k++) l.push([mist(a[0], b[0], k / n), mist(a[1], b[1], k / n), mist(a[2], b[2], k / n)]); L.push(l); } const g = grade(L, vira); for(const v of g) s.push(v); return s; }
export function tampa(s, r, vira){ let c = [0, 0, 0]; for(const p of r) for(let k = 0; k < 3; k++) c[k] += p[k] / r.length; for(let i = 0; i < r.length; i++){ const a = r[i], b = r[(i + 1) % r.length]; vira ? s.push(...c, ...a, ...b) : s.push(...c, ...b, ...a); } return s; }
/* corpo de um lado só (laterais): linhas [x, zb, zm, zt, yi, yo, yb, yt, nb, nt]; por posição na lista, então a boca do radiador pode voltar para dentro */
export function lateral(l, q, op = {}){
  const xs = [0]; for(let i = 1; i < l.length; i++) xs.push(xs[i - 1] + Math.max(.02, Math.hypot(l[i][0] - l[i - 1][0], (l[i][3] - l[i - 1][3]), l[i][5] - l[i - 1][5]))); const T = xs[xs.length - 1], fs = l[0].map((_, k) => pchip(xs, l.map(r => r[k]))), u0 = op.de != null ? xs[op.de] : 0, u1 = op.ate != null ? xs[op.ate] : T;
  const nx = Math.max(op.min || 6, Math.round((op.nx || 46) * q * (u1 - u0) / T) + 2), n2 = Math.max(4, Math.round(11 * q)), n3 = Math.max(3, Math.round(9 * q)), P = []; const us = []; for(let i = 0; i <= nx; i++) us.push(u0 + (u1 - u0) * i / nx); for(let i = 0; i < l.length; i++) if(xs[i] > u0 + 1e-6 && xs[i] < u1 - 1e-6 && op.crava !== false) us.push(xs[i]); us.sort((a, b) => a - b);
  for(let i = 0; i < us.length; i++){ if(i && us[i] - us[i - 1] < 1e-4) continue; const [x, zb, zm, zt, yi, yo, yb, yt, nb = 2, nt = 2] = fs.map(f => f(us[i])), r = []; r.push([x, yi, zt]); r.push([x, (yi + yt) / 2, zt]);
    for(let k = 0; k <= n2; k++){ const a = k / n2 * PI / 2; r.push([x, yt + (yo - yt) * Math.pow(Math.sin(a), 2 / nt), zm + (zt - zm) * Math.pow(Math.cos(a), 2 / nt)]); }
    for(let k = 1; k <= n3; k++){ const a = k / n3 * PI / 2; r.push([x, yb + (yo - yb) * Math.pow(Math.cos(a), 2 / nb), zm + (zb - zm) * Math.pow(Math.sin(a), 2 / nb)]); }
    r.push([x, yi, zb]); if(op.muda) for(const p of r) op.muda(p); P.push(r); }
  const s = grade(P, true); if(op.fecha) tampa(s, P[P.length - 1], true); return s;
}

/* ── corte por função: f < 0 fica "dentro". Devolve as duas partes e o contorno do corte ── */
export function cortar(s, f){
  const dentro = [], fora = [], seg = [], v = (a, b, fa, fb) => { let lo = 0, hi = 1; for(let k = 0; k < 14; k++){ const m = (lo + hi) / 2, x = a[0] + (b[0] - a[0]) * m, y = a[1] + (b[1] - a[1]) * m, z = a[2] + (b[2] - a[2]) * m, fm = f(x, y, z); if((fm < 0) === (fa < 0)) lo = m; else hi = m; } const m = (lo + hi) / 2; return [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m]; };
  for(let i = 0; i < s.length; i += 9){
    const P = [[s[i], s[i + 1], s[i + 2]], [s[i + 3], s[i + 4], s[i + 5]], [s[i + 6], s[i + 7], s[i + 8]]], F = P.map(p => f(p[0], p[1], p[2])), n = (F[0] < 0) + (F[1] < 0) + (F[2] < 0);
    if(n === 0){ for(let k = 0; k < 9; k++) fora.push(s[i + k]); continue; } if(n === 3){ for(let k = 0; k < 9; k++) dentro.push(s[i + k]); continue; }
    let u = 0; for(let k = 0; k < 3; k++) if((F[k] < 0) === (n === 1)) u = k; const a = P[u], b = P[(u + 1) % 3], c = P[(u + 2) % 3], ab = v(a, b, F[u], F[(u + 1) % 3]), ac = v(a, c, F[u], F[(u + 2) % 3]); const so = n === 1 ? dentro : fora, ou = n === 1 ? fora : dentro; so.push(...a, ...ab, ...ac); ou.push(...ab, ...b, ...c, ...ab, ...c, ...ac); seg.push(n === 1 ? [ab, ac] : [ac, ab]);
  }
  return { fora, dentro, voltas: encadeia(seg) };
}
function encadeia(seg){
  const k = p => Math.round(p[0] * 5000) + ',' + Math.round(p[1] * 5000) + ',' + Math.round(p[2] * 5000), de = new Map(); for(const s of seg){ const q = k(s[0]); if(q === k(s[1])) continue; if(!de.has(q)) de.set(q, []); de.get(q).push(s); } const o = [];
  for(const s0 of seg){ if(s0.u || k(s0[0]) === k(s0[1])) continue; const l = [s0[0]]; let s = s0, g = 0; while(s && !s.u && g++ < 5000){ s.u = 1; l.push(s[1]); const c = de.get(k(s[1])); s = c && c.find(x => !x.u); } if(l.length > 3) o.push(l); }
  return o;
}
/* simplifica um contorno para um passo mínimo */
export function rareia(l, passo){ const o = [l[0]]; for(let i = 1; i < l.length; i++){ const a = o[o.length - 1], b = l[i]; if(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) >= passo || i === l.length - 1) o.push(b); } return o; }

/* ── tubos, tornos, caixas, placas ── */
const nor = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/* r: número, [ra, rb] ou função(t) -> [ra, rb]; "cima" orienta o eixo rb */
export function tubo(P, r, seg = 10, op = {}){
  const n = P.length, fr = typeof r === 'function' ? r : () => Array.isArray(r) ? r : [r, r], R = []; let up = op.cima || [0, 0, 1];
  for(let i = 0; i < n; i++){ const a = P[op.fecha ? (i - 1 + n) % n : Math.max(0, i - 1)], b = P[op.fecha ? (i + 1) % n : Math.min(n - 1, i + 1)], t = nor([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); let l = cruz(t, up); if(Math.hypot(...l) < .02) l = cruz(t, [1, 0, .01]); l = nor(l); const c = nor(cruz(l, t)); if(op.transporta) up = c; const [ra, rb] = fr(n > 1 ? i / (n - 1) : 0), v = []; for(let k = 0; k < seg; k++){ const g = k / seg * 2 * PI, e = op.n || 2, x = Math.sign(Math.cos(g)) * Math.pow(Math.abs(Math.cos(g)), 2 / e) * ra, y = Math.sign(Math.sin(g)) * Math.pow(Math.abs(Math.sin(g)), 2 / e) * rb; v.push([P[i][0] + l[0] * x + c[0] * y, P[i][1] + l[1] * x + c[1] * y, P[i][2] + l[2] * x + c[2] * y]); } R.push(v); }
  const s = grade(R, false, true, op.fecha); if(!op.fecha && !op.aberto){ tampa(s, R[0], true); tampa(s, R[n - 1], false); } return s;
}
export const barra = (a, b, r, seg = 8, op) => tubo([a, b], r, seg, op);
/* torno em volta do eixo lateral (y). perfil: [[raio, y]...] */
export function torno(perf, seg, op = {}){ const P = [], cx = op.x || 0, cz = op.z || 0, a0 = op.de || 0, a1 = op.ate != null ? op.ate : 2 * PI, todo = Math.abs(a1 - a0 - 2 * PI) < 1e-6; for(let i = 0; i < (todo ? seg : seg + 1); i++){ const a = a0 + (a1 - a0) * i / seg, c = Math.cos(a), s = Math.sin(a); P.push(perf.map(q => [cx + c * q[0], q[1], cz + s * q[0]])); } return grade(P, op.vira, false, todo); }
/* caixa com cantos arredondados */
export function caixa(cx, cy, cz, lx, ly, lz, r = .01, n = 2){
  const P = [], hx = lx / 2, hy = ly / 2, hz = lz / 2; r = Math.min(r, hx, hy, hz); const la = []; for(let i = 0; i <= n; i++) la.push(-PI / 2 + PI / 2 * i / n); const lat = la.map(a => [Math.sin(a), Math.cos(a), -1]).concat(la.map(a => [Math.sin(a + PI / 2), Math.cos(a + PI / 2), 1]));
  for(const [sz, cr, l] of lat){ const v = []; for(let q = 0; q < 4; q++) for(let i = 0; i <= n; i++){ const a = q * PI / 2 + PI / 2 * i / n, sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1; v.push([cx + sx * (hx - r) + Math.cos(a) * r * cr, cy + sy * (hy - r) + Math.sin(a) * r * cr, cz + l * (hz - r) + sz * r]); } P.push(v); }
  const s = grade(P, true, true); tampa(s, P[0], false); tampa(s, P[P.length - 1], true); return s;
}
/* triangula um contorno simples (orelhas) */
export function orelhas(c){
  const n = c.length, V = []; let A = 0; for(let i = 0; i < n; i++){ const a = c[i], b = c[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } for(let i = 0; i < n; i++) V.push(A > 0 ? i : n - 1 - i); const o = [], ar = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); let g = 0;
  while(V.length > 2 && g++ < 9000){ let ok = false; for(let i = 0; i < V.length; i++){ const p = V[(i + V.length - 1) % V.length], q = V[i], r = V[(i + 1) % V.length]; if(ar(c[p], c[q], c[r]) <= 1e-12) continue; let livre = true; for(const k of V){ if(k === p || k === q || k === r) continue; if(ar(c[p], c[q], c[k]) >= -1e-12 && ar(c[q], c[r], c[k]) >= -1e-12 && ar(c[r], c[p], c[k]) >= -1e-12){ livre = false; break; } } if(livre){ o.push(p, q, r); V.splice(i, 1); ok = true; break; } } if(!ok) V.splice(0, 1); }
  return { t: o, horario: A < 0 };
}
/* placa: contorno [[a, b]...] num plano: 'xz' (asa lateral, espessura em y), 'xy' (assoalho, espessura em z), 'yz'. pos = posição no eixo da espessura; desvio(a, b) entorta a placa */
export function placa(c, plano, pos, esp, desvio, op = {}){
  const T = orelhas(c), s = [], h = esp / 2, at = (q, l) => { const d = pos + (desvio ? desvio(q[0], q[1]) : 0) + l * h; return plano === 'xz' ? [q[0], d, q[1]] : plano === 'xy' ? [q[0], q[1], d] : [d, q[0], q[1]]; }; const inv = plano === 'xz'; let C = c;
  let tri = T.t; if(op.fino){ const r = refina(c, tri, op.fino); C = r.p; tri = r.t; }
  for(let i = 0; i < tri.length; i += 3){ const a = C[tri[i]], b = C[tri[i + 1]], d = C[tri[i + 2]]; const [p, q] = inv ? [-1, 1] : [1, -1]; s.push(...at(a, p), ...at(b, p), ...at(d, p), ...at(a, q), ...at(d, q), ...at(b, q)); }
  const n = c.length; for(let i = 0; i < n; i++){ let a = c[i], b = c[(i + 1) % n]; if(T.horario) [a, b] = [b, a]; const w = op.fino ? Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / op.fino)) : 1; for(let k = 0; k < w; k++){ const p = [mist(a[0], b[0], k / w), mist(a[1], b[1], k / w)], r = [mist(a[0], b[0], (k + 1) / w), mist(a[1], b[1], (k + 1) / w)]; const [u, v] = inv ? [1, -1] : [-1, 1]; s.push(...at(p, u), ...at(r, u), ...at(r, v), ...at(p, u), ...at(r, v), ...at(p, v)); } }
  return s;
}
function refina(c, t, passo){ const p = c.map(q => q.slice()), mapa = new Map(); let T = t.slice(); const meio = (a, b) => { const k = a < b ? a * 65536 + b : b * 65536 + a; let m = mapa.get(k); if(m == null){ m = p.length; p.push([(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2]); mapa.set(k, m); } return m; }; for(let g = 0; g < 7; g++){ const o = []; let mexeu = false; for(let i = 0; i < T.length; i += 3){ const v = [T[i], T[i + 1], T[i + 2]], L = [0, 1, 2].map(k => Math.hypot(p[v[k]][0] - p[v[(k + 1) % 3]][0], p[v[k]][1] - p[v[(k + 1) % 3]][1])), g = L.map(x => x > passo * 1.42); const n = g.filter(Boolean).length; if(!n){ o.push(...v); continue; } mexeu = true; if(n === 3){ const a = meio(v[0], v[1]), b = meio(v[1], v[2]), d = meio(v[2], v[0]); o.push(v[0], a, d, a, v[1], b, d, b, v[2], a, b, d); } else { let k = 0; for(let q = 1; q < 3; q++) if(L[q] > L[k]) k = q; const a = v[k], b = v[(k + 1) % 3], d = v[(k + 2) % 3], m = meio(a, b); o.push(a, m, d, m, b, d); } } T = o; if(!mexeu) break; } return { p, t: T }; }
/* superfície fina entre duas bordas (aletas, defletores, placas de asa curvas) */
export function lamina(A, B, n, m, esp, barriga){
  const a = caminho(A, n), b = caminho(B, n), F = [], T = []; for(let i = 0; i < n; i++){ const f = []; for(let k = 0; k <= m; k++){ const t = k / m, p = [mist(a[i][0], b[i][0], t), mist(a[i][1], b[i][1], t), mist(a[i][2], b[i][2], t)]; if(barriga){ const g = barriga(i / (n - 1), t); p[0] += g[0]; p[1] += g[1]; p[2] += g[2]; } f.push(p); } F.push(f); }
  const N = F.map((f, i) => f.map((p, k) => { const u = F[Math.min(n - 1, i + 1)][k], v = F[Math.max(0, i - 1)][k], w = f[Math.min(m, k + 1)], z = f[Math.max(0, k - 1)]; return nor(cruz([u[0] - v[0], u[1] - v[1], u[2] - v[2]], [w[0] - z[0], w[1] - z[1], w[2] - z[2]])); })), h = esp / 2, d = l => F.map((f, i) => f.map((p, k) => [p[0] + N[i][k][0] * h * l, p[1] + N[i][k][1] * h * l, p[2] + N[i][k][2] * h * l])), C = d(1), D = d(-1), s = grade(C, false).concat(grade(D, true)); const orla = []; for(let k = 0; k <= m; k++) orla.push([0, k]); for(let i = 1; i < n; i++) orla.push([i, m]); for(let k = m - 1; k >= 0; k--) orla.push([n - 1, k]); for(let i = n - 2; i > 0; i--) orla.push([i, 0]);
  for(let i = 0; i < orla.length; i++){ const [p, q] = orla[i], [u, v] = orla[(i + 1) % orla.length]; s.push(...C[p][q], ...D[u][v], ...D[p][q], ...C[p][q], ...C[u][v], ...D[u][v]); } return s;
}
/* ── asas ── estações do centro para a ponta: [y, z, xBordoAtaque, corda, ângulo(graus), espessura, curvatura]; a asa acompanha a curva y-z */
export function perfil(n, e, f){ const c = [], t = x => 5 * e * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x * x * x - .1015 * x * x * x * x) + .0035 * x, m = x => -4 * f * x * (1 - x) * (1 + .5 * (x - .5)); for(let i = 0; i <= n; i++){ const x = .5 + .5 * Math.cos(PI * i / n); c.push([x, m(x) + t(x)]); } for(let i = 1; i <= n; i++){ const x = .5 - .5 * Math.cos(PI * i / n); c.push([x, m(x) - t(x)]); } return c; }
export function asa(E, q, op = {}){
  const n = Math.max(op.min || 3, Math.round((op.n || 14) * q)), nc = Math.max(3, Math.round((op.nc || 9) * q)), xs = [0]; for(let i = 1; i < E.length; i++) xs.push(xs[i - 1] + Math.max(.004, Math.hypot(E[i][0] - E[i - 1][0], E[i][1] - E[i - 1][1]))); const T = xs[E.length - 1], fs = E[0].map((_, k) => pchip(xs, E.map(r => r[k]))), us = []; for(let i = 0; i <= n; i++) us.push(T * i / n); xs.forEach(x => { if(!us.some(u => Math.abs(u - x) < T * .008)) us.push(x); }); us.sort((a, b) => a - b); const P = [];
  for(const u of us){ const [y, z, x, c, a, e = .1, f = .06] = fs.map(g => g(u)), h = .003, y1 = fs[0](Math.min(T, u + h)), y0 = fs[0](Math.max(0, u - h)), z1 = fs[1](Math.min(T, u + h)), z0 = fs[1](Math.max(0, u - h)); let ty = y1 - y0, tz = z1 - z0; const L = Math.hypot(ty, tz) || 1; ty /= L; tz /= L; const ca = Math.cos(a * PI / 180), sa = Math.sin(a * PI / 180); P.push(perfil(nc, e, f).map(([t, w]) => { const dx = -(t * ca - w * sa) * c, up = (t * sa + w * ca) * c; return [x + dx, y - tz * up, z + ty * up]; })); }
  const s = grade(P, true, true); if(op.ponta !== false) tampa(s, P[P.length - 1], true); return op.so ? s : dois(s);
}

/* as peças que uma batida pode arrancar (o número vai em cada vértice; ver Carro.soltas) */
export const PARTE = { corpo: 0, asaD: 1, bico: 2, carenagem: 3, asaT: 4, latE: 5, latD: 6, espE: 7, espD: 8, paraF: 9, paraT: 10, capo: 11, portaE: 12, portaD: 13, cabeca: 14, vidro: 15 };

/* ── a obra: junta tudo, separa as normais por ângulo e monta o mapa da pintura ── */
let conta = 1;
export class Obra {
  constructor(q = 1){ this.q = q; this.p = []; this.m = []; this.c = []; this.k = []; this.r = []; this.pt = []; this.uv = []; this.dens = {}; this.parte = 0; this.regs = null; }
  /* op: liso (graus), reg (região da pintura), peca (mesma peça = suaviza junto), uv (6 por triângulo),
     mapa: (x, y, z, região) -> [a, b] em metros, quando a pintura acompanha a forma em vez de ser projetada (aí reg pode ser função da normal),
     parte: número da peça que pode se soltar do carro (PARTE); [esquerda, direita] escolhe pelo lado de cada triângulo */
  add(s, mat, op = {}){ if(!s.length) return this; const pc = op.peca || ++conta, cs = Math.cos((op.liso != null ? op.liso : 38) * PI / 180), n = s.length / 9, pt = op.parte != null ? op.parte : this.parte, r = op.mapa ? { reg: op.reg, mapa: op.mapa } : op.reg || null; for(let i = 0; i < s.length; i++) this.p.push(s[i]); for(let i = 0; i < n; i++){ this.m.push(mat); this.c.push(cs); this.k.push(pc); this.r.push(r); this.pt.push(typeof pt === 'number' ? pt : s[i * 9 + 1] + s[i * 9 + 4] + s[i * 9 + 7] > 0 ? pt[0] : pt[1]); } if(op.uv){ this.uv[this.m.length - n] = op.uv; } return this; }
  nova(){ return ++conta; }
  /* corta a obra pronta: o que cai em f(x, y, z) < 0 vira a peça dada. Só mexe no que ainda é do corpo (parte 0), do
     índice "de" em diante; "so" escolhe os materiais. Triângulo no meio do corte é dividido (os que têm mapa próprio, não) */
  partir(parte, f, op = {}){
    const N = this.m.length, fixo = new Uint8Array(N), at = (a, b, fa) => { let lo = 0, hi = 1; for(let k = 0; k < 14; k++){ const m = (lo + hi) / 2; (f(mist(a[0], b[0], m), mist(a[1], b[1], m), mist(a[2], b[2], m)) < 0) === (fa < 0) ? lo = m : hi = m; } const m = (lo + hi) / 2; return [mist(a[0], b[0], m), mist(a[1], b[1], m), mist(a[2], b[2], m)]; };
    for(const k in this.uv) fixo.fill(1, +k, Math.min(N, +k + this.uv[k].length / 6)); const p = this.p, qual = y => typeof parte === 'number' ? parte : y > 0 ? parte[0] : parte[1];
    for(let i = op.de || 0; i < N; i++){ if(this.pt[i] !== 0 || (op.so && !op.so.includes(this.m[i]))) continue; const a = i * 9, P = [[p[a], p[a + 1], p[a + 2]], [p[a + 3], p[a + 4], p[a + 5]], [p[a + 6], p[a + 7], p[a + 8]]], F = P.map(q => f(q[0], q[1], q[2])), n = (F[0] < 0) + (F[1] < 0) + (F[2] < 0); if(!n) continue; const my = P[0][1] + P[1][1] + P[2][1];
      if(n === 3){ this.pt[i] = qual(my); continue; } if(fixo[i] || op.inteiro){ if(f((P[0][0] + P[1][0] + P[2][0]) / 3, my / 3, (P[0][2] + P[1][2] + P[2][2]) / 3) < 0) this.pt[i] = qual(my); continue; }
      let u = 0; for(let k = 0; k < 3; k++) if((F[k] < 0) === (n === 1)) u = k; const A = P[u], B = P[(u + 1) % 3], C = P[(u + 2) % 3], ab = at(A, B, F[u]), ac = at(A, C, F[u]), pa = n === 1 ? qual(my) : 0, pb = n === 1 ? 0 : qual(my), poe = (j, t, pt) => { for(let k = 0; k < 9; k++) p[j * 9 + k] = t[k]; this.pt[j] = pt; if(j !== i){ this.m[j] = this.m[i]; this.c[j] = this.c[i]; this.k[j] = this.k[i]; this.r[j] = this.r[i]; } };
      poe(i, [...A, ...ab, ...ac], pa); poe(this.m.length, [...ab, ...B, ...C], pb); poe(this.m.length, [...ab, ...C, ...ac], pb); }
    return this;
  }
  fecha(op = {}){
    const p = this.p, F = this.m.length, fn = new Float32Array(F * 3), an = new Float32Array(F * 3), id = new Int32Array(F * 3); let tam = 1; while(tam < F * 6) tam *= 2; const tab = new Int32Array(tam).fill(-1), qx = [], qy = [], qz = [];
    for(let f = 0; f < F; f++){ const a = f * 9, ux = p[a + 3] - p[a], uy = p[a + 4] - p[a + 1], uz = p[a + 5] - p[a + 2], vx = p[a + 6] - p[a], vy = p[a + 7] - p[a + 1], vz = p[a + 8] - p[a + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1e-12; fn[f * 3] = x / l; fn[f * 3 + 1] = y / l; fn[f * 3 + 2] = z / l; const wx = vx - ux, wy = vy - uy, wz = vz - uz, lu = Math.hypot(ux, uy, uz) || 1e-9, lv = Math.hypot(vx, vy, vz) || 1e-9, lw = Math.hypot(wx, wy, wz) || 1e-9; const ac = v => Math.acos(lim(v, -1, 1)); const A = ac((ux * vx + uy * vy + uz * vz) / lu / lv), B = ac(-(ux * wx + uy * wy + uz * wz) / lu / lw); an[f * 3] = l < 1e-11 ? 0 : A; an[f * 3 + 1] = l < 1e-11 ? 0 : B; an[f * 3 + 2] = l < 1e-11 ? 0 : Math.max(0, PI - A - B); }
    for(let v = 0; v < F * 3; v++){ const x = Math.round(p[v * 3] * 8000), y = Math.round(p[v * 3 + 1] * 8000), z = Math.round(p[v * 3 + 2] * 8000); let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (tam - 1); while(tab[h] >= 0 && (qx[tab[h]] !== x || qy[tab[h]] !== y || qz[tab[h]] !== z)) h = (h + 1) & (tam - 1); if(tab[h] < 0){ tab[h] = qx.length; qx.push(x); qy.push(y); qz.push(z); } id[v] = tab[h]; }
    const N = qx.length, ini = new Int32Array(N + 1); for(let v = 0; v < F * 3; v++) ini[id[v] + 1]++; for(let i = 0; i < N; i++) ini[i + 1] += ini[i]; const pos = ini.slice(), lst = new Int32Array(F * 3); for(let v = 0; v < F * 3; v++) lst[pos[id[v]]++] = v;
    /* região da pintura de cada face */
    const REG = [], ri = {}, fr = new Int16Array(F).fill(-1), cx = {}; const reg = n => ri[n] != null ? ri[n] : (REG.push({ n, a0: 1e9, a1: -1e9, b0: 1e9, b1: -1e9 }), ri[n] = REG.length - 1);
    if(this.regs) for(const n in this.regs) reg(n); /* mapa fixo: as mesmas regiões, na mesma ordem, em todos os níveis de detalhe */
    for(let f = 0; f < F; f++){ if(this.m[f] !== M.PINT) continue; const x = fn[f * 3], y = fn[f * 3 + 1], z = fn[f * 3 + 2]; let r = this.r[f]; if(r && r.mapa){ fr[f] = reg(typeof r.reg === 'function' ? r.reg(x, y, z) : r.reg); continue; } const l = Math.abs(y) > Math.abs(z) * (this.ombro || .95) ? (y > 0 ? 'L' : 'R') : 'T'; if(!r) r = Math.abs(x) > .8 && !op.semFrente ? (x > 0 ? 'F' : 'B') : l; else if(r === 'lado') r = l === 'T' ? (p[f * 9 + 1] > 0 ? 'L' : 'R') : l; fr[f] = reg(r); }
    const fu = (n, x, y, z) => { const c = n.charAt(n.length - 1); return c === 'L' ? [-x, -z] : c === 'R' ? [x, -z] : c === 'B' ? [-y, -z] : c === 'F' ? [y, -z] : [x, -y]; }; /* a última letra diz a projeção */
    const uvDe = (f, a) => { const r = this.r[f], n = REG[fr[f]].n; return r && r.mapa ? r.mapa(p[a], p[a + 1], p[a + 2], n) : fu(n, p[a], p[a + 1], p[a + 2]); };
    for(let f = 0; f < F; f++){ if(fr[f] < 0) continue; const R = REG[fr[f]]; for(let k = 0; k < 3; k++){ const a = f * 9 + k * 3, u = uvDe(f, a); R.a0 = Math.min(R.a0, u[0]); R.a1 = Math.max(R.a1, u[0]); R.b0 = Math.min(R.b0, u[1]); R.b1 = Math.max(R.b1, u[1]); } }
    if(this.regs) for(const R of REG){ const e = this.regs[R.n]; if(e){ R.a0 = e[0]; R.a1 = e[1]; R.b0 = e[2]; R.b1 = e[3]; } }
    const atlas = monta(REG, this.dens);
    /* vértices finais */
    const P = [], Nn = [], U = [], Mt = [], Pt = [], I = new Uint32Array(F * 3), feito = []; let uvF = null, uvI = 0;
    const fonteUV = new Array(F); for(const k in this.uv){ const arr = this.uv[k]; for(let i = 0; i < arr.length / 6; i++) fonteUV[+k + i] = [arr, i * 6]; }
    for(let q = 0; q < N; q++){ feito.length = 0; for(let i = ini[q]; i < ini[q + 1]; i++){ const v = lst[i], f = (v / 3) | 0, k = v % 3; let nx = 0, ny = 0, nz = 0; const ax = fn[f * 3], ay = fn[f * 3 + 1], az = fn[f * 3 + 2]; for(let j = ini[q]; j < ini[q + 1]; j++){ const w = lst[j], g = (w / 3) | 0; if(this.k[g] !== this.k[f]) continue; const d = fn[g * 3] * ax + fn[g * 3 + 1] * ay + fn[g * 3 + 2] * az; if(d < this.c[f]) continue; const e = an[w]; nx += fn[g * 3] * e; ny += fn[g * 3 + 1] * e; nz += fn[g * 3 + 2] * e; }
        const l = Math.hypot(nx, ny, nz); if(l < 1e-9){ nx = ax; ny = ay; nz = az; } else { nx /= l; ny /= l; nz /= l; } const a = v * 3, m = this.m[f]; let u = 0, w = 0; if(fr[f] >= 0){ const R = REG[fr[f]], c = uvDe(f, a); u = (R.px + (c[0] - R.a0) * R.e) ; w = (R.py + (c[1] - R.b0) * R.e); } else if(fonteUV[f]){ const [ar, o] = fonteUV[f]; u = ar[o + k * 2]; w = ar[o + k * 2 + 1]; }
        let achou = -1; for(const e of feito){ if(Nn[e * 3] * nx + Nn[e * 3 + 1] * nz - Nn[e * 3 + 2] * ny > .9995 && Mt[e] === m && Pt[e] === this.pt[f] && Math.abs(U[e * 2] - u) < 1e-5 && Math.abs(U[e * 2 + 1] - w) < 1e-5){ achou = e; break; } }
        if(achou < 0){ achou = P.length / 3; P.push(p[a], p[a + 2], -p[a + 1]); Nn.push(nx, nz, -ny); U.push(u, w); Mt.push(m); Pt.push(this.pt[f]); feito.push(achou); } I[v] = achou; } }
    return { pos: new Float32Array(P), nor: new Float32Array(Nn), uv: new Float32Array(U), mat: new Float32Array(Mt), parte: new Float32Array(Pt), ind: I, atlas, tri: F, vert: P.length / 3 };
  }
}
/* encaixa as regiões num quadrado, todas na mesma escala (px por metro) vezes a densidade pedida */
function monta(R, dens){
  if(!R.length) return { regs: {}, escala: 1 }; const fol = .006, w = r => (r.a1 - r.a0) * (dens[r.n] || 1), h = r => (r.b1 - r.b0) * (dens[r.n] || 1), O = R.slice().sort((a, b) => h(b) - h(a));
  const tenta = s => { const prat = []; let y = fol; for(const r of O){ const W = w(r) * s + fol, H = h(r) * s + fol; if(W > 1 - fol) return false; let pr = prat.find(q => q.x + W <= 1 && H <= q.h + 1e-9); if(!pr){ pr = { x: fol, y, h: H }; y += H; if(y > 1) return false; prat.push(pr); } r.px = pr.x; r.py = pr.y; r.e = s * (dens[r.n] || 1); pr.x += W; } return true; };
  let a = .005, b = 4; for(let i = 0; i < 26; i++){ const m = (a + b) / 2; tenta(m) ? a = m : b = m; } tenta(a); const regs = {}; for(const r of R) regs[r.n] = r; return { regs, escala: a };
}
