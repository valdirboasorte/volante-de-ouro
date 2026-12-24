/* Corrida 3D: fichas dos carros de 2009 a 2016: pneu liso, asa dianteira de roda a roda, traseira alta e estreita e a
   carroceria limpa. O bico muda quase todo ano: alto (2009 a 2011), com degrau (2012 e 2013), de dedo ou achatado (2014)
   e curto com a ponta de polegar (2015 e 2016). */
import { M } from './kit.js';
import { RODA } from './aros.js';
import { fatias, n3, mais, cam, antena, asinha, chifre, lateral, tampa } from './fichas02.js';

/* ── bicos: [d, base, topo, meia largura] até perto do eixo ── */
const BICO = {
  /* altos: largo e chato (Ferrari, Brawn), em V de quinas altas (Red Bull), comprido e fino (McLaren) */
  larg: [[-1.06, .270, .296, .066], [-1.044, .256, .326, .098], [-.940, .262, .384, .124], [-.700, .304, .482, .146], [-.420, .352, .568, .160], [-.120, .378, .632, .172]],
  alto: [[-1.10, .372, .396, .058], [-1.084, .358, .422, .092], [-.960, .362, .470, .118], [-.700, .388, .540, .138], [-.420, .404, .598, .156], [-.120, .400, .638, .172]],
  fino: [[-1.12, .330, .354, .046], [-1.104, .318, .380, .078], [-.980, .324, .432, .106], [-.720, .358, .512, .130], [-.420, .388, .582, .152], [-.120, .392, .634, .170]],
  /* com degrau */
  degr: [[-1.10, .372, .398, .060], [-1.084, .358, .424, .096], [-.950, .362, .468, .122], [-.640, .386, .520, .142], [-.330, .400, .546, .158], [-.255, .402, .556, .162], [-.170, .400, .616, .166], [-.090, .396, .634, .171]],
  pato: [[-1.10, .390, .414, .078], [-1.084, .376, .438, .116], [-.950, .376, .474, .138], [-.640, .390, .518, .152], [-.330, .402, .546, .162], [-.255, .403, .556, .164], [-.170, .400, .618, .167], [-.090, .396, .635, .171]],
  liso: [[-1.12, .322, .346, .050], [-1.104, .310, .372, .082], [-.970, .320, .424, .110], [-.700, .356, .496, .134], [-.400, .386, .552, .152], [-.120, .390, .606, .170]],
  /* 2014: dedo, chato e o arco curto da Mercedes */
  dedo: [[-1.08, .158, .172, .016], [-1.068, .140, .206, .036], [-.940, .144, .230, .045], [-.760, .168, .272, .056], [-.650, .214, .334, .094], [-.500, .266, .416, .142], [-.310, .304, .482, .164], [-.090, .324, .548, .174]],
  aspi: [[-1.05, .128, .148, .118], [-1.034, .116, .176, .168], [-.900, .124, .240, .186], [-.640, .182, .342, .188], [-.360, .260, .454, .182], [-.090, .318, .544, .176]],
  arco: [[-.900, .150, .182, .088], [-.884, .136, .222, .148], [-.790, .154, .284, .172], [-.580, .216, .380, .176], [-.330, .278, .474, .176], [-.090, .320, .548, .175]],
  /* 2015 e 2016: curto, com a pontinha */
  pole: [[-1.02, .172, .190, .018], [-1.006, .152, .226, .040], [-.920, .156, .254, .054], [-.820, .184, .296, .092], [-.640, .240, .372, .138], [-.360, .292, .472, .164], [-.090, .324, .552, .174]],
  curt: [[-.960, .160, .188, .066], [-.944, .144, .226, .112], [-.850, .160, .280, .140], [-.640, .226, .372, .154], [-.360, .290, .472, .166], [-.090, .324, .552, .174]]
};
/* a célula: chassi alto até 2013, com a frente mais baixa a partir de 2014 */
const ALTA = [[.100, .374, .642, .177], [.280, .342, .646, .185], [.480, .286, .650, .197], [.660, .215, .653, .215], [.840, .140, .655, .241], [.980, .088, .650, .268], [1.120, .062, .642, .294], [1.280, .055, .640, .308], [1.500, .055, .638, .312], [1.900, .055, .598, .298], [2.600, .055, .490, .205]];
const BAIXA = [[.100, .322, .590, .178], [.280, .300, .622, .186], [.480, .258, .645, .198], [.660, .200, .655, .216], ...ALTA.slice(4)];

