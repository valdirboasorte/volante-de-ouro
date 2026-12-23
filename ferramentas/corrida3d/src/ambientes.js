/* Corrida 3D: a hora e o tempo de cada corrida. O tema da pista (temas2d.js) diz o lugar;
   aqui ele vira céu, posição e cor do sol, névoa, exposição e o tom do filme. */
import { hashTxt } from './terreno.js';
const A = {
  limpo:   { ceu: 'limpo',   solEl: 47, solE: [13.5, 12.6, 11.0], nevoa: [.00022, .010, 1], ganho: 1.05 },
  nuvens:  { ceu: 'nuvens',  solEl: 50, solE: [13.0, 12.2, 10.9], nevoa: [.00024, .010, 1], ganho: 1.05 },
  alto:    { ceu: 'nuvens',  solEl: 62, solE: [14.0, 13.3, 12.1], nevoa: [.00020, .010, 1], ganho: 1.1 },
  tarde:   { ceu: 'tarde',   solEl: 21, solE: [13.2, 10.2, 6.9], nevoa: [.00042, .012, 1], ganho: .92, tomB: [1.045, 1, .95] },
  vento:   { ceu: 'vento',   solEl: 15, solE: [12.2, 8.9, 5.6], nevoa: [.00050, .013, 1], ganho: .95, tomB: [1.05, 1, .94] },
  ouro:    { ceu: 'tarde2',  solEl: 9,  solE: [10.8, 6.9, 3.5], nevoa: [.00070, .014, 1], ganho: .95, tomB: [1.06, 1, .92] },
  porsol:  { ceu: 'porsol',  solEl: 5,  solE: [5.6, 3.0, 1.5], nevoa: [.00060, .013, 1], ganho: .95, disco: .5 },
  nublado: { ceu: 'nublado', solEl: 48, solE: [2.4, 2.35, 2.3], nevoa: [.00060, .010, 1], ganho: 1.25, disco: 0 },
  chuva:   { ceu: 'chuva',   solEl: 50, solE: [.9, .92, .95], nevoa: [.0019, .009, 1], ganho: 1.1, disco: 0, tinta: [.94, .98, 1.04] },
  crepusculo: { ceu: 'crepusculo', solEl: 24, solE: [1.1, .95, .9], nevoa: [.00055, .012, 1], ganho: .26, disco: 0, tinta: [.92, .94, 1.12], noite: .7 },
  noite:   { ceu: 'noite',   solEl: 58, solE: [1.9, 1.85, 1.75], nevoa: [.0006, .012, 1], ganho: .028, disco: 0, tinta: [.80, .92, 1.25], noite: 1 }
};
/* o: { molhado 0..1, tipo da sessão, semente } */
export function ambienteDe(P, tema, o = {}){
  const h = hashTxt(P.id + (P.ano || 0) + (o.semente || '')), w = o.molhado || 0; let n;
  if(tema.noite >= 1) n = 'noite'; else if(tema.noite > 0) n = w > .4 ? 'nublado' : 'crepusculo';
  else if(w > .35) n = 'chuva'; else if(w > .08) n = 'nublado';
  else {
    const op = { deserto: ['limpo', 'tarde', 'limpo'], semiarido: ['limpo', 'tarde', 'alto'], duna: ['nuvens', 'vento', 'limpo'], mediterraneo: ['limpo', 'nuvens', 'tarde'], tropical: ['nuvens', 'alto', 'tarde'], alpino: ['nuvens', 'limpo', 'tarde'], nordico: ['nuvens', 'vento', 'nublado'], cerrado: ['alto', 'nuvens', 'tarde'], temperado: ['nuvens', 'limpo', 'vento', 'nuvens', 'tarde'] }[tema.bioma] || ['nuvens', 'limpo', 'tarde'];
    n = op[h % op.length];
  }
  if(o.forcar && A[o.forcar]) n = o.forcar;
  const a = Object.assign({ nome: n, noite: 0 }, A[n]);
  /* o sol fica atrás e de lado da reta de largada: ilumina os carros que chegam na câmera de TV e desenha a lateral */
  const rumo = P.hd[0]; const giro = ((h >> 5) % 2 ? 1 : -1) * (1.95 + ((h >> 9) % 60) / 100); a.solAz = -(rumo + giro);
  const areia = tema.solo === 'areia', seco = tema.solo === 'seco' || tema.solo === 'terra'; a.chao = areia ? [.24, .19, .13] : seco ? [.14, .11, .07] : P.tipo === 'street' ? [.13, .125, .115] : [.075, .085, .045];
  return a;
}
export const AMBIENTES = Object.keys(A);
