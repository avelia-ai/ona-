import sys;sys.path.insert(0,'.');from outils import *
b=cv2.imread('duo/b.png').astype(np.float32);B=G(b,.8);lu=B.mean(2);c=(B[...,2]-B[...,0])/np.maximum(lu,30)*200
m=np.clip(c/75,0,1);ink=(b.max(2)<165)
def run(v,k,lo,hi):
    best=(0,0)
    for p in range(lo+9,hi-9):
        if k[p-9:p+9].any():continue
        d=v[p+2:p+9].mean()-v[p-9:p-2].mean()
        if d>best[0]:best=(d,p)
    d,p=best
    if d<.5:return None
    s=v[p-9:p+9];return p-9+(1-s).sum()   # position sous-pixel
up=[(run(m[y],ink[y],163,575),y+.5) for y in range(185,868,3)];up=[p for p in up if p[0]]
lo=[(x+.5,1420+run(1-m[1420:1620,x],ink[1420:1620,x],0,200)) for x in range(165,572,3) if run(1-m[1420:1620,x],ink[1420:1620,x],0,200)]
from scipy.interpolate import LSQUnivariateSpline as S
def fit(t,v,n):
    t=np.array(t);v=np.array(v);ok=np.ones(len(t),bool)
    for _ in range(6):
        kn=np.quantile(t[ok],np.linspace(0,1,n+2)[1:-1]);f=S(t[ok],v[ok],kn,k=3);r=np.abs(f(t)-v);ok=r<max(1.,2.5*np.median(r[ok]))
    print(len(t),ok.sum(),r[ok].max());return f,t[ok]
f,t=fit([p[1] for p in up],[p[0] for p in up],4);g,u=fit([p[0] for p in lo],[p[1] for p in lo],3)
print([(round(float(f(y)),1),y) for y in range(180,876,15)]);print(t.min(),t.max(),np.diff(t).max());print([(x,round(float(g(x)),1)) for x in range(160,576,12)]);print(u.min(),u.max(),np.diff(u).max())
