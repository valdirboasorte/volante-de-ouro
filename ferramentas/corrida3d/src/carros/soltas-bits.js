/* Corrida 3D: que pedaços da malha somem do carro e quais voam, para cada peça que a simulação arranca.
   O número de cada pedaço está em PARTE (kit.js); aqui viram bits. */
import { PARTE as P } from './kit.js';
const b = (...l) => l.reduce((a, k) => a | 1 << P[k], 0);
/* o que some: ao perder a tampa ou uma lateral, a pele de dentro sai junto e o motor aparece */
export const SOME = { asaD: b('asaD'), bico: b('bico', 'asaD'), carenagem: b('carenagem', 'capo'), asaT: b('asaT'), latE: b('latE', 'espE', 'capo'), latD: b('latD', 'espD', 'capo'), paraF: b('paraF'), paraT: b('paraT') };
/* o que voa */
export const VOA = { asaD: b('asaD'), bico: b('bico'), carenagem: b('carenagem'), asaT: b('asaT'), latE: b('latE', 'espE'), latD: b('latD', 'espD'), paraF: b('paraF'), paraT: b('paraT') };
/* a asa da frente é presa no bico: quando ele sai, ela vai junto */
export const CAPO = b('capo'), ASAD = b('asaD');
/* "asaD,latE" (a lista que a simulação guarda e a rede manda) -> bits que somem */
export function bitsDe(mascara){ let r = 0; if(mascara) for(const k of mascara.split(',')) r |= SOME[k] || 0; return r; }
