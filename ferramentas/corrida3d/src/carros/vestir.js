/* Corrida 3D: pega um carro do jogo (equipe, cores, número, marcas) e entrega o carro 3D pronto. */
import * as THREE from 'three';
import { Carro } from './carro.js';
import { leve } from '../ceu.js';
import { pintar, acabamento, lateralPneu } from './pintura.js';
import { Pincel } from './librea.js';
import { Lata } from './lata.js';
import { daGaragem } from './porta.js';
import { pintaCapacete } from './capacetes.js';
const lum = h => { const c = new THREE.Color(h); return c.r * .2126 + c.g * .7152 + c.b * .0722; };
export function comPosto(c){ const k = String(c && c.pneu ? c.pneu.c != null ? c.pneu.c : c.pneu : c || 'M').toUpperCase().charAt(0); return { S: 'macio', M: 'medio', H: 'duro', D: 'duro', I: 'inter', W: 'chuva', C: 'chuva' }[k] || 'medio'; }
/* os nomes genéricos do desenho 2D (quando a corrida não diz a categoria) viram o carro certo da época */
export function estiloReal(e, ano, sk){
  const E = C2D.Estilos, K = E.POR_CAMP, de = k => { const v = K[k] && K[k](ano); return Array.isArray(v) ? v[0] : v; }; let r = null;
  if(sk === 'indy' && /^f1-/.test(e || '')) r = de(ano < 1956 ? 'aaa' : ano < 1979 ? 'usac' : ano < 1996 ? 'cart' : 'indy'); else if(sk === 'f1' && e === 'f1-1960' && ano < 1961) r = 'f1-1950'; else if(e === 'classe1' && ano < 2012) r = de('dtm'); else if(sk === 'indy' && e === 'indy18' && ano > 2019) r = 'indy20'; else if(sk === 'indy' && e === 'indy12' && ano > 2014) r = 'indy15';
  if(r && E.DEF[r]) return r; if(E.DEF[e]) return e;
  r = e === 'nascar' ? de('nascar_cup') : e === 'stock' ? de(sk === 'nascar' ? 'nascar_xfinity' : 'stock_car') : e === 'lmp' ? (ano > 2020 ? 'lmp2' : ano > 2011 ? de('wec') : ano > 2003 ? 'lmp-2005' : ano > 1992 ? 'wsc-90' : de('wsc')) : e === 'f2' || e === 'f3' ? de(e) : e === 'f2-2005' ? de(ano < 2005 ? 'f3000' : 'gp2') : e === 'f4' ? de('f4_italia') : e === 'formulaFord' ? de('ff_brit') : null;
  return r && E.DEF[r] ? r : 'f1-2022';
}
/* luvas e mangas de cada época. Couro até os anos 60; pano claro com a cor da equipe até os 90; depois, escuras */
function maos(c, ano, est){
  const cor = lum(c.c1) > .55 && lum(c.c2) < .5 ? c.c2 : c.c1, lista = [c.c2, c.c3, '#f2f0ea', '#15161a'].find(h => h && Math.abs(lum(h) - lum(c.mac)) > .10) || '#f2f0ea', o = { manga: c.mac, lista, faixa: ano < 1979 ? [.27, 0] : [.27, .035] };
  if(ano < 1968) return Object.assign(o, { luva: c.luva || '#7a4d2b', palma: '#6d4326', cor: '#c79a72', linha: '#4a2c17', tira: '#6d4326', faixa: [.27, 0] });
  if(ano < 1979) return Object.assign(o, { luva: c.luvaR || '#b9b19c', palma: '#8a6846', cor, linha: '#8f846e', tira: '#aaa18b' });
  if(ano < 1995) return Object.assign(o, { luva: c.luvaR || '#b7b5af', palma: '#47464a', cor, linha: '#7f7e7b', tira: '#a9a7a1' });
  return Object.assign(o, { luva: c.luvaR || '#17181b', palma: '#101114', cor, linha: '#a7a7a3', tira: '#121316' });
}
export class Guarda {
  constructor(of, op = {}){ this.of = of; this.lat = {}; this.lado = op.lado || 1024; this.vivos = []; this.tela = op.tela || null; this.op = op; }
  lateral(sk, ano, comp, marca){ const k = [marca || '', ano > 2010 || /indy/.test(sk) ? comp : '', ano, /nascar|indy|wec|lmp|imsa|kart|arca|truck|^fe/.exec(sk) || ''].join('|'); return this.lat[k] || (this.lat[k] = lateralPneu(sk || '', ano, comp, marca)); }
  /* c: carro da sessão 2D */
  carro(cena, cenaS, c, d = {}){
    const ano = d.ano || 2024, sk = d.sk || 'f1', est0 = estiloReal(d.est || (c.sp && c.sp.estilo), ano, sk), real = d.semReal ? null : daGaragem(c, ano, sk, est0), est = real ? est0 + '@' + real.ficha : est0, pin = c.pintura || (C2D.Pinturas ? C2D.Pinturas.de(c.eq, ano, sk, c.cor, c.id) : { c: [c.cor || '#c00', '#fff', '#111'], d: [] }), cs = pin.c, ac = acabamento(cs[0]);
    const cv = document.createElement('canvas'), tx = leve(new THREE.CanvasTexture(cv), true); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = false; tx.anisotropy = 8; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; const F = /^(f1|f2|f3|indy|champ|fe|sf|formula)/.test(est), ano0 = ano;
    const roda = ano < 1966 ? null : F && ano > 2008 ? '#141517' : F && ano < 1994 ? (lum(cs[1] || '#fff') > .5 ? '#d9d9d6' : '#c8a24a') : null; const cap = c.capCor || (C2D.Pinturas ? C2D.Pinturas.capacete(c.id || c.nome || c.num) : '#f4d000'); const cap2 = cs.find(h => Math.abs(lum(h) - lum(cap)) > .15) || (lum(cap) > .4 ? '#111317' : '#f4f1e8');
    const cores = { c1: cs[0], c2: cs[1] || cs[0], c3: cs[2] || cs[1] || cs[0], cap, cap2, mac: ano < 1968 ? '#e9e6da' : ano < 1980 ? '#e8e4d8' : cs[0], luva: ano < 1980 ? '#5a4632' : null, aro: roda, acab: ac, pinca: ano > 1995 ? '#c8141c' : '#6a6a6a' };
    const LB = real && real.librea; if(LB && LB.c){ const va = v => typeof v === 'function' ? v(ano) : v, [a, b, c3] = LB.anos ? LB.anos(ano) || LB.c : LB.c; Object.assign(cores, { c1: a, c2: b, c3: c3 || b, aro: LB.aro !== undefined ? va(LB.aro) : cores.aro, acab: LB.acab || acabamento(a), mac: va(LB.mac) || cores.mac, luva: LB.luva || cores.luva, luvaR: LB.luva, calota: va(LB.calota), aneis: va(LB.aneis), aroMetal: va(LB.aroMetal), calotaMetal: LB.calotaMetal, tcam: va(LB.tcam) }); }
    cores.maos = maos(cores, ano, est);
    const lad = d.lado || this.lado, k = new Carro(this.of, cena, cenaS, { est, nivel: d.nivel || 0, cores, pintura: tx, lateral: this.lateral(sk, ano, comPosto(c), real && real.pneu), tela: this.tela, flocos: ac.flocos, sulcos: /^fe3/.test(est) ? 2 : ano >= 1998 && ano <= 2008 && /^f1/.test(est), ranhura: ano <= 1970, cubo: d.cubo, cuboLod: d.cuboLod, vidro: d.vidro });
    const ficha = { c: cs, des: pin.d, num: c.num, marcas: c.marcas || [], ano, sk, placa: d.placa }; const m0 = this.of.modelo(est, LB ? d.nivel || 0 : 0); k.tx = tx; k.comp = comPosto(c); k.ficha = ficha; k.pneuDe = real && real.pneu;
    let falta = []; const faz = () => { if(k.morto) return; if(LB){ const p = new (m0.info.lata ? Lata : Pincel)(m0, cv, lad, { num: c.num, ano, eq: c.eq, pil: c.nome || '', cs: LB.c || cs, des: pin.d, marcas: ficha.marcas, le: LB.le, cc: c.cc, cor: cap }); LB.f(p); if(p.fim) p.fim(); else pintaCapacete(p); falta = p.falta; } else pintar(m0, ficha, cv, lad); tx.needsUpdate = true; if(this.of.r){ this.of.r.initTexture(tx); if(!this.op.guardar){ cv.width = cv.height = 2; } } };
    const MM = window.Marcas, fonte = async () => { if(document.fonts && document.fonts.load) await Promise.all(['900 40px Archivo', 'italic 900 40px Archivo', '700 40px Archivo'].map(f => document.fonts.load(f).catch(() => {}))); };
    k.pinta = async () => { if(LB){ await fonte(); faz(); for(let i = 0; i < 2 && falta.length && MM; i++){ await Promise.all([...new Set(falta)].map(id => { const im = MM.carregar(id); return im && (im.pronta || im.decode().catch(() => {})); })); faz(); } return; } if(MM && MM.carregar) await Promise.all((ficha.marcas || []).slice(0, 7).flatMap(id => [id, id + '-w', id + '-s'].filter(v => MM.tem(v)).map(v => { const im = MM.carregar(v); return im && (im.pronta || im.decode().catch(() => {})); }))); await fonte(); faz(); };
    faz(); this.vivos.push(k); return k;
  }
  pneu(k, c, sk, ano){ const n = comPosto(c); if(k.comp === n) return; k.comp = n; const t = this.lateral(sk, ano, n, k.pneuDe); for(const m of k.matR) m.u.tLat.value = t; }
  fim(){ for(const k of this.vivos){ k.morto = 1; k.fim(); k.tx.dispose(); } this.vivos = []; for(const t in this.lat) this.lat[t].dispose(); this.lat = {}; }
}
