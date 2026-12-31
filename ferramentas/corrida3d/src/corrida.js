/* Corrida 3D: a corrida inteira. Recebe a mesma sessão da corrida 2D (carros, física, regras) e
   desenha cada quadro em três dimensões. Nada daqui muda a simulação. */
import * as THREE from 'three';
import { Motor } from './motor.js';
import { G } from './luz.js';
import { assento } from './carros/carro.js';
import { Guarda, estiloReal } from './carros/vestir.js';
import { abrirReais } from './carros/porta.js';
import { PainelVivo } from './carros/painelvivo.js';
import { Cameras, CAMERAS, INTERNAS } from './cameras.js';
import { Nuvens, Marcas, Chuva, Linha, Destrocos } from './efeitos.js';
import { Equipe } from './equipe.js';
import { ambienteDe } from './ambientes.js';
import { bitsDe } from './carros/soltas.js';
import { Risco } from './risco.js';

const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mod = (a, n) => ((a % n) + n) % n, ang = a => Math.atan2(Math.sin(a), Math.cos(a));
const PT = new THREE.Vector3();
const PO = { terra: [.36, .27, .18], brita: [.50, .45, .36], grama: [.26, .22, .14], fumo: [.80, .80, .82], motor: [.10, .10, .11], agua: [.72, .76, .80] };
const m4 = () => new THREE.Matrix4(), v3 = () => new THREE.Vector3();
const pausa = () => new Promise(ok => setTimeout(ok, 0));

