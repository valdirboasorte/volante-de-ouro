#!/usr/bin/env python
"""Transforma as gravações baixadas nos sons do jogo (assets/sons/). Nada é sintetizado: cada som é
um pedaço da gravação original, cortado, nivelado e, nos motores, emendado em laço.

Motor (laço):
  1. pega o trecho em que o giro fica quase parado;
  2. mede a variação do tom e a desfaz tocando a gravação um pouco mais rápido ou devagar;
  3. nivela o volume;
  4. procura o ponto em que o fim encaixa no começo e faz a passagem de um para o outro.
  O arquivo leva o laço com sobra dos dois lados; o jogo repete só o miolo (ini..fim).
Efeito: corta, dá as pontas suaves e ajusta o volume.

uso: python -I ferramentas/sons/gerar.py D:/site/_vdo_midia/sons/bruto [só estes ids...]
"""
import json, os, subprocess, sys
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import analise as an

RAIZ = os.path.dirname(os.path.dirname(AQUI)); SAIDA = os.path.join(RAIZ, 'assets', 'sons')
SR = 44100


def rms(x, w):
    c = np.cumsum(np.concatenate([[0], x ** 2])); n = len(x); i = np.arange(n)
    a = np.clip(i - w // 2, 0, n); b = np.clip(i + w // 2, 0, n)
    return np.sqrt((c[b] - c[a]) / np.maximum(1, b - a) + 1e-12)


def filtro(x, baixo=None, alto=None):
    """corta o que está abaixo de `baixo` Hz (vento, manuseio) e acima de `alto`"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones(len(f))
    if baixo: g *= 1 / (1 + (baixo / np.maximum(f, 1e-3)) ** 6)
    if alto: g *= 1 / (1 + (f / alto) ** 6)
    return np.fft.irfft(X * g, len(x))


def tomConstante(x):
    """desfaz a subida ou descida de giro dentro do trecho"""
    y22 = x[::2] if SR == 2 * an.SR else x
    S = an.espectro(y22); P, _ = an.emLog(S); y, _s = an.curva(P)
    k = 9; y = np.convolve(np.pad(y, k // 2, mode='edge'), np.ones(k) / k, 'valid')
    t = (np.arange(len(y)) * an.H + an.N / 2) / an.SR
    meio = np.median(y); taxa = 2 ** ((meio - np.interp(np.arange(len(x)) / SR, t, y)) / an.OIT)
    # tocar cada instante na velocidade `taxa`: a posição na gravação é a soma das velocidades
    pos = np.concatenate([[0], np.cumsum(taxa)]); pos = pos[pos < len(x) - 1]
    return np.interp(pos, np.arange(len(x)), x)


def laco(x, dmin, dmax):
    """[a, a+L) que se repete sem estalo: o fim de um encaixa no começo do outro"""
    J = int(.09 * SR); n = len(x); melhor = (-9, 0, 0)
    for a in range(0, max(1, n - int(dmin * SR) - J), int(.05 * SR)):
        ref = x[a:a + J] - x[a:a + J].mean(); nr = np.linalg.norm(ref) + 1e-9
        z = x[a + int(dmin * SR):min(n, a + int(dmax * SR) + J)]
        if len(z) < J + 10: continue
        m = len(z) + J; cc = np.fft.irfft(np.fft.rfft(z, m) * np.conj(np.fft.rfft(ref, m)), m)[:len(z) - J]
        e = np.cumsum(np.concatenate([[0], z ** 2])); nz = np.sqrt(e[J:J + len(cc)] - e[:len(cc)]) + 1e-9
        q = cc / (nz * nr); i = int(np.argmax(q)); L = int(dmin * SR) + i
        nota = q[i] + .04 * (L / SR)
        if nota > melhor[0]: melhor = (nota, a, L, q[i])
    _, a, L, q = melhor
    F = int(.09 * SR); w = .5 - .5 * np.cos(np.pi * np.arange(F) / F)
    # soma que mantém a energia tanto quando os dois lados são parecidos quanto quando não são
    g1 = w; g0 = 1 - w; c = max(0, min(1, q)); norma = 1 / np.sqrt(g0 ** 2 + g1 ** 2 + 2 * c * g0 * g1)
    m = x[a:a + L].copy(); fim = x[a + L:a + L + F]
    if len(fim) == F: m[:F] = (x[a:a + F] * g1 + fim * g0) * norma
    return m, q


def grava(x, f, k='96k'):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', k, '-map_metadata', '-1', f], input=x.astype('<f4').tobytes())
    if p.returncode: raise SystemExit('ffmpeg falhou em ' + f)


def main():
    B = sys.argv[1]; so = sys.argv[2:]
    E = json.load(open(os.path.join(AQUI, 'escolhas.json'), encoding='utf8')); os.makedirs(SAIDA, exist_ok=True)
    arq = os.path.join(AQUI, 'medidas.json'); M = json.load(open(arq, encoding='utf8')) if os.path.exists(arq) else {}
    for id, e in E['motores'].items():
        if so and id not in so: continue
        x = an.ler(os.path.join(B, e['arq']), SR)
        a = max(0, int((e['ini'] - .25) * SR)); x = x[a:int((e['ini'] + e['dur'] + .25) * SR)]
        x = filtro(x, e.get('baixo', 55), e.get('alto'))
        if not e.get('fixo'): x = tomConstante(x)
        r = rms(x, int(.12 * SR)); x = x / np.maximum(r, r.max() * .08)
        m, q = laco(x, min(.55, e['dur'] * .5), min(2.2, e['dur']))
        # volume pelo quanto o ouvido percebe (menos peso para o grave)
        p = np.sqrt(np.mean(filtro(np.tile(m, 2), 350)[:len(m)] ** 2)); g = .13 / (p + 1e-9)
        m = m * g; pico = np.abs(m).max()
        if pico > .97: m = np.tanh(m / pico * 1.6) / np.tanh(1.6) * .97
        S = int(.15 * SR); rep = np.concatenate([np.tile(m, 3)[len(m) - S % len(m) if S % len(m) else 0:][:S], m, np.tile(m, 2)[:S]])
        # a sobra antes do laço é o próprio fim do laço
        rep[:S] = np.tile(m, 2 + S // len(m))[-S:]
        grava(rep, os.path.join(SAIDA, id + '.mp3'))
        M[id] = {'t': 'laco', 'ini': round(S / SR, 5), 'fim': round((S + len(m)) / SR, 5)}
        print(f'{id:14s} laço {len(m) / SR:.2f}s  encaixe {q:.2f}')
    for id, e in E['efeitos'].items():
        if so and id not in so: continue
        x = an.ler(os.path.join(B, e['arq']), SR); x = x[int(e.get('ini', 0) * SR):int((e.get('ini', 0) + e['dur']) * SR) if e.get('dur') else None]
        x = filtro(x, e.get('baixo', 40), e.get('alto'))
        if e.get('laco'):
            r = rms(x, int(.4 * SR)); x = x / np.maximum(r, r.max() * .1); m, q = laco(x, e['dur'] * .55, e['dur'] * .95)
            m = m * (.11 / np.sqrt(np.mean(m ** 2))); m = np.clip(m, -.97, .97); S = int(.15 * SR)
            grava(np.concatenate([np.tile(m, 2)[-S:], m, m[:S]]), os.path.join(SAIDA, id + '.mp3'), '80k'); M[id] = {'t': 'laco', 'ini': round(S / SR, 5), 'fim': round((S + len(m)) / SR, 5)}
            print(f'{id:14s} laço {len(m) / SR:.2f}s  encaixe {q:.2f}'); continue
        # começa no ataque do som
        r = rms(x, 256); q = np.argmax(r > r.max() * .06); x = x[max(0, q - int(.004 * SR)):]
        x = x / (np.abs(x).max() + 1e-9) * e.get('pico', .85)
        fi, fo = min(len(x) // 4, int(.004 * SR)), min(len(x) // 2, int(e.get('sai', .08) * SR)); x[:fi] *= np.linspace(0, 1, fi); x[-fo:] *= np.linspace(1, 0, fo) ** 2
        grava(x, os.path.join(SAIDA, id + '.mp3')); M[id] = {'t': 'efeito', 'dur': round(len(x) / SR, 3)}
        print(f'{id:14s} efeito {len(x) / SR:.2f}s')
    M = {k: v for k, v in M.items() if k in E['motores'] or k in E['efeitos']}
    json.dump(M, open(arq, 'w', encoding='utf8'), indent=0)
    linhas = ',\n'.join(f"  {json.dumps(k)}: " + (f"[{v['ini']}, {v['fim']}]" if v['t'] == 'laco' else '[]') for k, v in M.items())
    with open(os.path.join(SAIDA, 'lista.js'), 'w', encoding='utf8', newline='') as f:
        f.write(('/* Gerado por ferramentas/sons/gerar.py: as gravações e, nos laços, onde o miolo começa e termina (s). */\nwindow.SONS_LISTA = {\n' + linhas + '\n};\n').replace('\n', '\r\n'))


if __name__ == '__main__': main()
