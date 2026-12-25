/* O telhado das arquibancadas e a fachada dos boxes que só aquele autódromo tem. O resto usa o desenho comum. */
import { T as K } from './bloco.js';
/* forma: serra (Fuji), onda (Istambul), asa (Índia, Coreia), trelica (Hungria). de/ate: os anos em que era assim */
const ARQ = {
  jp: { forma: 'serra', mod: 10.5, cor: '#f1f3f4', baixo: '#c3c8cc', banco: ['#5d6874', '#6a7682'], de: 2005 },
  tr: { forma: 'onda', mod: 15, sobe: 2.4, cor: '#f4f4f0', baixo: '#dcdcd6', banco: ['#2f62b5', '#2f62b5', '#e08a2c', '#d8452e', '#e6b83a'] },
  in: { forma: 'asa', cor: '#d3d7da', baixo: '#aeb4b9', banco: ['#d9dcdd', '#c9402e', '#2f8f52'] },
  kr: { forma: 'asa', cor: '#eceef0', baixo: '#b9bfc4', banco: ['#3a5f9a', '#c9ced3'] },
  hu: { forma: 'trelica', viga: '#2f7a4c', cor: '#e4e6e4', banco: ['#2c2f33'], ate: 2024 },
  cn: { banco: ['#c0272d', '#d9dbde'] }, es_cat: { banco: ['#c9372c', '#eceae4'], forro: '#7b8084', nome: ['Barcelona', '#4c5054', '#f4f5f5'] }, it: { banco: ['#2f7a4c', '#e9e7e0', '#c9372c'] },
  bh: { banco: ['#c0272d', '#eceae4'] }, nl: { banco: ['#e07a1f', '#d9dbde'], nome: ['ZANDVOORT', '#1c2f45', '#ffffff'], de: 2020 },
  pt_est: { banco: ['#3a6cb4', '#cfdcea'], forro: '#c9d3dd', nome: ['Estoril', '#1f3f7a', '#ffffff'] }, es_jer: { banco: ['#d9dbde', '#c9372c'], nome: ['JEREZ', '#c4262e', '#ffffff'], de: 1992 }, de_hoc: { banco: ['#c9ccd0', '#8f979d'], nome: ['HOCKENHEIMRING', '#23272b', '#ffffff'] },
  za: { banco: ['#b9bcc0'], nome: ['KYALAMI', '#2b2e33', '#ffffff'], de: 2015 }, fr_ric: { banco: ['#2f6fc0', '#d9dbde', '#c9372c'], nome: ['PAUL RICARD', '#1d3f86', '#ffffff'], de: 2002 }, es_mad: { nome: ['MADRING', '#c4262e', '#ffffff'] }, us_cot: { banco: ['#9aa1a8'] }, be: { banco: ['#3b6ea8', '#c9a63a'] }, au_ade: { banco: ['#8d9399'] }
};
/* lajes: a cor de cada andar dos boxes, de baixo para cima; arcos: a fachada em arcos com painéis cor de tijolo */
const BOXES = {
  in: { lajes: ['#f3f4f2', '#2f8f52', '#f3f4f2', '#e0692f'], andares: 4 },
  tr: { arcos: '#a84a30', lajes: ['#f4f2ec', '#f4f2ec'], andares: 3 }
};
const vale = (t, ano) => t && (!t.de || ano >= t.de) && (!t.ate || ano <= t.ate) ? t : null;
/* nestas, os boxes de verdade vêm no arquivo dos marcos */
const DO_MARCO = { fr_rei: {}, gb_ain: {} };
export const boxesDoMarco = (id, ano) => !!vale(DO_MARCO[id], ano);
export const estiloArq = (id, ano) => vale(ARQ[id], ano), estiloBoxes = (id, ano) => vale(BOXES[id], ano);
/* o telhado desenhado em módulos ao longo da arquibancada. a: a arquibancada, u o comprimento, D o fundo, d0 onde o telhado começa,
   ht a altura atrás, hf na frente. Devolve a altura máxima, para a sombra e para as câmeras */
