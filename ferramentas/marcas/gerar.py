#!/usr/bin/env python
"""Prepara as logos baixadas para o jogo.

Le os arquivos originais (fora do repositorio), recorta a sobra, tira o fundo branco quando
ele nao faz parte da marca, reduz e grava em assets/marcas/<id>.webp. Junto sai o indice
assets/marcas/indice.js com o que o jogo precisa para decidir como mostrar cada uma sobre a
tinta de um carro: proporcao, cores dominantes, se tem fundo proprio e se aceita uma cor so.

uso: python -I ferramentas/marcas/gerar.py D:/site/_vdo_midia/logos [D:/site/_vdo_midia/logos_epoca/mil]

Com a segunda pasta saem tambem as logos antigas: epocas.json diz, para cada marca, ate que ano
cada desenho valeu ([ultimo ano, numero da imagem, como tirar o branco]); depois do ultimo vale a
logo atual. Os arquivos saem como <id>~<ultimo ano>.webp.
"""
import json, os, sys
from collections import deque
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
FONTE = sys.argv[1]
SAIDA = os.path.join(RAIZ, 'assets', 'marcas')
ESC = json.load(open(os.path.join(AQUI, 'escolhas.json'), encoding='utf8'))
LARG, ALT = 560, 300
EPOCA = sys.argv[2] if len(sys.argv) > 2 else None
SO = set(sys.argv[3:])  # so estas marcas (o resto do indice fica como esta)
EPS = json.load(open(os.path.join(AQUI, 'epocas.json'), encoding='utf8'))


def abrir(rel):
    im = Image.open(os.path.join(FONTE, rel))
    return im.convert('RGBA')


def branco_vira_vazio(a):
    """todo o branco vira transparente (marcas impressas direto sobre o papel, sem branco proprio)"""
    b = a.astype(float)
    al = np.clip((255 - b[:, :, :3].min(axis=2)) / 235.0, 0, 1)
    al2 = np.maximum(al, .02)
    for c in range(3): b[:, :, c] = np.clip((b[:, :, c] - 255 * (1 - al2)) / al2, 0, 255)
    b[:, :, 3] = np.minimum(b[:, :, 3], al * 255)
    return b.astype('uint8')


def recortar_forma(a, forma):
    """emblema fotografado: fica so o que esta dentro do circulo [cx,cy,r] ou do poligono (fracoes da imagem)"""
    from PIL import ImageDraw
    h, w = a.shape[:2]; m = Image.new('L', (w * 2, h * 2), 0); d = ImageDraw.Draw(m)
    if len(forma) == 3 and not isinstance(forma[0], list):
        cx, cy, r = forma[0] * w * 2, forma[1] * h * 2, forma[2] * w * 2
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
    else: d.polygon([(x * w * 2, y * h * 2) for x, y in forma], fill=255)
    a = a.copy(); a[:, :, 3] = np.array(m.resize((w, h), Image.LANCZOS)); return a


def tirar_branco(a):
    """o branco ligado a borda vira transparente; o branco de dentro da marca fica"""
    h, w = a.shape[:2]
    mn = a[:, :, :3].min(axis=2).astype(int)
    claro = (mn >= 236) | (a[:, :, 3] < 8)
    fora = np.zeros((h, w), bool)
    fila = deque()
    for x in range(w):
        for y in (0, h - 1):
            if claro[y, x] and not fora[y, x]: fora[y, x] = True; fila.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if claro[y, x] and not fora[y, x]: fora[y, x] = True; fila.append((y, x))
    while fila:
        y, x = fila.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and claro[ny, nx] and not fora[ny, nx]:
                fora[ny, nx] = True; fila.append((ny, nx))
    # a borda suavizada: dois pixels em volta do que saiu, com a transparencia tirada do branco
    perto = fora.copy()
    for _ in range(2):
        p = perto.copy(); p[1:] |= perto[:-1]; p[:-1] |= perto[1:]; p[:, 1:] |= perto[:, :-1]; p[:, :-1] |= perto[:, 1:]; perto = p
    borda = perto & ~fora
    b = a.astype(float)
    al = np.clip((255 - mn) / 255.0, 0, 1)
    k = borda & (mn > 120)
    al2 = np.maximum(al, .02)
    for c in range(3):
        v = (b[:, :, c] - 255 * (1 - al2)) / al2
        b[:, :, c] = np.where(k, np.clip(v, 0, 255), b[:, :, c])
    b[:, :, 3] = np.where(fora, 0, np.where(k, al * 255, b[:, :, 3]))
    return b.astype('uint8')


def aparar(a):
    m = a[:, :, 3] > 12
    ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
    if not len(ys): raise ValueError('vazia')
    return a[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]


