/* A física simcade (simcade2d.js) e o volante (controle2d.js): o carro do jogador na visão 3D.
   - no limite, a volta sai no tempo do modelo simples dos rivais (a corrida continua justa);
   - câmbio, corte de giro, roda travando e patinando, peso que muda de lado, pneu que esquenta;
   - boxes, ré, muro e troca de modelo no meio da corrida não quebram o carro;
   - a configuração do volante aprende eixos em qualquer ordem, até com pedal que só fala depois de se mexer.
   Uso: node testes/simcade.js   Não modifica arquivos nem saves. */
const { carregar2D } = require('./corrida2d');
const J = carregar2D();
let falhas = 0, n = 0;
const ok = (c, m) => { n++; if(!c){ falhas++; console.log('✗ ' + m); } };

J.run(`globalThis.VOLTA = (trk, ano, sk, sim) => { const P = C2D.Pista.criar(trk, ano, { sk, nivel: 0 }), c = C2D.Carro.criar(P, { sk, ano }); c.sim = sim; C2D.Carro.posicionar(c, P, -6, 0);
  const ia = C2D.IA.criar({ ritmo: 1 }); let t = 0, ult = 0, volta = 0, muro = 0, fora = 0; const v = [];
  while(v.length < 2 && t < 500){ C2D.Carro.passo(c, P, C2D.IA.comandar(ia, c, P, {}), C2D.DT, {}); t += C2D.DT; if(!isFinite(c.x)) return { nan: t }; if(c.batida > 2) muro++; if(Math.abs(c.d) - c.sp.larg / 2 > P.meia) fora++;
    const q = Math.floor(c.sTot / P.L); if(q > volta){ volta = q; v.push(t - ult); ult = t; } }
  return { v: v[1], a: v[0], muro, fora }; };
  /* um campo aberto: pista sem muro, sem grama e sem fim */
  globalThis.CAMPO = f => { const q = C2D.Pista.projetar, p = C2D.Pista.piso, m = C2D.Carro.muro; C2D.Pista.projetar = () => ({ i: 0, s: 0, d: 0 }); C2D.Pista.piso = () => 0; C2D.Carro.muro = () => {}; try { return f(C2D.Pista.criar('br_int', 2024, { sk: 'f1', nivel: 0 })); } finally { C2D.Pista.projetar = q; C2D.Pista.piso = p; C2D.Carro.muro = m; } };
  globalThis.NOVO = (P, o, v) => { const c = C2D.Carro.criar(P, o); c.sim = true; c.vx = c.v = v || 0; return c; };
  globalThis.RODA = (c, P, s, inp, cada) => { for(let k = 0; k < s * 120; k++){ C2D.Carro.passo(c, P, typeof inp === 'function' ? inp(k / 120) : inp, C2D.DT, {}); if(cada) cada(k / 120); } return c; };`);

/* 1. o mesmo tempo de volta dos rivais, em cada tipo de carro e época */
for(const [trk, ano, sk] of [['br_int', 2024, 'f1'], ['mc', 2024, 'f1'], ['br_int', 1990, 'f1'], ['it_imo', 1965, 'f1'], ['de_lau', 1955, 'f1'], ['us_wat', 2024, 'nascar'], ['br_vlc', 2016, 'stock'], ['us_lbh', 2024, 'indy'], ['br_int', 2023, 'wec']]){
  const a = J.run(`VOLTA('${trk}', ${ano}, '${sk}', false)`), b = J.run(`VOLTA('${trk}', ${ano}, '${sk}', true)`), d = b.v / a.v - 1;
  ok(b.v && d > -.012 && d < .025, `${trk} ${ano} ${sk}: volta ${b.v && b.v.toFixed(2)} contra ${a.v.toFixed(2)} (${(d * 100).toFixed(1)}%)${b.nan ? ' número quebrado' : ''}`);
  ok(!b.muro && b.fora < 60, `${trk} ${ano} ${sk}: bateu ${b.muro}, fora ${b.fora}`);
  ok(b.a - a.a < Math.max(1.2, a.a * .025), `${trk} ${ano} ${sk}: a volta da largada ${b.a.toFixed(2)} contra ${a.a.toFixed(2)}`);
}

