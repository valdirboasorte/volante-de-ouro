/* O mercado de profissionais e de pilotos e a evolução do Modo Proprietário
   (assets/dono/mercado.js e ui-mercado.js). Separado de dono.js para os dois
   rodarem ao mesmo tempo. */
const D = require('./dono-base.js');
let n = 0, falhas = 0;
const ok = (c, t) => { n++; if(!c) falhas++; console.log((c ? '  ✓ ' : '  ✗ ') + t); };
const js = (J, codigo) => JSON.parse(J.run('JSON.stringify(' + codigo + ')'));
console.log('\nMercado de profissionais e evolução');
const J11 = D.carregar({ seed: 61, ui: true });
D.campanha(J11, { tipo: 'grupo', historia: 'bilionario', ano: 2026, sk: 'f1', cc: 'BR', nome: 'Aurora Racing' });
const mp = js(J11, `(() => {
  const p = Dono.p, d = Dono.Div.ativas()[0], MP = Dono.MP;
  const ch = MP.lista('chefe', d), series = [...new Set(ch.map(c => c.sk))];
  const livre = MP.filtrar(ch, { sit: 'livres', ord: 'chance' })[0];
  /* contratar com a decisão já tomada (o sorteio é testado à parte) */
  const r = Dono.Pessoal.contratar(Object.assign({}, livre), { sal: 1, anos: 2, decidido: true }, d);
  const chefe = Dono.Pessoal.chefeDe(d);
  const caixa0 = d.C.caixa, td0 = d.C.staff.td, multa = MP.multaOcupante('td', d);
  const dem = MP.demitirEng(d.id, 'td');
  const vago = d.C.staff.td === null, pagou = Math.round(caixa0 - d.C.caixa);
  let td = null; for(const c of MP.filtrar(MP.lista('td', d), { ord: 'chance' }).slice(0, 8)){ const x = MP.contratar('td', d.id, c.k, { sal: 1.5, anos: 2 }); if(x.ok){ td = c.nome; break; } }
  /* sem caixa, a proposta nem sai */
  const cx = d.C.caixa, cg = p.fin.caixa; d.C.caixa = 1000; p.fin.caixa = 1000;
  const top = MP.filtrar(MP.lista('proj', d), { ord: 'hab' })[0];
  const semCaixa = MP.contratar('proj', d.id, top.k, { sal: 1, anos: 2 });
  d.C.caixa = cx; p.fin.caixa = cg;
  return { series: series.length, ok: r && r.ok, chefe: chefe && chefe.nome === livre.nome, vago, multaOk: Math.abs(pagou - multa) <= 1000, td, tdNovo: d.C.staff.td && d.C.staff.td.nome, semCaixa: semCaixa.t, td0: td0 && td0.nome };
})()`);
ok(mp.series >= 5, 'chefes reais de pelo menos cinco categorias no mercado (' + mp.series + ')');
ok(mp.ok && mp.chefe, 'o dono contrata um chefe do mercado e ele assume a divisão');
ok(mp.vago && mp.multaOk, 'demitir o diretor técnico deixa o cargo vago e paga a rescisão certa');
ok(!!mp.td && mp.tdNovo === mp.td, 'contratar um diretor técnico no mercado põe ele na engenharia da divisão: ' + mp.td);
ok(/Falta caixa/.test(mp.semCaixa), 'sem caixa para rescisões e três meses de salário, a proposta é recusada: ' + mp.semCaixa);
const pre = js(J11, `(() => {
  const p = Dono.p, d = Dono.Div.ativas()[0], MP = Dono.MP;
  let g = 0; while(p.fase === 'inverno' && g++ < 20){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); }
  const L = MP.mercadoPilotos(d);
  let assinou = null;
  for(const x of MP.filtrar(L.map(y => Object.assign({}, y, { hab: Dono.em(d, () => Chefe.hab(y)) })), { ord: 'hab' }).reverse().slice(0, 25)){ const r = MP.contratarPiloto(d.id, x.nome, 'teste', { sal: 1.6, anos: 2 }); if(r.ok){ assinou = x.nome; break; } }
  /* um jovem reserva: a evolução do fim do ano */
  const jovem = Dono.em(d, C => C.pilotos.filter(x => x.papel !== 'fora').sort((a, b) => Chefe.idade(a) - Chefe.idade(b))[0]);
  const id = Dono.em(d, () => Chefe.idade(jovem)), pot = MP.potencial(jovem, d), antes = Dono.em(d, () => Chefe.hab(jovem));
  g = 0; while(p.ano === 2026 && g++ < 90){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); if(p.fase === 'balanco'){ Dono.Jogo.novoAno(); break; } Dono.Jogo.semana(); }
  const chegou = assinou ? Dono.em(d, C => C.pilotos.some(x => x.nome === assinou && x.papel !== 'fora')) : null;
  const j2 = Dono.em(d, C => C.pilotos.find(x => x.nome === jovem.nome));
  return { assinou, chegou, pendentes: (d.pre || []).length, id, dev: j2 ? j2.devDono || 0 : null, pot, depois: j2 ? Dono.em(d, () => Chefe.hab(j2)) : null, antes, rel: p.devUltimo && p.devUltimo.ano === p.ano };
})()`);
ok(pre.assinou && pre.chegou && pre.pendentes === 0, 'o pré-contrato fechado na temporada vira contrato no inverno seguinte: ' + pre.assinou);
ok(pre.id > 27 || (pre.dev > 0 && pre.depois <= Math.max(pre.pot, pre.antes) + 1), 'o mais jovem do elenco evolui além da curva sem passar do potencial (' + pre.antes + ' → ' + pre.depois + ', POT ' + pre.pot + ', ' + pre.id + ' anos)');
ok(pre.rel, 'a virada do ano deixa o relatório de desenvolvimento');
const olh = js(J11, `(() => {
  const p = Dono.p, d = Dono.Div.ativas()[0], MP = Dono.MP;
  d.C.caixa = Math.max(d.C.caixa, 5e6);
  const r = MP.mandarOlheiro(d.id, null), dup = MP.mandarOlheiro(d.id, null);
  for(let i = 0; i < 4; i++){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); }
  return { ok: r.ok, dup: dup.ok, vistos: Object.keys(d.obs || {}).length, relat: !!(d.olh && d.olh.relat) };
})()`);
ok(olh.ok && !olh.dup && olh.vistos > 0 && olh.relat, 'o olheiro viaja (um por vez) e volta em três semanas com ' + olh.vistos + ' pilotos observados');
const tela = js(J11, `(() => { const U = Dono.UI; const r = []; [['pessoal', { v: 'equipe' }], ['pessoal', { v: 'mercado', cargo: 'chefe', cc: 'GB', q: 70, sk: 'f1', sit: 'livres' }], ['pessoal', { v: 'mercado', cargo: 'td' }], ['pessoal', { v: 'mercado', cargo: 'ceo' }], ['pilotos', { v: 'mercado', q: 72, idade: 24 }], ['pilotos', { v: 'dev' }]].forEach(([k, a]) => { try { const x = U.PAGINAS[k](a); r.push(!!(x && x.html && x.html.length > 200)); } catch(e){ r.push(e.message); } }); return r; })()`);
ok(tela.every(x => x === true), 'as telas do mercado montam com os filtros: ' + JSON.stringify(tela));

