"""Árvores: cada modelo escaneado (Poly Haven, CC0) vira uma folha de quadros vistos de 8 lados e 3 alturas,
   com a cor, a normal e o recorte. No jogo cada árvore é um cartão que escolhe o quadro certo e recebe a luz de verdade.
   blender -b -P arvores.py -- arquivo.blend objeto saida [lado_do_quadro]"""
import bpy, sys, math, os, numpy as np
from mathutils import Matrix, Vector
a = sys.argv[sys.argv.index('--') + 1:]; arq, obj, sai = a[0], a[1], a[2]; Q = int(a[3]) if len(a) > 3 else 512
esc = tuple(float(v) for v in a[4].split(',')) if len(a) > 4 else (1, 1, 1)
AZ, EL = 8, (6, 32, 66)
if arq == 'palmeira': exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'palmeira.py'), encoding='utf8').read()); o = palmeira(obj)
else:
    # só o modelo pedido (abrir o arquivo inteiro traz as versões pesadas junto)
    with bpy.data.libraries.load(arq, link=False) as (de, para): para.objects = [obj]
    o = para.objects[0]; bpy.context.scene.collection.objects.link(o)
for x in list(bpy.data.objects):
    if x is not o: bpy.data.objects.remove(x, do_unlink=True)
me = o.data; cena = bpy.context.scene; me.use_fake_user = True
for c in list(o.users_collection): c.objects.unlink(o)
cena.collection.objects.link(o)
for c in list(bpy.data.collections): bpy.data.collections.remove(c)
for _ in range(3): bpy.data.orphans_purge(do_recursive=True)
cena.collection.objects.unlink(o)
co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3) * np.array(esc, np.float32)
zmin, zmax = float(co[:, 2].min()), float(co[:, 2].max()); alt = zmax - max(zmin, -.15)
raio = float(np.percentile(np.hypot(co[:, 0], co[:, 1]), 99.95))
lh = max(alt, 2 * raio * math.sin(math.radians(66)) + alt * math.cos(math.radians(66))) * 1.03; lado = 2 * raio * 1.05; QX = max(64, int(round(Q * lado / lh / 16)) * 16); lado = lh * QX / Q; meio = Vector((0, 0, alt / 2)); print('MEDIDA', obj, 'alt %.2f raio %.2f lado %.2f' % (alt, raio, lado), len(me.polygons))
qs = []
for i in range(AZ):
    n = bpy.data.objects.new(f'q{i}', me); cena.collection.objects.link(n); qs.append(n)
def fileira(e):
    for i, n in enumerate(qs):
        # a câmera olha para -Z do mundo; o quadro i mostra a árvore vista do azimute i e da elevação e
        R = Matrix.Rotation(-math.radians(90 - e), 4, 'X') @ Matrix.Rotation(-i * 2 * math.pi / AZ, 4, 'Z') @ Matrix.Diagonal((*esc, 1))
        n.matrix_world = Matrix.Translation(((i + .5) * lado, 0, 0)) @ R @ Matrix.Translation(-Vector((0, 0, alt / 2 / esc[2])))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cena.collection.objects.link(cam); cena.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(AZ * lado, lh); cam.data.sensor_fit = 'HORIZONTAL' if AZ * lado >= lh else 'VERTICAL'; cam.location = (AZ * lado / 2, 0, 80); cam.data.clip_end = 400
# materiais: só a cor das folhas e do tronco, com o recorte
for m in me.materials:
    if not m or not m.node_tree: continue
    nt = m.node_tree; p = next((x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'), None)
    if p and 'Alpha' in p.inputs and p.inputs['Alpha'].is_linked: print('  recorte', m.name)
r = cena.render; r.engine = 'CYCLES'; r.resolution_x = QX * AZ; r.resolution_y = Q; r.resolution_percentage = 100; r.film_transparent = True; r.use_compositing = False; r.use_sequencer = False
cy = cena.cycles; cy.device = 'CPU'; cy.samples = 24; cy.use_adaptive_sampling = False; cy.use_denoising = False; cy.use_auto_tile = False; cy.max_bounces = 0; cy.transparent_max_bounces = 48; cy.pixel_filter_type = 'BLACKMAN_HARRIS'
w = bpy.data.worlds.new('w'); cena.world = w; w.light_settings.distance = lh * .2
v = cena.view_layers[0]; v.use_pass_normal = True; v.use_pass_diffuse_color = True; v.use_pass_ambient_occlusion = True
r.image_settings.media_type = 'MULTI_LAYER_IMAGE' if hasattr(r.image_settings, 'media_type') else r.image_settings.media_type
r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; r.filepath = sai + '.exr'
import OpenImageIO as oiio
if hasattr(r.image_settings, 'use_exr_interleave'): r.image_settings.use_exr_interleave = True
P = dict(al=[], cor=[], nor=[], ao=[])
for e in EL:
  fileira(e); bpy.ops.render.render(write_still=True)
  i = oiio.ImageInput.open(sai + '.exr'); s = i.spec(); px = i.read_image('float'); i.close(); nomes = list(s.channelnames); pass
  def ch(*t): return np.stack([px[..., next(k for k, n in enumerate(nomes) if n.endswith(x))] for x in t], -1)
  def acha(*op):
      for t in op:
          if all(any(n.endswith(x) for n in nomes) for x in t): return ch(*t)
  al = acha(('Combined.A',), ('.A',))[..., 0]; cor = acha(('Diffuse Color.R', 'Diffuse Color.G', 'Diffuse Color.B'), ('DiffCol.R', 'DiffCol.G', 'DiffCol.B'))
  nor = acha(('Normal.X', 'Normal.Y', 'Normal.Z')); ao = acha(('Ambient Occlusion.R',), ('AO.R',))
  P['al'].append(al.astype(np.float16)); P['cor'].append(cor.astype(np.float16)); P['nor'].append(nor.astype(np.float16)); P['ao'].append(ao[..., 0].astype(np.float16)); os.remove(sai + '.exr')
np.savez(sai + '.npz', med=np.array([alt, raio, lado, lh, AZ, len(EL)] + list(EL), np.float32), **{k: np.concatenate(v) for k, v in P.items()}); print('PRONTO', sai)
