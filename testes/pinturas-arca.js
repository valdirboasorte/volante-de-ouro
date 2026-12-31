/* As pinturas da ARCA em 3D: todo inscrito de 2015 a 2026 recebe carro e desenho, com lataria que existe, e o desenho de foto só mostra o número dela quando é o mesmo da corrida.
   node testes/pinturas-arca.js */
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), R = path.join(__dirname, '..'), C = path.join(R, 'assets/corrida3d/carros');
let falhas = 0; const ok = (c, t) => { console.log((c ? '  ok  ' : 'FALHOU ') + t); if(!c) falhas++; };
(async () => {
  const HIST = new Function(fs.readFileSync(path.join(R, 'dados/historico.js'), 'utf8') + ';return typeof HIST !== "undefined" ? HIST : window.HIST')(), b = x => parseInt(x, 36), de = f => import(pathToFileURL(path.join(C, f + '.js')));
  const m = await de('arca'), malhas = new Set(fs.readdirSync(C).filter(f => f.endsWith('.bin')).map(f => f.slice(0, -4))), veio = new Set();
  let total = 0, foto = 0, sem = [], errado = [];
  for(let ano = m.SERIE.anos[0]; ano <= m.SERIE.anos[1]; ano++){
    for(const x of m.extra({ camp: 'arca' }, ano)) if(!veio.has(x)){ veio.add(x); const e = await de(x); if(e.EXTRA !== 'arca' || !(e.ANO > 2016)) sem.push('pacote ' + x); m.ligarExtra(e); }
    for(const q of HIST.T.arca[ano][5].split('|')){ const [p, e, k, n] = q.split(','), c = { nome: HIST.P[b(p)].split('|')[0], eq: e ? HIST.E[b(e)] : '-', num: n || '', cor: '#c81020' }, r = m.daGaragem(c, ano, 'arca', { camp: 'arca' }), F = r && m.ficha(r.ficha); total++;
      if(!F || !malhas.has(F.malha) || !r.librea || typeof r.librea.f !== 'function') sem.push(ano + ' #' + c.num + ' ' + c.nome);
      /* pinta num papel de mentira, só para ver qual número saiu */
      const visto = []; const p2 = new Proxy({ d: { ano, pil: c.nome, marcas: [] }, f: { malha: F ? F.malha : '' }, num: c.num }, { get: (o, k) => k in o ? o[k] : (...a) => { if(k === 'numero') visto.push('corrida'); if(k === 'traco' && a[0] === 'lado') visto.push('traco'); return p2; }, set: (o, k, v) => (o[k] = v, true) });
      if(r) r.librea.f(p2); if(visto.includes('traco')) foto++; const T = Object.values(m.L).filter(t => t.lado && t.n === String(c.num)); if(visto.includes('traco') && !visto.includes('corrida') && !T.length) errado.push(ano + ' #' + c.num + ' ' + c.nome);
    }
  }
  ok(!sem.length, `os ${total} inscritos da ARCA de 2015 a 2026 têm carro e pintura` + (sem.length ? ': ' + sem.slice(0, 5).join('; ') : ''));
  ok(!errado.length, 'nenhum carro mostra o número de outro' + (errado.length ? ': ' + errado.slice(0, 5).join('; ') : ''));
  ok(foto / total > .5, `${Math.round(100 * foto / total)}% correm com desenho lido de foto (${foto})`);
  const id = m.ficha('gen6-ss@archa'), v = m.ficha('gen6-ss@arcac'); ok(!id && v && v.asaP && !m.ficha('gen6-ss@arcaa').asaP, 'o aerofólio pintado vale de 2017 em diante');
  console.log(falhas ? falhas + ' falha(s)' : 'tudo certo'); process.exit(falhas ? 1 : 0);
})();
