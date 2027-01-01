/* A janela da versão 2.0 (assets/novidades-2.js): uma vez por aparelho, só na tela
   inicial, com os meios de doação de assets/doacao.js e nos quatro idiomas.
   Uso: node testes/novidades-2.js   Não modifica arquivos nem saves. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), H = require('./base');
const RAIZ = path.join(__dirname, '..'), ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
let n = 0, erros = 0; const ok = (c, t) => { n++; if(!c){ erros++; console.log('  ✗ ' + t); } };
const fonte = ler('assets/novidades-2.js'), pagina = ler('index.html');

function jogo(){ const J = H.carregar({ silencioso: true, seed: 7 }); for(const f of ['assets/doacao.js', 'assets/novidades-2.js']) vm.runInContext(ler(f), J.ctx, { filename: f }); return J; }
const J = jogo(), ja = () => J.run('Store.get(Novidades2.CHAVE)');
J.run("document.body.dataset.tela = 'intro'; UI.limparFila(); UI.close();");

/* quando aparece */
ok(J.run('Novidades2.cabe()') === true, 'primeira visita: a janela cabe');
J.run("document.body.dataset.tela = 'apoio'"); ok(J.run('Novidades2.cabe()') === false, 'não abre por cima da página de apoio');
J.run("document.body.dataset.tela = 'intro'; UI.modal('<h2>outra</h2>')"); J.run('Novidades2.iniciar()');
ok(ja() !== '1', 'com outra janela aberta, não abre nem conta como vista'); J.run('UI.close()');
J.run('Novidades2.iniciar()');
ok(J.run('UI.aberta()') === true, 'abre na primeira visita'); ok(ja() === '1', 'fica guardado que já apareceu');
const html = J.E('modal').innerHTML;
J.run('UI.close(); Novidades2.iniciar()'); ok(J.run('UI.aberta()') === false, 'não abre de novo');
ok(!/vdo_(save|chefe|saves|hall)\b/.test(fonte), 'não mexe nos saves');

/* o que diz */
for(const t of ['Versão 2.0', 'Corrida em 3D', 'Modo Proprietário', 'Chefe de equipe refeito', 'Obrigado, comunidade', 'Nada disso existiria sem vocês', '100% gratuito']) ok(html.includes(t), 'o texto tem: ' + t);
const c = J.run('Doacao.config()');
ok(c.pix && c.link, 'o Pix e o Ko-fi estão configurados');
ok(html.includes(`href="${c.link.url}"`) && /target="_blank" rel="noopener noreferrer"/.test(html), 'o link do Ko-fi é o do site');
ok(!fonte.includes(c.pix.chave) && !/ko-fi\.com/i.test(fonte), 'nenhuma chave ou link escrito no arquivo');
const semMeios = J.run("(() => { const d = window.VDO_DOACAO; window.VDO_DOACAO = {}; const h = Novidades2.html(); window.VDO_DOACAO = d; return h; })()");
ok(!/No Brasil: Pix|Fora do Brasil|doação/.test(semMeios) && semMeios.includes('100% gratuito'), 'sem meio configurado, não pede doação');

/* as imagens, uma por idioma onde há texto na tela */
const passos = J.run('Novidades2.PASSOS.filter(p => p.img).map(p => [p.img, !!p.idioma])');
for(const [img, idioma] of passos) for(const s of idioma ? ['-pt', '-en', '-es', '-ja'] : ['']){ const f = path.join(RAIZ, 'assets/novidades', img + s + '.webp'); ok(fs.existsSync(f) && fs.statSync(f).size < 130e3, 'imagem ' + img + s + '.webp existe e é leve'); }

/* os idiomas: nenhuma frase sem tradução */
const IGUAIS = ['Modo 3D', 'Continuar', 'Copiado ✓']; /* iguais em espanhol */
const frases = new Set();
for(const m of html.replace(/<select[\s\S]*?<\/select>/g, '').matchAll(/>([^<]+)<|\b(?:alt|aria-label|title)="([^"]+)"/g)){ const t = (m[1] || m[2]).replace(/\s+/g, ' ').trim(); if(/\p{L}/u.test(t)) frases.add(t); }
frases.add('Copiado ✓'); frases.add('Chave Pix copiada.');
ok(frases.size > 20, 'achou as frases da janela (' + frases.size + ')');
for(const t of frases) for(const l of ['en', 'es', 'ja']){ const r = J.ctx.VDO_I18N.audit(t, l), falta = r.missing.filter(x => x !== 'Ko-fi'); ok(!falta.length && (r.text !== t || l === 'es' && IGUAIS.includes(t)), l + ': falta traduzir "' + t + '" → "' + r.text + '"'); }

/* a página carrega o arquivo fora dos blocos sem atributo, que são a versão do multiplayer */
ok(/<script src="assets\/novidades-2\.js\?v=[\w-]+" defer><\/script>/.test(pagina), 'index.html carrega o arquivo com defer');
ok(pagina.indexOf('assets/i18n/runtime.js') < pagina.indexOf('assets/novidades-2.js'), 'carrega depois das traduções');

console.log(erros ? `${erros} de ${n} verificações falharam` : `${n} verificações OK`);
process.exitCode = erros ? 1 : 0;
