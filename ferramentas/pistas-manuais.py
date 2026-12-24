"""Os circuitos que o pistas-osm.mjs montava errado.

Ovais: no mapa, o anel de muito oval americano divide pedaços com o circuito misto do
miolo (o "roval"), e o robô escolhia a volta com as chicanes ou só um pedaço do
misto: em Iowa, Las Vegas, Fontana, Charlotte, Michigan... a IA parava na curva
que não existe. Aqui cada oval é montado das vias certas, escolhidas à mão no
mapa e conferidas pelo comprimento, com a chegada na reta dos boxes.

Mistos, ruas e kartódromos: quando o artigo do circuito levava à cidade, o robô
copiava o contorno do lugar (o lago Elkhart no lugar de Road America, a cidade de
Londrina no do kartódromo, um parque de Montevidéu no de Santiago).

  python ferramentas/pistas-manuais.py [pasta-das-vias]

A pasta guarda uma resposta do Overpass por circuito (<id>.json); o que faltar é
baixado. Regrava dados/tracados.js. Dados (c) colaboradores do OpenStreetMap, ODbL.
O que o OpenStreetMap não tem fica em pistas-mapas.py (mapas do Wikimedia Commons)
e, sem mapa nenhum, em pistas-aprox.mjs.
"""
import json, math, os, sys, time, urllib.parse, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, '..', 'dados', 'tracados.js')
PASTA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, 'pistas-osm', 'cache-ovais')
SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']
R = 6371008.8

# id: vias do anel, vias dos boxes, comprimento oficial, nome, artigo, data do mapa (o que já foi demolido)
# boxes com número negativo: a faixa dá a volta na curva, vale só o trecho reto mais longo
OVAIS = {
    'us_ppk': ([1134026181], [1134026185], 1609, 'Pikes Peak International Raceway', 'en:Pikes Peak International Raceway', None),
    'us_iow': ([119238784], [-920711271], 1408, 'Iowa Speedway', 'en:Iowa Speedway', None),
    'us_mis': ([205025109], [205025116], 3219, 'Michigan International Speedway', 'en:Michigan International Speedway', None),
    'ns_lvs': ([27545411, 1548033195, 1548033196], [27545409, 1548033198, 1548033197], 2414, 'Las Vegas Motor Speedway', 'en:Las Vegas Motor Speedway', None),
    'ns_cha': ([396483278, 116034341, 402168709, 1052107104, 402168711], [116034339, 401660631, 1052107105], 2414, 'Charlotte Motor Speedway', 'en:Charlotte Motor Speedway', None),
    'us_tex': ([104503520, 261968503, 489172062, 261968505, 261968502, 489172989, 261968504], [104503569, 489425984], 2414, 'Texas Motor Speedway', 'en:Texas Motor Speedway', None),
    'us_ken': ([80360722], [80360935], 2414, 'Kentucky Speedway', 'en:Kentucky Speedway', None),
    'ns_atl': ([288853230], [288853232], 2478, 'Atlanta Motor Speedway', 'en:Atlanta Motor Speedway', None),
    'ns_wil': ([18928710], [-377180179], 1006, 'North Wilkesboro Speedway', 'en:North Wilkesboro Speedway', None),
    'us_irp': ([123830268], [-531132316], 1104, 'Indianapolis Raceway Park (oval)', 'en:Lucas Oil Indianapolis Raceway Park', None),
    'us_fon': ([7002869, 355478205, 355478193], [355478190], 3219, 'Auto Club Speedway', 'en:Auto Club Speedway', '2019-06-01T00:00:00Z'),
}
IGUAIS = {'ns_mic': 'us_mis', 'us_mil_r': 'us_mil', 'ns_gat': 'us_gat'}      # o mesmo oval com outro id no jogo
# o traçado externo de Sakhir (2020): o desenho era o do circuito inteiro. Fica no sentido do mapa e com as curvas fechadas como são
# via com número negativo no anel: percorrida ao contrário do mapa. O primeiro número manda no sentido da volta
MISTOS = {
    'bh_out': ([4818385, 881756731, 881756725], [187123422], 3543, 'Bahrain International Circuit (externo)', 'en:Bahrain International Circuit', None),
    'us_roa': ([122090289, 122090268, 122090299, 122090258, 122090260, 122090240, 122090275, 122090272, 122090284, 122090298, 110527567, 122090265, 122090279, 122090248, 122090267, 122090239, 122090291, 122090276, 122090286, 122090295,
                122090252, 122090243, 122090251, 122090282, 122090297, 122090270, 122090263], [110527554], 6515, 'Road America', 'en:Road America', None),
    # a relação 18052024 do mapa, ruas de Long Beach: a largada fica na Shoreline Drive, uns 350 m depois do grampo
    'us_lbh': ([27248467, 1054964329, 551063704, 397977607, 125415817, 397977606, 397980025, 397980024, 397980017, 967780507, 607819369, 375502671, 398028511, 398028513, 398028512, 398028505, 398028509, 398031760, 398031751, 398031769, 398031755,
                13352560, 398031742, 351202547, 398031747, 561149109, 561149111, 561149112, 561149114, 398031764, 398031781, 398031774, 1315971767, 561149115, 1315971769, 983179937, 659566229, 1315971772, 144928364, 382627475, 382627473, 607819368,
                397980026, 397980021, 397980014, 27248456, 1315971771, 1054964326], ('via', 1315971772, .15), 3167, 'Long Beach Street Circuit', 'en:Grand Prix of Long Beach', None),
    'us_the': ([443108132], [-443108132], 4936, 'The Thermal Club', 'en:The Thermal Club', None),
    'kb_lon': ([353073199], [-353073199], 1013, 'Kartódromo Luigi Borghesi', 'pt:Londrina', None),
    'kt_she': ([96878929], [-96878929], 1200, 'Shenington Kart Track', 'en:Shenington', None),
}
LARGADA_SUPOSTA = ['kb_lon', 'kt_she']
SEM_MAPA = ['kb_cas']                         # o registro era o contorno da cidade: o jogo passa a usar um kartódromo real como modelo
# ovais com o desenho certo e a largada na reta errada (o jogo usa a mais longa, e nos tri-ovais ela é a oposta):
# a faixa dos boxes e quantos metros a linha fica depois do meio dela
CHEGADAS = {'us_day': (352067003, 0), 'ns_tal': (116792873, 150), 'us_kan': (42240617, 0), 'us_nas': (-358925177, 0), 'us_chi': (33119615, 0), 'us_ric': (-452377296, 0), 'ns_roc': (-245545519, 0),
            'us_mil': (-387019122, 0), 'ns_dov': (-395874675, 0), 'ns_dar': (-918351834, 0), 'ns_mar': (-402168723, 0), 'us_gat': (-1112502971, 0)}
