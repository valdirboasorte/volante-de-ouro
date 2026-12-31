# Lataria: a caixa de ferramentas dos carros de carroceria feitos no Blender.
# Medidas em metros: d = atrás do eixo dianteiro (para trás é positivo), y = para a esquerda, z = altura.
# Só se modela a metade esquerda (y >= 0); a outra sai espelhada. O corpo nasce de "trilhos": linhas que correm
# ao longo do carro (meio do capô, vinco, alto do para-lama, ombro, soleira...), medidas em fotos e desenhos,
# e a superfície passa exatamente por elas.
import numpy as np

# os mesmos números de material do jogo (ferramentas/corrida3d/src/carros/kit.js)
M = dict(PINT=0, CARB=1, PRETO=2, ALU=3, ACO=4, BORR=5, DISCO=6, ESP=7, LUZR=8, FAROL=9, C1=10, C2=11, C3=12, ESPUMA=17, CROMO=18, COURO=19, RAD=22, ESCAPE=23, TCAM=24, VIDROE=25, ARO=26, LED=29, BRANCO=31, OURO=35, LUZB=37, GRELHA=38, LONA=39, GIRO=41, PISO=42, MAGN=43)
PI = np.pi


def liso01(a, b, x):
    x = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)


# ── curvas ──
def makima(x, y):
    """interpolação que passa pelos pontos sem dar barriga (Akima modificada)"""
    x = np.asarray(x, float); y = np.asarray(y, float); n = len(x)
    um = y.ndim == 1
    if um: y = y[:, None]
    if n == 1: return lambda q: (np.repeat(y, np.size(q), 0)[:, 0] if um else np.repeat(y, np.size(q), 0))
    h = np.diff(x)[:, None]; d = np.diff(y, axis=0) / h
    if n == 2: m = np.vstack([d, d])
    else:
        e = np.vstack([3 * d[0] - 2 * d[1], 2 * d[0] - d[1], d, 2 * d[-1] - d[-2], 3 * d[-1] - 2 * d[-2]])
        w1 = np.abs(e[3:] - e[2:-1]) + np.abs(e[3:] + e[2:-1]) / 2; w2 = np.abs(e[1:-2] - e[:-3]) + np.abs(e[1:-2] + e[:-3]) / 2
        s = w1 + w2; m = np.where(s < 1e-12, 0, (w1 * e[1:-2] + w2 * e[2:-1]) / np.where(s < 1e-12, 1, s))
    def f(q):
        q = np.clip(np.atleast_1d(np.asarray(q, float)), x[0], x[-1]); i = np.clip(np.searchsorted(x, q, 'right') - 1, 0, n - 2)
        H = h[i]; t = ((q - x[i])[:, None]) / H; t2 = t * t; t3 = t2 * t
        r = (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * H * m[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * H * m[i + 1]
        return r[:, 0] if um else r
    return f


def curva(t, padrao=0.):
    """número, [[d, v]...] ou None -> f(d)"""
    if t is None: return lambda q: np.full(np.size(q), padrao)
    if np.isscalar(t): return lambda q: np.full(np.size(q), float(t))
    t = np.asarray(t, float); return makima(t[:, 0], t[:, 1])


def canto(P, r, n=5, fecha=True):
    """contorno com os cantos arredondados. r: um raio só ou um por ponto"""
    P = np.asarray(P, float); N = len(P); r = np.full(N, float(r)) if np.isscalar(r) else np.asarray(r, float); o = []
    for i in range(N):
        a, b, c = P[i - 1], P[i], P[(i + 1) % N]
        if (not fecha and i in (0, N - 1)) or r[i] <= 1e-6: o.append(b); continue
        u, v = a - b, c - b; lu, lv = np.linalg.norm(u), np.linalg.norm(v)
        if lu < 1e-9 or lv < 1e-9: o.append(b); continue
        u /= lu; v /= lv; an = np.arccos(np.clip(u @ v, -1, 1)); t = min(r[i] / max(np.tan(an / 2), 1e-3), lu * .48, lv * .48); p, q = b + u * t, b + v * t
        for k in range(n + 1):
            s = k / n; o.append((1 - s) ** 2 * p + 2 * s * (1 - s) * b + s * s * q)
    return np.array(o)


def suave(P, n=60, fecha=False):
    """linha suave que passa pelos pontos (Catmull-Rom centrípeta)"""
    P = np.asarray(P, float); m = len(P); Q = np.vstack([P[-1], P, P[0], P[1]]) if fecha else np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    seg = m if fecha else m - 1; L = np.array([np.linalg.norm(Q[i + 2] - Q[i + 1]) for i in range(seg)]); T = np.concatenate([[0], np.cumsum(L)]); u = np.linspace(0, T[-1], n + 1)[:-1] if fecha else np.linspace(0, T[-1], n); o = []
    for x in u:
        i = min(np.searchsorted(T, x, 'right') - 1, seg - 1); t = 0 if L[i] < 1e-12 else (x - T[i]) / L[i]; a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]; k = lambda p, q: max(1e-4, np.sqrt(np.linalg.norm(q - p)))
        t1 = k(a, b); t2 = t1 + k(b, c); t3 = t2 + k(c, d); X = t1 + (t2 - t1) * t; A1 = (t1 - X) / t1 * a + X / t1 * b; A2 = (t2 - X) / (t2 - t1) * b + (X - t1) / (t2 - t1) * c; A3 = (t3 - X) / (t3 - t2) * c + (X - t2) / (t3 - t2) * d; B1 = (t2 - X) / t2 * A1 + X / t2 * A2; B2 = (t3 - X) / (t3 - t1) * A2 + (X - t1) / (t3 - t1) * A3; o.append((t2 - X) / (t2 - t1) * B1 + (X - t1) / (t2 - t1) * B2)
    return np.array(o)


# ── malhas: (V, F) com V n x 3 e F m x 3 ──
def grade(P, vira=False, fechaU=False, fechaV=False):
    """P[a][b] = [d, y, z] -> malha; os vértices ficam compartilhados"""
    P = np.asarray(P, float); nu, nv = P.shape[:2]; V = P.reshape(-1, 3); a = np.arange(nu if fechaU else nu - 1); b = np.arange(nv if fechaV else nv - 1); A, B = np.meshgrid(a, b, indexing='ij'); A2 = (A + 1) % nu; B2 = (B + 1) % nv
    p, r, t, w = (A * nv + B).ravel(), (A2 * nv + B).ravel(), (A * nv + B2).ravel(), (A2 * nv + B2).ravel()
    d1 = ((V[p] - V[w]) ** 2).sum(1) <= ((V[r] - V[t]) ** 2).sum(1); F = np.vstack([np.where(d1[:, None], np.c_[p, r, w], np.c_[p, r, t]), np.where(d1[:, None], np.c_[p, w, t], np.c_[t, r, w])])
    if vira: F = F[:, ::-1]
    return limpa(V, F)


def limpa(V, F, eps=1e-5):
    """solda vértices iguais e joga fora triângulo sem área"""
    k = np.round(V / eps).astype(np.int64); _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); F = inv[F]; V = V[i]
    ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); F = F[ok]; ar = np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1); F = F[ar > 1e-10]
    return enxuga(V, F)


