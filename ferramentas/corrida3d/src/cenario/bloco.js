/* Corrida 3D: junta as peças do cenário em blocos do mundo (células de 160 m), prontos para o recorte da câmera. */
import * as THREE from 'three';
class Lista { constructor(T, n){ this.a = new T(n); this.n = 0; } cabe(q){ if(this.n + q > this.a.length){ const b = new this.a.constructor(Math.max(this.a.length * 2, this.n + q)); b.set(this.a); this.a = b; } } fim(){ return this.a.slice(0, this.n); } }
const memo = new Map(), rgb = h => { if(typeof h !== 'string') return h; let c = memo.get(h); if(!c){ const q = h[0] === '#' ? h.slice(1) : 'cccccc', f = q.length === 3 ? q.split('').map(x => x + x).join('') : q; c = [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)]; memo.set(h, c); } return c; };
export const T = { LISO: 0, METAL: 1, CONC: 2, VIDRO: 3, FACHADA: 4, PLACA: 5, CHAPA: 6, PNEU: 7, LUZ: 8, PALHA: 9, MADEIRA: 10, PANO: 11, ESCURO: 12, TELA: 13, TRELICA: 14, BANCO: 15, MATO: 16, TELHA: 17, TINTA: 18, TIJOLO: 19, SACADA: 20, HOTEL: 21, GARAGEM: 22, PEDRA: 23, LED: 24, PISCINA: 25, PALACIO: 26, ESFERA: 27, TORRE: 28, JATO: 29, TELAO: 30, ACESO: 31, ARCOIRIS: 32, LETRA: 33, NEON: 34 };
/* uma peça com frente: a = ao longo, h = para cima, l = para a esquerda (rumo do mundo 2D) */
export function eixo(x, y, z, rumo){ const c = Math.cos(rumo), s = Math.sin(rumo); return { x, y, z, c, s, rumo, p(a, h, l){ return [x + a * c - l * s, y + h, z - a * s - l * c]; } }; }
export class Bloco {
  constructor(){ this.p = new Lista(Float32Array, 6000); this.n = new Lista(Int8Array, 8000); this.u = new Lista(Float32Array, 4000); this.c = new Lista(Uint8Array, 8000); this.i = new Lista(Uint32Array, 6000); this.sp = new Lista(Float32Array, 1500); this.si = new Lista(Uint32Array, 1500); this.nv = 0; this.ns = 0; }
  v(x, y, z, nx, ny, nz, u, w, c, t){ const P = this.p, N = this.n, U = this.u, C = this.c; P.cabe(3); P.a[P.n++] = x; P.a[P.n++] = y; P.a[P.n++] = z; N.cabe(4); N.a[N.n++] = nx * 127; N.a[N.n++] = ny * 127; N.a[N.n++] = nz * 127; N.a[N.n++] = 0; U.cabe(2); U.a[U.n++] = u; U.a[U.n++] = w; C.cabe(4); C.a[C.n++] = c[0]; C.a[C.n++] = c[1]; C.a[C.n++] = c[2]; C.a[C.n++] = t; return this.nv++; }
  tri(a, b, c){ const I = this.i; I.cabe(3); I.a[I.n++] = a; I.a[I.n++] = b; I.a[I.n++] = c; }
  quad(a, b, c, d, cor, t, uv, som){
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0]; const l = Math.hypot(nx, ny, nz); if(l < 1e-9) return; nx /= l; ny /= l; nz /= l; const k = rgb(cor);
    if(!uv){ const L = Math.hypot(...e), H = Math.hypot(...f); uv = [0, 0, L, 0, L, H, 0, H]; } const o = this.v(a[0], a[1], a[2], nx, ny, nz, uv[0], uv[1], k, t); this.v(b[0], b[1], b[2], nx, ny, nz, uv[2], uv[3], k, t); this.v(c[0], c[1], c[2], nx, ny, nz, uv[4], uv[5], k, t); this.v(d[0], d[1], d[2], nx, ny, nz, uv[6], uv[7], k, t); this.tri(o, o + 1, o + 2); this.tri(o, o + 2, o + 3); if(som) this.som(a, b, c, d);
  }
  som(a, b, c, d){ const S = this.sp, I = this.si; S.cabe(12); for(const q of [a, b, c, d]){ S.a[S.n++] = q[0]; S.a[S.n++] = q[1]; S.a[S.n++] = q[2]; } I.cabe(6); const o = this.ns; for(const q of [0, 1, 2, 0, 2, 3]) I.a[I.n++] = o + q; this.ns += 4; }
  /* caixa no eixo F. o: { som, sem:'fundo topo frente tras esq dir', tT (tipo do topo), cT (cor do topo), uv0 (desloca) } */
  caixa(F, a0, a1, h0, h1, l0, l1, cor, t, o = {}){
    const p = (a, h, l) => F.p(a, h, l), s = o.sem || '', A = a1 - a0, H = h1 - h0, W = l1 - l0, k = o.som !== false, x0 = o.x0 || 0, v0 = h0 + (o.y0 || 0), v1 = h1 + (o.y0 || 0);
    if(!s.includes('dir')) this.quad(p(a0, h0, l0), p(a1, h0, l0), p(a1, h1, l0), p(a0, h1, l0), o.cD || cor, o.tD != null ? o.tD : t, [x0, v0, x0 + A, v0, x0 + A, v1, x0, v1], k);
    if(!s.includes('esq')) this.quad(p(a1, h0, l1), p(a0, h0, l1), p(a0, h1, l1), p(a1, h1, l1), o.cE || cor, o.tE != null ? o.tE : t, [x0, v0, x0 + A, v0, x0 + A, v1, x0, v1], k);
    if(!s.includes('frente')) this.quad(p(a1, h0, l0), p(a1, h0, l1), p(a1, h1, l1), p(a1, h1, l0), cor, t, [0, v0, W, v0, W, v1, 0, v1], k);
    if(!s.includes('tras')) this.quad(p(a0, h0, l1), p(a0, h0, l0), p(a0, h1, l0), p(a0, h1, l1), cor, t, [0, v0, W, v0, W, v1, 0, v1], k);
    if(!s.includes('topo')) this.quad(p(a0, h1, l0), p(a1, h1, l0), p(a1, h1, l1), p(a0, h1, l1), o.cT || cor, o.tT != null ? o.tT : t, [0, 0, A, 0, A, W, 0, W], k);
    if(s.includes('+fundo')) this.quad(p(a0, h0, l1), p(a1, h0, l1), p(a1, h0, l0), p(a0, h0, l0), o.cB || cor, o.tB != null ? o.tB : t, [0, 0, A, 0, A, W, 0, W]);
  }
  /* estica um perfil ao longo das estações. est: [{ x, y, z, nx, nz, u }] (n = para fora da pista); perfil: [[d, h], ...] de baixo (lado da pista) para trás;
     por trecho: cor e tipo (valor único ou lista) */
  tira(est, perfil, cor, tipo, o = {}){
    const vira = o.vira, m = perfil.length, L = [0]; for(let j = 1; j < m; j++) L.push(L[j - 1] + Math.hypot(perfil[j][0] - perfil[j - 1][0], perfil[j][1] - perfil[j - 1][1]));
    const nn = []; for(let j = 0; j < m - 1; j++){ const a = perfil[j + 1][0] - perfil[j][0], b = perfil[j + 1][1] - perfil[j][1], l = Math.hypot(a, b) || 1; nn.push([-b / l, a / l]); }
    for(let j = 0; j < m - 1; j++){
      const t = Array.isArray(tipo) ? tipo[j] : tipo; if(t == null) continue; const c = rgb(Array.isArray(cor) ? cor[j] : cor); let n0 = nn[j], n1 = nn[j]; if(o.liso){ const f = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }; if(j) n0 = f(nn[j - 1], nn[j]); if(j < m - 2) n1 = f(nn[j], nn[j + 1]); }
      const v0 = o.v0 != null ? o.v0 : L[j], v1 = o.v1 != null ? o.v1 : L[j + 1]; let ant = -1;
      for(let k = 0; k < est.length; k++){ const e = est[k], a = perfil[j], b = perfil[j + 1], i = this.v(e.x + e.nx * a[0], e.y + a[1], e.z + e.nz * a[0], e.nx * n0[0], n0[1], e.nz * n0[0], e.u, v0, c, t); this.v(e.x + e.nx * b[0], e.y + b[1], e.z + e.nz * b[0], e.nx * n1[0], n1[1], e.nz * n1[0], e.u, v1, c, t); if(ant >= 0){ if(vira){ this.tri(ant, ant + 1, i); this.tri(i, ant + 1, i + 1); } else { this.tri(ant, i, ant + 1); this.tri(ant + 1, i, i + 1); } } ant = i; }
    }
    if(o.som){ const [d0, h0, h1] = o.som; for(let k = 1; k < est.length; k++){ const a = est[k - 1], b = est[k]; this.som([a.x + a.nx * d0, a.y + h0, a.z + a.nz * d0], [b.x + b.nx * d0, b.y + h0, b.z + b.nz * d0], [b.x + b.nx * d0, b.y + h1, b.z + b.nz * d0], [a.x + a.nx * d0, a.y + h1, a.z + a.nz * d0]); } }
  }
  /* cano entre dois pontos */
  cano(a, b, r, cor, t, n = 5, som){ const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); if(L < 1e-4) return; const w = d.map(q => q / L), ref = Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let e = [w[1] * ref[2] - w[2] * ref[1], w[2] * ref[0] - w[0] * ref[2], w[0] * ref[1] - w[1] * ref[0]]; const q = Math.hypot(...e); e = e.map(x => x / q); const f = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]], c = rgb(cor); let ant = -1, o = -1;
    for(let k = 0; k <= n; k++){ const g = k / n * 6.2831853, x = Math.cos(g), y = Math.sin(g), nx = e[0] * x + f[0] * y, ny = e[1] * x + f[1] * y, nz = e[2] * x + f[2] * y, i = this.v(a[0] + nx * r, a[1] + ny * r, a[2] + nz * r, nx, ny, nz, k / n * 6.28 * r, 0, c, t); this.v(b[0] + nx * r, b[1] + ny * r, b[2] + nz * r, nx, ny, nz, k / n * 6.28 * r, L, c, t); if(ant >= 0){ this.tri(ant, i, ant + 1); this.tri(ant + 1, i, i + 1); } ant = i; } if(som) this.som([a[0] - e[0] * r, a[1] - e[1] * r, a[2] - e[2] * r], [a[0] + e[0] * r, a[1] + e[1] * r, a[2] + e[2] * r], [b[0] + e[0] * r, b[1] + e[1] * r, b[2] + e[2] * r], [b[0] - e[0] * r, b[1] - e[1] * r, b[2] - e[2] * r]); }
  geo(){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p.fim(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.n.fim(), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.u.fim(), 2)); g.setAttribute('aC', new THREE.BufferAttribute(this.c.fim(), 4, false)); const I = this.i.fim(); g.setIndex(new THREE.BufferAttribute(this.nv > 65535 ? I : new Uint16Array(I), 1)); g.computeBoundingSphere(); return g; }
  geoS(){ if(!this.ns) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.sp.fim(), 3)); const I = this.si.fim(); g.setIndex(new THREE.BufferAttribute(this.ns > 65535 ? I : new Uint16Array(I), 1)); g.computeBoundingSphere(); return g; }
}
export class Mapa { constructor(cel = 160){ this.cel = cel; this.m = new Map(); } em(x, z){ const k = Math.floor(x / this.cel) + ',' + Math.floor(z / this.cel); let b = this.m.get(k); if(!b) this.m.set(k, b = new Bloco()); return b; } todos(){ return [...this.m.values()].filter(b => b.nv || b.ns); } }
