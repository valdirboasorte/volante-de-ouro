/* As logos (assets/marcas/) e os sons gravados (assets/sons/): todo arquivo da lista existe e tem
   a fonte escrita; cada ano usa o desenho daquele ano; nenhuma marca aparece antes de existir ou
   depois de acabar; e todo carro do jogo tem uma gravação de motor.
   Uso: node testes/logos-sons.js   Não modifica arquivos nem saves. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { carregar } = require('./base');
const RAIZ = path.join(__dirname, '..'), ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
let n = 0, falhas = 0;
const ok = (c, t, d) => { n++; if(!c) falhas++; console.log((c ? '  ✓ ' : '  ✗ ') + t + (c || !d ? '' : '\n      ' + JSON.stringify(d).slice(0, 700))); };

const J = carregar({ silencioso: true });
['assets/marcas/indice.js', 'assets/marcas/marcas.js', 'assets/marcas/lista.js', 'assets/marcas/patrocinios.js', 'assets/sons/lista.js', 'assets/sons/sons.js']
  .forEach(f => vm.runInContext(ler(f), J.ctx, { filename: f }));
const js = c => JSON.parse(J.run('JSON.stringify(' + c + ')'));

/* 1. os arquivos */
const ind = js('MARCAS_INDICE'), eps = js('MARCAS_EPOCAS'), sons = js('SONS_LISTA');
const disco = (d, x) => new Set(fs.readdirSync(path.join(RAIZ, d)).filter(f => f.endsWith(x)).map(f => f.slice(0, -x.length)));
const w = disco('assets/marcas', '.webp'), m3 = disco('assets/sons', '.mp3');
ok(Object.keys(ind).every(i => w.has(i)), Object.keys(ind).length + ' logos da ficha existem no disco', Object.keys(ind).filter(i => !w.has(i)));
ok([...w].every(i => ind[i]), 'nenhuma logo solta, sem ficha', [...w].filter(i => !ind[i]));
ok(Object.keys(sons).every(i => m3.has(i)) && [...m3].every(i => sons[i]), m3.size + ' gravações, todas na lista e no disco', [...m3].filter(i => !sons[i]));
const cm = ler('assets/marcas/CREDITOS.md'), cs = ler('assets/sons/CREDITOS.md');
const semC = Object.keys(ind).filter(i => i.indexOf('~') < 0 && !/-[ws]$/.test(i) && cm.indexOf('`' + i + '`') < 0);
ok(!semC.length, 'toda logo tem a fonte em CREDITOS.md', semC);
ok([...m3].every(i => cs.indexOf(i) >= 0), 'todo som tem a fonte e a licença em CREDITOS.md', [...m3].filter(i => cs.indexOf(i) < 0));

/* 2. o desenho do ano */
ok(Object.entries(eps).every(([i, l]) => ind[i] && l.every((a, k) => ind[i + '~' + a] && (!k || a > l[k - 1]))), Object.keys(eps).length + ' marcas e equipes com desenhos antigos, em ordem de ano');
const eqs = js(`[['Williams','f1',1986],['Williams','f1',1996],['Williams','f1',2003],['Williams','f1',2026],['McLaren','f1',1975],['McLaren','f1',1988],['McLaren','f1',2007],['McLaren','f1',2024],['Red Bull','f1',2010],['Penske','indy',1985],['Penske','indy',2024],['Sauber','f1',1995],['Andretti','indy',2010],['Ferrari','f1',1952],['Ferrari','f1',2004]].map(x => Marcas.equipe(...x))`);
const quer = ['eq-williams~1987', 'eq-williams~1997', 'eq-williams~2005', 'eq-williams', 'eq-mclaren~1980', 'eq-mclaren~1990', 'eq-mclaren~2017', 'eq-mclaren', 'eq-redbullracing~2012', 'eq-penske~2013', 'eq-penske', null, null, 'eq-ferrari-50', 'eq-ferrari'];
ok(JSON.stringify(eqs) === JSON.stringify(quer), 'a logo da equipe é a daquele ano; sem ela, o escudo da sigla', eqs);
ok(js('Marcas.EQUIPES.filter(l => !Marcas.tem(l[1])).map(l => l[1])').length === 0, 'toda equipe da tabela aponta para uma logo que existe', js('Marcas.EQUIPES.filter(l => !Marcas.tem(l[1])).map(l => l[1])'));

