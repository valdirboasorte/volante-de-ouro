/* Corrida 3D: o motor. Junta céu, chão, cenário e carros e desenha cada quadro. */
import * as THREE from 'three';
import { G, movimentos } from './luz.js';
import { Ceu } from './ceu.js';
import { Sombra } from './sombra.js';
import { Pos } from './pos.js';
import { pilha } from './texturas.js';
import { Terreno, rnd, hashTxt } from './terreno.js';
import { Chao, materialChao, camadasDoChao } from './pista.js';
import { Arvores } from './arvores.js';
import { ambienteDe } from './ambientes.js';
import { CHAO } from './chao-dados.js';
import { ARVORES } from './arvores-dados.js';
import { Espelho } from './espelho.js';
import { Cenario } from './cenario/montar.js';
import { Agua } from './agua.js';
import { abrirLugar } from './lugar.js';

/* tex: a cor do chão; rel: o relevo fino dele (metade já basta: quase não se nota, e poupa 50 MB) */
export const QUALI = {
  ultra: { escala: 1, cubo: 256, sombra: 4096, ao: true, feixe: true, tex: 1024, rel: 1024, arv: 1, dens: 1, dpr: 1.5 },
  alta:  { escala: .8, cubo: 256, sombra: 4096, ao: true, feixe: true, tex: 1024, rel: 512, arv: .6, dens: 1, dpr: 1 },
  media: { escala: .67, cubo: 128, cadaCubo: 2, sombra: 2048, ao: true, feixe: false, tex: 512, rel: 512, arv: .5, dens: .7, dpr: 1 },
  baixa: { escala: .6, cubo: 0, sombra: 1024, ao: false, feixe: false, tex: 512, rel: 256, arv: .5, dens: .4, dpr: 1 }
};
/* cada lugar fica com as espécies que mais aparecem nele: menos imagens para baixar e guardar na placa */
function poucas(esp, arv, max){
  const l = []; for(const [, k] of esp){ const pt = ESP[k].reduce((a, b) => a + b.p, 0); for(const e of ESP[k]) l.push([arv[k] * e.p / pt, e.t]); } const soma = {}; for(const [p, t] of l) soma[t] = (soma[t] || 0) + p; const fica = new Set(Object.keys(soma).sort((a, b) => soma[b] - soma[a]).slice(0, max));
  const o = {}; for(const [, k] of esp){ const g = ESP[k].filter(e => fica.has(e.t)); o[k] = g.length ? g : [ESP[k][0]].map(e => fica.has(e.t) ? e : Object.assign({}, e, { t: [...fica][0] })); } return o;
}
const halton = (i, b) => { let f = 1, r = 0; while(i > 0){ f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export class Motor {
  constructor(canvas, op = {}){
    this.cv = canvas; this.pasta = op.pasta || 'assets/corrida3d/'; this.q = Object.assign({}, QUALI[op.qualidade] || QUALI.alta); this.nomeQ = op.qualidade || 'alta';
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.guardar });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.info.autoReset = false; r.shadowMap.enabled = false; r.debug.checkShaderErrors = !!op.conferir;
    this.cena = new THREE.Scene(); this.cena.matrixWorldAutoUpdate = true; this.cam = new THREE.PerspectiveCamera(60, 16 / 9, .3, 14000); this.n = 0; this.tempo = 0;
    this.ceu = new Ceu(r, this.pasta); this.cena.add(this.ceu.malha); this.sombra = new Sombra(r, this.q.sombra); this.pos = new Pos(r); this.vp = new THREE.Matrix4(); this.jit = new THREE.Vector2(); this.frente = new THREE.Vector3(); this.redimensionar();
  }
  redimensionar(){
    const c = this.cv, w = Math.max(16, c.clientWidth || c.width), h = Math.max(16, c.clientHeight || c.height), tela = window.devicePixelRatio || 1; /* tela pequena e muito densa (celular): um pouco mais de definição, com um teto de pontos */ const dpr = tela >= 1.75 && w * h < 6e5 ? Math.min(tela, Math.max(this.q.dpr, Math.sqrt(8.8e5 / (w * h)))) : Math.min(this.q.dpr, tela); const ws = Math.round(w * dpr), hs = Math.round(h * dpr), we = Math.round(ws * this.q.escala), he = Math.round(hs * this.q.escala);
    if(ws === this.ws && hs === this.hs && we === this.we) return; this.ws = ws; this.hs = hs; this.we = we; this.he = he; this.r.setPixelRatio(1); this.r.setSize(ws, hs, false);
    if(this.rt){ this.rt.depthTexture.dispose(); this.rt.dispose(); } this.rt = new THREE.WebGLRenderTarget(we, he, { count: 2, type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthTexture: new THREE.DepthTexture(we, he, THREE.UnsignedIntType) });
    this.rt.textures[1].minFilter = this.rt.textures[1].magFilter = THREE.NearestFilter; this.pos.tamanho(we, he, ws, hs, this.q); this.cam.aspect = ws / hs; this.corte = true;
  }
  /* a pista e tudo em volta */
  async abrir(P, op = {}){
    const lug = this.lugar = op.lugar === false ? null : await abrirLugar(this.pasta, P), tema = this.tema = Object.assign({}, C2D.Temas.de(P), lug && lug.c.tema); this.P = P; this.op = op; const prog = op.progresso || (() => {});
    const amb = this.amb = ambienteDe(P, tema, op); G.uNoite.value = amb.noite || 0; G.uMolhado.value = op.molhado || 0; prog(.05, 'ceu'); await this.ceu.usar(amb);
    const ca = camadasDoChao(P, tema), url = (l, e) => ca.lista.map(i => this.pasta + 'tex/' + l + String(i).padStart(2, '0') + e), tc = pilha(this.r, url('c', '.webp'), this.q.tex, { srgb: true }), tn = pilha(this.r, url('n', '.avif'), this.q.rel); await Promise.all([tc.pronto, tn.pronto]); prog(.3, 'chao');
    if(lug) lug.epoca(op.ano || P.ano || 2024); const T = this.T = new Terreno(P, tema, op.relevo || (lug && lug.relevo)); if(lug) lug.pintar(P, lug.c.cidade != null ? lug.c.cidade : P.tipo === 'street', this.q.tex > 600 ? 2048 : 1024); G.uNevoa.value.z = 0; const v1 = C2D.Pista.vaga(P, 1), v2 = C2D.Pista.vaga(P, 2); const norm = s => s > P.L / 2 ? s - P.L : s;
    const vaga = { s0: -norm(v1.s) - 2.6 < 0 ? -norm(v1.s) : -norm(v1.s), passo: Math.abs(norm(v1.s) - norm(v2.s)) || 8, d: v1.d, n: op.grid || 22 }; vaga.s0 -= 2.9;
    let cen2 = null; try { cen2 = C2D.Cenario && C2D.Cenario.montar(P); } catch(e){ console.warn('cenário', e); } this.agua = new Agua(P, T, tema, cen2 && cen2.amb, lug); this.nivelAgua = this.agua.nivel; const bx = cen2 && cen2.boxes, patio = bx ? (x, y, k) => { if(T.D[k] > 110) return 0; const q = T.perto(x, y, 110); if(!q) return 0; const s = q.i * T.ds, sl = s > P.L / 2 ? s - P.L : s, d = q.d * bx.lado; return Math.max(0, Math.min(1, (sl - bx.ini + 34) / 10)) * Math.max(0, Math.min(1, (bx.fim + 34 - sl) / 10)) * Math.max(0, Math.min(1, (bx.d0 + 46 - d) / 8)) * (d > bx.d0 - 6 ? 1 : 0); } : null; this.patio = patio;
    this.matChao = materialChao(P, tema, { cor: tc.t, nor: tn.t, media: ca.lista.map(i => CHAO[i].media), idx: ca.idx }, { vaga, ponte: T.pontes[0], ds: T.ds, lugar: lug });
    const bosque = this.bosque(tema); this.chao = new Chao(this.cena, this.sombra.cena, P, T, tema, this.matChao, { mata: bosque.mata, patio, lugar: lug }); this.chao.andar(1e9); prog(.45, 'pista'); if(bx) this.matChao.uni3.uPredio.value.set(bx.ini, bx.fim); this.agua.montar(this.cena, tema);
    this.cenario = new Cenario(this, cen2, this.chao, op); await this.cenario.montar(f => prog(.45 + .2 * f, 'cenario')); prog(.65, 'cenario');
    this.arvores = new Arvores(this.r, this.pasta, this.cena, this.sombra.cena, ARVORES); const bl = bosque.lista(); this.copas = new Map(); for(const a of bl){ if(T.dist(a.x, -a.z) > P.meia + 100) continue; const k = Math.floor(a.x / 16) * 4099 + Math.floor(-a.z / 16), l = this.copas.get(k); l ? l.push(a) : this.copas.set(k, [a]); } await this.arvores.plantar(bl, this.q.arv); prog(.8, 'arvores');
    this.texs = [tc.t, tn.t];
    this.oficina = new Oficina(this.r, { pasta: this.pasta }); if(this.q.cubo){ this.espelho = new Espelho(this.q.cubo); this.cuboVivo = this.espelho.tex; this.cuboLod = this.espelho.lod; }
  }
  /* pede os programas à placa de vídeo antes da hora: ela os prepara em paralelo enquanto a CPU monta os carros */
  aquecer(){ const r = this.r; if(!r.extensions.has('KHR_parallel_shader_compile')) return; const c = this.cam; c.updateMatrixWorld(); r.setRenderTarget(this.rt); try { r.compile(this.cena, c); if(this.sombra.cena) r.compile(this.sombra.cena, c); } catch(e){ console.warn('aquecer', e); } r.setRenderTarget(null); }
  /* o tempo virou: outro céu, com a luz e a névoa dele */
  async trocarCeu(amb){ await this.ceu.usar(amb); this.amb = amb; G.uNoite.value = amb.noite || 0; if(this.espelho) this.espelho.cheio = 0; }
  bosque(tema){
    const T = this.T, P = this.P, R = rnd(hashTxt(P.id) + 77), f = [R() * 9, R() * 9, R() * 9], rua = P.tipo === 'street', dens = Math.min(1.6, (tema.dens || .5)) * this.q.dens;
    /* manchas de mata sem repetição (com ondas regulares, do alto as árvores pareciam plantadas em fileiras) */
    const sm = Math.floor(f[0] * 1e6), hs = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + sm | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }, vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hs(i, j), b = hs(i, j + 1); return (a + (hs(i + 1, j) - a) * u) * (1 - v) + (b + (hs(i + 1, j + 1) - b) * u) * v - .5; };
    const nz = (x, y) => { const a = x + 90 * vn(x / 130 + 40, y / 130), b = y + 90 * vn(x / 130, y / 130 + 70), c = .8 * a - .6 * b, e = .6 * a + .8 * b; return .5 + .82 * vn(a / 235 + f[1], b / 235 + f[2]) + .5 * vn(c / 92, e / 92) + .26 * vn(x / 38 + 9, y / 38); };
    const lug = this.lugar; if(lug) return this.bosqueReal(tema, lug, R, nz);
    const mata = (x, y, d) => { if(rua || P.oval && d < 200) return 0; const e = d - P.meia - 26; if(e < 0) return 0; return Math.max(0, Math.min(1, (nz(x, y) - (.62 - .42 * dens)) * 4)) * Math.min(1, e / 22); };
    const lista = () => { const patio0 = this.patio, L = [], esp = []; let soma = 0; const arv = tema.arv || { folha: 1 }; for(const k in arv){ if(!ESP[k]) continue; soma += arv[k]; esp.push([soma, k]); } if(!esp.length) return L; const esps = poucas(esp, arv, this.nomeQ === 'ultra' ? 7 : 5); const pega = u => { const z = u * soma; return (esp.find(e => z <= e[0]) || esp[esp.length - 1])[1]; };
      const passo = 7.5, x0 = T.gx + 30, y0 = T.gy + 30, x1 = T.gx + T.W * T.c - 30, y1 = T.gy + T.A * T.c - 30; const max = 26000 * this.q.dens; const C = [];
      for(let y = y0; y < y1; y += passo) for(let x = x0; x < x1; x += passo){ const d = T.dist(x, y); if(d > 420 && R() > .34) continue; const xx = x + (R() - .5) * passo * .95, yy = y + (R() - .5) * passo * .95, m = mata(xx, yy, d); const u = R(); let ok = m > 0 && u < m * .85; const borda = !ok && !rua && d > P.meia + 30 && d < 120 && u < .02 * dens, rua1 = rua && d > P.meia + 15 && d < 330 && u < .07 && !this.cenario.noPredio(xx, yy, 2.4); if(!ok && !borda && !rua1) continue; if(d < P.meia + 48){ const q = T.perto(xx, yy, 60); if(q && Math.abs(q.d) < this.borda(q.i, Math.sign(q.d)) + P.meia + 9) continue; } if(this.cenario && this.cenario.ocupado(xx, yy)) continue; if(this.agua.em(xx, yy)) continue; if(patio0 && patio0(xx, yy, Math.round((yy - T.gy) / T.c) * T.W + Math.round((xx - T.gx) / T.c)) > .1) continue; C.push([xx, yy, d]); }
      for(const [px, py] of (rua && this.cenario.pracas) || []) for(let k = 0; k < 5; k++){ const xx = px + (R() - .5) * 24, yy = py + (R() - .5) * 21; if(!this.agua.em(xx, yy) && !this.cenario.ocupado(xx, yy) && !this.cenario.noPredio(xx, yy, 2.4)) C.push([xx, yy, T.dist(xx, yy)]); }
      /* pista enorme: a mata inteira não cabe na placa; fica quase tudo o que está perto e se rareia o fundo, por igual em volta da pista */
      const F = [0, 0, 0], faixa = d => d < 120 ? 0 : d < 260 ? 1 : 2; for(const c of C) F[faixa(c[2])]++; const p0 = Math.min(1, max * .72 / (F[0] || 1)), s1 = max - F[0] * p0, p1 = Math.min(1, s1 * .7 / (F[1] || 1)), p2 = Math.min(1, (s1 - F[1] * p1) / (F[2] || 1)), pf = [p0, p1, p2];
      for(const [xx, yy, d] of C){ const p = pf[faixa(d)]; if(p < 1 && R() > p) continue;
        const g = esps[pega(R())], pt = g.reduce((a, b) => a + b.p, 0); let z = R() * pt, e = g[0]; for(const q of g){ z -= q.p; if(z <= 0){ e = q; break; } } const h = e.h[0] + (e.h[1] - e.h[0]) * R() * (d > 420 ? 1.15 : 1), t = .82 + .36 * R(), t2 = (R() - .5) * .16, tm = e.tom || [1, 1, 1]; L.push({ x: xx, z: -yy, y: T.chao(xx, yy) - .25, h, t: e.t, tom: [t * tm[0] * (1 + t2), t * tm[1], t * tm[2] * (1 - t2)], mag: (e.mag || 1) * (.9 + .25 * R()) * (p < .7 ? 1.18 : 1) }); }
      return L; };
    return { mata, lista };
  }
  /* as árvores do mapa: as marcadas uma a uma, as matas cheias e umas poucas nos parques */
  bosqueReal(tema, lug, R, nz){
    const T = this.T, P = this.P, dens = this.q.dens, arv = lug.c.mix || tema.arv || { folha: 1 }, esp = []; let soma = 0; for(const k in arv) if(ESP[k]){ soma += arv[k]; esp.push([soma, k]); } if(!esp.length){ esp.push([1, 'folha']); soma = 1; }
    const mata = (x, y, d) => { const m = lug.mata(x, y); return m > .1 ? m : lug.le(x, y, 0) == null && d > 600 && lug.beira(x, y, 3) < .1 ? Math.max(0, Math.min(1, (nz(x, y) - .42) * 4)) * (tema.dens || .6) : 0; };
    const lista = () => {
      const nomes = new Set(esp.map(e => e[1])); if(lug.arvores.some(a => a.e === 1) || lug.c.arv === 'palmeira') nomes.add('palmeira'); if(lug.arvores.some(a => a.e === 2)) nomes.add('pinheiro'); const pesos = Object.fromEntries([...nomes].map(k => [k, arv[k] || 2])); let s2 = 0; const l2 = [...nomes].map(k => [s2 += pesos[k], k]), esps = poucas(l2, pesos, this.nomeQ === 'ultra' ? 8 : 6), sorte = () => { const z = R() * soma; return (esp.find(e => z <= e[0]) || esp[esp.length - 1])[1]; }, C = [], L = [], max = 26000 * dens;
      const cabe = (x, y, f) => { const q = T.perto(x, y, 60); if(q && !(T.tun.length && T.tunel(q.i)) && Math.abs(q.d) < this.borda(q.i, Math.sign(q.d) || 1) + P.meia + f) return false; return !this.cenario.noPredio(x, y, .8) && !this.cenario.ocupado(x, y); };
      for(const a of lug.arvores) if(cabe(a.x, a.y, 1.4)) C.push([a.x, a.y, T.dist(a.x, a.y), a.e === 1 ? 'palmeira' : a.e === 2 ? 'pinheiro' : lug.c.arv && lug.c.arv !== 'folha' && R() < .5 ? lug.c.arv : 'folha', a.h]);
      const passo = 7.2, x1 = T.gx + T.W * T.c - 20, y1 = T.gy + T.A * T.c - 20; for(let y = T.gy + 20; y < y1; y += passo) for(let x = T.gx + 20; x < x1; x += passo){ const d = T.dist(x, y); if(d > 420 && R() > .4) continue; const xx = x + (R() - .5) * passo * .95, yy = y + (R() - .5) * passo * .95, m = mata(xx, yy, d); let p = m * (.55 + .5 * nz(xx, yy)); if(p < .05){ const v = lug.le(xx, yy, 1); if(v == null || v < .6 || (lug.le(xx, yy, 3) || 0) > .3) continue; p = (lug.c.cidade ? .13 : .035) * Math.min(1.4, tema.dens || .6) * (nz(xx, yy) > .5 ? 1.8 : .4); } if(R() > p) continue; if(d < 130 ? !cabe(xx, yy, 5) : this.cenario.noPredio(xx, yy, 1.5)) continue; if(this.agua.em(xx, yy) || (lug.le(xx, yy, 0) || 0) > .4) continue; C.push([xx, yy, d, sorte(), 0]); }
      const F = [0, 0, 0], faixa = d => d < 120 ? 0 : d < 260 ? 1 : 2; for(const c of C) F[faixa(c[2])]++; const p0 = Math.min(1, max * .72 / (F[0] || 1)), s1 = max - F[0] * p0, p1 = Math.min(1, s1 * .7 / (F[1] || 1)), pf = [p0, p1, Math.min(1, (s1 - F[1] * p1) / (F[2] || 1))];
      for(const [x, y, d, k, alt] of C){ const p = pf[faixa(d)]; if(p < 1 && R() > p) continue; const g = esps[k] || esps.folha || Object.values(esps)[0], pt = g.reduce((a, b) => a + b.p, 0); let z = R() * pt, e = g[0]; for(const q of g){ z -= q.p; if(z <= 0){ e = q; break; } } const h = alt > 2 ? Math.min(28, alt) : (e.h[0] + (e.h[1] - e.h[0]) * R()) * (lug.c.cidade !== false && P.tipo === 'street' ? .8 : 1), t = .82 + .36 * R(), t2 = (R() - .5) * .16, tm = e.tom || [1, 1, 1]; L.push({ x, z: -y, y: (d < 80 ? this.chao.piso(x, y, true) : T.chao(x, y)) - .2, h, t: e.t, tom: [t * tm[0] * (1 + t2), t * tm[1], t * tm[2] * (1 - t2)], mag: (e.mag || 1) * (.9 + .25 * R()) * (p < .7 ? 1.18 : 1) }); }
      return L; };
    return { mata, lista };
  }
  /* há copa de árvore neste ponto, nesta altura? (as câmeras de TV desviam delas) */
  copaEm(x, y, alto){ if(!this.copas) return false; const i = Math.floor(x / 16), j = Math.floor(y / 16); for(let a = -1; a <= 1; a++) for(let b = -1; b <= 1; b++){ const l = this.copas.get((i + a) * 4099 + j + b); if(l) for(const t of l){ const r = t.h * .34 + .4, dx = x - t.x, dy = y + t.z; if(alto > t.y && alto < t.y + t.h * 1.04 && dx * dx + dy * dy < r * r) return true; } } return false; }
  borda(i, l){ return this.chao ? this.chao.borda(i, l) : 20; }
  /* desenha. foco: posição do carro seguido (three) */
  quadro(dt, foco, o = {}){
    const r = this.r, c = this.cam; this.n++; this.tempo += dt; G.uQuadro.value = this.n % 4096; G.uTempo.value = this.tempo; if(this.cenario && this.cenario.vivos) this.cenario.andar(this.tempo); r.info.reset();
    c.updateProjectionMatrix(); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); G.uCam.value.setFromMatrixPosition(c.matrixWorld); const P0 = this.vp0 = this.vp0 || new THREE.Matrix4(); G.uVPant.value.copy(this.corte || o.corte ? P0.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse) : this.vp); G.uVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.ceu.uni.uInvVP.value.copy(G.uVP.value).invert(); this.vp.copy(G.uVP.value);
    if(!this.va){ this.va = new THREE.Matrix4(); this.pa = new THREE.Matrix4(); } if(this.corte || o.corte || !this.jaFoi){ this.jaFoi = true; this.va.copy(c.matrixWorldInverse); this.pa.copy(c.projectionMatrix); } G.uPP.value.copy(c.projectionMatrix); G.uPPant.value.copy(this.pa); movimentos(this.va, c.matrixWorld); this.va.copy(c.matrixWorldInverse); this.pa.copy(c.projectionMatrix);
    c.getWorldDirection(this.frente); this.sombra.atualizar(G.uCam.value, this.frente, foco, o.tele);
    if(this.espelho && foco && !o.semEspelho) this.espelho.passo(this, o.centro || foco, o.esconde, this.corte || o.corte);
    const k = this.n % 16 + 1; this.jit.set(halton(k, 2) - .5, halton(k, 3) - .5); c.projectionMatrix.elements[8] -= this.jit.x * 2 / this.we; c.projectionMatrix.elements[9] -= this.jit.y * 2 / this.he; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.clear(true, true, false); r.render(this.cena, c);
    const sp = new THREE.Vector4(G.uSolDir.value.x, G.uSolDir.value.y, G.uSolDir.value.z, 0).applyMatrix4(G.uVP.value), at = sp.w > 0 && !this.amb.noite && this.ceu.uni.uSolV.value > .3 ? 1 : 0; this.pos.uSolT.set(sp.x / sp.w * .5 + .5, sp.y / sp.w * .5 + .5, 0, at * Math.max(0, 1 - Math.max(Math.abs(sp.x / sp.w), Math.abs(sp.y / sp.w)) * .9) * (o.solLivre == null ? 0 : o.solLivre));
    const F = this.pos.pFinal.u; if(this.amb.tomB) F.uTomB.value.setRGB(...this.amb.tomB);
    this.pos.rodar(this.rt, c, { jit: this.jit, dt: Math.max(dt, .004), movimento: o.movimento != null ? o.movimento : .5, foco: o.foco, feixe: this.amb.noite ? 0 : o.feixe != null ? o.feixe : .00016, corte: this.corte || o.corte }); this.corte = false;
  }
  fim(){ this.chao && this.chao.fim(); this.arvores && this.arvores.fim(); this.espelho && this.espelho.fim(); this.cenario && this.cenario.fim(); this.agua && this.agua.fim(); this.lugar && this.lugar.fim(); (this.texs || []).forEach(t => t.dispose()); this.r.dispose(); }
}
import { ESPECIES as ESP } from './arvores.js';
import { Oficina, Carro, assento } from './carros/carro.js';
