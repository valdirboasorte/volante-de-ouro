# A luva do piloto, esculpida sobre a malha de mão do WebXR Input Profiles (MIT, ver assets/corrida3d/CREDITOS.md).
# 1) blender -b --factory-startup -P luva.py -- left.glb f1|aro|couro pasta/f1 assa   (left.glb: generic-hand do pacote @webxr-input-profiles/assets)
# 2) o python do Blender: empacota.py pasta/f1 ../../../../assets/corrida3d/mao/f1    3) node fotos.mjs pasta/f1 .../mao/f1
# luva de corrida sobre a mao posada: malha fina com costuras, dobras, tecido, punho; depois assa em mapas
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from base import *
import bmesh
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree
A=sys.argv[sys.argv.index('--')+1:]; ARQ,MODO,SAI=A[0],A[1],A[2]; ASSA='assa' in A; t0=time.time()
lap=lambda s:print('T %5.1f %s'%(time.time()-t0,s),flush=True)
POSES={ 'f1':dict(R=.0175,pol=[(.30,.93,-.42),(.52,.74,-.36),(.66,.52,-.52)],estilo='nomex'),
        'aro':dict(R=.0150,pol=[(.30,.90,-.46),(.62,.66,-.42),(.80,.42,-.42)],estilo='nomex'),
        'couro':dict(R=.0128,pol=[(.30,.90,-.46),(.62,.66,-.42),(.80,.42,-.42)],estilo='couro') }
PO=POSES[MODO]; couro=PO['estilo']=='couro'
limpa(); V,F,W,G,J=carrega(ARQ)
# tampa do pulso fora; punho da luva acrescentado em aneis (na pose aberta)
zf=max(v[2] for v in V); 
def fatia(F,V): return [f for f in F if not all(V[i][2]>.049 for i in f)]
F=fatia(F,V)
from collections import Counter
ar=Counter(); 
for f in F:
    for i in range(len(f)): ar[tuple(sorted((f[i],f[(i+1)%len(f)])))]+=1
bo=[e for e,c in ar.items() if c==1]; viz={}
for a,b in bo: viz.setdefault(a,[]).append(b); viz.setdefault(b,[]).append(a)
ini=max(viz,key=lambda i:V[i][1]); volta=[ini]; ant=None
while True:
    n=[k for k in viz[volta[-1]] if k!=ant]; ant=volta[-1]; 
    if n[0]==ini: break
    volta.append(n[0])
print('aneis',len(volta),'z',min(V[i][2] for i in volta),max(V[i][2] for i in volta))
cen=np.mean([V[i] for i in volta],0); Vl=[list(v) for v in V]; Wl=[list(w) for w in W]; iw=G.index('wrist'); wp=[0]*len(G); wp[iw]=1
zi=max(V[i][2] for i in volta); raio=np.array([[abs(V[i][0]-cen[0]),abs(V[i][1]-cen[1])] for i in volta]).max(0); print('pulso',raio,'zi',zi)
an=np.array([math.atan2((V[i][1]-cen[1])/raio[1],(V[i][0]-cen[0])/raio[0]) for i in volta]); sg=np.sign(np.sum(np.diff(np.unwrap(an)))); an0=np.unwrap(an)[0]; reg=an0+sg*np.arange(len(volta))*2*np.pi/len(volta); un=np.unwrap(np.r_[an])
perf=[(.0585,-.0010,.35),(.0630,-.0014,.75),(.0680,-.0012,1),(.0735,-.0002,1),(.080,.0018,1),(.088,.0038,1),(.097,.0058,1),(.106,.0074,1),(.1125,.0084,1),(.1145,.0080,1),(.1140,.0056,1),(.106,.0032,1),(.096,.0012,1),(.085,-.0010,1)] if not couro else [(.0585,-.0008,.4),(.064,-.0004,.8),(.071,.0010,1),(.078,.0026,1),(.0845,.0038,1),(.0870,.0036,1),(.0862,.0014,1),(.080,.0,1),(.072,-.001,1)]
aneis=[volta]
for z,g,mi_ in perf:
    a=[]
    for k,i in enumerate(volta):
        p=V[i]; t=un[k]*(1-mi_)+reg[k]*mi_; el=np.array([math.cos(t)*(raio[0]*.98+g),math.sin(t)*(raio[1]*.97+g)]); r0=np.array([p[0]-cen[0],p[1]-cen[1]]); q=r0*(1-mi_)+el*mi_; z0=p[2]; zz=z0+(z-z0)*(.35+.65*mi_) if mi_<1 else z; a.append(len(Vl)); Vl.append([cen[0]+q[0]-(zz-zi)*.10,cen[1]+q[1],zz]); Wl.append(wp)
    aneis.append(a)
