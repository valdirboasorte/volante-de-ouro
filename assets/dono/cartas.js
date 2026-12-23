/* ═══ MODO PROPRIETÁRIO · as cartas do domingo ═══
   Em cada fim de semana de corrida o dono recebe uma situação para decidir: o desafio
   de um patrocinador, um duelo com a equipe vizinha, uma peça sem teste, o acerto para a
   chuva... Cada opção mostra o prêmio e o risco, e quem resolve é a corrida: as apostas
   olham o resultado da pista; o ritmo entra na nota dos pilotos só naquele domingo.
   Ninguém é obrigado a jogar: sem escolha vale a opção neutra, e quem deixa os fins de
   semana com o chefe não recebe cartas.
   Estado: div.carta (a carta da próxima etapa) e div.cartasAno (o placar do ano). */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const K = Dono.Cartas = {};
const fmt = v => Dono.Fin.fmt(v);

/* a unidade de dinheiro das apostas: uma fatia do custo de uma etapa daquela categoria */
K.unidade = function(div, n){
  const p = Dono.p;
  const c = Dono.Div.custoAnual(div.sk, div.cat, p.ano, p.org.cc) || 1e6;
  return Math.max(5000, Math.round(c / Math.max(8, n || 16) * .22 / 1000) * 1000);
};
/* a chance de o melhor carro da equipe terminar até a posição k, largando em g: medida nas
   corridas do próprio jogo (ferramentas/dono/chances.js), categoria por categoria.
   P = m / (1 + e^-((k + .5 - a - b·g) / max(.25, s + t·g))) */
K.CHANCES = { f1: [.877, .7, .762, .742, .092], indy: [.912, .962, .776, 1.518, .051], nascar: [.931, 1.184, .809, 2.524, .024], stock: [.995, 2.271, .638, 2.477, .008],
  wec: [.951, 1.368, .736, 1.939, .024], fe: [.982, 1.619, .722, 2.029, .009], dtm: [.995, 1.892, .619, 2.115, -.017], base: [.965, 1.985, .623, 1.969, .012] };
K.chance = function(div, g, k){
  const c = K.CHANCES[div.C && div.C.topo ? div.sk : 'base'] || K.CHANCES.base;
  return c[0] / (1 + Math.exp(-(k + .5 - c[1] - c[2] * g) / Math.max(.25, c[3] + c[4] * g)));
};
const melhorGrid = g => { const L = g.filter(c => !c.rival && c.grid && !c.fora).map(c => c.grid); return L.length ? Math.min(...L) : null; };

/* ═══ O BARALHO ═══
   quando(x): a carta cabe neste fim de semana? montar(x): os números dela (vão para o save).
   ops(c): as opções na tela. A opção com neutra: true é o padrão. fim(c, op, r, x): depois da
   corrida, devolve { bom, txt } e aplica o prêmio ou o castigo. ritmo(c, op, x): pontos na nota. */
