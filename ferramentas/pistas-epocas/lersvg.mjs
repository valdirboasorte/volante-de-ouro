/* copiado de ferramentas/pistas-svg.mjs */
/* ── 3. o SVG: transformações e dados de caminho ── */
const MI = [1, 0, 0, 1, 0, 0];
const mult = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
function lerTransform(s){
  let m = MI;
  if(!s) return m;
  for(const t of s.matchAll(/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g)){
    const a = (t[2].match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || []).map(Number);
    let n = MI;
    if(t[1] === 'matrix' && a.length >= 6) n = a.slice(0, 6);
    else if(t[1] === 'translate') n = [1, 0, 0, 1, a[0] || 0, a[1] || 0];
    else if(t[1] === 'scale') n = [a[0] == null ? 1 : a[0], 0, 0, a[1] == null ? (a[0] == null ? 1 : a[0]) : a[1], 0, 0];
    else if(t[1] === 'rotate'){
      const r = (a[0] || 0) * Math.PI / 180, c = Math.cos(r), s2 = Math.sin(r);
      n = [c, s2, -s2, c, 0, 0];
      if(a.length >= 3) n = mult(mult([1, 0, 0, 1, a[1], a[2]], n), [1, 0, 0, 1, -a[1], -a[2]]);
    }
    else if(t[1] === 'skewX') n = [1, 0, Math.tan((a[0] || 0) * Math.PI / 180), 1, 0, 0];
    else if(t[1] === 'skewY') n = [1, Math.tan((a[0] || 0) * Math.PI / 180), 0, 1, 0, 0];
    m = mult(m, n);
  }
  return m;
}
const NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;
/* arco por extremos → pontos (F.6.5 da especificação do SVG) */
function arco(x1, y1, rx, ry, fi, fa, fs, x2, y2){
  if(x1 === x2 && y1 === y2) return [];
  rx = Math.abs(rx); ry = Math.abs(ry);
  if(!rx || !ry) return [[x2, y2]];
  const p = fi * Math.PI / 180, c = Math.cos(p), s = Math.sin(p);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const x1p = c * dx + s * dy, y1p = -s * dx + c * dy;
  const lam = x1p * x1p / (rx * rx) + y1p * y1p / (ry * ry);
  if(lam > 1){ const q = Math.sqrt(lam); rx *= q; ry *= q; }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p, den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  let co = Math.sqrt(Math.max(0, num / den)); if(fa === fs) co = -co;
  const cxp = co * rx * y1p / ry, cyp = -co * ry * x1p / rx;
  const cx = c * cxp - s * cyp + (x1 + x2) / 2, cy = s * cxp + c * cyp + (y1 + y2) / 2;
  const ux = (x1p - cxp) / rx, uy = (y1p - cyp) / ry, vx = (-x1p - cxp) / rx, vy = (-y1p - cyp) / ry;
  const th1 = Math.atan2(uy, ux);
  let dth = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  if(!fs && dth > 0) dth -= 2 * Math.PI; else if(fs && dth < 0) dth += 2 * Math.PI;
  const N = Math.max(8, Math.ceil(Math.abs(dth) / (Math.PI * 2) * 40)), out = [];
  for(let k = 1; k <= N; k++){
    const a = th1 + dth * k / N, ca = Math.cos(a), sa = Math.sin(a);
    out.push([c * rx * ca - s * ry * sa + cx, s * rx * ca + c * ry * sa + cy]);
  }
  out[out.length - 1] = [x2, y2];
  return out;
}
const NC = 20;   /* pontos por segmento de curva */
function cubica(p0, p1, p2, p3){
  const o = [];
  for(let k = 1; k <= NC; k++){ const t = k / NC, u = 1 - t;
    o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); }
  return o;
}
function quadratica(p0, p1, p2){
  const o = [];
  for(let k = 1; k <= NC; k++){ const t = k / NC, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); }
  return o;
}
/* o atributo d inteiro → subcaminhos [{ pts, fechado }] (dividido em cada M/m) */
function lerCaminho(d){
  const subs = []; let cur = null;
  let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = '', ctrl = null, ult = '';   /* ctrl: ponto de controle anterior, para S e T */
  const n = d.length;
  const pular = () => { while(i < n && /[\s,]/.test(d[i])) i++; };
  const num = () => { pular(); NUM.lastIndex = i; const m = NUM.exec(d); if(!m) throw new Error('número esperado'); i = NUM.lastIndex; return parseFloat(m[0]); };
  const flag = () => { pular(); const c = d[i]; if(c === '0' || c === '1'){ i++; return +c; } throw new Error('flag esperada'); };
  const garante = () => { if(!cur){ cur = { pts: [[x, y]], fechado: false }; subs.push(cur); } };
  const ir = pts => { garante(); pts.forEach(p => cur.pts.push(p)); const u = pts[pts.length - 1]; if(u){ x = u[0]; y = u[1]; } };
  try {
    while(true){
      pular(); if(i >= n) break;
      if(/[A-Za-z]/.test(d[i])){ cmd = d[i++]; }
      else if(!cmd) break;
      else if(cmd === 'Z' || cmd === 'z') break;   /* número solto depois do Z: lixo */
      const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
      const ox = rel ? x : 0, oy = rel ? y : 0;
      if(C === 'Z'){ if(cur){ cur.fechado = true; } x = sx; y = sy; cur = null; ctrl = null; ult = 'Z'; continue; }
      if(C === 'M'){
        x = num() + ox; y = num() + oy; sx = x; sy = y; cur = { pts: [[x, y]], fechado: false }; subs.push(cur);
        cmd = rel ? 'l' : 'L'; ctrl = null; ult = 'M'; continue;
      }
      if(C === 'L'){ const a = num() + ox, b = num() + oy; ir([[a, b]]); ctrl = null; }
      else if(C === 'H'){ const a = num() + ox; ir([[a, y]]); ctrl = null; }
      else if(C === 'V'){ const b = num() + oy; ir([[x, b]]); ctrl = null; }
      else if(C === 'C'){
        const a = [num() + ox, num() + oy], b = [num() + ox, num() + oy], e = [num() + ox, num() + oy];
        garante(); const p0 = [x, y]; ir(cubica(p0, a, b, e)); ctrl = b; ult = 'C';
      }
      else if(C === 'S'){
        const b = [num() + ox, num() + oy], e = [num() + ox, num() + oy];
        garante(); const p0 = [x, y], a = (ctrl && ult === 'C') ? [2 * x - ctrl[0], 2 * y - ctrl[1]] : p0;
        ir(cubica(p0, a, b, e)); ctrl = b; ult = 'C';
      }
      else if(C === 'Q'){
        const a = [num() + ox, num() + oy], e = [num() + ox, num() + oy];
        garante(); const p0 = [x, y]; ir(quadratica(p0, a, e)); ctrl = a; ult = 'Q';
      }
      else if(C === 'T'){
        const e = [num() + ox, num() + oy];
        garante(); const p0 = [x, y], a = (ctrl && ult === 'Q') ? [2 * x - ctrl[0], 2 * y - ctrl[1]] : p0;
        ir(quadratica(p0, a, e)); ctrl = a; ult = 'Q';
      }
      else if(C === 'A'){
        const rx = num(), ry = num(), fi = num(), fa = flag(), fs = flag(), e = [num() + ox, num() + oy];
        garante(); ir(arco(x, y, rx, ry, fi, fa, fs, e[0], e[1])); ctrl = null; ult = 'A';
        x = e[0]; y = e[1];
      }
      else break;
      if(C === 'L' || C === 'H' || C === 'V') ult = C;
    }
  } catch(e){ /* dado truncado ou torto: fica com o que já leu */ }
  return subs;
}
const lerPontos = s => { const a = (String(s).match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || []).map(Number), p = []; for(let k = 0; k + 1 < a.length; k += 2) p.push([a[k], a[k + 1]]); return p; };
const SEM_DESENHO = new Set(['defs', 'clippath', 'mask', 'marker', 'pattern', 'symbol', 'metadata', 'style', 'script', 'title', 'desc', 'filter', 'lineargradient', 'radialgradient', 'foreignobject', 'text']);
/* o SVG inteiro → todos os subcaminhos, já transformados */
function lerSVG(svg){
  const limpo = svg.replace(/<!--[\s\S]*?-->/g, '').replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '').replace(/<\?[\s\S]*?\?>/g, '').replace(/<!DOCTYPE[^>[]*(?:\[[\s\S]*?\])?\s*>/gi, '');
  const subs = [];
  const pilha = [{ m: MI, pula: false, oculto: false, nome: '#raiz' }];
  let pulando = 0, ocultos = 0;
  const TAG = /<(\/?)([A-Za-z][\w:.-]*)((?:"[^"]*"|'[^']*'|[^'">])*?)(\/?)>/g;
  for(const t of limpo.matchAll(TAG)){
    const nome = t[2].toLowerCase().replace(/^svg:/, '');
    if(t[1]){   /* fechamento: desempilha até o que abriu */
      for(let k = pilha.length - 1; k > 0; k--) if(pilha[k].nome === nome){
        while(pilha.length > k){ const u = pilha.pop(); if(u.pula) pulando--; if(u.oculto) ocultos--; }
        break;
      }
      continue;
    }
    const at = {};
    for(const a of t[3].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) at[a[1].toLowerCase()] = a[2] != null ? a[2] : a[3];
    const estilo = at.style || '';
    const oculto = at.display === 'none' || /display\s*:\s*none/i.test(estilo) || at.visibility === 'hidden' || /visibility\s*:\s*hidden/i.test(estilo);
    const pai = pilha[pilha.length - 1];
    let m = mult(pai.m, lerTransform(at.transform));
    if(nome === 'svg' && pilha.length > 1 && (at.x || at.y)) m = mult(m, [1, 0, 0, 1, parseFloat(at.x) || 0, parseFloat(at.y) || 0]);
    if(!pulando && !ocultos && !oculto){
      let sub = null;
      if(nome === 'path' && at.d) sub = lerCaminho(at.d);
      else if(nome === 'polyline' && at.points) sub = [{ pts: lerPontos(at.points), fechado: false }];
      else if(nome === 'polygon' && at.points) sub = [{ pts: lerPontos(at.points), fechado: true }];
      if(sub) sub.forEach(s => { if(s.pts.length >= 2) subs.push({ pts: s.pts.map(p => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]]), fechado: s.fechado }); });
    }
    if(!t[4]){
      const pula = SEM_DESENHO.has(nome);
      pilha.push({ m, pula, oculto, nome });
      if(pula) pulando++;
      if(oculto) ocultos++;
    }
  }
  return subs;
}


export { lerSVG };
