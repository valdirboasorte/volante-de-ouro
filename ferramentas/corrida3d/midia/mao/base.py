# mao base: le a malha e os pesos, dobra os dedos ate encostarem na empunhadura
import bpy,sys,math,json
import numpy as np
from mathutils import Vector,Matrix
def limpa(): bpy.ops.wm.read_factory_settings(use_empty=True)
def carrega(f):
    bpy.ops.import_scene.gltf(filepath=f)
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; me=[o for o in bpy.data.objects if o.name.startswith('l_hand') or o.name.startswith('r_hand')]; me=[o for o in me if o.type=='MESH'][0]
    J={b.name:np.array(b.head_local) for b in arm.data.bones}
    V=np.array([v.co[:] for v in me.data.vertices]); F=[tuple(p.vertices) for p in me.data.polygons]; G=[g.name for g in me.vertex_groups]; W=np.zeros((len(V),len(G)))
    for v in me.data.vertices:
        for g in v.groups: W[v.index,g.group]=g.weight
    W/=np.maximum(W.sum(1,keepdims=True),1e-9)
    # solda os vertices repetidos das costuras de textura
    k={}; ma=[]; 
    for i,p in enumerate(V):
        q=tuple(np.round(p,5)); 
        if q not in k: k[q]=len(k)
        ma.append(k[q])
    ma=np.array(ma); n=len(k); V2=np.zeros((n,3)); W2=np.zeros((n,len(G))); V2[ma]=V; W2[ma]=W
    F2=[]
    for f in F:
        g=[ma[i] for i in f]; g=[g[i] for i in range(len(g)) if g[i]!=g[i-1]]
        if len(set(g))>=3: F2.append(tuple(g))
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    return V2,F2,W2,G,J
def rot(e,a):
    e=np.array(e,float); e/=np.linalg.norm(e); c,s=math.cos(a),math.sin(a); K=np.array([[0,-e[2],e[1]],[e[2],0,-e[0]],[-e[1],e[0],0]]); return np.eye(3)+s*K+(1-c)*K@K
def entre(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); s=np.linalg.norm(v); c=a@b
    return np.eye(3) if s<1e-9 else rot(v,math.atan2(s,c))
DED=['index','middle','ring','pinky']
nm=lambda d:[d+'-finger-metacarpal',d+'-finger-phalanx-proximal',d+'-finger-phalanx-intermediate',d+'-finger-phalanx-distal',d+'-finger-tip']
POL=['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip']
def segdist(p,q,c,a):  # menor distancia entre o segmento p-q e o eixo (c, a)
    u=q-p; w=p-c; ua=u-(u@a)*a; wa=w-(w@a)*a; t=-(wa@ua)/max(ua@ua,1e-12); t=min(1,max(0,t)); return np.linalg.norm(wa+t*ua)
def posa(J,o):
    """o: eixo c, a (coordenadas da mao), R raio; devolve {junta:(R,t)} com x' = R x + t"""
    c=np.array(o['c'],float); a=np.array(o['a'],float); a/=np.linalg.norm(a); T={}; I=(np.eye(3),np.zeros(3)); T['wrist']=I; palma=np.array([1.,0,0]); ang={}
    for n,d in enumerate(DED):
        N=nm(d); m,p,i,x,t=[J[k] for k in N]; r=o.get('rf',[.0092,.0095,.0090,.0080])[n]; con=o.get('cup',[0,0,.05,.10])[n]
        f0=(p-m)/np.linalg.norm(p-m); ax0=np.cross(f0,palma); ax0/=np.linalg.norm(ax0)
        Rm=rot(ax0,con); Tm=(Rm,m-Rm@m); ap=lambda T,v:T[0]@v+T[1]; T[N[0]]=Tm
        def junta(Tp,base,eixo,ang): R=rot(eixo,ang); L=(R,base-R@base); return (Tp[0]@L[0],Tp[0]@L[1]+Tp[1])
        abd=o.get('abd',[0,0,0,0])[n]; e=[]; ant=Tm
        ro=o['rr'][n] if 'rr' in o else [r*1.08,r,r*.92]
        for (b,q,rr,mx) in [(p,i,ro[0],math.radians(100)),(i,x,ro[1],math.radians(112)),(x,t,ro[2],math.radians(75))]:
            f=(q-b)/np.linalg.norm(q-b); pl=palma-(palma@f)*f; pl/=np.linalg.norm(pl); eixo=np.cross(f,pl)
            alvo=o['R']+rr; best=None; k=0.; 
            base=ap(ant,b)
            if len(e)==0 and abd: ant=(ant[0]@rot(pl,abd),ap(ant,b)-ant[0]@rot(pl,abd)@b)
            while k<mx:
                Tn=junta(ant,b,eixo,k); 
                if segdist(ap(Tn,b)+.25*(ap(Tn,q)-ap(Tn,b)),ap(Tn,q),c,a)<=alvo and k>.02: break
                k+=math.radians(1)
            k=min(k,mx); folga=o.get('folga',[0,0,0])[len(e)]; k=max(0,k-folga); ant=junta(ant,b,eixo,k); e.append(round(math.degrees(k))); T[N[len(e)]]=ant
        T[N[4]]=ant; ang[d]=e
    # polegar: direcoes pedidas para cada osso + giro no proprio eixo
    P=[J[k] for k in POL]; ant=(np.eye(3),np.zeros(3))
    for n,(b,q) in enumerate([(P[0],P[1]),(P[1],P[2]),(P[2],P[3])]):
        dr=(q-b)/np.linalg.norm(q-b); at=ant[0]@dr; al=np.array(o['pol'][n],float); al/=np.linalg.norm(al); R=rot(al,o.get('gir',[0,0,0])[n])@entre(at,al)@ant[0]; bb=ant[0]@b+ant[1]; ant=(R,bb-R@b); T[POL[n]]=ant
    T[POL[3]]=ant; return T,ang
