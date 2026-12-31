/* Corrida em 3D: a ponte com as telas (assets/corrida2d/vista3d.js), o motor empacotado e as mídias
   (assets/corrida3d), a escolha de como correr e os textos nas quatro línguas.
   O desenho precisa de placa de vídeo e fica fora daqui: ver ferramentas/corrida3d/NOTAS.md.
   Uso: node testes/corrida3d.js   Não modifica arquivos nem saves. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { createHash } = require('crypto');
const { carregar2D } = require('./corrida2d');
const RAIZ = path.join(__dirname, '..'), P3 = path.join(RAIZ, 'assets', 'corrida3d'), ler = (...p) => fs.readFileSync(path.join(RAIZ, ...p), 'utf8');
let n = 0, falhas = 0;
const ok = (c, t, d) => { n++; if(!c) falhas++; console.log((c ? '  ✓ ' : '  ✗ ') + t + (c || d === undefined ? '' : '\n      ' + JSON.stringify(d).slice(0, 700))); };
const nomes = l => l.map(f => f.replace(/\.[a-z0-9]+$/, ''));

console.log('\nO motor');
/* o git pode trocar o fim de linha ao baixar no Windows: a conta é feita sempre com \\n */
const motor = fs.readFileSync(path.join(P3, 'motor3d.js')), ponte = ler('assets', 'corrida2d', 'vista3d.js');
const digital = createHash('sha256').update(motor.toString('latin1').replace(/\r\n/g, '\n'), 'latin1').digest('hex').slice(0, 10), escrita = (ponte.match(/const MOTOR = '([0-9a-f]+)'/) || [])[1];
ok(digital === escrita, 'o endereço do motor leva a impressão digital do arquivo (' + digital + ')', { digital, escrita });
ok(motor.length < 1700 * 1024, 'o motor vai minificado para o jogo: ' + Math.round(motor.length / 1024) + ' KB');
const J = carregar2D({ seed: 7 });
let erro = null; try { vm.runInContext(motor.toString('utf8'), J.ctx, { filename: 'motor3d.js' }); } catch(e){ erro = e.message; }
ok(!erro && J.run('typeof C3D') === 'object', 'o motor abre e aparece em window.C3D', erro);
if(J.run('typeof C2D.Vista3') === 'undefined') vm.runInContext(ponte, J.ctx, { filename: 'vista3d.js' });
const js = codigo => JSON.parse(J.run('JSON.stringify(' + codigo + ')'));
const V = js('({ cams: C2D.Vista3.CAMERAS, pilotar: C2D.Vista3.PILOTAR, assistir: C2D.Vista3.ASSISTIR, quali: C2D.Vista3.QUALIDADES, motor: C3D.CAMERAS.map(c => c[0]), qm: Object.keys(C3D.QUALI) })');
const ids = V.cams.map(c => c[0]);
ok(V.motor.every(c => ids.includes(c)) && ids.every(c => c === 'auto' || V.motor.includes(c)), 'as câmeras do menu são as do motor', V);
ok(['tras', 'piloto', 'camt', 'bico', 'tv'].every(c => V.pilotar.includes(c)) && V.pilotar.concat(V.assistir).every(c => ids.includes(c)), 'para pilotar: atrás do carro, visão do piloto, câmera T, bico e TV');
ok(V.quali.every(([q]) => q === 'auto' || V.qm.includes(q)), 'cada qualidade do menu existe no motor');
ok(js('["ultra","alta","media","baixa"].map(q => C2D.Vista3.menor(q))').join() === 'alta,media,baixa,', 'sem memória de vídeo, a qualidade desce um degrau por vez');