/* ── vender, renovar, a janela e o treino livre ── */
const ven = js(J11, `(() => {
  const p = Dono.p, d = Dono.Div.ativas()[0], T = Dono.Eventos.TIPOS;
  const alvo = Dono.em(d, C => C.pilotos.find(x => x.papel === 'titular'));
  const antes = d.C.caixa, valor = 5000000, ev = { id: 'v1', dados: { div: d.id, nome: alvo.nome, valor, quem: 'Equipe Teste' } };
  const tinhaReserva = Dono.em(d, C => !!Dono.MP.herdeiro(C));
  const txt = T.vendaPiloto.resolver(ev, 'vender');
  const tit = Dono.em(d, () => Chefe.titulares().length);
  return { txt, entrou: Math.round(d.C.caixa - antes), valor, saiu: !d.C.pilotos.some(x => x.nome === alvo.nome && x.papel !== 'fora'), tinhaReserva, tit, de: T.vendaPiloto.resolver(ev, 'vender') };
})()`);
ok(ven.saiu && ven.entrou === ven.valor && (!ven.tinhaReserva || ven.tit === 2), 'vender um titular põe o valor certo no caixa (sem multa) e o reserva assume o carro: ' + ven.txt);
ok(/já não está/.test(ven.de), 'a mesma venda não acontece duas vezes');
const seg = js(J11, `(() => {
  const d = Dono.Div.ativas()[0], x = Dono.em(d, C => C.pilotos.find(y => y.papel !== 'fora')), m0 = x.moral == null ? 60 : x.moral;
  const t = Dono.Eventos.TIPOS.vendaPiloto.resolver({ id: 'v2', dados: { div: d.id, nome: x.nome, valor: 1e6, quem: 'Equipe Teste' } }, 'segurar');
  return { t, caiu: (x.moral == null ? 60 : x.moral) < m0 };
})()`);
ok(seg.caiu, 'segurar quem queria sair pesa na moral: ' + seg.t);
const J12 = D.carregar({ seed: 62, ui: true });
D.campanha(J12, { tipo: 'privada', historia: 'milionario', ano: 2026, sk: 'stock', cc: 'BR', nome: 'Aurora Racing' });
const ano = js(J12, `(() => {
  const p = Dono.p, d = Dono.Div.ativas()[0], MP = Dono.MP, r = { decisoes: 0, semNome: 0 };
  /* um jovem reserva, para o treino livre */
  for(const x of MP.mercadoPilotos(d).filter(y => Dono.em(d, () => Chefe.idade(y)) <= 23)){ if(MP.contratarPiloto(d.id, x.nome, 'teste', { sal: 1.6, anos: 1 }).ok){ r.jovem = x.nome; break; } }
  let g = 0; while(p.fase === 'inverno' && g++ < 20){ Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); }
  const j = MP.jovemTL1(d);
  if(j){ const dev0 = j.devDono || 0; d.fdsJovem = true; g = 0; while(d.fdsJovem && g++ < 12) Dono.Jogo.semana(); r.tl1 = { ganhou: (j.devDono || 0) >= dev0, desligou: !d.fdsJovem, relatou: d.relat.length > 0 }; }
  /* outubro: cada contrato que acaba vira decisão; mandar o reserva embora */
  let saiu = null;
  g = 0; while(p.ano === 2026 && g++ < 90){
    Dono.Eventos.abertos().forEach(e => { if(e.tipo === 'renovaPiloto'){ r.decisoes++; const sai = !saiu; if(sai) saiu = e.dados.nome; Dono.Eventos.resolver(e.id, sai ? 'sair' : 'renovar'); } else Dono.Eventos.resolver(e.id, e.padrao); });
    if(p.fase === 'balanco'){ Dono.Jogo.novoAno(); break; } Dono.Jogo.semana();
  }
  r.venciam = r.decisoes; r.saiu = saiu; r.foi = !d.C.pilotos.some(x => x.nome === saiu && x.papel !== 'fora');
  r.ficaram = d.C.pilotos.filter(x => x.papel !== 'fora').every(x => x.ate >= p.ano || x.venceu);
  Dono.Jogo.semana();
  r.janela = Dono.Eventos.abertos().some(e => e.tipo === 'janela'); r.sem = p.sem; r.fase = p.fase;
  /* com o elenco completo não há o que decidir: o jogo só dá a notícia, sem carta na mesa */
  r.cheio = Dono.Div.ativas().every(x => Dono.em(x, C => !Chefe.pendencias().length && !C.pilotos.some(y => y.venceu && y.papel !== 'fora'))); r.avisou = JSON.stringify(p).includes('A janela de inverno está aberta até a semana 9');
  /* o save aguenta tudo isso */
  r.save = JSON.stringify(p).length; r.id = p.id;
  return r;
})()`);
ok(!ano.tl1 || (ano.tl1.ganhou && ano.tl1.desligou), 'o treino livre do jovem vale para um fim de semana só');
ok(ano.decisoes > 0, 'em outubro os contratos de piloto que acabam viram decisão (' + ano.decisoes + ')');
ok(ano.saiu && ano.foi, 'quem o dono deixa sair vai embora no inverno: ' + ano.saiu);
ok((ano.janela || (ano.cheio && ano.avisou)) && ano.fase === 'inverno', 'o avanço para no começo do inverno com a janela aberta (semana ' + ano.sem + (ano.janela ? '' : ', elenco completo: só a notícia') + ')');
ok(ano.save < 3e6, 'o mercado não incha o save: ' + Math.round(ano.save / 1024) + ' KB antes da compressão');

console.log('\n' + (n - falhas) + ' de ' + n + ' verificações ok');
process.exitCode = falhas ? 1 : 0;
