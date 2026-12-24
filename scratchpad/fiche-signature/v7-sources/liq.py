"""Goutte qui tombe dans la flaque de sérum : volume (SDF) -> maillage -> Cycles. Une boucle de N images."""
import numpy as np, sys
from scipy.ndimage import distance_transform_edt, gaussian_filter, zoom
from PIL import Image
FPS=24;N=104
# ── contour de la flaque : la vraie photo de texture
A=np.asarray(Image.open('/home/claude/ona-/goutte-peptides.webp').convert('RGBA').resize((300,300)))[...,3]/255.
G=240;ext=1.55
xs=np.linspace(-ext,ext,G)
def mask():
    X,Z=np.meshgrid(xs,xs) # Z = profondeur (vers le fond = +)
    u=(X/2.9+.5)*299;v=(-Z/2.9+.5)*299
    from scipy.ndimage import map_coordinates
    return map_coordinates(A,[v,u],order=1,mode='constant')>.5
M=mask()
sd=(distance_transform_edt(~M)-distance_transform_edt(M))*(2*ext/(G-1));sd=gaussian_filter(sd,2.2)
C0=(-.02,-.02)          # point d'impact
# ── ondes : équation des ondes amortie dans le masque
def waves():
    sub=26;h=np.zeros((G,G));v=np.zeros((G,G));dx=2*ext/(G-1);c=.92;dt=1/(FPS*sub)
    X,Z=np.meshgrid(xs,xs);r2=(X-C0[0])**2+(Z-C0[1])**2;In=(sd<-.02).astype(float);edge=np.clip(-sd/.12,0,1)
    out=[]
    # deux tours : le second donne une boucle sans raccord
    for loop in range(2):
        for f in range(N):
            t=f/FPS
            for s in range(sub):
                tt=t+s*dt;F=0
                if .0<=tt-T0<.09:F=-34*np.exp(-r2/.012)*np.sin(np.pi*(tt-T0)/.09)
                if .0<=tt-T2<.10:F=-9*np.exp(-r2/.006)*np.sin(np.pi*(tt-T2)/.10)
                L=(np.roll(h,1,0)+np.roll(h,-1,0)+np.roll(h,1,1)+np.roll(h,-1,1)-4*h)/dx**2
                bi=(np.roll(v,1,0)+np.roll(v,-1,0)+np.roll(v,1,1)+np.roll(v,-1,1)-4*v)/dx**2
                v+=dt*(c*c*L+.0042*bi+F-1.15*v-1.2*h);h+=dt*v;h*=In;v*=In
            if loop==1:out.append((h*edge).astype(np.float32))
    return np.array(out)
T0=.92;T2=1.98   # impact, puis retombée de la perle
def smin(a,b,k):
    d=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-d)+a*d-k*d*(1-d)
Y0,Y1,H=-.06,2.1,170
def spheres(t):
    """gouttes libres : (x,y,z,r,étirement)"""
    L=[]
    g=7.4
    if t<T0+.06:
        y=.13+.5*g*max(0,T0-t)**2*1.35;L.append((C0[0],y,C0[1],.145,1+min(.34,.5*(1-min(1,abs(T0-t)/.6))+.0)))
        # filet qui suit la goutte
        for k in range(1,5):L.append((C0[0],y+.17+.085*k,C0[1],.052-.009*k,1.5))
    a=t-T0
    if a>0:
        rng=np.random.default_rng(4);n=11
        for i in range(n):                         # perles éjectées de la couronne
            an=2*np.pi*i/n+rng.uniform(-.16,.16);vr=rng.uniform(.62,1.02);vy=rng.uniform(1.55,2.35);r=rng.uniform(.020,.044);b=a-.10
            if b<0:continue
            y=.16+vy*b-.5*g*b*b;d=.24+vr*b
            if y>.0:L.append((C0[0]+np.cos(an)*d,y,C0[1]+np.sin(an)*d,r,1.12))
        b=a-.30                                     # colonne centrale puis perle qui se détache
        if 0<b<.78:
            hh=1.02*np.sin(np.pi*min(1,b/.74))**.9
            det=b>.40
            top=hh
            m=int(9)
            for k in range(m):
                yy=(hh*(1-(.30*(b-.40)/.3 if det else 0)))*k/(m-1);w=.105*(1-.62*(k/(m-1)))*(1 if not det else max(.1,1-(b-.40)/.36))
                L.append((C0[0],.05+yy,C0[1],max(.012,w),1.25))
            if not det:L.append((C0[0],.08+top,C0[1],.098,1.05))
        if a>=.70 and t<T2+.05:
            b2=a-.70;y=1.05+.10*b2-.5*g*b2*b2;L.append((C0[0],max(.05,y),C0[1],.096,1.04))
    return L
