/* junta tudo num arquivo só: node construir.mjs [--observar] */
import { build, context } from 'esbuild'; import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { dirname, join } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { indice } from './lugares/indice.mjs';
const A = dirname(fileURLToPath(import.meta.url)), S = join(A, '..', '..', 'assets', 'corrida3d');
const js = (de, para, nome) => existsSync(de) && writeFileSync(join(A, 'src', para), `/* gerado por construir.mjs */\nexport const ${nome} = ${JSON.stringify(JSON.parse(readFileSync(de, 'utf8')))};\n`);
/* antes de gravar qualquer coisa: dois carros com o mesmo nome param a montagem aqui (junta.js) */
await import('./src/carros/reais.js');
/* os carros reais vão num arquivo próprio, com a impressão digital e os anos que ele cobre */
const digital = f => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 10), pacote = async (de, para, oque) => { await build({ entryPoints: [join(A, 'src', 'carros', de)], bundle: true, format: 'esm', target: 'es2021', outfile: para, minify: true, legalComments: 'none', banner: { js: `/* Volante de Ouro: ${oque}. Fonte em ferramentas/corrida3d/src/carros. */` }, logLevel: 'warning' }); const v = digital(para); return [v, await import(pathToFileURL(para).href + '?v=' + v)]; };
{ const [v, { ANOS }] = await pacote('reais.js', join(S, 'carros3d.js'), 'os carros reais em 3D (medidas e pinturas)'), C = join(S, 'carros'), PAC = [], MAL = {}, EXT = {}; mkdirSync(C, { recursive: true });
  /* as outras categorias: um pacote por série e a lataria de cada modelo (.bin, feita por ferramentas/carros3d) */
  for(const f of readdirSync(join(A, 'src', 'carros', 'series')).filter(f => !f.startsWith('_')).sort()){ const id = f.replace('.js', ''), [h, { SERIE, EXTRA }] = await pacote('series/' + f, join(C, f), 'os carros reais em 3D, ' + id); if(EXTRA) EXT[id] = h; else PAC.push({ id, v: h, ...SERIE }); }   // EXTRA: pinturas que outro pacote pede só quando precisa
  for(const f of readdirSync(C).filter(f => f.endsWith('.bin')).sort()) MAL[f.replace('.bin', '')] = digital(join(C, f));
  const D = join(A, 'src', 'carros', 'reais-dados.js'), t = `/* gerado por construir.mjs */\nexport const REAIS = ${JSON.stringify({ v, anos: ANOS })};\nexport const PACOTES = ${JSON.stringify(PAC)};\nexport const MALHAS = ${JSON.stringify(MAL)};\nexport const EXTRAS = ${JSON.stringify(EXT)};\n`; if(!existsSync(D) || readFileSync(D, 'utf8') !== t) writeFileSync(D, t); }
await indice(); js(join(S, 'tex', 'chao.json'), 'chao-dados.js', 'CHAO'); js(join(S, 'arvores', 'arvores.json'), 'arvores-dados.js', 'ARVORES');
const op = { entryPoints: [join(A, 'src', 'indice.js')], bundle: true, format: 'iife', target: 'es2021', outfile: join(S, 'motor3d.js'), minify: !process.argv.includes('--claro'), legalComments: 'none', banner: { js: '/* Volante de Ouro: a corrida em 3D. Fonte em ferramentas/corrida3d. Usa three.js (MIT, https://threejs.org). */' }, logLevel: 'warning' };
if(process.argv.includes('--observar')){ const c = await context(op); await c.watch(); console.log('observando'); } else {
  await build(op);
  /* a impressão digital vai no endereço do arquivo: motor novo, endereço novo (o navegador não usa o velho) */
  const h = createHash('sha256').update(readFileSync(op.outfile)).digest('hex').slice(0, 10), V = join(S, '..', 'corrida2d', 'vista3d.js'); if(existsSync(V)){ const t = readFileSync(V, 'utf8'), n = t.replace(/const MOTOR = '[^']*'/, `const MOTOR = '${h}'`); if(n !== t) writeFileSync(V, n); }
  console.log('motor3d.js', Math.round(readFileSync(op.outfile).length / 1024), 'KB'); }
