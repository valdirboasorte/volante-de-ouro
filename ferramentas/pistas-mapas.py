"""Pistas copiadas à mão de mapas do Wikimedia Commons.

O pistas-svg.mjs procura sozinho o traço da pista em cada mapa e adivinha o sentido
e a largada. Aqui ficam os circuitos em que isso não basta: aeródromos, estradas
fechadas e ovais demolidos, que o OpenStreetMap não tem e que o jogo desenhava com
uma forma genérica. Para cada um está escrito qual é o traço no arquivo, onde fica
a linha de largada e para que lado se corre, tudo conferido olhando o mapa.

  python ferramentas/pistas-mapas.py [pasta-dos-mapas]

A pasta guarda um mapa por circuito (<id>/mapa.svg ou .png e <id>/info.json, com autor
e licença); o que faltar é baixado do Commons. Regrava dados/tracados-svg.js. Cada mapa
mantém a licença do autor (a maioria CC BY-SA), que o jogo mostra na tela da pista.
"""
import json, math, os, re, sys, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, '..', 'dados', 'tracados-svg.js')
PASTA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, 'pistas-mapas-cache')
d = math.dist

# arquivo: o mapa no Commons · traco: índice do caminho no SVG, ou 'segue' (percorre o traço preto do PNG a partir da largada)
# ou uma lista de pontos marcados à mão no mapa · largada e rumo: um ponto em cima da linha e outro logo adiante, em unidades do mapa
# comp: comprimento oficial · raio: arredonda as quinas do desenho (metros) · oval: alisa mais, sem as emendas do desenho · gira: graus, se o norte do mapa não é para cima
# segue: largo é meia largura da busca, inicio é onde começa a andar, apaga/risca/pinta limpam a bandeira, as marcas e as emendas do PNG
MAPAS = {
    'us_cle': dict(arquivo='File:Cleveland Street Course at Burke Lakefront Airport.svg', nome='Burke Lakefront Airport', wiki='en:Grand Prix of Cleveland', comp=3389, traco=32, largada=(432, 673), rumo=(320, 732)),
    # o circuito de 2005 a 2010 (em 2011 mudou de lado do aeroporto): a faixa tem a largura da pista de pouso, os pontos vão pelo meio dela
    'ca_edm': dict(arquivo='File:Edmonton City Airport map with the racing road course map overlaid.png', pasta='ca_edm_mapa', nome='Edmonton City Centre Airport', wiki='en:Edmonton Indy', comp=3175, largada=(237.2, 971.6), rumo=(111.9, 969.9),
        traco=[(237.2, 971.6), (167.8, 971), (111.9, 969.9), (78.3, 959.3), (58.7, 942.5), (44.8, 920.1), (38.6, 894.9), (45.9, 875.3), (61.5, 855.8), (83.9, 827.8), (106.3, 806.5), (119.7, 798.1), (139.9, 797), (162.2, 798.1), (176.8, 790.3), (195.8, 769), (235, 727.1), (263, 697.4), (282.5, 676.7), (293.7, 671.7), (335.7, 673.4), (380.4, 674.5), (419.6, 673.4), (436.4, 662.7), (444.8, 644.8), (450.4, 615.2), (454.3, 587.2), (452.1, 567.6), (436.4, 545.2), (414, 525.7), (398.3, 508.9), (395, 494.9), (402.8, 475.3), (425.2, 450.1), (450.4, 430.6), (475.6, 422.2), (492.3, 421), (537.1, 426.6), (587.4, 432.2), (621, 440.1), (646.2, 455.7), (661.3, 475.3), (664.7, 494.9), (657.4, 539.7), (643.4, 629.2), (629.4, 718.7), (615.4, 805.4), (603.1, 880.9), (601.4, 908.9), (609.8, 936.9), (626.6, 959.3), (654.6, 971.6), (688.2, 974.4), (755.3, 974.4), (839.2, 973.2), (928.7, 972.7), (956.7, 980.5), (976.3, 1004), (991.4, 1032), (991.4, 1054.4), (981.9, 1073.9), (959.5, 1084), (895.2, 1086.3), (783.3, 1087.4), (699.3, 1086.8), (621, 1086.3), (598.6, 1076.7), (581.9, 1057.2), (567.9, 1026.4), (548.3, 998.4), (528.7, 978.8), (506.3, 972.7), (447.6, 972.1), (335.7, 972.1)]),
    'at': dict(arquivo='File:Circuit Zeltweg.svg', nome='Zeltweg (aeródromo)', wiki='en:Zeltweg Air Base', comp=3200, traco=1, largada=(120.8, 198), rumo=(229, 90)),
    'dt_die': dict(arquivo='File:Diepholz airfield circuit.svg', nome='Flugplatz Diepholz', wiki='en:Diepholz Airfield Circuit', comp=2720, traco=0, largada=(304, 101), rumo=(346, 93), raio=22),
    'dt_wun': dict(arquivo='File:Wunstorf airfield circuit.png', nome='Fliegerhorst Wunstorf', wiki='en:Wunstorf Airfield Circuit', comp=5050, traco='segue', largo=46, apaga=[(585, 1560, 745, 1648), (690, 1693, 735, 1752)], largada=(712, 1670), rumo=(500, 1668)),
    'fe_san': dict(arquivo="File:Parque O'Higgins Circuit - Santiago,CL 2020.svg", nome="Parque O'Higgins Circuit", wiki="en:Parque O'Higgins Circuit", comp=2287, traco=0, largada=(119, 30.2), rumo=(73, 30)),
    'dt_lau': dict(arquivo='File:EuroSpeedway DTM Circuit.svg', nome='Lausitzring (circuito da DTM)', wiki='en:Lausitzring', comp=3478, traco=0, largada=(358, 195), rumo=(200, 330)),
    # os 8 km de 1958 a 1988, os da Fórmula 1 (o de hoje tem 4 km)
    'fr_cle': dict(arquivo='File:Circuit Charade 1958 1988.png', nome='Circuit de Charade', wiki='en:Circuit de Charade', comp=8055, traco='segue', largo=15, inicio=(437, 1128), largada=(409, 1158), rumo=(444, 1100),
        apaga=[(375, 1126, 443, 1197), (605, 1141, 662, 1143)], risca=[((375, 1186), (415, 1151), (428, 1138), (437, 1128), (441, 1121))],
        pinta=[(561, 1112), (322, 1246), (520, 1270), (1182, 91), (1298, 278), (1032, 716), (854, 895), (144, 793), (483, 631), (610, 364), (744, 350), (833, 315)]),
    'fr_rei': dict(arquivo='File:Circuit-Reims-1954.png', nome='Reims-Gueux', wiki='en:Reims-Gueux', comp=8302, traco='segue', largo=9, passo=5, inicio=(455, 513), largada=(493, 496), rumo=(430, 525), apaga=[(468, 470, 512, 544)], risca=[((466, 508), (514, 486))]),
    'it_pes': dict(arquivo='File:Circuito di Pescara.png', nome='Circuito di Pescara', wiki='en:Pescara Circuit', comp=25579, raio=45, largada=(1363, 589), rumo=(1420, 649),
        traco=[(1363, 589), (1481, 714), (1480, 720), (1455, 744), (1490, 793), (1521, 822), (1446, 870), (1404, 905), (1366, 925), (1335, 967), (1296, 940), (1262, 930), (1216, 919), (1196, 934), (1150, 950), (1133, 967), (1123, 986), (1112, 995), (1050, 998), (1000, 978), (975, 960), (955, 935), (940, 936), (931, 928), (920, 934), (908, 931), (892, 943), (880, 944), (848, 951), (835, 958), (815, 957), (809, 961), (795, 989), (788, 991), (776, 1003), (762, 1008), (750, 1018), (740, 1003), (719, 988), (701, 987), (692, 970), (668, 960), (655, 957), (632, 944), (625, 935), (609, 928), (595, 934), (588, 941), (568, 953), (560, 953), (533, 941), (504, 906), (490, 899), (483, 901), (467, 927), (458, 938), (452, 942), (422, 938), (401, 942), (406, 936), (388, 920), (381, 911), (365, 902), (354, 899), (348, 889), (325, 857), (320, 838), (313, 836), (320, 822), (320, 806), (334, 784), (336, 773), (345, 752), (352, 745), (362, 742), (372, 735), (384, 720), (387, 706), (398, 676), (397, 662), (430, 608), (573, 369), (700, 215), (850, 28), (855, 21), (864, 23), (880, 38), (1310, 521), (1294, 531), (1319, 562), (1333, 550)]),
    # o mapa afasta as duas pistas da autoestrada para caber no desenho: aqui elas voltam a ficar lado a lado, e as curvas das pontas são as dele (metros)
    'de_avu': dict(arquivo='File:Circuit AVUS.svg', nome='AVUS', wiki='en:AVUS', comp=8300, largada=(2186.1, -3144.8), rumo=(1939.5, -2792.6),
        traco=[(2277.9, -3275.9), (1595.4, -2301.1), (907.1, -1318.1), (218.8, -335.1), (176.6, -285.3), (119.2, -252.2), (64.3, -226), (29.5, -199.1), (9, -164.6), (6.7, -124.7), (23.9, -96.8), (55.9, -90.3), (87.7, -109.5), (119.6, -148.2), (240.1, -320.2), (928.4, -1303.2), (1616.7, -2286.2), (1978, -2802.2), (2029.6, -2863.8), (2105.8, -2920.3), (2273, -3023), (2387.7, -3089.2), (2437.7, -3127.4), (2467.6, -3177.2), (2470.3, -3231.5), (2444.9, -3273.7), (2400.5, -3297.5), (2348.7, -3302), (2308.6, -3293.5)]),
    'au_ade': dict(arquivo='File:Adelaide (long route).svg', nome='Adelaide Street Circuit', wiki='en:Adelaide Street Circuit', comp=3780, traco=50, largada=(1130, 673), rumo=(919, 575)),
    # ovais
    'us_txw': dict(arquivo='File:Texas World Speedway-Superspeedway.svg', nome='Texas World Speedway', wiki='en:Texas World Speedway', comp=3219, traco=3, largada=(296.5, 452.8), rumo=(340, 452), oval=1),
    'jp_mot': dict(arquivo='File:Twin Ring Motegi oval map.svg', nome='Twin Ring Motegi (oval)', wiki='en:Mobility Resort Motegi', comp=2493, traco=4, largada=(170, 404), rumo=(230, 480), oval=1),
    'us_tre': dict(arquivo='File:Trenton Speedway.svg', nome='Trenton Speedway', wiki='en:Trenton Speedway', comp=2414, traco=0, largada=(345, 225.7), rumo=(390, 225.7), oval=1),
    'br_rio': dict(arquivo='File:Jacarepaguá-oval.svg', nome='Autódromo de Jacarepaguá (oval)', wiki='en:Autódromo Internacional Nelson Piquet', comp=3000, traco=(7, 5), largada=(677, 719), rumo=(900, 721), gira=180, oval=1),
}


