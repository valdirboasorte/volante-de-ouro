/* Corrida 2D: o controle de corrida.
   Largada (cada um sai quando reage às luzes), a ordem na pista, as diferenças pelas
   marcas da volta, as bandeiras (amarela, azul, quadriculada), as punições (limites da
   pista), os abandonos (o azar sorteado antes da corrida, como no motor clássico) e o
   resultado no mesmo formato de Gp.resultado: daí em diante o campeonato faz a conta de
   sempre (Gp.chegada → Engine.runRace), sem nada duplicado. */
(function(raiz){
  const C2D = raiz.C2D;
  const { lim } = C2D;
  const K = 16;   /* marcas por volta para as diferenças */

  /* ── acidente grave: fogo e explosão ──
     Uma batida muito forte pode acender o carro. A chance vem da força (c.grave, em m/s: a pancada
     contra o muro mais parte da velocidade ao longo dele) e, acima de tudo, da época: comum nos anos
     50 e 60, com o tanque de alumínio em volta do piloto; cada vez menos depois da célula de
     combustível; quase nunca hoje. Até os anos 80 parte dos incêndios termina em explosão.
     Nada na tela anuncia isso. O sorteio é da semente da corrida e do carro: não mexe no resto. */
  const entre = (tab, x) => { if(x <= tab[0][0]) return tab[0][1]; for(let k = 1; k < tab.length; k++) if(x <= tab[k][0]){ const a = tab[k - 1], b = tab[k]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return tab[tab.length - 1][1]; };
  const FOGO = [[1950, .62], [1962, .62], [1970, .54], [1978, .42], [1985, .2], [1994, .07], [2003, .02], [2012, .007], [2022, .004]];
  const EXPLODE = [[1950, .42], [1970, .34], [1978, .2], [1985, .05], [1992, 0]];
  C2D.Risco = {
    LIMIAR: 40,
    /* a chance de pegar fogo numa batida de força g, naquele ano; e a parte que explode */
    fogo(ano, g){ return entre(FOGO, ano || 1990) * Math.pow(lim((g - C2D.Risco.LIMIAR) / 38, 0, 1), 1.2); },
    explode(ano, g){ return entre(EXPLODE, ano || 1990) * lim((g - 48) / 26, 0, 1); },
    /* uma pancada nova, mais forte que a anterior, sorteia só a chance que ela acrescenta: bater primeiro
       de leve e depois em cheio dá a mesma chance de uma batida só */
    bateu(S, c){
      const g = c.grave || 0;
      if(c.risco || g <= C2D.Risco.LIMIAR || g <= (c.riscoG || 0) + .5) return;
      c.riscoG = g;
      if(c.fam === 'kart' || c.remoto || S.rede) return;
      const p = C2D.Risco.fogo(S.ano, g), p0 = c.riscoP || 0; c.riscoP = Math.max(p, p0);
      if(p <= p0) return;
      const rnd = C2D.rng(C2D.semente('fogo:' + S.semente + ':' + c.id + ':' + Math.round(g * 10)));
      if(rnd() >= (p - p0) / (1 - p0)) return;
      const exp = rnd() < C2D.Risco.explode(S.ano, g), acende = S.t + .15 + rnd() * .9;
      c.risco = { tipo: exp ? 'EXP' : 'INC', acende, explode: exp ? acende + .5 + rnd() * 2.2 : null };
      c.destruido = true;
      if(C2D.Corrida && c.estado === 'pista') C2D.Corrida.abandonar(S, c, 'ACID');
    },
    /* o fogo pega um instante depois da pancada; a explosão, um pouco mais tarde */
    andar(S, c){
      const r = c.risco; if(!r) return;
      if(!c.fogo && S.t >= r.acende){ c.fogo = 'INC'; c.fogoT = S.t; S.eventos.push({ t: S.t, tipo: 'fogo', a: c.id, fogo: 'INC' }); }
      if(r.explode && c.fogo === 'INC' && S.t >= r.explode) C2D.Risco.explodir(S, c);
    },
    explodir(S, c){
      c.fogo = 'EXP'; c.explodiuT = S.t; S.eventos.push({ t: S.t, tipo: 'fogo', a: c.id, fogo: 'EXP' });
      /* as peças que ainda estavam presas voam, menos uma ou outra roda */
      if(!c.partes || !C2D.Dano) return;
      const rnd = C2D.rng(C2D.semente('explode:' + S.semente + ':' + c.id));
      for(const k of Object.keys(c.partes)){
        if(c.partes[k].solta || (C2D.Dano.PECA[k].roda && rnd() < .4)) continue;
        const a = rnd() * 6.283; C2D.Dano.soltar(S, c, k, 0, 0, Math.cos(a), Math.sin(a), 16 + rnd() * 12, rnd);
      }
      for(let q = 0; q < 14; q++){ const a = rnd() * 6.283; C2D.Dano.lascar(S, c, (rnd() - .5) * c.sp.comp, (rnd() - .5) * c.sp.larg, Math.cos(a), Math.sin(a), 18 + rnd() * 16, rnd); }
      C2D.Dano.recalcular(c);
    }
  };

  /* os níveis dos rivais: competência (ritmo no limite, erros, desvio da linha), nunca o carro do jogador */
  C2D.NIVEIS = {
    /* (erros: a chance por volta de passar do ponto numa freada; um piloto de corrida erra pouco) */
    facil:   { n: 'Fácil',   ritmo: .952, faixa: .022, erros: .04, ruido: .65, erroFreio: -.06, ousadia: .6 },
    medio:   { n: 'Médio',   ritmo: .97,  faixa: .018, erros: .025, ruido: .45, erroFreio: -.03, ousadia: .85 },
    dificil: { n: 'Difícil', ritmo: .984, faixa: .014, erros: .015, ruido: .3, erroFreio: 0, ousadia: 1 },
    lenda:   { n: 'Lenda',   ritmo: .995, faixa: .009, erros: .008, ruido: .18, erroFreio: 0, ousadia: 1.1 }
  };
  /* da dificuldade da carreira para o nível padrão dos rivais na pista */
  C2D.nivelPadrao = () => {
    const d = typeof Engine !== 'undefined' && Engine.difK ? Engine.difK() : 'equilibrado';
    return d === 'tranquilo' ? 'facil' : d === 'realista' ? 'dificil' : 'medio';
  };

  C2D.Corrida = {
    K,
    /* o grid da sessão a partir da entrada do motor (Gp.entrada) ou de uma lista simples.
       ent.carros: [{ id, nome, cor, eq, me, ctrl, grid, ritmo, cons, fora, fracFora }]
       O ritmo de cada rival sai da nota dele no fim de semana (a mesma que o motor usa);
       o azar sorteado (quebra, batida) vira o destino do carro na volta marcada. O jogador
       não tem batida marcada: quem bate é quem dirige. A quebra mecânica vale para todos. */
    montarGrid(ent, opc){
      opc = opc || {};
      const nv = C2D.NIVEIS[opc.nivel] || C2D.NIVEIS.medio;
      const cs = ent.carros.slice().sort((a, b) => a.grid - b.grid);
      const rs = cs.map(c => c.ritmo != null ? c.ritmo : 60), rMax = Math.max(...rs), rMin = Math.min(...rs);
      const N = opc.voltas || 5;
      return cs.map((c, k) => {
        const nota = rMax > rMin ? (c.ritmo - rMin) / (rMax - rMin) : .5;
        const cons = c.cons != null ? c.cons : 60;
        const o = { id: c.id, nome: c.nome, cor: c.cor, eq: c.eq, me: !!(c.me || c.ctrl), grid: c.grid || k + 1, cc: c.cc };
        if(!o.me) o.ia = { ritmo: nv.ritmo + nv.faixa * (nota - .5) * 2, erros: nv.erros * (1.4 - cons / 100), ruido: nv.ruido,
                           erroFreio: nv.erroFreio, agr: (c.agr != null ? c.agr : C2D.IA.jeito(c.id).agr) * nv.ousadia, cuidado: C2D.IA.jeito(c.id).cuidado };
        if(c.fora && !(o.me && c.fora === 'ACID')) o.destino = { tipo: c.fora, volta: Math.max(1, Math.min(N, Math.ceil((c.fracFora != null ? c.fracFora : .5) * N))) };
        return o;
      });
    },
    /* opc: { voltas, limiteAvisos } ; os carros já estão na sessão com { destino: { tipo, volta } } */
    preparar(S, opc){
      opc = opc || {};
      S.N = Math.max(1, opc.voltas || 5);
      S.limiteAvisos = opc.limiteAvisos != null ? opc.limiteAvisos : 3;
      S.passoPunicao = opc.passoPunicao || 1;
      S.bandeira = null; S.tFim = null; S.acabou = false; S.lider = null;
      S.fl = { t: Infinity, id: null, volta: null };
      for(const c of S.carros){
        c.estado = 'pista'; c.cp = []; c.fim = null; c.penal = 0; c.foraTipo = null; c.foraVolta = null;
        /* a reação às luzes: 0,17 a 0,30 s (o jogador reage com o próprio dedo) */
        c.atraso = c.me ? 0 : .17 + ((C2D.semente('reac:' + c.id + ':' + S.semente) % 1000) / 1000) * .13;
        c.pos = 0;
      }
      S.ordem = S.carros.slice();
    },

    /* antes da física de cada carro: segura quem ainda não reagiu, conduz o destino */
    comando(S, c, cmd){
      if(S.verdeEm != null && c.ia && S.t - S.verdeEm < c.atraso) return { steer: 0, acel: 0, freio: 1 };
      /* bandeira preta: o desclassificado encosta do lado de fora e para (não fica no meio da pista) */
      if(c.estado === 'fora' && c.foraTipo === 'DSQ' && c.v > 2 && c.ia){
        c.ia.alvoD = (c.d >= 0 ? 1 : -1) * (S.P.meia + 2.5);
        const base = C2D.IA.comandar(c.ia, c, S.P, S.amb);
        return { steer: base.steer, acel: 0, freio: .35 };
      }
      if(c.estado === 'fora') return { steer: 0, acel: 0, freio: 1 };
      if(c.estado === 'chegou'){ if(c.ia) c.ia.ritmo = Math.min(c.ia.ritmo, .55); }
      /* o azar marcado: quebra (perde potência e encosta) ou batida (erro grande numa freada) */
      const dst = c.destino;
      if(dst && !dst.feito && c.estado === 'pista' && c.voltas + 1 >= dst.volta){
        if(dst.tipo === 'MEC'){
          dst.feito = true; c.potencia = .15; S.eventos.push({ t: S.t, tipo: 'quebra', a: c.id, volta: c.voltas + 1 });
        } else if(c.ia && c.v > 25 && Math.abs(S.P.k[c.i]) > 1 / 120){
          dst.feito = true; dst.em = S.t; c.r += (S.P.k[c.i] > 0 ? 1 : -1) * 1.6; c.ia.errandoAte = c.ia.t + 4; c.ia.erroBase += .6;
          S.eventos.push({ t: S.t, tipo: 'erro', a: c.id, volta: c.voltas + 1 });
        }
      }
      /* a batida marcada termina fora da corrida, mesmo que o carro tenha rodado sem bater */
      if(dst && dst.feito && dst.tipo === 'ACID' && c.estado === 'pista' && (c.v < 8 || S.t - dst.em > 5)) C2D.Corrida.abandonar(S, c, 'ACID');
      if(c.potencia != null && c.potencia < 1 && c.ia && c.estado === 'pista'){
        /* encosta do lado de fora e para */
        c.ia.alvoD = (c.d >= 0 ? 1 : -1) * (S.P.meia + 2.5);
        if(Math.abs(c.d) > S.P.meia - c.sp.larg / 2 - .8) cmd = { steer: cmd.steer, acel: 0, freio: .6 };
        if(c.v < 3) C2D.Corrida.abandonar(S, c, 'MEC');
      }
      return cmd;
    },

    abandonar(S, c, tipo){
      if(c.estado === 'fora') return;
      c.estado = 'fora'; c.foraTipo = tipo || 'ACID'; c.foraVolta = c.voltas + 1; c.fantasma = true; c.foraT = S.t;
      S.eventos.push({ t: S.t, tipo: 'abandono', a: c.id, motivo: c.foraTipo, volta: c.voltas + 1 });
      if(c.foraTipo === 'ACID' && C2D.Boxes && S.regras) C2D.Boxes.incidente(S, c);
    },

    /* depois da física: marcas de tempo, chegada, punições, ordem */
    depois(S, dt){
      const P = S.P, L = P.L;
      for(const c of S.carros){
        /* a pancada forte pode acender o carro (mesmo o que já abandonou por causa dela) */
        if(c.grave > C2D.Risco.LIMIAR) C2D.Risco.bateu(S, c);
        if(c.risco) C2D.Risco.andar(S, c);
        if(c.estado === 'fora') continue;
        /* marcas da volta (as diferenças da torre saem delas) */
        if(c.sTot > 0){
          const idx = Math.floor(c.sTot / (L / K));
          while(c.cp.length <= idx) c.cp.push(S.t);
        }
        /* chegada: com a bandeirada, quem cruza a linha termina */
        if(c.estado === 'pista' && c.ini != null && c.voltas > 0){
          if(S.bandeira !== 'quadriculada' && c.voltas >= S.N){
            S.bandeira = 'quadriculada'; S.tFim = S.t; S.eventos.push({ t: S.t, tipo: 'bandeirada', a: c.id });
          }
          if(S.bandeira === 'quadriculada' && c.voltaFeita !== c.voltas){
            c.estado = 'chegou'; c.fim = c.ini; c.voltaFeita = c.voltas; c.fantasma = true;
            S.eventos.push({ t: S.t, tipo: 'chegada', a: c.id, pos: null });
            /* depois da bandeirada o jogador vai devagar até os boxes, no piloto automático */
            if(c.me){ c.ia = c.ia || C2D.IA.criar({ ritmo: .5 }); c.ia.ritmo = .5; c.autopiloto = true; }
            /* drive-through ou stop-and-go que não deu tempo de cumprir vira tempo somado */
            if(C2D.Punicoes && S.pun) C2D.Punicoes.converter(S, c);
          }
        }
        c.voltaFeita = c.voltas;
        /* volta mais rápida (válida) */
        if(c.melhor < S.fl.t){ S.fl = { t: c.melhor, id: c.id, volta: c.voltas }; }
        /* limites da pista: três avisos, depois 5 segundos a cada vez */
        /* depois do limite de avisos, 5 s a cada aviso (rigoroso) ou a cada dois (tolerante) */
        const devidas = c.avisos > S.limiteAvisos ? Math.floor((c.avisos - S.limiteAvisos - 1) / (S.passoPunicao || 1)) + 1 : 0;
        while((c.avisosPunidos || 0) < devidas){
          c.avisosPunidos = (c.avisosPunidos || 0) + 1; c.penal += 5;
          S.eventos.push({ t: S.t, tipo: 'punicao', a: c.id, seg: 5, motivo: 'limites' });
        }
        /* batida que deixou o carro parado ou destruído: abandono */
        /* (o carro destruído para antes: as peças e o carro ficam onde a batida deixou) */
        if(((c.destruido || c.dano >= .85) && c.v < 4) || (c.destino && c.destino.feito && c.destino.tipo === 'ACID' && c.v < 2 && c.parado > 1.2)) C2D.Corrida.abandonar(S, c, 'ACID');
      }
      /* fim: todos chegaram, ou um minuto e meio depois do vencedor */
      if(S.bandeira === 'quadriculada' && !S.acabou){
        const rodando = S.carros.some(c => c.estado === 'pista');
        if(!rodando || S.t - S.tFim > 90) S.acabou = true;
      }
      const antes = new Map(S.ordem.map(c => [c, c.pos]));
      S.ordem = C2D.Corrida.ordem(S);
      S.ordem.forEach((c, k) => c.pos = k + 1);
      S.lider = S.ordem[0];
      /* a direção de prova: toques investigados, ultrapassagem sob safety car e por fora da pista
         (dá para devolver a posição), punições a cumprir (punicoes2d.js) */
      if(C2D.Punicoes && S.pun) C2D.Punicoes.depois(S, antes);
      /* (sem o comissariado: a regra antiga, 5 segundos para quem passa sob safety car) */
      else if((S.sc || S.vsc) && S.eu && S.eu.estado === 'pista' && !S.eu.box){
        const eu = S.eu, a = antes.get(eu);
        if(a && eu.pos < a){
          const passados = S.ordem.filter(o => o !== eu && o.pos > eu.pos && antes.get(o) < a && o.estado === 'pista' && !o.box);
          if(passados.length && !(eu.ultPunSC > S.t - 4)){ eu.ultPunSC = S.t; eu.penal += 5; S.eventos.push({ t: S.t, tipo: 'punicao', a: eu.id, seg: 5, motivo: 'sc' }); }
        }
      }
    },

    /* a ordem: quem chegou (mais voltas, menos tempo com punição), quem roda (pela distância),
       quem abandonou (quem foi mais longe na frente) — a mesma de Gp.ordem */
    ordem(S){
      /* (o desclassificado fica depois de todos, como na classificação oficial) */
      const peso = c => c.estado === 'chegou' ? 0 : c.estado === 'pista' ? 1 : c.foraTipo === 'DSQ' ? 3 : 2;
      return S.carros.slice().sort((a, b) => peso(a) - peso(b)
        || (a.estado === 'chegou' && b.estado === 'chegou' ? (b.voltas - a.voltas) || ((a.fim + a.penal) - (b.fim + b.penal)) : b.sTot - a.sTot));
    },

    /* ── projetar o resto da corrida (o "simular até a bandeirada" instantâneo) ──
       Cada carro segue no ritmo da mediana das próprias voltas válidas (sem volta, a mediana de
       todos corrigida pela força do carro, ou a volta de referência da pista); cada volta leva
       um ruído de ±0,3%, determinístico. Cada parada que falta custa o tempo do box:
       (comprimento da pit lane ÷ limitador − ÷ ritmo de corrida) + o tempo parado.
       O azar sorteado e ainda não ocorrido vira abandono na volta marcada. Quem seria dobrado
       termina com menos voltas, na primeira linha depois do vencedor, como na corrida real. */
    projetar(S){
      const P = S.P, L = P.L, N = S.N, rnd = C2D.rng(C2D.semente('proj:' + S.semente));
      /* os casos em análise se decidem já; o drive-through pendente vira o tempo da regra */
      if(C2D.Punicoes && S.pun) C2D.Punicoes.fechar(S);
      const med = v => { const a = v.slice().sort((x, y) => x - y), n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : null; };
      const validas = c => (c.historico || []).filter(h => h.valida && h.t > 20).map(h => h.t);
      const todas = []; for(const c of S.carros) todas.push(...validas(c));
      const medAll = med(todas);
      let ref = 0; if(P.seco && P.seco.v) for(let i = 0; i < P.n; i++) ref += P.ds / Math.max(8, P.seco.v[i]);
      ref = ref > 20 ? ref * 1.04 : 90;
      const prj = [];
      for(const c of S.carros){
        if(c.estado !== 'pista') continue;
        const dst = c.destino, restam = Math.max(0, N * L - Math.max(0, c.sTot));
        /* o azar marcado: o carro abandona na volta sorteada */
        if(dst && dst.volta <= N){
          const vfim = dst.feito ? c.voltas + 1 : Math.max(c.voltas + 1, dst.volta);
          c.voltas = Math.max(c.voltas, vfim - 1);
          c.sTot = Math.max(c.sTot, (vfim - 1 + .5) * L);
          dst.feito = true; c.estado = 'fora'; c.foraTipo = dst.tipo === 'MEC' ? 'MEC' : 'ACID'; c.foraVolta = vfim; c.fantasma = true; c.foraT = S.t; c.v = 0;
          S.eventos.push({ t: S.t, tipo: 'abandono', a: c.id, motivo: c.foraTipo, volta: vfim });
          continue;
        }
        let ritmo = med(validas(c));
        if(ritmo == null) ritmo = medAll != null ? medAll / Math.max(.8, c.k || 1) : ref / ((c.ia && c.ia.ritmo) || .97);
        const nParadas = c.plano ? c.plano.length : 0;
        const vRitmo = L / ritmo, lim = (S.regras && S.regras.limite) || 22;
        const perda = P.box && P.box.comp ? Math.max(0, P.box.comp * (1 / lim - 1 / vRitmo)) + ((S.regras && S.regras.parado) || 3) : 22;
        let t = 0, falta = restam / L;
        while(falta > 0){ const f = Math.min(1, falta); t += ritmo * f * (1 + (rnd() - .5) * .006); falta -= f; }
        t += nParadas * perda;
        prj.push({ c, ritmo, tfin: S.t + t, nParadas });
      }
      const jaTem = S.carros.some(c => c.estado === 'chegou');
      if(!prj.length && !jaTem){ S.bandeira = 'quadriculada'; S.tFim = S.t; S.acabou = true; S.sc = null; S.vsc = null; S.verm = null; return S; }
      const tLider = S.bandeira === 'quadriculada' && S.tFim != null ? S.tFim : Math.min(...prj.map(q => q.tfin));
      if(S.bandeira !== 'quadriculada'){
        const lid = prj.find(q => q.tfin === tLider);
        S.bandeira = 'quadriculada'; S.tFim = tLider; S.eventos.push({ t: tLider, tipo: 'bandeirada', a: lid.c.id });
      }
      for(const q of prj.slice().sort((a, b) => a.tfin - b.tfin)){
        const c = q.c, x = Math.max(0, Math.floor((q.tfin - tLider) / q.ritmo));
        const voltas = Math.max(c.voltas, N - x), fim = Math.max(c.ini != null ? c.ini : S.t, q.tfin - x * q.ritmo);
        /* as marcas da volta até a linha final (a torre lê as diferenças delas) */
        const t0 = S.t, d0 = Math.max(0, c.sTot), total = voltas * K;
        for(let i = c.cp.length; i < total; i++){
          const f = ((i + 1) * (L / K) - d0) / Math.max(1, voltas * L - d0);
          c.cp[i] = t0 + (fim - t0) * Math.max(0, Math.min(1, f));
        }
        c.paradas = (c.paradas || 0) + q.nParadas;
        if(q.nParadas && c.pneus && c.pneus.length) for(let k = 0; k < q.nParadas; k++) c.pneus.push(c.pneus[c.pneus.length - 1]);
        if(c.plano) c.plano.length = 0;
        /* a volta mais rápida: um pouco melhor que o ritmo do carro */
        if(voltas > c.voltas || isFinite(c.melhor)){
          const mv = Math.min(c.melhor, q.ritmo * (1 - .004 * rnd()));
          c.melhor = mv;
          if(mv < S.fl.t) S.fl = { t: mv, id: c.id, volta: voltas };
        }
        c.voltas = voltas; c.voltaFeita = voltas; c.fim = fim; c.estado = 'chegou'; c.fantasma = true; c.sTot = voltas * L; c.v = 0;
        S.eventos.push({ t: fim, tipo: 'chegada', a: c.id, pos: null });
      }
      S.sc = null; S.vsc = null; S.verm = null;
      S.acabou = true;
      S.ordem = C2D.Corrida.ordem(S);
      S.ordem.forEach((c, k) => c.pos = k + 1);
      S.lider = S.ordem[0];
      return S;
    },

    /* o jogador já está na fila do safety car? (a cortina só abre então.) est guarda o estado entre
       chamadas; scS é a posição do safety car desenhado (mesma unidade de sTot). */
    naFilaSC(S, c, dt, est, scS){
      const L = S.P.L;
      if(est.t0 == null) est.t0 = S.t;
      if(c.estado !== 'pista') return false;
      /* no piloto automático ninguém está olhando: a cortina abre logo */
      if(c.autopiloto) return true;
      if(c.box){ est.acc = 0; return false; }
      let cond = false;
      if(S.sc){
        const desde = S.sc.desde != null ? S.sc.desde : est.t0;
        if(S.t - desde > 45) return true;
        let a = null;
        for(let k = c.pos - 2; k >= 0; k--){ const o = S.ordem[k]; if(o && o.estado === 'pista' && !o.box){ a = o; break; } }
        if(a) cond = (a.sTot - c.sTot) < 30 && c.v - a.v < 3;
        else cond = (scS != null && (((scS - c.sTot) % L) + L) % L < 35) || S.t - desde > 8;
        est.acc = cond ? (est.acc || 0) + dt : 0;
        return est.acc >= 1;
      }
      if(S.vsc){
        if(S.t - est.t0 > 15) return true;
        const teto = C2D.Boxes.tetoSC(S, c);
        cond = c.v <= teto * 1.1;
        est.acc = cond ? (est.acc || 0) + dt : 0;
        return est.acc >= 1.5;
      }
      return false;
    },

    /* a torre: posição, diferença para o líder e para o da frente */
    torre(S){
      const ord = S.ordem, L = S.P.L, lider = ord[0];
      return ord.map((c, k) => {
        const l = { c, pos: k + 1, dif: '', int: '' };
        if(c.estado === 'fora'){ l.dif = c.foraTipo === 'DSQ' ? 'DSQ' : 'ABD'; return l; }
        if(k === 0){ l.dif = c.estado === 'chegou' ? 'Venceu' : 'Líder'; return l; }
        const atras = Math.floor((lider.sTot - c.sTot) / L);
        if(c.estado === 'chegou' && lider.estado === 'chegou'){
          const dv = lider.voltas - c.voltas;
          l.dif = dv >= 1 ? '+' + dv + (dv > 1 ? ' voltas' : ' volta') : '+' + Math.max(0, (c.fim + c.penal) - (lider.fim + lider.penal)).toFixed(1);
          return l;
        }
        if(atras >= 1){ l.dif = '+' + atras + (atras > 1 ? ' voltas' : ' volta'); return l; }
        const i = c.cp.length - 1;
        if(i >= 0 && lider.cp[i] != null) l.dif = '+' + Math.max(0, c.cp[i] - lider.cp[i]).toFixed(1);
        const fr = ord[k - 1];
        if(fr && i >= 0 && fr.cp[i] != null && fr.estado !== 'fora') l.int = '+' + Math.max(0, c.cp[i] - fr.cp[i]).toFixed(1);
        return l;
      });
    },

    /* ── o resultado, no formato de Gp.resultado ── */
    resultado(S){
      const ord = S.ordem, lider = ord[0];
      const fl = S.fl.id != null ? S.carros.find(c => c.id === S.fl.id) : null;
      return {
        ordem: ord.map(c => ({ id: c.id, fora: c.estado === 'fora' ? (c.foraTipo || 'MEC') : null, voltas: c.voltas,
          fim: c.fim != null ? c.fim + c.penal : null, paradas: c.paradas || 0, penal: c.penal, melhor: isFinite(c.melhor) ? c.melhor : null,
          pneus: c.pneus || ['M'], fracFora: c.estado === 'fora' ? Math.min(.99, (c.foraVolta || 1) / S.N) : null,
          /* a batida mais forte (m/s) e o fogo, se houve: o motor da carreira sorteia a lesão com isso */
          grav: c.grave ? +c.grave.toFixed(1) : 0, fogo: c.risco ? c.risco.tipo : null })),
        flId: fl ? fl.id : null, fl: fl ? { nome: fl.nome, t: S.fl.t, volta: S.fl.volta } : null,
        sc: !!S.houveSC, N: S.N, condensada: !!S.condensada, tv: lider && lider.fim != null ? lider.fim + lider.penal : S.t,
        eventos: S.eventos.slice(), choveu: !!S.choveu, ordemEquipe: null, modo: '2d',
        punicoes: S.pun ? S.pun.lista.slice() : []
      };
    },
    /* o que a corrida do seu carro teve, nas palavras do resumo (como Gp.notasDe) */
    notasDe(S, id){
      const c = S.carros.find(x => x.id === id); if(!c) return [];
      const out = [];
      if(c.voltasInvalidas || S.eventos.some(e => e.a === id && e.tipo === 'voltouPista')) out.push('escorregao');
      if(c.estado === 'fora') out.push(c.foraTipo === 'ACID' ? 'erro' : 'mecanica');
      return out;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
