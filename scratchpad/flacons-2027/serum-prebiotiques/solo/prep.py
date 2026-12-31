import cv2,numpy as np
from scipy.ndimage import gaussian_filter1d
G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
b=cv2.imread('b.png').astype(np.float32);E=cv2.imread('b4.png').astype(np.float32);HH,WW=E.shape[:2];L=cv2.resize(b,(WW,HH),interpolation=cv2.INTER_LANCZOS4)
y,x=np.mgrid[0:HH,0:WW].astype(np.float32);x=(x+.5)/4;y=(y+.5)/4;AX=271.
# petits textes : l'encre est reprise de la photo d'origine (l'agrandissement la déforme)
sat=(L[...,0]+L[...,2])/2-L[...,1];nn=((sat>14)&(L[...,1]>188)).astype(np.uint8);nn=cv2.erode(nn,np.ones((9,9))).astype(np.float32);w=G(nn,24)+1e-4;BGL=np.stack([G(L[...,k]*nn,24)/w for k in range(3)],2)
def texte(x0,y0,x1,y1,g=1.9,seuil=.50,ink=(46,34,40)):
    s=(slice(int(y0*4),int(y1*4)),slice(int(x0*4),int(x1*4)));lu=L[s][...,1];BG=BGL[s];d=np.clip((BG[...,1]-lu)/(BG[...,1]-38),0,1.1)
    pk=np.clip(G(cv2.dilate(d,np.ones((25,25))),12),.40,1);t=np.clip((d/pk-seuil)*g+.5,0,1)*np.clip((d-.10)*12,0,1);e=BG*(1-t[...,None])+np.array(ink,np.float32)*t[...,None]
    m=np.zeros(lu.shape,np.float32);m[8:-8,8:-8]=1;m=(G(m,2.5)*(L[s].min(2)<244*1.)*1)[...,None];m=G(cv2.erode((sat[s]>3).astype(np.float32)+(d>.3),np.ones((3,3))).clip(0,1),1.5)[...,None]*m;E[s]=E[s]*(1-m)+e*m
def net(x0,y0,x1,y1):
    s=(slice(int(y0*4),int(y1*4)),slice(int(x0*4),int(x1*4)));r=L[s];r=np.clip(r+(r-G(r,3))*.9,0,255);m=np.zeros(r.shape[:2],np.float32);m[6:-6,6:]=1;m=G(m,2)[...,None];E[s]=E[s]*(1-m)+r*m
texte(150,742,404,836);texte(150,858,391,881.5);texte(150,877.5,362,898);texte(150,896,300,917);texte(150,915,280,938);net(97,551,151,565.5);net(444,922,459,986)
# contours : le flacon est symétrique, on garde le bord gauche bien visible
bd=np.abs(b-b[5,5]).max(2);yy=np.arange(46,253);l=np.array([np.where(bd[k]>5)[0][0] for k in yy],np.float32);l=gaussian_filter1d(np.maximum(l,np.interp(yy,[46,236,253],[0,0,190])),6)
lf=np.interp(y[:,0],yy,l+.7);cap=np.clip((x-lf[:,None])*2.5+.5,0,1)*np.clip((2*AX-lf[:,None]-x)*2.5+.5,0,1)
yt=np.where(bd[:60,250:292].max(1)>4)[0][0];print('haut',yt)
u=np.abs(x-AX);top=yt+(1-np.sqrt(np.clip(1-(u/60.4)**2,0,1)))*51;bulb=np.where(y<yt+51,np.clip((y-top)*1.6+.5,0,1)*(u<60.4),cap)*(y<254)
def rr(x0,y0,x1,y1,r):dx=np.maximum(np.maximum(x0+r-x,x-(x1-r)),0);dy=np.maximum(np.maximum(y0+r-y,y-(y1-r)),0);return np.clip((r-np.hypot(dx,dy))*2.5+.5,0,1)
col=rr(142.4,252.6,399.6,460,3)*(y<451)
bas=1086+26.5*np.clip(1-(u/187)**2,0,1)**.17;corps=rr(84,452,458,1200,11)*np.clip((bas-y)*2+.5,0,1)
A=np.maximum(np.maximum(bulb,col),corps)
# zones de verre : tout le corps sauf l'étiquette et le col
tt=(x-98)/360;eh=539+10*tt-14*tt*tt;eb=993.6+21.7*tt-25.8*tt*tt;et=np.clip((y-eh)*2,0,1)*np.clip((eb-y)*2,0,1)*np.clip((x-98)*2,0,1)
rc=rr(98,540,520,994,9);et=et*np.where(x<120,rc,1);V=corps*(1-et)*np.clip((y-451)*1.5,0,1)
np.savez_compressed('fl.npz',E=E.clip(0,255).astype(np.uint8),A=(A*255).astype(np.uint8),V=(V*255).astype(np.uint8),fond=b[5,5])
v=E*A[...,None]+np.array([60,60,210])*(1-A[...,None]);v2=v*(1-.6*V[...,None])+np.array([230,120,60])*.6*V[...,None];cv2.imwrite('/tmp/m.jpg',cv2.resize(np.hstack([v,v2]),None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA));cv2.imwrite('/tmp/m2.jpg',np.vstack([v[2980:3780,560:1900],v[3900:4640,260:1600]]))
