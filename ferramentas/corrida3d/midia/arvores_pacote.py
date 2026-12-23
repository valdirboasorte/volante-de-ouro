"""npz do Blender -> duas imagens: cor (webp) e normal+recorte (avif 4:4:4).
   python -I arvores_pacote.py saida caminho/abeto=abeto ..."""
import sys, json, numpy as np, os
from PIL import Image, ImageFilter
SAI = sys.argv[1]
def borra(a, r):
    H, W = a.shape; f = max(1, r // 2); h, w = H // f, W // f; p = a[:h * f, :w * f].reshape(h, f, w, f).mean((1, 3))
    for _ in range(3): p = (p + np.roll(p, 1, 0) + np.roll(p, -1, 0)) / 3; p = (p + np.roll(p, 1, 1) + np.roll(p, -1, 1)) / 3
    return np.repeat(np.repeat(p, f, 0), f, 1)[:H, :W]
for par in sys.argv[2:]:
    npz, nome = par.split('='); z = np.load(npz + '.npz'); al = z['al'].astype(np.float32).clip(0, 1); cor = np.nan_to_num(z['cor'].astype(np.float32)); nor = np.nan_to_num(z['nor'].astype(np.float32)); ao = np.nan_to_num(z['ao'].astype(np.float32)); m = z['med']; del z
    c = cor * (.45 + .55 * ao.clip(0, 1))[..., None]; media = (c * al[..., None]).sum((0, 1)) / al.sum()
    # a cor vaza para fora do recorte (sem contorno escuro na redução)
    acc, w = c * al[..., None], al.copy()
    for r in (2, 4, 16, 64):
        W = borra(w, r); ok = W > 1e-4
        for k in range(3):
            C = borra(acc[..., k], r); acc[..., k] = np.where(ok, acc[..., k] + C / np.maximum(W, 1e-5) * (1 - w).clip(0, 1), acc[..., k])
        w = np.where(ok, 1, w).astype(np.float32)
    s = np.where(acc <= .0031308, acc * 12.92, 1.055 * np.maximum(acc, 1e-8) ** (1 / 2.4) - .055)
    Image.fromarray((s.clip(0, 1) * 255 + .5).astype(np.uint8)).save(f'{SAI}/{nome}_c.webp', quality=84, method=5)
    n = nor / np.maximum(np.linalg.norm(nor, axis=-1, keepdims=True), 1e-5); n[..., :2] *= (al > .02)[..., None]
    b = np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, al], -1)
    Image.fromarray((b.clip(0, 1) * 255 + .5).astype(np.uint8)).save(f'{SAI}/{nome}_n.avif', quality=70, subsampling='4:4:4', speed=6)
    d = dict(alt=round(float(m[0]), 2), raio=round(float(m[1]), 2), lw=round(float(m[2]), 3), lh=round(float(m[3]), 3), az=int(m[4]), el=[int(v) for v in m[6:]])
    print(nome, d, 'albedo', media.round(3), [os.path.getsize(f'{SAI}/{nome}_{e}') // 1024 for e in ('c.webp', 'n.avif')], 'KB', flush=True)
    j = f'{SAI}/arvores.json'; t = json.load(open(j)) if os.path.exists(j) else {}; t[nome] = d; json.dump(t, open(j, 'w'), indent=1)