export class Corrida3D {
  /* op: { qualidade, pasta, sk, ano, nivel, camera, assistir } */
  constructor(cv, P, S, op = {}){
    this.cv = cv; this.P = P; this.S = S; this.op = op; this.cam = { ok: false, x: 0, y: 0 }; this.particulas = { length: 0 }; this.tempos = []; this.escala = 1; this.zoom = 1; this.modo = op.camera || 'tras'; this.linha = false; this.carros = new Map(); this.t = 0; this.sc = null; this.tmp = [v3(), v3(), v3()]; this.fps = []; this.pronto = false;
  }
  async abrir(prog = () => {}){
    const { P, S, op } = this, q = op.qualidade || 'alta'; const M = this.M = new Motor(this.cv, { qualidade: q, pasta: op.pasta, conferir: op.conferir, guardar: op.guardar });
    this.perdeu = e => { e.preventDefault(); this.caiu = true; if(op.aoCair) op.aoCair(); }; this.cv.addEventListener('webglcontextlost', this.perdeu);
    const eqs = [], cores = []; for(const c of S.carros) if(c.eq && eqs.indexOf(c.eq) < 0){ eqs.push(c.eq); cores.push((c.pintura && c.pintura.c && c.pintura.c[0]) || c.cor); } this.w = S.amb && S.amb.w || 0;
    const reais = abrirReais(op.pasta || 'assets/corrida3d/', op.sk, op.ano || 2024, S.carros.map(c => [c, estiloReal(c.sp && c.sp.estilo, op.ano || 2024, op.sk || 'f1')]), { id: P.id, oval: !!P.oval, comp: P.L || P.n * P.ds, sk: op.sk, camp: S.camp || null }); await M.abrir(P, { progresso: (f, n) => prog(f * .62, n), molhado: this.w, relevo: op.relevo, forcar: op.forcar, grid: Math.max(10, S.carros.length), equipes: eqs, cores, sk: op.sk, ano: op.ano, nivel: op.nivel, semente: op.semente }); this.chuvoso = this.w > .35; await reais;
    const leve = q === 'baixa' || op.leve, medio = q === 'media'; const muitos = S.carros.length > 26; this.guarda = new Guarda(M.oficina, { lado: leve ? 512 : 1024, tela: this.painel() }); M.aquecer();
    let i = 0; for(const c of S.carros){ const r = this.novo(c, { lado: c === S.eu && !op.assistir ? (leve ? 1024 : 2048) : leve || muitos || medio ? 512 : 1024 }); if(!i){ r.k.faltar(4); M.aquecer(); this.aberto = r; } r.k.of.modelo(r.k.d.est, 2); if(!leve || c === S.eu) r.k.preparar(); /* o de longe e o que aparece numa batida também ficam prontos: nada se monta com a corrida andando */ i++; if(i % 2 === 0){ prog(.62 + .30 * i / S.carros.length, 'carros'); await pausa(); } }
    this.cams = new Cameras(M, P, S); this.cams.usar(this.modo); this.nuvens = new Nuvens(M.cena); this.risco = new Risco(M, this.nuvens, P, S); this.marcas3 = new Marcas(M.cena); this.chuva = new Chuva(M.cena, leve ? 1600 : 5200); this.traj = new Linha(M.cena); this.destrocos = new Destrocos(M.cena, M.sombra.cena); this.equipe = new Equipe(M.cena, M.sombra.cena);
    if(S.tipo === 'corrida' && S.regras) this.montarSC(); await M.oficina.pronta();
    prog(.93, 'carros'); /* os primeiros quadros montam os programas da placa de vídeo atrás da cortina */
    this.nuvens.solta(0, -500, 0, 0, 0, 0, .2, .1, 0, PO.fumo, .01); if(this.sc){ this.sc.k.ver(true); this.sc.k.por(this.sc.m.makeTranslation(0, -300, 0), { v: 0 }, 0); }
    { const d = { x: 2e4, y: 2e4, z: 0, vx: 0, vy: 0, vz: 0, w: 0, a: 0, t: 0, L: .3, W: .2, sem: .5, cor: '#888888' }; this.ensaio = [Object.assign({ tipo: 'lasca' }, d), Object.assign({ tipo: 'roda' }, d)]; for(const c of S.carros) if(this.ensaio.length < 4 && c.partes) for(const k of ['carenagem', 'paraF', 'FE']) if(c.partes[k] && this.ensaio.length < 4) this.ensaio.push(Object.assign({}, d, { tipo: k === 'FE' ? 'roda' : 'painel', grande: true, parte: k, dono: c.id })); }
    this.quadro(S.carros, S.eu, 1, 0); await pausa(); prog(.97, 'carros'); const id = this.modo; for(const x of ['piloto', id]){ this.cams.usar(x); this.quadro(S.carros, S.eu, 1, 0); await pausa(); } if(this.aberto) this.aberto.k.faltar(0); this.ensaio = null; if(this.sc) this.sc.k.ver(false); this.pronto = true; prog(1, 'pronto'); return this;
  }
  /* veste um carro da sessão */
  novo(c, d = {}){
    const M = this.M, op = this.op, k = this.guarda.carro(M.cena, M.sombra.cena, c, { ano: op.ano, sk: op.sk, nivel: d.nivel != null ? d.nivel : 1, lado: d.lado, cubo: M.cuboVivo, cuboLod: M.cuboLod, est: d.est }); const r = { c, k, m: m4(), d: 1e9, brasa: 0, sujo: 0, som: 0, ult: null, e: { v: 0 } }; r.pinta = k.pinta().catch(() => {}); this.carros.set(c, r); return r;
  }
  /* a tela e os relógios do carro em foco: marcha, giro, velocidade, posição e volta */
  painel(){ this.pv = new PainelVivo(); return this.pv.tex; }
  redimensionar(){ if(!this.M) return; const e = this.escala; if(this.esc0 == null) this.esc0 = this.M.q.escala; this.M.q.escala = this.esc0 * e; this.M.redimensionar(); }
  get camera(){ return this.modo; }
  /* o quadrinho da energia: a bateria (KERS, ERS e Fórmula E), o que resta de combustível ou, sem nenhum dos dois, de pneu. Quem assiste vê o combustível da corrida ao vivo */
  carga(c, S){
    const tipo = c.tipoEnergia || S.boost && S.boost.energia && S.boost.energia.tipo, pct = v => Math.round(Math.max(0, v) * 100) + '%';
    if(tipo === 'bateria') return { er: 'BAT', e: c.energia != null ? pct(c.energia) : null }; if(c.ers && !this.op.assistir) return { er: 'BAT', e: pct(c.ers.bat) };
    if(c.energia != null) return { er: 'COMB', e: pct(c.energia) }; if(c.comb != null && S.tanque < Infinity) return { er: 'COMB', e: (c.comb * S.tanque).toFixed(1) };
    return { er: 'PNEU', e: pct(1 - (c.pneu && c.pneu.gasto || 0)) };
  }
  /* o volante deste carro tem tela? (com ela, a visão do piloto dispensa o velocímetro do painel) */
  temPainel(c){ const r = this.carros.get(c); return !!(r && r.k.m.painel); }
  /* mais perto ou mais longe (1 = o normal); balanço da câmera ligado ou não */
  zoomar(z){ this.zoom = lim(+z || 1, .5, 2); if(this.cams) this.cams.zoom = this.zoom; return this.zoom; }
  girarCamera(dg, da){ if(this.cams) this.cams.girar(dg, da); }
  /* onde um carro aparece na tela: { x, y } de 0 a 1 e d, a distância como a lente a vê; nada se ele está fora do quadro */
  naTela(c, alto){
    const r = this.carros.get(c), cam = this.M && this.M.cam; if(!r || !cam || r.vis === false || !(r.d < 900)) return null;
    PT.setFromMatrixPosition(r.m); PT.y += alto; PT.project(cam); if(PT.z > 1 || PT.z < -1 || Math.abs(PT.x) > 1.02 || Math.abs(PT.y) > 1.02) return null;
    return { x: (PT.x + 1) / 2, y: (1 - PT.y) / 2, d: r.d * Math.tan(cam.fov * .008727) / .577 };
  }
  balancar(b){ if(this.cams) this.cams.balanco = b ? 1 : 0; }
  /* aparelho apertado: desce n degraus (devolve falso quando já não há o que tirar) */
  aliviar(n = 1){
    let fez = false; const M = this.M, q = M.q, D = [() => { this.escala = .87; }, () => { q.feixe = false; this.escala = .76; }, () => { q.ao = false; M.sombra.calma = 1; }, () => { this.escala = .66; this.lodMin = 1; if(M.espelho) M.espelho.cada = 3; }, () => { M.sombra.calma = 2; q.focoTV = false; if(M.espelho) M.espelho.cada = 8; }, () => { this.escala = .56; }];
    for(let k = 0; k < n && (this.alivio || 0) < D.length; k++){ D[this.alivio || 0](); this.alivio = (this.alivio || 0) + 1; fez = true; } if(fez) this.redimensionar(); return fez;
  }
  usarCamera(id){ if(!CAMERAS.some(c => c[0] === id) && !INTERNAS.includes(id)) id = 'tras'; this.modo = id; if(this.cams) this.cams.usar(id); return id; }
  proxima(n = 1, lista){ const l = lista || CAMERAS.map(c => c[0]), i = l.indexOf(this.modo); return this.usarCamera(l[mod(i + n, l.length)]); }