# sentido das faces: olha uma aresta da volta
f0=[f for f in F if volta[0] in f and volta[1] in f][0]; k=f0.index(volta[0]); dire=f0[(k+1)%len(f0)]==volta[1]
for a,b in zip(aneis,aneis[1:]):
    n=len(a)
    for i in range(n):
        j=(i+1)%n; F.append((a[j],a[i],b[i],b[j]) if dire else (a[i],a[j],b[j],b[i]))
V=np.array(Vl); W=np.array(Wl); lap('malha %d %d'%(len(V),len(F)))
# grossura da luva: cresce um pouco para fora
def normais(V,F):
    N=np.zeros_like(V)
    for f in F:
        n=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]); 
        for i in f: N[i]+=n
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
Vg=V+normais(V,F)*(.0012 if not couro else .0016)
R=PO['R']; rr=raios(V,W,G,J,.0016); o=dict(R=R,rr=rr,c=[-.030+R+.0142,0,-.021],a=[-.105,.952,-.287],cup=[0,0,.03,.07],pol=PO['pol'],gir=[-.55,0,0])
T,ang=posa(J,o); print('ANG',ang); P=pele(Vg,W,G,T)
c=np.array(o['c']); a=np.array(o['a']); a/=np.linalg.norm(a); av=MV@a; Rz=entre(av,np.array([0,0,1.])); M3=Rz@MV; leva=lambda X:(X-c)@M3.T; P=leva(P)
juntas={k:leva((T[k][0]@J[k]+T[k][1])[None])[0] for k in T if k in J}
# corrige o amassado das juntas
ob=malha('luva',Vg,F); ob.shape_key_add(name='b'); sk=ob.shape_key_add(name='p'); sk.value=1
for i,p in enumerate(P): sk.data[i].co=p
m=ob.modifiers.new('cs','CORRECTIVE_SMOOTH'); m.rest_source='ORCO'; m.factor=.5; m.iterations=6; m.smooth_type='LENGTH_WEIGHTED'
dg=bpy.context.evaluated_depsgraph_get(); e=ob.evaluated_get(dg).to_mesh(); P=np.array([v.co[:] for v in e.vertices]); bpy.data.objects.remove(ob); lap('pose')
# empurra para fora da empunhadura o que entrou nela (a palma achata no contato)
def fora(P,f=1.):
    q=P[:,:2]; d=np.linalg.norm(q,axis=1); k=(d<R+.0004)&(np.abs(P[:,2])<.09); q=q.copy(); q[k]*=((R+.0004)/np.maximum(d[k],1e-6))[:,None]; P=P.copy(); P[:,:2]=q; return P
P=fora(P)
# subdivisao linear: leva qualquer atributo por vertice para a malha fina
NIV=4 if ASSA else 3
def sub(X,n=NIV):
    ob=malha('t',X,F); m=ob.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=n; m.uv_smooth='NONE'; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); ev=ob.evaluated_get(dg); e=ev.to_mesh(); O=np.empty(len(e.vertices)*3); e.vertices.foreach_get('co',O); O=O.reshape(-1,3); fc=None
    if sub.f is None: L=np.empty(len(e.loops),int); e.loops.foreach_get('vertex_index',L); sub.f=L.reshape(-1,4)
    ev.to_mesh_clear(); bpy.data.objects.remove(ob); return O
