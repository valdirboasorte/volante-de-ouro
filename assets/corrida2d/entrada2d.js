/* Corrida 2D: os comandos do jogador.
   Teclado (setas ou WASD), botões grandes de toque e controle (Gamepad API) viram um só
   comando por passo: volante -1..1 (+ esquerda), acelerador e freio 0..1.
   No teclado as teclas são liga/desliga; as rampas fazem o volante e os pedais andarem
   como num controle analógico. */
(function(raiz){
  const C2D = raiz.C2D;
  const { lim, rampa } = C2D;

  const TECLAS = {
    ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir',
    ArrowUp: 'acel', KeyW: 'acel', ArrowDown: 'freio', KeyS: 'freio',
    ShiftLeft: 'boost', ShiftRight: 'boost', KeyE: 'boost', KeyQ: 'ers', KeyK: 'ers',
    KeyP: 'pausa', Escape: 'pausa', KeyR: 'reset', KeyC: 'camera', KeyB: 'box', KeyV: 'tras', KeyT: 'replay', KeyX: 'marchaMais', KeyZ: 'marchaMenos',
    Equal: 'zoomMais', NumpadAdd: 'zoomMais', Minus: 'zoomMenos', NumpadSubtract: 'zoomMenos'
  };

  C2D.Entrada = {
    criar(opc){
      opc = opc || {};
      const E = { tec: {}, toque: {}, uma: {}, steer: 0, acel: 0, freio: 0, volante: null, pad: null, usouToque: false, usouPad: false, aoUma: opc.aoUma || null };
      E.baixo = ev => {
        const a = TECLAS[ev.code]; if(!a) return;
        ev.preventDefault(); ev.stopPropagation();
        if(!E.tec[a] && (a === 'pausa' || a === 'reset' || a === 'camera' || a === 'box' || a === 'boost' || a === 'replay' || a === 'marchaMais' || a === 'marchaMenos' || a === 'zoomMais' || a === 'zoomMenos')){ E.uma[a] = true; if(E.aoUma) E.aoUma(a); }
        E.tec[a] = true;
      };
      E.cima = ev => { const a = TECLAS[ev.code]; if(!a) return; ev.preventDefault(); ev.stopPropagation(); E.tec[a] = false; };
      E.perdeu = () => { E.tec = {}; E.toque = {}; E.volante = null; };
      if(typeof window !== 'undefined' && window.addEventListener){
        window.addEventListener('keydown', E.baixo, true);
        window.addEventListener('keyup', E.cima, true);
        window.addEventListener('blur', E.perdeu);
      }
      return E;
    },
    soltar(E){
      if(typeof window === 'undefined' || !window.removeEventListener) return;
      window.removeEventListener('keydown', E.baixo, true);
      window.removeEventListener('keyup', E.cima, true);
      window.removeEventListener('blur', E.perdeu);
    },

    /* liga um botão da tela (toque ou mouse) a uma ação, com vários dedos ao mesmo tempo */
    botao(E, el, acao){
      const liga = ev => { ev.preventDefault(); E.usouToque = true; E.toque[acao] = (E.toque[acao] || 0) + 1; el.classList.add('on');
        try { el.setPointerCapture(ev.pointerId); } catch(e){}
        if(acao === 'pausa' || acao === 'reset' || acao === 'camera' || acao === 'box' || acao === 'boost'){ E.uma[acao] = true; if(E.aoUma) E.aoUma(acao); }
        if(navigator.vibrate && acao !== 'acel' && ev.isTrusted && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(8); } catch(e){} };
      const desliga = ev => { ev.preventDefault(); E.toque[acao] = Math.max(0, (E.toque[acao] || 0) - 1); if(!E.toque[acao]) el.classList.remove('on'); };
      el.addEventListener('pointerdown', liga);
      el.addEventListener('pointerup', desliga);
      el.addEventListener('pointercancel', desliga);
      el.addEventListener('contextmenu', ev => ev.preventDefault());
    },
    /* a faixa de volante: a posição do dedo na faixa é o quanto vira */
    faixaVolante(E, el){
      let id = null;
      const ler = ev => { const r = el.getBoundingClientRect(); E.volante = lim(-((ev.clientX - r.left) / r.width * 2 - 1) * 1.25, -1, 1); };
      el.addEventListener('pointerdown', ev => { ev.preventDefault(); E.usouToque = true; id = ev.pointerId; try { el.setPointerCapture(id); } catch(e){} ler(ev); });
      el.addEventListener('pointermove', ev => { if(ev.pointerId === id) ler(ev); });
      const fim = ev => { if(ev.pointerId === id){ id = null; E.volante = null; } };
      el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
    },

    /* ── a vibração do controle ──
       O motor grave treme na pancada; o agudo conta o que o pneu faz: zebra, grama, roda travada, tração
       perdida e o carro flutuando na água. Depende do aparelho e do navegador (Chrome e Edge com a
       maioria dos controles). A Gamepad API não dá força no volante: num volante de corrida, só o que
       ele tiver de vibração. sente(E, c) roda a cada passo; tremer(E), uma vez por quadro */
    sente(E, c){
      const z = E.trem || (E.trem = { forte: 0, leve: 0, ate: 0 }), v = c.v, PISO = C2D.PISO || {};
      if(c.batida > 1.5) z.forte = Math.max(z.forte, lim(c.batida / 22, .15, 1));
      if(c.toqueT != null && c.toqueT !== E.toqueT){ E.toqueT = c.toqueT; z.forte = Math.max(z.forte, lim(c.toqueV / 14, .2, 1)); }
      if(v > 4){
        const chao = p => p === PISO.ZEB ? .45 : p === PISO.GRAMA ? .5 : p === PISO.BRITA ? .7 : 0;
        z.leve = Math.max(z.leve, Math.max(chao(c.pisoF), chao(c.pisoR)) * lim(v / 25, .3, 1), c.travF ? .6 : 0, c.patinaR ? .4 : 0, (c.aqua || 0) * .45);
      }
    },
    tremer(E, ligada){
      const z = E.trem, g = E.padObj, agora = Date.now(); if(!z) return;
      const f = z.forte, l = z.leve;
      if(!ligada || !g || !E.usouPad || (f < .05 && l < .05)){ z.forte = z.leve = 0; return; }
      /* a pancada interrompe o que estiver tocando; o resto se renova em pulsos curtos */
      if(agora < z.ate && f < (z.agora || 0) + .1) { z.leve = 0; return; }
      z.forte = z.leve = 0; const ms = f > .05 ? 120 + 160 * f : 90; z.ate = agora + ms - 20; z.agora = f;
      const a = g.vibrationActuator;
      try {
        if(a && a.playEffect){ const p = a.playEffect('dual-rumble', { startDelay: 0, duration: ms, weakMagnitude: Math.max(l, f * .6), strongMagnitude: f }); if(p && p.catch) p.catch(() => {}); }
        else if(g.hapticActuators && g.hapticActuators[0] && g.hapticActuators[0].pulse) g.hapticActuators[0].pulse(Math.max(f, l * .6), ms);
      } catch(e){}
    },

    /* o controle comum: a alavanca com folga no centro e resposta progressiva, e os gatilhos */
    padLigado(){
      if(typeof navigator === 'undefined' || !navigator.getGamepads) return null;
      let pad = null;
      /* o controle já mapeado pelo navegador tem preferência sobre um aparelho qualquer */
      for(const g of navigator.getGamepads() || []) if(g && g.connected && (!pad || (g.mapping === 'standard' && pad.mapping !== 'standard'))) pad = g;
      return pad;
    },
    doPad(E, pad){
      pad = pad || C2D.Entrada.padLigado(); if(!pad) return null;
      const q = C2D.Controle ? C2D.Controle.conf() : null, zona = q ? q.zona : .12, x = pad.axes[0] || 0, b = i => pad.buttons[i] ? pad.buttons[i].value : 0;
      return { steer: Math.abs(x) > zona ? -Math.sign(x) * Math.pow((Math.abs(x) - zona) / (1 - zona), q ? q.curva : 1.4) : 0, acel: b(7), freio: b(6) };
    },
    /* o que o volante faz ao apertar: os mesmos nomes de ação do teclado */
    VOLANTE: { sobe: 'marchaMais', desce: 'marchaMenos', boost: 'boost', camera: 'camera', box: 'box', pausa: 'pausa' },

    /* o comando deste passo (sp: o carro, para o giro do volante; firme: quanto do volante a alavanca do
       controle alcança agora, de Assist.firmeza; sem ele, tudo) */
    ler(E, dt, v, sp, firme){
      const vol = C2D.Controle ? C2D.Controle.volante(E, sp) : null;
      if(vol) return C2D.Entrada.doVolante(E, vol, dt);
      const pad = C2D.Entrada.padLigado();
      E.padObj = pad;
      const t = E.tec, q = E.toque;
      const esq = t.esq || q.esq, dir = t.dir || q.dir;
      let alvoS = (esq ? 1 : 0) - (dir ? 1 : 0);
      let alvoA = t.acel || q.acel ? 1 : 0, alvoF = t.freio || q.freio ? 1 : 0;
      let analogico = false;
      if(pad){
        const { steer: ps, acel: rt, freio: lt } = C2D.Entrada.doPad(E, pad);
        /* solta depressa quando a curva chega; na saída dela endurece com a alavanca perto do centro, e só aos
           poucos com a mão ainda virada, para o carro não abrir a curva sozinho */
        const f = firme == null ? 1 : firme; E.firme = E.firme == null ? f : rampa(E.firme, f, f > E.firme ? 4 : Math.abs(ps) < .1 ? 2 : .5, dt);
        if(ps){ alvoS = ps * E.firme; analogico = true; E.usouPad = true; }
        if(rt > .04){ alvoA = Math.max(alvoA, rt); E.usouPad = true; }
        if(lt > .04){ alvoF = Math.max(alvoF, lt); E.usouPad = true; }
        const bt = i => pad.buttons[i] && pad.buttons[i].pressed;
        const antes = E.pad || {};
        const agora = { a: bt(0), x: bt(2), y: bt(3), st: bt(9), sel: bt(8), rep: bt(12), ers: (!E.manual && bt(5)) || bt(1), tras: (!E.manual && bt(4)) || bt(11), mais: E.manual && bt(5), menos: E.manual && bt(4) };
        /* no câmbio manual, RB sobe e LB reduz (o ERS fica no B e olhar para trás, na alavanca direita) */
        if(agora.mais && !antes.mais && E.aoUma) E.aoUma('marchaMais');
        if(agora.menos && !antes.menos && E.aoUma) E.aoUma('marchaMenos');
        E.pad = agora;
        if(agora.a && !antes.a){ E.uma.boost = true; if(E.aoUma) E.aoUma('boost'); }
        if(agora.st && !antes.st){ E.uma.pausa = true; if(E.aoUma) E.aoUma('pausa'); }
        if(agora.y && !antes.y){ E.uma.reset = true; if(E.aoUma) E.aoUma('reset'); }
        if(agora.sel && !antes.sel){ E.uma.camera = true; if(E.aoUma) E.aoUma('camera'); }
        if(agora.rep && !antes.rep && E.aoUma) E.aoUma('replay');
        if(agora.x && !antes.x){ E.uma.box = true; if(E.aoUma) E.aoUma('box'); }
      }
      if(E.volante != null){ alvoS = E.volante; analogico = true; }
      /* rampas: analógico vai direto (suavizado); tecla anda depressa e volta mais depressa */
      if(analogico) E.steer += (alvoS - E.steer) * Math.min(1, dt * 18);
      /* em alta velocidade a tecla vira o volante mais devagar (correções finas); soltar centra rápido */
      else E.steer = rampa(E.steer, alvoS, alvoS === 0 || Math.sign(alvoS) !== Math.sign(E.steer) ? 7 : Math.max(1.5, 4.2 / (1 + (v || 0) / 45)), dt);
      E.acel = rampa(E.acel, alvoA, alvoA > E.acel ? 7 : 12, dt);
      E.freio = rampa(E.freio, alvoF, alvoF > E.freio ? 9 : 14, dt);
      const uma = E.uma; E.uma = {};
      /* boost (Shift, E, botão A): DRS, push-to-pass, duto F, aero ativa; ers (Q, K, botão RB ou B): KERS, ERS, turbo */
      const p = E.pad || {};
      return { steer: E.steer, acel: E.acel, freio: E.freio, boost: !!(t.boost || q.boost || (pad && p.a)), ers: !!(t.ers || q.ers || (pad && p.ers)), uma };
    },
    /* volante e pedais de verdade: sem rampa nem suavização, a mão do jogador é que manda. O teclado continua
       valendo para os botões (e para os pedais, se alguém pilotar só com o volante) */
    doVolante(E, vol, dt){
      const t = E.tec, b = vol.botoes, antes = E.volBt || {}; E.padObj = vol.g; E.usouPad = true; E.pad = { tras: b.tras };
      /* (guarda antes de avisar: a pausa lê os comandos de novo, e o mesmo toque valeria duas vezes) */
      const nomes = C2D.Entrada.VOLANTE; E.volBt = b;
      for(const k in nomes) if(b[k] && !antes[k]){ E.uma[nomes[k]] = true; if(E.aoUma) E.aoUma(nomes[k]); }
      E.steer = vol.steer;
      E.acel = t.acel ? rampa(E.acel, 1, 7, dt) : vol.acel; E.freio = t.freio ? rampa(E.freio, 1, 9, dt) : vol.freio;
      const uma = E.uma; E.uma = {};
      return { steer: E.steer, acel: E.acel, freio: E.freio, direto: true, boost: !!(t.boost || b.boost), ers: !!(t.ers || b.ers), uma };
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
