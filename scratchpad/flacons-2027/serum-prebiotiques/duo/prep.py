import cv2,numpy as np
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE)
S=cv2.imread('src.jpg').astype(np.float32);b=S[720:2020,480:1500];sr=cv2.imread('b4.png')
I=cv2.resize(sr,(2040,2600),interpolation=cv2.INTER_AREA).astype(np.float32);L=cv2.resize(b,(2040,2600),interpolation=cv2.INTER_LANCZOS4);L=np.clip(L+(L-G(L,2.2))*.75,0,255)
poly=lambda p,s=2:cv2.fillPoly(np.zeros((2600,2040),np.uint8),[np.round(np.array(p)*s*16).astype(np.int32)],255,cv2.LINE_AA,4).astype(np.float32)/255
def rect(m,x0,y0,x1,y1):m[y0*2:y1*2,x0*2:x1*2]=1
# petits textes : repris de la photo d'origine, que l'agrandissement déforme
t=np.zeros((2600,2040),np.float32);rect(t,690,902,936,1062);rect(t,632,664,694,700);rect(t,966,664,992,836);rect(t,632,1034,648,1080);rect(t,972,1022,992,1080);rect(t,22,90,124,1186);rect(t,462,1112,530,1196);rect(t,218,1138,436,1172);t=G(t,4)[...,None];I=I*(1-t)+L*t
# 1 · bord de la grande goutte de l'étui : dents d'escalier lissées
face=poly([(130,112),(545,100),(539,1202),(130,1236)]);y0,y1,x0,x1=200,2480,256,1092;J=I[y0:y1,x0:x1].copy();f=face[y0:y1,x0:x1]
c=(J[...,0]+J[...,2])/2-J[...,1];lu=J.mean(2);ink=((lu<164)&(c<40)).astype(np.uint8);ink=cv2.dilate(ink,np.ones((9,9)));ink[(2350-y0):(2420-y0),(490-x0):(840-x0)]=1
m=np.clip((c-4)/(27-4),0,1);m8=cv2.inpaint((cv2.resize(m,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)*255).astype(np.uint8),cv2.resize(ink,None,fx=.5,fy=.5,interpolation=cv2.INTER_NEAREST),7,cv2.INPAINT_TELEA);mi=cv2.resize(m8,(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
mf=np.where(ink>0,mi,m);ms=ss(.44,.56,G(mf,8.5))
def champ(w):w=w.astype(np.float32);d=G(w,30)+1e-4;return np.stack([G(J[...,k]*w,30)/d for k in range(3)],2)
B=champ((mf>.93)&(ink==0));Wh=champ((mf<.05)&(ink==0)&(lu>195));bd=ss(.02,.12,G(mf,8.5))*(1-ss(.88,.98,G(mf,8.5)))
base=Wh*(1-mf[...,None])+B*mf[...,None];tr=np.where(cv2.dilate(ink,np.ones((3,3)))>0,np.clip(lu/np.maximum(base.mean(2),1),0,1),1)
N=(Wh*(1-ms[...,None])+B*ms[...,None])*tr[...,None];f[(2318-y0):(2425-y0),(480-x0):(850-x0)]=0;f[:,(1070-x0):]=0;w=(bd*G(f,3))[...,None];w[:60]*=np.linspace(0,1,60)[:,None,None];w[-90:]*=np.linspace(1,0,90)[:,None,None]
col=np.clip((1-tr)*1.0,0,1)[...,None];N=N*(1-col*.0);I[y0:y1,x0:x1]=J*(1-w)+N*w
# flacon : contours géométriques calés sur la photo
yy,xx=np.mgrid[0:2600,0:2040].astype(np.float32);X=(xx+.5)/2;Y=(yy+.5)/2;AX=809.6;C=lambda v,k=2.:np.clip(v*k+.5,0,1);el=lambda x,c,r:np.sqrt(np.clip(1-((x-c)/r)**2,0,1))
d=np.abs(b-G(b,40)).max(2)
kg=[182,186,192,200,212,228,250,300,340,370,390,404];wd=[0,17,30.5,42,52.5,58.6,60.2,60.6,62.5,65.5,69.5,71]
u=np.abs(X-808.8);w=np.interp(Y[:,0],kg,wd);bulbe=np.where(Y<250,C(Y-(182+68*(1-np.clip(1-(u/60.3)**2.15,0,1)**.5)),1.6)*(u<60.3),C(w[:,None]-u))*(Y<408)
col=C(X-687.6)*C(931.8-X)*C(Y-(402-14*el(X,AX,122)))*C(580+15.5*el(X,AX,122)-Y)
gx=np.interp(Y,[605,1160],[631.8,636.4]);dx=np.interp(Y,[605,1160],[986.6,988.6]);ax=(gx+dx)/2;hw=(dx-gx)/2
corps=C(X-gx)*C(dx-X)*C(Y-(606-59*el(X,809.4,177.6)))*C(1168+54.5*el(X,812.5,176.6)**.82-Y)
fl=np.maximum(np.maximum(bulbe,col),corps)
# verre : tout le corps sauf l'étiquette et le capuchon
eh=657+32*el(X,811,181);eb=1083.5+33.5*el(X,811,181);eti=C(Y-eh)*C(eb-Y);V=corps*(1-eti)*(1-col)*(1-bulbe)
# culot : l'image d'origine y est cassée (noirs, dents), on garde ses formes mais adoucies
gz=ss(-1,4,Y-eb)*(X>628)*(X<994);bs=1168+54.5*el(X,812.5,176.6)**.82;x0,x1,n=1256,1988,340
sx=np.arange(x0,x1);Eb=eb[0,x0:x1];Bs=bs[0,x0:x1];t=np.linspace(0,1,n)[:,None]
my=((Eb+t*(Bs-Eb))*2-.5).astype(np.float32);mx=np.repeat(sx[None].astype(np.float32),n,0);D=cv2.remap(np.clip(I,0,255).astype(np.uint8),mx,my,cv2.INTER_LINEAR);D=cv2.medianBlur(D,9).astype(np.float32)
l=D.mean(2,keepdims=True)/255;cor=np.array([168,174,180],np.float32);k=(1-ss(.25,.72,l))*.9;D=D*(1-k)+cor*k
D0=cv2.GaussianBlur(D,(0,0),70,sigmaY=3.2,borderType=cv2.BORDER_REFLECT);D1=cv2.GaussianBlur(D,(0,0),16,sigmaY=3.5,borderType=cv2.BORDER_REFLECT);bdv=np.minimum(sx-1270,1980-sx)/60.;w=np.clip(1-bdv,0,1)[None,:,None]**1.5;D=D0*(1-w)+D1*w
B=I.copy();yy2=((Y[:,x0:x1]-Eb)/np.maximum(Bs-Eb,1)*(n-1)).astype(np.float32);B[:,x0:x1]=cv2.remap(D,(xx[:,x0:x1]-x0).astype(np.float32),yy2,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);I=I*(1-gz[...,None])+B*gz[...,None]
hz_=V*(Y<720);bf=cv2.bilateralFilter(I.astype(np.uint8),9,30,4).astype(np.float32);I=I*(1-hz_[...,None])+bf*hz_[...,None]
et=poly([(22.5,40.5),(24.5,39),(434,24.2),(437,24.6),(543.8,74),(545,76),(538.6,1224.5),(536,1228),(127,1258.2),(125,1257.8),(24.5,1177),(23,1175)])
np.savez_compressed('duo.npz',I=I.clip(0,255).astype(np.uint8),fl=(fl*255).astype(np.uint8),et=(et*255).astype(np.uint8),V=(V*255).astype(np.uint8))
A=np.maximum(fl,et)[...,None];v=I*A+np.array([60,70,200])*(1-A);cv2.imwrite('/tmp/z1.jpg',v.astype(np.uint8)[:, :]);cv2.imwrite('/tmp/z2.jpg',np.hstack([v[340:1440,1220:2040],v[1500:2600,1220:2040]]).astype(np.uint8))
