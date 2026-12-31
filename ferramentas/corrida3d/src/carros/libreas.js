/* Corrida 3D: as pinturas dos carros reais, uma por equipe e temporada. p é o Pincel (librea.js).
   As cores e os lugares dos adesivos vêm de fotos dos próprios carros (lista em CREDITOS.md). */
import { claro } from './claro.js';
import { junta } from './junta.js';
import { L80 } from './libreas80.js';
import { L90 } from './libreas90.js';
import { L95 } from './libreas95.js';
import { L02 } from './libreas02.js';
import { L09 } from './libreas09.js';
import { L17 } from './libreas17.js';
import { L22 } from './libreas22.js';
import { L60 } from './libreas60.js';
import { L50 } from './libreas50.js';
import { L70 } from './libreas70.js';
import { LPQ } from './libreaspeq.js';
export const LIBREAS = {
  /* equipe sem pintura própria ainda: as cores, o desenho e as marcas que o jogo já tem, postos nos lugares do carro real */
  padrao: { le: 1, f(p){
    const cs = p.d.cs, k = i => cs[Math.min(i, cs.length) - 1] || cs[0], F = p.F, ee = F.ee, d0 = F.casco.topo[0][0], d1 = F.fim || ee + .5, X = f => d0 + (d1 - d0) * f, ms = p.d.marcas || [], pr = '#141517';
    p.tudo(cs[0]); p.tudo(pr, 'asaDb', 'plDi', 'plTi', 'viga', 'vigar'); if(!p.d.des || !p.d.des.some(t => t.f === 'asas')) for(const r of ['asaT', 'asaTr']) p.elT(k(2), 0, r);
    for(const t of p.d.des || []){ const c = k(t.k), a = t.a, b = t.b;
      if(t.f === 'faixa') p.espinha(c, Math.min(.16, (a != null ? a : .12) * .9)); else if(t.f === 'faixas') p.espinha(c, ((b != null ? b : .24) - (a != null ? a : .1)) * .7, -3, 9, (a != null ? a : .1) * .7);
      else if(t.f === 'lados'){ p.tudo(c, 'pod'); p.abaixo(c, [[d0, .22], [0, .33], [F.pod.topo[0][0], p.v(F.pod.topo, 9) + .02], [4, .42]]); } else if(t.f === 'bordas') p.abaixo(c, [[d0 - 1, .20], [0, .20], [1, .17], [4, .17]]);
      else if(t.f === 'tras') p.tras(c, X(1 - (a != null ? a : .3)), -.35); else if(t.f === 'frente') p.frente(c, X(a != null ? a : .2)); else if(t.f === 'flecha') p.frente(c, X(a != null ? a : .34), .5);
      else if(t.f === 'meio') for(const q of ['casco', 'capo', 'pod']) p.lado(q, c, [[X(a != null ? a : .4), 0], [X(a != null ? a : .4), 1.1], [X(b != null ? b : .55), 1.1], [X(b != null ? b : .55), 0]]);
      else if(t.f === 'chevron') p.tras(c, X(a != null ? a + .12 : .48), -.7); else if(t.f === 'diag') p.tras(c, X(.5), .8); else if(t.f === 'asas') p.tudo(c, 'asaD', 'asaT', 'asaTr', 'plT', 'plD'); }
    const m = i => ms.length ? ms[i % ms.length] : null, poe = (f, corpo, id, u, v, l) => { if(!id) return; const [a, b, zb, zt] = p.lugar(corpo), d = a + (b - a) * u, z = zb(d) + (zt(d) - zb(d)) * v; f.call(p, id, u, v, l, p.tom(id, p.corEm(corpo, d, z))); };
    poe(p.P, 'pod', m(0), .46, .50, .95); if(ms.length > 1) poe(p.K, 'capo', m(1), .42, .46, .62); if(ms.length > 2) poe(p.S, 'casco', m(2), .40, .50, .34); if(ms.length > 3) poe(p.P, 'pod', m(3), .90, .30, .20);
    const topo = d => p.corEm('casco', d, p.v(F.casco.topo, d) - .002), ta = p.d.des && p.d.des.some(t => t.f === 'asas') ? k(2) : cs[0], nb = topo(d0 + .5), esc = claro(nb) ? '#101214' : '#ffffff';
    p.N('#', .26, .17, { cor: esc, larg: 'condensed' }); if(ms.length) p.N(m(0), .62, .26, p.tom(m(0), topo(.05))); if(ms.length > 1) p.N(m(1), .10, .12, p.tom(m(1), topo(d0 + .15)));
    if(ms.length) p.AT(m(0), .62, p.tom(m(0), ta)); if(ms.length > 2) p.AD(m(2), .34, Object.assign({ v: .42 }, p.tom(m(2), ta))); p.PT('#', .55, .24, .20, { cor: claro(ta) ? '#101214' : '#ffffff', larg: 'condensed' }); if(ms.length) p.PT(m(ms.length > 1 ? 1 : 0), .55, .72, .30, p.tom(m(ms.length > 1 ? 1 : 0), ta)); if(ms.length > 3) p.PD(m(3), .45, .55, .30, p.tom(m(3), ta));
  } },
  williams91: { c: ['#0b1c96', '#f3f2ee', '#ffd400'], aro: '#1b1c1e', f(p){
    const az = '#0b1c96', am = '#ffd400', br = '#f3f2ee', vm = '#d3151b', pr = '#121315', lab = { f: 'serif', peso: 700, cor: br };
    p.tudo(az, 'casco', 'capo', 'pod', 'peitoF', 'plT'); p.tudo(pr, 'asaD', 'asaDb', 'plD', 'plDi', 'plTi', 'viga', 'vigar'); p.tudo(br, 'asaT', 'asaTr');
    /* amarelo em cima da célula e na tampa do motor, com filete branco e vermelho */
    p.cima('casco', am, [[.03, 0], [.045, .06], [.10, .13], [.20, .19], [.34, .24], [.95, .24], [.95, 0]]); p.lado('casco', am, [[.30, .90], [.33, .47], [.36, .43], [.78, .43], [.93, .50], [1.3, .60], [1.4, .9]]);
    p.lado('casco', br, [[.33, .425], [.79, .425], [.94, .495]], { linha: .008 }); p.lado('casco', vm, [[.33, .418], [.79, .418], [.95, .488]], { linha: .006 });
    p.lado('capo', am, [[1.2, .61], [1.40, .61], [2.7, .583], [3.2, .56], [3.2, 1.2], [1.2, 1.2]]); p.tudo(am, 'peitoF'); p.em('peitoF', g => { g.fillStyle = az; g.fillRect(-1, -.60, 2, 1); });
    p.lado('capo', br, [[1.2, .603], [1.40, .603], [2.7, .576], [3.2, .553]], { linha: .009 }); p.lado('capo', vm, [[1.2, .596], [1.40, .596], [2.7, .569], [3.2, .546]], { linha: .006 });
    /* branco nas laterais, com filete vermelho na divisa */
    p.cima('pod', br, [[1.13, .31], [1.42, .69], [1.42, 1.2], [3.2, 1.2], [3.2, .19]]); p.lado('pod', br, [[1.42, .47], [1.44, .05], [3.2, .05], [3.2, .47], [2.4, .60]]); p.lado('pod', vm, [[1.437, .455], [1.443, .06]], { linha: .006 });
    p.logo('canon', 'pod', 1.83, .285, .74, { cor: vm }); p.texto("Labatt's", 'pod', 1.27, .245, .23, lab); p.forma('folha', 'pod', 1.265, .325, .062, { cor: vm, borda: [br, .003] });
    p.logo('camel', 'capo', 1.86, .815, .40, { cor: az }); p.forma('camelo', 'capo', 1.86, .72, .13, { cor: az }); p.logo('camel', 'casco', .62, .565, .29, { cor: az }); p.forma('camelo', 'casco', .62, .49, .11, { cor: az });
    p.logo('elf', 'capo', 1.57, .535, .30, { ext: 'b', cor: br }); p.logo('renault-w', 'capo', 2.24, .515, .62, { cor: br }); p.logo('goodyear', 'capo', 2.45, .625, .26, { cor: az }); p.texto("Labatt's", 'casco', .80, .25, .46, lab); p.texto('Mansell', 'casco', 1.17, .475, .11, { it: 1, peso: 600, cor: br });
    p.solto('capo', 1.545, .70, {}, g => { g.fillStyle = br; g.fillRect(-.085, -.075, .17, .15); g.fillStyle = '#1b3fae'; g.fillRect(-.078, -.068, .078, .136); g.fillStyle = vm; g.fillRect(0, -.068, .078, .136); g.fillStyle = br; g.beginPath(); g.moveTo(-.03, -.05); g.lineTo(.045, -.03); g.lineTo(.02, .05); g.lineTo(-.05, .03); g.closePath(); g.fill(); });
    /* bico, de quem olha de frente */
    const n = { cima: 1, fr: 1 }; p.numero('casco', -.55, 0, .17, { ...n, cor: '#e2231a', borda: [br, .009], larg: 'expanded' }); p.logo('elf', 'casco', -.33, 0, .22, { ...n, ext: 'b', cor: br }); p.logo('renault-w', 'casco', -.19, 0, .29, { ...n, cor: br }); p.texto("Labatt's", 'casco', -.06, 0, .27, { ...n, ...lab });
    p.texto('MAGNETI', 'casco', -.715, 0, .115, { ...n, cor: br, peso: 800 }); p.texto('MARELLI', 'casco', -.752, 0, .115, { ...n, cor: br, peso: 800 }); p.texto('W', 'casco', -.84, 0, .04, { ...n, cor: am, peso: 800 });
    /* asas */
    p.faixaAsa('asaD', br, -.95, -.79); for(const y of [-.36, .36]) p.naAsa('asaD', 'canon', y, -.855, .40, { cor: vm }); for(const y of [-.47, .47]) p.naAsa('asaD', 'goodyear', y, -.60, .30, { cor: br });
    p.naAsa('asaT', 'canon', 0, .205, .72, { cor: vm }); p.naAsa('asaTr', 'canon', 0, .205, .72, { cor: vm }); p.faixaAsa('viga', br, -1, 1); for(const y of [-.25, .25]) p.naAsa('viga', 'canon', y, .1, .36, { cor: vm });
    p.numero('plT', 3.24, .60, .16, { cor: br }); p.texto("Labatt's", 'plT', 3.235, .755, .30, lab); p.forma('folha', 'plT', 3.235, .86, .085, { cor: vm, borda: [br, .004] });
    p.texto('Bull', 'plD', -.80, .15, .21, { f: 'serif', peso: 700, cor: br }); p.forma('estrela', 'plD', -.60, .15, .07, { cor: '#4fbf30' });
  } },
  mclaren88: { c: ['#ef2410', '#f4f3ef', '#121315'], aro: '#2a2b2e', f(p){
    const vm = '#ef2410', br = '#f4f3ef', pr = '#101114', mb = { ext: 'p', rec: [0, .40, 1, 1], cor: pr };
    p.tudo(br); p.tudo('#0c0d10', 'vidroF'); p.tudo(pr, 'plTi', 'plDi');
    /* célula: vermelho dos amortecedores ao cockpit, laterais pretas embaixo */
    p.cima('casco', vm, [[.17, 0], [.03, .10], [-.02, .19], [-.02, .5], [.93, .5], [.93, 0]]); p.lado('casco', vm, [[-.02, .9], [-.02, .1], [.93, .1], [.93, .9]]); p.lado('casco', pr, [[-.45, .02], [-.30, .245], [0, .335], [.60, .415], [1.02, .455], [1.02, .0]]);
    /* traseira vermelha em seta */
    p.lado('pod', vm, [[2.12, .0], [2.32, .50], [3.4, .50], [3.4, 0]]); p.cima('pod', vm, [[2.32, .69], [2.72, .25], [3.4, .2], [3.4, 1.2], [2.32, 1.2]]); p.cima('capo', vm, [[2.72, .5], [2.92, 0], [3.4, 0], [3.4, .5]]); p.lado('capo', vm, [[2.70, .46], [2.92, .60], [3.4, .60], [3.4, .3], [2.70, .3]]);
    /* marcas */
    p.logo('honda~1980', 'casco', -.42, 0, .115, { cima: 1, fr: 1, cor: pr }); p.solto('casco', -.42, 0, { cima: 1, fr: 1 }, g => { g.strokeStyle = pr; g.lineWidth = .006; g.beginPath(); g.roundRect(-.078, -.098, .156, .196, .012); g.stroke(); });
    p.texto('HONDA', 'casco', -.565, 0, .17, { cima: 1, fr: 1, f: 'slab', peso: 900, cor: pr }); p.numero('casco', -.70, 0, .15, { cima: 1, fr: 1, cor: '#e8200e', borda: [pr, .003], larg: 'condensed' }); p.logo('shell~1970', 'casco', -.875, 0, .085, { cima: 1, fr: 1 }); p.logo('goodyear', 'casco', -.965, 0, .09, { cima: 1, fr: 1, cor: pr });
    p.logo('marlboro', 'casco', 1.20, .50, .42, mb); p.logo('honda~1980', 'capo', 2.02, .625, .07, { cor: pr }); p.texto('POWERED by', 'capo', 2.20, .665, .15, { peso: 800, cor: pr }); p.texto('HONDA', 'capo', 2.25, .612, .27, { f: 'slab', peso: 900, cor: pr });
    p.logo('shell~1970', 'pod', 1.27, .22, .125); p.texto('Shell', 'pod', 1.80, .27, .34, { f: 'helv', peso: 700, cor: pr }); p.texto('BOSS', 'capo', 1.63, .70, .09, { peso: 700, cor: pr });
    p.texto(p.num === '12' ? 'Senna' : 'Prost', 'capo', 1.63, .745, .075, { f: 'serif', peso: 600, cor: pr });
    /* asas: aerofólio vermelho, flape branco */
    p.faixaAsa('asaT', vm, -1, .270); p.faixaAsa('asaTr', vm, -1, .270); p.logo && p.naAsa('asaT', 'marlboro', 0, .36, .56, mb); p.naAsa('asaTr', 'marlboro', 0, .36, .56, mb); p.tudo(vm, 'plT'); p.numero('plT', 3.22, .76, .17, { cor: br });
    for(const y of [-.45, .45]) p.naAsa('asaD', 'Shell', y, -.50, .27, { t: 1, f: 'helv', peso: 700, cor: pr }); p.faixaAsa('asaD', pr, -.578, -.571); p.logo('goodyear', 'plD', -.56, .13, .40, { cor: pr, rot: -4 });
    p.em('vidroF', (g, r) => { g.translate(0, (r.b0 + r.b1) / 2 + .004); p._logo(g, 'tagheuer~1984', .085, { ext: 'b', cor: br, ex: .8 }); });
  } },
  ferrari89: { c: ['#c8060c', '#111214', '#f4c60a'], aro: '#232427', f(p){
    const vm = '#c8060c', pr = '#111214', br = '#f4f3ef', am = '#ffd400', nome = p.num === '28' ? 'G.Berger' : 'N.Mansell', n = { cima: 1, fr: 1 }, oco = { cor: pr, borda: [br, .008], larg: 'condensed' };
    p.tudo(vm); p.tudo(pr, 'asaD', 'asaDb', 'plD', 'plDi', 'plT', 'plTi', 'viga', 'vigar', 'asaT', 'asaTr');
    p.numero('casco', -.31, 0, .165, { ...n, cor: vm, borda: [br, .010], larg: 'condensed' }); p.texto('EniChem', 'casco', -.075, 0, .23, { ...n, f: 'helv', peso: 700, cor: br }); p.logo('eni~1970', 'casco', .15, 0, .17, { ...n, rec: [.5, 0, 1, 1] }); p.maco('casco', .375, 0, .12, nome, n);
    p.texto('MAGNETI', 'casco', -.56, 0, .15, { ...n, cor: br, peso: 800 }); p.texto('MARELLI', 'casco', -.595, 0, .15, { ...n, cor: br, peso: 800 }); p.texto('WEBER', 'casco', -.66, 0, .15, { ...n, cor: br, peso: 900 }); p.logo('fiat~2002', 'casco', -.75, 0, .13, n); p.logo('eq-ferrari', 'casco', -.885, 0, .030, n);
    p.forma('escudo', 'pod', .60, .335, .125, { cor: '#fff', borda: [pr, .004] }); p.forma('escudo', 'pod', .60, .335, .115, { cor: am }); p.logo('eq-ferrari', 'pod', .60, .332, .075, { ext: 'p', cor: pr }); p.texto('LONGINES', 'pod', .60, .175, .29, { f: 'serif', peso: 700, cor: br });
    p.logo('eni~1970', 'pod', 1.38, .245, .28, { rec: [.5, 0, 1, 1] }); p.texto('Agip', 'pod', 1.345, .118, .13, { f: 'helv', peso: 700, cor: pr, fundo: [br, 1.1, .12] });
    p.texto('MAGNETI', 'pod', 1.86, .245, .20, { cor: br, peso: 800 }); p.texto('MARELLI', 'pod', 1.86, .195, .20, { cor: br, peso: 800 }); p.texto('WEBER', 'pod', 1.85, .120, .20, { cor: br, peso: 900 }); p.texto('speedline', 'pod', 2.10, .120, .17, { cor: br, peso: 700, it: 1 }); p.texto('SKF', 'pod', 2.28, .120, .13, { cor: br, peso: 900 });
    p.maco('capo', 1.50, .575, .27, nome); p.logo('fiat~2002', 'capo', 2.03, .572, .38);
    p.logo('goodyear', 'plT', 3.26, .815, .28, { cor: br }); p.numero('plT', 3.24, .655, .185, oco); p.solto('plT', 3.255, .935, {}, g => { g.fillStyle = br; g.fillRect(-.2, -.058, .4, .116); p._texto(g, 'Agip', .25, { f: 'helv', peso: 700, cor: pr }); });
    p.caixas('digital', 'plD', -.62, .085, .25, '#1d3bb0');
    for(const y of [-.42, .42]) p.naAsa('asaD', 'goodyear', y, -.445, .40, { cor: br }); for(const y of [-.63, .55]) p.asa('asaD', g => { g.fillStyle = am; g.fillRect(y, .73, .10, .10); }); for(const y of [-.47, .40]) p.asa('asaT', g => { g.fillStyle = am; g.fillRect(y, -.33, .07, .08); }); p.naAsa('asaT', 'goodyear', 0, .285, .40, { cor: br }); p.faixaAsa('asaTr', br, .235, .40); p.naAsa('asaTr', 'eni~1970', -.07, .29, .11, { rec: [.5, 0, 1, 1] }); p.naAsa('asaTr', 'Agip', .08, .29, .15, { t: 1, f: 'helv', peso: 700, cor: pr });
  } },
  lotus87: { c: ['#ffc60a', '#ffc60a', '#0c3a9e'], aro: '#17181a', f(p){
    const am = '#ffc60a', az = '#0c3a9e', br = '#f6f4ee', n = { cima: 1, fr: 1 }, sl = { f: 'slab', peso: 900, cor: az }, lo = { f: 'arch', larg: 'expanded', peso: 900, cor: az };
    p.tudo(am);
    p.texto('LOTUS', ['casco', 'capo'], 1.118, .560, .90, { ...lo, h: .165 }); p.logo('honda~1980', ['casco', 'capo'], 1.75, .575, .19, { cor: az }); p.texto('POWERED by', 'capo', 2.09, .640, .34, { ...sl, it: 1 }); p.texto('HONDA', ['casco', 'capo'], 2.18, .553, .52, sl);
    p.forma('camelo', 'casco', .39, .590, .25, { cor: az }); p.lado('casco', az, [[.25, .468], [.54, .468]], { linha: .005 }); p.logo('goodyear', 'capo', 1.86, .735, .33, { cor: az }); p.texto('MICROMAX', 'capo', 1.33, .690, .25, { cor: az, peso: 600 });
    p.caixa('pod', 1.763, .243, .77, .215, { cor: am, borda: [az, .012], r: .1 }, g => p._texto(g, 'DeLonghi', .60, { f: 'slab', peso: 900, cor: az, larg: 'condensed' })); p.numero('pod', .792, .262, .155, { cor: az, larg: 'semi-condensed' }); p.logo('philips~1967', 'pod', 2.32, .365, .09, { cor: az }); p.texto('Applico', 'pod', 2.33, .165, .18, { cor: az, peso: 700 }); p.texto('brembo', 'pod', 2.33, .110, .21, { cor: az, peso: 900 });
    p.caixa('pod', .80, .405, .20, .055, { cima: 0, cor: am, borda: [az, .004], r: .026 }, g => p._texto(g, 'DeLonghi', .16, { f: 'slab', peso: 900, cor: az }));
    p.texto('LOTUS', 'casco', .095, 0, .42, { ...n, ...lo, h: .085 }); p.forma('camelo', 'casco', -.15, 0, .27, { ...n, cor: az }); p.cima('casco', az, [[-.29, 0], [-.29, .17]], { linha: .005 }); p.logo('elf', 'casco', -.50, 0, .24, { ...n, ext: 'b', cor: az }); p.logo('honda~1980', 'casco', -.735, 0, .115, { ...n, cor: az }); p.texto('HONDA', 'casco', -.825, 0, .13, { ...n, ...sl }); p.logo('eq-lotus', 'casco', -.877, 0, .05, n);
    p.texto('LOTUS', 'plD', -.56, .145, .33, { ...lo, h: .075 }); p.logo('elf', 'plT', 3.02, .835, .27, { ext: 'b', cor: az });
    for(const y of [-.43, .43]) p.naAsa('asaD', '#', y, -.71, .15, { cor: az, larg: 'semi-condensed' });
    p.asa('asaT', g => { g.save(); g.translate(0, -.125); p._forma(g, 'camelo', .23, { cor: az }); g.fillStyle = az; g.fillRect(-.17, .122, .34, .004); g.restore(); }); p.naAsa('asaT', 'LOTUS', 0, .405, .88, { ...lo, t: 1, h: .125 }); p.naAsa('asaTr', 'LOTUS', 0, .405, .5, { ...lo, t: 1, h: .10 }); for(const y of [-.38, .38]) p.naAsa('asaTr', 'elf', y, .42, .14, { ext: 'b', cor: az });
  } },
  benetton92: { c: ['#ffcf08', '#0c8f35', '#1c3f9e'], aro: '#17181a', f(p){
    const am = '#ffcf08', vd = '#0a8a33', az = '#1c3f9e', br = '#f8f6f0', vm = '#d8121f', n = { cima: 1, fr: 1 }, ca = { cor: az };
    p.tudo(am); p.tudo(vd, 'pod');
    /* verde da célula, com a gota amarela em volta do cockpit e o amarelo embaixo */
    p.lado('casco', vd, [[-.13, .9], [-.13, .52], [.08, .49], [.24, .41], [.42, .27], [.62, .175], [.95, .145], [3.1, .14], [3.1, .9]], { s: 0 }); p.cima('casco', vd, [[-.13, 0], [-.15, .12], [-.10, .3], [.7, .5], [.7, 0]]);
    p.cima('casco', am, [[.37, 0], [.39, .06], [.45, .13], [.56, .185], [.75, .225], [.95, .30], [1.2, .40], [2.2, .42], [2.2, 0]]); p.lado('pod', am, [[1.05, .135], [3.1, .135], [3.1, .0], [1.05, .0]]);
    p.cima('casco', az, [[-.17, 0], [-.17, .3], [-.40, .3], [-.44, 0]]); p.lado('casco', az, [[-.17, .9], [-.13, .52], [-.20, .33], [-.36, .38], [-.44, .9]]); p.texto('AUTOPOLIS', 'casco', -.30, 0, .30, { ...n, cor: br, peso: 900 }); p.solto('casco', -.30, 0, n, g => { for(const [x, c] of [[-.055, vm], [.06, '#0a8a33']]){ g.fillStyle = br; g.beginPath(); g.arc(x, 0, .030, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, 0, .022, 0, 7); g.fill(); } });
    p.logo('camel', 'casco', -.525, 0, .22, { ...n, ...ca }); p.caixa('casco', -.70, 0, .20, .075, { ...n, cor: br, r: 0 }, g => p._logo(g, 'mobil1~1973', .17)); p.numero('casco', -.85, 0, .125, { ...n, ...ca, larg: 'condensed' }); p.logo('ford~1975', 'casco', -.965, 0, .11, n);
    p.logo('camel', 'capo', 1.73, .815, .55, ca); p.forma('camelo', 'capo', 1.42, .925, .105, ca);
    p.caixa(['capo', 'casco'], 1.775, .625, .48, .100, { cor: br, r: 0 }, g => { g.save(); g.translate(-.055, 0); p._logo(g, 'mobil1~1973', .30); g.restore(); g.fillStyle = '#111214'; g.fillRect(.135, -.038, .085, .076); g.save(); g.translate(.177, 0); p._texto(g, '1', 0, { h: .055, cor: br }); g.restore(); }); p.logo('ford~1975', ['capo', 'casco'], 2.31, .600, .30); p.texto('Power by', 'capo', 2.31, .672, .18, { f: 'serif', it: 1, peso: 700, cor: az });
    p.texto(p.nome('M'), 'casco', 1.02, .585, .16, { cor: az, peso: 800 }); p.logo('ford~1975', 'casco', 1.21, .585, .09);
    p.caixa('pod', 1.69, .350, .92, .295, { cor: vd, borda: [br, .010], r: 0 }, g => { for(const [t, y, l] of [['UNITED COLORS', -.055, .83], ['OF BENETTON.', .058, .76]]){ g.save(); g.translate(0, y); p._texto(g, t, l, { f: 'helv', peso: 700, cor: br }); g.restore(); } });
    p.texto('VIVIL', 'casco', .92, .46, .34, { cor: br, peso: 900, larg: 'expanded', h: .085 }); p.texto('Lpr', 'casco', -.62, .33, .10, ca);
    p.logo('camel', 'plD', -.74, .138, .30, ca); p.em('plTE', g => { g.fillStyle = br; g.fillRect(2.9, -.975, .6, .115); }); p.em('plTD', g => { g.fillStyle = br; g.fillRect(-3.5, -.975, .6, .115); }); p.texto('SANYO', 'plT', 3.20, .917, .29, { it: 1, peso: 900, cor: vm }); p.texto('Reporter', 'plT', 3.215, .79, .26, { cor: '#111214', peso: 800, larg: 'condensed' }); p.numero('plT', 3.285, .55, .15, { ...ca, larg: 'condensed' }); p.logo('ford~1975', 'plT', 3.13, .66, .10);
    p.faixaAsa('asaD', br, -.565, -.20); for(const y of [-.50, .50]){ p.naAsa('asaD', 'SANYO', y, -.505, .33, { t: 1, it: 1, peso: 900, cor: vm }); p.naAsa('asaD', 'goodyear', y, -.36, .28, ca); p.naAsa('asaD', 'camel', y, -.71, .36, ca); }
    p.naAsa('asaT', 'camel', 0, .275, .62, ca); p.naAsa('asaTr', 'camel', 0, .275, .52, ca); for(const y of [-.29, .29]) p.naAsa('viga', 'BENETTON', y, .10, .28, { t: 1, ...ca, peso: 900 }); p.naAsa('vigar', 'BENETTON', -.28, .10, .26, { t: 1, ...ca, peso: 900 }); p.naAsa('vigar', 'ford~1975', .28, .10, .16);
  } },
  ferrari93: { c: ['#cf1016', '#f3efe4', '#111214'], aro: '#c4161b', aroMetal: '#17181a', f(p){
    const vm = '#cf1016', br = '#f3efe4', pr = '#111214', am = '#ffd400', la = '#f0402a', n = { cima: 1, fr: 1 };
    p.tudo(vm); p.tudo(pr, 'asaD', 'asaDb', 'plD', 'plDi', 'plT', 'plTi', 'viga', 'vigar', 'asaT', 'asaTr');
    /* faixa branca que nasce no bico, contorna o cockpit e fecha atrás do motor */
    p.cima('casco', br, [[-.02, 0], [0, .06], [.07, .12], [.20, .17], [.38, .205], [.9, .23], [.9, 0]], { s: 0 }); p.lado('casco', br, [[.26, .9], [.30, .57], [.45, .525], [.80, .49], [1.18, .478], [2.6, .455], [2.6, .9]]);
    p.lado('capo', br, [[1.2, .672], [1.50, .668], [1.95, .645], [2.45, .515], [2.95, .44], [2.95, .30], [1.2, .30]]);
    for(const c of [['casco', 'capo']]) p.caixa(c, 1.47, .600, .33, .085, { cor: la, r: 0 }, g => p._texto(g, p.nome('M') || 'FERRARI', .20, { f: 'helv', peso: 700, cor: br })); p.logo('fiat~2002', ['casco', 'capo'], 2.0, .545, .34);
    p.cavalo('casco', .73, .400, .125); p.caixa('pod', 1.43, .265, .47, .070, { cor: '#1b1c1f', borda: ['#d9d3bf', .006], r: 0 }, g => p._texto(g, 'PIONEER', .40, { peso: 900, larg: 'expanded', cor: '#e9e3d0' })); p.agip('pod', 1.86, .262, .27, { p: .72 }); p.linhas(['MAGNETI', 'MARELLI'], 'pod', 2.14, .230, .15, { cor: br, e: .042 }); p.linhas(['SKF', 'arexons', 'BBS'], 'pod', 2.33, .215, .075, { cor: br, e: .036 });
    p.numero('casco', -.36, 0, .16, { ...n, cor: vm, borda: [br, .011], larg: 'condensed' }); p.agip('casco', -.115, 0, .165, { ...n, p: .92 }); p.linhas(['MAGNETI', 'MARELLI', 'WEBER'], 'casco', -.60, 0, .15, { ...n, cor: br, e: .036 }); p.logo('eq-ferrari', 'casco', -.86, 0, .035, n); p.caixa('casco', .30, 0, .17, .055, { ...n, cor: la, r: 0 }, g => p._texto(g, p.nome('M') || 'FERRARI', .12, { f: 'helv', peso: 700, cor: br }));
    p.solto('plT', 3.28, .93, {}, g => { g.fillStyle = am; g.fillRect(-.3, -.055, .6, .11); g.save(); g.translate(0, -.002); p._agipF(g, .29, null); g.restore(); }); p.logo('goodyear', 'plT', 3.29, .82, .29, { cor: br }); p.numero('plT', 3.30, .67, .15, { cor: pr, borda: [br, .008], larg: 'condensed' });
    for(const y of [-.42, .42]){ p.asa('asaD', g => { g.fillStyle = am; g.fillRect(y - .25, .65, .50, .068); g.save(); g.translate(y, .684); p._agipF(g, .20, null); g.restore(); }); p.naAsa('asaD', 'goodyear', y, -.375, .36, { cor: br }); }
    for(const y of [-.44, .34]) p.asa('asaT', g => { g.fillStyle = am; g.fillRect(y, -.10, .10, .085); }); p.faixaAsa('asaT', br, .315, .37); p.faixaAsa('asaT', la, .37, .44); p.faixaAsa('asaTr', br, .315, .37); p.faixaAsa('asaTr', la, .37, .44);
  } },
  ferrari96: { c: ['#d2141a', '#111214', '#f5d400'], aro: '#b98a2e', aroMetal: '#b98a2e', f(p){
    const vm = '#d2141a', br = '#f6f2e6', pr = '#111214', la = '#f0402a', n = { cima: 1, fr: 1 };
    p.tudo(vm); p.tudo(pr, 'asaD', 'asaDb', 'plD', 'plDi', 'plT', 'plTi', 'viga', 'vigar', 'asaT', 'asaTr');
    p.logo('shell~1970', 'pod', 1.36, .400, .25); p.texto('Asprey', 'pod', 1.76, .450, .28, { f: 'serif', peso: 600, cor: br }); p.caixa('pod', 1.79, .335, .52, .075, { cor: '#1d2c6b', borda: [br, .006], r: 0 }, g => p._texto(g, 'PIONEER', .44, { peso: 900, larg: 'expanded', cor: br })); p.linhas(['SKF   brembo   arexons   BBS'], 'pod', 1.95, .165, .50, { cor: br, peso: 700 });
    p.solto(['capo', 'casco'], 1.52, .635, {}, g => p._barras(g, .42, .10, br, 9)); p.logo('fiat~2002', 'capo', 1.50, .820, .12); p.cavalo('casco', .79, .465, .115); p.solto('casco', 1.03, .500, {}, g => { g.save(); g.translate(.02, 0); p._barras(g, .20, .048, br, 10); g.restore(); g.fillStyle = la; g.beginPath(); g.moveTo(-.135, -.024); g.lineTo(-.09, -.024); g.lineTo(-.09, .024); g.lineTo(-.112, 0); g.lineTo(-.135, .024); g.fill(); });
    p.logo('shell~1970', 'casco', -.13, 0, .19, n); p.numero('casco', -.39, 0, .13, { ...n, cor: br, borda: [pr, .003] }); p.linhas(['MAGNETI', 'MARELLI'], 'casco', -.555, 0, .15, { ...n, cor: br, e: .036 }); p.logo('fiat~2002', 'casco', -.655, 0, .15, n); p.solto('casco', -.76, 0, n, g => { for(const [x, c] of [[-.04, '#0a8a3a'], [-.0133, br], [.0133, '#d2141a']]){ g.fillStyle = c; g.fillRect(x, -.028, .027, .056); } }); p.logo('eq-ferrari', 'casco', -.865, 0, .034, n);
    p.solto('casco', .25, 0, n, g => { g.save(); g.translate(0, .02); p._barras(g, .24, .09, br, 9); g.restore(); g.fillStyle = la; g.fillRect(-.12, -.062, .24, .030); g.save(); g.translate(0, -.047); p._texto(g, p.nome('M') || 'FERRARI', .15, { cor: br, peso: 800 }); g.restore(); });
    p.em('plTE', g => { g.fillStyle = br; g.fillRect(2.9, -.875, .7, .09); }); p.em('plTD', g => { g.fillStyle = br; g.fillRect(-3.6, -.875, .7, .09); }); p.logo('shell~1970', 'plT', 3.10, .83, .075); p.texto('Shell', 'plT', 3.27, .83, .20, { f: 'helv', peso: 700, cor: '#d2141a' }); p.logo('goodyear', 'plT', 3.22, .725, .30, { cor: br }); p.linhas(['MAGNETI', 'MARELLI'], 'plT', 3.25, .625, .16, { cor: br, e: .042 });
    p.linhas(['TELECOM'], 'plD', -.46, .165, .22, { cor: br, peso: 800 }); p.texto('ITALIA', 'plD', -.41, .125, .10, { cor: br, peso: 700 }); p.faixaAsa('asaD', br, -.70, -.585); for(const y of [-.42, .42]){ p.naAsa('asaD', 'shell~1970', y - .13, -.645, .085); p.naAsa('asaD', 'Shell', y + .035, -.645, .19, { t: 1, f: 'helv', peso: 700, cor: '#d2141a' }); p.naAsa('asaD', 'goodyear', y, -.395, .36, { cor: br }); }
    p.naAsa('asaT', 'Ferrari', 0, .11, .30, { t: 1, f: 'slab', peso: 700, larg: 'condensed', cor: '#f5d400' }); for(const a of ['asaT', 'asaTr']){ p.faixaAsa(a, br, .355, .60); p.asa(a, g => { g.save(); g.translate(0, -.428); p._barras(g, .56, .085, pr, 9); for(const e of [-1, 1]){ g.fillStyle = la; g.beginPath(); g.moveTo(e * .32, -.045); g.lineTo(e * .43, -.045); g.lineTo(e * .43, .045); g.lineTo(e * .375, -.005); g.lineTo(e * .32, .045); g.fill(); } g.restore(); }); }
  } },
  ferrari01: { c: ['#d4060f', '#f4f3ef', '#111214'], aro: '#c9ccd0', aroMetal: '#c9ccd0', f(p){
    const vm = '#d4060f', br = '#f4f3ef', pr = '#111214', n = { cima: 1, fr: 1 };
    p.tudo(vm); p.tudo(pr, 'plTi', 'plDi', 'asaDb');
    p.lado('capo', br, [[1.90, .66], [1.905, 1.2], [2.38, 1.2], [2.38, .60], [2.30, .605]]); p.cima('capo', br, [[1.905, 0], [1.905, .3], [2.38, .3], [2.38, 0]]);
    p.logo('shell~1970', 'pod', 1.49, .375, .27); p.caixa('pod', 1.86, .400, .19, .13, { cor: '#0f7a4c', borda: [br, .006], r: .03 }, g => p._linhas(g, ['tic', 'tac'], .10, { cor: br, peso: 900, e: .052 })); p.caixa('pod', 1.89, .235, .29, .085, { cor: br, r: 0 }, g => { g.save(); g.translate(-.045, 0); p._texto(g, 'Fed', 0, { h: .055, cor: '#4a2a86', peso: 800 }); g.restore(); g.save(); g.translate(.068, 0); p._texto(g, 'Ex', 0, { h: .055, cor: '#f06a14', peso: 800 }); g.restore(); });
    p.logo('fiat~2002', 'capo', 2.62, .555, .17); p.cavalo('casco', .66, .525, .115); p.linhas(['MAHLE  SKF', 'brembo  BBS'], 'pod', 2.22, .200, .20, { cor: br, peso: 700, e: .035 });
    p.logo('shell~1970', 'casco', -.42, 0, .19, n); p.linhas(['MAGNETI', 'MARELLI'], 'casco', -.585, 0, .16, { ...n, cor: br, e: .038 }); p.logo('fiat~2002', 'casco', -.68, 0, .13, n); p.logo('eq-ferrari', 'casco', -.755, 0, .030, n); p.numero('casco', -.18, 0, .12, { ...n, cor: br, borda: [pr, .003] });
    p.faixaAsa('plTE', br, 0, 0); p.em('plTE', g => { g.fillStyle = br; g.fillRect(3.1, -.845, .7, .085); g.fillStyle = pr; g.fillRect(3.1, -.755, .7, .055); }); p.em('plTD', g => { g.fillStyle = br; g.fillRect(-3.8, -.845, .7, .085); g.fillStyle = pr; g.fillRect(-3.8, -.755, .7, .055); }); p.logo('shell~1970', 'plT', 3.30, .803, .07); p.texto('Shell', 'plT', 3.46, .803, .20, { f: 'helv', peso: 700, cor: vm }); p.logo('bridgestone~1983', 'plT', 3.44, .727, .32, { cor: br }); p.numero('plT', 3.30, .60, .12, { cor: pr }); p.linhas(['MAGNETI', 'MARELLI'], 'plT', 3.47, .61, .16, { cor: br, e: .042 });
    p.caixa('plD', -.47, .165, .28, .075, { cor: '#183a8c', r: .01 }, g => p._texto(g, 'TIM', .14, { cor: br, peso: 800 })); p.faixaAsa('asaD', br, -.655, .2); for(const y of [-.43, .43]){ p.naAsa('asaD', 'Shell', y, -.575, .20, { t: 1, f: 'helv', peso: 700, cor: vm }); p.naAsa('asaD', 'shell~1970', y - .15, -.575, .07); p.naAsa('asaD', 'bridgestone~1983', y, -.44, .36, { cor: pr }); p.naAsa('asaD', 'FedEx', y, -.355, .16, { t: 1, cor: '#4a2a86', peso: 800 }); }
    for(const a of ['asaT', 'asaTr']) p.faixaAsa(a, br, .195, .60);  p.naAsa('asaTr', 'marlboro', 0, .385, .55, { ext: 'p', rec: [0, .40, 1, 1], cor: pr }); p.naAsa('asaT', 'marlboro', 0, .385, .55, { ext: 'p', rec: [0, .40, 1, 1], cor: pr });
  } },
  ferrari79: { c: ['#d3121a', '#f1efe6', '#b7bec4'], aro: '#b98f45', aroMetal: '#aeb4b9', mac: '#e9e6dc', luva: '#c9b27a', f(p){
    const vm = '#d3121a', br = '#f1efe6', pr = '#111214', am = '#ffd800', az = '#12338f', ci = '#b7bec4', vd = '#0a8a3a', n = { cima: 1, fr: 1 };
    p.tudo(vm); p.tudo(ci, 'asaD', 'asaDb', 'asaT', 'asaTr', 'plD', 'plDi', 'plTi');
    /* para-brisa e beira do cockpit brancos; filete com as cores da Itália na tampa do motor */
    p.cima('casco', br, [[.02, 0], [.05, .06], [.14, .12], [.30, .18], [.60, .265], [1.0, .30], [1.0, 0]], { s: 0 }); p.lado('casco', br, [[.12, .9], [.16, .585], [.45, .60], [.70, .640], [.80, .9]]);
    for(const [z, c, l] of [[.668, br, .010], [.658, vd, .011], [.647, br, .010], [.637, vm, .010]]) p.lado('casco', c, [[.93, z], [1.72, z], [1.84, z - .035]], { linha: l });
    p.texto(p.nome('c') || 'Gilles Villeneuve', 'casco', .93, .535, .42, { it: 1, peso: 500, cor: br, larg: 'expanded', h: .032 }); p.cavalo('casco', 1.225, .530, .125); p.logo('fiat~2002', 'casco', 1.48, .535, .24);
    /* lateral: fio branco, a cunha do número e a fileira de patrocinadores */
    p.lado('pod', br, [[.02, .350], [1.70, .350]], { linha: .012 }); p.lado('pod', br, [[1.70, .356], [2.03, .39], [2.20, .53], [2.36, .69], [2.36, .05], [2.33, .05], [2.29, .12], [2.02, .12], [2.02, .255], [1.62, .344]]); p.numero('pod', 2.165, .285, .27, { cor: vm, larg: 'condensed' });
    p.caixa('pod', 1.175, .262, .19, .085, { cor: az, borda: [br, .004], r: .042 }, g => p._linhas(g, ['MAGNETI', 'MARELLI'], .15, { cor: br, e: .036 })); p.solto('pod', 1.535, .258, {}, g => p._agipF(g, .23)); p.caixa('pod', 1.15, .143, 1.66, .062, { cor: br, r: 0 }, g => { const v = [['KONI', vm, .10], ['pininfarina', az, .20], ['SCHMITTHELM', az, .19], ['CHAMPION', pr, .17], ['brembo', vm, .20], ['arexons', pr, .23], ['SKF', az, .16], ['speedline', pr, .24]]; let x = -.81; for(const [t, c, l] of v){ g.save(); g.translate(x + l / 2, 0); p._texto(g, t, l * .94, { cor: c, peso: 900, h: .036 }); g.restore(); x += l + .008; } });
    /* de cima: número em ângulo de cada lado do bico */
    for(const e of [1, -1]) p.solto('pod', -.05, .375, { cima: 1, so: e > 0 ? 'E' : 'D', rot: 0 }, (g, L) => { g.rotate(L === 'E' ? -1.05 : 1.05); p._texto(g, p.num, 0, { h: .20, cor: br, peso: 900, larg: 'condensed' }); });
    p.logo('tagheuer~1984', 'casco', -.50, 0, .13, { ...n, ext: 'b', cor: br }); p.agip('casco', -.075, 0, .115, { ...n, p: 1 }); p.naAsa('asaD', 'eq-ferrari', 0, -.90, .03);
    p.faixaAsa('asaD', am, -.80, -.70); p.naAsa('asaD', 'michelin', 0, -.755, .50, { ext: 'p', cor: az }); for(const y of [-.56, .56]) p.asa('asaD', g => { g.save(); g.translate(y, .765); p._agipF(g, .30); g.restore(); });
    p.faixaAsa('asaT', am, .30, .372); for(const y of [-.27, .27]) p.naAsa('asaT', 'MICHELIN', y, .337, .42, { t: 1, cor: az, peso: 900 }); p.tudo(vm, 'plT'); p.solto('plT', 3.285, .835, {}, g => { g.fillStyle = am; g.fillRect(-.2, -.022, .4, .046); p._texto(g, 'MICHELIN', .33, { cor: az, peso: 900, h: .030 }); }); p.solto('plT', 3.30, .725, {}, g => p._agipF(g, .22));
  } }
};
Object.assign(LIBREAS, junta('pinturas', LIBREAS, L50, L60, L70, LPQ, L80, L90, L95, L02, L09, L17, L22));
