"""Animation sans photo de texture : la caméra se promène sur SA photo du flacon (décor en pleine taille), rien n'est dessiné"""
import cv2,numpy as np,json,sys,os,subprocess
cv2.setNumThreads(1)
FMT=sys.argv[1];W,H=1080,{'fiche':1440,'story':1920}[FMT];FPS=30
G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def se(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)
WS,HS,BA=3600,{'fiche':4800,'story':6400}[FMT],{'fiche':4330,'story':5330}[FMT];HB=3392
if not os.path.exists(f'dec_{FMT}.npz'):
    sys.path.insert(0,'../solo');import scene as s;h=s.hx
    s.rendu(WS,HS,HB,1800,BA,h('#dccbf6'),h('#a98cda'),h('#c3abeb'),h('#dccdf5'),f'dec_{FMT}.png',True,s.lil)
    o,a=s.flacon(HB,h('#dccbf6'));M=np.zeros((HS,WS),np.uint8);c=np.where(a[int(HB*.6)]>.5)[0];x0=int(round(1800-(c[0]+c[-1])/2));y0=int(round(BA-np.where(a.max(1)>.5)[0][-1]));M[y0:y0+a.shape[0],x0:x0+a.shape[1]]=a*255
    np.savez(f'dec_{FMT}.npz',d=cv2.imread(f'dec_{FMT}.png'),m=M)
    if sys.argv[2]=='decor': sys.exit()
