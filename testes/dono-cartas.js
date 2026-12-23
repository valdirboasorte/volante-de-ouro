/* As cartas do domingo (assets/dono/cartas.js) e os defeitos corrigidos na revisão do
   mercado (assets/dono/mercado.js). Uso: node testes/dono-cartas.js */
'use strict';
const D = require('./dono-base.js');
let n = 0, falhas = 0;
const ok = (c, t) => { n++; if(!c) falhas++; console.log((c ? '  ✓ ' : '  ✗ ') + t); };
const js = (J, codigo) => JSON.parse(J.run('JSON.stringify(' + codigo + ')'));
const INV = `(p => { let g = 0; while(p.fase === 'inverno' && g++ < 20){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); } })`;

console.log('Cartas do domingo');
const J = D.carregar({ seed: 71, ui: true });
D.campanha(J, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: 'stock', cc: 'BR', nome: 'Aurora Racing' });
const c1 = js(J, `(() => {
  const p = Dono.p, d = Dono.Div.ativas()[0], K = Dono.Cartas, r = { tipos: {}, erros: [] };
  ${INV}(p);
  /* cada carta e cada opção, na mesma corrida */
  const base = JSON.stringify({ C: d.C, relat: d.relat, ano: d.cartasAno || null, rep: p.rep });
  const volta = () => { const b = JSON.parse(base); d.C = b.C; d.relat = b.relat; d.cartasAno = b.ano; p.rep = b.rep; d.carta = null; };
  const f = () => Dono.Fds.desta().find(x => x.d === d) || { r: d.C.temporada.round, n: d.C.temporada.calendar.length, et: d.C.temporada.calendar[d.C.temporada.round], d };
  const chave = p.ano + '|' + d.C.temporada.round;
  const pes = x => x.nossos.map(y => y.nome + (y.dnf ? 'AB' : y.pos)).join(',');
  volta(); Dono.Fds.grid(d); const semCarta = Dono.Div.correr(d), cxSem = d.C.caixa; r.semCarta = pes(semCarta);
  const habs = () => Dono.em(d, () => Chefe.titulares().map(y => Chefe.hab(y)).join(','));
  Object.keys(K.BARALHO).forEach(k => {
    volta(); const ctx = K.contexto(d, f(), Dono.Fds.grid(d));
    const carta = { chave, k, c: K.BARALHO[k].montar(ctx), op: null }, ops = K.ops(carta);
    if(ops.filter(o => o.neutra).length !== 1) r.erros.push(k + ': precisa de uma opção neutra');
    if(/undefined|NaN|null/.test(K.texto(carta) + JSON.stringify(ops))) r.erros.push(k + ': texto quebrado');
    r.tipos[k] = {};
    ops.forEach(o => {
      volta(); d.carta = JSON.parse(JSON.stringify(carta)); d.carta.op = o.k;
      const h0 = habs(), x = Dono.Div.correr(d);
      if(d.carta) r.erros.push(k + '/' + o.k + ': a carta não saiu da mesa');
      if(!x.carta && o.k !== 'nao') r.erros.push(k + '/' + o.k + ': sem resultado');
      if(x.carta && !x.carta.txt) r.erros.push(k + '/' + o.k + ': resultado sem texto');
      if(x.carta && x.carta.bom === null && !['conversa', 'convidados'].includes(k) && o.k !== 'denunciar') r.erros.push(k + '/' + o.k + ': aposta sem vencedor');
      const din = (d.cartasAno && d.cartasAno.din) || 0;
      /* o prêmio de pista muda junto com a posição: só confere o caixa quando a chegada é a mesma */
      if(pes(x) === r.semCarta && Math.abs((d.C.caixa - cxSem) - din) > 1) r.erros.push(k + '/' + o.k + ': o caixa mudou ' + Math.round(d.C.caixa - cxSem) + ' e a carta diz ' + din);
      if(o.k === 'nao' && pes(x) !== r.semCarta) r.erros.push(k + '/nao: mudou a corrida');
      r.tipos[k][o.k] = pes(x);
    });
  });
  volta();
  return r;
})()`);
ok(Object.keys(c1.tipos).length >= 8 && !c1.erros.length, Object.keys(c1.tipos).length + ' cartas, todas as opções resolvem, e o caixa muda exatamente o que a carta diz' + (c1.erros.length ? ': ' + c1.erros.join('; ') : ''));
const c2 = js(J, `(() => {
  const p = Dono.p, d = Dono.Div.ativas()[0], K = Dono.Cartas, r = { vistas: [], repetiu: 0, telas: 0, quebradas: 0, res: 0 };
  let g = 0;
  while(p.fase === 'temporada' && g++ < 60 && r.vistas.length < 10){
    Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao));
    if(Dono.Fds.desta().length){
      const c = K.desta(d), de = K.desta(d);
      if(c !== de) r.quebradas++;
      if(r.vistas.slice(-3).includes(c.k) && !K.BARALHO[c.k].prioridade) r.repetiu++;
      r.vistas.push(c.k);
      const h = Dono.UI.fdsHTML(); r.telas++; if(!/dn-carta-op/.test(h) || /undefined|NaN/.test(h)) r.quebradas++;
      const ops = K.ops(c); K.escolher(d, ops[r.vistas.length % ops.length].k);
      r.save = JSON.parse(JSON.stringify(p)).divs[0].carta.op === c.op;
    }
    const x = Dono.Jogo.semana(); if(x && x.corridas.some(y => y.r.carta)) r.res++;
  }
  p.fdsModo = 'chefe'; g = 0; while(!Dono.Fds.desta().length && g++ < 9) Dono.Jogo.semana();
  r.chefe = K.desta(d) === null; p.fdsModo = null;
  r.placar = K.placar(d);
  return r;
})()`);
ok(c2.vistas.length >= 8 && !c2.quebradas && c2.save, 'uma carta por fim de semana, na tela e no save: ' + c2.vistas.join(', '));
ok(!c2.repetiu, 'nenhuma carta se repete em menos de quatro fins de semana');
ok(c2.res > 0 && c2.placar.g + c2.placar.p > 0, 'o resultado vai para o relatório da corrida e para o placar do ano: ' + JSON.stringify(c2.placar));
ok(c2.chefe, 'quem deixa os fins de semana com o chefe não recebe cartas');