# ── o SVG ────────────────────────────────────────────────────────────
NUM = re.compile(r'[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?')
def vezes(a, b): return (a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1], a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3], a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5])


def transf(t):
    M = (1, 0, 0, 1, 0, 0)
    for nome, arg in re.findall(r'(\w+)\s*\(([^)]*)\)', t or ''):
        v = [float(x) for x in NUM.findall(arg)]
        if nome == 'matrix': T = tuple(v)
        elif nome == 'translate': T = (1, 0, 0, 1, v[0], v[1] if len(v) > 1 else 0)
        elif nome == 'scale': T = (v[0], 0, 0, v[1] if len(v) > 1 else v[0], 0, 0)
        elif nome == 'rotate':
            a = math.radians(v[0]); T = (math.cos(a), math.sin(a), -math.sin(a), math.cos(a), 0, 0)
            if len(v) > 2: T = vezes(vezes((1, 0, 0, 1, v[1], v[2]), T), (1, 0, 0, 1, -v[1], -v[2]))
        else: continue
        M = vezes(M, T)
    return M


def arco(p, rx, ry, fi, g, s, q, n=24):
    rx, ry = abs(rx), abs(ry)
    if not rx or not ry or p == q: return [q]
    f = math.radians(fi); c, sn = math.cos(f), math.sin(f); dx, dy = (p[0]-q[0])/2, (p[1]-q[1])/2; x1, y1 = c*dx+sn*dy, -sn*dx+c*dy; l = x1*x1/rx/rx + y1*y1/ry/ry
    if l > 1: rx *= math.sqrt(l); ry *= math.sqrt(l)
    k = math.sqrt(max(0, (rx*rx*ry*ry - rx*rx*y1*y1 - ry*ry*x1*x1) / (rx*rx*y1*y1 + ry*ry*x1*x1))) * (-1 if g == s else 1)
    cx1, cy1 = k*rx*y1/ry, -k*ry*x1/rx; cx, cy = c*cx1-sn*cy1+(p[0]+q[0])/2, sn*cx1+c*cy1+(p[1]+q[1])/2
    a0 = math.atan2((y1-cy1)/ry, (x1-cx1)/rx); da = math.atan2((-y1-cy1)/ry, (-x1-cx1)/rx) - a0
    if s and da < 0: da += 2*math.pi
    if not s and da > 0: da -= 2*math.pi
    return [(cx + rx*math.cos(a0+da*i/n)*c - ry*math.sin(a0+da*i/n)*sn, cy + rx*math.cos(a0+da*i/n)*sn + ry*math.sin(a0+da*i/n)*c) for i in range(1, n+1)]


