/* Corrida 2D: a tela (a camada por cima do jogo, o painel e os botões).
   Abre por cima de tudo, roda o laço (passo fixo da física, desenho a cada quadro, painel
   10 vezes por segundo) e fecha devolvendo o resumo. Os textos ficam no DOM para a
   tradução do jogo alcançar; números que mudam o tempo todo levam data-i18n-ignore. */
(function(raiz){
  const C2D = raiz.C2D;
  const { lim } = C2D;
  const $ = (r, s) => r.querySelector(s);

  /* preferências do aparelho (fora do save): câmera, assistências, tipo de controle de toque */
  const PREF_K = 'vdo_c2d';
  const PADRAO = { camera: 'perseguir', abs: true, tc: true, estab: true, direcao: true, toque: 'botoes', freioAuto: 'alto', linha: true, danosRed: true, ritmo: 1, boxAuto: true,
                   pularSC: true, limites: 'tolerante', punicoes: 'tolerante', zoom: 1.6, vibrar: true, fisica: 'simcade', cambio: 'auto' };
  /* as distâncias da câmera (1 = a antiga, a mais longe) */
  const ZOOMS = [1, 1.25, 1.6, 2.2, 2.8];
  const pref = () => {
    let p; try { p = Object.assign({}, PADRAO, JSON.parse(localStorage.getItem(PREF_K) || '{}')); } catch(e){ p = Object.assign({}, PADRAO); }
    /* o freio assistido era só ligado ou desligado; agora tem níveis */
    if(typeof p.freioAuto === 'boolean') p.freioAuto = p.freioAuto ? 'alto' : 'desligado';
    return p;
  };
  const salvarPref = p => { try { localStorage.setItem(PREF_K, JSON.stringify(p)); } catch(e){} };
  C2D.pref = pref;

  const tr = t => (raiz.VDO_I18N && raiz.VDO_I18N.text) ? raiz.VDO_I18N.text(t) : t;
  C2D.tr = tr;
  /* na carreira, o carro do treino e da classificação sai com a pintura da sua equipe, como na corrida */
  const minhaEquipe = opc => { try { return opc.gp && typeof S !== 'undefined' && S && S.team && S.team.name || ''; } catch(e){ return ''; } };
  const toqueProvavel = () => { try { return matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window; } catch(e){ return false; } };

  function html(opc){
    return `
      <canvas class="c2d-mundo"></canvas>
      <div class="c2d-hud">
        <div class="c2d-topo">
          <div class="c2d-caixa c2d-esq">
            <div class="c2d-linha"><span class="c2d-rot">${opc.tipo === 'corrida' ? 'Volta' : opc.limiteVoltas ? 'Lançadas' : 'Voltas'}</span><b class="c2d-num" data-i18n-ignore data-c2d="volta">0</b></div>
            <div class="c2d-linha c2d-pos"${opc.tipo === 'corrida' ? '' : ' hidden'}><span class="c2d-rot">Posição</span><b class="c2d-num" data-i18n-ignore data-c2d="pos">1</b></div>
            <div class="c2d-sessao"><span>${opc.titulo || 'Treino livre'}</span>${opc.gp ? ' <span class="c2d-gp">' + String(opc.gp).replace(/[<>&]/g, '') + '</span>' : ''}</div>
            ${opc.referencia ? '<div class="c2d-ref"><span class="c2d-rot">Pole dos rivais</span> <b data-i18n-ignore>' + C2D.fmtVolta(opc.referencia) + '</b></div>' : ''}
          </div>
          <div class="c2d-caixa c2d-cron">
            <b class="c2d-tempo" data-i18n-ignore data-c2d="tempo">0.000</b>
            <span class="c2d-delta" data-i18n-ignore data-c2d="delta"></span>
            <div class="c2d-setores"><i data-c2d="s0"></i><i data-c2d="s1"></i><i data-c2d="s2"></i></div>
            <div class="c2d-pares"><span class="c2d-rot">Última</span><b data-i18n-ignore data-c2d="ult">—</b><span class="c2d-rot">Melhor</span><b data-i18n-ignore data-c2d="melhor">—</b></div>
          </div>
          <canvas class="c2d-mapa"></canvas>
        </div>
        <ol class="c2d-torre" data-c2d="torre" data-i18n-ignore hidden></ol>
        <div class="c2d-bandeira" data-c2d="bandeira" hidden></div>
        <div class="c2d-aviso" data-c2d="aviso" hidden></div>
        <div class="c2d-baixo">
          <div class="c2d-rpm" data-c2d="rpm">${'<i></i>'.repeat(14)}</div>
          <div class="c2d-velo"><b class="c2d-num" data-i18n-ignore data-c2d="vel">0</b><span>km/h</span></div>
          <div class="c2d-marcha" data-i18n-ignore data-c2d="marcha">N</div>
          <div class="c2d-extra">
            <span class="c2d-pneu" data-c2d="pneu" hidden><i data-i18n-ignore data-c2d="pneuC">M</i><b data-i18n-ignore data-c2d="pneuG">0%</b></span>
            <span class="c2d-temp" data-c2d="temp" data-so="3d" title="Temperatura dos pneus" hidden><i></i><i></i><i></i><i></i></span>
            <span class="c2d-comb" data-c2d="comb" hidden><span class="c2d-rot">Comb.</span> <b data-i18n-ignore data-c2d="combV">—</b></span>
            <span class="c2d-boost" data-c2d="boost" role="button" hidden></span>
            <span class="c2d-boost c2d-ers" data-c2d="ers" role="button" hidden></span>
            <span class="c2d-danos" data-c2d="danos" hidden></span>
          </div>
        </div>
      </div>
      <button class="c2d-pausar" type="button" aria-label="Pausar">II</button>
      <button class="c3d-cam" type="button" data-so="3d" aria-label="Trocar de câmera" title="Trocar de câmera (C)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h9A1.5 1.5 0 0 1 15 8.5v7a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 3 15.5zM16.5 11l4-2.6v7.2l-4-2.6z"/></svg></button>
      <div class="c3d-cam-nome" data-so="3d" aria-live="polite" hidden></div>
      <button class="c2d-voltar" type="button" hidden>Voltar à pista</button>
      <button class="c2d-rpchip" type="button" hidden title="Ver o replay (T)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M7 2.8v4h4M10.3 9l5 3-5 3z"/></svg><span class="c2d-rpchip-t"><small>Ver o replay</small><b class="c2d-rpchip-n" data-i18n-ignore></b></span><kbd data-i18n-ignore>T</kbd></button>
      ${opc.tipo === 'corrida' ? '<button class="c2d-boxbtn" type="button" data-c2d="boxbtn">Box</button>' : ''}
      <div class="c2d-toque" hidden>
        <div class="c2d-tq-dir-grupo">
          <button class="c2d-tq c2d-tq-esq" type="button" aria-label="Esquerda">◀</button>
          <button class="c2d-tq c2d-tq-dir" type="button" aria-label="Direita">▶</button>
          <div class="c2d-faixa" hidden><span>Volante</span></div>
        </div>
        <div class="c2d-tq-ped-grupo">
          <button class="c2d-tq c2d-tq-freio" type="button">Freia</button>
          <button class="c2d-tq c2d-tq-acel" type="button">Acelera</button>
        </div>
      </div>
      <div class="c2d-luzes" hidden>${'<i></i>'.repeat(5)}</div>
      <div class="c2d-simulando" hidden><b>Simulando a corrida…</b><span data-i18n-ignore data-c2d="simVolta"></span></div>
      <div class="c2d-cortina" hidden aria-live="polite"><div class="c2d-cortina-tx"><b data-i18n-ignore data-c2d="scTitulo">SAFETY CAR</b><span data-c2d="scMotivo"></span><span data-c2d="scSub"></span><span class="c2d-cortina-barra"><i data-c2d="scBarra"></i></span><small><span>Volta</span> <span data-i18n-ignore data-c2d="scVolta"></span></small><div class="c2d-vm-pneus" hidden></div></div></div>
      <div class="c2d-contagem" hidden><span>Relargada em</span><b data-i18n-ignore data-c2d="contagem">3</b></div>
      <div class="c2d-resultado" hidden>
        <div class="c2d-menu-caixa c2d-res-caixa">
          <h2 data-c2d="resTitulo">Resultado</h2>
          <p class="c2d-res-sub" data-c2d="resSub"></p>
          <div class="c2d-res-tabela" data-c2d="resTabela" data-i18n-ignore></div>
          <button class="c2d-btn c2d-btn-ouro" data-m="concluir" type="button">${opc.textoConcluir || 'Continuar'}</button>
        </div>
      </div>
      <div class="c2d-menu" hidden>
        <div class="c2d-menu-caixa">
          <h2>${opc.rede ? 'Menu' : 'Pausa'}</h2>
          ${opc.rede ? '<p class="c2d-rede-nota" style="margin:-4px 0 10px;font-size:13px;opacity:.8">A corrida não para no multiplayer: com o menu aberto, a equipe leva o seu carro.</p>' : ''}
          <button class="c2d-btn c2d-btn-ouro" data-m="continuar" type="button">Continuar</button>
          ${opc.rede ? '<button class="c2d-btn" data-m="simular" type="button">Pedir para pular até o fim</button>' : opc.tipo === 'corrida' ? '<button class="c2d-btn" data-m="simular" type="button">Simular até a bandeirada</button>' : opc.aoFim ? '' : '<button class="c2d-btn" data-m="reiniciar" type="button">Recomeçar</button>'}
          <div class="c2d-opcoes">
            <label class="c2d-op-sel">Freio assistido <select data-o="freioAuto"><option value="desligado">Desligado</option><option value="leve">Leve</option><option value="medio">Médio</option><option value="alto">Alto</option></select></label>
            <small class="c2d-freio-info" style="display:block;opacity:.72;font-size:12px;line-height:1.35;margin:-2px 0 6px"></small>
            <label><input type="checkbox" data-o="linha"> Linha de trajetória</label>
            <label><input type="checkbox" data-o="danosRed"> Danos reduzidos no meu carro</label>
            <label><input type="checkbox" data-o="boxAuto"> Box automático (a equipe chama)</label>
            ${opc.rede ? '' : `<label><input type="checkbox" data-o="pularSC"> Pular o safety car (avança até a relargada)</label>
            <label class="c2d-op-sel">Limites de pista <select data-o="limites"><option value="tolerante">Tolerante</option><option value="rigoroso">Rigoroso</option><option value="desligado">Desligado</option></select></label>
            <label class="c2d-op-sel">Punições (regras da época) <select data-o="punicoes"><option value="tolerante">Tolerante</option><option value="rigoroso">Rigoroso</option><option value="desligado">Desligado</option></select></label>`}
            <small class="c2d-pun-info" style="display:block;opacity:.72;font-size:12px;line-height:1.35;margin:-2px 0 6px"></small>
            ${!C2D.Vista3 || !C2D.Vista3.ok() ? '' : `<label class="c2d-op-sel">Visual da corrida <select data-o="vista"><option value="3d">3D</option><option value="2d">2D, vista de cima</option></select></label>
            <label class="c2d-op-sel" data-so="3d">Câmera <select data-o="camera3">${C2D.Vista3.opcoes(C2D.Vista3.CAMERAS.filter(c => C2D.Vista3.PILOTAR.indexOf(c[0]) >= 0))}</select></label>
            <label class="c2d-op-sel" data-so="3d">Qualidade do 3D <select data-o="qualidade3">${C2D.Vista3.opcoes(C2D.Vista3.QUALIDADES)}</select></label>
            ${opc.rede ? '' : `<label class="c2d-op-sel" data-so="3d">Física do seu carro <select data-o="fisica"><option value="simcade">Simcade</option><option value="simples">Simples</option></select></label>
            <label class="c2d-op-sel" data-so="3d">Câmbio <select data-o="cambio"><option value="auto">Automático</option><option value="manual">Manual</option></select></label>`}
            <label data-so="3d"><input type="checkbox" data-o="borrao3"> Borrão de movimento</label>
            <label data-so="3d"><input type="checkbox" data-o="balanco3"> Câmera balança com o carro</label>`}
            <label class="c2d-op-sel" data-so="2d">Distância da câmera <select data-o="zoom"><option value="2.8">Colada no carro</option><option value="2.2">Bem perto</option><option value="1.6">Perto</option><option value="1.25">Média</option><option value="1">Longe</option></select></label>
            ${opc.rede ? '' : '<label class="c2d-op-sel">Velocidade do jogo <select data-o="ritmo"><option value="1">100%</option><option value="0.85">85%</option><option value="0.7">70%</option></select></label>'}
            <label><input type="checkbox" data-o="abs"> Freio ABS</label>
            <label><input type="checkbox" data-o="tc"> Controle de tração</label>
            <label><input type="checkbox" data-o="estab"> Controle de estabilidade</label>
            <label><input type="checkbox" data-o="direcao"> Direção progressiva</label>
            <label data-so="2d"><input type="checkbox" data-o="norte"> Mapa fixo (norte para cima)</label>
            <label><input type="checkbox" data-o="faixa"> Toque: faixa de volante</label>
            <label><input type="checkbox" data-o="vibrar"> Vibração do controle</label>
          </div>
          <button class="c2d-btn" data-m="controle" type="button">Volante e controle</button>
          <button class="c2d-btn" data-m="garagem" type="button">Garagem: ver todos os carros</button>
          <p class="c2d-ajuda" data-so="2d">Teclado: setas ou WASD · Shift: ultrapassagem · R: voltar à pista · C: câmera · T: replay · P ou Esc: pausa. Controle: alavanca, gatilhos, Start.</p>
          <p class="c2d-ajuda" data-so="3d">Teclado: setas ou WASD · Shift: ultrapassagem · C: troca de câmera · V: olhar para trás · R: voltar à pista · T: replay · P ou Esc: pausa. Controle: alavanca, gatilhos, Select troca de câmera, LB olha para trás, seta para cima abre o replay, Start.</p>
          <p class="c2d-ajuda" data-so="3d">Câmbio manual: X sobe e Z reduz a marcha. No controle, RB sobe e LB reduz (olhar para trás passa para o clique da alavanca direita).</p>
          <button class="c2d-btn c2d-btn-sair" data-m="sair" type="button">${opc.textoSair || 'Sair do treino'}</button>
        </div>
      </div>`;
  }

  C2D.Tela = {
    aberta: null,

    /* abre um treino livre (a fase do protótipo): opc { trkId, ano, sk, nivel, nome, cor, titulo, aoFim } */
    abrirTreino(opc){ return C2D.Tela.abrir(Object.assign({ tipo: 'treino' }, opc || {})); },
    /* a garagem: todos os carros do catálogo (estilos2d.js), por família, na mesma escala,
       com o nome do carro de verdade e os campeonatos e anos em que ele correu */
    garagem(){
      if(document.getElementById('c2dGaragem')) return;
      const E = C2D.Estilos;
      const el = document.createElement('div');
      el.id = 'c2dGaragem'; el.className = 'c2d c2d-garagem'; el.style.zIndex = 9100;
      el.innerHTML = '<div class="c2d-gar-topo"><h2>Garagem</h2><p>Os carros de todas as categorias do modo piloto, cada um com o chassi e a época dele. Todos na mesma escala.</p>'
        + '<input class="c2d-gar-busca" type="search" placeholder="Procurar carro ou campeonato" aria-label="Procurar carro ou campeonato">'
        + '<button class="c2d-btn" type="button" data-fechar>Fechar</button></div><div class="c2d-gar-lista"></div>';
      document.body.appendChild(el);
      C2D.Tela.fundoParado(true);
      let obs = null;
      const fechar = () => { if(obs) obs.disconnect(); el.remove(); if(!C2D.Tela.aberta) C2D.Tela.fundoParado(false); };
      el.querySelector('[data-fechar]').addEventListener('click', fechar);
      const lista = el.querySelector('.c2d-gar-lista');
      const pinturas = [['#e2231a', 'Rossa'], ['#00a19c', 'Verde Água'], ['#1e41ff', 'Azul Real'], ['#ff8000', 'Laranja'], ['#f2f2f2', 'Branca'], ['#2b4562', 'Marinho'], ['#f5d000', 'Amarela'], ['#006f62', 'Verde']];
      const usos = E.usos();
      const grupos = new Map(E.GRUPOS.map(([n]) => [n, []]));
      Object.keys(E.DEF).filter(est => !E.DEF[est].oculto).forEach(est => { const gn = E.grupoDe(est); if(!grupos.has(gn)) grupos.set(gn, []); grupos.get(gn).push(est); });
      const cards = [];
      /* o desenho de cada cartão só quando ele aparece na tela */
      const desenhar = card => {
        if(card._feito) return; card._feito = true;
        const est = card._est, k = card._k, d = E.DEF[est], cv = card.querySelector('canvas');
        const dpr = Math.min(2, devicePixelRatio || 1), W = 340, H = 168;
        cv.width = W * dpr; cv.height = H * dpr;
        const g = cv.getContext('2d'); g.scale(dpr, dpr);
        const terra = /^(midget|sprint|late-model-terra|jalopy)/.test(est);
        g.fillStyle = C2D.Cenario ? C2D.Cenario.padrao(g, terra ? 'terra' : 'asfalto', 1) : '#383b40'; g.fillRect(0, 0, W, H);
        const dm = E.dims(est) || { comp: 4.5, larg: 1.9 };
        /* a mesma escala para todos: dá para ver o kart pequeno e o NASCAR enorme */
        const esc = (W - 40) / 6.1;
        for(let q = 0; q < 2; q++){
          const [cor, eq] = pinturas[(k * 3 + q * 5) % pinturas.length];
          const car = { sp: { comp: dm.comp, larg: dm.larg, estilo: est }, cor, eq: eq + k, id: eq + k, num: (k * 7 + q * 13) % 90 + 3, me: q === 1 };
          const sp = C2D.Arte.carro(car, ['S', 'M'][q]), sb = C2D.Arte.sombra(car);
          const cx = W / 2, cy = H / 4 + q * H / 2;
          g.save(); g.translate(cx + 3, cy + 3); g.globalAlpha = .7; g.drawImage(sb.cv, -sb.w / 2 * esc, -sb.h / 2 * esc, sb.w * esc, sb.h * esc); g.restore();
          g.drawImage(sp.cv, cx - sp.w / 2 * esc, cy - sp.h / 2 * esc, sp.w * esc, sp.h * esc);
        }
        if(d && d.dims){ g.font = '600 11px Archivo, system-ui, sans-serif'; g.fillStyle = 'rgba(255,255,255,.55)'; g.textAlign = 'right'; g.fillText(d.dims[0].toFixed(1) + ' m', W - 10, H - 8); }
      };
      obs = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ desenhar(e.target); obs.unobserve(e.target); } }), { root: el, rootMargin: '300px' }) : null;
      let k = 0;
      for(const [gn, ests] of grupos){
        if(!ests.length) continue;
        const sec = document.createElement('section'); sec.className = 'c2d-gar-grupo';
        const h = document.createElement('h3'); h.textContent = gn; sec.appendChild(h);
        const grade = document.createElement('div'); grade.className = 'c2d-gar-grade'; sec.appendChild(grade);
        ests.sort((a, b) => E.anoDe(a) - E.anoDe(b));
        for(const est of ests){
          const d = E.DEF[est], lu = usos[est] || [];
          const card = document.createElement('div'); card.className = 'c2d-gar-card'; card._est = est; card._k = k++;
          card.appendChild(document.createElement('canvas'));
          const tit = document.createElement('b'); tit.textContent = d.nome || est; card.appendChild(tit);
          const us = document.createElement('div'); us.className = 'c2d-gar-usos';
          lu.slice(0, 6).forEach(u => {
            const s = document.createElement('span');
            const n = document.createElement('span'); n.textContent = u.n; s.appendChild(n);
            s.appendChild(document.createTextNode(' ' + (u.de === u.ate ? u.de : u.de + '–' + u.ate)));
            us.appendChild(s);
          });
          if(lu.length > 6){ const s = document.createElement('span'); s.textContent = '+' + (lu.length - 6); us.appendChild(s); }
          /* os carros só das categorias de base: os degraus da escada em que eles aparecem */
          if(!lu.length) (d.esc || []).forEach(([n, de, ate]) => {
            const s = document.createElement('span');
            const b = document.createElement('span'); b.textContent = n; s.appendChild(b);
            if(de) s.appendChild(document.createTextNode(' ' + de + '–' + ate));
            us.appendChild(s);
          });
          card.appendChild(us);
          card._busca = ((d.nome || '') + ' ' + lu.map(u => u.n).concat((d.esc || []).map(x => x[0])).join(' ')).toLowerCase();
          grade.appendChild(card); cards.push(card);
          if(obs) obs.observe(card); else desenhar(card);
        }
        lista.appendChild(sec);
      }
      /* a busca: pelo nome do carro ou pelo campeonato (também no texto mostrado, já traduzido) */
      el.querySelector('.c2d-gar-busca').addEventListener('input', ev => {
        const t = ev.target.value.trim().toLowerCase();
        cards.forEach(c => { c.hidden = !!t && c._busca.indexOf(t) < 0 && c.textContent.toLowerCase().indexOf(t) < 0; });
        lista.querySelectorAll('.c2d-gar-grupo').forEach(s => { s.hidden = !s.querySelector('.c2d-gar-card:not([hidden])'); });
      });
      C2D.Tela._garagem = { el, cards, desenhar };
    },
    /* corrida: opc { trkId, ano, sk, nivel, voltas, carros (C2D.Corrida.montarGrid), titulo, aoFim(res, notasDe, S) } */
    abrirCorrida(opc){ return C2D.Tela.abrir(Object.assign({ tipo: 'corrida', titulo: 'Corrida', textoSair: 'Abandonar a corrida' }, opc || {})); },
    abrir(opc){
      if(C2D.Tela.aberta) C2D.Tela.fechar(true);
      opc = Object.assign({ trkId: 'br_int', ano: 2024, sk: 'f1', nivel: 0, cor: '#e2231a', tipo: 'treino' }, opc || {});
      const p = pref();
      const el = document.createElement('div');
      el.id = 'c2d'; el.className = 'c2d';
      el.innerHTML = html(opc);
      document.body.appendChild(el);
      C2D.Tela.fundoParado(true);
      const T = { el, opc, p, rodando: true, pausa: false, raf: 0, ultHud: 0, rel: C2D.Relogio(), resumo: null };
      C2D.Tela.aberta = T;
      /* monta a sessão depois de pintar a camada (a pista leva uns décimos para ficar pronta) */
      el.classList.add('c2d-carregando');
      const carg = document.createElement('div'); carg.className = 'c2d-carga'; carg.textContent = 'Preparando a pista…'; el.appendChild(carg); T.carga = carg;
      setTimeout(() => {
        try { C2D.Tela.montar(T); }
        catch(e){ console.error(e); C2D.Tela.fechar(); if(typeof UI !== 'undefined' && UI.toast) UI.toast('Não deu para abrir a corrida 2D nesta pista.'); }
      }, 30);
      return T;
    },

    montar(T){
      const { el, opc, p } = T;
      const assist = { abs: p.abs, tc: p.tc, estab: p.estab, direcao: p.direcao, freioAuto: C2D.Assist.nivel(p.freioAuto) };
      const carros = (opc.carros || [{ id: 'ME', me: true, nome: opc.nome || 'Você', cor: opc.cor }]).map(o => o.me ? Object.assign({ eq: minhaEquipe(opc) }, o, { assist, danoMult: p.danosRed ? .3 : 1, boxAuto: !!p.boxAuto }) : o);
      /* no multiplayer (rede2d.js) a sessão é a da rede: os outros carros são fantoches e o relógio é o da sala */
      const S = T.S = opc.rede ? opc.rede.sessao(carros) : C2D.Sessao.criar({ trkId: opc.trkId, ano: opc.ano, sk: opc.sk, nivel: opc.nivel, cat: opc.cat, tipo: opc.tipo, semente: opc.semente || 7,
        voltas: opc.voltas, w: opc.w || 0, carros, boxes: opc.boxes, clima: opc.clima, limites: p.limites, punicoes: p.punicoes });
      if(opc.rede){ T.rel = opc.rede.relogio; T.escala = 1; }
      /* a corrida que você pilota guarda os quadros e os momentos do replay (replay2d.js) */
      if(S.tipo === 'corrida' && !opc.rede && C2D.Replay) C2D.Replay.comecar(S);
      C2D.Tela.infoPunicoes(T); C2D.Tela.infoFreio(T);
      /* o grafismo da categoria e da época (hud2d.js): o tema vai no elemento, o CSS faz o resto */
      const H = T.hud = C2D.Hud.de(opc.sk, opc.ano, opc.nivel, S.P.kart);
      el.dataset.hud = H.id; el.dataset.hudFam = H.fam; el.dataset.torre = H.torre.modo;
      C2D.Hud.numeros(S.carros);
      T.abrev = new Map(S.carros.map(c => [c, H.torre.nome === 'sobrenome' ? C2D.Hud.sobrenome(c.nome || c.id) : C2D.Tela.abreviar(c.nome || c.id)]));
      T.linhasTorre = [];
      T.escala = opc.rede ? 1 : +p.ritmo || 1;
      /* quem desenha: o 2D (render2d.js) na hora, ou o 3D (vista3d.js), que leva uns segundos para montar a pista */
      if(C2D.Tela.quer3D(T)) return C2D.Tela.pintor3D(T).then(ok => { if(C2D.Tela.aberta !== T) return; if(!ok) C2D.Tela.pintor2D(T); C2D.Tela.ligar(T); });
      C2D.Tela.pintor2D(T);
      C2D.Tela.ligar(T);
    },

    /* a corrida desta tela é em 3D? (a escolha vem da porta de entrada, corrida2d.js; no multiplayer cada jogador escolhe a da tela dele, na sala) */
    quer3D(T){
      const o = T.opc; if(!C2D.Vista3) return false;
      const quer = o.tres != null ? !!o.tres : !!(raiz.Corrida2D && raiz.Corrida2D.em3d);
      if(quer && !C2D.Vista3.ok()){ if(typeof UI !== 'undefined' && UI.toast) UI.toast('Este aparelho não abre o 3D: a corrida segue em 2D.'); return false; }
      return quer;
    },
    /* um canvas novo no lugar do antigo: o mesmo não serve para os dois desenhos */
    telaNova(T){
      const v = $(T.el, '.c2d-mundo'), n = document.createElement('canvas'); n.className = 'c2d-mundo'; v.replaceWith(n);
      n.addEventListener('wheel', ev => { ev.preventDefault(); C2D.Tela.acao(T, ev.deltaY < 0 ? 'zoomMais' : 'zoomMenos'); }, { passive: false });
      return n;
    },
    pintor2D(T){
      const { p, S } = T, velho = T.tres && T.R; T.tres = false; T.el.dataset.vista = '2d'; delete T.el.dataset.cam;
      if(velho) try { velho.fim(); } catch(e){ console.warn(e); }
      T.R = C2D.Render.criar(C2D.Tela.telaNova(T), S.P, { camera: p.camera });
      T.R.S = S; T.R.linha = !!p.linha; T.R.zoom = +p.zoom || 1.6;
    },
    /* monta o 3D atrás da tela de carregamento; devolve falso se o aparelho não deu conta */
    async pintor3D(T, qualidade){
      const { p, S, opc, el } = T, tema = C2D.Temas && C2D.Temas.de ? C2D.Temas.de(S.P) : null;
      let carg = T.carga; if(!carg || !carg.isConnected){ carg = T.carga = document.createElement('div'); carg.className = 'c2d-carga'; el.appendChild(carg); }
      const co = C2D.Vista3.cortina(carg, S.P, opc.gp || (tema && tema.nome) || ''); el.dataset.vista = '3d'; T.montando = true;
      await new Promise(ok => setTimeout(ok, 40));
      try {
        const R0 = {}; const R = await C2D.Vista3.criar(() => C2D.Tela.telaNova(T), S.P, S, { qualidade, sk: opc.sk, ano: opc.ano, nivel: opc.nivel, semente: opc.semente, prog: co.passo, aoCair: () => C2D.Tela.caiu3D(T, R0.R) });
        R0.R = R; T.montando = false;
        if(C2D.Tela.aberta !== T || R.caiu){ try { R.fim(); } catch(e){} return false; }
        T.R = R; T.tres = true; R.linha = !!p.linha; el.dataset.painel = R.temPainel && R.temPainel(S.eu) ? '1' : ''; C2D.Tela.camera3(T, R.modo, true);
        return true;
      } catch(e){
        console.error('3D', e); T.montando = false; el.dataset.vista = '2d';
        if(typeof UI !== 'undefined' && UI.toast) UI.toast('O 3D não abriu neste aparelho: a corrida segue em 2D.');
        return false;
      }
    },
    /* a placa de vídeo desistiu no meio da corrida: na primeira vez o 3D reabre mais leve, em pausa;
       se cair de novo, a corrida continua em 2D, no mesmo ponto */
    async caiu3D(T, R){
      if(C2D.Tela.aberta !== T || !T.tres || T.montando || (R && R !== T.R)) return;
      const q = T.caiu3 ? null : C2D.Vista3.menor(T.R.nomeQ); T.caiu3 = true;
      if(q){
        cancelAnimationFrame(T.raf); C2D.Vista3.anotar(q); C2D.Tela.pintor2D(T); if(!T.pausa) C2D.Tela.pausar(T, true);
        const ok = await C2D.Tela.pintor3D(T, q); if(C2D.Tela.aberta !== T) return;
        if(!ok) C2D.Tela.pintor2D(T);
        if(T.carga) T.carga.remove(); T.ultQ = null; T.raf = requestAnimationFrame(T.laco); C2D.Tela.mostrarVista(T);
        if(ok && typeof UI !== 'undefined' && UI.toast) UI.toast('Faltou memória de vídeo: o 3D voltou mais leve.');
        return;
      }
      C2D.Tela.pintor2D(T); C2D.Tela.mostrarVista(T);
      if(typeof UI !== 'undefined' && UI.toast) UI.toast('A placa de vídeo parou de desenhar o 3D: a corrida continua em 2D.');
    },
    /* troca o visual com a corrida aberta (na pausa) */
    async trocarVista(T, v){
      const quer = v === '3d'; if(T.montando || quer === !!T.tres) return;
      if(T.opc.rede && T.opc.rede.vista) T.opc.rede.vista(v);
      if(raiz.Corrida2D) raiz.Corrida2D.em3d = quer;
      if(!quer) C2D.Tela.pintor2D(T);
      else {
        cancelAnimationFrame(T.raf); const antes = T.R; const ok = await C2D.Tela.pintor3D(T); if(C2D.Tela.aberta !== T) return;
        if(!ok){ T.R = antes; C2D.Tela.pintor2D(T); }
        if(T.carga) T.carga.remove(); T.ultQ = null; T.raf = requestAnimationFrame(T.laco);
      }
      C2D.Tela.mostrarVista(T);
    },
    /* a pausa mostra o visual, a câmera e a qualidade que estão valendo */
    mostrarVista(T){
      C2D.Tela.fisica(T);
      const q = C2D.Vista3 ? C2D.Vista3.pref() : null, v = { vista: T.tres ? '3d' : '2d', camera3: T.tres ? T.R.modo : q && q.camera, qualidade3: q && q.qualidade, borrao3: q && q.borrao !== false, balanco3: q && q.balanco !== false };
      for(const k in v){ const i = T.el.querySelector('[data-o="' + k + '"]'); if(i){ if(i.type === 'checkbox') i.checked = !!v[k]; else i.value = v[k]; } }
    },
    /* a física do seu carro: na visão 3D, a simcade (simcade2d.js); na 2D e no multiplayer, a mesma dos rivais */
    fisica(T){
      const c = T.S && T.S.eu; if(!c) return; c.sim = !!(T.tres && !T.opc.rede && C2D.Sim && T.p.fisica !== 'simples'); if(!c.sim) c.simE = null;
      c.manual = c.sim && T.p.cambio === 'manual' && c.sp.marchas > 1; if(T.E) T.E.manual = c.manual;
    },
    /* a câmera do 3D: guarda a escolha e diz o nome dela por um instante */
    camera3(T, id, calado){
      id = T.R.usarCamera(id); T.el.dataset.cam = id;
      if(calado) return; C2D.Vista3.salvar({ camera: id }); C2D.Tela.mostrarVista(T);
      const n = $(T.el, '.c3d-cam-nome'); if(!n) return; n.textContent = C2D.Vista3.nome(id); n.hidden = false; n.classList.remove('entra'); void n.offsetWidth; n.classList.add('entra');
      clearTimeout(T.camT); T.camT = setTimeout(() => { n.hidden = true; }, 1700);
    },
    marcar(T, c){ if(T.tres) T.R.marcar(c); else C2D.Render.marcar(T.R, c); },
    desenhar(T, alfa, dt){ if(T.tres){ T.R.tras = !!(T.E && (T.E.tec.tras || (T.E.pad && T.E.pad.tras))); T.R.quadro(T.S.carros, T.S.eu, alfa, dt); } else C2D.Render.quadro(T.R, T.S.carros, T.S.eu, alfa, dt); },
    redesenhar(T){ if(T.tres) T.R.redimensionar(); else C2D.Render.redimensionar(T.R); },

    /* o painel, os comandos e o laço: igual nos dois visuais */
    ligar(T){
      const { el, opc, p, S } = T;
      const R3 = C2D.Vista3 ? C2D.Vista3.pref() : null; if(R3) C2D.Tela.mostrarVista(T);
      /* a dica da largada: quais ajudas estão ligadas e onde mudar */
      T.dicaAte = (p.freioAuto !== 'desligado' || p.linha) ? 9 : 0;
      /* (no multiplayer a largada espera esta tela: só agora, com a pista na frente do jogador, ela está pronta) */
      if(opc.rede && opc.rede.pronto) opc.rede.pronto();
      T.M = C2D.Render.minimapa($(el, '.c2d-mapa'), S.P);
      T.E = C2D.Entrada.criar({ aoUma: a => C2D.Tela.acao(T, a) });
      C2D.Tela.fisica(T);
      /* os elementos do painel */
      T.h = {}; el.querySelectorAll('[data-c2d]').forEach(n => T.h[n.dataset.c2d] = n);
      T.rpm = Array.from(el.querySelectorAll('.c2d-rpm i'));
      /* toque */
      const tq = $(el, '.c2d-toque');
      C2D.Entrada.botao(T.E, $(el, '.c2d-tq-esq'), 'esq');
      C2D.Entrada.botao(T.E, $(el, '.c2d-tq-dir'), 'dir');
      C2D.Entrada.botao(T.E, $(el, '.c2d-tq-freio'), 'freio');
      C2D.Entrada.botao(T.E, $(el, '.c2d-tq-acel'), 'acel');
      /* os indicadores de DRS, KERS, ERS e turbo também são botões (no celular não há teclado) */
      if(T.h.boost) C2D.Entrada.botao(T.E, T.h.boost, 'boost');
      if(T.h.ers) C2D.Entrada.botao(T.E, T.h.ers, 'ers');
      C2D.Entrada.faixaVolante(T.E, $(el, '.c2d-faixa'));
      const usarToque = v => { tq.hidden = !v; el.classList.toggle('c2d-com-toque', !!v); };
      usarToque(toqueProvavel());
      el.addEventListener('pointerdown', ev => { if(ev.pointerType === 'touch') usarToque(true); }, true);
      C2D.Tela.aplicarFaixa(T);
      $(el, '.c2d-pausar').addEventListener('click', () => C2D.Tela.acao(T, 'pausa'));
      $(el, '.c3d-cam').addEventListener('click', ev => { ev.currentTarget.blur(); C2D.Tela.acao(T, 'camera'); });
      $(el, '.c2d-voltar').addEventListener('click', () => { C2D.Sessao.voltarPista(T.S, T.S.eu); });
      $(el, '.c2d-rpchip').addEventListener('click', ev => { ev.currentTarget.blur(); if(T.oferta) C2D.Tela.replay(T, T.oferta); });
      const bb = $(el, '.c2d-boxbtn'); if(bb) bb.addEventListener('click', () => C2D.Tela.acao(T, 'box'));
      el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => C2D.Tela.menu(T, b.dataset.m)));
      el.querySelectorAll('[data-o]').forEach(i => {
        const k = i.dataset.o;
        if(k === 'vista' || /3$/.test(k)){ i.addEventListener('change', () => C2D.Tela.opcao3(T, k, i.type === 'checkbox' ? i.checked : i.value)); return; }
        if(i.tagName === 'SELECT'){ i.value = String(p[k]); i.addEventListener('change', () => C2D.Tela.opcao(T, k, /^(limites|punicoes|fisica|cambio|freioAuto)$/.test(k) ? i.value : +i.value)); return; }
        i.checked = k === 'norte' ? p.camera === 'norte' : k === 'faixa' ? p.toque === 'faixa' : !!p[k];
        i.addEventListener('change', () => C2D.Tela.opcao(T, k, i.checked));
      });
      /* aba no fundo: pausa */
      /* (no multiplayer a corrida não para: a sala assume o carro enquanto a aba está escondida) */
      T.visib = () => { if(document.hidden && !opc.rede) C2D.Tela.pausar(T, true); };
      document.addEventListener('visibilitychange', T.visib);
      T.redim = () => { C2D.Tela.redesenhar(T); T.M = C2D.Render.minimapa($(el, '.c2d-mapa'), S.P); };
      window.addEventListener('resize', T.redim);
      el.classList.remove('c2d-carregando'); if(T.carga) T.carga.remove();
      $(el, '.c2d-luzes').hidden = S.estado !== 'luzes';
      const laco = T.laco = agora => {
        if(!T.rodando) return;
        T.raf = requestAnimationFrame(laco);
        C2D.Tela.quadro(T, agora);
      };
      T.raf = requestAnimationFrame(laco);
    },

    quadro(T, agora){
      const S = T.S;
      /* assistindo a um momento: a simulação para e o replay manda na pista (replay2d.js) */
      if(T.rep){ T.ultQ = agora; C2D.Replay.quadro(T.rep, agora); return; }
      const dtReal = T.ultQ ? Math.min(.1, (agora - T.ultQ) / 1000) : .016;
      T.ultQ = agora;
      if(T.simulando){
        S.vermUI = false;
        /* até a bandeirada, sem desenhar cada passo: uns segundos de corrida por quadro */
        const fim = performance.now() + 14;
        while(!S.acabou && performance.now() < fim) for(let k = 0; k < 60 && !S.acabou; k++) C2D.Sessao.passo(S, null, C2D.DT);
        T.rel.zerar();
        if(T.h.simVolta) T.h.simVolta.textContent = (S.lider ? Math.min(S.N, S.lider.voltas + 1) : 1) + ' / ' + S.N;
        if(S.acabou){ T.simulando = false; T.el.querySelector('.c2d-simulando').hidden = true; }
      } else if(T.contagem > 0 && !T.pausa){
        /* a relargada: tudo parado por três segundos, depois a bandeira verde é sua */
        const dt = T.ultQc ? Math.min(.1, (agora - T.ultQc) / 1000) : 0; T.ultQc = agora;
        T.contagem -= dt; T.rel.zerar();
        /* (os décimos a mais são da cortina saindo: o número começa no 3) */
        const n = Math.max(1, Math.min(3, Math.ceil(T.contagem)));
        if(T.h.contagem.textContent !== String(n)) T.h.contagem.textContent = String(n);
        if(T.contagem <= 0){ T.el.querySelector('.c2d-contagem').hidden = true; if(!T.semVerde) T.verdeAte = S.t + 3; T.semVerde = false; T.ultQc = null; }
      } else if(T.vermTela){
        /* a corrida parada com bandeira vermelha: a escolha do pneu, e o relógio que recomeça sozinho */
        T.rel.zerar();
        if(!T.pausa) C2D.Tela.andarVermelha(T, dtReal);
      } else if(T.pulandoSC && !T.pausa){
        /* safety car: atrás da cortina a corrida anda sem desenhar até a relargada, com o seu
           carro seguindo o pelotão (ninguém vê o jogo acelerado) */
        /* (enquanto a cortina entra, pouco por quadro para a animação ficar lisa; fechada, o máximo) */
        const fim = performance.now() + (agora - T.scDesde > 420 ? 75 : 10);
        /* atrás do safety car todo mundo anda devagar e em fila: o passo pode ser de 60 Hz (metade do custo) */
        while((S.sc || S.vsc) && !S.acabou && performance.now() < fim) for(let k = 0; k < 40 && (S.sc || S.vsc); k++) C2D.Sessao.passo(S, null, C2D.DT * 2);
        T.rel.zerar();
        C2D.Tela.progressoSC(T);
        if((!(S.sc || S.vsc) || S.acabou) && agora - T.scDesde > 1400) C2D.Tela.fimSC(T);
      } else if(!T.pausa && !T.fimMostrado){
        /* a cortina só abre quando o jogador já está na fila do safety car */
        if(S.tipo === 'corrida' && T.p.pularSC && !T.opc.rede && (S.sc || S.vsc) && S.eu.estado === 'pista' && !S.acabou){
          T.filaSC = T.filaSC || {};
          if(C2D.Corrida.naFilaSC(S, S.eu, dtReal, T.filaSC, T.R.scS)){ T.filaSC = null; C2D.Tela.inicioSC(T); }
        } else T.filaSC = null;
        S.vermUI = !T.opc.rede;
        if(S.verm && S.verm.fase === 'parada'){ C2D.Tela.inicioVermelha(T); return; }
        const n = T.rel.quadro(agora, T.escala);
        const nivelF = T.tres ? C2D.Controle.conf().firme : 0;
        for(let k = 0; k < n; k++){
          const inp = C2D.Entrada.ler(T.E, C2D.DT, S.eu.v, S.eu.sp, C2D.Assist.firmeza(S, S.eu, nivelF, T.E.steer));
          C2D.Sessao.passo(S, inp, C2D.DT);
          for(const c of S.carros) if(c.v > 1 && !c.fantasma || c.batida > 3) C2D.Tela.marcar(T, c);
          C2D.Entrada.sente(T.E, S.eu);
        }
        C2D.Entrada.tremer(T.E, T.p.vibrar !== false && !S.acabou);
      } else T.rel.zerar();
      if(S.tipo === 'corrida' && S.acabou && !T.fimMostrado) C2D.Tela.mostrarResultado(T);
      if(T.opc.limiteVoltas && S.eu.voltas >= T.opc.limiteVoltas && !T.fimSessao){
        T.fimSessao = true;
        C2D.Tela.mostrarAviso(T.h.aviso, isFinite(S.eu.melhor) ? 'Sessão encerrada · melhor volta ' + C2D.fmtVolta(S.eu.melhor) : 'Sessão encerrada · sem volta válida', 'info');
        setTimeout(() => { if(C2D.Tela.aberta === T) C2D.Tela.fechar(); }, 1800);
      }
      /* com a cortina fechada não precisa desenhar a pista */
      const coberto = (T.pulandoSC || T.vermTela) && agora - T.scDesde > 420;
      /* (parado na pausa ou no resultado, o 3D não precisa redesenhar 60 vezes por segundo) */
      const parado = T.tres && (T.pausa || T.fimMostrado), folga = parado && agora - (T.ultParado || 0) < 90;
      if(!coberto && !folga){ if(parado) T.ultParado = agora; C2D.Tela.desenhar(T, T.pausa ? 1 : T.rel.alfa, T.pausa ? 0 : dtReal); }
      if(T.tres){ if(!T.pausa && !T.simulando && !T.pulandoSC && !T.vermTela && !T.fimMostrado) C2D.Vista3.cuidar(T.R, dtReal); }
      else {
      /* aparelho fraco: a resolução cai até o desenho caber no quadro */
      const tm = T.R.tempos;
      if(tm.length >= 90 && !T.pausa){
        const media = tm.reduce((a, b) => a + b, 0) / tm.length;
        if(media > 11 && T.R.escala > .55){ T.R.escala = Math.max(.55, T.R.escala - .15); T.R.tempos.length = 0; C2D.Render.redimensionar(T.R); }
      }
      /* o intervalo real entre os quadros (inclui a pintura na placa de vídeo, que o tempo do JS
         não vê): abaixo de ~45 quadros por segundo por dois segundos seguidos, a resolução cai */
      if(!T.pausa && !T.simulando && !T.pulandoSC && !T.vermTela && dtReal > 0 && dtReal < .25){
        const iv = T.intervalos = T.intervalos || [];
        iv.push(dtReal); if(iv.length > 120) iv.shift();
        if(iv.length >= 120 && T.R.escala > .7){
          const ord = iv.slice().sort((a, b) => a - b), med = ord[60];
          if(med > .022){ T.R.escala = Math.max(.7, T.R.escala - .15); iv.length = 0; C2D.Render.redimensionar(T.R); }
        }
      }
      }
      if(agora - T.ultHud > 100){ T.ultHud = agora; C2D.Tela.painel(T); if(!T.pausa && !T.fimMostrado) C2D.Tela.oferecer(T, agora); }
    },

    painel(T){
      const S = T.S, c = S.eu, h = T.h;
      const vel = Math.round(Math.max(0, c.vx) * 3.6);
      const set = (k, v) => { if(h[k] && h[k].__v !== v){ h[k].__v = v; h[k].textContent = v; } };
      set('vel', String(vel));
      set('marcha', c.re ? 'R' : c.sp.marchas <= 1 ? (c.vx > .5 ? 'D' : 'N') : (c.vx < .3 ? 'N' : String(c.marcha)));
      const fr = c.sp.rpm ? lim(c.rpm / c.sp.rpm, 0, 1) : lim(c.vx / c.sp.vmax, 0, 1);
      const acesas = Math.round(fr * T.rpm.length);
      T.rpm.forEach((n, i) => { const on = i < acesas; if(n.__on !== on){ n.__on = on; n.classList.toggle('on', on); } });
      if(S.tipo === 'corrida'){
        set('volta', Math.min(S.N, Math.max(1, c.voltas + 1)) + '/' + S.N);
        set('pos', (c.pos || 1) + '/' + S.carros.length);
        C2D.Tela.torre(T);
        const band = S.bandeira === 'quadriculada' ? (c.estado === 'chegou' ? 'Bandeirada! Você termina em ' + c.pos + 'º' : 'Bandeira quadriculada')
          : T.pulandoSC || T.vermTela ? '' : S.verm ? 'Bandeira vermelha: devagar, a corrida vai parar' : S.sc ? 'Safety car na pista: sem ultrapassagem' : S.vsc ? 'Safety car virtual: 30% mais devagar, sem ultrapassagem' : '';
        if(h.bandeira.__v !== band){ h.bandeira.__v = band; h.bandeira.textContent = band; h.bandeira.hidden = !band; h.bandeira.classList.toggle('c2d-sc', !!(S.sc || S.vsc) && !S.bandeira); h.bandeira.classList.toggle('c2d-vm', !!S.verm && !S.bandeira); }
      } else set('volta', T.opc.limiteVoltas ? Math.min(c.voltas, T.opc.limiteVoltas) + '/' + T.opc.limiteVoltas : String(c.voltas));
      const tAtual = c.ini != null ? S.t - c.ini : 0;
      set('tempo', c.ini != null ? C2D.fmtVolta(tAtual) : '—');
      set('ult', c.ultima ? C2D.fmtVolta(c.ultima.t) + (c.ultima.valida ? '' : ' ✕') : '—');
      set('melhor', isFinite(c.melhor) ? C2D.fmtVolta(c.melhor) : '—');
      /* diferença para a melhor volta, no último setor fechado */
      let delta = '';
      if(isFinite(c.melhor) && c.tSetor != null && c.setor !== undefined){
        const feitos = c.setores.filter(Boolean);
        if(feitos.length){
          const soma = feitos.reduce((a, s) => a + s.t, 0), ref = c.melhorSet.slice(0, feitos.length).reduce((a, b) => a + b, 0);
          if(isFinite(ref)) delta = C2D.fmtDelta(soma - ref);
        }
      }
      set('delta', delta);
      if(h.delta) h.delta.className = 'c2d-delta' + (delta.startsWith('−') ? ' bom' : delta ? ' ruim' : '');
      for(let k = 0; k < 3; k++){
        const s = c.setores[k], n = h['s' + k];
        const cls = s ? 'c2d-s-' + s.cor : '';
        if(n.__c !== cls){ n.__c = cls; n.className = cls; }
      }
      /* um volante ligado e ainda não configurado: avisa uma vez onde configurar */
      if(!T.avisouVol && C2D.Controle && S.t > 1 && C2D.Controle.semConfigurar()){ T.avisouVol = true; C2D.Tela.mostrarAviso(h.aviso, 'Volante encontrado: configure na pausa, em Volante e controle', 'info'); }
      /* a temperatura de cada pneu na física simcade: azul frio, verde bom, vermelho quente demais */
      if(h.temp){
        const q = c.sim && c.simE && c.simT ? c.simT.q : null; if(h.temp.hidden !== !q) h.temp.hidden = !q;
        if(q) for(let k = 0; k < 4; k++){ const n = h.temp.children[k], cl = q[k] < .75 ? 'frio' : q[k] > 1.45 ? 'ardendo' : q[k] > 1.3 ? 'quente' : 'bom'; if(n.className !== cl) n.className = cl; }
      }
      /* pneu, combustível, box */
      if(c.pneu && S.regras){
        if(h.pneu.hidden) h.pneu.hidden = false;
        set('pneuC', c.pneu.c);
        h.pneuC.className = 'c2d-pc-' + c.pneu.c;
        set('pneuG', Math.round(Math.min(1.5, c.pneu.gasto) * 100) + '%');
        if(S.tanque < Infinity){ if(h.comb.hidden) h.comb.hidden = false; set('combV', (c.comb * S.tanque).toFixed(1) + ' v'); }
        const bb = h.boxbtn;
        /* kart: sem pit lane, sem botão de box */
        if(bb && S.P.kart){ if(!bb.hidden) bb.hidden = true; }
        else if(bb){
          const txt = c.box ? (c.box.fase === 'parado' ? 'Parado' : 'Pit lane') : c.pedirBox ? 'Box: ' + Gp.nomePneu(c.boxPneu) : 'Box';
          if(bb.__v !== txt){ bb.__v = txt; bb.textContent = txt; bb.classList.toggle('on', !!(c.pedirBox || c.box)); }
        }
      }
      /* DRS, push-to-pass, Attack Mode, energia */
      if(S.boost && h.boost){
        let txt = '', cls = 'c2d-boost';
        if(S.boost.drs){ txt = 'DRS'; cls += c.drsAberto ? ' aberto' : c.drsPode && c.drsZona ? ' pode' : ' off'; }
        else if(c.fduct){ txt = 'F-DUCT'; cls += c.fductAberto ? ' aberto' : ' pode'; }
        else if(c.aero26){ txt = 'AERO X'; cls += c.aeroAberto ? ' aberto' : ' pode'; }
        else if(c.p2p){ txt = 'P2P ' + Math.round(c.p2p.resta) + ' s'; cls += c.p2p.ligado ? ' aberto' : c.p2p.resta > 0 ? ' pode' : ' off'; }
        else if(c.attack){ const resta = c.attack.ate - S.t; txt = resta > 0 ? 'ATTACK ' + Math.ceil(resta) + ' s' : 'ATTACK ×' + c.attack.usos; cls += resta > 0 ? ' aberto' : c.attack.usos ? ' pode' : ' off'; }
        if(c.energia != null){ const me = C2D.Boost.metaEnergia(S, c); txt += (txt ? ' · ' : '') + 'Energia ' + Math.round(me.agora * 100) + '%' + (me.agora < me.meta - .02 ? ' (poupe)' : ''); }
        /* o vácuo não aparece no painel: é mecânica escondida, o piloto percebe pelo carro andando mais na reta */
        if(h.boost.__v !== txt + cls){ h.boost.__v = txt + cls; h.boost.textContent = txt; h.boost.className = cls; h.boost.hidden = !txt; }
        /* KERS, ERS ou turbo: o que a época dá para gastar na tecla Q */
        if(h.ers){
          let t2 = '', c2 = 'c2d-boost c2d-ers';
          if(c.kers){ t2 = 'KERS ' + c.kers.resta.toFixed(1) + ' s'; c2 += c.kers.ligado ? ' aberto' : c.kers.resta > 0 ? ' pode' : ' off'; }
          else if(c.ers){ t2 = 'ERS ' + Math.round(c.ers.bat * 100) + '%'; c2 += c.ers.ligado ? ' aberto' : c.ers.bat > .03 && c.ers.resta > 0 ? ' pode' : ' off'; }
          else if(c.turbo){ t2 = 'TURBO ' + Math.round(c.turbo.calor * 100) + '%'; c2 += c.turbo.quente ? ' quente' : c.turbo.ligado ? ' aberto' : ' pode'; }
          if(h.ers.__v !== t2 + c2){ h.ers.__v = t2 + c2; h.ers.textContent = t2; h.ers.className = c2; h.ers.hidden = !t2; }
        }
      }
      /* danos: o carro visto de cima, a frente para cima; cada peça com a cor do estado dela */
      if(h.danos && c.partes){
        const P = c.partes, est = k => !P[k] ? '' : P[k].solta ? 'solta' : c.furo === k ? 'furo' : P[k].h > .9 ? 'ok' : P[k].h > .6 ? 'leve' : P[k].h > .3 ? 'medio' : 'grave';
        const assin = Object.keys(P).map(est).join() + (c.furo || '');
        if(h.danos.__v !== assin){
          h.danos.__v = assin;
          const algum = Object.keys(P).some(k => est(k) !== 'ok');
          h.danos.hidden = !algum;
          if(algum){
            const f = P.asaD ? 'asaD' : P.bico ? 'bico' : 'paraF', t = P.asaT ? 'asaT' : P.paraT ? 'paraT' : '', m = P.carenagem ? 'carenagem' : '';
            const cel = (k, cls) => '<i class="' + cls + ' d-' + (k ? est(k) || 'ok' : 'nada') + '"' + (k && C2D.Dano.PECA[k] ? ' title="' + C2D.Dano.PECA[k].nome + '"' : '') + '></i>';
            h.danos.innerHTML = cel('FE', 'r') + cel(f, 'a') + cel('FD', 'r') + cel(P.latE ? 'latE' : '', 'l') + cel(m, 'm') + cel(P.latD ? 'latD' : '', 'l') + cel('TE', 'r') + cel(t, 'a') + cel('TD', 'r');
          }
        }
      }
      /* avisos: o texto e o tipo (a cor da faixa e o rótulo em cima) */
      let aviso = '', tipoAv = 'info';
      const avPun = S.tipo === 'corrida' ? C2D.Tela.avisoPunicao(S, c) : '';
      /* limites de pista: o aviso aparece por alguns segundos depois de contar, não a volta inteira */
      const evLim = (() => { const ev = S.eventos; for(let k = ev.length - 1; k >= 0 && S.t - ev[k].t < 3.5; k--) if(ev[k].a === c.id && ev[k].tipo === 'limites') return ev[k]; return null; })();
      /* nas luzes da largada, a ferramenta da época (DRS, KERS, ERS, turbo...) e a tecla; na relargada depois da bandeira vermelha a dica não volta */
      const dicaEra = S.estado === 'luzes' && !S.verms && C2D.Boost && S.boost ? C2D.Boost.dica(S) : '';
      const avRede = T.opc.rede && T.opc.rede.aviso ? T.opc.rede.aviso(T) : '';
      if(avRede) aviso = avRede;
      else if(dicaEra) aviso = dicaEra;
      else if(S.t < (T.dicaAte || 0) && !T.fimSessao) aviso = T.p.freioAuto === 'desligado' ? 'Linha de trajetória ligada · mude na pausa (II ou Esc)' : T.p.linha ? 'Freio assistido e linha de trajetória ligados · mude na pausa (II ou Esc)' : 'Freio assistido ligado · mude na pausa (II ou Esc)';
      else if(S.estado === 'luzes') aviso = '';
      else if(S.estado === 'lancada') aviso = S.verms && S.lider && S.lider.voltas > 0 ? 'Relargada lançada: siga o safety car' : 'Largada lançada: siga o pace car';
      else if(T.fimSessao){ aviso = h.aviso.__tx || ''; tipoAv = h.aviso.dataset.tipo || 'info'; }
      else if(c.box && c.box.fase === 'parado' && !c.box.servir) aviso = 'Parada: ' + Math.max(0, c.box.ate - S.t).toFixed(1) + ' s';
      else if(c.box) aviso = c.box.servir ? (c.box.servir.t === 'dt' ? 'Drive-through: limitador ligado' : 'Stop-and-go: ' + (c.box.fase === 'parado' ? Math.max(0, c.box.ate - S.t).toFixed(1) + ' s' : 'limitador ligado')) : 'Pit lane: limitador ligado';
      /* a direção de prova: punição, investigação, punição a cumprir, safety car segurando */
      else if(avPun){ aviso = avPun; tipoAv = 'pun'; }
      /* o box é você que entra: a entrada perto, o lado dela e o pneu que a equipe preparou */
      else if((c.pedirBox || c.chamado) && S.regras && C2D.Tela.entradaBox(S, c) != null) aviso = (S.P.box.lado > 0 ? 'Entrada dos boxes à esquerda em ' : 'Entrada dos boxes à direita em ') + C2D.Tela.entradaBox(S, c) + ' m (' + Gp.nomePneu(c.boxPneu) + ')';
      else if(c.chamado && c.pedirBox) aviso = 'A equipe chama: entre nos boxes nesta volta (' + Gp.nomePneu(c.boxPneu) + ')';
      else if(S.tipo === 'corrida' && c.estado === 'fora' && c.foraTipo === 'DSQ'){ aviso = 'Bandeira preta: você foi desclassificado'; tipoAv = 'pun'; }
      else if(S.tipo === 'corrida' && c.estado === 'fora'){ aviso = 'Carro destruído: você está fora da corrida'; tipoAv = 'alerta'; }
      else if(c.destruido && S.tipo !== 'corrida'){ aviso = 'Carro destruído: toque em Voltar à pista para recomeçar'; tipoAv = 'alerta'; }
      else if(S.avisoDano && S.t - S.avisoDano.t < 3.5){ aviso = S.avisoDano.txt; tipoAv = 'alerta'; }
      else if(T.verdeAte && S.t < T.verdeAte){ aviso = 'Bandeira verde!'; tipoAv = 'verde'; }
      else if(evLim && S.tipo === 'corrida' && S.limitesModo !== 'desligado'){ aviso = 'Aviso ' + evLim.n + ' de ' + S.limiteAvisos; tipoAv = 'limites'; }
      else if(evLim){ aviso = 'Volta inválida'; tipoAv = 'limites'; }
      else if(c.piso === C2D.PISO.GRAMA || c.piso === C2D.PISO.BRITA){ aviso = 'Fora da pista'; tipoAv = 'limites'; }
      C2D.Tela.mostrarAviso(h.aviso, aviso, tipoAv);
      const bv = $(T.el, '.c2d-voltar'), pode = C2D.Sessao.podeVoltar(S, c);
      if(bv.hidden === pode) bv.hidden = !pode;
      /* luzes */
      const lz = $(T.el, '.c2d-luzes');
      if(S.estado === 'luzes'){ lz.hidden = false; lz.querySelectorAll('i').forEach((n, i) => n.classList.toggle('on', i < S.luzes)); }
      else if(!lz.hidden && !T.luzFim){ T.luzFim = true; lz.classList.add('verde'); setTimeout(() => { lz.hidden = true; }, 700); }
      C2D.Render.pontosMinimapa(T.M, S.carros, c);
    },

    abreviar(nome){
      const partes = String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().split(/\s+/);
      while(partes.length > 1 && /^(jr|sr|junior|filho|neto|sobrinho|ii|iii|iv)\.?$/i.test(partes[partes.length - 1])) partes.pop(); /* Sainz Jr. é SAI, não JR. */
      const ult = partes[partes.length - 1] || '???';
      return ult.slice(0, 3).toUpperCase();
    },
    /* onde acaba o velocímetro (com os botões na tela ele fica no alto): dali para baixo ficam a torre, as luzes e os avisos */
    medirTopo(T){
      const bx = T.el && T.el.querySelector('.c2d-baixo'); if(!bx) return;
      const y = Math.round(bx.getBoundingClientRect().bottom) + 8;
      if(y > 8 && T.torreTopo !== y){ T.torreTopo = y; T.el.style.setProperty('--torre-topo', y + 'px'); }
      /* deitado, a torre fica à esquerda, logo abaixo da caixa da volta, e acaba antes das setas */
      const eq = T.el.querySelector('.c2d-esq'), dir = T.el.querySelector('.c2d-tq-dir-grupo, .c2d-faixa');
      const ye = eq ? Math.round(eq.getBoundingClientRect().bottom) + 6 : 0;
      if(ye > 6 && T.esqFim !== ye){ T.esqFim = ye; T.el.style.setProperty('--esq-fim', ye + 'px'); }
      const yd = dir ? Math.round(dir.getBoundingClientRect().top) : 0;
      T.tqTopo = yd > 0 ? yd : 0;
    },
    /* a torre: os primeiros e quem está perto de você, no grafismo da categoria e da época */
    torre(T){
      const S = T.S, el = T.h.torre; if(!el) return;
      const cfg = T.hud.torre, faixa = cfg.modo === 'faixa';
      const tor = C2D.Corrida.torre(S), eu = tor.findIndex(l => l.c === S.eu);
      /* a largada de cada um (para as setas de posições ganhas) */
      if(!T.pos0) T.pos0 = new Map(tor.map(l => [l.c, l.pos]));
      /* quantas linhas cabem na tela */
      const alt = raiz.innerHeight || 800, larg = raiz.innerWidth || 1200;
      /* no celular (botões na tela) a torre começa logo abaixo do velocímetro, que muda de altura
         com a época, e fica curta para não tapar a pista: os três primeiros e quem está à sua volta */
      const toque = T.el.classList.contains('c2d-com-toque'), peq = larg < 560;
      if(toque){
        const k = larg + 'x' + alt, agora = Date.now();
        if(!T.torreMed || T.torreMed.k !== k || agora - T.torreMed.t > 500){ T.torreMed = { k, t: agora }; C2D.Tela.medirTopo(T); }
        /* o velocímetro cresce quando entram o DRS, a bateria ou os danos: a torre desce junto */
        if(!T.torreObs && raiz.ResizeObserver){ const bx = T.el.querySelector('.c2d-baixo'); if(bx){ T.torreObs = new raiz.ResizeObserver(() => C2D.Tela.medirTopo(T)); T.torreObs.observe(bx); } }
      }
      const curta = toque && !faixa && (peq || alt < 520);
      const max = faixa ? Math.max(3, Math.min(cfg.n, Math.floor((larg - 24) / (peq ? 92 : 148))))
                : curta ? Math.max(3, Math.min(cfg.n, 7, Math.floor(((T.tqTopo || alt - 100) - (peq ? T.torreTopo || 200 : T.esqFim || 70) - 14 - (cfg.cab ? 20 : 0)) / 17.5)))
                        : Math.max(5, Math.min(cfg.n, Math.floor((alt - (larg < 560 ? 340 : 270)) / 23)));
      let idx = tor.map((_, k) => k);
      if(tor.length > max){
        const topo = Math.max(1, Math.min(3, max - 3)), resto = max - topo;
        const a = Math.max(topo, Math.min(tor.length - resto, eu - Math.floor(resto / 2)));
        idx = []; for(let k = 0; k < topo; k++) idx.push(k); for(let k = a; k < a + resto; k++) idx.push(k);
      }
      const linhas = idx.map(k => tor[k]);
      if(el.hidden) el.hidden = false;
      /* o cabeçalho (sessão e volta) e a faixa de estado (safety car, bandeira verde, volta mais rápida) */
      if(!T.torreCab){
        const cab = document.createElement('li'); cab.className = 'cab'; cab.innerHTML = '<span></span><span></span>'; cab.hidden = !cfg.cab;
        const est = document.createElement('li'); est.className = 'est'; est.hidden = true;
        el.append(cab, est); T.torreCab = cab; T.torreEst = est;
      }
      const lid = S.lider || (tor[0] && tor[0].c), voltaTxt = (lid ? Math.min(S.N, Math.max(1, lid.voltas + 1)) : 1) + '/' + S.N;
      if(cfg.cab){
        const a = tr(T.opc.rotuloHud || 'Corrida'), b = tr('Volta') + ' ' + voltaTxt;
        if(T.torreCab.__k !== a + b){ T.torreCab.__k = a + b; T.torreCab.children[0].textContent = a; T.torreCab.children[1].textContent = b; }
      }
      if(S.fl.id != null && S.fl.id !== T.flVisto){ T.flVisto = S.fl.id; if(lid && lid.voltas >= 1) T.flAte = S.t + 6; }
      let estado = '', etx = '';
      if(S.bandeira === 'quadriculada'){ estado = 'fim'; etx = tr('Bandeirada'); }
      else if(S.verm){ estado = 'verm'; etx = tr('Bandeira vermelha'); }
      else if(S.sc){ estado = 'sc'; etx = 'SAFETY CAR'; }
      else if(S.vsc){ estado = 'vsc'; etx = 'VIRTUAL SAFETY CAR'; }
      else if(T.verdeAte && S.t < T.verdeAte){ estado = 'verde'; etx = tr('Bandeira verde'); }
      else if(T.flAte && S.t < T.flAte){
        const f = S.carros.find(c => c.id === S.fl.id);
        if(f){ estado = 'fl'; etx = tr('Volta mais rápida') + ' · ' + T.abrev.get(f) + ' ' + C2D.fmtVolta(S.fl.t); }
      }
      if(T.torreEst.__k !== estado + etx){ T.torreEst.__k = estado + etx; T.torreEst.textContent = etx; T.torreEst.hidden = !estado; T.torreEst.className = 'est e-' + estado; el.dataset.estado = estado; }
      while(T.linhasTorre.length < linhas.length){ const li = document.createElement('li'); li.innerHTML = '<b></b><i></i><u></u><span></span><em></em><s></s>'; el.appendChild(li); T.linhasTorre.push(li); }
      T.linhasTorre.forEach((li, k) => {
        const l = linhas[k];
        li.hidden = !l; if(!l) return;
        const c = l.c;
        const gap = l.pos === 1 ? (c.estado === 'chegou' ? '🏁' : cfg.lider === 'Volta' ? tr('Volta') + ' ' + voltaTxt : cfg.lider ? tr(cfg.lider) : '') : tr(l.int || l.dif);
        let ex = '', exC = '';
        if(c.estado === 'fora'){ ex = ''; }
        else if(cfg.pneu && c.pneu && S.regras){ ex = c.pneu.c; exC = 'p-' + c.pneu.c; }
        else if(cfg.seta){ const g = (T.pos0.get(c) || l.pos) - l.pos; if(g > 0){ ex = '▲' + g; exC = 'sobe'; } else if(g < 0){ ex = '▼' + (-g); exC = 'desce'; } }
        const corte = k > 0 && idx[k] !== idx[k - 1] + 1;
        const chave = [l.pos, T.abrev.get(c), gap, c === S.eu, c.estado, ex, corte, c.box ? 1 : 0].join('|');
        if(li.__k === chave) return; li.__k = chave;
        li.className = (c === S.eu ? 'eu ' : '') + (c.estado === 'fora' ? 'fora ' : '') + (corte ? 'corte ' : '') + (c.box ? 'nobox' : '');
        if(li.__cor !== c.cor){ li.__cor = c.cor; li.style.setProperty('--eq', c.cor); li.style.setProperty('--eqt', C2D.Arte && C2D.Arte.lib.luz(c.cor) > .6 ? '#0b0c0e' : '#fff'); }
        li.children[0].textContent = l.pos;
        li.children[2].textContent = cfg.num && c.num != null ? c.num : '';
        li.children[3].textContent = T.abrev.get(c);
        li.children[4].textContent = c.estado === 'fora' ? (c.foraTipo === 'DSQ' ? 'DSQ' : tr('ABD')) : c.box ? 'PIT' : gap;
        li.children[5].textContent = ex; li.children[5].className = exC;
      });
    },
    mostrarResultado(T){
      const S = T.S; T.fimMostrado = true;
      const tor = C2D.Corrida.torre(S), eu = S.eu;
      const fl = S.fl.id ? S.carros.find(c => c.id === S.fl.id) : null;
      T.h.resTitulo.textContent = eu.estado === 'fora' ? (eu.foraTipo === 'DSQ' ? 'Desclassificado' : 'Abandono') : eu.pos === 1 ? 'Vitória!' : eu.pos + 'º lugar';
      const limpo0 = t => String(t == null ? '' : t).replace(/[<>&"]/g, '');
      T.h.resSub.innerHTML = '<span>' + limpo0(T.opc.titulo || 'Corrida') + '</span>' + (T.opc.gp ? ' <span>' + limpo0(T.opc.gp) + '</span>' : '') + ' · <span>' + S.N + ' voltas</span>'
        + (fl ? ' · <span>Volta mais rápida:</span> <b data-i18n-ignore>' + limpo0(fl.nome || fl.id) + ' ' + C2D.fmtVolta(S.fl.t) + '</b>' : '');
      const limpo = t => String(t == null ? '' : t).replace(/[<>&"]/g, '');
      T.h.resTabela.innerHTML = tor.map(l => '<div class="' + (l.c === eu ? 'eu' : '') + '"><b>' + l.pos + '</b><i style="background:' + limpo(l.c.cor) + '"></i><span>' + limpo(l.c.nome || l.c.id)
        + (l.c.penal ? ' <u style="text-decoration:none;opacity:.7;font-size:.85em">+' + l.c.penal + ' s</u>' : '') + '</span><em>' + (l.c.estado === 'fora' ? (l.c.foraTipo === 'DSQ' ? 'DSQ' : tr('ABD')) : l.pos === 1 ? C2D.fmtVolta(l.c.fim + l.c.penal) : limpo(tr(l.dif))) + '</em><small>' + (isFinite(l.c.melhor) ? C2D.fmtVolta(l.c.melhor) : '') + '</small></div>').join('');
      /* as decisões da direção de prova */
      const pl = S.pun ? S.pun.lista : [];
      if(pl.length) T.h.resTabela.insertAdjacentHTML('beforeend', '<p class="c2d-res-pun" style="grid-column:1/-1;margin:10px 0 0;font-size:13px;line-height:1.45;opacity:.85">'
        + '<b>Direção de prova</b><br>' + pl.map(r => '<span data-i18n-ignore>' + limpo(r.nome) + '</span>, volta ' + r.volta + ': ' + limpo(C2D.Punicoes.texto(r))).join('<br>') + '</p>');
      if(C2D.Replay && S.gravacao) C2D.Replay.encerrar(S);
      C2D.Tela.momentos(T, '.c2d-res-caixa', '[data-m="concluir"]');
      const res = T.el.querySelector('.c2d-resultado');
      if(res) res.hidden = false;
    },
    /* ── o replay ──
       a lista dos momentos (na pausa e no resultado), a oferta durante a corrida e a ligação com o
       player (replay2d.js), que desenha na mesma pista e devolve a corrida do ponto em que estava */
    momentos(T, onde, antesDe){
      const cx = T.el.querySelector(onde), S = T.S; if(!cx) return;
      let d = cx.querySelector('.c2d-momentos'); if(d) d.remove();
      const l = C2D.Replay && S.gravacao ? C2D.Replay.lista(S).slice().reverse() : []; if(!l.length) return;
      d = document.createElement('div'); d.className = 'c2d-momentos'; d.innerHTML = '<h3>Rever momentos</h3><ul></ul>';
      const ul = d.querySelector('ul');
      l.forEach(m => {
        const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.dataset.tipo = m.fogo ? 'fogo' : m.tipo;
        b.innerHTML = '<span class="c2d-mo-v"><span>Volta</span> <b data-i18n-ignore></b></span><span class="c2d-mo-n" data-i18n-ignore></span>';
        b.querySelector('b').textContent = m.volta; b.querySelector('.c2d-mo-n').textContent = C2D.Replay.nome(m, S);
        b.addEventListener('click', () => C2D.Tela.replay(T, m)); li.appendChild(b); ul.appendChild(li);
      });
      cx.insertBefore(d, cx.querySelector(antesDe));
    },
    replay(T, m){
      const S = T.S; if(T.rep || !m || !C2D.Replay || T.simulando || T.pulandoSC || T.contagem > 0) return;
      const res = T.el.querySelector('.c2d-resultado'), menu = T.el.querySelector('.c2d-menu'), noRes = !res.hidden, naPausa = T.pausa;
      const chip = T.el.querySelector('.c2d-rpchip'); if(chip) chip.hidden = true; T.oferta = null;
      res.hidden = true; menu.hidden = true; T.el.classList.add('c2d-em-replay');
      const linha = T.R.linha; T.R.linha = false;
      const cams = T.tres ? ['tv', 'heli', 'tras', 'longe', 'camt', 'piloto'].map(id => [id, C2D.Vista3.nome(id)]) : [];
      T.rep = C2D.Replay.abrir({
        S, el: T.el, cameras: cams, voltar: noRes ? 'Voltar ao resultado' : 'Voltar à corrida',
        camera: T.tres ? id => { if(id){ T.R.usarCamera(id); T.el.dataset.cam = id; } return T.R.modo; } : null,
        desenhar: (foco, dt) => { if(T.tres){ T.R.tras = false; T.R.quadro(S.carros, foco, 1, dt); } else C2D.Render.quadro(T.R, S.carros, foco, 1, dt); },
        marcar: c => C2D.Tela.marcar(T, c),
        limpar: () => { if(T.tres){ if(T.R.cortar) T.R.cortar(); } else { T.R.cam.ok = false; T.R.particulas.length = 0; } },
        aoFechar: () => {
          T.rep = null; T.R.linha = linha; T.el.classList.remove('c2d-em-replay'); T.rel.zerar(); T.ultParado = 0;
          if(noRes) res.hidden = false; else if(naPausa) menu.hidden = false;
          C2D.Entrada.ler(T.E, 0);
          /* de volta ao volante, três segundos para se situar */
          if(!noRes && !naPausa && !S.acabou && S.eu.estado === 'pista' && S.eu.v > 3){ T.contagem = 3; T.ultQc = null; T.semVerde = true; T.el.querySelector('.c2d-contagem span').textContent = 'De volta à corrida em'; T.h.contagem.textContent = '3'; T.el.querySelector('.c2d-contagem').hidden = false; }
          C2D.Tela.desenhar(T, 1, 0);
        }
      }, m);
      if(!T.rep){ T.R.linha = linha; T.el.classList.remove('c2d-em-replay'); res.hidden = !noRes; menu.hidden = !naPausa; }
    },
    /* durante a corrida: o momento acabou de ficar pronto, e o jogo oferece por alguns segundos */
    oferecer(T, agora){
      const S = T.S; if(!S.gravacao || !C2D.Replay) return; const b = T.el.querySelector('.c2d-rpchip'); if(!b) return;
      const m = C2D.Replay.novidade(S);
      if(m && !T.pulandoSC && !T.simulando){ T.oferta = m; T.ofertaAte = agora + 9000; b.querySelector('.c2d-rpchip-n').textContent = C2D.Replay.nome(m, S); b.hidden = false; b.classList.remove('entra'); void b.offsetWidth; b.classList.add('entra'); }
      else if(T.oferta && (agora > T.ofertaAte || T.pulandoSC)){ T.oferta = null; b.hidden = true; }
    },
    /* a faixa de aviso: o rótulo pequeno em cima (quem fala) e o texto; a cor vem do tipo.
       Só mexe no DOM quando o aviso muda (e reanima a entrada) */
    mostrarAviso(el, txt, tipo){
      const chave = txt ? tipo + '|' + txt : '';
      if(el.__v === chave) return;
      const mudouTipo = !el.__v || el.__v.split('|')[0] !== tipo;
      el.__v = chave; el.__tx = txt;
      if(!txt){ el.hidden = true; return; }
      const ROT = { pun: 'Direção de prova', limites: 'Limites de pista', alerta: 'Atenção' };
      el.dataset.tipo = tipo;
      /* punição e limites de pista ficam no canto: no meio tapavam a pista, e a punição a cumprir dura voltas */
      el.classList.toggle('canto', tipo === 'pun' || tipo === 'limites');
      el.textContent = '';
      if(ROT[tipo]){ const b = document.createElement('b'); b.className = 'c2d-av-rot'; b.textContent = ROT[tipo]; el.appendChild(b); }
      const sp = document.createElement('span'); sp.className = 'c2d-av-tx'; sp.textContent = txt; el.appendChild(sp);
      el.hidden = false;
      if(mudouTipo){ el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); }
    },
    /* o aviso da direção de prova para o jogador */
    avisoPunicao(S, c){
      if(!S.pun) return '';
      const ev = S.eventos;
      for(let k = ev.length - 1; k >= 0 && S.t - ev[k].t < 4; k--){
        const e = ev[k];
        if(e.a !== c.id) continue;
        if((e.tipo === 'punicao' || e.tipo === 'investigacao' || e.tipo === 'cumpriu') && e.txt) return e.txt;
        /* a punição em tempo por limites de pista (regras2d.js) não traz texto */
        if(e.tipo === 'punicao' && e.motivo === 'limites') return '+' + (e.seg || 5) + ' s: limites de pista';
      }
      if(c.segurandoSC) return (S.vsc && !S.sc ? 'Safety car virtual' : 'Safety car') + ': sem ultrapassagem, o carro segura atrás de ' + (c.segurandoSC.nome || c.segurandoSC.id)
        + (c.punPend && c.punPend.length ? ' · a punição se cumpre depois da relargada' : '');
      if(c.punPend && c.punPend.length && c.estado === 'pista' && !c.box && !S.sc && !S.vsc){
        const p = c.punPend[0], resta = Math.max(0, p.ate - c.voltas);
        const ent = C2D.Tela.entradaBox ? C2D.Tela.entradaBox(S, c) : null;
        return (p.t === 'dt' ? 'Drive-through' : 'Stop-and-go') + ' a cumprir: entre nos boxes' + (ent != null ? ' (' + (S.P.box.lado > 0 ? 'à esquerda' : 'à direita') + ' em ' + ent + ' m)' : '') + ' · ' + resta + (resta === 1 ? ' volta' : ' voltas');
      }
      return '';
    },
    /* a linha embaixo da opção: que regras valem nesta corrida */
    infoPunicoes(T){
      const el = T.el && T.el.querySelector('.c2d-pun-info'); if(!el) return;
      const S = T.S, modo = T.p.punicoes || 'tolerante';
      el.textContent = modo === 'desligado' ? 'Sem punições por toque. O safety car continua sem ultrapassagem.'
        : S && S.pun ? S.pun.sis.nome + (modo === 'tolerante' ? ' · toque leve é incidente de corrida' : ' · a terceira punição por toque é bandeira preta') : '';
    },

    /* o safety car entrou: o seu carro passa para o piloto automático (sem ultrapassar, no ritmo
       do pelotão; o box chamado continua valendo) e a corrida avança até a relargada */
    inicioSC(T){
      const S = T.S, c = S.eu;
      T.pulandoSC = true;
      c.autoAntesSC = !!c.autopiloto; c.iaAntesSC = c.ia || null;
      c.ia = C2D.IA.criar({ ritmo: (C2D.NIVEIS[T.opc.nivelRivais] || C2D.NIVEIS.medio).ritmo, semente: 77 });
      c.autopiloto = true;
      /* a cortina, como a da troca de categoria: entra da direita com o nome grande */
      const vsc = !!(S.vsc && !S.sc), card = T.el.querySelector('.c2d-cortina');
      card.classList.toggle('vsc', vsc); card.classList.remove('sai'); card.hidden = false;
      card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
      T.h.scTitulo.textContent = vsc ? 'VIRTUAL SAFETY CAR' : 'SAFETY CAR';
      /* o motivo: o carro do acidente, ou os destroços na pista */
      const ev = S.eventos.slice().reverse().find(e => e.tipo === 'sc' || e.tipo === 'vsc');
      const quem = ev && S.carros.find(q => q.id === ev.a);
      T.h.scMotivo.innerHTML = '';
      if(quem){ const a = document.createElement('span'); a.textContent = 'Acidente com'; const b = document.createElement('span'); b.setAttribute('data-i18n-ignore', ''); b.textContent = ' ' + (quem.nome || quem.id); T.h.scMotivo.append(a, b); }
      else { const a = document.createElement('span'); a.textContent = 'Destroços na pista'; T.h.scMotivo.append(a); }
      T.h.scSub.textContent = vsc ? 'Bandeira amarela em toda a pista: todos 30% mais devagar' : 'O pelotão se agrupa atrás do safety car';
      T.scDesde = performance.now(); T.scT0 = S.t; T.scS0 = S.lider ? S.lider.sTot / S.P.L : 0;
      T.scFimV = S.sc ? S.sc.ateVolta : null; T.scFimT = S.vsc ? S.vsc.ate : null;
      C2D.Tela.progressoSC(T);
    },
    /* bandeira vermelha: a cortina vermelha com o motivo e o pneu da relargada */
    inicioVermelha(T){
      const S = T.S, c = S.eu, v = S.verm, card = T.el.querySelector('.c2d-cortina'), cx = card.querySelector('.c2d-vm-pneus');
      card.classList.remove('sai', 'vsc'); card.classList.add('verm'); card.hidden = false;
      card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
      T.h.scTitulo.textContent = tr('Bandeira vermelha');
      T.h.scMotivo.innerHTML = '';
      const quem = v.id != null && S.carros.find(q => q.id === v.id);
      const a = document.createElement('span'); a.textContent = v.motivo === 'chuva' ? 'Chove demais para correr' : quem ? 'Batida forte de' : 'Batida forte'; T.h.scMotivo.append(a);
      if(quem && v.motivo !== 'chuva'){ const b = document.createElement('span'); b.setAttribute('data-i18n-ignore', ''); b.textContent = ' ' + (quem.nome || quem.id); T.h.scMotivo.append(b); }
      T.h.scSub.textContent = 'Corrida parada: o carro foi consertado e o pneu pode ser trocado sem perder tempo. Qual você põe?';
      T.h.scVolta.textContent = Math.min(S.N, S.lider.voltas + 1) + ' / ' + S.N;
      const w = v.motivo === 'chuva' ? Math.min(S.amb.w, .6) : S.amb.w, w0 = S.amb.w; S.amb.w = w;
      const rec = C2D.Vermelha.pneuDe(S, c), molhado = w > .38 && S.regras.chuva.length, ops = C2D.Boxes.opcoes(S, c).filter(p => !molhado || (Gp.COMP[p] && Gp.COMP[p].chuva)); S.amb.w = w0;
      if(ops.indexOf(rec) < 0) ops.unshift(rec);
      cx.hidden = false; cx.innerHTML = ops.map(p => `<button type="button" class="c2d-btn${p === rec ? ' c2d-btn-ouro' : ''}" data-vp="${p}"><b data-i18n-ignore>${p}</b><span>${Gp.nomePneu(p)}</span>${p === rec ? '<small>sugestão da equipe</small>' : ''}</button>`).join('')
        + `<button type="button" class="c2d-btn" data-vp=""><b data-i18n-ignore>${c.pneu.c}</b><span>Ficar com o de agora</span></button>`;
      cx.onclick = e => { const b = e.target.closest('[data-vp]'); if(b && T.vermTela && T.vermTela.total - T.vermTela.falta > .5) C2D.Tela.fimVermelha(T, b.dataset.vp || null); };
      T.vermTela = { falta: 25, total: 25, rec }; T.scDesde = performance.now();
      /* (o foco só depois de um instante: quem vinha com uma tecla apertada não escolhe sem querer) */
      setTimeout(() => { const b = T.vermTela && cx.querySelector('.c2d-btn-ouro'); if(b) try { b.focus({ preventScroll: true }); } catch(e){} }, 900);
    },
    andarVermelha(T, dt){
      const q = T.vermTela; q.falta -= dt;
      const w = Math.round(Math.max(0, 1 - q.falta / q.total) * 100) + '%'; if(T.h.scBarra.__w !== w){ T.h.scBarra.__w = w; T.h.scBarra.style.width = w; }
      /* sem escolha, vai o pneu da equipe */
      if(q.falta <= 0) C2D.Tela.fimVermelha(T, q.rec);
    },
    fimVermelha(T, pneu){
      const S = T.S, card = T.el.querySelector('.c2d-cortina'), cx = card.querySelector('.c2d-vm-pneus');
      T.vermTela = null; cx.onclick = null; if(document.activeElement && cx.contains(document.activeElement)) document.activeElement.blur();
      C2D.Vermelha.recomecar(S, pneu);
      card.classList.add('sai');
      setTimeout(() => { card.hidden = true; card.classList.remove('sai', 'verm'); cx.hidden = true; cx.innerHTML = ''; }, 480);
      T.R.cam.ok = false; T.R.particulas.length = 0; T.rel.zerar();
      C2D.Tela.desenhar(T, 1, 0);
      if(S.acabou) return;
      if(S.estado === 'luzes'){ const lz = T.el.querySelector('.c2d-luzes'); T.luzFim = false; lz.classList.remove('verde'); lz.hidden = false; }
      else {
        T.contagem = 3.4; T.ultQc = null; T.semVerde = true; T.el.querySelector('.c2d-contagem span').textContent = 'Relargada em';
        T.h.contagem.textContent = '3'; T.el.querySelector('.c2d-contagem').hidden = false;
      }
      C2D.Entrada.ler(T.E, 0);
    },
    /* a página do jogo por baixo: parada enquanto a corrida ou a garagem estão abertas (o CSS
       esconde e pausa as animações; os vídeos que tocavam param e voltam a tocar no fim) */
    fundoParado(sim){
      document.documentElement.classList.toggle('c2d-aberto', !!sim);
      document.querySelectorAll('video').forEach(v => {
        if(sim){ if(!v.paused){ v.__c2d = true; try { v.pause(); } catch(e){} } }
        else if(v.__c2d){ v.__c2d = false; try { const p = v.play(); if(p && p.catch) p.catch(() => {}); } catch(e){} }
      });
    },
    /* a distância até a entrada dos boxes, quando está perto (até 300 m); senão null */
    entradaBox(S, c){
      const P = S.P, B = P.box; if(!B || c.box) return null;
      const falta = ((B.ini - c.s) % P.L + P.L) % P.L;
      return falta <= 300 ? Math.max(0, Math.round(falta / 10) * 10) : null;
    },
    progressoSC(T){
      const S = T.S, lid = S.lider;
      let f = 1;
      if(S.sc && T.scFimV != null && lid) f = (lid.sTot / S.P.L - T.scS0) / Math.max(.5, T.scFimV - T.scS0);
      else if(S.vsc && T.scFimT != null) f = (S.t - T.scT0) / Math.max(1, T.scFimT - T.scT0);
      f = Math.max(0, Math.min(1, f));
      const w = Math.round(f * 100) + '%';
      if(T.h.scBarra.__w !== w){ T.h.scBarra.__w = w; T.h.scBarra.style.width = w; }
      const v = (lid ? Math.min(S.N, lid.voltas + 1) : 1) + ' / ' + S.N;
      if(T.h.scVolta.__v !== v){ T.h.scVolta.__v = v; T.h.scVolta.textContent = v; }
    },
    fimSC(T){
      const S = T.S, c = S.eu;
      T.pulandoSC = false;
      c.autopiloto = c.autoAntesSC; c.ia = c.iaAntesSC; c.autoAntesSC = null; c.iaAntesSC = null;
      /* a cortina sai pela esquerda e mostra o pelotão já agrupado, parado para a relargada */
      const card = T.el.querySelector('.c2d-cortina');
      card.classList.add('sai');
      setTimeout(() => { card.hidden = true; card.classList.remove('sai'); }, 480);
      T.R.cam.ok = false; T.R.particulas.length = 0;
      C2D.Tela.desenhar(T, 1, 0);
      if(S.acabou) return;
      T.contagem = 3.4; T.ultQc = null; T.semVerde = false; T.el.querySelector('.c2d-contagem span').textContent = 'Relargada em';
      T.h.contagem.textContent = '3';
      T.el.querySelector('.c2d-contagem').hidden = false;
      C2D.Entrada.ler(T.E, 0);
    },

    acao(T, a){
      if(T.rep) return;
      if(a === 'replay'){ const m = T.oferta || (C2D.Replay && T.S.gravacao && !T.fimMostrado && C2D.Replay.lista(T.S)[0]); return m ? C2D.Tela.replay(T, m) : undefined; }
      if(a === 'pausa') return C2D.Tela.pausar(T, T.opc.rede ? !T.menuRede : !T.pausa);
      if(T.pausa) return;
      if(a === 'marchaMais' || a === 'marchaMenos'){ if(T.S.eu.manual) C2D.Sim.trocar(T.S.eu, a === 'marchaMais' ? 1 : -1); return; }
      if(a === 'reset' && C2D.Sessao.podeVoltar(T.S, T.S.eu)) C2D.Sessao.voltarPista(T.S, T.S.eu);
      if(a === 'box' && T.S.tipo === 'corrida' && T.S.regras && !T.S.P.kart){
        const c = T.S.eu;
        if(c.box) return;
        /* primeiro toque pede o box com o pneu sugerido; os seguintes trocam o pneu; o último cancela */
        const ops = C2D.Boxes.opcoes(T.S, c);
        if(!c.pedirBox){ c.pedirBox = true; c.boxPneu = C2D.Boxes.pneuParaBox(T.S, c); }
        else {
          const i = ops.indexOf(c.boxPneu);
          if(i < 0 || i === ops.length - 1){ c.pedirBox = false; c.boxPneu = null; if(c.chamado){ c.cancelouChamada = true; c.chamado = false; } }
          else c.boxPneu = ops[i + 1];
        }
        C2D.Tela.painel(T);
      }
      if(T.tres && a === 'camera'){ const l = C2D.Vista3.PILOTAR, i = l.indexOf(T.R.modo); return C2D.Tela.camera3(T, l[(i + 1) % l.length]); }
      if(T.tres && (a === 'zoomMais' || a === 'zoomMenos')){
        const Z = C2D.Vista3.ZOOMS, z = T.R.zoom || 1, k = Z.reduce((m, v, q) => Math.abs(v - z) < Math.abs(Z[m] - z) ? q : m, 0);
        C2D.Vista3.salvar({ zoom: T.R.zoomar(Z[Math.max(0, Math.min(Z.length - 1, k + (a === 'zoomMais' ? 1 : -1)))]) }); return;
      }
      if(a === 'camera'){ C2D.Tela.opcao(T, 'norte', T.R.modo !== 'norte'); const i = T.el.querySelector('[data-o="norte"]'); if(i) i.checked = T.R.modo === 'norte'; }
      if(a === 'zoomMais' || a === 'zoomMenos'){
        const atual = +T.p.zoom || 1.6, k = ZOOMS.reduce((m, z, q) => Math.abs(z - atual) < Math.abs(ZOOMS[m] - atual) ? q : m, 0);
        const novo = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, k + (a === 'zoomMais' ? 1 : -1)))];
        C2D.Tela.opcao(T, 'zoom', novo); const i = T.el.querySelector('[data-o="zoom"]'); if(i) i.value = String(novo);
      }
    },
    pausar(T, v){
      if(T.opc.rede){
        T.menuRede = !!v;
        T.el.querySelector('.c2d-menu').hidden = !v;
        T.el.classList.toggle('c2d-pausado', !!v);
        const c = T.S && T.S.eu;
        if(c && v && !c.autopiloto){ c.autoMenu = true; c.iaAntesMenu = c.ia || null; c.ia = C2D.IA.criar({ ritmo: .92, semente: 98 }); c.autopiloto = true; }
        else if(c && !v && c.autoMenu){ c.autoMenu = false; c.autopiloto = false; c.ia = c.iaAntesMenu; c.iaAntesMenu = null; }
        if(T.E) C2D.Entrada.ler(T.E, 0);
        return;
      }
      if(T.rep) return;
      T.pausa = !!v; if(T.pausa) C2D.Tela.momentos(T, '.c2d-menu-caixa:not(.c2d-res-caixa)', '.c2d-opcoes');
      T.el.querySelector('.c2d-menu').hidden = !T.pausa;
      T.el.classList.toggle('c2d-pausado', T.pausa);
      if(T.pausa && T.E) C2D.Entrada.ler(T.E, 0);
    },
    menu(T, m){
      if(m === 'continuar') return C2D.Tela.pausar(T, false);
      /* no multiplayer: pular só com o voto de todos (o anfitrião leva até o fim); sair é abandonar */
      if(T.opc.rede && m === 'simular'){ C2D.Tela.pausar(T, false); if(T.opc.rede.pular) T.opc.rede.pular(T); return; }
      if(T.opc.rede && m === 'sair' && !T.S.acabou && T.S.eu.estado === 'pista'){ if(T.opc.rede.sair) T.opc.rede.sair(T); return C2D.Tela.fechar(); }
      if(m === 'simular'){
        /* o carro do jogador segue no piloto automático, no ritmo do nível dos rivais */
        const c = T.S.eu; c.ia = c.ia || C2D.IA.criar({ ritmo: (C2D.NIVEIS[T.opc.nivelRivais] || C2D.NIVEIS.medio).ritmo, semente: 99 }); c.autopiloto = true;
        C2D.Tela.pausar(T, false);
        /* instantâneo: projeta o resto da corrida; se falhar, simula passo a passo como antes */
        try { C2D.Corrida.projetar(T.S); T.rel.zerar(); return C2D.Tela.mostrarResultado(T); }
        catch(e){ if(typeof console !== 'undefined') console.warn('projetar falhou', e); }
        T.simulando = true; T.el.querySelector('.c2d-simulando').hidden = false; return;
      }
      if(m === 'concluir') return C2D.Tela.fechar();
      if(m === 'garagem') return C2D.Tela.garagem();
      if(m === 'reiniciar'){ const o = T.opc; C2D.Tela.fechar(true); return C2D.Tela.abrirTreino(o); }
      if(m === 'controle') return C2D.Controle.abrir(T);
      if(m === 'sair') return C2D.Tela.fechar();
    },
    /* as opções do 3D (guardadas à parte, vista3d.js) */
    opcao3(T, k, v){
      if(k === 'vista') return C2D.Tela.trocarVista(T, v);
      if(k === 'camera3'){ if(T.tres) C2D.Tela.camera3(T, v); else C2D.Vista3.salvar({ camera: v }); return; }
      if(k === 'borrao3'){ C2D.Vista3.salvar({ borrao: !!v }); if(T.tres) T.R.op.borrao = !!v; return; }
      if(k === 'balanco3'){ C2D.Vista3.salvar({ balanco: !!v }); if(T.tres) T.R.balancar(!!v); return; }
      if(k === 'qualidade3'){
        C2D.Vista3.salvar({ qualidade: v, medida: null });
        /* a qualidade muda as imagens e o cenário: a pista é montada de novo, com a corrida parada no mesmo ponto */
        if(T.tres && !T.montando){ const R = T.R; T.tres = false; cancelAnimationFrame(T.raf); try { R.fim(); } catch(e){ console.warn(e); }
          C2D.Tela.pintor3D(T).then(ok => { if(C2D.Tela.aberta !== T) return; if(!ok) C2D.Tela.pintor2D(T); if(T.carga) T.carga.remove(); T.ultQ = null; T.raf = requestAnimationFrame(T.laco); C2D.Tela.mostrarVista(T); }); }
      }
    },
    opcao(T, k, v){
      const p = T.p;
      if(k === 'norte'){ p.camera = v ? 'norte' : 'perseguir'; if(!T.tres) T.R.modo = p.camera; }
      else if(k === 'faixa'){ p.toque = v ? 'faixa' : 'botoes'; C2D.Tela.aplicarFaixa(T); }
      else if(k === 'linha'){ p.linha = !!v; T.R.linha = !!v; }
      else if(k === 'danosRed'){ p.danosRed = !!v; if(T.S && T.S.eu){ T.S.eu.danoMult = v ? .3 : 1; if(C2D.Dano && T.S.eu.partes) C2D.Dano.recalcular(T.S.eu); } }
      else if(k === 'ritmo'){ p.ritmo = v; T.escala = v; }
      else if(k === 'zoom'){ p.zoom = v; if(!T.tres) T.R.zoom = v; }
      else if(k === 'boxAuto'){ p.boxAuto = !!v; if(T.S && T.S.eu) T.S.eu.boxAuto = !!v; }
      else if(k === 'pularSC'){ p.pularSC = !!v; }
      else if(k === 'punicoes'){ p.punicoes = v; if(T.S && T.S.pun) T.S.pun.modo = v; C2D.Tela.infoPunicoes(T); }
      else if(k === 'freioAuto'){ p.freioAuto = v; if(T.S && T.S.eu) T.S.eu.assist.freioAuto = C2D.Assist.nivel(v); C2D.Tela.infoFreio(T); }
      else if(k === 'fisica' || k === 'cambio'){ p[k] = v; C2D.Tela.fisica(T); }
      else if(k === 'limites'){ p.limites = v; if(T.S){ T.S.limitesModo = v; T.S.limiteAvisos = v === 'rigoroso' ? 3 : 5; T.S.passoPunicao = v === 'rigoroso' ? 1 : 2; } }
      else { p[k] = !!v; if(T.S && T.S.eu) T.S.eu.assist[k] = !!v; }
      salvarPref(p);
    },
    /* o que cada nível do freio assistido faz, embaixo da opção */
    infoFreio(T){
      const i = T.el.querySelector('.c2d-freio-info'); if(!i) return;
      i.textContent = { desligado: 'Só você freia.', leve: 'Você freia. Se passar do ponto, a ajuda põe um terço do pedal.', medio: 'A ajuda só entra no último momento e freia o que faltar.', alto: 'O carro freia sozinho, com folga. Você só vira e acelera.' }[T.p.freioAuto] || '';
    },
    aplicarFaixa(T){
      const faixa = T.p.toque === 'faixa';
      T.el.querySelector('.c2d-faixa').hidden = !faixa;
      T.el.querySelectorAll('.c2d-tq-esq, .c2d-tq-dir').forEach(b => b.hidden = faixa);
    },

    fechar(semAviso){
      const T = C2D.Tela.aberta; if(!T) return;
      T.rodando = false; cancelAnimationFrame(T.raf); clearTimeout(T.camT);
      if(T.tres && T.R){ const R = T.R; T.tres = false; T.R = null; try { R.fim(); } catch(e){ console.warn(e); } }
      if(T.E) C2D.Entrada.soltar(T.E);
      document.removeEventListener('visibilitychange', T.visib);
      window.removeEventListener('resize', T.redim);
      T.el.remove();
      if(!document.getElementById('c2dGaragem')) C2D.Tela.fundoParado(false);
      C2D.Tela.aberta = null;
      const S = T.S, c = S && S.eu;
      /* no multiplayer o resultado é o da sala (chega na rodada): a tela só avisa que fechou */
      if(T.opc.rede){ if(!semAviso && T.opc.rede.fechou) T.opc.rede.fechou(T); return null; }
      if(S && S.tipo === 'corrida'){
        /* saiu antes da bandeirada: o carro do jogador abandona e o resto da corrida é simulado */
        if(!S.acabou){
          /* desistir no meio conta como abandono mecânico: não sorteia lesão como uma batida */
          if(c && c.estado === 'pista' && !c.autopiloto) C2D.Corrida.abandonar(S, c, 'MEC');
          let guarda = 0; while(!S.acabou && guarda++ < 120 * 60 * 90) C2D.Sessao.passo(S, null, C2D.DT);
        }
        const res = C2D.Corrida.resultado(S);
        if(!semAviso && T.opc.aoFim) T.opc.aoFim(res, id => C2D.Corrida.notasDe(S, id), S);
        return res;
      }
      const resumo = c ? { voltas: c.voltas, melhor: isFinite(c.melhor) ? c.melhor : null, historico: c.historico.slice() } : null;
      if(!semAviso && T.opc.aoFim) T.opc.aoFim(resumo);
      return resumo;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
