/* Roda todas as suítes do Modo Proprietário, até quatro ao mesmo tempo, e resume o resultado.
   node ferramentas/dono/testar.mjs            tudo
   node ferramentas/dono/testar.mjs mercado    só as que têm "mercado" no nome */
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TUDO = [
  ['dono-longo.js', '30', '--parte=1'], ['dono-longo.js', '30', '--parte=2'], ['dono-longo.js', '30', '--parte=3'], ['dono-longo.js', '30', '--parte=4'],
  ['dono.js'], ['dono-mercado.js'], ['dono-cartas.js'], ['dono-decisoes.js'], ['dono-rival.js'], ['dono-modos.js'], ['dono-assistir.js'],
];
const so = process.argv.slice(2).find(a => !a.startsWith('--'));
const fila = TUDO.filter(t => !so || t.join(' ').includes(so)), LIMITE = 4;
const t0 = Date.now(); let ruins = 0;

const rodar = ([arq, ...args]) => new Promise(fim => {
  const ini = Date.now(); let saida = '';
  const c = spawn(process.execPath, [path.join('testes', arq), ...args], { cwd: raiz });
  c.stdout.on('data', d => { saida += d; }); c.stderr.on('data', d => { saida += d; });
  c.on('close', cod => {
    const linhas = saida.trim().split('\n'), resumo = linhas.reverse().find(l => /\d+ de \d+/.test(l)) || '(sem resumo)';
    const falhou = cod !== 0; if(falhou) ruins++;
    console.log((falhou ? '✗ ' : '✓ ') + [arq, ...args].join(' ') + ': ' + resumo.trim() + ' · ' + Math.round((Date.now() - ini) / 1000) + ' s');
    if(falhou) console.log(linhas.reverse().filter(l => /✗|Error|error/.test(l)).slice(0, 12).map(l => '    ' + l.trim()).join('\n'));
    fim();
  });
});
await Promise.all(Array.from({ length: LIMITE }, async () => { while(fila.length) await rodar(fila.shift()); }));
console.log((ruins ? ruins + ' suíte(s) com falha' : 'tudo certo') + ' em ' + Math.round((Date.now() - t0) / 1000) + ' s');
process.exit(ruins ? 1 : 0);
