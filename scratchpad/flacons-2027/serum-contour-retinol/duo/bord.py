"""relève le bord d'une goutte ENTIÈRE (pointe en haut, débordant sur le côté de l'étui), ajuste des courbes lisses"""
import sys;sys.path.insert(0,'.');from outils import *
from scipy.interpolate import LSQUnivariateSpline as S
b=cv2.imread('duo/b.png').astype(np.float32);B=G(b,.8);lu=B.mean(2);c=(B[...,2]-B[...,0])/np.maximum(lu,30)*200
ink=cv2.dilate((b.max(2)<170).astype(np.uint8),np.ones((3,3)))>0;ink[:,:143]=cv2.dilate((b.max(2)<135).astype(np.uint8),np.ones((3,3)))[:,:143]>0
def run(v,k,lo,hi,s=1,n=7):   # s=1 : blanc puis bleu ; -1 : bleu puis blanc
    best=(0,0);hb=np.percentile(v[lo:hi],85);lb=np.percentile(v[lo:hi],8);v=np.clip((v-lb-3)/max(hb-lb-6,20),0,1)
    if s<0:v=1-v
    for p in range(lo+n,hi-n):
        if k[p-n:p+n].any():continue
        d=v[p+2:p+n].mean()-v[p-n:p-2].mean()
        if d>best[0]:best=(d,p)
    d,p=best
    if d<.6:return None
    return p-n+(1-v[p-n:p+n]).sum()
def fit(t,v,n,nom,lo,hi,pas):
    t=np.array(t);v=np.array(v);ok=np.ones(len(t),bool)
    for _ in range(8):
        kn=np.quantile(t[ok],np.linspace(0,1,n+2)[1:-1]);f=S(t[ok],v[ok],kn,k=3);r=np.abs(f(t)-v);ok=r<max(1.,2.5*np.median(r[ok]))
    print(nom,len(t),ok.sum(),'ecart',round(r[ok].max(),2),'de',t[ok].min(),'a',t[ok].max(),'trou',np.diff(t[ok]).max());print([(round(float(f(q)),1),q) for q in np.arange(lo,hi,pas)])
def coll(rg,g):
    o=[(y+.5,g(y)) for y in rg];return [list(q) for q in zip(*[(a,r) for a,r in o if r])]
fit(*coll(range(136,500,2),lambda y:run(c[y],ink[y],145,int(np.interp(y,[130,180,280,500],[352,345,318,235])))),4,'gauche (x,y)',130,512,12)
fit(*coll(range(136,466,2),lambda y:run(c[y],ink[y],int(np.interp(y,[130,180,280,470],[348,353,370,460])),543,-1)),4,'droite (x,y)',130,476,12)
fit(*coll(range(148,430,3),lambda x:run(c[:,x],ink[:,x],950,1058,-1)),3,'bas (y,x)',145,440,12)
fit(*coll(range(430,542,3),lambda x:run(c[:,x],ink[:,x],950,1040,-1)),1,'bas droit (y,x)',430,548,12)
fit(*coll(range(510,990,3),lambda y:run(c[y],ink[y],84,141,1,5)),3,'cote (x,y)',500,1005,15)
b=cv2.imread('solo/b.png').astype(float)
for y in range(486,540,4):
  r=b[y,196:240];k=r[:,2]-r[:,0];ba=np.median(np.r_[k[:5],k[-5:]]);w=np.clip((k-ba)/82,0,1);print(y,round(w.sum(),1),round((w*np.arange(196,240)).sum()/max(w.sum(),.1)+.5,1),int(k.max()))
