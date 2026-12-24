/* ═════════════════════════════════════════════════════════════════
   TRAÇADOS APROXIMADOS (circuitos que o OpenStreetMap não tem como pista)
   Provas de estrada e ovais que já não existem, sem mapa livre para copiar (os que têm
   mapa no Wikimedia Commons estão em pistas-mapas.py). Em vez do desenho genérico do jogo:
   - estrada: a linha passa pelas coordenadas reais dos lugares por onde a prova
     passava (cidades, vilas, curvas famosas), na ordem da volta;
   - oval: a forma do oval (círculo, oval de milha, retangular) no comprimento oficial.
   Tudo é escalado para o comprimento oficial pelo jogo (Pista.construir).
   O jogo mostra esses traçados como "aproximados".
   Uso: node ferramentas/pistas-aprox.mjs   (grava dados/tracados-aprox.js) */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const R0 = 6371008.8;

/* lat/lon → metros (x leste, y norte), em volta do centro */
function geo(lista){
  const lat0 = lista.reduce((a, p) => a + p[0], 0) / lista.length, lon0 = lista.reduce((a, p) => a + p[1], 0) / lista.length;
  const c = Math.cos(lat0 * Math.PI / 180);
  return lista.map(([la, lo]) => [(lo - lon0) * Math.PI / 180 * R0 * c, (la - lat0) * Math.PI / 180 * R0]);
}
/* oval de retas e curvas iguais: reta = fração do comprimento nas retas */
function oval(L, reta, n = 48){
  const r = L * (1 - reta) / (2 * Math.PI), s = L * reta / 2, pts = [];
  for(let i = 0; i < n; i++){
    const t = i / n;
    if(t < .25){ const a = -Math.PI / 2 + t * 4 * Math.PI; pts.push([s / 2 + r * Math.cos(a), r * Math.sin(a)]); }
    else if(t < .5){ const u = (t - .25) * 4; pts.push([s / 2 - u * s, r]); }
    else if(t < .75){ const a = Math.PI / 2 + (t - .5) * 4 * Math.PI; pts.push([-s / 2 + r * Math.cos(a), r * Math.sin(a)]); }
    else { const u = (t - .75) * 4; pts.push([-s / 2 + u * s, -r]); }
  }
  return pts;
}
function arco(cx, cy, r, a0, a1, n){
  return Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
}
/* pontos a cada ~18 m, também nas retas, e os cantos amaciados */
function liga(P, vezes){
  let o = [];
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 18)); for(let k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
  for(let v = 0; v < vezes; v++) o = o.map((q, i) => { const a = o[(i - 1 + o.length) % o.length], b = o[(i + 1) % o.length]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
  return o;
}
/* o retângulo de Indianápolis: retas de 5/8 de milha, retas curtas de 1/8 e quatro curvas de 1/4 */
function retangulo(L){
  const r = L * .1 / (Math.PI / 2), a = L * .125, b = L * .025;
  return liga([...arco(a, -b, r, -90, 0, 14), ...arco(a, b, r, 0, 90, 14), ...arco(-a, b, r, 90, 180, 14), ...arco(-a, -b, r, 180, 270, 14)], 3);
}
const PISTAS = {
  /* ── estradas fechadas, pelos lugares por onde a volta passava ── */
  it_tar: { nome: 'Piccolo Circuito delle Madonie', comp: 72000, tipo: 'estrada', sentido: 'anti',
    nota: 'Cerda – Caltavuturo – Scillato – Collesano – Campofelice – a reta de Buonfornello',
    pts: geo([[37.9045, 13.8155], [37.8600, 13.8500], [37.8196, 13.8913], [37.8569, 13.9078], [37.8900, 13.9600], [37.9180, 13.9890], [37.9700, 13.9300], [38.0050, 13.8790], [37.9960, 13.8300], [37.9500, 13.8100]]) },
  it_mil: { nome: 'Mille Miglia (Brescia – Roma – Brescia)', comp: 1597000, tipo: 'estrada', sentido: 'hor',
    nota: 'o percurso dos anos 50, cidade por cidade',
    pts: geo([[45.54, 10.22], [45.44, 10.99], [45.55, 11.55], [45.41, 11.88], [44.84, 11.62], [44.42, 12.20], [43.91, 12.91], [43.62, 13.52],
              [42.46, 14.21], [42.35, 13.40], [42.40, 12.86], [41.90, 12.50], [42.42, 12.10], [43.32, 11.33], [43.77, 11.25], [44.49, 11.34],
              [44.65, 10.92], [44.80, 10.33], [45.05, 9.70], [45.13, 10.02], [45.16, 10.79]]) },
  /* ── ovais ── */
  us_lan: { nome: 'Langhorne Speedway', comp: 1609, tipo: 'oval', sentido: 'anti', nota: 'a milha quase circular ("Big Left Turn")', pts: oval(1609, .04, 40) },
  us_spr: { nome: 'Springfield Mile', comp: 1609, tipo: 'oval', sentido: 'anti', nota: 'oval de terra de uma milha', pts: oval(1609, .32) },
  us_syr: { nome: 'Syracuse Mile', comp: 1609, tipo: 'oval', sentido: 'anti', nota: 'oval de terra de uma milha', pts: oval(1609, .32) },
  us_sac: { nome: 'Sacramento Mile', comp: 1609, tipo: 'oval', sentido: 'anti', nota: 'oval de terra de uma milha', pts: oval(1609, .32) },
  us_ont: { nome: 'Ontario Motor Speedway', comp: 4023, tipo: 'oval', sentido: 'anti', nota: 'a planta de Indianápolis, copiada na Califórnia (demolido em 1981)', pts: retangulo(4023) },
  ns_col: { nome: 'Los Angeles Memorial Coliseum', comp: 402, tipo: 'oval', sentido: 'anti', nota: 'o oval de um quarto de milha dentro do estádio', pts: oval(402, .3, 32) }
};

/* nas estradas, pontos ao longo de cada reta: a curva fica só nos lugares de verdade
   (sem isso a suavização do jogo arredonda a reta inteira) */
function densa(pts){
  const out = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    out.push(p);
    const n = Math.max(0, Math.floor(d / Math.max(150, d / 8)) - 1);
    for(let k = 1; k <= n; k++){ const t = k / (n + 1); if(t > .12 && t < .88) out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return out;
}
Object.keys(PISTAS).forEach(id => { if(PISTAS[id].tipo === 'estrada') PISTAS[id].pts = densa(PISTAS[id].pts); });

/* pontos em decímetros, diferenças (o formato dos outros traçados) */
const out = {};
for(const id of Object.keys(PISTAS)){
  const p = PISTAS[id];
  const cx = p.pts.reduce((a, q) => a + q[0], 0) / p.pts.length, cy = p.pts.reduce((a, q) => a + q[1], 0) / p.pts.length;
  let px = 0, py = 0; const v = [];
  p.pts.forEach(q => { const x = Math.round((q[0] - cx) * 10), y = Math.round((q[1] - cy) * 10); v.push(x - px, y - py); px = x; py = y; });
  out[id] = { f: 'aprox', tipo: p.tipo, nome: p.nome, comp: p.comp, sentido: p.sentido, nota: p.nota, pts: v.join(',') };
}
/* o mesmo circuito com outro id no jogo */
out.dt_ave = { alias: 'de_avu' };
writeFileSync(join(RAIZ, 'dados', 'tracados-aprox.js'), `/* Traçados aproximados de circuitos que o OpenStreetMap não tem como pista de corrida
   nem têm mapa livre (provas de estrada e ovais que já não existem), gerados por
   ferramentas/pistas-aprox.mjs. Pontos em decímetros (diferenças, x leste, y norte);
   o jogo escala para o comprimento oficial e mostra como traçado aproximado.
   As coordenadas dos lugares vêm do OpenStreetMap (© colaboradores, ODbL). */
var PISTAS_APROX = ${JSON.stringify(out)};
`);
console.log(Object.keys(out).length + ' traçados aproximados');
