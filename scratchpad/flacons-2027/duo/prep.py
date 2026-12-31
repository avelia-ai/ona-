import cv2,numpy as np
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));G=lambda i,s:cv2.GaussianBlur(i,(0,0),s,borderType=cv2.BORDER_REPLICATE)
S=cv2.imread('src.jpg').astype(np.float32);b=S[720:2000,480:1500];sr=cv2.imread('b4.png')
I=cv2.resize(sr,(2040,2560),interpolation=cv2.INTER_AREA).astype(np.float32);L=cv2.resize(b,(2040,2560),interpolation=cv2.INTER_LANCZOS4);L=np.clip(L+(L-G(L,2.2))*.75,0,255)
poly=lambda p,s=2:cv2.fillPoly(np.zeros((2560,2040),np.uint8),[np.round(np.array(p)*s*16).astype(np.int32)],255,cv2.LINE_AA,4).astype(np.float32)/255
def rect(m,x0,y0,x1,y1):m[y0*2:y1*2,x0*2:x1*2]=1
# petits textes : repris de la photo d'origine, que l'agrandissement déforme
t=np.zeros((2560,2040),np.float32);rect(t,636,870,984,1055);rect(t,745,1066,880,1084);rect(t,955,660,1010,840);rect(t,632,1020,650,1075);rect(t,970,1020,1000,1075);rect(t,22,90,124,1186);rect(t,465,1118,532,1195);rect(t,218,1148,440,1184);t=G(t,4)[...,None];I=I*(1-t)+L*t
# 1 · bord de la grande goutte de l'étui : dents d'escalier lissées
face=poly([(130,112),(545,100),(539,1202),(130,1236)]);y0,y1,x0,x1=200,2480,256,1092;J=I[y0:y1,x0:x1].copy();f=face[y0:y1,x0:x1]
c=J[...,0]-J[...,2];lu=J.mean(2);ink=((lu<172)&(c<62)).astype(np.uint8);ink=cv2.dilate(ink,np.ones((9,9)));ink[(2350-y0):(2420-y0),(490-x0):(840-x0)]=1
m=np.clip((c-14)/(84-14),0,1);m8=cv2.inpaint((cv2.resize(m,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)*255).astype(np.uint8),cv2.resize(ink,None,fx=.5,fy=.5,interpolation=cv2.INTER_NEAREST),7,cv2.INPAINT_TELEA);mi=cv2.resize(m8,(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
mf=np.where(ink>0,mi,m);ms=ss(.44,.56,G(mf,8.5))
def champ(w):w=w.astype(np.float32);d=G(w,30)+1e-4;return np.stack([G(J[...,k]*w,30)/d for k in range(3)],2)
B=champ((mf>.93)&(ink==0));Wh=champ((mf<.05)&(ink==0)&(lu>195));bd=ss(.02,.12,G(mf,8.5))*(1-ss(.88,.98,G(mf,8.5)))
base=Wh*(1-mf[...,None])+B*mf[...,None];tr=np.where(cv2.dilate(ink,np.ones((3,3)))>0,np.clip(lu/np.maximum(base.mean(2),1),0,1),1)
N=(Wh*(1-ms[...,None])+B*ms[...,None])*tr[...,None];f[(2318-y0):(2425-y0),(480-x0):(850-x0)]=0;f[:,(1070-x0):]=0;w=(bd*G(f,3))[...,None];w[:60]*=np.linspace(0,1,60)[:,None,None];w[-90:]*=np.linspace(1,0,90)[:,None,None]
col=np.clip((1-tr)*1.0,0,1)[...,None];N=N*(1-col*.0);I[y0:y1,x0:x1]=J*(1-w)+N*w
# 2 · bandes bleu foncé : bords droits
def bande(p,cb):
    global I
    q=poly(p);qs=q;ring=(cv2.dilate((q>.5).astype(np.uint8),np.ones((13,13)))-cv2.erode((q>.5).astype(np.uint8),np.ones((13,13)))).astype(np.float32);ring=G(ring,1.2)
    inn=cv2.erode((q>.5).astype(np.uint8),np.ones((15,15))).astype(np.float32);d=G(inn,14)+1e-4;C=np.stack([G(I[...,k]*inn,14)/d for k in range(3)],2)
    ext=1-cv2.dilate((q>.5).astype(np.uint8),np.ones((13,13))).astype(np.float32);d=G(ext,9)+1e-4;X=np.stack([G(I[...,k]*ext,9)/d for k in range(3)],2)
    n=C*qs[...,None]+X*(1-qs[...,None]);return n,ring
np.save('I0.npy',I.astype(np.uint8))
# 3 · culot de verre : noirs durs adoucis
yy,xx=np.mgrid[0:2560,0:2040].astype(np.float32);X=xx/2;Y=yy/2;ar=1098+58*np.sqrt(np.clip(1-((X-809)/178)**2,0,1));gz=ss(-3,4,Y-ar)*(X>628)*(X<990)*(Y<1245)
I8=I.astype(np.uint8);bf=I8
for _ in range(3): bf=cv2.bilateralFilter(bf,9,55,5)
bf=G(bf.astype(np.float32),1.1);l=bf.mean(2,keepdims=True)/255;cor=np.array([118,132,196],np.float32);bf=bf*(1-.62*(1-ss(.18,.62,l)))+cor*.62*(1-ss(.18,.62,l));I=I*(1-gz[...,None])+bf*gz[...,None]
# contours
m0=cv2.imread('m0.png',0)[720:2000,480:1500];M=cv2.resize(m0,(2040,2560),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255;M=np.where(X>585,M,0)
M=np.clip((G(M,5)-.5)*4+.24,0,1)                                      # capot et épaule
def droit(a,b,d0,d1,deg):
    r=np.arange(a*2,b*2);l=np.argmax(M[r]>.5,1);R=2039-np.argmax(M[r][:,::-1]>.5,1);ok=(r>=d0*2)&(r<d1*2)
    for e,g in((l,1),(R,-1)):
        p=np.polyfit(r[ok],e[ok],deg);res=np.abs(np.polyval(p,r)-e);o2=ok&(res<np.percentile(res[ok],70)+.5);p=np.polyfit(r[o2],e[o2],deg)
        for y in r:
            q=min(1,(y-r[0])/14,(r[-1]-y)/14);x=np.polyval(p,y)*q+e[y-r[0]]*(1-q);c=np.arange(2040)
            lim=slice(0,1620) if g==1 else slice(1620,2040);M[y,lim]=np.clip(g*(c[lim]-x)/2+.5,0,1)
droit(338,582,350,572,1);droit(232,322,238,316,1)
r_=24;dx=np.maximum(np.maximum(634+r_-X,X-(984-r_)),0);dy=np.maximum(565+r_-Y,0);cn=np.clip((r_-np.hypot(dx,dy))*2+.5,0,1);M=np.where((Y>545)&(Y<660)&((X<676)|(X>940)),np.minimum(M,cn),M)
corps=np.clip(X-633.5,0,1)*np.clip(984-X,0,1);bas=1168+63*np.sqrt(np.clip(1-((X-808.7)/176.5)**2,0,1))**.82;corps=corps*np.clip(bas-Y,0,1)
k=ss(600,650,Y);fl=np.where(Y<596,M,M*(1-k)+corps*k)
et=poly([(22.5,38.5),(24.5,37),(436,24.2),(439,24.6),(545.5,71),(546.6,73),(541,1222.5),(538.5,1225.3),(127,1258),(125,1257.6),(24,1177),(22.6,1175)])
np.savez_compressed('duo.npz',I=I.clip(0,255).astype(np.uint8),fl=(fl*255).astype(np.uint8),et=(et*255).astype(np.uint8))
A=np.maximum(fl,et)[...,None];v=I*A+np.array([60,70,200])*(1-A);cv2.imwrite('z1.png',v)
