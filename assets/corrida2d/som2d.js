/* Corrida 2D: o som da pista. Só gravações (assets/sons/), nunca som gerado.

   O seu carro toca a gravação do motor da época dele, na velocidade do giro: sobe na aceleração,
   cai na troca de marcha, abafa quando você tira o pé. Os rivais mais próximos tocam os motores
   deles, de cada lado, mais agudos chegando e mais graves indo embora. Por cima vêm pneu cantando,
   brita, vento, chuva, torcida, batidas, luzes, rádio e a pistola do box.

   Serve a duas telas: a pilotada (C2D.Tela) e a de assistir (Sons.pista / Sons.quadroViva, chamadas
   por corrida-viva.js). Não muda nada da corrida: só lê o estado dos carros. */
(function(raiz){
  const C2D = raiz.C2D, Sons = raiz.Sons;
  if(!C2D || !Sons || !Sons.laco || typeof Som === 'undefined') return;
  const { lim } = C2D;
  const VOZES = 4, ALCANCE = 115;

  function giro(c){
    const sp = c.sp;
    if(!sp.rpm) return lim((c.vx || c.v || 0) / sp.vmax, 0, 1);
    return lim((c.rpm || 0) / sp.rpm, .28, 1.04);
  }
  /* a sessão não guarda a categoria: anota ao criar */
  const criar = C2D.Sessao.criar;
  C2D.Sessao.criar = function(o){ const S = criar.apply(C2D.Sessao, arguments); S.somDe = { sk: o.sk || 'f1', nivel: o.nivel || 0 }; return S; };
  const familia = (S, c) => { const q = S.somDe || {}; return Sons.motorDe(q.sk || 'f1', S.ano, q.nivel || 0, c.eq, c.sp.tipo === 'kart'); };
  /* a velocidade de reprodução para um giro: a gravação foi feita perto do giro máximo */
  function taxa(id, f){
    if(id === 'fe') return .42 + .95 * f;
    return Math.max(.3, f / (Sons.MOTORES[id] || .9));
  }

  const Som2D = C2D.Som2D = {
    abrir(S, opc){
      const c = Som.audio(); if(!c || !Som.ambiente) return null;
      const Z = { S, opc: opc || {}, t0: c.currentTime, saida: c.createGain(), vozes: [], rpm: null, evs: S.eventos.length, luzes: S.luzes || 0, estado: S.estado, ultViz: 0, marcha: 0, corte: 0 };
      Z.saida.gain.value = 0; Z.saida.connect(Som.mestre); Z.saida.gain.setTargetAtTime(1.7, c.currentTime, .25);
      const l = (id, o) => Sons.laco(id, Object.assign({ saida: Z.saida }, o));
      Z.vento = l('vento', { simples: true }); Z.pneu = l('pneu'); Z.trava = l('pneu2'); Z.chao = l('brita', { simples: true }); Z.gente = l('torcida', { simples: true });
      Z.novo = l;
      Sons.preparar(['batida1', 'batida2', 'batida3', 'toque1', 'toque2', 'radio', 'pistola', 'pistola2', 'macaco', 'luz', 'apagou', 'publico']);
      return Z;
    },
    fechar(Z){
      if(!Z || Z.morto) return; Z.morto = true;
      [Z.meu && Z.meu.n, Z.vento, Z.pneu, Z.trava, Z.chao, Z.gente, Z.chuva].concat(Z.vozes.map(v => v.n)).forEach(n => { if(n) n.parar(.1); });
      const c = Som.ctx; if(c) Z.saida.gain.setTargetAtTime(0, c.currentTime, .08);
      setTimeout(() => { try { Z.saida.disconnect(); } catch(e){} }, 900);
    },
    /* o: { foco, dt, vel (velocidade da corrida), mudo, pilotando, entrada } */
    quadro(Z, o){
      if(!Z || Z.morto) return;
      const c = Som.ctx, S = Z.S, eu = o.foco; if(!c || !eu) return;
      const mudo = o.mudo || !Som.ligado || !Som.ambiente;
      if(Z.mudo !== mudo){ Z.mudo = mudo; Z.saida.gain.setTargetAtTime(mudo ? 0 : 1, c.currentTime, mudo ? .06 : .15); }
      const vel = o.vel || 1;
      /* corrida acelerada: os motores ficam ao fundo, sem virar um zumbido */
      const kv = vel <= 2 ? 1 : vel <= 4 ? .7 : vel <= 16 ? .42 : .22;
      if(mudo){ Z.evs = S.eventos.length; Z.luzes = S.luzes || 0; Z.estado = S.estado; return; }
      const dt = Math.min(.1, o.dt || .016), parado = eu.recolhido || eu.estado === 'fora';

      /* ── o carro em foco ── */
      const id = familia(S, eu);
      if(!Z.meu || Z.meu.id !== id){ if(Z.meu) Z.meu.n.parar(.15); Z.meu = { id, n: Z.novo(id) }; Z.rpm = null; }
      if(Z.meu.n){
        const E = o.entrada, grid = S.estado === 'luzes' || (S.verdeEm != null && eu.v < 1.5 && eu.ia == null);
        const acel = eu.box && eu.box.fase === 'parado' ? .1 : o.pilotando && E && S.estado === 'luzes' ? E.acel || 0 : eu.acel || 0;
        let f = giro(eu);
        /* no grid o giro responde ao pé, com o vaivém de quem segura a embreagem */
        if(S.estado === 'luzes' && eu.sp.rpm){ const x = performance.now() / 1000; f = o.pilotando ? .3 + .5 * acel : .44 + .16 * Math.sin(x * 5.1) * Math.sin(x * 1.7) + .03 * (S.luzes || 0); }
        if(eu.patinaR > 1.05 && eu.v < 25) f = Math.min(1.05, f + .16);
        const subiu = eu.marcha > Z.marcha && Z.marcha > 0, desceu = eu.marcha < Z.marcha && eu.marcha > 0 && eu.v > 8;
        if(vel <= 2 && subiu) Z.corte = .055;
        if(vel <= 2 && desceu) Z.rpm = Math.min(1.05, (Z.rpm || f) + .05);
        Z.marcha = eu.marcha || 0;
        Z.corte = Math.max(0, Z.corte - dt);
        const kf = 1 - Math.exp(-dt * (f > (Z.rpm || 0) ? 14 : 20));
        Z.rpm = Z.rpm == null ? f : Z.rpm + (f - Z.rpm) * kf;
        /* um nada de irregularidade: motor de verdade não segura o giro cravado */
        const jit = 1 + .004 * Math.sin(performance.now() * .021) + .003 * Math.sin(performance.now() * .047);
        Z.meu.n.taxa(taxa(id, Z.rpm) * jit);
        const carga = lim(acel, 0, 1), v = (parado && eu.v < 2 ? 0 : .34 + .34 * carga + .24 * Z.rpm) * (Z.corte > 0 ? .35 : 1);
        Z.meu.n.vol(v * 1.15 * kv * (o.pilotando ? 1 : .85), Z.corte > 0 ? .008 : .04);
        Z.meu.n.corte(id === 'fe' ? 9000 : 1500 + 9500 * carga + 5000 * Z.rpm * carga);
      }

      /* ── os rivais por perto ── */
      const agora = performance.now();
      if(agora - Z.ultViz > 220){
        Z.ultViz = agora;
        const perto = [];
        for(const r of S.carros){ if(r === eu || r.recolhido || r.fantasma || (r.estado === 'fora' && r.v < 2)) continue; const d = Math.hypot(r.x - eu.x, r.y - eu.y); if(d < ALCANCE) perto.push([d - (Z.vozes.some(v => v.c === r) ? 9 : 0), r]); }
        perto.sort((a, b) => a[0] - b[0]);
        const quero = perto.slice(0, VOZES).map(x => x[1]);
        Z.vozes = Z.vozes.filter(v => { if(quero.indexOf(v.c) >= 0) return true; v.n.parar(.12); return false; });
        for(const r of quero) if(!Z.vozes.some(v => v.c === r)){ const n = Z.novo(familia(S, r), { simples: true }); if(n) Z.vozes.push({ c: r, n, id: n.id, rpm: giro(r) }); }
      }
      const cs = Math.cos(eu.psi || 0), sn = Math.sin(eu.psi || 0), vex = eu.v * cs, vey = eu.v * sn;
      for(const vz of Z.vozes){
        const r = vz.c, dx = r.x - eu.x, dy = r.y - eu.y, d = Math.max(2, Math.hypot(dx, dy));
        const vr = ((r.v * Math.cos(r.psi || 0) - vex) * dx + (r.v * Math.sin(r.psi || 0) - vey) * dy) / d;
        const dop = vel <= 4 ? lim(343 / (343 + vr), .78, 1.28) : 1;
        let f = giro(r); if(S.estado === 'luzes'){ const x = performance.now() / 1000 + (r.num || 1) * 1.7; f = .42 + .2 * Math.abs(Math.sin(x * 2.3)); }
        vz.rpm += (f - vz.rpm) * (1 - Math.exp(-dt * 14));
        vz.n.taxa(taxa(vz.id, vz.rpm) * dop * (1 + ((r.num || 3) % 7 - 3) * .006));
        /* esquerda e direita em relação a quem está no volante (a tela gira com o carro) */
        const lado = (dx * -sn + dy * cs) / d;
        vz.n.pan(lim((C2D.DIREITA || -1) * lado * Math.min(1, d / 6), -.85, .85));
        vz.n.vol(.78 * kv * (.55 + .45 * (r.acel || 0)) / (1 + Math.pow(d / 13, 1.55)), .07);
        vz.n.corte(1200 + 13000 / (1 + d / 20));
      }

      /* ── pneu, chão, vento, chuva, torcida ── */
      const w = S.amb ? S.amb.w || 0 : 0, rapido = lim(eu.v / 30, 0, 1), P = C2D.PISO, asf = eu.piso === P.ASF || eu.piso === P.ZEB || eu.piso === P.ESC || eu.piso === P.PIT;
      const des = asf ? lim(((eu.deslize || 0) - 1.12) * 1.5, 0, 1) * rapido : 0, pat = asf && eu.patinaR > 1.1 && eu.v < 40 ? .5 : 0;
      if(Z.pneu){ Z.pneu.vol(Math.max(des, pat) * .55 * (1 - w * .8) * kv, .05); Z.pneu.taxa(.84 + .3 * rapido); }
      if(Z.trava){ Z.trava.vol(eu.travF && asf ? .5 * rapido * (1 - w * .8) * kv : 0, .04); Z.trava.taxa(1.02); }
      const solto = eu.piso === P.GRAMA || eu.piso === P.BRITA;
      if(Z.chao){ const br = eu.piso === P.BRITA, zb = eu.piso === P.ZEB; Z.chao.vol((solto ? (br ? .9 : .55) : zb ? .28 : 0) * lim(eu.v / 14, 0, 1) * kv, .05); Z.chao.corte(br ? 9000 : zb ? 420 : 1300); Z.chao.taxa(zb ? 1.6 : .7 + .6 * rapido); }
      if(Z.vento){ const q = lim(eu.v / 85, 0, 1.2); Z.vento.vol(q * q * .3 * kv, .15); Z.vento.taxa(.8 + .45 * q); Z.vento.corte(900 + 3500 * q); }
      if(w > .12 && !Z.chuva) Z.chuva = Z.novo('chuva', { simples: true });
      if(Z.chuva) Z.chuva.vol(lim(w, 0, 1) * .34, .4);
      if(Z.gente){
        const L = S.P.L, reta = Math.min(eu.s || 0, L - (eu.s || 0));
        Z.gente.vol((S.estado === 'luzes' ? .26 : .035 + .16 * lim(1 - reta / 320, 0, 1)) * (S.tipo === 'corrida' ? 1 : .5), .5);
      }

      /* ── o que acontece ── */
      if(o.pilotando){
        if((S.luzes || 0) > Z.luzes) Som.luz();
        if(Z.estado === 'luzes' && S.estado !== 'luzes') Som.apagou();
      }
      Z.luzes = S.luzes || 0; Z.estado = S.estado;
      /* batida no muro: o carro guarda a força do impacto só naquele passo, então o som olha a
         perda de velocidade junto */
      const dv = (Z.vAnt || 0) - eu.v; Z.vAnt = eu.v;
      if(vel <= 4 && (eu.batida > 2.5 || (dv > 5 && eu.piso === P.MURO))) Som2D.pancada(Z, Math.max(eu.batida || 0, dv), 0);
      for(; Z.evs < S.eventos.length; Z.evs++){
        const e = S.eventos[Z.evs];
        if(e.tipo === 'toque' && (e.a === eu.id || e.b === eu.id)) Som2D.pancada(Z, e.v || 2, 0);
        else if(e.tipo === 'toque'){ const r = S.carros.find(x => x.id === e.a); if(r){ const d = Math.hypot(r.x - eu.x, r.y - eu.y); if(d < 90) Som2D.pancada(Z, e.v || 2, d); } }
        else if(o.pilotando && e.tipo === 'punicao' && e.a === eu.id) Som.alerta();
        else if(o.pilotando && e.tipo === 'melhor' && e.a === eu.id && S.tipo !== 'corrida') Som.radio();
        else if(o.pilotando && (e.tipo === 'chegada' || e.tipo === 'bandeirada') && e.a === eu.id && !Z.fim){ Z.fim = true; Som.bandeira(); }
      }
      if(o.pilotando){
        const sc = S.verm ? 'verm' : S.sc ? 'sc' : S.vsc ? 'vsc' : null; if(sc && sc !== Z.sc) Som.alerta(); Z.sc = sc;
        if(eu.chamado && !Z.chamado) Som.radio(); Z.chamado = !!eu.chamado;
      }
      const fase = eu.box ? eu.box.fase : null;
      if(fase === 'parado' && Z.fase !== 'parado' && vel <= 4) Som.box();
      Z.fase = fase;
    },
    pancada(Z, f, d){
      const n = performance.now(); if(n - (Z.ultPan || 0) < 160) return; Z.ultPan = n;
      const forte = f > 9, medio = f > 4;
      const id = forte ? (n % 2 < 1 ? 'batida1' : 'batida2') : medio ? 'batida3' : n % 2 < 1 ? 'toque1' : 'toque2';
      Sons.tocar(id, { vol: lim(.25 + f * .06, .25, 1) / (1 + (d || 0) / 22), taxa: .92 + (n % 17) / 100, saida: Z.saida, tolera: .25 });
    }
  };

  /* ── a tela pilotada ── */
  const T0 = C2D.Tela;
  if(T0 && T0.quadro && !T0.__som){
    T0.__som = true;
    const quadro = T0.quadro, fechar = T0.fechar;
    T0.quadro = function(T, agora){
      const antes = T.ultQ; quadro.call(T0, T, agora);
      try {
        if(T.som === undefined || (T.som === null && Som.ctx && Som.ligado && Som.ambiente && !T.somFim)){ T.som = Som2D.abrir(T.S); if(T.som){ Sons._pista = true; Som.motor(false); } botao(T); }
        const fim = !!T.fimMostrado;
        if(T.som) Som2D.quadro(T.som, { foco: T.S.eu, dt: antes ? (agora - antes) / 1000 : .016, vel: 1, pilotando: true, entrada: T.E, mudo: !!(T.pausa || T.simulando || T.pulandoSC || fim || document.hidden) });
      } catch(e){ if(!T.somErro){ T.somErro = true; console.error(e); } }
    };
    T0.fechar = function(){
      const T = T0.aberta; if(T && T.som){ Som2D.fechar(T.som); T.som = null; T.somFim = true; } Sons._pista = false;
      return fechar.apply(T0, arguments);
    };
  }
  /* volume no menu de pausa e tecla M */
  function botao(T){
    const ops = T.el && T.el.querySelector('.c2d-opcoes'); if(!ops || ops.querySelector('.c2d-som')) return;
    const l = document.createElement('label'); l.className = 'c2d-op-sel c2d-som';
    const marca = () => Som.ligado && Som.ambiente ? Math.round(Som.vol * 100) : 0;
    l.innerHTML = '<span>Volume do som</span> <input type="range" min="0" max="100" step="5" aria-label="Volume do som">';
    const i = l.querySelector('input'), enche = () => i.style.setProperty('--pct', i.value + '%'); i.value = marca(); enche();
    i.addEventListener('input', () => { enche(); const v = +i.value / 100; Som.definir(v > 0 ? { ligado: true, ambiente: true, vol: v } : { ligado: false }); });
    ops.prepend(l);
  }
  addEventListener('keydown', e => {
    if(e.key !== 'm' && e.key !== 'M' || e.ctrlKey || e.metaKey || e.altKey) return;
    const T = C2D.Tela && C2D.Tela.aberta, viva = Sons._viva; if(!T && !viva) return;
    if(/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && document.activeElement.type !== 'range') return;
    Som.definir({ ligado: !Som.ligado });
    if(T){ const i = T.el.querySelector('.c2d-som input'); if(i){ i.value = Som.ligado ? Math.round(Som.vol * 100) : 0; i.style.setProperty('--pct', i.value + '%'); } }
  });

  /* ── a tela de assistir (corrida-viva.js) ── */
  Sons.pista = function(CV){
    if(Sons._viva){ Som2D.fechar(Sons._viva.Z); Sons._viva = null; Sons._pista = false; }
    if(!CV || !CV.V){ if(typeof AoVivo !== 'undefined' && AoVivo.R && !AoVivo.pausa && !AoVivo.acabou) Som.motor(true); return; }
    Som.motor(false); Sons._pista = true; Sons._viva = { Z: Som2D.abrir(CV.V.S), V: CV.V };
  };
  Sons.quadroViva = function(V, dt){
    const X = Sons._viva; if(!X) return;
    if(!X.Z){ if(!(Som.ctx && Som.ligado && Som.ambiente)) return; X.Z = Som2D.abrir(V.S); if(!X.Z) return; }
    const A = V.A;
    Som2D.quadro(X.Z, { foco: V.foco, dt, vel: A.velAgora ? A.velAgora() : 1, pilotando: false, mudo: !!(A.pausa || V.R.pergunta || V.R.fim || document.hidden) });
  };
})(typeof window !== 'undefined' ? window : globalThis);