COM_MAPA = ['us_tre', 'jp_mot', 'us_ont', 'fe_san', 'dt_lau', 'fr_cle']  # saem daqui: vêm de tracados-svg.js (pistas-mapas.py)
d = math.dist


def vias(k, ids, data):
    arq = os.path.join(PASTA, k + '.json')
    if not os.path.exists(arq):
        q = '[out:json][timeout:60]' + (f'[date:"{data}"]' if data else '') + ';way(id:' + ','.join(str(abs(i)) for i in ids) + ');out tags geom;'
        for tenta in range(6):
            try:
                pedido = urllib.request.Request(SERVIDORES[tenta % 2], data=('data=' + urllib.parse.quote(q)).encode(), headers={'User-Agent': 'asset-fetch/1.0'})
                corpo = json.loads(urllib.request.urlopen(pedido, timeout=70).read())
                if corpo.get('elements'):
                    os.makedirs(PASTA, exist_ok=True); json.dump(corpo, open(arq, 'w', encoding='utf8')); break
            except Exception as e: print(k, 'tenta de novo:', str(e)[:80])
            time.sleep(20)
    els = json.load(open(arq, encoding='utf8'))['elements']
    return {**{x['ref']: x['geometry'] for e in els if e['type'] == 'relation' for x in e['members'] if x.get('geometry')}, **{e['id']: e['geometry'] for e in els if e['type'] == 'way' and e.get('geometry')}}


def junta(partes):
    r = list(partes[0]); resto = [list(p) for p in partes[1:]]
    while resto:
        s = resto.pop(min(range(len(resto)), key=lambda j: min(d(r[-1], resto[j][0]), d(r[-1], resto[j][-1]))))
        if d(r[-1], s[-1]) < d(r[-1], s[0]): s = s[::-1]
        r += s[1:] if d(r[-1], s[0]) < 2 else s
    return r[:-1] if d(r[0], r[-1]) < 2 else r


def anel_de(E, anel, oval):
    todos = [q for i in anel for q in E[abs(i)]]; la = sum(q['lat'] for q in todos) / len(todos); lo = sum(q['lon'] for q in todos) / len(todos); c = math.cos(math.radians(la))
    m = lambda q: ((q['lon'] - lo) * math.radians(1) * R * c, (q['lat'] - la) * math.radians(1) * R)
    r = junta([[m(q) for q in E[abs(i)]][::1 if i > 0 else -1] for i in anel])
    if oval and sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1])) < 0: r = r[::-1]      # oval: anti-horário
    return r, m


def denso(r, passo=4):
    per = [0]
    for a, b in zip(r, r[1:] + r[:1]): per.append(per[-1] + d(a, b))
    L = per[-1]; i = 0; D = []; N = round(L / passo)
    for q in range(N):
        s = L * q / N
        while per[i + 1] <= s: i += 1
        a, b = r[i], r[(i + 1) % len(r)]; f = (s - per[i]) / max(1e-9, per[i + 1] - per[i]); D.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
    return D, L


