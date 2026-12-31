/* A casca do carro fechado vista por dentro: até onde o interior pode ir. O forro, o painel e a gaiola são montados com medidas gerais da cabine; num
   carro de teto caído ou de traseira afunilada (911, 488) eles atravessavam a lataria. Aqui a pele (pintura e vidros) vira duas grades de 2 cm:
   H(x, |y|) = altura do teto, do para-brisa ou do ombro por cima do ponto, e W(x, z) = distância do meio até a porta ou o vidro do lado. */
import { M } from './kit.js';
const C = .02, SEM = 9;
export function casca(O, vidro, x0, x1, cint, alto, meia){
  const nx = Math.ceil((x1 - x0) / C) + 1, ny = Math.ceil(meia / C) + 2, nz = Math.ceil(alto / C) + 2, H = new Float32Array(nx * ny).fill(SEM), W = new Float32Array(nx * nz).fill(SEM), piso = cint - .32;
  /* cada triângulo pinta as células que cobre; em cada uma fica a chapa mais próxima de quem está dentro */
  const risca = (s, o, G, n2, k, v, serve) => { const a0 = s[o], a1 = Math.abs(s[o + k]), a2 = Math.abs(s[o + v]), b0 = s[o + 3], b1 = Math.abs(s[o + 3 + k]), b2 = Math.abs(s[o + 3 + v]), c0 = s[o + 6], c1 = Math.abs(s[o + 6 + k]), c2 = Math.abs(s[o + 6 + v]);
    const i0 = Math.max(0, Math.floor((Math.min(a0, b0, c0) - x0) / C)), i1 = Math.min(nx - 1, Math.ceil((Math.max(a0, b0, c0) - x0) / C)), j0 = Math.max(0, Math.floor(Math.min(a1, b1, c1) / C)), j1 = Math.min(n2 - 1, Math.ceil(Math.max(a1, b1, c1) / C)), D = (b0 - a0) * (c1 - a1) - (b1 - a1) * (c0 - a0); if(i1 < i0 || j1 < j0 || Math.abs(D) < 1e-9) return;
    for(let i = i0; i <= i1; i++) for(let j = j0; j <= j1; j++){ const x = x0 + i * C - a0, y = j * C - a1, u = (x * (c1 - a1) - y * (c0 - a0)) / D, w = (y * (b0 - a0) - x * (b1 - a1)) / D; if(u < -.02 || w < -.02 || u + w > 1.02) continue; const h = a2 + u * (b2 - a2) + w * (c2 - a2); if(serve(h) && h < G[i * n2 + j]) G[i * n2 + j] = h; } };
  /* cada chapa conta só na grade em que ela é vista de frente: a deitada é teto, a em pé é parede */
  const poe = (s, o) => { if(Math.max(s[o], s[o + 3], s[o + 6]) < x0 || Math.min(s[o], s[o + 3], s[o + 6]) > x1) return; const ax = s[o + 3] - s[o], ay = s[o + 4] - s[o + 1], az = s[o + 5] - s[o + 2], bx = s[o + 6] - s[o], by = s[o + 7] - s[o + 1], bz = s[o + 8] - s[o + 2], ny_ = Math.abs(az * bx - ax * bz), nz_ = Math.abs(ax * by - ay * bx), l = Math.hypot(ny_, nz_, ay * bz - az * by) || 1;
    if(nz_ > l * .30) risca(s, o, H, ny, 1, 2, h => h > piso); if(ny_ > l * .42) risca(s, o, W, nz, 2, 1, h => h > .30); };
  for(let f = 0; f < O.m.length; f++) if(O.m[f] === M.PINT && (!O.r[f] || O.r[f] === 'lado')) poe(O.p, f * 9); for(let i = 0; i < vidro.length; i += 9) poe(vidro, i);
  /* entre as quatro células em volta; onde falta alguma (na beira da chapa), a menor das que há */
  const le = (G, n2, x, v) => { const i = Math.floor((x - x0) / C), j = Math.floor(v / C); if(i < 0 || i >= nx - 1 || j < 0 || j >= n2 - 1) return SEM; const o = i * n2 + j, a = G[o], b = G[o + 1], c = G[o + n2], d = G[o + n2 + 1], m = Math.min(a, b, c, d); if(Math.max(a, b, c, d) - m > .12) return m; const u = (x - x0) / C - i, w = v / C - j; return (a * (1 - w) + b * w) * (1 - u) + (c * (1 - w) + d * w) * u; };
  const S = {
    H: (x, y) => le(H, ny, x, Math.abs(y)), W: (x, z) => le(W, nz, x, z),
    /* o ponto trazido para dentro, com folga f */
    ponto(p, f){ let [x, y, z] = p; const w = S.W(x, z) - f; if(Math.abs(y) > w && w > .05) y = Math.sign(y) * w; const h = S.H(x, y) - f; if(z > h && h > piso - .1) z = h; return [x, y, z]; },
    /* tubo que acompanha a lataria por dentro em vez de furá-la */
    trilho(P, f){ const o = [P[0]]; for(let i = 1; i < P.length; i++){ const a = P[i - 1], b = P[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .05)); for(let k = 1; k <= n; k++) o.push(a.map((v, j) => v + (b[j] - v) * k / n)); }
      let q = o.map(p => S.ponto(p, f)); if(!q.some((p, i) => Math.hypot(p[1] - o[i][1], p[2] - o[i][2]) > .002)) return P; for(let r = 0; r < 4; r++) q = q.map((p, i) => i && i < q.length - 1 ? S.ponto(p.map((v, j) => j ? (q[i - 1][j] + 2 * v + q[i + 1][j]) / 4 : v), f) : p); return q; },
    /* o que já foi montado, do triângulo "de" em diante */
    encolhe(O, de, f = .008){ let n = 0; for(let i = de * 9; i < O.p.length; i += 3){ const a = [O.p[i], O.p[i + 1], O.p[i + 2]], b = S.ponto(a, f); if(b[1] !== a[1] || b[2] !== a[2]){ O.p[i + 1] = b[1]; O.p[i + 2] = b[2]; n++; } } return n; }
  }; return S;
}
