/* Corrida 2D: as logos dos patrocinadores pintadas nos carros, vistas de cima.
   Quem patrocina cada equipe vem de assets/marcas/patrocinios.js (os acordos de verdade
   daquele ano) e, no seu carro, dos contratos que você assinou. A logo entra na tinta como
   nos carros reais: nas próprias cores quando aparecem, em branco ou preto quando não, e
   com um adesivo atrás quando ela não funciona em uma cor só. Só existe no navegador: sem
   as logos (testes, servidor do multiplayer) nada muda. */
(function(raiz){
  const C2D = raiz.C2D, M = raiz.Marcas;
  if(!C2D || !M) return;
  const I = raiz.MARCAS_INDICE || {};

  /* ── onde pode ter logo ──
     Nada de medida no olho: o carro é desenhado duas vezes com tintas diferentes e o que muda de
     uma para a outra é lataria pintada. Vidro, carbono, pneu, grade, capacete e o número ficam de
     fora sozinhos. A logo só entra num retângulo inteiro dentro dessa área (com uma folga até a
     borda), então ela nunca passa da carroceria, em nenhum modelo. Guardado por modelo. */
  const PASSO = 2, mascaras = new Map();
  function mascara(chave, pinta, cw, ch){
    if(mascaras.has(chave)) return mascaras.get(chave);
    let A, B, N;
    try { const le = (cor, semNum) => pinta(cor, { cor2: cor, semNum }).getContext('2d').getImageData(0, 0, cw, ch).data; A = le('#d02828'); B = le('#2828d0'); N = le('#d02828', true); } catch(e){ mascaras.set(chave, null); return null; }
    const w = Math.floor(cw / PASSO), h = Math.floor(ch / PASSO), sat = new Uint32Array((w + 1) * (h + 1));
    const bom = new Uint8Array(w * h), ar = new Uint8Array(w * h);
    for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
      let ok = 1, cheio = 1;
      { const k = ((y * PASSO) * cw + x * PASSO) * 4; if(Math.abs(A[k] - N[k]) + Math.abs(A[k + 1] - N[k + 1]) + Math.abs(A[k + 2] - N[k + 2]) > 60) cheio = ok = 0; }
      for(const [a, b] of [[0, 0], [1, 1]]){ const k = ((y * PASSO + a) * cw + x * PASSO + b) * 4; if(A[k + 3] < 250) ok = cheio = 0; else if(Math.abs(A[k] - B[k]) + Math.abs(A[k + 2] - B[k + 2]) < 90) ok = 0; }
      bom[y * w + x] = ok; ar[y * w + x] = cheio ? 0 : 1;
    }
    /* vinco, emenda e grade fina (até uns 7 cm) não impedem a logo, como nos carros de verdade:
       a lataria é fechada por cima deles; as bordas de fora continuam onde estão */
    const RAIO = 1, viz = (o, v) => { const t = new Uint8Array(w * h), u = new Uint8Array(w * h);
      for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ let q = 1 - v; for(let d = -RAIO; d <= RAIO; d++){ const X = x + d; if(X >= 0 && X < w ? o[y * w + X] === v : v === 0){ q = v; break; } } t[y * w + x] = q; }
      for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ let q = 1 - v; for(let d = -RAIO; d <= RAIO; d++){ const Y = y + d; if(Y >= 0 && Y < h ? t[Y * w + x] === v : v === 0){ q = v; break; } } u[y * w + x] = q; }
      return u; };
    const cheia = viz(viz(bom, 1), 0);
    for(let y = 0; y < h; y++){
      let l = 0;
      for(let x = 0; x < w; x++){ l += cheia[y * w + x] && !ar[y * w + x] ? 0 : 1; sat[(y + 1) * (w + 1) + x + 1] = sat[y * (w + 1) + x + 1] + l; }
    }
    const m = { w, h, sat };
    mascaras.set(chave, m);
    if(mascaras.size > 140) mascaras.delete(mascaras.keys().next().value);
    return m;
  }
  /* quantas células ruins há no retângulo (em células); fora da folha conta como ruim */
  const ruins = (m, x0, y0, x1, y1) => {
    if(x0 < 0 || y0 < 0 || x1 > m.w || y1 > m.h) return 1e9;
    const s = m.sat, q = m.w + 1; return s[y1 * q + x1] - s[y0 * q + x1] - s[y1 * q + x0] + s[y0 * q + x0];
  };

  /* ── as zonas de cada família de carro ──
     { x: [de, até], y: [de, até] em metros a partir do meio; t: 'lados' (uma de cada lado, com o topo
     para o meio do carro), 'cruz' (atravessada, lida de trás) ou 'reta' (ao comprido, no meio); q: qual
     patrocinador (0 = o principal); w, h: o maior tamanho da logo; min: a menor altura que ainda se lê }.
     A ordem é a de prioridade: quem vem antes escolhe o lugar primeiro. */
  const zonas = new Map();
  function doEstilo(est, L, W){
    const k = est + '|' + L.toFixed(2) + '|' + W.toFixed(2);
    if(zonas.has(k)) return zonas.get(k);
    const E = C2D.Estilos && C2D.Estilos.DEF[est], FORM = C2D.Arte.FORM;
    const form = E && E.f === 'formula' ? Object.assign({}, FORM[E.base] || {}, E.over || {}) : !E ? FORM[est] : null;
    const z = (t, q, x0, x1, y0, y1, w, h, min, p, r) => ({ t, q, x: [x0 * L, x1 * L], y: [y0 * W, y1 * W], w, h, min: min || .1, p: p || 0, r: !!r });
    let out;
    if(form && form.rF) out = [
      z('lados', 0, -.36, .16, .06, .46, 1.35, .5, .13, 1),           /* lateral / tampa do motor */
      z('cruz', 0, .16, .47, -.3, .3, W * .5, .5, .16, .9),           /* bico largo */
      z('cruz', 1, -.52, -.36, -.5, .5, W * .56, .34, .1, 0, 1),      /* asa traseira */
      z('reta', 2, .1, .46, -.09, .09, .95, .24, .1, .8),             /* bico, ao comprido */
      z('lados', 2, -.4, .1, .03, .4, .8, .26, .1),
      z('lados', 3, .36, .52, .1, .5, .3, .2, .1),
      z('cruz', 4, .4, .52, .12, .5, W * .3, .2, .09)
    ];
    else if(E && (E.f === 'carroceria' || E.f === 'p911')) out = [
      z('cruz', 0, .12, .47, -.42, .42, W * .72, .66, .16, 1),        /* capô */
      z('cruz', 1, -.5, -.2, -.42, .42, W * .6, .4, .12, .5, 1),      /* porta-malas e asa */
      z('lados', 2, -.22, .16, .34, .5, 1.5, .2, .1),                 /* portas */
      z('cruz', 3, .4, .5, -.44, .44, W * .44, .17, .09),
      z('lados', 4, .2, .44, .3, .5, .6, .2, .1),
      z('cruz', 2, -.24, .16, -.36, .36, W * .5, .3, .14)             /* teto, quando não há número */
    ];
    else if(E && E.f === 'prototipo') out = [
      z('lados', 0, -.34, .2, .16, .48, 1.4, .42, .13, 1),
      z('cruz', 0, .2, .5, -.34, .34, W * .5, .44, .14, .8),
      z('cruz', 1, -.54, -.38, -.5, .5, W * .56, .3, .1, 0, 1),
      z('cruz', 1, -.44, -.14, -.42, .42, W * .5, .4, .12, .7),
      z('lados', 3, .2, .46, .18, .48, .7, .3, .1),
      z('lados', 2, -.44, .2, .14, .48, 1, .32, .11)
    ];
    else if(est === 'kart' || (E && E.f === 'kartE')) out = [z('lados', 0, -.3, .3, .28, .5, .6, .2, .07, 1), z('cruz', 1, .3, .5, -.4, .4, W * .5, .16, .07)];
    else out = [
      z('cruz', 0, .1, .48, -.4, .4, W * .6, .5, .13, 1), z('lados', 0, -.3, .3, .12, .5, 1.2, .36, .11, 1), z('cruz', 1, -.5, -.15, -.4, .4, W * .55, .4, .12)
    ];
    zonas.set(k, out);
    return out;
  }

  const hex2 = n => ('0' + Math.max(0, Math.min(255, Math.round(n))).toString(16)).slice(-2);
  /* a tinta embaixo do retângulo: a cor média e o quanto ela muda ali dentro (0 = uma cor só) */
  function tinta(px, cw, x0, y0, x1, y1, par){
    let r = 0, g = 0, b = 0, n = 0; const am = [];
    const ch = px.length / 4 / cw, faixas = par ? [[y0, y1], [ch - y1, ch - y0]] : [[y0, y1]];
    for(const [a, z] of faixas) for(let i = 0; i <= 8; i++) for(let j = 0; j <= 4; j++){
      const X = Math.min(cw - 1, Math.round(x0 + (x1 - x0) * (.04 + .92 * i / 8))), Y = Math.min(ch - 1, Math.round(a + (z - a) * (.08 + .84 * j / 4))), k = (Y * cw + X) * 4;
      r += px[k]; g += px[k + 1]; b += px[k + 2]; n++; am.push([px[k], px[k + 1], px[k + 2]]);
    }
    r /= n; g /= n; b /= n;
    /* a sombra da carroceria muda o brilho aos poucos; outra cor da pintura muda de vez */
    const longe = am.filter(c => Math.abs(c[0] - r) + Math.abs(c[1] - g) + Math.abs(c[2] - b) > 150).length / n;
    return { cor: '#' + hex2(r) + hex2(g) + hex2(b), mistura: longe };
  }

  /* o melhor retângulo para esta proporção de logo dentro da zona */
  function achar(m, z, asp, ESC, cw, ch, px, usados, placa){
    const c = ESC / PASSO, mx = m.w / 2, my = m.h / 2, deitada = z.t !== 'cruz', par = z.t === 'lados';
    const h0 = Math.min(z.h, z.w / asp), cand = [], folga = 1;
    const cys = []; if(z.t === 'reta') cys.push(0); else for(let y = z.y[0]; y <= z.y[1] + 1e-6; y += .05) cys.push(y);
    const cruzMeio = z.t === 'cruz' && z.y[0] < 0;
    for(let x = z.x[0]; x <= z.x[1] + 1e-6; x += .06) for(const y of cys){
      for(let e = 1; e >= .24; e *= .88){
        const h = h0 * e, w = h * asp; if(h < z.min) break;
        const dx = (deitada ? w : h) / 2, dy = (deitada ? h : w) / 2;
        if(x - dx < z.x[0] - .02 || x + dx > z.x[1] + .02 || y - dy < z.y[0] - .02 || y + dy > z.y[1] + .02) continue;
        const X0 = Math.floor(mx + (x - dx) * c) - folga, X1 = Math.ceil(mx + (x + dx) * c) + folga, Y0 = Math.floor(my + (y - dy) * c) - folga, Y1 = Math.ceil(my + (y + dy) * c) + folga;
        /* sem adesivo, os quatro cantinhos vazios da logo podem acompanhar a curva da carroceria */
        const ex = placa ? 0 : Math.round((X1 - X0) * (deitada ? .06 : .13)), ey = placa ? 0 : Math.round((Y1 - Y0) * (deitada ? .13 : .06));
        if(ruins(m, X0 + ex, Y0, X1 - ex, Y1) > 0 || ruins(m, X0, Y0 + ey, X1, Y1 - ey) > 0) continue;
        if(par && (ruins(m, X0 + ex, m.h - Y1, X1 - ex, m.h - Y0) > 0 || ruins(m, X0, m.h - Y1 + ey, X1, m.h - Y0 - ey) > 0)) continue;
        if(usados.some(u => x - dx < u[2] + .04 && x + dx > u[0] - .04 && ((y - dy < u[3] + .03 && y + dy > u[1] - .03) || (par && -y - dy < u[3] + .03 && -y + dy > u[1] - .03)))) continue;
        /* atravessada no meio: centralizada vale mais do que só um pouco maior */
        cand.push([w * h * (cruzMeio ? 1 - .5 * Math.min(1, Math.abs(y) / (z.y[1] * .5)) : 1), x, y, w, h, X0 * PASSO, Y0 * PASSO, X1 * PASSO, Y1 * PASSO]);
        break;
      }
    }
    if(!cand.length) return null;
    cand.sort((a, b) => b[0] - a[0]);
    /* entre as maiores, a que cai inteira numa cor só da pintura */
    let bom = null;
    for(const k of cand.slice(0, 60)){ const t = tinta(px, cw, k[5], k[6], k[7], k[8], par), n = k[0] * (t.mistura > .04 ? .3 : 1); if(!bom || n > bom.n) bom = { n, x: k[1], y: k[2], w: k[3], h: k[4], cor: t.cor, mistura: t.mistura }; if(bom.mistura <= .04 && k[0] < bom.n) break; }
    return bom;
  }

  /* pronta: a logo e as outras versões dela (larga, símbolo) já chegaram */
  const pronta = id => [id, id + '-w', id + '-s'].map((v, i) => { if(!M.tem(v)) return i > 0; const im = M.carregar(v); return !!(im && im.complete && im.naturalWidth); }).every(Boolean);

  C2D.Marcas2D = {
    vagas: doEstilo,
    ligado: true,
    /* o que faz o desenho do carro mudar: as marcas dele cujo arquivo já chegou */
    chave(c){
      if(!C2D.Marcas2D.ligado || !c.marcas || !c.marcas.length) return '';
      return c.marcas.slice(0, 5).filter(pronta).join(',');
    },
    /* pinta no desenho do carro (g já está em metros, com o meio do carro no zero).
       pinta(cor): o mesmo carro inteiro numa cor, de onde sai a máscara da lataria */
    pintar(g, c, est, L, W, cw, ch, ESC, faltam, pinta){
      const ids = C2D.Marcas2D.chave(c).split(',').filter(Boolean);
      if(!ids.length || !pinta) return;
      let px; try { px = g.getImageData(0, 0, cw, ch).data; } catch(e){ return; }
      const m = mascara([est, L.toFixed(2), W.toFixed(2), c.num != null ? String(c.num) : '', c.mascara || ''].join('|'), pinta, cw, ch);
      if(!m) return;
      const usados = [], postas = new Set(), lista = doEstilo(est, L, W);
      const melhor = (id, z) => {
        let bom = null;
        for(const v of [id, id + '-w', id + '-s']){
          if(!I[v] || !M.tem(v)) continue;
          const r = achar(m, z, I[v][0] / I[v][1], ESC, cw, ch, px, usados, !!I[v][2]);
          if(r && r.mistura <= .3){ r.n *= (v === id ? 1.15 : 1); if(!bom || r.n > bom.n) bom = Object.assign(r, { v, z }); }
        }
        return bom;
      };
      const por = (id, r) => {
        if(!r || !C2D.Marcas2D.poe(g, r, r.z)) return false;
        const dx = (r.z.t === 'cruz' ? r.h : r.w) / 2, dy = (r.z.t === 'cruz' ? r.w : r.h) / 2;
        usados.push([r.x - dx, r.y - dy, r.x + dx, r.y + dy]);
        if(r.z.t === 'lados') usados.push([r.x - dx, -r.y - dy, r.x + dx, -r.y + dy]);
        postas.add(id); return true;
      };
      /* o patrocinador principal fica com o maior espaço do carro: as laterais, o bico ou o capô */
      const feitas = new Set();
      let pr = null;
      for(const z of lista) if(z.p){ const r = melhor(ids[0], z); if(r){ const n = r.n * (z.t === 'lados' ? 2.2 : 1) * z.p; if(!pr || n > pr.nn) pr = Object.assign(r, { nn: n }); } }
      if(por(ids[0], pr)) feitas.add(pr.z);
      for(const z of lista){
        if(feitas.has(z)) continue;
        /* cada lugar tem o seu; se ele já está no carro, vem o próximo da fila; na asa, sobrando
           lugar, a principal aparece de novo */
        const id = (ids[z.q] && !postas.has(ids[z.q]) ? ids[z.q] : null) || ids.find(x => !postas.has(x)) || (z.r ? ids[0] : null);
        if(id) por(id, melhor(id, z));
      }
    },
    /* a logo dentro do retângulo dela; o adesivo, quando precisa, também cabe inteiro */
    poe(g, r, z){
      const md = M.modo(r.v, r.cor), im = M.tingida(r.v, md.tipo === 'branco' ? '#ffffff' : md.tipo === 'preto' ? '#101214' : null);
      if(!im) return false;
      const um = (x, y, a) => {
        g.save(); g.translate(x, y); g.rotate(a); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        let w = r.w, h = r.h;
        if(md.tipo === 'placa'){ g.fillStyle = md.placa; g.beginPath(); if(g.roundRect) g.roundRect(-w / 2, -h / 2, w, h, h * .08); else g.rect(-w / 2, -h / 2, w, h); g.fill(); w *= .88; h *= .88; }
        g.drawImage(im, -w / 2, -h / 2, w, h);
        g.restore();
      };
      if(z.t === 'cruz') um(r.x, r.y, Math.PI / 2);
      else if(z.t === 'reta') um(r.x, r.y, 0);
      else { um(r.x, r.y, 0); um(r.x, -r.y, Math.PI); }
      return true;
    },
    /* as marcas de um carro: as da equipe naquele ano (e a da própria equipe, quando não há nenhuma) */
    de(eq, sk, ano, nivel){
      if(nivel) return [];
      const l = M.reais ? M.reais(eq, sk, ano) : [];
      if(l.length) return l;
      const t = M.equipe ? M.equipe(eq, sk, ano) : null;
      return t ? [t] : [];
    },
    /* cada uma com o desenho que ela usava naquele ano */
    daEpoca: (l, ano) => (l || []).map(id => M.naEpoca ? M.naEpoca(id, ano) : id).filter(Boolean),
    /* as suas: no chefe e no proprietário, os contratos; no piloto, as da equipe e as do seu macacão */
    minhas(eq, sk, ano, nivel){
      try {
        if(raiz.Dono && Dono.p && Dono.emCorrida2D) return Dono.emCorrida2D();
        if(typeof S !== 'undefined' && S && S.money && S.driver){
          const suas = (S.money.patros || []).map(p => M.idDe(p.n)).filter(Boolean), dela = C2D.Marcas2D.de(eq, sk, ano, nivel);
          return dela.slice(0, 1).concat(suas, dela.slice(1)).filter((x, i, a) => a.indexOf(x) === i);
        }
      } catch(e){}
      return C2D.Marcas2D.de(eq, sk, ano, nivel);
    },
    marcar(S2, opc){
      const eu = S2.eu && !S2.eu.remoto ? S2.eu : null;
      for(const c of S2.carros){
        if(c.marcas){ c.marcas = C2D.Marcas2D.daEpoca(c.marcas, opc.ano); continue; }
        c.marcas = c === eu && c.me ? C2D.Marcas2D.minhas(c.eq, opc.sk, opc.ano, opc.nivel) : C2D.Marcas2D.de(c.eq, opc.sk, opc.ano, opc.nivel);
        c.marcas = C2D.Marcas2D.daEpoca(c.marcas, opc.ano);
      }
    }
  };
  /* toda sessão nova já nasce com os carros patrocinados */
  if(C2D.Sessao && C2D.Sessao.criar){
    const c0 = C2D.Sessao.criar;
    C2D.Sessao.criar = function(opc){ const s = c0.apply(this, arguments); try { C2D.Marcas2D.marcar(s, opc || {}); } catch(e){} return s; };
  }
})(typeof window !== 'undefined' ? window : globalThis);