def caminho(t, n=16):
    """os pedaços de um atributo d, já em pontos"""
    tk = re.findall(r'[MmLlHhVvCcSsQqTtAaZz]|' + NUM.pattern, t); subs = []; P = []; x = y = sx = sy = 0; ult = cp = cmd = None; i = 0

    def num():
        nonlocal i
        v = float(tk[i]); i += 1; return v
    while i < len(tk):
        if tk[i].isalpha(): cmd = tk[i]; i += 1
        if cmd in 'Zz':
            if P: subs.append(P + [(sx, sy)]); P = [(sx, sy)]
            x, y, ult, cp = sx, sy, 'Z', None
            if i < len(tk) and not tk[i].isalpha(): break
            continue
        r = cmd.islower(); C = cmd.upper(); ox, oy = (x, y) if r else (0, 0)
        if C == 'M':
            if len(P) > 1: subs.append(P)
            x, y = ox+num(), oy+num(); sx, sy = x, y; P = [(x, y)]; cmd = 'l' if r else 'L'; cp = None
        elif C == 'L': x, y = ox+num(), oy+num(); P.append((x, y)); cp = None
        elif C == 'H': x = ox+num(); P.append((x, y)); cp = None
        elif C == 'V': y = oy+num(); P.append((x, y)); cp = None
        elif C in 'CS':
            a = (ox+num(), oy+num()) if C == 'C' else (2*x-cp[0], 2*y-cp[1]) if cp and ult in 'CS' else (x, y)
            b = (ox+num(), oy+num()); q = (ox+num(), oy+num()); p = (x, y)
            for k in range(1, n+1): v = k/n; u = 1-v; P.append(tuple(u*u*u*p[e]+3*u*u*v*a[e]+3*u*v*v*b[e]+v*v*v*q[e] for e in (0, 1)))
            x, y = q; cp = b
        elif C in 'QT':
            a = (ox+num(), oy+num()) if C == 'Q' else (2*x-cp[0], 2*y-cp[1]) if cp and ult in 'QT' else (x, y)
            q = (ox+num(), oy+num()); p = (x, y)
            for k in range(1, n+1): v = k/n; u = 1-v; P.append(tuple(u*u*p[e]+2*u*v*a[e]+v*v*q[e] for e in (0, 1)))
            x, y = q; cp = a
        elif C == 'A':
            rx, ry, fi, g, s = num(), num(), num(), num(), num(); q = (ox+num(), oy+num()); P += arco((x, y), rx, ry, fi, g != 0, s != 0, q); x, y = q; cp = None
        ult = C
    if len(P) > 1: subs.append(P)
    return subs