def enxuga(V, F):
    if not len(F): return np.zeros((0, 3)), np.zeros((0, 3), int)
    u, inv = np.unique(F, return_inverse=True); return V[u], inv.reshape(F.shape)


def junta(*L):
    V, F, n = [], [], 0
    for v, f in L:
        if len(f): V.append(v); F.append(f + n); n += len(v)
    return (np.vstack(V), np.vstack(F)) if V else (np.zeros((0, 3)), np.zeros((0, 3), int))


espelha = lambda m: (m[0] * [1, -1, 1], m[1][:, ::-1])
inverte = lambda m: (m[0], m[1][:, ::-1])
def move(m, d=0, y=0, z=0): return m[0] + [d, y, z], m[1]
def gira(m, eixo, g, c=(0, 0, 0)):
    a = np.radians(g); C, S = np.cos(a), np.sin(a); R = {'y': [[C, 0, S], [0, 1, 0], [-S, 0, C]], 'z': [[C, -S, 0], [S, C, 0], [0, 0, 1]], 'd': [[1, 0, 0], [0, C, -S], [0, S, C]]}[eixo]; c = np.asarray(c, float); return (m[0] - c) @ np.array(R).T + c, m[1]


def normais(V, F):
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, F[:, k], n)
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]


# ── cortes ──
def dist_pol(p, C):
    """distância até um contorno fechado (negativa dentro). p: n x 2"""
    C = np.asarray(C, float); D = np.roll(C, -1, 0); r = np.full(len(p), 1e9); dentro = np.zeros(len(p), bool)
    for a, b in zip(C, D):
        ab = b - a; l = ab @ ab
        if l < 1e-16: continue
        t = np.clip(((p - a) @ ab) / l, 0, 1); q = p - a - t[:, None] * ab; r = np.minimum(r, q[:, 0] ** 2 + q[:, 1] ** 2)
        c = (a[1] > p[:, 1]) != (b[1] > p[:, 1])
        if c.any(): dentro ^= c & (p[:, 0] < (b[0] - a[0]) * (p[:, 1] - a[1]) / ((b[1] - a[1]) or 1e-12) + a[0])
    r = np.sqrt(r); return np.where(dentro, -r, r)


