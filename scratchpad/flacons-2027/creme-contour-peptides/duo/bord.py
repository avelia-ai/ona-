"""relève le bord d'une goutte ENTIÈRE (pointe en haut, débordant sur le côté de l'étui), ajuste des courbes lisses"""
import sys;sys.path.insert(0,'.');from outils import *
from scipy.interpolate import LSQUnivariateSpline as S
b=cv2.imread('duo/b.png').astype(np.float32);B=G(b,.8);lu=B.mean(2);c=(B[...,0]-B[...,2])/np.maximum(lu,30)*200
ink=cv2.dilate((b.max(2)<170).astype(np.uint8),np.ones((3,3)))>0;ink[:,:149]=cv2.dilate((b.max(2)<135).astype(np.uint8),np.ones((3,3)))[:,:149]>0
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
fit(*coll(range(156,545,2),lambda y:run(c[y],ink[y],150,int(np.interp(y,[150,200,300,545],[379,372,345,250])))),4,'gauche (x,y)',150,556,12)
fit(*coll(range(156,512,2),lambda y:run(c[y],ink[y],int(np.interp(y,[150,200,300,512],[375,380,400,500])),600,-1)),4,'droite (x,y)',150,522,12)
fit(*coll(range(154,460,3),lambda x:run(c[:,x],ink[:,x],930,1052,-1)),3,'bas (y,x)',150,464,12)
fit(*coll(range(450,598,3),lambda x:run(c[:,x],ink[:,x],930,1040,-1)),1,'bas droit (y,x)',440,602,12)
fit(*coll(range(555,975,3),lambda y:run(c[y],ink[y],95,147,1,5)),3,'cote (x,y)',540,1000,15)
