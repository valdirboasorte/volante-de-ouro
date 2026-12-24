# manga do macacao: simula o pano apertado ao longo do braco (dobras de verdade) e assa num tubo leve
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from base import *
SAI=sys.argv[-1]; t0=time.time(); lap=lambda s:print('T %5.1f %s'%(time.time()-t0,s),flush=True); limpa(); L=.25; NA,NL=88,150; COMP=1.17
def tubo(na,nl,x0,x1,raio,nome):
    V=[];F=[]
    for i in range(nl+1):
        t=i/nl; r=raio(t)
        for k in range(na): a=k/na*2*math.pi; V.append((x0+(x1-x0)*t,math.cos(a)*r[0],math.sin(a)*r[1]))
    for i in range(nl):
        for k in range(na): k2=(k+1)%na; F.append((i*na+k,i*na+k2,(i+1)*na+k2,(i+1)*na+k))
    return malha(nome,V,F)
mis=lambda a,b,t:a+(b-a)*t
RM=lambda t:(mis(.0560,.0405,t**.85),mis(.0580,.0440,t**.85))
RB=lambda t:(mis(.0440,.0300,t**.9),mis(.0460,.0340,t**.9))
rng=np.random.default_rng(int(os.environ.get('SEM','5'))); NA,NL=360,640
x=np.linspace(0,1,NL+1)[:,None]*np.ones((1,NA)); th=np.ones((NL+1,1))*np.linspace(0,2*np.pi,NA,endpoint=False)[None]; ang=lambda a:np.arctan2(np.sin(a),np.cos(a)); X_=x*L
# dobras: cristas que correm em volta do braco, mais juntas no cotovelo e no pulso, com vale fundo do lado
H=np.zeros_like(x); lista=[]
def crista(xk,tk,dt,s,w,A):
    global H
    da=ang(th-tk); cur=xk+s*da+.006*np.sin(da*1.3+tk*3); t=(X_-cur)/w; jan=np.clip(1-(da/dt)**2,0,1)**1.3; wv=1+.35*np.sin(da*2.1+xk*90); t=t/wv; h=A*jan*(np.exp(-t*t)-.42*np.exp(-((t-1.45)/.62)**2)-.20*np.exp(-((t+1.7)/.8)**2)); H=H+h