/* ── asa dianteira de roda a roda: o meio é liso e igual para todos; do bico para fora vêm as lâminas e as peças de cima ── */
export const frente09 = (d, o = {}) => { const { b = .900, zn = .36, yp = .096, casc = 1, n = 2, z0 = .062, h = .275 } = o;
  const el = [{ e: [[0, .086, d + .010, .285, 0, .08, .02], [.250, .086, d + .010, .285, 1, .08, .03], [.340, .090, d + .004, .235, 3, .09, .05], [.620, .094, d - .006, .215, 5, .09, .06], [b, .088, d - .016, .200, 4, .09, .05]] },
    { e: [[.255, .116, d + .226, .110, 9, .09, .05], [.370, .130, d + .222, .125, 15, .09, .07], [.620, .140, d + .206, .140, 18, .09, .07], [b, .136, d + .190, .140, 18, .09, .05]] },
    { e: [[.262, .148, d + .322, .075, 18, .09, .05], [.390, .172, d + .336, .100, 25, .09, .07], [.640, .190, d + .336, .115, 29, .09, .07], [b, .188, d + .322, .115, 29, .09, .05]] }];
  if(n > 2) el.push({ e: [[.280, .185, d + .388, .050, 28, .09, .05], [.420, .220, d + .424, .075, 36, .09, .07], [.660, .246, d + .436, .085, 40, .09, .07], [b, .244, d + .424, .085, 40, .09, .05]] });
  if(casc) el.push({ e: [[b - .330, .262, d + .130, .085, 13, .09, .06], [b - .150, .272, d + .125, .100, 15, .09, .07], [b, .276, d + .120, .105, 15, .09, .06]] });
  if(casc > 1) el.push({ e: [[b - .250, .312, d + .215, .070, 24, .09, .06], [b - .120, .320, d + .212, .080, 26, .09, .07], [b, .322, d + .210, .080, 26, .09, .06]] });
  return { nova: 1, el, placas: [{ y: b + .006, c: [[d - .030, z0], [d - .036, .128], [d + .050, .215], [d + .160, h - .006], [d + .440, h], [d + .475, h - .060], [d + .480, z0]], e: .009 }, ...(casc ? [{ y: b - .330, c: [[d + .110, .150], [d + .110, .285], [d + .215, .295], [d + .240, .180]], e: .006, mat: M.CARB }] : []), { y: b - .010, c: [[d - .010, z0 - .004], [d - .010, z0 + .006], [d + .480, z0 + .006], [d + .480, z0 - .004]], e: .075, mat: M.CARB }],
    pilP: [{ y: yp, e: .012, c: [[d + .030, .098], [d + .050, zn + .02], [d + .330, zn + .07], [d + .262, .100]] }] }; };
/* ── asa traseira alta e estreita; viga = 1 até 2013, mastro = 1 ou 2 apoios no meio depois ── */
export const tras09 = (d, o = {}) => { const { viga = 1, g = 8, z = .860, zb = .30, ap = 0 } = o; return { h: .372, el: [[z, d, .222, g, .11, .085], [z + .046, d + .196, .150, 33, .09, .09]], viga: viga ? [[.352, d + .020, .165, 10, .372, .10, .08, M.CARB]] : [], placas: [{ c: [[d + .030, zb], [d - .010, zb + .16], [d - .034, .640], [d - .036, .922], [d - .014, .948], [d + .338, .950], [d + .342, .640], [d + .320, .560], [d + .318, zb]], e: .010 }], mastro: ap ? [-1, 1].slice(ap - 2).map(m => ({ c: [[d - .160, .44], [d - .015, .80], [d + .110, .83], [d + .010, .44]], y: ap > 1 ? m * .085 : 0, e: .022 })) : [] }; };
const frestas = (d, y) => [0, 1, 2, 3].map(i => ['caixa', d + .08 + i * .010, y + .008, .912 - i * .022, .150, .003, .007, M.PRETO, 1, .001]);
/* peças de chão: a lâmina na frente da boca e a que fica em pé na ponta da lateral */
const vira = (a, o = {}) => [['lamina', [[a - .46, .205, .080], [a - .30, .300, .075], [a - .14, .420, .072]], [[a - .44, .210, .300], [a - .28, .315, .290], [a - .12, .440, .220]], o.m != null ? o.m : M.CARB, .007], ['lamina', [[a - .04, .655, .070], [a + .06, .688, .070], [a + .15, .690, .070]], [[a + .06, .640, .455], [a + .11, .660, .485], [a + .17, .655, .495]], o.m2 != null ? o.m2 : M.CARB, .007]];

