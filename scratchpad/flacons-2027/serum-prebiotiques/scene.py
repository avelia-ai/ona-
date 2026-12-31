import cv2,numpy as np
from PIL import Image
from scipy import ndimage as nd
rng=np.random.default_rng(5);G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(5,3,1)],np.float32)**2.2
W,H=2400,3000;N,OX,OY=1840,290,560
R=np.array(Image.open('/home/claude/nv/formule4k-serum-gelee-prebiotiques-4096.webp').convert('RGBA')).astype(np.float32)/255
a=R[...,3:];p=np.dstack([R[...,2::-1]*a,a]);p=cv2.resize(p,(N,N),interpolation=cv2.INTER_AREA)
# silhouette pleine, pour l'ombre et la lumière qui traverse la gelée
s=nd.binary_fill_holes(nd.binary_closing(p[...,3]>.10,iterations=6));l,k=nd.label(s);sz=nd.sum(s,l,range(1,k+1));s=(l==1+np.argmax(sz)).astype(np.float32);print('part',s.mean(),'alpha median',np.median(p[...,3][s>0]))
s=nd.binary_opening(s>0,structure=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61))>0)
cs,_=cv2.findContours(s.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);P=max(cs,key=len)[:,0].astype(np.float32);P=nd.gaussian_filter1d(P,26,axis=0,mode='wrap')
s=np.zeros((N,N),np.float32);cv2.fillPoly(s,[np.round(P*16).astype(np.int32)],1.,cv2.LINE_AA,4);s=np.clip((G(s,3)-.6)*3+.5,0,1)
# voile gris de la photo allégé dans les zones limpides (reflets et bulles intacts)
al=p[...,3];f=1-.45*(1-ss(.24,.42,al));p=p*(f*s)[...,None]
M=np.array([[1,0,OX],[0,1,OY]],np.float32);wa=lambda i:cv2.warpAffine(i,M,(W,H),flags=cv2.INTER_LINEAR,borderValue=0)
A=wa(s);T=wa(p)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
m1,m2=hx('#d9c8f5'),hx('#ab8fdc');d=np.sqrt(((xx-W*.40)/(W*.85))**2+((yy-H*.36)/(H*.66))**2);t=ss(.05,1.2,d)[...,None];im=m1*(1-t)+m2*t
q=np.zeros((H,W),np.float32)
for x0,w in((-200,640),(620,760)): cv2.fillPoly(q,[np.array([(x0+1500,-50),(x0+w+1500,-50),(x0+w-300,H+50),(x0-300,H+50)],np.int32)],1.)
q=G(q,60)*(1-ss(.55,.95,yy/H));im=im+(1-im)*(q*.20)[...,None]
OC=np.array([.72,1.10,.98],np.float32);sh=lambda dx,dy,s_:G(cv2.warpAffine(A,np.array([[1,0,dx],[0,1,dy]],np.float32),(W,H)),s_)
o=np.clip(.34*sh(32,54,42)+.26*sh(12,20,12),0,.8)*(1-.72*A)
im=im*(1-o[...,None]*OC)
# caustique : la gelée claire concentre la lumière du côté opposé
ca=np.clip(sh(-26,-40,40)*0+A*(1-sh(-46,-70,60)),0,1);im=im+(1-im)*(.30*ca)[...,None]
g=np.clip(im,0,1)**(1/2.2);g=g*(1-T[...,3:])+T[...,:3]
vg=1-.06*ss(.6,1.2,np.hypot((xx-W/2)/(W*.62),(yy-H/2)/(H*.62)));g=np.clip(g*vg[...,None],0,1)+rng.normal(0,.004,(H,W,1));cv2.imwrite('fond.png',(np.clip(g,0,1)*255+.5).astype(np.uint8))