for k in range(9): crista(rng.uniform(.006,.082),rng.uniform(-3.14,3.14),rng.uniform(1.0,2.1),rng.choice([-1,1])*rng.uniform(.006,.022),rng.uniform(.0075,.0115),rng.uniform(.0030,.0050))
for k in range(9): crista(rng.uniform(.186,.246),rng.uniform(-3.14,3.14),rng.uniform(1.0,2.2),rng.choice([-1,1])*rng.uniform(.002,.013),rng.uniform(.0052,.0080),rng.uniform(.0022,.0038))
for k in range(8): crista(rng.uniform(.085,.185),rng.uniform(-3.14,3.14),rng.uniform(.8,1.6),rng.choice([-1,1])*rng.uniform(.014,.040),rng.uniform(.0090,.0150),rng.uniform(.0016,.0032))
H=np.where(H>0,.0058*np.tanh(H/.0058),.0036*np.tanh(H/.0036))
mp=.0014*np.sin(th*2+X_*21+1)*np.sin(X_*26+.6)+.0007*np.sin(th*5+X_*70)*np.sin(X_*63+th)+.00025*np.sin(th*11+X_*190+2*np.sin(X_*50))
bar=1-np.exp(-((1-x)/.030)**2); R0=mis(.0535,.0385,x**.85)+H*(.25+.75*bar)+mp*bar-.0045*np.exp(-((1-x)/.035)**2)+.0035*np.exp(-((x-.90)/.05)**2); P=np.stack([X_,np.cos(th)*R0,np.sin(th)*R0*1.07],-1).reshape(-1,3)
FF=[(i*NA+k,i*NA+(k+1)%NA,(i+1)*NA+(k+1)%NA,(i+1)*NA+k) for i in range(NL) for k in range(NA)]; alta=malha('alta',P,FF); braco=tubo(8,2,-.01,.0,lambda t:(.001,.001),'braco'); sc=bpy.context.scene; lap('dobras')
for p in alta.data.polygons: p.use_smooth=True
# trama e costura de baixo
co=np.empty(len(alta.data.vertices)*3); alta.data.vertices.foreach_get('co',co); co=co.reshape(-1,3); r=np.linalg.norm(co[:,1:],axis=1); th=np.arctan2(co[:,2],co[:,1]); d=-.0012*np.exp(-((th+1.25)*r/.0011)**2)+.0010*np.exp(-((np.abs((th+1.25)*r)-.0042)/.0022)**2); co[:,1:]*=(1+d/r)[:,None]; alta.data.vertices.foreach_set('co',co.ravel()); alta.data.update(); print('alta',len(co),'raio',r.min().round(4),r.max().round(4)); lap('alta')
# tubo leve seguindo a forma media
na,nl=26,30; b=tubo(na,nl,.0008,L-.0008,lambda t:(mis(.0535,.0385,t**.85),mis(.0535,.0385,t**.85)*1.07),'baixa'); mo=b.modifiers.new('w','SHRINKWRAP'); mo.target=alta; mo.wrap_method='PROJECT'; mo.use_negative_direction=True; mo.use_positive_direction=True; mo.wrap_mode='ON_SURFACE'; bpy.context.view_layer.objects.active=b; b.select_set(True); bpy.ops.object.modifier_apply(modifier='w')
V=np.array([v.co[:] for v in b.data.vertices]); uv=b.data.uv_layers.new(name='u')
for p in b.data.polygons:
    p.use_smooth=True; i,k=divmod(p.index,na)
    for j,l in enumerate(p.loop_indices): kk=k+(1 if j in (1,2) else 0); ii=i+(1 if j in (2,3) else 0); uv.data[l].uv=(.012+.976*ii/nl,.004+.992*kk/na)
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.world=bpy.data.worlds.new('w'); sc.world.light_settings.distance=.03; ma=bpy.data.materials.new('b'); ma.use_nodes=True; nt=ma.node_tree; b.data.materials.append(ma); no=nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active=no; braco.hide_render=True
def assa(tipo,arq,w,h,am,**kw):
    im=bpy.data.images.new(arq,w,h,alpha=False); im.colorspace_settings.name='Non-Color'; no.image=im; sc.cycles.samples=am; sc.cycles.use_denoising=False; [q.select_set(False) for q in bpy.data.objects]; alta.select_set(True); b.select_set(True); bpy.context.view_layer.objects.active=b; bpy.ops.object.bake(type=tipo,use_selected_to_active=True,cage_extrusion=.010,max_ray_distance=.03,margin=4,**kw); im.filepath_raw=SAI+'_'+arq+'.png'; im.file_format='PNG'; im.save(); lap(arq)
assa('NORMAL','n',1024,1024,2,normal_space='OBJECT'); assa('AO','a',512,512,40)
me=b.data; me.calc_loop_triangles(); k={};Pv=[];Uv=[];I=[]
for t in me.loop_triangles:
    for l in t.loops:
        v=me.loops[l].vertex_index; q=(v,round(uv.data[l].uv[0],5),round(uv.data[l].uv[1],5))
        if q not in k: k[q]=len(k); Pv.append(me.vertices[v].co[:]); Uv.append(q[1:])
        I.append(k[q])
np.savez(SAI+'_malha.npz',p=np.array(Pv),u=np.array(Uv),i=np.array(I)); print('manga',len(Pv),len(I)//3)
alta.data.materials.append(mat('p',(.55,.03,.03),.9)); b.hide_render=True; s2,c2,cam=cena(900,420,14)
for i,(d,u) in enumerate([((.0,.35,1),(0,1,0)),((.0,1,.25),(0,0,1))]): foto(s2,c2,cam,(L/2,0,0),d,SAI+'_f%d.png'%i,.29,u)
lap('fim')
