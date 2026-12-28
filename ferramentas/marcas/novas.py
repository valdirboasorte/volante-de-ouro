#!/usr/bin/env python
"""Acrescenta logos novas sem precisar da pasta com todos os originais.

Cada logo vem de uma pasta com um fontes.json: { id: { "arq": arquivo, "f": nome do arquivo na fonte, "d": página da fonte } }.
O recorte usa as mesmas contas do gerar.py; escolhas.json, o índice e o CREDITOS.md ganham só as linhas novas.

uso: python -I ferramentas/marcas/novas.py [--troca] PASTA id[=id_na_pasta][:{"branco":1,...}] ...
Um id que já existe fica como está, a não ser com --troca.
"""
import json, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); TROCA = '--troca' in sys.argv; A = [a for a in sys.argv if a != '--troca']; PASTA, PED = os.path.abspath(A[1]), A[2:]
sys.argv = [sys.argv[0], PASTA]; sys.path.insert(0, AQUI)
import gerar as G
F = json.load(open(os.path.join(PASTA, 'fontes.json'), encoding='utf8')); IND = os.path.join(G.SAIDA, 'indice.js'); CRE = os.path.join(G.SAIDA, 'CREDITOS.md')
v = open(IND, encoding='utf8').read(); i0, i1 = v.index('{'), v.index('};') + 1; ind = json.loads(v[i0:i1])
ce = open(CRE, encoding='utf8', newline='').read(); nl = '\r\n' if '\r\n' in ce else '\n'; L = ce.split(nl); a = next(i for i, l in enumerate(L) if l.startswith('| `')); b = next(i for i in range(a, len(L)) if not L[i].startswith('| `')); tab = {re.match(r'\| `([^`]+)`', l).group(1): l for l in L[a:b]}
for p in PED:
    m = re.match(r'([\w-]+)(?:=([\w-]+))?(?::(\{.*\}))?$', p); id, de, cfg = m.group(1), m.group(2) or m.group(1), json.loads(m.group(3) or '{}'); s = F[de]
    if id in ind and not TROCA: print(id, 'já existe: ficou como estava (use --troca para trocar)'); continue
    G.ESC[id] = dict(f=s['arq'], **cfg); ind[id] = G.uma(id, G.ESC[id]); G.ESC[id]['f'] = 'novas/' + s['arq']; tab[id] = '| `%s` | [%s](%s) |' % (id, s['f'].replace('|', '/'), s['d']); print(id, ind[id][:4], ind[id][4][:2])
corpo = ',\n'.join(json.dumps(n, ensure_ascii=False) + ':' + json.dumps(x, ensure_ascii=False, separators=(',', ':')) for n, x in sorted(ind.items()))
open(IND, 'w', encoding='utf8', newline='\n').write(v[:i0] + '{\n' + corpo + '\n}' + v[i1:])
open(CRE, 'w', encoding='utf8', newline='').write(nl.join(L[:a] + [tab[k] for k in sorted(tab)] + L[b:]))
json.dump(G.ESC, open(os.path.join(AQUI, 'escolhas.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
