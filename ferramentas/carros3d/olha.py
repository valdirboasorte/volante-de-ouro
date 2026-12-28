# Olha um carro sem abrir o Blender: python3 olha.py módulo função args saída.jpg [vistas] [largura] [colunas]
# vistas: l lado, F frente, T trás, c cima, f frente 3/4, t trás 3/4, p perto da frente, q perto da traseira. Rosa = peça virada para dentro.
import sys, os, ctypes, subprocess, tempfile, importlib, numpy as np
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQ)
import lata; from PIL import Image
so = os.path.join(tempfile.gettempdir(), 'olha_%d.so' % int(os.path.getmtime(AQ + '/olha.c')))
if not os.path.exists(so): subprocess.check_call(['gcc', '-O3', '-ffast-math', '-shared', '-fPIC', AQ + '/olha.c', '-o', so, '-lm'])
R = ctypes.CDLL(so).ras; fp = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float))
COR = {0: (.60, .045, .04, 1, 1), 1: (.03, .03, .032, .6, 1), 2: (.018, .018, .02, .3, 1), 3: (.55, .55, .57, .7, 1), 4: (.32, .33, .35, .7, 1), 5: (.02, .02, .02, .15, 1), 7: (.7, .72, .75, 1, 1), 8: (.5, .02, .02, .8, 1), 9: (1, .98, .92, .5, 1), 17: (.05, .05, .05, .1, 1), 18: (.6, .6, .62, 1, 1), 23: (.25, .22, .2, .6, 1), 25: (.05, .055, .065, 1, 1), 29: (1, .2, .15, .3, 1), 31: (.85, .85, .85, .6, 1), 38: (.012, .012, .014, .1, 1), 'vidro': (.05, .06, .07, 1, .45)}
def sopa(C, rodas=True):
    P, N, K = [], [], []
    def mete(V, F, m, lis):
        W = np.c_[-V[:, 0], V[:, 1], V[:, 2]]; T = W[F]; n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); un = n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; ac = np.zeros_like(W)
        for k in range(3): np.add.at(ac, F[:, k], n)
        ac /= np.maximum(np.linalg.norm(ac, axis=1), 1e-12)[:, None]; vn = ac[F]; co = np.cos(np.radians(lis)); duro = (vn * un[:, None]).sum(2) < co; vn = np.where(duro[..., None], un[:, None], vn); P.append(T); N.append(vn); K.append(np.tile(np.array(COR.get(m, (.3, .3, .5, .5, 1)), float), (len(F), 1)))
    for p in C.p:
        if p['so'] != 'D': mete(p['V'], p['F'], p['m'], p['l'])
        if p['so'] not in ('E', 'I'): E = lata.espelha((p['V'], p['F'])); mete(E[0], E[1], p['m'], p['l'])
    if rodas:
        for r in C.info.get('rodas', []):
            R0, w, y = r['D'] / 2, r['w'], r['y']; a = R0 * .68
            for m, pf in ((2, [[a, y - w / 2], [R0 - .02, y - w / 2], [R0, y - w / 2 + .03], [R0, y + w / 2 - .03], [R0 - .02, y + w / 2], [a, y + w / 2 - .004]]), (4, [[a, y + w / 2 - .004], [a - .02, y + w / 2 - .03], [.06, y + w / 2 - .05], [.0005, y + w / 2 - .05]])):
                t = lata.torno(pf, 40, r['d'], R0, vira=True); mete(t[0], t[1], m, 40); e = lata.espelha(t); mete(e[0], e[1], m, 40)
    P, N, K = np.concatenate(P), np.concatenate(N), np.concatenate(K); o = np.argsort(K[:, 4] < 1, kind='stable'); return P[o], N[o], K[o]
def vista(S, olho, alvo, W, H, f=None, larg=None, ss=2):
    P, N, K = S; w, h = W * ss, H * ss; olho, alvo = np.array(olho, float), np.array(alvo, float); d = alvo - olho; d /= np.linalg.norm(d); up = np.array([0, 0, 1.]) if abs(d[2]) < .95 else np.array([1., 0, 0]); r = np.cross(d, up); r /= np.linalg.norm(r); u = np.cross(r, d); Q = P - olho; z = Q @ d; e = w / 2 / np.tan(np.radians(f / 2)) if f else w / larg; k = e / z if f else e
    s = np.stack([w / 2 + (Q @ r) * k, h / 2 - (Q @ u) * k, (1 / z) if f else 1 / (z + 1)], 2); A = [np.ascontiguousarray(x, np.float32) for x in (s, N, P, K, olho)]; zb = np.zeros(w * h, np.float32); im = np.zeros((h * w, 3), np.float32); im[:] = np.repeat(np.linspace(.62, .40, h), w)[:, None]; R(w, h, fp(zb), fp(im), len(P), fp(A[0]), fp(A[1]), fp(A[2]), fp(A[3]), fp(A[4]))
    im = im.reshape(h, w, 3).reshape(H, ss, W, ss, 3).mean((1, 3)); return Image.fromarray((np.clip(im, 0, 1) ** (1 / 1.9) * 255).astype(np.uint8))
def folha(C, vis='ftlFTc', W=560, cols=2):
    I = C.info; me = -(I['frente'] + I['tras']) / 2; L = I['tras'] - I['frente']; S = sopa(C); V = {'f': ((me + 5.4, 3.9, 1.75), (me + .15, 0, .50), 42), 't': ((me - 5.4, 3.9, 1.95), (me - .15, 0, .50), 42), 'l': ((me, 20, .66), (me, 0, .66), None, L * 1.03), 'F': ((20, 0, .66), (0, 0, .66), None, 2.3), 'T': ((-20, 0, .66), (0, 0, .66), None, 2.3), 'c': ((me, 0, 20), (me, 0, 0), None, L * 1.03), 'p': ((me + 4.0, 2.1, 1.15), (me + 1.7, .25, .55), 30), 'q': ((me - 4.0, 2.1, 1.35), (me - 1.7, .25, .62), 30)}; o = []
    for v in vis: a = V[v]; H = int(W * {'l': .32, 'c': .46, 'F': .60, 'T': .60}.get(v, .52)); o.append(vista(S, a[0], a[1], W, H, *a[2:]))
    li = [o[i:i + cols] for i in range(0, len(o), cols)]; F = Image.new('RGB', (W * cols, sum(max(i.height for i in l) for l in li)), (90, 90, 90)); y = 0
    for l in li:
        for i, x in enumerate(l): F.paste(x, (i * W, y))
        y += max(i.height for i in l)
    return F
if __name__ == '__main__':
    a = sys.argv[1:]; C = getattr(importlib.import_module(a[0]), a[1])(*[x for x in a[2].split(',') if x]); folha(C, a[4] if len(a) > 4 else 'ftlFTc', int(a[5]) if len(a) > 5 else 560, int(a[6]) if len(a) > 6 else 2).save(a[3], quality=90); print(C.id, C.tri(), 'triângulos')