CURVA = [False]
def _divide(V, F, marca):
    """divide as arestas marcadas (pares ordenados), sem deixar fresta"""
    E = np.sort(np.stack([F, np.roll(F, -1, 1)], 2), 2); k = E[..., 0].astype(np.int64) * (len(V) + 1) + E[..., 1]; um = np.unique(k[marca]);
    if not len(um): return V, F
    a, b = um // (len(V) + 1), um % (len(V) + 1); novo = len(V) + np.arange(len(um)); M = (V[a] + V[b]) / 2
    if CURVA[0]:   # o ponto novo segue a curva da chapa, e não a corda: sem isto a parte refeita perto de um recorte ficava facetada
        N = normais(V, F); na, nb = N[a], N[b]; q = ((M - V[a]) * na).sum(1)[:, None] * na + ((M - V[b]) * nb).sum(1)[:, None] * nb; u, c = np.unique(k, return_counts=True); M = M - .375 * q * (((na * nb).sum(1) > .80) & (c[np.searchsorted(u, um)] > 1))[:, None]
    V2 = np.vstack([V, M]); pos = np.searchsorted(um, k); pos = np.clip(pos, 0, len(um) - 1); tem = um[pos] == k; m = np.where(tem, novo[pos], -1); n = tem.sum(1); O = [F[n == 0]]
    f, q = F[n == 3], m[n == 3]
    if len(f): O += [np.c_[f[:, 0], q[:, 0], q[:, 2]], np.c_[q[:, 0], f[:, 1], q[:, 1]], np.c_[q[:, 2], q[:, 1], f[:, 2]], np.c_[q[:, 0], q[:, 1], q[:, 2]]]
    s = n == 1
    if s.any():
        i = np.argmax(tem[s], 1); f, q = F[s], m[s]; r = np.arange(len(f)); A, B, C = f[r, i], f[r, (i + 1) % 3], f[r, (i + 2) % 3]; X = q[r, i]; O += [np.c_[A, X, C], np.c_[X, B, C]]
    s = n == 2
    if s.any():
        i = np.argmin(tem[s], 1); f, q = F[s], m[s]; r = np.arange(len(f)); A, B, C = f[r, i], f[r, (i + 1) % 3], f[r, (i + 2) % 3]; X, Y = q[r, (i + 1) % 3], q[r, (i + 2) % 3]; O += [np.c_[A, B, X], np.c_[A, X, Y], np.c_[Y, X, C]]
    return V2, np.vstack(O)