def le_svg(arq):
    """todos os traços do mapa, na ordem em que aparecem, no sistema da raiz"""
    out = []; tag = lambda e: e.tag.split('}')[-1] if isinstance(e.tag, str) else ''

    def anda(e, M):
        if tag(e) in ('defs', 'clipPath', 'mask', 'marker', 'pattern', 'symbol'): return
        M = vezes(M, transf(e.get('transform'))); subs = []
        if tag(e) == 'path': subs = caminho(e.get('d') or '')
        elif tag(e) in ('polyline', 'polygon'): v = [float(x) for x in NUM.findall(e.get('points') or '')]; P = list(zip(v[::2], v[1::2])); subs = [P + ([P[0]] if tag(e) == 'polygon' else [])] if P else []
        elif tag(e) == 'line': g = lambda a: float(e.get(a) or 0); subs = [[(g('x1'), g('y1')), (g('x2'), g('y2'))]]
        for P in subs: out.append([(M[0]*x+M[2]*y+M[4], M[1]*x+M[3]*y+M[5]) for x, y in P])
        for c in e: anda(c, M)
    anda(ET.parse(arq).getroot(), (1, 0, 0, 1, 0, 0)); return out


# ── o PNG: anda pelo meio do traço escuro ─────────────────────────────
def segue(arq, p, q, largo, apaga=(), risca=(), pinta=(), passo=8, escuro=110):
    from PIL import Image, ImageDraw
    im = Image.open(arq).convert('RGBA'); fundo = Image.new('RGBA', im.size, 'white'); fundo.alpha_composite(im); im = fundo.convert('L'); W, H = im.size
    for q0 in apaga: im.paste(255, q0)                                                          # a bandeira e as letras que encostam na pista
    lapis = ImageDraw.Draw(im); grossura = max(3, round(largo * .8))
    for q0 in risca: lapis.line(q0, fill=0, width=grossura, joint='curve')
    for x, y in pinta: r = largo * .55; lapis.ellipse((x - r, y - r, x + r, y + r), fill=0)
    px = im.load()
    preto = lambda x, y: 0 <= x < W and 0 <= y < H and px[int(x), int(y)] < escuro

    def meio(x, y, h):
        """centro da faixa escura que cruza a perpendicular em (x, y); None se não houver"""
        nx, ny = -math.sin(h), math.cos(h); a = [t for t in range(-largo, largo + 1) if preto(x + nx * t, y + ny * t)]
        if not a: return None
        c = min(a, key=abs); i = j = c; s = set(a)
        while i - 1 in s: i -= 1
        while j + 1 in s: j += 1
        return ((i + j) / 2, j - i)
    h = math.atan2(q[1] - p[1], q[0] - p[0]); P = [p]; x, y = p
    for n in range(20000):
        melhor = None
        for dh in (0, .12, -.12, .25, -.25, .4, -.4, .6, -.6, .85, -.85, 1.1, -1.1, 1.5, -1.5, 1.9, -1.9, 2.3, -2.3):
            g = h + dh; a, b = x + math.cos(g) * passo, y + math.sin(g) * passo; m = meio(a, b, g)
            if m is None or m[1] > largo * 1.6: continue
            custo = abs(m[0]) + abs(dh) * 6
            if melhor is None or custo < melhor[0]: melhor = (custo, a - math.sin(g) * m[0], b + math.cos(g) * m[0])
        if melhor is None: raise SystemExit(f'{arq}: o traço se perdeu em {x:.0f},{y:.0f}')
        _, a, b = melhor; h = math.atan2(b - y, a - x); x, y = a, b
        if n > 20 and d((x, y), p) < passo * 1.2: return P
        P.append((x, y))
    raise SystemExit(f'{arq}: a volta não fechou')


