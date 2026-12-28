import json,sys
from PIL import Image,ImageDraw,ImageFont
d=json.load(open(sys.argv[1])); x0,y0,x1,y1=d['cx']; W=d['W']; H=int(W*(y1-y0)/(x1-x0)); 
if H>1400: W=int(W*1400/H); H=1400
im=Image.new('RGB',(W,H),'white'); g=ImageDraw.Draw(im); e=W/(x1-x0); T=lambda p:((p[0]-x0)*e,(y1-p[1])*e)
f=ImageFont.load_default(15)
import math
ps=next(p for p in (20,50,100,200,500,1000) if (x1-x0)/p<18)
for k in range(math.ceil(x0/ps),int(x1//ps)+1):
    x,_=T((k*ps,0)); g.line((x,0,x,H),fill='#eef2f6'); g.text((x+2,H-18),str(k*ps),fill='#8090a0',font=f)
for k in range(math.ceil(y0/ps),int(y1//ps)+1):
    _,y=T((0,k*ps)); g.line((0,y,W,y),fill='#eef2f6'); g.text((2,y-16),str(k*ps),fill='#8090a0',font=f)
for c in d['C']:
    l=[T(p) for p in c['l']]
    if c.get('fecha'): l.append(l[0])
    if len(l)>1: g.line(l,fill=c['cor'],width=c.get('w',2))
    if c.get('s'):
        n=len(c['l'])
        for k in range(0,n,max(1,int(c['s']/4))):
            x,y=T(c['l'][k]); g.ellipse((x-3,y-3,x+3,y+3),fill=c['cor']); g.text((x+5,y-7),str(k*4),fill='black',font=f)
if d['cx']: g.text((8,8),'%d m de largura'%(x1-x0),fill='black',font=f)
im.save(sys.argv[2])
