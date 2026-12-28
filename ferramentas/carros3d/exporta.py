# Grava um carro no formato do jogo: python3 exporta.py (ou blender -b -P exporta.py --) modulo função argumento
# assets/corrida3d/carros/<id>.bin = gzip de: 'VDOC', tamanho do cabeçalho, cabeçalho em JSON e, para cada nível de detalhe,
# as peças (posições em décimos de milímetro e índices, os dois guardados como diferença para o anterior, que aperta bem).
# Só vai a metade esquerda: o jogo espelha.
import sys, os, json, gzip, struct, importlib, numpy as np
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQ)
NIVEIS = [1., .55, .28]; ESC = 10000.


def orienta(V, F):
    """volume com sinal (x para a frente): positivo quando a peça fechada olha para fora"""
    P = V * [-1, 1, 1]; return np.einsum('ij,ij->i', P[F[:, 0]], np.cross(P[F[:, 1]], P[F[:, 2]])).sum() / 6


def pacote(faz, arg):
    niveis, corpo, info, tri = [], [], None, []
    for q in NIVEIS:
        C = faz(*arg, q=q)
        if info is None: info = C.info; info['id'] = C.id
        meio = (info['frente'] + info['tras']) / 2; gr = {}
        for p in C.p: gr.setdefault((p['m'], p['r'], p['l'], p['k'], p['so']), []).append(p)
        if q == 1.:   # onde ficam as peças que têm lugar próprio na pintura: '#nome' de lado (d, z), '^nome' de cima (d, y)
            pl = {}; inc = info.get('inclina') or {}   # inclina: parede deitada, medida pela própria rampa: (z + k·|y|) / √(1 + k²)
            for p in C.p:
                r = p['r']
                if r and r[0] in '#^': V = p['V']; k = inc.get(r, 0); a, b = V[:, 0], (V[:, 2] + k * abs(V[:, 1])) / (1 + k * k) ** .5 if r[0] == '#' else abs(V[:, 1]); e = pl.get(r, [9, -9, 9, -9]); pl[r] = [min(e[0], a.min()), max(e[1], a.max()), min(e[2], b.min()), max(e[3], b.max())]
            if pl: info['placas'] = {k: [round(float(v[0]) - .01, 3), round(float(v[1]) + .01, 3), round(float(v[2]) - .01, 3), round(float(v[3]) + .01, 3)] for k, v in pl.items()}
        cab = []; tri.append(C.tri())
        for (m, r, l, k, so), L in gr.items():
            V, F, n = [], [], 0
            for p in L: V.append(p['V']); F.append(p['F'] + n); n += len(p['V'])
            V, F = np.vstack(V), np.vstack(F); Q = np.round((V - [meio, 0, 0]) * [-1, 1, 1] * ESC).astype(np.int64)
            Q, inv = np.unique(Q, axis=0, return_inverse=True); F = inv.ravel()[F]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
            # vértices na ordem em que os triângulos os pedem: a diferença fica pequena
            u, i = np.unique(F.ravel(), return_index=True); o = u[np.argsort(i)]; pos = np.zeros(len(Q), int); pos[o] = np.arange(len(o)); Q = Q[o]; F = pos[F]
            if abs(Q).max() > 32767 or len(Q) > 65535: raise ValueError('peça fora do limite')
            d = np.diff(np.vstack([[0, 0, 0], Q]), axis=0); corpo.append((d & 0xffff).astype('<u2').T.tobytes()); e = np.diff(np.r_[0, F.ravel()]); corpo.append((e & 0xffff).astype('<u2').tobytes())
            g = {'m': m, 'v': len(Q), 't': len(F)}
            if r: g['r'] = r
            if l != 38: g['l'] = l
            if k: g['k'] = k
            if so: g['s'] = so
            cab.append(g)
        niveis.append(cab)
    h = json.dumps({'info': info, 'niveis': niveis}, separators=(',', ':'), ensure_ascii=False).encode()
    h += b' ' * (-(len(h) + 8) % 4); return gzip.compress(b'VDOC' + struct.pack('<I', len(h)) + h + b''.join(corpo), 9, mtime=0), info, tri


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; m = importlib.import_module(a[0]); b, info, tri = pacote(getattr(m, a[1]), a[2].split(',')); d = os.path.join(AQ, '..', '..', 'assets', 'corrida3d', 'carros'); os.makedirs(d, exist_ok=True); f = os.path.join(d, info['id'] + '.bin'); open(f, 'wb').write(b); print(info['id'], round(len(b) / 1024), 'KB', tri)