export function telhado(C, t, est, u, D, d0, ht, hf){
  const Dt = D + 1.2, P = (q, d, h) => { const o = C.ponta(est, 0, Math.max(.01, Math.min(u - .01, q)), d); return o ? [o[0], o[1] + h, o[2]] : null; }, face = (a, b, c, d, cor, baixo, tp = K.LISO) => { if(!a || !b || !c || !d) return; const B = C.b(a); B.quad(a, b, c, d, cor, tp); B.quad(b, a, d, c, baixo, tp); };
  const n = Math.max(1, Math.round(u / (t.mod || 12))), m = u / n; let topo = hf;
  if(t.forma === 'serra'){ topo = hf + 3; for(let k = 0; k < n; k++){ const q0 = k * m, q1 = q0 + m, f0 = d0 + .4, f1 = d0 - 2.6; const a = P(q0, f0, hf - .3), b = P(q1, f1, hf + 2.5), c = P(q1, Dt, ht + 1.3), d = P(q0, Dt, ht); face(a, b, c, d, t.cor, t.baixo, K.CHAPA); /* o dente cai a pique até o começo do próximo */ face(P(q1, f0, hf - .3), P(q1, Dt, ht), P(q1, Dt, ht + 1.3), P(q1, f1, hf + 2.5), '#d3d8dc', '#aab0b5'); if(a) C.b(a).som(a, b, c, d); } return topo; }
  if(t.forma === 'onda'){ const S = 7, A = t.sobe || 2; topo = hf + A; for(let k = 0; k < n; k++) for(let j = 0; j < S; j++){ const f = [j / S, (j + 1) / S], w = f.map(x => Math.sin(x * Math.PI)), q = f.map(x => (k + x) * m), L = [[d0 - 1.4, hf, 1], [d0 + (Dt - d0) * .45, (hf + ht) / 2 + .2, .8], [Dt, ht, .42]]; for(let r = 0; r < 2; r++){ const e = (x, i) => P(q[i], L[x][0] - (x ? 0 : w[i] * .9), L[x][1] + A * w[i] * L[x][2]); const a = e(r, 0), b = e(r, 1), c = e(r + 1, 1), d = e(r + 1, 0); face(a, b, c, d, t.cor, t.baixo, K.PANO); if(a && j % 2 === 0) C.b(a).som(a, P(q[1] + m / S, L[r][0], L[r][1] + A * .8), P(q[1] + m / S, L[r + 1][0], L[r + 1][1] + A * .5), d); } } return topo; }
  if(t.forma === 'asa'){ topo = hf + 5.4; const pf = [[Dt + 1.6, ht - .6], [Dt - (Dt - d0) * .25, ht + 1.6], [d0 + (Dt - d0) * .35, hf + 2.4], [d0 - 1, hf + 4], [d0 - 6.5, hf + 5]], esp = [.3, 1.1, 1.3, .9, .2], cm = Math.max(2, Math.round(u / 12)); for(let k = 0; k < cm; k++){ const q0 = u * k / cm, q1 = u * (k + 1) / cm; for(let r = 0; r < pf.length - 1; r++){ const [da, ha] = pf[r], [db, hb] = pf[r + 1]; const a = P(q0, da, ha), b = P(q1, da, ha), c = P(q1, db, hb), d = P(q0, db, hb); face(a, b, c, d, t.baixo, t.baixo, K.LISO); const x = P(q0, da, ha + esp[r]), y = P(q1, da, ha + esp[r]), z = P(q1, db, hb + esp[r + 1]), w = P(q0, db, hb + esp[r + 1]); face(x, y, z, w, t.cor, t.cor, K.CHAPA); if(a) C.b(a).som(x, y, z, w); } } for(const q of [.02, u - .02]) for(let r = 0; r < pf.length - 1; r++){ const [da, ha] = pf[r], [db, hb] = pf[r + 1]; face(P(q, da, ha), P(q, db, hb), P(q, db, hb + esp[r + 1]), P(q, da, ha + esp[r]), t.cor, t.cor); } return topo; }
  return 0;
}
/* polígono em pé na frente dos boxes, virado para a pista. pts = [[a, h], ...]; q o recuo */
function pano(b, F, lado, q, pts, cor, t){ const l = lado * q, s = -lado, n0 = F.p(0, 0, 0), n1 = F.p(0, 0, s), n = [n1[0] - n0[0], 0, n1[2] - n0[2]], c = [1, 3, 5].map(i => parseInt(cor.slice(i, i + 2), 16)); let ar = 0; for(let i = 0, j = pts.length - 1; i < pts.length; j = i++) ar += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1]; const o = ((ar > 0) === (s > 0) ? pts.slice().reverse() : pts).map(p => { const v = F.p(p[0], p[1], l); return b.v(v[0], v[1], v[2], n[0], 0, n[2], p[0], p[1], c, t); }); for(let i = 1; i < o.length - 1; i++) b.tri(o[0], o[i], o[i + 1]); }
/* os andares que só aquele prédio tem, em cima das garagens. cx: a caixa do módulo; h meia largura; h1 o piso do primeiro andar; h2 a laje de cima */
export function andaresBoxes(C, t, { F, b, lado, cx, h, h1, h2, k }){
  if(t.arcos){ /* Istambul: arcos altos de vidro azul em parede branca, com um painel cor de tijolo a cada quatro módulos */
    const alto = 7.4, cheio = k % 4 === 3; cx(-h, h, h2 + .45, h1 + alto, .2, 14.4, cheio ? t.arcos : t.lajes[0], K.LISO); const w = 9.6, r = w / 2, p0 = h1 + .4, p = [[-r, p0], [r, p0]]; for(let j = 0; j <= 12; j++){ const g = j / 12 * Math.PI; p.push([Math.cos(g) * r, p0 + 2.6 + Math.sin(g) * 3.4]); }
    if(!cheio){ pano(b, F, lado, .12, p.map(q => [q[0] * 1.09, q[1] + (q[1] > p0 + 1 ? .35 : 0)]), '#ffffff', K.LISO); pano(b, F, lado, .08, p, '#2f5f9a', K.VIDRO); for(const a of [-1.6, 1.6]) cx(a - .07, a + .07, p0, p0 + 5.6, -.02, .1, '#f4f2ec', K.LISO, { som: false }); } else for(const a of [-3.1, 3.1]) pano(b, F, lado, .12, [[a - 1.5, p0], [a + 1.5, p0], [a + 1.5, p0 + 4.9], [a - 1.5, p0 + 4.9]], '#27405f', K.VIDRO);
    cx(-h, h, h1 + alto, h1 + alto + .7, -.7, 14.8, '#f4f2ec', K.LISO, { sem: '+fundo' }); return h1 + alto + .7;
  }
  let y = h2 + .45; for(let a = 1; a < t.andares; a++){ const cor = t.lajes[a % t.lajes.length], fr = a % 2 ? -1.2 : -2.6; cx(-h, h, y, y + 2.9, 2.6, 14.2, '#3d4a55', K.VIDRO); cx(-h, h, y + 2.9, y + 4.3, fr, 15.2, cor, K.LISO, { sem: '+fundo', cB: '#c4c9cd' }); y += 4.3; } return y;
}
