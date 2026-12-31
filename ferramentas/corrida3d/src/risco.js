/* Corrida 3D: água na pista, fogo e explosão. Nada aqui decide nada: lê o que a simulação já disse de cada
   carro (c.fogo, c.aqua e as poças de C2D.Agua) e desenha. Como tudo sai do estado do carro, o replay pode
   voltar no tempo: o fogo apaga, a pintura volta, e a explosão acontece outra vez quando passa por ela.
   As poças e o chão queimado são desenhados dentro do próprio asfalto (pista.js, CHAO). */
import { G } from './luz.js';
import { CHAO } from './pista.js';

const lim = (x, a, b) => Math.max(a, Math.min(b, x)), R = Math.random, V = (a, b) => a + R() * (b - a);
const AGUA = [.80, .84, .88], PRETA = [.050, .047, .045], CINZA = [.16, .155, .15], POEIRA = [.36, .33, .29], FAISCA = [26, 11, 2.6];
/* quanto a chama brilha (o asfalto ao sol fica perto de 1) */
const CHAMA = 3.4, LONGE = 420;

export class Risco {
  constructor(M, nuvens, P, S){
    this.M = M; this.N = nuvens; this.P = P; this.S = S; this.mem = new Map(); this.abalo = 0; this.t = 0; this.clarao = 0;
    /* a luz do fogo usa a mesma fonte da Esfera de Las Vegas, e a devolve quando apaga */
    this.fonte0 = null;
    const l = C2D.Agua && C2D.Agua.de ? C2D.Agua.de(P) : []; CHAO.uPocaN.value = Math.min(14, l.length);
    l.slice(0, 14).forEach((p, i) => { CHAO.uPoca.value[i].set(p.s + p.len / 2, p.len / 2, p.d, p.larg / 2); CHAO.uPocaF.value[i] = p.sev; });
  }
  /* corte de câmera ou replay: o que estava no ar some, e o fogo já aceso não conta como novo */
  esquece(){ this.mem.clear(); this.visto = null; this.abalo = 0; this.clarao = 0; }
  quantos(taxa, dt){ const n = taxa * dt; return Math.floor(n) + (R() < n % 1 ? 1 : 0); }

  /* carros: a lista desenhada neste quadro ({ c, k, m, d, e }), já no lugar */
  andar(dt, vis){
    const w = this.S.amb && this.S.amb.w || 0, A = C2D.Agua, Q = CHAO.uQueimado.value; let nq = 0, luz = null; this.t += dt; this.abalo *= Math.exp(-dt * 4.5); this.clarao *= Math.exp(-dt * 6);
    for(const r of vis){
      const c = r.c; if(!r.m) continue; const el = r.m.elements, x = el[12], y = el[13], z = el[14];
      let q = this.mem.get(c);
      if(!c.fogo){ if(q) this.mem.delete(c); if(r.qm){ r.qm = 0; r.k.queimar(0, 0); } }
      else {
        /* visto pela primeira vez já queimando (volta do replay): está como estaria depois desse tempo */
        if(!q){ const novo = this.visto && this.visto.get(c) === ''; q = { t: novo || c.fogoT == null ? 0 : Math.max(0, this.S.t - c.fogoT), exp: novo ? null : c.fogo, texp: novo ? null : 9, qm: 0 }; if(!novo) q.qm = lim(q.t / 9, 0, c.fogo === 'EXP' ? 1 : .8); this.mem.set(c, q); }
        q.t += dt; if(q.texp != null) q.texp += dt;
        if(c.fogo === 'EXP' && q.exp !== 'EXP'){ q.texp = 0; q.qm = Math.max(q.qm, .75); this.explosao(r, x, y, z); } q.exp = c.fogo;
        const exp = c.fogo === 'EXP', forca = lim(q.t / 2.2, .25, 1) * (1 - .8 * lim((q.t - 30) / 22, 0, 1)) * (exp ? 1.35 : 1);
        q.qm = Math.min(exp ? 1 : .85, q.qm + dt * (exp ? .16 : .085)); r.qm = q.qm; r.k.queimar(q.qm, forca * (.55 + .45 * Math.sin(this.t * 7 + x)));
        if(r.d < LONGE && dt > 0) this.fogo(r, x, y, z, dt, forca, exp);
        if(nq < 4 && r.d < 500){ const v = c.v || 0; Q[nq++].set(x, z, exp ? 5.6 : 1.8 + 1.5 * lim(q.t / 14, 0, 1), v > 1.5 ? 0 : lim(q.t / 7, 0, 1) * .92); }
        if(!luz || r.d < luz.d) luz = { d: r.d, x, y, z, f: forca };
      }
      if(!(w > .3) || !(c.v > 6) || !(r.d < 200) || !(dt > 0)) continue;
      this.agua(r, c, x, y, z, dt, w, A);
    }
    /* quem não tinha fogo neste quadro: se tiver no próximo, acendeu agora */
    (this.visto || (this.visto = new Map())).clear(); for(const r of vis) this.visto.set(r.c, r.c.fogo || '');
    for(let i = nq; i < 4; i++) Q[i].w = 0;
    this.iluminar(luz);
  }
  iluminar(l){
    const F = G.uFonte.value, K = G.uFonteCor.value;
    if(!l || l.d > 260){ if(this.fonte0){ F.copy(this.fonte0.f); K.copy(this.fonte0.k); this.fonte0 = null; } return; }
    if(!this.fonte0) this.fonte0 = { f: F.clone(), k: K.clone() };
    const t = this.t, bri = l.f * (.82 + .10 * Math.sin(t * 23) + .08 * Math.sin(t * 41 + 1.7)) + this.clarao * 9;
    F.set(l.x, l.y + 1.5 + this.clarao, l.z, 1.15 + this.clarao * 1.6); K.setRGB(5.2 * bri, 2.0 * bri, .45 * bri);
  }

