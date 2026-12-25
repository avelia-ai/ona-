"""Géométrie animée des 4 films « La formule » : clair (gel limpide), creme (virgule de crème), patch (hydrogel), brume (rosée)."""
import numpy as np, sys
sys.path.insert(0,'/home/claude/v7');import liq
from scipy.ndimage import distance_transform_edt, gaussian_filter
FPS,N,G,ext,xs=liq.FPS,liq.N,liq.G,liq.ext,liq.xs
X,Z=np.meshgrid(xs,xs);X=X.astype(np.float32);Z=Z.astype(np.float32);DX=2*ext/(G-1);T0=liq.T0
def sdf(M,s=2.2):return gaussian_filter((distance_transform_edt(~M)-distance_transform_edt(M))*DX,s).astype(np.float32)
# ── patchs : deux croissants
def cres(cx,cz,fl,ro):
    # patch pour les yeux : large côté nez, effilé vers la tempe
    x=(X-cx)*fl/.84;z=(Z-cz)/.84;c_,s_=np.cos(ro),np.sin(ro);x,z=x*c_-z*s_,x*s_+z*c_;m=np.zeros(X.shape,bool)
    for u in np.linspace(0,1,120):
        w=np.pi*(.93-.86*u);r=.335*np.sin(np.pi*(.20+.62*u))**.9*(1-.36*u);m|=np.hypot(x-.62*np.cos(w)*-1,z+.46*np.sin(w)-.24)<r
    return m
MP=cres(-.64,.34,-1,.20)|cres(.64,-.16,1,.20)
# ── crème : virgule épaisse, rainurée dans le sens du geste
U=np.linspace(0,1,90);an=np.pi*(1.18-1.55*U);Rr=.62+.34*U;CX=.02+Rr*np.cos(an)*1.02;CZ=-.16+Rr*np.sin(an)*.80
RA=.47*np.sin(np.pi*np.clip(.30+.70*U,0,1))**.75*(1-.10*U)+.012
d=np.full(X.shape,9,np.float32);uu=np.zeros_like(X);ss=np.zeros_like(X);best=np.full(X.shape,9,np.float32)
tx=np.gradient(CX);tz=np.gradient(CZ);tl=np.hypot(tx,tz);tx/=tl;tz/=tl
for i in range(90):
    q=np.hypot(X-CX[i],Z-CZ[i])/RA[i];k=q<best;best[k]=q[k];uu[k]=U[i];ss[k]=((X-CX[i])*-tz[i]+(Z-CZ[i])*tx[i])[k]/RA[i]
MC=best<1;R_=np.interp(uu,U,RA)
uu=gaussian_filter(uu,1.5);ss=gaussian_filter(ss,1.2)
prof=np.sqrt(np.clip(1-best**2,0,1))
rid=.5+.5*np.cos(ss*13+np.sin(uu*9)*1.1+uu*5);rid=rid**1.6
HC=(R_*.50*prof*(.80+.20*rid)+.05*np.clip(ss,0,1)*prof*R_/.4).astype(np.float32);HC=gaussian_filter(HC,1.1)
HX,HZ=CX[22],CZ[22]
def waves(mask,c0,F0=34,visc=1.15,c=.92,T2=liq.T2,F2=9):
    s=sdf(mask);h=np.zeros((G,G));v=h.copy();sub=26;dt=1/(FPS*sub);r2=(X-c0[0])**2+(Z-c0[1])**2;In=(s<-.02).astype(float);ed=np.clip(-s/.12,0,1);o=[]
    for lp in range(2):
        for f in range(N):
            t=f/FPS
            for k in range(sub):
                tt=t+k*dt;F=0
                if 0<=tt-T0<.09:F=-F0*np.exp(-r2/.012)*np.sin(np.pi*(tt-T0)/.09)
                if 0<=tt-T2<.10:F=-F2*np.exp(-r2/.006)*np.sin(np.pi*(tt-T2)/.10)
                lap=lambda q:(np.roll(q,1,0)+np.roll(q,-1,0)+np.roll(q,1,1)+np.roll(q,-1,1)-4*q)/DX**2
                v+=dt*(c*c*lap(h)+.0042*lap(v)+F-visc*v-1.2*h);h+=dt*v;h*=In;v*=In
            if lp:o.append((h*ed).astype(np.float32))
    return s,np.array(o)
Y0,Y1,H=-.06,2.1,170;ys=np.linspace(Y0,Y1,H).astype(np.float32);smin=liq.smin
def mc(D):
    from skimage.measure import marching_cubes
    D=np.pad(gaussian_filter(D,.7),1,constant_values=.2);v,fa,_,_=marching_cubes(D,0);dy=(Y1-Y0)/(H-1)
    return np.stack([(v[:,2]-1)*DX-ext,(v[:,1]-1)*DX-ext,(v[:,0]-1)*dy+Y0],1),fa
def field(d2,dome,S,extra=None):
    D=np.empty((H,G,G),np.float32)
    for j,y in enumerate(ys):
        p=np.where(d2<0,(y-dome)*.8,np.hypot(np.maximum(d2,0),max(y,0))+.004)
        if y<0:p=np.maximum(p,-(y+.004))
        if extra:p=extra(p,y)
        for(x0,y0,z0,r,st,kk)in S:
            if abs(y-y0)>r*st+.25:continue
            p=smin(p,np.sqrt((X-x0)**2+(Z-z0)**2+((y-y0)/st)**2)-r,kk)
        D[j]=p
    return D