def corta(m, f, passo=.02, volta=3, larga=False):
    """corta a malha por uma função: f(V) < 0 fica dentro. Devolve (dentro, fora, contornos). larga: a chapa tem triângulos maiores que o recorte"""
    V, F = m
    if not len(F): return m, m, []
    for _ in range(volta):   # miúdo perto do corte, para o contorno sair redondo
        s = f(V); t = s[F]; mix = (t.min(1) < 0) & (t.max(1) >= 0) | (np.abs(t).min(1) < passo * .6)
        L = np.linalg.norm(V[np.roll(F, -1, 1)] - V[F], axis=2); mix = mix | (np.abs(t).min(1) < L.max(1)) if larga else mix; mk = mix[:, None] & (L > passo * 1.5)
        if not mk.any(): break
        V, F = _divide(V, F, mk)
    s = f(V); s = np.where(np.abs(s) < 1e-7, 1e-7, s); d = s < 0; t = d[F]; n = t.sum(1); D, O = [F[n == 3]], [F[n == 0]]; mx = (n == 1) | (n == 2)
    if mx.any():
        Fm = F[mx]; tm = t[mx]; um = tm.sum(1) == 1; i = np.where(um, np.argmax(tm, 1), np.argmin(tm, 1)); r = np.arange(len(Fm)); A, B, C = Fm[r, i], Fm[r, (i + 1) % 3], Fm[r, (i + 2) % 3]
        par = np.sort(np.vstack([np.c_[A, B], np.c_[A, C]]), 1); k = par[:, 0].astype(np.int64) * (len(V) + 1) + par[:, 1]; u, inv = np.unique(k, return_inverse=True); a, b = u // (len(V) + 1), u % (len(V) + 1); lo, hi = np.zeros(len(u)), np.ones(len(u)); sa = s[a]
        for _ in range(16):
            c = (lo + hi) / 2; fm = f(V[a] + (V[b] - V[a]) * c[:, None]); ig = (fm < 0) == (sa < 0); lo = np.where(ig, c, lo); hi = np.where(ig, hi, c)
        c = (lo + hi) / 2; base = len(V); V = np.vstack([V, V[a] + (V[b] - V[a]) * c[:, None]]); inv = inv.ravel() + base; X, Y = inv[:len(Fm)], inv[len(Fm):]
        so, res = np.c_[A, X, Y], np.vstack([np.c_[X, B, C], np.c_[X, C, Y]]); g = um; gg = np.r_[g, g]; D += [so[g], res[~gg]]; O += [so[~g], res[gg]]
        seg = np.where(um[:, None], np.c_[X, Y], np.c_[Y, X]); laços = _encadeia(seg)
    else: laços = []
    return enxuga(V, np.vstack(D)), enxuga(V, np.vstack(O)), [V[l] for l in laços]


def _encadeia(seg):
    de = {}
    for a, b in seg: de.setdefault(a, []).append(b)
    o = []
    while de:
        a0 = next(iter(de)); l = [a0]; a = a0
        while a in de:
            b = de[a].pop()
            if not de[a]: del de[a]
            l.append(b); a = b
            if b == a0: break
        if len(l) > 3: o.append(l)
    # pontas soltas que se emendam (o contorno que começa na linha do meio)
    mudou = True
    while mudou:
        mudou = False
        for i in range(len(o)):
            for j in range(len(o)):
                if i != j and o[i][0] != o[i][-1] and o[i][-1] == o[j][0]: o[i] = o[i] + o[j][1:]; o.pop(j); mudou = True; break
            if mudou: break
    return o


def alvo(plano, pts, raio=0, d=None, y=None, z=None, lisa=False, n=60):
    """função de corte a partir de um contorno visto de um lado: 'lado' (d, z), 'frente' (y, z), 'cima' (d, y).
    d, y, z: limites [mínimo, máximo] para não pegar o outro lado do carro"""
    C = suave(pts, n, True) if lisa else canto(pts, raio); ix = {'lado': [0, 2], 'frente': [1, 2], 'cima': [0, 1]}[plano]; lim = [(i, l) for i, l in ((0, d), (1, y), (2, z)) if l is not None]
    def f(V):
        r = dist_pol(V[:, ix], C)
        for i, (a, b) in lim:
            if a is not None: r = np.maximum(r, a - V[:, i])
            if b is not None: r = np.maximum(r, V[:, i] - b)
        return r
    f.contorno = C; f.plano = plano; return f


