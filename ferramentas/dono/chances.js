/* As chances das apostas do domingo, medidas na própria pista do jogo.
   Corre temporadas de verdade e anota, para cada equipe em cada corrida, o melhor lugar no grid e
   a melhor chegada. Com isso ajusta P(chegar até k | grid g) = m / (1 + exp(-(k + .5 - a - b·g) / (s + t·g)))
   e confere o ajuste em corridas que ficaram de fora. Os números vão para K.CHANCES em assets/dono/cartas.js.
   Uso: node ferramentas/dono/chances.js f1:2026 f1:1988 nascar:2026   (uma categoria por vez, com vários anos; f1:2026:base mede as categorias de base) */
'use strict';
const D = require('../../testes/dono-base.js');
const alvos = process.argv.slice(2).filter(x => /^[a-z0-9]+:\d{4}(:base)?$/.test(x));
const POR = Math.max(6000, Math.floor(24000 / Math.max(1, alvos.length)));
const pts = [];
alvos.forEach((a, i) => {
  const [sk, ano, base] = a.split(':');
  const J = D.carregar({ seed: 31 + i });
  const L = JSON.parse(J.run(`(() => { const out = []; let corrida = 0; Dono.Jogo.ligar();
    const c0 = Chefe.correr;
    Chefe.correr = function(){ const rec = c0.apply(Chefe, arguments);
      try { const M = {}; ((rec.chegada || {}).finish || []).forEach(y => { if(!y.f || !y.grid) return; const t = M[y.f.teamId] = M[y.f.teamId] || { g: 99, p: 99, n: 0 }; t.g = Math.min(t.g, y.grid); if(!y.dnf && !y.out && y.pos) t.p = Math.min(t.p, y.pos); });
        const n = rec.chegada.finish.length; corrida++; Object.keys(M).forEach(k => out.push([M[k].g, n, M[k].p, corrida % 5])); } catch(e){}
      return rec; };
    const t0 = Date.now(); let s = 0;
    while(Date.now() - t0 < ${POR} && s < 20){ s++;
      const cs = Dono.Div.categorias(${ano}, 'BR').filter(c => c.sk === '${sk}'); const c = ${!!base} ? cs.filter(x => !x.topo)[s % Math.max(1, cs.length - 1)] : cs.find(x => x.topo) || cs[0]; if(!c) break;
      Dono.Jogo.criar({ id: 'c' + s, semente: s * 91, tipo: 'grupo', historia: 'bilionario', ano: ${ano}, org: { nome: 'X', comercial: 'X', abrev: 'X', cc: 'BR', cidade: 'SP', cores: { p: '#000', s: '#fff' }, logo: { forma: 'escudo', simbolo: 'estrela' }, historia: '', filosofia: 'vencer' }, dono: { nome: 'D', cc: 'BR' }, entrada: { modo: 'fundar', sk: '${sk}', cat: c.cat } });
      if(!Dono.p) break;
      for(let w = 0; w < 52 && Date.now() - t0 < ${POR}; w++) Dono.Jogo.semana();
    }
    return JSON.stringify(out); })()`));
  L.forEach(x => pts.push(x)); /* o 4º número separa as corridas de prova, uma em cada cinco */
});
if(!pts.length){ console.log('nada medido'); process.exit(1); }
const P = (q, g, k) => q.m / (1 + Math.exp(-(k + .5 - q.a - q.b * g) / Math.max(.25, q.s + q.t * g)));
/* cada ponto vira várias perguntas: chegou até k? com k perto do grid (as apostas do jogo) */
const DL = [-8, -6, -4, -3, -2, -1, 0, 1, 2, 4];
const perg = L => { const r = []; L.forEach(([g, n, p]) => DL.forEach(d => { const k = g + d; if(k >= 1 && k < n) r.push([g, k, p <= k ? 1 : 0]); })); return r; };
const treino = perg(pts.filter(x => x[3] !== 0)), fora = perg(pts.filter(x => x[3] === 0));
const perda = (q, L) => { let s = 0; for(const [g, k, y] of L){ const p = Math.min(.999, Math.max(.001, P(q, g, k))); s -= y ? Math.log(p) : Math.log(1 - p); } return s / L.length; };
let q = { m: .95, a: 1, b: .85, s: 1.2, t: .15 }, passo = { m: .02, a: .6, b: .08, s: .4, t: .05 }, me = perda(q, treino);
for(let it = 0; it < 60; it++){ let mudou = false;
  for(const v of Object.keys(q)) for(const sg of [1, -1]){ const n = Object.assign({}, q); n[v] += sg * passo[v]; if(n.m > .995 || n.m < .5) continue; const e = perda(n, treino); if(e < me - 1e-7){ q = n; me = e; mudou = true; break; } }
  if(!mudou) Object.keys(passo).forEach(v => passo[v] *= .6);
}
/* a prova: previsto e medido, por faixa de chance, nas corridas que ficaram de fora */
const fx = {}; fora.forEach(([g, k, y]) => { const p = P(q, g, k), f = Math.min(9, Math.floor(p * 10)); const z = fx[f] = fx[f] || [0, 0, 0]; z[0]++; z[1] += p; z[2] += y; });
const err = Object.values(fx).reduce((s, z) => s + Math.abs(z[1] - z[2]), 0) / fora.length;
console.log(alvos.join(' ') + ' · ' + pts.length + ' equipes-corrida · erro médio de calibração ' + (err * 100).toFixed(1) + ' pontos');
console.log('  ' + alvos[0].split(':')[0] + ': [' + ['m', 'a', 'b', 's', 't'].map(v => +q[v].toFixed(3)).join(', ') + ']');
console.log('  faixa (previsto→medido): ' + Object.keys(fx).map(f => Math.round(fx[f][1] / fx[f][0] * 100) + '→' + Math.round(fx[f][2] / fx[f][0] * 100)).join('  '));
/* e por posição no grid, que é onde um ajuste ruim se esconde */
const G = [[1, 1], [2, 3], [4, 6], [7, 11], [12, 20], [21, 45]];
G.forEach(([a, b]) => { const L = fora.filter(x => x[0] >= a && x[0] <= b); if(L.length < 40) return; const pr = L.reduce((s, x) => s + P(q, x[0], x[1]), 0) / L.length, md = L.reduce((s, x) => s + x[2], 0) / L.length; console.log('  grid ' + a + '–' + b + ': previsto ' + Math.round(pr * 100) + ' medido ' + Math.round(md * 100) + ' (' + L.length + ')'); });