sub.f=None; Hr=sub(Vg); H=fora(sub(P)); Fh=sub.f; lap('fina %d'%len(H))
pes=np.stack([W[:,[G.index(k) for k in nm(d)[1:]]].sum(1) for d in DED]+[W[:,[G.index(k) for k in POL[1:]]].sum(1)],1); q1=sub(pes[:,:3]); q2=sub(np.c_[pes[:,3:5],W[:,G.index('thumb-metacarpal')]]); pes=np.c_[q1,q2[:,:2]]; ptm=q2[:,2]
def nf(X):
    a=X[Fh[:,1]]-X[Fh[:,0]]; b=X[Fh[:,2]]-X[Fh[:,0]]; n=np.cross(a,b); N=np.zeros_like(X)
    for k in range(4): 
        for j in range(3): N[:,j]+=np.bincount(Fh[:,k],n[:,j],len(X))
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-15)
Nr=nf(Hr); N=nf(H); lap('normais')
# coordenadas de cada dedo na mao aberta: u ao longo, f em volta (0 = dorso)
X=np.array([1.,0,0]); DD=[]
for k,d in enumerate(DED+['pol']):
    n=nm(d) if d!='pol' else POL; p,i,x,t=[J[z] for z in (n[1:] if d!='pol' else [POL[1],POL[1],POL[2],POL[3]])]; L=np.linalg.norm(t-p)+.012; e=(t-p)/np.linalg.norm(t-p)
    if d=='pol': dv=np.cross(e,np.array([.2,-.3,.6])); dv=np.array([-.55,.25,.80]); 
    else: dv=-X
    dv=dv-(dv@e)*e; dv/=np.linalg.norm(dv); lt=np.cross(e,dv); q=Hr-p; u=q@e; q=q-np.outer(u,e); DD.append(dict(p=p,e=e,dv=dv,lt=lt,L=L,u=u,f=np.arctan2(q@lt,q@dv),r=np.linalg.norm(q,axis=1),ji=np.linalg.norm(i-p),jd=np.linalg.norm(x-p),jt=np.linalg.norm(t-p)))
rng=np.random.default_rng(7)
def ruido(P,esc,sem=0,oit=3):  # soma de senos em direcoes aleatorias: barato e continuo
    g=np.random.default_rng(100+sem); o=np.zeros(len(P)); a=1.; s=0
    for k in range(oit):
        for j in range(7): v=g.normal(size=3); v/=np.linalg.norm(v); o+=a*np.sin(P@v*(2*np.pi/esc)*(2**k)*g.uniform(.7,1.3)+g.uniform(0,6.28))/2.6
        s+=a; a*=.5
    return o/s
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
disp=np.zeros(len(H)); mPal=np.zeros(len(H)); mCor=np.zeros(len(H)); mCos=np.zeros(len(H))
z=Hr[:,2]; y=Hr[:,1]; x=Hr[:,0]
# ── lado de camurca: palma e a barriga dos dedos ──
base=sm(-.10,.12,Nr[:,0]); 
for k,D in enumerate(DD): w=sm(.45,.75,pes[:,k]); base=base*(1-w)+w*sm(1.22,1.34,np.abs(D['f']))
mPal=base*(1-sm(.052,.058,z))
# ── costuras: curvas na superficie da mao aberta ──
bv=BVHTree.FromPolygons([tuple(v) for v in Hr],[tuple(f) for f in Fh]); curvas=[]
def bate(o,d):
    h=bv.ray_cast(Vector(o),Vector(d)); return np.array(h[0]) if h[0] else None
fs=1.28
for k,D in enumerate(DD):
    pts=[]; u0=.016 if k<4 else .004
    for s,seq in [(1,np.linspace(u0,D['jt']-.001,46)),(-1,np.linspace(D['jt']-.001,u0,46))]:
        L=[bate(D['p']+D['e']*u,(D['dv']*math.cos(s*fs)+D['lt']*math.sin(s*fs))) for u in seq]
        if s==1:
            pts+=L
            for a in np.linspace(.15,2.99,13): v=(D['dv']*math.cos(fs)+D['lt']*math.sin(fs)); v2=(D['dv']*math.cos(-fs)+D['lt']*math.sin(-fs)); m1=(v+v2); m1/=np.linalg.norm(m1); l1=v-(v@m1)*m1; l1/=np.linalg.norm(l1); pts.append(bate(D['p']+D['e']*(D['jt']-.001),l1*math.cos(a)+D['e']*math.sin(a)+m1*.28))
        else: pts+=L
    curvas.append([p for p in pts if p is not None])
# borda da palma pelo lado do mindinho ate o pulso, e do indicador ao polegar
def beira(lista): 
    o=[]
    for q,d in lista:
        b=bate(q,d)
        if b is not None: o.append(b)
    return o
