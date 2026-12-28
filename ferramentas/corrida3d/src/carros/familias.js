/* Corrida 3D: de qual família é cada estilo do catálogo e com que medidas ele é montado. */
import { formula } from './formula.js';
import { fechado } from './fechado.js';
import { lataria } from './lataria.js';
import { prototipo } from './prototipo.js';
import { frente, sprint, modificado, kart } from './outros.js';
import { real } from './real.js';
import { ficha } from './porta.js';
export function CORPOS(est, D, q){
  const v = est.indexOf('@'); if(v > 0){ const F = ficha(est.slice(v + 1)); if(F) return F.malha ? lataria(F, q, est.slice(v + 1)) : real(F, q, est.slice(v + 1)); } /* carro real: estilo@ficha */
  const [L, W] = D.dims || [5, 2], f = D.f || 'formula';
  if(f === 'formula'){ const F = C2D.Arte.FORM, p = Object.assign({}, F[D.base] || F['f1-2022'], D.over || {}); const Lb = (p.asaD ? p.asaD.x : p.bico[0]) - (p.asaT ? p.asaT.x - p.asaT.prof : p.motor[1]), sx = L / Math.max(3, Lb + .05); const I = formula(p, est, D.base, q); I.escala = [sx, W / 2, Math.max(.84, Math.min(1.03, sx))]; return I; }
  const N = Object.assign({}, D, { base: Object.assign({}, D.p || {}), over: D.over || {}, p: null });
  return f === 'prototipo' ? prototipo(est, N, q) : f === 'frente' ? frente(est, N, q) : f === 'sprint' ? sprint(est, N, q) : f === 'modificado' ? modificado(est, N, q) : f === 'kart' || f === 'kartE' ? kart(est, N, q) : fechado(est, N, q);
}
