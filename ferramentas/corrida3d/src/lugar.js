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
export async function abrirLugar(pasta, P){
  const id = qual(P.id); if(!id || typeof fetch === 'undefined') return null;
  try { const r = await fetch(pasta + 'lugares/' + id + '.bin?v=' + LUGARES[id]); if(!r.ok) return null; let u = await r.arrayBuffer(); /* o arquivo vai compactado (há servidor que já entrega aberto) */ const q = new Uint8Array(u, 0, 2); if(q[0] === 31 && q[1] === 139){ if(typeof DecompressionStream === 'undefined') return null; u = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } const L = new Lugar(u); /* (outra configuração do circuito: o arquivo não serve) */ if(Math.abs(L.c.L - P.L) > P.L * .005) return null; if(Math.hypot(L.c.x - P.x[0], L.c.y - P.y[0]) > 6){ /* a mesma pista largando de outro ponto: tudo o que é contado em metros da volta anda junto */ let m = 1e9, k = 0; for(let i = 0; i < P.n; i++){ const d = Math.hypot(L.c.x - P.x[i], L.c.y - P.y[i]); if(d < m){ m = d; k = i; } } if(m > 6) return null; L.gira(k / P.n); } return L; } catch(e){ console.warn('lugar', e); return null; }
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
