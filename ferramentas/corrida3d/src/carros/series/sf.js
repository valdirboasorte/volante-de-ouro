/* Super Formula: os Dallara SF14 (2014 a 2018), SF19 (2019 a 2022) e SF23 (2023 em diante), com a pintura de cada equipe */
import { dsf23, dsf19, dsf14 } from './_sfcorpo.js';
import { deSF, casaSF, camSF } from './_sf.js';
import { deSF14, casa14, cam14 } from './_sf14.js';
export const SERIE = { estilos: ['sf14', 'sf19', 'sf23'], anos: [2014, 2026] };
const FICHAS = { dsf23: dsf23(), dsf19: dsf19(), dsf14: dsf14() };
export const ficha = id => FICHAS[id];
export function daGaragem(c, ano, est){ const fx = ano < 2019 ? 'dsf14' : ano < 2023 ? 'dsf19' : 'dsf23', n = +c.num || 0, eq = c.eq || '', v = ano < 2019, r = (v ? deSF14 : deSF)(eq, ano, n), pn = ano < 2016 ? 'BRIDGESTONE SF' : 'YOKOHAMA SF', o = { tcam: v ? cam14(n) : camSF(ano, n), calota: '#17181b' };
  if(r) return { ficha: fx, pneu: pn, librea: Object.assign(o, { c: r.c, aro: r.aro, f: r.f }) };
  const cs = (/lemans/i.test(eq) ? ['#1b3f9c', '#f0d020', '#f0f1f3'] : c.pintura && c.pintura.c || [c.cor || '#c8202c', '#f0f1f3', '#111317']).slice(0, 3); return { ficha: fx, pneu: pn, librea: Object.assign(o, { c: [cs[0], '#1c1d20', cs[1]], aro: '#26272a', f: p => (v ? casa14 : casaSF)(p, cs, eq) }) }; }
