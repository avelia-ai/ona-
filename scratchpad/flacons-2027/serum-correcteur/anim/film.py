import cv2,numpy as np,json,sys,os,subprocess
from scipy import ndimage as nd
cv2.setNumThreads(1)
FMT=sys.argv[1];W,H=1080,{'fiche':1440,'story':1920}[FMT];FPS=30
G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def se(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)
# ---- matière : sa photo de gelée transparente (couleur + transparence), en 3 tailles
if not os.path.exists('mat.npz'):
    from PIL import Image
    R=np.array(Image.open('/home/claude/nv/formule4k-serum-correcteur-pigmentation-4096.webp').convert('RGBA')).astype(np.float32)/255;a=R[...,3:];p=np.dstack([R[...,2::-1]*a,a]);p=cv2.resize(p,(5016,5016),interpolation=cv2.INTER_CUBIC);del R,a
    q=cv2.resize(p[...,3],(1254,1254),interpolation=cv2.INTER_AREA);m=nd.binary_fill_holes(nd.binary_closing(q>.10,iterations=4));l,k=nd.label(m);m=l==1+np.argmax(nd.sum(m,l,range(1,k+1)));m=nd.binary_opening(m,structure=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41))>0)
    cs,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);P=nd.gaussian_filter1d(max(cs,key=len)[:,0].astype(np.float32),18,axis=0,mode='wrap')
    e=np.zeros((5016,5016),np.uint8);cv2.fillPoly(e,[np.round((P*4+1.5)*16).astype(np.int32)],255,cv2.LINE_AA,4);e=np.clip((G(e.astype(np.float32)/255,8)-.6)*3+.5,0,1)
    w=cv2.resize((m).astype(np.uint8),(5016,5016),interpolation=cv2.INTER_LINEAR);from scipy.ndimage import distance_transform_edt as dt
    o1_=cv2.resize(p,(1254,1254),interpolation=cv2.INTER_AREA);o1_=o1_[...,:3]/np.maximum(o1_[...,3:],1e-3);inn=nd.binary_erosion(m,iterations=6);_,ix=dt(~inn,return_indices=True);fd=cv2.resize(G(o1_[ix[0],ix[1]],1.5),(5016,5016),interpolation=cv2.INTER_LINEAR)
    ii=G(cv2.resize(inn.astype(np.float32),(5016,5016),interpolation=cv2.INTER_LINEAR),5)[...,None];c=p[...,:3]/np.maximum(p[...,3:],1e-3);c=c*ii+fd*(1-ii);p=np.dstack([c*e[...,None],e]);np.savez('mat.npz',p=(p.clip(0,1)*255+.5).astype(np.uint8),e=(e*255).astype(np.uint8))
z=np.load('mat.npz');P4=z['p'];E4=z['e'];LV=[]
for f in(1,2,4):
    n=1254*f;LV.append((P4,E4) if f==4 else (cv2.resize(P4,(n,n),interpolation=cv2.INTER_AREA),cv2.resize(E4,(n,n),interpolation=cv2.INTER_AREA)))
C0=(627.,627.)
# ---- plan de caméra : (instant d'arrivée, centre x, centre y, zoom)
o1=(.61 if FMT=='fiche' else .57);w0=(627,630-(o1-.5)*H/.84,.84)
dy=0 if FMT=='fiche' else -20
SC=[('open',0.,3.1)+w0,('arb',3.1,3.3,470,830+dy,2.7),('att',6.4,2.6,945,730+dy,2.3),('uni',9.0,2.6,325,900+dy,2.35),('rav',11.6,2.6,360,570+dy,2.35),('hyd',14.2,2.7,735,1035+dy,2.45),('nou',16.9,2.6,930,330+dy,2.2)]
FIN=19.5;TOT=23.0;TR=1.15
def cam(t):
    i=max(k for k in range(len(SC)) if SC[k][1]<=t);n,t0,d,x,y,zz=SC[i];g=1+.012*(t-t0)
    x_,y_,z_=x+3*(t-t0),y-2*(t-t0),zz*g
    if i>0:
        p=SC[i-1];q=se(0,TR,t-t0);dp=t-p[1];a=np.array([p[3]+3*dp,p[4]-2*dp]);zp=p[5]*(1+.012*dp);dist=np.hypot(*(np.array([x_,y_])-a))
        x_,y_=a*(1-q)+np.array([x_,y_])*q;z_=np.exp(np.log(zp)*(1-q)+np.log(z_)*q)*(1-.42*min(1,dist/900)*np.sin(np.pi*q)**2)
    return x_,y_,z_
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);h4,w4=H//4,W//4;U4,V4=xx[::4,::4]/W,yy[::4,::4]/H
hx=lambda h:np.array([int(h[i:i+2],16) for i in(5,3,1)],np.float32)
d=np.sqrt(((xx/W-.40)/.85)**2+((yy/H-.36)/.66)**2);q=ss(.05,1.2,d)[...,None];BG=hx('#d3e6fc')*(1-q)+hx('#8ebaea')*q
rng=np.random.default_rng(3);NO=rng.normal(0,1.15,(H+64,W+64,1)).astype(np.float32)
TX={k:(cv2.imread(f'{FMT}_{k}.png',-1),v) for k,v in json.load(open(FMT+'.json')).items()}
FL=cv2.imread(f'flacon_{FMT}.png');FL=None if FL is None else FL.astype(np.float32)
def texte(im,k,t,a,b,dl=0):
    """apparition montante, disparition douce ; a,b = début, fin"""
    e=ss(a+dl,a+dl+.55,t)*(1-ss(b-.35,b,t))
    if e<=0: return
    i,(x,y,_)=TX[k];of=26*(1-se(0,.8,t-a-dl));y=y+of;yi=int(np.floor(y));fr=y-yi;h,w=i.shape[:2];i=cv2.warpAffine(i,np.array([[1,0,0],[0,1,fr]],np.float32),(w,h+1)).astype(np.float32)
    al=i[...,3:]/255*e;r=im[yi:yi+h+1,x:x+w];i=i[:r.shape[0],:r.shape[1]];al=al[:r.shape[0],:r.shape[1]];im[yi:yi+h+1,x:x+w]=r*(1-al)+i[...,:3]*al
