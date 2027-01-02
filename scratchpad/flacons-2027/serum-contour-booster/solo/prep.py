import sys,os;sys.path.insert(0,'..');import cv2,numpy as np;import outils as o
from scipy.ndimage import gaussian_filter1d
G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
b,_,I=o.charge('')
def encre(I):   # l'encre noire reste neutre (la netteté la brunissait)
    l=I.mean(2);k=1-o.ss(85,135,l);k*=1-o.ss(28,50,I.max(2)-I.min(2));g=l[...,None]*np.array([1.03,1.,.97],np.float32);return I*(1-k[...,None])+g*k[...,None]
# étiquette : bord de la goutte lissé à l'échelle 2 (pas d'IA, elle déforme les lettres)
sh=I.shape[:2];yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);X=(xx+.5)/2;Y=(yy+.5)/2
I,_=o.etiquette(I,np.ones(sh,np.float32),X,Y,pr=[(438,540,470,716),(440,925,470,988),(92,930,102,975),(225.5,965,329.5,981)],ref=(816,828),pleins=[[(276.8,541),(277.3,541),(277.8,546),(279.2,553.7),(281,565),(273,565),(274.5,553.7),(276.2,546)],[(222,960),(332,960),(329.5,973),(315,976.5),(300,978.5),(277,979.5),(254,978.5),(240,976.5),(226,973)]],geo=(271,187,537.5,3,992,6,101,456),gamme=False)
I=encre(I);bf=cv2.bilateralFilter(I.clip(0,255).astype(np.uint8),11,14,5).astype(np.float32);k=(1-o.ss(440,447,Y))[...,None];I=I*(1-k)+bf*k
E=cv2.resize(I,(sh[1]*2,sh[0]*2),interpolation=cv2.INTER_CUBIC);HH,WW=E.shape[:2]
y,x=np.mgrid[0:HH,0:WW].astype(np.float32);x=(x+.5)/4;y=(y+.5)/4;AX=271.
# contours : le flacon est symétrique, on garde le bord gauche bien visible
def rr(x0,y0,x1,y1,r):dx=np.maximum(np.maximum(x0+r-x,x-(x1-r)),0);dy=np.maximum(np.maximum(y0+r-y,y-(y1-r)),0);return np.clip((r-np.hypot(dx,dy))*2.5+.5,0,1)
from scipy.interpolate import splprep,splev
q=np.array([(299,350),(299,320),(299,285),(298,240),(294,200),(285,162),(275,132),(270,110),(272.5,93),(286,83.5),(312,80.5),(352,81.5),(420,87.5),(500,97.5),(558,109.5),(594,124),(613,142),(620,166),(622,200),(622.5,260),(622.5,320),(622.5,350)],np.float32)/1.7
tk,_=splprep(q.T,s=1.2);q=np.array(splev(np.linspace(0,1,600),tk)).T;bulb=cv2.fillPoly(np.zeros((HH,WW),np.uint8),[np.round((q*4)*16).astype(np.int32)],255,cv2.LINE_AA,4).astype(np.float32)/255
x_=np.arange(120,420);ys_=range(215,440,6);dd=np.abs(b-b[5,5]).max(2)
lc=[(yy,np.where(dd[yy,120:200]>4)[0][0]+120) for yy in ys_];pl=np.polyfit(*zip(*lc),1);print('capot gauche',np.polyval(pl,197),np.polyval(pl,448))
gl=np.polyval(pl,y)+.5;gr=2*AX-gl;v_=np.maximum(np.maximum(gl+3-x,x-(gr-3)),0);w_=np.maximum(196.5+3-y,0);col=np.clip((3-np.hypot(v_,w_))*2.5+.5,0,1)*np.clip((448+2.5*np.sqrt(np.clip(1-((x-AX)/139)**2,0,1))-y)*2.5+.5,0,1);u=np.abs(x-AX)
bas=1086+26.5*np.clip(1-(u/187)**2,0,1)**.17;corps=rr(84,452,458,1200,11)*np.clip((bas-y)*2+.5,0,1)
A=np.maximum(np.maximum(bulb,col),corps)
# zones de verre : tout le corps sauf l'étiquette et le col
tt=(x-98)/360;eh=539+10*tt-14*tt*tt;eb=993.6+21.7*tt-25.8*tt*tt;et=np.clip((y-eh)*2,0,1)*np.clip((eb-y)*2,0,1)*np.clip((x-98)*2,0,1)
rc=rr(98,540,520,994,9);et=et*np.where(x<120,rc,1);V=corps*(1-et)*(1-col)
np.savez_compressed('fl.npz',E=E.clip(0,255).astype(np.uint8),A=(A*255).astype(np.uint8),V=(V*255).astype(np.uint8),fond=b[5,5])
v=E*A[...,None]+np.array([60,60,210])*(1-A[...,None]);v2=v*(1-.6*V[...,None])+np.array([230,120,60])*.6*V[...,None];cv2.imwrite('/tmp/m.jpg',cv2.resize(np.hstack([v,v2]),None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA));cv2.imwrite('/tmp/m2.jpg',np.vstack([v[2980:3780,560:1900],v[3900:4640,260:1600]]))

cv2.imwrite('/tmp/m3.png',E.clip(0,255).astype(np.uint8)[2140:4000,360:1880])