const J4 = D.carregar({ seed: 5 });
D.campanha(J4, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: 'f1', cc: 'BR', nome: 'Aurora' });
const rd = js(J4, `(() => { const p = Dono.p; Dono.Jogo.semana(); const inv = Dono.Radar.calc(), meta = p.metas.lista.find(x => x.k === 'caixa'); ${INV}(p); const ini = Dono.Radar.calc(); for(let i = 0; i < 30; i++){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); } return { inv, meta, ini, caixa: Math.round(Dono.Fin.caixaTotal()), sem: p.sem }; })()`);
ok(rd.meta.alvo > 0 && rd.inv.projFim > -rd.inv.caixa * .5, 'a taxa de inscrição não vira gasto mensal no radar nem na meta (meta ' + Math.round(rd.meta.alvo / 1e6) + ' mi, projeção de janeiro ' + Math.round(rd.inv.projFim / 1e6) + ' mi)');
ok(Math.abs(rd.ini.projFim - rd.caixa) < rd.caixa * .35, 'a projeção da primeira corrida acerta o caixa de outubro com folga de 35%: ' + Math.round(rd.ini.projFim / 1e6) + ' e ' + Math.round(rd.caixa / 1e6) + ' mi');

const cr = js(J4, `(() => { const p = Dono.p, r = {}, foto = JSON.stringify(p);
  p.fin.caixa -= Dono.Fin.caixaTotal() + 6e6; Dono.Fin.checarCrise();
  const e = Dono.Eventos.abertos().find(x => x.tipo === 'crise'); r.ops = e.ops.map(o => o.t); r.padrao = e.padrao; r.res = {};
  const base = JSON.stringify(p);
  e.ops.forEach(o => { const q = JSON.parse(base); Object.keys(p).forEach(k => delete p[k]); Object.assign(p, q); const cx = Dono.Fin.caixaTotal(); const t = Dono.Eventos.resolver(e.id, o.k); r.res[o.k] = { t, d: Math.round(Dono.Fin.caixaTotal() - cx), part: p.dono.part }; });
  return r; })()`);
ok(cr.ops.length >= 4 && cr.padrao === 'manual', 'a crise oferece saídas com preço: ' + cr.ops.join(' | '));
ok((!cr.res.piloto || cr.res.piloto.d > 0) && cr.res.socio && cr.res.socio.d > 6e6 && cr.res.socio.part < 100, 'vender um piloto e trazer um sócio põem o dinheiro prometido no caixa: ' + JSON.stringify(cr.res));

