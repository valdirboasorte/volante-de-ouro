/* ═══ MODO PROPRIETÁRIO · a grande corrida em três atos ═══
   Uma vez por ano, cada divisão tem a corrida que todo mundo assiste: as 24 Horas de Le Mans, a
   Daytona 500, Indianápolis, Mônaco... ou a última etapa, onde não há uma dessas. No lugar da carta
   do domingo o dono comanda do muro três momentos da prova, um de cada vez. Cada escolha mostra a
   chance e o que está em jogo e é resolvida na hora; o que ela dá ou tira vai para dois medidores:
   · Ritmo: pontos na nota dos pilotos nesta corrida;
   · Carro: a saúde do carro. Cada ponto a menos é mais risco de quebra na corrida.
   Depois do terceiro ato, a corrida de verdade acontece com esses dois números.
   Ato sem escolha fica como o box planejou: nada muda. Com os domingos do chefe, não há atos.
   Estado: div.grande (a deste ano) e p.grandes (o resultado de cada uma, para a história). */
(function(){
'use strict';
const Dono = window.Dono;
const clamp = Dono.clamp;
const G = Dono.Grande = {};
const fmt = v => Dono.Fin.fmt(v);
G.CARRO0 = 80;
G.ATOS = 3;

/* ═══ AS SITUAÇÕES ═══ por tipo de prova e por ato. Cada opção: [quem decide, chance de base,
   o que dá certo [ritmo, carro, texto], o que dá errado [ritmo, carro, texto]] */
const S = (t, x, a, b) => ({ t, x, ops: [a, b] });
const O = (t, quem, ch, bom, ruim) => ({ t, quem, ch, bom, ruim });
G.SITUACOES = {
  resistencia: [
    [ S('O tráfego da primeira hora', 'Sessenta carros de categorias diferentes dividem a pista, e os lentos não olham no retrovisor.',
        O('Passar todo mundo já', 'piloto', .5, [9, -4, 'Passou em bloco e abriu vantagem.'], [-4, -20, 'Tocou num retardatário e entortou a lateral.']),
        O('Esperar as retas', 'piloto', .7, [3, 0, 'Passou um por um, sem sustos.'], [-2, 0, 'Ficou preso no tráfego.'])),
      S('Quarenta graus no asfalto', 'Os pneus estão derretendo e a parada é só daqui a dez voltas.',
        O('Esticar até a parada', 'td', .5, [8, -6, 'O pneu aguentou e a parada caiu na hora certa.'], [-5, -14, 'O pneu estourou longe do box.']),
        O('Parar mais cedo', 'chefe', .7, [3, 2, 'Pneu novo e pista livre.'], [-2, 0, 'Voltou no meio do tráfego.'])) ],
    [ S('Neblina de madrugada', 'São três da manhã e não se vê a placa de freada. Metade do grid tirou o pé.',
        O('Manter o ritmo no escuro', 'piloto', .48, [10, -5, 'Ganhou meio minuto enquanto os outros esperavam.'], [-5, -24, 'Escapou na curva e voltou com o bico quebrado.']),
        O('Aproveitar para revisar o carro', 'chefe', .7, [0, 16, 'Freios e óleo novos, quase sem perder tempo.'], [-3, 8, 'A revisão demorou mais do que devia.'])),
      S('Um farol apagou', 'O carro perdeu o farol esquerdo e ainda faltam quatro horas de noite.',
        O('Correr com um farol só', 'piloto', .48, [9, 0, 'Decorou a pista e não perdeu um segundo.'], [-6, -16, 'Não viu a zebra e quebrou o assoalho.']),
        O('Trocar o bico agora', 'chefe', .7, [1, 12, 'Troca perfeita: o carro voltou inteiro.'], [-4, 8, 'O bico novo não encaixou de primeira.'])) ],
    [ S('A terceira marcha está raspando', 'O câmbio dá sinais de cansaço e falta uma hora e meia.',
        O('Mandar seguir no máximo', 'td', .46, [10, -12, 'O câmbio gemeu, mas foi.'], [-3, -34, 'A marcha quebrou de vez.']),
        O('Pular a terceira', 'piloto', .7, [1, 8, 'Trocou da segunda para a quarta e poupou o câmbio.'], [-3, -2, 'Errou as trocas e perdeu tempo.'])),
      S('A conta do combustível', 'Pelo cálculo do box, o tanque acaba a uma volta do fim.',
        O('Não parar mais', 'chefe', .47, [11, -3, 'Cruzou a linha com o tanque seco.'], [-9, -8, 'Teve que parar com a prova quase no fim.']),
        O('Uma parada curta', 'chefe', .7, [3, 0, 'Só o necessário, em nove segundos.'], [-3, 0, 'A mangueira travou.'])) ]
  ],
  oval: [
    [ S('Três carros lado a lado', 'A primeira volta ainda não acabou e já não cabe mais ninguém na pista.',
        O('Entrar no meio', 'piloto', .5, [9, -3, 'Saiu do outro lado com cinco posições a mais.'], [-4, -20, 'Raspou dos dois lados.']),
        O('Ficar no vácuo', 'piloto', .7, [3, 0, 'Economizou combustível atrás dos líderes.'], [-2, 0, 'O pelotão da frente escapou.'])),
      S('Bandeira amarela cedo', 'O safety car entrou e metade do pelotão vai para o box.',
        O('Ficar na pista', 'chefe', .5, [8, 0, 'Assumiu a ponta do pelotão.'], [-7, 0, 'Os pneus velhos não seguraram ninguém.']),
        O('Parar junto com os outros', 'chefe', .7, [3, 2, 'Ganhou posições na saída do box.'], [-2, 0, 'Saiu do box atrás de quem entrou depois.'])) ],
    [ S('O carro raspou no muro', 'A lateral está amassada e o volante, torto.',
        O('Seguir assim', 'td', .48, [8, -8, 'Torto, mas veloz.'], [-5, -26, 'A suspensão cedeu.']),
        O('Parar e consertar', 'chefe', .7, [-1, 18, 'Martelo, fita e de volta à pista.'], [-4, 10, 'O conserto custou uma volta.'])),
      S('O carro não quer virar', 'O carro sai de frente em todas as curvas e o piloto pede ajuda pelo rádio.',
        O('Mudar o acerto inteiro no box', 'td', .48, [10, 0, 'Virou outro carro.'], [-6, -6, 'Agora ele sai de traseira.']),
        O('Um ajuste pequeno', 'td', .7, [3, 0, 'Melhorou o bastante.'], [-2, 0, 'Não mudou quase nada.'])) ],
    [ S('Relargada a dez voltas do fim', 'Todo mundo junto, pneus gastos, e ninguém vai dar passagem.',
        O('Atacar por fora', 'piloto', .47, [11, -4, 'Segurou por fora e saiu na frente.'], [-6, -24, 'Faltou pista e sobrou muro.']),
        O('Defender por dentro', 'piloto', .7, [3, 0, 'Fechou a porta e manteve o lugar.'], [-3, 0, 'Foi engolido na reta.'])),
      S('Dá para ir até o fim?', 'O marcador diz que falta combustível para duas voltas.',
        O('Não parar', 'chefe', .47, [11, 0, 'Economizou nas curvas e chegou.'], [-10, 0, 'O motor engasgou na última volta.']),
        O('Só um gole', 'chefe', .7, [3, 0, 'Quatro segundos parado e pé embaixo.'], [-3, 0, 'A parada custou o pelotão da frente.'])) ]
  ],
  rua: [
    [ S('A primeira curva é um funil', 'Vinte carros chegam juntos a uma curva onde cabem dois.',
        O('Mergulhar por dentro', 'piloto', .48, [10, -3, 'Ganhou quatro posições numa freada.'], [-5, -22, 'Bateu roda com roda e entortou a suspensão.']),
        O('Esperar a confusão', 'piloto', .7, [3, 0, 'Dois bateram e ele passou limpo.'], [-2, 0, 'Ficou parado atrás da batida.'])),
      S('O muro está a um palmo', 'O engenheiro mostra o mapa: quem raspa o muro ganha dois décimos por volta.',
        O('Raspar o muro', 'piloto', .5, [8, -5, 'Volta mais rápida atrás de volta mais rápida.'], [-4, -20, 'Encostou forte demais.']),
        O('Deixar uma folga', 'piloto', .72, [2, 0, 'Constante e limpo.'], [-1, 0, 'Os da frente abriram.'])) ],
    [ S('Preso atrás de um carro lento', 'Não há lugar para passar e o líder abre um segundo por volta.',
        O('Parar antes de todos', 'chefe', .5, [10, 0, 'Pista livre e pneu novo: ganhou o lugar no box.'], [-7, 0, 'Voltou atrás de outro carro lento.']),
        O('Pressionar até ele errar', 'piloto', .64, [5, -5, 'Ele errou a freada e a porta abriu.'], [-2, -8, 'Os freios esquentaram e nada.'])),
      S('Carro batido na curva estreita', 'O safety car entrou e a janela do box fecha em vinte segundos.',
        O('Trocar os pneus agora', 'chefe', .53, [8, 2, 'Entrou no último segundo e saiu na frente.'], [-6, 0, 'O box não estava pronto.']),
        O('Ficar na pista', 'chefe', .68, [4, 0, 'Os outros pararam e perderam o lugar.'], [-4, 0, 'Foi presa fácil na relargada.'])) ],
    [ S('Os pneus acabaram', 'Faltam oito voltas, o de trás tem pneu novo e a pista não deixa passar.',
        O('Defender até o fim', 'piloto', .5, [8, -5, 'Fechou todas as portas até a bandeirada.'], [-7, -12, 'Travou a roda e perdeu dois lugares.']),
        O('Entregar um lugar e poupar', 'piloto', .74, [1, 6, 'Perdeu um, guardou os outros.'], [-3, 2, 'O segundo da fila também quis passar.'])),
      S('O freio está soltando fumaça', 'O pedal afunda cada vez mais e a freada do porto chega a cada minuto.',
        O('Atacar mesmo assim', 'td', .46, [10, -14, 'Freou no motor e no susto.'], [-4, -32, 'O pedal foi até o fundo.']),
        O('Frear mais cedo', 'piloto', .72, [0, 12, 'O freio esfriou.'], [-3, 5, 'Esfriou, mas custou caro.'])) ]
  ],
  pista: [
    [ S('As luzes vão apagar', 'O piloto pergunta pelo rádio se arrisca tudo na largada.',
        O('Arriscar tudo', 'piloto', .5, [9, -4, 'Reagiu antes de todos.'], [-5, -16, 'Patinou, foi tocado e caiu para trás.']),
        O('Largar limpo', 'piloto', .7, [3, 0, 'Sem erro e sem toque.'], [-2, 0, 'Os do lado saíram melhor.'])),
      S('Com que pneu começar', 'O macio é mais rápido e dura pouco. O duro dura e demora a esquentar.',
        O('Macio, para atacar', 'td', .5, [8, 0, 'Voou nas primeiras voltas.'], [-6, 0, 'O pneu acabou cedo demais.']),
        O('Duro, para durar', 'td', .7, [3, 2, 'Andou no mesmo ritmo a prova toda.'], [-2, 0, 'Demorou a esquentar.'])) ],
    [ S('A janela do box abriu', 'Quem parar antes pode ganhar o lugar do carro da frente.',
        O('Parar já', 'chefe', .5, [9, 0, 'Voltou na frente dele.'], [-6, 0, 'Voltou preso no tráfego.']),
        O('Responder na volta seguinte', 'chefe', .68, [4, 0, 'Parada rápida e lugar mantido.'], [-3, 0, 'Uma porca travou.'])),
      S('O motor está esquentando', 'A temperatura subiu dez graus e não para de subir.',
        O('Potência máxima', 'td', .47, [10, -12, 'Aguentou.'], [-3, -32, 'Saiu fumaça pelo escape.']),
        O('Tirar o pé nas retas', 'td', .72, [0, 14, 'A temperatura voltou ao normal.'], [-3, 6, 'Baixou, mas o ritmo foi embora.'])) ],
    [ S('Pingos no visor', 'Chove de um lado da pista e do outro está seco.',
        O('Pneu de chuva agora', 'chefe', .47, [11, 0, 'O céu desabou uma volta depois.'], [-9, 0, 'Não choveu mais nada.']),
        O('Esperar mais uma volta', 'chefe', .7, [3, 0, 'Decidiu com a pista na mão.'], [-3, 0, 'Passeou na grama antes de parar.'])),
      S('O carro da frente está ao alcance', 'Três décimos, duas voltas e uma chance só.',
        O('Uma manobra só, por fora', 'piloto', .48, [10, -4, 'Passou por fora na última freada.'], [-5, -20, 'Os dois se tocaram.']),
        O('Pressionar e esperar o erro', 'piloto', .66, [4, 0, 'Ele errou.'], [-3, 0, 'Ele não errou.'])) ]
  ]
};
G.ATO_NOME = { resistencia: ['A tarde', 'A noite', 'A manhã'], oval: ['A largada', 'O meio da prova', 'As últimas voltas'], rua: ['A largada', 'O meio da prova', 'As últimas voltas'], pista: ['A largada', 'O meio da prova', 'As últimas voltas'] };

/* ═══ QUAL É A GRANDE CORRIDA ═══ */
G.etapa = function(d){
  const sea = d.C && d.C.temporada; if(!sea || !sea.calendar.length) return null;
  const c = sea.calendar, acha = fn => { const i = c.findIndex(fn); return i < 0 ? null : i; };
  const topo = !!d.C.topo; let i = null;
  if(d.sk === 'wec' && topo) i = acha(e => /24 Horas/.test(e.gp) || /Sarthe/.test(e.circ));
  else if(d.sk === 'nascar' && topo) i = acha(e => /Daytona 500/.test(e.gp));
  else if(d.sk === 'indy') i = acha(e => e.circ === 'Indianapolis' && e.type === 'oval');
  else if(d.sk === 'dtm') i = acha(e => /Norisring/.test(e.circ));
  else if(d.sk === 'f1' || d.sk === 'fe') i = acha(e => /Monte Carlo/.test(e.circ));
  const tem = i != null; if(!tem) i = c.length - 1;
  const e = c[i];
  const tipo = d.sk === 'wec' && topo ? 'resistencia' : e.type === 'oval' ? 'oval' : e.type === 'street' ? 'rua' : 'pista';
  return { i, e, tipo, final: !tem };
};
G.nome = x => x.final ? 'A decisão em ' + x.e.gp : x.e.circ === 'Indianapolis' && x.e.type === 'oval' ? 'A corrida de Indianápolis' : Dono.nomeGP(x.e.gp);

/* a deste fim de semana (cria o estado na primeira vez que a tela pergunta) */
G.desta = function(d){
  const F = Dono.Fds, p = Dono.p;
  if(!F || F.modo() === 'chefe' || !d || !d.C || !d.C.temporada) return null;
  const x = G.etapa(d); if(!x || d.C.temporada.round !== x.i || !F.desta().some(y => y.d === d)) return null;
  const chave = p.ano + '|' + x.i;
  if(d.grande && d.grande.chave === chave) return d.grande;
  const g = Dono.rnd('grande|' + d.id + '|' + chave);
  d.grande = { chave, tipo: x.tipo, nome: G.nome(x), sit: G.SITUACOES[x.tipo].map(L => g.int(0, L.length - 1)), atos: [], ritmo: 0, carro: G.CARRO0 };
  return d.grande;
};
G.sit = (g, i) => { const L = G.SITUACOES[g.tipo][i]; return L[g.sit[i] % L.length]; };
G.acabou = g => g.atos.length >= G.ATOS;
/* quem decide pesa: o piloto contra a média do grid, o chefe e o diretor técnico contra 60 */
G.chance = function(d, o){
  const v = Dono.em(d, C => {
    if(o.quem === 'piloto'){ const f = C.temporada.field, m = f.length ? f.reduce((s, y) => s + (y.skill || 70), 0) / f.length : 75; const L = Chefe.titulares().map(y => Chefe.hab(y)); return ((L.length ? Math.max(...L) : m - 6) - m) * .012; }
    if(o.quem === 'td'){ const t = C.staff && C.staff.td; return ((t ? Chefe.nivelStaff(t) : 45) - 60) * .006; }
    const ch = Dono.Pessoal.chefeDe(d); return ((ch ? Dono.Pessoal.habAtual(ch) : 45) - 60) * .006;
  });
  return clamp(o.ch + v, .25, .88);
};
G.QUEM = { piloto: 'o melhor piloto', td: 'o diretor técnico', chefe: 'o chefe de equipe' };
/* uma escolha: resolve na hora (a sorte é da campanha: recarregar o jogo não muda o resultado) */
G.escolher = function(d, op){
  const g = G.desta(d); if(!g || G.acabou(g)) return '';
  const i = g.atos.length, s = G.sit(g, i);
  if(op === 'plano'){ g.atos.push({ op: 'plano', bom: null }); return 'O box segue o plano.'; }
  const o = s.ops[+op]; if(!o) return '';
  const bom = Dono.sorte('grande|' + d.id + '|' + g.chave + '|' + i + '|' + op) < G.chance(d, o), r = bom ? o.bom : o.ruim;
  g.ritmo = clamp(g.ritmo + r[0], -20, 24); g.carro = clamp(g.carro + r[1], 5, 110);
  g.atos.push({ op: +op, bom, r: r[0], c: r[1] });
  return r[2];
};
/* o texto de um ato já jogado */
G.contar = (g, i) => { const a = g.atos[i], s = G.sit(g, i); return a.op === 'plano' ? { t: s.t, op: 'Seguir o plano do box', txt: 'Nada mudou.', bom: null } : { t: s.t, op: s.ops[a.op].t, txt: (a.bom ? s.ops[a.op].bom : s.ops[a.op].ruim)[2], bom: a.bom, r: a.r, c: a.c }; };
/* a saúde do carro vira confiabilidade só nesta corrida */
G.confiab = g => (g.carro - G.CARRO0) * 1.2;
/* a chance de um carro nosso não quebrar, pela conta da corrida */
G.chega = (d, g) => Dono.em(d, C => { const era = eraOfSeries(C.ano, Chefe.sk()); let r = era.rel + (C.carro.confiab + G.confiab(g) - 60) / 300; if(!C.temporada.isTop) r = Math.min(.95, r + .13); return clamp(r, .35, .975); });
G.premio = function(d){ const n = d.C.temporada.calendar.length, v = Dono.Cartas.unidade(d, n); return { v: v * 8, pod: v * 4, pts: v * 1.5 }; };

/* ═══ OS GANCHOS ═══ */
G.ligar = function(){
  if(G._ligado || !Dono.Div || !Dono.Cartas || !Dono.Cartas.comRitmo) return; G._ligado = true;
  const correr0 = Dono.Div.correr;
  Dono.Div.correr = function(d){
    const sea = d && d.C && d.C.temporada, x = sea ? G.etapa(d) : null, g = d && d.grande;
    if(!x || sea.round !== x.i) return correr0.call(Dono.Div, d);
    const jogou = g && g.chave === Dono.p.ano + '|' + x.i ? g : null, dc = jogou ? G.confiab(jogou) : 0, premio = G.premio(d);
    if(dc) d.C.carro.confiab += dc;
    let r;
    try { r = jogou && jogou.ritmo ? Dono.Cartas.comRitmo(d, [jogou.ritmo, jogou.ritmo], () => correr0.call(Dono.Div, d)) : correr0.call(Dono.Div, d); }
    finally { if(dc) d.C.carro.confiab -= dc; }
    if(!r) return r;
    try {
      const L = r.nossos.filter(n => n.pos && !n.dnf).sort((a, b) => a.pos - b.pos), m = L[0], pos = m ? m.pos : null, nome = jogou ? jogou.nome : G.nome(x);
      const v = Dono.arred(pos === 1 ? premio.v : pos && pos <= 3 ? premio.pod : pos && pos <= 10 ? premio.pts : 0, 1000);
      if(v){ Dono.Fin.naDivisao(d, 'premio', v, nome); r.dinheiro = Math.round((r.dinheiro || 0) + v); }
      if(pos === 1){ Dono.Rep.mexer('esportiva', 5, 'vitória na grande corrida'); Dono.Rep.mexer('popularidade', 5, 'vitória na grande corrida'); }
      else if(pos && pos <= 3){ Dono.Rep.mexer('esportiva', 2, 'pódio na grande corrida'); Dono.Rep.mexer('popularidade', 2, 'pódio na grande corrida'); }
      const p = Dono.p;
      (p.grandes = p.grandes || []).push({ ano: p.ano, nome, div: d.nome, cat: d.cat, pos, piloto: m ? m.nome : null, v });
      if(p.grandes.length > 80) p.grandes.shift();
      r.grande = { nome, pos, v, piloto: m ? m.nome : null, ritmo: jogou ? jogou.ritmo : 0, carro: jogou ? jogou.carro : G.CARRO0, atos: jogou ? jogou.atos.map((a, i) => G.contar(jogou, i)) : [] };
      if(pos && pos <= 3) Dono.noticia(nome + ': ' + m.nome + (pos === 1 ? ' vence' : ' chega em ' + pos + 'º') + ' pela ' + d.nome + ' e leva ' + fmt(v) + '.', 'g', { div: d.id });
    } catch(e){ console.error(e); }
    return r;
  };
  /* três semanas antes, a grande corrida entra no radar */
  const semana0 = Dono.Jogo.semana;
  Dono.Jogo.semana = function(){
    const r = semana0.apply(Dono.Jogo, arguments);
    try {
      const p = Dono.p;
      if(p && !p.fim && p.fase === 'temporada') Dono.Div.ativas().forEach(d => {
        const x = G.etapa(d), e = x && d.cal && d.cal[x.i];
        if(!e || d.C.temporada.round > x.i || d.grandeAviso === p.ano || e.sem - p.sem > 3 || e.sem <= p.sem) return;
        d.grandeAviso = p.ano; const v = G.premio(d);
        Dono.noticia(G.nome(x) + ' vem aí: é a grande corrida do ano da ' + d.nome + '. A vitória paga ' + fmt(v.v) + '.', '', { div: d.id });
      });
    } catch(e){ console.error(e); }
    return r;
  };
};
const ligar0 = Dono.Jogo && Dono.Jogo.ligar;
if(ligar0) Dono.Jogo.ligar = function(){ const r = ligar0.apply(Dono.Jogo, arguments); G.ligar(); return r; };
})();