def ressort(t,amp,f=1.55,k=2.6): return 0. if t<0 else amp*np.exp(-k*t)*np.sin(2*np.pi*f*t)
def matiere(t):
    cx,cy,Z=cam(t);X=(xx-W/2)/Z+cx;Y=(yy-H/2)/Z+cy
    # respiration du gel : ondulation lente et minuscule de la photo
    am=1.7+4.5*np.exp(-1.5*max(0,t-.4));DX=am*(np.sin(Y/95+t*1.15)+.6*np.sin((X+Y)/150-t*.9));DY=am*(np.sin(X/110-t*1.0)+.6*np.sin((X-Y)/135+t*1.2))
    lv=np.clip(np.log2(max(Z,1.)),0,2);lo=int(min(np.floor(lv+.35),2));gr=se(.45,1.75,t);s_=(.55+.45*gr)*(1+ressort(t-1.1,.035));f=1<<lo
    mx=((C0[0]+(X-C0[0])/s_+DX)*f+(f-1)/2).astype(np.float32);my=((C0[1]+(Y-C0[1])/s_+DY)*f+(f-1)/2).astype(np.float32);vis=ss(0,.45,gr)
    p=cv2.remap(LV[lo][0],mx,my,cv2.INTER_LINEAR,borderValue=0).astype(np.float32)/255*vis;e=cv2.remap(LV[lo][1],mx,my,cv2.INTER_LINEAR,borderValue=0).astype(np.float32)/255*vis
    T4=cv2.resize(e,(w4,h4),interpolation=cv2.INTER_AREA);im=BG.copy();q=Z/4
    sh=lambda dx,dy,s:G(cv2.warpAffine(T4,np.array([[1,0,dx*q],[0,1,dy*q]],np.float32),(w4,h4)),max(s*q,.6))
    up=lambda i:cv2.resize(i,(W,H),interpolation=cv2.INTER_CUBIC)[...,None];om=up(np.clip(.40*sh(20,33,26)+.34*sh(7,12,7),0,.8))
    im*=1-om*np.array([.42,.60,.74],np.float32)
    im=im*(1-p[...,3:])+p[...,:3]*255
    # reflet de lumière qui glisse sur la matière à chaque changement
    A=cv2.resize(T4,(W,H),interpolation=cv2.INTER_LINEAR);u=(xx+yy*.45)/(W+H*.45)
    for t0 in [1.5]+[s[1]+.35 for s in SC[1:]]:
        g=(t-t0)/1.5
        if 0<g<1: b=np.exp(-((u-(-.25+1.5*g))/.10)**2)*A*.15*np.sin(np.pi*g);im+=(255-im)*b[...,None]
    # mise au point : le haut net, le bas doux sous le texte
    k=0.
    for n,t0,dd,*_ in SC[1:]: k=max(k,ss(t0+.35,t0+1.15,t)*(1-ss(t0+dd-.1,t0+dd+.45,t)))
    if k>0:
        q0=.60 if FMT=='fiche' else .55;m=ss(q0-.10,q0+.06,yy/H)[...,None]*k;b=cv2.resize(im,(w4,h4),interpolation=cv2.INTER_AREA);b=cv2.resize(G(b,9),(W,H),interpolation=cv2.INTER_CUBIC);b=b+(np.array([255,247,240],np.float32)-b)*.20;im=im*(1-m)+b*m
    return im
def image(t):
    fo=ss(FIN,FIN+.9,t);im=None
    if fo<1:
        im=matiere(min(t,FIN+.9))
        texte(im,'t1',t,.75,3.35);texte(im,'t2',t,.75,3.35,.16)
        for n,t0,dd,*_ in SC[1:]:
            texte(im,n+'_t',t,t0+.6,t0+dd+.2);texte(im,n+'_s',t,t0+.6,t0+dd+.2,.18)
    if fo>0:
        g=1.045-.045*se(FIN,TOT,t);f=cv2.warpAffine(FL,np.array([[g,0,W/2*(1-g)],[0,g,H*.6*(1-g)]],np.float32),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);im=f if im is None else im*(1-fo)+f*fo
        texte(im,'e1',t,FIN+.6,99);texte(im,'e2',t,FIN+.6,99,.16)
    r=int(t*FPS)*7;return np.clip(im+NO[r%64:r%64+H,(r*5)%64:(r*5)%64+W],0,255).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[2]=='test':
        T=[float(v) for v in sys.argv[3].split(',')];cv2.imwrite(f'p_{FMT}.png',np.hstack([cv2.resize(image(t),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA) for t in T]))
    else:
        a,b,out=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','1','tmp_'+out],stdin=subprocess.PIPE)
        for i in range(a,b): p.stdin.write(image(i/FPS).tobytes())
        p.stdin.close();assert p.wait()==0;os.rename('tmp_'+out,out)
