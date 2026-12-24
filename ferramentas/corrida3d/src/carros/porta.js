/* A porta entre o motor e o arquivo dos carros reais: antes de montar os carros, a corrida chama abrirReais;
   até lá (ou se o arquivo não vier) cada equipe corre com o carro genérico da época. */
import { REAIS } from './reais-dados.js';
let D = null, vindo = null;
export const daGaragem = (eq, ano, sk) => D ? D.daGaragem(eq, ano, sk) : null, ficha = id => D ? D.ficha(id) : null, ligarReais = m => { D = m; };
export function abrirReais(pasta, sk, ano){
  const a = REAIS.anos[sk || 'f1']; if(D || !a || !(ano >= a[0] && ano <= a[1])) return Promise.resolve(); return vindo || (vindo = import(new URL(pasta + 'carros3d.js?v=' + REAIS.v, document.baseURI).href).then(ligarReais).catch(e => { vindo = null; console.warn('carros reais', e); }));
}