class Patch:
    C0=(-.61,.14)
    def __init__(s):s.sd,s.W=waves(MP,s.C0,F0=26,visc=1.7,c=.80,F2=0)
    def mesh(s,f):
        t=f/FPS;a=t-T0;d2=s.sd;dome=.135*np.sqrt(np.clip(1-np.clip(1+d2/.11,0,1)**2,0,1))+s.W[f]*1.15;S=[]
        if a<.05:y=.15+4.9*max(0,-a)**2;S.append((s.C0[0],y,s.C0[1],.115,1.12,.05))
        if 0<=a<.9:
            hh=.36*np.sin(np.pi*min(1,a/.55))*(a<.55)
            for k in range(7):S.append((s.C0[0],.08+hh*k/6,s.C0[1],max(.01,.085*(1-.45*k/6)*min(1,hh*6)),1.1,.07)) if hh>.01 else 0
        return mc(field(d2,dome,S))
class Creme:
    C0=(HX,HZ)
    def __init__(s):s.sd=sdf(MC,1.4)
    def mesh(s,f):
        t=f/FPS;a=t-T0;r=np.hypot(X-HX,Z-HZ);b=0;S=[];top=float(HC[np.argmin(abs(xs-HZ)),np.argmin(abs(xs-HX))])
        if a<.12:
            y=top+.20+3.9*max(0,-a)**2-.10*max(0,a)/.12;q=max(0,min(1,a/.12))
            for k in range(8):S.append((HX+.012*np.sin(k*.9),y++.10*k*(1-.2*q),HZ,.225*(1-k/8)**.72+.012,.98,.06))
        if a>0:                       # le pic de crème s'affaisse, tremble, puis fond dans la matière
            e=min(1,a/.10);sg=.20+.20*(1-np.exp(-a*1.0));A=.66*np.exp(-max(0,a-.1)*1.05)*(1+.22*np.exp(-a*3.2)*np.cos(a*21));fade=np.clip((N/FPS-.12-t)/.6,0,1)
            tw=np.arctan2(Z-HZ,X-HX);b=e*A*fade*(np.exp(-(r/sg)**1.35)*(1+.16*np.exp(-a*1.1)*np.cos(3*tw+r*17)*np.clip(r/.09,0,1)))
            b=b+e*fade*.030*np.exp(-a*1.9)*np.sin(r*24-a*15)*np.exp(-r*2.6)
        dome=HC+b*np.clip(-s.sd/.06,0,1)
        return mc(field(s.sd,dome,S))
class Clair:
    def __init__(s):
        try:s.W=np.load('/home/claude/v7/waves.npy')
        except Exception:s.W=liq.waves()
    def mesh(s,f):return liq.mesh(f,s.W)
# ── brume : pluie très fine, puis perles de rosée
class Brume:
    def __init__(s):
        g=np.random.default_rng(11);P=[];tr=0
        while len(P)<640 and tr<60000:
            tr+=1;r=.014+.135*g.random()**3.4;a=2*np.pi*g.random();q=1.28*np.sqrt(g.random());x,z=q*np.cos(a),q*np.sin(a)*.96
            if all((x-p[0])**2+(z-p[1])**2>(r+p[2]+.008)**2 for p in P):P.append((x,z,r,g.random()))
        s.P=np.array(P);s.F=np.stack([g.normal(0,.55,900),g.normal(0,.50,900),g.random(900),.006+.010*g.random(900)**2],1)
        th=np.linspace(0,np.pi/2,11);ph=np.linspace(0,2*np.pi,28,endpoint=False);T,Q=np.meshgrid(th,ph,indexing='ij')
        s.cap=np.stack([np.cos(T)*np.cos(Q),np.cos(T)*np.sin(Q),np.sin(T)],-1).reshape(-1,3);n=28
        s.cf=np.array([[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n] for i in range(10) for j in range(n)]+[[i*n+j,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(10) for j in range(n)])
        th=np.linspace(-np.pi/2,np.pi/2,8);ph=np.linspace(0,2*np.pi,10,endpoint=False);T,Q=np.meshgrid(th,ph,indexing='ij')
        s.sp=np.stack([np.cos(T)*np.cos(Q),np.cos(T)*np.sin(Q),np.sin(T)],-1).reshape(-1,3);n=10
        s.sf=np.array([[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n] for i in range(7) for j in range(n)]+[[i*n+j,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(7) for j in range(n)])
    def mesh(s,f):
        t=f/FPS;V=[];F=[];o=0
        for x,z,r,u in s.P:
            ti=.92+.62*u+.16*np.hypot(x,z);a=t-ti;g=1-np.exp(-max(0,a)*7)*(np.cos(a*22) if a>0 else 1)
            old=np.clip(1-(t-.25-.5*u)/.55,0,1);k=max(g if a>0 else 0,.0);k=max(k*np.clip((4.33-t+.05)/.3,0,1) if 0 else k,old*(.999 if a<0 else 0))
            k=max(k,0)
            if k<.03:continue
            V.append(s.cap*np.array([r*k,r*k,r*k*.72])+[x,z,-.001]);F.append(s.cf+o);o+=len(s.cap)
        for x,z,u,r in s.F:
            te=.15+1.0*u;a=t-te
            if a<0 or a>.75:continue
            y=2.0-a*2.75
            if y<.02:continue
            V.append(s.sp*np.array([r,r,r*3.0])+[x*(.25+1.0*a),z*(.25+1.0*a),y]);F.append(s.sf+o);o+=len(s.sp)
        return np.concatenate(V),np.concatenate(F)
MODES={'clair':Clair,'creme':Creme,'patch':Patch,'brume':Brume}
