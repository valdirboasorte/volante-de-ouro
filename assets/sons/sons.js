/* Os sons do jogo: só gravações de verdade (assets/sons/*.mp3, créditos em CREDITOS.md).

   O objeto Som de sempre continua sendo a porta de entrada (volume, mudo, luzes, rádio, box…);
   aqui cada chamada dele passa a tocar uma gravação no lugar do som sintetizado. Os arquivos só
   são baixados quando vão ser usados, e se algum não chegar o jogo segue mudo naquele som.

   O ronco dos carros na pista fica em assets/corrida2d/som2d.js, que usa Sons.motor(). */
(function(){
  if(typeof window === 'undefined' || typeof Som === 'undefined') return;
  const V = '20261223-1', BASE = 'assets/sons/';
  const L = window.SONS_LISTA || {};
  const buf = {}, indo = {};
  const lim = (x, a, b) => Math.min(b, Math.max(a, x));

  const Sons = window.Sons = Object.assign(window.Sons || {}, {
    lista: L,
    tem: id => !!L[id],
    /* a gravação pronta para tocar (uma vez só por arquivo) */
    carregar(id){
      if(buf[id]) return Promise.resolve(buf[id]);
      if(indo[id]) return indo[id];
      const c = Som.audio(); if(!c || !L[id]) return Promise.resolve(null);
      return indo[id] = fetch(BASE + id + '.mp3?v=' + V).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)))
        .then(a => new Promise((ok, ruim) => { const p = c.decodeAudioData(a, ok, ruim); if(p && p.catch) p.catch(ruim); }))
        .then(b => buf[id] = b).catch(e => { console.warn('som', id, e && e.message); setTimeout(() => { delete indo[id]; }, 8000); return null; });
    },
    pronto: id => buf[id] || null,
    preparar(ids){ if(!Som.ligado) return; ids.forEach(id => Sons.carregar(id)); },

    /* toca uma vez. o: { vol, taxa, pan, depois (s), ate (s de duração), saida } */
    tocar(id, o){
      o = o || {};
      if(!Som.ligado) return;
      const c = Som.audio(); if(!c) return;
      const pedido = c.currentTime;
      const vai = b => {
        /* chegou tarde demais para fazer sentido: não toca atrasado */
        if(!b || !Som.ligado || c.currentTime - pedido > (o.tolera || .6)) return;
        const s = c.createBufferSource(), g = c.createGain(), t = Math.max(c.currentTime, pedido + (o.depois || 0));
        s.buffer = b; s.playbackRate.value = o.taxa || 1; g.gain.value = o.vol == null ? 1 : o.vol;
        s.connect(g); let n = g;
        if(o.pan && c.createStereoPanner){ const p = c.createStereoPanner(); p.pan.value = lim(o.pan, -1, 1); g.connect(p); n = p; }
        n.connect(o.saida || Som.mestre); s.start(t);
        if(o.ate){ g.gain.setValueAtTime(g.gain.value, t + Math.max(.01, o.ate - .12)); g.gain.linearRampToValueAtTime(0, t + o.ate); s.stop(t + o.ate + .02); }
      };
      if(buf[id]) vai(buf[id]); else Sons.carregar(id).then(vai);
    },

    /* um laço que fica tocando: devolve { vol(v), taxa(r), pan(p), corte(hz), parar() }.
       duas cópias da mesma gravação, começando em pontos diferentes e com a velocidade um nada
       diferente, para o ouvido não perceber a repetição */
    laco(id, o){
      o = o || {};
      const c = Som.audio(); if(!c || !L[id]) return null;
      const g = c.createGain(), f = c.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 18000; f.Q.value = .2;
      const pan = c.createStereoPanner ? c.createStereoPanner() : null;
      f.connect(g); if(pan){ g.connect(pan); pan.connect(o.saida || Som.mestre); } else g.connect(o.saida || Som.mestre);
      const N = { g, vivo: true, src: [], r: 1, id };
      const set = (p, v, k) => { try { p.setTargetAtTime(v, c.currentTime, k); } catch(e){} };
      N.vol = (v, k) => set(g.gain, v, k == null ? .05 : k);
      N.taxa = (r, k) => { N.r = r; N.src.forEach((s, i) => set(s.playbackRate, lim(r, .05, 4) * (i ? 1.0043 : 1), k == null ? .035 : k)); };
      N.pan = v => { if(pan) set(pan.pan, lim(v, -1, 1), .06); };
      N.corte = (v, k) => set(f.frequency, lim(v, 120, 20000), k == null ? .06 : k);
      N.parar = k => { if(!N.vivo) return; N.vivo = false; k = k == null ? .12 : k; N.vol(0, k); setTimeout(() => { N.src.forEach(s => { try { s.stop(); } catch(e){} }); try { f.disconnect(); g.disconnect(); if(pan) pan.disconnect(); } catch(e){} }, k * 6000 + 60); };
      Sons.carregar(id).then(b => {
        if(!b || !N.vivo) return;
        const d = L[id], ini = d[0], fim = d[1], n = o.simples ? 1 : 2;
        for(let i = 0; i < n; i++){
          const s = c.createBufferSource(), q = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = ini; s.loopEnd = fim;
          s.playbackRate.value = N.r * (i ? 1.0043 : 1); q.gain.value = n > 1 ? .72 : 1; s.connect(q); q.connect(f);
          s.start(0, ini + (fim - ini) * (i ? .43 : 0)); N.src.push(s);
        }
      });
      return N;
    },

    /* os motores de cada época e categoria. [gravação, giro da gravação como fração do giro máximo] */
    MOTORES: { 'f1-50': .55, 'f1-60': .9, 'f1-60v12': .92, 'f1-dfv': .95, 'f1-boxer': .95, 'f1-turbo': .92, 'f1-turbo6': .95, 'f1-90v8': .9, 'f1-90v10': .95, 'f1-v10': .97, 'f1-v8': .97, 'f1-v8b': .95,
               v12: .95, nascar: .95, 'nascar-velho': .9, v8: .72, gt: .8, turismo: .85, fe: .8, kart: .95,
               'indy-38': .95, 'wec-50': .9, 'wec-250': .9, 'wec-t70': .92, 'wec-a443': .92, 'wec-956': .94, 'wec-c11': .92, 'wec-r8': .92, 'wec-diesel': .85, 'wec-aston': .95, 'gt-v8': .92, 'gt-v10': .94, corvette: .92, 'dtm-v6': .92 },
    /* qual gravação serve para este carro. eq é o nome da equipe */
    motorDe(sk, ano, nivel, eq, kart){
      const e = String(eq || '').toLowerCase(), h = [...e].reduce((a, x) => (a * 31 + x.charCodeAt(0)) >>> 0, 7);
      const ou = (...l) => l[h % l.length];
      if(kart) return 'kart';
      if(sk === 'fe') return 'fe';
      if(sk === 'nascar') return ano < 1988 && nivel < 1 ? 'nascar-velho' : 'nascar';
      if(sk === 'stock') return ano >= 2009 || nivel > 0 ? 'v8' : 'nascar-velho';
      if(sk === 'dtm') return ano >= 2021 ? ou('gt-v10', 'gt-v8') : ano >= 2019 ? 'turismo' : ano >= 2000 ? 'gt-v8' : ano >= 1993 ? 'dtm-v6' : ou('turismo', 'gt');
      if(sk === 'indy') return nivel > 0 ? 'f1-90v8' : ano >= 2012 ? 'f1-turbo6' : ano >= 1997 ? 'f1-v8b' : ano >= 1976 ? 'f1-turbo' : ano >= 1961 ? 'indy-38' : 'f1-50';
      if(sk === 'wec'){
        if(/ferrari|af corse/.test(e)) return ano < 1962 ? 'wec-250' : ano < 1990 ? 'f1-60v12' : ano < 2010 ? 'v12' : ano < 2023 ? 'gt-v8' : 'f1-turbo6';
        if(/porsche/.test(e)) return ano < 1974 ? 'f1-boxer' : ano < 1999 ? 'wec-956' : ano < 2014 ? 'gt' : ano < 2023 ? 'f1-turbo6' : 'wec-r8';
        if(/jaguar/.test(e)) return ano < 1965 ? 'wec-50' : 'v12';
        if(/aston/.test(e)) return ano < 1965 ? 'wec-50' : ano < 2000 ? 'wec-t70' : 'wec-aston';
        if(/lola/.test(e)) return ano < 1980 ? 'wec-t70' : 'wec-aston';
        if(/ford|chaparral/.test(e)) return ano < 1980 ? 'wec-t70' : 'corvette';
        if(/corvette|cadillac|chevrolet|glickenhaus|panoz/.test(e)) return 'corvette';
        if(/alpine|renault/.test(e)) return ano >= 1973 && ano < 1990 ? 'wec-a443' : ano < 1973 ? 'f1-60' : ano < 2024 ? 'f1-v8b' : 'f1-turbo6';
        if(/matra/.test(e)) return 'f1-60v12';
        if(/mercedes|sauber/.test(e)) return ano < 1965 ? 'f1-50' : 'wec-c11';
        if(/peugeot/.test(e)) return ano < 2006 ? 'f1-90v10' : ano < 2020 ? 'wec-diesel' : 'f1-turbo6';
        if(/audi|bentley/.test(e)) return ano < 2006 ? 'wec-r8' : 'wec-diesel';
        if(/nissan|toyota/.test(e)) return ano < 1994 ? 'wec-c11' : ano < 2000 ? 'wec-r8' : ano < 2021 ? 'f1-v8b' : 'f1-turbo6';
        if(/bmw|mclaren/.test(e)) return ano < 2020 ? 'wec-aston' : 'wec-r8';
        if(/pescarolo|courage/.test(e)) return 'f1-90v10';
        return ano < 1965 ? ou('wec-50', 'wec-250') : ano < 1980 ? 'f1-dfv' : ano < 1994 ? ou('wec-956', 'wec-c11') : ano < 2014 ? ou('f1-v8b', 'wec-r8') : 'f1-turbo6';
      }
      if(nivel > 0) return ano < 1984 ? 'f1-dfv' : ano < 2018 ? 'f1-90v8' : 'f1-turbo6';
      /* Fórmula 1 */
      if(ano < 1961) return 'f1-50';
      if(ano < 1966) return 'f1-60';
      if(ano < 1968) return /ferrari|honda|eagle|maserati|cooper/.test(e) ? 'f1-60v12' : 'f1-60';
      if(ano < 1983){
        if(/ferrari/.test(e) && ano < 1981) return ano < 1970 ? 'f1-60v12' : 'f1-boxer';
        if(/renault/.test(e) && ano >= 1977) return 'wec-a443';
        if(/ferrari/.test(e)) return 'f1-turbo6';
        if(/matra|brm|alfa/.test(e) || (/brabham/.test(e) && ano >= 1976 && ano < 1980) || (/ligier/.test(e) && (ano < 1979 || ano > 1980))) return 'f1-60v12';
        return 'f1-dfv';
      }
      if(ano < 1989) return ano >= 1987 && /tyrrell|march|agip|ags|coloni|dallara|rial|lola|benetton/.test(e) ? 'f1-dfv' : /honda|williams|lotus/.test(e) || (/mclaren/.test(e) && ano >= 1988) ? 'f1-turbo' : 'f1-turbo6';
      if(ano < 1996){
        if(/ferrari/.test(e) || (/mclaren/.test(e) && (ano === 1991 || ano === 1992)) || /lamborghini|modena/.test(e)) return 'v12';
        if(/williams|mclaren|renault|ligier|sauber|peugeot/.test(e)) return /mclaren/.test(e) && ano === 1993 ? 'f1-90v8' : 'f1-90v10';
        return 'f1-90v8';
      }
      if(ano < 1998) return /minardi|lola|tyrrell|forti|footwork|arrows/.test(e) ? 'f1-90v8' : 'f1-90v10';
      if(ano < 2006) return ano < 2001 && h % 3 === 0 ? 'f1-90v10' : 'f1-v10';
      if(ano < 2014) return h % 3 === 0 ? 'f1-v8b' : 'f1-v8';
      return 'f1-turbo6';
    }
  });

  /* muitos sons juntos (largada, pelotão): um limitador segura os picos antes da caixa de som */
  const audio0 = Som.audio;
  Som.audio = function(){
    const c = audio0.apply(Som, arguments);
    if(c && Som.mestre && !Sons.limite){
      const l = Sons.limite = c.createDynamicsCompressor();
      l.threshold.value = -10; l.knee.value = 8; l.ratio.value = 8; l.attack.value = .004; l.release.value = .16;
      try { Som.mestre.disconnect(); } catch(e){}
      Som.mestre.connect(l); l.connect(c.destination);
    }
    return c;
  };

  /* ── os sons do muro, das luzes e dos avisos ── */
  const ouAntes = {};
  const troca = (nome, ids, fn) => { ouAntes[nome] = Som[nome]; Som[nome] = function(a){ if(!Som.ligado) return; fn(a); }; Som[nome].ids = ids; };
  let ultClique = 0;
  troca('clique', ['clique'], () => { const n = performance.now(); if(n - ultClique < 60) return; ultClique = n; Sons.tocar('clique', { vol: .5, tolera: .15 }); });
  troca('luz', ['luz'], () => Sons.tocar('luz', { vol: .55, taxa: .72 }));
  troca('apagou', ['apagou'], () => Sons.tocar('apagou', { vol: .7 }));
  troca('queimou', ['buzina'], () => Sons.tocar('buzina', { vol: .7, taxa: .7 }));
  troca('alerta', ['luz'], () => { Sons.tocar('luz', { vol: .3, taxa: .8, ate: .16 }); Sons.tocar('luz', { vol: .3, taxa: 1.02, depois: .17, ate: .18, tolera: .8 }); });
  troca('radio', ['radio'], () => Sons.tocar('radio', { vol: .5 }));
  troca('box', ['pistola', 'pistola2', 'macaco'], () => { Sons.tocar('macaco', { vol: .45 }); Sons.tocar(Math.random() < .5 ? 'pistola' : 'pistola2', { vol: .55, depois: .25, tolera: 1.2 }); });
  troca('bandeira', ['publico'], () => Sons.tocar('publico', { vol: .75, tolera: 2 }));
  /* nada mais é gerado por osciladores */
  Som.tom = Som.ruido = function(){};

  /* o pelotão ao longe, enquanto a corrida anda no mapa: gravação da pista, abafada */
  let fundo = null;
  Som.motor = function(on){
    if(!on || !Som.ambiente || !Som.ligado || Sons._pista){
      if(fundo){ fundo.forEach(n => n.parar(.3)); fundo = null; }
      Som._motor = null; return;
    }
    if(fundo) return;
    const R = typeof AoVivo !== 'undefined' && AoVivo.R, e = R && R.ent; if(!Som.audio()) return;
    const id = Sons.motorDe(e ? e.sk : 'f1', e ? e.ano : 2024, e ? e.nivel || 0 : 0, '');
    const a = Sons.laco(id), b = Sons.laco(id), t = Sons.laco('torcida', { simples: true });
    fundo = [a, b, t].filter(Boolean); Som._motor = fundo;
    if(a){ a.taxa(.62); a.corte(620); a.vol(.13, .8); a.pan(-.4); }
    if(b){ b.taxa(.74); b.corte(520); b.vol(.1, .8); b.pan(.45); }
    if(t){ t.corte(1800); t.vol(.05, 1.2); }
    ondula();
  };
  /* os carros passam: o volume e o giro do pelotão vão e vêm */
  function ondula(){
    if(!fundo) return;
    const x = performance.now() / 1000, [a, b] = fundo;
    if(a){ a.vol(.07 + .09 * Math.pow(.5 + .5 * Math.sin(x * .9), 2), .5); a.taxa(.6 + .1 * Math.sin(x * .53 + 1), .4); }
    if(b && b.taxa){ b.vol(.05 + .08 * Math.pow(.5 + .5 * Math.sin(x * .61 + 2), 2), .5); b.taxa(.7 + .12 * Math.sin(x * .37), .4); }
    setTimeout(ondula, 350);
  }

  /* a janela de som diz o que é tocado */
  if(typeof UI !== 'undefined' && UI.somModal){
    const antes = UI.somModal;
    UI.somModal = function(){
      const r = antes.apply(this, arguments);
      const T = [['Sons sintetizados pelo próprio jogo', 'Gravações de carros de verdade, cada época com o seu motor'],
                 ['Luzes da largada, rádio, box, alertas e bandeirada. O som só começa depois do primeiro toque na página.', 'O ronco muda com a categoria e o ano, e acompanha o giro na pista 2D. O som só começa depois do primeiro toque na página.'],
                 ['Ronco de motor durante a corrida', 'Motores e ambiente durante a corrida']];
      const raiz = document.getElementById('modal') || document.body;
      const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
      while(w.nextNode()){ const n = w.currentNode, k = n.nodeValue.trim(); const t = T.find(x => x[0] === k); if(t) n.nodeValue = window.VDO_I18N && VDO_I18N.t ? VDO_I18N.t(t[1]) : t[1]; }
      const pe = raiz.querySelector('.mbd p.mut'); if(pe && !raiz.querySelector('.som-cred')){ const p = document.createElement('p'); p.className = 'mut som-cred'; p.style.cssText = 'font-size:13px;margin:6px 0 0'; p.innerHTML = '<a href="assets/sons/CREDITOS.md" target="_blank" rel="noopener">De onde vêm as gravações</a>'; pe.after(p); }
      return r;
    };
  }
  const definirAntes = Som.definir;
  Som.definir = function(o){ const r = definirAntes.apply(this, arguments); if(Sons.aoMudar) Sons.aoMudar(); return r; };
  /* o clique e o rádio chegam antes de serem precisos */
  const primeiro = () => { removeEventListener('pointerdown', primeiro); setTimeout(() => Sons.preparar(['clique', 'radio', 'luz']), 400); };
  addEventListener('pointerdown', primeiro, { passive: true });
})();
