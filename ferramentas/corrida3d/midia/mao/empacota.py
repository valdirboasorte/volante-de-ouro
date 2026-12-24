# npz do Blender -> .bin do jogo: [nv, nt] uint16, posicoes int16 (1/200000 m), uv uint16, indices uint16
import sys,numpy as np,json
E,SAI=sys.argv[1:3]; d=np.load(E+'_malha.npz'); p,u,i=d['p'],d['u'],d['i']; p=p-np.array([.125 if 'manga' in E else 0,0,0]); assert abs(p).max()<.163 and len(p)<65536
b=np.array([len(p),len(i)//3],'<u2').tobytes()+np.round(p*2e5).astype('<i2').tobytes()+np.round(np.clip(u,0,1)*65535).astype('<u2').tobytes()+i.astype('<u2').tobytes(); open(SAI+'.bin','wb').write(b); print(SAI.split('/')[-1],len(p),len(i)//3,len(b)//1024,'KB')