  /* o quadro seguinte não tem nada a ver com este (replay, volta à corrida): câmera, fumaça e fogo recomeçam */
  cortar(){ if(!this.nuvens) return; this.nuvens.limpa(); this.cams.ok = false; this.cam.ok = false; this.risco.esquece(); for(const r of this.carros.values()) r.brasa = 0; }

  /* ── a cada passo da física: o que cada carro solta no chão e no ar ── */
  marcar(c){
    const r = this.carros.get(c); if(!r || !this.nuvens || r.d > 260) return; const S = this.S, T = this.M.T, sp = c.sp, cs = Math.cos(c.psi), sn = Math.sin(c.psi), PISO = C2D.PISO, N = this.nuvens, perto = r.d < 140, R = Math.random; const w = S.amb && S.amb.w || 0, m = c.deslize > 1.15 && c.v > 3 ? Math.min(1, (c.deslize - 1.1) * 1.2) : 0, y0 = r.y || 0, rodas = r.k.m.rodas; const solo = c.piso === PISO.GRAMA || c.piso === PISO.BRITA; const fumo = this.P.terra ? PO.terra : PO.fumo;
    /* a borracha no asfalto */
    if((m > 0 || c.travF || r.risca) && r.d < 190){ let q = 0; for(const g of rodas) for(const s of g.so ? [g.so] : [1, -1]){ const fr = g.f, lx = g.x, ly = g.y * s, x = c.x + lx * cs - ly * sn, y = c.y + lx * sn + ly * cs, f = solo ? 0 : fr ? (c.travF ? .85 : 0) : m; const h = f > 0 ? this.altura(x, y, c) + .008 : 0; this.marcas3.roda(c.id + ':' + q, x, h, -y, -sn * g.w * .46, -cs * g.w * .46, f); q++; } r.risca = m > 0 || c.travF; }
    if(!perto) return; const tr = (lx, ly) => [c.x + lx * cs - ly * sn, c.y + lx * sn + ly * cs], hw = sp.larg * .4;
    const joga = (lx, ly, k, vz, d, ra, cresce, cor, a, es = 1) => { const p = tr(lx, ly); N.solta(p[0], y0 + .1, -p[1], cs * c.v * k + (R() - .5) * 2.4 * es, vz * (.6 + .8 * R()), -sn * c.v * k + (R() - .5) * 2.4 * es, d * (.75 + .5 * R()), ra * (.8 + .4 * R()), cresce, cor, a, 0, y0); };
    if(this.P.terra && c.piso === PISO.ASF && c.v > 10 && R() < .22 + m * .3) joga(-sp.b - .5, (R() - .5) * hw * 2, .12, .9, 1.5, .55, 3.4, PO.terra, .42);
    if(solo && c.v > 6 && R() < .5) joga(R() < .3 ? sp.a : -sp.b, (R() < .5 ? 1 : -1) * hw, .16, 1.5, 1.35, .42, 4, c.piso === PISO.BRITA ? PO.brita : PO.grama, .5);
    if(m > .3 && c.v > 6 && !solo && w < .3 && R() < .34) joga(-sp.b, (R() < .5 ? 1 : -1) * hw, .22, .7, 1.7, .34, 5, fumo, .30 * (.4 + m * .6)); if(c.travF && c.v > 10 && !solo && w < .3 && R() < .3) joga(sp.a, (R() < .5 ? 1 : -1) * hw, .2, .6, 1.3, .28, 4.4, fumo, .30);
    if(w > .22 && c.v > 14 && R() < .62 * Math.min(1, w * 1.3)) joga(-sp.b - .4, (R() - .5) * hw * 2.4, .30, 1.6 + c.v * .035, .95, .42 + c.v * .004, 4.2, PO.agua, .26 * Math.min(1, c.v / 60) * Math.min(1, w * 1.4), 1.4);
    const fa = (lx, ly, n, k) => { for(let q = 0; q < n; q++){ const p = tr(lx, ly); N.solta(p[0], y0 + .05, -p[1], cs * c.v * k + (R() - .5) * 7, .6 + R() * 3.6, -sn * c.v * k + (R() - .5) * 7, .22 + R() * .5, .012 + R() * .012, 0, [26, 11 + R() * 6, 2.6], 1.6, 2, y0); } };
    if(c.fam === 'aberto' && c.v > 74 && c.piso === PISO.ASF && w < .4 && (this.op.ano || 2000) > 1984 && R() < .05) fa(-sp.b * .5, (R() - .5) * .5, 7, .55);
    if(c.batida > 3) { fa(sp.comp * .3, (R() - .5) * sp.larg, 9, .3); if(R() < .5) joga(0, 0, .1, 1, 1.1, .5, 3, PO.grama, .3, 3); }
    const Pt = c.partes; if(Pt){ for(const k of ['FE', 'FD', 'TE', 'TD']) if(Pt[k] && Pt[k].solta && c.v > 2 && R() < .6) fa(k[0] === 'F' ? sp.a : -sp.b, (k[1] === 'E' ? 1 : -1) * hw, 3, .5); if(Pt.asaD && Pt.asaD.h < .35 && !Pt.asaD.solta && c.v > 20 && R() < .16) fa(sp.comp / 2 - .2, (R() - .5) * sp.larg * .7, 3, .5); const mot = Pt.carenagem ? (Pt.carenagem.solta ? 0 : Pt.carenagem.h) : 1; if((c.dano > .55 || mot < .4) && !c.fogo && c.v > 1 && R() < .4) joga(-sp.b * 1.05, 0, .3, 1.5, 2, .4, 4.6, mot < .2 ? PO.motor : [.42, .42, .44], .45); } else if(c.dano > .55 && !c.fogo && c.v > 1 && R() < .4) joga(-sp.b * 1.05, 0, .3, 1.5, 2, .4, 4.6, [.42, .42, .44], .45);
  }
  /* o ponto (x, y) do mundo em (s, d) da pista, partindo do índice conhecido do carro */
  local(x, y, i, o){ const P = this.P, T = this.M.T; let b = mod(i * T.F, T.N), m = 1e18; for(let q = -5; q <= 5; q++){ const j = mod(i * T.F + q, T.N), dx = x - T.X[j], dy = y - T.Y[j], d = dx * dx + dy * dy; if(d < m){ m = d; b = j; } } const h = T.hd[b], dx = x - T.X[b], dy = y - T.Y[b], cs = Math.cos(h), sn = Math.sin(h); o.s = b * T.ds + dx * cs + dy * sn; o.d = -dx * sn + dy * cs; return o; }
  altura(x, y, c){ const o = this.local(x, y, c.i, this.oL || (this.oL = {})); return this.M.T.altura(o.s, o.d); }

