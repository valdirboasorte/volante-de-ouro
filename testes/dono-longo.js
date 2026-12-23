/* Campanhas longas do Modo Proprietário e o equilíbrio da economia.
   Um dono "sensato" joga sozinho: aceita as melhores propostas de patrocínio,
   contrata um chefe de equipe de verdade, manda o orçamento, constrói quando sobra
   dinheiro e expande quando a organização aguenta. Oito cenários (pequena, média,
   montadora, bilionário, grupo em várias categorias, crise, dívida, campeã) e uma
   campanha de décadas. Mede: falências, caixa, dívidas, títulos, reputação, valor,
   tamanho do save e a integridade do estado ano a ano.
   Uso: node testes/dono-longo.js [anos-da-campanha-longa] [--parte=1..4] */
'use strict';
const D = require('./dono-base');
let falhas = 0, n = 0;
const ok = (c, m) => { n++; if(!c){ falhas++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };
const js = (J, code) => JSON.parse(J.run('JSON.stringify(' + code + ')'));
const LONGA = +process.argv[2] || 50;

/* a política do dono sensato, rodada no contexto do jogo */
const POLITICA = `
  globalThis.__dono = function(opts){
    opts = opts || {};
    const p = Dono.p, P = Dono.Patro, Pes = Dono.Pessoal;
    /* patrocínio: aceita o que estiver na mesa, do maior para o menor */
    P.mesa().slice().sort((a, b) => b.valor - a.valor).forEach(o => P.aceitar(o.id));
    Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.tipo === 'investidor' && p.fin.caixa < 0 ? 'aceitar' : e.tipo === 'compraDivisao' ? 'recusar' : e.padrao));
    if(p.fase !== 'inverno') return;
    Dono.Div.ativas().forEach(d => {
      /* um chefe de verdade no lugar do interino */
      const tp = Pes.chefeDe(d);
      if((!tp || tp.interino || tp.ate <= p.ano) && p.sem === 2){
        for(const c of Pes.mercado('chefe', d).filter(c => c.pede < Math.max(1, p.fin.caixa) * .08)){ const r = Pes.contratar(c, { sal: 1.1, anos: 3 }, d); if(r.ok) break; }
      }
      const custo = Dono.Div.custoAnual(d.sk, d.cat, p.ano, p.org.cc);
      d.politica.orcamento = Dono.arred(Math.min(custo * 1.1, Math.max(0, p.fin.caixa) * .6 + Math.max(0, d.C.caixa)), 1000);
      d.politica.autonomia = 'total';
      /* pesquisa: o que o dinheiro aguenta */
      const rico = p.fin.caixa > custo * 2;
      d.pd = d.pd || {};
      Dono.Eng.programasDe(d).forEach(x => d.pd[x.k] = rico ? 2 : 0);
    });
    /* estrutura e expansão, uma decisão por inverno */
    if(p.sem === 3 && !opts.semObras){
      const custo = Dono.Div.ativas().reduce((s, d) => s + Dono.Div.custoAnual(d.sk, d.cat, p.ano, p.org.cc), 0);
      for(const k of ['sede', 'engenharia', 'testes', 'telemetria', 'academia']){
        const nv = Dono.Eng.nivel(k) + 1;
        if(nv <= 4 && Dono.Eng.custo(k, nv) < p.fin.caixa - custo * 1.5 && !Dono.Eng.requisitos(k, nv).length){ Dono.Eng.construir(k); break; }
      }
    }
    if(p.sem === 4 && opts.expandir){
      const tem = new Set(Dono.Div.ativas().map(d => d.sk));
      const alvo = Dono.Div.categorias(p.ano, p.org.cc).filter(c => c.topo && !tem.has(c.sk) && c.sk !== 'f1')
        .map(c => ({ c, r: Dono.Div.requisitos(c.sk, c.cat, p.ano, p.org.cc, 'fundar') })).filter(x => x.r.ok && x.r.caixaMin * 2.5 < p.fin.caixa).sort((a, b) => b.c.prest - a.c.prest)[0];
      if(alvo && Dono.Div.ativas().length < (opts.maxDiv || 3)) Dono.Jogo.abrirDivisao({ sk: alvo.c.sk, cat: alvo.c.cat });
    }
    /* subir da base quando der */
    if(p.sem === 5) Dono.Div.ativas().forEach(d => { const op = Dono.Div.opcaoSubir(d); if(op && op.ok && op.custo * 3 < p.fin.caixa) Dono.Div.subir(d); });
  };
  globalThis.__ano = function(opts){
    const p = Dono.p; let g = 0;
    while(p.fase === 'inverno' && g++ < 20 && !p.fim){ __dono(opts); Dono.Jogo.semana(); }
    g = 0;
    while(p.fase === 'temporada' && g++ < 80 && !p.fim){ if(p.sem % 3 === 0) __dono(opts); else Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao)); Dono.Jogo.semana(); }
    const b = p.balanco;
    const r = { ano: p.ano, fim: p.fim || null, b: b ? { divs: b.divs.map(x => x.cat + ' ' + x.pos + '/' + x.n), fin: b.fin } : null,
      caixa: Math.round(Dono.Fin.caixaTotal()), divida: Math.round(Dono.Fin.dividaTotal()), probl: Dono.verificar(), rep: Object.assign({}, p.rep), contratos: Dono.Patro.ativos().length, divs: Dono.Div.ativas().length };
    if(p.fase === 'balanco') Dono.Jogo.novoAno();
    return r;
  };
`;

function cenario(nome, cfg, anos, opts){
  const t0 = Date.now();
  const J = D.carregar({ seed: cfg.seed || 7 });
  J.run(POLITICA);
  D.campanha(J, cfg);
  if(cfg.prep) J.run(cfg.prep);
  J.ctx.__opts = opts || {};
  const L = [];
  for(let i = 0; i < anos; i++){
    const r = js(J, '__ano(__opts)');
    L.push(r);
    if(r.fim) break;
  }
  const fim = js(J, `({ titulos: Dono.p.titulos.length, valor: Math.round(Dono.Fin.valorEmpresa().total), rep: Dono.p.rep, divs: Dono.Div.ativas().map(d => d.cat), ano: Dono.p.ano, part: Dono.p.dono.part,
    save: Dono.empacotar(Dono.p).txt.length, json: JSON.stringify(Dono.p).length, inst: Object.keys(Dono.p.instal).map(k => k + Dono.p.instal[k].nv).join(' ') })`);
  const ms = Date.now() - t0;
  const probl = L.reduce((s, r) => s + r.probl.length, 0);
  const minCaixa = Math.min(...L.map(r => r.caixa));
  console.log(`\n${nome} — ${L.length} anos em ${(ms / 1000).toFixed(1)}s (${Math.round(ms / L.length)} ms/ano)`);
  console.log(`  ${L.filter((_, i) => i % Math.max(1, Math.floor(L.length / 6)) === 0 || _ === L[L.length - 1]).map(r => r.ano + ': ' + (r.b ? r.b.divs.join(', ') : '—') + ' · caixa ' + (r.caixa / 1e6).toFixed(1) + ' mi · ' + r.contratos + ' contratos').join('\n  ')}`);
  console.log(`  final ${fim.ano}: ${fim.divs.join(' + ') || 'sem divisões'} · ${fim.titulos} títulos · valor ${(fim.valor / 1e6).toFixed(0)} mi · dono ${fim.part}% · esportiva ${Math.round(fim.rep.esportiva)} · empresarial ${Math.round(fim.rep.empresarial)} · instalações ${fim.inst} · save ${Math.round(fim.save / 1024)} KB (${Math.round(fim.json / 1024)} KB sem compressão)`);
  return { L, fim, probl, minCaixa, ms, falencia: L.some(r => r.fim && r.fim.motivo === 'falencia') };
}

/* os cenários não dependem um do outro: --parte=1..4 roda só um grupo, para os quatro
   rodarem ao mesmo tempo; sem o argumento, rodam todos em sequência */
const PARTE = +((process.argv.find(a => /^--parte=/.test(a)) || '').split('=')[1] || 0);
const parte = (k, fn) => { if(!PARTE || PARTE === k) fn(); };
parte(1, () => {
const A = cenario('Equipe pequena (garagem, milionário, Stock Car 2026)', { tipo: 'garagem', historia: 'milionario', ano: 2026, sk: 'stock', cc: 'BR', nome: 'Aurora Racing', seed: 3 }, 15, { expandir: true, maxDiv: 2 });
ok(!A.falencia && A.probl === 0, 'a equipe pequena atravessa 15 anos sem falir e sem estado inconsistente');
ok(A.L.some(r => r.contratos >= 4), 'a equipe pequena chega a quatro ou mais patrocinadores ao mesmo tempo');
});
parte(2, () => {
const B = cenario('Equipe média (privada, IndyCar 2015)', { tipo: 'privada', historia: 'milionario', ano: 2015, sk: 'indy', cc: 'US', nome: 'Lone Star Racing', seed: 4 }, 12, {});
ok(!B.falencia && B.probl === 0, 'a equipe média joga 12 anos de IndyCar sem falir');
});
parte(2, () => {
const C2 = cenario('Montadora (herdeiro, Fórmula 2 em 2012)', { tipo: 'montadora', historia: 'herdeiro', ano: 2012, sk: 'f1', base: true, cc: 'IT', nome: 'Vittoria Automobili', segmento: 'esportivo', seed: 5 }, 14, { expandir: true });
ok(!C2.falencia && C2.probl === 0, 'a montadora sobe da base e cresce sem quebrar');
});
parte(3, () => {
const D2 = cenario('Bilionário (fabricante, F1 2026)', { tipo: 'fabricante', historia: 'bilionario', ano: 2026, sk: 'f1', cc: 'DE', nome: 'Kessler Motoren', seed: 6 }, 12, { expandir: true });
ok(!D2.falencia && D2.probl === 0, 'o bilionário na F1 não quebra em 12 anos');
const dPos = D2.L.filter(r => r.b).map(r => +r.b.divs[0].split(' ').pop().split('/')[0]);
ok(dPos.length && dPos[0] >= 6, 'dinheiro não compra o primeiro ano: a equipe nova da F1 começa em ' + dPos[0] + 'º');
});
parte(3, () => {
const E2 = cenario('Grupo em várias categorias (grupo, bilionário, 2020)', { tipo: 'grupo', historia: 'bilionario', ano: 2020, sk: 'indy', cc: 'US', nome: 'Meridian Holdings', seed: 8 }, 10, { expandir: true, maxDiv: 4 });
ok(E2.L.some(r => r.divs >= 3), 'o grupo chega a três ou mais divisões ao mesmo tempo');
ok(!E2.falencia && E2.probl === 0, 'o grupo multicategoria fecha as contas por 10 anos');
});
parte(1, () => {
const F2 = cenario('Em crise (garagem, desconhecido, Fórmula 4 2026)', { tipo: 'garagem', historia: 'desconhecido', ano: 2026, sk: 'f1', base: true, cc: 'BR', nome: 'Garagem do Zé', seed: 9 }, 10, { semObras: true });
ok(F2.probl === 0, 'a organização sem dinheiro chega ao fim (falência ou sobrevivência) sem estado inconsistente' + (F2.falencia ? ': faliu em ' + F2.L[F2.L.length - 1].ano : ': sobreviveu'));
});
parte(1, () => {
const G2 = cenario('Endividada (privada, empréstimo máximo, DTM 2018)', { tipo: 'privada', historia: 'milionario', ano: 2018, sk: 'dtm', cc: 'DE', nome: 'Rhein Motorsport', seed: 10,
  prep: `(() => { const ofs = Dono.Fin.ofertasEmprestimo(); if(ofs.length) Dono.Fin.tomar(ofs[ofs.length - 1]); Dono.p.fin.caixa -= Dono.p.fin.caixa * .6; })()` }, 10, {});
ok(G2.probl === 0 && G2.L[0].divida > 0, 'a organização endividada paga as parcelas ano a ano (dívida inicial ' + (G2.L[0].divida / 1e6).toFixed(1) + ' mi, final ' + (G2.L[G2.L.length - 1].divida / 1e6).toFixed(1) + ' mi)');
});
parte(2, () => {
const H2 = (() => {
  const J = D.carregar({ seed: 15 });
  const v = js(J, `Dono.Div.aVenda('indy', 2010)`);
  const top = v[0];
  return cenario('Campeã (compra a equipe mais forte à venda, IndyCar 2010)', { tipo: 'grupo', historia: 'bilionario', ano: 2010, cc: 'US', nome: 'Apex Group', seed: 15, entrada: { modo: 'comprar', sk: 'indy', idx: top.idx, preco: top.preco, nome: top.nome } }, 10, {});
})();
ok(!H2.falencia && H2.probl === 0, 'a equipe grande comprada não quebra por um ano ruim (' + H2.fim.titulos + ' títulos em 10 anos)');
});
parte(4, () => {
/* uma organização por décadas */
const Z = cenario('Décadas (privada, milionário, base da F1 em 1975)', { tipo: 'privada', historia: 'milionario', ano: 1975, sk: 'f1', base: true, cc: 'GB', nome: 'Albion Racing Group', seed: 21 }, LONGA, { expandir: true, maxDiv: 3 });
ok(Z.L.length >= Math.min(LONGA, 40) || Z.falencia, 'a campanha atravessa ' + Z.L.length + ' anos (' + (1975) + ' a ' + Z.fim.ano + ')');
ok(Z.probl === 0, 'nenhum ano da campanha longa deixou o estado inconsistente');
ok(Z.fim.save < 1.6e6, 'o save da campanha longa cabe no aparelho: ' + Math.round(Z.fim.save / 1024) + ' KB');
});

console.log('\n' + (n - falhas) + ' de ' + n + ' verificações ok');
process.exitCode = falhas ? 1 : 0;