# ── a casca: trilhos -> superfície ──
def casca(trilhos, n, duro=None, da=None, db=None, passo=.055, q=1., extra=(), junto=()):
    """trilhos: [[nome, [[d, y, z]...]]...] do meio do carro até a soleira. Cada um começa e acaba onde a peça acaba de
    verdade; da/db: de onde até onde as estações são as mesmas para todos (nas pontas cada trilho encolhe até a sua).
    n: divisões entre um trilho e o outro; duro: {nome: 0 a 1 ou [[d, v]...]}, 1 = vinco.
    Devolve (grade [estação][ponto], índice de cada trilho)"""
    duro = duro or {}; T = [(nm, np.asarray(k, float)) for nm, k in trilhos]; d0 = min(k[0, 0] for _, k in T); d1 = max(k[-1, 0] for _, k in T); da = d0 if da is None else da; db = d1 if db is None else db
    ps = passo / max(.25, q); nos = {round(d0, 4), round(d1, 4), round(da, 4), round(db, 4)} | {round(float(e), 4) for e in extra}
    if q > .8:
        for _, k in T: nos |= {round(float(x), 4) for x in k[:, 0] if da < x < db}
    nos = sorted(nos); ds = [nos[0]]
    for x in nos[1:]:
        a = ds[-1]
        if x - a < .014 and x not in (round(d1, 4),): continue
        p = ps * (.5 if any(u < x and v > a for u, v in junto) else 1); c = max(1, int(np.ceil((x - a) / p))); ds += [a + (x - a) * (i + 1) / c for i in range(c)]
    ds = np.array(ds); G = []
    for nm, k in T:
        a, b = k[0, 0], k[-1, 0]; x = ds.copy()
        if a > d0 + 1e-9 and da > d0: x = np.where(ds < da, a + (ds - d0) * (da - a) / (da - d0), x)
        if b < d1 - 1e-9 and db < d1: x = np.where(ds > db, b - (d1 - ds) * (b - db) / (d1 - db), x)
        G.append(np.c_[x, makima(k[:, 0], k[:, 1:])(x)])
    G = np.array(G)                                       # [trilho][estação][3]
    H = np.array([np.clip(curva(duro.get(nm, 0))(G[j][:, 0]), 0, 1) for j, (nm, _) in enumerate(T)]); L = np.linalg.norm(np.diff(G, axis=0), axis=2) + 1e-6; J = len(T)
    ch = np.diff(G, axis=0) / L[..., None]; tan = np.zeros((J, 2) + G.shape[1:])     # tangentes de entrada e de saída
    for j in range(J):
        if j == 0: m = ch[0].copy(); m[:, 2] = 0 if abs(G[0][:, 1]).max() < 1e-6 else m[:, 2]; m[:, 0] = 0 if abs(G[0][:, 1]).max() < 1e-6 else m[:, 0]; tan[j] = [m, m]
        elif j == J - 1: tan[j] = [ch[-1], ch[-1]]
        else:
            a, b = L[j - 1][:, None], L[j][:, None]; m = (ch[j - 1] * b + ch[j] * a) / (a + b); m = m / np.maximum(np.linalg.norm(m, axis=1), 1e-9)[:, None]; h = H[j][:, None]; tan[j] = [m * (1 - h) + ch[j - 1] * h, m * (1 - h) + ch[j] * h]
    L0 = L.copy(); linhas = []; idx = {T[0][0]: 0}; tot = 0
    for j in range(J - 1):
        c = max(1, int(round(n[j] * max(.4, q)))); t = np.arange(c) / c; t2, t3 = t * t, t ** 3; l = L0[j][:, None]
        for i in range(c): linhas.append((2 * t3[i] - 3 * t2[i] + 1) * G[j] + (t3[i] - 2 * t2[i] + t[i]) * l * tan[j][1] + (3 * t2[i] - 2 * t3[i]) * G[j + 1] + (t3[i] - t2[i]) * l * tan[j + 1][0])
        tot += c; idx[T[j + 1][0]] = tot
    linhas.append(G[-1]); return np.array(linhas).transpose(1, 0, 2), idx