  /* o carro em chamas: labaredas ao longo do motor, e a fumaça preta de gasolina e borracha por cima */
  fogo(r, x, y, z, dt, f, exp){
    const N = this.N, c = r.c, sp = c.sp, cs = Math.cos(r.e.psi), sn = Math.sin(r.e.psi), v = c.v || 0, vx = cs * v, vz = -sn * v, lod = r.d > 150 ? .45 : r.d > 80 ? .7 : 1, tam = r.d > 150 ? 1.5 : 1;
    const lugar = (a, b, l) => { const t = sp.comp * V(a, b), u = sp.larg * V(-l, l); return [x + t * cs - u * sn, z - (t * sn + u * cs)]; };
    for(let q = this.quantos(58 * f * lod, dt); q > 0; q--){
      const [px, pz] = lugar(exp ? -.42 : -.36, exp ? .34 : .10, exp ? .55 : .34), g = V(.75, 1.25) * tam;
      N.solta(px, y + V(.15, .7), pz, vx * .4 + V(-.7, .7), V(1.6, 3.6), vz * .4 + V(-.7, .7), V(.42, .85), g * V(.36, .62) * (.7 + .3 * f), 1.15, [CHAMA, CHAMA, CHAMA], .92, 1, y);
    }
    for(let q = this.quantos(10 * f * lod, dt); q > 0; q--){
      const [px, pz] = lugar(-.34, .12, .3), k = V(.6, 1.7);
      N.solta(px, y + V(1.5, 2.6), pz, vx * .3 + V(-.8, .8), V(3, 5), vz * .3 + V(-.8, .8), V(5, 8.5), V(.6, .95) * tam, 4.2, [PRETA[0] * k, PRETA[1] * k, PRETA[2] * k], .80, 4, y);
    }
    for(let q = this.quantos(9 * f * lod, dt); q > 0; q--){ const [px, pz] = lugar(-.4, .1, .4); N.solta(px, y + .8, pz, vx * .3 + V(-1.6, 1.6), V(2.4, 6), vz * .3 + V(-1.6, 1.6), V(.5, 1.3), .013, 0, FAISCA, 1.2, 2, y); }
  }