const vt = js(J4, `(() => { const p = Dono.p, d = p.divs[0], r = {}, foto = p.sem, sl0 = Chefe.superlicenca;
  Chefe.superlicenca = () => ({ ok: true, total: 40 });
  p.sem = 20; p.caixaEntrada = [];
  Dono.em(d, C => { const t = Chefe.titulares(), ja = C.pilotos.find(x => x.papel === 'teste') || Object.assign({}, t[0], { id: 'zz1', nome: 'Reserva Teste', carro: 9 });
    if(C.pilotos.indexOf(ja) < 0) C.pilotos.push(ja);
    ja.papel = 'teste'; delete ja._pediuAno; ja.lesao = 0; ja.nasc = p.ano - 21; ja.real = false; ja.base = null; ja.skill = 99; ja.potFix = 99; ja.devDono = 60; r.nome = ja.nome; });
  Dono.MP.avisos(); const e = Dono.Eventos.abertos().find(x => x.tipo === 'vagaTitular'); r.abriu = !!e;
  if(e){ r.t = Dono.Eventos.resolver(e.id, 'promover'); Dono.em(d, C => { r.tit = Chefe.titulares().map(x => x.nome); }); p.caixaEntrada = []; Dono.MP.avisos(); r.repete = Dono.Eventos.abertos().some(x => x.tipo === 'vagaTitular'); }
  p.sem = foto; Chefe.superlicenca = sl0; return r; })()`);
ok(vt.abriu && vt.tit.length === 2 && vt.tit.includes(vt.nome) && !vt.repete, 'o reserva que alcançou o titular pede a vaga e assume: ' + JSON.stringify(vt));

