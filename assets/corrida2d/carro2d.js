/* Corrida 2D: o carro.
   Modelo de bicicleta (um eixo na frente, um atrás) a 120 passos por segundo. O pneu gera
   força lateral pelo ângulo de deriva até um pico e cai um pouco depois dele (é aí que o
   carro escorrega). Cada eixo divide a aderência entre frear/acelerar e virar (elipse de
   atrito): pé embaixo na saída de curva solta a traseira, freio demais trava a frente.
   O peso passa para a frente na freada e para trás na aceleração, e a asa empurra o carro
   contra o chão com o quadrado da velocidade.
   Os números de aderência, potência, freio e arrasto são os de Prova.fisica (a física de
   cada categoria e época que o jogo já ajustou a tempos reais), com a calibração da pista
   (P.f) para a trajetória ideal. O resto (massa, entre-eixos, tamanho) vem da tabela abaixo. */
(function(raiz){
  const C2D = raiz.C2D;
  const { lim, rampa } = C2D;
  const G = 9.81;
  const PISO = C2D.PISO;
  /* aderência e arrasto de cada piso: [aderência, freio extra em g] */
  const PISOS = C2D.PISOS = [[1, 0], [.95, 0], [.55, .28], [.42, .95], [.93, 0], [1, 0], [.5, .5]];
  /* o acerto de base (equilíbrio entre os eixos e folga do volante) */
  const AJ = C2D.AJ = { muF: .975, muR: 1.04, Br: 1.2, folgaAp: 1.6, folgaLat: 1.2, aeroF: 0, transf: .6 };

  /* ── água na pista: poças e aquaplanagem ──
     O pneu bombeia a água para fora até uma certa velocidade; acima dela ele flutua, e o eixo perde
     quase toda a aderência. Essa velocidade cai com a profundidade da água e com o desgaste, e depende
     do pneu: o liso flutua cedo, o intermediário aguenta bem mais e o de chuva só flutua em água funda
     ou muito rápido. A água funda ainda segura a roda: o carro perde velocidade e puxa para o lado dela.
     As poças são da pista (sempre nos mesmos lugares, mais cheias quanto mais chove); a lâmina em toda
     a pista só existe com chuva muito forte. O 3D pinta estas mesmas poças no asfalto. */
  const PNEU_AGUA = { liso: [46, 24], sulcado: [60, 30], I: [68, 30], W: [90, 34] };
  const Agua = C2D.Agua = {
    /* as poças da pista: { s, len, d, larg, sev }, uma por trecho, metade na beira e metade no traçado */
    de(P){
      if(P._pocas) return P._pocas;
      const L = P.L || 1000, r = C2D.rng(Math.round(L * 13) + (P.n | 0) * 7 + 1), lista = [];
      const n = P.kart ? Math.max(2, Math.min(4, Math.round(L / 400))) : Math.max(3, Math.min(14, Math.round(L / 750)));
      for(let k = 0; k < n; k++){
        const len = P.kart ? 5 + r() * 6 : 14 + r() * 24, larg = Math.min(P.meia * 1.1, P.kart ? 1.6 + r() * 1.2 : 2.6 + r() * 2.8);
        const s = (k + .1 + r() * .7) * L / n, lado = r() < .5 ? 1 : -1, beira = r() < .5, x = r(), sev = .7 + r() * .3;
        const i = Math.floor((s + len / 2) / P.ds) % P.n, lin = P.linha ? P.linha.e[i] : 0, borda = P.meia - larg * .35;
        lista.push({ s, len, d: C2D.lim(beira ? lado * borda : lin + (x * 2 - 1) * 1.8, -borda, borda), larg, sev });
      }
      return (P._pocas = lista);
    },
    /* qual poça cobre cada pedaço da pista (quase nenhum): a conta de cada roda fica barata */
    mapa(P){
      const l = Agua.de(P); if(P._pocaDe && P._pocaDe.lista === l) return P._pocaDe.m;
      const m = new Int16Array(P.n).fill(-1);
      l.forEach((p, k) => { for(let q = -1; q <= Math.ceil(p.len / P.ds) + 1; q++) m[((Math.floor(p.s / P.ds) + q) % P.n + P.n) % P.n] = k; });
      P._pocaDe = { lista: l, m }; return m;
    },
    /* quanto as poças já encheram com a pista neste ponto de molhada (0 a 1) */
    enche(w){ return C2D.lim((w - .3) / .4, 0, 1); },
    /* a profundidade (0 a 1) da poça em (s, d): uma elipse, funda no meio e rasa na beira */
    pocaEm(P, s, d, w){
      const ch = Agua.enche(w == null ? 1 : w); if(!(ch > 0)) return 0;
      const L = P.L, k = Agua.mapa(P)[((Math.floor(s / P.ds) % P.n) + P.n) % P.n]; if(k < 0) return 0;
      const p = Agua.de(P)[k]; let u = s - p.s - p.len / 2; u -= L * Math.round(u / L);
      const q = 1 - Math.hypot(u / (p.len / 2), (d - p.d) / (p.larg / 2)) / (.55 + .45 * ch); if(q <= 0) return 0;
      const t = Math.min(1, q / .4); return t * t * (3 - 2 * t) * p.sev * ch;
    },
    /* a lâmina de água que cobre a pista toda quando chove muito forte */
    lamina(w){ return C2D.lim((w - .62) / .38, 0, 1) * .42; },
    filme(P, s, d, w){ return Math.max(Agua.lamina(w), Agua.pocaEm(P, s, d, w)); },
    /* o pneu deste carro diante da água (sem pneu escolhido, o treino usa o certo para a pista) */
    pneu(c, P, w){
      const t = c && c.pneu ? c.pneu.c : w > .6 ? 'W' : w > .3 ? 'I' : 'M';
      return t === 'W' || t === 'I' ? t : (P.ano || 2000) < 1971 ? 'sulcado' : 'liso';
    },
    /* a velocidade em que esse pneu começa a flutuar sobre fi de água (m/s) */
    flutua(tipo, gasto, fi){ const q = PNEU_AGUA[tipo] || PNEU_AGUA.liso; return (q[0] - q[1] * fi) * (1 - .22 * Math.min(1, gasto || 0)); },
    /* uma roda: g é o que sobra de aderência; h, o quanto ela flutua */
    roda(fi, v, tipo, gasto){
      if(fi < .02) return { g: 1, h: 0 };
      const x = C2D.lim((v - Agua.flutua(tipo, gasto, fi)) / 11, 0, 1), h = x * x * (3 - 2 * x);
      return { g: 1 - .86 * h * Math.min(1, fi * 1.7), h };
    },
    /* um passo de física: o ganho de cada eixo, quanto o carro flutua, a água funda que segura (N) e o
       giro que ela dá quando só um lado está na poça (N·m) */
    eixos(P, w, v, s, dF, dR, c){
      const lam = Agua.lamina(w), poca = Agua.enche(w) > 0;
      if(lam <= 0 && !poca) return SECO;
      const m = poca ? Agua.mapa(P) : null, em = q => m[((Math.floor(q / P.ds) % P.n) + P.n) % P.n] >= 0;
      const sp = c.sp, sF = s + sp.a, sR = s - sp.b;
      const naPoca = poca && (em(sF) || em(sR)); if(lam <= 0 && !naPoca) return SECO;
      const tipo = Agua.pneu(c, P, w), gasto = c.pneu ? c.pneu.gasto : 0, b = sp.larg * .42;
      const f = naPoca ? [Agua.filme(P, sF, dF + b, w), Agua.filme(P, sF, dF - b, w), Agua.filme(P, sR, dR + b, w), Agua.filme(P, sR, dR - b, w)] : [lam, lam, lam, lam];
      const r = f.map(x => Agua.roda(x, v, tipo, gasto));
      /* a água que a roda tem de empurrar: cresce com a velocidade; a lâmina fina quase não segura */
      const peso = sp.m * G * .25, emp = C2D.lim(v / 45, 0, 1.4), seg = f.map(x => peso * .26 * Math.max(0, x - .3) * emp);
      return { gF: (r[0].g + r[1].g) / 2, gR: (r[2].g + r[3].g) / 2, h: Math.max(r[0].h, r[1].h, r[2].h, r[3].h),
               seg: seg[0] + seg[1] + seg[2] + seg[3], mz: (seg[0] - seg[1] + seg[2] - seg[3]) * b, fi: Math.max(f[0], f[1], f[2], f[3]) };
    }
  };
  const SECO = Agua.SECO = { gF: 1, gR: 1, mz: 0, h: 0, seg: 0, fi: 0 };

  /* ── o carro de cada categoria e época ──
     m (kg com piloto), L entre-eixos, fw peso na frente, h centro de gravidade, comp e larg
     (m), d0 esterço máximo (rad), ap deriva do pico do pneu (rad), marchas e giro máximo */
  function modelo(sk, ano, nivel, kart){
    /* o kart: entre-eixos curto e sem suspensão. Com o acerto dos carros ele rodava em quase toda
       mudança de direção no teclado; aqui a traseira segura mais, a transferência de peso é menor e
       o volante todo virado passa menos do limite (continua solto, mas não roda à toa) */
    if(kart) return { tipo: 'kart', m: 165, L: 1.05, fw: .43, h: .15, comp: 1.85, larg: 1.35, d0: .42, ap: .11, marchas: 1, rpm: 15000,
                      aj: { transf: .2, Br: 1.7, folgaAp: .75, muR: 1.12 } };
    const tin = sk === 'nascar' || sk === 'stock' || sk === 'dtm';
    if(nivel >= 1 && !tin){
      return nivel === 1 ? { tipo: 'formula', m: 790, L: 3.1, fw: .44, h: .3, comp: 5.2, larg: 1.9, d0: .36, ap: .095, marchas: 6, rpm: 9000 }
           : nivel === 2 ? { tipo: 'formula', m: 670, L: 2.9, fw: .43, h: .3, comp: 4.9, larg: 1.85, d0: .37, ap: .1, marchas: 6, rpm: 8500 }
           :               { tipo: 'formula', m: 570, L: 2.7, fw: .42, h: .3, comp: 4.3, larg: 1.75, d0: .38, ap: .105, marchas: 5, rpm: 7500 };
    }
    if(sk === 'nascar') return { tipo: 'stock', m: 1580, L: 2.79, fw: .53, h: .45, comp: 5.2, larg: 2.0, d0: .34, ap: .13, marchas: 4, rpm: 9500 };
    if(sk === 'stock')  return { tipo: 'turismo', m: 1300, L: 2.7, fw: .52, h: .45, comp: 4.8, larg: 1.95, d0: .36, ap: .12, marchas: 6, rpm: 7500 };
    if(sk === 'dtm')    return { tipo: 'turismo', m: 1100, L: 2.75, fw: .5, h: .42, comp: 4.9, larg: 1.95, d0: .36, ap: .115, marchas: 6, rpm: 9000 };
    if(sk === 'fe')     return { tipo: 'fe', m: 900, L: 3.0, fw: .42, h: .3, comp: 5.0, larg: 1.8, d0: .38, ap: .1, marchas: 1, rpm: 0 };
    if(sk === 'wec')    return { tipo: 'prototipo', m: 1030, L: 3.0, fw: .45, h: .35, comp: 4.9, larg: 2.0, d0: .35, ap: .1, marchas: 7, rpm: 9000 };
    if(sk === 'indy')   return { tipo: 'formula', m: 770, L: 3.0, fw: .42, h: .3, comp: 5.2, larg: 1.95, d0: .35, ap: .095, marchas: 6, rpm: 12000 };
    /* F1 por época */
    if(ano < 1967) return { tipo: 'antigo', m: 520, L: 2.35, fw: .42, h: .34, comp: 3.8, larg: 1.55, d0: .42, ap: .13, marchas: 5, rpm: 10000 };
    if(ano < 1983) return { tipo: 'formula', m: 600, L: 2.7, fw: .4, h: .3, comp: 4.4, larg: 2.0, d0: .38, ap: .11, marchas: 5, rpm: 11500 };
    if(ano < 1995) return { tipo: 'formula', m: 600, L: 2.9, fw: .41, h: .3, comp: 4.5, larg: 2.0, d0: .37, ap: .1, marchas: 6, rpm: 14500 };
    if(ano < 2009) return { tipo: 'formula', m: 620, L: 3.05, fw: .44, h: .28, comp: 4.6, larg: 1.8, d0: .36, ap: .09, marchas: 7, rpm: 19000 };
    if(ano < 2014) return { tipo: 'formula', m: 660, L: 3.3, fw: .45, h: .28, comp: 5.0, larg: 1.8, d0: .35, ap: .09, marchas: 7, rpm: 18000 };
    if(ano < 2017) return { tipo: 'formula', m: 720, L: 3.5, fw: .45, h: .28, comp: 5.3, larg: 1.8, d0: .34, ap: .09, marchas: 8, rpm: 12000 };
    if(ano < 2022) return { tipo: 'formula', m: 760, L: 3.6, fw: .45, h: .28, comp: 5.6, larg: 2.0, d0: .33, ap: .085, marchas: 8, rpm: 12000 };
    return { tipo: 'formula', m: 800, L: 3.6, fw: .45, h: .28, comp: 5.6, larg: 2.0, d0: .33, ap: .085, marchas: 8, rpm: 12000 };
  }

  C2D.Carro = {
    modelo,
    /* o carro pronto para a pista P. opc: { sk, ano, nivel, k (fator de tempo de volta do
       carro: 1 = referência, 1.01 = 1% mais lento), mods (o que o piloto muda no carro),
       assist: { abs, tc, direcao } } */
    criar(P, opc){
      opc = opc || {};
      const md = modelo(opc.sk || 'f1', opc.ano || P.ano, opc.nivel || 0, P.kart);
      /* o carro de verdade daquela categoria naquele ano (o catálogo de estilos2d.js); sem a
         categoria, o da série e do nível */
      const ano = opc.ano || P.ano;
      let est = C2D.Estilos && opc.cat ? C2D.Estilos.daCategoria(opc.cat, ano, P.kart, opc.eq || opc.id, opc.num) : null;
      if(!est && C2D.Arte) est = C2D.Arte.estilo(opc.sk || 'f1', ano, opc.nivel || 0, P.kart);
      const dm = est && C2D.Estilos ? C2D.Estilos.dims(est) : null;
      if(dm){ md.comp = Math.max(dm.comp, md.L + .5); md.larg = dm.larg; }
      const fis = P.fis, f = P.f || 1, k = opc.k || 1, mods = opc.mods || {};
      /* semelhança dinâmica: com tudo isso o carro anda 1/k mais devagar em cada ponto */
      const k2 = k * k, k3 = k2 * k;
      const mu = fis.mu * f / k2 * (mods.ader || 1);
      const sp = Object.assign({}, md, {
        mu, aero: fis.aero * f, b0: fis.b0 * f / k2, pm: fis.pm / k3 * (mods.trac || 1), drag: fis.drag, vmax: fis.vmax / k,
        a: md.L * (1 - md.fw), b: md.L * md.fw,
        C: mods.C || 1.35, chuva: mods.chuva || 1,
        /* a inclinação das curvas do oval: a mesma aderência a mais que Prova.perfil dá */
        banco: P.oval ? .35 / k2 : 0
      });
      sp.Iz = md.m * sp.a * sp.b; sp.ano = ano; sp.sk = opc.sk || 'f1'; sp.nivel = opc.nivel || 0;
      /* o acerto de base, com o que for próprio daquele carro (o kart) */
      sp.aj = Object.assign({}, AJ, md.aj || {});
      sp.estilo = est;
      /* a deriva do pico do pneu traseiro (mais firme que o dianteiro) */
      sp.apR = sp.ap / sp.aj.Br;
      sp.B = Math.tan(Math.PI / (2 * sp.C)) / sp.ap;
      sp.fzr0 = sp.a / md.L;
      /* as relações de marcha (só o mostrador e o som: a potência é constante) */
      sp.vMarcha = [];
      for(let g = 1; g <= sp.marchas; g++) sp.vMarcha.push(sp.vmax * 1.03 * Math.pow(g / sp.marchas, .72));
      const c = {
        id: opc.id || 'ME', nome: opc.nome || '', cor: opc.cor || '#e10600', me: !!opc.me, sp, k,
        assist: Object.assign({ abs: true, tc: true, direcao: true, estab: true, freioAuto: false }, opc.assist || {}), danoMult: opc.danoMult || 1,
        x: 0, y: 0, psi: 0, vx: 0, vy: 0, r: 0, delta: 0,
        px: 0, py: 0, ppsi: 0,
        i: 0, s: 0, sTot: 0, d: 0, piso: 0, pisoF: 0, pisoR: 0,
        acel: 0, freio: 0, ax: 0, ay: 0, af: 0, ar: 0, travF: false, patinaR: false, deslize: 0,
        marcha: 1, rpm: 0, v: 0, dano: 0, batida: 0, molhado: 0
      };
      /* as peças (asa, bico, para-choques, rodas): o dano por peça de dano2d.js */
      if(C2D.Dano) C2D.Dano.preparar(c);
      return c;
    },

    /* o esterço máximo: com a direção progressiva, o volante todo virado leva o carro
       um pouco além do limite de aderência daquela velocidade (não mais que isso) */
    dmax(c, v, chuva){
      const sp = c.sp;
      if(!c.assist.direcao) return sp.d0 / (1 + v / 35);
      const aj = sp.aj || AJ, latMax = G * (sp.mu * (chuva || 1) + sp.banco + sp.aero * v * v) * aj.folgaLat;
      return Math.min(sp.d0, Math.atan(sp.L * latMax / Math.max(v * v, 1)) + sp.ap * aj.folgaAp);
    },

    /* coloca o carro num ponto da pista, parado e alinhado */
    posicionar(c, P, s, d){
      const p = C2D.Pista.ponto(P, s, d);
      c.x = c.px = p.x; c.y = c.py = p.y; c.psi = c.ppsi = p.hd; c.vx = c.vy = c.r = c.delta = 0; c.simE = null; c.ax_ = c.ay_ = 0;
      c.i = p.i; const pr = C2D.Pista.projetar(P, c.x, c.y, c.i);
      c.i = pr.i; c.s = pr.s; c.d = pr.d; c.sTot = s < 0 ? pr.s - P.L : pr.s;
    },

    /* um passo de física. inp: { steer -1..1 (+ esquerda), acel 0..1, freio 0..1 }.
       amb: { w (pista molhada 0..1) } */
    passo(c, P, inp, dt, amb){
      /* o seu carro na visão 3D anda com a física simcade (simcade2d.js) */
      if(c.sim){ if(C2D.Sim && C2D.Sim.vale(c)) return C2D.Sim.passo(c, P, inp, dt, amb); c.simE = null; }
      const sp = c.sp, m = sp.m;
      c.px = c.x; c.py = c.y; c.ppsi = c.psi;
      const v = Math.hypot(c.vx, c.vy);
      const w = (amb && amb.w) || 0;
      const cs = Math.cos(c.psi), sn = Math.sin(c.psi);

      /* ── onde estão os eixos: o piso debaixo de cada um ── */
      const rel = c.psi - P.hd[c.i];
      const dF = c.d + sp.a * Math.sin(rel), dR = c.d - sp.b * Math.sin(rel);
      c.pisoF = C2D.Pista.piso(P, c.i, c.s, dF);
      c.pisoR = C2D.Pista.piso(P, c.i, c.s, dR);
      c.piso = C2D.Pista.piso(P, c.i, c.s, c.d);
      const chuva = (1 - .2 * w * (2 - sp.chuva)) * (c.aderPneu || 1);
      /* dano por peça (dano2d.js): rodas e suspensão tiram aderência do eixo; sem ele, o dano geral */
      const dm = c.dm;
      let muF = (sp.mu * chuva + sp.banco) * PISOS[c.pisoF][0] * (dm ? dm.muF : 1 - .16 * c.dano), muR = (sp.mu * chuva + sp.banco) * PISOS[c.pisoR][0] * (dm ? dm.muR : 1 - .06 * c.dano);
      const arrastoPiso = (PISOS[c.pisoF][1] + PISOS[c.pisoR][1]) / 2;

      /* ── cargas: peso, asa e transferência longitudinal ── */
      const D = sp.mu > 0 ? m * G * sp.aero * (c.aeroF || 1) * (1 - .15 * w) * v * v / sp.mu : 0;
      /* a asa da frente quebrada tira a carga da frente (o carro sai de frente); a de trás, a de trás */
      const aj = sp.aj || AJ, pF = sp.fw + aj.aeroF, DF = D * pF * (dm ? dm.aF : 1), DR = D * (1 - pF) * (dm ? dm.aR : 1);
      const Fz = m * G + DF + DR;
      let Fzf = m * G * sp.b / sp.L + DF - m * c.ax * sp.h * aj.transf / sp.L;
      Fzf = lim(Fzf, Fz * .12, Fz * .88);
      const Fzr = Fz - Fzf;
      /* poças e aquaplanagem: o eixo que flutua perde a aderência (Agua) */
      const ag = w > .3 ? Agua.eixos(P, w, v, c.s, dF, dR, c) : SECO;
      muF *= ag.gF; muR *= ag.gR; c.aqua = ag.h; c.agua = ag.fi;

      /* ── direção: esterço máximo que cai com a velocidade ── */
      const dmax = C2D.Carro.dmax(c, v, chuva);
      const alvoD = lim(inp.steer || 0, -1, 1) * dmax + (dm && v > 2 ? dm.puxa : 0);
      c.delta = rampa(c.delta, alvoD, 2.2 + 6 / (1 + v / 10), dt);
      const dl = c.delta;

      /* ── deriva dos pneus (com atraso de relaxação) ── */
      const vxa = Math.max(Math.abs(c.vx), 1.5), sg = c.vx >= 0 ? 1 : -1;
      const afAlvo = Math.atan2(c.vy + sp.a * c.r, vxa) - dl * sg;
      const arAlvo = Math.atan2(c.vy - sp.b * c.r, vxa);
      const rel2 = Math.min(1, (v + .5) * dt / .3);
      c.af += (afAlvo - c.af) * rel2; c.ar += (arAlvo - c.ar) * rel2;
      /* o acerto de base sai levemente sub-esterçante (traseira mais firme): estável no
         limite, mas pé demais na saída ainda solta a traseira */
      const curvaF = a => Math.sin(sp.C * Math.atan(sp.B * a)), curvaR = a => Math.sin(sp.C * Math.atan(sp.B * aj.Br * a));
      let Fyf = -muF * aj.muF * Fzf * curvaF(c.af), Fyr = -muR * aj.muR * Fzr * curvaR(c.ar);

      /* ── frear e acelerar dentro do que o pneu dá ── */
      const brkCoef = G * (sp.b0 * (1 - .18 * w) + 1.1 * sp.aero * v * v) * m / Fz;
      const acel = lim(inp.acel || 0, 0, 1), freio = lim(inp.freio || 0, 0, 1);
      c.acel = acel; c.freio = freio;
      /* marcha à ré (só o jogador, c.reOk vem da sessão): parado, com o freio apertado e sem acelerar, engata */
      if(c.reOk !== true){ c.re = false; c.reT = 0; }
      else if(!c.re){
        if(v < .8 && freio > .5 && acel === 0){ c.reT = (c.reT || 0) + dt; if(c.reT > .35){ c.re = true; c.reT = 0; } } else c.reT = 0;
      } else if((acel > 0 && c.vx > -.35) || c.vx > .5) c.re = false;
      const re = c.re === true;
      /* na ré o acelerador freia o recuo e o freio empurra para trás */
      const frF = re ? (acel > 0 ? acel : 0) : freio, acF = re ? 0 : acel;
      const capF = brkCoef * Fzf * PISOS[c.pisoF][0] * chuva * (dm ? dm.freioF : 1) * ag.gF, capR = brkCoef * Fzr * PISOS[c.pisoR][0] * chuva * (dm ? dm.freioR : 1) * ag.gR;
      const capT = muR * 1.55 * Fzr;
      let Fxf = 0, Fxr = 0;
      c.travF = false; c.patinaR = false;
      if(frF > 0 && v > .3){
        /* repartição puxada para a frente, como nos carros de verdade: a frente trava
           antes da traseira (o carro sai de frente, não roda) */
        const pedido = frF * (capF + capR) * 1.04 * sg, parteF = Math.min(.8, capF / Math.max(1, capF + capR) + .08);
        let bf = pedido * parteF, br = pedido * (1 - parteF);
        /* controle de estabilidade: traseira escorregando, alivia o freio de trás */
        if(c.assist.estab && Math.abs(c.ar) > sp.apR * .9) br *= .35;
        if(c.assist.abs){ bf = lim(bf, -capF * .97, capF * .97); br = lim(br, -capR * .97, capR * .97); }
        if(Math.abs(bf) > capF){ c.travF = true; bf = Math.sign(bf) * capF * .85; }
        if(Math.abs(br) > capR){ br = Math.sign(br) * capR * .85; }
        Fxf = -bf; Fxr = -br;
      }
      if(re && freio > 0 && acel === 0 && c.vx > -8){
        /* ré: cerca de .4 g na traseira, sumindo perto de 8 m/s */
        Fxr -= Math.min(freio * .4 * m * G, capT) * lim((8 + c.vx) / 2, 0, 1);
      }
      if(acF > 0){
        let ped = acF * m * sp.pm * (c.potF || 1) * (dm ? dm.pot : 1 - .25 * c.dano) * (c.potencia != null ? c.potencia : 1) / Math.max(v, 3);
        /* controle de tração: não pede mais do que o pneu traseiro dá, virando o quanto vira */
        const usoLat = Math.min(.98, Math.abs(Fyr) / Math.max(1, muR * Fzr));
        const livre = capT * Math.sqrt(1 - usoLat * usoLat);
        if(c.assist.tc) ped = Math.min(ped, livre * .96);
        if(c.assist.estab && Math.abs(c.ar) > sp.apR * 1.1) ped *= .6;
        /* e saindo de frente: alivia o acelerador para a frente voltar a morder */
        if(c.assist.estab && v > 8 && Math.abs(c.af) > sp.ap * 1.02) ped *= .3;
        if(ped > capT){ c.patinaR = true; ped = capT * .9; }
        Fxr += ped;
        /* a fração da potência que chegou às rodas (a energia contada gasta por ela) */
        c.potFrac = Math.min(1.3, ped * Math.max(v, 3) / Math.max(1, m * sp.pm));
      } else c.potFrac = 0;
      /* elipse de atrito: o que sobra para virar */
      const elipse = (Fy, Fx, capX, capY, solto) => {
        const u = capX > 0 ? Math.min(1, Math.abs(Fx) / capX) : 1;
        const l = capY * Math.sqrt(Math.max(0, 1 - u * u)) * (solto ? .55 : 1);
        return lim(Fy, -l, l);
      };
      Fyf = elipse(Fyf, Fxf, Math.max(capF, 1), muF * Fzf, c.travF);
      Fyr = elipse(Fyr, Fxr, Math.max(Fxr > 0 ? capT : capR, 1), muR * Fzr, c.patinaR);

      /* ── forças no carro (referência do carro: x para a frente, y para a esquerda) ── */
      const cd = Math.cos(dl), sd = Math.sin(dl);
      let Fx = Fxr + Fxf * cd - Fyf * sd;
      let Fy = Fyr + Fyf * cd + Fxf * sd;
      const Mz = sp.a * (Fyf * cd + Fxf * sd) - sp.b * Fyr + ag.mz;
      /* arrasto do ar, rolagem e piso (grama e brita seguram) */
      if(v > .05){
        const Fa = m * sp.drag * (c.dragF || 1) * (dm ? dm.drag : 1) * v * v + m * G * (.012 + arrastoPiso) + ag.seg;
        Fx -= Fa * c.vx / v; Fy -= Fa * c.vy / v * .3;
      }
      const ax = Fx / m, ay = Fy / m;
      c.ax += (ax - c.ax) * Math.min(1, dt * 12);
      c.ay = ay;
      let vx = c.vx + (ax + c.vy * c.r) * dt;
      let vy = c.vy + (ay - c.vx * c.r) * dt;
      let r = c.r + Mz / sp.Iz * dt;
      /* parado e em baixa velocidade o modelo dinâmico vira o cinemático (estável na largada e nos boxes) */
      if(v < 6){
        const kin = 1 - v / 6;
        r += (vx * Math.tan(dl) / sp.L - r) * kin * .5;
        vy += (0 - vy) * kin * .35;
        if(!re && freio > 0 && Math.abs(vx) < .6 && acel === 0){ vx = 0; vy = 0; r = 0; }
      }
      /* sem marcha à ré pelo acelerador: o freio parado só segura o carro */
      if(re){ if(vx < -8) vx = -8; } else if(vx < -2) vx = -2;
      c.vx = vx; c.vy = vy; c.r = r;
      c.psi += r * dt;
      c.x += (vx * cs - vy * sn) * dt;
      c.y += (vx * sn + vy * cs) * dt;
      c.v = Math.hypot(vx, vy);
      c.deslize = Math.max(Math.abs(c.ar) / sp.apR, c.travF ? 1.4 : 0, c.patinaR ? 1.3 : 0);

      /* ── onde o carro está agora na pista ── */
      const ant = c.s;
      const pr = C2D.Pista.projetar(P, c.x, c.y, c.i);
      c.i = pr.i; c.s = pr.s; c.d = pr.d;
      let dsv = c.s - ant; if(dsv < -P.L / 2) dsv += P.L; else if(dsv > P.L / 2) dsv -= P.L;
      c.sTot += dsv;

      C2D.Carro.muro(c, P);
      C2D.Carro.motor(c);
    },

    /* o muro: os quatro cantos do carro não passam dele */
    muro(c, P){
      const sp = c.sp, cs = Math.cos(c.psi), sn = Math.sin(c.psi), nx = P.nx[c.i], ny = P.ny[c.i];
      const hl = sp.comp / 2, hw = sp.larg / 2;
      c.batida = 0;
      /* o muro dos boxes (fino, meio metro): quem está na pista bate nele do lado da pista; quem está
         no pit lane, do lado do pit lane (não volta para a pista por cima dele) */
      const ladoBox = Math.sign(P.box.lado) || 1, mur = C2D.Pista.mureta ? C2D.Pista.mureta(P, c.i) : null;
      const noPit = mur != null && Math.sign(c.d) === ladoBox && Math.abs(c.d) > mur;
      for(let q = 0; q < 4; q++){
        const lx = q < 2 ? hl : -hl, ly = q % 2 ? hw : -hw;
        const ox = lx * cs - ly * sn, oy = lx * sn + ly * cs;
        const dc = c.d + ox * nx + oy * ny;
        const lado = dc > 0 ? 1 : -1;
        let limite = C2D.Pista.muroEm(P, c.i, lado, c), pen, para = -lado;
        if(mur != null && lado === ladoBox && !noPit) limite = Math.min(limite, mur - .25);
        pen = Math.abs(dc) - limite;
        /* no pit lane: o muro fica do lado de dentro (empurra para fora, para o pit lane) */
        if(noPit && lado === ladoBox && Math.abs(dc) < mur + .25){ pen = (mur + .25) - Math.abs(dc); para = ladoBox; }
        if(pen <= 0) continue;
        /* empurra de volta para dentro */
        const ex = para * nx, ey = para * ny;            /* normal do muro, apontando para onde o carro pode estar */
        c.x += ex * pen; c.y += ey * pen; c.d += para * pen;
        /* impulso no canto: o carro quica pouco e gira */
        const vxw = c.vx * cs - c.vy * sn, vyw = c.vx * sn + c.vy * cs;
        const pvx = vxw - c.r * oy, pvy = vyw + c.r * ox;
        const vn = pvx * ex + pvy * ey;
        if(vn >= 0) continue;
        const rxn = ox * ey - oy * ex;
        const e = .25, J = -(1 + e) * vn / (1 / sp.m + rxn * rxn / sp.Iz);
        /* atrito no muro: raspa e perde velocidade */
        const tx = -ey, ty = ex, vt = pvx * tx + pvy * ty;
        const rxt = ox * ty - oy * tx;
        const Jt = lim(-vt / (1 / sp.m + rxt * rxt / sp.Iz), -J * .35, J * .35);
        const nvx = vxw + (J * ex + Jt * tx) / sp.m, nvy = vyw + (J * ey + Jt * ty) / sp.m;
        c.r += (rxn * J + rxt * Jt) / sp.Iz;
        c.vx = nvx * cs + nvy * sn; c.vy = -nvx * sn + nvy * cs;
        /* o impacto não passa da velocidade do carro (o giro no canto não soma energia que não existe) */
        const imp = Math.min(-vn, c.v * 1.05 + 1);
        c.batida = Math.max(c.batida, imp);
        /* a força da pior batida: decide fogo e lesão (C2D.Risco, regras2d.js) */
        c.grave = Math.max(c.grave || 0, C2D.Carro.gravidade(imp, Math.hypot(vxw, vyw)));
        /* o dano vai para as peças daquele canto (dano2d.js); a força entra pelo muro */
        if(!(imp > 2 && C2D.Dano && C2D.Dano.anotar(c, lx, ly, imp, ex * cs + ey * sn, -ex * sn + ey * cs)))
          if(imp > 4) c.dano = Math.min(1, c.dano + (imp - 4) * .012 * (c.danoMult || 1));
      }
    },

    /* a gravidade de uma batida (m/s): a pancada de frente para o obstáculo, mais um terço do que o carro ainda
       andava ao longo dele. Raspar no muro (pancada fraca) não conta a velocidade, mesmo a 300 km/h */
    gravidade(imp, v){ return imp + .35 * Math.sqrt(Math.max(0, v * v - imp * imp)) * lim((imp - 6) / 14, 0, 1); },

    /* ── toques entre carros ──
       Cada carro é um retângulo. Separação pelo eixo de menor sobreposição (SAT), impulso
       no canto que entrou, atrito entre as carrocerias e dano pela velocidade do impacto.
       Devolve os toques fortes deste passo: [{ a, b, v }] */
    /* onde a pista passa por cima dela mesma (Suzuka tem um viaduto): os pares de índices que se cruzam */
    cruzes(P){
      if(P._cruzes) return P._cruzes;
      const out = [], n = P.n, X = P.x, Y = P.y, C = 30, g = new Map(), k = (a, b) => a * 4099 + b;
      for(let i = 0; i < n; i++){ const q = k(Math.floor(X[i] / C), Math.floor(Y[i] / C)); let l = g.get(q); if(!l) g.set(q, l = []); l.push(i); }
      for(let i = 0; i < n; i++){
        const i2 = (i + 1) % n, ax = X[i2] - X[i], ay = Y[i2] - Y[i], a = Math.floor(X[i] / C), b = Math.floor(Y[i] / C);
        for(let p = -1; p <= 1; p++) for(let q = -1; q <= 1; q++) for(const j of g.get(k(a + p, b + q)) || []){
          if(j < i + 20 || i + n - j < 20) continue;
          const j2 = (j + 1) % n, bx = X[j2] - X[j], by = Y[j2] - Y[j], r = ax * by - ay * bx; if(Math.abs(r) < 1e-9) continue;
          const dx = X[j] - X[i], dy = Y[j] - Y[i], t = (dx * by - dy * bx) / r, u = (dx * ay - dy * ax) / r;
          if(t >= 0 && t < 1 && u >= 0 && u < 1) out.push([i, j]);
        }
      }
      return P._cruzes = out;
    },
    /* no cruzamento, um carro está na ponte e o outro passa por baixo: não se tocam */
    outroNivel(P, A, B){
      const perto = (i, a) => { const d = Math.abs(i - a); return Math.min(d, P.n - d) < 16; };
      return C2D.Carro.cruzes(P).some(([a, b]) => (perto(A.i, a) && perto(B.i, b)) || (perto(A.i, b) && perto(B.i, a)));
    },
    colisoes(lista, P){
      const toques = [];
      const nC = lista.length;
      for(let p = 0; p < nC; p++){
        const A = lista[p]; if(A.fantasma) continue;
        for(let q = p + 1; q < nC; q++){
          const B = lista[q]; if(B.fantasma) continue;
          const dx = B.x - A.x, dy = B.y - A.y, lim2 = (A.sp.comp + B.sp.comp) * .55;
          if(dx * dx + dy * dy > lim2 * lim2) continue;
          if(P && C2D.Carro.outroNivel(P, A, B)) continue;
          const r = C2D.Carro.contato(A, B, dx, dy);
          if(r) toques.push(r);
        }
      }
      return toques;
    },
    contato(A, B, dx, dy){
      const ca = Math.cos(A.psi), sa = Math.sin(A.psi), cb = Math.cos(B.psi), sb = Math.sin(B.psi);
      const ha = [A.sp.comp / 2, A.sp.larg / 2], hb = [B.sp.comp / 2, B.sp.larg / 2];
      const eixos = [[ca, sa], [-sa, ca], [cb, sb], [-sb, cb]];
      let menor = Infinity, nx = 0, ny = 0, qual = 0;
      for(let k = 0; k < 4; k++){
        const [ex, ey] = eixos[k];
        const rA = ha[0] * Math.abs(ca * ex + sa * ey) + ha[1] * Math.abs(-sa * ex + ca * ey);
        const rB = hb[0] * Math.abs(cb * ex + sb * ey) + hb[1] * Math.abs(-sb * ex + cb * ey);
        const d = dx * ex + dy * ey, sob = rA + rB - Math.abs(d);
        if(sob <= 0) return null;
        if(sob < menor){ menor = sob; const s = d >= 0 ? 1 : -1; nx = ex * s; ny = ey * s; qual = k; }
      }
      /* o ponto de contato: o canto do outro carro mais enfiado neste */
      const canto = (C, c, s, h, dir) => {
        let melhor = null, bp = Infinity;
        for(const [lx, ly] of [[h[0], h[1]], [h[0], -h[1]], [-h[0], h[1]], [-h[0], -h[1]]]){
          const px = C.x + lx * c - ly * s, py = C.y + lx * s + ly * c, pr = (px * nx + py * ny) * dir;
          if(pr < bp){ bp = pr; melhor = [px, py]; }
        }
        return melhor;
      };
      const pt = qual < 2 ? canto(B, cb, sb, hb, 1) : canto(A, ca, sa, ha, -1);
      /* separa, dividindo pela massa */
      const mA = A.sp.m, mB = B.sp.m, tot = mA + mB;
      A.x -= nx * menor * mB / tot; A.y -= ny * menor * mB / tot;
      B.x += nx * menor * mA / tot; B.y += ny * menor * mA / tot;
      /* velocidades no mundo e no ponto */
      const vAx = A.vx * ca - A.vy * sa, vAy = A.vx * sa + A.vy * ca;
      const vBx = B.vx * cb - B.vy * sb, vBy = B.vx * sb + B.vy * cb;
      const rAx = pt[0] - A.x, rAy = pt[1] - A.y, rBx = pt[0] - B.x, rBy = pt[1] - B.y;
      const pAx = vAx - A.r * rAy, pAy = vAy + A.r * rAx, pBx = vBx - B.r * rBy, pBy = vBy + B.r * rBx;
      const rvx = pBx - pAx, rvy = pBy - pAy, vn = rvx * nx + rvy * ny;
      if(vn >= 0) return null;
      const IA = A.sp.Iz, IB = B.sp.Iz;
      const rAn = rAx * ny - rAy * nx, rBn = rBx * ny - rBy * nx;
      const e = .15, J = -(1 + e) * vn / (1 / mA + 1 / mB + rAn * rAn / IA + rBn * rBn / IB);
      const tx = -ny, ty = nx, vt = rvx * tx + rvy * ty;
      const rAt = rAx * ty - rAy * tx, rBt = rBx * ty - rBy * tx;
      const Jt = lim(-vt / (1 / mA + 1 / mB + rAt * rAt / IA + rBt * rBt / IB), -J * .15, J * .15);
      const ix = J * nx + Jt * tx, iy = J * ny + Jt * ty;
      const nAx = vAx - ix / mA, nAy = vAy - iy / mA, nBx = vBx + ix / mB, nBy = vBy + iy / mB;
      /* o giro do toque é amortecido: carroceria, suspensão e pneu absorvem parte (um toque
         leve de traseira não roda o carro como roda uma caixa de sapato) */
      const giro = .5;
      A.r -= (rAn * J + rAt * Jt) / IA * giro; B.r += (rBn * J + rBt * Jt) / IB * giro;
      A.vx = nAx * ca + nAy * sa; A.vy = -nAx * sa + nAy * ca;
      B.vx = nBx * cb + nBy * sb; B.vy = -nBx * sb + nBy * cb;
      /* a energia do toque: no máximo a velocidade de um carro em relação ao outro */
      const imp = Math.min(-vn, Math.hypot(vBx - vAx, vBy - vAy) * 1.15 + 1.5);
      /* o ponto do toque em cada carro e a direção da força (A é empurrado contra n, B a favor) */
      const loc = (C, c, s, x, y) => [(x - C.x) * c + (y - C.y) * s, -(x - C.x) * s + (y - C.y) * c];
      const [aX, aY] = loc(A, ca, sa, pt[0], pt[1]), [bX, bY] = loc(B, cb, sb, pt[0], pt[1]);
      const okA = imp > 2 && C2D.Dano && C2D.Dano.anotar(A, aX, aY, imp, -(nx * ca + ny * sa), -(-nx * sa + ny * ca));
      const okB = imp > 2 && C2D.Dano && C2D.Dano.anotar(B, bX, bY, imp, nx * cb + ny * sb, -nx * sb + ny * cb);
      if(imp > 3){ const dn = (imp - 3) * .015; if(!okA && !A.partes) A.dano = Math.min(1, A.dano + dn * (A.danoMult || 1)); if(!okB && !B.partes) B.dano = Math.min(1, B.dano + dn * (B.danoMult || 1)); }
      A.toque = Math.max(A.toque || 0, imp); B.toque = Math.max(B.toque || 0, imp);
      A.grave = Math.max(A.grave || 0, imp); B.grave = Math.max(B.grave || 0, imp);
      return imp > 1.5 ? { a: A.id, b: B.id, v: imp } : null;
    },

    /* marcha e giro para o mostrador e o som (câmbio automático) */
    motor(c){
      const sp = c.sp, v = Math.max(0, c.vx);
      if(sp.marchas <= 1 || !sp.rpm){ c.marcha = sp.marchas <= 1 && sp.rpm ? 1 : 0; c.rpm = sp.rpm ? sp.rpm * (.25 + .75 * Math.min(1, v / sp.vmax)) : 0; return; }
      let g = c.marcha || 1;
      while(g < sp.marchas && v > sp.vMarcha[g - 1] * .97) g++;
      while(g > 1 && v < sp.vMarcha[g - 2] * .78) g--;
      c.marcha = g;
      const base = g > 1 ? sp.vMarcha[g - 2] * .5 : 0;
      c.rpm = sp.rpm * lim(.32 + .68 * (v - base * 0) / sp.vMarcha[g - 1], .3, 1);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
