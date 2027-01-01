/* Volante, pedais e controle: o que cada aparelho manda e a tela para configurar.
   Um controle comum (Xbox, PlayStation) já vem mapeado pelo navegador. Volante não: cada marca, cada
   sistema e cada navegador entregam os eixos numa ordem, e os pedais podem ser outro aparelho USB. Por isso
   o jogo pergunta: gire para um lado, para o outro, pise, solte, aperte a borboleta. O que ele aprende fica
   guardado neste navegador, pelo nome do aparelho.
   A Gamepad API não deixa o jogo fazer força no volante: ele funciona, mas sem force feedback do jogo. */
(function(raiz){
  const C2D = raiz.C2D;
  const { lim } = C2D;
  const CHAVE = 'vdo_controle';
  const PADRAO = { volante: null, giro: 900, curva: 1.4, zona: .12, firme: 1 };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let conf = null;

  /* os aparelhos ligados; dois iguais ganham número (id#1) */
  function aparelhos(){
    if(typeof navigator === 'undefined' || !navigator.getGamepads) return [];
    const out = [], n = {};
    for(const g of navigator.getGamepads() || []) if(g && g.connected){ const k = n[g.id] = (n[g.id] || 0) + 1; out.push({ g, id: g.id + (k > 1 ? '#' + k : '') }); }
    return out;
  }
  const ehVolante = g => g.mapping !== 'standard' && /wheel|volante|racing|driving|g2[579]\b|g9[12]\d|t[1-8]\d\d\b|t80|tmx|fanatec|clubsport|csl|moza|simucube|simagic|cammus|thrustmaster|momo/i.test(g.id);

  /* os passos da configuração: [campo, tipo, o que o jogador faz] */
  const PASSOS = [
    ['esq', 'lado', 'Gire o volante todo para a esquerda e segure'],
    ['dir', 'lado', 'Agora gire todo para a direita e segure'],
    ['acel', 'fundo', 'Pise fundo no acelerador e segure'],
    ['acel', 'solta', 'Solte o acelerador'],
    ['freio', 'fundo', 'Pise fundo no freio e segure'],
    ['freio', 'solta', 'Solte o freio'],
    ['sobe', 'botao', 'Aperte a borboleta ou o botão de subir marcha'],
    ['desce', 'botao', 'Aperte a borboleta ou o botão de reduzir marcha'],
    ['boost', 'botao', 'Aperte o botão de ultrapassagem (DRS, push-to-pass)'],
    ['ers', 'botao', 'Aperte o botão de ERS, KERS ou turbo'],
    ['tras', 'botao', 'Aperte o botão de olhar para trás'],
    ['camera', 'botao', 'Aperte o botão de trocar a câmera'],
    ['box', 'botao', 'Aperte o botão de chamar o box'],
    ['pausa', 'botao', 'Aperte o botão de pausa']
  ];
  const GIROS = [180, 270, 360, 540, 720, 900, 1080];

  const Controle = C2D.Controle = {
    PASSOS, ehVolante, aparelhos,
    conf(){
      if(conf) return conf;
      try { conf = Object.assign({}, PADRAO, JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch(e){ conf = Object.assign({}, PADRAO); }
      return conf;
    },
    salvar(q){ conf = Object.assign(Controle.conf(), q); try { localStorage.setItem(CHAVE, JSON.stringify(conf)); } catch(e){} return conf; },
    /* quantos graus o volante de cada carro gira de batente a batente */
    giroDoCarro(sp){
      if(!sp) return 540; const t = sp.tipo, a = sp.ano || 2000;
      return t === 'kart' ? 180 : t === 'antigo' ? 720 : t === 'stock' ? 620 : t === 'turismo' ? 540 : t === 'prototipo' ? (a < 1990 ? 560 : 460) : a < 1989 ? 500 : 380;
    },

    /* ── o volante configurado, lido agora: { steer, acel, freio, botoes } ou nada, se ele não está ligado ── */
    volante(E, sp){
      const V = Controle.conf().volante; if(!V || !V.esq) return null;
      const L = aparelhos(), de = id => { const a = L.find(x => x.id === id); return a && a.g; };
      const g = de(V.esq.id); if(!g) return null;
      const viu = E.viuEixo || (E.viuEixo = {});
      /* 0 a 1 entre o pedal solto e o pedal no fundo. Alguns navegadores dizem 0 até o pedal se mexer pela
         primeira vez: enquanto não se mexeu, ele está solto */
      const pedal = b => {
        if(!b) return 0; const p = de(b.id); if(!p) return 0;
        if(b.b != null) return p.buttons[b.b] ? p.buttons[b.b].value : 0;
        const x = p.axes[b.e] || 0, k = b.id + b.e; if(!viu[k]){ if(x === 0 && Math.abs(b.r) > .3) return 0; viu[k] = true; }
        return lim(((x - b.r) / (b.f - b.r) - .03) / .94, 0, 1);
      };
      const x = g.axes[V.esq.e] || 0, meio = (V.esq.v + V.dir.v) / 2, meia = (V.dir.v - V.esq.v) / 2 || 1;
      const giro = -(x - meio) / meia * (Controle.conf().giro || 900) / Controle.giroDoCarro(sp);
      const bt = b => { if(!b) return false; const p = de(b.id); return !!(p && p.buttons[b.b] && p.buttons[b.b].pressed); };
      const botoes = {}; for(const [k, tipo] of PASSOS) if(tipo === 'botao') botoes[k] = bt(V[k]);
      return { g, steer: lim(giro, -1, 1), acel: pedal(V.acel), freio: pedal(V.freio), botoes };
    },
    /* há um volante ligado que ainda não foi configurado? */
    semConfigurar(){
      const V = Controle.conf().volante, L = aparelhos();
      if(V && V.esq && L.some(x => x.id === V.esq.id)) return null;
      const v = L.find(x => ehVolante(x.g)); return v ? v.g.id : null;
    },

    /* ── o assistente: um passo por vez, olhando todos os aparelhos ligados ── */
    comecar(){ return { i: 0, V: {}, base: null, estavel: 0, ult: null, espera: 0 }; },
    /* o retrato de tudo: { 'id|e3': valor, 'id|b5': 0 ou 1 } */
    foto(){ const f = {}; for(const { g, id } of aparelhos()){ g.axes.forEach((x, k) => { f[id + '|e' + k] = x; }); g.buttons.forEach((b, k) => { f[id + '|b' + k] = b.value || (b.pressed ? 1 : 0); }); } return f; },
    /* anda o assistente dt segundos com o retrato f; devolve verdadeiro quando muda de passo */
    andar(W, f, dt){
      if(W.i >= PASSOS.length) return false;
      const [campo, tipo] = PASSOS[W.i]; if(!W.base){ W.base = f; W.ult = null; W.estavel = 0; return false; }
      const parte = k => { const q = k.lastIndexOf('|'); return { id: k.slice(0, q), t: k[q + 1], n: +k.slice(q + 2) }; };
      const passa = () => { W.i++; W.base = null; return true; };
      if(tipo === 'botao'){
        /* só um botão que estava solto quando o passo começou */
        for(const k in f){ const p = parte(k); if(p.t !== 'b') continue; if(f[k] < .3) W.base[k] = 0; else if(f[k] > .6 && (W.base[k] || 0) < .3){ W.V[campo] = { id: p.id, b: p.n }; return passa(); } }
        return false;
      }
      /* eixos: o que mais andou desde o começo do passo, parado por meio segundo */
      let alvo = null;
      if(campo === 'dir') alvo = W.V.esq.id + '|e' + W.V.esq.e;
      else if(tipo === 'solta'){ const b = W.V[campo]; alvo = b.id + (b.b != null ? '|b' + b.b : '|e' + b.e); }
      else {
        let m = campo === 'esq' ? .25 : .4; const dono = W.V.esq ? W.V.esq.id + '|e' + W.V.esq.e : '';
        for(const k in f){ const p = parte(k); if(k === dono || (campo === 'esq' && p.t === 'b')) continue; const d = Math.abs(f[k] - (W.base[k] || 0)); if(d > m){ m = d; alvo = k; } }
      }
      if(!alvo || f[alvo] == null){ W.ult = null; W.estavel = 0; return false; }
      const x = f[alvo], foi = campo === 'dir' ? Math.abs(x - W.V.esq.v) > .5 : tipo === 'solta' ? Math.abs(x - W.V[campo].f) > .4 : true;
      if(!foi || W.ult == null || W.alvo !== alvo || Math.abs(x - W.ult) > .015){ W.ult = x; W.alvo = alvo; W.estavel = 0; return false; }
      W.estavel += dt; if(W.estavel < .5) return false;
      const p = parte(alvo);
      if(tipo === 'lado') W.V[campo] = { id: p.id, e: p.n, v: x };
      else if(tipo === 'fundo') W.V[campo] = p.t === 'b' ? { id: p.id, b: p.n, f: x } : { id: p.id, e: p.n, f: x };
      else W.V[campo].r = x;
      return passa();
    },

    /* ── a tela ── */
    abrir(T){
      if(T.ctrl) return; const el = document.createElement('div'); el.className = 'c2d-menu c2d-ctrl'; T.el.appendChild(el); T.ctrl = el;
      const C = Controle.conf(); let W = null, raf = 0, ant = performance.now(), mostrou = '';
      const fechar = () => { cancelAnimationFrame(raf); el.remove(); T.ctrl = null; if(T.E) T.E.viuEixo = null; };
      const sel = (nome, ops, v) => '<select data-c="' + nome + '">' + ops.map(o => '<option value="' + o[0] + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
      const inicio = () => {
        const L = aparelhos(), temV = !!(C.volante && C.volante.esq);
        el.innerHTML = '<div class="c2d-menu-caixa"><h2>Volante e controle</h2>'
          + '<div class="c2d-ctrl-lista">' + (L.length ? L.map(x => '<p><b data-i18n-ignore>' + esc(x.g.id.replace(/\s*\(.*$/, '').slice(0, 60) || 'USB') + '</b> <span>' + (temV && C.volante.esq.id === x.id ? 'Volante configurado' : ehVolante(x.g) ? 'Volante sem configurar' : x.g.mapping === 'standard' ? 'Controle pronto para usar' : 'Aparelho ligado') + '</span></p>').join('')
            : '<p>Nenhum aparelho encontrado. Ligue o volante ou o controle e aperte um botão dele.</p>') + '</div>'
          + '<div class="c2d-ctrl-barras"><span>Volante</span><i class="c2d-ctrl-v"><b></b></i><span>Acelerador</span><i class="c2d-ctrl-a"><b></b></i><span>Freio</span><i class="c2d-ctrl-f"><b></b></i></div>'
          + '<div class="c2d-opcoes"><label class="c2d-op-sel">Giro total do seu volante ' + sel('giro', GIROS.map(g => [g, g + '°']), C.giro) + '</label>'
          + '<label class="c2d-op-sel">Resposta da alavanca do controle ' + sel('curva', [[1.8, 'Suave'], [1.4, 'Normal'], [1, 'Direta']], C.curva) + '</label>'
          + '<label class="c2d-op-sel">Folga no centro da alavanca ' + sel('zona', [[.05, 'Pequena'], [.12, 'Normal'], [.2, 'Grande']], C.zona) + '</label>'
          + '<label class="c2d-op-sel">Direção do controle nas retas (3D) ' + sel('firme', [[0, 'Solta'], [1, 'Firme'], [2, 'Muito firme']], C.firme) + '</label></div>'
          + '<button class="c2d-btn c2d-btn-ouro" type="button" data-x="config">' + (temV ? 'Configurar o volante de novo' : 'Configurar volante e pedais') + '</button>'
          + (temV ? '<button class="c2d-btn" type="button" data-x="apagar">Esquecer este volante</button>' : '')
          + '<p class="c2d-ajuda">O volante controla a direção, os pedais e as marchas. O navegador não deixa o jogo fazer força no volante.</p>'
          + '<button class="c2d-btn c2d-btn-sair" type="button" data-x="fechar">Voltar</button></div>';
        el.querySelectorAll('[data-c]').forEach(s => s.addEventListener('change', () => Controle.salvar({ [s.dataset.c]: +s.value })));
        mostrou = L.map(x => x.id).join();
      };
      const passo = () => {
        const [, tipo, txt] = PASSOS[W.i];
        el.innerHTML = '<div class="c2d-menu-caixa"><h2>Configurar volante</h2><p class="c2d-ctrl-n" data-i18n-ignore>' + (W.i + 1) + ' / ' + PASSOS.length + '</p><p class="c2d-ctrl-passo">' + txt + '</p><i class="c2d-ctrl-seg"><b></b></i>'
          + (tipo === 'botao' ? '<button class="c2d-btn" type="button" data-x="pular">Pular este botão</button>' : '')
          + '<button class="c2d-btn c2d-btn-sair" type="button" data-x="cancelar">Cancelar</button></div>';
      };
      el.addEventListener('click', ev => {
        const b = ev.target.closest('[data-x]'); if(!b) return; const x = b.dataset.x;
        if(x === 'fechar') return fechar();
        if(x === 'config'){ W = Controle.comecar(); passo(); }
        if(x === 'cancelar'){ W = null; inicio(); }
        if(x === 'apagar'){ Controle.salvar({ volante: null }); inicio(); }
        if(x === 'pular'){ W.i++; W.base = null; if(W.i >= PASSOS.length) acabou(); else passo(); }
      });
      const acabou = () => { Controle.salvar({ volante: W.V }); W = null; if(T.E) T.E.viuEixo = null; inicio(); };
      const quadro = agora => {
        if(!el.isConnected){ T.ctrl = null; return; } raf = requestAnimationFrame(quadro); const dt = Math.min(.1, (agora - ant) / 1000); ant = agora;
        if(W){
          if(Controle.andar(W, Controle.foto(), dt)){ if(W.i >= PASSOS.length) return acabou(); passo(); }
          const s = el.querySelector('.c2d-ctrl-seg b'); if(s) s.style.width = Math.min(100, W.estavel * 200) + '%';
          return;
        }
        if(aparelhos().map(x => x.id).join() !== mostrou) inicio();
        const E = T.E; if(!E) return; const r = Controle.volante(E, T.S && T.S.eu && T.S.eu.sp) || C2D.Entrada.doPad(E) || { steer: 0, acel: 0, freio: 0 };
        const poe = (q, l, w) => { const b = el.querySelector(q + ' b'); if(b){ b.style.left = l + '%'; b.style.width = w + '%'; } };
        poe('.c2d-ctrl-v', r.steer > 0 ? 50 - r.steer * 50 : 50, Math.abs(r.steer) * 50); poe('.c2d-ctrl-a', 0, r.acel * 100); poe('.c2d-ctrl-f', 0, r.freio * 100);
      };
      inicio(); raf = requestAnimationFrame(quadro);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
