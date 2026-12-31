/* O chefe de equipe na vista 3D: a parada nos boxes inteira na imagem, o cronômetro e o rádio.
   — com o seu carro nos boxes, a transmissão fica nele da entrada até sair da vaga;
   — o tempo do cronômetro é o que o motor da corrida deu, e a vista não muda o resultado;
   — o rádio só fala dos seus carros, só de 1984 em diante, e depois de uma batida quem fala é o muro;
   — todas as frases têm tradução.
   Uso: node testes/muro3d.js   Não modifica arquivos nem saves. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { carregar2D } = require('./corrida2d');
const RAIZ = path.join(__dirname, '..');
let n = 0, falhas = 0;
const ok = (c, t, d) => { n++; if(!c) falhas++; console.log((c ? '  ✓ ' : '  ✗ ') + t + (c || d === undefined ? '' : '\n      ' + JSON.stringify(d).slice(0, 700))); };
const J = carregar2D({ seed: 9 });
for(const f of ['assets/corrida2d/assistir2d.js', 'assets/corrida-viva.js']) vm.runInContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), J.ctx, { filename: f });
J.run(`var montaMuro = (sk, ano) => {
  Chefe.novo({ modo: 'assumir', sk, ano, idx: 1, chefe: { nome: 'Teste Muro', cc: 'BR' }, realismo: true }); Chefe.comecarTemporada();
  const M = Chefe.montar(); return JSON.stringify(Gp.entrada(C.temporada, M, sk, C.temporada.ano, f => f.teamId === 'EU', { gestao: true }));
};
var correMuro = (txt, vista) => {
  const ent = JSON.parse(txt), R = Gp.preparar ? Gp.preparar(ent) : Gp.criar(ent); AoVivo.R = R; AoVivo.opc = {}; AoVivo.cam = 'geral'; AoVivo.sel = null; AoVivo.alvo = null;
  const V = vista ? C2D.Assistir.montar(null, null, {}) : null, o = { dentro: 0, fora: 0, paradas: [], seus: R.carros.filter(s => AoVivo.eMeu(s)).length }, m = R.carros.find(s => AoVivo.eMeu(s)); let g = 0, ped = false, ant = null, agora = 0, ini = null;
  while(!R.fim && g++ < 60000){
    if(!ped && m.voltas === 2 && m.estado === 0){ ped = true; AoVivo.comandar ? AoVivo.comandar(R, m.i, { parar: 'M' }) : (m.parar = 'M'); }
    if(R.pergunta) AoVivo.radio();
    for(const s of R.carros) s.vAnt = s.v; Gp.passo(R); agora += Gp.DT * 1000;
    if(m.estado === 2 && ant !== 2) ini = R.t; if(ant === 2 && m.estado !== 2) o.paradas.push(+(R.t - ini).toFixed(2)); 
    if(V){ const ord = C2D.Assistir.posicionar(V, Gp.DT), f = C2D.Assistir.dirigir(V, ord, agora);
      if(m.estado === 2){ f === m ? o.dentro++ : o.fora++; if(ant !== 2) o.dura = +V.por[m.i].parada.dura.toFixed(2); } }
    ant = m.estado; if(V && ped && o.paradas.length && m.voltas > 5) break; if(!V && o.paradas.length && m.voltas > 5) break;
  }
  o.fim = R.carros.map(s => [s.i, +s.s.toFixed(3), s.estado, s.paradas]); o.t = R.t; return o;
};`);
const tem = J.run(`[typeof Gp.preparar, typeof Gp.criar, typeof AoVivo.comandar, typeof CorridaViva].join()`);
console.log('\nA parada nos boxes (' + tem + ')');
const p = JSON.parse(J.run(`JSON.stringify((() => { const t = montaMuro('f1', 2024); return { a: correMuro(t, true), b: correMuro(t, false) }; })())`));
ok(p.a.paradas.length >= 1 && p.a.dentro > 3 && p.a.fora === 0, 'com o seu carro parado, a imagem fica nele o tempo todo', p.a);
ok(p.a.paradas.length && Math.abs(p.a.dura - p.a.paradas[0]) <= .5, 'o cronômetro mostra o tempo da parada do motor (' + p.a.dura + ' s)', [p.a.dura, p.a.paradas]);
ok(JSON.stringify(p.a.fim) === JSON.stringify(p.b.fim) && p.a.t === p.b.t, 'assistir não muda a corrida em nada');

console.log('\nO rádio');
const r = JSON.parse(J.run(`JSON.stringify((() => {
  const caso = (ano, evs, dono) => { const R = { ent: { ano }, eventos: [], carros: [{ i: 0, c: { nome: 'Ana Prado', cor: '#f00', ctrl: 1 }, estado: 0, s: 100, v: 50, voltas: 3, pneu: { gasto: .2 } }, { i: 1, c: { nome: 'Rui Costa', cor: '#00f' }, estado: 0, s: 90, v: 50, voltas: 3, pneu: { gasto: .99 } }] };
    AoVivo.R = R; AoVivo.opc = {}; const cx = { hidden: true, style: { setProperty(){} }, classList: { add(){}, remove(){} }, innerHTML: '', offsetWidth: 0 }, g0 = document.getElementById; document.getElementById = id => id === 'av2Radio' ? cx : null;
    try { CorridaViva.radio0(R); evs.forEach(e => R.eventos.push(e)); CorridaViva.V = { por: [{ pos: 1 }, { pos: 2 }] }; CorridaViva.radio(performance.now()); } finally { document.getElementById = g0; CorridaViva.V = null; }
    return cx.hidden ? null : cx.innerHTML.replace(/<[^>]*>/g, ' ').replace(/ +/g, ' ').trim(); };
  return { passou: caso(2024, [{ tipo: 'ultrapassagem', a: 0, b: 1 }]), perdeu: caso(2024, [{ tipo: 'ultrapassagem', a: 1, b: 0 }]), rival: caso(2024, [{ tipo: 'erro', a: 1 }]), bate: caso(2024, [{ tipo: 'batida', a: 0 }]), antigo: caso(1975, [{ tipo: 'ultrapassagem', a: 0, b: 1 }]), junto: caso(2024, [{ tipo: 'chuva' }, { tipo: 'furo', a: 0 }]), frases: Object.values(CorridaViva.RADIO).flat() };
})())`));
ok(/^Rádio Prado /.test(r.passou || '') && /^Rádio Prado /.test(r.perdeu || '') && r.passou !== r.perdeu, 'passar e ser passado têm falas diferentes', [r.passou, r.perdeu]);
ok(r.rival === null, 'o rádio dos rivais não aparece', r.rival);
ok(/^Do muro para Prado .*Você está bem\?/.test((r.bate || '')), 'depois de uma batida quem fala é o muro, e pergunta se está tudo bem', r.bate);
ok(r.antigo === null, 'em 1975 não há rádio', r.antigo);
ok(/furado/.test(r.junto || ''), 'com duas notícias juntas, fala a mais importante', r.junto);
const ctx = { window: { VDO_LOCALES: { en: { pairs: [] }, es: { pairs: [] }, ja: { pairs: [] } } } }; vm.runInNewContext(fs.readFileSync(path.join(RAIZ, 'assets/i18n/corrida3d.js'), 'utf8'), ctx);
const sem = []; for(const l of ['en', 'es', 'ja']){ const m = new Map(ctx.window.VDO_LOCALES[l].pairs); for(const f of r.frases.concat(['Rádio', 'Do muro para', 'Parada nos boxes', 'Nomes sobre os carros', 'Livre: arraste para girar'])) if(!m.get(f) || m.get(f) === f) sem.push(l + ': ' + f); }
ok(!sem.length && r.frases.length >= 40, r.frases.length + ' falas traduzidas nas três línguas', sem);
console.log(falhas ? `\n${falhas} de ${n} falharam` : `\n${n} verificações, tudo certo`);
process.exit(falhas ? 1 : 0);