mi=J[nm('pinky')[1]]; pu=J['wrist']
curvas.append(beira([(mi*(1-t)+(pu+np.array([.002,-.010,-.002]))*t,(.10,-1,0)) for t in np.linspace(-.12,1.0,40)]))
if couro: # as tres nervuras do dorso das luvas de couro
    for d in ['index','middle','ring']:
        p=J[nm(d)[1]]; q=J[nm(d)[0]]; curvas.append(beira([(p*(1-t)+q*t+np.array([0,-.009,0]),(-1,0,0)) for t in np.linspace(.12,.80,34)]))
def costura(cv,larg,alt,passo,ponto=1.):
    global disp,mCos
    P=[cv[0]]; 
    for a,b in zip(cv,cv[1:]):
        n=max(1,int(np.linalg.norm(b-a)/.0005)); P+= [a+(b-a)*(i+1)/n for i in range(n)]
    P=np.array(P); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; lo,hi=P.min(0)-.004,P.max(0)+.004; idx=np.where(((Hr>lo)&(Hr<hi)).all(1))[0]; kd=KDTree(len(P)); 
    for i,p in enumerate(P): kd.insert(p,i)
    kd.balance(); r=np.array([kd.find(Hr[i])[1:] for i in idx]); d=r[:,1]; t=s[r[:,0].astype(int)]; fim=sm(0,.004,t)*sm(0,.004,s[-1]-t); h=np.exp(-(d/larg)**2)*fim
    pt=np.abs(np.sin(np.pi*t/passo))**.6; disp[idx]+=alt*h*(1-.35*ponto+.35*ponto*pt)-.30*alt*np.exp(-((d-larg*2.1)/(larg*.7))**2)*fim; mCos[idx]=np.maximum(mCos[idx],np.exp(-(d/(larg*.95))**4)*fim*(.55+.45*pt))
for i,cv in enumerate(curvas): costura(cv,.00085 if not couro else .0007,.0010 if not couro else .00075,.0021)
lap('costuras')
# ── dobras ──
dor=sm(.05,.45,-Nr[:,0])
for k,D in enumerate(DD):
    w=sm(.35,.7,pes[:,k]); u=D['u']; cf=np.cos(D['f'])
    for j,(uj,amp) in enumerate([(D['ji'],.00055),(D['jd'],.00042)] if k<4 else [(D['jd'],.0006)]):
        g=np.exp(-((u-uj)/.0085)**2); disp+=w*g*sm(.1,.8,cf)*(amp*np.cos((u-uj)*2*np.pi/.0044+1.1*np.sin(D['f']*2+k))*.32+amp*1.2); g2=np.exp(-((u-uj)/.007)**2); disp-=w*g2*sm(.2,.9,-cf)*.0011*np.abs(np.cos((u-uj)*np.pi/.0050+.3*np.sin(D['f']*2)))
    disp+=w*.00020*ruido(np.c_[u*.8+D['f']*D['r']*.6,D['f']*D['r']*.8-u*.3,np.full(len(u),k*.05)],.013,k,2)
