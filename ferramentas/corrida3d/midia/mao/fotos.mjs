/* as fotos da luva e da manga (Blender, PNG) viram os AVIF do jogo: node fotos.mjs pasta/f1 ../../../../assets/corrida3d/mao/f1 | node fotos.mjs pasta/manga .../manga manga */
import sharp from 'sharp'; import { statSync } from 'node:fs';
const [E, SAI, MANGA] = process.argv.slice(2);
const av = (s, f, q) => s.avif({ quality: q, chromaSubsampling: '4:4:4', effort: 6 }).toFile(f).then(() => console.log(f.split('/').pop(), Math.round(statSync(f).size / 1024), 'KB'));
const cinza = async f => (await sharp(f).resize(512, 512).removeAlpha().toColourspace('b-w').raw().toBuffer({ resolveWithObject: true }));
if(MANGA){ const a = await sharp(E + '_a.png').resize(256, 256).removeAlpha().toColourspace('b-w').raw().toBuffer({ resolveWithObject: true }), n = 65536, o = Buffer.alloc(n * 3); for(let i = 0; i < n; i++) o[i * 3] = a.data[i * a.info.channels]; await av(sharp(o, { raw: { width: 256, height: 256, channels: 3 } }), SAI + '_a.avif', 55); await av(sharp(E + '_n.png').removeAlpha().resize(512, 512), SAI + '_n.avif', 62); process.exit(0); }
const a = await cinza(E + '_a.png'), t = await cinza(E + '_t.png'), n = 512 * 512, o = Buffer.alloc(n * 3); for(let i = 0; i < n; i++){ o[i * 3] = a.data[i * a.info.channels]; o[i * 3 + 1] = t.data[i * t.info.channels]; }
await Promise.all([av(sharp(E + '_n.png').removeAlpha(), SAI + '_n.avif', 62), av(sharp(E + '_m.png').removeAlpha(), SAI + '_m.avif', 55), av(sharp(o, { raw: { width: 512, height: 512, channels: 3 } }), SAI + '_a.avif', 55)]);
