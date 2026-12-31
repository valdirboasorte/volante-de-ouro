/* Corrida 3D: as câmeras. Atrás do carro, os olhos do piloto, as câmeras presas no carro como na
   transmissão da Fórmula 1, as de TV em volta da pista e o helicóptero. */
import * as THREE from 'three';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), ang = a => Math.atan2(Math.sin(a), Math.cos(a)), mod = (a, n) => ((a % n) + n) % n, sua = (dt, k) => 1 - Math.exp(-dt * k);
export const CAMERAS = [['tras', 'Atrás do carro'], ['longe', 'Atrás, mais longe'], ['piloto', 'Visão do piloto'], ['camt', 'Câmera T, em cima do carro'], ['bico', 'Câmera no bico'], ['lateral', 'Roda dianteira'], ['re', 'Olhando para trás'], ['tv', 'Câmeras de TV'], ['heli', 'Helicóptero'], ['livre', 'Livre: arraste para girar']];
/* câmeras que só a transmissão usa (não aparecem em menu nenhum) */
export const INTERNAS = ['box'];
const V = () => new THREE.Vector3(), A = V(), B = V(), C = V(), D = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), CIMA = new THREE.Vector3(0, 1, 0);

/* a altura mais alta da carroceria num trecho do carro (para prender a câmera sem atravessar nada) */
export function altoEm(m, x0, x1, z) { const p = m.corpo.attributes.position.array; let y = 0; for(let i = 0; i < p.length; i += 3) if(p[i] > x0 && p[i] < x1 && Math.abs(p[i + 2]) < z && p[i + 1] > y) y = p[i + 1]; return y; }

