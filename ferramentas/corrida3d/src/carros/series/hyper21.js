/* A primeira fase dos Hypercars do WEC (2021 e 2022): o Alpine A480, que é o Rebellion R13 com outra pintura. Os outros vêm depois. */
import { A480 } from './_reb13.js';
export const SERIE = { estilos: ['hyper'], anos: [2021, 2022] };
const FICHAS = { a480: { malha: 'p1-reb13' } };
export const ficha = id => FICHAS[id];
export function daGaragem(c, ano, est, onde){
  if(!/alpine/i.test(c.eq || '')) return null; const lm = !!(onde && onde.id === 'fr_lem');
  return { ficha: 'a480', librea: lm ? { ...A480, f: p => { p.lm = { nome: '24h LE MANS' }; A480.f(p); } } : A480 };
}
