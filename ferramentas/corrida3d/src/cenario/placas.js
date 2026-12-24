/* Corrida 3D: as placas. Um mapa só com as marcas da corrida naquele ano, os nomes das equipes, o do circuito e as distâncias. */
import * as THREE from 'three';
import { leve } from '../ceu.js';
const COL = 4, LARG = 512, ALT = 128, FONTE = '"Archivo","Arial Narrow",Arial,sans-serif';
const lum = h => { const c = new THREE.Color(h); return c.r * .2126 + c.g * .7152 + c.b * .0722; };
export class Placas {
  /* lin: quantas fileiras de placas cabem; a pista com marcos próprios precisa de mais */
  constructor(q, lin = 16){ const LIN = this.lin = lin; this.k = q; this.cv = document.createElement('canvas'); this.cv.width = COL * LARG * q; this.cv.height = LIN * ALT * q; this.g = this.cv.getContext('2d'); this.g.scale(q, q); this.g.fillStyle = '#d8d8d4'; this.g.fillRect(0, 0, COL * LARG, LIN * ALT); this.n = 0; this.nomes = {}; this.tx = leve(new THREE.CanvasTexture(this.cv), true); this.tx.colorSpace = THREE.SRGBColorSpace; this.tx.flipY = false; this.tx.anisotropy = 8; this.tx.generateMipmaps = true; this.tx.minFilter = THREE.LinearMipmapLinearFilter; this.fila = []; }
  /* uma casa do mapa: devolve o uv [u0, v0, u1, v1] */
  casa(k, f){ if(k && this.nomes[k]) return this.nomes[k]; const LIN = this.lin; if(this.n >= COL * LIN){ this.falta = (this.falta || 0) + 1; return this.nomes[Object.keys(this.nomes)[0]]; } const c = this.n % COL, l = Math.floor(this.n / COL), x = c * LARG, y = l * ALT, g = this.g; this.n++; g.save(); g.beginPath(); g.rect(x, y, LARG, ALT); g.clip(); g.translate(x, y); f(g, LARG, ALT); g.restore(); const e = 3; const uv = [(x + e) / (COL * LARG), (y + e) / (LIN * ALT), (x + LARG - e) / (COL * LARG), (y + ALT - e) / (LIN * ALT)]; if(k) this.nomes[k] = uv; this.tx.needsUpdate = true; return uv; }
  marca(id, fundos){
    const MM = window.Marcas, IN = window.MARCAS_INDICE || {}; return this.casa('m:' + id, (g, L, H) => {
      /* o fundo em que a marca aparece com as próprias cores */
      let fundo = '#ffffff', nota = -1; for(const f of fundos){ const mo = MM.modo(id, f), n = (mo.tipo === 'cor' ? 3 : mo.tipo === 'branco' ? 2 : 0) + (f === '#ffffff' ? -.4 : 0) + (f === '#101214' ? -.2 : 0); if(n > nota){ nota = n; fundo = f; } }
      g.fillStyle = fundo; g.fillRect(0, 0, L, H); let v = id, area = 0; for(const q of [id, id + '-w', id + '-s']){ if(!IN[q] || !MM.tem(q)) continue; const e = Math.min(L * .86 / IN[q][0], H * .70 / IN[q][1]), a = IN[q][0] * IN[q][1] * e * e; if(a > area * 1.1){ area = a; v = q; } }
      const mo = MM.modo(v, fundo), im = MM.tingida(v, mo.tipo === 'branco' ? '#ffffff' : mo.tipo === 'preto' ? '#101214' : null); if(!im) return; if(mo.tipo === 'placa'){ g.fillStyle = mo.placa; g.fillRect(0, 0, L, H); } const I = IN[v], e = Math.min(L * .86 / I[0], H * .70 / I[1]), w = I[0] * e, h = I[1] * e; g.imageSmoothingQuality = 'high'; g.drawImage(im, (L - w) / 2, (H - h) / 2, w, h); });
  }
  texto(t, fundo, cor, op = {}){ return this.casa('t:' + t + fundo + cor, (g, L, H) => { g.fillStyle = fundo; g.fillRect(0, 0, L, H); if(op.faixa){ g.fillStyle = op.faixa; g.fillRect(0, H * .86, L, H * .14); } g.fillStyle = cor || (lum(fundo) > .35 ? '#101214' : '#ffffff'); g.textAlign = 'center'; g.textBaseline = 'middle'; const f = op.f || .62; g.font = '900 ' + H * f + 'px ' + FONTE; const w = g.measureText(t).width, k = Math.min(1, L * .92 / w); g.save(); g.translate(L / 2, H * .53); g.scale(k, Math.min(1, k * 1.25)); g.fillText(t, 0, 0); g.restore(); }); }
  xadrez(){ return this.casa('xadrez', (g, L, H) => { const q = H / 4; for(let i = 0; i < 16; i++) for(let j = 0; j < 4; j++){ g.fillStyle = (i + j) % 2 ? '#101214' : '#f6f6f3'; g.fillRect(i * q, j * q, q, q); } }); }
  fim(){ this.tx.dispose(); }
}
/* as marcas que aparecem na beira da pista: as que patrocinam o grid daquele ano, das mais presentes para as menos */
export function marcasDaCorrida(eqs, sk, ano, nivel, max = 18){
  const MM = window.Marcas, conta = new Map(); if(!MM || !C2D.Marcas2D) return []; const poe = (id, n) => { if(id && MM.tem(id)) conta.set(id, (conta.get(id) || 0) + n); };
  for(const e of eqs || []){ const l = C2D.Marcas2D.daEpoca(C2D.Marcas2D.de(e, sk, ano, nivel), ano); l.forEach((id, i) => poe(id, i < 2 ? 1.5 : 1)); }
  if(conta.size < 6){ const de = ano < 1968 ? ['shell', 'dunlop', 'castrol', 'esso', 'firestone', 'goodyear', 'champion', 'mobil'] : ano < 1990 ? ['marlboro', 'goodyear', 'elf', 'shell', 'camel', 'castrol', 'agip', 'texaco'] : ['pirelli', 'shell', 'petrobras', 'castrol', 'mobil1', 'goodyear', 'michelin', 'santander', 'dhl', 'rolex', 'heineken', 'redbull']; C2D.Marcas2D.daEpoca(de, ano).forEach(id => poe(id, .5)); }
  return [...conta].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, max).map(q => q[0]);
}
export async function carregarMarcas(ids){ const MM = window.Marcas; if(!MM || !MM.carregar) return; const l = ids.flatMap(id => [id, id + '-w', id + '-s']).filter(v => MM.tem(v)); await Promise.all(l.map(v => { const im = MM.carregar(v); return im && (im.pronta || (im.decode && im.decode().catch(() => {}))); })); }
