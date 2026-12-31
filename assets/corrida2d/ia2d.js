/* Corrida 2D: o piloto da IA.
   Dirige o mesmo carro, com a mesma física e a mesma aderência do jogador: mira um ponto
   da trajetória ideal à frente (mais longe quanto mais rápido) e acelera ou freia para a
   velocidade possível ali, vezes o ritmo do piloto. Ninguém tem aderência extra nem
   puxão de elástico. A dificuldade muda a competência (ritmo, erro no ponto de freada,
   desvio da linha, chance de errar), nunca o carro do jogador. */
(function(raiz){
  const C2D = raiz.C2D;
  const { lim } = C2D;

  /* A velocidade de cada ponto, para quem dirige: o perfil da pista conta com frear e virar ao
     mesmo tempo até o limite do pneu, e na curva que vai fechando a traseira escapa antes disso
     (a IA soltava o freio e passava reto em Lausitz, East London, Velo Città). Aqui a freada no
     meio da curva vale menos; a freada em reta e a velocidade de curva são as mesmas. */
  const NA_CURVA = .85;
  function perfilIA(P, molhado){
    const ref = molhado ? P.molhado : P.seco, nome = molhado ? '_iaMolhado' : '_iaSeco';
    if(P[nome] && P[nome].ref === ref) return P[nome].v;
    const n = P.n, v = Float32Array.from(ref.v), k = P.linha.k, ds = P.linha.ds, fis = P.fis;
    if(fis){
      const G = C2D.G, f = P.f || 1, mu = fis.mu * f * (molhado ? .8 : 1) + (P.oval ? .35 : 0), aero = fis.aero * f * (molhado ? .85 : 1), b0 = fis.b0 * f * (molhado ? .82 : 1);
      for(let p = 0; p < 2; p++) for(let i = n - 1; i >= 0; i--){
        const j = (i + 1) % n, w = v[j], u = Math.min(1, w * w * Math.abs(k[j]) / (G * (mu + aero * w * w)));
        const freia = Math.max(1.5, G * (b0 + aero * 1.1 * w * w) * .97 * (1 - Math.pow(u, 1.5) * NA_CURVA));
        const l = Math.sqrt(w * w + 2 * freia * ds[i]);
        if(v[i] > l) v[i] = l;
      }
    }
    P[nome] = { ref, v };
    return v;
  }

  /* as mesmas velocidades contando com a água (carro2d.js, Agua): onde o pneu deste carro flutua, a curva
     dá menos e a freada começa antes. Vale para a IA, para o freio assistido e para as cores da linha.
     A conta é refeita só quando a chuva, o pneu ou o desgaste mudam de degrau */
  function comAgua(P, base, c, w){
    const A = C2D.Agua, fis = P.fis; if(!A || !fis || w <= .3 || C2D.IA.semAgua) return base;
    const tipo = A.pneu(c, P, w), gasto = Math.min(4, Math.round((c.pneu ? c.pneu.gasto : 0) * 4)) / 4, wq = Math.round(w * 20) / 20;
    const chave = tipo + gasto + '|' + wq, g = P._iaAgua = P._iaAgua || new Map(); let m = g.get(base); if(!m) g.set(base, m = new Map());
    if(m.has(chave)) return m.get(chave);
    const n = P.n, L = P.linha, k = L.k, ds = L.ds, f = P.f || 1, v = Float32Array.from(base), fi = new Float32Array(n), G = C2D.G, lam = A.lamina(wq), poca = A.mapa(P); let algum = false;
    const mu = fis.mu * f * .8 + (P.oval ? .35 : 0), aero = fis.aero * f * .85, b0 = fis.b0 * f * .82;
    for(let i = 0; i < n; i++){
      const s = i * P.ds, x = poca[i] < 0 ? lam : Math.max(A.filme(P, s, L.e[i], wq), A.filme(P, s, L.e[i] + .8, wq), A.filme(P, s, L.e[i] - .8, wq)); fi[i] = x;
      if(x < .02 || v[i] <= A.flutua(tipo, gasto, x)) continue;
      algum = true;
      /* na curva: até a velocidade em que o pneu ainda segura o que ela pede, com uma folga */
      while(v[i] > 12 && v[i] * v[i] * Math.abs(k[i]) > G * (mu + aero * v[i] * v[i]) * A.roda(x, v[i], tipo, gasto).g * .92) v[i] -= .5;
    }
    if(algum) for(let p = 0; p < 2; p++) for(let i = n - 1; i >= 0; i--){
      const j = (i + 1) % n, u = v[j], uso = Math.min(1, u * u * Math.abs(k[j]) / (G * (mu + aero * u * u)));
      const ag = A.roda(fi[i], u, tipo, gasto).g, freia = Math.max(.8, G * (b0 + aero * 1.1 * u * u) * .97 * ag * (1 - Math.pow(uso, 1.5) * NA_CURVA)), l = Math.sqrt(u * u + 2 * freia * ds[i]);
      if(v[i] > l) v[i] = l;
    }
    const r = algum ? v : base; if(m.size > 40) m.clear(); m.set(chave, r); return r;
  }

  const semAsa = P => !!P.fis && P.fis.aero < 5e-5;
  /* vem aí, nos próximos 2,5 s, uma curva que já pede quase todo o pneu? Por fora dela não se passa ninguém */
  function curvaRapida(c, P, v){
    const m = Math.ceil(v * 2.5 / P.ds), cap = C2D.G * (c.sp.mu + c.sp.banco);
    for(let q = 0; q <= m; q += 2){ const i = (c.i + q) % P.n, u = Math.min(v, P.seco.v[i]); if(u > 34 && u * u * Math.abs(P.k[i]) > cap * .7) return true; }
    return false;
  }

  /* o carro logo à frente, na mesma faixa, manda no freio mesmo quando há outro mais perto, passando ao lado */
  function naMinhaFaixa(out, na, frente, c){
    if(!na || (frente && frente.o === na.o)) return out;
    const v = c.v, vO = Math.max(na.o.v * .7, na.o.v + Math.min(0, na.o.ax || 0) * .2), fecha = v - vO;
    if(fecha <= 0) return out;
    const g = na.g - (2 + v * .08 + fecha * .3), pede = x => (v * v - x.v * x.v) / (2 * Math.max(.6, x.g));
    if(!out.segue || out.segue.v >= v || pede({ g, v: vO }) > pede(out.segue)) out.segue = { g, v: vO };
    return out;
  }

  /* com que rapidez (m/s) o carro pode trocar de faixa agora: na curva rápida, ou chegando nela, o pneu já está todo
     em uso; e o movimento começa e acaba aos poucos (mais ainda no carro sem asa, dos anos 50 e 60) */
  function passoLateral(ia, c, P, off, w){
    const v = c.v, sem = semAsa(P), cap = C2D.G * (c.sp.mu * (1 - .2 * w) + c.sp.banco), aero = C2D.G * c.sp.aero, m = Math.ceil(v * 1.3 / P.ds);
    let uso = 0; for(let q = 0; q <= m; q += 2){ const i = (c.i + q) % P.n, u = Math.min(v, P.seco.v[i]); uso = Math.max(uso, u * u * Math.abs(P.linha.k[i]) / (cap + aero * u * u)); }
    uso = Math.min(1, uso);
    const falta = Math.abs(off - ia.off), quer = Math.min(4.5 * (1 - (sem ? .9 : .75) * uso * uso), .4 + Math.sqrt(2 * (sem ? 5 : 9) * falta));
    ia.vOff = Math.min(quer, (ia.vOff || 0) + (sem ? 6 : 12) * C2D.DT);
    return Math.max(.3, ia.vOff);
  }
  /* andando fora do traçado, e o traçado vem para o mesmo lado: junta-se a ele antes que a pista acabe
     (senão chega de lado na beira, sem pneu para endireitar) */
  function cabeNaPista(ia, c, P, j, borda){
    const lado = Math.sign(ia.off), v = Math.max(8, c.v), m = Math.ceil(v * 2.2 / P.ds), vem = semAsa(P) ? 2.5 : 3.5, e = P.linha.e;
    let teto = Infinity; for(let q = 0; q <= m; q += 2) teto = Math.min(teto, Math.max(0, borda - lado * e[(j + q) % P.n]) + vem * q * P.ds / v);
    if(Math.abs(ia.off) > teto) ia.off = lado * Math.max(teto, Math.abs(ia.off) - 4.5 * C2D.DT);
  }

  /* quem não conta no tráfego: o carro fantasma (boxes, abandono). Depois da bandeirada também ninguém mais se toca,
     mas quem chegou continua vendo os outros que chegaram: a fila da volta de desaceleração não entra um no outro */
  const naoConta = (c, o) => o.fantasma && !(o.estado === 'chegou' && c.estado === 'chegou');

  /* de cada ponto da volta: quantos metros até a próxima freada forte, qual é ela, e para que lado a curva vira */
  function freadas(P){
    if(P._iaFreadas) return P._iaFreadas;
    const n = P.n, zs = P.zonas || [], ate = new Float32Array(n).fill(1e6), qual = new Int16Array(n).fill(-1), em = new Map(zs.map((z, k) => [((z.i % n) + n) % n, k]));
    let k = -1, d = 0;
    for(let q = 2 * n - 1; q >= 0; q--){ const i = q % n; if(em.has(i)){ k = em.get(i); d = 0; } else d += P.ds; if(k >= 0){ ate[i] = d; qual[i] = k; } }
    const dentro = zs.map(z => { for(let q = 0; q * P.ds < 400; q++){ const x = P.k[(((z.i + q) % n) + n) % n]; if(Math.abs(x) > 1 / 220) return x > 0 ? 1 : -1; } return 1; });
    return P._iaFreadas = { ate, qual, dentro };
  }
  /* o atrevimento de agora, de 0 a 1: o jeito do piloto, menos na chuva e com o carro avariado, e mais
     conforme ele perde a paciência atrás de alguém mais lento */
  const ousadia = (ia, c, amb) => lim(ia.agr * (1 - .35 * ((amb && amb.w) || 0)) * (folego(c) < .95 ? .5 : 1) + Math.min(.3, (ia.preso || 0) / 40), 0, 1);

  /* o lado por onde se quer passar o carro o já tem dono? (alguém ali do lado, ou chegando embalado por trás) */
  function corredorOcupado(c, o, lado, lista, P){
    const alvo = o.d + lado * ((o.sp.larg + c.sp.larg) / 2 + .9), L = P.L;
    for(const x of lista){
      if(x === c || x === o || naoConta(c, x) || Math.abs(x.d - alvo) > (x.sp.larg + c.sp.larg) / 2 + .5) continue;
      const dsp = ((x.sTot - c.sTot) % L + L * 1.5) % L - L / 2, comp = (x.sp.comp + c.sp.comp) / 2;
      if(dsp > -comp - 2 - Math.max(0, x.v - c.v) * 1.5 && dsp < comp + 3 + Math.max(0, c.v - x.v) * 1.5) return true;
    }
    return false;
  }

  /* saindo do zero ou bem devagar, com alguém parado à frente (não largou, rodou, bateu na primeira curva): contorna.
     Escolhe cedo o lado com pista livre e, se já está em cima dele, espera com espaço para virar. Antes só quem
     vinha acima de 43 km/h sabia desviar, e na largada a fila inteira parava atrás de um carro parado. */
  function contorna(ia, c, P, o, g, lista, out){
    const L = P.L, meia = P.meia, wc = c.sp.larg, meioC = (o.sp.comp + c.sp.comp) / 2;
    const livre = l => {
      const alvo = o.d + l * ((o.sp.larg + wc) / 2 + .8);
      if(Math.abs(alvo) > meia - wc / 2 - .1) return -1;
      let nota = 10 - Math.abs(alvo - c.d) * 1.2 + (ia.lado === l && ia.t <= ia.ladoAte ? 3 : 0);
      for(const x of lista){
        if(x === c || x === o || naoConta(c, x)) continue;
        const dsp = ((x.sTot - c.sTot) % L + L * 1.5) % L - L / 2, comp = (x.sp.comp + c.sp.comp) / 2;
        if(dsp < -comp - 1 || dsp > g + meioC + comp + 6 || Math.abs(x.d - alvo) > (x.sp.larg + wc) / 2 + .15) continue;
        nota -= x.v > c.v + 1 ? 2 : x.v > 3 ? 4 : 9; /* quem anda sai da frente; outro parado ali fecha o caminho */
      }
      return nota;
    };
    const e = livre(1), d = livre(-1); if(Math.max(e, d) <= 0) return false;
    const lado = e >= d ? 1 : -1; ia.lado = lado; ia.ladoAte = ia.t + 1.2;
    out.lado = o.d + lado * ((o.sp.larg + wc) / 2 + .8); out.desvia = true;
    const falta = (o.sp.larg + wc) / 2 + .3 - (c.d - o.d) * lado;
    if(falta > 0){ out.vMax = Math.min(out.vMax, Math.max(1.6, 2 + (g - 1.2) * .9)); if(g < .9) out.segue = { g, v: 0 }; }
    else out.vMax = Math.min(out.vMax, 16);
    return true;
  }

  /* quanto anda um carro avariado em relação ao inteiro: um raspão na asa custa pouco;
     sem a asa ou com a suspensão torta, muito. É o que o piloto alivia para não perder o carro */
  function folego(c){
    const dm = c.dm; if(!dm) return 1;
    const a = Math.min(dm.aF, dm.aR, dm.muF, dm.muR, dm.freioF, dm.freioR);
    return a < .98 ? .988 - (.98 - a) * .6 : 1;
  }

  C2D.IA = {
    perfil: perfilIA,
    comAgua,
    folego,
    freadas,
    /* o jeito de cada piloto, o mesmo na carreira inteira: agr é o quanto ele arrisca, cuidado é a distância que guarda */
    jeito(id){
      const h = C2D.semente('jeito:' + id), a = (h % 1000) / 1000, b = (Math.floor(h / 1000) % 1000) / 1000;
      return { agr: .15 + .75 * a, cuidado: lim(.75 - .5 * a + .3 * (b - .5), .1, .9) };
    },
    /* opc: { ritmo (fração do limite, 0.9..1), erroFreio (m), ruido (m), semente } */
    criar(opc){
      opc = opc || {};
      return { ritmo: opc.ritmo != null ? opc.ritmo : 1, erroFreio: opc.erroFreio || 0, erroBase: opc.erroFreio || 0, ruido: opc.ruido || 0,
               erros: opc.erros || 0, agr: opc.agr != null ? opc.agr : .5, cuidado: opc.cuidado != null ? opc.cuidado : .5,
               rnd: C2D.rng(opc.semente || 1), desvio: 0, desvioAlvo: 0, troca: 0, alvoD: null,
               lado: 0, ladoAte: 0, voltaVista: -1, errarEm: null, errandoAte: 0, t: 0 };
    },

    /* ── o tráfego: quem está à frente, ao lado e atrás ──
       Devolve { lado: deslocamento lateral pedido ou null, vMax: teto de velocidade,
       freiaPara: { gap, v } do carro à frente que não dá para passar } */
    trafego(ia, c, P, amb, rumo){
      const out = { lado: null, vMax: Infinity, segue: null, min: null, max: null };
      const lista = amb && amb.carros; if(!lista) return out;
      const L = P.L, v = c.v, meia = P.meia, wc = c.sp.larg;
      /* o corredor por onde o carro vai passar: de onde está até onde quer ir */
      const dIr = rumo != null ? rumo : c.d, cLo = Math.min(c.d, dIr), cHi = Math.max(c.d, dIr);
      let frente = null, gF = Infinity, naFaixa = null, gN = Infinity, tras = null, gT = Infinity;
      /* quanto o carro anda de lado, em m/s (positivo: para a esquerda) */
      const lateral = k => { const a = C2D.ang(k.psi - P.hd[k.i]); return k.vx * Math.sin(a) + k.vy * Math.cos(a); }, vLat = lateral(c);
      for(const o of lista){
        if(o === c || naoConta(c, o)) continue;
        const ds = o.sTot - c.sTot;
        const dsp = ((ds % L) + L * 1.5) % L - L / 2;           /* distância na pista, de -L/2 a L/2 */
        const voltas = Math.round((ds - dsp) / L);               /* voltas de diferença na corrida */
        const dd = o.d - c.d, folgaLat = (o.sp.larg + wc) / 2;
        const meioComp = (o.sp.comp + c.sp.comp) / 2;
        /* ao lado: não fecha a porta, deixa um carro de espaço */
        /* (indo de lado na direção dele, para antes: o carro não muda de rumo na hora) */
        const indo = Math.abs(dsp) < 50 ? lim(vLat * Math.sign(dd), 0, 5) : 0;
        if(Math.abs(dsp) < meioComp + 2.5 && Math.abs(dd) < folgaLat + 2 + indo * .5){
          if(dd > 0) out.max = Math.min(out.max == null ? Infinity : out.max, o.d - folgaLat - .8 - indo * .3);
          else out.min = Math.max(out.min == null ? -Infinity : out.min, o.d + folgaLat + .8 + indo * .3);
        }
        /* à frente, no caminho (no corredor entre onde está e para onde vai) */
        /* (quem está bem mais lento conta com mais margem; e a vista alcança mais longe quanto mais rápido) */
        const mg = o.v < v * .6 ? 1.1 : .4;
        const noCaminho = o.d + folgaLat + mg > cLo && o.d - folgaLat - mg < cHi;
        if(dsp > 0 && dsp < Math.max(70, v * 2.4) && noCaminho){
          const g = dsp - meioComp;
          if(g < gF){ gF = g; frente = { o, g, voltas }; }
          if(Math.abs(dd) < folgaLat + .25 && dsp > meioComp * .7 && g < gN){ gN = g; naFaixa = { o, g }; }
        }
        /* o rival logo atrás, brigando pela posição */
        if(dsp < -meioComp * .8 && voltas === 0 && -dsp - meioComp < gT){ gT = -dsp - meioComp; tras = o; }
        /* atrás e mais rápido: o retrovisor. Não muda de faixa na frente de quem vem embalado
           (só segura onde está; quem vem atrás é que escolhe o lado) */
        if(dsp < -meioComp * .6 && dsp > -50){
          const fecha = o.v - v, tem = (-dsp - meioComp) / Math.max(.5, fecha);
          if(fecha > .8 && tem < 1.7 && Math.abs(dd) > .5 && Math.abs(dd) < folgaLat + 3.4 + indo * .6){
            if(dd > 0) out.max = Math.min(out.max == null ? Infinity : out.max, Math.max(c.d, o.d - folgaLat - .5) - indo * .3);
            else out.min = Math.max(out.min == null ? -Infinity : out.min, Math.min(c.d, o.d + folgaLat + .5) + indo * .3);
          }
        }
        /* lento na pista (voltando de uma escapada, avariado) com gente embalada atrás: segura a linha */
        if(dsp < 0 && dsp > -110 && o.v > v + 8 && v < P.seco.v[c.i] * .62) out.segura = true;
        /* fora da pista e alguém chegando por ela: não entra na frente dele */
        if(Math.abs(c.d) > meia + .3 && Math.abs(o.d) < meia + 1 && dsp < meioComp + 1.5 && dsp > -160 && -dsp < Math.max(0, o.v - v) * 3 + meioComp + 6) out.espera = true;
        /* bandeira amarela: carro rodado ou quase parado na pista lá na frente; alivia antes de chegar */
        if(dsp > 0 && dsp < 180 && !(c.voltas === 0 && c.sTot < 600) && Math.abs(o.d) < meia + 1.2){
          const relP = Math.abs(C2D.ang(o.psi - P.hd[o.i]));
          if(relP > .6 || (o.v < P.seco.v[o.i] * .45 && o.v < v * .7)) out.perigo = Math.min(out.perigo == null ? Infinity : out.perigo, dsp);
        }
        /* atrás, uma volta na frente: bandeira azul, sai da linha */
        if(dsp < 0 && dsp > -40 && voltas >= 1 && o.v > v - 2) out.azul = o;
      }
      if(out.azul){
        const lin = P.linha.e[c.i];
        out.lado = -Math.sign(lin || 1) * (meia - wc / 2 - .4);
        out.vMax = v * .985;
      }
      ia.t += C2D.DT;
      const ous = ousadia(ia, c, amb), Z = freadas(P), zq = Z.qual[c.i], dz = Z.ate[c.i], chave = zq + 1000 * c.voltas;
      const vale = !ia.livre && !amb.semPassar && !c.box && c.estado === 'pista' && (c.teto == null || c.teto > 1e6) && zq >= 0 && out.perigo == null && !out.azul && !out.segura && c.sTot > 380;
      /* a defesa: com um rival colado na reta, o piloto pode fechar a porta por dentro antes da freada. Uma vez
         por reta, e só se ninguém já pôs o carro do lado; sai mais devagar da curva, e aí vem o troco */
      if(vale && tras && !ia.lado && ia.defZ !== chave && v > 25 && dz < lim(v * 3.4, 70, 280) && dz > v * 1.1 && gT < v * (.2 + .3 * ous) && gT > 1.5 && tras.v > v - 1.5){
        ia.defZ = chave;
        if(ia.rnd() < .12 + .6 * ous){ ia.defLado = Z.dentro[zq]; ia.defAte = ia.t + dz / v + .5; }
      }
      if(vale && ia.t < (ia.defAte || 0) && !ia.lado) out.lado = ia.defLado * (meia - wc / 2 - .4) * .62;
      /* quem está lento não muda de faixa: fica previsível, e quem vem rápido escolhe o lado */
      if(out.segura && out.perigo == null){ out.lado = c.d; out.vMax = Math.min(out.vMax, Infinity); }
      if(out.perigo != null){
        const ref = P.seco.v[c.i] * ia.ritmo;
        out.vMax = Math.min(out.vMax, ref * (.7 + .3 * lim((out.perigo - 45) / 135, 0, 1)));
      }
      if(frente){
        const o = frente.o, g = frente.g;
        const lapeado = frente.voltas <= -1;
        /* carro rodado ou muito lento à frente: desvia já para o lado com mais espaço e freia */
        const relO = Math.abs(C2D.ang(o.psi - P.hd[o.i]));
        if(g < Math.max(30, v * 1.8) && (relO > .6 || o.v < v * .55) && v > 12){
          /* (onde ele vai estar quando chegarmos: quem está voltando para a linha continua indo para lá) */
          const tCheg = lim(g / Math.max(3, v - o.v), 0, 2.5), vLat = o.v * Math.sin(C2D.ang(o.psi - P.hd[o.i]));
          const dO = lim(o.d + (relO < 1.2 ? vLat * tCheg : 0), -meia, meia);
          const espE = meia - (dO + o.sp.larg / 2 + .3), espD = (dO - o.sp.larg / 2 - .3) + meia;
          const lado = espE > espD ? 1 : -1;
          out.lado = dO + lado * (o.sp.larg / 2 + wc / 2 + .9 + Math.min(2.5, relO * 1.2)); out.desvia = true;
          ia.lado = lado; ia.ladoAte = ia.t + 1.5;
          out.segue = { g: g - 4, v: Math.max(0, o.v) };
          return naMinhaFaixa(out, naFaixa, frente, c);
        }
        const quero = (P.seco.v[c.i] * ia.ritmo / (c.k || 1));
        if(o.v < 3 && v <= 12 && g < 24 && !amb.semPassar && !c.box && c.estado !== 'chegou' && (c.teto == null || c.teto > 1e6) && o.sTot > c.sTot && contorna(ia, c, P, o, g, lista, out)) return out;
        const maisRapido = quero > o.v + .6 || v > o.v + 1.5 || lapeado;
        /* preso atrás de alguém mais lento: a paciência vai acabando */
        ia.preso = lim((ia.preso || 0) + (g < v * .9 && maisRapido ? 1 : -2) * C2D.DT, 0, 20);
        /* começar a ultrapassagem: com vantagem clara (embalado no vácuo, o outro bem mais lento ou uma volta
           atrás), na reta ou chegando na freada; no meio da curva ninguém se atira por dentro */
        const reta = Math.abs(P.k[c.i]) < 1 / 260, fo = folego(o), vantagem = lapeado || v > o.v + 2.2 - 1.5 * ous || o.v < quero * (.86 + .05 * ous) || (fo < .95 && folego(c) > fo + .03); /* (carro avariado à frente: ninguém fica atrás dele) */
        if(maisRapido && vantagem && reta && !amb.semPassar && c.estado !== 'chegou' && g < 28 && (ia.lado === 0 || ia.t > ia.ladoAte)){
          let curva = 0; for(let q = 0; q < 30; q++) curva += P.linha.k[(c.i + q * 2) % P.n];
          const espE = meia - (o.d + o.sp.larg / 2), espD = (o.d - o.sp.larg / 2) + meia, preciso = wc + 1.1;
          const dentro = curva > 0 ? 1 : -1, ocupado = l => corredorOcupado(c, o, l, lista, P);
          let lado = 0;
          if((dentro > 0 ? espE : espD) >= preciso && !ocupado(dentro)) lado = dentro;
          else { const l = espE > espD ? 1 : -1; if(Math.max(espE, espD) >= preciso && !ocupado(l) && !(semAsa(P) && curvaRapida(c, P, v))) lado = l; }
          if(lado){ ia.lado = lado; ia.ladoAte = ia.t + 2.5 + ia.rnd() * 1.5; }
        }
        /* o mergulho: colado na chegada da freada, põe o carro por dentro e freia mais tarde. Com a porta fechada, o
           atrevido tenta por fora. Decide uma vez por freada, e nem sempre vai */
        if(vale && !ia.lado && c.voltas + 1 > 0 && ia.merZ !== chave && v > 22 && dz < lim(v * 1.9, 45, 150) && dz > 8 && g < 3.5 + v * (.05 + .1 * ous) && v > o.v - 1.2 && (quero > o.v - .4 || ous > .55)){
          ia.merZ = chave;
          if(ia.rnd() < .15 + .75 * ous){
            const dn = Z.dentro[zq], cabe = l => meia - l * o.d - o.sp.larg / 2 >= wc + .9 && !corredorOcupado(c, o, l, lista, P);
            const l = cabe(dn) ? dn : ous > .45 && cabe(-dn) && !curvaRapida(c, P, v) ? -dn : 0;
            if(l){ ia.lado = l; ia.ladoAte = ia.t + 2.6 + 1.6 * ous; ia.tardeAte = ia.t + dz / v + 1.6; ia.tarde = .03 + .06 * ous; ia.botes = (ia.botes || 0) + 1; }
          }
        }
        /* já emparelhado quando a freada chega: quem tem coragem freia por último */
        else if(vale && ia.lado && ia.merZ !== chave && dz < v * 1.1 && dz > 8 && g < 6){ ia.merZ = chave; if(ia.rnd() < .2 + .7 * ous){ ia.tardeAte = ia.t + dz / v + 1.4; ia.tarde = .02 + .06 * ous; ia.botes = (ia.botes || 0) + 1; } }
        const dLat = c.d - o.d, folga = (o.sp.larg + wc) / 2;
        /* emparelhado, ninguém desiste no meio da curva só porque o tempo da manobra acabou */
        if(ia.lado && g < 1 && dLat * ia.lado > folga && ia.ladoAte - ia.t < .3 && v > o.v - 2.5) ia.ladoAte = ia.t + .3;
        if(ia.lado && ia.t <= ia.ladoAte && (maisRapido || g < 4)) out.lado = o.d + ia.lado * (o.sp.larg / 2 + wc / 2 + .9);
        else ia.lado = 0;
        /* enquanto a traseira dele estiver no caminho, não encosta: freia para ele */
        /* no vácuo quem vem atrás chega mais depressa: a distância de seguir cresce com a aproximação */
        const fecha = Math.max(0, v - o.v);
        /* atrás do safety car a fila anda mais espaçada (ninguém quer bater na relargada) */
        const sc = c.teto != null && c.teto < 1e6;
        /* na primeira volta o pelotão anda junto e todo mundo deixa mais espaço */
        const largada = c.voltas === 0 ? 1.35 : 1;
        const gapMin = (2.5 + v * (.11 + .09 * ia.cuidado) * (ia.lado ? .6 : 1)) * largada + fecha * .42 + (sc ? 7 + v * .2 : 0);
        /* a velocidade dele daqui a pouco: se ele está freando, a conta já leva a freada */
        /* (pouco: exagerar aqui vira sanfona no pelotão, e o último da fila acaba parando na pista) */
        const vO = Math.max(o.v * .7, o.v + Math.min(0, o.ax || 0) * .2);
        /* já está do lado (o carro inteiro fora da traseira dele): não freia mais por causa dele, só por quem estiver
           na faixa nova. Antes quem saía para passar continuava seguindo o da frente e voltava para trás */
        const doLado = !sc && !amb.semPassar && c.estado === 'pista' && Math.abs(dLat) > folga + .2 && (g < .5 || (ia.lado && dLat * ia.lado > 0));
        if(!doLado){
          out.segue = { g: g - gapMin, v: vO };
          if(g < gapMin) out.vMax = Math.min(out.vMax, Math.max(0, vO - (gapMin - g) * .6));
          /* colado na reta e sem espaço ainda: mostra o bico, ora de um lado, ora do outro */
          if(vale && out.lado == null && reta && ia.preso > 1.5 && g < v * .45 && v > 30 && dz > v * 1.2) out.olha = (Math.floor(ia.t / 2.8) % 2 ? 1 : -1) * (.4 + .9 * ous);
        }
      } else { if(ia.t > ia.ladoAte) ia.lado = 0; ia.preso = Math.max(0, (ia.preso || 0) - 2 * C2D.DT); }
      return naMinhaFaixa(out, naFaixa, frente, c);
    },

    /* os erros: a cada volta, uma chance de errar a freada de uma curva (passar do ponto) */
    errar(ia, c, P){
      if(c.voltas !== ia.voltaVista){
        ia.voltaVista = c.voltas;
        if(ia.erros > 0 && P.zonas && P.zonas.length && ia.rnd() < ia.erros){
          const z = P.zonas[Math.floor(ia.rnd() * P.zonas.length)];
          ia.errarEm = (z.i * P.g.ds) % P.L;
        } else ia.errarEm = null;
      }
      if(ia.errarEm != null){
        const ate = ((ia.errarEm - c.s) % P.L + P.L) % P.L;
        if(ate < 140 && ate > 60){ ia.errandoAte = ia.t + 3.5; ia.errarEm = null; ia.errou = (ia.errou || 0) + 1; }
      }
      /* o erro passa do ponto (alarga a curva, às vezes escapa), mas raramente acaba no muro */
      ia.erroFreio = ia.t < ia.errandoAte ? ia.erroBase + .2 : ia.erroBase;
    },

    /* devolve o comando deste passo para o carro c */
    comandar(ia, c, P, amb){
      const L = P.linha, n = P.n, v = c.v, sp = c.sp;
      const w = (amb && amb.w) || 0;
      /* o desvio da linha: um pouco de ruído, que muda devagar */
      if(ia.ruido > 0){
        ia.troca -= C2D.DT;
        if(ia.troca <= 0){ ia.troca = 1.5 + ia.rnd() * 2.5; ia.desvioAlvo = (ia.rnd() * 2 - 1) * ia.ruido; }
        ia.desvio += (ia.desvioAlvo - ia.desvio) * C2D.DT * .8;
      }
      C2D.IA.errar(ia, c, P);
      /* ── volante: o ponto à frente na linha ── */
      const Ld = (ia.Ld0 != null ? ia.Ld0 : 5) + (ia.LdK != null ? ia.LdK : .3) * v;
      const ia0 = c.i, passos = Math.max(1, Math.round(Ld / P.ds));
      const j = (ia0 + passos) % n;
      let alvoLado = L.e[j] + ia.desvio;
      /* na largada cada um segura a sua faixa e só depois procura a trajetória */
      if(c.voltas === 0 && c.dLargada != null && c.sTot < 380){
        const f = lim((c.sTot + 60) / 440, 0, 1);
        alvoLado = C2D.mix(c.dLargada, alvoLado, f * f);
      }
      if(ia.alvoD != null) alvoLado = ia.alvoD;
      const tr = C2D.IA.trafego(ia, c, P, amb, alvoLado), borda = P.meia - sp.larg / 2 - .25;
      if(tr.lado != null) alvoLado = tr.lado; else if(tr.olha) alvoLado = lim(alvoLado + tr.olha, -borda, borda);
      /* muda de faixa como gente: no máximo uns 4,5 m/s de lado (um desvio brusco a 250 km/h é batida certa) */
      if(!ia.livre){
        const off = alvoLado - L.e[j], passo = (!tr.desvia ? passoLateral(ia, c, P, off, w) : 4.5) * C2D.DT;
        /* (só arrancando, devagar, o alvo pode pular: a 180 km/h um pulo desses fazia rodar os carros dos anos 50 e 60) */
        if(ia.off == null || c.voltas === 0 && c.sTot < 380 && v < 16) ia.off = off;
        ia.off += lim(off - ia.off, -passo, passo);
        if(!tr.desvia && v > 20) cabeNaPista(ia, c, P, j, borda);
        alvoLado = L.e[j] + ia.off;
      }
      /* voltando de uma escapada com gente chegando: corre por fora, ao lado da pista, e só entra quando der */
      const foraD = Math.abs(c.d) - P.meia, escape = c.d > 0 ? P.escE[ia0] : P.escD[ia0];
      if(foraD < -.5) ia.espera = 0;
      const espera = !ia.livre && tr.espera && foraD > .3 && escape > 3.4 && c.piso !== 3 && v > 6 && (ia.espera = (ia.espera || 0) + C2D.DT) < 8;
      if(espera){ tr.max = tr.min = null; alvoLado = Math.sign(c.d) * (P.meia + Math.min(2.4, escape - 1.6)); ia.off = Math.sign(c.d) * borda - L.e[j]; }
      const livre0 = alvoLado;
      if(tr.max != null) alvoLado = Math.min(alvoLado, tr.max);
      if(tr.min != null) alvoLado = Math.max(alvoLado, tr.min);
      /* (sem asa, o desvio acompanha onde o carro ao lado o segurou: quando ele some, volta para a linha aos poucos, sem guinada) */
      if(!ia.livre && alvoLado !== livre0 && semAsa(P)) ia.off = alvoLado - L.e[j];
      /* fora da trajetória ideal a curva dá menos: um pouco mais de calma */
      const foraLinha = Math.abs(alvoLado - L.e[j]);
      /* fora do traçado, encosta na beira da pista aos poucos: chegando de lado o carro passa direto para a grama */
      if(!ia.livre && !espera && v > 25){ const m = Math.min(2.5, foraLinha * .6), a = Math.abs(alvoLado); if(m > .1 && a > borda - m) alvoLado = Math.sign(alvoLado) * (borda - m * Math.exp(-(a - borda + m) / m)); }
      /* (na pit lane o carro vai aonde o box manda, fora da largura da pista) */
      if(!ia.livre && !espera) alvoLado = lim(alvoLado, -borda, borda);
      const tx = P.x[j] + P.nx[j] * alvoLado, ty = P.y[j] + P.ny[j] * alvoLado;
      const dx = tx - c.x, dy = ty - c.y;
      const cs = Math.cos(c.psi), sn = Math.sin(c.psi);
      const lx = dx * cs + dy * sn, ly = -dx * sn + dy * cs;
      const d2 = Math.max(4, lx * lx + ly * ly);
      const kap = 2 * ly / d2;
      /* a curvatura pedida vira esterço, com amortecimento do giro (sem zigue-zague) */
      let delta = Math.atan(sp.L * kap) + .06 * (kap * v - c.r);
      /* traseira escorregando: contra-esterça, as rodas da frente para onde o carro vai */
      const solta = Math.abs(c.ar) / (sp.apR || sp.ap);
      const vai = Math.atan2(c.vy + sp.a * c.r, Math.max(1, c.vx));
      if(solta > 1.05 && v > 4) delta = C2D.mix(delta, vai, Math.min(.85, (solta - 1.05) * .9));
      /* e não vira além do que o pneu da frente segura: passar do pico só arrasta */
      if(v > 5) delta = lim(delta, vai - sp.ap * (ia.pico || 1.05), vai + sp.ap * (ia.pico || 1.05));
      const dmax = C2D.Carro.dmax(c, v, 1 - .2 * w);
      const steer = lim(delta / Math.max(.01, dmax), -1, 1);

      /* ── pedais ──
         Acelera até a velocidade possível aqui; freia quando a desaceleração necessária
         para chegar à velocidade possível mais adiante encosta na que o carro tem.
         O erro no ponto de freada (dificuldade) é um engano nessa conta. */
      const prof = comAgua(P, perfilIA(P, w > .3), c, w);
      /* carro avariado (asa quebrada, suspensão torta, freio ruim): o piloto alivia e leva o carro até o box */
      const dm = c.dm, avaria = dm ? Math.min(dm.aF, dm.aR, dm.muF, dm.muR, dm.freioF, dm.freioR) : 1;
      const kk = ia.ritmo / (c.k || 1) * (1 - Math.min(.06, foraLinha * .012)) * (c.potencia != null && c.potencia < 1 ? .5 : 1) * folego(c);
      const lead = Math.max(1, Math.round(v * .05 / P.ds));
      const vAqui = Math.min(prof[(ia0 + lead) % n] * kk * Math.sqrt(c.aderPneu || 1), tr.vMax, c.teto || Infinity, ia.vBox || Infinity);
      const capFreio = C2D.G * (sp.b0 * (1 - .18 * w) + 1.1 * sp.aero * v * v) * .9 * (1 + (ia.erroFreio || 0) + (ia.t < (ia.tardeAte || 0) ? ia.tarde : 0)) * (avaria < .98 ? .6 + .4 * avaria : 1) * (c.aqua ? C2D.Agua.roda(c.agua, v, C2D.Agua.pneu(c, P, w), c.pneu ? c.pneu.gasto : 0).g : 1);
      let pede = 0;
      const espremido = !ia.livre && Math.abs(ia.off || 0) > 1, capLat = C2D.G * (sp.mu * (1 - .2 * w) + sp.banco) * .94 * (c.aderPneu || 1), aeroG = C2D.G * sp.aero * .94;
      const alcance = Math.min(n - 1, Math.ceil((v * v / (2 * Math.max(5, capFreio * .6)) + 10) / P.ds));
      for(let q = 1; q <= alcance; q++){
        let vp = prof[(ia0 + q) % n] * kk * Math.sqrt(c.aderPneu || 1);
        /* espremido na beira, faz a curva da pista, e não a do traçado, que é mais aberta */
        if(espremido && Math.abs(L.e[(ia0 + q) % n] + ia.off) > borda) vp = Math.min(vp, Math.sqrt(capLat / Math.max(1e-5, Math.abs(P.k[(ia0 + q) % n]) - aeroG)) * ia.ritmo);
        if(vp >= v) continue;
        const a = (v * v - vp * vp) / (2 * Math.max(.5, q * P.ds - v * .03));
        if(a > pede) pede = a;
      }
      /* o carro à frente que não dá para passar também é um ponto de freada */
      if(tr.segue && tr.segue.v < v){
        const a = (v * v - tr.segue.v * tr.segue.v) / (2 * Math.max(.6, tr.segue.g));
        if(a > pede) pede = a;
      }
      let acel = 0, freio = 0;
      if(pede > capFreio * .93) freio = lim((pede / capFreio - .93) * 6 + .55, 0, 1);
      else if(v > vAqui * 1.004 + .15) freio = lim((v - vAqui) * .35, 0, 1);
      else if(v < vAqui - .3) acel = lim(.6 + (vAqui - v) * .4, 0, 1);
      else acel = .4;
      /* freada e curva dividem o pneu: virando muito, freia menos (como faz um piloto) */
      if(freio > 0){
        const latCap = C2D.G * (sp.mu * (1 - .2 * w) + sp.banco + sp.aero * v * v);
        const uso = Math.min(.95, Math.abs(c.ay) / Math.max(1, latCap));
        /* na curva rápida e aberta, com o carro sem asa dos anos 50 e 60, a freada forte faz a traseira passar: pé mais leve */
        const aberta = v > 46 && semAsa(P) && P.tipo !== 'street' && Math.abs(P.linha.k[ia0]) < 1 / 300;
        freio = Math.min(freio, aberta ? Math.max(.12, 1 - Math.pow(uso, 1.5) * 1.2) : Math.sqrt(1 - uso * uso));
        /* a traseira começando a escapar na freada: solta o pedal antes que o carro rode */
        if(solta > .75) freio *= lim(1.75 - solta, .2, 1);
      }
      /* escorregando de traseira: alivia o pé */
      if(solta > 1.1) acel *= .5;
      /* saindo de frente (o volante já no limite do pneu): tira o pé, o peso vai para a frente */
      if(v > 5 && Math.abs(c.af) >= sp.ap * .98 && freio === 0) acel = Math.min(acel, Math.abs(c.af) > sp.ap * 1.2 ? 0 : .15);
      /* (livre: quem manda no pé é a pista, e não o carro da frente; é quando o vácuo pode empurrar.
         freando: está numa freada de verdade, mesmo aliviando o pedal para virar) */
      return { steer, acel, freio, livre: v < tr.vMax - .3, freando: pede > capFreio * .8 };
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