# nos dos dedos
for d in DED: p=J[nm(d)[1]]; r=np.linalg.norm((Hr-p-np.array([-.014,0,0]))*np.array([.6,1,.9]),axis=1); disp+=.0013*np.exp(-(r/.0095)**2)*dor
# dorso: pano levemente enrugado na direcao do pulso; base do polegar puxa pregas
corpo=np.clip(sub(np.c_[W[:,[i for i,g in enumerate(G) if g=='wrist' or 'metacarpal' in g]].sum(1),W[:,0]*0,W[:,0]*0])[:,0],0,1)*(1-np.clip(pes[:,:4].max(1)*1.6,0,1)); q=np.c_[x*.6,y*1.0,z*.38]; dob=ruido(q,.021,31,3); disp+=corpo*dor*(1-sm(.045,.06,z))*(.00045*dob+.0005*np.maximum(0,dob)**2)
cm=J['thumb-metacarpal']; pr=J[nm('index')[1]]; m=cm*.35+pr*.65; r=np.linalg.norm((Hr-m)*np.array([.8,1,.7]),axis=1); disp+=np.exp(-(r/.017)**2)*.00060*ruido(np.c_[(y-m[1])*.35+(z-m[2])*.35,(y-m[1])*.9-(z-m[2])*.9,x*.5],.014,41,2)*(1-sm(.6,.9,pes.max(1)))
# ── pulso: elastico franzido, tira de fechar e o punho largo ──
th=np.arctan2(y-cen[1],-(x-cen[0]))
if not couro:
    el=sm(.0505,.053,z)*(1-sm(.0675,.071,z)); disp-=el*.0016; disp+=el*.00075*np.sin(th*30+np.sin(z*420)*.5)*(.6+.4*np.cos((z-.059)*np.pi/.017)); pun=sm(.070,.076,z); disp+=pun*(.0006*ruido(np.c_[th*.012,z*.35,th*0],.016,61,3)+.0005*np.sin(th*7+2)*sm(.08,.11,z))
    ti=sm(.0530,.0538,z)*(1-sm(.0692,.0700,z))*sm(-1.5,-1.44,th)*(1-sm(1.02,1.08,th)); disp=disp*(1-ti)+ti*(.0019+.00012*ruido(np.c_[y,z,x],.0025,71,2)); bt=np.minimum(np.minimum(z-.0536,.0694-z),np.minimum((th+1.44)*.028,(1.02-th)*.028)); disp-=ti*.0005*np.exp(-((bt-.0016)/.0005)**2); mCos=np.maximum(mCos,ti*np.exp(-((bt-.0016)/.0005)**2)*.8)
    vi=np.exp(-((z-.1095)/.0007)**2)*(Nr[:,2]<.9); disp-=.0006*vi; mCos=np.maximum(mCos,vi*(.4+.6*np.abs(np.sin(th*46)))); mTira=ti
    mCor=np.maximum(sm(.0745,.0752,z),0)*(1-ti)
    # faixa de cor no dorso: do pulso aos nos do medio e do anelar
    zz=z+.026; e1=.0205-.10*zz-1.9*zz**2; e2=-.0415+.16*zz+1.2*zz**2; topo=-.0205-.9*np.abs(y+.004)**1.55*4+.10*(y+.012)*-1; cp=corpo*dor; dq=np.minimum(np.minimum(e1-y,y-e2),z-topo); fa=sm(-.0003,.0003,dq)*(1-sm(.0465,.0475,z))*sm(.25,.6,dor)*corpo; mCor=np.maximum(mCor,fa*(1-mPal)); bd=np.exp(-(dq/.00075)**2)*(1-sm(.0465,.0475,z))*sm(.3,.7,dor)*corpo*(1-mPal); lg=np.where(z-topo<np.minimum(e1-y,y-e2),y,z); disp+=bd*.00075*(.55+.45*np.abs(np.sin(np.pi*lg/.0021))**.6); mCos=np.maximum(mCos,bd*(.5+.5*np.abs(np.sin(np.pi*lg/.0021)))); disp+=fa*(1-bd)*.00018
else:
    mTira=sm(.0595,.0605,z)*(1-sm(.0715,.0725,z))*sm(-.95,-.9,th)*(1-sm(.95,1.0,th)); disp=disp*(1-mTira)+mTira*.0017; vi=np.exp(-((z-.0845)/.0007)**2); disp-=.0005*vi; mCos=np.maximum(mCos,vi*(.4+.6*np.abs(np.sin(th*46)))); el=0*z
    r=np.linalg.norm(np.c_[z-.066,(th-.62)*.030],axis=1); disp+=.0016*sm(.0052,.0040,r); mCos=np.maximum(mCos,sm(.0052,.0044,r))
    # furinhos dos dedos e a abertura dos nos
    for k,D in enumerate(DD[:4]):
        w=sm(.6,.8,pes[:,k])*sm(.55,.75,np.cos(D['f'])); a_=(D['u']/.0042)%1-.5; b_=((D['f']*D['r'])/.0042)%1-.5; fu=np.exp(-((a_**2+b_**2)/.028))*sm(.012,.016,D['u'])*(1-sm(D['ji']-.006,D['ji']-.002,D['u'])); disp-=w*fu*.0007
    for d in DED: p=J[nm(d)[1]]; r=np.linalg.norm(np.c_[(Hr[:,1]-p[1])/.0062,(Hr[:,2]-p[2]-.003)/.0092],axis=1); ab=sm(1.08,.92,r)*sm(.5,.8,dor); disp-=ab*.0010; disp+=.0006*np.exp(-((r-1.12)/.10)**2)*sm(.5,.8,dor); mTira=np.maximum(mTira,0); mCor=np.maximum(mCor,ab)