console.log('\nAs mídias');
const lista = d => fs.readdirSync(path.join(P3, d)), cred = ler('assets', 'corrida3d', 'CREDITOS.md'), fonte = ler('ferramentas', 'corrida3d', 'src', 'ambientes.js');
const ceus = nomes(lista('ceu')), usados = [...new Set([...fonte.matchAll(/ceu: '([a-z0-9]+)'/g)].map(m => m[1]))];
ok(usados.length > 5 && usados.every(c => ceus.includes(c)) && ceus.every(c => usados.includes(c)), ceus.length + ' céus, todos usados e nenhum faltando', { ceus, usados });
const chao = JSON.parse(ler('assets', 'corrida3d', 'tex', 'chao.json')), tex = lista('tex'), camadas = tex.filter(f => /^c\d+\.webp$/.test(f)).length;
ok(camadas >= 10 && tex.filter(f => /^n\d+\.avif$/.test(f)).length === camadas && chao, camadas + ' materiais de chão com cor e relevo');
const arv = JSON.parse(ler('assets', 'corrida3d', 'arvores', 'arvores.json')), arq = lista('arvores');
ok(arq.length > 8 && Object.keys(arv).length, 'as árvores têm folha e medida');
ok(['3d', '2d', 'mapa', 'classica'].every(c => lista('capas').includes(c + '.webp')), 'as quatro capas da tela de escolha existem');
const semCredito = ceus.filter(c => !cred.includes('`' + c + '`')).concat(nomes(arq).filter(a => !['arvores'].includes(a)).map(a => a.replace(/[-_.].*$/, '')).filter(a => !cred.includes('`' + a + '`')));
ok(!semCredito.length && /CC0/.test(cred) && /The MIT License/.test(cred), 'toda foto e todo modelo tem a fonte escrita em CREDITOS.md', semCredito);
const mao = lista('mao'), luvas = nomes(mao.filter(f => f.endsWith('.bin')));
ok(['f1', 'aro', 'couro', 'manga'].every(l => luvas.includes(l) && ['_n', '_a'].every(k => mao.includes(l + k + '.avif'))) && luvas.every(l => cred.includes('`' + l + '`')) && /Copyright \(c\) 2019 Amazon/.test(cred), 'as luvas de cada época e a manga têm forma, relevo, sombra e crédito', luvas);
const zlib = require('zlib'), lugares = lista('lugares').filter(f => f.endsWith('.bin')), dig = b => createHash('sha256').update(b).digest('hex').slice(0, 8), dados = ler('ferramentas', 'corrida3d', 'src', 'lugares-dados.js');
const LUG = JSON.parse(/LUGARES = (\{.*\});/.exec(dados)[1]), MAR = JSON.parse(/MARCOS = (\{.*\});/.exec(dados)[1]), marcos = Buffer.from(fs.readFileSync(path.join(P3, 'marcos3d.js'), 'latin1').replace(/\r\n/g, '\n'), 'latin1');
const ruins = lugares.filter(f => { const b = fs.readFileSync(path.join(P3, 'lugares', f)), id = f.slice(0, -4); if(LUG[id] !== dig(b) || !motor.includes(LUG[id])) return true; const u = b[0] === 31 ? zlib.gunzipSync(b) : b, h = JSON.parse(u.subarray(8, 8 + u.readUInt32LE(4))); return u.toString('latin1', 0, 4) !== 'LUG1' || h.id !== id || !js('!!TRACKS[' + JSON.stringify(id.replace(/-\d{4}$/, '')) + ']') || /-\d{4}$/.test(id) && !js('PISTAS_EPOCAS[PistasCorrecoes.chaveDe(' + JSON.stringify(id.slice(0, -5)) + ')].some(e => (e.lugar || e.v) === ' + JSON.stringify(id.slice(-4)) + ')'); });
ok(lugares.length > 30 && Object.keys(LUG).length === lugares.length && !ruins.length, lugares.length + ' circuitos com o lugar de verdade em volta, na versão que o motor pede', ruins);
ok(lugares.every(f => cred.includes('`' + f.slice(0, -4) + '`')) && /colaboradores do OpenStreetMap/.test(cred) && /Open Database License/.test(cred), 'o mapa e o relevo de cada lugar têm a fonte escrita em CREDITOS.md');
ok(MAR.v === dig(marcos) && motor.includes(MAR.v) && MAR.ids.length >= 20 && MAR.ids.every(id => LUG[id]), MAR.ids.length + ' circuitos com os marcos próprios, na versão que o motor pede');
const REA = JSON.parse(/REAIS = (\{.*\});/.exec(ler('ferramentas', 'corrida3d', 'src', 'carros', 'reais-dados.js'))[1]), reais = Buffer.from(fs.readFileSync(path.join(P3, 'carros3d.js'), 'latin1').replace(/\r\n/g, '\n'), 'latin1');
ok(REA.v === createHash('sha256').update(reais).digest('hex').slice(0, 10) && motor.includes(REA.v) && reais.length < 900 * 1024 && REA.anos.f1, 'os carros reais (F1 de ' + REA.anos.f1.join(' a ') + ') estão na versão que o motor pede');
let peso = 0; const pesar = d => fs.readdirSync(d, { withFileTypes: true }).forEach(f => f.isDirectory() ? pesar(path.join(d, f.name)) : (peso += fs.statSync(path.join(d, f.name)).size)); pesar(P3);
/* cada lugar só é baixado por quem corre nele: o que pesa numa corrida é o motor e um .bin */
/* os carros são baixados um a um, conforme quem está no grid: contam à parte, com teto por arquivo (corpo até 450 KB, pinturas de uma série até 1,1 MB) */
const PC = path.join(P3, 'carros'), pesados = fs.readdirSync(PC).filter(f => fs.statSync(path.join(PC, f)).size > (/\.bin$/.test(f) ? 450 : 1126) * 1024), dosCarros = fs.readdirSync(PC).reduce((s, f) => s + fs.statSync(path.join(PC, f)).size, 0);
ok(peso - dosCarros < 30 * 1048576, 'a pasta sem os carros pesa ' + ((peso - dosCarros) / 1048576).toFixed(1) + ' MB e só é baixada por quem abre o 3D');
/* o total só pesa no repositório: quem joga baixa os do grid. O que protege o jogador é o limite por arquivo; este é para a pasta não crescer sem ninguém ver */
ok(!pesados.length && dosCarros < 60 * 1048576, 'os carros reais pesam ' + (dosCarros / 1048576).toFixed(1) + ' MB em ' + fs.readdirSync(PC).length + ' arquivos, cada um baixado só quando está no grid' + (pesados.length ? ': pesados demais ' + pesados.join(', ') : ''));

