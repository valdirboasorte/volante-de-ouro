/* escreve em src/lugares-dados.js quais pistas têm o lugar de verdade, com a impressão digital de cada arquivo (vai no
   endereço), e junta os marcos feitos à mão (src/marcos/) num arquivo à parte, assets/corrida3d/marcos3d.js */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { build } from 'esbuild'; import { gunzipSync } from 'node:zlib';
const A = dirname(fileURLToPath(import.meta.url)), S = join(A, '..', '..', '..', 'assets', 'corrida3d'), D = join(S, 'lugares'), F = join(A, '..', 'src', 'lugares-dados.js'), MA = join(A, '..', 'src', 'marcos'), digital = f => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 8);
/* de onde veio cada relevo (licenças conferidas nas páginas oficiais em 24/12/2026) */
const RELEVO = {
  ign: '[IGN France](https://geoservices.ign.fr), RGE ALTI e LiDAR HD, Licence Ouverte Etalab 2.0',
  usgs: 'U.S. Geological Survey, [3D Elevation Program](https://www.usgs.gov/3d-elevation-program), domínio público',
  ahn: '[AHN](https://www.ahn.nl), Rijkswaterstaat, CC0 1.0',
  cnig: 'Obra derivada de MDT05, CC-BY 4.0 [scne.es](https://www.scne.es) (IGN/CNIG, Espanha)',
  tinitaly: 'Tarquini S., I. Isola, M. Favalli, A. Battistini, G. Dotta (2023). TINITALY, a digital elevation model of Italy with a 10 meters cell size (Version 1.1). Istituto Nazionale di Geofisica e Vulcanologia (INGV). https://doi.org/10.13127/tinitaly/1.1 (CC BY 4.0)',
  valonia: 'Service public de Wallonie (SPW), [Relief de la Wallonie, MNT 2021-2022](https://geoportail.wallonie.be/catalogue/a004e570-99d6-4fe5-b83d-49b774409278.html), CC BY 4.0, modificado',
  terrarium: '[Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) (Mapzen), com os avisos logo abaixo'
};
/* reescreve em CREDITOS.md a parte dos lugares, entre as duas marcas */
function creditos(ids){
  const F = join(S, 'CREDITOS.md'); if(!existsSync(F)) return; const s = readFileSync(F, 'utf8'), a = '<!-- lugares -->', b = '<!-- /lugares -->', i = s.indexOf(a), j = s.indexOf(b); if(i < 0 || j < 0) return; const de = {};
  for(const id of ids){ const c0 = readFileSync(join(D, id + '.bin')), c = c0[0] === 31 ? gunzipSync(c0) : c0, h = JSON.parse(c.subarray(8, 8 + c.readUInt32LE(4))); for(const q of String(h.cred || '').split(',').filter(Boolean)) (de[q] = de[q] || []).push(id); }
  const l = Object.keys(RELEVO).filter(k => de[k]).map(k => `| ${RELEVO[k]} | ${de[k].map(x => '`' + x + '`').join(', ')} |`), t = a + '\n| Relevo | Arquivos em `lugares/` |\n|---|---|\n' + l.join('\n') + '\n' + b, n = s.slice(0, i) + t + s.slice(j + b.length); if(n !== s) writeFileSync(F, n);
}
export async function indice(){
  const o = {}; if(existsSync(D)) for(const f of readdirSync(D).filter(f => f.endsWith('.bin')).sort()) o[f.slice(0, -4)] = digital(join(D, f));
  let m = { v: '', ids: [] }; if(existsSync(join(MA, 'indice.js'))){ const s = join(S, 'marcos3d.js'); await build({ entryPoints: [join(MA, 'indice.js')], bundle: true, format: 'esm', target: 'es2021', outfile: s, minify: true, legalComments: 'none', banner: { js: '/* Volante de Ouro: os marcos de cada pista em 3D. Fonte em ferramentas/corrida3d/src/marcos. */' }, logLevel: 'warning' }); const ids = [...readFileSync(join(MA, 'indice.js'), 'utf8').matchAll(/^\s+([a-z0-9_]+):/gm)].map(q => q[1]).filter(id => o[id]); m = { v: digital(s), ids }; }
  const t = `/* gerado por lugares/indice.mjs */\nexport const LUGARES = ${JSON.stringify(o)};\nexport const MARCOS = ${JSON.stringify(m)};\n`; if(!existsSync(F) || readFileSync(F, 'utf8') !== t) writeFileSync(F, t); creditos(Object.keys(o)); return o;
}
