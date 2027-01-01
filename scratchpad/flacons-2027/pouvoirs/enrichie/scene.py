import cv2,numpy as np
from scipy import ndimage as nd
rng=np.random.default_rng(5);G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(5,3,1)],np.float32)**2.2
W,H=2400,3000;K=1.70;OX,OY=(W/2-645*K,705-218*K)
S=cv2.imread('s4.png');n=round(1254*K);S=cv2.resize(S,(n,n),interpolation=cv2.INTER_AREA).astype(np.float32)
# silhouette : la matière est rose saturée, l'ombre extérieure plus pâle ; trous (reflets) rebouchés
c=S[...,2]-S[...,:2].mean(2);m=nd.binary_fill_holes(G(c,1.5)>34);m=nd.binary_opening(m,iterations=9);l,k=nd.label(m);sz=nd.sum(m,l,range(1,k+1));m=np.isin(l,[i+1 for i,v in enumerate(sz) if v>30000]);print(k,sorted(sz)[-4:])
m=m.astype(np.float32);sm=np.zeros_like(m)
for i in range(1,k+1):
    q=(l==i)
    if q.sum()<30000: continue
    cs,_=cv2.findContours(q.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);P=max(cs,key=len)[:,0].astype(np.float32);P=nd.gaussian_filter1d(P,17,axis=0,mode='wrap')
    cv2.fillPoly(sm,[np.round(P*16).astype(np.int32)],1.,cv2.LINE_AA,4)
sm=np.clip((G(sm,3.2)-.5)*3+.0,0,1);sm=G(sm,.7)
M=np.array([[1,0,OX],[0,1,OY]],np.float32);wa=lambda i:cv2.warpAffine(i,M,(W,H),flags=cv2.INTER_CUBIC,borderValue=0)
A=np.clip(wa(sm),0,1);O=np.clip(wa(S),0,255)/255;O=O**2.2
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
m1,m2=hx('#d3e6fc'),hx('#8ebaea');d=np.sqrt(((xx-W*.40)/(W*.85))**2+((yy-H*.36)/(H*.66))**2);t=ss(.05,1.2,d)[...,None];im=m1*(1-t)+m2*t
# lumière de fenêtre, très douce
q=np.zeros((H,W),np.float32)
for x0,w in((-200,640),(620,760)): cv2.fillPoly(q,[np.array([(x0+1500,-50),(x0+w+1500,-50),(x0+w-300,H+50),(x0-300,H+50)],np.int32)],1.)
q=G(q,60)*(1-ss(.55,.95,yy/H));im=im+(1-im)*(q*.20)[...,None]
# ombre : la lumière vient du haut à gauche ; le gel laisse passer un halo rosé
OC=np.array([.66,.96,1.14],np.float32);sh=lambda dx,dy,s:G(cv2.warpAffine(A,np.array([[1,0,dx],[0,1,dy]],np.float32),(W,H)),s)
im=im*(1-np.clip(.40*sh(34,58,44)+.34*sh(12,20,12),0,.8)[...,None]*OC)
hal=np.clip(sh(30,48,20)*(1-.0*A)-sh(8,12,10)*.55,0,1);im=im*(1-(hal*.42)[...,None])+hx('#ffb3a6')*(hal*.42)[...,None]
# matière : couleur de la photo gardée ; les blancs du bord prennent un peu le bleu du décor
wh=ss(.55,.92,O.min(2));Ob=O*(1-(.16*wh)[...,None]*(1-m1/m1.max()))
im=im*(1-A[...,None])+Ob*A[...,None]
vg=1-.08*ss(.6,1.2,np.hypot((xx-W/2)/(W*.62),(yy-H/2)/(H*.62)));im=np.clip(im*vg[...,None],0,1)**(1/2.2)+rng.normal(0,.004,(H,W,1));cv2.imwrite('fond.png',(np.clip(im,0,1)*255+.5).astype(np.uint8))