# ── a volta ───────────────────────────────────────────────────────────
def limpa(P):
    r = [P[0]]
    for q in P[1:]:
        if d(q, r[-1]) > 1e-6: r.append(q)
    return r[:-1] if len(r) > 2 and d(r[0], r[-1]) < 1e-3 * sum(d(a, b) for a, b in zip(r, r[1:])) else r


def emenda(partes):
    """um traço em pedaços: junta na ordem dada e tira o fim que passa por cima do começo"""
    P = [q for p in partes for q in p]; a, b = P[0], P[8]
    while (P[-1][0] - a[0]) * (b[0] - a[0]) + (P[-1][1] - a[1]) * (b[1] - a[1]) > 0 and d(P[-1], a) < 80: P.pop()
    return P


def poupa(P, tol):
    """Douglas-Peucker numa volta fechada"""
    def dp(a, b):
        if b - a < 2: return []
        p, q = P[a % len(P)], P[b % len(P)]; c = d(p, q) or 1e-9; k, m = max(((i, abs((P[i % len(P)][0]-p[0])*(q[1]-p[1]) - (P[i % len(P)][1]-p[1])*(q[0]-p[0])) / c if c > 1e-6 else d(P[i % len(P)], p)) for i in range(a + 1, b)), key=lambda t: t[1])
        return dp(a, k) + [k] + dp(k, b) if m > tol else []
    n = len(P); k = max(range(n), key=lambda i: d(P[i], P[0])); return [P[i % n] for i in [0] + dp(0, k) + [k] + dp(k, n)]