  /* ── um quadro ── */
  quadro(lista, foco, alfa, dt){
    const M = this.M, S = this.S, P = this.P, T = M.T; if(!M || this.caiu || !foco) return; const t0 = performance.now(); this.t += dt; const w = S.amb && S.amb.w || 0; const cam = M.cam.position; this.tempo(w, dt);
    let fr = this.carros.get(foco) || this.novo(foco, { lado: 1024 }); const piscar = Math.floor(this.t * 4.2) % 2, noite = M.amb.noite || 0;
    const O = this.oC || (this.oC = {}); const vis = [];
    for(const c of lista){
      let r = this.carros.get(c); if(!r) r = this.novo(c, { lado: 1024 }); const some = !!c.recolhido; if(some){ if(r.vis !== false){ r.k.ver(false); r.vis = false; } r.d = 1e9; continue; }
      const x = c.px + (c.x - c.px) * alfa, y = c.py + (c.y - c.py) * alfa, psi = c.ppsi + ang(c.psi - c.ppsi) * alfa; this.local(x, y, c.i || 0, O); assento(T, x, y, psi, O.s, O.d, r.m); if(c.box) r.m.elements[13] += Equipe.sobe(c, S, this.op.ano || 2000); r.y = r.m.elements[13]; r.d = Math.hypot(x - cam.x, r.y - cam.y, -y - cam.z); const v = c.vx != null ? c.vx : c.v, e = r.e; e.x = x; e.y = y; e.psi = psi; e.s = O.s; e.d = O.d; e.m4 = r.m; e.v = Math.abs(v) < .02 ? 0 : v; e.ax = c.simE ? c.simE.tx : c.ax || 0; e.ay = c.simE ? c.simE.ty : c.ay || 0; e.mole = r.mole || (r.mole = C2D.Sim ? C2D.Sim.mole(c.sp) : 1); e.delta = c.delta || 0; e.vx = v * Math.cos(psi) - (c.vy || 0) * Math.sin(psi); e.vy = v * Math.sin(psi) + (c.vy || 0) * Math.cos(psi); e.t = this.t; e.fora = c.piso === C2D.PISO.GRAMA || c.piso === C2D.PISO.BRITA;
      r.brasa = lim(r.brasa + ((c.freio || 0) * Math.max(0, v - 14) / 60 * 1.5 - .42 * r.brasa) * dt, 0, 1); e.brasa = r.brasa; e.luz = w > .3 || (S.vsc || S.sc) && c.fam === 'aberto' ? piscar : c.fam !== 'aberto' && c.freio > .05 ? 1 : c.fam === 'aberto' && c.ers && c.v > 70 && c.acel > .9 && c.ers.ligado === false ? piscar * .6 : 0; e.farol = noite > .3 || w > .35 ? 1 : 0; e.chuva = w > .3; e.trava = c.travF; const rp = c.sp.rpm ? lim(c.rpm / c.sp.rpm, 0, 1) : 0; e.led = [lim((rp - .62) / .36, 0, 1), rp > .985 ? piscar : 0]; if(c.partes){ const p = c.partes; let sem = null; for(const k of ['FE', 'FD', 'TE', 'TD']) if(p[k] && p[k].solta) (sem = sem || {})[k] = true; e.sem = sem; { let t = null; for(const k of ['FE', 'FD', 'TE', 'TD']) if(p[k] && !p[k].solta && p[k].h < .6) (t = t || {})[k] = 1 - p[k].h / .6; e.torto = t; e.furo = c.furo; } e.perda = (p.asaD && p.asaD.solta || p.bico && p.bico.solta ? 1 : 0) + (p.asaT && p.asaT.solta ? 2 : 0); }
      if(c.marcasDano){ let s = c.marcasDano.length; for(const q of c.marcasDano) s += q.r; if(s !== (r.somaM || 0)){ r.somaM = s; r.k.amassar(c.marcasDano, c.fam === 'fechado'); } }
      if((c.mascara || '') !== (r.masc || '')){ r.masc = c.mascara || ''; r.k.faltar(bitsDe(r.masc)); }
      if(r.vis !== true){ r.k.ver(true); r.vis = true; } this.guarda.pneu(r.k, c, this.op.sk, this.op.ano); vis.push(r);
    }
    /* detalhe pela distância: o modelo cheio (com mãos e volante) é só o do carro em foco; de perto o médio não se distingue dele */
    vis.sort((a, b) => a.d - b.d); const tele = this.modo === 'tv' || this.modo === 'heli' ? Math.max(1, 34 / Math.max(6, M.cam.fov)) : 1; for(const r of vis){ const d = r.d / tele, at = r.k.nivel, n = r === fr ? 0 : d < (at === 1 ? 95 : 80) ? 1 : 2; if(n !== at) r.k.usar(n); r.k.por(r.m, r.e, dt); }
    /* a câmera */
    const C = this.cams.andar(dt, foco, fr.k, fr.e, this.tras), piloto = C.id === 'piloto'; if(fr.k.vidro) fr.k.vidro.visible = !piloto; fr.k.esconder(piloto ? 1 << 14 | 1 << 15 : 0); this.cam.x = M.cam.position.x; this.cam.y = -M.cam.position.z; if(!this.cam.ok){ C.corte = true; this.cam.ok = true; }
    if((piloto || C.id === 'camt') && this.t - (this.tT || 0) > .03){ this.tT = this.t; const n = S.carros.length, pt = foco.sp.rpm || 12000, tipo = fr.k.m.vivo || 'hoje', tq = foco.comb != null && S.tanque < Infinity ? foco.comb : null; this.pv.desenha({ tipo, m: foco.re ? 'R' : foco.vx < .3 ? 'N' : String(foco.marcha || 1), v: Math.round(Math.max(0, foco.vx || 0) * 3.6), p: foco.pos ? 'P' + foco.pos : 'P' + n, n: String(Math.max(1, Math.min(S.tipo === 'corrida' && S.N || 1e9, (foco.voltas || 0) + 1))), ...this.carga(foco, S), giro: (foco.rpm || 0) / pt, max: pt, comb: tq, turbo: /turbo/i.test(foco.sp.motorTipo || '') || this.op.sk === 'f1' && this.op.ano >= 1980 && this.op.ano <= 1988 && fr.k.m.info.volante.painel === 'tag' ? .2 + 2.4 * lim(foco.acel || 0, 0, 1) * lim((foco.rpm || 0) / pt * 1.5 - .3, 0, 1) : null }); }
    G.uTela.value = C.id === 'tv' || C.id === 'heli' ? Math.max(1, M.cam.position.distanceTo(C.foco) - 5) : 0;
    this.safety(dt); this.equipe.andar(this, vis); if(this.semA !== S.luzes || this.estA !== S.estado){ this.semA = S.luzes; this.estA = S.estado; M.cenario.semaforo(S.estado === 'luzes' ? S.luzes || 0 : 0); }
    if(this.linha && !this.op.assistir) this.traj.andar(T, S, foco, fr.e.x, fr.e.y); else this.traj.o.visible = false;
    if(!this.ensaio) this.risco.andar(dt, vis); if(this.risco.abalo > .01){ const a = this.risco.abalo * .16 * (this.cams.balanco == null ? 1 : this.cams.balanco); M.cam.position.x += Math.sin(this.t * 71) * a; M.cam.position.y += Math.sin(this.t * 89 + 1) * a; }
    this.nuvens.andar(dt, M.cam.position); this.marcas3.andar(); this.chuva.andar(dt, this.cams.vel, this.cams.coberta() ? 0 : this.chove || 0, M.cam.fov); this.destrocos.andar(this.ensaio || S.detritos, this.oPiso || (this.oPiso = (x, y) => this.pisoLivre(x, y)), this.oDono || (this.oDono = id => { for(const r of this.carros.values()) if(r.c.id === id) return r.k; return null; })); this.lampadas(M.cam.position, C.foco);
    const cen = this.tmp[0].set(0, .62, 0).applyMatrix4(fr.m); M.quadro(dt, C.foco, { corte: C.corte, esconde: this.semReflexo(fr, vis), centro: cen, movimento: dt > 0 ? C.movimento * (this.op.borrao === false ? 0 : 1) / (this.ritmo || 1) : 0, foco: M.q.focoTV === false ? null : C.dof, tele: tele > 1.2 });
    this.tempos.length = 0; this.msJS = (this.msJS || 0) * .95 + (performance.now() - t0) * .05;
  }
  pisoLivre(x, y){ const T = this.M.T, q = T.perto(x, y, 60); return q && Math.abs(q.d) < this.P.meia + 14 ? T.altura(q.i * T.ds, q.d) : this.M.chao.piso(x, y); }
  /* chuva e pista molhada acompanham a sessão; o céu troca quando o tempo vira de verdade */
  tempo(w, dt){
    const M = this.M; G.uMolhado.value += (w - G.uMolhado.value) * Math.min(1, dt * .8 + (this.pronto ? 0 : 1)); const cl = this.S.clima, ch = this.S.chovendo != null ? this.S.chovendo : w > .3 ? w : 0; this.chove = (this.chove || 0) + (ch - (this.chove || 0)) * Math.min(1, dt * .7 + (this.pronto ? 0 : 1)); G.uChuva.value = this.chove;
    const quer = w > .35 ? true : w < .18 ? false : this.chuvoso; if(quer !== this.chuvoso && !this.trocando && !M.tema.noite){ this.trocando = true; const a = ambienteDe(this.P, M.tema, { molhado: quer ? 1 : w > .1 ? .2 : 0, semente: this.op.semente }); this.chuvoso = quer; M.trocarCeu(a).catch(() => {}).then(() => { this.trocando = false; }); }
  }
  /* à noite, os refletores mais perto da câmera iluminam de verdade */
  lampadas(p, f){
    const l = this.M.cenario && this.M.cenario.lampadas; if(!l || !l.length || !(this.M.amb.noite > .3)){ G.uLampN.value = 0; return; } const d = l.map(q => [Math.min(Math.hypot(q[0] - p.x, q[2] - p.z), Math.hypot(q[0] - f.x, q[2] - f.z) + 6), q]).sort((a, b) => a[0] - b[0]), n = Math.min(10, d.length); for(let i = 0; i < n; i++) G.uLamp.value[i].set(d[i][1][0], d[i][1][1], d[i][1][2], d[i][1][3]); G.uLampN.value = n;
  }
  montarSC(){ const c = { sp: { comp: 4.6, larg: 1.95, estilo: 'safety-car' }, cor: '#cfd3d9', eq: 'SC', id: 'SC', num: null, marcas: [], pintura: { c: ['#cfd3d9', '#1d1f23', '#c8141c'], d: [] }, capCor: '#e8e8e8' }; this.sc = this.novo(c, { lado: 1024, est: 'safety-car' }); this.carros.delete(c); this.sc.k.ver(false); this.sc.vis = false; }
  /* o que a lataria não reflete: o próprio carro e quem está longe (some num espelho deste tamanho e custa caro) */
  semReflexo(fr, vis){ const l = this.oEsc || (this.oEsc = []); l.length = 0; l.push(fr.k.g); for(const r of vis) if(r !== fr && Math.hypot(r.m.elements[12] - fr.m.elements[12], r.m.elements[14] - fr.m.elements[14]) > 26) l.push(r.k.g); return l; }
  /* o safety car à frente do líder, como no 2D (a posição dele, scS, também é lida pela tela) */
  safety(dt){
    const S = this.S, P = this.P, ativo = !!(S.sc && !S.bandeira) || S.estado === 'lancada'; this.scVis = lim((this.scVis || 0) + (ativo ? 2 : -.5) * dt, 0, 1); if(this.scVis <= 0){ this.scS = null; if(this.sc && this.sc.vis){ this.sc.k.ver(false); this.sc.vis = false; } return; }
    const lid = S.estado === 'lancada' ? S.carros.reduce((a, c) => !a || c.sTot > a.sTot ? c : a, null) : S.lider; if(ativo && lid){ const al = lid.sTot + 14 + Math.min(12, lid.v * .3), av = this.scL === lid ? lim(lid.sTot - this.scL0, 0, 90) : 0; this.scL = lid; this.scL0 = lid.sTot; const q = (this.scS || 0) + av; this.scS = this.scS == null || Math.abs(al - q) > 90 ? al : q + (al - q) * Math.min(1, dt * 2.5); this.scV = lid.v; } else if(this.scS != null){ this.scV = Math.min(70, (this.scV || 30) + 18 * dt); this.scS += this.scV * dt; } if(this.scS == null) return;
    if(!this.sc) this.montarSC(); if(!this.sc.vis){ this.sc.k.ver(true); this.sc.vis = true; }
    const L = P.L, u = mod(this.scS, L) / P.ds, i = Math.floor(u) % P.n, j = (i + 1) % P.n, f = u - Math.floor(u), x = P.linha.x[i] + (P.linha.x[j] - P.linha.x[i]) * f, y = P.linha.y[i] + (P.linha.y[j] - P.linha.y[i]) * f, k = (i + 3) % P.n, l = (i + 4) % P.n, h0 = Math.atan2(P.linha.y[k] - P.linha.y[i], P.linha.x[k] - P.linha.x[i]), h1 = Math.atan2(P.linha.y[l] - P.linha.y[j], P.linha.x[l] - P.linha.x[j]), hd = h0 + ang(h1 - h0) * f; const O = this.local(x, y, i, {}); assento(this.M.T, x, y, hd, O.s, O.d, this.sc.m); if(!this.sc.vis){ this.sc.k.ver(true); this.sc.vis = true; } this.sc.k.por(this.sc.m, { v: this.scV || 0, delta: 0, t: this.t, luz: 1, farol: .8 + .8 * (Math.floor(this.t * 6) % 2), giro: Math.floor(this.t * 5) % 2 }, dt);
  }
  fim(){ this.cv.removeEventListener('webglcontextlost', this.perdeu); if(this.risco) this.risco.fim(); for(const x of ['nuvens', 'marcas3', 'chuva', 'traj', 'destrocos', 'equipe', 'guarda']) if(this[x]) this[x].fim(); this.pv && this.pv.fim(); if(this.M){ this.M.oficina && this.M.oficina.fim(); this.M.fim(); const g = this.M.r.getContext(), e = g.getExtension('WEBGL_lose_context'); if(e && !this.caiu) e.loseContext(); } this.carros.clear(); this.M = null; }
}
