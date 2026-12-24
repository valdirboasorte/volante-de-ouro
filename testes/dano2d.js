/* O dano por peça da corrida interativa (dano2d.js):
   — cada tipo de carro tem as peças dele; o fórmula com laterais perde a lateral que levou a pancada;
   — o bico arrancado leva a asa junto; a asa quebra antes do bico;
   — a peça voa, cai, para na pista e some depois;
   — com "danos reduzidos" a carroceria ainda se solta, mas a roda aguenta e o carro sente menos;
   — o box troca a peça e tira o amassado dali;
   — no multiplayer a peça do outro carro voa na tela sem bater em ninguém.
   Uso: node testes/dano2d.js   Não modifica arquivos nem saves. */
const { carregar2D } = require('./corrida2d');
let falhas = 0, n = 0;
const ok = (c, m, e) => { n++; if(!c){ falhas++; console.log('  ✗ ' + m + (e != null ? ' ' + JSON.stringify(e).slice(0, 300) : '')); } else console.log('  ✓ ' + m); };
const J = carregar2D();
J.run(`globalThis._sala = (sk, ano, mult, cat) => {
  const carros = []; for(let k = 0; k < 4; k++) carros.push({ id: 'c' + k, nome: 'P' + k, grid: k + 1, me: k === 0, ia: { ritmo: .97, ruido: .2, erros: 0 }, danoMult: k === 0 ? mult : 1 });
  const S = C2D.Sessao.criar({ trkId: 'br_int', ano, sk, nivel: 0, cat, tipo: 'corrida', voltas: 3, carros, semente: 5 }); S.eu.autopiloto = true; S.eu.ia = C2D.IA.criar({ ritmo: .97 });
  let g = 0; while(!(S.verdeEm && S.t > S.verdeEm + 9) && g++ < 120 * 60) C2D.Sessao.passo(S, null, C2D.DT); return S; }`);
const pecas = J.run(`(() => { const r = {}; for(const [k, sk, ano, cat] of [['f1', 'f1', 1992], ['f1-60', 'f1', 1965], ['nascar', 'nascar', 2020, 'nascar_cup']]){ const S = _sala(sk, ano, 1, cat); r[k] = Object.keys(S.eu.partes).join(' '); } return r; })()`);
ok(/asaD bico carenagem latE latD asaT FE FD TE TD/.test(pecas.f1), 'o F1 de 1992 tem asas, bico, carenagem do motor, as duas laterais e as rodas', pecas.f1);
ok(/^bico carenagem/.test(pecas['f1-60']) && !/lat|asa/.test(pecas['f1-60']), 'o charuto dos anos 60 não tem asa nem lateral para perder', pecas['f1-60']);
ok(/paraF paraT latE latD/.test(pecas.nascar), 'o carro fechado tem para-choques e portas', pecas.nascar);
const b = J.run(`(() => { const D = C2D.Dano, hit = (mult, l) => { const S = _sala('f1', 1992, mult), c = S.eu; for(const q of l) D.impacto(S, c, ...q); return { S, c, m: c.mascara, dano: c.dano, det: S.detritos || [] }; };
  const lado = hit(1, [[.1, .95, 20, 0, -1]]), fraco = hit(1, [[.1, .95, 6, 0, -1]]), dir = hit(1, [[.1, -.95, 20, 0, 1]]), asa = hit(1, [[2.2, .1, 13, -1, 0]]), bico = hit(1, [[2.2, .1, 24, -1, 0]]), red = hit(.3, [[.1, .95, 24, 0, -1]]), rodaR = hit(.3, [[1.6, .85, 17, 0, -1]]), rodaN = hit(1, [[1.6, .85, 26, 0, -1]]);
  const g = lado.det.find(p => p.grande), z0 = g.z, S = lado.S, v0 = Math.hypot(g.vx, g.vy); let alto = 0, parou = null; for(let i = 0; i < 120 * 20; i++){ C2D.Dano.detritos(S, C2D.DT); alto = Math.max(alto, g.z); if(parou == null && g.parado != null) parou = g.t; }
  let sumiu = false; for(let i = 0; i < 120 * 120 && !sumiu; i++){ C2D.Dano.detritos(S, C2D.DT); sumiu = S.detritos.indexOf(g) < 0; }
  const c = asa.c, marcas = c.marcasDano.length; D.reparar(c); const rep = { m: c.mascara, h: c.partes.asaD.h, marcas0: marcas, marcas: c.marcasDano.length };
  const S9 = _sala('f1', 1992, 1), a9 = S9.carros[1], e9 = S9.eu, antes = JSON.stringify(Object.values(e9.partes).map(p => p.h)); D.voar(S9, a9, 'latE', ['latE']); const pv = S9.detritos[S9.detritos.length - 1]; pv.x = e9.x; pv.y = e9.y; pv.z = 0; pv.vx = pv.vy = pv.vz = 0; D.detritos(S9, C2D.DT); const igual = antes === JSON.stringify(Object.values(e9.partes).map(p => p.h)) && !pv.ultCarro;
  return { lado: lado.m, fraco: fraco.m, fracoH: fraco.c.partes.latE.h, dir: dir.m, asa: asa.m, bico: bico.m, leva: (bico.det.find(p => p.parte === 'bico') || {}).leva, dono: g.dono, parte: g.parte, v0, alto, parou, sumiu, red: red.m, redDrag: red.c.dm.drag, ladoDrag: lado.c.dm.drag, rodaR: rodaR.m, rodaN: rodaN.m, rep, igual, nan: [lado, asa, bico, red].some(q => !isFinite(q.c.dano) || q.det.some(p => !isFinite(p.x + p.y + p.z))) }; })()`);
ok(b.lado === 'latE' && b.dir === 'latD', 'pancada de 72 km/h no lado arranca a lateral daquele lado, e só ela', [b.lado, b.dir]);
ok(b.fraco === '' && b.fracoH < 1 && b.fracoH > .5, 'encostada leve só marca, não arranca', b.fracoH);
ok(b.asa === 'asaD', 'de frente, a asa quebra antes do bico', b.asa);
ok(b.bico === 'asaD,bico', 'na pancada forte o bico vai embora com a asa', b.bico);
ok(b.dono && b.parte === 'latE' && b.v0 > 3 && b.alto > .3 && b.parou > .5 && b.parou < 15 && b.sumiu, 'a peça sabe de que carro saiu, voa, para no chão e depois é recolhida', [b.dono, b.parte, +b.v0.toFixed(1), +b.alto.toFixed(2), b.parou, b.sumiu]);
ok(/latE/.test(b.red) && b.redDrag < b.ladoDrag, 'com danos reduzidos a peça ainda se solta, e o carro sente menos', [b.red, b.redDrag, b.ladoDrag]);
ok(!/F|T(E|D)/.test(b.rodaR) && /FE/.test(b.rodaN), 'com danos reduzidos a roda aguenta a pancada que não é de destruir o carro', [b.rodaR, b.rodaN]);
ok(b.rep.m === '' && b.rep.h === 1 && b.rep.marcas0 === 1 && b.rep.marcas === 0, 'o box troca a asa e a peça nova vem sem amassado', b.rep);
ok(b.igual, 'a peça do carro de outra pessoa, no multiplayer, só se vê: não machuca quem passa por cima');
ok(!b.nan, 'nenhum número quebrado');
console.log('\ndano por peça: ' + (falhas ? falhas + ' de ' + n + ' com problema' : n + ' verificações, tudo certo')); process.exit(falhas ? 1 : 0);
