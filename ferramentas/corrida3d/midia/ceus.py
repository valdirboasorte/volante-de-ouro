"""Os céus fotografados (Poly Haven, CC0) no formato do jogo.
   Entrada: .hdr 4k. Saída: metade de cima em WebP + uma base suave (float16) + os dados do sol.
   céu(direção) = base(direção) * 2^((textura - .5) * 2 * R)  -> sem faixas no azul liso."""
import sys, os, json, base64, numpy as np
from PIL import Image
ENT, SAI = sys.argv[1], sys.argv[2]
R = 3.0; BW, BH = 64, 26; BAIXO = 8  # graus abaixo do horizonte
def ler(p):
    b = open(p, 'rb').read(); i = b.index(b'\n\n') + 2; j = b.index(b'\n', i); d = b[i:j].split(); H, W = int(d[1]), int(d[3]); i = j + 1
    a = np.frombuffer(b, np.uint8); out = np.empty((H, 4, W), np.uint8)
    for y in range(H):
        assert a[i] == 2 and a[i+1] == 2; i += 4
        for c in range(4):
            x = 0; lin = out[y, c]
            while x < W:
                n = int(a[i]); i += 1
                if n > 128: n -= 128; lin[x:x+n] = a[i]; i += 1
                else: lin[x:x+n] = a[i:i+n]; i += n
                x += n
    m = out[:, :3].transpose(0, 2, 1).astype(np.float32); e = out[:, 3].astype(np.int32)
    return m * np.exp2(e - 136.0)[..., None].astype(np.float32) * (e > 0)[..., None]
def borra(a, s):  # gaussiana separável, com volta no eixo x
    r = int(s * 3); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum(); o = np.zeros_like(a)
    for d, w in zip(range(-r, r + 1), k): o += np.roll(a, d, 1) * w
    p = np.pad(o, ((r, r), (0, 0), (0, 0)), 'edge'); q = np.zeros_like(a)
    for d, w in zip(range(2 * r + 1), k): q += p[d:d + a.shape[0]] * w
    return q
def reduz(a, f): H, W = a.shape[0] // f, a.shape[1] // f; return a[:H*f, :W*f].reshape(H, f, W, f, 3).mean((1, 3))
dados = {}
for nome in sys.argv[3:]:
    hdr, chave = nome.split('=')
    im = ler(f'{ENT}/{hdr}.hdr'); H, W, _ = im.shape
    lum = im @ np.array([.2126, .7152, .0722], np.float32)
    el = (0.5 - (np.arange(H) + .5) / H) * np.pi; dO = (np.pi / H) * (2 * np.pi / W) * np.cos(el)[:, None]
    ceu = el > 0; med = float((lum * dO)[ceu].sum() / dO.repeat(W, 1)[ceu].sum())
    # o sol: o ponto mais claro
    p = np.unravel_index(np.argmax(np.where(ceu[:, None], lum, 0)), lum.shape); pico = float(lum[p])
    az = (np.arange(W) + .5) / W * 2 * np.pi
    sol = None; teto = med * 14
    if pico > med * 60:
        s = np.array([np.cos(el[p[0]]) * np.cos(az[p[1]]), np.cos(el[p[0]]) * np.sin(az[p[1]]), np.sin(el[p[0]])])
        ce = np.cos(el)[:, None]; cosa = ce * np.cos(az)[None] * s[0] + ce * np.sin(az)[None] * s[1] + np.sin(el)[:, None] * s[2]
        perto = cosa > np.cos(np.radians(6)); exc = np.where(perto[..., None], np.maximum(im - teto, 0), 0)
        E = (exc * dO[..., None]).sum((0, 1)); sol = dict(el=float(np.degrees(el[p[0]])), az=float(np.degrees(az[p[1]])), E=[float(v) for v in E])
    im = np.minimum(im, teto * (im / np.maximum(lum, 1e-6)[..., None]).clip(0, 2.2))
    # SH de ordem 2 (luz difusa do céu; metade de baixo é tratada no jogo)
    X = np.cos(el)[:, None] * np.cos(az)[None]; Y = np.repeat(np.sin(el)[:, None], W, 1); Z = np.cos(el)[:, None] * np.sin(az)[None]
    linhas = int(H * (.5 + BAIXO / 180)); im = im[:linhas]
    # base suave em log
    lg = np.log2(np.maximum(im, med * 1e-4)); peq = reduz(lg, 16).astype(np.float32); sv = borra(peq, 7.0)
    yy = (np.arange(BH) + .5) / BH * sv.shape[0] - .5; xx = (np.arange(BW) + .5) / BW * sv.shape[1] - .5
    def am(a, y, x, volta=True):
        y0 = np.clip(np.floor(y).astype(int), 0, a.shape[0] - 1); y1 = np.minimum(y0 + 1, a.shape[0] - 1); fy = np.clip(y - y0, 0, 1)[:, None, None]
        xf = np.floor(x).astype(int); x0 = xf % a.shape[1]; x1 = (xf + 1) % a.shape[1]; fx = (x - xf)[None, :, None]
        return (a[y0][:, x0] * (1 - fx) + a[y0][:, x1] * fx) * (1 - fy) + (a[y1][:, x0] * (1 - fx) + a[y1][:, x1] * fx) * fy
    base = am(sv, yy, xx).astype(np.float32)
    def bs(a, y, x):  # o mesmo filtro (b-spline cúbico) que o shader usa
        def pesos(f): return ((1-f)**3/6, (3*f**3-6*f**2+4)/6, (-3*f**3+3*f**2+3*f+1)/6, f**3/6)
        yf = np.floor(y).astype(int); xf = np.floor(x).astype(int); py = pesos(y - yf); px = pesos(x - xf); o = 0
        for i, wy in zip(range(-1, 3), py):
            l = a[np.clip(yf + i, 0, a.shape[0] - 1)]
            for j, wx in zip(range(-1, 3), px): o = o + l[:, (xf + j) % a.shape[1]] * (wx[None, :, None] * wy[:, None, None]).astype(np.float32)
        return o
    cheia = bs(base, (np.arange(linhas) + .5) / linhas * BH - .5, (np.arange(W) + .5) / W * BW - .5)
    res = (lg - cheia) / (2 * R) + .5; print(chave, 'fora da faixa %.3f%%' % (100 * float(((res < 0) | (res > 1)).mean())), 'med %.3f' % med, 'sol', sol)
    q = np.clip(res * 255 + np.random.default_rng(1).uniform(-.5, .5, res.shape), 0, 255).round().astype(np.uint8)
    Image.fromarray(q).save(f'{SAI}/{chave}.webp', quality=95, method=5)
    del cheia, res, lg; dados[chave] = dict(R=R, bw=BW, bh=BH, baixo=BAIXO, med=med, sol=sol, base=base64.b64encode(base.astype('<f2').tobytes()).decode(), fonte=hdr)
    print('  ', os.path.getsize(f'{SAI}/{chave}.webp') // 1024, 'KB', flush=True)
json.dump(dados, open(f'{SAI}/_{sys.argv[3].split("=")[1]}.json', 'w'))
