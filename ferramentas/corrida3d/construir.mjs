/* junta tudo num arquivo só: node construir.mjs [--observar] */
import { build, context } from 'esbuild'; import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { dirname, join } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { indice } from './lugares/indice.mjs';
const A = dirname(fileURLToPath(import.meta.url)), S = join(A, '..', '..', 'assets', 'corrida3d');
const js = (de, para, nome) => existsSync(de) && writeFileSync(join(A, 'src', para), `/* gerado por construir.mjs */\nexport const ${nome} = ${JSON.stringify(JSON.parse(readFileSync(de, 'utf8')))};\n`);
/* os carros reais vão num arquivo próprio, com a impressão digital e os anos que ele cobre */
{ const s = join(S, 'carros3d.js'); await build({ entryPoints: [join(A, 'src', 'carros', 'reais.js')], bundle: true, format: 'esm', target: 'es2021', outfile: s, minify: true, legalComments: 'none', banner: { js: '/* Volante de Ouro: os carros reais em 3D (medidas e pinturas). Fonte em ferramentas/corrida3d/src/carros. */' }, logLevel: 'warning' });
  const v = createHash('sha256').update(readFileSync(s)).digest('hex').slice(0, 10), { ANOS } = await import(pathToFileURL(s).href + '?v=' + v), D = join(A, 'src', 'carros', 'reais-dados.js'), t = `/* gerado por construir.mjs */\nexport const REAIS = ${JSON.stringify({ v, anos: ANOS })};\n`; if(!existsSync(D) || readFileSync(D, 'utf8') !== t) writeFileSync(D, t); }
await indice(); js(join(S, 'tex', 'chao.json'), 'chao-dados.js', 'CHAO'); js(join(S, 'arvores', 'arvores.json'), 'arvores-dados.js', 'ARVORES');
const op = { entryPoints: [join(A, 'src', 'indice.js')], bundle: true, format: 'iife', target: 'es2021', outfile: join(S, 'motor3d.js'), minify: !process.argv.includes('--claro'), legalComments: 'none', banner: { js: '/* Volante de Ouro: a corrida em 3D. Fonte em ferramentas/corrida3d. Usa three.js (MIT, https://threejs.org). */' }, logLevel: 'warning' };
if(process.argv.includes('--observar')){ const c = await context(op); await c.watch(); console.log('observando'); } else {
  await build(op);
  /* a impressão digital vai no endereço do arquivo: motor novo, endereço novo (o navegador não usa o velho) */
  const h = createHash('sha256').update(readFileSync(op.outfile)).digest('hex').slice(0, 10), V = join(S, '..', 'corrida2d', 'vista3d.js'); if(existsSync(V)){ const t = readFileSync(V, 'utf8'), n = t.replace(/const MOTOR = '[^']*'/, `const MOTOR = '${h}'`); if(n !== t) writeFileSync(V, n); }
  console.log('motor3d.js', Math.round(readFileSync(op.outfile).length / 1024), 'KB'); }
