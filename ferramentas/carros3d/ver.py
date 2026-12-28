# Mostra um carro no Blender: blender -b -P ver.py -- modulo função argumento saída.png [vistas] [linhas]
# vistas: letras f (frente 3/4), t (trás 3/4), l (lado), F (frente), T (trás), c (cima)
import bpy, sys, os, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector
import importlib, lata
a = sys.argv[sys.argv.index('--') + 1:]; C = getattr(importlib.import_module(a[0]), a[1])(*[x for x in a[2].split(',') if x]); sai = a[3]; vis = a[4] if len(a) > 4 else 'ftlFTc'; W = int(a[5]) if len(a) > 5 else 800
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
COR = {0: ((.62, .05, .04, 1), .28, 0), 1: ((.02, .02, .022, 1), .45, 0), 2: ((.012, .012, .013, 1), .6, 0), 4: ((.35, .36, .38, 1), .35, 1), 3: ((.6, .6, .62, 1), .3, 1), 8: ((.5, .01, .01, 1), .15, 0), 9: ((.95, .95, 1, 1), .1, 0), 25: ((.02, .025, .03, 1), .05, 0), 38: ((.03, .03, .03, 1), .9, 0), 17: ((.05, .05, .05, 1), .9, 0), 18: ((.9, .9, .9, 1), .08, 1), 23: ((.25, .22, .2, 1), .4, 1), 29: ((1, 1, 1, 1), .2, 0), 31: ((.9, .9, .9, 1), .4, 0), 'vidro': ((.10, .13, .15, .35), .03, 0)}
mats = {}
def mat(m):
    if m in mats: return mats[m]
    c, r, me = COR.get(m, ((.3, .3, .5, 1), .5, 0)); k = bpy.data.materials.new(str(m)); k.use_nodes = True; b = next(n for n in k.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = c[:3] + (1,); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = me
    if m == 0 and 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .04
    if m == 'vidro': b.inputs['Alpha'].default_value = .45
    if m in (9, 29): b.inputs['Emission Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Strength'].default_value = 2
    mats[m] = k; return k
def obj(V, F, m, liso):
    me = bpy.data.meshes.new('p'); P = np.c_[-V[:, 0], V[:, 1], V[:, 2]]; me.from_pydata(P.tolist(), [], F[:, ::-1].tolist() if False else F.tolist()); me.materials.append(mat(m)); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); me.shade_smooth()
    try: me.set_sharp_from_angle(angle=math.radians(liso))
    except Exception: pass
for p in C.p:
    V, F = p['V'], p['F']
    if p['so'] != 'D': obj(V, F, p['m'], p['l'])
    if p['so'] not in ('E', 'I'): E = lata.espelha((V, F)); obj(E[0], E[1], p['m'], p['l'])
I = C.info; X = lambda d: -d
for r in I.get('rodas', []):   # rodas de mentira, só para dar a proporção
    R, w = r['D'] / 2, r['w']; ri = R * .67; m = lata.torno([[ri, r['y'] - w / 2], [R - .02, r['y'] - w / 2], [R, r['y'] - w / 2 + .03], [R, r['y'] + w / 2 - .03], [R - .02, r['y'] + w / 2], [ri, r['y'] + w / 2 - .01], [ri - .01, r['y'] + w / 2 - .06]], 48, r['d'], R); obj(m[0], m[1], 2, 30); obj(*lata.espelha(m), 2, 30); g = [lata.caixa([r['d'], r['y'] + w / 2 - .07, R], [2 * ri, .02, .03], .004) for _ in range(5)]; g = [lata.gira(k, 'y', i * 36, (r['d'], 0, R)) for i, k in enumerate(g)]; k = lata.junta(*g); obj(k[0], k[1], 3, 30); obj(*lata.espelha(k), 3, 30)
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); ch = bpy.context.object; ch.data.materials.append(mat('chao')); mats['chao'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.32, .32, .33, 1)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background'] if 'Background' in w.node_tree.nodes else w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.75, .82, .95, 1); bg.inputs[1].default_value = .75
for loc, e, s in (((3, 4, 7), 900, 5), ((-6, -3, 6), 500, 6), ((0, 0, 9), 450, 8)): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = s; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (Vector((-1.4, 0, .4)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 20; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in bpy.types.ColorManagedViewSettings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; me = -(I['frente'] + I['tras']) / 2; L = I['tras'] - I['frente']
def olha(p, al, lente=None, orto=None): co.location = p; co.rotation_euler = (Vector(al) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cam.type = 'ORTHO' if orto else 'PERSP'; cam.ortho_scale = orto or 1; cam.lens = lente or 50
VI = {'f': ((me + 5.6, 4.3, 1.9), (me + .1, 0, .52), 50, None), 't': ((me - 5.6, 4.3, 2.1), (me - .1, 0, .52), 50, None), 'l': ((me, 20, .66), (me, 0, .66), None, L * 1.04), 'F': ((20, 0, .66), (0, 0, .66), None, 2.3), 'T': ((-24, 0, .66), (0, 0, .66), None, 2.3), 'c': ((me, .001, 20), (me, 0, 0), None, L * 1.04), 'p': ((me + 3.6, 2.6, 1.0), (me + 1.6, .3, .45), 50, None), 'q': ((me - 3.7, 2.4, 1.3), (me - 1.8, .3, .6), 50, None)}
for v in vis:
    p, al, le, ot = VI[v]; olha(p, al, le, ot); h = {'l': .32, 'c': .46, 'F': .62, 'T': .62}.get(v, .5); sc.render.resolution_x = W; sc.render.resolution_y = int(W * h); sc.render.filepath = sai + '_' + v + '.png'; bpy.ops.render.render(write_still=True)
print('PRONTO', C.id, C.tri())
