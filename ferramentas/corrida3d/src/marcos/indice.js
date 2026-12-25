/* Os marcos de cada pista, feitos à mão. Este arquivo vai separado do motor: só é baixado por quem corre numa pista daqui.
   Cada função recebe o cenário (C: relevo, chão, blocos, ano da corrida) e as ferramentas (H) do motor. */
import { monaco } from './monaco.js';
import { vegas } from './vegas.js';
import { singapura } from './singapura.js';
import { baku } from './baku.js';
import { monza, suzuka, interlagos } from './classicas.js';
import { silverstone, austria, imola } from './europa.js';
import { austin, mexico, montreal, miami, indianapolis } from './americas.js';
import { abudhabi, bahrein, xangai, sepang, sochi, jida } from './oriente.js';
import { spa, nurburg, nordschleife, fuji, coreia, losail, lemans, longbeach, valencia, detroit, buenosaires } from './autodromos.js';
import { montjuic, avus } from './antigas.js';
import { caesars } from './vegas81.js';
import { reims } from './franca.js';
import { aintree } from './inglaterra.js';
import { jerez, zandvoort, brands, donington, mosport } from './circuitos.js';
const FEITOS = {
  mc: monaco,
  us_lvs: vegas,
  us_lv: caesars,
  fr_rei: reims,
  gb_ain: aintree,
  sg: singapura,
  az: baku,
  it: monza,
  jp_suz: suzuka,
  br_int: interlagos,
  gb: silverstone,
  at_ost: austria,
  it_imo: imola,
  us_cot: austin,
  mx: mexico,
  ca_ste: montreal,
  us_mia: miami,
  us_ind: indianapolis,
  indy: indianapolis,
  ae: abudhabi,
  bh: bahrein,
  bh_out: bahrein,
  cn: xangai,
  my: sepang,
  ru: sochi,
  sa: jida,
  be: spa,
  de_nur: nurburg,
  de: nordschleife,
  jp: fuji,
  kr: coreia,
  qa: losail,
  fr_bug: lemans,
  fr_lem: lemans,
  us_lbh: longbeach,
  es_val: valencia,
  us_det: detroit,
  ar: buenosaires,
  es_mon: montjuic,
  de_avu: avus,
  es_jer: jerez,
  nl: zandvoort,
  gb_bra: brands,
  gb_don: donington,
  ca_mos: mosport
};
export function marcos(id, C, H){ const f = FEITOS[id]; if(f) f(C, H); }