  /* a explosão do tanque: o clarão, a bola de fogo que sobe virando fumaça, o sopro no chão e as brasas */
  explosao(r, x, y, z){
    const N = this.N, c = r.c, v = c.v || 0, vx = Math.cos(r.e.psi) * v * .4, vz = -Math.sin(r.e.psi) * v * .4;
    this.clarao = 1; this.abalo = Math.max(this.abalo, Math.exp(-r.d / 45)); if(r.d > 900) return;
    for(let q = 0; q < 3; q++) N.solta(x + V(-.4, .4), y + 1.1, z + V(-.4, .4), vx, .6, vz, .20, 3.2, .9, [13, 12, 10], 1, 1, y - 1);
    for(let q = 0; q < 34; q++){
      const a = V(0, 6.283), e = Math.pow(R(), .7) * 1.35, sp = V(4, 11.5), h = Math.cos(e) * sp;
      N.solta(x + Math.cos(a) * .5, y + V(.5, 1.3), z + Math.sin(a) * .5, vx + Math.cos(a) * h, Math.sin(e) * sp + 1, vz + Math.sin(a) * h, V(.55, 1.25), V(.85, 1.5), 1.5, [CHAMA * 1.5, CHAMA * 1.4, CHAMA * 1.3], .95, 1, y - .3);
    }
    for(let q = 0; q < 22; q++){
      const a = V(0, 6.283), sp = V(1, 4.5), k = V(.6, 1.8);
      N.solta(x + Math.cos(a) * 1.2, y + V(1.4, 3.4), z + Math.sin(a) * 1.2, vx + Math.cos(a) * sp, V(4, 9.5), vz + Math.sin(a) * sp, V(5, 9), V(1.1, 1.8), 2.8, [PRETA[0] * k, PRETA[1] * k, PRETA[2] * k], .86, 4, y);
    }
    for(let q = 0; q < 16; q++){ const a = q / 16 * 6.283 + V(-.2, .2), sp = V(9, 15); N.solta(x + Math.cos(a), y + .25, z + Math.sin(a), Math.cos(a) * sp, .3, Math.sin(a) * sp, V(.9, 1.7), V(.5, .8), 3.6, POEIRA, .38, 0, y); }
    for(let q = 0; q < 70; q++){ const a = V(0, 6.283), e = V(.1, 1.4), sp = V(7, 24); N.solta(x, y + .8, z, vx + Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp * .8, vz + Math.sin(a) * Math.cos(e) * sp, V(.7, 2.3), V(.014, .032), 0, FAISCA, 1.6, 2, y); }
    for(let q = 0; q < 8; q++){ const a = V(0, 6.283), sp = V(3, 8); N.solta(x, y + 1, z, Math.cos(a) * sp, V(1, 3), Math.sin(a) * sp, V(3, 5), V(.7, 1.1), 3.4, CINZA, .4, 0, y); }
  }

  /* a água: as duas asas que a roda abre ao cruzar a poça, e a onda na frente do pneu que flutua */
  agua(r, c, x, y, z, dt, w, A){
    const N = this.N, sp = c.sp, cs = Math.cos(r.e.psi), sn = Math.sin(r.e.psi), v = c.v, k = lim(v / 45, .15, 1.5), b = sp.larg * .42;
    const joga = (t, u, lado, forca, a, tam) => N.solta(x + t * cs - u * sn, y + .06, z - (t * sn + u * cs), cs * v * V(.18, .42) - sn * lado * forca * V(1.6, 5), V(1.1, 3.4) * forca, -sn * v * V(.18, .42) - cs * lado * forca * V(1.6, 5), V(.38, .72), V(.13, .26) * tam, 3.4, AGUA, a, 3, y);
    for(const s of [1, -1]) for(const t of [sp.a, -sp.b]){
      const f = A.pocaEm(this.P, r.e.s + t, r.e.d + s * b, w); if(f < .08) continue;
      for(let q = this.quantos(95 * f * k, dt); q > 0; q--) joga(t + V(-.3, .3), s * b * V(.8, 1.15), R() < .82 ? s : -s, k * (.6 + .6 * f), .5, 1 + .5 * f);
    }
    if(c.aqua > .1) for(let q = this.quantos(46 * c.aqua * k, dt); q > 0; q--) joga(sp.a + V(.1, .5), V(-b, b), R() < .5 ? 1 : -1, k * .5, .34, .8);
  }
  fim(){ this.iluminar(null); CHAO.uPocaN.value = 0; for(const q of CHAO.uQueimado.value) q.w = 0; this.mem.clear(); }
}