K.BARALHO = {
  patrocinio: {
    titulo: 'O desafio do patrocinador',
    quando: x => x.mg != null,
    /* a meta justa é a que tem perto de 50% de chance; a ousada, perto de 20%. O prêmio paga o risco */
    montar: x => {
      const ps = []; for(let k = 1; k <= x.carros; k++) ps.push([k, K.chance(x.div, x.mg, k)]);
      const perto = (alvo, ate) => ps.filter(y => y[0] < ate).sort((a, b) => Math.abs(a[1] - alvo) - Math.abs(b[1] - alvo))[0];
      const a = perto(.5, 999), b = perto(.2, a[0]);
      const premio = (p, perda) => Dono.arred(clamp(perda * (1 - p) / Math.max(.05, p) * 1.15, x.v * .4, x.v * 8), 1000);
      return { alvo: a[0], p: Math.round(a[1] * 100), ga: premio(a[1], x.v * .8), pa: Dono.arred(x.v * .8, 1000),
        alto: b && b[1] >= .05 ? b[0] : 0, q: b ? Math.round(b[1] * 100) : 0, gb: b ? premio(b[1], x.v * 1.5) : 0, pb: Dono.arred(x.v * 1.5, 1000), mg: x.mg, carros: x.carros, marca: x.marca, ct: x.contrato };
    },
    txt: c => (c.marca ? 'A ' + c.marca : 'Um patrocinador da etapa') + ' põe dinheiro na mesa. O seu melhor carro larga em ' + c.mg + 'º de ' + c.carros + '.',
    ops: c => [
      { k: 'aceitar', t: c.alvo === 1 ? 'Apostar na vitória' : 'Chegar até o ' + c.alvo + 'º', ch: c.p / 100, d: 'Se der: + ' + fmt(c.ga) + '. Se não der: − ' + fmt(c.pa) + '.' },
      ...(c.alto ? [{ k: 'dobrar', t: c.alto === 1 ? 'Dobrar: a vitória' : 'Dobrar: até o ' + c.alto + 'º', ch: c.q / 100, d: 'Se der: + ' + fmt(c.gb) + '. Se não der: − ' + fmt(c.pb) + '.' }] : []),
      { k: 'nao', t: 'Agradecer e recusar', d: 'Nada muda.', neutra: true }],
    fim(c, op, r, x){
      const alvo = op === 'dobrar' ? c.alto : c.alvo, bom = x.pos != null && x.pos <= alvo;
      const v = bom ? (op === 'dobrar' ? c.gb : c.ga) : -(op === 'dobrar' ? c.pb : c.pa);
      x.dinheiro(v);
      /* a marca que já está no carro gosta de ganhar a aposta com você */
      const ct = c.ct && (Dono.p.contratos || []).find(y => y.id === c.ct); if(ct) ct.sat = clamp(ct.sat + (bom ? 4 : -3), 0, 100);
      return { bom, din: v, txt: bom ? 'Meta cumprida: + ' + fmt(v) + '.' : 'Meta perdida: − ' + fmt(-v) + '.' };
    }
  },
  duelo: {
    titulo: 'O duelo da vez',
    quando: x => !!x.rival,
    montar: x => ({ rival: x.rival }),
    txt: c => 'O chefe da ' + c.rival + ' disse à imprensa que termina na sua frente. Os jornalistas querem a sua resposta.',
    ops: c => [
      { k: 'topar', t: 'Aceitar o duelo', d: 'Chegar na frente: reputação esportiva +3 e o box anima. Atrás: −2 e o box murcha.' },
      { k: 'nao', t: 'Deixar a pista responder', d: 'Nada muda.', neutra: true }],
    fim(c, op, r, x){
      const dele = r._melhores ? r._melhores[c.rival] : null;
      const bom = x.pos != null && (dele == null || x.pos < dele);
      Dono.Rep.mexer('esportiva', bom ? 3 : -2, 'duelo com a ' + c.rival); x.moral(bom ? 5 : -4, bom ? 'duelo ganho' : 'duelo perdido');
      return { bom, txt: bom ? 'Duelo ganho: a ' + c.rival + ' chegou atrás.' : 'Duelo perdido: a ' + c.rival + ' chegou na frente.' };
    }
  },
  peca: {
    titulo: 'A peça que não foi testada',
    quando: () => true,
    montar: x => ({ ch: Math.round(clamp(.35 + (x.td - 45) * .009, .3, .85) * 100), td: x.tdNome }),
    txt: c => 'A fábrica mandou uma peça nova que nunca foi à pista. ' + (c.td ? c.td + ', o diretor técnico, dá ' + c.ch + '% de chance de ela funcionar.' : 'Sem diretor técnico, o palpite do box é ' + c.ch + '% de chance de ela funcionar.'),
    ops: c => [
      { k: 'dois', t: 'Pôr nos dois carros', ch: c.ch / 100, d: '+7 de ritmo nos dois. Se falhar: −6.' },
      { k: 'um', t: 'Só no segundo carro', ch: c.ch / 100, d: '+7 de ritmo num carro. Se falhar: −6 só nele.' },
      { k: 'nao', t: 'Guardar para o teste', d: 'Nada muda.', neutra: true }],
    ritmo: (c, op, x) => { const s = x.sorte('peca') * 100 < c.ch ? 7 : -6; return op === 'dois' ? [s, s] : [0, s]; },
    fim(c, op, r, x){ const bom = x.sorte('peca') * 100 < c.ch; return { bom, txt: bom ? 'A peça funcionou: o carro andou mais.' : 'A peça atrapalhou: o carro perdeu ritmo.' }; }
  },
  chuva: {
    titulo: 'Nuvem no horizonte',
    quando: x => x.chuva >= .25 && x.chuva <= .8,
    montar: x => ({ ch: Math.round(x.chuva * 100) }),
    txt: c => 'O radar mostra ' + c.ch + '% de chance de chuva na corrida. Os engenheiros esperam a sua palavra sobre o acerto.',
    ops: () => [
      { k: 'agua', t: 'Acerto de chuva', d: 'Se chover: +10 de ritmo. No seco: −6.' },
      { k: 'seco', t: 'Acerto de seco', d: 'No seco: +4 de ritmo. Se chover: −8.' },
      { k: 'nao', t: 'Meio-termo', d: 'Nada muda.', neutra: true }],
    ritmo: (c, op, x) => { const s = op === 'agua' ? (x.molhado ? 10 : -6) : (x.molhado ? -8 : 4); return [s, s]; },
    fim(c, op, r){ const bom = (op === 'agua') === !!r.chuva; return { bom, txt: r.chuva ? (bom ? 'Choveu e o carro estava pronto.' : 'Choveu e o carro estava no acerto errado.') : (bom ? 'Pista seca, como você apostou.' : 'Não choveu: o carro sofreu no seco.') }; }
  },
  conversa: {
    titulo: 'A conversa antes da largada',
    quando: x => x.mg != null,
    montar: x => ({ v: x.v, mg: x.mg }),
    txt: () => 'Os dois pilotos estão no box, de capacete na mão, esperando uma palavra do dono.',
    ops: c => [
      { k: 'elogio', t: 'Dizer que confia neles', d: 'Moral +3 para os dois.', neutra: true },
      { k: 'cobrar', t: 'Cobrar resultado', d: '+6 de ritmo hoje. Se ninguém ganhar posição na corrida: moral −9.' },
      { k: 'bonus', t: 'Prometer um bônus', d: '+6 de ritmo hoje. Se um carro ganhar posição, você paga ' + fmt(c.v) + '.' }],
    ritmo: (c, op) => op === 'elogio' ? [0, 0] : [6, 6],
    fim(c, op, r, x){
      const subiu = r.nossos.some(n => !n.dnf && n.grid && n.pos && n.pos < n.grid);
      if(op === 'elogio'){ x.moral(3, 'confiança do dono'); return { bom: null, txt: 'Os pilotos gostaram: moral +3.' }; }
      if(op === 'cobrar'){ if(!subiu) x.moral(-9, 'cobrança do dono'); else x.moral(2, 'cobrança atendida'); return { bom: subiu, txt: subiu ? 'A cobrança funcionou: ganharam posições.' : 'Ninguém ganhou posição e o clima pesou: moral −9.' }; }
      if(subiu){ x.dinheiro(-c.v); x.moral(5, 'bônus pago'); }
      return { bom: subiu, din: subiu ? -c.v : 0, txt: subiu ? 'A equipe ganhou posições na pista e levou o bônus de ' + fmt(c.v) + '.' : 'Ninguém ganhou posição: bônus guardado.' };
    }
  },
  convidados: {
    titulo: 'Convidados no box',
    quando: () => true,
    montar: x => ({ v: x.v }),
    txt: () => 'Um grupo de empresários paga para assistir à corrida de dentro do box, com direito a fotos e conversa com os mecânicos.',
    ops: c => [
      { k: 'abrir', t: 'Abrir o box', d: '+ ' + fmt(c.v * 1.2) + ' na hora e popularidade +1. A distração custa −4 de ritmo.' },
      { k: 'curto', t: 'Só uma visita no sábado', d: '+ ' + fmt(c.v * .4) + ' e nada mais.', neutra: true },
      { k: 'fechar', t: 'Box fechado', d: 'Concentração total: +2 de ritmo.' }],
    ritmo: (c, op) => op === 'abrir' ? [-4, -4] : op === 'fechar' ? [2, 2] : [0, 0],
    fim(c, op, r, x){
      if(op === 'fechar') return { bom: null, txt: 'Box fechado, equipe concentrada.' };
      const v = c.v * (op === 'abrir' ? 1.2 : .4); x.dinheiro(v); if(op === 'abrir') Dono.Rep.mexer('popularidade', 1, 'convidados no box');
      return { bom: null, din: v, txt: 'Os convidados pagaram ' + fmt(v) + '.' };
    }
  },
  segredo: {
    titulo: 'O envelope sem remetente',
    quando: x => x.r >= 3,
    montar: x => ({ v: x.v }),
    txt: () => 'Deixaram no seu hotel um envelope com os dados de acerto de uma equipe rival. Quem trouxe quer dinheiro.',
    ops: c => [
      { k: 'comprar', t: 'Pagar e usar', d: 'Custa ' + fmt(c.v * .8) + ': +10 de ritmo hoje. 25% de chance de virar escândalo (reputação empresarial −7).' },
      { k: 'denunciar', t: 'Entregar à direção de prova', d: 'Reputação empresarial +1.' },
      { k: 'nao', t: 'Rasgar o envelope', d: 'Nada muda.', neutra: true }],
    ritmo: (c, op) => op === 'comprar' ? [10, 10] : [0, 0],
    fim(c, op, r, x){
      if(op === 'denunciar'){ Dono.Rep.mexer('empresarial', 1, 'denúncia de espionagem'); return { bom: null, txt: 'A direção de prova agradeceu: reputação empresarial +1.' }; }
      x.dinheiro(-c.v * .8);
      const caiu = x.sorte('segredo') < .25;
      if(caiu){ Dono.Rep.mexer('empresarial', -7, 'escândalo de espionagem'); Dono.noticia('Escândalo: a ' + x.div.nome + ' usou dados de uma equipe rival no ' + Dono.nomeGP(r.gp) + '.', 'rd'); }
      return { bom: !caiu, din: -c.v * .8, txt: caiu ? 'A história vazou: reputação empresarial −7.' : 'Ninguém descobriu. O carro andou mais.' };
    }
  },
  casa: {
    titulo: 'A corrida em casa',
    /* só onde correr em casa é raro: numa categoria nacional, toda etapa é em casa */
    quando: x => x.casa,
    prioridade: true,
    montar: x => ({ v: x.v }),
    txt: () => 'É o GP do seu país e a arquibancada está com as suas cores.',
    ops: c => [
      { k: 'festa', t: 'Fazer uma festa para a torcida', d: 'Custa ' + fmt(c.v) + ': popularidade +4 e moral +5.' },
      { k: 'pressao', t: 'Pedir tudo dos pilotos', d: '+5 de ritmo hoje. Fora dos pontos, popularidade −2.' },
      { k: 'nao', t: 'Um domingo como os outros', d: 'Nada muda.', neutra: true }],
    ritmo: (c, op) => op === 'pressao' ? [5, 5] : [0, 0],
    fim(c, op, r, x){
      if(op === 'festa'){ x.dinheiro(-c.v); Dono.Rep.mexer('popularidade', 4, 'festa em casa'); x.moral(5, 'festa em casa'); return { bom: true, din: -c.v, txt: 'A torcida saiu cantando: popularidade +4.' }; }
      const bom = r.pts > 0; if(!bom) Dono.Rep.mexer('popularidade', -2, 'decepção em casa');
      return { bom, txt: bom ? 'Pontos em casa, na frente da torcida.' : 'Sem pontos em casa: popularidade −2.' };
    }
  }
};

