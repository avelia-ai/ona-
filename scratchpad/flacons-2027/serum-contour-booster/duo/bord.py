"""relève le bord de la goutte bleue de l'étui là où aucun texte ne le touche (à lancer depuis le dossier du soin)"""
import sys;sys.path.insert(0,'.');from outils import *
b=cv2.imread('duo/b.png').astype(np.float32);B=G(b,.8);lu=B.mean(2);c=(B[...,0]-B[...,2])/np.maximum(lu,30)*200
m=np.clip((c-4)/(np.percentile(c[940:960,200:500],50)-4),0,1);ink=cv2.dilate((b.max(2)<150).astype(np.uint8),np.ones((3,3)))>0
def run(v,k,lo,hi):
    best=(0,0)
    for p in range(lo+9,hi-9):
        if k[p-9:p+9].any():continue
        d=v[p+2:p+9].mean()-v[p-9:p-2].mean()
        if d>best[0]:best=(d,p)
    d,p=best
    if d<.5:return None
    s=v[p-9:p+9];return p-9+(1-s).sum()
up=[(run(m[y],ink[y],133,543),y+.5) for y in range(170,1010,3)];up=[p for p in up if p[0]]
lo=[(x+.5,1060+r) for x in range(176,538,3) for r in [run(1-m[1060:1206,x],ink[1060:1206,x],0,146)] if r]
from scipy.interpolate import LSQUnivariateSpline as S
def fit(t,v,n):
    t=np.array(t);v=np.array(v);ok=np.ones(len(t),bool)
    for _ in range(6):
        kn=np.quantile(t[ok],np.linspace(0,1,n+2)[1:-1]);f=S(t[ok],v[ok],kn,k=3);r=np.abs(f(t)-v);ok=r<max(1.,2.5*np.median(r[ok]))
    print(len(t),ok.sum(),r[ok].max());return f,t[ok]
f,t=fit([p[1] for p in up],[p[0] for p in up],4);g,u=fit([p[0] for p in lo],[p[1] for p in lo],3)
print([(round(float(f(y)),1),y) for y in range(140,1016,15)]);print(t.min(),t.max(),np.diff(t).max());print([(x,round(float(g(x)),1)) for x in range(176,546,12)]);print(u.min(),u.max(),np.diff(u).max())