const marcasAno = js(`[['magalu',1986],['magalu',2010],['magalu',2024],['caixa',1986],['caixa',2010],['mastercard',1986],['mastercard',1998],['mastercard',2020],['equinor',1995],['lufthansa',1986],['cocacola',1960]].map(x => Marcas.naEpoca(...x))`);
ok(JSON.stringify(marcasAno) === JSON.stringify([null, 'magalu~2017', 'magalu', 'caixa~1996', 'caixa', null, 'mastercard~2015', 'mastercard', 'equinor~2006', 'lufthansa~2017', 'cocacola']), 'a logo de hoje não aparece antes de existir', marcasAno);
const soltas = js(`(() => { const r = []; [1970, 1986, 1998, 2008, 2015, 2026].forEach(a => { for(let i = 0; i < 400; i++){ const m = Marcas.trocar({ ano: a, semente: 's' + i, setores: ['financas', 'varejo', 'energia', 'telecom', 'consumo', 'alimentos', 'servicos'], pais: i % 2 ? 'BR' : 'GB', cc: i % 2 ? 'BR' : 'GB' }); if(!m) r.push(a); else if(!Marcas.temNoAno(m.id, a)) r.push(a + ' ' + m.id); } }); return [...new Set(r)]; })()`);
ok(!soltas.length, 'as propostas de cada ano só trazem marca com o desenho daquele ano', soltas);

/* 3. os patrocinadores de cada equipe e ano */
const r = js(`(() => { const velhas = {}, cedo = [], sem = []; let total = 0;
  const por = {}; MARCAS_LISTA.marcas.forEach(m => por[m[0]] = m);
  ['f1','indy','nascar','wec','stock','dtm','fe'].forEach(sk => { for(let a = 1950; a <= 2026; a++){
    const nomes = new Set(MARCAS_LISTA.hist.filter(h => h[0] === sk && a >= h[3] && (!h[4] || a <= h[4])).map(h => h[1])); Marcas.EQUIPES.forEach(l => nomes.add(l[0]));
    nomes.forEach(eq => Marcas.reais(eq, sk, a).forEach(id => { total++; const m = por[id]; if(!Marcas.tem(id)) sem.push(id);
      if(m && m[3] > a) cedo.push(id + ' ' + a); if(m && m[4] && m[4] < a) velhas[id + ' ' + eq] = a; })); } });
  return { total, cedo: [...new Set(cedo)], velhas, sem }; })()`);
ok(r.total > 5000 && !r.sem.length, r.total + ' patrocínios conferidos, todos com logo');
ok(!r.cedo.length, 'nenhuma marca patrocina antes de existir', r.cedo);
ok(!Object.keys(r.velhas).length, 'nenhuma marca patrocina depois de acabar', r.velhas);
const ex = js(`[Marcas.reais('Williams','f1',1986), Marcas.reais('McLaren','f1',1988), Marcas.reais('Lotus','f1',1980), Marcas.reais('Ferrari','f1',1955)]`);
ok(ex[0][0] === 'canon' && ex[1][0] === 'marlboro' && ex[2].length > 0, 'Williams 1986 é Canon, McLaren 1988 é Marlboro', ex);
ok(ex[3].every(i => ['energia', 'pecas', 'automotivo'].includes((js('MARCAS_LISTA.marcas').find(m => m[0] === i) || [])[2])), 'nos anos 50 só óleo, combustível e peças', ex[3]);

/* 4. um motor gravado para cada carro */
const mot = js(`(() => { const f = new Set(), u = new Set();
  const nomes = [...new Set(Marcas.EQUIPES.map(l => l[0]).concat(MARCAS_LISTA.hist.map(h => h[1]), ['Glickenhaus','Matra','Chaparral','Courage','']))];
  ['f1','indy','nascar','wec','stock','dtm','fe'].forEach(sk => { for(let a = 1950; a <= 2040; a++) for(const nv of [0, 1, 2, 3]) nomes.forEach(e => { const id = Sons.motorDe(sk, a, nv, e); u.add(id); if(!SONS_LISTA[id] || !Sons.MOTORES[id]) f.add(sk + ' ' + a + ' ' + e + ' ' + id); }); });
  u.add(Sons.motorDe('f1', 1990, 4, '', true)); return { f: [...f], u: [...u], sobra: Object.keys(Sons.MOTORES).filter(k => !u.has(k)) }; })()`);
ok(!mot.f.length, mot.u.length + ' motores diferentes; todo carro de toda época tem o seu', mot.f);
const dif = js(`[Sons.motorDe('f1',1955,0,'Ferrari'), Sons.motorDe('f1',1978,0,'Lotus'), Sons.motorDe('f1',1986,0,'Williams'), Sons.motorDe('f1',2004,0,'Ferrari'), Sons.motorDe('f1',2010,0,'Red Bull'), Sons.motorDe('f1',2024,0,'Red Bull')]`);
ok(new Set(dif).size === 6, 'a F1 muda de som a cada geração: ' + dif.join(', '));

console.log(falhas ? `\n${falhas} de ${n} falharam` : `\n${n} verificações, tudo certo`);
process.exit(falhas ? 1 : 0);