console.log('\nAs pistas');
/* montar o relevo leva cerca de um segundo por pista: uma amostra de cada tipo (rua, oval, kart, autódromo) */
const pistas = js(`(() => { const r = { n: 0, ruim: [], amb: {} }, conta = {};
  for(const id of Object.keys(TRACKS)){ const oval = TRACKS[id].type === 'oval', kart = /^(kt_|kb_|kr_)/.test(id), tipo = kart ? 'kart' : TRACKS[id].type; if(!C2D.Pista.suporta(id, 2010)) continue;
    conta[tipo] = (conta[tipo] || 0) + 1; if(conta[tipo] % (kart ? 60 : oval ? 14 : 13) !== 1) continue;
    const P = C2D.Pista.criar(id, 2010, { sk: oval ? 'indy' : 'f1', nivel: kart ? 4 : 0 }); r.n++;
    try { const t = C2D.Temas.de(P), T = new C3D.Terreno(P, t), am = C3D.ambienteDe(P, t, {}); r.amb[am.nome] = (r.amb[am.nome] || 0) + 1; let g = 0, q = 0; for(let i = 0; i < T.N; i++){ const j = (i + 1) % T.N; if(!isFinite(T.z[i]) || !isFinite(T.b[i])){ q = 1; break; } g = Math.max(g, Math.abs(T.z[j] - T.z[i]) / T.ds); }
      if(q || g > .22 || !am.ceu) r.ruim.push([id, q ? 'número quebrado' : 'rampa de ' + Math.round(g * 100) + ' %']); } catch(e){ r.ruim.push([id, e.message]); } }
  return r; })()`);