def arredonda(P, raio):
    """troca cada quina seca por um arco do raio dado (o que couber entre as retas vizinhas)"""
    out = []; n = len(P)
    for i in range(n):
        a, p, b = P[i - 1], P[i], P[(i + 1) % n]; la, lb = d(a, p), d(p, b); u = ((a[0]-p[0])/la, (a[1]-p[1])/la); v = ((b[0]-p[0])/lb, (b[1]-p[1])/lb)
        gira = math.pi - math.acos(max(-1, min(1, u[0]*v[0] + u[1]*v[1])))
        if gira < .16: out.append(p); continue
        t = min(raio * math.tan(gira / 2), la * .46, lb * .46); k = max(3, round(gira / .22)); A = (p[0]+u[0]*t, p[1]+u[1]*t); B = (p[0]+v[0]*t, p[1]+v[1]*t)
        for j in range(k + 1): s = j / k; out.append(tuple((1-s)**2*A[e] + 2*s*(1-s)*p[e] + s*s*B[e] for e in (0, 1)))
    return out


def reparte(P, maximo):
    out = []
    for a, b in zip(P, P[1:] + P[:1]): n = max(1, math.ceil(d(a, b) / maximo)); out += [(a[0]+(b[0]-a[0])*j/n, a[1]+(b[1]-a[1])*j/n) for j in range(n)]
    return out


