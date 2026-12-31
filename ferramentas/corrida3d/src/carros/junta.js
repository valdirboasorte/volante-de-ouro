/* junta as listas de fichas (ou de pinturas) e não aceita nome repetido: o segundo carro apagaria o primeiro sem avisar. Foi assim que a
   Renault R26 de 2006 correu com a carroceria do Audi R26 de 2026. */
export function junta(oque, ...L){
  const T = {}; for(const o of L) for(const k of Object.keys(o)){ if(k in T && T[k] !== o[k]) throw new Error(oque + ': dois carros com o nome "' + k + '"'); T[k] = o[k]; }
  return T;
}
