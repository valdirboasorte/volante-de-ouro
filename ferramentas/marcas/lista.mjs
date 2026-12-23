/* Gera assets/marcas/lista.js: a lista curta das marcas reais (e com quem cada uma correu de
   verdade) para os modos Piloto e Chefe e para os carros da corrida 2D, sem carregar o banco
   inteiro do Modo Proprietário (dados/dono-marcas.js), que continua sendo a fonte.

   Uso: node ferramentas/marcas/lista.mjs */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ctx = { window: {} }; vm.createContext(ctx);
for(const f of ['dados/dono-marcas.js', 'assets/marcas/indice.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx);
const D = ctx.window.DONO_MARCAS, I = ctx.window.MARCAS_INDICE;
const DESDE = { spotify: 2008 };
/* o que é acordo com a categoria, a pista ou a prova não vai para carro nenhum */
const FORA = /campeonato|prova|pessoal|vencedora|estreia|oficial|fornecedora de pneus|fornecedora única|equipe|dona da|motor/i;
const GERAL = /^(Fórmula 1|IndyCar|NASCAR|NASCAR Cup|DTM|Le Mans|24 Horas.*|Coca-Cola 600|Busch Series|Winston Cup|Xfinity Series|NTT IndyCar Series|Cosworth DFV|Ayrton Senna)$/;
const marcas = D.marcas.map(m => [m[0], m[1], m[3], DESDE[m[0]] || m[5] || 0, m[6] || 0, m[2], m[7]]);
const hist = [];
for(const m of D.marcas) for(const h of m[10] || []){
  if(!I[m[0]] || GERAL.test(h[3]) || FORA.test(h[4])) continue;
  hist.push([h[2], h[3], m[0], h[0], h[1] || 0, /principal/.test(h[4]) ? 1 : 0]);
}
const linha = a => JSON.stringify(a);
fs.writeFileSync(path.join(R, 'assets/marcas/lista.js'),
  '/* Gerado por ferramentas/marcas/lista.mjs a partir de dados/dono-marcas.js. Não editar à mão.\r\n' +
  '   marcas: [id, nome, setor, desde, até (0 = existe hoje), país, porte]\r\n' +
  '   hist:   [série, equipe, marca, de, até (0 = ainda corre), principal] */\r\n' +
  'window.MARCAS_LISTA = {\r\nmarcas: [\r\n' + marcas.map(linha).join(',\r\n') + '\r\n],\r\nhist: [\r\n' + hist.map(linha).join(',\r\n') + '\r\n]};\r\n');
console.log(marcas.length + ' marcas, ' + hist.length + ' acordos com equipes');
