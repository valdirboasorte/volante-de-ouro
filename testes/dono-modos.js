/* O Modo Proprietário não muda os outros modos.
   — os ganchos do dono no motor do chefe (livro, eficiência, peças, academia) só agem
     dentro de uma divisão do dono: uma carreira de chefe com a mesma semente dá o mesmo
     resultado com e sem os arquivos do dono carregados;
   — o modo piloto também;
   — os scripts da página (os blocos sem atributo, que fazem o hash do multiplayer) são
     os mesmos do último commit: o servidor do multiplayer não precisa ser republicado.
   Uso: node testes/dono-modos.js */
'use strict';
const B = require('./base');
const D = require('./dono-base');
const AP = require('./chefe-comum');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
let falhas = 0, n = 0;
const ok = (c, m) => { n++; if(!c){ falhas++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };

function chefe(J){
  J.run(AP);
  const out = [];
  for(const [sk, ano] of [['f1', 2008], ['indy', 2016], ['wec', 2019]]){
    J.run(`Chefe.novo({ modo:'criar', sk:'${sk}', ano:${ano}, chefe:{ nome:'Teste', cc:'BR' }, eq:{ nome:'Equipe Teste', cor:'#0a3d91', cc:'BR' }, fin:'investidor', realismo:true });`);
    for(let i = 0; i < 2; i++){ J.run('__inverno()'); J.run('__temporada()'); J.run('Chefe.proximoAno()'); }
    out.push(J.run('JSON.stringify({ hist: C.hist, caixa: Math.round(C.caixa), carro: C.carro, pil: C.pilotos.map(p => p.nome) })'));
  }
  return out.join('\n');
}
function piloto(J){
  B.novaCarreira(J, { era: 6, ano: 2005, idade: 17, serie: 'f1', nome: 'Teste Modos' });
  for(let i = 0; i < 3; i++) B.temporada(J);
  return J.run('JSON.stringify({ h: S.history, money: Math.round(S.money || 0) })');
}
const sem = B.carregar({ silencioso: true, seed: 77 });
const com = D.carregar({ seed: 77 });
ok(chefe(sem) === chefe(com), 'carreiras de chefe idênticas com e sem o Modo Proprietário carregado (F1, IndyCar e Endurance)');
const sem2 = B.carregar({ silencioso: true, seed: 78 });
const com2 = D.carregar({ seed: 78 });
ok(piloto(sem2) === piloto(com2), 'carreira de piloto idêntica com e sem o Modo Proprietário');

/* o hash do multiplayer: os blocos de script sem atributo, como a página calcula */
const hash = html => {
  const blocos = [...html.replace(/\r\n/g, '\n').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  return crypto.createHash('sha256').update(blocos.join('\n/*--*/\n')).digest('hex').slice(0, 16);
};
const atual = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let antes = null;
try { antes = execSync('git show HEAD:index.html', { cwd: path.join(__dirname, '..'), maxBuffer: 64e6 }).toString('utf8'); } catch(e){}
if(antes) ok(hash(atual) === hash(antes), 'hash do multiplayer igual ao do último commit (' + hash(atual) + ')');
else console.log('  (sem git: a comparação do hash fica de fora)');
const blocos = [...atual.replace(/\r\n/g, '\n').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
ok(!blocos.some(b => /\bDono\./.test(b)), 'nenhum script embutido na página fala do Modo Proprietário: tudo está em assets/dono/');

console.log('\n' + (n - falhas) + ' de ' + n + ' verificações ok');
process.exitCode = falhas ? 1 : 0;
