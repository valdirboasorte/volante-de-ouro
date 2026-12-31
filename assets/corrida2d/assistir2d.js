/* Corrida 2D: assistir. A corrida ao vivo do muro (AoVivo, com o motor Gp) desenhada na pista 2D.

   Quem manda é o motor de sempre: ele decide ritmo, pneus, paradas, ultrapassagens e o resultado,
   e é ele que responde às ordens do muro. Aqui os carros são fantoches: a cada quadro cada um vai
   para o lugar que o motor diz (metros na volta e o lado da pista), na trajetória ideal daquele
   traçado, com a mesma arte, pintura e patrocínio da corrida pilotada. Nada daqui volta para o
   motor: com ou sem esta tela, a mesma semente e as mesmas ordens dão o mesmo resultado.

   Os mesmos carros servem a dois desenhos: a pista de cima (render2d.js) e o 3D (vista3d.js).
   Quem liga e desliga esta vista é assets/corrida-viva.js. */
(function(raiz){
  const C2D = raiz.C2D;
  const { lim, ang } = C2D;
  const mod = (s, L) => ((s % L) + L) % L;
  const suave = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
  const mix = (a, b, f) => a + (b - a) * f;

  C2D.Assistir = {
    /* os carros da transmissão, ainda sem desenho nenhum.
       cv: a tela; mini: o mapinha; opc: { marcas(s) → ids dos patrocinadores do seu carro } */
    montar(cv, mini, opc){
      opc = opc || {};
      const A = AoVivo, R = A.R, e = R.ent;
      const P = C2D.Pista.criar(e.trkId, e.ano, { sk: e.sk, nivel: e.nivel || 0 });
      const lista = R.carros.map((s, i) => ({ id: s.c.id != null ? s.c.id : 'c' + i, nome: s.c.nome, cor: s.c.cor, eq: s.c.eq, cc: s.c.cc, num: s.c.num, grid: s.c.grid, pneuIni: s.pneu.c }));
      const S = C2D.Sessao.criar({ P, trkId: e.trkId, ano: e.ano, sk: e.sk, nivel: e.nivel || 0, cat: opc.cat || e.cat || null, tipo: 'corrida', semente: e.seed || 7,
        voltas: R.N, w: R.w, carros: lista, boxes: { sk: e.sk, ano: e.ano, nivel: e.nivel || 0, fracao: 1, Ncl: R.N, wet: !!e.wet } });
      if(C2D.Hud) try { C2D.Hud.numeros(S.carros); } catch(x){}
      const por = [];
      R.carros.forEach((s, i) => {
        const c = S.carros.find(x => x.id === lista[i].id && por.indexOf(x) < 0);
        c.remoto = true; c.gi = s.i; c.meu = A.eMeu(s);
        c.off = 0; c.incl = 0; c.dGrid = c.dLargada; c.giro = 0;
        if(c.meu && opc.marcas){ const m = opc.marcas(s); if(m && m.length) c.marcas = C2D.Marcas2D && C2D.Marcas2D.daEpoca ? C2D.Marcas2D.daEpoca(m, e.ano) : m; }
        por[s.i] = c;
      });
      const V = { A, R, P, S, por, cv, kL: P.L / R.g.L, opc, foco: null, tvAte: 0, tvEv: R.eventos.length, sims: 0, vivos: true, rd: null };
      /* de que lado fica cada vaga do grid, da pole para trás */
      V.vagas = R.carros.slice().sort((a, b) => a.c.grid - b.c.grid).map(s => por[s.i].dGrid);
      V.mini = mini; V.M = mini ? C2D.Render.minimapa(mini, P) : null;
      S.estado = R.t > 0 ? 'pista' : 'luzes'; S.luzes = 0; S.sc = S.vsc = null;
      const ord = C2D.Assistir.posicionar(V, 0, true);
      S.eu = por[C2D.Assistir.dirigir(V, ord, performance.now()).i];
      /* os momentos para rever no meio da corrida (replay2d.js) */
      if(C2D.Replay) C2D.Replay.comecar(S, { assistir: true });
      return V;
    },
    criar(cv, mini, opc){
      const V = C2D.Assistir.montar(cv, mini, opc);
      V.rd = C2D.Render.criar(cv, V.P, { camera: V.opc.camera || 'perseguir' });
      V.rd.S = V.S; V.rd.linha = false; V.rd.zoom = V.opc.zoom || 1.15;
      return V;
    },
    /* a mesma transmissão em 3D: monta a pista e os carros (alguns segundos) e devolve V pronto.
       prog(f, passo): o andamento; aoCair(): a placa de vídeo desistiu no meio */
    async criar3(V, prog, aoCair, qualidade){
      const e = V.R.ent, p = C2D.Vista3.pref(); let vez = 0;
      const tela = () => { if(vez++){ const n = V.cv.cloneNode(false); V.cv.replaceWith(n); V.cv = n; } return V.cv; };
      V.tres = true; V.camera = p.assistir;
      V.rd = await C2D.Vista3.criar(tela, V.P, V.S, { qualidade, sk: e.sk, ano: e.ano, nivel: e.nivel || 0, semente: e.seed || 7, assistir: true, camera: V.camera === 'auto' ? 'tv' : V.camera, prog, aoCair });
      V.rd.zoomar(p.zoomTV || 1);
      return V;
    },

    redimensionar(V){
      if(!V.rd) return;
      if(V.tres) V.rd.redimensionar(); else C2D.Render.redimensionar(V.rd);
      if(V.mini && V.mini.getBoundingClientRect().width > 0) V.M = C2D.Render.minimapa(V.mini, V.P);
    },

    /* ── o acidente ──
       o motor da corrida só diz que o carro bateu. A partir daí quem leva o carro é a física da corrida
       pilotada: ele perde a traseira, sai para o lado que o motor sorteou, acerta o que houver no
       caminho e larga peças (e nas épocas perigosas pode pegar fogo, C2D.Risco). O resultado não muda */
    soltar(V, c, s){
      const P = V.P, S = V.S, rnd = C2D.rng(C2D.semente('bate:' + (V.R.ent.seed || 7) + ':' + s.i)), lado = Math.sign(s.foraLado) || 1, v = Math.max(8, c.v || s.v);
      c.solto = { resto: 0, lado, esterco: lado * (.25 + rnd() * .5), solta: .5 + rnd() * .7, t: 0 };
      c.psi = P.hd[c.i] + lado * (.1 + rnd() * .16); c.vx = v; c.vy = 0; c.r = lado * (.5 + rnd() * 1.6); c.delta = 0; c.af = c.ar = 0; c.ax = 0; c.batida = 0; c.fantasma = true; c.foraTipo = 'ACID'; c.estado = 'fora'; c.foraT = S.t; c.grave = 0;
      c.assist = Object.assign({}, c.assist, { estab: false, abs: false });
    },
    /* a física do carro acidentado e das peças soltas, em passos fixos */
    acidentes(V, dt){
      const S = V.S, P = V.P, l = S.carros.filter(c => c.solto && !c.recolhido); if(!(dt > 0) || (!l.length && !(S.detritos && S.detritos.length))) return;
      V.restoAc = Math.min(1.5, (V.restoAc || 0) + dt); const h = 1 / 90, t1 = S.t;
      while(V.restoAc >= h){
        V.restoAc -= h; S.t = t1 - V.restoAc;
        for(const c of l){
          const z = c.solto; z.t += h;
          if(c.v > .3){ C2D.Carro.passo(c, P, { steer: z.esterco, acel: 0, freio: z.t > z.solta ? .7 : 0 }, h, S.amb); if(c.batida > (z.pico || 0)) z.pico = c.batida; }
          else { c.px = c.x; c.py = c.y; c.ppsi = c.psi; c.v = c.vx = c.vy = c.r = 0; c.batida = 0; if(z.parou == null) z.parou = S.t; if(S.t - z.parou > 5 && c.parouEm == null) c.parouEm = S.t; if(S.t - z.parou > (c.risco ? 55 : 9)) c.recolhido = true; }
          if(c.impactos && c.impactos.length){ for(const m of c.impactos) C2D.Dano.impacto(S, c, m.lx, m.ly, m.imp, m.nlx, m.nly); c.impactos.length = 0; }
          if(c.grave > C2D.Risco.LIMIAR) C2D.Risco.bateu(S, c); if(c.risco) C2D.Risco.andar(S, c);
        }
        /* (as peças são só para ver: não atrapalham os carros que o motor leva) */
        if(S.detritos){ for(const p of S.detritos) p.vista = true; C2D.Dano.detritos(S, h); }
      }
      S.t = t1; for(const c of l) if(c.solto.pico){ c.batida = c.solto.pico; c.solto.pico = 0; }
    },

    /* cada carro no lugar do instante da transmissão, entre os dois últimos passos do motor */
    posicionar(V, dtSim, ja){
      const { A, R, P, S, por, kL } = V, L = P.L, n = P.n, DT = Gp.DT;
      const tA = A.alvo != null ? Math.min(R.t, A.alvo) : R.t;
      const f = A.alvo == null ? 1 : lim(1 - (R.t - A.alvo) / DT, 0, 1);
      S.t = tA; S.amb.w = R.w; S.amb.pista = R.clima ? R.clima.pista : 30;
      const sc = R.sc && !R.sc.fim ? R.sc.tipo : null;
      /* bandeira vermelha: a fase em que a corrida está (na hora do grid o safety car já saiu da frente) */
      const vm = R.verm && R.verm.fase !== 'fim' ? R.verm.fase : null, noGrid = vm === 'grid' || vm === 'luzes';
      S.vermelha = vm === 'recolher' || vm === 'parada' ? vm : null;
      S.sc = sc === 'SC' && !noGrid ? S.sc || { fase: 'ativo', desde: tA } : null; S.vsc = sc === 'VSC' ? S.vsc || { desde: tA } : null;
      S.bandeira = R.bandeira || null; S.acabou = !!R.fim;
      if(vm === 'luzes'){ S.estado = 'luzes'; S.luzes = Math.max(0, Math.min(5, Math.floor(tA - R.verm.luzes))); }
      else if(S.estado === 'luzes' && R.t > 0){ S.estado = 'pista'; S.luzes = 0; S.verdeEm = tA; }
      const B = P.box, ladoB = Math.sign(B.lado) || 1, comBox = !P.kart && B.comp > 260;
      const e = P.linha.e, emLinha = s => { const u = mod(s, L) / P.ds, i = Math.floor(u) % n; return e[i] + (e[(i + 1) % n] - e[i]) * (u - Math.floor(u)); };

      /* 1. onde cada um está ao longo da volta */
      for(const s of R.carros){
        const c = por[s.i];
        if(c.solto) continue;
        if(s.estado === 3 && s.foraTipo === 'ACID' && !ja && c.estado === 'pista' && !c.box && s.v > 9 && C2D.Risco){ C2D.Assistir.soltar(V, c, s); continue; }
        const s0 = s.sAnt == null ? s.s : s.sAnt, s1 = s.s, v0 = s.vAnt == null ? s.v : s.vAnt, dS = s1 - s0;
        /* curva suave entre os passos (a velocidade não dá degraus de 0,25 s), sem passar do ponto */
        const m0 = Math.min(Math.max(0, v0) * DT, 3 * Math.max(0, dS)), m1 = Math.min(Math.max(0, s.v) * DT, 3 * Math.max(0, dS));
        const f2 = f * f, f3 = f2 * f;
        let sv = s0 + (f3 - 2 * f2 + f) * m0 + (3 * f2 - 2 * f3) * dS + (f3 - f2) * m1;
        const v = mix(v0, s.v, f), ax = (s.v - v0) / DT;
        const fila = s.estado === 6 || (s.estado === 5 && !!s.daFila), box = s.estado === 1 || s.estado === 2 || (s.estado === 5 && !fila);
        let sTot = sv * kL;
        /* nos boxes: a parada acontece diante da garagem da equipe */
        if(box && comBox){
          if(!c.box){
            const outro = S.carros.some(o => o !== c && o.box && o.vagaEf === c.vagaBox && o.box.fase !== 'saindo');
            c.vagaEf = outro ? c.vagaBox - 8.5 : c.vagaBox;
            c.gAlvo = (s.boxAlvo != null ? s.boxAlvo : R.g.L - 140) * kL;
          }
          const ini = B.ini, q = mod(sTot - ini, L), qA = mod(c.gAlvo - ini, L), qV = mod(c.vagaEf - ini, L), qF = B.comp;
          const q2 = q <= qA ? q * qV / Math.max(1, qA) : qV + (q - qA) * (qF - qV) / Math.max(1, qF - qA);
          sTot += Math.min(q2, qF + 60) - q;
        }
        const fase = fila ? null : s.estado === 1 ? 'entrando' : s.estado === 2 ? 'parado' : s.estado === 5 ? 'saindo' : null;
        if(fase){ if(!c.box || c.box.fase !== fase) c.box = { fase, desde: tA, ate: s.boxAte || tA + 3 }; if(fase === 'parado'){ c.box.ate = s.boxAte; if(!c.parada || c.parada.ate !== s.boxAte) c.parada = { ate: s.boxAte, dura: Math.max(0, s.boxAte - R.t), de: c.pneu.c }; } }
        else if(c.box) c.box = null;
        c.dTot = sTot - (c.sTot || 0);
        c.sTot = sTot; c.s = mod(sTot, L); c.i = Math.floor(c.s / P.ds) % n;
        c.v = c.vx = v; c.vy = 0; c.ax = ax; c.voltas = s.voltas;
        c.freio = ax < -3 ? lim(-ax / 22, .15, 1) : 0; c.acel = c.freio ? 0 : v < 1 ? 0 : lim(.45 + ax / 6, .12, 1);
        c.estado = s.estado === 3 ? 'fora' : s.estado === 4 ? 'chegou' : 'pista';
        if(c.pneu.c !== s.pneu.c || c.pneu.voltas !== s.pneu.voltas){ c.pneu.c = s.pneu.c; c.pneu.voltas = s.pneu.voltas; }
        c.pneu.gasto = Math.min(1, s.pneu.gasto);
        /* a energia ou o combustível que resta, para o visor do volante em 3D */
        c.energia = s.carga != null ? s.carga : null; c.tipoEnergia = R.regras && R.regras.energia ? R.regras.energia.tipo : null;
        c.dano = s.furo ? .3 : Math.min(.5, (s.dano || 0) * 8);
        C2D.Carro.motor(c);

        /* 2. de que lado da pista ele quer estar */
        const meia = P.meia, borda = meia - c.sp.larg / 2 - .3, el = emLinha(sTot);
        let d;
        c.naPit = false;
        if(fase && comBox && B.dEm(c.s) != null){
          /* a faixa rápida da pit lane e, na vaga, encostado na garagem */
          const cen = B.dEm(c.s), falta = Math.abs(((c.s - c.vagaEf) % L + L * 1.5) % L - L / 2);
          const rapida = cen - ladoB * B.larg * .22, trabalho = cen + ladoB * B.larg * .25;
          const q = mod(c.s - B.ini, L);
          d = mix(el, mix(trabalho, rapida, suave(fase === 'parado' ? 0 : falta / 22)), suave(Math.min(q, B.comp - q) / 60));
          c.naPit = true;
        } else if(fila && comBox){
          /* a fila da bandeira vermelha: na faixa rápida da pit lane (onde ela já acabou, junto da beirada) */
          const cen = B.dEm(c.s), q = mod(c.s - B.ini, L), beira = ladoB * (meia - c.sp.larg / 2 - .4);
          d = cen != null ? mix(beira, cen - ladoB * B.larg * .22, suave(Math.min(q, B.comp - q) / 60)) : beira;
          c.naPit = cen != null;
        } else if(s.estado === 3){
          if(c.dFora == null){ const l = Math.sign(s.foraLado) || (el > 0 ? 1 : -1); c.dFora = l * (meia + (P.tipo === 'street' || P.oval ? -1.1 : Math.min(4.5, Math.max(1.6, (l > 0 ? P.escE : P.escD)[c.i] - 2.5)))); }
          d = c.dFora;
        } else {
          const aberto = lim(Math.abs(s.lado) / 3.4, 0, 1);
          d = lim(el * (1 - .55 * aberto) + s.lado * 1.05, -borda, borda);
          /* a escapada de quem errou: por fora da pista e volta */
          if(R.t < s.erroAte && v > 8 && P.tipo !== 'street' && !P.oval) d = (el > 0 ? -1 : 1) * -(meia + 1.4);
        }
        c.dLinha = el;
        /* 3. o grid: cada um na sua vaga, e a fila se junta na trajetória nos primeiros metros */
        const saiu = sv + (s.c.grid - 1) * 8 + 6;
        c.wGrid = s.voltas === 0 && sv < 700 ? 1 - suave(saiu / 260) : 0;
        /* a relargada parada: chega à vaga do grid, e dela sai como na largada */
        if(s.vaga != null && s.lugar != null && s.estado !== 3){ const q = sv - s.vaga; if(noGrid || R.larg.s > 0) c.wGrid = q < 0 ? (noGrid ? 1 - suave(-q / 130) : 1) : q < 700 ? 1 - suave(q / 260) : 0; }
        if(c.wGrid > 0){ const v0 = s.vaga != null && s.lugar != null ? V.vagas[s.lugar] : null; d = mix(d, v0 != null ? v0 : c.dGrid, c.wGrid); }
        c.dA = d;
      }

      /* 4. ninguém passa por dentro de ninguém: quem está lado a lado divide a pista */
      const pista = S.carros.filter(c => !c.naPit && c.estado !== 'fora' && !c.recolhido).sort((a, b) => a.s - b.s), m = pista.length;
      const FOLGA = 5;
      if(m > 1) for(let it = 0; it < 4; it++) for(let a = 0; a < m; a++) for(let k = 1; k < Math.min(m, 6); k++){
        const x = pista[a], y = pista[(a + k) % m], dist = mod(y.s - x.s, L), comp = (x.sp.comp + y.sp.comp) / 2;
        if(dist > comp + FOLGA) break;
        const need = ((x.sp.larg + y.sp.larg) / 2 + .35) * lim((comp + FOLGA - dist) / (FOLGA - 1), 0, 1), dd = y.dA - x.dA;
        /* o lado é o que cada um já ocupa na pista: dois carros emparelhados não trocam de lado entre si */
        const agora = ja ? 0 : y.d - x.d, lado = Math.abs(agora) > .25 && dist < comp + 2.5 ? Math.sign(agora) : Math.abs(dd) > .05 ? Math.sign(dd) : (x.gi < y.gi ? 1 : -1);
        if(dd * lado >= need) continue;
        const falta = (need - dd * lado) / 2;
        x.aperto = y.aperto = S.t;
        const bx = P.meia - x.sp.larg / 2 - .2, by = P.meia - y.sp.larg / 2 - .2;
        let nx = x.dA - lado * falta, ny = y.dA + lado * falta;
        if(Math.abs(nx) > bx){ ny += lado * (Math.abs(nx) - bx); nx = Math.sign(nx) * bx; }
        if(Math.abs(ny) > by){ nx -= lado * (Math.abs(ny) - by); ny = Math.sign(ny) * by; if(Math.abs(nx) > bx) nx = Math.sign(nx) * bx; }
        x.dA = nx; y.dA = ny;
      }

      /* 5. a posição no mundo: o desvio da trajetória muda aos poucos, e o carro aponta para onde vai */
      for(const s of R.carros){
        if(por[s.i].solto) continue;
        const c = por[s.i], w = 1 - c.wGrid, base = c.naPit ? 0 : c.dLinha * w, alvo = c.dA - base;
        if(ja || c.naPit !== c.naPitAnt){ c.off = c.naPit === c.naPitAnt || ja ? alvo : c.d - base; if(ja) c.off = alvo; }
        const antes = c.off;
        /* quem está dividindo a pista responde mais rápido */
        const junto = c.aperto != null && S.t - c.aperto < .4, taxa = c.naPit ? 5 : junto ? 5 : 2.4, teto = (c.naPit ? 9 : junto ? 8 : 5.5) * Math.max(dtSim, 0);
        c.off += lim((alvo - c.off) * (1 - Math.exp(-dtSim * taxa)), -teto, teto);
        c.naPitAnt = c.naPit;
        c.d = base + c.off;
        const p = C2D.Pista.ponto(P, c.s, c.d);
        /* o quanto a trajetória corta a pista neste ponto, mais o desvio */
        const i = c.i, dl = c.naPit ? 0 : (e[(i + 4) % n] - e[(i - 3 + n) % n]) / (7 * P.ds) * w;
        const doff = c.dTot > .02 ? lim((c.off - antes) / c.dTot, -.16, .16) : 0;
        c.incl += (lim(dl + doff, -.3, .3) - c.incl) * (ja ? 1 : 1 - Math.exp(-Math.max(dtSim, 0) * 9));
        let psi = p.hd + Math.atan(c.incl);
        /* quem bateu roda até parar; quem quebrou só encosta, soltando fumaça */
        if(s.estado === 3){
          c.foraTipo = s.foraTipo;
          if(c.vFora == null){ c.vFora = Math.max(5, s.v); c.sentido = (s.i % 2 ? 1 : -1) * (1.6 + (s.i % 5) * .5); }
          const k = 1 - lim(s.v / c.vFora, 0, 1);
          if(s.foraTipo === 'ACID') c.giro = c.sentido * suave(k * 1.25);
          c.dano = s.foraTipo === 'ACID' ? .4 : .8;
          c.deslize = s.foraTipo === 'ACID' && s.v > 3 ? 1.9 : 0;
          if(s.v <= .2){ if(c.parou == null) c.parou = S.t; if(S.t - c.parou > 5 && c.parouEm == null) c.parouEm = S.t; if(S.t - c.parou > 7) c.recolhido = true; }
          psi += c.giro;
        } else {
          const s60 = s.s - R.larg.s, larga = s60 < 60 && s60 > -400 && s.v > 2 && s.v < 22 && !P.oval;
          c.deslize = R.t < s.erroAte && s.v > 12 ? 1.5 : larga ? 1.35 : 0;
        }
        c.travF = R.t < s.erroAte && c.freio > .5;
        c.piso = c.naPit ? C2D.PISO.PIT : C2D.Pista.piso(P, c.i, c.s, c.d);
        c.px = c.x = p.x; c.py = c.y = p.y; c.ppsi = c.psi = psi;
        c.delta = P.k ? lim(P.k[i] * c.sp.L * 1.4, -.35, .35) : 0;
      }
      C2D.Assistir.acidentes(V, dtSim);
      const ord = Gp.ordem(R); S.ordem = ord.map(s => por[s.i]); S.lider = por[ord[0].i]; S.ordem.forEach((c, k) => { if(c) c.pos = k + 1; });
      return ord;
    },

    /* a câmera da transmissão: um acontecimento, uma briga, os seus carros, o líder */
    dirigir(V, ord, agora){
      const { A, R, por } = V, cam = A.cam || 'geral';
      const vivo = s => s && s.estado !== 3 && !por[s.i].recolhido;
      if(A.sel != null && R.carros[A.sel] && !por[A.sel].recolhido) return R.carros[A.sel];
      if(cam === 'lider') return ord[0];
      if(cam.indexOf('i:') === 0 && R.carros[+cam.slice(2)] && !por[+cam.slice(2)].recolhido) return R.carros[+cam.slice(2)];
      /* a corrida acabou: a imagem final é a do vencedor, e não a do último carro que abandonou */
      if(R.fim && ord[0] && !por[ord[0].i].recolhido){ V.tvEv = R.eventos.length; V.tv = ord[0].i; return ord[0]; }
      const atual = V.tv != null ? R.carros[V.tv] : null;
      /* um carro seu nos boxes: a imagem fica com ele da entrada até sair da vaga (o que já está parado primeiro) */
      let meuBox = null; for(const s of R.carros) if(A.eMeu(s) && (s.estado === 1 || s.estado === 2 || (s.estado === 5 && por[s.i].box && V.S.t - por[s.i].box.desde < 2.5)) && (!meuBox || s.estado === 2)) meuBox = s;
      /* só uma batida tira a imagem dele, e nunca com ele parado na vaga */
      if(meuBox && meuBox.estado !== 2) for(let k = V.tvEv; k < R.eventos.length; k++) if(R.eventos[k].tipo === 'batida' && !A.eMeu(R.carros[R.eventos[k].a] || meuBox)) V.tvBat = agora + 7000;
      if(meuBox && (meuBox.estado === 2 || agora >= (V.tvBat || 0))){ V.tvEv = R.eventos.length; V.tv = meuBox.i; V.tvAte = agora + 1500; return meuBox; }
      /* o que acabou de acontecer: a câmera corre para lá */
      for(; V.tvEv < R.eventos.length; V.tvEv++){
        const ev = R.eventos[V.tvEv], s = ev.a != null ? R.carros[ev.a] : null;
        if(!s || por[s.i].recolhido) continue;
        if(/^(batida|quebra|erro|toque|furo)$/.test(ev.tipo) || (/^(ultrapassagem|boxes)$/.test(ev.tipo) && (A.eMeu(s) || ord.indexOf(s) < 6) && agora > V.tvAte - 4000)){ V.tv = s.i; V.tvAte = agora + 7000; return s; }
      }
      if(vivo(atual) && agora < V.tvAte) return atual;
      /* a briga mais apertada, com peso para a frente do pelotão e para os seus carros */
      let melhor = null, nota = -1e9;
      ord.forEach((s, k) => {
        if(!vivo(s) || s.estado === 4) return;
        const f = ord[k - 1], gap = f && vivo(f) ? (f.s - s.s) / Math.max(8, s.v) : 99;
        const x = (gap < 1.2 ? 6 - gap * 3 : gap < 3 ? 1 : 0) + Math.max(0, 5 - k * .5) + (A.eMeu(s) ? 5 : 0) - (s === atual ? 7 : 0) + ((s.i * 37 + Math.floor(agora / 9000) * 13) % 10) * .25;
        if(x > nota){ nota = x; melhor = s; }
      });
      melhor = melhor || ord[0];
      V.tv = melhor.i; V.tvAte = agora + 9000;
      return melhor;
    },

    /* a transmissão em 3D troca de câmera sozinha: quase sempre as da beira da pista, e de vez em
       quando o helicóptero ou uma câmera a bordo, como na televisão */
    cortar3(V, foco, agora, novo){
      if(V.camera !== 'auto') return;
      /* chegando na vaga, a câmera da parada; ela fica até o carro sair */
      const bx = foco.box, noBox = bx && foco.vagaEf != null && (bx.fase === 'parado' || (bx.fase === 'entrando' && Math.abs(((foco.s - foco.vagaEf) % V.P.L + V.P.L * 1.5) % V.P.L - V.P.L / 2) < 26) || (bx.fase === 'saindo' && V.S.t - bx.desde < 1.6));
      if(noBox){ if(V.rd.modo !== 'box') V.rd.usarCamera('box'); V.camAte = 0; return; }
      if(!novo && agora < (V.camAte || 0)) return;
      const rd = V.rd;
      const parado = foco.estado === 'fora' || foco.naPit || foco.v < 12 || V.S.estado === 'luzes';
      let id = 'tv', dura = 9000 + Math.random() * 6000;
      if(!parado && (novo ? Math.random() < .3 : rd.modo === 'tv')){
        const l = V.P.oval ? ['heli', 'camt', 'tras', 'lateral'] : ['heli', 'camt', 'tras', 'piloto', 'lateral', 'heli', 'camt'];
        const q = l.filter(x => x !== V.camUlt); id = V.camUlt = q[Math.floor(Math.random() * q.length)]; dura = 5000 + Math.random() * 3000;
      }
      V.camAte = agora + dura; if(rd.modo !== id) rd.usarCamera(id);
    },
    camera3(V, id){
      V.camera = id; V.camAte = 0; C2D.Vista3.salvar({ assistir: id });
      V.rd.usarCamera(id === 'auto' ? 'tv' : id); if(id === 'auto') V.camAte = performance.now() + 9000;
    },

    quadro(V, dt, agora){
      const { A, R, S, rd, por } = V;
      const vel = A.velAgora ? A.velAgora() : 1;
      const anda = !(A.pausa || A._largada || R.pergunta || R.fim);
      const dtSim = anda ? Math.min(dt * vel, 1.2) : 0;
      const ord = C2D.Assistir.posicionar(V, dtSim);
      if(anda && dtSim > 0 && S.gravacao) C2D.Replay.gravar(S);
      const s = C2D.Assistir.dirigir(V, ord, agora), foco = por[s.i];
      const mudou = foco !== V.foco;
      if(mudou){
        /* longe demais para correr atrás: corta, como na televisão */
        if(!V.foco || Math.hypot(foco.x - rd.cam.x, foco.y - rd.cam.y) > 160) rd.cam.ok = false;
        V.foco = foco; S.eu = foco;
      }
      if(V.tres) C2D.Assistir.cortar3(V, foco, agora, mudou);
      /* em velocidade alta a câmera acompanha mais de perto o relógio da corrida */
      const dtCam = Math.min(.25, dt * Math.max(1, Math.sqrt(vel)));
      if(V.tres){
        if(anda) for(const c of S.carros) if(c.v > 1 && !c.recolhido) rd.marcar(c);
        /* o tempo do desenho é o da corrida: em 4×, a câmera, as rodas e a fumaça também correm 4× */
        rd.ritmo = anda ? Math.max(1, vel) : 1;
        rd.quadro(S.carros, foco, 1, anda ? dtSim : A.pausa ? 0 : dt);
      } else {
        if(anda) for(const c of S.carros) if(c.v > 1 && !c.recolhido && Math.abs(c.x - rd.cam.x) < 140 && Math.abs(c.y - rd.cam.y) < 140) C2D.Render.marcar(rd, c);
        C2D.Render.quadro(rd, S.carros, foco, 1, dtCam);
      }
      if(V.M && (V.quadros = (V.quadros || 0) + 1) % 3 === 0) C2D.Render.pontosMinimapa(V.M, S.carros, foco);
      /* aparelho fraco: a resolução cai até o desenho caber no quadro */
      if(V.tres){ C2D.Vista3.cuidar(rd, dt); return s; }
      const tm = rd.tempos;
      if(tm.length >= 90){ const media = tm.reduce((a, b) => a + b, 0) / tm.length; if(media > 12 && rd.escala > .55){ rd.escala = Math.max(.55, rd.escala - .15); C2D.Render.redimensionar(rd); } tm.length = 0; }
      return s;
    },

    fechar(V){ if(!V) return; V.vivos = false; if(V.rd){ if(V.tres) V.rd.fim(); else V.rd.cam2 = null; } V.rd = null; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
