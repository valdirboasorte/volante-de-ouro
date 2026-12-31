/* A física simcade do carro que você pilota na visão 3D.
   O modelo de carro2d.js (um eixo na frente, um atrás, potência constante) continua sendo o da IA, o da
   visão 2D e o do multiplayer. Este aqui troca, só no seu carro, o que falta para ele parecer um carro:
   - quatro rodas, cada uma com a sua carga: o peso passa para fora na curva, para a frente na freada e
     leva um tempo para chegar (um carro dos anos 50 balança, um F1 de hoje quase não);
   - cada roda gira por conta própria: trava, patina e volta a rolar; o pneu soma o que freia ou acelera
     com o que vira (a mesma curva, com pico e queda), e a roda mais carregada rende menos por quilo;
   - motor com faixa de giro, câmbio (automático ou manual, com o tempo de troca da época), freio-motor,
     corte de giro, embreagem na largada, atraso do turbo e diferencial;
   - pneu com temperatura (frio na saída, quente demais de tanto escorregar) e sujo depois da grama.
   Os limites (aderência, asa, freio, potência, arrasto) são os mesmos números da categoria e da época: a volta
   no limite sai no mesmo tempo, então a corrida contra a IA continua justa. O que muda é como se chega lá.
   Nos boxes e sob o piloto automático vale o modelo simples (vale()); a troca aproveita o estado do carro. */
