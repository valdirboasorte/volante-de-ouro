"""Gera assets/dono/fotos.js, o catálogo de fotos do Modo Proprietário.

As fotos novas ficam em assets/dono/fotos/ (baixadas do Wikimedia Commons, com o
crédito em assets/dono/fotos/credits.json). As que o jogo já tinha são copiadas
para lá em webp (1600 e 800 px), com o crédito copiado do credits.json de origem.

uso: python ferramentas/dono/fotos.py
"""
import json, os, re
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PASTA = os.path.join(RAIZ, 'assets', 'dono', 'fotos')
CRED = os.path.join(PASTA, 'credits.json')

# fotos que o jogo já tinha, reaproveitadas com outro papel
REUSO = {
    'serie-f1': 'assets/fia-f1-austria-2023-nr-1-3.jpg',
    'serie-indy': 'assets/temas/2020-indycar-harvestgp-race2.jpg',
    'serie-nascar': 'assets/temas/2018-coke-zero-sugar-400-beginning-from.jpg',
    'serie-wec': 'assets/temas/le-mans-esses-at-night.jpg',
    'serie-stock': 'assets/temas/stock-car-interlagos-7963788896.jpg',
    'serie-dtm': 'assets/temas/dtm-2010-hockenheim-amk.jpg',
    'serie-fe': 'assets/temas/2023-04-21-motorsport-abb-fia-formula.jpg',
    'entrada-fundar': 'assets/apoio/suspended-starting-grid-2012-malaysia.jpg',
    'historia-expiloto': 'assets/capacete-cockpit.jpg',
    'area-historia': 'assets/autoraces-dutch-grand-prix-zandvoort-ascari-in.jpg',
    'area-pilotos': 'assets/apoio/spa-2008-before-start.jpg',
    'area-divisoes': 'assets/pit-stop-emil-frey.jpg',
    'area-calendario': 'assets/apoio/the-hungarian-formula-one-grand-prix-in.jpg',
}
FONTES = ['assets/credits.json', 'assets/apoio/credits.json', 'assets/temas/credits.json']

def webp(src, dst):
    im = Image.open(src).convert('RGB')
    a = im.copy(); a.thumbnail((1600, 1600)); a.save(dst, 'WEBP', quality=78, method=6)
    b = im.copy(); b.thumbnail((800, 800)); b.save(dst.replace('.webp', '-m.webp'), 'WEBP', quality=74, method=6)
    return a.width, a.height

def main():
    cred = json.load(open(CRED, encoding='utf8')) if os.path.exists(CRED) else []
    porArq = {}
    for f in FONTES:
        for x in json.load(open(os.path.join(RAIZ, f), encoding='utf8')):
            porArq[x['file']] = x
    for k, orig in REUSO.items():
        dst = os.path.join(PASTA, k + '.webp')
        if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(os.path.join(RAIZ, orig)):
            w, h = webp(os.path.join(RAIZ, orig), dst)
        else:
            w, h = Image.open(dst).size
        base = dict(porArq[orig])
        base.update({'file': 'assets/dono/fotos/' + k + '.webp', 'w': w, 'h': h, 'reuso': orig})
        cred = [x for x in cred if x['file'] != base['file']] + [base]
    cred.sort(key=lambda x: x['file'])
    json.dump(cred, open(CRED, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    cat = {}
    for x in cred:
        k = os.path.basename(x['file'])[:-5]
        lic = x.get('license') or ''
        autor = re.sub(r'\s+', ' ', x.get('creator') or '').strip()
        arq = os.path.join(RAIZ, x['file'])
        ver = '?v=' + str(int(os.path.getmtime(arq))) if os.path.exists(arq) else ''
        cat[k] = {'src': x['file'] + ver, 'm': x['file'].replace('.webp', '-m.webp') + ver, 'w': x.get('w'), 'h': x.get('h'),
                  'titulo': x.get('title', ''), 'autor': autor, 'lic': lic, 'pagina': x.get('page', ''), 'via': x.get('via') or 'Wikimedia Commons'}
    js = ('/* ═══ MODO PROPRIETÁRIO · catálogo de fotos ═══\n'
          '   Gerado por ferramentas/dono/fotos.py a partir de assets/dono/fotos/credits.json.\n'
          '   Fotos reais de licença livre (Wikimedia Commons e similares), creditadas na tela. */\n'
          'Dono.FOTOS = ' + json.dumps(cat, ensure_ascii=False, indent=1) + ';\n')
    open(os.path.join(RAIZ, 'assets', 'dono', 'fotos.js'), 'w', encoding='utf8').write(js)
    tot = sum(os.path.getsize(os.path.join(PASTA, f)) for f in os.listdir(PASTA) if f.endswith('.webp'))
    print(len(cat), 'fotos;', tot // 1024, 'KB em webp')

if __name__ == '__main__':
    main()
