#!/usr/bin/env python
"""Escreve de onde veio cada logo e cada som: assets/marcas/CREDITOS.md e assets/sons/CREDITOS.md.
uso: python -X utf8 -I ferramentas/creditos.py D:/site/_vdo_midia"""
import json, os, re, sys, html
from urllib.parse import quote, unquote
B = sys.argv[1]; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
le = lambda *p: json.load(open(os.path.join(*p), encoding='utf8'))
def limpa(t): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', t or ''))).strip().replace('|', '/')

# ── sons ──
E = le(R, 'ferramentas/sons/escolhas.json'); S = os.path.join(B, 'sons/bruto')
com, fs, bsb = le(S, 'commons.json'), le(S, 'fs.json'), le(S, 'bsb.json')
IA = {'cokezero400': ('NASCAR Coke Zero 400', 'Jason C Dukes', 'CC BY 2.5', 'https://archive.org/'), 'kart-bruxelas': ('Karts em Bruxelas', 'Felicity Ford', 'CC BY-SA 3.0', 'https://archive.org/')}
CC = lambda l: l.replace('publicdomain/zero 1.0', 'CC0').replace('licenses/by-nc 4.0', 'CC BY-NC 4.0').replace('licenses/by 4.0', 'CC BY 4.0')
lin, nc = [], []
for g in ('motores', 'efeitos'):
    for id, e in E[g].items():
        d, n = e['arq'].split('/'); k = os.path.splitext(n)[0]
        if d == 'commons':
            m = com[n]; r = (limpa(m['titulo'].replace('File:', '')).rsplit('.', 1)[0], limpa(m.get('art')) or 'autor na página', m['lic'], 'https://commons.wikimedia.org/wiki/' + quote(m['titulo'].replace(' ', '_')))
        elif d == 'fs':
            m = fs[k]; r = (limpa(m['t']).replace('Freesound - ', '').rsplit(' by ', 1)[0], m['autor'], CC(m['lic']), m['url'])
        elif d == 'bsb':
            m = next((v for q, v in bsb.items() if q.startswith(k) or k in v['url'] or v['url'].rsplit('/', 1)[-1].split('.')[0] == k), None); r = (m['t'], 'Joseph Sardin, BigSoundBank', m['lic'], m['url'])
        else: r = IA[k]
        if 'NC' in r[2]: nc.append((id, e['arq'], r))
        lin.append('| `%s.mp3` | %s | %s | %s | [página](%s) |' % (id, r[0], r[1], r[2], r[3]))
open(os.path.join(R, 'assets/sons/CREDITOS.md'), 'w', encoding='utf8', newline='\r\n').write('''# De onde vêm os sons

Todos os sons desta pasta são gravações de verdade, baixadas dos acervos abaixo. Nada foi
sintetizado. O jogo usa um trecho de cada gravação, com o volume nivelado; nos motores, o trecho
foi emendado para poder se repetir, e o jogo muda a velocidade dele conforme o giro do carro.

As gravações sob CC BY e CC BY-SA continuam com a licença do autor, e os trechos adaptados
seguem a mesma licença (https://creativecommons.org/licenses/). As CC0 são de uso livre.

| Som no jogo | Gravação | Autor | Licença | Fonte |
|---|---|---|---|---|
''' + '\n'.join(lin) + '\n')

# ── logos ──
E = le(R, 'ferramentas/marcas/escolhas.json'); EP = le(R, 'ferramentas/marcas/epocas.json'); L = os.path.join(B, 'logos')
meta, wiki = le(L, 'meta.json'), le(B, 'logos_epoca/wiki/meta.json')
nomes = {m['id']: m['nome'] for m in le(L, 'marcas.json')}
OUTRAS = {'pagseguro': 'Wikimedia Commons', 'frasle': 'vectorseek.com', 'mildseven': 'seeklogo.com', 'busch': '1000logos.net', 'brdistribuidora': 'logodownload.org', 'visanet': 'seeklogo.com'}
def fonte(id, f):
    k = os.path.splitext(os.path.basename(f))[0]
    if 'logos_epoca/wiki' in f: w, n = wiki[k][:2]; return '[%s](https://%s.org/wiki/File:%s)' % (n, 'commons.wikimedia' if w == 'commons' else w + '.wikipedia', quote(n.replace(' ', '_')))
    if 'logos_epoca' in f: return '1000logos.net'
    if f.startswith('extra/') and os.path.exists(os.path.join(L, 'extra', k + '.json')):
        w, n = le(L, 'extra', k + '.json')[:2]; return '[%s](https://%s.org/wiki/File:%s)' % (n, 'commons.wikimedia' if w == 'commons' else w + '.wikipedia', quote(n.replace(' ', '_')))
    m = meta.get(k) or meta.get(id)
    if m and m.get('pag') and not f.startswith('web'): return '[%s](%s)' % (m['f'], m['pag'])
    return OUTRAS.get(id.split('-')[0]) or OUTRAS.get(k.split('~')[0]) or 'busca na internet'
ln = ['| `%s` | %s |' % (id, fonte(id, c['f'])) for id, c in sorted(E.items())]
def velha(ate, k):
    # as avulsas da Wikipedia levam o nome do arquivo de la; o resto e das paginas do 1000logos.net
    n = str(k).split('/')[-1]
    return '%s (%s)' % (ate, fonte(n, 'logos_epoca/wiki/' + n + '.x')) if str(k).startswith('@wiki/') and n in wiki else str(ate)
la = ['| `%s` | %s |' % (id, ', '.join(velha(x[0], x[1]) for x in v)) for id, v in sorted(EP.items())]
open(os.path.join(R, 'assets/marcas/CREDITOS.md'), 'w', encoding='utf8', newline='\r\n').write('''# De onde vêm as logos

As logos pertencem às empresas e às equipes que elas identificam, e aparecem no jogo só para
identificar quem patrocinou ou correu em cada época. O jogo não é afiliado nem patrocinado por
nenhuma delas. Cada arquivo foi recortado e reduzido a partir da fonte indicada.

## Logos atuais (e a última de quem não existe mais)

| Arquivo | Fonte |
|---|---|
''' + '\n'.join(ln) + '''

## Logos antigas

O arquivo `<marca>~<ano>` é o desenho que a marca usou até aquele ano. As imagens datadas vêm das
páginas de história de cada marca em 1000logos.net; quando a fonte é outra, ela está ao lado do ano.

| Marca | Desenhos até |
|---|---|
''' + '\n'.join(la) + '\n')
print(len(lin), 'sons;', len(ln), 'logos;', len(la), 'com desenho antigo; sem uso comercial:', nc); print('sem fonte certa:', [x.split('`')[1] for x in ln if 'busca na internet' in x])