(function(raiz){
  const C2D = raiz.C2D;
  const { lim, rampa } = C2D;
  const G = 9.81, SUB = 4, PISO = C2D.PISO;
  const C0 = 1.35;

  /* a potência do motor pelo giro (x = giro sobre o máximo), com o pico em 1 */
  const FORMA = {
    /* xm: giro do torque máximo; cai: quanto o torque perde até o giro máximo; vazio: quanto perde em marcha lenta */
    girador: { xm: .8, cai: .12, vazio: .62 },     /* motor de corrida aspirado, que só rende em cima */
    antigo: { xm: .7, cai: .2, vazio: .45 },
    v8: { xm: .66, cai: .22, vazio: .3 },
    turbo: { xm: .62, cai: .26, vazio: .55 },
    hoje: { xm: .74, cai: .2, vazio: .4 }
  };
  const torque = (f, x) => x > f.xm ? 1 - f.cai * Math.pow((x - f.xm) / (1 - f.xm), 2) : 1 - f.vazio * Math.pow((f.xm - x) / f.xm, 2);
  const pico = f => { if(f.pk) return f.pk; let p = 0; for(let x = .3; x <= 1; x += .005) p = Math.max(p, torque(f, x) * x); return f.pk = p; };

  const Sim = C2D.Sim = {
    FORMA, torque,
    /* o que só este modelo precisa saber do carro: rodas, suspensão, câmbio e motor, pela categoria e época */
    ficha(sp){
      if(sp.simF) return sp.simF;
      const t = sp.tipo, ano = sp.ano || 2000, sk = sp.sk, base = (sp.nivel || 0) > 0;
      const f = { R: .33, Iw: 1.1, Ie: .05, freq: 4.2, amort: .75, rolF: .5, trava: .45, kp: .1, troca: .05, tau: .05, freioM: .1, forma: FORMA.hoje, trilho: .84, manta: false, h: false };
      if(t === 'kart') Object.assign(f, { R: .14, Iw: .035, Ie: .0035, freq: 9, trava: 1, kp: .11, forma: FORMA.antigo, freioM: .05, trilho: .82 });
      else if(t === 'antigo') Object.assign(f, { Iw: 1.4, Ie: .12, freq: 1.7, amort: .55, trava: .35, kp: .15, forma: FORMA.antigo, troca: .3, tau: .09, trilho: .86 });
      else if(t === 'stock') Object.assign(f, { R: .35, Iw: 1.7, Ie: .16, freq: 2.3, amort: .7, trava: .8, kp: .12, forma: FORMA.v8, troca: ano >= 2022 && !base ? .07 : .22 });
      else if(t === 'turismo') Object.assign(f, { R: .34, Iw: 1.4, Ie: .12, freq: 2.7, amort: .75, trava: .45, kp: .115, forma: FORMA.hoje, troca: ano < 1998 ? .22 : .06 });
      else if(t === 'prototipo') Object.assign(f, { R: .35, Iw: 1.4, Ie: .09, freq: ano < 1975 ? 2.2 : 3.6, trava: .5, kp: .105, troca: ano < 1998 ? .24 : ano < 2008 ? .07 : .03 });
      else if(t === 'fe') Object.assign(f, { Iw: 1.2, Ie: .012, freq: 3.8, trava: .4, kp: .11, troca: 0, freioM: .16 });
      else { /* fórmulas */
        const f1 = sk === 'f1' && !base;
        f.freq = ano < 1977 ? 2.3 : ano < 1984 ? 4.6 : ano < 2022 ? 4 : 5.2;
        f.kp = ano < 1983 ? .13 : .1; f.amort = ano < 1977 ? .65 : .8; f.Iw = ano < 1983 ? 1.5 : 1.1;
        f.Ie = ano < 1989 ? .07 : ano < 2014 && f1 ? .025 : .045;
        f.forma = f1 && ano >= 1977 && ano <= 1988 ? FORMA.turbo : f1 && ano >= 1989 && ano < 2014 ? FORMA.girador : ano < 1977 ? FORMA.antigo : FORMA.hoje;
        /* borboletas atrás do volante: Ferrari em 1989, quase todos em meados dos anos 90, sem corte desde 2005 */
        f.troca = f1 ? (ano < 1989 ? .24 : ano < 1995 ? .1 : ano < 2005 ? .045 : .012) : sk === 'indy' ? (ano < 2008 ? .12 : .03) : ano < 2000 ? .2 : ano < 2012 ? .08 : .04;
        f.manta = f1 && ano >= 1986;
      }
      f.h = f.troca > .15;     /* alavanca em H: a troca corta o motor por um bom tempo */
      const tw = f.tw = sp.larg * f.trilho, mu = sp.mu;
      /* quanto a carga passa de um lado ao outro no limite, e a aderência que a sensibilidade à carga tira aí
         (devolvida na média: no limite o eixo rende o que o modelo simples rende) */
      f.hl = Math.min(sp.h * .85, tw * .5 / Math.max(.6, mu) * .82);
      f.ks = t === 'kart' ? .04 : .13;
      const cp = (rol, frac) => { const x = lim(2 * rol * mu * f.hl / (tw * frac), 0, .92); return 1.022 / (1 - f.ks * x * x); };
      f.compF = cp(f.rolF, sp.b / sp.L); f.compR = cp(1 - f.rolF, sp.a / sp.L);
      f.pico = pico(f.forma);
      f.ac = 6.2832 * f.freq;
      f.Bn = Math.tan(Math.PI / (2 * sp.C));
      f.pot = Sim.acertarMotor(sp, f);
      /* o calor que o pneu gera andando no limite, em média numa volta (medido com a IA no limite em cada
         família de carro); no oval os pneus de fora trabalham o tempo todo e são feitos para isso */
      const vm = sp.vmax * .5, tipo = t === 'formula' ? (ano < 1977 ? 1.75 : ano < 1989 ? 1.45 : ano < 1996 ? 1.2 : 1.05) : t === 'antigo' || t === 'stock' || t === 'turismo' ? 1.4 : 1.1;
      f.calor = mu * sp.m * G * .25 * (1 + sp.aero * vm * vm / Math.max(.3, mu)) * vm * sp.ap * .16 * tipo * (sp.banco ? 1.5 : 1);
      return sp.simF = f;
    },
    /* a força do motor na roda, por kg, nesta velocidade (melhor marcha) */
    forca(sp, f, v, pot){
      if(sp.marchas <= 1 || !sp.rpm) return sp.pm / Math.max(v, 3);
      let g = 1; while(g < sp.marchas && v > sp.vMarcha[g - 1] * .982) g++;
      const vg = sp.vMarcha[g - 1], x = g === 1 ? Math.max(v / vg, .64) : v / vg; return Sim.ganho(sp, pot, v) * sp.pm * torque(f.forma, x) / (f.pico * vg);
    },
    /* o acerto some perto da velocidade máxima, que tem de ser a mesma */
    ganho(sp, pot, v){ const q = Math.pow(Math.min(1, v / sp.vmax), 8); return pot + (1.008 - pot) * q; },
    /* a potência constante do modelo simples não perde nada na troca nem fora do giro bom. Aqui o motor é acertado
       para que a arrancada até 85% da velocidade máxima leve o mesmo tempo que leva o carro dos rivais */
    acertarMotor(sp, f){
      if(sp.marchas <= 1 || !sp.rpm) return 1;
      const fim = sp.vmax * .85, trac = v => { const D = sp.aero * v * v; return G * sp.mu * 1.55 * ((1 - sp.fw) * (1 + D / sp.mu) + .15) * .93; }, resto = v => sp.drag * v * v + G * .012;
      const tempo = pot => { let v = 1, t = 0, g = 1; while(v < fim && t < 90){
        const F = Math.min(trac(v), pot ? Sim.forca(sp, f, v, pot) : sp.pm / Math.max(v, 3)); v += Math.max(.05, F - resto(v)) * .02; t += .02;
        if(pot && g < sp.marchas && v > sp.vMarcha[g - 1] * .982){ g++; t += f.troca; v -= resto(v) * f.troca; } } return t; };
      const alvo = tempo(0); let a = .9, b = 1.6; for(let k = 0; k < 14; k++){ const m = (a + b) / 2; if(tempo(m) > alvo) a = m; else b = m; } return (a + b) / 2 + (f.h ? .03 : 0);
    },
    /* o quanto a carroceria se inclina, para o desenho 3D (1 = um carro de corrida de hoje) */
    mole(sp){ const t = sp.tipo, a = sp.ano || 2000; return t === 'kart' ? .15 : t === 'antigo' ? 2.6 : t === 'stock' ? 2 : t === 'turismo' ? 1.7 : t === 'prototipo' ? (a < 1975 ? 1.8 : 1.1) : a < 1977 ? 1.9 : a < 1984 ? .7 : 1; },
    /* o carro está nas suas mãos? (nos boxes, no piloto automático e com roda arrancada, o modelo simples) */
    vale(c){ return !c.autopiloto && !c.box && !c.destruido && c.estado !== 'fora' && c.estado !== 'chegou'; },

    /* as rodas começam a rolar na velocidade em que o carro vem */
    entrar(c, f){
      const T = c.simT && c.simT.de === c.pneu ? c.simT : (c.simT = { de: c.pneu, q: f.manta ? [.88, .88, .88, .88] : [.62, .62, .62, .62], sujo: [0, 0, 0, 0] });
      const w = c.vx / f.R;
      return c.simE = { w: [w, w, w, w], a: [c.af || 0, c.af || 0, c.ar || 0, c.ar || 0], tx: c.ax || 0, txv: 0, ty: c.ay || 0, tyv: 0, g: 0, troca: 0, x: .2, enche: 0, T, fase: 0 };
    },

    /* ── câmbio ── */
    trocar(c, d){
      const E = c.simE, sp = c.sp; if(!E || c.re || sp.marchas <= 1) return false;
      const g = lim(E.g + d, 1, sp.marchas); if(g === E.g) return false;
      /* para baixo só se o motor aguentar: a caixa recusa a marcha que passaria do giro */
      if(d < 0 && Math.max(0, c.vx) / sp.vMarcha[g - 1] > 1.06){ E.recusou = 1; return false; }
      E.g = g; E.troca = Sim.ficha(sp).troca * (d < 0 ? .7 : 1); E.trocou = d; return true;
    },
    cambio(c, inp, f, v, dt){
      const E = c.simE, sp = c.sp, V = sp.vMarcha, n = sp.marchas;
      if(!E.g){ E.g = 1; while(E.g < n && v > V[E.g - 1] * .95) E.g++; }
      if(E.troca > 0) E.troca -= dt;
      /* manual: quem troca é o jogador (trocar(), chamado pela tela); parado, a primeira entra sozinha */
      if(c.manual && !c.re){ if(v < 1 && E.g > 1 && E.troca <= 0) E.g = 1; return; }
      if(E.troca > 0) return;
      if(E.g < n && v > V[E.g - 1] * .982) Sim.trocar(c, 1);
      else if(E.g > 1 && v < V[E.g - 2] * (inp.freio > .1 ? .93 : .87)) Sim.trocar(c, -1);
    },

    /* um passo de física (dt), em SUB pedaços */
    passo(c, P, inp, dt, amb){
      const sp = c.sp, m = sp.m, f = Sim.ficha(sp), E = c.simE || Sim.entrar(c, f), T = E.T, aj = sp.aj, PISOS = C2D.PISOS, Agua = C2D.Agua;
      c.px = c.x; c.py = c.y; c.ppsi = c.psi;
      const v = Math.hypot(c.vx, c.vy), w = (amb && amb.w) || 0, dm = c.dm;
      const acel = lim(inp.acel || 0, 0, 1), freio = lim(inp.freio || 0, 0, 1);
      c.acel = acel; c.freio = freio;

      /* ── o chão debaixo de cada roda ── */
      const rel = c.psi - P.hd[c.i], sr = Math.sin(rel), cr = Math.cos(rel), hw = f.tw / 2;
      const X = [sp.a, sp.a, -sp.b, -sp.b], Y = [hw, -hw, hw, -hw];
      const dF = c.d + sp.a * sr, dR = c.d - sp.b * sr;
      c.pisoF = C2D.Pista.piso(P, c.i, c.s, dF); c.pisoR = C2D.Pista.piso(P, c.i, c.s, dR); c.piso = C2D.Pista.piso(P, c.i, c.s, c.d);
      const chuva = (1 - .2 * w * (2 - sp.chuva)) * (c.aderPneu || 1);
      const ag = w > .3 ? Agua.eixos(P, w, v, c.s, dF, dR, c) : Agua.SECO; c.aqua = ag.h; c.agua = ag.fi;
      const danF = dm ? dm.muF : 1 - .16 * c.dano, danR = dm ? dm.muR : 1 - .06 * c.dano, muB = sp.mu * chuva + sp.banco;
      const ader = E.ader || (E.ader = [1, 1, 1, 1]), piso = E.piso || (E.piso = [0, 0, 0, 0]);
      let arrastoPiso = 0;
      for(let q = 0; q < 4; q++){
        const p = piso[q] = C2D.Pista.piso(P, c.i, c.s, c.d + X[q] * sr + Y[q] * cr);
        arrastoPiso += PISOS[p][1] / 4;
        /* sujeira: terra e grama grudam no pneu e saem rolando no asfalto */
        if(p === PISO.GRAMA || p === PISO.BRITA) T.sujo[q] = Math.min(1, T.sujo[q] + dt * 3 * Math.min(1, v / 8)); else T.sujo[q] *= Math.exp(-v * dt / 110);
        const tq = T.q[q], temp = tq < .75 ? 1 - .05 * Math.min(1, (.75 - tq) / .4) : tq > 1.3 ? 1 - .1 * Math.min(1, (tq - 1.3) / .4) : 1;
        ader[q] = PISOS[p][0] * temp * (1 - .09 * T.sujo[q]) * (q < 2 ? danF * ag.gF * f.compF : danR * ag.gR * f.compR);
      }

      /* ── volante ──
         Volante de verdade (inp.direto): o ângulo dele é o ângulo das rodas. Controle e teclado: a direção
         progressiva de carro2d.js, que leva até um pouco além do limite, e uma ajuda para contra-esterçar */
      let alvoD;
      if(inp.direto) alvoD = lim(inp.steer || 0, -1, 1) * sp.d0;
      else {
        alvoD = lim(inp.steer || 0, -1, 1) * C2D.Carro.dmax(c, v, chuva);
        if(c.assist.direcao && v > 6){ const so = Math.abs(c.ar) - sp.apR * .85; if(so > 0) alvoD = lim(alvoD + Math.sign(c.ar) * Math.min(.35, so * .9), -sp.d0, sp.d0); }
      }
      if(dm && v > 2) alvoD += dm.puxa;
      c.delta = rampa(c.delta, alvoD, inp.direto ? 14 : 2.2 + 6 / (1 + v / 10), dt);
      const cd = Math.cos(c.delta), sd = Math.sin(c.delta);

      /* marcha à ré: parado, com o freio apertado e sem acelerar, engata (como em carro2d.js) */
      if(c.reOk !== true){ c.re = false; c.reT = 0; }
      else if(!c.re){
        if(v < .8 && freio > .5 && acel === 0){ c.reT = (c.reT || 0) + dt; if(c.reT > .35){ c.re = true; c.reT = 0; } } else c.reT = 0;
      } else if((acel > 0 && c.vx > -.35) || c.vx > .5) c.re = false;
      const re = c.re === true, frF = re ? acel : freio, acF = re ? 0 : acel;

      /* ── motor ── */
      if(sp.marchas > 1) Sim.cambio(c, inp, f, v, dt); else E.g = 1;
      const vg = sp.marchas > 1 ? sp.vMarcha[E.g - 1] : sp.vmax * 1.03, solto = E.troca > 0;
      const Pm = m * sp.pm * Sim.ganho(sp, f.pot, v) * (c.potF || 1) * (dm ? dm.pot : 1 - .25 * c.dano) * (c.potencia != null ? c.potencia : 1);
      /* o turbo dos anos 80 leva um tempo para encher */
      if(c.turbo){ E.enche += ((acF > .1 ? acF : 0) - E.enche) * Math.min(1, dt / (acF > E.enche ? .55 : .25)); }
      const pe = c.turbo ? acF * (.55 + .45 * Math.min(1, E.enche / Math.max(.05, acF))) : acF;

      /* ── cargas que não mudam dentro do passo ── */
      const D = sp.mu > 0 ? m * G * sp.aero * (c.aeroF || 1) * (1 - .15 * w) * v * v / sp.mu : 0;
      const pF = sp.fw + aj.aeroF, DF = D * pF * (dm ? dm.aF : 1), DR = D * (1 - pF) * (dm ? dm.aR : 1), Fz = m * G + DF + DR;
      const brk = G * (sp.b0 * (1 - .18 * w) + 1.1 * sp.aero * v * v) * m / Fz * chuva;
      const Fa = m * sp.drag * (c.dragF || 1) * (dm ? dm.drag : 1) * v * v + m * G * (.012 + arrastoPiso) + ag.seg;
      /* o freio: o pedal até o fim trava as rodas (sem ABS); a força não acompanha toda a asa que some com a velocidade */
      const capB = brk * Fz, pedal = frF * Math.min(capB * 1.32, m * G * (sp.b0 + 1.1 * sp.aero * Math.pow(sp.vmax * .72, 2)) * 1.08);
      const h = dt / SUB, Ie = f.Ie * Math.pow((sp.rpm || 9000) * .10472 * f.R / vg, 2) / 2;
      const w4 = E.w, a4 = E.a, abs = c.assist.abs, tc = c.assist.tc, est = c.assist.estab;
      let ax = 0, ay = 0, uso = 0, kF = 0, kR = 0, ped = 0, xm = 0; const calor = [0, 0, 0, 0];
      E.fase += v * dt;

      for(let s = 0; s < SUB; s++){
        /* a suspensão: o peso chega às rodas como numa mola com amortecedor */
        const axv = c.ax_ || 0, ayv = c.ay_ || 0, ac = f.ac;
        E.txv += (ac * ac * (axv - E.tx) - 2 * f.amort * ac * E.txv) * h; E.tx += E.txv * h;
        E.tyv += (ac * ac * (ayv - E.ty) - 2 * f.amort * ac * E.tyv) * h; E.ty += E.tyv * h;
        let zF = m * G * sp.b / sp.L + DF - m * E.tx * sp.h * aj.transf / sp.L; zF = lim(zF, Fz * .1, Fz * .9); const zR = Fz - zF;
        const lat = m * E.ty * f.hl / f.tw, tF = lim(lat * f.rolF, -zF * .47, zF * .47), tR = lim(lat * (1 - f.rolF), -zR * .47, zR * .47);
        const z4 = [zF / 2 - tF, zF / 2 + tF, zR / 2 - tR, zR / 2 + tR];

        /* o motor, com o giro das rodas de trás */
        const vs = (w4[2] + w4[3]) / 2 * f.R, x = Math.abs(vs) / vg;
        const lenta = .22, xe = E.g === 1 || sp.marchas <= 1 ? Math.max(x, lenta + .42 * acF) : Math.max(x, lenta);
        let Fm = 0;
        if(re){ if(freio > 0 && acel === 0 && c.vx > -8) Fm = -freio * .4 * m * G * lim((8 + c.vx) / 2, 0, 1); }
        else if(!solto){
          if(sp.rpm && sp.marchas > 1 || sp.tipo === 'kart'){
            const corte = x > 1 ? lim(1 - (x - 1) * 60, 0, 1) : 1;
            Fm = pe * Pm * torque(f.forma, Math.min(xe, 1.02)) / (f.pico * vg) * corte;
            if(sp.tipo === 'kart') Fm = Math.min(Fm * 1.0, pe * Pm / Math.max(v, 3));
          } else Fm = pe * Pm / Math.max(Math.abs(vs), v, sp.vmax * .3);
          /* freio-motor: sem acelerador o motor segura as rodas de trás, mais nas marchas baixas */
          if(acF < .06 && x > .2 && c.vx > 2) Fm -= (1 - acF / .06) * f.freioM * m * sp.pm / vg * Math.min(1.1, x) * (dm ? dm.pot : 1);
        }
        xm = Math.max(xe, x);

        /* as forças de cada roda */
        let Fx = 0, Fy = 0, Mz = ag.mz; kF = 0; kR = 0;
        /* o que cada roda de trás aguenta de motor, virando o quanto vira */
        const livre = [0, 0]; let soma = 0;
        if(Fm > 0){
          for(let q = 2; q < 4; q++){ const u = Math.min(.98, Math.abs(a4[q]) / sp.apR); livre[q - 2] = muB * ader[q] * 1.55 * z4[q] * Math.sqrt(1 - u * u); soma += livre[q - 2]; }
          if(tc) Fm = Math.min(Fm, soma * .96);
          if(est && Math.abs(c.ar) > sp.apR * 1.1) Fm *= .6;
          if(est && v > 8 && Math.abs(c.af) > sp.ap * 1.02) Fm *= .3;
        }
        ped += Math.max(0, Fm) / SUB;
        /* o diferencial: reparte igual e, travado em parte, passa força da roda que gira mais para a outra */
        const dw = w4[2] - w4[3], trv = sp.tipo === 'kart' ? 1e5 : f.trava * Math.abs(Fm) * f.R * .5 + m * .06;
        const Ir = f.Iw + (solto ? 0 : Ie), tl = lim(dw * Ir / h * .22, -trv, trv);
        for(let q = 0; q < 4; q++){
          const fr = q < 2, ux = c.vx - c.r * Y[q], uy = c.vy + c.r * X[q];
          const ul = fr ? ux * cd + uy * sd : ux, ut = fr ? uy * cd - ux * sd : uy, vl = Math.abs(ul);
          a4[q] += (Math.atan2(ut, Math.max(vl, 1.5)) - a4[q]) * Math.min(1, (v + .5) * h / .3);
          const den = Math.max(vl, 2.5), k = (w4[q] * f.R - ul) / den;
          /* a zebra sacode a carga da roda */
          const z = Math.max(10, z4[q] * (piso[q] === PISO.ZEB && v > 6 ? 1 + .16 * Math.sin(E.fase * 5.2 + q * 1.7) : 1)), ze = fr ? zF : zR, sens = 1 - f.ks * (z4[q] * 2 / ze - 1);
          /* roda travada ou patinando ainda vira um pouco: o escorregão no comprimento conta só até duas vezes e meia
             o do pico (num pneu de verdade a roda travada quase não vira; aqui fica a chance de salvar o carro) */
          const sy = a4[q] / (fr ? sp.ap : sp.apR), sk = k / f.kp, sx = Math.abs(sk) > 1 ? Math.sign(sk) * (1 + 1.4 * (1 - Math.exp((1 - Math.abs(sk)) / 3))) : sk, ro = Math.hypot(sx, sy) + 1e-6, at = Math.atan(f.Bn * ro), cu = Math.sin(sp.C * at);
          const mY = muB * ader[q] * sens * (fr ? aj.muF : aj.muR) * z;
          const mX = (k * ul >= 0 && !(freio > 0 && !re) && !fr ? muB * ader[q] * 1.55 : brk * ader[q] * (dm ? (fr ? dm.freioF : dm.freioR) : 1) * .9) * z;
          const fx = mX * cu * sx / ro, fy = -mY * cu * sy / ro;
          /* a roda: motor, freio e o chão */
          const J = fr ? f.Iw : Ir, inc = Math.max(0, mX * (Math.cos(sp.C * at) * sp.C * f.Bn / (1 + f.Bn * f.Bn * ro * ro) * sx * sx / (ro * ro) + cu / ro * (1 - sx * sx / (ro * ro)))) / (f.kp * den);
          const Jh = J + h * f.R * f.R * inc;
          let td = 0;
          if(!fr) td = (Fm > 0 && tc && soma > 0 ? Fm * livre[q - 2] / soma : Fm / 2) * f.R + (q === 2 ? -tl : tl);
          /* a massa do carro já conta o que gira junto com ele: a roda acompanha o carro sem gastar força do pneu */
          td += Jh * (c.ax_ || 0) / f.R * (w4[q] > 1 ? 1 : 0);
          let nw = w4[q] + h * (td - fx * f.R) / Jh;
          if(pedal > 0){
            let share = capB > 0 ? z4[q] / Fz : .25;
            /* a repartição é fixa, puxada para a frente: a da frente trava antes */
            if(!abs) share = (fr ? E.bF || (E.bF = lim(sp.b / sp.L + sp.h * aj.transf * sp.b0 / sp.L + .05, .5, .8)) : 1 - (E.bF || .6)) / 2;
            let tb = pedal * share * f.R;
            if(!fr && est && Math.abs(c.ar) > sp.apR * .9) tb *= .35;
            if(abs){ const u = Math.min(.97, Math.abs(sy)); tb = Math.min(tb, mX * .985 * Math.sqrt(1 - u * u) * f.R); if(sk < -1.05) tb *= .35; }
            const db = h * tb / Jh; nw = Math.abs(nw) <= db ? 0 : nw - Math.sign(nw) * db;
          }
          w4[q] = nw;
          Fx += fr ? fx * cd - fy * sd : fx; const fyc = fr ? fy * cd + fx * sd : fy; Fy += fyc;
          Mz += X[q] * fyc - Y[q] * (fr ? fx * cd - fy * sd : fx);
          if(fr) kF = Math.min(kF, sk); else kR = Math.max(kR, sk);
          calor[q] += (Math.abs(fx * (nw * f.R - ul)) + Math.abs(fy * ut)) / SUB;
        }
        /* o ar, a rolagem e o piso */
        if(v > .05){ Fx -= Fa * c.vx / v; Fy -= Fa * c.vy / v * .3; }
        ax = Fx / m; ay = Fy / m; c.ax_ = ax; c.ay_ = ay;
        const vx = c.vx + (ax + c.vy * c.r) * h, vy = c.vy + (ay - c.vx * c.r) * h;
        c.r += Mz / sp.Iz * h; c.vx = vx; c.vy = vy;
        const cs = Math.cos(c.psi), sn = Math.sin(c.psi);
        c.psi += c.r * h; c.x += (vx * cs - vy * sn) * h; c.y += (vx * sn + vy * cs) * h;
      }
      /* devagar o modelo vira o cinemático (estável na largada) */
      if(v < 5){
        const kin = 1 - v / 5; c.r += (c.vx * Math.tan(c.delta) / sp.L - c.r) * kin * .5; c.vy += (0 - c.vy) * kin * .35;
        if(!re && freio > 0 && Math.abs(c.vx) < .6 && acel === 0){ c.vx = c.vy = c.r = 0; w4[0] = w4[1] = w4[2] = w4[3] = 0; }
      }
      if(re){ if(c.vx < -8) c.vx = -8; } else if(c.vx < -2) c.vx = -2;
      c.ax += (ax - c.ax) * Math.min(1, dt * 12); c.ay = ay; c.v = Math.hypot(c.vx, c.vy);
      c.af = (a4[0] + a4[1]) / 2; c.ar = (a4[2] + a4[3]) / 2;
      c.potFrac = acF > 0 ? Math.min(1.3, ped * Math.max(v, 3) / Math.max(1, m * sp.pm)) : 0;
      c.travF = v > 3 && kF < -2.4; c.patinaR = v > .5 && acF > 0 && kR > 1.35 ? kR : false;
      c.deslize = Math.max(Math.abs(c.ar) / sp.apR, c.travF ? 1.4 : 0, c.patinaR ? 1.3 : 0);

      /* ── temperatura do pneu ── */
      for(let q = 0; q < 4; q++) T.q[q] = lim(T.q[q] + (calor[q] / f.calor - (T.q[q] - .35) / .65 * (1 + .5 * w)) * dt / 34, .3, 1.8);

      /* ── onde o carro está na pista ── */
      const ant = c.s, pr = C2D.Pista.projetar(P, c.x, c.y, c.i); c.i = pr.i; c.s = pr.s; c.d = pr.d;
      let dsv = c.s - ant; if(dsv < -P.L / 2) dsv += P.L; else if(dsv > P.L / 2) dsv -= P.L; c.sTot += dsv;
      C2D.Carro.muro(c, P);
      /* o mostrador e o som */
      if(sp.marchas > 1){ c.marcha = E.g; const alvo = sp.rpm * lim(solto && E.trocou < 0 ? Math.max(xm, .5) : xm, .2, 1.01); c.rpm += (alvo - c.rpm) * Math.min(1, dt * 28); }
      else C2D.Carro.motor(c);
      return true;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