z=np.load(f'dec_{FMT}.npz');LV=[np.dstack([z['d'],z['m']])]
for _ in range(2): LV.append(cv2.resize(LV[-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
Y0=BA-HB   # haut du flacon dans le décor ; cible (x,y) du flacon, hauteur à l'écran, zoom
P=lambda n,t0,d,x,y,z,e=.34:(n,t0,d,1800+x,Y0+y+(.5-e)*H/z,z)
SC=[P('open',0.,3.1,0,330,.86,.66),P('pre',3.1,3.3,60,1330,.98,.36),P('pro',6.4,2.6,-90,1700,1.16,.33),P('hyd',9.0,2.6,40,2120,1.10,.33),P('lis',11.6,2.6,-10,2760,1.10,.34),P('ecl',14.2,2.7,-40,3180,.92,.36),P('raf',16.9,2.6,-60,250,1.16,.36)]
FIN=19.5;TOT=23.0;TR=1.25
ZF={'fiche':.300,'story':.300}[FMT]
def cam(t):
    if t>=FIN-.1:   # recul final : tout le flacon sur son socle
        a=np.array(cam(FIN-.101));q=se(FIN-.1,FIN+1.7,t);b=np.array([1800,HS/2,ZF*(1.03-.03*ss(FIN,TOT,t))]);zz=np.exp(np.log(a[2])*(1-q)+np.log(b[2])*q)
        w=(1/zz-1/a[2])/(1/b[2]-1/a[2]) if q<1 else 1;w=np.clip(w,0,1);return a[0]*(1-w)+b[0]*w,a[1]*(1-w)+b[1]*w,zz
    i=max(k for k in range(len(SC)) if SC[k][1]<=t);n,t0,d,x,y,zz=SC[i];g=lambda k,dt:(SC[k][3]+9*dt,SC[k][4]-(14 if k else 26)*dt,SC[k][5]*(1+.012*dt))
    x_,y_,z_=g(i,t-t0)
    if i>0:
        q=se(0,TR,t-t0);a=g(i-1,t-SC[i-1][1]);dist=np.hypot(x_-a[0],y_-a[1]);x_,y_=a[0]*(1-q)+x_*q,a[1]*(1-q)+y_*q;z_=np.exp(np.log(a[2])*(1-q)+np.log(z_)*q)*(1-.45*min(1,dist/2600)*np.sin(np.pi*q)**2)
    return x_,y_,z_
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);h4,w4=H//4,W//4
rng=np.random.default_rng(3);NO=rng.normal(0,1.15,(H+64,W+64,1)).astype(np.float32)
TX={k:(cv2.imread(f'{FMT}_{k}.png',-1),v) for k,v in json.load(open(FMT+'.json')).items()}
def texte(im,k,t,a,b,dl=0):
    """apparition montante, disparition douce ; a,b = début, fin"""
    e=ss(a+dl,a+dl+.55,t)*(1-ss(b-.35,b,t))
    if e<=0: return
    i,(x,y,_)=TX[k];of=26*(1-se(0,.8,t-a-dl));y=y+of;yi=int(np.floor(y));fr=y-yi;h,w=i.shape[:2];i=cv2.warpAffine(i,np.array([[1,0,0],[0,1,fr]],np.float32),(w,h+1)).astype(np.float32)
    al=i[...,3:]/255*e;r=im[yi:yi+h+1,x:x+w];i=i[:r.shape[0],:r.shape[1]];al=al[:r.shape[0],:r.shape[1]];im[yi:yi+h+1,x:x+w]=r*(1-al)+i[...,:3]*al

def scene(t):
    cx,cy,Z=cam(t);lo=0 if Z>.62 else 1 if Z>.31 else 2;f=1<<lo;zz=Z*f
    cx=np.clip(cx,W/2/Z,WS-W/2/Z);cy=np.clip(cy,H/2/Z,HS-H/2/Z)
    p=cv2.warpAffine(LV[lo],np.array([[zz,0,W/2-(cx/f)*zz],[0,zz,H/2-(cy/f)*zz]],np.float64),(W,H),flags=cv2.INTER_CUBIC if zz>.8 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    im=p[...,:3];A=p[...,3]/255;u=(xx+yy*.45)/(W+H*.45)
    for t0 in [.7]+[s[1]+.45 for s in SC[1:]]+[FIN+1.2]:   # reflet de lumière qui glisse sur le flacon
        g=(t-t0)/1.5
        if 0<g<1: b=np.exp(-((u-(-.25+1.5*g))/.10)**2)*A*.17*np.sin(np.pi*g);im=im+(255-im)*b[...,None]
    k=ss(SC[1][1]+.05,SC[1][1]+.8,t)*(1-ss(FIN+.05,FIN+.75,t))   # flou continu : jamais un titre sur les mots de l'étiquette
    if k>0:   # mise au point : le haut net, le bas doux sous le texte
        q0=.625 if FMT=='fiche' else .57;m=ss(q0-.07,q0+.05,yy/H)[...,None]*k;b=cv2.resize(im,(w4,h4),interpolation=cv2.INTER_AREA);b=cv2.resize(G(b,20),(W,H),interpolation=cv2.INTER_CUBIC);b=b+(np.array([250,232,240],np.float32)-b)*.42;im=im*(1-m)+b*m
    fl=1-ss(0,1.0,t)
    if fl>0: b=cv2.resize(im,(w4,h4),interpolation=cv2.INTER_AREA);b=cv2.resize(G(b,.5+12*fl),(W,H),interpolation=cv2.INTER_CUBIC);c=min(1,fl*3);im=im*(1-c)+b*c;im=im+(np.array([250,232,240],np.float32)-im)*.55*fl
    return im
def image(t):
    im=scene(t);texte(im,'t1',t,.75,3.35);texte(im,'t2',t,.75,3.35,.16)
    for n,t0,dd,*_ in SC[1:]: texte(im,n+'_t',t,t0+.6,t0+dd+.2);texte(im,n+'_s',t,t0+.6,t0+dd+.2,.18)
    texte(im,'e1',t,FIN+1.1,99);texte(im,'e2',t,FIN+1.1,99,.16)
    r=int(t*FPS)*7;return np.clip(im+NO[r%64:r%64+H,(r*5)%64:(r*5)%64+W],0,255).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[2]=='test':
        T=[float(v) for v in sys.argv[3].split(',')];cv2.imwrite(f'p_{FMT}.png',np.hstack([cv2.resize(image(t),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA) for t in T]))
    else:
        a,b,out=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','1','tmp_'+out],stdin=subprocess.PIPE)
        for i in range(a,b): p.stdin.write(image(i/FPS).tobytes())
        p.stdin.close();assert p.wait()==0;os.rename('tmp_'+out,out)
