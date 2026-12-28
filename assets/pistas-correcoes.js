/* ═════════════════════════════════════════════════════════════════
   CORREÇÕES DOS TRAÇADOS (2026-11-12)
   Fica fora dos blocos <script> do index.html para não mudar a versão do
   multiplayer; a página, os testes (testes/base.js) e o motor do servidor
   (multiplayer/ferramentas/gerar-motor.mjs) carregam este arquivo depois do jogo.

   A linha de chegada no lugar de verdade. O jogo põe a chegada na reta mais
   longa do traçado, o que acerta na maioria dos circuitos, mas não em Le Mans
   (a reta mais longa é a Hunaudières, a Mulsanne) nem em Detroit (a chegada
   ficava na Atwater Street, junto ao rio). Quando o registro do traçado diz
   onde fica a chegada, ela vai para lá:
   - "chegada": [x, y] em metros, no mesmo referencial dos pontos do registro
     (vem da própria marcação do mapa: a relação de Le Mans e a linha dos
     tijolos de Indianápolis no OpenStreetMap);
   - "chegadaFrac": [fx, fy], a fração da caixa do traçado (x para leste,
     y para o norte), conferida à mão no mapa do circuito (Detroit).
   Só o ponto de partida da volta muda: o desenho, o comprimento e o sentido
   ficam iguais.

   O traçado genérico (o circuito que não tem mapa nenhum). Antes era sempre o
   mesmo retângulo com dois entalhes na rua, um oval igual para todos e uma
   bolha de pontas nos mistos. Agora cada circuito ganha a sua forma (sempre a
   mesma para o mesmo circuito), com cara do tipo dele:
   - rua: um bloco de cidade (em L, T, U, Z ou cruz), esquinas em 90 graus,
     retas entre elas e às vezes uma chicane;
   - misto, veloz, técnico: retas longas, grampos, esses e curvas de raio
     variado (menos curvas no veloz, mais e mais apertadas no técnico);
   - oval: o clássico, o tri-oval, o em D, o clipe de papel ou o retangular;
   - kart: compacto e sinuoso.
   O jogo continua avisando que é esquemático.

   As quinas vivas (2026-12-24). O mapa desenha a esquina de rua como um ponto só, e o
   kartódromo modelo encolhido dobra o grampo sobre si mesmo: a pista virava 70 graus em
   4 metros, a curvatura (que é uma média) não via, e a IA batia no muro ou saía da pista em
   toda volta (Long Beach, Santiago, São Paulo da Fórmula E, Pescara...). Onde a pista vira
   mais do que um carro consegue, a quina vira um arco. O resto do desenho não muda.

   O tipo de dois circuitos (2026-12-23): Sakhir externo e Lausitz não são ovais.

   A chegada de Mônaco (2026-12-24), na tabela CHEGADAS: os traçados que vêm do f1-circuits começam no primeiro ponto do
   desenho, que ali é a praça do Cassino.

   O sentido e a largada (2026-12-24): seis circuitos de rua da F1 rodavam ao contrário (ANTI) e trinta e tantos largavam na reta errada
   ou com os boxes do outro lado (LARGADAS e LARGADAS_MAPA). O desenho e o comprimento não mudam.
   ═════════════════════════════════════════════════════════════════ */