/* 2. câmbio, giro e rodas */
const r2 = J.run(`CAMPO(P => { const F = { sk: 'f1', ano: 2024 }, r = {}, pe = { steer: 0, acel: 1, freio: 0 }, fr = { steer: 0, acel: 0, freio: 1 };
  let c = NOVO(P, F); c.manual = true; RODA(c, P, 5, pe); r.corte = [c.simE.g, +(c.v / c.sp.vMarcha[0]).toFixed(2), +(c.rpm / c.sp.rpm).toFixed(2)];
  C2D.Sim.trocar(c, 1); RODA(c, P, 2, pe); r.segunda = [c.simE.g, c.v > c.sp.vMarcha[0] * 1.3]; r.recusa = C2D.Sim.trocar(c, -1);
  c = NOVO(P, F); RODA(c, P, 12, pe); r.auto = [c.marcha, Math.round(c.v * 3.6)];
  const marchas = []; RODA(c, P, 3, fr, () => { if(marchas[marchas.length - 1] !== c.marcha) marchas.push(c.marcha); }); r.reduz = marchas.join('');
  let trav = 0; c = NOVO(P, Object.assign({ assist: { abs: false } }, F), 40); RODA(c, P, 1, fr, () => { if(c.travF) trav++; }); r.semABS = trav; const v1 = c.v;
  trav = 0; c = NOVO(P, F, 40); RODA(c, P, 1, fr, () => { if(c.travF) trav++; }); r.comABS = trav; r.abs = c.v < v1;
  let pat = 0; c = NOVO(P, Object.assign({ assist: { tc: false } }, F), 10); RODA(c, P, 1, pe, () => { if(c.patinaR) pat++; }); r.semTC = pat; pat = 0; c = NOVO(P, F, 10); RODA(c, P, 1, pe, () => { if(c.patinaR) pat++; }); r.comTC = pat;
  /* na curva à esquerda o peso vai para a direita; e um carro de 1955 demora mais a assentar que um de hoje */
  const tempo = ano => { const c = NOVO(P, { sk: 'f1', ano }, 40); let t63 = 0, fim = 0; RODA(c, P, 2, { steer: .25, acel: .3, freio: 0 }); fim = c.simE.ty; const d = NOVO(P, { sk: 'f1', ano }, 40); RODA(d, P, 2, { steer: .25, acel: .3, freio: 0 }, t => { if(!t63 && d.simE.ty > fim * .63) t63 = t; }); return [fim > 1, t63]; };
  r.peso = [tempo(2024), tempo(1955)];
  c = NOVO(P, F, 45); const q0 = c.sp && RODA(c, P, .1, pe).simT.q[2]; c.assist.tc = c.assist.estab = false; RODA(c, P, 6, t => ({ steer: .9, acel: 1, freio: 0 })); r.calor = [q0, c.simT.q[2]];
  /* o volante de verdade: o ângulo dele é o das rodas, sem a direção progressiva */
  c = NOVO(P, F, 60); RODA(c, P, .3, { steer: .1, acel: .3, freio: 0, direto: true }); r.direto = +(c.delta / c.sp.d0).toFixed(3);
  c = NOVO(P, F); c.reOk = true; RODA(c, P, 3, fr); r.re = [c.re, c.v > 3 && c.vx < 0]; RODA(c, P, 3, pe); r.saiuRe = [c.re, c.vx > 10];
  c = NOVO(P, F); RODA(c, P, 3, { steer: .5, acel: 0, freio: 1 }); r.parado = [c.v, c.x === 0 || Math.abs(c.x) < .01];
  return r; })`);
ok(r2.corte[0] === 1 && r2.corte[1] < 1.03 && r2.corte[2] > .95, 'manual sem trocar: fica na primeira, no corte de giro ' + JSON.stringify(r2.corte));
ok(r2.segunda[0] === 2 && r2.segunda[1] && r2.recusa === false, 'manual: sobe para a segunda e recusa a redução que passaria do giro ' + JSON.stringify([r2.segunda, r2.recusa]));
ok(r2.auto[0] === 8 && r2.auto[1] > 300 && /^8765432/.test(r2.reduz), 'automático: chega à oitava e reduz na freada ' + JSON.stringify([r2.auto, r2.reduz]));
ok(r2.semABS > 40 && r2.comABS === 0 && r2.abs, 'pé no fundo trava sem ABS e não trava com ele ' + JSON.stringify([r2.semABS, r2.comABS, r2.abs]));
ok(r2.semTC > 30 && r2.comTC === 0, 'pé no fundo patina sem controle de tração e não patina com ele ' + JSON.stringify([r2.semTC, r2.comTC]));
ok(r2.peso[0][0] && r2.peso[1][0] && r2.peso[1][1] > r2.peso[0][1], 'o peso muda de lado, mais devagar no carro antigo ' + JSON.stringify(r2.peso));
ok(r2.calor[1] > r2.calor[0] + .1, 'escorregar esquenta o pneu ' + JSON.stringify(r2.calor));
ok(Math.abs(r2.direto - .1) < .01, 'volante de verdade: 10% do giro dá 10% do esterço, veio ' + r2.direto);
ok(r2.re[0] && r2.re[1] && !r2.saiuRe[0] && r2.saiuRe[1], 'marcha à ré ' + JSON.stringify([r2.re, r2.saiuRe]));
ok(r2.parado[0] === 0 && r2.parado[1], 'parado no freio, o carro não anda ' + JSON.stringify(r2.parado));