export class Cameras {
  constructor(motor, P, S){ this.M = motor; this.P = P; this.S = S; this.orb = { g: 2.45, a: .26, s: 0 }; this.tBox = 0; this.id = 'tras'; this.ok = false; this.ang = 0; this.pos = V(); this.alvo = V(); this.up = V().set(0, 1, 0); this.rec = 0; this.fov = 60; this.t = 0; this.cab = { x: 0, y: 0, z: 0, g: 0, p: 0 }; this.pts = new Map(); this.tv = null; this.vel = V(); this.ant = V(); this.balanco = 1; this.abrir = 0; this.zoom = 1; }
  usar(id){ if(id !== this.id){ this.id = id; this.ok = false; } }
  /* a mão gira a câmera livre: g em volta do carro, a para cima */
  girar(dg, da){ const o = this.orb; o.g = ang(o.g + dg); o.a = lim(o.a + da, .02, 1.45); }
  /* onde cada câmera fica presa neste modelo */
  pontos(m, est){
    const k = m.est; if(this.pts.has(k)) return this.pts.get(k); const b = m.caixa, F = b.max.x, T = b.min.x, W = Math.max(b.max.z, -b.min.z), o = m.olho, fr = m.rodas.find(r => r.f) || { x: F - 1, y: W - .2, r: .33 }, aberto = m.info && m.info.aberto != null ? m.info.aberto : !(m.vidro && o[1] < b.max.y - .06 && altoEm(m, o[0] - .1, o[0] + .1, .2) > o[1] + .16), topo = altoEm(m, o[0] - 1.1, o[0] - .25, .22), kart = F - T < 2.4; const lado = Math.abs(o[2]) > .1 ? Math.sign(o[2]) : 0;
    const R = { aberto, kart, F, T, W, comp: F - T };
    /* olha o tanto que falta para o volante e as luvas entrarem no quadro (cada carro tem o volante numa altura) */ const vp = m.volPos, xo = aberto ? .095 : .13, av = vp ? Math.atan2(o[1] + .02 - vp[1], Math.max(.1, vp[0] - o[0] - xo)) * 180 / Math.PI : 24, iv = -lim(av - (aberto ? 19.5 : 24), aberto ? 7.5 : 8, aberto ? 14.5 : 13);
    R.piloto = { p: [o[0] + xo, o[1] + (aberto ? .024 : .03), o[2]], inc: iv, fov: aberto ? 63 : iv < -7 ? 62 : 60 };
    R.camt = aberto ? { p: [o[0] - (kart ? .7 : .40), Math.max(topo, o[1] + .14) + (kart ? .55 : .17), 0], inc: kart ? -14 : -9.5, fov: 56 } : { p: [o[0] + .42, b.max.y + .16, 0], inc: -6.5, fov: 58 };
    const xb = aberto ? Math.min(F - .75, fr.x + .15) : o[0] + (o[0] + 1.55 < F - .5 ? 1.15 : .8); R.bico = { p: [xb, altoEm(m, xb - .25, xb + .5, .16) + (aberto ? .15 : .13), 0], inc: aberto ? -2.5 : -4, fov: 62 };
    const yl = lado || 1, xl = aberto ? o[0] - .35 : fr.x - 1.25; R.lateral = aberto ? { p: [xl + .10, Math.max(.70, altoEm(m, xl - .1, xl + .3, W) * .80), -W * .97], inc: -8, giro: 6, fov: 58 } : { p: [xl, .52, -(W + .34)], inc: -3, giro: -3, fov: 58 };
    R.re = { p: [aberto ? o[0] - (kart ? .5 : .75) : T + 1.1, Math.max(altoEm(m, o[0] - 1.1, o[0] - .3, .3), aberto ? topo : b.max.y - .1) + .24, 0], inc: -7, fov: 60 };
    this.pts.set(k, R); return R;
  }
  /* torres de TV: uma a cada trecho, em cima da barreira, no ponto de onde se enxerga mais pista (prédio e arquibancada tapam) */
  torres(){
    if(this.tv) return this.tv; const T = this.M.T, P = this.P, N = T.N, L = P.L, l = this.tv = [], ce = this.M.cenario, ch = this.M.chao; const passo = lim(L / 26, 150, 230), n = Math.max(4, Math.round(L / passo)), rua = P.tipo === 'street', PERTO = [-40, -20, 0, 20, 40, 60, 80, 105, 130], arcos = ce && ce.arcosS || [];
    const livre = (a, x, y, z) => this.limpo(a, x, y, z);
    for(let q = 0; q < n; q++){ const s = (q + .5) * L / n, i = Math.floor(s / T.ds) % N; let k = 0; for(let j = -30; j < 60; j++) k += T.k[mod(i + j, N)]; const lado = P.oval ? Math.sign(P.dentro || 1) : Math.abs(k) > .12 ? -Math.sign(k) : (q % 2 ? 1 : -1); let ok = null, nota = -1;
      for(const l2 of [lado, -lado]) for(const ds of [0, 16, -16, 32, -32, 48, -48, 64]){
        const s2 = mod(s + ds, L), j = mod(Math.floor(s2 / T.ds), N), bo = ch.borda(j, l2), d = P.meia + bo + (rua || P.oval ? .75 : P.kart ? 1.9 : 3.0), h = this.altoTorre(bo); const p = T.mundo(s2, l2 * d); const tt = this.noTunel(s2, l2); if(tt){ const c = tt, ve = PERTO.map(a => { const g = T.mundo(mod(s2 - a, L), 0); return livre(c, g.x, g.y + .6, g.z) ? 1 : 0; }); let v = 0; ve.forEach((x, w) => { if(x) v += w < 1 || w > 6 ? .6 : 1; }); v += (l2 === lado ? .6 : 0) - Math.abs(ds) * .006; if(v > nota){ nota = v; ok = { s: s2, p: c, ve }; } continue; } if(ce && ce.tapa(p.x, -p.z, p.y + 3) || this.M.copaEm(p.x, -p.z, p.y + h)) continue; if(this.M.agua && this.M.agua.em(p.x, -p.z)) continue; const u = T.perto(p.x, -p.z, 60); if(u && Math.abs(u.d) < P.meia + 1) continue;
        const ar = arcos.map(a => mod(a - s2 + L / 2, L) - L / 2); if(ar.some(a => Math.abs(a) < 11)) continue; const c = V().set(p.x, Math.max(p.y, ch.piso(p.x, -p.z)) + h, p.z), ve = PERTO.map(a => { if(ar.some(z => z * -a > 0 && Math.abs(z) < Math.abs(a) + 6)) return false; const g = T.mundo(mod(s2 - a, L), 0); return livre(c, g.x, g.y + .6, g.z) ? this.grade ? 2 : 1 : 0; }); let v = 0; ve.forEach((x, w) => { if(x) v += (w < 1 || w > 6 ? .6 : 1) * (x === 2 ? .6 : 1); }); v += (l2 === lado ? .6 : 0) - Math.abs(ds) * .006; if(v > nota){ nota = v; ok = { s: s2, p: c, ve }; } }
      if(!ok){ const p = T.mundo(s, lado * (P.meia + Math.min(2.6, ch.borda(i, lado)) + .4)); ok = { s, p: V().set(p.x, Math.max(p.y, ch.piso(p.x, -p.z)) + 7.4, p.z), ve: PERTO.map(() => true) }; } l.push(ok); }
    l.sort((a, b) => a.s - b.s);
    /* nenhum trecho sem câmera: onde nenhuma torre enxerga, entra mais uma (se preciso, num mastro mais alto) */
    const PS = 12, np = Math.round(L / PS), gs = []; for(let q = 0; q < np; q++){ const g = T.mundo(q * L / np, 0); gs.push({ s: q * L / np, x: g.x, y: g.y + .6, z: g.z, ok: false }); }
    const da = (t, g) => mod(t.s - g.s + L / 2, L) - L / 2, cobre = (t, g) => { const d = da(t, g); return d > -58 && d < 150 && !this.arcoEntre(t, d) && this.limpo(t.p, g.x, g.y, g.z); };
    for(const g of gs) g.ok = l.some(t => cobre(t, g));
    for(let vez = 0; vez < 3; vez++){ const vaos = []; let ini = gs.findIndex(g => g.ok); if(ini < 0) ini = 0; let v = null; for(let q = 0; q <= np; q++){ const g = gs[(ini + q) % np]; if(q < np && !g.ok){ (v = v || []).push(g); } else if(v){ if(v.length > 1) vaos.push(v); v = null; } } if(!vaos.length) break; let pos = 0;
      for(const v of vaos){ const meio = v[Math.floor(v.length / 2)].s; let bom = null, nt = Math.max(1, v.length * .3); for(const alto of [0, 3.2, 7]) for(const l2 of [1, -1]) for(const ds of [0, 24, -24, 48, 72, -44, 96]){ const t = this.torreEm(mod(meio + ds, L), l2, alto); if(!t) continue; let n = 0; for(const g of v) if(cobre(t, g)) n++; n -= alto * .06; if(n > nt){ nt = n; bom = t; } } if(bom){ l.push(bom); pos++; for(const g of gs) if(!g.ok && cobre(bom, g)) g.ok = true; } } if(!pos) break; }
    this.semVista = gs.filter(g => !g.ok).length / np;
    /* as câmeras baixas, rente à mureta: o carro cresce no quadro e passa de lado. Só onde a vista é limpa, sem alambrado na frente */
    if(!P.kart) for(let q = 0, nb = Math.max(3, Math.round(n * .8)); q < nb; q++){
      const s = (q + .15) * L / nb, i = mod(Math.floor(s / T.ds), N); let k = 0; for(let j = -20; j < 40; j++) k += T.k[mod(i + j, N)]; const lado = Math.abs(k) > .1 ? -Math.sign(k) : (q % 2 ? 1 : -1); let bom = null, nota = 5.5;
      for(const l2 of [lado, -lado]) for(const ds of [0, 22, -22, 44]){ const s2 = mod(s + ds, L), bo = ch.borda(mod(Math.floor(s2 / T.ds), N), l2), t = bo < 26 && this.torreEm(s2, l2, (rua ? 2.5 : 2.1) - this.altoTorre(bo)); if(!t) continue; let v = l2 === lado ? .5 : 0; for(const a of PERTO){ const g = T.mundo(mod(s2 - a, L), 0); if(!this.arcoEntre(t, a) && this.limpo(t.p, g.x, g.y + .6, g.z) && !this.grade) v++; } if(v > nota){ nota = v; bom = t; } }
      if(bom){ bom.baixa = true; l.push(bom); }
    }
    l.sort((a, b) => a.s - b.s); return l;
  }
  /* (no kart a torre é alta: o carro tem 60 cm e some atrás de qualquer pneu) */
  altoTorre(bo){ const P = this.P; return P.tipo === 'street' ? 6.4 : P.oval ? 8.2 : P.kart ? 7 : Math.max(6.2, 4.4 + Math.min(4, bo * .22)); }
  /* uma torre no ponto s, do lado l2 (nulo: ali tem prédio, árvore, água, pista ou pórtico) */
  torreEm(s, l2, mais = 0){
    const T = this.M.T, P = this.P, N = T.N, L = P.L, ce = this.M.cenario, ch = this.M.chao, rua = P.tipo === 'street', j = mod(Math.floor(s / T.ds), N), bo = ch.borda(j, l2), d = P.meia + bo + (rua || P.oval ? .75 : P.kart ? 1.9 : 3.0), h = this.altoTorre(bo) + mais, p = T.mundo(s, l2 * d), tt = this.noTunel(s, l2); if(tt) return { s, p: tt };
    if(ce && ce.tapa(p.x, -p.z, p.y + 3) || this.M.copaEm(p.x, -p.z, p.y + h) || this.M.agua && this.M.agua.em(p.x, -p.z)) return null; const u = T.perto(p.x, -p.z, 60); if(u && Math.abs(u.d) < P.meia + 1) return null; if((ce && ce.arcosS || []).some(a => Math.abs(mod(a - s + L / 2, L) - L / 2) < 11)) return null;
    return { s, p: V().set(p.x, Math.max(p.y, ch.piso(p.x, -p.z)) + h, p.z) };
  }
  /* a câmera presa no alto da parede do túnel (nulo: ali não é túnel) */
  noTunel(s, l){ const T = this.M.T; if(!T.tun.length) return null; const j = mod(Math.floor(s / T.ds), T.N), t = T.tunel(j); if(!t) return null; const p = T.mundo(s, l * (this.P.meia + this.M.chao.borda(j, l) - .3)); return V().set(p.x, p.y + t.t.alt - 1.25, p.z); }
  /* a câmera está dentro de um túnel? (lá não chove) */
  coberta(){ const c = this.M.cam.position, t = this.M.T.tun && this.M.T.tun.length ? this.teto(c.x, -c.z) : null; return t != null && c.y < t; }
  /* a altura do teto em cima deste ponto (nulo: céu aberto) */
  teto(x, y){ const T = this.M.T, q = T.perto(x, y, 40), t = q && T.tunel(q.i); if(!t) return null; const l = Math.sign(q.d) || 1; return Math.abs(q.d) < this.P.meia + this.M.chao.borda(q.i, l) + .6 + T.varanda(q.i, l) ? T.z[q.i] + t.t.alt : null; }
  /* nada entre a câmera e o ponto? (prédio, arquibancada, copa de árvore e morro) */
  limpo(a, x, y, z){
    const M = this.M, ce = M.cenario, ch = M.chao, dx = x - a.x, dz = z - a.z, D = Math.hypot(dx, dz), m = Math.max(2, Math.round(D / 3.5)); this.grade = false; const tu = M.T.tun.length, den = tu ? this.teto(x, -z) : null, dentro = den != null && y < den; if(ce && ce.cruza(a.x, a.y, a.z, x, y, z)) return false;
    for(let k = 1; k < m; k++){ const t = k / m, h = a.y + (y - a.y) * t, X = a.x + dx * t, Y = -(a.z + dz * t); if(tu){ const te = this.teto(X, Y); if(te != null && h > te && (dentro || M.T.chao(X, Y) > h)) return false; } if(M.copaEm(X, Y, h)) return false; if(k % 3 === 1 && k < m - 2 && ch.piso(X, Y) > h) return false; }
    /* muro, guard-rail e pneus: do carro para a câmera, só enquanto a linha passa baixa */
    if(ce && ce.mAlt){ const T = M.T, n = Math.min(60, Math.floor(D / 1.4)); let den = null; for(let k = 1; k < n; k++){ const t = k * 1.4 / D, h = y + (a.y - y) * t, X = x - dx * t, Y = -(z - dz * t), q = T.perto(X, Y, 40), l = q ? q.d > 0 ? 1 : 0 : 0, dn = !!q && Math.abs(q.d) < ce.muro[l][q.i]; if(!q){ if(h - y > 7) break; den = false; continue; } if(den !== null && dn !== den){ const f = h - ch.piso(X, Y); if(f < ce.mAlt[l][q.i] + .38 && ce.mAlt[l][q.i]) return false; if(f < ce.mTela[l][q.i]) this.grade = true; } den = dn; if(h - T.z[q.i] > 6.6) break; } }
    return true;
  }
  /* tem pórtico ou passarela entre a torre e o carro que está a d metros dela? */
  arcoEntre(t, d){ const L = this.P.L, a = this.M.cenario && this.M.cenario.arcosS; if(a) for(const s of a){ const z = mod(s - t.s + L / 2, L) - L / 2; if(z * -d > 0 && Math.abs(z) < Math.abs(d) + 6) return true; } return false; }
  /* da torre t dá para ver o carro agora? d: metros que faltam para ele chegar nela (negativo: já passou). Mede de novo a cada 6 m ou 0,15 s */
  avista(t, d, c, e){
    if(d < -110 || d > 270) return false; if(t.quem === c && Math.abs(this.t - t.em) < .15 && Math.abs(e.x - t.ex) + Math.abs(e.y - t.ey) < 6) return t.vi;
    t.quem = c; t.em = this.t; t.ex = e.x; t.ey = e.y; t.vi = !this.arcoEntre(t, d) && this.limpo(t.p, B.x, B.y, B.z); t.gr = this.grade; return t.vi;
  }
  /* qual torre filma o carro agora. Devolve falso quando nenhuma enxerga: aí quem cobre é o helicóptero */
  porTorre(dt, c, e){
    const l = this.torres(), L = this.P.L, novo = !this.ok || this.ultC !== c, falta = t => mod(t.s - e.s + L / 2, L) - L / 2; B.setFromMatrixPosition(e.m4); B.y += .6; let m = null, n = 1e9;
    /* a torre no ar fica até o carro passar por ela; a próxima é uma mais à frente, que o pega vindo. Assim cada plano dura alguns segundos */
    const quer = lim((e.v || 0) * 2.7, 24, 185);
    for(const t of l){ const d = falta(t), no = t === this.torre && !novo; if(d < -110 || d > 270 || !this.avista(t, d, c, e)) continue; const custo = no ? (d > -64 ? -400 : (-64 - d) * 5) : Math.abs(d - (t.baixa ? Math.min(quer, 105) : quer)) + (d < -20 ? 90 : 0) + (t.gr ? 45 : 0) + (t.baixa ? (this.rod % 3 === 1 ? -40 : 45) : 0); if(custo < n){ n = custo; m = t; } }
    if(novo){ this.noAr = 0; this.cego = 0; } const at = !novo && !this.noAr ? this.torre : null;
    /* a torre de agora perdeu o carro só por um instante (um tronco, um poste): segura mais um pouco */
    if(at && at !== m && !at.vi && falta(at) > -110 && (this.cego += dt) < .3) return true; this.cego = 0;
    if(this.noAr){ this.noAr = Math.max(.001, this.noAr - dt); if(!m || this.noAr > .001) return false; this.noAr = 0; }
    if(!m){ this.noAr = 2.2; this.torre = null; return false; } if(m !== this.torre){ this.mudouTorre = true; this.torre = m; this.rod = (this.rod || 0) + 1; this.noPlano = 0; } return true;
  }
  /* quem está brigando com este carro agora (o mais perto, na pista, a menos de 30 m) */
  rival(c, e){ const L = this.P.L; let m = null, n = 30; for(const o of this.S.carros){ if(o === c || o.recolhido || o.naPit || o.box || o.estado === 'fora') continue; const d = Math.abs(mod(o.s - e.s + L / 2, L) - L / 2); if(d < n){ n = d; m = o; } } return m; }
  /* c: carro da sessão; k: carro 3D; e: { x, y, psi, m4, v, ax, ay, delta, s }; atras: olhar para trás */
  andar(dt, c, k, e, atras){
    const cam = this.M.cam, T = this.M.T; let id = atras ? (this.id === 'tv' || this.id === 'heli' ? this.id : 're') : this.id; const R = this.pontos(k.m, c); this.t += dt; if(id === 'tv' && !this.porTorre(dt, c, e)) id = 'heli'; else if(id === 'heli' && T.tun.length && T.tunel(mod(Math.round(e.s / T.ds), T.N)) && this.porTorre(dt, c, e)) id = 'tv'; const corte = !this.ok || this.ultId !== id || this.ultC !== c; this.ultId = id; this.ultC = c; this.ok = true; const v = e.v, vf = lim(v / 85, 0, 1.1); cam.up.set(0, 1, 0); let foco = null, mov = .42, preso = false; const tr = this.t;
    const tremor = (a, f) => (Math.sin(tr * f) * .5 + Math.sin(tr * f * 1.73 + 1.1) * .3 + Math.sin(tr * f * 2.61 + 2.7) * .2) * a; const chao = e.fora ? 2.4 : 1;
    if(id === 'tras' || id === 'longe'){
      const L = id === 'longe'; const dist = R.comp * .5 + (R.kart ? 2.1 : L ? 6.4 : 3.55), alt = R.kart ? 1.25 : L ? 2.75 : 1.72; const dir = v > 4 ? e.psi + lim(ang(Math.atan2(e.vy, e.vx) - e.psi), -.5, .5) * .55 : e.psi; if(corte){ this.ang = dir; this.rec = 0; this.fov = 60; this.inc = 0; } this.ang += ang(dir - this.ang) * sua(dt, 7.5); this.rec += (lim(e.ax * .035, -.75, .55) - this.rec) * sua(dt, 4);
      A.setFromMatrixColumn(e.m4, 0); this.inc = corte ? A.y : this.inc + (A.y - this.inc) * sua(dt, 5); const zz = 1 / this.zoom, d = dist * (R.kart ? zz : .35 + .65 * zz) + this.rec + vf * .35, ca = Math.cos(this.ang), sa = Math.sin(this.ang); B.setFromMatrixPosition(e.m4); C.set(B.x - ca * d, B.y + alt * (.55 + .45 * zz) - this.inc * d, B.z + sa * d); const pt = T.pontes.length && T.pontes.some(o => Math.hypot(C.x - o.x, -C.z - o.y) < 90), q = pt ? T.pertoEm(C.x, -C.z, c.i * T.F, 40) : T.perto(C.x, -C.z, 40); if(q){ const l = Math.sign(q.d) || 1, m = this.P.meia + this.M.chao.borda(q.i, l) - .45; if(Math.abs(q.d) > m){ const f = l * (m - Math.abs(q.d)), h = T.hd[q.i]; C.x -= Math.sin(h) * f; C.z -= Math.cos(h) * f; } const y = pt ? T.altura(q.i * T.ds, q.d) : this.M.chao.piso(C.x, -C.z); C.y = Math.max(C.y, y + .55); }
      C.y += tremor(.006 * vf * chao * this.balanco, 47); C.x += tremor(.005 * vf * chao * this.balanco, 39); D.set(B.x + ca * (3.4 + vf * 3), B.y + (R.kart ? .5 : .86) + this.inc * (3.4 + vf * 3), B.z - sa * (3.4 + vf * 3)); cam.position.copy(C); cam.lookAt(D); this.fov += ((L ? 52 : 55) + vf * 15 - this.fov) * (corte ? 1 : sua(dt, 3)); cam.near = .25; foco = B; mov = .46;
    } else if(id === 'tv'){
      const m = this.torre, muda = corte || this.mudouTorre; this.mudouTorre = false; B.setFromMatrixPosition(e.m4); B.y += .55; A.set(Math.cos(e.psi), 0, -Math.sin(e.psi));
      /* o plano muda de torre para torre: fechado, médio, aberto. Começa um pouco mais largo e o operador fecha */
      this.noPlano = (this.noPlano || 0) + dt; const plano = [1, 1.32, .94, 1.62][(this.rod || 0) % 4] * (1 + .24 * Math.exp(-this.noPlano * .9)) * (c.fogo ? 2 : c.estado === 'fora' ? 1.35 : 1);
      /* a briga cabe no quadro: o rival entra, e a mira fica entre os dois, mais perto do carro em foco */
      const O = this.viz || (this.viz = { k: 0, p: V() }), o = this.rival(c, e); if(o){ C.set(o.x - e.x, 0, -(o.y - e.y)); if(muda || O.k < .02) O.p.copy(C); else O.p.lerp(C, sua(dt, 6)); } O.k += ((o ? 1 : 0) - O.k) * (muda ? 1 : sua(dt, 1.6));
      D.copy(m.p).sub(B); D.y = 0; const dh = Math.max(4, D.length()), lado = Math.abs(D.x * A.z - D.z * A.x) / dh; /* 1: passa de lado; 0: vem de frente */ const lx = Math.abs(O.p.x * D.z - O.p.z * D.x) / dh * O.k;
      D.copy(B).addScaledVector(A, .6 + lim(v * .022, 0, 1.7) * lado).addScaledVector(O.p, .40 * O.k); if(c.fogo) D.y += 1.6; if(muda){ this.alvo.copy(D); } else { this.alvo.addScaledVector(A, v * dt); this.alvo.lerp(D, sua(dt, 5)); }
      cam.position.copy(m.p); const dist = m.p.distanceTo(this.alvo), f = lim(2 * Math.atan((R.comp * 1.55 * plano + dist * .028 + lx * 1.12 / Math.max(1, cam.aspect)) / dist / 2) * 57.3 / this.zoom, 4.2, 52); this.fov = muda ? f : this.fov + (f - this.fov) * sua(dt, 2.8); D.copy(this.alvo); D.x += tremor(dist * .0011, 2.1); D.y += tremor(dist * .0009, 2.7); cam.lookAt(D); cam.near = .6; cam.up.set(0, 1, 0); foco = B; mov = .5; this.dof = [dist, 5 + 90 / Math.max(20, this.fov * 3), 5]; if(muda) this.cortou = true;
    } else if(id === 'heli'){
      B.setFromMatrixPosition(e.m4); const nb = !!(c.box && this.P.box), gi = nb && this.P.box.lado > 0 ? -2.2 : nb ? 2.2 : 2.55, rua = this.P.tipo === 'street', zh = 1 / this.zoom, d = (rua ? 25 : 46) * zh, H = (rua ? 58 : 34) * zh, adiante = (rua ? 5 + v * .08 : 5.5 + v * .12) * Math.min(1, Math.pow(zh, 1.6)); /* (nos boxes, do lado da pista: o prédio não tapa o carro) */
      A.set(Math.cos(e.psi), 0, -Math.sin(e.psi)); if(corte) this.alvo.copy(B).addScaledVector(A, adiante); this.alvo.addScaledVector(A, v * dt * .96); this.alvo.lerp(D.copy(B).addScaledVector(A, adiante), sua(dt, 1.6));
      /* prédio, arquibancada ou árvore na frente: ele muda de lado e sobe. Vale o carro agora e onde ele estará em um segundo */
      const f = T.mundo(mod(e.s + Math.max(6, v), this.P.L), 0), ve = (g, h) => { const X = Math.cos(e.psi + g) * d, Z = -Math.sin(e.psi + g) * d; C.set(this.alvo.x + X, this.alvo.y + H * h, this.alvo.z + Z); if(!this.limpo(C, B.x, B.y + 1, B.z)) return 0; if(nb || c.box) return 2; C.x += f.x - B.x; C.y += f.y - B.y; C.z += f.z - B.z; return this.limpo(C, f.x, f.y + 1, f.z) ? 2 : 1; };
      const acha = () => { let r = null; for(const h of [1, 1.35, 1.75, 2.2]) for(const g of nb ? [gi, gi * .8, gi * 1.25, gi * .5] : [gi, -gi, 3.14, 1.9, -1.9, 1.25, -1.25, .6, -.6]){ const q = ve(g, h); if(q === 2) return [g, h]; if(q && !r) r = [g, h]; } return r; };
      if(corte){ const r = acha() || [gi, 2.2]; this.hg = r[0]; this.hh = this.he = r[1]; this.ha = e.psi + this.hg; this.hq = this.hc = 0; } else if((this.hq += dt) > .18){ const w = ang(this.ha - e.psi), q = ve(w, this.he); this.hc = q ? 0 : this.hc + this.hq; this.hq = 0; if(q < 2){ const r = acha(); if(r){ this.hg = r[0]; this.hh = r[1]; if(this.hc > .8){ this.ha = e.psi + this.hg; this.he = this.hh; this.hc = 0; this.cortou = true; } } } else if(this.hh > 1 && ve(w, this.he * .82) === 2) this.hh = Math.max(1, this.he * .82); }
      this.ha += ang(e.psi + this.hg - this.ha) * sua(dt, nb ? 1.3 : Math.abs(ang(e.psi + this.hg - this.ha)) > .9 ? .8 : .35); this.he += (this.hh - this.he) * sua(dt, 1.1);
      cam.position.set(this.alvo.x + Math.cos(this.ha) * d + tremor(.25, .9), this.alvo.y + H * this.he + tremor(.2, .7), this.alvo.z - Math.sin(this.ha) * d); cam.lookAt(this.alvo); this.fov = 30; cam.near = 1; foco = B; mov = .5;
    } else if(id === 'livre'){
      /* em volta do carro, no ângulo e na distância que a mão escolheu (girar) */
      const o = this.orb, s2 = Math.min(1, .35 + v / 20); B.setFromMatrixPosition(e.m4); B.y += R.kart ? .4 : .7; if(corte) o.s = e.psi; o.s += ang(e.psi - o.s) * sua(dt, 2.4 * s2);
      const d = (R.comp * 1.7 + 1.4) / Math.pow(this.zoom, 2), a = o.s + o.g, h = Math.cos(o.a) * d; C.set(B.x + Math.cos(a) * h, B.y + Math.sin(o.a) * d, B.z - Math.sin(a) * h); C.y = Math.max(C.y, this.M.chao.piso(C.x, -C.z) + .4);
      cam.position.copy(C); cam.lookAt(B); this.fov = 46; cam.near = .2; foco = B; mov = .46;
    } else if(id === 'box'){
      /* a parada: baixa, do lado da pista, de frente para o carro e a equipe, andando devagar em volta */
      const l = -(Math.sign(this.P.box && this.P.box.lado) || 1), t = corte ? (this.tBox = 0) : (this.tBox += dt), f = R.comp * .5 + 3.6 - Math.min(2.4, t * .5), g = 3.5; B.setFromMatrixPosition(e.m4); const ca = Math.cos(e.psi), sa = Math.sin(e.psi);
      C.set(B.x + ca * f - sa * l * g, B.y + 1.75, B.z - sa * f - ca * l * g); cam.position.copy(C); D.set(B.x + ca * .2, B.y + .55, B.z - sa * .2); cam.lookAt(D); this.fov = 58; cam.near = .2; foco = B; mov = .4;
    } else {
      /* presas no carro: seguem a carroceria, com a cabeça (ou o suporte) reagindo à força */
      preso = true; const r = R[id] || R.piloto, h = this.cab; if(corte){ h.x = h.y = h.z = h.g = h.p = 0; } const cabeca = id === 'piloto', f = cabeca ? 1 : .25, kk = sua(dt, 9); h.x += (lim(-e.ax * .0011, -.045, .03) * f - h.x) * kk; h.z += (lim(e.ay * .0011, -.045, .045) * f - h.z) * kk; h.p += (lim(-e.ax * .0009, -.03, .035) * f - h.p) * kk;
      let g = 0; if(cabeca && v > 5 && !e.fora){ const P = this.P, al = Math.round(lim(v * .75, 9, 60) / P.ds), i = (c.i + al) % P.n, L = P.linha; g = lim(ang(Math.atan2(L.y[i] - e.y, L.x[i] - e.x) - e.psi) * .38, -.24, .24); } h.g += (g - h.g) * sua(dt, 3.2); const am = this.balanco * chao; A.set(r.p[0] + h.x, r.p[1] + tremor((.0016 + (cabeca ? .0012 : .001)) * vf * am, 71), r.p[2] + h.z); M.copy(e.m4).multiply(k.corpoG.matrix.compose(k.corpoG.position, k.corpoG.quaternion, k.corpoG.scale)); A.applyMatrix4(M); cam.position.copy(A);
      const dir = id === 're' ? Math.PI : 0, a = dir + h.g + (r.giro || 0) * Math.PI / 180, i = r.inc * Math.PI / 180 + h.p + tremor(.0014 * vf * am, 53); B.set(Math.cos(a) * Math.cos(i), Math.sin(i), -Math.sin(a) * Math.cos(i)).transformDirection(M); D.copy(cam.position).add(B); cam.up.setFromMatrixColumn(M, 1).lerp(CIMA, cabeca ? .35 : 0).normalize(); cam.lookAt(D); cam.up.set(0, 1, 0); this.fov = lim((r.fov + vf * (cabeca ? 7 : 4)) / Math.pow(this.zoom, .7) + this.abrir, 28, 98); cam.near = id === 'piloto' ? .07 : .10; foco = C.setFromMatrixPosition(e.m4); mov = .34;
    }
    cam.fov = this.fov * (cam.aspect < 1.2 ? lim(1.55 - cam.aspect * .4, 1, 1.45) : 1); if(corte) this.cortou = true; const ct = this.cortou; this.cortou = false; if(!ct && dt > 0) this.vel.copy(cam.position).sub(this.ant).divideScalar(dt); else this.vel.set(0, 0, 0); this.ant.copy(cam.position);
    return { corte: ct, foco: foco.clone(), movimento: mov, dof: id === 'tv' ? this.dof : null, preso, id, R };
  }
}