const PistasCorrecoes = (function(){
  function pontos(reg){
    const v = String(reg.pts || '').split(',').map(Number), out = [];
    let x = 0, y = 0;
    for(let i = 0; i + 1 < v.length; i += 2){ x += v[i]; y += v[i + 1]; out.push([x / 10, y / 10]); }
    return out;
  }
  /* o ponto da chegada, no referencial do traçado montado pelo jogo (os pontos do registro vezes a escala) */
  function alvo(reg, g){
    const P = pontos(reg); if(P.length < 3) return null;
    let per = 0; for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length]; per += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    const esc = per > 0 ? g.L / per : 1;
    if(Array.isArray(reg.chegada)) return [reg.chegada[0] * esc, reg.chegada[1] * esc];
    if(Array.isArray(reg.chegadaFrac)){
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for(const [x, y] of P){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
      return [(x0 + (x1 - x0) * reg.chegadaFrac[0]) * esc, (y0 + (y1 - y0) * reg.chegadaFrac[1]) * esc];
    }
    return null;
  }
  /* gira a volta para começar no ponto mais perto da chegada */
  function aChegada(g, reg){
    if(!g || !reg || !g.n || !(reg.chegada || reg.chegadaFrac)) return g;
    const a = alvo(reg, g); if(!a) return g;
    let melhor = 0, dm = Infinity;
    for(let i = 0; i < g.n; i++){ const d = (g.x[i] - a[0]) ** 2 + (g.y[i] - a[1]) ** 2; if(d < dm){ dm = d; melhor = i; } }
    if(melhor){
      const rot = arr => { const b = new Float32Array(g.n); for(let i = 0; i < g.n; i++) b[i] = arr[(i + melhor) % g.n]; return b; };
      g.x = rot(g.x); g.y = rot(g.y);
      Pista.derivar(g);
    }
    if(Array.isArray(g.aprox)) g.aprox = g.aprox.map(t => /linha de chegada na reta mais longa/.test(t) ? null : t.replace(/^linha de chegada e boxes/, 'boxes')).filter(Boolean);
    /* o sentido conferido no mapa não é suposição; o traçado que não muda desde a inauguração vale para qualquer ano */
    if(Array.isArray(g.aprox) && reg.sentidoConferido) g.aprox = g.aprox.filter(t => !/^sentido de corrida suposto/.test(t));
    if(Array.isArray(g.aprox) && reg.mesmoDesde) g.aprox = g.aprox.map(t => /^traçado atual do circuito/.test(t) ? 'o mesmo traçado desde ' + reg.mesmoDesde : t);
    g.chegadaReal = true;
    return g;
  }
  /* ── as quinas vivas viram arcos ── */
  function semQuina(g, kart){
    if(!g || !g.n || typeof angDif !== 'function') return g;
    /* os pontos se juntam na curva enquanto ela amolece; espaçados de novo, às vezes sobra um canto: outra passada */
    for(let vez = 0; vez < 8; vez++) if(!alisa(g, kart)) break;
    return g;
  }
  function alisa(g, kart){
    const n = g.n, x = Float64Array.from(g.x), y = Float64Array.from(g.y), rad = Math.PI / 180, quina = (kart ? 42 : 28) * rad, arco = (kart ? 33 : 20) * rad;
    /* quanto vira a cada 4 metros em volta do ponto i (os pontos se juntam enquanto a quina amolece) */
    const vira = i => { const a = (i - 1 + n) % n, b = (i + 1) % n, ux = x[i] - x[a], uy = y[i] - y[a], vx = x[b] - x[i], vy = y[b] - y[i]; return Math.abs(angDif(Math.atan2(vy, vx), Math.atan2(uy, ux))) * 2 * g.ds / Math.max(.05, Math.hypot(ux, uy) + Math.hypot(vx, vy)); };
    /* só trabalha em volta das quinas (uns 60 m para cada lado, na kart 40) */
    const perto = new Uint8Array(n), raio = kart ? 10 : 15; let tem = false;
    for(let i = 0; i < n; i++) if(vira(i) > quina){ tem = true; for(let q = -raio; q <= raio; q++) perto[(i + q + n) % n] = 1; }
    if(!tem) return false;
    for(let v = 0; v < 900; v++){
      const mexe = new Uint8Array(n); let falta = false;
      for(let i = 0; i < n; i++) if(perto[i] && vira(i) > arco){ falta = true; for(let q = -2; q <= 2; q++) mexe[(i + q + n) % n] = 1; }
      if(!falta) break;
      const X = x.slice(), Y = y.slice();
      for(let i = 0; i < n; i++) if(mexe[i]){ const a = (i - 1 + n) % n, b = (i + 1) % n; x[i] = X[i] * .5 + (X[a] + X[b]) * .25; y[i] = Y[i] * .5 + (Y[a] + Y[b]) * .25; }
      /* grampo com as duas pernas coladas: amolecer só encolhe a ponta. Ela abre num bulbo, como nos grampos de verdade */
      if(v > 60 && v % 30 === 0) for(let i = 0; i < n; i++){
        if(!perto[i] || vira(i) <= arco || vira(i) < vira((i + 1) % n) || vira(i) < vira((i - 1 + n) % n)) continue;
        const R = 2 * g.ds / 2 / arco * 1.12, a = (i - 4 + n) % n, b = (i + 4) % n; let mx = (x[a] + x[b]) / 2 - x[i], my = (y[a] + y[b]) / 2 - y[i]; const m = Math.hypot(mx, my); if(m < .05) continue;
        const cx = x[i] + mx / m * R, cy = y[i] + my / m * R;
        for(let q = -9; q <= 9; q++){ const j = (i + q + n) % n; if(!perto[j]) continue; const dx = x[j] - cx, dy = y[j] - cy, e = Math.hypot(dx, dy); if(e < R && e > .01){ x[j] = cx + dx / e * R; y[j] = cy + dy / e * R; } }
      }
    }
    return iguala(g, x, y);
  }
  /* de novo pontos iguais, no mesmo comprimento oficial */
  function iguala(g, x, y){
    const n = g.n;
    const cum = [0]; for(let i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.hypot(x[i % n] - x[i - 1], y[i % n] - y[i - 1]));
    const esc = g.L / cum[n], nx = new Float32Array(n), ny = new Float32Array(n);
    for(let i = 0, j = 0; i < n; i++){ const al = cum[n] * i / n; while(j < n - 1 && cum[j + 1] < al) j++; const b = (j + 1) % n, f = (al - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]); nx[i] = (x[j] + (x[b] - x[j]) * f) * esc; ny[i] = (y[j] + (y[b] - y[j]) * f) * esc; }
    g.x = nx; g.y = ny; Pista.derivar(g); return true;
  }
  /* ── a reta da largada ──
     em alguns mapas a marca da linha de largada fica por cima da pista, e o desenho tirado deles fez uma ondinha ali, no meio da
     reta: [de, até], em metros a partir da chegada. O trecho vira uma linha lisa entre as duas pontas */
  const RETAS = { ca_tor: [-70, 80], pt_lis: [-50, 75], be_niv: [-20, 100], es_ped: [-150, -20], fe_tok: [-60, 60], au_sur: [-60, 60], fe_par: [90, 170] };
  function endireita(g, [de, ate]){
    const n = g.n, ds = g.L / n, m = i => ((i % n) + n) % n, a = Math.round(de / ds), b = Math.round(ate / ds), w = Math.round(28 / ds), x = Float64Array.from(g.x), y = Float64Array.from(g.y);
    const rumo = (i, j) => { const u = x[m(j)] - x[m(i)], v = y[m(j)] - y[m(i)], l = Math.hypot(u, v) || 1; return [u / l, v / l]; }, ta = rumo(a - w, a), tb = rumo(b, b + w), A = [x[m(a)], y[m(a)]], B = [x[m(b)], y[m(b)]], D = Math.hypot(B[0] - A[0], B[1] - A[1]);
    for(let q = 1; q < b - a; q++){ const t = q / (b - a), t2 = t * t, t3 = t2 * t, h = k => (2 * t3 - 3 * t2 + 1) * A[k] + (t3 - 2 * t2 + t) * D * ta[k] + (3 * t2 - 2 * t3) * B[k] + (t3 - t2) * D * tb[k]; x[m(a + q)] = h(0); y[m(a + q)] = h(1); }
    iguala(g, x, y); return g;
  }
  /* ── o traçado genérico ── */
  const denso = (cantos, passo) => {
    const out = [];
    for(let i = 0; i < cantos.length; i++){
      const a = cantos[i], b = cantos[(i + 1) % cantos.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo));
      for(let j = 0; j < n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]);
    }
    return out;
  };
  const areaDe = P => { let a = 0; for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  /* rua: um bloco de cidade (células de uma grade ligadas, sem buraco) e o contorno dele */
  function rua(rnd){
    const C = 4, R = 3, cel = new Set(), k = (c, r) => c + ',' + r;
    const alvo = 3 + Math.floor(rnd() * 5);
    cel.add(k(Math.floor(rnd() * C), Math.floor(rnd() * R)));
    for(let t = 0; cel.size < alvo && t < 200; t++){
      const l = [...cel], [c, r] = l[Math.floor(rnd() * l.length)].split(',').map(Number);
      const v = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rnd() * 4)], c2 = c + v[0], r2 = r + v[1];
      if(c2 >= 0 && c2 < C && r2 >= 0 && r2 < R) cel.add(k(c2, r2));
    }
    /* as arestas de fora: as que só uma célula tem */
    const larg = 180 + rnd() * 140, alt = 140 + rnd() * 120, cont = new Map();
    const xs = [0], ys = [0];
    for(let i = 1; i <= C; i++) xs.push(xs[i - 1] + larg * (.75 + rnd() * .5));
    for(let i = 1; i <= R; i++) ys.push(ys[i - 1] + alt * (.75 + rnd() * .5));
    const add = (a, b) => { const kk = a < b ? a + '|' + b : b + '|' + a; cont.set(kk, (cont.get(kk) || 0) + 1); };
    const p = (i, j) => i + ':' + j;
    for(const s of cel){ const [c, r] = s.split(',').map(Number); add(p(c, r), p(c + 1, r)); add(p(c + 1, r), p(c + 1, r + 1)); add(p(c + 1, r + 1), p(c, r + 1)); add(p(c, r + 1), p(c, r)); }
    const arestas = [...cont].filter(e => e[1] === 1).map(e => e[0].split('|'));
    if(arestas.length < 4) return null;
    /* encadeia; um canto tocado por quatro arestas é buraco ou cintura: recusa */
    const viz = new Map();
    for(const [a, b] of arestas){ if(!viz.has(a)) viz.set(a, []); if(!viz.has(b)) viz.set(b, []); viz.get(a).push(b); viz.get(b).push(a); }
    if([...viz.values()].some(l => l.length !== 2)) return null;
    const ini = arestas[0][0], volta = [ini];
    let ant = null, at = ini;
    for(let g = 0; g < arestas.length; g++){ const nx = viz.get(at).find(v => v !== ant); if(nx === ini) break; ant = at; at = nx; volta.push(at); }
    if(volta.length !== arestas.length) return null;
    let P = volta.map(s => { const [i, j] = s.split(':').map(Number); return [xs[i], ys[j]]; });
    /* tira os cantos que não viram (pontos no meio de uma reta) */
    P = P.filter((q, i) => { const a = P[(i - 1 + P.length) % P.length], b = P[(i + 1) % P.length]; return Math.abs((q[0] - a[0]) * (b[1] - q[1]) - (q[1] - a[1]) * (b[0] - q[0])) > 1; });
    /* um retângulo só não tem cara de cidade: pelo menos seis esquinas */
    if(P.length < 6) return null;
    /* uma ou duas esquinas cortadas em diagonal (a avenida que corta o quarteirão) */
    for(let q = 0, nq = Math.floor(rnd() * 3); q < nq; q++){
      const i = Math.floor(rnd() * P.length), a = P[(i - 1 + P.length) % P.length], c = P[i], b = P[(i + 1) % P.length];
      const la = Math.hypot(c[0] - a[0], c[1] - a[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]), d = Math.min(la, lb) * (.25 + rnd() * .2);
      if(d < 40) continue;
      P.splice(i, 1, [c[0] + (a[0] - c[0]) / la * d, c[1] + (a[1] - c[1]) / la * d], [c[0] + (b[0] - c[0]) / lb * d, c[1] + (b[1] - c[1]) / lb * d]);
    }
    /* quase sempre uma chicane na reta mais comprida (o desvio de uma rua para a outra) */
    if(rnd() < .8){
      let m = 0, L = 0;
      for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if(l > L){ L = l; m = i; } }
      const a = P[m], b = P[(m + 1) % P.length], ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, sg = areaDe(P) > 0 ? -1 : 1, d = 28 * sg;
      const t0 = .35 + rnd() * .2, w = 40;
      const q = (t, off) => [a[0] + ux * L * t - uy * off, a[1] + uy * L * t + ux * off];
      P.splice(m + 1, 0, q(t0, 0), q(t0 + w / L, d), q(t0 + 3 * w / L, d), q(t0 + 4 * w / L, 0));
    }
    return denso(P, 30);
  }
  /* misto, veloz e técnico: pontos espalhados, o casco convexo e os meios dos lados empurrados
     para dentro ou para fora (assim aparecem grampos, esses e retas de tamanhos diferentes) */
  function misto(rnd, tipo){
    const nPts = tipo === 'fast' ? 9 : tipo === 'tech' ? 16 : 12, asp = 1 + rnd() * .9, pts = [];
    for(let i = 0; i < nPts; i++) pts.push([(rnd() * 2 - 1) * 500 * asp, (rnd() * 2 - 1) * 500]);
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const baixo = [], cima = [];
    for(const q of pts){ while(baixo.length >= 2 && cruz(baixo[baixo.length - 2], baixo[baixo.length - 1], q) <= 0) baixo.pop(); baixo.push(q); }
    for(const q of pts.slice().reverse()){ while(cima.length >= 2 && cruz(cima[cima.length - 2], cima[cima.length - 1], q) <= 0) cima.pop(); cima.push(q); }
    const H = baixo.slice(0, -1).concat(cima.slice(0, -1));
    if(H.length < 3) return null;
    /* os meios dos lados: empurrados (o técnico mais, o veloz menos) */
    const forca = tipo === 'fast' ? .22 : tipo === 'tech' ? .55 : .38, out = [];
    for(let i = 0; i < H.length; i++){
      const a = H[i], b = H[(i + 1) % H.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      out.push([a[0], a[1]]);
      if(L < 160) continue;
      const nn = tipo === 'tech' && L > 520 ? 2 : 1;
      for(let q = 1; q <= nn; q++){
        const t = q / (nn + 1) + (rnd() - .5) * .15, d = (rnd() * 2 - 1) * L * forca;
        out.push([a[0] + (b[0] - a[0]) * t + (-(b[1] - a[1]) / L) * d, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / L) * d]);
      }
    }
    /* afasta os pontos colados e abre os ângulos fechados demais (um grampo, não uma agulha) */
    for(let it = 0; it < 6; it++){
      for(let i = 0; i < out.length; i++) for(let j = i + 1; j < out.length; j++){
        const dx = out[j][0] - out[i][0], dy = out[j][1] - out[i][1], d = Math.hypot(dx, dy) || 1;
        if(d < 120){ const f = (120 - d) / 2 / d; out[i][0] -= dx * f; out[i][1] -= dy * f; out[j][0] += dx * f; out[j][1] += dy * f; }
      }
      for(let i = 0; i < out.length; i++){
        const a = out[(i - 1 + out.length) % out.length], q = out[i], b = out[(i + 1) % out.length];
        const v1x = a[0] - q[0], v1y = a[1] - q[1], v2x = b[0] - q[0], v2y = b[1] - q[1], l1 = Math.hypot(v1x, v1y) || 1, l2 = Math.hypot(v2x, v2y) || 1;
        const ang = Math.acos(Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (l1 * l2))));
        if(ang < .95){ const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; q[0] += (mx - q[0]) * .35; q[1] += (my - q[1]) * .35; }
      }
    }
    /* as duas ou três retas mais longas ficam retas (pontos ao longo delas); o resto vira curva suave */
    const lados = out.map((a, i) => { const b = out[(i + 1) % out.length]; return { i, L: Math.hypot(b[0] - a[0], b[1] - a[1]) }; }).sort((u, v) => v.L - u.L);
    const retas = new Set(lados.slice(0, tipo === 'fast' ? 3 : tipo === 'tech' ? 1 : 2).map(u => u.i));
    const fim = [];
    out.forEach((a, i) => {
      fim.push(a);
      if(!retas.has(i)) return;
      const b = out[(i + 1) % out.length], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60));
      for(let j = 1; j < n; j++){ const t = j / n; if(t > .12 && t < .88) fim.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    });
    return fim;
  }
  /* os ovais: clássico, tri-oval, em D, clipe de papel e retangular */
  function oval(rnd){
    const tipos = ['classico', 'tri', 'D', 'clipe', 'quad'], t = tipos[Math.floor(rnd() * tipos.length)];
    const P = [];
    const arco = (cx, cy, r, a0, a1, n) => { for(let i = 0; i < n; i++){ const a = a0 + (a1 - a0) * i / n; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    const reta = (a, b, n) => { for(let i = 0; i < n; i++) P.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
    if(t === 'quad'){
      /* quatro curvas e duas retas curtas (como Indianápolis), num retângulo arredondado */
      const r = 1, a = 2.6 + rnd() * 1.4, b = .6 + rnd() * .5;
      reta([-a / 2, -r - b / 2], [a / 2, -r - b / 2], 16); arco(a / 2, -b / 2, r, -Math.PI / 2, 0, 10); reta([a / 2 + r, -b / 2], [a / 2 + r, b / 2], 4);
      arco(a / 2, b / 2, r, 0, Math.PI / 2, 10); reta([a / 2, r + b / 2], [-a / 2, r + b / 2], 16); arco(-a / 2, b / 2, r, Math.PI / 2, Math.PI, 10);
      reta([-a / 2 - r, b / 2], [-a / 2 - r, -b / 2], 4); arco(-a / 2, -b / 2, r, Math.PI, 1.5 * Math.PI, 10);
    } else {
      const a = t === 'clipe' ? 3.2 + rnd() * 1.2 : t === 'classico' ? 1.6 + rnd() * 1.4 : 1.8 + rnd() * .8, r = 1;
      /* a reta da frente: reta, com a dobra do tri-oval ou a barriga do D */
      const dobra = t === 'tri' ? .45 + rnd() * .25 : t === 'D' ? .35 + rnd() * .2 : 0;
      if(t === 'tri'){ for(const [u, f] of [[0, 0], [.25, .62], [.5, 1], [.75, .62]]) P.push([-a / 2 + a * u, -r - dobra * f]); }
      else if(t === 'D'){ for(let i = 0; i < 20; i++){ const u = i / 20; P.push([-a / 2 + a * u, -r - dobra * Math.sin(Math.PI * u)]); } }
      else reta([-a / 2, -r], [a / 2, -r], 20);
      arco(a / 2, 0, r, -Math.PI / 2, Math.PI / 2, 22); reta([a / 2, r], [-a / 2, r], 20); arco(-a / 2, 0, r, Math.PI / 2, 1.5 * Math.PI, 22);
    }
    return P.map(q => [q[0] * 100, q[1] * 100]);
  }
  /* o traçado genérico de um circuito: tenta formas até achar uma que não se cruza nem tem curva de agulha */
  function generico(trk, motivo){
    const tipo = trk.type || 'mixed', kart = /^(kt_|kb_|kr_)/.test(trk.id);
    const alvo = kart ? 1100 : tipo === 'oval' ? (trk.id === 'indy' ? 4023 : /day|tal/.test(trk.id) ? 4023 : 2414)
               : tipo === 'street' ? 3300 : tipo === 'fast' ? 5600 : tipo === 'tech' ? 4200 : 4700;
    const rnd = rngDe(seedOf('esq2:' + trk.id));
    const kMax = kart ? 1 / 7 : tipo === 'street' ? 1 / 11 : 1 / 16;
    let g = null;
    for(let tent = 0; tent < 40 && !g; tent++){
      let cand = tipo === 'oval' ? oval(rnd) : tipo === 'street' ? rua(rnd) : misto(rnd, kart ? 'tech' : tipo);
      if(!cand || cand.length < 8) continue;
      /* horário, como a maioria dos circuitos; o oval, anti-horário */
      const horario = areaDe(cand) < 0;
      if(tipo === 'oval' ? horario : !horario) cand = cand.slice().reverse();
      const t = Pista.construir(cand, alvo);
      if(Pista.cruza(t)) continue;
      let pior = 0;
      for(let i = 0; i < t.n; i++) pior = Math.max(pior, Math.abs(t.k[i]));
      if(pior > kMax && tent < 36) continue;
      g = t;
    }
    if(!g) return null;
    Pista.chegadaNaReta(g);
    return Object.assign(g, {
      real: false, id: trk.id, tipo, nome: trk.circ, circ: trk.circ,
      fonte: 'esquemático gerado pelo jogo', motivo, aprox: ['traçado inteiro: esquemático, não é o circuito real'],
      ladoBox: g.dentro
    });
  }

  /* a chegada dos traçados de F1 em que o desenho original começa noutro ponto da volta (metros, no referencial do registro).
     Mônaco começava no alto da subida, na praça do Cassino: agora é no Boulevard Albert 1er, uns 190 m antes da Sainte-Dévote */
  const CHEGADAS = { 'mc-1929': [-331, -209] };
  /* Silverstone larga na reta Hamilton, diante do prédio novo dos boxes, desde 2011; antes era entre Woodcote e Copse */
  const CHEGADAS_ANO = { 'gb-1948': [2011, [-400.5, -282.5]] };
  /* o lado dos boxes que não é o de dentro da volta, conferido no mapa: Montreal fica entre a reta e a raia de remo;
     Yas Marina, Miami e Imola têm o paddock por fora */
  const BOXES = { 'fr-1960': 'esq', 'ca-1978': 'esq', 'ae-2009': 'dir', 'us-2022': 'dir', 'it-1953': 'dir' };
  /* circuitos de rua que rodavam ao contrário: o jogo supõe o sentido horário quando o mapa não diz a mão. Conferidos no mapa de cada um
     (a seta e a numeração das curvas) e na lista de circuitos da F1 */
  const ANTI = ['kr', 'us_phx', 'us_lv', 'pt_por', 'us_dal', 'es_mon'];
  /* o comprimento oficial da época: a Boavista de 1958 e 1960 tinha 7.406 m (os 4.800 m são os da volta curta de 2005 a 2013) */
  const COMPRIMENTO = { pt_por: 7406 };
  const HORARIOS = ['fr_rei', 'es_val', 'es_ped', 'ma', 'fr_cle', 'pt_lis', 'ch', 'fr_rou', 'gb_ain', 'at', 'be_niv', 'us_riv', 'au_ade'];
  /* a largada e os boxes. O jogo larga na reta mais longa, que muitas vezes é a de trás (em Zolder, em Jerez, em Brands Hatch, em Sebring,
     na Índia...), e põe os boxes por dentro. id: [x, y, lado], em metros no referencial do registro; lado 1 = à esquerda de quem anda, -1 = à
     direita. Medidos na pista dos boxes que está no OpenStreetMap (ferramentas/corrida3d/lugares/largadas.mjs) */
  const LARGADAS = {
    gb_sne: [-77, -164, -1], br_goi: [117, -374, -1], gb_bra: [-158, 287, -1], gb_don: [-305, -52, 1], be_zol: [-207, -240, -1],
    fr_alb: [285, 269, -1], de: [-918, -2839, -1], se: [-269, -342, 1], es_jer: [46, 77, 1], us_seb: [-100, -294, -1], ca_mos: [55, 580, -1],
    ca_mtt: [-50, 430, 1], us_son: [435, -263, 1], au_san: [-275, -9, -1], br_lon: [-234, -40, -1], dt_osc: [303, -159, 1],
    it_val: [-68, -270, -1], it_cre: [213, 103, -1], it_fra: [64, 113, 1], gb_oul: [244, 318, -1], gb_cro: [82, -3, 1], gb_thr: [-603, -249, -1],
    gb_kno: [-137, 188, 1], es_ara: [651, -131, 1], fr_nog: [-76, 140, 1], us_mdo: [-20, -47, 1], us_bar: [-72, -28, 1], us_atl: [235, 645, -1],
    in: [57, 402, -1], es_mon: [-40, -275, -1]
  };
  /* os circuitos antigos copiados do mapa: a fração da caixa do traçado (x para leste, y para o norte) onde o mapa mostra a bandeira */
  const LARGADAS_MAPA = {
    ch: [.74, .01, -1], es_val: [.42, .38, -1], kr: [.67, .13, -1], pt_por: [.954, .349, -1], us_lv: [.1, .53, -1], us_riv: [.163, .264, -1],
    gb_ain: [.692, .007, -1], us_dal: [.77, .573, 1], us_phx: [.0973, .494, 1]
  };
  /* o mapa copiado tem um ponto por esquina, e a curva suave que passa por eles entorta a reta entre duas esquinas (a Jefferson Street, em
     Phoenix, saía 30 m do lugar). Um ponto a mais na reta, perto de cada esquina, segura a curva na esquina */
  function esquinas(reg){
    const P = pontos(reg), n = P.length; if(n < 8 || n > 260) return reg; const o = [], gira = i => { const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n]; return Math.abs(angDif(Math.atan2(c[1] - b[1], c[0] - b[0]), Math.atan2(b[1] - a[1], b[0] - a[0]))); };
    for(let i = 0; i < n; i++){ const a = P[i], b = P[(i + 1) % n], c = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.min(26, c * .34), em = t => [a[0] + (b[0] - a[0]) * t / c, a[1] + (b[1] - a[1]) * t / c]; o.push(a); if(c < 34) continue; if(gira(i) > .6) o.push(em(r)); if(gira((i + 1) % n) > .6) o.push(em(c - r)); }
    let x = 0, y = 0; const v = []; for(const q of o){ const X = Math.round(q[0] * 10), Y = Math.round(q[1] * 10); v.push(X - x, Y - y); x = X; y = Y; } return Object.assign({}, reg, { pts: v.join(',') });
  }
  function corrigido(id, reg){
    const a = ANTI.includes(id), l = LARGADAS[id], m = LARGADAS_MAPA[id]; if(!reg || !(a || l || m || HORARIOS.includes(id))) return reg;
    const r = Object.assign({}, reg); if(COMPRIMENTO[id]) r.comp = COMPRIMENTO[id]; if(a) r.sentido = 'anti'; if(a || HORARIOS.includes(id)) r.sentidoConferido = 1;
    if(l || m){ delete r.chegada; delete r.chegadaFrac; r[l ? 'chegada' : 'chegadaFrac'] = (l || m).slice(0, 2); r.pit = (l || m)[2] > 0 ? 'esq' : 'dir'; }
    return r;
  }
  /* escapes de asfalto que mudam a corrida naquele lugar: [de, até, lado (1 esquerda), do ano, ao ano]. A brita voltou ao Raidillon em 2022 */
  const LISAS = { be: [[935, 1300, 1, 2007, 2021], [935, 1300, -1, 2007, 2021], [2270, 2440, 1, 2007, 2100], [2360, 2470, -1, 2007, 2100]],
    /* Paul Ricard: desde a reforma de 2002 as escapes são de asfalto liso com listras azuis e vermelhas, a volta toda */
    fr_ric: [[0, 5838, 1, 2002, 2100], [0, 5838, -1, 2002, 2100]] };
  /* ── o traçado de cada época (dados/tracados-epocas.js) ──
     O registro principal guarda um traçado por circuito, o atual. Aqui entram os antigos: a Spa de 14 km, Interlagos de 7,9 km, Hockenheim
     com a floresta, Monza sem chicanes... O nome do circuito e o ano escolhem. Todos estão no mesmo referencial do traçado atual (mesma
     origem, mesma escala, norte para cima), e o primeiro ponto é a linha de chegada */
  function chaveDe(id){
    const R = typeof PISTAS_REAIS !== 'undefined' ? PISTAS_REAIS[id] : null; if(typeof R === 'string') return R;
    const o = typeof PISTAS_OSM !== 'undefined' ? PISTAS_OSM[id] : null; return o && o.alias && o.alias !== id ? chaveDe(o.alias) : id;
  }
  function epocaDe(id, ano){
    const l = typeof PISTAS_EPOCAS !== 'undefined' ? PISTAS_EPOCAS[chaveDe(id)] : null; if(!l || !ano) return null;
    return l.find(e => e.anos.some(q => ano >= q[0] && ano <= q[1])) || null;
  }
  function daEpoca(trk, e){
    const g = semQuina(Pista.construir(pontos(e), e.comp), false), a = e.anos[0][0], b = e.anos[e.anos.length - 1][1];
    const aprox = ['traçado da época, refeito pelo mapa atual e por desenhos históricos', 'boxes e pit lane (posição aproximada)', 'largura e altimetria (padrão)']; if(e.nota) aprox.unshift(e.nota);
    return Object.assign(g, { real: true, id: trk.id, tipo: trk.type, nome: e.nome || trk.circ, circ: trk.circ, fonte: e.fonte, arquivo: 'epoca', epoca: e.v, lugar: e.lugar || null, desde: a, ate: b, escala: 1, nota: e.nota || null, aprox,
      ladoBox: e.pit === 'esq' ? 1 : e.pit === 'dir' ? -1 : g.dentro, ladoReal: !!e.pit, inc: e.inc || null, sobe: e.sobe || 0, chegadaReal: true });
  }
  function instalar(){
    if(typeof Pista === 'undefined' || Pista.__chegadaReal) return;
    Pista.__chegadaReal = true;
    if(typeof PISTAS_REAIS !== 'undefined'){
      for(const k in CHEGADAS) if(PISTAS_REAIS['#' + k]) PISTAS_REAIS['#' + k].chegada = CHEGADAS[k];
      for(const k in BOXES) if(PISTAS_REAIS['#' + k]) PISTAS_REAIS['#' + k].pit = BOXES[k];
      const de = Pista.de;
      if(typeof de === 'function') Pista.de = function(trkId, ano){
        for(const k in CHEGADAS_ANO){ const r = PISTAS_REAIS['#' + k], [a, p] = CHEGADAS_ANO[k]; if(!r) continue; if(ano >= a) r.chegada = p; else delete r.chegada; }
        const e = epocaDe(trkId, ano); if(!e) return de.apply(this, arguments);
        /* o mesmo traçado de hoje, com diferenças pequenas: vale o de hoje, sem o aviso de que era outro */
        if(!e.pts){ const g = de.apply(this, arguments); if(g && Array.isArray(g.aprox)){ g.aprox = g.aprox.filter(t => !/ era outra$|^traçado atual do circuito/.test(t) && t !== e.nota); if(e.nota) g.aprox.unshift(e.nota); } return g; }
        const k = trkId + ':' + ano, achou = Pista._cache.find(c => c.k === k); if(achou) return achou.g;
        const g = daEpoca((typeof TRACKS !== 'undefined' && TRACKS[trkId]) || { id: trkId, type: 'mixed', circ: trkId }, e); Pista._cache.push({ k, g }); if(Pista._cache.length > 4) Pista._cache.shift(); return g;
      };
    }
    /* o genérico novo; se ele não achar forma, fica o antigo */
    if(typeof Pista.esquema === 'function' && typeof rngDe === 'function' && typeof seedOf === 'function'){
      const antigo = Pista.esquema;
      Pista.esquema = function(trk, motivo){ let g = null; try { g = generico(trk, motivo); } catch(e){ g = null; } return g || antigo.apply(this, arguments); };
    }
    for(const k of ['real', 'osm', 'mapa', 'aproximado']){
      const orig = Pista[k]; if(typeof orig !== 'function') continue;
      Pista[k] = function(trk, reg, ano){
        const id = (trk && trk.id) || '', c = k === 'real' ? reg : corrigido(id, reg), r = k === 'mapa' ? esquinas(c) : c, g = aChegada(semQuina(orig.call(this, trk, r, ano), /^(kr_|kt_|kb_)/.test(id)), r);
        if(g && r && r.pit){ g.ladoBox = r.pit === 'esq' ? 1 : -1; g.ladoReal = true; }
        if(g && RETAS[id]) endireita(g, RETAS[id]);
        if(g && LISAS[id]) g.lisas = LISAS[id];
        return g;
      };
    }
    /* dois circuitos mistos que estavam na lista como ovais: o traçado externo de Sakhir (2020) e Lausitz, onde a
       DTM corre no miolo. Como oval, ganhavam muro colado por fora, curva inclinada e os números de oval na simulação */
    if(typeof TRACKS !== 'undefined') for(const [id, tipo] of [['bh_out', 'fast'], ['dt_lau', 'mixed']]) if(TRACKS[id]) TRACKS[id].type = tipo;
    if(Array.isArray(Pista._cache)) Pista._cache.length = 0;
  }
  instalar();
  return { instalar, aChegada, generico, semQuina, epocaDe, chaveDe };
})();