def raios(V,W,G,J,mais=.0012):
    o=[]
    for d in DED:
        N=nm(d); r=[]
        for a,b in [(1,2),(2,3),(3,4)]:
            w=W[:,G.index(N[a])]; k=w>.8; p,q=J[N[a]],J[N[b]]; u=(q-p)/np.linalg.norm(q-p); X=V[k]-p; t=X@u; X=X-np.outer(t,u); k2=(X[:,0]>0)&(t>.2*np.linalg.norm(q-p)); r.append(float(np.mean(X[k2][:,0]))*1.12+mais if k2.any() else .009)
        o.append(r)
    return o
def pele(V,W,G,T):
    O=np.zeros_like(V)
    for k,g in enumerate(G):
        R,t=T.get(g,(np.eye(3),np.zeros(3))); w=W[:,k:k+1]
        if w.any(): O+=w*(V@R.T+t)
    return O
def malha(nome,V,F,liso=True):
    m=bpy.data.meshes.new(nome); m.from_pydata([tuple(v) for v in V],[],F); m.update(); o=bpy.data.objects.new(nome,m); bpy.context.scene.collection.objects.link(o)
    if liso:
        for p in m.polygons: p.use_smooth=True
    return o
def mat(nome,cor,rug=.6,metal=0):
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*cor,1); b.inputs['Roughness'].default_value=rug; b.inputs['Metallic'].default_value=metal; return m
def cena(w=520,h=520,am=20):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=am; sc.cycles.use_denoising=True; sc.render.resolution_x=w; sc.render.resolution_y=h; sc.view_settings.view_transform='Standard'
    wo=bpy.data.worlds.new('w'); sc.world=wo; wo.use_nodes=True; wo.node_tree.nodes['Background'].inputs[0].default_value=(.32,.35,.40,1)
    for e,r in [(3.2,(.7,.25,.6)),(.8,(1.1,-.5,2.6))]:
        l=bpy.data.lights.new('l','SUN'); l.energy=e; l.angle=.15; lo=bpy.data.objects.new('l',l); lo.rotation_euler=r; sc.collection.objects.link(lo)
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; return sc,co,cam
def foto(sc,co,cam,alvo,dire,arq,esc=.24,cima=(0,0,1),lente=None,dist=1.):
    d=Vector(dire).normalized(); co.location=Vector(alvo)+d*dist; z=d; y=Vector(cima); x=y.cross(z).normalized(); y=z.cross(x); co.rotation_euler=Matrix((x,y,z)).transposed().to_euler()
    if lente: cam.type='PERSP'; cam.lens=lente; cam.clip_start=.01
    else: cam.type='ORTHO'; cam.ortho_scale=esc
    sc.render.filepath=arq; bpy.ops.render.render(write_still=True)
# mao -> volante: x = -z, y = -x, z = y  (dedos para a frente, palma para dentro, indicador em cima)
MV=np.array([[0,0,-1.],[-1,0,0],[0,1,0]])
