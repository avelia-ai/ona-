import cv2,numpy as np
from PIL import Image
from scipy import ndimage as nd
rng=np.random.default_rng(5);G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(5,3,1)],np.float32)**2.2
W,H=2400,3000;N=2230;OX,OY=40,745-int(.138*2230)
R=np.array(Image.open('/home/claude/nv/formule4k-creme-anti-age-peptides-4096.webp').convert('RGBA'));al=R[...,3]
q=(al>250)&(R[...,:3].min(2)>120);l,k=nd.label(q);sz=nd.sum(q,l,range(1,k+1));q=nd.binary_fill_holes(l==1+np.argmax(sz));q=nd.binary_opening(q,iterations=3)
print('part',q.mean())
cs,_=cv2.findContours(q.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);P=max(cs,key=len)[:,0].astype(np.float32);P=nd.gaussian_filter1d(P,11,axis=0,mode='wrap')
sm=np.zeros(q.shape,np.float32);cv2.fillPoly(sm,[np.round(P*16).astype(np.int32)],1.,cv2.LINE_AA,4);sm=np.clip((G(sm,4)-.62)*3.2+.5,0,1)
# couleurs du bord : prises juste à l'intérieur, pas de liseré
C=R[...,2::-1].astype(np.float32);inn=nd.binary_erosion(q,iterations=9);_,ix=nd.distance_transform_edt(~inn,return_indices=True);C2=C[ix[0],ix[1]];w=G(inn.astype(np.float32),3)[...,None];C=C*w+C2*(1-w)
S=cv2.resize(C,(N,N),interpolation=cv2.INTER_AREA);sm=cv2.resize(sm,(N,N),interpolation=cv2.INTER_AREA)
M=np.array([[1,0,OX],[0,1,OY]],np.float32);wa=lambda i:cv2.warpAffine(i,M,(W,H),flags=cv2.INTER_LINEAR,borderValue=0)
A=np.clip(wa(sm),0,1);O=(np.clip(wa(S),0,255)/255)**2.2
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
m1,m2=hx('#c3dbf8'),hx('#7fadE3'.lower());d=np.sqrt(((xx-W*.40)/(W*.85))**2+((yy-H*.36)/(H*.66))**2);t=ss(.05,1.2,d)[...,None];im=m1*(1-t)+m2*t
q=np.zeros((H,W),np.float32)
for x0,w in((-200,640),(620,760)): cv2.fillPoly(q,[np.array([(x0+1500,-50),(x0+w+1500,-50),(x0+w-300,H+50),(x0-300,H+50)],np.int32)],1.)
q=G(q,60)*(1-ss(.55,.95,yy/H));im=im+(1-im)*(q*.20)[...,None]
OC=np.array([.80,.97,1.06],np.float32);sh=lambda dx,dy,s:G(cv2.warpAffine(A,np.array([[1,0,dx],[0,1,dy]],np.float32),(W,H)),s)
im=im*(1-np.clip(.42*sh(38,62,46)+.40*sh(13,22,13)+.08*sh(3,6,5),0,.8)[...,None]*OC)
im=im*(1-A[...,None])+O*A[...,None]
vg=1-.08*ss(.6,1.2,np.hypot((xx-W/2)/(W*.62),(yy-H/2)/(H*.62)));im=np.clip(im*vg[...,None],0,1)**(1/2.2)+rng.normal(0,.004,(H,W,1));cv2.imwrite('fond.png',(np.clip(im,0,1)*255+.5).astype(np.uint8))
