/* Os pacotes de carros em 3D ficam abertos juntos: cada um só pode responder pelos corpos dele, senão um carro aparece com a lataria de outro.
   node testes/pacotes-carros.js */
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), C = path.join(__dirname, '..', 'assets/corrida3d/carros');
let falhas = 0; const ok = (c, t) => { console.log((c ? '  ok  ' : 'FALHOU ') + t); if(!c) falhas++; };
(async () => {
  const P = {}; for(const f of fs.readdirSync(C).filter(f => f.endsWith('.js'))){ const m = await import(pathToFileURL(path.join(C, f))); if(typeof m.ficha === 'function') P[f.slice(0, -3)] = m; }
  const nomes = Object.keys(P), ids = new Set(); for(const f of nomes) for(const m of fs.readFileSync(path.join(C, f + '.js'), 'utf8').matchAll(/["'`]([a-z][\w@-]{1,30})["'`]/gi)) ids.add(m[1]);
  const tudo = nomes.filter(n => P[n].ficha('corpo-que-nao-existe')); ok(nomes.length > 15 && !tudo.length, nomes.length + ' pacotes: nenhum responde por um corpo que não existe' + (tudo.length ? ': ' + tudo.join(', ') : ''));
  const dois = [], achados = new Set(); for(const id of ids){ let de; try { de = nomes.filter(n => Object.prototype.hasOwnProperty.call(Object.prototype, id) ? false : P[n].ficha(id)); } catch(e){ dois.push(id + ' (' + e.message + ')'); continue; } if(de.length) achados.add(id); if(de.length > 1) dois.push(id + ' em ' + de.join(' e ')); }
  ok(achados.size > 60 && !dois.length, achados.size + ' corpos, cada um com um pacote só' + (dois.length ? ': ' + dois.slice(0, 12).join('; ') : ''));
  console.log(falhas ? falhas + ' falha(s)' : 'tudo certo'); process.exit(falhas ? 1 : 0);
})();