export function mono09(o){
  const ee = o.ee || 3.20, s = o.s != null ? o.s : .08, bico = BICO[o.bico || 'larg'], ponta = bico[0][0], a = n3((o.pod && o.pod.a) || 1.24 + s), da = o.da != null ? o.da : -.985, zn = bico[2][1], velho = !o.v6, cel = velho ? ALTA : BAIXA, dT = o.dT != null ? o.dT : ee + .165, alt = o.beira || .815;
  const pod = lateral(Object.assign({ a, f: n3(ee + .02), z: .562, u: .38, k: 1.3, q: .655, w: -.06 }, o.pod)), capo = tampa(Object.assign({ d: n3(1.60 + s), f: n3(ee + .04), t: .945, e: 1, cv: .35, g: .222, z0: .842 }, o.capo)), tc = capo.topo[1][1], dt = capo.topo[1][0];
  return Object.assign({ era: velho ? 6 : 7, ee, bitola: o.bitola || [1.480, 1.405], pneus: o.pneus || [.660, .305, .660, .375], roda: o.roda || RODA.bbs10, fim: n3(ee + .54), motorT: velho ? 'v8' : 'v6t',
    casco: fatias([...bico, ...mais(cel, s, .5).slice(0, -1), [n3(ee - .62), .055, .480, .205], [n3(ee - .08), .110, .405, .140], [n3(ee + .12), .170, .365, .110]], { d1: n3(ee + .12), bico: -.06, alt: [[ponta, .5], [0, .58], [.9 + s, .66], [ee, .5]], tt: o.tt || [[ponta, .62], [-.7, .74], [0, .78], [.9 + s, .72], [1.4 + s, .70], [ee, .7]], nt: [[ponta, 2.8], [-.3, 3.6], [.5, 3.5], [.9 + s, 3.2]], ab: [[ponta, .16], [-.3, .08], [.5, .06], [1, .02]] }),
    cabine: { boca: mais([[.800, 0], [.808, .080], [.84, .145], [.90, .185], [1.0, .205], [1.15, .212], [1.35, .208], [1.45, .19], [1.485, .13], [1.495, 0]], s), vidro: { h: .028, h1: .010, rec: .045, d1: n3(.94 + s), mat: M.CARB }, vol: [n3(1.02 + s), .560, .125, 'f1d', 20], cabeca: [n3(1.325 + s), .715], encosto: [n3(1.49 + s), .68, .20, .20, .05], colar: { d0: n3(.93 + s), d1: n3(1.50 + s), z: alt }, ombro: .19, zo: .515 },
    capo, pod, piso: { plan: [[.62, .16], [.98 + s, .24], [n3(a + .02), .45], [n3(a + .12), .64], [n3(a + .24), .698], [n3(ee - .50), .698], [n3(ee - .40), .50], [n3(ee + .06), .48]], z: .044, dif: [n3(ee + .0), n3(ee + .36), .50, o.dif || .19, 3] },
    asaD: frente09(da, Object.assign({ zn }, o.asaD)), asaT: tras09(n3(dT), Object.assign(velho ? {} : { viga: 0, ap: 1 }, o.asaT)),
    susp: { mat: M.CARB, r: [.026, .006], f: velho ? { a: [-.10, .600, .38, .610], b: [-.08, .410, .40, .390], emp: [.12, .600, 1], dir: [-.03, .550] } : { a: [-.10, .530, .38, .555], b: [-.08, .360, .40, .335], emp: [.12, .570, 1], dir: [-.03, .490] } }, tras: { d: n3(ee + .30), z: .29, w: .070, h: .16, luz: .30 }, esp: Object.assign({ d: n3(1.02 + s), y: .390, z: .725, w: .140, h: .050, p: .060, mat: M.C1, pe: [n3(1.04 + s), .265, .05] }, o.esp),
    det: [...cam(n3(dt + .05), n3(tc + .060), o.cam), antena(.40, velho ? .655 : .635), ...vira(a, o.vira), ...frestas(n3(dT), .372), ...(velho ? [] : [['tubo', [[ee - .15, 0, .440], [ee + .12, 0, .430], [ee + .30, 0, .420]], .056, M.ESCAPE, 0, 1]]), ...(o.det ? o.det(ee, s, a, tc, dt) : [])] }, o.so || {}); }

