import { cena, monta } from './epo.mjs'; import { svg } from './leva2.mjs';
const ric = v => async () => { const C = await cena('fr_ric', 'v_fr_ric.json'); return monta(C, v === '1970' ? [['m', 3190, 5842 + 2560]] : [['m', 3190, 5842 + 385], ['p', [-385, 172], [-398, 198], [-382, 221], [-345, 231], [-300, 230], [-255, 220]], ['m', 2510, 2560]], { s: 6 }); };
const spa83 = async () => { const C = await cena('be', 'v_spa.json'); return monta(C, [['m', 6850, 7004 + 6545], ['p', [-159, 775], [-163, 793], [-179, 808], [-186, 828], [-190, 846], [-181, 864], [-184, 884]]], { s: 5 }); };
const wat60 = async () => { const C = await cena('us_wat', 'v_us_wat.json'), em = (x, y) => { let m = 1e9, k = 0; C.m.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if(d < m){ m = d; k = i; } }); return k * C.P.ds; }; return monta(C, [['m', em(72, -120), C.P.L + em(230, -575)], ['p', [185, -535], [160, -478], [138, -390], [110, -280], [88, -190]]], { s: 8 }); };
const IGUAL = 'quase o mesmo traçado de hoje; só detalhes mudaram';
export const LEVA = [
 { id: 'sg', v: '2008', anos: [[2008, 2012]], of: 5067, sent: 'anti', arq: 'Singapore street circuit 2008.svg', faz: svg('sg', 'Singapore_street_circuit_2008.svg', 0, 5067) },
 { id: 'sg', v: '2015', anos: [[2013, 2022]], of: 5065, sent: 'anti', arq: 'Singapore Street Circuit 2015.svg', faz: svg('sg', 'Singapore_Street_Circuit_2015.svg', 0, 5065) },
 { id: 'be_zol', v: '1973', anos: [[1963, 1974]], of: 4220, sent: 'hor', arq: 'Circuit Zolder-1973-1974.svg', faz: svg('be_zol', 'Circuit_Zolder-1973-1974.svg', 0, 4220) },
 { id: 'be_zol', v: '1975', anos: [[1975, 1985]], of: 4262, sent: 'hor', arq: 'Circuit Zolder-1975-1985.svg', faz: svg('be_zol', 'Circuit_Zolder-1975-1985.svg', 0, 4262) },
 { id: 'fr_mag', v: '1992', anos: [[1989, 2002]], of: 4250, sent: 'hor', arq: 'Circuit de Nevers Magny-Cours (1992-2002).svg', faz: svg('fr_mag', 'Circuit_de_Nevers_Magny-Cours_1992-2002_.svg', 0, 4250) },
 { id: 'es_jer', v: '1985', anos: [[1985, 1991]], of: 4218, sent: 'hor', arq: 'Circuito de Jerez (1985-1992).svg', faz: svg('es_jer', 'Circuito_de_Jerez_1985-1992_.svg', 0, 4218) },
 { id: 'pt_est', v: '1994', anos: [[1994, 2100]], of: 4182, sent: 'hor', arq: 'Estoril track map.svg', faz: svg('pt_est', 'Estoril_track_map.svg', 0, 4349) },
 { id: 'pt_est', v: '1972', anos: [[1972, 1993]] },
 { id: 'es_cat', v: '2004', anos: [[2004, 2006]], of: 4627, sent: 'hor', arq: 'Catalunya (2004-2006).svg', faz: svg('es_cat', 'Catalunya_2004-2006_.svg', 0, 4627) },
 { id: 'es_cat', v: '1991', anos: [[1991, 2003]], nota: IGUAL },
 { id: 'mc', v: '1986', anos: [[1986, 2002]], nota: IGUAL },
 { id: 'ca_ste', v: '1996', anos: [[1996, 2001]], nota: IGUAL },
 { id: 'us_wat', v: '1971', anos: [[1971, 1974]], nota: IGUAL },
 { id: 'jp_suz', v: '1987', anos: [[1962, 2002]], nota: IGUAL },
 { id: 'us_wat', v: '1956', anos: [[1956, 1970]], of: 3781, sent: 'hor', osm: 1, faz: wat60 },
 { id: 'fr_ric', v: '1970', anos: [[1970, 1985]], of: 5810, sent: 'hor', osm: 1, faz: ric('1970') },
 { id: 'fr_ric', v: '1986', anos: [[1986, 2001]], of: 3813, sent: 'hor', osm: 1, faz: ric('1986') },
 { id: 'be', v: '1983', anos: [[1979, 2006]], of: 6940, sent: 'hor', osm: 1, faz: spa83 },
];