def chegada(E, D, m, box, depois=0):
    """o ponto da pista em frente ao meio da faixa dos boxes"""
    if box[0] == 'via':                                                                        # uma fração do caminho de uma via do anel
        g = [m(q) for q in E[box[1]]]; al = box[2] * sum(d(a, b) for a, b in zip(g, g[1:]))
        for a, b in zip(g, g[1:]):
            if al <= d(a, b): break
            al -= d(a, b)
        f = al / (d(a, b) or 1); return min(D, key=lambda z: d(z, (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)))
    if box[0] < 0:                                                                             # o trecho reto mais longo (nós fora da corda por menos de 2 m)
        g = [m(q) for q in E[-box[0]]]; p, q = g[0], g[1]
        for i in range(len(g) - 1):
            for j in range(i + 1, len(g)):
                a, b = g[i], g[j]; c = d(a, b) or 1e-9
                if all(abs((z[0] - a[0]) * (b[1] - a[1]) - (z[1] - a[1]) * (b[0] - a[0])) / c < 2 for z in g[i:j]) and c > d(p, q): p, q = a, b
    else: ex = [m(E[j][e]) for j in box for e in (0, -1)]; p, q = max(((u, v) for u in ex for v in ex), key=lambda t: d(*t))
    mx, my, cl = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, d(p, q); ux, uy = (q[0] - p[0]) / cl, (q[1] - p[1]) / cl
    i = min((i for i, z in enumerate(D) if abs((z[0] - mx) * ux + (z[1] - my) * uy) < 6), key=lambda i: d(D[i], (mx, my)))
    return D[(i + round(depois / 4)) % len(D)]


def codifica(pts):
    ds = []; x = y = 0
    for a, b in pts: X, Y = round(a * 10), round(b * 10); ds += [X - x, Y - y]; x, y = X, Y
    return ','.join(map(str, ds))


def decodifica(t):
    v = list(map(int, t.split(','))); x = y = 0; o = []
    for i in range(0, len(v), 2): x += v[i]; y += v[i + 1]; o.append((x / 10, y / 10))
    return o


def registro(k, anel, box, comp, nome, wiki, data, oval=True):
    E = vias(k, anel + ([box[1]] if box[0] == 'via' else box), data); r, m = anel_de(E, anel, oval); D, L = denso(r); N = len(D)
    if oval:
        for _ in range(60): D = [tuple((D[j - 1][e] + 2 * D[j][e] + D[(j + 1) % N][e]) / 4 for e in (0, 1)) for j in range(N)]      # tira os cantos dos nós
    ch = chegada(E, D, m, box); pts = D[::max(1, round(N / (L / 22)))] if oval else r
    print(f'{k}: {L:.0f} m no mapa, {comp} m oficiais, {len(pts)} pontos')
    reg = {'f': 'osm', 'nome': nome, 'comp': comp, 'pts': codifica(pts), 'de': 0, 'vias': anel, 'sentido': 'osm', 'manual': True, 'chegada': [round(ch[0], 1), round(ch[1], 1)], 'sentidoConferido': 1,
           'conf': f'{"anel do oval" if oval else "volta"}, com a chegada na reta dos boxes ({L:.0f} m no mapa contra {comp} m oficiais)', 'wiki': wiki}
    if k in LARGADA_SUPOSTA:                                                                   # o mapa não diz onde é a linha: o jogo escolhe a reta mais longa e avisa
        del reg['chegada'], reg['sentidoConferido']; reg['conf'] = f'volta de {L:.0f} m no mapa, sem a linha de chegada marcada'
    return reg


def so_chegada(k, reg, box, depois):
    """o registro usa outro centro: alinha as duas caixas"""
    E = vias(k, reg['vias'] + [box], None); r, m = anel_de(E, reg['vias'], True); D, L = denso(r); ch = chegada(E, D, m, [box], depois); P = decodifica(reg['pts'])
    meio = lambda Q, e: (min(q[e] for q in Q) + max(q[e] for q in Q)) / 2
    caixa = lambda Q: (max(q[0] for q in Q) - min(q[0] for q in Q), max(q[1] for q in Q) - min(q[1] for q in Q)); a, b = caixa(P), caixa(r)
    if abs(a[0] - b[0]) > 6 or abs(a[1] - b[1]) > 6: raise SystemExit(f'{k}: o desenho do registro não bate com as vias ({a} contra {b})')
    q = [round(ch[e] - meio(r, e) + meio(P, e), 1) for e in (0, 1)]; longe = min(d(q, p) for p in P); print(f'{k}: chegada em {q}, a {longe:.0f} m do ponto mais perto')
    return dict(reg, chegada=q)


if __name__ == '__main__':
    texto = open(SAIDA, encoding='utf8', newline='').read(); i = texto.index('var PISTAS_OSM = ') + len('var PISTAS_OSM = '); f = texto.rindex(';')
    T = json.loads(texto[i:f])
    for k, v in OVAIS.items(): T[k] = registro(k, *v)
    for k, v in MISTOS.items(): T[k] = registro(k, *v, oval=False)
    for k, (box, depois) in CHEGADAS.items(): T[k] = so_chegada(k, T[k], box, depois)
    for k, o in IGUAIS.items(): T[k] = dict(T[o])
    for k in SEM_MAPA + COM_MAPA: T.pop(k, None)
    open(SAIDA, 'w', encoding='utf8', newline='').write(texto[:i] + json.dumps(T, ensure_ascii=False, separators=(',', ':')) + texto[f:])