def rosto(borda, perfil, nt=12, q=1., n=3., frente=True, reto=False):
    """a frente (ou a traseira) do carro: fecha a boca da casca. borda: a primeira (ou última) linha da grade;
    perfil: a linha do meio vista de lado [[z, d]...] de cima para baixo; n: quanto a chapa é reta antes de dobrar no canto"""
    B = np.asarray(borda, float); pf = np.asarray(perfil, float); o = np.argsort(pf[:, 0]); fd = makima(pf[o, 0], pf[o, 1]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(B, axis=0), axis=1))]; s /= s[-1]; zc = pf[0, 0] + (pf[-1, 0] - pf[0, 0]) * s; dc = fd(zc); nt = max(4, int(round(nt * max(.4, q)))); t = np.sin(np.linspace(0, 1, nt + 1) * PI / 2) ** 1.0; nn = curva(n)(zc) if not np.isscalar(n) else np.full(len(zc), float(n)); G = []
    for u in t:
        g = u ** nn; z = zc + (B[:, 2] - zc) * u ** 1.5; G.append(np.c_[fd(np.clip(z, pf[o[0], 0], pf[o[-1], 0])) + (B[:, 0] - fd(np.clip(B[:, 2], pf[o[0], 0], pf[o[-1], 0]))) * g if reto else dc + (B[:, 0] - dc) * g, B[:, 1] * u, z])   # reto: os vincos da frente e da tampa correm na horizontal
    G = np.array(G).transpose(1, 0, 2); G[:, -1] = B; return G


# ── peças prontas ──
def tubo(P, r, seg=8, fecha=False, tampa=True, cima=(0, 0, 1), achata=2.):
    """tubo ao longo de uma linha. r: raio, (ra, rb) ou lista"""
    P = np.asarray(P, float); n = len(P); r = np.asarray(r, float); R = np.tile(r if r.ndim else [r, r], (n, 1)) if r.ndim < 2 else r; up = np.asarray(cima, float); A = []; g = np.arange(seg) / seg * 2 * PI; cx = np.sign(np.cos(g)) * np.abs(np.cos(g)) ** (2 / achata); sx = np.sign(np.sin(g)) * np.abs(np.sin(g)) ** (2 / achata)
    for i in range(n):
        a = P[(i - 1) % n if fecha else max(0, i - 1)]; b = P[(i + 1) % n if fecha else min(n - 1, i + 1)]; t = b - a; t = t / (np.linalg.norm(t) or 1); l = np.cross(t, up);
        if np.linalg.norm(l) < .02: l = np.cross(t, [1, 0, .01])
        l /= np.linalg.norm(l); c = np.cross(l, t); A.append(P[i] + np.outer(cx * R[i][0], l) + np.outer(sx * R[i][1], c))
    m = grade(np.array(A), True, fecha, True)
    if fecha or not tampa: return m
    return junta(m, leque(A[0], False), leque(A[-1], True))


def leque(l, vira=False):
    l = np.asarray(l, float); n = len(l); V = np.vstack([l, l.mean(0)]); F = np.c_[np.full(n, n), np.arange(n), (np.arange(n) + 1) % n]; return V, (F if vira else F[:, ::-1])


