"""Chão: fotos de materiais (ambientCG e Poly Haven, CC0) -> camadas de 1024 px.
   cNN.webp = cor; nNN.avif = normal (r,g) + altura (b). Imprime a cor média de cada uma, que o jogo usa para acertar o tom."""
import sys, os, json, numpy as np
from PIL import Image
V, SAI = sys.argv[1], sys.argv[2]
def acg(n, res='2K'): b = f'{V}/acg/{n}/{n}_{res}-JPG_'; return b + 'Color.jpg', b + 'NormalGL.jpg', b + 'Displacement.jpg'
def ph(n): b = f'{V}/tex/{n}/'; return b + 'cor.jpg', b + 'nor.jpg', b + 'alt.jpg'
L = [('asfalto', ph('asphalt_track')), ('escape', acg('Road014A')), ('velho', acg('Asphalt026C')), ('grama', acg('Grass004')), ('gramaseca', acg('Ground037')), ('brita', acg('Gravel041', '1K')), ('areia', acg('Ground079S', '1K')),
     ('terra', acg('Ground048', '1K')), ('concreto', acg('Concrete034', '1K')), ('mata', ph('forest_leaves_02')), ('seco', acg('Ground103', '1K')), ('duna', acg('Ground080', '1K'))]
out = []
for i, (nome, (c, n, h)) in enumerate(L):
    C = Image.open(c).convert('RGB').resize((1024, 1024), Image.LANCZOS); N = Image.open(n).convert('RGB').resize((1024, 1024), Image.LANCZOS)
    H = Image.open(h); H = np.asarray(H.convert('I;16') if H.mode.startswith('I') else H.convert('L')).astype(np.float32); H = np.asarray(Image.fromarray(H).resize((1024, 1024), Image.BOX)); a, b = np.percentile(H, [1, 99]); H = ((H - a) / max(1e-6, b - a)).clip(0, 1)
    x = np.asarray(C).astype(np.float32) / 255; lin = np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4); m = lin.mean((0, 1))
    nn = np.asarray(N).astype(np.float32); nn = np.stack([nn[..., 0], nn[..., 1], H * 255], -1).round().astype(np.uint8)
    C.save(f'{SAI}/c{i:02d}.webp', quality=80, method=5); Image.fromarray(nn).save(f'{SAI}/n{i:02d}.avif', quality=62, subsampling='4:4:4', speed=6)
    out.append(dict(nome=nome, media=[round(float(v), 4) for v in m])); print(i, nome, m.round(3), os.path.getsize(f'{SAI}/c{i:02d}.webp') // 1024, os.path.getsize(f'{SAI}/n{i:02d}.avif') // 1024, 'KB', flush=True)
json.dump(out, open(f'{SAI}/chao.json', 'w'), indent=0)
