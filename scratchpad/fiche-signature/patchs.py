"""Films « La formule » des 3 patchs hydrogel : ambre à éclats de plantes, translucide à grains, or gaufré (comme les vrais).
   python3 patchs.py [ids]  |  python3 patchs.py --vue  (planche d'essai)      Moteur : v8-sources/patch.c -> /home/claude/v8/p/patch.so"""
import sys,os,ctypes,subprocess,numpy as np,cv2
from scipy.ndimage import distance_transform_edt,gaussian_filter,zoom
ROOT='/home/claude/ona-/';L=ctypes.CDLL('/home/claude/v8/p/patch.so');G=900;EX=1.7;N=104;FPS=24;T0=.92
ax=np.linspace(-EX,EX,G,dtype=np.float32);X,Y=np.meshgrid(ax,ax);DX=2*EX/(G-1)
hx=lambda h:[int(h[i:i+2],16)/255 for i in(1,3,5)]
D={'patchs-yeux-hydrogel-anti-fatigue':dict(li='#ffa02c',de='#ff5f06',milk=.80,gold=0,fk=1),
   'patchs-yeux-cafeine-vitamine-c':dict(li='#f4f8ff',de='#c3d2ea',milk=.50,gold=0,fk=2),
   'patchs-yeux-niacinamide-acide-hyaluronique':dict(li='#ffd694',de='#b06f1c',milk=1,gold=1,fk=0)}
def kid(cx,cy,ro,fl=1):
    x=(X-cx)*fl;y=Y-cy;c,s=np.cos(ro),np.sin(ro);x,y=x*c+y*s,-x*s+y*c;d=np.full(X.shape,9,np.float32)
    for u in np.linspace(0,1,160):
        w=np.pi*(1.20+.62*u);r=.40-.150*u+.035*np.sin(np.pi*u);d=np.minimum(d,np.hypot(x-.74*np.cos(w),y-.58*np.sin(w)-.40)-r)
    return d
A0=(-.33,.36,-2.42);d1=kid(*A0);d2=kid(-A0[0],-A0[1],A0[2]+np.pi)
sd=np.minimum(d1,d2);M=sd<0
rg=np.random.default_rng(5)
# perles d'essence autour des patchs
dro=np.full(X.shape,9,np.float32);DP=[(-1.16,-.66,.095),(-.98,-.86,.05),(1.18,.66,.11),(1.36,.46,.05),(.97,.86,.045),(-1.32,-.44,.036)]
for x,y,r in DP:dro=np.minimum(dro,np.hypot(X-x,(Y-y)*1.05)-r)
def lisse(s,seed):r=np.random.default_rng(seed).normal(size=(G,G)).astype(np.float32);r=gaussian_filter(r,s);return r/r.std()
ond=lisse(70,1)*.0050+lisse(26,2)*.0010
TH=.058;BE=.075
def base(gold):
    p=np.clip(-sd/BE,0,1);h=TH*np.sqrt(np.clip(1-(1-p)**2,0,1));h+=.010*np.exp(-((sd+.034)/.020)**2)*(sd<0);h+=ond*p
    if gold: # gaufrage : petites facettes martelées
        k=np.random.default_rng(3).uniform(-EX,EX,(5200,2));from scipy.spatial import cKDTree
        dd,_=cKDTree(k).query(np.stack([X.ravel()*1.0,Y.ravel()*1.35],1),k=2);c=(dd[:,1]-dd[:,0]).reshape(G,G).astype(np.float32);h+=gaussian_filter(np.minimum(c,.05),2.0)*.16*np.clip(-sd/.09-.4,0,1)
    r=np.zeros_like(h)
    for x,y,q in DP:r=np.maximum(r,.72*np.sqrt(np.clip(q*q-(X-x)**2-((Y-y)*1.05)**2,0,1)))
    return np.maximum(h,r).astype(np.float32)
def eclats(k):
    S=2;a=np.zeros((G*S,G*S),np.uint8);r=np.random.default_rng(11)
    if not k:return np.zeros((G,G),np.float32)
    px=lambda x,y:(int((x+EX)/(2*EX)*(G*S-1)),int((y+EX)/(2*EX)*(G*S-1)))
    for _ in range(2600 if k==1 else 1500):
        x,y=r.uniform(-1.4,1.4,2)
        if k==1:
            t=r.uniform(0,np.pi);l=r.uniform(.006,.034)*(1 if r.random()<.6 else .4);q=[(x,y)]
            for _ in range(3):t+=r.normal()*.5;q.append((q[-1][0]+np.cos(t)*l/3,q[-1][1]+np.sin(t)*l/3))
            cv2.polylines(a,[np.array([px(*z) for z in q],np.int32)],False,int(r.uniform(130,255)),int(r.integers(2,6)),cv2.LINE_AA)
        elif r.random()<.36:cv2.ellipse(a,px(x,y),(int(r.uniform(1.5,7)),int(r.uniform(1.5,5))),float(r.uniform(0,180)),0,360,int(r.uniform(120,255)),-1,cv2.LINE_AA)
    return cv2.resize(a,(G,G),interpolation=cv2.INTER_AREA).astype(np.float32)/255