def orelhas(C):
    """triangula um contorno simples"""
    C = np.asarray(C, float); n = len(C); D = np.roll(C, -1, 0); ar = (C[:, 0] * D[:, 1] - D[:, 0] * C[:, 1]).sum(); I = list(range(n)) if ar > 0 else list(range(n))[::-1]; o = []; k = 0
    cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    while len(I) > 2 and k < 20000:
        ok = False
        for i in range(len(I)):
            p, q, r = I[i - 1], I[i], I[(i + 1) % len(I)]; k += 1
            if cr(C[p], C[q], C[r]) <= 1e-13: continue
            if any(cr(C[p], C[q], C[j]) >= -1e-13 and cr(C[q], C[r], C[j]) >= -1e-13 and cr(C[r], C[p], C[j]) >= -1e-13 for j in I if j not in (p, q, r)): continue
            o.append((p, q, r)); I.pop(i); ok = True; break
        if not ok: I.pop(0)
    return np.array(o, int), ar > 0


def placa(C, plano, pos, esp, desvio=None, fino=None):
    """chapa de espessura esp. plano: 'lado' (contorno em d, z), 'cima' (d, y) ou 'frente' (y, z)"""
    C = np.asarray(C, float); F, anti = orelhas(C); P = C
    if fino:
        V3 = np.c_[C, np.zeros(len(C))]
        for _ in range(6):
            L = np.linalg.norm(V3[np.roll(F, -1, 1)] - V3[F], axis=2); mk = L > fino
            if not mk.any(): break
            V3, F = _divide(V3, F, mk)
        P = V3[:, :2]
    pos_ = np.full(len(P), float(pos)) + (desvio(P[:, 0], P[:, 1]) if desvio else 0); n = len(P); mont = {'lado': lambda k: np.c_[P[:, 0], pos_ + k, P[:, 1]], 'cima': lambda k: np.c_[P[:, 0], P[:, 1], pos_ + k], 'frente': lambda k: np.c_[pos_ + k, P[:, 0], P[:, 1]]}[plano]; h = esp / 2; V = np.vstack([mont(h), mont(-h)])
    E = np.stack([F, np.roll(F, -1, 1)], 2).reshape(-1, 2); k = E[:, 0].astype(np.int64) * (n + 1) + E[:, 1]; kr = E[:, 1].astype(np.int64) * (n + 1) + E[:, 0]; bo = E[~np.isin(k, kr)]; A = np.vstack([F, F[:, ::-1] + n, np.c_[bo[:, 0], bo[:, 0] + n, bo[:, 1]], np.c_[bo[:, 1], bo[:, 0] + n, bo[:, 1] + n]])
    if plano != 'lado': A = A[:, ::-1]
    return limpa(V, A)


def caixa(c, l, r=.01, n=2):
    """caixa de cantos arredondados: centro c e lados l"""
    c = np.asarray(c, float); h = np.asarray(l, float) / 2; r = min(r, *h) * .999; la = np.linspace(-PI / 2, 0, n + 1); aneis = [(np.sin(a), np.cos(a), -1) for a in la] + [(np.sin(a + PI / 2), np.cos(a + PI / 2), 1) for a in la]; A = []
    for sz, cr, lz in aneis:
        v = []
        for q in range(4):
            for i in range(n + 1):
                a = q * PI / 2 + PI / 2 * i / n; sx = 1 if q in (0, 3) else -1; sy = 1 if q < 2 else -1; v.append([c[0] + sx * (h[0] - r) + np.cos(a) * r * cr, c[1] + sy * (h[1] - r) + np.sin(a) * r * cr, c[2] + lz * (h[2] - r) + sz * r])
        A.append(v)
    return junta(grade(np.array(A), False, False, True), leque(A[0], False), leque(A[-1], True))


def torno(perfil, seg=28, d=0, z=0, de=0, ate=2 * PI, vira=False):
    """gira um perfil [[raio, y]...] em volta de um eixo de lado a lado do carro"""
    pf = np.asarray(perfil, float); todo = abs(ate - de - 2 * PI) < 1e-6; g = de + (ate - de) * np.arange(seg if todo else seg + 1) / seg; P = np.array([np.c_[d + np.cos(a) * pf[:, 0], pf[:, 1], z + np.sin(a) * pf[:, 0]] for a in g]); return grade(P, not vira, todo)


