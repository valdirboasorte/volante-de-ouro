# O construtor comum dos carros de carroceria fechada (NASCAR, GT3, Hypercar, Stock Car).
# Cada carro é um dicionário de medidas (d atrás do eixo dianteiro, y para a esquerda, z altura, em metros):
#   trilhos  linhas ao longo do carro, do meio até a soleira   cabine  as linhas do teto e dos vidros
#   perfil   a frente vista de lado [[z, d]...]                cauda   a traseira
#   rodas    [[d, y, diâmetro, largura]...]                    arcos   raio de cada caixa de roda
#   cortes   pedaços da lataria que são de outro material: grades, faróis, tomadas de ar, lanternas
from lata import *


def parede(l, v):
    """a parede de um recorte afundado: olha para o meio do buraco"""
    m = grade([l, l + v], False); V, F = m
    if not len(F): return m
    P = V * [-1, 1, 1]; n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); k = (n * ((l.mean(0) + v / 2) * [-1, 1, 1] - P[F].mean(1))).sum()   # no eixo do jogo (x para a frente)
    return m if k > 0 else inverte(m)


SENT = -1   # na metade esquerda, a conta da face aponta para dentro
def carroceria(id, o, q=1.):
    CURVA[0] = bool(o.get('larga'))
    C = Carro(id, q); fino = q > .8; medio = q > .4; T = [[k, o['trilhos'][k]] for k in o.get('ordem', 'cvfpsmibo')]; ps = o.get('passo', .06)
    G, ix = casca(T, o.get('div', [4, 3, 3, 3, 5, 5, 3, 2]), o.get('duro'), da=o['da'], db=o['db'], passo=ps, q=q, junto=o.get('junto', ()))
    fr = rosto(G[0], o['perfil'], o.get('nfr', 13), q, n=o.get('nf', 3.4), reto=o.get('reto', False)); corpo = junta(grade(G, True), grade(fr) if not o.get('labio') else grade(np.array([G[0] + v for v in np.array(o['labio'], float)[::-1]] + [G[0]]), True))   # labio: a borda da frente só dobra para baixo e para trás, e o vão entre o bico e os para-lamas fica aberto
    if o.get('cauda'): corpo = junta(corpo, grade(rosto(G[-1], o['cauda'], o.get('ntr', 11), q, n=o.get('nt', 3.4), reto=o.get('retoT', o.get('reto', False))), True))
    corpo = limpa(*corpo)
    for i, (d, y, D, w) in enumerate(o['rodas']):
        r = o['arcos'][i]; R = D / 2; yi = y - w / 2 - o.get('folgaRoda', .045); kz = o.get('arcoz', (1, 1))[i]; f = lambda V: np.maximum(np.hypot(V[:, 0] - d, np.where(V[:, 2] > R, (V[:, 2] - R) * kz, V[:, 2] - R)) - r, yi - V[:, 1]); _, corpo, L = corta(corpo, f, .030 / max(.35, q)); zb = min([p[2] for l in L for p in l] or [.1]) + .012; yo = max([p[1] for l in L for p in l] or [y]) - .012
        for l in L:
            l = l[l[:, 2] > zb]
            if len(l) > 8 and medio: l = l[::2] if len(l) > 40 else l; b = l.copy(); b[:, 1] -= .030; C.poe(parede(l, np.array([0, -.030, 0])), 'PRETO', liso=50)
        fr_ = r + o.get('forro', .010); T = torno([[fr_, yo - .02], [fr_, yi], [.05, yi]], max(14, int(28 * q)), d, R, -.55, PI + .55, True); TV = np.array(T[0], float)
        if kz != 1: TV[:, 2] = np.where(TV[:, 2] > R, R + (TV[:, 2] - R) / kz, TV[:, 2])
        C.poe((TV, *T[1:]), 'PRETO', liso=50)
    pele = {'corpo': corpo, 'cab': None}
    def corte(onde, pl, pts, r, mat, fundo=0, aro=0, dir=(1, 0, 0), beira='PRETO', reg=None, dentro=(), d=None, y=None, z=None, passo=.022, lisa=False, liso=38):
        """tira um pedaço da pele e o devolve em outro material, afundado; dentro: pedaços dele em outros materiais"""
        P, pele[onde], L = corta(pele[onde], alvo(pl, pts, r, d=d, y=y, z=z, lisa=lisa), passo / max(.4, q), **(dict(volta=5, larga=True) if o.get('larga') else {}))
        if not len(P[1]): return
        v = np.array(dir, float) * fundo
        if medio:
            for p2, m2, *res in dentro:
                f2, sobe = (res + [0, 0])[:2]; E, P, _ = corta(P, alvo(pl, p2, .004, d=d, y=y, z=z), .014 / q); n = normais(*E) if len(E[1]) else 0; C.poe((E[0] + v + np.array(dir, float) * f2 + (n * sobe if sobe else 0), E[1]), m2, liso=liso)
        if mat is not None: C.poe((P[0] + v, P[1]), mat, reg, liso=liso)
        for l in L:
            if len(l) > 26: l = np.vstack([l[:-1:2], l[-1:]])
            if fundo and medio and len(l) > 3: C.poe(parede(l, v), beira, liso=40)
            if aro and fino and len(l) > 6: C.poe(tubo(l, aro, 4, False, False), 'PRETO')
    for c in o.get('cortes', ()): corte('corpo', *c[:4], **(c[4] if len(c) > 4 else {}))
    def poeCorpo():
        if o.get('meio'):   # faces de frente e de costas no meio do carro (degraus, bocas): seguem a pintura da lateral, não a do bico nem a da cauda
            V, F = pele['corpo']; m = V[F].mean(1); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n /= np.maximum(1e-12, np.linalg.norm(n, axis=1))[:, None]; s = (abs(n[:, 0]) > .8) & (m[:, 0] > o['meio'][0]) & (m[:, 0] < o['meio'][1])
            if s.any(): C.poe(enxuga(V, F[s]), 'PINT', '#fun', liso=o.get('liso', 34), peca='corpo'); pele['corpo'] = enxuga(V, F[~s])
        if o.get('soleira'):   # o pé da porta, escondido atrás do para-lama: pinta com a cabine, não com o para-lama que passa na frente dele
            d0, d1, y1, kn = (*o['soleira'], .4)[:4]; V, F = pele['corpo']; m = V[F].mean(1); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n /= np.maximum(1e-12, np.linalg.norm(n, axis=1))[:, None]; s = (m[:, 0] > d0) & (m[:, 0] < d1) & (m[:, 1] < y1) & (n[:, 1] * SENT > abs(n[:, 2]) * kn)
            if s.any(): C.poe(enxuga(V, F[s]), 'PINT', '#cab', liso=o.get('liso', 34), peca='corpo'); pele['corpo'] = enxuga(V, F[~s])
        if o.get('ladoInt') is not None:   # a parede de dentro dos para-lamas também tem lugar próprio: ela olha para o meio do carro e não pode receber a pintura do outro lado
            V, F = pele['corpo']; m = V[F].mean(1); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n /= np.maximum(1e-12, np.linalg.norm(n, axis=1))[:, None]; s = (m[:, 1] > o['ladoInt']) & (abs(n[:, 0]) <= .8) & (n[:, 1] * SENT < -abs(n[:, 2]) * .56)
            if s.any(): C.poe(enxuga(V, F[s]), 'PINT', '#int', liso=o.get('liso', 34), peca='corpo')
            C.poe(enxuga(V, F[~s]), 'PINT', liso=o.get('liso', 34), peca='corpo', nome='corpo')
        else: C.poe(pele['corpo'], 'PINT', liso=o.get('liso', 34), peca='corpo', nome='corpo')
        if medio:
            for d0, d1, y0, z0 in o.get('avesso', ()):   # o lado de dentro da chapa, que aparece pelos buracos do para-lama
                V, F = pele['corpo']; m = V[F].mean(1); s = (m[:, 0] > d0) & (m[:, 0] < d1) & (m[:, 1] > y0) & (m[:, 2] > z0); n = normais(V, F); C.poe(enxuga(V + n * .007, F[s][:, ::-1]), o.get('avessoM', 'PRETO'))
    if not o.get('sob'): poeCorpo()
    # ── cabine ──
    if 'cabine' in o:
        K = [[k, o['cabine'][k]] for k in o.get('cordem', 'cxtjn')]; H, jx = casca(K, o.get('cdiv', [4, 4, 4, 4]), o.get('cduro', {'t': [[.6, .75], [1.2, .5], [2.4, .5], [3.2, .7]], 'x': .05}), da=o['cda'], db=o['cdb'], passo=.065, q=q, extra=o.get('cextra', ()), junto=o.get('cjunto', ())); pele['cab'] = limpa(*grade(H, True)); vid = []; tt = np.array(o['cabine']['t']); ty = makima(tt[:, 0], tt[:, 1])
        def janela(f, aro=.0055, faixa=None):
            D, pele['cab'], L = corta(pele['cab'], f, .024 / max(.4, q))
            if faixa and len(D[1]): fa, D, _ = corta(D, faixa, .03 / q); C.poe(fa, o['pb'].get('faixaM', 'PINT'), liso=40, peca='faixa')
            vid.append(D)
            if aro and medio:
                for l in L:
                    if len(l) > 6: C.poe(tubo(np.vstack([l[:-1:2], l[-1:]]) if len(l) > 14 else l, aro, 4, False, False), 'PRETO')
        pb = o['pb']; W = pb.get('meia', .6); fx = pb.get('faixa')
        if 'cima' in pb: janela(alvo('cima', pb['cima'], pb.get('r', .01), z=pb.get('z')))
        elif 'lado' in pb: janela(alvo('lado', pb['lado'], pb.get('r', .01)), faixa=alvo('lado', fx, .001) if fx else None)
        else: janela(lambda V: np.maximum.reduce([V[:, 1] - (ty(V[:, 0]) - pb['folga']), pb['d0'] + pb.get('k0', .2) * np.minimum(V[:, 1] / W, 1.2) ** 2 - V[:, 0], V[:, 0] - (pb['d1'] + pb.get('k1', .1) * (V[:, 1] / W) ** 2)]), faixa=(lambda V: pb['faixa'] + pb.get('k1', .1) * (V[:, 1] / W) ** 2 - V[:, 0]) if 'faixa' in pb else None)
        if o.get('vt'): vt = o['vt']; janela(lambda V: np.maximum.reduce([V[:, 1] - np.minimum(ty(V[:, 0]) - vt['folga'], vt.get('ymax', 9)), vt['d0'] + vt.get('k0', .03) * (V[:, 1] / W) ** 2 - V[:, 0], V[:, 0] - vt['d1'] - vt.get('k1', 0) * (V[:, 1] / W) ** 2]))
        for pts, r, lim in o.get('jfrente', ()): janela(alvo('frente', pts, r, **lim))   # vidro em pé, como o de trás de uma picape
        for pts, r in o['janelas']: janela(alvo('lado', pts, r, y=[o.get('yjan', .40), None]))
        for c in o.get('ccortes', ()): corte('cab', *c[:4], **(c[4] if len(c) > 4 else {}))
        if o.get('ladoCab') is not None:   # a lateral da cabine atrás de d ganha lugar próprio na pintura: o adesivo do para-lama não aparece nela
            V, F = pele['cab']; m = V[F].mean(1); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n /= np.maximum(1e-12, np.linalg.norm(n, axis=1))[:, None]; s = (m[:, 0] > o['ladoCab']) & (abs(n[:, 0]) <= .8) & (abs(n[:, 1]) > abs(n[:, 2]) * o.get('cabK', .56))
            C.poe(enxuga(V, F[s]), 'PINT', '#cab', liso=40, peca='cabine'); C.poe(enxuga(V, F[~s]), 'PINT', liso=40, peca='cabine', nome='cabine')
        else: C.poe(pele['cab'], 'PINT', liso=40, peca='cabine', nome='cabine')
        fc = o.get('forroCab', (.972, .013)); C.poe((pele['cab'][0] * [1, fc[0], 1] - [0, 0, fc[1]], pele['cab'][1][:, ::-1]), 'ESPUMA')   # forroCab: mais folga, para o forro não furar a chapa nas malhas simplificadas
        for V, F in vid: C.poe((V * [1, .994, 1] - [0, 0, .003], F), 'vidro')
        for plano, pts, r, so, lim in o.get('selos', ()):   # adesivo colado no vidro (número do carro, nome do piloto): recebe a pintura do corpo no mesmo lugar
            f = alvo(plano, pts, r, **lim)
            for V, F in vid:
                if len(F): D, _, _ = corta((V, F), f, .02 / max(.4, q)); len(D[1]) and C.poe((D[0] + normais(*D) * .002, D[1]), 'PINT', liso=40, peca='faixa', so=so)
    if o.get('sob'):   # a parte do corpo que fica embaixo da cabine é forro escuro: pelos vidros não se vê a pintura do teto no chão
        V, F = pele['corpo']; T = np.concatenate([v[g] for v, g in [pele['cab']] + vid if len(g)]); e = .02; u = np.array([[i, j] for i in range(9) for j in range(9 - i)]) / 8; Q = np.einsum('kc,tcx->tkx', np.c_[u, 1 - u.sum(1)], T).reshape(-1, 3); teto = {}
        for i, j, z in zip(np.round(Q[:, 0] / e).astype(int).tolist(), np.round(Q[:, 1] / e).astype(int).tolist(), Q[:, 2].tolist()): teto[i, j] = max(z, teto.get((i, j), -9))
        for eixo in (0, 1):   # a testeira e outras peças recortadas do teto deixam buracos no mapa: fecham com a altura dos vizinhos
            L = {}
            for c, z in teto.items(): L.setdefault(c[eixo], []).append((c[1 - eixo], z))
            for f, l in L.items():
                l.sort()
                for (a, za), (b, zb) in zip(l, l[1:]):
                    if 1 < b - a < 22:
                        for k in range(a + 1, b): teto[(f, k) if eixo == 0 else (k, f)] = min(za, zb)
        m = V[F].mean(1); s = np.array([min(teto.get((i + a, abs(j + b)), -9) for a in (-2, 0, 2) for b in (-2, 0, 2)) > z + o['sob'] for i, j, z in zip(np.round(m[:, 0] / e).astype(int).tolist(), np.round(m[:, 1] / e).astype(int).tolist(), m[:, 2].tolist())], bool)
        if o.get('sobfino') and medio:   # carro claro: o forro é cortado bem na linha em que o vidro encosta na chapa, sem o serrilhado dos triângulos inteiros
            from scipy.interpolate import LinearNDInterpolator
            _, u = np.unique(np.round(T.reshape(-1, 3)[:, :2], 4), axis=0, return_index=True); P = T.reshape(-1, 3)[u]; h = LinearNDInterpolator(P[:, :2], P[:, 2], fill_value=-9.); D, pele['corpo'], _ = corta((V, F), lambda v: np.clip(v[:, 2] + o['sob'] * .2 - h(v[:, 0], np.abs(v[:, 1])), -.2, .2), .024 / q)
            if len(D[1]): C.poe(D, 'PRETO', liso=40)
        elif s.any(): C.poe(enxuga(V, F[s]), 'PRETO', liso=40); pele['corpo'] = enxuga(V, F[~s])
        poeCorpo()
    # ── por baixo ──
    if 'assoalho' in o: p, z = o['assoalho']; C.poe(placa(p, 'cima', z, .016, fino=.5), 'PRETO', liso=25)
    if 'splitter' in o: p, z, e = o['splitter']; C.poe(placa(p, 'cima', z, e, fino=.3 if fino else .6), 'CARB', liso=25)
    if 'extra' in o: o['extra'](C, o, q)
    if o.get('ajuste') is not None:   # a correção fina da lente: a mesma conta para todas as peças
        for p in C.p: p['V'] = o['ajuste'](p['V'])
    C.info = dict(nome=o.get('nome', id), rodas=[dict(d=d, y=y, D=D, w=w) for d, y, D, w in o['rodas']], ee=o['rodas'][1][0], arcos=o['arcos'], **o['info']); return C


def sai(pts, *d):
    """troca pontos de uma linha: sai(linha, [d, y, z], ...) põe ou substitui o ponto de mesmo d"""
    t = {round(p[0], 4): p for p in pts}; t.update({round(p[0], 4): p for p in d}); return [t[k] for k in sorted(t)]


def adapta(t, f):
    """aplica f(d, y, z) -> [d, y, z] a todas as linhas de um dicionário de trilhos"""
    return {k: [list(map(float, f(*p))) for p in v] for k, v in t.items()}


def malhas_retas(C, d, y, z, w, h, nx, nz, mat='PRETO', e=.004, plano='frente'):
    """as barras de uma grade, em xadrez"""
    for i in range(1, nx): C.poe(caixa([d, y - w / 2 + w * i / nx, z], [.010, e, h], .001, 1), mat, so='I')
    for i in range(1, nz): C.poe(caixa([d, y, z - h / 2 + h * i / nz], [.010, w, e], .001, 1), mat, so='I')