/* ═══ A CARTA DA ETAPA ═══ sorteada uma vez por fim de semana, sem repetir as três últimas */
K.contexto = function(d, f, g){
  const p = Dono.p, sea = d.C.temporada, nossos = g.filter(c => !c.rival);
  const st = d.C.staff && d.C.staff.td;
  /* o rival da vez: a equipe mais próxima no campeonato (ou na força, na primeira corrida) */
  const doAno = Dono.Rival && Dono.Rival.de(d);
  /* o rival do ano, quando há um, é quem provoca nos domingos */
  const rival = doAno ? doAno.nome : Dono.em(d, () => {
    const L = sea.teams.filter(t => t.id !== 'EU'), pt = t => (sea.cstand && sea.cstand[t]) || 0;
    const eu = sea.teams.find(t => t.id === 'EU') || { str: 60 }, meus = pt('EU');
    const s = L.slice().sort((a, b) => Math.abs(pt(a.id) - meus) - Math.abs(pt(b.id) - meus) || Math.abs(a.str - eu.str) - Math.abs(b.str - eu.str));
    return s[0] ? s[0].name : null;
  });
  const at = Dono.Patro.ativos(d);
  const ct = at.length ? at[f.r % at.length] : null;
  return { div: d, r: f.r, mg: melhorGrid(nossos), carros: Math.max(2, Object.keys((sea.qs && sea.qs.grid) || {}).length || sea.teams.length * 2), contrato: ct ? ct.id : null, chuva: f.et.rainP || 0, casa: f.et.cc === p.org.cc && sea.calendar.filter(e => e.cc === p.org.cc).length <= 2, rival, v: K.unidade(d, f.n),
    td: st ? Dono.em(d, () => Chefe.nivelStaff(st)) : 45, tdNome: st ? st.nome : null, marca: ct ? Dono.Patro.marca(ct.marca).nome : null };
};
K.desta = function(d){
  const F = Dono.Fds, p = Dono.p;
  if(!F || F.modo() === 'chefe' || !d.C || !d.C.temporada) return null;
  /* no fim de semana da grande corrida, a história é outra (grande.js) */
  if(Dono.Grande && Dono.Grande.desta(d)) return null;
  const f = F.desta().find(x => x.d === d);
  if(!f) return null;
  const chave = p.ano + '|' + f.r;
  if(d.carta && d.carta.chave === chave) return d.carta;
  const x = K.contexto(d, f, F.grid(d));
  const rec = d.cartasRec || [];
  const g = Dono.rnd('carta|' + d.id + '|' + chave);
  const L = Object.keys(K.BARALHO).filter(k => K.BARALHO[k].quando(x) && rec.indexOf(k) < 0);
  if(!L.length) return null;
  const k = L.find(y => K.BARALHO[y].prioridade) || g.pick(L);
  d.cartasRec = [k].concat(rec.filter(y => y !== k)).slice(0, 3);
  d.carta = { chave, k, c: K.BARALHO[k].montar(x), op: null };
  return d.carta;
};
K.ops = carta => K.BARALHO[carta.k].ops(carta.c);
K.texto = carta => K.BARALHO[carta.k].txt(carta.c);
K.opDe = carta => carta.op || (K.ops(carta).find(o => o.neutra) || {}).k;
K.escolher = function(d, op){
  const carta = K.desta(d); if(!carta) return '';
  const o = K.ops(carta).find(y => y.k === op); if(!o) return '';
  carta.op = op;
  return 'Escolha do domingo: ' + o.t.charAt(0).toLowerCase() + o.t.slice(1) + '.';
};
/* o placar das cartas do ano */
K.placar = function(d){ const a = d.cartasAno; return a && a.ano === Dono.p.ano ? a : { ano: Dono.p.ano, g: 0, p: 0, din: 0 }; };

