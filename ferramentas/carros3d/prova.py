# confere se cada peça pronta olha para fora
from lata import *; from exporta import orienta
t = dict(caixa=caixa([1, .5, .5], [.4, .2, .1]), tubo=tubo([[0, .5, .5], [1, .5, .5]], .05), tubo_lado=tubo([[.5, 0, .5], [.5, 1, .5]], .05), placa_lado=placa([[0, 0], [1, 0], [1, 1], [0, 1]], 'lado', .5, .1), placa_cima=placa([[0, 0], [1, 0], [1, 1], [0, 1]], 'cima', .5, .1), placa_frente=placa([[0, 0], [1, 0], [1, 1], [0, 1]], 'frente', .5, .1), lamina=lamina([[0, 0, 0], [0, 1, 0]], [[1, 0, 0], [1, 1, 0]], 4, 2, .1), asa=asa([[0, 1, 0, .3, 5, .1, .05], [.8, 1, 0, .3, 5, .1, .05]]), leque=leque([[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]]))
for k, m in t.items(): print(k.ljust(14), round(orienta(*m), 5))
import nextgen; C = nextgen.nextgen(); 
for p in C.p:
    if p['n']:
        V, F = p['V'], p['F']; P = V * [-1, 1, 1]; n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); c = P[F].mean(1); s = np.abs(n[:, 1]) > np.abs(n[:, 2]) ; print(p['n'], 'lado', round((n[s, 1] > 0).mean(), 3), 'cima', round((n[~s, 2] > 0).mean(), 3))
import collections; c = collections.Counter(); inv = {v: k for k, v in M.items()}
for p in C.p: c[str(inv.get(p['m'], p['m'])) + (' ' + p['n'] if p['n'] else '')] += len(p['F'])
print(c.most_common(14))
for p in C.p:
    if p['n'] == 'corpo':
        V, F = p['V'], p['F']; P = V * [-1, 1, 1]; n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); q = P[F].mean(1); f = q[:, 0] > .97; print('frente', round((n[f, 0] > 0).mean(), 3)); f = q[:, 0] < -3.76; print('tras', round((n[f, 0] < 0).mean(), 3))