/* barbatana de 2009 e 2010, que ia da tomada de ar até a asa traseira (na McLaren e na Ferrari de 2010, com o duto F) */
const barbatana = (ee, o = {}) => ({ fin: { c: [[ee - 1.50, .860], [ee - 1.36, .922], [ee - .70, o.z || .905], [ee + .02, o.z1 || .880], [ee + (o.f || .13), o.z2 || .840], [ee + .02, .640], [ee - .50, .620]], e: .008 } });
/* saída do escape em cima da lateral (2009) e no rebaixo que leva o ar para o difusor (2012 e 2013) */
const escAlto = (ee, y = .285, z = .455) => ['tubo', [[ee - .74, y + .02, z - .04], [ee - .62, y, z], [ee - .50, y - .015, z + .01]], .036, M.ESCAPE, 1, 1], escBaixo = (ee, y = .455, z = .400) => ['tubo', [[ee - .86, y, z + .015], [ee - .74, y + .010, z - .005], [ee - .64, y + .015, z - .030]], .036, M.ESCAPE, 1, 1];
const P09 = [.660, .325, .660, .375];

export const FICHAS09 = {
  /* Ferrari */
  f60: mono09({ ee: 3.120, s: .05, bico: 'larg', pneus: P09, asaD: { casc: 0 }, capo: { cv: .6 }, pod: { z: .560, u: .46, k: 1.15, w: 0 }, esp: { y: .60, z: .690, pe: [1.26, .54, .04] }, det: ee => [escAlto(ee)] }),
  f10: mono09({ ee: 3.300, s: .14, bico: 'fino', asaD: { casc: 1 }, pod: { z: .565, u: .42, k: 1.2 }, so: barbatana(3.300, { z: .900, z1: .872, f: .10 }) }),
  f150: mono09({ ee: 3.320, s: .15, bico: 'alto', asaD: { casc: 2, n: 3 }, capo: { cv: .55 }, pod: { z: .565, u: .40 } }),
  f2012: mono09({ ee: 3.330, s: .16, bico: 'degr', asaD: { casc: 2, n: 3 }, capo: { cv: .55 }, pod: { z: .570, u: .40 }, det: ee => [escBaixo(ee)] }),
  f138: mono09({ ee: 3.330, s: .16, bico: 'pato', asaD: { casc: 2, n: 3 }, capo: { cv: .55 }, pod: { z: .570, u: .38 }, det: ee => [escBaixo(ee)] }),
  f14t: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'aspi', da: -.985, asaD: { b: .825, casc: 2, n: 3, yp: .120, zn: .15 }, capo: { cv: .55, g: .216 }, pod: { z: .560, u: .40 } }),
  sf15t: mono09({ v6: 1, ee: 3.470, s: .18, bico: 'curt', asaD: { b: .825, casc: 2, n: 3, zn: .20 }, capo: { cv: .60 }, pod: { z: .565, u: .38 } }),
  sf16h: mono09({ v6: 1, ee: 3.480, s: .18, bico: 'pole', beira: .845, asaD: { b: .825, casc: 2, n: 3, zn: .20, yp: .075 }, capo: { cv: .60 }, pod: { z: .565, u: .36 } }),
  /* McLaren */
  mp424: mono09({ ee: 3.220, s: .10, bico: 'fino', roda: RODA.oz10, pneus: P09, asaD: { casc: 1 }, capo: { cv: .3 }, pod: { z: .565, u: .42 }, so: barbatana(3.220, { z: .890, z1: .855, z2: .80, f: .02 }), det: ee => [escAlto(ee)] }),
  mp425: mono09({ ee: 3.420, s: .16, bico: 'fino', roda: RODA.oz10, asaD: { casc: 2 }, pod: { z: .565, u: .38 }, so: barbatana(3.420, { z: .915, z1: .895, z2: .885, f: .16 }) }),
  mp426: mono09({ ee: 3.420, s: .17, bico: 'alto', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .3 }, pod: { z: .590, zi: .52, u: .36, k: 1.4 } }),
  mp427: mono09({ ee: 3.420, s: .17, bico: 'liso', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .3 }, pod: { z: .565, u: .38 }, det: ee => [escBaixo(ee)] }),
  mp429: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'dedo', roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .23 }, capo: { cv: .4 }, pod: { z: .560, u: .38 } }),
  mp430: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'curt', roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .20 }, capo: { cv: .45, g: .205 }, pod: { z: .550, u: .34, k: 1.5, w: -.14 } }),
  mp431: mono09({ v6: 1, ee: 3.460, s: .18, bico: 'pole', beira: .845, roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .20, yp: .075 }, capo: { cv: .45, g: .205 }, pod: { z: .550, u: .34, k: 1.5, w: -.14 } }),
  /* Red Bull: quinas altas no bico e a traseira mais baixa de todas */
  rb5: mono09({ ee: 3.130, s: .06, bico: 'alto', roda: RODA.oz10, pneus: P09, asaD: { casc: 0 }, capo: { cv: .3, t: .940 }, pod: { z: .565, u: .34, k: 1.45, w: -.10 }, so: barbatana(3.130, { z: .885, z1: .840, z2: .775, f: .0 }) }),
  rb6: mono09({ ee: 3.240, s: .11, bico: 'alto', roda: RODA.oz10, asaD: { casc: 1 }, capo: { cv: .3 }, pod: { z: .565, u: .32, k: 1.5, w: -.10 }, so: barbatana(3.240, { z: .895, z1: .860, z2: .81, f: .05 }) }),
  rb7: mono09({ ee: 3.260, s: .12, bico: 'alto', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .4 }, pod: { z: .565, u: .32, k: 1.5, w: -.10 } }),
  rb8: mono09({ ee: 3.270, s: .13, bico: 'degr', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .4 }, pod: { z: .565, u: .32, k: 1.5, w: -.10 }, det: ee => [escBaixo(ee)] }),
  rb9: mono09({ ee: 3.270, s: .13, bico: 'pato', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .4 }, pod: { z: .565, u: .30, k: 1.5, w: -.10 }, det: ee => [escBaixo(ee)] }),
  rb10: mono09({ v6: 1, ee: 3.400, s: .16, bico: 'arco', roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .20 }, capo: { cv: .5 }, pod: { z: .560, u: .34, k: 1.4, w: -.08 } }),
  rb11: mono09({ v6: 1, ee: 3.420, s: .16, bico: 'pole', roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .20, yp: .075 }, capo: { cv: .5 }, pod: { z: .560, u: .34, k: 1.4, w: -.08 } }),
  rb12: mono09({ v6: 1, ee: 3.440, s: .17, bico: 'pole', beira: .845, roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .20, yp: .075 }, capo: { cv: .5 }, pod: { z: .560, u: .32, k: 1.4, w: -.08 } }),
  /* Brawn e Mercedes */
  bgp001: mono09({ ee: 3.120, s: .06, bico: 'larg', pneus: P09, asaD: { casc: 1 }, capo: { cv: .5 }, pod: { z: .560, u: .38, k: 1.35, w: -.06 }, dif: .24, det: ee => [escAlto(ee)] }),
  w01: mono09({ ee: 3.210, s: .10, bico: 'larg', asaD: { casc: 1 }, capo: { cv: .6, t: .930 }, pod: { z: .565, u: .40 }, det: ee => [escAlto(ee)] }),
  w02: mono09({ ee: 3.210, s: .10, bico: 'alto', asaD: { casc: 2, n: 3 }, capo: { cv: .5 }, pod: { z: .565, u: .36 } }),
  w03: mono09({ ee: 3.300, s: .14, bico: 'pato', asaD: { casc: 2, n: 3 }, capo: { cv: .5 }, pod: { z: .565, u: .36 }, det: ee => [escBaixo(ee)] }),
  w04: mono09({ ee: 3.320, s: .15, bico: 'liso', asaD: { casc: 2, n: 3 }, capo: { cv: .5 }, pod: { z: .565, u: .34 }, det: ee => [escBaixo(ee)] }),
  w05: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'arco', asaD: { b: .825, casc: 2, n: 3, zn: .18, yp: .130 }, capo: { cv: .55 }, pod: { z: .565, u: .36 } }),
  w06: mono09({ v6: 1, ee: 3.460, s: .18, bico: 'arco', asaD: { b: .825, casc: 2, n: 3, zn: .18, yp: .120 }, capo: { cv: .55 }, pod: { z: .565, u: .34 } }),
  w07: mono09({ v6: 1, ee: 3.470, s: .18, bico: 'arco', beira: .845, asaD: { b: .825, casc: 2, n: 3, zn: .18, yp: .120 }, capo: { cv: .50, t: .950, g: .236 }, pod: { z: .565, u: .32, k: 1.35 } }),
  /* Renault, Lotus preta e dourada, Renault de novo */
  r29: mono09({ ee: 3.100, s: .05, bico: 'larg', roda: RODA.oz10, pneus: P09, asaD: { casc: 0 }, capo: { cv: .3 }, pod: { z: .570, u: .44, k: 1.1, w: 0 }, so: barbatana(3.100, { z: .900, z1: .862, z2: .80, f: .02 }), det: ee => [escAlto(ee)] }),
  r30: mono09({ ee: 3.250, s: .12, bico: 'larg', roda: RODA.oz10, asaD: { casc: 1 }, capo: { cv: .4 }, pod: { z: .565, u: .42 } }),
  r31: mono09({ ee: 3.300, s: .14, bico: 'alto', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .45 }, pod: { z: .565, u: .38 } }),
  e20: mono09({ ee: 3.300, s: .14, bico: 'degr', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .45 }, pod: { z: .565, u: .36 }, det: ee => [escBaixo(ee)] }),
  e21: mono09({ ee: 3.330, s: .15, bico: 'pato', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .45 }, pod: { z: .565, u: .36 }, det: ee => [escBaixo(ee)] }),
  e22: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'curt', roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .20 }, capo: { cv: .45 }, pod: { z: .560, u: .38 } }),
  e23: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'pole', beira: .82, roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .20, yp: .075 }, capo: { cv: .45 }, pod: { z: .560, u: .38 } }),
  /* Williams */
  fw31: mono09({ ee: 3.120, s: .06, bico: 'larg', roda: RODA.oz10, pneus: P09, asaD: { casc: 0 }, capo: { cv: .4 }, pod: { z: .560, u: .42 }, dif: .24, det: ee => [escAlto(ee)] }),
  fw32: mono09({ ee: 3.250, s: .12, bico: 'alto', roda: RODA.oz10, asaD: { casc: 1 }, capo: { cv: .4 }, pod: { z: .560, u: .40 }, so: barbatana(3.250, { z: .890, z1: .850, z2: .79, f: .02 }) }),
  fw33: mono09({ ee: 3.300, s: .14, bico: 'alto', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .3, e: .6 }, pod: { z: .560, u: .36, k: 1.55, w: -.10 } }),
  fw34: mono09({ ee: 3.300, s: .14, bico: 'degr', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .4 }, pod: { z: .560, u: .36, k: 1.4 }, det: ee => [escBaixo(ee)] }),
  fw36: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'dedo', roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .23 }, capo: { cv: .5 }, pod: { z: .560, u: .36 } }),
  fw37: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'curt', beira: .83, roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .20 }, capo: { cv: .5 }, pod: { z: .560, u: .36 } }),
  /* Sauber */
  f109: mono09({ ee: 3.120, s: .06, bico: 'larg', roda: RODA.oz10, pneus: P09, asaD: { casc: 0 }, capo: { cv: .5 }, pod: { z: .565, u: .44, w: 0 }, det: ee => [escAlto(ee)] }),
  c30: mono09({ ee: 3.250, s: .12, bico: 'larg', roda: RODA.oz10, asaD: { casc: 1 }, capo: { cv: .45 }, pod: { z: .560, u: .40 } }),
  c32: mono09({ ee: 3.300, s: .14, bico: 'degr', roda: RODA.oz10, asaD: { casc: 2, n: 3 }, capo: { cv: .45, g: .206 }, pod: { z: .560, q: .600, u: .34, k: 1.45, w: -.10 }, det: ee => [escBaixo(ee, .42)] }),
  c34: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'pole', roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .20, yp: .075 }, capo: { cv: .45 }, pod: { z: .560, u: .38 } }),
  /* Force India */
  vjm02: mono09({ ee: 3.140, s: .06, bico: 'larg', pneus: P09, asaD: { casc: 0 }, capo: { cv: .4 }, pod: { z: .560, u: .42 }, det: ee => [escAlto(ee)] }),
  vjm03: mono09({ ee: 3.270, s: .13, bico: 'fino', asaD: { casc: 1 }, capo: { cv: .4, t: .930 }, pod: { z: .560, u: .38 }, so: barbatana(3.270, { z: .885, z1: .845, z2: .79, f: .02 }) }),
  vjm05: mono09({ ee: 3.300, s: .14, bico: 'degr', asaD: { casc: 2, n: 3 }, capo: { cv: .45 }, pod: { z: .560, u: .36 }, det: ee => [escBaixo(ee)] }),
  vjm07: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'dedo', asaD: { b: .825, casc: 2, n: 3, zn: .23 }, capo: { cv: .5 }, pod: { z: .560, u: .36 } }),
  vjm09: mono09({ v6: 1, ee: 3.460, s: .18, bico: 'pole', beira: .84, asaD: { b: .825, casc: 2, n: 3, zn: .20, yp: .075 }, capo: { cv: .5 }, pod: { z: .560, u: .34 } }),
  /* Toyota de 2009 */
  tf109: mono09({ ee: 3.100, s: .05, bico: 'larg', pneus: P09, asaD: { casc: 0 }, capo: { cv: .8 }, pod: { z: .560, u: .40 }, dif: .24, det: ee => [escAlto(ee)] }),
  /* as equipes novas de 2010 */
  t127: mono09({ ee: 3.200, s: .10, bico: 'larg', asaD: { casc: 0 }, capo: { cv: .5 }, pod: { z: .565, u: .50, k: 1.05, w: 0 } }),
  ct01: mono09({ ee: 3.300, s: .14, bico: 'degr', asaD: { casc: 1 }, capo: { cv: .45 }, pod: { z: .560, u: .40 }, det: ee => [escBaixo(ee)] }),
  ct05: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'dedo', asaD: { b: .825, casc: 1, n: 3, zn: .23 }, capo: { cv: .45 }, pod: { z: .560, u: .40 } }),
  vr01: mono09({ ee: 3.250, s: .12, bico: 'fino', asaD: { casc: 0 }, capo: { cv: .45 }, pod: { z: .560, u: .46, w: 0 } }),
  mr02: mono09({ ee: 3.300, s: .14, bico: 'liso', asaD: { casc: 1 }, capo: { cv: .45 }, pod: { z: .560, u: .40 }, det: ee => [escBaixo(ee)] }),
  mr03: mono09({ v6: 1, ee: 3.450, s: .18, bico: 'dedo', asaD: { b: .825, casc: 1, n: 3, zn: .23 }, capo: { cv: .45 }, pod: { z: .560, u: .38 } }),
  mrt05: mono09({ v6: 1, ee: 3.460, s: .18, bico: 'pole', beira: .84, asaD: { b: .825, casc: 1, n: 3, zn: .20, yp: .075 }, capo: { cv: .45 }, pod: { z: .560, u: .38 } }),
  hrt: mono09({ ee: 3.200, s: .10, bico: 'larg', roda: RODA.oz10, asaD: { casc: 0 }, capo: { cv: .3 }, pod: { z: .565, u: .54, k: 1.0, w: 0 } }),
  f112: mono09({ ee: 3.250, s: .12, bico: 'degr', roda: RODA.oz10, asaD: { casc: 1 }, capo: { cv: .4 }, pod: { z: .560, u: .44 } }),
  vf16: mono09({ v6: 1, ee: 3.480, s: .18, bico: 'pole', beira: .845, roda: RODA.oz10, asaD: { b: .825, casc: 2, n: 3, zn: .20, yp: .075 }, capo: { cv: .5 }, pod: { z: .560, u: .36 } })
};
/* quem correu com chassi igual ou quase: Toro Rosso até 2010, e as evoluções de um ano para o outro */
Object.assign(FICHAS09, { str4: FICHAS09.rb5, str5: FICHAS09.rb6, str6: Object.assign({}, FICHAS09.rb7), str7: FICHAS09.rb8, str9: FICHAS09.rb10, str10: FICHAS09.rb11, t128: FICHAS09.fw32, rs16: FICHAS09.e23, mvr02: FICHAS09.w02 });