/* ═══ OS GANCHOS ═══ o ritmo do domingo entra em Chefe.hab; o resultado fecha a aposta */
K.ligar = function(){
  if(K._ligado || typeof Chefe === 'undefined' || !Dono.Div) return;
  K._ligado = true;
  const hab0 = Chefe.hab;
  let bonus = null; /* Map piloto → pontos, só durante a corrida */
  Chefe.hab = function(x, ano){
    const v = hab0.call(Chefe, x, ano);
    return bonus && x && bonus.has(x.id) ? clamp(Math.round(v + bonus.get(x.id)), 30, 99) : v;
  };
  /* corre fn com pontos a mais (ou a menos) na nota de quem larga: s[0] para o melhor dos dois, s[1]
     para o outro. Conta quem está no carro hoje, também o reserva no lugar de um machucado */
  K.comRitmo = function(d, s, fn){
    const m = new Map();
    Dono.em(d, C => {
      const sea = C.temporada; try { Chefe.escalar(sea); } catch(e){}
      sea.field.filter(f => f.teamId === 'EU' && f.ativo && f.pid).map(f => C.pilotos.find(y => y.id === f.pid)).filter(Boolean)
        .sort((a, b) => hab0.call(Chefe, b) - hab0.call(Chefe, a)).forEach((y, i) => { if(s[Math.min(i, 1)]) m.set(y.id, s[Math.min(i, 1)]); });
    });
    const antes = bonus; bonus = m;
    try { return fn(); } finally { bonus = antes; }
  };
  const correr0 = Dono.Div.correr;
  Dono.Div.correr = function(d){
    const sea = d && d.C && d.C.temporada, carta = d && d.carta;
    if(!sea || !carta || carta.chave !== Dono.p.ano + '|' + sea.round){
      const g = d && sea && Dono.Decisoes ? Dono.Decisoes.ritmoDe(d) : 0;
      return g ? K.comRitmo(d, [g, g], () => correr0.call(Dono.Div, d)) : correr0.call(Dono.Div, d);
    }
    const def = K.BARALHO[carta.k], op = K.opDe(carta), neutra = (K.ops(carta).find(o => o.k === op) || {}).neutra;
    Dono.Fds.grid(d); /* garante o grid e o tempo da etapa definidos, como na tela */
    const x = { div: d, molhado: !!(sea.clima && sea.clima[sea.round]), sorte: s => Dono.sorte('carta|' + s + '|' + d.id + '|' + carta.chave),
      dinheiro: v => Dono.Fin.naDivisao(d, v > 0 ? 'patrocinio' : 'outros', Math.round(v), def.titulo),
      moral: (v, m) => Dono.em(d, () => Chefe.titulares().forEach(y => Chefe.mexerMoral(y, v, m))) };
    /* "nada muda" é ao pé da letra: a recusa não mexe no ritmo */
    const s = def.ritmo && op !== 'nao' ? def.ritmo(carta.c, op, x) : [0, 0];
    /* o que o grupo decidiu para esta equipe (o simulador, um engenheiro emprestado) soma com a carta */
    const grupo = Dono.Decisoes ? Dono.Decisoes.ritmoDe(d) : 0;
    const r = K.comRitmo(d, [s[0] + grupo, s[1] + grupo], () => correr0.call(Dono.Div, d));
    if(!r) return r;
    try {
      const pos = r.nossos.filter(n => n.pos && !n.dnf).map(n => n.pos);
      x.pos = pos.length ? Math.min(...pos) : null;
      /* a opção que não muda nada não gera linha no resultado */
      if(!(neutra && op === 'nao')){
        const f = def.fim(carta.c, op, r, x) || {};
        const a = K.placar(d);
        d.cartasAno = { ano: a.ano, g: a.g + (f.bom === true ? 1 : 0), p: a.p + (f.bom === false ? 1 : 0), din: Math.round(a.din + (f.din || 0)) };
        if(f.din) r.dinheiro = Math.round((r.dinheiro || 0) + f.din);
        r.carta = { titulo: def.titulo, ritmo: s[0] || s[1] ? s : null, op: (K.ops(carta).find(o => o.k === op) || {}).t, txt: f.txt || '', bom: f.bom == null ? null : !!f.bom,
          /* a aposta pode dar certo e os carros ficarem pelo caminho: o cartão não pode fingir que não viu */
          fora: x.pos == null && r.nossos.length > 0 && f.bom !== false };
      }
    } catch(e){ console.error(e); }
    d.carta = null;
    return r;
  };
};
const ligar0 = Dono.Jogo && Dono.Jogo.ligar;
if(ligar0) Dono.Jogo.ligar = function(){ const r = ligar0.apply(Dono.Jogo, arguments); K.ligar(); return r; };
})();