/* 3. corrida de verdade com o seu carro na física nova: parada nos boxes e bandeirada, e trocando de modelo no meio */
const r3 = J.run(`(() => { const carros = [{ id: 'ME', me: true, nome: 'Eu', grid: 3, boxAuto: false, assist: { freioAuto: false } }]; for(let k = 0; k < 7; k++) carros.push({ id: 'r' + k, nome: 'R' + k, grid: k < 2 ? k + 1 : k + 2, ia: { ritmo: .97, ruido: .3 } });
  const S = C2D.Sessao.criar({ trkId: 'br_int', ano: 2024, sk: 'f1', nivel: 0, tipo: 'corrida', voltas: 4, carros, semente: 5 }), c = S.eu, ia = C2D.IA.criar({ ritmo: .97 }); c.sim = true; let t = 0, box = false, nan = 0, usou = 0, simples = 0; const pos1 = [];
  while(!S.acabou && t < 600){ /* para entrar nos boxes quem pilota vira o carro para o pit lane: aqui ele aparece lá, na velocidade da entrada */
    if(c.voltas === 1 && !box && !c.box && c.s > S.P.L * .5 && ((c.s - S.P.box.ini) % S.P.L + S.P.L) % S.P.L < 60){ box = true; c.boxPneu = 'H'; const v = Math.min(c.v, 22), st = c.sTot; C2D.Carro.posicionar(c, S.P, c.s, S.P.box.lado * (S.P.meia + 2)); c.sTot = st; c.v = c.vx = v; } if(c.voltas === 2 && c.s > 1500 && c.s < 1900) c.sim = false; else c.sim = true;
    const k = C2D.IA.comandar(ia, c, S.P, S.amb); C2D.Sessao.passo(S, { steer: k.steer, acel: k.acel, freio: k.freio, uma: {} }, C2D.DT); t += C2D.DT; if(!isFinite(c.x + c.v + c.r)) { nan++; break; } if(c.simE) usou++; else simples++; if(!pos1.length && c.voltas === 1) pos1.push(c.pos); }
  return { acabou: !!S.acabou, estado: c.estado, voltas: c.voltas, paradas: c.paradas, pneu: c.pneu.c, nan, usou: usou > 5000, simples: simples > 500, pos: c.pos, pos1: pos1[0], melhor: +c.melhor.toFixed(2), dele: +Math.min(...S.carros.filter(x => x !== c).map(x => x.melhor)).toFixed(2) }; })()`);
ok(r3.acabou && r3.estado === 'chegou' && r3.paradas === 1 && r3.pneu === 'H' && !r3.nan && r3.usou && r3.simples, 'corrida inteira com parada: ' + JSON.stringify(r3));
ok(r3.melhor < r3.dele * 1.02, 'na mão do mesmo piloto o carro anda com os rivais: ' + r3.melhor + ' contra ' + r3.dele);

/* 4. batida forte no muro: o carro para, sem número quebrado, e a pancada conta para o dano */
const r4 = J.run(`(() => { const P = C2D.Pista.criar('br_int', 2024, { sk: 'f1', nivel: 0 }), c = C2D.Carro.criar(P, { sk: 'f1', ano: 2024 }); c.sim = true; C2D.Carro.posicionar(c, P, 300, 0); c.psi += .9; c.vx = c.v = 80; let m = 0;
  for(let k = 0; k < 120 * 6; k++){ C2D.Carro.passo(c, P, { steer: 0, acel: 0, freio: k > 120 ? 1 : 0 }, C2D.DT, {}); m = Math.max(m, c.batida); if(!isFinite(c.x)) return { nan: 1 }; } return { m, v: c.v, grave: c.grave }; })()`);
ok(!r4.nan && r4.m > 10 && r4.v < 5 && r4.grave > 10, 'batida no muro a 288 km/h: ' + JSON.stringify(r4));

