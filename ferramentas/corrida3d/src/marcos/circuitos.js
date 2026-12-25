/* A terceira leva: o disco de Jerez por cima da reta, a torre d'água de Zandvoort, os painéis no barranco de Brands Hatch */
import { ferramentas } from './util.js';
import { dunlop } from './autodromos.js';
/* ── Jerez: o "disco voador", o salão redondo de vidro pendurado sobre a reta desde 2002 ── */
export function jerez(C, H){
  const U = ferramentas(C, H), { K } = U; if(C.ano < 2002) return;
  const x = -4.5, y = 203.5, hd = U.margem(152, 1, 0).hd, F = U.no(x, y, hd), b = C.b(F), z = U.chao(x, y), T = U.T, lx = -Math.sin(hd), ly = Math.cos(hd); U.tira([x, y, 18]);
  const anel = (pf, cor, t, o) => U.girado(b, x, z, y, pf, cor, t, 44, o);
  anel([[.1, 11], [9, 11.1], [14.2, 12.2], [16.6, 13.6]], '#d5d9dc', K.LISO); anel([[16.6, 13.6], [17.1, 14.1], [16.9, 14.6]], '#f3f4f5', K.LISO); anel([[16.2, 14.6], [16.7, 17.6]], '#5f7f95', K.VIDRO);
  anel([[17.3, 17.5], [17.9, 18], [17.2, 18.5]], '#f3f4f5', K.LISO); anel([[17.2, 18.5], [12, 19.9], [6, 20.8], [.1, 21.1]], '#e9ebec', K.CHAPA);
  for(let k = 0; k < 22; k++){ const a = k / 22 * 6.28319, c = Math.cos(a), s = Math.sin(a), h = z; b.cano([x + c * 16.25, h + 14.5, -(y + s * 16.25)], [x + c * 16.75, h + 17.6, -(y + s * 16.75)], .09, '#eceeef', K.METAL, 5); }
  /* os pilares, um de cada lado da pista, fora do muro */
  for(const l of [1, -1]){ const m = U.margem(152, l, 2.2), G = U.no(m.x, m.y, hd); for(const e of [-3.4, 3.4]) b.cano(G.p(e, -2, 0), F.p(e * 1.5, 12 + F.y * 0, l * 9), .62, '#e4e6e7', K.LISO, 12, true); }
  /* o braço que liga o salão ao prédio dos boxes */
  const q = [[-35, 188.3], [-24.5, 190.6], [-22.3, 202.6], [-34.5, 194.8]], cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4, G = H.eixo(cx, z, -cy, Math.atan2(y - cy, x - cx)); b.caixa(G, -11, 8, 13.2, 17.4, -2.6, 2.6, '#e9ebec', K.LISO); b.caixa(G, -10.8, 7.8, 14.3, 16.6, -2.66, 2.66, '#5f7f95', K.VIDRO, { sem: 'topo' }); b.caixa(G, -12.5, -8.5, -3, 18.6, -2.9, 2.9, '#dfe2e4', K.LISO);
  for(const s of [-1, 1]){ const P = H.eixo(x + Math.cos(hd) * s * 17.25, z, -(y + Math.sin(hd) * s * 17.25), hd + Math.PI / 2); U.letreiro(b, P, 0, 0, 17.9, 6, 'JEREZ', '#c4262e', '#ffffff', 0, -s); }
}
/* ── Zandvoort: a torre d'água de tijolo, no meio da vila, com o andar de vidro no alto ── */
export function zandvoort(C, H){
  const U = ferramentas(C, H), { K } = U; if(C.ano < 1952) return; const x = -1079, y = -1721, F = U.no(x, y, .62), b = C.celL.em(x, -y); U.tira([x, y, 16]);
  b.caixa(F, -5.6, 5.6, -3, 37, -5.6, 5.6, '#a5674a', K.TIJOLO); b.caixa(F, -6.8, 6.8, 37, 43, -6.8, 6.8, '#b06f50', K.TIJOLO); b.caixa(F, -6.4, 6.4, 43, 46.2, -6.4, 6.4, '#6f8794', K.VIDRO); b.caixa(F, -7.1, 7.1, 46.2, 47, -7.1, 7.1, '#e8e6df', K.LISO); b.cano(F.p(0, 47, 0), F.p(0, 55, 0), .2, '#dfe2e4', K.METAL, 5, true);
}
/* ── Brands Hatch: os painéis de propaganda em pé no alto do South Bank, atrás dos carros da torcida ── */
export function brands(C, H){
  const U = ferramentas(C, H), { K } = U; if(C.ano < 1966 || C.ano > 1992) return; let n = 0;
  for(const [s0, s1, l, fora] of [[700, 985, -1, 27], [392, 540, 1, 24]]) for(let s = s0; s < s1; s += 15.5){
    const m = U.margem(s, l, fora); if(C.noPredio(m.x, m.y, 6) || !C.livre(m.x, m.y, 9)) continue; const c = U.margem(s, l, 0), F = U.no(m.x, m.y, Math.atan2(c.y - m.y, c.x - m.x) + Math.PI / 2), b = C.b(F), uv = C.uvM[(n * 5 + 2) % C.uvM.length], L = 12, A = 3, h = 4.6; n++;
    /* o eixo fica com o lado direito virado para a pista */
    for(const a of [-5.2, 0, 5.2]){ b.cano(F.p(a, -2, .3), F.p(a, h + A, .3), .13, '#6d675c', K.MADEIRA, 5); b.cano(F.p(a, -1, 2.6), F.p(a, h + A * .6, .3), .09, '#6d675c', K.MADEIRA, 4); }
    b.caixa(F, -L / 2 - .18, L / 2 + .18, h - .18, h + A + .18, .02, .2, '#e9e5d8', K.MADEIRA); const v = [[-L / 2, h], [L / 2, h], [L / 2, h + A], [-L / 2, h + A]].map(p => F.p(p[0], p[1], -.02)), uvq = [uv[0], uv[3], uv[2], uv[3], uv[2], uv[1], uv[0], uv[1]]; b.quad(v[0], v[1], v[2], v[3], '#ffffff', K.PLACA, uvq);
  }
}
/* ── Donington: a ponte Dunlop em forma de meio pneu, na reta Starkey ── */
export function donington(C, H){ if(C.ano >= 1977) dunlop(C, H, 2440, { cor: '#f0d640' }); }
/* ── Mosport: a ponte branca de letras vermelhas, na descida para a última curva ── */
export function mosport(C, H){ if(C.ano < 2012) return; const n = C.at.texto('CANADIAN TIRE', '#eceae4', '#c8202b', { f: .7 }); C.arco(3940, 5.8, 2.4, { larg: 2, fechado: 1, cor: '#eceae4', placas: [n, n] }); }