ok(pistas.n > 18 && !pistas.ruim.length, pistas.n + ' pistas da amostra ganham relevo, céu e hora do dia, sem rampa impossível', pistas.ruim.slice(0, 8));
ok(Object.keys(pistas.amb).length >= 4, 'os lugares não são todos iguais: ' + Object.entries(pistas.amb).map(([k, v]) => k + ' ' + v).join(', '));

/* retas vizinhas (ida e volta lado a lado) ficam na mesma altura: já houve paredão de 14 m entre elas em Modena */
const viz = js(`(() => { const r = []; for(const [id, ano] of [['it_mod', 1955], ['de_avu', 1959], ['es_mon', 1975], ['br_int', 2024], ['us_ont', 1975], ['mc', 2024]]){ const P = C2D.Pista.criar(id, ano, {}), T = new C3D.Terreno(P, C2D.Temas.de(P)); let pior = 0;
  for(let i = 0; i < T.N; i += 2) for(let q = i + 1; q < T.N; q += 2){ const s = Math.min(q - i, T.N - q + i) * T.ds; if(s < 90) continue; const dx = T.X[i] - T.X[q], dy = T.Y[i] - T.Y[q], d = Math.hypot(dx, dy); if(d < 60) pior = Math.max(pior, Math.abs(T.z[i] - T.z[q]) / Math.max(3, d - 2 * P.meia)); }
  r.push([id, +pior.toFixed(2)]); } return r; })()`);
ok(viz.every(v => v[1] < .25), 'retas vizinhas ficam na mesma altura, sem paredão no meio: ' + viz.map(v => v.join(' ')).join(', '), viz);

console.log('\nOs ovais');
/* o importador já pegou o autódromo misto no lugar do oval (Iowa, Fontana, Michigan…): nenhum oval tem curva para o lado contrário nem curva de kart */
const ovais = js(`(() => { const r = { n: 0, ruim: [], L: {} }; for(const id of Object.keys(TRACKS)){ if(TRACKS[id].type !== 'oval' || !C2D.Pista.suporta(id, 2010)) continue; const P = C2D.Pista.criar(id, 2010, { sk: 'indy' }), n = P.n; if(P.kart) continue; r.n++; r.L[id] = Math.round(P.L);
  let menor = 1e9, contra = 0; for(let i = 0; i < n; i++){ let k = 0; for(let j = -2; j <= 2; j++) k += P.k[(i + j + n) % n] / 5; const raio = 1 / Math.abs(k || 1e-9); menor = Math.min(menor, raio); if(Math.sign(k) !== Math.sign(P.dentro) && raio < 150) contra += P.ds; }
  if(menor < 40 || contra > 20) r.ruim.push([id, 'raio ' + Math.round(menor) + ' m, ' + Math.round(contra) + ' m ao contrário']); } return r; })()`);
ok(ovais.n > 40 && !ovais.ruim.length, ovais.n + ' ovais com curvas de oval, todas para o mesmo lado', ovais.ruim);
const mede = { us_ont: 4023, us_irp: 1104, jp_mot: 2493, us_iow: 1408, us_fon: 3219, ns_atl: 2478, us_tre: 2414 }, fora = Object.keys(mede).filter(id => Math.abs((ovais.L[id] || 0) - mede[id]) > 12).map(id => [id, ovais.L[id], mede[id]]);
ok(!fora.length, 'os ovais refeitos têm o comprimento de verdade (Ontario, IRP, Motegi, Iowa, Fontana, Atlanta, Trenton)', fora);
ok(Math.abs(js("C2D.Pista.criar('bh_out', 2020, {}).L") - 3543) < 12, 'o anel externo do Bahrein é o de 3,5 km, não o circuito inteiro');

