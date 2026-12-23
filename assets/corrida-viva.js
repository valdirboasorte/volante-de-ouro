/* A corrida ao vivo vista na pista 2D (assets/corrida-viva.css e assets/corrida2d/assistir2d.js).

   A corrida do muro (AoVivo) sempre teve o mapa do circuito. Aqui ela ganha uma segunda vista, a
   mesma pista 2D da corrida pilotada: os carros com a pintura e os patrocinadores deles, a câmera
   que segue quem você quiser, a torre e a estratégia do lado. É sempre opcional: o botão no alto
   troca de vista na hora, e a corrida continua do ponto em que estava. O motor é o mesmo: a vista
   não muda nenhum resultado.

   - chefe de equipe: antes de largar o jogo pergunta como acompanhar (central, pista 2D ou pilotar
     um dos carros) e guarda a escolha, se você pedir;
   - proprietário: assets/dono/assistir.js usa esta mesma tela para uma corrida do grupo;
   - carreira de piloto na simulação clássica: o botão também aparece.
   Fica fora dos <script> embutidos: a versão do jogo (o hash do multiplayer) não muda. */
(function(){
  if(typeof AoVivo === 'undefined' || typeof Gp === 'undefined') return;
  const guarda = (k, v) => { try { Store.set(k, v); } catch(e){} };
  const le = k => { try { return Store.get(k); } catch(e){ return null; } };
  const dom = id => document.getElementById(id);
  const temCanvas = (() => { try { return !!document.createElement('canvas').getContext('2d'); } catch(e){ return false; } })();

  const CV = window.CorridaViva = {
    V: null, carregando: false, vel: 2,
    /* dá para ver esta corrida na pista? (as estradas longas ficam no mapa, como na corrida pilotada) */
    pode(){ const R = AoVivo.R; return !!(temCanvas && window.Corrida2D && R && R.g && R.g.L <= 26000 && !(AoVivo.opc && AoVivo.opc.mp)); },
    podeNa(trkId, ano){ try { const g = Pista.de(trkId, ano); return !!(temCanvas && window.Corrida2D && g && g.L <= 26000); } catch(e){ return false; } },

    /* ── o botão no alto e a entrada na vista ── */
    aposMontar(){
      const ov = dom('aovivo'), ct = ov && ov.querySelector('.av-ctrl'); if(!ct || !CV.pode()) return;
      const g = document.createElement('div');
      g.className = 'av-vista'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Vista da corrida');
      g.innerHTML = '<button type="button" data-vista="mapa">Mapa</button><button type="button" data-vista="2d">Pista 2D</button>';
      ct.insertBefore(g, ct.firstChild);
      g.addEventListener('click', e => { const b = e.target.closest('[data-vista]'); if(!b) return; guarda('vdo_vista', b.dataset.vista); b.dataset.vista === '2d' ? CV.ligar() : CV.desligar(); });
      const vl = ov.querySelector('.av-vel');
      if(vl) vl.addEventListener('click', () => {
        if(!CV.V) return;
        /* a velocidade da pista 2D é guardada à parte: a do mapa continua a que era */
        guarda('vdo_vel2d', AoVivo.auto ? 'auto' : String(AoVivo.vel));
        guarda('vdo_velauto', CV.antes.auto ? '1' : '0'); guarda('vdo_velcorrida', String(CV.antes.vel));
      });
      CV.marcar();
      const quer = AoVivo.opc.vista || (le('vdo_vista') === '2d' ? '2d' : 'mapa');
      if(quer === '2d') CV.ligar();
    },
    marcar(){
      const ov = dom('aovivo'); if(!ov) return;
      const on = !!(CV.V || CV.carregando);
      ov.querySelectorAll('.av-vista button').forEach(b => { const s = (b.dataset.vista === '2d') === on; b.classList.toggle('on', s); b.setAttribute('aria-pressed', s ? 'true' : 'false'); });
      const g = ov.querySelector('.av-cam [data-cam="geral"]'); if(g) g.textContent = on ? 'TV' : 'Geral';
    },
    velocidade(v, auto){
      const ov = dom('aovivo');
      AoVivo.auto = !!auto; if(!auto) AoVivo.vel = v;
      if(ov) ov.querySelectorAll('.av-vel button').forEach(b => b.classList.toggle('on', auto ? b.dataset.v === 'auto' : +b.dataset.v === v));
      AoVivo.marcarVel();
    },

    ligar(){
      if(CV.V || CV.carregando || !CV.pode()) return;
      const ov = dom('aovivo'), mapa = ov.querySelector('.av-mapa'), R = AoVivo.R;
      CV.carregando = true;
      CV.antes = { auto: AoVivo.auto, vel: AoVivo.vel };
      ov.classList.add('av-2d'); ov.classList.toggle('av-2d-so', !R.carros.some(s => AoVivo.eMeu(s)));
      const cx = document.createElement('div'); cx.className = 'av2'; cx.id = 'av2';
      cx.innerHTML = `<canvas class="av2-cv" id="av2Cv" aria-label="A corrida na pista, vista de cima"></canvas>
        <div class="av2-carga"><b>Levando a câmera para a pista</b></div>
        <canvas class="av2-mini" id="av2Mini" aria-hidden="true"></canvas>
        <div class="av2-pe">
          <div class="av2-foco" id="av2Foco" hidden></div>
          <div class="av2-bt" role="group" aria-label="Câmera na pista">
            <button type="button" data-a="ant" aria-label="Carro da frente" title="Carro da frente">‹</button><button type="button" data-a="prox" aria-label="Carro de trás" title="Carro de trás">›</button>
            <i></i><button type="button" data-a="menos" aria-label="Afastar" title="Afastar">−</button><button type="button" data-a="mais" aria-label="Aproximar" title="Aproximar">+</button>
            <button type="button" data-a="girar" aria-label="Girar com o carro" title="A câmera gira com o carro ou fica com o norte para cima">Girar</button>
            <button type="button" data-a="limpa" aria-pressed="false" title="Esconde a torre e o muro">Só a pista</button>
          </div>
        </div>`;
      mapa.insertBefore(cx, mapa.firstChild);
      if(AoVivo.chefeMovel() && !AoVivo.mini){ AoVivo.mini = true; ov.dataset.mini = '1'; }
      const v2 = le('vdo_vel2d');
      CV.velocidade(AoVivo.VELS.indexOf(+v2) >= 0 ? +v2 : CV.vel, v2 === 'auto');
      CV.marcar();
      cx.querySelector('.av2-bt').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if(b) CV.acao(b.dataset.a, b); });
      cx.querySelector('.av2-cv').addEventListener('wheel', e => { e.preventDefault(); CV.acao(e.deltaY < 0 ? 'mais' : 'menos'); }, { passive: false });
      const larga = CV.luzesTV();
      window.Corrida2D.carregar().then(C2D => new Promise(ok => setTimeout(() => ok(C2D), 30))).then(C2D => {
        CV.carregando = false;
        if(AoVivo.R !== R || !dom('av2')) return;
        const zoom = +le('vdo_zoom2d') || (innerWidth <= 820 ? .95 : 1.15);
        const V = C2D.Assistir.criar(dom('av2Cv'), dom('av2Mini'), { zoom, camera: le('vdo_cam2d') === 'norte' ? 'norte' : 'perseguir', cat: AoVivo.opc.cat, marcas: AoVivo.opc.marcas || CV.marcasMinhas });
        CV.V = V; CV.C2D = C2D; CV.ultFoco = 0;
        cx.classList.add('pronta');
        CV.redim = () => { if(CV.V) C2D.Assistir.redimensionar(CV.V); };
        addEventListener('resize', CV.redim);
        if(window.ResizeObserver){ CV.obs = new ResizeObserver(() => CV.redim()); CV.obs.observe(mapa); }
        if(window.Sons && Sons.pista) Sons.pista(CV);
        if(larga) larga();
      }).catch(e => { console.error(e); CV.carregando = false; CV.desligar(); if(larga) larga(); if(UI.toast) UI.toast('Não deu para abrir a pista 2D nesta corrida. O mapa continua valendo.'); });
    },
    desligar(fim){
      const ov = dom('aovivo');
      if(CV.redim){ removeEventListener('resize', CV.redim); CV.redim = null; }
      if(CV.obs){ CV.obs.disconnect(); CV.obs = null; }
      if(CV.V){ if(window.Sons && Sons.pista) Sons.pista(null); CV.C2D.Assistir.fechar(CV.V); CV.V = null; }
      const cx = dom('av2'); if(cx) cx.remove();
      if(CV.antes && !fim) CV.velocidade(CV.antes.vel, CV.antes.auto);
      CV.antes = null; CV.carregando = false;
      if(ov && !fim){ ov.classList.remove('av-2d', 'av-2d-so', 'av-2d-limpa'); CV.marcar(); AoVivo.remedir(); }
    },

    /* quem só assiste também vê as cinco luzes (o motor espera a corrida começar na tela) */
    luzesTV(){
      const R = AoVivo.R;
      if(R.t > 0 || AoVivo._luzes || AoVivo._largada || R.carros.some(s => AoVivo.eMeu(s) && R.largadaJogador == null)) return null;
      AoVivo._largada = true;
      CV.acesas = 0;
      return () => {
        const passo = () => {
          if(AoVivo.R !== R) return;
          if(AoVivo.pausa) return setTimeout(passo, 300);
          if(CV.acesas < 5){ CV.acesas++; Som.luz(); setTimeout(passo, CV.acesas < 5 ? 850 : 900 + Math.random() * 1400); return; }
          CV.acesas = 0; Som.apagou(); AoVivo._largada = false; AoVivo.ult = performance.now();
        };
        setTimeout(passo, 900);
      };
    },

    acao(a, b){
      const V = CV.V, ov = dom('aovivo'); if(!V || !ov) return;
      if(a === 'mais' || a === 'menos'){ V.rd.zoom = Math.max(.5, Math.min(2.6, V.rd.zoom * (a === 'mais' ? 1.18 : 1 / 1.18))); guarda('vdo_zoom2d', V.rd.zoom.toFixed(2)); }
      else if(a === 'girar'){ V.rd.modo = V.rd.modo === 'perseguir' ? 'norte' : 'perseguir'; V.rd.cam.ok = false; guarda('vdo_cam2d', V.rd.modo); }
      else if(a === 'limpa'){ const on = ov.classList.toggle('av-2d-limpa'); if(b){ b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('on', on); b.textContent = on ? 'Mostrar painéis' : 'Só a pista'; } }
      else if(a === 'ant' || a === 'prox'){
        const ord = Gp.ordem(AoVivo.R).filter(s => s.estado !== 3), at = V.foco ? ord.findIndex(s => s.i === V.foco.gi) : 0;
        const s = ord[Math.max(0, Math.min(ord.length - 1, at + (a === 'prox' ? 1 : -1)))]; if(s){ AoVivo.sel = s.i; AoVivo.painel(); }
      }
    },

    /* ── o quadro: no lugar dos pontinhos do mapa ── */
    quadro(dt){
      const V = CV.V, agora = performance.now();
      if(!V || !V.rd) return;
      const S2 = V.S;
      if(AoVivo.R.t <= 0){ const l = document.querySelectorAll('#aovivo .av-luz.on').length; S2.luzes = l || CV.acesas || 0; }
      const s = CV.C2D.Assistir.quadro(V, dt, agora);
      if(agora - CV.ultFoco > 140){ CV.ultFoco = agora; CV.foco(s); }
      if(window.Sons && Sons.quadroViva) Sons.quadroViva(V, dt);
    },
    foco(s){
      const V = CV.V, R = AoVivo.R, box = dom('av2Foco'); if(!box || !s) return;
      const c = V.por[s.i], linhas = CV.torre && agoraMenos(CV.torreEm, 400) ? CV.torre : (CV.torreEm = performance.now(), CV.torre = Gp.torre(R));
      const k = linhas.findIndex(l => l.s === s), l = linhas[k], tras = linhas[k + 1], frente = linhas[k - 1];
      if(CV.focoI !== s.i || !box.firstChild){
        CV.focoI = s.i;
        const eq = window.Marcas && Marcas.placaEquipe ? Marcas.placaEquipe(s.c.eq, R.ent.sk, R.ent.ano, 'av2-eq') : '';
        box.innerHTML = `<b class="av2-pos"></b><s style="background:${esc(s.c.cor)}"></s>
          <div class="av2-nome"><b data-i18n-ignore>${esc(s.c.nome)}</b><span data-i18n-ignore>${esc(s.c.eq || '')}</span></div>${eq}
          <div class="av2-vel"><b></b><span>km/h</span></div><div class="av2-m"><b></b><span>marcha</span></div>
          <div class="av2-pn"><span class="av-pn"></span><div><i></i></div></div>
          <dl><div><dt>À frente</dt><dd class="av2-f"></dd></div><div><dt>Atrás</dt><dd class="av2-t"></dd></div></dl>`;
        box.hidden = false; box.classList.toggle('meu', !!c.meu);
      }
      const q = x => box.querySelector(x), t = (n, v) => { if(n && n.textContent !== v) n.textContent = v; };
      t(q('.av2-pos'), s.estado === 3 ? '–' : String(k + 1));
      t(q('.av2-vel b'), String(Math.round(c.v * 3.6)));
      t(q('.av2-m b'), c.sp.marchas <= 1 ? 'D' : c.v < 1 ? 'N' : String(c.marcha));
      const pn = q('.av-pn'); if(pn.textContent !== s.pneu.c){ pn.className = 'av-pn ' + s.pneu.c; pn.textContent = s.pneu.c; }
      const g = Math.min(1, s.pneu.gasto), b = q('.av2-pn i'); b.style.width = Math.round((1 - g) * 100) + '%'; b.className = g > .8 ? 'ruim' : g > .55 ? 'meio' : '';
      const gap = x => !x ? '—' : x.voltasAtras ? x.dif : (x.int || x.dif || '—');
      t(q('.av2-f'), s.estado === 3 ? 'Fora' : !frente ? 'Líder' : gap(l));
      t(q('.av2-t'), s.estado === 3 || !tras || tras.s.estado === 3 ? '—' : gap(tras));
    },

    /* os patrocinadores que estão nos seus carros: os contratos do chefe, principal na frente */
    marcasMinhas(){
      try {
        if(!window.Marcas || typeof C === 'undefined' || !C || !C.patro) return null;
        return C.patro.filter(p => !p.calote && !p.rompido).sort((a, b) => (b.principal ? 1 : 0) - (a.principal ? 1 : 0) || b.valor - a.valor).map(p => Marcas.idDe(p.nome)).filter((x, i, a) => x && a.indexOf(x) === i);
      } catch(e){ return null; }
    },

    /* ── o chefe escolhe antes de largar ── */
    escolha(){ const m = le('vdo_chefecorrida'); return m === 'mapa' || m === '2d' || m === 'pilotar' ? m : 'perguntar'; },
    perguntar(ent, ir){
      const meus = ent.carros.filter(c => c.ctrl), pil = le('vdo_chefecarro');
      const aj = CV.ajustes();
      const DIST = [[.1, 'Sprint (10%)'], [.2, 'Curta (20%)'], [.35, 'Média (35%)'], [.5, 'Longa (50%)'], [1, 'Completa (100%)']], NIV = [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil'], ['lenda', 'Lenda']];
      CV._ir = (k, id) => {
        const d = dom('cvDist'), n = dom('cvIA');
        if(d) guarda('vdo_chefedist', d.value); if(n) guarda('vdo_chefeia', n.value);
        CV._ir = null; UI.close(); ir(k, id);
      };
      UI.modal(UI.head('Como você quer acompanhar a corrida?', '<span data-i18n-ignore>GP ' + esc(ent.gp || '') + ' · ' + ent.ano + '</span>', false) +
        `<div class="mbd cv-esc">
          <button class="dil" onclick="CorridaViva._ir('2d')"><b>Assistir na pista 2D</b><span>Seus carros na pista, com a câmera em quem você quiser, e a estratégia ao lado. Dá para acelerar, frear e pausar o tempo.</span></button>
          <button class="dil" onclick="CorridaViva._ir('mapa')"><b>Mapa e torre de tempos</b><span>O mapa do circuito, a torre de tempos e o muro, como sempre.</span></button>
          <div class="cv-pil"><b>Pilotar você mesmo</b><span>Opcional: assuma o volante de um dos carros. O outro corre com o piloto dele e a equipe cuida das paradas.</span>
            <div class="cv-pil-b">${meus.map(c => `<button class="btn btn-sm${c.id === pil ? ' btn-gold' : ''}" onclick="CorridaViva._ir('pilotar',${esc(JSON.stringify(String(c.id)))})" data-i18n-ignore>${esc(c.nome)}</button>`).join('')}</div>
            <div class="cv-pil-o"><label>Distância na 2D <select id="cvDist">${DIST.map(([v, t]) => `<option value="${v}"${v === aj.dist ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
              <label>Rivais na pista <select id="cvIA">${NIV.map(([v, t]) => `<option value="${v}"${v === aj.ia ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div></div>
        </div>`);
    },
    ajustes(){ const d = +le('vdo_chefedist'), n = le('vdo_chefeia'); return { dist: d > 0 && d <= 1 ? d : .2, ia: /^(facil|medio|dificil|lenda)$/.test(n || '') ? n : 'medio' }; }
  };
  function agoraMenos(t, ms){ return t && performance.now() - t < ms; }

  /* ── os encaixes na corrida ao vivo ── */
  const montar0 = AoVivo.montar, mover0 = AoVivo.mover, fechar0 = AoVivo.fechar, abrir0 = AoVivo.abrir, cam0 = AoVivo.marcarCam, vis0 = AoVivo.mapaVisivel, velA0 = AoVivo.velAgora, esc0 = AoVivo.escolherPiloto, passo0 = Gp.passo;
  AoVivo.montar = function(){ const r = montar0.apply(this, arguments); try { CV.torre = null; CV.focoI = null; CV.aposMontar(); } catch(e){ console.error(e); } return r; };
  AoVivo.mover = function(dt){ if(!CV.V) return mover0.apply(this, arguments); try { CV.quadro(dt); } catch(e){ console.error(e); CV.desligar(); } };
  AoVivo.fechar = function(){ try { CV.desligar(true); } catch(e){} return fechar0.apply(this, arguments); };
  /* escolher uma câmera tira a seleção da torre, senão ela continuaria mandando */
  AoVivo.marcarCam = function(){ if(CV.V){ AoVivo.sel = null; CV.V.tvAte = 0; } return cam0.apply(this, arguments); };
  AoVivo.mapaVisivel = function(){ return CV.V && AoVivo.chefeMovel() ? AoVivo.aba === 'circuito' || AoVivo.aba === 'corrida' : vis0.apply(this, arguments); };
  /* na pista, a velocidade automática corre menos: dá para ver o que acontece */
  AoVivo.velAgora = function(){
    if(!CV.V || !AoVivo.auto || (AoVivo.opc && AoVivo.opc.mp)) return velA0.apply(this, arguments);
    const m = AoVivo.momento(); return m === 'box' || m === 'seu' || m === 'boxes' ? 1 : m ? 2 : 6;
  };
  AoVivo.escolherPiloto = function(i){ const r = esc0.apply(this, arguments); if(CV.V){ AoVivo.cam = 'i:' + i; AoVivo.marcarCam(); } return r; };
  /* a velocidade no começo do passo: o visor desenha a curva entre um passo e outro */
  Gp.passo = function(R){ if(CV.V && R === AoVivo.R) for(const s of R.carros) s.vAnt = s.v; return passo0.apply(this, arguments); };
  AoVivo.abrir = function(ent, opc, aoFim){
    const eu = this, segue = o => abrir0.call(eu, ent, o || opc, aoFim);
    if(!opc || !opc.chefe || opc.mp || opc.vista || typeof requestAnimationFrame !== 'function' || !CV.podeNa(ent.trkId, ent.ano)) return segue();
    const ir = (k, id) => {
      if(k !== 'pilotar') return segue(Object.assign({}, opc, { vista: k }));
      guarda('vdo_chefecarro', id);
      window.Corrida2D.carregar().then(C2D => C2D.PilotarChefe.corrida(ent, opc, id, aoFim, CV.ajustes())).catch(e => { console.error(e); segue(); });
    };
    const m = CV.escolha();
    if(m === 'perguntar') return CV.perguntar(ent, ir);
    ir(m === 'pilotar' ? '2d' : m);
  };
  addEventListener('keydown', e => {
    if(!CV.V || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '') || AoVivo._luzes) return;
    const a = { ArrowUp: 'ant', ArrowLeft: 'ant', ArrowDown: 'prox', ArrowRight: 'prox', '+': 'mais', '=': 'mais', '-': 'menos', c: 'girar', C: 'girar' }[e.key];
    if(a){ e.preventDefault(); CV.acao(a); }
  });
})();