def cores(a):
    op = a[a[:, :, 3] > 170][:, :3].astype(int)
    q = (op // 40)
    ch = q[:, 0] * 64 + q[:, 1] * 8 + q[:, 2]
    v, n = np.unique(ch, return_counts=True)
    ordem = np.argsort(-n)[:4]
    tot, saida = n.sum(), []
    for i in ordem:
        if n[i] / tot < .07 and saida: continue
        c = op[ch == v[i]].mean(axis=0).round().astype(int)
        saida.append(['#%02x%02x%02x' % tuple(c), round(float(n[i] / tot), 2)])
    return saida


def dentro(a):
    """quanto da marca e desenho por dentro (miolo de outra cor): isso some numa cor so"""
    op = a[:, :, 3] > 200
    er = op.copy()
    for _ in range(2):
        p = er.copy(); p[1:] &= er[:-1]; p[:-1] &= er[1:]; p[:, 1:] &= er[:, :-1]; p[:, :-1] &= er[:, 1:]; er = p
    lum = a[:, :, :3].astype(int) @ np.array([.299, .587, .114])
    gx = np.abs(np.diff(lum, axis=1)) > 45
    gy = np.abs(np.diff(lum, axis=0)) > 45
    inter = (gx & er[:, 1:] & er[:, :-1]).sum() + (gy & er[1:] & er[:-1]).sum()
    borda = (op[:, 1:] != op[:, :-1]).sum() + (op[1:] != op[:-1]).sum()
    return inter / max(1, borda)


def uma(nome, cfg):
    im0 = abrir(cfg['f'])
    if max(im0.size) > 3000: im0.thumbnail((2400, 2400), Image.LANCZOS)
    a = np.array(im0)
    if cfg.get('corte'):
        x0, y0, x1, y1 = cfg['corte']; h, w = a.shape[:2]
        a = a[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)]
    if cfg.get('forma'): a = recortar_forma(a, cfg['forma'])
    if cfg.get('branco'): a = tirar_branco(a) if cfg['branco'] == 1 else branco_vira_vazio(a)
    if cfg.get('fundo'):
        im = Image.new('RGBA', (a.shape[1], a.shape[0]), cfg['fundo']); im.alpha_composite(Image.fromarray(a)); a = np.array(im)
    a = aparar(a)
    if cfg.get('furos'):
        # os vazados viram a cor pedida (a marca e impressa assim), so dentro da forma
        im = Image.new('RGBA', (a.shape[1], a.shape[0]), tuple(int(cfg['furos'][i:i + 2], 16) for i in (1, 3, 5)) + (255,))
        forma = np.array(im); viz = tirar_vazio(a)
        base = forma; base[:, :, 3] = np.where(viz, 0, 255)
        im = Image.fromarray(base); im.alpha_composite(Image.fromarray(a)); a = np.array(im)
    im = Image.fromarray(a)
    esc = min(LARG / im.width, ALT / im.height, 1)
    if esc < 1: im = im.resize((max(1, round(im.width * esc)), max(1, round(im.height * esc))), Image.LANCZOS)
    a = np.array(im)
    os.makedirs(SAIDA, exist_ok=True)
    im.save(os.path.join(SAIDA, nome + '.webp'), quality=86, alpha_quality=92, method=6)
    h, w = a.shape[:2]
    t = max(2, min(h, w) // 40)
    cantos = [a[t, t, 3], a[t, w - 1 - t, 3], a[h - 1 - t, t, 3], a[h - 1 - t, w - 1 - t, 3]]
    cheio = (a[:, :, 3] > 200).mean()
    caixa = cfg['caixa'] if 'caixa' in cfg else int(sum(c > 200 for c in cantos) >= 3 or cheio > .86)
    mono = cfg['mono'] if 'mono' in cfg else int(not caixa and dentro(a) < .16)
    return [w, h, caixa, mono, cores(a)]


def antiga(nome, arq, branco):
    """uma logo datada: o fundo branco da pagina sai, o branco que e da marca fica"""
    im = Image.open(arq).convert('RGBA')
    if max(im.size) > 1400: im.thumbnail((1400, 1400), Image.LANCZOS)
    a = np.array(im); h, w = a.shape[:2]
    cantos = [a[y, x] for y in (1, h - 2) for x in (1, w - 2)]
    liso = sum(c[3] > 250 and c[:3].min() > 238 for c in cantos) >= 3
    if liso: a = tirar_branco(a) if branco == 1 else branco_vira_vazio(a)
    a = aparar(a)
    im = Image.fromarray(a); esc = min(LARG / im.width, ALT / im.height, 1)
    if esc < 1: im = im.resize((max(1, round(im.width * esc)), max(1, round(im.height * esc))), Image.LANCZOS)
    a = np.array(im); im.save(os.path.join(SAIDA, nome + '.webp'), quality=84, alpha_quality=90, method=6)
    h, w = a.shape[:2]; t = max(2, min(h, w) // 40)
    cs = [a[t, t, 3], a[t, w - 1 - t, 3], a[h - 1 - t, t, 3], a[h - 1 - t, w - 1 - t, 3]]
    caixa = int(sum(c > 200 for c in cs) >= 3 or (a[:, :, 3] > 200).mean() > .86)
    return [w, h, caixa, int(not caixa and dentro(a) < .16), cores(a)]


def achar_antiga(id, k):
    # '@pasta/nome': um arquivo avulso, da pasta das logos antigas ou (@logos/...) das atuais
    if isinstance(k, str) and k[0] == '@':
        base = os.path.dirname(EPOCA.rstrip('/\\')); pasta, nome = k[1:].rsplit('/', 1)
        pasta = os.path.join(os.path.dirname(base) if pasta.startswith('logos/') else base, pasta)
        return os.path.join(pasta, next(f for f in os.listdir(pasta) if os.path.splitext(f)[0] == nome))
    if isinstance(k, str): id, k = k.split('#')
    for pasta in [EPOCA] + [os.path.join(os.path.dirname(EPOCA.rstrip('/\\')), x) for x in ('novas', 'equipes', 'marcas3')]:
        L = [f for f in os.listdir(pasta) if f.startswith(id + '__') and f.split('_')[-1].split('.')[0] == str(k)]
        if len(L) == 1: return os.path.join(pasta, L[0])
    raise ValueError('imagem %s#%s' % (id, k))


def tirar_vazio(a):
    """o transparente ligado a borda (o lado de fora da marca)"""
    h, w = a.shape[:2]; vaz = a[:, :, 3] < 128
    fora = np.zeros((h, w), bool); fila = deque()
    for x in range(w):
        for y in (0, h - 1):
            if vaz[y, x] and not fora[y, x]: fora[y, x] = True; fila.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if vaz[y, x] and not fora[y, x]: fora[y, x] = True; fila.append((y, x))
    while fila:
        y, x = fila.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and vaz[ny, nx] and not fora[ny, nx]:
                fora[ny, nx] = True; fila.append((ny, nx))
    return fora


if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    itens = list(ESC.items())
    ind, erros = {}, []
    with ProcessPoolExecutor(4) as ex:
        if SO:
            v = open(os.path.join(SAIDA, 'indice.js'), encoding='utf8').read()
            ind.update(json.loads(v[v.index('{'):v.index('};') + 1]))
            itens = [(n, c) for n, c in itens if n in SO]
        fut = [(n, ex.submit(uma, n, c)) for n, c in itens]
        for n, f in fut:
            try: ind[n] = f.result()
            except Exception as e: erros.append((n, repr(e)))
        datas = {}
        if EPOCA:
            fut = []
            for id, L in EPS.items():
                for ate, k, b in L:
                    if SO and id not in SO: datas.setdefault(id, []).append(ate); continue
                    try: fut.append((id, ate, ex.submit(antiga, '%s~%d' % (id, ate), achar_antiga(id, k), b)))
                    except Exception as e: erros.append((id, repr(e)))
            for id, ate, f in fut:
                try: ind['%s~%d' % (id, ate)] = f.result(); datas.setdefault(id, []).append(ate)
                except Exception as e: erros.append((id, ate, repr(e)))
    # uma logo ou um desenho que saiu das tabelas tambem sai da ficha
    for k in [k for k in ind if '~' not in k and k not in ESC]: del ind[k]
    for k in [k for k in ind if '~' in k and int(k.split('~')[1]) not in datas.get(k.split('~')[0], [])]: del ind[k]
    corpo = ',\n'.join(json.dumps(n, ensure_ascii=False) + ':' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for n, v in sorted(ind.items()))
    with open(os.path.join(SAIDA, 'indice.js'), 'w', encoding='utf8', newline='\n') as f:
        f.write('/* gerado por ferramentas/marcas/gerar.py: nao edite a mao\n   id: [largura, altura, tem fundo proprio, aceita uma cor so, [[cor, parte]...]] */\nwindow.MARCAS_INDICE = {\n' + corpo + '\n};\n')
        f.write('/* o ultimo ano de cada desenho antigo: o arquivo e <id>~<ano>; depois do ultimo vale a logo atual */\nwindow.MARCAS_EPOCAS = ' + json.dumps(datas, separators=(',', ':')) + ';\n')
    tam = sum(os.path.getsize(os.path.join(SAIDA, x)) for x in os.listdir(SAIDA))
    print(len(ind), 'logos,', round(tam / 1024), 'KB; erros:', erros)
