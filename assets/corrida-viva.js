/* A corrida ao vivo vista na pista, de cima (2D) ou em 3D (assets/corrida-viva.css,
   assets/corrida2d/assistir2d.js e, no 3D, assets/corrida2d/vista3d.js).

   A corrida do muro (AoVivo) sempre teve o mapa do circuito. Aqui ela ganha mais duas vistas, as
   mesmas da corrida pilotada: a pista 2D e o 3D. Os carros com a pintura e os patrocinadores deles,
   a câmera em quem você quiser, a torre e a estratégia do lado. É sempre opcional: os botões no alto
   trocam de vista na hora, e a corrida continua do ponto em que estava. O motor é o mesmo: a vista
   não muda nenhum resultado.

   - chefe de equipe: antes de largar o jogo pergunta como acompanhar (3D, pista 2D, central ou
     pilotar um dos carros) e guarda a escolha, se você pedir;
   - proprietário: assets/dono/assistir.js usa esta mesma tela para uma corrida do grupo;
   - carreira de piloto na simulação clássica: o botão também aparece.
   Fica fora dos <script> embutidos: a versão do jogo (o hash do multiplayer) não muda. */
(function(){
  if(typeof AoVivo === 'undefined' || typeof Gp === 'undefined') return;
  const guarda = (k, v) => { try { Store.set(k, v); } catch(e){} };
  const le = k => { try { return Store.get(k); } catch(e){ return null; } };
  const dom = id => document.getElementById(id);
  const temCanvas = (() => { try { return !!document.createElement('canvas').getContext('2d'); } catch(e){ return false; } })();

  const CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h10.5a2 2 0 0 1 2 2v1.6l3.6-2.3a.6.6 0 0 1 .9.5v7.4a.6.6 0 0 1-.9.5l-3.6-2.3v1.6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/></svg>';

  const ENG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>';

  const TELA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';

  const CV = window.CorridaViva = {
    /* vista: 'mapa' | '2d' | '3d'; pedido: muda a cada troca, para um 3D que termina de abrir tarde se desfazer */
    V: null, carregando: false, vel: 2, vista: 'mapa', pedido: 0, segura: false, luzesDepois: null,
    tem3d(){ return !!(window.Corrida2D && Corrida2D.tem3d && Corrida2D.tem3d()); },
    /* a vista com que esta corrida deve abrir */
    quer(){ const v = AoVivo.opc.vista || le('vdo_vista'); return v === '3d' ? (CV.tem3d() ? '3d' : '2d') : v === '2d' ? '2d' : 'mapa'; },
    /* dá para ver esta corrida na pista? (as estradas longas ficam no mapa, como na corrida pilotada) */
    pode(){ const R = AoVivo.R; return !!(temCanvas && window.Corrida2D && R && R.g && R.g.L <= 26000); },
    /* no multiplayer quem manda no relógio é a sala: a pista só mostra (sem velocidade própria e sem parar para o replay) */
    emRede(){ return !!(AoVivo.opc && AoVivo.opc.mp); },
    podeNa(trkId, ano){ try { const g = Pista.de(trkId, ano); return !!(temCanvas && window.Corrida2D && g && g.L <= 26000); } catch(e){ return false; } },

    /* ── o botão no alto e a entrada na vista ── */
    aposMontar(){
      const ov = dom('aovivo'), ct = ov && ov.querySelector('.av-ctrl'); if(!ct || !CV.pode()) return;
      const g = document.createElement('div');
      g.className = 'av-vista'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Vista da corrida');
      g.innerHTML = '<button type="button" data-vista="mapa">Mapa</button><button type="button" data-vista="2d" title="A pista vista de cima">2D</button>' + (CV.tem3d() || window.Corrida2D.naPasta ? '<button type="button" data-vista="3d" title="A pista em 3D, com câmeras de TV">3D</button>' : '');
      ct.insertBefore(g, ct.firstChild);
      g.addEventListener('click', e => { const b = e.target.closest('[data-vista]'); if(!b || b.dataset.vista === CV.vista) return; if(b.dataset.vista === '3d' && !CV.tem3d()){ if(UI.toast) UI.toast(Corrida2D.porque3d()); return; } guarda('vdo_vista', b.dataset.vista); b.dataset.vista === 'mapa' ? CV.desligar() : CV.ligar(b.dataset.vista); });
      const vl = ov.querySelector('.av-vel');
      if(vl) vl.addEventListener('click', () => {
        if(!CV.V || CV.emRede()) return;
        /* a velocidade da pista 2D é guardada à parte: a do mapa continua a que era */
        guarda('vdo_vel2d', AoVivo.auto ? 'auto' : String(AoVivo.vel));
        guarda('vdo_velauto', CV.antes.auto ? '1' : '0'); guarda('vdo_velcorrida', String(CV.antes.vel));
      });
      const tm = ov.querySelector('.av-torre-modo'); if(tm) tm.addEventListener('click', () => { tm.classList.toggle('aberta'); });
      CV.marcar();
      const quer = CV.quer();
      if(quer !== 'mapa') CV.ligar(quer);
    },
    marcar(){
      const ov = dom('aovivo'); if(!ov) return;
      const on = !!(CV.V || CV.carregando); if(!on) CV.vista = 'mapa';
      ov.querySelectorAll('.av-vista button').forEach(b => { const s = b.dataset.vista === CV.vista; b.classList.toggle('on', s); b.setAttribute('aria-pressed', s ? 'true' : 'false'); });
      const g = ov.querySelector('.av-cam [data-cam="geral"]'); if(g) g.textContent = on ? 'TV' : 'Geral';
    },
    velocidade(v, auto){
      const ov = dom('aovivo');
      if(CV.emRede()) return AoVivo.marcarVel();
      AoVivo.auto = !!auto; if(!auto) AoVivo.vel = v;
      if(ov) ov.querySelectorAll('.av-vel button').forEach(b => b.classList.toggle('on', auto ? b.dataset.v === 'auto' : +b.dataset.v === v));
      AoVivo.marcarVel();
    },

    ligar(k, qualidade){
      k = k === '3d' && CV.tem3d() ? '3d' : '2d';
      if(((CV.V || CV.carregando) && CV.vista === k) || !CV.pode()) return;
      if(CV.V || CV.carregando) CV.desligar(false, true);
      const ov = dom('aovivo'), mapa = ov.querySelector('.av-mapa'), R = AoVivo.R, tres = k === '3d', meu = ++CV.pedido;
      CV.carregando = true; CV.vista = k;
      CV.antes = { auto: AoVivo.auto, vel: AoVivo.vel };
      ov.classList.add('av-2d'); ov.classList.toggle('av-3d', tres); ov.classList.toggle('av-2d-so', !R.carros.some(s => AoVivo.eMeu(s)));
      const cx = document.createElement('div'); cx.className = 'av2' + (tres ? ' av2-tres' : ''); cx.id = 'av2';
      cx.innerHTML = `<canvas class="av2-cv" id="av2Cv" aria-label="${tres ? 'A corrida na pista em 3D' : 'A corrida na pista, vista de cima'}"></canvas>
        ${tres ? '<div class="av2-nomes" id="av2Nomes"></div>' : ''}
        <div class="av2-carga"><b>Levando a câmera para a pista</b></div>
        <div class="av2-radio" id="av2Radio" aria-live="polite" hidden></div>
        <div class="av2-parada" id="av2Parada" hidden></div>
        <div class="av2-dir"><canvas class="av2-mini" id="av2Mini" aria-hidden="true"></canvas><div class="av2-pil" id="av2Pil"></div></div>
        <div class="av2-pe">
          <div class="av2-foco" id="av2Foco" hidden></div>
          <div class="av2-bt" role="group" aria-label="Câmera na pista">
            <button type="button" data-a="ant" aria-label="Carro da frente" title="Carro da frente">‹</button><button type="button" data-a="prox" aria-label="Carro de trás" title="Carro de trás">›</button>
            <i></i>${tres ? `<label class="av3-cam" title="Câmera (tecla C)">${CAM}<select data-c3="camera" aria-label="Câmera"></select></label>
            <button type="button" data-a="ajustes" aria-label="Ajustes do 3D" title="Ajustes do 3D" aria-expanded="false" aria-controls="av3Aj">${ENG}</button>`
            : `<button type="button" data-a="menos" aria-label="Afastar" title="Afastar">−</button><button type="button" data-a="mais" aria-label="Aproximar" title="Aproximar">+</button>
            <button type="button" data-a="girar" aria-label="Girar com o carro" title="A câmera gira com o carro ou fica com o norte para cima">Girar</button>`}
            <button type="button" data-a="replays" aria-expanded="false" aria-controls="av2Rp" title="Rever momentos da corrida (tecla R)" hidden>Replays</button>
            <button type="button" data-a="limpa" aria-pressed="false" title="Esconde a torre e o muro">Só a pista</button>
            ${document.fullscreenEnabled ? `<button type="button" data-a="cheia" aria-label="Tela cheia" title="Tela cheia (tecla F)">${TELA}</button>` : ''}
          </div>
        </div>
        <button type="button" class="av2-rpchip" id="av2Chip" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M7 2.8v4h4M10.3 9l5 3-5 3z"/></svg><span><small>Ver o replay</small><b data-i18n-ignore></b></span></button>
        <div class="av2-rp" id="av2Rp" hidden><div class="av2-rp-cab"><b>Rever momentos</b><label><input type="checkbox" id="av2Auto"> Passar sozinho</label></div><ul></ul></div>
        ${tres ? `<div class="av3-aj" id="av3Aj" hidden><div class="av3-zm"><span>Distância da câmera</span><span><button type="button" data-a="menos" aria-label="Afastar" title="Afastar">−</button><button type="button" data-a="mais" aria-label="Aproximar" title="Aproximar">+</button></span></div><label>Qualidade do 3D <select data-c3="qualidade"></select></label>
          <label><input type="checkbox" data-c3="borrao"> Borrão de movimento</label><label><input type="checkbox" data-c3="balanco"> Câmera balança com o carro</label><label><input type="checkbox" data-c3="nomes"> Nomes sobre os carros</label></div>` : ''}`;
      mapa.insertBefore(cx, mapa.firstChild);
      if(AoVivo.chefeMovel() && !AoVivo.mini){ AoVivo.mini = true; ov.dataset.mini = '1'; }
      const v2 = le('vdo_vel2d');
      CV.velocidade(AoVivo.VELS.indexOf(+v2) >= 0 ? +v2 : CV.vel, v2 === 'auto');
      CV.marcar();
      if(ov.classList.contains('av-2d-limpa')){ const b = cx.querySelector('[data-a="limpa"]'); b.setAttribute('aria-pressed', 'true'); b.classList.add('on'); b.textContent = 'Mostrar painéis'; }
      cx.addEventListener('click', e => {
        const b = e.target.closest('[data-a]'); if(b) return CV.acao(b.dataset.a, b);
        if(e.target.closest('.rp')) return;
        if(e.target.closest('#av2Chip')) return CV.oferta && CV.replay(CV.oferta);
        const mo = e.target.closest('[data-mo]'); if(mo && CV.V) return CV.replay(CV.V.S.momentos.find(m => m.id === +mo.dataset.mo));
        const tg = e.target.closest('.av2-tag'); if(tg) return CV.seguir(+tg.dataset.i);
        const p = e.target.closest('.av2-p'); if(p) CV.toquePiloto(p, e.target.closest('[data-r],[data-box]'));
      });
      if(tres) CV.arrastar(cx);
      CV.muroBotao(ov); CV.pilHtml = '';
      cx.addEventListener('wheel', e => { if(!e.target.closest('.av2-cv')) return; e.preventDefault(); CV.acao(e.deltaY < 0 ? 'mais' : 'menos'); }, { passive: false });
      const au = cx.querySelector('#av2Auto'); au.checked = le('vdo_replayauto') === '1'; au.addEventListener('change', () => guarda('vdo_replayauto', au.checked ? '1' : '0'));
      if(tres) cx.addEventListener('change', e => { const c = e.target.closest('[data-c3]'); if(c) CV.ajuste3(c.dataset.c3, c.type === 'checkbox' ? c.checked : c.value); });
      /* o 3D leva alguns segundos para abrir: até lá a corrida espera */
      CV.segura = tres;
      const larga = CV.luzesTV(), vale = () => CV.pedido === meu && AoVivo.R === R && !!dom('av2');
      window.Corrida2D.carregar().then(C2D => new Promise(ok => setTimeout(() => ok(C2D), 30))).then(async C2D => {
        if(!vale()) return;
        const zoom = +le('vdo_zoom2d') || (innerWidth <= 820 ? .95 : 1.15);
        const opV = { zoom, camera: le('vdo_cam2d') === 'norte' ? 'norte' : 'perseguir', cat: AoVivo.opc.cat, marcas: AoVivo.opc.marcas || CV.marcasMinhas };
        let V;
        if(tres){
          V = C2D.Assistir.montar(dom('av2Cv'), dom('av2Mini'), opV);
          const carga = C2D.Vista3.cortina(cx.querySelector('.av2-carga'), V.P, R.ent.gp ? 'GP ' + R.ent.gp : '');
          await C2D.Assistir.criar3(V, (f, n) => { if(vale()) carga.passo(f, n); }, () => { if(vale()) CV.caiu(); }, qualidade);
          if(!vale()){ C2D.Assistir.fechar(V); return; }
          const q = x => cx.querySelector('[data-c3="' + x + '"]'), p = C2D.Vista3.pref();
          q('camera').innerHTML = C2D.Vista3.opcoes(C2D.Vista3.ASSISTIR.map(id => [id, C2D.Vista3.nome(id)]), V.camera);
          q('qualidade').innerHTML = C2D.Vista3.opcoes(C2D.Vista3.QUALIDADES, p.qualidade); q('borrao').checked = p.borrao !== false; q('balanco').checked = p.balanco !== false; q('nomes').checked = CV.comNomes();
        } else V = C2D.Assistir.criar(dom('av2Cv'), dom('av2Mini'), opV);
        CV.carregando = false; CV.V = V; CV.C2D = C2D; CV.ultFoco = 0; CV.radio0(R);
        cx.classList.add('pronta');
        CV.redim = () => { if(CV.V) C2D.Assistir.redimensionar(CV.V); };
        addEventListener('resize', CV.redim);
        if(window.ResizeObserver){ CV.obs = new ResizeObserver(() => { if(CV.redim) CV.redim(); }); CV.obs.observe(mapa); }
        if(window.Sons && Sons.pista) Sons.pista(CV);
        CV.soltar();
        if(larga) larga();
      }).catch(e => {
        console.error(e); if(!vale()) return;
        CV.desligar();
        if(larga) larga();
        if(tres){ CV.ligar('2d'); if(UI.toast) UI.toast('Não deu para abrir o 3D nesta corrida. A pista 2D continua valendo.'); }
        else if(UI.toast) UI.toast('Não deu para abrir a pista 2D nesta corrida. O mapa continua valendo.');
      });
    },
    /* a corrida (e as luzes do chefe, se estavam esperando) segue */
    soltar(){
      CV.segura = false; const f = CV.luzesDepois; CV.luzesDepois = null;
      if(f && AoVivo.R && AoVivo.R.t === 0 && !AoVivo.R.fim && dom('aovivo')) f();
    },
    /* a placa de vídeo desistiu no meio da corrida: na primeira vez o 3D reabre mais leve; se cair de
       novo, a mesma corrida continua na pista 2D */
    caiu(){
      setTimeout(() => {
        const V = CV.V; if(CV.vista !== '3d' || !AoVivo.R || !V) return;
        const X = CV.C2D.Vista3, q = CV.caiuEm === AoVivo.R ? null : X.menor(V.rd.nomeQ); CV.caiuEm = AoVivo.R;
        if(q) X.anotar(q);
        CV.desligar(false, true); CV.ligar(q ? '3d' : '2d', q);
        if(UI.toast) UI.toast(q ? 'Faltou memória de vídeo: o 3D está voltando mais leve.' : 'A placa de vídeo parou de desenhar o 3D: a corrida continua em 2D.');
      }, 0);
    },
    ajuste3(k, v){
      const V = CV.V; if(!V || !V.tres) return; const X = CV.C2D.Vista3;
      if(k === 'camera') CV.C2D.Assistir.camera3(V, v);
      else if(k === 'qualidade'){ X.salvar({ qualidade: v, medida: null }); CV.desligar(false, true); CV.ligar('3d'); }
      else if(k === 'borrao'){ X.salvar({ borrao: v }); V.rd.op.borrao = v; }
      else if(k === 'balanco'){ X.salvar({ balanco: v }); V.rd.balancar(v); }
      else if(k === 'nomes') guarda('vdo_nomes3d', v ? '1' : '0');
    },
    desligar(fim, troca){
      const ov = dom('aovivo'); CV.pedido++;
      if(CV.rep) CV.C2D.Replay.fechar(CV.rep); CV.oferta = null;
      if(CV.redim){ removeEventListener('resize', CV.redim); CV.redim = null; }
      if(CV.obs){ CV.obs.disconnect(); CV.obs = null; }
      if(CV.V){ if(window.Sons && Sons.pista) Sons.pista(null); CV.C2D.Assistir.fechar(CV.V); CV.V = null; }
      const cx = dom('av2'); if(cx) cx.remove();
      if(CV.antes && !fim) CV.velocidade(CV.antes.vel, CV.antes.auto);
      CV.antes = null; CV.carregando = false; CV.vista = 'mapa';
      if(fim){ CV.segura = false; CV.luzesDepois = null; }
      else if(!troca) CV.soltar();
      if(ov && !fim){ const mb = ov.querySelector('.av-murob'); if(mb) mb.remove(); ov.classList.remove('av-2d', 'av-2d-so', 'av-3d', 'av-muro-on'); if(!troca) ov.classList.remove('av-2d-limpa'); CV.marcar(); AoVivo.remedir(); }
    },

    /* quem só assiste também vê as cinco luzes (o motor espera a corrida começar na tela) */
    luzesTV(){
      const R = AoVivo.R;
      if(CV.emRede() || R.t > 0 || AoVivo._luzes || AoVivo._largada || R.carros.some(s => AoVivo.eMeu(s) && R.largadaJogador == null)) return null;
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

    /* ── rever um momento no meio da corrida ──
       a corrida do muro espera, o replay passa na mesma pista (assets/corrida2d/replay2d.js) e depois
       tudo segue do ponto em que estava */
    replay(m){
      const V = CV.V, C2D = CV.C2D, ov = dom('aovivo'), cx = dom('av2'); if(!V || !V.rd || !m || !m.pronto || CV.rep || !cx || !C2D.Replay) return;
      const S = V.S, rd = V.rd, X = C2D.Vista3; CV.oferta = null; dom('av2Chip').hidden = true; CV.listaReplays(false);
      const segurava = CV.segura; CV.segura = true; ov.classList.add('av-em-replay');
      CV.rep = C2D.Replay.abrir({
        S, el: cx, voltar: 'Voltar à corrida', cameras: V.tres ? ['tv', 'heli', 'tras', 'longe', 'camt', 'piloto', 'lateral'].map(id => [id, X.nome(id)]) : [],
        camera: V.tres ? id => { if(id) rd.usarCamera(id); return rd.modo; } : null,
        desenhar: (foco, dt) => { if(V.tres){ rd.ritmo = 1; rd.quadro(S.carros, foco, 1, dt); } else C2D.Render.quadro(rd, S.carros, foco, 1, dt); },
        marcar: c => { if(V.tres) rd.marcar(c); else if(Math.abs(c.x - rd.cam.x) < 140 && Math.abs(c.y - rd.cam.y) < 140) C2D.Render.marcar(rd, c); },
        limpar: () => { if(V.tres){ if(rd.cortar) rd.cortar(); } else { rd.cam.ok = false; if(rd.particulas) rd.particulas.length = 0; } },
        aoFechar: () => { CV.rep = null; CV.segura = segurava; ov.classList.remove('av-em-replay'); V.foco = null; }
      }, m);
      if(!CV.rep){ CV.segura = segurava; ov.classList.remove('av-em-replay'); }
    },
    /* o momento que acabou de ficar pronto: um botão por alguns segundos, ou direto, se você pediu */
    oferecer(agora){
      const V = CV.V, chip = dom('av2Chip'), bt = document.querySelector('#av2 [data-a="replays"]'); if(!V || !chip || !CV.C2D.Replay || CV.emRede()) return;
      const m = CV.C2D.Replay.novidade(V.S);
      if(m){
        if(bt && bt.hidden) bt.hidden = false; if(!dom('av2Rp').hidden) CV.listaReplays(true);
        if(le('vdo_replayauto') === '1' && !AoVivo.R.pergunta && !AoVivo.R.fim) return CV.replay(m);
        CV.oferta = m; CV.ofertaAte = agora + 12000; chip.querySelector('b').textContent = CV.C2D.Replay.nome(m, V.S); chip.hidden = false; chip.classList.remove('entra'); void chip.offsetWidth; chip.classList.add('entra');
      } else if(CV.oferta && agora > CV.ofertaAte){ CV.oferta = null; chip.hidden = true; }
    },
    listaReplays(abre){
      const p = dom('av2Rp'), b = document.querySelector('#av2 [data-a="replays"]'), V = CV.V; if(!p || !V) return; if(abre == null) abre = p.hidden;
      p.hidden = !abre; if(b){ b.setAttribute('aria-expanded', abre ? 'true' : 'false'); b.classList.toggle('on', abre); }
      if(abre) p.querySelector('ul').innerHTML = CV.C2D.Replay.lista(V.S).map(m => `<li><button type="button" data-mo="${m.id}" data-tipo="${m.fogo ? 'fogo' : m.tipo}"><span><span>Volta</span> <b data-i18n-ignore>${m.volta}</b></span><span data-i18n-ignore>${esc(CV.C2D.Replay.nome(m, V.S))}</span></button></li>`).join('');
    },

    acao(a, b){
      const V = CV.V, ov = dom('aovivo'); if(!V || !ov || CV.rep) return;
      if(a === 'replays') return CV.listaReplays();
      if(V.tres && (a === 'mais' || a === 'menos')) CV.C2D.Vista3.salvar({ zoomTV: V.rd.zoomar(V.rd.zoom * (a === 'mais' ? 1.12 : 1 / 1.12)) });
      else if(V.tres && a === 'girar'){ const s = dom('av2').querySelector('[data-c3="camera"]'); s.selectedIndex = (s.selectedIndex + 1) % s.options.length; CV.ajuste3('camera', s.value); }
      else if(a === 'ajustes'){ const p = dom('av3Aj'); p.hidden = !p.hidden; if(b){ b.setAttribute('aria-expanded', p.hidden ? 'false' : 'true'); b.classList.toggle('on', !p.hidden); } }
      else if(a === 'mais' || a === 'menos'){ V.rd.zoom = Math.max(.5, Math.min(2.6, V.rd.zoom * (a === 'mais' ? 1.18 : 1 / 1.18))); guarda('vdo_zoom2d', V.rd.zoom.toFixed(2)); }
      else if(a === 'girar'){ V.rd.modo = V.rd.modo === 'perseguir' ? 'norte' : 'perseguir'; V.rd.cam.ok = false; guarda('vdo_cam2d', V.rd.modo); }
      else if(a === 'limpa'){ const on = ov.classList.toggle('av-2d-limpa'); if(b){ b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('on', on); b.textContent = on ? 'Mostrar painéis' : 'Só a pista'; } }
      else if(a === 'cheia'){ if(document.fullscreenElement) document.exitFullscreen(); else ov.requestFullscreen().catch(() => {}); }
      else if(a === 'ant' || a === 'prox'){
        const ord = Gp.ordem(AoVivo.R).filter(s => s.estado !== 3), at = V.foco ? ord.findIndex(s => s.i === V.foco.gi) : 0;
        const s = ord[Math.max(0, Math.min(ord.length - 1, at + (a === 'prox' ? 1 : -1)))]; if(s){ AoVivo.sel = s.i; AoVivo.painel(); }
      }
    },

    /* ── o muro por cima da pista: aberto, a estratégia inteira; fechado, um cartão curto por carro ── */
    muroBotao(ov){
      if(ov.classList.contains('av-2d-so')) return;
      const g = ov.querySelector('.av-vista'); if(!g || ov.querySelector('.av-murob')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'av-murob'; b.title = 'Abre e fecha a estratégia (tecla M)'; b.textContent = 'Muro';
      g.after(b); b.addEventListener('click', () => CV.muro());
      CV.muro(le('vdo_muro') === '1', true);
    },
    muro(on, quieto){
      const ov = dom('aovivo'), b = ov && ov.querySelector('.av-murob'); if(!b) return;
      if(on == null) on = !ov.classList.contains('av-muro-on');
      ov.classList.toggle('av-muro-on', on); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if(!quieto) guarda('vdo_muro', on ? '1' : '0');
    },
    /* o cartão: posição, pneu, quem está à frente, o ritmo pedido e o chamado da equipe */
    pilotos(){
      const cx = dom('av2Pil'), R = AoVivo.R; if(!cx || !R) return;
      const meus = R.carros.filter(s => AoVivo.eMeu(s)); if(!meus.length) return;
      const linhas = CV.torre || Gp.torre(R), gestao = !!R.ent.gestao;
      const h = meus.map(s => {
        const k = linhas.findIndex(l => l.s === s), l = linhas[k] || {}, fr = linhas[k - 1], fora = s.estado === 3, g = Math.min(1, s.pneu.gasto), sg = s.sugestao && s.estado === 0 && !s.parar && !R.bandeira ? s.sugestao : null;
        const jeito = s.auto ? 'auto' : s.modo, box = s.estado === 1 || s.estado === 2 || s.estado === 5;
        const nota = fora ? 'Fora' : box ? 'Nos boxes' : !fr ? 'Líder' : `<span data-i18n-ignore>${esc(Central.sigla(fr.s.c.nome))} ${esc(String(l.voltasAtras ? l.dif : l.int || l.dif || ''))}</span>`;
        return `<div class="av2-p${sg ? ' chama' : ''}" data-i="${s.i}"><button type="button" class="av2-p-t" title="Abrir a estratégia"><b>${fora ? '–' : k + 1}</b><s style="background:${esc(s.c.cor)}"></s><span class="av2-p-n" data-i18n-ignore>${esc(Engine.sobrenome(s.c.nome))}</span><em>${nota}</em></button>
          <div class="av2-p-d"><span class="av-pn ${s.pneu.c}">${s.pneu.c}</span><u title="Pneu"><i class="${g > .8 ? 'ruim' : g > .55 ? 'meio' : ''}" style="width:${Math.round((1 - g) * 100)}%"></i></u>
          ${gestao && !fora ? `<div role="group" aria-label="Ritmo">${[['poupar', 'Poupar'], ['auto', 'Auto'], ['atacar', 'Atacar']].map(([m, n]) => `<button type="button" data-r="${m}"${jeito === m ? ' class="on"' : ''} aria-pressed="${jeito === m}">${n}</button>`).join('')}</div>` : ''}</div>
          ${s.parar && !box ? `<p>Box nesta volta <span class="av-pn ${s.parar}">${s.parar}</span><button type="button" data-box="">Cancelar</button></p>` : sg ? `<p>A equipe pede box <span class="av-pn ${sg.c}">${sg.c}</span><button type="button" data-box="${sg.c}">Chamar</button></p>` : ''}</div>`;
      }).join('');
      if(h !== CV.pilHtml){ CV.pilHtml = h; cx.innerHTML = h; }
    },
    toquePiloto(p, b){
      const i = +p.dataset.i, R = AoVivo.R; if(!R || !R.carros[i]) return;
      if(b){
        if(b.dataset.box !== undefined) AoVivo.comandar(R, i, { parar: b.dataset.box || null });
        else AoVivo.comandar(R, i, b.dataset.r === 'auto' ? { auto: true } : { modo: b.dataset.r });
        AoVivo.cartoes(); CV.pilotos(); return;
      }
      if(AoVivo.chefeMovel()){ const ab = document.querySelector('#aovivo .av-nav [data-aba="pilotos"]'), ps = document.querySelector('#aovivo .av-pilsel [data-sel="' + i + '"]'); if(ab) ab.click(); if(ps) ps.click(); return; }
      CV.muro(true); const c = dom('avC' + i); if(c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest' });
    },

    /* ── o quadro: no lugar dos pontinhos do mapa ── */
    quadro(dt){
      const V = CV.V, agora = performance.now();
      if(!V || !V.rd) return;
      if(CV.rep){ CV.C2D.Replay.quadro(CV.rep, agora); return; }
      const S2 = V.S;
      if(AoVivo.R.t <= 0){ const l = document.querySelectorAll('#aovivo .av-luz.on').length; S2.luzes = l || CV.acesas || 0; }
      const s = CV.C2D.Assistir.quadro(V, dt, agora);
      if(V.tres) CV.nomes(V);
      if(agora - CV.ultFoco > 140){ CV.ultFoco = agora; CV.foco(s); CV.pilotos(); CV.oferecer(agora); CV.radio(agora); }
      CV.parada(V, agora);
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

    /* ── os nomes sobre os carros (3D) ──
       posição e sigla em cima de cada carro que a lente vê; tocar no nome, ou no próprio carro, leva a câmera para ele */
    comNomes(){ return le('vdo_nomes3d') !== '0'; },
    nomes(V){
      const cx = dom('av2Nomes'); if(!cx) return; const rd = V.rd, on = CV.comNomes() && /^(tv|heli|livre|tras|longe|re)$/.test(rd.modo) && !AoVivo.R.fim;
      if(cx.hidden === on) cx.hidden = !on; if(!on) return;
      const W = cx.clientWidth, H = cx.clientHeight, l = [], R = AoVivo.R, tapa = CV.paineis(cx);
      for(const s of R.carros){
        const c = V.por[s.i]; if(c.recolhido || s.estado === 3) continue; const p = rd.naTela(c, c.fam === 'fechado' ? 1.75 : 1.5); if(!p || p.d > 105) continue;
        const seu = AoVivo.eMeu(s), eu = c === V.foco; l.push({ s, c, x: p.x * W, y: p.y * H - (rd.modo === 'heli' ? 22 : 0), d: p.d, n: p.d - (seu ? 60 : 0) - (eu ? 200 : 0), seu, eu });
      }
      l.sort((a, b) => a.n - b.n); const pos = [], T = CV.tags || (CV.tags = new Map()), usa = new Set();
      for(const q of l){
        if(pos.length >= 9 || q.y < 40 || tapa.some(r => q.x > r[0] - 38 && q.x < r[2] + 38 && q.y > r[1] - 4 && q.y < r[3] + 26) || pos.some(o => Math.abs(o.x - q.x) < 74 && Math.abs(o.y - q.y) < 26)) continue; pos.push(q); usa.add(q.s.i);
        let b = T.get(q.s.i); if(!b || b.parentNode !== cx){ b = document.createElement('button'); b.type = 'button'; b.className = 'av2-tag'; b.dataset.i = q.s.i; b.tabIndex = -1; b.setAttribute('data-i18n-ignore', ''); b.innerHTML = '<b></b><s style="background:' + esc(q.s.c.cor) + '"></s><span>' + esc(Central.sigla(q.s.c.nome)) + '</span>'; b.title = q.s.c.nome; cx.appendChild(b); T.set(q.s.i, b); }
        const cl = 'av2-tag' + (q.seu ? ' meu' : '') + (q.eu ? ' eu' : ''), n = String(q.c.pos || ''); if(b.className !== cl) b.className = cl; if(b.firstChild.textContent !== n) b.firstChild.textContent = n;
        b.hidden = false; b.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px) translate(-50%,-100%)'; b.style.opacity = q.eu || q.seu ? 1 : Math.max(.35, Math.min(1, 1.35 - q.d / 105)).toFixed(2);
      }
      for(const [i, b] of T) if(!usa.has(i) && !b.hidden) b.hidden = true;
    },
    /* onde estão os painéis por cima da pista: nome nenhum entra embaixo deles. Medido de vez em quando, não a cada quadro */
    paineis(cx){
      const a = performance.now(); if(CV.tapa && a - CV.tapaEm < 300) return CV.tapa; const o = cx.getBoundingClientRect(), l = []; CV.tapaEm = a;
      document.querySelectorAll('#aovivo :is(.av-topo,.av-torre,.av-muro,.av-info,.av2-mini,.av2-pil,.av2-foco,.av2-bt,.av2-rpchip,.av2-radio,.av2-parada,.av2-rp,.av3-aj,.av-play)').forEach(e => { const r = e.getBoundingClientRect(); if(r.width > 4 && r.height > 4 && r.width < o.width * .98 + 4) l.push([r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top]); });
      return CV.tapa = l;
    },
    seguir(i){ if(!AoVivo.R.carros[i]) return; AoVivo.sel = i; AoVivo.painel(); },
    /* arrastar gira a câmera livre (e passa para ela, se a de agora é outra); um toque sem arrastar segue o carro tocado */
    arrastar(cx){
      let p = null; const cv = () => cx.querySelector('.av2-cv');
      cx.addEventListener('pointerdown', e => { if(!e.target.closest('.av2-cv') || e.button > 0 || !CV.V || CV.rep) return; p = { id: e.pointerId, x: e.clientX, y: e.clientY, a: 0 }; try { cv().setPointerCapture(e.pointerId); } catch(x){} });
      cx.addEventListener('pointermove', e => {
        const V = CV.V; if(!p || e.pointerId !== p.id || !V || !V.rd) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if(p.a < 7){ p.a = Math.hypot(dx, dy); if(p.a < 7) return; }
        if(V.rd.modo !== 'livre'){ CV.ajuste3('camera', 'livre'); const s = cx.querySelector('[data-c3="camera"]'); if(s) s.value = 'livre'; }
        p.x = e.clientX; p.y = e.clientY; V.rd.girarCamera(-dx * .0065, dy * .005);
      });
      const fim = e => {
        if(!p || e.pointerId !== p.id) return; const foi = p.a < 7 && e.type === 'pointerup'; p = null; const V = CV.V; if(!foi || !V || !V.rd) return;
        const r = cv().getBoundingClientRect(); let m = null, n = 70; for(const s of AoVivo.R.carros){ const q = V.por[s.i].recolhido ? null : V.rd.naTela(V.por[s.i], .5); if(!q) continue; const d = Math.hypot(q.x * r.width - (e.clientX - r.left), q.y * r.height - (e.clientY - r.top)); if(d < n){ n = d; m = s; } }
        if(m) CV.seguir(m.i);
      };
      cx.addEventListener('pointerup', fim); cx.addEventListener('pointercancel', fim);
    },

    /* ── a parada do seu carro: o relógio corre enquanto ele está na vaga e o tempo fica por uns segundos ── */
    parada(V, agora){
      const cx = dom('av2Parada'); if(!cx) return; const R = AoVivo.R; let m = null;
      for(const s of R.carros){ const c = V.por[s.i]; if(!AoVivo.eMeu(s) || !c.parada) continue; const falta = c.parada.ate - V.S.t, noAr = s.estado === 2 || (s.estado === 5 && V.S.t - c.parada.ate < 6); if(noAr && (!m || s.estado === 2)) m = { s, c, anda: falta > 0 }; }
      if(!m){ if(!cx.hidden){ cx.hidden = true; CV.paradaDe = null; } return; }
      const { s, c } = m, q = c.parada, t = m.anda ? Math.max(0, q.dura - (q.ate - V.S.t)) : q.dura;
      if(CV.paradaDe !== q){ CV.paradaDe = q; cx.innerHTML = `<small>Parada nos boxes</small><b data-i18n-ignore>${esc(Engine.sobrenome(s.c.nome))}</b><span class="av2-par-pn"><i class="av-pn ${q.de}">${q.de}</i><em aria-hidden="true">›</em><i class="av-pn"></i></span><strong data-i18n-ignore></strong>`; cx.hidden = false; }
      const novo = m.anda ? s.boxPneu || s.pneu.c : s.pneu.c, pn = cx.querySelectorAll('.av-pn')[1]; if(pn.textContent !== novo){ pn.textContent = novo; pn.className = 'av-pn ' + novo; }
      const tx = t.toFixed(1).replace('.', ',') + ' s', st = cx.querySelector('strong'); if(st.textContent !== tx) st.textContent = tx; cx.classList.toggle('feita', !m.anda);
    },

    /* ── o rádio dos seus pilotos ──
       frases curtas sobre o que acabou de acontecer com eles. Só fala: não muda nada na corrida. O rádio entre
       carro e boxes virou rotina nos anos 80; antes disso o piloto só via a placa, e aqui ninguém fala */
    RADIO: {
      passou: ['Passei! Boa, pessoal.', 'Fiz a ultrapassagem. O carro está bom.', 'Consegui, ele ficou para trás.'],
      perdeu: ['Perdi a posição. Vou tentar dar o troco.', 'Ele passou. Não consegui segurar.', 'Me passaram. Preciso de mais ritmo.'],
      largouBem: ['Boa largada, ganhei posições!', 'Largada ótima, o carro saiu bem.'],
      largouMal: ['Largada ruim, patinei muito.', 'Perdi posições na largada. Vamos com calma.'],
      box: ['Entendido, box nesta volta.', 'Certo, estou entrando.'],
      fica: ['Certo, fico na pista.'],
      parou: ['Boa parada, pessoal!', 'Pneus novos. Agora é acelerar.'],
      lenta: ['O que aconteceu na parada? Perdemos muito tempo.', 'Demorou demais, gente.'],
      erro: ['Errei a freada, desculpa. O carro está inteiro.', 'Escapei, mas voltei para a pista.'],
      toque: ['Houve um toque. Confiram o carro, por favor.', 'Teve contato aqui. Vejam se tem dano.'],
      furo: ['Pneu furado! Estou voltando devagar.'],
      quebra: ['Perdi potência. Acabou para mim.', 'O carro parou. Sinto muito, pessoal.'],
      /* depois de uma batida quem fala é o muro: o estado do piloto só se sabe mais tarde */
      batida: ['Você está bem? Responda, por favor.', 'Vimos a batida. Você está bem?'],
      chuva: ['Está começando a chover aqui.', 'Sinto as primeiras gotas. Fiquem de olho no radar.'],
      secando: ['A pista está secando. Pensem no pneu de seco.'],
      sc: ['Safety car na pista. Vale a pena parar agora?'],
      verde: ['Vamos lá, relargada!'],
      gasto: ['Os pneus acabaram. Preciso parar.', 'Não tenho mais aderência. Quando é a parada?'],
      caindo: ['Os pneus estão começando a cair.'],
      preso: ['Estou preso atrás dele. Sou mais rápido.', 'Perco tempo atrás deste carro. Pensem na estratégia.'],
      venceu: ['VENCEMOS! Obrigado, pessoal, que carro!', 'É nossa! Trabalho perfeito de todos!'],
      podio: ['Pódio! Que corrida, pessoal!'],
      fim: ['Terminamos. Obrigado pelo trabalho.']
    },
    radio0(R){ CV.rd = { R, ev: R.eventos.length, fila: [], livre: 0, fala: null, vez: {}, gasto: {}, preso: {}, fim: {} }; },
    dizer(i, k, peso){
      const q = CV.rd, s = AoVivo.R.carros[i]; if(!q || !s || !AoVivo.eMeu(s) || (q.vez[i + k] && performance.now() - q.vez[i + k] < 25000)) return;
      if(k !== 'batida' && k !== 'quebra' && s.estado === 3) return; q.vez[i + k] = performance.now(); q.fila.push({ i, k, peso: peso || 1, ate: performance.now() + 7000 });
    },
    radio(agora){
      const q = CV.rd, R = AoVivo.R, cx = dom('av2Radio'); if(!q || q.R !== R || !cx) return; const fala = (R.ent.ano || 2000) >= 1984 && !(AoVivo.opc && AoVivo.opc.mp), meus = R.carros.filter(s => AoVivo.eMeu(s)); if(!fala || !meus.length) return;
      const um = () => meus.find(s => s.estado === 0);
      for(; q.ev < R.eventos.length; q.ev++){
        const e = R.eventos[q.ev], a = e.a;
        if(e.tipo === 'ultrapassagem'){ CV.dizer(a, 'passou', 2); CV.dizer(e.b, 'perdeu', 2); }
        else if(e.tipo === 'largou') CV.dizer(a, e.d > 0 ? 'largouBem' : e.d < -1 ? 'largouMal' : '', 2);
        else if(e.tipo === 'chamado') CV.dizer(a, e.c ? 'box' : 'fica', 4);
        else if(e.tipo === 'lenta') CV.dizer(a, 'lenta', 4);
        else if(e.tipo === 'boxes'){ if(!(q.vez[a + 'lenta'] && agora - q.vez[a + 'lenta'] < 20000)) CV.dizer(a, 'parou', 3); q.gasto[a] = 0; }
        else if(/^(erro|toque|furo|quebra)$/.test(e.tipo)){ CV.dizer(a, e.tipo, 5); if(e.tipo === 'toque' && e.b != null) CV.dizer(e.b, 'toque', 5); }
        else if(e.tipo === 'batida') CV.dizer(a, 'batida', 6);
        else if(/^(chuva|secando|verde)$/.test(e.tipo) || e.tipo === 'sc'){ const s = um(); if(s) CV.dizer(s.i, e.tipo, 3); }
      }
      const tor = CV.torre || [];
      for(const s of meus){
        if(s.estado === 4 && !q.fim[s.i]){ q.fim[s.i] = 1; const p = (CV.V.por[s.i] || {}).pos; CV.dizer(s.i, p === 1 ? 'venceu' : p <= 3 ? 'podio' : 'fim', 9); }
        if(s.estado !== 0) continue; const g = s.pneu.gasto, v = q.gasto[s.i] || 0;
        if(g > .86 && v < 2 && !s.parar){ q.gasto[s.i] = 2; CV.dizer(s.i, 'gasto', 3); } else if(g > .62 && v < 1){ q.gasto[s.i] = 1; CV.dizer(s.i, 'caindo', 1); }
        const k = tor.findIndex(l => l.s === s), f = tor[k - 1], perto = f && f.s.estado === 0 && (f.s.s - s.s) / Math.max(8, s.v) < 1 && s.voltas > 0; if(!perto) q.preso[s.i] = s.voltas + 2; else if(s.voltas >= (q.preso[s.i] || 1e9)){ q.preso[s.i] = s.voltas + 6; CV.dizer(s.i, 'preso', 1); }
      }
      if(q.fala && agora > q.fala){ q.fala = null; q.livre = agora + 5000; cx.hidden = true; }
      q.fila = q.fila.filter(x => x.ate > agora && CV.RADIO[x.k]); if(q.fala || !q.fila.length) return; q.fila.sort((a, b) => b.peso - a.peso); if(agora < q.livre && q.fila[0].peso < 4) return;
      const x = q.fila.shift(), s = R.carros[x.i], l = CV.RADIO[x.k], txt = l[Math.floor(Math.random() * l.length)];
      cx.style.setProperty('--eq', s.c.cor); cx.innerHTML = `<span class="av2-ra-cab"><i aria-hidden="true"><u></u><u></u><u></u><u></u><u></u></i><small>${x.k === 'batida' ? 'Do muro para' : 'Rádio'}</small> <b data-i18n-ignore>${esc(Engine.sobrenome(s.c.nome))}</b></span><p>${txt}</p>`;
      cx.hidden = false; cx.classList.remove('entra'); void cx.offsetWidth; cx.classList.add('entra'); q.fala = agora + 4200 + txt.length * 45; if(typeof Som !== 'undefined' && Som.radio) try { Som.radio(); } catch(e){}
    },

    /* os patrocinadores que estão nos seus carros: os contratos do chefe, principal na frente */
    marcasMinhas(){
      try {
        if(!window.Marcas || typeof C === 'undefined' || !C || !C.patro) return null;
        return C.patro.filter(p => !p.calote && !p.rompido).sort((a, b) => (b.principal ? 1 : 0) - (a.principal ? 1 : 0) || b.valor - a.valor).map(p => Marcas.idDe(p.nome)).filter((x, i, a) => x && a.indexOf(x) === i);
      } catch(e){ return null; }
    },

    /* ── o chefe escolhe antes de largar ── */
    escolha(){ const m = le('vdo_chefecorrida'); return m === 'mapa' || m === '2d' || m === '3d' || m === 'pilotar' ? m : 'perguntar'; },
    perguntar(ent, ir){
      const meus = ent.carros.filter(c => c.ctrl), pil = le('vdo_chefecarro'), tres = CV.tem3d(), vis = le('vdo_chefevis') === '2d' || !tres ? '2d' : '3d';
      const aj = CV.ajustes();
      const DIST = [[.1, 'Sprint (10%)'], [.2, 'Curta (20%)'], [.35, 'Média (35%)'], [.5, 'Longa (50%)'], [1, 'Completa (100%)']], NIV = [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil'], ['lenda', 'Lenda']];
      CV._ir = (k, id) => {
        const d = dom('cvDist'), n = dom('cvIA'), v = dom('cvVis');
        if(d) guarda('vdo_chefedist', d.value); if(n) guarda('vdo_chefeia', n.value); if(v) guarda('vdo_chefevis', v.value);
        if(k === 'pilotar') Corrida2D.em3d = !!(v && v.value === '3d');
        CV._ir = null; UI.close(); ir(k, id);
      };
      UI.modal(UI.head('Como você quer acompanhar a corrida?', '<span data-i18n-ignore>GP ' + esc(ent.gp || '') + ' · ' + ent.ano + '</span>', false) +
        `<div class="mbd cv-esc">
          ${Corrida2D.cartoes([
            ['3d', 'Assistir em 3D', 'Câmeras de TV em volta da pista, helicóptero e a bordo dos carros, com a estratégia ao lado.', !tres],
            ['2d', 'Assistir na pista 2D', 'Seus carros vistos de cima, com a câmera em quem você quiser.'],
            ['mapa', 'Mapa e torre de tempos', 'O mapa do circuito, a torre de tempos e o muro, como sempre.']], 'CorridaViva._ir')}
          <div class="cv-pil"><b>Pilotar você mesmo</b><span>Opcional: assuma o volante de um dos carros. O outro corre com o piloto dele e a equipe cuida das paradas.</span>
            <div class="cv-pil-b">${meus.map(c => `<button class="btn btn-sm${c.id === pil ? ' btn-gold' : ''}" onclick="CorridaViva._ir('pilotar',${esc(JSON.stringify(String(c.id)))})" data-i18n-ignore>${esc(c.nome)}</button>`).join('')}</div>
            <div class="cv-pil-o">${tres ? `<label>Visual da corrida <select id="cvVis"><option value="3d"${vis === '3d' ? ' selected' : ''}>3D</option><option value="2d"${vis === '2d' ? ' selected' : ''}>2D</option></select></label>` : ''}
              <label>Distância da corrida <select id="cvDist">${DIST.map(([v, t]) => `<option value="${v}"${v === aj.dist ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
              <label>Rivais na pista <select id="cvIA">${NIV.map(([v, t]) => `<option value="${v}"${v === aj.ia ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div></div>
        </div>`);
    },
    ajustes(){ const d = +le('vdo_chefedist'), n = le('vdo_chefeia'); return { dist: d > 0 && d <= 1 ? d : .2, ia: /^(facil|medio|dificil|lenda)$/.test(n || '') ? n : 'medio' }; }
  };
  function agoraMenos(t, ms){ return t && performance.now() - t < ms; }

  /* ── os encaixes na corrida ao vivo ── */
  const quadro0 = AoVivo.quadro, luzes0 = AoVivo.luzes, montar0 = AoVivo.montar, mover0 = AoVivo.mover, fechar0 = AoVivo.fechar, abrir0 = AoVivo.abrir, cam0 = AoVivo.marcarCam, vis0 = AoVivo.mapaVisivel, velA0 = AoVivo.velAgora, esc0 = AoVivo.escolherPiloto, passo0 = Gp.passo;
  /* enquanto o 3D abre, o relógio da corrida não anda (as telas em volta continuam vivas) */
  AoVivo.quadro = function(){
    if(!CV.segura) return quadro0.apply(this, arguments);
    const l = AoVivo._largada; AoVivo._largada = true;
    try { return quadro0.apply(this, arguments); } finally { AoVivo._largada = l; }
  };
  /* as luzes do chefe só acendem com a pista na tela */
  AoVivo.luzes = function(){
    if(!CV.vai3d || CV.V) return luzes0.apply(this, arguments);
    AoVivo._largada = true; CV.luzesDepois = () => luzes0.call(AoVivo);
  };
  AoVivo.montar = function(){ CV.vai3d = false; CV.segura = false; CV.luzesDepois = null; try { CV.vai3d = CV.pode() && CV.quer() === '3d'; } catch(e){}
    const r = montar0.apply(this, arguments); CV.vai3d = false; try { CV.torre = null; CV.focoI = null; CV.aposMontar(); } catch(e){ console.error(e); } return r; };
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
    const a = { ArrowUp: 'ant', ArrowLeft: 'ant', ArrowDown: 'prox', ArrowRight: 'prox', '+': 'mais', '=': 'mais', '-': 'menos', c: 'girar', C: 'girar', f: 'cheia', F: 'cheia' }[e.key];
    if(e.key === 'r' || e.key === 'R'){ e.preventDefault(); return CV.oferta ? CV.replay(CV.oferta) : CV.listaReplays(); }
    if(e.key === 'm' || e.key === 'M'){ e.preventDefault(); return CV.muro(); }
    if(a){ e.preventDefault(); CV.acao(a); }
  });
})();