def lamina(A, B, n=8, m=3, esp=.006, barriga=None):
    """superfície fina entre duas beiradas"""
    a, b = suave(A, n), suave(B, n); t = np.linspace(0, 1, m + 1); P = a[:, None] + (b - a)[:, None] * t[None, :, None]
    if barriga is not None: P = P + np.array([[barriga(i / (n - 1), u) for u in t] for i in range(n)])
    gu = np.gradient(P, axis=0); gv = np.gradient(P, axis=1); N = np.cross(gu, gv); N /= np.maximum(np.linalg.norm(N, axis=2), 1e-9)[..., None]; C, D = P + N * esp / 2, P - N * esp / 2; beira = [(0, k) for k in range(m + 1)] + [(i, m) for i in range(1, n)] + [(n - 1, k) for k in range(m - 1, -1, -1)] + [(i, 0) for i in range(n - 2, 0, -1)]
    L = np.array([[C[i, k] for i, k in beira], [D[i, k] for i, k in beira]]); return limpa(*junta(grade(C, False), grade(D, True), grade(L, True, False, True)))


def perfil_asa(n, e, f):
    x = .5 + .5 * np.cos(PI * np.arange(n + 1) / n); t = lambda x: 5 * e * (.2969 * np.sqrt(x) - .126 * x - .3516 * x ** 2 + .2843 * x ** 3 - .1015 * x ** 4) + .0035 * x; c = lambda x: -4 * f * x * (1 - x) * (1 + .5 * (x - .5)); x2 = .5 - .5 * np.cos(PI * np.arange(1, n + 1) / n); return np.vstack([np.c_[x, c(x) + t(x)], np.c_[x2, c(x2) - t(x2)]])


def asa(E, n=14, nc=10, ponta=True):
    """asa do meio para a ponta: [[y, z, d do bordo de ataque, corda, graus, espessura, curvatura]...]"""
    E = np.asarray(E, float); s = np.r_[0, np.cumsum(np.maximum(.004, np.linalg.norm(np.diff(E[:, :2], axis=0), axis=1)))]; f = makima(s, E); u = np.unique(np.r_[np.linspace(0, s[-1], n + 1), s]); P = []
    for x in u:
        y, z, d, c, a, e, k = f(x)[0]; p1, p0 = f(min(s[-1], x + .003))[0], f(max(0, x - .003))[0]; ty, tz = p1[0] - p0[0], p1[1] - p0[1]; L = np.hypot(ty, tz) or 1; ty /= L; tz /= L; q = perfil_asa(nc, e, k); ca, sa = np.cos(np.radians(a)), np.sin(np.radians(a)); dx = (q[:, 0] * ca - q[:, 1] * sa) * c; up = (q[:, 0] * sa + q[:, 1] * ca) * c; P.append(np.c_[d + dx, y - tz * up, z + ty * up])
    m = grade(np.array(P), True, False, True); return junta(m, leque(P[-1], False)) if ponta else m


# ── o carro: junta as peças e guarda para o jogo ──
class Carro:
    def __init__(s, id, q=1.): s.id = id; s.q = q; s.p = []; s.info = {}
    def poe(s, m, mat, reg=None, liso=38, peca=None, so=None, nome=None):
        """so: 'E' (só do lado esquerdo) ou 'D'; None = dos dois lados; 'I' = peça inteira, que não espelha"""
        if len(m[1]):
            V, F = np.asarray(m[0], float), np.asarray(m[1], int); e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); n = len(V) + 1; a, b = e[:, 0] * n + e[:, 1], e[:, 1] * n + e[:, 0]
            # peça fechada (tubo, chapa, lâmina) que saiu do avesso: desvira
            if len(np.intersect1d(a, b)) == len(np.unique(a)): P = V * [-1, 1, 1]; F = F if np.einsum('ij,ij->i', P[F[:, 0]], np.cross(P[F[:, 1]], P[F[:, 2]])).sum() >= 0 else F[:, ::-1]
            s.p.append(dict(V=V, F=F, m=M[mat] if mat in M else mat, r=reg, l=liso, k=peca, so=so, n=nome))
        return s
    def tri(s): return sum(len(p['F']) * (1 if p['so'] else 2) for p in s.p)