/* 5. a configuração do volante, com eixos trocados e pedal que diz 0 até se mexer */
const r5 = J.run(`(() => { const C = C2D.Controle, W = C.comecar(), id = 'Volante X', f = { [id + '|e0']: 0, [id + '|e1']: 0, [id + '|e2']: 0, [id + '|e5']: 0, [id + '|b4']: 0, [id + '|b5']: 0 }; const trilha = [];
  const espera = (q, s) => { const a = W.i; C.andar(W, Object.assign({}, f), 1 / 60); Object.assign(f, q); for(let k = 0; k < s * 60; k++){ if(C.andar(W, Object.assign({}, f), 1 / 60)) break; } trilha.push(W.i - a); };
  const k = n => id + '|' + n; espera({}, 1); espera({ [k('e0')]: -1 }, 1); espera({ [k('e0')]: 1 }, 1); espera({ [k('e0')]: 0 }, .2);
  espera({ [k('e5')]: -1 }, 1); espera({ [k('e5')]: 1 }, 1); espera({ [k('e1')]: -1 }, 1); espera({ [k('e1')]: 1 }, 1); espera({ [k('b4')]: 1 }, 1); espera({}, 1); espera({ [k('b4')]: 0, [k('b5')]: 1 }, 1);
  const V = W.V, bt = Array.from({ length: 12 }, () => ({ value: 0, pressed: false })), g = { id, connected: true, mapping: '', axes: [0, 0, 0, 0, 0, 0], buttons: bt }; C.salvar({ volante: V, giro: 900 }); navigator.getGamepads = () => [g]; const E = {}, sp = { tipo: 'formula', ano: 2024 };
  const a = C.volante(E, sp); g.axes[5] = 1; g.axes[1] = 1; C.volante(E, sp); g.axes[5] = 0; g.axes[1] = -1; g.axes[0] = -.1; bt[4] = { value: 1, pressed: true }; const b = C.volante(E, sp); g.connected = false; const d = C.volante(E, sp);
  C.salvar({ volante: null }); return { trilha: trilha.join(''), V, parado: [a.acel, a.freio, a.steer], b: [b.acel, b.freio, b.steer, b.botoes.sobe, b.botoes.desce], solto: d }; })()`);
ok(r5.trilha === '01101111101', 'os passos da configuração: ' + r5.trilha);
ok(r5.V.esq.e === 0 && r5.V.dir.v === 1 && r5.V.acel.e === 5 && r5.V.acel.r === 1 && r5.V.freio.e === 1 && r5.V.sobe.b === 4 && r5.V.desce.b === 5, 'os eixos e botões aprendidos: ' + JSON.stringify(r5.V));
ok(r5.parado.every(x => Math.abs(x) < 1e-9), 'pedal que nunca se mexeu está solto: ' + JSON.stringify(r5.parado));
ok(Math.abs(r5.b[0] - .5) < .02 && r5.b[1] === 1 && Math.abs(r5.b[2] - .1 * 900 / 380) < .01 && r5.b[3] && !r5.b[4], 'lido na pista: ' + JSON.stringify(r5.b));
ok(r5.solto === null, 'volante desligado: volta para o teclado');

/* 6. a direção firme na reta (Assist.firmeza), com a alavanca de um controle comum: um toque em alta velocidade não
   vira nem roda o carro, ainda dá para trocar de faixa, e na curva e no miolo lento o volante volta inteiro */