# ── trama ──
if not couro:
    # malha de tecido nas costas: canelado fino na direcao de cada dedo; camurca na palma
    tr=.000055*(np.sin(y*2*np.pi/.00105)*.7+np.sin(z*2*np.pi/.00115+np.sin(y*2*np.pi/.0021))*.5); disp+=(1-mPal)*(1-mTira)*tr; disp+=mPal*.00009*ruido(Hr,.0022,81,3)
    # silicone na palma: riscos inclinados em relevo nos dedos e na almofada
    rs=np.sin((y*.8+z*1.0)*2*np.pi/.0046); disp+=mPal*sm(.25,.6,rs)*.00028*(1-sm(.036,.044,z))
else: disp+=.00013*ruido(Hr,.0035,91,3)+.00006*ruido(Hr,.0012,92,2)
Hf=H+N*disp[:,None]; q=np.linalg.norm(Hf[:,:2],axis=1); k=(q<R+.0002)&(np.abs(Hf[:,2])<.08); Hf[k,:2]*=((R+.0002)/np.maximum(q[k],1e-6))[:,None]; lap('relevo')
np.savez(SAI+'_dados.npz',P=P,Vg=Vg,V=V,W=W,juntas=np.array([juntas[k] for k in sorted(juntas)]),nomes=np.array(sorted(juntas)))
json.dump({k:[round(float(t),5) for t in v] for k,v in juntas.items()},open(SAI+'_juntas.json','w'))
# malha fina no blender com as mascaras como cor de vertice
def rapida(nome,V,F4):
    m=bpy.data.meshes.new(nome); m.vertices.add(len(V)); m.vertices.foreach_set('co',V.ravel()); m.loops.add(F4.size); m.loops.foreach_set('vertex_index',F4.ravel()); m.polygons.add(len(F4)); m.polygons.foreach_set('loop_start',np.arange(0,F4.size,4)); m.update(calc_edges=True); m.polygons.foreach_set('use_smooth',np.ones(len(F4),bool)); m.update(); o=bpy.data.objects.new(nome,m); bpy.context.scene.collection.objects.link(o); return o