def volume(f,W):
    t=f/FPS;ys=np.linspace(Y0,Y1,H).astype(np.float32);h=W[f]
    th=.115
    X,Z=np.meshgrid(xs,xs);X=X.astype(np.float32);Z=Z.astype(np.float32)
    # flaque bombée : épaisseur arrondie au bord
    D=np.empty((H,G,G),np.float32);d2=sd.astype(np.float32)
    dome=th*np.sqrt(np.clip(1-np.clip(1+d2/.17,0,1)**2,0,1))+h*1.0
    a=t-T0;r=np.hypot(X-C0[0],Z-C0[1]);an=np.arctan2(Z-C0[1],X-C0[0])
    cr=None
    if 0<a<.62:                                     # couronne
        Rc=.12+.34*(1-np.exp(-a*5.2));Hc=.46*np.sin(np.pi*min(1,a/.58))**.75;cr=(Rc,Hc)
    S=spheres(t)
    for j,y in enumerate(ys):
        # hauteur -> distance approchée
        p=np.where(d2<0,(y-dome)*.8,np.hypot(np.maximum(d2,0),max(y,0))+.004)
        p=np.maximum(p,-(y+.004)) if y<0 else p
        if cr and y<cr[1]+.2:
            Rc,Hc=cr;lob=.84+.15*np.cos(10*an+.6)+.05*np.cos(3*an+1.7);top=Hc*lob
            flare=Rc*(1+.42*(max(y,0)/.46)**1.3);wall=np.abs(r-flare)-(.020+.020*np.clip(1-y/max(Hc,.05),0,1))
            cw=np.maximum(wall,(y-top)*.8);bead=np.hypot(r-Rc*(1+.42*(np.maximum(top,0)/.46)**1.3),y-top)-.041*lob
            cw=smin(cw,bead,.05);p=smin(p,cw,.075)
        for(x0,y0,z0,rr,st)in S:
            if abs(y-y0)>rr*st+.22:continue
            q=np.sqrt((X-x0)**2+(Z-z0)**2+((y-y0)/st)**2)-rr;p=smin(p,q,.055 if rr>.05 else .03)
        D[j]=p
    return D,ys
def mesh(f,W):
    from skimage.measure import marching_cubes
    D,ys=volume(f,W);D=gaussian_filter(D,.7);D=np.pad(D,1,constant_values=.2)
    v,fa,n,_=marching_cubes(D,0,step_size=1)
    dy=(Y1-Y0)/(H-1);dx=2*ext/(G-1)
    P=np.stack([(v[:,2]-1)*dx-ext,(v[:,1]-1)*dx-ext,(v[:,0]-1)*dy+Y0],1)
    return P,fa
if __name__=='__main__':
    import time;t=time.time();W=waves();np.save('waves.npy',W);print(W.shape,W.min(),W.max(),[round(float(np.abs(W[i]).max()),3) for i in range(0,N,9)],time.time()-t)
    P,F=mesh(30,W);print(P.shape,F.shape,time.time()-t)
