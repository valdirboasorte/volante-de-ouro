/* Corrida 3D: pega um carro do jogo (equipe, cores, número, marcas) e entrega o carro 3D pronto. */
import * as THREE from 'three';
import { Carro } from './carro.js';
import { leve } from '../ceu.js';
import { pintar, acabamento, lateralPneu } from './pintura.js';
const lum = h => { const c = new THREE.Color(h); return c.r * .2126 + c.g * .7152 + c.b * .0722; };
export function comPosto(c){ const k = String(c && c.pneu ? c.pneu.c != null ? c.pneu.c : c.pneu : c || 'M').toUpperCase().charAt(0); return { S: 'macio', M: 'medio', H: 'duro', D: 'duro', I: 'inter', W: 'chuva', C: 'chuva' }[k] || 'medio'; }
/* os nomes genéricos do desenho 2D (quando a corrida não diz a categoria) viram o carro certo da época */
export function estiloReal(e, ano, sk){
  const E = C2D.Estilos, K = E.POR_CAMP, de = k => { const v = K[k] && K[k](ano); return Array.isArray(v) ? v[0] : v; }; let r = null;
  if(sk === 'indy' && /^f1-/.test(e || '')) r = de(ano < 1956 ? 'aaa' : ano < 1979 ? 'usac' : ano < 1996 ? 'cart' : 'indy'); else if(sk === 'f1' && e === 'f1-1960' && ano < 1961) r = 'f1-1950'; else if(e === 'classe1' && ano < 2012) r = de('dtm'); else if(sk === 'indy' && e === 'indy18' && ano > 2019) r = 'indy20';
  if(r && E.DEF[r]) return r; if(E.DEF[e]) return e;
  r = e === 'nascar' ? de('nascar_cup') : e === 'stock' ? de(sk === 'nascar' ? 'nascar_xfinity' : 'stock_car') : e === 'lmp' ? (ano > 2020 ? 'lmp2' : ano > 2011 ? de('wec') : ano > 2003 ? 'lmp-2005' : ano > 1992 ? 'wsc-90' : de('wsc')) : e === 'f2' || e === 'f3' ? de(e) : e === 'f2-2005' ? de(ano < 2005 ? 'f3000' : 'gp2') : e === 'f4' ? de('f4_italia') : e === 'formulaFord' ? de('ff_brit') : null;
  return r && E.DEF[r] ? r : 'f1-2022';
}
export class Guarda {
  constructor(of, op = {}){ this.of = of; this.lat = {}; this.lado = op.lado || 1024; this.vivos = []; this.tela = op.tela || null; this.op = op; }
  lateral(sk, ano, comp){ const k = [ano > 2010 || /indy/.test(sk) ? comp : '', ano, /nascar|indy|wec|lmp|imsa|kart|arca|truck/.exec(sk) || ''].join('|'); return this.lat[k] || (this.lat[k] = lateralPneu(sk || '', ano, comp)); }
  /* c: carro da sessão 2D */
  carro(cena, cenaS, c, d = {}){
    const ano = d.ano || 2024, sk = d.sk || 'f1', est = estiloReal(d.est || (c.sp && c.sp.estilo), ano, sk), pin = c.pintura || (C2D.Pinturas ? C2D.Pinturas.de(c.eq, ano, sk, c.cor, c.id) : { c: [c.cor || '#c00', '#fff', '#111'], d: [] }), cs = pin.c, ac = acabamento(cs[0]);
    const cv = document.createElement('canvas'), tx = leve(new THREE.CanvasTexture(cv), true); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = false; tx.anisotropy = 8; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; const F = /^(f1|f2|f3|indy|champ|fe|sf|formula)/.test(est), ano0 = ano;
    const roda = ano < 1966 ? null : F && ano > 2008 ? '#141517' : F && ano < 1994 ? (lum(cs[1] || '#fff') > .5 ? '#d9d9d6' : '#c8a24a') : null; const cap = c.capCor || (C2D.Pinturas ? C2D.Pinturas.capacete(c.id || c.nome || c.num) : '#f4d000'); const cap2 = cs.find(h => Math.abs(lum(h) - lum(cap)) > .15) || (lum(cap) > .4 ? '#111317' : '#f4f1e8');
    const cores = { c1: cs[0], c2: cs[1] || cs[0], c3: cs[2] || cs[1] || cs[0], cap, cap2, mac: ano < 1968 ? '#e9e6da' : ano < 1980 ? '#e8e4d8' : cs[0], luva: ano < 1980 ? '#5a4632' : null, aro: roda, acab: ac, pinca: ano > 1995 ? '#c8141c' : '#6a6a6a' };
    const lad = d.lado || this.lado, k = new Carro(this.of, cena, cenaS, { est, nivel: d.nivel || 0, cores, pintura: tx, lateral: this.lateral(sk, ano, comPosto(c)), tela: this.tela, flocos: ac.flocos, sulcos: ano >= 1998 && ano <= 2008 && /^f1/.test(est), cubo: d.cubo, cuboLod: d.cuboLod, vidro: d.vidro });
    const ficha = { c: cs, des: pin.d, num: c.num, marcas: c.marcas || [], ano, sk, placa: d.placa }; const m0 = this.of.modelo(est, 0); k.tx = tx; k.comp = comPosto(c); k.ficha = ficha;
    const faz = () => { if(k.morto) return; pintar(m0, ficha, cv, lad); tx.needsUpdate = true; if(this.of.r){ this.of.r.initTexture(tx); if(!this.op.guardar){ cv.width = cv.height = 2; } } };
    const MM = window.Marcas; k.pinta = async () => { if(MM && MM.carregar) await Promise.all((ficha.marcas || []).slice(0, 7).flatMap(id => [id, id + '-w', id + '-s'].filter(v => MM.tem(v)).map(v => { const im = MM.carregar(v); return im && (im.pronta || im.decode().catch(() => {})); }))); if(document.fonts && document.fonts.load) await document.fonts.load('900 40px Archivo').catch(() => {}); faz(); };
    faz(); this.vivos.push(k); return k;
  }
  pneu(k, c, sk, ano){ const n = comPosto(c); if(k.comp === n) return; k.comp = n; const t = this.lateral(sk, ano, n); for(const m of k.matR) m.u.tLat.value = t; }
  fim(){ for(const k of this.vivos){ k.morto = 1; k.fim(); k.tx.dispose(); } this.vivos = []; for(const t in this.lat) this.lat[t].dispose(); this.lat = {}; }
}
