import cv2,numpy as np
from scipy.ndimage import gaussian_filter1d
G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
b=cv2.imread('b.png').astype(np.float32);E=cv2.imread('b4.png').astype(np.float32);HH,WW=E.shape[:2];L=cv2.resize(b,(WW,HH),interpolation=cv2.INTER_LANCZOS4)
y,x=np.mgrid[0:HH,0:WW].astype(np.float32);x=(x+.5)/4;y=(y+.5)/4;AX=271.
# petits textes : l'encre est reprise de la photo d'origine (l'agrandissement la déforme)
sat=L[...,0]-L[...,2];nn=((sat>48)&(L[...,1]>184)).astype(np.uint8);nn=cv2.erode(nn,np.ones((9,9))).astype(np.float32);w=G(nn,24)+1e-4;BGL=np.stack([G(L[...,k]*nn,24)/w for k in range(3)],2)
def texte(x0,y0,x1,y1,g=1.9,seuil=.50,ink=(48,40,36)):
    s=(slice(int(y0*4),int(y1*4)),slice(int(x0*4),int(x1*4)));lu=L[s][...,1];BG=BGL[s];d=np.clip((BG[...,1]-lu)/(BG[...,1]-38),0,1.1)
    pk=np.clip(G(cv2.dilate(d,np.ones((25,25))),12),.40,1);t=np.clip((d/pk-seuil)*g+.5,0,1)*np.clip((d-.10)*12,0,1);e=BG*(1-t[...,None])+np.array(ink,np.float32)*t[...,None]
    m=np.zeros(lu.shape,np.float32);m[8:-8,8:-8]=1;m=(G(m,2.5)*(L[s].min(2)<244*1.)*1)[...,None];m=G(cv2.erode((sat[s]>14).astype(np.float32)+(d>.3),np.ones((3,3))).clip(0,1),1.5)[...,None]*m;E[s]=E[s]*(1-m)+e*m
def net(x0,y0,x1,y1):
    s=(slice(int(y0*4),int(y1*4)),slice(int(x0*4),int(x1*4)));r=L[s];r=np.clip(r+(r-G(r,3))*.9,0,255);m=np.zeros(r.shape[:2],np.float32);m[6:-6,6:]=1;m=G(m,2)[...,None];E[s]=E[s]*(1-m)+r*m
texte(158,752,394,812);texte(154,826,318,948);net(95,554,150,568);E[int(3688):3944,1768:1836]=G(L[3688:3944,1768:1836],1.2)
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