alta=rapida('alta',Hf,Fh); ca=alta.data.color_attributes.new('mas','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',np.c_[np.clip(mPal,0,1),np.clip(mCor,0,1),np.clip(mCos,0,1),np.ones(len(H))].ravel()); ct=alta.data.color_attributes.new('tir','FLOAT_COLOR','POINT'); ct.data.foreach_set('color',np.c_[np.clip(mTira,0,1),np.clip(mTira,0,1),np.clip(mTira,0,1),np.ones(len(H))].ravel()); lap('alta')
def visual(cb,cp,cc,cs,ct_):
    m=bpy.data.materials.new('v'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; at=nt.nodes.new('ShaderNodeVertexColor'); at.layer_name='mas'; se=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(at.outputs[0],se.inputs[0]); t2=nt.nodes.new('ShaderNodeVertexColor'); t2.layer_name='tir'; ult=None; val=(*cb,1)
    for fac,cor in [(se.outputs[1],cc),(se.outputs[0],cp),(t2.outputs[0],ct_),(se.outputs[2],cs)]:
        mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; nt.links.new(fac,mx.inputs[0]); mx.inputs[7].default_value=(*cor,1)
        if ult: nt.links.new(ult,mx.inputs[6])
        else: mx.inputs[6].default_value=val
        ult=mx.outputs[2]
    nt.links.new(ult,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.85; b.inputs['Sheen Weight'].default_value=.25; return m
if not ASSA:
    alta.data.materials.append(visual((.055,.056,.060),(.030,.030,.032),(.55,.02,.02),(.60,.60,.58),(.02,.02,.022)) if not couro else visual((.16,.075,.030),(.14,.065,.028),(.42,.23,.15),(.10,.045,.018),(.13,.058,.024)))
    bpy.ops.mesh.primitive_cylinder_add(radius=R,depth=.24,vertices=48); cy=bpy.context.object; cy.data.materials.append(mat('g',(.012,.012,.013),.45)); [setattr(p,'use_smooth',len(p.vertices)<5) for p in cy.data.polygons]
    sc,co,cam=cena(640,640,16)
    for i,(d,u,es) in enumerate([((-1,-.12,.22),(0,0,1),.21),((-.55,-.30,.85),(0,0,1),.21),((-.1,1,.25),(0,0,1),.24),((.75,.6,.35),(0,0,1),.21)]): foto(sc,co,cam,(-.015,.018,-.005),d,SAI+'_%d.png'%i,es,u)
    lap('fotos')
if ASSA:
    TAM=1024; ALVO=int(os.environ.get('TRIS','4600'))
    ob=malha('baixa',fora(P),F); bpy.context.view_layer.objects.active=ob; ob.select_set(True); [k.select_set(k==ob) for k in bpy.data.objects]
    m=ob.modifiers.new('s','SUBSURF'); m.levels=1; bpy.ops.object.modifier_apply(modifier='s'); m=ob.modifiers.new('w','SHRINKWRAP'); m.target=alta; m.wrap_method='NEAREST_SURFACEPOINT'; bpy.ops.object.modifier_apply(modifier='w')
    m=ob.modifiers.new('t','TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t'); n0=len(ob.data.polygons); m=ob.modifiers.new('d','DECIMATE'); m.ratio=ALVO/n0; bpy.ops.object.modifier_apply(modifier='d'); print('baixa',n0,'->',len(ob.data.polygons),len(ob.data.vertices))
    for p in ob.data.polygons: p.use_smooth=True
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(72),island_margin=.0,area_weight=.2); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=.006); bpy.ops.object.mode_set(mode='OBJECT'); lap('uv')
    bpy.ops.mesh.primitive_cylinder_add(radius=R,depth=.26,vertices=48); cy=bpy.context.object
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.world=bpy.data.worlds.new('w')
    ma=bpy.data.materials.new('b'); ma.use_nodes=True; nt=ma.node_tree; ob.data.materials.clear(); ob.data.materials.append(ma); no=nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active=no; no.select=True
    mh=bpy.data.materials.new('h'); mh.use_nodes=True; nh=mh.node_tree; nh.nodes.clear(); ou=nh.nodes.new('ShaderNodeOutputMaterial'); em=nh.nodes.new('ShaderNodeEmission'); vc=nh.nodes.new('ShaderNodeVertexColor'); vc.layer_name='mas'; nh.links.new(vc.outputs[0],em.inputs[0]); nh.links.new(em.outputs[0],ou.inputs[0]); alta.data.materials.append(mh)
    def assa(tipo,arq,tam,am,**k):
        im=bpy.data.images.new(arq,tam,tam,alpha=False,float_buffer=False); im.colorspace_settings.name='Non-Color'; no.image=im; sc.cycles.samples=am; sc.cycles.use_denoising=False; [q.select_set(False) for q in bpy.data.objects]; alta.select_set(True); ob.select_set(True); bpy.context.view_layer.objects.active=ob
        bpy.ops.object.bake(type=tipo,use_selected_to_active=True,cage_extrusion=.0022,max_ray_distance=.007,margin=10,**k); im.filepath_raw=SAI+'_'+arq+'.png'; im.file_format='PNG'; im.save(); lap('assado '+arq)
    cy.hide_render=True; assa('NORMAL','n',TAM,2,normal_space='OBJECT'); assa('EMIT','m',TAM,2)
    vc.layer_name='tir'; assa('EMIT','t',TAM,2); cy.hide_render=False; w=sc.world; w.light_settings.distance=.055; assa('AO','a',512,48)
    # exporta: vertice por canto unico (posicao + uv)
    me=ob.data; me.calc_loop_triangles(); uv=me.uv_layers.active.data; k={}; Pv=[]; Uv=[]; I=[]; Nv=[]
    for t in me.loop_triangles:
        for l in t.loops:
            v=me.loops[l].vertex_index; q=(v,round(uv[l].uv[0],5),round(uv[l].uv[1],5))
            if q not in k: k[q]=len(k); Pv.append(me.vertices[v].co[:]); Uv.append(q[1:]); Nv.append(me.vertices[v].normal[:])
            I.append(k[q])
    np.savez(SAI+'_malha.npz',p=np.array(Pv),u=np.array(Uv),n=np.array(Nv),i=np.array(I)); print('vertices',len(Pv),'tris',len(I)//3); lap('fim')
