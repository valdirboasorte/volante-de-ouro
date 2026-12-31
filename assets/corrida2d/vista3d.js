/* Corrida 3D: a ponte entre as telas do jogo e o motor 3D (assets/corrida3d/motor3d.js, feito em
   ferramentas/corrida3d). A corrida é a mesma sessão da 2D; aqui ficam o suporte do aparelho, as
   preferências, a tela de carregamento, a lista de câmeras e o cuidado com o desempenho.
   O motor só é baixado quando alguém abre a primeira corrida em 3D. */
(function(raiz){
  const C2D = raiz.C2D;
  const PASTA = 'assets/corrida3d/';
  /* a impressão digital do motor: quem escreve é o ferramentas/corrida3d/construir.mjs */
  const MOTOR = 'd4e86ec772';
  const CAMERAS = [
    ['tras', 'Atrás do carro'], ['longe', 'Atrás, mais longe'], ['piloto', 'Visão do piloto'], ['camt', 'Câmera T, em cima do carro'],
    ['bico', 'Câmera no bico'], ['lateral', 'Roda dianteira'], ['re', 'Olhando para trás'], ['tv', 'Câmeras de TV'], ['heli', 'Helicóptero'], ['livre', 'Livre: arraste para girar'], ['auto', 'Transmissão automática']
  ];
  /* as que servem para pilotar (a tecla C passa por elas) e as de quem assiste */
  const PILOTAR = ['tras', 'longe', 'piloto', 'camt', 'bico', 'lateral', 'tv'];
  const ASSISTIR = ['auto', 'tv', 'heli', 'livre', 'tras', 'longe', 'piloto', 'camt', 'bico', 'lateral', 're'];
  const QUALIDADES = [['auto', 'Automática'], ['baixa', 'Leve'], ['media', 'Média'], ['alta', 'Alta'], ['ultra', 'Ultra']];
  const ZOOMS = [.72, .86, 1, 1.18, 1.38];
  const PREF_K = 'vdo_c3d';
  const PADRAO = { camera: 'tras', assistir: 'auto', qualidade: 'auto', borrao: true, balanco: true, zoom: 1, zoomTV: 1, medida: null };
  const pref = () => { let p = {}; try { p = JSON.parse(localStorage.getItem(PREF_K) || '{}') || {}; } catch(e){} return Object.assign({}, PADRAO, p); };
  const salvar = m => { const p = Object.assign(pref(), m || {}); try { localStorage.setItem(PREF_K, JSON.stringify(p)); } catch(e){} return p; };

  let suporte = null, carga = null;
  /* WebGL 2 com imagem de ponto flutuante: sem isso o 3D não abre (e o jogo oferece o 2D) */
  function sondar(){
    if(suporte) return suporte;
    suporte = { ok: false, placa: '', fraco: false };
    try {
      const c = document.createElement('canvas'); c.width = c.height = 4;
      const g = c.getContext('webgl2', { powerPreference: 'high-performance' });
      if(g){
        suporte.ok = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
        const d = g.getExtension('WEBGL_debug_renderer_info');
        suporte.placa = String(d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : '');
        suporte.fraco = /swiftshader|llvmpipe|softpipe|basic render|software/i.test(suporte.placa);
        const e = g.getExtension('WEBGL_lose_context'); if(e) e.loseContext();
      }
    } catch(e){ suporte.ok = false; }
    return suporte;
  }
  const movel = () => { try { return matchMedia('(pointer: coarse)').matches; } catch(e){ return false; } };
  /* a qualidade de partida para este aparelho; depois a própria corrida mede e ajusta */
  function sugerida(){
    const s = sondar(), mem = (typeof navigator !== 'undefined' && navigator.deviceMemory) || 8, p = pref();
    if(p.medida && QUALIDADES.some(q => q[0] === p.medida)) return p.medida;
    if(s.fraco || movel() || mem <= 4) return 'baixa';
    if(/intel|iris|uhd|vega (3|6|8)|radeon\(tm\) graphics|radeon graphics|apple m1(?! )/i.test(s.placa) && !/arc/i.test(s.placa)) return 'media';
    return 'alta';
  }
  function carregar(){
    if(raiz.C3D) return Promise.resolve(raiz.C3D);
    if(carga) return carga;
    carga = new Promise((ok, falha) => {
      const s = document.createElement('script');
      s.src = PASTA + 'motor3d.js?v=' + MOTOR; s.async = true;
      s.onload = () => raiz.C3D ? ok(raiz.C3D) : falha(new Error('o motor 3D não abriu'));
      s.onerror = () => falha(new Error('não carregou o motor 3D'));
      document.head.appendChild(s);
    }).catch(e => { carga = null; throw e; });
    return carga;
  }

  /* ── a tela de carregamento: o traçado do circuito vai sendo riscado enquanto a pista fica pronta ── */
  const PASSOS = { motor: 'Baixando o motor 3D', ceu: 'Abrindo o céu', chao: 'Asfaltando a pista', pista: 'Montando o circuito', cenario: 'Erguendo as arquibancadas', arvores: 'Plantando as árvores', carros: 'Alinhando os carros', pronto: 'Tudo pronto' };
  function tracado(P){
    if(!P || !P.linha) return '';
    const n = P.n, passo = Math.max(1, Math.floor(n / 260)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const pts = [];
    for(let i = 0; i < n; i += passo){ const x = P.x ? P.x[i] : P.linha.x[i], y = -(P.y ? P.y[i] : P.linha.y[i]); pts.push([x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const m = Math.max(x1 - x0, y1 - y0) || 1, k = 200 / m, ox = (240 - (x1 - x0) * k) / 2, oy = (220 - (y1 - y0) * k) / 2;
    const d = 'M' + pts.map(p => ((p[0] - x0) * k + ox).toFixed(1) + ' ' + ((p[1] - y0) * k + oy).toFixed(1)).join('L') + 'Z';
    return '<svg class="c3d-traco" viewBox="0 0 240 220" aria-hidden="true"><path class="f" d="' + d + '"/><path class="r" pathLength="100" d="' + d + '"/></svg>';
  }
  function cortina(el, P, nome){
    const limpo = String(nome || '').replace(/[<>&"]/g, '');
    el.classList.add('c3d-carga');
    el.innerHTML = '<div class="c3d-carga-in">' + tracado(P) + '<div class="c3d-carga-tx"><small>Corrida em 3D</small>' + (limpo ? '<b data-i18n-ignore>' + limpo + '</b>' : '')
      + '<span class="c3d-passo">' + PASSOS.motor + '</span><i class="c3d-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></i>'
      + '<p>A primeira vez demora um pouco mais: o jogo baixa a pista e monta os carros.</p>'
      + '<p class="c3d-mapa" hidden>Mapa do lugar: © colaboradores do OpenStreetMap</p></div></div>';
    const barra = el.querySelector('.c3d-barra'), risco = el.querySelector('.c3d-traco .r'), txt = el.querySelector('.c3d-passo'), mapa = el.querySelector('.c3d-mapa');
    return {
      passo(f, n){
        if(n === 'mapa'){ if(mapa) mapa.hidden = false; return; } /* esta pista usa o mapa do lugar: o crédito aparece */
        const v = Math.max(0, Math.min(1, f)); barra.firstChild.style.transform = 'scaleX(' + v.toFixed(3) + ')'; barra.setAttribute('aria-valuenow', Math.round(v * 100));
        if(risco) risco.style.strokeDashoffset = String(100 - v * 100);
        const t = PASSOS[n]; if(t && txt.textContent !== t) txt.textContent = t;
      }
    };
  }

  /* o degrau de qualidade abaixo deste (null no último) */
  const DEGRAU = { ultra: 'alta', alta: 'media', media: 'baixa' };
  const menor = q => DEGRAU[q] || null;
  /* a placa não aguentou esta qualidade: as próximas corridas já abrem no degrau de baixo */
  const anotar = q => salvar(pref().qualidade === 'auto' ? { medida: q } : { qualidade: q });

  /* abre a corrida 3D. tela(): devolve um canvas novo a cada chamada (um que perdeu a placa de vídeo não
     serve mais). Se faltar memória de vídeo ao abrir, tenta de novo um degrau abaixo antes de desistir.
     opc: { sk, ano, nivel, camera, assistir, semente, qualidade, prog(f, passo), aoCair() } */
  async function criar(tela, P, S, opc = {}){
    const p = pref(), prog = opc.prog || (() => {}); prog(.02, 'motor');
    const C3D = await carregar(); prog(.08, 'motor'); if(C3D.temLugar && C3D.temLugar(P)) prog(.08, 'mapa');
    let q = opc.qualidade || (p.qualidade === 'auto' ? sugerida() : p.qualidade);
    for(let vez = 0; ; vez++){
      let aberta = false;
      const R = new C3D.Corrida3D(tela(), P, S, { qualidade: q, pasta: PASTA, sk: opc.sk, ano: opc.ano, nivel: opc.nivel, semente: opc.semente, assistir: !!opc.assistir, camera: opc.camera || (opc.assistir ? p.assistir : p.camera), borrao: p.borrao !== false, aoCair: () => { if(aberta && opc.aoCair) opc.aoCair(); } });
      try {
        await R.abrir((f, n) => { if(R.caiu) throw new Error('sem memória de vídeo'); prog(.08 + .92 * f, n); });
        if(R.caiu) throw new Error('sem memória de vídeo');
        aberta = true; R.nomeQ = q; R.auto = p.qualidade === 'auto'; R.zoomar(p.zoom); R.balancar(p.balanco !== false);
        return R;
      } catch(e){
        try { R.fim(); } catch(x){}
        const abaixo = menor(q); if(vez >= 2 || !abaixo || !R.caiu) throw e;
        console.warn('3D: a qualidade ' + q + ' não coube na placa de vídeo; abrindo em ' + abaixo);
        q = abaixo; anotar(q); prog(.08, 'motor'); await new Promise(r => setTimeout(r, 600));
      }
    }
  }

  /* o cuidado com o desempenho: se a tela não chega a uns 45 quadros por segundo, o desenho alivia
     um degrau por vez (resolução, sombras de contato, reflexos, detalhe dos carros) */
  function cuidar(R, dt){
    if(!R || !R.pronto || !(dt > 0) || dt > .25) return;
    const iv = R.ivs || (R.ivs = []); iv.push(dt); if(iv.length < 75) return;
    const o = iv.slice().sort((a, b) => a - b), med = o[37]; iv.length = 0;
    if(R.folga > 0){ R.folga--; return; }
    if(med > .0225 && R.aliviar){ if(R.aliviar(med > .034 ? 2 : 1)) R.folga = 1; else if(med > .045) R.sofrendo = true; if(R.auto && R.alivio >= 4 && R.nomeQ !== 'baixa'){ const d = { ultra: 'alta', alta: 'media', media: 'baixa' }[R.nomeQ]; if(d && !R.anotou){ R.anotou = true; salvar({ medida: d }); } } }
  }

  C2D.Vista3 = {
    ok: () => sondar().ok, sondar, sugerida, carregar, criar, menor, anotar, cuidar, cortina, pref, salvar, CAMERAS, PILOTAR, ASSISTIR, QUALIDADES, ZOOMS,
    nome: id => (CAMERAS.find(c => c[0] === id) || CAMERAS[0])[1],
    opcoes: (l, v) => l.map(([k, n]) => '<option value="' + k + '"' + (k === v ? ' selected' : '') + '>' + n + '</option>').join('')
  };
})(typeof window !== 'undefined' ? window : globalThis);