C0=(-.66,.44)
def ondes():
    g=300;e=2*EX/(g-1);a=np.linspace(-EX,EX,g);x,y=np.meshgrid(a,a);s=zoom(d1,g/G,order=1);In=(s<-.01).astype(float);r2=(x-C0[0])**2+(y-C0[1])**2;h=np.zeros((g,g));v=h.copy();o=[];sub=30;dt=1/(FPS*sub);ed=np.clip(-s/.10,0,1)
    for f in range(N):
        for k in range(sub):
            t=f/FPS+k*dt;F=-20*np.exp(-r2/.010)*np.sin(np.pi*(t-T0)/.10) if 0<=t-T0<.10 else 0
            lap=lambda q:(np.roll(q,1,0)+np.roll(q,-1,0)+np.roll(q,1,1)+np.roll(q,-1,1)-4*q)/e**2
            v+=dt*(.55*lap(h)+.005*lap(v)+F-2.1*v-2.5*h);h+=dt*v;h*=In;v*=In
        o.append((h*ed).astype(np.float32))
    return o
fp=lambda a:np.ascontiguousarray(a,np.float32).ctypes.data_as(ctypes.POINTER(ctypes.c_float))
def rend(o,h,fk,n=640,sw=0,drop=(0,0,0,0),bg=1,aa=3,el=52,D_=5.0,fo=3.4,ty=-.0):
    li,de=hx(o['li']),hx(o['de']);q=np.array([sw,*li,*de,o['gold'],o['milk'],*drop,bg,.42,.13,.24,el,D_,fo,ty],np.float32);out=np.zeros((n,n,4),np.uint8)
    L.render(n,G,ctypes.c_float(EX),fp(h),fp(MK),fp(DR),fp(fk),fp(BL),fp(ED),fp(q),out.ctypes.data_as(ctypes.c_void_p),aa);return out
MK=M.astype(np.float32);DR=np.ascontiguousarray((dro<.02).astype(np.float32));BL=np.ascontiguousarray(gaussian_filter((np.minimum(sd,dro)<0).astype(np.float32),16));ED=np.ascontiguousarray(np.exp(-np.clip(-sd,0,9)/.045).astype(np.float32)*(sd<.01))
# même fond que les autres films
n=640;yy,xx=np.mgrid[0:n,0:n].astype(np.float32)/n;gg=np.exp(-(((xx-.5)/.46)**2+((yy-.56)/.40)**2)*1.1)[...,None];FOND=np.array([31,6,13],np.float32)+np.array([91,28,53],np.float32)*gg
def fond(a,bl):return a
def film(i):
    o=D[i];H=base(o['gold']);fk=eclats(o['fk']);W=ondes();r2=(X-C0[0])**2+(Y-C0[1])**2;out=f'{ROOT}formule-{i}';e=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709']
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{n}x{n}','-r',str(FPS),'-i','-','-an','-vf','scale=out_color_matrix=bt709','-map','0:v','-c:v','libx264','-preset','slow','-crf','22','-pix_fmt','yuv420p',*e,'-g','24','-movflags','+faststart',out+'.mp4',
       '-vf','scale=out_color_matrix=bt709','-map','0:v','-c:v','libvpx-vp9','-crf','33','-b:v','0','-row-mt','1','-cpu-used','4','-pix_fmt','yuv420p',*e,out+'.webm'],stdin=subprocess.PIPE)
    for f in range(N):
        a=image(o,H,fk,W,f,r2);a=np.uint8(np.clip(a[...,:3].astype(np.float32)+np.random.default_rng(f).random((n,n,1))*.8,0,255))
        if f==0:cv2.imwrite(out+'.jpg',a[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,88])
        p.stdin.write(a.tobytes())
    p.stdin.close();p.wait()
    r=rend(o,H,fk,n=900,bg=0,aa=4);m=r[...,3];ys,xs=np.where(m>60);r=r[ys.min()-4:ys.max()+5,xs.min()-4:xs.max()+5];cv2.imwrite(f'{ROOT}texture-sig-{i}.webp',cv2.cvtColor(r,cv2.COLOR_RGBA2BGRA),[cv2.IMWRITE_WEBP_QUALITY,88])
    print(i,r.shape,[os.path.getsize(out+x)//1024 for x in('.jpg','.mp4','.webm')],flush=True)
def image(o,H,fk,W,f,r2):
    t=f/FPS;a=t-T0;h=H;dr=(0,0,0,0)
    if a>=0:
        w=cv2.resize(W[f],(G,G),interpolation=cv2.INTER_CUBIC);h=H+w*.95
        if a<.75:k=np.sin(np.pi*min(1,a/.62))*(a<.62);h=h+.17*k*np.exp(-r2/(.0042+.010*a))
        h=np.maximum(h,H*.25).astype(np.float32)
    else:
        z=.13+3.9*a*a
        if z<2.2:dr=(C0[0],C0[1],z,.085)
    sw=.02-.20*np.sin(2*np.pi*f/N+.25) # le reflet traverse les patchs, puis revient
    return rend(o,h,fk,sw=sw,drop=dr)
if __name__=='__main__':
    if '--vue' in sys.argv:
        r2=(X-C0[0])**2+(Y-C0[1])**2;R=[];W=ondes()
        for i in D:
            o=D[i];H=base(o['gold']);fk=eclats(o['fk']);R.append(np.hstack([image(o,H,fk,W,f,r2)[...,:3] for f in(0,18,25,40)]))
        cv2.imwrite('/tmp/f/pv.jpg',np.vstack(R)[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,90])
    else:
        for i in [a for a in sys.argv[1:]] or D:film(i)