console.log('\nA escolha de como correr');
const G = require('./base').carregar({ seed: 3, silencioso: true }); vm.runInContext(ler('assets', 'corrida2d.js'), G.ctx, { filename: 'corrida2d.js' });
const E = JSON.parse(G.run(`JSON.stringify((() => { const C = Corrida2D, r = {}; let html = ''; const m = UI.modal, f = UI.close; UI.modal = h => { html = h; }; UI.close = () => {}; S = { opts: {} }; Game.save = () => {}; document.getElementById = () => null;
  const vai = () => C.escolher('corrida', { trkId: 'br_int', ano: 2024, nome: 'Teste' }, () => { r.foi = 'classica'; }, () => { r.foi = C.em3d ? '3d' : '2d'; });
  C.disponivel = () => true; C.tem3d = () => true; vai(); r.html = html; r.idas = ['3d', '2d', 'classica'].map(k => { r.foi = ''; vai(); C._escolha(k); return r.foi; });
  C.tem3d = () => false; vai(); r.sem = html; UI.modal = m; UI.close = f; return r; })())`));
ok(['3d', '2d', 'classica'].every(k => E.html.includes("_escolha('" + k + "')")) && E.html.indexOf("'3d'") < E.html.indexOf("'2d'"), 'a tela oferece 3D, 2D e a simulação clássica');
ok(E.idas.join() === '3d,2d,classica', 'cada cartão abre o que promete', E.idas);
ok(/<button type="button" disabled[^>]*_escolha\('3d'\)/.test(E.sem) && !/disabled[^>]*_escolha\('2d'\)/.test(E.sem), 'sem WebGL 2 o cartão do 3D fica desligado e o 2D continua');

console.log('\nA página e os textos');
const pag = ler('index.html'), v1 = (ler('assets', 'corrida2d.js').match(/const V = '([^']+)'/) || [])[1], v2 = (pag.match(/corrida2d\.js\?v=([^"]+)"/) || [])[1];
ok(v1 && v1 === v2, 'a versão dos módulos é a mesma da página (' + v1 + ')', { v1, v2 });
ok(pag.indexOf('i18n/corrida3d.js') > 0 && pag.indexOf('i18n/corrida3d.js') < pag.indexOf('i18n/runtime.js') && !/motor3d\.js/.test(pag), 'os textos carregam com a página; o motor não');
const cat = ler('assets', 'i18n', 'corrida3d.js'), linhas = vm.runInNewContext(cat.slice(cat.indexOf('const rows = [') + 13, cat.indexOf('];') + 1));
ok(linhas.length > 40 && linhas.every(l => l.length === 4 && l.every(t => t && t.trim())), linhas.length + ' textos em português, inglês, espanhol e japonês');
const telas = V.cams.concat(V.quali).map(c => c[1]).concat([...ponte.slice(ponte.indexOf('const PASSOS'), ponte.indexOf('function tracado')).matchAll(/: '([^']+)'/g)].map(m => m[1]));
/* tempo e termos da direção de prova: iguais em inglês e em espanhol, e nunca em japonês */
const IGUAL = /^\+\{0\} s \((?:drive-through|stop-and-go) convertido\)$|^(?:Drive-through|Stop-and-go)(?:: \{0\} s| de \{0\} s)?$|^\+\d+ s$/;
const falta = []; for(const t of telas.concat(linhas.map(l => l[0]))) for(const l of ['en', 'es', 'ja']) if(G.ctx.VDO_I18N.audit(t, l).text === t && !(l !== 'ja' && IGUAL.test(t)) && !/^(Ultra|3D|2D)$/.test(t) && !(l === 'es' && /^(Helicóptero|Automática|Alta|Momento anterior|Volante configurado|Configurar volante|Acelerador|Suave)$/.test(t)) && !(l === 'en' && /^Replays?$/.test(t)) && !(l !== 'ja' && /^(Simcade|Manual)$/.test(t))) falta.push(l + ': ' + t); /* palavras iguais na outra língua */
ok(!falta.length, 'nenhum texto do 3D fica em português nas outras línguas', falta);

console.log(falhas ? `\n${falhas} de ${n} falharam` : `\n${n} verificações, tudo certo`);
process.exit(falhas ? 1 : 0);
