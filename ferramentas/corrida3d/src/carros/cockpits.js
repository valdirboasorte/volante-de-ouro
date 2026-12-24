/* Corrida 3D: o que cada Fórmula 1 tinha diante do piloto. Volante, painel e borboletas mudam de carro para carro:
   ponteiros até 1987, cristal líquido no painel depois, e de 1996 em diante tudo passou para o volante. */
import { M } from './kit.js';
const tem = (l, id) => (' ' + l + ' ').includes(' ' + id + ' ');
/* câmbio por borboletas: a Ferrari em 1989, a Williams em 1991, quase todos até 1995 */
const BORB = 'f640 f641 f643 f92a f93a f412t1 fw14b fw15c fw16 mp47 mp48 mp49 b193 b194 l107 j193 ty022 fa14 js39 c12 m193 s941 lh93';
/* mostrador digital no painel; os outros até 1990 ainda usavam ponteiro */
const DIGITAL = 'fw11 fw12 fw13 fw14b fw15c fw16 l99t l100t l101 l102 l107 mp44 mp45 mp46 mp47 mp48 mp49 f640 f641 f643 f92a f93a f412t1 b188 b190 b191 b192 b193 b194 cg901 j191 j193 c12 ty019 ty022 js37 js39 fa13 fa14 bt60 lh93 m192 m193 s941 pr01 lc89 da190';
/* a telinha foi para dentro do volante: Ferrari em 1996, os outros a partir de 1997 e 98 */
const TELINHA = 'f310 f310b f300 f399 f12000 f2001 mp412 mp413 mp414 mp416 b197 b198 b201 fw20 fw21 fw22 fw23 j199 ej11 c17 c19 c20 ap01 ap03 ap04 a19 a21 a22 sf02 sf3 r1 r2 m01 ps01 bar01 bar02 bar03 ty026 m198';
const PERSONAL = 'mp41 mp42 mp43 mp44 mp45 mp46 mp47 mp48 l98t l99t l100t l101 fw10 fw11 fw12 tg184';
/* até 1969 o miolo do volante leva o emblema do carro (as marcas de volante só vieram depois): [cor do disco, letreiro, cor da letra, desenho] */
const MIOLO = [[/^(f\d|fd50|d50|f156)/, ['#f0c419', 'Ferrari', '#121315']], [/^l\d/, ['#f0c419', 'LOTUS', '#0e4a2c']], [/^w196/, ['#121315', '', '#d9dcdf', 'estrela']], [/^(m250|a6g|m4clt)/, ['#1c2f6b', '', '#d3222a', 'tridente']], [/^t\d/, ['#0f3f2b', 'COOPER', '#f3f2ee']], [/^p(15|25|48|57|261|83|133|139)/, ['#10362b', 'BRM', '#f3f2ee']], [/^p(718|804)/, ['#121315', 'PORSCHE', '#e6c35a']], [/^ra/, ['#c4161e', 'HONDA', '#f3f2ee']], [/^bt/, ['#0f3f2b', 'BRABHAM', '#e6c35a']], [/^ms/, ['#1668b8', 'MATRA', '#f3f2ee']], [/^m\d/, ['#121315', 'McLaren', '#f07a10']], [/^a158/, ['#f3f2ee', 'ALFA ROMEO', '#8f1217']], [/^vanw/, ['#0f3627', 'Vanwall', '#f3f2ee']], [/./, ['#2a2c30', '', '#c9ccd0']]];
export function cockpitDe(id, F){
  if(F.era >= 7) return Object.assign({ tipo: 'f1', pal: true, marca: 'momo', painel: null }, F.vol || {}); const novo = F.era >= 5, telinha = F.era >= 6 || tem(TELINHA, id), pal = id !== 'fg01' && (novo || tem(BORB, id)), dig = novo || tem(DIGITAL, id), o = { tipo: telinha ? 'f1d' : dig || pal ? 'f1c' : 'f1a', pal, marca: tem(PERSONAL, id) ? 'personal' : 'momo', painel: telinha ? null : dig ? 'digital' : id === 'mp42' || id === 'mp43' ? 'tag' : 'ponteiros' };
  /* botões no miolo: [y, z, raio, cor]. Rádio primeiro; ponto morto, bebida e mistura depois */
  o.bot = o.tipo === 'f1a' ? [[.055, .001, .0092, M.LUZR]] : novo ? [[.058, .010, .0078, M.LUZR], [.058, -.012, .0072, M.OURO], [-.058, .010, .0078, M.LUZB], [-.058, -.012, .0072, M.BRANCO], [.024, -.050, .0066, M.C1], [-.024, -.050, .0066, M.LUZR]] : pal ? [[.057, .009, .0080, M.LUZR], [-.057, .009, .0080, M.LUZB], [.054, -.013, .0066, M.OURO], [-.054, -.013, .0066, M.BRANCO]] : [[.057, .003, .0086, M.LUZR], [-.057, .003, .0078, M.OURO]];
  if(F.era <= 1) Object.assign(o, { tipo: F.era ? 'couro' : 'madeira', pal: false, painel: 'ponteiros', marca: MIOLO.find(([re]) => re.test(id))[1] }); return Object.assign(o, F.vol || {});
}
