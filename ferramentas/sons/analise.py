"""Ouve a gravação por números: acha os trechos em que o motor segura (ou varia pouco) o giro.
   Uso: python -I ferramentas/sons/analise.py <arquivo> [...]
   Mostra, por arquivo, os melhores trechos: início, duração, quanto o tom varia (semitons),
   quão limpo é o motor (0 a 1: parte da energia que está nas notas, e não no chiado) e o volume."""
import sys, subprocess, os
import numpy as np

SR = 22050
N, H = 2048, 512
FMIN, FMAX, OIT = 90.0, 5200.0, 48     # faixa usada e quantos passos por oitava


def ler(f, sr=SR, canais=1):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', str(canais), '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True)
    x = np.frombuffer(p.stdout, dtype='<f4').astype(np.float64)
    return x if canais == 1 else x.reshape(-1, canais)


def espectro(x):
    n = 1 + max(0, (len(x) - N) // H)
    j = np.hanning(N)
    q = np.lib.stride_tricks.sliding_window_view(x, N)[::H][:n] * j
    return np.abs(np.fft.rfft(q, 2 * N, axis=1))


def emLog(S):
    """o espectro numa escala de oitavas: mudar o giro vira só um deslocamento"""
    f = np.fft.rfftfreq(2 * N, 1 / SR)
    nb = int(np.log2(FMAX / FMIN) * OIT)
    alvo = FMIN * 2 ** (np.arange(nb) / OIT)
    i = np.clip(np.searchsorted(f, alvo), 1, len(f) - 1)
    t = (alvo - f[i - 1]) / (f[i] - f[i - 1])
    L = np.log(1e-5 + S[:, i - 1] * (1 - t) + S[:, i] * t)
    # tira o formato geral: sobram os picos (as notas do motor)
    k = OIT // 2 * 2 + 1
    pad = np.pad(L, ((0, 0), (k // 2, k // 2)), mode='edge')
    c = np.cumsum(np.pad(pad, ((0, 0), (1, 0))), axis=1)
    med = (c[:, k:] - c[:, :-k]) / k
    P = np.maximum(L - med, 0)
    return P, L


def desloca(a, b, mx):
    """quanto o espectro b está acima do a, em passos (com fração), e o quanto se parecem"""
    m = len(a); r = []
    na = np.linalg.norm(a) + 1e-9; nb = np.linalg.norm(b) + 1e-9
    for d in range(-mx, mx + 1):
        if d >= 0: v = np.dot(a[:m - d], b[d:])
        else: v = np.dot(a[-d:], b[:m + d])
        r.append(v)
    r = np.array(r); i = int(np.argmax(r)); f = 0.0
    if 0 < i < len(r) - 1:
        den = r[i - 1] - 2 * r[i] + r[i + 1]
        if abs(den) > 1e-9: f = .5 * (r[i - 1] - r[i + 1]) / den
    return i - mx + f, r[i] / (na * nb)


def curva(P):
    """altura relativa quadro a quadro (em passos de 1/OIT de oitava): soma de pequenos passos,
       medidos contra uma média do passado recente já alinhada"""
    n = len(P); y = np.zeros(n); s = np.ones(n)
    ref = P[0].copy(); base = 0.0
    m = P.shape[1]
    for t in range(1, n):
        d, sim = desloca(ref, P[t], 5)
        y[t] = base + d; s[t] = sim
        k = int(round(d))
        al = np.roll(ref, k)
        if k > 0: al[:k] = 0
        elif k < 0: al[k:] = 0
        ref = .7 * al + .3 * P[t]
        base = base + k
    return y, s


def limpeza(S, L):
    f = np.fft.rfftfreq(2 * N, 1 / SR); u = (f > 90) & (f < 5000)
    A = S[:, u] ** 2
    med = np.median(A, axis=1, keepdims=True)
    return np.sum(np.where(A > 12 * med, A, 0), axis=1) / (np.sum(A, axis=1) + 1e-12)


def trechos(f, durs=(1.2, 2.0, 3.0)):
    x = ler(f); S = espectro(x)
    if len(S) < 8: return []
    P, L = emLog(S); y, s = curva(P); v = np.sqrt(np.mean(S ** 2, axis=1)); h = limpeza(S, L)
    r = []
    for d in durs:
        k = int(d * SR / H)
        if k + 2 >= len(y): continue
        for a in range(0, len(y) - k, max(1, k // 10)):
            q = slice(a, a + k)
            var = (np.percentile(y[q], 95) - np.percentile(y[q], 5)) * 12 / OIT
            r.append((h[q].mean() * s[q].mean() * (v[q].mean() / (v.max() + 1e-9)) ** .35 / (1 + var / 4), a * H / SR, d, var, h[q].mean(), s[q].mean(), 20 * np.log10(v[q].mean() / (v.max() + 1e-9) + 1e-9)))
    r.sort(reverse=True); bons = []
    for c in r:
        if all(abs(c[1] - b[1]) > .5 * c[2] for b in bons): bons.append(c)
        if len(bons) >= 4: break
    return bons


if __name__ == '__main__':
    for f in sys.argv[1:]:
        print(os.path.basename(f))
        for c in trechos(f): print('   %.2f  em %6.2fs  dur %.1f  varia %4.1f st  limpo %.2f  igual %.2f  vol %5.1f dB' % c)
