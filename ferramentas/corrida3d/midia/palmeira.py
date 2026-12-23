# Palmeiras modeladas aqui (não há palmeira CC0 escaneada): tronco com anéis e folhas de folíolos.
import bpy, math, random
import numpy as np
def palmeira(tipo):
    rnd = random.Random(7 if tipo == 'coqueiro' else 11); alta = dict(coqueiro=11.5, tamareira=8.0, leque=14.0)[tipo]
    V, F, M = [], [], []
    def quad(a, b, c, d, m): i = len(V); V.extend([a, b, c, d]); F.append((i, i+1, i+2, i+3)); M.append(m)
    # tronco
    inc = dict(coqueiro=1.3, tamareira=.1, leque=.3)[tipo]; N, S = 90, 14; an = []
    for k in range(N + 1):
        t = k / N; z = t * alta; x = inc * t * t; r = dict(coqueiro=.17, tamareira=.30, leque=.19)[tipo] * (1.0 - .25 * t + .55 * math.exp(-t * 18)) * (1 + (.075 if k % 2 else -.03) + (.10 if tipo == 'tamareira' and k % 3 == 0 else 0))
        an.append([(x + r * math.cos(2 * math.pi * s / S + (k % 2) * .2), r * math.sin(2 * math.pi * s / S + (k % 2) * .2), z) for s in range(S)])
    for k in range(N):
        for s in range(S): quad(an[k][s], an[k][(s+1) % S], an[k+1][(s+1) % S], an[k+1][s], 0)
    topo = np.array([inc, 0, alta])
    def folha(yaw, sobe, comp, cai, seca):
        d0 = np.array([math.cos(yaw), math.sin(yaw), 0.]); lat = np.array([-math.sin(yaw), math.cos(yaw), 0.]); p = topo + d0 * .12; ang = sobe; n = 34; seg = comp / n; ant = None
        torce = rnd.uniform(-.35, .35)
        for k in range(n + 1):
            t = k / n; dirv = d0 * math.cos(ang) + np.array([0, 0, 1.]) * math.sin(ang); up = np.cross(dirv, lat) * -1; up = up if up[2] > 0 or abs(ang) > 1.4 else -up
            l2 = lat * math.cos(torce * t) + up * math.sin(torce * t); w = .035 * (1 - t) + .006
            if ant is not None: quad(tuple(ant[0] - ant[1] * ant[2]), tuple(ant[0] + ant[1] * ant[2]), tuple(p + l2 * w), tuple(p - l2 * w), 2 if seca else 1)
            ant = (p.copy(), l2, w)
            if t > .10:
                cl = (.62 if tipo == 'coqueiro' else .44) * math.sin(math.pi * min(1, .16 + t * .86)) ** .7 * (comp / 4) if .16 + t * .86 < 1 else .05
                for q in range(2):
                    for lado in (-1, 1):
                        b = p + dirv * seg * q * .5; ab = math.radians(rnd.uniform(48, 62) - 26 * t); cc = cl * rnd.uniform(.82, 1.05)
                        dl = l2 * lado * math.sin(ab) + dirv * math.cos(ab); qd = np.array([0, 0, -1.]) * (.42 if tipo == 'coqueiro' else .10) + up * (.10 if tipo == 'coqueiro' else .38)
                        m1 = b + (dl + qd * .35) * cc * .5; m2 = b + (dl + qd * 1.1) * cc; la = np.cross(dl, up); la = la / (np.linalg.norm(la) + 1e-6) * (.022 if tipo == 'coqueiro' else .016)
                        quad(tuple(b - la * .5), tuple(b + la * .5), tuple(m1 + la), tuple(m1 - la), 2 if seca else 1); quad(tuple(m1 - la), tuple(m1 + la), tuple(m2 + la * .12), tuple(m2 - la * .12), 2 if seca else 1)
            p = p + dirv * seg; ang -= cai * (.35 + 1.3 * t) / n
    def leque(yaw, sobe, seca):
        d0 = np.array([math.cos(yaw) * math.cos(sobe), math.sin(yaw) * math.cos(sobe), math.sin(sobe)]); lat = np.array([-math.sin(yaw), math.cos(yaw), 0.]); up = np.cross(d0, lat) * -1; c = topo + d0 * rnd.uniform(.9, 1.2)
        quad(tuple(topo - lat * .02), tuple(topo + lat * .02), tuple(c + lat * .015), tuple(c - lat * .015), 2 if seca else 1)
        for k in range(30):
            a = math.radians(-118 + 236 * k / 29); dl = d0 * math.cos(a) + lat * math.sin(a); cc = rnd.uniform(.85, 1.0) * (1.05 - .2 * abs(a) / 2); la = np.cross(dl, up); la = la / np.linalg.norm(la) * .03
            m1 = c + dl * cc * .55 + up * .05; m2 = c + dl * cc + np.array([0, 0, -1.]) * rnd.uniform(.12, .4); quad(tuple(c - la * .3), tuple(c + la * .3), tuple(m1 + la), tuple(m1 - la), 2 if seca else 1); quad(tuple(m1 - la), tuple(m1 + la), tuple(m2 + la * .1), tuple(m2 - la * .1), 2 if seca else 1)
    n = dict(coqueiro=26, tamareira=64, leque=46)[tipo]
    for k in range(n):
        t = k / (n - 1); yaw = k * 2.399963 + rnd.uniform(-.15, .15); sobe = 1.35 - 1.95 * t ** .85
        if tipo == 'leque': leque(yaw, sobe + .1, t > .86)
        else: folha(yaw, sobe, (4.3 if tipo == 'coqueiro' else 3.5) * rnd.uniform(.88, 1.05) * (.7 + .3 * min(1, t * 4)), 1.25 if tipo == 'coqueiro' else .95, t > .93)
    me = bpy.data.meshes.new('palma'); me.from_pydata(V, [], F)
    def mat(nome, cor, var, rug):
        m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; p = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = var; co = nt.nodes.new('ShaderNodeTexCoord'); r = nt.nodes.new('ShaderNodeValToRGB')
        r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = (*[c * .62 for c in cor], 1); r.color_ramp.elements[1].color = (*[min(1, c * 1.35) for c in cor], 1); nt.links.new(co.outputs['Object'], no.inputs['Vector']); nt.links.new(no.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], p.inputs['Base Color']); return m
    for m in (mat('tronco', (.17, .125, .085), 9, .9), mat('folha', (.075, .135, .028), 2.2, .5), mat('seca', (.26, .17, .075), 3, .8)): me.materials.append(m)
    me.polygons.foreach_set('material_index', M); me.update(); ob = bpy.data.objects.new('palma', me); bpy.context.scene.collection.objects.link(ob); return ob