def registro(k, v, info):
    pasta = os.path.join(PASTA, v.get('pasta', k)); arq = next(os.path.join(pasta, f) for f in sorted(os.listdir(pasta)) if f.startswith('mapa.')); t = v['traco']
    P = t if isinstance(t, list) else segue(arq, v.get('inicio', v['largada']), v['rumo'], v['largo'], v.get('apaga', ()), v.get('risca', ()), v.get('pinta', ()), v.get('passo', 8)) if t == 'segue' else emenda([le_svg(arq)[i] for i in t]) if isinstance(t, tuple) else le_svg(arq)[t]
    P = limpa([tuple(p) for p in P]); per = sum(d(a, b) for a, b in zip(P, P[1:] + P[:1])); esc = v['comp'] / per; Q = [(x * esc, -y * esc) for x, y in P]; lg = (v['largada'][0] * esc, -v['largada'][1] * esc); ru = (v['rumo'][0] * esc, -v['rumo'][1] * esc)
    if v.get('gira'): g = math.radians(v['gira']); gira = lambda q: (q[0] * math.cos(g) - q[1] * math.sin(g), q[0] * math.sin(g) + q[1] * math.cos(g)); Q, lg, ru = [gira(q) for q in Q], gira(lg), gira(ru)
    if v.get('oval'):
        Q = reparte(Q, 6)
        for _ in range(80): Q = [tuple((Q[i-1][e] + 2*Q[i][e] + Q[(i+1) % len(Q)][e]) / 4 for e in (0, 1)) for i in range(len(Q))]
    if t == 'segue':
        for _ in range(v.get('alisa', 3)): Q = [tuple((Q[i-1][e] + 2*Q[i][e] + Q[(i+1) % len(Q)][e]) / 4 for e in (0, 1)) for i in range(len(Q))]
    if v.get('raio'): Q = arredonda(poupa(Q, .8), v['raio'])
    Q = reparte(poupa(Q, .25), max(60, v['comp'] / 120))
    # a largada: o ponto da volta mais perto da linha; o sentido: para o lado do rumo
    D = reparte(Q, 3); i = min(range(len(D)), key=lambda j: d(D[j], lg)); j = min(range(len(D)), key=lambda j: d(D[j], ru)); n = len(D); frente = (j - i) % n < n / 2
    if not frente: Q = Q[::-1]
    area = sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(Q, Q[1:] + Q[:1])); cx, cy = sum(q[0] for q in Q) / len(Q), sum(q[1] for q in Q) / len(Q); ds = []; x = y = 0
    for a, b in Q: X, Y = round((a - cx) * 10), round((b - cy) * 10); ds += [X - x, Y - y]; x, y = X, Y
    novo = sum(d(a, b) for a, b in zip(Q, Q[1:] + Q[:1])); print(f'{k}: {v["comp"]} m, {len(Q)} pontos, {"horário" if area < 0 else "anti-horário"}, largada a {d(D[i], lg):.0f} m do traço ({info["licenca"]}, {info["autor"][:40]})', '' if abs(novo - v['comp']) < v['comp'] * .03 else f'  !! ficou com {novo:.0f} m')
    autor = re.sub(r'\s*\(talk\)', '', re.sub(r'\s+', ' ', info['autor'])).replace(' ;', ';').strip() or 'autor desconhecido'
    return {'f': 'svg', 'nome': v['nome'], 'comp': v['comp'], 'sentido': 'hor' if area < 0 else 'anti', 'arquivo': info['arquivo'], 'autor': autor, 'licenca': info['licenca'], 'url': info['url'], 'wiki': v['wiki'], 'pts': ','.join(map(str, ds)), 'manual': True, 'origem': 'imagem',
            'sentidoConferido': True, 'chegada': [round(D[i][0] - cx, 1), round(D[i][1] - cy, 1)]}


def baixa(k, nome):
    pasta = os.path.join(PASTA, k)
    if os.path.exists(os.path.join(pasta, 'info.json')): return json.load(open(os.path.join(pasta, 'info.json'), encoding='utf8'))

    def abre(u):
        for _ in range(8):
            try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'asset-fetch/1.0'}), timeout=60).read()
            except Exception as e: espera = max(45, int((getattr(e, 'headers', None) or {}).get('Retry-After') or 0)); print(k, 'tenta de novo em', espera, 's:', str(e)[:60]); time.sleep(espera)
        raise SystemExit(k + ': não baixou')
    r = json.loads(abre('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(dict(action='query', titles=nome, prop='imageinfo', iiprop='url|size|extmetadata', iiextmetadatafilter='LicenseShortName|Artist', format='json'))))
    p = next(iter(r['query']['pages'].values())); i = p['imageinfo'][0]; limpo = i['url'].split('?')[0]; time.sleep(9); corpo = abre(limpo); os.makedirs(pasta, exist_ok=True); t = lambda c: re.sub(r'<[^>]+>', '', i['extmetadata'].get(c, {}).get('value', '')).strip()
    open(os.path.join(pasta, 'mapa' + os.path.splitext(limpo)[1].lower()), 'wb').write(corpo); info = dict(arquivo=p['title'], autor=t('Artist'), licenca=t('LicenseShortName'), url=i['descriptionurl'], w=i['width'], h=i['height'])
    json.dump(info, open(os.path.join(pasta, 'info.json'), 'w', encoding='utf8'), ensure_ascii=False); time.sleep(9); return info


if __name__ == '__main__':
    texto = open(SAIDA, encoding='utf8', newline='').read(); i = texto.index('var PISTAS_SVG = ') + len('var PISTAS_SVG = '); f = texto.rindex(';'); T = json.loads(texto[i:f])
    for k, v in MAPAS.items(): T[k] = registro(k, v, baixa(v.get('pasta', k), v['arquivo']))
    open(SAIDA, 'w', encoding='utf8', newline='').write(texto[:i] + json.dumps(T, ensure_ascii=False, separators=(',', ':')) + texto[f:])
