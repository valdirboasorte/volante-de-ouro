/* Corrida 2D e 3D: o replay dos momentos.

   Enquanto a corrida anda, um gravador guarda os últimos segundos de todos os carros (20 quadros por
   segundo). Quando acontece algo que vale rever (o seu carro passa ou é passado, alguém bate, a
   liderança troca), esses segundos viram um clipe, com o que veio antes e o que vem depois. O resto
   é jogado fora: a memória não cresce com o tamanho da corrida.

   O mesmo gravador serve à corrida que você pilota (tela2d.js) e à que o chefe assiste
   (assistir2d.js, corrida-viva.js). O replay desenha na mesma pista, com a câmera no carro do
   momento, e no fim devolve cada carro ao estado exato em que estava: ver um replay não muda nada
   da corrida. Nada daqui sorteia nem decide nada. */
(function(raiz){
  const C2D = raiz.C2D;
  const { lim, ang } = C2D;
  const PASSO = .05, ANTES = 7, DEPOIS = 6, ANEL = 16, MAX = 32, CONFIRMA = 2;

  /* o que cada carro tem em cada quadro */
  const NUM = ['x', 'y', 'psi', 'vx', 'vy', 'r', 'v', 's', 'd', 'sTot', 'delta', 'acel', 'freio', 'ax', 'ay', 'marcha', 'rpm', 'dano', 'aqua', 'agua', 'deslize', 'batida'];
  const K = NUM.length + 1, R = 5 /* o que muda raramente: máscara, marcas, soma da saúde, peças, furo */, N = {}; NUM.forEach((k, q) => N[k] = q);
  /* tudo o que o replay escreve num carro (e na sessão), para devolver depois */
  const DO_CARRO = NUM.concat(['i', 'px', 'py', 'ppsi', 'travF', 'patinaR', 'recolhido', 'fogo', 'estado', 're', 'naPit', 'piso', 'pisoF', 'pisoR', 'mascara', 'marcasDano', 'partes', 'furo', 'box']);
  const DA_SESSAO = ['t', 'sc', 'vsc', 'detritos', 'estado', 'luzes', 'bandeira', 'lider'];
  const guarda = (o, ks) => ks.map(k => k in o ? [k, o[k]] : [k]);
  const devolve = (o, g) => g.forEach(q => { if(q.length > 1) o[q[0]] = q[1]; else delete o[q[0]]; });

  const Replay = C2D.Replay = {
    PASSO, ANTES, DEPOIS, NUM,

    /* ── gravar ── */
    /* opc.assistir: a corrida do chefe ou da TV (os seus carros têm c.meu; a troca de líder também conta) */
    comecar(S, opc){
      S.gravacao = { prox: -1, anel: [], abertos: [], pico: new Float32Array(S.carros.length), pancada: S.carros.map(() => -99), fora: S.carros.map(c => c.estado === 'fora'), fogo: S.carros.map(c => c.fogo || ''),
                     pos: null, pend: [], ult: {}, assistir: !!(opc && opc.assistir), refs: null, fila: [] };
      S.momentos = [];
    },
    meu(S, c){ return S.gravacao.assistir ? !!c.meu : c === S.eu; },

    /* a cada passo da simulação (só lê o estado) */
    gravar(S){
      const G = S.gravacao; if(!G) return;
      for(let k = 0; k < S.carros.length; k++){
        const c = S.carros[k], b = Math.max(c.batida || 0, 0);
        if(b > G.pico[k]) G.pico[k] = b;
        if(b > 6 || (c.toqueT === S.t && c.toqueV > 5)) G.pancada[k] = S.t;
      }
      if(S.t < G.prox - 1e-9) return;
      G.prox = S.t + PASSO;
      Replay.abandonos(S, G);
      Replay.passagens(S, G);
      const q = Replay.quadroDe(S, G); G.anel.push(q); G.pico.fill(0);
      while(G.anel.length && G.anel[0].t < S.t - ANEL) G.anel.shift();
      for(let k = G.abertos.length - 1; k >= 0; k--){
        const m = G.abertos[k]; m.quadros.push(q);
        if(S.t >= m.fim){ m.pronto = true; G.abertos.splice(k, 1); G.fila.push(m); }
      }
    },
    /* bandeira vermelha: os carros mudam de lugar, e nenhum clipe pode atravessar isso */
    cortar(S){ const G = S.gravacao; if(!G) return; G.abertos.splice(0).forEach(m => { m.pronto = true; m.fim = Math.min(m.fim, S.t); G.fila.push(m); }); G.anel.length = 0; G.pos = null; G.pend.length = 0; },
    /* a corrida acabou: fecha os clipes que ainda estavam abertos */
    encerrar(S){ const G = S.gravacao; if(!G) return; G.abertos.splice(0).forEach(m => { m.pronto = true; m.fim = Math.min(m.fim, S.t); }); G.anel.length = 0; },

    quadroDe(S, G){
      const n = S.carros.length, f = new Float32Array(n * K); let refs = G.refs, igual = !!refs;
      for(let k = 0; k < n; k++){
        const c = S.carros[k], o = k * K;
        for(let q = 0; q < NUM.length; q++) f[o + q] = c[NUM[q]] || 0;
        f[o + N.batida] = G.pico[k];
        f[o + K - 1] = (c.travF ? 1 : 0) | (c.patinaR ? 2 : 0) | (c.recolhido ? 4 : 0) | (c.fogo === 'INC' ? 8 : 0) | (c.fogo === 'EXP' ? 16 : 0) | (c.estado === 'fora' ? 32 : c.estado === 'chegou' ? 64 : 0) | (c.box ? 128 : 0) | (c.re ? 256 : 0) | (c.naPit ? 512 : 0)
          | (c.piso & 7) << 10 | (c.pisoF & 7) << 13 | (c.pisoR & 7) << 16;
        /* o estado da lataria só muda numa batida: os quadros seguidos dividem a mesma cópia */
        const nm = c.marcasDano ? c.marcasDano.length : 0; let sh = 0; if(c.partes) for(const q in c.partes) sh += c.partes[q].h;
        if(igual && (refs[k * R] !== (c.mascara || '') || refs[k * R + 1] !== nm || refs[k * R + 2] !== sh || refs[k * R + 4] !== (c.furo || null))) igual = false;
      }
      if(!igual){
        refs = []; S.carros.forEach(c => { let sh = 0, pt = null; if(c.partes){ pt = {}; for(const q in c.partes){ sh += c.partes[q].h; pt[q] = { h: c.partes[q].h, solta: c.partes[q].solta }; } } refs.push(c.mascara || '', c.marcasDano ? c.marcasDano.length : 0, sh, pt, c.furo || null); });
        G.refs = refs;
      }
      let det = null; const l = S.detritos;
      if(l && l.length){ det = { l: l.slice(), f: new Float32Array(l.length * 7) }; l.forEach((p, k) => det.f.set([p.x, p.y, p.z, p.a, p.vx, p.vy, p.t], k * 7)); }
      return { t: S.t, f, refs, det, sc: S.sc || null, vsc: S.vsc || null, lider: S.lider || null };
    },

    /* ── o que vale rever ── */
    abandonos(S, G){
      S.carros.forEach((c, k) => {
        const fora = c.estado === 'fora', fg = c.fogo || '', acendeu = fg !== (G.fogo[k] || ''); G.fogo[k] = fg;
        if(fora !== G.fora[k]){ G.fora[k] = fora;
        /* o momento é o da pancada, e não o de quando o carro parou */
        if(fora && c.foraTipo === 'ACID') Replay.marcar(S, 'batida', c, null, S.t - G.pancada[k] < 9 ? G.pancada[k] : S.t); }
        if(acendeu && fg) Replay.fogo(S, c);
      });
    },
    /* a ordem mudou entre um quadro e outro: quem envolve os seus carros vira candidato, e só vale se a
       posição ficar (a troca de um instante, lado a lado, não conta; box e abandono também não) */
    passagens(S, G){
      const ord = S.ordem; if(!ord || !ord.length || S.estado !== 'pista') return;
      const pos = new Map(ord.map((c, k) => [c, k])), an = G.pos; G.pos = pos;
      const limpo = c => c.estado === 'pista' && !c.box && !c.naPit && !c.recolhido;
      if(an && !S.sc && !S.vsc && S.t - (S.verdeEm || 0) > 5){
        const L = S.P.L, perto = (a, b) => { const q = Math.abs(a.sTot - b.sTot) % L; return Math.min(q, L - q) < 45; };
        for(const eu of S.carros){
          if(!Replay.meu(S, eu) || !limpo(eu)) continue;
          for(const o of S.carros){
            if(o === eu || !limpo(o) || (Replay.meu(S, o) && o.id < eu.id)) continue;
            const antes = an.get(eu) - an.get(o), agora = pos.get(eu) - pos.get(o);
            if(!(antes * agora < 0)) continue;
            /* o troco na mesma hora desfaz a passagem: nenhuma das duas aconteceu de verdade */
            const j = G.pend.findIndex(p => p.eu === eu && (p.a === o || p.b === o)); if(j >= 0){ G.pend.splice(j, 1); continue; }
            if(perto(eu, o)) G.pend.push(agora < 0 ? { a: eu, b: o, eu, t: S.t } : { a: o, b: eu, eu, t: S.t });
          }
        }
        const l0 = G.lider, l1 = ord[0];
        if(G.assistir && l0 && l1 !== l0 && limpo(l0) && limpo(l1) && perto(l0, l1) && !Replay.meu(S, l0) && !Replay.meu(S, l1)) G.pend.push({ a: l1, b: l0, eu: null, t: S.t });
      }
      G.lider = ord[0];
      for(let k = G.pend.length - 1; k >= 0; k--){
        const p = G.pend[k]; if(S.t - p.t < CONFIRMA) continue;
        G.pend.splice(k, 1);
        if(!(pos.get(p.a) < pos.get(p.b)) || p.a.estado === 'fora' || p.b.estado === 'fora') continue;
        Replay.marcar(S, !p.eu ? 'lider' : p.a === p.eu ? 'passou' : 'passado', p.a, p.b, p.t);
      }
    },
    /* abre um clipe: o que já está no anel (antes) e o que ainda vem (depois) */
    marcar(S, tipo, a, b, t){
      const G = S.gravacao; if(!G || !a) return null; t = t == null ? S.t : t;
      const ult = S.momentos[S.momentos.length - 1], foco = tipo === 'passado' ? b : a;
      if(tipo === 'batida'){
        /* a mesma confusão, com mais de um carro: um momento só */
        const j = S.momentos.find(m => m.tipo === 'batida' && Math.abs(m.t - t) < 4 && Math.hypot(m.x - a.x, m.y - a.y) < 140);
        if(j){ if(j.a !== a.id) j.outros.push(a.id); j.fim = Math.max(j.fim, Math.min(j.t + 12, S.t + 4)); return j; }
      } else {
        const ch = a.id + '>' + b.id, v = b.id + '>' + a.id, q = Math.max(G.ult[ch] == null ? -99 : G.ult[ch], G.ult[v] == null ? -99 : G.ult[v]);
        if(t - q < 8) return null; G.ult[ch] = t;
        /* passar três carros de uma vez também é um momento só */
        if(ult && ult.tipo === tipo && ult.foco === foco.id && t - ult.t < 4 && !ult.pronto){ ult.n++; ult.fim = Math.max(ult.fim, t + DEPOIS - 1); return ult; }
      }
      const m = { id: (G.serie = (G.serie || 0) + 1), t, fim: t + DEPOIS, tipo, a: a.id, b: b ? b.id : null, foco: foco.id, n: 1, outros: [], fogo: null, volta: Math.max(1, (foco.voltas || 0) + 1), x: a.x, y: a.y, pronto: false,
                  quadros: G.anel.filter(q => q.t >= t - ANTES) };
      S.momentos.push(m); G.abertos.push(m);
      if(S.momentos.length > MAX){ const peso = q => (q.tipo === 'batida' ? 3 : 1) + (q.fogo ? 3 : 0) + q.t * 1e-5; const l = S.momentos.filter(q => q.pronto).sort((x, y) => peso(x) - peso(y))[0]; if(l) S.momentos.splice(S.momentos.indexOf(l), 1); }
      return m;
    },
    /* o carro pegou fogo ou explodiu: o clipe da batida dele vai até lá */
    fogo(S, c){
      const m = (S.momentos || []).slice().reverse().find(q => q.tipo === 'batida' && (q.a === c.id || q.outros.indexOf(c.id) >= 0));
      if(!m || S.t - m.t > 14) return;
      m.fogo = c.fogo; m.queima = c.id; m.fim = Math.max(m.fim, S.t + 5);
    },

    /* os momentos prontos, do mais novo para o mais velho */
    lista(S){ return (S.momentos || []).filter(m => m.pronto && m.quadros.length > 4).sort((x, y) => y.t - x.t); },
    /* o último momento que ficou pronto e ainda não foi oferecido */
    novidade(S){ const G = S.gravacao; if(!G || !G.fila.length) return null; const m = G.fila.pop(); G.fila.length = 0; return m; },

    /* o texto do momento: [frase com {a} e {b}, a, b] */
    frase(m, S){
      const c = id => S.carros.find(x => x.id === id), nome = id => { const x = c(id); return x ? x.nome || String(x.id) : ''; }, eu = id => !S.gravacao.assistir && S.eu && S.eu.id === id;
      const mais = m.n > 1;
      if(m.tipo === 'passou') return eu(m.a) ? [mais ? 'Você passa {b} e mais {n}' : 'Você passa {b}', '', nome(m.b)] : [mais ? '{a} passa {b} e mais {n}' : '{a} passa {b}', nome(m.a), nome(m.b)];
      if(m.tipo === 'passado') return eu(m.b) ? [mais ? '{a} e mais {n} passam você' : '{a} passa você', nome(m.a), ''] : ['{a} passa {b}', nome(m.a), nome(m.b)];
      if(m.tipo === 'lider') return ['{a} assume a liderança', nome(m.a), ''];
      const q = m.queima || m.a;
      if(m.fogo === 'EXP') return eu(q) ? ['O seu carro explode', '', ''] : ['O carro de {a} explode', nome(q), ''];
      if(m.fogo) return eu(q) ? ['O seu carro pega fogo', '', ''] : ['O carro de {a} pega fogo', nome(q), ''];
      if(m.outros.length) return ['Batida de {a} e mais {n}', nome(m.a), ''];
      return eu(m.a) ? ['A sua batida', '', ''] : ['Batida de {a}', nome(m.a), ''];
    },
    nome(m, S){ const f = Replay.frase(m, S), t = C2D.tr || (x => x); return t(f[0]).replace('{a}', () => f[1]).replace('{b}', () => f[2]).replace('{n}', String(m.tipo === 'batida' ? m.outros.length : m.n - 1)); },

    /* ── reproduzir ── */
    /* o estado de todos os carros no instante t do clipe */
    aplicar(S, m, t, ant){
      const q = m.quadros, P = S.P, L = P.L; let lo = 0, hi = q.length - 1;
      t = lim(t, q[0].t, q[hi].t);
      while(hi - lo > 1){ const x = (lo + hi) >> 1; if(q[x].t <= t) lo = x; else hi = x; }
      const A = q[lo], B = q[hi], T = Math.max(1e-6, B.t - A.t), w = lim((t - A.t) / T, 0, 1), perto = w < .5 ? A : B;
      S.t = t; S.sc = perto.sc; S.vsc = perto.vsc; S.lider = perto.lider; S.estado = 'pista'; S.luzes = 0; S.bandeira = null;
      const h1 = w * w * w - 2 * w * w + w, h2 = w * w * w - w * w, sm = 3 * w * w - 2 * w * w * w;
      S.carros.forEach((c, k) => {
        const o = k * K, a = A.f, b = B.f, na = a[o + K - 1], fl = perto.f[o + K - 1];
        for(let n = 0; n < NUM.length; n++) c[NUM[n]] = a[o + n] + (b[o + n] - a[o + n]) * w;
        const pa = a[o + N.psi], pb = b[o + N.psi]; c.psi = pa + ang(pb - pa) * w;
        let ds = b[o + N.s] - a[o + N.s]; ds -= L * Math.round(ds / L);
        const pulo = Math.hypot(b[o] - a[o], b[o + 1] - a[o + 1]) > Math.max(6, (a[o + N.v] + b[o + N.v]) * T * 1.5 + 3);
        c.s = (((pulo ? (w < .5 ? a : b)[o + N.s] : a[o + N.s] + ds * w) % L) + L) % L; c.i = Math.floor(c.s / P.ds) % P.n;
        if(pulo){ const z = w < .5 ? a : b; for(const n of ['x', 'y', 'psi', 'd', 'v', 'vx', 'vy']) c[n] = z[o + N[n]]; }
        else if(T > .12 && C2D.Pista.ponto){
          /* a corrida do chefe acelerada deixa poucos quadros por segundo: entre eles o carro segue a pista, e não a corda da curva */
          const p = C2D.Pista.ponto(P, c.s, c.d), i2 = C2D.Pista.ponto(P, a[o + N.s], a[o + N.d]), i3 = C2D.Pista.ponto(P, b[o + N.s], b[o + N.d]);
          c.x = p.x; c.y = p.y; const r0 = ang(pa - i2.hd), r1 = ang(pb - i3.hd); c.psi = p.hd + r0 + ang(r1 - r0) * w;
        } else {
          /* a curva suave que passa pelos dois quadros com a velocidade de cada um */
          const vel = (z, u) => { const cs = Math.cos(z[o + N.psi]), sn = Math.sin(z[o + N.psi]); return u ? z[o + N.vx] * sn + z[o + N.vy] * cs : z[o + N.vx] * cs - z[o + N.vy] * sn; };
          c.x = a[o] + (b[o] - a[o]) * sm + (h1 * vel(a, 0) + h2 * vel(b, 0)) * T; c.y = a[o + 1] + (b[o + 1] - a[o + 1]) * sm + (h1 * vel(a, 1) + h2 * vel(b, 1)) * T;
        }
        c.px = c.x; c.py = c.y; c.ppsi = c.psi; c.marcha = Math.round(perto.f[o + N.marcha]);
        /* a pancada vale uma vez só, quando o replay passa por ela */
        c.batida = ant != null && ant < B.t && t >= B.t - T * .5 && ant < B.t - T * .5 ? b[o + N.batida] : 0;
        c.travF = !!(fl & 1); c.patinaR = !!(fl & 2); c.recolhido = !!(na & 4); c.fogo = fl & 16 ? 'EXP' : fl & 8 ? 'INC' : undefined;
        c.estado = fl & 32 ? 'fora' : fl & 64 ? 'chegou' : 'pista'; c.re = !!(fl & 256); c.naPit = !!(fl & 512); c.box = null;
        c.piso = fl >> 10 & 7; c.pisoF = fl >> 13 & 7; c.pisoR = fl >> 16 & 7;
        c.mascara = perto.refs[k * R]; if(c._marcas) c.marcasDano = c._marcas.slice(0, perto.refs[k * R + 1]); if(perto.refs[k * R + 3]) c.partes = perto.refs[k * R + 3]; c.furo = perto.refs[k * R + 4];
      });
      /* as peças soltas: cópias, para não mexer nas da corrida (o 3D liga cada uma ao desenho dela) */
      const D = m._det || (m._det = new Map()), da = A.det, db = B.det; S.detritos = [];
      if(da) da.l.forEach((p, k) => {
        let z = D.get(p); if(!z) D.set(p, z = Object.assign({}, p));
        const j = db ? (db.l[k] === p ? k : db.l.indexOf(p)) : -1, a = da.f, b = j >= 0 ? db.f : a, oa = k * 7, ob = j >= 0 ? j * 7 : oa, x = n => a[oa + n] + (b[ob + n] - a[oa + n]) * w;
        z.x = x(0); z.y = x(1); z.z = x(2); z.a = x(3); z.vx = x(4); z.vy = x(5); z.t = x(6); S.detritos.push(z);
      });
    },

    /* abre o replay por cima da corrida parada.
       H: { S, el, desenhar(foco, dt), marcar(c), limpar(), cameras: [[id, nome]], camera(id) → id, voltar(): o texto do botão, aoFechar() } */
    abrir(H, m){
      const S = H.S; if(!m || !m.quadros || m.quadros.length < 2) return null;
      const X = { H, S, m: null, salvoS: guarda(S, DA_SESSAO), salvo: S.carros.map(c => guarda(c, DO_CARRO)), vel: 0, parado: false, t: 0, ult: null, cam: null };
      S.carros.forEach(c => { c._marcas = c.marcasDano; });
      X.camAntes = H.camera ? H.camera() : null;
      Replay.barra(X); Replay.escolher(X, m);
      X.tecla = ev => {
        const a = { Escape: 'fechar', Enter: 'fechar', Space: 'tocar', KeyC: 'camera', ArrowLeft: 'atras', ArrowRight: 'frente', KeyT: 'fechar' }[ev.code]; if(!a || ev.ctrlKey || ev.metaKey) return;
        if((ev.code === 'Enter' || ev.code === 'Space') && ev.target && ev.target.closest && ev.target.closest('.rp button, .rp select')) return;
        ev.preventDefault(); ev.stopImmediatePropagation(); Replay.acao(X, a);
      };
      if(raiz.addEventListener) raiz.addEventListener('keydown', X.tecla, true);
      return X;
    },
    escolher(X, m){
      X.m = m; X.t0 = m.quadros[0].t; X.t1 = Math.min(m.fim, m.quadros[m.quadros.length - 1].t); X.t = X.t0; X.ant = null; X.parado = false; X.foco = X.S.carros.find(c => c.id === m.foco) || X.S.eu;
      if(X.H.camera && !X.cam) X.cam = X.H.camera((X.H.cameras.find(c => c[0] === 'tv') || X.H.cameras[0] || [])[0]);
      Replay.aplicar(X.S, m, X.t); if(X.H.limpar) X.H.limpar(); Replay.mostrar(X);
    },
    /* a velocidade: perto do momento, câmera lenta; ou a que você escolheu */
    ritmo(X){ if(X.vel) return X.vel; const q = X.t - X.m.t; return q > -1.1 && q < 1.5 ? .4 : 1; },
    /* um quadro da tela; devolve falso quando o replay terminou */
    quadro(X, agora){
      const real = X.ult != null ? Math.min(.1, (agora - X.ult) / 1000) : 0; X.ult = agora;
      const dt = X.parado || X.arrasta ? 0 : real * Replay.ritmo(X), ant = X.t; X.t = Math.min(X.t1, X.t + dt);
      Replay.aplicar(X.S, X.m, X.t, dt > 0 ? ant : null);
      if(dt > 0 && X.H.marcar) for(let n = Math.max(1, Math.round(dt * 120)); n > 0; n--) for(const c of X.S.carros) if(c.v > 1 && !c.recolhido || c.batida > 3) X.H.marcar(c);
      X.H.desenhar(X.foco, dt);
      if(agora - (X.ultB || 0) > 60){ X.ultB = agora; Replay.relogio(X); }
      if(X.t >= X.t1 && !X.parado){ X.sobra = (X.sobra || 0) + real; if(X.sobra > .8){ Replay.fechar(X); return false; } } else X.sobra = 0;
      return true;
    },
    acao(X, a, v){
      if(a === 'fechar') return Replay.fechar(X);
      if(a === 'tocar'){ if(X.t >= X.t1) { X.t = X.t0; if(X.H.limpar) X.H.limpar(); } else X.parado = !X.parado; }
      else if(a === 'atras' || a === 'frente' || a === 'ir'){ X.t = lim(a === 'ir' ? v : X.t + (a === 'atras' ? -2 : 2), X.t0, X.t1); if(X.H.limpar) X.H.limpar(); }
      else if(a === 'camera' && X.H.cameras.length){ const l = X.H.cameras.map(c => c[0]); X.cam = X.H.camera(v || l[(l.indexOf(X.cam) + 1) % l.length]); }
      else if(a === 'vel') X.vel = +v || 0;
      else if(a === 'antes' || a === 'depois'){ const l = Replay.lista(X.S).slice().reverse(), q = l[l.indexOf(X.m) + (a === 'antes' ? -1 : 1)]; if(q) Replay.escolher(X, q); }
      Replay.mostrar(X);
    },
    fechar(X){
      if(!X || X.fechado) return; X.fechado = true;
      if(raiz.removeEventListener) raiz.removeEventListener('keydown', X.tecla, true);
      X.S.carros.forEach((c, k) => { devolve(c, X.salvo[k]); delete c._marcas; }); devolve(X.S, X.salvoS);
      X.S.momentos.forEach(m => { delete m._det; });
      if(X.el) X.el.remove();
      if(X.H.camera && X.camAntes) X.H.camera(X.camAntes, true);
      if(X.H.limpar) X.H.limpar();
      if(X.H.aoFechar) X.H.aoFechar();
    },

    /* ── a faixa do replay (corrida2d.css, .rp) ── */
    barra(X){
      if(typeof document === 'undefined' || !X.H.el) return;
      const b = X.el = document.createElement('div'); b.className = 'rp'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Replay');
      const I = { antes: 'M7 5v14M19 5l-9 7 9 7z', depois: 'M17 5v14M5 5l9 7-9 7z', camera: 'M4 7h10a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 14 17H4a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 4 7zM15.5 11l5-3v8l-5-3z' }, sv = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
      b.innerHTML = '<div class="rp-topo"><b>Replay</b><span class="rp-nome" data-i18n-ignore></span><span class="rp-volta"><span>Volta</span> <span class="rp-vn" data-i18n-ignore></span></span></div>'
        + '<div class="rp-pe"><button type="button" data-rp="antes" aria-label="Momento anterior" title="Momento anterior">' + sv(I.antes) + '</button><button type="button" data-rp="tocar" class="rp-tocar" aria-label="Pausar" title="Pausar">' + sv('M8 5v14M16 5v14') + '</button><button type="button" data-rp="depois" aria-label="Próximo momento" title="Próximo momento">' + sv(I.depois) + '</button>'
        + '<label class="rp-trilho"><span class="rp-marca" aria-hidden="true"></span><input type="range" min="0" max="1000" value="0" aria-label="Instante do replay"></label><span class="rp-t" data-i18n-ignore></span>'
        + '<label class="rp-vel"><span class="rp-so">Velocidade</span><select><option value="0">Automática</option><option value="1">1×</option><option value="0.5">½×</option><option value="0.25">¼×</option></select></label>'
        + (X.H.cameras.length > 1 ? '<label class="rp-cam">' + sv(I.camera) + '<select aria-label="Câmera">' + X.H.cameras.map(c => '<option value="' + c[0] + '">' + c[1] + '</option>').join('') + '</select></label>' : '')
        + '<button type="button" data-rp="fechar" class="rp-fechar"></button></div>';
      X.H.el.appendChild(b); b.querySelector('.rp-fechar').textContent = X.H.voltar || 'Voltar à corrida';
      b.addEventListener('click', ev => { const q = ev.target.closest('[data-rp]'); if(q) Replay.acao(X, q.dataset.rp); });
      const r = b.querySelector('input'); X.r = r;
      r.addEventListener('input', () => { X.arrasta = true; X.t = X.t0 + r.value / 1000 * (X.t1 - X.t0); if(X.H.limpar) X.H.limpar(); }); r.addEventListener('change', () => { X.arrasta = false; r.blur(); });
      b.querySelector('.rp-vel select').addEventListener('change', ev => { Replay.acao(X, 'vel', ev.target.value); ev.target.blur(); });
      const cs = b.querySelector('.rp-cam select'); if(cs) cs.addEventListener('change', () => { Replay.acao(X, 'camera', cs.value); cs.blur(); });
    },
    mostrar(X){
      const b = X.el; if(!b) return; const q = s => b.querySelector(s), l = Replay.lista(X.S), k = l.indexOf(X.m), bt = q('.rp-tocar'), para = X.parado;
      q('.rp-nome').textContent = Replay.nome(X.m, X.S); q('.rp-vn').textContent = String(X.m.volta);
      q('[data-rp="antes"]').disabled = k < 0 || k >= l.length - 1; q('[data-rp="depois"]').disabled = k <= 0;
      bt.querySelector('path').setAttribute('d', para ? 'M7 5l12 7-12 7z' : 'M8 5v14M16 5v14'); bt.classList.toggle('para', para); bt.setAttribute('aria-label', para ? 'Tocar' : 'Pausar'); bt.title = para ? 'Tocar' : 'Pausar';
      const cs = q('.rp-cam select'); if(cs && X.cam) cs.value = X.cam;
      q('.rp-marca').style.left = lim((X.m.t - X.t0) / Math.max(.1, X.t1 - X.t0) * 100, 0, 100) + '%'; Replay.relogio(X);
    },
    relogio(X){
      if(!X.el) return; const f = (X.t - X.t0) / Math.max(.1, X.t1 - X.t0), s = X.t - X.m.t; if(!X.arrasta) X.r.value = Math.round(f * 1000);
      X.el.style.setProperty('--rp', (f * 100).toFixed(1) + '%'); X.el.querySelector('.rp-t').textContent = (s < 0 ? '−' : '+') + Math.abs(s).toFixed(1) + ' s';
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
