/* Corrida 3D: o lugar de verdade. Um arquivo por pista (feito em ferramentas/corrida3d/lugares, com dados abertos do
   OpenStreetMap e das medições de relevo de cada país) traz a altura da volta e do terreno, os prédios, as ruas, a costa,
   as matas e os túneis, tudo já nas coordenadas do jogo. Pista sem arquivo segue com o cenário inventado. */
import * as THREE from 'three';
import { LUGARES } from './lugares-dados.js';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mod = (a, n) => ((a % n) + n) % n;
/* o mesmo autódromo aparece no jogo com mais de um nome (o de Monza na DTM, o de Austin na NASCAR...) */
export const temLugar = P => !!qual(P.id);
function qual(id){
  if(LUGARES[id]) return id; const R = typeof PISTAS_REAIS !== 'undefined' ? PISTAS_REAIS : {}, O = typeof PISTAS_OSM !== 'undefined' ? PISTAS_OSM : {}; if(typeof R[id] === 'string') for(const k in LUGARES) if(R[k] === R[id]) return k; const a = O[id] && O[id].alias; return a && LUGARES[a] ? a : null;
}
/* o traçado de outra época tem o seu próprio arquivo quando sai da caixa do atual (a Spa de 14 km, a floresta de Hockenheim) */
function arquivo(P){ const id = qual(P.id), g = P.g || {}, e = g.epoca && id + '-' + (g.lugar || g.epoca); return e && LUGARES[e] ? { id: e, ano: +(g.lugar || g.epoca) } : id && { id, ano: 2024 }; }
export async function abrirLugar(pasta, P){
  const A = arquivo(P); if(!A || typeof fetch === 'undefined') return null; const id = A.id;
  try {
    const r = await fetch(pasta + 'lugares/' + id + '.bin?v=' + LUGARES[id]); if(!r.ok) return null; let u = await r.arrayBuffer();
    /* o arquivo vai compactado (há servidor que já entrega aberto) */
    const q = new Uint8Array(u, 0, 2); if(q[0] === 31 && q[1] === 139){ if(typeof DecompressionStream === 'undefined') return null; u = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
    const L = new Lugar(u), igual = Math.abs(L.c.L - P.L) <= P.L * .005; let m = 1e9, k = 0;
    if(igual) for(let i = 0; i < P.n; i++){ const d = Math.hypot(L.c.x - P.x[i], L.c.y - P.y[i]); if(d < m){ m = d; k = i; } }
    /* outra configuração do circuito: a de uma época antiga é deitada sobre o mesmo terreno; as demais ficam sem o arquivo */
    const g = P.g || {}; if(g.epoca && (!igual || m > 6 || +g.epoca !== A.ano)){ L.deitar(P, C2D.Pista.criar(P.id, A.ano, {})); L.limpar(P); return L; }
    if(!igual || m > 6) return null;
    if(g.epoca) L.semPontes(P);
    /* a mesma pista largando de outro ponto: tudo o que é contado em metros da volta anda junto */
    if(k && Math.hypot(L.c.x - P.x[0], L.c.y - P.y[0]) > 6) L.gira(k / P.n); L.limpar(P); return L;
  } catch(e){ console.warn('lugar', e); return null; }
}
/* a volta como régua: o ponto mais perto do eixo, o lado e se ela anda no mesmo rumo */
class Regua {
  constructor(P){ this.P = P; this.g = new Map(); for(let i = 0; i < P.n; i++){ const k = this.ch(P.x[i], P.y[i]), l = this.g.get(k); l ? l.push(i) : this.g.set(k, [i]); } }
  ch(x, y){ return (Math.floor(x / 30) + 5000) * 20011 + Math.floor(y / 30) + 5000; }
  em(x, y, R = 60, hd){ let m = R * R, q = -1; const P = this.P, r = Math.ceil(R / 30); for(let a = -r; a <= r; a++) for(let b = -r; b <= r; b++) for(const i of this.g.get(this.ch(x + a * 30, y + b * 30)) || []){ if(hd != null && Math.abs(Math.cos(P.hd[i] - hd)) < .75) continue; const d = (x - P.x[i]) ** 2 + (y - P.y[i]) ** 2; if(d < m){ m = d; q = i; } } if(q < 0) return null; const h = P.hd[q]; return { i: q, d: -(x - P.x[q]) * Math.sin(h) + (y - P.y[q]) * Math.cos(h), dist: Math.sqrt(m), sent: hd == null ? 1 : Math.sign(Math.cos(h - hd)) }; }
}
export class Lugar {
  constructor(buf){
    const b = new Uint8Array(buf); if(String.fromCharCode(...b.subarray(0, 4)) !== 'LUG1') throw new Error('arquivo de lugar estranho'); const n = new DataView(buf).getUint32(4, true), c = this.c = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + n))); let o = 8 + n; this.id = c.id; this.cores = c.cores;
    const S = {}; for(const k in c.sec){ S[k] = { n: c.sec[k][0], p: o }; o += c.sec[k][1]; } let p = 0; const r = () => { let v = 0, m = 1, x; do { x = b[p++]; v += (x & 127) * m; m *= 128; } while(x & 128); return v % 2 ? -(v + 1) / 2 : v / 2; }, em = k => { p = S[k] ? S[k].p : 0; ux = uy = 0; return S[k] ? S[k].n : 0; }; let ux = 0, uy = 0; const pts = m => { const l = new Array(m); for(let i = 0; i < m; i++){ ux += r(); uy += r(); l[i] = [ux / 10, uy / 10]; } return l; };
    { const m = em('alt'), z = new Float32Array(m); let a = 0; for(let i = 0; i < m; i++){ a += r(); z[i] = a; } this.alt = z; }
    { em('gr'); const [, , , W, A] = c.gr, H = this.H = new Float32Array(W * A); for(let y = 0; y < A; y++){ let a = y ? H[(y - 1) * W] * 10 : 0; for(let x = 0; x < W; x++){ const k = y * W + x, q = y && x ? a + Math.round(H[k - W] * 10) - Math.round(H[k - W - 1] * 10) : a; a = Math.round(q) + r(); H[k] = a / 10; } } }
    { const m = em('hz'), z = this.hz = new Float32Array(m); let a = 0; for(let i = 0; i < m; i++){ a += r(); z[i] = a; } }
    const lista = (k, f) => { const m = em(k), l = []; for(let i = 0; i < m; i++) l.push(f(i)); return l; }, aneis = m => { const a = []; for(let i = 0; i < m; i++){ const furo = r(), q = r(); a.push({ furo, l: pts(q) }); } return a; };
    this.predios = lista('pr', () => { const m = r(), tipo = r(), te = r(), rh = r() / 10, cor = r(), cr = r(), top = r() / 10, mn = r() / 10, sd = r(), an = r(); return { tipo, te, rh, cor, cr, top, mn, sd, ano: an ? 1900 + an : 0, l: pts(m) }; });
    this.ruas = lista('ru', () => { const m = r(), cl = r(), w = r() / 10; return { cl: cl & 3, r: cl > 3, w, l: pts(m) }; });
    this.solo = lista('su', () => { const q = r(), m = r(); return { q, a: aneis(m) }; });
    this.agua = lista('ag', () => { const q = r(), z = r() / 100, m = r(); return { q, z, a: aneis(m) }; });
    this.arvores = lista('av', () => { const e = r(), h = r() / 2, q = pts(1)[0]; return { e, h, x: q[0], y: q[1] }; });
    this.arquib = lista('aq', () => ({ i0: r(), n: r(), lado: r(), d: r() / 10, prof: r() / 10, h: r() / 10, cob: r() }));
    this.pieres = lista('pi', () => { const q = r(), w = r() / 10, m = r(); return { q, w, l: pts(m) }; });
    this.pontes = lista('pt', () => { const w = r() / 10, cl = r(), c = r(), za = r() / 10, zb = r() / 10, m = r(); return { w, cl, c, za, zb, l: pts(m) }; });
    this.tuneis = c.tun || []; this.relevo = { p: this.alt, e: .01, H: (x, y) => this.altura(x, y), tun: this.tuneis };
  }
  /* a volta do arquivo começa na fração f da volta do jogo */
  gira(f){ const c = this.c, d = f * c.L, z = this.alt, n = z.length, o = new Float32Array(n); for(let i = 0; i < n; i++){ const u = mod(i - f * n, n), a = Math.floor(u), t = u - a; o[i] = z[a] * (1 - t) + z[(a + 1) % n] * t; } this.alt = this.relevo.p = o; const an = s => +mod(s + d, c.L).toFixed(1); c.tun = (c.tun || []).map(t => { const a = an(t[0]), e = a - t[0]; return [a, t[1] + e, t[2], (t[3] || []).map(q => [q[0], q[1] + e, q[2] + e, q[3]]), t[4], t[5]]; }); this.tuneis = this.relevo.tun = c.tun; for(const q of this.arquib) q.i0 = Math.round(mod(q.i0 + f * c.n, c.n)); this.giro = d; }
  /* a volta P, de outra época, sobre este terreno; B é a volta para a qual o arquivo foi feito. A altura vem da volta B onde as duas são a
     mesma pista e do terreno no resto; arquibancada, túnel e curva inclinada passam para o metro certo da volta antiga, ou somem se a
     pista não passava ali; prédio em cima da pista antiga sai */
  deitar(P, B){
    const c = this.c, RP = new Regua(P), RB = new Regua(B), z = this.alt, nz = z.length, k0 = (() => { let m = 1e9, k = 0; for(let i = 0; i < B.n; i++){ const d = Math.hypot(c.x - B.x[i], c.y - B.y[i]); if(d < m){ m = d; k = i; } } return k; })(), M = Math.ceil(P.L / 8), a = new Float32Array(M);
    for(let k = 0; k < M; k++){ const i = Math.floor(k / M * P.n), x = P.x[i], y = P.y[i], q = RB.em(x, y, 30, P.hd[i]), w = q ? 1 - lim((q.dist - 5) / 18, 0, 1) : 0; let h = this.altura(x, y) * 100; if(w){ const u = mod(q.i - k0, B.n) / B.n * nz, e = Math.floor(u), f = u - e; h = h * (1 - w) + w * (z[e % nz] * (1 - f) + z[(e + 1) % nz] * f); } a[k] = h; }
    const alisa = (s, g) => { const m = Math.ceil(s * 2.6), w = []; let W = 0; for(let e = -m; e <= m; e++){ const v = Math.exp(-((e / s) ** 2) / 2); w.push(v); W += v; } const o = new Float32Array(M); for(let k = 0; k < M; k++){ let v = 0; for(let e = -m; e <= m; e++) v += w[e + m] * g[mod(k + e, M)]; o[k] = v / W; } return o; };
    let o = alisa(2.4, a); /* nada de degrau: rampa de no máximo 18% */ for(let v = 0; v < 60; v++){ let ruim = 0; for(let k = 0; k < M; k++){ const j = (k + 1) % M, d = o[j] - o[k], x = Math.abs(d) - 144; if(x > 0){ ruim = 1; o[k] += Math.sign(d) * x * .5; o[j] -= Math.sign(d) * x * .5; } } if(!ruim) break; } this.alt = this.relevo.p = o;
    /* de um trecho da volta B para a volta P: [de, até] em metros, ou nulo */
    const ds = P.ds, em = s => { const i = mod(Math.round(s / B.ds) + k0, B.n), q = RP.em(B.x[i], B.y[i], 14, B.hd[i]); return q && q.sent > 0 ? q.i * ds : null; }, vai = (s0, s1) => { const u = em(s0), v = em(s1), C = s1 - s0; if(u == null || v == null) return null; const D = mod(v - u, P.L); return Math.abs(D - C) < Math.max(20, C * .2) ? [u, u + D] : null; };
    c.tun = (c.tun || []).map(t => { const v = vai(t[0], t[1]); return v && [v[0], v[1], t[2], (t[3] || []).map(q => [q[0], q[1] + v[0] - t[0], q[2] + v[0] - t[0], q[3]]), t[4], t[5]]; }).filter(Boolean);
    c.inc = (c.inc || []).map(t => { const v = vai(t[0], t[1]); return v && [v[0], v[1], t[2], t[3]]; }).filter(Boolean).concat((P.g.inc || []).map(t => [t[0], t[1], t[2], 0]));
    this.arquib = this.arquib.map(q => { const pt = k => { const i = mod(q.i0 + k + k0, B.n), h = B.hd[i]; return RP.em(B.x[i] - Math.sin(h) * q.d * q.lado, B.y[i] + Math.cos(h) * q.d * q.lado, 70, h); }, u = pt(0), m = pt(Math.round(q.n / 2)), v = pt(q.n); if(!u || !m || !v || u.sent !== v.sent) return null; const d = [u, m, v].map(e => e.d), l = Math.sign(d[1]); if(d.some(e => e * l < P.meia + 5) || Math.max(...d) - Math.min(...d) > 14) return null; const i0 = u.sent > 0 ? u.i : v.i, n = mod((u.sent > 0 ? v.i : u.i) - i0, P.n); return n < 3 || n > q.n * 1.5 ? null : { ...q, i0, n, lado: l, d: Math.min(...d.map(Math.abs)) }; }).filter(Boolean);
    /* prédio alto e sem data colado à pista de hoje é do autódromo novo (na rua, é a cidade) */ const novo = p => { if(P.tipo === 'street' || p.ano || P.ano > 2000) return false; const [x, y] = p.l[0], h = p.top - this.altura(x, y); return h > 7.5 && p.l.some(q => RB.em(q[0], q[1], 75)); };
    const lar = P.meia + 7; this.predios = this.predios.filter(p => { if(novo(p)) return false; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for(let i = 0; i < p.l.length; i++){ const [ax, ay] = p.l[i], [bx, by] = p.l[(i + 1) % p.l.length], C = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(C / 9)); for(let e = 0; e < n; e++) if(RP.em(ax + (bx - ax) * e / n, ay + (by - ay) * e / n, lar)) return false; x0 = Math.min(x0, ax); x1 = Math.max(x1, ax); y0 = Math.min(y0, ay); y1 = Math.max(y1, ay); } if(x1 - x0 > 30 && y1 - y0 > 30) for(let i = 0; i < P.n; i += 3) if(P.x[i] > x0 && P.x[i] < x1 && P.y[i] > y0 && P.y[i] < y1 && dentro(p.l, P.x[i], P.y[i])) return false; return true; });
    this.semPontes(P, RP);
    c.L = P.L; c.n = P.n; c.x = P.x[0]; c.y = P.y[0]; this.tuneis = this.relevo.tun = c.tun; this.velha = { P, B, k0, RP };
  }
  /* sai a ponte do mapa que é a própria pista antiga (a oval de Monza), e o viaduto e a passarela que ainda não existiam em cima dela */
  semPontes(P, RP = new Regua(P)){ this.pontes = this.pontes.filter(p => { let n = 0, junto = 0, cruza = 0; for(let i = 0; i < p.l.length - 1; i++){ const [ax, ay] = p.l[i], [bx, by] = p.l[i + 1], C = Math.hypot(bx - ax, by - ay), m = Math.max(1, Math.ceil(C / 6)), h = Math.atan2(by - ay, bx - ax); for(let e = 0; e <= m; e++){ n++; const q = RP.em(ax + (bx - ax) * e / m, ay + (by - ay) * e / m, 12); if(!q) continue; cruza++; if(Math.abs(Math.sin(h - P.hd[q.i])) < .4) junto++; } } return junto < n * .3 && !(cruza && P.ano < (p.cl ? 1995 : 1980)); }); }
  /* o mapa é de hoje, e a pista pode ser de ontem ou ter um pit lane que a rua não tem: sai o que ficou em cima do asfalto ou do caminho
     dos boxes (piscina, quadra, lago pequeno, prédio). Prédio suspenso ou por cima de túnel fica */
  limpar(P){
    const R = new Regua(P), B = P.box, m = P.meia, tun = i => this.tuneis.some(t => mod(i * P.ds - t[0], P.L) <= t[1] - t[0]), pit = q => { if(P.kart || !B || !(B.comp > 260)) return false; const d = B.dEm(q.i * P.ds); return d != null && Math.abs(q.d - d) < B.larg / 2 + .5; };
    const pisa = (l, f, exceto) => { const na = q => q && (Math.abs(q.d) < m + f || pit(q)) && !(exceto && tun(q.i)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for(let i = 0; i < l.length; i++){ const [ax, ay] = l[i], [bx, by] = l[(i + 1) % l.length], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 3)); x0 = Math.min(x0, ax); x1 = Math.max(x1, ax); y0 = Math.min(y0, ay); y1 = Math.max(y1, ay); if(i === 0 && !R.em(ax, ay, 260)) return false; for(let e = 0; e < n; e++) if(na(R.em(ax + (bx - ax) * e / n, ay + (by - ay) * e / n, m + 14))) return true; } if(x1 - x0 > 12 && y1 - y0 > 12) for(let i = 0; i < P.n; i += 2) if(P.x[i] > x0 && P.x[i] < x1 && P.y[i] > y0 && P.y[i] < y1 && !(exceto && tun(i)) && dentro(l, P.x[i], P.y[i])) return true; return false; };
    const ar = l => { let a = 0; for(let i = 0, j = l.length - 1; i < l.length; j = i++) a += l[j][0] * l[i][1] - l[i][0] * l[j][1]; return Math.abs(a) / 2; };
    this.solo = this.solo.filter(s => !((s.q === 5 || s.q === 7) && pisa(s.a[0].l, 1.6))); this.agua = this.agua.filter(g => !(g.q !== 0 && g.a.length && ar(g.a[0].l) < 6000 && pisa(g.a[0].l, 1.6)));
    this.predios = this.predios.filter(p => p.mn > this.altura(p.l[0][0], p.l[0][1]) + 4.5 || !pisa(p.l, .5, true));
  }
  /* a cidade no ano da corrida: o que ainda não existia sai */
  epoca(ano){ this.ano = ano; this.tuneis = (this.c.tun || []).filter(t => ano >= (t[4] || 0) && ano <= (t[5] || 9999)); this.relevo.tun = this.tuneis; this.relevo.inc = (this.c.inc || []).filter(t => ano >= (t[3] || 0)); if(ano) this.predios = this.predios.filter(p => !(p.ano > ano + 1)); /* antes das torres: o prédio sem data no mapa não passa da altura comum daquele tempo */ const c = ano && (this.c.altAno || []).find(q => ano <= q[0]); if(c) this.predios = this.predios.map((p, n) => { if(p.ano || p.tipo === 5 || p.tipo === 9) return p; let x = 0, y = 0; for(const q of p.l){ x += q[0]; y += q[1]; } const g = this.altura(x / p.l.length, y / p.l.length), H = p.top - g, m = c[1] * (.62 + .38 * ((n * 37) % 101) / 100); return H > m * 1.15 && !(p.mn > g + m * .6) ? Object.assign({}, p, { top: g + m }) : p.mn > g + m * .6 ? null : p; }).filter(Boolean); }
  /* altura do terreno em metros acima do mar */
  altura(x, y){ const [x0, y0, c, W, A] = this.c.gr, H = this.H, u = lim((x - x0) / c, 0, W - 1.001), v = lim((y - y0) / c, 0, A - 1.001), a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, k = b * W + a; return (H[k] * (1 - f) + H[k + 1] * f) * (1 - g) + (H[k + W] * (1 - f) + H[k + W + 1] * f) * g; }
  /* as serras de longe: altura na direção e distância pedidas; -99 é mar */
  serra(x, y){ const h = this.c.hz, dx = x - h.x, dy = y - h.y, r = Math.hypot(dx, dy) - h.R, R = h.r, m = R.length, a = mod(Math.atan2(dy, dx) / (2 * Math.PI), 1) * h.n, i = Math.floor(a) % h.n, j = (i + 1) % h.n, f = a - Math.floor(a); let q = 0; while(q < m - 2 && r > R[q + 1]) q++; const t = lim((r - R[q]) / (R[q + 1] - R[q]), 0, 1), z = (q, k) => this.hz[q * h.n + k], l = [[z(q, i), (1 - t) * (1 - f)], [z(q, j), (1 - t) * f], [z(q + 1, i), t * (1 - f)], [z(q + 1, j), t * f]]; let mar = 0, s = 0, w = 0; for(const [v, p] of l) if(v < -90) mar += p; else { s += v * p; w += p; } return mar > .5 ? -99 : s / (w || 1); }
  /* está dentro de um túnel? s em metros da volta; folga alarga as bocas */
  noTunel(s, folga = 0){ for(const [a, b] of this.tuneis) if(mod(s - a + folga, this.c.L) <= b - a + 2 * folga) return true; return false; }
  /* o mapa do chão: vermelho asfalto, verde planta, azul areia e terra, alfa água; e a máscara da mata */
  pintar(P, cidade, tam = 2048){
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for(let i = 0; i < P.n; i++){ x0 = Math.min(x0, P.x[i]); x1 = Math.max(x1, P.x[i]); y0 = Math.min(y0, P.y[i]); y1 = Math.max(y1, P.y[i]); } const M = 640; x0 -= M; y0 -= M; x1 += M; y1 += M; const e = tam / Math.max(x1 - x0, y1 - y0), W = Math.min(tam, Math.ceil((x1 - x0) * e / 4) * 4), H = Math.min(tam, Math.ceil((y1 - y0) * e / 4) * 4), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true }), X = x => (x - x0) * W / (x1 - x0), Y = y => (y - y0) * H / (y1 - y0), px = W / (x1 - x0); this.cx = [x0, y0, x1, y1];
    const traca = l => { g.moveTo(X(l[0][0]), Y(l[0][1])); for(let i = 1; i < l.length; i++) g.lineTo(X(l[i][0]), Y(l[i][1])); }, enche = (a, c) => { g.fillStyle = c; g.beginPath(); for(const q of a){ traca(q.l); g.closePath(); } g.fill('evenodd'); }, risca = (l, w, c) => { g.strokeStyle = c; g.lineWidth = Math.max(1.05, w * px); g.beginPath(); traca(l); g.stroke(); };
    g.lineJoin = 'round'; g.lineCap = 'round'; g.fillStyle = cidade ? '#000' : '#0f0'; g.fillRect(0, 0, W, H); const COR = { 0: '#0f0', 1: '#0f0', 2: '#00f', 3: '#000', 4: '#f00', 6: '#0a5', 7: '#000' };
    for(const s of this.solo) if(COR[s.q]) enche(s.a, COR[s.q]); for(const r of this.ruas) if(r.cl === 0 && !r.r && r.w > 5) risca(r.l, r.w + 3.6, '#000'); for(const r of this.ruas) if(r.cl === 1) risca(r.l, r.w, '#000'); for(const r of this.ruas) if(r.cl === 2) risca(r.l, r.w, '#00a'); for(const r of this.ruas) if(r.cl === 0) risca(r.l, r.w, '#f00');
    const a = g.getImageData(0, 0, W, H).data; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); for(const s of this.agua) enche(s.a, '#f00'); for(const q of this.pieres) if(q.q === 1){ if(q.w) risca(q.l, q.w, '#000'); else enche([{ l: q.l }], '#000'); } const b = g.getImageData(0, 0, W, H).data; const o = new Uint8Array(W * H * 4); for(let i = 0; i < o.length; i += 4){ o[i] = a[i]; o[i + 1] = a[i + 1]; o[i + 2] = a[i + 2]; o[i + 3] = b[i]; }
    /* a mata numa imagem menor, só para plantar e escurecer o chão */
    const m = 8, w = Math.ceil(W / m), h = Math.ceil(H / m); g.globalCompositeOperation = 'source-over'; g.setTransform(1 / m, 0, 0, 1 / m, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); for(const s of this.solo) enche(s.a, s.q === 1 ? '#f00' : '#000'); for(const r of this.ruas) if(r.cl === 0) risca(r.l, r.w + 5, '#000'); g.fillStyle = '#000'; const c = g.getImageData(0, 0, w, h).data; this.mt = { w, h, a: new Uint8Array(w * h) }; for(let i = 0; i < w * h; i++) this.mt.a[i] = c[i * 4]; this.mapa = { W, H, a: o };
    const t = new THREE.DataTexture(o, W, H, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; this.tex = t; return t;
  }
  /* lê o mapa do chão num ponto: canal 0 asfalto, 1 planta, 2 areia, 3 água (0 a 1); fora do mapa, nulo */
  le(x, y, k){ const [x0, y0, x1, y1] = this.cx, m = this.mapa, a = Math.floor((x - x0) / (x1 - x0) * m.W), b = Math.floor((y - y0) / (y1 - y0) * m.H); return a < 0 || b < 0 || a >= m.W || b >= m.H ? null : m.a[(b * m.W + a) * 4 + k] / 255; }
  /* o mesmo, mas fora do mapa vale o que está na beira dele */
  beira(x, y, k){ const [x0, y0, x1, y1] = this.cx, e = .6; return this.le(lim(x, x0 + e, x1 - e), lim(y, y0 + e, y1 - e), k) || 0; }
  mata(x, y){ const [x0, y0, x1, y1] = this.cx, m = this.mt, a = Math.floor((x - x0) / (x1 - x0) * m.w), b = Math.floor((y - y0) / (y1 - y0) * m.h); return a < 0 || b < 0 || a >= m.w || b >= m.h ? 0 : m.a[b * m.w + a] / 255; }
  /* em que água o ponto está? (nulo: em terra) */
  aguaEm(x, y){ for(const g of this.agua){ let d = false; for(const { l, furo } of g.a) if(dentro(l, x, y)) d = !furo; if(d) return g; } return null; }
  fim(){ if(this.tex) this.tex.dispose(); }
}
export function dentro(l, x, y){ let d = false; for(let i = 0, j = l.length - 1; i < l.length; j = i++) if((l[i][1] > y) !== (l[j][1] > y) && x < (l[j][0] - l[i][0]) * (y - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) d = !d; return d; }
