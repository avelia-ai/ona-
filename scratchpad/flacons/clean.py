import cv2,numpy as np
b=cv2.imread('hd.png').astype(np.float32);K=3.043
y0,y1=int(664*K),int(1322*K);x0,x1=int(100*K),b.shape[1]
A=b[y0-24:y0].mean(0);B=b[y1:y1+24].mean(0)
# colonnes lissées, sans toucher aux bords du flacon
def sm(r):
    s=cv2.GaussianBlur(r[None],(0,0),14)[0];o=r.copy();i,j=int(135*K),int(585*K);o[i:j]=s[i:j];return o
A,B=sm(A),sm(B);t=np.linspace(0,1,y1-y0)[:,None,None];t=t*t*(3-2*t)
c=b.copy();c[y0:y1,x0:x1]=(A[None]*(1-t)+B[None]*t)[:,x0:x1]
n=np.random.default_rng(1).normal(0,.7,c[y0:y1,:,:1].shape);c[y0:y1]+=n
cv2.imwrite('clean.png',c.clip(0,255))
g=cv2.GaussianBlur(c,(0,0),1.2);m=((g[...,2]-g[...,1])>26).astype(np.uint8);m[:int(560*K)]=0;m[int(1395*K):]=0
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8));n,l,s,_=cv2.connectedComponentsWithStats(m);m=(l==1+s[1:,4].argmax()).astype(np.uint8)
ys,xs=np.where(m);print(xs.min(),xs.max(),ys.min(),ys.max());cv2.imwrite('mask.png',(cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6)*255))
