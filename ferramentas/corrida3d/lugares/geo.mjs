/* Do mapa do mundo para o eixo da pista. A forma da pista no jogo já é a real (norte para cima); falta saber onde
   ela está no globo: acho o deslocamento, a escala e o giro que encaixam o traçado do mapa no do jogo. */
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { gunzipSync, gzipSync } from 'node:zlib'; import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'; import { join } from 'node:path';
import { dado } from './jogo.mjs';
export const CACHE = process.env.LUGARES_CACHE || join(process.env.HOME, '.cache', 'volante-lugares'); mkdirSync(CACHE, { recursive: true });
setDefaultAutoSelectFamilyAttemptTimeout(8000); /* o padrão do Node desiste do servidor em 250 ms */
const dorme = ms => new Promise(r => setTimeout(r, ms)), UA = { 'User-Agent': 'map-data-fetcher/1.0' };
export const M_LAT = 111132.95, mLon = lat => 111319.49 * Math.cos(lat * Math.PI / 180);
export async function guarda(nome, busca){ const f = join(CACHE, nome + '.gz'); if(existsSync(f)) return gunzipSync(readFileSync(f)); const b = await busca(); writeFileSync(f, gzipSync(b)); return b; }
export async function baixa(url, op = {}, vezes = 4){ let e = ''; for(let t = 0; t < vezes; t++){ try { const r = await fetch(url, Object.assign({}, op, { headers: Object.assign({}, UA, op.headers) })); if(r.ok) return Buffer.from(await r.arrayBuffer()); e = r.status; if(r.status === 404) break; const s = +r.headers.get('retry-after') || 6 * (t + 1); await dorme(Math.min(60, s) * 1000); } catch(x){ e = x.message; await dorme(4000 * (t + 1)); } } throw new Error('não baixou (' + e + '): ' + url.slice(0, 90)); }
let vez = Promise.resolve(), srv = 0; /* um pedido de cada vez; se um servidor do mapa falha, o próximo pedido vai a outro */
const SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
export const overpass = (nome, q) => guarda('osm-' + nome, () => (vez = vez.catch(() => {}).then(async () => { let e = null; for(let t = 0; t < 5; t++){ try { const r = await fetch(SERVIDORES[srv % SERVIDORES.length], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded' }, signal: AbortSignal.timeout(srv % 4 > 1 || /-rel$/.test(nome) ? 40000 : 120000) }); const b = Buffer.from(await r.arrayBuffer()), f = b.subarray(-600).toString(); if(r.ok && /"elements"/.test(b.subarray(0, 4000).toString()) && !/"remark"\s*:\s*"runtime error/.test(f)){ await dorme(6000); return b; } e = r.status + ' ' + (f.match(/remark"\s*:\s*"([^"]{0,90})/) || ['', ''])[1]; } catch(x){ e = x.message; } srv++; await dorme(5000 + 5000 * t); } throw new Error('mapa: ' + e); }))).then(b => JSON.parse(b.toString()).elements);
/* as linhas do circuito no globo: [[lon, lat], ...] por trecho */
async function linhas(id){
  const ref = dado(`(typeof PISTAS_REAIS !== 'undefined' && PISTAS_REAIS[${JSON.stringify(id)}]) || null`);
  if(ref){ const g = JSON.parse((await guarda('f1-circuits', () => baixa('https://raw.githubusercontent.com/bacinger/f1-circuits/master/f1-circuits.geojson'))).toString()); const f = g.features.find(f => f.properties.id === ref); if(f) return [f.geometry.coordinates]; }
  let o = dado(`(typeof PISTAS_OSM !== 'undefined' && PISTAS_OSM[${JSON.stringify(id)}]) || null`); if(o && o.alias) return linhas(o.alias);
  if(o && o.vias && o.vias.length){ const num = o.vias.filter(v => /^\d+$/.test(v)), rel = [...new Set(o.vias.filter(v => /^r\d+-/.test(v)).map(v => v.slice(1).split('-')[0]))]; /* a via pode ser pedaço de uma relação: r<relação>-<ordem> */ const e = await overpass('vias-' + id, `[out:json][timeout:60];(${num.length ? `way(id:${num.join(',')});` : ''}${rel.length ? `relation(id:${rel.join(',')});way(r);` : ''});out geom;`); return e.filter(w => w.geometry).map(w => w.geometry.map(p => [p.lon, p.lat])); }
  return null;
}
/* os circuitos que não existem mais (ou que o mapa só tem como rua): achados encaixando o traçado nas ruas de hoje. [lat, lon, giro, escala, tx, ty]:
   gira e estica em volta do centro da caixa do traçado e põe esse centro a (tx, ty) metros do ponto. Os marcados com 1 no fim não deixaram
   rua nenhuma no lugar: a posição é a do ponto conhecido do circuito, com o norte do mapa copiado (aproximada) */
export const ANCORAS = {
  au_ade: [-34.9305, 138.6190, -22.57, .9964, -185.7, 434.7], us_det: [42.3295, -83.0430, .38, .9521, 239.3, 37.8], fr_lem: [47.9450, .2150, .03, .999, 795.2, -816.4],
  kr: [34.7333, 126.4170, .28, .9907, -316.7, 216.2], fr_rei: [49.2541, 3.9310, -.02, .9837, -243.5, 776.8], es_val: [39.4588, -.3256, -1.65, .9942, -327.7, -19.2],
  es_ped: [41.3905, 2.1170, -25.69, 1.0185, 64.7, -402.2], ma: [33.5786, -7.6875, -152.35, 1.0024, -140.6, 27.5], fr_cle: [45.7472, 3.0389, -13.29, .9621, -84.3, 32.9],
  us_dal: [32.7792, -96.7592, 2.38, 1.022, 5.1, -135.6], pt_lis: [38.7250, -9.1900, -5.1, .9778, -819.9, -691.3], de_avu: [52.4806, 13.2514, -1.7, 1.0006, 724.4, 1004.4],
  ch: [46.96, 7.41, -.78, .9992, -665.6, -298.8], fr_rou: [49.3309, 1.0047, 84.88, .9613, -3.2, -59.1], us_phx: [33.44716, -112.07382, -.13, .9666, -33.8, 5.1],
  es_mon: [41.3672, 2.1570, .03, .9947, -426, 196.3], at: [47.2039, 14.7442, -34.66, .989, 391.4, -538.2], gb_ain: [53.4769, -2.9406, -126.1, 1.014, -52, -232],
  pt_por: [41.1650, -8.6750, -166.97, .9892, 178.5, 548.7],
  indy: [39.79477, -86.23479, .01, 1.0116, 12.4, 27.5],
  be_niv: [50.6211, 4.3272, 0, 1, 0, 0, 1], us_riv: [33.9370, -117.2720, 0, 1, 0, 0, 1], us_lv: [36.1183, -115.1783, 0, 1, 0, 0, 1]
};
function fixa(P, q){
  const [lat0, lon0, g, s, tx0, ty0] = q, kx = mLon(lat0), c = Math.cos(g * Math.PI / 180), sn = Math.sin(g * Math.PI / 180), cx = (Math.min(...P.x) + Math.max(...P.x)) / 2, cy = (Math.min(...P.y) + Math.max(...P.y)) / 2, tx = tx0 - s * (c * cx - sn * cy), ty = ty0 - s * (sn * cx + c * cy);
  return { lon0, lat0, kx, s, c, sn, tx, ty, giro: g, erro: q[6] ? 99 : 5, erro95: q[6] ? 99 : 20, ll(x, y){ const X = s * (c * x - sn * y) + tx, Y = s * (sn * x + c * y) + ty; return [lon0 + X / kx, lat0 + Y / M_LAT]; }, xy(lon, lat){ const X = (lon - lon0) * kx - tx, Y = (lat - lat0) * M_LAT - ty; return [(c * X + sn * Y) / s, (-sn * X + c * Y) / s]; } };
}
/* o ponto mais perto de (x, y) num conjunto de segmentos [ax, ay, bx, by] */
export function perto(S, x, y){ let m = 1e18, r = null; for(const s of S){ const ex = s[2] - s[0], ey = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * ex + (y - s[1]) * ey) / (ex * ex + ey * ey || 1e-9))), px = s[0] + ex * t, py = s[1] + ey * t, d = (px - x) ** 2 + (py - y) ** 2; if(d < m){ m = d; r = [px, py, s]; } } return r && { x: r[0], y: r[1], s: r[2], d: Math.sqrt(m) }; }
export async function ancora(P, pistaDoMapa){
  if(!pistaDoMapa && ANCORAS[P.id]) return fixa(P, ANCORAS[P.id]);
  const L = pistaDoMapa || await linhas(P.id); if(!L) return null; const all = L.flat(), lon0 = (Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[0]))) / 2, lat0 = (Math.min(...all.map(p => p[1])) + Math.max(...all.map(p => p[1]))) / 2, kx = mLon(lat0);
  const S = L.flatMap(l => l.slice(1).map((p, i) => [(l[i][0] - lon0) * kx, (l[i][1] - lat0) * M_LAT, (p[0] - lon0) * kx, (p[1] - lat0) * M_LAT])), xs = P.x, ys = P.y, n = P.n; const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  /* jogo -> mapa: q = s R p + t, por mínimos quadrados com o ponto mais perto */
  let s = 1, c = 1, sn = 0, tx = -cx, ty = -cy, er = 0; for(let v = 0; v < 60; v++){ let A = 0, B = 0, W = 0, mx = 0, my = 0, qx = 0, qy = 0; const pr = []; for(let i = 0; i < n; i += 3){ const x = s * (c * xs[i] - sn * ys[i]) + tx, y = s * (sn * xs[i] + c * ys[i]) + ty, q = perto(S, x, y), w = 1 / (1 + (q.d / (v < 20 ? 60 : 12)) ** 2); pr.push([xs[i], ys[i], q.x, q.y, w]); W += w; mx += w * xs[i]; my += w * ys[i]; qx += w * q.x; qy += w * q.y; } mx /= W; my /= W; qx /= W; qy /= W; let D = 0; for(const [a, b, u, w2, w] of pr){ A += w * ((a - mx) * (u - qx) + (b - my) * (w2 - qy)); B += w * ((a - mx) * (w2 - qy) - (b - my) * (u - qx)); D += w * ((a - mx) ** 2 + (b - my) ** 2); } const h = Math.hypot(A, B); c = A / h; sn = B / h; s = h / D; tx = qx - s * (c * mx - sn * my); ty = qy - s * (sn * mx + c * my); }
  const es = []; for(let i = 0; i < n; i += 3) es.push(perto(S, s * (c * xs[i] - sn * ys[i]) + tx, s * (sn * xs[i] + c * ys[i]) + ty).d); es.sort((a, b) => a - b); er = es[Math.floor(es.length * .5)];
  return { lon0, lat0, kx, s, c, sn, tx, ty, giro: Math.atan2(sn, c) * 180 / Math.PI, erro: er, erro95: es[Math.floor(es.length * .95)],
    ll(x, y){ const X = s * (c * x - sn * y) + tx, Y = s * (sn * x + c * y) + ty; return [lon0 + X / kx, lat0 + Y / M_LAT]; }, xy(lon, lat){ const X = (lon - lon0) * kx - tx, Y = (lat - lat0) * M_LAT - ty; return [(c * X + sn * Y) / s, (-sn * X + c * Y) / s]; } };
}
