/* A porta entre o motor e os arquivos dos carros reais: antes de montar os carros, a corrida chama abrirReais. A Fórmula 1 fica em
   carros3d.js; as outras categorias, em pacotes próprios (assets/corrida3d/carros/<série>.js) com a lataria de cada modelo ao lado (.bin).
   Até eles chegarem (ou se não vierem), cada equipe corre com o carro genérico da época. */
import { REAIS, PACOTES, MALHAS, EXTRAS } from './reais-dados.js';
import { abrirMalha, temMalha } from './lataria.js';
let D = null, vindo = null, onde = null; const P = {}, vem = {}, url = u => new URL(u, document.baseURI).href;
const pacote = (est, ano) => PACOTES.find(p => p.estilos.includes(est) && ano >= p.anos[0] && ano <= p.anos[1]);
/* c: carro da sessão; est: o estilo do catálogo. Devolve { ficha, librea } ou nada */
export function daGaragem(c, ano, sk, est){
  const k = pacote(est, ano), m = k && P[k.id]; if(m){ const r = m.daGaragem(c, ano, est, onde), F = r && m.ficha(r.ficha); if(F && (!F.malha || temMalha(F.malha))) return r; }
  return D && !k ? D.daGaragem(c.eq, ano, sk) : null;
}
export const ficha = id => { for(const k in P){ const f = P[k].ficha(id); if(f) return f; } return D ? D.ficha(id) : null; }, ligarReais = m => { D = m; }, ligarPacote = (id, m) => { P[id] = m; };
/* carros: [[carro da sessão, estilo]...]; pista: { id, oval, comp, sk }, para quem muda de asa ou de pintura conforme o lugar e o campeonato */
export async function abrirReais(pasta, sk, ano, carros = [], pista = null){
  onde = pista;
  const a = REAIS.anos[sk || 'f1'], espera = []; if(!D && a && ano >= a[0] && ano <= a[1]) espera.push(vindo || (vindo = import(url(pasta + 'carros3d.js?v=' + REAIS.v)).then(ligarReais).catch(e => { vindo = null; console.warn('carros reais', e); })));
  const grupos = new Map(); for(const [c, est] of carros){ const k = pacote(est, ano); if(k){ if(!grupos.has(k)) grupos.set(k, []); grupos.get(k).push([c, est]); } }
  for(const [k, L] of grupos) espera.push((async () => { try {
    if(!P[k.id]) ligarPacote(k.id, await (vem[k.id] || (vem[k.id] = import(url(pasta + 'carros/' + k.id + '.js?v=' + k.v))))); const m = P[k.id], ids = new Set(); await Promise.all([].concat(m.extra && m.extra(pista, ano) || []).filter(x => EXTRAS[x]).map(x => (vem[x] || (vem[x] = import(url(pasta + 'carros/' + x + '.js?v=' + EXTRAS[x])).then(m.ligarExtra))).catch(e => { delete vem[x]; console.warn('pinturas', x, e); }))); for(const [c, est] of L){ const r = m.daGaragem(c, ano, est, pista), F = r && m.ficha(r.ficha); if(F && F.malha) ids.add(F.malha); }
    await Promise.all([...ids].map(id => abrirMalha(url(pasta + 'carros/' + id + '.bin?v=' + (MALHAS[id] || '')), id).catch(e => console.warn('lataria', id, e)))); } catch(e){ delete vem[k.id]; console.warn('carros da série', k.id, e); } })());
  await Promise.all(espera);
}
