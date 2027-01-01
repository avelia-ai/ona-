import os,sys;os.chdir('/home/claude/photo');sys.path.insert(0,'.')
import scene_gammes as s
m1,m2,so,sc,oc=s.GAMMES['bleu'];h=s.hx
# reflets sales du culot de verre adoucis
import numpy as np,cv2
H,W=s.A.shape;y0=int(.945*H);b=s.E[y0:].copy()
for _ in range(2): b=cv2.bilateralFilter(b,25,.5,18)
g=cv2.morphologyEx(b,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)));g=cv2.GaussianBlur(g,(0,0),6)
w=(s.ss(0,40,np.arange(H-y0))[:,None]*np.ones(W))[...,None]*.55;s.E[y0:]=s.E[y0:]*(1-w)+g*w
# bas du flacon : arrondi régulier
a=s.A;cols=np.where(a[int(.9*H)]>.5)[0];xs=np.arange(cols[0]+10,cols[-1]-9);e=np.array([np.where(a[:,x]>.5)[0][-1] for x in xs]);u=(xs-xs.mean())/(xs[-1]-xs[0])*2
c=abs(u)<.84;p=np.polyfit(u[c],e[c],4);k=1-s.ss(.80,.88,abs(u));n=np.polyval(p,u)*k+e*(1-k);n=cv2.GaussianBlur(n[None].astype(np.float32),(0,0),12)[0]
yy=np.arange(H)[:,None];z0=int(e.min()-60);a[z0:,xs]=np.clip((n[None]-yy[z0:])/3+.5,0,1)
for i,x in enumerate(xs):
    if n[i]>e[i]-6: s.E[int(e[i])-6:,x]=s.E[int(e[i])-7,x]
s.rendu(2400,3000,2080,1742,2690,h(m1),h(m2),h(so),h(sc),'bienfaits/fond.png',True,oc)