console.log('\nDefeitos corrigidos na revisão');
const J2 = D.carregar({ seed: 72, ui: true });
D.campanha(J2, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: 'f1', cc: 'BR', nome: 'Aurora F1' });
const v = js(J2, `(() => {
  const p = Dono.p, d = Dono.Div.ativas()[0], MP = Dono.MP, r = {};
  p.fin.caixa = 5e9; d.C.caixa = 2e9;
  /* negociar no inverno: a mesma oferta dá a mesma resposta e o "não" fecha a porta */
  let rec = null, contra = null; const t0 = d.C.inv.tent.pil;
  for(const x of MP.mercadoPilotos(d).slice()){
    const y = MP.contratarPiloto(d.id, x.nome, 'teste', { sal: 1, anos: 2 });
    if(!y.ok && !y.contra && /recusou a proposta/.test(y.t) && !rec) rec = { n: x.nome, de: MP.contratarPiloto(d.id, x.nome, 'teste', { sal: 1.6, anos: 3 }).t };
    if(y.contra && !contra){ const ant = d.C.pilotos.length, c = MP.contraDe(d); const tela = /contraproposta/.test(Dono.UI.PAGINAS.pilotos({ v: 'mercado' }).html); const z = MP.responderContra(d.id, true); const q = d.C.pilotos.find(w => w.nome === x.nome);
      contra = { esperou: d.C.pilotos.length === ant + 1, ok: z.ok, sal: q && q.sal === c.sal, anos: q && q.ate === p.ano + 1, tela, de: MP.responderContra(d.id, true).ok }; }
    if(rec && contra) break;
  }
  r.rec = rec; r.contra = contra; r.tent = d.C.inv.tent.pil === t0;
  /* dois titulares com contrato bastam */
  Dono.em(d, C => Chefe.titulares().forEach(x => { x.venceu = false; delete x.venceu; x.ate = Math.max(x.ate, p.ano + 1); }));
  const falta = 2 - Dono.em(d, () => Chefe.titulares().length);
  for(let i = 0; i < falta; i++){ const x = MP.mercadoPilotos(d).filter(y => !MP.vagaPiloto(d, y, 'titular'))[0]; Dono.em(d, () => Chefe.assinar(x, { sal: 1, anos: 3, n1: false, papel: 'titular' }, 1)); }
  r.tres = MP.contratarPiloto(d.id, MP.mercadoPilotos(d)[0].nome, 'titular', { sal: 1.6, anos: 2 }).t;
  /* o chefe não troca quem o dono contratou para a engenharia */
  const eng = MP.lista('td', d).filter(c => c.hab < 70).sort((a, b) => a.hab - b.hab)[0] || MP.lista('td', d).slice(-1)[0];
  Dono.em(d, C => { C.staff.td = { id: 'x1', nome: eng.nome, cc: eng.cc, funcao: 'td', nv: 41, pot: 41, nasc: 1980, sal: 1e5, ate: p.ano + 2, dono: true }; });
  d.politica.autonomia = 'total';
  ${INV}(p);
  r.fica = d.C.staff.td && d.C.staff.td.nome === eng.nome;
  /* o potencial é teto: nem curva mais ganho passa dele */
  const jov = Dono.em(d, C => { const x = C.pilotos.filter(y => y.papel !== 'fora').sort((a, b) => Chefe.idade(a) - Chefe.idade(b))[0]; const pot = MP.potencial(x, d); x.devDono = 40; return { h: Chefe.hab(x), pot, nome: x.nome }; });
  r.teto = jov;
  /* pré-contrato com quem não aparece na lista do inverno, e na outra divisão */
  let pre = null;
  for(const x of MP.mercadoPilotos(d)){ const y = MP.contratarPiloto(d.id, x.nome, 'teste', { sal: 1.6, anos: 2 }); if(y.ok){ pre = x.nome; break; } }
  r.pre = pre;
  const semana0 = Dono.Div.ativas().length;
  let g = 0; while(p.fase !== 'balanco' && g++ < 90){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); }
  /* no balanço, o contrato novo começa a contar no ano que vem */
  const c = MP.lista('proj', d).filter(y => !y.emprego)[0] || MP.lista('proj', d)[0];
  let k = null; for(let i = 0; i < 12 && !k; i++){ const y = MP.lista('proj', d)[i]; if(!y) break; if(MP.contratar('proj', d.id, y.k, { sal: 1.5, anos: 1 }).ok) k = y.nome; }
  r.bal = k ? d.C.staff.proj.ate - p.ano : null;
  /* tira o piloto da lista do inverno, como a amostra pode fazer */
  const cp0 = MP.cumprirPre; MP.cumprirPre = function(){ if(d.C.inv) d.C.inv.mercado = d.C.inv.mercado.filter(x => x.nome !== pre); return cp0.apply(MP, arguments); };
  Dono.Jogo.novoAno(); MP.cumprirPre = cp0;
  r.veio = d.C.pilotos.some(x => x.nome === pre && x.papel !== 'fora');
  const rest = Dono.desempacotar(localStorage.getItem(Dono.chaveRest(p.id)));
  r.rest = rest.ano === p.ano && rest.divs[0].C.pilotos.some(x => x.nome === pre && x.papel !== 'fora');
  return r;
})()`);
ok(v.rec && /recusou há pouco/.test(v.rec.de), 'um "não" do piloto fecha a porta por duas semanas: ' + (v.rec && v.rec.n));
ok(v.contra && v.contra.esperou && v.contra.ok && v.contra.sal && v.contra.anos && v.contra.tela && !v.contra.de, 'a contraproposta espera a resposta do dono, aparece na tela e vale uma vez: ' + JSON.stringify(v.contra));
ok(v.tent, 'as conversas do dono não gastam as tentativas do chefe');
ok(/já tem dois titulares/.test(v.tres), 'não dá para contratar um terceiro titular: ' + v.tres);
ok(v.fica, 'o chefe não troca o diretor técnico que o dono contratou');
ok(v.teto.h <= v.teto.pot, 'a nota nunca passa do potencial: ' + v.teto.nome + ' ' + v.teto.h + ' de ' + v.teto.pot);
ok(v.pre && v.veio, 'o pré-contrato vale mesmo com o piloto fora da lista do inverno: ' + v.pre);
ok(v.rest, 'o ponto de restauração do ano já tem o piloto do pré-contrato');
ok(v.bal === 1, 'um contrato de um ano assinado no balanço vale para a temporada seguinte (' + v.bal + ')');
const J3 = D.carregar({ seed: 73, ui: true });
D.campanha(J3, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: 'f1', cc: 'BR', nome: 'Aurora Base', base: true });
const b = js(J3, `(() => { const p = Dono.p, d = Dono.Div.ativas()[0], MP = Dono.MP; p.fin.caixa = 5e9; d.C.caixa = 1e9;
  const c = MP.lista('aero', d)[0];
  return { cat: d.cat, serie: MP.serieDiv(d), t: c ? MP.contratar('aero', d.id, c.k, { sal: 1.5, anos: 1 }).t : 'sem lista', aero: !!d.C.staff.aero, tela: /Chefe de equipe|chefe de equipe/.test(Dono.UI.PAGINAS.pessoal({ v: 'mercado', cargo: 'aero', div: d.id }).html) }; })()`);
ok(b.serie === 'f2' || b.serie === 'f3', 'a divisão de base sabe em que série corre: ' + b.cat + ' é ' + b.serie);
ok(!b.aero && b.tela, 'uma equipe de base não contrata um cargo que não tem: ' + b.t);

console.log('\n' + (n - falhas) + ' de ' + n + ' verificações ok');
process.exitCode = falhas ? 1 : 0;