const r6 = J.run(`(() => { const pad = { id: 'pad', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ value: 0, pressed: false })) }; navigator.getGamepads = () => [pad]; const L = C2D.lim, r = { padrao: C2D.Controle.conf().firme, toque: [] };
  const toque = (P, o, x, s, nv) => { const v = C2D.Carro.criar(P, o).sp.vmax * .9, c = NOVO(P, o, v), E = C2D.Entrada.criar({}), S = { P, amb: {} }, h = c.psi = P.hd[0]; let ang = 0, lado = 0; pad.buttons[7].value = .6;
    for(let k = 0; k < 300; k++){ pad.axes[0] = k > 24 && k <= 24 + s * 120 ? -x : 0; C2D.Carro.passo(c, P, C2D.Entrada.ler(E, C2D.DT, c.v, c.sp, C2D.Assist.firmeza(S, c, nv, E.steer)), C2D.DT, {}); ang = Math.max(ang, Math.abs(c.psi - h) * 57.3); lado = Math.max(lado, c.y * Math.cos(h) - c.x * Math.sin(h)); } return [+ang.toFixed(1), +lado.toFixed(1)]; };
  for(const [sk, ano] of [['f1', 2024], ['f1', 1990], ['f1', 1965], ['stock', 2016], ['nascar', 2016], ['wec', 2016]]) CAMPO(() => { const P = C2D.Pista.criar('br_int', ano, { sk, nivel: 0 }), o = { sk, ano }; r.toque.push([sk + ano, toque(P, o, .7, .25, 0), toque(P, o, .7, .25, 1), toque(P, o, .7, .25, 2), toque(P, o, 1, .8, 1)]); });
  const P = C2D.Pista.criar('br_int', 2024, { sk: 'f1', nivel: 0 }), c = C2D.Carro.criar(P, { sk: 'f1', ano: 2024 }), S = { P, amb: {} }, em = (i, v, q) => { Object.assign(c, { i, v, vx: v, ar: 0, psi: P.hd[i], box: null }, q || {}); return C2D.Assist.firmeza(S, c, 1, q && q.mao || 0); };
  let reta = 0, curva = 0; for(let i = 0; i < P.n; i++) if(Math.abs(P.linha.k[i]) > Math.abs(P.linha.k[curva])) curva = i;
  r.reta = em(0, 80); r.lento = em(0, 20); r.curva = em(curva, P.seco.v[curva]); r.antes = em((curva - Math.round(40 / P.ds) + P.n) % P.n, 60); r.box = em(0, 80, { box: { fase: 'x' } });
  r.corrige = em(0, 80, { ar: c.sp.apR, mao: .5 }); r.piora = em(0, 80, { ar: c.sp.apR, mao: -.5 }); r.desligada = C2D.Assist.firmeza(S, c, 0, 0);
  /* a mão do piloto automático passando pela alavanca: a volta sai no mesmo tempo, sem sair da pista */
  const volta = (trk, ano, nv) => { const P = C2D.Pista.criar(trk, ano, { sk: 'f1', nivel: 0 }), c = C2D.Carro.criar(P, { sk: 'f1', ano }), S = { P, amb: {} }, E = C2D.Entrada.criar({}), ia = C2D.IA.criar({ ritmo: 1 }); c.sim = true; C2D.Carro.posicionar(c, P, -6, 0); let t = 0, fora = 0, mao = 1;
    while(c.sTot < P.L && t < 300){ const k = C2D.IA.comandar(ia, c, P, {}); mao += ((E.firme || 1) - mao) * C2D.DT / .4; const q = L(k.steer / mao, -1, 1); pad.axes[0] = q ? -Math.sign(q) * (.12 + .88 * Math.pow(Math.abs(q), 1 / 1.4)) : 0;
      const i = C2D.Entrada.ler(E, C2D.DT, c.v, c.sp, C2D.Assist.firmeza(S, c, nv, E.steer)); C2D.Carro.passo(c, P, { steer: i.steer, acel: k.acel, freio: k.freio }, C2D.DT, {}); t += C2D.DT; if(Math.abs(c.d) - c.sp.larg / 2 > P.meia) fora++; } return [+t.toFixed(2), fora]; };
  r.voltas = [['br_int', 2024], ['mc', 2024], ['it_imo', 1965]].map(([t, a]) => [t, volta(t, a, 0), volta(t, a, 1)]); navigator.getGamepads = () => []; return r; })()`);
ok(r6.padrao === 1, 'a direção firme vem ligada, veio ' + r6.padrao);
for(const [q, solta, firme, muito, fim] of r6.toque){
  ok(firme[0] < 5 && firme[0] < solta[0] / 3 && muito[0] < firme[0], `${q}: um toque na alavanca vira pouco o carro na reta: ` + JSON.stringify([solta, firme, muito]));
  ok(fim[0] < 30 && fim[1] > 4, `${q}: a alavanca no fim troca de faixa sem rodar: ` + JSON.stringify(fim));
}
ok(r6.reta < .3 && r6.lento === 1 && r6.curva > .95 && r6.antes > .95 && r6.box === 1 && r6.desligada === 1, 'firme só na reta, em alta velocidade: ' + JSON.stringify(r6));
ok(r6.corrige > .95 && r6.piora < .3, 'de traseira solta, o volante inteiro é só para corrigir: ' + JSON.stringify([r6.corrige, r6.piora]));
for(const [t, a, b] of r6.voltas) ok(b[1] <= a[1] && Math.abs(b[0] / a[0] - 1) < .005, `${t}: a volta com a direção firme ${b} contra ${a}`);

console.log(falhas ? falhas + ' falha(s) de ' + n : `física simcade e volante: ${n} verificações, tudo certo`);
process.exitCode = falhas ? 1 : 0;
